/**
 * Southeast Asia, from the mouths of the Irrawaddy through the Straits to the Moluccas: its waters, finds, wild things, letters and landings. A ship simply sails here from
 * Ceylon or the Ganges: it is one map with India (docs/ADDING_CONTENT.md explains the form of a pack). The linked finds are in ./spice-finds.js, the mountain that somebody
 * made in ./spice-tale.js, the towns in ../towns, the shapes in js/world/seas/spice.js. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
import { RELICS, NAMES as RELIC_NAMES } from './spice-finds.js';
import { PAGES, TALE, SEEK, RELIC, SITE } from './spice-tale.js';
import { SPICE_ROWEN as ROWEN } from './spice-rowen.js';

const I = { cat: 'spice', far: true };
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };

const REGIONS = {
  andamansea: { name: 'The Sea of Andaman', danger: 1, rough: 2, at: [95.6, 11.0], haunts: [[95.6, 11.0], [96.4, 14.4], [97.0, 8.4]] },
  straitsea: { name: 'The Strait of Malacca', danger: 3, rough: 1, at: [99.6, 4.2], haunts: [[99.6, 4.2], [101.4, 2.6], [98.2, 5.6]] },
  siamsea: { name: 'The Gulf of Siam', danger: 2, rough: 1, at: [101.4, 10.4], haunts: [[101.4, 10.4], [100.8, 12.2], [103.4, 8.4]] },
  champasea: { name: 'The Sea of Champa', danger: 2, rough: 3, at: [111.0, 12.4], haunts: [[111.0, 12.4], [109.6, 16.0], [108.4, 8.8]] },
  javasea: { name: 'The Sea of Java', danger: 2, rough: 1, at: [110.4, -5.4], haunts: [[110.4, -5.4], [107.4, -4.6], [114.4, -6.2]] },
  southshore: { name: 'The Queen\'s Sea', danger: 1, rough: 3, at: [108.6, -8.9], haunts: [[108.6, -8.9], [104.0, -7.2], [116.4, -9.6]] },
  sulusea: { name: 'The Sulu Sea', danger: 3, rough: 1, at: [120.0, 8.6], haunts: [[120.0, 8.6], [118.8, 6.6], [121.4, 9.4]] },
  luzonsea: { name: 'The Sea of Luzon', danger: 2, rough: 2, at: [119.0, 14.6], haunts: [[119.0, 14.6], [119.4, 17.2], [124.6, 13.6]] },
  celebessea: { name: 'The Sea of Celebes', danger: 2, rough: 1, at: [121.6, 3.4], haunts: [[121.6, 3.4], [118.6, -3.4], [124.0, 2.6]] },
  moluccasea: { name: 'The Spice Islands', danger: 2, rough: 1, at: [126.4, -0.6], haunts: [[126.4, -0.6], [128.6, -4.4], [131.6, -5.8]] },
};
const regionAt = (lon, lat) => {
  if (lon < 99 && lat > 6.6) return 'andamansea';
  if (lat < -7.4 || (lon < 105.4 && lat < 2.2 && lon < 99.5 - (lat - 1) * 1.05)) return lon > 117.4 ? 'moluccasea' : 'southshore';
  if (lon < 104.2 && lat <= 6.6) return 'straitsea';
  if (lat > 6 && lon < 105) return 'siamsea';
  if (lon < 116.4) return lat > 1.6 ? 'champasea' : 'javasea';
  if (lat > 12) return lon < 118 ? 'champasea' : 'luzonsea';
  if (lat > 5.6) return 'sulusea';
  return lon < 125.4 && lat > -5.6 ? 'celebessea' : 'moluccasea';
};
const FLAGS = { andamansea: ['portugal', 'siam', 'gujarat'], straitsea: ['malay', 'portugal', 'gujarat', 'junk'], siamsea: ['siam', 'junk', 'malay'], champasea: ['junk', 'junk', 'malay'], javasea: ['jawa', 'malay', 'junk'], southshore: ['jawa'], sulusea: ['malay', 'spain'], luzonsea: ['junk', 'spain', 'junk'], celebessea: ['malay', 'jawa'], moluccasea: ['jawa', 'malay', 'portugal'] };
const SHIP_NAMES = { portugal: ['Santa Catarina', 'A Bela Noz-Moscada', 'São Paulo de Malaca', 'O Cravo de Ouro'], gujarat: ['Mubarak', 'Eleven Cousins', 'Fath-i Karim'], spain: ['San Felipe', 'La Paciencia', 'Nuestra Señora de Buen Viaje'],
  malay: ['Layar Emas', 'The Third Tide', 'Bintang Timur', 'Angin Baik', 'The Princess Who Said No'], jawa: ['Banyak Pala', 'Kuda Laut', 'The Quiet Gong', 'Sri Lestari'], siam: ['The White Elephant\'s Cousin', 'Lotus of the Lower River', 'Thong Dam'], junk: ['Ten Thousand Profits', 'The Patient Carp', 'Abundant Happiness', 'Eastern Moon', 'Third Uncle'] };
const FISHERS = { flag: 'malay', names: ['Ikan Besar', 'The Bamboo Floor', 'Mother of Eels', 'Si Bongkok', 'Two Nets'] };
const NAVY = { flag: 'portugal', names: ['São Jorge de Malaca', 'A Famosa', 'Santo António do Estreito'] };

const SIGHTS = [
  { ...I, id: 'krakatoa', name: 'The Mountain That Would Be Heard', kind: 'Volcano', lon: 105.42, lat: -6.1, radius: 85, model: 'krakatoa', rank: 3, hint: 'in the middle of the strait between Java and Sumatra',
    short: 'A green cone stands in the middle of the strait, with a little smoke on it, like a kettle that somebody has forgotten. Butterflies fly over to it. The pilot speaks quietly.',
    lore: 'On 27 August 1883 Krakatoa blew itself up. The bang was heard on the island of Rodrigues, nearly five thousand kilometres away, where a policeman wrote down that a ship seemed to be firing guns. It is the loudest noise in recorded history. The waves killed more than thirty-six thousand people, and the dust turned the evenings red as far as London, so that fire engines were called out. In the hole there is a new cone now, called the Child of Krakatoa. You have seen the mother, and she was asleep.' },
  { ...I, id: 'dragonteeth', name: 'The Dragon\'s Teeth Gate', kind: 'Sea mark', lon: 103.84, lat: 1.21, radius: 70, model: 'dragonteeth', rank: 3, hint: 'in the strait south of the old island town of Singapura',
    short: 'Two crooked rocks stand on either side of a narrow channel, like the lower jaw of something that is resting. Behind them there are some huts, and a wall with nobody on it.',
    lore: 'Chinese pilots steered by Long Ya Men, the Dragon\'s Teeth Gate, and one of them, Wang Dayuan, wrote around 1349 that ships were left alone there on the way out, and robbed on the way home, when it was worth while. Behind it lies Singapura, the Lion City, which a prince named after a lion that he had seen in the grass. There are no lions here. It was very likely a tiger. In 1848 the British blew up the taller rock to widen the harbour. A copy has been put up since, for the feeling.' },
  { ...I, id: 'tanahlot', name: 'The Temple on the Wave', kind: 'Temple', lon: 115.075, lat: -8.63, radius: 70, model: 'tanahlot', rank: 3, hint: 'on the south shore of Bali',
    short: 'A black rock stands in the surf, with a small temple on it and a tree or two. When the sea goes out, people walk over with baskets on their heads. When it comes in, they stay for supper.',
    lore: 'The priest Nirartha came over from Java in the sixteenth century, slept on this rock, and told the fishermen to build a temple to the sea on it. The people of the village would not have him there. So he is said to have moved the rock a little farther out. Black and white sea snakes in the caves at its foot look after the place, and nobody argues with them. By 1980 the rock was falling to pieces, and about a third of what one sees today is very well painted concrete.' },
  // two stars
  { ...I, id: 'shwedagon', name: 'The Hill of Gold', kind: 'Pagoda', lon: 96.13, lat: 16.77, radius: 85, model: 'shwedagon', rank: 4, hint: 'up the brown river of Dagon, in the land of Pegu',
    short: 'Over the trees stands a golden bell, higher than any steeple in London, and shines so that one has to look past it. Hundreds of small bells are ringing at the top, each on its own account.',
    lore: 'Eight hairs of the Buddha are said to lie inside the Shwedagon. Queen Shin Sawbu gave it her own weight in gold in the fifteenth century, and her successor gave four times his. The London merchant Ralph Fitch was here in 1586, and wrote that it was "the fairest place, as I suppose, that is in the world". In 1608 a Portuguese stole the great bell of King Dhammazedi, to melt it down for cannon. It was the heaviest ever cast. The raft broke, and it sank in the river. Divers are still looking for it.' },
  { ...I, id: 'halong', name: 'Where the Dragon Came Down', kind: 'Natural wonder', lon: 107.12, lat: 20.82, radius: 95, model: 'halong', rank: 3, hint: 'in the bay at the very top of the Gulf of Tonkin',
    short: 'Hundreds of green towers stand in smooth green water, and behind them there are more, and behind those there are grey ones, and then there are some that may be clouds.',
    lore: 'There are 1,969 islands in Ha Long Bay. The name means "the dragon comes down": a mother dragon came to help the people against their enemies, spat out jade and pearls, and they turned into rocks and stopped the ships. In a way this is what happened. In 1288, in a river close by, the general Tran Hung Dao had stakes with iron points set into the bottom, and lured Kublai Khan\'s fleet over them at high water. Then the tide went out. The limestone is some three hundred million years old, and full of caves.' },
  { ...I, id: 'mayon', name: 'The Mountain Without a Fault', kind: 'Volcano', lon: 123.76, lat: 13.17, radius: 95, model: 'mayon', rank: 4, hint: 'on the east side of Luzon, behind a wide bay',
    short: 'It goes up on the left exactly as it goes up on the right, and on top there is a feather of smoke, exactly in the middle. The carpenter holds up his rule, and then puts it away again.',
    lore: 'Mayon is said to be the most perfect cone in the world. It is called after Daragang Magayon, the Beautiful Lady, who was to marry one man and loved another. All three died of it, and the mountain grew out of her grave. The clouds round the top are her lover. It has gone off about fifty times since 1616. In 1814 it buried the town of Cagsawa, and twelve hundred people with it. The bell tower of the church still sticks out of the ground, and everybody has himself drawn in front of it.' },
  { ...I, id: 'kinabalu', name: 'Where the Dead Go Up', kind: 'Holy mountain', lon: 116.02, lat: 6.12, radius: 95, model: 'kinabalu', rank: 4, hint: 'at the northern end of Borneo, and seen from very far out',
    short: 'A wall of grey stone with a row of broken teeth along the top stands over the forest. By nine in the morning it has pulled a cloud over its head, and is not at home to anybody.',
    lore: 'Mount Kinabalu is 4,095 metres high, and still growing, by about half a centimetre in a year. The Kadazan-Dusun people say that their dead live up there, and feed on the moss. Whoever wanted to go up took along a white cock and seven eggs, and asked. More kinds of plants grow on this one mountain than in the whole of Europe. One of them is a pitcher that holds two quarts and more, and drowns rats. In truth it would rather have what they leave behind when they sit on the edge.' },
  { ...I, id: 'banda', name: 'All the Nutmeg in the World', kind: 'Islands', lon: 129.88, lat: -4.56, radius: 90, model: 'banda', rank: 4, hint: 'a handful of islands, alone in the sea south of Ceram',
    short: 'A small mountain is smoking, and round it lie some islands like the pieces of a broken cup. In the shade under the great trees it is as cool as in a church, and smells of Christmas.',
    lore: 'Until about 1770 the nutmeg grew on the Banda Islands and nowhere else on earth. Here it cost almost nothing, and in London more than gold, because doctors said that it was good against the plague. In 1621 the Dutch came with Japanese swordsmen, and hardly one in ten of the fifteen thousand people was left alive. The English held out on the smallest island, Run. In 1667 they gave it up, and in exchange they were allowed to keep another one, which nobody thought much of. It was called Manhattan.' },
  { ...I, id: 'chamtowers', name: 'The Lady of the Ten Arms', kind: 'Temple', lon: 109.185, lat: 12.27, radius: 75, model: 'chamtowers', rank: 4, hint: 'on a hill at a river mouth on the coast of Champa',
    short: 'Four towers of red brick stand on a hill over the river, without a line of mortar between the bricks. Inside it is dark, and smells of incense, and somebody with ten arms is sitting there in a yellow dress.',
    lore: 'Po Nagar, the Lady of the Kingdom, came down out of the clouds, and taught the Cham to plant and to weave. Her towers were built between the eighth and the thirteenth century. Kings of Java burned the first one, a king of Angkor stole her golden statue, and she was made again in stone. In 1471 the Vietnamese conquered most of Champa, and then went on praying to her, under another name. How the Cham fixed the bricks is not quite known. It may have been the resin of a tree.' },
  // three stars
  { ...I, id: 'undergroundriver', name: 'The River That Goes Indoors', kind: 'Cave', lon: 118.92, lat: 10.2, radius: 70, model: 'undergroundriver', rank: 4, hint: 'on the west side of the long island of Palawan',
    short: 'A river comes out of a mountain, through a low black door, and the sea goes in by the same one. In the evening ten thousand swallows change places with ten thousand bats, and nobody bumps into anybody.',
    lore: 'The river under the mountains of Saint Paul runs for more than eight kilometres in the dark before it comes out straight into the sea, and the tide goes in for six of them. There are halls inside in which one could put a cathedral. The swallows find their way by clicking, as bats do. In the wall there are the ribs of a sea cow some twenty million years old, sticking out like the ribs of a boat. The Batak, who live in the forest there, say that somebody is at home in it, and did not go in.' },
  { ...I, id: 'afoclove', name: 'The First of the Old Trees', kind: 'Tree', lon: 127.245, lat: 0.845, radius: 65, model: 'clovetree', rank: 4, hint: 'on the slope of the fire mountain of Ternate',
    short: 'It is no taller than a cottage, and the leaves are pink where they are new. The boy who looks after it takes off his cap to it. "He is going to be famous", he says. "One can see that."',
    lore: 'Cloves grew on five small islands in the world, and Ternate was one of them. When the Dutch had them they cut down all the others, so as to keep up the price. On the slope of Gamalama a few trees were overlooked. In 1770 a one-armed Frenchman whose name really was Pierre Poivre, or Peter Pepper, had seedlings smuggled out, and that was the end of the monopoly. The oldest tree, called Afo, was some four hundred years old when it died. When you saw it, it had just learned to stand up.' },
];

const WILDLIFE = [
  { id: 'fireflies', rumour: '"There is a tree by our river that breathes", says a boy from Selangor. "In, and out. But only at night, and one sees it, one does not hear it."', name: 'Firefly', model: 'fireflytree', shy: 4, sign: 'On the bank a whole tree is there, and is gone, and is there again.', kind: 'Insect', pay: 90, peak: M(4, 8), hours: [19, 5],
    haunts: [{ lon: 101.18, lat: 3.32, months: M(0, 11) }], where: 'at a river mouth on the Malay side of the strait', when: 'All the year, at night',
    short: 'Ten thousand sparks sit in one tree. They all go on, and they all go out, together, three times in two seconds, and nobody is beating time.',
    lore: 'The fireflies of the mangroves flash all at once, so exactly that the whole tree seems to have a pulse. It is the males, and they are showing off. Francis Drake\'s men saw such a tree on an island near Celebes in 1579, and wrote of "an infinite swarm of fiery worms", in such numbers that every twig might have been a burning candle. For three hundred years scholars in Europe thought that the travellers had been blinking. Only in the 1960s was it shown that each one listens, so to speak, to its neighbours.' },
  { id: 'proboscis', rumour: '"In Borneo there are Dutchmen in the trees", says a sailor. "They have the nose, and the belly, and they jump into the water when it is hot. We call them that. They have not complained."', name: 'Proboscis Monkey', model: 'proboscis', shy: 7, sign: 'Something the colour of a fox has jumped off a tree, forty feet down, on its stomach, into the river.', kind: 'Beast', pay: 160, peak: M(4, 9), hours: [5, 19],
    haunts: [{ lon: 114.95, lat: 5.05, months: M(0, 11) }], where: 'in the mangroves of the bay of Brunei', when: 'All the year, morning and evening',
    short: 'An old gentleman with a very long nose sits in a tree over the water, looks at you, and sighs. To eat, he has to push the nose aside.',
    lore: 'Only the males have the nose, and it goes on growing for as long as they live. It works like the body of a lute: the larger, the louder, and the more the ladies like him. They live on leaves and unripe fruit, and have the stomach of a cow for it. A ripe banana can kill them. They swim very well, with webbed toes, and one was once picked up by a boat out in the open sea. In Borneo they really were called "Dutchmen", for reasons that were kept from the Dutch.' },
  { id: 'orangutan', rumour: '"He can speak", says the pilot. "He only does not do it, because then he would have to pay taxes."', name: 'Orangutan', model: 'orangutan', shy: 10, sign: 'High up in a tree somebody has made his bed for the night, and has put a leaf over it against the rain.', kind: 'Ape', pay: 280, peak: M(6, 10), hours: [6, 18],
    haunts: [{ lon: 111.55, lat: -3.05, months: M(0, 11) }], where: 'in the swamp forests on the south side of Borneo', when: 'All the year, by day',
    short: 'He hangs by one arm, and holds a leaf over his head with the other, for it rains. He looks at you for a long time. Then he hands you a stick.',
    lore: 'Orang hutan means "person of the forest" in Malay. A child stays with its mother for seven or eight years, longer than with any other animal except us, because there is so much to learn: which of four hundred fruits is ripe, and when, and where. Each evening they build a new bed, with a pillow. The Dutch doctor Bontius wrote in 1631 that the Javanese said they could speak, but would not, lest they be made to work. In 2024 one was seen to chew a healing plant, and lay it on a wound.' },
  { id: 'komododragon', rumour: '"There is an island with a tax", says the captain of a prau. "One goat for each landing. We do not know who began it. We put it on the beach, and row, and do not look round."', name: 'Komodo Dragon', model: 'komododragon', shy: 9, sign: 'A stag is standing on the beach, quite stiff, and is looking at a log. The log has just put out its tongue.', kind: 'Lizard', pay: 420, peak: M(4, 8), hours: [6, 17],
    haunts: [{ lon: 119.42, lat: -8.62, months: M(0, 11) }], where: 'on some dry yellow islands between Sumbawa and Flores', when: 'All the year, before the heat and after it',
    short: 'It is as long as a boat\'s crew lying head to foot, or nearly, and walks like an old wrestler. A yellow tongue comes out, and tastes where you have been today.',
    lore: 'The largest lizard in the world lives on five islands, grows to three metres, and eats deer, buffaloes, and now and then its relations. Its bite carries a poison that keeps the blood from clotting. It can smell a dead goat at a distance of miles. A female that finds no husband can lay eggs that hatch all the same, and has been seen to do so in Chester Zoo, at Christmas. European science heard of it only in 1910. The people of the island say that a princess had twins, and one of them was a dragon.' },
  { id: 'paradisebird', rumour: '"They have no feet", says the merchant, and shows you a skin. "They live in heaven, and drink dew, and the hen lays the egg on the back of the cock." You ask who cut off the feet. He folds up the skin.', name: 'Greater Bird of Paradise', model: 'paradisebird', shy: 12, sign: 'It is not yet light. In one large tree somebody is calling "wauk, wauk, wauk", like a gentleman who wants his coat.', kind: 'Bird', pay: 460, peak: M(4, 8), hours: [5, 10],
    haunts: [{ lon: 134.15, lat: -5.95, months: M(3, 10) }], where: 'in the great trees of Aru, at the far end of the Spice Islands', when: 'April to November, in the first hours of the day',
    short: 'A dozen birds hang upside down among the branches, shaking, with golden smoke pouring out of their backs. In the middle sits a brown hen, and is thinking about it.',
    lore: 'Magellan\'s last ship brought the first skins to Europe in 1522, a present from the Sultan of Bacan. The hunters had taken off the feet, as they always did, and so scholars believed for a hundred years that the bird had none, and never came down until it died. Linnaeus knew better, and still called it apoda, the footless. The first European naturalist to watch it dance was Alfred Russel Wallace, on Aru in 1857. He wrote that such things could surely not have been made for man alone.' },
];

const S1 = (field, kind) => ({ field, at: [0, 0], seen: [null, ''], kind: [null, kind] });
const F = (field, at, say, seen, kind) => ({ field, at, folk: { less: 1, say }, seen, kind });
const NAMES = {
  krakatoa: S1('globe', 'A green mountain in the sea, with a little smoke. The cook thinks that somebody up there is making soup.'),
  dragonteeth: S1('globe', 'Two rocks and a gap. One has to go through the gap. The helmsman holds his breath, although he is not the one who is too wide.'),
  tanahlot: S1('folk', 'A temple in the surf. The sea comes and goes there, and nobody has told it to take its shoes off.'),
  fireflies: { field: 'nature', at: [0, 0], seen: ['A Tree That Breathes', ''], kind: ['A Tree That Breathes', 'A whole tree of sparks. They go on together and off together. The mate has begun to breathe in time with it, and cannot stop.'] },
  shwedagon: F('folk', [1, 4], '"Eight hairs", says the monk. "He gave them to two merchants, for honey cake. They were the first to whom he ever gave anything. You are a merchant?"',
    [null, 'Something is burning on the hill, without smoke. It is noon, and one cannot look at it.'], [null, 'It is a bell, or an upturned bowl, as high as a hill, and it is covered with gold down to the ground. Old women stick it on, leaf by leaf, each as large as a stamp. There is no door. What is inside?']),
  halong: F('globe', [1, 4], '"She came down here", says the woman in the boat, "and where her tail went, there is the water." You ask when that was. "In the war", she says. You ask in which one. "In all of them."',
    [null, 'Rocks, a great many. You counted up to two hundred, and then the first ones began to look new again.'], [null, 'All of them are of the same white stone, eaten away at the foot by the sea, so that they stand on their toes. This was one large country once. What ate the rest of it?']),
  mayon: F('globe', [1, 4], '"She is beautiful", says the fisherman. "One should not live too near to her." His house stands at her feet. "I said, one should not", he says.',
    [null, 'A triangle. You drew it with a ruler, and afterwards nobody believed that you had been there.'], [null, 'No mountain is so even that has been rained on for long. So it must be building itself, again and again, faster than the rain can take it down. When was the last time?']),
  kinabalu: F('folk', [1, 4], '"Aki Nabalu", says the old man, and puts seven eggs in a basket. "My father is up there, and his. One does not go up without an egg."',
    [null, 'A very large rock, with a cloud on it. You waited for two days for the cloud to go. It waited for you to go.'], [null, 'It is one single block of stone, and it has been scraped smooth on top, as if by ice. There is no ice here, four days from the Line. Was there once? And who are the eggs for?']),
  banda: F('folk', [1, 4], '"Do you want it?" asks the man from Banda. "Everybody wants it. We hardly eat any ourselves. It makes one sleepy."',
    [null, 'Peaches, says the cook. They split open, and there is a brown stone inside, in a red net. He threw away the stones.'], [null, 'It is the nutmeg. The red net round it is the mace: two spices on one tree. And that tree stands here, on a few islands that one can walk round before lunch, and nowhere else. Does London know how small this is?']),
  chamtowers: F('relics', [1, 4], '"She has ten hands", says the woman with the incense, "and with all ten of them she is busy. So one must speak clearly."',
    [null, 'Four chimneys. The kiln itself seems to have been taken away.'], [null, 'They are temples, of brick, and one cannot get a knife between two of them. The dancers over the door are from India, the writing is not, and the people who are praying are neither. Whose were they?']),
  undergroundriver: F('globe', [2, 5], '"Somebody lives in there", says the Batak. "How far in?" you ask. "As far as you go", he says.',
    [null, 'A hole in a cliff, with a river in it. It was dark, and something flew into your hat.'], [null, 'The water is salt, and it is going in. In six hours it will come out again, and then it will be sweet. So there is a river behind it, and it has never seen the sun. You have such caves in your notebook already, and none of them breathed. How far does the sea go?']),
  afoclove: F('nature', [2, 5], '"When a child is born we plant one", says the boy. "He is mine. If he is well, I am well." He coughs. You both look at the tree.',
    [null, 'A small green tree with a fence round it. The boy would not let you hang your coat on it.'], [null, 'One picks the buds before they open, and dries them in the sun, and they turn into little brown nails. That is all that a clove is. You know the nutmeg islands. Why does each of these trees have an island of its own, as if they had quarrelled?']),
  proboscis: { ...F('nature', [1, 4], '"Orang Belanda", says the boatman, and points at him, and then looks at you, at your nose, and is sorry that he has said anything.', ['An Old Man in a Tree', 'An old man in a tree, with a big nose. You asked him the way.'], ['A Monkey with a Nose', 'It is a monkey, and the nose hangs down over its mouth like a cucumber. The females have quite a small one, turned up. He honks with it. What is it good for?']) },
  orangutan: { ...F('nature', [2, 5], '"Orang hutan", says the pilot: a person of the forest. "My grandmother used to nod to them. One never knows whom one will need."', ['Somebody Red', 'Somebody with a red beard, up in a tree. You called out to him in Dutch.'], ['A Person of the Forest', 'He has hands like yours, and lines in them, and he thinks before he does anything. He has built himself a roof. You have drawn a monkey that is a gentleman already. This is not a monkey. What is it, then?']) },
  komododragon: { ...F('nature', [3, 6], '"We are related", says the man from the island. "She had two children, and one looked like that. One gives him something at weddings."', ['A Log with a Tongue', 'A log, on the beach. The bosun sat down on it. He is quite well, and would rather not speak of it.'], ['A Very Large Lizard', 'It is no crocodile: it walks high on its legs, and has a tongue like a snake. A deer that it had only bitten a little was dead two days later. Is it the dirt on its teeth, or something else? And has it always been as large as this?']) },
  paradisebird: { ...F('nature', [3, 6], '"Manuk dewata", says the hunter: the birds of the gods. "They do have feet. We take them off, so that the skin lies better. Please do not tell anybody, it is good for the price."', ['Yellow Smoke', 'It was half dark, and there was yellow smoke in the tree, and it was shouting.'], ['A Bird That Dances', 'The plumes do not grow on the tail, but under the wings. He throws them over his back like a fountain, and hangs head down, and trembles. All of them come to the same tree each morning. Who has taught them that?']) },
  ...RELIC_NAMES, ...TALE.names,
};
const STARS = {
  krakatoa: [1], dragonteeth: [1], tanahlot: [1], fireflies: [1],
  shwedagon: [2], halong: [2], mayon: [2], kinabalu: [2], banda: [2], chamtowers: [2], proboscis: [2],
  undergroundriver: [3, { found: ['halong'] }], afoclove: [3, { found: ['banda'] }], orangutan: [3, { found: ['proboscis'] }], komododragon: [4, { found: ['proboscis', 'krakatoa'], study: { folk: 3 } }], paradisebird: [4, { found: ['afoclove', 'fireflies'], study: { folk: 3 } }],
  flordelamar: [3], angkor: [4], pigcave: [4], stonelotus: [5],
};
const LEADS = {
  dragonteeth: ['krakatoa', '"If you like gates", says the pilot, "there is a larger one in the south, between Sumatra and Java. A kettle stands in the middle of it. It has been quiet for a very long time. We should all like it to stay like that."'],
  krakatoa: ['tanahlot', 'A fisherman from Bali looks across at the smoke. "We have one of those, too", he says. "But we have put temples in front of it. The one in the sea is the prettiest. Go when the tide is out."'],
  shwedagon: ['chamtowers', '"This one was built by people who love him", says the monk. "On the other side of the land there are towers for a lady, of brick, and nobody can find the mortar. She has ten arms. I have always wondered how she sleeps."'],
  chamtowers: ['halong', '"In the north the coast gets teeth", says the woman with the incense. "Hundreds. A dragon left them there. Take a string along, or you will not find your way out."'],
  halong: ['undergroundriver', 'In one of the islands there is a hole, and through the hole there is a lake. "That is nothing", says the woman in the boat. "My husband knows an island in the south, long and thin, and there a whole river lives indoors."'],
  mayon: ['kinabalu', '"Yes, she is even", says the friar. "But at the top of Borneo there stands one that is not even at all, and he is twice as high, and the dead live on him." He crosses himself. "I should like to see that."'],
  banda: ['afoclove', '"The nutmeg is a lady", says the man from Banda, "and stays at home. The nail tree is a gentleman, and lives up in the north, on Ternate, on a mountain that smokes. They have never met."'],
  tanahlot: ['banda', 'The priest puts something brown on his tongue, for his stomach. "Nutmeg", he says. "It comes from the sunrise, from a few islands round a small mountain that smokes. One can smell them before one sees them."'],
};
const SETS = [
  { id: 'firehills', name: 'The Ring of Fire', sights: ['krakatoa', 'mayon', 'banda'], perk: 'You know when a mountain is only talking: rough seas wear the crew out 8% less.', fx: { storm: 0.08 } },
  { id: 'offerings', name: 'With an Egg and a Flower', sights: ['tanahlot', 'shwedagon', 'kinabalu', 'chamtowers'], perk: 'You bring something along when you visit: the library pays 8% more.', fx: { reward: 0.08 } },
];
const TOLD = {
  krakatoa: 'There is a kettle in the strait, and when it boils one had better be in London', dragonteeth: 'I have sailed through the teeth of a dragon, and he had bad breath, it was low tide', tanahlot: 'They have a church in the sea there, and the bells are the sea',
  shwedagon: 'My uncle saw a hill of gold. He came home poor. He said that it had not seemed right to scratch', halong: 'I lost my way between those rocks for a week, and met myself twice', mayon: 'She is the most beautiful one of all. She has buried four of my cousins', kinabalu: 'One must give the mountain seven eggs. I had six. It rained',
  banda: 'I once slept under a nutmeg tree, and dreamed that I was a pudding', chamtowers: 'Ten arms, and she pointed at me with all of them', undergroundriver: 'The river goes to bed in a mountain there', afoclove: 'They have a tree over there with a birthday',
};
const IDLE = ['"Eighty-four languages are spoken in this strait", says somebody, "and one can be cheated in all of them."', 'Two sailors are arguing about whether the durian smells of heaven or of a dead goat. Both of them are eating one.', '"Whoever is lord of the strait has his hand on the throat of Venice", says a clerk. He read that somewhere. He looks at his hand.', 'A boy is selling a bird of paradise without feet. "Special price", he says. "He does not need shoes."', '"First comes the wind from India, and brings the Gujaratis", says the old pilot, "and then it turns, and brings the Chinese. We sit here, and sell them to one another."', 'A gong sounds somewhere. Nobody hurries. It was only the small one.'];

const LANDINGS = [
  { id: 'nicobar', name: 'The Naked Islands', lon: 93.62, lat: 8.0, radius: 34, flavour: 'Coconut palms down to the water, and houses like beehives on legs. The people paddle out, and want iron and hats. They put on the hats, and nothing else, and are very well dressed.' },
  { id: 'pasai', name: 'The Pepper Gardens of Pasai', lon: 97.05, lat: 5.32, radius: 36, flavour: 'Pepper climbs up the trees like ivy. An old mosque stands in the rice, and beside it lie sultans under stones with beautiful writing. A buffalo is scratching himself on one of them, carefully.' },
  { id: 'mekongmouth', name: 'The Nine Dragons', lon: 106.62, lat: 9.68, radius: 38, flavour: 'A brown river as wide as a sea comes out of the forest through nine mouths. Whole villages float on it, with pigs and gardens. In the evening they are lying somewhere else, and nobody has noticed.' },
  { id: 'progomouth', name: 'The Shore of the Southern Queen', lon: 110.19, lat: -8.06, radius: 36, flavour: 'Black sand, and a surf like a wall falling down. The fishermen ask you to take off your green coat. The Queen of the South Sea likes green, and she keeps what she likes. You put on the brown one.' },
  { id: 'bruneibay', name: 'The Town on Legs', lon: 114.98, lat: 5.12, radius: 34, flavour: 'A town of ten thousand hearths stands in the water on posts, and the people go shopping by canoe. Two of Magellan\'s captains rode here on elephants, in silk. The posts are the same ones. The elephants have been given away.' },
  { id: 'boutonbay', name: 'The Harbour of the Star-Steerers', lon: 122.62, lat: -5.62, radius: 34, flavour: 'Praus lie on the white sand, on their sides, and their owners sit underneath and caulk. They go everywhere, and stay nowhere. They look at your compass as one looks at a man with a crutch.' },
];
const FISHING = [
  { id: 'straitfish', name: 'The Bamboo Traps of the Strait', lon: 100.4, lat: 3.2, radius: 80, good: 'herring', rate: 1.7 },
  { id: 'siamfish', name: 'The Warm Water of Siam', lon: 101.0, lat: 11.4, radius: 80, good: 'stockfish', rate: 1.6 },
  { id: 'bandafish', name: 'The Silver Shoals of the Moluccas', lon: 128.2, lat: -3.9, radius: 80, good: 'stockfish', rate: 1.8 },
];
const GOODS = {
  cloves: { name: 'Cloves of Ternate', cat: 'luxury', base: 260, depth: 22, from: ['moluccasea'], icon: 'leaf', lvl: 6 },
  nutmeg: { name: 'Nutmeg and mace of Banda', cat: 'luxury', base: 320, depth: 14, from: ['moluccasea'], icon: 'gem', lvl: 8 },
  sandalwood: { name: 'Sandalwood of Timor', cat: 'luxury', base: 170, depth: 26, from: ['moluccasea', 'southshore'], icon: 'wood', lvl: 3 },
  camphor: { name: 'Camphor of Borneo', cat: 'stuffs', base: 190, depth: 14, from: ['champasea', 'sulusea', 'celebessea'], icon: 'barrel', lvl: 4 },
  porcelain: { name: 'Blue and white porcelain', cat: 'luxury', base: 210, depth: 30, from: ['champasea', 'luzonsea'], icon: 'gem', lvl: 4 },
  silk: { name: 'Chinese silk', cat: 'cloth', base: 290, depth: 22, from: ['luzonsea', 'champasea'], icon: 'cloth', lvl: 6 },
  rice: { name: 'Rice of Siam', cat: 'provisions', base: 16, depth: 90, from: ['siamsea', 'javasea', 'champasea'], icon: 'sack' },
  sago: { name: 'Sago bread', cat: 'provisions', base: 14, depth: 80, from: ['moluccasea', 'celebessea'], icon: 'sack' },
  rattan: { name: 'Rattan canes', cat: 'stores', base: 34, depth: 66, from: ['straitsea', 'celebessea', 'moluccasea', 'sulusea', 'southshore'], icon: 'rope' },
  beeswax: { name: 'Wax of the Philippines', cat: 'stuffs', base: 64, depth: 44, from: ['luzonsea', 'sulusea'], icon: 'jar' },
  sappan: { name: 'Sappan wood of Siam', cat: 'stuffs', base: 58, depth: 52, from: ['siamsea', 'champasea'], icon: 'wood' },
  birdnests: { name: 'Swallows\' nests', cat: 'luxury', base: 380, depth: 7, from: ['sulusea', 'siamsea'], icon: 'sack', lvl: 9 },
};
const WANTS = { calico: ['straitsea', 'javasea', 'moluccasea', 'siamsea', 'celebessea'], chintz: ['moluccasea', 'straitsea', 'siamsea'], pepper: ['champasea', 'luzonsea'], wine: ['luzonsea', 'straitsea'], incense: ['siamsea', 'andamansea', 'champasea'], copper: ['siamsea', 'andamansea', 'javasea'], knives: ['moluccasea', 'sulusea', 'celebessea'], saltpetre: ['siamsea', 'andamansea'], broadcloth: ['luzonsea'] };

const SEEKS = [SEEK,
  { id: 'cloveletter', find: 'afoclove', field: 'nature', title: 'What Grows Like a Nail', giver: 'A grocer in Bucklersbury', needs: { found: ['banda'], study: { nature: 3 } }, reward: { gold: 480, fame: 28, xp: ['adventure', 170] },
    text: '"I have been selling cloves for thirty years, Captain, and I do not know what they are. A root? A nail? A sort of beetle? Drake brought home six tons of them, and nobody on board had thought of asking. Please go and look. My wife says that it is a flower. She would so like to be right."',
    hints: ['It is not found on the islands of the nutmeg.', 'Drake loaded his at Ternate, from Sultan Babu.', 'Go to the west side of Ternate, on the Line, and look up the slope of the fire mountain.'] },
  { id: 'footlessletter', find: 'paradisebird', field: 'nature', title: 'The Bird Without Feet', giver: 'A keeper of curiosities at Lambeth', needs: { found: ['afoclove'], study: { nature: 5 } }, reward: { gold: 700, fame: 40, xp: ['adventure', 220] },
    text: '"It has no feet, Captain. I have three of them, and none has any. The scholars conclude that it never sits down, and lives on dew. I am a simple man, and have kept chickens. I should like somebody to go there, very early in the morning, and look at the bottom end."',
    hints: ['It comes from beyond the Spice Islands, where the charts end.', 'The hunters sell them on the islands of Aru.', 'Lie off the west side of Aru, six degrees south, before the sun is up, and listen for somebody who wants his coat.'] },
];
const GIFTS = {
  kerispin: { name: 'A tiny silver keris', icon: 'swords', dice: { nerve: 1 }, text: 'A pin in the shape of a wavy dagger, from Malacca. The waves are always an odd number. If it rattles in the box at night, says Encik Awang, then get up.' },
  elephantbell: { name: 'An elephant\'s wooden bell', icon: 'crew', fx: { morale: 0.05 }, text: 'From Ayutthaya. It says "tok", so that people get out of the way in good time. The crew have hung it over the bosun\'s bunk.' },
  shadowpuppet: { name: 'Semar, cut out of buffalo hide', icon: 'moonstar', dice: { tongue: 1 }, text: 'A fat servant, and in truth the oldest of the gods. Ki Lengser of Banten gave him to you. When you do not know what to say, you hold him up against the lamp.' },
  clovering: { name: 'A string of cloves with a name tag', icon: 'leaf', dice: { eyes: 1 }, text: 'From Ternate, threaded like beads. The tag says "Tuan Drake, not collected". You see such things now, since they make your eyes water.' },
  silkfan: { name: 'A paper fan from the Parián', icon: 'wind', dice: { wits: 1 }, text: 'On the one side there is a mountain, and on the other the bill. Master Lim painted both. It is a cool head for a warm night.' },
};
const ASHORE = {
  forage: { win: 'Bananas, sago, a basket of red hairy fruit with ice inside, and a durian. The durian is given a boat of its own.', lose: 'A coconut comes down beside you. It was thrown. There is a monkey up there, and he has more of them.' },
  dig: { none: ['Blue and white shards, finer than anything in the palace at Whitehall. Somebody dropped a tray here two hundred years ago, and is still in disgrace.', 'You dig until you reach water, and in the water there is an eel. He would like to have the hole.'], find: ['A jar with a dragon on it, and in the jar square-holed Chinese coins on a string, thousands of them. {g} crowns, and a very sore back.', 'A small gold plate with a bull and a god on it, thin as a leaf. It was laid under a doorstep once, for luck. {g} crowns.'] },
  locals: { hint: 'A prau has been pulled up under the trees, and somebody is making tea', goods: ['cloves', 'sandalwood', 'camphor', 'calico'], title: 'Behind the mangroves', text: 'Four men and a scale that folds up into a coconut. They come from Makassar, or say that they do. The Portuguese want everybody to call at Malacca, and to pay there. "Too far", says the eldest, and points at his foot. They have {good}: {n} at {price} crowns each.',
    deal: 'You drink the tea first. Without that it does not count. {n} of {good}, wrapped in leaves.', caught: 'A Portuguese galley comes round the mangroves with its oars out. When you turn round again, the four men are a small sail on the horizon.', fee: 'The officer fines you, politely, and asks whether there is any of that tea left.' },
};
const SPEECH = {
  malay: { name: 'Malay', flags: ['malay', 'jawa', 'siam', 'junk'], land: { west: 91.5, east: 136, south: -11.2, north: 21 }, text: 'The common tongue of all the harbours from Sumatra to the Spice Islands. No endings, no genders, no hurry. Two of a thing is the thing, said twice.', first: 'Malay. You are told that it is the easiest language in the world, and that this is why nobody ever learns the rest of it.' },
};
const SHEET = { roses: [[90.4, 0.4], [129.6, 14.6], [113.2, -0.4]], lands: [['PEGU', 96.6, 19.4], ['SIAM', 101.4, 15.8], ['CAMBOIA', 104.8, 12.6], ['CHAMPA', 108.0, 13.4], ['COCHINCHINA', 104.6, 18.8], ['MALACA', 102.2, 4.6], ['SUMATRA', 101.6, -0.6], ['IAVA MAIOR', 109.8, -7.2], ['BORNEO', 114.2, 1.2], ['LUÇON', 121.2, 16.8], ['MINDANAO', 124.8, 7.8], ['CELEBES', 120.4, -2.2], ['GILOLO', 128.0, 1.6], ['NOVA GUINEA', 133.6, -2.4]] };
const LOOKS = { spice: { icon: 'leaf', ask: 'How do you look at it?', look: { label: 'Sit down in the shade, and wait until it has forgotten you', hint: 'Nobody here is in a hurry except you', skill: 'eyes', past: 'scholar', mate: 'pip' }, folk: { label: 'Share your betel with somebody, and let them begin', hint: 'It turns your teeth red, and their tongue loose', skill: 'tongue', past: 'merchant', mate: 'griet' } } };

export const SPICE = {
  chart: 'spice', goal: ['Southeast Asia', 'Sail through the Straits, and put in at a harbour for stores and stories'], regions: REGIONS, regionAt, flags: FLAGS, shipNames: SHIP_NAMES, fishers: FISHERS, navy: NAVY, sheet: SHEET, sights: SIGHTS, relics: [...RELICS, RELIC], wildlife: WILDLIFE, landings: LANDINGS, fishing: FISHING,
  names: NAMES, stars: STARS, leads: LEADS, sets: SETS, told: TOLD, idle: IDLE, goods: GOODS, trade: { wants: WANTS }, ashore: ASHORE, speech: SPEECH, seeks: SEEKS, gifts: GIFTS, looks: LOOKS, pages: PAGES, tales: { stonelotus: TALE }, sites: { stonelotus: SITE }, rowen: ROWEN,
  categories: { spice: { name: 'The Lands Below the Winds', icon: 'gem', far: true, side: 'spice', text: 'From the golden hill to the bird without feet. Barnaby wrote: "Everybody has told me that it is hot, wet, and full of things that bite. Nobody had told me that I should not want to go home."' } },
};
