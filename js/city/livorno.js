/** Livorno on foot, 1589: a town drawn with a ruler and not yet finished. Coloured plaster, green shutters, scaffolding, a brick fort with a round tower on the harbour, and white mountains far off to the north. */
import { makeTown, peopleOf } from './plan.js';
import { mul } from '../gfx/batch.js';
import { TREES, arcade, dome, archWindow } from './southern.js';
import { wall, panel, door, battlements, gableRoofZ } from './kit.js';
import { LIVORNO as T } from '../game/data/towns/livorno.js';

const PLASTER = ['#f6d49a', '#efb98a', '#f7e4bd', '#e9a37e', '#f2dcae', '#f0c6a6'], TILES = ['#eebfa2', '#e2ab8c', '#f2cbb0'], BRICK = '#dc9a7c', PALE = '#f6ecd6', POLE = '#a98055';

/** Poles, planks, a ladder and a pulley in front of a wall that nobody has finished. In the frame of its wall, foot at y = 0. */
function scaffold(b, w, h, z = 0.9) {
  const n = Math.max(2, Math.round(w / 2.4)); for (let i = 0; i <= n; i++) for (const e of [0.1, 1.3]) b.cyl('timber', -w / 2 + w * i / n, 0, z + e, 0.07, 0.06, h + 1.6, 5, POLE);
  for (let y = 2.4; y < h; y += 2.4) { b.box('planks', 0, y, z + 0.7, w + 0.6, 0.1, 1.3, '#c9a474', { skip: '', turn: true }); b.box('timber', 0, y + 0.95, z + 1.34, w + 0.6, 0.08, 0.08, POLE, { skip: '' }); }
  for (const e of [-0.22, 0.22]) b.pole('timber', [w * 0.2 + e, 0, z + 2.1], [w * 0.2 + e, 5, z + 1.36], 0.05, 0.05, 4, POLE); for (let i = 0; i < 11; i++) b.box('timber', w * 0.2, 0.3 + i * 0.43, z + 2.06 - i * 0.064, 0.46, 0.05, 0.05, POLE, { skip: '' });
  b.pole('timber', [-w * 0.3, h + 1.2, z], [-w * 0.3, h + 1.5, z + 2.4], 0.07, 0.06, 5, POLE); b.box('flat', -w * 0.3, 1.8, z + 2.3, 0.03, h - 0.4, 0.03, '#cdb88c'); b.cyl('timber', -w * 0.3, 1.3, z + 2.3, 0.2, 0.26, 0.5, 8, '#8a6a48');
}
/** The new church: a plain front with a porch of double columns, and only half a roof. */
function duomo(W, S, o) {
  const { b } = W, { w, d } = o, h = 10; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'plaster', 0, 0, q, h, '#f7ead0', 0.8, 0.98); b.box('stone', 0, h - 0.4, 0.1, q + 0.3, 0.5, 0.4, PALE, { skip: 'b' }); if (s !== 'f') for (let i = 0; i < 3; i++) archWindow(W, -q * 0.33 + i * q * 0.33, 4.6, 1.5, 2.8, { shape: 'round', rise: 0.75 }); });
  wall(b, 'f', w, d, () => { b.tri('plaster', [-w / 2, h, 0.03], [w / 2, h, 0.03], [0, h + 4.6, 0.03], '#f7ead0'); for (const e of [-1, 1]) b.beam('stone', e * (w / 2 + 0.3), h, 0, h + 4.8, 0.4, 0.5, PALE, 0.1); b.lathe('stone', 0, h + 1, 0, [[1.1, 0], [1.1, 0.02]], 14, PALE); archWindow(W, 0, 6.2, 1.8, 2.4, { shape: 'round', rise: 0.9, lit: true }); door(W, 0, 2.2, 3.2, { arch: true, stone: true, c: '#5a3a2a', steps: 1 }); for (const e of [-1, 1]) b.at(e * w * 0.33, 0, 0, 0, () => { b.box('stone', 0, 2, 0.05, 1.5, 3, 0.2, '#e9dcc0', { skip: 'b' }); }); });
  b.at(0, 0, 3, 0, () => gableRoofZ(W, w, d - 6, h, 4.6, { c: TILES[0], over: 0, eave: 0.4, sag: 0, n: 2, gable: () => {} })); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) b.pole('timber', [e * w / 2, h, -d / 2 + 0.6 + i * 1.6], [0, h + 4.5, -d / 2 + 0.6 + i * 1.6], 0.13, 0.13, 5, POLE);
  wall(b, 'r', w, d, (q) => scaffold(b, q * 0.8, h)); W.solid(0, 0, w, d, h + 4, 0.5); W.solid(w / 2 + 1.5, 0, 1.6, d * 0.8, 4);
}
/** The Old Fortress: brick bastions, and Matilda's old round tower looking over the top of them. The gate is at the front. */
function fortress(W, S, o) {
  const { b, r } = W, { w, d } = o, h = 7.4; for (const s of 'fbrl') wall(b, s, w, d, (q) => { b.quad('brick', [-q / 2, 0, 0.9], [q / 2, 0, 0.9], [q / 2, h - 1.6, 0], [-q / 2, h - 1.6, 0], mul(BRICK, 0.82), BRICK, [0, 0, q / 3, h / 3]); panel(b, 'brick', 0, h - 1.6, q, 1.6, BRICK); b.box('stone', 0, h - 1.75, 0.08, q + 0.3, 0.32, 0.3, PALE, { skip: 'b' }); });
  battlements(b, w, d, h, BRICK, 'brick', 1.4, 1.1, 0.7); for (const e of [-1, 1]) { b.at(e * w / 2, 0, d / 2, Math.PI / 4, () => b.cyl('brick', 0, 0, 0, 3.6, 2.7, h + 0.4, 4, BRICK, { flat: true })); W.solid(e * w / 2, d / 2, 4.4, 4.4, h, 0.2); }
  b.lathe('brick', 2.5, h - 1, -1, [[4, 0], [3.8, 10], [4.4, 10.8], [4.4, 12.4]], 18, mul(BRICK, 1.06), { cap: false }); for (let i = 0; i < 11; i++) b.at(2.5, h + 11.4, -1, i * 0.571, () => b.box('brick', 0, 0, 4, 1.3, 1.1, 0.6, BRICK)); b.lathe('stone', 2.5, h + 8.6, -1, [[3.95, 0], [4.05, 0.35]], 18, PALE, { cap: false }); for (const a of [-0.5, 0.4]) b.at(2.5, h + 4, -1, a, () => b.quad('flat', [-0.3, 0, 3.98], [0.3, 0, 3.98], [0.3, 1.3, 3.96], [-0.3, 1.3, 3.96], '#2a1f1a'));
  wall(b, 'f', w, d, () => { b.box('stone', 0, 0, 0.55, 4.4, 5.4, 1.4, PALE, { skip: 'b' }); door(W, 0, 2.4, 3.2, { arch: true, stone: true, c: '#5a3a2a', z: 1.27, lamp: false }); b.box('stone', 0, 4.4, 1.3, 1.3, 1.2, 0.14, '#fffaf0', { skip: 'b' }); for (const [x, y] of [[0, 5.25], [-0.32, 5], [0.32, 5], [-0.32, 4.7], [0.32, 4.7]]) b.blob('flat', x, y, 1.4, 0.11, 0.11, 0.06, '#8a2320', '#c9382f', r, 0, 6, 4); }); W.solid(0, 0, w + 1.4, d + 1.4, h, 0.5);
}
/** The arcades: finished below, and nothing but sticks on top. */
function arcades(W, S, o) {
  const { b } = W, { w, d } = o, h = 5; for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, 'plaster', 0, 0, q, h, '#f6d49a', 0.8, 0.96)); wall(b, 'f', w, d, () => arcade(W, w, { n: 6, h: 2.3, rise: 1.2, top: h, deep: 3, c: PALE, back: '#c99a6a', r: 0.2, solid: false }));
  b.box('stone', 0, h, 0, w + 0.4, 0.3, d + 0.4, PALE, { skip: '' }); for (const [x, k] of [[-w * 0.36, 3], [-w * 0.12, 1.8], [w * 0.14, 2.4], [w * 0.38, 0.9]]) { b.box('brick', x, h + 0.3, 0, w * 0.2, k, d * 0.8, BRICK); b.quad('flat', [x - 0.5, h + 0.9, d * 0.4 + 0.02], [x + 0.5, h + 0.9, d * 0.4 + 0.02], [x + 0.5, h + 0.3 + Math.min(k, 2), d * 0.4 + 0.02], [x - 0.5, h + 0.3 + Math.min(k, 2), d * 0.4 + 0.02], '#3a2a22'); }
  b.at(0, h + 0.3, d / 2 - 2.4, 0, () => scaffold(b, w * 0.9, 3.4, 0.2)); W.solid(0, -1.4, w, d - 2.8, h + 3, 0.5); for (let i = 0; i <= 6; i++) W.round(-w / 2 + w * i / 6, d / 2, 0.34, 3, false);
}
export const PLAN = makeTown({
  id: 'livorno', name: 'Livorno', seed: 1577, houses: T.houses, people: T.folk,
  signs: { dogana: ['Customs', '#1f4f6b', 'harbour'], portici: ['The Arcades', '#8a3b26', 'market'], cinque: ['The Five Cs', '#a8432f', 'tavern'], professor: ['The Professor', '#23405a', 'library'], fortress: ['Old Fortress', '#5b5344', 'palace'], arsenal: ['The Yard', '#4a5a36', 'shipyard'] },
  style: { mat: 'plaster', walls: PLASTER, roofs: TILES, frame: '#f6ecd6', shutters: ['#3f7a5a', '#4f8a5f', '#3a6a58'], gable: 'plain', face: 'side', floors: [2, 4], h1: 2.9, trim: PALE, shop: 0.3, width: 7, doors: ['#3f6a4a', '#7a3b2c', '#5a4030'], pitch: 0.55, stack: '#e9c8a4' },
  sites: {
    dogana: { at: 'quayWest', kind: 'hall', w: 16, d: 9, floors: 2, c: '#f7e4bd', roof: TILES[0], more: (W, K, h) => { K.crate(W, -6.4, 5.6, 0.9, 0, 0.2); K.crate(W, -5.4, 5.8, 0.7, 0, 0.5); K.barrel(W, 6, 5.4); h.flagOn(7, 5.8, 0, 6); } },
    cinque: { at: 'quayEast', w: 13, d: 9, floors: 3, c: '#efb98a', more: (W, K) => { for (let i = 0; i < 5; i++) W.b.at(-3 + i * 1.5, 3.35, 4.62, 0, () => { for (let k = 0; k < 7; k++) { const a = 0.9 + k * 0.66; W.b.box('flat', Math.cos(a) * 0.36, 0.4 + Math.sin(a) * 0.4, 0, 0.17, 0.17, 0.1, '#8a2320', { skip: '' }); } }); for (const x of [-4.6, 4.8]) W.b.at(x, 0, 6.6, 0, () => K.bench(W, 0, 0, true)); } },
    portici: { at: [-28, -6, Math.PI / 2], w: 22, d: 10, draw: arcades },
    professor: { at: [28.4, -7, -Math.PI / 2], w: 11, d: 9, floors: 3, c: '#f7e4bd', more: (W, K) => { for (let i = 0; i < 4; i++) K.barrel(W, 3.4 + (i % 2) * 0.9, 5.4 + (i >> 1) * 0.9); W.b.at(-2.6, 9, 4.6, 0.5, () => { W.b.pole('flat', [0, 0, 0], [-0.7, 1, 1.4], 0.09, 0.12, 7, '#b8893c'); }); } },
    fortress: { at: [-54, 33.6, 0], w: 19, d: 15, trigger: 3.4, draw: fortress, doorX: 0, s: { x: 3.4, y: 3.2, z: 0.9 } },
    arsenal: { at: 'shoreEast', kind: 'shed', w: 17, d: 10, h: 4.4, c: '#8a6a4a', more: (W) => { const { b } = W; b.at(12.2, 0, 4, 0.05, () => { for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const z = -6 + i * 1.5, q = Math.sin((i + 1) / 10 * Math.PI) * 1.9; b.pole('timber', [0, 0.6, z], [e * q, 1.4, z], 0.12, 0.1, 5, '#c9a070'); b.pole('timber', [e * q, 1.4, z], [e * (q + 0.3), 3.2, z], 0.1, 0.09, 5, '#c9a070'); } b.box('timber', 0, 0.4, 0, 0.4, 0.4, 14, '#a87f52', { skip: '' }); W.solid(0, 0, 4, 13, 3); }); } },
  },
  square: null, jetty: true, flag: ['#b3272d', '#f5efdf', '#b3272d'], cannons: 2, ground: { tint: [1.05, 1, 0.92], paved: 0.9, grass: true, lawns: [[-62, -60, -48, -36], [48, -58, 62, -42]] },
  trees: { list: TREES, town: [[1, -12, 12, 0.8], [1, 13, 13, 0.8], [0, 60, -18, 0.9], [0, 60, -48, 1], [4, -60, -44, 1], [2, 56, -50, 0.8], [3, -12.600, -14, 0.8]], wild: [4, 4, 0, 3, 2], n: 90, bushes: 60, bushColours: ['#4a5a2e', ['#93a055', '#a9a862', '#7f8f4c']] }, plain: '#a5a862',
  ridges: [[-0.9, 0.9, 330, 60, 120, 4], [1.0, 1.7, 180, 44, 130, 9], [-1.9, -1.1, 420, 26, 120, 6]], hills: ['#8f9a58', '#8a9a74', '#a3aca6'],
  water: { deep: [0.02, 0.14, 0.22], shallow: [0.08, 0.36, 0.38] }, labels: [['M A R E   T I R R E N O', 14, 82, 5.4], ['Piazza', 0, 11, 3.2, '#6d4c2c'], ['Fortezza', -54, 34, 2.6, '#6d4c2c']], map: { house: '#dfa070' },
  more: [[-22, -11, -27, 's', { d: 7 }], [11, 22, -27, 's', { d: 7 }]],
  look: peopleOf({ skins: [0xf0c8a4, 0xe6bc94, 0xd9a87c, 0xb07b52, 0x8d5a3b], hairs: [0x2a1c14, 0x4a3020, 0x1a1210, 0x7a4a24], coats: [0x7a2f4a, 0x2f5a7a, 0x5a6a3a, 0xb5502f, 0xc9942f, 0x3a3a44, 0xe9dcc0], women: ['none', 'hood', 'coif', 'none'], men: ['flat', 'turban', 'brim', 'flat', 'cap', 'none'], cloaks: 0.15 }), at: { tonino: [13, 0, -23] },
  barks: { any: ['Mind the string! That is going to be a street!', 'In which language did you say good morning? Say it again.', 'I came for a week, eleven years ago.', 'They have drawn my house. Now I only need the house.', 'No, that is not the sea. That is the cellar.', 'He is Greek, she is from Lisbon, and the baby is from Livorno. It is the only one here who is.'], quay: ['Anchovies! From Gorgona! Counted by monks!', 'She is English. They always look at the sky first.', 'Make room! Marble! It does not stop!', 'Coffee? What is coffee? Give it here.'], square: ['Below! Look out below!', 'NOW! ... No, that was only a hat.', 'Half a roof is better than a sermon in the rain.'], church: ['When it rains, only the rich get wet. They sit in front.', 'The bell has come. The tower has not.'], night: ['They are mixing plaster by lantern. The Grand Duke wants to have been quick.', 'Three languages in that window, and one tune.', 'Hush. The oars are asleep.'] },
  extras(W, K, h) {
    const { b, high } = W; b.at(0, 0, -39, 0, () => { duomo(W, h.S, { w: 15, d: 19 }); }); W.plan.push({ x: 0, z: -39, w: 15, d: 19, rot: 0, kind: 'church' });
    // the square: a heap of brick, a lime pit, strings between pegs, and the two iron balls by the scaffolding
    b.at(-9, 0, 5, 0.2, () => { for (let i = 0; i < 24; i++) b.box('brick', (i % 6) * 0.62 - 1.5, ((i / 12) | 0) * 0.34, (((i / 6) | 0) % 2) * 0.9, 0.58, 0.32, 0.84, i % 5 ? BRICK : '#c98060', { skip: '' }); W.solid(0, 0.4, 4, 2, 1); }); b.at(9, 0, 6.4, 0, () => { b.box('planks', 0, 0, 0, 3, 0.4, 2.2, '#a98055', { skip: '' }); b.box('flat', 0, 0.34, 0, 2.7, 0.08, 1.9, '#fbf8ee', { skip: '' }); W.solid(0, 0, 3, 2.2, 1); });
    for (const [x, z] of [[-6, -14], [6, -14], [6, 2], [-6, 2]]) b.box('timber', x, 0, z, 0.09, 0.6, 0.09, POLE); for (const [x, z, w, d] of [[0, -14, 12, 0.03], [0, 2, 12, 0.03], [-6, -6, 0.03, 16], [6, -6, 0.03, 16]]) b.box('flat', x, 0.52, z, w, 0.03, d, '#f7f0dc', { skip: '' });
    b.blob('flat', 11, 0.22, -25, 0.22, 0.22, 0.22, '#1f1d1c', '#4a4644', h.r, 0, 9, 7); b.blob('flat', 11.7, 0.07, -24.8, 0.07, 0.07, 0.07, '#1f1d1c', '#4a4644', h.r, 0, 6, 5);
    b.at(-11.6, 0, 1, 0, () => { b.lathe('stone', 0, 0, 0, [[0.1, 0], [0.9, 0.05], [0.8, 1.2], [1.1, 1.4]], 10, PALE); dome(W, 0, 1.4, 0, 0.7, { drum: 0.1, windows: false, fin: null, c: PALE, mat: 'stone' }); W.round(0, 0, 1, 2); });
    // the lighthouse in the water, two white towers one on the other
    b.at(74, 0, 104, 0, () => { b.blob('stone', 0, -0.8, 0, 9, 2, 8, '#6f6a5c', '#a9a292', h.r, 0.2, 12, 6); b.lathe('stone', 0, 0, 0, [[4, 0], [3.6, 17], [4.1, 17.6], [4.1, 18.8]], high ? 22 : 14, '#fbf6e8'); b.lathe('stone', 0, 18, 0, [[2.9, 0], [2.6, 13], [3, 13.4], [3, 14.4]], high ? 20 : 12, '#fbf6e8'); b.lathe('winLit', 0, 32.4, 0, [[1.4, 0], [1.4, 2]], 10, '#fff'); W.halo(0, 33.6, 0, 4, 0); b.lathe('lead', 0, 34.4, 0, [[2, 0], [0.1, 1.8]], 12, '#b8694a'); });
    h.flagOn(-51.5, 18, 32.6, 7);
  },
});
