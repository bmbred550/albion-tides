/**
 * Manila in 1589, eighteen years old as a Spanish town, and the place where silver meets silk. The streets are in js/city/manila.js.
 * Real: the town of Rajah Sulayman, taken in 1571; the great fire of 1583; the stone walls begun in 1590, one year later than the game's first summers here; the Parián, the market of the Chinese under the guns
 * of the fort; the galleon to Acapulco once a year; Thomas Cavendish, who took the galleon Santa Ana off California in November 1587, and sailed past here with a Spanish pilot in January 1588. The people are invented.
 */
import { malay, hokkien, firangi, craft, sayings } from './east.js';
const HOUSES = {
  muelle: { name: 'The Quay on the Pasig', prompt: 'Speak to the officer', icon: 'harbour', who: 'alferez', kind: 'quay', stock: [[14, 'Enough for the islands'], [30, 'Enough as far as Japan, or nearly']], food: 'Rice, pork, mangoes, vinegar, and biscuit from Mexico that has crossed the largest sea in the world, and is proud of it.', mend: 'Two hundred Tagalogs carry her up the bank on their shoulders. The officer takes the credit, and a chair.', hire: 'They have been to Acapulco once, and would now like to go in any other direction.', hands: 'Nothing frightens them any more, except salted beef' },
  parian: { name: 'The Parián', prompt: 'Go in through the red gate', icon: 'merchants', who: 'lim', kind: 'market' },
  posada: { name: 'The House of the Capiz Windows', prompt: 'Go up the stairs', icon: 'tavern', who: 'aurora', kind: 'inn', sleep: 'Three nights behind the shells', nights: ['The windows are made of shells, and in the morning the light in the room is like the inside of a pearl.', 'Outside somebody is singing to a girl. He sings well. Her father thinks so, too, and offers him a chair.', 'The ground moves a little. Everybody stops talking, and looks at the lamp. When it hangs still again they go on in the middle of the word.'], listen: 'What is said about the galleon' },
  taller: { theme: 'yard', name: 'The Painter\'s Table', prompt: 'Look over his shoulder', icon: 'quill', who: 'brush' },
  agustin: { name: 'Saint Augustine', prompt: 'Go into the church', icon: 'church', who: 'prior', kind: 'church', listen: { label: 'Look at the saint with the narrow eyes', hint: 'Ivory, and new', title: 'Our Lady from the Parián', text: 'She stands on a cloud, a little bent, because the tusk was. The friars had sent a picture from Seville to the Chinese carvers, and asked for the same again. It is the same again. Only she now has the eyes of the carver\'s wife. "At first we wanted to send it back", says the prior. "Then somebody noticed that she smiles."' }, box: { label: 'Give something for the new roof', text: 'It has burned down three times. This time they are going to use stone, says the prior, and looks up at the wood.' } },
};
const PEOPLE = [
  { id: 'alferez', name: 'Ensign Salcedo', role: 'Eighteen years old, like the town', building: 'muelle', look: firangi({ coat: 0xb5382c, beard: 'none', hatStyle: 'helmet' }), lines: [
    { t: 'You are Flemish. That means, you are a subject of our king. That means, I ought to salute. Or are you one of the other Flemings?' },
    { t: 'Two years ago an Englishman took the Santa Ana. The whole galleon! One year of everybody\'s money! He had her silk made into sails, they say. I hope that it rained.' },
    { t: 'A letter to Madrid takes two years, and so does the answer. So one has to know beforehand what one is going to ask.' } ] },
  { id: 'lim', name: 'Master Lim', role: 'Speaks for eight thousand shopkeepers', building: 'parian', look: hokkien({ coat: 0x2b2622, hatStyle: 'cap', hat: 0x2b2622, beard: 'short' }), lines: [
    { t: 'A Spaniard dropped his wooden nose. He had lost his own, never mind how. Our carpenter made him a new one, so good that he paid twenty crowns. Next year we came with a shipload of noses. There is no more such customer. That is business: one nose too late.' },
    { t: 'They are afraid of us, and cannot live without us. So they have put us where their guns can see us. It is a sort of marriage.' } ] },
  { id: 'aurora', name: 'Doña Aurora', role: 'Grand-daughter of a rajah, keeper of an inn', building: 'posada', look: malay({ skin: 0xb07e52, dress: 0xf4efe0, coat: 0xf4efe0, hairStyle: 'bun' }), lines: [
    { t: 'The fort stands where my grandfather had his house. It was a better house. It had a draught.' },
    { t: 'In June they load the galleon, and then everybody is rich. In July they wait. In the next June they know whether they were.' } ] },
  { id: 'brush', name: 'Ah Kun', role: 'Paints saints in the morning, carps in the afternoon', building: 'taller', look: hokkien({ coat: 0x6a7a8a }), lines: [
    { t: 'In your pictures there is always something in every corner. What do you do if you want to go for a walk in one?' },
    { t: 'The empty part is the most difficult one. One must not touch it at all, and yet it has to be finished.' } ] },
  { id: 'prior', name: 'Father Martín', role: 'Learns a new language every other year', building: 'agustin', look: firangi({ coat: 0x2b2622, dress: 0x2b2622, hatStyle: 'none', ruff: false, hair: 0x8a8378 }), lines: [
    { t: 'They have a word here, "bahala". It means: let God see to it. They say it as we say good morning. I have preached against it for ten years. Lately I have been saying it.' } ] },
];
const brush = craft('taller', 'fan', { label: 'Take the brush', title: 'One line', icon: 'quill', hint: 'You are allowed one line', check: { skill: 'hand', study: 'folk', dc: 13, past: 'scholar', lean: 'curious' }, gift: 'silkfan', learn: ['folk', 3],
  win: 'He shows you how to hold it: straight up, as one holds a candle that one does not want to put out. "One line", he says. "You think first, and then you do not think." You look at the paper until it looks back. Then you do it, one breath long. It goes up on the left, exactly as it comes down on the right. Ah Kun puts his head on one side. He dabs a little smoke on it with his little finger, and it is Mayon. "The rest was there already", he says.', lose: 'You think first, and then you go on thinking. In the middle of the line you think of the tax on tar. It is quite easy to see where. Ah Kun turns it into a carp. "He has sorrows", he says.',
  after: { label: 'Paint the empty part', hint: 'He says that you are ready for it', title: 'The empty part', text: 'You sit in front of the paper for an hour, and do not touch it. "Better", says Ah Kun.' } });
const abacus = sayings({ house: 'parian', key: 'beads', speech: 'spanish', icon: 'merchants', title: 'Master Lim\'s sums', gift: null, learn: ['tongues', 2], label: () => 'Let Master Lim teach you to count', hint: 'He does it with beads', ask: 'What does he say?', wrong: 'He pushes all the beads back, slowly. "In that way you will be a good customer", he says.',
  done: { label: 'Count against him', hint: 'He does it with one hand', text: 'He wins, but you have made him use his thumb. The whole street has seen it.' },
  list: [['A silver peso buys one pound of silk here, and three in China. In Mexico one pound of silk buys five pesos. "So where is the profit?" asks Master Lim.', '"On the water. Whoever owns the ship has it"', ['"In Mexico"', '"In China"'], '"On the water", he repeats. "And there one can also fall in. Very good. Most of them say Mexico, and then they go there."'],
    ['He lays out four cups: one, two, three, five. "One of them no customer will ever buy a set of", he says. "Which number do we not like?"', '"Four. It sounds like death"', ['"Three. One is always left over"', '"Five. One is always missing"'], '"Sì, four, and sǐ, death", says Master Lim. "One only has to sing it wrongly. You see: in our language one can die by being out of tune."'],
    ['"A Spaniard offers me twice the price, but he wants to pay next year. The galleon has not come in. What do I tell him?"', '"That the silk is his, and stays here"', ['"Yes"', '"No"'], 'He laughs until he has to put down his tea. "You would starve here more slowly than most people", he says. From Master Lim that is a great compliment.']] });
export const MANILA = {
  id: 'manila', name: 'Manila', theme: 'shore', speech: 'spanish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A bay as large as a county, and at the back of it there is a small Spanish town behind a wall that is not quite finished. In front of it lie thirty junks, side by side. "Flag?" calls somebody from the fort. The mate looks at you. "Flemish", you call, in the best Spanish that you have. For some time one hears nothing but parrots. "The king has got some of those", says a second voice. They let you in.',
    again: ['Ensign Salcedo salutes, in case.', 'The stonemasons have got one row further. On the other side somebody has already leaned a chicken house against it.'],
    towed: 'A galley pulls you in. The ensign writes in his report that he has captured you, and would you please sign here.',
    muelle: 'Chests with silver from Potosí go one way, and bales with silk from China the other. In the middle stands a scale, and on it stands a parrot.',
    parian: 'Behind the red gate there are eight thousand people, and four thousand of them are hammering. Whatever you have on your feet, they will have two pairs of it done by tomorrow, and yours will look like the copy.',
    posada: 'Below is stone, and above it wood, so that it sways when the ground does. Doña Aurora sits at the top of the stairs, with a fan, like a small fortress.',
    taller: 'Saint Joseph is drying in the window, beside a carp. A young man with ink on his nose is not painting. He is looking at the paper.',
    agustin: 'It smells of wax and new wood. Through the wall one hears hammering. It is always somewhere near the roof.',
  },
  market: { flag: 'spain', sells: { silk: 0.85, porcelain: 0.85, beeswax: 1, rice: 0.6, rattan: 0.5 }, guests: ['nutmeg', 'camphor', 'birdnests'], wants: ['pepper', 'cloves', 'broadcloth', 'wine', 'copper', 'calico'], greet: 'One nose, sir? No? Then let us look at the silk.' },
  tells: ['mayon', 'undergroundriver', 'kinabalu', 'proboscis'],
  idle: ['"He is called Cavendish", someone says, "and he is twenty-seven, and wears my cousin\'s silk." Nobody looks at you. You look at the ceiling.', 'Two friars are quarrelling in Tagalog, for practice.', '"If the galleon comes, I shall marry", says a clerk. "If it does not come, I shall marry somebody else."'],
  choices: { taller: brush, parian: abacus },
  goal: (T) => (!T.w.fan ? { text: 'Ah Kun lets you draw one line', building: 'taller' } : (T.w.beads || 0) < 3 ? { text: 'Master Lim teaches how to count, one sum a day', building: 'parian' } : null),
};
