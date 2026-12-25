/** What tools/build-coast.mjs changes on the east of Africa, in Arabia and in India: harbours that are wide enough to lie in, and small islands. The form is that of coast-africa.mjs. */
/** Channels: points [lon, lat, half width in world units]. */
export const ZANJ_WATER = [
  [[34.95, -20.18, 40], [34.78, -20.17, 30], [34.68, -20.12, 22]],                    // Sofala, behind its bar
  [[39.75, -8.92, 40], [39.56, -8.94, 30], [39.4, -8.98, 20]],                        // Kilwa
  [[39.85, -4.1, 36], [39.72, -4.08, 26], [39.6, -4.03, 20]],                         // Mombasa, the creek behind the island
  [[40.3, -3.2, 36], [40.17, -3.2, 26]],                                              // the bay of Malindi
  [[58.66, 23.72, 34], [58.6, 23.64, 24]],                                            // the cove of Muscat between its rocks
  [[43.1, 12.8, 34], [43.32, 12.55, 34], [43.5, 12.35, 36]],                          // the Gate of Tears
];
export const INDIAN_WATER = [
  [[73.68, 15.48, 36], [73.8, 15.5, 26], [73.87, 15.5, 24], [73.95, 15.51, 18]],      // the Mandovi up to Goa
  [[75.62, 11.25, 36], [75.73, 11.25, 24]],                                           // the open road of Calicut
  [[76.08, 9.97, 34], [76.24, 9.97, 24], [76.3, 10.08, 20]],                          // the lagoon of Cochin
  [[72.72, 18.86, 34], [72.88, 18.92, 28], [72.98, 18.98, 24]],                       // the great bay behind Bombay
  [[79.75, 6.95, 34], [79.82, 6.95, 22]],                                             // Colombo
  [[88.1, 21.3, 40], [88.15, 21.7, 28], [88.1, 22.0, 24]],                            // the Hooghly, a little way
  [[88.75, 21.3, 36], [88.8, 21.7, 26], [88.9, 21.95, 20]],                           // a creek of the tiger forest
];
export const isle = (lon, lat, a, b, t = 0) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 6.2832, k = 1 + 0.12 * Math.sin(q * 3 + lon * 7), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k, f = Math.cos(lat * Math.PI / 180); return [lon + (x * Math.cos(t) - y * Math.sin(t)) / f, lat + x * Math.sin(t) + y * Math.cos(t)]; });
/** Mozambique, Hormuz, Aldabra, Perim in the Gate of Tears. Drawn larger than life. */
export const ZANJ_ISLES = [isle(40.8, -15.03, 0.022, 0.05, 0.5), isle(56.48, 27.06, 0.06, 0.05), isle(46.35, -9.42, 0.12, 0.06, 0.1)];
/** Elephanta, the islands of black pillars off Malpe, and the rock beyond Cape Comorin. */
export const INDIAN_ISLES = [isle(72.95, 18.955, 0.022, 0.018), isle(74.6, 13.38, 0.02, 0.045, 0.1), isle(77.6, 8.0, 0.012, 0.01)];
