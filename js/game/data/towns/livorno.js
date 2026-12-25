/**
 * Livorno in 1589: a town that is twelve years old and has been drawn with a ruler. The streets are in js/city/livorno.js.
 * The new town of the Medici, the landing of Christina of Lorraine in April 1589, the rowers of the Grand Duke who knit stockings between two
 * voyages, the English ships since 1573 and Galileo's first post at Pisa in this very year are real. The other people are invented, and so are
 * all the talks with Galileo. In this game nobody can be bought or sold: a captain can only pay to set people free. See docs/GAME_DESIGN.md.
 */
import { patronsIn } from '../patrons.js';
const HOUSES = {
  dogana: { name: 'The Customs House', prompt: 'Speak at the Customs House', icon: 'harbour', who: 'baccio', kind: 'quay', stock: [[8, 'Enough for Sicily, or Algiers'], [20, 'Enough for a long look about you']], food: 'Biscuit, beans, hard cheese, and anchovies from Gorgona. The anchovies come with a letter from the monks, about how many there are.', mend: 'Four carpenters who are building a town, and are glad to do something with a curve in it.', hire: 'A Greek, a Provençal, a man from Bristol, and two who would rather not say. "Here nobody asks", says Baccio. "It is the law."', hands: 'From everywhere. Nobody asks' },
  portici: { name: 'The Arcades', prompt: 'Enter the Arcades', icon: 'merchants', who: 'ricca', kind: 'market' },
  cinque: { name: 'The Five Cs', prompt: 'Enter the Five Cs', icon: 'tavern', who: 'nunziata', kind: 'inn', sleep: 'Three nights in a new house', nights: ['The house is so new that the plaster is still wet. In the morning there is a perfect print of your ear in the wall. Nunziata will not have it painted over.', 'Somebody sings in Greek, somebody in Portuguese, and somebody in Hebrew, in three houses. After an hour they have agreed on a tune.', 'All night long the town is being built. You fall asleep beside a field, and wake up beside a church.'], listen: 'Over the soup' },
  professor: { theme: 'study', name: 'The Professor', prompt: 'Knock at the Professor\'s', icon: 'globe', who: 'galileo' },
  fortress: { theme: 'patio', name: 'The Old Fortress', prompt: 'Enter the Old Fortress', icon: 'castle', who: 'hamid' },
  arsenal: { name: 'The Grand Duke\'s Yard', prompt: 'Speak at the yard', icon: 'shipyard', who: 'piera', kind: 'yard', price: 0.86, work: [['hull', 'Oak from Pisa, under the water line', 'Pisa has not had a sea for two hundred years, but she still has the oak. "She keeps it in case", says Piera. "One does not tell her."', 'A stronger hull'], ['sails', 'New sails, cut for a side wind', 'She lies on her back under your mainsail for an hour, and looks. Then she takes away one hand of cloth. "It was in your way", she says.', 'She sails faster'], ['hold', 'Move the ladder, for a bigger hold', '"Who put a ladder THERE?" says Piera. You say that it was London. She moves it, and is kind about London.', 'More room below']] },
};

const L = (o) => ({ build: 'slim', skin: 0xe6bc94, hair: 0x3a2618, hairStyle: 'short', beard: 'none', coat: 0x5a4a3a, trim: 0xd9c08a, hose: 0x3a3230, dress: null, apron: null, cloak: null, hat: 0x2b2624, hatStyle: 'flat', ruff: false, ...o });
const CAPTIVES = [
  { name: 'Selim', of: 'a barber from Bona', price: 70, text: 'He puts his razors into a cloth, one by one, and shuts his shop, which is a stool. Then he opens the shop again and shaves the sergeant, because it is Friday and he had promised. The sergeant holds very still, and has something in his eye.' },
  { name: 'Musa and Ali', of: 'who were caught in the same net', price: 120, text: 'They were fishing off Bizerta when a galley of the Knights went by and took the net too. They have been on the same bench for six years, and have not agreed about one single thing. You can hear them all the way down the mole, not agreeing.' },
  { name: 'Hamid', of: 'the one who knits', price: 90, text: '"Ninety?" says Hamid. "I am worth a hundred and ten. I have been saving, and I know the price." He counts twenty crowns out of a sock, and lays them on your side of the table. "So. Now I paid too."\n\nHe leaves the needles to the boy on the next bench, with a sock half done. "The heel is the hard part", he tells him. "Then it goes by itself."' },
];
const PEOPLE = [
  { id: 'baccio', name: 'Baccio Lupi', role: 'Clerk of the customs', building: 'dogana', look: L({ beard: 'short', ruff: true, coat: 0x2f4f6b }), lines: [
    { t: 'Twelve years ago there was a marsh here, and a customs house for frogs. Now there is a plan. It has five points, like a star. We live in the second one.' },
    { t: 'In April the Grand Duke\'s bride came ashore on this step. Lorraine! Eleven galleys! She said "How charming", and looked for the town. It was behind the scaffolding.' },
    { t: 'What are you: Greek, Turk, Jew, Lutheran? Do not tell me. There is a box for it on the form, and the Grand Duke has had it crossed out.' } ] },
  { id: 'ricca', name: 'Ricca Franco', role: 'Trades with everybody\'s cousins', building: 'portici', look: L({ dress: 0x7a2f4a, coat: 0x7a2f4a, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4efe2 }), lines: [
    { t: 'My grandfather was thrown out of Lisbon, my father out of Ancona, and I have not even unpacked my winter things. But this morning I planted a lemon tree.' },
    { t: 'I have a cousin in Salonica, one in Tunis, one in Amsterdam and one in London, who is not there, if anyone should ask. That is not a family. That is a post office.' },
    { t: 'Marble is honest. It never gets lighter on the way.' } ] },
  { id: 'nunziata', name: 'Nunziata', role: 'Makes one soup', building: 'cinque', look: L({ dress: 0xb5502f, coat: 0xb5502f, apron: 0xf4efe2, build: 'broad', hairStyle: 'bun', hatStyle: 'none' }), lines: [
    { t: 'Cacciucco. There are five Cs in it, and so there are five fish in it. Four is a stew. Six is showing off.' },
    { t: 'It was made by a widow, from what the neighbours had left over. Everything good here was left over. Look at the people.' },
    { t: 'The young man over the cooper\'s has not paid since June. But he told me why the soup goes round when I stir it the other way. So he is a customer.' } ] },
  { id: 'galileo', name: 'Galileo Galilei', role: 'Twenty-five, and newly a professor', building: 'professor', look: L({ beard: 'full', hair: 0x9a4a24, coat: 0x26242a, ruff: true, hatStyle: 'none', build: 'broad' }), lines: [
    { t: 'Professor of mathematics at Pisa! Sixty crowns a year. The professor of medicine has two thousand. But then nobody dies of a triangle.' },
    { t: 'They want me to wear the gown, also in the street. I cannot climb a tower in a gown. I shall write a poem against it, and it will be extremely rude.' },
    { t: 'Aristotle says. Aristotle says! I had him over the table last night, all of him, and I said: and did you TRY it?' },
    { t: 'I was not going to think about your tube today. I thought about it from five until eleven.', if: (s) => !!s.towns?.livorno?.tube } ] },
  { id: 'hamid', name: 'Hamid', role: 'Rows for the Grand Duke, and knits', building: 'fortress', look: L({ skin: 0xb07b52, hair: 0x1a1210, beard: 'full', coat: 0xc9b48c, trim: 0xa3202c, hatStyle: 'cap', hat: 0xa3202c }), lines: [
    { t: 'Socks, Captain? In summer I row, and in winter I knit. The Duke gets the summer. The socks are mine.', if: (s) => (s.towns?.livorno?.freed || 0) < CAPTIVES.length },
    { t: 'I have a son at home. When they took me he was four, and he could see a sail before anybody. Now I am behind the sail.', if: (s) => (s.towns?.livorno?.freed || 0) < CAPTIVES.length },
    { t: 'The ship for Algiers goes on Thursday. I have bought him shoes. I do not know the size. How does one know the size?', if: (s) => (s.towns?.livorno?.freed || 0) >= CAPTIVES.length } , { t: 'Good day, Captain. The wind is from Africa. One can smell the bread.' } ] },
  { id: 'piera', name: 'Piera Corsi', role: 'Shipwright, daughter of one', building: 'arsenal', look: L({ coat: 0x4a6a4a, hairStyle: 'long', hatStyle: 'none', apron: 0x8a6a45 }), lines: [
    { t: 'The Duke wants galleys. Galleys are for a lake. I tell him so, and he sends me ribbon.' },
    { t: 'Your ship has a good behind. No, I mean it. The water does not notice that she has gone.' },
    { t: 'The professor asks me how thick a beam must be if the ship is twice as long. I said: more than twice. He went quite pale, and wrote it down.' } ] },
  { id: 'tonino', name: 'Tonino', role: 'Nine, carries bricks', building: null, look: L({ build: 'child', coat: 0xb98a4a, hatStyle: 'none' }), lines: [
    { t: 'That wall is mine. From the crooked one to the other crooked one.' },
    { t: 'He throws things down from the scaffolding, and I shout "now". It is the best work I ever had. Yesterday it was a cheese.' },
    { t: 'When I am old this will be an old town. Then I shall say that I remember it when it was wet.' } ] },
  ...patronsIn('livorno'),
];

// ---- the young man over the cooper's shop: he asks, and one has to think
function professor(T) {
  const { G, s, w } = T, tube = G.hasTool('twinglass'), say = (t, x, r) => T.back('professor', t, x, r), wait = (w.lampday ?? -9) + 1 > s.day;
  const fall = (guess) => ({ label: ['The cannonball', 'The musket ball', 'Neither. Both together'][guess], icon: ['cannon', 'pin', 'speed'][guess], quiet: true, run() {
    w.fall = 1; const ok = guess === 2, bet = Math.min(20, s.player.gold); G.learn('globe', ok ? 5 : 3); if (ok) { G.addGold(60); G.addFame(8); } else if (bet) T.pay(bet);
    say(ok ? 'Tock' : 'Not quite', `You climb the scaffolding of the new church. Below stand two professors in gowns, a priest, a dog, and Tonino, who may shout "now". Galileo holds out both arms.\n\n"NOW!"\n\nThere is one sound. Not two sounds, one after the other. One. The dog looks at the balls, and then at the professors. ${ok ? '"I said so!" shouts Galileo from above, though it was you who said so. Then he remembers, and comes down three steps at a time, and gives you half of what he has won from the gowns.' : 'You had bet on the wrong one, and so had the professors, and so had everybody since Aristotle. "He never TRIED it", says Galileo. "Two thousand years, and he never once went up on a chair!"'}`, [ok ? '+60 crowns' : bet ? `-${bet} crowns` : null, ok ? 'Fame +8' : null, `Geography: ${ok ? 5 : 3} notes`].filter(Boolean)); } });
  const lamp = (guess) => ({ label: ['The wide swing takes longer', 'The small swing takes longer', 'They take the same time'][guess], icon: 'lantern', quiet: true, run() {
    w.lampday = s.day; if (guess !== 2) return say('Eleven, twelve', 'He pushes the lamp. You both hold your wrists, and count out loud, and lose count, and begin again. A woman with a candle waits until you have finished. You do not get what you expected. "Come back tomorrow", says Galileo. "With a slower heart. Or with the other answer."');
    w.lamp = 1; const gift = G.giveGift('pulsestring'); G.learn('globe', 4); G.addMorale(8); say('The same', 'You count your heartbeats: twelve for the wide swing. It dies down until it hardly moves, and you count again. Twelve. "The same", says Galileo softly. "I was nineteen. The priest was talking about patience." \n\nThen he takes a thread with a lead ball on it out of his pocket. "If the heart can measure the lamp", he says, "the lamp can measure the heart. The doctors will want one. You have it first. Hold it when you are afraid. It is never afraid, it only swings."', ['Geography: 4 notes', 'Morale +8', gift].filter(Boolean)); } });
  const ask = (title, text, list) => G.panel({ type: 'event', icon: 'globe', theme: 'study', title, text, choices: [...list, { label: 'Think about it for a while', cancel: true, quiet: true, run: () => T.open('professor') }] });
  return [
    !w.fall && { label: 'Ask what the two iron balls are for', icon: 'cannon', hint: 'One is a cannonball, and one is for a musket', run: () => ask('Which of them is down first?', '"I am going to drop them from the scaffolding", says Galileo. "Both at once. One weighs a hundred times as much as the other. Two gentlemen from the university have put money on it. What do YOU say, Captain? You have dropped things."', [0, 1, 2].map(fall)) },
    w.fall && !w.lamp && { label: 'Go to the church with him, and look at the lamp', icon: 'lantern', hint: wait ? 'Tomorrow. It is still swinging from today' : 'He has a question about a lamp', disabled: wait, run: () => ask('A lamp on a long chain', 'Somebody has lit the lamp and left it swinging: a wide swing, right across the choir. In a while it will be a small one, no wider than a hand. "Now", whispers Galileo. "One swing there and back, when it is wide. One swing there and back, when it is small. Which one takes longer?"', [0, 1, 2].map(lamp)) },
    tube && !w.tube && { label: 'Show him the tube from Venice', icon: 'spyglass', lean: 'curious', hint: 'Two glasses in a rolled-up music book', run() { w.tube = 1; G.lean('curious'); G.learn('globe', 6); G.addFame(6); const f = G.addFortune(1); say('He looks at the Moon', 'It is evening by now. He looks at the harbour light. He looks at a gull. Then he turns round and looks at the Moon, and says nothing at all, for the first time since you have known him. It lasts for as long as it takes to eat an apple.\n\n"It has mountains", he says.\n\nHe holds the tube out to you with both hands, as if it were hot. "Take it away. Tell nobody that you have shown me. I do not want to have been GIVEN it. I want to think of it myself." You have got to the stairs when he calls after you: "How far apart were the glasses? No! Do not tell me!"', ['Geography: 6 notes', 'Fame +6', ...(f ? ['Fortune +1'] : [])]); } },
    w.lamp && { label: 'Ask him what he is working on', icon: 'quill', run: () => say('How large is Hell?', w.tube ? '"Glass", he says, much too quickly. "I mean, nothing. Grinding. Peppers! I am grinding pepper." There is no pepper on the table.' : '"The Academy asked me to measure Dante\'s Hell", he says. "So I did. It is a cone. The roof would have to be four hundred miles thick, and it would fall in. I have not told them that part. They were so pleased."') },
  ].filter(Boolean);
}
// ---- the rowers in the Old Fortress
function rowers(T) {
  const { G, w } = T, n = w.freed || 0, c = CAPTIVES[n], out = [];
  if (c) out.push({ label: `Pay for ${c.name}, ${c.of}`, icon: 'coin', lean: 'kind', hint: `${c.price} crowns. Then nobody owns ${c.name.includes('and') ? 'them' : 'him'}`, disabled: T.poor(c.price), run() { const last = n + 1 === CAPTIVES.length, back = last ? 20 : 0; T.pay(c.price - back); w.freed = n + 1; G.lean('kind'); G.addFame(8 + n * 3); G.addMorale(12); T.back('fortress', c.name, c.text, [`-${c.price - back} crowns`, `Fame +${8 + n * 3}`, 'Morale +12', last ? 'Somebody in Algiers will want to thank you' : null].filter(Boolean)); } });
  if (n < CAPTIVES.length) out.push({ label: 'Buy socks for the whole crew', icon: 'cloth', hint: w.socks ? 'They all have some' : '18 crowns, and every pair is a different size', disabled: !!w.socks || T.poor(18), run() { w.socks = 1; T.pay(18); G.addMorale(10); T.back('fortress', 'Seventeen pairs, more or less', 'Hamid measures your crew with his eyes, as they go by the gate. "Large. Large. Very large. That one has a wooden leg: half price." At sea that night there is a silence on the deck that you cannot explain at first. Nobody has cold feet.', ['Morale +10', '-18 crowns']); } });
  else out.push({ label: 'Say good day to the boy with the sock', icon: 'cloth', run: () => T.back('fortress', 'The heel', 'He is from Naples, and stole a goose. He has got as far as the heel. He holds it up. It has a corner. "The next one will be round", you say. "He said that too", says the boy, and begins again.') });
  return out;
}
function soup(T) {
  const { G, s, w } = T, old = w.soup != null && s.day - w.soup < 5, ck = { skill: 'hand', study: 'folk', dc: 12, past: 'fisher', mate: 'pip' };
  return [{ label: 'Help her with the soup', icon: 'fish', check: old ? null : G.odds(ck), hint: old ? 'Not again this week. She is still scrubbing the pot' : 'Five kinds of fish, and each of them has its moment', disabled: old, run: () => G.attempt({ title: 'Cacciucco', icon: 'fish', check: ck, settle: (r) => { w.soup = s.day; s.day += 0.2; G.addMorale(r.ok ? 14 : 5); if (r.ok) { G.addGold(25); G.practise('italian'); } return { text: r.ok ? 'The octopus first, for he has the hardest heart. Then the cuttlefish, the dogfish, the scorpion fish with his face on, and the mullet last, for one moment only, as one looks in on a sleeping child. Nunziata tastes it. She hangs up her apron, and hands it to you. "Tomorrow at six", she says. There are 25 crowns in the pocket. Morale +14' : 'You put the mullet in first. Nunziata looks into the pot, where a mullet used to be. "Never mind", she says. "Now it is a sauce." Morale +5', then: () => T.open('cinque') }; } }) }];
}

export const LIVORNO = {
  id: 'livorno', name: 'Livorno', theme: 'livorno', speech: 'italian', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'It is all new. The walls are new, the church has no roof yet, and in the main street there are strings stretched between pegs, with a label: MAIN STREET. Somebody has drawn a town here with a ruler, and has then invited the whole world to come and live in it. The whole world has come. It is standing about on the quay in eleven kinds of hat, looking for the hammers.',
    again: ['There is one more street than last time. They have put the sea a little farther off, to make room.', 'The church has half a roof now. Tonino waves to you from the other half.'],
    towed: 'A galley of the Grand Duke tows you in, and all the rowers look at you over their shoulders. One of them is knitting.',
    dogana: 'A long table, five clerks, and a board on the wall with prices on it for everything in the world. After the word PEOPLE it says: free. "The Grand Duke wants a town", says Baccio. "For that one needs people. We had only frogs."',
    portici: 'The arcades are finished, but not the houses on top of them. Under each arch sits somebody from somewhere else. Ricca Franco speaks to you in Spanish, then in Dutch, and then in very good English. "One tries the keys until one of them turns", she says.',
    cinque: 'One long table, one pot, and the smell of garlic all the way out to the mole. Over the door hang five letters C, made of ship\'s nails. "That is how it is written", says Nunziata. "I cannot read. But I can count."',
    professor: 'Two rooms over the cooper\'s shop. Papers, a lute, a wineglass with a lead ball in it, half a loaf with sums on it. A young man with a red beard is lying on the floor with his cheek on the boards, and watches a marble roll. "Shh", he says. "It is just getting faster."',
    fortress: 'A round old tower inside a square new one. Here the rowers of the Grand Duke live between two voyages, Moors and Turks, and thieves from all over Tuscany. By day they keep little shops along the wall, a stool each: a barber, a letter-writer, a man with melons. The chain is on the left foot. They have knitted something round it.',
    arsenal: 'Two galleys are standing on the slip, red and gold and quite unnecessary. Behind them somebody is building a proper round ship, and does not want it talked about. "Mind your head", says Piera, from inside.',
  },
  market: { flag: 'tuscany', sells: { marble: 0.6, oil: 0.5, wine: 0.6, coral: 0.25 }, guests: ['silk', 'coffee', 'sugar', 'books', 'cotton'], wants: ['stockfish', 'herring', 'tin', 'broadcloth', 'pepper', 'furs'], greet: 'Everything here is on its way to somebody. Let us see if it is you.' },
  tells: ['pisa', 'elba', 'lanterna', 'bluegrotto', 'stromboli', 'nuraghe', 'baiae'],
  idle: ['"The new town is for people whom nobody else wants", says a Greek. "So we are a very mixed lot, and there is always somebody who can mend a clock."', '"First English ship here was the Swallow, in the year 73", says an old porter. "They brought fish and tin, and took away wine. They have been cheerful ever since."', '"For the wedding they put the whole courtyard of the palace in Florence under water, and had a sea fight in it. Indoors!" says somebody. "And we, who have a sea, have no roof."'],
  choices: { professor, fortress: rowers, cinque: soup },
  goal: (T) => (!T.w.fall ? { text: 'A young man over the cooper\'s shop is asking everybody about two iron balls', building: 'professor' } : !T.w.lamp ? { text: 'Galileo has a question about a lamp', building: 'professor' } : (T.w.freed || 0) < CAPTIVES.length ? { text: 'Hamid has been saving up for himself, in a sock', building: 'fortress' } : null),
};
