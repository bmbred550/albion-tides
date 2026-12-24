/** Sinope on foot, 1589: a town on the neck of a headland, inside a wall with older walls in it. Galleys on the slips, rope everywhere, and a man who lives in a storage jar. */
import { makeTown, peopleOf, ROWS } from './plan.js';
import { TREES, bazaar, konak, mosque, caique, fountain } from './southern.js';
import { wall, gableRoof } from './kit.js';
import { boarded, curtain, bastion, gateway, loft } from './euxine.js';
import { SINOPE as T } from '../game/data/towns/sinope.js';

const BOARDS = ['#d8a24a', '#b5492f', '#c9b48c', '#8a5a44', '#a8b7a0', '#d9c7a2', '#5f8a94'], WALL = '#d8c29a', P2 = Math.PI / 2;

/** The ribs of a galley, long and low, on her slip. Bow along +z. */
function galley(b, L) {
  const n = 18; for (let i = 0; i <= n; i++) { const t = i / n, z = -L / 2 + L * t, w = 2 * Math.sin(Math.PI * Math.min(0.96, 0.06 + t * 0.9)) ** 0.6; for (const s of [-1, 1]) { b.pole('timber', [0, 0.6, z], [s * w * 0.8, 0.85, z], 0.1, 0.09, 4, '#c9a070'); b.pole('timber', [s * w * 0.8, 0.85, z], [s * w * 1.1, 2.3, z], 0.09, 0.07, 4, '#d8b07c'); } }
  b.box('timber', 0, 0.35, 0, 0.3, 0.3, L + 1, '#8a6238', { skip: '' }); b.pole('timber', [0, 0.7, L / 2], [0, 2, L / 2 + 3], 0.16, 0.07, 5, '#8a6238'); for (let z = -L / 2 + 1; z < L / 2; z += 2.6) b.box('timber', 0, 0, z, 1.6, 0.35, 0.4, '#6a4a30');
}
/** Three long open roofs, and a galley under two of them. */
function slips(W, S, o) {
  const { b } = W, { w, d } = o, k = w / 3, h = 4.8; for (let i = 0; i <= 3; i++) for (const z of [-d / 2 + 0.4, 0, d / 2 - 0.4]) { const x = -w / 2 + 0.3 + (w - 0.6) * i / 3; b.box('stone', x, 0, z, 0.8, 1, 0.8, WALL); b.box('timber', x, 1, z, 0.36, h - 1, 0.36, '#7a5a3a'); W.solid(x, z, 0.8, 0.8, 4); }
  for (let i = 0; i < 3; i++) b.at(-w / 2 + k * (i + 0.5), 0, 0, 0, () => { b.at(0, 0, 0, P2, () => gableRoof(W, d, k, h, 2.2, { c: ['#dcae90', '#e6bc9c', '#d8a688'][i], over: 0.5, eave: 0.1, sag: 0.05, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#a87c52') })); if (i !== 1) { galley(b, d - 2); W.solid(0, 0, 4, d - 1, 3); } });
  wall(b, 'b', w, d, (q) => b.box('planks', 0, 0, 0, q, h, 0.16, '#a87c52', { turn: true, skip: 'd' })); W.solid(0, -d / 2, w, 0.6, 4);
}
/** A storage jar of the Greeks, as high as a man, lying on its side with somebody living in it. */
function jar(W, S, o) {
  const { b } = W; b.at(0, 1.75, 0.2, 0, () => b.lathe('brick', 0, 0, 0, [[0.4, -2.6], [1.2, -2], [1.72, -0.8], [1.74, 0.4], [1.4, 1.5], [1.18, 1.9], [1.34, 2.05], [1.34, 2.3]], W.high ? 20 : 13, '#e2987a', { cap: false }), P2); b.at(0, 1.75, 2.32, 0, () => { const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = (i + 1) / n * 6.283; b.tri('flat', [0, 0, 0], [Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0], [Math.cos(c) * 1.16, Math.sin(c) * 1.16, 0], '#1d1410', '#3a2618'); } });
  for (const e of [-1, 1]) for (const z of [-1.4, 1.2]) b.blob('stone', e * 1.15, 0.2, z, 0.5, 0.5, 0.5, '#8a7d68', '#cfc2a4', W.r, 0.2, 7, 5); b.box('cloth', 0.2, 0.02, 3.5, 1.4, 0.04, 1, '#7a5a3a', { skip: '' }); b.lathe('flat', 1.7, 0, 3.2, [[0.16, 0], [0.12, 0.3], [0.2, 0.42]], 8, '#c98a3a'); W.halo(1.7, 0.6, 3.2, 0.7, 0); W.solid(0, 0, 3.6, 4.8, 3, 0.2);
}
const house = boarded(BOARDS, 0.3), fish = (W, x0, x1, y, z) => { const { b } = W, n = Math.round((x1 - x0) / 0.34); b.pole('timber', [x0, y, z], [x1, y, z], 0.05, 0.05, 4, '#7a5a3a'); for (let i = 0; i < n; i++) b.blob('flat', x0 + 0.17 + i * 0.34, y - 0.36, z, 0.07, 0.3, 0.05, '#4f6a7a', '#c9d2d0', W.r, 0, 5, 4); };

export const PLAN = makeTown({
  id: 'sinope', name: 'Sinope', seed: 412, houses: T.houses, people: T.folk,
  signs: { liman: ['The Quiet Harbour', '#1f4f6b', 'harbour'], halat: ['Rope Market', '#8a5a2a', 'market'], mackerel: ['Smoked Mackerel', '#4a5a6a', 'tavern'], slips: ["The Sultan's Slips", '#5a4a30', 'shipyard'], barrel: ['The Barrel', '#a8432f', 'library', 'scholar'], mosque: ['Alaeddin', '#2f6f80', 'crescent', 'mosque'] },
  style: { house, mat: 'plaster', walls: BOARDS, roofs: ['#dcae90', '#d8a688'], trim: '#e6d3ae', width: 7.6, deep: 6.6, shop: 0.25, gap: 0.3 },
  sites: {
    liman: { at: 'quayWest', kind: 'tower', w: 9, d: 9, high: 11, c: WALL, roof: '#dcae90', more: (W, K, h) => { h.flagOn(0, 14, 0, 5); for (let i = 0; i < 3; i++) K.ropeCoil(W, 6 + i * 1.1, 4.2); } },
    mackerel: { at: 'quayEast', w: 14, d: 8.4, draw: (W, S, o) => { konak(W, { w: o.w, d: o.d, floors: 2, c: '#5f8a94', sides: 'lr' }); }, more: (W, K) => { const { b } = W; for (const x of [-6.4, -2.6]) b.pole('timber', [x, 0, 7.4], [x, 2.6, 7.4], 0.07, 0.06, 5, '#7a5a3a'); fish(W, -6.4, -2.6, 2.5, 7.4); fish(W, -6.4, -2.6, 1.7, 7.4); W.solid(-4.5, 7.4, 4, 0.4, 3); b.at(4.4, 0, 6.8, 0, () => K.bench(W, 0, 0, true)); b.lathe('brick', 7.9, 0, 2, [[0.8, 0], [0.6, 1.4], [0.3, 1.7]], 9, '#c98a6a'); W.smoke(7.9, 2, 2); W.round(7.9, 2, 0.9, 2); } },
    halat: { at: 'squareWest', w: 20, d: 9.6, draw: (W, S, o) => bazaar(W, { n: 5, bay: 4, d: o.d, h: 4.4, c: '#e2cfa8' }), more: (W, K) => { for (let i = 0; i < 5; i++) K.ropeCoil(W, -8 + i * 4 + 1.6, 6.2); } },
    slips: { at: 'shoreEast', w: 21, d: 15, draw: slips, trigger: 1.2, s: { x: 3.4, y: 3.7, z: 0, bx: 0, by: 4.1, bz: 0.1 } },
    barrel: { at: [22, -9, -P2], w: 5, d: 5, draw: jar, trigger: 1.5, s: { x: 2.4, y: 2.6, z: -0.4, bx: 0, by: 4.2, bz: -0.6 } },
    mosque: { at: [0, -40, 0], w: 17, d: 17, trigger: 4.6, doorZ: 0, draw: (W) => mosque(W, { w: 17, big: 4.6, h: 6, minarets: [[-1, 1]], mh: 21, rings: 1, half: false }), s: { x: 6.6, y: 2.2, z: 3.4, bx: 6.6, by: 2.2, bz: 3.4 } },
  },
  rows: ROWS.map(([a, e, at, side, o]) => (at === 42 ? [a, e, 39.6, side, { d: 5.8 }] : [a, e, at, side, o])),   // the front row stands back from the town wall
  skip: [[42, 24, 66, 36], [-6, 36, 6, 47], [16, -18, 34, 2]], square: null, flag: ['#b3272d', '#2f6b45', '#b3272d'], cannons: 4, ground: { tint: [1.03, 1, 0.94], paved: 0.7, grass: true },
  trees: { list: TREES, town: [[2, -11, -26, 0.9], [2, 11, -26, 0.85], [2, 12, 12, 0.75], [2, -13, 13, 0.7], [0, 60, -20, 0.9], [0, 58, -46, 1], [0, -60, -44, 1], [2, 28, -17, 0.7]], wild: [2, 4, 3, 2], n: 130, bushes: 80, bushColours: ['#3f5a34', ['#7f9f54', '#93a860', '#6f8a4c']] }, plain: '#8fa862',
  ridges: [[-0.75, 0.75, 210, 44, 150, 7], [0.95, 1.9, 420, 60, 160, 13], [-1.9, -1.0, 440, 66, 160, 21]], hills: ['#5f7f4c', '#86986e', '#a9b3a4'],
  water: { deep: [0.02, 0.15, 0.22], shallow: [0.08, 0.38, 0.4] }, labels: [['T H E   S E A', 14, 82, 6], ['Square', 0, 11, 3, '#6d4c2c'], ['Gate', 0, 48.4, 2.6, '#6d4c2c']], map: { house: '#c98a62' },
  look: peopleOf({ skins: [0xe6bc94, 0xf0c8a4, 0xd9a87c], hairs: [0x2a1c14, 0x4a3020, 0x7a4a24], coats: [0x3a4a7a, 0x7a2f2a, 0x4a6a3a, 0x8a5a3a, 0xc9b48c, 0x2f6f80], women: ['hood', 'hood', 'hood', 'coif'], men: ['turban', 'turban', 'cap', 'turban', 'flat'], cloaks: 0.15 }), at: { zeynep: [5, 0, 8] },
  barks: { any: ['There are four safe harbours on this sea: June, July, August, and Sinope.', 'Do not stand in his sun. He has a list.', 'This wall is Turkish. This bit is Greek. That stone is Persian, and nobody knows what it wants.', 'It is raining on the other side. Come over here.', 'Somebody has been measuring my cousin for a rope.'], quay: ['Anchovies! Fried, boiled, in bread, in rice, in despair!', 'She has been twenty-two days on the slip. Tomorrow she will be a galley.', 'Pull! That is not a rope, that is a relative!'], square: ['A hundred fathoms, and no knot in it but my husband.', 'Ask him something! He has the time.'], church: ['The lime trees are in flower. One prays through the nose.'], night: ['The lamp in the jar is still on. He is looking for someone.', 'Nobody comes over that wall. Except the cat.', 'Hush. The hammers have stopped.'] },
  spawn: { x: 0, z: 52, yaw: Math.PI },   // in front of the gate, so that the first look goes into the town
  before(W) { gateway(W, 0, 41.6, WALL, 8.6); },
  extras(W, K, h) {
    const { b } = W; curtain(W, -9.4, 42.6, -6.4, 42.6, 6.6, WALL); curtain(W, 6.4, 42.6, 11.6, 42.6, 6.6, WALL); curtain(W, 26.4, 42.6, 41, 42.6, 6.6, WALL); curtain(W, -66, 42.6, -44, 42.6, 6.6, WALL); curtain(W, -36, 42.6, -19, 42.6, 6.6, WALL); bastion(W, -65, 41, 3.6, 12, WALL); bastion(W, -46, 41.4, 2.4, 9.6, WALL); bastion(W, -34, 41.4, 2.4, 9.6, WALL); bastion(W, 38, 41.4, 2.4, 9.6, WALL, { arms: false });
    for (const e of [-1, 1]) curtain(W, e * 67, 38, e * 67, -62, 8, WALL); curtain(W, -67, -64, 67, -64, 9, WALL); for (const x of [-60, -30, 30, 60]) bastion(W, x, -65, 3.4, 14, WALL, { roof: x === 30 ? '#dcae90' : null });
    fountain(W, 0, 4, { s: 2.6 }); caique(b, 8, 65, 0.3); caique(b, -30, 66, -0.4, '#d9b88a'); b.at(4, 0, 52, 0.04, () => { for (let i = 0; i < 3; i++) b.pole('flat', [-22, 0.1, i * 0.4], [-6, 0.1, i * 0.4], 0.07, 0.07, 6, '#c9a870'); });
    b.at(-52, 0, -10, P2, () => { if (h.free(-52, -10, 7)) loft(W, { w: 10, d: 6, c: '#8a5a44' }); });
  },
});
