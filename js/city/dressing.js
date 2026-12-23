/**
 * What makes a house look lived in: lanterns on a string, a figurehead over the tavern door, the market's wares, the shipyard's pitch and oars.
 * Every piece is written in the local frame of its building (+z is the street) and drawn with dice of its own, so adding one moves nothing else in town.
 */
import { mul } from '../gfx/batch.js';
import { rng } from '../gfx/textures.js';
import { awning } from './kit.js';

const TM = '#6b4c30', ROPE = '#a98c5e';
const arc = (a, b, sag, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];

/** Small lamps on a rope from a to b. They burn at night. */
function lampString(W, a, b, sag, n) {
  W.b.rope(a, b, sag, '#4a3826', 0.016, 8);
  for (let i = 0; i < n; i++) { const [x, y, z] = arc(a, b, sag, (i + 0.5) / n); W.b.lathe('glow', x, y - 0.3, z, [[0.045, 0], [0.085, 0.06], [0.085, 0.15], [0.03, 0.21]], 6, '#e0a24e'); W.b.lathe('flat', x, y - 0.1, z, [[0.08, 0], [0.02, 0.07]], 6, '#2b2421'); W.halo(x, y - 0.2, z, 0.42, i % 2 ? 0 : 0.35); }
}
function post(W, x, z, h) { W.b.box('timber', x, 0, z, 0.15, h, 0.15, TM); W.b.lathe('timber', x, h, z, [[0.1, 0], [0.13, 0.06], [0.02, 0.2]], 6, TM); W.round(x, z, 0.16, h, false); }
/** A basket or box heaped with round things. */
function heap(W, r, x, y, z, w, d, c, { s = 0.11, n = 10, box = true } = {}) {
  const { b } = W; if (box) b.box('planks', x, y, z, w, 0.24, d, '#9a6d40', { grad: 0.7 }); else b.lathe('thatch', x, y, z, [[w * 0.36, 0], [w * 0.5, 0.26]], 9, '#c89c5c');
  for (let i = 0; i < n; i++) { const u = r() - 0.5, v = r() - 0.5, top = 0.27 + (0.5 - Math.max(Math.abs(u), Math.abs(v))) * 0.24, k = s * (0.85 + r() * 0.3); b.blob('flat', x + u * w * 0.8, y + top, z + v * d * 0.8, k, k * 0.92, k, mul(c, 0.5), mul(c, 0.9 + r() * 0.25), r, 0.05, 6, 4); }
}
export function gull(b, x, y, z, turn) {
  b.at(x, y, z, turn, () => { const r = rng(3); b.blob('flat', 0, 0.17, 0, 0.09, 0.09, 0.19, '#c9c9c4', '#ffffff', r, 0, 7, 5); b.blob('flat', 0, 0.3, 0.13, 0.055, 0.06, 0.06, '#f2f2ee', '#ffffff', r, 0, 6, 4); b.pole('flat', [0, 0.3, 0.17], [0, 0.28, 0.27], 0.02, 0.006, 4, '#e8a43a'); for (const s of [-1, 1]) { b.blob('flat', s * 0.07, 0.2, -0.05, 0.03, 0.06, 0.18, '#8d979e', '#aab4ba', r, 0, 5, 4); b.pole('flat', [s * 0.035, 0, 0.02], [s * 0.035, 0.1, 0.02], 0.009, 0.009, 3, '#e8a43a'); } b.pole('flat', [0, 0.18, -0.16], [0, 0.17, -0.3], 0.04, 0.01, 4, '#3a3f44'); });
}

export function dressTavern(W, d) {
  const { b } = W, r = rng(411), z = d / 2;
  // she leans out over the door on one elbow
  b.at(0, 3.2, z + 1.55, 0, () => {
    const skin = '#e2ac80', scale = '#2f8a7a', gold = '#d9ab4a';
    b.lathe('flat', 0, 0.42, 0.18, [[0.2, 0, scale], [0.24, 0.12, scale], [0.15, 0.36, skin], [0.2, 0.55, skin], [0.17, 0.66, skin], [0.06, 0.74, skin], [0.06, 0.84, skin]], 9, skin);
    b.blob('flat', 0, 1.36, 0.22, 0.13, 0.16, 0.14, skin, '#f0c39a', r, 0, 9, 6); b.blob('flat', 0, 1.36, 0.13, 0.19, 0.24, 0.15, '#7a2a16', '#c9582c', r, 0.12, 9, 6); for (const s of [-1, 1]) b.blob('flat', s * 0.16, 1.02, 0.1, 0.08, 0.32, 0.08, '#7a2a16', '#b84c26', r, 0.1, 7, 5);
    let p = [0, 0.5, 0.18]; for (const [i, q] of [[0, 0.2, 0.3], [0.1, -0.12, 0.3], [0.3, -0.36, 0.16], [0.5, -0.4, 0.05]].entries()) { b.pole('flat', p, q, 0.24 - i * 0.05, 0.19 - i * 0.05, 8, i % 2 ? '#2a7d70' : scale); p = q; }
    for (const s of [-1, 1]) b.quad('cloth', [0.46, -0.44, 0.03], [0.86, -0.4 + s * 0.24, 0.0], [0.9, -0.36 + s * 0.3, 0.0], [0.5, -0.34, 0.05], gold, '#f0cf7a');
    b.pole('flat', [-0.19, 1.02, 0.2], [-0.4, 0.72, 0.36], 0.055, 0.045, 6, skin); b.pole('flat', [-0.4, 0.72, 0.36], [-0.14, 1.2, 0.4], 0.045, 0.035, 6, skin); b.pole('flat', [0.19, 1.02, 0.2], [0.42, 0.86, 0.42], 0.055, 0.04, 6, skin);
    b.lathe('flat', 0.45, 0.82, 0.46, [[0.07, 0], [0.08, 0.2]], 8, '#b98a4a'); b.blob('flat', 0.45, 1.04, 0.46, 0.08, 0.04, 0.08, '#fff8e6', '#ffffff', r, 0.1, 7, 4); b.lathe('flat', 0, 1.5, 0.2, [[0.12, 0], [0.14, 0.07]], 8, gold, { cap: false });
  });
  // the drinking yard: posts, lamps on ropes, baskets of flowers by the door
  for (const s of [-1, 1]) {
    post(W, s * 7.35, z + 4.4, 3.5); lampString(W, [s * 7.35, 3.4, z + 4.4], [s * 7.3, 3.5, z + 0.5], 0.35, 4); lampString(W, [s * 7.35, 3.4, z + 4.4], [s * 1.65, 4.7, z + 1.45], 0.5, 6);
    b.box('timber', s * 2.25, 2.62, z + 0.35, 0.07, 0.07, 0.7, TM, { skip: '' }); b.rope([s * 2.25, 2.62, z + 0.66], [s * 2.25, 2.2, z + 0.66], 0, ROPE, 0.012, 1); b.lathe('thatch', s * 2.25, 1.95, z + 0.66, [[0.08, 0], [0.22, 0.22]], 8, '#b98c52');
    for (let i = 0; i < 9; i++) b.blob('flat', s * 2.25 + (r() - 0.5) * 0.42, 2.2 + r() * 0.12, z + 0.66 + (r() - 0.5) * 0.42, 0.1, 0.09, 0.1, '#3f6a2c', ['#e0574f', '#f4cb52', '#e88bb0', '#f7efe2', '#7da33f'][(r() * 5) | 0], r, 0.2, 5, 3);
    // bread, cheese and ale on the tables
    const x = s * 5.2, t = z + 2.3; b.lathe('flat', x - 0.75, 0.81, t + 0.15, [[0.14, 0], [0.15, 0.08]], 9, '#e8bb52'); b.lathe('flat', x + 0.75, 0.81, t - 0.1, [[0.13, 0], [0.17, 0.02]], 9, '#d8d2c2'); for (let i = 0; i < 4; i++) b.blob('flat', x + 0.75 + (i % 2) * 0.09 - 0.05, 0.87, t - 0.14 + (i >> 1) * 0.09, 0.05, 0.045, 0.05, '#8f2a24', '#d8574e', r, 0, 5, 4);
    for (const [q, w] of [[-0.15, 0.2], [0.05, -0.22]]) { b.lathe('flat', x + q, 0.81, t + w, [[0.06, 0], [0.065, 0.17]], 7, '#9c7040'); b.blob('flat', x + q, 0.99, t + w, 0.062, 0.03, 0.062, '#fff6e0', '#ffffff', r, 0.1, 6, 3); }
  }
  for (const [x, y] of [[-6.6, 1.2], [-6.9, 2.6], [-6.3, 3.6], [-6.7, 4.6], [6.9, 1.4], [6.8, 2.7], [7, 3.5]]) for (let i = 0; i < 4; i++) b.blob('flat', x + (r() - 0.5) * 1.2, y + (r() - 0.5) * 0.8, z + 0.5 + r() * 0.2, 0.09, 0.09, 0.07, '#a8344a', '#ff9db0', r, 0.2, 5, 3); // roses in the ivy
}

export function dressMarket(W, d) {
  const { b } = W, r = rng(412), z = d / 2;
  const goodsOf = [['#c8402f', '#7fa53c', '#e79a2c'], ['#e8c14a', '#8d3f63', '#cf6a2a'], ['#5f8f3a', '#e9dcae', '#b8322b'], ['#d9772b', '#6d2f55', '#a9c24a']];
  [[-9.95, '#b8382d'], [-6.6, '#2c6a86'], [6.6, '#c98a24'], [9.95, '#4f7f42']].forEach(([x, c], i) => {
    awning(b, x, 3.05, z + 0.1, 2.9, 1.25, 0.5, [c, '#f6e8c8']);
    // steps of boxes heaped with fruit and greens
    for (let k = 0; k < 3; k++) { b.box('planks', x, 0, z + 0.42 + (2 - k) * 0.42, 2.7, 0.22 + k * 0.24, 0.42, '#8b6239', { grad: 0.7 }); for (let q = 0; q < 3; q++) heap(W, r, x - 0.9 + q * 0.9, 0.2 + k * 0.24, z + 0.42 + (2 - k) * 0.42, 0.82, 0.38, goodsOf[i][(q + k) % 3], { n: W.high ? 11 : 6, s: 0.1 + ((q + k) % 3) * 0.02 }); }
    W.solid(x, z + 0.85, 2.8, 1.35, 1.1, 0, false);
    // strings of onions, herbs and hams under the beam
    for (let q = 0; q < 4; q++) { const X = x - 1.05 + q * 0.7, kind = (q + i) % 3; b.rope([X, 3.85, z - 0.35], [X, 3.2, z - 0.35], 0, ROPE, 0.012, 1); if (kind === 0) for (let e = 0; e < 5; e++) b.blob('flat', X + (e % 2 ? 0.05 : -0.05), 3.3 - e * 0.1, z - 0.35, 0.065, 0.06, 0.065, '#8a4a22', '#e2a45c', r, 0, 6, 4); else if (kind === 1) b.blob('flat', X, 2.98, z - 0.35, 0.15, 0.27, 0.12, '#7a2f22', '#c9694a', r, 0.05, 7, 5); else b.lathe('flat', X, 2.8, z - 0.35, [[0.17, 0, '#5d7d35'], [0.1, 0.25, '#7e9a48'], [0.03, 0.42, '#c9b36a']], 7, '#6b8a3e'); }
  });
  // cheeses, eggs and bread by the door
  for (const s of [-1, 1]) { const x = s * 3.55; b.lathe('planks', x, 0.12, z + 0.75, [[0.36, 0], [0.42, 0.35], [0.36, 0.72]], 9, '#a5713f'); W.round(x, z + 0.75, 0.42, 1, false); if (s > 0) for (let i = 0; i < 3; i++) b.lathe('flat', x, 0.84 + i * 0.13, z + 0.75, [[0.27 - i * 0.05, 0], [0.28 - i * 0.05, 0.06], [0.26 - i * 0.05, 0.12]], 11, ['#d9962c', '#f0d078', '#c2551f'][i]); else heap(W, r, x, 0.82, z + 0.75, 0.62, 0.62, '#dba95f', { n: 9, s: 0.12, box: false }); }
  // flags from the gable to the corners
  for (const s of [-1, 1]) { const a = [s * 0.6, 11.5, z + 0.7], e = [s * 12.3, 8, z + 0.95], cs = ['#c2392e', '#f2d388', '#2f6a80', '#6b8f45', '#f7ecd2']; b.rope(a, e, 0.8, '#e6dabd', 0.018, 8); for (let i = 0; i < 14; i++) { const [x, y, q] = arc(a, e, 0.8, (i + 0.5) / 14); b.tri('cloth', [x, y - 0.6, q], [x + 0.27, y, q], [x - 0.27, y, q], cs[i % 5], cs[i % 5]); } }
}

export function dressShipyard(W, d) {
  const { b } = W, r = rng(413), z = d / 2;
  // the pitch pot over its fire
  b.at(0.4, 0, z + 3.2, 0, () => {
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.blob('stone', Math.sin(a) * 0.62, 0.08, Math.cos(a) * 0.62, 0.17, 0.13, 0.15, '#6d655a', '#b8ab96', r, 0.2, 6, 4); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26; b.pole('timber', [Math.sin(a) * 0.5, 0.06, Math.cos(a) * 0.5], [Math.sin(a) * -0.1, 0.3, Math.cos(a) * -0.1], 0.06, 0.05, 5, '#4a2f1c'); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05, q = 0.14 + (i % 2) * 0.12; b.lathe('glow', Math.sin(a) * q, 0.12, Math.cos(a) * q, [[0.1, 0, '#ff6a1c'], [0.11, 0.12, '#ff9a34'], [0.01, 0.36 + (i % 3) * 0.08, '#ffd76a']], 5, '#ff9a34', { cap: false }); }
    b.lathe('flat', 0, 0.5, 0, [[0.12, 0], [0.36, 0.1], [0.45, 0.34], [0.4, 0.56], [0.46, 0.62], [0.4, 0.63], [0.36, 0.56]], 12, '#2a2b2e', { cap: false }); b.lathe('flat', 0, 1.0, 0, [[0.38, 0], [0.37, 0.001]], 12, '#120d0a');
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; b.pole('timber', [Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85], [0, 2.05, 0], 0.05, 0.04, 5, '#6b4a2c'); } b.rope([0, 1.95, 0], [0, 1.1, 0], 0, '#2b2421', 0.018, 1); b.pole('timber', [0.1, 1, 0.1], [0.5, 1.7, 0.35], 0.022, 0.022, 4, '#b98f5a');
    W.halo(0, 0.4, 0, 1.1, 0.9); W.smoke(0, 1.2, 0); W.round(0, 0, 0.85, 2);
  });
  // a skiff upside down on her trestles, fresh tar on one side
  b.at(-6.1, 0, z - 1.8, 0.12, () => {
    for (const q of [-1.1, 1.1]) { b.box('timber', q, 0.72, 0, 0.14, 0.12, 1.7, '#a87a4a', { skip: '' }); for (const s of [-1, 1]) b.beam('timber', q - 0.3, 0, q, 0.78, 0.1, 0.1, '#8a6238', s * 0.62), b.beam('timber', q + 0.3, 0, q, 0.78, 0.1, 0.1, '#8a6238', s * 0.62); }
    const n = 9, sec = (t) => { const w = 0.72 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.1 + t * 0.89)), 0.55); return [[w, 0.86], [w * 0.92, 1.16], [w * 0.5, 1.42], [0, 1.5]].map(([y, h]) => [-1.9 + t * 3.8, h, y]); }, C = ['#c79a63', '#b98a54', '#c79a63'];
    for (let i = 0; i < n; i++) { const A = sec(i / n), B = sec((i + 1) / n); for (let j = 0; j < 3; j++) { const c = i < 4 ? '#3a2a20' : C[j]; b.quad('planks', A[j], B[j], B[j + 1], A[j + 1], mul(c, 0.9), c); const m = (p) => [p[0], p[1], -p[2]]; b.quad('planks', m(B[j]), m(A[j]), m(A[j + 1]), m(B[j + 1]), mul(C[j], 0.8), C[j]); } } b.box('timber', 0, 1.47, 0, 3.7, 0.09, 0.1, '#8a6238', { skip: '' });
  });
  // oars against the wall, coils and blocks on their pegs
  for (let i = 0; i < 5; i++) { const x = 8.35 - i * 0.2; b.pole('timber', [x - 0.5, 0.05, z + 0.85 - i * 0.03], [x, 3.7, z + 0.2], 0.035, 0.035, 5, '#d8b47c'); b.at(x + 0.02, 3.65, z + 0.19, 0, () => b.box('planks', 0, 0, 0, 0.17, 0.75, 0.035, ['#c2452e', '#e8d9b0', '#2f6a80', '#e8d9b0', '#c2452e'][i], { skip: '' })); }
  for (const [x, y] of [[3, 3.4], [6, 3.3]]) { b.pole('timber', [x, y + 0.3, z], [x, y + 0.34, z + 0.25], 0.03, 0.03, 4, TM); for (let k = 0; k < 3; k++) b.at(x, y, z + 0.1 + k * 0.045, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, e = (i + 1) / 12 * 6.283, R = 0.3 - k * 0.03; b.pole('flat', [Math.sin(a) * R, Math.cos(a) * R * 1.2, 0], [Math.sin(e) * R, Math.cos(e) * R * 1.2, 0], 0.03, 0.03, 4, k % 2 ? '#c2a06a' : ROPE); } }); }
  // shavings, offcuts and buckets
  for (let i = 0; i < 34; i++) { const x = -7.8 + r() * 10, q = z - 1 + r() * 4.4, s = 0.05 + r() * 0.13; b.blob('flat', x, 0.05, q, s, 0.05, s * 0.8, '#a57a45', '#cfa566', r, 0.35, 6, 3); }
  for (const [x, q, t] of [[-1.6, z + 1.9, 0.4], [-1.2, z + 2.2, 1.3], [-2, z + 2.3, 2.2]]) b.at(x, 0, q, t, () => b.box('planks', 0, 0, 0, 0.9, 0.13, 0.2, '#d9b27a', { turn: true })); for (const [x, q] of [[1.7, z + 2.7], [2.1, z + 3.1]]) { b.lathe('planks', x, 0, q, [[0.14, 0], [0.19, 0.34]], 8, '#a5713f', { cap: false }); b.lathe('flat', x, 0.26, q, [[0.17, 0], [0.165, 0.001]], 8, '#1c1512'); }
}

export function dressHarbour(W, d) {
  const { b } = W, r = rng(414), z = d / 2;
  // wool for Antwerp, corded and marked, and a beam to weigh it
  const bale = (x, y, q, t) => b.at(x, y, q, t, () => { b.box('cloth', 0, 0, 0, 1.15, 0.72, 0.8, '#e4d5b2', { skip: '', grad: 0.75 }); for (const s of [-0.34, 0, 0.34]) b.box('flat', s, -0.005, 0, 0.045, 0.735, 0.82, '#8a6a42', { skip: 'd' }); b.quad('flat', [-0.16, 0.2, 0.412], [0.16, 0.2, 0.412], [0.16, 0.52, 0.412], [-0.16, 0.52, 0.412], '#2f5f7a'); });
  bale(3.7, 0, z + 1.75, 0.08); bale(5, 0, z + 1.7, -0.06); bale(4.3, 0.73, z + 1.72, 0.12); W.solid(4.35, z + 1.72, 2.5, 0.95, 1.4, 0, false);
  b.at(-3.9, 0, z + 2.1, 0.15, () => { b.box('timber', 0, 0, 0, 0.7, 0.12, 0.7, TM); b.box('timber', 0, 0, 0, 0.16, 2.3, 0.16, TM); b.pole('flat', [-0.95, 2.2, 0], [0.95, 2.36, 0], 0.035, 0.035, 5, '#33363b'); for (const [s, y] of [[-0.92, 0.75], [0.92, 0.95]]) { for (const [u, v] of [[-0.26, 0], [0.26, 0], [0, 0.26]]) b.pole('flat', [s, y + 1.4, 0], [s + u, y, v], 0.009, 0.009, 3, '#5a4a34'); b.lathe('flat', s, y - 0.04, 0, [[0.12, 0], [0.32, 0.07]], 10, '#b5853a'); } b.lathe('flat', 0.92, 0.98, 0, [[0.1, 0], [0.11, 0.16], [0.05, 0.22]], 8, '#3b3d42'); b.blob('flat', -0.92, 0.94, 0, 0.22, 0.17, 0.2, '#b99a66', '#efdcb0', r, 0.1, 7, 5); W.round(0, 0, 0.5, 2.3); });
  gull(b, 4.3, 1.47, z + 1.72, 0.7); gull(b, -7.3, 0.92, z + 1.6, -0.6);
}
