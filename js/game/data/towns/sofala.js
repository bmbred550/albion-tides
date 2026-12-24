/**
 * Sofala in 1588: a small Portuguese fort on a sandbank, and beside it an old town at the end of the road to the gold. The streets are in js/city/sofala.js.
 * Real: the fort of 1505, whose stones came out from Portugal; the gold of the inland kingdoms, brought in quills; beads and cloth given for it; the friar João dos Santos, who came in 1586
 * and wrote it all down. The gold trade was already failing, and the sea was eating the bank: the fort has now vanished. The people here are invented.
 */
import { zanj, firangi, bench, craft } from './east.js';
const HOUSES = {
  mchanga: { name: 'The Sandbank Landing', prompt: 'Speak to the boatman', icon: 'harbour', who: 'nhamo', kind: 'quay', stock: [[14, 'Enough for the next harbour'], [28, 'Enough for a long way']], food: 'Rice, prawns as long as a hand, hens, and water that has to be boiled twice, once for the taste and once for you.', mend: 'The carpenter is Portuguese, and has the fever on Tuesdays. Today is Monday.', hire: 'They have been waiting for a ship. Not for yours in particular, but one must not be fussy.', hands: 'They would like to go where there are fewer mosquitoes' },
  pilots: { theme: 'shore', name: 'The Pilots\' Bench', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'yusufu' },
  feira: { name: 'The Bead Market', prompt: 'See what there is', icon: 'merchants', who: 'inacia', kind: 'market' },
  coqueiro: { name: 'The House on Legs', prompt: 'Climb up the ladder', icon: 'tavern', who: 'bento', kind: 'inn', sleep: 'Three nights over the water', nights: ['At high tide the water goes through under your bed. There is something in it, and it is chewing.', 'In the night Bento shoots at a crocodile. In the morning it turns out to have been the washing. It has a hole in it now.', 'Nothing happens. You had forgotten what that was like.'], listen: 'What is said over the water' },
  ouro: { theme: 'yard', name: 'The Gold Washers', prompt: 'Watch them at the pans', icon: 'gem', who: 'tendai' },
};
const PEOPLE = [
  { id: 'nhamo', name: 'Nhamo', role: 'Knows where the sandbank is today', building: 'mchanga', look: zanj({ skin: 0x4a2c1e, coat: 0xd9a23c }), lines: [
    { t: 'The bank moves. The fort does not. You can work out for yourself how that will end.' },
    { t: 'The captain\'s kitchen fell into the sea in March. He now has fish more often.' },
    { t: 'With a big ship, always wait for the tide. With a small one, always wait for me.' } ] },
  { id: 'yusufu', name: 'Yusufu', role: 'Asks everybody where from', building: 'pilots', look: zanj({ coat: 0xf0ead8, hatStyle: 'cap', hat: 0xb5402f, beard: 'short' }), lines: [
    { t: 'You came round the bottom? Then you have had the worst behind you. In front of you there is now only the rest.' },
    { t: 'To India one goes from Malindi. Up to there keep the land on your left. That is kushoto. If it is on your right, you are going home.' } ] },
  { id: 'inacia', name: 'Dona Inácia', role: 'Sells beads by the hundredweight', building: 'feira', look: zanj({ skin: 0x8a5a3c, dress: 0x2f5f8a, coat: 0x2f5f8a, hairStyle: 'bun', hatStyle: 'brim', hat: 0xe8dfc8, build: 'broad' }), lines: [
    { t: 'This year they want red ones, small, from Cambay. Last year it was blue. I have eleven sacks of blue ones, and a husband who said that blue would stay.' },
    { t: 'Everybody comes here for the gold. Everybody goes away with rice. Rice is better, one can eat it.' } ] },
  { id: 'bento', name: 'Bento', role: 'Late of the garrison', building: 'coqueiro', look: firangi({ coat: 0x7a6a4a, trim: 0xb9b2a6, ruff: false, hatStyle: 'brim', hat: 0xc9a86a }), lines: [
    { t: 'There were a hundred of us. Then forty. Now it is five, and one of them is the drum.' },
    { t: 'They told me in Lisbon that this was King Solomon\'s gold. I have been here for twelve years. If I meet him, I shall ask him where he put it.' } ] },
  { id: 'tendai', name: 'Tendai', role: 'Washes sand', building: 'ouro', look: zanj({ skin: 0x4a2c1e, dress: 0xc9762c, coat: 0xc9762c, hatStyle: 'none' }), lines: [
    { t: 'You must not look for it. You must look at the sand, and be a little bored. Then it comes.' },
    { t: 'Inland, twenty days from here, there is a house of stone without any mortar, with walls as high as palms. Nobody lives there now. My aunt says that one should not whistle in it.' } ] },
];
const wash = craft('ouro', 'washed', { label: 'Wash a pan of sand', title: 'Look at the sand, and be bored', icon: 'gem', hint: 'She gives you the smallest pan', check: { skill: 'eyes', study: 'globe', dc: 13, past: 'warrener', lean: 'curious' }, gift: 'goldpan', learn: ['folk', 2],
  win: 'Round and round goes the brown water, and takes the light sand with it, and then the heavy sand, and then nearly everything. At the end there is a thin black line, and in the black line there are nine yellow dots. Tendai pushes them into the quill of a vulture\'s feather with her fingernail, and closes it with wax. "That was a whole day", she says. "Now you know what it costs."', lose: 'Round and round goes the brown water, and at the end there is nothing left in the pan, not even the sand. "You were hoping", says Tendai. "One can see that at once."',
  after: { label: 'Wash another pan', hint: 'For her, not for you', title: 'Another pan', text: 'You find two dots, and give them to her. She finds eleven, in the same sand, after you.' } });
export const SOFALA = {
  id: 'sofala', name: 'Sofala', theme: 'shore', speech: 'swahili', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'So this is the golden harbour. A flat brown shore, a flat brown sea, and between the two a small square fort, which is standing with one corner in the water. Next to it a town of reed houses on legs. An ibis is walking down the main street. On the wall a Portuguese is waving, with both arms. He looks as if he had been doing so for some years.',
    again: ['The fort has got shorter by one window.', 'The man on the wall is waving again. This time he has a flag for it.'],
    towed: 'They pull you over the bar at high water. "Everybody gets stuck there", says Nhamo. "It is the only entertainment that we have got."',
    mchanga: 'Sand, mud, prawns, and a landing stage that was meant for a different water. A boy is measuring the depth, on himself.',
    pilots: 'The bench stands on legs, too. Whoever wants to go north sits on the left. On the right sit those who have come from there, and advise against it.',
    feira: 'Glass beads stand in open sacks, like grain, red, yellow, green and blue. A woman lets them run through her fingers, and it sounds like rain on a boat.',
    coqueiro: 'A house on eight palm trunks. There is a hammock in it, and a cask of palm wine, and a breastplate that is used for baking.',
    ouro: 'Women are standing in the brown water up to their knees, and are turning wooden pans. One hardly hears anything. It looks like somebody rocking a child to sleep.',
  },
  market: { flag: 'portugal', sells: { golddust: 0.5, copal: 0.4, oxhide: 0.7 }, guests: ['ambergris', 'coir'], wants: ['calico', 'linen', 'copper', 'wine', 'knives'], greet: 'First you look at my beads. Everybody has to look at my beads.' },
  tells: ['holewall', 'mozfort', 'upsidetrees', 'dugong', 'husuni'],
  idle: ['"The gold comes tomorrow", says somebody. They have been saying it here since 1505.', 'An argument about whether a crocodile is a fish. It is Friday, and Bento is hungry.', '"That tower up there was in the middle of the town, once", says Nhamo, and points at the surf.'],
  choices: { pilots: bench('india'), ouro: wash },
  goal: (T) => (!T.w.washed ? { text: 'They are washing gold behind the reed houses', building: 'ouro' } : null),
};
