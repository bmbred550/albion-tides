/**
 * Constantinople in 1588: Galata, on the north side of the Golden Horn, where the merchants from the west live, and the great city across the water.
 * The streets are in js/city/constantinople.js. The English embassy, the coffee, the covered market, the bath, the arsenal, the star-house that was pulled
 * down in 1580 and the mosque of Kilic Ali are real. The people are invented, except those whom they talk about. See docs/GAME_DESIGN.md.
 */
const HOUSES = {
  iskele: { name: 'The Galata Landing', prompt: 'Speak to the harbour officer', icon: 'harbour', who: 'yusuf', kind: 'quay', stock: [[9, 'Enough for the islands of the Greeks'], [22, 'Enough for the whole Middle Sea']], food: 'Rice, dried apricots, olives and sheep\'s cheese. The cook asks what one does with an apricot, and is shown.', mend: 'The caulkers sing one line for each seam. It is a long ship, and a long song. The hero dies at the rudder.', hire: 'Greeks from the islands, and a man from Trebizond who has walked. They bring their own coffee.', hands: 'Greeks from the islands' },
  bedesten: { name: 'The Covered Market', prompt: 'Enter the covered market', icon: 'merchants', who: 'esther', kind: 'market' },
  kahve: { theme: 'patio', name: 'The Plane Tree', prompt: 'Sit down at the Plane Tree', icon: 'tavern', who: 'dede', kind: 'inn', sleep: 'Three nights at the inn next door', nights: ['There is a call from one tower, before the light, and then from another, and then from four hundred. You lie and listen to it going round the city like a ring on the water.', 'You sleep on a divan, among cushions. In the morning there are seven cats on you. You do not move until ten.', 'You had coffee at eight in the evening. You have now thought about everything there is. It is Thursday.'], listen: 'Under the plane tree' },
  elci: { theme: 'study', name: 'The English House', prompt: 'Enter the English House', icon: 'letter', who: 'barton' },
  hamam: { theme: 'patio', name: 'The Bath', prompt: 'Enter the bath', icon: 'barrel', who: 'nesrin' },
  rasat: { theme: 'study', name: 'The Star-Shed', prompt: 'Knock at the star-shed', icon: 'moonstar', who: 'cemile', kind: 'school', study: 'globe', lesson: { label: 'Learn the sky from her notes', title: 'Three years of nights', text: 'She puts a tray of sand on the floor and draws circles in it. "This is what they say that it does", she says. "And this is what it did." She shows you a column of small red numbers. The two are not the same. "We were going to find out why", she says.' }, words: { label: 'Learn some Turkish', title: 'The verb comes at the end', text: '"To the harbour with my mother\'s brother yesterday fish in order to buy I", she says, and waits. "Went!" you shout. She claps.' } },
  kayik: { name: 'The Boat Across', prompt: 'Speak to the boatman', icon: 'ship', who: 'niko' },
  tersane: { name: 'The Galley Yard', prompt: 'Speak at the galley yard', icon: 'shipyard', who: 'piyale', kind: 'yard', price: 0.86, work: [['hull', 'New oak from the Black Sea', 'It has come down the Bosphorus as a raft, with a family living on it, and a goat. The family gets off. The oak goes under your water line, and the goat has to be asked twice.', 'She can take more'], ['sails', 'Two more cloths in the mainsail', 'Master Piyale holds a wet finger up. "North", he says. "In summer it is always north. Go home the other way round." But he puts in the two cloths.', 'She sails faster'], ['hold', 'A lower floor in the hold', 'They find a foot of old ballast, a Spanish boot, and nobody in it.', 'More room below']] },
};

const L = (o) => ({ build: 'slim', skin: 0xd9a87c, hair: 0x1f1610, hairStyle: 'short', beard: 'full', coat: 0x2f5a6b, trim: 0xd9c08a, hose: 0xe9dcc0, dress: null, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
const PEOPLE = [
  { id: 'yusuf', name: 'Yusuf Aga', role: 'Officer of the landing', building: 'iskele', look: L({ dress: 0x7a2430, coat: 0x7a2430, build: 'broad' }), lines: [
    { t: 'English? From the island with the lady king? Good. You are at war with Spain, and Spain is at war with us. Sit down.' },
    { t: 'Behind me are seven hills, a thousand fountains and half a million people. Please do not lose your hat.' },
    { t: 'No, you may not go up to the Black Sea. Nobody may. It is where we keep our dinner.' },
    { t: 'You counted the storks? I also count them. My wife thinks that I am at work.', if: found('storkroad') } ] },
  { id: 'esther', name: 'Esther Mendes', role: 'Silk merchant', building: 'bedesten', look: L({ dress: 0x3a4a7a, coat: 0x3a4a7a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xe9dcc0, skin: 0xe6bc94 }), lines: [
    { t: 'My grandmother was from Lisbon, and we still have the key of the house. The Sultan said: how foolish of Spain, to make itself poor, and us rich.' },
    { t: 'We speak seven languages in this market, and lie in none of them. We leave that to the scales.' },
    { t: 'Feel it. No, with the back of the hand. The front of the hand has been to sea.' } ] },
  { id: 'dede', name: 'Hasan Dede', role: 'Keeper of the Plane Tree', building: 'kahve', look: L({ dress: 0x6b7a4a, coat: 0x6b7a4a, hair: 0xd8d2c6 }), lines: [
    { t: 'Black, hot, bitter, and forbidden about every ten years. That is what I call a drink.' },
    { t: 'The learned men argued whether coffee is allowed. They argued all night. They could not stop. That was the coffee.' },
    { t: 'We have a shadow theatre on Fridays. The Sultan is in it. He is very short. Nobody has told him.' } ] },
  { id: 'barton', name: 'Edward Barton', role: 'Left in charge of the English House', building: 'elci', look: L({ skin: 0xf0c8a4, hair: 0x7a4a26, beard: 'short', coat: 0x26242a, trim: 0xf4f0e6, hose: 0x26242a, ruff: true, hatStyle: 'tall', hat: 0x1f1d22 }), lines: [
    { t: 'Master Harborne has gone home by land, after ten years. He left me the house, the horse, and all of the French.' },
    { t: 'The French ambassador and I both claim to stand next to the Grand Vizier. We have both been elbowed a good deal.' },
    { t: 'I have been writing to London for more money for so long that I now do it in verse.' },
    { t: 'You came out of the ground beside the Great Church, wet to the knees? I shall need a new kind of letter.', if: found('sunken') } ] },
  { id: 'nesrin', name: 'Nesrin Hanim', role: 'Mistress of the bath', building: 'hamam', look: L({ dress: 0x9a6a4a, coat: 0x9a6a4a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xf7f1e2, build: 'broad' }), lines: [
    { t: 'You are not brown, Captain. We shall see what you are.' },
    { t: 'An Englishman told me that it is dangerous to wash in winter. I asked him to stand further off, and tell me again.' },
    { t: 'The women have the mornings, the men have the evenings, and the cat has the warm stone.' } ] },
  { id: 'cemile', name: 'Cemile Hatun', role: 'Daughter of an observer of stars', building: 'rasat', look: L({ dress: 0x2a3a5a, coat: 0x2a3a5a, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0xdfe6ea }), lines: [
    { t: 'My father worked for Taqi al-Din, in the best house of stars in the world. It stood for three years. Then the Sultan sent the marines to pull it down.' },
    { t: 'There was a comet in the year 77. The master said that it meant good luck. There followed a plague, a war, and several deaths. He should have said "a comet".' },
    { t: 'I kept one arc, two screws and the notes. I tell people that I repair clocks. I do repair clocks.' },
    { t: 'You have a clock that shows the tide? In a priory? Under a hill? Sit down. Do not leave anything out.', if: found('seaclock') } ] },
  { id: 'niko', name: 'Niko', role: 'Rows people across', building: 'kayik', look: L({ beard: 'moustache', coat: 0xe9dcc0, hose: 0x2f5a7a, hatStyle: 'flat', hat: 0xa3202c, skin: 0xc58a62, build: 'broad' }), lines: [
    { t: 'Across, Captain? One coin for me, one for the boat, and one for the current. The current is my brother.' },
    { t: 'My grandmother draws fish from a hole in the kitchen floor. In the city! There is no river. She says, do not ask, eat.' },
    { t: 'The water runs out on top, and runs in underneath. Put down a basket on a rope and it will pull you north. True! My uncle was never seen again.' },
    { t: 'So that is where the fish come from. I will never eat at her house again. Well. Sundays.', if: found('sunken') } ] },
  { id: 'piyale', name: 'Master Piyale', role: 'Shipwright', building: 'tersane', look: L({ coat: 0x8a6a3c, apron: 0x7a5a3a, build: 'broad', hair: 0x8a8078 }), lines: [
    { t: 'After Lepanto we built a new fleet in one winter. The Vizier said: with silver anchors and silk ropes, if you like. I asked for nails.' },
    { t: 'You cut off our beard. We cut off your arm. A beard grows. I like that saying, but it was my beard.' },
    { t: 'She is fat, your ship, but she has a good behind. I speak as a builder.' } ] },
  { id: 'ayla', name: 'Ayla', role: 'Nine years old, looks after eleven cats', building: null, look: L({ build: 'child', dress: 0xc24a34, coat: 0xc24a34, beard: 'none', hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'This one is Pasha. This one is Pasha also. This one is a Vizier, because he falls off things.' },
    { t: 'You must not chase a cat. The Prophet cut off his own sleeve, so that he would not wake one.' },
    { t: 'There is a palace under the ground, and it has a lady in it who is upside down. My brother says no. My brother is six.' } ] },
];

// ---- a letter for Algiers. It is worth something only when the Pasha's secretary there has put his own seal under it.
function conduct(T) {
  const { G, w } = T; if (G.hasTool('conduct')) return [{ label: 'Tell him that it works', icon: 'letter', run: () => T.back('elci', 'It works', '"Does it?" says Edward Barton. He sits down. "I mean: naturally. It is the word of the Sultan. May I see the seal? I have never seen the seal."') }];
  if (w.letter) return [{ label: 'Ask what to do with the letter', icon: 'letter', run: () => T.back('elci', 'To Algiers', '"To the Pasha\'s house in Algiers. Give it to the secretary, Sidi Kamal, and nobody else. He puts it on his head, he kisses it, and then he asks for money. If he does not ask for money, something is wrong."') }];
  return [{ label: 'Ask for a safe-conduct against the corsairs', icon: 'letter', hint: '45 crowns, for the seal, the silk bag, and four doorkeepers', disabled: T.poor(45), run() { T.pay(45); w.letter = 1; G.practise('turkish'); T.back('elci', 'With the Sultan\'s name on it', 'It takes three days, and four doorkeepers. The Sultan\'s name is drawn in gold and blue, as big as a tray, like a ship under full sail. "It orders the captains of Algiers not to touch you", says Barton. "They are his subjects. They are extremely loyal. They live a long way off." He puts it in a silk bag. "Have it sealed in Algiers, by the Pasha\'s secretary. Then they will know that they have read it."', ['-45 crowns', 'A letter for the Pasha\'s secretary in Algiers']); } }];
}
// ---- Fridays: the shadow theatre has lost a voice
function shadow(T) {
  const { G, s, w } = T, rest = 6 - (s.day - (w.shadow ?? -99)), ck = { skill: 'tongue', speech: 'turkish', dc: 13, past: 'player', lean: 'curious' };
  return { label: 'Lend the shadow theatre a voice', icon: 'lantern', hint: rest > 0 ? 'They play on Fridays' : 'The man who does the Frank has a cold', disabled: rest > 0, check: rest > 0 ? null : G.odds(ck), run: () => G.attempt({ title: 'Karagoz and the Frank', icon: 'lantern', check: ck, settle: (r) => { w.shadow = s.day; s.day += 0.25; G.practise('turkish'); G.addMorale(r.ok ? 16 : 8); if (r.ok) { G.addGold(35); G.addFame(4); } return { text: r.ok ? 'You stand behind a lit sheet with a leather man on a stick. He has a tall hat, and is you. Karagoz asks him the way to the bath. You answer, in Turkish, with everything that you know: bread, north, my uncle, good morning. Forty men weep. One has to be carried out. 35 crowns, Morale +16, Fame +4' : 'You forget which is your stick, and Karagoz has a long talk with himself, and then marries the Frank. They say that it was quite a new idea. Morale +8', then: () => T.open('kahve') }; } }) };
}
// ---- the quarter circle: three evenings, and one of them has to be clear
function arc(T) {
  const { G, s, w } = T; if (G.hasTool('brassarc')) return []; const n = w.arc || 0, wait = 1 - (s.day - (w.arcDay ?? -99)), rank = G.study('globe').rank, ck = { skill: 'craft', study: 'globe', dc: 13 + n, past: 'scholar' };
  const steps = ['It has to hang true. She has no plumb line. You take off your boot, and tie it to a thread.', 'There is no scale on it: the marines took that. You cut a new one, ninety strokes, with a sail needle, and your tongue between your teeth.', 'One of you looks, and the other reads. "Now", you say, and she says a number, and then nobody says anything, because it is the same number as in her father\'s book.'];
  return [{ label: n ? `Work on the brass arc again, evening ${['one', 'two', 'three'][n]}` : 'Help her to put the brass arc up again', icon: 'moonstar', hint: rank < 2 ? 'She asks what you know of the sky. It is not yet enough (Geography 2)' : wait > 0 ? 'Tomorrow evening' : 'It takes three good evenings', disabled: rank < 2 || wait > 0, check: rank < 2 || wait > 0 ? null : G.odds(ck), run: () => G.attempt({ title: 'One quarter of a circle', icon: 'moonstar', check: ck, settle: (r) => { w.arcDay = s.day; s.day += 0.5; G.learn('globe', r.ok ? 3 : 1); if (!r.ok) return { text: 'It clouds over. You talk about clouds, and then about marines. Geography: 1 note', then: () => T.open('rasat') }; w.arc = n + 1; if (w.arc < 3) return { text: `${steps[n]} Geography: 3 notes`, then: () => T.open('rasat') }; G.addFame(10); return { text: `${steps[n]}\n\nShe takes the second arc from under the floor: a small one, for the hand, made of the same brass. "He made two", she says. "One for the house, and one for the road. Take it somewhere." Fame +10. ${G.giveGift('brassarc') || ''}`, then: () => T.open('rasat') }; } }) }];
}
// ---- across the water
function boats(T) {
  const { G, s, w } = T, pay = 3, over = { label: 'Row across and look at the Great Church', icon: 'church', hint: `${pay} crowns`, disabled: T.poor(pay), run() { T.pay(pay); s.day += 0.25; const n = w.across = (w.across || 0) + 1; G.addMorale(6); if (n === 1) G.learn('relics', 4); T.back('kayik', 'Hagia Sophia', n === 1 ? 'You take off your shoes, and go in, and look up, and sit down. It is not a roof. Somebody has hung up a piece of the sky by a gold chain, a thousand years ago, and gone away. All round under it there are forty windows, so that it touches nothing.\n\nA small boy brings you your shoes. You have been there for two hours.' : 'The forty windows, the gold, the pigeons. The boy knows you by now. He does not bring you your shoes until you ask.', ['Morale +6', `-${pay} crowns`, ...(n === 1 ? ['Antiquities: 4 notes'] : [])]); } };
  const basket = { label: 'Let a basket down on a rope, and see', icon: 'rope', hint: w.basket ? 'You have done that. He still talks about it' : 'He says that the sea runs both ways here', disabled: !!w.basket, run() { w.basket = 1; G.learn('globe', 5); T.back('kayik', 'Both ways', 'You fill a basket with stones and let it down. At six fathoms the boat stops. At ten it begins to go north, against the wind, against the stream, past eleven other boats, with nobody rowing. Niko stands up and takes off his cap to them.\n\nSo there are two seas in this strait, and one lies on top of the other. You write it down. In a hundred years somebody will be famous for it.', ['Geography: 5 notes']); } };
  const fish = { label: 'Ask about his grandmother\'s fish', icon: 'fish', run: () => T.back('kayik', 'Do not ask, eat', G.isFound('sunken') ? '"She says that you were very polite", says Niko. "She says that the fish are bigger now. I do not want to know."' : '"Carp!" says Niko. "Out of the kitchen floor. With a bucket. It is behind the Great Church, there is a cat on the step. Somebody ought to write a book about it, some old doctor, with a beard. In London, for example. He would have to know something about ivory gods, and about ladies on rocks. Then perhaps she would let you look."') };
  return [over, basket, fish];
}

export const CONSTANTINOPLE = {
  id: 'constantinople', name: 'Constantinople', theme: 'bosphorus', speech: 'turkish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'First come the domes, grey on a grey morning, and you take them for hills. Then the sun gets up behind Asia, and they are not hills. One after the other the towers light up like candles, from the top downwards. Nobody has given the order, but all your crew are standing at the rail. "Well", says the bosun after a time, "that is what I call a harbour."',
    again: ['The domes, the towers, the gulls. The cabin boy has been awake since four, so as not to miss it.', 'The current takes you by the hand off the Seven Towers. A thousand small boats run about between two parts of the world, as if it were nothing.'],
    towed: 'A galley of the Sultan tows you in past the Point, and forty windows look at you. You wave. One waves back, and is shut at once from the inside.',
    iskele: 'Under a striped awning sits Yusuf Aga, with a pair of scales, a rose, and a list. The list is as long as he is. From time to time he smells the rose.',
    bedesten: 'Under fifteen small domes one can buy everything that has ever been made, and most of the things twice. It is locked at noon. "In the afternoon people begin to need the money", says Esther Mendes.',
    kahve: 'Forty men sit under one tree, and it is so quiet that one can hear the backgammon. Every one of them has a cup the size of an egg in front of him. A cat has the best place.',
    elci: 'A piece of Suffolk with a view of Asia. The Queen hangs over the fireplace, next to a very good carpet. There is one chair, and six people who are waiting for it.',
    hamam: 'Stars are cut into the dome, and through each star falls a stick of light, with steam in it. Somewhere water is running over marble. All your bones say, one after the other, that they would like to stay here.',
    rasat: 'It says CLOCKS on the door. Behind it stand eleven of them. Behind the eleventh is a second door, and behind that a shed with a hole in the roof, and in the shed there is one quarter of a circle of brass, as high as the wall, with nothing to go with it.',
    kayik: 'Niko\'s boat is as thin as a bean pod, and painted like a wedding. "Do not lean", he says. "Do not breathe on the left."',
    tersane: 'A hundred and twenty sheds stand along the water, like stables, and there is a galley in each of them, with her nose out. It smells of pitch and mutton. "In one winter", says Master Piyale, "all of these. My wife thought that I was dead."',
  },
  fee: 'Yusuf Aga writes down {n} crowns, smells the rose, and wishes you a long life.',
  market: { flag: 'turkey', sells: { silk: 0.5, carpets: 0.3, coffee: 0.4, cotton: 0.4, wax: 0.4, currants: 0.4 }, guests: ['sponge'], wants: ['tin', 'broadcloth', 'amber', 'furs', 'glass', 'pewter'], greet: 'Tin! You have brought tin! I mean: tin. Well. If it must be.' },
  tells: ['santorini', 'athos', 'andromeda', 'sounion', 'delos', 'aphrodite', 'shiproad'],
  idle: ['"Sinan is dead, the architect", says an old man. "Four hundred buildings. He was ninety-eight. He said at the end that he was just beginning to understand domes."', '"The English have sent the Sultan\'s mother a coach", says somebody. "She rides round the garden in it. There is nowhere else to go."', '"There were a hundred and one days of rain", says one. "Hundred and two", says another. The rest of the evening goes on that.'],
  choices: {
    iskele: (T) => { const { G, s, w } = T, out = []; if (G.hasTool('firman') || s.flags.blackpass) return out;
      const have = (text, gold) => { if (gold) T.pay(gold); T.back('iskele', 'With the Sultan\'s name on it', text, [G.giveGift('firman'), ...(gold ? [`-${gold} crowns`] : [])]); };
      out.push({ label: 'Ask for leave to sail into the Black Sea', icon: 'letter', hint: T.poor(120) ? '120 crowns. You have not got them' : '120 crowns, for a sheet as long as your arm', disabled: T.poor(120), run: () => have('No Frankish ship goes up there. Yusuf Aga says so, and unrolls a sheet on which it says so. Then he turns it over. On the back it says who may do so all the same. He writes your name in, and blows sand on it, and right at the top, in gold, stands the name of the Sultan, like a ship under full sail. "Show it at the castle", he says. "They will bring you jam. It takes some time. There are eleven kinds."', 120) });
      out.push({ label: 'Tell him what you are looking for up there', icon: 'speech', hint: Math.floor(w.leave ?? -9) >= Math.floor(s.day) ? 'Tomorrow. He is still thinking about the last thing that you told him' : 'In Turkish, as well as you can', disabled: Math.floor(w.leave ?? -9) >= Math.floor(s.day), check: G.odds({ skill: 'tongue', speech: 'turkish', study: 'folk', dc: 14, past: 'scholar' }), run: () => G.attempt({ title: 'The other side of the paper', icon: 'speech', check: { skill: 'tongue', speech: 'turkish', study: 'folk', dc: 14, past: 'scholar' }, settle(r) { w.leave = s.day; G.practise('turkish'); return r.ok ? { rewards: [G.giveGift('firman')], text: '"Rocks that bite", says Yusuf Aga slowly. "A river with gold in it. And a sheep." He smells the rose for a long time. "When I was seven", he says, "I wanted to go there too. They made me an officer of the landing." He fetches the sheet himself, and writes your name in, and will not take anything for it.', then: () => T.open('iskele') } : { rewards: [], good: false, text: 'You have asked him, as it turns out, for leave to marry a sheep. He is very kind about it. He says that the office for this is on the other bank.', then: () => T.open('iskele') }; } }) });
      return out; },
    kahve: (T) => [shadow(T)],
    elci: (T) => conduct(T),
    hamam: (T) => { const { G, s, w } = T, rest = 5 - (s.day - (w.bath ?? -99)); return [{ label: 'The whole bath, with soap, steam and a man called Bear', icon: 'health', hint: rest > 0 ? 'You are still quite pink' : '9 crowns. Heals, and calms', disabled: rest > 0 || T.poor(9), run() { T.pay(9); w.bath = s.day; for (let i = 0; i < 2 && !s.life.dying; i++) { s.day += 0.5; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } G.calm(4); G.addMorale(10); const i = G.lifeInfo(); T.back('hamam', 'Pink', 'Bear is the size of a door. He folds you up like a letter, and opens you again, and reads you. Then he scrubs you with a glove, and you see something grey run away over the marble, and it is the Atlantic. "Now we see what you are", says Nesrin Hanim through the curtain. "You have freckles."', ['Morale +10', `Health ${i.hp} of ${i.max}`, 'You are no longer uneasy', '-9 crowns']); } }]; },
    rasat: (T) => arc(T),
    kayik: (T) => boats(T),
  },
  goal: (T) => (!T.w.letter && !T.G.hasTool('conduct') ? { text: 'The English House can write a letter that the corsairs of Algiers have to read', building: 'elci' } : null),
};
