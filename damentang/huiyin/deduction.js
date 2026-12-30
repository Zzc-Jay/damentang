'use strict';
// Separate observation, testimony and inference. Nothing is certified by entering a room.
const deduction = (() => {
  const { remember, line } = inventory;
  // Short screens may scroll the paper, but the response to a choice should
  // always come into view. Keep keyboard navigation on the new material.
  function reveal(block) {
    block.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  rooms.weigh = () => {
    const ready = () =>
      line('照片能让我们知道他拿着哪部电话。另一头是谁，只有他自己知道。', [next()], '曾禾', 'win');
    if (has('limit')) return ready();
    const choices = [
      [
        '妈打来了求救电话',
        () => line('照片里看不到电话那端，也无法听到是谁先摇了铃。', choices, '曾禾', 'wrong0'),
      ],
      [
        '西坡塌后爸拿着专线听筒',
        () => {
          remember('limit');
          sound.effect('paper');
          ready();
        },
      ],
      [
        '爸在打外线求救',
        () => line('打外线的是另一位街坊。爸后来做过什么，还要再查。', choices, '曾禾', 'wrong2'),
      ],
    ];
    line('只凭这张照片，我们能确定什么？', choices, '曾禾', 'question');
  };

  const sources = {
    memory: {
      title: '阿满的回忆',
      tag: '当晚在场 · 十二岁',
      body: '“我记得铃先响，他才弯下去接的。他好像说了句‘你别急，我现在就去叫人’。”',
      miss: '她就站在爸身边。哪句话是她亲耳听到的？',
    },
    count: {
      title: '清点表',
      tag: '下街 · 铺户口报',
      body: '周伯守在门口，逐户询问。爸说收了摊，锁是自己落的。没人进过西间。',
      miss: '表上只记了当时怎么报的，无法证明屋里真没人。',
    },
    black: {
      title: '第十七张',
      tag: '卷三 · 未裁切',
      body: '检票员的膝盖已经包扎。黑色听筒的线，一直连到带摇柄的机身。',
      miss: '这张照片没声音。顺着电话线看，能认出什么？',
    },
  };
  const claims = [
    ['black', '西坡塌后，爸拿着通往西间的专线听筒。'],
    ['memory', '铃响后，爸答应去叫人。'],
    ['count', '清点时，寄存房被记成了空房。'],
  ];
  const completed = () => claims.every(([id]) => s.pairs?.[id] === id);
  rooms.archive = () => {
    if (has('bundle')) {
      line(
        '他拿过听筒，我记得他答应叫人。可登记表写着空。爸回来了，我想听他自己说。',
        [next(), ['再看材料', () => showArchive(true)]],
        '阿满',
        'win'
      );
      return;
    }
    line('这三份材料能拼在一起了吗？', [primary('对照三份材料', () => showArchive(false))], '阿满', 'question');
  };

  function showArchive(readOnly) {
    popup('柜台 · 三份材料', 'dossier archive-desk');
    const paired = (s.pairs ??= {});
    const ids = Object.keys(sources);
    let selected = ids.includes(s.sourceTab) ? s.sourceTab : 'memory';
    const tabs = elem('div', 'file-tabs'),
      spread = elem('section', 'file-spread');
    const doc = elem('article', 'evidence-leaf'),
      list = elem('div', 'statement-list');
    const feedback = elem('p', 'desk-reply'),
      submit = btn(
        '合上手记',
        () => {
          if (!completed()) return;
          if (!readOnly) {
            remember('bundle');
            sound.effect('paper');
            modal.close();
            render();
          } else modal.close();
        },
        'next'
      );
    submit.id = 'bindEvidence';
    const footer = elem('div', 'desk-footer');
    feedback.setAttribute('role', 'status');
    footer.append(feedback, submit);
    spread.append(doc, list);
    content.append(tabs, spread, footer);
    for (const id of ids) {
      const b = btn(
        sources[id].title,
        () => {
          selected = id;
          s.sourceTab = id;
          paint();
          save();
          modal.scrollTop = 0;
        },
        'file-tab'
      );
      b.dataset.source = id;
      tabs.append(b);
    }
    function paint(message = '') {
      for (const b of tabs.children) {
        b.setAttribute('aria-pressed', String(b.dataset.source === selected));
        b.classList.toggle('used', paired[b.dataset.source] === b.dataset.source);
      }
      const current = sources[selected];
      doc.dataset.leaf = selected;
      doc.replaceChildren(elem('div', 'file-date', current.tag));
      if (selected === 'black') {
        const image = elem('img', 'contact-print');
        image.src = url('report');
        image.alt = '父亲拿着黑色听筒，右边的街坊在打白电话。';
        doc.append(image);
      }
      if (selected === 'count') {
        const sheet = elem('div', 'register-row');
        sheet.append(elem('span', '', '西间'), elem('span', '', '寄存房'), elem('span', '', '空'));
        doc.append(sheet);
      }
      doc.append(elem('p', 'leaf-text', current.body));
      const count = claims.filter(([id]) => paired[id] === id).length;
      list.replaceChildren(elem('div', 'file-date', '阿禾的手记　' + count + ' / 3'));
      for (const [id, text] of claims) {
        const matched = paired[id] === id;
        const choice = btn(
          '',
          () => {
            if (readOnly) return;
            if (matched) {
              delete paired[id];
              selected = id;
              s.sourceTab = selected;
              save();
              paint('这条先空下来。');
              return;
            }
            if (id !== selected) {
              feedback.textContent = sources[selected].miss;
              feedback.classList.add('caution');
              reveal(feedback);
              return;
            }
            paired[id] = selected;
            selected = ids.find((k) => paired[k] !== k) || id;
            s.sourceTab = selected;
            sound.effect('paper');
            save();
            paint(
              completed() ? '他说去叫人，登记的却是空房。电话那头是谁？' : '已记下出处。再对照下一份材料。'
            );
          },
          'claim'
        );
        choice.dataset.claim = id;
        choice.disabled = readOnly;
        choice.append(
          elem('span', 'claim-text', text),
          elem('span', 'claim-origin', matched ? sources[id].title : '待核对')
        );
        if (matched) {
          choice.classList.add('matched');
          if (!readOnly)
            choice.setAttribute('aria-label', text + ' 出处为' + sources[id].title + '，点击可撤回');
        }
        list.append(choice);
      }
      feedback.classList.remove('caution');
      feedback.textContent =
        message ||
        (completed()
          ? '底片、回忆和清点表都已核过。'
          : '读一份材料，点出手记里它能证明的那一句。已配好的可以点回去。');
      submit.hidden = !completed();
      if (message) {
        if (completed()) {
          submit.focus({ preventScroll: true });
          reveal(footer);
        } else {
          tabs.children[ids.indexOf(selected)].focus({ preventScroll: true });
          modal.scrollTop = 0;
        }
      }
    }
    paint();
  }

  // Quote the four admissions before the sisters draw conclusions about the letter.
  const entries = [
    {
      id: 'call',
      heading: '那通电话打来时',
      date: '七月十七日　20:17　西坡滑塌，西门被埋',
      ask: '在我们这边，哪一刻还能确定妈妈活着？',
      choices: [
        ['escape', '她从东梯逃到学校的时候。', '我们听到的是另一头的逃生。别把两个七月十七日写在一起。'],
        ['mud', '西坡滑塌后，她还能打电话求救。', '泥已经堵住门，她还能清楚地说话。爸接到电话时，妈妈还活着。'],
        ['postmark', '四天后，邮局给信盖戳的时候。', '戳盖在信封上，邮局没写谁来寄的。'],
      ],
      answer: 'mud',
    },
    {
      id: 'promise',
      heading: '周伯就在门外',
      date: '当晚的清点表　西间 · 寄存房　空',
      ask: '他答应去叫人。后来呢？',
      choices: [
        ['late', '他告诉了周伯，只是救援没赶上。', '他说给周伯听的，是“里面没人”。'],
        [
          'certain',
          '只要他说了实话，妈妈就一定能获救。',
          '当时的路还能不能进，谁也不敢保证。能确认的是他怎么回的话。',
        ],
        ['empty', '他见到了周伯，却说西间没人。', '他没有替妈妈求救。有没有时间救出她，我们无从知道。'],
      ],
      answer: 'empty',
    },
    {
      id: 'wire',
      heading: '弯成小钩的铜丝',
      date: '上柜机背面　左边的螺帽',
      ask: '明天问起第二通求救和这根线，我能怎么说？',
      choices: [
        ['saw', '我亲眼看见他在九八年卸了线。', '当时我才六岁，没看见。现在能看到的是铜丝的形状。'],
        ['removed', '爸说第二回接听后，怕别人接起，亲手退了线。', '我看见弯线，也听见了爸的解释。时间和动机只能转述他的话。'],
        ['broken', '这根线一断，我们就再也听不见妈妈了。', '那年断开的是两间店的普通专线。我们这头，从接起时就没有接线。'],
      ],
      answer: 'removed',
    },
    {
      id: 'stamp',
      heading: '迟了四天的信',
      date: '县城邮局　1998 年 7 月 21 日',
      ask: '爸要去县城印启事。他为什么还要绕到邮局寄半封信？',
      choices: [
        [
          'alive',
          '借四天后的邮戳，让人以为她活着离开了。',
          '信是妈妈写的，邮戳却是滑坡四天后的。爸要人相信妈妈去了县城，把找人的方向从西间引开。',
        ],
        ['left', '替妈妈证明她坐上了当晚的末班车。', '当晚的末班车停运了。信封上没有乘车记录。'],
        ['children', '让小姨知道她带走了两个孩子。', '他撕掉的，恰好是写着带孩子走的那一截。'],
      ],
      answer: 'alive',
    },
  ];
  // Read the lines the player heard. Do not maintain a second version of the testimony.
  function quote(step) {
    return story.truth.testimony[step.id].map((i) => '“' + story.truth.lines[i][1] + '”').join('\n');
  }
  function reread(back) {
    if (!has('deposition')) return;
    popup('父亲的原话 · 七月十七日');
    for (const entry of entries) note(entry.heading, quote(entry), entry.date);
    bar(['返回手记', back]);
  }
  function waiting() {
    return s.page === 'truth' && s.at === page().pauseForEvidence && !has('deposition');
  }
  function review(advance) {
    if (!waiting()) return;
    sound.stopVoice();
    popup('阿禾的手记 · 父亲的原话', 'dossier testimony');
    const filled = (s.findings ??= {});
    const answered = (step) => filled[step.id] === step.answer;
    // A tick and the player's acknowledgement are separate. Reloading here
    // must not lose the explanation they were still reading.
    let index = entries.findIndex((step) => !answered(step));
    if (index === -1) index = entries.length - 1;
    if (s.reviewStep === index - 1 && index > 0) index--;
    const leaf = elem('article', 'testimony-leaf');
    const options = elem('div', 'finding-options');
    const message = elem('p', 'desk-reply');
    const forward = btn(
      '',
      () => {
        if (!answered(entries[index])) return;
        if (entries.every(answered)) {
          remember('deposition');
          modal.close();
          save();
          advance();
          return;
        }
        s.reviewStep = ++index;
        save();
        draw();
      },
      'next'
    );
    message.setAttribute('role', 'status');
    forward.id = 'continueReview';
    const footer = elem('div', 'desk-footer');
    footer.append(message, forward);
    content.append(leaf, options, footer);
    function draw() {
      const i = index;
      const step = entries[i];
      leaf.dataset.testimony = step.id;
      const title = elem('div', 'sheet-heading');
      title.append(elem('span', '', step.heading), elem('span', '', String(i + 1).padStart(2, '0') + ' / ' + String(entries.length).padStart(2, '0')));
      leaf.replaceChildren(title, elem('blockquote', '', quote(step)), elem('div', 'file-date', step.date));
      const prompt = elem('h3', '', step.ask);
      options.replaceChildren(prompt);
      forward.textContent = i === entries.length - 1 ? '抬头看爸' : '记下这一句';
      forward.hidden = true;
      for (const [id, text, explain] of step.choices) {
        const b = btn(
          text,
          () => {
            if (answered(step)) return;
            if (id === step.answer) {
              filled[step.id] = id;
              s.reviewStep = i;
              save();
              sound.effect('slip');
              confirm();
            } else {
              b.classList.add('reconsider');
              message.classList.add('caution');
              message.textContent = explain;
              reveal(message);
            }
          },
          'finding'
        );
        b.dataset.answer = id;
        options.append(b);
      }
      message.classList.remove('caution');
      message.textContent = '';
      modal.scrollTop = 0;
      if (answered(step)) confirm();
      else if (i > 0) {
        prompt.tabIndex = -1;
        prompt.focus({ preventScroll: true });
      }
      function confirm() {
        for (const b of options.querySelectorAll('button')) {
          b.disabled = true;
          b.classList.toggle('chosen', b.dataset.answer === step.answer);
        }
        message.classList.remove('caution');
        message.textContent = step.choices.find(([id]) => id === step.answer)[2];
        forward.hidden = false;
        forward.focus({ preventScroll: true });
        reveal(footer);
      }
    }
    draw();
  }
  return { waiting, review, reread };
})();
