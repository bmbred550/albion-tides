/**
 * The crossings: every place where a ship leaves one map for another. Each is a named water at the edge of its map, with a mark on the
 * chart. A ship that is sailed or sent there is asked at once whether she will cross. The voyage itself is told: see west.js, south.js and east.js.
 *   { id, side: the voyage that starts here (SIDES in west.js), out: true on the way out, from, to: ids of WORLDS, gate: { lon, lat, r },
 *     name: of the water, where: for the line under the chart, turn: which way the arrow on the mark points, degrees from north, days: of food to take home,
 *     sea: what lies on the other side, when that is on the same map (the Isthmus of Panama), route: the way home that begins here (ROUTES in west.js) }
 * A new crossing needs a line here, and its panel in G.openOcean (../west.js). What it asks of the ship going out is G.<side>Ready().
 */
import { GATE as WEST } from './west.js';
import { GATE as SOUTH } from './south.js';
import { DOORS } from './east.js';
import { SHORES } from './isthmus.js';

const door = (id) => DOORS.find((d) => d.id === id);

export const CROSSINGS = [
  { id: 'atlantic', side: 'west', out: true, from: 'europe', to: 'indies', gate: WEST.out, name: 'The North Atlantic Ocean', where: 'West of the Isles of Scilly', turn: 250 },
  { id: 'canary', side: 'south', out: true, from: 'europe', to: 'africa', gate: SOUTH.out, name: 'The Canary Sea', where: 'Out past the Pillars, and south along Morocco', turn: 205 },
  { id: 'sargasso', side: 'west', from: 'indies', to: 'europe', gate: WEST.home, route: 'home', name: 'The Sargasso Sea', where: 'North-east of the islands, far out', turn: 60, days: 40 },
  { id: 'banks', side: 'west', from: 'indies', to: 'europe', gate: WEST.banks, route: 'bankshome', name: 'The Grand Banks', where: 'East of Newfoundland, where the cod is', turn: 90, days: 24 },
  { id: 'brazil', side: 'west', from: 'indies', to: 'europe', gate: WEST.brazil, route: 'brazilhome', name: 'The Brazil Current', where: 'East of Salvador, out of sight of the land', turn: 20, days: 50 },
  { id: 'nombre', side: 'isthmus', from: 'indies', to: 'indies', sea: 'the South Sea', gate: SHORES.north, name: 'The Isthmus, from the north', where: 'East of Nombre de Dios, where the forest comes down to the water', turn: 190, days: 24 },
  { id: 'pearls', side: 'isthmus', from: 'indies', to: 'indies', sea: 'the Caribbean', gate: SHORES.south, name: 'The Isthmus, from the south', where: 'In the Gulf of Panama, east of the city', turn: 10, days: 24 },
  { id: 'tropic', side: 'south', from: 'africa', to: 'europe', gate: SOUTH.home, name: 'The Tropic of Cancer', where: 'Off the desert, in the north of the map', turn: 0, days: 18 },
  { id: 'southatlantic', side: 'south', from: 'africa', to: 'europe', gate: SOUTH.helena, name: 'The South Atlantic Ocean', where: 'North-west of the Cape. The way home is by Saint Helena', turn: 315, days: 16 },
  { id: 'indian', side: 'monsoon', out: true, from: 'africa', to: 'india', gate: door('malindi'), name: 'The Indian Ocean', where: 'East of Malindi, out of sight of the land', turn: 65 },
  { id: 'arabian', side: 'monsoon', out: true, from: 'africa', to: 'india', gate: door('sur'), name: 'The Arabian Sea', where: 'Off the last corner of Arabia, beyond Muscat', turn: 110 },
  { id: 'laccadive', side: 'monsoon', from: 'india', to: 'africa', gate: door('malabar'), name: 'The Laccadive Sea', where: 'West of Calicut', turn: 265, days: 24 },
];
