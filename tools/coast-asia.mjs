/** What tools/build-coast.mjs changes in Asia, from the Irrawaddy to the Moluccas: rivers and straits that are wide enough to sail, and small islands. The form is that of coast-africa.mjs. */
import { isle } from './coast-east.mjs';
/** Channels: points [lon, lat, half width in world units]. */
export const SPICE_WATER = [
  [[100.6, 13.3, 40], [100.57, 13.52, 24], [100.52, 13.72, 21], [100.5, 13.95, 21], [100.54, 14.15, 21], [100.57, 14.33, 27], [100.58, 14.42, 18]],   // the Chao Phraya up to Ayutthaya
  [[96.35, 16.2, 40], [96.24, 16.5, 25], [96.16, 16.68, 22], [96.1, 16.78, 18]],         // the river of Rangoon
  [[106.75, 9.7, 36], [106.55, 9.95, 22], [106.3, 10.15, 20], [106.05, 10.3, 20]],       // a mouth of the Mekong
  [[102.1, 2.1, 36], [102.21, 2.17, 26]],                                                 // the road of Malacca
  [[103.2, 1.12, 34], [103.6, 1.13, 26], [103.85, 1.17, 25], [104.15, 1.24, 26], [104.6, 1.32, 36]],   // the Straits of Singapore
  [[106.16, -5.9, 34], [106.16, -5.99, 26]],                                              // the bay of Banten
  [[120.5, 14.28, 40], [120.72, 14.42, 36], [120.93, 14.58, 28]],                         // the bay of Manila
];
/** Krakatoa, the two halves of Banda and its fire mountain, Ternate, Tidore, and the rock before Bali. Drawn larger than life. */
export const SPICE_ISLES = [isle(105.42, -6.1, 0.05, 0.045), isle(129.93, -4.58, 0.06, 0.022, 0.3), isle(129.86, -4.49, 0.03, 0.028), isle(127.22, 0.8, 0.105, 0.1), isle(127.24, 0.53, 0.085, 0.09)];
/** Ternate and Tidore stand in the source too, smaller, and in the way of their own likeness (which has 14 points). */
export const spiceDrop = (ring) => { const n = ring.length, x = ring.reduce((a, p) => a + p[0], 0) / n, y = ring.reduce((a, p) => a + p[1], 0) / n; return x > 127.1 && x < 127.46 && y > 0.4 && y < 0.95 && n !== 14; };
