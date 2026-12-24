/**
 * Varna in 1589: a grain harbour of the Sultan's under a hill of roses, with a Roman bath as high as a cathedral standing about in it.
 * The streets are in js/city/varna.js. The bath, the battle of 1444 with its young king, the Ragusan merchants, the wheat for Constantinople and the
 * flat boats of the Cossacks are real. The people are invented, and so is the Rose House: roses are certain in this country only from a little later.
 * See docs/GAME_DESIGN.md.
 */
import { monthOf, hourOf } from '../../calendar.js';
import { L, gown, roll, gain } from './look.js';

const HOUSES = {
  skele: { name: 'The Grain Quay', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'dimitar', kind: 'quay', stock: [[9, 'Enough for the mouths of the Danube'], [20, 'Enough for the whole way round']], food: 'White cheese, walnuts, a flat loaf as large as a wheel, and a jar of peppers that nobody on board can finish.', mend: 'They mend her with oak from the hills. It is so hard that the nails complain.', hire: 'Two of them have never been out of sight of their mothers. The mothers have come too, as far as the quay, and are looking you over.', hands: 'Shepherds, mostly. They do not get seasick, because nobody has told them about it' },
  dubrova: { name: 'The Ragusan House', prompt: 'Enter the merchants\' house', icon: 'merchants', who: 'marin', kind: 'market' },
  stork: { name: 'The Stork', prompt: 'Enter the Stork', icon: 'tavern', who: 'rada', kind: 'inn', sleep: 'Three nights under the stork', nights: ['The stork stands on the chimney above your bed, and at five in the morning he claps his beak like a man who has just thought of something. He thinks of something every day.', 'Rada has put a sprig of box under your pillow, against dreams. You dream of a hedge.', 'The dogs of the upper town speak to the dogs of the lower town. Towards three o\'clock they have agreed.'], listen: 'Over a glass of plum' },
  roses: { theme: 'shore', name: 'The Rose House', prompt: 'Walk up to the rose fields', icon: 'leaf', who: 'elena' },
  bath: { theme: 'ruin', name: 'The Old Bath', prompt: 'Go in among the old walls', icon: 'flame', who: 'hrytsko' },
  church: { name: 'The Church Below the Street', prompt: 'Go down into the church', icon: 'church', who: 'stoyan', kind: 'church', listen: { label: 'Ask about the young king', hint: 'There is a candle for him every November', title: 'Twenty years old', text: 'In 1444 a king of Poland and Hungary stood out there by the lake with twenty thousand men, against three times as many. He was twenty. His captains told him to wait. He saw the Sultan\'s tent, and rode straight at it, with five hundred friends. "They found his horse", says Father Stoyan. "For years people came and said that they were him." He trims the candle.' }, box: { label: 'Put something in the box for the roof', text: 'The church may not stand higher than a Turk on his horse. So they have dug it down into the ground, and it is quite tall if you count from the bottom. The roof leaks all the same. "It wants to be noticed", says Father Stoyan.' }, read: { label: 'Read the edges of the old book', hint: 'The monks wrote their news round the prayers', study: 'folk', speech: 'slavonic', win: '"Today the sea was hard, and one could walk on it." "Today I, sinner Peter, ate a whole fish." "Today a ship stood still outside with a good wind, and the captain wept."', lose: 'You follow a line all the way round the page and arrive at the beginning. It says that the ink is bad.', tip: ['mesembria', 'kaliakra'] } },
};

const PEOPLE = [
  { id: 'dimitar', name: 'Dimitar', role: 'Harbour master, counts sacks', building: 'skele', look: L({ skin: 0xe6bc94, hair: 0x4a3020, beard: 'moustache', coat: 0x7a5a3a, hatStyle: 'cap', hat: 0x2b2420, build: 'broad' }), lines: [
    { t: 'Wheat, Captain. Four hundred ships of wheat a year, all for Constantinople. The city eats like a horse and says that the bread was better last year.' },
    { t: 'You shake your head when I ask if you want water. So you do want water. No? Here a nod is no. It has cost us some misunderstandings, and two weddings.' },
    { t: 'The flat boats come out of the river at night. Forty oars, no lamp. When we ring the bell they are always very sorry, and take the cheese.' } ] },
  { id: 'marin', name: 'Marin Gradić', role: 'Merchant of Ragusa', building: 'dubrova', look: L({ skin: 0xe6bc94, hair: 0x2a1c14, beard: 'short', coat: 0x2b2a30, ruff: true }), lines: [
    { t: 'We pay the Sultan a tribute, and so we may trade in every town of his. It is the best money that we spend. We say so every year, with tears.' },
    { t: 'Wax, hides, wool. It smells honest. My cousin in Goa sells pepper, and has a cough.' },
    { t: 'You have been in Ragusa? Did the nest in the gun have young ones?', if: (s) => !!s.towns?.ragusa?.ashore } ] },
  { id: 'rada', name: 'Rada', role: 'Keeper of the Stork', building: 'stork', look: gown(0xa8432f, { skin: 0xf0c8a4, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xf4efe2, apron: 0x2b2a2e }), lines: [
    { t: 'He came back on the ninth of March, at noon. He looked at the nest, he looked at her, and he brought her a stick. My husband went to the market on the same day. He brought me nothing. I have shown him the stork.' },
    { t: 'Plums, sun, and a copper pot. That is the whole secret. The rest is patience, and I have none, so I drink the first glass early.' },
    { t: 'The old one in the bath gets soup from me. He says that he is paying me back in stories. He is three winters ahead.' } ] },
  { id: 'elena', name: 'Grandmother Elena', role: 'Has forty rows of roses', building: 'roses', look: gown(0x6a4a6a, { skin: 0xe6bc94, hair: 0xb8b0a4, hatStyle: 'hood', hat: 0xf4efe2, apron: 0xc95a7a }), lines: [
    { t: 'With the sun they lose it. At six o\'clock it is a rose. At ten it is only a flower.' },
    { t: 'Four thousand pounds of leaves for one pound of oil. People say that it is dear. I say to them, then pick.' },
    { t: 'The Sultan\'s mother uses it on her pillow. I use it on my hands. My husband said that there was no lady at the court who smelled so good and had such an arm.' } ] },
  { id: 'hrytsko', name: 'Hrytsko', role: 'Was a Cossack, and is now eighty', building: 'bath', look: L({ skin: 0xd8a880, hair: 0xd8d4cc, hairStyle: 'short', beard: 'moustache', coat: 0x7a2f2a, trim: 0xe0ae40, hatStyle: 'none', build: 'broad' }), lines: [
    { t: 'She walked in here by herself. My granddaughter. She said, "Is this where the old man with the pipe lives?" I had never seen her. I knew her by the chin.', if: (s) => !!s.towns?.varna?.oksana },
    { t: 'I came to burn this town, in the year forty-six. I fell asleep in the bath, because it was warm. They all went home without me.' },
    { t: 'We have an island in the river, where no king goes and no woman and no clock. I was very happy there. I was also cold, and somebody was always singing.' },
    { t: 'The Turks? Good people. I fought them for thirty years. One does not do that with just anybody.' } ] },
  { id: 'stoyan', name: 'Father Stoyan', role: 'Priest of a church under the street', building: 'church', look: L({ skin: 0xe6bc94, dress: 0x26242a, coat: 0x26242a, beard: 'full', hair: 0x5a4a3a, hatStyle: 'cap', hat: 0x26242a }), lines: [
    { t: 'Mind your head. Everybody who comes in here has to bow. We did not plan that. It is a great success.' },
    { t: 'When the Turk rides by, he cannot see us. When it rains, we can see him. His feet.' },
    { t: 'South of here is a town on a rock with forty churches. We do not talk about it. One is enough, if one can stand up in it.' } ] },
  { id: 'boyan', name: 'Boyan', role: 'Eight, works for a stork', building: null, look: L({ build: 'child', skin: 0xf0c8a4, coat: 0xe9dcc0, hair: 0x4a3020, hatStyle: 'none' }), lines: [
    { t: 'I bring him frogs. He does not need them. But he knows me.' },
    { t: 'In autumn he goes to Africa. I asked him to bring me something. In spring he had an arrow in him! It had come all that way. He did not make a fuss.' },
    { t: 'There is a giant\'s bath. The giant is dead, but it is still warm, because of Hrytsko.' } ] },
];

// ---- the roses, which have to be off the bush before the sun is on them
const ROWS = [
  ['At the top, where the light comes first', 'They are open already', 'You run up the hill, and the sun runs up on the other side, and it is a dead heat. You get half a basket. Grandmother Elena smells at it. "Six o\'clock", she says. "And a little of ten past."', 26, 8],
  ['At the bottom, by the stream', 'It is black down there, and cold', 'You pick by feeling. Everything is wet: the leaves, your sleeves, your knees. When it gets light you see that you have filled three baskets, and one glove that somebody lost last year. Grandmother Elena puts her whole face in. She says nothing at all for a while.', 54, 14],
  ['Along the wall, where the bees are', 'They get up early too', 'They do not mind you. You pick one, they pick the next. By the end you have two baskets, eleven bees, and have not been stung once. "They sting only people who are in a hurry", she says.', 40, 12],
];
function roses(T) {
  const { G, s, w } = T, m = monthOf(s.day), out = [];
  if (m === 5 || m === 6) { const done = Math.floor(w.pick ?? -9) >= Math.floor(s.day); out.push({ label: 'Get up at four, and pick', icon: 'leaf', hint: done ? 'You have been. It is a flower by now' : 'She pays by the basket, and wakes everybody herself', disabled: done, run: () => G.panel({ type: 'event', icon: 'leaf', theme: 'shore', title: 'Before the sun', text: 'It is dark. The whole hillside smells so strongly that it is almost a noise. Women, children, two soldiers and a judge are standing about with baskets. "The sun comes over the sea at five", says Grandmother Elena. "What has got light on it is worth half. Which row?"', choices: ROWS.map(([label, hint, text, gold, morale]) => ({ label, hint, icon: 'leaf', run() {
    const again = !!w.pick; w.pick = Math.floor(s.day) + 1.3; if (hourOf(s.day) > 5) s.day = Math.floor(s.day) + 1.24; s.flags.freshDay = s.day; T.back('roses', 'Off the bush', text, gain(T, { gold, morale, calm: 1, learn: again ? null : ['nature', 4] })); } })) }) }); }
  else out.push({ label: 'Help with the bushes', icon: 'spade', hint: m < 5 ? 'They will be in flower in May' : 'They have been in flower. You are late, or very early', disabled: s.day - (w.prune ?? -99) < 6, run() { w.prune = s.day; T.back('roses', 'Thorns', 'You cut what she points at. After a time you begin to see it for yourself: this one wants to be a tree, and that one is only pretending. She takes the knife away from you before you get too fond of it, and gives you bread with last year\'s roses on it.', gain(T, { morale: 7, calm: 1, learn: w.pruned ? null : ['nature', 2] })); w.pruned = 1; } });
  out.push({ label: 'Buy a drop of the oil', icon: 'bottle', hint: '30 crowns, in a bottle as long as your thumb', disabled: T.poor(30) || s.day - (w.drop ?? -99) < 30, run() { T.pay(30); w.drop = s.day; T.back('roses', 'One drop', 'You open it in the cabin, to look. Then you close it. It makes no difference any more. The ship smells of roses down to the ballast. For a month everybody on board is a little more polite, and a gull has fallen in love with the mainmast.', [...gain(T, { morale: 16, calm: 2 }), '-30 crowns']); } });
  return out;
}

// ---- the old Cossack in the bath
const STORY = [
  ['Of the sheep that travelled in a hammock', 'It is even true', 'He laughs without a sound, for so long that you begin to be anxious. "In a HAMMOCK", he says at last. He makes you tell it again, and does the sheep himself.'],
  ['Of the storm in which you were afraid', 'You have not told anybody', 'He listens to it to the end, and nods, or rather he shakes his head, which is the same. "Good", he says. "Those who were never afraid are all dead. I know. I have buried them. Very cheerful people."'],
  ['Of your home, and what it looks like in the morning', 'It takes you longer than you thought', 'You tell him of mud, and the tide, and a kettle. He has shut his eyes. "There are reeds?" he asks. There are reeds. "Then it is the same place", he says.'],
];
function pipe(T) {
  const { G, s, w } = T, told = w.told || 0, wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day), out = [];
  if (told < STORY.length) { const [what, hint, text] = STORY[told]; out.push({ label: `Tell him a story. ${what}`, icon: 'speech', hint: wait ? 'Tomorrow. One a day, or they run out' : hint, disabled: wait, run() { w.told = told + 1; w.sat = s.day; T.back('bath', what, text, gain(T, { morale: 7, calm: 1, learn: ['folk', 2] })); } }); }
  if (told && !G.hasTool('bulava')) out.push(roll(T, 'bath', { label: 'Smoke his pipe', title: 'As long as your forearm', icon: 'flame', hint: wait && w.green ? 'Tomorrow. You are still the colour of a bottle' : 'It is lit with a coal, and there is a goat asleep downwind of it', disabled: !!w.green && Math.floor(w.green) >= Math.floor(s.day), check: { skill: 'nerve', study: 'folk', dc: 14 - told, past: 'privateer' },
    win: 'You take one breath. Somewhere a bell rings. You see your grandmother, and she is disappointed. Then you let the smoke out again, slowly, through the nose, and hand the pipe back with a steady hand. Hrytsko gets up. It takes him some time. "Keep it", he says. "I am eighty. I ought to stop. Show it to my cousins, if they come alongside. They will know the teeth."', lose: 'You take one breath. The vault of the bath comes down slowly, has a look at you, and goes back up. When you can see again you are lying in the grass with the goat, and she has laid her chin on your chest. "That was better than the Pasha", says Hrytsko. "He cried."',
    done(ok) { if (ok) return [...gain(T, { fame: 6, gift: 'bulava' }), 'Cossack boats leave you in peace']; w.green = s.day; return ['You are the colour of a bottle until tomorrow']; } }));
  if (s.towns.caffa?.oksana && !w.oksana) out.unshift({ label: 'Ask who is singing', icon: 'crew', lean: 'kind', run() { w.oksana = 1; G.lean('kind'); T.back('bath', 'The chin', 'Between two walls of the giant\'s bath a line has been put up, with washing on it. A young woman is hanging up a shirt, and singing, and she stops. You last saw her in Caffa, at the Gate. She looks different with a wind on her.\n\n"She says that she is my son\'s", says Hrytsko. "She says that somebody opened a door, and did not even ask what she could do." He is looking at the wall while he says it. "She can sing. That is what she can do. I have told her that she is flat. She is not flat."\n\nHe takes your hand in both of his, and holds on to it for about as long as one can hold one\'s breath.', gain(T, { fame: 14, morale: 18, fortune: 1 })); } });
  if (!out.length) out.push({ label: 'Sit in the sun with him', icon: 'sun', run() { T.back('bath', 'In the sun', 'Neither of you says anything. The goat says something. It is quite a good afternoon.', gain(T, { calm: 3 })); } }); return out;
}

export const VARNA = {
  id: 'varna', name: 'Varna', theme: 'varna', speech: 'slavonic', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'Wide water, a long white beach, and a hill behind the town that is pink. Some of the sailors say that it is the sunset. It is eleven in the morning. In the middle of the houses stand walls of brick and stone, taller than any minaret, with trees growing out of the tops, and people have hung their washing between them. On every chimney stands a stork, on one leg, as if they had only so many legs to go round.',
    again: ['The storks look round when you come in, and then away again. You are known here.', 'Sacks, sacks and sacks. A man with a pencil shakes his head at you warmly, which means yes.'],
    towed: 'Six fishermen bring you in. They ask if you are well, and you nod, and they are very sorry for you. It takes a while until somebody explains it.',
    skele: 'A long wooden quay, white with flour. Dimitar counts the sacks as they go by, and makes a stroke for each, and at every hundredth stroke he eats a walnut. One can see by the shells how the harvest was.',
    dubrova: 'It is the only house in the street with glass in the windows. Inside stand scales, a crucifix, a portrait of the Sultan, and a jar with coins of nineteen countries for people who do not know what they owe. "We are not on anybody\'s side", says Marin Gradić. "We are on the corner."',
    stork: 'Low beams, a stove like a small whitewashed church, strings of peppers. Everybody moves up. Rada puts a glass in front of you, the size of a thimble. It is not a thimble\'s worth.',
    roses: 'Forty rows go up the hill, and between them stands a hut with a chimney and a copper pot with a long nose. Grandmother Elena is looking at the pot as one looks at a child who has gone quiet.',
    bath: 'The Romans have built this to wash in, and it is as high as Saint Paul\'s. The roof has gone, and the sky has come in. In a corner of the hot room, on a carpet, between a goat and a kettle, sits a very large old man with one lock of white hair and a moustache down to his chest. "Shut the door", he says. There has been no door for a thousand years.',
    church: 'Seven steps go down from the street, and then one is standing in gold. It is small and dark, and every inch is painted. The saints have large eyes. They have had to get used to the light.',
  },
  fee: 'Dimitar takes {n} crowns for the Sultan, and gives you a walnut on his own account.',
  market: { flag: 'ragusa', sells: { wax: 0.5, hides: 0.6, wool: 0.5, timber: 0.4 }, guests: ['roseoil', 'salt', 'wine'], wants: ['tin', 'broadcloth', 'linen', 'copper', 'sugar', 'glass'], greet: 'Everything is weighed twice: once for you, and once for the man who is standing behind you.' },
  tells: ['kaliakra', 'mesembria', 'sulina', 'rocks', 'leuke'],
  idle: ['"They say that the stork on the bath-house is the same one since my father\'s time", says somebody. "They say that about my mother-in-law too."', '"The Pope has put ten days in his pocket", says a shepherd. "I asked the sheep. They have not noticed."', '"The king who fell here", says an old man, "did not fall. He is a hermit in Spain. My uncle spoke to a man who had sold him a chicken."'],
  choices: { roses, bath: pipe },
  goal: (T) => (!T.G.hasTool('bulava') ? { text: 'An old Cossack lives in the ruins of the Roman bath, and likes stories', building: 'bath' } : monthOf(T.s.day) === 5 || monthOf(T.s.day) === 6 ? { text: 'At the Rose House they pick before the sun is up', building: 'roses' } : null),
};
