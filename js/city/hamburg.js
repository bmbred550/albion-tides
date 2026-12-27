/** Hamburg on foot, 1588: brick and beer, stepped and curved gables, the open Exchange, the crane on the river, and green spires in the fog. */
import { makeTown, peopleOf, churchOf } from './plan.js';
import { HAMBURG as T } from '../game/data/towns/hamburg.js';
const BRICK = ['#e8c0ac', '#d8a894', '#f0ccb4', '#c89888', '#e4b49c'];
export const PLAN = makeTown({
  id: 'hamburg', name: 'Hamburg', seed: 1558, houses: T.houses, people: T.folk,
  signs: { kran: ['The Old Crane', '#1f4f6b', 'harbour'], boerse: ['The Exchange', '#8a3b26', 'merchants'], anker: ['Upright Anchor', '#6a4a1f', 'tavern'], nikolai: ['St Nicholas\'', '#5b5344', 'church'], brook: ['The Grasbrook', '#4a5a36', 'shipyard'], schule: ['Johanneum', '#23405a', 'library', 'school'] },
  pack: ['street', 'harbour', 'hanse-houses'],
  style: { model: 'hanse', mat: 'brick', walls: BRICK, roofs: ['#f0c0a4', '#d8a890', '#e4b498', '#c89c88'], frame: '#f4ead4', gable: 'steps', face: 'gable', floors: [2, 4], shop: 0.25, trim: '#efe2c8', width: 5.8, h1: 2.7, pitch: 0.85, shutters: ['#4a6a58', '#7a3b32', '#3f5a70'], doors: ['#3f5a4a', '#6a2f28', '#2f4a60'] },
  sites: {
    kran: { at: 'quayWest', w: 10, d: 8, floors: 2, more: (W, K, h) => { K.barrel(W, 4, 5); K.barrel(W, 4.8, 5.2); h.flagOn(-4.4, 5, 0, 6); } },
    anker: { at: 'quayEast', w: 13, d: 9, floors: 3, face: 'side', more: (W, K) => { for (const x of [-4.4, 4.4]) W.b.at(x, 0, 6.4, 0, () => K.bench(W, 0, 0, true)); for (let i = 0; i < 4; i++) K.barrel(W, 1.6 + i * 0.75, 5.3); } },
    boerse: { at: 'squareEast', kind: 'hall', w: 20, d: 12, floors: 2, arcade: true, turret: true, c: '#f0dcc0', mat: 'stone', gable: 'bell' },
    schule: { at: 'squareWest', kind: 'hall', w: 17, d: 11, floors: 2, c: '#d8a894' },
    nikolai: { at: 'north', kind: 'church', w: 17, d: 25, h: 11, tower: 7.4, high: 23, top: 'spire', sharp: 21, c: '#dcac98', roof: '#d8a890' },
    brook: { at: 'shoreWest', kind: 'shed', w: 15, d: 9 },
  },
  square: 'pump', flag: { ground: '#b8302c', cross: null }, cannons: 2, ground: { tint: [1, 0.96, 0.92], paved: 0.95, grass: true }, trees: { town: [[0, -13, 13, 0.8], [0, 13, 12.6, 0.8], [0, -60, -20, 0.9], [0, 60, -22, 0.9]], wild: [0], n: 110, bushes: 60 }, plain: '#6f8f4c',
  ridges: [[-1.8, 1.8, 420, 9, 120, 6], [2.0, 4.2, 380, 7, 90, 9, -3.4]], water: { deep: [0.07, 0.11, 0.11], shallow: [0.19, 0.23, 0.18] }, labels: [['T H E   R I V E R', 18, 80, 6], ['Square', 1, 12, 3, '#6d4c2c']], map: { house: '#b8705a', water: '#9ab0a0' },
  look: peopleOf({ coats: [0x3a3a44, 0x6a3a30, 0x4a5a4c, 0x5a4a3a, 0x2f3f54, 0x7a5a34], cloaks: 0.3, beards: ['none', 'short', 'full', 'moustache'] }), at: { jette: [9, 0, 54] },
  barks: { any: ['Fog again. Good. The tax man is lost.', 'Have you a paper for that?', 'Five hundred and thirty-one breweries. I am going round them in order.', 'The Danes want the river. The river has not been asked.', 'Good day. That is enough.', 'She said Lübeck. In this street!'], quay: ['Barrels! Mind your toes!', 'Eels! Smoked! Fat as aldermen!', 'Up with her! Walk, you two, walk!', 'There is a new sandbank. It is called after you, Hinrich.'], square: ['Cabbage! Honest cabbage!', 'No shouting in the Exchange! NO SHOUTING!', 'Hops! Smell that! That is Thursday!'], church: ['He plays like an angel. I pump like a horse.', 'The spire leans a little. So does the verger.'], night: ['Twelve of the clock, and all is stamped!', 'The fog has come in. Leave the door open for it.', 'Last beer! Second last beer!'] },
  extras(W, K, h) { for (const [x, z, s, o] of [[-46, -98, 0.95, { sharp: 24, high: 26 }], [52, -92, 0.9, { sharp: 18, high: 27 }], [-104, -70, 0.85, { sharp: 26, high: 24 }], [104, -66, 0.8, { sharp: 22, high: 22 }]]) W.b.at(x, 0, z, 0, () => churchOf(W, h.S, { w: 15, d: 22, h: 10, tower: 7, top: 'spire', c: BRICK[1], roof: '#d8a890', ...o }), 0, 0, s); },
});
