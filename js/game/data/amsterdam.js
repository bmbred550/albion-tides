/**
 * Amsterdam in 1588: who lives there and what is behind each door. The rules are in ../amsterdam.js, the streets in js/city/amsterdam.js.
 * The town, the pile money, the weigh house on the Dam and the Old Church are real. The people are invented; what is real and what is not
 * is listed in docs/GAME_DESIGN.md.
 */
import { patronsIn } from './patrons.js';
export const HOUSES = {
  kade: { name: 'The Pile Office', prompt: 'Speak to the pile-master', icon: 'harbour', who: 'wouter' },
  waag: { name: 'The Weigh House', prompt: 'Enter the Weigh House', icon: 'merchants', who: 'dirk' },
  kaart: { name: 'The Open Compass', prompt: 'Enter the chart shop', icon: 'chart', who: 'geertrui' },
  herberg: { name: 'The Dry Herring', prompt: 'Enter the Dry Herring', icon: 'tavern', who: 'machteld' },
  kerk: { name: 'The Old Church', prompt: 'Enter the Old Church', icon: 'church', who: 'barent' },
  werf: { name: 'The Yard on the Lastage', prompt: 'Enter the shipyard', icon: 'shipyard', who: 'harmen' },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x9a7444, hairStyle: 'short', beard: 'none', coat: 0x2b2a2e, trim: 0xf4f0e6, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'tall', ruff: true, ...o });
const again = (s) => s.low.ashore > 1, far = (id) => (s) => !!s.discoveries[id], sold = (n) => (s) => Object.keys(s.low.sold).length >= n, plates = (k) => (s) => s.low.plates === k;
/** In the form of PEOPLE in people.js. */
export const TOWNSFOLK = [
  { id: 'wouter', name: 'Wouter Claesz', role: 'Pile-master', building: 'kade', look: L({ build: 'broad', beard: 'full', hair: 0xcfc4b0 }), lines: [
    { t: 'The town stands on piles. The harbour is shut with piles. You tied up to a pile. A pile costs money, Captain.' },
    { t: 'People ask me how many there are. I ask them how many there were yesterday.' },
    { t: 'The water has never come over this quay. It has come under it, round it, and once up through it.' },
    { t: 'The same ship, the same captain, and the same pile. This is what I call a good morning.', if: again } ] },
  { id: 'dirk', name: 'Dirk van der Zee', role: 'Weigh-master', building: 'waag', look: L({ build: 'broad', beard: 'moustache', apron: 0xf4efe2, hatStyle: 'flat', ruff: false, coat: 0x4a4f5c }), lines: [
    { t: 'Everything in this town is weighed. Butter, iron, ministers. We publish the butter.' },
    { t: 'My cousin Griet lives in London, and makes rope. If you see her, tell her that she still owes me a goose.' },
    { t: 'We sell beer to the men who fight us. How else would we pay for fighting them?' },
    { t: 'So the end of the Rhine is under the sea, and you have stood on it? What did it weigh?', if: far('brittenburg') } ] },
  { id: 'geertrui', name: 'Geertrui Pauwels', role: 'Chart-maker, widow of one', building: 'kaart', look: L({ dress: 0x23303f, coat: 0x23303f, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea }), lines: [
    { t: 'A coast is only a rumour until somebody has been sick beside it. Have you been sick beside any good ones?' },
    { t: 'My husband drew sea monsters where he did not know. I write "I do not know". It sells better than you would think.' },
    { t: 'You brought me true coasts, Captain. Do you know what I usually get? Uncles.', if: sold(3) },
    { t: 'There are captains in Danzig who steer by your Lizard. I thought that you might like to sleep badly over it.', if: sold(12) } ] },
  { id: 'machteld', name: 'Machteld Roos', role: 'Keeper of the Dry Herring', building: 'herberg', look: L({ dress: 0x7d3b2c, coat: 0x7d3b2c, apron: 0xf4efe2, hairStyle: 'bun', hatStyle: 'hood', hat: 0xf4efe2, ruff: false, build: 'broad' }), lines: [
    { t: 'The herring is not dry. It is a joke. My husband explained it to everybody, and now he is at sea.' },
    { t: 'We have eleven languages in here on a wet night, and the same word for "another" in all of them.' },
    { t: 'You walked to an island? With shoes on?', if: far('wad') } ] },
  { id: 'barent', name: 'Barent the sexton', role: 'Looks after the Old Church', building: 'kerk', look: L({ hair: 0xd8d2c6, beard: 'short', coat: 0x3a3a40, hatStyle: 'flat' }), lines: [
    { t: 'The saints went out through the window there in the year 66. Not all of it was the wind.' },
    { t: 'No, you may not have a candle. We are Reformed now. You may have a psalm. It has a great many verses.' },
    { t: 'The town may pay for the organ, and the minister may not hear it in the service. So everybody comes back afterwards, by accident.' } ] },
  { id: 'harmen', name: 'Baas Harmen', role: 'Shipwright', building: 'werf', look: L({ build: 'broad', beard: 'full', hair: 0xb8683a, coat: 0x6b7a4a, hose: 0x5d5040, apron: 0x7a5a3a, hatStyle: 'flat', hat: 0x4a3a2c, ruff: false }), lines: [
    { t: 'English ships are built to be looked at. Mine are built like a cupboard, and nobody has ever robbed a cupboard of its cupboard.' },
    { t: 'There is a farmer at Uitgeest who says that a windmill could saw planks. We were all very kind to him.' },
    { t: 'More hold, less crew. That is the whole of the secret. Do not tell Spain.' } ] },
  { id: 'pietertje', name: 'Pietertje', role: 'Ten years old, sells eels', building: null, look: L({ build: 'child', dress: 0x4f7a86, coat: 0x4f7a86, apron: 0xf4efe2, hair: 0xe0c078, hairStyle: 'long', hatStyle: 'coif', hat: 0xf8f4ea, ruff: false }), lines: [
    { t: 'Eels! Two for a stuiver! They are all called Hendrik.' },
    { t: 'My grandmother is from Urk. She came out of a stone. That is why she does not float.' },
    { t: 'If you put your ear on the ground you can hear the water underneath. Everybody knows it is there. Nobody mentions it.' },
    { t: 'Did you see the lady at Edam? I would have asked her where the others were.', if: far('edam') } ] },
  { id: 'mayken', name: 'Mayken Verhulst', role: 'A printer\'s daughter from Antwerp', building: null, look: L({ dress: 0x5c4a6a, coat: 0x5c4a6a, hair: 0x3a2a1c, hairStyle: 'bun', hatStyle: 'hood', hat: 0x3a3440, ruff: false, cloak: 0x3a3440 }), lines: [
    { t: 'Half of Antwerp lives here now. The other half writes to ask what the rents are like.' },
    { t: 'In my father\'s shop there were nine presses. I can still hear that they have stopped.' },
    { t: 'She lets me cut the lettering. She says that my sevens look like men running away. They are meant to.', if: plates('shop') },
    { t: 'You paid me honestly, and I have eaten ever since. I wanted you to know what it was spent on. It was soup.', if: plates('buy') },
    { t: 'You are the one who told him where I sleep. I have moved. I wanted you to see that I am still here.', if: plates('tell') } ] },
  ...patronsIn('amsterdam'),
];
export const townById = Object.fromEntries(TOWNSFOLK.map((p) => [p.id, p]));

/** The words of the houses. */
export const SAY = {
  first: 'First you see masts, then more masts, and then a church that seems to be standing up to its knees in the masts. There is no hill anywhere. There is hardly any ground. Two rows of piles run across the harbour, with a gate in them, and a man in the gate is holding out his hand.',
  again: 'The piles, the masts, the bells, and the smell of tar, cheese and money. The man in the gate has already written you down.',
  towed: 'Fishermen from Marken bring you in between two flat boats. They ask for nothing. They tell you what others usually give.',
  kade: 'A wooden house on wooden legs, over the water that it charges for. On the wall there is a list of every ship that has ever tied up here, and what it owes.',
  waag: 'Six great scales hang in the doors, and cheeses go through them like planets. Men in coloured hats trot with a barrow between two of them, and do not stop for captains. The ships of half the world have been emptied into this square, and put into a book.',
  kaart: 'Paper on every table, copper on every wall, and a good window for the light. Coasts are drying on a line like washing. Geertrui Pauwels wears two pairs of spectacles and looks at you over both.',
  herberg: 'Low, hot, brown and loud. Wet coats steam along one wall. Somebody has carved the names of eleven ships into the table, and has crossed out four of them.',
  kerk: 'White walls, clear glass, and a wooden ceiling like a ship turned over to dry. Under your boots lie captains, side by side, with their ships cut into the stone. The floor is not quite level. Nor were they.',
  werf: 'Outside the wall, where nobody minds the smell. Five hulls stand in five rows, and look like each other. That, says Harmen, is the point.',
};
/** Rests at the tavern: one is told each time. */
export const NIGHTS = [
  'The beds are cupboards in the wall, with doors. Your bosun shuts his, and in the morning he cannot find the way out. He says afterwards that he slept very well until he woke.',
  'It rains on the roof, on the canal and on the rest of Holland. You lie in a cupboard and listen to it, and are dry. It is a remarkable feeling, and the whole town is built on it.',
  'Somebody has brought in a fiddle, and somebody else has tried to weigh it. By midnight your crew know a song with nineteen verses about a cow.',
];
export const ORGAN = 'The sermon is over, the minister has gone home, and everybody has come back. Up in the dark a thin young man called Master Jan sits down and begins with one small tune, and then lets it out for a walk. When it comes home it is wearing somebody else\'s coat. Your crew stand with their hats in their hands. One of them says afterwards that it was like good weather.';

/** What Geertrui Pauwels gives for pages, besides money: at so many true coasts. */
export const RUNGS = [
  { at: 5, id: 'sheet', title: 'A printed sheet', text: 'She takes a sheet from the line and gives it to you, still damp. It is the whole coast of Holland and the Zuiderzee, and in the corner of it there is one of yours. "Two places there I have only from hearsay", she says. "I have ringed them. I do not like hearsay on my paper."' },
  { at: 12, id: 'pilot', title: 'The Pilot of the Western Seas', text: 'It is as heavy as a paving stone, and it smells of glue. Every headland is drawn as a helmsman sees it, from the deck, in the wrong weather. "This is the first one", says Geertrui. "It goes to sea, or it is only furniture."', gain: 'Pauwels\'s pilot-book: +1 on every roll that uses Geography, and you see farther' },
  { at: 24, id: 'title', title: 'The title page', text: 'She has had the title page cut again. There is a ship on it, there are two globes, and there is Neptune, who looks like her brother-in-law. On the left stands a captain with one hand on a chart. The nose is wrong. Everything else is you.', gain: 'Your name is in every pilot-book from Danzig to Lisbon' },
];
/** Said when a page is copied; one after the other. */
export const COPIED = [
  'She lays thin paper over your page, and follows the coast with a needle. She does not breathe until she reaches the end of it.',
  '"This one has been drawn from life", she says. "You can tell. There is rain on it."',
  '"I have had this cape from four captains", she says. "In four places. Now I have it in one."',
  'She compares it with her own sheet for a long time. Then she takes down her own sheet.',
];

/** The refugees from Antwerp were a fact of the town: it fell in 1585. She asks once. */
export const PLATES = {
  title: 'Something heavy under the table', text: 'She has the corner seat, one bowl, and a flat parcel that she keeps her feet on. Her name is Mayken Verhulst. Her father printed charts in Antwerp until the city fell. These are his copper plates: the mouths of the Scheldt, every bank and channel, as the Spanish pilots would like to have them. "A man in a good cloak has asked for me in three taverns", she says. "This is the fourth."',
  shop: 'Geertrui turns the first plate to the window, and is silent for as long as it takes to say a psalm. "Who cut these?" "My father", says Mayken. "And the lettering?" "Me." There is a second bench in the shop by evening. The man in the good cloak is told that it is a shop for furniture.',
  buy: 'You pay her what copper costs, and then what the work cost, and she counts it twice because nobody has ever given her the second part. You put the plates in the bottom of your sea chest. "Do not sell them to anybody who smiles", she says.',
  tell: 'He has excellent manners. He pays you in Spanish silver, and thanks you, and goes up the stairs without making a sound. The window at the back is open. She has gone over the roofs with the plates on her back. He looks at you as if you had opened it.',
};
