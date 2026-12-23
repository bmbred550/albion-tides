/**
 * Rowen, the test captain (?rowen): starting points from which one part of the game can be tried at once. He has a save slot of his
 * own, so nobody's voyage is touched. js/game/rowen.js sets a point up, js/ui/rowen.js shows the list.
 *
 * A point: { id, title, tests: what it is for, at: 'city' | 'sea' }. All the rest may be left out:
 *   tries: what to do, a line each    pos: [lon, lat] at sea, on water    open: the id of a building to open, or 'chart'
 *   date: [year, month 1-12, day, hour]    age, past, levels, skills, study: a number for all, or { id: number }    speech: { french: 12 }
 *   mate, tools: [ids] or 'all'    ship, upgrades (0-3 or { hull: 2 })    days: of food and water    gold, fame, voyages
 *   pages: [id, [id, tier 0-2] or { stars: n } for all with up to n stars]    without: [ids] taken out again
 *   letters: [ids of data/seeks.js]    tale: { step, pages } for a long quest    hp, ill: health, and an illness of data/life.js
 *   step: 0 for a new captain as the game makes one (levels, skills, ship, gold are left alone); without it the story is over    set(G, s): anything else, runs last
 * tests/rowen.test.mjs starts every point, saves it and loads it again.
 */
export const ROWEN = { name: 'Rowen', ship: 'Second Try', look: { coat: 0x28584f, trim: 0xf0e9d8, hat: 0x3a2a1c, hair: 0x9a4a22 } };

export const POINTS = [
  { id: 'ready', title: 'Ready for anything', tests: 'Playing freely, some way into the game', at: 'city', levels: 6, skills: 3, study: 4, ship: 'pinnace', upgrades: 1, gold: 3000, pages: [{ stars: 1 }, 'reculver', 'goodwin', 'porpoise', 'puffin'], tools: ['lead', 'staff'],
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
  { id: 'old', title: 'An old captain', tests: 'Old age, and the story of a life', at: 'city', date: [1636, 3, 20, 10], age: 70, levels: 12, skills: 5, study: 8, ship: 'surveyor', upgrades: 2, gold: 9000, fame: 1900, voyages: 118, hp: 3, pages: [{ stars: 3 }], mate: 'griet', speech: { french: 21, flemish: 13 }, tools: 'all',
    tries: ['Sail, or stay ashore for a season. Every birthday is a roll now, and it is harder each year.', 'When he dies, read the last page. For the quick way, use the test button in the Settings.'],
    set: (G, s) => { s.life.sea = 1240; s.life.scars = [{ id: 'eye', day: 2100 }]; s.life.story.push({ day: 2100, text: 'Nearly died of a wound, in a fight at sea, and kept one eye.', icon: 'health' }, { day: 5200, text: 'Read geography at Gresham College for a season.', icon: 'book' }, { day: 9100, text: 'Bought a Discovery Bark.', icon: 'ship' }); } },
  { id: 'rich', title: 'Money for everything', tests: 'Ships, tools and learning', at: 'city', open: 'shipyard', levels: 12, skills: 5, study: 8, gold: 60000, fame: 900, pages: [{ stars: 2 }], tries: ['Buy any ship, and any tool in the workshop.', 'The Library sells lessons, and the palace has a title waiting.'] },
  { id: 'all', title: 'Everything found', tests: 'The full Rutter', at: 'city', levels: 15, skills: 6, study: 10, ship: 'surveyor', upgrades: 3, gold: 20000, fame: 2600, voyages: 90, pages: [{ stars: 4 }], tools: 'all', tries: ['Open the Rutter. Only the five-star page is still blank.', 'The letter for it waits at the Adventurers\' Guild.'] },
];
