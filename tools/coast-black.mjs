/** What tools/build-coast.mjs changes on the coast of the Black Sea. Sizes in world units, larger than life where a ship should find them. */
import { toWorld, toGeo } from '../js/core/geo.js';

const isle = (lon, lat, a, b = a, turn = 0) => Array.from({ length: 14 }, (_, i) => { const m = toWorld(lon, lat), q = i / 14 * 6.2832, k = 1 + 0.12 * Math.sin(q * 3 + lon * 9), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k, g = toGeo(m.x + x * Math.cos(turn) - y * Math.sin(turn), m.z + x * Math.sin(turn) + y * Math.cos(turn)); return [g.lon, g.lat]; });
export const BLACK_ISLES = [
  isle(30.204, 45.255, 11, 8),        // the island of Achilles
  isle(38.44, 40.965, 6, 4.5),       // the island of Ares, off Giresun
  isle(27.745, 42.655, 10, 5.5, 0.1), // Mesembria, almost an island
  isle(29.05, 41.13, 22, 14, 0.4),     // the middle of the Bosphorus, which is told and not sailed
];
/** The Bosphorus as a ship sails it, from Constantinople to the open sea: [lon, lat, half width]. */
export const BOSPHORUS = [[29.0, 41.03, 20], [29.035, 41.065, 19], [29.065, 41.1, 19], [29.055, 41.14, 20], [29.09, 41.175, 20], [29.12, 41.215, 22], [29.15, 41.26, 26], [29.18, 41.33, 40]];
/** [lon, lat, half width]: water made wide enough for a ship under sail. */
export const BLACK_WATER = [
  BOSPHORUS.slice(-3),                                                                                      // only its mouth, while this chart stands by itself
  [[36.45, 44.95, 34], [36.55, 45.1, 30], [36.58, 45.25, 28], [36.62, 45.38, 28], [36.75, 45.5, 34]],       // the strait of Kerch
  [[31.36, 41.33, 30], [31.41, 41.29, 18]],                                                                // under the cliff of Heraclea
];
