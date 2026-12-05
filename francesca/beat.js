/*
 * Beat dembow / perreo originale, sintetizzato dal vivo con la Web Audio API.
 * Nessun file audio esterno: kick, rullante dembow, hi-hat, basso, pad e marimba
 * vengono generati nel browser. Più qualche effetto sonoro (air horn compreso).
 */
window.Beat = (() => {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, music = null, noise = null, curve = null;
  let running = false, muted = false, mode = 'chill';
  let step = 0, nextTime = 0, timer = null;

  const MODES = {
    chill:  { bpm: 92,  level: 0.6 },
    perreo: { bpm: 100, level: 0.95 },
  };

  // Progressione i–VI–III–VII (Am F C G), una battuta per accordo
  const BASS = [55.0, 43.65, 65.41, 49.0];
  const PAD = [
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 261.63, 329.63],
    [196.0, 246.94, 293.66],
  ];
  const MARIMBA = [
    [440.0, 523.25, 659.25],
    [440.0, 523.25, 698.46],
    [392.0, 523.25, 659.25],
    [392.0, 493.88, 587.33],
  ];

  function init() {
    if (ctx) return true;
    if (!AC) return false;
    // iOS 17+: suona anche con l'interruttore silenzioso attivo
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ok */ }
    ctx = new AC();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 10;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.25;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    music = ctx.createGain();
    music.gain.value = 0;
    music.connect(master);
    master.connect(comp);
    comp.connect(ctx.destination);

    const len = ctx.sampleRate;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 3);

    // sblocco audio su iOS: un buffer muto dentro il gesto dell'utente
    const s = ctx.createBufferSource();
    s.buffer = ctx.createBuffer(1, 1, 22050);
    s.connect(ctx.destination);
    s.start(0);

    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else ctx.resume();
    });
    return true;
  }

  /* ---------- strumenti ---------- */

  function env(g, t, attack, peak, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  function noiseSrc(t, dur) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.start(t, Math.random() * 0.5, dur);
    return s;
  }

  function kick(t, v = 0.9, out = music) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    env(g, t, 0.003, v, 0.36);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.42);
  }

  function snare(t, v = 0.45, out = music) {
    const n = noiseSrc(t, 0.2), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 0.7;
    env(g, t, 0.002, v, 0.13);
    n.connect(bp).connect(g).connect(out);

    const o = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(230, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.06);
    env(g2, t, 0.002, v * 0.6, 0.07);
    o.connect(g2).connect(out);
    o.start(t);
    o.stop(t + 0.12);
  }

  function hat(t, v = 0.1, open = false, out = music) {
    const n = noiseSrc(t, open ? 0.3 : 0.06), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    env(g, t, 0.001, v, open ? 0.22 : 0.035);
    n.connect(hp).connect(g).connect(out);
  }

  function crash(t, v = 0.22, out = music) {
    const n = noiseSrc(t, 1.3), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass';
    hp.frequency.value = 5000;
    env(g, t, 0.002, v, 1.1);
    n.connect(hp).connect(g).connect(out);
  }

  function timbal(t, f, v = 0.22, out = music) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    env(g, t, 0.002, v, 0.16);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.2);
  }

  function bass(t, f, dur, v = 0.33) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator();
    const g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine';
    o.frequency.value = f;
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    g2.gain.value = 0.25;
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.setValueAtTime(v, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(lp).connect(music);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  }

  function marimba(t, f, v = 0.15, out = music) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator();
    const g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    o2.type = 'sine';
    o2.frequency.value = f * 4;
    env(g, t, 0.003, v, 0.45);
    env(g2, t, 0.001, v * 0.35, 0.06);
    o.connect(g).connect(out);
    o2.connect(g2).connect(out);
    o.start(t); o2.start(t);
    o.stop(t + 0.5); o2.stop(t + 0.1);
  }

  function pad(t, freqs, dur, v = 0.03) {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.25);
    g.gain.setValueAtTime(v, t + dur - 0.2);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(lp).connect(music);
    freqs.forEach((f) => [-7, 7].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    }));
  }

  function beep(f = 660, d = 0.12, v = 0.18) {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = f;
    env(g, t, 0.003, v, d);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2500;
    o.connect(lp).connect(g).connect(master);
    o.start(t);
    o.stop(t + d + 0.05);
  }

  function horn(t, d) {
    const g = ctx.createGain(), sh = ctx.createWaveShaper();
    const hp = ctx.createBiquadFilter(), pk = ctx.createBiquadFilter();
    sh.curve = curve;
    hp.type = 'highpass';
    hp.frequency.value = 250;
    pk.type = 'peaking';
    pk.frequency.value = 1800;
    pk.gain.value = 6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    g.gain.setValueAtTime(0.16, t + d - 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    [440, 443, 554.37, 557].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 0.92, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      o.connect(sh);
      o.start(t);
      o.stop(t + d + 0.02);
    });
    sh.connect(hp).connect(pk).connect(g).connect(master);
  }

  /* ---------- sequencer ---------- */

  function playStep(s, t) {
    const bar = Math.floor(s / 16) % 4;
    const i = s % 16;
    const hard = mode === 'perreo';
    const sixteenth = 60 / MODES[mode].bpm / 4;

    if (i % 4 === 0) kick(t, hard ? 1 : 0.9);                         // cassa dritta
    if (i === 3 || i === 6 || i === 11 || i === 14) snare(t, hard ? 0.55 : 0.42); // dembow
    if (hard || i % 2 === 0) hat(t, i % 4 === 2 ? 0.13 : 0.06);
    if (bar === 3 && i === 14) hat(t, 0.09, true);

    if ([0, 3, 6, 8, 11, 14].includes(i)) {
      const len = (i === 6 || i === 14) ? 2 : 2.6;
      bass(t, BASS[bar], sixteenth * len, hard ? 0.42 : 0.33);
    }
    if (i === 0) pad(t, PAD[bar], sixteenth * 16);

    const m = MARIMBA[bar];
    const riff = bar === 3
      ? { 3: m[1], 6: m[2], 8: m[0], 10: m[1], 12: m[2], 14: m[2] * 1.335 }
      : { 3: m[1], 6: m[2], 11: m[1], 14: m[0] };
    if (riff[i]) marimba(t, riff[i], hard ? 0.17 : 0.14);

    if (hard && (i === 7 || i === 15)) timbal(t, 330);
    if (hard && bar === 3 && i >= 12) snare(t, 0.22 + (i - 12) * 0.08);
  }

  function schedule() {
    const sixteenth = 60 / MODES[mode].bpm / 4;
    while (nextTime < ctx.currentTime + 0.12) {
      playStep(step, nextTime);
      nextTime += sixteenth;
      step = (step + 1) % 64;
    }
  }

  function rampMusic(target, secs) {
    const now = ctx.currentTime;
    music.gain.cancelScheduledValues(now);
    music.gain.setValueAtTime(music.gain.value, now);
    music.gain.linearRampToValueAtTime(target, now + secs);
  }

  /* ---------- API pubblica ---------- */

  function start() {
    if (!init()) return;
    ctx.resume();
    if (running) { rampMusic(MODES[mode].level, 0.3); return; }
    running = true;
    step = 0;
    nextTime = ctx.currentTime + 0.08;
    rampMusic(MODES[mode].level, 0.6);
    clearInterval(timer);
    timer = setInterval(schedule, 25);
    schedule();
  }

  function stop(fade = 0.8) {
    if (!ctx || !running) return;
    running = false;
    clearInterval(timer);
    timer = null;
    rampMusic(0, fade);
  }

  function setMode(m) {
    if (!MODES[m]) return;
    mode = m;
    if (ctx && running) rampMusic(MODES[m].level, 0.3);
  }

  function setMuted(v) {
    muted = v;
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, now + 0.15);
  }

  const sfx = {
    correct() {
      if (!ctx) return;
      const t = ctx.currentTime + 0.01;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => marimba(t + k * 0.07, f, 0.3, master));
    },
    wrong() {
      if (!ctx) return;
      let t = ctx.currentTime + 0.02;
      [[233.08, 0.2], [220, 0.2], [207.65, 0.2], [196, 0.6]].forEach(([f, d], k) => {
        const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t);
        if (k === 3) {
          const lfo = ctx.createOscillator(), lg = ctx.createGain();
          lfo.frequency.value = 6;
          lg.gain.value = 6;
          lfo.connect(lg).connect(o.frequency);
          lfo.start(t);
          lfo.stop(t + d);
        }
        lp.type = 'lowpass';
        lp.frequency.value = 1000;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        g.gain.setValueAtTime(0.2, t + d - 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(lp).connect(g).connect(master);
        o.start(t);
        o.stop(t + d + 0.02);
        t += d + 0.03;
      });
    },
    tick() { beep(1200, 0.04, 0.12); },
    beep,
    ring() {
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.02;
      [0, 0.5].forEach((off) => {
        const t = t0 + off, g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
        g.gain.setValueAtTime(0.1, t + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        g.connect(master);
        [440, 480].forEach((f) => {
          const o = ctx.createOscillator();
          o.frequency.value = f;
          o.connect(g);
          o.start(t);
          o.stop(t + 0.42);
        });
      });
    },
    airhorn() {
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.02;
      [[0, 0.11], [0.15, 0.11], [0.3, 0.11], [0.45, 0.7]].forEach(([off, d]) => horn(t0 + off, d));
    },
    drumroll(dur = 1.6) {
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.02;
      for (let t = 0; t < dur; t += 0.05) snare(t0 + t, 0.1 + 0.35 * (t / dur), master);
      kick(t0 + dur, 1, master);
      crash(t0 + dur, 0.25, master);
    },
  };

  return {
    start,
    stop,
    setMode,
    setMuted,
    isMuted: () => muted,
    isRunning: () => running,
    sfx,
  };
})();
