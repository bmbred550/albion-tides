/** Mombasa on foot, 1589: high white houses close together, towers with cannon, a creek like a street, and new roofs wherever the old ones have burned. */
import { makeTown, peopleOf } from './plan.js';
import { mat } from './guinea.js';
import { mosque } from './southern.js';
import { battlements } from './kit.js';
import { burntHouse } from './caribbean.js';
import { PALMS, PEOPLE, SEA, coralHouse, pilotBench, sewnShip, shade } from './monsoon.js';
import { MOMBASA as T } from '../game/data/towns/mombasa.js';

export const PLAN = makeTown({
  id: 'mombasa', name: 'Mombasa', seed: 1589, houses: T.houses, people: T.folk,
  signs: { bandari: ['The Creek Landing', '#1f4f6b', 'harbour'], pilots: ['The Pilots', '#24406a', 'moonstar', 'captain'], soko: ['The Ivory Market', '#9a3b26', 'market'], mnarani: ['Roof with the Lamps', '#5a3a5e', 'tavern'], fundi: ['The Needle', '#7a5a2c', 'shipyard'] },
  style: { mat: 'lime', walls: ['#fff8e8', '#fdf2dc', '#ffffff', '#f3e4c4'], roofs: ['#e8d3a0'], roofMat: 'thatch', width: 7.4, deep: 7.8, gap: 0.2, trim: '#f6ead2', leaf: 0.12, tall: 0.65, house: coralHouse },
  sites: {
    bandari: { at: 'quayWest', w: 14, d: 8.4, floors: 2, roof: 'flat', draw: coralHouse, more: (W, K) => { K.barrel(W, 5.6, 5.6); K.sack(W, 4.6, 5.4); K.crate(W, -5.4, 5.6, 0.9); } },
    pilots: { at: 'quayEast', w: 13, d: 7.4, draw: pilotBench },
    soko: { at: 'squareWest', w: 16, d: 8, draw(W, S, o) { const { b } = W; shade(W, o.w, o.d, 3); for (const x of [-5.4, -2.6]) for (let i = 0; i < 7; i++) { const z = -1.6 + i * 0.42; let p = [x - 1, 0.14 + (i % 2) * 0.14, z]; for (let k = 1; k < 7; k++) { const q = [x - 1 + k * 0.36, 0.14 + (i % 2) * 0.14 + Math.sin(k / 6 * 2.4) * 0.3, z + Math.sin(k * 0.6) * 0.1]; b.pole('flat', p, q, 0.13 - k * 0.013, 0.12 - k * 0.013, 6, '#f7efda'); p = q; } } mat(W, 1.4, 1.2, 'cloth'); mat(W, 5, 1.2, 'pepper'); mat(W, 3, -2, 'cloth'); } },
    mnarani: { at: 'squareEast', w: 11, d: 9.4, floors: 3, roof: 'flat', c: '#fff8e8', draw: coralHouse, more: (W) => { const { b } = W; for (let i = 0; i < 5; i++) { b.pole('timber', [-4.4 + i * 2.2, 10.5, 4.2], [-4.4 + i * 2.2, 13, 4.2], 0.06, 0.05, 5, '#6a4a30'); b.lathe('flat', -4.4 + i * 2.2, 12.5, 4.2, [[0.1, 0], [0.22, 0.2], [0.1, 0.5]], 7, '#ffd27a'); } } },
    fundi: { at: 'shoreWest', w: 14, d: 9, draw(W, S, o) { const { b } = W; W.b.at(0.6, 0, 0, 0.05, () => sewnShip(W, 12.6, { ribs: true })); for (let i = 0; i < 6; i++) b.box('planks', -6, 0.1 + i * 0.13, -2.6, 0.9, 0.12, 4.4, i % 2 ? '#b98050' : '#a8703f', { skip: '' }); for (let i = 0; i < 3; i++) b.lathe('flat', 5.4, i * 0.24, 3, [[0.5, 0], [0.56, 0.12], [0.5, 0.24]], 11, '#b98a52'); } },
  },
  square: 'well', stalls: [[-13, 9, 0.35, 0], [12, 10, -0.3, 1]], jetty: true, flag: ['#b5402f', '#f4efe2', '#b5402f'], cannons: 6, skip: [[-68, -56, -44, -14], [44, -56, 68, -36]], ground: { tint: [1.14, 1.08, 0.92], paved: 0.35, grass: true }, plain: '#7fa054', walkers: 40,
  trees: PALMS([[0, 58, -20, 1.3], [1, -8, 55, 0.9], [1, 8, 55, 1], [1, 60, 54, 1], [3, -12, 14, 0.8], [1, -60, 30, 1], [3, 12, -16, 0.8], [1, -30, -50, 1], [0, -30, 30, 0.8]]), ridges: [[-1.4, 1.4, 260, 26, 160, 4], [1.6, 2.6, 300, 20, 130, 11]], hills: ['#5f8a42', '#7a9f54', '#97b07a'], water: SEA,
  labels: [['M O M B A S A   C R E E K', 12, 86, 4.6], ['Square', 0, 11, 3, '#6d4c2c'], ['Mosque', -56, -32, 2.4, '#6d4c2c'], ['Gun tower', 62, 48, 2.2, '#6d4c2c'], ['Gun tower', -62, 48, 2.2, '#6d4c2c']],
  look: peopleOf(PEOPLE('zanj', [0xffffff, 0xf4efe2, 0x2f5f3f, 0x24406a, 0xb5402f, 0x5a3a5e, 0xd9a23c])), guard: { coat: 0x2f5f3f, trim: 0xe0a83a, hose: 0xe8dfc8, hatStyle: 'cap', hat: 0xf4efe0, beard: 'full', hair: 0x14100e, skin: 0x7a4c30, item: 'halberd', build: 'broad' },
  barks: { any: ['Is that a sort of Portuguese? Say it again, louder.', 'We carry the doors out first. A door takes a year.', 'From Malindi? One can smell it. Oranges.', 'The Turk is coming back. Or the others. Have you got a house for sale?'], quay: ['Tua tanga! Down with it! Down!', 'Eleven cannon, and one of them is painted on.', 'The creek is deep. So are our memories.'], square: ['Ivory! It comes from very far away, and it is very sorry!', 'Honey, wax, rice!', 'Cloth from Cambay, only a little burned!'], church: ['God is great, and the walls are new.'], night: ['Who is there? Say it louder!', 'That was the good drum. Go back to sleep.'] },
  before(W, K, h) { const { b } = W; b.at(-56, 0, -34, 0, () => mosque(W, { w: 16, big: 5, h: 6.4, minarets: [[1, 1]], mh: 15, rings: 1, c: '#fff8e8', half: false, porch: true })); W.plan.push({ x: -56, z: -34, w: 21, d: 22, rot: 0, kind: 'mosque' }); h.home(56, -46, 0, { w: 9, d: 8, draw: burntHouse }); for (const x of [-64, 64]) b.at(x, 0, 51, 0, () => { b.lathe('stone', 0, 0, 0, [[4, 0], [3.4, 1.4], [3.1, 8], [3.6, 8.3], [3.6, 9.2]], 16, '#f6ead2'); battlements(b, 4.6, 4.6, 9.2, '#fff6e2', 'stone', 0.9, 0.9, 0.5); W.round(0, 0, 3.8, 9); K.cannon(W, 0, 5.2, 0); }); },
  extras(W, K, h) { W.b.at(-46, 0, 54.6, 0.05, () => sewnShip(W, 11)); h.flagOn(4, 0, 56.4, 11); for (const [x, z, k] of [[8, -12, 'fish'], [-9, -14, 'pots']]) if (h.free(x, z, 1.5)) mat(W, x, z, k, 0.2); },
});
