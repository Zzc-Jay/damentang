'use strict';
const $ = (s) => document.querySelector(s);
const stage = $('#stage'),
  voice = $('#voice'),
  actions = $('#actions'),
  extra = $('#investigation');
const modal = $('#modal'),
  content = $('#content'),
  cover = $('#cover'),
  main = $('main');
const saveKey = 'dmt.huiyin.play.1',
  prefKey = 'dmt.huiyin.prefs.1';
function elem(type, cls, str) {
  const e = document.createElement(type);
  if (cls) e.className = cls;
  if (str != null) e.textContent = str;
  return e;
}
function btn(label, fn, cls = 'choice') {
  const e = elem('button', cls, label);
  e.type = 'button';
  e.onclick = fn;
  return e;
}
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
const defaults = {
  size: 20,
  sound: true,
  volume: 65,
  musicLevel: 42,
  effectsLevel: 62,
  speechLevel: 90,
  contrast: false,
  markers: 'auto',
  motion: 'auto',
  quiet: false,
};
let prefs = { ...defaults, ...read(prefKey) };
const newRun = () => ({
  edition: 3,
  page: 'back',
  at: 0,
  flags: {},
  notes: [],
  log: [],
  seats: ['', '', ''],
  age: 46,
  wide: 42,
  order: [],
  routes: [],
  hug: false,
  truth: false,
});
const valid = (r) =>
  r &&
  Object.hasOwn(story, r.page) &&
  r.flags &&
  Array.isArray(r.notes) &&
  Array.isArray(r.log) &&
  Array.isArray(r.seats) &&
  Array.isArray(r.order) &&
  Array.isArray(r.routes);
const loaded = read(saveKey);
const usable =
  valid(loaded?.run) && loaded.unlocked && Array.isArray(loaded.images) && Array.isArray(loaded.ends);
const book = usable ? loaded : { run: null, unlocked: {}, images: [], ends: [] };
let s = book.run,
  artId = '',
  idle,
  statusId,
  canSave = true;
const page = () => story[s.page];
const has = (k) => !!s.flags[k];
const check = (...list) => list.every(has);

// Upgrade only the selected snapshot. An old chapter, a retry and a live run may
// have different progress. Never throw away completed puzzles or an ending.
function resumeRun(run) {
  const state = structuredClone(run);
  if (state.pastBag) delete state.pastBag.trace;
  if (state.edition === 3) return state;
  if (state.edition !== 2) upgradeInvestigation(state);

  // The old line offsets refer to a different cut. Keep the puzzles, chapter
  // snapshots and both decisions. Never start part-way through a new confession.
  const scene = story[state.page];
  if (scene.lines.length) {
    if (state.finished && endingNames[state.page]) state.at = scene.lines.length - 1;
    else if (state.page !== 'hug') state.at = 0;
  }
  if (state.page === 'truth' && !state.flags.deposition) delete state.reviewStep;
  if (state.flags.deposition) (state.findings ??= {}).wire = 'removed';
  if (state.page === 'tidy' && state.flags.mail) state.counterMinute = 50;
  // Only keep lines that still occur in this edition, along with their anchors.
  const log = [], indices = new Map();
  state.log.forEach((item, i) => {
    const [key, who, text] = item;
    const beat = story[key];
    if (!beat || (beat.lines.length && !beat.lines.some(([a,b]) => a === who && b === text))) return;
    indices.set(i, log.length);
    log.push(item);
  });
  for (const [id, ref] of Object.entries(state.sources || {})) {
    if (indices.has(ref[1])) ref[1] = indices.get(ref[1]);
    else delete state.sources[id];
  }
  state.log = log;
  state.edition = 3;
  return state;
}
function upgradeInvestigation(state) {
  const flags = state.flags;
  const reset = (...ids) => {
    for (const key of ids) {
      delete flags[key];
      if (state.sources) delete state.sources[key];
    }
    state.notes = state.notes.filter((id) => !ids.includes(id));
  };
  if (flags.postbeam || flags.board) {
    // The direction had already been used. Do not undo the player's sliding puzzle.
    flags.relay = true;
    flags.aligned = true;
  } else if (['compare', 'store'].includes(state.page)) {
    reset('brick', 'drop', 'trace', 'before', 'later');
    delete state.align;
    if (state.pouch) delete state.pouch.trace;
  }
  // These flags used to be granted just for opening the photo or entering a room.
  if (state.page === 'report') reset('knee', 'black', 'white');
  if (state.page === 'weigh') reset('limit');
  if (state.page === 'archive') reset('bundle');
  if (state.page === 'opened' && (state.routes.length || flags.exit)) {
    flags.surveyHall = flags.surveyEast = true;
  }
}
function notice(message, sticky = false) {
  clearTimeout(statusId);
  $('#status').hidden = false;
  $('#status').textContent = message;
  if (!sticky) statusId = setTimeout(() => ($('#status').hidden = true), 2500);
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    if (canSave) notice('当前浏览器未能写入存档，请保持页面打开。', true);
    canSave = false;
  }
}
function save() {
  book.run = s;
  write(saveKey, book);
}
// A page can reveal several facts before its closing line. Point the journal
// at the line that supports the clue, without granting that clue any earlier.
const evidenceLine = {
  family: 275, call: 280, peach: 60, bolt: 69, promise: 83, lock: 89,
  unplug: 97, escaped: 129, world: 135, aunt: 296, postoffice: 300,
  memory: 153, count: 155, confession: 316, sister: 189, result: 348,
};
function record(key) {
  if (!evidence[key] || s.notes.includes(key)) return;
  s.notes.push(key);
  s.sources ??= {};
  const anchor = evidenceLine[key];
  const origin = anchor && page().lines.find(line => line[3] === anchor);
  let i = s.log.length;
  if (origin) {
    const at = s.log.findLastIndex(([id, who, text]) =>
      id === s.page && who === origin[0] && text === origin[1]);
    if (at >= 0) i = at;
  }
  s.sources[key] = [s.page, i];
  $('#journal').classList.add('fresh');
}
function collect(id) {
  if (pictures[id] && !book.images.includes(id)) book.images.push(id);
}
let progress = [];
function say(name, line, opts = [], recordLine = true, take, autoplay = true) {
  const tag = elem('b', 'speaker', name);
  const { lines, sections } = page();
  if (lines.length) {
    let current = s.at + 1, total = lines.length;
    const counter = elem('small', 'count', current + ' / ' + total);
    if (sections?.length > 1) {
      const part = sections.findLastIndex(([at]) => at <= s.at);
      const start = sections[part][0], end = sections[part + 1]?.[0] ?? lines.length;
      counter.title = '整场对话　' + counter.textContent;
      current -= start;
      total = end - start;
      counter.textContent = '第' + (part + 1) + '段　' + current + ' / ' + total;
    }
    tag.append(counter);
    tag.style.setProperty('--portion', (current / total) * 100 + '%');
  } else if (progress.length)
    tag.append(elem('small', 'count', '调查　' + progress.filter(has).length + ' / ' + progress.length));
  voice.replaceChildren(tag, elem('p', '', line));
  const code = page().lines.length ? s.at : take;
  const key = code == null ? null : s.page + '.' + code;
  sound.dialogue(key, tag, name, line, autoplay);
  readWhole(line);
  actions.replaceChildren(...opts.filter(Boolean).map(([name, fn, cls]) => btn(name, fn, cls)));
  if (recordLine) {
    const last = s.log.at(-1);
    if (!last || last[0] !== s.page || last[1] !== name || last[2] !== line)
      s.log.push([s.page, name, line, moment().join('　')]);
    if (s.log.length > 640) {
      s.log.shift();
      for (const src of Object.values(s.sources || {})) if (Array.isArray(src)) src[1]--;
    }
    save();
  }
  $('.story').scrollTop = 0;
}
const to = (label, id, cls = 'next') => [label, () => go(id), cls];
const next = () => to(page().label, page().next);
const primary = (label, fn) => [label, fn, 'next'];
function inspect(id, name, line, opts = [], fx = 'page') {
  s.flags[id] = true;
  record(id);
  sound.effect(fx);
  say(name, line, opts, true, id);
}
function go(id) {
  if (!Object.hasOwn(story, id)) throw Error('Unknown scene ' + id);
  s.page = id;
  s.at = 0;
  s.pick = null;
  if (id === 'farewell') s.hug = false;
  if (id === 'ask') book.lastChoice = structuredClone(s);
  if (id === 'found') s.ending = !s.truth ? 'empty' : s.hug ? 'coach' : 'reunion';
  const chapter = page().chapter;
  if (!book.unlocked[chapter]) book.unlocked[chapter] = structuredClone(s);
  render();
  window.scrollTo(0, 0);
}
function playFrom(run) {
  s = resumeRun(run);
  if (run.edition !== 3) notice('已保留旧进度。可从章回重读新版剧情。');
  cover.hidden = true;
  cover.querySelector('.cover-art')?.remove();
  main.hidden = false;
  imprint.banks();
  modal.close();
  sound.start();
  if (!book.unlocked[page().chapter]) book.unlocked[page().chapter] = structuredClone(s);
  render();
  window.scrollTo(0, 0);
  if (!modal.open) {
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  }
}
function title() {
  modal.close();
  sound.stop();
  clearTimeout(idle);
  main.hidden = true;
  // Use the actual opening composition, including the cargo, from the title onward.
  if (!cover.querySelector('.cover-art')) {
    const art = elem('div', 'cover-art');
    art.ariaHidden = 'true';
    art.append(albumWorld('street'));
    cover.prepend(art);
  }
  cover.hidden = false;
  $('#start').textContent = s ? (s.finished ? '查看结局' : '继续游戏') : '开始游戏';
  const status = $('#resumeText');
  status.hidden = !s;
  status.replaceChildren();
  if (s?.finished) status.textContent = '已读结局　' + book.ends.length + ' / 3';
  else if (s) {
    status.append(gameChapters[page().chapter].slice(0, 2).join('　'), elem('span', '', page().where));
  }
  motion.sync();
  $('#chapters').hidden = !s;
  $('#shelf').hidden = !book.images.length;
  window.scrollTo(0, 0);
}
// A trip out to the cart or a second look at a photograph never rewinds the clock.
function moment() {
  const p = page();
  if (['tidy','truck','letter','date','postmark'].includes(s.page)) {
    const minute = {tidy:35,truck:39,letter:42,date:45,postmark:46}[s.page];
    s.counterMinute = Math.max(minute, s.counterMinute || 0, has('mail') && s.page === 'tidy' ? 50 : 0);
    return ['2018　18:' + s.counterMinute, p.where];
  }
  if (s.page === 'compare' && has('relay')) return ['2018　19:38', p.where];
  const section = p.sections?.findLast(([start]) => start <= s.at);
  return section ? [section[1], section[2]] : [p.time, p.where];
}
function labelScene() {
  const [time, name] = moment();
  const date = elem('em','',time);
  main.dataset.era = time.startsWith('1998') ? '1998' : '2018';
  if (s.page === 'depart') {
    const [year, day] = time.split('　');
    date.replaceChildren(document.createTextNode(year), elem('span', '', day));
  }
  $('#place').replaceChildren(date, document.createTextNode(name));
}
function showLine() {
  const p = page(),
    [name, line, cue] = p.lines[s.at];
  labelScene();
  storyDetail();
  if (s.page === 'truth') $('#guide').hidden = !deduction.waiting();
  const advance = () => {
    if (s.at + 1 < p.lines.length) {
      s.at++;
      showLine();
      return;
    }
    if (endingNames[s.page]) {
      sound.stopVoice();
      s.finished = true;
      save();
      finish();
      return;
    }
    go(p.next || (s.page === 'board' ? endingLead[s.ending] : null));
  };
  if (s.at === p.lines.length - 1) {
    p.notes.forEach((key) => record(key));
    if (endingNames[s.page]) {
      if (!book.ends.includes(s.page)) book.ends.push(s.page);
      memories.keep(s.page);
    }
  }
  const move = deduction.waiting()
    ? primary('核对父亲的话', () => deduction.review(advance))
    : primary(s.at + 1 === p.lines.length ? p.label : '继续', advance);
  say(name, line, [move]);
  if (cue) sound.effect(cue);
}
function ambienceId() {
  return ['quiet', 'dawnSchool', 'dawn', 'morning', 'statement', 'found', 'depart',
    'board', 'corridor', 'printshop', 'empty', 'reunion', 'coach'].includes(s.page)
    ? null
    : ['street', 'wait'].includes(artId)
      ? 'shore'
      : 'shelter';
}
// A render starts a new interaction. Never carry a selected tool between rooms.
function render() {
  motion.clear();
  s.tool = null;
  inventory.sync();
  const p = page(),
    [num, title] = gameChapters[p.chapter];
  $('#leaf').textContent = num;
  $('#title').textContent = title;
  stage.className = s.page;
  stage.style.removeProperty('--split');
  progress =
    {
      compare: ['todayBrick', 'landing', 'brick', 'drop'],
      tidy: ['frames', 'mail', 'phone', 'wire'],
      store: ['postbeam', 'board', 'bag', 'handle'],
      report: ['knee', 'black', 'white'],
    }[s.page] || [];
  extra.replaceChildren();
  actions.replaceChildren();
  const bg = elem('img', 'back');
  bg.draggable = false;
  bg.alt = isPairedMorning(s.page)
    ? '七月十八日清晨，左边是 1998 年的学校，右边是 2018 年饭店的电话。'
    : pictures[p.art];
  bg.src = url(p.art);
  if (p.art !== artId) bg.classList.add('enter');
  bg.onerror = () => notice('画面未载入。请检查资源或使用离线版。');
  stage.replaceChildren(bg);
  artId = p.art;
  labelScene();
  if (s.page !== 'report') collect(artId);
  sound.change(ambienceId());
  if (p.lines.length) {
    s.at = Math.min(p.lines.length - 1, Math.max(0, s.at | 0));
    showLine();
  } else rooms[s.page]();
  $('#eyes').hidden = !stage.querySelector('.hot:not([hidden])');
  $('#guide').hidden = !hints[s.page] || (s.page === 'truth' && !deduction.waiting());
  drawWorld(inventory.own);
  motion.sync();
  inventory.sync();
  activity();
  save();
  if (s.finished) finish();
}
function point(id, name, x, y, w, h, fn) {
  // Investigating the glass records a clue before the parcel is finished.
  const marked = () => {
    if (s.page === 'arrival' && id === 'glass') return has('wrapped');
    if (s.page === 'pane' && id === 'hem') return inventory.own('cloth') || has('reverse');
    return has(id);
  };
  const b = btn(
    '',
    () => {
      if (b.hidden || !b.isConnected) return;
      fn();
      if (!b.isConnected) return;
      b.classList.toggle('done', marked());
      mobile.classList.toggle('seen', marked());
      b.classList.toggle('new', !marked());
    },
    'hot ' + (marked() ? 'done' : 'new')
  );
  b.setAttribute('aria-label', name);
  b.dataset.point = id;
  b.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%';
  b.append(elem('i'), elem('label', '', name));
  stage.append(b);
  const mobile = btn(name, () => b.click(), 'inspect');
  mobile.dataset.pointlink = id;
  mobile.classList.toggle('seen', marked());
  extra.append(mobile);
  return [b, mobile];
}
function activity() {
  clearTimeout(idle);
  const show = prefs.markers === 'on';
  stage.classList.toggle('quiet', !show);
  $('#eyes').setAttribute('aria-pressed', String(show));
  $('#eyes').title = '线索标记 · ' + { auto: '空闲后显示', on: '常显', off: '隐藏' }[prefs.markers];
  if (!main.hidden && !prefs.quiet && prefs.markers === 'auto')
    idle = setTimeout(() => {
      stage.classList.remove('quiet');
      $('#eyes').setAttribute('aria-pressed', 'true');
    }, 9000);
}
$('#eyes').onclick = () => {
  prefs.markers = stage.classList.contains('quiet') ? 'on' : 'off';
  write(prefKey, prefs);
  activity();
};
function popup(caption, cls = '') {
  const moveFocus = modal.open && content.contains(document.activeElement);
  $('#caption').textContent = caption;
  content.replaceChildren();
  modal.className = cls;
  if (!modal.open) modal.showModal();
  else if (moveFocus) modal.querySelector('.x').focus({ preventScroll: true });
  motion.sync();
  modal.scrollTop = 0;
}
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
modal.addEventListener('close', () => {
  // A queued close event can arrive after a second panel has opened.
  if (modal.open) return;
  motion.sync();
  if (!main.hidden) activity();
});
$('#start').onclick = () => playFrom(s || newRun());
$('#home').onclick = () => {
  title();
  $('#start').focus({ preventScroll: true });
};
main.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#eyes')) activity();
});
document.addEventListener('keydown', (ev) => {
  if (modal.open || main.hidden || ev.altKey || ev.metaKey || ev.ctrlKey) return;
  if (ev.key === 'Escape') {
    ev.preventDefault();
    if (!ev.repeat) options();
    return;
  }
  if (ev.target.matches('button,input,select,a')) return;
  if (continuePage && (ev.key === 'Enter' || ev.key === ' ')) {
    ev.preventDefault();
    if (!ev.repeat) continuePage();
    return;
  }
  if ((ev.key === 'Enter' || ev.key === ' ') && actions.childElementCount === 1 && !ev.repeat) {
    ev.preventDefault();
    actions.firstElementChild.click();
  }
});
