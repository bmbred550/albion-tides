/**
 * The Caribbean, on its own chart (CHARTS.indies in ../../core/geo.js): seas, things to find, landing places.
 * Real places at their real positions. The names, stars and studies of the finds are in names.js and stars.js, with all the others.
 * What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
/** Seas, in the form of REGIONS in seas.js, which takes them in. */
export const INDIES_REGIONS = {
  windward: { name: 'The Windward Passage', danger: 2, rough: 3, at: [-74.4, 19.35], haunts: [[-74.4, 19.35], [-73.9, 20.0], [-75.6, 19.5]] },
  jamaica: { name: 'The Sea of Jamaica', danger: 2, rough: 3, at: [-78.4, 19.2], haunts: [[-78.4, 19.2], [-76.0, 17.3], [-78.8, 17.4]] },
  bahama: { name: 'The Old Bahama Channel', danger: 3, rough: 3, at: [-75.6, 21.5], haunts: [[-75.6, 21.5], [-71.2, 20.6], [-80.0, 23.4]] },
  domingo: { name: 'The Sea of Santo Domingo', danger: 2, rough: 3, at: [-70.6, 17.1], haunts: [[-70.6, 17.1], [-68.2, 17.3], [-72.6, 16.6]] },
  caribbees: { name: 'The Caribbee Isles', danger: 2, rough: 3, at: [-63.2, 15.2], haunts: [[-63.2, 15.2], [-62.4, 13.6], [-64.4, 17.0]] },
  main: { name: 'The Spanish Main', danger: 3, rough: 3, at: [-71.6, 13.9], haunts: [[-71.6, 13.9], [-67.4, 12.9], [-76.4, 11.6]] },
  honduras: { name: 'The Bay of Honduras', danger: 3, rough: 3, at: [-82.4, 18.4], haunts: [[-82.4, 18.4], [-84.2, 19.8], [-81.2, 16.4]] },
};
export function indiesAt(lon, lat) {
  if (lon > -66) return 'caribbees';
  if (lat < 14.8) return 'main';
  if (lat > 22.6) return 'bahama';
  if (lon < -79.6) return 'honduras';
  if (lon < -76.6) return lat > 21.4 ? 'bahama' : 'jamaica';
  if (lat > 20.3 || (lon > -73.2 && lat > 19)) return 'bahama';
  if (lon > -74.2 && lat < 18.6) return 'domingo';
  return lat > 18.6 ? 'windward' : 'jamaica';
}
export const INDIES_FLAGS = {
  windward: ['spain', 'france', 'portugal'], jamaica: ['spain', 'portugal'], bahama: ['spain', 'france'], domingo: ['spain', 'portugal', 'france'],
  caribbees: ['france', 'portugal', 'spain'], main: ['spain', 'portugal'], honduras: ['spain', 'france'],
};
export const PATROL_NAMES = ['San Telmo', 'Santa Prudencia', 'La Regalona', 'San Cristóbal', 'La Paciencia'];
export const TURTLER_NAMES = ['La Tortuguita', 'Dos Hermanas', 'El Pelícano', 'Pan y Queso', 'La Comadre'];

/** Finds, in the form of SIGHTS (sights.js). They stand in the Rutter under "The New World". */
const W = { cat: 'west', far: true };
export const FAR_SIGHTS = [
  { ...W, id: 'yunque', name: 'The Anvil of Baracoa', kind: 'Sea mark', lon: -74.565, lat: 20.36, radius: 95, model: 'tableland', rank: 3, hint: 'at the far eastern end of Cuba, on the north side',
    short: 'A square green mountain with a flat top, like a table that somebody has forgotten to clear. Every pilot who comes to Cuba looks for it first.',
    lore: 'El Yunque, the Anvil, is a flat block of limestone 575 metres high. Columbus described a high square mountain like an island when he came to this harbour in November 1492, and on 1 December he set up a wooden cross on the shore. A cross in the church of Baracoa is said to be the one. The tests say that the wood is old enough, and that it grew in Cuba.' },
  { ...W, id: 'pitons', name: 'The Two Pitons', kind: 'Natural wonder', lon: -61.085, lat: 13.82, radius: 75, model: 'pitons', rank: 3, hint: 'on the lee side of St Lucia, in the Caribbees',
    short: 'Two green spikes stand straight up out of the sea, side by side, as if the island had been carrying them and put them down.',
    lore: 'Gros Piton and Petit Piton are plugs of lava, nearly 800 and 743 metres high, that hardened in the throats of volcanoes and were left standing when the rest wore away. In 1588 the Kalinago held St Lucia, and the Spanish had more or less agreed to leave them to it.' },
  { ...W, id: 'manatee', name: 'The Mermaids of Monte Christi', kind: 'Beast', lon: -71.72, lat: 19.93, radius: 60, model: 'manatees', rank: 3, hint: 'on the north coast of Hispaniola, by a river mouth',
    short: 'Three grey ladies rise out of the river mouth, look at you with great kindness, and go on eating grass. It is a manatee. It has no hair to comb.',
    lore: 'In January 1493 Columbus wrote that he had seen three mermaids near this river, and that they were not as beautiful as they are painted. They were almost certainly manatees, relatives of the elephant that graze on sea grass and hold their calves to the breast. The order they belong to is still called the Sirenia.' },
  { ...W, id: 'pitch', name: 'The Lake of Pitch', kind: 'Natural wonder', lon: -61.655, lat: 10.25, radius: 70, model: 'pitch', rank: 4, hint: 'in the south-west of Trinidad, inside the Serpent\'s Mouth',
    short: 'A lake that you can walk across, slowly. It is pitch, all the way down, enough to tar every ship in the world, and it fills up again behind you.',
    lore: 'The Pitch Lake at La Brea is the largest natural lake of asphalt in the world, some forty hectares of it. The people of Trinidad used it long before anybody else. Walter Raleigh landed here in 1595, caulked his ships with it, and wrote that it was most excellent good and did not melt with the sun as the pitch of Norway does.' },
  { ...W, id: 'navidad', name: 'La Navidad', kind: 'Ruin', lon: -72.13, lat: 19.79, radius: 60, model: 'wreckcross', rank: 4, hint: 'on the north coast of Hispaniola, inside the reefs of the great bay',
    short: 'A few burnt posts, a ditch, and a rib of a ship. Columbus lost the Santa María here on Christmas Eve, and built the first Spanish fort in the New World out of the pieces.',
    lore: 'The Santa María ran on to a bank on Christmas Eve 1492, with a boy at the helm. The Taíno chief Guacanagarí sent canoes to save the stores. Between thirty-six and thirty-nine men, by different counts, stayed behind in a fort made from her timbers. When Columbus came back eleven months later they were all dead, and the place was burnt. Nobody has yet proved exactly where it stood.' },
  { ...W, id: 'vieques', name: 'The Burning Bay', kind: 'Natural wonder', lon: -65.45, lat: 18.085, radius: 60, model: 'glowbay', rank: 4, hint: 'on the south side of a low island, east of San Juan',
    short: 'A small closed bay that burns blue wherever anything moves. Every fish draws a line. You put your hand in, and take out a handful of stars.',
    lore: 'Mosquito Bay on Vieques is the brightest bay of its kind that has been measured. The light comes from single-celled creatures, more than a hundred thousand in every litre, that flash when they are touched. The mangroves feed them, and the narrow mouth keeps them in. The story that the Spanish tried to block the bay, thinking it the work of the Devil, is told often and proved never.' },
  { ...W, id: 'suncave', name: 'The Cave of the Circles', kind: 'Painted cave', lon: -82.56, lat: 21.55, radius: 70, model: 'seacave', rank: 4, hint: 'at the eastern point of the Isle of Pines, south of Cuba',
    short: 'Rings inside rings inside rings, red and black, across the whole roof of a cave by the sea. Whoever painted them was counting something that goes round.',
    lore: 'Cave Number One at Punta del Este holds more than two hundred paintings, most of them circles within circles, in red and black. They were made by people who lived in Cuba long before 1492. The greatest has fifty-six rings, by one count. Some scholars think that they are a calendar. The cave was reported in 1903 and studied by Fernando Ortiz in 1922, who called it the Sistine Chapel of its age.' },
  { ...W, id: 'vinland', name: 'The Houses in Vinland', kind: 'Ruin', lon: -55.53, lat: 51.6, radius: 60, model: 'ruin', rank: 4, crossing: true, hint: 'on the far side of the northern ocean',
    short: 'Low green lines in the grass where eight houses stood, with a hearth in each. Somebody dropped a cloak pin here, and went home to Greenland without it.',
    lore: 'L\'Anse aux Meadows, at the northern tip of Newfoundland, is the only Norse settlement in North America that has been proved. Tree rings show that wood was cut there with iron in the year 1021. The sagas tell of Leif Eriksson and of Gudrid, whose son Snorri was born in Vinland. It was found in 1960 by Helge and Anne Stine Ingstad. George Decker, who lived there, showed them the way.' },
];

export const FAR_LANDINGS = [
  { id: 'baracoa', name: 'Baracoa', lon: -74.49, lat: 20.375, radius: 34, flavour: 'The oldest Spanish town in Cuba, and by now one of the smallest. There are more hens than soldiers. The hens are better organised.' },
  { id: 'guantanamo', name: 'The Great Bay of Guantánamo', lon: -75.16, lat: 19.9, radius: 34, flavour: 'A wide dry harbour with room for every ship in England, and nobody in it. Cactus, crabs, and a very old smell of cooked fish.' },
  { id: 'negril', name: 'Long Bay, Jamaica', lon: -78.38, lat: 18.3, radius: 34, flavour: 'Seven miles of white sand. The crew take off their shoes without being told to, which has never happened before.' },
  { id: 'antonio', name: 'Cape San Antonio', lon: -84.98, lat: 21.86, radius: 34, flavour: 'The last corner of Cuba. Drake dug for water here three summers ago, in the marsh. You find his holes. They are full.' },
  { id: 'tortuga', name: 'Tortuga', lon: -72.8, lat: 19.99, radius: 34, flavour: 'An island like a sleeping turtle. Wild pigs watch you from the trees, and one cooking fire has been put out in a hurry.' },
  { id: 'dominica', name: 'Prince Rupert\'s Bay, Dominica', lon: -61.48, lat: 15.57, radius: 34, flavour: 'Forest down to the water, and rain on the mountain. The Kalinago come out in long canoes with pineapples and tobacco. They have met Englishmen, and count the change.' },
  { id: 'curiapan', name: 'Curiapan, Trinidad', lon: -61.9, lat: 10.07, radius: 34, flavour: 'Oysters grow on the trees here. The mate says that he will not put that in the log, because he would like to be believed about the rest.' },
];
/** What is said ashore, where it differs from home. See G.openLanding in voyage.js. */
export const FAR_ASHORE = {
  forage: { win: 'Limes, guavas, a sack of cassava and something with spines that turns out to be the best thing you have ever eaten.', lose: 'You bring back a fruit that nobody knows. The ship\'s goat will not touch it. Nor, now, will anybody.' },
  dig: { none: ['You find sand, and under the sand, wet sand.', 'You find a crab. It has been here longer than you, and says so.'], find: ['A jar of silver reales, buried by somebody who meant to come back. {g} crowns.', 'A leather bag, nearly gone, and coins that are not. The mint mark is Mexico. {g} crowns.', 'Somebody\'s wages, under a palm with a cross cut in it. There are four hundred palms with a cross cut in them. {g} crowns.'] },
  locals: { hint: 'Hides on the beach, and no customs house', goods: ['cuero', 'tobacco', 'isugar'], title: 'A beach market', text: 'Four men, a mule, and a pile of goods under palm leaves. "We saw nobody", they say, before you have spoken. They have {good} that the King of Spain will never hear about: {n} at {price} crowns each.',
    deal: 'The mule gives you a look that says you were never here. {n} of {good}.', caught: 'It is not the smugglers. It is the alcalde\'s men, and they have not been paid since Easter.', fee: 'They write you a receipt for one mule.' },
};
