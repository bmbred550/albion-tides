/**
 * Trade goods. base = usual London price in crowns. depth = units the market takes
 * before the price sags hard. from = regions whose merchants sell it.
 * english: true means it is bought in the London market and wanted by foreign ships.
 */
import { INDIES_REGIONS } from './indies.js';
import { LOW_IDS } from './holland.js';
import { PACKS, merged } from './packs.js';
const ISLES = Object.keys(INDIES_REGIONS);
export const GOODS = {
  coal: { name: 'Newcastle coal', cat: 'stores', base: 14, depth: 90, from: ['northsea', 'north'], icon: 'coal' },
  herring: { name: 'Herring', cat: 'fish', base: 12, depth: 80, from: ['estuary', 'northsea', 'zuider'], icon: 'fish' },
  stockfish: { name: 'Norse stockfish', cat: 'fish', base: 22, depth: 70, from: ['northsea', 'north'], icon: 'fish' },
  oysters: { name: 'Oysters', cat: 'fish', base: 18, depth: 40, from: ['estuary'], icon: 'shell' },
  salt: { name: 'Bay salt', cat: 'seasoning', base: 20, depth: 70, from: ['channel', 'dover'], icon: 'sack' },
  wool: { name: 'Irish wool', cat: 'fibre', base: 26, depth: 70, from: ['irish', 'bristol'], icon: 'wool' },
  hides: { name: 'Irish hides', cat: 'fibre', base: 30, depth: 60, from: ['irish', 'bristol'], icon: 'hide' },
  timber: { name: 'Baltic timber', cat: 'stores', base: 28, depth: 80, from: ['northsea', 'estuary', 'holland'], icon: 'timber' },
  tar: { name: 'Pitch and tar', cat: 'stores', base: 26, depth: 60, from: ['northsea', 'north'], icon: 'barrel' },
  hemp: { name: 'Riga hemp', cat: 'stores', base: 32, depth: 60, from: ['northsea', 'dover'], icon: 'rope' },
  tin: { name: 'Cornish tin', cat: 'metal', base: 50, depth: 50, from: ['west', 'channel'], icon: 'ingot' },
  copper: { name: 'Welsh copper', cat: 'metal', base: 56, depth: 45, from: ['bristol', 'irish'], icon: 'ingot' },
  aqua: { name: 'Aqua vitae', cat: 'drink', base: 58, depth: 40, from: ['irish', 'north'], icon: 'bottle' },
  wine: { name: 'Gascon wine', cat: 'drink', base: 62, depth: 50, from: ['channel', 'dover'], icon: 'barrel' },
  flemish: { name: 'Flemish cloth', cat: 'cloth', base: 68, depth: 45, from: ['estuary', 'dover', 'holland'], icon: 'cloth' },
  oil: { name: 'Olive oil', cat: 'seasoning', base: 74, depth: 35, from: ['channel', 'west'], icon: 'jar' },
  sugar: { name: 'Barbary sugar', cat: 'seasoning', base: 105, depth: 28, from: ['west', 'channel'], icon: 'sack', lvl: 3 },
  furs: { name: 'Muscovy furs', cat: 'fibre', base: 120, depth: 26, from: ['northsea', 'north'], icon: 'hide', lvl: 4 },
  lace: { name: 'Brabant lace', cat: 'cloth', base: 135, depth: 24, from: ['dover', 'estuary'], icon: 'cloth', lvl: 5 },
  amber: { name: 'Baltic amber', cat: 'jewel', base: 160, depth: 20, from: ['northsea'], icon: 'gem', lvl: 6 },
  pepper: { name: 'Pepper', cat: 'spice', base: 210, depth: 18, from: ['west', 'channel'], icon: 'sack', lvl: 8 },
  // from the Low Countries
  cheese: { name: 'Edam cheese', cat: 'food', base: 24, depth: 75, from: LOW_IDS, icon: 'sack' },
  linen: { name: 'Haarlem linen', cat: 'cloth', base: 78, depth: 42, from: LOW_IDS, icon: 'cloth' },
  charts: { name: 'Printed sea-charts', cat: 'paper', base: 140, depth: 24, from: LOW_IDS, icon: 'chart', lvl: 3 },
  // from the Caribbean, against the King of Spain's law
  cuero: { name: 'Cuban hides', cat: 'fibre', base: 52, depth: 60, from: ISLES, icon: 'hide' },
  isugar: { name: 'Island sugar', cat: 'seasoning', base: 115, depth: 32, from: ISLES, icon: 'sack' },
  tobacco: { name: 'Tobacco', cat: 'leaf', base: 190, depth: 22, from: ISLES, icon: 'sack' },
  beer: { name: 'London beer', cat: 'drink', base: 15, depth: 80, english: true, wants: ['estuary', 'dover', 'northsea', 'north', ...LOW_IDS], icon: 'barrel' },
  broadcloth: { name: 'English broadcloth', cat: 'cloth', base: 48, depth: 70, english: true, wants: ['northsea', 'dover', 'channel', 'west', ...LOW_IDS, ...ISLES], icon: 'cloth' },
  knives: { name: 'Sheffield knives', cat: 'metal', base: 36, depth: 60, english: true, wants: ['irish', 'bristol', 'north', 'estuary', ...ISLES], icon: 'knife' },
  pewter: { name: 'London pewter', cat: 'metal', base: 62, depth: 45, english: true, wants: ['channel', 'west', 'irish', 'northsea', ...LOW_IDS, ...ISLES], icon: 'cup' },
  books: { name: 'Printed books', cat: 'paper', base: 90, depth: 25, english: true, wants: ['west', 'bristol', 'dover', 'north', ...LOW_IDS], icon: 'book', lvl: 4 },
  ...merged('goods'),
};
/* Goods that are sold or wanted in the seas of the packs as well: trade: { from: { good: [regions] }, wants: { good: [regions] } }. */
for (const p of PACKS) for (const k of ['from', 'wants']) for (const [id, list] of Object.entries(p.trade?.[k] || {})) GOODS[id][k] = [...(GOODS[id][k] || []), ...list];
/** The kinds of goods, in the order in which the market shows them. The year, the news and the tastes of a country go by them (data/market.js). */
export const CATS = { food: 'Food', fish: 'Fish', seasoning: 'Seasonings', spice: 'Spices', drink: 'Beer, wine and spirits', leaf: 'Tea, tobacco and cacao', medicine: 'Medicines', scent: 'Perfumes and resins', dye: 'Dyes', fibre: 'Fibres and skins', cloth: 'Cloth', craft: 'Fine wares', paper: 'Books and paper', metal: 'Metals and metal wares', arms: 'Arms', silver: 'Gold and silver', jewel: 'Jewels and ivory', stores: 'Timber and ship stores' };
/** London news that moves a price for a while. months: when it can happen (0 is January), or always. */
export const MARKET_EVENTS = [
  { id: 'frost', months: [11, 0, 1], text: 'A hard frost: London burns coal by the cartload.', goods: { coal: 1.7, aqua: 1.2 } },
  { id: 'woolglut', months: [5, 6, 7], text: 'Wool glut: the staplers are up to their ears in fleece.', goods: { wool: 0.6, broadcloth: 0.8 } },
  { id: 'fleet', text: 'The Navy is fitting out. Every yard on the Thames wants stores.', goods: { timber: 1.5, tar: 1.6, hemp: 1.55 } },
  { id: 'lent', months: [1, 2], text: 'The fast days are being kept strictly, and fish is dear.', goods: { herring: 1.6, stockfish: 1.6, oysters: 1.35 } },
  { id: 'masque', text: 'The court is giving a masque. Mercers are fighting in the street, politely.', goods: { lace: 1.4, flemish: 1.35, furs: 1.25 } },
  { id: 'vintage', months: [8, 9, 10, 11], text: 'Bad harvest in Gascony. Vintners weep, then raise their prices.', goods: { wine: 1.5, aqua: 1.25 } },
  { id: 'bells', text: 'Three parishes are casting new bells and want tin and copper.', goods: { tin: 1.45, copper: 1.45 } },
  { id: 'sweet', text: 'Sugared plums are the fashion, and so is toothache.', goods: { sugar: 1.45, pepper: 1.15 } },
  { id: 'winefleet', months: [10, 11, 0], text: 'The wine fleet came in all at once. Cheapside is merry.', goods: { wine: 0.65 } },
  { id: 'cobblers', text: 'The Cordwainers have a contract for ten thousand boots.', goods: { hides: 1.6 } },
];
