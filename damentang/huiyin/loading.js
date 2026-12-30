'use strict';
// The offline build has every original in memory. Only network games need tiers,
// speculation and a back buffer. Save data always use scene and prop IDs, never URLs.
const loading = (() => {
  const local = !!window.embedded;
  const revision = document.querySelector('meta[name="huiyin-art"]')?.content;
  const soundVersion = document.querySelector('meta[name="huiyin-sound"]')?.content;
  const narrow = matchMedia('(max-width: 900px)').matches;
  const web = (name) => 'art/web/' + name + '.webp?v=' + revision;
  const image = (name) => web(narrow && !name.startsWith('items/') ? 'small/' + name : name);
  const poster = () => web(narrow ? 'poster-small' : 'poster');
  const opening = () => !local && s?.page === 'back';
  const preview = web('preview');
  let version = 0, idleTimer, waiting, timer, menuTimer;
  const nextImages = new Map();

  function read(src, priority = 'auto') {
    const img = new Image();
    img.alt = '';
    img.fetchPriority = priority;
    img.src = src;
    return img.decode().then(() => img);
  }

  // A single future scene, never a recursive walk through the story.
  function prepare(id) {
    clearTimeout(idleTimer);
    const link = navigator.connection;
    if (local || !id || id === 'back' || link?.saveData || /2g$/.test(link?.effectiveType)) return;
    idleTimer = setTimeout(() => {
      if (document.hidden) return;
      const art = story[id].art;
      const names = [art];
      if (id === 'compare') names.push('studio18');
      if (isPairedMorning(id)) names.push(art === 'wait' ? 'counter' : 'wait');
      if (layers.has(art)) {
        // Do not create or alter either inventory when resuming from the menu.
        const bag = ['store98', 'pane', 'opened'].includes(art) ? s?.pastBag : s?.pouch;
        const pieces = sceneItems(art, k => !!bag?.[k], k => !!s?.flags[k], id);
        for (const item of pieces) names.push('items/' + item.id);
      }
      const sources = new Set(names.map(image));
      for (const src of nextImages.keys()) if (!sources.has(src)) nextImages.delete(src);
      for (const src of sources) {
        if (nextImages.has(src)) continue;
        const img = new Image();
        img.fetchPriority = 'low';
        nextImages.set(src, img);
        img.src = src;
      }
    }, 850);
  }

  function clearWait() {
    clearTimeout(timer);
    waiting?.remove();
    waiting = null;
    stage.removeAttribute('aria-busy');
    extra.inert = false;
  }
  function title() {
    const token = ++version;
    clearWait();
    clearTimeout(idleTimer);
    const existing = cover.querySelector('.cover-art');
    if (existing?.dataset.ready) {
      prepare(s?.page);
      return;
    }
    existing?.remove();
    const art = elem('div', 'cover-art');
    art.ariaHidden = 'true';
    cover.prepend(art);
    if (local) {
      art.append(albumWorld('street'));
      return;
    }
    const world = elem('div', 'world');
    world.dataset.art = 'street';
    const retry = btn('重新加载封面', () => {
      retry.remove();
      title();
    }, 'retry-cover');
    const active = () => token === version && art.isConnected;
    const reveal = (pic, final) => {
      if (!active() || art.dataset.ready) return;
      pic.className = 'plate' + (final ? ' full-plate' : ' wash');
      world.insertBefore(pic, world.querySelector('canvas'));
      if (!world.isConnected) {
        art.append(world);
        motion.sync();
      }
      if (final) {
        clearTimeout(menuTimer);
        retry.remove();
        art.dataset.ready = 'true';
        prepare(s?.page);
      }
    };
    const showRetry = () => {
      if (active() && !art.dataset.ready) cover.append(retry);
    };
    clearTimeout(menuTimer);
    menuTimer = setTimeout(showRetry, 12000);
    read(preview, 'high').then(pic => reveal(pic, false), () => {});
    read(poster(), 'high').then(pic => reveal(pic, true), showRetry);
  }
  function leaveTitle() {
    ++version;
    clearTimeout(menuTimer);
    clearTimeout(idleTimer);
    cover.querySelector('.retry-cover')?.remove();
    const art = cover.querySelector('.cover-art');
    if (!art?.dataset.ready) art?.remove();
  }

  // Preserve the previous painted layers, including the crop on the exhibition
  // print. Never duplicate buttons, IDs or a second interactive stage.
  function previous() {
    if (local) return;
    if (waiting) return waiting.querySelector('.last-frame');
    const frame = elem('div', 'last-frame');
    frame.style.setProperty('--split', stage.style.getPropertyValue('--split'));
    const artwork = stage.querySelectorAll(':scope > .back, :scope > .world, :scope > .reveal');
    for (const layer of artwork) {
      const copy = layer.cloneNode(true);
      copy.classList.remove('enter');
      for (const el of copy.querySelectorAll('button,input,[id]')) el.remove();
      frame.append(copy);
    }
    if (!frame.childElementCount && opening() && cover.querySelector('.wash')) {
      const still = elem('img', 'back');
      still.src = preview;
      frame.append(still);
    }
    return frame;
  }
  function present(frame) {
    if (local) return;
    const token = ++version;
    clearTimeout(idleTimer);
    clearWait();
    const pics = [...stage.querySelectorAll('img')];
    if (pics.every(pic => pic.complete && pic.naturalWidth)) {
      prepare(page().next);
      return;
    }
    stage.setAttribute('aria-busy', 'true');
    extra.inert = true;
    waiting = elem('div', 'frame-wait');
    frame.inert = true;
    frame.ariaHidden = 'true';
    waiting.append(frame);
    stage.after(waiting);
    let attempt = 0;
    function show() {
      const run = ++attempt;
      const live = () => token === version && run === attempt;
      const hint = elem('span', 'frame-status', '画面载入中…');
      hint.setAttribute('role', 'status');
      waiting.replaceChildren(frame, hint);
      function failed() {
        if (!live() || !waiting) return;
        const retry = btn('重新加载画面', () => {
          for (const pic of pics) {
            if (!pic.complete || !pic.naturalWidth) {
              const src = new URL(pic.src);
              src.searchParams.set('retry', String(attempt));
              pic.src = src.href;
            }
          }
          show();
        }, 'frame-status retry');
        waiting.replaceChildren(frame, retry);
      }
      clearTimeout(timer);
      timer = setTimeout(failed, 12000);
      Promise.all(pics.map(pic => pic.decode())).then(() => {
        if (!live()) return;
        clearWait();
        prepare(page().next);
      }, failed);
    }
    show();
  }

  // Keep the usable proxy visible until the original has fully decoded.
  function enlarge(root) {
    if (local) return;
    const pics = root.matches('img') ? [root] : root.querySelectorAll('img');
    for (const pic of pics) {
      const key = pic.src.match(/\/art\/web\/(?:small\/)?((?:items\/)?[\w-]+\.webp)/)?.[1];
      if (!key) continue;
      read(asset(key)).then(hd => {
        if (pic.isConnected) pic.src = hd.src;
      }, () => {});
    }
  }
  return { title, leaveTitle, opening, poster, image, previous, present, enlarge, soundVersion };
})();
