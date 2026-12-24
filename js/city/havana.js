/** Havana on foot, 1589: a square fort with a ditch, the square of the fair, a ditch that is to bring water, and a castle that is being cut out of the rock. */
import { makeTown, peopleOf } from './plan.js';
import { GREENERY, LIME, LOOK, WOOD, bellWall, burgundy, casa, casona, fort, jar, portal, rows, style } from './caribbean.js';
import { wall, panel, door, battlements, hipRoof, mul } from './kit.js';
import { HAVANA as T } from '../game/data/towns/havana.js';

const ROCK = '#b9a98a', STONE = '#efe0ba';
/** The works on the rock: a wall that stops, a wall that has not begun, scaffolding, and the engineer's hut with its big table. */
function works(W, S, o) {
  const { b, r, high } = W, { w, d } = o; b.blob('stone', 0, 0.6, -d * 0.42, w * 0.62, 4.6, d * 0.42, '#7d705a', '#cdbd9a', r, 0.2, 14, 8); for (let i = 0; i < 6; i++) { const h = 9 - i * 1.3; b.box('stone', -w / 2 + 1.2 + i * 1.9, 0, -d * 0.12, 1.92, h, 3.2, i % 2 ? STONE : mul(STONE, 0.94), { grad: 0.8, skip: 'd' }); }
  for (let i = 0; i < 5; i++) { const x = -w / 2 + 1 + i * 2.6; for (const z of [2.3, 4]) b.pole('timber', [x, 0, z], [x, 9.4, z], 0.09, 0.08, 5, '#a9855a'); for (const y of [3, 6, 8.8]) b.beam('timber', x, y, x + (i < 4 ? 2.6 : 0.4), y, 0.1, 0.1, '#a9855a', 4); } for (const y of [3, 6]) b.box('planks', -w / 2 + 6.2, y + 0.08, 3.2, 10.8, 0.1, 1.6, '#c9a070', { skip: '', turn: true });
  b.at(w * 0.27, 0, 0.5, 0, () => { casa(W, { w: 6.4, d: 5.6, floors: 1, wallC: '#fff6e2', trim: '#2f6f8f', porch: false, plain: true, collide: false }); b.box('planks', -1.8, 0.85, 4, 2.6, 0.1, 1.2, '#c49a68', { skip: '', turn: true }); for (const x of [-2.9, -0.7]) b.box('timber', x, 0, 4, 0.12, 0.85, 1, WOOD); b.quad('flat', [-2.8, 0.97, 4.5], [-1, 0.97, 4.5], [-1, 0.97, 3.5], [-2.8, 0.97, 3.5], '#fbf3dc'); }); for (let i = 0; i < (high ? 12 : 6); i++) b.box('stone', -w * 0.4 + (i % 4) * 1.2, ((i / 4) | 0) * 0.56, 5.6 + (i % 3) * 0.2, 1.1, 0.54, 0.9, i % 2 ? STONE : '#dccba2', { skip: '' });
  W.solid(-w * 0.1, -d * 0.22, w, d * 0.7, 9, 0.5); W.solid(w * 0.27, 0.5, 6.4, 5.6, 5, 0.3); W.solid(-w * 0.28, 5.7, 4.6, 1.2, 1.6);
}
/** The end of the ditch: an arch in a wall with the date on it, a trough, jars, and very little water. */
function ditch(W, S, o) {
  const { b, r } = W, { w, d } = o; casa(W, { w: w * 0.56, d: d - 2, floors: 1, wallC: '#bfe0de', trim: '#3f7a6a', plain: true, sides: 'lr', collide: false }); W.solid(0, 0, w * 0.56, d - 2, 5, 0.4);
  b.at(w * 0.34, 0, d * 0.16, 0, () => { b.box('brick', 0, 0, 0, 4.6, 3.6, 0.9, '#e9b594', { grad: 0.8, skip: 'd' }); b.box('stone', 0, 3.6, 0, 5, 0.3, 1.2, '#fff4d8', { skip: '' }); b.blob('stone', 0, 1.9, 0.5, 0.34, 0.4, 0.2, '#b9a888', '#fff4d8', r, 0, 8, 6); b.box('flat', 0, 0.62, 0.72, 0.06, 1.2, 0.06, '#cfeaf0', { skip: '' }); b.box('stone', 0, 0, 1.2, 4, 0.62, 1.7, '#efe0ba', { skip: 'd' }); b.quad('flat', [-1.8, 0.64, 1.9], [1.8, 0.64, 1.9], [1.8, 0.64, 0.6], [-1.8, 0.64, 0.6], '#6fb4bc'); for (const x of [-2.9, -2.3, 2.6]) jar(b, x, 1.6, 0.9); W.solid(0, 0.7, 4.8, 2.6, 3.6); });
  for (let i = 0; i < 9; i++) b.quad('flat', [w * 0.34 - 0.5, 0.05, d * 0.16 - 0.6 - i * 1.6], [w * 0.34 + 0.5, 0.05, d * 0.16 - 0.6 - i * 1.6], [w * 0.34 + 0.5, 0.05, d * 0.16 - 2.1 - i * 1.6], [w * 0.34 - 0.5, 0.05, d * 0.16 - 2.1 - i * 1.6], i % 2 ? '#8a7a58' : '#7f8f7a');
}
export const PLAN = makeTown({
  id: 'havana', name: 'Havana', seed: 1519, houses: T.houses, people: T.folk,
  signs: { caballeria: ['Horse Quay', '#1f4f6b', 'harbour'], feria: ['The Fair', '#9a3b26', 'market'], gallo: ['The Patient Cock', '#b5562a', 'tavern'], castillo: ['The New Castle', '#5a4326', 'shipyard', 'castle'], zanja: ['The Ditch', '#2f6a6a', 'harbour', 'well'], parroquia: ['Parish Church', '#5b5344', 'church'] },
  style: style(LIME, { tall: 0.3, porch: 0.25 }), rows: rows(),
  sites: {
    caballeria: { at: 'quayWest', w: 14, d: 8.4, c: '#cfe6e2', trim: '#2f6f8f', draw: (W, S, o) => casona(W, S, { ...o, floors: 1, porch: true }), more: (W, K) => { K.crate(W, -5.6, 5.4, 0.8, 0, 0.3); K.sack(W, 5.2, 5.3); K.horse(W, 9.6, 3.4, 0.5, '#7a5234'); K.horse(W, 11.4, 4, 0.9, '#c9a277'); } },
    gallo: { at: 'quayEast', w: 15, d: 9, c: '#eeb092', trim: '#86602c', draw: (W, S, o) => casona(W, S, { ...o, floors: 2 }), more: (W, K) => { const { b, r } = W; K.bench(W, -4.2, 6.8, true); K.bench(W, 4.4, 6.6, true); b.blob('flat', 5.8, 7.9, 4.5, 0.3, 0.34, 0.5, '#7a2a1c', '#d9632f', r, 0, 8, 6); b.blob('flat', 5.8, 8.35, 4.9, 0.14, 0.2, 0.16, '#a8321f', '#e8502f', r, 0, 6, 4); } },
    castillo: { at: [52, 34.6, 0], w: 22, d: 12, doorX: 5.9, draw: works, s: { x: 9.6, y: 3.2, z: -2.2, bz: -2.2 }, more: (W) => burgundy(W, -9.6, 9, -1.4, 6) },
    feria: { at: 'squareWest', w: 20, d: 10, n: 7, c: '#fbe3a6', draw: portal },
    zanja: { at: 'squareEast', w: 15, d: 9, draw: ditch },
    parroquia: { at: 'north', w: 13, d: 20, bells: [2, 1], draw: bellWall },
  },
  square: 'well', jetty: true, flag: null, cannons: 6, ground: { tint: [1.12, 1.04, 0.9], paved: 0.3, grass: true }, skip: [[-68, 26, -42, 46], [38, 24, 66, 46]],
  trees: { ...GREENERY, town: [[2, 11, -12, 0.9], [0, -11, -13, 0.8], [0, 14, 12, 0.8], [1, -6, 55, 0.8], [1, 6.6, 55, 0.9], [1, 28, 55.4, 0.8], [3, -31, 30, 0.8], [3, 31, 31, 0.9], [0, -64, 10, 1], [0, 64, 6, 1], [1, 62, -20, 1], [2, -62, -20, 0.8], [3, 0, 27, 0.7]] }, plain: '#7f9a4a',
  ridges: [[-0.9, 0.9, 260, 22, 110, 3], [1.3, 2.2, 230, 26, 100, 8], [-2.2, -1.3, 240, 20, 100, 12], [2.6, 3.3, 200, 18, 70, 15, -3]], hills: ['#6f8f42', '#8fa85a', '#b3b98a'],
  water: { deep: [0.01, 0.2, 0.28], shallow: [0.06, 0.5, 0.48] }, labels: [['T H E   H A R B O U R', 12, 84, 5.4], ['Square', 0, 11, 3, '#6d4c2c'], ['Market street', 38, 23.4, 2.6, '#6d4c2c'], ['Fortress', -54, 37, 2.6, '#6d4c2c']],
  look: peopleOf(LOOK), at: { tito: [4, 6, 0.8] }, guard: { coat: 0x8a2f2a, trim: 0xe8c76a, hose: 0x2b2a30, hatStyle: 'helmet', beard: 'short', hair: 0x2a1c14, skin: 0xd9a37a, item: 'halberd', boots: true, build: 'broad' },
  barks: { any: ['The fleet sails in August. It has been sailing in August since March.', 'A room? In Havana? In the summer?', 'My house is of stone. The French burnt the other one.', 'They say that the water is coming. They said it to my father.', 'Not in the sun, Christian. Along the wall!'], quay: ['Turtle! It was swimming this morning!', 'That one is from Veracruz. One smells the chocolate.', 'Count them! Ginebra has counted them, and she never sleeps.', 'Flemish, are you? Say something Flemish.'], square: ['Six reales for an egg! It is the fleet!', 'Cocoa beans count as money, but only as small money.', 'Water! A cup! It is from the river, and only yesterday!'], church: ['Forty children, and one of them is good.', 'The bell cracked when Drake went past. He did not even stop.'], night: ['Two lanterns on the Morro. Only a fishing boat.', 'The hammocks are full. Sleep faster!', 'Hail Mary, and all is quiet.'] },
  before(W) { W.b.at(-55, 0, 35.6, 0, () => { fort(W, { w: 15, h: 6.4 }); }); W.plan.push({ x: -55, z: 35.6, w: 19, d: 19, rot: 0, kind: 'castle' }); },
  extras(W, K, h) {
    const { b, r, high } = W; for (const [x, z] of [[-10, 30], [12, 30.6]]) K.laundry?.(W, x - 3, z, x + 3, z, 4.2);
    // the other side of the harbour mouth, with the first walls of the Morro and two lanterns on a pole
    b.at(-96, 0, 124, 0, () => { b.blob('stone', 0, 0, 0, 30, 13, 16, '#7d705a', '#cdbd9a', r, 0.22, 16, 8); b.box('stone', 4, 10, 0, 18, 7, 10, STONE, { grad: 0.8 }); battlements(b, 18, 10, 17, STONE, 'stone', 1.3, 1.1, 0.7); for (let i = 0; i < 5; i++) b.pole('timber', [-4 + i * 4, 9, 5.8], [-4 + i * 4, 21, 5.8], 0.16, 0.14, 5, '#a9855a'); b.pole('timber', [-10, 10, 0], [-10, 25, 0], 0.2, 0.14, 5, WOOD); });
    // the fleet: more masts than chimneys
    for (let i = 0; i < (high ? 7 : 4); i++) b.at(44 + i * 17, -2.2, 92 + (i % 3) * 11, 0.3 + (i % 4) * 0.5, () => { const L = 15 + (i % 3) * 3; b.box('planks', 0, 0, 0, 5, 3.4, L, '#8a5f3c', { skip: '' }); b.box('planks', 0, 3.4, -L * 0.36, 4.4, 2.6, L * 0.28, i % 2 ? '#a8462f' : '#4f6f8a', { skip: '' }); b.box('planks', 0, 3.4, L * 0.38, 4.2, 1.3, L * 0.2, '#8a5f3c', { skip: '' }); for (const [z, k] of [[L * 0.3, 15], [0, 19], [-L * 0.34, 12]]) { b.pole('timber', [0, 2, z], [0, k, z], 0.24, 0.12, 5, '#6b4a30'); b.box('timber', 0, k * 0.72, z, 7, 0.24, 0.24, '#6b4a30', { skip: '' }); b.box('flat', 0, k * 0.72 - 0.35, z, 6.2, 0.6, 0.5, '#f3ead2', { skip: '' }); } });
  },
});
