/**
 * Humåtak on Guam in 1590, the bay with the brook where the galleons from Acapulco take on water. The streets are in js/city/humatak.js.
 * Real: the houses on latte stones; the proas, the fastest boats in the world, sailing with either end first; Magellan, who landed here in March 1521, starving, had a boat stolen from him, burnt a village, and
 * called these the Islands of Thieves; that the galleons call here every year, and that people swim out with coconuts and wish to have iron; the half moons of clam shell; the matriarchs. The people are invented.
 */
import { craft } from './east.js';
import { chamoru } from './moana.js';
import { gain } from './look.js';
const HOUSES = {
  brook: { name: 'The Mouth of the Brook', prompt: 'Speak to the lord of the water', icon: 'harbour', who: 'ulitao', kind: 'quay', stock: [[14, 'Enough for the Carolines'], [36, 'Enough for the long way']], food: 'Rice, breadfruit, dried fish, and coconuts to stand on.', mend: 'They caulk her with breadfruit gum and lime. It smells good, and it outlasts tar.', hire: 'They come aboard over the bow, dripping, and ask why she is so slow.', hands: 'They can swim to Rota' },
  shade: { name: 'The Boat Shed', prompt: 'See what they are trading', icon: 'merchants', who: 'dalai', kind: 'market' },
  hearth: { name: 'The Long Hearth', prompt: 'Sit down where there is smoke', icon: 'tavern', who: 'nana', kind: 'inn', sleep: 'Three nights on a mat, with the sea underneath', nights: ['The rain comes, says what it has to say, and goes.', 'Somebody sings a line, and somebody answers from the other house, and it goes on like that until one of them has nothing more to say. It is a contest. You were the subject.', 'You are woken by the roosters. All of them.'], listen: 'What they sing' },
  latte: { theme: 'yard', name: 'The House on the Stones', prompt: 'Greet the navigator', icon: 'globe', who: 'kepuha' },
  proayard: { theme: 'yard', name: 'The Yard of the Flying Boats', prompt: 'Look at a boat with no bow', icon: 'shipyard', who: 'matua' },
};
const PEOPLE = [
  { id: 'ulitao', name: 'Gadao', role: 'Lord of the brook', building: 'brook', look: chamoru({ coat: 0xb5402f, build: 'broad' }), lines: [
    { t: 'You may drink. The one from Castile drinks here every year as well. We have been letting him for twenty-five years, and he believes that it belongs to him.' },
    { t: 'The first one came with three ships, and all of them had swollen gums. We took one of his small boats. He had taken our coconuts, and here one gives something back. So he burnt forty houses. Then he wrote that we were thieves.' },
    { t: 'Iron. If you have iron we are friends. If you have no iron we are friends as well, only more slowly.' } ] },
  { id: 'dalai', name: 'Dålai', role: 'Trades, and weighs with her eyes', building: 'shade', look: chamoru({ dress: 0xc98a3c, coat: 0xc98a3c }), lines: [
    { t: 'The mats are my mother\'s. She does not make them for anybody. She has looked at you from up there, and has nodded, so you can have two.' },
    { t: 'The one from Castile once gave us a barrel full of rice. On top. Underneath there was sand. We tell our children about that when they do not want to go to sleep.' } ] },
  { id: 'nana', name: 'Nåna Famagu\'on', role: 'Has the last word here', building: 'hearth', look: chamoru({ dress: 0x7a4a2c, coat: 0x7a4a2c, hair: 0xb8b0a4, build: 'broad' }), lines: [
    { t: 'With us the land comes from the mother. The men may talk about it. That does no harm.' },
    { t: 'Eat. You are as thin as Magellan. He had been eating the leather off his masts. We had never seen anybody who wept over a banana.' } ] },
  { id: 'kepuha', name: 'Tåta Kepuha', role: 'Navigator. He has been to places that are not on your chart', building: 'latte', look: chamoru({ coat: 0xf0e6cc, hair: 0xd9d2c6, beard: 'short' }), lines: [
    { t: 'You sail by looking at a needle in a box. I sail by staying where I am. The canoe stands still, and the islands go by. When the right star stands over the right island, then I get out.' },
    { t: 'The Carolines are strung on the stars like fish on a line. Under the rising of the Great Bird lies one, under the Seven another. One only has to know the song. It has three hundred verses.' },
    { t: 'The stones? They lift the house up out of the damp, and the damp out of the house. But above all my grandfather\'s grandfather put them up, and he lies underneath. So we still live together.' } ] },
  { id: 'matua', name: 'Matå\'pang', role: 'Builds boats, and laughs at yours', building: 'proayard', look: chamoru({ coat: 0x9a7a4c, build: 'broad' }), lines: [
    { t: 'One side is round, and the other flat. That is so that she wants to go to windward. Yours is the same on both sides. That is why she wants nothing.' },
    { t: 'Which is the front? That depends on where you want to go.' } ] },
];
const race = craft('proayard', 'raced', { label: 'Sail with him once round the island', title: 'The flying proa', icon: 'wind', hint: 'Bail, sit out on the outrigger, and do not ask how fast', check: { skill: 'nerve', study: 'globe', speech: 'chamoru', dc: 13, past: 'fisher', lean: 'bold' }, gift: 'sinahi', learn: ['globe', 3],
  win: 'She does not lie in the water, she lies on it. You sit out on the outrigger, over nothing, and Matå\'pang steers with one foot, and eats. At the southern point he does not turn round. He carries the sail from one end to the other, and the stern is the bow, and off she goes again. Before noon you are back. You throw the log once, for London, and nobody there will believe it, so you write down only half: twenty miles in the hour. Tåta Kepuha has been watching. He takes something from his neck, and hangs it round yours.', lose: 'You sit on the wrong side. It is a small mistake, and one makes it only once. They fish you out, and your hat a little later.',
  after: { label: 'Lend him a hand with the lashings', hint: 'There is not one nail in her', title: 'Coconut string', text: 'He pulls, you hold your finger on it. "The Spaniard asked me what would happen if a string broke", he says. "I said: then I tie it again. And what does he do if a nail breaks?"' } });
const tale = (T) => [{ label: 'Ask how one sails without a needle', icon: 'moonstar', hint: T.w.stars ? 'He begins again at the beginning. One does' : 'He lays pebbles in a ring', run() { T.G.practise('chamoru', 2); T.w.stars = 1; T.G.learn('globe', 1); T.back('latte', 'The ring of pebbles', 'He lays thirty-two pebbles in a ring, and a leaf in the middle: that is the canoe. "Here rises the Great Bird", he says, "straight out of the east, always at the same place. Here, a good deal farther north, come the Seven, all in a heap. Here in the south-east the Red One with the hook. And there the Cross stands up, in the south, and lies down again. The one in the north does not move. He is lazy, but one can rely on him." He sweeps the pebbles together, and gives them to you. "Now you."', gain(T, { morale: 4 })); } }];
export const HUMATAK = {
  id: 'humatak', name: 'Humåtak', theme: 'shore', speech: 'chamoru', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'You had thought that you were fast. They come out from behind the point, four sails like upright wings, go round your ship once, go round it once more, and then sail alongside, letting the sheet out, so as not to get ahead. Somebody is standing in the first one, on one leg, and calls out something, and holds up a coconut. In the bay there is a brook that falls straight into the sea, and beside it houses which stand on stone mushrooms, all in two rows.',
    again: ['"Håfa adai!" It comes from the beach, from the water, and from a palm tree.', 'They have raced you in, and are already sitting there, dry.'],
    towed: 'Four proas have you on a string. They take turns, so that nobody gets bored.',
    brook: 'The brook comes down over black stones, and is so cold that it hurts one\'s teeth. Six barrels with the brand of the King of Spain are lying in the grass. A hen is living in one of them.',
    shade: 'The shed is as long as a church, and in it lie boats as thin as a fish. In between them things are lying on leaves: mats, turtle shell, rice, and a Spanish helmet, in which somebody is cooking.',
    hearth: 'Forty people round one fire, and room is being made. Something wrapped in leaves is put into your hand. It is hot, and it is meant for you.',
    latte: 'Eight pillars of white stone, taller than you, each with half a ball on its head, and on top of that the house. It is cool beneath it, and quiet. An old man is lying in the shade, on his back, and is looking at something that is not there at this time of day.',
    proayard: 'She is as long as six men, and as wide as one. One side is round like a cheek, and the other as flat as a wall. You go round her twice, looking for the front.',
  },
  market: { flag: 'proa', sells: { pandanmats: 0.9, copra: 1, yams: 0.8, tapa: 0.4 }, guests: ['shellmoney', 'blackpearls'], wants: ['knives', 'broadcloth', 'copper', 'pewter'], greet: 'Put the iron there, where I can see it. Good. Now we can be polite.' },
  tells: ['tagahouse', 'stonemoney', 'stickchart', 'deepest'],
  idle: ['"The one from Castile comes in June", says somebody. "One can smell him from Rota."', 'Two children are standing on their hands, under water. One sees four feet, and they are talking to each other.', 'An iron nail is going from hand to hand. Everybody says something about it.'],
  choices: { proayard: race, latte: tale },
  goal: (T) => (!T.w.stars ? { text: 'An old man under the stones knows how one sails without a needle', building: 'latte' } : !T.w.raced ? { text: 'They have the fastest boats in the world here', building: 'proayard' } : null),
};
