/**
 * Algiers on foot, 1588. The same frame as London (js/city/town.js): x east, z south, metres, the harbour beyond z = 60.
 * White houses climb the hill behind the lower town like steps, up to the Casbah. The mole runs out to the rock where the Spaniards had their fort.
 * The captain walks in the lower town: the harbour gate, the street of the market, the square of the Pasha.
 */
import { mul } from '../gfx/batch.js';
import { lantern, lampPost, door, wall, panel, battlements } from './kit.js';
import * as K from './props.js';
import * as S from './southern.js';
import { P2, N, pick, MARBLE, DARK } from './southern.js';
import { ALGIERS as TOWN } from '../game/data/towns/algiers.js';

const WALK = [{ x0: -66, x1: 66, z0: -34, z1: 59.1 }, { x0: -50.6, x1: -43.4, z0: 50, z1: 96 }], SPAWN = { x: 0, z: 53, yaw: N }, SHIP_BERTH = { x: 20, z: 66.3 };
const STREETS = [[-66, 53, 66, 53, 13], [0, 46, 0, -32, 6], [-60, 22, 60, 22, 6], [0, 0, 0, 1, 26], [-34, 46, -34, -30, 5], [34, 46, 34, -30, 5], [-60, -24, 60, -24, 5]];
const HOUSES = TOWN.houses, PEOPLE = TOWN.folk;
const SIGNS = { mole: ['The Mole', '#1f4f6b', 'harbour'], suq: ['Little Market', '#8a3b26', 'market'], funduq: ['The Fig Tree', '#3f6a3f', 'tavern'], bagno: ['The Friar', '#5b5344', 'church', 'prison'], rais: ['Hasan Rais', '#6a2430', 'harbour', 'captain'], jenina: ["Pasha's House", '#23405a', 'palace'] };
const WHITE = ['#fffdf6', '#fffaf0', '#fdf3e0', '#f7f3ea'], TILE = ['#2f7f8f', '#3f7a5a', '#27608a', '#c98a2c'];

/** A gate or a grand door in tiles: a horseshoe arch in a square frame. */
function shoeGate(W, w, h, { tile = TILE[0], c = '#fbeed6', z = 0, open = false } = {}) {
  const { b, r } = W, H = h + w * 0.62; b.box('stone', 0, 0, z + 0.05, w + 1.8, H + 1, 0.34, c, { skip: 'b' }); const n = 14; for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.box('flat', s * (w / 2 + 0.62), 0.2 + i * (H + 0.6) / n, z + 0.24, 0.42, (H + 0.6) / n - 0.05, 0.03, pick(r, [tile, '#f4f1e6', S.IZNIK[0]]), { skip: 'b' }); for (let i = 0; i < 9; i++) b.box('flat', -w / 2 - 0.4 + (w + 0.8) * (i + 0.5) / 9, H + 0.3, z + 0.24, (w + 0.8) / 9 - 0.05, 0.42, 0.03, i % 2 ? tile : '#f4f1e6', { skip: 'b' });
  const d = open ? DARK : '#7a4a2c'; b.quad(open ? 'flat' : 'planks', [-w / 2, 0, z + 0.25], [w / 2, 0, z + 0.25], [w / 2, h, z + 0.25], [-w / 2, h, z + 0.25], mul(d, 0.75), d); S.archFill(b, open ? 'flat' : 'planks', 0, w, h, w * 0.6, z + 0.25, d, 'shoe', 12); S.archBand(b, 'stone', 0, w, h, w * 0.6, 0.26, 0.12, c, 'shoe', 12, '#c9624a', z + 0.22);
  if (!open) for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) b.blob('flat', -w * 0.36 + k * w * 0.24, 0.5 + i * h / 5, z + 0.28, 0.06, 0.06, 0.05, '#5a4a30', '#d9b04c', r, 0, 4, 3);
}

function build(ctx, high) {
  const T = S.begin(ctx, high, 1541), { r, b, W, place, row, tree } = T;

  place('mole', -47, 88, N, { w: 8, d: 8, trigger: 1.8, top: 9, s: { x: 2.6, y: 3.2, bx: -1.6, by: 3.4 } }, (w, d) => { const c = '#f4e2be'; b.cyl('stone', 0, 0, 0, 4.4, 4, 11, 8, c, { flat: true }); b.cyl('stone', 0, 10.8, 0, 4.25, 4.25, 1.4, 8, mul(c, 0.95), { flat: true }); b.cyl('lime', 0, 12.2, 0, 2.2, 2, 5, 8, '#fffaf0', { flat: true }); S.dome(W, 0, 17.2, 0, 1.9, { drum: 0.2, mat: 'lime', c: '#fffaf0', windows: false }); W.halo(0, 15, 2.2, 1.6, 0); b.quad('winLit', [-0.6, 14, 2.12], [0.6, 14, 2.12], [0.6, 16, 2.12], [-0.6, 16, 2.12], '#fff', '#fff', [0, 0, 1, 1]); b.at(0, 0, 4.3, 0, () => door(W, 0, 1.4, 2.2, { arch: true, stone: true, c: '#2f6f8f' })); W.round(0, 0, 4.4, 14); });
  place('suq', -19.6, 0, P2, { w: 20, d: 9, trigger: 1.7, top: 7, s: { x: 3, y: 3, z: 0.1, bx: 0, by: 3.75, bz: 0.05 } }, (w, d) => S.bazaar(W, { n: 5, bay: 4, d, h: 4.4, white: true, shape: 'shoe', c: '#fffaf0' }));
  place('funduq', 20.4, 1, -P2, { w: 15, d: 11, trigger: 1.6, top: 8, s: { x: 3.4, y: 3.2, bx: -4.6, by: 3.1 } }, (w, d) => { S.cube(W, { w, d, floors: 2, c: '#fffaf0', trim: TILE[1], sides: 'lr' }); wall(b, 'f', w, d, () => { shoeGate(W, 1.8, 2, { tile: TILE[1] }); }); });
  place('bagno', -48, 15.6, 0, { w: 16, d: 8, trigger: 1.5, top: 7, s: { x: 3, y: 3.2, bx: -4.8, by: 2.9 } }, (w, d) => { S.cube(W, { w, d, floors: 1, c: '#ead9bc', trim: '#5a4a3a' }); wall(b, 'f', w, d, () => { b.box('stone', 0, 0, 0.1, 3, 3.6, 0.3, '#d8c4a0', { skip: 'b' }); b.quad('planks', [-0.8, 0, 0.27], [0.8, 0, 0.27], [0.8, 2.4, 0.27], [-0.8, 2.4, 0.27], '#4a3020', '#6a4a30'); for (let i = 0; i < 5; i++) b.box('flat', -0.6 + i * 0.3, 1.5, 0.32, 0.06, 0.7, 0.04, '#3a3632'); for (const x of [-5.6, 5.4]) { b.quad('flat', [x - 0.7, 1.2, 0.04], [x + 0.7, 1.2, 0.04], [x + 0.7, 2.4, 0.04], [x - 0.7, 2.4, 0.04], DARK); for (let i = 0; i < 6; i++) b.box('flat', x - 0.6 + i * 0.24, 1.2, 0.1, 0.05, 1.2, 0.05, '#4a4640'); } }); });
  place('rais', 49, 36.6, 0, { w: 16, d: 9.6, trigger: 1.6, top: 9, s: { x: 3.4, y: 3.2, bx: -4.8, by: 3.1 } }, (w, d) => { S.cube(W, { w, d, floors: 2, c: '#fffdf6', trim: TILE[2], sides: 'lr' }); wall(b, 'f', w, d, () => { shoeGate(W, 2, 2.1, { tile: TILE[2] }); b.box('flat', 0, 6.4, 0.05, w, 0.5, 0.06, TILE[2], { skip: 'b' }); }); });
  place('jenina', 17, -17.6, 0, { w: 26, d: 10, trigger: 1.7, top: 10, s: { x: 4, y: 3.4, bx: -7.6, by: 3.1 } }, (w, d) => { const h = 8.6; for (const s of 'brl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, '#fffaf0', 0.85, 0.95); if (s !== 'b') for (const x of [-2.4, 1.4]) S.archWindow(W, x, 5, 0.9, 1.7, { shape: 'shoe', rise: 0.7, lit: true }); }); wall(b, 'f', w, d, () => { panel(b, 'lime', 0, 0, w, 4.2, '#fffaf0', 0.85, 0.98); S.arcade(W, w, { n: 9, y: 4.4, h: 1.9, rise: 1.3, top: h, deep: 2.2, shape: 'shoe', c: '#fffaf0', mat: 'lime', r: 0.15, solid: false, back: '#8a6a52', stripe: ['#fbeed6', TILE[0]] }); b.box('flat', 0, 4, 0.06, w, 0.44, 0.08, TILE[0], { skip: 'b' }); b.box('stone', 0, 5.2, -0.05, w, 0.1, 0.12, MARBLE, { skip: '' }); shoeGate(W, 2.6, 2.4, { tile: TILE[0], z: 0.1 }); }); b.at(0, 0, 0, 0, () => { S.flatRoof(W, w, d, h, { life: false }); S.dome(W, -8, h, 0, 2.6, { drum: 0.8, mat: 'lime', c: '#fffaf0', windows: false }); }); W.solid(0, 0, w, d, 9, 0.3); });

  /* the harbour wall, its gate, and the mosque of the fishermen */
  b.at(0, 0, 42, 0, () => { const c = '#f7ead0'; for (const s of [-1, 1]) { b.box('stone', s * 5.4, 0, 0, 5.4, 8, 4, c, { grad: 0.85 }); W.solid(s * 5.4, 0, 5.4, 4, 8); } for (const z of [2, -2]) b.at(0, 0, z, z > 0 ? 0 : N, () => S.archWall(b, 'stone', 0, 5.4, 3, 2.6, 8, 0, 2, c, 'shoe', 12)); for (let i = 0; i < 7; i++) b.box('flat', -4.8 + i * 1.6, 6.6, 2.04, 1, 0.8, 0.06, pick(r, TILE), { skip: 'b' }); battlements(b, 16.2, 4, 8, c, 'stone', 0.7, 0.9); }); W.plan.push({ x: 0, z: 42, w: 16, d: 4, rot: 0, fill: '#c9b48c' });
  for (const [x0, x1] of [[-40, -8], [8, 40.6]]) { const w = x1 - x0; b.at((x0 + x1) / 2, 0, 42, 0, () => { b.box('stone', 0, 0, 0, w, 5.4, 1.6, '#f4e6c8', { grad: 0.82 }); battlements(b, w, 1.6, 5.4, '#f4e6c8', 'stone', 0.7, 0.8); W.solid(0, 0, w, 1.6, 6); }); W.plan.push({ x: (x0 + x1) / 2, z: 42, w, d: 1.6, rot: 0, fill: '#c9b48c' }); }
  b.at(-55, 0, 37.4, 0, () => { S.cube(W, { w: 16, d: 10, floors: 1, c: '#fffdf6', trim: TILE[1] }); for (const [x, z] of [[-5, -2], [5, -2], [-5, 3], [5, 3]]) S.dome(W, x, 3.7, z, 1.6, { drum: 0.4, mat: 'lime', c: '#fffaf0', windows: false, fin: null }); S.dome(W, 0, 3.7, 0, 3.3, { drum: 1.4, mat: 'lime', c: '#fffaf0', h: 3.8, onion: 0.05 }); S.minaret(W, 9.6, 1.4, 17, { r: 1.7, square: true, c: '#fffaf0', tile: TILE[0] }); }); W.plan.push({ x: -55, z: 37.4, w: 16, d: 10, rot: 0, fill: '#c9d8c0' });

  /* the lower town */
  const C = (...a) => S.cube(...a), k2 = { floors: 2 }; row(C, 38, 0, [[-31, -23, k2], [-23, -15], [-15, -7]], { d: 6 }); row(C, 38, 0, [[7, 15], [15, 23, k2], [23, 31]], { d: 6 });
  row(C, 25.6, N, [[-31, -23], [-23, -15, k2], [-15, -4]], { d: 5.6 }); row(C, 25.6, N, [[4, 13, k2], [13, 22], [22, 31, k2]], { d: 5.6 }); row(C, 25.6, N, [[37.6, 46], [46, 55, k2], [55, 63]], { d: 5.6 }); row(C, 25.6, N, [[-60, -51], [-51, -37.4, k2]], { d: 5 });
  row(C, 18.4, 0, [[-31, -22, k2], [-22, -13.6]], { d: 7 }); row(C, 18.4, 0, [[14, 23], [23, 31, k2]], { d: 7 }); row(C, 18.4, 0, [[37.6, 46, k2], [46, 54], [54, 63, k2]], { d: 8 });
  row(C, 38, -P2, [[8, -1], [-1, -11, k2], [-11, -20]], { d: 8 }); row(C, -38, P2, [[4, -5, k2], [-5, -13], [-13, -20, k2]], { d: 8 });
  row(C, -12.6, 0, [[-31, -22], [-22, -13], [-13, -4, k2]], { d: 8 }); row(C, 50, -P2, [[8, -3, k2], [-3, -20]], { d: 9 }); row(C, -50, P2, [[4, -8], [-8, -20, k2]], { d: 9 });

  /* the hill: rows of white boxes, each looking over the head of the one in front */
  const crowd = (x, z, y, w, d, h) => b.at(x, y, z, 0, () => { const c = pick(r, WHITE); for (const e of 'frl') wall(b, e, w, d, (q) => { panel(b, 'lime', 0, -5, q, h + 5, c, 0.9, 0.98); if (e === 'f') { const n = Math.max(1, Math.round(q / 3)); for (let i = 0; i < n; i++) if (r() < 0.8) { const X = -q / 2 + q * (i + 0.5) / n; b.quad(r() < 0.3 ? 'winLit' : 'flat', [X - 0.35, h - 1.9, 0.04], [X + 0.35, h - 1.9, 0.04], [X + 0.35, h - 0.9, 0.04], [X - 0.35, h - 0.9, 0.04], r() < 0.3 ? '#fff' : DARK, undefined, [0, 0, 1, 1]); } if (r() < 0.6) b.quad('planks', [-0.5 + q * 0.2, 0, 0.04], [0.5 + q * 0.2, 0, 0.04], [0.5 + q * 0.2, 1.9, 0.04], [-0.5 + q * 0.2, 1.9, 0.04], pick(r, TILE)); } }); if (high && r() < 0.5) S.flatRoof(W, w, d, h, { c, life: r() < 0.5 }); else b.quad('dirt', [-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2], '#efe0c2'); });
  for (let k = 0; k < 11; k++) { const z = -39.6 - k * 6.4, y = k * 3.5, half = 72 - k * 5.2; for (let x = -half; x < half;) { const w = 6 + r() * 5; if (Math.abs(x + w / 2) > 2.6 || k > 9) crowd(x + w / 2, z, y, w - 0.1, 6.4, 3.4 + r() * 2.6); else for (let i = 0; i < 8; i++) b.box('stone', x + w / 2, y - 3.5 + i * 0.44, z + 3 - i * 0.8, w + 1, 0.44, 0.9, '#efe0c4', { skip: 'b' }); x += w; if (r() < 0.08) { W.trees.push([0, x + 0.6, z, 0.001, 0]); b.blob('flat', x + 0.6, y + 4, z, 0.8, 4, 0.8, '#1f3a26', '#5a7a42', r, 0.12, 6, 5); x += 1.6; } } }
  b.box('dirt', 0, -0.2, -36.2, 134, 1.2, 0.4, '#e6d2a8'); for (const [x, k, h] of [[-22, 3, 14], [26, 5, 15], [-6, 8, 13]]) b.at(x, k * 3.5, -39.6 - k * 6.4 + 1, 0, () => S.minaret(W, 0, 0, h, { r: 1.3, square: true, c: '#fffaf0', tile: pick(r, TILE) }));
  b.at(0, 37, -112, 0, () => { const c = '#f4e2be'; b.box('stone', 0, -8, 0, 50, 17, 12, c, { grad: 0.9 }); battlements(b, 50, 12, 9, c, 'stone', 1, 1.2, 0.6); for (const s of [-1, 1]) { b.cyl('stone', s * 25, -8, 5, 4.4, 4.2, 19, 12, c); } S.dome(W, -8, 9, 0, 4, { drum: 1.4, mat: 'lime', c: '#fffaf0', windows: false }); b.pole('timber', [12, 9, 3], [12, 20, 3], 0.12, 0.08, 6, '#8a6a48'); });
  for (const s of [-1, 1]) { b.at(s * 72, 0, -34, 0, () => { b.box('stone', 0, -2, 0, 2.4, 12, 160, '#f0dcb4', { grad: 0.8 }); }); for (const z of [44, 32, 18, 4, -10]) for (let x = 78; x < 104; x += 10) if (r() < 0.4) crowd(s * x, z, 0, 7, 6.4, 3.6); }

  /* the mole, and the rock at its end */
  b.at(-47, 0, 78, 0, () => { b.box('stone', 0, -6, 0, 9, 6, 37, '#ead6ac', { skip: 'd' }); b.box('stone', -4, 0, 0, 1, 1, 37, '#f4e6c8'); W.solid(-4.1, 0, 0.9, 37, 1); b.cyl('stone', 0, -6, 12, 11, 10, 6.02, 14, '#ead6ac'); }); for (const z of [66, 74]) K.cannon(W, -48.4, z, -P2); for (const z of [63, 70, 78]) lampPost(W, -44, z, 2.7);
  S.quayFront(W, 60, { c: '#ead6ac', steps: [38] }); for (const x of [-60, -30, -18, -6, 8, 32, 46, 60]) K.bollard(W, x, 58.6); K.crane(W, 34, 55.6, 0.2); K.netRack(W, -58, 55, 0.1); K.anchorProp(W, 57, 54.8, 0.7); K.anchorProp(W, -26, 55, 2);
  [[-12, 56.6], [-11, 57], [-11.6, 57.8], [40, 56.8]].forEach(([x, z]) => K.barrel(W, x, z)); [[-14, 56.6, 0.9], [29, 56.8, 0.9], [30, 56.4, 0.7]].forEach(([x, z, s]) => K.crate(W, x, z, s, 0, r())); for (const [x, z] of [[26, 57], [25.2, 57.4], [-20, 57]]) K.sack(W, x, z); K.ropeCoil(W, 12, 57.6);
  S.fountain(W, 0, 1, { s: 2.6, c: '#fffaf0' }); for (const [x, z, t, i] of [[-9, 9.4, 0.4, 0], [8.6, 9.8, -0.5, 2], [-8.8, -8.4, 0.3, 3], [-27, 47.6, 0.1, 1], [60, 47, -0.4, 4]]) if (S.free(W, x, z, 1.5)) K.stall(W, x, z, t, i);
  for (const [x, z, t, c] of [[8.4, -6.4, 0.5, '#a8392f'], [10, -4.4, 0.5, '#2f6f5a']]) b.at(x, 0.02, z, t, () => { b.box('cloth', 0, 0, 0, 1.3, 0.04, 2.2, c); b.box('cloth', 0, 0.04, 0, 0.9, 0.02, 1.8, '#e0b060'); });
  for (const [x, z, k, s] of [[10.6, 3.6, 'plane', 0.7], [-10.6, 14.4, 'palm', 0.8], [-61, 47, 'palm', 1], [40, 47, 'palm', 1], [62, 10, 'palm', 0.9], [-62, -14, 'cypress', 0.9], [62, -14, 'cypress', 0.9], [-7, -28, 'bush', 1], [7.6, -28, 'bush', 1], [30, -28.6, 'cypress', 0.7]]) if (S.free(W, x, z, 0.8)) tree(k, x, z, s);
  for (const [x, z] of [[-9.4, 46], [9.4, 46], [-3.8, 33], [3.8, 21], [-3.8, 16], [4, -23], [-31.4, 28], [31.4, 28], [-37, 8], [36.6, -16], [-31.4, -20], [50, 46], [22, 47], [-20, 47]]) if (S.free(W, x, z, 0.3)) lampPost(W, x, z, 2.8); K.laundry(W, -38, -8, -31, -8, 5); K.laundry(W, 31, 12, 37.6, 12, 5.6);
  for (let i = 0; i < (high ? 130 : 60); i++) { const s = pick(r, [-1, 1]), x = s * (76 + r() * 60), z = -100 + r() * 146; W.trees.push([pick(r, [0, 1, 3, 3, 4]), x, z, 0.8 + r() * 0.5, r() * 6]); }

  /* a captured galley and the ships of the captains */
  W.ships = [{ cls: 'caravel', flag: 'algiers', x: -20, z: 104, ry: 0.4 }, { cls: 'pinnace', flag: 'algiers', x: 62, z: 96, ry: -0.8 }, { cls: 'race', flag: 'algiers', x: 96, z: 140, ry: 1 }].slice(0, high ? 3 : 2);
  return { W, swapped: {} };
}

/* ------------------------------------------------------------------ the people */
function look(r, i) {
  const woman = r() < 0.34, child = i % 9 === 8, coat = pick(r, [0xf4ecd8, 0xf4ecd8, 0xe9dcc0, 0x2f5a7a, 0x7a2430, 0x6b7a4a, 0xb58a2c, 0x3f6a5a]);
  return { build: child ? 'child' : pick(r, ['slim', 'slim', 'broad']), skin: pick(r, [0xe6bc94, 0xd9a87c, 0xc58a62, 0xb07b52, 0x8d5a3b, 0x6d432b]), hair: pick(r, [0x1a1210, 0x1a1210, 0x5a3a22, 0xa05a2c]), hairStyle: woman ? 'long' : 'short', beard: child || woman ? 'none' : pick(r, ['full', 'short', 'moustache', 'none']), coat, trim: pick(r, [0xa3202c, 0xf4efe2, 0xc9942f]), hose: 0xe9dcc0, dress: woman || r() < 0.6 ? coat : null, apron: null, cloak: r() < 0.35 ? 0xf4ecd8 : null, hatStyle: woman ? 'hood' : child ? 'none' : pick(r, ['turban', 'turban', 'flat']), hat: woman ? 0xf7f1e2 : pick(r, [0xf7f1e2, 0xf7f1e2, 0xa3202c, 0xe9e0c8]), ruff: false, item: r() < 0.22 ? 'basket' : null };
}
const FOLK = {
  nodes: { a: [-58, 52], b: [-38, 52], c: [-18, 52.6], d: [0, 52], e: [18, 52], f: [44, 51], g: [58, 52], h: [0, 40], i: [0, 32], j: [0, 22], k: [-34, 22], l: [34, 22], m: [-5, 8], n: [5, 7], o: [5, -6], p: [-5, -5], q: [0, -10], r: [0, -24], s: [-34, -24], t: [34, -24], u: [-34, 0], v: [34, 0], w: [-46, 64], x: [-46, 80], y: [-56, 22], z: [58, 22], aa: [-34, 34], ab: [34, 34], ac: [-46, 52] },
  ways: 'a-ac ac-b b-c c-d d-e e-f f-g d-h h-i i-j j-k j-l j-m j-n m-p n-o p-q o-q q-r r-s r-t k-u u-s l-v v-t ac-w w-x k-y l-z k-aa l-ab'.split(' ').map((s) => s.split('-')),
  barks: {
    any: ['Balak! Balak! Mind the donkey!', 'In my father\'s time there were fewer Dutchmen here.', 'Up the steps, down the steps. That is my whole life, and my knees know it.', 'He was a priest in Naples. Now he sells melons. He says that it is the same work.', 'White paint, every spring. The sun likes to see itself.', 'The Pasha has not been paid. So nobody has been paid. So be careful with your hat.'],
    quay: ['Sail! Sail! Two figs!', 'Three ships went out on Friday, and four came back.', 'That bell is from Majorca. It still rings in Catalan.', 'Sardines! Silver! Better than silver!'],
    square: ['Couscous! Hot! My grandmother\'s, but do not tell her!', 'A clock! From a bishop! It is always fasting!', 'Oranges from Blida! Two for one, and one for the donkey!'],
    church: ['Tomorrow, says the clerk. He was born saying it.'],
    night: ['The gate is shut, the chain is up. Good night, Christendom.', 'Someone up there plays the lute from Granada. They all know the songs, and nobody has seen the place.', 'Hush. In the bagno they are singing. It is Christmas for some of them.'],
  },
  look, guard: { coat: 0x2f4a7a, trim: 0xd9a83c, hose: 0xa3202c, dress: 0x2f4a7a, hatStyle: 'janissary', hat: 0xf7f1e2, beard: 'moustache', hair: 0x1a1210, skin: 0xd9a87c, item: 'halberd', boots: true, build: 'broad' },
  people: PEOPLE, street: [[4, 50], [-4, 12]], at: { yunes: [-43.8, 0, 60.6] }, guards: [[-3.6, 45.2, 0], [3.6, 45.2, 0], [13.6, -11.4, 0], [20.4, -11.4, 0]], chat: [[-8, 50, 0.8], [-7, 50.8, -2.2], [6, 14, 1], [6.8, 14.8, -2.2]],
  place: (w) => (w.z > 44 ? 'quay' : w.kind === 'stall' ? 'square' : w.x > 6 && w.z < -6 && w.x < 32 ? 'church' : Math.abs(w.x) < 13 && w.z > -12 && w.z < 16 ? 'square' : 'any'), walkers: 30, pigeons: [[4, -2], [-50, 46]], hens: [-40, -26], dog: [24, 50],
};

export const PLAN = {
  id: 'algiers', name: 'Algiers', SIGNS, prompts: Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [k, v.prompt])),
  build, WALK, SPAWN, STREETS, SHIP_BERTH, TREES: S.TREES, mill: null, folk: FOLK,
  groundMask: S.ground({ streets: STREETS, grass: 0.3, stoneStreets: true, paved: [[0, 0, 28, 24]] }),
  townMap: S.townMap({ streets: STREETS, bridges: [[-47, 77, 9, 34]], labels: [['the hill', -14, -44, 5], ['T H E   H A R B O U R', 14, 84, 5, '#1f5560']], roof: '#fbf3df' }),
  scenery: S.far({ ridges: [[-1.75, 1.75, 150, 44, 130, 5], [-1.9, 1.9, 330, 105, 200, 13]], colours: ['#8a9f5a', '#6a8a56', '#8a9f9a'], land: '#b0a868' }),
  ground: { tint: [1.34, 1.2, 1.0] }, water: { far: 470, deep: [0.01, 0.15, 0.27], shallow: [0.04, 0.36, 0.42], lamps: 0.5 },
  boats: [(b) => { K.rowBoat(b, -41, 70, 0.1, '#2f7f8f', 0); K.rowBoat(b, 30, 66, 1.6, '#c24a34', 0); }, (b) => { S.felucca(b, 44, 74, 0.6, 0.9); S.felucca(b, 6, 88, -1, 0.9); K.rowBoat(b, -8, 74, 2.2, '#e0a63a', 0); }],
};
