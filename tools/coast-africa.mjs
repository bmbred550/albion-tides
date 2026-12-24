/** What tools/build-coast.mjs changes on the west of Africa: rivers that a ship can sail up, bays that are wide enough to lie in, and small islands. */
/** Channels: points [lon, lat, half width in world units]. */
export const AFRICAN_WATER = [
  // the Gambia, up to the country of the stone circles
  [[-16.9, 13.5, 46], [-16.55, 13.45, 34], [-16.2, 13.38, 28], [-15.9, 13.42, 24], [-15.6, 13.45, 22], [-15.35, 13.52, 21], [-15.12, 13.48, 21], [-14.98, 13.6, 24]],
  // the river of Benin, through the mangroves to Gwato
  [[4.8, 5.62, 50], [5.02, 5.76, 30], [5.14, 5.86, 24], [5.3, 5.87, 22], [5.38, 5.99, 22], [5.5, 6.12, 30]],
  // the Nzadi, which the Portuguese call the Zaire: past Mpinda to the falls where the ships must turn round
  [[11.9, -6.0, 66], [12.2, -6.03, 48], [12.42, -6.05, 36], [12.68, -6.0, 28], [12.95, -5.93, 24], [13.18, -5.86, 22], [13.38, -5.84, 24]],
  // Table Bay, a little deeper than God made it
  [[18.33, -33.79, 34], [18.42, -33.845, 36]],
  // the lagoon of Langebaan behind Saldanha Bay
  [[17.88, -33.04, 26], [18.0, -33.06, 24], [18.05, -33.13, 17]],
];
const isle = (lon, lat, a, b, t = 0) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 6.2832, k = 1 + 0.12 * Math.sin(q * 3 + lon * 7), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k, f = Math.cos(lat * Math.PI / 180); return [lon + (x * Math.cos(t) - y * Math.sin(t)) / f, lat + x * Math.sin(t) + y * Math.cos(t)]; });
/** Arguin with its old castle, Gorée, the sea bird islands off Lüderitz, Robben Island. Drawn larger than life. */
export const AFRICAN_ISLES = [isle(-16.62, 20.6, 0.028, 0.05, 0.2), isle(-17.36, 14.63, 0.022, 0.036, 0.4), isle(15.02, -26.28, 0.02, 0.03), isle(18.3, -33.72, 0.024, 0.034, 0.2)];
