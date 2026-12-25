/**
 * Ūawa on the east coast of the northern island of Aotearoa in 1590, called Tolaga Bay today. The streets are in js/city/uawa.js.
 * Real: Hinematioro and the carvers of this bay lived two hundred years later, but Te Rāwheoro, the school of carving and knowledge, was founded by Hingangaroa some generations before our time; the pōwhiri, by which one finds out who comes;
 * the hongi; heated beds and stores for the kūmara; cloaks of flax; greenstone, which has a name and is passed on; the rock arch at Cook's Cove; Tupaia, who talked here with the priests in 1769, in their own tongue. The people are invented.
 * What is carved here is not shown to stand for any one family's real ancestors.
 */
import { craft, sayings } from './east.js';
import { moana } from './moana.js';
const HOUSES = {
  wakashore: { name: 'The Beach of the Canoes', prompt: 'Speak to the man at the stern post', icon: 'harbour', who: 'rangi', kind: 'quay', stock: [[14, 'Enough for the coast'], [40, 'Enough for the long swell']], food: 'Kūmara, dried shark, fern root, birds potted in their own fat, and water that is so cold that it wakes you up.', mend: 'Tōtara wood, flax rope, and they tell the tree what it is for before they cut it.', hire: 'They touch noses with everybody on board, one after another. After that they are related to the ship.', hands: 'They are used to weather, and call it "fresh"' },
  stores: { name: 'The Houses on Legs', prompt: 'See what they have to spare', icon: 'merchants', who: 'mereana', kind: 'market' },
  wharemoe: { name: 'The Sleeping House', prompt: 'Stoop, the door is low', icon: 'tavern', who: 'kuia', kind: 'inn', sleep: 'Three nights along the wall', nights: ['It is dark, and warm, and forty people breathe. The posts have faces, and keep watch.', 'Somebody cannot sleep, and tells how Māui fished up this island. His brothers cut up the fish while he was away. That is why it is so hilly here.', 'Frost in the morning. You had forgotten that there is such a thing. You are strangely moved.'], listen: 'What is told along the wall' },
  carver: { theme: 'yard', name: 'The School of the Carvers', prompt: 'Mind the chips', icon: 'timber', who: 'tohunga' },
  garden: { theme: 'yard', name: 'The Garden That Is Kept Warm', prompt: 'Go in by the gate', icon: 'leaf', who: 'hineiti' },
};
const PEOPLE = [
  { id: 'rangi', name: 'Rangihuia', role: 'The canoe listens to him', building: 'wakashore', look: moana({ skin: 0x9a6442, coat: 0x6a4a30, trim: 0xf0e6cc, build: 'broad', hairStyle: 'bun' }), lines: [
    { t: 'The boy threw a spear at your feet, and you picked up the leaf. Good. If you had picked up the spear, we should not be talking now. Or only quite briefly.' },
    { t: 'You talk like my grandmother\'s grandmother. You say "vaka" for "waka". Where have you been with your mouth? In Tahiti? She came from there. She was cold here for the rest of her life.' } ] },
  { id: 'mereana', name: 'Mereana', role: 'Weaves cloaks, and looks after the stores', building: 'stores', look: moana({ skin: 0xa06a48, dress: 0x5a4a38, coat: 0x5a4a38 }), lines: [
    { t: 'Flax. One does not cut the middle: that is the child, and to the left and the right of it stand the mother and the father. One takes only the grandparents. They have told their stories already.' },
    { t: 'Greenstone is not for sale. Well, sometimes it wishes to travel.' } ] },
  { id: 'kuia', name: 'Whaea Roimata', role: 'Calls the guests in, and decides whether they are guests', building: 'wharemoe', look: moana({ skin: 0x9a6442, dress: 0x2b2622, coat: 0x2b2622, hair: 0xd9d2c6 }), lines: [
    { t: 'I called you, and you came slowly, and you stopped, to think of your dead. That is why there was supper.' } ] },
  { id: 'tohunga', name: 'Tama', role: 'Master of the chisel', building: 'carver', look: moana({ skin: 0x8a5a3c, coat: 0x7a3a2c, hairStyle: 'bun' }), lines: [
    { t: 'He is inside the wood already. I only take away what is not him. If I make a mistake that is not a mistake, it is somebody else.' },
    { t: 'Three fingers. Everybody asks. One finger is birth, one is life, and one is death. Or else it is a bird. Or my master could not do five.' } ] },
  { id: 'hineiti', name: 'Hineiti', role: 'Eleven years old, and in charge of the sweet potatoes', building: 'garden', look: moana({ skin: 0xa06a48, dress: 0xb5402f, coat: 0xb5402f }), lines: [
    { t: 'They are from Hawaiki, where it is warm. So we carry sand up here, and pebbles, and put it round them, so that they do not notice.' },
    { t: 'In winter they have a cellar, with a door, and a gutter, and a small god. I have a mat.' } ] },
];
const carve = craft('carver', 'carved', { label: 'Take the stone chisel', title: 'Taking away', icon: 'timber', hint: 'Tama draws a line with charcoal, and goes for a walk', check: { skill: 'hand', study: 'relics', speech: 'moana', dc: 14, past: 'warrener', lean: 'curious' }, gift: 'toki', learn: ['relics', 3],
  win: 'It is stone, and it cuts like butter, if one does not wish to be anywhere else. You follow the line. It goes round, and round, and inwards, and at the end it goes out again beside itself, as a fern does when it opens. When you look up it is evening, and Tama is standing behind you, and has been for some time. He runs his thumb along it. At one place he stops. "There you were thinking of dinner", he says. Then he goes to a box, and takes his time, and comes back with something green.', lose: 'You follow the line. The wood does not. Tama turns the board over. On the other side somebody has already practised, and it is not a bit better. "That was me", he says.',
  after: { label: 'Sweep up the chips', hint: 'They are not to be burnt under a pot', title: 'The chips', text: 'They do not go on the kitchen fire, for they belong to him who is in the wood. You carry them behind the house, and lay them down under a tree. A small bird with a tail like a fan comes to see whether you are doing it properly.' } });
const welcome = sayings({ house: 'wharemoe', key: 'marae', label: (n) => (n ? 'Learn how it goes on' : 'Ask how one comes in properly'), hint: 'Whaea Roimata plays the guest, and you the host. Then the other way round', title: 'How one comes in', icon: 'crew', ask: 'What do you do?', learn: ['folk', 2], speech: 'moana', gift: null,
  wrong: 'She lets you go out, and come in again. From the very beginning. It has begun to rain.',
  list: [['A young man comes leaping towards you, with rolling eyes, makes a face as if he would eat you, and lays a small green leaf on the ground.', 'Look at him all the time, and pick up the leaf', ['Make a face back', 'Run'], '"He asks: war, or peace? And you say: I have hands free." She nods. "With your eyes on him. He is dancing for you. One does not look away when somebody is dancing."'],
    ['A woman\'s voice calls, long and high, and it makes the hair stand up on your arms. The door is open. You may go now.', 'Go slowly, and stop halfway, for the dead', ['Go in quickly, so as not to let the cold in', 'Call back that you are coming'], '"You have brought all of yours along", says Whaea Roimata, "and we have got all of ours here. They must have time to greet one another. They see so few people."'],
    ['Now he is standing before you, and bends down to you, and shuts his eyes.', 'Lay nose and forehead against his, and breathe', ['Kiss him on both cheeks, as in Lisbon', 'Shake his hand, firmly'], 'It takes as long as one breath, and in that time you had the same one. "From now on you are not a guest any more", she says. "From now on you are somebody who can peel potatoes." And she hands you a shell.']],
  done: { label: 'Peel kūmara', hint: 'That is how one can tell that one belongs here', text: 'You sit in the row, between two aunts, and peel with a mussel shell. They talk across you. You understand about a half, and that half is about you.' } });
export const UAWA = {
  id: 'uawa', name: 'Ūawa', theme: 'shore', speech: 'moana', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'It smells of rain and ferns, and there are white cliffs, and for one moment you believe that you have come home. Then you see the canoe. It is a hundred feet long, red and black, with feathers streaming behind it, and seventy people are paddling, and one is standing. He sings the stroke. At the bow sits a carved face with a tongue as long as your hand, and it is showing it to you. On the beach stands an old woman in black, quite alone. She lifts her arms, and calls. You do not understand it. All the same you take your hat off, and so does everybody else on board.',
    again: ['The old woman calls. This time you know where one stops, and for how long.', 'Seventy people touch noses with you. After that you know what everybody has had for breakfast.'],
    towed: 'The long canoe takes you behind it, and the one who sings the stroke has put your name into it. It rhymes with something, and they laugh.',
    wakashore: 'Down here they lie side by side, and at the stern each has a tall board full of spirals, through which one can see the sky. It is as if somebody had carved a breaking wave, and it had held still.',
    stores: 'Small houses on tall posts, painted red, and carved up to the ridge. The rats stand beneath and look up. Inside lie cloaks, dried fish, stones and seed.',
    wharemoe: 'You stoop, and are inside somebody. The ridge is his back, the rafters are his ribs, says the old woman, and the two boards in front are his arms. "Wipe your feet on your way in to my great-grandfather."',
    carver: 'It smells of fresh wood. Twenty boys are sitting there, and nobody is talking. One hears nothing but stone on wood, tk, tk, tk, like a flock of very careful birds.',
    garden: 'Little mounds, hundreds of them, in rows as straight as a string, and in front of the wind a fence of brush. In between, on her knees, a small girl is looking for caterpillars. She has a tame gull with her for the purpose.',
  },
  market: { flag: 'vaka', sells: { harakeke: 1, greenstone: 0.6, yams: 0.6, timber: 0.8 }, guests: ['featherwork', 'blackpearls'], wants: ['knives', 'broadcloth', 'copper', 'tapa'], greet: 'I give you this. It is a present. And now I am looking at your axe, quite by chance.' },
  tells: ['moeraki', 'milford', 'kiwi', 'ballspyramid'],
  idle: ['"He bowed to the dog first", somebody says, about the mate. It seems to have been right.', 'The young man who made that terrible face is carrying a baby about, and makes it once more. The baby shrieks with delight.', 'Two old men are arguing about which canoe came first. It was four hundred years ago. One of them is getting really angry.'],
  choices: { carver: carve, wharemoe: welcome },
  goal: (T) => ((T.w.marae || 0) < 3 ? { text: 'There is a right way to come in at a door', building: 'wharemoe' } : !T.w.carved ? { text: 'They are taking away what is not him', building: 'carver' } : null),
};
