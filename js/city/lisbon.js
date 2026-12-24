/** Lisbon on foot, 1589: white houses climbing seven hills, blue tiles, the ribs of great ships on the Ribeira, and marble steps that go down into the river for a king. */
import { makeTown, peopleOf } from './plan.js';
import { mul } from '../gfx/batch.js';
import { TREES, arcade, dome, archWindow } from './southern.js';
import { wall, panel, door, battlements, hipRoof } from './kit.js';
import { twinTowers, farBank } from './western.js';
import { LISBON as T } from '../game/data/towns/lisbon.js';

const LIME = ['#fffaf0', '#fbf0dc', '#fff6e4', '#f8e2b8', '#f4cfc0', '#dfe8ea', '#fdf3e0'], TILES = ['#e8936a', '#f0a57c', '#dd8258'], PALE = '#f8efdc', BLUE = ['#2f62a8', '#3f78b8', '#24508c'], STONE = '#efe0c2';

/** Painted tiles on a wall, in a wall frame: a white field with a blue pattern. */
function tiled(b, x, y, w, h) {
  b.quad('flat', [x - w / 2, y, 0.05], [x + w / 2, y, 0.05], [x + w / 2, y + h, 0.05], [x - w / 2, y + h, 0.05], '#f6f8fa'); const n = Math.max(2, Math.round(w / 0.62)), m = Math.max(1, Math.round(h / 0.62)), q = w / n, k = h / m;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const cx = x - w / 2 + q * (i + 0.5), cy = y + k * (j + 0.5), s = (i + j) % 2 ? 0.4 : 0.26, c = BLUE[(i + j) % 3]; b.quad('flat', [cx, cy - k * s, 0.07], [cx + q * s, cy, 0.07], [cx, cy + k * s, 0.07], [cx - q * s, cy, 0.07], c); }
  for (const e of [0, h]) b.box('flat', x, y + e - 0.05, 0.06, w + 0.1, 0.1, 0.06, BLUE[2], { skip: 'b' });
}
/** The House of India: an arcade below, tiles above, and a tower with the ball of rings that the King had for a sign. */
function india(W, S, o) {
  const { b, r } = W, { w, d } = o, h = 8.8; for (const s of 'brl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, LIME[0], 0.84, 0.98); if (s !== 'b') for (const x of [-q * 0.25, q * 0.25]) archWindow(W, x, 5.2, 1.2, 2.2, { shape: 'round', rise: 0.5, frame: PALE }); });
  wall(b, 'f', w, d, () => { arcade(W, w, { n: 7, h: 2.6, rise: 1.2, top: 4.5, deep: 2.8, c: PALE, back: '#c9b48a', r: 0.26, solid: false }); panel(b, 'lime', 0, 4.5, w, h - 4.5, LIME[0], 0.96, 1); tiled(b, 0, 4.7, w - 0.4, 0.9); for (let i = 0; i < 7; i++) archWindow(W, -w / 2 + w * (i + 0.5) / 7, 6, 1.2, 2, { shape: 'round', rise: 0.55, frame: PALE, balcony: i === 3 }); b.box('stone', 0, h - 0.2, 0.1, w + 0.4, 0.4, 0.5, PALE, { skip: 'b' }); b.at(0, 0, -2.7, 0, () => door(W, 0, 2.2, 3, { arch: true, stone: true, c: '#3f5f7a', lamp: false })); });
  hipRoof(W, w, d, h, 3, { c: TILES[0], eave: 0.5 }); b.at(-w / 2 + 2.4, 0, 0, 0, () => { b.box('lime', 0, h, 0, 3.6, 6, 3.6, LIME[0]); b.box('stone', 0, h + 6, 0, 4.1, 0.4, 4.1, PALE, { skip: '' }); for (let k = 0; k < 3; k++) b.at(0, h + 7.9, 0, k * 1.05, () => { for (let i = 0; i < 14; i++) { const a = i * 0.4488, e = a + 0.4488; b.pole('flat', [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0], [Math.cos(e) * 1.3, Math.sin(e) * 1.3, 0], 0.08, 0.08, 4, '#d9a83c'); } }); b.blob('flat', 0, h + 7.9, 0, 0.35, 0.35, 0.35, '#8a6a2a', '#f0d27c', r, 0, 8, 6); });
  W.solid(0, -1.4, w, d - 2.8, h + 3, 0.6); for (let i = 0; i <= 7; i++) W.round(-w / 2 + w * i / 7, d / 2, 0.36, 3, false);
}
/** The King's Steps: a small porch of marble, open to the river. */
function kingsPorch(W, S, o) {
  const { b } = W, { w, d } = o, h = 4.6; for (const s of 'br') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h, '#fff7ea', 0.86, 1); if (s === 'b') tiled(b, 0, 0.8, q - 1, 1.6); }); wall(b, 'l', w, d, (q) => panel(b, 'stone', 0, 0, q, h, '#fff7ea', 0.86, 1));
  wall(b, 'f', w, d, () => arcade(W, w, { n: 3, h: 2.5, rise: 1.3, top: h, deep: d - 0.6, c: '#fff7ea', back: '#d8ccb0', r: 0.22, solid: false })); b.box('stone', 0, h, 0, w + 0.6, 0.4, d + 0.6, PALE, { skip: '' }); dome(W, 0, h + 0.4, 0, 2.2, { drum: 0.7, mat: 'lime', c: '#fffaf0', fin: 'cross' }); W.solid(0, -d / 2 + 0.6, w, 1.2, h); for (const e of [-1, 1]) W.solid(e * w / 2, 0, 0.6, d, h); for (const x of [-w / 6, w / 6]) W.round(x, d / 2, 0.36, 3, false);
}
export const PLAN = makeTown({
  id: 'lisbon', name: 'Lisbon', seed: 1572, houses: T.houses, people: T.folk,
  signs: { ribeira: ['The Ribeira', '#1f4f6b', 'harbour'], india: ['House of India', '#8a3b26', 'market'], sardine: ['The Sixth Sardine', '#2f5a7a', 'tavern'], maps: ['Map-maker', '#23405a', 'library', 'maps'], steps: ['King\'s Steps', '#6a2430', 'harbour', 'monument'], cathedral: ['Cathedral', '#5b5344', 'church'] },
  style: { mat: 'lime', walls: LIME, roofs: TILES, frame: '#fff8ea', shutters: ['#2f6a8a', '#3f7a5f', '#8a3f34'], gable: 'plain', face: 'side', floors: [2, 4], h1: 2.8, trim: PALE, shop: 0.25, width: 6.2, stairs: 0.25, doors: ['#2f6a8a', '#7a3b2c', '#3f7a5f', '#c9862f'], pitch: 0.55, stack: '#fbf2e0' },
  sites: {
    ribeira: { at: 'quayWest', kind: 'hall', w: 17, d: 9, floors: 2, c: LIME[0], roof: TILES[0], arcade: true, more: (W, K, h) => { K.crate(W, -7, 5.8, 0.9, 0, 0.2); K.barrel(W, 6.6, 5.6); for (let i = 0; i < 5; i++) W.b.box('flat', 7.4 + (i % 2) * 0.16, i * 0.12, 6.4, 1.5, 0.1, 0.7, i % 2 ? '#efe6cc' : '#e2d6b4', { skip: '' }); h.flagOn(7.6, 6.6, 0, 6); } },
    sardine: { at: 'quayEast', w: 12, d: 9, floors: 3, c: LIME[3], more: (W, K) => { const { b, r } = W; for (const x of [-4.6]) b.at(x, 0, 6.6, 0, () => K.bench(W, 0, 0, true)); wall(b, 'f', 12, 9, () => { tiled(b, 3.6, 4, 2.6, 1.5); }); b.at(4.4, 0, 6.3, 0, () => { b.box('brick', 0, 0, 0, 1.9, 0.8, 0.9, '#b0705a', { skip: '' }); b.box('flat', 0, 0.8, 0, 1.7, 0.06, 0.7, '#e8743a', { skip: '' }); for (let i = 0; i < 6; i++) b.blob('flat', -0.7 + i * 0.28, 0.95, 0, 0.09, 0.07, 0.34, '#5f7a8c', '#d8e4ea', r, 0, 6, 4); W.halo(0, 1, 0, 1.4, 0); W.solid(0, 0, 2, 1, 1); }); } },
    india: { at: [-28, -6, Math.PI / 2], w: 23, d: 11, draw: india },
    maps: { at: [28.6, -6, -Math.PI / 2], w: 11, d: 9, floors: 4, c: '#dfe8ea', more: (W) => wall(W.b, 'f', 11, 9, () => tiled(W.b, 0, 3.3, 9.6, 0.62)) },
    cathedral: { at: [0, -42, 0], w: 19, d: 26, trigger: 3.6, draw: (W, S, o) => twinTowers(W, { ...o, h: 11, T: 6, H: 18, c: STONE, trim: '#fff1d6', roof: TILES[1], top: 'battle', shape: 'round' }) },
    steps: { at: [54, 41, 0], w: 11, d: 5, draw: kingsPorch },
  },
  square: null, jetty: true, flag: ['#fffdf4', '#2f5a9a', '#fffdf4'], cannons: 2, ground: { tint: [1.1, 1.06, 0.98], paved: 0.95, grass: true },
  trees: { list: TREES, town: [[1, -13, 13, 0.8], [2, 13, 13, 0.7], [0, 60, -18, 0.9], [2, -60, -44, 0.8], [3, 12.6, -14, 0.8], [3, -12.6, -15, 0.8], [1, 60, -46, 0.9]], wild: [0, 2, 3, 4, 3], n: 70, bushes: 60, bushColours: ['#4a5a2e', ['#93a055', '#a9a862', '#7f8f4c']] }, plain: '#a8a56a',
  ridges: [[-1.2, 1.2, 128, 46, 90, 11], [1.1, 1.8, 190, 34, 120, 5], [-1.9, -1.1, 210, 38, 120, 8]], hills: ['#a5a062', '#8f9a5a', '#b3ab82'],
  water: { deep: [0.02, 0.16, 0.26], shallow: [0.08, 0.38, 0.42] }, labels: [['T H E   R I V E R', 14, 82, 5.4], ['Square', 0, 11, 3.2, '#6d4c2c'], ['Main street', 0, 33, 2.8, '#6d4c2c']], map: { house: '#e59a70' },
  look: peopleOf({ skins: [0xe6bc94, 0xd9a87c, 0xb07b52, 0x7a4c34, 0xecc4a0], hairs: [0x2a1c14, 0x1a1210, 0x4a3020], coats: [0x26242a, 0x2f5a7a, 0x7a2f2a, 0x3f6a5a, 0xc9942f, 0xe9dcc0, 0x5a4a3a], women: ['hood', 'none', 'coif', 'hood'], men: ['flat', 'cap', 'brim', 'none'], cloaks: 0.35, items: 0.45 }), at: { tome: [11, 0, 48.4] },
  barks: { any: ['Mind your head. My sister is hanging out the sheets.', 'Up? Everything is up. Even the way down goes up first.', 'He will come on a foggy morning. Not today. Today I am washing.', 'My cousin has been to Goa. He came back with a parrot, and it will not talk to him.', 'Hamburg, is it? You will find Hamburg has very good friends here.', 'Sit down for a moment. It is not a hill, it is a view.'], quay: ['Fresh sardines! They were still arguing this morning!', 'Three ships from India! ... No. It is two. Ring slowly.', 'Who has ordered the monkey?', 'That is a rib. When it is a ship, it will hold nine hundred people. God help them.'], square: ['Pepper, by the spoon! For the poor, by the corn!', 'Blue tiles, to go! Whole saints, or by the foot!'], church: ['Do not feed the canons. The black ones, I mean.', 'He was christened here, our King. He screamed. He never did like to be told.'], night: ['Shh. She has got to the third verse.', 'One lantern on the steps. That is Dona Inês. Leave it burning.', 'The river is awake. It has been to sea.'] },
  extras(W, K, h) {
    const { b, r, high } = W;
    // the square is paved in waves of black and white
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { const x = -11.5 + i * 1.45, z = -12.6 + j * 3, a = Math.sin(i * 0.8) * 0.8, e = Math.sin((i + 1) * 0.8) * 0.8; b.quad('flat', [x, 0.045, z + a + 0.6], [x + 1.45, 0.045, z + e + 0.6], [x + 1.45, 0.045, z + e], [x, 0.045, z + a], '#6d6a68'); }
    b.at(0, 0, 3, 0, () => { b.lathe('stone', 0, 0, 0, [[2.4, 0], [2.4, 0.3], [1.9, 0.3], [1.9, 0.9], [1.6, 0.9], [1.6, 0.4]], 8, PALE, { flat: true }); b.lathe('stone', 0, 0.4, 0, [[0.4, 0], [0.3, 2.2], [0.9, 2.5], [0.9, 2.7]], 8, PALE); b.blob('flat', 0, 3.2, 0, 0.5, 0.55, 0.5, '#a9966a', '#f0dca4', r, 0, 9, 6); b.lathe('flat', 0, 0.75, 0, [[1.7, 0], [0.4, 0.01]], 12, '#6fb4bc', { cap: false }); W.round(0, 0, 2.4, 3); });
    // the marble steps in front of the porch, down into the river, between two columns
    b.at(54, 0, 60, 0, () => { for (let i = 0; i < 9; i++) b.box('stone', 0, -0.34 * (i + 1), 0.3 + i * 0.62, 12, 0.34, 0.7, mul('#fff7ea', 1 - i * 0.05), { skip: 'b' }); for (const e of [-1, 1]) { b.lathe('stone', e * 6.6, -3, 4.6, [[0.9, 0], [0.9, 3.2], [0.6, 3.4], [0.5, 8.4], [0.8, 8.8], [0.8, 9.1]], 12, '#fff7ea'); b.blob('flat', e * 6.6, 6.5, 4.6, 0.45, 0.45, 0.45, '#8a6a2a', '#f0d27c', r, 0, 9, 7); } });
    // the ribs of a carrack that is being built, on the Ribeira in the west
    b.at(-52, 0, 40, 0.06, () => { const L = 13; b.box('timber', 0, 0.5, 0, 0.6, 0.6, L, '#a87f52', { skip: '' }); for (let i = 0; i < 10; i++) for (const e of [-1, 1]) { const z = -L / 2 + 0.6 + i * (L - 1.2) / 9, q = 1 + Math.sin((i + 1) / 11 * Math.PI) * 3.4; b.pole('timber', [0, 0.9, z], [e * q * 0.8, 2, z], 0.2, 0.18, 5, '#c9a070'); b.pole('timber', [e * q * 0.8, 2, z], [e * (q + 0.4), 5, z], 0.18, 0.15, 5, '#c9a070'); b.pole('timber', [e * (q + 0.4), 5, z], [e * q * 0.86, 8.4, z], 0.15, 0.12, 5, '#c9a070'); if (i < 5) for (let k = 0; k < 4; k++) { const q2 = 1 + Math.sin((i + 2) / 11 * Math.PI) * 3.4, z2 = z + (L - 1.2) / 9; b.pole('planks', [e * (q * 0.84 + k * 0.13 * q / 3), 2.2 + k * 0.7, z], [e * (q2 * 0.84 + k * 0.13 * q2 / 3), 2.2 + k * 0.7, z2], 0.2, 0.2, 4, '#b98f60'); } } for (const e of [-1, 1]) for (const z of [-4, 0, 4]) b.pole('timber', [e * 6.4, 0, z], [e * 3.9, 4.6, z], 0.1, 0.09, 5, '#8a6a48'); W.solid(0, 0, 9, L, 8); });
    // the hills: white houses one over the other, and the castle on top
    const hill = (x, z, n, y0, dy) => { for (let k = 0; k < n; k++) { const m = 7 - k; for (let i = 0; i < m; i++) { const w = 6 + r() * 3, y = y0 + k * dy, q = 5 + r() * 4, px = x + (i - m / 2) * 9 + r() * 3; b.at(px, y - 8, z - k * 9 - r() * 3, (r() - 0.5) * 0.3, () => { b.box('lime', 0, 0, 0, w, q + 8, 7, LIME[(r() * 7) | 0], { grad: 0.92 }); hipRoof(W, w, 7, q + 8, 2, { c: TILES[(r() * 3) | 0], eave: 0.3 }); for (let j = 0; j < 3; j++) b.quad(r() < 0.3 ? 'winLit' : 'winDark', [-w * 0.3 + j * w * 0.3 - 0.4, 9.4, 3.55], [-w * 0.3 + j * w * 0.3 + 0.4, 9.4, 3.55], [-w * 0.3 + j * w * 0.3 + 0.4, 10.9, 3.55], [-w * 0.3 + j * w * 0.3 - 0.4, 10.9, 3.55], '#fff', '#fff', [0, 0, 1, 1]); }); } } };
    hill(48, -76, high ? 5 : 3, 6, 6.4); hill(-46, -76, high ? 5 : 3, 5, 6); if (high) hill(0, -84, 3, 5, 5.6);
    b.at(56, 24, -132, 0, () => { b.box('stone', 0, -14, 0, 46, 26, 20, STONE, { grad: 0.86 }); battlements(b, 46, 20, 12, STONE, 'stone', 1.6, 1.5, 0.8); for (const x of [-22, -8, 8, 22]) { b.box('stone', x, -14, 9, 7, 32, 7, mul(STONE, 1.02)); b.at(x, 0, 9, 0, () => battlements(b, 7, 7, 18, STONE, 'stone', 1.4, 1.4, 0.8)); } }); h.flagOn(64, 42, -123, 8, 5, 3);
    // the other bank, far off, for the river is as wide as a bay here
    farBank(W, -700, 700, 214, 300, { stone: '#b9aa7c', top: '#9a9a5c' }); for (let i = 0; i < (high ? 16 : 8); i++) b.at(-150 + ((i * 7) % 16) * 11 + ((i / 5) | 0) * 26 + r() * 9, 0, 222 + r() * 14, Math.PI, () => { b.box('lime', 0, 0, 0, 8, 5, 6, mul(LIME[i % 7], 1.4)); hipRoof(W, 8, 6, 5, 2, { c: TILES[i % 3], eave: 0.3 }); });
  },
});
