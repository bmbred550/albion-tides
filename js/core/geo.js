/**
 * Geography <-> world units. On the chart of England one unit is about 100 metres, on the others more: see `unit` in CHARTS.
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
 * The chart follows from the place. refuge: on the chart of England, the seas (seas.js) from which a tow or a pilot makes for this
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
  { id: 'ragusa', name: 'Ragusa', short: 'Ragusa', lon: 18.1, lat: 42.612, dockRadius: 28, heading: 3.6 },
  { id: 'copenhagen', name: 'Copenhagen', short: 'Copenhagen', lon: 12.64, lat: 55.702, dockRadius: 24, heading: 1.2 },
  { id: 'luebeck', name: 'Travemünde, the port of Lübeck', town: 'Lübeck', short: 'Lübeck', lon: 10.9, lat: 53.975, dockRadius: 26, heading: 0.6 },
  { id: 'danzig', name: 'Danzig', short: 'Danzig', lon: 18.68, lat: 54.42, dockRadius: 26, heading: 0.6 },
  { id: 'visby', name: 'Visby', short: 'Visby', lon: 18.235, lat: 57.645, dockRadius: 26, heading: -1.2 },
  { id: 'stockholm', name: 'Stockholm', short: 'Stockholm', lon: 18.13, lat: 59.325, dockRadius: 26, heading: 1.571 },
  { id: 'reval', name: 'Reval', short: 'Reval', lon: 24.764, lat: 59.482, dockRadius: 26, heading: 0.5 },
  { id: 'varna', name: 'Varna', short: 'Varna', lon: 27.96, lat: 43.19, dockRadius: 26, heading: 1.8 },
  { id: 'sinope', name: 'Sinope', short: 'Sinope', lon: 35.17, lat: 42.0, dockRadius: 26, heading: 1.8 },
  { id: 'trebizond', name: 'Trebizond', short: 'Trebizond', lon: 39.73, lat: 41.03, dockRadius: 26, heading: 0 },
  { id: 'caffa', name: 'Caffa', short: 'Caffa', lon: 35.42, lat: 45.01, dockRadius: 26, heading: 2.2 },
];
AMSTERDAM.refuge = ['holland', 'zuider'];
/**
 * There are several charts in one world, each with a scale of its own and a band of x to itself, 20000 wide, so that a position alone
 * says which sea it is in. Ships pass from one to the next through a passage (js/game/data/passages.js). The ocean between England and
 * the Caribbean is not drawn: it is told, page by page (js/game/west.js).
 *   claims(lon, lat): which places belong to this chart, whatever its bounds show beyond them. The first chart that claims a place has it, and England has the rest.
 *   far: the other side of the ocean (G.abroad()). tropic: palms, white sand, warm water. dry: with warm water, but a land of olives, cypresses and stubble. step: degrees between the lines on the sheet.
 *   unit: world units to a degree of latitude. x0: the middle of the band, a multiple of 20000. port: the first harbour, or home.
 */
export const CHARTS = {
  home: { id: 'home', name: 'The Seas of England', bounds: BOUNDS, port: LONDON, lat0: 52.5, lon0: -1.5, unit: 1112, x0: 0, coast: 'coast.json', step: 1 },
  indies: { id: 'indies', name: 'The Caribbean', far: true, tropic: true, bounds: { west: -85.4, east: -59.1, south: 8.9, north: 25.3 }, port: SANTIAGO, lat0: 17, lon0: -72.5, unit: 420, x0: -20000, coast: 'coast-indies.json', step: 5, claims: (lon) => lon < -30 },
  /** From the Hebrides to the Skaw, and from the Elbe to Stad. What lies west of 6.15 E and south of 56.2 N is on the chart of England, and beyond the Skaw begins the Baltic. */
  north: { id: 'north', name: 'The Norse Seas', bounds: { west: -8.9, east: 10.75, south: 53.2, north: 62.7 }, lat0: 58, lon0: 1, unit: 620, x0: -40000, coast: 'coast-north.json', step: 2,
    claims: (lon, lat) => lon > -30 && lon <= 10.6 && lat < 70 && (lat > 56.2 || (lon > 6.15 && lat > 53)) && !(lon > 9.5 && lat > 54.2 && lat < 57.5) },
  /** From the Bosphorus to Colchis, and up to the ice of Azov. It stands before the Middle Sea, which claims everything south of 46.5. The way in is a gate at Constantinople (js/game/data/seas/black.js). */
  black: { id: 'black', name: 'The Black Sea', bounds: { west: 27.3, east: 42.1, south: 40.6, north: 47.5 }, lat0: 44, lon0: 35, unit: 941, x0: 60000, coast: 'coast-black.json', step: 2,
    claims: (lon, lat) => lon > 27 && lon < 43 && lat < 48 && (lat > 41.15 || (lon > 32 && lat > 40.6)) },
  /** From Cadiz to Jaffa. The way in from England is told (a gate, js/game/data/seas/med.js). */
  med: { id: 'med', name: 'The Middle Sea', tropic: true, dry: true, bounds: { west: -7.6, east: 36.4, south: 30.6, north: 45.9 }, lat0: 38, lon0: 14.5, unit: 320, x0: 40000, coast: 'coast-med.json', step: 5,
    claims: (lon, lat) => lon > -30 && lat < 46.5 },
  /** From the Skaw to Narva, and from Lübeck to the Åland Islands. The scale is large because the Sound is so narrow. */
  baltic: { id: 'baltic', name: 'The Baltic', bounds: { west: 9.7, east: 28.9, south: 53.7, north: 60.9 }, lat0: 57.3, lon0: 19.3, unit: 860, x0: 20000, coast: 'coast-baltic.json', step: 2,
    claims: (lon, lat) => lat > 53 && lat < 66 && (lon > 10.6 || (lon > 9.5 && lat > 54.2 && lat < 57.5)) },
};
const BAND = 20000, LIST = Object.values(CHARTS), CLAIMING = LIST.filter((c) => c.claims), byBand = Object.fromEntries(LIST.map((c) => [Math.round(c.x0 / BAND), c]));
/** The chart that a place on the globe is drawn on. */
export const chartOf = (lon, lat) => CLAIMING.find((c) => c.claims(lon, lat)) || CHARTS.home;
for (const c of LIST) { c.unitLon = c.unit * Math.cos(c.lat0 * Math.PI / 180); c.harbours = [LONDON, AMSTERDAM, SANTIAGO, ...HARBOURS].filter((p) => chartOf(p.lon, p.lat) === c); c.port ||= c.harbours[0]; }
/** Every harbour by its id. */
export const harbourById = Object.fromEntries(LIST.flatMap((c) => c.harbours).map((p) => [p.id, p]));
/** The chart that a world position lies on. */
export const chartAt = (x) => byBand[Math.round(x / BAND)] || CHARTS.home;

/** chart: draws the place on that chart, even if it belongs to another one. */
export function toWorld(lon, lat, chart) {
  const c = chart || chartOf(lon, lat);
  return { x: c.x0 + (lon - c.lon0) * c.unitLon, z: -(lat - c.lat0) * c.unit };
}
export function toGeo(x, z) {
  const c = chartAt(x);
  return { lon: (x - c.x0) / c.unitLon + c.lon0, lat: -z / c.unit + c.lat0 };
}
/** The harbour nearest to a world position, on the chart that it lies on. A ship in harbour lies at one of them, so this says which town it is. */
export function portNear(x, z) {
  let best = null, bd = Infinity; for (const p of chartAt(x).harbours) { const q = toWorld(p.lon, p.lat), d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = p; } }
  return best;
}
export function formatGeo(x, z) {
  const { lon, lat } = toGeo(x, z);
  const f = (v, p, n) => {
    const m = Math.round(Math.abs(v) * 60);
    return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′${v >= 0 ? p : n}`;
  };
  return `${f(lat, 'N', 'S')} ${f(lon, 'E', 'W')}`;
}
/** Compass heading in radians, 0 = north, clockwise. Direction vector is (sin h, -cos h) in (x, z). */
export const headingVec = (h) => ({ x: Math.sin(h), z: -Math.cos(h) });
