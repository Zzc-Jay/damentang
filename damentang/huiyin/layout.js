'use strict';
// Flow the original dialogue into the measured space. Never change the player's
// font or cut out a sentence. A continuation only affects reading, not the save.
const dialogue = document.querySelector('.story'),
  canvas = document.querySelector('.canvas');
const objectList = btn(
  '查看物件',
  () => {
    popup('查看物件');
    for (const el of extra.children)
      if (!el.hidden)
        row(
          el.textContent,
          '',
          () => {
            modal.close();
            el.click();
          },
          el.classList.contains('seen') ? '已查看' : ''
        );
  },
  ''
);
objectList.id = 'quickObjects';
objectList.hidden = true;
extra.after(objectList);
let fitting = 0,
  dialogueText = '',
  continuePage = null,
  pageFrom = 0;
function relayout() {
  cancelAnimationFrame(fitting);
  fitting = requestAnimationFrame(fitScene);
}
function readWhole(line) {
  dialogueText = line;
  pageFrom = 0;
  continuePage = null;
  relayout();
}
function fitScene() {
  if (main.hidden || !voice.firstElementChild) return;
  const H = document.documentElement.clientHeight,
    W = document.documentElement.clientWidth;
  const side = matchMedia('(orientation:landscape) and (max-height:560px)').matches;
  const head = main.querySelector('header');
  const paragraph = voice.querySelector('p');
  const speaker = voice.querySelector('.speaker');
  const sides = getComputedStyle(main);
  // The tall tablet layout is anchored below a top margin, with a small
  // ornament after the actions. Drop the ornament before splitting any prose.
  const portraitFrame = sides.getPropertyValue('--portrait-frame') === '1';
  const room =
    H - (portraitFrame ? parseFloat(sides.marginTop) : 0) - parseFloat(sides.paddingTop) - parseFloat(sides.paddingBottom) -
    (main.querySelector('.carry')?.offsetHeight || 0) -
    head.getBoundingClientRect().height -
    (side ? 0 : canvas.getBoundingClientRect().height);
  const avail = Math.floor(room) - 1;
  main.style.setProperty('--spread', Math.max(0, Math.min(130, Math.floor((W - main.clientWidth) / 2))) + 'px');
  main.classList.remove('quick', 'roomy', 'snug');
  objectList.hidden = true;
  speaker.querySelector('#readerPage')?.remove();
  actions.hidden = false;
  continuePage = null;
  paragraph.textContent = dialogueText;
  const footer = portraitFrame ? getComputedStyle(main, '::after') : null;
  const ornament = footer ? parseFloat(footer.height) + parseFloat(footer.marginTop) : 0;
  const fits = () =>
    (main.classList.contains('snug') ? 0 : ornament) + dialogue.offsetHeight + (extra.offsetHeight || 0) + (objectList.hidden ? 0 : objectList.offsetHeight + 4) <=
    avail;
  // On a desktop a two-line response usually reads better with a sentence
  // boundary than with a line break inside a phrase. Keep the same line count.
  function phraseBreak() {
    if (W < 801 || side) return;
    const lh = parseFloat(getComputedStyle(paragraph).lineHeight);
    if (Math.round(paragraph.offsetHeight / lh) !== 2) return;
    const sentence = dialogueText;
    const breaks = [...sentence.matchAll(/[。！？；，…]+[”」]?/gu)]
      .map((m) => m.index + m[0].length)
      .filter((n) => n > sentence.length * 0.33 && n < sentence.length * 0.76)
      .sort((a, b) => Math.abs(a - sentence.length * 0.585) - Math.abs(b - sentence.length * 0.585));
    for (const n of breaks) {
      paragraph.replaceChildren(sentence.slice(0, n), elem('br'), sentence.slice(n));
      if (Math.round(paragraph.offsetHeight / lh) === 2) return;
    }
    paragraph.textContent = sentence;
  }
  phraseBreak();
  if (fits()) {
    pageFrom = 0;
    return;
  }
  paragraph.textContent = dialogueText;
  main.classList.add('snug');
  if (fits()) {
    pageFrom = 0;
    return;
  }
  main.classList.add('roomy');
  if (fits()) {
    pageFrom = 0;
    return;
  }
  if (extra.offsetHeight) {
    main.classList.add('quick');
    objectList.hidden = false;
    if (fits()) {
      pageFrom = 0;
      return;
    }
  }
  // Extreme zoom or a short phone with large type. Paginate by clauses.
  const parts = dialogueText.match(/[^。！？；，、…]+[。！？；，、…]*[”」]?|./gu) || [];
  const nav = btn('下段 ›', () => continuePage?.(), '');
  nav.id = 'readerPage';
  speaker.append(nav);
  function frame(start) {
    pageFrom = start;
    const remaining = dialogueText.slice(start);
    paragraph.textContent = remaining;
    actions.hidden = false;
    nav.textContent = '‹ 重读';
    if (start && fits()) {
      continuePage = null;
      nav.onclick = () => frame(0);
      return;
    }
    actions.hidden = true;
    nav.textContent = '下段 ›';
    let visible = '',
      count = 0;
    for (const part of parts) {
      count += part.length;
      if (count <= start) continue;
      const attempt = dialogueText.slice(start, count);
      paragraph.textContent = attempt;
      if (!fits()) break;
      visible = attempt;
    }
    if (!visible) {
      for (const word of remaining) {
        paragraph.textContent = visible + word;
        if (visible && !fits()) break;
        visible += word;
      }
    }
    paragraph.textContent = visible;
    if (visible === remaining) {
      nav.textContent = '操作 ›';
      continuePage = () => {
        popup('选择行动');
        for (const el of actions.children)
          row(el.textContent, '', () => {
            modal.close();
            el.click();
          });
      };
    } else continuePage = () => frame(start + visible.length);
    nav.onclick = () => continuePage?.();
  }
  frame(pageFrom < dialogueText.length ? pageFrom : 0);
}
window.addEventListener('resize', relayout);
document.fonts.ready.then(relayout);
// The web reader font first appears after the player leaves the lightweight menu.
document.fonts.addEventListener('loadingdone', relayout);
