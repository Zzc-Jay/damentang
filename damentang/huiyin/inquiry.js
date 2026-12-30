'use strict';
// Chapters 3–5. Keep both timelines and the two final choices in the same save.
(() => {
  const { own, add, remove, remember, line, spot, take, use, desk, finishPuzzle } = inventory;

  rooms.store = () => {
    const informed = has('relay');
    const status = () =>
      has('board')
        ? ['board', '封板松了，里面透出一线红光。']
        : !informed
          ? ['wait', '我在电话这头等着。你再看看相片，告诉我从哪儿找。']
          : !has('postbeam')
            ? ['relay', '听见了。挂衣裳那面墙……我摸摸看，哪块砖有裂口。']
            : !has('bag')
              ? ['bag', '砖柱右边果然有块木板。先把孩子的旅行包拿上。']
              : !has('handle')
                ? ['handle', '腾不开手。把电话的背带拿过来，套在木闩上试试。']
                : ['band', '背带够长。选中它，套住封板上的木闩。'];
    const reportStatus = () => {
      const [code, caption] = status();
      line(caption, opts(), '林秀兰', code);
    };
    const opts = () =>
      has('board') ? [next()] : [to(informed ? '再问阿满' : '请阿满核对', 'compare', 'choice')];
    if (has('handle') && !has('board') && !own('band')) add('band');
    if (!has('bag'))
      spot(
        'bag',
        '旅行包',
        87,
        76,
        () => {
          add('case');
          remember('bag');
          sound.effect('slip');
          render();
        },
        18
      );
    if (!has('handle'))
      take('band', '电话提带', 20, 73, '', () => {
        remember('handle');
        render();
      });
    spot(
      'postbeam',
      '裂砖柱',
      30,
      29,
      () => {
        if (!informed) return reportStatus();
        remember('postbeam');
        line('摸到了！豁口硌手。顺着它往右边敲……这块板后头是空的。搬开空筐，刮掉旧漆，钉死的是外圈，里面的木条还能动。', opts(), '林秀兰', 'found');
      },
      12,
      34
    );
    spot(
      'board',
      '褐色封板',
      54,
      38,
      () => {
        if (has('board') || !check('relay', 'postbeam', 'bag', 'handle')) return reportStatus();
        if (s.tool !== 'band') return reportStatus();
        slats();
      },
      28,
      39
    );
    reportStatus();
  };
  // Sliding battens occupy real cells. Only a free end can move.
  function slats() {
    const msg = desk('旧传菜口 · 榫槽', '按箭头挪开木条，把系着背带的红闩向右拉到底。');
    const grid = elem('div', 'slats');
    content.append(grid);
    const pieces = [
      [0, 2, 2, 0],
      [2, 1, 3, 1],
      [3, 0, 3, 1],
      [4, 1, 2, 1],
      [1, 4, 2, 0],
      [3, 5, 2, 0],
      [0, 0, 2, 0],
    ];
    const state = (s.slats ??= pieces.map(([x, y, l, v]) => (v ? y : x)));
    const cells = (i, p) => {
      const [x, y, l, v] = pieces[i];
      return Array.from({ length: l }, (_, n) => (v ? (p + n) * 6 + x : y * 6 + p + n));
    };
    pieces.forEach(([x, y, len, v], i) => {
      const wood = elem('div', 'wood' + (v ? ' vertical' : '') + (i ? '' : ' bolt'));
      const timber = elem('img', 'timber');
      timber.alt = '';
      timber.draggable = false;
      timber.src = url('store98');
      wood.append(timber);
      if (i === 0) wood.append(sprite('band'));
      function locate(p) {
        wood.style.gridArea =
          (v ? p : y) + 1 + ' / ' + ((v ? x : p) + 1) + ' / span ' + (v ? len : 1) + ' / span ' + (v ? 1 : len);
      }
      locate(state[i]);
      for (const d of [-1, 1]) {
        const b = btn(
          (v ? '↑↓' : '←→')[d === 1 ? 1 : 0],
          () => {
            const q = state[i] + d;
            if (q < 0 || q + len > 6) {
              motion.resist(wood, v, d);
              msg.textContent = '已经顶到槽边了。';
              return;
            }
            const hit = pieces.findIndex(
              (_, j) => j !== i && cells(i, q).some((n) => cells(j, state[j]).includes(n))
            );
            if (hit >= 0) {
              msg.textContent = '这头抵住了另一根木条。';
              motion.resist(grid.children[hit], v, d);
              return;
            }
            const from = wood.getBoundingClientRect();
            state[i] = q;
            sound.effect('rub1');
            save();
            if (state[0] === 4) {
              remember('board');
              remove('band');
              finishPuzzle('bolt');
              notice('背带已经扣回话机。固定的外框里，封板松开了。');
              return motion.release();
            }
            msg.textContent = '木条松动了。把红闩向右拉到底。';
            locate(q);
            motion.slide(wood, from);
          },
          'wedge'
        );
        b.dataset.push = i + ':' + d;
        b.ariaLabel = '木条' + (i + 1) + b.textContent;
        wood.append(b);
      }
      grid.append(wood);
    });
    bar([
      '重新排好',
      () => {
        delete s.slats;
        save();
        slats();
      },
    ]);
  }
  rooms.pane = () => {
    if (!own('cloth') && !has('reverse') && !own('case')) add('case');
    spot(
      'hem',
      '窗下的台面',
      51,
      78,
      () => {
        if (own('cloth') || has('reverse')) return render();
        use('case', '把旅行包放到窗下，腾出手来。', () => {
          add('cloth');
          render();
        });
      },
      30,
      16
    );
    spot(
      'reverse',
      '鱼尾下的红漆',
      44,
      47,
      () => {
        if (!own('cloth')) return render();
        use('cloth', '别直接碰玻璃，用衣裳垫着。', () => {
          remember('reverse');
          render();
        });
      },
      15,
      23
    );
    line(
      has('reverse')
        ? '有！挂在左边尾巴上。咱们看到的是同一块玻璃。'
        : own('cloth')
          ? '衣裳拿出来了。妈，用衣裳护住鱼尾下沿，那里有一滴红漆。'
          : '妈，把旅行包放在窗下，里面有衣裳可以垫玻璃。',
      has('reverse') ? [next()] : [],
      has('reverse') ? '林秀兰' : '阿满',
      has('reverse') ? 'reverse' : own('cloth') ? 'cloth' : 'prompt'
    );
  };
  rooms.opened = () => {
    const complete = () => has('exit');
    const opts = () => (complete() ? [next()] : [['再看东梯', () => album('studio98')]]);
    point('pass', '传菜口', 54, 38, 28, 40, () => {
      if (!complete()) streetMap(true);
      else say('阿满', '妈，从传菜口进去，穿过暗房和前厅，走东梯。', [next()], true, 'pass');
    });
    say(
      '曾禾',
      complete()
        ? '东梯的门闩在里面。妈，带上话机和包。'
        : '方洞后面亮着暗房的红灯。姐，你在纸上画一下，妈从那儿怎么走？',
      opts(),
      false,
      complete() ? 'ready' : 'prompt'
    );
  };
  rooms.after = () => {
    if (!own('frame') && !has('intact')) add('frame');
    const wrap = btn(
      '',
      () => {
        if (s.tool !== 'frame')
          return line('下午包好的木框还没拆，先点下方包好的鱼窗。', [], '曾禾', 'needFrame');
        const parcel = stage.querySelector('[data-prop="restored"]');
        remove('frame');
        remember('intact');
        sound.effect('unfold');
        render();
        motion.unwrap(parcel);
      },
      'wrapped'
    );
    wrap.ariaLabel = '拆开报纸';
    if (!has('intact')) stage.append(wrap);
    line(
      has('intact')
        ? '我亲耳听见玻璃碎了。可姐姐手里这块，连个裂口都没有。'
        : '看今天下午搬回来的那块玻璃。那滴红漆还在吗？',
      has('intact') ? [next()] : [],
      '曾禾',
      has('intact') ? 'intact' : 'prompt'
    );
  };
  rooms.ask = () => {
    const choose = (hug) => {
      s.hug = hug;
      go(hug ? 'hug' : 'sleep');
    };
    say(
      '林秀兰',
      '小的醒了，正问我跟谁说话呢。',
      [
        ['让她接着睡吧', () => choose(false)],
        ['能让我跟她说句话吗？', () => choose(true)],
      ],
      false,
      'prompt'
    );
  };
  rooms.statement = () => {
    const choose = (truth) => {
      s.truth = truth;
      go('found');
    };
    say(
      '询问记录',
      '你父亲昨晚怎么说的？他说听清了电话里的人在求救吗？',
      [
        ['瞒下昨晚的话，也劝姐别提', () => choose(false)],
        ['把昨晚听到的照实说', () => choose(true)],
      ],
      false,
      'prompt'
    );
  };
})();
