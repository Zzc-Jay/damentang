'use strict';
// The cut print and its missing piece share the same plate and the same cut.
// Looking at the fragment never unlocks the complete photograph in the album.
function cutPortrait(fit = false) {
  const card = elem('div', 'split-print');
  card.ariaHidden = 'true';
  for (const part of fit ? ['cut-photo', 'lost-piece'] : ['cut-photo']) {
    const image = elem('img', part);
    image.src = url('reunion');
    image.draggable = false;
    image.alt = '';
    card.append(image);
  }
  return card;
}

function studyPortrait(kind, back) {
  const signed = kind === 'signed', found = kind === 'search', joined = kind === 'repair';
  popup(signed ? '相片背面' : found ? '寻人启事' : joined ? '两片相纸' : '被剪过的全家福', 'portrait-study');
  const mount = elem('div', 'print-mat' + (found ? ' is-flyer' : ''));
  const note = signed ? '相片背面只写着她的名字。' : found
    ? '两行号码已经划掉，底下还有一行蓝笔写的号码。'
    : joined ? '小姨带回的小像嵌进了剪口。袖口边还留着一道细缝。'
      : '妈妈的脸被剪了下来，花袖子还贴在小阿禾肩头。';
  mount.append(signed ? elem('div','print-back','林秀兰') : found ? leaflet(false, true) : cutPortrait(joined));
  content.append(mount, elem('p', 'missing-id', note));
  if (back) bar(['返回手记', back]);
}

function brassTerminals(host) {
  const plate = elem('figure', 'terminals');
  plate.setAttribute('role', 'img');
  plate.ariaLabel = '上柜机背面。一股铜丝弯成小钩，另一股切口平直。';
  const id = host === content ? 'detail' : 'counter';
  const marks = Array.from({ length: 24 }, (_, i) => {
    const x = 11 + (17 * i * i + 41 * i) % 283, y = 12 + (13 * i + 1) % 103;
    return `<path d="M${x} ${y}l${i % 4 + 1} -1" stroke="${i % 3 ? '#d3b58f' : '#000'}" opacity=".21"/>`;
  }).join('');
  plate.innerHTML = `<svg viewBox="0 0 320 126" aria-hidden="true">
    <defs>
      <linearGradient id="ebony-${id}" x2=".42" y2="1">
        <stop stop-color="#45362a"/><stop offset=".42" stop-color="#29221d"/>
        <stop offset="1" stop-color="#171616"/>
      </linearGradient>
      <linearGradient id="bronze-${id}" x2=".65" y2="1">
        <stop stop-color="#d3b982"/><stop offset=".17" stop-color="#9f7950"/>
        <stop offset=".68" stop-color="#685033"/><stop offset="1" stop-color="#3e3628"/>
      </linearGradient>
      <pattern id="grain-${id}" patternUnits="userSpaceOnUse" width="19" height="13">
        <path d="M0 3l6-1 13 1M0 8l8 1 11-1M0 11h19" stroke="#bcb5a5" opacity=".11" stroke-width=".55"/>
        <path d="M3 0l-2 13M15 0v13" stroke="#120e09" opacity=".22" stroke-width=".7"/>
      </pattern>
    </defs>
    <rect x="4" y="4" width="312" height="118" rx="6" fill="url(#ebony-${id})" stroke="#826749" stroke-width="2"/>
    <rect x="9" y="9" width="302" height="108" rx="4" fill="url(#grain-${id})" stroke="#a28b6a" opacity=".8"/>
    ${marks}
    <path d="M13 10H306M162 26v74" stroke="#9a8163" stroke-width=".8" opacity=".4"/>
    ${[19,301].flatMap(x=>[19,107].map(y=>`<g transform="translate(${x},${y}) rotate(${x-y})">
      <circle r="5.4" fill="#15130f"/><circle r="4.2" fill="#625443" stroke="#ac946d" stroke-width=".6"/>
      <path d="M-3 0H3" stroke="#15120e" stroke-width="1.4"/></g>`)).join('')}
    ${[84,236].map(x => `<g transform="translate(${x},39)">
      <ellipse cy="4" cx="1" rx="24" ry="23" fill="#120f0e"/>
      <circle r="23" fill="#544634" stroke="#8f7654"/>
      <circle r="21.2" fill="url(#bronze-${id})" stroke="#352719"/>
      <circle r="17.5" fill="#211915" stroke="#b29364" stroke-width=".7"/>
      <g transform="rotate(${x===84?-4:12})">
        <path d="M-17 2l8-13H9l8 13-8 14H-9z" fill="#5d432d" stroke="#1f1812"/>
        <path d="M-16 0l8-14H8l8 14-8 14H-8z" fill="url(#bronze-${id})" stroke="#b99a63" />
        <path d="M-16 0l8-14H8" fill="none" stroke="#d3b781" stroke-width="1.7"/>
        <circle r="9.6" fill="#1f1b17" stroke="#ceb080" stroke-width=".6"/>
        <circle r="7.4" fill="#786948" stroke="#392f22"/>
        <path d="M-5 4l10-8" stroke="#15120e" stroke-width="3.7"/>
        <path d="M-4 5l10-8" stroke="#d4c194" stroke-width=".94"/>
      </g>
    </g>`).join('')}
    <g fill="none">
      <path d="M74 123Q77 108 80 96M246 123L242 98" stroke="#120e09" stroke-width="17"/>
      <path d="M74 123Q77 108 80 96M246 123L242 98" stroke="#70422a" stroke-width="12"/>
      <path d="M72 122L78 95M243 122L239 98" stroke="#ac7352" stroke-width="1.9"/>
      <path d="M74 122L80 96M246 122L242 98" stroke="#281c15" stroke-width="11" opacity=".45" stroke-dasharray="1 3"/>
      <path d="M80 100C81 86 64 92 66 78C68 66 85 67 85 79M242 100L238 71" stroke="#542f1a" stroke-width="8.2"/>
      <path d="M80 100C81 86 64 92 66 78C68 66 85 67 85 79M242 100L238 71" stroke="#b56639" stroke-width="5.5"/>
      <path d="M79 99C80 86 63 92 65 77C67 65 84 66 84 79M240 100L236 71" stroke="#f0b67d" stroke-width="1.6"/>
      <path d="M238 71l1 5m-3-4 1 8M69 73q3-5 10-3" stroke="#f3d0ab" stroke-width=".9"/>
    </g>
  </svg>`;
  host.append(plate);
  return plate;
}
function studyWire(back) {
  popup('上柜机背面 · 两个线头', 'wire-study');
  brassTerminals(content);
  const text = s.page === 'tidy' && !s.notes.includes('dents')
    ? '听筒的卷线还连着机身。另一截旧线早已脱开，左边的铜丝弯成钩，右边的切口很齐。'
    : evidence.dents[3];
  content.append(elem('p', '', text));
  if (back) bar(['返回手记', back]);
}

// Both clues were written on the same day. The handwritten date is not a signature.
function leaflet(back, marked = false) {
  const paper = elem('article', 'flyer' + (back ? ' reverse-side' : ''));
  if (back) {
    paper.append(elem('small', '', '七月廿一'), elem('b', '', '建国到县城，'), elem('b', '', '拿走二十张。'));
  } else {
    const portrait = elem('span', 'flyer-id');
    const photo = elem('img');
    photo.src = url('reunion');
    photo.alt = '';
    portrait.append(photo);
    paper.append(elem('b', '', '寻 人 启 事'), portrait, elem('strong', '', '林秀兰'),
      elem('small', '', '七月十七日失去联系'), elem('small', '', '如有消息，请联系秀珍'));
    if (marked) {
      // Keep the annotated copy distinct from the photograph of the 1998 flyer.
      const log = elem('span','number-changes');
      log.ariaLabel = '旧号码划掉了两次，最后一个号码还在。';
      log.append(elem('s','','５２１８３'),elem('s','','３７２１１０'),elem('i','','６８２７９１'));
      paper.append(log);
    }
  }
  return paper;
}
function lettersTogether(back) {
  const row = elem('div', 'papers-pair');
  const envelope = elem('article', 'postage');
  const stamp = elem('div', 'county-mark');
  stamp.append(elem('small', '', '湖 南 · 县 城'), elem('b', '', '1998.07.21'), elem('small', '', '邮　政'));
  envelope.append(stamp, elem('span', '', '大门塘　上街饭店'), elem('b', '', '曾建国　收'));
  row.append(leaflet(back), envelope);
  return row;
}
function studyDates(back) {
  popup('寻人启事与信封', 'dates-study');
  const solved = has('dated') || !!back;
  const flipped = solved || has('flipped');
  const copy = solved ? evidence.dated[3] : flipped
    ? '背面写着“七月廿一　建国到县城，拿走二十张。”信封的县城邮戳是 1998 年 7 月 21 日。'
    : '正面印着林秀兰的小像。七月十七日失去联系，如有消息，请联系秀珍。信封上的收信人是曾建国。';
  content.append(lettersTogether(flipped), elem('p', '', copy));
  if (back) bar(['返回手记', back]);
}
rooms.letterback = () => {
  const flip = () => {
    if (has('flipped')) return;
    s.flags.flipped = true;
    sound.effect('unfold');
    render();
  };
  const ready = has('dated');
  const row = lettersTogether(has('flipped'));
  stage.append(row);
  if (ready) {
    inventory.line('那天爸也在县城。可是谁进了邮局，纸上没写。', [next()], '手记 · 两个日期');
    return;
  }
  if (!has('flipped')) {
    const turn = btn('', flip, 'turn-notice');
    turn.ariaLabel = '翻过寻人启事';
    row.append(turn);
    inventory.line('小姨把启事正反两面都拍了过来。背面那行圆珠笔字，她描过两遍。', [primary('看启事背面', flip)], '小姨的旧本子');
    return;
  }
  const choices = [
    ['妈妈亲自去寄了信', () => respond('信是妈妈写的。邮局的戳能证明写信人到过邮局吗？')],
    ['爸那天也在县城', () => {
      inventory.remember('dated');
      sound.effect('paper');
      render();
    }],
    ['爸就是寄信人', () => respond('小姨看见他来拿启事。她还看见他进邮局了吗？')],
  ];
  const respond = (text) => inventory.line(text, choices, '手记 · 两个日期');
  respond('“七月廿一　建国到县城，拿走二十张。”信封上也盖着县城七月二十一的戳。合起来，能确认哪件事？');
};

// These shots are paired for the player. The sisters cannot see the school.
// No object, evidence, flag or extra image is copied to the other timeline.
function isPairedMorning(id) {
  return id === 'dawnSchool' || id === 'dawn';
}

function pairedMorning(layer, school) {
  for (const [id, year, place] of [['wait','1998','小学'], ['counter','2018','上街饭店']]) {
    const active = (id === 'wait') === school;
    const side = elem('div','morning-half ' + id + (active ? ' here' : ''));
    const photo = elem('img');
    photo.src = url(id);
    photo.alt = '';
    const label = elem('span','morning-label');
    label.append(elem('strong','',year), document.createTextNode(place));
    side.append(photo, label);
    layer.append(side);
  }
  layer.append(elem('div','morning-rule'),elem('div','morning-clock','七月十八日　07:30'));
}

// Keep the illustration intact. These overlays appear only during the relevant
// lines and use actual props from this run, never from a future chapter.
function storyDetail() {
  const id = s.page, n = s.at, no = page().lines[n][3];
  let key = '';
  if (isPairedMorning(id)) key = 'paired';
  if ((id === 'family' && n >= 5) || (id === 'sleep' && n === 6)) key = 'fragment';
  if (id === 'printshop' && n >= 1) key = n === 2 ? 'repair' : 'fragment';
  if ((id === 'bell' && n === 1) || (id === 'truth' && n >= inConfession(315)[0] - 1 && n <= inConfession(316)[0]))
    key = 'wire';
  if (id === 'postmark') key = 'letter';
  if (id === 'depart') key = no === 219 ? 'issued' : 'ticket-stock';
  if (id === 'reunion' && n === page().lines.length - 1) key = 'signed';
  if (id === 'found' && n >= 5 && n <= 7) key = 'search';
  if (id === 'register' && n === 5) key = 'roll';
  const old = stage.querySelector('.keepsake');
  if (old?.dataset.detail === key) return;
  old?.remove();
  if (!key) return;
  const layer = elem('div','keepsake');
  layer.dataset.detail = key;
  layer.ariaHidden = 'true';
  if (key === 'paired') pairedMorning(layer, id === 'dawnSchool');
  if (key === 'fragment' || key === 'repair') {
    if (id !== 'printshop') {
      const table = elem('img','print-desk');
      table.src = url('post');
      table.alt = '';
      layer.append(table);
    }
    layer.append(cutPortrait(key === 'repair'));
  }
  if (key === 'wire') brassTerminals(layer);
  if (key === 'letter') ink(layer);
  if (key === 'search') layer.append(leaflet(false, true));
  if (key === 'signed') layer.append(elem('div','print-back','林秀兰'));
  if (key === 'roll') {
    const sheet = elem('div','roll-sheet');
    sheet.append(elem('span','','下街 · 铺户报数'), elem('b','','西间　　行李寄存房　　空'));
    layer.append(sheet);
  }
  if (id === 'depart') {
    for (let i=0;i<3;i++) {
      const el = elem('div', 'ticket');
      ticketFace(el, i, true);
      if (key !== 'issued') el.querySelector('em').remove();
      layer.append(el);
    }
  }
  stage.append(layer);
}
