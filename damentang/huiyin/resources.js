'use strict';
// The source page and the offline builder use the same relative paths.
// vo.js lists only the verified recordings in the live script.
const sharedAudio = ['shore', 'shelter', 'actions'];
const localAudio = ['river', 'darkroom', 'parting', 'receiver'];
function assetPath(file) {
  if (file.endsWith('.mp3')) {
    return (sharedAudio.includes(file.slice(0, -4)) ? '../ferry/sound/' : 'sound/') + file;
  }
  return 'art/hd/' + file;
}
function asset(file) {
  if (window.embedded) return window.embedded[file];
  const path = assetPath(file);
  return path.startsWith('sound/') ? path + '?v=' + loading.soundVersion : path;
}
// Keep the original lossless files for the loupe, fallbacks and the offline edition.
const url = (name) => window.embedded ? asset(name + '.webp') : loading.image(name);
const itemNames = {
  paperWrap: '旧报纸',
  cord: '捆箱绳',
  frame: '包好的鱼窗',
  lens: '周伯的放大镜',
  print: '展照左半幅',
  letter: '母亲的信',
  cut: '断线头',
  res: '户口本',
  plum: '酸梅包',
  clothes: '小衣裳',
  hair: '红头绳',
  case: '旅行包',
  trace: '鱼窗描图',
  band: '电话背带',
  cloth: '旧衣裳',
  negative: '第十七张底片',
};
