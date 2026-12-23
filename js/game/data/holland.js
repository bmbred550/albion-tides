/**
 * The coast of Holland and the Zuiderzee, on the home chart: seas, things to find, landing places.
 * Real places at their real positions, on the coast as it was in 1588, with the Zuiderzee still open (tools/build-coast.mjs).
 * The names, stars and studies of the finds are in names.js and stars.js, with all the others. What is real and what is invented: docs/GAME_DESIGN.md.
 */
/** Seas, in the form of REGIONS in seas.js, which takes them in. */
export const LOW_REGIONS = {
  holland: { name: 'The Coast of Holland', danger: 2, rough: 2, at: [3.9, 52.35], haunts: [[3.9, 52.35], [3.4, 51.95], [4.2, 52.8]] },
  zuider: { name: 'The Zuiderzee', danger: 1, rough: 1, at: [5.3, 52.62], haunts: [[5.3, 52.62], [5.45, 52.55], [5.4, 52.78]] },
};
export const LOW_IDS = Object.keys(LOW_REGIONS);
/** The region of a point of the home chart that lies on the Dutch side, or null. */
export function lowAt(lon, lat) {
  if (lat < 51.3 || lat > 54) return null;
  if (lat < 53.05 && lon > (lat > 52.9 ? 4.86 : 4.7) && lat > 52.2) return 'zuider';
  return lon > 2.9 ? 'holland' : null;
}
export const LOW_FLAGS = { holland: ['flanders', 'hansa', 'england'], zuider: ['flanders', 'flanders', 'denmark', 'hansa'] };

/** Finds, in the form of SIGHTS (sights.js). They stand in the Rutter under "The Low Countries". */
const W = { cat: 'low' };
export const LOW_SIGHTS = [
  { ...W, id: 'brill', name: 'The Tower of Brill', kind: 'Sea mark', lon: 4.13, lat: 51.91, radius: 60, model: 'blunt', rank: 2, hint: 'at the mouth of the Maas, on the south side',
    short: 'A church tower as wide as a street, that stops in the middle, as if the money had. Every pilot in Holland steers by it.',
    lore: 'On 1 April 1572 the Sea Beggars, whom no harbour would have, took the town of Brill from the Spanish almost by accident. The revolt of the Netherlands grew from that day. Since 1585 there has been an English garrison, because the Queen lent the Dutch soldiers and took the town as a pledge. She means to be paid. It was handed back a generation later, for less than she had lent.' },
  { ...W, id: 'muiden', name: 'Muiden Castle', kind: 'Fortress', lon: 5.075, lat: 52.336, radius: 45, model: 'moated', rank: 2, hint: 'at the mouth of the Vecht, an hour east of Amsterdam',
    short: 'A square brick castle with a round tower at every corner, sitting in its own water like a duck. It is exactly what a child draws when you say "castle".',
    lore: 'Count Floris V built a castle here in about 1280, to take a toll from every ship on the Vecht. In 1296 his own nobles locked him up in it, and killed him when he tried to get away. It was pulled down soon after, and built again a lifetime later on the same spot and to the same plan.' },
  { ...W, id: 'urk', name: 'The Stone of Urk', kind: 'Curiosity', lon: 5.585, lat: 52.664, radius: 40, model: 'boulder', rank: 2, hint: 'by a small island in the middle of the Zuiderzee',
    short: 'A great grey stone in the water off a very small island. On Urk they tell you, quite seriously, that all their children come out of it.',
    lore: 'The Ommelebommelestien is a boulder of the ice age, carried here from Scandinavia inside a glacier. The island tells its children that babies are kept in it behind a door under the water, and that the father has to row out for the key. A boy cost two guilders, and a girl one. Nobody can say how old the story is. Urk was an island until 1939.' },
  { ...W, id: 'spoonbill', name: 'The Spoonbills of Texel', kind: 'Beast', lon: 4.86, lat: 53.03, radius: 55, model: 'spoonbills', rank: 2, hint: 'in the shallows on the inner side of Texel',
    short: 'Tall white birds that wade in a line and sweep the water from side to side, like men mowing. At the end of each beak there is a spoon.',
    lore: 'The Eurasian spoonbill feels for shrimps and small fish with the flat end of its bill, and shuts it when something touches the inside. Most of them spend the winter in Africa and come back early in the spring. The Dutch call it lepelaar, the spooner. More than half of the Dutch spoonbills now nest on the Wadden Islands.' },
  { ...W, id: 'wad', name: 'The Sea that Goes Home', kind: 'Natural wonder', lon: 5.25, lat: 53.27, radius: 70, model: 'sandbank', rank: 3, hint: 'behind the islands, north of Harlingen',
    short: 'Twice a day the whole sea gets up and leaves, and people walk where you dropped the lead this morning. They walk quickly.',
    lore: 'The Wadden Sea is the largest unbroken stretch of tidal flats in the world. Twice a day the tide drains it, and a person with a guide and a good watch can walk from the mainland to some of the islands. In the mud live so many worms, cockles and snails that ten million birds a year stop here to eat.' },
  { ...W, id: 'brittenburg', name: 'The Drowned Fort of Brittenburg', kind: 'Ruin', lon: 4.375, lat: 52.21, radius: 45, model: 'drownedfort', rank: 3, hint: 'off the beach at Katwijk, where the old Rhine used to end',
    short: 'Square walls under the surf. The Romans built this at the end of the Rhine and the end of the world, which they thought were the same place.',
    lore: 'Storms laid the walls bare in 1520, 1552 and 1562, and people carried away Roman stones and coins. Abraham Ortelius had a plan of it engraved. Some have thought that it was a granary, and others a lighthouse from the time of Caligula. Fishermen called it Kalla\'s Tower. The sea has kept it since, and nobody today knows exactly where it is.' },
  { ...W, id: 'edam', name: 'The Mermaid of Edam', kind: 'Legend', lon: 5.075, lat: 52.515, radius: 45, model: 'sluice', rank: 3, hint: 'at the sea gate of Edam, behind the dyke',
    short: 'A stone woman over the sluice, with weed in her hair. Milkmaids found her in the flood, says the town, and taught her to spin.',
    lore: 'The chronicles say that in 1403, when a dyke broke, milkmaids found a naked woman in the water behind it. She spoke a language that nobody understood. She was taken to Haarlem, lived there for many years, and was buried in the churchyard. The oldest tellings say nothing about a tail. That was added by 1645, and people have been surer of it ever since.' },
  { ...W, id: 'plompe', name: 'The Blunt Tower of Koudekerke', kind: 'Legend', lon: 3.785, lat: 51.678, radius: 55, model: 'lonetower', rank: 4, hint: 'on the south shore of Schouwen, in Zeeland',
    short: 'A square tower on the sea wall, and four houses that are thinking of leaving. The merman cursed this shore, they say, and he is still collecting.',
    lore: 'Between 1475 and 1650 the sea took more than fourteen villages on this shore, and Koudekerke was given up a house at a time. Only its tower, the Plompe Toren, was left standing, because ships steered by it. The story is that fishermen caught a mermaid, laughed when her husband begged for her, and let her die, and that he swore the sea would have everything but the tower.' },
];

/** Beaches and harbours for a boat. None of them is a port. */
export const LOW_LANDINGS = [
  { id: 'schev', name: 'Scheveningen Beach', lon: 4.255, lat: 52.115, radius: 30, flavour: 'A wide beach with flat boats standing on it, as if the sea had only stepped out. An old woman corrects how you say the name of the place. She corrects it again.' },
  { id: 'marken', name: 'The Isle of Marken', lon: 5.125, lat: 52.45, radius: 26, flavour: 'Houses on poles, on heaps, on an island, in a sea. "We have never been wet", says a man in enormous trousers. He is standing in water.' },
  { id: 'texelroads', name: 'The Roads of Texel', lon: 4.89, lat: 53.05, radius: 30, flavour: 'Forty ships lie here waiting for the wind. Some have waited for six weeks. There are sheep, and an excellent trade in drinking water, which is brown.' },
];

/** What is told in Amsterdam about each find. The hint of the find follows. */
export const LOW_TOLD = {
  brill: 'The Beggars took a whole town, because they needed somewhere to buy bread', muiden: 'He built a castle to rob ships, and was locked up in it. We tell that one to tax collectors',
  urk: 'My cousin came out of a stone. She has the same expression', spoonbill: 'The Lord made a bird, and then He was called to dinner, and He left the spoon in',
  wad: 'I have walked to that island. I have also sailed to it. It was the same day', brittenburg: 'My grandfather had a brick from it, with writing. He built it into the pigsty',
  edam: 'She learned to spin and to go to church. She did not learn to stay away from windows', plompe: 'They laughed at him. I would not have laughed at him. He was up to his chest in the sea, and crying',
};
