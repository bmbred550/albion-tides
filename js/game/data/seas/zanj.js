/**
 * East Africa and Arabia, from the Cape of Needles to Hormuz, with Madagascar: its waters, finds, wild things, letters and landings. It lies in the same world as
 * ./africa.js, so a ship simply sails round the Cape into it. The form of a pack is explained in docs/ADDING_CONTENT.md. The linked finds are in ./zanj-finds.js, the
 * towns in ../towns, the shapes in js/world/seas/zanj.js, the way on to India in ../east.js. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
import { RELICS, NAMES as RELIC_NAMES } from './zanj-finds.js';
import { ZANJ_ROWEN as ROWEN } from './east-rowen.js';

const Z = { cat: 'zanj', far: true };
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };

const REGIONS = {
  natal: { name: 'The Christmas Coast', danger: 1, rough: 4, at: [30.6, -32.6], haunts: [[30.6, -32.6], [33.4, -27.8], [26.4, -34.8]] },
  channel2: { name: 'The Channel of Mozambique', danger: 2, rough: 3, at: [40.6, -18.4], haunts: [[40.6, -18.4], [42.4, -14.0], [37.4, -21.6]] },
  dodoseas: { name: 'The Sea of the Empty Islands', danger: 1, rough: 3, at: [54.0, -18.6], haunts: [[54.0, -18.6], [51.6, -8.0], [58.6, -22.0]] },
  zanjsea: { name: 'The Coast of the Zanj', danger: 2, rough: 2, at: [41.4, -5.4], haunts: [[41.4, -5.4], [41.4, -8.6], [43.0, -1.6]] },
  incense: { name: 'The Incense Coast', danger: 2, rough: 3, at: [51.6, 6.4], haunts: [[51.6, 6.4], [53.6, 10.6], [47.6, 12.6]] },
  redsea: { name: 'The Red Sea', danger: 3, rough: 2, at: [40.2, 16.6], haunts: [[40.2, 16.6], [38.2, 20.6], [41.6, 14.6]] },
  oman: { name: 'The Sea of Oman', danger: 2, rough: 2, at: [59.6, 24.4], haunts: [[59.6, 24.4], [60.8, 21.6], [57.4, 25.8]] },
};
const regionAt = (lon, lat) => {
  if (lon < 43.2 && lat > 12.6) return 'redsea';
  if (lat > 19) return 'oman';
  if (lat > 1.5) return 'incense';
  if (lat < -25.5 && lon < 41) return 'natal';
  if (lon > 47 || (lat < -25.5)) return 'dodoseas';
  return lat < -11 ? 'channel2' : 'zanjsea';
};
const FLAGS = { natal: ['portugal'], channel2: ['portugal', 'zanj', 'portugal'], dodoseas: ['portugal'], zanjsea: ['zanj', 'portugal', 'zanj', 'arab'], incense: ['arab', 'portugal', 'gujarat'], redsea: ['arab', 'turkey', 'arab'], oman: ['arab', 'portugal', 'gujarat', 'arab'] };
const SHIP_NAMES = { portugal: ['Nossa Senhora do Monte', 'São Cristóvão', 'A Garça', 'O Elefante Branco', 'Santa Clara a Velha', 'A Canela'],
  zanj: ['Mwana Maji', 'Pole Pole', 'The Coconut Thread', 'Nyota Njema', 'Lulu'], arab: ['Fath al-Khair', 'The Camel of the Sea', 'As-Salama', 'Al-Barakah', 'The Second Cup'] };
const FISHERS = { flag: 'zanj', names: ['The Patient One', 'Mashua', 'The Sewn Boat', 'Daughter of the Reef', 'Bahati'] };
const NAVY = { flag: 'portugal', names: ['São Tomé', 'Reis Magos', 'O Guarda de Ormuz'] };

const SIGHTS = [
  { ...Z, id: 'holewall', name: 'The Place of Thunder', kind: 'Natural wonder', lon: 29.12, lat: -32.1, radius: 85, model: 'thunderhole', rank: 3, hint: 'on the green coast beyond Algoa Bay, where the hills come down to the surf',
    short: 'A cliff stands in the sea all by itself, with a hole in the middle of it like a church door. Each wave knocks before it comes in.',
    lore: 'The Hole in the Wall is on the Wild Coast of South Africa. The Xhosa call it esiKhaleni, the place of the noise, because when the sea is high the waves clap in the arch and the whole valley hears it. They tell of a girl who fell in love with one of the people of the sea. Her father would not let them meet, and so the sea people came with a huge fish, and it knocked a hole through the cliff with its head.' },
  { ...Z, id: 'upsidetrees', name: 'The Trees That Stand on Their Heads', kind: 'Forest', lon: 44.2, lat: -20.22, radius: 85, model: 'baobabrow', rank: 3, hint: 'on the west side of the great island, where a river comes down to the beach',
    short: 'Trunks as thick as towers and as smooth as candles, and right at the top a small mess of branches. They stand in two rows, as if they were waiting for a carriage.',
    lore: 'These are Grandidier\'s baobabs, near Morondava in Madagascar, thirty metres high and many hundreds of years old. The trunk is not so much wood as a cask: it holds water for the dry months. Madagascar has six kinds of baobab that grow nowhere else, and the whole of Africa has hardly more than one. The story that God planted them upside down is told in at least four languages. The avenue was once a forest. The rest was cut down round it.' },
  { ...Z, id: 'mozfort', name: 'The Fort on the Coral', kind: 'Fortress', lon: 40.82, lat: -15.0, radius: 80, model: 'coralfort', rank: 3, hint: 'on a small island in the narrowest part of the channel',
    short: 'An island like a street that has got loose, and at the end of it a fort of white coral, as large as the rest together. Ships lie before it with patched sails, resting.',
    lore: 'The Portuguese began the fort of São Sebastião on the island of Mozambique in 1558, and took sixty years over it. Every ship for India was supposed to rest here. There is no water on the island, so the whole fort is built as a rain butt: the roofs lead into cisterns, which people still used not long ago. At its foot stands a chapel of 1522, thought to be the oldest European building south of the Line. Both the island and the country got their name from a sheikh, Musa bin Bique.' },
  // two stars
  { ...Z, id: 'gamapillar', name: 'The Pillar at Malindi', kind: 'Monument', lon: 40.14, lat: -3.27, radius: 60, model: 'coralpillar', rank: 3, hint: 'on a rock just south of the harbour of Malindi',
    short: 'A white pillar of coral stands on a rock over the sea, with a small stone cross on it. Fishermen hang their nets from it. It has got used to that.',
    lore: 'Vasco da Gama came to Malindi in April 1498, after Mozambique and Mombasa had both gone badly. The Sultan of Malindi was no friend of Mombasa, and therefore a friend of anybody who was not either. He gave da Gama oranges, sheep, and a pilot who knew the way to India. The cross is of Lisbon stone, and marks the thanks. The coral cone that holds it up came later. It is one of the oldest European monuments in Africa.' },
  { ...Z, id: 'husuni', name: 'The Palace with a Hundred Rooms', kind: 'Ruin', lon: 39.56, lat: -8.99, radius: 60, model: 'palaceruin', rank: 4, hint: 'on the cliff of the island of Kilwa, east of the town',
    short: 'Grey walls on a cliff, room behind room, without a roof. In the middle is a bath with eight corners, open to the sky. A heron is standing in it.',
    lore: 'Husuni Kubwa on Kilwa was built for Sultan al-Hasan ibn Sulaiman, not long after 1310: more than a hundred rooms, wells, a market court and an eight-sided pool. It was one of the largest stone buildings south of the Sahara for centuries. Kilwa held the gold trade of Sofala then, and struck its own coins. Ibn Battuta was here in 1331, and called it one of the finest towns in the world. In 1944 a soldier found five Kilwa coins on a beach in northern Australia. Nobody knows how they got there.' },
  { ...Z, id: 'moonfire', name: 'The Mountain on the Islands of the Moon', kind: 'Volcano', lon: 43.3, lat: -11.78, radius: 90, model: 'moonvolcano', rank: 4, hint: 'halfway between the mainland and the northern end of the great island',
    short: 'A broad black mountain lies in the sea like an upturned bowl. From the rim comes a little smoke, and the black streets that run down from it to the beach are not streets.',
    lore: 'Karthala on Grande Comore is 2,361 metres high, and its crater, three kilometres by four, is one of the largest of any living volcano. It has broken out more than twenty times since the 1800s. The Arabs called the islands Qumr, which is close to their word for the moon, and Komori comes from that. English ships on the way to India liked to stop at the next island for oranges. The people there took English names for fun: one early visitor was introduced to the Prince of Wales.' },
  { ...Z, id: 'dragontrees', name: 'The Trees That Bleed', kind: 'Forest', lon: 54.1, lat: 12.68, radius: 85, model: 'dragontrees', rank: 4, hint: 'on the lonely island off the horn of Africa',
    short: 'Umbrellas, a whole hillside of them, and the wind has turned them inside out. You scratch one with a knife. It bleeds, slowly, and dark red.',
    lore: 'The dragon\'s blood tree grows only on Socotra. Its crown is so thick because it drinks fog: the needles catch the drops and lead them down to the roots. The red resin was sold in Rome as a medicine, a dye and a varnish, and is still sold today. More than a third of all the plants on the island exist nowhere else. The story is that a dragon and an elephant fought here to the death. It does not say about what.' },
  { ...Z, id: 'spicecape', name: 'The Cape of Spices', kind: 'Cape', lon: 51.27, lat: 11.87, radius: 90, model: 'elephantcape', rank: 4, hint: 'at the very point of the horn of Africa',
    short: 'The land comes to an end with its head down, like an elephant drinking. The wind changes here within a ship\'s length. It smells of church.',
    lore: 'Cape Guardafui in Somalia is the tip of the Horn of Africa. A Greek merchant\'s guide of the first century calls it the Cape of Spices, and warns of it: when the deep water changes its colour, run for shelter. The hills behind it are where frankincense and myrrh grow, and the smell in every church in Europe began here. The Egyptians sent ships for it three and a half thousand years ago, to a country they called Punt. That was probably somewhere near. They brought the trees home as well, in baskets.' },
  { ...Z, id: 'tearsgate', name: 'The Gate of Tears', kind: 'Strait', lon: 43.42, lat: 12.62, radius: 80, model: 'tearsgate', rank: 4, hint: 'where the Red Sea comes out between two countries',
    short: 'Africa on one side, Arabia on the other, and between them a door with an island in it. The current goes in at the top and out at the bottom.',
    lore: 'Bab-el-Mandeb means the Gate of Tears, or of Grief. One story says that it is for the ships that sank there, and another that it is for those who drowned when an earthquake tore Arabia away from Africa. That did happen, but over some thirty million years, and nobody had to swim. When the sea stood lower the strait was much narrower. Many think that our own ancestors crossed here, some sixty thousand years ago, and that everybody who is not in Africa comes from them. It would be the oldest crossing of all.' },
  { ...Z, id: 'saltisland', name: 'The Jewel in the Ring', kind: 'Island city', lon: 56.5, lat: 27.02, radius: 80, model: 'saltcity', rank: 4, hint: 'at the mouth of the Gulf, where it is hottest',
    short: 'An island of red earth and white salt, without a tree, a stream or a blade of grass. On it stands a rich town with three thousand cats and a wine that nobody mentions.',
    lore: '"If the world were a golden ring, Hormuz would be the jewel in it", went the saying. The island is a hill of salt that has been pushed up through the floor of the sea. Nothing grows there, and there is hardly any water. Everything came by boat, melons and firewood too, and everybody came by boat as well: from China, Venice, Kilwa and Muscovy. The Portuguese built a red fort on it in 1507. The English helped the Persians to take it in 1622, and the town was gone within a few years. The red earth is still sold, for paint, and for sauce.' },
  // three stars
  { ...Z, id: 'sewnship', name: 'The Ship That Is Sewn', kind: 'Craft', lon: 41.02, lat: -2.32, radius: 75, model: 'sewnship', rank: 4, hint: 'among the mangrove islands north of Malindi',
    short: 'She has no nail in her. Her planks are sewn together with coconut cord, her sail is a mat, and her bow is the neck of a camel. She bends a little when a wave comes.',
    lore: 'The mtepe was built in the Lamu islands. Holes were drilled along the edge of every plank, and it was sewn to the next one with cord of coconut. A nailed ship breaks on a reef, but a sewn one gives. The Greek guide of the first century already speaks of the sewn boats of this coast. The bow is said to remember the Prophet\'s camel, and she wore an amulet round her neck. The last one was launched in the 1930s. In Europe it was long believed that the reason was magnetic rocks, which pull out the nails.' },
];

const WILDLIFE = [
  { id: 'landtortoise', rumour: '"There is an island where the stones get up in the morning", says a man from the Comoros, "and go to breakfast."', name: 'Giant Tortoise', model: 'landtortoise', shy: 5, sign: 'The round grey rocks on the beach are not where they were.', kind: 'Beast', pay: 90, peak: M(10, 4), hours: [6, 19],
    haunts: [{ lon: 46.3, lat: -9.5, months: M(0, 11) }], where: 'on the empty ring of coral north of the great island', when: 'All the year, best from November to May',
    short: 'As large as a table, as old as the Pope, and not in any hurry about either. It eats your hat, thinks about it, and gives back the buckle.',
    lore: 'A hundred thousand giant tortoises live on Aldabra, which is more than there are people on most islands. It has no fresh water, no harbour and a great many thorns, and that is what saved them: on every other island of this ocean ships took them on board as fresh meat. They weigh up to a quarter of a ton. One called Jonathan, from the next islands, has been living on Saint Helena since 1882, and was fully grown when he arrived.' },
  { id: 'dugong', rumour: '"She has a face like my aunt", says the fisherman, "and she holds the child in her arm. We do not hunt her. Well, not on Fridays."', name: 'Dugong', model: 'dugong', shy: 10, sign: 'Down in the sea grass somebody has mown a path, quite straight, and one yard wide.', kind: 'Sea beast', pay: 140, peak: M(5, 9), hours: [6, 18],
    haunts: [{ lon: 35.42, lat: -21.4, months: M(0, 11) }], where: 'in the shallow bay south of Sofala', when: 'All the year, best in the cool months',
    short: 'A grey, round, mournful person with whiskers comes up to breathe, sighs, and goes down again to mow the lawn. The bosun takes off his cap to her.',
    lore: 'The dugong eats nothing but sea grass, about forty kilos in a day, and leaves long furrows behind it. It is related to the elephant, not to the seal. Sailors who had been away for too long are said to have taken it for a mermaid, and its scientific order is still called after the sirens. The largest herd left on this side of the ocean, some two or three hundred, lives round the Bazaruto islands of Mozambique.' },
  { id: 'dodo', rumour: '"On the island of the swans", says the Portuguese pilot, "there is a bird that walks up to you and asks what you have got to eat. I have never told anybody where it is."', name: 'Dodo', model: 'dodo', shy: 4, sign: 'Somebody is coming through the bushes to look at you. It has very large feet.', kind: 'Bird', pay: 280, peak: M(8, 2), hours: [6, 18],
    haunts: [{ lon: 57.4, lat: -20.52, months: M(0, 11) }], where: 'on the large empty island far to the east of the great one', when: 'All the year, by day',
    short: 'Grey, stout, with a hook for a beak and a few feathers behind, like an afterthought. It comes up to you, looks at your buttons, and is not afraid.',
    lore: 'The dodo was a pigeon, a metre high, that had lost the use of its wings on an island where nobody hunted. Arab and Portuguese sailors knew Mauritius, but the first people to write about the bird were the Dutch, in 1598. The last sighting that everybody believes was in 1662. It was not so much the sailors who ate it as their rats, pigs and monkeys, who ate the eggs. Of the whole bird one head and one foot are left, in Oxford. Here it is 1589, and it is standing in front of you.' },
  { id: 'oldfourlegs', rumour: '"Gombessa", says the old man on the Islands of the Moon. "It tastes of nothing, and it stays alive for hours, and looks at you. I throw it back. It is older than I am."', name: 'Coelacanth', model: 'oldfourlegs', shy: 15, sign: 'The line went down a hundred fathoms, and now something is walking away with it. Walking.', kind: 'Fish', pay: 380, peak: M(9, 2), hours: [20, 4],
    haunts: [{ lon: 43.12, lat: -11.62, months: M(0, 11) }], where: 'under the black cliffs of the Islands of the Moon, very deep', when: 'At night, all the year',
    short: 'Blue, with white spots, as long as a man. Its fins are on stalks, and it moves them in turn, as one walks. Its green eyes have seen it all before.',
    lore: 'The coelacanth was well known, from stones: it was thought to have died out with the dinosaurs, sixty-six million years ago. Then, on 22 December 1938, a young woman called Marjorie Courtenay-Latimer found one in a heap of fish on a quay in South Africa. It took fourteen years, and a reward, to find the second. That was in the Comoros, and there the fishermen had known it all along. They called it gombessa, and thought little of it, because it cannot be eaten.' },
];

const S1 = (field, kind) => ({ field, at: [0, 0], seen: [null, ''], kind: [null, kind] });
const F = (field, at, say, seen, kind) => ({ field, at, folk: { less: 1, say }, seen, kind });
const NAMES = {
  holewall: S1('globe', 'A cliff with a door in it. The sea uses it all day, and has never once wiped its feet.'),
  upsidetrees: S1('nature', 'Trees with their roots in the air. The carpenter walks round one, and says that he would not know where to begin.'),
  mozfort: S1('relics', 'A Portuguese fort, and a very large one. You sail past it at the pace of somebody who has just remembered something at home.'),
  gamapillar: F('relics', [1, 3], '"That was the one with the beard", says the fisherman. "He was very worried, my great-grandfather said. We gave him some oranges."',
    [null, 'A pillar for drying nets on. Somebody has put a cross on it, probably so that it can be found in the dark.'], [null, 'The cross is not made of the stone of this country. It has come a long way, in a ship, and somebody wanted to say thank you with it. What for?']),
  husuni: F('relics', [1, 4], '"The great house", says the boy. "There were lamps in all the little holes. My grandmother says so, and she has it from hers."',
    [null, 'Broken walls, bats and a pond with corners. A monastery, you suppose, whose monks got bored.'], [null, 'You count the rooms, and stop at a hundred. There is a court for buying and selling, and a bath, and a niche for a lamp in each wall. This was a king, and not a small one. What was he rich with?']),
  moonfire: F('globe', [1, 4], '"She is cooking", says the woman with the yellow paste on her face. "Now and then it boils over. Then we move the village a little to the left."',
    [null, 'A mountain in a cloud. The black sand is hot, and somebody has lost a shoe in it.'], [null, 'The whole island is one mountain, and the mountain is hollow. The black streams have set in the middle of running. How long ago? This one is still warm.']),
  dragontrees: F('nature', [1, 4], '"Two brothers fought here", says the man from the cave. "Or a dragon and an elephant. It depends on how long you are staying."',
    [null, 'Umbrellas. Someone must have forgotten them. There are about four thousand.'], [null, 'It is a tree, and its blood is a gum. The needles all point to the sky, and they are wet, although it has not rained for months. What is it drinking?']),
  spicecape: F('globe', [1, 4], '"Behind that hill there grows what your priests burn", says the pilot. "We tell people that snakes with wings are guarding it. It is better for the price."',
    [null, 'A cape like an elephant. You have been at sea for a long time, and yesterday there was one like a cheese.'], [null, 'This is where the coast turns, and the wind and the water with it. All the ships must pass here, and always have done. There is a smell of incense. Who has been coming here for it, and since when?']),
  tearsgate: F('globe', [1, 4], '"You go in with your sail full, and you wait for half a year to come out", says the pilot. "The tears are for the half year."',
    [null, 'A strait, with an island in the middle. You take the wide side. It turns out to be the wrong one.'], [null, 'The two shores fit together, like a plate that has been broken: here a cape, there a bay. Have they once been one? And how did the first people get across?']),
  saltisland: F('folk', [1, 4], '"We have no water, no wood and no grass", says the merchant, "and therefore we have never had a farmer here, telling us that something cannot be done."',
    [null, 'A hot red island with a town on it. They must have a well somewhere. They have not.'], [null, 'There is nothing here that one could want, and it is the richest market that you have ever seen. All of it has come in ships, even the lettuce. So what is it that they are really selling?']),
  sewnship: F('folk', [2, 5], '"With iron she would be strong", says the boatbuilder. "Strong things break." He sews on. He has a needle as long as your hand.',
    [null, 'An old boat, tied together with string. It must be a poor country. You offer them some nails, and they look at you with pity.'], [null, 'Every plank has been sewn to the next one, with two rows of holes, and wedges, and it is dry inside. When a wave comes she gives way. Why does she have the neck of a camel?']),
  landtortoise: { field: 'nature', at: [0, 0], seen: ['A Walking Stone', ''], kind: ['A Walking Stone', 'A tortoise that one could sit on. Four people did. It did not notice until the third.'] },
  dugong: { ...F('nature', [1, 4], '"Nguva", says the fisherman. "She was a woman once, who went into the sea to wash, and did not see why she should come out again."', ['A Lady in the Water', 'Somebody was bathing there, a stout person, with a moustache. You turned your back, as is proper.'], ['A Sea Cow', 'It has no back legs, and it suckles its young, and eats grass. It is like the ones in the Caribbean, but it has the tail of a whale. Are they cousins?']) },
  dodo: { ...F('nature', [2, 5], '"I have shown it to nobody", says the pilot, "because I know people."', ['A Fat Goose', 'A goose, very fat, and badly dressed. The cook has already sharpened his knife. The goose came nearer to have a look at it.'], ['A Bird That Is Not Afraid', 'It has wings as small as gloves, and it does not run away. It has the beak of a vulture and the feet of a hen, and the look of a dove. Why does it not fly? And why does it not need to?']) },
  oldfourlegs: { ...F('nature', [3, 6], '"It is the grandfather of the fishes", says the old man. "One lets one\'s grandfather go."', ['An Oily Fish', 'A big blue fish, which tastes of lamp oil. You threw it back. It took its time about leaving.'], ['A Fish with Legs', 'The fins sit on stalks, with bones in them, like small arms, and it moves them crosswise, as a horse does. No fish does that. There is one like it in a piece of slate at home, and that is a stone. What is it doing here?']) },
  ...RELIC_NAMES,
};
const STARS = {
  holewall: [1], upsidetrees: [1], mozfort: [1], landtortoise: [1],
  gamapillar: [2], husuni: [2], moonfire: [2], dragontrees: [2], spicecape: [2], tearsgate: [2], saltisland: [2], dugong: [2],
  sewnship: [3, { found: ['gamapillar'] }], dodo: [3, { found: ['landtortoise'] }], oldfourlegs: [4, { found: ['moonfire', 'dugong'], study: { folk: 3 } }],
  silenttown: [3], starstring: [3], rocegg: [4],
};
const LEADS = {
  holewall: ['mozfort', '"All the ships that have come round the Cape are looking for the same thing", says the pilot: "a bed. It is on an island, further up the channel, and there is a large white fort lying on it."'],
  mozfort: ['upsidetrees', '"Over there is a land as large as Spain", says a soldier on the quay, and points to the east. "The trees grow with their feet in the air. I have not been. I have been told not to tell anybody."'],
  upsidetrees: ['moonfire', 'At night, from the top of the dunes, there is a small red light in the north, over the sea. It is too low for a star. "Those are the Islands of the Moon", says the woman with the water jar.'],
  gamapillar: ['husuni', '"You have come for the Portuguese\'s little stone?" says the fisherman. "Go to Kilwa. There stood a house with a hundred rooms, before he was born."'],
  husuni: ['gamapillar', '"One of the Portuguese stuck a stone cross into the coast, further north, because somebody had been nice to him", says the boy. "It must have been the first time."'],
  moonfire: ['dragontrees', 'A merchant is selling red resin for a sore throat. It comes from an island off the horn of Africa, he says, and it is blood. He does not say whose until you have paid.'],
  dragontrees: ['spicecape', 'From the hill one sees the mainland on a clear morning: a brown elephant with its trunk in the water. "The incense comes from there", says the man from the cave.'],
  spicecape: ['tearsgate', '"Half of it goes to India", says the man with the sacks, "and the other half goes in through the Gate of Tears, to your churches. We have never understood what you do with it all."'],
  tearsgate: ['saltisland', '"The Turks sit behind this door", says the pilot. "But there is another one like it, at the other end of Arabia, and that one is paved with gold. It has got no water, though."'],
};
const SETS = [
  { id: 'gates', name: 'The Three Doors of the East', sights: ['spicecape', 'tearsgate', 'saltisland'], perk: 'You know what a door is worth to those who sit in it: the library pays 8% more.', fx: { reward: 0.08 } },
  { id: 'coralcoast', name: 'Houses of Coral', sights: ['mozfort', 'gamapillar', 'husuni'], perk: 'You have learned to see a reef by its colour: the ship turns 5% faster.', fx: { turn: 0.05 } },
];
const TOLD = {
  holewall: 'There is a door in the sea down there, and nobody has the key, so they knock', upsidetrees: 'I have seen a wood that was put in the wrong way up. It was doing very well', mozfort: 'I lay ill on that island for a winter. It is all fort, with a little bed round it',
  gamapillar: 'He got a pilot from us, and we got a stone from him. We are still waiting for the pilot', husuni: 'There is a palace on that cliff, with a hundred rooms, and a heron lives in every one of them', moonfire: 'I come from the moon. It is two days from here, and it smokes', dragontrees: 'I cut a tree, and it bled on my shoes', spicecape: 'All the churches in the world smell of one hill. I have slept on it',
  tearsgate: 'I have wept there twice: once going in, and once because I could not get out', saltisland: 'I know a town where the water comes by ship and the wine comes at night', sewnship: 'My uncle sails in a basket. He has been to India in it',
};
const IDLE = ['"The wind has a house in India and a house in Africa", says an old man, "and it spends half of the year in each. It travels light."', '"Pole pole", says everybody, when somebody runs. Slowly, slowly. Nobody runs twice.', 'Two captains are arguing about a star. They have been doing it for eleven years, and always at this table.', '"If you want to go left, you say kushoto, and for right you say kulia", explains a boy to the ship\'s cook. "And if the pilot shouts tua tanga, you let go of everything."', '"In Arabic it is yamin for right, and yasar for left", says the coffee seller. "If somebody shouts nazzil, then take the sail in first, and ask him afterwards."'];

const LANDINGS = [
  { id: 'algoabay', name: 'The Bay of the Last Cross', lon: 25.85, lat: -33.98, radius: 36, flavour: 'Dunes, a stream as brown as beer, and on the hill the stump of a cross. Dias put it up, and had to turn round here. Herdsmen look on from a distance, and let you drink first.' },
  { id: 'natalbay', name: 'The Christmas Shore', lon: 31.18, lat: -29.75, radius: 36, flavour: 'Da Gama sailed past here on Christmas Day, and that is what he called it. Green hills, wild bananas, and a boy with forty cows who can whistle each of them by name.' },
  { id: 'augustine', name: 'The Bay of Saint Augustine', lon: 43.62, lat: -23.55, radius: 36, flavour: 'A river out of a red gorge on the great island. The people wear silver, and want nothing else: not iron, not glass, not you. For one silver spoon you get an ox with a hump.' },
  { id: 'pembashore', name: 'The Clove-green Island', lon: 39.62, lat: -5.25, radius: 36, flavour: 'Al-Khadra, the green one. Mangoes fall on your head. Somebody brings you a stool, a coconut and a baby to hold, and only then asks what you want.' },
  { id: 'dhofar', name: 'The Frankincense Shore', lon: 54.1, lat: 16.94, radius: 36, flavour: 'The rest of Arabia is a biscuit, but here it is green for three months of the year, because the monsoon rubs its shoulder on the hills. Camels stand in the fog, and look as if they were on the wrong page.' },
];
const FISHING = [
  { id: 'sofalashrimp', name: 'The Brown Banks of Sofala', lon: 35.7, lat: -19.8, radius: 80, good: 'stockfish', rate: 1.5 },
  { id: 'lamufish', name: 'The Reefs of Lamu', lon: 41.7, lat: -2.7, radius: 80, good: 'stockfish', rate: 1.3 },
  { id: 'omanfish', name: 'The Sardine Water of Oman', lon: 59.8, lat: 21.6, radius: 80, good: 'herring', rate: 1.7 },
];
const GOODS = {
  copal: { name: 'Zanj copal', cat: 'stuffs', base: 72, depth: 42, from: ['zanjsea', 'channel2'], icon: 'jar' },
  ambergris: { name: 'Ambergris', cat: 'luxury', base: 380, depth: 7, from: ['zanjsea', 'dodoseas'], icon: 'shell', lvl: 8 },
  incense: { name: 'Frankincense', cat: 'luxury', base: 160, depth: 26, from: ['incense', 'oman'], icon: 'flame', lvl: 3 },
  dates: { name: 'Dates of Oman', cat: 'provisions', base: 38, depth: 70, from: ['oman', 'redsea', 'incense'], icon: 'sack' },
  coffee: { name: 'Mocha coffee', cat: 'luxury', base: 145, depth: 26, from: ['redsea', 'oman'], icon: 'cup', lvl: 4 },
  coir: { name: 'Coconut rope', cat: 'stuffs', base: 30, depth: 70, from: ['zanjsea', 'malabarsea', 'mannarsea'], icon: 'rope' },
};
const WANTS = { calico: ['zanjsea', 'channel2', 'oman', 'incense', 'redsea'], knives: ['natal', 'channel2', 'dodoseas'], copper: ['natal', 'channel2', 'zanjsea'], tin: ['oman', 'redsea'], broadcloth: ['oman', 'redsea', 'zanjsea'], pepper: ['oman', 'redsea'], pewter: ['channel2', 'dodoseas'] };

const SEEKS = [
  { id: 'dodoletter', find: 'dodo', field: 'nature', title: 'A Bird Without Manners', giver: 'A painter of birds in Cheapside', needs: { found: ['mozfort'], study: { nature: 3 } }, reward: { gold: 420, fame: 26, xp: ['adventure', 150] },
    text: '"I paint birds, Captain, and they never keep still. A Portuguese has told me about one that does. It comes up to people, he says, and looks at them. He would not say where, and he looked ashamed of himself. Please go and see whether it is true. And, Captain: please do not tell anybody else."',
    hints: ['It cannot fly. So it lives where nobody has ever chased it.', 'The Portuguese pilots call the place the island of the swans, but it is no swan.', 'Sail to the east from the great island, on the twentieth degree south. The second high island is the one.'] },
  { id: 'stringletter', find: 'starstring', field: 'globe', title: 'A Quadrant Made of String', giver: 'Mistress Harriot, who makes instruments', needs: { found: ['dragontrees'], study: { globe: 3 } }, reward: { gold: 340, fame: 22, xp: ['adventure', 130] },
    text: '"I sell a quadrant for four pounds, Captain, in brass, and in a sea one cannot use it. I hear that the Arabs find India with a piece of wood and a piece of string, held in the teeth. I have laughed about it for a week. Now I have stopped laughing. Please bring me the string."',
    hints: ['Somebody who builds ships has one, and he does not hide it.', 'Every knot in it is a harbour.', 'Look for the shipyards at Sur, on the last corner of Arabia, on a clear evening.'] },
];
const GIFTS = {
  zanjcoin: { name: 'A copper coin of Kilwa', icon: 'coin', dice: { wits: 1 }, text: 'It rhymes, if you read both sides. The sultan on it is said to have given away his clothes to a beggar, and to have gone home rather quickly.' },
  sewingneedle: { name: 'A shipwright\'s needle', icon: 'rope', fx: { armour: 0.03 }, text: 'As long as a hand, of palm wood. "If she opens", said Fundi Omari, "do not hammer at her. Sew."' },
  goldpan: { name: 'A quill full of gold', icon: 'gem', dice: { eyes: 1 }, text: 'Gold dust from inland, in the quill of a vulture, as it is brought to Sofala. It weighs hardly anything. Everything here has been about this.' },
  coffeecup: { name: 'A cup without a handle', icon: 'cup', dice: { nerve: 1 }, text: 'From Muscat. You shake it when you have had enough. If you do not know that, you do not sleep that night, or the next.' },
  leso: { name: 'A cloth with a sentence on it', icon: 'cloth', dice: { tongue: 1 }, text: 'Bi Mwana printed it herself, with a potato. It says: "Slow is also a wind." The people who can read it make room for you.' },
};
const ASHORE = {
  forage: { win: 'Coconuts, a sack of limes, and a fish the size of a door, which somebody has given you because it was heavy.', lose: 'You shake a palm. What comes down is a man, and he was asleep.' },
  dig: { none: ['Broken plates in the sand, blue and white, hundreds of them, from China. There is not a whole one among them.', 'A crab with a cowrie on its back looks at you as one looks at a customs officer.'], find: ['A jar under a fallen wall, and in it copper coins as thin as leaves, with verses on them. {g} crowns.', 'A string of beads, red ones, from Cambay, on a very old thread. The thread is gone when you touch it. The beads are not. {g} crowns.'] },
  locals: { hint: 'A sewn boat lies on the beach, and somebody is boiling fish', goods: ['copal', 'dates', 'coir', 'incense'], title: 'Behind the reef', text: 'A family, a boat, and everything that has been lying in it since India. The King of Portugal wants them to buy a pass before they may trade. They have bought one, long ago. They use it to wrap fish. They have {good}: {n} at {price} crowns each.',
    deal: 'You drink something hot, are asked how your children are, and are then told the price again. It is lower. {n} of {good}.', caught: 'A Portuguese galley comes round the reef, with a clerk in the bow. He has already dipped his pen.', fee: 'It costs you a fine, and the family a basket of fish. The clerk looks more pleased with the fish.' },
};
const SPEECH = {
  swahili: { name: 'Swahili', flags: ['zanj'], land: { west: 33, east: 45, south: -21, north: 2 }, text: 'The whole coast of the Zanj, from Sofala to Lamu, and every pilot on it. The grammar is African, and the furniture is Arabic.', first: 'Swahili. Somebody says "karibu", and pulls you into a house. It means: come nearer. You could hardly come any nearer.' },
};
const SHEET = { roses: [[49.0, -28.6], [56.0, 5.0]], lands: [['TERRA DO NATAL', 28.6, -30.4], ['MONOMOTAPA', 32.0, -18.4], ['MOÇAMBIQUE', 38.2, -14.4], ['SÃO LOURENÇO', 46.6, -19.4], ['ZANGUEBAR', 36.8, -6.0], ['AJAN', 45.4, 4.4], ['ABASSIA', 38.6, 11.4], ['ARABIA FELIX', 48.6, 18.4], ['OMAN', 56.4, 21.8], ['PERSIA', 56.6, 27.8]] };
const LOOKS = { zanj: { icon: 'moonstar', ask: 'How do you look at it?', look: { label: 'Sit down in the shade, and look for a long time', hint: 'Slowly, as they say here', skill: 'eyes', past: 'fisher', mate: 'pip' }, folk: { label: 'Accept a cup of something, and ask', hint: 'First one asks how everybody is', skill: 'tongue', past: 'merchant', mate: 'griet' } } };

export const ZANJ = {
  chart: 'zanj', goal: ['East Africa', 'Sail up the coast, and put in at a harbour for stores, stories and a pilot'], regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: SIGHTS, relics: RELICS, wildlife: WILDLIFE, landings: LANDINGS, fishing: FISHING,
  names: NAMES, stars: STARS, leads: LEADS, sets: SETS, told: TOLD, idle: IDLE, goods: GOODS, trade: { wants: WANTS }, ashore: ASHORE, speech: SPEECH, seeks: SEEKS, gifts: GIFTS, looks: LOOKS, rowen: ROWEN,
  categories: { zanj: { name: 'The Land of the Zanj', icon: 'moonstar', far: true, side: 'zanj', text: 'The other side of Africa, and the shore of Arabia. Barnaby wrote: "I had thought that behind the Cape there would be nobody. There were people there who asked me kindly whether I was lost, and in which of six languages I should like to be told."' } },
};
