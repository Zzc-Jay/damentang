'use strict';
const icons = {
  journal: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9q2-.7 4 .2M5 12q2-.7 4 .2M18 4v8l-1.6-1.7L15 12V5',
  chapters: 'M5 4.5v14M6 3h13l-3.2 4 3.2 4H6M5 21h12M2.5 21h1M9 15h10m-10 3h6',
  shelf: 'M3 6l16-3 2.5 14-3 .5M2 8h16v13H2zM4 18l4-5 3 3 2-2 3 4M12 11h.1',
  manual: 'M4 3h13a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 17h15M7 3v14M10.5 7h5M10.5 10h3',
  guide: 'M9 18h6m-5 3h4m-6-6c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7z',
  zoom: 'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8m-4-4v8',
  setup:
    'M2 6h4m4 0h12M2 12h12m4 0h4M2 18h4m4 0h12M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  eyes: 'M2 12Q12-3 22 12 12 27 2 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
};
icons.prepare = icons.setup;
function lineIcon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', icons[id]);
  icon.append(path);
  return icon;
}
for (const id of Object.keys(icons)) {
  const el = $('#' + id);
  el.prepend(lineIcon(id));
  if (!el.textContent && id !== 'eyes') el.append(el.ariaLabel);
}
// Fullscreen is requested only by a direct action. Leave unsupported browsers
// and embedded views with their own chrome; never guess the current window state.
if (document.fullscreenEnabled && document.documentElement.requestFullscreen && document.exitFullscreen) {
  const buttons = document.querySelectorAll('.fullscreen');
  icons.expand = 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6';
  icons.shrink = 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6';
  function reflect() {
    const active = !!document.fullscreenElement;
    for (const button of buttons) {
      const text = active ? '退出全屏' : '全屏';
      button.title = text;
      button.ariaLabel = text;
      button.replaceChildren(lineIcon(active ? 'shrink' : 'expand'));
      button.hidden = false;
    }
  }
  for (const button of buttons) {
    button.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        const message = '当前窗口无法切换全屏。';
        if (!modal.open) notice(message);
        else if (!content.querySelector('.screen-message')) {
          const messageEl = elem('small', 'screen-message', message);
          messageEl.setAttribute('role', 'status');
          content.prepend(messageEl);
        }
      }
      reflect();
    };
  }
  document.addEventListener('fullscreenchange', reflect);
  reflect();
}

function row(name, sub, action, right) {
  const button = btn('', action, 'row');
  if (right) button.append(elem('span', '', right));
  button.append(elem('b', '', name));
  if (sub) button.append(elem('small', '', sub));
  content.append(button);
  return button;
}
function bar(...opts) {
  const toolbar = elem('div', 'tools');
  toolbar.append(...opts.map(([label, action, cls]) => btn(label, action, cls)));
  content.append(toolbar);
  return toolbar;
}
function chapterList() {
  popup('章回', 'chapters');
  content.append(elem('small', '', '重读后会从所选章节继续存档，已解锁的章回、画面和结局都会保留。'));
  for (const [index, [part, name]] of gameChapters.entries()) {
    const entry = book.unlocked[index];
    const choice = row(
      entry ? name : '未开启',
      '',
      () => {
        popup('重读「' + name + '」？', 'confirm-chapter');
        content.append(elem('p', '', '本次进度将回到这一章开头。'));
        bar(['返回', chapterList], ['从这里开始', () => playFrom(entry), 'next']);
      },
      entry ? (index === page().chapter ? '当前' : '重读') : ''
    );
    choice.disabled = !entry;
    choice.classList.add('chapter-link');
    const state = elem('span', 'folio-mark', part);
    choice.prepend(state);
    const photo = entry && story[entry.page]?.art;
    if (entry && index === page().chapter) choice.setAttribute('aria-current','true');
    if (photo && book.images.includes(photo)) {
      choice.prepend(photoProof(photo, 'chapter-picture'));
    }
  }
  if (book.ends.length) row('已读结局', '', outcomes, book.ends.length + ' / 3').classList.add('outcome-link');
}
function outcomes() {
  popup('已读结局　' + book.ends.length + ' / 3', 'ending-index');
  for (const id of book.ends)
    row(
      endingNames[id],
      story[id].time,
      () => {
        popup(endingNames[id], 'finale reading-end');
        const img = elem('img');
        img.src = url(id);
        img.alt = pictures[id];
        content.append(img);
        for (const key of new Set([endingLead[id],id]))
          for (const [who, line] of story[key].lines) note(who, line);
        memories.attach(id, content);
        bar(['返回结局册', outcomes]);
      },
      '回看'
    );
  if (book.lastChoice)
    row('重选最后两次回答', '回到最后一通电话，保留已收集的结局。', () => playFrom(book.lastChoice), '重读');
}
function finish() {
  popup('终　·　' + endingNames[s.ending], 'finale');
  const img = elem('img');
  img.src = url(s.ending);
  img.alt = pictures[s.ending];
  content.append(img);
  memories.attach(s.ending, content, true);
  content.append(elem('p', 'closing', '已读结局　' + book.ends.length + ' / 3'));
  bar(
    ['主菜单', title],
    ['结局册', outcomes],
    ['回到最后一通电话', () => playFrom(book.lastChoice), 'next']
  ).lastChild.id = 'retry';
}
function note(head, line, detail) {
  const item = elem('article', 'note');
  item.append(elem('b', '', head), elem('p', '', line));
  if (detail) item.append(elem('small', '', detail));
  content.append(item);
  return item;
}
function journal(mode = '线索', era = '全部年份', person = '全部人物', focusKey = null, view = {}) {
  $('#journal').classList.remove('fresh');
  const divided = s.notes.includes('world');
  popup(divided ? '手记 · 两段人生' : '阿禾的手记', 'journal');
  const tabs = bar(
    ...['线索', '对话', '相簿'].map((tag) => [
      tag,
      () => {
        if (tag === '相簿') contactSheet(null, rememberPage());
        else if (tag !== mode || focusKey !== null) journal(tag, era, person);
      },
      tag === mode ? 'choice selected' : 'choice',
    ])
  );
  tabs.classList.add('tabs');
  for (const button of tabs.children) button.setAttribute('aria-pressed',button.textContent === mode);
  const resultList = elem('div','entry-roll');
  resultList.tabIndex = 0;
  resultList.setAttribute('role','region');
  resultList.ariaLabel = mode + '列表';
  const search = elem('input');
  search.type = 'search';
  search.placeholder = '搜索' + mode;
  search.ariaLabel = '搜索已读' + mode;
  search.autocomplete = 'off';
  search.maxLength = 70;
  search.value = view.query || '';
  const status = elem('span','hit-count');
  status.setAttribute('role','status');
  const query = elem('div', 'search-line');
  query.append(lineIcon('zoom'),search,status);
  const snapshot = () => ({query:search.value,top:resultList.scrollTop});
  const rememberPage = () => {
    const saved = snapshot();
    return () => journal(mode,era,person,focusKey,{...view, ...saved, filter:0});
  };
  function showRecords(emptyText) {
    const articles = [...content.querySelectorAll('article.note')];
    const empty = elem('p','no-records');
    content.append(query,resultList);
    resultList.append(...articles,empty);
    const norm = value => value.replace(/\s/g,'').toLowerCase();
    const texts = articles.map(a => norm([...a.children].filter(el => el.nodeName !== 'BUTTON').map(el => el.textContent).join(' ')));
    function narrow() {
      const q = norm(search.value);
      let number = 0;
      for (const [i, record] of articles.entries()) {
        record.hidden = !!q && !texts[i].includes(q);
        if (!record.hidden) number++;
      }
      status.textContent = number + ' 条';
      empty.hidden = number > 0;
      empty.textContent = articles.length ? '没找到这段文字，试试更短的词。' : emptyText;
      resultList.scrollTop = 0;
    }
    search.oninput = narrow;
    narrow();
    // Center the source only on the first jump. An album return can include
    // an explicit offset of zero if the reader scrolled back to the top.
    if (view.top != null) resultList.scrollTop = view.top;
    else if (focusKey !== null) content.querySelector('.highlight')?.scrollIntoView({block:'center'});
    if (view.filter) content.querySelectorAll('.filters select')[view.filter - 1]?.focus({preventScroll:true});
  }
  if (mode === '对话') {
    if (focusKey !== null) bar(['返回筛选结果', () => journal('线索', era, person, null, view.clues)]).classList.add('back-to-clues');
    for (let i = s.log.length - 1; i >= 0; i--) {
      const [id, who, line, when] = s.log[i];
      const p = story[id];
      const outside = ['safe', 'school', 'dawnSchool', 'depart', 'board'].includes(id);
      const item = note(who, line, (when || p.time + '　' + p.where) + (outside ? '　｜　玩家所见' : ''));
      if (i === focusKey) {
        item.classList.add('highlight');
      }
    }
    showRecords('走进故事后，听过的话会记在这里。');
    return;
  }
  if (has('before') && has('later') && check('drop', 'brick'))
    row('下街 · 阿满的草图', '', () => streetMap(false, rememberPage()), '查看');
  const filters = elem('div', 'filters');
  content.append(filters);
  function select(opts, val, act) {
    const el = elem('select');
    el.ariaLabel = opts[0];
    for (const o of opts) el.append(new Option(o, o, false, val === o));
    el.onchange = () => act(el.value);
    filters.append(el);
  }
  select(['全部年份', '1998', '2018'], era, (v) => journal(mode, v, person, null, {query:search.value,filter:1}));
  select(['全部人物', '妈妈', '父亲', '阿满', '阿禾', '周伯', '小姨'], person, (v) => journal(mode, era, v, null, {query:search.value,filter:2}));
  for (const id of s.notes.slice().reverse()) {
    const [time, tags, name, text] = evidence[id];
    if ((era !== '全部年份' && time !== era) || (person !== '全部人物' && !tags.includes(person))) continue;
    let source = time;
    if (divided && time === '1998') {
      if (['school','escaped','board','unplug','reverse','handle','bag'].includes(id))
        source += id === 'school' ? '　另一边 · 玩家所见' : '　另一边 · 通话中';
      else if (['knee','black','white','limit','memory','count','basin','pressman','aunt','dated','stamp'].includes(id))
        source += '　原来的经历';
    }
    const item = note(name, text, source + '　' + tags);
    item.dataset.year = time;
    const src = s.sources?.[id];
    if (memories.isDetail(id)) {
      item.classList.add('keepsake');
      item.append(elem('small', 'remembered', '夹在手记里的往事'));
    }
    if (id === 'dated' || id === 'dents' || id === 'family') {
      item.append(btn('核对原物 ›', () => {
        const back = rememberPage();
        if (id === 'family') return studyPortrait('fragment', back);
        if (id === 'dated') return studyDates(back);
        return studyWire(back);
      }, 'inline'));
    }
    if (id === 'deposition') {
      item.append(btn('回看原话 ›', () => deduction.reread(rememberPage()), 'inline'));
    } else if (
      !['times', 'bundle', 'dated', 'dents', 'clip', 'trace', 'relay'].includes(id) &&
      src &&
      s.log[src[1]]?.[0] === src[0]
    ) {
      item.append(btn('回看对话 ›', () => journal('对话', era, person, src[1], {clues:snapshot()}), 'inline'));
    } else if (id === 'times' || id === 'bundle') {
      item.append(
        btn(
          '查看原文 ›',
          () => {
            const back = rememberPage();
            popup(name);
            if (id === 'times') note('七月十七日 · 渡口纪事', text);
            else for (const [key, source] of slips) note(source, evidence[key][3]);
            bar(['返回手记', back]);
          },
          'inline'
        )
      );
    }
  }
  showRecords(s.notes.length ? '这个分类暂时没有记录。' : '调查过的物件和重要对话会记在这里。');
}
function help() {
  const pair = hints[s.page];
  if (!pair) return;
  popup('提示 · ' + page().where, 'hint-panel');
  note('先想一想', pair[0]);
  row(
    '看具体做法',
    '会告诉你下一步该查哪里。',
    (e) => {
      e.currentTarget.remove();
      note('下一步', pair[1]);
    },
    '展开'
  );
}
// A proof uses the same initial objects as the album. Only unlocked, uncropped
// images can appear on this contact sheet. It never mutates the run or a journal flag.
function photoProof(id, cls) {
  const proof = elem('span', cls);
  proof.ariaHidden = 'true';
  const image = albumWorld(id);
  if (id === 'post') {
    ink(image);
    if (!image.querySelector('[data-prop=paper]')) image.querySelector('.script')?.remove();
    if (!has('mail')) image.querySelector('.chop').style.filter = 'blur(3px)';
  }
  proof.append(image);
  return proof;
}
function contactSheet(anchor = null, returnToNotes = () => journal()) {
  popup('相簿', 'contact-sheet');
  const roll = elem('div','roll');
  const picturesSeen = book.images.filter((id) => Object.hasOwn(pictures, id));
  content.append(roll);
  for (const [n,id] of picturesSeen.entries()) {
    const link = btn('', () => album(id, true, null, returnToNotes), 'proof-link');
    link.ariaLabel = '第 ' + (n+1) + ' 张　' + pictures[id];
    link.append(photoProof(id,'album-proof'),elem('span','print-number', String(n+1).padStart(2,'0')));
    if (id === anchor) link.setAttribute('aria-current','true');
    roll.append(link);
  }
  if (!picturesSeen.length) content.append(elem('p','muted','到过的地方会收进这里。'));
  if (!main.hidden) bar(['回手记', returnToNotes]).classList.add('panel-foot');
  if (anchor) {
    const current = roll.querySelector('[aria-current]');
    current?.focus({preventScroll:true});
    current?.scrollIntoView({block:'nearest'});
  }
}
function album(id, browse = false, currentWorld = null, returnToNotes = () => journal()) {
  if (!book.images.includes(id) || (!browse && id === 'report' && s.page === 'report' && s.wide < 95)) {
    popup('展览选片');
    const frame = elem('div', 'crop'),
      im = elem('img');
    im.src = url('report');
    im.alt = '裁过的展览照片';
    frame.append(im);
    content.append(frame, elem('p', '', '先在原卷上展开右侧的遮纸。'));
    return;
  }
  popup(pictures[id], 'gallery');
  const frame = elem('div', 'loupe'),
    im = currentWorld ? currentWorld.cloneNode(true) : albumWorld(id);
  if (id === 'post') {
    ink(im);
    if (!im.querySelector('[data-prop=paper]')) im.querySelector('.script').remove();
    if (!has('mail')) {
      const mark = im.querySelector('.chop');
      mark.style.filter = 'blur(max(2px,.54cqw))';
      mark.ariaHidden = 'true';
    }
  }
  const reissued = !browse && s.page === 'depart';
  if (id === 'tickets') {
    const sheet = elem('div', 'print');
    frame.append(sheet);
    sheet.append(im);
    for (const i of [0, 1, 2]) {
      const piece = elem('div', 'ticket');
      ticketFace(piece, i, reissued);
      if (reissued && page().lines[s.at][3] !== 219) piece.querySelector('em').remove();
      sheet.append(piece);
    }
  } else frame.append(im);
  content.append(frame);
  const control = elem('div', 'controls');
  content.append(control);
  const zoom = btn('放大', () => scale(0.5, 0.5));
  zoom.id = 'magnify';
  zoom.setAttribute('aria-pressed', 'false');
  function scale(x, y) {
    const large = frame.classList.toggle('large');
    if (large) loading.enlarge(im);
    zoom.textContent = large ? '适应屏幕' : '放大';
    zoom.setAttribute('aria-pressed', String(large));
    if (large) {
      frame.scrollLeft = im.clientWidth * x - frame.clientWidth / 2;
      frame.scrollTop = im.clientHeight * y - frame.clientHeight / 2;
    }
  }
  let drag;
  im.onpointerdown = (e) => {
    if (!frame.classList.contains('large') || e.pointerType === 'touch') return;
    drag = [e.clientX + frame.scrollLeft, e.clientY + frame.scrollTop];
    im.setPointerCapture(e.pointerId);
  };
  im.onpointermove = (e) => {
    if (drag) {
      frame.scrollLeft = drag[0] - e.clientX;
      frame.scrollTop = drag[1] - e.clientY;
    }
  };
  im.onlostpointercapture = () => (drag = null);
  im.onclick = (e) => {
    if (frame.classList.contains('large')) return;
    // Clicks may originate on a nested stamp or note, not on the plate itself.
    const rect = im.getBoundingClientRect();
    if (rect.width && rect.height) scale((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };
  const index = book.images.indexOf(id),
    n = book.images.length;
  function step(delta) {
    const turn = btn(delta < 0 ? '上张' : '下张', () => {
      album(book.images[(index + delta + n) % n], true, null, returnToNotes);
      content.querySelector('[data-turn="' + delta + '"]').focus({preventScroll:true});
    });
    turn.dataset.turn = delta;
    turn.setAttribute('aria-keyshortcuts', delta < 0 ? 'ArrowLeft' : 'ArrowRight');
    return turn;
  }
  if (browse && n > 1) control.append(step(-1),elem('span', '', index + 1 + ' / ' + n));
  control.append(zoom);
  if (browse && n > 1) control.append(step(1));
  if (browse) control.append(btn('目录', () => contactSheet(id, returnToNotes)));
  if (!main.hidden && browse) control.append(btn('手记', returnToNotes));
  if (id === 'post')
    content.append(
      elem(
        'p',
        'transcript',
        letterText +
          '　｜　信封　大门塘上街饭店　曾建国收' +
          (has('mail') ? '　县城　1998.07.21' : '　邮戳模糊')
      )
    );
  if (id === 'tickets')
    content.append(
      elem(
        'p',
        'transcript',
        reissued ? '客车复班后重新买的票。旧票夹在户口本里。' : has('seat') ? evidence.seat[3] : '20:40　大门塘至县城　05 靠窗　06 左侧过道　07 右侧过道'
      )
    );
}
modal.addEventListener('keydown', (event) => {
  if (!modal.classList.contains('gallery')) return;
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const large = modal.querySelector('.loupe.large');
  if (large) {
    const pan = { ArrowLeft:[-70,0], ArrowRight:[70,0], ArrowUp:[0,-70], ArrowDown:[0,70] }[event.key];
    if (pan) {
      event.preventDefault();
      large.scrollBy(...pan);
    }
    return;
  }
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const item = step && content.querySelector('[data-turn="' + step + '"]');
  if (item) {
    event.preventDefault();
    if (!event.repeat) item.click();
  }
});
function applyPrefs() {
  document.body.style.setProperty('--reading', prefs.size + 'px');
  document.body.classList.toggle('contrast', prefs.contrast);
  document.body.classList.toggle('discreet', prefs.quiet);
  sound.level();
  motion.sync();
  activity();
  relayout();
}
function options(tab = 'screen') {
  popup('设置', 'preferences');
  const soundPage = tab === 'sound';
  const open = (next) => {
    options(next);
    content.querySelector('.tabs [aria-pressed=true]').focus({preventScroll:true});
  };
  const sections = bar(['阅读与画面', () => open('screen')], ['声音', () => open('sound')]);
  sections.classList.add('tabs');
  for (const [i, b] of [...sections.children].entries()) {
    b.setAttribute('aria-pressed', i === +soundPage);
    if (i === +soundPage) b.onclick = null;
  }
  const groupBody = elem('div', 'preference-body');
  content.append(groupBody);
  function switches(label, key, values) {
    const group = elem('section', 'switches');
    group.append(elem('strong', '', label));
    const buttons = elem('div', 'tools');
    group.append(buttons);
    group.setAttribute('role', 'group');
    group.ariaLabel = label;
    groupBody.append(group);
    function select(value) {
      prefs[key] = value;
      write(prefKey, prefs);
      if (key === 'sound' && value && !main.hidden) {
        sound.start();
        sound.change(ambienceId());
      }
      applyPrefs();
      paint();
    }
    function paint() {
      for (const [i, b] of [...buttons.children].entries()) {
        const on = prefs[key] === values[i][1];
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', on);
      }
    }
    for (const [name, value] of values) buttons.append(btn(name, () => select(value)));
    paint();
  }
  const hint = (text) => groupBody.append(elem('small', 'option-help', text));
  if (!soundPage) {
    const sample = elem('p', 'type-sample', story.back.lines[3][1]);
    sample.title = '字号预览';
    groupBody.append(sample);
    switches('阅读字号', 'size', [['小', 18], ['中', 20], ['大', 24]]);
    switches('文字对比', 'contrast', [['常规', false], ['高对比', true]]);
    switches('场景标记', 'markers', [['空闲后', 'auto'], ['显示', 'on'], ['隐藏', 'off']]);
    switches('调查辅助', 'quiet', [['常规', false], ['少提示', true]]);
    hint('少提示会收起手机物件清单，停用空闲提示。点眼睛图标仍可查看标记。');
    switches('画面动效', 'motion', [['跟随系统', 'auto'], ['仅交互', 'actions'], ['关闭', 'off']]);
    hint(matchMedia('(prefers-reduced-motion: reduce)').matches
      ? '依照系统设置，已暂停游戏动效。'
      : '仅交互保留拾取和机关动效，停用雨丝、灯光和尘埃。');
  } else {
    switches('游戏声音', 'sound', [['开启', true], ['关闭', false]]);
    for (const [key, label] of [
      ['volume', '总音量'], ['speechLevel', '对白'], ['musicLevel', '配乐'], ['effectsLevel', '环境与动作'],
    ]) {
      const slider = elem('input');
      slider.type = 'range';
      slider.min = 0;
      slider.max = 100;
      slider.value = prefs[key];
      slider.ariaLabel = label;
      const line = elem('label', 'volume');
      const amount = elem('span', 'percentage');
      amount.ariaHidden = 'true';
      line.append(elem('span', '', label), slider, amount);
      groupBody.append(line);
      const refresh = () => {
        amount.textContent = slider.value + '%';
        slider.setAttribute('aria-valuetext', amount.textContent);
        imprint.level(slider);
      };
      refresh();
      slider.oninput = () => {
        prefs[key] = +slider.value;
        refresh();
        sound.level();
        write(prefKey, prefs);
      };
    }
    hint('有扬声器图标的台词可以重听。拖到 0% 可以单独静音。');
  }
  bar(['玩法说明', () => manual(() => options(tab))], ['完成', () => modal.close(), 'next']).classList.add('panel-foot');
}
function manual(back) {
  popup('玩法说明', 'manual');
  const details = [
    ['第一步', '走进旧街', '点「继续」读完对话。遇到选项时，按自己的想法回答。'],
    ['调查', '查看场景', '点画面里的物件。找不到时，点右上角的眼睛显示标记。标记带勾，表示这件物品已查过。'],
    ['物件', '先选，再用', '点随身物件，再点画面里要使用的地方。再点一次已选物件就能放回。'],
    ['回看', '手记与细看', '在手记里查线索或重温对话。用「细看」放大画面。遇到难题时，先读「提示」，再决定要不要看具体做法。'],
    ['存档', '下次继续', '进度自动保存在当前浏览器。点左上角的「大门塘」返回主菜单。重读章节会替换本次进度，已解锁内容保留。'],
  ];
  for (const [tag, title, words] of details) {
    const block = note(title,words);
    block.prepend(elem('span','manual-label',tag));
  }
  content.append(elem('small', 'shortcuts', '键盘操作　空格或回车继续，Esc 打开设置或关闭当前窗口。'));
  bar(back ? ['返回设置', back, 'next'] : ['知道了', () => modal.close(), 'next']).classList.add('panel-foot');
}
$('#chapters').onclick = chapterList;
$('#shelf').onclick = () => contactSheet();
$('#journal').onclick = () => journal();
$('#zoom').onclick = () => {
  if (s.page === 'letterback') return studyDates();
  const detail = stage.querySelector('[data-detail]')?.dataset.detail;
  if (detail === 'wire' || (s.page === 'tidy' && has('phone'))) return studyWire();
  if (['fragment', 'repair', 'search', 'signed'].includes(detail)) return studyPortrait(detail);
  if (detail === 'roll') {
    popup('清点表影印件');
    content.append(elem('p', '', '下街铺户报数　｜　西间　行李寄存房　空'));
    return;
  }
  if (s.page === 'printshop') {
    popup('周记照相馆');
    content.append(elem('p', '', page().lines[s.at][1]));
    return;
  }
  if (s.page === 'compare' && s.age !== 0 && s.age !== 100) {
    popup('阿满手里的两张相片');
    content.append(elem('p', '', '先选中一张照片细看。回到柜台，点照片上的物件做记号。'));
    bar(['今照 · 拆窗前', () => view(0)], ['旧照 · 1998', () => view(100)]);
    function view(value) {
      const rail = stage.querySelector('.rail input');
      rail.value = value;
      rail.oninput();
      album(artId);
    }
    return;
  }
  if (s.page === 'letter' && !has('stamp')) {
    popup('残信');
    content.append(elem('p', '', letterText));
    return;
  }
  album(artId, false, stage.querySelector('.world'));
};
$('#guide').onclick = help;
$('#prepare').onclick = $('#setup').onclick = () => options();
$('#manual').onclick = () => manual();
applyPrefs();
title();
