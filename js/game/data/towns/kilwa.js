/**
 * Kilwa in 1588: once the richest town of the coast, now a large quiet one. The streets are in js/city/kilwa.js.
 * Real: the Great Mosque with its domes, the coins with a rhyme on them, the gold trade of Sofala, the Portuguese raid of 1505. A friar wrote that in 1587 raiders killed most of the
 * townspeople; how many is not known. The people are invented.
 */
import { zanj, bench, sayings } from './east.js';
const HOUSES = {
  gati: { name: 'The Old Water Gate', prompt: 'Speak to the gatekeeper', icon: 'harbour', who: 'makame', kind: 'quay', stock: [[12, 'Enough for the next town'], [28, 'Enough for a long way']], food: 'Millet, dried octopus and coconuts. There is not much of it, and they give you the best.', mend: 'Three old men, one good saw. They used to build ships here for two hundred people.', hire: 'They come aboard quietly, and look back only once.', hands: 'Anywhere would do, they say' },
  pilots: { theme: 'shore', name: 'The Pilots\' Bench', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'hamadi' },
  soko: { name: 'What Is Left of the Market', prompt: 'See what there is', icon: 'merchants', who: 'asha', kind: 'market' },
  msikiti: { name: 'The Mosque with Sixteen Domes', prompt: 'Go in, without your shoes', icon: 'moonstar', who: 'khatibu', kind: 'church', listen: { label: 'Sit down under the domes', hint: 'It is the coolest place on the island', title: 'Under the domes', text: 'Every sound that you make goes up, turns round in the dome, and comes back to you a little better than it was. You sit there until you have run out of sounds.' }, box: { label: 'Give something for the roof', text: 'One dome has a crack in it. The old man lays your coin in the crack, looks up at it, and takes it out again. "For later", he says.' }, read: { label: 'Read the writing over the niche', hint: 'It is cut into coral', study: 'folk', speech: 'arabic', dc: 12, win: 'It is a list of those who gave money, and what for: a lamp, a well, a dome. The last line says: "And one who does not want to be named." You like that one best.', lose: 'You get as far as the lamp.' } },
  sarafu: { theme: 'yard', name: 'The House of the Mint', prompt: 'Look at the coins', icon: 'coin', who: 'bimkubwa' },
};
const PEOPLE = [
  { id: 'makame', name: 'Makame', role: 'Keeper of the gate', building: 'gati', look: zanj({ coat: 0x8a6a42, hair: 0x8a8378, beard: 'short' }), lines: [
    { t: 'There used to be a toll here. Now I say: come in, there is room.' },
    { t: 'Ibn Battuta was here, and he wrote that we were one of the most beautiful towns in the world. That was two hundred and fifty years ago. We have not touched anything since.' },
    { t: 'You must not mind the silence. Last year people came from the south. There are not many of us now. But we are here.' } ] },
  { id: 'hamadi', name: 'Hamadi', role: 'Mends nets beside the pilots', building: 'pilots', look: zanj({ coat: 0x2f6f7a }), lines: [
    { t: 'From here you cannot get to India in one wind. First to Malindi, and then across. My grandfather always said so, and he always arrived late.' },
    { t: 'Kushoto is left and kulia is right. "Kula" means to eat, and that is why we hold the spoon in the right hand. Now you will never forget it.' } ] },
  { id: 'asha', name: 'Asha', role: 'Sells what there is', building: 'soko', look: zanj({ dress: 0x4f7a42, coat: 0x4f7a42, hatStyle: 'hood', hat: 0xe0a83a }), lines: [
    { t: 'All the gold of Sofala went through this market, once. Today I have mats.' },
    { t: 'They are very good mats.' } ] },
  { id: 'khatibu', name: 'The Khatib', role: 'Sweeps sixteen domes', building: 'msikiti', look: zanj({ coat: 0xf4efe0, trim: 0x2f5f3f, hatStyle: 'cap', hat: 0xf4efe0, hair: 0xd8d4c8, beard: 'full' }), lines: [
    { t: 'You may come in. God has room, and today so have we.' },
    { t: 'The domes are made of coral. They were once alive, down there. Now they listen.' } ] },
  { id: 'bimkubwa', name: 'Bi Mkubwa', role: 'Daughter of the last minter', building: 'sarafu', look: zanj({ dress: 0x6a2430, coat: 0x6a2430, hatStyle: 'hood', hat: 0x2b2622, hair: 0xb9b2a6, build: 'broad' }), lines: [
    { t: 'Other people put their face on their money. Our sultans wrote poems on theirs. It was harder to spend, and nicer to be poor.' },
    { t: 'The one whom they called the Father of Gifts gave a beggar his own clothes, and ten slaves, and an elephant\'s tooth. The beggar did not know where to put it all.' } ] },
];
const coins = sayings({ house: 'sarafu', key: 'coins', icon: 'coin', title: 'A coin with a rhyme', speech: 'swahili', label: (n) => (n ? 'Look at the next coin' : 'Ask about the coins'), hint: 'She covers up one side with her thumb', ask: '"On the other side is the other half of the rhyme", says Bi Mkubwa. "What do you think it says?"', wrong: '"That would rhyme", she says, "but he was not that sort of sultan." She puts the coin back. Tomorrow she will take out another.', gift: 'zanjcoin', learn: ['relics', 2], list: [
  ['A copper coin, as thin as a leaf. On the front stands: "Ali son of al-Hasan..."', '"...trusts in the Bounteous, the One"', ['"...owes nothing to anyone"', '"...has a bigger ship than your son"'], 'She turns it over. "He trusts in God", she says, "and not in the price of gold. That was clever of him. The price has gone, and he is still here, in my hand."'],
  ['A larger one. "Al-Hasan son of Sulaiman, the Father of Gifts..."', '"...may his good fortune last"', ['"...please give it back"', '"...counted twice, and passed"'], '"May his good fortune last", she reads. "It lasted for twenty years. That is a great deal, for good fortune."'],
  ['The last one is quite worn. One can only read one word: "...remember..."', 'You cannot know. It has been worn away', ['"Remember to pay the toll"', '"Remember the great flood"'], '"That is right", says Bi Mkubwa. "Everybody else has guessed." She looks at the coin for a while. Then she lays a different one into your hand, and closes it.'],
], done: { label: 'Look through the box with her', hint: 'There are still a great many of them', text: 'You sort them, by sultans, on a mat. Now and then she laughs, and tells you what he did. There were some who did nothing at all. "Those were the good years", she says.' } });
export const KILWA = {
  id: 'kilwa', name: 'Kilwa', theme: 'shore', speech: 'swahili', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The harbour could hold a hundred ships. There are four canoes in it. Behind them rises a town of grey coral, much too large for the people who come down to the water to look at you. There are perhaps forty of them. They have put on their good clothes for it.',
    again: ['They remember your name, and that of your cook.', 'There is smoke from a few more roofs than last time.'],
    towed: 'Four canoes tow you in, and that is all of the canoes that there are.',
    gati: 'An arch as high as a mast, with steps down to the water, worn hollow in the middle. A cat is sitting on the toll table.',
    pilots: 'A bench for twenty people. Three are sitting on it, with a good deal of room between them, out of habit.',
    soko: 'The market square is as large as that at Lisbon. In one corner of it, in the shade, there are nine baskets.',
    msikiti: 'Sixteen domes, thirty pillars, each cut from one piece of coral. The light comes in sideways, and lies down on the mats.',
    sarafu: 'A small house with a very thick door. Inside there is a box, a mat, and a woman who has got time.',
  },
  market: { flag: 'zanj', sells: { copal: 0.6, coir: 0.8, dates: 0.3 }, guests: ['ambergris', 'golddust'], wants: ['calico', 'knives', 'copper', 'stockfish', 'pewter'], greet: 'Everything that you see here is for sale, except for the cat. The cat was here before us.' },
  tells: ['husuni', 'moonfire', 'mozfort', 'gamapillar', 'dodo'],
  idle: ['"When I was small one could not hear the sea in this street", says Makame. "Now one hears it quite well."', 'Somebody is building a wall. It is only a small one, but everybody has come to look at it.', 'Two girls are playing at being sultan. The smaller one is giving everything away.'],
  choices: { pilots: bench('india'), sarafu: coins },
  goal: (T) => ((T.w.coins || 0) < 3 ? { text: 'There is money in Kilwa that rhymes', building: 'sarafu' } : null),
};
