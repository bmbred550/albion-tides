/**
 * Seville in 1589: the one harbour from which all of Spain sails to the New World, eighty kilometres up a river. The streets are in js/city/seville.js.
 * The House of Trade with its secret master map, the Giralda, whose ramps were made for a man on a horse, the garden of Doctor Monardes (who died
 * in 1588) with the plants from America, the Tower of Gold and Miguel de Cervantes, who collected wheat and oil here for the fleet from 1587 and
 * wrote his great book much later, are real. All the talks with him are invented, and so are the other people. See docs/GAME_DESIGN.md.
 */
const HOUSES = {
  arenal: { name: 'The Arenal', prompt: 'Speak on the Arenal', icon: 'harbour', who: 'curro', kind: 'quay', stock: [[8, 'Enough for Lisbon, or Algiers'], [20, 'Enough for a long look about you']], food: 'Biscuit, chickpeas, ham, vinegar, and a jar of olives as tall as the cook. He puts his arm round it.', mend: 'The caulkers sing as they work, one verse for each seam. Your ship has nineteen seams. By the evening you know what became of the miller\'s daughter.', hire: 'A dancer, a Basque, a student who owes money, and a man whom everybody calls the Quiet One. He has not stopped talking since.', hands: 'They wanted to go to Peru. You will do' },
  exchange: { name: 'The Steps of the Merchants', prompt: 'Speak on the steps', icon: 'merchants', who: 'leonor', kind: 'market' },
  inn: { theme: 'patio', name: 'The Inn of the Moor\'s Daughter', prompt: 'Enter the inn', icon: 'tavern', who: 'maritornes', kind: 'inn', sleep: 'Three nights round a courtyard', nights: ['It is too hot to sleep before three. So nobody does. The whole street carries its chairs out, and somebody\'s grandmother dances.', 'The orange trees are in flower. It comes in at the window, and sits down on your chest like a cat.', 'At two in the morning a man downstairs reads aloud from a book about knights. At every blow the landlady says "Good!", and somebody upstairs knocks on the floor.'], listen: 'In the shade' },
  casa: { theme: 'court', name: 'The House of Trade', prompt: 'Enter the House of Trade', icon: 'globe', who: 'pilot' },
  garden: { theme: 'patio', name: 'The Doctor\'s Garden', prompt: 'Enter the garden', icon: 'leaf', who: 'justa' },
  giralda: { theme: 'nave', name: 'The Giralda', prompt: 'Enter the cathedral', icon: 'church', who: 'anton', kind: 'church', listen: { label: 'Listen to the bells from below', hint: 'Twenty-four of them, and no two agree', title: 'Twenty-four', text: 'Each has a name, and Antón introduces them as they come in: Santa María, San Miguel, the Fat One. Somewhere up in the middle of it a very small bell is ringing quite by itself, half a beat late. "That is Santa Catalina", he says. "She means well."' } },
};

const L = (o) => ({ build: 'slim', skin: 0xdcae84, hair: 0x241812, hairStyle: 'short', beard: 'none', coat: 0x4a3a30, trim: 0xe8dcc0, hose: 0x33291f, dress: null, apron: null, cloak: null, hat: 0x2b2420, hatStyle: 'flat', ruff: false, ...o });
const PEOPLE = [
  { id: 'curro', name: 'Curro', role: 'River pilot, and proud of every bend', building: 'arenal', look: L({ beard: 'moustache', coat: 0x7a3b2c, build: 'broad' }), lines: [
    { t: 'Eighty kilometres of river, Captain, and a sandbar at the bottom. The sea is for people who cannot steer.' },
    { t: 'English? We are at war with the English. You are Irish. Look, it says so here. I have just written it.' },
    { t: 'When the silver fleet comes in, they ring all the bells, and everybody pays his debts. It takes about an hour. Then we borrow it all again.' } ] },
  { id: 'leonor', name: 'Leonor', role: 'Deals in what comes off the fleet', building: 'exchange', look: L({ dress: 0x8a2f2a, coat: 0x8a2f2a, hairStyle: 'bun', hatStyle: 'none' }), lines: [
    { t: 'We trade on the steps of the cathedral. When it rains we trade in the cathedral, on horseback. The archbishop has put chains up. We tie the horses to them.' },
    { t: 'All the silver in the world comes through this town. Look at my shoes, and tell me where it goes.' } ] },
  { id: 'maritornes', name: 'Maritornes', role: 'Runs the inn, reads the ends of books first', building: 'inn', look: L({ dress: 0xc9942f, coat: 0xc9942f, apron: 0xf4efe2, build: 'broad', hairStyle: 'bun' }), lines: [
    { t: 'The gentleman in the corner collects wheat for the King. Nobody likes that. He has been thrown out of the church in Écija for it. He asked them how one spells "excommunicate".' },
    { t: 'He came to pay, and had no money, and told me a story. Now I owe HIM something.' } ] },
  { id: 'miguel', name: 'Miguel', role: 'Collects wheat and oil, unwillingly', building: 'inn', look: L({ beard: 'short', hair: 0x8a5a34, coat: 0x26242a, ruff: true, hatStyle: 'none' }), lines: [
    { t: 'The left hand? Lepanto. It was for the greater glory of the right one.' },
    { t: 'Five years I was a prisoner in Algiers. I tried to get out four times. There is no better school for a person who tells stories: one has to believe in the end of it.' },
    { t: 'I applied for a post in America. They wrote back: "Let him look for something nearer home." So I am looking.' },
    { t: 'He has a name now, your knight. I shall not tell you. It has a sort of clatter in it.', if: (s) => !!s.towns?.seville?.hero } ] },
  { id: 'pilot', name: 'Doña Mencía', role: 'Keeps the key to the map of the world', building: 'casa', look: L({ dress: 0x23405a, coat: 0x23405a, ruff: true, hairStyle: 'bun' }), lines: [
    { t: 'There is one map, and it is the true one. Every pilot who comes home has to tell us what is wrong with it. So it is never true for longer than a week.' },
    { t: 'The map is secret. It hangs in the second room on the right. Everybody has asked.' } ] },
  { id: 'justa', name: 'Justa', role: 'Waters what the Doctor left behind', building: 'garden', look: L({ dress: 0x4a6a3a, coat: 0x4a6a3a, apron: 0xd8cdb4, hatStyle: 'hood', hat: 0xe8dcc0 }), lines: [
    { t: 'The Doctor wrote three books about America, and never went there. Every ship brought him a handful of seeds. He said: "Why should I travel? It is all coming up."' },
    { t: 'He died last year. The sunflowers did not turn round for a whole day. Well, it was cloudy.' } ] },
  { id: 'anton', name: 'Antón', role: 'Blind, rings the bells', building: 'giralda', look: L({ beard: 'full', hair: 0xc8c0b8, coat: 0x5a5048 }), lines: [
    { t: 'You came by the river. You smell of it. And you have an English wool coat on, and it is too warm. Take it off, I shall not tell anybody.' },
    { t: 'The Moors built it to call to prayer from, and we have hung bells in it. The tower does not mind. It likes to be high up.' } ] },
];

// ---- the man at the corner table: all three answers lead to the same book, by different doors
const FOES = [
  ['A dragon', 'One knows where one is with a dragon', 'A dragon', '"Everybody has a dragon", says Miguel. "Then he wins, and marries, and is fat by the second volume." He writes it down all the same, and looks at it, and turns the sheet upside down. "Unless it is not one", he says slowly. "Unless he only SEES a dragon. And it is ... what is large, and stands about, and waves its arms?" You both look out over the sill. On the hill at Alcalá the mill is turning.', 'careful'],
  ['The King\'s tax collector', 'Everybody would read it', 'The commissary', 'Miguel laughs so much that he has to hold on to the table with his good hand. "He rides into a village, and says that he has come to help. And they throw stones at him, for they have heard that before. And he takes the stones for ..." He stops laughing. "He really does want to help", he says. "That is the terrible thing about him. And that is why one would go with him." Outside on the hill the arms of the mill go round and round.', 'bold'],
  ['Nobody. Let him lose, and get up again', 'It is what you know most about', 'He gets up again', 'Miguel does not say anything for a while. He looks at his left hand. "All of them win", he says. "In all those books. I have never met anyone who won. I have met a few who got up again, and one of them made a joke as he did it." He dips his pen. "He will need somebody beside him who says: Sir, those are windmills." He looks at you. "Somebody a little stout. And hungry."', 'kind'],
];
function hero(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('inn', t, x, r);
  if (w.hero != null) return [{ label: 'Sit down with Miguel', icon: 'quill', run: () => say('How far has he got?', ['He has got the dragon as far as the mill. "It is the mill that I am sorry for", he says.', 'They have thrown stones at him in Écija again. "I was taking notes", says Miguel. "One of them had a very good arm."', '"He has fallen off his horse four times", says Miguel. "I have to stop him, or there will be nothing left for the second volume."'][w.hero] + ' It will take him another sixteen years. He says that it is nearly finished.') }];
  return [{ label: 'Sit down with the man in the corner', icon: 'quill', hint: 'He is writing on the back of receipts for wheat', run: () => G.panel({ type: 'event', icon: 'quill', theme: 'patio', title: 'A hero is wanted', text: '"I have a gentleman", says Miguel. "He is about fifty, he is thin, and he has read too much. He has a horse like a clothes rack. One morning he gets up, and puts on his great-grandfather\'s armour, for the world needs somebody. That much I have. And now he is on the road, and it is hot, and nothing happens." He turns to you. "You are out in the world, Captain. What is he to fight?"', choices: [...FOES.map(([label, hint, title, text, lean], i) => ({ label, hint, lean, icon: ['fire', 'coin', 'fame'][i], quiet: true, run() { w.hero = i; G.lean(lean); G.learn('folk', 5); G.addMorale(10); const gift = G.giveGift('crossbook'); say(title, `${text}\n\nHe tears off a receipt that has nothing on it but his signature: Miguel de Cervantes Saavedra. "For my debts", he says. "If you are ever short of a word, there is room on it."`, ['Tales and customs: 5 notes', 'Morale +10', gift].filter(Boolean)); } })), { label: 'You will think about it', cancel: true, quiet: true, run: () => T.open('inn') }] }) }];
}
// ---- the garden of Doctor Monardes
const TASTES = [
  ['tomato', 'The red apple', 'It is in the nightshade family. That is not a nice family', 'It bursts, and runs down your chin and into your ruff. It is sweet, and sour, and something else, and it is still warm from the wall. "Everybody says that it is poison", says Justa. "The Doctor ate one every day for thirty years. Then he died, and they all said: You see?"'],
  ['potato', 'The lump out of the earth', 'She has only washed it a little', 'You bite into it. It tastes of cellar. You chew for a long time, out of politeness. "One ought to boil it", says Justa, after she has watched you to the end. "The hospital down the road does. With salt." She boils it. With salt. You are silent for quite a different reason.'],
  ['chocolate', 'The brown foam in the cup', 'The ladies drink it in church. The archbishop is against it', 'It is bitter, and there is pepper in it, and something like a wood after rain. After that you talk for two hours, very fast, about rigging. Justa takes the cup away from you. "The Doctor put down: good for the melancholy", she says. "And underneath: not in the evening."'],
];
function garden(T) {
  const { G, w } = T, n = w.taste || 0, had = (i) => (n >> i) & 1, all = n === 7, say = (t, x, r) => T.back('garden', t, x, r);
  return [...TASTES.map(([, label, hint, text], i) => ({ label: `${had(i) ? 'Again: ' : 'Taste: '}${label.toLowerCase()}`, hint: had(i) ? 'You know what is coming now' : hint, icon: ['leaf', 'sack', 'cup'][i], run() {
    if (had(i)) return say(label, ['You bend forward this time. It gets the shoes.', 'With salt.', 'You talk about rigging. Justa has fetched her knitting.'][i]);
    w.taste = n | (1 << i); const last = w.taste === 7; G.learn('nature', last ? 5 : 2); G.addMorale(5); const f = last && G.addFortune(1); if (last) G.addFame(9);
    say(label, `${text}${last ? '\n\nJusta takes the Doctor\'s book down from the shelf. On the last page there is a list, "Persons who have tasted all three, and lived". There are eleven names on it. She gives you the pen.' : ''}`, [`Natural history: ${last ? 5 : 2} notes`, 'Morale +5', last ? 'Fame +9' : null, f ? 'Fortune +1' : null].filter(Boolean)); } })),
  all && { label: 'Look at the tall yellow flower', icon: 'sun', run: () => say('It looks back', 'It is as tall as the mate, and has a face like a plate. In the morning it looks at the cathedral, and in the evening at Triana. You stand in front of it. You have the feeling that you are in its light.') }].filter(Boolean);
}
// ---- the ramp of the Giralda
function tower(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('giralda', t, x, r), up = w.up != null && s.day - w.up < 1;
  return [{ label: 'Climb the Giralda', icon: 'wind', hint: up ? 'Your knees would rather wait until tomorrow' : 'Thirty-five ramps, and no steps. It was built for a man on a horse', disabled: up, run() {
    const first = w.up == null; w.up = s.day; s.day += 0.06; G.calm(2); G.addMorale(first ? 10 : 5); if (first) { G.learn('globe', 5); G.addFame(4); }
    say(first ? 'Thirty-five ramps' : 'Up again', first ? 'No steps at all. The man who had to call from the top was old, and the Sultan let him ride. You count the corners. At the ninth you begin to understand about the horse. At the twentieth you are overtaken by a donkey, by itself, with the bell-ringer\'s lunch.\n\nThen there is wind. The whole town lies below you, white and yellow, with a green square in each house, and the river winds away through the plain like a dropped ribbon. At its end there is a thin bright line. From there one goes to Mexico. The donkey is looking at it too.' : 'The donkey goes in front now. It has got used to you. The bright line at the end of the river is still there.', first ? ['Geography: 5 notes', 'Morale +10', 'Fame +4', 'You are no longer uneasy'] : ['Morale +5', 'You are no longer uneasy']); } }];
}
// ---- the secret map
function casa(T) {
  const { G, s, w } = T, say = (t, x, r) => T.back('casa', t, x, r), ck = { skill: 'tongue', speech: 'spanish', study: 'globe', dc: 13, past: 'scholar', lean: 'curious' }, wait = (w.askday ?? -9) + 2 > s.day;
  return [w.map ? { label: 'Ask what is wrong with the map this week', icon: 'globe', run: () => say('Corrections', '"California is an island again", says Doña Mencía. "It was joined on in March. We leave the glue open."') } : { label: 'Report a mistake in the secret map', icon: 'globe', check: wait ? null : G.odds(ck), hint: wait ? 'In a day or two. They are still discussing your last one' : 'Whoever knows a mistake in it has to be shown it. That is the rule', disabled: wait, run: () => G.attempt({ title: 'The second room on the right', icon: 'globe', check: ck, settle: (r) => {
    w.askday = s.day; if (!r.ok) { G.learn('globe', 2); return { text: 'You say that Cornwall is too short. Doña Mencía writes it down in a large book. "Cornwall", she says. "Is that important?" You try to explain it. A second clerk comes, and then a third. In the end they show you out with great respect, by the door on the left. Geography: 2 notes', then: () => T.open('casa') }; }
    w.map = 1; G.learn('globe', 7); G.addFame(9); return { text: 'You say that there is a rock off Ushant that has moved. Nobody can bear that. They all run into the second room on the right, and you run along with them.\n\nIt covers the whole wall. It begins on the left with Peru, and stops on the right with Peru, and in between everything is blue and gold. In the north, where England ought to be, there is a very small drawing of a wet dog. "That is not official", says Doña Mencía. Then she looks to see whether anybody is watching, and gives you the pen for the rock. Geography: 7 notes. Fame +9', then: () => T.open('casa') }; } }) }];
}

export const SEVILLE = {
  id: 'seville', name: 'Seville', theme: 'seville', speech: 'spanish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'You have been on the river for two days, between bulls and rice. Then a tower comes up over the reeds, and does not get any nearer for a whole afternoon. It is so hot that the shadows stay indoors. On the sand in front of the wall lie all the ships that go to the New World, side by side, and everybody in the world is running about between them and shouting for somebody called Pepe.',
    again: ['"The Irishman!" shouts Curro. It takes you a moment.', 'The oranges have fallen in the streets again. Nobody eats them. "Those are for the English", they say, "for marmalade", and then they look at you, and are embarrassed.'],
    towed: 'Two mules on the bank tow you up the river. It takes three days, and one of them has a name for biting. You arrive in Seville behind a mule.',
    arenal: 'There is no quay, only sand, and half of Spain is standing on it. Barrels, bells, a cage with a llama in it, a bishop\'s bed. The round tower at the end of the wall has a coat of tiles that shines like gold. The gold was in it once, too.',
    exchange: 'The merchants stand on the steps of the cathedral, for there it is cool. They buy a whole fleet that has not yet arrived from people who have not yet paid for it. "What have you got?" asks Leonor. "I mean, really. Something that one can touch."',
    inn: 'You go in through a dark passage, and then there is a courtyard with a fountain and a lemon tree, and all the heat has stayed outside. In the corner sits a man with a red-brown beard, a stiff left hand and a heap of paper. He looks up at everybody who comes in, as if one of them might be it.',
    casa: 'Here they examine pilots, stamp maps, and count the silver. A ship of paper hangs from the ceiling. "Name, ship, and what you have discovered", says a clerk, without looking up. "If you have discovered nothing, it is the window on the right."',
    garden: 'Behind a green door in the Calle de las Sierpes there is a jungle of a decent size. Pumpkins climb up a saint. Something with a face like the sun looks over the wall. Everything has a label on it in the Doctor\'s hand, and on some of them it only says: "?"',
    giralda: 'When they built it, they said: "Let us make a church so large that people will think we were mad." You go in, and think so. At one corner stands the tower, rose and slim, and older than all the rest. It once called people to another prayer.',
  },
  market: { flag: 'spain', sells: { sherry: 0.7, oil: 0.7, wine: 0.5 }, guests: ['sugar', 'silk', 'cotton'], wants: ['broadcloth', 'pewter', 'stockfish', 'tin', 'linen'], greet: 'Silver we have. What we have not got is shirts.' },
  tells: ['cadiz', 'sagres', 'benagil', 'altamira', 'lynx', 'coruna'],
  idle: ['"Whoever has not seen Seville has not seen a wonder", they say here. "And whoever has seen it", says the barber, "has not seen his purse again."', '"My son is in Mexico", says a water seller. "My other son is in Peru. My daughter married a man from Triana, across the river, and we never see her."', '"The Armada?" says an old soldier. "They sent an army to sea, and put a gardener in charge. He told them so himself. He grew very good oranges."'],
  choices: { inn: hero, garden, giralda: tower, casa },
  goal: (T) => (T.w.hero == null ? { text: 'A man at the inn needs a hero', building: 'inn' } : (T.w.taste || 0) !== 7 ? { text: 'Three things to taste in the Doctor\'s garden', building: 'garden' } : T.w.up == null ? { text: 'The Giralda has no steps', building: 'giralda' } : null),
};
