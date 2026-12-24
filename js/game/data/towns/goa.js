/**
 * Goa in 1589, the capital of the Portuguese in the East. The streets are in js/city/goa.js.
 * Real: the arch of the Viceroys, the Straight Street with its auctions, the Royal Hospital, the fever, the Inquisition; and Father Thomas Stephens from Wiltshire, a Jesuit, who came here
 * in October 1579, the first Englishman known to have lived in India, wrote home to his father, helped four English merchants out of prison in 1583, and later wrote a long poem on the life of
 * Christ in the language of the country, which people there still sing. What he says here is invented, and so are all the others.
 */
import { malabar, firangi, bench, craft } from './east.js';
import { gain, roll } from './look.js';
const HOUSES = {
  cais: { name: 'The Quay of the Viceroys', prompt: 'Speak to the man at the arch', icon: 'harbour', who: 'lourenco', kind: 'quay', stock: [[14, 'Enough for the coast'], [30, 'Enough for Africa, if the wind is kind']], food: 'Ship\'s bread from Lisbon, with its own meat in it, and next to it rice, mangoes and hens. You take the hens.', mend: 'The royal dockyard has two thousand workmen, and one form for all of them.', hire: 'They were soldiers yesterday, and will be again if they stay until tomorrow.', hands: 'They would like to be gone before anybody calls their names' },
  pilots: { theme: 'shore', name: 'The Bench Behind the Customs', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'babu' },
  direita: { name: 'The Straight Street', prompt: 'Go to the auction', icon: 'merchants', who: 'brites', kind: 'market' },
  varanda: { name: 'The House with the Shell Windows', prompt: 'Go up to the veranda', icon: 'tavern', who: 'luzia', kind: 'inn', sleep: 'Three nights on the veranda', nights: ['The windows have oyster shells in them instead of glass. The moon comes in through them like milk.', 'Somebody plays the guitar in the street, to a balcony. Later somebody empties a jug from it. Later he goes on playing.', 'It is raining. It has been raining for three days. The wall has begun to grow.'], listen: 'What is said behind the shells' },
  colegio: { name: 'The College of Saint Paul', prompt: 'Knock at the college', icon: 'church', who: 'thomas', kind: 'church', listen: { label: 'Listen to the boys singing', hint: 'Three thousand voices, thirteen languages', title: 'The boys sing', text: 'It is a psalm, and it is Latin, but the tune has begun to move its hips. Father Thomas beats time with one finger, and looks out of the window, so that he does not have to notice.' }, box: { label: 'Give something for the hospital', text: 'The box rattles. Outside on the steps somebody says thank you, in Konkani.' } },
};
const PEOPLE = [
  { id: 'lourenco', name: 'Lourenço', role: 'Stamps things', building: 'cais', look: firangi({ coat: 0x6a2430, trim: 0xf4efe0 }), lines: [
    { t: 'He who has seen Goa need not see Lisbon. It is on a tile over my bed. I have not seen Lisbon since, and that is true.' },
    { t: 'Every year they send us three thousand men from home. We have been two thousand here for the last forty years. You may work it out for yourself. It is the water.' },
    { t: 'You are Flemish. I can see that at once. You will also be Flemish tomorrow, and on every day until you sail. Please.' } ] },
  { id: 'babu', name: 'Babu', role: 'Rows people who may not be seen', building: 'pilots', look: malabar({ coat: 0x2f6f7a }), lines: [
    { t: 'The pilots here speak Arabic, because the sea does. Yamin, yasar, and "nazzil" for the sail. In Portuguese the sea does not listen.' },
    { t: 'The fleet for Lisbon leaves at Christmas. If it leaves in February, they pray for it. If it leaves in March, they divide up the furniture.' } ] },
  { id: 'brites', name: 'Dona Brites', role: 'Auctions the dead men\'s things', building: 'direita', look: firangi({ skin: 0x9a6a48, dress: 0x4f7a42, coat: 0x4f7a42, beard: 'none', hairStyle: 'bun', hatStyle: 'brim', hat: 0x2b2622 }), lines: [
    { t: 'A bed, only used by two governors! A parrot, speaks Dutch! Who will give me ten?' },
    { t: 'In the morning they sell what they brought from home, and in the evening I sell what they leave behind. I have sold the same hat eleven times.' } ] },
  { id: 'luzia', name: 'Luzia', role: 'Hears everything through the shells', building: 'varanda', look: malabar({ dress: 0xb5402f, coat: 0xb5402f, hairStyle: 'bun', skin: 0x8a5a3c }), lines: [
    { t: 'Everybody here is a nobleman. Beyond the Cape of Good Hope the name grows by itself. My cook is a count.' },
    { t: 'One does not speak loudly in this town. In the house with the grey door they are very fond of listening.' } ] },
  { id: 'thomas', name: 'Father Thomas', role: 'From Wiltshire, a long time ago', building: 'colegio', look: firangi({ skin: 0xd9ab88, hair: 0x6a5a48, coat: 0x1e1c1c, trim: 0xf4efe0, dress: 0x1e1c1c, hatStyle: 'flat', hat: 0x1e1c1c, ruff: false }), lines: [
    { t: 'Say that again. No, not what you said. How you said it. "Barrel." Nobody has said "barrel" to me for ten years.' },
    { t: 'There is a tree here that is meat, drink, house, ship and rope. I wrote to my father about it. He thought that I had been in the sun.' },
    { t: 'We are of two churches, Captain, and of two kings. But we are from the same rain.' } ] },
];
const father = (T) => {
  const { G, s, w } = T;
  if (!w.letter) return [{ label: 'Speak to him in English', icon: 'letter', hint: 'He has stopped in the middle of a step', run() { w.letter = 1; w.letterDay = s.day; G.learn('folk', 2); T.back('colegio', 'The other Englishman', 'He does not turn round at once. "Bushton", he says then, "in Wiltshire. Do you know it? There is nothing there. There is a pond." He asks about the pond, and the price of bread, and whether it is really true about the Queen of Scots. Of the war he does not say a word, and neither do you. At the end he goes and fetches a sheet of paper. "My brother is in Paris", he says, "but my father\'s house is on your way. It is only about a tree." You put the letter into your coat.', ['A letter for Wiltshire', 'Peoples and customs: 2 notes']); } }];
  return [w.tile ? { label: 'Bring him a word that he has forgotten', icon: 'speech', hint: 'He collects them', run() { G.addMorale(5); T.back('colegio', 'A word', '"Puddle", you say. He shuts his eyes. "Puddle", he says after you, very slowly, as others eat an apple. Behind the wall three thousand boys are singing, and it is thirty-five degrees in the shade.', ['Morale +5']); } }
    : roll(T, 'colegio', { label: 'Help him with his poem', title: 'Four lines before supper', icon: 'quill', hint: Math.floor(w.letterDay ?? -9) >= Math.floor(s.day) ? 'Tomorrow. He has to teach now' : 'He is writing it in the language of the country, and is one word short', disabled: Math.floor(w.letterDay ?? -9) >= Math.floor(s.day), check: { skill: 'wits', study: 'tongues', dc: 13, past: 'player', lean: 'kind' },
      win: '"As a jewel among pebbles", he reads, "as a sapphire among jewels, so among tongues is this one. As a..." He does not know how to go on. "What is the best of the flowers?" you ask the boy at the door. "Jasmine", says the boy, as if you were a little simple. Father Thomas writes it down. "As the jasmine among flowers." He looks at it for a long time. Then he gives you a blue tile, from his window sill, with a ship on it. "She is sailing backwards", he says. "I have always liked that."',
      lose: 'You suggest "turnip". He considers it seriously, which is kind of him.', done: (ok) => { w.letterDay = s.day; if (!ok) return []; w.tile = 1; return gain(T, { fame: 10, gift: 'goatile', learn: ['tongues', 3] }); } })];
};
export const GOA = {
  id: 'goa', name: 'Goa', theme: 'lisbon', speech: 'spanish', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A green river, green hills, and out of the green come white towers, one behind another, until one stops believing it. This is Lisbon, moved to where it is warm. A viceroy lives here, and an archbishop, and eighty thousand people. The bells are ringing, and nobody asks who for. In the street a nobleman goes by with a servant to carry his umbrella, another for his sword, and a third, who carries the first one\'s umbrella. You are Flemish. You are extremely Flemish.',
    again: ['"Ah, the Fleming", says the man at the arch, and does not look up.', 'One more church has been finished, and one more regiment has not.'],
    towed: 'A galley tows you up the river between the palms. "Flemish", you say, before anybody has asked.',
    cais: 'An arch of dark stone, and Vasco da Gama on top of it, looking down at everybody who comes in, as if he had to pay for them. Every new viceroy goes through it once, with trumpets. Every old one goes out round the back.',
    pilots: 'Behind the customs house, where the river smells of river, some people sit whom the customs house does not see. They look at the clouds.',
    direita: 'It is the only straight street in India, and it is one long auction: beds, pearls, horses, a dead captain\'s boots. It is all over by ten in the morning, because of the sun.',
    varanda: 'The windows are of oyster shell, cut thin, and one sees out of them only light and shadow. One hears all the better.',
    colegio: 'A white church, a palm court, and out of every window comes a different grammar. A thin man in black is going along the gallery. He stops when he hears you swear. You swore in English.',
  },
  market: { flag: 'portugal', sells: { calico: 0.9, ginger: 0.5, coir: 0.4, pepper: 0.3 }, guests: ['cinnamon', 'chintz', 'pearls'], wants: ['wine', 'broadcloth', 'coffee', 'dates', 'ambergris', 'copper'], greet: 'Going! And you, sir, the Fleming at the back? Was that a bid, or have you got a fly?' },
  tells: ['diufort', 'elephantcave', 'pillarisles', 'sevenpagodas', 'peacock'],
  idle: ['"At home I was a cobbler", says a gentleman with a feather. Then he looks round to see who has heard it.', 'A procession goes past, with candles, then a cow, then a second procession, that is looking for the first.', '"The rain begins on the fourth of June", somebody says, "at half past two."'],
  choices: { pilots: bench('africa'), colegio: father },
  goal: (T) => (!T.w.letter ? { text: 'They say that there is an Englishman in this town already', building: 'colegio' } : null),
};
