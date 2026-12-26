/**
 * The town plan. x east, z south, metres. River along z > 60, main street along z = -2,
 * market square in the middle, St Paul's to the west, the Tower to the east.
 */
import { Batch, mul } from '../gfx/batch.js';
import { rng, canvas, toTexture, SIGNS } from '../gfx/textures.js';
import { createWorks, house, gableRoof, lampPost as kitLampPost, lantern, battlements, flagPole, door, wall, panel, windowAt, framed, chimney, hipRoof, ivy } from './kit.js';
import { furnished, quietly } from './pack.js';
import { gull } from './dressing.js';
import { BUILDINGS, sign, stPauls, palace, towerOfLondon, playhouse } from './landmarks.js';
import * as props from './props.js';
import { LONDON_FOLK } from './londoners.js';

export const WATER_Y = -3.2, QUAY = 60;
export const AREA = { minX: -140, maxX: 140, minZ: -110, maxZ: 66 };
/** Rectangles the player may stand in; anything else is river or beyond the wall. */
export const WALK = [
  { x0: -126.5, x1: 127, z0: -98.6, z1: 59.1 }, // the town
  { x0: -47.5, x1: -42.5, z0: 50, z1: 99 },     // London Bridge
  { x0: -31.4, x1: -28.6, z0: 50, z1: 79.4 },   // the long jetty
];
/** Oak, limewash and tiles for the houses made in Blender: multiplied with their colours, linear. */
const OAK = [[1, 1, 1], [0.62, 0.55, 0.5], [0.8, 0.68, 0.56], [0.45, 0.4, 0.38], [1.12, 1.08, 1.02]], LIME = [[1, 0.97, 0.9], [1, 0.9, 0.72], [0.98, 0.84, 0.62], [0.96, 0.78, 0.66], [1.03, 1.02, 0.98], [0.86, 0.82, 0.72], [0.9, 0.93, 0.8]], TILES = [[1, 1, 1], [0.8, 0.78, 0.78], [1.1, 1.05, 0.95], [0.72, 0.8, 0.85], [0.95, 1.08, 1]];
export const SPAWN = { x: 9, z: 52.5, yaw: Math.PI * 0.86 };
export const SHIP_BERTH = { x: 27, z: 66.3 };

export const STREETS = [ // for ground, map and minimap: x0,z0,x1,z1,width
  [-122, -2, 88, -2, 12], [-93, 51, 88, 51, 18], [-45, -2, -45, 60, 10], [-41, -100, -41, -2, 10], [5, -8, 5, 44, 8], [39, -2, 39, 44, 7],
  [81, -74, 81, 60, 15], [-46, -69, 88, -69, 10.5], [16, -64, 16, -8, 56], [-82, -32, -82, -4, 6], [84, 55, 127, 55, 9],
];

/** pack: the houses, sights and street furniture made in Blender, if they could be loaded. */
export function buildTown(ctx, high, pack = null) {
  const r = rng(1588), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high), K = pack ? furnished(W, pack, { ...props, lampPost: kitLampPost }) : props, lampPost = pack ? K.lampPost : kitLampPost;
  const P2 = Math.PI / 2;
  const swapped = {};
  W.plan = []; // map outlines: { x, z, w, d, rot, kind, id }

  /* ---------------------------------------------------- the twelve buildings */
  const atlas = W.atlas = ctx.signs;
  function place(id, x, z, ry, custom) {
    const D = BUILDINGS[id];
    const target = ctx.art.has(id) ? (swapped[id] = { batch: new Batch(0), x, z, ry, w: (custom || D).w, d: (custom || D).d, h: (custom || D).h }).batch : b;
    const model = !ctx.art.has(id) && pack?.has(id), draw = (fn) => { if (!model) return fn(); pack.put(W.b, id); quietly(W, fn); };
    const doIt = (B, fn) => { const old = W.b; W.b = B; B.at(x, 0, z, ry, fn); W.b = old; };
    if (custom) doIt(target, () => draw(() => custom.build(W)));
    else doIt(target, () => {
      draw(() => D.build(W));
      if (D.solid !== 'posts') W.solid(0, D.open ? 0.65 : 0, D.w, D.d + (D.open ? 1.4 : 0), D.h, 0.9);
      else W.feet.push({ x, z, hw: D.w / 2, hd: D.d / 2, rot: ry, light: true });
      if (D.porch) W.solid(0, D.d / 2 + 0.4, D.porch[0], D.porch[1], D.h);
    });
    const def = custom || D, s = def.sign, dz = def.d / 2, dx = def.door || 0;
    doIt(b, () => {
      sign(W, atlas, id, s.x, s.y, dz + (s.z ?? 0.05), { ...s, bz: dz + (s.bz ?? 0.05) });
      const t = W.world(dx, 0, dz + (def.trigger || 1.5)), dr = W.world(dx, 0, dz + (def.doorZ || 0));
      W.doors[id] = { id, x: t[0], z: t[2], doorX: dr[0], doorZ: dr[2], yaw: ry, top: def.beacon || 6.2, spots: [[3, 2.4], [-3, 2.4], [4.2, 3], [-4.2, 3], [2.4, 3.6], [-2.4, 3.6], [5.6, 2.6], [-5.6, 2.6]].map(([a, c]) => W.world(dx + a, 0, dz + c)) };
    });
    W.plan.push({ x, z, w: def.w, d: def.d, rot: ry, id });
  }
  place('tavern', -14.5, 36, 0); place('harbour', 27, 36.5, 0); place('shipyard', 53, 28, 0);
  place('admiralty', -58, 36.5, 0); place('market', 16, -58, 0);
  place('adventurers', -17.5, -21, P2); place('tailor', -17.5, -41, P2);
  place('merchants', 50, -21, -P2); place('bank', 50, -40, -P2); place('library', -30.5, -36, -P2);
  place('palace', -106, 25, P2, { w: 44, d: 24, h: 18, build: palace, sign: { x: 8.2, y: 4.6, z: 0.2, bx: 0, by: 3.2, scale: 1.2, board: false }, trigger: 4.6, doorZ: 2.7, beacon: 8 });
  place('church', -82, -52, 0, { w: 60, d: 40, h: 46, build: stPauls, sign: { x: 5.6, y: 4.8, z: 2, bx: 0, by: 3, scale: 1.25, board: false }, trigger: 3.2, doorZ: 0.4, beacon: 9 });
  W.b = b;

  /* ------------------------------------------------------------ house rows */
  function row(F, a0, a1, ry, { depth = 11, open = '', ...o } = {}) { // open: 's' start end visible, 'e' far end
    const L = a1 - a0, n = Math.max(1, Math.round(L / 6.6)), ws = Array.from({ length: n }, () => 0.8 + r() * 0.4), sum = ws.reduce((p, q) => p + q);
    const alongX = Math.abs(Math.sin(ry)) < 0.5, startIsL = ry === 0 || ry === -P2;
    let a = a0;
    ws.forEach((k, i) => {
      const w = k / sum * L, mid = a + w / 2, d = depth - r() * 0.5; a += w;
      let sides = ''; if (i === 0 && open.includes('s')) sides += startIsL ? 'l' : 'r'; if (i === n - 1 && open.includes('e')) sides += startIsL ? 'r' : 'l';
      const sgn = ry === 0 || ry === P2 ? -1 : 1, c = F + sgn * d / 2, x = alongX ? mid : c, z = alongX ? c : mid;
      b.at(x, 0, z, ry, () => (pack ? modelHouse(w - 0.06, d, sides) : house(W, { w: w - 0.06, d, sides, ...o })));
      W.plan.push({ x, z, w, d, rot: ry, kind: 'house' });
    });
  }
  /* a house from the pack: the shape nearest in width, never the same as next door, in its own plaster, oak and tiles */
  let last = '';
  function modelHouse(w, d, sides, kind = d < 7.5 ? 'bridge' : sides ? 'corner' : 'row') {
    const fit = pack.names.filter((n) => pack.of(n).kind === kind).map((n) => ({ n, q: Math.abs(Math.log(w / pack.of(n).w)) + r() * 0.13 + (n === last ? 0.3 : 0) })).sort((p, q) => p.q - q.q)[0].n, m = pack.of(fit); last = fit;
    const pick = (a) => a[(r() * a.length) | 0], sx = w / m.w, sz = d / m.d, mirror = sides.length === 1 ? sides === 'l' : r() < 0.5, mx = mirror ? -sx : sx, oak = pick(OAK), lime = pick(LIME);
    pack.put(b, fit, { sx, sz, mirror, tint: { timber: oak, beam: oak, plaster: lime, roof: pick(TILES) } });
    for (const [x, y, z] of m.smokes) if (r() < 0.8) W.smoke(x * mx, y, z * sz);
    for (const [x, y, z, size, pool] of m.lamps) W.halo(x * mx, y, z * sz, size, pool);
    W.solid(0, 0, w, d, m.top + 2, m.ext * sz + 0.3);
  }
  const N = Math.PI;
  row(42, -40, -22.2, 0, { open: 's' }); row(42, -6.8, 1, 0, { open: 'e' }); row(42, 9, 18.3, 0, { open: 's' });
  row(4, -40, 1, N, { open: 'se' }); row(4, 9, 36, N, { open: 'se' }); row(4, 42, 74, N, { open: 'se' });
  row(-50, 4, 30.8, P2, { open: 's' }); row(-40, 15, 31, -P2); row(1, 15, 31, P2, { depth: 9 }); row(9, 15, 31, -P2, { depth: 9 }); row(36, 15, 31, P2, { depth: 8.6, open: 'e' });
  row(-36, -64, -45.2, -P2, { open: 's' }); row(-36, -26.8, -8, -P2, { open: 'e' });
  row(-12, -13.3, -8, P2, { open: 'e', depth: 10 }); row(-12, -36.3, -28.7, P2, { depth: 10 }); row(-12, -64, -45.7, P2, { open: 's', depth: 10 });
  row(44, -12.8, -8, -P2, { open: 'e' }); row(44, -33.4, -29.2, -P2); row(44, -64, -46.7, -P2, { open: 's' });
  row(74, -64, -8, P2, { open: 'se' }); row(-74, -34, 86, 0, { open: 'se' });
  // cottages in the north-west and the eastern fields
  const cottage = (x, z, ry, w = 7.5) => { b.at(x, 0, z, ry, () => { if (pack) return modelHouse(w, 5.6, 'lr', 'cottage'); house(W, { w, d: 5.6, floors: 1, sides: 'lr', gz: false, roofMat: 'thatch', roofC: '#fff', ground: 'plaster', shop: false, h0: 2.7, pitch: 1.5, jetty: 0, lamp: true }); if (r() < 0.8) ivy(W, w * 0.38, 0, 1.6, 2.6, 8); }); W.plan.push({ x, z, w, d: 5.6, rot: ry, kind: 'house' }); };
  cottage(-64, -87, 0.12); cottage(-83, -88, -0.1); cottage(-104, -84, 0.25); cottage(98, -20, -1.2); cottage(100, -40, -1.5); cottage(119, -26, -1.7, 8.5); cottage(99, -86, 0.4); cottage(120, -84, -0.5);
  // closes between back walls
  K.gardenWall(W, -25, -8.4, -22, -8.4, 3); K.gardenWall(W, 55, -8.4, 63, -8.4, 3); K.gardenWall(W, 55, -63.6, 63, -63.6, 3); K.gardenWall(W, -25, -63.6, -22, -63.6, 3); K.gardenWall(W, -62.3, 4.4, -61, 4.4, 2.4);

  /* --------------------------------------------------------- the great sights */
  b.at(109, 0, 25, 0, () => towerOfLondon(W)); W.plan.push({ x: 109, z: 25, w: 40, d: 46, rot: 0, kind: 'tower' });
  quayside(); bridge(); townWall(); farBank(); harbourLife();

  /* ---------------------------------------------------------- market square */
  K.conduit(W, 16, -31);
  [[4, -19, 0], [28, -19, 0], [4, -25.4, N], [28, -25.4, N], [1.5, -36, P2], [1.5, -43, P2], [30.5, -36, -P2], [30.5, -43, -P2], [-3.5, -13, 0.3], [36.5, -13.5, -0.3]].forEach(([x, z, t], i) => K.stall(W, x, z, t, i));
  for (const [x0, z0, x1, z1] of [[-6, -29, 9, -31], [23, -31, 38, -29], [9, -31, 23, -31]]) K.bunting(W, x0, 5, z0, x1, 5, z1);
  for (const [x, z] of [[-6, -29], [38, -29], [9, -31], [23, -31]]) { b.box('timber', x, 0, z, 0.16, 5.1, 0.16, '#936a45'); W.round(x, z, 0.2, 5, false); }
  K.cart(W, 37.5, -51, 0.7, 'sacks'); K.cart(W, -5, -56.5, 1.4, 'hay'); K.crate(W, 7.2, -28.2, 0.9, 0, 0.3); K.barrel(W, 24.4, -22.5); K.barrel(W, 25.1, -22.2); K.sack(W, 8, -23.2); K.sack(W, 8.6, -22.7); K.crate(W, 24.6, -41, 0.8, 0, 0.5);
  /* ------------------------------------------------------------ streets */
  for (const [x, z] of [[-31, 1.8], [-12, -6], [-0.4, 2], [10.2, 2], [24, -6.2], [43.5, 1.8], [62, -6.2], [76, 2.8], [-46.6, -9], [-68, -6.4], [-52, 1.6], [-39.2, 24], [1.8, 24], [8.3, 34], [35.2, 24], [-34.9, -60], [-11, -65.4], [28, -65.4], [58, -65.4], [76, -40], [76, -18],
    [-65, 57.6], [-36.6, 57.6], [-6, 57.8], [13.5, 57.8], [40, 57.8], [57, 58.2], [79, 57.6], [-77, -26], [-87, -26], [-88.5, 14], [-88.5, 36], [-67, 25], [0, -48.5], [32, -48.5], [94, 57.5], [113, 57.5]]) lampPost(W, x, z);
  K.cart(W, -20, -5.4, P2, 'barrels', true); K.cart(W, 58, 1, -P2, 'hay'); K.cart(W, 70, 45, 0.3, 'sacks'); K.cart(W, -74, 55, -P2, 'barrels', false);
  for (const [x, z] of [[-26, 2.9], [16, 2.8], [30.3, 2.8], [48, 2.9], [-9, 2.9]]) { K.barrel(W, x, z); if (r() < 0.6) K.crate(W, x + 1, z - 0.05, 0.75, 0, r() * 0.4); }
  K.laundry(W, 1.6, 17.5, 8.4, 18.2, 6.2); K.laundry(W, 1.6, 27, 8.4, 26.2, 6.4); K.laundry(W, -49.4, 12, -40.6, 13, 6.8); K.laundry(W, 58, -40, 62.4, -36, 3);

  /* ---------------------------------------------- churchyard, palace garden */
  for (let i = 0; i < 26; i++) { const x = -110 + r() * 60, z = -29 + r() * 17; if (Math.abs(x + 82) < 6 || x > -53) continue; K.gravestone(W, x, z); }
  b.at(-97, 0, -19, 0, () => { b.lathe('stone', 0, 0, 0, [[2.4, 0], [2.4, 0.3], [1.9, 0.3], [1.9, 0.6], [1.4, 0.6], [1.4, 0.9]], 8, '#fff1d4', { flat: true }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.box('timber', Math.sin(a) * 1.15, 0.9, Math.cos(a) * 1.15, 0.14, 2.4, 0.14, '#936a45'); } b.lathe('timber', 0, 0.9, 0, [[1.25, 0], [1.25, 1]], 6, '#8a6238', { flat: true, cap: false }); b.lathe('lead', 0, 3.2, 0, [[1.8, 0], [0.7, 1.1], [0.08, 2.2]], 8, '#a7cdc6', { flat: true }); b.box('stone', 0, 5.2, 0, 0.14, 1.1, 0.14, '#fff1d4'); b.box('stone', 0, 5.7, 0, 0.6, 0.16, 0.14, '#fff1d4', { skip: '' }); W.round(0, 0, 2.5, 4); });
  for (const [x, z] of [[-49, -20], [-49, -27], [-49, -34]]) K.stall(W, x, z, P2, 1 + ((z * -1) % 4));
  K.gardenWall(W, -112, -8.6, -86.5, -8.6, 1.1, 'stone'); K.gardenWall(W, -77.5, -8.6, -56, -8.6, 1.1, 'stone'); for (const x of [-86.3, -77.7]) { b.box('stone', x, 0, -8.6, 1, 2.6, 1, '#fff1d4'); b.blob('stone', x, 3, -8.6, 0.5, 0.5, 0.5, '#fff1d4', '#fff1d4', r, 0, 9, 6); W.solid(x, -8.6, 1, 1, 3); }
  K.bench(W, -74, -13); K.bench(W, -90.5, -13); K.bench(W, -60, -12);
  const hedge = (x, z, w, d, h = 0.7) => { b.box(pack ? 'hedge' : 'flat', x, 0, z, w, h, d, '#5d7d38', { grad: 0.45, top: '#93ab4e' }); W.solid(x, z, w, d, h, 0, false); };
  for (const [cx, cz] of [[-84.5, 14], [-73, 14], [-84.5, 36], [-73, 36]]) {
    for (const s of [-1, 1]) { hedge(cx + s * 3.7, cz, 0.6, 8); hedge(cx, cz + s * 3.7, 6.8, 0.6); }
    b.at(cx, 0, cz, Math.PI / 4, () => { for (const s of [-1, 1]) { b.box(pack ? 'hedge' : 'flat', s * 1.7, 0, 0, 0.45, 0.5, 3.8, '#6d8a3d', { grad: 0.45, top: '#a3b658' }); b.box(pack ? 'hedge' : 'flat', 0, 0, s * 1.7, 2.95, 0.5, 0.45, '#6d8a3d', { grad: 0.45, top: '#a3b658' }); } });
    K.topiary(W, cx, cz, 1, true);
    for (let i = 0; i < (high ? 44 : 20); i++) { const a = r() * 6.28, q = 1.9 + r() * 1.3, c = ['#d6404a', '#f4d35e', '#f3ecdf', '#b45fa8'][(r() * 4) | 0]; b.blob('flat', cx + Math.sin(a) * q, 0.16, cz + Math.cos(a) * q, 0.2, 0.16, 0.2, '#4c6a2f', c, r, 0.2, 5, 3); }
  }
  b.at(-78.7, 0, 25, 0, () => { const c = '#fff1d4'; b.lathe('stone', 0, 0, 0, [[2.7, 0], [2.7, 0.6], [2.35, 0.6], [2.35, 0.35]], 16, c, { cap: false }); b.lathe('flat', 0, 0.45, 0, [[2.36, 0], [2.35, 0.001]], 16, '#5b98a2'); b.lathe('stone', 0, 0.3, 0, [[0.5, 0], [0.25, 0.4], [0.22, 1.2], [1.2, 1.6], [1.25, 1.75], [0.9, 1.7]], 12, c, { cap: false }); b.lathe('flat', 0, 1.95, 0, [[1.1, 0], [1.09, 0.001]], 12, '#a8d6d8'); b.lathe('stone', 0, 1.9, 0, [[0.2, 0], [0.16, 0.7], [0.5, 0.95], [0.1, 1.05]], 10, c); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.pole('flat', [Math.sin(a) * 1.2, 1.95, Math.cos(a) * 1.2], [Math.sin(a) * 1.75, 0.45, Math.cos(a) * 1.75], 0.03, 0.05, 4, '#dff1f0'); } W.round(0, 0, 2.7, 2); });
  for (const z of [19, 31]) for (const x of [-90, -67.4]) K.topiary(W, x, z, 1.05);

  /* ------------------------------------------------------ trees (instanced) */
  const trees = W.trees = [];
  const tree = (k, x, z, s = 1, solid = true) => { trees.push([k, x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, 0.4, 3, false); };
  for (const [x, z] of [[-108, -26], [-104, -14], [-92, -28], [-69, -27], [-60, -19], [-66, -12.5], [-57, -29], [-112, -16]]) tree(r() < 0.7 ? 0 : 1, x, z);
  for (const [x, z] of [[-120, -30], [-121, -52], [-119, -72], [-112, -92], [-94, -95], [-73, -94], [-52, -90], [-52, -75], [-114, -78], [-122, -14], [-116, -88], [-30, -92], [-18, -94], [-3, -91], [12, -94], [27, -92], [44, -94], [60, -91], [76, -93], [59.5, -20], [59.5, -44], [59.6, -55], [-20, 23], [-14, 21], [-24, 27], [22, 23], [-65, 9], [-64.5, 17], [-64.5, 25]]) tree((r() * 2) | 0, x, z);
  for (const [x, z] of [[-90, 7], [-67, 7], [-90, 43.5], [-67.4, 43.5]]) tree(2, x, z, 0.95);
  for (const [x, z] of [[94, -10], [108, -12], [124, -10], [92, -56], [125, -44], [92, -74], [124, -60], [109, -92], [90, -95], [126, -95], [110, -34]]) tree((r() * 2) | 0, x, z);
  // eastern fields
  K.hay(W, 107, -22, 1); K.hay(W, 110.5, -19.5, 0.8); K.hay(W, 121, -36, 0.9); K.cart(W, 105, -30, 0.5, 'hay'); K.horse(W, 113, -14, 2);
  K.fenceRun(W, 94, -48, 124, -48); K.fenceRun(W, 124, -48, 124, -56); K.fenceRun(W, 94, -52, 94, -48); for (let i = 0; i < 9; i++) for (let q = 0; q < (high ? 15 : 8); q++) b.blob('flat', 97 + q * (high ? 1.75 : 3.3), 0.16, -50 - i * 0.9 + r() * 0.2, 0.42, 0.26, 0.3, '#4c6a2f', r() < 0.2 ? '#e2c55a' : '#a5bb58', r, 0.3, 5, 3);
  windmill();
  for (const [x, z] of [[89.5, -14], [89.5, -30]]) K.fenceRun(W, x, z, x, z - 10);

  /* ============================================================ pieces */
  function quayside() {
    // river wall, coping stones, stairs, fenders
    for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, QUAY, 0, () => {
      b.quad('stone', [-10, -6, 0], [10, -6, 0], [10, -2.6, 0], [-10, -2.6, 0], '#5f6a4c', '#8d8c6c'); b.quad('stone', [-10, -2.6, 0], [10, -2.6, 0], [10, 0, 0], [-10, 0, 0], '#8d8c6c', '#eadcbf');
      for (let i = 0; i < 10; i++) b.box('stone', -9 + i * 2, -0.16, -0.22, 1.95, 0.24, 0.9, mul('#f6e9d0', 0.9 + r() * 0.15), { skip: 'b' });
      for (let i = 0; i < 4; i++) b.box('timber', -7.5 + i * 5, -4.4, 0.14, 0.32, 4.1, 0.3, '#836245');
    });
    for (const x of [-66, -58, -36.2, -22, -14, 1, 14, 21, 33, 41, 57, 76, 96, 108, 120]) K.bollard(W, x, 58.9);
    // the long jetty
    const j = WALK[2], cx = (j.x0 + j.x1) / 2, w = j.x1 - j.x0 + 0.9; b.at(cx, 0, 70.2, 0, () => { b.box('planks', 0, -0.2, 0, w, 0.24, 20.2, '#c79f6c', { skip: '' }); for (let z = -8; z <= 10; z += 3) for (const s of [-1, 1]) { b.cyl('timber', s * (w / 2 - 0.05), -6, z, 0.19, 0.17, 7, 7, '#836245'); } for (let z = -8; z < 9; z += 3) b.box('timber', 0, -0.5, z, w, 0.3, 0.24, '#836245', { skip: 't' }); });
    K.barrel(W, -31.2, 78.3); K.crate(W, -28.9, 77.9, 0.8, 0, 0.2); lampPost(W, -31.3, 69.5, 2.8);
    // river stairs, a cut in the wall with a sloping flight
    for (let i = 0; i < 9; i++) b.box('stone', 6 + i * 0.55, -0.35 - i * 0.36 - 1.4, QUAY + 0.75, 0.56, 1.5, 1.4, '#e2d3b4', { skip: 'b', grad: 0.75 });
    // goods on the wharf
    [[-24.6, 56.6], [-23.7, 56.9], [-24.2, 57.7], [15.4, 56.9], [16.3, 57.3], [15.9, 56.2], [37.8, 55.2], [38.7, 55.6], [44.4, 57.2]].forEach(([x, z]) => K.barrel(W, x, z)); K.barrel(W, -24.1, 57, 0.93, false); K.barrel(W, 15.9, 56.8, 0.93, false);
    [[-19.4, 57.2, 1.1], [-18, 57.4, 0.9], [18.6, 57.2, 1.2], [20.1, 57.3, 1], [46, 57.1, 1], [47.2, 57.3, 0.8], [-61, 57, 1.1], [-59.7, 57.2, 0.9]].forEach(([x, z, s]) => K.crate(W, x, z, s, 0, (r() - 0.5) * 0.5)); K.crate(W, 18.7, 57.2, 0.8, 1.2, 0.5); K.crate(W, -19.3, 57.2, 0.75, 1.1, 0.2);
    for (const [x, z] of [[-16, 57.4], [-15.4, 56.9], [22, 57.4], [22.6, 56.9], [-57, 57.3]]) K.sack(W, x, z);
    K.crane(W, -8.5, 54.8, 0); K.crane(W, 50.5, 55, 0); K.netRack(W, -70, 56.6, 0.05); K.netRack(W, 87.5, 57, 0); K.ropeCoil(W, 12.2, 58.2); K.ropeCoil(W, -34, 57.4); K.ropeCoil(W, 31, 58.3); K.ropeCoil(W, 71, 57.2); K.anchorProp(W, -53, 56.6, 0.4); K.cannon(W, 101, 57, 0); K.cannon(W, 106, 57, 0); K.cannon(W, 117, 57, 0);
    for (const [x, y, z, a] of [[-61, 1.12, 57, 0.5], [20.1, 1.02, 57.3, 2.6], [47.2, 0.82, 57.3, -1], [-8.5, 5.02, 54.6, 1.2]]) gull(b, x, y, z, a);
    // fish-wife table by the bridge foot
    K.stall(W, -33.5, 48.2, -0.4, 3); K.stall(W, 11.6, 45.6, 0.35, 2);
    // the slip: a hull in frame
    b.at(67, 0, 47.5, 0, () => stocks()); W.solid(67, 47.5, 9, 23, 6); W.plan.push({ x: 67, z: 47.5, w: 6, d: 22, rot: 0, kind: 'slip' });
    for (let i = 0; i < 5; i++) b.at(48, 0.32 * i, 42.5, 0, () => { for (let k = 0; k < 7 - i; k++) b.at(0, 0.18, (k - (6 - i) / 2) * 0.34, 0, () => b.cyl('timber', 0, -2.6, 0, 0.16, 0.16, 5.2, 7, '#b08358'), 0, P2); }); W.solid(48, 42.5, 5.4, 2.6, 1.6);
    K.crate(W, 57.8, 39.5, 1, 0, 0.3); K.barrel(W, 61.6, 37.4); K.barrel(W, 60.8, 37.1);
    b.at(60.5, 0, 25, 0.2, () => { for (const s of [-1.3, 1.3]) { b.beam('timber', s, 0, s + 0.5, 1.1, 0.14, 0.14, '#7a5535'); b.beam('timber', s + 0.5, 0, s, 1.1, 0.14, 0.14, '#7a5535'); } b.box('timber', 0.2, 1, 0.05, 4.4, 0.3, 0.32, '#cfa06a', { turn: true, skip: '' }); W.solid(0.2, 0, 4.6, 0.8, 1.2); });
  }
  function stocks() {
    const L = 21, B = 3.6, n = 13, rib = '#c99a63', keel = '#8d6238';
    b.box('timber', 0, 0.9, 0, 0.5, 0.5, L, keel, { skip: '' }); for (let i = 0; i < 6; i++) b.box('timber', 0, 0, -L / 2 + 2 + i * 3.4, 1.3, 0.9, 0.5, '#7a5535');
    const half = (t) => B * Math.pow(Math.sin(Math.PI * (0.14 + t * 0.8)), 0.55), pr = (t) => { const w = half(t); return [[0.2, 1.2], [w * 0.55, 1.5], [w * 0.92, 2.5], [w, 3.9], [w * 0.94, 5.4 + (2 * t - 1) ** 2 * 0.8]]; };
    for (let i = 0; i <= n; i++) { const t = i / n, p = pr(t); b.at(0, 0, -L / 2 + 0.8 + (L - 1.6) * t, 0, () => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const a = [s * p[k][0], p[k][1]], e = [s * p[k + 1][0], p[k + 1][1]]; b.beam('timber', a[0], a[1], e[0], e[1], 0.3, 0.26, rib, -0.13); b.at(0, 0, 0, N, () => b.beam('timber', -a[0], a[1], -e[0], e[1], 0.3, 0.13, rib, 0)); } }); }
    // planking up to the turn of the bilge and a wale
    for (let i = 0; i < n; i++) { const p = pr(i / n), q = pr((i + 1) / n), z0 = -L / 2 + 0.8 + (L - 1.6) * i / n, z1 = z0 + (L - 1.6) / n; for (const s of [-1, 1]) for (const k of [0, 1, 3]) { const A = [s * (p[k][0] + 0.17), p[k][1], z0], C = [s * (q[k][0] + 0.17), q[k][1], z1], D = [s * (q[k + 1][0] + 0.17), k === 3 ? q[k][1] + 0.7 : q[k + 1][1], z1], E = [s * (p[k + 1][0] + 0.17), k === 3 ? p[k][1] + 0.7 : p[k + 1][1], z0]; const c = k === 3 ? '#a87443' : '#d8ad78'; if (s > 0) { b.quad('planks', C, A, E, D, c); b.quad('planks', A, C, D, E, mul(c, 0.5)); } else { b.quad('planks', A, C, D, E, c); b.quad('planks', C, A, E, D, mul(c, 0.5)); } } }
    b.pole('timber', [0, 1.2, L / 2 - 0.6], [0, 6.8, L / 2 + 1.4], 0.26, 0.2, 6, keel); b.pole('timber', [0, 1.2, -L / 2 + 0.8], [0, 6.4, -L / 2 - 0.4], 0.26, 0.24, 6, keel);
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const z = -8 + i * 4; b.pole('timber', [s * 4.3, 0, z], [s * 4.3, 6.4, z], 0.1, 0.09, 5, '#a87a4a'); b.pole('timber', [s * 4.3, 0, z + 0.6], [s * 3.2, 3.2, z], 0.11, 0.09, 5, '#8a6238'); } b.box('planks', s * 4.05, 3.7, 0, 0.75, 0.08, 17, '#cda36f', { skip: '' }); b.pole('timber', [s * 4.3, 4.7, -8.2], [s * 4.3, 4.7, 8.2], 0.05, 0.05, 4, '#a87a4a'); }
    b.at(-4.5, 0, 8.6, 0, () => { b.pole('timber', [-0.25, 0, 1.4], [-0.25, 3.8, 0], 0.05, 0.05, 4, '#a87a4a'); b.pole('timber', [0.25, 0, 1.4], [0.25, 3.8, 0], 0.05, 0.05, 4, '#a87a4a'); for (let i = 1; i < 9; i++) b.pole('timber', [-0.25, i * 0.42, 1.4 - i * 0.155], [0.25, i * 0.42, 1.4 - i * 0.155], 0.03, 0.03, 4, '#a87a4a'); });
  }
  function bridge() {
    const cx = -45, w = 16, z1 = 150, top = 0.02, soffit = -0.75, nA = 9, span = (z1 - QUAY) / nA, c = '#efe0c2';
    // deck and parapets in lengths so that chunks cull well
    for (let i = 0; i < nA; i++) {
      const zc = QUAY + span * (i + 0.5), R = (span - 4) / 2;
      b.at(cx, 0, zc, 0, () => {
        b.quad('cobble', [-w / 2, top, span / 2], [w / 2, top, span / 2], [w / 2, top, -span / 2], [-w / 2, top, -span / 2], '#fff');
        for (const s of [-1, 1]) b.at(s * w / 2, 0, 0, s * P2, () => { // arch face
          const k = 10; for (let q = 0; q < k; q++) { const a = Math.PI - q / k * Math.PI, a2 = Math.PI - (q + 1) / k * Math.PI, rise = -soffit * 0 + (WATER_Y * -1 + soffit), y = (g) => WATER_Y + Math.sin(g) * rise, A = [Math.cos(a) * R, y(a), 0], D = [Math.cos(a2) * R, y(a2), 0]; b.quad('stone', A, D, [D[0], 0, 0], [A[0], 0, 0], mul(c, 0.85), c); b.quad('stone', [A[0], A[1], -w / 2], [D[0], D[1], -w / 2], D, A, mul(c, 0.42)); b.beam('stone', A[0], A[1] + 0.12, D[0], D[1] + 0.12, 0.34, 0.12, '#fff5e0'); }
          for (const e of [-1, 1]) b.quad('stone', e < 0 ? [-span / 2, -6, 0] : [R, -6, 0], e < 0 ? [-R, -6, 0] : [span / 2, -6, 0], e < 0 ? [-R, 0, 0] : [span / 2, 0, 0], e < 0 ? [-span / 2, 0, 0] : [R, 0, 0], '#6f7455', c);
          b.box('stone', 0, -0.05, 0.05, span, 0.2, 0.3, '#fff5e0', { skip: '' });
        });
        // starling: a boat-shaped timber and rubble island round the pier
        b.at(0, WATER_Y - 2.4, span / 2, 0, () => { const l = w / 2 + 3.5, h = 3.1; const pts = [[-l, 0], [-w / 2, 2.6], [w / 2, 2.6], [l, 0], [w / 2, -2.6], [-w / 2, -2.6]]; for (let i2 = 0; i2 < 6; i2++) { const p = pts[i2], q = pts[(i2 + 1) % 6]; b.quad('timber', [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], '#4f4a35', '#8f7a56'); } b.quad('dirt', [-w / 2, h, 2.6], [w / 2, h, 2.6], [w / 2, h, -2.6], [-w / 2, h, -2.6], '#d8cba8'); b.tri('dirt', [w / 2, h, 2.6], [l, h, 0], [w / 2, h, -2.6], '#d8cba8'); b.tri('dirt', [-w / 2, h, -2.6], [-l, h, 0], [-w / 2, h, 2.6], '#d8cba8'); });
      });
    }
    // houses over the water, with gaps to look out
    const gaps = [[60, 65], [79, 84]]; let z = 65;
    for (const [a, e] of [[65, 79], [84, 98]]) for (const s of [-1, 1]) { row(cx + s * 3, a, e, s < 0 ? P2 : -P2, { depth: 6.2, open: 'se', shop: true, jetty: 0.3 }); }
    for (const s of [-1, 1]) for (const [a, e] of gaps) { b.box('stone', cx + s * 7.7, 0, (a + e) / 2, 0.5, 1.05, e - a, c, { skip: '' }); lampPost(W, cx + s * 3.6, (a + e) / 2); }
    W.solid(cx - 5.7, 62.5, 5, 0.6, 1.1, 0, false); W.solid(cx + 5.7, 62.5, 5, 0.6, 1.1, 0, false); void z;
    // an arched house over the roadway
    b.at(cx, 0, 81.5, 0, () => { b.at(0, 4.6, 0, 0, () => { for (const s of 'fb') wall(b, s, 7.4, 3.4, () => framed(W, 7.4, 2.9, { plaster: '#f7dfae', timber: '#4b3526', bays: 4, pattern: 'diamond' })); b.quad('planks', [-3.7, 0, -1.7], [3.7, 0, -1.7], [3.7, 0, 1.7], [-3.7, 0, 1.7], '#5a4029'); gableRoof(W, 7.4, 3.4, 2.9, 2, { eave: 0.4 }); }); for (const s of [-1, 1]) b.box('stone', s * 3.5, 0, 0, 0.6, 4.6, 3.2, c, { skip: 'd' }); W.solid(-3.5, 0, 0.6, 3.2, 8, 0, false); W.solid(3.5, 0, 0.6, 3.2, 8, 0, false); });
    // the great stone gate, shut
    b.at(cx, 0, 102.5, 0, () => { b.box('stone', 0, 0, 0, 15, 11, 6, c, { grad: 0.75 }); battlements(b, 15.3, 6.3, 11, c); for (const s of [-1, 1]) { b.lathe('stone', s * 7, 0, -3, [[1.9, 0], [1.7, 1], [1.7, 13], [2, 13.3], [2, 13.9]], 12, c); b.lathe('lead', s * 7, 13.9, -3, [[2.1, 0], [0.06, 3.4]], 12, '#a9bcc6'); } b.at(0, 0, -3, N, () => { door(W, 0, 3.6, 2.9, { arch: true, stone: true, c: '#5d3c25', lamp: false, z: 0.05 }); lantern(W, -3, 2.8, 0.5, true, 1.3); lantern(W, 3, 2.8, 0.5, true, 1.3); b.box('flat', 0, 6, 0.06, 1.6, 1.9, 0.1, '#b3272d', { skip: 'b' }); b.box('flat', 0, 6, 0.1, 0.4, 1.9, 0.1, '#f7f0e0', { skip: 'b' }); b.box('flat', 0, 6.8, 0.1, 1.6, 0.4, 0.1, '#f7f0e0', { skip: 'b' }); }); flagPole(W, 0, 11, 0, 6, '#f7f0e0', '#b3272d', { len: 3, tall: 1.9 }); W.solid(0, 0, 16, 7, 12); });
    for (const s of [-1, 1]) for (const [a, e] of [[107, 122], [127, 148]]) b.at(cx + s * 5.6, 0, (a + e) / 2, s < 0 ? P2 : -P2, () => { const n = Math.round((e - a) / 7); for (let i = 0; i < n; i++) b.at(-(e - a) / 2 + (i + 0.5) * (e - a) / n, 0, 0, 0, () => house(W, { w: (e - a) / n - 0.05, d: 6, simple: true, collide: false, sides: 'lr', shop: false })); });
    W.plan.push({ x: cx, z: 105, w: 14, d: 90, rot: 0, kind: 'bridge' });
  }
  function townWall() {
    const c = '#e6d8b8', H = 5.4;
    const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.ceil(L / 45); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.at(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, a, () => { b.box('stone', 0, 0, 0, L / n, H, 1.6, c, { grad: 0.7 }); battlements(b, L / n, 1.7, H, c, 'stone', 1.1, 0.9, 0.35); W.solid(0, 0, L / n, 1.6, H); }); } W.plan.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: L, d: 2, rot: a, kind: 'wall' }); };
    run(-129, -100, -46, -100); run(-36, -100, 129, -100); run(-128, -100, -128, -8); run(-128, 4, -128, 60); run(128, -100, 128, 2);
    const drum = (x, z, R = 3) => { b.lathe('stone', x, 0, z, [[R * 1.12, 0], [R, 1.2], [R, 8], [R + 0.3, 8.4], [R + 0.3, 9.2]], 12, c); b.lathe('roof', x, 9.2, z, [[R + 0.4, 0], [0.06, 4.2]], 12, '#e8d0c0'); W.round(x, z, R * 1.12, 9); };
    for (const [x, z] of [[-128, -100], [-88, -100], [0, -100], [44, -100], [88, -100], [128, -100], [-128, -52], [128, -52], [-128, 58]]) drum(x, z);
    const gate = (x, z, ry) => { b.at(x, 0, z, ry, () => { b.box('stone', 0, 0, 0, 10, 10, 4.4, c, { grad: 0.75 }); battlements(b, 10.3, 4.7, 10, c); for (const s of [-1, 1]) { b.lathe('stone', s * 5, 0, 1.6, [[2.2, 0], [2, 1], [2, 11.6], [2.3, 12], [2.3, 12.6]], 12, c); b.lathe('roof', s * 5, 12.6, 1.6, [[2.4, 0], [0.06, 3.6]], 12, '#e8d0c0'); } b.at(0, 0, 2.2, 0, () => { door(W, 0, 3.4, 2.7, { arch: true, stone: true, c: '#5d3c25', lamp: false }); for (const s of [-1, 1]) lantern(W, s * 2.4, 2.7, 0.5, true, 1.2); windowAt(W, 0, 6.2, 2, 1.8, { frame: '#efe2c6' }); }); W.solid(0, 0.4, 14, 5.4, 12); }); };
    gate(-41, -100, 0); gate(-127, -2, P2);
  }
  function farBank() {
    // Southwark, low and hazy
    for (let x = -260; x < 260; x += 65) b.at(x + 32, 0, 152, 0, () => { b.quad('stone', [32.5, -6, -2], [-32.5, -6, -2], [-32.5, -1.2, -2], [32.5, -1.2, -2], '#6f7455', '#c9bc99'); b.quad('grassland', [-32.5, -1.2, 60], [32.5, -1.2, 60], [32.5, -1.2, -2], [-32.5, -1.2, -2], '#f3efc8'); });
    let x = -170; while (x < 190) { const w = 6 + r() * 3.5; if (!(x > -52 && x < -36) && !(x > 34 && x < 74) && !(x > -84 && x < -58)) b.at(x + w / 2, -1.2, 158 + r() * 2.5, N, () => house(W, { w, d: 8, simple: true, collide: false, back: false, sides: r() < 0.4 ? 'lr' : '', shop: false, jetty: 0.3 })); x += w + (r() < 0.25 ? 4 : 0.2); }
    if (high) { x = -150; while (x < 170) { const w = 7 + r() * 4; if (r() < 0.6 && !(x > 30 && x < 78)) b.at(x + w / 2, -1.2, 178 + r() * 8, N, () => house(W, { w, d: 8, simple: true, collide: false, back: false, shop: false, floors: 2 })); x += w + 3; } }
    b.at(54, -1.2, 176, N, () => playhouse(W));
    b.at(-71, -1.2, 170, 0, () => { const c = '#e6d8b8'; b.box('stone', 0, 0, 0, 26, 11, 9, c); b.at(0, 11, 0, 0, () => gableRoof(W, 26, 9, 0, 5, { mat: 'lead', sag: 0, over: 0.1 })); b.box('stone', 4, 0, 0, 8.5, 25, 8.5, c); b.at(4, 0, 0, 0, () => battlements(b, 8.8, 8.8, 25, c)); for (const i of [-1, 1]) for (const j of [-1, 1]) b.lathe('stone', 4 + i * 4, 25, j * 4, [[0.7, 0], [0.7, 2.4], [0.05, 5]], 4, c, { flat: true, a0: Math.PI / 4 }); wall(b, 'b', 26, 9, () => { for (const q of [-10, -6.5, 9.5]) b.quad('gothic', [q - 1.1, 3, 0.06], [q + 1.1, 3, 0.06], [q + 1.1, 8.6, 0.06], [q - 1.1, 8.6, 0.06], '#fff', '#fff', [0, 0, 1, 1]); }); });
    // open country beyond the wall and down river
    b.lock = 'far'; const f = '#f3efc8';
    b.quad('grassland', [-700, -0.35, -100], [700, -0.35, -100], [700, -0.35, -700], [-700, -0.35, -700], f); b.quad('grassland', [-700, -0.35, 57], [-128, -0.35, 57], [-128, -0.35, -100], [-700, -0.35, -100], f); b.quad('grassland', [128, -0.35, 57], [700, -0.35, 57], [700, -0.35, -100], [128, -0.35, -100], f); b.quad('grassland', [-700, -1.3, 700], [700, -1.3, 700], [700, -1.3, 205], [-700, -1.3, 205], f);
    for (const s of [-1, 1]) { const a = s < 0 ? -700 : 140, e = s < 0 ? -140 : 700; b.quad('dirt', [a, -5, 63], [e, -5, 63], [e, -0.35, 57], [a, -0.35, 57], '#a09a74', '#e2d6ae'); }
    b.quad('grassland', [-700, -1.2, 212], [-260, -1.2, 212], [-260, -1.2, 150], [-700, -1.2, 150], f); b.quad('grassland', [260, -1.2, 212], [700, -1.2, 212], [700, -1.2, 150], [260, -1.2, 150], f);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = 380 + r() * 170, hx = Math.sin(a) * d, hz = Math.cos(a) * d; if (Math.abs(hz - 105) < 130 && Math.abs(hx) > 200) continue; b.blob('flat', hx, -8, hz, 110 + r() * 90, 24 + r() * 26, 80 + r() * 60, '#6f8650', '#a5b26b', r, 0.08, 12, 6); }
    b.lock = null;
  }
  function windmill() {
    const x = 112, z = -72; b.at(x, 0, z, 0.7, () => { b.lathe('stone', 0, 0, 0, [[3.4, 0], [3.2, 1]], 12, '#e6d8b8'); b.lathe('plaster', 0, 1, 0, [[3.1, 0], [2.1, 8.4]], 12, '#fff3d9', { cap: false }); for (const y of [3.4, 6]) b.at(0, y, 3.05 - (y - 1) * 0.12, 0, () => windowAt(W, 0, 0, 0.9, 1.1, { z: 0.06 })); b.at(0, 0, 2.95, 0, () => door(W, 0, 1.3, 2.2, { z: 0.2 })); b.lathe('thatch', 0, 9.3, 0, [[2.6, 0], [2.1, 1.3], [0.9, 2.6], [0.05, 3.1]], 12, '#fff'); W.round(0, 0, 3.4, 10); W.plan.push({ x, z, w: 6, d: 6, rot: 0.7, kind: 'house' }); });
    W.mill = { x: x + Math.sin(0.7) * 2.9, y: 10, z: z + Math.cos(0.7) * 2.9, yaw: 0.7 };
  }
  function harbourLife() {
    // moored and passing shipping: the models of js/world/ship.js, set afloat by city.js. ry: 0 = bow to the south (+z)
    W.ships = [
      { x: -23.3, z: 77, ry: 0, cls: 'barque', length: 28, flag: 'dutch', colors: ['#2d5c46', '#d9bf78'] },
      { x: 82, z: 66.8, ry: -P2, cls: 'galleon', length: 34, flag: 'navy', colors: ['#8c1f28', '#dcb862'], near: true },
      { x: 40, z: 112, ry: 1.9, cls: 'merchantman', length: 30, flag: 'england', sail: 2 }, { x: 110, z: 128, ry: -1.2, cls: 'balinger', length: 23, flag: 'england', sail: 3 },
      { x: -88, z: 66.4, ry: P2, cls: 'hoy', length: 18, flag: 'england', look: 'fisher' }, { x: -92, z: 118, ry: -1.3, cls: 'caravel', length: 26, flag: 'france', colors: ['#5f2f45', '#dcc68e'], sail: 2 },
    ];
    for (const s of W.ships) W.lamps.push({ x: s.x - Math.sin(s.ry) * s.length * 0.5, y: 2.6, z: s.z - Math.cos(s.ry) * s.length * 0.5, size: 0.8, pool: 0 });
  }
  return { W, swapped };
}

/** Ground: cobble, grass and earth blended by a painted mask, with soft shade at the foot of walls. */
export function groundMask(W, high) {
  const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht), r = rng(77);
  g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ);
  const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
  soft('rgb(0,255,0)', 3); // green ground
  for (const [x, z, w, h] of [[-128, -100, 82, 92], [-34, -100, 122, 14], [88, -100, 42, 100], [-29, 15, 21, 16], [18, 15, 9, 16], [55, -64, 8, 56], [-66, 6, 5, 30], [-89, 9.5, 9, 9], [-77.5, 9.5, 9, 9], [-89, 31.5, 9, 9], [-77.5, 31.5, 9, 9], [90, 3, 38, 44]]) g.fillRect(x, z, w, h);
  for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(-126 + r() * 250, -98 + r() * 105, 1 + r() * 2, 0.6 + r() * 1.2, r() * 3, 0, 7); g.globalAlpha = 0.35; g.fill(); } g.globalAlpha = 1;
  soft('rgb(0,0,0)', 2); // worn earth paths across the green
  const path = (pts, w) => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  path([[88, -8], [97, -14], [95, -30], [95, -44], [90, -60], [97, -78], [108, -80], [112, -70]], 3.4); path([[95, -30], [106, -27], [114, -30]], 3); path([[-41, -80], [-60, -82], [-82, -82], [-102, -78], [-116, -60], [-118, -30], [-112, -6]], 3.2); path([[-82, -10], [-96, -16], [-112, -20]], 2.4); path([[-82, -12], [-62, -16], [-50, -24]], 2.6); path([[90, -70], [80, -68]], 4);
  soft('rgb(255,0,0)', 1.6); g.lineCap = 'butt';
  for (const [x0, z0, x1, z1, w] of STREETS) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
  g.fillRect(41, 40, 14, 20);
  g.shadowBlur = 0;
  // wheel ruts and mud patches break up the paving
  for (let i = 0; i < 130; i++) { const s = STREETS[(r() * STREETS.length) | 0], t = r(), x = s[0] + (s[2] - s[0]) * t + (r() - 0.5) * s[4], z = s[1] + (s[3] - s[1]) * t + (r() - 0.5) * s[4], R = 0.7 + r() * r() * 5.5; const gr = g.createRadialGradient(x, z, 0, x, z, R); gr.addColorStop(0, `rgba(40,0,0,${0.4 + r() * 0.4})`); gr.addColorStop(1, 'rgba(40,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, z - R, 2 * R, 2 * R); }
  // blue = shade, added on top
  g.globalCompositeOperation = 'lighter';
  for (const f of W.feet) {
    g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0));
    for (const [grow, a] of f.r ? [[0.7, 70], [0.3, 60]] : [[1.9, 34], [1.1, 42], [0.5, 60]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); }
    g.restore();
  }
  const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
}

/** Parchment town plan for the UI map and minimap. */
export function townMap(W) {
  const B = { minX: -135, maxX: 135, minZ: -106, maxZ: 116 }, k = 4, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(5);
  g.fillStyle = '#ead7ab'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, r() < 0.5 ? 'rgba(255,244,208,.16)' : 'rgba(150,105,50,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ);
  g.fillStyle = 'rgba(126,146,84,.35)'; g.fillRect(-128, -100, 82, 92); g.fillRect(88, -100, 40, 100); g.fillRect(-34, -100, 122, 14); g.fillRect(-90, 6, 27, 36);
  g.strokeStyle = '#f7eccb'; g.lineCap = 'butt'; for (const [x0, z0, x1, z1, wd] of STREETS) { g.lineWidth = wd; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
  g.fillStyle = '#8fb4b6'; g.fillRect(-140, 60, 280, 60); g.strokeStyle = 'rgba(48,86,98,.45)'; g.lineWidth = 0.4;
  for (let i = 0; i < 90; i++) { const x = -134 + r() * 266, z = 65 + r() * 48; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
  g.fillStyle = '#c2a16c'; g.fillRect(-31.6, 60, 3.4, 20); g.strokeStyle = '#4d3520'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-135, 60); g.lineTo(135, 60); g.stroke();
  for (const p of W.plan) {
    g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.55; g.strokeStyle = '#5a3b22';
    const box = (x, z, bw, d, f) => { g.fillStyle = f; g.fillRect(x - bw / 2, z - d / 2, bw, d); g.strokeRect(x - bw / 2, z - d / 2, bw, d); };
    if (p.id === 'church') { box(0, 0, p.w, 22, '#d9b04c'); box(0, 0, 12, 40, '#d9b04c'); box(0, 0, 13, 13, '#f0cf77'); } else if (p.id) box(0, 0, p.w, p.d, '#d9b04c');
    else if (p.kind === 'house') { box(0, 0, p.w, p.d, '#c98e63'); g.strokeStyle = 'rgba(90,59,34,.5)'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(-p.w / 2, 0); g.lineTo(p.w / 2, 0); g.stroke(); } else if (p.kind === 'tower') { box(0, 0, p.w, p.d, '#cdbf9d'); box(1, 0, 23, 23, '#f0e3c2'); } else if (p.kind === 'wall') box(0, 0, p.w, p.d, '#8d7350'); else if (p.kind === 'bridge') { box(0, 0, p.w, p.d, '#cdb388'); g.fillStyle = '#f7eccb'; g.fillRect(-2.6, -p.d / 2, 5.2, p.d); } else box(0, 0, p.w, p.d, '#b98a57');
    g.restore();
  }
  for (const [, x, z, s] of W.trees) { g.fillStyle = 'rgba(92,120,58,.85)'; g.beginPath(); g.arc(x, z, 1.9 * s, 0, 7); g.fill(); g.strokeStyle = '#42592c'; g.lineWidth = 0.35; g.stroke(); }
  g.fillStyle = '#4a321d'; g.textAlign = 'center'; const label = (t, x, z, s, a = 0) => { g.save(); g.translate(x, z); g.rotate(a); g.font = `italic ${s}px Georgia, serif`; g.fillText(t, 0, 0); g.restore(); };
  g.fillStyle = '#28505c'; label('T H E   R I V E R', 45, 92, 8); g.fillStyle = '#6d4c2c'; label('Main street', -64, -0.3, 4.4); label('Tower', 109, -1, 5);
  g.restore();
  g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36);
  return { image: c, bounds: B };
}
export const newMill = (b) => { for (let i = 0; i < 4; i++) b.at(0, 0, 0, 0, () => { b.box('timber', 0, 0, 0, 0.2, 7, 0.14, '#7a5535', { skip: '' }); b.quad('cloth', [0.1, 1.2, 0.08], [1.5, 1.2, 0.2], [1.5, 6.8, 0.2], [0.1, 6.8, 0.08], '#f3e6c6'); for (let k = 0; k < 7; k++) b.box('timber', 0.8, 1.2 + k * 0.9, 0.05, 1.5, 0.07, 0.06, '#8a6238', { skip: '' }); }, 0, i * Math.PI / 2); b.at(0, 0, -0.9, 0, () => b.cyl('timber', 0, 0, 0, 0.3, 0.26, 1.2, 8, '#936a45'), Math.PI / 2); };

/** Everything that js/city/city.js needs to know about a town. js/city/santiago.js is another. */
export const LONDON_PLAN = {
  id: 'london', name: 'London', pack: 'london', SIGNS, prompts: { harbour: 'Enter the Harbour Office', market: 'Enter the Market', shipyard: 'Enter the Shipyard', tavern: "Enter the Mermaid's Elbow", adventurers: "Enter the Adventurers' Guild", merchants: "Enter the Merchants' Guild", admiralty: 'Enter the Admiralty', bank: 'Enter the Bank', church: "Enter St Paul's", library: 'Enter the Library', palace: 'Enter the Royal Palace', tailor: "Enter the Tailor's shop" },
  build: buildTown, groundMask, townMap, WALK, SPAWN, STREETS, SHIP_BERTH, TREES: props.TREES, mill: newMill,
  boats: [(b) => { props.rowBoat(b, 10, 62, 1.4, '#a5563c', 0); props.rowBoat(b, 13.2, 64.6, 1.8, '#a87245', 0); }, (b) => { props.rowBoat(b, -34.4, 63.5, 0.2, '#4f7a86', 0); props.rowBoat(b, -56, 62.3, 1.6, '#a87245', 0); props.rowBoat(b, 74, 100, 0.8, '#7f8a4c', 0); props.rowBoat(b, 6, 92, 2.2, '#a87245', 0); }],
  folk: LONDON_FOLK, // ground, water and scenery: only for towns that differ from the Thames
};
