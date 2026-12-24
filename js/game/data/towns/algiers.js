/**
 * Algiers in 1588: a white town on a hill, a mole, and a hundred galleys that live on other people's ships. The streets are in js/city/algiers.js.
 * The mole, the captives in the bagnos, the friars who came to buy them free, the renegade captains and the English treaty with the Sultan are real.
 * Cervantes was a captive here from 1575 to 1580. The people are invented. In this game nobody can be bought or sold: a captain can only pay to set
 * people free. See docs/GAME_DESIGN.md.
 */
const HOUSES = {
  mole: { name: 'The Mole', prompt: 'Speak to the captain of the mole', icon: 'harbour', who: 'ramdan', kind: 'quay', stock: [[8, 'Enough for Spain, if you must'], [18, 'Enough for Malta and beyond']], food: 'Couscous in sacks, figs on strings, and olives. The figs are counted by Yunes, and do not come out even.', mend: 'Two Danes, a Genoese and a man from Hull. They have mended every sort of ship here. They have also seen every sort of hole.', hire: 'Moors from Granada, who know the coast of Spain by its smell, and do not wish to land there.', hands: 'Moors from Granada' },
  suq: { name: 'The Little Market', prompt: 'Enter the market', icon: 'merchants', who: 'dahbia', kind: 'market' },
  funduq: { theme: 'patio', name: 'The Fig Tree', prompt: 'Enter the Fig Tree', icon: 'tavern', who: 'zohra', kind: 'inn', sleep: 'Three nights round the fountain', nights: ['The rooms go round a yard, and in the yard is a fig tree, and in the fig tree is somebody\'s parrot. It speaks Portuguese, and prays.', 'You sleep on the roof. The whole town lies under you like a heap of sugar, and all the roofs are full of people telling each other the day.', 'Zohra sings while she grinds the coffee, about a street in Granada. In the third verse she names all the doors. Nobody in the house was ever there.'], listen: 'Under the fig tree' },
  bagno: { theme: 'patio', name: 'The House of Captives', prompt: 'Speak to the friar', icon: 'church', who: 'jorge' },
  rais: { name: 'The Cornishman\'s House', prompt: 'Knock at the corsair\'s door', icon: 'ship', who: 'penrose' },
  jenina: { theme: 'patio', name: 'The Pasha\'s House', prompt: 'Enter the Pasha\'s house', icon: 'letter', who: 'secretary' },
};

const L = (o) => ({ build: 'slim', skin: 0xc58a62, hair: 0x1a1210, hairStyle: 'short', beard: 'full', coat: 0xf0e6cc, trim: 0xa3202c, hose: 0xe9dcc0, dress: null, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
const PEOPLE = [
  { id: 'ramdan', name: 'Ramdan', role: 'Captain of the mole', building: 'mole', look: L({ dress: 0x2f5a6b, coat: 0x2f5a6b, build: 'broad' }), lines: [
    { t: 'The Spaniards had a fort on this rock, forty steps from our door. We took it, and made the mole from the pieces. Very good stone. Very well cut.' },
    { t: 'The Emperor came in the year 41 with five hundred ships. Then came the wind. We call it the best of our captains.' },
    { t: 'You have a paper? Good. Without a paper you are a guest of another kind.' } ] },
  { id: 'dahbia', name: 'Dahbia', role: 'Sells everything that floats in', building: 'suq', look: L({ dress: 0xc24a34, coat: 0xc24a34, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0xe0a63a }), lines: [
    { t: 'Eleven clocks, all from different ships, and none of them agree. It is like the council.' },
    { t: 'Do not ask me where it comes from. Ask me what it costs. That is also a sad story.' },
    { t: 'In spring we eat what we grow. In summer we eat what you grow.' } ] },
  { id: 'zohra', name: 'Zohra', role: 'Keeper of the Fig Tree', building: 'funduq', look: L({ dress: 0x3f7a5a, coat: 0x3f7a5a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xf7f1e2, build: 'broad' }), lines: [
    { t: 'My mother was from Granada. She could describe every tile of her kitchen. I have never seen it, and I could find the salt.' },
    { t: 'Everybody here comes from somewhere else. That is what makes it a town, and not a family.' },
    { t: 'Eat with the right hand. The left hand also has work, but we do not talk about it at dinner.' } ] },
  { id: 'jorge', name: 'Brother Jorge', role: 'Friar, who buys people free', building: 'bagno', look: L({ skin: 0xe6bc94, dress: 0xf4efe2, coat: 0xf4efe2, trim: 0x2f5a86, hatStyle: 'none', hairStyle: 'short', beard: 'short', hair: 0x8a8078 }), lines: [
    { t: 'There are twenty-five thousand of them in this town, Captain. I have a purse. I say good morning to the arithmetic every day.' },
    { t: 'We had one here, a soldier with a bad left hand, who escaped four times. Four times! He came back each time, not from choice. He told very good stories.' },
    { t: 'There are Moors chained to oars in Cadiz and Livorno. I tell my brothers so in every letter. They write back about the weather.' },
    { t: 'She writes from Bristol! She says that it rains. She says that it is the most beautiful rain she ever saw.', if: (s) => !!s.towns?.algiers?.freed } ] },
  { id: 'penrose', name: 'Hasan Rais, once Hugh Penrose', role: 'Corsair captain, from Mousehole', building: 'rais', look: L({ skin: 0xd9a87c, hair: 0xa05a2c, coat: 0x7a2430, dress: 0x7a2430, trim: 0xd9a83c, build: 'broad' }), lines: [
    { t: 'You are from home! Say "Mousehole". No, properly. Oh, that is bad. That is lovely. Say it again.' },
    { t: 'I was pressed, wrecked, sold and freed, in that order, and then I was asked what I could do. In Cornwall nobody had asked.' },
    { t: 'I have a house with a fountain, two ships, and figs. My brother has the farm, and it is on a slope.' },
    { t: 'Do they still think that I am dead? Good. My mother would only worry.' } ] },
  { id: 'secretary', name: 'Sidi Kamal', role: 'Secretary to the Pasha', building: 'jenina', look: L({ dress: 0x3a4a7a, coat: 0x3a4a7a, hair: 0x8a8078 }), lines: [
    { t: 'The Pasha comes from Constantinople for three years. In the first he learns the names. In the third he packs. I am always here.' },
    { t: 'The Sultan has written that we must not take English ships. We put the letter on our head, and kissed it. Then we asked the captains whether they could read.' },
    { t: 'A pass costs money. No pass costs more. I like to be clear.' } ] },
  { id: 'yunes', name: 'Yunes', role: 'Eight years old, watches for sails', building: null, look: L({ build: 'child', coat: 0xe0a63a, beard: 'none', hatStyle: 'none' }), lines: [
    { t: 'He brought me shoes! They are much too big. He says that he will wait.', if: (s) => !!s.towns?.algiers?.father },
    { t: 'I saw your sail before anybody! I get a fig for every sail. Yours was two figs, because it was ugly.' },
    { t: 'Do you have snow in your country? Zohra says that it is salt that melts. I would eat it.' },
    { t: 'The hill is all steps. If you drop an orange at the top, you get it back at the harbour. Mostly.' } ] },
];

/** Those whom one can pay to set free. They then belong to nobody, and go where they like. */
const CAPTIVES = [
  { name: 'Joan Pascoe', of: 'a sailmaker\'s wife from Bristol', price: 60, text: 'She has mended the sails of the fleet that took her for four years. "I have put a small mistake into every one", she says. She walks down to the harbour without turning round, and at the last house she does turn round, and curtsies to the hill.' },
  { name: 'Diego', of: 'a barber from Seville', price: 70, text: 'He asks whether it is a joke. He asks it three times. Then he shaves Brother Jorge, the doorkeeper, you, and two people who were only passing. He says that he has to do something with his hands.' },
  { name: 'Pietro and Pietro', of: 'father and son, fishermen of Ischia', price: 110, text: 'They were on different floors, and have seen each other on Sundays, across the yard. They stand in the street now, and neither of them knows how one begins. Then the son takes the father\'s bag.' },
  { name: 'Jan Claesz', of: 'a ship\'s boy from Hoorn', price: 80, text: 'He was twelve when they took him, and is seventeen. He does not speak Dutch any more, only the mixture. "Mi andar casa", he says, and tries it again. "Mi. Casa." Zohra gives him figs for the way, for about a year.' },
  { name: 'Father Anselm', of: 'who could have gone four years ago', price: 140, text: 'Three times the money for him has come from Spain, and three times he gave it to somebody else. "There is nobody left on this floor who is worse off", says Brother Jorge. "He has looked everywhere. Now he HAS to go." The old man asks if he may come back on Tuesdays.' },
];
function freeing(T) {
  const { G, w } = T, n = w.freed || 0, c = CAPTIVES[n]; if (!c) return [{ label: 'Say good morning to them all', icon: 'crew', run() { G.calm(3); T.back('bagno', 'Good morning', 'It takes an hour. They all say it back, in eleven languages. Brother Jorge has a new list. "It has got one line shorter this year", he says. "One has to look at it from the right side."', ['You are no longer uneasy']); } }];
  return [{ label: `Pay for ${c.name}, ${c.of}`, icon: 'coin', lean: 'kind', hint: `${c.price} crowns. Then nobody owns them`, disabled: T.poor(c.price), run() { T.pay(c.price); w.freed = n + 1; G.lean('kind'); G.addFame(8 + n * 3); G.addMorale(12); const out = [`-${c.price} crowns`, `Fame +${8 + n * 3}`, 'Morale +12'], last = n + 1 === CAPTIVES.length; if (last) out.push(G.giveGift('prayers')); T.back('bagno', c.name, `${c.text}${last ? '\n\nBrother Jorge writes something on a small piece of paper, folds it, and puts it in your coat. "Their names", he says. "They have all promised to say yours, every night, wherever they are. I do not know if it helps. I have never had enough people to try it with."' : ''}`, out.filter(Boolean)); } },
    { label: 'Take their letters along', icon: 'letter', hint: w.post ? 'You have them in your cabin' : 'It costs nothing, and is against the rules', disabled: !!w.post, run() { w.post = 1; G.lean('kind'); G.addMorale(6); const f = G.addFortune(1); T.back('bagno', 'Sixty-one letters', 'They come down out of the doors like snow. Some are written on bread paper, one on a sleeve. One has nothing in it but a drawing of a dog. "She will know", says the man.', ['Morale +6', ...(f ? ['Fortune +1'] : [])]); } }];
}
// ---- the pass that makes the corsairs polite
function paper(T) {
  const { G, s } = T, held = s.towns.constantinople?.letter, cost = held ? 40 : 190; if (G.hasTool('conduct')) return [{ label: 'Greet the secretary', icon: 'letter', run: () => T.back('jenina', 'Clear', '"You are in the book", says Sidi Kamal. "You are the only one in the book who has come to say thank you. I shall have to begin a new column."') }];
  const talk = { skill: 'tongue', speech: 'turkish', dc: 14, past: 'merchant' }, give = (t, r) => T.back('jenina', 'A pass for the sea', t, [...r, 'No corsair of Algiers will attack you', G.giveGift('conduct')].filter(Boolean));
  const text = 'He puts it on his head, and kisses it, and then he cuts a wavy line down through the whole paper. You get the left half. "Every captain has a right half", says Sidi Kamal. "They put them together. If they fit, he wishes you a good day. Most of them cannot read, but they can all do puzzles."';
  return [{ label: held ? 'Hand him the letter with the Sultan\'s name' : 'Ask for a pass against the corsairs', icon: 'letter', hint: held ? `And ${cost} crowns, for the scissors` : `${cost} crowns. It is a good deal cheaper with a letter from Constantinople`, disabled: T.poor(cost), run() { T.pay(cost); give(text, [`-${cost} crowns`]); } },
    held && { label: 'Hand it over, and speak only of the Sultan\'s health', icon: 'speech', check: G.odds(talk), hint: 'Then he can hardly ask for money', run: () => G.attempt({ title: 'The Sultan\'s health', icon: 'letter', check: talk, settle: (r) => { const n = r.ok ? 0 : Math.min(s.player.gold, 80); if (n) T.pay(n); return { text: r.ok ? 'You ask after the Sultan, his mother, his clocks and his falcons. Forty people along the wall begin to listen. Sidi Kamal opens his mouth twice. Then he sends for the scissors.' : `You ask after the wrong Sultan. This one has been dead for some years. It costs ${n} crowns to have said something else.`, then: () => give(text, n ? [`-${n} crowns`] : []) }; } }) }].filter(Boolean);
}
// ---- Hugh Penrose of Mousehole
function cornishman(T) {
  const { G, s, w } = T, ck = { skill: 'tongue', speech: 'cornish', dc: 13, past: 'fisher', lean: 'kind' }, wrote = w.wrote, back = (t, x, r) => T.back('rais', t, x, r);
  return [
    !w.sung && { label: 'Say "Mousehole" properly, and then all the rest', icon: 'speech', check: G.odds(ck), hint: 'He has not heard it for nineteen years', run: () => G.attempt({ title: 'Mowzel', icon: 'speech', check: ck, settle: (r) => { w.sung = 1; G.practise('cornish'); G.addMorale(10); const got = r.ok ? T.tip(['carthage', 'santorini', 'nuraghe']) : []; if (r.ok) G.learn('globe', 4); return { text: r.ok ? `"Mowzel", you say, and then Lamorna, Zennor, Porthcurno, and the Lord\'s Prayer as they say it in Paul church. He sits on the edge of the fountain and holds on to it. Then he fetches his own chart, the one that no captain shows to anybody, and unrolls it before you on the tiles. Geography: 4 notes${got.length ? `. ${got[0]}` : ''}` : 'You say "Mouse Hole", like a hole with a mouse in it. He laughs until he has to take off the turban. "That is how the taxman said it", he says. He is very happy. Morale +10', then: () => T.open('rais') }; } }) },
    !wrote && { label: 'Offer to take a letter to his mother', icon: 'quill', lean: 'kind', hint: 'She thinks that he is dead', run() { w.wrote = s.day; G.lean('kind'); back('Dear Mother', 'It takes him the whole evening. He writes four pages, and burns them, and writes one line. He asks you not to read it, and then he asks you to read it, because of the spelling. "Dear Mother, I am not ded, I have figgs, yr loving Hugh."\n\nThe letter goes with the next ship to London, and then with the carrier to Penzance. It will take some months.', ['A letter for Mousehole']); } },
    wrote && !w.answer && { label: 'Ask whether anything has come from home', icon: 'letter', hint: s.day - wrote < 60 ? 'It is a long way to Mousehole' : 'He has something behind his back', disabled: s.day - wrote < 60, run() { w.answer = 1; G.addMorale(12); G.addFame(6); back('From Mousehole', 'He has carried it about with him for a week. The parson wrote it down for her. "Hugh. Your brother has the farm. It is raining. I always said so to Mrs Tregenza. Wear something on your head. Mother."\n\nHe points to the turban. He cannot speak. Then he takes a ring of keys from the wall, and gives you a sack that he had been keeping for his old age. "I have got figs", he says.', ['+180 crowns', 'Fame +6', 'Morale +12']); G.addGold(180); } },
    { label: 'Ask why he does not go home', icon: 'ship', run: () => back('Uphill', w.answer ? '"I shall", he says. "In spring." He has a small boat in the yard, with a Cornish sail. The paint on it is quite fresh. It has been fresh for years.' : '"Here I am Hasan Rais", he says. "People get up when I come in. There I am the second Penrose boy, and they hang me. And it is uphill." He looks at the fountain. "But I should like to see it rain", he says. "Once. Sideways."') },
  ].filter(Boolean);
}

/** The father of Yunes rows in Livorno (./livorno.js). Once he has been paid free, there is something to tell the boy. */
function sailWatcher(T) {
  const { G, s, w } = T; if ((s.towns.livorno?.freed || 0) < 3 || w.father) return []; return [{ label: 'Ask who the man with the socks is', icon: 'crew', lean: 'kind', run() {
    w.father = 1; G.lean('kind'); G.addMorale(16); G.addFame(12); const f = G.addFortune(1), pass = G.hasTool('conduct') ? null : G.giveGift('conduct'); T.event({ title: 'Three figs', text: `Yunes does not hear you. He is standing at the very end of the mole with his hand over his eyes. "A small one", he says. "From Livorno. Brown sail. There is a man in front who is not doing anything. He is only standing." Then he does not say anything any more, and then he runs.\n\nHamid has kneeled down on the stones, so as not to be too tall. He holds out the shoes. Later the boy comes to you with both fists full, and is very strict about it: one fig for the sail, one for his father, and one because you are crying.${pass ? '\n\nRamdan has seen it all from his chair. He sends for scissors and paper. "This one has paid", he says.' : ''}`, rewards: ['Morale +16', 'Fame +12', f ? 'Fortune +1' : null, pass].filter(Boolean), outcome: true, choices: [T.go()] }); } }];
}

export const ALGIERS = {
  id: 'algiers', name: 'Algiers', theme: 'algiers', speech: 'sabir', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'It is white. It runs up the hill from the water like something that has been spilt, only the other way, and there is not a straight line in it. It is very beautiful, and all your crew have gone quiet. Everybody on board knows somebody who is here. Along the mole lie the galleys, forty of them, long, red and thin. Somebody on the nearest one waves. He has got a Devon hat on.',
    again: ['The white town, the red ships. Somebody shouts "Two figs!" from the end of the mole.', 'They have a new clock on the harbour gate. It has HULL on it.'],
    towed: 'A galley tows you in. You all think the same thing, all the way. At the mole the captain unties the rope, says something, and laughs. "He says that you are too much trouble", says the pilot.',
    mole: 'At the end of the mole there is a round tower, with a lantern on top and three rows of guns under it. Ramdan has the chair in front. From there one can see every sail between here and Spain, and he has put in a second cushion.',
    suq: 'Everything here has belonged to somebody else. There are ship\'s bells, a bishop\'s hat, half an altar, eleven clocks, and a barrel of English beer. "No, sir, not sour", says Dahbia. "Travelled."',
    funduq: 'A yard with a fountain, a fig tree, and mats round it. People speak six languages here, all at the same time and in one sentence, and it has no grammar at all. After a cup of coffee you notice that you are speaking it.',
    bagno: 'Three floors of doors run round a yard, and they are shut at sunset. By day the men work on the mole, on the walls and at the oars. In a corner there is a chapel the size of a cupboard. Brother Jorge comes out of it backwards, with a list. "Do not look at them as if they were a sad picture", he says. "Say good morning. Nobody does."',
    rais: 'A blue door, a fountain, lemon trees. A big man with a red beard under a green turban comes down the stairs, and stops. "Is that a Fowey rope round your waist?" he says, in the accent of the far end of Cornwall. Then he blows his nose.',
    jenina: 'Forty people sit along the wall, and a secretary sits behind a table, and each has the same expression. Behind the secretary is a door. "The Pasha is in there", says Sidi Kamal. "It is better for everybody."',
  },
  market: { flag: 'algiers', sells: { coral: 0.35, wax: 0.45, hides: 0.5, coffee: 0.3 }, guests: ['wine', 'lace', 'oil', 'tobacco'], wants: ['timber', 'tar', 'hemp', 'iron', 'linen', 'copper'], greet: 'Look, touch, smell. Do not read the initials.' },
  tells: ['carthage', 'nuraghe', 'gibraltar', 'leptis', 'bluegrotto', 'stromboli', 'valletta'],
  idle: ['"A captain has been as far as Iceland", says somebody. "He says that they had nothing. He says that they gave him some of it."', '"The Spaniards are building a great fleet", says one. "Against us?" "No. Against some island with a queen on it." Everybody looks at you, with a certain warmth.', '"My brother has turned Christian in Marseilles", says a man, "and I have turned Turk here. Mother says that one of us is bound to be right."'],
  choices: {
    bagno: (T) => freeing(T), jenina: (T) => paper(T), rais: (T) => cornishman(T),
  },
  arrive(T, { text, first, towed, card, done }) {
    const { G, s, w } = T; if (G.hasTool('conduct') || towed || (w.pass || -99) > s.day) return false; const fee = Math.min(s.player.gold, 25 + Math.round(s.player.gold * 0.04)), ck = { skill: 'nerve', speech: 'sabir', dc: 12, past: 'privateer' }, free = (t) => T.event({ pic: 'algiers', place: true, title: 'Algiers', text: t, choices: [done] });
    card({ text: `${text}\n\nAt the end of the mole a very broad man gets up from his chair. "Paper?" he says. You have papers from London, with a lion on them. "Nice cat", says Ramdan. "And now a paper."`, choices: [
      { label: `Pay for a paper for the month: ${fee} crowns`, icon: 'coin', run() { T.pay(fee); w.pass = s.day + 30; free('He writes it himself. It says, as far as you can make out: THIS ONE HAS PAID. He hangs it round your neck on a string.'); } },
      { label: 'Say that you are at war with Spain, and hungry', icon: 'speech', check: G.odds(ck), hint: 'Both are true', run: () => G.attempt({ title: 'Paper?', icon: 'flag', check: ck, settle: (r) => { w.pass = s.day + (r.ok ? 30 : 10); const n = r.ok ? 0 : Math.min(s.player.gold, fee * 2); if (n) T.pay(n); return { text: r.ok ? '"With SPAIN?" says Ramdan. He turns round and shouts it down the mole, and forty galleys cheer. He gives you his second cushion, and some figs.' : `He does understand hungry. He sends for soup, and while you are eating it four men look through your cabin, very neatly. ${n} crowns. The soup was good.`, then: () => free('You may go into the town.') }; } }) }] }); return true;
  },
  talk: { yunes: sailWatcher },
  goal: (T) => (!T.G.hasTool('conduct') ? { text: T.s.towns.constantinople?.letter ? 'You have a letter for the secretary, with the Sultan\'s name on it' : 'The Pasha\'s secretary can give a ship a pass against the corsairs', building: 'jenina' } : (T.w.freed || 0) < CAPTIVES.length ? { text: 'Brother Jorge has a list, and a purse that is too small', building: 'bagno' } : null),
};
