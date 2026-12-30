'use strict';
// Sound maps are keyed by story beat, never by localized display text.
const sound = (() => {
  let ac,
    mix,
    voices,
    fx,
    score,
    live = false,
    serial = 0,
    fxEpoch = 0,
    current = null,
    ringStop;
  const cache = new Map(),
    beds = { room: {}, music: {} };
  const connection = navigator.connection;
  let ahead = [], prepareTimer, expireTimer;
  const foley = {
    rub1: [10.789, 0.68],
    page: [0, 0.65],
    unfold: [0.76, 0.76],
    cord: [1.63, 0.8],
    short: [2.93, 0.365],
    long: [3.405, 0.65],
    metal: [4.865, 0.35],
    latch: [6.525, 0.54],
    slip: [13.219, 0.91],
    paper: [14.239, 1.11],
  };
  const telephone = {
    ring: [0, 1.85],
    lift: [4.26, 0.94],
    line: [7.27, 4.9],
    hang: [12.94, 0.92],
    bolt: [15.88, 2.38],
  };
  function bus(dest) {
    const g = ac.createGain();
    g.gain.value = 0;
    g.connect(dest);
    return g;
  }
  function start() {
    live = true;
    if (!prefs.sound || (location.protocol === 'file:' && !window.embedded)) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        mix = bus(ac.destination);
        voices = bus(mix);
        score = bus(mix);
        fx = bus(mix);
      }
      ac.resume().catch(() => {});
      level();
      load('actions');
    } catch {
      notice('浏览器未能开启音频，仍可继续阅读。');
    }
  }
  function canPrepare() {
    return ac && live && prefs.sound && prefs.volume && prefs.speechLevel &&
      !document.hidden && !main.hidden && !s.finished && !connection?.saveData &&
      !['slow-2g', '2g', '3g'].includes(connection?.effectiveType) &&
      !(connection?.downlink < 1.5);
  }
  // Let foreground audio load first and debounce fast advances.
  // One background request at a time, never beyond a choice or a scene cut.
  function schedule() {
    if (!ahead.length || prepareTimer || [...cache.values()].some((v) => v.pending)) return;
    prepareTimer = setTimeout(() => {
      prepareTimer = null;
      if (!canPrepare() || [...cache.values()].some((v) => v.pending)) return;
      while (ahead.length) {
        const name = ahead.shift();
        if (!cache.has(name)) {
          load(name, true);
          break;
        }
      }
    }, 180);
  }
  function discard(name) {
    const entry = cache.get(name);
    cache.delete(name);
    if (entry.pending) entry.controller?.abort();
  }
  function cancelAhead(keep) {
    clearTimeout(prepareTimer);
    prepareTimer = null;
    ahead = [];
    for (const [name, entry] of cache) {
      if (entry.pending && entry.controller && (keep ? !keep.includes(name) : entry.background)) discard(name);
    }
  }
  function expireVoices() {
    clearTimeout(expireTimer);
    for (const [name, entry] of cache) if (entry.controller && !entry.pending) discard(name);
  }
  function load(name, background = false) {
    const voice = name.startsWith('HY_') || name.startsWith('vo-');
    const hit = cache.get(name);
    if (hit) {
      // A line requested by the player owns the existing transfer from here on.
      if (!background) hit.background = false;
      cache.delete(name);
      cache.set(name, hit);
      return hit.task;
    }
    const entry = { pending: true, background, controller: voice ? new AbortController() : null };
    const { signal } = entry.controller || {};
    const timeout = background && setTimeout(() => {
      if (entry.background && cache.get(name) === entry) discard(name);
    }, 8000);
    entry.task = fetch(asset(name + '.mp3'), { signal, priority: background ? 'low' : 'auto' })
      .then((r) => {
        if (!r.ok) throw Error('missing');
        return r.arrayBuffer();
      })
      .then((bytes) => signal?.aborted ? null : ac.decodeAudioData(bytes))
      .catch(() => {
        // Cancellation may already have been followed by a new request.
        if (cache.get(name) === entry) cache.delete(name);
        return null;
      })
      .finally(() => {
        if (timeout) clearTimeout(timeout);
        entry.pending = false;
        if (voice && cache.get(name) === entry) {
          clearTimeout(expireTimer);
          expireTimer = setTimeout(expireVoices, 60000);
        }
        schedule();
      });
    cache.set(name, entry);
    if (voice) {
      const prefix = name.startsWith('HY_') ? 'HY_' : 'vo-';
      const reels = [...cache.keys()].filter((k) => k.startsWith(prefix));
      if (reels.length > (prefix === 'HY_' ? 6 : 3)) discard(reels[0]);
    }
    return entry.task;
  }
  function level() {
    if (!mix) return;
    const smooth = (g, v, t = 0.04) => g.gain.setTargetAtTime(v, ac.currentTime, t);
    smooth(mix, live && prefs.sound ? prefs.volume / 100 : 0);
    smooth(voices, prefs.speechLevel / 100);
    smooth(fx, prefs.effectsLevel / 100);
    smooth(score, (prefs.musicLevel / 100) * (current ? 0.55 : 1), current ? 0.06 : 0.38);
    if (beds.room.node) smooth(beds.room.g, current ? 0.32 : 0.48, 0.19);
    if (!prefs.sound || !prefs.volume || prefs.speechLevel === 0) {
      stopVoice();
      expireVoices();
    }
  }
  function fade(channel, t) {
    if (!channel.node) return;
    const now = ac.currentTime;
    channel.g.gain.cancelScheduledValues(now);
    channel.g.gain.setTargetAtTime(0, now, t / 5);
    channel.node.stop(now + t);
    channel.node = null;
  }
  async function bed(channel, name, output, volume) {
    if (!ac) return;
    if (name === channel.name && (channel.node || channel.pending)) return;
    const token = (channel.token = {});
    channel.name = name;
    channel.pending = !!name;
    fade(channel, channel === beds.music ? 1.25 : 0.5);
    if (!name) return;
    const file = await load(name);
    if (token !== channel.token) return;
    channel.pending = false;
    if (!file || !live) return;
    const src = ac.createBufferSource(),
      g = bus(output);
    src.buffer = file;
    src.loop = true;
    src.connect(g);
    g.gain.setTargetAtTime(channel === beds.room && current ? 0.32 : volume, ac.currentTime, 0.4);
    src.start();
    channel.node = src;
    channel.g = g;
  }
  function change(room) {
    if (!live || !ac || !prefs.sound) return;
    const quiet = [
      'breakPane',
      'after',
      'truth',
      'farewell',
      'ask',
      'hug',
      'sleep',
      'appointment',
      'quiet',
      'dawnSchool',
      'dawn',
      'morning',
      'statement',
    ].includes(s.page);
    const music = quiet
      ? null
      : page().chapter === 5
        ? 'parting'
        : page().chapter === 0 || ['tidy', 'truck', 'letter', 'date', 'postmark', 'photos', 'packing', 'plan', 'tickets'].includes(s.page)
          ? 'river'
          : 'darkroom';
    bed(beds.room, room, fx, 0.48);
    bed(beds.music, music, score, 1);
  }
  // Glass as heard through the narrow bandwidth of the old handset.
  function crack() {
    const out = ac.createGain(),
      filter = ac.createBiquadFilter(),
      t = ac.currentTime;
    filter.type = 'lowpass';
    filter.frequency.value = 3400;
    out.connect(filter).connect(fx);
    out.gain.value = 0.64;
    for (let n = 0; n < 28; n++) {
      const osc = ac.createOscillator(),
        g = ac.createGain(),
        onset = t + (n / 30) ** 2 * 0.67;
      osc.frequency.value = 780 + ((n * 1373) % 3481);
      g.gain.value = 0.0001;
      g.gain.setValueAtTime(0.0001, onset);
      g.gain.linearRampToValueAtTime(0.06 * (1 - n / 36), onset + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, onset + 0.04 + 0.08 * (n % 4));
      osc.connect(g).connect(out);
      osc.start(onset);
      osc.stop(onset + 0.32);
    }
  }

  function stopBell() {
    ringStop?.();
    ringStop = null;
  }
  async function effect(name) {
    if (!ac || !live || !prefs.sound || document.hidden || !name) return;
    if (name === 'shatter') return crack();
    if (name === 'ring' || name === 'lift' || name === 'hang') stopBell();
    const cue = telephone[name] || foley[name];
    if (!cue) return;
    const t = ac.currentTime,
      epoch = fxEpoch;
    const buffer = await load(telephone[name] ? 'receiver' : 'actions');
    if (!buffer || ac.currentTime - t > 0.5 || !live || epoch !== fxEpoch) return;
    const node = ac.createBufferSource(),
      g = bus(fx);
    node.buffer = buffer;
    const now = ac.currentTime;
    g.gain.value = name === 'line' ? 0.46 : telephone[name] ? 1 : 0.62;
    node.connect(g);
    g.gain.setTargetAtTime(0, now + cue[1] - 0.05, 0.012);
    node.start(0, ...cue);
    if (name === 'ring') ringStop = () => g.gain.setTargetAtTime(0, ac.currentTime, 0.025);
    if (name === 'lift') effect('line');
  }
  function stopVoice(keep = []) {
    cancelAhead(keep);
    serial++;
    if (!current) return;
    const last = current;
    current = null;
    last.button.classList.remove('playing');
    for (const track of last.tracks) fade(track, 0.065);
    level();
  }
  async function speak(cues, button, manual = false, next = []) {
    stopVoice([...cues.map(([name]) => name), ...next]);
    if (manual) start();
    if (!ac || !live || !prefs.sound || !prefs.volume || !prefs.speechLevel || document.hidden) {
      if (manual) notice('请在设置中打开游戏声音和对白音量。');
      return;
    }
    const seq = serial;
    // A shared reply may contain two distinct recordings. Load only available
    // parts, start them on the same clock, and cancel them as one on skip.
    const buffers = await Promise.all(cues.map(([name]) => load(name)));
    if (
      serial !== seq ||
      !live ||
      document.hidden ||
      !button.isConnected ||
      !prefs.sound ||
      !prefs.volume ||
      !prefs.speechLevel
    )
      return;
    if (manual && buffers.some((buffer) => !buffer)) notice('这句语音未能完整加载，请重试。');
    const tracks = [],
      finished = [];
    const when = ac.currentTime + 0.006;
    const parts = buffers.filter(Boolean).length;
    for (const [i, [, startTime, len, range, gain = 1]] of cues.entries()) {
      const buffer = buffers[i];
      if (!buffer) continue;
      const node = ac.createBufferSource(),
        g = bus(voices);
      node.buffer = buffer;
      if (range) {
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = range === 2 ? 3100 : 4450;
        const bass = ac.createBiquadFilter();
        bass.type = 'highpass';
        bass.frequency.value = range === 2 ? 360 : 210;
        node.connect(bass).connect(filter).connect(g);
      } else node.connect(g);
      g.gain.value = gain / parts;
      tracks.push({ node, g });
      finished.push(
        new Promise((resolve) => {
          node.onended = resolve;
        })
      );
      if (len == null) node.start(when, startTime);
      else node.start(when, startTime, len);
    }
    if (!tracks.length) return;
    current = { tracks, button };
    button.classList.add('playing');
    level();
    await Promise.all(finished);
    if (seq === serial) {
      current = null;
      button.classList.remove('playing');
      level();
    }
  }
  function selection(key, who, text) {
    if (!key) return [];
    const expected = voiceCaptions[key];
    if (expected) {
      const [speaker, caption, hint] = expected;
      const withHint = hint && s.tool && text === '这里用不上' + itemNames[s.tool] + '。' + caption;
      if (who !== speaker || (text !== caption && !withHint)) return [];
    }
    return [key, ...(voiceLayers[key] || [])].map((id) => voiceCues[id]).filter(Boolean);
  }
  function recall(key, who, text, button) {
    const cues = selection(key, who, text);
    if (!cues.length) return;
    speak(cues, button, true);
    const seq = serial;
    return () => {
      if (serial === seq) stopVoice();
    };
  }
  function dialogue(key, tag, who, text, autoplay = true) {
    const cues = selection(key, who, text);
    const next = [];
    if (autoplay && canPrepare() && key === s.page + '.' + s.at) {
      const lines = page().lines;
      for (let i = s.at + 1; i < lines.length && i <= s.at + 2; i++) {
        for (const [name] of selection(s.page + '.' + i, lines[i][0], lines[i][1])) next.push(name);
      }
    }
    if (cues.length) {
      const b = btn('', () => speak(cues, b, true), 'replay');
      b.ariaLabel = b.title = '重听这句';
      b.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path class="pulse" d="M16 9Q19 12 16 15M19 5Q25 12 19 19"/></svg>';
      tag.append(b);
      if (!s.finished && autoplay) speak(cues, b, false, next);
      else stopVoice();
    } else {
      stopVoice(next);
    }
    ahead = next;
    schedule();
  }
  function pausePreparation() {
    // Visibility and connection changes cancel speculative work only.
    if (!canPrepare()) cancelAhead();
  }
  connection?.addEventListener?.('change', pausePreparation);
  document.addEventListener('visibilitychange', () => {
    pausePreparation();
    if (ac) {
      if (document.hidden) ac.suspend().catch(() => {});
      else if (live && prefs.sound) ac.resume().catch(() => {});
    }
  });
  return {
    start,
    level,
    effect,
    change,
    dialogue,
    recall,
    stopVoice,
    stop() {
      live = false;
      fxEpoch++;
      stopBell();
      stopVoice();
      expireVoices();
      bed(beds.room, null);
      bed(beds.music, null);
      level();
    },
  };
})();
