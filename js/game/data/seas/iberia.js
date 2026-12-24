/**
 * The seas of France and Spain, from the mouth of the Seine to the Pillars of Hercules (CHARTS.iberia in ../../../core/geo.js).
 * Real places at their real positions. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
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

export const IBERIA = { chart: 'iberia', regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: [], relics: [], wildlife: [], landings: [], fishing: [], idle: ['"Is it far to England?" asks the fisherman. You say yes. "Good", he says, and then he thinks about it, and gives you a sardine.'] };
