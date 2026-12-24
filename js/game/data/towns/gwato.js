/**
 * Gwato (Ughoton), the river port of the Kingdom of Benin, in 1588, with a day's walk to the great city. The streets are in js/city/gwato.js.
 * Real: the English ship Richard of Arundel, which came here in the autumn of 1588 under James Welsh for pepper, ivory and cloth, and was received with great courtesy; the brass casters
 * of Igun Street, whose guild is still at work there; the plaques in the Oba's palace; copper rings as the money they liked best; the red walls polished to a shine; leopards as the king's animal; that
 * the Obas had stopped the sale of men long before. The people are invented. In 1897 the British burned the city, and took the bronzes to London.
 */
const HOUSES = {
  wharf: { name: 'The River Landing', prompt: 'Speak to the keeper of the river', icon: 'harbour', who: 'osagie', kind: 'quay', stock: [[10, 'Enough for the mountain with the fire'], [24, 'Enough for Kongo']], food: 'Yams, smoked bush pig, plantains, honey, and water in new clay pots. They count it twice, and then they count you, to see whether it is enough.', mend: 'The worm likes it here. They scrape you, burn you, and rub you with palm oil. The ship has never been so shiny. She smells like supper.', hire: 'They ask to see the Queen. You tell them that it is far. "Good", they say.', hands: 'They want to see whether it is true about the snow' },
  pepperhall: { name: 'The Pepper Hall', prompt: 'Sit down with the king\'s traders', icon: 'merchants', who: 'iyoba', kind: 'market' },
  guesthouse: { theme: 'patio', name: 'The House for Strangers', prompt: 'Enter the guest house', icon: 'tavern', who: 'adesuwa', kind: 'inn', sleep: 'Three nights as a guest', nights: ['The wall is red, and so smooth that you can see yourself in it. In the evening it looks as if a second captain were sitting in there, by a second lamp, and doing rather better.', 'Frogs, a great many, and then all of a sudden none. "That was the leopard", says Adesuwa through the wall. "He is only going to work."', 'A roof with a hole in the middle, and under the hole a basin. You lie in the dry, all round, and look at the rain, which has a room of its own.'], listen: 'Round the rain basin' },
  igun: { theme: 'yard', name: 'The Brass Casters', prompt: 'Go in to the brass casters', icon: 'flame', who: 'ineh' },
  altar: { theme: 'shore', name: 'The Altar of the Hand', prompt: 'Look at the altar', icon: 'hand', who: 'ohen' },
};
const L = (o) => ({ build: 'slim', skin: 0x4e2f20, hair: 0x120d0b, hairStyle: 'short', beard: 'none', coat: 0xf0e8d8, trim: 0xb5402f, hose: 0x4e2f20, dress: null, apron: null, cloak: null, hat: 0xb5402f, hatStyle: 'none', ruff: false, tunic: true, ...o });
const PEOPLE = [
  { id: 'osagie', name: 'Osagie', role: 'Keeper of the river', building: 'wharf', look: L({ coat: 0xb5402f, build: 'broad', beard: 'short' }), lines: [
    { t: 'Another English ship is here, the Richard. They bow the whole day. We have told them that once is enough.' },
    { t: 'You leave your guns on board. Not because we are afraid. It is a question of manners. One does not take a hammer to a wedding.' },
    { t: 'The King has known since yesterday that you are coming. He asks whether you like yams.' } ] },
  { id: 'iyoba', name: 'Mother Iyoba', role: 'Buys and sells for the Oba', building: 'pepperhall', look: L({ dress: 0xb5402f, coat: 0xb5402f, hatStyle: 'hood', hat: 0xd9682c, build: 'broad' }), lines: [
    { t: 'You put it down there, and go away. I put something beside it, and go away. If you like it, you take mine. Nobody has to shout. We have done it with your fathers like that.' },
    { t: 'The Portuguese wanted to buy men from us. The old Oba said no. We need them, he said, and they are ours. Buy pepper. The people down the river had no such Oba.' },
    { t: 'Copper rings? How many? No, let me just hold them for a moment.' } ] },
  { id: 'adesuwa', name: 'Adesuwa', role: 'Keeps the house for strangers', building: 'guesthouse', look: L({ dress: 0xf0e8d8, coat: 0xf0e8d8, hairStyle: 'bun', hatStyle: 'none' }), lines: [
    { t: 'I rub the wall every morning with a snail shell. That is how it gets like that. Visitors do their hair in it.' },
    { t: 'Nobody shuts his door here. What for? One would only have to open it again.' },
    { t: 'You are pale. Are you ill, or is it meant?' } ] },
  { id: 'ineh', name: 'Ineh', role: 'Head of the brass casters', building: 'igun', look: L({ coat: 0x7a4a2c, beard: 'full', hair: 0xb9b2a6 }), lines: [
    { t: 'When something happens in the kingdom, they send for us, and we remember it in brass. A book can burn, Captain.' },
    { t: 'That one is a Portuguese. You can see it by the nose. My grandfather did the nose. He laughed so much that he spoiled two.' },
    { t: 'Only we may do it, and only in this street, and only for the Oba. For you I am making an exception. It is a very small one.' } ] },
  { id: 'ohen', name: 'The Old Ohen', role: 'Looks after the altar of the hand', building: 'altar', look: L({ coat: 0xffffff, trim: 0xffffff, hair: 0xe0dccf }), lines: [
    { t: 'You thank your God with the head. That is right. But who built your ship? This one. So one should thank it, too, now and then.' },
    { t: 'The walls? My village has a piece. I have dug there for sixty years. It is a good thing to have dug.' } ] },
  { id: 'esosa', name: 'Esosa', role: 'Nine. Carries messages', building: null, look: L({ build: 'child', coat: 0xf0e8d8, hatStyle: 'none' }), lines: [
    { t: 'I can run to the city and back before it is dark. The leopard knows me. We say good morning.' },
    { t: 'The King has fish instead of legs. I have seen it, in the brass. Of course one does not say so to his face.' } ] },
];
/** The leopard: copper, three days, and one held breath. */
function cast(T) {
  const { G, s, w } = T, n = w.cast || 0, have = G.have('copper'), age = s.day - (w.wax ?? -99), ck = { skill: 'hand', study: 'relics', dc: 13, past: 'warrener', lean: 'careful' };
  if (n === 0) return [{ label: 'Ask whether they would cast something for you', icon: 'flame', hint: 'He looks at your kettle', disabled: T.poor(20), run() { T.pay(20); w.cast = 1; w.wax = s.day; G.learn('relics', 3); T.back('igun', 'First the wax', `${have ? 'He takes one look at the copper in your hold, and one at your kettle. He wants the kettle.' : 'He wants copper. You have no copper, but you have a kettle.'} "It has been useful", he says, and knocks on it. "That is good for a leopard." Then he sits down, with a lump of wax as big as an egg, and pinches it, and there is a back. He pinches it again, and somebody is looking at you. "Now clay", he says. "And now you go away for three days."`, ['The ship\'s kettle, and 20 crowns', 'Ancient things: 3 notes']); } }];
  if (n === 1) return [{ label: age < 3 ? 'Ask whether it is dry' : 'Hold the mould while they pour', icon: 'flame', check: age < 3 ? null : G.odds(ck), hint: age < 3 ? 'Three days. "Clay does not like to be asked"' : 'One must not breathe, says Ineh. He means it', disabled: age < 3, run: () => G.attempt({ title: 'It goes in white', icon: 'flame', check: ck, settle: (r) => { w.cast = 2; G.addMorale(12); if (r.ok) G.addFame(10); const g = G.giveGift('bronzeleopard'); return { text: `${r.ok ? 'It comes out of the fire like a piece of the sun, and runs, quite quietly, into the small hole. The wax goes up in smoke. You have not moved. When he breaks the clay, the leopard lies in it, warm, and every spot is in its place. "You can stay", says Ineh to your hands. Fame +10' : 'You breathe. It was only once. When he breaks the clay, the leopard has one ear that listens to the side. Ineh turns it round and round. "That is no mistake", he decides. "He has heard something."'} Morale +12${g ? `. ${g}` : ''}`, then: () => T.open('igun') }; } }) }];
  return [{ label: 'Look at the pictures for the palace', icon: 'book', hint: 'A whole wall of brass, one plate for each thing that has happened', run() { G.learn('relics', 2); G.addMorale(3); T.back('igun', 'A book that cannot burn', 'Kings, drummers, a fish with a beard, a man picking leaves for medicine, Portuguese with long hair and long noses, and round all of them small flowers. There are hundreds. You could spend a year here. "Where will they hang?" you ask. "At home", says Ineh, surprised. "Where else?"', ['Ancient things: 2 notes', 'Morale +3']); } }];
}
function hand(T) {
  const { G, s, w } = T;
  return [{ label: 'Thank your right hand', icon: 'hand', hint: w.hand ? 'Once is enough, says the old man, if one meant it' : 'It feels silly. That is part of it', disabled: !!w.hand, run() { w.hand = 1; G.addMorale(8); G.calm(2); G.learn('folk', 3); T.back('altar', 'The altar of the hand', 'You hold it out in front of you, and look at it. There is the scar from the first voyage, and tar in the lines. It has hauled, written, held on, let go. You have never said a word to it. "Thank you", you say. The mate, behind you, has gone red. Then he looks at his own.', ['Morale +8', 'You are no longer uneasy', 'Peoples and customs: 3 notes']); } },
    { label: 'Ask how long the wall is', icon: 'spyglass', hint: 'He is a man who has dug', run() { T.back('altar', 'Sixty years with a spade', (s.secrets.oldwalls?.found != null) ? '"You went down into it", he says, and looks at your boots. "Then you know. Nobody knows more than that."' : '"I do not know", says the old man. "My piece is twelve paces." He points towards the sunset. "Over there you can see it well. Where the forest goes down, and up again, by daylight. But first you ought to have heard the mountain that roars. Otherwise you will not know why we dig."', (s.secrets.oldwalls?.found != null) ? [] : T.tip(['lionmountain'])); } }];
}
export const GWATO = {
  id: 'gwato', name: 'Gwato', theme: 'shore', speech: 'edo', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'For two days there were only mangroves, and something that coughed in them. Then the river makes a bend, and there is a red town, swept, with straight streets, and people in white cloth stand on the bank. One of them has a tray with kola nuts. "They have been expecting us since Tuesday", says the pilot. "Take off your sword. Wipe your feet. And whatever they give you, eat it slowly."',
    again: ['The tray with the nuts is there again. "The King asks whether you are still so thin", says Osagie.', 'Red walls, white cloths, a smell of rain. Somebody is rubbing a wall with a snail shell.'],
    towed: 'The river people bring you in. They do not ask what has happened. They only take the broken things out of your hands, one by one, and bring you something to drink.',
    wharf: 'Logs, laid close together, and swept. The river is as brown as beer. Osagie sits under an umbrella, which shows how important he is, and holds it so that the shade falls on you, which shows how polite.',
    pepperhall: 'A long roof, and under it mats, and on them small heaps: pepper with little tails, blue cloth, honey, brass. There is a gap beside every heap. That is where your side goes.',
    guesthouse: 'Red walls, as smooth as an apple. In the middle there is no roof, and in the evening all of the stars that fit are in the basin.',
    igun: 'Bellows, wax, a white heat. On the wall hang the faces that did not come out well. They all look as if they had heard about you.',
    altar: 'It is a block of clay, and on it stands a hand, cut out of wood, with the thumb up. In front of it lie a yam, a nail and somebody\'s best fish-hook.',
  },
  market: { flag: 'portugal', sells: { tailpepper: 0.9, benincloth: 0.9, palmoil: 0.6, maleguetta: 0.2 }, guests: ['golddust', 'raffia'], wants: ['copper', 'linen', 'broadcloth', 'tin', 'salt', 'pewter'], greet: 'You put yours down, and step back. Then I put mine down. We need not hurry. The pepper has been here longer than either of us.' },
  tells: ['cameroon', 'lionmountain', 'needletome', 'greyparrot'],
  idle: ['"Your friends from the Richard want to pay in biscuits", says Osagie. "We have tried one. We have given it to the river."', '"The King has fifty rooms", says Adesuwa, "and in each of them somebody is polite."', '"If it rains one says that it is raining", says the old man. "If it does not rain one says nothing. It would be bad luck."'],
  choices: { igun: cast, altar: hand },
  goal: (T) => ((T.w.cast || 0) < 2 ? { text: T.w.cast ? 'The clay needs three days. Then they pour' : 'The brass casters have an eye on your kettle', building: 'igun' } : !T.w.hand ? { text: 'There is an altar here for one\'s own hand', building: 'altar' } : null),
};
