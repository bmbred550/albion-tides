/**
 * Ayutthaya in 1589, the royal city of Siam, on an island made of rivers. The streets are in js/city/ayutthaya.js.
 * Real: the canals; the towers and gilded bells; the elephant kraal; the foreign quarters outside the walls; the fall to Pegu in 1569, and Prince Naresuan, who had been a hostage there,
 * declared Siam free in 1584, and beat back one siege after another. That he wagered on cocks in Pegu is a legend. The head in the roots at Wat Mahathat can be seen today, but it only got
 * there after 1767: in the game a fig has just begun with it. The people are invented.
 */
import { malay, craft } from './east.js';
import { roll, gain } from './look.js';
const HOUSES = {
  landing: { name: 'The Landing at the Elephant\'s Knee', prompt: 'Speak to the river pilot', icon: 'harbour', who: 'somchai', kind: 'quay', stock: [[14, 'Enough for the gulf'], [30, 'Enough for China and back']], food: 'Rice, of which there is more here than water, salted fish, mangoes, and small bananas that taste of roses.', mend: 'The ship goes into a side canal, and half a village sits down round her with little hammers.', hire: 'They put their hands together, and smile, and have already forgotten your name as well.', hands: 'They were soldiers against Pegu, and find the sea restful' },
  floating: { name: 'The Floating Market', prompt: 'Step into a boat', icon: 'merchants', who: 'mali', kind: 'market' },
  teak: { name: 'The Teak House', prompt: 'Take off your shoes, and go up', icon: 'tavern', who: 'boonmee', kind: 'inn', sleep: 'Three nights over the canal', nights: ['One sleeps on the floor, and it is as smooth as a table. A lizard on the ceiling says its own name seven times. That is lucky.', 'In the night an elephant walks past. One does not hear it. One hears that everything else has stopped.', 'At dawn somebody beats a gong, and the whole canal goes orange with monks.'], listen: 'What is said over the rice' },
  kraal: { theme: 'yard', name: 'The Elephant Kraal', prompt: 'Lean on the fence', icon: 'crew', who: 'khamsing' },
  mahathat: { name: 'The Temple of the Great Relic', prompt: 'Go in through the wall', icon: 'church', who: 'monk', kind: 'church', listen: { label: 'Look at the head in the tree', hint: 'It lies there, and smiles', title: 'The head and the fig', text: 'When the army of Pegu came in, somebody knocked it off, and it rolled as far as the wall. Nobody has dared to move it. This year a small fig has laid a root round it, like a scarf. "In a few hundred years it will be holding him properly", says the monk. "There is no hurry. He is quite comfortable."' }, box: { label: 'Stick on a leaf of gold', text: 'It is as thin as breath, and as large as your thumbnail. You press it on the knee of the statue. Ten thousand people have done the same. That is how he got so round.' } },
};
const PEOPLE = [
  { id: 'somchai', name: 'Somchai', role: 'Knows where the river was yesterday', building: 'landing', look: malay({ skin: 0xb07e52, coat: 0x2f4a6b, hose: 0x6a2430 }), lines: [
    { t: 'Sixty miles from the sea, and the tide still comes up to have a look. In October it all stands under water. Then we plough by boat.' },
    { t: 'All foreigners live outside the walls: Portuguese there, Japanese there, Chinese everywhere. The king likes to have you near, but not indoors.' } ] },
  { id: 'mali', name: 'Mali', role: 'Paddles, cooks and does sums, at the same time', building: 'floating', look: malay({ skin: 0xb07e52, dress: 0xe0a83a, coat: 0xe0a83a, hairStyle: 'short' }), lines: [
    { t: 'You smile first. Then you say your price. Then I smile. If one of us stops smiling, he has lost.' },
    { t: 'Everything here goes by water. My mother was born in this boat, and so was I. The soup is a little older.' } ] },
  { id: 'boonmee', name: 'Grandmother Boonmee', role: 'Sees to it that nobody steps on the threshold', building: 'teak', look: malay({ skin: 0xa87850, dress: 0x4f6a4a, coat: 0x4f6a4a, hair: 0xb9b2a6 }), lines: [
    { t: 'There is a small house on a pole in the garden. That one is for the spirit. He was here before us, and he likes sweet red things to drink. Nobody knows why.' },
    { t: 'Do not touch anybody on the head, do not point with your foot, do not shout. Otherwise you may do what you like.' } ] },
  { id: 'khamsing', name: 'Khamsing', role: 'Has been sitting on the same elephant for thirty years', building: 'kraal', look: malay({ skin: 0x9a6640, coat: 0x8a3a2c, build: 'broad' }), lines: [
    { t: 'When the prince was a boy in Pegu, their prince mocked him at a cockfight. "A slave\'s cock has won." "He can do more than that", said ours. "One could wager a kingdom on him." Later he did.' },
    { t: 'She is called Little Lotus. She weighs as much as your cannon, all of them. She is afraid of ducks.' } ] },
  { id: 'monk', name: 'The old monk', role: 'Sweeps', building: 'mahathat', look: malay({ skin: 0xa87850, coat: 0xd9822b, dress: 0xd9822b, trim: 0xd9822b, hairStyle: 'bald' }), lines: [
    { t: 'It has fallen, yes. Everything falls. We had just learned that by heart, and then somebody came and showed it to us.' },
    { t: 'You ask where the treasure is. Here people always ask that. Sweep a little. It helps.' } ] },
];
const befriend = craft('kraal', 'lotus', { label: 'Let the elephant look at you', title: 'Little Lotus', icon: 'crew', hint: 'Khamsing says that she decides', check: { skill: 'tongue', study: 'nature', dc: 13, past: 'fisher', lean: 'kind' }, gift: 'elephantbell', learn: ['nature', 3],
  win: 'You stand still, and hold out a sugar cane, and do not hold it out too far. The trunk comes, and does not take the cane at all. It blows into your collar, feels along your ear, goes through all your pockets, and finds a biscuit from Deptford. She thinks about it with her eyes shut. Then she lays the trunk on your shoulder. It is like having a relation. "Now you belong to her", says Khamsing, and unties the wooden bell.', lose: 'You step a little too near, and a duck comes round the corner at the same moment. When you have been pulled out of the canal Khamsing says that it was not meant personally.',
  after: { label: 'Bring her a biscuit', hint: 'She knows which pocket', title: 'The other pocket', text: 'She does not look at the sugar cane. She does not look at you either. She goes straight to the pocket. Behind her a line of young elephants is watching how it is done.' } });
const ride = (T) => { const { w, s } = T; if (!w.lotus || w.wild) return []; const wait = Math.floor(w.wildDay ?? -9) >= Math.floor(s.day);
  return [roll(T, 'kraal', { label: 'Go along when the wild ones are driven in', title: 'A hundred elephants, one gate', icon: 'crew', hint: wait ? 'Again tomorrow' : 'The whole town is sitting on the wall', disabled: wait, check: { skill: 'nerve', study: 'nature', dc: 14, past: 'player', lean: 'bold' },
    win: 'You sit behind Khamsing, and hold on to a rope, and then the forest comes out of the forest. It is grey, and makes the ground hum. Little Lotus walks quite slowly along beside it, as an aunt walks beside a school. She pushes one here, she pushes another one there, and then the gate falls, and it is quiet. In the dust stands a small one, and holds on to your foot.', lose: 'You sit behind Khamsing, and then you no longer do. Little Lotus stands over you, with four feet like four columns, until everything has gone by. Then she picks up your hat.',
    done: (ok) => { w.wildDay = s.day; if (!ok) return []; w.wild = 1; return gain(T, { fame: 14, morale: 6 }); } })]; };
export const AYUTTHAYA = {
  id: 'ayutthaya', name: 'Ayutthaya', theme: 'shore', speech: 'malay', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'For two days you have been going up a river the colour of tea with milk. Then the trees move apart, and a wall is standing in the water, and over the wall there is so much gold that the lookout puts a hand over his eyes. Three rivers go round the city like a sash. Some of the towers have no heads. Between them people are paddling to market, with umbrellas, and nobody is looking up.',
    again: ['Somchai puts his hands together. "The river has moved a little to the left", he says.', 'An elephant is standing in the water up to its ears, and is being scrubbed with a coconut.'],
    towed: 'Forty paddles, a man with a gong, and a boat with the head of a bird. They have been told not to laugh, and are nearly managing it.',
    landing: 'Steps go down into the brown water. On the lowest one a cat is fishing. On the highest one an official is writing down everything that you are wearing.',
    floating: 'It is a street, only the houses are going past. Soup, silk, a barber, a pig, a man who sells nothing but nutmeg graters. One stands still, and the market walks about in one.',
    teak: 'The house stands on red pillars, leans a little inwards, and has a roof like a hat pulled down on both sides. There is a draught from below. That is on purpose.',
    kraal: 'A fence of whole trees, as high as a house. Inside, forty elephants are standing about, and are doing what people do at a christening.',
    mahathat: 'Rows of seated figures along the wall, and many are headless. They go on sitting. In the middle there is a tower like an ear of maize, and swallows live in it.',
  },
  market: { flag: 'siam', sells: { sappan: 1.1, birdnests: 0.7, tin: 0.8, rice: 1 }, guests: ['porcelain', 'silk', 'camphor'], wants: ['calico', 'chintz', 'copper', 'saltpetre', 'incense', 'cloves'], greet: 'You are smiling already? Good. Hold it like that until we are done.' },
  tells: ['chamtowers', 'halong', 'angkor', 'shwedagon'],
  idle: ['"The prince is back from Pegu", says somebody, "and he has brought the war along, but this time the other way round."', 'A Japanese with two swords is buying one banana, with great dignity.', 'Two boats have run into each other. Both of the women apologise, for a quarter of an hour.'],
  choices: { kraal: (T) => [...befriend(T), ...ride(T)] },
  goal: (T) => (!T.w.lotus ? { text: 'There is somebody at the elephant kraal who would like to look at you', building: 'kraal' } : !T.w.wild ? { text: 'The wild elephants are being driven in', building: 'kraal' } : null),
};
