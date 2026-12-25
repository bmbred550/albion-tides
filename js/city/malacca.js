/** Malacca on foot, 1589: a black Portuguese fortress under a green hill, a bridge full of shops, Chinese houses with bent roofs, and leaf on posts as far as one can see. */
import { makeTown, peopleOf } from './plan.js';
import { bellWall } from './caribbean.js';
import { battlements } from './kit.js';
import { mat, stool } from './guinea.js';
import { PALMS, SEA, SOLDIER, jar, shade, stiltHouse } from './monsoon.js';
import { FOLK, LACQUER, shopHouse, teakHouse } from './spice.js';
import { MALACCA as T } from '../game/data/towns/malacca.js';

const LATERITE = '#a86a50';
/** The keep of A Famosa: four storeys of brown iron stone. */
const famosa = (W) => { const { b } = W; b.box('stone', 0, 0, 0, 17, 7, 14, LATERITE, { grad: 0.7, skip: 'd' }); battlements(b, 17, 14, 7, '#b87a5e', 'stone', 1, 0.9, 0.6); b.box('stone', -2, 7, -1, 8, 12, 8, '#b0725a', { grad: 0.8, skip: 'd' }); b.at(-2, 0, -1, 0, () => battlements(b, 8, 8, 19, '#c08468', 'stone', 0.9, 0.9, 0.5)); for (let i = 0; i < 4; i++) for (const x of [-4, 0]) b.box('flat', x, 9 + i * 2.6, 3.04, 0.5, 1, 0.06, '#2a1a14', { skip: 'b' }); for (const x of [-7, 7]) b.lathe('stone', x, 0, 7, [[2.6, 0], [2.2, 1.4], [2.1, 7.6], [2.5, 7.9], [2.5, 8.8]], 14, '#b0725a'); b.quad('flat', [2, 0, 7.05], [5, 0, 7.05], [5, 3.6, 7.05], [2, 3.6, 7.05], '#1d120d', '#3a2418'); W.solid(0, 0, 17, 14, 12); };
const common = (W, S, o) => { const q = W.r(); return q < 0.5 ? shopHouse(W, S, o) : q < 0.72 ? teakHouse(W, S, o) : stiltHouse(W, S, { ...o, w: Math.min(o.w, 7), d: Math.min(o.d, 6) }); };
export const PLAN = makeTown({
  id: 'malacca', name: 'Malacca', seed: 1511, houses: T.houses, people: T.folk,
  signs: { cais: ['The Harbour Master', '#1f4f6b', 'harbour'], bridge: ['The Bridge', '#9a3b26', 'market'], kopitiam: ['The Bent Roof', '#4d6a2f', 'tavern'], smith: ['The Wavy Blades', '#3a342c', 'swords', 'craft'], paulo: ['Saint Paul', '#5b5344', 'church'] },
  style: { mat: 'lime', walls: ['#fff6e2', '#f3dcb4', '#e8c49a', '#dfe6d4'], roofs: ['#8a9088', '#98a094', '#c98a68'], width: 7.4, deep: 8, gap: 0.3, trim: '#fff4dc', tall: 0.55, house: common },
  sites: {
    cais: { at: 'quayWest', w: 13, d: 7, draw(W, S, o) { const { b, r } = W; shade(W, o.w, o.d, 3); for (let i = 0; i < 12; i++) b.blob('cloth', -5 + (i % 4) * 1, 0.36 + (i > 7 ? 0.6 : 0), -1.8 + (((i % 8) / 4) | 0) * 1, 0.5, 0.42, 0.46, '#a88a5a', '#e2c896', r, 0.08, 7, 5); mat(W, 2.4, 0.6, 'pepper'); jar(b, 5.4, 1.6, 0.9, '#3f5f6a'); jar(b, 4.6, -1.4, 0.8, '#8a5a34'); } },
    bridge: { at: 'squareWest', w: 18, d: 8, draw(W, S, o) { const { b, r } = W; b.box('planks', 0, 0.05, 0, o.w, 0.18, o.d - 1, '#a8784c', { skip: 'd' }); for (const e of [-1, 0, 1]) b.at(e * 6, 0, -0.6, 0, () => shade(W, 5.6, 6, 2.9)); for (const [x, k] of [[-7, 'cloth'], [-3.8, 'pepper'], [0, 'fish'], [3.8, 'brass'], [7, 'pots']]) mat(W, x, 1.6, k); for (const x of [-6, 0, 6]) mat(W, x, -1.8, x ? 'yams' : 'cloth'); for (let i = 0; i < 8; i++) b.blob('flat', -8 + i * 2.3, 2.5, 2.6, 0.22, 0.28, 0.22, '#b52a22', '#f0634a', r, 0, 8, 6); } },
    kopitiam: { at: 'squareEast', w: 12, d: 10, floors: 2, c: '#f3dcb4', post: LACQUER, draw: shopHouse, more(W, K) { K.bench(W, -4, 7, true); W.b.lathe('timber', 3, 0, 7.4, [[0.3, 0], [0.12, 0.2], [0.12, 0.66], [0.9, 0.7], [0.9, 0.78]], 14, '#7a4a2c'); for (let i = 0; i < 4; i++) stool(W.b, 3 + Math.cos(i * 1.57 + 0.6) * 1.5, 7.4 + Math.sin(i * 1.57 + 0.6) * 1.2); W.round(3, 7.4, 1, 1); } },
    smith: { at: 'west', w: 10, d: 7, draw(W, S, o) { const { b, r } = W; shade(W, o.w, o.d, 3.2); b.box('stone', -2.4, 0, -1, 2, 0.9, 1.8, '#8a7a6c', { skip: 'd' }); b.blob('flat', -2.4, 1.1, -1, 0.6, 0.4, 0.5, '#e8622a', '#ffd25a', r, 0.1, 8, 6); b.lathe('timber', 0.4, 0, 0, [[0.5, 0], [0.45, 0.7]], 9, '#6a4a30'); b.box('stone', 0.4, 0.7, 0, 0.9, 0.3, 0.44, '#5a5a5e', { skip: 'd' }); b.box('timber', 3.4, 0, -2, 2.6, 2, 0.2, '#6a4a30'); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) b.box('flat', 2.4 + i * 0.5 + (j % 2 ? 0.05 : -0.05), 0.5 + j * 0.24, -1.86, 0.07, 0.26, 0.04, '#c9ced4', { skip: 'b' }); W.solid(-2.4, -1, 2, 1.8, 1); W.solid(3.4, -2, 2.6, 0.4, 2); } },
    paulo: { at: 'north', w: 11, d: 17, h: 8, c: '#fffaf0', trim: '#c98a70', bells: [1], draw: bellWall, more: (W) => { stool(W.b, 5, 11); } },
  },
  square: 'well', jetty: true, flag: ['#fffdf4', '#2f5a9a', '#fffdf4'], cannons: 5, skip: [[44, -56, 68, -16]], ground: { tint: [1.16, 0.92, 0.72], paved: 0.25, grass: true }, plain: '#4f8a40', walkers: 48,
  trees: PALMS([[1, -7, 55, 1], [1, 8, 55, 1.1], [1, 60, 54, 1], [1, -62, 54, 1], [3, 12, 14, 0.9], [3, -12, 13, 0.9], [1, -30, 31, 1.1], [1, 28, 31, 1], [2, 14, -16, 0.9], [1, -62, 6, 1.1], [1, -24, -20, 1], [3, 26, -20, 1], [1, 62, 6, 1]], { n: 210 }), ridges: [[-0.5, 0.36, 130, 17, 70, 4], [-1.5, 1.5, 420, 40, 170, 9]], hills: ['#3f7a34', '#5a9248', '#8fae90'], water: { ...SEA, shallow: [0.24, 0.46, 0.38] },
  labels: [['T H E   S T R A I T', 12, 86, 5], ['Square', 0, 11, 3, '#6d4c2c'], ['Fortress', 56, -36, 2.6, '#6d4c2c']], look: peopleOf(FOLK([0x2f6f5a, 0xb5402f, 0xf4efe2, 0x2f4a7a, 0xe0a83a, 0x2b2622, 0x7a3a5a], 1)), guard: SOLDIER,
  barks: { any: ['Which wind brought you?', 'Mahal! Mahal! That means: come back tomorrow!', 'Kapal, one ship. Kapal-kapal, trouble.', 'You are Flemish? My cat is Flemish, too.', 'It rains at four. It is five to four.'], quay: ['The Chinese go home with the south wind! Last soup!', 'Who has lost a crocodile? He is on a string!', 'She has eyes, sir, so that she can see where she is going.'], square: ['Cloves! Cassia! A bird without feet!', 'Not on the bridge, please! She will never get up again!', 'Durian! Stand back!'], church: ['He is not in there any more, but do come in.', 'The hill is for the wind. The town is for the money.'], night: ['Has it floated yet? No? Then good night.', 'The fortress has shut. The rest of us are just opening.'] },
  before(W) { W.b.at(56, 0, -36, 0, () => famosa(W)); W.plan.push({ x: 56, z: -36, w: 19, d: 16, rot: 0, kind: 'fort' }); },
  extras(W, K, h) { h.flagOn(54, 19, -37, 7); jar(W.b, -3, 30, 0.9, '#3f5f6a'); },
});
