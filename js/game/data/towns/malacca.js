/**
 * Malacca in 1589, the narrow place through which everything has to pass. The streets are in js/city/malacca.js.
 * Real: the sultans, and Albuquerque's conquest in 1511; the fortress A Famosa; the church of Saint Paul on the hill, and the grave there in which Francis Xavier lay for some months in 1553
 * before he was taken to Goa; the eighty-four languages (Tomé Pires counted them about 1515); the quarters of the Gujaratis, Javanese, Tamils and Chinese; the siege by Johor in 1587. The people are invented.
 */
import { malay, hokkien, firangi, craft, sayings } from './east.js';
const HOUSES = {
  cais: { name: 'The Quay of the Four Harbour Masters', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'domingos', kind: 'quay', stock: [[14, 'Enough as far as Java'], [30, 'Enough for the Spice Islands']], food: 'Rice, sago bread, dried fish, limes, and a fruit with thorns that has to be kept on deck.', mend: 'The carpenters come from Java, and bring their own trees along.', hire: 'They ask which way the ship is going, and nod in both cases.', hands: 'Between them they speak eleven languages, and laugh in all of them' },
  bridge: { name: 'The Market on the Bridge', prompt: 'Squeeze in between the stalls', icon: 'merchants', who: 'mina', kind: 'market' },
  kopitiam: { name: 'The House of the Bent Roof', prompt: 'Sit down at the round table', icon: 'tavern', who: 'aunt', kind: 'inn', sleep: 'Three nights over the river', nights: ['The house stands with its feet in the river. At high tide somebody ties up his boat to your bed.', 'Downstairs they are playing with little tiles. It sounds as if somebody were pouring out gravel, and swearing.', 'It rains straight down for an hour. Then everything steams, and a frog begins to sing in the water jar.'], listen: 'What is said over the soup' },
  smith: { theme: 'yard', name: 'The Forge of the Wavy Blades', prompt: 'Look in at the smith', icon: 'swords', who: 'awang' },
  paulo: { name: 'Saint Paul on the Hill', prompt: 'Go up to the church', icon: 'church', who: 'baltasar', kind: 'church', listen: { label: 'Look at the empty grave', hint: 'There is a grating over it', title: 'The empty grave', text: 'Father Francis Xavier lay here, says the sacristan, from March until August, and then they came and took him to Goa. People still kneel down at the hole. "He is not in there", you say. "No", says the sacristan. "But this is where he was not in a hurry." From the door one can see the whole strait, with all its sails.' }, box: { label: 'Give something for the hospital of the poor', text: 'The box is almost full. Whoever has got as far as this has something to be thankful for.' } },
};
const PEOPLE = [
  { id: 'domingos', name: 'Domingos', role: 'Harbour master for people from the West', building: 'cais', look: firangi({ coat: 0x2f4a6b, skin: 0xb98a60 }), lines: [
    { t: 'There used to be four of us: one for Gujarat, one for Bengal and Pegu, one for Java, one for China. That was under the sultan. Now it is me. I have four hats.' },
    { t: 'Everybody waits here. The Gujaratis wait for the wind to turn, and the Chinese wait for the other half of it. In between we sell them soup.' },
    { t: 'You are Flemish, of course. Everybody is something.' } ] },
  { id: 'mina', name: 'Mina', role: 'Sells everything, on eleven feet of bridge', building: 'bridge', look: malay({ dress: 0xb5402f, coat: 0xb5402f, hairStyle: 'bun' }), lines: [
    { t: 'Lada, pepper. Cengkih, cloves. Mahal, expensive. That is all the Malay one needs. You begin with the last word.' },
    { t: 'If you do not know the word for many, then say the thing twice. Ship, kapal. Ships, kapal-kapal. If there are really a great many, one simply points.' } ] },
  { id: 'aunt', name: 'Aunt Lim', role: 'Born here, like her mother', building: 'kopitiam', look: hokkien({ dress: 0x4f7a5a, coat: 0x4f7a5a, hairStyle: 'bun' }), lines: [
    { t: 'My grandfather came with a junk, from Moon Harbour, and wanted to go back with the next wind. That was the wind of the year before the Portuguese.' },
    { t: 'You are too thin. Sit down. That is not a question.' } ] },
  { id: 'awang', name: 'Encik Awang', role: 'Smith, son of a smith', building: 'smith', look: malay({ coat: 0x3a342c, hatStyle: 'cap', hat: 0x6a2430, beard: 'moustache' }), lines: [
    { t: 'Three waves, five, seven, nine. Never an even number. An even one has made up its mind already.' },
    { t: 'Our hero Hang Tuah had one that could fly. When he was sad he threw it into the river, and said: when that floats, I shall come back. We look every morning.' } ] },
  { id: 'baltasar', name: 'Brother Baltasar', role: 'Watches over a hole', building: 'paulo', look: firangi({ coat: 0x1e1c1c, dress: 0x1e1c1c, hatStyle: 'none', ruff: false, hair: 0xb9b2a6 }), lines: [
    { t: 'Two years ago the Sultan of Johor lay before the walls. We ate the cats. I still beg their pardon when I meet one.' },
    { t: 'Whoever is lord here has his hand on the throat of Venice. That was written by an apothecary. He knew something about throats.' } ] },
];
export const MALACCA = {
  id: 'malacca', name: 'Malacca', theme: 'shore', speech: 'malay', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The strait gets narrow, and there it lies: a black fortress, a hill with a church, a river with a bridge, and round about it palm leaf, for miles. On the roads lie junks with eyes painted on the bows, and praus with whiskers, and fat ships from Cambay. An official rows out to you. "Which wind brought you?" he asks. In this town it is the only question that counts.',
    again: ['"Which wind this time?" calls Domingos, and changes his hat.', 'A junk is just tying up next to you. She has eyes, and looks at your ship from the side.'],
    towed: 'A galley of the fortress brings you in. The rowers sing something, and you are glad that you do not understand it.',
    cais: 'Bales, baskets, a crocodile on a string. Somebody is counting in Tamil, somebody is swearing in Portuguese, and somebody has translated it.',
    bridge: 'The bridge is twenty paces long, and has forty shops on it. In the middle a woman sits on a box, and she is the reason why nobody gets any farther.',
    kopitiam: 'Red lamps, a round table, a steaming pot. A small god with a red face stands on a shelf and has been given an orange.',
    smith: 'It is dark, and in the dark something glows. The smith hits it, folds it, hits it. He counts under his breath, and you have the feeling that one ought not to interrupt.',
    paulo: 'The church stands quite alone up there in the wind. Below it lies the strait, and on it lie the ships, like crumbs on a blue cloth.',
  },
  market: { flag: 'portugal', sells: { pepper: 1, camphor: 1, sappan: 1, tin: 0.9, rattan: 0.7 }, guests: ['cloves', 'nutmeg', 'porcelain', 'silk'], wants: ['calico', 'chintz', 'incense', 'wine', 'copper'], greet: 'Mahal? You have already learned the word? Then I shall have to begin higher.' },
  tells: ['dragonteeth', 'fireflies', 'krakatoa', 'shwedagon', 'flordelamar'],
  idle: ['Four people are talking about the price of tin in four languages, and all of them have understood that it is too high.', '"In the river there is a dagger that will float one day", says a child. "Then he comes back." You both look for a while.', 'Somebody has opened a durian. A place forms round him.'],
  choices: { smith: craft('smith', 'folded', { label: 'Take the second hammer', title: 'Iron, and iron from the sky', icon: 'swords', hint: 'He strikes, and you strike in between', check: { skill: 'hand', study: 'relics', dc: 13, past: 'warrener', lean: 'curious' }, gift: 'kerispin', learn: ['relics', 3],
      win: 'He strikes, you strike, he strikes. After a hundred times you have stopped counting, and just then it works. The iron folds like dough. When he has etched it with lime juice, silver lines come out, like the rings of a tree or a chart of some coast. "Rain on water", says Awang. "That is its name. I do not choose it. I only look." He sticks a tiny one into your collar.', lose: 'He strikes, you strike, and then you strike him. It was only the hammer. He looks at the dent, says a verse over it, and sends you out to look for the floating dagger.',
      after: { label: 'Look at the river with him', hint: 'Every morning', title: 'Nothing is floating', text: 'You stand on the bank. A coconut, a sandal, a leaf. "Not today", says Awang. He does not seem to be sad about it.' } }),
    kopitiam: sayings({ house: 'kopitiam', key: 'pantun', speech: 'malay', icon: 'speech', title: 'Four lines', gift: null, learn: ['folk', 2], label: () => 'Play at verses with the table', hint: 'Two lines about anything, two lines that mean it', ask: 'How does it end?', wrong: 'They laugh, but kindly, and somebody fills up your bowl. "It rhymes in your head", says Aunt Lim. "Tomorrow perhaps in ours, too."',
      done: { label: 'Give them a verse of your own', hint: 'They hum along', text: 'Yours is about a barrel and a goose, and then suddenly it is about home. For a moment nobody says anything. That is applause, here.' },
      list: [['"Where do the leeches come from? From the ditch down to the rice..."', '"Where does love come from? From the eyes down to the heart."', ['"Where do the boots come from? They cost twice the price."', '"Where does the rain come from? From above, more than twice."'], 'The whole table says "aaah". It is the oldest one that there is, and everybody\'s grandmother has used it.'],
        ['"Two or three cats are running about, and one of them has stripes..."', '"Two or three girls I could go without. One of them I like."', ['"Two or three cats I should like to put out."', '"Four or five mice are playing the pipes."'], 'Aunt Lim turns the colour of the lamps. "My husband said that to me", she says. "He had a cat, too."'],
        ['"If there is a needle that has been mislaid, do not keep it in the drawer..."', '"If there is a word that I should not have said, do not keep it any more."', ['"If there is a needle, then there is a thread, and a hole in what I wore."', '"If you sit on it, you will know what a needle is for."'], '"With that one says goodbye", says Aunt Lim. "One says it on the last evening, to everybody. You may keep it."']] }) },
  goal: (T) => (!T.w.folded ? { text: 'Encik Awang needs somebody for the second hammer', building: 'smith' } : (T.w.pantun || 0) < 3 ? { text: 'At Aunt Lim\'s table they answer one another in verses', building: 'kopitiam' } : null),
};
