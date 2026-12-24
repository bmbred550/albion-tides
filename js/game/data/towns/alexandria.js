/**
 * Alexandria in 1588: a small town with a very large past. The streets are in js/city/alexandria.js.
 * The two needles (one standing, one fallen), the great pillar, the cisterns, the spice ships, the pigeons that carry letters and the trade in mummies
 * for medicine are real. The people are invented. See docs/GAME_DESIGN.md.
 */
const HOUSES = {
  gumruk: { name: 'The Sea Gate', prompt: 'Speak to the customs officer', icon: 'harbour', who: 'mahmud', kind: 'quay', stock: [[9, 'Enough for Cyprus and the Holy Land'], [20, 'Enough as far as Algiers']], food: 'Bread like cushions, lentils, onions and dates. The water comes out of a cistern that was dug for Cleopatra. It has been changed since.', mend: 'Four divers go under her with a net full of tow, and knock. You knock back. It means that she is tight.', hire: 'Eight men, who have all been to India, and one who has been to Rosetta and talks about nothing else.', hands: 'Men from the spice ships' },
  fondaco: { theme: 'patio', name: 'The Spice Fondaco', prompt: 'Enter the Spice Fondaco', icon: 'merchants', who: 'caterina', kind: 'market' },
  nakhla: { theme: 'patio', name: 'The Date Palm', prompt: 'Sit down at the Date Palm', icon: 'tavern', who: 'umm', kind: 'inn', sleep: 'Three nights on the roof', nights: ['You sleep on the roof, like everybody else. There are so many stars that somebody ought to have swept up. At four in the morning a rooster and a camel have words.', 'The wind comes from the desert, warm as a dog. All night the palm says something to itself, and in the morning there are dates on your blanket.', 'Umm Bakr tells the story of the lentils. You wake up at the best place, on Tuesday, and have to ask how it ended. She begins again.'], listen: 'In the shade of the date palm' },
  hafr: { name: 'The Digger\'s Yard', prompt: 'Look into the digger\'s yard', icon: 'spyglass', who: 'girgis' },
  ghattas: { theme: 'shore', name: 'The Divers', prompt: 'Speak to the divers', icon: 'fish', who: 'salma' },
  nil: { name: 'The Nile Boat', prompt: 'Speak to the Nile pilot', icon: 'ship', who: 'abdu' },
  amud: { name: 'The Great Pillar', prompt: 'Read the great pillar', icon: 'book', who: 'nour' },
};

const L = (o) => ({ build: 'slim', skin: 0xb07b52, hair: 0x1a1210, hairStyle: 'short', beard: 'full', coat: 0xe9dcc0, trim: 0x2f6f8f, hose: 0xe9dcc0, dress: 0xe9dcc0, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
const PEOPLE = [
  { id: 'mahmud', name: 'Mahmud Effendi', role: 'Officer of the Sea Gate', building: 'gumruk', look: L({ dress: 0x2f5a6b, coat: 0x2f5a6b, build: 'broad' }), lines: [
    { t: 'Swords, powder, wine. You have all three, and I have seen none of them. That will be four crowns.' },
    { t: 'The west harbour is better. It is only for Muslims. You get the one with the rocks, and the history.' },
    { t: 'When a ship is in sight, I write how many sails, and a pigeon takes it to Cairo. The pigeon is there before dinner. I have never been.' },
    { t: 'You went down and touched it? The lighthouse? We tie boats to it.', if: found('alexlight') } ] },
  { id: 'caterina', name: 'Caterina Emo', role: 'Keeps the books of the Venetians', building: 'fondaco', look: L({ skin: 0xe6bc94, dress: 0x7a2430, coat: 0x7a2430, beard: 'none', hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4eee0, ruff: true }), lines: [
    { t: 'Pepper has walked across a desert, been taxed by nine governors, and been sneezed on by camels. And you say that it is dear.' },
    { t: 'They shut our gate from the outside every night. For our safety, they say. We say thank you. It is that kind of town.' },
    { t: 'My husband came for three months. That was eleven years ago. He counts cloves.' } ] },
  { id: 'umm', name: 'Umm Bakr', role: 'Keeper of the Date Palm', building: 'nakhla', look: L({ dress: 0x6b4a7a, coat: 0x6b4a7a, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0x2a3a5a, build: 'broad' }), lines: [
    { t: 'Sit in the shade. No, that is my shade. That one is yours.' },
    { t: 'There were four thousand palaces here, and four thousand baths. Now there is me. Eat something.' },
    { t: 'Dates, bread, lentils, and a story. The story is about the lentils.' } ] },
  { id: 'girgis', name: 'Girgis', role: 'Digs holes, for a living', building: 'hafr', look: L({ dress: 0x8a7a5a, coat: 0x8a7a5a, hair: 0x8a8078, hat: 0x2a3a5a }), lines: [
    { t: 'You dig for a well, you find a king. You dig for a king, you find a well. I dig for onions, and take what comes.' },
    { t: 'An English gentleman bought six hundred pounds of mummy. To eat! As medicine! I said: he died, sir. It did not work for him.' },
    { t: 'Every Frank asks me for the tomb of Alexander. I have shown it to them in five places. They were all very moved.' },
    { t: 'You read the pillar? And it is not Pompey? Do not tell the visitors. I have a song about Pompey.', if: (s) => !!s.towns?.alexandria?.pillar } ] },
  { id: 'salma', name: 'Salma', role: 'Diver', building: 'ghattas', look: L({ dress: null, coat: 0x2f6f8f, hose: 0xc9b48c, beard: 'none', hairStyle: 'short', hatStyle: 'hood', hat: 0xc24a34, skin: 0x8d5a3b }), lines: [
    { t: 'There are people down there. Big ones, of stone. One of them has a hand open. I always put a shell in it.' },
    { t: 'You breathe out before you go down, not in. Nobody believes me. Then they come up very fast.' },
    { t: 'My father could stay under for three psalms. He was not religious. It was how we counted.' } ] },
  { id: 'abdu', name: 'Rais Abdu', role: 'Pilot on the Nile', building: 'nil', look: L({ skin: 0x6d432b, dress: 0xf4ecd8, coat: 0xf4ecd8, beard: 'short', hair: 0x8a8078 }), lines: [
    { t: 'The river comes up every summer without any rain. Everybody has a reason. The river has not told anybody.' },
    { t: 'The sand at the mouth moves. I ask it every morning, and every morning it lies in a new place.' },
    { t: 'The crocodile lies on the bank with his mouth open, and a small bird picks his teeth. I have never met a man whom I trust so much.' },
    { t: 'So, you have seen them. Everybody is quiet on the way back. That is how I know that they paid attention.', if: found('pyramids') } ] },
  { id: 'nour', name: 'Nour', role: 'Ten years old, keeper of the letter pigeons', building: 'amud', look: L({ build: 'child', dress: 0x3f7a5a, coat: 0x3f7a5a, beard: 'none', hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'This one has been to Cairo two hundred times. He has seen nothing. He only looks for his wife.' },
    { t: 'If it is a very important letter, we send two pigeons. If it is a very, very important letter, we send my uncle.' },
    { t: 'The big stone one lying down over there is a needle. Nobody could find the thread.' } ] },
];

/** The pillar has "Pompey" in every travel book of the time. The Greek on its foot says something else. */
const PILLAR = {
  look: 'It is one piece of red stone, as high as a ship\'s mast and as thick as a house, and there is nothing on top of it except a stork. Every traveller writes that it is the grave of Pompey. Low on the west side, where the sand has rubbed it, there are four lines of Greek.',
  win: 'You wait until the sun stands so low that every scratch has a shadow. A letter comes, and then a word. It does not say Pompey. It says that Publius, governor of Egypt, set it up for the most holy emperor, the guardian god of Alexandria: Diocletian. For a thousand years everybody has admired the wrong man.',
  lose: 'You read a P. You are sure about the P. You read it again, and it is a crack with a lizard in it. The stork looks down at you.',
};

// ---- the pillar: once read, always read
function pillar(T) {
  const { G, w } = T, ck = { skill: 'eyes', study: 'tongues', speech: 'greek', dc: 14, past: 'scholar' }, wait = 1 - (T.s.day - (w.tried ?? -99)); if (w.pillar) return { label: 'Look at it again', icon: 'book', run: () => T.back('amud', 'Not Pompey', 'It is still not Pompey. A family from Cairo has come to look at him. The father explains to the children who Pompey was. You say nothing, and it costs you something.') };
  return { label: 'Read the four lines on its foot', icon: 'book', check: wait > 0 ? null : G.odds(ck), hint: wait > 0 ? 'The light has gone. Tomorrow' : 'The sand has rubbed at them for a thousand years', disabled: wait > 0, run: () => G.attempt({ title: 'Four lines of Greek', icon: 'book', check: ck, settle: (r) => { w.tried = T.s.day; T.s.day += 0.25; G.practise('greek'); if (!r.ok) return { text: PILLAR.lose, then: () => T.open('amud') }; w.pillar = 1; G.learn('relics', 6); G.addFame(14); return { text: `${PILLAR.win} Antiquities: 6 notes. Fame +14`, then: () => T.open('amud') }; } }) };
}
function pigeon(T) {
  const { G, s, w } = T, rest = 20 - (s.day - (w.bird ?? -99)); return { label: 'Send a pigeon to the Venetians in Cairo', icon: 'quill', hint: rest > 0 ? 'The answer is already on your chart' : '6 crowns. They hear everything there, two days earlier', disabled: rest > 0 || T.poor(6), run() { T.pay(6); w.bird = s.day; s.day += 1; const got = T.tip([]); T.back('amud', 'Before dinner', `Nour ties your question to his leg, and tells it to him as well, to be on the safe side. The next day he is back, with a very thin paper and a very fat stomach. ${got.length ? '"The captains talk about this", it says.' : '"Nothing new", it says. "It is hot."'}`, ['-6 crowns', ...got]); } };
}
// ---- somebody in a box
function mummy(T) {
  const { G, w } = T; if (w.mummy) return { label: 'Ask after the lady in the box', icon: 'urn', run: () => T.back('hafr', w.mummy === 'kind' ? 'Under the lemon tree' : 'Gone', w.mummy === 'kind' ? '"She is under the lemon tree", says Girgis. "It has never had so many lemons. I do not eat them. I nod to them."' : '"Eight shillings the pound", says Girgis. He is looking into one of his holes. "I have thought about it. I had an aunt with the same nose."') };
  return { label: 'Look at what he found on Monday', icon: 'urn', hint: 'He would like to sell it quickly', run: () => T.event({ icon: 'urn', pic: 'alexandria-hafr', title: 'A lady in a box', text: 'It is a painted box, and on the lid a face is painted, in wax: a woman of thirty or so, with ear-rings, who looks as if you had just said her name. Inside is the woman. "The apothecaries take them by the pound", says Girgis. "They grind them. For bruises. Sixty crowns, sir, and in London you get three times as much."', choices: [
    { label: 'Buy her, and sell her to the apothecaries', icon: 'coin', lean: 'shrewd', disabled: T.poor(60), hint: '60 crowns now. An agent in the Fondaco pays 210', run() { G.lean('shrewd'); w.mummy = 'sold'; G.addGold(150); G.addMorale(-8); T.back('hafr', 'By the pound', 'The agent in the Fondaco does not lift the lid. He lifts the box. "A light one", he says. You keep the money in another pocket than usual. The crew have heard of it, and at night nobody wants to have the watch by the hatch.', ['+150 crowns', 'Morale -8'], false); } },
    { label: 'Pay for a grave instead', icon: 'spade', lean: 'kind', disabled: T.poor(25), hint: '25 crowns, and the lemon tree', run() { G.lean('kind'); w.mummy = 'kind'; T.pay(25); G.addMorale(12); G.calm(3); const f = G.addFortune(1); T.back('hafr', 'Under the lemon tree', 'Girgis digs. It is the first hole for years that he has dug in order to put something in. There is a line of Greek under the painted face, and you read it out, since there ought to be some words. It says: FAREWELL, EUTYCHIA, YOU WERE CHEERFUL.', ['Morale +12', '-25 crowns', ...(f ? ['Fortune +1'] : [])]); } },
    { label: 'Draw the face, and leave the rest to him', icon: 'quill', lean: 'curious', run() { G.lean('curious'); w.mummy = 'drawn'; G.learn('relics', 5); T.back('hafr', 'Thirty or so', 'You draw for an hour. She has been dead for fourteen hundred years, and her left eyebrow is a little higher than the right one, and somebody loved that enough to paint it. When you look up, Girgis has taken off his turban.', ['Antiquities: 5 notes']); } }, { label: 'Not today', cancel: true, run: () => T.open('hafr') }] }) };
}
function dig(T) {
  const { G, s, w } = T, rest = 6 - (s.day - (w.dug ?? -99)), ck = { skill: 'eyes', study: 'relics', dc: 13, past: 'warrener' }, hit = [['a glass bottle with all its colours still on it, like a soap bubble', 75], ['a bronze cat with one ear-ring, and an expression', 90], ['a lamp, on which two frogs are fighting for a crown', 60], ['a dice of bone, with seven on one side', 45]];
  return { label: 'Go down a hole with him for the day', icon: 'spade', hint: rest > 0 ? 'He is digging the next one' : 'Half of what you find is yours', disabled: rest > 0, check: rest > 0 ? null : G.odds(ck), run: () => G.attempt({ title: 'You dig for a king', icon: 'spade', check: ck, settle: (r) => { w.dug = s.day; s.day += 1; G.learn('relics', 2); const [what, gold] = hit[(w.digs = (w.digs || 0) + 1) % hit.length]; if (r.ok) G.addGold(gold); return { text: r.ok ? `You find ${what}. A Venetian gives ${gold} crowns for your half, before you have washed it. Antiquities: 2 notes` : 'You find a well. It is a good well. Girgis is quite upset. Antiquities: 2 notes', then: () => T.open('hafr') }; } }) };
}
// ---- the people of stone at the bottom of the harbour
function dive(T) {
  const { G, s, w } = T, rest = 3 - (s.day - (w.dived ?? -99)), n = w.depth || 0, ck = { skill: 'nerve', dc: 11 + n * 2, past: 'fisher' }, known = G.isFound('alexlight');
  const seen = ['Green light, and then a green floor. Then the floor has edges. They are blocks, each as large as a cart, and they lie as they fell, all in one direction, like the tail of something. It must have been very high.', 'A hand, open, with a shell in it. Then the arm. Then a face, larger than you are, lying on its cheek and looking along the bottom of the sea towards the harbour mouth. It is a queen, says Salma later. She has held on to her crown.', 'A door. Only the frame, forty feet long, of red granite, lying flat. You swim over the threshold. You are inside the Pharos, and there is a grey mullet at home.'];
  if (n >= 3) return [{ label: 'Go down and put a shell in the hand', icon: 'shell', hint: rest > 0 ? 'Your ears are still singing' : null, disabled: rest > 0, run() { w.dived = s.day; G.addMorale(8); G.calm(3); T.back('ghattas', 'A shell', 'There is one in it already. You put yours beside it.', ['Morale +8', 'You are no longer uneasy']); } }];
  return [{ label: n ? 'Go down with Salma again, deeper' : 'Go down with Salma, and look', icon: 'wave', hint: rest > 0 ? 'Your ears are still singing' : 'Breathe out first, she says. Not in', disabled: rest > 0, check: rest > 0 ? null : G.odds(ck), run: () => G.attempt({ title: `${[4, 6, 8][n]} fathoms`, icon: 'wave', check: ck, settle: (r) => { w.dived = s.day; s.day += 0.25; if (!r.ok) return { text: `You breathe in. Everybody breathes in. You see your own feet, a great many bubbles, and Salma, who is sitting on the bottom with her legs crossed, waiting.${G.wound(3, 'mishap')}`, then: () => T.open('ghattas') }; w.depth = n + 1; G.learn('relics', 4); if (n === 2) G.addFame(12); return { text: `${seen[n]} Antiquities: 4 notes${n === 2 ? `. Fame +12${known ? '' : '.\n\n"You want to know what it looked like?" says Salma. "Then look at the lights that are still burning. The Romans built one at Dover. The Genoese have one. They are all its children."'}` : ''}`, then: () => T.open('ghattas') }; } }) }];
}
// ---- the boat to Cairo
function river(T) {
  const { G, s, w } = T, six = ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight'].filter((id) => G.isFound(id)).length;
  return [{ label: 'Ask about the three hills behind Cairo', icon: 'urn', run: () => T.back('nil', 'The three hills', G.isFound('pyramids') ? '"They ask me every time whether you will come back", says Rais Abdu. "I say: he is an Englishman, he has to look after his rain."' : six < 2 ? '"Everybody wants to go there first", says Rais Abdu. "Then they say, oh, stones. I do not take people who have not lost anything yet. There were seven, you know. Go and see what has become of the others. Look for the light that lay in this harbour, and for the king who was buried up a flight of steps. Then come back, and you will be quiet, and I shall take you."' : '"You have begun to look like somebody who could see them", says Rais Abdu. "The light in this harbour, and the steps at Halicarnassus: have you got both? Then lie off the western mouth, by Rosetta. I shall see your sail."') },
    { label: 'Sail with him as far as the first bend', icon: 'boat', hint: w.bend ? 'He has shown you all his birds' : '8 crowns, and a day', disabled: !!w.bend || T.poor(8), run() { T.pay(8); w.bend = 1; s.day += 1; G.learn('nature', 6); G.addMorale(8); T.back('nil', 'The first bend', 'Behind the first bend the desert stops, as if it had been cut with a knife, and it is green, so green that it hurts. White birds stand in it on one leg. A buffalo walks into the river until only his opinion can be seen. On a sandbank lies a long grey log, and it yawns, and a small bird walks in, looks round, and walks out again.', ['Natural history: 6 notes', 'Morale +8', '-8 crowns']); } }];
}

export const ALEXANDRIA = {
  id: 'alexandria', name: 'Alexandria', theme: 'alexandria', speech: 'arabic', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The land is so low that you see the pillar first, all by itself, as if somebody had pushed it up from below. Then come palms, two towers, and a long yellow wall with nothing behind it. This was the largest city in the world. "Where is it?" asks the cabin boy. The pilot points to the ground. "We are only using the top", he says.',
    again: ['The pillar, the palms, the long yellow wall. Something under your keel is much too square for a rock.', 'A pigeon passes over you, going to Cairo, with you round its leg.'],
    towed: 'Two fishing boats tow you in through the rocks, and argue about which of the rocks used to be a queen.',
    gumruk: 'All sails and rudders have to be handed in here, so that nobody leaves without having paid. They lie in a heap behind Mahmud Effendi. He picks out yours at once. "That one has been mended in English", he says.',
    fondaco: 'The gate is as thick as a man is long. Behind it there are sacks up to the ceiling: pepper, ginger, cloves, and one that sneezes, and turns out to be a clerk.',
    nakhla: 'One palm, eleven mats, and a pot that has not been empty since the time of the old Sultan. Umm Bakr looks at you from top to toe, and puts in another onion.',
    hafr: 'A yard full of holes, with ladders in them. Along the wall there lean stone gods, stone cats and a stone foot as large as a bath. It is being used as a bath.',
    ghattas: 'Nets hang out to dry, with bits of marble in them for weights. Salma is sitting on a pharaoh. "He does not mind", she says. "He has been under water for three hundred years. He likes the sun."',
    nil: 'A long boat with one crooked sail, and an old man asleep at the helm. He is steering. "She is tied up", he says without opening his eyes. "But one should not get out of practice."',
    amud: PILLAR.look,
  },
  fee: 'It costs {n} crowns to get your sails back.',
  market: { flag: 'venice', sells: { pepper: 0.45, cotton: 0.5, coffee: 0.35, isugar: 0.4 }, guests: ['coral', 'sponge', 'silk'], wants: ['tin', 'copper', 'broadcloth', 'glass', 'knives', 'furs'], greet: 'Pepper is up, cloves are down, and my husband is still counting. What have you got that is not a clove?' },
  tells: ['andromeda', 'leptis', 'aphrodite', 'shiproad', 'santorini', 'stromboli', 'carthage'],
  idle: ['"They have found another Alexander", says somebody. "That is the third since Easter. He gets smaller."', '"The river has come up sixteen cubits", says a boatman. "Fifteen is hunger, eighteen is a flood, and sixteen is a wedding."', '"There was a library here", says an old man. "Everybody asks who burned it. Nobody ever asks who forgot to bring the books back."'],
  choices: {
    hafr: (T) => [mummy(T), dig(T)], ghattas: (T) => dive(T), nil: (T) => river(T), amud: (T) => [pillar(T), pigeon(T)],
  },
  goal: (T) => (!T.w.pillar ? { text: 'Every traveller writes that the great pillar is Pompey\'s. It has something written on its foot', building: 'amud' } : null),
};
