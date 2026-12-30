'use strict';
// A photograph changes what the player can see, never the date of the inventory.
const openTracing = (() => {
  const { own, add, remove, remember, line, spot, desk, finishPuzzle } = inventory;
  // Two registered views with a single accessible slider and a pointer handle.
  function wipe(key, over, update) {
    const isRoom = key === 'age',
      min = isRoom ? 0 : 42;
    const layer = elem('div', 'reveal');
    if (over) {
      const other = elem('img', 'picture');
      other.src = url(over);
      other.alt = pictures[over];
      layer.append(other);
    } else
      layer.innerHTML =
        '<div class="mask"><div><b>安置点</b><br>展览裁切范围<br><small>卷三　·　第 17 张</small></div></div>';
    const handle = elem('div', 'divider');
    handle.append(elem('i', '', '‹ ›'));
    const rail = elem('div', 'rail');
    const slider = elem('input');
    slider.type = 'range';
    slider.min = min;
    slider.max = 100;
    slider.ariaLabel = isRoom ? '比对两年暗房' : '底片展开比例';
    function set(value) {
      const x = (s[key] = Math.max(min, Math.min(Math.round(value), 100)));
      stage.style.setProperty('--split', x + '%');
      handle.style.left = 'clamp(14px,' + x + '%,100% - 14px)';
      handle.classList.toggle('end', x === 100 || x === 0);
      slider.value = x;
      imprint.level(slider);
      slider.setAttribute('aria-valuetext', isRoom ? '1998 年占 ' + x + '%' : '已展开 ' + x + '%');
      if (isRoom) {
        artId = x >= 50 ? 'studio98' : 'studio18';
        $('#place').replaceChildren(
          elem('em', '', '2018　阿满'),
          document.createTextNode(x === 100 ? '1998 旧照' : x === 0 ? '今照 · 拆窗前' : '左旧照　右今照')
        );
        for (const [i, edge] of [0, 100].entries()) {
          const b = rail.querySelectorAll('button')[i];
          b.setAttribute('aria-pressed', String(x === edge));
        }
      }
      update(x);
      save();
    }
    slider.oninput = () => set(+slider.value);
    function settle() {
      if (slider.valueAsNumber >= 95) set(100);
      else if (isRoom && slider.valueAsNumber <= 5) set(0);
    }
    // Allow the thumb to stop just short of an edge on a touch screen.
    slider.onpointerup = settle;
    handle.onpointerup = settle;
    handle.onpointerdown = (e) => {
      handle.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    handle.onpointermove = (e) => {
      if (!handle.hasPointerCapture(e.pointerId)) return;
      const r = stage.getBoundingClientRect();
      set((100 * (e.clientX - r.left)) / r.width);
    };
    rail.append(
      btn(isRoom ? '今照' : '展照', () => set(min), ''),
      slider,
      btn(isRoom ? '旧照' : '原幅', () => set(100), '')
    );
    stage.append(layer, handle, rail);
    if (isRoom) {
      rail.querySelector('button:first-child').ariaLabel = '今照，2018 年';
      rail.querySelector('button:last-child').ariaLabel = '旧照，1998 年';
    }
    set(s[key]);
  }

  // Both photographs stay on the counter in 2018. A split view is for comparison,
  // and only a fully opened exposure can supply one of the four observations.
  const positions = [
    [0, 'todayBrick', '裂砖柱', 72, 29, 10, 24, '这条缝从砖角一直斜到窗框。看看老照片上有没有。'],
    [0, 'landing', '门外石阶', 85, 61, 11, 19, '门外是前厅，再上那几级台阶就到东巷了。', 'stairs'],
    [100, 'brick', '柱上的裂缝', 72, 29, 10, 24, '从照相馆看，裂砖柱在右，鱼窗在左。', 'brick'],
    [100, 'drop', '鱼尾的漆', 60, 44, 12, 19, '尾巴底下这滴红漆，小的时候咱们管它叫第三只脚。', 'drop'],
    [0, 'loneClip', '木夹子', 16, 13, 11, 18, '绳子还在，就剩一只木夹子了。'],
    [100, 'filmLine', '晾着的底片', 19, 19, 19, 22, '周伯的底片就夹在这儿晾。我俩小时候，得踩着凳子才看得见。'],
  ];
  function clearView() {
    return check('todayBrick', 'landing', 'brick', 'drop');
  }
  function updates() {
    const [today, old] = stage.querySelectorAll('.rail button');
    today.classList.toggle('checked', check('todayBrick', 'landing'));
    old.classList.toggle('checked', check('brick', 'drop'));
    for (const pair of pins.values()) {
      const show = pair.edge === s.age;
      pair.hit.hidden = pair.mobile.hidden = !show;
    }
    $('#eyes').hidden = ![0, 100].includes(s.age);
  }
  const pins = new Map();
  function compareActions() {
    if (has('aligned'))
      return [
        primary('告诉妈妈方位', () => {
          remember('relay');
          remove('trace');
          go('store');
        }),
        ['再看描图', openTracing],
      ];
    if (clearView()) return [primary('翻看描图', openTracing)];
    if (has('before') && s.age !== 0)
      return [['换看今照', () => stage.querySelector('.rail button:first-child').click()]];
    if (has('later') && s.age !== 100)
      return [['换看旧照', () => stage.querySelector('.rail button:last-child').click()]];
    return [];
  }
  function promptPhoto() {
    if (has('aligned'))
      return ['aligned', '妈，面对挂衣裳的那堵墙，先摸到裂砖。顺着柱子往右摸，有没有一块木板？'];
    if (clearView()) return ['trace', '我把柱子和鱼窗描在纸上了。妈站在墙背面，得换到她那一面看。'];
    if (s.age === 0)
      return has('later')
        ? ['todayDone', '这张是拆窗以前拍的。换到旧照，比一比墙上的缝和鱼尾。']
        : ['today', '这是今天拆窗前拍的。找一找砖柱上的豁口，再看看门外通到哪儿。'];
    if (s.age === 100)
      return has('before')
        ? ['pastDone', '旧照上的记号找齐了。换到今照，认一认砖柱和门外的路。']
        : ['past', '这张是九八年拍的。仔细看画玻璃，再找找旁边那根柱子。'];
    return ['prompt', '左边是九八年的暗房，右边是今天拆窗前的样子。点滑杆两头，把两张相片分别摊开看。'];
  }
  rooms.compare = () => {
    pins.clear();
    for (const [edge, id, label, x, y, w, h, text, cue] of positions) {
      const [hit, mobile] = spot(
        id,
        label,
        x,
        y,
        () => {
          if (s.age !== edge) return;
          remember(id);
          if (check('todayBrick', 'landing')) remember('later');
          if (check('brick', 'drop')) remember('before');
          if (check('loneClip', 'filmLine') && !has('clip')) {
            remember('clip');
            notice('手记里夹进了一段往事 · 木夹子');
          }
          if (clearView() && !has('trace')) {
            add('trace');
            remember('trace');
            sound.effect('paper');
          }
          updates();
          say('阿满', text, compareActions(), true, cue || id);
        },
        w,
        h
      );
      pins.set(id, { edge, hit, mobile });
    }
    let lastSide;
    wipe('age', 'studio18', (x) => {
      if (x === 0) collect('studio18');
      const side = x === 0 || x === 100 ? x : 50;
      if (side === lastSide) return;
      lastSide = side;
      updates();
      const [code, caption] = promptPhoto();
      line(caption, compareActions(), '阿满', code);
    });
  };

  function openTracing() {
    const solved = has('aligned');
    if (s.page !== 'compare' || (!solved && !clearView())) return;
    popup('阿满的描图 · 隔墙', 'tracing-desk');
    const paper = elem('section', 'trace-sheet');
    const heading = elem('div', 'sheet-heading');
    heading.append(elem('span', '', '上街饭店　2018'), elem('span', '', '铅笔描图'));
    const quote = elem('p', 'receiver-quote', '“左边是衣钩，右边是行李架。中间的板子钉死了。”');
    paper.append(heading, quote);
    const plot = elem('div', 'tracing-plot');
    plot.innerHTML =
      '<svg viewBox="0 0 400 195" role="img" aria-label="阿满依照电话描述画的寄存房示意图。左侧衣钩旁有裂砖，右侧是木板。"><g stroke="currentColor" fill="none" stroke-width="1.8"><path d="M18 162H382M27 65H86M38 66V76q-6 10-10 0M62 66V76q-6 10-10 0M85 66V76q-6 10-10 0M105 23H139V162H105ZM105 40H139M105 60H139M105 80H139M105 100H139M105 120H139M105 140H139M110 97L122 79L116 73L135 57M156 37H280V143H156ZM161 42H275V138H161ZM306 87H371V162H306ZM306 112H371M306 137H371"/></g><g font-size="14" text-anchor="middle" fill="currentColor"><text x="53" y="183">衣钩</text><text x="122" y="183">砖柱</text><text x="218" y="183">封板</text><text x="338" y="183">行李架</text></g><g><g class="ink-trace" stroke="#983f2b" fill="none" stroke-width="2.7"><path stroke-dasharray="6 3" d="M105 23H139V162H105ZM156 37H280V143H156Z"/><path d="M110 97L122 79L116 73L135 57M179 72L198 83Q235 55 261 88Q236 115 198 94L179 105Q187 90 179 72ZM182 103V119"/><circle cx="244" cy="85" r="2.5" fill="#983f2b"/><circle cx="182" cy="120" r="2.5" fill="#983f2b"/></g></g></svg>';
    paper.append(plot);
    const alignment = solved ? { flip: true, x: 0 } : (s.align ??= { flip: false, x: -2 });
    const readout = elem('output', 'tracing-readout');
    const msg = elem('p', 'desk-reply');
    msg.setAttribute('role', 'status');
    paper.append(readout);
    content.append(paper, msg);
    const trace = plot.querySelector('.ink-trace');
    if (solved) {
      readout.textContent = '从寄存房看　·　已对齐';
      msg.textContent = '两处裂缝重合。妈妈面对衣钩，右手边的封板后就是鱼窗。';
      bar(['收起描图', () => modal.close(), 'next']);
      return;
    }
    const controls = bar(
      ['左移', () => shift(-1)],
      [
        '翻面',
        () => {
          alignment.flip = !alignment.flip;
          show();
          motion.trace(trace.parentNode, alignment.x, 0);
        },
      ],
      ['右移', () => shift(1)],
      [
        '对准了',
        () => {
          if (!alignment.flip || alignment.x !== 0) {
            msg.textContent = alignment.flip
              ? '红线和裂砖还没重合。把红色柱子往灰线那边挪。'
              : '红线上的柱子还在行李架那边。妈隔着墙看我们，左右得换。';
            return;
          }
          remember('aligned');
          finishPuzzle('paper');
        },
        'next',
      ]
    );
    function shift(delta) {
      alignment.x = Math.min(3, Math.max(-3, alignment.x + delta));
      show();
      motion.trace(trace.parentNode, alignment.x, delta);
    }
    function show() {
      trace.setAttribute(
        'transform',
        'translate(' + alignment.x * 18 + ' 0) ' + (alignment.flip ? '' : 'translate(400 0) scale(-1 1)')
      );
      const offset =
        alignment.x === 0 ? '未偏移' : (alignment.x > 0 ? '偏右 ' : '偏左 ') + Math.abs(alignment.x) + ' 格';
      readout.textContent = (alignment.flip ? '从寄存房看' : '从暗房看') + '　·　' + offset;
      msg.textContent = '灰线是妈妈说的位置。让红线对上灰色的砖柱。';
      controls.children[0].disabled = alignment.x === -3;
      controls.children[2].disabled = alignment.x === 3;
      controls.children[1].setAttribute('aria-pressed', String(alignment.flip));
      save();
    }
    show();
  }

  // Opening the print reveals the evidence but never collects it on the player's behalf.
  function originalReport() {
    const observations = [
      ['knee', '包扎的膝盖', 14, 80, 11, 18, '这位检票员在第一次滑坡时受伤。上一张底片里，他刚被扶进店。'],
      ['black', '带摇柄的电话', 57, 66, 19, 23, '手里的听筒连着黑匣子。看那个摇柄，这是寄存房专线。'],
      ['white', '右边的电话', 88, 68, 15, 22, '右边的街坊用的才是白色外线。她也在打电话。'],
      ['basin', '搪瓷盆', 27, 54, 13, 12, '你看我捧的这个盆。缺了块瓷，我拿拇指一直捂着，怕你过来摸。'],
    ];
    const opts = () => (check('knee', 'black', 'white') ? [next()] : []);
    const points = observations.map(([id, name, x, y, w, h, text]) =>
      point(id, name, x, y, w, h, () => {
        if (s.wide < 95) return;
        if (id === 'basin' && !has('basin')) notice('手记里夹进了一段往事 · 搪瓷盆');
        remember(id);
        sound.effect('page');
        say('阿满', text, opts(), true, id);
      })
    );
    let full;
    wipe('wide', null, (x) => {
      const open = x >= 95;
      if (full === open) return;
      full = open;
      for (const pair of points) for (const el of pair) el.hidden = !open;
      $('#eyes').hidden = !open;
      if (open) collect('report');
      const done = opts().length > 0;
      line(
        !open
          ? '把展照右边的纸拉开，看看当年裁掉了什么。'
          : done
            ? '那边也有人在打电话。把两根线分开看，别记混了。'
            : '先看那位伤员。再顺着两根电话线，看看各自接到哪儿。',
        open ? opts() : [],
        '阿满',
        !open ? 'prompt' : done ? 'done' : 'full'
      );
    });
  }
  rooms.report = () => {
    if (has('matched')) return originalReport();
    if (!own('print')) add('print');
    const mask = btn(
      '卷三　·　第十七张　　放入展照',
      () => {
        if (s.tool !== 'print') return line('点下方的傍晚收的那半张展照。');
        const msg = desk('周记照相馆 · 接印样片', '左边是展照。点两条相纸换位，把桌沿、电话线和人影接起来。');
        const grid = elem('div', 'exposure');
        content.append(grid);
        let first = -1;
        const strips = (s.strips ??= [3, 1, 5, 0, 2, 4]);
        function draw() {
          grid.replaceChildren();
          const fixed = elem('div', 'fixedPrint');
          grid.append(fixed);
          fixed.style.backgroundImage = 'url("' + url('report') + '")';
          strips.forEach((v, i) => {
            const b = btn(
              '',
              () => {
                if (first < 0) {
                  first = i;
                  b.classList.add('chosen');
                  b.ariaPressed = 'true';
                  motion.settle(b, 4);
                  return;
                }
                const target = first + 1;
                const from = grid.children[target].getBoundingClientRect();
                const to = b.getBoundingClientRect();
                [strips[first], strips[i]] = [strips[i], strips[first]];
                first = -1;
                save();
                sound.effect('paper');
                if (strips.every((n, j) => n === j)) {
                  remove('print');
                  add('negative');
                  remember('matched');
                  s.wide = 42;
                  finishPuzzle('unfold');
                } else {
                  msg.textContent = '找相邻两片之间能接上的边线。';
                  draw();
                  motion.slide(grid.children[i + 1], from, true);
                  motion.slide(grid.children[target], to, true);
                }
              },
              'strip'
            );
            b.ariaLabel = '相纸' + (i + 1);
            b.ariaPressed = 'false';
            b.style.backgroundImage = fixed.style.backgroundImage;
            b.style.backgroundPosition = ((0.42 + (v * 0.58) / 6) / (1 - 0.58 / 6)) * 100 + '% center';
            grid.append(b);
          });
        }
        draw();
      },
      'wrapped blind'
    );
    stage.append(mask);
    line('周伯只给展板洗了左半幅。用手里的展照对一对，右边还有谁？', [], '阿满', 'promptPrint');
  };
  return openTracing;
})();
