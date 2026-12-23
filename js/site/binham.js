/**
 * Under Binham Priory: the vault with the bells, the tunnel, the fiddler, and the sea-clock.
 * Positions are those of data/sites.js, in metres; x east, z south. The clock stands on a flat wall with its own frame (CLOCK): x along the wall, z out of it.
 */
import { Kit } from '../world/kit.js';
import { carve, stone, room, tunnel, dome, stairs, lumps } from './carve.js';
import { draw, moon } from './drawings.js';
import { SITES } from '../game/data/sites.js';

const IRON = '#4a4640', RUST = '#6b4a35', BRASS = '#b08a45', GILT = '#d8b25a', OAK = '#5d4630', STONE = '#9d9480', CHALK = '#cfc6ae';
const CLOCK = { x: 10.95, z: -31.4, turn: -0.52 }, TAU = Math.PI * 2;
const BELLS = [{ id: 'bell2', x: 1, r: 0.5 }, { id: 'bell1', x: 0, r: 0.27 }, { id: 'bell0', x: -1, r: 0.38 }];

export function createBinham({ THREE, art, quality }) {
  const def = SITES.binham, group = new THREE.Scene(), solid = new THREE.MeshLambertMaterial({ vertexColors: true }), junk = [solid]; group.background = new THREE.Color('#050607'); group.fog = new THREE.FogExp2('#06080a', 0.034);
  const keep = (x) => { junk.push(x); return x; }, mesh = (k, to = group, m = solid) => { const o = new THREE.Mesh(keep(k.geometry ? k.geometry() : k), m); to.add(o); return o; }, at = (x, y, z, ry = 0, to = group) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; to.add(g); return g; };
  const canvasTex = (c) => { const x = keep(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };

  // ---- the hollow
  const chalk = (f, k = 0.16) => Object.assign((x, y, z) => f(x, y, z) + (y > 0.12 ? lumps(x, y, z) * k : 0), { uv: f.uv }), cw = Math.sin(CLOCK.turn), ch = Math.cos(CLOCK.turn), hall = dome(8.76, -27.6, 5.2, 4.1, 2.6), off = (x, z) => (x - CLOCK.x) * cw + (z - CLOCK.z) * ch; // off: how far in front of the clock wall
  const skins = carve([
    { kind: 'wall', f: room(-5, 5, -6.5, 7, 2.5, 2.5) }, { kind: 'wall', f: stairs(-1.25, 1.25, 7, 13.4, 0.62, 2.7) }, { kind: 'wall', f: tunnel([0, -6], [0, -15.6], 1.12, 2) },
    { kind: 'rock', f: chalk(tunnel([-0.2, -18.2], [0.3, -18.2], 2.7, 2.1)) }, { kind: 'rock', f: chalk(tunnel([0, -18], [-9.6, -23.35], 1.35, 1.75), 0.2) }, { kind: 'rock', f: chalk(tunnel([0, -18], [8, -26.4], 1.25, 1.9)) },
    { kind: 'wall', f: Object.assign((x, y, z) => Math.max(hall(x, y, z), -off(x, z)), { uv: (p, m, n) => (n[0] * cw + n[2] * ch > 0.93 && off(m[0], m[2]) < 0.25 ? [(p[0] - CLOCK.x) * ch - (p[2] - CLOCK.z) * cw, p[1]] : hall.uv(p, m)) }) },
  ], [-12, -0.45, -34, 15, 8, 14.2], quality.level === 'low' ? 0.32 : 0.27);
  for (const [kind, g] of Object.entries(skins)) { const m = keep(stone(kind)); art?.applyTexture(m, `site-${kind}`, [0.36, 0.36]); keep(m.map); keep(m.bumpMap); mesh(g, group, m); }

  // ---- the vault: pillars, ribs, steps, an arch over each way out
  const k = new Kit();
  for (let i = 0; i < 11; i++) k.box(0, i * 0.31 - 0.2, 7.15 + i * 0.5, 2.5, 0.35 + 0.12, 0.62, i % 2 ? '#8d8573' : '#968d7a');
  const rib = (z, r = 5) => { for (const e of [-1, 1]) { k.box(e * (r - 0.14), 0, z, 0.42, 2.5, 0.5, STONE); k.box(e * (r - 0.2), 0, z, 0.6, 0.35, 0.68, '#877f6c'); k.box(e * (r - 0.2), 2.4, z, 0.62, 0.22, 0.7, CHALK); } const n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, P = (q, R, w) => [Math.cos(q) * R, 2.55 + Math.sin(q) * (R - r + 2.5), z + w]; for (const [w0, w1, R0, R1] of [[0.2, 0.2, r - 0.3, r + 0.1], [-0.2, -0.2, r + 0.1, r - 0.3]]) k.quad(P(a, R0, w0), P(b, R0, w0), P(b, R1, w1), P(a, R1, w1), STONE, i % 2 ? 0.05 : -0.05); k.quad(P(b, r - 0.3, 0.2), P(a, r - 0.3, 0.2), P(a, r - 0.3, -0.2), P(b, r - 0.3, -0.2), STONE, i % 2 ? 0.04 : -0.04); } };
  for (const z of [-6.1, -2.4, 3.2, 6.7]) rib(z);
  /** Wedges of stone round an opening of half width w: walls h high, then half a circle. s: the side it is seen from (1 south). */
  const arch = (x, z, w, h, s = 1, f = 0.32) => { for (const e of [-1, 1]) for (let i = 0; i < 5; i++) k.box(x + e * (w + f / 2), i * h / 5, z, f, h / 5 - 0.02, 0.36, i % 2 ? '#a89e88' : '#978d78'); const n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + 0.012, b = (i + 1) / n * Math.PI - 0.012, P = (q, R, d) => [x + Math.cos(q) * R, h + Math.sin(q) * R, z + d]; const c = i === 4 ? CHALK : i % 2 ? '#a89e88' : '#978d78', q = [P(a, w, 0.18 * s), P(a, w + f, 0.18 * s), P(b, w + f, 0.18 * s), P(b, w, 0.18 * s)]; if (s < 0) q.reverse(); k.quad(...q, c); const u = [P(b, w, 0.18), P(b, w, -0.18), P(a, w, -0.18), P(a, w, 0.18)]; k.quad(...u, c, -0.1); } };
  arch(0, -6.42, 1.12, 1.95); arch(0, 6.95, 1.25, 2, -1);
  k.box(0, 4.05, -5.2, 5.4, 0.26, 0.26, OAK); for (const e of [-1, 1]) k.box(e * 2.45, 2.7, -5.2, 0.2, 1.4, 0.2, OAK); // the beam the bells hang from
  const slab = at(4.93, 0, 0.6, -Math.PI / 2); { const s = new Kit(); s.box(0, 0.42, 0, 2.05, 1.66, 0.2, '#a79e88', 0.985); s.box(0, 0.26, 0.02, 2.35, 0.17, 0.32, '#8d8573'); mesh(s, slab); }
  const picture = (name, w, h, px) => { const m = keep(new THREE.MeshLambertMaterial({ map: canvasTex(draw(name, px, Math.round(px * h / w), { wall: true })), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); art?.applyTexture(m, `page-${name}`); return new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m); };
  { const p = picture('slab', 1.9, 1.5, 640); p.position.set(0, 1.25, 0.125); slab.add(p); const q = picture('painting', 3, 2.1, 900); q.position.set(-4.9, 1.75, 0.6); q.rotation.y = Math.PI / 2; group.add(q); const d = picture('prints', 1.9, 2.5, 512); d.rotation.set(-Math.PI / 2, 0, 0.98); d.position.set(-2.1, 0.02, -19.35); group.add(d); }
  for (const z of [-1.3, 2.5]) { k.box(-4.55, 0, z, 0.5, 0.5, 0.5, '#8d8573'); k.cyl(-4.55, 0.5, z, 0.07, 0.06, 0.32, '#e9dfc4', 7); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4; k.rock(i % 2 ? 3.6 + Math.cos(a) * 0.7 : -3.7 + Math.cos(a) * 0.8, 0.02, i % 2 ? 4.9 + Math.sin(a) : -4.6 + Math.sin(a) * 0.9, 0.1 + (i % 4) * 0.07, i % 3 ? '#8d8573' : '#7c7463', i, 0.7, 0); } // fallen stone
  mesh(k);
  const flames = [-1.3, 2.5].map((z) => { const m = keep(new THREE.MeshBasicMaterial({ color: '#ffd58a', fog: false })), o = new THREE.Mesh(keep(new THREE.SphereGeometry(0.05, 8, 6)), m); o.scale.set(0.8, 1.9, 0.8); o.position.set(-4.55, 0.9, z); group.add(o); return o; });
  const sky = new THREE.Mesh(keep(new THREE.PlaneGeometry(5, 5)), keep(new THREE.MeshBasicMaterial({ color: '#cfe0e6', fog: false }))); sky.position.set(0, 5.6, 13.3); sky.rotation.y = Math.PI; group.add(sky); // daylight at the head of the stairs

  // ---- bells, ropes, gate
  const bells = BELLS.map(({ id, x, r }, n) => {
    const hang = at(x, 4.05, -5.2), pts = [[0, 0], [0.34, -0.02], [0.46, -0.16], [0.5, -0.5], [0.6, -0.9], [0.78, -1.2], [1, -1.42], [0.97, -1.48], [0.72, -1.25], [0.5, -0.85], [0.4, -0.2]].map(([a, b]) => new THREE.Vector2(a * r, b * r - 0.16));
    const bronze = keep(new THREE.MeshLambertMaterial({ color: ['#8a6a38', '#9a7a42', '#92713c'][n], side: THREE.DoubleSide, emissive: '#1b1408' })); hang.add(new THREE.Mesh(keep(new THREE.LatheGeometry(pts, 20)), bronze)); const q = new Kit(); q.box(0, -0.18, 0, 0.12, 0.2, 0.12, IRON); q.cyl(0, -r * 1.62, 0, r * 0.13, r * 0.05, r * 1.2, IRON, 6); mesh(q, hang);
    const rope = at(x, 0, -4.98), w = new Kit(); w.cyl(0, 0.95, 0, 0.022, 0.022, 3.05, '#b9a57e', 5); for (let i = 0; i < 6; i++) w.cyl(0, 1.12 + i * 0.09, 0, 0.042, 0.042, 0.09, ['#a3382c', '#e9dfc4', '#34556b'][i % 3], 7); w.cyl(0, 0.88, 0, 0.05, 0.03, 0.09, '#b9a57e', 6); mesh(w, rope);
    return { id, hang, rope, swing: 0, t: 9 };
  });
  const gate = at(0, 0, -6.72); { const g = new Kit(); for (let i = -3; i <= 3; i++) { g.box(i * 0.33, 0.1, 0, 0.07, 3, 0.07, IRON); g.cyl(i * 0.33, -0.06, 0, 0.001, 0.05, 0.16, RUST, 4); } for (let j = 0; j < 7; j++) g.box(0, 0.3 + j * 0.42, 0.03, 2.35, 0.07, 0.05, j % 2 ? RUST : IRON); g.cyl(0, 3.1, 0, 0.03, 0.03, 2.4, RUST, 5); mesh(g, gate); }

  // ---- the fiddler, and what came down behind him
  { const g = at(-9.15, 0, -23.25, 0.92), q = new Kit(), coat = '#566050', dark = '#39352e';
    q.box(0, 0.02, -0.02, 0.44, 0.3, 0.42, dark); q.box(0, 0.26, -0.1, 0.46, 0.55, 0.28, coat, 0.86); q.box(0, 0.8, -0.12, 0.17, 0.1, 0.16, '#b9ab90'); q.rock(0, 0.98, -0.07, 0.14, '#b9ab90', 4, 1.1, 1);
    for (const e of [-1, 1]) { q.box(e * 0.14, 0.03, 0.42, 0.17, 0.17, 0.72, dark); q.box(e * 0.14, 0.02, 0.84, 0.14, 0.28, 0.14, '#2b2621'); q.box(e * 0.29, 0.34, 0.02, 0.12, 0.42, 0.16, coat); q.box(e * 0.24, 0.26, 0.2, 0.12, 0.12, 0.42, coat); q.rock(e * 0.2, 0.32, 0.43, 0.065, '#cbbd9e', 3 + e, 0.8, 0); }
    q.cyl(0, 1.02, 0.03, 0.27, 0.25, 0.035, '#23211d', 10); q.cyl(0, 1.05, -0.02, 0.17, 0.14, 0.19, '#2b2823', 9); mesh(q, g).name = 'fiddler';
    const f = at(0.06, 0.29, 0.5, 1.2, g), v = new Kit(); v.box(0, 0, -0.1, 0.2, 0.06, 0.18, '#8a4f22', 0.94); v.box(0, 0, 0.1, 0.17, 0.06, 0.16, '#8a4f22', 0.94); v.box(0, 0, 0.0, 0.12, 0.06, 0.1, '#7a431c'); v.box(0, 0.035, 0.36, 0.035, 0.035, 0.38, '#2b1c10'); v.box(0, 0.06, 0.05, 0.03, 0.012, 0.5, '#e6dcc0'); v.box(0.2, 0.02, 0.12, 0.014, 0.014, 0.72, '#6b4a2f'); mesh(v, f);
    const s = new Kit(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.35 + (i % 5) * 0.24; s.rock(-10.15 + Math.cos(a) * r * 0.9, (i % 4) * 0.36, -23.75 + Math.sin(a) * r, 0.24 + (i % 3) * 0.15, i % 2 ? '#a79c86' : '#8f8470', i, 0.75, 0); } for (let i = 0; i < 8; i++) s.rock(-8.6 + (i % 4) * 0.55, 0, -24.2 + (i % 3) * 0.13, 0.12 + (i % 3) * 0.06, '#8f8470', i + 40, 0.7, 0); mesh(s); }
  const keyShape = (q) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.box(Math.cos(a) * 0.075, Math.sin(a) * 0.075 - 0.02, 0, 0.05, 0.05, 0.035, '#77716a'); } q.box(0.24, -0.02, 0, 0.32, 0.04, 0.035, '#77716a'); q.box(0.36, -0.12, 0, 0.09, 0.11, 0.03, '#77716a'); };
  const key = at(-8.72, 0.34, -22.86, 0.5); { const q = new Kit(); keyShape(q); const m = mesh(q, key); m.rotation.x = -1.2; }

  // ---- the clock
  const clock = at(CLOCK.x, 0, CLOCK.z, CLOCK.turn), plate = (r, c) => new THREE.Mesh(keep(new THREE.CircleGeometry(r, 48)), keep(new THREE.MeshLambertMaterial({ map: canvasTex(c) })));
  const wheel = (x, y, z, r, teeth, color, spokes = 5, deep = 0.09) => { const o = at(x, y, z, 0, clock), q = new Kit(), td = Math.min(0.1, TAU * r / teeth * 0.55), ri = r * 0.8, P = (a, R, d) => [Math.cos(a) * R, Math.sin(a) * R, d];
    for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU, s = TAU / teeth, R = r + td; for (const [a0, a1, b0, b1, R0, R1] of [[a, a + s * 0.5, a, a + s * 0.5, r, r], [a + s * 0.5, a + s, a + s * 0.62, a + s * 0.88, r, R]]) { q.quad(P(a0, ri, deep), P(b0, R1, deep), P(b1, R1, deep), P(a1, ri, deep), color); q.quad(P(b0, R1, deep), P(b0, R1, 0), P(b1, R1, 0), P(b1, R1, deep), color, -0.18); if (R1 > R0) { q.quad(P(a0, R0, deep), P(a0, R0, 0), P(b0, R1, 0), P(b0, R1, deep), color, -0.12); q.quad(P(b1, R1, deep), P(b1, R1, 0), P(a1, R0, 0), P(a1, R0, deep), color, -0.12); } } q.quad(P(a + s, ri, deep), P(a + s, ri, 0), P(a, ri, 0), P(a, ri, deep), color, -0.2); }
    for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU, w = 0.05 / r * 0.9; q.quad(P(a - w * 2.4, r * 0.14, deep), P(a - w, ri, deep), P(a + w, ri, deep), P(a + w * 2.4, r * 0.14, deep), color, 0.04); } q.cyl(0, 0, 0, 0, 0, 0, color); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; q.tri([0, 0, deep + 0.05], P(a, r * 0.2, deep + 0.04), P(b, r * 0.2, deep + 0.04), IRON); } mesh(q, o); return o; };
  const gears = [[-0.62, 2.62, 0.06, 0.42, 22, IRON, 1], [0.13, 2.2, 0.08, 0.4, 21, BRASS, -1.05], [0.72, 2.75, 0.06, 0.52, 27, IRON, 0.8], [0.02, 3.1, 0.03, 0.3, 16, RUST, -1.4], [-0.62, 1.72, 0.05, 0.26, 14, BRASS, 1.6], [0.72, 1.86, 0.05, 0.3, 16, RUST, 1.4]].map(([x, y, z, r, n, c, v]) => { const o = wheel(x, y, z, r, n, c, r > 0.35 ? 5 : 4); return { o, v }; });
  { const q = new Kit(); for (const [x, w] of [[-2.52, 0.24], [2.52, 0.24]]) q.box(x, 0, 0.12, w, 4.6, 0.3, OAK); q.box(0, 0, 0.12, 5.2, 0.3, 0.34, OAK); q.box(0, 4.55, 0.12, 0.01, 0.01, 0.01, OAK); for (const x of [-0.98, 0.98]) q.box(x, 0.3, 0.06, 0.1, 3.1, 0.14, IRON); q.box(0, 3.35, 0.05, 2.4, 0.1, 0.12, IRON); q.box(0, 0.72, 0.07, 1.86, 0.9, 0.1, '#6f675a'); for (let i = 0; i < 6; i++) q.rock(-0.8 + (i % 3) * 0.8, i < 3 ? 0.8 : 1.54, 0.17, 0.035, IRON, i, 1, 0); q.quad([-0.56, 1.1, 0.176], [-0.34, 1.1, 0.176], [-0.34, 1.32, 0.176], [-0.56, 1.32, 0.176], '#0b0a09'); mesh(q, clock); }
  // the great dial: the stars, and one gold hand
  const dial = (paint) => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; paint(g); return c; };
  const ring = (g, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  const round = (g, words, r, size, from = 0) => { g.font = `${size}px "IM Fell English SC", Georgia, serif`; const s = [...words]; s.forEach((q, i) => { g.save(); g.rotate(from + i / s.length * TAU); g.fillText(q, 0, -r); g.restore(); }); };
  const stars = at(0, 4.28, 0.1, 0, clock); { const c = dial((g) => { g.fillStyle = '#1d3448'; g.fillRect(-256, -256, 512, 512); ring(g, 246, 18, '#b08a45'); ring(g, 176, 4, '#d8b25a'); g.fillStyle = '#e9d59a'; round(g, 'ARIES TAURVS GEMINI CANCER LEO VIRGO LIBRA SCORPIO ', 208, 34); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60) * 160; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, i % 7 ? 2.4 : 5, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(233,213,154,.5)'; g.lineWidth = 2; for (const r of [60, 112]) { g.beginPath(); g.ellipse(18, -14, r, r * 0.86, 0.4, 0, TAU); g.stroke(); } }); stars.add(plate(0.98, c)); const h1 = at(0, 0, 0.05, 0, stars), q = new Kit(); q.quad([-0.03, -0.25, 0], [0.03, -0.25, 0], [0.012, 0.72, 0], [-0.012, 0.72, 0], GILT); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU; q.tri([0, 0.62, 0.01], [Math.cos(a) * 0.1, 0.62 + Math.sin(a) * 0.1, 0.01], [Math.cos(b) * 0.1, 0.62 + Math.sin(b) * 0.1, 0.01], GILT); } mesh(q, h1); stars.userData.hand = h1; }
  // the wheel of the moon: the wheel turns under a fixed pointer
  const moonWheel = at(-1.61, 2.25, 0.14, 0, clock); { const w = wheel(0, 0, 0, 0.84, 30, BRASS, 0, 0.08); w.removeFromParent(); moonWheel.add(w); const p = plate(0.72, dial((g) => { g.fillStyle = '#d9caa4'; g.fillRect(-256, -256, 512, 512); ring(g, 250, 12, '#6b4a2f'); ring(g, 118, 5, '#6b4a2f'); g.fillStyle = '#2a2118'; for (let i = 0; i < 30; i++) { g.save(); g.rotate(i * 12 * Math.PI / 180); g.fillRect(-2, -246, 4, i % 5 ? 16 : 28); g.font = `${i % 5 ? 30 : 44}px "IM Fell English", Georgia, serif`; g.fillText(i, 0, i % 5 ? -208 : -196); g.restore(); } })); p.position.z = 0.09; moonWheel.add(p); }
  const phase = document.createElement('canvas'); phase.width = phase.height = 128; const phaseTex = canvasTex(phase), ball = new THREE.Mesh(keep(new THREE.CircleGeometry(0.27, 32)), keep(new THREE.MeshBasicMaterial({ map: phaseTex }))); ball.position.set(-1.61, 2.25, 0.26); clock.add(ball); let shown = -1;
  const paintMoon = (v) => { if (v === shown) return; shown = v; const g = phase.getContext('2d'); g.fillStyle = '#151d24'; g.fillRect(0, 0, 128, 128); moon(g, 64, 64, 56, v, '#1c2730', '#e8e4d2'); phaseTex.needsUpdate = true; };
  // the wheel of the sea: the fish swims round a fixed face
  const seaWheel = at(1.61, 2.25, 0.14, 0, clock); { const w = wheel(0, 0, 0, 0.84, 36, IRON, 0, 0.08); w.removeFromParent(); seaWheel.add(w); const p = plate(0.76, dial((g) => { g.fillStyle = '#2f5a68'; g.fillRect(-256, -256, 512, 512); g.strokeStyle = 'rgba(214,232,228,.35)'; g.lineWidth = 4; for (let j = -6; j < 7; j++) { g.beginPath(); for (let x = -256; x < 257; x += 16) g.lineTo(x, j * 38 + Math.sin(x / 22 + j) * 8); g.stroke(); } g.fillStyle = '#d9caa4'; g.beginPath(); g.arc(0, 0, 252, 0, TAU); g.arc(0, 0, 146, 0, TAU, true); g.fill(); ring(g, 250, 8, '#6b4a2f'); ring(g, 146, 5, '#6b4a2f'); g.fillStyle = '#2a2118'; g.font = '46px "IM Fell English", Georgia, serif'; for (let i = 1; i < 13; i++) { const a = i * TAU / 12; g.fillText(i, Math.sin(a) * 176, -Math.cos(a) * 176 + 3); } g.fillStyle = '#8b3a22'; round(g, 'FLOD AT LONDON BRIGGE • ', 226, 27, -0.9); })); p.position.z = 0.09; seaWheel.add(p); }
  const fish = at(0, 0, 0.13, 0, seaWheel); { const q = new Kit(); q.quad([-0.022, -0.2, 0], [0.022, -0.2, 0], [0.022, 0.1, 0], [-0.022, 0.1, 0], GILT); q.quad([0, 0.52, 0], [-0.07, 0.3, 0.012], [0, 0.1, 0], [0.07, 0.3, 0.012], GILT); q.tri([0, -0.12, 0], [-0.085, -0.27, 0], [0.085, -0.27, 0], GILT); mesh(q, fish); }
  { const q = new Kit(); q.tri([-1.7, 3.2, 0.3], [-1.61, 2.9, 0.3], [-1.52, 3.2, 0.3], '#a3382c'); q.box(-1.61, 3.18, 0.27, 0.2, 0.1, 0.06, IRON); mesh(q, clock); }
  const lever = at(0.5, 1, 0.2, 0, clock); { const q = new Kit(); q.box(0, -0.1, 0, 0.09, 0.95, 0.07, IRON); q.cyl(0, 0.82, 0, 0.055, 0.055, 0.26, OAK, 8); q.cyl(0, -0.12, 0, 0.12, 0.12, 0.24, RUST, 10); mesh(q, lever); }
  const plug = at(-0.45, 1.21, 0.5, Math.PI / 2, clock); { const q = new Kit(); keyShape(q); mesh(q, plug); }
  const weight = at(-3.1, 0, 1.7, 0, clock); { const q = new Kit(); q.cyl(0, 0, 0, 0.23, 0.2, 0.75, '#7f7666', 10); q.cyl(0, 0.75, 0, 0.03, 0.03, 4.8, '#b9a57e', 5); mesh(q, weight); }

  // ---- light
  const mote = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return keep(new THREE.CanvasTexture(c)); };
  const lamp = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); group.add(l); return l; };
  group.add(new THREE.HemisphereLight('#8fa3b5', '#3a3026', 0.7)); const lantern = lamp('#ffbf78', 13, 18, 0, 0, 0), day = lamp('#cfe2ee', 26, 13, 0, 3.6, 8.6), candle = lamp('#ffb765', 8, 9, -3.9, 1.3, 0.6), high = lamp('#ffdf9e', 0, 14, 9.6, 5.2, -28.6);
  const N = quality.level === 'low' ? 90 : 200, dust = new THREE.Points(keep(new THREE.BufferGeometry()), keep(new THREE.PointsMaterial({ color: '#ffe2b0', size: 0.02, map: mote(), transparent: true, opacity: 0.5, depthWrite: false }))); dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, (_, i) => (i % 3 === 1 ? Math.random() * 2.6 : (Math.random() - 0.5) * 7)), 3)); dust.frustumCulled = false; group.add(dust);

  // ---- how it stands, and how it moves
  const now = { gate: 0, moon: 0, tide: 0, weight: 0, lever: 0, run: 0, light: 0 }, want = { ...now }; let spin = 0, jolt = 0, turning = 0, late = 0;
  const near = (a, b, s) => a + Math.max(-s, Math.min(s, b - a));
  return {
    group, exposure: 1.25,
    /** Ways that are shut have their spot on the gate. */
    shutAt: { tunnel: [0, 2.45, -6.6] }, via: { 'gateway>tunnel': [0.62, 0], 'tunnel>gateway': [0.62, 0] },
    /** Puts everything where the state of the quest says. at once: when one comes in. */
    sync(v, once) {
      if (!v) return; const nearest = (from, to, all) => from + (to - from) - all * Math.round((to - from) / all);
      want.gate = v.open.tunnel ? 2.62 : 0; want.moon = nearest(want.moon, v.dial.moon, 30); want.tide = nearest(want.tide, v.dial.tide, 12); want.weight = v.got.wind ? 3 : 0.32; key.visible = !v.got.key; plug.visible = !!v.got.wind; paintMoon(v.dial.moon);
      if (v.finished) { want.lever = -1; want.run = 1; want.light = 1; } if (once) { Object.assign(now, want); if (now.run) spin = 1; }
    },
    on(e) {
      if (e.what === 'ring') { const b = bells.find((x) => x.id === e.id); b.t = 0; b.swing = 1; } if (e.what === 'wind') turning = 2.6;
      if (e.what === 'clunk') { jolt = 1; if (e.id === 'lever') { now.lever = -1; } } if (e.what === 'run') late = 0.9;
    },
    update(dt, t, camera, pos) {
      const f = 0.9 + Math.sin(t * 11) * 0.03 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 23) * 0.02; lantern.intensity = 13 * f; lantern.position.set(pos.x + 0.35, pos.y + 0.25, pos.z); candle.intensity = 8 * (0.85 + Math.sin(t * 9 + 1) * 0.08 + Math.sin(t * 17) * 0.05); flames.forEach((o, i) => { o.scale.y = 1.8 + Math.sin(t * 13 + i * 2) * 0.35; });
      for (const b of bells) { b.t += dt; b.swing = Math.max(0, b.swing - dt * 0.42); b.hang.rotation.z = Math.sin(b.t * 5.2) * 0.42 * b.swing; b.rope.position.y = -Math.max(0, Math.sin(Math.min(Math.PI, b.t * 6))) * 0.34 + Math.sin(b.t * 5.2) * 0.05 * b.swing; }
      now.gate = near(now.gate, want.gate, dt * 0.95); gate.position.y = now.gate + (now.gate !== want.gate ? Math.sin(t * 40) * 0.008 : 0);
      now.moon += (want.moon - now.moon) * Math.min(1, dt * 9); now.tide += (want.tide - now.tide) * Math.min(1, dt * 9); now.weight = near(now.weight, want.weight, dt * 1.1); weight.position.y = now.weight; late = Math.max(0, late - dt);
      now.lever += (want.lever - now.lever) * Math.min(1, dt * 5); lever.rotation.z = 0.5 + now.lever * 1.05; if (turning > 0) { turning -= dt; plug.rotation.x = turning * 9; }
      if (!late) { now.run = near(now.run, want.run, dt * 0.4); now.light = near(now.light, want.light, dt * 0.3); } const speed = now.run * 0.7 + (turning > 0 ? 0.6 : 0); spin += speed * dt; jolt = Math.max(0, jolt - dt * 2.2); const kick = Math.sin(jolt * 30) * jolt * 0.05;
      for (const g of gears) g.o.rotation.z = (spin + kick) * g.v; stars.userData.hand.rotation.z = -spin * 0.35; moonWheel.rotation.z = now.moon * TAU / 30 + (now.run ? spin * 0.12 : 0) + kick; fish.rotation.z = -now.tide * TAU / 12 - (now.run ? spin * 0.5 : 0) - kick;
      high.intensity = 6 + now.light * 34; dust.position.set(Math.round(pos.x), 0, Math.round(pos.z)); dust.rotation.y = t * 0.02;
    },
    dispose() { for (const x of junk) x.dispose?.(); },
  };
}
