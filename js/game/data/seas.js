/** Sea regions, first match wins. danger 1-4 sets pirate strength. rough 1-4: see `sea` in ships.js. haunts: open water where hunted pirates lie. */
import { toGeo, chartOf } from '../../core/geo.js';
import { INDIES_REGIONS, INDIES_FLAGS, indiesAt } from './indies.js';
import { LOW_REGIONS, LOW_FLAGS, lowAt } from './holland.js';
import { PACKS, merged, packOf } from './packs.js';
export const REGIONS = {
  estuary: { name: 'The Thames Estuary', danger: 1, rough: 1, at: [1.35, 51.6], haunts: [[1.35, 51.6], [1.75, 51.75], [1.7, 51.45]] },
  dover: { name: 'The Narrow Seas', danger: 1, rough: 1, at: [1.3, 50.85], haunts: [[1.3, 50.85], [0.6, 50.6], [1.75, 51.15]] },
  northsea: { name: 'The German Ocean', danger: 2, rough: 2, at: [1.9, 53.2], haunts: [[1.9, 53.2], [2.15, 52.5], [0.7, 54.0]] },
  channel: { name: 'The English Channel', danger: 2, rough: 2, at: [-1.4, 50.3], haunts: [[-1.4, 50.3], [-0.5, 50.45], [-2.9, 50.35]] },
  west: { name: 'The Western Approaches', danger: 3, rough: 3, at: [-4.8, 49.8], haunts: [[-4.8, 49.8], [-4.3, 49.95], [-5.9, 49.75]] },
  bristol: { name: 'The Severn Sea', danger: 3, rough: 3, at: [-4.6, 51.35], haunts: [[-4.6, 51.35], [-5.3, 51.0], [-5.6, 51.4]] },
  irish: { name: 'The Irish Sea', danger: 3, rough: 4, at: [-4.9, 53.6], haunts: [[-4.9, 53.6], [-5.2, 52.6], [-5.3, 54.1]] },
  north: { name: 'The Northern Seas', danger: 4, rough: 4, at: [-1.0, 55.4], haunts: [[-1.0, 55.4], [-0.6, 55.0], [-1.5, 55.95]] },
  seine: { name: 'The Seine', danger: 1, rough: 1, at: [0.3, 49.47], haunts: [[-0.2, 49.6], [-0.5, 49.75], [0.0, 49.8]] },
  ...LOW_REGIONS,
};
for (const [id, r] of Object.entries(INDIES_REGIONS)) REGIONS[id] = { ...r, chart: 'indies' };
for (const p of PACKS) for (const [id, r] of Object.entries(p.regions)) REGIONS[id] = { ...r, chart: p.chart };
/** True for the seas round England: work, rumours and trade runs are only offered there. */
export const isHome = (region) => !REGIONS[region]?.chart;
/** The river of Paris, from Honfleur upwards. */
const seineAt = (lon, lat) => lon > 0.22 && lon < 3 && lat < 49.62 && !(lat > 49.5 && lon < 0.35);
export function regionAt(x, z) {
  const { lon, lat } = toGeo(x, z), chart = chartOf(lon, lat).id; if (chart === 'indies') return indiesAt(lon, lat); const pack = packOf(chart); if (pack) return pack.regionAt(lon, lat);
  if (seineAt(lon, lat)) return 'seine'; const low = lowAt(lon, lat); if (low) return low;
  if (lon > -4.2 && lat > 55.6) return 'north'; // the Firth of Forth
  if (lon > -3) {
    if (lat > 54.9) return 'north';
    if (lat > 52.1) return 'northsea';
    if (lat > 51.3) return 'estuary';
    return lon > 0.1 ? 'dover' : 'channel';
  }
  if (lon > -4 && lat > 50.1 && lat < 50.95) return 'channel'; // Lyme Bay
  if (lat < 50.5 || (lat < 50.9 && lon < -5.3)) return lon > -3.6 && lat > 50.1 ? 'channel' : 'west';
  if (lat < 52) return 'bristol';
  return 'irish';
}
/** Nations of merchantmen. flag keys: england, flanders, france, denmark, hansa, ireland, scotland, portugal, black. */
export const MERCHANT_FLAGS = {
  estuary: ['flanders', 'england', 'hansa'], dover: ['flanders', 'france', 'england'], northsea: ['hansa', 'denmark', 'flanders', 'england'],
  channel: ['france', 'england', 'portugal'], west: ['england', 'portugal', 'france'], bristol: ['england', 'ireland'],
  irish: ['ireland', 'england', 'scotland'], north: ['denmark', 'scotland', 'hansa'], seine: ['france', 'france', 'flanders'], ...LOW_FLAGS, ...INDIES_FLAGS, ...merged('flags'),
};
export const SHIP_NAMES = {
  england: ['Honest Endeavour', 'Rose of Ipswich', 'Good Hope', 'Mary Fortune', 'Jonas', 'Primrose', 'Lucky Tom', 'Grace of Hull', 'Patient Widow'],
  flanders: ['Witte Zwaan', 'Sint Joris', 'De Hoop', 'Gulden Haring', 'Twee Gebroeders'],
  france: ['Belle Margot', 'Saint-Malo', 'La Colombe', 'Petit Jean', 'Bonne Aventure'],
  denmark: ['Havfruen', 'Den Røde Løve', 'Fortuna', 'Sankt Olav'],
  hansa: ['Adler von Lübeck', 'Drei Kronen', 'Seehund', 'Morgenstern'],
  ireland: ['Brigid', 'Silver Salmon', 'Star of Galway', 'Colmcille'],
  scotland: ['Thistle', 'Bonny Jean', 'Lion of Leith', 'Yellow Carvel'],
  portugal: ['São Tomé', 'Boa Viagem', 'Estrela do Mar'],
  spain: ['Nuestra Señora de la Merced', 'San Juan Bautista', 'La Golondrina', 'Santa Lucía', 'El Buen Suceso'],
};
for (const p of PACKS) for (const [flag, list] of Object.entries(p.shipNames || {})) SHIP_NAMES[flag] = [...(SHIP_NAMES[flag] || []), ...list];
export const FISHER_NAMES = ['Three Cousins', 'Peggy', 'Bold Cockle', 'Sprat', 'Merry Widow', 'Two Oars', 'Halibut', 'Cold Comfort'];
export const NAVY_NAMES = ['Swiftsure Boy', 'Advice', 'Tremontane', 'Charles Pinnace', 'Moon', 'Achates'];
export const PIRATE_NAMES = ['Ragged Staff', 'Widow\'s Portion', 'Cutpurse', 'Black Pudding', 'Sour Cream', 'Crooked Sixpence', 'Third Offence', 'Damp Vengeance', 'Cousin Bess', 'Pointed Remark'];
/** Pirate strength by tier. crew matters for boarding. */
export const PIRATE_TIERS = [null,
  { hull: 62, guns: 4, gunDamage: 5, gunRange: 30, speed: 9.4, turn: 0.45, crew: 9, gold: 42, cls: 'balinger' },
  { hull: 118, guns: 6, gunDamage: 7, gunRange: 32, speed: 10.8, turn: 0.5, crew: 16, gold: 200, cls: 'pinnace' },
  { hull: 235, guns: 10, gunDamage: 8, gunRange: 35, speed: 11.6, turn: 0.5, crew: 30, gold: 420, cls: 'barque' },
  { hull: 460, guns: 16, gunDamage: 9, gunRange: 38, speed: 12.2, turn: 0.48, crew: 52, gold: 680, cls: 'race' },
  { hull: 560, guns: 20, gunDamage: 9.5, gunRange: 40, speed: 12.6, turn: 0.5, crew: 64, gold: 1200, cls: 'race' },
];
/** Named villains used by the Admiralty and the story. */
export const VILLAINS = {
  pike: { name: 'Gap-Tooth Pike', ship: 'Second Helping', tier: 1, region: 'estuary', at: [1.55, 51.72], story: true, hull: 70, gold: 140, brag: 'Heave to! I want your purse, your hat, and whatever that smell is!' },
  magpie: { name: 'Isolde Vane, the Magpie', ship: 'Gilded Lie', tier: 3, region: 'channel', at: [-1.95, 50.42], story: true, hull: 230, gold: 900, brag: 'Barnaby\'s kin! How sweet. He cries out for you every night, chiefly about seasoning.' },
  crabbe: { name: 'Lazarus Crabbe', ship: 'Unpaid Bill', tier: 1, region: 'dover', at: [1.15, 50.8], brag: 'Nothing personal, Captain. Well. A little personal.' },
  tansy: { name: 'Sweet Tansy Rook', ship: 'Hungry Gull', tier: 2, region: 'northsea', at: [2.0, 52.9], brag: 'I ask nicely once!' },
  duval: { name: 'Hercule Duval', ship: 'Le Coq Noir', tier: 2, region: 'channel', at: [-0.9, 50.35], brag: 'Your sails are ugly and I shall take them!' },
  morgan: { name: 'Dai Two-Bells', ship: 'Red Kite', tier: 3, region: 'bristol', at: [-4.9, 51.4], brag: 'There\'s lovely cargo you have. Had.' },
  wolf: { name: 'The Wolf of Man', ship: 'Grey Moddey', tier: 3, region: 'irish', at: [-5.0, 53.7], brag: 'No toll, no passage.' },
  sorley: { name: 'Black Sorley', ship: 'Hangman\'s Holiday', tier: 4, region: 'north', at: [-0.7, 55.3], brag: 'Say your prayers, and say them quick. I\'ve supper waiting.' },
  ...merged('villains'),
};
