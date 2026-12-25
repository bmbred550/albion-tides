/**
 * Paris in 1588: a city up a river like London, only more so. The streets are in js/city/paris.js.
 * Bernard Palissy, who burned his furniture to melt a glaze, explained that stone fish had once been real ones, and sat in the Bastille from 1588
 * for his faith; the surgeon Ambroise Paré, his wooden hands, and the trial of the bezoar stone that did not help; the barricades of 12 May 1588;
 * the bridge and the town hall that would not be finished are real. The talks and the other people are invented. See docs/GAME_DESIGN.md.
 */
import { patronsIn } from '../patrons.js';
const HOUSES = {
  greve: { name: 'The Place de Grève', prompt: 'Speak on the Grève', icon: 'harbour', who: 'margot', kind: 'quay', stock: [[8, 'Enough for London, and dessert'], [20, 'Enough for a long look about you']], food: 'Biscuit, onions, butter, eleven cheeses, and a note about which of them must not be left alone with which.', mend: 'A river carpenter walks round your ship three times. "She has been in the sea", he says, full of pity.', hire: 'A cook, another cook, a student, and a man who only wants to get away from the two cooks.', hands: 'Two of them are cooks' },
  halles: { name: 'The Halles', prompt: 'Enter the Halles', icon: 'merchants', who: 'perrette', kind: 'market' },
  pinecone: { name: 'The Pine Cone', prompt: 'Enter the Pine Cone', icon: 'tavern', who: 'colas', kind: 'inn', sleep: 'Three nights over the Pine Cone', nights: ['Under your window two students are arguing about whether the soul has corners. At four o\'clock they agree. It is the first time, and they are both quite lost.', 'All night long the carts come in with cabbages for the Halles. In the morning you have dreamed of an army, and it was green.', 'It smells of bread from three o\'clock on. You lie there and think of nothing else until six.'], listen: 'At the students\' table' },
  bastille: { theme: 'study', name: 'The Bastille', prompt: 'Visit a prisoner in the Bastille', icon: 'castle', who: 'bernard' },
  surgeon: { theme: 'study', name: 'Master Ambroise', prompt: 'Knock at the surgeon\'s', icon: 'jar', who: 'ambroise' },
  notredame: { theme: 'nave', name: 'Notre-Dame', prompt: 'Enter Notre-Dame', icon: 'church', who: 'quentin', kind: 'church', listen: { label: 'Sit under the round window', hint: 'It is blue, and then it is not', title: 'Half past four', text: 'At noon it is only a round of glass. But at half past four the sun comes round the corner, and then the whole floor is covered with red and blue, and an old woman stands up and sweeps it. She sweeps all round the red bits.' } },
  books: { theme: 'study', name: 'The Bookseller', prompt: 'Look at the books', icon: 'book', who: 'denise', kind: 'school', study: 'relics', lesson: { label: 'Read in the back room', title: 'The back room', text: 'Denise puts you on a ladder, between Livy and a cat. "Read as much as you like", she says, "but do not bend the corners." When you look up it is dark.' }, words: { label: 'Learn French from Denise', title: 'Like a book', text: 'She lets you read the menu of the Pine Cone aloud, and corrects you at every vowel. By the evening you can order anything. You have not understood a word of it, but you have got the melody.' } },
};

const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x5a3a24, hairStyle: 'short', beard: 'none', coat: 0x4a4038, trim: 0xf4efe2, hose: 0x2f2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'flat', ruff: false, ...o });
const PEOPLE = [
  { id: 'margot', name: 'Margot', role: 'Rules the riverbank', building: 'greve', look: L({ dress: 0x2f5a7a, coat: 0x2f5a7a, apron: 0xf4efe2, build: 'broad', hatStyle: 'coif', hat: 0xf4efe2 }), lines: [
    { t: 'Wine lands here, wood lands there, hay lands over there, and the English land where I say.' },
    { t: 'In May they rolled barrels into all the streets, filled them up with paving stones, and the King had to leave. By evening everybody wanted his own barrel back. That was the real battle.' },
    { t: 'The new town hall? They began it in the year 33. My grandmother was asked to the opening. She still has the dress.' } ] },
  { id: 'perrette', name: 'Perrette', role: 'Queen of the cabbages', building: 'halles', look: L({ dress: 0x7a4a2f, coat: 0x7a4a2f, apron: 0xe8dcc0, hatStyle: 'coif', hat: 0xf4efe2, build: 'broad' }), lines: [
    { t: 'You want to touch it? Buy it. You want to smell it? That is free. But breathe in only once.' },
    { t: 'There are three hundred thousand people in this town, and every morning they are hungry again. One would think that they did it on purpose.' } ] },
  { id: 'colas', name: 'Colas', role: 'Landlord, keeps the students\' books for them', building: 'pinecone', look: L({ beard: 'moustache', apron: 0xf4efe2, coat: 0x8a3b2c, build: 'broad', hatStyle: 'none' }), lines: [
    { t: 'Villon drank here, and Rabelais. Villon did not pay. I have the bill on the wall. It is my best picture.' },
    { t: 'They leave me their books as a pledge. I have now got all of Aristotle and not a single spoon.' } ] },
  { id: 'bernard', name: 'Master Bernard', role: 'Seventy-eight, a potter, and in prison', building: 'bastille', look: L({ beard: 'full', hair: 0xe0dcd4, coat: 0x6a5a48, hatStyle: 'cap', hat: 0x5a4a3c, cloak: 0x4a4038 }), lines: [
    { t: 'I burned the garden fence, and then the table, and then the floor. My wife ran through the town and shouted that I had gone mad. But the glaze melted, Captain. White as milk.' },
    { t: 'The King came to see me himself. "Good man", he said, "if you do not change your religion, I shall be forced to leave you here." I said: "Sire, you pity me, but it is I who pity you. A king ought not to say: I am forced."' },
    { t: 'I have no Latin. I read the book that everyone can read who has eyes: the sky and the earth.' } ] },
  { id: 'ambroise', name: 'Master Ambroise', role: 'Surgeon to four kings', building: 'surgeon', look: L({ beard: 'full', hair: 0xcac4bc, coat: 0x26242a, ruff: true, hatStyle: 'cap', hat: 0x26242a }), lines: [
    { t: 'I bandaged him, and God healed him. I always say that. It is true, and nobody can send the bill back.' },
    { t: 'When I was young they poured boiling oil into every wound. One evening I ran out of oil. In the morning the ones who had had none were asleep, and the others were screaming. Since then I look first, and read afterwards.' },
    { t: 'This hand has springs in it. Le petit Lorrain made it for a captain. He can hold his reins with it, and his spoon. Not his temper.' } ] },
  { id: 'quentin', name: 'Quentin', role: 'Bell-ringer, talks to the monsters', building: 'notredame', look: L({ coat: 0x5a5048, build: 'broad', hatStyle: 'hood', hat: 0x5a5048 }), lines: [
    { t: 'The third from the left is called Gustave. He spits when it rains. He does not mean you.' },
    { t: 'They say that it took two hundred years to build. It did not. It took two hundred years of lunch.' } ] },
  { id: 'denise', name: 'Denise', role: 'Sells books on the bridge, and from under the bridge', building: 'books', look: L({ dress: 0x5a2f4a, coat: 0x5a2f4a, hairStyle: 'bun', hatStyle: 'none', trim: 0xd9c08a }), lines: [
    { t: 'That one is forbidden, and that one, and that one is very forbidden. They are on the lower shelf, where the censor has his bad knee.' },
    { t: 'There is a gentleman in town from Bordeaux who has written a thousand pages about himself. I thought: what cheek. Then I read it. It is about me.' } ] },
  ...patronsIn('paris'),
];

// ---- the fish on the hill
const HOW = [
  ['The Flood carried them up', 'Every priest says so', '"In forty days?" says Master Bernard. "And they lie in layers, one over the other, small ones with small ones, like spoons in a drawer? That was a very tidy Flood." He pushes the stone back to you. "Do not tell me what you have read. Look at it. Is it a fish that has been thrown there, or one that lived there?"'],
  ['A star shone on the stone, and made a picture of a fish', 'The professors at the Sorbonne say so', '"And why", asks Master Bernard, "did the star put a little fish inside the big one, half eaten?" He turns the stone over. It is so. You both look at it. "They have never turned it over", he says. "They have such beautiful hands."'],
  ['There was water there, and it had fish in it', 'You have seen what lies on the bottom of a harbour', ''],
];
function potter(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('bastille', t, x, r), wait = (w.fishday ?? -9) + 1 > s.day;
  return [
    w.fish ? { label: 'Bring him something to look at', icon: 'shell', hint: 'He has only the one window', run() { G.addMorale(3); say('A shell from Dover', 'He holds it up to the bars, and turns it, and lays it against his cheek. "Eleven ribs", he says. "The ones in the hill at Meudon have nine." He is quite somewhere else. When the warder comes with the keys, he has to say it twice.', ['Morale +3']); } }
      : { label: 'Ask him about the fish on the hill', icon: 'fish', hint: wait ? 'Tomorrow. He would like you to look first' : 'He has a stone, and it has scales', disabled: wait, run: () => G.panel({ type: 'event', icon: 'fish', theme: 'study', title: 'A fish made of stone', text: 'From under his mattress he takes a flat stone, and puts it on your knees. It is a fish, with every scale, and with its mouth open. "I dug it up on a hill", says Master Bernard. "Three days\' ride from the sea, and as high as the towers of Notre-Dame. I put up a notice in all the streets: I will explain it, one crown a head, and four crowns back if anyone can prove me wrong. All the doctors came. Nobody ever got the four crowns." His eyes are eighty years old, and about eight. "Well? How did it get up there?"', choices: [...HOW.map(([label, hint, no], i) => ({ label, hint, icon: ['wave', 'star', 'fish'][i], quiet: true, run() {
        w.fishday = s.day; if (i !== 2) return say('Turn it over', no); w.fish = 1; G.learn('nature', 6); G.addFame(6); const gift = G.giveGift('stonefish');
        say('It lived there', '"IT LIVED THERE!" shouts Master Bernard, so that the warder drops his soup. "It swam about on a hill, only it was not a hill yet! There was mud, and it lay down in it, and the mud turned to stone, and nobody asked how long it took!" He has to sit down. "How long DOES it take?" you ask. He opens his mouth, and shuts it again. One can hear the Seine.\n\n"That", he says, "I am not going to say in here." And he gives you the fish. "Take it out with you. One of us ought to."', ['Natural history: 6 notes', 'Fame +6', gift].filter(Boolean)); } })), { label: 'You will look at it for a while', cancel: true, quiet: true, run: () => T.open('bastille') }] }) },
    { label: 'Give the warder something for a fire and a blanket', icon: 'fire', lean: 'kind', hint: w.warm ? 'He has two blankets. He has given one to the man next door' : '25 crowns. It is a stone room, and he is seventy-eight', disabled: !!w.warm || T.poor(25), run() { w.warm = 1; T.pay(25); G.lean('kind'); G.addMorale(10); const f = G.addFortune(1); say('A proper fire', '"I know something about fires", says Master Bernard. He holds his hands to it, and looks round the cell, as if out of old habit, for a chair that one could burn. "No", he says to himself. "No. Not any more. I know how it comes out."', ['-25 crowns', 'Morale +10', ...(f ? ['Fortune +1'] : [])]); } },
  ];
}
// ---- the stone against all poisons
function surgeon(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('surgeon', t, x, r), hurt = s.life.hp < G.maxHealth();
  const WAYS = [
    ['Give it to somebody who is ill, and see if he gets better', 'That is what everybody does', '"He gets better", says Master Ambroise. "Most people do. They get better with the stone, without the stone, and in spite of the stone. What have you learned?" You think about it. Nothing. "Quite right", he says. "Again."'],
    ['Ask a famous doctor', 'He has written a book', '"I am a famous doctor", says Master Ambroise. "I have written several. I know nothing about it. That is why we are sitting here."'],
    ['Two dogs, one stone, and no poison at all', 'First see what happens when nothing is the matter', ''],
  ];
  return [
    w.stone ? { label: 'Ask what became of the stone', icon: 'gem', run: () => say('A very good paperweight', 'It lies on a heap of letters by the shutters. "It is excellent against draughts", says Master Ambroise.') }
      : { label: 'Ask about the stone against all poisons', icon: 'gem', hint: 'It comes from the stomach of a Persian goat, and cost a farm', run: () => G.panel({ type: 'event', icon: 'gem', theme: 'study', title: 'The bezoar', text: '"King Charles had one", says Master Ambroise. "He asked me whether it was good against every poison. I said no. He was a king, so he tried it out on a cook who was to be hanged. The cook believed in it, poor man. I sat with him to the end. It took seven hours, and I have never forgiven the stone, or the King, or me." He puts a brown pebble on the table. "A widow has just paid six hundred crowns for this one. I want to be able to tell her something, and nobody shall die of it. How would YOU ask a stone a question?"', choices: [...WAYS.map(([label, hint, no], i) => ({ label, hint, icon: ['health', 'book', 'gem'][i], quiet: true, run() {
        if (i !== 2) return say('Again', no); w.stone = 1; G.learn('relics', 3); G.learn('nature', 4); G.addFame(8); G.addMorale(6);
        say('Nothing', 'He looks at you over his glasses for quite some time. "No poison", he says. "Only the stone, and what people SAY about the stone."\n\nSo you put it into the water of one dog, and tell nobody which. The widow comes, and the apothecary, and two students, and they all see it at once: that one! How bright his eyes are! How his coat shines! It is the other dog. "Madam", says Master Ambroise gently, "it works on people. But one need not swallow it." The dogs have had a very good day.', ['Relics: 3 notes', 'Natural history: 4 notes', 'Fame +8', 'Morale +6']); } })), { label: 'Leave it for now', cancel: true, quiet: true, run: () => T.open('surgeon') }] }) },
    { label: 'Have your wounds looked at', icon: 'health', hint: !hurt ? 'You are perfectly well. He is a little disappointed' : '30 crowns. No boiling oil', disabled: !hurt || T.poor(30), run() { T.pay(30); s.life.hp = Math.min(G.maxHealth(), s.life.hp + 8); s.day += 0.3; say('Egg yolk, oil of roses, turpentine', 'It smells like a cake that has been painted. He ties it up so neatly that you would like to show it to people. "I have bandaged it", he says. "The rest is not my department."', ['You are on the mend', '-30 crowns']); } },
  ];
}
// ---- the monsters on the gallery
function monsters(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('notredame', t, x, r), up = w.up != null && s.day - w.up < 1, ck = { skill: 'eyes', study: 'folk', dc: 12, past: 'player', lean: 'curious' };
  return [{ label: 'Go up to the monsters', icon: 'sight', check: up || w.face ? null : G.odds(ck), hint: up ? 'Tomorrow. It was a great many steps' : w.face ? 'Gustave will be pleased' : 'Quentin says that one of them is a portrait. Which?', disabled: up, run() {
    if (w.face) { w.up = s.day; G.addMorale(5); G.calm(2); return say('Among friends', 'It has rained, and Gustave is spitting in a fine long curve out over the square. You lean beside him with your elbows on the wall. It is the best place in Paris: from here one sees everything, and nobody asks what one is doing there.', ['Morale +5', 'You are no longer uneasy']); }
    G.attempt({ title: 'One of them is a portrait', icon: 'sight', check: ck, settle: (r) => { w.up = s.day; s.day += 0.05; G.calm(2); if (r.ok) { w.face = 1; G.learn('folk', 5); G.addFame(6); G.addMorale(9); } else G.addMorale(4);
      return { text: r.ok ? 'There are dogs with wings, a pig with a harp, and somebody who is all throat. You go along the gutter from one to the next. And then there is one, quite at the back, where nobody can see it from below: no horns, no beak. It is a man with a cold. He has a swollen nose and a woollen cap, and he looks so cross at having to be up here in November that you say "Bless you" aloud.\n\n"That is the master mason", says Quentin. "His own men did it. They told him about it on the last day, from a good distance." Tales and customs: 5 notes. Fame +6. Morale +9' : 'You choose the one with the tongue. Quentin is hurt. "That is a devil", he says. "Do you know many people like that?" Then you both look at the view, and you can see as far as the hills, and it was worth the steps. Morale +4', then: () => T.open('notredame') }; } }); } }];
}

export const PARIS = {
  id: 'paris', name: 'Paris', theme: 'paris', speech: 'french', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The river winds so much that you have already seen the towers from the left, from the right, and twice from behind. Then there are roofs, blue and steep, more of them than you would have thought possible, and an island lies in the river like a ship that has been moored and built over. People are leaning on the bridge. They look at your ship, they look at your hat, and they discuss it.',
    again: ['"The English hat is back", says somebody on the bridge. It is not meant unkindly. It is not meant kindly either.', 'They have put one more stone on the Pont Neuf. You are nearly sure of it.'],
    towed: 'Four horses pull you up the river, with a boy asleep on the first one. All along the bank people come out and give you advice.',
    greve: 'There is no wall here, only a beach of trodden mud, right in the middle of the city, and everything that three hundred thousand people eat, drink and burn is carried up it on somebody\'s back. Behind it stands half a town hall. It has a very fine front door, and nothing at all upstairs.',
    halles: 'You hear it three streets away. Under the round roofs lie cabbages like cannonballs, and cannonballs of butter, and a pike that is still looking at people. On the edge, behind glass, somebody sells gloves that smell of violets, for one needs them here.',
    pinecone: 'The ceiling is black from two hundred years of candles and of conversation. On the wall hangs an unpaid bill in a gold frame. "Sit down with the students", says Colas. "They know everything. But count your chairs."',
    bastille: 'Eight towers and a drawbridge, for one old man who is not of the King\'s religion. He sits at the window in a cap, and has lined up on the sill a snail, a pebble, half a fern and a bit of green glaze. "Come in", he says. "It is the only house in Paris where one is not disturbed."',
    surgeon: 'Knives lie in a row by size, and beside them a row of hands: of iron, with little wheels, and one of glued paper that can hold a pen. An old gentleman gives you the paper one to shake. "Firm, is it not?" he says.',
    notredame: 'Outside it is stone and angels. Inside it is mostly darkness, very high, and somebody has hung a round blue window up in it to dry. You take off your hat without noticing. A long way above you, somebody has a cold, and it echoes.',
    books: 'A shop as wide as a door and as deep as a bridge. Half of it hangs over the water. "If the censor comes", says Denise, "the back shelf goes down on a rope. The fish are extremely well read."',
  },
  market: { flag: 'france', sells: { gloves: 0.45, books: 0.5, wine: 0.6, linen: 0.5, salt: 0.4 }, guests: ['silk'], wants: ['wool', 'tin', 'herring', 'pepper', 'furs'], greet: 'English wool? Good. English cheese? We shall not speak of it.' },
  tells: ['gaillard', 'etretat', 'saintmichel', 'carnac', 'maid', 'cordouan'],
  idle: ['"The King has left, the Duke has stayed, and bread has gone up", says a water carrier. "The third is the news. The other two are only names."', '"The new bridge has a third arch!" somebody calls in at the door. The students stand up and drink to it. It turns out to be the old third arch.', '"In Paris nobody is ever lost", says a man with a hired mule. "One is only on the way to somewhere more interesting."'],
  choices: { bastille: potter, surgeon, notredame: monsters },
  goal: (T) => (!T.w.fish ? { text: 'An old potter in the Bastille has a fish made of stone', building: 'bastille' } : !T.w.stone ? { text: 'How does one ask a stone a question?', building: 'surgeon' } : !T.w.face ? { text: 'One of the monsters on Notre-Dame is a portrait', building: 'notredame' } : null),
};
