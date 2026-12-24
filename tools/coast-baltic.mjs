/** What tools/build-coast.mjs changes on the coast of the Baltic: channels wide enough for a ship to its harbours, the lagoon of the Vistula, and small islands that the source leaves out. */
import { toWorld, toGeo } from '../js/core/geo.js';
/** An island. r and ry in world units; k: how uneven its shore is. */
const disc = (lon, lat, r, ry = r, turn = 0, k = 0.1) => { const m = toWorld(lon, lat); return Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.2832, q = 1 + k * Math.sin(a * 3 + lon * 9) + k * 0.6 * Math.sin(a * 5 + lat * 7), x = Math.cos(a) * r * q, y = Math.sin(a) * ry * q, g = toGeo(m.x + x * Math.cos(turn) - y * Math.sin(turn), m.z - x * Math.sin(turn) - y * Math.cos(turn)); return [g.lon, g.lat]; }); };
/** Channels: points [lon, lat, half width in world units]. */
export const BALTIC_WATER = [
  [[12.56, 56.12, 44], [12.655, 56.045, 30], [12.69, 55.98, 40]],                                                       // the Sound at Helsingør
  [[12.78, 55.83, 40], [12.74, 55.74, 34], [12.655, 55.705, 27]], [[12.63, 55.7, 30], [12.65, 55.704, 30]], [[12.73, 55.74, 34], [12.79, 55.62, 36], [12.7, 55.5, 44]], // the roads of Copenhagen, and the deep water east of Amager
  [[10.98, 54.02, 34], [10.9, 53.965, 24], [10.83, 53.93, 22], [10.78, 53.905, 24], [10.735, 53.875, 27]],               // the Trave, up to Lübeck
  [[18.85, 54.47, 34], [18.73, 54.405, 26], [18.67, 54.375, 28]],                                                        // the mouth of the Vistula, down to Danzig
  [[19.86, 54.66, 26], [19.97, 54.63, 26], [19.9, 54.55, 38], [19.78, 54.47, 40], [19.62, 54.395, 38], [19.42, 54.33, 34], [19.32, 54.27, 24]], // the lagoon behind the Vistula spit
  [[19.25, 59.2, 40], [18.95, 59.27, 34], [18.72, 59.345, 30], [18.52, 59.375, 28], [18.33, 59.36, 28], [18.2, 59.33, 28], [18.115, 59.32, 30]], // the way in to Stockholm
];
export const BALTIC_ISLES = [
  disc(12.695, 55.907, 19, 13, 0.4),                                    // Hven
  disc(16.795, 57.252, 11, 9, 0.5),             // the Blue Maiden
  disc(15.185, 55.32, 7, 5, 0.3), disc(24.52, 59.57, 12, 7, 0.2),       // Christiansø, Naissaar
  disc(23.565, 59.83, 13, 7, 0.1), disc(18.09, 59.262, 9, 6, 0), disc(17.965, 57.285, 14, 9, 1.2), // Jussarö, Stora Karlsö
];

