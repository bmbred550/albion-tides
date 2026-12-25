/**
 * Ternate in 1589, a fire mountain with a sultan at its foot, and with cloves. The streets are in js/city/ternate.js.
 * Real: Sultan Babullah, who drove the Portuguese out of their fort in 1575, after they had murdered his father; Francis Drake, who came here in November 1579, bought six tons of cloves, and threw three
 * of them overboard when he ran on a reef; the present sultan, Said; Tidore on the other side of the water, with whom one is always at war and always related. The uncollected bag, and the people, are invented.
 */
import { malay, craft } from './east.js';
import { gain } from './look.js';
const HOUSES = {
  jetty: { name: 'The Clove Landing', prompt: 'Speak to the lord of the landing', icon: 'harbour', who: 'kimelaha', kind: 'quay', stock: [[14, 'Enough for the islands'], [30, 'Enough for the way home, in sago']], food: 'Sago, baked in flat bricks that keep for ten years, almonds, tuna, and bananas roasted in ash.', mend: 'They tie her together where she has come apart. It is what they do with everything, and it holds.', hire: 'They have paddled in the war boats, and find it odd that ours do not move when one sings.', hands: 'They can smell land, and tell which one' },
  spice: { name: 'The Mats Under the Almond Tree', prompt: 'See what is drying', icon: 'merchants', who: 'boki', kind: 'market' },
  longhouse: { name: 'The Rowers\' House', prompt: 'Go in, there is no door', icon: 'tavern', who: 'mama', kind: 'inn', sleep: 'Three nights under the mountain', nights: ['The mountain grumbles, and somebody grumbles back, and turns over.', 'The whole house smells of cloves, and so do the sheets, the soup, and by the third day you.', 'At night there is a red spot up there in the clouds, like the pipe of somebody who cannot sleep.'], listen: 'What the rowers say' },
  drake: { theme: 'yard', name: 'The Store of Forgotten Things', prompt: 'Ask about Tuan Drake', icon: 'jar', who: 'juru' },
  sigi: { name: 'The Sultan\'s Mosque', prompt: 'Sit down by the well', icon: 'church', who: 'imam', kind: 'church', listen: { label: 'Look up into the roof', hint: 'Seven roofs, and no nail', title: 'Twelve posts', text: 'Twelve posts carry it, one from each of the clans, and they are tied and not nailed. When the mountain shakes, it all sways, and creaks, and stands. "Over there the Portuguese built in stone", says the imam, and points at the fort. One side of it is missing. "Stone does not like to be contradicted."' }, box: { label: 'Give something for the widows of the rowers', text: 'The box is a nutshell, larger than your head. Nobody knows on which island such nuts grow. They come over the sea.' } },
};
const PEOPLE = [
  { id: 'kimelaha', name: 'The Kimelaha', role: 'Lord of the landing, and a cousin of everybody', building: 'jetty', look: malay({ skin: 0x8a5a3c, coat: 0x8a2a24, hatStyle: 'cap', hat: 0xe0a83a, build: 'broad' }), lines: [
    { t: 'Over there is Tidore. It is one hour by boat. We have been at war with them for two hundred years. My wife is from there. My mother, too.' },
    { t: 'The Portuguese had the fort for fifty years. They asked the old sultan to dinner, and stabbed him. For five years his son sat before the walls, and let nobody touch a woman or a child. Then he let them all go home. That was Babullah.' },
    { t: 'You are Flemish? Pity. We once had an Englishman here, and we have got something of his.' } ] },
  { id: 'boki', name: 'Boki Nukila', role: 'Turns the cloves', building: 'spice', look: malay({ skin: 0x8a5a3c, dress: 0xb5402f, coat: 0xb5402f, hairStyle: 'bun' }), lines: [
    { t: 'Pink when one picks them, brown when they are done. If it breaks and the oil comes out, it is good. If it bends, it is from Tidore.' },
    { t: 'We never eat them. One puts them in the mouth when one has to go before the sultan. All the rest is for people who have bad meat.' } ] },
  { id: 'mama', name: 'Mama Ngofa', role: 'Cooks for a hundred and twenty paddles', building: 'longhouse', look: malay({ skin: 0x7a4c30, dress: 0x4f6a4a, coat: 0x4f6a4a, hairStyle: 'bun', build: 'broad' }), lines: [
    { t: 'You bake the sago once a year, and then you dip it in something for a year. If you drop it, mind your foot.' },
    { t: 'When the mountain throws stones, we go to Tidore, to the enemy. They have the beds ready.' } ] },
  { id: 'juru', name: 'Juru Tulis', role: 'Keeps what others have left behind', building: 'drake', look: malay({ skin: 0x9a6640, coat: 0x2f4a6b, hatStyle: 'cap', hat: 0x2b2622 }), lines: [
    { t: 'He sat there, on that box. Red beard, short legs. He had trumpets blown at dinner. The old sultan liked that so much that he had himself towed behind your boat, to hear better.' },
    { t: 'Six tons he paid for. Then he sailed onto a rock, and threw half of them into the sea. For weeks the fish tasted of Christmas.' } ] },
  { id: 'imam', name: 'The Imam', role: 'Hears the mountain first', building: 'sigi', look: malay({ skin: 0x8a5a3c, coat: 0xf4efe0, hatStyle: 'cap', hat: 0xf4efe0, beard: 'full', hair: 0xd9d2c6 }), lines: [
    { t: 'God has given us five islands with cloves on them, and then He has given us neighbours. One must see it as a whole.' } ] },
];
const bag = craft('drake', 'bag', { label: 'Ask for Tuan Drake\'s bag', title: 'Not collected', icon: 'jar', hint: 'Juru Tulis wants to be sure', check: { skill: 'wits', study: 'folk', speech: 'malay', dc: 13, past: 'merchant', lean: 'curious' }, gift: 'clovering', learn: ['folk', 3],
  win: 'He asks you three things. How tall? Up to here. What did he always have with him? A drum. What did he say when he ran on the rock? You think about it, and then you say it, in English, with the right expression. Juru Tulis puts down his pen. "Exactly that", he says. He climbs up to the top shelf, and there it is, between a wooden leg and a Portuguese wig: a small bag, and a tag on it. For ten years he has dusted it every Friday. "You know him", he says. "Then you can take it along to him. There is no charge."', lose: 'He asks you three things. How tall? Very tall, you say, a hero. Juru Tulis shuts the book. "Then it was somebody else", he says.',
  after: { label: 'Look at the other shelves', hint: 'Each of them has a tag', title: 'Somebody will come', text: 'A wooden leg. A wig. Half a chess set. A letter to a lady in Évora, never sent. "Somebody will come", says Juru Tulis, and dusts the leg.' } });
const tell = (T) => (!T.w.bag || T.w.told ? [] : [{ label: 'Tell them what became of him', icon: 'speech', hint: 'The whole house has been wanting to know', run() { T.w.told = 1; T.G.practise('malay', 3); T.back('drake', 'What became of him', 'He got home, you say. With one ship out of five, and the queen went on board and made him a knight. Later he burned the King of Spain\'s beard for him. That has to be explained. When it has been explained they laugh until somebody falls off the wooden leg. "And the cloves?" asks an old rower. You say that people at home put them into apples. It gets quiet. "Into apples", says the rower. He will be thinking about that for a long time.', gain(T, { fame: 6, morale: 8 })); } }]);
export const TERNATE = {
  id: 'ternate', name: 'Ternate', theme: 'shore', speech: 'malay', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'You smell it before you see it. Then there is a mountain standing in the sea, quite alone, smoking, and round its foot like the brim of a hat runs a strip of land with a town on it. That is all. For this strip Magellan sailed round the world. A war boat comes out to you, with a hundred paddles and two rows of men on each side out over the water, and they are singing. In the stern sits somebody under a yellow umbrella, and is eating a banana.',
    again: ['"The Fleming who knows Englishmen", calls the Kimelaha. He winks, with his whole face.', 'The mountain blows a ring, and the children clap.'],
    towed: 'A hundred paddles pull you in, singing. It would have been worth getting into trouble just for that.',
    jetty: 'Baskets, baskets, baskets. Everything is brown and smells of a tooth being pulled. A cannon with a Portuguese coat of arms is being used to tie up goats.',
    spice: 'On the mats lie cloves, acres of them, and barefoot women walk through them and turn them over with their toes. It makes a sound like very small rain.',
    longhouse: 'The house is as long as a war boat, and has a hundred and twenty sleeping places, because that is how many there are in a boat. One lies in the same order as one rows.',
    drake: 'A roof, four walls, and shelves up to the top. On each thing there hangs a tag, and on each tag there stands who has forgotten it, and when. A very neat small man looks at you over his spectacles, which somebody has also forgotten.',
    sigi: 'A roof on a roof on a roof, all of palm leaf, and a well in front of it. The mountain looks over its shoulder.',
  },
  market: { flag: 'malay', sells: { cloves: 0.8, sago: 1, rattan: 0.8, coir: 0.7 }, guests: ['nutmeg', 'sandalwood', 'birdnests'], wants: ['calico', 'chintz', 'knives', 'copper', 'porcelain'], greet: 'Bend it. If it breaks, it is ours. If it bends, then go over there, and complain to my mother-in-law.' },
  tells: ['banda', 'afoclove', 'paradisebird', 'komododragon'],
  idle: ['Two old rowers are discussing the war with Tidore. One of them is from Tidore.', '"When the mountain smokes to the left there will be guests", says a woman. It smokes to the left. She looks at you, and puts on more rice.', 'A cockatoo is saying something in Portuguese. Nobody translates it.'],
  choices: { drake: (T) => [...bag(T), ...tell(T)] },
  goal: (T) => (!T.w.bag ? { text: 'Somebody has been keeping something for Francis Drake', building: 'drake' } : !T.w.told ? { text: 'They would like to know what became of Drake', building: 'drake' } : null),
};
