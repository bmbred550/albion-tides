/** Antarctica: coast and ice, and so far nothing else. No harbour, no people, no ships, and no finds: the page is still blank. In the form of ./north.js. */
const REGIONS = {
  drakesea: { name: 'The Drake Passage', danger: 0, rough: 4, at: [-66, -61], haunts: [[-66, -61], [-58, -60.4], [-72, -62.6]] },
  weddell: { name: 'The Weddell Sea', danger: 0, rough: 2, at: [-42, -69], haunts: [[-42, -69], [-32, -74], [-50, -66]] },
  bellingshausen: { name: 'The Bellingshausen Sea', danger: 0, rough: 3, at: [-84, -68], haunts: [[-84, -68], [-76, -67], [-94, -69.4]] },
  amundsen: { name: 'The Amundsen Sea', danger: 0, rough: 3, at: [-116, -70.4], haunts: [[-116, -70.4], [-106, -70], [-130, -71.6]] },
  rosssea: { name: 'The Ross Sea', danger: 0, rough: 2, at: [-176, -73.6], haunts: [[-176, -73.6], [174, -74.6], [-164, -75.4]] },
  adelie: { name: 'The Windy Coast', danger: 0, rough: 4, at: [140, -63.6], haunts: [[140, -63.6], [152, -66], [122, -63.6]] },
  davis: { name: 'The Sea of the Long Shelf', danger: 0, rough: 3, at: [86, -63], haunts: [[86, -63], [104, -62.4], [74, -66]] },
  haakon: { name: 'The Sea Below Africa', danger: 0, rough: 3, at: [14, -66], haunts: [[14, -66], [40, -65.6], [-6, -67.4]] },
  southern: { name: 'The Southern Ocean', danger: 0, rough: 4, at: [-150, -61], haunts: [[-150, -61], [60, -60], [170, -61]] },
};
const regionAt = (lon, lat) => {
  if (lon > -76 && lon < -50 && lat > -63) return 'drakesea';
  if (lat > -62 || (lat > -65 && (lon < -80 || lon > 160))) return 'southern';
  if (lon < -150 || lon > 165) return 'rosssea'; if (lon < -101) return 'amundsen'; if (lon < -57 - Math.max(0, -64 - lat) * 0.9) return 'bellingshausen'; if (lon < -18) return 'weddell';
  return lon < 50 ? 'haakon' : lon < 110 ? 'davis' : 'adelie';
};
const SHEET = { roses: [[-150, -60], [30, -61], [118, -60]], lands: [['TERRA AUSTRALIS', 45, -83], ['nondum cognita', 100, -83.4], ['The South Shetlands', -57, -61.4, 1], ['The South Orkneys', -44, -59.4, 1]] };
/** Two places for Rowen (../rowen.js): before the crossing, and behind it. */
const BASE = { at: 'sea', date: [1592, 1, 8, 11], levels: 11, skills: 5, study: 7, ship: 'race', upgrades: 2, days: 60, gold: 2600, fame: 1400, voyages: 60, tools: 'all', speech: { spanish: 13 } };
const opened = (more = {}) => (G, s) => { const d = Math.floor(s.day); s.west.open = d - 300; s.west.crossings = 1; if (more.there) Object.assign(s.antarctic, { open: d - 9, crossings: 1, ways: ['drake'], maps: ['antarctica'] }); };
const ROWEN = [
  { ...BASE, id: 'drake', title: 'South of Cape Horn', tests: 'The Drake Passage: the crossing to Antarctica, and its little game', pos: [-66.4, -55.6], tries: ['Sail to the blue mark, a little to the south-east, and say yes.', 'Look at each wave, and listen to Inés. Then run, take it on the shoulder, or lie to.', 'In "Rowen", set the season to summer, which is winter down there, or his Spanish to 0, and do it once more.'], set: opened() },
  { ...BASE, id: 'antarctica', title: 'Antarctica', tests: 'The new map: coast and ice, and nothing else yet', pos: [-61.2, -61.4], tries: ['Sail south to the ice, or tap a coast on the chart and let the helmsman do it.', 'The chart has the pole in the middle, so north is always outwards. The compass follows it.', 'The way back is the Drake Passage, the blue mark.'], set: opened({ there: true }) },
];
export const ANTARCTICA = { chart: 'antarctica', goal: ['Antarctica', 'Nobody has drawn this coast. The Drake Passage leads back to Cape Horn'], regions: REGIONS, regionAt, flags: {}, sheet: SHEET, rowen: ROWEN };
