/** Humåtak on Guåhan, 1589: a bay with a brook, houses on pillars of stone with a ball of stone on top, and boats with no bow. Once a year a very large ship comes for water. */
import { makeTown, peopleOf } from './plan.js';
import { GREEN, LAGOON, P2, PALMTREES, POLE, SPOTS, VILLAGE, clawSail, fale, fire, garden, jar, latteHouse, latteStone, mat, people, shade, vaka } from './moana.js';
import { leafHouse } from './guinea.js';
import { HUMATAK as T } from '../game/data/towns/humatak.js';

const small = (W, S, o) => (W.r() < 0.6 ? latteHouse(W, S, { ...o, w: 6.4, d: 4.6, h: 1.15, pairs: 3 }) : leafHouse(W, S, { ...o, w: 5.6, d: 4.4, h: 2 }));
export const PLAN = makeTown({
  ...VILLAGE, id: 'humatak', name: 'Humåtak', seed: 1521, houses: T.houses, people: T.folk,
  signs: { brook: ['The Mouth of the Brook', '#1f4f6b', 'harbour'], shade: ['The Boat Shed', '#9a3b26', 'market'], hearth: ['The Long Hearth', '#7a4a2c', 'tavern'], latte: ['The House on the Stones', '#4a5a36', 'moonstar', 'scholar'], proayard: ['Yard of the Flying Boats', '#5a4326', 'shipyard'] },
  style: { mat: 'planks', walls: ['#bd9a5e'], roofs: ['#e8d3a0'], roofMat: 'thatch', house: small, trim: '#d8ccb0' },
  sites: {
    brook: { at: 'quayWest', w: 11, d: 6.6, draw(W, S, o) { const { b, r } = W; shade(W, o.w, o.d, 2.6); for (let i = 0; i < 6; i++) jar(b, -3.8 + i * 0.9, -1.4 + (i % 2) * 0.6, 0.8, '#b5743c'); for (let i = 0; i < 9; i++) b.blob('stone', 6.4 + (i % 2) * 2.2, 0.1, -3 + i * 1.3, 0.6, 0.3, 0.5, '#6a645a', '#a8a08e', r, 0.15, 7, 5); b.quad('flat', [6.9, 0.06, 9], [8.2, 0.06, 9], [8.2, 0.06, -4], [6.9, 0.06, -4], '#5fa8a8', '#8fc8c0'); } },
    shade: { at: 'squareWest', w: 14, d: 8, draw(W, S, o) { shade(W, o.w, 6, 3); W.b.at(-2.6, 0.2, -1, P2, () => vaka(W, 7.4, { c: '#b5583c' })); mat(W, -4, 2.4, 'yams'); mat(W, 0, 2.6, 'pots'); mat(W, 4, 2.4, 'fish'); } },
    hearth: { at: [0, -36, 0], w: 18, d: 8, draw(W, S, o) { fale(W, S, { ...o, blinds: true, h: 2.8 }); }, more(W) { fire(W, 5, 7.4, 1.1); fire(W, -5, 7.4, 0.8); jar(W.b, 6.6, 6.8, 0.9, '#8a4a2c'); } },
    latte: { at: 'squareEast', w: 13, d: 8, draw(W, S, o) { latteHouse(W, S, { ...o, h: 2.3, pairs: 5 }); }, s: { y: 2.2 } },
    proayard: { at: 'quayEast', w: 16, d: 8, draw(W, S, o) { const { b, r, high } = W; b.at(0, 0, -1.6, 0, () => shade(W, o.w, 5, 3.1)); b.at(0, 0.35, -1.2, P2, () => vaka(W, 11, { c: '#c0643c', high: 0.9 })); for (let i = 0; i < 4; i++) b.box('timber', -4.4 + i * 3, 0, -1.2, 0.3, 0.4, 2, POLE, { skip: '' }); for (let i = 0; i < (high ? 50 : 20); i++) b.box('planks', (r() - 0.5) * 13, 0.02, 1 + r() * 2.2, 0.3, 0.03, 0.12, '#e0b98a', { skip: '' }); b.at(7, 0, 3.4, 0.3, () => { b.pole('timber', [0, 0, 0], [0, 4.6, 0], 0.09, 0.07, 6, POLE); clawSail(W, 0.1, 0.4, -0.8, 5, '#e3cd9c'); }); } },
  },
  beach: '#e8d8b4', ground: { tint: [1.02, 0.99, 0.84], paved: 0, grass: true, yards: false }, plain: '#6f9a44', trees: { ...GREEN, town: PALMTREES },
  ridges: [[-0.9, 0.7, 190, 62, 90, 4], [0.6, 1.5, 200, 46, 80, 9], [-1.7, -0.8, 210, 54, 90, 13]], hills: ['#a8a860', '#7f9a4c', '#9ab08a'], water: LAGOON,
  labels: [['T H E   B A Y', 12, 84, 5.4], ['The beach', -30, 57, 2.8, '#6d4c2c'], ['Square', 0, 6, 3, '#6d4c2c'], ['Forest', 0, -62, 3.4, '#42592c']],
  look: peopleOf(people([0x9a6640, 0xa8744a, 0x8a5a38], [0xd8c49a, 0xc9a45c, 0xb5402f, 0x7a4a2c, 0xe9dcc0])), at: {},
  barks: { any: ['Håfa adai! Have you brought iron?', 'He smells of cheese. What is cheese?', 'You are sleeping in a box with a hundred men? Voluntarily?', 'My grandmother says you may stay for supper. It was not a question.'], quay: ['That one goes to Rota and back before you have pulled up your anchor.', 'The big one comes in June. Everybody has plaited hats already.', 'Fresh water. For nails.'], square: ['One nail, ten coconuts. Two nails, and I carry them.', 'He has counted them twice. How sweet.'], church: ['Mind the stones. My great-grandfather lives under them.', 'The rat may look at the stone, but it cannot get round it.'], night: ['Say "with your leave" before you go into the trees. They were here first.', 'That star stands over Saipan. There. Now you can go to Saipan.'] },
  extras(W, K, h) { const { b } = W; for (const [x, l, a, s] of [[-52, 8, 1.3, 0], [-40, 9, 1.5, 5], [36, 9, 1.6, 0], [50, 8, 1.8, 4.6]]) b.at(x, 0.1, 57, a, () => vaka(W, l, { c: x % 4 ? '#c0643c' : '#8a5a36', sail: s, high: 0.8 })); b.at(8, 0.12, 60.6, 0, () => K.rowBoat(b, 0, 0, 0.3, '#8a5a3a', 0)); SPOTS.forEach(([x, z, ry]) => h.home(x, z, ry, { w: 7, d: 5.4, force: true })); for (const [x, z, s] of [[0, 4, 1.3], [-30, 20, 0.9], [31, 21, 0.9]]) fire(W, x, z, s); for (const [x, z] of [[-46, -2], [46, 0]]) garden(W, x, z, 5, 4, undefined, h.free); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { latteStone(b, 9 + i * 2.6, -20 + e * 1.6, 1.8); W.round(9 + i * 2.6, -20 + e * 1.6, 0.5, 2); } },
  boats: [(b) => b.at(38, -0.12, 82, 1.2, () => vaka({ b, solid() {} }, 10, { c: '#c0643c', sail: 7, solid: false, high: 0.9 })), (b) => b.at(-46, -0.12, 88, -0.7, () => vaka({ b, solid() {} }, 10, { c: '#b5583c', sail: 7, solid: false, high: 0.9 }))],
});
