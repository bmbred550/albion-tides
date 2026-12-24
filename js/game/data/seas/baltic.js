/**
 * The Baltic, on its own chart (CHARTS.baltic in ../../../core/geo.js): seas, things to find, landing places, and what is told of them.
 * Real places at their real positions. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 * A tideless, brackish, shallow sea: cold in winter, light all night in summer.
 */
import { PAGES, TALE, SEEK, RELIC, NAME, LANDING, SITE } from './baltic-tale.js';

const REGIONS = {
  kattegat: { name: 'The Kattegat', danger: 2, rough: 2, at: [11.2, 57.0], haunts: [[11.2, 57.0], [11.3, 57.5], [12.1, 56.5]] },
  sound: { name: 'The Sound', danger: 1, rough: 1, at: [12.78, 55.75], haunts: [[12.78, 55.75], [12.7, 55.4], [12.74, 55.35]] },
  belts: { name: 'The Danish Belts', danger: 2, rough: 1, at: [11.2, 54.25], haunts: [[11.2, 54.25], [10.85, 55.45], [11.7, 54.4]] },
  wendish: { name: 'The Wendish Sea', danger: 2, rough: 2, at: [13.9, 55.0], haunts: [[13.9, 55.0], [15.4, 55.6], [14.6, 54.4]] },
  prussia: { name: 'The Prussian Shore', danger: 2, rough: 2, at: [19.1, 54.75], haunts: [[19.1, 54.75], [17.4, 55.2], [20.4, 55.6]] },
  gotland: { name: 'The Sea of Gothland', danger: 3, rough: 3, at: [17.8, 57.7], haunts: [[17.8, 57.7], [17.6, 56.5], [19.7, 57.3]] },
  aland: { name: 'The Sea of Åland', danger: 2, rough: 2, at: [19.4, 59.6], haunts: [[19.4, 59.6], [19.1, 60.45], [20.6, 59.6]] },
  livonia: { name: 'The Gulf of Riga', danger: 3, rough: 2, at: [23.4, 57.6], haunts: [[23.4, 57.6], [22.8, 57.9], [23.6, 58.0]] },
  finland: { name: 'The Gulf of Finland', danger: 3, rough: 3, at: [25.4, 59.8], haunts: [[25.4, 59.8], [27.2, 59.8], [23.2, 59.6]] },
};
const regionAt = (lon, lat) => {
  if (lat > 56.06 && lon < 13.2) return 'kattegat';
  if (lon > 12.35 && lon < 13.2 && lat > 55.25) return 'sound';
  if (lon < 12.35) return 'belts';
  if (lon < 16.3 && lat < 56.4) return 'wendish';
  if (lat >= 59) return lon > 21.8 ? 'finland' : 'aland';
  if (lon > 21.6 && lat > 56.6) return 'livonia';
  return lat < 56 ? 'prussia' : 'gotland';
};
const FLAGS = {
  kattegat: ['denmark', 'hansa', 'flanders'], sound: ['denmark', 'flanders', 'hansa', 'england'], belts: ['hansa', 'denmark'], wendish: ['hansa', 'denmark', 'flanders'], prussia: ['hansa', 'flanders', 'england'],
  gotland: ['denmark', 'hansa', 'sweden'], aland: ['sweden', 'hansa'], livonia: ['hansa', 'sweden'], finland: ['sweden', 'hansa'],
};
const SHIP_NAMES = { sweden: ['Lilla Björnen', 'Svarta Hönan', 'Sankt Erik', 'Tre Bröder', 'Gröna Draken', 'Kajsa', 'Våran Gud Hjälpe'] };

/** Who fishes and who patrols: the King of Denmark's waters, and further north the King of Sweden's. */
const swedish = (names) => ({ flag: 'sweden', names }), BOATS = ['Strömming', 'Lilla Sill', 'Two Aunts', 'Karin'], GUARDS = ['Vasa Sheaf', 'Tre Kronor', 'Hjorten'];
const FISHERS = { flag: 'denmark', names: ['The Dry Priest', 'Sankt Peder', 'Little Maren', 'Black Eel'], wendish: { flag: 'hansa', names: ['Anneke', 'Smoked Eel', 'Three Brothers'] }, prussia: { flag: 'hansa', names: ['Mewka', 'Old Neighbour', 'The Amber Net'] }, aland: swedish(BOATS), finland: swedish(BOATS), livonia: swedish(BOATS) };
const NAVY = { flag: 'denmark', names: ['Fortuna', 'Gideon', 'The Raphael', 'Josaphat'], aland: swedish(GUARDS), finland: swedish(GUARDS), livonia: swedish(GUARDS) };

const W = { cat: 'baltic' };
const SIGHTS = [
  { ...W, id: 'kronborg', name: 'Kronborg Castle', kind: 'Fortress', lon: 12.622, lat: 56.036, radius: 60, model: 'kronborg', rank: 3, hint: 'at Elsinore, where the Sound is narrowest',
    short: 'A new castle with copper roofs and very many guns, all of them looking at the same strip of water. You are in the strip of water.',
    lore: 'Every foreign ship that passed Elsinore had to stop here and pay the King of Denmark. The Sound Toll was begun in the 1420s and lasted until 1857, and Frederick II built Kronborg out of it between 1574 and 1585. In 1586 some English players came to entertain the court at Elsinore. One was Will Kempe, who later acted beside William Shakespeare. Somebody must have told somebody about the castle.' },
  { ...W, id: 'mon', name: 'The White Cliffs of Møn', kind: 'Cliffs', lon: 12.555, lat: 54.965, radius: 80, model: 'chalkwall', rank: 3, hint: 'at the eastern end of the island of Møn, south of the Sound',
    short: 'White cliffs with a beech wood on top, as if somebody had taken a piece of Kent and planted it properly.',
    lore: 'Møns Klint is chalk made from the shells of tiny sea creatures, seventy million years old, the same that makes the cliffs of Dover. The ice of the last ice age pushed it up into folds, and it stands about 120 metres high for six kilometres. Fossil sea urchins fall out of it. The Danes called those thunderstones, and kept them on the shelf against lightning.' },
  { ...W, id: 'hammershus', name: 'Hammershus', kind: 'Fortress', lon: 14.755, lat: 55.285, radius: 65, model: 'cragcastle', rank: 3, hint: 'on the north-western corner of the island of Bornholm',
    short: 'A great red and grey fortress on a rock above the sea. It has changed hands so often that nobody has had time to finish it.',
    lore: 'Hammershus is the largest castle ruin in northern Europe. Kings and archbishops of Denmark quarrelled over it for three hundred years. From 1525 the town of Lübeck held the whole island for fifty years, as payment of a debt. It was given up in the next century, and used as a quarry until 1822.' },
  { ...W, id: 'kalmar', name: 'Kalmar Castle', kind: 'Fortress', lon: 16.358, lat: 56.655, radius: 55, model: 'watercastle', rank: 3, hint: 'on the Swedish shore, inside the long island of Öland',
    short: 'Round towers with green hats, a moat, and too many windows for a fortress. Two kings have been trying to turn it into a palace, and the guns have been against it.',
    lore: 'They called it the Key to the Kingdom, because the Danish border was only a day away. In 1397 the three crowns of Denmark, Sweden and Norway were joined here under one king, Erik of Pomerania, by the wish of Queen Margaret. The union lasted, on and off, until 1523. Erik XIV and John III of Sweden, brothers who could not stand each other, rebuilt it one after the other in the new Italian style.' },
  { ...W, id: 'olaf', name: 'The Spire of Saint Olaf', kind: 'Sea mark', lon: 24.75, lat: 59.455, radius: 75, model: 'tallspire', rank: 4, hint: 'at Reval, on the south side of the Gulf of Finland',
    short: 'A town on a hill, and out of the town a green needle so tall that you saw it an hour before you saw the town.',
    lore: 'The spire of St Olaf in Reval, now Tallinn, could be seen far out at sea and served as a mark for ships. It has been called the tallest building in the world of its time, at 159 metres, but nobody can prove the figure. Lightning struck it again and again, and burned it down in 1625 and in 1820. They always built it up again. It is 124 metres now. The story says that the builder fell from the top, and that a toad and a snake came out of his mouth.' },

  { ...W, id: 'kullen', name: 'The Light on the Kullen', kind: 'Lighthouse', lon: 12.452, lat: 56.303, radius: 65, model: 'cragtower', rank: 3, hint: 'on a high rocky point, north of the Sound',
    short: 'A lantern on a wild red headland. It has its own keeper, its own weather, and an astronomer who is paid to look after it and does not.',
    lore: 'Frederick II of Denmark had a light set up on the Kullen in 1561, for the ships that were coming to pay his toll. At first it was an iron basket on a pole, and people called such a thing a parrot light. Then came a stone tower with candles. The King gave the income of the place to Tycho Brahe, on condition that he kept the lamp burning. The complaints about dark nights went on for years. He was looking at other lights.' },
  { ...W, id: 'picturestone', name: 'The Picture Stones of Gotland', kind: 'Ruin', lon: 18.93, lat: 57.8, radius: 50, model: 'picturestones', rank: 4, hint: 'on the north-eastern shore of Gotland',
    short: 'Tall stones in the shape of a keyhole, covered with small men. There is a ship, a horse with too many legs, and a lady who is holding out a drink.',
    lore: 'Several hundred picture stones have been found on Gotland, and hardly any elsewhere. They were cut from about the year 400 to 1100. The later ones show a ship under a square sail with ropes like a net, a rider on an eight-legged horse, and a woman who welcomes him with a horn. He is dead, and he has arrived. They are the best pictures of Viking ships that the Vikings themselves left us.' },
  { ...W, id: 'amber', name: 'The Shore of Burning Stone', kind: 'Curiosity', lon: 19.93, lat: 54.88, radius: 65, model: 'ambershore', rank: 4, hint: 'on the west side of the square land of Samland, in Prussia',
    short: 'After a storm the beach is sown with gold that weighs nothing. Men stand in the surf with nets, and a gallows stands behind them, in case anybody should have pockets.',
    lore: 'Nine tenths of the amber in the world has come from the coast of Samland. It is the resin of a forest that grew some forty million years ago. All of it belonged to the Duke of Prussia, and before him to the Teutonic Knights. Whoever kept a piece could be hanged, and the fishermen had to swear an amber oath. In 1588 the contract to sell it was held by a family in Danzig.' },
  { ...W, id: 'raukar', name: 'The Stone Men of Fårö', kind: 'Sea stacks', lon: 19.18, lat: 57.985, radius: 60, model: 'raukar', rank: 4, hint: 'on the small island at the northern end of Gotland',
    short: 'A crowd is waiting on the beach. It has large noses. It does not answer when you hail it, and when you come nearer it is made of stone.',
    lore: 'The Gotlanders call them raukar. They are what is left of coral reefs that grew here more than four hundred million years ago, when this was a warm sea south of the Equator. The softer stone has been washed away from round them. As the land here is still rising, there are stone men a long way inland as well, looking for the sea.' },
  { ...W, id: 'narva', name: 'The Two Castles of Narva', kind: 'Fortress', lon: 28.04, lat: 59.455, radius: 65, model: 'twincastles', rank: 4, hint: 'at the eastern end of the Gulf of Finland, where a river comes out',
    short: 'Two castles stare at each other across a river. One is tall and thin and the other is short and wide, and neither has blinked for a hundred years.',
    lore: 'The Danes and then the German knights built the tower on the west bank of the Narva. In 1492 Ivan III of Moscow put up a square fortress on the other bank in a single summer, and gave it his own name. For four hundred years the edge of Russia ran down the middle of the water. The two still stand there, and it is still a border. They are twelve kilometres up the river, but the towers are drawn nearer here.' },

  { ...W, id: 'uraniborg', name: 'The Castle of the Stars', kind: 'Observatory', lon: 12.694, lat: 55.909, radius: 65, model: 'uraniborg', rank: 4, hint: 'on a small island in the middle of the Sound',
    short: 'A palace of red brick with onion towers, a perfectly square garden, and no guns at all. The lord of it has a nose of brass, and never goes to bed.',
    lore: 'King Frederick II gave the island of Hven to Tycho Brahe in 1576 so that he would not leave Denmark. Tycho built Uraniborg, with a paper mill, a printing press and up to a hundred assistants, and measured the sky better than anybody before him, without a telescope, because there were none. Kepler used his numbers to find out how the planets move. He had lost part of his nose in a duel, about mathematics. After he left in 1597 the islanders, whom he had treated badly, took the palace away brick by brick.' },
  { ...W, id: 'ales', name: 'Ale\'s Stones', kind: 'Ship of stones', lon: 14.055, lat: 55.375, radius: 60, model: 'shipstones', rank: 3, hint: 'on a green bluff on the south coast of Scania',
    short: 'Fifty-nine great stones stand on the cliff in the shape of a ship, as long as a real ship of war. She has not moved for a thousand years. The sheep steer.',
    lore: 'Ales stenar is the largest ship of stones in Sweden, sixty-seven metres long. It was probably set up around the year 600, and nobody has found who is buried in it, if anybody is. The midsummer sun goes down over one end of it, and the midwinter sun comes up over the other. The people of the village say that it is King Ale.' },
  { ...W, id: 'blakulla', name: 'The Blue Maiden', kind: 'Witches\' island', lon: 16.8, lat: 57.254, radius: 60, model: 'bluemaiden', rank: 4, hint: 'in the water between the mainland of Sweden and the northern tip of Öland',
    short: 'A round blue hump in the sea, with a dark wood on it. On the bare rock lies a path of stones that goes in and in, and does not say why.',
    lore: 'All Sweden knew that the witches flew to Blåkulla on the night of Maundy Thursday, to dance with the Devil, and Olaus Magnus wrote in 1555 that this was the place. Sailors called it the Maiden, so as not to use its name, and left gifts on the shore. The stone labyrinth is old, but how old is not known. Linnaeus came in 1741, looked about him, and called it one of the most horrible places in the world. It is a national park. Whoever takes a stone away has bad luck, and sends it back by post.' },
  { ...W, id: 'vineta', name: 'Vineta', kind: 'Legend', lon: 14.03, lat: 54.09, radius: 70, model: 'drownedcity', rank: 3, hint: 'off the island of Usedom, near the mouths of the Oder',
    short: 'There are long lines of stones under the water, in rows, with fish in the streets. On Easter morning, they say, the whole city comes up and tries to sell you something.',
    lore: 'Around the year 1075 Adam of Bremen described a great trading town at the mouth of the Oder, larger than any in Europe, he said, with Greeks and barbarians in it. Later tellers let it drown for its pride: the children had been given bread to wipe their shoes with. The town was very probably Wolin, a little to the east, where the streets of a real Viking port have been dug up. The stones under the water here were put there by the ice.' },
  { ...W, id: 'rising', name: 'The Harbour that Walked Away', kind: 'Natural wonder', lon: 18.5, lat: 60.3, radius: 70, model: 'dryharbour', rank: 4, hint: 'at Öregrund, north of Stockholm, where the outer islands end',
    short: 'Iron rings for ships hang in a rock wall. Under them there is a meadow, and in it a cow. It is a very good harbour, only four feet too high.',
    lore: 'During the ice age the ice lay here up to three kilometres thick and pressed the land down. The land has been getting up again ever since, and near Öregrund it rises about half a metre in every hundred years. In 1491 the people of Östhammar asked to be allowed to move their town, because ships could not reach it any more. They founded Öregrund, nearer the sea. Swedish scholars argued for two centuries about whether the water was sinking or the land was rising.' },
  { ...W, id: 'needle', name: 'The Island that Turns the Needle', kind: 'Curiosity', lon: 23.57, lat: 59.81, radius: 65, model: 'ironisle', rank: 4, hint: 'off the south-western corner of Finland, near the way in to the Gulf',
    short: 'A low red island, and a good compass that suddenly has other ideas. The needle turns away from the north and points at the rocks, like a dog that has smelled something.',
    lore: 'There is so much iron ore under the island of Jussarö and the sea round it that a ship\'s compass cannot be trusted here. The bottom is thick with old wrecks. How many of them the iron brought there is still being studied. It was mined in the nineteenth century, partly by convicts, and once more in the 1960s.' },
  { ...W, id: 'dunes', name: 'The Walking Sands', kind: 'Natural wonder', lon: 20.86, lat: 55.2, radius: 75, model: 'walkingdune', rank: 4, hint: 'on the long thin spit of land north of Samland',
    short: 'Hills of white sand, higher than a cathedral, are walking east. The top of a fir tree sticks out of one, and next to it something with a weathercock.',
    lore: 'The Curonian Spit is nearly a hundred kilometres long, and in places only four hundred metres wide. When the forest that held it down was cut, the dunes began to move, and between the sixteenth and the nineteenth century they buried fourteen villages. Some were built again farther on, and buried again. Planting pines stopped them at last. The dunes at Nida are still among the highest in Europe.' },
  { ...W, id: 'frauenburg', name: 'The Tower at the End of the World', kind: 'Observatory', lon: 19.68, lat: 54.362, radius: 60, model: 'canonstower', rank: 4, hint: 'at Frauenburg, on the shore of the lagoon behind the Vistula sands',
    short: 'A red cathedral stands on a hill, in a wall with towers. In the corner tower an old canon stopped the sun, and set the Earth moving. He told hardly anybody.',
    lore: 'Nicolaus Copernicus was a canon of Frauenburg, now Frombork, from 1510 until he died there in 1543. He called it the remotest corner of the Earth. He owned a tower in the wall, and did most of his watching from a small platform nearby. The first printed copy of his book is said to have been put into his hands on the day he died. In 1584 Tycho Brahe sent an assistant here to measure how far north it lies. He found that the old canon had been wrong by a very little, and came home with the canon\'s own wooden instrument as a present. Tycho wrote a poem to it.' },
];

/** Linked finds, in the form of data/relics.js. */
const ANY = ['clear', 'breeze', 'fog', 'rain', 'storm'];
const RELICS = [
  { id: 'arkona', name: 'The Horn of Svantevit', kind: 'Temple', cat: 'baltic', model: 'templecliff', lon: 13.435, lat: 54.684, radius: 130, months: null, hours: null, sky: ANY, dc: 11, notice: 'eyes', fits: 'at any time',
    needs: { found: ['vineta', 'ales'], study: { folk: 3, relics: 3 } }, from: ['vineta', 'ales'],
    link: 'The people of Vineta were not Danes, says the fisherman, and they were not Germans. They were Wends, and they had gods of their own. And the farmer who keeps his sheep in the ship of stones tells you where the last of those gods lived. "On the cape", he says, "on Rügen. He had four heads, so that nobody could come up behind him. We came by sea."',
    clues: ['The Wends of this coast had a god with four heads.', 'His temple stood on the northern cape of Rügen, the one called Arkona.', 'There is a high earth wall across the point. The sea has eaten most of what was behind it.'],
    sign: 'On the white cape there is a green bank, far too straight and far too high.', look: 'Climb over the bank', scene: 'Behind the bank there is a field, and then there is no field. The chalk goes straight down. In the edge of the cliff, like fruit in a cake, are black earth, burnt wood and the skulls of oxen. Whatever stood here is going over the side, a yard at a time.',
    ways: [
      { label: 'Read the burnt layer in the cliff', skill: 'eyes', study: 'relics', dc: 14, past: 'scholar', lean: 'careful', win: 'You hang over the edge on a rope, and read it from the top down: grass, ash, red clay, and under the ash the holes of four great posts, in a square. In the middle stood something round, as thick as three men.', lose: 'You read as far as "grass". Then the grass moves.' },
      { label: 'Ask an old woman why she pours out her beer', skill: 'tongue', study: 'folk', speech: 'german', dc: 13, past: 'merchant', lean: 'kind', win: '"For the fourth face", she says. "The first three look at the king, the priest and the corn. Nobody ever gives anything to the fourth." She gives you the mug. You pour.', lose: '"Because it is bad beer", she says.' },
      { label: 'Go down the cliff to the fallen earth', skill: 'nerve', dc: 14, past: 'fisher', lean: 'bold', win: 'Halfway down, in a lump of clay as big as a cow, there is a rim of green metal. It is a horn, or the mouth of one. You hold it up, and the rain runs in, and you find that you are looking to see how full it is.', lose: 'You go down the cliff, and so does the cliff.' }],
    short: 'A cape with a wall across it, and the last square yards of the house of a god with four faces. If his horn was full at harvest, there would be bread.', pay: 230,
    lore: 'Saxo Grammaticus wrote that the image of Svantevit at Arkona was larger than a man, with four heads and four necks. Once a year the priest looked into the horn in its hand, to see how much mead had gone, and told the people whether the next year would be fat or lean. He had to hold his breath inside the temple, and run to the door when he needed air. On 15 June 1168 King Valdemar of Denmark took the fortress. His men cut through the god\'s legs, dragged him out, and used him as firewood to cook their supper. The sea has taken most of the place since. The rim of the horn is our invention.' },

  { id: 'gribshund', name: 'The King\'s Ship with a Monster\'s Head', kind: 'Wreck', cat: 'baltic', model: 'monsterhead', lon: 15.24, lat: 56.13, radius: 130, months: null, hours: null, sky: ['clear', 'breeze', 'fog'], dc: 12, notice: 'eyes', fits: 'in quiet water',
    needs: { found: ['kalmar', 'picturestone'], study: { relics: 3, globe: 3 } }, from: ['kalmar', 'picturestone'],
    link: 'In the hall at Kalmar they showed you a bill of 1495, for a feast that was never eaten. The King of Denmark was to come and be made King of Sweden, with his best ship, his silver and his spices. He came late, and on foot. And on Gotland you drew a ship with a beast at the bow. "They stopped doing that long ago", you said. "One king did it again", said the farmer. "It did not help him."',
    clues: ['King Hans of Denmark lost his great ship in 1495, on the way to Kalmar.', 'She was anchored near Ronneby, among the islands of Blekinge, when she took fire.', 'The water there is brown but quiet. There are no worms in the Baltic to eat the wood. Look straight down.'],
    sign: 'Something under the water is looking up at you. It has ears.', look: 'Look over the side', scene: 'The water is the colour of beer. Four fathoms down there are ribs, barrels, and a long beam that ends in a head: a dog\'s ears, a crocodile\'s mouth, and in the mouth a man, who is only half gone. He looks annoyed.',
    ways: [
      { label: 'Get a rope round the beam', skill: 'craft', study: 'globe', dc: 14, past: 'fisher', lean: 'careful', win: 'You lift her a yard, no more, and look her in the eye across the rail. Water runs out of the mouth, round the man. Then you let her down again, slowly, because she is a king\'s, and because the capstan is asking you to.', lose: 'The rope comes up with a barrel lid. It says "sturgeon". It is telling the truth.' },
      { label: 'Dive for one of the barrels', skill: 'nerve', dc: 14, lean: 'bold', win: 'You bring up a small box, shut with wax. In it, dry after ninety years, there is saffron. The whole deck smells of a feast that nobody went to.', lose: 'You meet a pike in the captain\'s cabin. It was his cabin.' },
      { label: 'Work out how she was built', skill: 'wits', study: 'relics', dc: 15, past: 'scholar', lean: 'curious', mate: 'griet', win: 'Planks edge to edge on ribs, not lapped like a boat. Guns on carriages in the castles. She was the newest thing in the north. You are looking at the grandmother of your own ship.', lose: 'You count the ribs from both ends, and get two different ships.' }],
    short: 'A king\'s ship lies in the brown water with all her barrels, and on her bow is a monster with a man in its mouth. She burned while the King was ashore.', pay: 240,
    lore: 'The Gribshunden, the Griffin Hound, was the flagship of King Hans, and one of the first warships of the new kind that carried guns and crossed oceans, like those of Columbus. She caught fire and sank near Ronneby in the summer of 1495. Sport divers found her in the 1970s. The carved head was lifted in 2015. A sturgeon packed in a barrel, and a store of saffron, ginger, pepper and cloves, have come up since. The King had to go to Kalmar without them, and did not get his crown that year.' },

  { id: 'kaali', name: 'The Lake where the Sun Fell', kind: 'Crater', cat: 'baltic', model: 'craterlake', lon: 22.62, lat: 58.24, radius: 150, months: null, hours: null, sky: ANY, dc: 12, notice: 'wits', fits: 'at any time',
    needs: { found: ['uraniborg', 'olaf'], study: { globe: 4, folk: 3 } }, from: ['uraniborg', 'olaf'],
    link: 'On Hven the astronomer with the brass nose told you that he had seen a new star with his own eyes, in the year 72, where no star had been. So the sky can change. "Of course it can", says the bell-ringer of St Olaf\'s. "It fell down once. On Ösel. My grandmother knew a man who had seen the hole."',
    clues: ['Something once fell out of the sky on the island of Ösel.', 'The songs of that shore say that the sun fell into a lake there, and set the land on fire.', 'Land on the south side of Ösel, and ask for a round lake with a wall.'],
    sign: 'Inland there is a ring of trees, and it is a perfect ring.', look: 'Walk inland to the ring of trees', scene: 'It is an hour through juniper. Then the ground goes up like the edge of a plate, and you look over, and there is a round green lake at the bottom. All round it great slabs of rock lean outward, away from the water, as if they were still trying to get out of the way.',
    ways: [
      { label: 'Ask yourself which way the stones are leaning', skill: 'wits', study: 'globe', dc: 15, past: 'scholar', lean: 'curious', win: 'A spring would push from below. A quarry has a road. Here everything has been thrown out from one place at one time, like water when you drop a stone in it. So what was the stone, and where did it come from? You look up. You wish that you had not.', lose: 'You decide that it is a quarry for round stones.' },
      { label: 'Listen to the song about it', skill: 'tongue', study: 'folk', dc: 14, past: 'player', lean: 'kind', win: 'It has sixty verses. A fire comes from the east, and it goes over the villages lower than the trees. It burns the child in the cradle and the mother at the table. In the last verse it lies down in the lake, and hisses. Nobody could have made up the hissing.', lose: 'You fall asleep at verse forty, and are told in the morning that you missed it.' },
      { label: 'Dig where the old wall stood', skill: 'craft', study: 'relics', dc: 14, past: 'warrener', win: 'Teeth of horses, dogs, sheep and oxen, a great heap of them, all on the inner side of the wall. For a thousand years people brought it something to eat, so that it would stay where it was.', lose: 'You dig up a dog\'s jaw. A live dog comes and looks at you.' }],
    short: 'A round lake in a raised ring of broken rock. A piece of the sky came down here, and the people built a wall round it, and fed it.', pay: 280,
    lore: 'The Kaali crater on Saaremaa, which was called Ösel, is 110 metres across. An iron meteorite made it, and eight smaller ones near it, probably some three and a half thousand years ago, though the dates are much disputed. People lived on the island and must have seen it. A stone wall stood round the lake, with many bones of animals inside. The Finnish Kalevala tells how a spark of the sun fell into a lake and burned the land. Nobody proved what the hole was until Ivan Reinvald found pieces of the iron in 1937.' },

  { id: 'iceroad', name: 'The Road across the Sea', kind: 'Natural wonder', cat: 'baltic', model: 'iceroad', lon: 19.35, lat: 60.12, radius: 150, months: [0, 1, 2], hours: [8, 16], sky: ['clear', 'breeze', 'fog'], dc: 10, notice: 'eyes', fits: 'by day in the dead of winter',
    needs: { found: ['rising'], study: { globe: 3 } }, from: ['rising'],
    link: 'The man with the cow in his harbour laughs when you pity him. "In winter it is worse", he says. "Then nobody has a harbour, and everybody has a road." He says that he drives to Åland in February, with a horse. You remind him that Åland is an island. "Yes", he says patiently. "That is why I wait until February."',
    clues: ['In the dead of winter there is a road where there is no land.', 'It goes from the coast north of Stockholm to the islands of Åland.', 'Come by day in January, February or March, and look along the edge of the ice.'],
    sign: 'There is a row of small fir trees standing in the middle of the sea.', look: 'Follow the fir trees', scene: 'The ice begins with a creak, and then goes on for ever. Fir trees have been set in it, one every hundred paces, to show the way. Down the middle runs a track with sledge marks and horse dung. At the third tree a man is selling hot beer from a tent.',
    ways: [
      { label: 'Test it with the staff, step by step', skill: 'craft', study: 'globe', dc: 12, past: 'warrener', lean: 'careful', win: 'Black ice will carry a man, grey ice a priest, says the beer seller, and white ice nobody. You go forward on the black. Under your boots, quite clearly, a cod goes the other way.', lose: 'You find the white ice. It is just as he said.' },
      { label: 'Ask for a place on a sledge', skill: 'tongue', speech: 'danish', dc: 12, past: 'merchant', mate: 'ned', win: 'You sit between a barrel of butter and a bishop. The runners sing. A crack goes off like a cannon, from one side of the world to the other, and neither the horse nor the bishop looks round.', lose: 'You sit down on the wrong sledge. It is going to church.' },
      { label: 'Run', skill: 'nerve', dc: 13, lean: 'bold', win: 'You run a mile out to sea with your arms out. The crew stand at the edge with their mouths open. Then they come too, all of them, even the cook.', lose: 'You run eleven yards, and cover forty.' }],
    short: 'In winter the sea is a highway, with trees to mark it, an inn on it, and traffic. For two months you can drive to an island.', pay: 170,
    lore: 'The Baltic is hardly salt at all in the north, and large parts of it freeze in most winters. In 1539 Olaus Magnus drew sledges, soldiers and riders on the ice in his great map of the north, and wrote about inns that were set up on the frozen sea. From 1638 the mail from Stockholm to Finland went this way, and the farmers of the outer islands had to carry it, by boat, by sledge, or with a boat dragged over the ice. In 1658 a whole Swedish army walked across the Danish Belts.' },
];

const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };
const WILDLIFE = [
  { id: 'longtail', rumour: '"They sing in January, out at sea, when nothing else in the world is singing. You never see the singer. You see the ice, and then it sings."', name: 'Long-tailed Duck', model: 'longtail', shy: 12, sign: 'A crowd of small ducks bobs up all at once, talking.', kind: 'Sea duck', pay: 110, peak: [11, 0, 1, 2],
    haunts: [{ lon: 18.05, lat: 56.75, months: M(10, 3) }, { lon: 23.4, lat: 58.02, months: M(10, 3) }], where: 'south of Gotland, and in the Gulf of Riga', when: 'November to April',
    short: 'Brown, white and never still, with a tail like a pen. Thousands sit on the winter sea and call "ow-ow-owlee", like a pack of very small, happy hounds.',
    lore: 'The long-tailed duck breeds on the tundra and spends the winter at sea, much of it on the shallow banks of the Baltic. In the 1990s more than four million were counted there, and there have been far fewer since. It dives for mussels to depths that no other duck reaches, some sixty metres. The Swedes call it alfågel, after its song.' },
  { id: 'elk', rumour: '"I saw a tree swimming. It looked at me. It got out on the other side, and shook itself, and it was a horse, but wrong."', name: 'Swimming Elk', model: 'elk', shy: 10, sign: 'A pair of broad horns goes across the channel, with a nose in front.', kind: 'Beast', pay: 75, peak: [4, 5, 8, 9], hours: [3, 22],
    haunts: [{ lon: 18.75, lat: 59.42, months: M(4, 9) }], where: 'among the islands off Stockholm', when: 'May to October',
    short: 'A beast as tall as a cottage, with a nose like a boot and a crown like two shovels. It swims from island to island for its breakfast, and ignores ships.',
    lore: 'The elk, which the Americans call the moose, is the largest of all deer. It swims well, and in the islands off Stockholm it goes from one to the next to eat. Julius Caesar wrote that elks have no joints in their legs, and sleep leaning against trees, so that one only has to saw through the tree. He had not seen one.' },
];

/** The three levels of every find, in the form of data/names.js. */
const NAMES = {
  kronborg: { field: 'relics', at: [0, 0], seen: [null, ''], kind: [null, 'A castle, and a toll. The one explains the other.'] },
  mon: { field: 'globe', at: [0, 0], seen: [null, ''], kind: [null, 'Chalk, like the chalk at home, with trees on it.'] },
  hammershus: { field: 'relics', at: [0, 0], seen: [null, ''], kind: [null, 'A fortress on a rock. Nobody could take it for anything else.'] },
  kalmar: { field: 'relics', at: [0, 0], seen: [null, ''], kind: [null, 'A castle in the water, with green towers.'] },
  olaf: { field: 'globe', at: [0, 0], seen: [null, ''], kind: [null, 'A spire, and a very long one.'] },
  kullen: { field: 'globe', at: [1, 3], folk: { less: 1, say: '"It is the star-gazer\'s lamp", says the pilot. "He is paid for it. He says that he forgot. How do you forget a lamp, when you are awake all night?"' },
    seen: [null, 'A small light on a high rock. Perhaps somebody lives there, and is reading.'], kind: [null, 'It is a sea light, and it stands where two seas meet. But it is a poor little thing for such an important corner. Who is supposed to look after it?'] },
  picturestone: { field: 'relics', at: [1, 4], folk: { less: 1, say: '"That is my grandfather\'s stone", says the farmer. "The horse has eight legs because it is a fast horse. How else would you draw it?"' },
    seen: [null, 'Large stones in the shape of a mushroom, with scratches. The cows have rubbed themselves smooth on them.'], kind: [null, 'They are pictures: a ship with a square sail, a rider, a woman with a cup. The ship is a northern one, and nobody has built such a ship for five hundred years. Where is he going?'] },
  amber: { field: 'nature', at: [1, 3], folk: { less: 1, say: '"Rub it on your sleeve", says the net-man, looking over his shoulder. He holds it above a feather, and the feather jumps. "Now give it back. I have a family."' },
    seen: [null, 'Yellow pebbles that float. The men with the nets are very serious about them.'], kind: [null, 'It is amber. It burns, and it smells of church. But there is a fly in this one, with its legs folded, inside the stone. How does a fly get into a stone?'] },
  raukar: { field: 'globe', at: [1, 4], folk: { less: 1, say: '"They were a wedding", says the woman with the sheep. "They stayed too long. Do not sit down near them."' },
    seen: [null, 'A crowd of people on the beach at dawn. They have not moved for an hour. You wave. You stop waving.'], kind: [null, 'They are rock, and the sea has carved them. In the rock there are shells and little branches, like things from the bottom of a warm sea. There is no warm sea here.'] },
  narva: { field: 'folk', at: [2, 4], seen: [null, 'Two castles, very close together. You suppose that they must be friends.'], kind: [null, 'One of them was built by Germans, and the other by Russians, and only the river is between them. You are looking at the edge of something. Of what?'] },
  uraniborg: { field: 'globe', at: [2, 5], seen: [null, 'A very odd palace. There is a round window in the roof, and someone is asleep in it at noon.'], kind: [null, 'All the balconies are round, and all of them look up. There are brass arcs as tall as a man, cut into degrees. He is measuring something in the sky, and he does not trust anybody else to have done it.'] },
  ales: { field: 'relics', at: [2, 4], folk: { less: 1, say: '"It is Ale", says the shepherd. "He is waiting for a wind."' },
    seen: [null, 'Somebody has put up a great many stones on a cliff. It is not a wall. The sheep walk through it.'], kind: [null, 'Seen from one end it is a ship. It has a stem and a stern, and it is the right shape and the right size. But nobody could ever have sailed it. What is a ship for, if it is not for sailing?'] },
  blakulla: { field: 'folk', at: [2, 5], seen: [null, 'A round island that nobody will land on. The pilot has found something to do on the other side of the ship.'], kind: [null, 'There is a path of small stones on the bare rock, winding in to the middle. Sailors walk it for a good wind, one of them tells you. Another says that it is to keep somebody in.'] },
  vineta: { field: 'folk', at: [2, 4], seen: [null, 'Rows of stones under the water. A pier, perhaps, that somebody has put in the wrong place.'], kind: [null, 'There was a rich city here, they say, and the sea took it in a night because it was proud. You have heard that story about other places. It is always a night, and they were always proud.'] },
  rising: { field: 'globe', at: [2, 5], seen: [null, 'A quay with a meadow in front of it. The builder must have been drunk.'], kind: [null, 'There are mooring rings here, one row above the other, and the highest are the oldest. So the water has been going down, for as long as people have been tying up ships. Where is it going?'] },
  needle: { field: 'globe', at: [2, 5], folk: { less: 1, say: '"There is a woman under the island who collects iron", says the Finn. "She has had eleven anchors. She would like yours."' },
    seen: [null, 'The compass is broken. You tap it. You tap the helmsman.'], kind: [null, 'It is not the compass. Every needle in the ship points at that island. And the rock there is red and heavy, like something from a smithy.'] },
  dunes: { field: 'globe', at: [2, 4], folk: { less: 1, say: '"We have moved the church twice", says the fisherman. "The sand is Catholic. It comes back."' },
    seen: [null, 'White mountains, with nothing on them. You take them for snow, in July.'], kind: [null, 'It is sand, and it smokes along the top when the wind blows. There is a weathercock sticking out of it. So the hill was not always here. Or the church was not always under it.'] },
  frauenburg: { field: 'globe', at: [2, 6], seen: [null, 'A cathedral in a fortress, a long way from anywhere. The canons keep geese.'], kind: [null, 'A canon of this church wrote a book that says that the Earth goes round the sun. He had a tower in the wall, three pieces of wood, and bad weather. You can see how he might have been wrong. Why does nobody quite dare to say that he was?'] },
  arkona: { field: 'folk', at: [2, 5], seen: ['A Bank on a Cape', 'A long green bank, and a cliff behind it. Somebody was once very worried about visitors.'], kind: ['A Temple of the Wends', 'There was a wooden house here, with a tall image in it, and a great deal was brought to it. It ended in one day, with fire. Whose god was it?'] },
  gribshund: { field: 'relics', at: [2, 5], seen: ['A Drowned Monster', 'A wooden beast at the bottom of the sea, and it is eating somebody. You decide not to swim today.'], kind: ['A Great Ship on the Bottom', 'A warship, and a rich one. She carried guns before other ships did, and barrels of food that no sailor ever got. She is burned to the waterline. Who was waiting for her?'] },
  kaali: { field: 'globe', at: [3, 6], seen: ['A Very Round Lake', 'A lake, in a hole, in a wood. It is as round as a coin. You throw a stone into it, because you have to.'], kind: ['A Hole Made from Above', 'The rock has been broken and thrown outward, and nothing in the ground could have done it. Whatever did it is not here any more. Or it is down there, under the water.'] },
  iceroad: { field: 'globe', at: [2, 4], seen: ['Trees in the Sea', 'Somebody has planted fir trees in the sea, in a row. They are not doing well.'], kind: ['A Road on the Ice', 'The sea has gone hard, and people drive on it. It carries a horse, and a sledge, and an inn. At home the sea does not do this. Why does this one?'] },
  longtail: { field: 'nature', at: [2, 5], folk: { less: 1, say: '"Alfågel", says the seal hunter, and he sings it: "al, al-a-luk". Every duck on the water turns round.' },
    seen: ['A Singing on the Sea', 'Something out there is laughing, a thousand times over. You draw a great many dots.'], kind: ['A Winter Duck', 'A small duck with a long thin tail. It dives as if it had left something down there. But what is it doing here in January, when all sensible birds have gone?'] },
  elk: { field: 'nature', at: [1, 3], folk: { less: 1, say: '"Älg", says the pilot. "Do not go between it and its breakfast. Do not go between it and anything."' },
    seen: ['A Swimming Tree', 'A tree goes past, against the current, breathing.'], kind: ['A Great Deer', 'It is a kind of deer, but the horns are flat, and the legs were made for somebody taller. You have seen it in a book. The book said that it has no knees.'] },
};
const STARS = {
  kronborg: [1], mon: [1], hammershus: [1], kalmar: [1], olaf: [1],
  kullen: [2], picturestone: [2], amber: [2], raukar: [2], narva: [2], elk: [2],
  uraniborg: [3, { found: ['kullen'] }], ales: [3, { found: ['picturestone'] }], blakulla: [3, { found: ['raukar'] }], vineta: [3, { found: ['dunwich'] }], rising: [3, { found: ['reculver'] }], needle: [3, { found: ['kullen'] }], dunes: [3, { found: ['goodwin'] }], longtail: [3, { found: ['brent'] }], iceroad: [3],
  frauenburg: [4, { found: ['uraniborg', 'amber'], study: { relics: 3 } }], arkona: [4], gribshund: [4], kaali: [4],
};

/** After each find, somebody mentions the next one. */
const LEADS = {
  kronborg: ['uraniborg', 'The customs officer has a cousin on the island in the middle of the Sound. "He holds a ruler", he says. "All night. For a man who has a nose made of brass."'],
  mon: ['ales', 'A shepherd from across the water has the same white dust on his boots. "Ours have been put in order", he says of the stones on his cliff. "In the order of a ship."'],
  hammershus: ['vineta', 'A Lübecker carved a list of drowned men into the wall of the guardroom. At the end he wrote: "But not as many as Vineta."'],
  kalmar: ['blakulla', 'The cook has shut all the windows to the north. "She is out there", she says. "The Maiden. You must not say her other name. No, I have not said it. You did."'],
  olaf: ['narva', '"From up here you can see two castles having a quarrel", says the bell-ringer. "On a clear day. If you lean out. Do not lean out."'],
  kullen: ['kronborg', '"This lamp is for the ships that pay", says the keeper. "They pay down there, where it is narrow. There is a new castle, to help them remember."'],
  picturestone: ['raukar', '"If you like stone people", says the farmer, "go round the corner to Fårö. Those were not made by anybody. That is what is wrong with them."'],
  amber: ['dunes', 'A net-man points north along the beach with his chin, because his hands are being watched. "Up there it is not the stones that wander", he says.'],
  raukar: ['picturestone', 'One of the stone men has a real face, somebody has cut it. "He learned it from the old stones at the farms", says the girl.'],
  narva: ['needle', 'A pilot who has lost two ships in the Gulf shows you a compass. It works perfectly, he says. That is what frightens him.'],
  uraniborg: ['frauenburg', 'On the wall hangs a thing made of three plain sticks. He has better ones, of brass. He takes off his hat to the sticks. "A canon in Prussia made them", he says.'],
  ales: ['hammershus', 'From the bow of the stone ship you see an island on the horizon. "Bornholm", says the shepherd. "They have a castle there as big as an argument."'],
  blakulla: ['rising', 'You leave a coin on the shore, like everybody else. Under it lies one from Öregrund, where, they say, even the harbour has run away.'],
  vineta: ['amber', 'In the net, among the plaice, there is one yellow bead with a hole in it. Somebody came a long way to sell that. It is from Samland.'],
  rising: ['olaf', '"The land goes up, and the steeples go up", says the man with the cow. "In Reval they have one that nearly gets there."'],
  dunes: ['frauenburg', '"Fourteen years ago the church was in front of the hill", says the fisherman. "Ask the canons in Frauenburg. They know about things that move, and say that they do not."'],
  needle: ['rising', '"The iron pulls the ships down", says the Finn, "and something else pushes the islands up. I am only a fisherman. I stay in the middle."'],
};
const SETS = [
  { id: 'toll', name: 'The King\'s Door', sights: ['kullen', 'kronborg', 'uraniborg', 'mon'], perk: 'You know the pilots of the Sound: the ship sails 2% faster.', fx: { speed: 0.02 } },
  { id: 'keys', name: 'The Keys of the North', sights: ['hammershus', 'kalmar', 'narva'], perk: 'Enemy shot does 4% less damage.', fx: { armour: 0.04 } },
  { id: 'stones', name: 'Stones that Were Somebody', sights: ['picturestone', 'raukar', 'ales', 'blakulla'], perk: 'The library pays 6% more.', fx: { reward: 0.06 } },
  { id: 'restless', name: 'Land that Will Not Lie Still', sights: ['rising', 'dunes', 'vineta', 'needle'], perk: 'You know how to feel your way: the ship turns 5% faster.', fx: { turn: 0.05 } },
];

/** What is told in the harbours about each find. The hint of the find follows. */
const TOLD = {
  kronborg: 'He has built a castle on your purse, Captain, and he has put a copper roof on it', mon: 'The King of the Cliff lives there. He rides a white horse, and he has never once charged a toll',
  hammershus: 'It belonged to the Archbishop, and to the King, and to Lübeck, and to the King. They must have had one very tired gatekeeper', kalmar: 'Three crowns were put on one head there. The neck gave way',
  olaf: 'You can see it from Finland. In Finland they are quite annoyed about it', kullen: 'There is a light that is sometimes there. We steer by it when it is, and by the swearing when it is not',
  picturestone: 'My cow stands under a man who is riding to heaven', amber: 'It is the only beach in the world with a gallows and no swimmers', raukar: 'They look at the sea all day. I had an uncle like that',
  narva: 'The Germans built one to look at the Russians, and the Russians built one to look back', uraniborg: 'He bought an island, to be nearer to the sky. It is quite a flat island', ales: 'A ship that cannot sink. It cannot do anything else either',
  blakulla: 'My aunt says that she has never been there, and nobody had asked her', vineta: 'They shod their horses with silver, and wiped the children with bread. You may laugh. I have seen the stones',
  rising: 'My grandfather fished where I mow. I have found his hook, with my foot', needle: 'Take your compass there, and it will introduce you to somebody', dunes: 'You go to bed behind the hill, and you get up under it',
  frauenburg: 'A priest there told the sun to stand still, and nobody noticed for thirty years',
};

const LANDINGS = [
  { id: 'anholt', name: 'Anholt', lon: 11.51, lat: 56.695, radius: 32, flavour: 'A desert, in the middle of the sea, in Denmark. It has dunes, seals, and a lighthouse keeper who has been told that you were coming, and has put on his other shirt.' },
  { id: 'hiddensee', name: 'Hiddensee', lon: 13.1, lat: 54.58, radius: 30, flavour: 'An island shaped like a seahorse. Everybody is a fisherman, including the priest. He preaches about nets.' },
  { id: 'ertholm', name: 'The Ertholms', lon: 15.2, lat: 55.33, radius: 30, flavour: 'A handful of bare rocks with one good harbour between them. Herring men sleep here in huts of stone. One of them sells you water, and one of them sells you the news. The water is fresher.' },
  { id: 'hel', name: 'The Hel Sands', lon: 18.82, lat: 54.615, radius: 32, flavour: 'Twenty miles of sand, and never as much as one mile wide. The village at the end of it is called Hel. They have heard your joke before.' },
  { id: 'karlso', name: 'The Great Karl\'s Island', lon: 17.97, lat: 57.29, radius: 30, flavour: 'Sheep with four horns, and cliffs so full of birds that the island seems to be boiling. They stand upright, in black coats, and jump off the edge before they can fly.' },
  { id: 'utklippan', name: 'The Outer Skerries', lon: 18.95, lat: 59.13, radius: 32, flavour: 'There are twenty-four thousand islands here, says the pilot. You ask him who counted them. He says that he is still counting. It is why he became a pilot.' },
  { id: 'aland', name: 'Eckerö, on Åland', lon: 19.53, lat: 60.21, radius: 32, flavour: 'Red rock, red cottages, and a farmer who rows the King\'s letters to Finland when nobody else will. He gives you smoked perch, and looks at the sky, and gives you his opinion of kings.' },
  { id: 'ruhnu', name: 'Runö', lon: 23.25, lat: 57.8, radius: 32, flavour: 'An island of seal hunters, all alone in the middle of the Gulf. They speak a Swedish that Sweden has forgotten. Nobody has ever been in charge of them, and nobody has liked to say so.' },
];
const FISHING = [
  { id: 'soundherring', name: 'The Herring Ground of Scania', lon: 12.72, lat: 55.33, radius: 60, good: 'herring', rate: 1.9 },
  { id: 'cods', name: 'The Cod Bank off Bornholm', lon: 15.6, lat: 55.05, radius: 70, good: 'stockfish', rate: 1.7 },
  { id: 'stromming', name: 'The Strömming Ground', lon: 19.35, lat: 59.05, radius: 70, good: 'herring', rate: 1.6 },
];
const GOODS = {
  rye: { name: 'Danzig rye', cat: 'provisions', base: 20, depth: 90, from: ['prussia', 'wendish', 'livonia'], icon: 'sack' },
  wax: { name: 'Livonian wax', cat: 'stuffs', base: 72, depth: 42, from: ['livonia', 'finland', 'prussia'], icon: 'jar' },
  oxhide: { name: 'Jutland hides', cat: 'stuffs', base: 32, depth: 60, from: ['kattegat', 'belts', 'sound'], icon: 'hide' },
  falun: { name: 'Falun copper', cat: 'metal', base: 58, depth: 45, from: ['aland'], icon: 'ingot' },
  iron: { name: 'Swedish iron', cat: 'metal', base: 44, depth: 60, from: ['aland', 'gotland'], icon: 'ingot' },
};
/** Goods of the other seas that are sold here as well, and English goods that are wanted here. */
const SOLD = { timber: ['prussia', 'gotland', 'livonia', 'finland', 'sound'], tar: ['aland', 'finland', 'gotland'], hemp: ['livonia', 'prussia'], furs: ['finland', 'livonia'], amber: ['prussia'], herring: ['sound', 'belts', 'kattegat', 'wendish'], stockfish: ['kattegat'] };
const WANTS = { broadcloth: ['sound', 'belts', 'wendish', 'prussia', 'livonia'], knives: ['aland', 'gotland', 'finland'], pewter: ['sound', 'prussia', 'aland'], beer: ['sound', 'kattegat'], books: ['sound', 'belts', 'prussia'] };

const ASHORE = {
  forage: { win: 'Lingonberries, a basket of mushrooms that the cook swears by, and a smoked eel that was hanging in a tree. Nobody was with it.', lose: 'You bring back mushrooms. The cook looks at them for a long time, and then he buries them.' },
  dig: { none: ['You find sand, and roots, and a very offended toad.', 'You find a stone with a hole in it. It is lucky, says the mate. It has not been so far.'],
    find: ['A clay pot of silver, cut up into bits, with Arab writing on them. Some Gotlander went to Baghdad, and came home, and forgot where he had put it. {g} crowns.', 'A bent silver arm ring, and nine coins of a king called Ethelred, who paid the Danes to go away. This is where they went. {g} crowns.'] },
  locals: { hint: 'Tar barrels under the pines, and nobody looking your way', goods: ['tar', 'wax', 'furs'], title: 'A quiet beach', text: 'Three men in sheepskin sit on their goods and look at the sea as if it had just been delivered. They do not care for the toll at Elsinore. They have {good}: {n} at {price} crowns each.',
    deal: 'They nod. It is the longest conversation they have had since Easter. {n} of {good}.', caught: 'It is the bailiff\'s boat, and behind it the bailiff.', fee: 'He writes you a receipt for a fishing licence.' },
};
/** Said when there is nothing left to tell. */
const IDLE = ['"You have seen more of this sea than the herring, Captain."', '"In November, stay in harbour. In January you will not have the choice."', '"There is no tide here. If the water goes away, ask what it knows."', '"The King of Denmark has the key, the Swede has the iron, and the Hansa has the bill."'];

/** What the captain can be given in the towns of this sea, in the form of ../gifts.js. Who gives it, and for what: ../towns. */
const GIFTS = {
  kingspass: { name: 'The King\'s pass', icon: 'letter', text: 'So much wax that it has to be carried flat. You pay nothing in Copenhagen any more.' },
  kingletter: { name: 'A King\'s letter to Tycho Brahe', icon: 'letter', text: 'On the outside, in a round hand: To Tycho, at the Stars. One word is crossed out.' },
  mizzen: { name: 'The King\'s mizzen', icon: 'wind', fx: { speed: 0.04 }, text: 'It stands two feet farther aft, on the advice of a boy of eleven. He was right.' },
  eagle: { name: 'Planks of the Eagle', icon: 'shield', fx: { armour: 0.08 }, text: 'Black oak from the biggest ship in the world. She never got her battle.' },
  dance: { name: 'A place in the dance', icon: 'health', text: 'Death knows your face. Once, when he comes for you, he will ask somebody else.',
    saves: 'It is quite quiet, and there is music. He holds out his hand, very politely, and you see that it is the thin one from Lübeck. You tell him that you know this dance, and that you are not on his card today. He looks. He turns over the card. He goes and asks somebody else.' },
  amberglass: { name: 'An amber burning-glass', icon: 'spyglass', dice: { eyes: 1 }, text: 'The whole world is gold, and has an edge to it.' },
  amberking: { name: 'An amber king', icon: 'palace', dice: { tongue: 1 }, text: 'He looks tired, and very wise, and people like to be asked what they think of him.' },
  gnat: { name: 'A gnat that is just about to go', icon: 'gem', fx: { storm: 0.15 }, text: 'She lives in the binnacle. The crew touch wood, and then they touch her.' },
  physiccase: { name: 'The apothecary\'s case', icon: 'health', dice: { craft: 1 }, text: 'Twelve little drawers, a glass and a knife. It smells of cloves, and makes one look twice at a beetle.' },
  silverparrot: { name: 'A silver parrot', icon: 'target', dice: { nerve: 1 }, text: 'On a chain, for the King of the Parrot in Reval. It looks as if nothing could happen to it.' },
  runestaff: { name: 'A rune-staff', icon: 'moonstar', dice: { globe: 1 }, text: 'Seven signs for the days, nineteen for the moon, and a horn, a fish and a key for the feasts.' },
};

const PASSAGES = [
  { id: 'skaw', charts: ['north', 'baltic'], seam: true, names: { north: 'the Norse Seas', baltic: 'the Kattegat' }, ask: { north: 'Round the Skaw, into the Kattegat', baltic: 'Round the Skaw, into the Norse Seas' }, at: [[10.6, 57.85], [10.6, 58.05], [10.6, 58.3]] },
];
const VILLAINS = {
  norby: { name: 'Old Norby\'s Grandson', ship: 'Unpaid Pilot', tier: 3, region: 'gotland', at: [17.9, 56.75], brag: 'My grandfather held this island against two kings! I hold this boat against you!' },
  katta: { name: 'Black Katta', ship: 'Silver Trough', tier: 2, region: 'wendish', at: [14.4, 54.75], brag: 'I share everything with my crew, love. Now I shall share what is yours!' },
};
const LOOKS = { baltic: { icon: 'globe', ask: 'How do you look at it?', look: { label: 'Sit down on a stone, and take your time', hint: 'Nobody is in a hurry on this sea', skill: 'eyes', past: 'scholar', mate: 'pip' }, folk: { label: 'Ask the oldest man on the quay', hint: 'Then wait. He is going to answer', skill: 'tongue', past: 'merchant', mate: 'ned' } } };
const LOOK_SAYS = {
  win: { baltic: 'You wait until the light comes in low from the side. Then every line has a shadow, and the thing explains itself.' },
  lose: { baltic: ['The light is so good that you see everything, and so you see nothing in particular.', 'He answers. It takes until evening, and it is about herring.'] },
};

const HERE = { ship: 'pinnace', upgrades: 1, days: 22, gold: 1500, levels: 7, skills: 4 }, NORTH = ['farne', 'bamburgh', 'reculver', 'goodwin', 'dunwich', 'brent'];
/** Starting points of the test captain, in the form of POINTS in ../rowen.js. */
const ROWEN = [
  { ...HERE, id: 'skaw', title: 'Round the Skaw', tests: 'The way into the Baltic', at: 'sea', pos: [10.35, 57.93], date: [1589, 6, 3, 9], study: 4, pages: [{ stars: 1 }], without: ['kronborg', 'mon', 'hammershus', 'kalmar', 'olaf'],
    tries: ['Sail east. The lookout calls the Kattegat, and the chart changes.', 'Open the chart and tap Copenhagen. The helmsman knows the way.', 'Tap London: he sails back over both seams by himself.'] },
  { ...HERE, id: 'copenhagen', title: 'Ashore in Copenhagen', tests: 'The Danish city, and a King of eleven', at: 'city', pos: [12.64, 55.702], date: [1589, 6, 5, 9.5], study: 5, speech: { danish: 4 }, pages: [{ stars: 1 }, 'porpoise', 'puffin', 'minke', 'pharos', 'urk'], without: ['mon'],
    tries: ['Ask for the King at the castle. Every page of your Rutter is an answer to one of his questions, but not to all of them.', 'After two good answers he writes you a pass, after four a letter, after seven he gives you his ship.', 'Come in again and see what the customs man says.'] },
  { ...HERE, id: 'luebeck', title: 'Ashore in Lübeck', tests: 'The town of the Hansa, and the Dance of Death', at: 'city', pos: [10.9, 53.975], date: [1589, 9, 2, 9.5], study: 4, speech: { german: 4 }, pages: [{ stars: 1 }], without: ['mon', 'hammershus'],
    tries: ['Go into St Mary\'s, and step into the gap in the painting.', 'Ask the shipbreaker for planks of the Eagle.', 'If you got into the dance, start a fight afterwards and lose it.'] },
  { ...HERE, id: 'danzig', title: 'Ashore in Danzig', tests: 'The grain town, and the amber turner', at: 'city', pos: [18.68, 54.42], date: [1589, 8, 20, 9.5], study: 4, speech: { german: 4 }, pages: [{ stars: 1 }, 'amber'], without: ['kalmar'],
    tries: ['Tell the three stones apart at the House of Burning Stone, and choose what he makes of yours.', 'Follow the clock in St Mary\'s.', 'Sell English cloth at the Town Hall.'] },
  { ...HERE, id: 'visby', title: 'Ashore in Visby', tests: 'The ruined town, and silver in the turnips', at: 'city', pos: [18.235, 57.645], date: [1589, 7, 12, 9.5], study: 5, speech: { danish: 4 }, pages: [{ stars: 1 }], without: ['kalmar'],
    tries: ['Knock at Ragnvald\'s farm. Walk over the field first, then choose where to dig.', 'What you do with the silver is up to you, and people will remember it.'] },
  { ...HERE, id: 'stockholm', title: 'Ashore in Stockholm', tests: 'The Swedish city, and the clerk who reads runes', at: 'city', pos: [18.13, 59.325], date: [1589, 6, 24, 9.5], study: 5, speech: { swedish: 4 }, pages: [{ stars: 1 }, 'picturestone', 'ales', 'raukar', 'olaf', 'kalmar'],
    tries: ['Climb to the attic of the Chancery and tell him what you have seen with your own eyes. He gives you three things.', 'Walk round the dragon in the Great Church. It is easier for somebody who has seen the painting in Lübeck.'] },
  { ...HERE, id: 'reval', title: 'Ashore in Reval', tests: 'The town under the spire: an apothecary, a parrot, and an old man in a lake', at: 'city', pos: [24.764, 59.482], date: [1589, 5, 20, 9.5], study: 5, speech: { german: 4 }, pages: [{ stars: 1 }, 'porpoise', 'puffin', 'minke', 'pups'], without: ['narva'],
    tries: ['Tell the apothecary of three beasts that you have seen.', 'Shoot at the parrot with the Black Heads. They only do it from April to August.', 'Walk out to the lake in the evening, and think before you answer.', 'The altar in the Holy Ghost is by the same hand as the painting in Lübeck and the dragon in Stockholm. See those first.'] },
  { ...HERE, id: 'baltic', title: 'In the middle of the Baltic', tests: 'The finds of this sea', at: 'sea', pos: [18.98, 57.95], date: [1589, 6, 20, 10], days: 40, study: { globe: 6, nature: 5, relics: 6, folk: 6 }, speech: { german: 6, danish: 6, swedish: 6 }, pages: [...NORTH, 'dover', 'tilbury', 'kullen'], tools: ['lead', 'staff', 'glass'],
    tries: ['The picture stones of Gotland are close by, and the stone men a little north of them.', 'Open the chart: the finds of this sea are ringed, and a tap sails you there.', 'Some pages open others. Find both that belong together, and a link comes up.'], set: (G) => { for (const x of SIGHTS) G.openArea(x.id, 'rumour'); } },
  { ...HERE, id: 'iceroad', title: 'The frozen sea', tests: 'A linked find that is there only in the dead of winter', at: 'sea', pos: [19.15, 60.05], date: [1590, 2, 2, 11], days: 30, study: { globe: 6, folk: 4 }, speech: { swedish: 4 }, pages: [...NORTH, 'rising', 'olaf'], tries: ['Look along the edge of the ice for a row of fir trees.', 'Come back in June, and there is nothing there at all.'] },
  { ...HERE, id: 'newstar', title: 'Five stars: the star that was not there', tests: 'The second riddle quest, from its letter', at: 'city', open: 'adventurers', study: { globe: 7, relics: 5, nature: 4, folk: 4 }, speech: { danish: 6, latin: 6 }, pages: [...NORTH, 'kullen', 'uraniborg', 'amber', 'frauenburg'], tools: ['lead', 'staff', 'kingletter'],
    tries: ['Take the letter with five stars at the guild, and break the seal.', 'It needs a letter from a King. Rowen has it already.', 'The quest leads to Frauenburg, and from there to an island in the Sound.'] },
  { ...HERE, id: 'hven', title: 'Five stars: under the grass', tests: 'The observatory, and its three locks', at: 'sea', pos: [12.65, 55.87], date: [1589, 7, 2, 12], study: { globe: 7, relics: 5, nature: 4, folk: 4 }, skills: { wits: 5 }, speech: { danish: 6, latin: 6 }, pages: [...NORTH, 'kullen', 'uraniborg', 'amber', 'frauenburg'], tools: ['lead', 'staff', 'kingletter'], letters: ['newstar'], tale: { step: 3, pages: ['sophie', 'middle', 'chair'] },
    tries: ['Land on Hven, show the King\'s letter, and go down.', 'The notebook in the journal holds what is needed. The Think button helps if it does not.'] },
];

export const BALTIC = {
  chart: 'baltic', categories: { baltic: { name: 'The Baltic', icon: 'globe', text: 'Through the King of Denmark\'s front door. Barnaby wrote: "No tide, hardly any salt, and in winter no water. I shall need a thicker coat."' } },
  regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, villains: VILLAINS, passages: PASSAGES,
  sheet: { roses: [[18.6, 56.1], [20.1, 58.7]], lands: [['JUTLAND', 9.95, 56.3], ['SCANIA', 13.6, 55.85], ['SWEDEN', 15.2, 58.4], ['GOTHLAND', 18.5, 57.4], ['POMERANIA', 16.0, 53.95], ['PRUSSIA', 20.9, 54.3], ['LIVONIA', 24.9, 57.3], ['FINLAND', 24.4, 60.55]] },
  speech: { swedish: { name: 'Swedish', flags: ['sweden'], land: [{ west: 11, east: 19.6, south: 56.35, north: 61 }, { west: 19.5, east: 27, south: 59.72, north: 61 }], text: 'Sweden, Åland and the south coast of Finland.', first: 'Swedish. It goes up at the end, like a boat over a wave, and then it waits for you.' } },
  sights: SIGHTS, relics: [...RELICS, RELIC], wildlife: WILDLIFE, landings: [...LANDINGS, LANDING], fishing: FISHING, names: { ...NAMES, stjerneborg: NAME }, stars: { ...STARS, stjerneborg: [5] }, leads: LEADS, sets: SETS, told: TOLD, idle: IDLE, looks: LOOKS, lookSays: LOOK_SAYS,
  goods: GOODS, trade: { from: SOLD, wants: WANTS }, ashore: ASHORE, gifts: GIFTS, seeks: [SEEK], tales: { newstar: TALE }, pages: PAGES, sites: { stjerneborg: SITE }, rowen: ROWEN,
};
