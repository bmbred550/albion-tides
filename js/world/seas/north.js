/** The Northern Seas as they look from the ship: the towns, and the shapes of the finds. index.js explains the keys. */
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { townView } from '../harbour.js';
import { groundHeight } from '../land.js';
import { shoreDist, seaward } from '../coast.js';
import { waveHeight } from '../water.js';
import { rng } from '../noise.js';

const GREY = '#9a968c', DARK = '#6f6c66', SLATE = '#5a636c';
const TOWNS = {
  edinburgh: townView({ seed: 1583, houses: 105, walls: ['#a8a294', '#b8b0a0', '#979184', '#c4b9a4', '#8c867a'], roofs: [SLATE, '#4f5963', '#8a5a48', '#6b7078'], shape: 'steps', size: [2.5, 4.4, 5], stone: '#7d7a72', churches: [[16, 40, '#a39c8c', SLATE, false, 1.15], [-34, 26, '#b0a898', SLATE, true, 0.8]], boats: [[-26, 5], [-19, 6, 1.1, 0], [22, 5, 1.6], [30, 6, 1.1, 0], [38, 5, 1.5]],
    extras(k, { at, take, ground }) { // the rock with the castle on it, and the hill like a lion
      const p = at(-14, 62), y = ground(p.x, p.z); k.at(p.x, y - 4, p.z, 0.3); k.rock(0, 5, 0, 17, '#5f5b54', 31, 0.95, 2, '#6f7f4c'); k.at(p.x, y + 13.5, p.z, 0.3, 0.8); k.box(0, -3, 0, 14, 7, 9, GREY, 0.97); k.battlement(0, 4, 0, 14, 9, GREY, 6); k.box(-3.4, 4, -0.6, 5, 5, 5, '#a8a294'); k.roof(-3.4, 9, -0.6, 5, 2.4, 5, SLATE, GREY); k.cyl(5, -3, 3, 2.6, 2.4, 9, DARK, 10); k.battlement(5, 6, 3, 3.8, 3.8, DARK, 3); take(p.x, p.z, 19);
      const q = at(46, 66), g = ground(q.x, q.z); k.at(q.x, g - 6, q.z, 0.4); k.rock(0, 2, 0, 24, '#6f7f4c', 12, 0.7, 2, '#7f9150'); k.rock(12, 1, 4, 14, '#6a7a48', 5, 0.7, 2, '#7f9150'); take(q.x, q.z, 25); } }),
  aberdeen: townView({ seed: 1495, houses: 70, walls: ['#d8d4c8', '#c4c2ba', '#cdbfa8', '#b0b0aa', '#cfb49c'], roofs: ['#a8915c', '#98824f', SLATE, '#6b7078'], shape: 'steps', size: [3, 5.2, 3], stone: '#8b8a84', churches: [[-6, 28, '#a9a69d', '#7f8a92', true, 1.3], [40, 40, '#b8ac94', SLATE, true, 0.8]] }),
  bergen: townView({ seed: 1360, houses: 95, walls: ['#a8483a', '#c79a4a', '#8a5a3c', '#e0d6bc', '#6b4a34', '#b5603c'], roofs: ['#5f6a4a', '#6b5a48', '#7a6a50', '#8a4a38'], shape: 'gable', size: [2.4, 5.4, 3.8], high: 26, quay: 'wood', churches: [[28, 24, '#a7a093', SLATE, true, 0.9], [-30, 22, '#cfc6b2', SLATE, false, 0.8]], castle: [44, 14, '#a39c8f', 0.6] }),
  hamburg: townView({ seed: 1558, houses: 120, walls: ['#a5563f', '#8f4a3a', '#b8684a', '#c98a66', '#7d443a'], roofs: ['#a84f38', '#8c4636', '#b5603f', '#6b5a54'], shape: 'steps', size: [2.4, 4.6, 5], churches: [[-30, 22, '#96503c', '#6fa39a', true, 1], [-8, 34, '#a05a44', '#6fa39a', true, 1.25], [14, 24, '#96503c', '#6fa39a', true, 0.95], [34, 32, '#a05a44', '#6fa39a', true, 1.1], [52, 20, '#8f4a3a', '#6fa39a', true, 0.85]], cranes: [-16, 4, 22] }),
};
export { TOWNS };

/** [min, max] distance from the shore, how near a hull may come, and the shapes: see ../sights.js. The front (+z) looks out to sea. */
const RULE = { pillarcave: [16, 900], redchurch: [-26, -15], twoseas: [14, 900], redrock: [16, 900], pulpit: [4, 9], pillarstones: [-24, -15], birdstacks: [18, 900], stonering: [-28, -18], broch: [-15, -8], icecap: [-46, -30], ambercoast: [-7, -3], stave: [-20, -12], mudtown: [12, 900], farochurch: [-16, -9] };
const HIT = { pulpit: 7, pillarcave: 15, redrock: 17, birdstacks: 13, mudtown: 9, twoseas: 7 };
const BASALT = ['#6b6762', '#7a756e', '#5f5c57', '#857f6c'], TURF = '#6d8436', RED = '#b8705a', OCHRE = '#d6b083', TAR = '#3b2d24', LEWIS = ['#a9a69c', '#97948a', '#b5b1a5'];

/** Sets the frame at x, z of the model, on the ground there. Call with nothing to go back. */
const on = (k, x, z, ry = 0, s = 1, sink = 0) => { if (x == null) return k.at(k.ox, k.oy, k.oz, k.face); const c = Math.cos(k.face), q = Math.sin(k.face), X = k.ox + c * x + q * z, Z = k.oz - q * x + c * z; return k.at(X, (shoreDist(X, Z) > 0 ? 0 : groundHeight(X, Z)) - sink, Z, k.face + ry, s); };
/** A flat stone that stands on end, a little rough and a little out of true. */
const menhir = (k, h, w, r, c) => { const a = (r() - 0.5) * 0.3, b = (r() - 0.5) * 0.24, t = 0.55 + r() * 0.3, d = w * 0.36, P = (e, f, y) => (y ? [e * w / 2 * t + a, h * (e > 0 ? 1 : 0.86 + r() * 0.1), f * d / 2 + b] : [e * w / 2, -1.2, f * d / 2]), A = P(-1, 1, 0), B = P(1, 1, 0), C = P(1, -1, 0), D = P(-1, -1, 0), E = P(-1, 1, 1), F = P(1, 1, 1), G = [F[0], F[1], F[2] - d], H = [E[0], E[1], E[2] - d]; k.quad(A, B, F, E, c); k.quad(C, D, H, G, c); k.quad(B, C, G, F, c, -0.1); k.quad(D, A, E, H, c, -0.1); k.quad(E, F, G, H, c, 0.08); };

const BUILD = {
  pillarcave(k, r) { // an island on six-sided pillars, with a church's door in it
    const top = (x, z) => 9.6 + Math.sin(x * 0.4) * 0.7 - Math.abs(x) * 0.12 + z * 0.02, gap = (x, z) => Math.abs(x + 1) < 1.9 && z > -9;
    for (let i = -11; i <= 11; i++) for (let j = -7; j <= 7; j++) { const x = i * 1.2 + (j & 1) * 0.6, z = j * 1.05; if ((x / 14) ** 2 + (z / 8) ** 2 > 1 || gap(x, z)) continue; const front = z > 0 && !gap(x + 1.2, z + 1.2) && ((x / 14) ** 2 + ((z + 2) / 8) ** 2 > 1); const h = top(x, z) + 2 - (front ? r() * 1.2 : 0), deep = (x / 14) ** 2 + (z / 8) ** 2 < 0.8; k.cyl(x, -2, z, 0.71, 0.71, h, BASALT[r() * 4 | 0], 6); if (deep) k.cyl(x, h - 2, z, 0.72, 0.6, 0.5 + r() * 0.7, r() < 0.4 ? '#7d9440' : TURF, 6); }
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = 0.92 + r() * 0.24, x = Math.cos(a) * 14 * q, z = Math.sin(a) * 8.4 * q; if (!gap(x, z)) k.cyl(x, -2, z, 0.66, 0.66, 2.3 + r() * 1.8, BASALT[r() * 4 | 0], 6); }
    k.box(-1, 7.6, -0.6, 5, 2.4, 13, '#3d3a37'); k.box(-1, -1, -7.4, 4.2, 9, 0.6, '#15171a'); for (let i = -2; i <= 2; i++) for (let j = -6; j <= 4; j++) k.cyl(-1 + i * 1.2 + (j & 1) * 0.6, 9.8, j * 1.05, 0.71, 0.6, 0.9 + r() * 0.5, TURF, 6);
  },
  redchurch(k) { // a cathedral in red and yellow bands, and a few grey houses at its feet
    const w = (x, y, z, a, h, d) => { const n = Math.max(1, Math.round(h / 2.4)); for (let i = 0; i < n; i++) k.box(x, y + i * h / n, z, a, h / n, d, i % 3 === 1 ? OCHRE : RED); };
    w(0, -2, -4, 26, 12, 6.4); k.roof(0, 10, -4, 26, 4.2, 6.4, SLATE, RED); w(0, -2, -4, 27, 7.4, 11); for (const e of [-1, 1]) k.roof(0, 5.2, -4 + e * 4.2, 27, 1.7, 2.8, SLATE, RED); w(1, -2, -4, 6.2, 12, 16); k.at(k.ox, k.oy, k.oz, k.face); 
    w(1, 10, -4, 6.4, 7.6, 6.4); k.box(1, 17.6, -4, 7, 0.6, 7, OCHRE); k.spire(1, 18.2, -4, 4.6, 8.5, SLATE, 4); for (const x of [-0.6, 2.6]) k.window(x, 12, -0.78, 1, 3.4); for (let i = 0; i < 9; i++) if (Math.abs(i * 2.9 - 10.6) > 2.5) { k.window(-10.6 + i * 2.9, 1.2, 1.54, 0.8, 2); k.window(-10.6 + i * 2.9, 7, -0.78, 0.7, 1.7); } k.box(1, 0, 4.02, 2, 3.4, 0.12, '#4a2a20'); k.window(1, 5, 4.02, 2, 2.6);
    [[-15, 7, 0.2], [-10, 9, -0.1], [-4.5, 9.6, 0.1], [6, 9.4, 0], [11.5, 8.4, 0.2], [17, 6, -0.3], [20, 0, 1.4], [-19, 1, 1.5]].forEach(([x, z, a], i) => { on(k, x, z, a, 1); k.box(0, -2, 0, 4, 4.6, 3, LEWIS[i % 3]); k.roof(0, 2.6, 0, 4, 1.7, 3, '#6f6a5f', LEWIS[i % 3]); k.window(-0.9, 0.8, 1.52, 0.5, 0.7); k.window(0.9, 0.8, 1.52, 0.5, 0.7); }); on(k);
  },
  redrock(k, r) { // a red wall with stripes and a green lid, a stack beside it, and a white cliff
    const N = 40, rim = (i) => { const a = (i % N) / N * 6.2832, q = 1 + 0.1 * Math.sin(a * 5) + 0.07 * Math.sin(a * 11 + 2); return [Math.cos(a) * 15 * q, Math.sin(a) * 7.6 * q]; }, H = 12.5;
    for (let i = 0; i < N; i++) { const p = rim(i), q = rim(i + 1), n = 11; for (let j = 0; j < n; j++) { const y0 = j ? j / n * H : -3, y1 = (j + 1) / n * H, s0 = 1.06 - j / n * 0.08, s1 = 1.06 - (j + 1) / n * 0.08; k.quad([q[0] * s0, y0, q[1] * s0], [p[0] * s0, y0, p[1] * s0], [p[0] * s1, y1, p[1] * s1], [q[0] * s1, y1, q[1] * s1], j === 4 || j === 8 ? '#d3a48c' : ['#a5523e', '#96452f', '#b0604a'][j % 3], (r() - 0.5) * 0.22); } k.tri([q[0] * 0.98, H, q[1] * 0.98], [p[0] * 0.98, H, p[1] * 0.98], [0, H + 0.7, 0], '#7f9a3e'); }
    for (let i = 0; i < 5; i++) k.box(-18.5, -2 + i * 2.6, 1, 2.6 - i * 0.12, 2.6, 2.6 - i * 0.12, i === 2 ? '#d3a48c' : i % 2 ? '#a5523e' : '#96452f', 0.98); k.box(-18.5, 11, 1, 2.1, 0.4, 2.1, '#7f9a3e');
    k.rock(21, 0, 2, 4.6, '#ece7da', 7, 1.35, 2); k.rock(24.500, 0, 0, 3, '#e4dfd2', 9, 1, 1); k.rock(18, 0, 5.5, 3, '#ddd2ae', 5, 0.25, 1); for (let i = 0; i < 6; i++) { const x = -5 + i * 2.2; k.box(x, H + 0.3, -1 + (i % 2) * 2, 1.4, 1.1, 1.1, '#efe6d2'); k.roof(x, H + 1.4, -1 + (i % 2) * 2, 1.4, 0.8, 1.1, '#8b7443', '#efe6d2'); }
  },
  pulpit(k, r) { // two thousand feet of cliff with a square step at the top
    const G = ['#8f8d88', '#7e7c78', '#9b9892', '#73716d'], P = (x, y, z) => [x, y, z]; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const x0 = -27 + i * 6, y0 = -6 + j * 9, z = (n, m) => -7 - Math.abs(-27 + n * 6) * 0.12 + Math.sin(n * 2.3 + m * 1.1) * 1.2 - m * 0.5, c = G[(i * 3 + j) % 4]; k.quad(P(x0, y0, z(i, j)), P(x0 + 6, y0, z(i + 1, j)), P(x0 + 6, y0 + 9, z(i + 1, j + 1)), P(x0, y0 + 9, z(i, j + 1)), c, (r() - 0.5) * 0.12); }
    k.box(0, -6, -31, 52, 61, 30, '#7a7872', 0.86); for (let i = 0; i < 8; i++) k.rock(-25 + i * 7.1, 54 + (i * 5 % 3), -14 - (i % 3), 5, G[i % 4], i + 60, 0.5, 1, '#8a9a5c'); k.box(-2, 0, -4.2, 12.5, 52, 11.5, '#a19e97', 1); k.box(-2, 52, -4.2, 12.6, 0.5, 11.6, '#b7b3aa'); for (let i = 0; i < 7; i++) k.box(-7.6 + i * 1.9, 3 + (i * 7 % 11), 1.62, 0.16, 40 - (i * 5 % 13), 0.1, '#6f6d68'); k.box(5.1, 6, -4, 0.5, 45, 9, '#5f5d59');
    k.at(k.ox + Math.sin(k.face) * 0.6, k.oy + 52.5, k.oz + Math.cos(k.face) * 0.6, k.face, 1.7); k.box(0, 0, 0, 0.4, 1, 0.3, '#8b3a22'); k.box(0, 1, 0, 0.3, 0.32, 0.3, '#d9a27a'); k.quad([0.2, 0.9, 0.1], [0.34, 0.86, 0.1], [0.72, 1.6, 0.1], [0.6, 1.66, 0.1], '#8b3a22'); on(k); for (let i = 0; i < 16; i++) k.rock(-20 + r() * 40, 0, 0.5 + r() * 3, 0.8 + r() * 1.6, G[i % 4], i, 0.7, 0);
  },
  pillarstones(k, r) { // one great stone, thirteen round it, and an avenue coming down to the loch
    on(k, 0, -4); menhir(k, 7.6, 1.7, r, LEWIS[0]); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; on(k, Math.sin(a) * 6.2, -4 + Math.cos(a) * 6.2, a + Math.PI / 2, 1); menhir(k, 4.8 + r() * 1.5, 1.35, r, LEWIS[i % 3]); }
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { on(k, e * 2.6, 4.6 + i * 2.7, Math.PI / 2 + (r() - 0.5) * 0.3); menhir(k, 2.8 + r() * 1.6, 1.2, r, LEWIS[(i + e + 3) % 3]); } for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { on(k, e * (9 + i * 2.8), -4, 0.1 * e); menhir(k, 2.9 + r() * 1.4, 1.2, r, LEWIS[i % 3]); } on(k);
  },
  stonering(k, r) { // a wide ring of blades, some of them gone, on a rise
    for (let i = 0; i < 30; i++) { if ([3, 4, 11, 17, 18, 24].includes(i)) continue; const a = i / 30 * 6.283; on(k, Math.sin(a) * 16, -6 + Math.cos(a) * 12, a, 1); menhir(k, 3.4 + r() * 2.8, 1.8, r, ['#a89c86', '#97907f', '#b3a78f'][i % 3]); }
    for (const [x, z, h] of [[21, 1, 7], [23.500, 3, 6.2], [25, 0, 6.6]]) { on(k, x, z, 0.4); menhir(k, h, 2.1, r, '#a0998a'); } for (let i = 0; i < 8; i++) { on(k, -9 + r() * 18, -12 + r() * 10); k.rock(0, 0.35, 0, 0.42, '#ece7d8', i, 0.8, 0); } on(k);
  },
  broch(k, r) { // round, blind, and shaped like a churn
    const n = 15, R = (t) => 5.6 - 1.7 * Math.sin(Math.min(1, t * 1.15) * 1.5) + (t > 0.8 ? (t - 0.8) * 1.2 : 0); k.cyl(0, -2, 0, 5.8, 5.7, 2, DARK, 22); for (let i = 0; i < n; i++) k.cyl(0, i * 0.9, 0, R(i / n) + 0.05, R((i + 1) / n), 0.9, i % 2 ? '#8b877d' : '#7c786f', 22, false);
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; k.box(Math.cos(a) * 3.8, n * 0.9 - 0.4, Math.sin(a) * 3.8, 1.1, 0.4 + r() * 0.8, 0.9, '#8b877d'); } k.cyl(0, n * 0.9 - 1.4, 0, 3.4, 3.4, 0.1, '#26231f', 18); k.box(0, 0, 5.4, 1, 1.7, 0.8, '#1c1916'); k.box(0, 1.7, 5.4, 1.9, 0.4, 0.9, '#97938a');
    for (let i = 0; i < 26; i++) { const a = 0.35 + i / 26 * 5.6; on(k, Math.sin(a) * 10, Math.cos(a) * 9); k.rock(0, 0.3, 0, 0.8 + r() * 0.4, LEWIS[i % 3], i, 0.6, 0); } for (let i = 0; i < 5; i++) { on(k, -9 + i * 4.4, 11 + (i % 2)); k.rock(0, 0.45, 0, 0.5, '#efe9da', i, 0.8, 0); } on(k);
  },
  icecap(k, r) { // a grey valley with a tongue of blue ice, and orchards below
    const G = '#77756f', ICE = ['#dff0f4', '#b9dde8', '#8fc6da', '#eef7f8'], N = 13, M = 16, T = (i, j) => { const u = i / N - 0.5, v = j / M, w = 9 + v * 16, y = 6 + v * 46 + Math.sin(u * 9 + v * 5) * 1.1 - u * u * 9, z = 6 - v * 42; return [u * w * 2, j ? y : -2, z + (j ? 0 : 1) + Math.sin(i * 1.7) * 0.8]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)]; k.quad(...q, j < 1 ? ICE[1 + (i % 2)] : ICE[(i * 5 + j * 3) % 7 < 2 ? 2 : (i + j) % 2 ? 0 : 3], (r() - 0.5) * 0.08); if (j < 9 && (i + j * 2) % 3 === 0) { const [a, b] = [T(i, j + 1), T(i + 1, j + 1)]; k.quad([a[0], a[1] + 0.12, a[2] + 0.2], [b[0], b[1] + 0.12, b[2] + 0.2], [b[0], b[1] + 0.12, b[2] - 0.5], [a[0], a[1] + 0.12, a[2] - 0.5], '#4f9dbd'); } }
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) k.rock(e * (12 + i * 3), 4 + i * 6.5, 2 - i * 6, 9 + i * 0.8, i % 2 ? G : '#6a6862', i + (e > 0 ? 20 : 40), 1.15, 2); k.rock(0, 0.4, 9, 3, G, 3, 0.35, 1);
    for (let i = 0; i < 16; i++) { const x = -20 + i * 2.7; on(k, x, 13 + (i * 7 % 5)); k.cyl(0, -0.5, 0, 0.14, 0.12, 1.4, '#5a4632', 5); k.rock(0, 1.9, 0, 1.15, i % 3 ? '#f3dfe2' : '#fbf3f2', i, 0.85, 1); } on(k, 6, 17); k.box(0, -1, 0, 4, 2.8, 2.6, '#8a4a38'); k.roof(0, 1.8, 0, 4, 1.5, 2.6, TURF, '#8a4a38'); on(k);
  },
  ambercoast(k, r) { // people with nets and bent backs, seaweed, and here and there a small light
    for (let i = 0; i < 34; i++) { on(k, -22 + r() * 44, 1 + r() * 6); k.rock(0, 0, 0, 0.5 + r() * 0.7, i % 2 ? '#3f3a26' : '#544a2c', i, 0.25, 0); if (i % 3 === 0) { k.glow = 1.6; k.rock(0.3, 0.25, 0.3, 0.2, '#f2a92c', i, 0.8, 0); k.glow = 0; } }
    [['#8b3a22', -14, 3], ['#34556b', -8, 5], ['#6b5a34', -3, 2.4], ['#efe6d2', 3, 4.6], ['#5a3f52', 9, 3.4], ['#2f4a38', 15, 4.4]].forEach(([c, x, z], i) => { on(k, x, z, i * 1.3, 1.5); k.box(0, 0, 0, 0.4, 0.75, 0.32, '#3a3128'); k.quad([-0.25, 0.7, -0.2], [0.25, 0.7, -0.2], [0.22, 1.05, 0.62], [-0.22, 1.05, 0.62], c); k.box(0, 0.72, 0.16, 0.5, 0.3, 0.75, c); k.box(0, 0.82, 0.66, 0.28, 0.3, 0.28, '#d9a27a'); if (i % 2) { k.quad([0.3, 0.5, 0.4], [0.36, 0.5, 0.4], [0.7, 0.05, 2], [0.64, 0.05, 2], '#6b4a30'); k.box(0.7, 0, 2.2, 0.7, 0.2, 0.5, '#a89a74'); } });
    for (const [x, c] of [[-18, '#efe6d2'], [-11, '#c79a6a'], [8, '#efe6d2'], [17, '#b5705a']]) { on(k, x, -9); k.box(0, -1, 0, 5.4, 3, 3, c); k.roof(0, 2, 0, 5.4, 2.2, 3, '#8b7443', c, 0.35); k.window(-1.3, 0.7, 1.52, 0.6, 0.7); k.window(1.3, 0.7, 1.52, 0.6, 0.7); } on(k); k.box(13, 0, 6, 1.8, 0.7, 5, '#6b4a30', 1.1); k.box(13, 0.7, 4.6, 1.6, 0.1, 0.4, '#a2835a');
  },
  stave(k) { // steep black roofs, one over the other, with dragons on the ends
    const S = '#4a3a2c', step = (w, d, y, h, rh, c = TAR) => { k.box(0, y, 0, w, h, d, c); k.roof(0, y + h, 0, w, rh, d, S, c, 0.55); }; k.box(0, -2, 0, 11.6, 2.5, 8.8, '#8d897f'); step(11, 8.2, 0.5, 2, 2.6); step(8.4, 5.4, 3.8, 2.8, 3); step(3, 3, 8.4, 2.2, 2.2); k.spire(0, 12, 0, 1.4, 4.4, S, 4); k.box(-7, 0, 0, 4, 4.2, 4, TAR); k.roof(-7, 4.2, 0, 4, 2.8, 4, S, TAR, 0.4);
    for (const [x, y, z] of [[6, 5.2, 0], [-6, 5.2, 0], [4.8, 9.8, 0], [-4.8, 9.8, 0]]) { const e = Math.sign(x); k.quad([x - 0.1, y, 0.12], [x + e * 1.2, y + 1.6, 0.12], [x + e * 1.7, y + 1.4, 0.12], [x + e * 0.6, y - 0.1, 0.12], S); k.quad([x + e * 0.6, y - 0.1, -0.12], [x + e * 1.7, y + 1.4, -0.12], [x + e * 1.2, y + 1.6, -0.12], [x - 0.1, y, -0.12], S); }
    k.box(0, 0.5, 4.2, 1.5, 2.6, 0.2, '#6d4a2c'); const C = '#c9a870', coil = (x, y, q, n, e) => { for (let i = 0; i < n; i++) { const a = i / n * 7.4; k.box(x + e * Math.cos(a) * q * (1 - i / n * 0.5), y + Math.sin(a) * q * 1.25 * (1 - i / n * 0.5), 4.2, 0.2, 0.22, 0.2, C); } }; for (const e of [-1, 1]) { coil(e * 1.5, 1.6, 0.8, 26, e); coil(e * 2.9, 1.4, 0.6, 20, -e); } // the beasts
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { on(k, e * (12 + i * 2.6), -4 - i * 1.6); k.cyl(0, -1, 0, 0.18, 0.14, 1.6, '#4c3a29', 5); k.spire(0, 0.4, 0, 1.3, 5 + (i * 3 % 4), i % 2 ? '#2f4a34' : '#3a5a3c', 7); } on(k);
    for (let i = 0; i < 9; i++) { on(k, -10 + i * 2.5, 8.500); k.box(0, -0.6, 0, 0.5, 1.5, 0.16, LEWIS[i % 3]); } on(k);
  },
  mudtown(k, r) { // furrows, a well, a sluice, and a ring of mud round nothing
    for (const [x, z, a, b, h] of [[0, 0, 17, 7.5, 0.75], [15, 4, 8, 4, 0.5], [-16, -3, 8, 4, 0.5]]) for (let i = 0; i < 22; i++) { const p = i / 22 * 6.283, q = (i + 1) / 22 * 6.283, P = (t, s) => [x + Math.cos(t) * a * s, s > 0.9 ? -0.5 : h * (s > 0.4 ? 0.8 : 1), z + Math.sin(t) * b * s]; for (const [s0, s1] of [[1, 0.75], [0.75, 0.01]]) k.quad(P(q, s0), P(p, s0), P(p, s1), P(q, s1), '#7d7462', (i % 2) * 0.05); }
    for (let i = 0; i < 9; i++) k.box(-9 + i * 1.3, 0.55, -1, 0.55, 0.42, 9 - Math.abs(i - 4) * 0.7, '#6a614f', 0.8); k.cyl(6, 0.3, 1.5, 1.4, 1.3, 1.5, '#96503c', 12, false); k.cyl(6, 1.3, 1.5, 1.1, 1.1, 0.05, '#22343a', 12); k.box(6, 1.6, 1.5, 0.1, 0.1, 0.1, '#22343a');
    for (const e of [-1, 1]) { k.box(11 + e * 1.3, -1, -2, 0.5, 3.6, 0.5, TAR); k.box(11 + e * 1.3, -1, 1.8, 0.4, 2.6 + e * 0.4, 0.4, TAR); } k.box(11, 1.9, -2, 3.2, 0.4, 0.45, TAR); k.box(11, 0, -2, 2.1, 1.4, 0.2, '#4c3a29'); for (let i = 0; i < 14; i++) k.box(-14 + r() * 27, 0.45, -5 + r() * 10, 0.6, 0.35, 0.4, i % 2 ? '#96503c' : '#a89a80'); for (let i = 0; i < 7; i++) k.box(-15 + i * 1.4, -1, 5.500, 0.25, 2.2 + (i * 1.7 % 1), 0.25, TAR);
  },
  farochurch(k) { // tall windows and nothing above them, a black farm with grass on it, a white church
    const c = '#87837a', w = 16, d = 7.4, h = 8.4; for (const z of [-d / 2, d / 2]) for (let i = 0; i < 6; i++) { const x = -w / 2 + (i + 0.5) * w / 6; k.box(x - w / 12 + 0.45, -2, z, 0.95, h + 2, 1, c); k.box(x + w / 12 - 0.45, -2, z, 0.95, h + 2, 1, c); k.box(x, -2, z, w / 6, 3.6, 1, c); k.box(x, h - 1.5, z, w / 6, 1.5 + (i % 2) * 0.3, 1, c); if (i < 5) k.box(x + w / 12, -2, z + Math.sign(z) * 0.8, 0.8, h * 0.8 + 2, 0.9, '#7a766e', 0.8); }
    for (const x of [-w / 2, w / 2]) { k.box(x, -2, -2.5, 1, h + 2, 2.6, c); k.box(x, -2, 2.5, 1, h + 2, 2.6, c); k.box(x, h - 2.4, 0, 1, 2.4, 2.8, c); k.tri([x, h, 3.6], [x, h, -3.6], [x, h + 2.6, 0], c); k.tri([x, h, -3.6], [x, h, 3.6], [x, h + 2.6, 0], c); if (x < 0) k.box(x, -2, 0, 1, 4.6, 2.8, c); }
    for (const [x, z, a] of [[14.5, 1, 5.6], [21, -1.5, 5]]) { on(k, x, z, -0.15); k.box(0, -2, 0, a, 2.9, 3.6, '#a8a49a'); k.box(0, 0.9, 0, a, 2, 3.6, '#2e2620'); k.roof(0, 2.9, 0, a, 2, 3.6, '#7f9a3e', '#2e2620', 0.4); for (const q of [-1.3, 1.3]) { k.box(q, 1.4, 1.84, 0.95, 0.95, 0.06, '#8f3a2a'); k.window(q, 1.5, 1.86, 0.6, 0.7); } } on(k, -14, 4, 0.2); k.box(0, -2, 0, 6, 4.8, 3.4, '#f1ede2'); k.roof(0, 2.8, 0, 6, 1.9, 3.4, '#5d6158', '#f1ede2'); k.box(-2.4, 4, 0, 1, 2.4, 1, '#f1ede2'); k.spire(-2.4, 6.4, 0, 0.8, 1.2, '#5d6158', 4); on(k);
    for (let i = 0; i < 9; i++) { on(k, -12 + i * 3.6, 7 + (i % 3)); k.rock(0, 0.35, 0, 0.42, i % 3 ? '#efe9da' : '#4a3f36', i, 0.8, 0); } on(k);
  },
};

/** White birds round a rock: n of them, at R metres and more, high up. */
function gannets(group, material, n, R, H, seed) {
  const r = rng(seed), k = new Kit(), w = '#fbf9f1', d = '#22252a'; for (const e of [-1, 1]) { const a = [0, 0, 0.45], b = [e * 1.5, 0.1, 0.1], c = [0, 0, -0.3], f = [e * 2.3, 0, -0.35]; for (const [p, q, s, m] of [[a, b, c, w], [b, f, c, d]]) { k.tri(p, q, s, m); k.tri(s, q, p, m); } } k.quad([-0.17, 0, 0.9], [0.17, 0, 0.9], [0.12, 0, -1], [-0.12, 0, -1], w); k.quad([-0.12, -0.02, -1], [0.12, -0.02, -1], [0.17, -0.02, 0.9], [-0.17, -0.02, 0.9], w); k.box(0, -0.1, 0.95, 0.2, 0.2, 0.5, '#e8c86a', 0.5);
  const g = k.geometry(), birds = Array.from({ length: n }, () => { const m = new THREE.Mesh(g, material); m.userData = { a: r() * 6.28, R: R * (0.8 + r() * 1.1), y: H * (0.35 + r() * 0.9), s: 0.22 + r() * 0.16, ph: r() * 6.28 }; m.scale.setScalar(0.62 + r() * 0.2); group.add(m); return m; });
  return (t) => { for (const m of birds) { const q = m.userData, a = q.a + t * q.s; m.position.set(Math.cos(a) * q.R, q.y + Math.sin(t * 0.8 + q.ph) * 1.4, Math.sin(a) * q.R); m.rotation.set(0, -a, -0.35 - Math.sin(t * 5 + q.ph) * 0.12, 'YXZ'); } };
}
const LIVE = {
  /** Three black towers, whitened, and the birds that did it. */
  birdstacks(spot, material) {
    const k = new Kit(), group = new THREE.Group(), r = rng(61), S = ['#827d74', '#8f897e', '#767168']; group.position.set(spot.x, 0, spot.z);
    for (const [x, z, q, h, n] of [[0, 0, 7.5, 27, 11], [13, 4, 4.4, 17, 12], [-12.5, 3, 4, 20, 13]]) { k.rock(x, 0, z, q * 1.15, S[n % 3], n, 0.8, 2); k.rock(x, h * 0.3, z, q * 0.95, S[(n + 1) % 3], n + 1, h / q * 0.36, 2); k.rock(x + 0.6, h * 0.62, z, q * 0.62, S[(n + 2) % 3], n + 2, h / q * 0.52, 2, '#efece2'); for (let i = 0; i < 46; i++) { const a = r() * 6.28, y = h * (0.35 + r() * 0.55), R = q * (1.02 - y / h * 0.62); k.rock(x + Math.cos(a) * R, y, z + Math.sin(a) * R, 0.34, '#fbf9f1', i, 0.8, 0); } }
    k.box(1.4, 11, 7.1, 0.07, 13, 0.07, '#b9a57e'); k.box(1.4, 10, 7.2, 0.5, 1, 0.4, '#8b3a22'); k.box(1.4, 11, 7.2, 0.34, 0.36, 0.34, '#d9a27a'); k.box(1.9, 9.8, 7.3, 0.5, 0.7, 0.4, '#a89a74'); // the man on the rope
    group.add(new THREE.Mesh(k.geometry(), material)); const fly = gannets(group, material, 26, 15, 22, 5); return { object: group, update(dt, t) { fly(t); } };
  },
  /** The last of Denmark: a spit of sand, a fire on a lever, and a line of white water where the seas run into each other. */
  twoseas(spot, material) {
    const k = new Kit(), group = new THREE.Group(), f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); group.position.set(spot.x, 0, spot.z); group.rotation.y = Math.atan2(f.x, f.z);
    const w = (t) => 5.5 * (1 - t) ** 0.7 + 0.5; for (let i = 0; i < 16; i++) { const a = i / 16, b = (i + 1) / 16, za = -26 + a * 30, zb = -26 + b * 30, x = (t) => Math.sin(t * 3) * 2.5; k.quad([x(a) + w(a), -0.5, za], [x(a), 0.95 - a * 0.4, za], [x(b), 0.95 - b * 0.4, zb], [x(b) + w(b), -0.5, zb], '#d9c795'); k.quad([x(a), 0.95 - a * 0.4, za], [x(a) - w(a), -0.5, za], [x(b) - w(b), -0.5, zb], [x(b), 0.95 - b * 0.4, zb], '#cfbb86'); }
    k.box(0.5, 0, -20, 0.6, 7, 0.6, TAR); k.box(1.2, 0, -20, 0.3, 4, 0.3, TAR); k.at(0.5, 7, -20, 0, 1); k.quad([-5, 2.2, 0.15], [-5, 1.9, 0.15], [4, -1.8, 0.15], [4, -1.5, 0.15], TAR); k.quad([4, -1.5, -0.1], [4, -1.8, -0.1], [-5, 1.9, -0.1], [-5, 2.2, -0.1], TAR); k.box(-5, 0.4, 0, 1.1, 0.9, 1.1, '#3a3a3a', 1.2); k.glow = 2.2; k.rock(-5, 1.7, 0, 0.55, '#ff9c3a', 3, 1.3, 1); k.glow = 0; k.at(0, 0, 0); k.box(5, 0, -23, 3, 1.8, 2.2, '#8a5a3c'); k.roof(5, 1.8, -23, 3, 1.4, 2.2, '#8b7443', '#8a5a3c');
    const foam = new Kit(); foam.rock(0, 0, 0, 0.8, '#f4f8f6', 5, 0.7, 1); const F = foam.geometry(), list = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(F, material); m.userData = { z: 5 + i * 1.15, x: Math.sin(i * 0.4) * 1.3, ph: i * 1.7 }; group.add(m); return m; }); group.add(new THREE.Mesh(k.geometry(), material));
    return { object: group, update(dt, t, fx) { for (const m of list) { const q = m.userData, s = Math.max(0, Math.sin(t * 2.1 + q.ph)); m.position.set(q.x + Math.sin(t * 0.7 + q.ph) * 0.5, waveHeight(spot.x, spot.z + q.z, t) * 0.6 + s * 0.5 - 0.1, q.z); m.scale.set(0.9 + s * 0.5, 0.12 + s * 0.4, 0.5 + s * 0.3); m.rotation.y = q.ph; } if (fx && Math.random() < dt * 14) { const c = Math.cos(group.rotation.y), n = Math.sin(group.rotation.y), z = 5 + Math.random() * 38; fx.spray(spot.x + n * z, 0.9, spot.z + c * z, 0, 0); } } };
  },
};

/** The front of a linked find looks out to sea as well. */
function planted(spot, material, draw) { const f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); const k = new Kit(); k.ox = 0; draw(k, (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), X = spot.x + c * x + s * z, Z = spot.z - s * x + c * z; return (shoreDist(X, Z) > 0 ? -0.3 : groundHeight(X, Z)) - spot.y; }, Math.atan2(f.x, f.z)); const m = new THREE.Mesh(k.geometry(), material); m.position.set(spot.x, spot.y, spot.z); m.rotation.y = Math.atan2(f.x, f.z); return { object: m }; }
const RELICS = {
  shore: { grifon: 7, steeple: -19 },
  build: {
    /** Half a ship, upright in a cleft of the cliff. */
    grifon: (spot, material) => planted(spot, material, (k) => {
      for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.rock(e * (7.4 + i * 1.8), 1 + i * 2, -3 - i * 2.6, 4.6 + i * 0.8, i % 2 ? '#6f5a4e' : '#7d675a', i + (e > 0 ? 3 : 9), 1.8, 2, TURF); k.rock(0, 0, -13, 8, '#6a564b', 4, 1.7, 2, TURF);
      const W = '#5a4028', D = '#3d2a1b', rib = (z, h, w) => { for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const t = i / 5; k.box(e * w * (0.35 + 0.65 * Math.sin((t + 0.12) * 1.5)), -0.8 + t * h, z, 0.34, h / 5 + 0.15, 0.34, i % 2 ? W : D); } }; for (let i = 0; i < 9; i++) rib(4 - i * 1.5, 3 + (i > 4 ? (i - 4) * 0.9 : 0), 2.9 - Math.abs(i - 5) * 0.14);
      for (let i = 0; i < 4; i++) for (const e of [-1, 1]) k.box(e * (2.2 + i * 0.24), 0.3 + i * 0.95, -5.2, 0.16, 0.62, 5.4, i % 2 ? W : '#6b4d31'); k.box(0, 4.4, -7.2, 5.6, 0.3, 2.8, '#7a5a3a'); k.box(0, 4.6, -8.5, 5, 3, 0.4, W); for (const x of [-1.4, 0, 1.4]) k.window(x, 5.4, -8.28, 0.7, 0.9);
      k.cyl(0, 0, -4.4, 0.42, 0.26, 17, '#7a5a3a', 8); k.quad([-5.6, 12.6, -4.2], [-5.6, 12.2, -4.2], [6.4, 9.6, -4.2], [6.4, 10, -4.2], D); k.quad([6.4, 10, -4.5], [6.4, 9.6, -4.5], [-5.6, 12.2, -4.5], [-5.6, 12.6, -4.5], D); const C = '#d8cba6'; k.quad([-4.6, 12.1, -4.1], [-1.6, 11.4, -4.1], [-2.2, 7.2, -3.4], [-3.7, 8.6, -3.5], C); k.quad([-3.7, 8.6, -3.5], [-2.2, 7.2, -3.4], [-1.6, 11.4, -4.1], [-4.6, 12.1, -4.1], C); k.quad([0.3, 16, -4.4], [3.4, 15.6, -4.4], [3.2, 14.2, -4.4], [0.3, 14.6, -4.4], '#b5351c'); k.quad([0.3, 14.6, -4.4], [3.2, 14.2, -4.4], [3.4, 15.6, -4.4], [0.3, 16, -4.4], '#b5351c');
      for (const [x, z, a] of [[-3.4, 5.4, 0.5], [2.8, 6, -0.7], [4.2, 3.6, 0.2]]) { k.at(x, 0.15, z, a); k.cyl(0, 0, 0, 0.3, 0.24, 0.4, '#6f8a5c', 7); k.box(0, 0.1, 0.9, 0.42, 0.42, 2.4, '#5f7a52', 0.95); } k.at(0, 0, 0);
    }),
    /** A keep of a church tower, a small village, and rings in the wall. */
    steeple: (spot, material) => planted(spot, material, (k, g, ry) => {
      const B = '#b0654e', P = '#d6c4a6', y = (x, z) => g(x, z, ry), H = '#8f4a3a'; k.box(0, -3, -4, 10, 15, 10, B, 0.97); k.box(0, 12, -4, 10.2, 0.6, 10.2, P); k.box(0, 12.6, -4, 9.3, 10.4, 9.3, B, 0.97); k.box(0, 23, -4, 9.4, 0.5, 9.4, P); k.roof(0, 23.5, -4, 9, 4.6, 9, '#6b7078', B, 0.1); for (const x of [-2.4, 2.4]) { k.window(x, 3, 1.02, 1.3, 5); k.window(x, 14.5, 0.56, 1.4, 5.4); } k.box(0, 0, 1.05, 2, 3.4, 0.14, '#3a2a1c');
      k.box(0, -3, -17, 8.4, 11, 16, B); k.quad([4.6, 7.8, -9], [4.6, 7.8, -25], [0, 13, -25], [0, 13, -9], '#8c4636'); k.quad([-4.6, 7.8, -25], [-4.6, 7.8, -9], [0, 13, -9], [0, 13, -25], '#7d3f31'); k.tri([-4.4, 7.8, -25], [0, 13, -25], [4.4, 7.8, -25], B);
      for (let i = 0; i < 13; i++) { const x = -15 + i * 2.5; k.at(x, y(x, 6), 6); k.box(0, -1, 0, 2.5, 2.1, 0.7, H); k.box(0, 1.1, 0, 2.5, 0.2, 0.9, P); if (i % 3 === 1) for (let j = 0; j < 8; j++) k.box(Math.cos(j * 0.785) * 0.3, 0.3 + Math.sin(j * 0.785) * 0.3, 0.42, 0.13, 0.13, 0.12, '#2c2a28'); }
      [[-17, -3], [-13, -11], [13, -2], [17.500, -9], [11, -15]].forEach(([x, z], i) => { k.at(x, y(x, z), z, i * 0.4); k.box(0, -1, 0, 4.4, 3, 3.2, i % 2 ? H : '#efe6d2'); k.roof(0, 2, 0, 4.4, 2.6, 3.2, '#8b7443', i % 2 ? H : '#efe6d2', 0.35); k.window(-1, 0.6, 1.62, 0.5, 0.7); k.window(1, 0.6, 1.62, 0.5, 0.7); });
      for (let i = 0; i < 6; i++) { const x = -14 + i * 5.5, z = 10 + (i * 5 % 4); k.at(x, y(x, z), z, i * 1.2); k.box(0, 0.6, 0, 0.7, 0.7, 1.7, i % 2 ? '#2e2620' : '#efe9da'); k.box(0, 0, 0.6, 0.6, 0.6, 0.16, '#efe9da'); k.box(0, 0, -0.6, 0.6, 0.6, 0.16, '#2e2620'); k.box(0, 0.9, 1.05, 0.4, 0.45, 0.5, '#2e2620'); } k.at(0, 0, 0);
    }),
  },
};
const CUE = {}, OPEN = ['broch', 'stave', 'pulpit', 'icecap', 'farochurch'];
export { OPEN, RULE, HIT, BUILD, LIVE, CUE, RELICS };
