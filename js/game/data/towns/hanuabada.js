/**
 * Hanuabada on the south coast of New Guinea in 1590, "the great village", a town on legs in the sea. The streets are in js/city/hanuabada.js.
 * Real: the Motu, their women who make pots, and the hiri: each autumn the men sail two hundred miles west with tens of thousands of pots on lagatoi, rafts of several hulls with sails like crab claws, and come back half a year later with sago; Edai
 * Siabo, whom an eel, or a spirit in the shape of one, showed how to do it; the trade partners, who are inherited; the fasting of the captain; that Torres came along this coast in 1606. The people are invented.
 */
import { craft, sayings } from './east.js';
import { papua } from './moana.js';
const HOUSES = {
  jetties: { name: 'The First Jetty', prompt: 'Speak to the man on the ladder', icon: 'harbour', who: 'baditau', kind: 'quay', stock: [[14, 'Enough for the reef'], [28, 'Enough for the way west']], food: 'Yams, sago, bananas, wallaby, fish, and water from the inland people, against fish.', mend: 'Four hundred men who have just nothing to do because the wind is still wrong. Your ship has never been so clean.', hire: 'They look for the pots on board, and are relieved that there are none.', hands: 'They can sail a house' },
  potmarket: { name: 'The Pots in the Sand', prompt: 'Knock on one', icon: 'merchants', who: 'boio', kind: 'market' },
  longverandah: { name: 'The Verandah of the Uncles', prompt: 'Climb up', icon: 'tavern', who: 'vagi', kind: 'inn', sleep: 'Three nights over the water', nights: ['At high water somebody goes fishing from his bed.', 'Below you a pig is walking about in the mud, and is talking to itself.', 'On the hills the grass is burning in long lines, like writing.'], listen: 'What the uncles say' },
  clay: { theme: 'yard', name: 'The Potters\' Yard', prompt: 'Sit down where there is a place', icon: 'jar', who: 'geua' },
  lagatoi: { theme: 'yard', name: 'The Ship Made of Ships', prompt: 'Count the hulls', icon: 'shipyard', who: 'siabo' },
};
const PEOPLE = [
  { id: 'baditau', name: 'Morea', role: 'Has the longest ladder', building: 'jetties', look: papua({ coat: 0xb5402f, build: 'broad' }), lines: [
    { t: 'Why in the water? It is cool, there are no mosquitoes, and the people from the hills cannot swim. We trade with them. But at night one likes to know that they cannot swim.' },
    { t: 'In the next valley they speak another language, and in the one behind it another one. That is good. So each of them has got one to himself.' } ] },
  { id: 'boio', name: 'Boio', role: 'Sells what the others have made', building: 'potmarket', look: papua({ dress: 0xd9a23c, coat: 0xd9a23c }), lines: [
    { t: 'Knock on it. If it says "ting" it is for you. If it says "tock" it is for the people in the west. No. That was a joke. They would notice. They have been buying them for three hundred years.' } ] },
  { id: 'vagi', name: 'Uncle Vagi', role: 'Has been there eleven times', building: 'longverandah', look: papua({ coat: 0x7a4a2c, hair: 0xb8b0a4 }), lines: [
    { t: 'I have a friend over there. My father had his father, and my grandfather had his grandfather. We cannot speak with each other. We have invented a language for it. It has two hundred words, and a hundred of them are "sago".' },
    { t: 'When we are away the women do not cut their hair, and they do not wash. Then when the sail comes round the point... You have never seen so many people run into the water.' } ] },
  { id: 'geua', name: 'Geua', role: 'Makes a pot while you are asking how', building: 'clay', look: papua({ dress: 0x8a4a30, coat: 0x8a4a30, build: 'broad' }), lines: [
    { t: 'A stone inside, a paddle outside, and turn it. No wheel. What would I do with a wheel? I go round it myself.' },
    { t: 'Every one of them has my mark on it. If somebody in the west eats from it and it tastes good to him, then he shall know whom to thank.' } ] },
  { id: 'siabo', name: 'Siabo', role: 'Captain of the hiri this year. Has not eaten anything nice for three months', building: 'lagatoi', look: papua({ coat: 0xf0e6cc, hair: 0x2a2018 }), lines: [
    { t: 'I am not allowed to eat what I like, nor wash, nor sleep at my wife\'s. If I cheat the sail tears. So we have a very honest sail.' },
    { t: 'My forefather was fishing on the reef, and an eel took him by the hand, and pulled him into its cave, and only his feet were sticking out. When they had pulled him out he knew how it is done. It is all written down here, in the knots. He never did like eel after that.' } ] },
];
const pot = craft('clay', 'potted', { label: 'Take a lump of clay', title: 'A pot', icon: 'jar', hint: 'Stone inside, paddle outside', check: { skill: 'hand', study: 'folk', speech: 'motu', dc: 12, past: 'warrener', lean: 'curious' }, gift: 'hiripot', learn: ['folk', 3],
  win: 'Pat, turn, pat, turn. It gets thinner, and it gets a belly, and then a neck. Eleven women have stopped working, so as not to miss anything. It leans a little. "It is looking for somebody", says Geua. They burn it in an open fire, in an hour, with palm leaves, and when it is red they sprinkle something on it that hisses. Then you may scratch your mark on it. You think for some time. In the end it is a duck. In the west, half a year from now, somebody will ask who this is.', lose: 'Pat, turn, pat, thumb. It has a hole now. "That is a very good sieve", says Geua.',
  after: { label: 'Make one more', hint: 'Forty thousand are needed', title: 'Forty thousand and one', text: 'Yours still leans. But the women do not stop working any more when you make one. That is praise.' } });
const hiri = sayings({ house: 'lagatoi', key: 'hiri', label: (n) => (n ? 'Ask him what happens next' : 'Ask how one sails a house'), hint: 'He is glad to talk about something other than food', title: 'The hiri', icon: 'wind', ask: 'What do you say?', learn: ['globe', 2], speech: 'motu', gift: null,
  wrong: '"In that case we should have to eat the pots", says Siabo, and looks as if he had already thought about it.',
  list: [['"Forty thousand pots, and one gulf two hundred miles wide. She sails only before the wind. When do I start?"', 'When it blows steadily from the south-east, in autumn', ['When the pots are ready', 'When it is calm'], '"And when do I come home?" When it turns, you say, and blows from the north-west. He claps. "And until then I sit there and eat sago. For four months. Sago with sago."'],
    ['"Between us and the open sea lies the reef. It is morning, and I sail towards the sunrise. The water shines like a plate, and I see nothing. What do I do?"', 'Wait until the sun stands behind you', ['Send somebody ahead to swim', 'Go fast, so that it is over'], '"Dark blue is deep", he says, "green is a hand\'s breadth, brown is somebody\'s house. But one can see that only when the sun looks over one\'s shoulder. More people are drowned here by being in a hurry than by water."'],
    ['"Why do they not make their own pots? They have hands. And why do we not plant sago?"', 'Because then you would have no reason to go there', ['Because the clay there is bad', 'Because nobody has thought of it'], 'He is silent for a moment. "One does not say that aloud", he says. Then he grins. "They do have clay. My friend showed it to me. Very good clay. We covered it up again."']],
  done: { label: 'Help him to look at the wind', hint: 'He does it every morning', text: 'You both hold up a wet finger. "Not yet", says Siabo. His stomach says something as well.' } });
export const HANUABADA = {
  id: 'hanuabada', name: 'Hanuabada', theme: 'shore', speech: 'motu', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'Brown hills with grass on them, like Dorset in a dry year, and then a town that has gone bathing: rows of houses on legs, far out in the bay, and between them jetties like combs. Smoke is standing over the beach, from a hundred small fires. Then you see what is lying at the end of the longest jetty. It is a raft made of eleven boats, with a house on it, and with two sails that look like the claws of a crab as high as a church. A woman on the beach holds a pot out towards you, and knocks on it. It says "ting".',
    again: ['Somebody lets down a ladder. It is a good sign if they do it before you have shouted.', '"No sago?" they call. You have to say no each time.'],
    towed: 'Two dozen canoes push you, from behind, like a cow that does not want to go into the shed.',
    jetties: 'The boards are full of gaps, and beneath them the sea goes in and out. Children run across without looking. You look.',
    potmarket: 'Pots, pots, pots, the whole beach is full, red and round like a field of pumpkins. In between somebody is lying asleep, also quite round.',
    longverandah: 'Seven old men are looking out to sea. That is a job here. "He is steering too far to the left", says one, about a speck on the horizon.',
    clay: 'Pat-pat, pat-pat-pat. Sixty women, and each has a stone inside and a paddle outside. A town is being beaten into existence here every autumn.',
    lagatoi: 'Eleven tree trunks, hollow, lashed side by side, with a deck on top, a house at each end, and a wall of banana leaves all round. "She does not go fast", says Siabo. "But she goes there."',
  },
  market: { flag: 'lakatoi', sells: { hiripots: 1, shellmoney: 0.8, yams: 0.8, copra: 0.5 }, guests: ['pearls', 'trepang'], wants: ['knives', 'broadcloth', 'copper', 'pewter'], greet: 'Knock first, then buy. If you break it, it was yours the whole time.' },
  tells: ['coralwall', 'cassowary', 'kula', 'rainfaces'],
  idle: ['"The wind has turned", says one uncle. "No", says the other. They have been having this conversation since Easter.', 'A boy is steering a small raft with claws of leaves through a puddle. He too is fasting, he says, since breakfast.', 'A cockatoo is screaming in the voice of somebody\'s aunt. The aunt screams back.'],
  choices: { clay: pot, lagatoi: hiri },
  goal: (T) => ((T.w.hiri || 0) < 3 ? { text: 'At the end of the jetty lies a ship made of ships', building: 'lagatoi' } : !T.w.potted ? { text: 'Sixty women, and one free place', building: 'clay' } : null),
};
