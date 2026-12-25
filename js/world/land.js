/** Shape of the land: regional character, height function. No three.js. */
import { toGeo, worldOf } from '../core/geo.js';
import { shoreDist } from './coast.js';
import { SEA_LAND } from './seas/land.js';
import { AFRICA_LAND } from './seas/land-africa.js';
import { ZANJ_LAND, INDIA_LAND, SPICE_LAND, CATHAY_LAND } from './seas/land-east.js';
import { NORTH_LAND, SOUTH_LAND } from './seas/land-america.js';
import { ANTARCTICA_LAND } from './seas/land-antarctica.js';
import { OCEANIA_LAND } from './seas/land-oceania.js';
import { noise2, smooth, clamp, lerp } from './noise.js';

// [lon, lat, radius in degrees of latitude, value]
const HOME_LAND = { hills: [
  [-3.8, 52.9, 0.55, 150], [-3.6, 52.1, 0.55, 95], [-3.2, 51.85, 0.35, 90], [-3.1, 54.5, 0.32, 140], [-2.25, 54.6, 0.6, 95], [-1.95, 53.4, 0.4, 80],
  [-2.6, 55.4, 0.5, 95], [-4.4, 55.2, 0.55, 100], [-5.2, 55.7, 0.5, 120], [-3.9, 50.6, 0.35, 70], [-5.0, 50.3, 0.4, 42], [-3.6, 51.15, 0.3, 78], [-1.05, 54.38, 0.35, 70],
  [-2.2, 51.8, 0.45, 48], [-0.6, 50.95, 0.35, 34], [0.35, 51.15, 0.3, 30], [0.2, 50.85, 0.25, 36], [-1.3, 50.6, 0.12, 34], [-2.3, 50.7, 0.35, 40], [-0.3, 54.0, 0.3, 30],
  [-4.55, 54.2, 0.2, 100], [-6.2, 53.0, 0.4, 110], [-6.0, 54.2, 0.35, 110], [-6.6, 55.0, 0.5, 70], [-7.0, 52.2, 0.6, 60], [-4.9, 51.9, 0.35, 34], [-1.8, 49.4, 0.5, 30], [1.8, 50.6, 0.4, 28], [0.4, 49.5, 0.6, 30], [-3.5, 48.8, 0.5, 40],
  [1.0, 52.6, 0.5, 9], [5.4, 52.4, 1.0, 1], [4.4, 51.9, 0.6, 1], [3.8, 51.4, 0.6, 2], [5.6, 53.2, 0.7, 1], [6.4, 52.8, 0.8, 2],   // the Low Countries: hardly any hill at all [-3.0, 55.9, 0.4, 70], [-2.0, 55.4, 0.4, 60],
], cliffs: [                                               // height, chalk 0..1, red 0..1
  [1.27, 51.13, 0.075, 36, 1, 0], [1.4, 51.17, 0.03, 26, 1, 0], [1.43, 51.36, 0.06, 13, 1, 0], [0.2, 50.75, 0.075, 42, 1, 0], [0.09, 50.77, 0.05, 28, 1, 0], [-0.1, 50.8, 0.05, 14, 1, 0],
  [-1.56, 50.665, 0.045, 32, 1, 0], [-1.3, 50.58, 0.09, 20, 0.35, 0.3], [-1.15, 50.66, 0.05, 20, 1, 0], [-1.94, 50.635, 0.04, 24, 1, 0], [-2.2, 50.6, 0.12, 24, 0.6, 0], [-2.45, 50.54, 0.05, 20, 0.45, 0], [-2.9, 50.71, 0.12, 24, 0, 0.45], [-3.25, 50.66, 0.16, 20, 0, 1],
  [-0.1, 54.12, 0.09, 30, 1, 0], [-0.25, 54.2, 0.06, 18, 0.7, 0], [0.35, 49.75, 0.35, 30, 1, 0], [1.65, 50.9, 0.12, 26, 1, 0], [-3.55, 50.35, 0.2, 18, 0, 0.6], [-4.2, 50.3, 0.35, 18, 0, 0.1],
  [-5.4, 50.1, 0.45, 26, 0, 0.12], [-4.8, 50.65, 0.35, 28, 0, 0], [-4.1, 51.15, 0.35, 28, 0, 0.15], [-6.3, 49.93, 0.1, 8, 0, 0], [-4.67, 51.18, 0.06, 26, 0, 0.1], [-5.1, 51.8, 0.35, 20, 0, 0.25], [-4.2, 51.6, 0.2, 18, 0.15, 0],
  [-4.6, 52.85, 0.3, 18, 0, 0], [-4.5, 53.3, 0.25, 18, 0, 0], [-3.8, 53.32, 0.1, 20, 0.35, 0], [-4.6, 54.2, 0.25, 22, 0, 0], [-3.6, 54.52, 0.06, 20, 0, 0.9], [-0.65, 54.5, 0.2, 28, 0, 0.35], [-0.4, 54.3, 0.12, 20, 0, 0.3], [-1.35, 54.95, 0.15, 9, 0.2, 0.1],
  [-1.6, 55.5, 0.35, 10, 0, 0], [-2.15, 55.92, 0.2, 28, 0, 0.35], [-4.9, 54.8, 0.4, 18, 0, 0], [-5.5, 55.5, 0.5, 20, 0, 0], [-6.4, 55.2, 0.25, 30, 0, 0], [-5.8, 54.6, 0.5, 9, 0, 0], [-6.1, 53.2, 0.3, 14, 0, 0], [-7.0, 52.0, 0.7, 16, 0, 0.2], [-1.9, 49.65, 0.2, 18, 0, 0], [-2.4, 49.4, 0.35, 16, 0, 0.1], [-3.4, 48.85, 0.4, 14, 0, 0.35],
  [1.3, 52.94, 0.12, 9, 0, 0.35], [-3.2, 51.4, 0.15, 12, 0.2, 0.2], [1.0, 51.37, 0.08, 6, 0, 0.2],
], moors: [[-3.9, 50.6, 0.3, 1], [-4.6, 50.55, 0.12, 0.8], [-3.7, 51.12, 0.2, 0.9], [-1.0, 54.4, 0.3, 1], [-2.2, 54.7, 0.5, 0.9], [-3.1, 54.5, 0.25, 0.7], [-3.8, 52.8, 0.5, 0.7], [-2.6, 55.4, 0.6, 0.8], [-4.8, 55.6, 0.9, 0.9], [-5.6, 50.15, 0.14, 0.5], [-6.2, 53.0, 0.3, 0.6], [-6.5, 55.0, 0.4, 0.5]] };

/** The Caribbean. Its `moor` is the dry side of an island (savanna and thorn), and everything else is forest. */
const INDIES_LAND = { hill: 34, squeeze: 0.956, hills: [
  [-76.6, 19.98, 0.42, 190], [-75.9, 20.12, 0.3, 120], [-75.4, 20.1, 0.3, 90], [-74.75, 20.3, 0.35, 120], [-79.9, 21.95, 0.25, 110], [-83.4, 22.65, 0.4, 90],   // Sierra Maestra, Baracoa, Escambray, Pinar del Rio
  [-81.3, 22.7, 0.7, 14], [-78.2, 21.4, 0.8, 16], [-82.6, 21.65, 0.35, 34], [-79.0, 24.5, 1.6, 8], [-76.5, 24.3, 1.6, 8], [-74.0, 23.0, 1.5, 8], [-72.0, 21.8, 0.9, 8], // plains, the Isle of Pines, the Bahamas
  [-76.6, 18.08, 0.25, 180], [-77.6, 18.25, 0.45, 80], [-71.0, 19.05, 0.5, 210], [-72.2, 18.35, 0.35, 150], [-73.9, 18.4, 0.35, 130], [-72.6, 19.6, 0.4, 100], [-70.6, 19.6, 0.35, 90], [-66.4, 18.17, 0.35, 110],
  [-64.7, 18.35, 0.25, 60], [-62.72, 17.35, 0.18, 120], [-62.2, 16.72, 0.15, 110], [-61.67, 16.04, 0.2, 150], [-61.35, 15.42, 0.22, 150], [-61.15, 14.78, 0.2, 150], [-60.98, 13.85, 0.2, 130], [-61.18, 13.27, 0.2, 140], [-61.68, 12.12, 0.17, 100], [-59.55, 13.18, 0.2, 30], [-61.8, 17.1, 0.16, 20], [-61.3, 16.35, 0.14, 14],
  [-61.3, 10.72, 0.3, 90], [-62.3, 10.65, 0.5, 95], [-66.5, 10.45, 0.9, 170], [-73.7, 10.85, 0.5, 220], [-72.5, 9.5, 0.7, 120], [-75.5, 9.6, 0.8, 30], [-79.0, 9.2, 0.6, 60], [-82.3, 9.1, 0.8, 150], [-84.0, 10.0, 0.9, 150], [-84.5, 14.5, 1.4, 60], [-80.8, 25.6, 1.2, 6],
], cliffs: [
  [-75.6, 19.9, 0.35, 20, 0.1, 0.1], [-74.2, 20.1, 0.35, 24, 0.55, 0], [-77.0, 19.88, 0.5, 18, 0, 0.1], [-61.07, 13.82, 0.1, 30, 0, 0.1], [-61.3, 15.5, 0.25, 26, 0, 0.1], [-61.2, 14.85, 0.2, 22, 0, 0.1], [-61.75, 16.1, 0.2, 18, 0, 0.2], [-69.2, 19.3, 0.25, 20, 0.7, 0], [-67.9, 18.1, 0.12, 22, 0.8, 0],
  [-76.3, 17.95, 0.2, 12, 0, 0.2], [-61.6, 10.8, 0.4, 24, 0, 0.1], [-62.6, 10.75, 0.6, 22, 0, 0.1], [-71.7, 12.1, 0.5, 14, 0.2, 0.7], [-68.6, 12.2, 0.7, 10, 0.4, 0.2], [-74.1, 11.32, 0.3, 24, 0, 0.1],
], moors: [[-75.1, 19.92, 0.22, 0.9], [-71.8, 12.0, 0.9, 1], [-68.7, 12.2, 0.8, 1], [-64.0, 11.0, 0.5, 0.8], [-66.9, 17.98, 0.2, 0.7], [-71.3, 17.8, 0.35, 0.8], [-77.2, 17.8, 0.3, 0.6], [-73.2, 21.5, 1.6, 0.5], [-70.0, 11.6, 0.7, 0.9], [-73.2, 19.85, 0.2, 0.7]] };
const join = (a, ...more) => ({ ...a, ...Object.fromEntries(['hills', 'cliffs', 'moors'].map((k) => [k, [a, ...more].flatMap((l) => l[k])])) });
/** The worlds over the ocean, by their ids in WORLDS. */
const FAR_LAND = { indies: { ...join(join(INDIES_LAND, NORTH_LAND), SOUTH_LAND), squeeze: 0 }, africa: join(AFRICA_LAND, ZANJ_LAND), india: join(join(INDIA_LAND, SPICE_LAND), CATHAY_LAND), oceania: { ...OCEANIA_LAND, squeeze: 0 }, antarctica: ANTARCTICA_LAND };
const SEAS = [HOME_LAND, ...Object.values(SEA_LAND)], EUROPE = { hills: SEAS.flatMap((l) => l.hills), cliffs: SEAS.flatMap((l) => l.cliffs), moors: SEAS.flatMap((l) => l.moors) };

const STEP = 48, PATCH = 16;            // the grid of regional character, and the points along one side of a patch of it
const patches = new Map(), blob = (g, lon, lat, squeeze) => { const d = lon - g[0], dx = (d > 180 ? d - 360 : d < -180 ? d + 360 : d) * squeeze, dy = lat - g[1], r = g[2], q = (dx * dx + dy * dy) / (r * r); return q > 14 ? 0 : Math.exp(-q); };
/** Character at one point of the globe: hill, cliff, chalk, red, moor. */
function character(lon, lat, f, k) {
  const far = FAR_LAND[worldOf(lon, lat).id], { hills: HILLS, cliffs: CLIFFS, moors: MOORS } = far || EUROPE, squeeze = far?.squeeze || Math.cos(lat * Math.PI / 180);   // in a world that goes from the ice to the ice it follows the latitude
  const flat = far ? far.hill : 16 + 8 * smooth(47, 43, lat) - (lat > 52 ? 4 * smooth(9, 12, lon) : 0);   // the common height: higher in the south, lower on the Baltic
  let hill = flat, cl = 0, ch = 0, red = 0, moor = 0, ws = 0; if (far?.wall) { cl = far.wall[0]; ws = 0.12; ch = far.wall[1] * ws; red = far.wall[2] * ws; }
  for (const g of HILLS) { const v = blob(g, lon, lat, squeeze); hill = Math.max(hill, g[3] * v); if (g[3] < flat * 0.75 && v > 0.4) hill = Math.min(hill, lerp(flat, g[3], v)); }
  for (const g of CLIFFS) { const v = blob(g, lon, lat, squeeze); if (!v) continue; cl = Math.max(cl, g[3] * Math.min(1, v * 1.35)); const q = v * v + 1e-9; ch += g[4] * q; red += g[5] * q; ws += q; }
  for (const g of MOORS) moor = Math.max(moor, g[3] * Math.min(1, blob(g, lon, lat, squeeze) * 1.3));
  f[k] = hill; f[k + 1] = cl; f[k + 2] = ws ? ch / ws : 0; f[k + 3] = ws ? red / ws : 0; f[k + 4] = moor;
}
/** A patch of the grid, worked out when somebody first stands on it. */
function patch(i, j) {
  const n = PATCH + 1, f = new Float32Array(n * n * 5);
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const g = toGeo((i * PATCH + a) * STEP, (j * PATCH + b) * STEP); character(g.lon, g.lat, f, (b * n + a) * 5); }
  return f;
}
const R = { hill: 0, cliff: 0, chalk: 0, red: 0, moor: 0 };
let li = NaN, lj = NaN, lf = null;
/** Regional character at a point. Returns a shared object: copy what you need. */
export function region(x, z) {
  const S = STEP * PATCH, pi = Math.floor(x / S), pj = Math.floor(z / S);
  if (pi !== li || pj !== lj) { const key = pi * 4096 + pj; lf = patches.get(key); if (!lf) patches.set(key, lf = patch(pi, pj)); li = pi; lj = pj; }
  const u = (x - pi * S) / STEP, v = (z - pj * S) / STEP, i = Math.min(PATCH - 1, u | 0), j = Math.min(PATCH - 1, v | 0), a = u - i, b = v - j;
  const w = (PATCH + 1) * 5, k = j * w + i * 5, m = k + 5, n = k + w, o = n + 5, f = lf, s = (c) => (f[k + c] * (1 - a) + f[m + c] * a) * (1 - b) + (f[n + c] * (1 - a) + f[o + c] * a) * b;
  R.hill = s(0); R.cliff = s(1); R.chalk = s(2); R.red = s(3); R.moor = s(4); return R;
}
/** Bites gullies and buttresses into cliffed shores, in the distances themselves, so that everything agrees. d: the distance without them. */
export function bite(x, z, d) {
  const c = region(x, z).cliff; if (c < 7) return d;
  const n = 1 - Math.abs(noise2(x * 0.045 + 9, z * 0.045) * 2 - 1), m = noise2(x * 0.11, z * 0.11 + 4);
  return d + (n * n * 7 + m * 5) * smooth(7, 15, c) * smooth(26, 12, Math.abs(d));
}
let coves = [];
/** Places [{ x, z }] where the cliffs must open into a beach, so that a boat can land. */
export function setCoves(list) { coves = list; }
/** Local cliff height, with coves where it drops to a beach. */
export function cliffAt(x, z, r) {
  if (r.cliff < 1) return 0;
  const n = noise2(x * 0.0085 + 31, z * 0.0085 + 7), m = noise2(x * 0.034 + 3, z * 0.034 + 71);
  const cove = smooth(0.2, 0.34, n + r.chalk * 0.2 * smooth(18, 30, r.cliff));
  let open = 1;
  for (const c of coves) { const dx = x - c.x, dz = z - c.z, d2 = dx * dx + dz * dz; if (d2 < 4900) open = Math.min(open, smooth(26, 68, Math.sqrt(d2))); }
  return r.cliff * (0.62 + 0.3 * n + 0.34 * m) * cove * open;
}
/** Ground height. d = distance inland (-shoreDist); pass it when already known. */
export function groundHeight(x, z, d = -shoreDist(x, z)) {
  if (d < -60) return -9;
  const r = region(x, z), c = cliffAt(x, z, r);
  if (d <= 0) return Math.max(-9, d * (c > 7 ? 0.5 : 0.22) - 0.12);
  const beach = d < 14 ? Math.min(2.2, d * 0.17) : 2.2;
  let h = lerp(beach, c + 1.4, smooth(1, 8, c)) * (c > 1 ? smooth(0, lerp(9, 3.2, smooth(2, 12, c)), d) : 1);
  const n1 = noise2(x * 0.0042 + 11, z * 0.0042 + 3), n2 = noise2(x * 0.0125, z * 0.0125 + 50), n3 = noise2(x * 0.041 + 70, z * 0.041);
  const rise = smooth(6, 330, d), rough = r.hill > 60 ? 1 - Math.abs(n2 * 2 - 1) : n2;
  h += r.hill * rise * (0.28 + 0.6 * n1 + 0.42 * (rough - 0.4)) + smooth(8, 60, d) * (n2 * 7 * (0.35 + r.hill / 60) + n3 * 1.6 * (0.6 + r.hill / 70)) * 0.8;
  return h;
}
