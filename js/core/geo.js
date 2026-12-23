/**
 * Geography <-> world units. One unit is about 100 metres.
 * +x is east, +z is SOUTH, y is up, sea level is y = 0.
 */
export const BOUNDS = { west: -7.2, east: 3.4, south: 49.2, north: 56.2 };
const LAT0 = 52.5, LON0 = -1.5;
const UNITS_PER_DEG_LAT = 1112;
const UNITS_PER_DEG_LON = UNITS_PER_DEG_LAT * Math.cos(LAT0 * Math.PI / 180);

export function toWorld(lon, lat) {
  return { x: (lon - LON0) * UNITS_PER_DEG_LON, z: -(lat - LAT0) * UNITS_PER_DEG_LAT };
}
export function toGeo(x, z) {
  return { lon: x / UNITS_PER_DEG_LON + LON0, lat: -z / UNITS_PER_DEG_LAT + LAT0 };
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
/** Where a ship appears when it leaves London, and the radius in which it can dock there. */
export const LONDON = { lon: 0.05, lat: 51.5, name: 'London', dockRadius: 26 };
