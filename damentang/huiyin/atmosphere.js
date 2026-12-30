'use strict';
// Only live locations have a weather pass. Windows are traced on the original
// 500 × 282 plates. Paper, still photographs, people and the gallery stay untouched.
const atmosphere = (() => {
  const shelf = { lamp: [206, 34, 53], motes: [210, 45, 63, 104] };
  const sites = {
    street: {
      sky: 'M179 60 L194 30 L204 26 L231 39 L267 19 L297 0 H500 V282 H249 L216 231 L196 210 L179 209 Z',
      shelter:
        'M270 170 L284 162 L285 147 L317 145 L317 166 H408 L413 131 H428 L443 141 L456 160 L470 165 L489 212 V240 H346 L317 233 L297 206 H270 Z',
      load: 'M270 170 L283 162 L285 143 L317 143 L321 97 L416 97 L416 131 H428 L443 141 L456 160 L470 165 L489 212 V240 H346 L317 233 L297 206 H270 Z',
      lamp: [209, 89, 32],
      rain: [179, 0, 321, 282, 315],
      drops: [
        [207, 30, 199],
        [230, 39, 202],
        [254, 27, 184],
        [268, 20, 194],
      ],
      puddles: [
        [197, 175, 69, 31],
        [237, 154, 40, 20],
        [385, 246, 108, 27],
        [305, 244, 74, 9],
        [211, 203, 45, 13],
      ],
    },
    meal: {
      sky: 'M1 23H15V93H1Z M31 26H40V95H31Z M58 24H76V60L71 88H58Z M291 6H296V50H291Z M301 6H315V50H301Z M291 65H296V99H291Z M310 56H315V99H310Z M325 0H422V53L412 41L402 35L363 34L348 50L344 105H325Z M436 6H443V50H436Z M449 5H454V50H449Z M459 5H465V50H459Z M436 80H445V100H436Z M451 80H465V100H451Z',
      rain: [0, 0, 466, 106, 157],
      lamp: [163, 25, 56],
      motes: [165, 33, 60, 69],
    },
    counter: {
      sky: 'M6 44H22V87H6Z M39 38H54V86H39Z M208 18H213V59H208Z M217 18H221V59H217Z M225 9H233V59H225Z M209 73H221V100H209Z M225 64H233V100H225Z M242 0H301V106H242Z M310 17H316V60H310Z M320 20H324V60H320Z M328 20H334V60H328Z M310 64H314V99H310Z M318 83H324V99H318Z M328 83H333V99H328Z',
      rain: [0, 0, 335, 107, 173],
      lamp: [96, 46, 38],
      motes: [96, 53, 58, 78],
      beads: [[244, 8, 53, 92]],
    },
    studio98: { lamp: [68, 161, 46, '236,49,14'], motes: [86, 159, 65, 43] },
    packing: {
      sky: 'M185 0H267V33H185Z M278 0H374V34H278Z M394 0H473V25H394Z',
      rain: [184, 0, 291, 34, 51],
      lamp: [12, 30, 49],
      motes: [41, 33, 61, 59],
    },
    store98: shelf,
    pane: shelf,
    opened: { ...shelf, second: [324, 107, 41, '207,42,19'] },
    intact: {
      sky: 'M342 11H353V38H342Z M358 11H366V38H358Z M375 11H388V49H375Z M379 60H388V108H379Z M402 0H488V110H402Z',
      rain: [341, 0, 148, 110, 101],
      lamp: [93, 29, 50],
      motes: [87, 35, 45, 66],
      beads: [[406, 5, 80, 101]],
    },
    admission: {
      sky: 'M181 26H189V66H181Z M193 25H198V66H193Z M204 14H218V66H204Z M181 85H198V119H181Z M203 98H218V119H203Z M229 0H308V18L293 39L294 111L282 114L248 126H229Z',
      rain: [177, 0, 131, 128, 92],
      lamp: [51, 48, 37],
      motes: [48, 58, 43, 72],
    },
    wait: {
      sky: 'M0 0H159V12L142 8L133 20L135 39L142 48L159 47V185L120 226V266L111 282H0Z M200 24L214 41V161H200Z M275 94H316V157H275Z',
      rain: [0, 0, 320, 282, 355],
      lamp: [297, 44, 32],
      second: [408, 52, 41],
      puddles: [
        [1, 184, 119, 41],
        [1, 231, 112, 47],
        [43, 170, 97, 15],
      ],
    },
    empty: {
      sky: 'M270 1H274V39H270Z M279 1H286V39H279Z M293 1H307V39H293Z M317 1H325V93H317Z M335 0H429V99H412V83L402 96L390 90V99H335Z M442 25H448V66H442Z M455 0H462V38H455Z M469 23H478V66H469Z M459 71H477V94H459Z',
      rain: [269, 0, 210, 101, 120],
      lamp: [203, 29, 60],
      motes: [203, 34, 58, 60],
      beads: [[336, 5, 90, 89]],
    },
    coach: {
      sky: 'M0 0L137 29V125L132 137V177L105 199L94 212L0 231Z M147 32L215 50V94L184 86L147 98Z',
      beads: [
        [5, 23, 124, 180],
        [151, 46, 63, 46],
      ],
    },
  };
  const layer = elem('canvas', 'weather');
  layer.ariaHidden = 'true';
  let surface = stage,
    site,
    ctx,
    profile,
    mask,
    nextFrame,
    last,
    time = 0,
    view = '';
  const cycle = (n) => n - Math.floor(n);
  // Fixed initial phases keep resuming and re-rendering the same room continuous.
  let seed = 67171998;
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const seeds = Array.from({ length: 360 }, () => [sample(), sample(), sample(), sample()]);

  function rainfall([x, y, w, h, count]) {
    const outside = !!profile.puddles;
    const wind = -0.036 + Math.sin(time * 0.79) * 0.012;
    const depth = outside ? 3 : 2;
    for (let j = 0; j < depth; j++) {
      ctx.lineWidth = 0.29 + 0.097 * j;
      ctx.strokeStyle = 'rgba(209,231,242,' + (0.19 + 0.05 * j) + ')';
      ctx.beginPath();
      for (let i = j; i < count; i += depth) {
        const [u, v, r, k] = seeds[i];
        const speed = (86 + 74 * j) * (1 + k * 0.55);
        const distance = h + 16;
        const py = cycle(v + (speed * time) / distance) * distance;
        const px = x + cycle(u + (py * wind + time * (r - 0.55) * 2) / w) * w;
        const length = (1.9 + 2.1 * j) * (1 + r * 0.53);
        ctx.moveTo(px, y + py - 9);
        ctx.lineTo(px + length * wind, y + py + length - 9);
      }
      ctx.stroke();
    }
  }
  function pool(x, y, phase, size) {
    const radius = (0.38 + 4.6 * Math.sqrt(phase)) * size;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.21, 0, 0, 2 * Math.PI);
    ctx.lineWidth = 0.29;
    ctx.strokeStyle = 'rgba(213,235,245,' + 0.54 * (1 - phase) ** 1.65 + ')';
    ctx.stroke();
    if (phase < 0.2) {
      ctx.fillStyle = 'rgba(239,246,249,' + (0.73 - 3.6 * phase) + ')';
      ctx.fillRect(x - 0.33, y - 0.75, 0.66, 0.99);
    }
  }
  function puddles(rects) {
    for (let i = 0; i < 40; i++) {
      const [u, v, r, k] = seeds[i];
      const [x, y, w, h] = rects[i % rects.length];
      const t = v + time * (0.65 + k * 0.61);
      const p = cycle(t);
      if (p > 0.69) continue;
      const cx = x + cycle(r + Math.floor(t) * 0.73) * w;
      const cy = y + cycle(u + Math.floor(t) * 0.49) * h;
      pool(cx, cy, p / 0.69, 0.38 + (0.64 * cy) / 282);
    }
  }
  function eaves(drips) {
    drips.forEach(([x, y, end], i) => {
      const t = cycle(time / (2.17 + i * 0.49) + seeds[i][0]) * (2.17 + i * 0.49);
      if (t > 1.84) return;
      // A bead gathers on the tile, accelerates, then disperses in the puddle.
      const fall = Math.max(0, (t - 0.48) / 0.76);
      if (fall > 1) return pool(x - 2, end, (t - 1.24) / 0.6, 1.32);
      const cy = y + fall * fall * (end - y);
      const cx = x - 2 * fall;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 0.56, Math.min(t * 2, 0.86) + fall * 2.85, 0.025, 0, Math.PI * 2);
      ctx.fillStyle = '#deedf39e';
      ctx.fill();
    });
  }
  function beads(panes) {
    panes.forEach(([x, y, w, h]) => {
      for (let i = 0; i < 10; i++) {
        const [u, r, q, k] = seeds[i];
        const t = cycle(u + time * (0.115 + 0.135 * r));
        const p = Math.max(0, t - 0.16) / 0.84;
        const px = x + q * w + 0.39 * Math.sin(14 * p + 18 * k) + (site === 'coach' ? p * 2.5 : 0);
        const py = y + h * p * p;
        const alpha = Math.min(1, t * 6, (1 - t) * 9);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py - Math.min(9, p * 28));
        ctx.lineWidth = 0.31;
        ctx.strokeStyle = `rgba(204,229,238,${0.3 * alpha})`;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(px, py, 0.55, 0.72 + p * 0.35, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(18,41,45,${0.38 * alpha})`;
        ctx.fill();
        ctx.fillStyle = `rgba(250,254,255,${0.9 * alpha})`;
        ctx.fillRect(px - 0.31, py + 0.04, 0.54, 0.6);
      }
    });
  }

  function halo([x, y, r, colour = '255,183,90']) {
    // Two slow variations, no full-frame brightness changes.
    const energy = 0.125 + 0.033 * Math.sin(time * 1.58 + x) + 0.02 * Math.cos(time * 2.13 + y);
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
    grad.addColorStop(0, `rgba(${colour},${energy})`);
    grad.addColorStop(0.42, `rgba(${colour},${energy * 0.37})`);
    grad.addColorStop(1, `rgba(${colour},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function dust([x, y, w, h]) {
    for (let i = 0; i < 15; i++) {
      const [u, r, k, q] = seeds[i];
      const p = cycle(time * (0.054 + 0.032 * k) + u);
      const px = x + (r - 0.5) * (w * (0.33 + p)) + Math.sin(time * 0.8 + q * 11) * 2.4;
      const py = y + p * h;
      const a = Math.sin(Math.PI * p) * (0.23 + 0.22 * Math.sin(q * 18 + time * 0.97));
      ctx.fillStyle = `rgba(255,218,160,${a})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.16 + k * 0.29, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function steam(x, y, height, phase) {
    const f = time * 0.91 + phase;
    for (const width of [1.4, 3.1, 5.3]) {
      ctx.beginPath();
      for (let n = 0; n <= 18; n++) {
        const p = n / 18;
        const px = x + p * (5.3 * Math.sin(f - 4 * p) + 3.7 * Math.sin(f * 0.59 - 9 * p) - p * 3);
        ctx.lineTo(px, y - p * height);
      }
      const grad = ctx.createLinearGradient(0, y, 0, y - height);
      const strength = (0.027 + 0.008 * Math.cos(f)) * (1.6 / width);
      grad.addColorStop(0, 'rgba(246,239,218,0)');
      grad.addColorStop(0.38, `rgba(246,239,218,${strength})`);
      grad.addColorStop(1, 'rgba(246,239,218,0)');
      ctx.lineWidth = width;
      ctx.strokeStyle = grad;
      ctx.stroke();
    }
  }
  function paint() {
    ctx.clearRect(0, 0, 500, 282);
    if (mask) {
      ctx.save();
      ctx.clip(mask, 'evenodd');
      if (profile.rain) rainfall(profile.rain);
      if (profile.drops) eaves(profile.drops);
      if (profile.puddles) puddles(profile.puddles);
      if (profile.beads) beads(profile.beads);
      ctx.restore();
    }
    if (profile.lamp) halo(profile.lamp);
    if (profile.second) halo(profile.second);
    if (profile.motes) dust(profile.motes);
    // Thirty-five minutes later the dishes have cooled.
    if (site === 'meal' && s.page !== 'family') {
      steam(242, 227, 33, 0);
      steam(258, 229, 29, 2);
      steam(412, 234, 31, 4);
    }
  }
  function resize() {
    if (!layer.isConnected) return;
    const width = Math.min(
      1500,
      Math.max(500, Math.round(surface.clientWidth * Math.min(2, window.devicePixelRatio || 1)))
    );
    const height = Math.round((width * 282) / 500);
    if (layer.width !== width || layer.height !== height) {
      layer.width = width;
      layer.height = height;
      ctx.setTransform(width / 500, 0, 0, height / 282, 0, 0);
      // Resizing clears the backing store even if the two plates share a site.
      // Hold a newly mounted layer until its first frame; repaint a live one now.
      if (profile && !layer.style.visibility) paint();
    }
  }
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  function tick(now) {
    if (!layer.isConnected || document.hidden || modal.open || (surface === stage && main.hidden)) return stop();
    // Let the first fully composed still reach the screen before the weather pass.
    if (last == null) last = now;
    const delta = now - last;
    if (delta >= (profile.rain ? 1000 / 25 : 1000 / 14) - 1) {
      last = now;
      time += Math.min(0.09, delta / 1000);
      paint();
      if (layer.style.visibility) layer.style.removeProperty('visibility');
    }
    nextFrame = requestAnimationFrame(tick);
  }
  function stop() {
    if (nextFrame != null) cancelAnimationFrame(nextFrame);
    nextFrame = null;
    observer?.disconnect();
    layer.remove();
  }
  function sync(on, titlePlate = null) {
    // Transfer a single rain pass. The title and arrival use the same registration.
    const target = titlePlate || stage;
    if (target !== surface) {
      stop();
      surface = target;
      layer.className = titlePlate ? 'cover-rain' : 'weather';
    }
    site = titlePlate ? 'street' : artId;
    const scene = sites[site];
    const still = !titlePlate && ['compare', 'dawnSchool', 'dawn'].includes(s?.page);
    if (!on || !scene || still || typeof Path2D === 'undefined') return stop();
    ctx ||= layer.getContext('2d');
    if (!ctx) return stop();
    const loaded = scene.load && (titlePlate || loading.opening() || surface.querySelector('[data-prop="glass"]'));
    const name = site + (loaded ? '-loaded' : '');
    if (view !== name) {
      // One continuous silhouette avoids double cut-outs where the frame meets the bed.
      const occlusion = loaded ? scene.load : scene.shelter || '';
      mask = scene.sky ? new Path2D(scene.sky + occlusion) : null;
      if (profile !== scene) time = 0;
      profile = scene;
      view = name;
      layer.dataset.site = site;
      layer.style.visibility = 'hidden';
    }
    if (!layer.isConnected) {
      surface.append(layer);
      observer?.observe(surface);
    }
    resize();
    if (nextFrame == null) {
      last = null;
      nextFrame = requestAnimationFrame(tick);
    }
  }
  return { sync };
})();
