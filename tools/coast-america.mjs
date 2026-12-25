/** What tools/build-coast.mjs changes on the coasts of America: sounds, straits and harbours that are wide enough to lie in, and small islands. The form is that of coast-africa.mjs. */
import { isle } from './coast-east.mjs';
/** Channels: points [lon, lat, half width in world units]. */
export const AMERICAN_WATER = [
  [[-52.5, 47.555, 36], [-52.63, 47.56, 24], [-52.7, 47.565, 20]],                                                        // the Narrows of St. John's
  [[-75.95, 34.95, 36], [-76.0, 35.08, 28], [-75.88, 35.3, 32], [-75.76, 35.6, 30], [-75.58, 35.82, 26], [-75.56, 35.98, 24]],   // through the banks to Roanoke
  [[-73.85, 40.4, 36], [-74.03, 40.55, 26], [-74.05, 40.68, 24], [-74.03, 40.8, 18]],                                     // the Narrows, and a little way up Hudson's river, which has no Hudson yet
  [[-81.12, 29.9, 36], [-81.28, 29.9, 24]],                                                                               // Saint Augustine, behind its bar
  [[-99.92, 16.66, 36], [-99.9, 16.8, 28], [-99.89, 16.85, 24]],                                                          // the bay of Acapulco
  [[-122.75, 37.76, 36], [-122.5, 37.82, 22], [-122.38, 37.82, 26], [-122.32, 37.65, 24]],                                // the Golden Gate
  [[-114.45, 28.1, 36], [-114.25, 27.95, 30], [-114.2, 27.78, 28]],                                                       // the lagoon of the grey whales
  [[-43.15, -23.12, 36], [-43.15, -22.95, 26], [-43.15, -22.85, 32]],                                                     // the bay of Rio
  [[-48.6, 1.3, 40], [-49.8, 0.55, 34], [-50.5, 0.1, 30], [-51.2, -0.35, 28], [-51.7, -1.0, 26]],                         // the great river
  [[-68.0, -52.42, 40], [-69.0, -52.5, 32], [-69.6, -52.55, 24], [-70.0, -52.66, 28], [-70.4, -52.75, 26], [-70.75, -53.1, 32], [-70.85, -53.65, 26], [-71.2, -53.94, 24], [-71.9, -53.86, 24], [-72.3, -53.62, 23], [-73.0, -53.33, 23], [-73.8, -53.0, 26], [-74.6, -52.72, 34], [-75.3, -52.55, 40]],   // the Strait
  [[-75.8, -49.95, 36], [-75.1, -49.85, 26], [-74.6, -49.6, 24], [-74.25, -49.3, 28]],                                     // a fjord with a glacier at the end of it
  [[-73.4, -51.95, 24], [-72.9, -51.8, 22], [-72.62, -51.62, 24]],                                                        // Last Hope Sound
  [[-74.9, -52.25, 30], [-74.2, -52.15, 24], [-73.4, -51.95, 24]],
];
/** James Bay, which nobody can sail to from here: it is filled in. */
export const AMERICAN_LANDS = [[[-84, 50.8], [-77.5, 50.8], [-77.5, 54], [-84, 54]]];
/** Funk Island, Roanoke, the island of the penguins and the island before Chichén's old harbour. Drawn larger than life. */
export const AMERICAN_ISLES = [isle(-53.18, 49.76, 0.03, 0.02), isle(-75.72, 35.88, 0.02, 0.07, 0.3), isle(-70.57, -52.92, 0.03, 0.022), isle(-88.24, 21.62, 0.02, 0.012)];
