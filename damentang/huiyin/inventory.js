'use strict';
const inventory = (() => {
  // Inventory belongs to a story snapshot, including when replaying a chapter.
  // The dated photograph is on the sisters' counter. It never changes the hands holding it.
  const inPast = () =>
    [
      'photos',
      'packing',
      'plan',
      'tickets',
      'promise',
      'lock',
      'return',
      'store',
      'pane',
      'opened',
      'escape',
      'safe',
      'school',
      'dawnSchool',
      'depart',
      'board',
      'coach',
    ].includes(s.page);
  // These are the scenes that can actually acquire, select or use an item.
  // Keep the bag in the save, but never label an epilogue with the wrong year.
  const withItems = new Set([
    'arrival', 'truck', 'tidy', 'letter', 'date', 'compare', 'store', 'pane', 'after', 'report',
  ]);
  const pack = () => (inPast() ? (s.pastBag ??= {}) : (s.pouch ??= {}));
  const own = (id) => !!pack()[id];
  const names = itemNames;
  const pocketNames = {
    frame: '鱼窗',
    lens: '放大镜',
    print: '展照',
    letter: '残信',
    trace: '描图',
    band: '背带',
    negative: '底片',
  };
  const bag = elem('section', 'carry'),
    strip = elem('div', 'possessions');
  bag.ariaLabel = '随身物件';
  strip.setAttribute('aria-live', 'polite');
  const owner = elem('strong');
  bag.append(owner, strip);
  canvas.after(bag);
  function icon(id) {
    const wrap = elem('span', 'miniature');
    wrap.ariaHidden = 'true';
    wrap.append(sprite(id));
    return wrap;
  }
  let newest;
  const add = (id) => {
    if (!own(id)) newest = id;
    pack()[id] = true;
  };
  const remove = (id) => {
    delete pack()[id];
    if (s.tool === id) s.tool = null;
  };
  function sync() {
    main.classList.toggle('reading', !withItems.has(s.page));
    const past = inPast();
    const label = past ? '1998　秀兰' : '2018　姐妹';
    if (owner.textContent !== label) {
      owner.textContent = label;
      bag.ariaLabel = label + '的随身物件';
      bag.dataset.era = past ? '1998' : '2018';
    }
    const ids = Object.keys(pack());
    if (strip.dataset.items !== ids.join(',')) {
      strip.dataset.items = ids.join(',');
      strip.replaceChildren();
      if (!ids.length) strip.append(elem('span', 'vacant', '尚未拾取'));
      for (const id of ids) {
        const card = btn(
          '',
          () => {
            if (id === 'trace' && s.page === 'compare') {
              openTracing();
              return;
            }
            motion.clear();
            s.tool = s.tool === id ? null : id;
            sync();
            if (s.tool) motion.settle(card.querySelector('.miniature'), 4);
            save();
          },
          'belonging'
        );
        card.dataset.item = id;
        card.ariaLabel = names[id];
        card.title = names[id];
        card.append(icon(id), elem('span', 'item-name', names[id]));
        if (pocketNames[id]) card.append(elem('span', 'pocket-name', pocketNames[id]));
        strip.append(card);
        if (id === newest) {
          card.classList.add('acquired');
          requestAnimationFrame(
            () => (strip.scrollLeft = card.offsetLeft + card.offsetWidth - strip.clientWidth)
          );
        }
      }
      newest = null;
    }
    for (const b of strip.querySelectorAll('button')) b.ariaPressed = String(s.tool === b.dataset.item);
  }
  strip.addEventListener(
    'wheel',
    (e) => {
      if (strip.scrollWidth <= strip.clientWidth || !e.deltaY) return;
      strip.scrollLeft += e.deltaY;
      e.preventDefault();
    },
    { passive: false }
  );
  const remember = (...ids) =>
    ids.forEach((id) => {
      s.flags[id] = true;
      record(id);
    });
  function line(text, opts = [], who = '曾禾', cue) {
    sync();
    say(who, text, opts, false, cue);
    save();
  }
  function spot(id, label, x, y, fn, w = 13, h = 19) {
    return point(id, label, x, y, w, h, () => {
      const before = motion.snapshot(id);
      fn();
      drawWorld(own);
      sync();
      save();
      $('#eyes').hidden = !stage.querySelector('.hot:not([hidden])');
      motion.respond(before);
    });
  }
  function take(id, label, x, y, text, after, who) {
    if (own(id)) return;
    const pair = spot(id, label, x, y, () => {
      pair.forEach((b) => (b.hidden = true));
      add(id);
      remember(id);
      sound.effect('paper');
      if (after) after();
      else line('收起' + names[id] + '。' + text, [], who, id);
    });
  }
  function use(id, fail, fn) {
    if (s.tool !== id) {
      const hint = s.tool ? '这里用不上' + names[s.tool] + '。' : '';
      return line(hint + fail, [], '曾禾', 'need' + id[0].toUpperCase() + id.slice(1));
    }
    remove(id);
    sound.effect('unfold');
    fn();
  }
  function desk(title, text) {
    popup(title, 'workbench');
    const msg = elem('p', 'workmsg', text);
    content.append(msg);
    return msg;
  }

  function finishPuzzle(fx = 'latch') {
    modal.close();
    sound.effect(fx);
    render();
  }
  return { own, sync, add, remove, remember, line, spot, take, use, desk, finishPuzzle };
})();
