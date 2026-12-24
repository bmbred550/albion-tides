/**
 * Santo Domingo in 1589, the first city of the Indies, three years after Drake. The streets are in js/city/domingo.js.
 * The first cathedral, the first hospital, the first paved street and the Tower of Homage are real, and so is what Drake did: he stayed for a month, asked for a million,
 * was given 25,000 ducats, and burnt a third of the city, a few houses each morning, because stone is hard work. He lived in the cathedral.
 * Brother Tomás is invented, and so is the last speaker who taught him. The Taíno words are real: hamaca, canoa, huracán, barbacoa, maíz, tabaco.
 */
const HOUSES = {
  atarazana: { name: 'The Old Arsenal', prompt: 'Speak to the river master', icon: 'harbour', who: 'cosme', kind: 'quay', stock: [[10, 'Enough for San Juan or Santiago'], [24, 'Enough for a long look about you']], food: 'Cassava bread, which keeps for two years, because nothing wants it. Smoked pork, which you will have to guard.', mend: 'They mend with stones here, from habit. Cosme takes the stones away, and gives them planks.', hire: 'They are the great-grandsons of gentlemen, and can all fence. They will learn the rest.', hands: 'All of them are of a good family' },
  mercaderes: { name: 'The Street of the Merchants', prompt: 'Look at the shops', icon: 'merchants', who: 'leonor', kind: 'market' },
  damas: { theme: 'patio', name: 'The Ladies\' Street Inn', prompt: 'Enter the inn', icon: 'tavern', who: 'quiteria', kind: 'inn', sleep: 'Three nights in a governor\'s bed', nights: ['Your bed belonged to Diego Columbus. It is shorter than one would expect, and has a view of the river, and of a goat.', 'There is a hole in the wall, as round as a plate. Through it you see one star. "Eighteen-pounder", says Quiteria, and hangs a picture over it for the night.', 'At five the bells begin: eleven convents, one after the other, and each of them thinks that the one before was fast.'], listen: 'In the yard, under the vine' },
  catedral: { name: 'The Cathedral', prompt: 'Enter the cathedral', icon: 'church', who: 'ortiz', kind: 'church', listen: { label: 'Sit in the cool', hint: 'It is the only cool place on the island', title: 'Cool', text: 'You sit. Beside you sits an old man, and on the other side a dog, and nobody asks any of you what you believe. After an hour the dog sighs, and you all feel better.' }, box: { label: 'Put something in the box for the roof', text: 'It rattles down a long way. "That was his bed", says the sacristan, and nods at the side chapel. "Drake\'s. He snored. It has a very good echo."' }, read: { label: 'Look for the grave with no name', hint: 'They took the sign down, in 1586, so that he would not find it', study: 'relics', dc: 13, win: 'It is by the altar, on the left. They had covered it with earth, on the day when the English came up the river. Under the earth there is an anchor in the stone, and somebody\'s thumb print, in the mortar. An old Admiral, a long way from Genoa.', lose: 'You find eleven bishops. They all have signs.', tip: ['isabela', 'navidad', 'seawolf'] } },
  frailes: { theme: 'nave', name: 'The Friars\' House', prompt: 'Knock at the friars\' house', icon: 'book', who: 'tomas' },
  sannicolas: { theme: 'patio', name: 'The Hospital of Saint Nicholas', prompt: 'Enter the hospital', icon: 'health', who: 'micaela' },
};
const L = (o) => ({ build: 'slim', skin: 0xdba67e, hair: 0x2a1a12, hairStyle: 'short', beard: 'none', coat: 0xe9dcc0, trim: 0x6a2430, hose: 0x5a4a3a, dress: null, apron: null, cloak: null, hat: 0x2b2622, hatStyle: 'flat', ruff: false, ...o });
const PEOPLE = [
  { id: 'cosme', name: 'Cosme Pimentel', role: 'River master, once shot at', building: 'atarazana', look: L({ coat: 0x7a4a2c, beard: 'full', hair: 0x8a8078, build: 'broad' }), lines: [
    { t: 'A Fleming. Good. We have had one Englishman, and he stayed for a month.' },
    { t: 'He asked for a million. We told him that we had no million. So he burnt a street, and asked again. It is stone, all of it. His men were quite worn out. In the end they were glad to take twenty-five thousand.' },
    { t: 'They sent him a boy, to talk. With a white flag. A Spanish officer ran the boy through, because he was black, and he had to be somebody\'s. I was there. I think of that boy more often than of the fire.' } ] },
  { id: 'leonor', name: 'Doña Leonor de Ovando\'s cousin', role: 'Sells what is left', building: 'mercaderes', look: L({ dress: 0x6a2430, coat: 0x6a2430, ruff: true, hairStyle: 'bun', hatStyle: 'none' }), lines: [
    { t: 'We were the first at everything. The first cathedral, the first university, the first tax. Then they found Peru.' },
    { t: 'My cousin is a nun, and writes sonnets. She is the first poet in the whole of the Indies. She also says that the fish is not fresh.' },
    { t: 'That chair is from the house of Cortés. He never paid for it.' } ] },
  { id: 'quiteria', name: 'Quiteria', role: 'Keeper of the inn', building: 'damas', look: L({ dress: 0x3f7a6a, coat: 0x3f7a6a, skin: 0x7a4a30, hatStyle: 'hood', hat: 0xf6efe0, apron: 0xf6efe0 }), lines: [
    { t: 'It is called the Ladies\' Street because the ladies came along it to Mass, with their trains. It is the first street in the Indies that has stones. It was the trains.' },
    { t: 'Four governors have slept here. The mosquitoes speak of them still.' },
    { t: 'I hang pictures over the holes. I have the best collection in the city.' } ] },
  { id: 'ortiz', name: 'Canon Ortiz', role: 'Repairs a cathedral', building: 'catedral', look: L({ dress: 0x2b2622, coat: 0x2b2622, hairStyle: 'bald', hatStyle: 'none', ruff: true }), lines: [
    { t: 'He stored his powder in the choir. The angel up there has had no nose since. We say that she was always like that.' },
    { t: 'I still find buttons. English buttons. I put them in the box, and God must see what He does with them.' } ] },
  { id: 'tomas', name: 'Brother Tomás', role: 'Collects words', building: 'frailes', look: L({ dress: 0xf2ead8, coat: 0xf2ead8, cloak: 0x2b2622, hairStyle: 'bald', beard: 'full', hair: 0xe0dccf, hatStyle: 'none', skin: 0xc89470 }), lines: [
    { t: 'My grandmother rocked me in that language. Then I went to school, and forgot it, and got a prize.' },
    { t: 'Say "hurricane". You have just spoken Taíno. You do it all day long, and nobody has told you.' },
    { t: 'They say that there is nobody left. I look out of the window, and see how she carries the basket, and what the old man does with the smoke. There is somebody left.' },
    { t: 'She wept, you said. I have told it to three people now. One must be careful with it, like an egg.', if: (s) => !!s.secrets.sunborn?.found != null } ] },
  { id: 'micaela', name: 'Sister Micaela', role: 'Runs the first hospital in the New World', building: 'sannicolas', look: L({ dress: 0xe9e2d0, coat: 0xe9e2d0, skin: 0x5a3622, hatStyle: 'coif', hat: 0xffffff, hairStyle: 'bun', apron: 0xffffff }), lines: [
    { t: 'It was begun by a black woman who lived here, in a hut, and took in everybody who fell down in front of it. Then came a governor, and put his name over the door. We know who it was. We have only lost what she was called.' },
    { t: 'Limes, sleep, and somebody who asks how you are. The rest is Latin.' } ] },
  { id: 'chucho', name: 'Chucho', role: 'Eight. Digs up cannonballs', building: null, look: L({ build: 'child', coat: 0xd9a23c, skin: 0xa8714c, hatStyle: 'none' }), lines: [
    { t: 'An English one is two reales, a Spanish one is one. There are more of the Spanish ones. We are not to talk about that.' },
    { t: 'Brother Tomás gives me a guava for each word that my great-grandmother says in her sleep.' } ] },
];
const WORDS = [
  ['Hamaca', 'He hangs it up for you between two bookcases, and you have to lie in it before you may write it down. "A word one can lie in", he says. "How many of those have you got?"'],
  ['Canoa', '"This was the first of all. Columbus wrote it down in his first week. Before he had learned \'good morning\', he had learned \'boat\'." He looks at you. "You people are all the same."'],
  ['Barbacoa', 'Four sticks and a grate of green wood, and under it a slow fire. The word goes on for the whole afternoon, and at the end of it there is a very good supper.'],
  ['Huracán', 'He says it quite softly, and looks round at the window first. "There was a lady who sat on the wind, and she had two servants. One called the clouds together, the other let the water go. I tell it to you as she told it to me. Now you know what they are called, and can be polite."'],
  ['Mabuya', '"She did not want to tell me that one. It is what walks about at night." In the corner something scratches. It is a lizard. The people here call it mabuya. "You see", says Brother Tomás. "It has found itself something smaller to live in."'],
  ['Daca', '"The last. She waited for a year before she gave it to me." He writes it down, and turns the paper round to you. "Daca. It means: I am." You both look at it. "She was the last one who could say it", he says, "and after her there was only me. Now there are two of us."'],
];
function words(T) {
  const { G, s, w } = T, n = w.words || 0, c = WORDS[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  return [c && { label: n ? 'Ask for today\'s word' : 'Ask what he is writing', icon: 'quill', hint: wait ? 'Tomorrow. "One a day", he says. "She did it that way with me"' : n ? `You have ${n} of ${WORDS.length}` : 'A dictionary, for a language that nobody speaks', disabled: wait, run() {
    w.words = n + 1; w.sat = s.day; G.learn('tongues', 2); G.learn('folk', 2); const out = ['Linguistics: 2 notes', 'Peoples and customs: 2 notes']; if (n + 1 === WORDS.length) { G.addFame(12); out.push('Fame +12', G.giveGift('catalogue')); }
    T.back('frailes', c[0], `${n ? '' : 'It is a dictionary. An old woman at Bayaguana taught it to him, thirty years ago, one word a day. She was the last. "At the end of a day she would always say: enough", he tells you. "That was a word, too." '}${c[1]}`, out.filter(Boolean)); } },
  !c && { label: 'Say the words with him', icon: 'speech', run() { G.calm(2); T.back('frailes', 'Two people talking', 'You say all six, and he puts them right. Then he says them, and you put him right, once, and he is so pleased that he has to sit down.', ['You are no longer uneasy']); } }].filter(Boolean);
}
function ward(T) {
  const { G, s, w } = T, had = s.day - (w.ward ?? -99) < 12, ck = { skill: 'hand', study: 'nature', dc: 12, past: 'warrener', lean: 'kind' };
  return [{ label: 'Let her look at you', icon: 'health', hint: '15 crowns, and the truth', disabled: T.poor(15), run() { T.pay(15); for (let i = 0; i < 2 && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } G.addMorale(5); T.back('sannicolas', 'The truth', '"You sleep too little, you eat too much salt, and you want to be told that it is something interesting", says Sister Micaela. "It is not." You stay for two days. It is very quiet there. Somebody washes your shirt.', ['Two days of rest', 'Morale +5', '-15 crowns']); G.flushEdge(); } },
    { label: 'Help on the ward for a day', icon: 'leaf', check: had ? null : G.odds(ck), hint: had ? 'They can manage today' : 'There is fever in the lower town', disabled: had, run: () => G.attempt({ title: 'A day on the ward', icon: 'health', check: ck, settle: (r) => { w.ward = s.day; s.day += 1; G.addMorale(8); G.learn('nature', 2); if (r.ok) G.addFame(8); return { text: r.ok ? 'You carry water, and hold hands, and squeeze four hundred limes. In the evening an old carpenter opens his eyes, and asks who you are. "He is a Fleming", says Sister Micaela, and gives you a look. "I have never met a better one." Fame +8. Morale +8' : 'You faint at eleven. They put you in the bed by the window, and all the patients come to see how you are. It does them a great deal of good. Morale +8', then: () => T.open('sannicolas') }; } }) }];
}
export const DOMINGO = {
  id: 'domingo', name: 'Santo Domingo', theme: 'indies', speech: 'spanish', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A brown river, a grey tower, and behind it a city as if somebody had carried over a piece of Castile, stone by stone, and set it down among the palms. Then you see that every third house has no roof. Trees are growing in the rooms. It was three years ago. It was somebody whom you may have met. The pilot has written "Fleming" on your papers, very large.',
    again: ['One more roof is on. They count them here, aloud, on Sundays.', 'The tower, the river, the goat. In the Ladies\' Street somebody is hanging up a picture.'],
    towed: 'Two fishermen pull you up the river, under the tower. The guard calls down to ask whether you are English. "Look at them", the fishermen call up. That seems to settle it.',
    atarazana: 'Long vaults of stone, where the galleys were built that found half of America. Now they dry nets there. Cosme has a chair in the largest gate, and a hole in his hat, and he knows by whom.',
    mercaderes: 'Shutters, awnings, and behind them the furniture of four conquerors. Everything here once belonged to somebody who was going to come back very rich.',
    damas: 'A carved door, a court with a well, and a staircase that was made for trains. In the middle of the stairs a hen is sitting. She has the right of way.',
    catedral: 'Outside it is Gothic, and Spanish, and golden like toast. Inside there are fourteen chapels, a smell of powder that will not go, and an angel without a nose. It is the first cathedral on this side of the world, and for one month it was a barracks.',
    frailes: 'A white room, a hammock, and little papers. They hang on strings from wall to wall like washing, and on each of them there is one word. When the door opens, the whole language moves.',
    sannicolas: 'Built like a cross, with beds along all four arms, so that everybody can see the altar, or the door, whichever he would like better. It has stood since 1503. It was never empty for a day.',
  },
  market: { flag: 'spain', sells: { isugar: 0.8, cuero: 0.7, cassava: 0.8, indigo: 0.3 }, guests: ['tobacco', 'cacao'], wants: ['wine', 'oil', 'broadcloth', 'books', 'pewter', 'knives', 'saltfish'], greet: 'All of it has belonged to somebody famous. Do sit down. Not on that one.' },
  tells: ['isabela', 'navidad', 'manatee', 'ballcourt', 'saba', 'baths'],
  idle: ['"Before Peru", says an old man, and does not go on. It is the whole of the sentence.', '"Do you hear that?" asks Quiteria. You do not hear anything. "That is it. In 1586 one could hear his drummer from here."', '"Every third house", says the mason. "He did not finish. An Englishman, you see, and it was the rainy season."'],
  choices: { frailes: words, sannicolas: ward },
  goal: (T) => (T.w.words == null ? { text: 'A friar is hanging up a language on strings', building: 'frailes' } : T.w.words < WORDS.length ? { text: 'Brother Tomás has another word for you, one a day', building: 'frailes' } : null),
};
