/**
 * How discoveries are ordered, in two ways. SORTS is what a thing is, and the Rutter is laid out by it, as the lists of old voyage games are.
 * CATEGORIES is where it belongs: the waters, whose chapter opens them, and what one can do there. The Rutter does not show it.
 * A new kind of find (`kind`) needs a word in one of the lists of SORTS, or a find its own `sorted: 'relics'`; a test says which are missing.
 */
import { merged } from './packs.js';
export const CATEGORIES = {
  coast: { name: 'The coast', icon: 'chart', text: 'Capes, cliffs, islands, and water that kills ships.' },
  works: { name: 'Old works', icon: 'castle', text: 'What people built, and what the sea has left of it.' },
  low: { name: 'The Low Countries', icon: 'harbour', text: 'East of the old edge of the chart. Barnaby wrote on the first page: "Flat. Look twice."' },
  living: { name: 'Living things', icon: 'leaf', text: 'Blank pages for beasts, birds and flowers. Nobody can tell you where and when to look, but people talk.' },
  ...merged('categories'),
  west: { name: 'The New World', icon: 'globe', far: true, text: 'Barnaby left these pages empty. He wrote only one line on the first of them: "Somebody will have to go."' },
  wonders: { name: 'Sealed pages', icon: 'moonstar', text: 'Barnaby left these glued shut. They are things that a ship can sail straight past.' },
};
export const CATEGORY_IDS = Object.keys(CATEGORIES);
/** Sights are sorted by their `kind`, unless they say otherwise with `cat`. */
const WORKS = ['Fortress', 'Sea mark', 'Lighthouse', 'Abbey isle', 'Abbey', 'Ruin', 'Holy isles', 'Holy island', 'Wreck'];
export const sightCat = (s) => s.cat || (WORKS.includes(s.kind) ? 'works' : 'coast');

export const SORTS = {
  sites: { name: 'Historic sites', icon: 'castle', text: 'Castles, tombs, standing stones, and towns where nobody lives any more.', kinds: ['Fortress', 'Castle', 'Tower', 'Palace', 'Ruin', 'Ruins', 'Standing stones', 'Stone rings', 'Ship of stones', 'Drowned city', 'Drowned town', 'Drowned fields', 'City', 'Lost city', 'Stone city', 'Pyramid', 'Tombs', 'House of the dead', 'Graves', 'Grave', 'Grave of a king', 'Burial mound', 'Cairn', 'Earthwork', 'Wonder of the World', 'Lighthouse', 'Stone gate', 'Stone pillars', 'Quarry', 'Eel traps'] },
  holy: { name: 'Religious buildings', icon: 'church', text: 'Abbeys, temples and shrines, and the ground that people take off their shoes for.', kinds: ['Abbey', 'Abbey isle', 'Bell tower', 'Monastery', 'Monasteries', 'Temple', 'Cave temple', 'Pagoda', 'Shrine', 'Holy place', 'Holy island', 'Holy isles', 'Holy cave', 'Oracle', 'Marae', 'Sanctuary'] },
  relics: { name: 'Relics and treasure', icon: 'urn', text: 'Things that somebody made, and lost, or hid: ships, tools, gold.', kinds: ['Wreck', 'Wrecks', 'Wreck of the Armada', 'Ship', 'Craft', 'Ship\'s horn', 'Engine of the monks', 'Instrument', 'Chart', 'Stone money', 'Workshop'] },
  art: { name: 'Works of art', icon: 'quill', text: 'Painted, carved or drawn, by people who mostly did not sign it.', kinds: ['Painted cave', 'Cave painting', 'Rock painting', 'Drawing', 'Sign', 'Carving', 'Carvings', 'Statue', 'Statues', 'Monument', 'Inscription'] },
  fossils: { name: 'Fossils', icon: 'fossil', text: 'Animals and trees that have turned to stone, or very nearly.', kinds: ['Monster in stone', 'Oldest life', 'Drowned forest'] },
  plants: { name: 'Plants', icon: 'leaf', text: 'Flowers and trees. They stand still, which is kind of them.', kinds: ['Wild flower', 'Plant', 'Tree', 'Forest', 'Garden'] },
  birds: { name: 'Birds', icon: 'bird', text: 'Blank pages for birds. Nobody can tell you where and when to look, but people talk.', kinds: ['Bird', 'Seabird', 'Sea bird', 'Sea duck', 'Water bird', 'Marsh bird', 'Game bird', 'Great bird', 'Bird of prey', 'Bird of passage', 'Winter visitor', 'Wildlife'] },
  beasts: { name: 'Large animals', icon: 'paw', text: 'Everything on land that is larger than the ship\'s cat.', kinds: ['Beast', 'Antelope', 'Ape', 'Cat'] },
  small: { name: 'Small animals', icon: 'lizard', text: 'Whatever crawls, creeps, glows or sits under a stone. Some of them are not so small.', kinds: ['Reptile', 'Lizard', 'Insect', 'Crab', 'Arthropod', 'Cave salamander'] },
  sealife: { name: 'Sea life', icon: 'fish', text: 'Whales, fish, seals and turtles, and other things that look at the ship from below.', kinds: ['Whale', 'Sea beast', 'Seal', 'Turtle', 'Fish', 'Great fish', 'Shark', 'Mollusc', 'Marvel of the sea', 'Reef'] },
  towns: { name: 'Ports and settlements', icon: 'harbour', text: 'Harbours and villages, and what people do there all day.', kinds: ['Harbour', 'Port', 'Town', 'Island city', 'Village', 'Landing', 'Landfall', 'Whalers', 'Fishery', 'Custom', 'Ceremony', 'Den of pirates'] },
  land: { name: 'Geography', icon: 'globe', text: 'Capes, mountains, islands and rivers, and water that kills ships.', kinds: ['Natural wonder', 'Cape', 'Headland', 'Cliff', 'Cliffs', 'Sea stacks', 'Rock', 'Rocks', 'Island', 'Islands', 'Mountain', 'Mountains', 'Holy mountain', 'Volcano', 'Glacier', 'Icebergs', 'Fjord', 'Strait', 'River', 'River mouth', 'Waterfall', 'Gorge', 'Dunes', 'Cave', 'Sea cave', 'Sea mark', 'Hazard', 'Crater', 'Lost country', 'Spring', 'Depth', 'Whirlpools', 'Tide', 'Wonder', 'Curiosity'] },
  sky: { name: 'Sky and weather', icon: 'moonstar', text: 'Lights, stars and storms, and the houses of those who watch them.', kinds: ['Observatory', 'Vision', 'Marvel'] },
  tales: { name: 'Folklore', icon: 'speech', text: 'Places that somebody tells a story about. It may even be true.', kinds: ['Legend', 'Whirlpool', 'Witches\' island', 'Memory', 'Mystery', 'Fires'] },
  sealed: { name: 'Sealed pages', icon: 'letter', text: 'Pages that Barnaby glued shut, and pages that other pages lead to. When you have found what belongs on one, it goes to its own kind.', kinds: [] },
};
export const SORT_IDS = Object.keys(SORTS);
const BY_KIND = Object.fromEntries(SORT_IDS.flatMap((id) => SORTS[id].kinds.map((k) => [k, id])));
/** Finds whose `kind` says too little, or something else. */
const APART = {
  // it stands on the page under its trade, but it is something else
  reculver: 'holy', brill: 'holy', olaf: 'holy', dogger: 'land', gibraltar: 'land', frauenburg: 'sky', sagres: 'sites', sunken: 'sites', drownedsteps: 'sites', husuni: 'sites', silenttown: 'sites', lostcity: 'sites', whalehouse: 'sites', cadiz: 'towns', mesembria: 'towns', mannahatta: 'towns', perast: 'holy', delos: 'sites', delphi: 'holy', balboa: 'land', guanahani: 'land', sunknot: 'sites', cubagua: 'sites', faroes: 'holy', arkona: 'holy', calmflute: 'holy', ephesus: 'holy', olympia: 'holy',
  fleece: 'relics', stickchart: 'relics', silverroad: 'towns', pearlbank: 'towns', kula: 'towns', kumara: 'plants',
  picturestone: 'art', gamapillar: 'sites', crosscape: 'sites', colossus: 'art', carrara: 'land', taputapuatea: 'holy',
  lyme: 'fossils', amber: 'fossils', ambershore: 'fossils', rocegg: 'fossils', freshskin: 'fossils', horseshoecrab: 'small',
  figtrees: 'plants', geese: 'tales', spoonbill: 'birds', arguin: 'birds', ares: 'land', kilda: 'birds',
  gianttortoise: 'small', landtortoise: 'small', loggerhead: 'sealife', greenturtle: 'sealife', turtlenight: 'sealife', marineiguana: 'small', manatee: 'sealife', seawolf: 'sealife', seaotter: 'sealife', oldfourlegs: 'sealife', vieques: 'sealife',
  acheron: 'tales', prometheus: 'tales', leuke: 'tales', phasis: 'tales', monkeybridge: 'tales', stormgiant: 'tales', youth: 'tales',
  lantern: 'sky', fundytide: 'land', nazare: 'land', rainfaces: 'art',
  wisps: 'sky', mirage: 'sky', bells: 'tales', ring: 'sites', elmo: 'sky', aurora: 'sky', simmer: 'sky',
};
/** What a find is: one of SORTS, or undefined when nobody has said. */
export const sortOf = (def) => def.sorted || APART[def.id] || BY_KIND[def.kind];
export const APART_IDS = Object.keys(APART);
