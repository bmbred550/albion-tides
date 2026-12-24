/**
 * Geography <-> world units. On the chart of England one unit is about 100 metres, on the chart of the Caribbean about 265.
 * +x is east, +z is SOUTH, y is up, sea level is y = 0.
 */
export const BOUNDS = { west: -7.2, east: 6.15, south: 49.2, north: 56.2 };
/** Where a ship appears when it leaves London, and the radius in which it can dock there. */
export const LONDON = { id: 'london', short: 'London', lon: 0.05, lat: 51.5, name: 'London', dockRadius: 26 };
/** The harbour on the IJ, behind its two rows of piles: the second harbour of the home chart. */
export const AMSTERDAM = { id: 'amsterdam', lon: 4.905, lat: 52.396, name: 'Amsterdam', short: 'Amsterdam', dockRadius: 28 };
/** The bay of Santiago de Cuba, the one harbour on the second chart. */
export const SANTIAGO = { id: 'santiago', lon: -75.855, lat: 20.055, name: 'Santiago de Cuba', short: 'Santiago', dockRadius: 30 };
/**
 * There are two charts in one world. England lies round x = 0. The Caribbean is drawn smaller and lies round x = -20000,
 * so that a position alone says which sea it is in. Everything west of 30 W is on the second chart, and the ocean between is
 * not drawn: it is told, page by page (js/game/west.js).
 */
export const CHARTS = {
  baltic: { id: 'baltic', name: 'The Baltic', bounds: { west: 9.7, east: 28.9, south: 53.7, north: 60.9 }, harbours: [], lat0: 57.3, lon0: 19.3, unit: 860, x0: 20000, coast: 'coast-baltic.json' },
  home: { id: 'home', name: 'The Seas of England', bounds: BOUNDS, port: LONDON, harbours: [LONDON, AMSTERDAM], lat0: 52.5, lon0: -1.5, unit: 1112, x0: 0, coast: 'coast.json' },
  indies: { id: 'indies', name: 'The Caribbean', bounds: { west: -85.4, east: -59.1, south: 8.9, north: 25.3 }, port: SANTIAGO, harbours: [SANTIAGO], lat0: 17, lon0: -72.5, unit: 420, x0: -20000, coast: 'coast-indies.json' },
};
for (const c of Object.values(CHARTS)) c.unitLon = c.unit * Math.cos(c.lat0 * Math.PI / 180);
const SPLIT_LON = -30, SPLIT_X = -10000;
/** The chart that a world position lies on. */
export const chartAt = (x) => (x < SPLIT_X ? CHARTS.indies : CHARTS.home);

export function toWorld(lon, lat) {
  const c = lon < SPLIT_LON ? CHARTS.indies : CHARTS.home;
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
