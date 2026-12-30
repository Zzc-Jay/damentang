'use strict';
// All gestures are visual echoes of a completed action. No save, puzzle step, sound
// or button depends on a timer or a finished animation.
const motion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  let pending;
  const enabled = () => !reduced.matches && prefs.motion !== 'off' && typeof stage.animate === 'function';
  const playing = () => enabled() && !document.hidden && !main.hidden;
  const live = () => playing() && !modal.open;

  function clear() {
    if (pending != null) {
      cancelAnimationFrame(pending);
      pending = null;
    }
    for (const animation of running) animation.cancel();
    running.clear();
    for (const el of document.querySelectorAll('.propFlight,.discardedWrap')) el.remove();
  }
  function sync() {
    document.body.classList.toggle('still', !enabled());
    document.body.classList.toggle('reading', modal.open || main.hidden || document.hidden);
    if (!live()) clear();
    const titlePlate = main.hidden && !cover.hidden && cover.querySelector('.cover-art .world');
    const on = enabled() && !document.hidden && !modal.open && prefs.motion === 'auto';
    atmosphere.sync(on && (!main.hidden || !!titlePlate), titlePlate || null);
  }
  function animate(el, frames, duration, easing = 'ease-out', disposable = false) {
    if (!el) return;
    if (!playing() || !el.isConnected || (modal.open && !modal.contains(el))) {
      if (disposable) el.remove();
      return;
    }
    const anim = el.animate(frames, { duration, easing });
    running.add(anim);
    const dispose = () => {
      running.delete(anim);
      if (disposable) el.remove();
    };
    anim.onfinish = anim.oncancel = dispose;
  }
  // Preserve the resting transform and the actual input target.
  function settle(el, lift = 8) {
    animate(
      el,
      [
        { translate: `0 -${lift}px`, opacity: 0.56, easing: 'cubic-bezier(.42,0,.88,.67)' },
        { translate: '0 1px', opacity: 1, offset: 0.72 },
        { translate: '0 0' },
      ],
      230
    );
  }
  function resist(el, vertical = false, direction = 1) {
    const shift = (n) => (vertical ? `0 ${n * direction}px` : `${n * direction}px 0`);
    animate(
      el,
      [{ translate: '0 0' }, { translate: shift(2) }, { translate: shift(-1) }, { translate: '0 0' }],
      175
    );
  }
  function slide(el, from, paper = false) {
    if (!playing() || !from || !el) return;
    for (const active of running) if (active.effect?.target === el) active.cancel();
    const now = el.getBoundingClientRect();
    const dx = from.left - now.left,
      dy = from.top - now.top;
    if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
    if (paper) {
      animate(
        el,
        [
          { translate: `${dx}px ${dy}px`, boxShadow: '0 0 0 transparent' },
          { translate: `${dx * 0.52}px ${dy - 6}px`, boxShadow: '0 5px 9px #080705bc', zIndex: 1 },
          { translate: '0 0', boxShadow: '0 0 0 transparent' },
        ],
        260,
        'ease-in-out'
      );
    } else {
      animate(el, [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], 155, 'cubic-bezier(.25,.65,.28,1)');
    }
  }
  function stamp(el) {
    animate(
      el,
      [
        { opacity: 0.1, scale: 1.16, rotate: '1deg' },
        { opacity: 0.95, scale: 0.98, rotate: '-.7deg', offset: 0.72 },
        { opacity: 1, scale: 1, rotate: '0deg' },
      ],
      210
    );
  }

  function flight(item, origin) {
    const card = document.querySelector(`.belonging[data-item="${item}"] .miniature`);
    if (!card || !origin?.width) return;
    // Wait for inventory.sync to bring the destination card into view.
    pending = requestAnimationFrame(() => {
      pending = null;
      if (!live() || !card.isConnected) return;
      const dest = card.getBoundingClientRect();
      if (!dest.width || dest.top >= innerHeight || dest.bottom <= 0) return;
      const prop = elem('span', 'propFlight');
      prop.ariaHidden = 'true';
      prop.append(sprite(item));
      const size = Math.min(134, stage.clientWidth * 0.24, Math.max(42, origin.width, origin.height));
      const x = origin.left + origin.width / 2,
        y = origin.top + origin.height / 2;
      const dx = dest.left + dest.width / 2 - x,
        dy = dest.top + dest.height / 2 - y;
      const arc = Math.min(44, Math.hypot(dx, dy) * 0.12);
      prop.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
      document.body.append(prop);
      const frames = [];
      for (let n = 0; n <= 12; n++) {
        const t = n / 12;
        const lift = 4 * t * (1 - t) * arc;
        const scale = 1 - (1 - dest.width / size) * t;
        frames.push({
          transform: `translate(${dx * t}px,${dy * t - lift}px) rotate(${-6 * t}deg) scale(${scale})`,
          opacity: Math.min(1, 0.66 + t * 3, (1 - t) * 4),
        });
      }
      // The slot is usable immediately. Hand off the visible object only on landing.
      animate(card, [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 390, 'linear');
      animate(prop, frames, 390, 'cubic-bezier(.32,.01,.31,1)', true);
    });
  }
  const props = { glass: 'frame', frames: 'print', paper: 'letter', bag: 'case' };
  function snapshot(pointId) {
    if (!live()) return;
    clear();
    const item = props[pointId] || pointId;
    const source = stage.querySelector(`.world [data-prop="${pointId}"]`);
    return {
      page: s.page,
      item,
      pointId,
      tool: s.tool,
      held: inventory.own(item),
      origin: source?.getBoundingClientRect(),
      padded: has('padded'),
      reverse: has('reverse'),
    };
  }
  function respond(before) {
    if (!before || !live()) return;
    if (before.page === 'letter' && s.page === 'date') {
      settle(stage.querySelector('.postLens'), 13);
      return;
    }
    if (before.page !== s.page) return;
    const { item, pointId, tool } = before;
    if (!before.held && inventory.own(item) && before.origin) {
      flight(item, before.origin);
    } else if (pointId === 'glass' && has('padded') && !before.padded) {
      animate(
        stage.querySelector('.cornerFold'),
        [
          { transform: 'perspective(420px) rotateY(-78deg)', opacity: 0.46 },
          { transform: 'perspective(420px) rotateY(0deg)', opacity: 1 },
        ],
        320,
        'cubic-bezier(.23,.56,.29,1)'
      );
    } else if (pointId === 'hem' && tool === 'case' && !inventory.own(tool)) {
      settle(stage.querySelector('[data-prop=hem]'), 18);
    } else if (pointId === 'reverse' && !before.reverse && has('reverse')) {
      // The garment meets the underside of the red drop before resting on the bag.
      animate(
        stage.querySelector('[data-prop=padding]'),
        [
          { translate: '0 0', opacity: 0.35 },
          { translate: '5% -122%', opacity: 1, offset: 0.34 },
          { translate: '5% -122%', offset: 0.54 },
          { translate: '0 0' },
        ],
        670,
        'ease-in-out'
      );
    } else if (
      tool &&
      inventory.own(tool) &&
      ['glass', 'phone', 'hem', 'reverse', 'stamp', 'board'].includes(pointId)
    ) {
      resist(document.querySelector(`[data-item="${tool}"] .miniature`));
    }
  }
  function unwrap(old) {
    if (!live() || !old) return;
    const paper = elem('span', 'discardedWrap');
    paper.ariaHidden = 'true';
    paper.append(old);
    stage.append(paper);
    animate(
      paper,
      [
        { translate: '0 0', rotate: '0deg' },
        { translate: '1% -2%', rotate: '1deg', offset: 0.18 },
        { translate: '-8% 22%', rotate: '-6deg', opacity: 0.92, offset: 0.63 },
        { translate: '-18% 72%', rotate: '-10deg', opacity: 0 },
      ],
      485,
      'ease-in',
      true
    );
  }
  function trace(ink, x, delta) {
    if (delta) {
      animate(ink, [{ translate: -18 * delta + 'px 0' }, { translate: '0 0' }], 160);
    } else {
      // The tracing is a vector layer on the stationary map. Turn it about its own axis.
      const axis = 200 + 18 * x;
      animate(
        ink,
        [
          { transform: 'translateX(' + axis + 'px) rotateY(180deg) translateX(' + -axis + 'px)', opacity: 1 },
          { opacity: 0.54, offset: 0.5 },
          { transform: 'translateX(' + axis + 'px) rotateY(0deg) translateX(' + -axis + 'px)', opacity: 1 },
        ],
        340,
        'ease-in-out'
      );
    }
  }
  function pencil(path) {
    if (!playing() || !path) return;
    const len = path.getTotalLength();
    animate(
      path,
      [
        { strokeDasharray: len + 'px', strokeDashoffset: len + 'px' },
        { strokeDasharray: len + 'px', strokeDashoffset: '0px' },
      ],
      285,
      'ease-in-out'
    );
  }
  function release() {
    animate(
      stage.querySelector('.lightLeak'),
      [
        { opacity: 0, scale: '.2 .45' },
        { opacity: 1, scale: '1 1' },
      ],
      490
    );
  }

  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', clear);
  window.addEventListener('pagehide', () => {
    clear();
    atmosphere.sync(false);
  });
  window.addEventListener('pageshow', sync);
  return { clear, sync, snapshot, respond, settle, slide, resist, stamp, unwrap, release, trace, pencil };
})();
