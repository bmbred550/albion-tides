/**
 * What tools/build-coast.mjs changes in Oceania. Most islands of the great ocean would be smaller than a ship on this chart, so the small ones of the source are left out, and drawn again
 * larger than life: high islands as one piece, atolls as a ring of low ones with a way into the lagoon. The form is that of coast-africa.mjs. Longitudes run on past 180.
 */
import { isle } from './coast-east.mjs';
/** Channels: points [lon, lat, half width in world units]. */
export const OCEANIC_WATER = [
  [[140.8, -10.75, 40], [141.8, -10.72, 30], [142.4, -10.45, 28], [143.2, -10.1, 32], [144.2, -9.7, 40]],   // Torres's strait
  [[167.4, -44.45, 40], [167.72, -44.56, 20], [167.95, -44.66, 18]],                                        // Piopiotahi, the sound with the waterfalls
  [[178.75, -38.38, 30], [178.4, -38.38, 24]],                                                              // Ūawa
  [[151.6, -33.85, 30], [151.25, -33.85, 17]],                                                              // a harbour with a good many bays
];
const high = (lon, lat, a, b, t) => isle(lon, lat, a * 1.2, (b ?? a) * 1.2, t);
/** A ring of low islands, n of them, and a gap to the west where a ship goes in. r: degrees. */
const atoll = (lon, lat, r = 0.13, n = 5) => Array.from({ length: n }, (_, i) => {
  const step = 5.2 / n, a0 = -2.6 + i * step + 0.09, a1 = a0 + step - 0.18, k = Math.cos(lat * Math.PI / 180), w = 0.011, P = [];
  for (let j = 0; j <= 7; j++) { const a = a0 + (a1 - a0) * j / 7; P.push([lon + Math.cos(a) * (r + w) / k, lat + Math.sin(a) * (r + w)]); }
  for (let j = 7; j >= 0; j--) { const a = a0 + (a1 - a0) * j / 7; P.push([lon + Math.cos(a) * (r - w) / k, lat + Math.sin(a) * (r - w)]); } return P; });
export const HIGH = [
  // the Marianas, the Palaus, Yap, Chuuk, Pohnpei, Kosrae
  high(145.21, 14.15, 0.06, 0.05), high(145.61, 14.93, 0.055, 0.08), high(145.82, 15.24, 0.055, 0.1, -0.3), high(145.78, 18.1, 0.05, 0.07), high(134.58, 7.52, 0.09, 0.2, -0.2), high(134.36, 7.13, 0.035, 0.03), high(134.24, 7.02, 0.025, 0.035), high(134.46, 7.2, 0.025, 0.02), high(138.13, 9.55, 0.07, 0.11, -0.3),
  high(151.75, 7.4, 0.06, 0.05), high(151.98, 7.32, 0.05, 0.04), high(151.87, 7.56, 0.05, 0.04), high(158.2, 6.89, 0.13, 0.11), high(163.0, 5.32, 0.08, 0.07), high(166.93, -0.53, 0.045), high(169.54, -0.86, 0.04),
  // between Melanesia and Samoa
  high(166.88, -11.66, 0.08, 0.06), high(168.83, -12.3, 0.04, 0.03), high(177.07, -12.5, 0.06, 0.035), high(183.8, -13.3, 0.05, 0.06), high(181.86, -14.28, 0.06, 0.05), high(189.3, -14.3, 0.12, 0.045, 0.2), high(190.52, -14.22, 0.07, 0.035), high(190.14, -19.05, 0.09, 0.09), high(181.2, -18.22, 0.055, 0.045), high(178.2, -19.03, 0.2, 0.05, 0.3),
  // Tonga, the Cook Islands
  high(184.82, -21.18, 0.17, 0.075, 0.1), high(186.0, -18.65, 0.09, 0.06), high(185.6, -19.8, 0.03, 0.05), high(185.05, -21.42, 0.04, 0.05), high(200.22, -21.23, 0.065, 0.05), high(202.07, -21.92, 0.06), high(200.24, -18.86, 0.03, 0.035),
  // Tahiti's neighbours, the Australs, Rapa, Mangareva, Pitcairn
  high(210.13, -17.54, 0.065, 0.06), high(209.0, -16.74, 0.05, 0.065), high(208.6, -16.86, 0.065, 0.09), high(208.5, -16.6, 0.05, 0.045), high(208.18, -16.44, 0.035, 0.04), high(208.65, -22.45, 0.04, 0.05), high(210.5, -23.37, 0.06, 0.04), high(215.66, -27.6, 0.05, 0.05), high(225.04, -23.12, 0.045, 0.03), high(229.9, -25.07, 0.05, 0.04),
  // the Marquesas
  high(219.87, -8.87, 0.13, 0.09), high(219.93, -9.4, 0.06, 0.055), high(220.45, -8.92, 0.05, 0.04), high(221.0, -9.76, 0.16, 0.07, 0.1), high(220.92, -9.98, 0.05, 0.06), high(221.37, -10.48, 0.05, 0.08),
  // in the south
  high(167.95, -29.04, 0.045, 0.035), high(159.08, -31.55, 0.025, 0.06, 0.3), high(182.08, -29.27, 0.05, 0.04),
];
export const ATOLLS = [[139.72, 10.0], [143.9, 7.37], [147.03, 7.4, 0.07, 4], [149.2, 7.36], [151.86, 7.43, 0.33, 9], [165.45, 11.6], [167.5, 9.05, 0.28, 7], [169.6, 6.0], [171.25, 7.1], [166.62, 19.29, 0.07, 4], [172.85, 3.15], [173.0, 1.4], [173.85, 0.4], [179.13, -8.5], [188.2, -9.2], [200.22, -18.84, 0.1], [202.6, 1.87, 0.2, 6], [200.65, 3.87],
  [208.18, -16.44, 0.085], [212.4, -15.12, 0.26, 7], [214.4, -16.3, 0.18, 6], [219.05, -18.2, 0.17, 6], [221.2, -14.82, 0.07, 4], [225.04, -23.12, 0.13]];
export const OCEANIC_ISLES = [...HIGH, ...ATOLLS.flatMap((a) => atoll(...a))];
/** The islands of the great ocean itself, all of them drawn above: [west, east, south, north]. */
const OCEAN = [[132, 153.5, 0.3, 21], [153.5, 187, -3, 18], [168, 176, -13.5, -3], [182.2, 199, -23, -3], [180.6, 182.2, -20, -10], [176, 180.6, -15.5, -3], [165.2, 200, -31, -24], [187, 232, -30, 18], [158, 160, -32.5, -30.5]];
/** Asia's corner, and whatever is too small. area: in square units, 7.3 of them to a square kilometre. */
export const oceanicDrop = (ring, area) => { const n = ring.length, x = ring.reduce((a, p) => a + p[0], 0) / n, y = ring.reduce((a, p) => a + p[1], 0) / n; if (x < 130.3 && y > -11) return true; if (n === 14 || n === 16) return false;
  return area < 330 || (OCEAN.some(([w, e, s, t]) => x > w && x < e && y > s && y < t) && !(area > 5500 && y < -13 && x < 190) && !(x > 209.8 && x < 211 && y < -17.3 && y > -18.2 && area > 5000) && !(x < 145.2 && y > 13 && y < 14 && area > 2500)); };
