/**
 * The markets of the world: one form for all of them. js/game/market.js does the sums, js/ui/market.js draws the sheet.
 * The market of a town of data/towns stands in its own file (town.market); London, Amsterdam and Santiago, whose houses are in code, stand here.
 *   sells: { good: how much, 0..1 of its depth }, guests: [goods that are sometimes there], wants: [goods that are dear here]
 *   cheap: what its own goods cost beside the London price, dear: what is paid for the wanted ones, plain: for all the rest (else NEAR and FAR below)
 *   greet, flag. Only London has: mark (every good has its London price), back, rise, heal, restock, size, own (its list of news)
 */
import { TOWNS } from './towns/index.js';
import { HOUSES as LOW, townById } from './amsterdam.js';
import { HOUSES as WEST, neighbourById } from './santiago.js';
import { hostOf } from './people.js';

const NORM = {
  cheap: 0.56, dear: 1.5,
  back: 0.6,         // what a market gives for a good of its own, beside what it asks for it
  rise: 0.3,         // how fast a price climbs while you buy, beside how fast it sags while you sell
  heal: 0.025,       // share of a glut that is gone after a day
  restock: 45,       // days until the store is full again
  size: 0.75,        // how much a market takes before its prices sag, beside London
};
/** What is paid for goods that nobody has asked for: from this part of the world, and from another. */
export const NEAR = 0.62, FAR = 0.85;
/** A wanted good that is not English pays this much of `dear`. */
export const FOREIGN = 0.72;

const own = [
  { ...NORM, id: 'london', house: 'market', name: 'Leadenhall Market', keeper: hostOf.market, flag: 'england', mark: 1, cheap: 1.05, back: 0.57, rise: 1, heal: 0.12, restock: 20, size: 1, own: true,
    sells: { beer: 1, broadcloth: 1, knives: 1, pewter: 1, books: 1 }, guests: [], wants: [], greet: 'Look at the board, love, then look at your hold.' },
  { ...NORM, id: 'amsterdam', house: 'waag', name: LOW.waag.name, keeper: townById.dirk, flag: 'flanders', speech: 'flemish', cheap: 0.54, sells: { cheese: 0.6, linen: 0.5, charts: 0.4 }, guests: ['stockfish', 'hemp', 'timber', 'furs', 'amber', 'pepper'],
    wants: ['broadcloth', 'beer', 'pewter', 'books', 'wool', 'tin'], greet: 'Everything is weighed here, Captain. You may watch. You may not touch the scales.' },
  { ...NORM, id: 'santiago', house: 'mercado', name: WEST.mercado.name, keeper: neighbourById.lope, flag: 'spain', speech: 'spanish', cheap: 0.44, dear: 1.7, restock: 12, sells: { cuero: 0.6, isugar: 0.5, tobacco: 0.4 }, guests: [],
    wants: ['broadcloth', 'knives', 'pewter', 'linen', 'wine', 'oil'], greet: 'It smells, Captain. That is how you know that it is money.' },
];
const town = (t) => { const [house, h] = Object.entries(t.houses).find(([, x]) => x.kind === 'market'), M = Object.fromEntries(Object.entries(t.market).filter(([, v]) => v !== undefined)); return { ...NORM, id: t.id, house, name: h.name, keeper: t.folk.find((p) => p.building === house) || null, speech: t.speech, ...M, guests: (M.guests || []).filter((g) => !M.wants.includes(g) && !M.sells[g]) }; };
/** By the id of the harbour. A market that is not open to everybody one day (a black market) can have an id of its own, with `port`. */
export const MARKETS = Object.fromEntries([...own, ...TOWNS.filter((t) => t.market).map(town)].map((m) => [m.id, { port: m.id, ...m }]));

/** What a country thinks of the goods that it has not asked for, by kind. */
const ISLAM = { drink: 0.45, scent: 1.15, leaf: 1.1, cloth: 1.1 }, EAST = { silver: 1.2, scent: 1.15, medicine: 1.2, paper: 1.1, leaf: 0.9 }, ISLES = { metal: 1.2, arms: 1.15, silver: 0.45, spice: 0.7, paper: 0.5 }, NORTH = { spice: 1.15, seasoning: 1.15, drink: 1.1 }, COLONY = { cloth: 1.15, arms: 1.15, paper: 1.1, drink: 1.1 };
export const TASTES = {
  england: {}, scotland: NORTH, denmark: NORTH, sweden: NORTH, hansa: NORTH, flanders: { paper: 1.15, craft: 1.15 }, france: { cloth: 1.15, scent: 1.15 }, venice: { craft: 1.1, dye: 1.15 }, tuscany: { paper: 1.15, dye: 1.15 }, ragusa: { metal: 1.1 }, portugal: COLONY, spain: COLONY,
  turkey: ISLAM, algiers: { ...ISLAM, arms: 1.2, stores: 1.2 }, crimea: ISLAM, zanj: ISLAM, malabar: { silver: 1.2, metal: 1.1 }, siam: EAST, malay: EAST, jawa: ISLAM, junk: EAST, ryukyu: EAST, japan: EAST, korea: EAST, proa: ISLES, vaka: ISLES, lakatoi: ISLES,
};

/**
 * The year in the market: a number for each month from January, for the northern half of the world. South of the line it runs six months later.
 * Between the tropics there is no winter, but there are rains, and the months before the new rice.
 */
export const YEAR = {
  north: {
    food: [1.2, 1.25, 1.3, 1.2, 1.12, 1.05, 0.95, 0.85, 0.8, 0.85, 0.95, 1.1],
    fish: [1.05, 1.2, 1.25, 1.05, 0.95, 0.9, 0.88, 0.85, 0.9, 1, 1, 1.1],
    drink: [1.1, 1.05, 1, 1, 1.02, 1.08, 1.1, 1.08, 0.95, 0.86, 0.88, 1.12],
    fibre: [1.18, 1.12, 1.02, 0.95, 0.88, 0.85, 0.88, 0.95, 1.05, 1.12, 1.18, 1.2],
    cloth: [1.05, 1, 0.96, 0.95, 0.96, 0.95, 0.96, 1, 1.06, 1.1, 1.1, 1.08],
    stores: [0.92, 0.98, 1.1, 1.14, 1.12, 1.06, 1.02, 1, 0.96, 0.92, 0.9, 0.9],
    medicine: [1.18, 1.2, 1.12, 1, 0.94, 0.9, 0.95, 1.05, 1.05, 1, 1.05, 1.12],
    seasoning: [0.95, 0.95, 0.96, 1, 1, 0.98, 1, 1.05, 1.12, 1.16, 1.14, 1.05],
  },
  tropic: {
    food: [0.86, 0.88, 0.95, 1.02, 1.08, 1.16, 1.24, 1.26, 1.16, 1.02, 0.9, 0.84],
    fish: [0.92, 0.92, 0.95, 1, 1.06, 1.14, 1.16, 1.14, 1.06, 1, 0.95, 0.92],
    medicine: [0.92, 0.92, 0.95, 1, 1.08, 1.16, 1.2, 1.18, 1.1, 1.02, 0.96, 0.92],
    stores: [1.06, 1.1, 1.12, 1.08, 0.98, 0.92, 0.9, 0.92, 0.96, 1.02, 1.06, 1.06],
    cloth: [1.08, 1.04, 1, 0.98, 0.95, 0.94, 0.94, 0.96, 1, 1.04, 1.08, 1.1],
  },
  /** The carracks from India come home to Europe in late summer. */
  europe: { spice: [1.06, 1.08, 1.1, 1.12, 1.12, 1.08, 1, 0.9, 0.86, 0.88, 0.94, 1], scent: [1.04, 1.05, 1.06, 1.08, 1.08, 1.04, 1, 0.92, 0.9, 0.92, 0.96, 1.04] },
  /** Goods that do not keep the year of their kind. */
  goods: { coal: [1.35, 1.3, 1.15, 1, 0.85, 0.78, 0.76, 0.8, 0.92, 1.08, 1.2, 1.32], trainoil: [1.2, 1.15, 1.05, 0.95, 0.88, 0.84, 0.84, 0.9, 1, 1.1, 1.18, 1.22] },
};
/** What people say about it, and not why. */
export const YEAR_WORDS = {
  food: ['"The barns are empty and the new crop is still green", they say here. "Everybody is counting loaves."', '"There is so much to eat that people have begun to be rude about it."'],
  fish: ['"Fish! Everybody wants fish, and the fish have heard of it."', '"The boats come in full every day. The cats have grown particular."'],
  drink: ['"The old barrels are nearly dry, and the new ones have not been opened."', '"The new barrels are in. One hears it in the evenings."'],
  fibre: ['"Everybody has remembered that he owns no warm coat."', '"It is warm, and nobody will look at a hide."'],
  stores: ['"Every ship in the harbour is being made ready, and all on the same day."', '"The ships are laid up. The rope makers play cards."'],
  medicine: ['"Half the town is coughing at the other half."', '"Nobody is ill. The apothecary is beside himself."'],
  seasoning: ['"It is the time for putting things in barrels, and that takes salt."', '"Nobody is salting anything this month."'],
  spice: ['"No ship from the East for months. The cook hides the pepper."', '"The big ships are home from the East. The whole quay sneezes."'],
};

/** Something has happened, and it moves prices for a while. months: when it can happen; any: also where there are no guilds and no bakers. */
export const TOWN_NEWS = [
  { id: 'failed', text: 'The harvest is poor this year. People look at bread as if it had insulted them.', cats: { food: 1.55, drink: 1.15 }, any: true },
  { id: 'plenty', text: 'So much has grown this year that they are propping up the trees.', cats: { food: 0.66, seasoning: 0.85 }, any: true },
  { id: 'fever', text: 'A fever is going from house to house, and does not knock.', cats: { medicine: 1.6, scent: 1.25 }, any: true },
  { id: 'wedding', text: 'Two great families are marrying, and neither wants to be the one with the smaller hat.', cats: { cloth: 1.35, jewel: 1.35, craft: 1.2 }, any: true },
  { id: 'boats', text: 'Everybody is building boats. Nobody will say what for.', cats: { stores: 1.5, metal: 1.2 }, any: true },
  { id: 'feast', text: 'There is a feast of nine days. This is the fourth, and people are tiring.', cats: { drink: 1.45, leaf: 1.25, fish: 1.2 }, any: true },
  { id: 'muster', text: 'Men are being counted in the square, and given things with points.', cats: { arms: 1.6, metal: 1.35, food: 1.15 } },
  { id: 'colour', text: 'One colour is the fashion, and there is not enough of it.', cats: { dye: 1.55, cloth: 1.15 } },
  { id: 'mint', text: 'The mint is striking new coin, and cannot find anything to strike it from.', cats: { silver: 1.35 } },
  { id: 'sneeze', text: 'Three spice ships came in on one tide. The whole street smells of dinner.', cats: { spice: 0.66, scent: 0.85 } },
  { id: 'schools', text: 'Two schools have opened in the same street, and hate one another.', cats: { paper: 1.5 } },
  { id: 'fire', text: 'A warehouse burned down in the night, and with it all the winter coats.', cats: { fibre: 1.45, cloth: 1.25 } },
  { id: 'glut', text: 'A whole convoy has been unloaded, and everybody has bought the same thing.', cats: { cloth: 0.72, craft: 0.8 } },
];
/** Small places, where only the news marked `any` happens. */
export const SMALL = ['kalinago', 'croatoan', 'tadoussac', 'hoerikwa', 'humatak', 'kealakekua', 'matavai', 'mua', 'uawa', 'hanuabada', 'stjohns'];
