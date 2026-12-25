/**
 * What the villages and harbours of North and South America are built of: racks of split cod, stages on stilts, huts of sods, tents of birch bark,
 * long houses of bent poles and mats, white canoes sewn with roots, and houses of mud brick with a flat roof.
 */
import { wall, panel, mul } from './kit.js';
import { shade, fire } from './kalinago.js';
import { TREES } from './caribbean.js';
import * as K from './props.js';

const pick = (r, a) => a[(r() * a.length) | 0], POLE = '#7a6248', DARK = '#1d140e', P2 = Math.PI / 2;
export const BIRCH = ['#efe6d2', '#e2d6bc', '#f4eedf'], MAT = ['#d9c08a', '#c9ae76', '#e3cd9c'], ADOBE = ['#e0b88a', '#d0a274', '#ecd0a4', '#f4e6c8'];

/** A platform of poles with split fish on it, skin down. */
export function flake(W, x, z, w = 8, d = 4, turn = 0) {
  const { b, r, high } = W; b.at(x, 0, z, turn, () => {
    for (let i = 0; i <= Math.round(w / 2.6); i++) for (const e of [-1, 0, 1]) b.pole('timber', [-w / 2 + i * w / Math.round(w / 2.6), 0, e * d / 2.1], [-w / 2 + i * w / Math.round(w / 2.6), 1.15, e * d / 2.1], 0.07, 0.06, 5, POLE);
    b.box('thatch', 0, 1.1, 0, w, 0.12, d, '#6f7a4c', { skip: 'd' }); const nx = Math.round(w / (high ? 0.55 : 0.9)), nz = Math.round(d / 0.8);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (r() < 0.12) continue; const X = -w / 2 + 0.3 + i * (w - 0.6) / (nx - 1), Z = -d / 2 + 0.45 + j * (d - 0.9) / Math.max(1, nz - 1), c = r() < 0.5 ? '#f4ead0' : '#e2d4b0'; b.tri('cloth', [X - 0.2, 1.25, Z - 0.28], [X, 1.25, Z + 0.36], [X + 0.2, 1.25, Z - 0.28], c, '#fff8e6'); b.tri('cloth', [X - 0.13, 1.25, Z + 0.4], [X + 0.13, 1.25, Z + 0.4], [X, 1.25, Z + 0.26], c); }
  }); W.solid(x, z, turn ? d : w, turn ? w : d, 1.4);
}
/** The head of a fishing stage: a long shed on stilts, with an open front. */
export function stageHead(W, S, o) {
  const { b, r } = W, { w, d } = o, h = 3, y = 0.5; b.box('planks', 0, 0.1, 0, w + 1, y - 0.1, d + 2, '#a48c6c', { skip: 'd', turn: true }); for (let i = 0; i <= 6; i++) for (const e of [-1, 1]) b.pole('timber', [-w / 2 + i * w / 6, 0, e * (d / 2 - 0.2)], [-w / 2 + i * w / 6, h + y, e * (d / 2 - 0.2)], 0.13, 0.11, 6, POLE);
  for (const s of 'br') wall(b, s, w, d, (q) => { for (let i = 0; i < q / 0.5; i++) b.pole('timber', [-q / 2 + 0.25 + i * 0.5, y, 0], [-q / 2 + 0.25 + i * 0.5, h + y - 0.2 + r() * 0.2, 0], 0.13, 0.11, 5, mul('#9a8468', 0.86 + r() * 0.3)); });
  for (const e of [-1, 1]) { const Q = [[-w / 2 - 0.4, h + y - 0.4, e * (d / 2 + 0.6)], [w / 2 + 0.4, h + y - 0.4, e * (d / 2 + 0.6)], [w / 2 + 0.4, h + y + 1.8, 0], [-w / 2 - 0.4, h + y + 1.8, 0]]; b.quad('thatch', ...(e > 0 ? Q : [...Q].reverse()), '#8f9a5a', '#b0b878'); b.quad('thatch', ...(e > 0 ? [...Q].reverse() : Q), '#5a4a34'); }
  for (let i = 0; i < 5; i++) K.barrel(W, -w / 2 + 1 + i * 1.1, -d / 2 + 1, y, false); W.solid(0, -0.6, w, d - 1.4, 4, 0.6);
}
/** A hut of sods with grass on the roof. */
export function sodHut(W, S, o) {
  const { b, r, high } = W, { w, d } = o, h = 1.9, H = h + 1.7; for (const s of 'fbrl') wall(b, s, w, d, (q) => { for (let j = 0; j < 5; j++) b.box('thatch', 0, j * h / 5, 0, q + 0.3 - j * 0.05, h / 5 + 0.02, 0.5, j % 2 ? '#6a5a3c' : '#7f7048', { skip: 'd' }); });
  for (const e of [-1, 1]) { const Q = [[-w / 2 - 0.5, h - 0.2, e * (d / 2 + 0.6)], [w / 2 + 0.5, h - 0.2, e * (d / 2 + 0.6)], [w / 2 + 0.5, H, 0], [-w / 2 - 0.5, H, 0]]; b.quad('thatch', ...(e > 0 ? Q : [...Q].reverse()), '#7f9a4a', '#9ab45c'); } for (const e of [-1, 1]) { const T = [[e * (w / 2 + 0.2), h - 0.1, d / 2 + 0.3], [e * (w / 2 + 0.2), h - 0.1, -d / 2 - 0.3], [e * (w / 2 + 0.2), H, 0]]; b.tri('thatch', ...(e > 0 ? T : T.reverse()), '#6a5a3c'); }
  for (let i = 0; i < (high ? 26 : 10); i++) { const x = (r() - 0.5) * w, z = (r() - 0.5) * d, y = H - Math.abs(z) / (d / 2 + 0.6) * (H - h + 0.2); b.tri('flat', [x - 0.1, y, z], [x + 0.1, y, z], [x, y + 0.4 + r() * 0.3, z], '#6f9a3c', '#a8c860'); }
  wall(b, 'f', w, d, () => { b.quad('planks', [-0.55, 0, 0.3], [0.55, 0, 0.3], [0.55, 1.75, 0.3], [-0.55, 1.75, 0.3], '#6a4a30', '#8a6440'); for (const e of [-1, 1]) b.box('timber', e * 0.65, 0, 0.28, 0.16, 1.85, 0.16, POLE); }); b.cyl('stone', w * 0.3, h, 0, 0.36, 0.3, 2.2, 7, '#8a8478'); W.solid(0, 0, w + 0.4, d + 0.4, 3, 0.4);
}
/** A boat with her keel to the sky, and a door sawn into her side. */
export function upturned(W, S, o) {
  const { b, r } = W, { w, d } = o, n = 14, m = 6, P = (i, j) => { const t = i / n * 2 - 1, a = j / m * Math.PI, q = Math.sqrt(Math.max(0.02, 1 - Math.abs(t) ** 2.6)); return [t * w / 2, 0.5 + Math.sin(a) ** 0.8 * 3.7 * (0.55 + 0.45 * q) + Math.abs(t) ** 4 * 0.5, -Math.cos(a) * d / 2 * q]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.quad('planks', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), mul('#8a6a4a', 0.8 + (j % 2) * 0.24), mul('#8a6a4a', 0.95 + (j % 2) * 0.2)); for (let i = 0; i < n; i++) { const a = P(i, m / 2), c = P(i + 1, m / 2); b.pole('timber', [a[0], a[1] + 0.1, 0], [c[0], c[1] + 0.1, 0], 0.15, 0.15, 5, '#5a4632'); }
  b.box('stone', 0, 0, 0, w * 0.86, 0.6, d * 0.8, '#a49c8c', { skip: 'd' }); b.box('planks', 0, 0, d / 2 - 0.1, 1.9, 2.5, 0.5, '#6f4c30', { skip: 'd' }); b.quad('flat', [-0.65, 0, d / 2 + 0.17], [0.65, 0, d / 2 + 0.17], [0.65, 2, d / 2 + 0.17], [-0.65, 2, d / 2 + 0.17], DARK, '#5a3a22'); b.cyl('stone', w * 0.2, 3.4, 0, 0.3, 0.26, 1.8, 7, '#8a8478'); for (const x of [-3, 3]) b.blob('glow', x, 1.6, d / 2 - 0.05, 0.26, 0.26, 0.08, '#ffc870', '#ffe2a0', r, 0, 8, 5); W.solid(0, 0, w * 0.96, d * 0.94, 4, 0.4);
}
/** A tent of birch bark on poles that stick out at the top. */
export function barkTent(W, S, o) {
  const { b, r, high } = W, q = Math.min(o.w, o.d) / 2 - 0.3, h = q * 1.75, n = high ? 14 : 9, c = pick(r, BIRCH); b.lathe('flat', 0, 0, 0, [[q, 0, mul(c, 0.72)], [q * 0.72, h * 0.3, c], [q * 0.7, h * 0.3, mul(c, 0.8)], [q * 0.44, h * 0.6, c], [q * 0.42, h * 0.6, mul(c, 0.8)], [q * 0.12, h * 0.95, c]], n, c, { cap: false });
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; b.pole('timber', [Math.cos(a) * q * 1.02, 0, Math.sin(a) * q * 1.02], [-Math.cos(a) * q * 0.2, h * 1.18, -Math.sin(a) * q * 0.2], 0.06, 0.04, 5, POLE); } for (let i = 0; i < (high ? 24 : 9); i++) { const a = r() * 6.28, t = r() * 0.8, R = q * (1 - t * 0.92) + 0.03; b.box('flat', Math.cos(a) * R, h * t, Math.sin(a) * R, 0.22, 0.05, 0.22, '#5a4a3c', { skip: '' }); }
  b.quad('flat', [-0.6, 0, q * 0.99], [0.6, 0, q * 0.99], [0.25, 1.9, q * 0.7], [-0.25, 1.9, q * 0.7], DARK, '#4a3020'); W.round(0, 0, q * 0.98, 4);
}
/** A long house: bent poles, and mats or bark over them. o: { w, d, c } */
export function longHouse(W, S, o) {
  const { b, r, high } = W, { w, d } = o, H = d * 0.62, c = o.c || pick(r, MAT), n = Math.max(4, Math.round(w / 1.7)), m = high ? 9 : 6, P = (x, j, s = 1) => { const a = j / m * Math.PI, y = Math.sin(a) ** 0.7 * H * s; return [x, y, -Math.cos(a) * d / 2 * s]; };
  for (let i = 0; i < n; i++) { const x0 = -w / 2 + w * i / n, x1 = x0 + w / n, k = 0.88 + r() * 0.2; for (let j = 0; j < m; j++) b.quad('thatch', P(x0, j + 1), P(x1, j + 1), P(x1, j), P(x0, j), mul(c, k), mul(c, k * 1.06)); for (let j = 0; j < m; j++) b.pole('timber', P(x0, j, 1.02), P(x0, j + 1, 1.02), 0.05, 0.05, 4, POLE); }
  for (const e of [-1, 1]) for (let j = 0; j < m; j++) { const T = [P(e * w / 2, j), P(e * w / 2, j + 1), [e * w / 2, 0, 0]]; b.tri('thatch', ...(e > 0 ? T.reverse() : T), mul(c, 0.82)); } for (const y of [1.2, H * 0.75]) for (const e of [-1, 1]) { const j = y < 2 ? 1.2 : 2.6, A = P(-w / 2, e > 0 ? m - j : j, 1.03), B = P(w / 2, e > 0 ? m - j : j, 1.03); b.pole('timber', A, B, 0.05, 0.05, 4, POLE); }
  b.box('timber', 0, 0, d / 2 + 0.06, 1.7, 2.1, 0.4, POLE, { skip: 'd' }); b.quad('flat', [-0.65, 0, d / 2 + 0.28], [0.65, 0, d / 2 + 0.28], [0.65, 1.85, d / 2 + 0.28], [-0.65, 1.85, d / 2 + 0.28], DARK, '#4a3020'); for (const x of [-w * 0.25, w * 0.25]) b.box('flat', x, H - 0.05, 0, 0.8, 0.12, 0.8, DARK, { skip: 'd' }); W.solid(0, 0, w, d * 0.94, 3.4, 0.4);
}
/** A canoe of birch bark: white, light, and turned up at both ends. */
export function barkCanoe(W, l = 7, up = false) {
  const { b } = W, n = 12, P = (t, e, u) => { const s = t * 2 - 1, q = Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.4)); return [e * l * 0.075 * q * (u ? 1 : 0.5), (u ? 0.62 : 0.03) + Math.abs(s) ** 6 * (u ? 0.6 : 0.24), s * l / 2]; }, f = up ? (p) => [p[0], 0.75 - p[1] * 0.9, p[2]] : (p) => p;
  for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const a = i / n, t = (i + 1) / n, Q = [f(P(a, e, 0)), f(P(t, e, 0)), f(P(t, e, 1)), f(P(a, e, 1))], k = i % 4 ? 1 : 0.86, o = (e > 0) !== up; b.quad('flat', ...(o ? [...Q].reverse() : Q), mul('#efe6d2', k), mul('#fbf5e6', k)); b.quad('flat', ...(o ? Q : [...Q].reverse()), '#a87a4a', '#c0925c'); const G = [f(P(a, 0, 0)), f(P(t, 0, 0)), Q[1], Q[0]]; b.quad('flat', ...(o ? G : [...G].reverse()), '#d9cba8'); b.quad('flat', ...(o ? [...G].reverse() : G), '#a87a4a'); }
  if (!up) for (let i = 1; i < 5; i++) b.box('timber', 0, 0.55, -l * 0.3 + i * l * 0.12, l * 0.11, 0.05, 0.12, '#8a6440', { skip: '' }); W.solid(0, 0, l * 0.17, l, 1);
}
/** A house of mud brick with beams through the wall and a flat roof. */
export function adobe(W, S, o) {
  const { b, r } = W, { w, d } = o, c = o.c || pick(r, S.walls || ADOBE), two = o.floors ? o.floors > 1 : r() < (S.tall ?? 0.2), h = two ? 6 : 3.4, x = r() < 0.5 ? -w * 0.2 : w * 0.2, wood = o.trim || pick(r, S.shutters || ['#5f4028', '#3f6a5a', '#7a4a2c']);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h + 0.5, c, 0.72, 0.92); if (s === 'f' || s === 'b') for (let i = 0; i < q / 0.9; i++) b.cyl('timber', -q / 2 + 0.5 + i * 0.9, h - 0.3, 0.1, 0.09, 0.09, 0.2, 5, POLE); }); b.box('lime', 0, h, 0, w - 0.4, 0.12, d - 0.4, mul(c, 0.86), { skip: 'd' });
  wall(b, 'f', w, d, (q) => { b.box('timber', x, 0, 0.03, 1.5, 2.3, 0.1, wood, { skip: 'bd' }); b.quad('planks', [x - 0.6, 0, 0.1], [x + 0.6, 0, 0.1], [x + 0.6, 2.15, 0.1], [x - 0.6, 2.15, 0.1], mul(wood, 0.6), mul(wood, 0.8)); const X = -x * 1.3; b.box('timber', X, 1.1, 0.12, 1.1, 1.2, 0.3, wood, { skip: 'b' }); if (two) boxBalcony(W, 0, 3.5, Math.min(3.4, q * 0.6), wood); }); W.solid(0, 0, w, d, h + 1, 0.4);
}
/** A closed balcony of turned wood, as in Lima. In a wall frame. */
export function boxBalcony(W, x, y, w, c = '#5f4028') {
  const { b } = W; b.box('timber', x, y, 0.5, w, 0.25, 1, mul(c, 0.8), { skip: 'b' }); b.box('planks', x, y + 0.2, 0.48, w - 0.1, 0.9, 0.9, c, { skip: 'b' }); b.box('flat', x, y + 1.1, 0.44, w - 0.2, 0.9, 0.8, '#2a1c14', { skip: 'b' }); const n = Math.round(w / 0.3); for (let i = 0; i <= n; i++) b.box('timber', x - w / 2 + 0.08 + i * (w - 0.16) / n, y + 1.1, 0.88, 0.07, 0.9, 0.07, i % 4 ? mul(c, 1.25) : c, { skip: '' }); b.box('timber', x, y + 2, 0.52, w + 0.14, 0.16, 1.1, mul(c, 0.8), { skip: 'b' });
}
/** Hills of maize, beans and squash. */
export function sisters(W, x0, z0, nx, nz, free = () => true) {
  const { b, r, high } = W; for (let i = 0; i < nx * nz; i++) { const x = x0 + (i % nx) * 1.9, z = z0 + ((i / nx) | 0) * 1.9; if (!free(x, z, 0.5)) continue; b.blob('flat', x, 0, z, 0.8, 0.32, 0.8, '#6a4c32', '#94724c', r, 0.1, 8, 5); for (let k = 0; k < 3; k++) { const X = x + (k - 1) * 0.28, Z = z + (k % 2) * 0.24, h = 1.6 + r() * 0.5; b.pole('flat', [X, 0.2, Z], [X, h, Z], 0.04, 0.025, 4, '#7f9a3c'); for (let j = 0; j < (high ? 5 : 3); j++) { const a = j * 2.4 + k, y = 0.5 + j * 0.28; b.tri('flat', [X, y, Z], [X + Math.cos(a) * 0.3, y + 0.26, Z + Math.sin(a) * 0.3], [X + Math.cos(a + 0.25) * 0.62, y, Z + Math.sin(a + 0.25) * 0.62], '#5f8a34', '#a4c85a'); b.tri('flat', [X + Math.cos(a + 0.25) * 0.62, y, Z + Math.sin(a + 0.25) * 0.62], [X + Math.cos(a) * 0.3, y + 0.26, Z + Math.sin(a) * 0.3], [X, y, Z], '#4a7028'); } b.pole('flat', [X, h, Z], [X + 0.1, h + 0.3, Z], 0.05, 0.02, 4, '#e8cf7a'); } if (i % 3 === 0) b.blob('flat', x + 0.6, 0.22, z + 0.5, 0.26, 0.2, 0.26, '#c9702a', '#f0a24a', r, 0.05, 8, 5); }
}
/** Tall dark spruces, a bent oak of the dunes, and a tree cactus. */
export const NORTHERN = [
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.24, 0, '#4b3726'], [0.12, 2, '#6b5038']], 6, '#6b5038', { cap: false }); const n = hi ? 6 : 4; for (let i = 0; i < n; i++) { const y = 1 + i * 7 / n, q = 1.9 * (1 - i / n) + 0.24; b.lathe('flat', 0, y, 0, [[q, 0, '#1f3d2a'], [q * 0.55, 0.9, '#3a6644'], [0.05, 2.1, '#5a8a5c']], hi ? 9 : 6, '#3a6644', { cap: false }); } },
  (b, r, hi) => { b.pole('flat', [0, 0, 0], [0.9, 2.2, 0.1], 0.24, 0.16, 6, '#6b5a48'); b.pole('flat', [0.9, 2.2, 0.1], [2.1, 3.1, 0.2], 0.16, 0.08, 5, '#6b5a48'); for (let i = 0; i < (hi ? 6 : 4); i++) b.blob('flat', 0.4 + i * 0.6, 2.9 + (i % 2) * 0.4, (r() - 0.5) * 1.2, 1.1, 0.6, 1, '#3a5a2e', '#8aa858', r, 0.24, 7, 5); },
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.2, 0, '#8a8a7c'], [0.14, 3, '#d8d4c4'], [0.05, 5.4, '#efeadb']], 6, '#d8d4c4', { cap: false }); for (let i = 0; i < (hi ? 7 : 4); i++) b.blob('flat', (r() - 0.5) * 1.6, 3.2 + i * 0.42, (r() - 0.5) * 1.6, 0.95, 0.75, 0.95, '#6f8f3a', '#b8cc6a', r, 0.26, 7, 5); },
  (b, r, hi) => { const c = ['#4a6a3c', '#86a45c']; b.lathe('flat', 0, 0, 0, [[0.3, 0, '#6a6a4a'], [0.34, 1, c[0]], [0.3, 4.4, c[1]], [0.05, 4.8, c[1]]], 8, c[1]); for (const [e, y, h] of [[1, 1.7, 1.6], [-1, 2.3, 1.3], [0.4, 1.3, 1.9]]) { b.pole('flat', [0, y, 0], [e * 0.9, y + 0.3, e * 0.2], 0.18, 0.2, 7, c[0]); b.pole('flat', [e * 0.9, y + 0.2, e * 0.2], [e * 0.95, y + h, e * 0.2], 0.22, 0.18, 7, c[1]); } },
];
/** The trees of the hot shore, and after them the cactus: number 4 and up. */
export const DRYLAND = [...TREES.slice(0, 4), NORTHERN[3]];
export { shade, fire, POLE, P2, pick };
