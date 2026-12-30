'use strict';
// A sketch made at the counter. Only a route drawn on the old plan can be relayed.
const streetStops = [
  [
    'safe',
    '上街',
    '上街',
    77.5,
    13,
    42,
    '小学和饭店都在上街，离开下街就安全了。',
    '学校还在。现在通桥了，路从这里绕过去。',
  ],
  [
    'west',
    '寄存房',
    '封闭区',
    13,
    50,
    23,
    '妈在西间。曾建国锁了西门，唯一能试的就是隔墙上的传菜口。',
    '西间还埋在坡下。工人还没清理到这里。',
  ],
  [
    'dark',
    '暗房',
    '暗房',
    38,
    50,
    21,
    '红灯是用来洗相片的。暗房外还有间招呼客人的屋子。',
    '从东边清到这里。工人拆走了画玻璃，后面还有一层木板。',
  ],
  [
    'hall',
    '前厅',
    '前厅',
    62,
    50,
    21,
    '两道门都在这儿。周伯关店时，哪道门是从屋里闩上的？',
    '周伯转来一段录像。工人从东巷走进这间屋子，经过前厅去了暗房。',
  ],
  [
    'east',
    '东梯',
    '石阶',
    87,
    50,
    21,
    '门闩在身子这边！顺着台阶再往上走。',
    '清障从东巷开始。沿石阶往上走就是上街。',
  ],
  [
    'lock',
    '西门',
    '塌方处',
    13,
    86,
    23,
    '门让爸从外面锁了。就算去等人，西坡也快塌了。',
    '二十年前先塌的是西坡，西门到现在也过不去。',
  ],
  [
    'street',
    '临街门',
    '旧铺面',
    62,
    86,
    24,
    '周伯从这里出去，用挂锁从外头锁住了卷帘门。',
    '面向渡口的这一排铺子都没再开过门。',
  ],
];
const routeOrder = ['west', 'dark', 'hall', 'east', 'safe'];
function streetMap(tracing = false, backToJournal = () => journal()) {
  popup(tracing ? '柜台上的草图 · 阿满' : '下街 · 阿满的草图', 'map');
  let old = tracing ? s.routeYear === 1998 : true;
  let stopQuote;
  const endQuote = () => {
    stopQuote?.();
    stopQuote = null;
  };
  modal.addEventListener('close', endQuote, { once: true });
  const tabs = bar(['1998　当晚', () => switchTo(true)], ['2018　清障时', () => switchTo(false)]);
  const map = elem('div', 'street-plan'),
    description = elem('p', 'mapline'),
    bottom = elem('div', 'tools');
  description.setAttribute('aria-live', 'polite');
  content.append(map, description, bottom);
  const paths = ['M52 100H152', 'M152 100H248', 'M248 100H348', 'M348 100V26H310'];
  map.innerHTML =
    '<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">' +
    '<path class="alley" d="M52 172V101L152 100L348 101V26H310M248 100V172"/>' +
    '<path class="boundary" d="M5 68L296 67L297 131L6 132ZM101 68V92M101 108V132M200 68V92M200 108V132"/>' +
    '<path class="step" d="M337 49h22m-22 6h22m-22 6h22m-22 6h22m-22 6h22"/>' +
    paths.map((d) => '<path class="route" d="' + d + '"/>').join('') +
    '</svg>';
  map.append(elem('span', 'westmark', '西　·　旧食堂'), elem('span', 'eastmark', '东巷'));
  function switchTo(val) {
    old = val;
    if (tracing) {
      s.routeYear = old ? 1998 : 2018;
      save();
    }
    draw();
  }
  function select(i) {
    endQuote();
    const [id, label, modernLabel, x, y, width, past, today] = streetStops[i];
    if (!tracing) {
      description.textContent = old ? past : today;
      return;
    }
    if (!old) {
      if (id === 'hall' || id === 'east') {
        s.flags[id === 'hall' ? 'surveyHall' : 'surveyEast'] = true;
        sound.effect('page');
        save();
      }
      draw(today);
      return;
    }
    if (!check('surveyHall', 'surveyEast')) {
      description.textContent = '妈说临街门锁了。先回到清障图，看看工人从哪儿进的前厅。';
      return;
    }
    const current = s.routes.at(-1) || 'west';
    if (id === current || id === 'lock' || id === 'street') {
      description.textContent = past;
      return;
    }
    if (id !== routeOrder[s.routes.length + 1]) {
      const start = streetStops.find((item) => item[0] === current)[1];
      description.textContent = '从' + start + '不能直接走到这儿。看看哪两间屋子是相通的。';
      return;
    }
    s.routes.push(id);
    sound.effect('page');
    save();
    draw(past);
    motion.pencil(map.querySelectorAll('.route')[s.routes.length - 1]);
  }
  const buttons = streetStops.map(([id, label, , x, y, w], i) => {
    const b = btn(label, () => select(i), 'mapstop');
    b.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + w + '%';
    b.dataset.stop = id;
    map.append(b);
    return b;
  });
  function draw(message) {
    endQuote();
    const done = s.routes.length === routeOrder.length - 1;
    const surveyed = check('surveyHall', 'surveyEast');
    [...tabs.children].forEach((b, i) => {
      b.classList.toggle('selected', old === (i === 0));
      b.setAttribute('aria-pressed', old === (i === 0));
    });
    map.classList.toggle('modern', !old);
    map
      .querySelectorAll('.route')
      .forEach((line, i) => line.classList.toggle('filled', old && i < s.routes.length));
    buttons.forEach((b, i) => {
      const id = streetStops[i][0];
      b.textContent = streetStops[i][old ? 1 : 2];
      const modernVisit = (id === 'hall' && has('surveyHall')) || (id === 'east' && has('surveyEast'));
      b.classList.toggle('passed', old ? id === 'west' || s.routes.includes(id) : tracing && modernVisit);
      b.setAttribute('aria-pressed', String(b.classList.contains('passed')));
      b.classList.toggle('current', old && tracing && id === (s.routes.at(-1) || 'west'));
    });
    const position = streetStops.find((row) => row[0] === (s.routes.at(-1) || 'west'));
    description.textContent =
      message ||
      (!old
        ? tracing
          ? '我倒着看了一遍工人拍的录像。点前厅，看看他从上街下来走的哪几级台阶。'
          : '清障队从东巷进入下街。点图看看旧址。'
        : !tracing
          ? '按当年的房间画的。点个地方，看看它通向哪里。'
          : done
            ? '寄存房、暗房、前厅、东梯，再到上街。'
            : s.routes.length
              ? position[6]
              : '妈在寄存房。先从传菜口穿过去，按顺序点出她到上街的路。');
    bottom.replaceChildren();
    if (!tracing) {
      bottom.append(btn('回手记', backToJournal));
      return;
    }
    if (!old || !surveyed) {
      const cue = elem('div', 'survey-caption');
      cue.append(
        elem('span', has('surveyHall') ? 'checked' : '', (has('surveyHall') ? '✓ ' : '○ ') + '前厅'),
        elem('span', has('surveyEast') ? 'checked' : '', (has('surveyEast') ? '✓ ' : '○ ') + '石阶')
      );
      bottom.append(cue);
      if (old) {
        if (!message) description.textContent = '先看看清障的工人是怎么下来的，再给妈妈指路。';
        bottom.append(btn('核对清障图', () => switchTo(false), 'next'));
      } else if (surveyed) bottom.append(btn('在旧图上指路', () => switchTo(true), 'next'));
      return;
    }
    if (s.routes.length > 0)
      bottom.append(
        btn('退一步', () => {
          s.routes.pop();
          save();
          draw();
        })
      );
    if (done)
      bottom.append(
        btn(
          '告诉妈妈怎么走',
          () => {
            modal.close();
            s.flags.exit = true;
            s.flags.pass = true;
            record('stairs');
            sound.effect('bolt');
            say(
              '阿满',
              '妈，从传菜口进去。穿过暗房和前厅，走东梯上去。那头的门闩在里面。',
              [next()],
              true,
              'route'
            );
            stage.querySelector('[data-point="pass"]').classList.replace('new', 'done');
          },
          'next'
        )
      );
    else
      bottom.append(
        btn(voiceCues['opened.zhou'] ? '再听听周伯怎么说' : '回看周伯的话', (e) => {
          const quote = '“我从临街门出来，拿挂锁一锁。东边那道门？走之前我从里面闩了一下。”';
          description.textContent = quote;
          stopQuote = sound.recall('opened.zhou', '周伯', quote, e.currentTarget);
        })
      );
  }
  draw();
}
