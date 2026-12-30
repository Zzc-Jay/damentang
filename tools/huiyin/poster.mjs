// Build the transfer copies of the title only. The live, interactive scene and
// its source images are unchanged. Run after updating the street or its props.
// Requires Node 20+, playwright-core and a local Chrome/Edge/Chromium. Encoding
// also needs ffmpeg with libwebp. No server, game build or Git checkout needed.
//   node poster.mjs [--check] [--proof]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

const game = fileURLToPath(new URL('../../damentang/huiyin/', import.meta.url));
const readSource = file => fs.readFileSync(path.join(game, file), 'utf8');
const { values } = parseArgs({ options: { check: { type: 'boolean' }, proof: { type: 'boolean' } } });
const dest = path.join(game, 'art', 'web');
const proof = path.resolve('.tmp', 'hy-speed-art');
const jobs = [
  { file: 'poster.webp', width: 1920, quality: 94, budget: 700000 },
  { file: 'poster-small.webp', width: 1280, quality: 93, budget: 380000 },
  { file: 'preview.webp', width: 320, quality: 78, budget: 14000 },
];

function launch() {
  const executablePath = process.env.HUIYIN_BROWSER || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/chromium-browser',
    chromium.executablePath(),
  ].find(file => fs.existsSync(file));
  assert(executablePath, 'Set HUIYIN_BROWSER to your local Chromium executable');
  return chromium.launch({
    executablePath, headless: true,
    args: ['--disable-background-networking','--no-first-run','--mute-audio'],
  });
}

// This isolated document uses the real album plate without running the game,
// touching a save, or requiring any previously generated poster. At 16:9 the
// original .world fills the plate exactly. Gradients and rain stay live in-game.
async function composition(browser) {
  const page = await browser.newPage({ deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const origin = 'http://huiyin.test/';
  const sources = new Map(['street', 'items/glass', 'items/paperWrap', 'items/cord'].map(id => [
    origin + id + '.webp', path.join(game, 'art', 'hd', id + '.webp'),
  ]));
  const html = `<!doctype html><meta charset="utf-8">
    <style>
      * { box-sizing:border-box }
      body { margin:0 }
      ${readSource('workshop.css')}
      ${readSource('materials.css')}
      ${readSource('river.css')}
      body::before, #cover::before, #cover::after { display:none !important }
    </style>
    <section id="cover"><div class="cover-art"></div></section>
    <script>
      const elem = (tag, css = '') => Object.assign(document.createElement(tag), {className:css});
      const url = name => name + '.webp';
      ${readSource('story.js')}
      ${readSource('world.js')}
      document.querySelector('.cover-art').append(albumWorld('street'));
    </script>`;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const target = route.request().url();
    if (target === origin) return route.fulfill({ contentType: 'text/html', body: html });
    if (sources.has(target)) return route.fulfill({ path: sources.get(target) });
    errors.push('Unexpected resource ' + target);
    return route.abort();
  });
  await page.goto(origin);
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
  assert.deepEqual(errors, []);
  assert.deepEqual(await page.evaluate(() => [...document.images].map(img => img.src)), [...sources.keys()]);
  return page;
}

async function render(page, width) {
  await page.setViewportSize({ width, height: width * 9 / 16 });
  await page.evaluate(() => {
    const world = document.querySelector('.world');
    const plate = world.querySelector('.plate').getBoundingClientRect();
    if (plate.x || plate.y || plate.width !== innerWidth || plate.height !== innerHeight ||
        world.childElementCount !== 4 || document.querySelector('canvas,button') || document.body.innerText.trim())
      throw Error('Expected the full street plate and its three props');
    for (const item of world.querySelectorAll('.worldItem')) {
      const rect = item.getBoundingClientRect();
      const [x,y,w,h] = placement[item.dataset.prop];
      const actual = [rect.left,rect.top,rect.width,rect.height];
      const expected = [x*innerWidth/500,y*innerHeight/282,w*innerWidth/500,h*innerHeight/282];
      if (actual.some((n,i) => Math.abs(n-expected[i]) > 0.1) ||
          !getComputedStyle(item).filter.includes('drop-shadow') ||
          getComputedStyle(item.querySelector('.sprite')).transform === 'none')
        throw Error('Incorrect registration or materials for ' + item.dataset.prop);
    }
  });
  return page.screenshot({ animations: 'disabled', type: 'png' });
}

function encode(png, quality) {
  return execFileSync('ffmpeg', [
    '-v','error','-nostdin','-i','pipe:0','-frames:v','1','-c:v','libwebp',
    '-pix_fmt','bgra','-quality',String(quality),'-compression_level','6','-f','webp','pipe:1',
  ], { input: png, windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
}

// Compare the browser's decoded transfer copy against the lossless screenshot
// at the same resolution, including a separate measurement on the fish window.
async function measure(page, png, webp) {
  return page.evaluate(async data => {
    const canvas = document.createElement('canvas');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    async function pixels(src) {
      const image = new Image();
      image.src = src;
      await image.decode();
      if (image.naturalWidth !== innerWidth || image.naturalHeight !== innerHeight) throw Error('Wrong resolution');
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, innerWidth, innerHeight).data;
    }
    const original = await pixels(data[0]), compressed = await pixels(data[1]);
    function psnr({ left,top,right,bottom }) {
      let sum = 0, count = 0;
      for (let y=Math.floor(top); y<bottom; y++) {
        for (let x=Math.floor(left); x<right; x++) {
          const i = (y * innerWidth + x) * 4;
          const delta = .2126*(original[i]-compressed[i]) + .7152*(original[i+1]-compressed[i+1])
            + .0722*(original[i+2]-compressed[i+2]);
          sum += delta * delta;
          count++;
        }
      }
      return Math.round(1000 * Math.log10(255*255*count/sum)) / 100;
    }
    return ['.plate','[data-prop=glass]'].map(q => psnr(document.querySelector(q).getBoundingClientRect()));
  }, ['data:image/png;base64,' + png.toString('base64'), 'data:image/webp;base64,' + webp.toString('base64')]);
}

const browser = await launch();
try {
  const page = await composition(browser);
  if (values.proof) fs.mkdirSync(proof, { recursive: true });
  for (const job of jobs) {
    const png = await render(page, job.width);
    const output = path.join(dest, job.file);
    const bytes = values.check ? fs.readFileSync(output) : encode(png, job.quality);
    if (values.proof) fs.writeFileSync(path.join(proof, job.file.replace('.webp', '.png')), png);
    const [luma, fish] = await measure(page, png, bytes);
    console.log(job.file, job.width + '×' + job.width * 9 / 16, bytes.length, 'bytes · luma PSNR', luma, 'dB · fish', fish, 'dB');
    assert(bytes.length <= job.budget, 'Transfer budget exceeded for ' + job.file);
    assert(Math.min(luma, fish) >= (job.width === 320 ? 28 : 36), 'Quality check failed for ' + job.file);
    job.bytes = bytes;
  }
  if (!values.check) {
    fs.mkdirSync(dest, { recursive: true });
    for (const {file,bytes} of jobs) {
      const target = path.join(dest, file);
      if (!fs.existsSync(target) || !fs.readFileSync(target).equals(bytes)) fs.writeFileSync(target, bytes);
    }
  }
} finally {
  await browser.close();
}
