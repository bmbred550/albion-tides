/**
 * Macau (澳門) in 1589, a Portuguese town on the last crumb of China. The streets are in js/city/macau.js.
 * Real: the Portuguese living here since about 1557, against a yearly rent of five hundred taels of silver; the Barrier Gate of 1573 on the neck of the land, opened on market days; the temple of A-Ma, the goddess of
 * sailors, from whose bay the town has its name; the two fairs of Canton each year, for silk; the Black Ship to Nagasaki. The people, the office and the forms in it are invented.
 */
import { hokkien, firangi, zanj, craft, sayings } from './east.js';
const HOUSES = {
  praia: { name: 'The Quay of the Inner Harbour', prompt: 'Speak to the captain\'s man', icon: 'harbour', who: 'bento', kind: 'quay', stock: [[14, 'Enough as far as Formosa'], [30, 'Enough as far as Japan']], food: 'Rice, salt duck, cabbage, ginger in jars, and eggs that are a hundred days old, on purpose.', mend: 'They stop the seams with oil and lime. It gets as hard as a tooth, and the carpenter writes down how it is done.', hire: 'Half of them come from the four corners of the world, and the other half were born on a boat between two of them.', hands: 'They can sleep on anything, and cook on less' },
  fair: { name: 'The Silk Market', prompt: 'Go in under the red lamps', icon: 'merchants', who: 'kwan', kind: 'market' },
  varanda: { name: 'The House with the Two Kitchens', prompt: 'Sit down between the kitchens', icon: 'tavern', who: 'catarina', kind: 'inn', sleep: 'Three nights over the bay', nights: ['Somebody goes through the street and strikes a piece of bamboo, once, twice, three times. It means: it is late, and all is well, and I am awake.', 'A storm is on the way. All the junks have gone into the inner harbour, side by side, so that one could walk across dry-shod. A few cats do.', 'Below they are frying fish in two kitchens at once. The smells meet on the stairs, and have an argument.'], listen: 'What is said between the kitchens' },
  permits: { theme: 'yard', name: 'The Office of Permits', prompt: 'Stand in the queue', icon: 'quill', who: 'clerk' },
  ama: { name: 'The Temple of A-Ma', prompt: 'Climb up between the rocks', icon: 'pagoda', who: 'keeper', kind: 'church', listen: { label: 'Look at the ship on the rock', hint: 'Carved in, and painted', title: 'The poor man\'s junk', text: 'A girl wanted to cross to Canton, the keeper tells you, and none of the rich captains would take her. A poor man did. In the night came the storm, and next morning his was the only ship that was still there. The girl went ashore, up the rock, and then she was gone. "So we are polite to passengers", he says. The Portuguese asked what the place was called. The bay of A-Ma, somebody said. They wrote down: Macau.' }, box: { label: 'Burn a stick of incense for the ship', text: 'You light it. The smoke goes straight up, and then towards the sea. "She has got it", says the keeper.' } },
};
const PEOPLE = [
  { id: 'bento', name: 'Bento', role: 'Writes down who has come, and who has paid', building: 'praia', look: firangi({ coat: 0x3a4a5e, skin: 0xc9966e }), lines: [
    { t: 'Are we in Portugal? No. Are we in China? Also no. We pay five hundred taels a year so that nobody asks more closely.' },
    { t: 'Once a year the Black Ship goes to Nagasaki, with silk. It comes back with silver. In between, the whole town prays, also those who otherwise do not.' },
    { t: 'You are a Fleming. Good. We had an Englishman here once. He was a Fleming, too.' } ] },
  { id: 'kwan', name: 'Kwan Yuk', role: 'Knows forty words for silk', building: 'fair', look: hokkien({ coat: 0x7a2a3a, dress: 0x7a2a3a }), lines: [
    { t: 'You say "mai". With the voice down it is "to sell". With the voice up it is "to buy". Yours stays in the middle. So what do you want from me, sir?' },
    { t: 'The worm works for four days, and we live off it for four hundred years. One should be civil to worms.' } ] },
  { id: 'catarina', name: 'Dona Catarina', role: 'Her father from Lisbon, her mother from Nagasaki, her cook from Goa', building: 'varanda', look: firangi({ coat: 0x4f7a5a, dress: 0x4f7a5a, hatStyle: 'none', ruff: false, beard: 'none', hairStyle: 'bun', hair: 0x15100d, skin: 0xd2a27c }), lines: [
    { t: 'What does one eat here? Chicken from Africa, coconut from India, sausage from Portugal, and rice from over there. It is called national food. We have not yet got a nation, but we have got the food.' },
    { t: 'In the left kitchen one crosses oneself, and in the right one feeds the kitchen god with honey, so that he may say sweet things about us. I leave it to them.' } ] },
  { id: 'clerk', name: 'Mr Ho', role: 'Third Under-clerk for Permits', building: 'permits', look: hokkien({ coat: 0x2b3a5a, hatStyle: 'cap', hat: 0x15100d, beard: 'long' }), lines: [
    { t: 'You need a permit in order to ask for a permit. For that there is a form. The form is in the drawer. For the drawer you need a permit.' },
    { t: 'On the other side of the Barrier Gate there are a hundred and fifty million people, and each of them is in one of my cupboards. That calms me.' } ] },
  { id: 'keeper', name: 'Old Fung', role: 'Sweeps between the rocks', building: 'ama', look: hokkien({ coat: 0x6a6a5e, hair: 0xb9b2a6, beard: 'long' }), lines: [
    { t: 'She was called Lin the Silent, because she did not cry when she was born. She stood on the shore in a red dress, so that the boats could see where home was. She still does. One only has to look for it.' } ] },
];
const seal = craft('permits', 'seal', { label: 'Fill in the form', title: 'Four red seals', icon: 'quill', hint: 'It asks for your reason', check: { skill: 'wits', study: 'tongues', dc: 13, past: 'merchant', lean: 'shrewd' }, gift: 'permitseal', learn: ['tongues', 3],
  win: 'Under "Reason" you write: "To have a permit." Mr Ho reads it. He puts on his other spectacles, and reads it again. He goes into the back room, and one hears several old men breathing in. When he comes back his hands are not quite steady. "For thirty years", he says, "they have been writing excuses there." He strikes four seals on it, each of them exactly over the edge of the one before.', lose: 'Under "Reason" you write four lines. Mr Ho finds eleven mistakes in them, and one in your name. "Tomorrow", he says, with great kindness. "There is a form for that."',
  after: { label: 'Show Mr Ho your permit', hint: 'He likes to see it', title: 'In order', text: 'He gets up when he sees it. The whole queue gets up. You go out backwards, to be on the safe side.' } });
const tones = sayings({ house: 'fair', key: 'tones', speech: 'chinese', icon: 'speech', title: 'Up, down, and level', gift: null, learn: ['tongues', 2], label: () => 'Let Kwan Yuk teach you to sing', hint: 'She calls it speaking', ask: 'What did you say?', wrong: 'The shop is silent. Then somebody at the back repeats it for those who are hard of hearing. "Now you have a new friend", says Kwan Yuk. "He keeps ducks."',
  done: { label: 'Ask the price in Chinese', hint: 'With the voice up', text: 'You go up at the right place. Kwan Yuk names a price at once, and only then does she put her hand over her mouth.' },
  list: [['"Ma, with the voice level: mother. Ma, with the voice as if you were asking something: hemp. Ma, that dips down and comes up again..."', '"Horse"', ['"Mother-in-law"', '"Two mothers"'], '"Horse. And with the voice like a slap it is: to scold. Now say: mother scolds the horse." You say it. Outside, a horse looks up.'],
    ['She draws a tree, two strokes and two legs. Beside it she draws a second one. "One tree: tree. Two trees..."', '"A wood"', ['"A fence"', '"An argument about a boundary"'], '"And three trees are a great dark forest", she says. "You see? You can read Chinese. There are only fifty thousand more."'],
    ['"You want to say to somebody that you have understood. What do you do?"', '"I nod, and ask him to eat with me"', ['"I say so, loudly"', '"I take off my hat"'], '"One does not ask here how you are", says Kwan Yuk. "One asks: have you eaten yet? It is the better question. And it has an answer that one can do something about."']] });
export const MACAU = {
  id: 'macau', name: 'Macau', theme: 'shore', speech: 'chinese', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A low hill hangs on China by a neck of sand, and on this hill stands a little piece of Portugal, with churches, washing, and pigs. In the inner harbour the junks lie so close together that one hears them rubbing. A boat comes, and a second one. In the first sits a Portuguese with a hat, and in the second a Chinese with a better one. Both of them want to know who you are. Both of them write down something else.',
    again: ['Bento writes: "Fleming, again."', 'The strip of sand is open today. Whole villages are coming over with cabbages.'],
    towed: 'Two dragon boats with twenty paddles each bring you in. They have been practising for the festival, and take the corner much too fast.',
    praia: 'Bales with lead seals, bales without, and a man who is walking quickly between them. The water is as brown as tea, and on it drifts a cabbage, with a duck on it.',
    fair: 'Silk hangs from the ceiling in long strips, peach and moon and mist after rain. It is quite quiet in here. The stuff swallows every word, except the price.',
    varanda: 'There is a table in the middle, and a kitchen on each side of it. In both of them somebody is singing, but not the same thing.',
    permits: 'A long room with four hundred drawers. The queue goes once round it, and then out into the garden, where it has chairs.',
    ama: 'The steps go up between rocks as large as houses, and on every rock something is written, in red. Coils of incense hang from the roof, and burn for a month.',
  },
  market: { flag: 'portugal', sells: { silk: 1, porcelain: 0.9, tea: 1, noodles: 0.7, fans: 0.8, lacquer: 0.4 }, guests: ['iwamisilver', 'katana', 'cloves'], wants: ['pepper', 'sandalwood', 'incense', 'tin', 'sappan', 'wine', 'birdnests', 'iwamisilver'], greet: 'Have you eaten yet? Good. Then we can talk about money.' },
  tells: ['stayingkuanyin', 'taroko', 'silverdragon', 'fuji'],
  idle: ['Two men are playing a game with a river in the middle of the board. Neither of them has crossed it for an hour.', '"On the mainland they weigh the tax in pearls", says one. "No", says the other, "they weigh the tax collector."', 'A priest and a monk meet on the stairs. Each of them insists that the other should go first. That was this morning.'],
  choices: { permits: seal, fair: tones },
  goal: (T) => (!T.w.seal ? { text: 'Mr Ho gives permits, if one has a reason', building: 'permits' } : (T.w.tones || 0) < 3 ? { text: 'Kwan Yuk teaches Chinese, one word a day', building: 'fair' } : null),
};
