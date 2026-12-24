/** Kilwa on foot, 1589: a town that was built for ten thousand people. The mosque has sixteen domes, the market nine baskets, and there is grass in the streets. */
import { makeTown, peopleOf } from './plan.js';
import { fire, mat } from './guinea.js';
import { archBand, dome } from './southern.js';
import { panel, wall } from './kit.js';
import { PALMS, PEOPLE, SEA, coralHouse, jar, pilotBench, shade } from './monsoon.js';
import { KILWA as T } from '../game/data/towns/kilwa.js';

const GREY = '#e6d9bc', OLD = ['#efe2c6', '#e2d4b4', '#f6ecd6'];
/** A house without its roof: walls of uneven height, and something growing in the living room. */
function ruin(W, S, o) { const { b, r } = W, { w, d } = o; for (const s of 'fbrl') wall(b, s, w, d, (q) => { const n = Math.round(q / 1.3); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n, h = 1 + r() * 3.2; if (s === 'f' && Math.abs(x) < 1) continue; b.box('lime', x, 0, -0.3, q / n + 0.02, h, 0.6, OLD[i % 3], { grad: 0.8, skip: 'd' }); } }); for (let i = 0; i < 7; i++) b.blob('flat', (r() - 0.5) * (w - 2), 0.3, (r() - 0.5) * (d - 2), 0.6 + r() * 0.6, 0.5 + r() * 0.6, 0.6 + r() * 0.6, '#3f6a2c', '#93b558', r, 0.3, 6, 4); W.solid(0, 0, w, d, 3, 0.4); }
/** The Great Mosque: an open front of five arches, and domes in rows. */
function sixteen(W, S, o) { const { b, high } = W, { w, d } = o, h = 5; for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, 'lime', 0, 0, q, h, GREY, 0.7, 0.96)); wall(b, 'f', w, d, () => { const n = 5, k = w / n; b.box('lime', 0, 3.7, -0.4, w, h - 3.7, 0.8, GREY, { skip: 'b' }); for (let i = 0; i <= n; i++) b.box('lime', -w / 2 + i * k, 0, -0.4, 0.8, 3.8, 0.8, GREY, { skip: 'd' }); for (let i = 0; i < n; i++) archBand(b, 'lime', -w / 2 + (i + 0.5) * k, k - 0.8, 2.1, 1.5, 0.3, 0.9, '#fff6e2', 'point', high ? 8 : 5, null, -0.4); b.quad('flat', [-w / 2, 0, -3], [w / 2, 0, -3], [w / 2, 4, -3], [-w / 2, 4, -3], '#6b5a48', '#3a2f28'); }); b.box('lime', 0, h, 0, w + 0.4, 0.3, d + 0.4, '#f0e4c8', { skip: 'd' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dome(W, -w * 0.36 + i * w * 0.24, h + 0.2, -d * 0.34 + j * d * 0.23, 1.55, { mat: 'lime', c: (i + j) % 2 ? '#f6ecd6' : '#e6d9bc', wallC: GREY, fin: 'none', windows: false, drum: 0.3 }); W.solid(0, 0, w, d, h + 2, 0.3); }
export const PLAN = makeTown({
  id: 'kilwa', name: 'Kilwa', seed: 1331, houses: T.houses, people: T.folk,
  signs: { gati: ['The Water Gate', '#1f4f6b', 'harbour'], pilots: ['The Pilots', '#24406a', 'moonstar', 'captain'], soko: ['Nine Baskets', '#4d6a2f', 'market'], msikiti: ['Sixteen Domes', '#5b5344', 'crescent'], sarafu: ['The Mint', '#8a6a1c', 'bank'] },
  style: { mat: 'lime', walls: OLD, roofs: ['#e8d3a0'], roofMat: 'thatch', width: 9.4, deep: 7.8, gap: 1.6, trim: GREY, leaf: 0.6, tall: 0.12, house: (W, S, o) => (W.r() < 0.55 ? ruin : coralHouse)(W, S, o) },
  sites: {
    gati: { at: 'quayWest', w: 13, d: 5, draw(W, S, o) { const { b } = W; for (const e of [-1, 1]) { b.box('lime', e * 4.4, 0, 0, 4, 8, 3.4, GREY, { grad: 0.75, skip: 'd' }); W.solid(e * 4.4, 0, 4, 3.4, 8); } b.box('lime', 0, 6.3, 0, 13, 2.2, 3.4, '#f0e4c8', { skip: '' }); archBand(b, 'lime', 0, 4.8, 4.2, 2.1, 0.5, 3.6, '#fff6e2', 'point', 9); b.box('planks', 3, 0.7, 3.4, 1.8, 0.1, 1, '#a8784c', { skip: '' }); for (const e of [-1, 1]) b.box('timber', 3 + e * 0.7, 0, 3.4, 0.12, 0.7, 0.8, '#6a4a30'); b.blob('flat', 3, 0.95, 3.4, 0.36, 0.2, 0.2, '#3a2f28', '#7a624c', W.r, 0, 7, 5); b.blob('flat', 3.34, 1.12, 3.4, 0.15, 0.14, 0.14, '#3a2f28', '#7a624c', W.r, 0, 6, 5); } },
    pilots: { at: 'quayEast', w: 14, d: 7.4, draw: pilotBench },
    soko: { at: 'squareWest', w: 12, d: 7, draw(W, S, o) { shade(W, 6, 5, 2.8); mat(W, -1, 0.6, 'fish'); mat(W, 2.6, 2, 'yams'); mat(W, -4.4, 2.2, 'pots'); } },
    msikiti: { at: 'north', w: 19, d: 16, draw: sixteen },
    sarafu: { at: 'squareEast', w: 9, d: 7.4, floors: 1, roof: 'flat', c: '#fff8e8', draw: coralHouse, more: (W) => { jar(W.b, 3.4, 5.2, 0.8, '#b5743c'); } },
  },
  square: 'well', stalls: false, bare: true, jetty: false, beach: '#ecdcb4', berth: { x: 26, z: 100 }, lamps: [], ground: { tint: [1.06, 1.1, 0.82], paved: 0, grass: true, lawns: [[-14, -12, -4, 6], [6, -14, 16, -2], [-60, 46, -30, 54], [24, 46, 60, 54]] }, plain: '#7fa054', walkers: 14,
  trees: PALMS([[0, 52, -4, 1.2], [0, -54, -16, 1.1], [1, -8, 55, 1], [1, 7, 55, 1], [1, -32, 54, 1], [1, 34, 55, 1.1], [1, 54, 54, 1], [3, 12, 13, 0.9], [2, -13, 13, 0.9], [1, -24, 30, 1], [1, 26, 30, 1], [3, 14, -18, 0.9], [2, -30, -50, 0.9]]), ridges: [[-0.8, 1.2, 330, 22, 170, 4]], hills: ['#5f8a42', '#7a9f54', '#97b07a'], water: SEA,
  labels: [['K I L W A   H A R B O U R', 12, 86, 4.6], ['Square', 0, 11, 3, '#6d4c2c'], ['Empty houses', 52, -46, 2.4, '#6d4c2c']], look: peopleOf(PEOPLE('zanj', [0xf4efe2, 0xe9dcc0, 0x6a2430, 0x2f5f8a, 0x4f7a42])), guards: [],
  barks: { any: ['Come in, there is room.', 'Good morning! You are the second one today.', 'That was the bath house. That was the baker. That was my uncle.', 'We have not touched anything since Ibn Battuta.'], quay: ['A hundred ships! Now there are four canoes. But they are all at home.', 'The cat takes the toll. She accepts fish.'], square: ['Mats! Very good mats!', 'You can hear the sea here. One could not, once.'], church: ['Listen: say something, and wait.', 'They were alive once, the stones.'], night: ['A light over there? Then somebody has come back.', 'All is quiet. It is always the same answer.'] },
  extras(W, K, h) { fire(W, -20, 30, 0.9); fire(W, 24, 33, 0.8); K.netRack(W, -44, 54.6, 0.1); for (const [x, z, a] of [[-54, 58, 1.4], [40, 57.6, 1.7]]) W.b.at(x, 0.1, z, 0, () => K.rowBoat(W.b, 0, 0, a, '#8a5a3a', 0)); },
});
