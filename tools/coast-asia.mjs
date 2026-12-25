/** What tools/build-coast.mjs changes in Asia, from the Irrawaddy to the Moluccas and to Japan: rivers and straits that are wide enough to sail, and small islands. The form is that of coast-africa.mjs. */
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

/** China, Korea and Japan. */
export const CATHAY_WATER = [
  [[113.75, 21.85, 44], [113.64, 22.06, 34], [113.585, 22.19, 30]],                       // the road of Macau, in the mouth of the Pearl River
  [[118.3, 24.3, 40], [118.1, 24.36, 30], [117.96, 24.41, 25]],                           // Moon Harbour, behind Amoy
  [[121.9, 30.45, 60], [121.3, 30.4, 46], [120.95, 30.36, 34], [120.7, 30.33, 24]],       // the funnel of Hangzhou, where the river turns round
  [[122.2, 31.35, 44], [121.7, 31.55, 32], [121.2, 31.78, 24]],                           // the Yangtze
  [[122.9, 29.95, 36], [122.5, 29.93, 26]],                                               // Putuo
  [[129.6, 32.66, 34], [129.78, 32.69, 24], [129.855, 32.735, 24]],                       // Nagasaki
  [[129.35, 33.62, 34], [129.6, 33.5, 26], [129.76, 33.42, 24]],                          // the bay of Imari, behind Takashima
  [[130.6, 34.05, 34], [130.86, 33.95, 22], [130.98, 33.94, 20], [131.15, 33.9, 24], [131.5, 33.85, 36]],   // the strait of Shimonoseki
  [[131.5, 33.85, 36], [132.1, 33.95, 28], [132.35, 34.1, 24], [132.43, 34.27, 24]],      // to Miyajima
  [[132.1, 33.95, 28], [132.6, 34.0, 26], [132.95, 34.12, 22], [133.25, 34.23, 22], [133.6, 34.28, 24], [133.85, 34.4, 22], [134.2, 34.45, 26], [134.6, 34.6, 30], [134.95, 34.62, 24], [135.1, 34.58, 28], [135.4, 34.55, 28]],   // the Inland Sea
  [[135.2, 34.45, 34], [135.04, 34.27, 24], [134.9, 34.05, 34]],                          // the strait of Kitan
  [[139.72, 34.95, 34], [139.74, 35.2, 24], [139.8, 35.45, 30]],                          // the bay of Edo
  [[141.4, 38.2, 40], [141.15, 38.3, 26]],                                                // Matsushima
  [[128.9, 34.95, 36], [129.03, 35.06, 24]],                                              // Busan
];
/** Yonaguni, Putuo, Miyajima, Takashima, and the smaller islands on the road from Formosa to Satsuma. Drawn larger than life. */
export const CATHAY_ISLES = [isle(123.0, 24.45, 0.09, 0.05), isle(122.38, 30.0, 0.05, 0.045), isle(132.31, 34.275, 0.05, 0.045, 0.7), isle(129.755, 33.435, 0.04, 0.03)];
export const cathayDrop = (ring) => { const n = ring.length, x = ring.reduce((a, p) => a + p[0], 0) / n, y = ring.reduce((a, p) => a + p[1], 0) / n, near = (u, v, d) => Math.hypot(x - u, y - v) < d; return n !== 14 && (near(123.0, 24.45, 0.1) || near(132.31, 34.28, 0.09) || near(122.38, 30.0, 0.05) || near(129.755, 33.435, 0.06)); };
