/** Colombo on foot, 1589: a patched fort on a rock, a year after the siege. Cinnamon in bundles, a lake with crocodiles in it, and elephants who have changed sides. */
import { makeTown, peopleOf } from './plan.js';
import { casona, bellWall } from './caribbean.js';
import { bastion, curtain } from './euxine.js';
import { mat, stool } from './guinea.js';
import { PALMS, PEOPLE, SEA, SOLDIER, jar, pilotBench, rainHouse, shade } from './monsoon.js';
import { elephant } from './spice.js';
import { COLOMBO as T } from '../game/data/towns/colombo.js';

const BARK = ['#c9824a', '#b56f3c', '#d9995c'];
/** Quills of cinnamon, tied up as high as a man. */
const quills = (b, x, z, h = 1.6) => { for (let i = 0; i < 7; i++) { const a = i * 1.05, q = i ? 0.2 : 0; b.cyl('timber', x + Math.cos(a) * q, 0, z + Math.sin(a) * q, 0.11, 0.11, h + (i % 3) * 0.08, 7, BARK[i % 3]); } for (const y of [0.4, h * 0.7]) b.lathe('flat', x, y, z, [[0.33, 0], [0.33, 0.1]], 9, '#e8d8b0', { cap: false }); };
export const PLAN = makeTown({
  id: 'colombo', name: 'Colombo', seed: 1587, houses: T.houses, people: T.folk,
  signs: { jetty: ['Under the Rock', '#1f4f6b', 'harbour'], pilots: ['The Breach', '#24406a', 'moonstar', 'captain'], bazaar: ['The Cinnamon Bazaar', '#9a3b26', 'market'], kade: ['The Two Kings', '#4d6a2f', 'tavern'], kurundu: ['The Peelers', '#7a4a2c', 'leaf', 'farm'] },
  style: { mat: 'lime', walls: ['#fffaf0', '#fbe6c0', '#f3e2c0', '#f7d6a4'], roofs: ['#e0a482', '#d8926c'], width: 8.4, deep: 7.6, gap: 0.8, trim: '#efe0c0', leaf: 0.6, house: rainHouse },
  sites: {
    jetty: { at: 'quayWest', w: 13, d: 8, c: '#fbe6c0', trim: '#7a5236', draw: (W, S, o) => casona(W, S, { ...o, floors: 1 }), more: (W, K) => { const { b, r } = W; for (const [x, n] of [[-4.6, 10], [4.6, 6]]) for (let i = 0; i < n; i++) b.blob('flat', x + (i % 3) * 0.44 - 0.4, 0.22 + (i > 5 ? 0.36 : 0), 5.4 + (((i % 6) / 3) | 0) * 0.44, 0.23, 0.23, 0.23, '#2a2826', '#5a5652', r, 0, 7, 5); K.barrel(W, 6, 4.8); } },
    pilots: { at: 'quayEast', w: 13, d: 7.4, draw: pilotBench },
    bazaar: { at: 'squareWest', w: 16, d: 8, draw(W, S, o) { const { b } = W; shade(W, o.w, o.d, 3); for (let i = 0; i < 9; i++) quills(b, -6 + (i % 5) * 0.9, -2.4 + ((i / 5) | 0) * 0.9); mat(W, 0.6, 1.2, 'pepper'); mat(W, 4.6, 1.2, 'cloth'); mat(W, 2.6, -2, 'yams'); b.box('planks', 6.6, 0.8, -1.6, 1.4, 0.1, 1.4, '#a8784c', { skip: '' }); b.box('timber', 6.6, 0, -1.6, 0.9, 0.8, 0.9, '#6a4a30'); b.lathe('flat', 6.6, 0.9, -1.6, [[0.2, 0], [0.42, 0.2]], 10, '#fff8ea', { cap: false }); for (let i = 0; i < 7; i++) b.box('flat', 6.4 + (i % 3) * 0.2, 1.02, -1.75 + ((i / 3) | 0) * 0.16, 0.1, 0.1, 0.1, i % 3 ? '#c4203a' : '#2f5fc0', { skip: 'd' }); } },
    kade: { at: 'squareEast', w: 13, d: 10, leaf: false, draw: rainHouse, more: (W, K) => { K.bench(W, -4.2, 7, true); K.bench(W, 4.2, 7, true); } },
    kurundu: { at: 'west', w: 12, d: 7.4, draw(W, S, o) { const { b } = W; shade(W, o.w, o.d, 2.8); for (let i = 0; i < 6; i++) quills(b, -5 + i * 0.8, -2.6, 1.4); for (const z of [2.8]) { b.rope([-5.4, 2.3, z], [5.4, 2.3, z], 0.16, '#d8c49a', 0.03, 7); for (let i = 0; i < 13; i++) b.cyl('timber', -4.8 + i * 0.8, 1.2 + (i % 3) * 0.1, z, 0.05, 0.05, 0.95, 5, BARK[i % 3]); } for (let i = 0; i < 9; i++) b.pole('timber', [1.4 + i * 0.12, 0.1 + (i % 3) * 0.1, -2.6], [2 + i * 0.12, 0.1 + (i % 3) * 0.1, 0.8], 0.05, 0.04, 5, '#7a8a4a'); for (let i = 0; i < 3; i++) stool(b, -2.6 + i * 1.5, 0.6); jar(b, 5, -1.4, 0.9, '#a85a38'); } },
  },
  square: 'well', stalls: [[-13, 9, 0.35, 0], [12, 10, -0.3, 1]], jetty: true, flag: ['#fffdf4', '#2f5a9a', '#fffdf4'], cannons: 4, skip: [[-68, -58, 68, -34], [44, -36, 68, -10]], ground: { tint: [1.16, 0.88, 0.66], paved: 0.1, grass: true }, plain: '#4f8a3a', walkers: 34, guards: [[4.6, -36, 0], [57.6, 54.4, 0]],
  trees: PALMS([[1, -7, 55, 1], [1, 9, 55, 1], [1, 60, 54, 1.1], [1, -62, 54, 1], [3, -12, 14, 0.9], [3, 12, 14, 0.9], [1, -28, 31, 1.1], [1, 28, 31, 1], [2, 13, -15, 0.9], [1, 60, 20, 1], [3, -44, -18, 0.9], [1, 24, -22, 1]], { n: 240 }), ridges: [[-1.3, 1.3, 460, 70, 150, 4], [-0.3, 0.2, 560, 104, 210, 8], [-1.5, -0.2, 280, 24, 120, 12], [0.1, 1.5, 290, 28, 120, 16]], hills: ['#3f7a34', '#5f9450', '#86a896'], water: SEA,
  labels: [['G U L F   O F   M A N N A R', 12, 86, 4.4], ['Square', 0, 11, 3, '#6d4c2c'], ['The wall of the siege', 0, -44, 2.6, '#6d4c2c'], ['Church', 56, -24, 2.4, '#6d4c2c']], look: peopleOf({ ...PEOPLE('india', [0xf4efe2, 0xffffff, 0xc9762c, 0x6a2430, 0x2f5f8a, 0xe0a83a]), skins: [0x5a3826, 0x7a4c30, 0x8a5a3c, 0xc9966e] }), guard: SOLDIER,
  barks: { any: ['Have you got anything to eat? It is only a habit.', 'That hole was an elephant. That one was me, I leaned on it.', 'He will come again. Kings always do.', 'She turns the picture round every evening.'], quay: ['Ours are on the left, theirs on the right. The cannon balls.', 'Mind the crocodile, he has become suspicious.', 'Tuna, dried! You can also build with it!'], square: ['Cinnamon! All in one piece, like the truth!', 'Rubies, sir! This one is a ruby. This one would like to be!', 'Areca nuts! Bananas! Elephant hairs against bad dreams!'], church: ['We prayed for rain, and got elephants.'], night: ['That large noise is one of ours.', 'All quiet. That is what they said last time.'] },
  before(W, K, h) {
    const { b } = W, c = '#dcc8a0'; for (const [x0, x1] of [[-66, -30], [-26, -5], [5, 30], [34, 66]]) curtain(W, x0, -46, x1, -46, 7, c); for (const x of [-28, 32]) b.at(0, 0, 0, 0, () => bastion(W, x, -46, 8, 8.6, c, { arms: false })); for (const x of [-5, 5]) bastion(W, x, -46, 4.6, 9.4, c); b.box('stone', 0, 6.4, -46, 7, 2, 2.4, c, { skip: '' }); W.plan.push({ x: 0, z: -46, w: 132, d: 3.4, rot: 0, kind: 'wall' });
    for (const [x, k] of [[-48, 0], [-15, 1], [18, 2], [50, 0]]) { b.box('planks', x, 2 + k, -44.7, 2.4, 2.4, 0.2, '#a8784c', { skip: '' }); b.box('timber', x, 1.6 + k, -44.5, 0.3, 3.2, 0.2, '#6a4a30', { skip: '' }); b.box('stone', x + 2.6, 3 + k * 0.6, -44.7, 1.3, 1.8, 0.24, '#b0aca4', { skip: '' }); } b.at(56, 0, -22, 0, () => bellWall(W, h.S, { w: 10, d: 16, h: 7, c: '#fffaf0', trim: '#e0c9a0', bells: [1] })); W.plan.push({ x: 56, z: -22, w: 12, d: 18, rot: 0, kind: 'church' });
  },
  extras(W, K, h) { elephant(W, -34, 53.6, 1.1, 1); elephant(W, 14, -26, -0.7, 0.9); h.flagOn(9, 0, 56.4, 12); for (const [x, z] of [[-3, 30], [3, 33]]) jar(W.b, x, z, 0.85, '#a85a38'); },
});
