'use strict';
// A discovery changes what can be read at the end, never who lived or died.
// Entries are identifiers, not copies of the script stored in localStorage.
const memories = (() => {
  const details = ['fan', 'hair', 'clip', 'basin'];
  const labels = {
    quiet: '两张车票',
    voices: '两个声音',
    portrait: '登记簿',
    ride: '我的行李',
    fan: '小电扇',
    hair: '红头绳',
    clip: '木夹子',
    basin: '搪瓷盆',
  };
  const pages = {
    empty: {
      quiet:
        '姐接过我的包，拣出夹在拉链口的车票。\n“还以为你这回也要骗我，说堵车了。”\n她手里也有张票。是来车站接我的公交票。',
      voices:
        '我给姐打了一行字。“还记得吗？那天妈叫阿禾，有两个人答应。”\n没发出去。那天问完话，姐在走廊上问我的那句，我还欠她一个回答。\n“爸说他听清了。你也听见了，对吧？”',
      fan: '爸让我把店里的小电扇扔了。底座上还粘着一张乘法表，七八后头那个“五十六”，是姐握着我的手补上去的。\n我把插头上的灰擦干净，搁回柜顶。',
      hair: '我在县城买了对红头绳，塞在寄给姐姐的年货里。她回了条短信。\n“怎么买这么小的？”\n我也没想明白。挑的时候，老觉得她还是十二岁。',
      clip: '周伯把暗房里最后一只木夹子给了我。年夜饭的合照洗出来，我夹在冰箱旁的绳子上。\n爸说，怎么把你姐那把空椅子也拍进去了。\n我没把那一截裁掉。',
      basin:
        '老店腾空那天，爸把那只搪瓷盆给了我。我伸手一接，拇指正好按住那个缺口。\n这么多年，姐端着的那一面，我头一回摸到。',
    },
    reunion: {
      portrait:
        '周伯翻开登记簿。“还记在你爸名下？以前你们家的底片都放在他那一格。”\n我说，给林秀兰单开一格吧。\n他换了支笔，问我哪个兰。我一笔一画写给他看。',
      fan: '相纸还没干透，周伯打开了小电扇。桌上的纸袋跟着翻了个身。\n我才把手伸出去，姐已经把摇头的钮按下去了。她看了看我，没忍住笑了。',
      hair: '相片上我的两条辫子，一边高一边低。\n“右边是我扎的。妈说，一人扎一边，看看放学回家哪边先散。”\n“哪边？”\n姐指指自己。“你一出门就散了。”',
      clip: '周伯把新洗的相片夹起来晾。姐姐轻轻挪了挪夹子，别住上沿那一小截白边。\n这回，妈的头发、耳朵、贴着我肩膀的花袖子，一点儿也没挡住。',
      basin:
        '周伯想把第十七张也放进纸袋。姐摇摇头。\n“这张你帮我留好。以后有人要看，给他看全的。”\n出来的时候，她把我拽到自己身边，避开了路沿上那块豁了口的砖。',
    },
    coach: {
      ride: '出了车站，秀珍接过旅行包。我回头找阿满，她在数东西。\n“妈，我这边就一个书包。”\n“够了。你的东西都在里头。”',
      fan: '秀珍屋里有台小风扇。阿满一摊开本子，妹妹就把摇头钮摁住了。\n我问阿禾热不热。她说，一会儿再转，等姐姐写完这一行。',
      hair: '我昨晚怕找不着，把两根红头绳都套在了手腕上。早上扎完辫子，这儿还留着两道印子。\n小的睡着了，手搭在我腕上，正好把那两道印子盖住。',
      clip: '我想起暗房绳子上那两排小脸。多洗的那一套，来不及去取了。\n阿满翻了翻书包，两张证件照夹在语文书里。她说，开学要交的，她一直替妹妹收着。',
      basin:
        '秀珍从柜顶搬下一只新搪瓷盆。阿满伸手把盆沿摸了一圈。\n“这只没磕过。”她拉了妹妹过来，“你用这个。”',
    },
  };
  function current(id) {
    const first = id === 'empty' ? (s.hug ? 'voices' : 'quiet') : id === 'coach' ? 'ride' : 'portrait';
    return [first, ...details.filter(has)];
  }
  function keep(id) {
    const library = (book.folios ??= {});
    library[id] = [...new Set([...(library[id] || []), ...current(id)])];
  }
  function attach(id, host, now = false) {
    const saved = (book.folios?.[id] || []).filter((k) => Object.hasOwn(pages[id], k));
    const keys = now ? current(id) : saved;
    if (!keys.length) return;
    const stack = elem('section', 'afterpages');
    stack.ariaLabel = '结局余页';
    const tabs = elem('div', 'memory-tabs');
    const paper = elem('article', 'memory-leaf');
    paper.setAttribute('aria-live', 'polite');
    const heading = elem('div', 'sheet-heading');
    heading.append(elem('span', '', id === 'coach' ? '另一边 · 秀兰' : '这边 · 阿禾'), elem('span', '', ''));
    const text = elem('p', 'memory-prose');
    paper.append(heading, text);
    const show = (index) => {
      heading.lastChild.textContent = '余页　' + (index + 1) + ' / ' + keys.length;
      text.textContent = pages[id][keys[index]];
      for (const [i, b] of [...tabs.children].entries()) b.setAttribute('aria-pressed', String(i === index));
    };
    keys.forEach((key, i) => {
      const b = btn(
        labels[key],
        () => {
          sound.effect('page');
          show(i);
        },
        'memory-tab'
      );
      b.dataset.memory = key;
      tabs.append(b);
    });
    tabs.hidden = keys.length === 1;
    stack.append(tabs, paper);
    host.append(stack);
    show(0);
  }
  return { isDetail: (id) => details.includes(id), keep, attach };
})();
