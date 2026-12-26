// Keep this game's offline files separate from other projects on the same origin.
const CACHE = 'damentang-v1.0.1';
const ROOT = new URL(self.registration.scope);
const paths = [
  'index.html','css/style.css?v=1.0.1','fonts/title.woff2','images/pond.webp',
  'manifest.json','favicon.svg',
  ...['data','audio','storage','puzzles','engine','main'].map(name=>'js/'+name+'.js?v=1.0.1'),
  'audio/amb_bedroom.mp3',
  'audio/amb_hall.mp3',
  'audio/amb_passage.mp3',
  'audio/amb_seal.mp3',
  'audio/amb_study.mp3',
  'audio/amb_village.mp3',
  'audio/sfx_click.mp3',
  'audio/sfx_collect.mp3',
  'audio/sfx_dark.mp3',
  'audio/sfx_door_open.mp3',
  'audio/sfx_ending.mp3',
  'audio/sfx_lock_unlock.mp3',
  'audio/sfx_mechanism.mp3',
  'audio/sfx_reveal.mp3',
  'audio/sfx_save.mp3',
  'audio/sfx_seal_break.mp3',
  'audio/sfx_solve.mp3',
  'audio/sfx_use.mp3',
  'images/bg/bg_ancestral_hall.jpg',
  'images/bg/bg_bedroom.jpg',
  'images/bg/bg_dark_passage.jpg',
  'images/bg/bg_seal_chamber.jpg',
  'images/bg/bg_study.jpg',
  'images/bg/bg_village_entrance.jpg',
  'images/icon-512.svg',
  'images/items/item_amulet.png',
  'images/items/item_ancestral_ward.png',
  'images/items/item_aunt_letter.png',
  'images/items/item_basement_map.png',
  'images/items/item_boat_hook.png',
  'images/items/item_candle.png',
  'images/items/item_dagger.png',
  'images/items/item_family_photo.png',
  'images/items/item_hidden_truth.png',
  'images/items/item_letter.png',
  'images/items/item_pattern_clue.png',
  'images/items/item_ritual_note.png',
  'images/items/item_ritual_text.png',
  'images/items/item_rusty_key.png',
  'images/items/item_seal_token.png',
  'images/items/item_torn_genealogy.png',
  'images/npc/npc_keepers.png',
  'images/sc/sc_seal_door.png',
  'images/sc/sc_study_drawer.png',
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
      if (key !== CACHE && (key.startsWith('damentang-v') || key === 'damentang-fonts')) {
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
  if (request.mode === 'navigate' && [ROOT.pathname,ROOT.pathname+'index.html'].includes(url.pathname)) {
    event.respondWith(serve(request,entry));
  } else if (files.has(url.href)) event.respondWith(serve(request,url.href));
});
