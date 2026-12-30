'use strict';
// Prologue and chapters 1–2. Each room is registered in just one place.
const rooms = {};
function ink(surface = stage) {
  const text = elem('div', 'script');
  text.setAttribute('aria-hidden', 'true');
  for (const [index, line] of letterLines.entries()) {
    if (index) text.append(elem('br'));
    text.append(index ? '　' + line : line);
  }
  surface.append(text);
  surface.insertAdjacentHTML(
    'beforeend',
    '<div class="address">大门塘　上街饭店<br>　　曾建国　收</div><div class="chop">县　城<b>1998.07.21</b>湖　南</div>'
  );
}
const family = ['阿禾', '妈妈', '阿满'];
const seatNames = ['05　靠窗', '06　左侧过道', '07　右侧过道'];
function ticketFace(el, i, reissued = false) {
  el.style.top = 7.5 + i * 28.95 + '%';
  el.innerHTML =
    '<span>大 门 塘　 至　 县 城</span><b>长途汽车客票　 ' +
    (reissued ? ['靠窗', '邻座', '过道'][i] : seatNames[i]) +
    '</b><small>' +
    (reissued ? '当日有效　 № 0421' : '1998.07.17　20:40　 № 0318') + (5 + i) +
    '</small><em></em>';
  el.querySelector('em').textContent = reissued ? '已售' : s.seats[i] || '客票';
}
(() => {
  const { own, add, remove, remember, line, spot, take, use, desk } = inventory;
  // The same wrapping is removed in chapter three.
  rooms.arrival = () => {
    if (has('wrapped')) return line('稳了。姐，这块玻璃咱俩一人抬一头。', [next()], '曾禾', 'wrapped');
    if (!has('padded')) take('paperWrap', '纸箱上的报纸', 57, 51, '玻璃边上还有毛刺。');
    take('cord', '车斗上的麻绳', 61, 66, '绳子勒着玻璃，路上一颠就得裂。');
    spot(
      'glass',
      has('padded') ? '垫好报纸的鱼窗' : '红鱼玻璃',
      74,
      46,
      () => {
        if (!has('padded'))
          return use('paperWrap', '先找点东西垫住玻璃。', () => {
            remember('boxes', 'glass', 'padded');
            render();
          });
        use('cord', '包好了，还得捆牢。', () => {
          add('frame');
          remember('wrapped');
          render();
        });
      },
      18,
      30
    );
    line(
      has('padded')
        ? '报纸裹住了鱼尾。把车斗上的绳子拿来捆上。'
        : '这块鱼窗刚从周伯的暗房拆下来。纸箱上有旧报纸，拿来包一下。点下方物件，再点玻璃。',
      [],
      '阿满',
      has('padded') ? 'padded' : 'prompt'
    );
  };
  // Dinner details are optional. The next action stays available after each inspection.
  rooms.meal = () => {
    const objects = [
      ['fish', '姜丝碟子', 45, 91, 14, 11, '父亲', '给你挑干净了，吃吧。你姐爱吃鱼肚子，给她留着啊。', 'short'],
      [
        'box',
        '搬家的纸箱',
        43,
        56,
        10,
        14,
        '阿满',
        '爸，搬去县城就好好歇着。别又为两坛酸豆角喊我开车回来，油钱都够买一缸了。',
        '',
      ],
      [
        'fan',
        '小电扇',
        44,
        21,
        11,
        17,
        '曾禾',
        '姐，你记不记得，小时候你一写作业，我就得摁着它脑袋，省得它一转头把本子吹跑了。',
        '',
        false,
      ],
      [
        'dad',
        '跟爸说话',
        79,
        38,
        18,
        40,
        '父亲',
        '去了县城我能给你姐看店。你呢，别光顾着上班，有空就回来吃顿饭。',
        '',
        false,
      ],
    ];
    const [speaker, prompt, whenReady] = [
      '曾禾',
      '老店搬家前的最后一顿饭。爸给我挑着姜丝，姐盯着他背后那只没封口的纸箱。',
      '好久没这么坐在一起吃饭了。',
    ];
    progress = objects.filter((obj) => obj[9] !== false).map((obj) => obj[0]);
    for (const [key, name, x, y, width, height, who, text, fx] of objects) {
      point(key, name, x, y, width, height, () => {
        if (key === 'fan' && !has(key)) notice('手记里夹进了一段往事 · 小电扇');
        inspect(key, who, text, [next()], fx);
      });
    }
    const ready = progress.every(has);
    say(speaker, ready ? whenReady : prompt, [next()], false, ready ? 'ready' : 'prompt');
  };
  rooms.truck = () => {
    if (!own('lens')) take('lens', '相纸箱', 58, 53, '', () => render());
    line(
      own('lens') ? '黄铜柄上刻着一个周字。拿回去看看那枚戳。' : '箱子在车斗里，刚才包玻璃的报纸就放在它上面。',
      [next()],
      '曾禾',
      own('lens') ? 'lens' : 'prompt'
    );
  };
  rooms.tidy = () => {
    const done = check('mail', 'phone', 'frames', 'wire');
    if (has('phone')) brassTerminals(stage);
    if (!has('frames'))
      spot(
        'frames',
        '展览相纸袋',
        42,
        71,
        () => {
          add('print');
          remember('frames');
          render();
          popup('周记照相馆 · 展览选片');
          const crop = elem('div', 'crop'),
            im = elem('img');
          im.src = url('report');
          crop.append(im);
          content.append(
            crop,
            elem('p', '', '县报当年登的《姐妹送水》。姐选了这张当展照。袋底有一圈圆印，周伯看底片的小镜子还在门外的纸箱里。')
          );
        },
        22
      );
    spot('mail', '牡丹铁盒', 18, 72, () => (has('mail') ? album('post') : go('letter')));
    if (has('wire') && !has('phone') && !own('cut')) add('cut');
    if (!has('wire'))
      take('cut', '褐色线头', 78, 83, '翻到电话背面，看看这截线从哪儿断的。', () => {
        remember('wire');
        render();
      });
    spot(
      'phone',
      '黑色手摇电话',
      78,
      53,
      () => {
        if (has('phone')) return studyWire();
        use('cut', '电话后头拖着半截褐色的线，另一头掉哪儿了？', () => {
          remember('phone');
          render();
        });
      },
      25,
      30
    );
    const [cue, caption] = done
      ? ['done', '两根线都断了。黑机只通寄存房，打外线的白机早搬走了。']
      : !has('frames')
        ? ['frames', '周伯的展照放在铁盒旁边，连纸袋一起收好。']
        : !has('mail')
          ? ['mail', '爸每次都拿铁盒里的信给我看。这回看看信封。']
          : !has('wire')
            ? ['wire', '电话底下压着一截褐色的线。']
            : [null, '点下方的断线，和电话背面比一下。'];
    line(caption, done ? [next()] : [to('去门外车斗', 'truck', 'choice')], '阿满', cue);
  };
  rooms.letter = () => {
    ink();
    const stamp = stage.querySelector('.chop');
    stamp.style.filter = 'blur(max(2px,.5cqw))';
    stamp.ariaHidden = 'true';
    if (!has('paper'))
      spot(
        'paper',
        '抽出残信',
        32,
        64,
        () => {
          add('letter');
          remember('paper');
          stage.querySelector('[data-point=paper]')?.remove();
          extra.querySelector('[data-pointlink=paper]')?.remove();
          sound.effect('unfold');
          line(letterText, [['回柜台', () => go('tidy')]], '林秀兰 · 残信');
        },
        32,
        34
      );
    spot(
      'stamp',
      '模糊的邮戳',
      77,
      42,
      () => {
        if (!has('paper'))
          return line('先把信从封套里抽出来。', [['回柜台', () => go('tidy')]], '曾禾', 'inside');
        if (!own('lens'))
          return line('周伯的放大镜落在门外车斗的纸箱里了。', [['回柜台', () => go('tidy')]], '曾禾', 'find');
        if (s.tool !== 'lens')
          return line('墨水洇开了，得用放大镜。', [['回柜台', () => go('tidy')]], '曾禾', 'needLens');
        s.tool = null;
        remember('stamp');
        go('date');
      },
      31,
      33
    );
    line(
      has('paper') ? '信收好了，再看看信封上的邮戳。' : '妈的笔迹。信纸只剩半截，信封上的墨也洇开了。',
      [['回柜台', () => go('tidy')]],
      '曾禾',
      has('paper') ? 'paper' : 'prompt'
    );
  };
  rooms.date = () => {
    ink();
    stage.querySelector('.chop').style.visibility = 'hidden';
    const lens = elem('div', 'postLens');
    const focusText = elem('b', '', '湖 南 · 县 城\n1998.07.21\n邮　政');
    const glass = elem('span', 'lensField');
    glass.append(focusText);
    lens.append(sprite('lens'), glass);
    stage.append(lens);
    const rail = elem('div', 'rail'),
      dial = elem('input');
    dial.type = 'range';
    dial.ariaLabel = '放大镜调焦';
    dial.value = s.focusAt ?? 12;
    rail.append(dial);
    stage.append(rail);
    function focus() {
      s.focusAt = +dial.value;
      imprint.level(dial);
      const d = Math.abs(s.focusAt - 73);
      focusText.style.filter = 'blur(' + Math.min(0.68, d * 0.018) + 'cqw)';
      dial.ariaValueText = d <= 4 || has('mail') ? '已对焦' : '焦距 ' + dial.value;
      if (d <= 4 || has('mail')) {
        remember('mail');
        focusText.style.filter = 'none';
        if (!dial.disabled) motion.stamp(focusText);
        dial.disabled = true;
        line('七月二十一，滑坡后第四天。邮局那天收过信，可信上没写是谁寄的。', [next()], '曾禾', 'read');
      } else save();
    }
    dial.oninput = focus;
    line('慢慢移动镜片，直到印泥里的小字清楚。');
    focus();
  };

  rooms.press = () => {
    record('times');
    function mark() {
      const msg = desk('七月十七日 · 下街通道', '沿着时间轴看两次垮塌。西门被埋以后，点出还能撤往上街的通道。');
      const plan = elem('div', 'evac'),
        readout = elem('output', 'when'),
        dial = elem('input', 'chronology');
      const west = btn(
        '西门',
        () => {
          msg.textContent = '西门从外面锁着。往后推一推，看看山坡怎么样了。';
        },
        'passage'
      );
      const east = btn(
        '东梯',
        () => {
          if (+dial.value < 72) {
            msg.textContent = '这时西坡还没塌。往后看看，出事后这里还能走吗？';
            return;
          }
          if (+dial.value >= 181) {
            msg.textContent = '这时东巷也埋了。往前找，看看两次垮塌之间。';
            return;
          }
          remember('danger');
          modal.close();
          line('二十点十七分，西门先被埋。东梯还能走，得赶紧告诉妈。', [next()], '曾禾', 'path');
        },
        'passage'
      );
      plan.append(west, elem('span', '', '寄存房　┄　暗房'), east);
      dial.type = 'range';
      dial.min = 0;
      dial.max = 195;
      dial.value = s.elapsed ?? 0;
      dial.ariaLabel = '推移当夜时间';
      content.append(
        readout,
        plan,
        dial,
        elem('small', '', '19:05　电影移至礼堂　 20:17　西坡滑塌　 20:40　末班车停运　 22:06　东巷被埋')
      );
      function update() {
        const t = (s.elapsed = +dial.value);
        imprint.level(dial);
        readout.textContent =
          Math.floor((1145 + t) / 60) +
          '：' +
          String((1145 + t) % 60).padStart(2, '0') +
          '　' +
          (t >= 181 ? '东巷被埋' : t >= 95 ? '末班车停运' : t >= 72 ? '西坡滑塌' : '电影移至礼堂');
        dial.setAttribute('aria-valuetext', readout.textContent);
        west.classList.toggle('buried', t >= 72);
        east.classList.toggle('buried', t >= 181);
        west.textContent = t >= 72 ? '西门 · 埋' : '西门 · 锁';
        east.textContent = t >= 181 ? '东梯 · 埋' : '东梯';
        save();
      }
      dial.oninput = update;
      update();
    }
    if (has('danger')) return line('西坡二十点十七分塌。快告诉妈。', [next()], '曾禾', 'ready');
    line(
      '姐，把展板上的时间标到下街图上。妈被锁在西间，西坡一塌，还有路走吗？',
      [primary('展开下街图', mark)],
      '曾禾',
      'prompt'
    );
  };
  // In 1998 the suitcase belongs to the other timeline.
  rooms.plan = () => {
    const who = '林秀兰',
      prompt = '趁建国不在，再检查一遍。孩子的衣裳、证件、路上吃的，还有写给他的话。';
    const objects = [
      [
        'res',
        '户口本',
        23,
        31,
        15,
        19,
        '林秀兰',
        '秀珍会来县城接我们。等安顿好，拿上户口本去学校问问两个孩子读书的事。',
        'paper',
      ],
      ['plum', '油纸包', 32, 48, 13, 20, '林秀兰', '给小的备包酸梅。她不上车还好，一上车就晕。', 'unfold'],
      [
        'clothes',
        '两件小衣裳',
        67,
        41,
        33,
        24,
        '林秀兰',
        '阿满替我挡那一下，左耳还疼。卫生所的单子夹好了。这回再不能往下拖了。',
        'slip',
      ],
      [
        'leave',
        '写给爸爸的信',
        18,
        77,
        14,
        23,
        '林秀兰',
        '我把信留给建国，告诉他孩子跟我走。学费藏在包底，不能再让他拿去抵赌债。',
        'paper',
      ],
      [
        'hair',
        '两根红头绳',
        18,
        51,
        9,
        12,
        '林秀兰',
        '给小的也带上。她一睡觉就扯掉，第二天满床找。',
        '',
        false,
      ],
    ];
    const ready = () => check('res', 'plum', 'clothes', 'leave');
    for (const [id, label, x, y, w, h, speaker, text, fx] of objects) {
      if (has(id)) continue;
      const pair = spot(
        id,
        label,
        x,
        y,
        () => {
          if (id === 'hair') notice('手记里夹进了一段往事 · 红头绳');
          remember(id);
          if (id !== 'leave') add(id);
          pair.forEach((b) => (b.hidden = true));
          sound.effect(fx);
          say(speaker, text, ready() ? [primary('整理旅行包', packing)] : [], true, id);
        },
        w,
        h
      );
    }
    line(
      ready() ? '信留在家里。包底还有学费，别压折了证件。' : prompt,
      ready() ? [primary('整理旅行包', packing)] : [],
      who,
      ready() ? 'ready' : 'prompt'
    );
  };
  function packing() {
    const msg = desk('去县城 · 旅行包', '点一件行李，再点空位放下。点包内的行李取回。酸梅放在靠拉链的右下角。');
    const items = [
      ['阿满的衣裳', 2, 2],
      ['阿禾的衣裳', 2, 2],
      ['户口本', 3, 1],
      ['酸梅', 1, 1],
    ];
    const grid = elem('div', 'suitcase'),
      tray = elem('div', 'tools');
    content.append(grid, tray);
    const at = (s.packed ??= [null, null, null, null]);
    let pick = at.findIndex((v) => v == null);
    function draw(placed = -1) {
      grid.replaceChildren();
      tray.replaceChildren();
      const used = new Set();
      items.forEach(([label, w, h], i) => {
        const p = at[i];
        if (p == null) {
          tray.append(
            btn(
              label + ' ' + w + '×' + h,
              () => {
                pick = i;
                draw();
              },
              i === pick ? 'choice selected' : 'choice'
            )
          );
          return;
        }
        const b = btn(
          label,
          () => {
            at[i] = null;
            pick = i;
            draw();
          },
          'luggage l' + i
        );
        const object = sprite(['clothes', 'clothes', 'res', 'plum'][i]);
        b.replaceChildren(object, elem('span', 'luggageTag', label));
        b.style.gridArea = 1 + Math.floor(p / 4) + ' / ' + (1 + (p % 4)) + ' / span ' + h + ' / span ' + w;
        grid.append(b);
        if (placed === i) motion.settle(b, 10);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) used.add(p + x + 4 * y);
      });
      for (let p = 0; p < 12; p++)
        if (!used.has(p)) {
          const b = btn(
            p === 11 ? '拉链' : '＋',
            () => {
              if (pick < 0) return;
              const [, w, h] = items[pick];
              if ((p % 4) + w > 4 || Math.floor(p / 4) + h > 3) {
                motion.resist(b);
                msg.textContent = '这里放不下，换个位置。';
                return;
              }
              for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++)
                  if (used.has(p + x + 4 * y)) {
                    motion.resist(b);
                    msg.textContent = '压住别的东西了。';
                    return;
                  }
              const placed = pick;
              at[pick] = p;
              pick = at.findIndex((x) => x == null);
              sound.effect('slip');
              draw(placed);
            },
            'cell'
          );
          b.dataset.cell = p;
          b.style.gridArea = 1 + Math.floor(p / 4) + ' / ' + (1 + (p % 4));
          grid.append(b);
        }
      if (at.every((x) => x != null)) {
        if (at[3] !== 11) msg.textContent = '阿禾晕车，酸梅得伸手就够得着。把它换到右下角。';
        else
          tray.append(
            btn(
              '拉上拉链',
              () => {
                ['res', 'plum', 'clothes', 'hair'].forEach(remove);
                remember('packed');
                modal.close();
                go('tickets');
              },
              'next'
            )
          );
      }
      save();
    }
    draw();
  }
  rooms.tickets = () => {
    const row = seatNames;
    const status = () => s.seats.map((p, i) => '0' + (5 + i) + ' ' + (p || '待分')).join('　');
    function refresh(msg, code, initial = false) {
      stage.querySelectorAll('.ticket').forEach((t, i) => {
        const mark = t.querySelector('em');
        mark.textContent = s.seats[i] || '分票';
        t.classList.toggle('assigned', !!s.seats[i]);
        t.ariaLabel = row[i] + ' ' + (s.seats[i] || '未分配');
      });
      if (has('seat'))
        return say(
          '林秀兰',
          '我把票和东西收在包里，藏进寄存处。晚上取了包，去礼堂接她们。',
          [next()],
          true,
          'ready'
        );
      const full = s.seats.every(Boolean);
      say(
        '林秀兰 · 点票分座',
        msg || (full ? status() + '。看看位置对不对。' : '小的靠窗，我挨着她坐。大的隔条过道就行。'),
        full ? [primary('核对座位', checkSeats)] : [],
        false,
        code || (full ? null : 'prompt'),
        !!code || (initial && !Number.isInteger(s.pick))
      );
      save();
    }
    function checkSeats() {
      if (s.seats[0] !== '阿禾') return refresh('只有五号靠窗。谁一上车就晕？点票可以换座。', 'window');
      if (s.seats[1] !== '妈妈') return refresh('六号和五号连在一起。谁说要挨着小的坐？', 'aisle');
      sound.effect('metal');
      s.flags.seat = true;
      record('seat');
      refresh();
    }
    function pick(i) {
      if (has('seat')) return;
      s.pick = i;
      say(
        row[i],
        status() + '。这张给谁？',
        family.map((p) => [
          p,
          () => {
            const j = s.seats.indexOf(p);
            if (j !== -1) s.seats[j] = s.seats[i];
            s.seats[i] = p;
            s.pick = null;
            s.flags.seat = false;
            sound.effect('slip');
            refresh();
            motion.stamp(stage.querySelector('[data-ticket="' + i + '"] em'));
            if (j !== -1 && i !== j) motion.stamp(stage.querySelector('[data-ticket="' + j + '"] em'));
          },
          s.seats[i] === p ? 'choice selected' : 'choice',
        ]),
        false
      );
      save();
    }
    row.forEach((v, i) => {
      const el = btn('', () => pick(i), 'ticket');
      el.dataset.ticket = i;
      ticketFace(el, i);
      stage.append(el);
      extra.append(btn(v, () => pick(i), 'inspect'));
    });
    refresh(null, null, true);
    if (Number.isInteger(s.pick)) pick(s.pick);
  };
})();
