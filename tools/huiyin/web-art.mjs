// Optional web delivery build. Originals, the offline player and any title
// derivatives are separate. Run with --check to validate existing copies.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const dry = process.argv.includes('--check');
assert(process.argv.slice(2).every(arg => arg === '--check'), 'Usage: node web-art.mjs [--check]');
const root = fileURLToPath(new URL('../../damentang/huiyin/art/', import.meta.url));
const hd = path.join(root, 'hd');
const web = path.join(root, 'web');
const scenes = [
  'admission', 'coach', 'counter', 'empty', 'intact', 'meal', 'opened', 'packing', 'pane',
  'post', 'report', 'reunion', 'store98', 'street', 'studio18', 'studio98', 'tickets', 'wait',
];
// Widths include transparent margins. Account for the revealed sash (269/500),
// the 2.15× postmark lens and the inset packing puzzles. The loupe uses HD.
const items = {
  glass: 944, frame: 992, paperWrap: 248, cord: 304, lens: 960,
  print: 576, cut: 480, res: 448, hair: 288, plum: 392, clothes: 960,
  leave: 352, case: 608, band: 480, letter: 832, cloth: 352,
  negative: 384, trace: 320,
};
for (const [dir, names] of [[hd, scenes], [path.join(hd, 'items'), Object.keys(items)]]) {
  const found = fs.readdirSync(dir).filter(n => n.endsWith('.webp')).sort();
  assert.deepEqual(found, names.map(n => n + '.webp').sort(), 'Review the web sizes for changed artwork');
}

function ffmpeg(input, args) {
  return execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-v', 'error', '-xerror', '-threads', '1', ...args], {
    input, windowsHide: true, maxBuffer: 48 * 1024 * 1024,
  });
}
function dimensions(data) {
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  assert.equal(data.readUInt32LE(4) + 8, data.length);
  switch (data.toString('ascii', 12, 16)) {
    case 'VP8L': {
      const size = data.readUInt32LE(21);
      return [1 + (size & 16383), 1 + ((size >>> 14) & 16383)];
    }
    case 'VP8X': return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
    case 'VP8 ': return [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
    default: throw Error('Invalid WebP');
  }
}
function decode(data, size) {
  const scale = size ? ['-vf', 'scale=' + size.join(':') + ':flags=lanczos+accurate_rnd'] : [];
  return ffmpeg(data, ['-f', 'webp_pipe', '-i', 'pipe:0', ...scale, '-pix_fmt', 'bgra', '-f', 'rawvideo', 'pipe:1']);
}
function encode(pixels, size, quality) {
  return ffmpeg(pixels, [
    '-f', 'rawvideo', '-pixel_format', 'bgra', '-video_size', size.join('x'), '-i', 'pipe:0',
    '-frames:v', '1', '-c:v', 'libwebp', '-pix_fmt', 'bgra', '-quality', String(quality),
    '-compression_level', '5', '-f', 'webp', 'pipe:1',
  ]);
}

// Area filter in premultiplied alpha. Weight every partially covered pixel
// before dividing by coverage, so invisible matte RGB cannot stain the edges.
function shrinkSprite(raw, [width, height], [w, h]) {
  const out = Buffer.alloc(w * h * 4);
  const dx = width / w, dy = height / h;
  for (let y = 0; y < h; y++) {
    const top = y * dy, bottom = Math.min(height, (y + 1) * dy);
    for (let x = 0; x < w; x++) {
      const left = x * dx, right = Math.min(width, (x + 1) * dx);
      let b = 0, g = 0, r = 0, a = 0;
      for (let j = Math.floor(top); j < bottom; j++) {
        const vertical = Math.min(j + 1, bottom) - Math.max(j, top);
        for (let i = Math.floor(left); i < right; i++) {
          const index = (j * width + i) * 4;
          const weight = vertical * (Math.min(i + 1, right) - Math.max(i, left)) * raw[index + 3];
          a += weight;
          b += weight * raw[index];
          g += weight * raw[index + 1];
          r += weight * raw[index + 2];
        }
      }
      const n = (y * w + x) * 4;
      if (a > 0) {
        out[n] = Math.round(b / a);
        out[n + 1] = Math.round(g / a);
        out[n + 2] = Math.round(r / a);
        out[n + 3] = Math.round(a / (dx * dy));
      }
    }
  }
  return out;
}

// Test actual decoded pixels, including every alpha sample. Calculate luma
// PSNR against a same-size reference, ignoring the hidden RGB of cutouts.
function inspect(reference, encoded, size, name) {
  assert.deepEqual(dimensions(encoded), size, name);
  const converted = decode(encoded);
  assert.equal(reference.length, size[0] * size[1] * 4, name);
  assert.equal(converted.length, reference.length, name);
  let weight = 0, error = 0;
  const shift = [0, 0, 0];
  for (let p = 0; p < converted.length; p += 4) {
    const a = reference[p + 3];
    if (a !== converted[p + 3]) throw Error('Unexpected alpha change: ' + name);
    if (!a) continue;
    const b = converted[p] - reference[p];
    const g = converted[p + 1] - reference[p + 1];
    const r = converted[p + 2] - reference[p + 2];
    shift[0] += b * a;
    shift[1] += g * a;
    shift[2] += r * a;
    error += a * (0.114 * b + 0.587 * g + 0.299 * r) ** 2;
    weight += a;
  }
  const peak = Math.max(...shift.map(v => Math.abs(v / weight)));
  const psnr = 10 * Math.log10(255 ** 2 * weight / error);
  assert(psnr >= 34 && peak < 4, name + ' PSNR=' + psnr + ' bias=' + peak);
  return [psnr, peak];
}

const jobs = [];
const totals = { desktop: 0, mobile: 0, sprites: 0, openingItems: 0 };
function variant(name, kind, data, original, width, q) {
  const size = [width, Math.round(original[1] * width / original[0])];
  assert(width <= original[0] && size[1] <= original[1]);
  const sprite = kind === 'sprites';
  const rel = (sprite ? 'items/' : kind === 'mobile' ? 'small/' : '') + name + '.webp';
  const reference = sprite
    ? shrinkSprite(decode(data), original, size)
    : decode(data, kind === 'mobile' ? size : null);
  const file = path.join(web, rel);
  const encoded = dry ? fs.readFileSync(file) : encode(reference, size, q);
  const [psnr, bias] = inspect(reference, encoded, size, rel);
  totals[kind] += encoded.length;
  if (sprite && ['glass', 'paperWrap', 'cord'].includes(name)) totals.openingItems += encoded.length;
  jobs.push({ file, encoded });
  console.log(rel, size.join('x'), encoded.length, 'PSNR', psnr.toFixed(2), 'bias', bias.toFixed(2));
}
for (const [name, width] of Object.entries(items)) {
  const data = fs.readFileSync(path.join(hd, 'items', name + '.webp'));
  variant(name, 'sprites', data, dimensions(data), width, name === 'glass' ? 90 : 94);
}
for (const name of scenes) {
  const data = fs.readFileSync(path.join(hd, name + '.webp'));
  const size = dimensions(data);
  variant(name, 'desktop', data, size, size[0], 95);
  variant(name, 'mobile', data, size, Math.min(1152, size[0]), 92);
}

// Publish only the exact 54 derived paths, after every file passed validation.
if (!dry) {
  for (const { file, encoded } of jobs) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (fs.existsSync(file) && fs.readFileSync(file).equals(encoded)) continue;
    const staging = file + '.' + randomUUID() + '.tmp';
    try {
      fs.writeFileSync(staging, encoded, { flag: 'wx' });
      fs.renameSync(staging, file);
    } finally {
      if (fs.existsSync(staging)) fs.unlinkSync(staging);
    }
  }
}
console.log('PASS', jobs.length, 'web images', JSON.stringify(totals));
