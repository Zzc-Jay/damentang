// Local delivery regression. Requests are fulfilled entirely from the checkout.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const site = fileURLToPath(new URL('../../damentang/', import.meta.url));
const executablePath = process.env.HUIYIN_BROWSER || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'
].find(f=>fs.existsSync(f));
const browser = await chromium.launch({executablePath, headless:true, args:['--mute-audio','--disable-background-networking']});
const origin = 'http://huiyin.test';
try {
  for(const mobile of [false,true]) {
    const p = await browser.newPage({
      viewport:mobile ? {width:390,height:844} : {width:2560,height:1233},
      reducedMotion:'reduce', serviceWorkers:'block'
    });
    const seen=[],errors=[];
    p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errors.push(e.message));
    let rejectOnce=true, release;
    const gate = new Promise(resolve=>{release=resolve});
    await p.route('**/*', async route=>{
      const {origin:host,pathname,searchParams}=new URL(route.request().url());
      const file=path.resolve(site,'.'+pathname);
      assert(host===origin && file.startsWith(site) && fs.statSync(file).isFile(),pathname);
      seen.push(pathname);
      if (rejectOnce && pathname.endsWith(mobile?'/meal.webp':'/poster.webp')) {
        rejectOnce=false;
        return route.abort();
      }
      if(pathname.endsWith('/studio18.webp') && !searchParams.has('retry')) await gate;
      await route.fulfill({path:file});
    });
    await p.goto(origin+'/huiyin/index.html');
    if(!mobile){
      await p.waitForSelector('.retry-cover');
      await p.waitForSelector('.wash');
      await p.click('.retry-cover');
    }
    await p.waitForSelector('.cover-art[data-ready] .full-plate');
    assert(!seen.some(x=>/reading\.woff2|\.mp3|\/hd\//.test(x)), 'Unexpected startup payload');
    assert.equal(new Set(seen.filter(x=>x.endsWith('.webp'))).size,2);
    assert.equal(await p.locator('.full-plate').evaluate(i=>i.naturalWidth),mobile?1280:1920);
    await p.evaluate(()=>{prefs.sound=false});
    await p.click('#start');
    const ready=()=>p.waitForSelector('#stage:not([aria-busy])');
    await ready();
    assert.equal(await p.locator('#stage img').count(),1);
    await p.waitForRequest(r=>r.url().includes('/items/cord.webp')).catch(()=>assert(seen.some(x=>x.endsWith('/items/cord.webp'))));
    await p.evaluate(()=>go('arrival'));
    await ready();
    assert.equal(await p.locator('#stage .worldItem').count(),3);
    await p.click('#zoom');
    await p.click('#magnify');
    await p.waitForFunction(()=>[...document.querySelectorAll('.loupe img')].every(i=>i.complete&&i.src.includes('/art/hd/')));
    assert.equal(await p.locator('.loupe img').count(),4);
    await p.keyboard.press('Escape');
    if(mobile) {
      await p.evaluate(()=>go('supper'));
      await p.click('.frame-status.retry');
      await ready();
      assert.equal(await p.locator('#stage img.back').evaluate(i=>i.naturalWidth),1152);
    }
    await p.evaluate(()=>go('compare'));
    await p.waitForSelector('.frame-wait .last-frame img');
    assert.equal(await p.isVisible('#stage .picture'),false);
    if(mobile) await p.evaluate(()=>go('tidy'));
    release();
    await ready();
    if(!mobile) assert.equal(await p.locator('#stage .picture').count(),1);
    await p.evaluate(()=>go('packing'));
    await ready();
    await p.click('#home');
    await p.waitForSelector('.cover-art[data-ready]');
    await p.click('#start');
    await ready();
    assert.equal(await p.evaluate(()=>s.page),'packing');
    assert.equal(await p.locator('#stage .worldItem').count(),5);
    assert.deepEqual(errors,[]);
    console.log('PASS',mobile?'mobile':'desktop','poster, menu font, opening, HD zoom, failed request, delayed reveal, scene integrity, resume');
    await p.close();
  }
} finally {await browser.close()}
