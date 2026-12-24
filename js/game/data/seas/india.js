/**
 * India, from the mouths of the Indus round Ceylon to the mouths of the Ganges: its waters, finds, wild things, letters and landings. A ship comes here only over the monsoon
 * sea (../east.js). The form of a pack is explained in docs/ADDING_CONTENT.md. The linked finds are in ./india-finds.js, the towns in ../towns, the shapes in
 * js/world/seas/india.js. The lands behind it, as far as Malacca, are to join this world later. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
import { RELICS, NAMES as RELIC_NAMES } from './india-finds.js';
import { INDIA_ROWEN as ROWEN } from './east-rowen.js';

const I = { cat: 'india', far: true };
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };

const REGIONS = {
  cambaysea: { name: 'The Gulf of Cambay', danger: 2, rough: 2, at: [70.4, 19.8], haunts: [[70.4, 19.8], [68.2, 21.4], [71.8, 18.6]] },
  konkansea: { name: 'The Konkan Shore', danger: 2, rough: 2, at: [72.4, 16.2], haunts: [[72.4, 16.2], [73.2, 14.2], [71.6, 17.4]] },
  malabarsea: { name: 'The Pepper Coast', danger: 3, rough: 2, at: [74.8, 11.0], haunts: [[74.8, 11.0], [75.4, 9.4], [74.0, 12.6]] },
  mannarsea: { name: 'The Sea of Pearls', danger: 1, rough: 2, at: [78.8, 7.8], haunts: [[78.8, 7.8], [79.2, 6.4], [77.4, 7.2]] },
  ceylonsea: { name: 'The Great South', danger: 1, rough: 3, at: [81.6, 5.6], haunts: [[81.6, 5.6], [82.6, 8.0], [80.4, 5.2]] },
  coromandel: { name: 'The Coromandel Coast', danger: 2, rough: 3, at: [81.4, 13.6], haunts: [[81.4, 13.6], [82.4, 15.6], [80.8, 11.4]] },
  orixa: { name: 'The Bay of Bengal', danger: 2, rough: 3, at: [86.6, 19.0], haunts: [[86.6, 19.0], [85.0, 18.0], [88.4, 20.6]] },
};
const regionAt = (lon, lat) => {
  if (lon > 79.9) return lat < 9.6 ? 'ceylonsea' : lat < 16.6 ? 'coromandel' : 'orixa';
  if (lat > 18.2) return 'cambaysea';
  if (lat > 13.4) return 'konkansea';
  return lat > 8.4 && lon < 77.3 ? 'malabarsea' : 'mannarsea';
};
const FLAGS = { cambaysea: ['gujarat', 'portugal', 'gujarat', 'arab'], konkansea: ['portugal', 'gujarat', 'portugal'], malabarsea: ['malabar', 'portugal', 'arab', 'malabar'], mannarsea: ['chola', 'portugal'], ceylonsea: ['portugal', 'chola'], coromandel: ['chola', 'portugal', 'chola'], orixa: ['portugal', 'gujarat', 'chola'] };
const SHIP_NAMES = { portugal: ['Flor de la Mar', 'Nossa Senhora da Vida', 'O Leão do Mar', 'Madre de Deus de Cochim', 'A Canela Fina', 'São Tomé de Meliapor'],
  gujarat: ['Rahimi', 'Ganj-i Sawai', 'The Weaver\'s Daughter', 'Salamati', 'Nine Bales'], malabar: ['Kadal Kuthira', 'The Pepper Wife', 'Meenakshi', 'The Long Coconut'], chola: ['Kayal', 'The Pearl Uncle', 'Muthu', 'Ponni'] };
const FISHERS = { flag: 'malabar', names: ['Kattumaram', 'The Three Logs', 'Sister of the Pearl', 'Lakshmi', 'The Good Catch'] };
const NAVY = { flag: 'portugal', names: ['São Francisco Xavier', 'Rainha Santa', 'A Armada do Malabar'] };

const SIGHTS = [
  { ...I, id: 'monkeybridge', name: 'The Bridge That the Monkeys Built', kind: 'Natural wonder', lon: 79.62, lat: 9.02, radius: 95, model: 'monkeybridge', rank: 3, hint: 'between the pearl shore and the northern end of Ceylon',
    short: 'Stones and sandbanks, one after another, lie across the sea in a row, from India as far as Ceylon. A heron is walking over. It does not get wet above the knee.',
    lore: 'Rama\'s Bridge is a chain of sandbanks and coral some fifty kilometres long, and in places only a yard deep. The Ramayana tells how Rama\'s wife was stolen by the king of Lanka, and how an army of monkeys built the bridge in five days so that he could fetch her back. A small squirrel helped, by carrying sand in its fur. He stroked it, and that is where the stripes come from. Temple records say that one could walk across until a storm in 1480. The Portuguese called it Adam\'s Bridge.' },
  { ...I, id: 'threeseas', name: 'Where Three Seas Meet', kind: 'Cape', lon: 77.56, lat: 8.04, radius: 90, model: 'threeseas', rank: 3, hint: 'at the southernmost point of India',
    short: 'The land comes to a point, and three seas are standing round it, each of a different colour. In the evening the sun goes down in one of them while the moon comes up out of another.',
    lore: 'Cape Comorin is called Kanyakumari, after a goddess who stands here and waits. She was to marry Shiva. But the other gods needed her unmarried, and so somebody crowed like a cock in the middle of the night. The bridegroom thought that he was late, and went home. The rice for the wedding was never cooked, and turned into the many-coloured sand on the beach. At full moon in April one can see the sun set and the moon rise over the sea at the same time. Marco Polo wrote that from here one could just see the Pole Star again.' },
  { ...I, id: 'diufort', name: 'The Fort That Would Not Fall', kind: 'Fortress', lon: 70.99, lat: 20.69, radius: 80, model: 'seafort', rank: 3, hint: 'on an island off the south of Cambay, at the way into the Gulf',
    short: 'Yellow walls grow straight out of the sea, with a ditch cut through the rock, and a small round tower standing in the water for the sinners. Behind them masts stand like reeds.',
    lore: 'The Portuguese built the fort at Diu in 1535, and were besieged in it in 1538 and again in 1546, for months both times. In the first siege, it is said, a soldier who had run out of bullets pulled out one of his own teeth, and fired that. An English traveller, Ralph Fitch, came by in 1583 and called it the strongest town that the Portuguese had in those parts. They kept it until December 1961. That was 426 years, and then it took one day.' },
  // two stars
  { ...I, id: 'footpeak', name: 'The Mountain with the Footprint', kind: 'Holy mountain', lon: 80.0, lat: 6.5, radius: 95, model: 'footpeak', rank: 4, hint: 'over the coast of Ceylon, south of Colombo, and best seen from far out',
    short: 'A sharp blue tooth stands over the forest, far inland. At night a thread of small lights goes up it, right to the top, and stays there until the sun rises.',
    lore: 'On top of Sri Pada, 2,243 metres up, there is a hollow in the rock as long as a man. The Buddhists say that it is the footprint of the Buddha, and the Hindus say that it is Shiva\'s. The Muslims say that it is Adam\'s, who stood there on one leg for a thousand years when he had been thrown out of Paradise. The Portuguese thought of Saint Thomas. They all climb up on the same steps, and by night. At sunrise the shadow of the mountain lies on the mist, and is a perfect triangle. Sailors saw the peak from days away, and steered by it.' },
  { ...I, id: 'spidernets', name: 'The Fishing Machines', kind: 'Craft', lon: 76.2, lat: 9.95, radius: 65, model: 'spidernets', rank: 3, hint: 'at the mouth of the lagoon of Cochin',
    short: 'Along the shore stand things like enormous spiders, with four long legs and a net in between. They bow down to the water, one after another, wait a little, and get up again, usually with nothing.',
    lore: 'The nets of Cochin are called cheena vala, Chinese nets. Each is a beam of teak, balanced with stones on ropes, and is dipped and lifted by four or five men. One story says that traders from the court of Kublai Khan brought them, and another that it was the Portuguese, from Macau. Zheng He\'s great fleets certainly lay here, between 1405 and 1433. They catch very little nowadays, but nobody can bear to take them down.' },
  { ...I, id: 'pearlbank', name: 'The Oyster Fair', kind: 'Fishery', lon: 79.45, lat: 8.6, radius: 85, model: 'pearlbank', rank: 4, hint: 'on the banks off the west of Ceylon',
    short: 'Two hundred boats are lying at anchor in the open sea. Men with a stone on one foot go down by the rope, and you hold your breath with them. You give up long before they do.',
    lore: 'For some two thousand years people dived for pearls in the Gulf of Mannar, for a few weeks in March, when the sea is calm. The diver stood on a stone, held his nose, and stayed down for a minute or more, up to forty times in a day. A shark-charmer sat on the shore for as long as that, and was paid one oyster per boat, for the sharks are said to have been polite. A tent town of thousands grew up on the empty beach, and was gone again after a month. It smelled so strongly of rotting oysters that it could be used for finding the way.' },
  { ...I, id: 'thomasshore', name: 'The House of Doubting Thomas', kind: 'Shrine', lon: 80.3, lat: 13.03, radius: 70, model: 'thomasshore', rank: 4, hint: 'on the long beach of Coromandel, thirteen degrees north',
    short: 'A white church stands on a flat beach behind the surf, where nobody would expect one. In front of it a post is standing in the sand. The sea, they say, has never come past the post.',
    lore: 'The Apostle Thomas is said to have come to India in the year 52, and to have been killed at Mylapore in 72. When the Portuguese came in 1498 they were looking for Christians, and there were indeed some, about a hundred thousand of them, who prayed in Syriac and had never heard of the Pope. They were soon told. Marco Polo writes that pilgrims took home red earth from the grave, and that it was good for fever. In December 2004 the great wave broke along this whole shore. The church, behind the post, stayed dry.' },
  { ...I, id: 'sevenpagodas', name: 'The Seven Pagodas', kind: 'Temple', lon: 80.24, lat: 12.6, radius: 75, model: 'shoretemple', rank: 4, hint: 'half a day south of the house of Thomas, right in the surf',
    short: 'Two pointed towers of grey stone are standing at the very edge of the sea, with the spray in their faces. A row of stone bulls is looking on. "There were seven", says the pilot. "The others are out there."',
    lore: 'The Shore Temple at Mahabalipuram was built under the Pallava kings, soon after the year 700. Sailors called the place the Seven Pagodas, and told that the gods had been jealous of so fine a city, and had drowned six of them. Nobody believed it. On 26 December 2004, minutes before the great wave, the sea drew back half a kilometre, and people on the beach saw a long row of large stones on the bottom. The wave also washed a stone lion out of the sand, which nobody had known about. Divers have been finding walls out there ever since.' },
  { ...I, id: 'pillarisles', name: 'The Islands of Six-sided Stone', kind: 'Natural wonder', lon: 74.64, lat: 13.36, radius: 75, model: 'pillarisles', rank: 4, hint: 'off the coast halfway between Goa and Calicut',
    short: 'Black pillars with six sides stand side by side like organ pipes, from one end of the island to the other. Nobody has made them. On top there are coconut palms, and one goat.',
    lore: 'Vasco da Gama is said to have landed on these islands in 1498, set up a cross, and called them after Saint Mary. The pillars are lava, which cracked as it cooled, as mud does. They are 88 million years old, and were made when Madagascar tore itself off from India and began to drift away. The other half of the break lies on the east side of Madagascar. The Giant\'s Causeway in Ireland was built in the same way, but not by the same giant.' },
  // three stars
  { ...I, id: 'blackpagoda', name: 'The Chariot of the Sun', kind: 'Temple', lon: 86.13, lat: 19.85, radius: 85, model: 'suntemple', rank: 4, hint: 'on the empty sands of the Bay of Bengal, north-east of the white temple of Puri',
    short: 'A tower as high as Saint Paul\'s, black against the morning. It stands on twenty-four wheels of stone, twice as high as a man, and seven stone horses pull it out of the sea. It has not moved yet.',
    lore: 'The Sun Temple at Konark was built about 1250 by King Narasimha of Orissa. The whole of it is the chariot of the sun god, with twelve pairs of wheels for the months, and seven horses for the days of the week. The wheels work: by the shadow of the axle one can tell the time to within a few minutes. For sailors it was the Black Pagoda, a sea mark, and the white one was at Puri. They also said that a great magnet on top pulled the ships ashore. The main tower has since fallen. In 1589 it was still standing, and you have seen it.' },
  { ...I, id: 'elephantcave', name: 'The Three Faces in the Dark', kind: 'Cave temple', lon: 72.91, lat: 18.94, radius: 60, model: 'elephantcave', rank: 4, hint: 'on a small island in the great bay behind Bombay',
    short: 'You go into a hill, between pillars, and it gets cool. At the back something is standing in the dark, as high as a house. First you see one face. Then you see that there are three.',
    lore: 'The cave on the island of Gharapuri was cut out of the hill in one piece, about the middle of the sixth century. The great figure is Shiva, six metres high: one face destroys, one creates, and the one in the middle keeps everything going, with its eyes shut. The Portuguese called the island Elephanta, for a stone elephant that stood on the beach. Around 1540 they took away a stone with writing on it, to have it read in Lisbon, and lost it. So nobody knows who made the cave. The elephant is now in a park in Bombay.' },
];

const WILDLIFE = [
  { id: 'peacock', rumour: '"It is the most beautiful thing in the world", says the cook, "until it says something."', name: 'Indian Peafowl', model: 'peacock', shy: 6, sign: 'Somebody in that tree is crying for help, in the voice of a cat. The people of the village do not even look up.', kind: 'Bird', pay: 80, peak: M(4, 8), hours: [5, 19],
    haunts: [{ lon: 73.75, lat: 15.75, months: M(0, 11) }], where: 'on the hills behind the shore north of Goa', when: 'All the year, dancing before the rains',
    short: 'It puts up its tail like a cathedral window, turns round once, slowly, so that everybody can see, and then steps in something.',
    lore: 'The peacock comes from India, and it dances when the rain is near: it is the bird that carries the god of war, and it eats snakes. Solomon had some, and Alexander is said to have forbidden his soldiers to harm them. The blue is no colour at all. The feathers are brown, and built so finely that only blue gets out again. Darwin wrote that the sight of a feather in a peacock\'s tail made him sick, because he could not explain it. In the end he found that the hens had chosen it.' },
  { id: 'swimelephant', rumour: '"There was a rock in the bay", says the pilot, "with a snake on it, and the snake was breathing. Then the rock went ashore, and ate a banana tree."', name: 'Asian Elephant', model: 'swimelephant', shy: 9, sign: 'Something like a hose is standing up out of the sea, and it is moving against the current.', kind: 'Beast', pay: 150, peak: M(5, 9), hours: [5, 19],
    haunts: [{ lon: 81.4, lat: 8.45, months: M(0, 11) }], where: 'in the great bay on the east side of Ceylon', when: 'All the year, morning and evening',
    short: 'Two bumps and a trunk go by, quite a long way out. It swims like somebody who is late for work. On the beach it shakes itself, and it rains.',
    lore: 'Elephants are excellent swimmers, and use the trunk as a snorkel. In 2017 the navy of Sri Lanka towed one ashore from sixteen kilometres out at sea. It had probably only wanted to take a short cut. The elephants of Ceylon were famed as the cleverest, and were shipped to India in specially built boats. In 1587 the king of Sitawaka brought two thousand of them to the siege of Colombo, by the Portuguese count. The Portuguese may have been a little excited.' },
  { id: 'bluewhale', rumour: '"We sailed along it", says a fisherman from the south of Ceylon, "from breakfast until about eleven."', name: 'Blue Whale', model: 'bluewhale', shy: 12, sign: 'Far off a tree is standing on the water, straight and white. Now it has gone. Now there is another one.', kind: 'Whale', pay: 260, peak: M(1, 3), hours: null,
    haunts: [{ lon: 80.5, lat: 5.55, months: M(11, 3) }], where: 'off the southern point of Ceylon, where the bottom falls away', when: 'December to April',
    short: 'First comes the back, and then more of it. You wait politely for the end. When the tail comes, you have forgotten what the head was like.',
    lore: 'The blue whale is the largest animal that has ever lived, dinosaurs included: up to thirty metres and a hundred and fifty tons, with a heart as heavy as a horse. It lives on shrimps as long as a thumb. Those off Ceylon do not go to the ice in summer, as all the others do, but stay here all the year, and sing a song of their own. The great ships of today run straight through the place where they feed. It has been proposed to move the lane by fifteen miles.' },
  { id: 'turtlenight', rumour: '"On one night in spring the whole beach gets up", says a man from Orissa, "and goes to the sea. You cannot put your foot down. The next morning it is all quiet, and there are a hundred million eggs in it."', name: 'Olive Ridley Turtle', model: 'turtlenight', shy: 8, sign: 'The surf has stones in it. They are coming up the beach.', kind: 'Turtle', pay: 240, peak: [1, 2], hours: [19, 5],
    haunts: [{ lon: 86.95, lat: 20.3, months: M(0, 3) }], where: 'on the empty beaches of Orissa, below the mouths of the rivers', when: 'January to April, at night',
    short: 'One comes, small and grey-green, and digs a hole, and weeps. Then a hundred come. Then you no longer see any sand. They climb over your feet, and sigh.',
    lore: 'In a few nights in February or March up to half a million olive ridley turtles come ashore on the coast of Orissa to lay their eggs, all at once. Nobody knows how they agree on the day. It is called arribada, Spanish for arrival. So many eggs are too many for all the jackals and crabs together, and that is the plan. The tears are salt that the turtle has to get rid of. From each thousand hatchlings about one will come back, to the same beach, in fifteen years\' time.' },
  { id: 'swamptiger', rumour: '"In that forest we do not say his name", says the honey gatherer. "We say: the uncle. And we wear a face on the back of our heads."', name: 'Bengal Tiger', model: 'swamptiger', shy: 15, sign: 'There are pug marks in the mud, as large as a plate. They go down into the water on this side. The other side is half a mile away.', kind: 'Beast', pay: 380, peak: M(11, 2), hours: [16, 8],
    haunts: [{ lon: 88.82, lat: 21.75, months: M(10, 3) }], where: 'in the creeks of the drowned forest, at the mouths of the Ganges', when: 'November to April, from late afternoon until morning',
    short: 'A striped face is swimming across the creek, quite calmly, with its ears dry. It gets out, and looks round at you, and puts you down for later.',
    lore: 'The Sundarbans are the largest mangrove forest in the world, and the only one with tigers. They drink salt water, swim from island to island, and eat fish and crabs when there is nothing better. Honey gatherers go in under the protection of Bonbibi, the lady of the forest, to whom Hindus and Muslims both pray. In the 1980s they were given masks to wear on the back of the head, because a tiger does not like to be looked at. For a few years it helped. Then the tigers had understood it.' },
];

const S1 = (field, kind) => ({ field, at: [0, 0], seen: [null, ''], kind: [null, kind] });
const F = (field, at, say, seen, kind) => ({ field, at, folk: { less: 1, say }, seen, kind });
const NAMES = {
  monkeybridge: S1('folk', 'Stepping stones, as far as one can see. The bosun would like to know who has such long legs.'),
  threeseas: S1('globe', 'Three seas at once. The cook tastes all of them, and says that they are the same soup.'),
  diufort: S1('relics', 'A fort with a great many cannon. You count them, and then stop counting, because somebody up there has started to count you.'),
  footpeak: F('folk', [1, 4], '"It is a foot", says the lamp seller. "Whose? That depends on who is asking. I sell oil to all of them."',
    [null, 'A pointed mountain, and at night it is on fire along one edge. You wonder why nobody is putting it out.'], [null, 'They are lamps, thousands of them, going up. Old women are carrying them, and children, and priests in three different coats. What is at the top, that all of them want to be there before the sun?']),
  spidernets: F('folk', [1, 3], '"Cheena vala", says the man at the rope. "My grandfather had it from a Chinese. Or from a Portuguese. He had it from somebody with a hat."',
    [null, 'Gallows, about twenty of them, down by the water. It must be a strict town. They seem to be hanging fish.'], [null, 'It is a net on a pair of scales. Five men and some stones lift what fifty could not. You have seen a picture like that, on a plate. Where did the plate come from?']),
  pearlbank: F('nature', [1, 4], '"You count, and he comes up", says the man at the rope. "When you have finished counting and he has not come up, you begin to pray, and he comes up."',
    [null, 'Men are jumping out of boats, with stones tied to them. You are just about to help when they climb out again.'], [null, 'They come up with a basket full of oysters, and hardly look at them. There is a pearl in one out of forty, perhaps. Why only in one? And why only here?']),
  thomasshore: F('folk', [1, 4], '"We were Christians when the Portuguese were still painting themselves blue", says the old priest. You say that this was us. "Oh", he says. "You too?"',
    [null, 'A church on a beach. The Portuguese seem to have run out of coast.'], [null, 'The bones that lie here were already old when Marco Polo came by. The prayers are not in Latin, and not in Portuguese. Who brought them here, and how did he get so far?']),
  sevenpagodas: F('relics', [1, 4], '"On quiet nights you can hear the bells of the other six", says the fisherman. "Then we do not go out. It is not from fear. It is so as not to disturb them."',
    [null, 'Two towers, rather worn. Somebody ought to have built them a bit further back.'], [null, 'It is carved all over, right down to the water, and the steps go on, down into the sea. Nobody builds steps into the sea. Where was the shore, when this was new?']),
  pillarisles: F('globe', [1, 4], '"Coconuts", says the fisherman, when you ask what grows here. When you ask about the stones, he says: "Stones."',
    [null, 'Somebody has stacked timber here, very neatly, and then it has turned into stone. People leave everything lying about.'], [null, 'Each one has six sides, or five, and they fit together without a gap. No mason would do that for a goat. The stone has once been liquid. When, and what tore it off so sharply on the west side?']),
  blackpagoda: F('relics', [2, 5], '"It is ten past nine", says the priest, and points at the shadow on the wheel. Your watch says nine. The priest looks at your watch with sympathy.',
    [null, 'A black tower on the beach. The compass is quite calm. The pilot has crossed himself all the same.'], [null, 'It has wheels: twelve on this side, and twelve on that. Eight thick spokes, eight thin ones. The shadow of the axle moves from one to the next, as you are looking. Is this a house, or a clock, or a carriage?']),
  elephantcave: F('relics', [2, 5], '"He sees you", says the woman with the flowers. "He only has his eyes shut so that you will not be afraid."',
    [null, 'A cave, full of bats. At the back stands a very large person. You apologised, and went out again.'], [null, 'It is not built. It has been taken away: everything that was not a pillar, a god or a step. One wrong blow, and there would have been a hole for ever. There are three faces, and each of them is thinking of something else. Of what?']),
  peacock: { field: 'nature', at: [0, 0], seen: ['A Bird with a Window', ''], kind: ['A Bird with a Window', 'A blue bird, with a hundred eyes on its tail. It looked at you with all of them, and was not impressed.'] },
  swimelephant: { ...F('nature', [1, 4], '"He goes over to the island", says the fisherman. "He has a wife there. And another one here."', ['A Rock with a Pipe', 'A rock that breathes through a pipe. The carpenter made a drawing of it, for a pump.'], ['An Elephant at Sea', 'It is an elephant, and it is swimming, a mile from the land, and its feet do not touch the bottom. It has smaller ears than those in Africa. Is it really the same animal?']) },
  bluewhale: { ...F('nature', [2, 5], '"There is no name for it", says the fisherman. "We say: the big one. When we say the big one, everybody knows."', ['A Very Long Whale', 'A whale. You saw the beginning and the end of it, but not on the same page.'], ['The Longest Back in the World', 'It is longer than the ship, and blue, and pale spots run all over it like rain on a window. The breath stands up as high as a tree. What does such a thing eat? There is nothing here but shrimps.']) },
  turtlenight: { ...F('nature', [2, 5], '"They arrange it with the moon", says the man from Orissa. "Or with the wind. They have never told us, so that we shall not sell it to anybody."', ['Moving Stones', 'It was dark, and the beach was full of stones, and you fell over most of them.'], ['The Night of the Turtles', 'Thousands of turtles, small ones, green like olives, and all of them have come on the same night. Nobody has called them. How do they know?']) },
  swamptiger: { ...F('nature', [3, 6], '"The uncle was here an hour ago", says the honey gatherer, and looks at the mud. "And he will be here again in an hour."', ['Two Lights in the Reeds', 'Two green lights among the roots. Glow-worms, you say. The crew would like to sail on, please.'], ['A Swimming Tiger', 'It is a tiger, and it swims, and drinks salt water, and lives on islands that are under water twice a day. No tiger does that. What made this one come here?']) },
  ...RELIC_NAMES,
};
const STARS = {
  monkeybridge: [1], threeseas: [1], diufort: [1], peacock: [1],
  footpeak: [2], spidernets: [2], pearlbank: [2], thomasshore: [2], sevenpagodas: [2], pillarisles: [2], swimelephant: [2],
  blackpagoda: [3, { found: ['sevenpagodas'] }], elephantcave: [3, { found: ['diufort'] }], bluewhale: [3, { found: ['footpeak'] }], turtlenight: [3, { found: ['thomasshore'] }], swamptiger: [4, { found: ['blackpagoda', 'peacock'], study: { folk: 3 } }],
  romangold: [3], krishnacity: [4], threetongues: [4],
};
const LEADS = {
  spidernets: ['threeseas', '"The Chinese went on to the south, round the corner", says the man at the rope. "There are three seas there. You can wash your hands in all of them without taking a step."'],
  threeseas: ['monkeybridge', 'A pilgrim with a flag is walking along the beach. He is going to the bridge, he says. You ask him which river it goes over. "The sea", he says.'],
  monkeybridge: ['pearlbank', 'The water between the stones is so clear that one can see the shells. "Those are poor ones", says the fisherman. "The rich ones live a day further south."'],
  pearlbank: ['footpeak', 'From the boats, in the evening, one sees a small sharp tooth in the east, over the forest. All the divers bow to it, each of them in a different direction.'],
  footpeak: ['thomasshore', '"The Portuguese say that it was their Thomas", says the lamp seller, "but he is lying over there, on the other side of the water, on the long beach. I have sold oil there, too."'],
  thomasshore: ['sevenpagodas', 'On the beach a fisherman is mending his three logs. "If you like old stones", he says, "go to the south, for half a day. They are standing with their feet in the water."'],
  sevenpagodas: ['blackpagoda', '"That is the small one", says the pilot. "The large one is up in the north. It has wheels." You wait for him to laugh.'],
  pillarisles: ['diufort', 'A Portuguese lies here with a sprung mast. "I am going to Diu", he says. "There one can sleep. They have walls so thick that one does not even hear oneself."'],
  diufort: ['elephantcave', 'In the guardroom a soldier is using a stone nose as a doorstop. He has it from a cave in the bay of Bombay, he says. There are three faces in there. Well, two and a half.'],
};
const SETS = [
  { id: 'footsteps', name: 'In Holy Footsteps', sights: ['monkeybridge', 'footpeak', 'thomasshore'], perk: 'You have learned to take off your shoes: the library pays 8% more.', fx: { reward: 0.08 } },
  { id: 'carvers', name: 'Those Who Took the Stone Away', sights: ['elephantcave', 'sevenpagodas', 'blackpagoda'], perk: 'You can see what is hidden in a block: enemy shot does 5% less damage.', fx: { armour: 0.05 } },
];
const TOLD = {
  monkeybridge: 'There is a bridge down there that was built by monkeys. It is better than the one in our village', threeseas: 'I have stood with one foot in one sea and one foot in another, and there was a third one, and I had no more feet', diufort: 'They fired teeth at us from that fort. I still have one',
  footpeak: 'I climbed up there to see whose foot it was. It was cold, and I had forgotten to ask', spidernets: 'Giant spiders stand by the water at Cochin, and they live on sardines', pearlbank: 'My brother goes down there on a stone, and comes up with a basket. He says that it is quiet', thomasshore: 'The one who would not believe it lies over there, under a white church. He believes it now',
  sevenpagodas: 'There were seven. I have seen two. The fish have seen the others', pillarisles: 'I know an island that has been built out of pencils', blackpagoda: 'It is a carriage. The horses are of stone, and so nobody has ever paid the toll', elephantcave: 'There is somebody in that hill, and he has been thinking about it for a thousand years',
};
const IDLE = ['"Pepper today is what pepper was yesterday", says an old merchant, "only dearer."', '"If you want him to go left you say idathu", says a boy, "and valathu for right. And if you want him to stop, nilkku. The elephant can do it too. He is better at it than you are."', 'Two men are discussing whether the rain will come on the first of June or on the second. They have bet a goat on it.', 'A cow is lying in the middle of the street. Everybody goes round it: the porters, the Portuguese, and also the Governor.', '"The people from Lisbon come for pepper, and the people from Mecca come for pepper", says the tea-coloured clerk. "Nobody has ever come for the weather."'];

const LANDINGS = [
  { id: 'indusmouth', name: 'The Mud of the Indus', lon: 67.28, lat: 23.95, radius: 38, flavour: 'Brown water, grey sand, and not a stone anywhere. Fishermen stand on floating clay pots, on their stomachs, and paddle with their feet. They find you every bit as strange.' },
  { id: 'bombaybay', name: 'The Seven Islands', lon: 72.78, lat: 18.93, radius: 36, flavour: 'Seven islands with rice fields and toddy palms, belonging to a Portuguese doctor who collected plants. In the evening one hears a drum on each of them. There is a good bay behind. Nobody seems to have noticed it.' },
  { id: 'cochinshore', name: 'The Lagoon of Cochin', lon: 76.17, lat: 10.06, radius: 34, flavour: 'Brown canals under green palms, and all the houses have a boat where other people have a dog. A synagogue, a mosque, a temple and a church stand so close together that they have to take turns with the noise.' },
  { id: 'gallebay', name: 'The Bay of Cinnamon', lon: 80.22, lat: 5.98, radius: 36, flavour: 'You smell the island before you see it. In the forest men sit on their heels and peel cinnamon, and roll it up like letters. Behind them something large is breaking branches, and nobody turns round.' },
  { id: 'krishnamouth', name: 'The Painted Cloth Shore', lon: 81.22, lat: 16.05, radius: 38, flavour: 'On the beach lie cloths, a hundred yards of them, red, blue and yellow, drying in the sun. Children walk along beside them with sticks, to tell the crows that these are not flowers.' },
];
const FISHING = [
  { id: 'malabarfish', name: 'The Sardines of Malabar', lon: 75.0, lat: 10.4, radius: 80, good: 'herring', rate: 1.8 },
  { id: 'mannarfish', name: 'The Shallows of Mannar', lon: 79.1, lat: 8.2, radius: 80, good: 'stockfish', rate: 1.4 },
  { id: 'bengalfish', name: 'The Brown Water of the Ganges', lon: 88.0, lat: 20.9, radius: 80, good: 'stockfish', rate: 1.6 },
];
const GOODS = {
  calico: { name: 'Cambay calico', cat: 'cloth', base: 78, depth: 60, from: ['cambaysea', 'konkansea'], icon: 'cloth' },
  chintz: { name: 'Painted cloth', cat: 'cloth', base: 150, depth: 32, from: ['coromandel', 'orixa'], icon: 'cloth', lvl: 3 },
  cinnamon: { name: 'Ceylon cinnamon', cat: 'luxury', base: 230, depth: 20, from: ['mannarsea', 'ceylonsea'], icon: 'leaf', lvl: 6 },
  ginger: { name: 'Malabar ginger', cat: 'luxury', base: 90, depth: 44, from: ['malabarsea', 'konkansea'], icon: 'sack' },
  pearls: { name: 'Pearls of Mannar', cat: 'luxury', base: 420, depth: 7, from: ['mannarsea'], icon: 'shell', lvl: 9 },
  saltpetre: { name: 'Bengal saltpetre', cat: 'stuffs', base: 62, depth: 48, from: ['orixa', 'coromandel'], icon: 'barrel' },
};
const WANTS = { copper: ['malabarsea', 'cambaysea', 'konkansea', 'coromandel'], tin: ['malabarsea', 'coromandel'], broadcloth: ['konkansea', 'cambaysea'], coffee: ['cambaysea', 'konkansea'], dates: ['cambaysea', 'malabarsea'], incense: ['malabarsea', 'coromandel', 'orixa', 'mannarsea'], ambergris: ['cambaysea', 'konkansea'], wine: ['konkansea', 'mannarsea', 'ceylonsea'] };

const SEEKS = [
  { id: 'wheelletter', find: 'blackpagoda', field: 'relics', title: 'A House with Wheels', giver: 'A clockmaker near the Exchange', needs: { found: ['sevenpagodas'], study: { relics: 3 } }, reward: { gold: 460, fame: 28, xp: ['adventure', 160] },
    text: '"I build clocks, Captain, and none of them is larger than a cupboard. Now a sailor tells me about a clock as high as a church, with twenty-four wheels, and the sun drives it. He had been drinking. But he knew how many spokes there were. A drunk man does not count spokes."',
    hints: ['It stands on a beach, and the seamen use it to steer by.', 'There is a white one and a black one. It is the black one.', 'Sail up the Bay of Bengal to nearly twenty degrees north, and look for the tower on the empty sands.'] },
  { id: 'tongueletter', find: 'threetongues', field: 'folk', title: 'Three Gods on One Stone', giver: 'Dr Dee\'s neighbour at Mortlake', needs: { found: ['footpeak'], study: { folk: 4 } }, reward: { gold: 620, fame: 36, xp: ['adventure', 200] },
    text: '"There was an admiral, Captain, from China, who sailed with three hundred ships, before Columbus\'s grandfather was born. He is said to have left a letter in Ceylon, cut in stone, to three gods at once, and to each of them in his own language. I should like to know what one writes to three gods, so that none of them is offended."',
    hints: ['He brought presents for a temple, at the very southern end of the island.', 'The Portuguese burned the temple not two years ago. Stones do not burn.', 'Look at the southernmost point of Ceylon, by day, among the ruins. It helps to know some Tamil or Arabic, or somebody who does.'] },
];
const GIFTS = {
  peppergarland: { name: 'A string of green pepper', icon: 'leaf', fx: { morale: 0.05 }, text: 'From Calicut. Kunjan the weigher hung it round your neck, because you had not touched the scales. The cook is not allowed near it.' },
  goatile: { name: 'A blue tile from Goa', icon: 'gem', dice: { eyes: 1 }, text: 'A ship is painted on it, by somebody who has never been on one. She is sailing backwards. You see such things now.' },
  cinnamonroll: { name: 'A letter of cinnamon', icon: 'letter', dice: { tongue: 1 }, text: 'Podi Menika rolled it out of one single strip, a yard and a half long. It is empty. You can smell what is in it.' },
  courtshell: { name: 'A left-handed conch', icon: 'shell', dice: { nerve: 1 }, text: 'One in ten thousand turns the wrong way round. When you blow it, dogs sit down. The Zamorin has one too, but his is chipped.' },
};
const ASHORE = {
  forage: { win: 'Mangoes, a basket of rice, and a goose that a boy has been wanting to get rid of for a long time. You will find out why.', lose: 'You climb a palm for a coconut, and a monkey climbs up behind you, for your hat. One of you comes down with something.' },
  dig: { none: ['Red pots, all of them broken, and all of them the same. Somebody has had tea here for a thousand years.', 'A snake raises its head, puts up its collar, and asks what you are doing. You have finished.'], find: ['A small brass lamp with a parrot on it, green with age, and in the oil bowl three gold fanams as large as lentils. {g} crowns.', 'A pot, tightly shut with wax, and in it silver coins with a bull on one side and a horseman on the other. {g} crowns.'] },
  locals: { hint: 'Under a banyan somebody has spread out a cloth, and is waiting', goods: ['ginger', 'calico', 'coir', 'saltpetre'], title: 'Under the banyan', text: 'The tree has more legs than a church. Under it sit a man with a pair of scales, a clerk with a palm leaf, and a cow. Every ship here must have a paper from the Viceroy at Goa. The man asks whether you have one. You have not. "Good", he says. "Then it will be quicker." He has {good}: {n} at {price} crowns each.',
    deal: 'You bargain with your fingers, under a cloth, so that the cow does not see it. {n} of {good}.', caught: 'A Portuguese rowing galley glides round the point, with an awning, and under it an officer fast asleep. His clerk is not asleep.', fee: 'You pay a fine. The clerk writes a receipt, in triplicate, and the cow eats one of them.' },
};
const SPEECH = {
  malayalam: { name: 'Malayalam', flags: ['malabar'], land: { west: 74.7, east: 78.2, south: 7.6, north: 12.8 }, text: 'The Pepper Coast, from the black islands to the cape of the three seas. The writing is made entirely of circles, so as not to tear the palm leaf.', first: 'Malayalam. It is spoken without moving the lips, and very fast, like water in a pipe. You have probably just bought something.' },
  hindustani: { name: 'Hindustani', flags: ['gujarat'], land: { west: 66, east: 74.7, south: 14.2, north: 25 }, text: 'The bazaars of the Great Mogul, and the ports of Cambay. Camp talk: half of it Persian, and the other half Indian.', first: 'Hindustani. A soldier\'s language, somebody tells you. There are eleven ways of saying "you", and you have used the one for goats.' },
  tamil: { name: 'Tamil', flags: ['chola'], land: { west: 78.2, east: 83, south: 5, north: 16 }, text: 'The long beach of Coromandel, and the north and west of Ceylon.', first: 'Tamil. It was old when Rome was a village, says the priest, and it has no intention of hurrying on your account.' },
};
const SHEET = { roses: [[69.0, 9.6], [85.6, 11.4]], lands: [['SINDE', 69.4, 24.4], ['CAMBAYA', 71.4, 22.6], ['THE GREAT MOGUL', 77.4, 23.4], ['DECAN', 76.0, 18.0], ['BISNAGA', 77.4, 14.4], ['MALABAR', 76.6, 11.4], ['CHOROMANDEL', 79.0, 11.4], ['CEILAM', 80.8, 7.6], ['ORIXA', 84.0, 20.8], ['BENGALA', 88.6, 23.4]] };
const LOOKS = { india: { icon: 'leaf', ask: 'How do you look at it?', look: { label: 'Take off your shoes, and go nearer', hint: 'One notices more that way', skill: 'eyes', past: 'scholar', mate: 'pip' }, folk: { label: 'Ask an old man, and then the next old man', hint: 'You will hear two stories, and both of them are true', skill: 'tongue', past: 'merchant', mate: 'griet' } } };

export const INDIA = {
  chart: 'india', goal: ['India', 'Sail along the coast, and put in at a harbour for stores and stories'], regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: SIGHTS, relics: RELICS, wildlife: WILDLIFE, landings: LANDINGS, fishing: FISHING,
  names: NAMES, stars: STARS, leads: LEADS, sets: SETS, told: TOLD, idle: IDLE, goods: GOODS, trade: { wants: WANTS }, ashore: ASHORE, speech: SPEECH, seeks: SEEKS, gifts: GIFTS, looks: LOOKS, rowen: ROWEN,
  categories: { india: { name: 'The Shores of India', icon: 'leaf', far: true, side: 'india', text: 'At the other end of the wind. Barnaby wrote: "Here my notes come to an end, because on the first day I used up all the words. I shall go again, with more paper."' } },
};
