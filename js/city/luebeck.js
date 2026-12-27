/** Lübeck on foot, 1588: up from the salt stores through the leaning gate to the market, the black-glazed town hall and the twin spires of St Mary's. */
import { begin, plan, wharf, jetty, dress, minster, tower, rampart, gabled, gable, lancet, needle, K, P2, N, PALE, TAR, RED, CLAY, COPPER, mul, pick, wall, panel, windowAt, door, gableRoof, gableRoofZ, chimney, flagPole, lantern, hipRoof } from './hansa.js';
import { HOUSES, TOWNSFOLK, BARKS } from '../game/data/towns/luebeck.js';

const STREETS = [[-66, 53, 66, 53, 13], [0, 52, 0, 2, 8], [-60, 24, 60, 24, 7], [-46, 48, -46, -52, 6.5], [46, 48, 46, -52, 6.5], [-60, -26, 60, -26, 7], [-46, -43, 46, -43, 7]];
const SQUARE = [-24, -23, 48, 27], BLACK = '#6d5a58', C = '#ecb39c';

function build(ctx, high, pack = null) {
  const T = begin(ctx, high, 1143, { pack, styles: ['steps', 'steps', 'niche', 'curve'], stoop: 0.12, shop: 0.18 }), { W, b, r, place, row, wild } = T;

  /* the Holsten Gate: two towers that have sunk towards each other, and the way in between them */
  b.at(0, 0, 38, 0, () => {
    for (const s of [-1, 1]) b.at(s * 7.4, 0, 0, 0, () => {
      b.lathe('brick', 0, 0, 0, [[4.7, 0], [4.5, 5], [4.4, 13]], high ? 22 : 14, C, { cap: false }); for (const y of [4.6, 8.9, 12.7]) { b.lathe('stone', 0, y, 0, [[4.72, 0], [4.72, 0.5]], high ? 22 : 14, PALE, { cap: false }); b.lathe('brick', 0, y + 0.5, 0, [[4.62, 0], [4.62, 0.25]], high ? 22 : 14, BLACK, { cap: false }); }
      for (let i = 0; i < 12; i++) b.at(0, 0, 0, i * 0.5236, () => b.at(0, 0, 4.42, 0, () => { lancet(b, 0, 5.8, 0.8, 2.4, i % 2 === 0); lancet(b, 0, 10, 0.8, 2.2, i % 2 === 1); })); b.lathe('roof', 0, 12.9, 0, [[5.1, 0], [2.4, 4.6], [0.05, 10.2]], high ? 22 : 14, '#8f8f98'); b.blob('flat', 0, 23.5, 0, 0.2, 0.4, 0.2, '#c99a35', '#ffe28d', r, 0, 6, 4); W.solid(0, 0, 8.6, 8.6, 14);
    }, 0, s * 0.022);
    for (const s of [0, N]) b.at(0, 0, 0, s, () => { b.box('brick', 0, 4.6, 2.6, 7.4, 9.6, 0.5, C, { skip: '' }); for (const e of [-1, 1]) b.box('brick', e * 2.9, 0, 2.6, 1.6, 4.8, 0.5, C); for (let i = 0; i < 5; i++) { b.box('brick', -2.8 + i * 1.4, 14.2, 2.6, 1.25, [1.4, 2.8, 4, 2.8, 1.4][i], 0.5, i % 2 ? BLACK : C, { skip: '' }); b.at(0, 0, 2.86, 0, () => lancet(b, -2.8 + i * 1.4, 10.2, 0.85, 3, false)); } b.at(0, 0, 2.86, 0, () => { for (const x of [-1.8, 0, 1.8]) windowAt(W, x, 6.4, 1, 1.6, { frame: PALE }); b.box('stone', 0, 9.2, 0.05, 7.2, 0.5, 0.1, PALE, { skip: 'b' }); }); b.beam('stone', -2.2, 4.4, 2.2, 4.4, 0.5, 0.3, PALE, 2.75); });
    b.box('brick', 0, 4.6, 0, 6, 9, 5, mul(C, 0.8), { skip: 't' }); hipRoof(W, 7, 5.2, 14, 3, { c: '#8f8f98', eave: 0 }); for (const e of [-1, 1]) W.solid(e * 2.9, 0, 1.6, 5.6, 5); lantern(W, 1.4, 3.6, 3.2, true);
  }); for (const e of [-1, 1]) { W.plan.push({ x: e * 7.4, z: 38, w: 9, d: 9, rot: 0, kind: 'tower', R: 4.6 }); rampart(W, e * 12, 38, e * 66, 38, 4.2, { c: C, mat: 'brick', t: 1.4 }); }

  /* six salt stores on the wharf, each with another gable */
  for (let i = 0; i < 6; i++) { const w = 6.2, x = -59 + i * 6.3, st = ['steps', 'niche', 'curve', 'steps', 'niche', 'curve'][i]; b.at(x, 0, 42.6, 0, () => gabled(W, { w, d: 7, floors: 3, c: RED[i % 5], tile: CLAY[i % 5], style: st, lamp: false, sides: i === 5 ? 'r' : i ? '' : 'l' })); W.plan.push({ x, z: 42.6, w, d: 7, rot: 0, kind: 'house' }); }

  place('quay', 32, 42.8, 0, { w: 10, d: 6.6, doorX: -2, doorZ: 0.1, trigger: 1.6, top: 9, s: { x: 5.2, y: 4.4, board: false } }, (w, d) => { gabled(W, { w, d, floors: 2, c: '#e0a88c', style: 'steps', sides: 'lr', doorX: -2 }); flagPole(W, 4.4, 6, 2.6, 6, '#f4efe2', '#b3262d'); K.barrel(W, 4, d / 2 + 0.9); K.crate(W, 2.4, d / 2 + 1, 0.9); });
  place('inn', -33, -31.6, 0, { w: 13, d: 11, doorX: 0, doorZ: 0.7, trigger: 2.2, top: 10, s: { x: 7, y: 4.6, board: false } }, (w, d) => { // the house of the seafarers' guild, 1535: a high stepped gable, and benches carved like the sides of ships
    gabled(W, { w, d, floors: 2, c: '#c98a72', tile: '#c08c78', style: 'steps', sides: 'lr', doorX: 0.01, hoist: false }); for (const e of [-1, 1]) { b.box('stone', e * 1.9, 0, d / 2 + 0.9, 0.5, 2.6, 1.6, PALE); b.blob('stone', e * 1.9, 2.9, d / 2 + 1, 0.4, 0.4, 0.4, '#cfc3ac', PALE, r, 0, 8, 6); W.solid(e * 1.9, d / 2 + 0.9, 0.5, 1.6, 2.5); b.at(e * 4.3, 0, d / 2 + 1.7, 0, () => K.bench(W, 0, 0, true)); }
    b.at(0, 8.2, d / 2 + 0.3, 0, () => { b.quad('flat', [-1.4, 0, 0], [1.4, 0, 0], [1.8, 0.8, 0], [-1.8, 0.8, 0], '#6b4a2f', '#a87245'); b.pole('timber', [0, 0.7, 0], [0, 3, 0], 0.06, 0.05, 4, TAR); b.quad('cloth', [-1.1, 1.2, 0.05], [1.1, 1.2, 0.05], [0.9, 2.6, 0.05], [-0.9, 2.6, 0.05], '#f4e8cd'); });
  });
  place('hall', 0, -31.2, 0, { w: 32, d: 9, doorX: 0, doorZ: 3.2, trigger: 4.8, top: 12, s: { x: 4.6, y: 4.4, z: 3, board: false } }, (w, d) => { // three pointed turrets and round holes for the wind, in black and red courses
    const h = 11; for (const s of 'fbrl') wall(b, s, w, d, (q) => { for (let y = 0; y < h; y += 1.1) panel(b, 'brick', 0, y, q, 1.1, ((y / 1.1) | 0) % 2 ? BLACK : C, 0.92, 0.95); });
    wall(b, 'f', w, d, () => { for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; lancet(b, x, 6.2, 1.7, 3.6); } b.box('brick', 0, h, -0.3, w, 7.4, 0.7, BLACK, { skip: '' }); for (const x of [-9.6, 0, 9.6]) { b.at(x, h + 4, 0.08, 0, () => { b.at(0, 0, 0, 0, () => b.lathe('flat', 0, 0, 0, [[2, 0], [2, 0.06]], 22, '#8fb2c4'), P2); b.at(0, 0, 0, 0, () => b.lathe('stone', 0, 0, 0, [[2.35, 0], [2.35, 0.08], [2, 0.12]], 22, C, { cap: false }), P2); }); } for (const x of [-15.2, -4.8, 4.8, 15.2]) { b.cyl('brick', x, 0, 0.2, 0.95, 0.95, h + 9, 8, C); needle(b, x, h + 9, 0.2, 1.05, 6, COPPER); } });
    b.at(0, 0, d / 2 + 1.6, 0, () => { for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4 || true) b.lathe('stone', -14 + i * 4, 0, 1.4, [[0.42, 0], [0.32, 0.4], [0.32, 3.3], [0.45, 3.6]], 8, PALE); b.box('stone', 0, 3.6, 0, w - 1, 0.5, 3.4, PALE, { skip: '' }); b.box('stone', 0, 4.1, 1.5, w - 1, 1, 0.24, PALE, { skip: '' }); for (let i = 0; i < 8; i++) W.round(-14 + i * 4, 1.4, 0.45, 4, false); }); // the arcade, of pale Gotland stone
    door(W, 0, 2.4, 3.2, { arch: true, stone: true, c: '#5a2f24', z: d / 2 + 0.03 }); gableRoof(W, w, d, h, 5, { c: '#8f8f98', over: 0, eave: 0.1, sag: 0, n: 1, gable: (gw, gh) => b.tri('brick', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], C) }); W.solid(0, 0, w, d, 18, 0.4);
  });
  place('church', 0, -72, 0, { w: 27, d: 46, doorZ: 0.2, trigger: 1.8, top: 14, s: { x: 5.2, y: 3.8, z: 0.05, board: false } }, (w, d) => { minster(W, { w, d, h: 17, th: 33, T: 10, towers: 2, spire: 27, c: C, roof: '#8f9aa0', spireC: COPPER, pitch: 0.75 }); for (const e of [-1, 1]) b.at(e * (w / 2 + 2.4), 0, -6, 0, () => { b.box('brick', 0, 0, 0, 5, 8, 30, C); b.quad('roof', [e * 2.7, 8, 15.2], [e * 2.7, 8, -15.2], [e * -2.4, 11, -15.2], [e * -2.4, 11, 15.2], '#8f9aa0'); b.quad('roof', [e * -2.4, 11, 15.2], [e * -2.4, 11, -15.2], [e * 2.7, 8, -15.2], [e * 2.7, 8, 15.2], '#8f9aa0'); W.solid(0, 0, 5, 30, 10); }); });
  place('yard', 47, 43, 0, { w: 9.6, d: 6.4, doorX: 0, doorZ: 0.3, trigger: 1.6, s: { x: 5, y: 3.6, z: 0, board: false } }, (w, d) => { for (const s of 'fbrl') wall(b, s, w, d, (q) => b.box('planks', 0, 0, 0, q, 3.8, 0.14, '#6b5642', { turn: true, skip: 'd' })); gableRoof(W, w, d, 3.8, 3, { c: '#cf9a80', over: 0.4, eave: 0.6, sag: 0.1, barge: TAR, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#6b5642') }); wall(b, 'f', w, d, () => door(W, 0, 2.6, 2.7, { c: '#4a5a46', z: 0.1 })); W.solid(0, 0, w, d, 6, 0.4); });
  b.at(59, 0, 51, 0.05, () => { // what is left of the Eagle: keel, ribs, some black planks, and the bird itself on the ground
    const L = 17, half = (t) => 3.6 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86)) ** 0.5, at = (t, u, e) => [e * half(t) * (0.2 + 0.8 * Math.sin(u * P2)), 0.7 + u * 5.4 + Math.abs(t - 0.5) ** 2 * 5, (t - 0.5) * L]; b.box('timber', 0, 0.3, 0, 0.5, 0.5, L, '#4a3a2c', { skip: '' });
    for (let i = 0; i <= 12; i++) for (const e of [-1, 1]) { const top = 6 - ((i * 7 + (e > 0 ? 2 : 0)) % 4); for (let k = 0; k < top; k++) b.pole('timber', at(i / 12, k / 6, e), at(i / 12, (k + 1) / 6, e), 0.17, 0.14, 5, '#6b4f38'); if (i < 7) for (let k = 0; k < 4; k++) if ((i + k) % 3) { const q = [at(i / 12, k / 6, e), at((i + 1) / 12, k / 6, e), at((i + 1) / 12, (k + 0.9) / 6, e), at(i / 12, (k + 0.9) / 6, e)]; b.quad('planks', ...(e > 0 ? [q[1], q[0], q[3], q[2]] : q), '#4f4038'); b.quad('planks', ...(e > 0 ? q : [q[1], q[0], q[3], q[2]]), '#3a2e26'); } }
    W.solid(0, 0, 7, L, 6, 0.3); b.at(-5.4, 0.35, 5.6, 0.7, () => { b.blob('flat', 0, 0.2, 0, 0.5, 0.4, 1.1, '#9a7a35', '#e8c15c', r, 0.05, 8, 5); b.blob('flat', 0, 0.45, 1.3, 0.28, 0.3, 0.4, '#9a7a35', '#f0d27c', r, 0, 7, 5); for (const e of [-1, 1]) b.quad('planks', [e * 0.3, 0.4, 0.7], [e * 2.4, 0.15, -0.2], [e * 2.1, 0.1, -1.3], [e * 0.3, 0.35, -0.7], '#c99a35', '#e8c15c'); }); W.round(-5.4, 5.6, 1.2, 1);
  });

  /* the streets */
  row(11.6, 5, -14, 'e', { d: 9, shop: 1 }); row(11.6, 5, 14, 'w', { d: 9, shop: 1 }); row(-32, -7, 20, 's', { d: 8 }); row(7, 32, 20, 's', { d: 8 }); for (const s of [-1, 1]) { const o = s < 0 ? 'w' : 'e', i = s < 0 ? 'e' : 'w'; row(33, 28, s * 42.4, o, { d: 7, ends: false }); row(20, -14, s * 42.4, o, { d: 8 }); row(20, -22, s * 49.6, i, { d: 8, tall: 0.6 }); row(-30, -54, s * 49.6, i, { d: 8 }); }
  row(-25, -5, 28, 'n', { d: 6 }); row(5, 24, 28, 'n', { d: 6 }); row(20.4, 37, -31, 's', { d: 9, styles: ['niche'], tall: 1 }); row(-40, -22, -54, 's', { d: 7 }); row(22, 40, -54, 's', { d: 7 });
  dress(T, { stalls: [[-15, -5, 0.2], [-8, -15, 1.4], [9, -6, -0.3], [13, -14, -1.3], [13, -6, 0]], crates: [[-22, 56], [-14, 50], [18, 56.4], [8, 49], [-40, 56]], lamps: [[-6, 48], [6, 48], [-20, 52], [24, 51], [-5, 28], [5, 28], [-22, 0], [22, 0], [-22, -21], [23.6, -18], [-43, 20], [43, 20], [-43, -30], [43, -30], [-50, 52]], carts: [[-30, 51, 1.5, 'sacks', true], [-11, -20, 0.4, 'hay']], benches: [[8, -11]], trees: [[0, -20, -58, 1], [0, 20, -58, 1], [1, 60, -40, 1], [1, -60, -38, 1], [0, -60, 8, 1.1], [0, 60, 10, 1]], crane: [30, 55.6, 0] });
  for (let i = 0; i < 14; i++) K.gravestone(W, 24 + r() * 12, -66 - r() * 14); wharf(W, { bollards: [-30, -10, 5, 14, 30, 50] }); jetty(W, 38);
  /* white sacks of Lüneburg salt */ for (let i = 0; i < 15; i++) K.sack(W, -56 + (i % 5) * 0.8, 49.4 + ((i / 5) | 0) * 0.7, 0, '#f4efe4'); W.solid(-54.4, 50.1, 4.2, 2.4, 1.2);
  for (const [x, z] of [[-66, 38], [66, 38], [-66, -58], [66, -58]]) tower(W, x, z, 3.2, 8.5, { c: C, mat: 'brick', roof: '#c08c78' }); for (const s of [-1, 1]) rampart(W, s * 66, 38, s * 66, -58, 4.6, { c: C, mat: 'brick' }); rampart(W, -66, -58, -22, -58, 4.6, { c: C, mat: 'brick' }); rampart(W, 22, -58, 66, -58, 4.6, { c: C, mat: 'brick' });
  b.at(-88, 0, -30, 0.5, () => { minster(W, { w: 14, d: 26, h: 10, th: 26, T: 7, spire: 24, c: C, roof: '#8f9aa0' }); }); b.at(92, 0, -20, -0.4, () => { minster(W, { w: 15, d: 28, h: 10, th: 24, T: 7, spire: 26, c: '#c98a72', roof: '#8f9aa0' }); }); // two of the other five
  wild(90, { pines: 0.12, back: -98 }); W.ships = [{ cls: 'flyboat', flag: 'hansa', x: -30, z: 88, ry: 0.4 }, { cls: 'hoy', flag: 'hansa', x: 74, z: 90, ry: -0.7 }, { cls: 'barque', flag: 'denmark', x: -84, z: 118, ry: 1.2 }].slice(0, high ? 3 : 2);
  return { W, swapped: {} };
}

export const PLAN = plan({
  id: 'luebeck', pack: ['street', 'harbour', 'hanse-houses'], name: 'Lübeck', seed: 1143, land: 'fields', STREETS, squares: [SQUARE], greens: [[22, -84, 16, 24], [-38, -84, 16, 24]], inner: [-66, -58, 132, 118],
  SIGNS: Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [k, v.sign])), prompts: Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [k, v.prompt])), build,
  WALK: [{ x0: -64.6, x1: 64.6, z0: -56.6, z1: 59.1 }, { x0: 36.4, x1: 39.6, z0: 50, z1: 80.4 }], SPAWN: { x: 11, z: 52.5, yaw: N * 0.92 }, tint: [1.06, 0.97, 0.92],
  labels: [['T H E   R I V E R', 22, 92, 6, 0, true], ['Square', 0, -9, 3.6], ['Gate', 0, 46.6, 3], ['Storehouses', -44, 49, 3]],
  folk: {
    nodes: { a: [-60, 53], b: [-30, 53], c: [0, 52], d: [26, 53], e: [38, 52], f: [50, 54], g: [38, 70], h: [0, 44], i: [0, 24], j: [-24, 24], k: [-46, 24], l: [24, 24], m: [46, 24], n: [0, 8], o: [0, 2], p: [-19, 1], q: [19, 1], r: [-20, -20], s: [20, -20], t: [-33, -21.4], u: [32, -26], v: [-46, -26], w: [46, -26], x: [-46, -43], y: [46, -43], z: [-18, -43], aa: [18, -43], ab: [-46, 0], ac: [46, 0] },
    ways: 'a-b b-c c-d d-e e-f e-g c-h h-i i-j j-k i-l l-m i-n n-o o-p o-q p-r q-s r-t t-v s-u u-w v-x w-y x-z y-aa z-aa k-ab ab-v m-ac ac-w r-s'.split(' ').map((s) => s.split('-')),
    barks: BARKS, people: TOWNSFOLK, street: [[10, -8], [-14, 52]], at: {}, guards: [[-4.6, 43.8, 0], [4.6, 43.8, 0]], chat: [[-9, -6, 0.8], [-8, -5.2, -2.2], [18, 53.6, 1], [19.2, 54.2, -2.2], [40, -24, 0.4]],
    guard: { coat: 0xf4efe2, trim: 0xb3262d, hose: 0xb3262d, hatStyle: 'helmet', beard: 'short', hair: 0x9a7444, skin: 0xf0c8a4, item: 'halberd', boots: true, build: 'broad' }, place: (w) => (w.z > 44 ? 'quay' : w.kind === 'stall' ? 'square' : w.z < -44 ? 'church' : 'any'), pigeons: [[-4, -14], [12, -18]], hens: [-52, 30],
  },
});
