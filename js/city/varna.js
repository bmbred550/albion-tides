/** Varna on foot, 1589: wooden houses with storks on them round the walls of a Roman bath that is higher than any of them, a quay white with flour, and rows of roses up the hill. */
import { makeTown, peopleOf } from './plan.js';
import { mul } from '../gfx/batch.js';
import { TREES, palazzo, mosque, archWindow } from './southern.js';
import { wall, panel, door, gableRoofZ, chimney } from './kit.js';
import { boarded, oldArches } from './euxine.js';
import { VARNA as T } from '../game/data/towns/varna.js';

const BOARDS = ['#f3e2c0', '#e6c088', '#a87c52', '#c9a878', '#d98f6a', '#8fa89a', '#e9d2a4'], STONE = '#ecd8b4', P2 = Math.PI / 2;

/** A stork on its nest, on one leg. */
export function storkNest(b, x, y, z, turn, r) {
  b.lathe('flat', x, y, z, [[0.5, 0], [0.95, 0.3], [0.85, 0.5], [0.4, 0.42]], 10, '#8a6a44'); for (let i = 0; i < 9; i++) { const a = i * 0.7; b.pole('flat', [x + Math.sin(a) * 0.5, y + 0.2, z + Math.cos(a) * 0.5], [x + Math.sin(a + 0.6) * 1.15, y + 0.4 + (i % 3) * 0.08, z + Math.cos(a + 0.6) * 1.15], 0.04, 0.03, 4, i % 2 ? '#a5835a' : '#6f5236'); }
  b.at(x, y + 0.45, z, turn, () => { b.pole('flat', [0, 0, 0], [0, 0.85, 0], 0.03, 0.035, 4, '#c9432a'); b.blob('flat', 0, 1.1, 0, 0.24, 0.27, 0.46, '#d8d6cc', '#fffdf6', r, 0, 9, 6); b.blob('flat', 0, 1.05, -0.36, 0.2, 0.2, 0.32, '#17171a', '#2b2b30', r, 0, 8, 5); b.pole('flat', [0, 1.22, 0.3], [0, 1.78, 0.46], 0.09, 0.06, 6, '#fffdf6'); b.blob('flat', 0, 1.84, 0.5, 0.1, 0.1, 0.13, '#efece2', '#fffdf6', r, 0, 7, 5); b.pole('flat', [0, 1.83, 0.58], [0, 1.7, 1.02], 0.045, 0.012, 5, '#c9432a'); });
}
/** The bath: the tall wall of the hot room, two sides with arches, and nothing on top of it but sky. */
function bath(W, S, o) {
  const { b, r } = W, { w, d } = o; b.at(0, 0, d / 2, 0, () => { oldArches(W, w, 13, 3, { t: 2.4 }); }); b.at(0, 0, -d / 2 + 2, 0, () => oldArches(W, w, 18, 4)); for (const e of [-1, 1]) b.at(e * w / 2, 0, 0, e * P2, () => oldArches(W, d - 2, 11 + e * 2, 2, { gaps: e < 0 ? [1] : [] }));
  for (let i = 0; i < 14; i++) b.box('stone', (r() - 0.5) * (w - 3), 0, (r() - 0.7) * (d - 5), 0.6 + r(), 0.3 + r() * 0.6, 0.6 + r() * 0.7, mul(STONE, 0.9 + r() * 0.1), { skip: '' }); b.box('cloth', 0, 0.02, 1, 3, 0.05, 2, '#a8392f', { skip: '' }); b.pole('flat', [-5, 3.4, 1.4], [5, 3.6, 0.6], 0.02, 0.02, 4, '#d8cba8'); for (let i = 0; i < 6; i++) b.quad('cloth', [-4 + i * 1.5, 2.2, 1.3 - i * 0.1], [-3 + i * 1.5, 2.2, 1.3 - i * 0.1], [-3 + i * 1.5, 3.5, 1.3 - i * 0.1], [-4 + i * 1.5, 3.5, 1.3 - i * 0.1], ['#f4efe2', '#a8392f', '#4a6a8a'][i % 3]);
  W.smoke(2, 1.4, 0); W.solid(0, -0.6, w, d + 0.6, 12, 0.4);
}
/** A church that has gone into the ground up to its windows, because it must not be higher than a horseman. */
function lowChurch(W, S, o) {
  const { b } = W, { w, d } = o, h = 2.1; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h, STONE, 0.8, 0.95); b.box('brick', 0, 0.9, 0.02, q, 0.3, 0.05, '#dc9a7c', { skip: 'bd' }); if (s !== 'f') for (const x of [-q * 0.25, q * 0.25]) archWindow(W, x, 0.7, 0.7, 0.8, { shape: 'round', rise: 0.35, lit: true }); });
  gableRoofZ(W, w, d, h, 3, { c: '#dcae90', over: 0.4, eave: 0.6, sag: 0.08, gable: (gw, gh) => { b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], STONE); b.lathe('flat', 0, 1, 0.05, [[0.5, 0], [0.5, 0.01]], 12, '#23405a'); } }); wall(b, 'f', w, d, () => { b.box('stone', 0, 0, 1, 3.4, 0.4, 2, '#d8c8a8', { skip: '' }); b.box('flat', 0, 0.41, 1, 2.2, 0.02, 1.7, '#2a1f1a', { skip: '' }); door(W, 0, 1.4, 1.9, { arch: true, stone: true, c: '#6a4a34' }); b.box('flat', 0, h + 0.7, 0.1, 0.12, 1, 0.06, '#d9a83c', { skip: '' }); b.box('flat', 0, h + 1.2, 0.1, 0.6, 0.12, 0.06, '#d9a83c', { skip: '' }); }); W.solid(0, 0, w, d, 5, 0.4);
}
const house = boarded(BOARDS, 0.15);

export const PLAN = makeTown({
  id: 'varna', name: 'Varna', seed: 1444, houses: T.houses, people: T.folk,
  signs: { skele: ['The Grain Quay', '#1f4f6b', 'harbour'], dubrova: ['Ragusan House', '#7a2430', 'merchants'], stork: ['The Stork', '#a8432f', 'tavern'], roses: ['The Rose House', '#9a3f5e', 'mortar', 'farm'], bath: ['The Old Bath', '#8a5a34', 'harbour', 'bath'], church: ['Saint Nicholas', '#4a5a7a', 'church'] },
  style: { house, mat: 'plaster', walls: BOARDS, roofs: ['#dcae90', '#e6bc9c'], trim: '#efe0c0', width: 7.4, deep: 6.6, shop: 0.2, gap: 0.5 },
  sites: {
    skele: { at: 'quayWest', kind: 'shed', w: 18, d: 9, h: 4, c: '#a8855c', roof: '#dcae90', timber: false, more: (W, K, h) => { for (let i = 0; i < 18; i++) K.sack(W, -7.4 + (i % 6) * 0.72, 1 + ((i / 6) | 0) * 0.66, i % 4 === 1 ? 0.6 : 0, i % 3 ? '#efe2c4' : '#dcc59a'); K.cart(W, 7, 6.4, 0.3, 'sacks'); h.flagOn(9.6, 3.4, 0, 5); } },
    stork: { at: 'quayEast', w: 13, d: 8.4, draw: (W, S, o) => { const { b, r } = W, h = 6.1; house(W, S, { ...o, floors: 2, c: '#f3e2c0', sides: 'lr' }); chimney(W, 3.4, 0, h, 3, { w: 1.1, d: 1.1, c: '#fff6e4', mat: 'plaster', pots: 0 }); storkNest(b, 3.4, h + 3, 0, 0.7, r); wall(b, 'f', o.w, o.d, () => { for (let i = 0; i < 9; i++) b.pole('flat', [-5.6 + i * 0.5, 2.7, 0.3], [-5.62 + i * 0.5, 2.05, 0.34], 0.05, 0.02, 5, i % 3 ? '#c0321a' : '#d98a2c'); }); }, more: (W, K) => { for (const x of [-4.6, 4.6]) W.b.at(x, 0, 6.6, 0, () => K.bench(W, 0, 0, true)); } },
    dubrova: { at: 'squareWest', w: 15, d: 9.4, draw: (W, S, o) => palazzo(W, { w: o.w, d: o.d, floors: 3, c: '#f0dcb4', sides: 'lr', doorX: 0 }) },
    bath: { at: [29.4, -6, -P2], w: 22, d: 12, draw: bath, trigger: 1.8, s: { x: 5, y: 3.4, z: 0.1 } },
    church: { at: 'west', w: 9, d: 13, draw: lowChurch, trigger: 2.6, s: { x: 3.4, y: 2.8, bx: 3.6, by: 1.9 } },
    roses: { at: [0, -40, 0], w: 10, d: 7, draw: (W, S, o) => { const { b } = W; house(W, S, { ...o, floors: 2, c: '#d98f6a', sides: 'lr' }); b.at(6.8, 0, 2, 0, () => { b.lathe('brick', 0, 0, 0, [[1, 0], [0.9, 0.9]], 10, '#e0906a'); b.lathe('flat', 0, 0.9, 0, [[0.7, 0], [0.86, 0.5], [0.5, 1.1], [0.24, 1.4], [0.3, 1.6], [0.05, 1.9]], 12, '#c9713a'); b.pole('flat', [0.1, 2.6, 0], [2, 1.2, 0.3], 0.1, 0.07, 6, '#c9713a'); b.lathe('timber', 2.1, 0, 0.3, [[0.5, 0], [0.56, 0.9]], 9, '#8a6a48'); W.round(0, 0, 1.1, 2); W.round(2.1, 0.3, 0.6, 1); W.smoke(0, 3, 0); }); } },
  },
  skip: [[-37, -62, 37, -44], [-20, -52, 20, -28]], square: 'well', flag: ['#b3272d'], cannons: 2, ground: { tint: [1.04, 1, 0.92], paved: 0.45, grass: true },
  trees: { list: TREES, town: [[2, -13, 12, 0.8], [2, 13, 12, 0.75], [2, 61, -20, 0.9], [2, -61, -30, 0.9], [2, 62, 20, 0.8], [0, -44, -44, 0.8]], wild: [2, 3, 2, 3], n: 90, bushes: 90, bushColours: ['#4a6a34', ['#8fae5a', '#c97a92', '#a8b86a']] }, plain: '#a3b066',
  ridges: [[-0.95, 0.95, 170, 26, 130, 5], [0.9, 1.9, 300, 34, 160, 12], [-1.9, -0.9, 260, 20, 120, 9]], hills: ['#8fa85e', '#b0a878', '#b9c0a4'],
  water: { deep: [0.03, 0.14, 0.2], shallow: [0.12, 0.36, 0.36] }, labels: [['T H E   S E A', 14, 82, 6], ['Square', 0, 11, 3, '#6d4c2c'], ['Main street', 0, 33, 2.8, '#6d4c2c']], map: { house: '#d99a72' },
  look: peopleOf({ skins: [0xf0c8a4, 0xe6bc94, 0xd9a87c], hairs: [0x4a3020, 0x2a1c14, 0x7a4a24], coats: [0xe9dcc0, 0x7a2f2a, 0x3a4a6a, 0x5a6a3a, 0x8a5a3a, 0xc9b48c], women: ['hood', 'hood', 'coif', 'none'], men: ['cap', 'cap', 'turban', 'flat', 'none'], cloaks: 0.15 }), at: { boyan: [6, 0, 9] },
  barks: { any: ['No, no, no! Come in, come in!', 'He nodded. So he does not want any. Pity.', 'The stork on Rada\'s roof has a wife. The one on ours is reading.', 'In May you can smell us from the sea.', 'Do not lean on the Romans. They come down in spring.'], quay: ['Ninety-eight, ninety-nine, walnut!', 'All of it for Constantinople. And what do we eat? Bread, but with feeling.', 'Smell that. Ragusan wax. And a Ragusan.'], square: ['Yoghurt! It is older than the Sultan!', 'Ten days gone, and nobody has looked under the bed.'], church: ['Mind your head. God is patient, but the beam is not.'], night: ['Hush. The storks are asleep, all but one.', 'Do you hear oars? No? Good. I do not hear them either.', 'Somebody is singing in the bath. In Cossack.'] },
  extras(W, K, h) {
    const { b, r } = W, col = [['#7a2f4a', '#e88aa8'], ['#8a3a56', '#f2a6bc'], ['#7a3450', '#dc7a9a']]; for (let j = 0; j < 7; j++) for (let i = 0; i < (W.high ? 26 : 14); i++) { const x = -34 + i * (68 / (W.high ? 26 : 14)) + r() * 0.8, z = -48 - j * 2.1, y = 0.5; if (Math.abs(x) < 6 && j < 1) continue; b.blob('flat', x, y - 0.1, z, 1.1, 0.75, 0.6, '#3f5f30', '#7f9f4f', r, 0.2, 7, 4); const c = col[(i + j) % 3]; for (let k = 0; k < (W.high ? 5 : 3); k++) b.blob('flat', x + (r() - 0.5) * 1.9, y + 0.25 + r() * 0.4, z + 0.2 + r() * 0.35, 0.17, 0.15, 0.17, c[0], c[1], r, 0, 6, 4); }
    b.at(54, 0, 8, -P2, () => mosque(W, { w: 11, big: 3.9, h: 5.6, minarets: [[1, 1]], mh: 19, rings: 1, half: false })); storkNest(b, -26.4, 11.6, -3.6, 2.2, r); storkNest(b, 34, 15.4, -13, 4, r); h.tree(2, -9, -16, 0.9);
    b.at(47, 0, 64.6, 0.1, () => { b.box('timber', 0, -1.2, 0, 2.6, 1, 13, '#7a5a3a', { skip: '' }); for (let i = 0; i < 7; i++) for (const e of [-1, 1]) b.pole('timber', [e * 1.2, 0, -5 + i * 1.6], [e * 3.4, -1.3, -5.6 + i * 1.6], 0.05, 0.05, 4, '#c99f68'); });
  },
});
