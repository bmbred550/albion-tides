/** Stonework that Lisbon, Seville and Paris share: a cathedral with two towers and a round window, a round window by itself, and what lies across a river. */
import { mul } from '../gfx/batch.js';
import { wall, panel, door, battlements, gableRoofZ } from './kit.js';
import { archWindow, archBand, archFill, P2 } from './southern.js';

const GLASS = ['#2f5f9a', '#a83a3a', '#3f7f9a', '#c9932f'];
/** A round window, in a wall frame. */
export function rose(W, x, y, q, c, n = 12) {
  const { b } = W, seg = W.high ? 24 : 14; b.at(x, y, 0.06, 0, () => {
    b.at(0, 0, 0, 0, () => { b.lathe('flat', 0, 0, 0, [[q, 0], [q, 0.05]], seg, '#26344e'); b.lathe('stone', 0, 0, 0, [[q + 0.35, 0], [q + 0.35, 0.22], [q, 0.26], [q, 0]], seg, c, { cap: false }); }, P2);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, g = GLASS[i % 4], s = q * 2.4 / n; b.blob('flat', Math.cos(a) * q * 0.72, Math.sin(a) * q * 0.72, 0.06, s * 0.8, s * 0.8, 0.05, g, mul(g, 1.5), W.r, 0, 8, 4); b.pole('stone', [Math.cos(a + 0.26) * q * 0.26, Math.sin(a + 0.26) * q * 0.26, 0.1], [Math.cos(a + 0.26) * q, Math.sin(a + 0.26) * q, 0.1], 0.06, 0.07, 4, c); }
    b.blob('flat', 0, 0, 0.07, q * 0.22, q * 0.22, 0.06, '#8a2f3a', '#e8b84a', W.r, 0, 9, 4); });
}
/** A cathedral with two square towers in front. o: { w, d, h, T (tower), H (its height), c, trim, roof, top: 'battle' | 'flat', doors, spire, butt: flying buttresses, glow: brighter, for a front that never sees the sun } */
export function twinTowers(W, o) {
  const { b } = W, { w, d, h, T, H, glow = 1, roof, roofMat = 'roof', top = 'flat', doors = 1, spire = 0, butt = false, kings = false, shape = 'point' } = o, f = d / 2, mid = w - T * 2, c = mul(o.c, glow), trim = mul(o.trim, glow);
  for (const s of 'brl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h, c, 0.78, 0.97); const n = Math.max(2, Math.round(q / 5)); if (s !== 'b') for (let i = 0; i < n; i++) archWindow(W, -q / 2 + q * (i + 0.5) / n, h * 0.42, 1.5, h * 0.46, { shape, rise: 1, frame: trim }); });
  gableRoofZ(W, w - 2, d - T, h, w * 0.42, { mat: roofMat, c: roof, over: 0, eave: 0.4, sag: 0, n: 2, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) });
  if (butt) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -d / 2 + 3 + i * (d - T - 4) / 4; b.box('stone', e * (w / 2 + 3), 0, z, 1.2, h * 0.86, 1, c); b.pole('stone', [e * (w / 2 + 3), h * 0.84, z], [e * (w / 2 - 0.2), h * 0.98, z], 0.3, 0.3, 5, trim); b.lathe('stone', e * (w / 2 + 3), h * 0.86, z, [[0.6, 0], [0.03, 2.4]], 4, trim, { flat: true }); }
  if (spire) b.at(0, h + w * 0.36, -d * 0.16, 0, () => { b.lathe('lead', 0, 0, 0, [[1.3, 0], [1.1, 2], [0.7, 2.4], [0.05, spire]], 8, '#8b9aa2', { flat: true }); });
  for (const e of [-1, 1]) b.at(e * (w / 2 - T / 2 + 0.4), 0, f - T / 2 + 1, 0, () => {
    for (const s of 'fbrl') wall(b, s, T, T, () => { panel(b, 'stone', 0, 0, T, H, c, 0.8, 1); for (const y of [h * 0.55, h, H - 0.4]) b.box('stone', 0, y, 0.08, T + 0.3, 0.35, 0.3, trim, { skip: 'b' }); for (const x of [-T * 0.2, T * 0.2]) archWindow(W, x, h + 1.2, T * 0.24, H - h - 2.6, { shape, rise: T * 0.16, frame: trim, lit: false }); if (s !== 'b') archWindow(W, 0, h * 0.64, 1.1, h * 0.3, { shape, rise: 0.7, frame: trim }); for (const x of [-T / 2, T / 2]) b.box('stone', x, 0, 0.1, 0.8, H - 0.4, 0.5, mul(c, 1.03), { skip: 'bd' }); });
    if (top === 'battle') battlements(b, T, T, H, c, 'stone', 1, 1); else { b.box('stone', 0, H, 0, T + 0.7, 0.5, T + 0.7, trim, { skip: '' }); for (const s of 'fbrl') wall(b, s, T, T, () => { b.box('stone', 0, H + 1.2, 0, T + 0.4, 0.2, 0.3, trim, { skip: '' }); for (let i = 0; i < 6; i++) b.box('stone', -T / 2 + T * i / 5, H + 0.5, 0, 0.18, 0.8, 0.2, trim); }); }
    W.solid(0, 0, T + 0.6, T + 0.6, H, 0.3); });
  b.at(0, 0, f + 0.4, 0, () => { panel(b, 'stone', 0, 0, mid + 0.6, h + 2.4, c, 0.8, 1); b.box('stone', 0, h + 2.2, 0, mid + 0.6, 0.6, 1, trim, { skip: '' }); rose(W, 0, h * 0.74, Math.min(mid * 0.4, h * 0.2), trim); });
  b.at(0, 0, f + 1.08, 0, () => { // the doors, each deep in its arches
    for (const x of doors === 3 ? [-1, 0, 1] : [0]) { const px = x * (w / 2 - T / 2 + 0.4), z = x ? 0 : -0.5; b.at(px, 0, z, 0, () => { const q = doors === 3 ? 2.6 : 2.8; for (let i = 0; i < 3; i++) archBand(b, 'stone', 0, q + 0.6 + i * 0.7, 3, 1.7 + i * 0.35, 0.34, 0.3 + i * 0.14, mul(trim, 0.94 + (i % 2) * 0.08), shape, 8); archFill(b, 'stone', 0, q + 0.5, 3, 1.6, 0.06, mul(trim, 0.86), shape, 8); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) b.box('stone', e * (q / 2 + 0.35 + i * 0.35), 0, 0.1 + i * 0.05, 0.26, 3, 0.24, trim, { skip: 'bd' }); door(W, 0, q * 0.7, 2.8, { stone: true, c: x ? '#6a3a2c' : '#8a3326', steps: 1, lamp: false }); }); }
    if (kings) { b.box('stone', 0, h * 0.5, -0.3, w + 0.8, 0.3, 0.8, trim, { skip: 'b' }); const n = 17; for (let i = 0; i < n; i++) b.lathe('stone', -w / 2 + w * (i + 0.5) / n, h * 0.5 - 1.8, 0.1, [[0.24, 0], [0.2, 1], [0.1, 1.15], [0.15, 1.35], [0.02, 1.6]], 6, mul(trim, i % 2 ? 1 : 0.92)); } });
  W.solid(0, 0, w, d, h + 6, 0.4);
}
/** A row of simple houses for a far bank, from x0 to x1, looking at the water (north). fn(i) may give { c, roof, h, w }. */
export function farRow(W, x0, x1, z, { walls, roofs, h = [6, 11], w = [6, 9], pitch = 0.5, roofMat = 'roof', glow = 1.4 }) {
  const { b, r } = W; for (let x = x0; x < x1;) { const q = w[0] + r() * (w[1] - w[0]), y = h[0] + r() * (h[1] - h[0]), c = mul(walls[(r() * walls.length) | 0], glow), t = roofs[(r() * roofs.length) | 0], n = Math.max(1, Math.round(q / 2.4)), f = Math.max(1, Math.round(y / 3)); b.at(x + q / 2, 0, z + r() * 1.5, Math.PI, () => {
    b.box('plaster', 0, 0, 0, q, y, 7, c, { grad: 0.84 }); for (let k = 0; k < f; k++) for (let i = 0; i < n; i++) b.quad(r() < 0.3 ? 'winLit' : 'winDark', [-q / 2 + q * (i + 0.5) / n - 0.4, 0.9 + k * 2.9, 3.54], [-q / 2 + q * (i + 0.5) / n + 0.4, 0.9 + k * 2.9, 3.54], [-q / 2 + q * (i + 0.5) / n + 0.4, 2.3 + k * 2.9, 3.54], [-q / 2 + q * (i + 0.5) / n - 0.4, 2.3 + k * 2.9, 3.54], '#fff', '#fff', [0, 0, 1, 1]);
    const p = 7 * pitch; b.quad(roofMat, [-q / 2, y, 3.9], [q / 2, y, 3.9], [q / 2, y + p, 0], [-q / 2, y + p, 0], t); b.quad(roofMat, [q / 2, y, -3.9], [-q / 2, y, -3.9], [-q / 2, y + p, 0], [q / 2, y + p, 0], t); for (const e of [-1, 1]) b.tri('plaster', ...(e > 0 ? [[q / 2, y, 3.5], [q / 2, y, -3.5], [q / 2, y + p, 0]] : [[-q / 2, y, -3.5], [-q / 2, y, 3.5], [-q / 2, y + p, 0]]), c); }); x += q; }
}
/** The bank across the water: a strip of ground with a wall in front, top at y = 0. */
export function farBank(W, x0, x1, z0, z1, { stone = '#cdbf9c', top = '#a89a6a', deep = 5 } = {}) { const { b } = W, m = (x0 + x1) / 2, w = x1 - x0; b.box('stone', m, -deep, (z0 + z1) / 2, w, deep, z1 - z0, stone, { grad: 0.7 }); b.quad('flat', [x0, 0.03, z1], [x1, 0.03, z1], [x1, 0.03, z0], [x0, 0.03, z0], top); }
