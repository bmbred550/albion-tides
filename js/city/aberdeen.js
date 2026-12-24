/** Aberdeen on foot, 1588: low harled houses in grey and white under thatch and slate, the lead spire of St Nicholas, the stone crown of King's College, and sand and river all round. */
import { makeTown, peopleOf } from './plan.js';
import { ABERDEEN as T } from '../game/data/towns/aberdeen.js';
/** Salmon nets on poles, hung up to dry. */
function nets(W, x, z, turn = 0, n = 3) {
  const { b } = W; b.at(x, 0, z, turn, () => { for (let i = 0; i <= n; i++) b.pole('timber', [(i - n / 2) * 3, 0, 0], [(i - n / 2) * 3, 2.7, 0], 0.08, 0.06, 5, '#6b5238'); for (let i = 0; i < n; i++) { const a = (i - n / 2) * 3, c = a + 3, m = a + 1.5; for (let k = 0; k < 7; k++) { const u = k / 6, y = 2.5 - Math.sin(u * Math.PI) * 0.5; b.pole('timber', [a + 3 * u, y, 0], [a + 3 * u, 0.55, 0.12], 0.018, 0.018, 3, '#8a7a5c'); } for (const y of [0.8, 1.25, 1.7]) b.pole('timber', [a, y + 0.2, 0.05], [m, y, 0.05], 0.018, 0.018, 3, '#8a7a5c'), b.pole('timber', [m, y, 0.05], [c, y + 0.2, 0.05], 0.018, 0.018, 3, '#8a7a5c'); } W.solid(0, 0, n * 3 + 0.4, 0.5, 2); });
}
export const PLAN = makeTown({
  id: 'aberdeen', name: 'Aberdeen', seed: 1495, houses: T.houses, people: T.folk,
  signs: { pier: ['The Quayhead', '#1f4f6b', 'harbour'], castlegate: ['Castlegate', '#8a3b26', 'market'], salmon: ['Reluctant Salmon', '#a5583f', 'tavern'], nicholas: ['St Nicholas\'', '#5b5344', 'church'], futty: ['Futty', '#4a5a36', 'shipyard'], kings: ['King\'s College', '#23405a', 'library'] },
  style: { mat: 'plaster', walls: ['#f4f3f0', '#dfe2e6', '#e8e4da', '#cdd2d8', '#ead8c8'], roofMat: 'thatch', roofs: ['#ffffff', '#e6dcc4', '#d4ccb8', '#f0dcb4'], frame: '#c9c2b2', gable: 'steps', face: 'side', floors: [1, 2], stairs: 0.35, shop: 0.12, trim: '#c4c0b8', width: 7, h0: 2.8, h1: 2.4, pitch: 0.8, stack: '#b9b6ae', doors: ['#33475a', '#5a3a2c', '#4a5a46', '#6a2f2a'] },
  sites: {
    pier: { at: 'quayWest', w: 10, d: 7.4, floors: 2, face: 'side', mat: 'stone', c: '#d4d8dc', more: (W, K, h) => { K.barrel(W, 4, 4.8); K.ropeCoil(W, -4, 4.7); h.flagOn(4.2, 5, 0, 5); } },
    salmon: { at: 'quayEast', w: 13, d: 8.4, floors: 2, face: 'side', c: '#ead2bc', more: (W, K) => { W.b.at(-4.4, 0, 6.2, 0, () => K.bench(W, 0, 0, true)); K.barrel(W, 3, 5.2); K.barrel(W, 3.9, 5.4); } },
    castlegate: { at: 'squareEast', kind: 'hall', w: 18, d: 9, floors: 2, arcade: true, turret: true, mat: 'stone', c: '#d4d8dc', roofMat: 'roof', roof: '#7d93ab' },
    kings: { at: 'squareWest', kind: 'church', mat: 'stone', w: 10, d: 13, h: 8, tower: 6, high: 14, top: 'crown', c: '#d8ccb4', roof: '#7d93ab' },
    nicholas: { at: 'north', kind: 'church', mat: 'stone', w: 17, d: 24, h: 9, tower: 7, high: 17, top: 'spire', sharp: 19, c: '#d0d4d8', roof: '#7d93ab', lead: '#a9b4bc' },
    futty: { at: 'shoreWest', kind: 'shed', w: 15, d: 9, roofMat: 'thatch', roof: '#ffffff', c: '#8a7a60' },
  },
  square: 'cross', jetty: true, flag: { ground: '#2f5f9a', cross: '#f4f0e4' }, ground: { tint: [0.95, 0.95, 0.96], paved: 0.6, grass: true },
  trees: { town: [[0, -60, -20, 0.7], [1, 61, -24, 0.7], [0, 60, -48, 0.8]], wild: [0, 1], n: 60, bushes: 110, bushColours: ['#4a5a2c', ['#d8b83c', '#8f9a4c', '#a59a50']] }, plain: '#83935a',
  ridges: [[-1.9, 1.9, 190, 22, 130, 7], [-1.2, 1.2, 360, 46, 170, 19], [2.3, 4.0, 560, 12, 110, 11, -3.4]], hills: ['#83935a', '#74865a', '#8a8f86'],
  water: { deep: [0.03, 0.12, 0.16], shallow: [0.13, 0.27, 0.28] }, labels: [['M O U T H   O F   T H E   D E E', 14, 82, 5.2], ['Market Cross', 0, 11, 3, '#6d4c2c']], map: { house: '#b4b2aa' },
  look: peopleOf({ coats: [0x5a6a7a, 0x4a5a4a, 0x6a5a4a, 0x7a7a74, 0x5a3a3a, 0x3a3a44], hairs: [0xc8683a, 0xd8903a, 0x7a5030, 0xb8b0a4], cloaks: 0.5, aprons: 0.4 }), at: { eck: [8, 0, 53.6] },
  barks: { any: ['It is a fresh day.', 'He bought a new hat. He had one.', 'Fit like?', 'My mother can knit a sail.', 'That haar will be in by four.', 'She is not mean. She is accurate.'], quay: ['The red fish! Fresh out of the Dee!', 'Mind the bar! It has moved again!', 'She is for Danzig, with stockings.', 'Eleven boats out. Eleven boats in. Good.'], square: ['It is the price.', 'Stockings! Two of them! Both legs!', 'Meal! Weighed twice!'], church: ['Two sermons today. I shall stand in the door.', 'That was Lowrie. You will hear again in a minute.'], night: ['Cover your fires! And count your peats!', 'Listen. That is the bar.', 'All is well, and all is paid.'] },
  extras(W, K, h) { for (const [x, z, t] of [[-55, 22, 0], [54, 22, 0]]) if (h.free(x, z, 1.5)) nets(W, x, z + 1.4, t); nets(W, 50, 55.8, 0.05, 4); nets(W, -34, 55.6, 0.03, 3); },
});
