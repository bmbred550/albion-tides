/**
 * Venice in 1588: who lives there and what is behind each door. The streets are in js/city/venice.js.
 * The Piazza, the palace, the Library, the Lion's Mouth, the Health Office, the glass of Murano and the bridge that was begun this very summer are real.
 * The people are invented; what is real and what is not is listed in docs/GAME_DESIGN.md.
 */
import { patronsIn } from '../patrons.js';
const HOUSES = {
  sanita: { name: 'The Health Office', prompt: 'Speak to the Health Office', icon: 'harbour', who: 'zorzi', kind: 'quay', stock: [[8, 'Enough for the Greek islands'], [20, 'Enough for a long look about you']], food: 'Biscuit, oil, salt fish and beans. The biscuit is baked by the Republic and has a date on it. The date is 1571.', mend: 'Six men from the Arsenal, in red caps. They look at your seams, and then at each other, and are very polite.', hire: 'Dalmatians, mostly. They come aboard singing, in four parts.', hands: 'Dalmatians, who can row' },
  rialto: { name: 'The Rialto', prompt: 'Enter the Rialto market', icon: 'merchants', who: 'marin', kind: 'market' },
  marciana: { theme: 'study', name: 'The Library of St Mark', prompt: 'Enter the Library', icon: 'book', who: 'elena', kind: 'school', study: 'relics', lesson: { label: 'Read an old book with her', title: 'A book that was a present', text: 'She chooses the book, and turns the pages, and you may look. "This man had been there", she says. "This one had read the man who had been there. And this one", and she shuts it, "had a cousin."' }, words: { label: 'Practise your Italian', title: 'With both hands', text: 'She corrects your vowels, and then your hands. The hands take longer.' } },
  granchi: { name: 'The Three Crabs', prompt: 'Enter the Three Crabs', icon: 'tavern', who: 'betta', kind: 'inn', sleep: 'Three nights over the canal', nights: ['The water goes up and down under the floor all night, and so do you. In the morning there is a very small crab in your boot. It is the fourth one.', 'Somebody under your window sings of love until two o\'clock. Then somebody else asks him, also in verse, to stop.', 'You dream that the house is a ship. In the morning you are not quite sure that it was a dream. It has moved.'], listen: 'Under the three crabs' },
  vetri: { name: 'The Blue Glass', prompt: 'Enter the glass shop', icon: 'spyglass', who: 'nane' },
  basilica: { name: 'St Mark\'s', prompt: 'Enter St Mark\'s', icon: 'church', who: 'piero', kind: 'church', listen: { label: 'Listen to the two choirs', hint: 'One on the left, and one on the right', title: 'Two choirs', text: 'The left choir asks something, and the right choir answers, and then both organs come in, and brass. Master Gabrieli has written it for exactly this room. For a moment you have no weight at all. Then somebody passes round a plate.' }, box: { label: 'Light a candle to St Nicholas', text: 'He looks after sailors, thieves and children, and says that it is all one job.' }, read: { label: 'Look at the mosaics for a while', hint: 'There is a map of the East in them, if one knows how to look', study: 'folk', speech: 'latin', win: 'St Mark comes over the sea in a ship, under the pork. Behind him stands a tower with a fire on it. It is Alexandria, drawn by somebody whose grandfather had seen it still standing: three storeys, square, eight-cornered, round. Nobody has ever told you that.', lose: 'You see a great deal of gold, and several camels. You get a crick in your neck.', tip: ['lanterna', 'delos'] } },
  bocca: { theme: 'court', name: 'The Lion\'s Mouth', prompt: 'Look into the Lion\'s Mouth', icon: 'letter', who: 'veronica' },
  arsenal: { name: 'The Arsenal', prompt: 'Speak at the Arsenal gate', icon: 'shipyard', who: 'tonio', kind: 'yard', price: 0.82, work: [['sails', 'New sails, cut the Venetian way', 'Eleven women sew all night in a room three hundred feet long. Nobody speaks. In the morning they hold up the topsail, and it fills, in a room, without wind. "It does that", says Tonio.', 'She sails faster'], ['hold', 'Move two beams, for a bigger hold', 'They have the beams ready. They had them ready before you asked. Everything in this place is numbered, and now so is your ship.', 'More room below'], ['guns', 'New guns from the foundry', 'The founder shows you a gun, and then the mould, and then a scar. "One gun in thirty", he says. "These are the other twenty-nine."', 'Heavier shot']] },
};

const L = (o) => ({ build: 'slim', skin: 0xe6bc94, hair: 0x3a2618, hairStyle: 'short', beard: 'none', coat: 0x26242a, trim: 0xd9c08a, hose: 0x26242a, dress: null, apron: null, cloak: null, hat: 0x1f1d22, hatStyle: 'flat', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
const PEOPLE = [
  { id: 'zorzi', name: 'Zorzi Balbi', role: 'Clerk of the Health Office', building: 'sanita', look: L({ beard: 'short', hair: 0x8a8078, ruff: true }), lines: [
    { t: 'Forty days on an island, Captain, if anybody on your ship has so much as coughed. That is why it is called forty. In our language.' },
    { t: 'In the year 76 one in four of us died. So I count sailors, and I smell letters, and nobody asks me to dinner.' },
    { t: 'Your ship is healthy. You look surprised. I was surprised also.' },
    { t: 'From Alexandria? Stand there. No, further. Now tell me all about it.', if: found('alexlight') } ] },
  { id: 'marin', name: 'Marin Tron', role: 'Merchant at the Rialto', building: 'rialto', look: L({ build: 'broad', beard: 'full', coat: 0x7a2430, dress: 0x7a2430, ruff: true }), lines: [
    { t: 'Everything here has a price, and everybody at the Rialto knows it, and nobody will tell you. Welcome.' },
    { t: 'The Portuguese carry pepper round the bottom of Africa. My grandfather said that it would never last. We are still waiting.' },
    { t: 'They have pulled down the old bridge to build one of stone. One arch, he says, the architect. His name is da Ponte. What else could he do?' },
    { t: 'You sailed past Scylla, and you complain about my prices?', if: found('scylla') } ] },
  { id: 'elena', name: 'Elena Grimani', role: 'Copyist at the Library', building: 'marciana', look: L({ dress: 0x2f4f5a, coat: 0x2f4f5a, hair: 0x7a4a26, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4eee0, ruff: true }), lines: [
    { t: 'A cardinal left us nine hundred Greek books. For eighty years the Republic kept them in boxes, and was grateful.' },
    { t: 'Seven Wonders, Captain. Every author has the same list, and no two have the same seven.' },
    { t: 'Everybody asks where Atlantis was. Nobody asks where Leptis was, and Leptis has a door.' },
    { t: 'You have put your hand on it? The actual stone? Which hand? May I see it?', if: found('mausoleum') } ] },
  { id: 'betta', name: 'Betta Zen', role: 'Keeper of the Three Crabs', building: 'granchi', look: L({ dress: 0x8a4a2a, coat: 0x8a4a2a, apron: 0xf4efe2, build: 'broad', hairStyle: 'bun', hatStyle: 'hood', hat: 0xe9dcc0 }), lines: [
    { t: 'There are three crabs. One is on the sign, one is in the pot, and one is my husband.' },
    { t: 'You take the small ones when they change their shells, in spring, when they have nothing on. Everybody is easier to catch then.' },
    { t: 'If your floor is dry, you are not in Venice. If my floor is dry, I have not opened yet.' } ] },
  { id: 'nane', name: 'Nane Barovier', role: 'Glass-maker of Murano', building: 'vetri', look: L({ beard: 'moustache', coat: 0x2f5f7a, apron: 0x6b5038, hatStyle: 'none', build: 'broad' }), lines: [
    { t: 'If I leave Venice without permission, they bring me back. If I go far, they send someone who does not bring me back. It is a kind of compliment.' },
    { t: 'My ancestor found out how to make glass as clear as water. Before him people drank out of green, and hoped.' },
    { t: 'Two glasses, one behind the other? Everybody tries it. Everything is upside down, and then the glass falls out.' } ] },
  { id: 'piero', name: 'Father Piero', role: 'Sacristan of St Mark\'s', building: 'basilica', look: L({ dress: 0x2a2730, coat: 0x2a2730, hatStyle: 'none', hair: 0xcfc8bc, hairStyle: 'short' }), lines: [
    { t: 'St Mark came from Alexandria under a load of pork, so that the customs men would not look. It is all in the mosaic. Even the pork.' },
    { t: 'The four horses are from Constantinople. We borrowed them in 1204.' },
    { t: 'The floor goes up and down like the sea. The saints do not mind. It is the bishops who fall over.' } ] },
  { id: 'tonio', name: 'Tonio Bressan', role: 'Foreman of the Arsenal', building: 'arsenal', look: L({ build: 'broad', beard: 'full', hair: 0x1f1812, coat: 0x6a5a3a, hose: 0x7a2430, apron: 0x7a5a3a }), lines: [
    { t: 'When the King of France came to dinner, we built him a galley between the soup and the fruit. He did not finish the fruit.' },
    { t: 'Two thousand men, one gate, one bell. If you hear the bell and you are not through the gate, your wife hears about it.' },
    { t: 'You English build round ships, and wait for wind. We build long ships, and hire it.' } ] },
  { id: 'bepi', name: 'Bepi', role: 'Eleven years old, has the use of a gondola', building: null, look: L({ build: 'child', coat: 0xc24a34, hose: 0xe9dcc0, hatStyle: 'brim', hat: 0xd8bf83 }), lines: [
    { t: 'I can take you anywhere, sir, as long as it is on this side.' },
    { t: 'All the gondolas have to be black. It is the law. My uncle painted his very, very dark red.' },
    { t: 'On Ascension Day the Doge marries the sea. Every year! And it is always the same sea.' },
    { t: 'He threw it in? A real gold ring? And you saw where?', if: found('sposalizio') } ] },
  { id: 'veronica', name: 'Donna Laura', role: 'Reads poems, for people who can listen', building: 'bocca', look: L({ dress: 0xb58a2c, coat: 0xb58a2c, hair: 0xc98a3a, hairStyle: 'bun', hatStyle: 'none', cloak: 0x5a2430, ruff: true }), lines: [
    { t: 'I have been called learned by eleven gentlemen. Nine of them were surprised, and I threw nothing at them.' },
    { t: 'We bleach our hair on the roof, in a hat with no top. Then we talk about philosophy. It is very hot up there.' },
    { t: 'You have come from the end of the world, and you look at our pigeons. I like you.' } ] },
  ...patronsIn('venice'),
];

// ---- the list of the Seven Wonders
const SEVEN = ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight', 'pyramids', 'babylon'], COUNT = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'], seen = (T) => SEVEN.filter((id) => T.G.isFound(id)).length;
const HINTS = {
  colossus: '"A man of bronze at the harbour of Rhodes. Begin at the Pillars of Hercules, they say, and think of legs."', mausoleum: '"The tomb of a king of Caria. The Knights of Malta know more about it than they like to."', ephesus: '"The house of Artemis. She was born on Delos. One should begin where a lady was born."',
  babylon: '"The garden. I do not think that there ever was one. If there was, the English merchants go nearest to it: from Scanderoon, with the camels."',
  olympia: '"Zeus, in ivory and gold. Nobody knows any more where Olympia is. But at Delphi, they write, all the winners are listed on the doorsteps."', alexlight: '"The Pharos. You have one of your own at home, on a cliff, the Romans left it. And ask the keeper at Genoa."', pyramids: '"They stand behind Memphis. One goes there last, when one has seen what became of the others. Philo does not say so. I say so."',
};
const PRIZES = [
  { at: 2, id: 'two', text: 'She writes the two names in the margin of the Greek, very small, in ink, with the date and yours. "One must not do that", she says. "It is a book of the year 900." Then she blows on it. The Library pays for true copies.', gain: { gold: 140, fame: 8 } },
  { at: 4, id: 'four', text: 'The Librarian comes down himself, in slippers. He asks you four questions, and with each he sits down on something. At the end he is sitting on the floor. He would like to buy your notes, for the Republic, which owns the floor.', gain: { gold: 320, fame: 16 } },
  { at: 6, id: 'six', text: 'Six. She puts down the pen. "Philo never saw one of them", she says. "He says so himself, on the first page. He says that it is a long way, and one gets old, and it is better to read about it." She shuts the book and gives you the key of its chain. "You had better have this. The seventh is a garden in Babylon. I do not think that there ever was one. But I should not mind being wrong."', gain: { gold: 700, fame: 40, gift: 'philokey' } },
];
function wonders(T) {
  const { G, w } = T, n = seen(T), first = !w.list; w.list = 1; const due = PRIZES.find((p) => n >= p.at && !w[p.id]);
  if (due) { w[due.id] = 1; const g = due.gain, out = [`+${g.gold} crowns`, `Fame +${g.fame}`]; G.addGold(g.gold); G.addFame(g.fame); if (g.gift) out.push(G.giveGift(g.gift)); return T.back('marciana', `${COUNT[due.at][0].toUpperCase()}${COUNT[due.at].slice(1)} of the Seven`, due.text, out.filter(Boolean)); }
  const next = SEVEN.filter((id) => !G.isFound(id)), pick = next[w.hint = ((w.hint ?? -1) + 1) % Math.max(1, next.length)];
  T.back('marciana', 'Philo\'s list', `${first ? '"Philo of Byzantium", says Elena Grimani. "He wrote down seven things that one must see. Everybody knows the list, and nobody has been. Bring me one of them, Captain! Bring me two, and I shall write you into the book."\n\nThe list: the Colossus, the Tomb of Mausolus, the Temple of Artemis, the Zeus, the Pyramids of Memphis, the Hanging Gardens. "He forgot the Pharos", she says. "Everybody forgets a lighthouse, until it goes out."\n\n' : ''}${pick ? HINTS[pick] : '"All seven", says Elena Grimani. "Then I was wrong about the garden. Sit down, Captain. Tell me what it smelled of."'}`, [`${COUNT[n][0].toUpperCase()}${COUNT[n].slice(1)} of them in your Rutter`]);
}
// ---- two glasses: one hollow, held to the eye, and one full. Twenty years later it had a name.
function lenses(T) {
  const { G } = T, cost = 12, back = (t, x, r, ok) => T.back('vetri', t, x, r, ok), wrong = (t) => () => { T.pay(cost); G.learn('globe', 1); back('Not that', t, [`-${cost} crowns, for two lenses`, 'Geography: 1 note'], false); }, dis = T.poor(cost);
  T.event({ icon: 'spyglass', title: 'Two glasses', text: '"Here is a full one, thick in the middle. Old men read with it: it makes things larger. Here is a hollow one, thin in the middle. Young men who squint wear it. It makes things smaller, and sharp. Everybody comes and wants two full ones, for twice as large. Then they see their own church standing on its head, and are angry with me."\n\nHe lays them out on the black cloth. "Twelve crowns a pair. Which one in front, sir, and which one at the eye?"', choices: [
    { label: 'A full one in front, and a full one at the eye', icon: 'spyglass', disabled: dis, run: wrong('The church of San Donato is large, near, and upside down. A priest is walking along the sky. "Yes", says Nane.') },
    { label: 'A hollow one in front, and a full one at the eye', icon: 'spyglass', disabled: dis, run: wrong('Murano is now as small as a crumb, and very far away. It is quite peaceful. "That is what my wife would like", says Nane.') },
    { label: 'A full one in front, and a hollow one at the eye', icon: 'spyglass', disabled: dis, run() { T.pay(cost); G.learn('globe', 6); back('The right way up', 'You hold them an arm\'s length apart, and move the near one, and there is a blur, and then there is a woman hanging out a shirt. She is half a mile away. She is the right way up. You can count the buttons.\n\nYou give it to Nane. He looks for a very long time. "She has washed my shirt with the red one", he says. Then he makes a tube for it out of a music book. Neither of you says anything about it to anybody.', [`-${cost} crowns`, 'Geography: 6 notes', G.giveGift('twinglass')].filter(Boolean)); } },
    { label: 'Leave it at that', cancel: true, run: () => T.open('vetri') }] });
}
// ---- the Lion's Mouth: once the glass is yours, somebody has written about it
function lion(T) {
  const { G, w } = T, own = w.slip, back = (t, x, r, ok) => { w.slip = 1; T.back('bocca', t, x, r, ok); }, trick = { skill: 'wits', study: 'folk', dc: 14, past: 'player' };
  if (!G.hasTool('twinglass') || own) return [{ label: 'Ask her to read you something', icon: 'quill', hint: T.s.day - (w.poem ?? -99) < 5 ? 'She has a new one every week' : 'She reads very well', disabled: T.s.day - (w.poem ?? -99) < 5, run() { w.poem = T.s.day; G.practise('italian'); G.addMorale(6); T.back('bocca', 'A poem', 'It is about a gentleman who says that women have no courage. The lady in the poem agrees with him. Then she chooses the weapons.\n\nYou did not understand every word. You are very glad that you are not the gentleman.', ['Morale +6', 'Your Italian is a little better']); } }];
  return [
    { label: 'There is a paper sticking out of its mouth', icon: 'letter', hint: 'It has not quite gone down', run: () => T.event({ icon: 'letter', pic: 'venice-bocca', title: 'A slip of paper', text: '"To the Most Excellent Council of Ten. Nane Barovier of Murano has sold a secret of glass to an Englishman, for a tube. Signed, a friend."\n\nFor that they send somebody after you, and he does not bring you back. It hangs there by one corner. Donna Laura has stopped turning her pages.', choices: [
      { label: 'Take it, and eat it', icon: 'fire', lean: 'kind', hint: 'It is a crime to touch it', run() { G.lean('kind'); G.addMorale(10); const f = G.addFortune(1); back('Good paper', 'It is good paper, from Fabriano. It tastes of ink and of somebody\'s brother-in-law. Donna Laura turns a page. "I have seen nothing", she says. "But I shall rhyme it."', ['Morale +10', ...(f ? ['Fortune +1'] : [])]); } },
      { label: 'Put a better one in instead', icon: 'quill', lean: 'shrewd', check: G.odds(trick), run: () => G.attempt({ title: 'To the Council of Ten', icon: 'quill', check: trick, settle: (r) => { w.slip = 1; G.lean('shrewd'); if (r.ok) { G.addGold(90); G.addFame(6); } else G.addGold(-Math.min(60, T.s.player.gold)); return { text: r.ok ? 'You write that the pigeons of the Piazza pay no tax. A week later there is a Commission for Pigeons, with a seal, a clerk and a budget. Nobody in the Palace has time for glass any more. You are paid as an informer: 90 crowns. Fame +6' : 'You make a mistake with a verb, and it becomes a denunciation of yourself. It takes two days and 60 crowns before they believe that nobody would be so stupid on purpose. In the meantime someone has mopped the floor, and the first paper has gone out with the water.', then: () => T.open('bocca') }; } }) },
      { label: 'Push it in. The law is the law', icon: 'lock', lean: 'hard', hint: 'The Republic is grateful to its friends', run() { G.lean('hard'); G.addGold(200); G.addMorale(-10); w.told = 1; back('A small sound', 'It makes a small sound, like a swallow. Two days later there is a bag of money at the Three Crabs, without a name. The glass shop has its shutters down. They are up again on Friday. "I was asked many things", says Nane. He does not look at you. "I said it was a toy." The tube is still yours.', ['+200 crowns', 'Morale -10'], false); } }] }) }];
}

export const VENICE = {
  id: 'venice', name: 'Venice', theme: 'venice', speech: 'italian', houses: HOUSES, folk: PEOPLE,
  call: { title: 'Round Finisterre', hook: 'Sir Edward Osborne of the Turkey Company sells currants, and has a cold. "Currants come from the Middle Sea", he says. "So do lemons, wars and Homer. My ships go round Finisterre in nine days. You might look at it for me, and tell me if it is as warm as they say."', way: 'south from the Isles of Scilly and round Finisterre, then as far as the sea goes to the north', needs: { found: ['scilly'] }, pay: 160 },
  say: {
    first: 'First there is nothing, and then there is a line on the water, and then the line has towers on it. No walls. No gate. No land, so far as you can see. "Where is the ground?" asks the cabin boy, and the pilot thinks about it. "There is some in the churches", he says.',
    again: ['The line, the towers, and then the smell. You are almost sure that it has sunk a little.', 'Four black boats come out to meet you, and each of them has a cousin with a hotel.'],
    towed: 'Two barges of the Health Office tow you in. The men in them have cloths over their mouths and stand up very straight, as far away from you as one can in a barge.',
    sanita: 'All letters are held in the smoke before they are handed over, and so are some of the visitors. On the wall is a list of all the harbours in the world, with a small black cross behind some of them. London has one, but it is a polite one.',
    rialto: 'They have taken down the wooden bridge, and are driving piles for the stone one: six thousand on each side. The bankers sit at their little tables under the arcade, and stop writing at each blow, all together, and go on.',
    marciana: 'Green lamps, Greek books, and a ceiling with so many philosophers on it that one reads with one\'s head drawn in. Each book has a chain. "It is not that we do not trust people", says Elena Grimani. "It is that we have met them."',
    granchi: 'There is a line on the wall, with a year beside it, and another line, higher up, with another year. The benches stand on bricks. It is very cheerful.',
    vetri: 'Goblets like frozen breath, a glass ship with glass ropes, and a glass crab that somebody has already tried to eat. Nane Barovier is holding a lump of light on the end of a pipe. "Do not speak", he says out of the corner of his mouth. "I am breathing."',
    basilica: 'Everything that is not gold is stolen, and most of the gold is too. Five domes, one behind the other, float in their own dusk. The floor has waves in it.',
    bocca: 'A lion\'s head of stone, as large as life, is let into the wall, with a slit for a mouth. Under it stands: SECRET DENUNCIATIONS AGAINST ANYONE WHO HIDES HIS INCOME. Next to it, on a cushion, sits Donna Laura with a book. "I like to see who comes", she says.',
    arsenal: 'Behind the gate with the lions there are a hundred galleys in a hundred sheds, and each is lacking exactly the same thing. "That is so that nobody can steal one", says Tonio. "And tomorrow they all get it."',
  },
  fee: 'The Republic asks {n} crowns for the anchor, the anchor chain, and the view.',
  market: { flag: 'venice', sells: { glass: 0.6, silk: 0.35, books: 0.5, isugar: 0.4, salt: 0.6, currants: 0.4, linen: 0.3 }, guests: ['coral', 'lace'], wants: ['pepper', 'cotton', 'tin', 'wax', 'stockfish', 'coffee'], greet: 'Everybody here knows the price. Look at my face. No, not there.' },
  tells: ['lanterna', 'scylla', 'baiae', 'valletta', 'delphi', 'leptis', 'santorini', 'carthage'],
  idle: ['"The new bridge will fall down", says one. "They all say so", says another. "They said it about the old one, and they were right."', '"Somebody is making a map of the moon, on Murano", says a man. "He says that he saw it with two glasses." They laugh for quite a long time.', '"She has written four hundred poems", says a man bitterly, "and I am in none of them."'],
  choices: {
    marciana: (T) => { const n = seen(T), w = T.w; return [{ label: 'Lay your Rutter beside the list of the Seven', icon: 'urn', hint: w.list ? `You have ${COUNT[n]} of the Seven Wonders` : 'She has a list of the Wonders of the World, in Greek', run: () => wonders(T) }]; },
    vetri: (T) => (T.G.hasTool('twinglass') ? [{ label: 'Ask after the two glasses', icon: 'spyglass', hint: 'He has not told anybody', run: () => T.back('vetri', 'He has not told anybody', '"My wife knows. My brother knows. The priest knows, but he thought that it was a sin, and so he has to keep it to himself. Nobody else. Well, there was a gentleman from Padua, a professor. He was very interested in the lamp."') }] : [
      { label: 'Two glasses, one behind the other', icon: 'spyglass', hint: 'He says that everybody has tried it', run: () => lenses(T) }]),
    bocca: (T) => lion(T),
  },
  arrive(T, { first, text, card, done }) {
    const { G, s, w } = T, east = T.s.life.ill || (first ? 1 : 0); if (!east) return false; const talk = { skill: 'tongue', speech: 'italian', dc: 12, past: 'merchant' };
    const days = (n) => { for (let i = 0; i < n && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } w.left = s.day; }, free = (t) => T.event({ pic: 'venice', place: true, title: 'Venice', text: t, choices: [done] });
    card({ text: `${text}\n\nA boat comes alongside, with a clerk in it, and a very long pair of tongs. "Has anybody on this ship coughed?" he asks. Everybody at once feels a slight tickle.`, choices: [
      { label: 'Three days on the island, as he asks', icon: 'health', lean: 'careful', hint: 'Costs three days, and does everybody good', run() { G.lean('careful'); days(3); G.addMorale(6); free('It is a pretty island with cypresses. You get soup, clean straw and a doctor in a beak. On the third day the clerk strikes through something on his list. "You are healthy", he says. He sounds as if it had been your own idea.'); } },
      { label: 'Explain that it is only the English climate', icon: 'speech', check: G.odds(talk), hint: 'If he does not believe you, it is five days', run: () => G.attempt({ title: 'Has anybody coughed?', icon: 'health', check: talk, settle: (r) => { if (!r.ok) days(5); return { text: r.ok ? 'You describe to him an English June. When you come to the part with the fog, he takes off his glove and shakes your hand. "You are not ill", he says. "You are only wet."' : 'He nods with sympathy at everything that you say, and writes FIVE. The island has a good view of Venice. By the fifth day you could draw it.', then: () => free('You may go ashore.') }; } }) },
      { label: 'Fifteen crowns, for smoke', icon: 'coin', lean: 'shrewd', disabled: T.poor(15), hint: 'The ship\'s papers must be smoked. It can be done quickly', run() { T.pay(15); G.lean('shrewd'); free('Your papers are held in the smoke, with the tongs. Then your purse is held in the smoke. The papers come back.'); } }] }); return true;
  },
  goal: (T) => (!T.w.list ? { text: 'In the Library of St Mark there is a list of the Seven Wonders of the World', building: 'marciana' } : !T.G.hasTool('twinglass') ? { text: 'A glass-maker says that two glasses, one behind the other, are good for nothing', building: 'vetri' } : null),
};
