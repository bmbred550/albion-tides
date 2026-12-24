/**
 * Ribeira Grande on Santiago, the first town of the Portuguese in the tropics, in 1588. The streets are in js/city/ribeira.js.
 * The green valley in a brown island, the street of the banana trees, the church of the Rosary, the marble pillory, the cathedral that had been thirty years in building,
 * and Drake's visit in November 1585 (he found it empty, took bells and brass guns, and burnt it) are real. The town lived on selling people from the coast to the Americas; that is said here
 * as it was, and the captain has no part in it. The people are invented.
 */
const HOUSES = {
  cais: { name: 'The Boat Beach', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'zeferino', kind: 'quay', stock: [[10, 'Enough for the mainland'], [24, 'Enough to go round the great bulge']], food: 'Goat cheese, dried tunny, beans, and lemons from the valley. The water comes down from the mountain by a stone channel, and is the best for a thousand miles, because it is the only one.', mend: 'There is no tree on the island that is thicker than an arm. They mend you with pieces of other ships. You now have a plank with a French name on it.', hire: 'They were born with one foot in a boat. Their fathers came from Lisbon, and their mothers from Guinea, and they understand everybody.', hands: 'They want to see where the wind comes from' },
  feira: { name: 'The Cloth Market', prompt: 'Look at the cloths', icon: 'merchants', who: 'domingas', kind: 'market' },
  bananeira: { theme: 'patio', name: 'The Banana Street Inn', prompt: 'Enter the inn', icon: 'tavern', who: 'fulgencio', kind: 'inn', sleep: 'Three nights among the leaves', nights: ['The wind comes down the valley at night, and all the banana leaves clap. You think, in your sleep, that you have made a speech.', 'A goat walks along the top of the wall, against the moon. It goes on for a long time. It is a long wall, or there are several goats.', 'Somebody is singing next door, quite low, something slow, with a gap in every line. In the morning you ask what it was about. "About somebody who has gone away", says Fulgêncio. "They are all about that."'], listen: 'Under the banana leaves' },
  rosario: { name: 'The Church of the Rosary', prompt: 'Enter the church', icon: 'church', who: 'padremateus', kind: 'church', listen: { label: 'Sit down for a while', hint: 'It is cool, and blue', title: 'Blue tiles', text: 'It is white outside, and blue inside, and quite small. A swallow has built her nest on Saint Francis. Nobody has the heart to tell him.' }, box: { label: 'Put something in the box', text: '"For whom?" asks the priest. For the ones on the wall outside, you say, whose names nobody has written down. He looks at you for a moment. Then he puts something in himself.' } },
  nos: { theme: 'shore', name: 'Nha Bibinha\'s Step', prompt: 'Sit down on the step', icon: 'rope', who: 'bibinha' },
};
const L = (o) => ({ build: 'slim', skin: 0x7a4e34, hair: 0x17110e, hairStyle: 'short', beard: 'none', coat: 0xf0e6d0, trim: 0x2f5f8a, hose: 0x5a4a3a, dress: null, apron: null, cloak: null, hat: 0xc9a86a, hatStyle: 'none', ruff: false, ...o });
const PEOPLE = [
  { id: 'zeferino', name: 'Zeferino Lopes', role: 'Harbour master, with a new bell', building: 'cais', look: L({ beard: 'short', hatStyle: 'brim', coat: 0x2f5f8a, build: 'broad' }), lines: [
    { t: 'Drake? He came with twenty-nine ships, and we went up the mountain. He was here for two weeks, and found some oil and a sick man. In the end he burnt it all down, from boredom.' },
    { t: 'He took the bells. A town without a bell does not know when to have lunch. It was a terrible year.' },
    { t: 'Everything that goes down the coast comes past here. Water, wind, news. Also the other thing. I write it down, and then I wash my hands.' } ] },
  { id: 'domingas', name: 'Domingas', role: 'Weaves in blue and white', building: 'feira', look: L({ dress: 0x24406a, coat: 0x24406a, hatStyle: 'hood', hat: 0xf4efe2, skin: 0x5a3826 }), lines: [
    { t: 'Six strips make one cloth. My grandmother brought the pattern with her in her head. They had taken away everything else.' },
    { t: 'On the coast this is money. For two of my cloths you can get a sack of salt, or a good knife. The King does not like it. The King has no loom.' },
    { t: 'That is a snake, and that is the sea, and that is a mistake. The mistake is so that God will see that I am not showing off.' } ] },
  { id: 'fulgencio', name: 'Fulgêncio', role: 'Keeper of the inn', building: 'bananeira', look: L({ coat: 0xc9764a, apron: 0xf4efe2, beard: 'moustache' }), lines: [
    { t: 'It is the first street that the Portuguese built below the Tropic. After that they became careless.' },
    { t: 'Eat. It is maize, and beans, and whatever has not run away. On Sundays there is more of what has not run away.' },
    { t: 'The island of Fogo is over there. When the sun goes down you can see it cooking.', if: (s) => !s.discoveries.fogo },
    { t: 'So you have been to Fogo. They plant vines on a stove. I have asked them why. "It is warm", they said.', if: (s) => !!s.discoveries.fogo } ] },
  { id: 'padremateus', name: 'Father Mateus', role: 'Priest, born in this street', building: 'rosario', look: L({ dress: 0x2b2622, coat: 0x2b2622, skin: 0x4a2c1e, hairStyle: 'short', hair: 0x6a625a }), lines: [
    { t: 'The cathedral up there has been thirty years in building. It has a bishop already, and a debt, and some very fine weeds.' },
    { t: 'You have seen the white post in the square. It is marble, and well carved, and people are tied to it. I baptise them, and am told that this makes it better. I have never found out for whom.' } ] },
  { id: 'bibinha', name: 'Nha Bibinha', role: 'Ties knots, and has never left the island', building: 'nos', look: L({ dress: 0x8a3a2a, coat: 0x8a3a2a, hatStyle: 'hood', hat: 0x24406a, hair: 0xd9d4c8, skin: 0x4a2c1e }), lines: [
    { t: 'My husband was a pilot. So was my father, and so are four of my sons. They come home, and talk. I tie it up, so that it does not run away.' },
    { t: 'No, I have never been there. Somebody has to stay at home and know where it is.' } ] },
  { id: 'tico', name: 'Tico', role: 'Ten. Guards the bell', building: null, look: L({ build: 'child', coat: 0xe0a62e }), lines: [
    { t: 'If an Englishman comes I have to ring it. Are you an Englishman?' },
    { t: 'I think I shall not ring it. It is such a long way up.' } ] },
];
const KNOTS = [
  ['The first knot: the White Cape', '"Here it begins. The cape is white, the sea is green, and there is sand in the bread. Keep away from the land for a whole day. There are birds there. If you can count them, you are too near."'],
  ['The second knot: the Lion Mountain', '"High, and it growls. There is water, as much as you like, and oysters on the trees. From there on it does not blow any more. It only thinks about it."'],
  ['The third knot: the corner', '"The Cape of Palms. There the land turns to the left, and everybody turns with it, and thinks: now we have done it. That is what they all thought." She pulls the knot tight. "Now comes the long part."'],
  ['The fourth knot: the hot corner', '"A mountain with a fire, and beside it four islands in a row. After that the land goes south, and the current comes to meet you. So you go out to sea, in a big curve, as if you did not want to go there at all. It is the same with goats."'],
  ['The last knot: the end', '"My youngest has seen it. A table, he says, and then a finger. And then nothing, but nothing of the right kind." She bites off the thread, and lays the whole cord in your hand. "Now I have tied you up as well", she says. "Come back, and tell me if it is right."'],
];
function sit(T) {
  const { G, s, w } = T, n = w.knots || 0, c = KNOTS[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  return [c && { label: n ? 'Ask for the next knot' : 'Ask what she is tying', icon: 'rope', hint: wait ? 'Tomorrow. "One must sleep on a cape"' : n ? `You have ${n} of ${KNOTS.length}` : 'A cord, as long as her arm, and the coast is in it', disabled: wait, run() { w.knots = n + 1; w.sat = s.day; G.learn('globe', 3); G.addMorale(2); const out = ['Geography: 3 notes', 'Morale +2']; if (n + 1 === KNOTS.length) { G.addFame(8); out.push('Fame +8', G.giveGift('pilotcord')); } T.back('nos', c[0], c[1], out.filter(Boolean)); } },
    { label: n >= KNOTS.length ? 'Tell her what you have seen' : 'Hold the thread for her', icon: 'speech', hint: 'She listens with her fingers', run() { const seen = ['arguin', 'lionmountain', 'cameroon', 'tablemountain', 'goodhope'].filter((id) => s.discoveries[id]); T.back('nos', 'On the step', seen.length ? `You tell her about it. She does not look up, but her hand goes along the cord, and stops at the right knot every time. ${seen.length === 5 ? '"Then it is right", she says. "All of it. Well. Then I have been there."' : '"Good", she says. "That one I may believe now. Go on. There are some left."'}` : 'You hold the thread, and she ties, and neither of you says anything. A ship comes round the point. "That is my third", she says, without looking up. "He always lets go too late." You hear the anchor. It is quite a bit too late.', seen.length ? [] : T.tip(['arguin', 'fogo', 'stonecircles', 'lionmountain'])); } }].filter(Boolean);
}
export const RIBEIRA = {
  id: 'ribeira', name: 'Ribeira Grande', theme: 'indies', speech: 'spanish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'For a week there was nothing but water, and then there is a brown island on which somebody has left a biscuit out in the sun. The pilot points at a crack in it. The crack is green. In it there are palms, a brook, white houses, and half a cathedral. Drake burnt it all three years ago. They have already begun to complain about the new roofs. That is a good sign.',
    again: ['One bell rings. That is Tico. He has decided that you are not Drake.', 'The green crack in the brown island. You can smell coffee-coloured water, goats, and somebody\'s maize.'],
    towed: 'Two fishing boats tow you in under the cliff. "It is a nice place to be shipwrecked in", they tell you. "Everybody here was."',
    cais: 'A beach of black stones, and boats lying on it, and the new bell hanging from a mast. Beyond it is the road to everywhere: to Brazil on the right, to India on the left. The wind only blows one way.',
    feira: 'Blue and white cloths hang on lines right across the square, like the signal flags of a very large ship that has a great deal to say. In the middle, among them, stands a white marble post. People walk round it, and do not look at it.',
    bananeira: 'One street, as wide as a bed, two rows of houses, and between them bananas. The inn is the one with the door open. All of them have the door open.',
    rosario: 'It was the only thing that Drake left standing, or he did not find it. It has a white wall, a pointed arch as at home in Portugal, and swallows.',
    nos: 'Three steps, a blue door, and on the lowest step an old woman, with a cord that is as long as her arm. There is a knot in it, and another one, and a gap, and then a very thick one.',
  },
  market: { flag: 'portugal', sells: { gumarabic: 0.9, maleguetta: 0.3, salt: 0.8, oxhide: 0.5 }, guests: ['isugar', 'benincloth'], wants: ['wine', 'linen', 'broadcloth', 'knives', 'pewter', 'stockfish'], greet: 'Put your hand on it. No, flat. One does not look at cloth.' },
  tells: ['arguin', 'fogo', 'stonecircles', 'lionmountain', 'riverhorse'],
  idle: ['"It has not rained for eleven months", says somebody. "We are not complaining. We only mention it."', '"In the evening one can see Fogo smoke", says Fulgêncio. "It is company."', 'A caravel lies out in the bay, with the hatches shut, and nobody in the inn talks about her. When the wind comes from there they close the door.'],
  choices: { nos: sit },
  goal: (T) => ((T.w.knots || 0) < KNOTS.length ? { text: T.w.knots ? 'Nha Bibinha has another knot for you, one a day' : 'An old woman is tying the coast of Africa into a cord', building: 'nos' } : null),
};
