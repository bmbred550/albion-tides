/**
 * All sound is made here with WebAudio: effects, sea, wind and city ambience, and a slow
 * generative melody in the Dorian mode for two plucked voices. Starts after the first gesture.
 */
export function createAudio({ bus, game }) {
  let ac = null, out, fxBus, musBus, noise, sea, wind, city, mode = 'title', nextNote = 0, bar = 0, ambT = 3;
  const cfg = () => ({ sound: 0.7, music: 0.5, mute: false, ...(game.state?.settings || {}) });
  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch { return; }
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    out = ac.createGain(); out.connect(comp); fxBus = ac.createGain(); fxBus.connect(out); musBus = ac.createGain(); musBus.connect(out);
    const len = ac.sampleRate * 3; noise = ac.createBuffer(1, len, ac.sampleRate); const d = noise.getChannelData(0); let b = 0;
    for (let i = 0; i < len; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 5 + (Math.random() * 2 - 1) * 0.18; }
    sea = bed(420, 0.6, 0.11); wind = bed(900, 2.5, 0.23); city = bed(300, 0.7, 0.31);
    setVolume(); nextNote = ac.currentTime + 1.5;
  }
  const gestures = ['pointerdown', 'keydown'];
  for (const g of gestures) addEventListener(g, unlock, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });
  function bed(freq, q, rate) {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = 0; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = rate; lg.gain.value = freq * 0.35; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    s.connect(f); f.connect(g); g.connect(fxBus); s.start(); return { g: g.gain, f: f.frequency };
  }
  function setVolume() { if (!ac) return; const c = cfg(); out.gain.setTargetAtTime(c.mute ? 0 : 1, ac.currentTime, 0.05); fxBus.gain.setTargetAtTime(c.sound ?? 0.7, ac.currentTime, 0.05); musBus.gain.setTargetAtTime((c.music ?? 0.5) * 0.55, ac.currentTime, 0.1); }
  // ---- building blocks
  const tone = (f, t, dur, vol, { type = 'sine', to, bus: b = fxBus, attack = 0.005 } = {}) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(b); o.start(t); o.stop(t + dur + 0.05); };
  const hiss = (t, dur, vol, freq, { type = 'lowpass', to, q = 0.8 } = {}) => { const s = ac.createBufferSource(); s.buffer = noise; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(fxBus); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); };
  const pluck = (f, t, vol, dur = 1.6) => { tone(f, t, dur, vol, { type: 'triangle', bus: musBus }); tone(f * 2, t, dur * 0.5, vol * 0.35, { bus: musBus }); tone(f * 3, t, dur * 0.25, vol * 0.15, { bus: musBus }); };
  const SFX = {
    cannon(t) { hiss(t, 0.7, 1.1, 900, { to: 70 }); tone(95, t, 0.5, 0.9, { to: 32 }); hiss(t + 0.12, 1.4, 0.22, 260, { to: 60 }); },
    splash(t) { hiss(t, 0.55, 0.4, 1800, { to: 350 }); hiss(t + 0.08, 0.5, 0.2, 3200, { type: 'highpass' }); },
    hit(t) { hiss(t, 0.22, 0.7, 2400, { to: 300 }); tone(170, t, 0.18, 0.5, { type: 'square', to: 60 }); hiss(t + 0.06, 0.3, 0.25, 1500, { type: 'bandpass', q: 3 }); },
    coin(t) { [2100, 2800, 2450].forEach((f, i) => { tone(f, t + i * 0.055, 0.22, 0.09); tone(f * 1.51, t + i * 0.055, 0.14, 0.04); }); },
    door(t) { tone(82, t, 0.18, 0.5, { to: 55 }); hiss(t, 0.12, 0.35, 700); SFX.creak(t + 0.05, 0.5); },
    bell(t) { [660, 1318, 1760, 2637].forEach((f, i) => tone(f, t, 1.8 - i * 0.35, 0.16 / (i + 1))); },
    creak(t, v = 1) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 750; f.Q.value = 7; o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(92, t + 0.22); o.frequency.linearRampToValueAtTime(64, t + 0.45); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48); o.connect(f); f.connect(g); g.connect(fxBus); o.start(t); o.stop(t + 0.5); },
    gull(t) { for (let i = 0; i < 3; i++) { const s = t + i * 0.24; tone(1500 - i * 90, s, 0.2, 0.045, { type: 'triangle', to: 950, attack: 0.03 }); } },
    step(t) { hiss(t, 0.07, 0.13, 500 + Math.random() * 300); },
    click(t) { hiss(t, 0.03, 0.25, 2600, { type: 'bandpass', q: 2 }); tone(900, t, 0.04, 0.06); },
    storm(t) { hiss(t, 2.6, 0.9, 260, { to: 45 }); hiss(t + 0.3, 2.2, 0.5, 130, { to: 40 }); },
    discover(t) { [587, 740, 880, 1175].forEach((f, i) => tone(f, t + i * 0.09, 0.9, 0.12, { type: 'triangle' })); },
    fanfare(t) { [[440, 0], [587, 0.14], [740, 0.28], [880, 0.42], [740, 0.62], [880, 0.76]].forEach(([f, d]) => { tone(f, t + d, 0.5, 0.09, { type: 'sawtooth', attack: 0.02 }); tone(f / 2, t + d, 0.5, 0.08, { type: 'triangle' }); }); },
    dice(t) { for (const [d, v] of [[0, 0.3], [0.13, 0.26], [0.24, 0.24], [0.4, 0.2], [0.52, 0.18], [0.68, 0.14], [0.8, 0.22]]) { tone(420 + Math.random() * 260, t + d, 0.05, v * 0.5, { type: 'triangle', to: 240 }); hiss(t + d, 0.03, v, 2600, { type: 'bandpass', q: 2 }); } },
    bell0(t) { [131, 262, 314, 392, 524, 786].forEach((f, i) => tone(f, t, 4.6 - i * 0.55, [0.3, 0.26, 0.17, 0.12, 0.1, 0.05][i])); },
    bell1(t) { [196, 392, 470, 588, 784, 1176].forEach((f, i) => tone(f, t, 3.9 - i * 0.5, [0.24, 0.24, 0.15, 0.11, 0.09, 0.04][i])); },
    bell2(t) { [294, 588, 706, 882, 1176, 1764].forEach((f, i) => tone(f, t, 3.2 - i * 0.4, [0.18, 0.22, 0.13, 0.1, 0.08, 0.04][i])); },
    bell3(t) { [349, 698, 838, 1047].forEach((f, i) => tone(f, t, 2.4 - i * 0.4, [0.17, 0.18, 0.1, 0.07][i])); },
    bell4(t) { [440, 880, 1056, 1320].forEach((f, i) => tone(f, t, 2.1 - i * 0.4, [0.16, 0.16, 0.09, 0.06][i])); },
    chain(t) { for (let i = 0; i < 17; i++) { const s = t + 0.35 + i * 0.13; hiss(s, 0.05, 0.3, 2100 + Math.random() * 900, { type: 'bandpass', q: 4 }); tone(150, s, 0.06, 0.15, { type: 'square', to: 90 }); } hiss(t + 0.3, 2.5, 0.3, 180); tone(60, t + 2.7, 0.5, 0.8, { to: 38 }); },
    flutter(t) { for (let i = 0; i < 9; i++) hiss(t + 0.5 + i * 0.07, 0.05, 0.07, 1500, { type: 'bandpass', q: 2 }); },
    latch(t) { tone(1250, t, 0.4, 0.09); tone(1870, t + 0.02, 0.3, 0.05); hiss(t, 0.06, 0.25, 1800); },
    ratchet(t) { hiss(t, 0.035, 0.4, 1700, { type: 'bandpass', q: 3 }); tone(210, t, 0.05, 0.22, { type: 'square', to: 120 }); },
    winding(t) { for (let i = 0; i < 20; i++) SFX.ratchet(t + i * 0.125); SFX.creak(t + 0.6, 0.6); SFX.creak(t + 1.6, 0.6); },
    clunk(t) { tone(98, t, 0.22, 0.6, { to: 52 }); hiss(t, 0.09, 0.5, 620); tone(410, t + 0.01, 0.12, 0.07, { type: 'square', to: 260 }); },
    clockwork(t) { SFX.clunk(t); for (let i = 0; i < 9; i++) { const s = t + 1.1 + i * 0.75; hiss(s, 0.04, 0.45, i % 2 ? 1300 : 900, { type: 'bandpass', q: 3 }); tone(i % 2 ? 140 : 105, s, 0.09, 0.35, { to: 70 }); } SFX.bell2(t + 2.6); SFX.bell1(t + 3.35); SFX.bell0(t + 4.1); },
    drip(t) { const f = 900 + Math.random() * 700; tone(f, t, 0.09, 0.07, { to: f * 1.7 }); tone(f * 0.8, t + 0.16, 0.07, 0.025, { to: f * 1.3 }); },
    page(t) { hiss(t, 0.16, 0.12, 3800, { type: 'bandpass', to: 1800 }); },
    hammer(t) { for (const d of [0, 0.19, 0.38]) { tone(320, t + d, 0.09, 0.3, { type: 'square', to: 190 }); hiss(t + d, 0.05, 0.3, 2200); } },
  };
  const last = {};
  function play(name) { if (!ac || ac.state !== 'running' || !SFX[name] || cfg().mute) return; const t = ac.currentTime; if (t - (last[name] ?? -9) < 0.045) return; last[name] = t; SFX[name](t + 0.005); }
  bus.on('sfx', (n) => play(typeof n === 'string' ? n : n?.name));
  // ---- music: eight-bar phrases over a drone of open fifths
  const D = 146.83, DOR = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19], hz = (deg) => D * 2 ** (DOR[Math.max(0, Math.min(11, deg))] / 12);
  const ROOTS = [0, 0, 6, 0, 3, 6, 4, 0]; let deg = 7;
  function music(t) {
    const beat = mode === 'city' ? 0.42 : 0.56, root = ROOTS[bar % 8], rest = bar % 16 >= 12;
    pluck(D * 2 ** (DOR[root] / 12) * (root > 4 ? 0.5 : 1), t, 0.2, 2.6); pluck(D * 2 ** ((DOR[root] + 7) / 12), t + beat, 0.09, 1.8);
    if (!rest) for (let i = 0; i < 6; i++) { if (Math.random() < [0, 0.45, 0.25, 0.1, 0.45, 0.35][i]) continue; const chord = [0, 2, 4].map((x) => root % 7 + x + (root > 3 ? 0 : 7)); deg += Math.floor(Math.random() * 5) - 2; if (i === 0) deg = chord.reduce((a, c) => (Math.abs(c - deg) < Math.abs(a - deg) ? c : a), chord[0]); deg = Math.max(4, Math.min(11, deg)); pluck(hz(deg) * 2, t + i * beat * 0.5, 0.13, 1.1); if (Math.random() < 0.12) pluck(hz(Math.min(11, deg + 1)) * 2, t + i * beat * 0.5 - 0.07, 0.05, 0.2); }
    bar++; return beat * 3;
  }
  return {
    unlock, play, setVolume,
    setMode(m) { mode = m; bar = 0; if (ac) nextNote = Math.max(nextNote, ac.currentTime + 1); },
    update(dt, info, m, paused) {
      if (!ac || ac.state !== 'running') return;
      const t = ac.currentTime, storm = /storm|gale/i.test(info?.weather || ''), w = info?.windSpeed || 0.3, S = m === 'sea', duck = paused ? 0.35 : 1;
      const below = m === 'site'; sea.g.setTargetAtTime((below ? 0.02 : S ? 0.16 + Math.min(0.12, (info?.speed || 0) * 0.004) : 0.05) * duck, t, 0.5); wind.g.setTargetAtTime((S ? 0.02 + w * 0.06 + (storm ? 0.1 : 0) : 0.012) * duck, t, 0.8); city.g.setTargetAtTime((m === 'city' ? 0.09 : m === 'title' ? 0.05 : 0) * duck, t, 0.8);
      if (!paused && (ambT -= dt) < 0) { ambT = 6 + Math.random() * 14; if (below) { ambT *= 0.35; play('drip'); } else if (S) play(storm && Math.random() < 0.5 ? 'storm' : Math.random() < 0.5 ? 'gull' : 'creak'); else play(Math.random() < 0.65 ? 'gull' : 'hammer'); }
      const c = cfg(); if (!c.mute && c.music > 0 && !info?.battle && !below) { if (nextNote < t) nextNote = t + 0.1; if (nextNote < t + 0.3) nextNote += music(nextNote) + (bar % 16 === 0 ? 4 : 0); }
      else if (info?.battle && !below && nextNote < t + 0.2) { nextNote = Math.max(nextNote, t) + 0.5; tone(bar++ % 4 ? 62 : 82, nextNote, 0.25, 0.35, { to: 40, bus: musBus }); }
    },
  };
}
