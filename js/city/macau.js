/** Macau on foot, 1589: a street of Portugal and a street of China, back to back on a neck of land, and in the north, between rocks with red writing on them, the temple that gave the town its name. */
import { makeTown } from './plan.js';
import { bellWall, casas, casona, portal, style } from './caribbean.js';
import { mat, stool } from './guinea.js';
import { SOLDIER, jar } from './monsoon.js';
import { LACQUER, shopHouse } from './spice.js';
import { redGate } from './manila.js';
import { GREEN, hall, lampion, lions, moored, PEOPLE, robed, sampan, SEA } from './cathay.js';
import { MACAU as T } from '../game/data/towns/macau.js';

const WALLS = ['#fff8ea', '#f7dcb0', '#f3c9a4', '#f0b89c', '#dfe6d4'], port = casas({ walls: WALLS, tall: 0.6 }), chin = (W, S, o) => shopHouse(W, { ...S, walls: ['#f6ecd6', '#e8d2ac', '#d9d4c4'], tiles: 'lead', roofs: ['#c0b4a0', '#a0968a', '#aca08e'] }, o);
export const PLAN = makeTown({
  id: 'macau', name: 'Macau', seed: 1557, houses: T.houses, people: T.folk,
  signs: { praia: ['The Inner Harbour', '#1f4f6b', 'harbour'], fair: ['The Silk Market', '#9a3b26', 'market'], varanda: ['The Two Kitchens', '#4d6a2f', 'tavern'], permits: ['Permits', '#8a2a22', 'quill', 'office'], ama: ['A-Ma', '#8a2a22', 'pagoda', 'temple'] },
  style: { tiles: 'lead', ...style(WALLS, { tall: 0.6, porch: 0.25 }), house: (W, S, o) => { const w = W.r(); return w < 0.5 ? port(W, S, o) : chin(W, S, o); } },
  sites: {
    praia: { at: 'quayWest', w: 13, d: 7, draw: (W, S, o) => portal(W, S, { ...o, floors: 1 }), more(W) { const { b } = W; for (let i = 0; i < 6; i++) b.box('timber', 3.2 + (i % 3) * 1.2, i > 2 ? 0.72 : 0, 5.4, 1.05, 0.7, 0.85, i % 2 ? '#8a5230' : '#7a4a2c', { skip: 'd' }); W.solid(4.4, 5.4, 3.8, 1, 1.4); jar(b, -5, 5.2, 0.9, '#3f5f7a'); } },
    fair: { at: 'squareWest', w: 18, d: 9, draw(W, S, o) { for (const e of [-1, 0, 1]) W.b.at(e * 6, 0, -0.6, 0, () => shopHouse(W, S, { w: 5.8, d: o.d - 1.4, floors: e ? 2 : 1, c: ['#f3dcb4', '#f6ecd6', '#e8c49a'][e + 1] })); }, more(W) { redGate(W, 0, 6.6, 9); mat(W, -6.6, 6.4, 'cloth'); mat(W, 6.6, 6.4, 'cloth'); const { b } = W; for (let i = 0; i < 6; i++) lampion(b, -7.5 + i * 3, 3.1, 4.2); } },
    varanda: { at: 'squareEast', w: 14, d: 10, c: '#f3c9a4', trim: '#fff4dc', draw: (W, S, o) => casona(W, S, { ...o, floors: 2, porch: true }), more(W, K) { K.bench(W, -4.4, 7.4, true); stool(W.b, 4, 7.4); lampion(W.b, 2.2, 2.7, 5.6); } },
    permits: { at: 'west', w: 10, d: 8, draw: (W, S, o) => hall(W, S, { ...o, h: 3.1, base: 0.5, c: '#d9d4c4', lime: true, roof: '#a89a8a', post: '#4a3a30', ridge: '#5a6462' }), more(W, K) { K.bench(W, -3, 5.6); K.bench(W, 3, 5.6); } },
    ama: { at: 'north', w: 14, d: 11, h: 4.2, base: 1.5, draw: (W, S, o) => hall(W, S, { ...o, c: '#c4583e', roof: '#9ab88c', dragons: true }), more(W) { const { b, r } = W; lions(W, 7.6, 6); b.lathe('flat', 0, 0, 9.4, [[0.5, 0], [0.34, 0.3], [0.72, 0.7], [0.8, 1.1], [0.7, 1.15]], 12, '#8a7a4a'); W.round(0, 9.4, 0.8, 1.2); for (let i = 0; i < 5; i++) b.pole('flat', [(i - 2) * 0.2, 1, 9.4], [(i - 2) * 0.24, 1.9, 9.4], 0.03, 0.02, 4, '#c4382a'); for (const [x, z, s] of [[-12, 1, 3.4], [-15, -4, 4.4], [12.6, 0, 3.6], [15, -5, 4.6], [-11.4, 6, 1.9], [11.8, 6, 2]]) { b.blob('stone', x, s * 0.55, z, s, s * 0.8, s * 0.86, '#8f8a80', '#cfc8b8', r, 0.16, W.high ? 12 : 8, 8); W.round(x, z, s * 0.85, s); for (let j = 0; j < 3; j++) b.box('flat', x * 0.985, s * 0.95 - j * s * 0.24, z + s * 0.86, s * 0.17, s * 0.17, 0.12, LACQUER, { skip: '' }); } } },
  },
  square: 'cross', jetty: true, flag: ['#fffdf4', '#2f5a9a', '#fffdf4'], cannons: 5, skip: [[42, -56, 68, -16]], ground: { tint: [1.08, 0.98, 0.84], paved: 0.6, grass: true }, plain: '#5f8a4c', walkers: 48,
  trees: GREEN([[3, -7, 55, 0.7], [3, 8, 55, 0.7], [4, 12, 14, 1], [4, -12, 14, 1], [0, -30, 31, 0.9], [2, 28, 31, 0.8], [3, 62, 6, 1], [3, -62, -20, 1]]), ridges: [[-0.9, -0.2, 200, 26, 80, 3], [-1.5, 1.5, 430, 52, 190, 5]], hills: ['#5f8a4c', '#7a9a60', '#94a898'], water: { ...SEA, shallow: [0.24, 0.38, 0.3] },
  labels: [['I N N E R   H A R B O U R', 12, 86, 5], ['Square', 0, 11, 3, '#6d4c2c'], ['Church', 55, -36, 2.6, '#6d4c2c']], look: robed(PEOPLE([0x2f4a6a, 0x3f5f6a, 0x2b2622, 0xf4efe2, 0x8a3a2a, 0x6a7a5a], { men: ['none', 'cone', 'brim', 'cone'], beards: ['none', 'moustache', 'none', 'short'] })), guard: SOLDIER,
  barks: { any: ['Five hundred taels a year, and nobody has ever seen the lease.', 'Soy sauce on the cod. It is quite good. Do not tell Lisbon.', 'You are Flemish, I hear. Everybody is, this year.', 'The gate opens on market days. Do not be on the wrong side.', 'My mother prays in one language and swears in three.'], quay: ['The Black Ship sails with the south wind! Last silk!', 'Mind the pig! It is for Nagasaki!', 'She has eyes painted on, sir. How else should she see?'], square: ['Canton silk! By weight! Do not breathe on the scale!', 'Three copies! And one for the other office!', 'Egg tarts? What is an egg tart? Hm.'], church: ['She came ashore here in a storm, and then the storm was over.', 'One stick for going out, one for coming back.'], night: ['The incense burns till the new moon. So does the watchman.', 'Somebody over there is frying garlic. Both kitchens deny it.'] },
  before(W, K) { W.b.at(55, 0, -36, 0, () => bellWall(W, { trim: '#c9a884' }, { w: 12, d: 18, h: 8, c: '#fff6e2', trim: '#d9a86c', bells: [1, 1] })); W.plan.push({ x: 55, z: -36, w: 12, d: 18, rot: 0, kind: 'church' }); },
  boats: [(b) => { sampan(b, -27, 68, 0.2); sampan(b, -12, 75, -0.4, '#6a4a38'); }, (b) => { moored(b, -46, 86, 0.2, 17); moored(b, 58, 88, 2.9, 15, '#6a4a34', '#c98a4a'); sampan(b, 44, 67, 1.3); }],
  extras(W, K, h) { h.flagOn(4, 0, 56.6, 11); },
});
