/** Trebizond on foot, 1589: a town on a rock between ravines, with a palace of empty windows at the top, a church by itself over the sea, hazelnuts drying on the quay, and mountains up into the clouds. */
import { makeTown, peopleOf, ROWS } from './plan.js';
import { mul } from '../gfx/batch.js';
import { TREES, MARBLE, arcade, archWindow, archBand, minaret, felucca } from './southern.js';
import { wall, panel, door, battlements, lantern } from './kit.js';
import { boarded, curtain, bastion, gateway, greekChurch, loft } from './euxine.js';
import { TREBIZOND as T } from '../game/data/towns/trebizond.js';

const BOARDS = ['#f0e0c0', '#8a5a3c', '#a8784c', '#d9b98a', '#c98a5a', '#e6cfa4'], WALL = '#cdb68c', TILE = '#dcae90', P2 = Math.PI / 2;

/** A caravan house: a high wall, a gate as tall as a loaded camel, and bales behind the arches. */
function han(W, S, o) {
  const { b, r } = W, { w, d } = o, h = 8; for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, 'stone', 0, 0, q, h, '#dcc49a', 0.8, 0.96)); wall(b, 'f', w, d, () => { b.at(-w / 4 - 1, 0, 0, 0, () => arcade(W, w / 2 - 2, { n: 2, h: 2.2, rise: 1, top: h * 0.5, deep: 2.4, c: '#ecd8b0', shape: 'point', back: '#5a3f2c', solid: false })); b.at(w / 4 + 1, 0, 0, 0, () => arcade(W, w / 2 - 2, { n: 2, h: 2.2, rise: 1, top: h * 0.5, deep: 2.4, c: '#ecd8b0', shape: 'point', back: '#5a3f2c', solid: false })); panel(b, 'stone', 0, h * 0.5, w, h * 0.5, '#dcc49a', 0.92, 0.98); for (let i = 0; i < 8; i++) if (i < 3 || i > 4) archWindow(W, -w / 2 + w * (i + 0.5) / 8, 5, 0.9, 1.7, { shape: 'point', rise: 0.5 }); b.box('stone', 0, 0, 0.2, 4.4, h + 1, 0.8, MARBLE, { skip: 'b' }); archBand(b, 'stone', 0, 2.8, 3.4, 1.5, 0.4, 0.2, '#ecd8b6', 'point', 8, '#b5604a', 0.6); b.at(0, 0, 0.58, 0, () => door(W, 0, 2.3, 3.4, { arch: true, stone: false, c: '#5a3a2a', lamp: false })); });
  battlements(b, w, d, h, '#dcc49a', 'stone', 0.7, 0.6); for (let i = 0; i < 9; i++) b.box('cloth', -w / 2 + 1.4 + (i % 4) * 1.3, 0.02 + (i > 5 ? 0.7 : 0), d / 2 + 0.7 + r() * 0.3, 1.1, 0.7, 0.8, ['#a8392f', '#c98a2c', '#2f6a80', '#7a2430'][i % 4], { skip: '' }); W.solid(0, 0, w, d, h + 1, 0.4);
}
/** The hall on the rock: one wall with eight tall windows, and a flight of steps up to it. */
function palace(W, S, o) {
  const { b, r } = W, { w, d } = o, f = 6; b.box('stone', 0, 0, 0, w, f, d, mul(WALL, 0.92), { grad: 0.74 }); for (let i = 0; i < 12; i++) b.blob('stone', -w / 2 + w * (i + 0.5) / 12, 0.4 + r(), d / 2 - 0.2, 1.7, 1.6 + r() * 1.4, 0.8, '#7f7460', '#c4b48e', r, 0.26, 7, 5);
  b.at(0, f, d / 2 - 1.6, 0, () => { for (let i = 0; i < 8; i++) { const x = -w / 2 + w * (i + 0.5) / 8, k = w / 8; b.box('stone', x - k * 0.5, 0, 0, k * 0.34, 7.4, 1.2, WALL, { grad: 0.9 }); b.box('stone', x, 0, 0, k, 1.4, 1.2, WALL); for (const z of [0.61, -0.61]) archBand(b, 'stone', x, k * 0.66, 5, k * 0.33, 0.3, 0.12, i % 2 ? '#dc9a7c' : MARBLE, 'round', 8, null, z); b.box('stone', x, 6.4 + (i % 3 === 1 ? 0 : 0.4), 0, k, 1.3 + (i % 3) * 0.6, 1.2, WALL, { skip: '' }); } b.box('stone', w / 2, 0, 0, w / 24, 7.4, 1.2, WALL); });
  b.at(-w / 2 + 0.6, f, -1, 0, () => b.box('stone', 0, 0, 0, 1.2, 5, d - 4, mul(WALL, 0.95), { grad: 0.9 })); b.lathe('stone', w * 0.3, f, -2.6, [[0.5, 0], [0.34, 0.5], [0.3, 4], [0.55, 4.6]], 9, MARBLE);
  b.at(0, 0, d / 2, 0, () => { b.box('stone', 0, 0, 0.3, 4.6, 4.6, 1.3, WALL, { skip: 'b' }); b.at(0, 0, 0.94, 0, () => door(W, 0, 1.7, 2.8, { arch: true, stone: true, c: '#5a4030', lamp: false })); }); W.solid(0, 0, w, d + 0.8, 13, 0.4);
}
/** The garden: a house at the back, and tables under trees with lamps in them. */
const house = boarded(BOARDS, 0.45);
/** A hazel: many stems out of one foot. */
const hazel = (W, x, z, k = 1) => { const { b, r } = W; for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(); b.pole('timber', [x, 0, z], [x + Math.sin(a) * 1.1 * k, 3 * k, z + Math.cos(a) * 1.1 * k], 0.07, 0.04, 5, '#8a7258'); b.blob('flat', x + Math.sin(a) * 1.3 * k, 3.4 * k, z + Math.cos(a) * 1.3 * k, 1.1 * k, 0.8 * k, 1.1 * k, '#3f6a2c', '#93b858', r, 0.18, 8, 5); } b.blob('flat', x, 4.1 * k, z, 1.3 * k, 0.9 * k, 1.3 * k, '#4a7a34', '#a3c464', r, 0.18, 8, 5); W.round(x, z, 0.5, 3); };

export const PLAN = makeTown({
  id: 'trebizond', name: 'Trebizond', seed: 1461, houses: T.houses, people: T.folk,
  signs: { skala: ['The Landing', '#1f4f6b', 'harbour'], silk: ['Persian Warehouse', '#7a2430', 'merchants'], garden: ['Hazelnut Garden', '#4a6a2f', 'tavern'], honey: ['The Honey Loft', '#b87a1f', 'mortar', 'farm'], wisdom: ['Holy Wisdom', '#4a5a7a', 'church'], palace: ["The Emperor's Hall", '#6a4a6a', 'palace', 'ruins'] },
  style: { house, mat: 'plaster', walls: BOARDS, roofs: [TILE, '#e6bc9c'], trim: '#e6d3ae', width: 7, deep: 6.6, shop: 0.2, gap: 0.3 },
  sites: {
    skala: { at: 'quayWest', kind: 'tower', w: 10, d: 8.6, high: 9, c: WALL, roof: TILE, more: (W, K, h) => { h.flagOn(6.6, 0, 2, 9); K.crate(W, 6.4, 5, 0.9, 0, 0.3); } },
    garden: { at: 'quayEast', w: 13, d: 7.4, draw: (W, S, o) => house(W, S, { ...o, floors: 2, c: '#a8784c', sides: 'lr' }), more: (W, K) => { hazel(W, -5.8, 6.6, 0.9); hazel(W, 6.2, 6.4, 0.95); for (const x of [-2.6, 3]) W.b.at(x, 0, 7, 0, () => K.bench(W, 0, 0, true)); W.b.pole('flat', [-5.8, 3.4, 6.6], [6.2, 3.4, 6.4], 0.02, 0.02, 4, '#4a3a2a'); for (let i = 0; i < 4; i++) lantern(W, -4 + i * 2.7, 2.9, 6.5); } },
    silk: { at: 'squareWest', w: 21, d: 11, draw: han, s: { x: 4, y: 3.4 } },
    honey: { at: 'east', w: 11, d: 8, trigger: 1.6, draw: (W, S, o) => { const { b } = W; loft(W, { w: o.w, d: o.d, legs: 2.5, c: '#a8784c', roof: TILE }); b.at(0, 0, o.d / 2, 0, () => { for (let i = 0; i < 8; i++) b.box('timber', 0, 0.25 + i * 0.29, 0.9 - i * 0.07, 0.9, 0.06, 0.12, '#8a6a48', { skip: '' }); for (const e of [-0.46, 0.46]) b.pole('timber', [e, 0, 1], [e, 2.6, 0.38], 0.05, 0.05, 4, '#8a6a48'); for (let i = 0; i < 6; i++) if (i < 2 || i > 3) b.at(-4.4 + i * 1.76, 3.4, 0.2, 0, () => { b.lathe('timber', 0, 0, 0, [[0.42, -0.1], [0.42, 0.75]], 9, '#c9a26c'); b.lathe('flat', 0, 0.76, 0, [[0.1, 0], [0.1, 0.01]], 7, '#1d1410'); }, P2); b.at(0, 2.5, 0, 0, () => door(W, 0, 1.1, 2, { c: '#5a4030', lamp: false })); }); for (let i = 0; i < 5; i++) b.lathe('brick', 3.4 + (i % 3) * 0.7, 0, 4.9 + ((i / 3) | 0) * 0.6, [[0.2, 0], [0.32, 0.4], [0.2, 0.7], [0.24, 0.78]], 8, i % 2 ? '#e0a63a' : '#c98a4a'); W.solid(0, 0, o.w, o.d, 6); } },
    wisdom: { at: [-54, 32.6, 0], w: 14, d: 15, trigger: 3.8, draw: (W, S, o) => greekChurch(W, S, { ...o, h: 7.6, c: '#ecdcb8', band: null, drum: 5, roof: TILE }), s: { x: 5.6, y: 2.4, bx: 5.4, by: 2.4 } },
    palace: { at: [0, -42, 0], w: 30, d: 13, draw: palace, trigger: 2.6, s: { x: 4, y: 3.2, z: 0.2 } },
  },
  rows: ROWS.map(([a, e, at, side, o]) => (at === 42 ? [a, e, 39.6, side, { d: 5.8 }] : [a, e, at, side, o])),   // the front row stands back from the town wall
  skip: [[-66, 22, -44, 48], [-20, -36, 20, -20], [-6, 36, 6, 47]], square: null, flag: ['#b3272d', '#d9a83c'], cannons: 2, ground: { tint: [0.96, 1, 0.92], paved: 0.6, grass: true },
  trees: { list: TREES, town: [[2, 60, -20, 0.8], [0, -44, -44, 0.9], [0, 60, -48, 1], [0, -61, 6, 0.9], [0, -47.6, 43, 0.9], [2, 12, 13, 0.7]], wild: [2, 0, 3, 2], n: 200, bushes: 120, bushColours: ['#2f5a2c', ['#6f9f44', '#86ae50', '#5f8f40']] }, plain: '#76a04c',
  ridges: [[-1.5, 1.5, 120, 58, 130, 4], [-1.7, 1.7, 280, 130, 190, 11], [-0.8, 0.9, 520, 260, 200, 17]], hills: ['#4f8040', '#6f8f68', '#c4cdd0'],
  water: { deep: [0.02, 0.14, 0.2], shallow: [0.06, 0.34, 0.36] }, labels: [['T H E   S E A', 14, 82, 6], ['Square', 0, 11, 3, '#6d4c2c'], ['Gate', 0, 48.4, 2.6, '#6d4c2c']], map: { house: '#cf9a6e' },
  look: peopleOf({ skins: [0xf0c8a4, 0xe6bc94, 0xe0b088], hairs: [0x2a1c14, 0x4a3020, 0x1f1612], coats: [0x2b2a30, 0x7a2f2a, 0x2f5f7a, 0x5a3a5a, 0xc98a3a, 0xe9dcc0], women: ['hood', 'hood', 'coif', 'none'], men: ['cap', 'cap', 'turban', 'none', 'turban'], cloaks: 0.2 }), at: { eleni: [5, 0, 8] },
  barks: { any: ['It has stopped raining! ... No.', 'My cousin is an Alexios too. And my goat.', 'Up there is the sun. We send somebody to look, now and then.', 'Mind the ravine. Mind the other ravine.', 'If you hear a fiddle, hold on to something.'], quay: ['Do not walk on the nuts! Those are my daughter\'s wedding!', 'Thirty-two days from Tabriz, and he wants to know if it is fresh.', 'Forty boatloads of anchovy! Tell your soup!'], square: ['Pistachios! What the camels have left!', 'Red like that you only get from an insect. Do not ask it.'], church: ['Look up. Now hold on to me.', 'The key? With Yorgis. It has always been with Yorgis.'], night: ['The fog is in the garden. Leave it a chair.', 'Eight windows, and the moon in the fifth.', 'One more dance. He said that two hours ago.'] },
  spawn: { x: 0, z: 52, yaw: Math.PI },   // in front of the gate, so that the first look goes into the town
  before(W) { gateway(W, 0, 41.6, WALL, 8.8); },
  extras(W, K, h) {
    const { b, r } = W; for (const [x0, x1] of [[-8.6, -6.4], [6.4, 12], [26, 43], [-42, -19.4]]) curtain(W, x0, 42.6, x1, 42.6, 6.8, WALL); bastion(W, 44, 41.2, 3, 11, WALL); bastion(W, -41.6, 41.2, 2.6, 10, WALL); for (const e of [-1, 1]) { curtain(W, e * 17, -38, e * 38, -46, 9, WALL); curtain(W, e * 38, -46, e * 66, -60, 9, WALL); bastion(W, e * 38, -46, 3, 13, WALL); bastion(W, e * 64, -60, 3.4, 15, WALL, { roof: e > 0 ? TILE : null }); }
    // the bell tower that stands beside the church, and the nuts that are spread out to dry on sheets
    bastion(W, -39.6, 32, 2.3, 16, '#ecdcb8', { roof: TILE }); for (const [x, z, a] of [[8, 53.4, 0.06], [16, 53, -0.05], [-8, 53.2, 0.03], [47, 52, 0.1]]) b.at(x, 0, z, a, () => { b.box('cloth', 0, 0, 0, 5.4, 0.05, 3, '#f0e4c8', { skip: '' }); for (let i = 0; i < (W.high ? 90 : 36); i++) b.blob('flat', (r() - 0.5) * 5, 0.1, (r() - 0.5) * 2.7, 0.13, 0.09, 0.13, '#9a6432', '#d9a868', r, 0, 5, 3); });
    b.at(0, 0, 3, 0, () => { b.lathe('stone', 0, 0, 0, [[2.2, 0], [2.2, 0.7], [1.9, 0.7], [1.9, 0.4]], 14, MARBLE, { cap: false }); b.lathe('stone', 0, 0, 0, [[0.4, 0], [0.3, 1.6], [0.9, 1.9]], 10, MARBLE); b.lathe('flat', 0, 0.55, 0, [[1.9, 0], [1.8, 0.01]], 14, '#6fb4bc'); W.round(0, 0, 2.3, 2); }); hazel(W, -13, 13); hazel(W, 14, -17, 1.1); hazel(W, -15, -18, 1); minaret(W, 47, -22, 20, { rings: 1 }); felucca(b, 44, 70, 0.4);
  },
});
