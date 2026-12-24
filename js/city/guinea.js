/**
 * What the African towns are built of: polished red earth, palm thatch, woven reed, and trees that are older than the houses. Used by elmina.js, gwato.js, mpinda.js and hoerikwa.js.
 */
import { wall, panel, hipRoof, gableRoof, mul } from './kit.js';
import { GREENERY, TREES, jar } from './caribbean.js';
import { canoe, fire, shade } from './kalinago.js';

export const THATCH = ['#e8d3a0', '#d8c088', '#efdcae'], EARTH = ['#c4603c', '#b8553a', '#cf6f48', '#bd6a4a'], POLE = '#6f5034', P2 = Math.PI / 2, DARK = '#1d120d';
const pick = (r, a) => a[(r() * a.length) | 0];

/** A dark doorway, in the frame of a wall. */
export const hole = (b, x, w, h, frame, z = 0.03) => { b.quad('flat', [x - w / 2, 0, z], [x + w / 2, 0, z], [x + w / 2, h, z], [x - w / 2, h, z], DARK, '#33221a'); if (frame) { for (const e of [-1, 1]) b.box('timber', x + e * (w / 2 + 0.1), 0, z, 0.2, h + 0.1, 0.24, frame, { skip: 'b' }); b.box('timber', x, h, z, w + 0.6, 0.22, 0.26, frame, { skip: 'b' }); } };
/** A wall that has been rubbed with stones until it shines, in level ribs. For wall(). */
const ribs = (b, q, h, c, step = 0.52) => { for (let y = 0; y < h - 0.05; y += step) { const k = Math.min(step, h - y); b.quad('plaster', [-q / 2, y, 0], [q / 2, y, 0], [q / 2, y + k * 0.72, 0.09], [-q / 2, y + k * 0.72, 0.09], mul(c, 0.72 + y / h * 0.14), mul(c, 1.06)); b.quad('plaster', [-q / 2, y + k * 0.72, 0.09], [q / 2, y + k * 0.72, 0.09], [q / 2, y + k, 0], [-q / 2, y + k, 0], mul(c, 1.1), mul(c, 0.8)); } };
/** A house of red earth under thatch. o: { w, d, c, h, ribbed, court (an open square in the roof), collide } */
export function earthHouse(W, S, o) {
  const { b, r } = W, { w, d, h = 3 } = o, c = o.c || pick(r, S.walls || EARTH), roof = pick(r, THATCH), rib = o.ribbed ?? S.ribbed;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => (rib ? ribs(b, q, h, c) : panel(b, 'plaster', 0, 0, q, h, c, 0.74, 0.96))); const dx = o.doorX ?? (r() - 0.5) * (w - 3);
  wall(b, 'f', w, d, () => { hole(b, dx, 1.15, 2, o.frame || POLE, 0.1); if (!rib && w > 4.6) { const x = dx > 0 ? dx - 2.1 : dx + 2.1; b.quad('flat', [x - 0.3, 1.3, 0.03], [x + 0.3, 1.3, 0.03], [x + 0.3, 1.9, 0.03], [x - 0.3, 1.9, 0.03], DARK, '#33221a'); } if (S.paint && r() < 0.7) for (let i = 0; i < Math.round(w / 0.8); i++) { const x = -w / 2 + 0.4 + i * 0.8; if (Math.abs(x - dx) > 0.95) b.tri('flat', [x - 0.3, 0.3, 0.04], [x + 0.3, 0.3, 0.04], [x, 0.9, 0.04], i % 2 ? '#f4e8d0' : '#5a2c20'); } });
  hipRoof(W, w, d, h, Math.min(w, d) * 0.46, { mat: 'thatch', c: roof, eave: 0.9 }); if (r() < 0.5) jar(b, dx + 1.5, d / 2 + 0.9, 0.7, '#a85a38'); if (o.collide !== false) W.solid(0, 0, w, d, h + 2, 0.5);
}
/** A house of palm leaf on a frame of poles, with patterns woven into the wall. */
export function leafHouse(W, S, o) {
  const { b, r } = W, { w, d, h = 2.6 } = o, c = o.c || pick(r, ['#c9a86c', '#bd9a5e', '#d6ba82']), dx = o.doorX ?? 0;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'planks', 0, 0, q, h, c, 0.72, 0.92); const n = Math.max(2, Math.round(q / 1.5)); for (let i = 0; i <= n; i++) b.box('timber', -q / 2 + q * i / n, 0, 0.06, 0.13, h, 0.13, POLE, { skip: 'b' }); for (const y of [0.9, 1.8]) b.box('timber', 0, y, 0.05, q, 0.1, 0.1, POLE, { skip: 'b' }); if (o.woven && s === 'f') for (let i = 0; i < n * 2; i++) { const x = -q / 2 + q * (i + 0.5) / n / 2; if (Math.abs(x - dx) < 1) continue; b.quad('flat', [x, 1, 0.08], [x + 0.3, 1.36, 0.08], [x, 1.72, 0.08], [x - 0.3, 1.36, 0.08], i % 2 ? '#7a4a2c' : '#a83a28'); } });
  wall(b, 'f', w, d, () => hole(b, dx, 1.1, 1.95, POLE, 0.12)); gableRoof(W, w, d, h, d * 0.62, { mat: 'thatch', c: pick(r, THATCH), over: 0.7, eave: 0.9, sag: 0.1, barge: POLE, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); if (o.collide !== false) W.solid(0, 0, w, d, h + 2, 0.4);
}
/** A round house of bent poles and mats, which an ox can carry away. */
export function matHouse(W, S, o) {
  const { b, r, high } = W, q = o.q || Math.min(o.w, o.d) / 2 - 0.3, h = q * 1.02, n = high ? 18 : 11, m = high ? 7 : 5, c = pick(r, ['#d9c08a', '#cdb27a', '#e3cd9c']), at = (i, j, k = 1) => { const a = i / n * Math.PI * 2, u = j / m * P2; return [Math.cos(a) * Math.cos(u) * q * k, Math.sin(u) ** 0.92 * h * k + 0.02, Math.sin(a) * Math.cos(u) * q * k]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (i + 0.5) / n * 4; if (j < 2 && a > 0.72 && a < 1.28) continue; b.quad('thatch', at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1), mul(c, (i + j) % 2 ? 0.94 : 0.76), mul(c, j > m - 3 ? 1.08 : 0.96)); }
  for (let j = 1; j < m; j += 2) for (let i = 0; i < n; i++) b.pole('flat', at(i, j, 1.01), at(i + 1, j, 1.01), 0.04, 0.04, 4, '#7a5a34'); b.at(0, 0, q * 0.8, 0, () => { b.quad('flat', [-0.75, 0, 0], [0.75, 0, 0], [0.55, 1.45, -0.05], [-0.55, 1.45, -0.05], DARK, '#33241a'); for (const e of [-1, 1]) b.pole('timber', [e * 0.8, 0, 0.12], [e * 0.4, 1.5, 0], 0.06, 0.05, 5, POLE); b.pole('timber', [-0.45, 1.5, 0], [0.45, 1.5, 0], 0.05, 0.05, 5, POLE); }); if (o.collide !== false) W.round(0, 0, q * 0.95, 3);
}
/** Goods laid out on a mat. kinds: 'pepper' | 'pots' | 'cloth' | 'yams' | 'fish' | 'shells' | 'brass' | 'gold' */
export function mat(W, x, z, kind, turn = 0) {
  const { b, r } = W; b.at(x, 0, z, turn, () => { b.box('cloth', 0, 0.02, 0, 2.9, 0.05, 2, pick(r, ['#e0b060', '#d9a878', '#e6cf9a']), { skip: 'd' }); const put = (n, f) => { for (let i = 0; i < n; i++) f(-1 + (i % 3) * 1, -0.45 + ((i / 3) | 0) * 0.85, i); };
    if (kind === 'pots') put(6, (X, Z, i) => jar(b, X, Z, 0.45 + (i % 3) * 0.08, i % 2 ? '#a85a38' : '#7a3f2a')); else if (kind === 'cloth') put(6, (X, Z, i) => { const c = ['#24406a', '#f4efe2', '#a83a28', '#c98a2c', '#3f6a4a', '#8a5a34'][i]; for (let k = 0; k < 3; k++) b.box('cloth', X, 0.07 + k * 0.13, Z, 0.8, 0.12, 0.6, k % 2 ? mul(c, 0.8) : c, { skip: 'd' }); }); else if (kind === 'fish') put(6, (X, Z) => { for (let k = 0; k < 3; k++) b.blob('flat', X + k * 0.2 - 0.2, 0.14, Z, 0.09, 0.07, 0.34, '#6a7478', '#c9d0ce', r, 0.05, 6, 4); });
    else if (kind === 'gold') { b.box('timber', 0, 0.06, 0, 1, 0.24, 0.6, '#6a3a24', { skip: 'd' }); b.pole('flat', [0, 0.3, 0], [0, 0.95, 0], 0.03, 0.02, 5, '#c99a35'); b.pole('flat', [-0.4, 0.92, 0], [0.4, 0.92, 0], 0.02, 0.02, 4, '#c99a35'); for (const e of [-1, 1]) { b.pole('flat', [e * 0.4, 0.92, 0], [e * 0.4, 0.55, 0], 0.01, 0.01, 3, '#c99a35'); b.lathe('flat', e * 0.4, 0.5, 0, [[0.04, 0], [0.17, 0.06]], 9, '#d9a83c', { cap: false }); } for (let i = 0; i < 8; i++) b.box('flat', -1.1 + (i % 4) * 0.24, 0.07, 0.6 + ((i / 4) | 0) * 0.22, 0.12, 0.14, 0.12, '#d9a83c'); }
    else { const c = { pepper: ['#8a2a1c', '#d9583a'], yams: ['#6a4a30', '#a87c50'], shells: ['#d8cbb0', '#fff8e8'], brass: ['#8a6a24', '#e8bc54'] }[kind] || ['#7a3a24', '#c9763f']; put(6, (X, Z, i) => { b.lathe('flat', X, 0.05, Z, [[0.24, 0], [0.36, 0.26]], 9, '#b98f58', { cap: false }); for (let k = 0; k < 5; k++) b.blob('flat', X + Math.cos(k * 1.26 + i) * 0.17, 0.3, Z + Math.sin(k * 1.26 + i) * 0.17, 0.13, kind === 'yams' ? 0.2 : 0.11, 0.13, c[0], c[1], r, 0.1, 5, 4); }); } });
}
/** A stool cut from one piece. */
export const stool = (b, x, z, c = '#7a4a2c') => { b.box('timber', x, 0, z, 0.6, 0.08, 0.4, c, { skip: '' }); b.lathe('timber', x, 0.06, z, [[0.17, 0], [0.1, 0.18], [0.17, 0.36]], 7, c); b.box('timber', x, 0.4, z, 0.72, 0.09, 0.44, mul(c, 1.15), { skip: '' }); };
/** Long canoes on the sand: [x, z, length, turn, stripe]. */
export const beached = (W, list) => { for (const [x, z, l, a, c = '#b5402f'] of list) W.b.at(x, 0.1, z, a, () => canoe(W, l, '#8a5636', c)); };
/** An ox with long horns, out of blobs. */
export function ox(W, x, z, turn, c = '#7a4a2c') {
  const { b, r } = W; b.at(x, 0, z, turn, () => { const d = mul(c, 0.6); b.blob('flat', 0, 1.15, 0, 0.42, 0.5, 0.95, d, c, r, 0.03, 9, 7); b.blob('flat', 0, 1.58, 0.45, 0.24, 0.26, 0.34, d, c, r, 0.03, 7, 5); b.blob('flat', 0, 1.45, 1.05, 0.2, 0.26, 0.34, d, c, r, 0.03, 7, 5); b.blob('flat', 0, 1.42, 1.44, 0.16, 0.2, 0.32, d, mul(c, 1.1), r, 0.03, 7, 5); b.blob('flat', 0, 1.3, 1.7, 0.12, 0.12, 0.1, '#2a1c16', '#4a342a', r, 0, 6, 4); for (const e of [-1, 1]) { for (const f of [-0.62, 0.58]) b.cyl('flat', e * 0.24, 0, f, 0.1, 0.13, 0.95, 6, d); b.pole('flat', [e * 0.1, 1.58, 1.32], [e * 0.62, 1.78, 1.3], 0.07, 0.05, 5, '#d9cdb0'); b.pole('flat', [e * 0.62, 1.78, 1.3], [e * 0.78, 2.35, 1.4], 0.05, 0.015, 5, '#efe6d0'); b.blob('flat', e * 0.25, 1.5, 1.24, 0.13, 0.05, 0.06, d, c, r, 0, 5, 3); } b.pole('flat', [0, 1.35, -0.93], [0.08, 0.5, -1.05], 0.04, 0.03, 4, d); W.round(0, 0, 0.8, 1.6); });
}
export const PEOPLE = { skins: [0x4a2c1e, 0x5a3826, 0x3f2618, 0x6a442e], hairs: [0x14100e, 0x1c1512], beards: ['none', 'none', 'short'] };
/** Coconuts on the beach, silk cotton trees and bananas behind. */
export const FOREST = { ...GREENERY, wild: [0, 1, 2, 3, 0, 1], n: 170, bushes: 130 };
export { TREES, canoe, fire, jar, shade, pick };
