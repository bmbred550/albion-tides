/** Veracruz on foot, 1589: sheds and arcades on hot sand, a bell wall, vultures on every roof, and over the water the grey fort with the bronze rings. */
import { makeTown, peopleOf } from './plan.js';
import { GREENERY, LOOK, bellWall, bohio, burgundy, casona, fort, portal, rows, style } from './caribbean.js';
import { DRYLAND } from './america.js';
import { arcade } from './southern.js';
import { wall, panel, gableRoof, lantern } from './kit.js';
import { TILES, jar } from './caribbean.js';
import { VERACRUZ as T } from '../game/data/towns/veracruz.js';

const WALLS = ['#fff6e2', '#f6d9b0', '#f4c4a0', '#fff0cc', '#e8e2c8', '#d9c0a0'], CORAL = '#cfc8b4';
/** A vulture on a roof, with its shoulders up, like a clerk. */
export const vulture = (b, x, y, z, turn = 0) => b.at(x, y, z, turn, () => { const r = () => 0.5; b.blob('flat', 0, 0.42, 0, 0.2, 0.32, 0.24, '#1a1716', '#3a3432', r, 0, 7, 5); for (const e of [-1, 1]) b.blob('flat', e * 0.19, 0.48, -0.04, 0.09, 0.32, 0.2, '#141211', '#2f2a28', r, 0, 6, 4); b.blob('flat', 0, 0.76, 0.16, 0.08, 0.09, 0.1, '#5a4a4a', '#8a6a68', r, 0, 6, 4); b.pole('flat', [0, 0.75, 0.24], [0, 0.7, 0.34], 0.03, 0.01, 4, '#d8cbb0'); });
export const PLAN = makeTown({
  id: 'veracruz', name: 'Veracruz', seed: 1519, houses: T.houses, people: T.folk,
  signs: { rings: ['The Bronze Rings', '#1f4f6b', 'harbour'], arcade: ['Sheds of the Fleet', '#9a3b26', 'market'], chocolate: ['The Tall Jug', '#6a3a22', 'tavern'], notary: ['The Notary', '#3a3a34', 'merchants', 'notary'], feathers: ['Feather Workers', '#2f7a6a', 'leaf', 'craft'] },
  style: style(WALLS, { tall: 0.4, porch: 0.35 }), rows: rows((W, S, o) => (W.r() < 0.4 ? S.house(W, S, o) : bohio(W, { w: Math.min(6.4, o.w - 0.6), d: Math.min(5, o.d - 1) }))),
  sites: {
    rings: { at: 'quayWest', w: 20, d: 8.4, draw(W, S, o) { const { b } = W, { w, d } = o, h = 5; for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, 'stone', 0, 0, q, h, CORAL, 0.8, 0.94)); wall(b, 'f', w, d, () => arcade(W, w - 0.3, { n: 5, h: 2.4, rise: 1.3, top: h, deep: 4.6, c: CORAL, mat: 'stone', back: '#a08a68', r: 0.4, solid: false })); gableRoof(W, w, d, h, 2.8, { c: TILES[0], over: 0.4, eave: 0.7, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], CORAL) }); W.solid(0, -2.2, w, 4, h, 0.5); for (let i = 0; i <= 5; i++) W.round(-w / 2 + w * i / 5, d / 2, 0.4, 4, false); }, more(W, K) { const { b } = W; for (const x of [-8, 0, 8]) { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, e = (i + 1) / 14 * 6.283; b.pole('flat', [x + Math.cos(a) * 0.9, 1.1 + Math.sin(a) * 0.9, 5.1], [x + Math.cos(e) * 0.9, 1.1 + Math.sin(e) * 0.9, 5.1], 0.1, 0.1, 6, '#b8843a'); } b.box('stone', x, 0, 4.8, 0.8, 2.6, 0.5, CORAL, { skip: 'd' }); W.solid(x, 4.9, 1.8, 0.8, 2); } K.crate(W, -4, 5, 0.9); K.crate(W, 4.2, 5, 0.8); } },
    chocolate: { at: 'quayEast', w: 14, d: 9, c: '#f4c4a0', trim: '#7a4a2c', draw: (W, S, o) => casona(W, S, { ...o, floors: 2 }), more(W, K) { K.bench(W, -4, 6.6, true); K.bench(W, 4.4, 6.6, true); for (const [x, s] of [[-1.8, 1], [1.8, 0.8]]) jar(W.b, x, 5.4, s, '#8a4a2c'); for (let i = 0; i < 6; i++) lantern(W, -5.4 + i * 2.1, 3, 5.4); } },
    arcade: { at: 'squareWest', w: 24, d: 10, n: 8, c: '#fff0cc', trim: '#fffaf0', wood: '#5a6a3c', draw: portal, more(W, K) { for (const [x, c] of [[-8, '#a8283a'], [-7, '#a8283a'], [-6.1, '#dcc59a']]) K.sack(W, x, 6, 0, c); K.crate(W, 7, 6.2, 0.9); K.barrel(W, 8.6, 6); } },
    notary: { at: 'squareEast', w: 10, d: 9, c: '#e8e2c8', trim: '#4a3a30', draw: (W, S, o) => casona(W, S, { ...o, floors: 2 }), more(W, K) { K.bench(W, 3, 5.8); } },
    feathers: { at: 'west', w: 10, d: 8.4, c: '#fff6e2', trim: '#2f7a6a', draw: (W, S, o) => casona(W, S, { ...o, floors: 1 }), more(W) { const { b, r } = W; b.box('planks', 3.4, 0.75, 5.7, 4.4, 0.1, 0.9, '#a8784c', { skip: '' }); for (const x of [1.4, 5.4]) b.box('timber', x, 0, 5.7, 0.14, 0.75, 0.8, '#6a4226'); ['#1f8a5a', '#2f6ad0', '#d02c5a', '#e8b030', '#1fa0a0', '#7a3aa8'].forEach((c, i) => { b.lathe('flat', 1.6 + i * 0.7, 0.85, 5.7, [[0.12, 0], [0.24, 0.12]], 9, '#c98a5c', { cap: false }); b.blob('flat', 1.6 + i * 0.7, 0.96, 5.7, 0.2, 0.09, 0.2, c, c, r, 0.2, 7, 4); }); W.solid(3.4, 5.7, 4.4, 1, 1); } },
  },
  square: 'well', jetty: true, flag: null, cannons: 3, ground: { tint: [1.2, 1.08, 0.86], paved: 0.15, grass: false }, skip: [[-12, -54, 12, -28]],
  trees: { ...GREENERY, list: DRYLAND, town: [[0, -11, -13, 0.8], [0, 11, -13, 0.8], [1, -6, 55, 0.8], [1, 7, 55, 0.9], [1, 52, 54.6, 0.9], [1, -60, 54.6, 0.9], [2, 12, 13, 0.75], [1, 62, -8, 1]], n: 110, bushes: 90 }, plain: '#c4b478',
  ridges: [[-1.4, 1.4, 170, 14, 80, 4], [-0.5, 0.2, 800, 190, 260, 9]], hills: ['#a8a464', '#cdbd86', '#f4f4f4'],
  water: { deep: [0.02, 0.2, 0.24], shallow: [0.14, 0.44, 0.38] }, labels: [['T H E   R E E F', 8, 86, 5.4], ['Square', 0, 11, 3, '#6d4c2c'], ['Church', 0, -52, 2.6, '#6d4c2c']],
  look: peopleOf({ ...LOOK, coats: [...LOOK.coats, 0xa8283a, 0xf0e2c0] }), at: { yanga: [5, 6.6, 0.6] }, guard: { coat: 0x5a3a2a, trim: 0xe8c76a, hose: 0x2b2a30, hatStyle: 'helmet', beard: 'short', hair: 0x2a1c14, skin: 0xc68a5c, item: 'halberd', boots: true, build: 'broad' },
  barks: { any: ['Nobody lives here. We are all only passing through. I have been passing through for nineteen years.', 'Is it hot? It is a quarter past six in the morning.', 'If it blows from the north, sit on your hat.', 'The vultures are the only honest officials here. They wait until it is finished.'], quay: ['Quicksilver! Slowly! It wants to get out!', 'That ring once held eleven ships in a storm. Then it held ten.', 'Any fever on board? No? Would you like some?'], square: ['Vanilla! It is an orchid. Nobody believes me.', 'Paid in cacao? But count them. Some people make them out of wax.'], church: ['We have ordered an angel. He was lost with the fleet.', 'Pray quickly. The roof is new, and it came from there.'], night: ['The big snow mountain is glowing yet. Down here it has been dark for an hour.', 'Close the shutters. It is not the thieves. It is the sand.'] },
  before(W) { W.b.at(0, 0, -40, 0, () => bellWall(W, {}, { w: 11, d: 17, h: 7.6, c: '#fff6e2', trim: '#e8c890', bells: [3, 2] })); W.plan.push({ x: 0, z: -40, w: 11, d: 17, rot: 0, kind: 'church' }); },
  extras(W, K) { const { b, r } = W; for (const [x, y, z, t] of [[-20, 9.6, -6, 1.6], [-21, 9.7, -1, 1.7], [-22, 9.9, -11, 1.4], [15, 9, 37, 0], [22, 9, 37.6, 0.3], [-1.8, 12.4, -32, 0], [2.2, 12.4, -32, 0.2], [-15, 7.6, 37, 0.1], [-11, 7.7, 37, -0.1]]) vulture(b, x, y, z, t); K.cart(W, 30, 53.6, 1.5, 'barrel', true); burgundy(W, -26, 0, 54, 8); },
  boats: [(b) => { b.box('stone', 46, -4, 116, 46, 3, 30, '#b8b29c', { skip: 'd' }); }, (b, W) => { fortOn(b); }],
});
/** The fort on its reef, over the water. */
function fortOn(b) { b.at(46, -1.2, 116, Math.PI, () => { fort({ b, r: () => 0.5, high: true, solid() {}, round() {} }, { w: 21, h: 8, c: CORAL }); }); }
