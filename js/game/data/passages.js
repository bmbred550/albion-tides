/**
 * How a ship gets from one chart to another. Used both ways. The logic is in ../passages.js.
 *   charts: the two charts    names: { chart: what the lookout calls it }    ask: { chart: the words on the button for a ship on that chart }
 * A seam (seam: true) is a line where one chart takes over from the other: the ship is at the same place on the globe before and after,
 * and no time passes. The line follows from `claims` in CHARTS (js/core/geo.js). at: [[lon, lat], ...] good places to cross it, in open water.
 * A gate (no seam) is a longer way that is not drawn: ends: { chart: { at: [lon, lat], r: how near (world units), heading: of a ship that
 * comes out there, radians } }, days: how long it takes, stores (the button for buying food and water half way), title, text: { chart: what is told to a ship that sets out from it }.
 */
import { all } from './packs.js';
export const PASSAGES = [
  { id: 'north', charts: ['home', 'north'], seam: true, names: { home: 'the Seas of England', north: 'the Norse Seas' }, ask: { home: 'On, into the Norse Seas', north: 'South, into English waters' },
    at: [[-1.2, 56.2], [0.8, 56.2], [2.8, 56.2], [4.8, 56.2], [6.15, 55.7], [6.15, 54.9], [6.15, 54.1], [-6.75, 56.2]] },
  ...all('passages'),
];
