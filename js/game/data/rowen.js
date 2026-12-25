/**
 * Rowen, the test captain (?rowen): starting points from which one part of the game can be tried at once. He has a save slot of his
 * own, so nobody's voyage is touched. js/game/rowen.js sets a point up, js/ui/rowen.js shows the list.
 *
 * A point: { id, title, tests: what it is for, at: 'city' | 'sea' }. All the rest may be left out:
 *   tries: what to do, a line each    pos: [lon, lat] at sea, on water    open: the id of a building to open, or 'chart'
 *   date: [year, month 1-12, day, hour]    age, past, levels, skills, study: a number for all, or { id: number }    speech: { french: 12 }
 *   mate, tools: [ids] or 'all'    ship, upgrades (0-3 or { hull: 2 })    crew    days: of food and water    gold, fame, voyages
 *   pages: [id, [id, tier 0-2] or { stars: n } for all with up to n stars]    without: [ids] taken out again
 *   letters: [ids of data/seeks.js]    tale: { step, pages } for a long quest    hp, ill: health, and an illness of data/life.js
 *   step: 0 for a new captain as the game makes one (levels, skills, ship, gold are left alone); without it the story is over    set(G, s): anything else, runs last
 *   In the city, `pos` says which town: in the Caribbean Santiago, on the Dutch side Amsterdam.
 * The list on the screen shows only the points named in SHOWN, at the end of this file. All the others open with ?rowen=<id>.
 * tests/rowen.test.mjs starts every point, saves it and loads it again.
 */
import { all } from './packs.js';
export const ROWEN = { name: 'Rowen', ship: 'Second Try', look: { coat: 0x28584f, trim: 0xf0e9d8, hat: 0x3a2a1c, hair: 0x9a4a22 } };

export const POINTS = [
  { id: 'ready', title: 'Ashore in London', tests: 'Ready for anything, some way into the game', at: 'city', levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, gold: 3000, pages: [{ stars: 1 }, 'reculver', 'goodwin', 'porpoise', 'puffin'], tools: ['lead', 'staff'],
    tries: ['Walk about, take work, or set sail.', 'Under "Change", you can give him money, studies, ships, a season or a place.'] },
  { id: 'story', title: 'The opening story', tests: 'The first steps of a new captain', at: 'city', step: 0, voyages: 0, tries: ['Follow the red marker, as a new player would.', 'Until the third chapter nobody can die.'] },
  { id: 'sail', title: 'Tap the chart, and sail', tests: 'Sailing to any point by itself', at: 'sea', pos: [1.45, 51.05], open: 'chart', levels: 5, ship: 'pinnace', upgrades: 1, days: 20, pages: ['dover', 'tilbury'],
    tries: ['Tap any place on the chart, then "Sail here".', 'Touch the steering stick on the way. The wheel is yours again, and a button offers to sail on.', 'Tap London to go home.'] },
  { id: 'three', title: 'Three stars, one page short', tests: 'An earlier discovery is missing', at: 'sea', pos: [-0.22, 54.66], date: [1589, 9, 4, 11], study: { nature: 8 }, skills: { eyes: 5 }, ship: 'pinnace', days: 24, pages: [{ stars: 1 }, 'puffin'], without: ['porpoise'],
    tries: ['A minke whale is close by. Find it with the spyglass.', 'Rowen knows enough, but has never drawn a small whale to compare it with. The page stays half understood, and says what is missing.', 'Harbour porpoises live where the Thames meets the sea. Draw one, and the whale gets its name.'] },
  { id: 'four', title: 'Four stars, and ready for it', tests: 'Several studies and several earlier pages', at: 'sea', pos: [-5.3, 49.84], date: [1589, 6, 8, 12], study: { nature: 8, globe: 4 }, skills: { eyes: 6 }, ship: 'pinnace', days: 24, pages: [{ stars: 2 }],
    tries: ['A basking shark feeds here in early summer. Find it with the spyglass.', 'Everything that it takes is there, so the page is complete at once.'] },
  { id: 'letter', title: 'Five stars: the letter', tests: 'The riddle quest from its first page', at: 'city', open: 'adventurers', study: { relics: 5, globe: 3, folk: 2 }, skills: { wits: 4 }, ship: 'pinnace', pages: [{ stars: 1 }, 'reculver', 'pharos'], tries: ['Take the letter with five stars at the guild, and break the seal.', 'It leads to the Library first. Follow it from there.'] },
  { id: 'priory', title: 'Five stars: the place', tests: 'Walking through a place to solve', at: 'sea', pos: [0.95, 53.03], study: { relics: 5, globe: 3, folk: 2 }, skills: { wits: 4 }, ship: 'pinnace', days: 20, pages: [{ stars: 1 }, 'reculver', 'pharos'], letters: ['seaclock'], tale: { step: 3, pages: ['table', 'worked'] },
    tries: ['Sail in to Blakeney Point and walk inland to the priory.', 'The notebook in the journal holds what is needed.'] },
  { id: 'linked', title: 'Two pages that belong together', tests: 'One find that opens another', at: 'sea', pos: [1.14, 51.45], study: { relics: 5, globe: 3 }, skills: { eyes: 5 }, ship: 'pinnace', days: 16, pages: ['dover', 'tilbury'], tries: ['Draw the Reculver Towers, just to the south.', 'Together with Dover they point to a third thing. Follow it.'] },
  { id: 'fight', title: 'A fight', tests: 'Battle, wounds and death rolls', at: 'sea', pos: [1.5, 51.55], levels: { battle: 6 }, skills: { nerve: 4, hand: 3 }, ship: 'barque', upgrades: 1, hp: 5, pages: ['dover', 'tilbury'], pirate: true, tries: ['A pirate comes alongside in a moment. Fight, talk, pay or run.', 'Rowen has only 5 health left, so a bad fight can kill him.'] },
  { id: 'ill', title: 'Ill, and far from home', tests: 'Sickness at sea', at: 'sea', pos: [-4.7, 49.8], date: [1589, 1, 14, 9], study: { nature: 4 }, ship: 'pinnace', days: 14, hp: 5, ill: 'fever', pages: [{ stars: 1 }], tries: ['Each day the dice decide whether the fever gets better or worse.', 'Sail home, or land somewhere and rest. Every roll is harder while he is ill.', 'In London, ask at St Paul\'s for a bed with the sisters.'] },
  { id: 'sky', title: 'The real stars: a winter night', tests: 'The sky as it stood over Kent on 14 January 1589', at: 'sea', pos: [1.6, 51.45], date: [1589, 1, 14, 20.5], levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, days: 30, pages: ['dover', 'tilbury'],
    tries: ['Drag up on the screen to look at the sky. Orion and the Bull stand in the south, and Sirius rises below them.', 'Tap the clock, then "The sky tonight", for a chart with the names.', 'The Pole Star is in the north, 51 degrees high, as it is at London.'] },
  { id: 'eclipse', title: 'The real moon: an eclipse', tests: 'The total eclipse of 5 September 1588, in the small hours', at: 'sea', pos: [1.6, 51.45], date: [1588, 9, 5, 2], levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, days: 30, pages: ['dover', 'tilbury'],
    tries: ['Look up to the south-west. The full moon goes copper red at about four in the morning.', 'This eclipse was real, and was seen from England that night.'] },
  { id: 'cross', title: 'The southern stars', tests: 'The sky over the Caribbean', at: 'sea', pos: [-75.9, 19.5], date: [1589, 4, 25, 22.5], levels: 7, skills: 3, study: 4, ship: 'barque', upgrades: 1, days: 30,
    tries: ['Look south. The Cross stands just over the sea, with the two bright stars of the Centaur beside it. No one in London can ever see it.', 'Now look north: the Pole Star is only twenty degrees high.'] },
  // ---- the New World. In `set`, state.west.open is the day on which the chapter opened.
  { id: 'west', title: 'West, without the horn', tests: 'The crossing, the hard way', at: 'sea', pos: [-10.5, 49.72], date: [1589, 5, 6, 9], levels: 7, skills: 3, study: { globe: 5, nature: 3, relics: 2, folk: 2 }, speech: { spanish: 6 }, ship: 'barque', upgrades: 1, crew: 14, days: 46, gold: 3000, pages: [{ stars: 2 }, 'scilly'], without: ['yunque', 'pitons', 'manatee', 'pitch'], tools: ['staff'],
    tries: ['The ship lies in the North Atlantic Ocean, the blue mark at the edge of the chart. Choose "Cross to America".', 'Without the horn there is only the southern way, and the crew are harder to hold.', 'Turning back is allowed, and teaches something.'], set: (G, s) => { s.west.open = Math.floor(s.day) - 20; s.quests.tracked = 'west'; } },
  { id: 'west-horn', title: 'West, with the horn', tests: 'The crossing, made easier, and Vinland', at: 'sea', pos: [-10.5, 49.72], date: [1589, 5, 6, 9], levels: 7, skills: 3, study: { globe: 5, nature: 3, relics: 5, folk: 3 }, speech: { spanish: 6, danish: 3 }, ship: 'barque', upgrades: 1, crew: 14, days: 46, gold: 3000, pages: [{ stars: 2 }, 'scilly', 'lindisfarne', 'peel', 'horn'], without: ['yunque', 'pitons', 'manatee', 'pitch'], tools: ['staff', 'spades'],
    tries: ['Choose "Cross to America", then the northern way by the marks on the horn.', 'Every roll is easier, and the crew complain less.', 'Or go south with it, and sound it when the crew come to the mast.'], set: (G, s) => { s.west.open = Math.floor(s.day) - 20; s.quests.tracked = 'west'; } },
  { id: 'horn', title: 'About to find the horn', tests: 'The Viking relic', at: 'sea', pos: [-4.72, 54.02], date: [1589, 6, 10, 10], levels: 6, skills: 4, study: { relics: 6, folk: 4, globe: 3 }, speech: { danish: 6 }, ship: 'pinnace', upgrades: 1, days: 24, pages: [{ stars: 2 }, 'lindisfarne', 'peel'], without: ['yunque', 'pitons', 'manatee', 'pitch'], tools: ['spades'],
    tries: ['Follow the linked page about the long ship on the hill. The south of the Isle of Man is just ahead.', 'There are three ways to do it: dig, ask, or read the runes.'], set: (G, s) => { s.quests.tracked = 'secret:horn'; } },
  { id: 'cuba', title: 'Off the coast of Cuba', tests: 'The Caribbean chart and its discoveries', at: 'sea', pos: [-74.5, 20.48], date: [1589, 8, 2, 9], levels: 8, skills: 4, study: 6, speech: { spanish: 13 }, ship: 'barque', upgrades: 1, crew: 16, days: 30, gold: 2500, voyages: 30, pages: [{ stars: 2 }, 'scilly', 'horn'], without: ['yunque', 'pitons', 'manatee', 'pitch'], tools: 'all',
    tries: ['A flat green mountain stands over the shore. Draw it with the spyglass.', 'Open the chart, and tap Santiago or any of the islands to sail there.', 'Hail a ship, or land in a bay.'], set: (G, s) => { s.west.open = Math.floor(s.day) - 90; s.west.crossings = 1; } },
  { id: 'santiago', title: 'Ashore in Santiago', tests: 'The Caribbean city', at: 'city', pos: [-75.855, 20.055], date: [1589, 8, 6, 9.5], levels: 8, skills: 4, study: 6, speech: { spanish: 13 }, ship: 'barque', upgrades: 1, crew: 16, days: 14, gold: 2500, voyages: 30, pages: [{ stars: 2 }, 'scilly', 'horn'], without: ['pitons', 'manatee', 'pitch'], tools: 'all',
    tries: ['Walk from the quay up to the square. Six houses have a door that opens.', 'Speak to Domingo at the forge, then go in to see him again.', 'Trade twice in the market, and see who notices.', 'Fill the casks for the way home at the quay, and cast off.'], set: (G, s) => { s.west.open = Math.floor(s.day) - 90; s.west.crossings = 1; s.west.ashore = 1; s.west.left = s.day; } },
  // ---- the Low Countries
  { id: 'amsterdam', title: 'Ashore in Amsterdam', tests: 'The Dutch city, and the shop that buys your pages', at: 'city', pos: [4.905, 52.396], date: [1589, 5, 12, 9.5], levels: 6, skills: 3, study: 4, speech: { flemish: 6 }, ship: 'pinnace', upgrades: 1, days: 14, gold: 1500, pages: [{ stars: 1 }, 'reculver', 'goodwin', 'orford', 'durdle', 'dunwich', 'porpoise', 'puffin'], without: ['brill', 'muiden', 'urk', 'spoonbill'], tools: ['lead', 'staff'],
    tries: ['Go to the Open Compass and let Geertrui copy your pages. She gives you two presents at once.', 'Then go to the Dry Herring. A girl there has something heavy under the table.', 'Six houses have a door that opens. Trade is at the weigh house on the Dam.', 'Cast off at the pile office.'], set: (G, s) => { s.low.ashore = 1; } },
  { id: 'arrive', title: 'Before the piles of Amsterdam', tests: 'Coming in for the first time', at: 'sea', pos: [4.99, 52.41], date: [1589, 5, 12, 8.5], levels: 5, skills: 3, study: 3, ship: 'pinnace', days: 12, gold: 900, pages: [{ stars: 1 }, 'reculver', 'goodwin', 'orford'], without: ['brill', 'muiden'],
    tries: ['Amsterdam is ahead, to the west. Sail in, and dock.', 'The man in the hat wants pile money, unless you can count the piles.'], set: (G, s) => { s.quests.tracked = 'port:amsterdam'; } },
  { id: 'holland', title: 'On the Zuiderzee', tests: 'The Dutch coast and its discoveries', at: 'sea', pos: [5.45, 52.69], date: [1589, 5, 14, 10], levels: 7, skills: 4, study: { globe: 5, nature: 4, relics: 5, folk: 6 }, speech: { flemish: 6 }, ship: 'pinnace', upgrades: 1, days: 26, gold: 1200, pages: [{ stars: 2 }, 'dunwich'], without: ['brill', 'muiden', 'urk', 'spoonbill'], letters: ['stork'],
    tries: ['The stone of Urk is close by, to the east. Draw it with the spyglass: it answers the letter.', 'Open the chart. The other seven finds are ringed, and a tap sails you there.', 'The mermaid of Edam comes before the Blunt Tower: without her that page stays half understood.'], set: (G, s) => { s.low.ashore = 1; for (const id of ['muiden', 'edam', 'spoonbill', 'wad', 'brill', 'brittenburg', 'plompe', 'urk']) G.openArea(id, 'rumour'); } },
  ...all('rowen'),
  { id: 'old', title: 'An old captain', tests: 'Old age, and the story of a life', at: 'city', date: [1636, 3, 20, 10], age: 70, levels: 12, skills: 5, study: 8, ship: 'surveyor', upgrades: 2, gold: 9000, fame: 1900, voyages: 118, hp: 3, pages: [{ stars: 3 }], mate: 'griet', speech: { french: 21, flemish: 13 }, tools: 'all',
    tries: ['Sail, or stay ashore for a season. Every birthday is a roll now, and it is harder each year.', 'When he dies, read the last page. For the quick way, use the test button in the Settings.'],
    set: (G, s) => { s.life.sea = 1240; s.life.scars = [{ id: 'eye', day: 2100 }]; s.life.story.push({ day: 2100, text: 'Nearly died of a wound, in a fight at sea, and kept one eye.', icon: 'health' }, { day: 5200, text: 'Read geography at Gresham College for a season.', icon: 'book' }, { day: 9100, text: 'Bought a Discovery Bark.', icon: 'ship' }); } },
  { id: 'rich', title: 'Money for everything', tests: 'Ships, tools and learning', at: 'city', open: 'shipyard', levels: 12, skills: 5, study: 8, gold: 60000, fame: 900, pages: [{ stars: 2 }], tries: ['Buy any ship, and any tool in the workshop.', 'The Library sells lessons, and the palace has a title waiting.'] },
  { id: 'all', title: 'Everything found', tests: 'The full Rutter', at: 'city', levels: 15, skills: 6, study: 10, ship: 'surveyor', upgrades: 3, gold: 20000, fame: 2600, voyages: 90, pages: [{ stars: 4 }], tools: 'all', tries: ['Open the Rutter. Only the five-star pages are still blank.', 'The letters for them wait at the Adventurers\' Guild.'] },
];

/** What the list shows, by sea: one or two famous towns for each, since the others can be sailed to. Keep it short. A point that is not here still opens with ?rowen=<id>. */
export const SHOWN = [
  { title: 'England and the North Sea', points: ['ready', 'amsterdam'] },
  { title: 'The Baltic', points: ['copenhagen'] },
  { title: 'France, Spain and Portugal', points: ['paris', 'lisbon'] },
  { title: 'The Mediterranean', points: ['venice'] },
  { title: 'The Black Sea', points: ['trebizond'] },
  { title: 'America', points: ['havana', 'rio'] },
  { title: 'Africa', points: ['elmina', 'malindi'] },
  { title: 'Asia', points: ['malacca', 'nagasaki'] },
  { title: 'Oceania and the Pacific', points: ['matavai', 'anian'] },
  { title: 'Not a place, but a part of the game', points: ['story', 'fight', 'west-horn', 'letter', 'all'] },
];
