/**
 * The seas of France and Spain, from the mouth of the Seine to the Pillars of Hercules (CHARTS.iberia in ../../../core/geo.js).
 * Real places at their real positions. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
import * as F from './iberia-finds.js';

const REGIONS = {
  seine: { name: 'The Seine', danger: 1, rough: 1, at: [-0.2, 49.55], haunts: [[-0.2, 49.55], [-0.45, 49.6], [-0.35, 49.47]] },
  brittany: { name: 'The Sea of Brittany', danger: 2, rough: 3, at: [-4.9, 47.3], haunts: [[-4.9, 47.3], [-6.2, 48.2], [-3.6, 46.9]] },
  biscay: { name: 'The Bay of Biscay', danger: 3, rough: 3, at: [-4.4, 45.2], haunts: [[-4.4, 45.2], [-2.6, 44.2], [-6.6, 44.6]] },
  finisterre: { name: 'The Coast of Death', danger: 3, rough: 3, at: [-9.8, 43.2], haunts: [[-9.8, 43.2], [-9.5, 42.3], [-8.9, 43.8]] },
  portugal: { name: 'The Sea of Portugal', danger: 3, rough: 2, at: [-9.9, 39.9], haunts: [[-9.9, 39.9], [-9.7, 38.2], [-9.4, 41.2]] },
  algarve: { name: 'The Gulf of Cadiz', danger: 3, rough: 2, at: [-7.6, 36.6], haunts: [[-7.6, 36.6], [-8.6, 36.7], [-6.9, 36.2]] },
};
const regionAt = (lon, lat) => {
  if (lon > -0.7 && lat > 48.1) return 'seine';
  if (lat > 46.6) return 'brittany';
  if (lat > 43.2 && lon > -8) return 'biscay';
  if (lat > 41.8) return 'finisterre';
  return lat > 37.05 && !(lon > -8.7 && lat < 38) ? 'portugal' : 'algarve';
};
const guards = (flag, ...names) => ({ flag, names });
const FLAGS = { seine: ['france', 'france', 'flanders'], brittany: ['france', 'england', 'flanders', 'scotland'], biscay: ['spain', 'france', 'spain', 'flanders'], finisterre: ['spain', 'portugal', 'hansa'], portugal: ['portugal', 'hansa', 'spain', 'portugal'], algarve: ['spain', 'portugal', 'genoa', 'flanders'] };
const SHIP_NAMES = { portugal: ['Flor de la Mar', 'Santa Catarina', 'Senhora da Boa Hora', 'O Bacalhau', 'Três Irmãs'], spain: ['La Tortuga', 'San Telmo', 'La Buena Siesta', 'Santiago el Menor'], france: ['La Marguerite', 'Le Petit Homard', 'La Belle Rouennaise', 'Notre-Dame des Flots'] };
const FISHERS = { ...guards('portugal', 'Sardinha', 'Dois Primos', 'Maria Papoila', 'A Teimosa'), seine: guards('france', 'La Crevette', 'Les Trois Oncles'), brittany: guards('france', 'La Bigorne', 'Ar Vag', 'Les Deux Yann'), biscay: guards('spain', 'La Anchoa', 'Txo', 'Los Cinco'), finisterre: guards('spain', 'A Percebe', 'O Polbo'), algarve: guards('spain', 'El Atún', 'La Gaditana') };
const NAVY = { ...guards('spain', 'San Mateo', 'La Paciencia', 'Santa Ana la Vieja'), seine: guards('france', 'Le Fier', 'La Hallebarde'), brittany: guards('france', 'Le Coq', 'La Duchesse Anne') };
const SHEET = { roses: [[-7.2, 45.6], [-10.4, 38.0]], lands: [['BRITTANY', -2.6, 48.15], ['GASCONY', -0.3, 44.2], ['GALICIA', -7.7, 42.7], ['CASTILE', -4.6, 41.2], ['PORTUGAL', -8.0, 40.0], ['ANDALUSIA', -5.4, 37.8], ['FEZ', -5.2, 34.7]] };

/** Common goods that are sold here as well, and English goods that are wanted here. */
const ALSO = { wine: ['biscay', 'portugal', 'algarve'], salt: ['brittany', 'portugal', 'algarve'], pepper: ['portugal'], oil: ['algarve'], linen: ['brittany', 'seine'] };
const WANTS = { stockfish: ['portugal', 'biscay', 'algarve', 'finisterre'], broadcloth: ['algarve', 'portugal', 'biscay'], tin: ['seine', 'portugal', 'algarve'], herring: ['seine', 'biscay'], wool: ['seine', 'brittany'], pewter: ['algarve', 'finisterre'] };
const ASHORE = {
  forage: { win: 'Chestnuts, wild fennel, and a bucket of goose barnacles, which look like the feet of a small dragon. The cook boils them for as long as it takes to say one Our Father. After that nobody speaks until they are gone.', lose: 'You come back with acorns. A pig has followed you, and wants them back.' },
  dig: { none: ['You find an oyster shell, and under it a great many more oyster shells. Somebody had a very good time here, and it was before Caesar.', 'A pilgrim\'s shoe. It has walked as far as it could.'],
    find: ['A little pot of coins with a tunny fish on them. The people of Cadiz put what mattered most on their money. {g} crowns.', 'A leather purse from the year of some shipwreck, and in it silver from Mexico that has never been spent. {g} crowns.'] },
  locals: { hint: 'A small boat with brown sails, and no lantern', goods: ['wine', 'salt', 'cork', 'sherry'], title: 'Cousins', text: 'The boat has four people in it, and they are all called Yann, or possibly João. "There is a war", says the first. "But it is not on this beach." They have {good}: {n} at {price} crowns each.',
    deal: 'You shake hands with all four of them, and then with the first one again. {n} of {good}.', caught: 'It is the coast guard, on a very small donkey. He has been waiting for this for eleven years.', fee: 'He writes it all down, with the date, and asks you to sign as a witness.' },
};
const IDLE = ['"Is it far to England?" asks the fisherman. You say yes. "Good", he says, and then he thinks about it, and gives you a sardine.', '"The Bay of Biscay has a good side", says the bosun. "It is the outside."', '"On this coast one can hear three languages before breakfast, and in all of them they say that the bread is better at home."'];

export const IBERIA = {
  chart: 'iberia', looks: { iberia: { icon: 'castle', ask: 'How do you look at it?', look: { label: 'Go round to the side that faces the sea', hint: 'They put the truth where only sailors see it', skill: 'eyes', past: 'fisher', mate: 'griet' }, folk: { label: 'Share your bread with whoever is sitting there', hint: 'Somebody always is', skill: 'tongue', past: 'player', mate: 'kit' } } },
  lookSays: { win: { iberia: 'You find a mark in the stone, low down, where the spray has been at it: the sign of the mason, and beside it a small ship. He had been waiting for somebody as well.' }, lose: { iberia: ['A pilgrim tells you the whole story of his feet.', 'You look very closely. It is lichen.'] } },
  categories: { iberia: { name: 'The Western Edge', icon: 'castle', text: 'From the Seine to the Strait, along the side where the land gives up. Barnaby wrote: "They will tell you that we are at war. Take off your hat, praise the soup, and see how long it lasts."' } },
  regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: F.SIGHTS, relics: F.RELICS, wildlife: F.WILDLIFE, landings: F.LANDINGS, fishing: F.FISHING,
  names: F.NAMES, stars: F.STARS, leads: F.LEADS, sets: F.SETS, told: F.TOLD, idle: IDLE, goods: F.GOODS, trade: { from: ALSO, wants: WANTS }, ashore: ASHORE, seeks: F.SEEKS, gifts: F.GIFTS, rowen: F.ROWEN,
};
