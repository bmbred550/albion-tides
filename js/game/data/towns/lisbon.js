/**
 * Lisbon in 1589: a white town on seven hills, which has belonged to the King of Spain for nine years and is waiting for a king of its own.
 * The streets are in js/city/lisbon.js. King Sebastian, who did not come back from Morocco in 1578 and is expected on a foggy morning, the poet
 * Camões, who is said to have swum ashore with his poem, the map-makers Teixeira, the rhinoceros of 1515, the English before the walls in May 1589
 * and the House of India are real. The people are invented, and so are the missing line and the island. See docs/GAME_DESIGN.md.
 */
import { patronsIn } from '../patrons.js';
const HOUSES = {
  ribeira: { name: 'The Ribeira', prompt: 'Speak on the Ribeira', icon: 'harbour', who: 'gaspar', kind: 'quay', stock: [[8, 'Enough for Seville, or Finisterre'], [20, 'Enough for a long look about you']], food: 'Biscuit, olives, onions, and salted cod in planks. "There is a recipe for every day of the year", says Gaspar. "On the twenty-ninth of February we eat out."', mend: 'They build ships here that go to India and back. Yours goes to England. They are very gentle with her.', hire: 'Two from Alfama, one from the Azores, and one who has been to Japan and cannot make anybody believe it.', hands: 'They have all been farther than you' },
  india: { name: 'The House of India', prompt: 'Enter the House of India', icon: 'merchants', who: 'brites', kind: 'market' },
  sardine: { name: 'The Sixth Sardine', prompt: 'Enter the Sixth Sardine', icon: 'tavern', who: 'beatriz', kind: 'inn', sleep: 'Three nights in the Alfama', nights: ['The street under your window is as wide as one donkey. In the night two donkeys meet there. You get to know both of the owners.', 'Somebody is singing, two houses down, about a person who has gone away. In the morning you ask who it was. "Nobody yet", they say. "She is practising."', 'A cat, a second cat, a bell, a sardine seller, and the sun on a white wall. It is five o\'clock.'], listen: 'Over the sardines' },
  maps: { theme: 'study', name: 'The Map-maker', prompt: 'Knock at the map-maker\'s', icon: 'globe', who: 'teixeira' },
  steps: { theme: 'shore', name: 'The King\'s Steps', prompt: 'Go down to the steps', icon: 'boat', who: 'ines' },
  cathedral: { theme: 'nave', name: 'The Cathedral', prompt: 'Enter the cathedral', icon: 'church', who: 'canon', kind: 'church', listen: { label: 'Sit down for a while', hint: 'It is cool, and smells of wax', title: 'Two ravens', text: 'Two ravens live in the cloister. They came with the bones of Saint Vincent, on the ship, four hundred years ago. Not these two, says the canon. But they do not like to hear that said.' } },
};

const L = (o) => ({ build: 'slim', skin: 0xe0b48c, hair: 0x2a1c14, hairStyle: 'short', beard: 'none', coat: 0x4a4038, trim: 0xe8dcc0, hose: 0x3a3230, dress: null, apron: null, cloak: null, hat: 0x2b2624, hatStyle: 'flat', ruff: false, ...o });
const PEOPLE = [
  { id: 'gaspar', name: 'Gaspar', role: 'Harbour pilot, counts ships', building: 'ribeira', look: L({ beard: 'full', hair: 0x8a8078, coat: 0x2f4f6b, build: 'broad' }), lines: [
    { t: 'You are from Hamburg. I can see that at once. You are from Hamburg, because if you were from England I should have to write a letter, and I have no ink.' },
    { t: 'Five ships go to India in March. We ring the bells for five. In the summer after the next one we ring them again, and count.' },
    { t: 'In May your Drake stood out there with a hundred and fifty ships, and did not come in. The cannon were ready, and so was lunch. We had to eat it all ourselves.' } ] },
  { id: 'brites', name: 'Dona Brites', role: 'Knows pepper by the sound', building: 'india', look: L({ dress: 0x6a2f3a, coat: 0x6a2f3a, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4efe2 }), lines: [
    { t: 'Listen. That is good pepper. And that is good pepper with a little gravel in it, to keep it company.' },
    { t: 'The King of Spain owns this house now. He has never come to see it. We leave a chair out for him, in the draught.' },
    { t: 'Blue tiles, Captain? They keep the house cool, and the neighbours busy looking.' } ] },
  { id: 'beatriz', name: 'Beatriz', role: 'Cooks, and knows ten songs of a poem by heart', building: 'sardine', look: L({ dress: 0x2f5a7a, coat: 0x2f5a7a, apron: 0xf4efe2, build: 'broad', hairStyle: 'bun', hatStyle: 'none' }), lines: [
    { t: 'He sat at that table. Camões. One eye, no money, two helpings. He paid with a verse, and my mother said: "What am I to do with this?" Now people come from Coimbra to look at the table.' },
    { t: 'Six sardines on a plate. Five are for you. The sixth is for whoever comes in late.' },
    { t: 'It is a word that you have not got in English. It is when you miss somebody and would not like to stop.' } ] },
  { id: 'teixeira', name: 'Mestre Luís', role: 'Draws the world, by the yard', building: 'maps', look: L({ beard: 'short', coat: 0x26242a, ruff: true, hatStyle: 'cap', hat: 0x26242a }), lines: [
    { t: 'My father drew maps, my brother draws maps, my son draws on the walls. He has put in a coast that I rather believe.' },
    { t: 'A map is a letter to somebody who has not set out yet.' },
    { t: 'The King has forbidden us to show the way to India to foreigners. So kindly do not look at that wall. It is the left one.' } ] },
  { id: 'ines', name: 'Dona Inês', role: 'Is waiting for the King', building: 'steps', look: L({ dress: 0x26242a, coat: 0x26242a, cloak: 0x26242a, hair: 0xd8d0c8, hairStyle: 'bun', hatStyle: 'hood', hat: 0x26242a }), lines: [
    { t: 'He was twenty-four, and he would not listen to anybody. He rode off into the sand at Alcácer Quibir, and nobody saw him fall. So he has not fallen. That is only logic.' },
    { t: 'It will be in the morning, and there will be fog. Everybody knows that much. What nobody knows is which morning.' },
    { t: 'I bring a dry cloak every day. It has been eleven years. He will be cold.' } ] },
  { id: 'canon', name: 'Canon Simão', role: 'Looks after the ravens', building: 'cathedral', look: L({ coat: 0x1f1d22, cloak: 0x1f1d22, hatStyle: 'cap', hat: 0x1f1d22, build: 'broad' }), lines: [
    { t: 'You are a Lutheran. Never mind. Sit at the back, and sing the tunes.' },
    { t: 'The ravens have the title of canons, and a salary. I have looked it up. Theirs is better.' } ] },
  { id: 'tome', name: 'Tomé', role: 'Ten, has seen a rhinoceros on a tower', building: null, look: L({ build: 'child', coat: 0xc9942f, hatStyle: 'none' }), lines: [
    { t: 'Her name was Ganda. My great-grandfather held the rope. He said that she was very polite, and that it was not a good rope.' },
    { t: 'They made her fight an elephant, down there in the square. The elephant looked at her, and went home.' },
    { t: 'The King sent her to the Pope for a present, and the ship went down. But rhinoceroses can swim. I asked. So she has got off somewhere.' } ] },
  ...patronsIn('lisbon'),
];

const ask = (T, house, icon, title, text, list) => T.G.panel({ type: 'event', icon, theme: house === 'maps' ? 'study' : house === 'steps' ? 'shore' : 'tavern', title, text, choices: [...list, { label: 'Think about it for a while', cancel: true, quiet: true, run: () => T.open(house) }] });
// ---- the missing line: the poem goes from the sea to what the sea costs, and the right line has to do both and to stop where the others stop
function poem(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('sardine', t, x, r), wait = (w.poemday ?? -9) + 1 > s.day;
  const LINES = [
    ['And there were eleven whales, and they were large.', 'It is true. You saw them', 'Beatriz thinks about it. "It is a good line", she says kindly. "It is a line for a different poem. There is nobody waiting in it."'],
    ['And on the quay, a hand that had not waved.', 'Somebody forgot, and has been sorry since', ''],
    ['And God be praised, for we came safely home!', 'It cheers people up', '"No", says Beatriz. "Then there would be no need for the poem. One does not write to somebody who is sitting at the table."'],
  ];
  if (w.poem) return [{ label: 'Say the verse together', icon: 'book', run: () => say('At the table', 'You begin, and Beatriz goes on, and at the last line the whole room says it: "And on the quay, a hand that had not waved." Somebody blows his nose. Then the sardines come, and it is over until tomorrow.') }];
  return [{ label: 'Ask about the poem with the missing line', icon: 'book', hint: wait ? 'Tomorrow. She is still thinking about your last one' : 'It got wet, and one line has run', disabled: wait, run: () => ask(T, 'sardine', 'book', 'Eight lines, and one of them is a stain', 'Camões was wrecked off the Mekong, says Beatriz, and swam ashore with one arm. The other held his poem out of the water. One page did get wet. She has it in a drawer. She reads it to you slowly:\n\n"The sails went down behind the edge of day.\nThe bells had stopped. The river kept its light.\nAnd every man had something still to say"\n\nand then there is a blue stain in the shape of a fish. "I have asked everybody", says Beatriz. "Bishops too. What do YOU think was there?"',
    LINES.map(([label, hint, no], i) => ({ label: `"${label}"`, hint, icon: 'quill', quiet: true, run() {
      w.poemday = s.day; if (i !== 1) return say('Not that one', no); w.poem = 1; G.learn('folk', 5); G.addMorale(12); const gift = G.giveGift('fogpoem');
      say('The stain', 'She says it under her breath, and then aloud. She holds the page up to the light. In the blue you can both see the tail of a letter that might be an h.\n\n"My husband went in the year 71", says Beatriz after a while. "I had my hands full of washing." She writes the line into the stain, very small. Then she writes out all of it again, for you. "For the fog", she says. "He held it over his head. It has never been wet since."', ['Tales and customs: 5 notes', 'Morale +12', gift].filter(Boolean)); } }))) }];
}
// ---- the map with one island too many
function maps(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('maps', t, x, r), wait = (w.mapday ?? -9) + 1 > s.day;
  const ISLES = [
    ['The one with a volcano, and smoke drawn over it', 'Pico, in the Azores', '"That is Pico", says Mestre Luís. "My aunt lives there. She will be interested to hear it."'],
    ['The one with seven bishops, seven towns, and not one harbour', 'Antilia. Everything is on it that one could wish for', ''],
    ['The one that is only a dot, with a bird beside it', 'The Berlengas', '"But that one is just round the corner!" says Mestre Luís. "I have been sick there."'],
  ];
  const list = w.isle ? [{ label: 'Look at the empty place in the ocean', icon: 'globe', run: () => say('Nothing', w.isle === 'keep' ? 'There it is, with its seven towns, and beside it in very small letters: "seen by nobody, wanted by all". Two captains have already asked him for the course.' : 'He has scraped it clean, and has drawn a small whale there. "One has to put something", he says. "Otherwise people begin to think."') }]
    : [{ label: 'Look for the island that is not there', icon: 'globe', hint: wait ? 'Tomorrow. You have been looking too hard' : 'He has put one in, and will not say which', disabled: wait, run: () => ask(T, 'maps', 'globe', 'One too many', 'The whole Atlantic lies on the table, with weights on its corners. "One of these islands does not exist", says Mestre Luís. "It has been on every map since my grandfather. Nobody dares to take it off, in case it is offended. A man who has really been at sea ought to be able to tell. What does a real island always have, and this one has not?"',
      ISLES.map(([label, hint, no], i) => ({ label, hint, icon: 'pin', quiet: true, run() {
        w.mapday = s.day; if (i !== 1) return say('That one is real', `${no} He gives you a glass of wine. "Look at what the sailors have written beside it", he says. "Sailors write down where one can land. Everything else is by monks."`);
        G.learn('globe', 6); const end = (k, t, x, more) => ({ ...more, quiet: true, run() { w.isle = k; const f = G.addFortune(1); G.addFame(10); say(t, x, ['Geography: 6 notes', 'Fame +10', ...(f ? ['Fortune +1'] : [])]); } });
        G.panel({ type: 'event', icon: 'globe', theme: 'study', title: 'No harbour', text: '"No harbour!" cries Mestre Luís. "A real island has a place where somebody has landed, and complained. This one has only bishops." He takes up the knife with which one scrapes parchment, and then he does not use it. He holds it out to you. "I grew up with it", he says. "You do it. Or do you think that one ought to leave it?"', choices: [
          end('gone', 'A whale', 'It takes no longer than peeling an apple. Seven towns, seven bishops, and a small mountain blow off the table. Under them is water, as it always was. He looks at it for a long time. "How large it is now", he says.', { label: 'Scrape it off', icon: 'knife', hint: 'Somebody might look for it, and run out of water', lean: 'careful' }),
          end('keep', 'Seen by nobody', 'You take the pen instead, and write something beside it in small letters. He reads it, and laughs until the Atlantic rolls itself up. "Seen by nobody, wanted by all." "It is the first true thing that has ever been written on that island", he says.', { label: 'Leave it, and write the truth beside it', icon: 'quill', hint: 'It has been of use to a great many people', lean: 'curious' })] }); } }))) }];
  return list;
}
// ---- the king who is to come on a foggy morning
function steps(T) {
  const { G, s, w } = T, hour = (s.day % 1) * 24, early = hour >= 4.5 && hour < 10, n = w.fog || 0, done = Math.floor(w.fogday ?? -9) >= Math.floor(s.day), say = (t, x, r) => T.back('steps', t, x, r);
  return [
    { label: 'Wait for the King with Dona Inês', icon: 'boat', hint: n > 2 ? 'She has kept your place' : done ? 'Not again today. The fog has gone up' : early ? 'It is the right hour, and there is fog on the river' : 'In the morning. Kings do not come out of the fog after ten', disabled: done || !early, run() {
      w.fogday = s.day; w.fog = n + 1; s.day += 0.08; const kind = () => { G.lean('kind'); G.addMorale(8); G.calm(2); };
      if (n === 0) { kind(); return say('A sail', 'The far shore has gone, and then the river goes too. You sit on the third step from the bottom. She has moved a little to one side. Somewhere out there an oar is creaking. She stands up. She has the cloak ready.\n\nIt is a man with cabbages.\n\n"Good morning, Dona Inês", he says. "Good morning, Zé", she says, and sits down again. "He is always so sorry about it", she tells you.', ['Morale +8', 'You are no longer so uneasy']); }
      if (n === 1) { kind(); G.learn('folk', 4); return say('What he was like', '"I was his nurse", says Dona Inês. "Everybody else is waiting for a king. They want him to throw out the Spaniards, and make the bread cheaper. I should only like to know whether he has got a cough." The fog drips from your hat. A gull walks by, and looks up at you both. Nobody comes, and it was not a bad morning.', ['Morale +8', 'Tales and customs: 4 notes']); }
      if (n === 2) { kind(); G.addFame(12); const f = G.addFortune(1); return say('A young man on the steps', 'This time somebody is there. He comes up the steps out of the white, twenty years old, in a torn shirt, and blue with cold: a ship\'s boy, who has fallen off a barge. He has no idea where he is. Dona Inês looks at him for a long time. You can hear the water running off him.\n\nThen she puts the cloak round him, does it up under his chin, and says: "You are late."\n\nHe lives with her now, in the Rua da Saudade. In the mornings the two of them come down here. She has made another cloak.', ['Morale +8', 'Fame +12', ...(f ? ['Fortune +1'] : [])]); }
      G.addMorale(4); G.calm(1); say('Third step from the bottom', 'The boy has brought bread. There are four of you now, with the man who sells cabbages. Nobody comes. It is really very pleasant.', ['Morale +4']); } },
    { label: 'Ask about the English in May', icon: 'flag', run: () => say('An odd siege', '"They stood before the wall, and called out that they had brought us a king", says Dona Inês. "I ran! I had the cloak over my arm! But it was only the Prior of Crato." She folds her hands. "One of your lords stuck his lance into the gate, and asked whether anybody would like to come out and fight for his lady. It was a Wednesday. We all had something to do."') },
  ];
}

export const LISBON = {
  id: 'lisbon', name: 'Lisbon', theme: 'lisbon', speech: 'spanish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'White houses climb over each other up seven hills, to see who is coming. The light comes from above, and then once more from below, off the river. "England?" asks the pilot, and looks at your flag, at the fort, and at his dinner. "Hamburg", he says firmly, and writes it down. "Welcome to Lisbon. You speak it very well, for a man from Hamburg."',
    again: ['"The Hamburg ship!" calls the pilot. Somebody on the quay begins to laugh, and is hushed.', 'You can smell sardines at Belém already. By the time you have tied up you have an opinion about which house.'],
    towed: 'The pilot boat tows you in, past the tower with the rhinoceros. "Storm?" asks Gaspar. You nod. He writes: "Storm. Hamburg."',
    ribeira: 'It is the widest square in the world, and one side of it is water. The ribs of three great ships stand there, as tall as churches, and under them people are selling fish, parrots, and one another\'s secrets.',
    india: 'Pepper in heaps, like brown snow. Cinnamon in bundles, porcelain in straw, and one elephant\'s tooth that nobody has come to fetch since 1540. A clerk is sneezing. He has been here for a week. It stops after a year.',
    sardine: 'Four tables, a grill in the street, and smoke going up between the washing. Over one table hangs a plate with nothing on it. "That one is his", says Beatriz. "Sit down. He would have liked you. He liked everybody who had a boat."',
    maps: 'Paper everywhere, and it is all blue. A man with ink on his nose is walking round Africa in his socks. "Mind Brazil", he says. "It is still wet."',
    steps: 'Marble steps go down into the river, and on into the water, as if somebody were expected from below. An old lady in black sits there with a folded cloak on her knees. She makes room, without looking.',
    cathedral: 'It looks like a castle that has been talked into it. Two square towers, and between them a round window full of blue. Something hops along the nave in front of you, black, with its hands behind its back.',
  },
  market: { flag: 'portugal', sells: { cinnamon: 0.35, tiles: 0.4, cork: 0.8, pepper: 0.5, salt: 0.7, wine: 0.4 }, guests: ['sugar', 'silk'], wants: ['stockfish', 'broadcloth', 'tin', 'herring', 'furs'], greet: 'Everything here has come round the Cape of Good Hope, except for the cork and me.' },
  tells: ['belem', 'fisterra', 'nazare', 'sagres', 'benagil'],
  idle: ['"The King in Madrid has forbidden us to trade with the English", says a grocer. "So we are doing it quietly." Eleven people in the shop nod.', '"There is one word on every ship\'s list that comes home from India", says a widow. "It is \'about\'. About four hundred men."', '"It will rain", says the man with the parrots. "It will rain", says the parrot. It does not rain. They both look at you as if it had been your fault.'],
  choices: { sardine: poem, maps, steps },
  goal: (T) => (!T.w.poem ? { text: 'Beatriz has a poem with one line missing', building: 'sardine' } : !T.w.isle ? { text: 'There is one island too many on the map-maker\'s table', building: 'maps' } : (T.w.fog || 0) < 3 ? { text: 'Dona Inês waits on the steps, early in the morning', building: 'steps' } : null),
};
