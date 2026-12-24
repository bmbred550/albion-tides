/** Bergen on foot, 1588: the Wharf of the Hansa in tarred and painted wood, gable beside gable, St Mary's with its two towers, and the seven mountains behind. */
import { makeTown, peopleOf } from './plan.js';
import { BERGEN as T } from '../game/data/towns/bergen.js';
/** Racks of cod, hung over poles in the wind. */
function fishRack(W, x, z, turn = 0, n = 9) {
  const { b, r } = W; b.at(x, 0, z, turn, () => { for (const e of [-1, 1]) { for (const s of [-1, 1]) b.pole('timber', [e * 3, 0, s * 1.2], [e * 3, 3.3, 0], 0.09, 0.07, 5, '#6b5238'); } for (const y of [1.9, 3.1]) b.pole('timber', [-3.3, y, 0], [3.3, y, 0], 0.06, 0.06, 5, '#7b6246'); for (const y of [1.9, 3.1]) for (let i = 0; i < n; i++) { const X = -2.8 + i * 5.6 / (n - 1), c = r() < 0.5 ? '#d8c8a4' : '#c4b08a'; b.quad('cloth', [X - 0.13, y - 0.95, 0.07], [X + 0.13, y - 0.95, 0.07], [X + 0.05, y, 0.03], [X - 0.05, y, 0.03], c, '#efe2c4'); b.quad('cloth', [X + 0.13, y - 0.85, -0.07], [X - 0.13, y - 0.85, -0.07], [X - 0.05, y, -0.03], [X + 0.05, y, -0.03], c, '#efe2c4'); } }); W.solid(x, z, 6.4, 1.6, 2.5);
}
export const PLAN = makeTown({
  id: 'bergen', name: 'Bergen', seed: 1360, houses: T.houses, people: T.folk,
  signs: { vaag: ['Harbour Steps', '#1f4f6b', 'harbour'], torg: ['Fish Market', '#8a3b26', 'market'], kontor: ['The Kontor', '#3a3a34', 'merchants', 'merchants'], stue: ['Sunniva\'s', '#7a3a2f', 'tavern'], maria: ['St Mary\'s', '#5b5344', 'church'], naust: ['Boat Sheds', '#4a5a36', 'shipyard'] },
  style: { mat: 'planks', walls: ['#c4583f', '#d8a850', '#b87848', '#efe2c4', '#a88058', '#cf7a48', '#9a4a38'], roofs: ['#b8a890', '#9aa07c', '#c8a48c', '#a89c8c'], frame: '#f4ead4', gable: 'boards', face: 'gable', floors: [2, 3], jetty: 0.16, shop: 0.08, trim: '#d8d0c0', width: 5, pitch: 0.95, h0: 2.9, h1: 2.5, stack: '#b8b0a4', doors: ['#3f5a4a', '#5a3a2c', '#2f4a5a'] },
  sites: {
    vaag: { at: 'quayWest', w: 9, d: 7, floors: 1, c: '#efe2c4', more: (W, K, h) => { K.barrel(W, 3.4, 4.4); K.ropeCoil(W, -3.4, 4.4); h.flagOn(3.6, 3, 0, 6); } },
    stue: { at: 'quayEast', w: 12, d: 8.6, floors: 2, face: 'side', c: '#a88058', roof: '#a8b87c', more: (W, K) => { W.b.at(-4, 0, 6.2, 0, () => K.bench(W, 0, 0, true)); K.barrel(W, 3.4, 5.2); } },
    torg: { at: 'squareEast', kind: 'shed', w: 19, d: 10, open: true, timber: false, c: '#a88058', more: (W) => fishRack(W, 4, -3.2) },
    kontor: { at: 'squareWest', kind: 'hall', w: 18, d: 12, floors: 3, h0: 3.2, h1: 2.6, gable: 'boards', c: '#8a5a40', shutters: ['#3f5a4a'] },
    maria: { at: 'north', kind: 'church', mat: 'stone', w: 14, d: 22, h: 8.5, tower: 5.6, high: 17, top: 'twin', c: '#d4cab8', roof: '#a8a49c', lead: '#8fa8a0', sharp: 9 },
    naust: { at: 'shoreWest', kind: 'shed', w: 16, d: 10, c: '#a4543e' },
  },
  square: 'well', woodQuay: true, flag: { ground: '#b8302c', cross: '#f4f0e4' }, ground: { tint: [0.94, 0.92, 0.88], paved: 0.35, grass: true }, stalls: [[-13, 9, 0.35, 0], [-8, 13, 0.1, 4], [13, -16, -0.8, 2]],
  trees: { town: [[1, -60, -20, 0.8], [1, 61, -30, 0.8], [1, 60, -4, 0.7]], wild: [1, 1, 0], n: 150, bushes: 80, bushColours: ['#2c4a30', ['#6f8f4c', '#5f824a', '#87995a']] }, plain: '#5f7f4c',
  ridges: [[-1.7, 1.7, 118, 62, 90, 3], [-1.2, 0.6, 190, 120, 130, 11], [0.3, 1.9, 210, 104, 120, 23], [2.1, 3.0, 300, 54, 100, 5, -3.6], [3.4, 4.3, 280, 60, 110, 17, -3.6]], hills: ['#587a48', '#4a6a4c', '#7f8a8c'],
  water: { deep: [0.02, 0.10, 0.14], shallow: [0.06, 0.20, 0.23] }, labels: [['T H E   H A R B O U R', 20, 80, 6], ['Wharf', -52, 47, 3.2, '#6d4c2c']], map: { house: '#c4785a', water: '#86aaa8' },
  look: peopleOf({ coats: [0x6a4a34, 0x4a5a6a, 0x3f5a4c, 0x7a3a30, 0x5a5a5e, 0x8a7a4a], hairs: [0xe0c078, 0xd8b070, 0xb88a50, 0x7a5030], cloaks: 0.4, aprons: 0.45 }), at: { nils: [-7, 0, 54] },
  barks: { any: ['Rain.', 'It is brighter over there. No. That was a gull.', 'He asked for an umbrella. What is an umbrella?', 'A German fell in the water. He made a rule about it.', 'My roof needs mowing.', 'There are seven mountains. Today I saw two.'], quay: ['Cod! Dry as a sermon!', 'Mind the sledge! Mind the fish! Mind the German!', 'No fire on the Wharf! Put that pipe away!', 'She came down from Lofoten in nine days.'], square: ['Knock on it! Go on!', 'Fresh! It was swimming, and look at it now!', 'Butter from Voss! It has walked here!'], church: ['The skeleton has moved. It has not. Go home.', 'They sing in German, and God answers in rain.'], night: ['Lights out on the Wharf!', 'The watch says it is ten, and raining.', 'Listen. The fjord.'] },
  extras(W, K, h) { for (const [x, z, t] of [[-52, 22, 0], [52, 22, 0], [57, -14, 1.57]]) if (h.free(x, z, 2)) fishRack(W, x, z + 1.6, t); fishRack(W, 50, 55.6, 0.05); fishRack(W, -34, 55.4, 0.04); },
});
