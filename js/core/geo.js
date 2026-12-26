/**
 * Geography <-> world units. Round England one unit is about 100 metres: see WORLDS.
 * +x is east, +z is SOUTH, y is up, sea level is y = 0.
 */
export const BOUNDS = { west: -7.2, east: 6.15, south: 49.2, north: 56.2 };
/** Where a ship appears when it leaves London, and the radius in which it can dock there. */
export const LONDON = { id: 'london', short: 'London', lon: 0.05, lat: 51.5, name: 'London', dockRadius: 26 };
/** The harbour on the IJ, behind its two rows of piles: the second harbour of the home chart. */
export const AMSTERDAM = { id: 'amsterdam', lon: 4.905, lat: 52.396, name: 'Amsterdam', short: 'Amsterdam', dockRadius: 28 };
/** The bay of Santiago de Cuba, the harbour of the Caribbean chart. */
export const SANTIAGO = { id: 'santiago', lon: -75.855, lat: 20.055, name: 'Santiago de Cuba', short: 'Santiago', dockRadius: 30 };
/**
 * Every other harbour, one line each: { id, name, short, lon, lat, dockRadius, heading (of a ship that casts off, radians), refuge }.
 * The waters follow from the place. refuge: on the chart of England, the seas (seas.js) from which a tow or a pilot makes for this
 * town and not for London. On the other charts it is always the nearest harbour. How to add a town: docs/ADDING_CONTENT.md.
 */
export const HARBOURS = [
  { id: 'edinburgh', name: 'Leith, the port of Edinburgh', town: 'Edinburgh', short: 'Edinburgh', lon: -3.165, lat: 55.995, dockRadius: 28, heading: 0.6, refuge: ['north'] },
  { id: 'aberdeen', name: 'Aberdeen', short: 'Aberdeen', lon: -2.045, lat: 57.14, dockRadius: 26, heading: 1.571 },
  { id: 'bergen', name: 'Bergen', short: 'Bergen', lon: 5.27, lat: 60.4, dockRadius: 26, heading: -1.571 },
  { id: 'hamburg', name: 'Hamburg', short: 'Hamburg', lon: 9.96, lat: 53.545, dockRadius: 26, heading: -1.571 },
  { id: 'venice', name: 'Venice', short: 'Venice', lon: 12.36, lat: 45.415, dockRadius: 28, heading: 2.2 },
  { id: 'constantinople', name: 'Constantinople', short: 'Constantinople', lon: 28.99, lat: 41.02, dockRadius: 28, heading: 3.5 },
  { id: 'alexandria', name: 'Alexandria', short: 'Alexandria', lon: 29.9, lat: 31.235, dockRadius: 28, heading: -0.6 },
  { id: 'algiers', name: 'Algiers', short: 'Algiers', lon: 3.09, lat: 36.8, dockRadius: 28, heading: 0.8 },
  { id: 'livorno', name: 'Livorno', short: 'Livorno', lon: 10.272, lat: 43.53, dockRadius: 28, heading: -1.6 },
  { id: 'lisbon', name: 'Lisbon', short: 'Lisbon', lon: -9.14, lat: 38.69, dockRadius: 28, heading: -1.75, water: 'The Tagus' },
  { id: 'seville', name: 'Seville', short: 'Seville', lon: -6.0, lat: 37.375, dockRadius: 28, heading: 3.6, water: 'The Guadalquivir' },
  { id: 'paris', name: 'Paris', short: 'Paris', lon: 2.352, lat: 48.85, dockRadius: 28, heading: -1.571, water: 'The Seine' },
  { id: 'ragusa', name: 'Ragusa', short: 'Ragusa', lon: 18.1, lat: 42.612, dockRadius: 28, heading: 3.6 },
  { id: 'copenhagen', name: 'Copenhagen', short: 'Copenhagen', lon: 12.64, lat: 55.702, dockRadius: 24, heading: 1.2 },
  { id: 'luebeck', name: 'Travemünde, the port of Lübeck', town: 'Lübeck', short: 'Lübeck', lon: 10.9, lat: 53.975, dockRadius: 26, heading: 0.6 },
  { id: 'danzig', name: 'Danzig', short: 'Danzig', lon: 18.68, lat: 54.42, dockRadius: 26, heading: 0.6 },
  { id: 'visby', name: 'Visby', short: 'Visby', lon: 18.235, lat: 57.645, dockRadius: 26, heading: -1.2 },
  { id: 'stockholm', name: 'Stockholm', short: 'Stockholm', lon: 18.13, lat: 59.325, dockRadius: 26, heading: 1.571 },
  { id: 'havana', name: 'Havana', short: 'Havana', lon: -82.35, lat: 23.2, dockRadius: 28, heading: 0 },
  { id: 'domingo', name: 'Santo Domingo', short: 'Santo Domingo', lon: -69.88, lat: 18.43, dockRadius: 28, heading: 3.14 },
  { id: 'cartagena', name: 'Cartagena of the Indies', town: 'Cartagena', short: 'Cartagena', lon: -75.61, lat: 10.4, dockRadius: 28, heading: -1.571 },
  { id: 'kalinago', name: 'Waitukubuli, the Kalinago landing', town: 'Waitukubuli', short: 'Waitukubuli', lon: -61.215, lat: 15.5, dockRadius: 28, heading: 1.571 },
  { id: 'ribeira', name: 'Ribeira Grande on Santiago of the Cape Verde Islands', town: 'Ribeira Grande', short: 'Ribeira Grande', lon: -23.62, lat: 14.87, dockRadius: 28, heading: 3.3 },
  { id: 'elmina', name: 'São Jorge da Mina', town: 'Elmina', short: 'Elmina', lon: -1.35, lat: 5.03, dockRadius: 28, heading: 3.14 },
  { id: 'gwato', name: 'Gwato, the port of Benin', town: 'Gwato', short: 'Gwato', lon: 5.5, lat: 6.12, dockRadius: 28, heading: 3.9, water: 'The river of Benin' },
  { id: 'mpinda', name: 'Mpinda, the port of the Kingdom of Kongo', town: 'Mpinda', short: 'Mpinda', lon: 12.42, lat: -6.07, dockRadius: 28, heading: -1.571, water: 'The river Nzadi' },
  { id: 'hoerikwa', name: 'The Camp under Table Mountain', town: 'Table Bay', short: 'Table Bay', lon: 18.43, lat: -33.87, dockRadius: 28, heading: -0.7 },
  { id: 'malindi', name: 'Malindi', short: 'Malindi', lon: 40.15, lat: -3.2, dockRadius: 28, heading: 1.571 },
  { id: 'mombasa', name: 'Mombasa', short: 'Mombasa', lon: 39.72, lat: -4.08, dockRadius: 28, heading: 1.9 },
  { id: 'kilwa', name: 'Kilwa', short: 'Kilwa', lon: 39.56, lat: -8.94, dockRadius: 28, heading: 1.571 },
  { id: 'sofala', name: 'Sofala', short: 'Sofala', lon: 34.78, lat: -20.17, dockRadius: 28, heading: 1.571 },
  { id: 'muscat', name: 'Muscat', short: 'Muscat', lon: 58.6, lat: 23.64, dockRadius: 28, heading: 0.4 },
  { id: 'calicut', name: 'Calicut', short: 'Calicut', lon: 75.74, lat: 11.25, dockRadius: 28, heading: -1.571 },
  { id: 'goa', name: 'Goa', short: 'Goa', lon: 73.86, lat: 15.5, dockRadius: 28, heading: -1.571, water: 'The Mandovi' },
  { id: 'colombo', name: 'Colombo', short: 'Colombo', lon: 79.82, lat: 6.95, dockRadius: 28, heading: -1.571 },
  { id: 'malacca', name: 'Malacca', short: 'Malacca', lon: 102.21, lat: 2.17, dockRadius: 28, heading: -2.4 },
  { id: 'ayutthaya', name: 'Ayutthaya, the city of the kings of Siam', town: 'Ayutthaya', short: 'Ayutthaya', lon: 100.57, lat: 14.33, dockRadius: 28, heading: 3.14, water: 'The river Chao Phraya' },
  { id: 'banten', name: 'Banten', short: 'Banten', lon: 106.16, lat: -5.98, dockRadius: 28, heading: 0 },
  { id: 'ternate', name: 'Ternate', short: 'Ternate', lon: 127.375, lat: 0.8, dockRadius: 28, heading: 0.4 },
  { id: 'manila', name: 'Manila', short: 'Manila', lon: 120.94, lat: 14.58, dockRadius: 28, heading: -1.571 },
  { id: 'macau', name: 'Macau (澳門)', town: 'Macau', short: 'Macau', lon: 113.57, lat: 22.19, dockRadius: 28, heading: 1.9 },
  { id: 'yuegang', name: 'Moon Harbour (Yuegang, 月港)', town: 'Moon Harbour', short: 'Moon Harbour', lon: 117.96, lat: 24.41, dockRadius: 28, heading: 1.2, water: 'The Nine Dragon River' },
  { id: 'naha', name: 'Naha, the harbour of the Lequios', town: 'Naha', short: 'Naha', lon: 127.588, lat: 26.21, dockRadius: 28, heading: -1.571 },
  { id: 'nagasaki', name: 'Nagasaki (長崎)', town: 'Nagasaki', short: 'Nagasaki', lon: 129.855, lat: 32.735, dockRadius: 28, heading: -1.571 },
  { id: 'sakai', name: 'Sakai', short: 'Sakai', lon: 135.4, lat: 34.56, dockRadius: 28, heading: -1.571 },
  { id: 'busan', name: 'Busan', short: 'Busan', lon: 129.03, lat: 35.07, dockRadius: 28, heading: 3.14 },
  { id: 'humatak', name: 'Humåtak on Guåhan, the watering place of the Manila ship', town: 'Humåtak', short: 'Humåtak', lon: 144.62, lat: 13.3, dockRadius: 28, heading: -1.571 },
  { id: 'kealakekua', name: 'Kealakekua, the Pathway of the God', town: 'Kealakekua', short: 'Kealakekua', lon: 204.02, lat: 19.47, dockRadius: 28, heading: -1.571 },
  { id: 'matavai', name: 'Matavai on Tahiti', town: 'Matavai', short: 'Matavai', lon: 210.5, lat: -17.44, dockRadius: 28, heading: 0 },
  { id: 'mua', name: 'Muʻa, the town of the kings of Tonga', town: 'Muʻa', short: 'Muʻa', lon: 184.86, lat: -21.05, dockRadius: 28, heading: 0 },
  { id: 'uawa', name: 'Ūawa in Aotearoa', town: 'Ūawa', short: 'Ūawa', lon: 178.4, lat: -38.38, dockRadius: 28, heading: 1.571 },
  { id: 'hanuabada', name: 'Hanuabada, the Big Village', town: 'Hanuabada', short: 'Hanuabada', lon: 147.1, lat: -9.52, dockRadius: 28, heading: 3.14 },
  { id: 'reval', name: 'Reval', short: 'Reval', lon: 24.764, lat: 59.482, dockRadius: 26, heading: 0.5 },
  { id: 'varna', name: 'Varna', short: 'Varna', lon: 27.96, lat: 43.19, dockRadius: 26, heading: 1.8 },
  { id: 'sinope', name: 'Sinope', short: 'Sinope', lon: 35.17, lat: 42.0, dockRadius: 26, heading: 1.8 },
  { id: 'trebizond', name: 'Trebizond', short: 'Trebizond', lon: 39.73, lat: 41.03, dockRadius: 26, heading: 0 },
  { id: 'caffa', name: 'Caffa', short: 'Caffa', lon: 35.45, lat: 45.0, dockRadius: 26, heading: 2.2 },
  { id: 'stjohns', name: 'Saint John\'s in Newfoundland', town: 'Saint John\'s', short: 'Saint John\'s', lon: -52.7, lat: 47.56, dockRadius: 28, heading: 1.571 },
  { id: 'tadoussac', name: 'Tadoussac', short: 'Tadoussac', lon: -69.7, lat: 48.12, dockRadius: 28, heading: 2.2 },
  { id: 'croatoan', name: 'Croatoan', short: 'Croatoan', lon: -75.59, lat: 35.29, dockRadius: 28, heading: 2.4 },
  { id: 'veracruz', name: 'Veracruz', short: 'Veracruz', lon: -96.08, lat: 19.2, dockRadius: 28, heading: 1.2 },
  { id: 'acapulco', name: 'Acapulco', short: 'Acapulco', lon: -99.9, lat: 16.83, dockRadius: 28, heading: 3.1 },
  { id: 'panama', name: 'Panama', short: 'Panama', lon: -79.5, lat: 8.9, dockRadius: 28, heading: 3.1 },
  { id: 'callao', name: 'Lima, the City of the Kings', town: 'Lima', short: 'Lima', lon: -77.16, lat: -12.05, dockRadius: 28, heading: -1.571 },
  { id: 'buenosaires', name: 'Buenos Aires', short: 'Buenos Aires', lon: -58.32, lat: -34.6, dockRadius: 28, heading: 1.2 },
  { id: 'rio', name: 'Rio de Janeiro', short: 'Rio', lon: -43.15, lat: -22.9, dockRadius: 28, heading: 3.1 },
  { id: 'salvador', name: 'Salvador da Bahia', town: 'Salvador', short: 'Salvador', lon: -38.52, lat: -12.97, dockRadius: 28, heading: -1.571 },
];
AMSTERDAM.refuge = ['holland', 'zuider'];
/** Antarctica has no harbour. Where another world has its first one, it has the water where she came in, which is also the way out. open: nothing stands there, it is only a place on the sea. */
const DRAKE = { id: 'drake', name: 'The Drake Passage', short: 'the Drake Passage', lon: -63, lat: -60, dockRadius: 0, heading: 3.14, open: true };
/**
 * Six worlds, each with a coast, a scene and a band of x of its own: Europe, which is one sea from the Faroes to Jaffa, America, from Labrador round
 * Cape Horn to the redwoods of the other ocean (its id is still indies, because it was the Caribbean once, and saved games say so), Africa,
 * all the way round from the white cape of the Sahara to Hormuz, and Asia, from the mouths of the Indus to the Spice Islands and Japan (its id is still
 * india, because saved games say so). No ship simply sails from one to another. The ocean between them is not drawn: it is told, page by page (js/game/west.js).
 *   polar: a map from above the pole, see `flat`.
 *   kx: world units to a degree of longitude, the same everywhere in one world. On the seas round England a degree of latitude is 1112
 *   units, so one unit is about 100 metres. North and south of them the scale follows the latitude, as on a Mercator chart, so that every
 *   coast keeps its shape. deep: the ways of the helmsman, made by tools/build-ways.mjs.
 */
export const WORLDS = {
  europe: { id: 'europe', name: 'Europe', bounds: { west: -11.4, east: 42.2, south: 29.7, north: 62.9 }, lon0: -1.5, lat0: 52.5, unit: 1112, even: [48.7, 56.2], x0: 0, coast: 'coast-europe.json', ways: 'ways-europe.bin', step: 5 },
  indies: { id: 'indies', name: 'America', far: true, bounds: { west: -127, east: -33.5, south: -56.9, north: 52.9 }, lon0: -72.5, lat0: 17, unit: 420, even: [8, 27], x0: -94000, coast: 'coast-indies.json', ways: 'ways-indies.bin', step: 5 },
  africa: { id: 'africa', name: 'Africa', far: true, bounds: { west: -26.2, east: 61.5, south: -36.6, north: 27.9 }, lon0: -2, lat0: 0, unit: 420, even: [-12, 12], x0: -63000, coast: 'coast-africa.json', ways: 'ways-africa.bin', step: 5 },
  india: { id: 'india', name: 'Asia', far: true, bounds: { west: 66.5, east: 146, south: -11.2, north: 43.2 }, lon0: 80, lat0: 12, unit: 420, even: [-12, 24.6], x0: 46000, coast: 'coast-india.json', ways: 'ways-india.bin', step: 5 },
  /** Half the globe, and nearly all of it water. Longitudes run on past 180, up to 232, so that the line where the day changes is a line like any other. North-west of the corner `shut` everything belongs to Asia. */
  oceania: { id: 'oceania', name: 'Oceania', far: true, bounds: { west: 112, east: 232, south: -48, north: 27.6 }, shut: { east: 129.4, south: -10.9, says: ['Here begins', 'the map', 'of Asia'] }, lon0: 170, lat0: 0, unit: 300, even: [-22, 22], x0: 100000, coast: 'coast-oceania.json', ways: 'ways-oceania.bin', step: 5 },
  /** The land round the south pole, seen from above it: the pole in the middle, the meridian of Greenwich up, and the rim at 57 degrees south. North is outwards, whichever way that is (northAt). */
  antarctica: { id: 'antarctica', name: 'Antarctica', far: true, polar: true, bounds: { west: -180, east: 180, south: -90, north: -57 }, lon0: 0, lat0: -90, unit: 330, even: [-90, -90], x0: -21600, coast: 'coast-antarctica.json', ways: 'ways-antarctica.bin', step: 5 },
};
const RAD = Math.PI / 180, merc = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
for (const w of Object.values(WORLDS)) { w.kx = w.unit * Math.cos(w.lat0 * RAD); w.charts = []; w.harbours = []; }
/** North of the middle line of a world, in world units, and back again. */
const northing = (w, lat) => { const [s, n] = w.even; return lat > n ? (n - w.lat0) * w.unit + (merc(lat) - merc(n)) * w.kx : lat < s ? (s - w.lat0) * w.unit + (merc(lat) - merc(s)) * w.kx : (lat - w.lat0) * w.unit; };
/** On a polar map: how far a parallel lies from the pole, in world units, and back again. The map is stereographic, so that every coast keeps its shape. */
const fromPole = (w, lat) => 2 * w.unit / RAD * Math.tan((90 + lat) * RAD / 2), parallel = (w, r) => 2 * Math.atan(r * RAD / (2 * w.unit)) / RAD - 90;
const latitude = (w, y) => { const [s, n] = w.even, N = (n - w.lat0) * w.unit, Z = (s - w.lat0) * w.unit, un = (m) => (2 * Math.atan(Math.exp(m * RAD)) - Math.PI / 2) / RAD; return y > N ? un(merc(n) + (y - N) / w.kx) : y < Z ? un(merc(s) + (y - Z) / w.kx) : w.lat0 + y / w.unit; };
/** How much faster a ship runs with open water all round her. The same on every sea of Europe, so that no water feels quicker than another. The Caribbean is drawn 2.6 times smaller, so there she needs no help. */
const SWIFT = 2.2;
/** Knots in one world unit a second: a degree of latitude is 60 sea miles, and a second at sea is 86,400 / 50 seconds of the calendar (TUNE.day.sea). */
export const knotsOf = (w, day = 50) => (60 / w.unit) * (3600 / (86400 / day));
/** The rectangle of a world, in world units, with a margin in degrees to the sides and up and down: { x0, z0, x1, z1 }. */
export function worldBox(w, side = 0, ends = side) {
  const B = w.bounds; if (w.polar) { const r = fromPole(w, B.north + ends); return { x0: w.x0 - r, z0: -r, x1: w.x0 + r, z1: r }; }
  const a = toWorld(B.west - side, B.north + ends, w), b = toWorld(B.east + side, B.south - ends, w); return { x0: a.x, z0: a.z, x1: b.x, z1: b.z };
}
/** The backbone of Middle America, from Darien to Mexico: [lon, lat]. South and west of it lies the other ocean. */
const SPINE = [[-77.2, 8.2], [-78.6, 9.2], [-79.7, 9.18], [-80.6, 8.65], [-82.4, 8.75], [-83.6, 9.55], [-84.9, 10.75], [-86, 12.6], [-88, 14.4], [-91.5, 15.4], [-94.6, 16.9], [-97, 18.2], [-100, 20.5], [-104, 27], [-112, 45], [-118, 60]];
/** Does a place in America lie on the side of the Pacific? */
export const pacific = (lon, lat) => { if (lat < 8.2) return lon < (lat > -40 ? -70 : -71) && !(lat > 5 && lon > -76); if (lon >= SPINE[0][0]) return false; const i = SPINE.findIndex(([x]) => x < lon); if (i < 1) return true; const [a, b] = [SPINE[i - 1], SPINE[i]]; return lat < a[1] + (b[1] - a[1]) * (lon - a[0]) / (b[0] - a[0]); };
/** The waters of America: the Caribbean between its islands and the Main, the north with the Gulf of Mexico and California, and the south from Panama to the Horn and back. */
const watersOf = (lon, lat) => (pacific(lon, lat) ? (lat < 9.3 ? 'peru' : 'norumbega') : lat < 8.9 ? 'peru' : (lat < 25.3 && lon > -85.4) || (lat < 19.4 && lon > -89.6) ? 'indies' : 'norumbega');
/** South of this line everything is Antarctica's. */
const ICE = -57, icy = (lon, lat) => lat < ICE;
/** South of this line, and east of the ocean, everything is Africa. */
const AFRICA = 27;
/** East of the needle of the Cape the waters of the other ocean begin, and east of Hormuz it is India's. The line runs a little further north there, to hold the mouth of the Gulf and the Red Sea. */
const EAST = 22, INDUS = 63, eastern = (lon, lat) => lon >= EAST && lat < 28.6, asian = (lon, lat) => lon >= INDUS && lat < 52;
/** The great ocean: from Guåhan and the Palaus to beyond the Marquesas, with New Guinea's far side, all of Australia and Aotearoa. Whatever is west of it is Asia's. */
const oceanic = (lon, lat) => lon >= 146 || (lon >= 141 && lat < 22) || (lon >= 131.5 && lat > 2 && lat < 20) || (lon >= 112 && lat < -10.9);
/**
 * The waters of a world: which pack of finds, people and ships (js/game/data/packs.js) a place belongs to. A ship sails from one to the next without noticing.
 *   claims(lon, lat): the first chart that claims a place has it, and England has the rest.
 *   ice: snow and cliffs of ice.
 *   far: the other side of the ocean (G.abroad()). tropic: palms, white sand, warm water. dry: a land of olives, cypresses and stubble. Both can be a function of (lon, lat).
 *   swift: how much faster a ship runs there with open water all round her, so that long ways do not take long evenings (SWIFT, unless there is a good reason). port: the first harbour, or home.
 */
export const CHARTS = {
  home: { id: 'home', world: WORLDS.europe, name: 'The Seas of England', bounds: BOUNDS, port: LONDON, swift: SWIFT },
  /** Everything round the south pole. It stands before all others, which would share it out among themselves. */
  antarctica: { id: 'antarctica', world: WORLDS.antarctica, name: 'Antarctica', far: true, ice: true, bounds: WORLDS.antarctica.bounds, port: DRAKE, swift: 0.96, claims: icy },
  indies: { id: 'indies', world: WORLDS.indies, name: 'The Caribbean', far: true, tropic: true, bounds: { west: -89.6, east: -59.1, south: 8.9, north: 25.3 }, port: SANTIAGO, swift: 1, claims: (lon, lat) => lon < -30 && watersOf(lon, lat) === 'indies' },
  /** From Newfoundland to Veracruz, and on the other side from Nicaragua to Cape Flattery. Norumbega was a golden city that nobody found, somewhere in the middle. */
  norumbega: { id: 'norumbega', world: WORLDS.indies, name: 'North America', far: true, tropic: (lon, lat) => lat < 29, dry: (lon, lat) => lon < -109 && lat < 36, bounds: { west: -127, east: -46, south: 9.3, north: 52.9 }, swift: 1.22, claims: (lon, lat) => lon < -30 && watersOf(lon, lat) === 'norumbega' },
  /** From Panama down the desert to the Strait, and up again past Rio to the Amazon. The English called all of it Peru. */
  peru: { id: 'peru', world: WORLDS.indies, name: 'South America', far: true, tropic: (lon, lat) => lat > -28, dry: (lon, lat) => (pacific(lon, lat) && lat < -3.6 && lat > -33) || (lon > -70 && lat < -39 && lat > -52), bounds: { west: -110, east: -33.5, south: -56.9, north: 9.3 }, swift: 1.22, claims: (lon) => lon < -30 },
  /** From the white cape of the Sahara to the end of Africa. It stands before the seas of Europe, which claim whatever lies south of them. */
  africa: { id: 'africa', world: WORLDS.africa, name: 'West Africa', far: true, tropic: true, dry: (lon, lat) => lat < -14.5 || lat > 13.4, bounds: { west: -26.2, east: 21.9, south: -36.6, north: 23.6 }, swift: 1, claims: (lon, lat) => lon >= -30 && lon < EAST && lat < AFRICA },
  /** From the Cape of Needles to Hormuz, with Madagascar and the Red Sea: what the Arabs called the land of the Zanj, and their own. Green from Sofala to Lamu, and dry on both sides of it. */
  zanj: { id: 'zanj', world: WORLDS.africa, name: 'East Africa and Arabia', far: true, tropic: true, dry: (lon, lat) => lat > 1 || lat < -28 || (lon > 43 && lon < 46 && lat < -20), bounds: { west: 22, east: 61.5, south: -36.6, north: 27.9 }, swift: 1, claims: (lon, lat) => eastern(lon, lat) && lon < INDUS },
  /** From the Palaus to Pitcairn, and from Hawaiʻi to Aotearoa. It stands before Asia, which would otherwise have it. */
  oceania: { id: 'oceania', world: WORLDS.oceania, name: 'Oceania', far: true, tropic: (lon, lat) => lat > -27, dry: (lon, lat) => lon < 142.5 && lat < -18, bounds: WORLDS.oceania.bounds, swift: 0.85, claims: oceanic },
  /** From Macau round Korea to the pine islands of Japan. It stands before the other two, which would otherwise have it. */
  cathay: { id: 'cathay', world: WORLDS.india, name: 'Northeast Asia', far: true, bounds: { west: 108.5, east: 143, south: 21.4, north: 41 }, swift: 1, claims: (lon, lat) => asian(lon, lat) && ((lat > 21.4 && lon > 108.5) || (lat > 24.6 && lon > 98)) },
  /** From the mouths of the Irrawaddy through the Straits to the Moluccas: Below the Winds, as the Malays say. It stands before India, which has the rest of Asia. */
  spice: { id: 'spice', world: WORLDS.india, name: 'Southeast Asia', far: true, tropic: true, dry: (lon, lat) => lat < -8 && lon > 117.5 && lon < 125, bounds: { west: 91.5, east: 136, south: -11.2, north: 23 }, swift: 1, claims: (lon, lat) => asian(lon, lat) && lon >= 91.5 },
  /** From the mouths of the Indus round Ceylon to the mouths of the Ganges. */
  india: { id: 'india', world: WORLDS.india, name: 'India', far: true, tropic: true, dry: (lon, lat) => lat > 19.5 && lon < 74, bounds: { west: 66.5, east: 91.5, south: 4.4, north: 24.6 }, swift: 1, claims: asian },
  /** From the Hebrides to the Skaw, and from the Elbe to Stad. */
  north: { id: 'north', world: WORLDS.europe, name: 'The Norse Seas', bounds: { west: -8.9, east: 10.75, south: 53.2, north: 62.7 }, swift: SWIFT,
    claims: (lon, lat) => lon > -30 && lon <= 10.6 && lat < 70 && (lat > 56.2 || (lon > 6.15 && lat > 53) || (lon > 6.15 && lat > 49.72 && lat < 52)) && !(lon > 9.5 && lat > 54.2 && lat < 57.5) },
  /** From the Bosphorus to Colchis, and up to the ice of Azov. It stands before the Middle Sea, which claims everything south of 46.5. */
  black: { id: 'black', world: WORLDS.europe, name: 'The Black Sea', bounds: { west: 27.3, east: 42.1, south: 40.6, north: 47.5 }, swift: SWIFT,
    claims: (lon, lat) => (lon > 27 && lon < 43 && lat < 48 && (lat > 41.15 || (lon > 32 && lat > 40.6))) || (lon > 21.5 && lon <= 27 && lat > 43.2 && lat < 46) },   // and up the Danube to the Iron Gates
  /** From the Skaw to Narva, and from Lübeck to the Åland Islands. */
  baltic: { id: 'baltic', world: WORLDS.europe, name: 'The Baltic', bounds: { west: 9.7, east: 28.9, south: 53.7, north: 60.9 }, swift: SWIFT,
    claims: (lon, lat) => lat > 53 && lat < 66 && (lon > 10.6 || (lon > 9.5 && lat > 54.2 && lat < 57.5)) },
  /** From the mouth of the Seine, and up to Paris, to the Pillars of Hercules. */
  iberia: { id: 'iberia', world: WORLDS.europe, name: 'The Seas of France and Spain', bounds: { west: -11, east: 2.9, south: 34.6, north: 49.8 }, dry: (lon, lat) => lat < 42, swift: SWIFT,
    claims: (lon, lat) => lon > -30 && ((lat < 48.9 && (lon < -5.75 || (lat > 42.9 && lon < 1))) || (lat > 48 && lat < 49.72 && lon > -0.7 && lon < 3.2)) },
  /** From Tarifa to Jaffa. */
  med: { id: 'med', world: WORLDS.europe, name: 'The Middle Sea', tropic: true, dry: true, bounds: { west: -5.75, east: 36.4, south: 30.6, north: 45.9 }, swift: SWIFT,
    claims: (lon, lat) => lon > -30 && lat < 46.5 },
};
const LIST = Object.values(CHARTS), CLAIMING = LIST.filter((c) => c.claims);
/** The waters that a place on the globe belongs to. */
export const chartOf = (lon, lat) => CLAIMING.find((c) => c.claims(lon, lat)) || CHARTS.home;
/** The world that a position lies in. */
export const worldAt = (x) => (x > 78000 ? WORLDS.oceania : x > 34000 ? WORLDS.india : x < -76000 ? WORLDS.indies : x < -34400 ? WORLDS.africa : x < -8800 ? WORLDS.antarctica : WORLDS.europe);
/** Is that corner of the map another map's, or beyond the rim of a round one? A ship is turned round before it. */
export const shutAt = (w, x, z) => { if (w.polar) return Math.hypot(x - w.x0, z) > (w.rim ||= fromPole(w, w.bounds.north)); if (!w.shut) return false; const c = w.corner ||= toWorld(w.shut.east, w.shut.south, w); return x < c.x && z < c.z; };
/** The world that a place on the globe lies in. */
export const worldOf = (lon, lat) => (icy(lon, lat) ? WORLDS.antarctica : lon < -30 ? WORLDS.indies : oceanic(lon, lat) ? WORLDS.oceania : asian(lon, lat) ? WORLDS.india : lat < AFRICA || eastern(lon, lat) ? WORLDS.africa : WORLDS.europe);
for (const c of LIST) { c.world.charts.push(c); c.harbours = [LONDON, AMSTERDAM, SANTIAGO, ...HARBOURS].filter((p) => chartOf(p.lon, p.lat) === c); c.port ||= c.harbours[0] || LONDON; c.coast = c.world.coast; c.world.harbours.push(...c.harbours); }
for (const w of Object.values(WORLDS)) w.port = w.charts[0].port;
/** Every harbour by its id. */
export const harbourById = Object.fromEntries(LIST.flatMap((c) => c.harbours).map((p) => [p.id, p]));

/** world: draws the place in that world, even if it belongs to another one. */
export function toWorld(lon, lat, world) {
  const w = world?.world || world || worldOf(lon, lat);
  if (w.polar) { const r = fromPole(w, lat), a = lon * RAD; return { x: w.x0 + r * Math.sin(a), z: -r * Math.cos(a) }; }
  return { x: w.x0 + (lon - w.lon0) * w.kx, z: -northing(w, lat) };
}
export function toGeo(x, z) {
  const w = worldAt(x);
  if (w.polar) { const dx = x - w.x0; return { lon: Math.atan2(dx, -z) / RAD, lat: parallel(w, Math.hypot(dx, z)) }; }
  return { lon: (x - w.x0) / w.kx + w.lon0, lat: latitude(w, -z) };
}
/** Where true north is, as a heading on the map: up, but on a polar map outwards. */
export const northAt = (x, z) => { const w = worldAt(x); return w.polar ? Math.atan2(x - w.x0, -z) : 0; };
/** The waters that a world position lies in. */
export const chartAt = (x, z) => { const w = worldAt(x); if (w.charts.length < 2) return w.charts[0]; const g = toGeo(x, z), c = chartOf(g.lon, g.lat); return c.world === w ? c : w.charts.find((k) => k.claims?.(g.lon, g.lat)) || w.charts[0]; };   // at the seam between two maps each keeps its own water
/** Is the land here one of olives and stubble? And the tropics, where palms grow? */
const is = (v, lon, lat) => (typeof v === 'function' ? v(lon, lat) : !!v);
export const climateOf = (lon, lat) => { const c = chartOf(lon, lat); return c.ice ? 'ice' : is(c.dry, lon, lat) ? 'dry' : is(c.tropic, lon, lat) ? 'tropic' : 'mild'; };
/**
 * Up to version 1.6 every chart had a scale and a band of x of its own. Positions in older saves are read with these numbers: [middle of the band, lon0, lat0, unit].
 * The seas of England and the Caribbean have not moved.
 */
const OLD = [[40000, 14.5, 38, 320], [20000, 19.3, 57.3, 860], [-40000, 1, 58, 620], [60000, 34.6, 43.6, 620]];
export function fromOld(p) {
  const o = OLD.find(([x0]) => Math.abs(p.x - x0) < 10000); if (!o) return p;
  const [x0, lon0, lat0, unit] = o; return Object.assign(p, toWorld((p.x - x0) / (unit * Math.cos(lat0 * RAD)) + lon0, -p.z / unit + lat0));
}
/** Until 1.10 the band of Africa held only the west of it, further to the east. */
export const fromNarrow = (p) => (p.x < -34000 && p.x > -56000 ? Object.assign(p, { x: p.x - 18000 }) : p);
/** Until 1.13 the Caribbean was a map of its own, between Africa and Europe. */
export const fromIndies = (p) => (p.x < -12000 && p.x > -30000 ? Object.assign(p, { x: p.x - 74000 }) : p);
/** The harbour that a world position belongs to: the one that the ship lies in, or else the nearest one of these waters. A ship in harbour lies at one of them, so this says which town it is. */
export function portNear(x, z) {
  let best = null, bd = Infinity; const c = chartAt(x, z);
  for (const p of c.world.harbours) { const q = toWorld(p.lon, p.lat), d = Math.hypot(q.x - x, q.z - z); if (d < bd && (d < 300 || chartOf(p.lon, p.lat) === c)) { bd = d; best = p; } }
  return best || c.port;
}
export function formatGeo(x, z) {
  const { lon: l, lat } = toGeo(x, z), lon = l > 180 ? l - 360 : l;
  const f = (v, p, n) => {
    const m = Math.round(Math.abs(v) * 60);
    return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′${v >= 0 ? p : n}`;
  };
  return `${f(lat, 'N', 'S')} ${f(lon, 'E', 'W')}`;
}
/** Compass heading in radians, 0 = north, clockwise. Direction vector is (sin h, -cos h) in (x, z). */
export const headingVec = (h) => ({ x: Math.sin(h), z: -Math.cos(h) });
