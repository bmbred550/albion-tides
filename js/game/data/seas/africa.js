/**
 * The coast of Africa from the desert to the Cape: its waters, finds, wild things, letters and landings. A ship comes here only by the told passage
 * in ../south.js. The form of a pack is explained in docs/ADDING_CONTENT.md. The linked finds are in ./africa-finds.js, the riddle quest in ./africa-tale.js, the
 * towns in ../towns, the shapes in js/world/seas/africa.js. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
import { RELICS, NAMES as RELIC_NAMES } from './africa-finds.js';
import { PAGES, TALE, SEEK, SITE } from './africa-tale.js';
import { ROWEN } from './africa-rowen.js';

const A = { cat: 'africa', far: true };
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };

const REGIONS = {
  desert: { name: 'The Desert Shore', danger: 1, rough: 2, at: [-18.8, 20.6], haunts: [[-18.8, 20.6], [-19.6, 18.6], [-18.4, 22.6]] },
  verde: { name: 'The Green Cape', danger: 2, rough: 2, at: [-20.6, 14.4], haunts: [[-20.6, 14.4], [-18.6, 12.6], [-22.4, 13.4]] },
  grain: { name: 'The Grain Coast', danger: 2, rough: 2, at: [-12.4, 5.4], haunts: [[-12.4, 5.4], [-14.6, 7.6], [-9.0, 3.8]] },
  guinea: { name: 'The Gulf of Guinea', danger: 2, rough: 2, at: [2.4, 3.2], haunts: [[2.4, 3.2], [-2.4, 3.4], [6.0, 2.4]] },
  kongo: { name: 'The Shore of Kongo', danger: 1, rough: 2, at: [9.6, -6.6], haunts: [[9.6, -6.6], [7.6, -3.4], [11.4, -9.8]] },
  bones: { name: 'The Coast of Bones', danger: 1, rough: 3, at: [10.6, -20.6], haunts: [[10.6, -20.6], [12.8, -25.6], [9.4, -17.0]] },
  storms: { name: 'The Cape of Storms', danger: 1, rough: 4, at: [16.4, -33.4], haunts: [[16.4, -33.4], [18.0, -35.4], [14.6, -31.0]] },
  oceansea: { name: 'The Ocean Sea', danger: 1, rough: 3, at: [-10.0, -9.0], haunts: [[-10.0, -9.0], [-14.0, -2.0], [-4.0, -18.0]] },
};
const regionAt = (lon, lat) => {
  if (lat > 17) return 'desert';
  if (lat > 9.5) return 'verde';
  if (lon < -5.5 && lat > 1.5) return 'grain';
  if (lat > -1.6 && lon > -5.5) return 'guinea';
  if (lat < -30 && lon > 5) return 'storms';
  if (lon < 5) return 'oceansea';
  return lat > -14 ? 'kongo' : 'bones';
};
const FLAGS = { desert: ['portugal', 'spain', 'france'], verde: ['portugal', 'france', 'spain'], grain: ['portugal', 'france'], guinea: ['portugal', 'portugal', 'france'], kongo: ['portugal'], bones: ['portugal'], storms: ['portugal'], oceansea: ['portugal'] };
const SHIP_NAMES = { portugal: ['Nossa Senhora da Boa Viagem', 'O Papagaio', 'Santo António o Molhado', 'A Paciência', 'São Tomé', 'A Pimenta'] };
const FISHERS = { flag: 'portugal', names: ['A Sardinha', 'Dois Irmãos', 'The Long Canoe', 'A Rede Velha'] };
const NAVY = { flag: 'portugal', names: ['São Jorge', 'Santa Bárbara', 'O Guarda da Costa'] };

const SIGHTS = [
  // one star: anybody can see what it is
  { ...A, id: 'arguin', name: 'The Bank of a Million Birds', kind: 'Natural wonder', lon: -16.75, lat: 20.35, radius: 85, model: 'birdbank', rank: 3, hint: 'inside the white cape, where the desert goes on under the water',
    short: 'The sand goes on under the sea for a day, and on it stand birds, from here to the sky. When a sail comes they get up. It takes an hour.',
    lore: 'More than two million waders spend the winter on the Banc d\'Arguin in Mauritania, on the flats between the Sahara and the sea. Many were in Greenland and Siberia in summer. The Imraguen, who live here, fish on foot: they beat the water with sticks, and wild dolphins drive the mullet into their nets from the other side. Neither of them has ever put it in writing.' },
  { ...A, id: 'fogo', name: 'The Island That Smokes', kind: 'Sea mark', lon: -24.45, lat: 14.76, radius: 90, model: 'firecone', rank: 3, hint: 'a day to the west of Ribeira Grande',
    short: 'One black cone, straight out of the water, with a red light on the top at night. Pilots steer by it. On the side of it somebody has planted a vineyard.',
    lore: 'Pico do Fogo in the Cape Verde islands is 2,829 metres high. Sailors in the 1500s wrote that it burned like a lighthouse, and it burned nearly without a stop from about 1500 to 1760. It last broke out in 2014, and took two villages. People do grow wine and coffee in the crater. They went back while the ground was still warm.' },
  { ...A, id: 'skeletons', name: 'The Coast of Bones', kind: 'Sea mark', lon: 12.05, lat: -18.55, radius: 90, model: 'bonecoast', rank: 3, hint: 'south of the last river of Angola, where the fog comes in off the cold water',
    short: 'Fog, and surf, and in the surf the ribs of whales, and between them the ribs of ships. A jackal goes along the beach, reading it like a shopkeeper.',
    lore: 'The Skeleton Coast of Namibia is where the cold Benguela current meets the desert. There is fog on some 180 days in the year, and hardly any rain at all. A ship could be blown on to the beach, but no boat could be launched from it through the surf. The Portuguese are said to have called it the Gates of Hell. The jackals, the lions and one hyena do quite well.' },
  { ...A, id: 'dunesea', name: 'Where the Desert Falls In', kind: 'Natural wonder', lon: 14.44, lat: -23.75, radius: 85, model: 'dunefall', rank: 3, hint: 'on the desert coast, south of the bay of whales',
    short: 'A hill of red sand, as high as Saint Paul\'s, stands with its feet in the surf. Every wave takes a spoonful. The wind brings two back.',
    lore: 'At Sandwich Harbour in Namibia the dunes of the Namib come down straight into the Atlantic. It is the oldest desert in the world, dry for at least 55 million years. The sand came from inland: the Orange River carries it to the sea, the current carries it north, and the wind carries it home. The red is rust. The older the dune, the redder it is.' },
  { ...A, id: 'tablemountain', name: 'The Table', kind: 'Sea mark', lon: 18.38, lat: -33.93, radius: 95, model: 'tablemount', rank: 3, hint: 'over the last bay before the Cape',
    short: 'A mountain with no top. Somebody has cut it off with a ruler, a mile high and two miles long. While you are looking, a white cloth is laid.',
    lore: 'Table Mountain at Cape Town is 1,085 metres high, and nearly flat for three kilometres. The Khoekhoe called it Hoerikwaggo, the mountain in the sea. António de Saldanha climbed it in 1503, because he was lost and wanted to see where he was. The cloth is a real cloud: the south-east wind pushes wet air over the edge, and it dries as it falls down the front.' },

  // two stars
  { ...A, id: 'stonecircles', name: 'The Red Stone Rings', kind: 'Stone rings', lon: -14.87, lat: 13.66, radius: 70, model: 'redrings', rank: 4, hint: 'far up the river Gambia, on the north bank',
    short: 'Red pillars as high as a man stand in rings in the dry grass, ring behind ring. On each of them lies a small stone, and the small stones are fresh.',
    lore: 'There are over a thousand stone circles between the Gambia and the Saloum, set up between about 300 BC and 1600. They are cut from laterite, with iron tools, and stand over graves. Nobody knows for sure which people made them. Visitors still put a small stone on top, for a wish or for good manners. It is the greatest gathering of stone circles in the world, and it is hardly ever crowded.' },
  { ...A, id: 'lionmountain', name: 'The Mountains That Roar', kind: 'Sea mark', lon: -13.33, lat: 8.42, radius: 85, model: 'lionhills', rank: 3, hint: 'the only high ground between the Green Cape and the palms',
    short: 'Green mountains stand right behind the beach, with black sky on their shoulders. Something up there growls, all day. The crew look for the lion.',
    lore: 'Pedro de Sintra sailed by in the 1460s and called this place Serra Lyoa, the lion mountains. Some say it was for the shape. Others say it was for the thunder, which rolls about between these hills from May to October. It is one of the rainiest coasts in Africa. Francis Drake filled his casks here in July 1580, on his way home round the world, and ate an oyster off a tree.' },
  { ...A, id: 'cameroon', name: 'The Chariot of the Gods', kind: 'Volcano', lon: 9.05, lat: 3.98, radius: 100, model: 'godchariot', rank: 4, hint: 'in the corner of the Gulf, where the coast turns to the south',
    short: 'You take it for a cloud. Then the cloud goes away, and it is still there, too high to be true. At night there is a red thread on it.',
    lore: 'Mount Cameroon is 4,040 metres high, and stands with its feet in the sea. It is the tallest mountain in this half of Africa, and it broke out seven times in the last century. Around 500 BC Hanno of Carthage wrote that he had seen a country full of fire, with a flame in the middle that touched the stars, called the Chariot of the Gods. Many think that it was this one. One village at its foot gets ten metres of rain a year.' },
  { ...A, id: 'needletome', name: 'The Tooth of São Tomé', kind: 'Sea mark', lon: 6.6, lat: 0.06, radius: 80, model: 'basalttooth', rank: 4, hint: 'at the southern end of the island that lies on the Line',
    short: 'A stone finger stands up out of the forest, three hundred yards of it, straight, and wet, and black. It has a small cloud caught on the end, as on a nail.',
    lore: 'Pico Cão Grande on São Tomé is the plug of an old volcano: the lava went hard in the pipe, and then the mountain round it was washed away. It rises 370 metres from the forest. The island was empty when the Portuguese came, about 1470. They planted sugar, and brought people from the mainland as slaves to grow it. In 1595 a man called Amador led thousands of them to freedom, for three weeks. He is on the money there now.' },
  { ...A, id: 'moonvalley', name: 'The Valley of the Moon', kind: 'Natural wonder', lon: 13.0, lat: -9.2, radius: 75, model: 'mooncliffs', rank: 4, hint: 'on the coast south of Loanda',
    short: 'Behind the beach the ground has been folded like a curtain, red, white and pink, with towers on it that nobody built. In the evening it seems to be lit from inside.',
    lore: 'The Miradouro da Lua, some forty kilometres south of Luanda in Angola, is a cliff of soft clay and sand that the rain has been cutting for a very long time. Each colour is the floor of an older sea. It is still moving: every rainy season takes away a tower and begins another one.' },
  { ...A, id: 'crosscape', name: 'The Stone of Captain Cão', kind: 'Monument', lon: 13.96, lat: -21.77, radius: 75, model: 'stonecross', rank: 4, hint: 'on a low cape on the desert coast, where one smells it before one sees it',
    short: 'A stone cross on a grey cape, a thousand leagues from anybody who can read it. Round it, as far as one can see, there are seals, arguing.',
    lore: 'Diogo Cão set up this padrão in January 1486. He had carried it, ready cut, from Lisbon. "In the year 6685 after the creation of the world", it begins, by one of the counts then in use. He came no further south, and nobody knows for certain what became of him. The Germans took the cross to Berlin in 1893, and in 2019 it went back to Namibia. The seals are still there, over a hundred thousand of them, and one is advised to stand to windward.' },
  { ...A, id: 'sainthelena', name: 'The Garden in the Ocean', kind: 'Island', lon: -5.72, lat: -15.9, radius: 85, model: 'gardenisle', rank: 4, hint: 'alone in the middle of the ocean, twelve hundred miles from the nearest anything',
    short: 'Black cliffs, and in one crack of them a white chapel, a brook and lemon trees. It belongs to nobody, and everybody who comes has watered the lemons.',
    lore: 'João da Nova found Saint Helena on 21 May 1502, on his way home from India, with nobody on it at all. The Portuguese put goats ashore, and planted lemons, and kept quiet about it. The first man to live there was Fernão Lopes, a soldier who had been cruelly punished at Goa and did not want to be looked at. He lived alone with a cockerel for years. In June 1588 Thomas Cavendish came by and wrote down exactly where it was.' },
  { ...A, id: 'goodhope', name: 'The Cape of Good Hope', kind: 'Cape', lon: 18.44, lat: -34.36, radius: 95, model: 'capehope', rank: 4, hint: 'past the flat mountain, where the land runs out',
    short: 'A long arm of rock goes down into the sea, with white water round the elbow. Then there is nothing in front of you, and it is the right kind.',
    lore: 'Bartolomeu Dias was blown round it in January 1488 without seeing it, and only found it on the way back. He called it the Cape of Storms. King John of Portugal is said to have changed that, because there was now good hope of getting to India, and because he did not have to go himself. Drake passed it in June 1580: "a most stately thing, and the fairest Cape we saw in the whole circumference of the earth."' },
  { ...A, id: 'yellala', name: 'The Captain\'s Last Word', kind: 'Carving', lon: 13.33, lat: -5.86, radius: 60, model: 'carvedrapids', rank: 4, hint: 'as far up the great river Nzadi as a ship can go',
    short: 'The river comes round a corner standing up. On a black rock over it are a coat of arms, a cross and some names. One name has its own cross.',
    lore: 'The inscription at Yellala on the Congo says: "Here arrived the ships of the illustrious King John the Second of Portugal: Diogo Cão, Pero Anes, Pero da Costa." More names stand beside it, some marked with a cross, for the dead. It was cut in 1485, more than 150 kilometres from the sea, at the point where no ship can go any further. Europe heard of it again in 1911, from a missionary. The people who lived there had known all along.' },
  // three stars: one page leads to it
  { ...A, id: 'agulhas', name: 'Where the Needle Tells the Truth', kind: 'Cape', lon: 20.0, lat: -34.88, radius: 80, model: 'needlecape', rank: 4, hint: 'at the real end of Africa, a day to the east of the famous one',
    short: 'A low, grey, ordinary cape, with nobody\'s name on it. This is the end, not the other one. And the compass, for once in its life, points exactly to the north.',
    lore: 'The southernmost point of Africa is not the Cape of Good Hope, but Cape Agulhas, some 150 kilometres to the south-east. The Portuguese called it the Cape of Needles, because about the year 1500 a compass showed true north there, with no error at all. It does not any more. The pole has wandered, and today a compass at the cape is wrong by more than twenty-five degrees.' },
];

const WILDLIFE = [
  { id: 'jackass', rumour: '"There is a donkey on an island at the Cape", says a Portuguese mate. "Four thousand donkeys. I went ashore to help."', name: 'African Penguin', model: 'jackass', shy: 6, sign: 'Somebody on that rock is braying. Somebody else is braying back.', kind: 'Sea bird', pay: 80, peak: M(2, 7), hours: [5, 20],
    haunts: [{ lon: 18.3, lat: -33.72, months: M(0, 11) }], where: 'on the low island in Table Bay, and the one to the north of it', when: 'All the year, best from March to August',
    short: 'It walks like a waiter with a full tray, and has a voice like a donkey who has heard bad news. In the water it is a different person altogether.',
    lore: 'The African penguin is the only one that breeds in Africa. It brays so well that sailors called it the jackass. They took it by the boatload for food and lamp oil. In 1900 there were well over a million, and today there are fewer than ten thousand pairs. The pink spots over the eyes are bare skin: when the bird gets warm it blushes, to cool down.' },
  { id: 'riverhorse', rumour: '"The rocks in that river breathe out", says the pilot. "You may tie the boat to a rock. You may do it once."', name: 'Hippopotamus', model: 'riverhorse', shy: 10, sign: 'Two ears are lying on the water, and turning.', kind: 'Beast', pay: 120, peak: M(11, 4), hours: [4, 21],
    haunts: [{ lon: -15.35, lat: 13.5, months: M(0, 11) }, { lon: 12.72, lat: -5.98, months: M(0, 11) }], where: 'in the river Gambia, and in the river Nzadi above Mpinda', when: 'All the year, best in the dry months',
    short: 'A pair of ears, a pair of eyes and a sigh. Then it yawns, and the crew see where the boat would fit. It shuts its mouth again, quite kindly.',
    lore: 'A hippopotamus weighs up to three tons, eats grass at night, and spends the day in the water, because it burns in the sun. It cannot really swim: it walks along the bottom. It sweats a red oil that keeps the skin whole, and the ancients thought that it was blood. Its nearest living cousin is the whale. It hurts more people than the lion does, mostly by being surprised.' },
  { id: 'greyparrot', rumour: '"I bought a grey one on the Prince\'s island", says a carpenter. "It speaks Portuguese like my mother-in-law. It IS my mother-in-law. She sold it to them."', name: 'Grey Parrot', model: 'greyparrot', shy: 11, sign: 'Something whistled the bosun\'s own tune, and he has not been whistling.', kind: 'Bird', pay: 130, peak: M(5, 8), hours: [5, 19],
    haunts: [{ lon: 7.48, lat: 1.66, months: M(0, 11) }], where: 'on the Prince\'s island, north of São Tomé', when: 'All the year, in the early morning and the evening',
    short: 'Grey, all of it, like a clerk, with a scarlet tail that it has not told anybody about. It looks at you with a round yellow eye, and is clearly taking notes.',
    lore: 'Grey parrots live in the forests from the Gulf of Guinea to the great lakes. One called Alex, who worked with a scientist for thirty years, could name fifty things, count up to six, and ask for a nut and mean it. In the wild they learn the calls of ten other birds. So many have been caught for cages that whole countries have none left. On Príncipe they still come home at dusk in crowds.' },
  { id: 'surfelephant', rumour: '"You will not believe this", says a man from Loango, "so I shall only say that they like to bathe."', name: 'Forest Elephant', model: 'surfelephant', shy: 9, sign: 'There are round holes in the wet sand, as large as wash-tubs, and they go down to the sea.', kind: 'Beast', pay: 160, peak: M(9, 3), hours: [5, 19],
    haunts: [{ lon: 9.42, lat: -2.5, months: M(8, 4) }], where: 'on the empty beach south of Cape Lopez', when: 'September to May, morning and evening',
    short: 'A small elephant with round ears comes out of the forest, crosses the beach, and stands in the surf up to its knees. It does not want anything. It is on holiday.',
    lore: 'The African forest elephant is smaller than its cousin on the plains, with rounder ears and straight tusks, and has counted as a species of its own since 2010. In the Loango park in Gabon elephants, buffaloes and hippos come out on the beach. Two thirds of all forest elephants were killed for ivory in the ten years after 2002. The ones on the beach do not know that they are famous.' },
  { id: 'rightwhale', rumour: '"They bring the children into the bay in winter", says the old woman at Table Bay. "One must not shout."', name: 'Southern Right Whale', model: 'rightwhale', shy: 9, sign: 'A black island is lying close to the rocks. It was not there this morning.', kind: 'Whale', pay: 190, peak: [7, 8], hours: null,
    haunts: [{ lon: 19.1, lat: -34.55, months: M(5, 10) }], where: 'close under the land, half a day to the east of the Cape', when: 'June to November',
    short: 'Black, broad and slow, with a face like a badly kept hedge. It holds its tail up in the wind, for no reason, and sails. A small one tries it.',
    lore: 'Whalers called it the right whale, because it was slow, came close to the shore, and floated when it was dead. By 1920 there were perhaps three hundred left in all the southern seas. It has been protected since 1935, and there are now well over ten thousand. In Walker Bay in South Africa they calve so near to the land that people watch them from the pavement. The one who stands with its tail in the wind is, as far as anybody can tell, playing.' },
  { id: 'whiteshark', rumour: '"The seal went up", says a man who sails to India, "and something was holding it. That is all. I do not swim."', name: 'Great White Shark', model: 'whiteshark', shy: 14, sign: 'All the seals have left the water at the same time. They are looking at one place in it.', kind: 'Shark', pay: 240, peak: M(4, 8), hours: [5, 10],
    haunts: [{ lon: 18.62, lat: -34.3, months: M(3, 8) }], where: 'in the great bay behind the Cape', when: 'April to September, in the first hours of the day',
    short: 'The sea opens, and a ton of fish stands in the air with a seal in front of it. Then the sea shuts, and is quite smooth.',
    lore: 'In False Bay, near Cape Town, white sharks hunt seals in winter by coming up from below so fast that they leave the water altogether. They miss more than half the time. A white shark can be six metres long and live for seventy years, and it can smell one drop of blood in a barrel. Since about 2017 they have nearly vanished from the bay. Two killer whales, called Port and Starboard, moved in, and eat them.' },
  { id: 'quagga', rumour: '"It is a horse in front", says the pilot, "and behind it they had run out of paint."', name: 'Quagga', model: 'quagga', shy: 12, sign: 'On the hill something barks, high and quick: kwa-ha-ha. It is not a dog.', kind: 'Beast', pay: 230, peak: M(6, 10), hours: [5, 19],
    haunts: [{ lon: 18.18, lat: -33.2, months: M(0, 11) }], where: 'on the grass north of Table Bay', when: 'All the year, best from July to November',
    short: 'Striped like a zebra as far as the shoulders. Then the stripes get tired, and the rest is a brown pony. It barks at you, and the herd turns round.',
    lore: 'The quagga was a southern zebra with stripes only in front. The Khoekhoe named it after its call. Settlers shot them in thousands, for the skins and for the grass, and the last one died in the Amsterdam zoo on 12 August 1883. Nobody noticed that it had been the last. It was the first extinct animal whose genes were read, in 1984. People at the Cape have since bred zebras with fewer stripes, to have something to look at. Yours is the real one.' },
];

const S1 = (field, kind) => ({ field, at: [0, 0], seen: [null, ''], kind: [null, kind] });
const F = (field, at, say, seen, kind) => ({ field, at, folk: { less: 1, say }, seen, kind });
const NAMES = {
  arguin: S1('nature', 'Birds, and sand, and birds. The mate began to count them, and has gone to lie down.'),
  fogo: S1('globe', 'A mountain with a fire on top and a vineyard on the side. They must like their wine warm.'),
  skeletons: S1('globe', 'Ribs in the fog, large ones and wooden ones. Nobody aboard says anything, and somebody checks the anchor.'),
  dunesea: S1('globe', 'The sand stands in the sea, or the sea stands in the sand. They have not agreed about it yet.'),
  tablemountain: S1('globe', 'A mountain as flat as a table, and with a cloth on it. The cook takes it as a sign.'),
  stonecircles: F('relics', [1, 3], '"They are the ones who were here before the ones who were here before us", says the fisherman, and puts a pebble on one.',
    [null, 'Red posts in the grass. A sheep pen, you suppose, for very strong sheep.'], [null, 'They are cut, every one, round and smooth, and they stand in rings, and under them somebody lies. The pebbles on top are new. Who puts them there, and what for?']),
  lionmountain: F('globe', [1, 3], '"It has been roaring since my grandfather", says the pilot. "Nobody has ever been bitten."',
    [null, 'Mountains, and a lion in them. You decide against a walk.'], [null, 'It is thunder. It rolls round behind the hills, and cannot find the way out. Why here, and nowhere else on this coast?']),
  cameroon: F('globe', [1, 4], '"Mongo ma Ndemi", says the man in the canoe: the mountain of greatness. "She is asleep. That is her night-light."',
    [null, 'A very high cloud, which does not move. It will rain, probably. It does.'], [null, 'It is a mountain, higher than anything in Europe that you have seen, and it stands with its feet in the sea and has fire in it. Somebody must have written about that before you.']),
  needletome: F('globe', [1, 3], '"God was building a church", says the priest of São Tomé, "and was called away."',
    [null, 'There is a tower in that forest. You wonder who climbs up to ring the bell.'], [null, 'It is one stone, black, and straight, and it has no joints. It was a chimney once, or what was inside a chimney. Where is the house?']),
  moonvalley: F('globe', [1, 3], '"It is rain that did that", says the woman with the water jar. "Rain, and nobody to stop it."',
    [null, 'Red cliffs, a good deal broken. No use to anybody with a boat.'], [null, 'There are stripes in it, one over another, each a different colour, and there are shells in the white one. Shells, up there. What was this?']),
  crosscape: F('relics', [1, 4], '"It is Portuguese", says the pilot, and spells it out, with his finger. "He says that he was here. He is very proud of it. Then he is not here any more."',
    [null, 'A post on a cape, and a terrible smell of fish. Somebody has hung a coat of arms on it, for a joke.'], [null, 'It is a cross of stone, cut at home, and brought here in a ship, with a king\'s arms on it and a date. But the date is wrong by five thousand years. Is it?']),
  sainthelena: F('folk', [1, 3], '"One takes a lemon and leaves a pip", says the Portuguese. "It is the only law, and nobody has ever broken it."',
    [null, 'An island, and good water, and somebody\'s garden. The somebody must be out.'], [null, 'Nobody lives here, and yet there are figs, and lemons, in rows, and the chapel has been swept. Who does it? And why is it on no chart that you can buy?']),
  goodhope: F('globe', [1, 4], '"Storms, he called it", says the pilot, "and he had been there. Good Hope was the one who stayed at home."',
    [null, 'A cape, and a good deal of wind. Beyond it there is more sea. There generally is.'], [null, 'The coast has gone south for four thousand miles, and here it stops. The swell comes from another ocean, and the water is warmer on the other side. What is it that begins here?']),
  yellala: F('relics', [1, 4], '"They came up as far as the angry water", says the old man. "They cut their names. Then they were ill. We buried those. The others went down again and did not look back."',
    [null, 'Somebody has been scratching on a rock. Boatmen, waiting for the river to calm down. It does not look as if it would.'], [null, 'A king\'s arms, a cross, a list of names, and small crosses beside some of them. This was as far as they could go. Who was it, and what did he think was round the corner?']),
  agulhas: F('globe', [2, 5], '"Agulhas", says the pilot: needles. He puts two compasses side by side on the deck, and takes off his hat to them.',
    [null, 'A flat cape with rocks in front. You look on the chart for the name of it, and there is none.'], [null, 'You take the height of the sun, and lay the compass on the line. There is no difference. There has always been a difference. What is so special about this place?']),
  jackass: { field: 'nature', at: [0, 0], seen: ['A Bird in a Waistcoat', ''], kind: ['A Bird in a Waistcoat', 'A bird that cannot fly, brays like a donkey and dresses for dinner. The mate asks you not to put that he saw it.'] },
  riverhorse: { ...F('nature', [1, 3], '"Mvubu", says the fisherman, and lifts his paddle out of the water, very slowly, and holds it still until the ears have gone.', ['Rocks with Ears', 'Some brown rocks in the river. You did not have them on the chart. Now you do not have them in the river.'], ['A Great River Beast', 'It has the mouth of a trunk, the legs of a stool and the skin of a boot, and it eats grass. Is it a horse, as the Greeks say, or a pig, as the cook says?']) },
  greyparrot: { ...F('nature', [1, 3], '"They have a town of their own in that forest", says the woman who sells figs. "And they talk about us."', ['A Grey Bird', 'A flock of pigeons, whistling. They whistle rather well.'], ['A Talking Bird', 'It said "good morning, Captain", in the bosun\'s voice, and then it laughed in its own. It has a red tail. Does it know what it is saying?']) },
  surfelephant: { ...F('nature', [1, 4], '"They come for the salt", says the hunter, "and for the fruit. And some of them, I think, come for the waves."', ['Something Large on the Beach', 'Something grey is standing in the surf. A wreck, probably. It has just turned round.'], ['An Elephant in the Sea', 'An elephant, but too small, and its ears are round, and its tusks go straight down. The one that the Duke had was not like that. Is this another kind?']) },
  rightwhale: { ...F('nature', [2, 4], '"She sleeps with her head down and her sail up", says the fisherman. "When the wind is right she wakes up somewhere else."', ['A Whale', 'A whale, near the rocks, on its head. Somebody should tell it.'], ['A Whale with a Hedge on Its Face', 'It has no fin on the back, two holes to blow through, and white lumps on the head, and no two have the lumps in the same places. Why does it come in so close? There is hardly room.']) },
  whiteshark: { ...F('nature', [2, 5], '"He looks at you first", says the diver. "That is the bad part. He has a face as if he were trying to remember your name."', ['A Splash', 'There was a seal. There was a splash. There was not a seal.'], ['A Very Large Shark', 'It is grey on top and white below, with a line as if it had been dipped, and teeth like the carpenter\'s saw. It came straight up out of the water. How deep must one begin, to do that?']) },
  quagga: { ...F('nature', [1, 4], '"Kwa-ha-ha", says the boy, and the hill says it back. "That is not me doing it", he says. "They were first."', ['Brown Ponies', 'A herd of ponies on the hill. They seem to have put their heads into something.'], ['A Half-striped Horse', 'Stripes on the head, stripes on the neck, and then fewer, and then none. It is not a zebra and it is not a horse. Did somebody begin it and stop, or is it still being finished?']) },
  ...RELIC_NAMES,
};

const STARS = {
  arguin: [1], fogo: [1], skeletons: [1], dunesea: [1], tablemountain: [1], jackass: [1],
  stonecircles: [2], lionmountain: [2], cameroon: [2], needletome: [2], moonvalley: [2], crosscape: [2], sainthelena: [2], goodhope: [2], yellala: [2], riverhorse: [2], greyparrot: [2], surfelephant: [2], quagga: [2],
  agulhas: [3, { found: ['goodhope'] }], rightwhale: [3, { found: ['jackass'] }], whiteshark: [3, { found: ['crosscape'] }],
  oldwalls: [3], twoclouds: [3], twoleaves: [3], goldwreck: [4], hairypeople: [4], stormgiant: [4], firstmark: [5],
};
const LEADS = {
  arguin: ['stonecircles', 'The birds all leave to the south, in long lines. "They follow the coast as far as the river of the red stones", says the pilot. "Then they turn left. I do not know who told them."'],
  stonecircles: ['lionmountain', 'An old man puts a pebble on a pillar, and points down the coast with his chin. Beyond the river, he says, the mountains growl. He thinks that they are hungry.'],
  lionmountain: ['cameroon', '"If you like mountains that make a noise", says the pilot, "there is one in the corner of the Gulf that does it with fire."'],
  cameroon: ['needletome', 'From the slope of the mountain one can see islands, going out to sea in a straight line, one behind the other. The third of them has something sticking out of it.'],
  yellala: ['crosscape', 'The same captain, a year later, sailed on to the south, with a stone cross in the hold. He did set it up. After that nobody writes about him any more.'],
  crosscape: ['dunesea', 'The seals do not go inland. You climb the only hill, to see why, and see it: red sand, all the way, and it is coming nearer.'],
  dunesea: ['tablemountain', '"South of the sand there is grass again", says the pilot, "and water, and a mountain that you could eat off."'],
  tablemountain: ['goodhope', 'From the top of the Table one sees a long arm of land running south, with the sea on both sides of it. At the end of it there is a white speck, which is a wave.'],
  goodhope: ['agulhas', 'You look at the chart, and you look at the sun. "It is very fine", says the mate, "but it is not the end, is it? There is more over there." He points to the south-east.'],
};
const SETS = [
  { id: 'padroes', name: 'The Captain Who Went Too Far', sights: ['yellala', 'crosscape', 'goodhope'], perk: 'You know what it costs to be the first: the library pays 8% more.', fx: { reward: 0.08 } },
  { id: 'firetops', name: 'Three Chimneys of the Ocean', sights: ['fogo', 'cameroon', 'needletome'], perk: 'You can smell weather an hour before it comes: the ship turns 5% faster.', fx: { turn: 0.05 } },
  { id: 'sandcoast', name: 'The Red Edge', sights: ['skeletons', 'dunesea', 'moonvalley'], perk: 'You have learned to be careful with water: enemy shot does 5% less damage, for the same reason.', fx: { armour: 0.05 } },
];
const TOLD = {
  arguin: 'I saw a beach fly away, and it came back in the evening', fogo: 'There is an island that never puts its candle out, and they grow wine on the candle', skeletons: 'I was wrecked there twice. The first time I was a whale', dunesea: 'I have seen the desert go for a swim', tablemountain: 'There is a mountain where dinner is always laid, and never served',
  stonecircles: 'Up the river stand some red gentlemen in a ring. I put a stone on one of them, and my tooth stopped aching', lionmountain: 'They have a lion there as big as a parish. Nobody has seen more of him than the noise', cameroon: 'There is a mountain in the corner of the sea with its head in the snow and its feet in my soup', needletome: 'It is the finger of God, and He is making a point', moonvalley: 'I have walked on the moon. It is south of Loanda, and it crumbles',
  crosscape: 'He carried a stone for a thousand leagues, to say that he had been there. My brother does it with a knife, on tables', sainthelena: 'I know a garden where the gardener is the ocean. No, I will not say where', goodhope: 'After that corner everything is on the other side', yellala: 'They went up the river until it stood on its hind legs', agulhas: 'I have been to the only honest place in the world. It is flat, and it rains',
};
const IDLE = ['"The land wind smells of smoke in the morning, and of flowers at night", says the pilot. "If it smells of nothing, look out: that is the desert."', '"White men die here in the rains", says an old hand. "It is not the air. It is the hats."', 'Two fishermen argue about whose turn it is to be polite to the crocodile.', '"From here on", says a man who has been to India twice, "every day is a Tuesday, until you see the Cape."', '"They used to say that the sea boiled here", says the pilot, and spits in it. It does not even hiss.'];

const LANDINGS = [
  { id: 'coldwater', name: 'The White Cape', lon: -17.02, lat: 20.95, radius: 36, flavour: 'A cliff of white stone, and behind it the largest desert in the world, which begins without any fuss at all. An old bull seal is asleep in a cave. He has seen caravels.' },
  { id: 'gambiabank', name: 'The Bank of the Gambia', lon: -15.85, lat: 13.38, radius: 34, flavour: 'Mangroves with oysters growing on them. You can pick your supper from the branches, as Drake did. In the trees sit red monkeys, who have an opinion about people who eat fruit with shells on.' },
  { id: 'palmcape', name: 'The Cape of Palms', lon: -7.72, lat: 4.36, radius: 36, flavour: 'Here the coast turns to the left, and so does everybody. The Kru fishermen come out through the surf in canoes no wider than a chair, laughing, and climb aboard without having been asked, and find fault with your knots.' },
  { id: 'lopez', name: 'Cape Lopez', lon: 8.72, lat: -0.62, radius: 36, flavour: 'A tongue of white sand with forest behind it, and good water. There are the tracks of buffalo on the beach, and of leopard, and of a very small child with a bucket.' },
  { id: 'whalebay', name: 'The Bay of Whales', lon: 14.42, lat: -22.93, radius: 36, flavour: 'Pink birds stand in a grey lagoon, and nobody has told them that this is a desert. There is no water. There is a man with a goat, who digs a hole in the sand with one hand, and drinks.' },
  { id: 'stillcliff', name: 'The Bay of Still Water', lon: 21.32, lat: -34.42, radius: 36, flavour: 'Low cliffs, thorn bushes and white sand. The tide has left pools with walls of stones round them, so that the fish cannot go home with it. The walls are very old. The fish are fresh.' },
];
const FISHING = [
  { id: 'arguinfish', name: 'The Mullet Banks of Arguin', lon: -17.35, lat: 19.9, radius: 80, good: 'stockfish', rate: 1.6 },
  { id: 'loangofish', name: 'The Loango Grounds', lon: 10.6, lat: -4.6, radius: 80, good: 'stockfish', rate: 1.3 },
  { id: 'snoek', name: 'The Cold Water Off the Table', lon: 17.7, lat: -33.1, radius: 80, good: 'herring', rate: 1.7 },
];
const GOODS = {
  maleguetta: { name: 'Grains of paradise', cat: 'luxury', base: 120, depth: 34, from: ['grain'], icon: 'sack' },
  gumarabic: { name: 'Gum arabic', cat: 'stuffs', base: 66, depth: 44, from: ['desert', 'verde'], icon: 'jar' },
  golddust: { name: 'Gold dust', cat: 'luxury', base: 340, depth: 9, from: ['guinea'], icon: 'gem', lvl: 8 },
  tailpepper: { name: 'Benin pepper', cat: 'luxury', base: 150, depth: 26, from: ['guinea'], icon: 'sack', lvl: 4 },
  benincloth: { name: 'Benin cloth', cat: 'cloth', base: 84, depth: 40, from: ['guinea'], icon: 'cloth' },
  raffia: { name: 'Kongo velvet', cat: 'cloth', base: 135, depth: 24, from: ['kongo'], icon: 'cloth', lvl: 3 },
  oxhide: { name: 'Long-horn hides', cat: 'stuffs', base: 34, depth: 60, from: ['storms', 'desert'], icon: 'hide' },
  palmoil: { name: 'Palm oil', cat: 'provisions', base: 40, depth: 60, from: ['guinea', 'kongo', 'grain'], icon: 'jar' },
};
const WANTS = { linen: ['verde', 'guinea', 'kongo', 'grain'], copper: ['guinea', 'grain', 'kongo', 'storms'], knives: ['grain', 'verde', 'kongo'], pewter: ['grain', 'guinea', 'verde'], broadcloth: ['verde', 'guinea', 'desert'], wine: ['verde', 'guinea', 'oceansea'], salt: ['guinea', 'kongo', 'grain'], tin: ['guinea'] };

const SEEKS = [
  { id: 'needleletter', find: 'agulhas', field: 'globe', title: 'An Honest Compass', giver: 'A maker of instruments in Limehouse', needs: { found: ['goodhope'], study: { globe: 3 } }, reward: { gold: 260, fame: 20, xp: ['adventure', 110] },
    text: '"I make compasses, Captain, and every one of them is wrong. It is not my fault. The needle never points quite where it should, and nowhere by the same amount. I am told that there is one place in the world where it does. I should like to know that I once made a good one."',
    hints: ['The Portuguese called the place after the thing itself.', 'It is a cape, and it is not the famous one.', 'Sail from the Cape of Good Hope to the south-east, along the coast, to the southernmost point of Africa.'] },
  { id: 'cloudletter', find: 'twoclouds', field: 'globe', title: 'Two Clouds That Do Not Rain', giver: 'A shipmate of Drake\'s, retired', needs: { found: ['skeletons'], study: { globe: 3 } }, reward: { gold: 280, fame: 20, xp: ['adventure', 120] },
    text: '"There were two clouds, Captain, in the south. Every night, in the same place, by the same stars. When it blew they did not move. I have told that story for eight years and nobody has believed me. I should like somebody to go and look, before I begin to doubt it myself."',
    hints: ['One must be far enough to the south, or they are under the edge of the world.', 'By day there is nothing. By a bright sky with cloud in it there is nothing, either.', 'Lie off the Coast of Bones, well out from the land, on a clear night.'] },
  { id: 'coinletter', find: 'goldwreck', field: 'relics', title: 'The Ship That Took the King\'s Money', giver: 'A clerk of the House of Fugger', needs: { found: ['crosscape'], study: { relics: 4 } }, reward: { gold: 560, fame: 34, xp: ['adventure', 190] },
    text: '"In the year 1533 my grandfather sent sixteen tons of copper to India, by a Portuguese ship called the Good Jesus. She was seen off the Cape in a storm. The entry has been open for fifty-six years. I do not expect the copper, Captain. I should only like to close the book."',
    hints: ['She never came round the Cape. So she lies on this side of it.', 'Look for a place where the desert meets a river, and the fog hides both.', 'It is a beach a little to the north of the Orange River, about twenty-eight and a half degrees south. Go in the calm months.'] },
  SEEK,
];

const GIFTS = {
  pilotcord: { name: 'A pilot\'s knotted cord', icon: 'rope', fx: { turn: 0.04 }, text: 'One knot for each cape from Ribeira Grande to the Line. Old Nha Bibinha tied it. She has never left the island, and has never been wrong.' },
  goldweight: { name: 'A brass weight like a bird', icon: 'gem', dice: { wits: 1 }, text: 'It looks over its own shoulder. "Go back and fetch it", it means: whatever you have forgotten. You keep it on the chart table.' },
  bronzeleopard: { name: 'A small bronze leopard', icon: 'moonstar', dice: { nerve: 1 }, text: 'Cast in Igun Street in Benin, in one pour, out of a kettle that you had brought them. The ship\'s cat avoids it.' },
  kongocap: { name: 'A cap of Kongo velvet', icon: 'cloth', dice: { tongue: 1 }, text: 'No seam and no beginning. You may keep it on in front of a king. People speak to you more slowly when you wear it.' },
  buchu: { name: 'A tortoise-shell of herbs', icon: 'leaf', fx: { morale: 0.05 }, dice: { eyes: 1 }, text: 'Buchu, from the mountain. One rubs it in. The whole ship smells of it, and nobody has been ill since, or nobody has said so.' },
};
const ASHORE = {
  forage: { win: 'Palm nuts, a hatful of eggs, and a fruit that tastes like sour milk and good news. The pilot says that it is from the upside-down tree.', lose: 'You bring back a fine large gourd. There is somebody living in it, and he is not pleased.' },
  dig: { none: ['You dig down to the wet sand, and a crab looks up at you out of his bedroom.', 'You find a very old hearth, and beside it a very great number of very old mussel shells. Somebody had a good evening.'], find: ['Glass beads from Venice, blue ones, hundreds of them, in a rotten bag. A trader dropped it, or hid it, and did not come back. {g} crowns.', 'A sailor\'s chest under a cairn, and in it a silver spoon and a letter to a Maria. You keep the spoon. The letter you post. {g} crowns.'] },
  locals: { hint: 'Three canoes behind a sandbank, and someone waves', goods: ['maleguetta', 'gumarabic', 'palmoil', 'benincloth'], title: 'A market behind the sandbank', text: 'Four women and an umbrella. The King of Portugal says that nobody may trade here without his paper. The women say that they have never met him. They have {good}: {n} at {price} crowns each.',
    deal: 'They count it twice, and then give you one more, so that you will have to come back. {n} of {good}.', caught: 'A Portuguese guard boat comes round the sandbank, and finds four women, an umbrella, and you.', fee: 'The officer writes you a fine. The women sell him a melon, at a price which makes you feel better.' },
};
const SPEECH = {
  edo: { name: 'Edo', land: { west: 2, east: 8.6, south: 4, north: 7 }, text: 'Benin, and the rivers of the Gulf. The same word at three heights is three words.', first: 'Edo. It goes up and down like a small tune. You have just wished somebody a happy yam.' },
  kikongo: { name: 'Kikongo', land: { west: 8.6, east: 14.5, south: -14, north: -0.5 }, text: 'The Kingdom of Kongo and the coast on both sides of it.', first: 'Kikongo. There is a greeting, and a greeting for the greeting, and you are still in the first half.' },
  khoe: { name: 'Khoekhoe', land: { west: 13, east: 21.9, south: -36, north: -19 }, text: 'The Cape. It has four clicks in it, and you have none.', first: 'Khoekhoe. In the middle of a word somebody has cracked a nut. You try it, and bite your tongue.' },
};
const SHEET = { roses: [[-13, 0.5], [3.5, -24.5], [-22.6, 8.6]], lands: [['BARBARY', -11.6, 21.6], ['JALOFA', -13.4, 15.6], ['MALAGUETA', -8.2, 6.9], ['MINA', -1.4, 7.6], ['BENIN', 6.8, 7.8], ['BIAFRA', 12.2, 3.4], ['CONGO', 15.4, -6.0], ['ANGOLA', 15.6, -10.6], ['THE SAND SEA', 16.4, -23.4], ['KHOEKHOE', 20.0, -32.2]] };

/** The ways to look at a find of this coast. See LOOKS in ../names.js. */
const LOOKS = { africa: { icon: 'globe', ask: 'How do you look at it?', look: { label: 'Go round it once, slowly', hint: 'Nobody at home will believe the front alone', skill: 'eyes', past: 'scholar', mate: 'pip' }, folk: { label: 'Ask the people whose country it is', hint: 'They have had a name for it all along', skill: 'tongue', past: 'merchant', mate: 'griet' } } };

export const AFRICA = {
  chart: 'africa', goal: ['Africa', 'Sail down the coast, and put in at a harbour for stores and stories'], regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: SIGHTS, relics: RELICS, wildlife: WILDLIFE, landings: LANDINGS, fishing: FISHING,
  names: { ...NAMES, ...TALE.names }, stars: STARS, leads: LEADS, sets: SETS, told: TOLD, idle: IDLE, goods: GOODS, trade: { wants: WANTS }, ashore: ASHORE, speech: SPEECH, seeks: SEEKS, gifts: GIFTS, looks: LOOKS, pages: PAGES, tales: { ochrecave: TALE }, sites: { ochrecave: SITE }, rowen: ROWEN,
  categories: { africa: { name: 'The Long Coast', icon: 'globe', far: true, side: 'africa', text: 'From the desert to the last cape, out past the Pillars and to the left. Barnaby wrote: "Everybody sails past it on the way to somewhere else. I should like to be the one who was going there."' } },
};
