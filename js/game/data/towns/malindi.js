/**
 * Malindi in 1588, the friendly town of the Zanj coast. The streets are in js/city/malindi.js.
 * Real: the quarrel with Mombasa, the welcome that Vasco da Gama had here in April 1498, and the pilot whom he was given; coral houses with carved doors, plates from China set in the
 * walls; the proverbs, which are still said. The people are invented. Cloths with a printed sentence are of a later time.
 */
import { zanj, bench, sayings } from './east.js';
const HOUSES = {
  pwani: { name: 'The Beach of the Sewn Boats', prompt: 'Speak to the man on the beach', icon: 'harbour', who: 'juma', kind: 'quay', stock: [[14, 'Enough for the coast'], [30, 'Enough for India, if the wind is kind']], food: 'Oranges, coconuts, goats, millet, and a sheep that was meant as a present and is now looking at you reproachfully.', mend: 'They sew up what can be sewn, and shake their heads over the nails.', hire: 'They come aboard with a mat, a cooking pot and a cousin.', hands: 'They have all been to India. One of them on foot, he says' },
  pilots: { theme: 'shore', name: 'The Pilots\' Bench', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'shali' },
  soko: { name: 'The Market Under the Mangoes', prompt: 'See what there is', icon: 'merchants', who: 'zuhura', kind: 'market' },
  baraza: { name: 'The Stone Bench', prompt: 'Sit down on the bench', icon: 'tavern', who: 'mzee', kind: 'inn', sleep: 'Three nights in a coral house', nights: ['The bed is as high as a table, and has a net, and the sea goes in and out all night like somebody looking for something.', 'A rooster, a call to prayer, another rooster. By then you have already had two cups of something with ginger in it.', 'It rains for an hour, and everybody goes out to stand in it.'], listen: 'What is said on the bench' },
  maneno: { theme: 'yard', name: 'The House of Sentences', prompt: 'Read what is on the cloths', icon: 'cloth', who: 'mwana' },
};
const PEOPLE = [
  { id: 'juma', name: 'Khamis', role: 'Counts the boats', building: 'pwani', look: zanj({ coat: 0x2f6f7a, build: 'broad' }), lines: [
    { t: 'You came round from behind? All the way round Africa, only so as not to have to speak to the Turks? That is the longest sulk I have ever heard of.' },
    { t: 'A nail rusts, and then it is angry with the wood. A cord gets wet, and holds on tighter. Which of the two would you marry?' },
    { t: 'When they shout "kushoto", you go to the left. When they shout "kulia", you go to the right. When they stop shouting, you jump.' } ] },
  { id: 'shali', name: 'Shali', role: 'Knows all the pilots', building: 'pilots', look: zanj({ coat: 0xf0ead8, trim: 0x2f5f3f, hatStyle: 'cap', hat: 0xf4efe0, beard: 'full', hair: 0x8a8378 }), lines: [
    { t: 'Ninety years ago somebody from here showed the bearded ones the way to India. Since then everybody in this street has been his grandson. He must have been a busy man.' },
    { t: 'If a pilot tells you that he can go at any time, then ask him where his boat is. It is always just being mended.' },
    { t: 'The wind is called kusi when it goes, and kaskazi when it comes back. Those two have never met.' } ] },
  { id: 'zuhura', name: 'Zuhura', role: 'Sells oranges and opinions', building: 'soko', look: zanj({ dress: 0xe0a83a, coat: 0xe0a83a, hatStyle: 'hood', hat: 0xb5402f }), lines: [
    { t: 'He was afraid that the oranges were poisoned, your da Gama. Then he ate eleven of them.' },
    { t: 'That plate in the wall is from China. If there is poison in the house, it cracks. It has never cracked. But my mother-in-law no longer comes to dinner.' } ] },
  { id: 'mzee', name: 'Mzee Athumani', role: 'Sits', building: 'baraza', look: zanj({ coat: 0xd8c8a0, hair: 0xd8d4c8, beard: 'full', hatStyle: 'cap', hat: 0xf4efe0 }), lines: [
    { t: 'This bench was built into the house, so that nobody can say that he was only passing.' },
    { t: 'With Mombasa we have been quarrelling for three hundred years. Nobody remembers what about. But it would be a pity to stop now.' },
    { t: 'Karibu. That means: come nearer. No, nearer. There is somebody on the other side as well.' } ] },
  { id: 'mwana', name: 'Bi Mwana', role: 'Writes sentences on cloth', building: 'maneno', look: zanj({ dress: 0xb5402f, coat: 0xb5402f, hatStyle: 'hood', hat: 0xf0ead8 }), lines: [
    { t: 'If I am angry with my husband I do not say anything. I put on the cloth where it says so.' },
    { t: 'A good sentence must be so short that one can read it while somebody is walking away.' } ] },
];
const words = sayings({ house: 'maneno', key: 'cloths', icon: 'cloth', title: 'What the cloth says', speech: 'swahili', label: (n) => (n ? 'Look at the next cloth' : 'Ask what the cloths say'), hint: 'She holds one up, and waits', ask: '"Well?" says Bi Mwana. "What does it mean?"', wrong: 'She laughs so much that she has to put down the brush. "That would be a good one too", she says, "but I would not be able to go out in it." You may guess again tomorrow.', gift: 'leso', learn: ['folk', 2], list: [
  ['On a red cloth, in white: "Haraka haraka haina baraka." Outside somebody is running after a goat, and falls.', 'Hurry, hurry has no blessing', ['A goat is a blessing', 'Red suits everybody'], '"Hurry, hurry has no blessing", says Bi Mwana. "The goat is standing over there, by the way. It has been waiting for him."'],
  ['On a yellow cloth: "Haba na haba hujaza kibaba." A small girl is carrying water in a coconut shell to a very large jar, and it is nearly full.', 'Little by little fills the measure', ['Too much water spoils the soup', 'Send your children out early'], '"Little by little fills the measure", she says. "So it is with languages. You have already got the bottom wet."'],
  ['On a blue cloth: "Asiyesikia la mkuu huvunjika guu." An old man is calling to a boy on a roof. The boy waves.', 'Who does not listen to the old ones breaks his leg', ['The young ones see further', 'Do not shout at people on roofs'], 'There is a noise outside. "Who does not listen to the old ones breaks his leg", says Bi Mwana. "It is only the ankle. He was lucky. Think of that when a pilot shouts at you."'],
], done: { label: 'Help her to stir the dye', hint: 'You get blue hands, and hear the news', text: 'You stir. She tells you about everybody who goes past, and what each of them ought to be wearing. Your hands stay blue as far as Mombasa.' } });
export const MALINDI = {
  id: 'malindi', name: 'Malindi', theme: 'shore', speech: 'swahili', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A white town stands on a long green bay, with coconut palms over the walls. A boat is coming out before the anchor is down, and in it sit a man with a trumpet as long as himself, and a sheep. They have been friendly to strangers here for ninety years. It annoys Mombasa.',
    again: ['The man with the trumpet is there again. The sheep has been spared.', '"You are late", they say. "The wind was here yesterday."'],
    towed: 'Two sewn boats bring you in, in the evening, and nobody says a word about it until you have eaten.',
    pwani: 'Boats lie on the sand like sleeping fish. Not one of them has a nail in it. A boy is stuffing a seam with coconut hair, and sings to it.',
    pilots: 'A bench in the shade, a jar of water, and a view of the whole sea. Here sit those who know the way to India, those who say so, and those who like the shade.',
    soko: 'Oranges, limes, copal, rope, and cloth from Cambay. Before anybody says a price one is asked how one has slept.',
    baraza: 'A bench of white coral runs along the front of the house. Inside it is dark and cool. In the wall there are little arches, one above another, with nothing in them but one blue plate.',
    maneno: 'Cloths hang across the yard on lines, red, yellow and blue, and on each of them there is one sentence. When the wind blows, the whole house is talking.',
  },
  market: { flag: 'zanj', sells: { copal: 0.7, coir: 0.9, dates: 0.4 }, guests: ['ambergris', 'incense'], wants: ['calico', 'broadcloth', 'copper', 'tin', 'knives'], greet: 'Have you slept well? And the ship, has she slept well? Good. Then we can begin.' },
  tells: ['gamapillar', 'sewnship', 'moonfire', 'landtortoise', 'silenttown'],
  idle: ['"He is not going to India", somebody says of a man on the beach. "He has been going to India for eleven years."', '"Pole pole", says everybody, and fans himself.', 'A dhow comes in from Muscat, and half the town knows what her cook is called.'],
  choices: { pilots: bench('india'), maneno: words },
  goal: (T) => (!T.G.pilot() && !T.s.monsoon.crossings ? { text: 'Some men are sitting in the shade, and looking at the sea', building: 'pilots' } : (T.w.cloths || 0) < 3 ? { text: 'Bi Mwana has a sentence for you, one a day', building: 'maneno' } : null),
};
