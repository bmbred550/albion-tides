/**
 * What the Spanish towns of the Caribbean are built of: limewashed houses with red tiles, turned grilles and galleries, bohíos under palm thatch at the edges,
 * a church with its bells in the wall, forts with arrow heads. The houses themselves are those of ./santiago.js. Used by havana.js, domingo.js and cartagena.js.
 */
import { LIME, TILES, WOOD, GREENS, TREES, bohio, burgundy, casa, flowers, gallery, jar, reja } from './santiago.js';
import { arcade, archFill, archBand, P2 } from './southern.js';
import { wall, panel, door, battlements, gableRoofZ, hipRoof, lantern, mul } from './kit.js';
import { SLOTS } from './plan.js';

const pick = (r, a) => a[(r() * a.length) | 0], DARK = '#2a1c14', STONE = '#e9d9b4';

/** The common house of a Spanish town in the islands, in the form that the rows of ./plan.js ask for. */
export const casas = ({ walls = LIME, tall = 0.35, porch = 0.2 } = {}) => (W, S, o) => { const { r } = W, two = r() < (o.tall ?? tall); casa(W, { w: o.w, d: o.d, floors: two ? 2 : 1, wallC: pick(r, walls), porch: !two && r() < (o.porch ?? porch), sides: o.sides || '', doorX: o.w > 6.6 ? (r() < 0.5 ? -1 : 1) * o.w * 0.22 : 0, plain: r() < 0.3 }); };
/** A big house with a door that opens. o: { floors, c, trim, porch } */
export const casona = (W, S, o) => casa(W, { w: o.w, d: o.d, floors: o.floors || 2, wallC: o.c, trim: o.trim, porch: !!o.porch, sides: 'lr' });

/** A house over a row of round arches, with galleries on the upper floor: the arcade of a square. o: { w, d, n, c, trim, back } */
export function portal(W, S, o) {
  const { b } = W, { w, d, n = 6, c = '#fff0cc', trim = '#fffaf0', wood = GREENS[1] } = o, h = 7.6; for (const s of 'brl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, c, 0.84, 0.94); for (const x of [-q * 0.26, q * 0.26]) { reja(W, x, 0.95, 1, 1.7, wood, 0.22); reja(W, x, 4.6, 1, 1.9, wood, 0.22); } });
  wall(b, 'f', w, d, () => { arcade(W, w, { n, h: 2.3, rise: w / n * 0.36, top: 4, deep: 3, c: trim, back: mul(c, 0.8), r: 0.24, solid: false }); panel(b, 'lime', 0, 4, w, h - 4, c, 0.96, 0.98); gallery(W, w * 0.96, 4.1, 1.15, 2.7, { posts: false }); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; b.quad('planks', [x - 0.6, 4.2, 0.03], [x + 0.6, 4.2, 0.03], [x + 0.6, 6.5, 0.03], [x - 0.6, 6.5, 0.03], mul(wood, 0.7), wood); b.box('lime', x, 6.5, 0.06, 1.5, 0.16, 0.14, trim, { skip: 'b' }); if (i % 2) flowers(b, W.r, x, 5, 1.1, 1.4, 0.2, ['#8a1f5c', '#e85aa6'], W.high ? 22 : 9, 0.14); } b.at(0, 0, -2.9, 0, () => door(W, 0, 1.8, 2.8, { arch: true, c: wood, frame: WOOD })); b.box('lime', 0, h - 0.3, 0.08, w + 0.2, 0.34, 0.16, trim, { skip: 'b' }); });
  hipRoof(W, w, d, h, 2.6, { c: TILES[0], eave: 0.7 }); W.solid(0, -1.5, w, d - 3, h + 2, 0.6); for (let i = 0; i <= n; i++) W.round(-w / 2 + w * i / n, d / 2, 0.36, 3, false); for (const e of [-1, 1]) { b.at(0, 0, 0, 0, () => jar(b, e * (w / 2 - 0.8), d / 2 - 1.6, 1, '#c4683c')); }
}
/** A bell in the flat, turned so that it can be seen from the front. */
const bell = (b, x, y, z, s = 1) => { b.lathe('flat', x, y, z, [[0.42 * s, 0], [0.34 * s, 0.2 * s], [0.24 * s, 0.6 * s], [0.06 * s, 0.76 * s]], 9, '#8a7038'); b.box('timber', x, y + 0.74 * s, z, 0.9 * s, 0.14, 0.18, WOOD, { skip: '' }); };
/** A church whose front wall goes on upwards, with holes in it for the bells. o: { w, d, h, c, trim, bells: rows from below, tower } */
export function bellWall(W, S, o) {
  const { b, r } = W, { w, d, h = 8, c = '#fff6e2', trim = '#f3dca8', bells = [2, 1], roof = TILES[1] } = o;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, c, 0.8, 0.94); b.box('lime', 0, 0, 0.05, q, 0.9, 0.1, '#c9966a', { skip: 'bd' }); if (s === 'l' || s === 'r') { const n = Math.round(q / 5); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n; reja(W, x, 3.4, 1.2, 2.4, WOOD, 0.2); b.box('lime', x + q / n / 2, 0, 0.4, 0.9, h * 0.72, 0.8, mul(c, 0.96), { skip: 'b' }); } } });
  gableRoofZ(W, w, d - 0.6, h, w * 0.34, { c: roof, over: 0, eave: 0.6, sag: 0.03, n: 3, gable: (gw, gh) => b.tri('lime', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) });
  wall(b, 'f', w, d, () => {
    let y = h, q = w * 0.94; b.box('lime', 0, 0, 0.06, w + 0.3, h, 0.7, c, { skip: 'd' }); for (const e of [-1, 1]) b.box('lime', e * (w / 2 - 0.4), 0, 0.3, 1, h, 0.6, trim, { skip: 'bd' }); b.box('lime', 0, h - 0.1, 0.12, w + 0.7, 0.4, 0.9, trim, { skip: '' });
    for (const n of bells) { const W1 = n * 2.3 + 1.5, H1 = 3.3, p = (W1 - n * 1.4) / (n + 1); for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { const a = k / 5, t = (k + 1) / 5, X = (u) => e * (W1 / 2 + (q / 2 - W1 / 2) * (1 - Math.sin(u * P2))), Y = (u) => y + 0.3 + (1 - Math.cos(u * P2)) * H1 * 0.9; for (const z of [0.36, -0.2]) { const Q = [[e * W1 / 2, y, z], [X(a), Y(a), z], [X(t), Y(t), z], [e * W1 / 2, Y(t), z]]; b.quad('lime', ...((e > 0) === (z > 0) ? Q : Q.reverse()), c); } } // the wings of the wall
      for (let i = 0; i <= n; i++) { const x = -W1 / 2 + p / 2 + i * (1.4 + p); b.box('lime', x, y + 0.2, 0.08, p, H1 - 0.5, 0.56, c, { skip: '' }); } for (let i = 0; i < n; i++) { const x = -W1 / 2 + p + 0.7 + i * (1.4 + p); archBand(b, 'lime', x, 1.4, y + 1.9, 0.6, 0.24, 0.6, trim, 'round', 8); bell(b, x, y + 1.05, 0.05); } b.box('lime', 0, y + H1 - 0.5, 0.08, W1, 0.6, 0.56, c, { skip: '' }); b.box('lime', 0, y + H1 + 0.02, 0.1, W1 + 0.5, 0.26, 0.86, trim, { skip: '' }); y += H1 + 0.1; q = W1; }
    b.tri('lime', [-q / 2, y, 0.3], [q / 2, y, 0.3], [0, y + 1.2, 0.3], c); b.tri('lime', [q / 2, y, -0.1], [-q / 2, y, -0.1], [0, y + 1.2, -0.1], c); b.box('timber', 0, y + 1, 0.1, 0.13, 1.7, 0.13, WOOD, { skip: '' }); b.box('timber', 0, y + 1.9, 0.1, 0.9, 0.13, 0.13, WOOD, { skip: '' });
    b.at(0, 0, 0.44, 0, () => { archBand(b, 'lime', 0, 2.4, 2.7, 1.2, 0.36, 0.3, trim, 'round', 10); for (const e of [-1, 1]) b.box('lime', e * 1.4, 0, 0.1, 0.42, 2.8, 0.34, trim, { skip: 'bd' }); door(W, 0, 2.1, 3.2, { arch: true, c: '#6a3f28', frame: WOOD, steps: 1, lamp: false }); archFill(b, 'flat', 0, 1.3, 5, 0.65, 0.05, '#33434c', 'round', 10); b.quad('flat', [-0.65, 4.4, 0.05], [0.65, 4.4, 0.05], [0.65, 5, 0.05], [-0.65, 5, 0.05], '#33434c'); for (const x of [-2, 2]) lantern(W, x, 2.7, 0.3, true); });
  }); W.solid(0, 0, w + 0.6, d + 1, h + 6, 0.4);
}
/** A fort with four arrow heads and a round tower. Its gate looks along +z. o: { w, h, c, tower } */
export function fort(W, { w = 17, h = 7, c = STONE, tower = true } = {}) {
  const { b, r, high } = W; b.box('stone', 0, 0, 0, w, h, w, c, { grad: 0.8, skip: 'd' }); battlements(b, w, w, h, c, 'stone', 1.1, 0.9, 0.6);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.at(x * w * 0.47, 0, z * w * 0.47, Math.atan2(x, z), () => { const q = w * 0.24, P = [[-q, -q * 0.4], [-q * 0.86, q * 0.55], [0, q * 1.5], [q * 0.86, q * 0.55], [q, -q * 0.4]]; for (let i = 0; i < 4; i++) { const [a, e] = P[i], [f, g] = P[i + 1]; b.quad('stone', [a * 1.1, 0, e * 1.1], [f * 1.1, 0, g * 1.1], [f, h + 0.3, g], [a, h + 0.3, e], mul(c, 0.72), c); b.quad('stone', [a, h + 0.3, e], [f, h + 0.3, g], [f, h + 1.2, g], [a, h + 1.2, e], mul(c, 1.03)); b.quad('stone', [f * 0.9, h + 0.3, g * 0.9], [a * 0.9, h + 0.3, e * 0.9], [a * 0.9, h + 1.2, e * 0.9], [f * 0.9, h + 1.2, g * 0.9], mul(c, 0.8)); b.quad('stone', [a, h + 1.2, e], [f, h + 1.2, g], [f * 0.9, h + 1.2, g * 0.9], [a * 0.9, h + 1.2, e * 0.9], c); } b.tri('stone', [-q, h + 0.3, -q * 0.4], [q, h + 0.3, -q * 0.4], [0, h + 0.32, q * 1.5], mul(c, 0.9)); b.quad('stone', [q, h + 0.3, -q * 0.4], [-q, h + 0.3, -q * 0.4], [-q * 0.86, h + 0.31, q * 0.55], [q * 0.86, h + 0.31, q * 0.55], mul(c, 0.9)); });
  b.at(0, 0, w / 2 + 0.02, 0, () => { archFill(b, 'flat', 0, 2.6, 2.6, 1.1, 0.03, DARK, 'round', 10); b.quad('flat', [-1.3, 0, 0.03], [1.3, 0, 0.03], [1.3, 2.6, 0.03], [-1.3, 2.6, 0.03], DARK); archBand(b, 'stone', 0, 2.7, 2.6, 1.2, 0.4, 0.36, '#fff4d8', 'round', 10); b.box('stone', 0, 4.6, 0.08, 1.6, 1.4, 0.2, '#fff4d8', { skip: 'b' }); b.box('planks', 0, -0.05, 2.2, 2.6, 0.16, 4.4, '#8f6d48', { skip: '' }); });
  if (tower) b.at(-w * 0.3, 0, w * 0.3, 0, () => { b.lathe('stone', 0, h, 0, [[1.9, 0], [1.75, 4.6], [2.15, 5], [2.15, 5.8]], high ? 14 : 9, c); b.lathe('roof', 0, h + 5.8, 0, [[2.3, 0], [1.2, 1.1], [0.1, 1.9]], high ? 14 : 9, TILES[1]); b.lathe('flat', 0, h + 7.6, 0, [[0.16, 0], [0.24, 0.8], [0.12, 1.2], [0.17, 1.5], [0.02, 1.8]], 7, '#8a6a2c'); });
  burgundy(W, w * 0.24, h, w * 0.2, 7); W.solid(0, 0, w * 1.24, w * 1.24, h + 2, 0.4);
}
/** A house that was burnt three years ago and has a tree in it. */
export function burntHouse(W, S, o) {
  const { b, r, high } = W, { w, d } = o, c = mul(pick(r, LIME), 0.86); for (const s of 'fbrl') wall(b, s, w, d, (q) => { const n = Math.max(3, Math.round(q / 1.1)); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n, gap = s === 'f' && Math.abs(x) < 0.8, h = gap ? 0.3 : 1.2 + r() * 2.9; for (const z of [0, -0.34]) { const Q = [[x - q / n / 2, 0, z], [x + q / n / 2, 0, z], [x + q / n / 2, h, z], [x - q / n / 2, h, z]]; b.quad('lime', ...(z ? Q.reverse() : Q), mul(c, 0.86), i % 2 ? mul(c, 0.62) : mul(c, 0.4)); } b.box('brick', x, h, -0.17, q / n, 0.16, 0.38, '#b98a6a', { skip: 'd' }); } });
  for (let i = 0; i < 3; i++) b.beam('timber', -w * 0.4 + i * w * 0.3, 0.1, -w * 0.1 + i * w * 0.3, 2 + r(), 0.2, 0.2, '#2a211c', (r() - 0.5) * d * 0.5); for (let i = 0; i < (high ? 16 : 7); i++) { const s = 0.5 + r() * 0.6; b.blob('flat', (r() - 0.5) * w * 0.8, 0.3, (r() - 0.5) * d * 0.8, s, s * 0.7, s, '#2f5220', '#86aa44', r, 0.24, 6, 4); }
  W.solid(0, 0, w, d, 3.6, 0.6); const p = W.world(0, 0, 0); W.trees.push([pick(r, [1, 3, 3, 1]), p[0], p[2], 0.8 + r() * 0.3, r() * 6]);
}
/** The common rows of the town, but thatched towards the edges: feed it to rows of ./plan.js. */
export const thatched = (W, S, o) => { const { r } = W; if (r() < 0.28) return casas()(W, S, o); bohio(W, { w: Math.min(6.4, o.w - 0.6), d: Math.min(5, o.d - 1) }); };
/** Streets and rows of a small Spanish town: whole houses in the middle, thatch in the last rows. edge draws the outer ones. */
export const rows = (edge = thatched, ruin = null) => [[-66, -44, 42, 's', { draw: edge }], [-36, -5, 42, 's'], [5, 36, 42, 's'], [44, 66, 42, 's', { draw: edge }], [-36, -5, 26.4, 'n', { d: 6 }], [5, 36, 26.4, 'n', { d: 6 }], [-62, -44, 26.4, 'n', { d: 6, draw: edge }], [44, 62, 26.4, 'n', { d: 6, draw: edge }], [-62, -44, 17.6, 's', { d: 6.6, draw: edge }], [-36, -22, 17.6, 's', { d: 7 }], [22, 36, 17.6, 's', { d: 7 }], [44, 62, 17.6, 's', { d: 6.6, draw: edge }],
  [9.8, -46, -43.8, 'e', { draw: edge }], [9.8, -46, 43.8, 'w', { draw: edge }], [9.8, -26, -36.2, 'w', { d: 6, ...(ruin && { draw: ruin }) }], [9.8, -26, 36.2, 'e', { d: 6 }], [9.8, -20, -21.6, 'e', { d: 7 }], [9.8, -20, 21.6, 'w', { d: 7 }], [-21, -9.4, -26.4, 's'], [9.4, 21, -26.4, 's'], [-36, -10, -49.8, 'n', { draw: ruin || edge }], [10, 36, -49.8, 'n', { draw: edge }]];
/** The style that the three towns share. */
export const style = (walls, o = {}) => ({ mat: 'lime', walls, roofs: TILES, shutters: GREENS, frame: WOOD, trim: '#fffaf0', width: 7.2, deep: 7.2, gap: 0.5, house: casas({ walls, ...o }), stack: '#efe0c0', doors: GREENS });
export const LOOK = { skins: [0xd9a37a, 0xc68a5c, 0x8a5a3c, 0x5a3826, 0xb87a50, 0x9a6a48, 0x3f2618], hairs: [0x201512, 0x2a1a12, 0x14100e], coats: [0xf4efe2, 0xe9dcc0, 0x2f6f8f, 0xb5402f, 0xd9a23c, 0x4f7a42, 0x2b2a30, 0xe8a27c], women: ['none', 'hood', 'none', 'brim'], men: ['brim', 'brim', 'none', 'flat', 'cap'], cloaks: 0.08, aprons: 0.4, items: 0.5 };
export const GREENERY = { list: TREES, wild: [0, 0, 1, 2, 3, 1], n: 170, bushes: 110, bushColours: ['#2f5a26', ['#7da23e', '#93b558', '#a4bd4a', '#6f9438']] };
export { LIME, TILES, WOOD, GREENS, TREES, SLOTS, bohio, burgundy, casa, flowers, gallery, jar, reja };
