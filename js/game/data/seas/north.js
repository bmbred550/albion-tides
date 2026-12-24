/**
 * The Northern Seas: from the Hebrides to the Skaw, and from the Elbe to Stad (CHARTS.north in js/core/geo.js), and what stands on the
 * Scottish side of the chart of England. Real places at their real positions. What is real and what is invented: docs/GAME_DESIGN.md.
 * This file is the model for a sea of your own; docs/ADDING_CONTENT.md explains every key.
 */
import * as finds from './north-finds.js';
import * as howe from './north-tale.js';
import { ADVENTURES } from './north-adventures.js';
const REGIONS = {
  hebrides: { name: 'The Sea of the Hebrides', danger: 2, rough: 3, at: [-7.6, 57.4], haunts: [[-6.6, 56.5], [-7.9, 58.0], [-5.95, 58.4]] },
  orkney: { name: 'The Northern Isles', danger: 2, rough: 3, at: [-2.0, 59.35], haunts: [[-2.3, 59.45], [-3.7, 58.85], [-0.6, 59.9]] },
  faroe: { name: 'The Faroe Banks', danger: 1, rough: 4, at: [-5.4, 61.2], haunts: [[-5.6, 61.6], [-7.5, 61.2]] },
  forties: { name: 'The Long Forties', danger: 2, rough: 2, at: [1.4, 57.6], haunts: [[1.4, 57.6], [0.2, 57.0], [2.8, 58.7]] },
  norway: { name: 'The Norwegian Skerries', danger: 2, rough: 3, at: [4.0, 60.6], haunts: [[4.4, 59.6], [4.2, 61.3], [5.0, 58.6]] },
  jutland: { name: 'The Jutland Bank', danger: 3, rough: 2, at: [7.0, 57.2], haunts: [[7.4, 57.4], [6.9, 56.4], [8.8, 57.8]] },
  bight: { name: 'The German Bight', danger: 2, rough: 1, at: [7.3, 54.5], haunts: [[7.2, 54.6], [6.9, 53.95], [7.9, 55.2]] },
};
export const NORTH = {
  chart: 'north', regions: REGIONS,
  sights: finds.SIGHTS, relics: [...finds.RELICS, howe.RELIC], secrets: finds.SECRETS, wildlife: finds.WILDLIFE, names: { ...finds.names, maeshowe: howe.NAME }, stars: { ...finds.stars, maeshowe: [5] }, leads: finds.leads, told: finds.told, idle: finds.idle,
  seeks: [...finds.seeks, howe.SEEK], tales: { shortday: howe.TALE }, pages: howe.PAGES, sites: { maeshowe: howe.SITE }, sets: finds.sets, landings: finds.landings, adventures: ADVENTURES, fishing: finds.fishing, categories: finds.categories, looks: finds.looks, lookSays: finds.lookSays,
  regionAt(lon, lat) {
    if (lon > 6 && lat < 55.7) return 'bight';
    if (lon > 6 && lat < 58) return 'jutland';
    if (lat > 60.6 && lon < -2) return 'faroe';
    if (lon < -5) return 'hebrides';
    if (lon < 0.2 && lat > 58.3) return 'orkney';
    if (lon > 3.2 && lat > 58) return 'norway';
    return 'forties';
  },
  flags: { hebrides: ['scotland', 'ireland', 'flanders'], orkney: ['scotland', 'flanders', 'hansa'], faroe: ['denmark', 'flanders', 'england'], forties: ['scotland', 'flanders', 'denmark', 'hansa'], norway: ['denmark', 'hansa', 'scotland'], jutland: ['denmark', 'hansa', 'flanders'], bight: ['hansa', 'hansa', 'flanders', 'denmark'] },
  sheet: { roses: [[1.2, 57.4], [-6.9, 60.6], [7.2, 55.4]], lands: [['SCOTLAND', -4.2, 57.1], ['NORWAY', 7.9, 60.7], ['JUTLAND', 9.0, 56.3], ['SAXONY', 9.2, 53.45]] },
  /** Languages: flemish and danish are in speech.js, and the Baltic and the Elbe speak this one. */
  speech: { german: { name: 'German', flags: ['hansa'], land: [{ west: 6.6, east: 21.3, south: 53, north: 54.95 }, { west: 20.6, east: 28.2, south: 55, north: 59.65 }], text: 'Low German, the language of the Hansa from the Elbe to Riga.', first: 'German. The end of the sentence is where they keep the news.' } },
  goods: {
    trainoil: { name: 'Train oil', cat: 'stores', base: 38, depth: 60, from: ['norway', 'faroe', 'orkney'], icon: 'barrel' },
    hbeer: { name: 'Hamburg beer', cat: 'drink', base: 30, depth: 60, from: ['bight', 'jutland'], icon: 'barrel' },
  },
  trade: {
    from: { herring: ['orkney', 'forties', 'jutland'], stockfish: ['norway', 'faroe', 'orkney'], wool: ['hebrides', 'orkney', 'faroe'], hides: ['hebrides'], timber: ['norway'], tar: ['norway', 'jutland'], hemp: ['bight', 'jutland'], aqua: ['hebrides'], amber: ['jutland', 'bight'], furs: ['norway'], linen: ['bight'], copper: ['bight'], coal: ['forties'] },
    wants: { beer: ['norway', 'orkney', 'faroe', 'jutland'], broadcloth: ['norway', 'bight', 'jutland', 'hebrides'], knives: ['hebrides', 'orkney', 'norway', 'faroe'], pewter: ['bight', 'norway'], books: ['bight', 'forties'] },
  },
  /** Starting points of the test captain, in the form of POINTS in rowen.js. */
  rowen: [
    { id: 'edinburgh', title: 'Ashore in Edinburgh', tests: 'The Scottish city, and what it says of the north', at: 'city', pos: [-3.165, 55.995], date: [1589, 5, 20, 9.5], levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, days: 14, gold: 1500, pages: [{ stars: 1 }, 'farne', 'bamburgh'], tools: ['lead', 'staff'],
      tries: ['Eat what everybody else is eating in the Drowned Herring: an islander draws you a map in the gravy.', 'Read the stones in the floor of St Giles\', and hear the regent on babies and runes.', 'Cast off from the Shore, open the chart, and tap a place in the Norse Seas.'] },
    { id: 'aberdeen', title: 'Ashore in Aberdeen', tests: 'The grey city, and the goose that grew on a tree', at: 'city', pos: [-2.045, 57.14], date: [1589, 5, 26, 9.5], levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, days: 18, gold: 1500, pages: [{ stars: 1 }, 'brent', 'farne'], tools: ['lead', 'staff'],
      tries: ['Go into King\'s College, under the stone crown, and show the regent your page of the brent goose.', 'Buy the whole room a drink at the Reluctant Salmon.', 'Read the old skippers\' stones in St Nicholas\'.'] },
    { id: 'bergen', title: 'Ashore in Bergen', tests: 'The Norwegian city, the Hansa, and a letter on a stick', at: 'city', pos: [5.27, 60.4], date: [1589, 6, 10, 9.5], levels: 6, skills: 3, study: 4, speech: { danish: 4 }, ship: 'pinnace', upgrades: 1, days: 20, gold: 1500, pages: [{ stars: 1 }, 'farne', 'bamburgh'], tools: ['lead', 'staff'],
      tries: ['Buy the stick with the cuts from Nils on the quay, and take it to the College in Edinburgh one day.', 'Ask for the smoke test in the Kontor of the Hansa.', 'Read the old ledgers there: they ring water to search on your chart.'] },
    { id: 'hamburg', title: 'Ashore in Hamburg', tests: 'The city on the Elbe, and the pirate\'s cup', at: 'city', pos: [9.96, 53.545], date: [1589, 9, 12, 9.5], levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, days: 20, gold: 1500, pages: [{ stars: 1 }, 'farne', 'bamburgh'], tools: ['lead', 'staff'],
      tries: ['Try the pirate\'s cup in the Upright Anchor.', 'Read the painted shields in St Nicholas\'.', 'Learn some German at the Johanneum.'] },
    { id: 'orkney', title: 'Off Orkney', tests: 'Stones, birds, a mill under the sea, and the wreck of the Armada', at: 'sea', pos: [-2.55, 59.2], date: [1589, 6, 14, 13], levels: 8, skills: 4, study: 6, ship: 'pinnace', upgrades: 2, days: 40, gold: 1200, pages: [{ stars: 2 }, 'race', 'mousa'], without: ['kirkwall', 'brodgar', 'callanish', 'kilda', 'bonxie'], letters: ['watchman'],
      tries: ['Open the chart. The places here are ringed, and a tap sails you there. The great red church is the nearest.', 'Mousa and the Farne Islands are in the Rutter, so the story of the Great Griffin has opened. Look for a mast in a cliff on Fair Isle.', 'Read the letter from the night watchman. It is June. Sail north past Shetland, and be on deck at midnight.', 'Watch for a black fin off Shetland, and for a brown bird that robs the others.'], set: (G) => { for (const id of ['kirkwall', 'brodgar', 'callanish', 'kilda', 'swelkie', 'faroes', 'staffa']) G.openArea(id, 'rumour'); } },
    { id: 'shortday', title: 'Five stars: the letter from Orkney', tests: 'The second long riddle quest, from its first step', at: 'sea', pos: [-3.45, 58.99], date: [1589, 9, 20, 11], levels: 8, skills: 4, study: 6, ship: 'pinnace', upgrades: 2, days: 40, gold: 900, pages: [{ stars: 2 }, 'brodgar', 'mousa'], letters: ['shortday'], tale: { step: 0, pages: [] },
      tries: ['Open the letter at the top of the screen, and answer its rhyme with a page of the Rutter.', 'Sail to Mousa for what the garrison left, then name the harbour.', 'Land there, and walk to the hollow hill.'] },
    { id: 'howe', title: 'Five stars: inside the howe', tests: 'The place to solve under the green hill', at: 'sea', pos: [-3.33, 58.945], date: [1589, 9, 20, 11], levels: 8, skills: 4, study: 6, ship: 'pinnace', upgrades: 2, days: 40, gold: 900, pages: [{ stars: 2 }, 'brodgar', 'mousa'], letters: ['shortday'], tale: { step: 3, pages: ['stick', 'count'] },
      tries: ['Go ashore at Hamnavoe, and choose the way to the hollow hill.', 'Look at everything first. There are three things to solve: a chest, a light and a door.', 'The notebook at the top gives hints, if you think it over. All the answers are on the review page.'] },
    { id: 'fjords', title: 'Before the Pulpit', tests: 'The Norwegian fjords', at: 'sea', pos: [5.85, 59.06], date: [1589, 5, 20, 11], levels: 8, skills: 4, study: 6, ship: 'pinnace', upgrades: 2, days: 40, gold: 1200, pages: [{ stars: 2 }, 'whitby', 'lindisfarne'], without: ['lysefjord', 'folgefonna', 'seaeagle'],
      tries: ['Sail into the narrow fjord to the east and look up.', 'The ice is in the Hardanger Fjord, and the church with the snakes is at the far end of the Sogne Fjord. A tap on the chart sails you there.', 'Lindisfarne is in the Rutter, so the carved church can be fully understood. Without it the page stays half known.'], set: (G) => { for (const id of ['lysefjord', 'folgefonna', 'urnes', 'skaw']) G.openArea(id, 'rumour'); } },
    { id: 'redrock', title: 'Off the red rock', tests: 'The German Bight, and the pirate\'s last mast', at: 'sea', pos: [7.6, 54.3], date: [1589, 9, 3, 12], levels: 9, skills: 5, study: 6, speech: { german: 6 }, ship: 'pinnace', upgrades: 2, days: 40, gold: 1200, pages: [{ stars: 1 }, 'reculver', 'dunwich'], without: ['heligoland', 'rungholt', 'marienhafe', 'ambershore', 'skaw'], letters: ['goldmast'],
      tries: ['Draw the red rock with the spyglass. The tower and the drowned town are linked to it.', 'Then draw Rungholt, on the mudflats to the north-east. When both pages are understood, a story opens.', 'Read the carpenter\'s letter, and find the steeple that is too big for its village.'], set: (G) => { for (const id of ['heligoland', 'rungholt', 'ambershore', 'skaw']) G.openArea(id, 'rumour'); } },
  ],
};
