/**
 * How hard a discovery is, from one to five stars, and what it takes besides its own field of study (`at` in names.js).
 *   1  known at a glance: anybody who sees it understands the page
 *   2  takes a study: without it you draw "some black birds"
 *   3  takes a study, and an earlier page that you can compare it with
 *   4  takes several studies and several earlier pages
 *   5  the same, and a place to solve (a long quest: tales.js). Only these need riddles, drawings and a landing place of their own
 * needs: written as everywhere (G.meets in ../discoveries.js). They decide whether the page can be fully understood; what must be known
 * before a linked find can be found at all stands in relics.js, and counts as well. An earlier page is good enough when it is half
 * understood. The tests hold every discovery to this ladder. The stars themselves are shown only for what has been found, and in letters.
 */
import { merged } from './packs.js';
export const STARS = {
  // places
  tilbury: [1], dover: [1], beachy: [1], needles: [1], halcyon: [1], landsend: [1], bamburgh: [1], lundy: [1],
  reculver: [2], goodwin: [2], harry: [2], durdle: [2], lizard: [2], mount: [2], orford: [2], flamborough: [2], farne: [2], eddystone: [2], whitby: [2], caernarfon: [2],
  catherine: [3, { found: ['reculver'] }], race: [3, { found: ['goodwin'] }], chesil: [3, { found: ['durdle'] }], lyme: [3, { found: ['beachy'] }], dunwich: [3, { found: ['reculver'] }],
  scilly: [3, { found: ['landsend'] }], lindisfarne: [3, { found: ['whitby'] }], bass: [3, { found: ['farne'] }], peel: [3, { found: ['lindisfarne'] }],
  tintagel: [4, { found: ['mount', 'caernarfon'], study: { folk: 3 } }], giants: [4, { found: ['lundy', 'bass'], study: { folk: 2 } }],
  // the Low Countries
  brill: [1], muiden: [1], urk: [2], spoonbill: [2], wad: [3, { found: ['goodwin'] }], brittenburg: [3, { found: ['reculver'] }], edam: [3, { found: ['orford'] }],
  plompe: [4, { found: ['edam', 'dunwich'], study: { globe: 3 } }],
  // living things
  gull: [1], porpoise: [2], puffin: [2], thrift: [2], brent: [2], pups: [2], seafire: [2],
  dolphin: [3, { found: ['porpoise'] }], minke: [3, { found: ['porpoise'] }], shearwater: [3, { found: ['puffin'] }],
  shark: [4, { found: ['seafire', 'porpoise'], study: { globe: 2 } }],
  // sealed pages
  wisps: [2], elmo: [2], bells: [3, { found: ['dunwich'] }], mirage: [3, { found: ['dover'] }], geese: [3, { found: ['brent'] }], aurora: [3, { found: ['elmo'] }],
  ring: [4, { found: ['dunwich', 'orford'], study: { folk: 2 } }],
  // linked finds
  pharos: [3], seadragon: [3], boatgrave: [4, { found: ['reculver'], study: { folk: 2 } }], sunkwood: [4], lyonesse: [4, { study: { globe: 3 } }], garefowl: [4, { study: { folk: 2 } }], dogger: [4, { study: { nature: 3 } }],
  horn: [4],
  // the New World
  yunque: [1], pitons: [1], manatee: [2], pitch: [2], navidad: [3, { found: ['yunque'] }], vieques: [3, { found: ['seafire'] }],
  suncave: [4, { found: ['navidad', 'pitch'], study: { relics: 4 } }], vinland: [4, { found: ['lindisfarne', 'horn'], study: { folk: 3 } }],
  seaclock: [5],
  ...merged('stars'),
};
/** The ladder in words, for the help and the letters. */
export const LADDER = ['', 'Known at a glance', 'Takes a study', 'Takes a study and an earlier page', 'Takes several studies and earlier pages', 'Takes studies, earlier pages and a riddle'];
