/**
 * The Seven Wonders of the old lists: seven finds with five stars, each with a place of its own to solve, and the seven old things that lie in them.
 * In the last stage of every place two answers are right. The plain one opens the page. The other one (`other`) opens it as well, and gives the `gift`.
 * Nothing in the game says so: whoever has the page and not the thing can go in again. What becomes of the seven is in ../strange.js.
 *
 * Real: the height of the Colossus (70 cubits) and the names of the horses of the Sun, who sails home by night in a golden cup; the four sculptors and their
 * sides, the prize for the best speech, and the queen who drank the ashes; the six Ephesian words, the sacks of sand, the lintel that settled by night, and
 * the image that fell from the sky; the truce, the coin of Elis, and the lightning that answered Pheidias; the name of Sostratos under the king's plaster;
 * the slope of the pyramid (14 up for 11 in), the king who goes to Orion in the south and to the stars that never set in the north, and Thuban, which was
 * the pole star then; the count by sixties, the colours of the seven planets, and the homesick queen. Merchants of the Levant Company went to Babylon from Scanderoon in 1583.
 * Invented: all the rooms, the locks, the scraps of writing, the late smith, and the seven things.
 */
const ANY = ['clear', 'breeze', 'fog', 'rain', 'storm'], FAIR = ['clear', 'breeze', 'rain'];
const W = { kind: 'Wonder of the World', cat: 'med', radius: 125, months: null, hours: null, sky: ANY, dc: 12, notice: 'wits', fits: 'at any time' };

export const RELICS = [
  { ...W, id: 'colossus', name: 'The Colossus of Rhodes', model: 'twoposts', lon: 28.232, lat: 36.455, dc: 11, site: 'suncellar', gift: 'suncup', pay: 380,
    needs: { found: ['gibraltar', 'delos'], study: { relics: 3, folk: 2 } }, from: ['gibraltar', 'delos'],
    link: 'Two pillars, one on each side of a strait. "Like the legs of the great idol of Rhodes", says the pilot. "The ships went in between his feet." On Delos there is a marble foot as long as a bed. How long was his?',
    clues: ['The brazen giant of Rhodes was one of the Seven Wonders of the World.', 'Everybody knows that he stood across the harbour, with a foot on each side. Everybody may be wrong.', 'Sail to the harbour of Rhodes, and ask what is under the mosque on the hill.'],
    sign: 'The harbour mouth of Rhodes: two posts, and a very large amount of nothing in between.', scene: 'An old man sells you a nail of the giant, a hair of the giant, and the bill for the giant. For one coin more he shows you a stair under the mosque on the hill. Warm air comes up it.', enter: 'Go down the stair',
    short: 'A bronze man, one of the Seven, who stood for sixty years, lay down for nine hundred, and went away on camels. He left one foot behind.',
    lore: 'Chares of Lindos finished the Colossus about 280 BC. It was a statue of Helios, the sun god, some thirty-three metres high, and paid for by selling the siege engines of an enemy who had given up. It broke at the knees in the earthquake of 226 BC. Pliny says that few men could put their arms round its thumb. A chronicle tells that the bronze was sold in 653, and carried away on nine hundred camels. That it stood astride the harbour is a story of the Middle Ages. Nobody has yet found where it really stood.' },
  { ...W, id: 'mausoleum', name: 'The Tomb of Mausolus', model: 'knightscastle', lon: 27.428, lat: 37.028, notice: 'eyes', site: 'beanstair', gift: 'queenring', pay: 420,
    needs: { found: ['valletta', 'colossus'], study: { relics: 4, folk: 2 } }, from: ['valletta', 'colossus'],
    link: 'A knight in Malta told you about the castle that the Order had before the Turks came. "We built it of marble. We found the marble lying about. Steps, Captain, going down into a hill." He looks into his cup. "Only then somebody asked what they were the steps of."',
    clues: ['The Knights of St John built a castle on the coast of Asia out of something that was there already.', 'A queen had put it up for her husband. His name was Mausolus.', 'The castle is called Saint Peter\'s, the Petronium. Look on the mainland, across from the island of Kos.'],
    sign: 'A Frankish castle, with coats of arms on it. Between two of the coats of arms, a woman is killing a Greek.', scene: 'White lions look out of the grey wall, sawn off at the shoulder. "The rest is in my cousin\'s garden", says the captain of the castle. Between the beans a stair goes down, to a green stone as big as a cart.', enter: 'Go down between the beans',
    short: 'A king\'s tomb, one of the Seven, taken down by knights and built into a wall with the gutters. Under the beans there is a room that they did not find.',
    lore: 'Mausolus ruled Caria for the King of Persia and died in 353 BC. His widow Artemisia built him a tomb at Halicarnassus, now Bodrum, about forty-five metres high. Four famous sculptors each took one side. She is said to have offered a prize for the best speech in his praise, and to have drunk his ashes in her wine. An earthquake threw the tomb down in the Middle Ages, and the Knights of St John used it as a quarry from 1494. A great green stone still blocked the way to the chamber when it was dug out.' },
  { ...W, id: 'ephesus', name: 'The Temple of Artemis', model: 'marshcolumn', lon: 27.2, lat: 37.94, radius: 130, site: 'frogpond', gift: 'fallenstone', pay: 420,
    needs: { found: ['delos', 'colossus'], study: { relics: 3, folk: 3 } }, from: ['delos', 'colossus'],
    link: 'On Delos you saw where Artemis was born, and a harbour that has filled up with mud. "It is the same at Ephesus", says the sponge captain. "The largest temple in the world, and they built it in a bog. Then the sea went away and left it."',
    clues: ['Artemis had a temple at Ephesus with a hundred and twenty-seven columns, each as high as a mast.', 'They built it on a marsh, on purpose. The river has been bringing down mud ever since.', 'Land south of Smyrna, across from Samos, and walk inland to where the harbour is now.'],
    sign: 'There is a flat green valley where the chart of Ptolemy has a harbour.', scene: 'You walk for an hour over what was once the sea. There are reeds, buffaloes, and one stork, who is standing on nothing. Under her is a drum of marble, and under the drum there is a hole. The frogs stop.', enter: 'Climb down into the pond',
    short: 'The greatest of temples, one of the Seven, lies under a frog pond. A man once burned it only to be famous, and everybody agreed never to say his name.',
    lore: 'The architect Chersiphron let down the stone over the door on sacks of sand. Pliny tells that it would not lie straight, that he wished to die, and that the goddess came by night and set it herself. In the temple stood an image that had fallen from the sky. It was burned in 356 BC, built again, and burned by the Goths. The river covered it with mud. John Turtle Wood looked for it for six years, and in the last days of 1869 found the pavement under twenty feet of silt. One column has been set up out of odd pieces. Storks do nest on it.' },
  { ...W, id: 'olympia', name: 'The Zeus of Olympia', model: 'rivergrove', lon: 21.33, lat: 37.61, radius: 130, site: 'godshop', gift: 'skyglass', pay: 430,
    needs: { found: ['delphi', 'colossus'], study: { folk: 3, relics: 4 } }, from: ['delphi', 'colossus'],
    link: 'In a doorstep at Delphi you read the name of a boy who won the foot race "at Pisa, before the ivory god". There was a Pisa in the Morea, on the river Alpheus. The god sat in his temple there, forty feet high. And then everybody forgot where it was. How do you mislay a thing like that?',
    clues: ['The Greeks used to stop their wars, in order to run.', 'They ran for Zeus, who sat there in gold and ivory, with his head against the roof.', 'It was on the river Alpheus, on the west side of the Morea. Land south of Zante, and follow the river up.'],
    sign: 'A brown river comes out through dunes and pine trees. The water has a leaf in it: wild olive.', scene: 'A flat field where two rivers meet. The farmer has never heard of any games. His plough has gone through a roof, and he would like to know whose it is. Below is a workshop, as high as a church.', enter: 'Climb down through the roof',
    short: 'A flat field where all Greece stopped fighting to watch boys run. The god who watched them, one of the Seven, was made in a workshop beside it.',
    lore: 'Pheidias made the statue about 435 BC, of ivory and gold on a wooden frame. Pausanias tells that he asked the god for a sign when the work was done, and that lightning at once struck the floor. The games ended about the year 393. The statue was taken to Constantinople, and was lost there in the great fire of 475. Mud from two rivers covered Olympia to a depth of four metres, until an English traveller found it in 1766. In the 1950s the workshop was dug up, with the moulds for the golden dress, and a cup on which is scratched: "I belong to Pheidias."' },
  { ...W, id: 'alexlight', name: 'The Pharos of Alexandria', model: 'qaitbay', lon: 29.886, lat: 31.216, notice: 'eyes', sky: FAIR, fits: 'by day in quiet weather', site: 'lampstair', gift: 'lampeye', pay: 440,
    needs: { found: ['lanterna', 'pharos'], study: { globe: 4, relics: 3 } }, from: ['pharos', 'lanterna'],
    link: 'There is a Roman light at Dover, and everybody there calls it the Pharos. The keeper in Genoa calls his own the Pharos too. "Every light is", he says. "After the first one." So where was the first one? "It was an island", he says. "It had a tower on it, a mile high."',
    clues: ['Every lighthouse in the world is named after one island.', 'The island is not an island any more: Alexander tied it to his new city with a road.', 'At Alexandria a fort stands on the point. The men who dive in the harbour know what it is standing on.'],
    sign: 'A yellow fort on the last rock of Alexandria. Its doorway is made of one red stone, forty feet long.', scene: 'The diver is called Ghattas, which means "diver". He takes you round the point, under the fort, to a crack in the rock where the swell goes in and does not come out. "It is dry inside", he says. "My father\'s father said so."', enter: 'Swim in with the swell',
    short: 'The mother of all lighthouses, one of the Seven, lies in six fathoms of clear water. The fort has been standing on her feet all the time.',
    lore: 'The lighthouse on the island of Pharos was finished about 280 BC, and was well over a hundred metres high. Several languages still call a lighthouse by its name. Lucian tells how the builder, Sostratos of Knidos, dealt with the king who wanted his own name on it. Earthquakes broke the tower, the worst of them in 1303 and 1323, and in the 1470s Sultan Qaitbay used the ruin for his fort. In 1994 divers mapped thousands of blocks, sphinxes and statues on the sea floor in front of it. The mirror that burned ships is a story.' },
  { ...W, id: 'pyramids', name: 'The Pyramids of Memphis', model: 'nilemouth', lon: 30.452, lat: 31.455, radius: 130, site: 'redroom', gift: 'littlepeak', pay: 520,
    needs: { found: ['alexlight', 'mausoleum'], study: { relics: 5, globe: 3 } }, from: ['alexlight', 'mausoleum'],
    link: 'The light has drowned, and the tomb is a castle wall. "You are looking at the young ones", says the Nile boatman. "The old one is still there. The old one was two thousand years old when the others were being born. It is a bit worn on top."',
    clues: ['Of the Seven Wonders, only the oldest is still standing.', 'It is not on the sea. You must leave the ship at the mouth of the Nile, and go up by boat for some days.', 'The western mouth of the river is at Rosetta, a little to the east of Alexandria. Ask for a boat to Cairo.'],
    sign: 'The sea turns brown, and then it turns sweet. A sail like a bird\'s wing comes out of the palms.', scene: 'Four days up the river, on sacks of rice, with a goat. On the fifth morning the mist goes up, and there are three hills beyond the palms, and hills do not have corners. High up on the north side of the largest there is a hole, and in the hole it is quite dark.', enter: 'Go in, with a candle',
    short: 'The first of the Seven, and the last. "Man is afraid of time", says the boatman, "and time is afraid of that."',
    lore: 'The Great Pyramid was built for King Khufu about 2560 BC and was 147 metres high. No building on earth was higher for nearly four thousand years. Two narrow shafts lead up from the king\'s chamber: one points to the south, where Orion passed, and one to the north, to the star Thuban, which then stood at the pole of the sky. English merchants were already visiting: in 1586 John Sanderson of the Levant Company went inside, and shipped home six hundredweight of mummies, to be sold as medicine. The saying about time is an old Arab one.' },
  { ...W, id: 'babylon', name: 'The Hanging Gardens of Babylon', model: 'caravanroad', lon: 36.12, lat: 36.66, radius: 140, site: 'gardenvault', gift: 'gardenseal', pay: 560,
    needs: { found: ['mausoleum', 'olympia'], study: { globe: 5, relics: 5, folk: 4 } }, from: ['mausoleum', 'olympia'],
    link: 'A queen built a house for a king who was dead. A god was carried off to the house of a rich man. "And there was a king who built a mountain", says the pilot, "for a wife who missed hers. With trees on it. In a country as flat as a plate." Nobody has seen it for two thousand years. John Eldred, of the Turkey merchants, has seen the plate.',
    clues: ['Nebuchadnezzar\'s queen came from the hills, and was homesick. So he made her a hill, with a garden on every step.', 'It stood at Babylon, by the Euphrates. No ship goes there, but caravans do, by way of Aleppo.', 'The English leave their ships at Scanderoon, in the last corner of the Middle Sea, and join the camels.'],
    sign: 'The last corner of the Middle Sea. Mountains, marsh, and a very long line of camels, all looking at you.', scene: 'Aleppo, then Bir, then sixteen days down the Euphrates on a raft of goatskins. Then heaps of brick, as far as you can see. The camel boy leads you to a heap with a tamarisk on it. "There is no water here", he says, "and it is green."', enter: 'Dig where it is green',
    short: 'A mountain that a king built for a homesick wife, one of the Seven. Nobody has ever found it. It is under a tamarisk, and it still drips.',
    lore: 'Greek writers tell that Nebuchadnezzar built the gardens about 580 BC for his wife Amytis, who missed the hills of Media. No Babylonian text speaks of them, and nobody has ever found them. Some scholars think that they were really at Nineveh, and were built by Sennacherib a hundred years earlier. The stepped tower at Borsippa was dedicated to the seven planets. The Babylonians counted in sixties, and our hours and minutes still do. The merchants Newbery, Fitch and Eldred went from Scanderoon to Babylon in 1583.' },
];

export const NAMES = { babylon: { field: 'relics', at: [4, 8], seen: ['A Damp Heap', 'A heap of bricks with a bush on it. It is a damp heap. You have come nine hundred miles.'], kind: ['A Hill with Pipes', 'It was built in steps, with tar and lead between the bricks, so that nothing should leak. What was up there, that had to be watered? And for whom?'] } };
export const STARS = { colossus: [5], mausoleum: [5], ephesus: [5], olympia: [5], alexlight: [5], pyramids: [5], babylon: [5] };

/** What lies in the seven places. No words here about what they have in common: one can see it when all of them are side by side. */
export const GIFTS = {
  suncup: { name: 'The Cup of the Night Voyage', icon: 'cup', text: 'From Rhodes. Beaten gold, no bigger than an egg. In the bottom sits a black bead. It is always cold.' },
  queenring: { name: 'The Queen\'s Ring', icon: 'gem', text: 'From Halicarnassus. A plain ring with a black stone. It leaves no shadow on your hand.' },
  fallenstone: { name: 'The Stone That Fell', icon: 'star', text: 'From Ephesus. Black, heavy, and melted on one side. Compasses do not like it.' },
  skyglass: { name: 'The Glass from the Floor', icon: 'fire', text: 'From Olympia. A finger of green glass, as lightning makes it. There is something black inside, and it is perfectly round.' },
  lampeye: { name: 'The Keeper\'s Eye', icon: 'spyglass', text: 'From Alexandria. A lens with a black speck in the middle. Through it, the night has one star too many.' },
  littlepeak: { name: 'The Little Mountain', icon: 'sight', text: 'From Memphis. The pyramid once more, as long as your thumb, in black stone. No tool has touched it.' },
  gardenseal: { name: 'The Gardener\'s Seal', icon: 'leaf', text: 'From Babylon. Roll it over clay, and it draws a tree, a queen, and seven dots in the sky.' },
};

export const PAGES = {
  // Rhodes
  sunfoot: { name: 'The foot', text: 'You lay your string along it, from the heel to the great toe. Ten cubits.' },
  sunrule: { name: 'Chares\'s rule', draw: 'sunrule', text: 'Scratched into the plaster, with a compass: a man standing up, and beside him his own foot, laid end to end.' },
  sunteam: { name: 'The four horses', text: 'Round the rim of the wheel, in Greek: "EOUS wakes. AITHON climbs. PHLEGON burns. PYROIS sinks."' },
  suncup: { name: 'The floor of small stones', draw: 'suncup', text: 'The Sun is asleep in a golden cup, on a black sea. His horses swim before him, back to where they started. The one who was last is in front.' },
  // Halicarnassus
  beanfour: { name: 'From the overseer\'s book', text: '"They will not share a side. Skopas wants the first light. Bryaxis says that paint lives longest where the sun never comes. Timotheos is from the islands, and is always cold: he has the noon. Leochares came late, and works until supper."' },
  beanherald: { name: 'The herald\'s list', text: '"The Queen gave a prize for the best words about the King. Theopompos won it. She took the prize back from him, and laid it here herself."' },
  beancup: { name: 'Scratched by a servant', text: '"Every evening she has me stir a spoon of him into it. I do not look. She says that he has a better house now than the one with the lions."' },
  beandoor: { name: 'Over the table', text: '"THE SPEAR HE HAD. THE LION HE WAS. THE COIN IS UNDER HIS TONGUE. GIVE HIM WHAT I GAVE HIM."' },
  // Ephesus
  frogbone: { name: 'The wrestler\'s ankle', text: 'A knuckle bone on a thong. Six words are cut round it: ASKION, KATASKION, LIX, TETRAX, DAMNAMENEUS, AISION. Nobody could throw him while he wore it.' },
  froggloss: { name: 'A priest\'s crib', text: '"For the new girl. LIX is what you stand on. AISION is a true word. TETRAX has four quarters. KATASKION is what you see by, and ASKION is what you see without it. DAMNAMENEUS tames them all, and comes up every morning."' },
  frogsand: { name: 'Chersiphron\'s first tablet', text: '"The stone for over the door is too great for any rope. I have laid it on a bed of sand, in five sacks. Let the lowest run out first, and so upward. Then it comes down like a man into a bath."' },
  frognight: { name: 'Chersiphron\'s second tablet', text: '"It does not lie straight. I shall not live with it. I have put out the lamps, and lain down on the step." Under this, in the same hand, but quicker: "It lies straight. I never touched it. There is something on the step."' },
  // Olympia
  shoptruce: { name: 'The heralds\' stone', text: '"PUT DOWN YOUR SPEARS. COME IN THE FIFTH YEAR, COUNTING THE ONE YOU STAND IN. COME WHEN SHE IS ROUND."' },
  shopcoin: { name: 'A coin of Elis', draw: 'shopcoin', text: 'The god on his chair. The top of the coin has been worn off by thumbs.' },
  shopprize: { name: 'A runner\'s letter', text: '"Mother, I won. No, there is no gold in it. They cut it from the tree behind the temple, and He wears the same."' },
  shopboy: { name: 'The apprentice\'s wall', text: '"The smith has sent the lady. The staff is late, as always. The master would not wait. He looked up at that open hand and said: ARE YOU CONTENT? I shall never be dry again."' },
  // Alexandria
  lamprose: { name: 'The floor', text: 'A rose of the winds in black and white stone. Greek seamen have worn the north quite smooth.' },
  lampplaster: { name: 'The great inscription', draw: 'lampplaster', text: 'White plaster, and letters a foot high: "KING PTOLEMY, TO THE SAVIOUR GODS, FOR THOSE WHO SAIL." A piece has come off at one corner.' },
  lampletter: { name: 'A letter to Knidos', text: '"The King wants a name on it, and has told me whose. I have given him the best white plaster that money can buy. It will last a hundred years. I can wait."' },
  // Memphis
  redgang: { name: 'Red paint on a block', draw: 'redgang', text: 'Written by the gang that pulled it: "FRIENDS OF KHUFU. Side of the house: 440. In to the middle, and up to the top. For every 11 in, 14 up."' },
  redsouth: { name: 'The south wall', text: '"He is SAH, who strides over the river of the sky with three stones in his belt."' },
  rednorth: { name: 'The north wall', text: '"He goes to THE ONES WHO ARE NEVER TIRED, who do not go down to wash their feet. He is the nail that they turn on."' },
  redcaliph: { name: 'The Caliph\'s astronomer', draw: 'redcaliph', text: '"We came in by force, in the year 217, and found an empty box. I looked up the northern hole all night. The nail of the sky has been pulled out since they built this, and knocked in again elsewhere. In their day it was in the Dragon."' },
  // Babylon
  vaultboy: { name: 'A schoolboy\'s tablet', draw: 'vaultboy', text: '"Fifty-seven. Fifty-eight. Fifty-nine." Then one single wedge again, further to the left. The teacher has added: "Good."' },
  vaultpots: { name: 'The gardener\'s order', text: '"The Queen\'s trees drink a hundred pots. Not one more, or it rains in the throne room."' },
  vaulttower: { name: 'The tower of steps', draw: 'vaulttower', text: 'Seven steps of glazed brick, each in its own colour. Water runs down it, in lead.' },
  vaultqueen: { name: 'Of the Queen', text: '"She will not go up it like a stair. She walks one garden a day, and takes the days as they come, with SHAMASH first. In seven days she has been everywhere, and she is a little less sad."' },
  vaultgods: { name: 'Seven bowls', text: 'Each has a name. SHAMASH, the Sun: gold. SIN, the Moon: silver. NERGAL: red. NABU: blue. MARDUK: orange. ISHTAR: white. NINURTA: black.' },
  vaultcook: { name: 'What the cook says', text: 'He counts on his fingers. "Marduk is Jupiter, and Ishtar is Venus, any sailor knows that. Nabu is Mercury, the one with the letters. Nergal is Mars, and the old black one is Saturn. My wife is French, Captain. She has them all in the week."' },
};

const MASTERS = ['Skopas', 'Bryaxis', 'Timotheos', 'Leochares'], WIND = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
const pull = (group, value, at, label, near, more) => ({ kind: 'pulls', group, value, at, label, near, ...more });
const read = (page, near, from, at, label, text, more) => ({ kind: 'read', page, near, view: { from, at }, label, text, ...more });
const dial = (names, start, near, from, at, label, text) => ({ kind: 'dial', steps: names.length, start, names, near, view: { from, at }, label, text });

/** For ../sites.js. North is -z, metres. The pictures are in js/site/wonders.js. */
export const SITES = {
  suncellar: {
    name: 'Under the hill of the Sun', start: 'stair', gift: 'suncup', enter: 'The walls are black with old smoke. Something was cast here, a piece at a time.', out: { node: 'stair', at: [0, 2.6, 9.6], label: 'Up to the daylight' },
    sounds: { run: 'chain' }, dull: ['You think. Bronze ticks in the warm.', 'You think of nine hundred camels.'], marks: ['Eous', 'Aithon', 'Phlegon', 'Pyrois'],
    nodes: { stair: { name: 'The stair', at: [0, 6], look: 0, to: ['hall'] }, hall: { name: 'The casting floor', at: [0, 1], look: 0, to: ['stair', 'foot', 'plans', 'doors'] }, foot: { name: 'The great foot', at: [-3.6, -0.6], look: 285, to: ['hall'] }, plans: { name: 'The drawings', at: [3.8, -0.4], look: 80, to: ['hall'] }, doors: { name: 'The bronze door', at: [0, -2.6], look: 0, to: ['hall', 'team'] }, team: { name: 'Behind the door', at: [0, -9], look: 0, to: ['doors'] } },
    gates: { team: { from: 'doors', until: 'height', shut: 'A door of green bronze. There is a wheel beside it, and a chain.' } },
    things: {
      toe: read('sunfoot', ['foot', 'hall'], [-4, 1.7, -0.6], [-7, 0.9, -1.6], 'The foot', 'A left foot of green bronze, as large as a boat. They must have forgotten it.'),
      rule: read('sunrule', ['plans', 'hall'], [4.2, 1.7, -0.6], [6.9, 1.8, -0.6], 'Scratches on the wall', 'A man, drawn with a compass, and something laid beside him, over and over.'),
      height: dial(['X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC', 'C', 'CX', 'CXX'], 2, ['doors'], [-1.6, 1.6, -5], [-1.95, 1.5, -6.6], 'The wheel', 'It counts cubits, by tens. Over it is written: HOW HIGH?'),
      chain: { kind: 'lever', near: ['doors'], label: 'The chain', act: 'Pull the chain', view: { from: [1.6, 1.6, -5], at: [1.95, 1.5, -6.6] }, solve: 'height', answer: { height: 6 } },
      rim: read('sunteam', ['team'], [0, 2, -11.4], [0, 3.15, -14.4], 'The rim of the wheel', 'A wheel of rays, with four horses under it, and Greek all round the edge.'),
      floor: read('suncup', ['team'], [2.6, 2.2, -10], [3.4, 0, -11.6], 'The floor', 'Small coloured stones: a black sea, and somebody asleep on it.'),
      eous: pull('team', 0, [-2.1, 1.35, -13.9], 'Eous', ['team']), pyrois: pull('team', 3, [-0.7, 1.35, -13.9], 'Pyrois', ['team']), phlegon: pull('team', 2, [0.7, 1.35, -13.9], 'Phlegon', ['team']), aithon: pull('team', 1, [2.1, 1.35, -13.9], 'Aithon', ['team']),
    },
    tune: [0, 1, 2, 3],
    stages: [
      { id: 'height', title: 'The bronze door', done: 'A weight goes down behind the wall, for a long time. The door folds back like a pair of hands.', wrong: 'The chain comes a foot, and stops. He was not that high.',
        hints: ['He left you one foot. What can one do with one foot?', 'Measure the foot, and look at the drawing: how many of his own feet high is a man?', 'The drawing lays the foot along him, again and again. Count how often, and multiply.'] },
      { id: 'team', title: 'The four horses', end: true, other: [3, 2, 1, 0], wrong: 'The four heads swing up again, all at once. One of them seems to snort.',
        done: 'Day goes round the wheel, from one side to the other. Then the wall behind it opens, and he is there, lying on his side, looking at you with one enormous eye.',
        deep: 'It grows dark first. Something small comes rolling over the floor, a long way, and stops at your boot. Then the wall opens, and he is there, lying on his side, looking at you with one enormous eye.',
        hints: ['Each of them has a name, and each name does something. When?', 'Read the rim of the wheel. He gets up, he climbs, he burns, he goes down.', 'Put the four words of the rim beside a day: morning, forenoon, noon and evening.'] }],
  },
  beanstair: {
    name: 'The stair among the beans', start: 'stair', gift: 'queenring', enter: 'Twelve steps of white marble. Above you somebody is watering the beans.', out: { node: 'stair', at: [0, 2.6, 9.2], label: 'Up to the beans' },
    dull: ['You think. A bean falls on your hat.', 'You think of the Knights, going home to supper.'], marks: ['Crown', 'Cup', 'Spear', 'Lion', 'Coin'],
    nodes: { stair: { name: 'The stair', at: [0, 5.6], look: 0, to: ['court'] }, court: { name: 'The round court', at: [0, 0], look: 0, to: ['stair', 'stone'] }, stone: { name: 'The green stone', at: [0, -4], look: 0, to: ['court', 'table'] }, table: { name: 'The king\'s room', at: [0, -9.4], look: 0, to: ['stone'] } },
    gates: { table: { from: 'stone', until: 'masters', shut: 'One green stone, as big as a cart. It was let down from above, and it does not go up for shouting.' } },
    things: {
      book: read('beanfour', ['court', 'stair'], [3.4, 1.6, 1.4], [5.1, 1.5, 2.2], 'A shelf', 'Wax tablets, in a niche. An overseer\'s, by the tone.'),
      north: dial(MASTERS, 2, ['court'], [0.9, 1.7, -2], [2.0, 1.5, -4.6], 'The north side', 'Four names go round behind a slit. The frieze over it is still blue.'),
      east: dial(MASTERS, 3, ['court'], [2.6, 1.7, -0.6], [5.05, 1.5, -0.9], 'The east side', 'Four names go round behind a slit.'),
      south: dial(MASTERS, 1, ['court'], [-2, 1.7, 2.2], [-2.6, 1.5, 4.5], 'The south side', 'Four names go round behind a slit. The marble has gone quite yellow.'),
      west: dial(MASTERS, 0, ['court'], [-2.6, 1.7, -0.6], [-5.05, 1.5, -0.9], 'The west side', 'Four names go round behind a slit.'),
      push: { kind: 'lever', near: ['stone'], label: 'The green stone', act: 'Lean on it', view: { from: [0, 1.6, -4.2], at: [0, 1.4, -6.2] }, solve: 'masters', answer: { north: 1, east: 0, south: 2, west: 3 } },
      list: read('beanherald', ['table'], [-2, 1.6, -10.6], [-4, 1.6, -11.2], 'Painted on the left', 'A list of names, all crossed out but one.'),
      servant: read('beancup', ['table'], [2, 1.2, -10.6], [4, 0.9, -11.2], 'Low down on the right', 'Somebody has sat here on the floor, waiting, with a nail in his hand.'),
      over: read('beandoor', ['table'], [0, 1.9, -11.2], [0, 2.75, -14.2], 'Over the table', 'Greek, in gold, and not a word too many.'),
      spear: pull('gift', 2, [-1.8, 1.25, -13.2], 'The spear', ['table']), crown: pull('gift', 0, [-0.9, 1.25, -13.2], 'The crown', ['table']), lion: pull('gift', 3, [0, 1.25, -13.2], 'The lion', ['table']), cup: pull('gift', 1, [0.9, 1.25, -13.2], 'The cup', ['table']), coin: pull('gift', 4, [1.8, 1.25, -13.2], 'The coin', ['table']),
    },
    tune: [0],
    stages: [
      { id: 'masters', title: 'The green stone', done: 'It goes up. It weighs as much as your ship, and it goes up like a curtain, because each of the four is pulling at his own corner.', wrong: 'You lean on it. Somewhere, two sculptors begin to argue.',
        hints: ['Four sides, and four men who would not share. What did each of them want?', 'The sun gets up in one of these walls, and goes to bed in another. It is never in the north.', 'One wants the morning, one the noon, and one has to live without the sun. The one who is left takes the side that is left.'] },
      { id: 'gift', title: 'The king\'s table', end: true, other: [1], wrong: 'You lay it on the table. The table goes down a little, thinks about it, and comes up again.',
        done: 'You lay the crown on the table: the best words that anybody had. Slowly the back wall turns round. He is standing there in his chariot, with four white horses, as tall as a house, and she is beside him.',
        deep: 'You fill the cup from your flask, and set it down. It is empty. You did not see it happen. At the bottom lies a ring. Then the back wall turns round, and he is standing there in his chariot, as tall as a house, and she is beside him.',
        hints: ['Five things. The writing over the table says something about three of them.', 'So it is not the spear, the lion or the coin. What did the Queen lay here herself?', 'The herald tells of a prize for the best words. Which thing on the table looks like a prize?'] }],
  },
  frogpond: {
    name: 'Under the frog pond', start: 'hole', gift: 'fallenstone', enter: 'Green light comes down through the water weed. The columns go on into it, farther than you can see.', out: { node: 'hole', at: [0, 3.4, 8.6], label: 'Up to the stork' },
    sounds: { step: 'splash' }, dull: ['You think. A frog thinks too.', 'You try to remember the name of the man who burned it. That is what he wanted.'],
    nodes: { hole: { name: 'The hole', at: [0, 5.6], look: 0, to: ['aisle'] }, aisle: { name: 'Between the columns', at: [0, 1.4], look: 0, to: ['hole', 'stones'] }, stones: { name: 'The six stones', at: [0, -2.6], look: 0, to: ['aisle', 'door'] }, door: { name: 'The great door', at: [0, -9.5], look: 0, tilt: 7, to: ['stones'] } },
    gates: { door: { from: 'stones', until: 'words', shut: 'The water is deep here, and the far side is a wall of weed. Six stones stand up out of it, each on a stalk.' } },
    things: {
      bone: read('frogbone', ['aisle', 'hole'], [-2, 1.3, 0], [-3.4, 0.7, -0.8], 'Something in the silt', 'A bone, on a thong. It was somebody\'s luck.'),
      gloss: read('froggloss', ['aisle'], [1.7, 1.6, -0.4], [3.05, 1.6, -1.2], 'Paint on a column', 'Small, hasty letters, at the height of a girl\'s eyes.'),
      moon: pull('words', 0, [-2.25, 1.2, -7.2], 'The dark', ['stones']), sun: pull('words', 4, [-1.35, 1.2, -7.2], 'The sun', ['stones']), mouth: pull('words', 5, [-0.45, 1.2, -7.2], 'The mouth', ['stones']), lamp: pull('words', 1, [0.45, 1.2, -7.2], 'The light', ['stones']), hill: pull('words', 2, [1.35, 1.2, -7.2], 'The ground', ['stones']), year: pull('words', 3, [2.25, 1.2, -7.2], 'The year', ['stones']),
      first: read('frogsand', ['door'], [-2.6, 1.6, -11.2], [-4.1, 1.5, -12], 'A lead tablet', 'It is signed: Chersiphron, who built this.'),
      second: read('frognight', ['door'], [2.6, 1.6, -11.2], [4.1, 1.5, -12], 'Another lead tablet', 'The same man. He has pressed so hard that the lead is torn.'),
      sack4: pull('lintel', 3, [1.55, 2.05, -14], 'The fourth sack', ['door'], { tune: 'sacks' }), sack1: pull('lintel', 0, [-1.55, 0.55, -14], 'The first sack', ['door'], { tune: 'sacks' }), sack3: pull('lintel', 2, [-1.55, 1.55, -14], 'The third sack', ['door'], { tune: 'sacks' }), sack5: pull('lintel', 4, [-1.55, 2.55, -14], 'The top sack', ['door'], { tune: 'sacks' }), sack2: pull('lintel', 1, [1.55, 1.05, -14], 'The second sack', ['door'], { tune: 'sacks' }),
      lamp1: pull('lintel', 5, [-2.2, 3.3, -13], 'A lamp', ['door'], { say: 'It goes out. The dark comes one step nearer.' }), lamp2: pull('lintel', 6, [0, 3.8, -13], 'A lamp', ['door'], { say: 'It goes out. The dark comes one step nearer.' }), lamp3: pull('lintel', 7, [2.2, 3.3, -13], 'A lamp', ['door'], { say: 'It goes out. The dark comes one step nearer.' }),
    },
    sacks: [0, 1, 2, 3, 4], tune: [0, 1, 2, 3, 4, 5],
    stages: [
      { id: 'words', title: 'The six words', done: 'With the sixth, all the frogs begin at once. The water goes down, step by step, and there is a road, and at the end of it a door for giants.', wrong: 'The stones sink, and come up again, dripping. It was not a word.',
        hints: ['Nobody could throw the wrestler. What did he have?', 'The bone has six words in their order. The paint on the column says what each of them means.', 'Take the first word on the bone, find its picture on the paint, and touch that stone. Then the second.'] },
      { id: 'lintel', title: 'The stone over the door', end: true, other: { any: [5, 6, 7] }, wrong: 'The great stone tips to one side, and the sacks fill again from somewhere. It does not lie straight.',
        done: 'The sand runs out with a sound like the sea. The stone comes down, and settles, and you do not even feel it. Behind the open door she stands, with bees on her dress, and all the gold in the world behind her.',
        deep: 'You sit down on the step, in the dark. You mean to stay awake. When you open your eyes it is light, and the stone lies straight, and nobody has touched the sand. There is something on the step, beside your hand. Behind the open door she stands, with bees on her dress.',
        hints: ['A stone that no rope can hold is lying on something. What?', 'On five sacks of sand. The builder has written down which one to empty first.', 'He wants the stone to sink like a man into a bath. A man does not begin with his head.'] }],
  },
  godshop: {
    name: 'The workshop by the river', start: 'roof', gift: 'skyglass', enter: 'It is exactly as large as the temple was, so that he could see how it would look. The tools are still on the bench.', out: { node: 'roof', at: [0, 4.2, 9.2], label: 'Up to the plough' },
    dull: ['You think. Somebody\'s daughter runs across the roof.', 'You sit down where he sat. It does not help you either.'],
    nodes: { roof: { name: 'Under the hole', at: [0, 6], look: 0, to: ['bench'] }, bench: { name: 'The work bench', at: [0, 0.6], look: 0, to: ['roof', 'screen'] }, screen: { name: 'The painted screen', at: [0, -2.6], look: 0, to: ['bench', 'model'] }, model: { name: 'Before the god', at: [0, -9.6], look: 0, tilt: 6, to: ['screen'] } },
    gates: { model: { from: 'screen', until: 'truce', shut: 'A screen of cedar, from wall to wall, with two bronze armies on it. They are holding it shut between them.' } },
    things: {
      stone: read('shoptruce', ['bench', 'roof'], [-2.4, 1.6, 0.2], [-4.6, 1.5, -0.4], 'A stone with a staff on it', 'A herald\'s stone. They carried the words to every town in Greece.'),
      letter: read('shopprize', ['bench'], [1.8, 1.7, -0.2], [2.9, 1.0, -1.0], 'On the bench', 'A potsherd, written on by somebody who was out of breath.'),
      years: dial(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], 0, ['screen'], [-1.3, 1.6, -4.4], [-1.6, 1.5, -6.4], 'The ring of years', 'YEARS FROM ONE TO THE NEXT, it says.'),
      moon: dial(['Dark', 'Young', 'Half, and growing', 'Nearly round', 'Round', 'Going', 'Half, and going', 'Old'], 1, ['screen'], [1.3, 1.6, -4.4], [1.6, 1.5, -6.4], 'The ring of the moon', 'A small silver moon turns in it.'),
      part: { kind: 'lever', near: ['screen'], label: 'Two clasped hands', act: 'Part the hands', view: { from: [0, 1.6, -4.4], at: [0, 1.4, -6.4] }, solve: 'truce', answer: { years: 3, moon: 4 } },
      coin: read('shopcoin', ['model'], [2.4, 1.6, -10], [3.6, 1.05, -10.9], 'A coin', 'It is lying on the last drawing, to hold it down.'),
      boy: read('shopboy', ['model'], [-3, 1.5, -10], [-4.8, 1.3, -10.8], 'Charcoal on the wall', 'A boy wrote this. The wall round it is burnt.'),
      right: dial(['Open', 'An eagle', 'A thunderbolt', 'Victory', 'A cup'], 1, ['model'], [-1.2, 2.3, -11.6], [-1.75, 2.6, -14.2], 'His right hand', 'The model is three times as tall as you. The hand turns at the wrist, and there is a box of things to put in it.'),
      left: dial(['A shield', 'A staff', 'Open', 'A thunderbolt', 'A spear'], 0, ['model'], [1.2, 2.3, -11.6], [1.75, 2.6, -14.2], 'His left hand', 'It is raised, as if to hold something tall.'),
      head: dial(['Nothing', 'A crown of gold', 'A helmet', 'A lion\'s skin', 'A wreath of leaves'], 1, ['model'], [0, 3.2, -11.8], [0, 4.3, -14.4], 'His head', 'It is the kindest face that you ever saw, and you would not like to argue with it.'),
      oil: { kind: 'lever', near: ['model'], label: 'The lamp at his feet', act: 'Light the lamp', view: { from: [0, 1.5, -11.6], at: [0, 0.8, -13.1] }, solve: 'god', answer: { right: 3, left: 1, head: 4 }, other: { right: 3, left: 2, head: 4 } },
    },
    stages: [
      { id: 'truce', title: 'The two armies', done: 'The hands let go. One army goes to the left and one to the right, and between them stands a chair as high as a house.', yearsWrong: 'The hands hold on. That is not how long one had to wait.', moonWrong: 'One hand lets go. The other is still looking at the moon.',
        hints: ['When did the Greeks put down their spears? The heralds carried it about with them.', 'The Greeks counted the first year as well. If this is the first, how long is it until the fifth?', 'Count the years between, and not the one you stand in. And look for a word in the oath that fits a moon.'] },
      { id: 'god', title: 'The god in the chair', end: true, rightWrong: 'The flame bends towards his right hand, and goes out.', leftWrong: 'The flame bends towards his left hand, and goes out.', headWrong: 'The flame stands up tall, looks at his head, and goes out.',
        done: 'The flame stands still. Light runs up the staff, over the gold and the ivory, and into his eyes, and he looks at you as he looked at them. You find that you have taken off your hat.',
        deep: 'The flame stands still. Then there is a crack, out of a blue sky, straight through the roof. When you can see again he is looking at you as he looked at the master, and in the floor there is a small black hole. Something in it is still warm.',
        hints: ['He was seen by everybody in Greece, and people put him on their money.', 'The coin shows both his hands. For the head, ask what the winners got, and from which tree.', 'Put into his hands what the coin has in them. On his head goes what the runner wrote home about.'] }],
  },
  lampstair: {
    name: 'Under the fort', start: 'crack', gift: 'lampeye', enter: 'Red granite, as smooth as a table. It is the foot of a stair that once went up four hundred feet.', out: { node: 'crack', at: [0, 1.6, 8.8], label: 'Out with the swell' },
    sounds: { step: 'splash' }, dull: ['You think. The sea breathes in, and out.', 'You are sure that the lighthouse keeper would know. He has been dead for a while.'],
    nodes: { crack: { name: 'The crack in the rock', at: [0, 7], look: 0, to: ['well'] }, well: { name: 'The foot of the stair', at: [0, 3.2], look: 0, tilt: 4, to: ['crack', 'eye'] }, eye: { name: 'The stone eye', at: [0, -3.6], look: 0, to: ['well', 'names'] }, names: { name: 'The keeper\'s hall', at: [0, -9.4], look: 0, to: ['eye'] } },
    gates: { names: { from: 'eye', until: 'beam', shut: 'A slab of granite, and in the middle of it a round eye of glass. It is looking for something.' } },
    things: {
      rose: read('lamprose', ['well'], [0, 2.3, 1], [0, 0, -1.4], 'The floor', 'Black stone and white stone, in eight long points.'),
      mirror1: dial(WIND, 4, ['well'], [-2.5, 1.8, 0.7], [-4, 1.4, -1.5], 'The left mirror', 'Bronze, polished like water. A finger of sunlight falls on it from high up in the old stair.'),
      mirror2: dial(WIND, 1, ['well'], [2.5, 1.8, 0.7], [4, 1.4, -1.5], 'The right mirror', 'Its sister. She turns as easily as if she had been oiled this morning.'),
      lid: { kind: 'lever', near: ['eye'], label: 'The stone eye', act: 'Lift the eyelid', view: { from: [0, 1.6, -3.8], at: [0, 1.5, -5.6] }, solve: 'beam', answer: { mirror1: 2, mirror2: 7 } },
      wall: read('lampplaster', ['names'], [0, 1.9, -10.6], [0, 2.6, -14.2], 'The great inscription', 'A king\'s letters, and a king\'s wall.'),
      letter: read('lampletter', ['names'], [-2.6, 1.5, -10.4], [-4.2, 1.2, -11], 'A jar with a letter in it', 'It was never sent. Perhaps he thought better of it.'),
      builder: dial(['Alexander', 'Caesar', 'Cleopatra', 'Ptolemy', 'Sostratos'], 0, ['names'], [1.8, 1.6, -11], [2.7, 1.45, -13.8], 'A ring of names', 'WHOSE LIGHT IS THIS? it says, very small.'),
      flame: { kind: 'lever', near: ['names'], label: 'The fire basket', act: 'Strike a light', view: { from: [-1.4, 1.6, -11], at: [-1.9, 1.2, -13.4] }, solve: 'name', answer: { builder: 3 }, other: { builder: 4 } },
    },
    stages: [
      { id: 'beam', title: 'The stone eye', done: 'The sun comes down the stair, crosses the hall, crosses it again, and goes into the eye like a key. The slab rolls away to one side.', mirror1Wrong: 'You lift the lid. The eye sees nothing. The light has got lost at the first mirror.', mirror2Wrong: 'You lift the lid. The eye sees nothing. The second mirror has the light, and is showing it to a wall.',
        hints: ['The eye wants light. Where in this hall is there any?', 'The sunbeam falls on the left mirror. Send it to the right one, and from there to the eye. The floor says where north is.', 'Stand at the left mirror: which way is its sister? Then stand at the sister: which way is the eye? Read both off the floor.'] },
      { id: 'name', title: 'Whose light?', end: true, builderWrong: 'A spark, and a little smoke. Not his, it seems.',
        done: 'The fire takes hold with a roar. The King\'s name stands over it in white, a foot high. Then you see how far up the light goes, and what is still standing in the dark above you.',
        deep: 'The fire takes hold with a roar. One after another the King\'s letters crack, and fall, and under them there are others, cut deep into the stone. From the last of them something drops into your hand. It is round, and clear, and it looks at you.',
        hints: ['There is a name on the wall. It is a foot high.', 'A king had this built. He was not Alexander, and Cleopatra came much later.', 'Read the second word of the great inscription aloud.'] }],
  },
  redroom: {
    name: 'Inside the first of the Seven', start: 'throat', gift: 'littlepeak', enter: 'The candle does not reach the roof. You cannot get a hair between the stones.', out: { node: 'throat', at: [0, 1.4, 9.2], label: 'Down to the desert' },
    dull: ['You think. All that stone thinks with you, and says nothing.', 'You blow out the candle for a moment, to hear what a king hears.'],
    nodes: { throat: { name: 'The end of the passage', at: [0, 6], look: 0, to: ['gallery'] }, gallery: { name: 'The high gallery', at: [0, 1], look: 0, tilt: 6, to: ['throat', 'slab'] }, slab: { name: 'The hanging stone', at: [0, -2.6], look: 0, to: ['gallery', 'box'] }, box: { name: 'The red room', at: [0, -10], look: 0, to: ['slab'] } },
    gates: { box: { from: 'slab', until: 'height', shut: 'A slab of granite hangs in its grooves. It is meant to come down, and it has. Beside it are three columns of small signs.' } },
    things: {
      gang: read('redgang', ['gallery', 'throat'], [1, 1.7, 0.4], [2.35, 1.8, -0.6], 'Red paint', 'No king wrote that. It was the men who did the pulling.'),
      hundreds: dial([0, 1, 2, 3, 4, 5].map((i) => (i ? `${i} ${i > 1 ? 'coils' : 'coil'} of rope` : 'No rope')), 4, ['slab'], [-1.2, 1.6, -4.6], [-1.75, 1.5, -6.4], 'Coils of rope', 'HOW HIGH IS HIS HOUSE? A coil of rope is a hundred cubits.'),
      tens: dial(['No hoops', '1 hoop', '2 hoops', '3 hoops', '4 hoops', '5 hoops', '6 hoops', '7 hoops', '8 hoops', '9 hoops'], 4, ['slab'], [1.2, 1.6, -4.6], [1.75, 1.5, -6.4], 'Hoops', 'A hoop, such as one puts round a cow\'s feet, is ten cubits.'),
      lift: { kind: 'lever', near: ['slab'], label: 'The hanging stone', act: 'Put your shoulder under it', view: { from: [0, 1.5, -4.6], at: [0, 1, -6.4] }, solve: 'height', answer: { hundreds: 2, tens: 8 } },
      south: read('redsouth', ['box'], [-1.4, 1.7, -9.6], [-3, 1.6, -7.35], 'The wall behind you', 'The signs are so finely cut that you find them with your fingers first.', { spot: [-3, 1.6, -7.35] }),
      north: read('rednorth', ['box'], [-1.8, 1.7, -11], [-3, 1.6, -14.4], 'The wall before you', 'The same hand, and the same king.'),
      caliph: read('redcaliph', ['box'], [3, 1.6, -10.6], [4.6, 1.5, -11], 'Arabic, in ink', 'He was seven hundred years here before you, and just as disappointed.'),
      shaft: dial(['North', 'East', 'South', 'West'], 1, ['box'], [-0.7, 1.7, -11], [-0.62, 1.06, -12.3], 'The slot in the lid', 'On the red box lies a disc with an arrow. Two holes no wider than your hand go up through the walls, all the way to the sky.'),
      star: dial(['The Dog Star', 'The Belt of Orion', 'The Pole Star', 'The Dragon\'s star', 'The Evening Star'], 0, ['box'], [0.7, 1.7, -11], [0.62, 1.06, -12.3], 'The ring of stars', 'Five stars of silver, let into the stone.'),
      open: { kind: 'lever', near: ['box'], label: 'The red box', act: 'Slide the lid', view: { from: [0, 1.75, -11.2], at: [0, 0.75, -13] }, solve: 'sky', answer: { shaft: 2, star: 1 }, other: { shaft: 0, star: 3 } },
    },
    stages: [
      { id: 'height', title: 'The hanging stone', done: 'You straighten your back, and a stone of fifty tons comes up with you, as if it had only been waiting to be asked properly.', hundredsWrong: 'You heave. It does not even notice. The rope is wrong.', tensWrong: 'It moves by the thickness of a nail. The rope is right. The hoops are not.',
        hints: ['The men who built it knew how high it would be. They wrote it on the job.', 'In to the middle is half of 440. How often does 11 go into that?', 'Take 14 as many times as 11 goes into it. Then count hundreds in coils, and tens in hoops.'] },
      { id: 'sky', title: 'Where the king went', end: true, shaftWrong: 'The lid grinds, and stops. There is nothing on that side but stone.', starWrong: 'Far up in the stone something moves a hand\'s breadth, and stops. The way is right. What you have set there is not.',
        done: 'A long way up a stone slides aside, and in the southern hole there are three stars, one under another. The lid moves by itself. The box is empty. But on the inside of the lid is the whole sky, in gold.',
        deep: 'A long way up a stone slides aside. In the northern hole there is one faint star, and it does not move, although all the others do. The lid slides. The box is empty, but for one small thing that stands in the exact middle, on its point.',
        hints: ['Two walls say where he went, and they do not agree. Begin with one.', 'Three stones in a belt. You have steered by them all winter. On which side of the sky are they?', 'Turn the arrow to the wall that speaks of three stones, and give it the star that wears them.'] }],
  },
  gardenvault: {
    name: 'The garden under the mound', start: 'dig', gift: 'gardenseal', enter: 'Arches of burnt brick and black tar. It is cool, and it smells of rain. It has not rained here since May.', out: { node: 'dig', at: [0, 3, 9.2], label: 'Up to the camels' },
    sounds: { step: 'splash' }, dull: ['You think. A drop falls. After a while, another.', 'You think of nine hundred miles of camel.'], marks: ['Black', 'Orange', 'Red', 'Gold', 'White', 'Blue', 'Silver'],
    nodes: { dig: { name: 'Your own hole', at: [0, 6], look: 0, to: ['arches'] }, arches: { name: 'The arches', at: [0, 0.8], look: 0, to: ['dig', 'cistern'] }, cistern: { name: 'The cistern', at: [0, -2.6], look: 0, to: ['arches', 'steps'] }, steps: { name: 'The seven steps', at: [0, -9.6], look: 0, tilt: 5, to: ['cistern'] } },
    gates: { steps: { from: 'cistern', until: 'pots', shut: 'A curtain of roots, as thick as your arm, and behind it a gate of cedar. The roots are quite dry.' } },
    things: {
      boy: read('vaultboy', ['arches', 'dig'], [-1.8, 1.4, 0.2], [-3.1, 0.95, -0.7], 'A clay tablet', 'It has a tooth mark in one corner.'),
      order: read('vaultpots', ['arches'], [1.8, 1.4, 0.2], [3.1, 0.95, -0.7], 'Another tablet', 'This one was written by a man in a hurry, and sealed three times.'),
      big: dial(['No wedge', '1 wedge', '2 wedges', '3 wedges', '4 wedges', '5 wedges'], 0, ['cistern'], [-1.2, 1.6, -4.6], [-1.7, 1.5, -6.4], 'The left-hand beam', 'HOW MANY POTS? Wedges can be hung on it.'),
      small: dial(['Nothing', '1 hook: ten', '2 hooks: twenty', '3 hooks: thirty', '4 hooks: forty', '5 hooks: fifty'], 1, ['cistern'], [1.2, 1.6, -4.6], [1.7, 1.5, -6.4], 'The right-hand beam', 'Hooks, for the tens.'),
      let: { kind: 'lever', near: ['cistern'], label: 'The sluice', act: 'Let it run', view: { from: [0, 1.6, -4.6], at: [0, 1.2, -6.4] }, solve: 'pots', answer: { big: 1, small: 4 } },
      tower: read('vaulttower', ['steps'], [-2.6, 1.7, -10], [-4.3, 1.7, -10.8], 'A picture in glazed brick', 'A mountain with corners.'),
      queen: read('vaultqueen', ['steps'], [2.4, 1.5, -10.2], [3.9, 1.1, -11.4], 'The gardener\'s tablet', 'He has drawn her in the margin, very small, looking out of a window.'),
      bowls: read('vaultgods', ['steps'], [2.6, 1.6, -9.4], [4.3, 1.1, -9.2], 'Seven bowls', 'On a shelf, each with a crust of dry paint in it.'),
      cook: read('vaultcook', ['steps', 'cistern'], [-2.4, 1.6, -9.2], [-3.9, 1.35, -9], 'The ship\'s cook', 'He insisted on coming. He looks at the bowls and nods, as if he had met them.'),
      s0: pull('water', 0, [-1.4, 0.75, -13.4], 'Black', ['steps']), s1: pull('water', 1, [1.45, 1.15, -13.7], 'Orange', ['steps']), s2: pull('water', 2, [-1.4, 1.6, -14], 'Red', ['steps']), s3: pull('water', 3, [1.2, 2.05, -14.3], 'Gold', ['steps']), s4: pull('water', 4, [-1, 2.5, -14.6], 'White', ['steps']), s5: pull('water', 5, [0.7, 2.95, -14.9], 'Blue', ['steps']), s6: pull('water', 6, [0, 3.5, -15.2], 'Silver', ['steps']),
    },
    tune: [6, 5, 4, 3, 2, 1, 0],
    stages: [
      { id: 'pots', title: 'A hundred pots', done: 'The water comes, first brown, then clear. It finds the roots. They drink, and let go, and the gate behind them swings open.', bigWrong: 'It runs, and stops. The left-hand beam does not agree.', smallWrong: 'It runs, and stops. The left-hand beam is content. The other is not.',
        hints: ['The gardener says how many. The question is how they wrote it.', 'The boy counts to fifty-nine, and then begins again with one wedge, further to the left. How much is that wedge worth?', 'The left-hand wedge is one more than fifty-nine. Take it from a hundred. The hooks have to make up the rest.'] },
      { id: 'water', title: 'The seven steps', end: true, other: [3, 6, 2, 5, 1, 4, 0], wrong: 'It gurgles, and the seven little gates all fall shut. One garden has drowned, and one has had nothing.',
        done: 'It runs from step to step to step. Something green comes up between the bricks. It goes on coming, on every step at once, until you are standing in front of a mountain, in a country as flat as a plate.',
        deep: 'One garden, and then another, each on its day. On the seventh you hear somebody sigh. Something small rolls out of the black step, all the way to your feet. Then it is green everywhere, until you are standing in front of a mountain, in a country as flat as a plate.',
        hints: ['There are seven gates, and water in a pipe. Which way does water go?', 'It begins at the top. The picture in glazed brick shows which colour lies on which.', 'Look at the picture, and open the gates from the top step down.'] }],
  },
};

/** Starting points of the test captain, one for each of the seven, and one with all that lies in them. */
const BEFORE = ['gibraltar', 'stromboli', 'valletta', 'lanterna', 'sounion', 'athos', 'pharos', 'delos', 'delphi'], ORDER = ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight', 'pyramids', 'babylon'];
const at = (find, title, pos, more) => { const i = ORDER.indexOf(find), x = RELICS.find((r) => r.id === find); return { id: x.site, title: `Five stars: ${title}`, tests: x.name, at: 'sea', pos, date: [1589, 6, 12, 10], ship: 'pinnace', upgrades: 1, days: 30, gold: 1500, levels: 8, skills: 5, study: 7, speech: { greek: 6, turkish: 4, arabic: 5, latin: 6 },
  pages: [...BEFORE, ...ORDER.slice(0, i)], without: ORDER.slice(i), tools: ['lead', 'staff', ...ORDER.slice(0, i).map((id) => RELICS.find((r) => r.id === id).gift)], tries: ['The place is close by. Look at it, and go in.', 'The notebook at the top holds what you have read. "Think it over" gives a hint, if the dice allow it.', 'Look at everything, and do not take the first answer for the only one.'], set: (G) => { G.rt.wx = { ...G.rt.wx, weather: 'clear', wind: 0.5 }; }, ...more }; };
export const ROWEN = [
  at('colossus', 'under the hill of the Sun', [28.31, 36.505]), at('mausoleum', 'the stair among the beans', [27.436, 36.94]), at('ephesus', 'under the frog pond', [27.188, 37.928]), at('olympia', 'the workshop by the river', [21.247, 37.629]),
  at('alexlight', 'under the fort', [29.95, 31.221]), at('pyramids', 'inside the first of the Seven', [30.43, 31.56]), at('babylon', 'the garden under the mound', [36.147, 36.662]),
  { id: 'assayer', title: 'Seven things for the assayer', tests: 'What the seven wonders gave, and somebody in London who can weigh it', at: 'city', open: 'library', date: [1590, 10, 4, 19], ship: 'pinnace', gold: 1500, levels: 9, skills: 5, study: 7, pages: [...BEFORE, ...ORDER], tools: ['lead', 'staff', ...Object.keys(GIFTS)], tries: ['Knock at the door of the back room.', 'Read what she says to the end, and choose.', 'Go to her once more afterwards.'] },
];
