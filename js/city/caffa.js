/** Caffa on foot, 1589: Genoese walls with coats of arms on them, churches with pointed hats, mosques with round ones, a street with seven wells, and a gate at which nobody looks. */
import { makeTown, peopleOf, ROWS } from './plan.js';
import { mul } from '../gfx/batch.js';
import { TREES, MARBLE, arcade, bazaar, konak, mosque, fountain, caique, archWindow, archBand } from './southern.js';
import { wall, panel, door, hipRoof, gableRoof } from './kit.js';
import { boarded, curtain, bastion, gateway, pencilChurch, khachkar } from './euxine.js';
import { CAFFA as T } from '../game/data/towns/caffa.js';

const BOARDS = ['#e6d0a2', '#c9a878', '#b5694a', '#8a9a8a', '#d9b98a', '#a87c52'], WALL = '#e0c890', TILE = '#dcae90', P2 = Math.PI / 2;

/** The yard of the Gate: high blank walls, one arch, and nothing else to be seen from outside. */
function yard(W, S, o) {
  const { b } = W, { w, d } = o, h = 6.6, c = '#c9b690'; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h, c, 0.66, 0.9); b.box('stone', 0, h, -0.3, q + 0.2, 0.3, 0.8, mul(c, 0.9), { skip: '' }); if (s !== 'f') return; b.box('stone', 0, 0, 0.1, 4, 5.4, 0.5, mul(c, 1.08), { skip: 'b' }); b.quad('planks', [-1.1, 0, 0.37], [1.1, 0, 0.37], [1.1, 3.3, 0.37], [-1.1, 3.3, 0.37], '#3a2a20', '#54402f'); for (let i = 0; i < 4; i++) b.box('flat', 0, 0.5 + i * 0.8, 0.39, 2.2, 0.1, 0.04, '#2a2624', { skip: 'b' }); archBand(b, 'stone', 0, 2.3, 3.3, 0.7, 0.3, 0.1, mul(c, 0.86), 'round', 8, null, 0.36); }); b.at(0, 0, -d / 2 + 2.2, 0, () => gableRoof(W, w - 0.8, 4, 4.4, 1.5, { c: '#c49a80', over: 0, eave: 0.2 })); W.solid(0, 0, w, d, h, 0.4);
}
/** A round well with a bucket on a beam. k picks its shape, since every people has dug its own. */
function well(W, x, z, k) {
  const { b } = W, c = ['#f4ead2', '#e6cfa0', '#dccba8', '#e9e0cc', '#cdb48a', '#d8c4a0', '#f0e2c0'][k]; b.at(x, 0, z, k * 0.9, () => { b.lathe('stone', 0, 0, 0, k % 2 ? [[0.95, 0], [0.95, 0.85], [0.7, 0.85], [0.7, 0.2]] : [[1.05, 0], [0.8, 0.5], [0.95, 0.95], [0.68, 0.95], [0.66, 0.2]], k % 3 ? 14 : 8, c, { cap: false, flat: !(k % 3) }); b.lathe('flat', 0, 0.3, 0, [[0.68, 0], [0.6, 0.01]], 10, '#2f6a74'); if (k % 3 === 2) { b.pole('timber', [-1.5, 0, 0], [-1.5, 2.4, 0], 0.09, 0.07, 5, '#7a5a3a'); b.pole('timber', [-2.8, 1.7, 0], [0.1, 2.9, 0], 0.06, 0.04, 5, '#8a6a48'); b.pole('flat', [0.1, 2.9, 0], [0.1, 1.3, 0], 0.02, 0.02, 4, '#c9b48c'); } else { for (const e of [-1, 1]) b.pole('timber', [e * 0.9, 0, 0], [e * 0.9, 2.2, 0], 0.08, 0.07, 5, '#7a5a3a'); b.pole('timber', [-1, 2.1, 0], [1, 2.1, 0], 0.09, 0.09, 6, '#8a6a48'); b.pole('flat', [0.1, 2.1, 0], [0.1, 1.3, 0], 0.02, 0.02, 4, '#c9b48c'); if (k === 3 || k === 6) b.at(0, 2.3, 0, 0, () => hipRoof(W, 2.2, 1.7, 0, 0.7, { c: TILE, eave: 0.2 })); } b.lathe('timber', 0.1, 0.95, 0, [[0.16, 0], [0.22, 0.36]], 8, ['#8a6a48', '#c98a3a', '#a8392f', '#4a6a8a', '#6a4a34', '#c9ccd0', '#b87a4a'][k]); }); W.round(x, z, 1.1, 2);
}
/** The clock tower of Saint Clement, which goes by Genoese time. */
function clock(W, x, z) {
  const { b } = W; b.at(x, 0, z, 0, () => { for (const s of 'fbrl') wall(b, s, 5, 5, (q) => { panel(b, 'stone', 0, 0, q, 17, WALL, 0.76, 0.98); for (const y of [6, 11.6, 16.8]) b.box('stone', 0, y, 0.08, q + 0.2, 0.3, 0.2, MARBLE, { skip: 'b' }); for (const e of [-1, 1]) archWindow(W, e * 0.9, 12.6, 1, 2.4, { shape: 'round', rise: 0.5, frame: MARBLE }); if (s === 'f' || s === 'r') { b.at(0, 9, 0.1, 0, () => { b.lathe('flat', 0, 0, 0, [[1.5, 0], [1.5, 0.08], [1.3, 0.1]], 20, '#23405a'); for (let i = 0; i < 12; i++) b.blob('flat', Math.sin(i * 0.5236) * 1.15, 0.12, Math.cos(i * 0.5236) * 1.15, 0.08, 0.04, 0.08, '#e2b23c', '#ffe28d', W.r, 0, 5, 3); b.box('flat', 0, 0.12, -0.45, 0.1, 0.04, 0.95, '#ffe28d', { skip: '' }); b.box('flat', 0.32, 0.12, 0, 0.7, 0.04, 0.1, '#ffe28d', { skip: '' }); }, P2); } }); hipRoof(W, 5, 5, 17, 4.6, { c: TILE, eave: 0.4 }); W.solid(0, 0, 5, 5, 20, 0.2); }); W.plan.push({ x, z, w: 5, d: 5, rot: 0, kind: 'tower' });
}
const house = boarded(BOARDS, 0.3);

export const PLAN = makeTown({
  id: 'caffa', name: 'Caffa', seed: 1475, houses: T.houses, people: T.folk,
  signs: { kule: ['The Round Tower', '#1f4f6b', 'harbour'], bazar: ['Genoese Market', '#8a2f2a', 'market'], serai: ['The Anchor', '#2f5f7a', 'tavern'], gate: ['The Gate', '#4a4640', 'admiralty', 'prison'], wells: ['Seven Wells', '#2f6f80', 'tailor', 'jeweller'], sergius: ['Saint Sergius', '#7a4a2a', 'church'] },
  style: { house, mat: 'plaster', walls: BOARDS, roofs: [TILE, '#e6bc9c'], trim: '#ecdcb6', width: 7.2, deep: 6.6, shop: 0.3, gap: 0.2 },
  sites: {
    kule: { at: [-16, 36.6, 0], w: 11, d: 11, draw: (W, S, o) => { const { b } = W; bastion(W, 0, 0, 5.2, 15, WALL, { round: true, arms: true }); W.plan.pop(); b.at(0, 0, 5.6, 0, () => door(W, 0, 1.6, 2.6, { arch: true, stone: true, c: '#5a3a2a' })); }, trigger: 1.7, s: { x: 3.4, y: 3.2, z: -1.2, bx: 0, by: 4.4, bz: 0.1 }, more: (W, K, h) => { h.flagOn(0, 15, 0, 7); } },
    serai: { at: 'quayEast', w: 15, d: 8.6, draw: (W, S, o) => konak(W, { w: o.w, d: o.d, floors: 3, c: '#e6d0a2', sides: 'lr' }), more: (W, K) => { for (const x of [-5, 5]) W.b.at(x, 0, 6.8, 0, () => K.bench(W, 0, 0, true)); K.anchorProp(W, 0.6, 7.6, 0.4); } },
    bazar: { at: 'squareWest', w: 22.5, d: 10, draw: (W, S, o) => { bazaar(W, { n: 9, bay: 2.5, d: o.d, h: 4.4, c: '#ecd8b0', shape: 'round' }); } },
    wells: { at: [31.4, -6, -P2], w: 11, d: 7, draw: (W, S, o) => { const { b } = W; for (const s of 'brl') wall(b, s, o.w, o.d, (q) => panel(b, 'plaster', 0, 0, q, 3.8, '#f3e4c4', 0.8, 0.95)); wall(b, 'f', o.w, o.d, () => { arcade(W, o.w, { n: 3, h: 2.2, rise: 0.8, top: 3.8, deep: 3, c: MARBLE, back: '#a8784c', solid: false }); for (let k = 0; k < 14; k++) for (let i = 0; i < 6; i++) b.blob('flat', -5 + k * 0.76, 2.9 - i * 0.2, 0.36, 0.08, 0.08, 0.08, ['#2f7f8f', '#c24a34', '#e0a63a', '#f4efe2', '#4a6a3f', '#7d3b62'][(k + i) % 6], '#fff', W.r, 0, 5, 3); }); hipRoof(W, o.w, o.d, 3.8, 1.5, { c: TILE, eave: 0.6 }); W.solid(0, -1, o.w, o.d - 2, 4, 0.4); } },
    gate: { at: [54, 36.6, 0], w: 18, d: 11, draw: yard, s: { x: 3.4, y: 3, z: 0.1 } },
    sergius: { at: [0, -42, 0], w: 12, d: 15, draw: pencilChurch, s: { x: 4.6, y: 5.2, bx: 4, by: 5.6 } },
  },
  rows: ROWS.map(([a, e, at, side, o]) => (at === 42 ? [a, e, 39.6, side, { d: 5.8 }] : [a, e, at, side, o])),   // the front row stands back from the town wall
  skip: [[-6, 36, 6, 47], [-10, -56, 10, -30]], square: null, flag: ['#7fb6cf', '#e8c04a', '#7fb6cf'], cannons: 4, ground: { tint: [1.06, 1, 0.9], paved: 0.7, grass: true },
  trees: { list: TREES, town: [[2, 21, 7, 0.75], [0, 60, -20, 0.9], [0, 60, -48, 1], [0, -61, -20, 0.9], [2, -13, 13, 0.7], [0, -10, -36, 0.8], [0, 10, -36, 0.8]], wild: [3, 0, 3, 2], n: 50, bushes: 110, bushColours: ['#5f6a3a', ['#a8a860', '#b9b070', '#93985a']] }, plain: '#bdb271',
  ridges: [[-1.2, 1.2, 150, 34, 130, 6], [1.0, 1.9, 320, 40, 150, 14], [-1.9, -1.0, 300, 28, 140, 20]], hills: ['#a8a262', '#b9ad80', '#c4bda4'],
  water: { deep: [0.03, 0.14, 0.2], shallow: [0.1, 0.36, 0.36] }, labels: [['T H E   S E A', 14, 82, 6], ['Square', 0, 11, 3, '#6d4c2c'], ['Gate', 0, 48.4, 2.6, '#6d4c2c']], map: { house: '#d2a270' },
  look: peopleOf({ skins: [0xf0c8a4, 0xe6bc94, 0xd9a87c, 0xe0b088], hairs: [0x2a1c14, 0x1f1a16, 0x4a3020, 0x9a7a4a], coats: [0x2f7f8f, 0x7a2f2a, 0x3a4a7a, 0x6a5238, 0xe9dcc0, 0x5a3a5a, 0x26242a], women: ['hood', 'hood', 'coif', 'none'], men: ['turban', 'cap', 'cap', 'flat', 'none'], cloaks: 0.25 }), at: { devlet: [5, 0, 8] },
  barks: { any: ['Which half past five? Ours, or Genoa\'s?', 'He speaks nine languages, and has nothing to say in any of them.', 'The wind is from the steppe. Hold on to your hat, and your chickens.', 'My church is behind his mosque, behind her prayer house. One turns left.', 'Good morning! Sabah! Kaliméra! Barev! Well, one of them must be right.'], quay: ['Caviar! By the barrel! What do you mean, on bread?', 'Salt from Perekop! White as a clean conscience! Dearer!', 'Do not look over there. Look at the fish.'], square: ['Fox, marten, squirrel! He has been in there since Moscow!', 'Two hundred years of Genoese, and all that is left is him and the bill.'], church: ['The bag by the door is heavier than last month.'], night: ['The wells are talking. It is only the buckets.', 'There is somebody singing behind the wall. A river, I think.', 'Genoa says midnight. Go to bed.'] },
  spawn: { x: 0, z: 52, yaw: Math.PI },   // in front of the gate, so that the first look goes into the town
  before(W) { gateway(W, 0, 41.6, WALL, 8.8); },
  extras(W, K, h) {
    const { b } = W; for (const [x0, x1] of [[-10, -6.4], [6.4, 11], [27.4, 44.6], [-66, -22]]) curtain(W, x0, 42.6, x1, 42.6, 6.8, WALL); for (const [x, a] of [[-64, 1], [-46, 0], [-31, 1], [38, 1]]) bastion(W, x, 41.2, x === -64 ? 3.6 : 2.6, x === -64 ? 14 : 10.6, WALL, { arms: !!a }); for (const e of [-1, 1]) { curtain(W, e * 67, 30, e * 67, -62, 8, WALL); bastion(W, e * 66, -8, 3, 12, WALL); } curtain(W, -67, -64, 67, -64, 9, WALL); for (const x of [-64, -34, 0, 34, 64]) bastion(W, x, -65, 3.2, 14, WALL, { arms: true, roof: x === 34 ? TILE : null });
    // the seven wells down the east side of the square, and what stands round it
    [[13, 12], [18, 14.6], [22, 3.2], [17.4, -1], [22, -8], [16.6, -13], [20, -19]].forEach(([x, z], i) => { if (h.free(x, z, 1)) well(W, x, z, i); }); fountain(W, -2, 2, { s: 2.6 }); clock(W, -52, -14); b.at(-52, 0, 9, P2, () => mosque(W, { w: 12, big: 4.2, h: 6, minarets: [[1, -1]], mh: 20, rings: 1, half: false })); for (const [x, z] of [[-8.6, -31], [8.6, -31]]) b.at(x, 0, z, 0, () => { khachkar(b, 0, 0, 0, 1.3); W.solid(0, 0, 1.4, 0.4, 2); });
    caique(b, 8, 65.4, 0.3); b.at(47, 0, 65.6, 0, () => { b.box('timber', 0, -1.1, 0, 3, 1.4, 17, '#7a3a2a', { skip: '' }); b.box('flat', 0, 0.3, 0, 3.1, 0.12, 17, '#d9a83c', { skip: '' }); for (let i = 0; i < 10; i++) for (const e of [-1, 1]) b.pole('timber', [e * 1.4, 0.4, -7 + i * 1.4], [e * 4, -1.2, -7.6 + i * 1.4], 0.06, 0.05, 4, '#c99f68'); b.pole('timber', [0, 0, 2], [0, 9, 2], 0.16, 0.1, 6, '#8a6a48'); });
  },
});
