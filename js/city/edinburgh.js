/** Edinburgh and Leith on foot, 1588: grey stone, crow-stepped gables, stairs on the outside, the kirk with its crown, and the castle on its rock behind it all. */
import { makeTown, peopleOf } from './plan.js';
import { mul } from '../gfx/batch.js';
import { EDINBURGH as T } from '../game/data/towns/edinburgh.js';
const STONE = ['#e8dcc4', '#dccdb0', '#cfc4b0', '#e4d2b4', '#c8bfb0'], SLATE = ['#7d93ab', '#8a99a8', '#6f879e', '#c09a88'];
/** The castle rock, seen over the roofs. In the batch of the town, far behind the last street. */
function castleRock(W) {
  const { b, r } = W; b.at(-62, 0, -128, 0.1, () => {
    for (const [x, y, z, s, h] of [[0, 8, 0, 34, 26], [-20, 4, 6, 24, 20], [22, 3, 4, 24, 17], [4, 2, 18, 26, 14]]) b.blob('stone', x, y, z, s, h, s * 0.8, '#4d4a44', '#a49a88', r, 0.34, 11, 7);
    const wall = (x, y, z, w, h, d, c = '#d4c8b4') => { b.box('stone', x, y, z, w, h, d, c, { skip: 'd', grad: 0.8 }); for (let i = 0; i < w / 2.4; i++) b.box('stone', x - w / 2 + 1 + i * 2.4, y + h, z + d / 2 - 0.4, 1.2, 1, 0.8, c, { skip: 'd' }); };
    wall(-2, 28, 6, 46, 7, 20); wall(-14, 34, 2, 15, 11, 12, '#e0d4c0'); wall(8, 34, 0, 20, 8, 11, '#c8bca8'); b.lathe('stone', 21, 24, 12, [[7, 0], [6.4, 15], [7, 15.4], [7, 17]], 14, '#cfc3b0'); for (const [x, y, w, d] of [[8, 42, 20, 11], [-14, 45, 15, 12]]) { b.quad('roof', [x - w / 2, y, d / 2], [x + w / 2, y, d / 2], [x + w / 2, y + 5, 0], [x - w / 2, y + 5, 0], SLATE[0]); b.quad('roof', [x + w / 2, y, -d / 2], [x - w / 2, y, -d / 2], [x - w / 2, y + 5, 0], [x + w / 2, y + 5, 0], mul(SLATE[0], 0.8)); for (const s of [-1, 1]) b.tri('stone', [x + s * w / 2, y, s * d / 2], [x + s * w / 2, y, -s * d / 2], [x + s * w / 2, y + 5, 0], '#c8bca8'); }
    for (let i = 0; i < 9; i++) b.quad('winLit', [-18 + i * 4.4, 36 + (i % 2) * 3, 8.1 + (i > 2 ? -2.5 : 0)], [-17 + i * 4.4, 36 + (i % 2) * 3, 8.1 + (i > 2 ? -2.5 : 0)], [-17 + i * 4.4, 38 + (i % 2) * 3, 8.1 + (i > 2 ? -2.5 : 0)], [-18 + i * 4.4, 38 + (i % 2) * 3, 8.1 + (i > 2 ? -2.5 : 0)], '#fff', '#fff', [0, 0, 1, 1]);
  });
}
export const PLAN = makeTown({
  id: 'edinburgh', name: 'Edinburgh', seed: 1583, houses: T.houses, people: T.folk,
  signs: { shore: ['The Shore', '#1f4f6b', 'harbour'], booths: ['Luckenbooths', '#8a3b26', 'market'], howff: ['Drowned Herring', '#6a4a1f', 'tavern'], giles: ['St Giles\'', '#5b5344', 'church'], yard: ['Newhaven', '#4a5a36', 'shipyard'], college: ['The College', '#23405a', 'library'] },
  style: { mat: 'stone', walls: STONE, roofs: SLATE, frame: '#d8ccb4', gable: 'steps', face: 'gable', floors: [2, 4], stairs: 0.4, shop: 0.2, trim: '#e6d8bc', width: 5.8, h1: 2.6, pitch: 0.7, doors: ['#4a5a46', '#6a3a2c', '#33475a', '#5a4a34'] },
  sites: {
    shore: { at: 'quayWest', w: 11, d: 8, floors: 2, face: 'side', more: (W, K, h) => { K.barrel(W, 4.4, 5); K.crate(W, -4.4, 5, 0.8, 0, 0.3); h.flagOn(4.6, 6, 0, 5); } },
    howff: { at: 'quayEast', w: 13, d: 9, floors: 3, face: 'side', more: (W, K) => { for (const x of [-4.4, 4.6]) W.b.at(x, 0, 6.6, 0, () => K.bench(W, 0, 0, true)); K.barrel(W, 2.4, 5.4); } },
    booths: { at: [27.5, -7, -Math.PI / 2], kind: 'hall', w: 20, d: 9, floors: 3, arcade: true, h1: 2.9, rh: 3, c: '#e4d2b4' },
    college: { at: 'squareWest', kind: 'hall', w: 17, d: 11, floors: 2, turret: true, c: '#dccdb0' },
    giles: { at: 'north', kind: 'church', w: 17, d: 24, h: 9, tower: 8, high: 19, top: 'crown', c: '#d2c4ac', roof: '#a4aab0' },
    yard: { at: 'shoreWest', kind: 'shed', w: 15, d: 9 },
  },
  square: 'cross', jetty: true, flag: { ground: '#2f5f9a', cross: '#f4f0e4' }, cannons: 3, ground: { tint: [0.92, 0.94, 0.98], paved: 0.85, grass: true, lawns: [[-60, -60, -46, -52]] },
  trees: { town: [[0, -60, -20, 0.8], [1, 62, -18, 0.8], [0, 60, -48, 0.9], [0, -13, 13, 0.6]], wild: [0, 1], n: 90, bushes: 90, bushColours: ['#3a4a2a', ['#7f8f4c', '#97994f', '#8a7a58']] }, plain: '#758a52',
  ridges: [[0.35, 1.6, 150, 60, 130, 7], [-1.8, -0.7, 260, 34, 150, 19], [-0.6, 0.5, 380, 46, 160, 4], [2.2, 4.1, 520, 40, 120, 11, -3.4]], hills: ['#76864c', '#66784a', '#7a8278'],
  water: { deep: [0.03, 0.11, 0.16], shallow: [0.10, 0.24, 0.27] }, labels: [['T H E   F I R T H   O F   F O R T H', 14, 82, 5.2], ['Market Cross', 0, 11, 3, '#6d4c2c']], map: { house: '#a8a294' },
  look: peopleOf({ coats: [0x5a6a4a, 0x4a5a6a, 0x7a4a34, 0x6a5a44, 0x3a3a44, 0x8a6a3a, 0x54685a], hairs: [0xc8683a, 0x7a5030, 0x4a3020, 0xb88a50], cloaks: 0.45 }), at: { jennet: [8, 0, 53.4] },
  barks: { any: ['It is not raining. This is only the air.', 'Mind your head! Water coming down!', 'He says he is a cousin of the King. We are all cousins of the King.', 'That is my close. I was born up there, on the ninth stair.', 'Aye.', 'He went to England. He came back quieter.'], quay: ['Oysters! Caller oysters!', 'Coal from Fife! Black as your sins!', 'She is English. Be polite, and count the ropes.', 'The bar is bad today. It was bad yesterday, too.'], square: ['Bannocks! Hot! They will not stay hot!', 'Feel the weight of that wool!', 'Seven booths, and not one honest elbow.'], church: ['Two hours and ten minutes. I timed him with a pie.', 'The crown is stone. The rest of us have to manage with hats.'], night: ['Lights! Hang out your lights!', 'Somebody is piping. Somebody should stop him.', 'Listen. The gun on the rock.'] },
  extras: (W) => castleRock(W),
});
