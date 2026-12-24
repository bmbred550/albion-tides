/**
 * Shapes for the towns round the Black Sea: walls and towers in any stone, striped Greek churches with a drum, a pointed Armenian one, the common
 * wooden house with an upper floor that leans over the street. The mosques, fountains and markets come from southern.js.
 */
import { mul } from '../gfx/batch.js';
import { wall, panel, door, battlements, gableRoof, gableRoofZ, hipRoof, chimney } from './kit.js';
import { archWindow, archFill, archBand, archWall, finial, konak, pick, MARBLE, DARK, N } from './southern.js';

/** The common house of these coasts, for `style.house`: a konak with a chimney. colours: what the boards may be painted with. */
export const boarded = (colours, tall = 0.35) => (W, S, o) => { const { r } = W, h = konak(W, { ...o, c: o.c || pick(r, colours), floors: o.floors || (r() < tall ? 3 : 2), shop: o.shop === true || (o.w > 5 && r() < (S.shop || 0)) }); if (r() < 0.6) chimney(W, (r() < 0.5 ? -1 : 1) * o.w * 0.26, 0, h + 0.4, 2.2, { w: 0.7, d: 0.7, c: '#f3e6cc', mat: 'plaster', pots: 1, smoke: r() < 0.4 }); };

/** A town wall from one point to another, with a walk on top. */
export function curtain(W, x0, z0, x1, z1, h, c = '#e2cfa8', t = 2.4) {
  const { b } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z0 - z1, x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  b.at(x, 0, z, a, () => { b.box('stone', 0, 0, 0, L, h, t, c, { grad: 0.8 }); battlements(b, L, t, h, c, 'stone', 0.9, 0.9); W.solid(0, 0, L, t, h + 1, 0.2); }); W.plan.push({ x, z, w: L, d: t, rot: a, kind: 'wall' });
}
/** A tower in a town wall, square, or round with `round`. arms: a pale stone with somebody's coat of arms on the south side. */
export function bastion(W, x, z, q, h, c = '#e2cfa8', { round = false, arms = false, roof = null, foot = 0 } = {}) {
  const { b, high } = W; b.at(x, foot, z, 0, () => {
    if (round) { b.lathe('stone', 0, 0, 0, [[q * 1.14, 0], [q, 2.6], [q * 0.98, h], [q * 1.1, h + 0.6], [q * 1.1, h + 1.6]], high ? 22 : 14, c); const m = Math.round(q * 3); for (let i = 0; i < m; i++) b.at(0, h + 1.6, 0, i / m * 6.283, () => b.box('stone', 0, 0, q * 1.02, 1, 0.9, 0.5, c)); W.round(0, 0, q * 1.14, h); }
    else { b.box('stone', 0, 0, 0, q * 2, h, q * 2, c, { grad: 0.8 }); battlements(b, q * 2, q * 2, h, c, 'stone', 0.9, 0.9); W.solid(0, 0, q * 2, q * 2, h, 0.2); }
    b.at(0, 0, q, 0, () => { for (const y of [h * 0.42, h * 0.72]) { b.quad('flat', [-0.22, y, 0.08], [0.22, y, 0.08], [0.22, y + 1.5, 0.08], [-0.22, y + 1.5, 0.08], DARK); } if (arms) { b.box('stone', 0, h * 0.57, 0.06, 1.5, 1, 0.12, MARBLE, { skip: 'b' }); b.box('flat', 0, h * 0.57 + 0.12, 0.13, 0.16, 0.76, 0.03, '#a3202c', { skip: 'b' }); b.box('flat', 0, h * 0.57 + 0.42, 0.13, 0.76, 0.16, 0.03, '#a3202c', { skip: 'b' }); } });
    if (roof) hipRoof(W, q * 1.7, q * 1.7, h + (round ? 1.4 : 0), q * 1.1, { c: roof, eave: 0 });
  }); W.plan.push({ x, z, w: q * 2, d: q * 2, rot: 0, kind: 'tower', ...(round ? { R: q } : {}) });
}
/** A gate through a wall: two towers and an arch between them, looking south. */
export function gateway(W, x, z, c = '#e2cfa8', h = 8.4) {
  const { b } = W; b.at(x, 0, z, 0, () => { for (const e of [-1, 1]) { b.box('stone', e * 4.4, 0, 0, 4, h, 4.4, c, { grad: 0.84 }); W.solid(e * 4.4, 0, 4, 4.4, h); } for (const [q, y] of [[2.2, 0], [-2.2, N]]) b.at(0, 0, q, y, () => { archWall(b, 'stone', 0, 4.8, 3.6, 1.9, 5.4, 0, 2.2, c, 'round', 10); archBand(b, 'stone', 0, 3.7, 3.6, 1.7, 0.3, 0.24, MARBLE, 'round', 10); }); b.box('stone', 0, 5.3, 0, 5, h - 5.3, 4.4, c, { skip: '' }); b.box('stone', 0, 6.1, 2.24, 1.3, 1.3, 0.16, MARBLE, { skip: 'b' }); battlements(b, 12.8, 4.4, h, c, 'stone', 0.9, 0.9); }); W.plan.push({ x, z, w: 12.8, d: 4.4, rot: 0, kind: 'gate' });
}
const stripes = (b, q, h, c, from = 0.8, step = 1) => { for (let y = from; y < h - 0.2; y += step) b.box('brick', 0, y, 0.02, q, 0.28, 0.05, c, { skip: 'bd' }); };
/** A Greek church: a cross of four gables, and a drum with a tiled hat over the middle. o: { w, d, h, c, band, roof, drum, porch } */
export function greekChurch(W, S, o) {
  const { b, high } = W, { w, d, h = 7, c = '#f0dfbf', band = '#dc9a7c', roof = '#e6b296', drum = 4.6, porch = true } = o, a = w * 0.42, R = Math.min(w, d) * 0.27, seg = high ? 16 : 12;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h * 0.72, c, 0.8, 0.96); if (band) stripes(b, q, h * 0.72, band); if (s !== 'f') for (const x of [-q * 0.3, q * 0.3]) archWindow(W, x, 1.8, 0.8, 1.9, { shape: 'round', rise: 0.4, frame: MARBLE }); });
  hipRoof(W, w, d, h * 0.72, 1.6, { c: roof, eave: 0.4 });
  for (const turn of [0, 1]) { const L = turn ? w : d, q = turn ? Math.PI / 2 : 0; b.at(0, 0, 0, q, () => { for (const e of [0, N]) b.at(0, 0, 0, e, () => b.at(0, 0, L / 2 + 0.05, 0, () => { panel(b, 'stone', 0, 0, a, h, c, 0.84, 0.98); if (band) stripes(b, a, h, band); archWindow(W, 0, h * 0.62, 1.1, 1.7, { shape: 'round', rise: 0.55, lit: true }); })); gableRoofZ(W, a, L + 0.1, h, a * 0.42, { c: roof, over: 0.2, eave: 0.3, sag: 0, n: 2, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); }); }
  b.cyl('stone', 0, h + 0.6, 0, R, R, drum, seg, c, { cap: false }); for (let i = 0; i < 8; i++) b.at(0, h + 1.6, 0, i * 0.785 + 0.39, () => b.at(0, 0, R - 0.02, 0, () => { b.quad('winDark', [-0.32, 0, 0.03], [0.32, 0, 0.03], [0.32, drum * 0.52, 0.03], [-0.32, drum * 0.52, 0.03], '#fff', '#fff', [0, 0, 1, 1]); archBand(b, 'stone', 0, 0.74, drum * 0.52, 0.36, 0.2, 0.14, band || MARBLE, 'round', 6); }));
  b.lathe('roof', 0, h + 0.6 + drum, 0, [[R + 0.5, 0], [R * 0.5, R * 0.62], [0.06, R * 0.95]], seg, roof, { cap: false }); finial(W, 0, h + 0.6 + drum + R * 0.9, 0, 1.2, 'cross');
  wall(b, 'f', w, d, () => { if (porch) b.at(0, 0, 0.05, 0, () => { for (const x of [-2.2, 2.2]) b.lathe('stone', x, 0, 2.2, [[0.4, 0], [0.26, 0.4], [0.24, 2.7], [0.44, 3.1]], 8, MARBLE); b.at(0, 0, 2.2, 0, () => archWall(b, 'stone', 0, 5.2, 3.6, 1.2, 5, 0, 0.6, c, 'round', 10)); for (const x of [-2.4, 2.4]) b.box('stone', x, 3.1, 1.1, 0.5, 1.9, 2.4, c, { skip: '' }); gableRoofZ(W, 5.4, 2.8, 5, 1.3, { c: roof, over: 0.1, eave: 0.3, sag: 0, n: 1, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); W.round(-2.2, d / 2 + 2.2, 0.4, 3, false); W.round(2.2, d / 2 + 2.2, 0.4, 3, false); }); door(W, 0, 1.7, 2.6, { arch: true, stone: true, c: '#6a4a34', steps: 1, z: 0.12 }); });
  W.solid(0, 0, w, d, h + drum, 0.4);
}
/** An Armenian church: plain walls, a round drum, and a hat like a sharpened pencil. Crosses are let into the wall by the door. */
export function pencilChurch(W, S, o) {
  const { b, r } = W, { w, d, h = 6.4, c = '#eadabb', roof = '#d8c4a0' } = o, R = Math.min(w, d) * 0.26; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h, c, 0.78, 0.96); b.box('stone', 0, h - 0.3, 0.08, q + 0.2, 0.34, 0.2, MARBLE, { skip: 'b' }); if (s !== 'f') for (const x of [-q * 0.26, q * 0.26]) archWindow(W, x, 2.4, 0.7, 2, { shape: 'round', rise: 0.35 }); });
  gableRoofZ(W, w, d, h, w * 0.3, { mat: 'stone', c: roof, over: 0.1, eave: 0.3, sag: 0, n: 2, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); b.cyl('stone', 0, h + 1, -d * 0.06, R, R, 5.2, 12, c, { flat: true }); for (let i = 0; i < 6; i++) b.at(0, h + 3, -d * 0.06, i * 1.047, () => b.quad('winDark', [-0.28, 0, R + 0.03], [0.28, 0, R + 0.03], [0.28, 2, R + 0.03], [-0.28, 2, R + 0.03], '#fff', '#fff', [0, 0, 1, 1])); b.lathe('stone', 0, h + 6.2, -d * 0.06, [[R + 0.4, 0], [0.05, R * 2]], 12, roof, { flat: true, cap: false }); finial(W, 0, h + 6 + R * 2, -d * 0.06, 1.1, 'cross');
  wall(b, 'f', w, d, () => { door(W, 0, 1.6, 2.5, { arch: true, stone: true, c: '#5a3a2a' }); archWindow(W, 0, 4.4, 0.9, 1.3, { shape: 'round', rise: 0.45, lit: true }); for (const [x, y, k] of [[-w * 0.36, 0.5, 1.2], [-w * 0.2, 1.2, 0.8], [w * 0.21, 0.6, 0.95], [w * 0.36, 0.9, 1.15], [-w * 0.34, 3.1, 0.8], [w * 0.3, 3.2, 0.8]]) khachkar(b, x, y, 0.06, k, r); }); W.solid(0, 0, w, d, h + 7, 0.4);
}
/** A cross stone: a slab with a cross that has begun to grow. */
export function khachkar(b, x, y, z, k = 1) { const c = '#fbeed4', d = '#a88e68'; b.box('stone', x, y, z, k, k * 1.7, 0.14, c, { skip: 'b' }); const f = z + 0.075; b.box('flat', x, y + k * 0.42, f, k * 0.13, k * 1.1, 0.03, d, { skip: 'b' }); b.box('flat', x, y + k * 1.02, f, k * 0.62, k * 0.13, 0.03, d, { skip: 'b' }); for (const e of [-1, 1]) { b.beam('flat', x, y + k * 0.42, x + e * k * 0.32, y + k * 0.74, k * 0.09, 0.03, d, f); b.blob('flat', x + e * k * 0.31, y + k * 1.08, f, k * 0.09, k * 0.09, 0.03, d, d, () => 0.5, 0, 6, 4); } }
/** Arches of brick and stone left standing from a hall of the Romans. In the frame of the wall; w wide, h high, n arches. */
export function oldArches(W, w, h, n, { c = '#ecd8b4', band = '#d98f70', t = 2, gaps = [] } = {}) {
  const { b, r } = W, bay = w / n, open = bay * 0.58, pier = bay - open;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + bay * (i + 0.5), top = h * (0.74 + r() * 0.3);
    if (gaps.includes(i)) { b.box('stone', x - bay * 0.38, 0, -t / 2, bay * 0.24, top * 0.4, t, c); continue; }
    const crown = Math.min(top - 1.4, top * 0.74), rise = open / 2, spring = Math.max(1.6, crown - rise);
    for (const e of [-1, 1]) {
      const px = x + e * (bay - pier / 2) / 2; b.box('stone', px, 0, -t / 2, pier / 2, top, t, c, { skip: '' });
      for (let y = 1.3; y < spring - 0.4; y += 1.5) b.box('brick', px, y, -t / 2, pier / 2 + 0.02, 0.4, t + 0.08, band, { skip: '' });   // courses of brick go right round the pier
    }
    for (const back of [0, 1]) b.at(0, 0, back ? -t : 0, back ? Math.PI : 0, () => { const q = back ? -x : x; archWall(b, 'stone', q, open, spring, rise, top, 0, back ? 0 : t, c, 'round', 10); archBand(b, 'brick', q, open, spring, rise, 0.5, 0.14, band, 'round', 10); });
    b.box('stone', x, top - 0.12, -t / 2, open, 0.12, t, c, { skip: 'd' });
    for (let k = 0; k < 3; k++) b.box('stone', x + (r() - 0.5) * bay * 0.7, top, -t / 2, 0.9 + r(), 0.5 + r() * 1.1, t * 0.8, mul(c, 0.95), { skip: '' }); b.blob('flat', x + (r() - 0.5) * bay * 0.6, top + 0.8, -t / 2, 0.8, 0.7, 0.8, '#4f6a34', '#93a85a', r, 0.2, 7, 5); }
}
/** A roof with tiles on a wall of boards over stone feet: warehouses and lofts. legs: height of the open ground floor. */
export function loft(W, { w, d, legs = 2.2, h = 3.2, c = '#a87c52', roof = '#dcb394' }) {
  const { b } = W; for (const x of [-w / 2 + 0.3, 0, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) { b.box('stone', x, 0, z, 0.55, 0.5, 0.55, '#d8c8a8'); b.box('timber', x, 0.5, z, 0.3, legs - 0.5, 0.3, '#6b4a30'); b.lathe('stone', x, legs - 0.25, z, [[0.55, 0], [0.55, 0.14]], 9, '#d8c8a8'); W.round(x, z, 0.35, 2, false); }
  b.at(0, legs, 0, 0, () => { b.box('planks', 0, -0.1, 0, w + 0.8, 0.2, d + 0.8, '#7a5a3a', { skip: '' }); for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'planks', 0, 0, q, h, c, 0.8, 0.95); for (let i = 0; i <= 3; i++) b.box('timber', -q / 2 + q * i / 3, 0, 0.05, 0.18, h, 0.1, '#5f4430', { skip: 'bd' }); }); gableRoof(W, w, d, h, d * 0.34, { c: roof, over: 0.7, eave: 0.8, sag: 0.06, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); });
}
