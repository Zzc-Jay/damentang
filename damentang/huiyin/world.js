'use strict';
// Scene units are fractions of a 500 × 282 plate, including each sprite's alpha margin.
// The hit area, the light and the object must follow the same registration in the loupe.
const placement = {
  glass: [316, 96, 95, 75],
  frame: [316, 96, 95, 75],
  paperWrap: [285, 143.7, 32.5, 9.1],
  cord: [321, 158, 47, 15.1],
  lens: [285.7, 142.9, 31.1, 10.4],
  print: [153, 177, 103, 51],
  cut: [313, 194.4, 92, 37],
  res: [77, 68, 70, 44],
  hair: [73, 129, 39, 25],
  plum: [130, 119, 61, 54],
  clothes: [218, 76, 232, 110],
  leave: [66, 174, 60, 79],
  case: [397, 188.5, 95.5, 45.6],
  band: [67.4, 195.7, 70.3, 34],
  letter: [76, 36, 176, 204],
};
const layers = new Set(['street', 'counter', 'packing', 'store98', 'pane', 'opened', 'post', 'intact']);

function sprite(id) {
  const e = elem('span', 'sprite'),
    pic = elem('img');
  pic.draggable = false;
  pic.alt = '';
  pic.src = url('items/' + id);
  e.append(pic);
  // Show the very same left-hand print as the paper bag reveals, even in close-up.
  if (id === 'print') {
    const card = elem('span', 'proof'),
      photo = elem('img');
    photo.draggable = false;
    photo.alt = '';
    photo.src = url('report');
    card.append(photo);
    e.append(card);
  }
  return e;
}

function sceneItems(art, own, flag = has, pageId = s.page) {
  const list = [];
  function put(id, pointId = id, rect = placement[id], detail = '') {
    list.push({ id, pointId, rect, detail });
  }
  if (art === 'street' && !flag('wrapped') && pageId !== 'found' && pageId !== 'truck') {
    // First protect the fragile corner. The tied parcel exists only after using the rope.
    put('glass', 'glass', placement.glass, flag('padded') ? 'padded' : '');
    if (!flag('padded') && !own('paperWrap')) put('paperWrap');
    if (!own('cord')) put('cord');
  }
  if (art === 'street' && pageId === 'truck' && !own('lens')) put('lens');
  if (art === 'intact') {
    // The wooden rim and tied parcel do not have the same transparent margin.
    if (flag('intact')) put('glass', 'restored', [112, 43, 269, 210]);
    else put('frame', 'restored', [118, 48, 257, 201]);
  }
  if (art === 'counter') {
    if (!flag('frames')) put('print', 'frames');
    if (!flag('wire')) put('cut');
  }
  if (art === 'packing')
    for (const id of ['res', 'hair', 'plum', 'clothes', 'leave']) if (!flag(id) || id === 'leave') put(id);
  if (art === 'store98') {
    if (!flag('bag')) put('case', 'bag');
    if (!flag('handle')) put('band');
  }
  if (art === 'pane' || (art === 'opened' && pageId === 'opened')) {
    if (own('cloth') || flag('reverse')) put('case', 'hem', [198, 185, 125, 61]);
    // After protecting the edge, the cloth rests against the bag, then holds the shards.
    if (flag('reverse')) {
      if (art === 'pane') put('cloth', 'padding', [192, 197, 52, 47]);
      else put('cloth', 'fragments', [163, 219, 48, 26]);
    }
  }
  if (art === 'post' && (!flag('paper') || pageId === 'postmark')) put('letter', 'paper');
  return list;
}

// Trace both lips of the bag. The folded garments go *behind* the zipper.
// Coordinates measured on the full packing plate, converted once to local CSS percentages.
const opening = [
  [222, 114],
  [226, 108],
  [232, 102],
  [242, 95],
  [259, 86],
  [274, 78],
  [284, 72],
  [307, 61],
  [320, 56],
  [329, 53],
  [335, 54],
  [345, 58],
  [365, 67],
  [380, 73],
  [398, 81],
  [409, 87],
  [419, 94],
  [429, 101],
  [441, 111],
  [449, 117],
  [442, 126],
  [433, 134],
  [420, 141.6],
  [403, 149],
  [382, 157.4],
  [367, 162.8],
  [349, 168],
  [340, 169.4],
  [332, 169.7],
  [322, 168.6],
  [306, 164],
  [284, 157.2],
  [264, 150],
  [249, 142.5],
  [238, 135],
  [232, 129],
  [226, 120],
];
function aperture([x, y, w, h]) {
  return (
    'polygon(' +
    opening.map(([px, py]) => ((px - x) * 100) / w + '% ' + ((py - y) * 100) / h + '%').join(',') +
    ')'
  );
}
function worldItem({ id, pointId, rect, detail }) {
  const [x, y, w, h] = rect;
  const obj = elem('span', 'worldItem');
  obj.dataset.prop = pointId;
  obj.dataset.material = id;
  obj.style.cssText = `left:${x / 5}%;top:${y / 2.82}%;width:${w / 5}%;height:${h / 2.82}%`;
  const image = sprite(id);
  obj.append(image);
  if (id === 'leave') {
    // Only the addressee appears on the folded sheet. The letter stays behind.
    const name = elem('span', 'inscription', letterLines[0].replace('，', ''));
    name.ariaHidden = 'true';
    image.append(name);
  }
  if (id === 'clothes') obj.style.clipPath = aperture(rect);
  if (detail === 'padded') {
    const fold = elem('span', 'cornerFold');
    fold.append(sprite('frame'));
    obj.append(fold);
  }
  return obj;
}
// The album recalls the first arrangement, even when the player revisits a
// previous chapter. Do not borrow the active inventory or change a saved flag.
function albumWorld(art) {
  const base = elem('img');
  base.src = url(art);
  base.alt = pictures[art];
  base.draggable = false;
  if (!layers.has(art)) return base;
  const revealed = (id) => (id === 'intact' && has(id)) || (id === 'reverse' && art === 'opened');
  const items = sceneItems(art, () => false, revealed, art);
  const world = elem('div', 'world');
  world.dataset.art = art;
  base.className = 'plate';
  world.append(base, ...items.map(worldItem));
  return world;
}
function drawWorld(own) {
  const art = page().art;
  if (loading.opening()) return;
  if (!layers.has(art)) return;
  if (art === 'post' && has('paper') && s.page !== 'postmark') stage.querySelector('.script')?.remove();
  const items = sceneItems(art, own);
  const ajar = art === 'store98' && has('board');
  const key = JSON.stringify([art, ajar, items]);
  const previous = stage.querySelector(':scope > .back,:scope > .world');
  if (!previous || previous.dataset.layer === key) return;
  const world = elem('div', 'world');
  world.dataset.layer = key;
  world.dataset.art = art;
  const base = previous.querySelector('.plate') || previous;
  previous.replaceWith(world);
  if (base.classList.contains('enter')) world.classList.add('enter');
  base.className = 'plate';
  world.append(base);
  if (ajar) world.append(elem('span', 'lightLeak'));
  for (const item of items) {
    world.append(worldItem(item));
    const hit = stage.querySelector('[data-point="' + item.pointId + '"]');
    if (!hit) continue;
    const [x, y, w, h] = item.rect;
    hit.style.cssText = `left:${(x + w / 2) / 5}%;top:${(y + h / 2) / 2.82}%;width:${w / 5}%;height:${h / 2.82}%`;
    hit.classList.add('physical');
  }
}
