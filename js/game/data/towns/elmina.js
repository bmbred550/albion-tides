/**
 * Elmina on the Gold Coast in 1588: the oldest European house south of the Sahara, and the town beside it, which is much older. The streets are in js/city/elmina.js.
 * Real: the castle of Saint George, shipped out ready cut from Portugal in 1482; Kwamena Ansa, who told the Portuguese that friends who meet seldom stay better friends; the
 * town of Edina, which governed itself; the canoes in the surf; gold dust as money, and the brass weights to weigh it, each with a proverb. Also real: people were kept in the
 * castle's cellars, brought from Benin and sold here, later far more of them, to America. It is told as it was, and the captain has no part in it. The people are invented.
 */
const HOUSES = {
  praia: { name: 'The Canoe Beach', prompt: 'Speak to the head of the canoes', icon: 'harbour', who: 'kwesi', kind: 'quay', stock: [[10, 'Enough for Benin'], [24, 'Enough for the Line and beyond']], food: 'Smoked fish, maize dumplings wrapped in leaves, yams as long as an arm, palm oil. It all comes out through the surf by canoe, and it is dry when it arrives. You are not.', mend: 'The carpenters of the castle want a paper for it from Lisbon. The carpenters of the town want three knives. By evening you are sound again.', hire: 'They swim before they walk. They come aboard laughing, and look at your boat, and laugh again.', hands: 'They want to see how badly the others row' },
  adwa: { name: 'The Gold Market', prompt: 'Look at the scales', icon: 'merchants', who: 'efua', kind: 'market' },
  palmwine: { theme: 'shore', name: 'The Palm Wine Tree', prompt: 'Sit down under the tree', icon: 'tavern', who: 'abeiku', kind: 'inn', sleep: 'Three nights by the lagoon', nights: ['The surf goes on all night, like somebody moving furniture. After an hour you begin to wait for the next cupboard.', 'Drums, far off, from the town. They are talking, says Abeiku. You ask what about. "About you", he says. "It is nothing bad."', 'In the castle a lamp is burning behind a very small window, low down, by the water. Abeiku sees you look at it. "Do not ask me", he says, "if you want to sleep." You do not sleep.'], listen: 'Where the calabash goes round' },
  castelo: { theme: 'court', name: 'The Castle of Saint George', prompt: 'Knock at the castle gate', icon: 'castle', who: 'tavares' },
  weights: { theme: 'yard', name: 'The House of the Weights', prompt: 'Look over the caster\'s shoulder', icon: 'gem', who: 'nanaama' },
};
const L = (o) => ({ build: 'slim', skin: 0x4a2c1e, hair: 0x120d0b, hairStyle: 'short', beard: 'none', coat: 0xd9a23c, trim: 0x2f5f3f, hose: 0x4a2c1e, dress: null, apron: null, cloak: null, hat: 0xc9a86a, hatStyle: 'none', ruff: false, tunic: true, ...o });
const PEOPLE = [
  { id: 'kwesi', name: 'Kwesi', role: 'Head of the canoes', building: 'praia', look: L({ coat: 0x2f5f8a, build: 'broad' }), lines: [
    { t: 'There are seven waves, and the seventh is the large one. Everybody knows that. What nobody tells you is where to begin to count.' },
    { t: 'The Portuguese have a castle. It has forty cannon, and no water. Every morning we sell them a drink.' },
    { t: 'My boat has no nail in it. Yours has thousands. Are you not afraid that one of them might change its mind?' } ] },
  { id: 'efua', name: 'Efua', role: 'Weighs gold, and people', building: 'adwa', look: L({ dress: 0xc9762c, coat: 0xc9762c, hatStyle: 'hood', hat: 0x6a2430 }), lines: [
    { t: 'You have your weights, and I have mine, and they do not agree. So we take both, and each of us is a little angry. That is a fair price.' },
    { t: 'One washes it out of the sand after the rain. All day long, for as much as sits on a fingernail. Then a man comes, and makes a king\'s head out of it.' },
    { t: 'The brass basins? They used to like them for cooking. Now my sister melts them down, and makes birds. Everybody is happier.' } ] },
  { id: 'abeiku', name: 'Abeiku', role: 'Climbs palms, pours wine', building: 'palmwine', look: L({ coat: 0x4f7a42, beard: 'short' }), lines: [
    { t: 'In the morning it is sweet, at noon it is wine, and in the evening it is an opinion.' },
    { t: 'When they came to build the thing, our chief said to them: friends who see each other now and then stay friends. If one moves in, one quarrels about the water. They said how wise that was, and moved in.' },
    { t: 'First a drop on the ground, for those who are not here any more. There are more of them every year.' } ] },
  { id: 'tavares', name: 'Captain Tavares', role: 'Governor, with a fever', building: 'castelo', look: L({ skin: 0xd9b090, hair: 0x4a3a2c, beard: 'full', coat: 0x2b2622, trim: 0xe8c76a, hose: 0x2b2622, ruff: true, hatStyle: 'flat', hat: 0x2b2622, tunic: false }), lines: [
    { t: 'Every stone was cut in Portugal, and numbered. They forgot to send the drawing. The kitchen has a very fine church window.' },
    { t: 'You will not see the cellars. I have not seen them either. I have signed for them. One gets a fever here, Captain, and it is not only from the air.' },
    { t: 'Nobody may trade here but the King. I have to say that. It is a large beach, however, and I am in bed by eight.' } ] },
  { id: 'nanaama', name: 'Nana Ama', role: 'Casts proverbs in brass', building: 'weights', look: L({ dress: 0x6a2430, coat: 0x6a2430, hair: 0xb9b2a6, hatStyle: 'none', hairStyle: 'bun', build: 'broad' }), lines: [
    { t: 'You put the gold on one side, and on the other side a proverb. In that way nobody can cheat without being told something.' },
    { t: 'Wax, clay, fire. The wax runs away, and leaves its place to the brass. It is the politest thing I know.' } ] },
  { id: 'kobina', name: 'Kobina', role: 'Eight. Rides on waves', building: null, look: L({ build: 'child', coat: 0xb5402f }), lines: [
    { t: 'You lie down on the board, and then you wait, and then you FLY.' },
    { t: 'My grandmother says that you people cannot swim. Not at all? Not even a little? And you live on a ship?' } ] },
];
/** Four weights: what does each of them say? The right answer is the Akan proverb that goes with the figure. */
const WEIGHTS = [
  ['A bird that looks over its own shoulder', ['It is afraid of the cat', 'It has lost an egg, and is looking for the thief'], 'One may go back and fetch what one has forgotten', '"Sankofa", says Nana Ama. "It is no shame. It is only a longer way."'],
  ['Two crocodiles with one stomach', ['The bigger one eats more', 'Never swim here'], 'They fight over the food, and it all goes to the same place', '"Do you have brothers?" she asks. You have brothers. "Then I need not say any more."'],
  ['A porcupine', ['Do not sit down without looking', 'It is ugly, but it tastes good'], 'Kill a thousand, and a thousand more will come', '"That one we show to the captain up there", says Nana Ama, "when he is in a loud mood. He believes that it is a hedgehog."'],
  ['A hand that holds an egg', ['Breakfast', 'The hen is rich, and does not know it'], 'Power is like that: too tight, and it breaks. Too loose, and it falls', 'She lays it in your palm, and closes your fingers over it, and opens them again. "You have a ship", she says. "So I need not explain it to you."'],
];
function cast(T) {
  const { G, s, w } = T, n = w.weights || 0, c = WEIGHTS[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  if (!c) return [{ label: 'Work the bellows for her', icon: 'flame', hint: 'It is hot, and she talks', run() { G.addMorale(4); T.back('weights', 'Wax, clay, fire', 'You pump, and she pours, and says nothing until the brass has stopped being angry. Then she breaks the clay. It is a small ship. "I have never made one of those", she says. "It does not mean anything yet. You will have to see to that."', ['Morale +4']); } }];
  return [{ label: n ? 'Look at the next weight' : 'Ask what the figures mean', icon: 'gem', hint: wait ? 'Tomorrow. "One proverb a day. They are heavy"' : `She lays one on the scales, and looks at you. You have ${n} of ${WEIGHTS.length}`, disabled: wait, run: () => T.event({ icon: 'gem', theme: 'yard', title: c[0], text: `It is as large as a thimble, and made of brass. "So", says Nana Ama. "What does it say?"`, choices: [[c[1][0], 0], [c[2], 1], [c[1][1], 0]].map(([label, ok]) => ({ label, run() {
    w.sat = s.day; if (!ok) { G.addMorale(2); return T.back('weights', c[0], '"No", she says, "but it is a good one. I shall keep it." Everybody in the yard is laughing, and she most of all. "Tomorrow", she says, and puts it back on the shelf.', ['Morale +2']); }
    w.weights = n + 1; G.learn('folk', 3); const out = ['Peoples and customs: 3 notes']; if (n + 1 === WEIGHTS.length) { G.addFame(8); out.push('Fame +8', G.giveGift('goldweight')); } T.back('weights', c[0], c[3], out.filter(Boolean)); } })) }) }];
}
function castle(T) {
  const { G, s, w } = T, ck = { skill: 'tongue', study: 'folk', dc: 13, past: 'merchant', lean: 'kind' };
  return [{ label: 'Ask for a pass for the coast', icon: 'letter', check: w.pass ? null : G.odds(ck), hint: w.pass ? 'You have one, with a very large seal' : 'It would make the guard boats more polite', disabled: !!w.pass, run: () => G.attempt({ title: 'A pass with a seal', icon: 'letter', check: ck, settle: (r) => { if (!r.ok) return { text: '"English?" he asks. "Flemish", says the pilot. "Dutch", you say, at the same moment. The Captain shuts his eyes. "Come back when you have agreed", he says.', then: () => T.open('castelo') }; w.pass = 1; G.addFame(8); G.addMorale(5); return { text: 'He writes that you are collecting shells for a duke. He enjoys it so much that he gives the duke a gout as well. Then he looks out of the window, down at the beach, for a long time. "Is it cold at home now?" he asks. Fame +8. Morale +5', then: () => T.open('castelo') }; } }) },
    { label: 'Ask what is behind the small door', icon: 'lock', hint: 'It is low, and it opens on to the sea', run() { s.captain.uneasy = Math.min(3, s.captain.uneasy + 1); G.learn('folk', 2); T.back('castelo', 'The small door', 'He does not answer. The clerk does, without looking up from his book. He reads it out to you, as it stands there: from the river of the slaves, forty; from Benin, twenty-two; died, seven. There are numbers where the names should be. The pen goes on scratching. You go out into the sun, and it does not get warm. That evening you write it down, all of it, and under it you write: "They had names." It is the only thing that you can think of.', ['Peoples and customs: 2 notes', 'You are uneasy']); } }];
}
export const ELMINA = {
  id: 'elmina', name: 'Elmina', theme: 'shore', speech: 'spanish', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A white castle on a rock, with forty cannon, and beside it, across a small river, a brown town, with smoke, and laughter, and a hundred canoes. The castle has been there for a hundred years, and looks as if it had come yesterday. The town has always been there. A canoe comes out through the surf to look at you. "Go to the left", they call. "On the right they want a paper."',
    again: ['The canoes are there before the anchor is. "You have become thinner", they tell you.', 'The castle fires a shot, to say that nobody may trade here. The beach waves.'],
    towed: 'Forty paddles bring you in. They sing, and the one in the bow makes up the words. The word "Captain" is in it, and after it everybody laughs.',
    praia: 'Sand, surf, and canoes as long as a street, each cut out of one tree, with an eye on the bow so that it can see. Boys lie on boards in the waves, and let themselves be thrown ashore. You have never seen anybody do that before. It looks like a very good idea.',
    adwa: 'Little scales, little spoons, and little brass creatures. It is quiet. When one is weighing gold one does not sneeze.',
    palmwine: 'A tree, a bench, a calabash that goes round. From here one can see both, the castle and the town, and the small bridge between them, which both of them guard.',
    castelo: 'Two walls, a drawbridge, a courtyard with a church in the middle of it. It is very white. Down on the sea side there is a door so low and so narrow that one would have to go through it sideways. There is no path to it from outside. There is only the water.',
    weights: 'Charcoal, wax, clay, and a shelf with the whole world on it, as high as a thumb: birds, drums, chairs, a man smoking, a leopard, a quarrel.',
  },
  market: { flag: 'portugal', sells: { golddust: 0.6, palmoil: 0.8, maleguetta: 0.4 }, guests: ['benincloth', 'gumarabic'], wants: ['linen', 'copper', 'pewter', 'knives', 'salt', 'tin'], greet: 'First we ask how your mother is. Then we ask what it costs.' },
  tells: ['lionmountain', 'cameroon', 'needletome', 'greyparrot', 'twoclouds'],
  idle: ['"The big wave is late today", says Kwesi, and everybody waits for it, out of politeness.', '"The Portuguese do not die of the air", says Efua. "They die of their waistcoats."', 'Someone is telling a story about a spider who owns all the stories. He has cheated everybody in it by the time the calabash comes round.'],
  choices: { weights: cast, castelo: castle },
  goal: (T) => ((T.w.weights || 0) < WEIGHTS.length ? { text: T.w.weights ? 'Nana Ama has another weight for you, one a day' : 'An old woman casts proverbs in brass', building: 'weights' } : null),
};
