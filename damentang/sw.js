// The classic edition owns its own service worker and caches under ./old/.
const CACHE = 'dmt-ferry-2.6.0';
const ROOT = new URL(self.registration.scope);
const paths = [
  'index.html','manifest.json','ferry/boat.svg','ferry/child-ticket.svg','fonts/title.woff2',
  'ferry/style.css?v=2.6.0','ferry/main.js?v=2.6.0','ferry/story.js?v=2.6.0','ferry/soundscape.js?v=2.6.0',
  'ferry/sound/cues.js?v=2.6.0','art/objects.webp',
  'ferry/reader.css?v=2.6.0','ferry/reader.js?v=2.6.0','art/hearth/meal.webp','art/hearth/parcel.webp',
  ...['key','pier','pierafter','moored','booth','boothafter','name','knock','binding','finds','memory','night','traces'].map(name=>'art/reed/'+name+'.webp'),
  'ferry/hall.css?v=2.6.0','ferry/hall.js?v=2.6.0','ferry/hall-story.js?v=2.6.0',
  'ferry/materials.css?v=2.6.0','ferry/silt.css?v=2.6.0','ferry/silt.js?v=2.6.0','ferry/silt-story.js?v=2.6.0',
  'ferry/dawn.css?v=2.6.0','ferry/dawn.js?v=2.6.0','ferry/dawn-story.js?v=2.6.0',
  ...['gate','ajar','echo','taken','quay','signed','sister','ferryman','items','cord','seal','book','return','watch','pair','home'].map(name=>'art/dawn/'+name+'.webp'),
  ...['loft','lane','winch','loftday','laneday','winchday','opened','lost','ebbed','rigged','items','window','below','instrument','voices','hem','paper'].map(name=>'art/silt/'+name+'.webp'),
  ...['items','marks','keeper','home'].map(name=>'art/hall/'+name+'.webp'),
  ...['hall','hallclear','theatre','theatreopen','archive','archiveopen','material','keepsake','offerings','sound','folio','testimony','vacant'].map(name=>'art/mineral/'+name+'.webp'),
  ...['actions','shore','shelter'].map(name=>'ferry/sound/'+name+'.mp3')
];
const files = new Set(paths.map(path=>new URL(path,ROOT).href));
const entry = new URL('index.html',ROOT).href;

self.addEventListener('install',event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(CACHE);
    await cache.addAll([...files].map(url=>new Request(url,{cache:'no-cache',priority:'low'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event => {
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key !== CACHE && (key.startsWith('dmt-ferry-') || key.startsWith('damentang-v') || key === 'damentang-fonts')) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

async function serve(request, url) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(url);
  if (!cached) return fetch(request);
  const range = request.headers.get('Range');
  // Media elements may request only part of the sound, even for local playback.
  if (!range) return cached;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return fetch(request);
  const bytes = await cached.blob();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]),bytes.size-1) : bytes.size-1;
  if (start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.size}});
  return new Response(bytes.slice(start,end+1,bytes.type),{status:206,headers:{
    'Content-Type':bytes.type,'Content-Range':'bytes '+start+'-'+end+'/'+bytes.size,
    'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
  }});
}

self.addEventListener('fetch',event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (url.pathname.startsWith(ROOT.pathname+'old/')) return;
  if (request.mode === 'navigate' && [ROOT.pathname,ROOT.pathname+'index.html'].includes(url.pathname)) {
    event.respondWith(serve(request,entry));
  } else if (files.has(url.href)) event.respondWith(serve(request,url.href));
});
