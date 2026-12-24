/** What tools/build-coast.mjs changes from the Seine to the Pillars of Hercules: three rivers that a ship can sail up, and small islands. */
/** Channels: points [lon, lat, half width in world units]. */
export const WESTERN_WATER = [
  // the Seine, from its mouth past Rouen up to Paris, with its great bends
  [[0.05, 49.43, 60], [0.22, 49.43, 44], [0.38, 49.455, 30], [0.52, 49.48, 25], [0.6, 49.445, 23], [0.7, 49.5, 22], [0.78, 49.53, 22], [0.86, 49.49, 22], [0.83, 49.43, 22], [0.93, 49.4, 22], [1.0, 49.44, 22], [1.075, 49.435, 24], [1.05, 49.36, 21], [0.99, 49.3, 21], [1.1, 49.29, 21], [1.2, 49.31, 21],
    [1.27, 49.24, 21], [1.38, 49.255, 21], [1.45, 49.17, 21], [1.5, 49.08, 21], [1.6, 49.06, 21], [1.7, 49.0, 21], [1.8, 48.985, 21], [1.92, 48.99, 21], [2.05, 48.98, 21], [2.14, 48.96, 21], [2.17, 48.89, 21], [2.25, 48.93, 21], [2.33, 48.91, 21], [2.27, 48.85, 21], [2.31, 48.835, 21], [2.352, 48.85, 26], [2.39, 48.84, 18]],
  // the Guadalquivir, up to Seville
  [[-6.45, 36.76, 44], [-6.36, 36.8, 34], [-6.31, 36.88, 26], [-6.21, 36.92, 23], [-6.17, 37.0, 22], [-6.08, 37.05, 22], [-6.09, 37.14, 22], [-6.01, 37.2, 22], [-6.06, 37.27, 22], [-6.02, 37.33, 22], [-6.0, 37.375, 27], [-5.99, 37.41, 20]],
  // the bar and the pool of the Tagus
  [[-9.4, 38.62, 60], [-9.27, 38.665, 40], [-9.18, 38.68, 30], [-9.11, 38.7, 40], [-9.04, 38.76, 55]],
];
const isle = (lon, lat, a, b, t = 0) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 6.2832, k = 1 + 0.13 * Math.sin(q * 3 + lon * 9), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k; return [lon + (x * Math.cos(t) - y * Math.sin(t)) / 0.77, lat + x * Math.sin(t) + y * Math.cos(t)]; });
/** Islands that the source leaves out, half width and height in degrees of latitude: the Berlengas, the Cies, Sisargas, the rock of Cordouan. */
export const WESTERN_ISLES = [isle(-9.51, 39.415, 0.02, 0.014, 0.5), isle(-9.545, 39.475, 0.007, 0.006), isle(-8.905, 42.225, 0.009, 0.026, -0.1), isle(-8.845, 43.36, 0.012, 0.009), isle(-1.173, 45.586, 0.009, 0.007)];
