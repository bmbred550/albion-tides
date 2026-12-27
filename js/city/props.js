/** Street furniture, wharf gear, boats and ships. All in metres, written into a Batch. */
import * as Beast from '../world/beasts.js';
import { mul } from '../gfx/batch.js';
import { lantern } from './kit.js';
import { modelled } from './pack.js';

const TM = '#6b4c30';
export const barrel = modelled((W, x, z, y = 0, solid = true) => {
  const { b, r } = W, c = ['#a8713f', '#97683d', '#b57f49'][(r() * 3) | 0], n = W.high ? 9 : 7;
  b.lathe('planks', x, y, z, [[0.3, 0], [0.39, 0.3], [0.39, 0.62], [0.31, 0.92]], n, c);
  for (const h of [0.14, 0.72]) b.lathe('flat', x, y + h, z, [[0.365, 0], [0.385, 0.09]], n, '#37302c', { cap: false });
  if (solid && y === 0) W.round(x, z, 0.42, 1);
}, () => 'barrel', (x, z, y = 0) => [x, z, y, null]);
export const crate = modelled((W, x, z, s = 1, y = 0, turn = 0) => {
  const { b } = W, c = '#c79a63', e = '#8d6538';
  b.at(x, y, z, turn, () => {
    b.box('planks', 0, 0, 0, s, s, s, c, { grad: 0.75 });
    for (const a of [0, 1, 2, 3]) b.at(0, 0, 0, a * Math.PI / 2, () => { const h = s / 2, t = 0.1 * s; b.beam('timber', -h, t / 2, h, t / 2, t, 0.03, e, h); b.beam('timber', -h, s - t / 2, h, s - t / 2, t, 0.03, e, h); b.beam('timber', -h + t / 2, 0, -h + t / 2, s, t, 0.03, e, h); b.beam('timber', h - t / 2, 0, h - t / 2, s, t, 0.03, e, h); b.beam('timber', -h, 0, h, s, t, 0.025, e, h); });
    if (y === 0) W.solid(0, 0, s, s, s);
  });
}, () => 'crate', (x, z, s = 1, y = 0, turn = 0) => [x, z, y, turn, s]);
export const sack = modelled((W, x, z, y = 0, c = '#dcc59a') => { W.b.blob('flat', x, y + 0.32, z, 0.34, 0.36, 0.3, mul(c, 0.55), c, W.r, 0.1, 7, 5); W.b.blob('flat', x, y + 0.7, z, 0.1, 0.1, 0.1, c, c, W.r, 0.2, 5, 3); }, () => 'sack', (x, z, y = 0) => [x, z, y, null]);
export const bench = modelled((W, x, z, table = false) => {
  const { b } = W;
  if (table) { b.box('planks', x, 0.72, z, 2, 0.09, 0.8, '#b98a57', { skip: '', turn: true }); for (const s of [-0.75, 0.75]) b.box('timber', x + s, 0, z, 0.12, 0.72, 0.6, TM); b.lathe('flat', x - 0.4, 0.81, z, [[0.08, 0], [0.09, 0.2]], 7, '#8e8b86'); b.lathe('flat', x + 0.35, 0.81, z + 0.1, [[0.08, 0], [0.09, 0.2]], 7, '#b98a4a'); b.blob('flat', x, 0.86, z - 0.1, 0.18, 0.1, 0.14, '#a3702c', '#f0c678', W.r, 0, 6, 4); }
  for (const s of table ? [-0.8, 0.8] : [0]) { b.box('planks', x, 0.42, z + s, 1.9, 0.08, 0.34, '#a87a4b', { skip: '', turn: true }); for (const q of [-0.7, 0.7]) b.box('timber', x + q, 0, z + s, 0.1, 0.42, 0.28, TM); }
  W.solid(x, z, 2, table ? 2 : 0.5, 1);
}, (x, z, table) => (table ? 'table' : 'bench'), (x, z) => [x, z]);
export const cannon = modelled((W, x, z, turn) => {
  const { b } = W;
  b.at(x, 0, z, turn, () => {
    b.box('timber', 0, 0.28, -0.1, 0.55, 0.34, 1.4, '#7a4a30', { skip: '' });
    for (const s of [-1, 1]) for (const q of [-0.5, 0.45]) b.at(s * 0.36, 0.26, q, Math.PI / 2, () => b.at(0, 0, -0.06, 0, () => b.cyl('flat', 0, 0, 0, 0.25, 0.25, 0.12, 9, '#4b3222'), Math.PI / 2));
    b.at(0, 0.82, -0.75, 0, () => b.lathe('flat', 0, 0, 0, [[0.08, -0.16], [0.24, 0], [0.24, 0.35], [0.19, 0.4], [0.15, 1.75], [0.2, 1.8], [0.2, 1.95], [0.12, 1.96]], 10, '#3b3d42'), Math.PI / 2 - 0.08);
    W.round(0, 0, 0.75, 1);
  });
}, () => 'cannon', (x, z, turn) => [x, z, 0, turn]);
export const anchorProp = modelled((W, x, z, turn) => {
  const { b } = W, c = '#34373c';
  b.at(x, 0, z, turn, () => { b.at(0, 1.25, 0, 0, () => {
    b.beam('flat', 0, -1.2, 0, 1.3, 0.17, 0.17, c, -0.08); b.beam('timber', -1, 1, 1, 1, 0.24, 0.24, TM, -0.12);
    for (const s of [-1, 1]) { let p = [0, -1.2]; for (let i = 1; i <= 4; i++) { const a = i / 4 * 1.15, q = [s * Math.sin(a) * 1.15, -0.05 - Math.cos(a) * 1.15]; b.beam('flat', p[0], p[1], q[0], q[1], 0.17, 0.17, c, -0.08); p = q; } b.beam('flat', p[0] - s * 0.3, p[1] + 0.05, p[0] + s * 0.1, p[1] + 0.35, 0.3, 0.1, c, -0.05); }
    b.at(0, 1.45, 0, 0, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = (i + 1) / 8 * 6.283; b.beam('flat', Math.sin(a) * 0.2, Math.cos(a) * 0.2, Math.sin(d) * 0.2, Math.cos(d) * 0.2, 0.07, 0.07, c, -0.03); } });
  }, -0.32); W.solid(0, 0, 2, 0.8, 2); });
}, () => 'anchor', (x, z, turn) => [x, z, 0, turn]);
export const topiary = modelled((W, x, z, s = 1, tall = false) => {
  const { b, r } = W; b.lathe('flat', x, 0, z, [[0.34 * s, 0], [0.44 * s, 0.5 * s]], 8, '#b0643f'); b.cyl('timber', x, 0.4 * s, z, 0.07, 0.06, 0.8 * s, 5, TM);
  if (tall) b.lathe('flat', x, 0.7 * s, z, [[0.1, 0, '#33502a'], [0.7 * s, 0.35 * s, '#48692f'], [0.06, 2.6 * s, '#8aa84a']], 9, '#48692f'); else b.blob('flat', x, 1.6 * s, z, 0.7 * s, 0.7 * s, 0.7 * s, '#33502a', '#8aa84a', r, 0.05, 9, 6);
  W.round(x, z, 0.5 * s, 2);
}, (x, z, s, tall) => (tall ? 'topiary-tall' : 'topiary'), (x, z, s = 1) => [x, z, 0, null, s]);
export function clothBolts(W, x, y, z, w) {
  const { b, r } = W, cs = ['#a62f3f', '#2f6a8a', '#d9a53a', '#5a7f45', '#7a3f82', '#e8ddc4', '#c75b2e'], n = Math.round(w / 0.27);
  for (let i = 0; i < n; i++) b.cyl('flat', x - w / 2 + w * (i + 0.5) / n, y, z, 0.12, 0.12, 0.7 + r() * 0.6, 7, cs[(i * 3 + ((r() * 2) | 0)) % cs.length]);
}
export function fenceRun(W, x0, z0, x1, z1, { h = 1.1, solid = true, c = '#9b7a52' } = {}) {
  const { b, r } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / 2));
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => {
    for (let i = 0; i <= n; i++) b.box('timber', -L / 2 + L * i / n, 0, 0, 0.13, h + r() * 0.15, 0.13, c);
    for (const y of [h * 0.35, h * 0.78]) b.beam('timber', -L / 2, y, L / 2, y + (r() - 0.5) * 0.08, 0.13, 0.06, c, -0.03), b.at(0, 0, 0, Math.PI, () => b.beam('timber', -L / 2, y, L / 2, y, 0.13, 0.03, c, 0));
    if (solid) W.solid(0, 0, L + 0.1, 0.25, h, 0, false);
  });
}
export function gardenWall(W, x0, z0, x1, z1, h = 2.2, mat = 'brick') {
  const { b } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0);
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => { b.box(mat, 0, 0, 0, L, h, 0.4, '#fff', { grad: 0.7 }); b.box('stone', 0, h, 0, L + 0.1, 0.16, 0.6, '#fff1d6', { skip: '' }); W.solid(0, 0, L, 0.4, h); });
}
export const hay = modelled((W, x, z, s = 1) => {
  const { b, r } = W; b.lathe('thatch', x, 0, z, [[1.5 * s, 0, '#cfae72'], [1.75 * s, 0.9 * s], [1.5 * s, 1.6 * s], [0.5 * s, 2.5 * s], [0.05, 2.7 * s]], 12, '#fff'); b.cyl('timber', x, 2.4 * s, z, 0.05, 0.04, 0.8, 4, TM);
  for (let i = 0; i < 4; i++) b.blob('thatch', x + Math.sin(i * 1.9) * 1.9 * s, 0.12, z + Math.cos(i * 1.9) * 1.9 * s, 0.5, 0.2, 0.4, '#c9a868', '#fff', r, 0.3, 6, 4); W.round(x, z, 1.75 * s, 2.4);
}, () => 'haystack', (x, z, s = 1) => [x, z, 0, null, s]);
export function wheel(b, x, y, z, R, c = '#7a5534') {
  b.at(x, y, z, Math.PI / 2, () => {
    const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = (i + 1) / n * 6.283; b.beam('timber', Math.sin(d) * R, Math.cos(d) * R, Math.sin(a) * R, Math.cos(a) * R, 0.13, 0.1, c, -0.05); b.at(0, 0, 0, Math.PI, () => b.beam('timber', Math.sin(d) * R, Math.cos(d) * R, Math.sin(a) * R, Math.cos(a) * R, 0.13, 0.05, c, 0)); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; b.beam('timber', -Math.sin(a) * R, -Math.cos(a) * R, Math.sin(a) * R, Math.cos(a) * R, 0.08, 0.07, c, -0.035); }
    b.at(0, 0, -0.12, 0, () => b.cyl('timber', 0, 0, 0, 0.12, 0.12, 0.24, 7, c), Math.PI / 2);
  });
}
export const cart = modelled((W, x, z, turn, load = 'hay', withHorse = false) => {
  const { b, r } = W;
  b.at(x, 0, z, turn, () => {
    for (const s of [-1, 1]) wheel(b, s * 0.85, 0.62, 0, 0.62);
    b.box('planks', 0, 0.72, 0, 1.35, 0.1, 2.5, '#b48655', { skip: '' });
    for (const s of [-1, 1]) { b.box('planks', s * 0.68, 0.8, 0, 0.07, 0.5, 2.5, '#a97b4b', { skip: '' }); b.pole('timber', [s * 0.45, 0.76, 1.2], [s * 0.42, withHorse ? 0.95 : 0.12, 3.4], 0.05, 0.04, 5, '#8a6238'); }
    b.box('planks', 0, 0.8, -1.22, 1.3, 0.5, 0.07, '#a97b4b', { skip: '' });
    if (load === 'hay') { b.blob('thatch', 0, 1.2, 0, 0.85, 0.75, 1.35, '#c9a868', '#fff', r, 0.12, 9, 6); } else if (load === 'barrels') { for (const q of [-0.75, 0.05, 0.8]) barrel(W, 0, q, 0.82, false); } else { for (let i = 0; i < 6; i++) sack(W, (i % 2 - 0.5) * 0.6, -0.8 + ((i / 2) | 0) * 0.75, 0.8); sack(W, 0, -0.3, 1.25); }
    W.solid(0, withHorse ? 1.4 : 0, 1.9, withHorse ? 5.4 : 2.7, 2);
    if (withHorse) horse(W, 0, 2.9, 0, '#8a5a36');
  });
}, (x, z, turn, load = 'hay', horse) => (horse ? '' : `cart-${load}`), (x, z, turn) => [x, z, 0, turn]);
export function horse(W, x, z, turn, c = '#6d472c') { W.b.at(x, 0, z, turn, () => Beast.horse(W.b, c)); }
export const stall = modelled((W, x, z, turn, i) => {
  const { b, r } = W, C = [['#b63d2e', '#f7e8c6'], ['#2f6a80', '#f3e6c4'], ['#5f8040', '#f4e8c8'], ['#d1902f', '#f9efd4'], ['#7d3b62', '#f2e2c6'], ['#c2562c', '#efe0ba']][i % 6];
  b.at(x, 0, z, turn, () => {
    const w = 3.6, d = 2.2;
    for (const sx of [-1, 1]) { b.box('timber', sx * w / 2, 0, d / 2, 0.12, 2.35, 0.12, TM); b.box('timber', sx * w / 2, 0, -d / 2, 0.12, 2.75, 0.12, TM); }
    for (const [z0, y0, z1, y1] of [[1.65, 2.2, 0, 3.1], [-1.5, 2.45, 0, 3.1]]) { const n = 8; for (let k = 0; k < n; k++) { const x0 = -w / 2 - 0.25 + (w + 0.5) * k / n, x1 = x0 + (w + 0.5) / n, c = C[k % 2]; if (z0 > 0) { b.quad('cloth', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], mul(c, 0.95), c); b.quad('cloth', [x0, y0 - 0.25, z0], [x1, y0 - 0.25, z0], [x1, y0, z0], [x0, y0, z0], mul(c, 0.8), c); } else b.quad('cloth', [x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], mul(c, 0.9), c); } }
    b.box('planks', 0, 0.78, 0.55, w, 0.09, 1.15, '#bf935f', { skip: '', turn: true }); b.quad('cloth', [-w / 2, 0.1, 1.13], [w / 2, 0.1, 1.13], [w / 2, 0.86, 1.13], [-w / 2, 0.86, 1.13], mul(C[0], 0.6), C[0]); for (const s of [-1, 1]) b.at(s * w / 2, 0, 0.55, s * Math.PI / 2, () => b.quad('cloth', [-0.56, 0.1, 0], [0.56, 0.1, 0], [0.56, 0.86, 0], [-0.56, 0.86, 0], mul(C[0], 0.5), mul(C[0], 0.85)));
    // tilted tray, five kinds of ware
    const kind = i % 5;
    if (kind === 0) for (let k = 0; k < 5; k++) { const c = ['#c94434', '#e8a53a', '#86a441', '#e9d9a0', '#8d3f63'][k], px = -1.4 + k * 0.7; b.box('planks', px, 0.88, 0.55, 0.62, 0.16, 0.9, '#8d6338'); for (let q = 0; q < (W.high ? 9 : 5); q++) b.blob('flat', px - 0.18 + (q % 3) * 0.18, 1.08, 0.28 + ((q / 3) | 0) * 0.26, 0.11, 0.11, 0.11, mul(c, 0.55), c, r, 0, 5, 4); }
    else if (kind === 1) clothBolts(W, 0, 0.87, 0.3, 3.2);
    else if (kind === 2) for (let k = 0; k < 9; k++) b.blob('flat', -1.5 + (k % 5) * 0.72 + (k > 4 ? 0.3 : 0), 0.98, 0.3 + (k > 4 ? 0.5 : 0), 0.3, 0.16, 0.18, '#9b672a', '#f2ca7c', r, 0.05, 7, 4);
    else if (kind === 3) for (let k = 0; k < 10; k++) { const c = '#a9bcc4'; b.blob('flat', -1.5 + (k % 5) * 0.72, 0.93, 0.3 + ((k / 5) | 0) * 0.5, 0.3, 0.07, 0.11, '#5d7682', c, r, 0, 7, 4); }
    else for (let k = 0; k < 8; k++) b.lathe('flat', -1.45 + (k % 4) * 0.95, 0.87, 0.3 + ((k / 4) | 0) * 0.5, [[0.1, 0], [0.2, 0.16], [0.09, 0.4], [0.12, 0.46]], 8, ['#b0683f', '#4f7f88', '#d6c393', '#7d8f56'][k % 4]);
    lantern(W, w / 2 - 0.35, 2.0, 1.3);
    Object.assign(W.solid(0, 0.35, w + 0.1, 1.9, 1.1, 0.45), { cam: 3.1 }); W.folkSpots.push([...W.world(0, 0, -0.85), W.yaw()]);
  });
}, (x, z, turn, i) => `stall-${i % 6}`, (x, z, turn) => [x, z, 0, turn]);
export const conduit = modelled((W, x, z) => { // little octagonal water house with basins
  const { b } = W, c = '#fff1d4';
  b.at(x, 0, z, 0, () => {
    b.lathe('stone', 0, 0, 0, [[2.5, 0], [2.5, 0.22]], 8, c, { flat: true }); b.lathe('stone', 0, 0.2, 0, [[2.05, 0], [2.05, 0.62], [1.75, 0.62], [1.75, 0.3]], 8, c, { flat: true, cap: false }); b.lathe('flat', 0, 0.6, 0, [[1.76, 0]].concat([[1.75, 0.001]]), 8, '#4f8792');
    b.lathe('stone', 0, 0.2, 0, [[0.85, 0], [0.75, 1.9], [1.1, 2.15], [1.1, 2.4]], 8, c, { flat: true }); for (let i = 0; i < 4; i++) b.at(0, 1.35, 0, i * Math.PI / 2, () => { b.blob('flat', 0, 0, 0.8, 0.17, 0.17, 0.14, '#9a7a35', '#e8c15c', W.r, 0, 7, 5); b.pole('flat', [0, -0.05, 0.9], [0, -0.62, 1.22], 0.03, 0.045, 5, '#d6eef0'); });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; b.cyl('stone', Math.sin(a) * 0.72, 2.55, Math.cos(a) * 0.72, 0.13, 0.11, 1.3, 7, c); } b.lathe('lead', 0, 3.85, 0, [[1.25, 0], [0.9, 0.55], [0.3, 1.05], [0.05, 1.9]], 8, '#a7cdc6', { flat: true }); b.lathe('flat', 0, 2.55, 0, [[0.4, 0], [0.28, 0.75], [0.05, 1]], 8, '#d8b765'); b.blob('flat', 0, 5.8, 0, 0.13, 0.13, 0.13, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
    W.round(0, 0, 2.5, 2.5);
  });
}, () => 'conduit', (x, z) => [x, z]);
export const crane = modelled((W, x, z, turn) => {
  const { b } = W, c = '#7a5535';
  b.at(x, 0, z, turn, () => {
    b.box('stone', 0, 0, 0, 3.4, 0.5, 3, '#e2d2b2'); b.box('planks', 0, 0.5, -0.2, 2.8, 3.3, 2.2, '#b98c5c', { grad: 0.75 }); b.quad('roof', [-1.8, 3.6, 1.2], [1.8, 3.6, 1.2], [1.8, 5, -0.2], [-1.8, 5, -0.2], '#e8d0c0'); b.quad('roof', [1.8, 3.6, -1.6], [-1.8, 3.6, -1.6], [-1.8, 5, -0.2], [1.8, 5, -0.2], '#e8d0c0'); for (const s of [-1, 1]) b.at(s * 1.4, 0, -0.2, s * Math.PI / 2, () => b.tri('planks', [-1.1, 3.8, 0], [1.1, 3.8, 0], [0, 4.9, 0], '#a87d50'));
    for (const s of [-1, 1]) wheel(b, s * 1.55, 2.1, -0.2, 1.5, '#8d6540');
    b.pole('timber', [0, 3.4, 0.6], [0, 8.4, 5.8], 0.24, 0.16, 7, c); b.pole('timber', [0, 4.6, 0], [0, 6.6, 3.8], 0.13, 0.1, 6, c); b.pole('timber', [0, 0.5, 1.4], [0, 4.7, 2], 0.18, 0.16, 6, c);
    b.pole('flat', [0, 8.3, 5.7], [0, 2.2, 5.7], 0.025, 0.025, 3, '#3a2c1d'); b.box('planks', 0, 1.2, 5.7, 1, 0.9, 1, '#c79a63', { skip: '' }); for (const s of [-1, 1]) b.pole('flat', [s * 0.45, 2.1, 5.7], [0, 2.7, 5.7], 0.02, 0.02, 3, '#3a2c1d');
    W.solid(0, 0, 3.4, 3.2, 5);
  });
}, () => 'crane', (x, z, turn) => [x, z, 0, turn]);
export const netRack = modelled((W, x, z, turn) => {
  const { b } = W; b.at(x, 0, z, turn, () => { for (const s of [-1.8, 1.8]) { b.box('timber', s, 0, 0, 0.12, 2, 0.12, TM); } b.beam('timber', -2, 1.95, 2, 1.95, 0.1, 0.1, TM, -0.05); for (let i = 0; i < 14; i++) b.pole('flat', [-1.7 + i * 0.26, 1.95, 0], [-1.8 + i * 0.27 + (i % 2 ? 0.25 : -0.2), 0.35 + (i % 3) * 0.12, 0.25], 0.015, 0.015, 3, '#8a7a58'); for (let i = 0; i < 7; i++) b.pole('flat', [-1.8, 1.75 - i * 0.2, 0.03 + i * 0.03], [1.8, 1.72 - i * 0.2, 0.03 + i * 0.03], 0.013, 0.013, 3, '#8a7a58'); for (let i = 0; i < 6; i++) b.blob('flat', -1.6 + i * 0.6, 0.42, 0.26, 0.09, 0.09, 0.09, '#b5522f', '#e08a4c', W.r, 0, 5, 3); W.solid(0, 0.1, 4, 0.5, 2, 0, false); });
}, () => 'net-rack', (x, z, turn) => [x, z, 0, turn]);
export const ropeCoil = modelled((W, x, z) => { for (let i = 0; i < 3; i++) W.b.lathe('flat', x, i * 0.1, z, [[0.42 - i * 0.05, 0], [0.46 - i * 0.05, 0.05], [0.42 - i * 0.05, 0.1]], 10, i % 2 ? '#b99a66' : '#a5875a', { cap: i === 2 }); W.round(x, z, 0.45, 0.4, false); }, () => 'rope-coil', (x, z) => [x, z, 0, null]);
export const bollard = modelled((W, x, z) => { W.b.lathe('timber', x, 0, z, [[0.2, 0], [0.18, 0.65], [0.26, 0.72], [0.24, 0.9]], 7, '#6b4a30'); W.round(x, z, 0.25, 0.9, false); }, () => 'bollard', (x, z) => [x, z, 0, null]);
export function laundry(W, x0, z0, x1, z1, y = 4.6) {
  const { b, r } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0);
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => { b.rope([-L / 2, y, 0], [L / 2, y, 0], 0.3, '#cfc4a8', 0.015, 5); const n = Math.floor(L / 1.15); for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * L / n, t = (x + L / 2) / L, yy = y - 1.2 * t * (1 - t), w = 0.55 + r() * 0.4, h = 0.7 + r() * 0.6, c = ['#f7f0e0', '#e9d5b5', '#a9c3cc', '#d99a86', '#f3e6c6'][(r() * 5) | 0]; b.quad('cloth', [x - w / 2, yy - h, 0.06], [x + w / 2, yy - h, 0.1], [x + w / 2, yy, 0], [x - w / 2, yy, 0], mul(c, 0.8), c); } });
}
/** Bunting between two points. */
export function bunting(W, x0, y0, z0, x1, y1, z1) {
  const { b } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), cs = ['#c2392e', '#f2d388', '#2f6a80', '#6b8f45', '#f7ecd2'];
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => { b.rope([-L / 2, y0, 0], [L / 2, y1, 0], 1, '#e6dabd', 0.018, 10); const n = Math.round(L / 0.8); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -L / 2 + L * t, y = y0 + (y1 - y0) * t - 4 * t * (1 - t); b.tri('cloth', [x, y - 0.55, 0], [x + 0.26, y, 0], [x - 0.26, y, 0], cs[i % 5], cs[i % 5]); } });
}
export function gravestone(W, x, z) { const { b, r } = W, h = 0.7 + r() * 0.4; b.at(x, -0.04, z, (r() - 0.5) * 0.4, () => { b.box('stone', 0, 0, 0, 0.6, h, 0.16, '#e6dbc0', { grad: 0.7 }); b.at(0, h, 0, 0, () => b.cyl('stone', 0, -0.08, 0, 0.3, 0.3, 0.16, 10, '#e6dbc0'), Math.PI / 2); }, (r() - 0.5) * 0.12); W.round(x, z, 0.35, 1, false); }

/** Trees are instanced: returns painter functions for three kinds at the origin. */
export const TREES = [
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.42, 0, '#4b3726'], [0.26, 0.6, '#6b5038'], [0.2, 3, '#7a5d41']], 7, '#6b5038', { cap: false }); for (const [x, y, z, s] of [[0, 4.6, 0, 2.1], [1.25, 3.9, 0.5, 1.35], [-1.2, 4, -0.4, 1.45], [0.2, 3.8, -1.25, 1.3], [-0.3, 3.7, 1.25, 1.3], [0.3, 6.1, 0.2, 1.3]]) b.blob('flat', x, y, z, s, s * 0.86, s, '#33491f', '#a9b550', r, 0.2, hi ? 9 : 6, hi ? 6 : 4); },
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.34, 0, '#4b3726'], [0.2, 0.7, '#6b5038'], [0.14, 2.6, '#7a5d41']], 7, '#6b5038', { cap: false }); for (const [x, y, z, s] of [[0, 3.6, 0, 1.55], [0.8, 3, 0.5, 1.05], [-0.8, 3.1, 0.3, 1.1], [0, 3, -0.9, 1.05]]) b.blob('flat', x, y, z, s, s * 0.9, s, '#40602a', '#c2c65e', r, 0.22, hi ? 9 : 6, hi ? 6 : 4); if (hi) for (let i = 0; i < 18; i++) { const a = r() * 6.28, p = 0.4 + r() * 1.5; b.blob('flat', Math.sin(a) * Math.sin(p) * 1.62, 3.55 + Math.cos(p) * 1.45, Math.cos(a) * Math.sin(p) * 1.62, 0.1, 0.1, 0.1, '#a3281f', '#e8553d', r, 0, 4, 2); } },
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.26, 0, '#4b3726'], [0.17, 1.6, '#6b5038']], 6, '#6b5038', { cap: false }); for (const [y, s, h] of [[1.2, 0.9, 2.4], [2.6, 1.05, 3], [4.8, 0.75, 3]]) b.blob('flat', 0, y + h / 2, 0, s, h * 0.62, s, '#2f4a28', '#7f9a48', r, 0.16, hi ? 9 : 7, hi ? 7 : 5); },
];

/* ------------------------------------------------------------------ water craft */
export function rowBoat(b, x, z, turn, c = '#a87245', y = -2.6) {
  b.at(x, y, z, turn, () => {
    const L = 4.2, n = 8, sec = (t) => { const w = 0.85 * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.16 + t * 0.84)), 0.6), sh = 0.55 + 0.25 * (2 * t - 1) ** 2; return [[0, -0.2], [w * 0.7, -0.08], [w, sh]].map(([a, h]) => [a, h, -L / 2 + L * t]); };
    for (let i = 0; i < n; i++) { const A = sec(i / n), B = sec((i + 1) / n); for (let j = 0; j < 2; j++) { const cc = j ? c : '#5a3d26'; b.quad('planks', A[j], B[j], B[j + 1], A[j + 1], mul(cc, 0.8), cc); const m = (p) => [-p[0], p[1], p[2]]; b.quad('planks', m(B[j]), m(A[j]), m(A[j + 1]), m(B[j + 1]), mul(cc, 0.8), cc); b.quad('planks', B[j], A[j], A[j + 1], B[j + 1], '#7a5636'); b.quad('planks', m(A[j]), m(B[j]), m(B[j + 1]), m(A[j + 1]), '#7a5636'); } }
    for (const q of [-1, 0.1, 1]) b.box('planks', 0, 0.28, q, 1.45, 0.07, 0.3, '#c79a63', { skip: '', turn: true }); for (const s of [-1, 1]) b.pole('timber', [s * 0.35, 0.42, -1.4], [s * 0.45, 0.42, 1.5], 0.035, 0.035, 5, '#d0a870');
  });
}
