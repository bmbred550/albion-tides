/**
 * Calicut in 1589, the city of the Zamorin and of pepper. The streets are in js/city/calicut.js.
 * Real: the Zamorin, who let every faith build and every ship trade; Vasco da Gama's gifts of hats, washbasins and honey, at which the court laughed (1498); the Kunjali captains, who
 * fought the Portuguese at sea; long houses of wood under tiled roofs; ships drawn up on an open beach. The people are invented, and the Zamorin is only seen from behind.
 */
import { malabar, arab, bench, craft } from './east.js';
import { roll, gain } from './look.js';
const HOUSES = {
  kadavu: { name: 'The Pepper Beach', prompt: 'Speak to the beach master', icon: 'harbour', who: 'raman', kind: 'quay', stock: [[14, 'Enough for the coast'], [30, 'Enough for Africa, if the wind is kind']], food: 'Rice, coconuts, bananas in seven sizes, limes, and dried fish that can be smelled as far as Goa.', mend: 'They pull her up the beach on rollers, two hundred men and one drum. In the evening she is lying in the water again, and has new shoes on.', hire: 'They come aboard, oil their hair, and ask when there is rice.', hands: 'They have cousins in Muscat, Mombasa and Malacca' },
  pilots: { theme: 'shore', name: 'The Bench Under the Banyan', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'pokker' },
  angadi: { name: 'The Long Bazaar', prompt: 'See what there is', icon: 'merchants', who: 'ammini', kind: 'market' },
  tharavad: { name: 'The House with the Open Middle', prompt: 'Go in, and wash your feet', icon: 'tavern', who: 'madhavi', kind: 'inn', sleep: 'Three nights round the courtyard', nights: ['In the middle of the house there is no roof, and it rains into the living room. Everybody sits round it and looks on.', 'Fifty people live here, and all of them are related through their mothers. In the morning you have been asked fifty times whether you have eaten.', 'Somewhere they are dancing, with faces painted green, all night long. You understand that somebody has been insulted, and that it will take until morning.'], listen: 'What is said round the courtyard' },
  thulas: { theme: 'yard', name: 'The Pepper Scales', prompt: 'Look at the scales', icon: 'sack', who: 'kunjan' },
  kovilakam: { theme: 'court', name: 'The Palace of the Zamorin', prompt: 'Stand in the forecourt', icon: 'palace', who: 'menon' },
};
const PEOPLE = [
  { id: 'raman', name: 'Raman', role: 'Master of the beach', building: 'kadavu', look: malabar({ coat: 0xf4efe0, trim: 0xb5402f, build: 'broad' }), lines: [
    { t: 'There is no harbour here. There is a beach, and good manners. For a thousand years that has been enough.' },
    { t: 'Everybody can trade here: people from Mecca, from Cambay, from China. We ask three things: what have you brought, what do you want, and are you going to shoot. The Portuguese always answer the third one first.' },
    { t: 'From June to August the beach is shut. The sea is using it.' } ] },
  { id: 'pokker', name: 'Pokker', role: 'Has been everywhere, and come back', building: 'pilots', look: arab({ skin: 0x7a4c30, coat: 0x4f7a42, hatStyle: 'cap', hat: 0xf4efe0 }), lines: [
    { t: 'Idathu, left. Valathu, right. If I say "nilkku", then the ship ought to be standing still, and so ought you.' },
    { t: 'To Africa one goes when the nights are cool: after Christmas, as you call it. Your da Gama left in October. The Zamorin\'s people told him so. He thought that we wanted to keep him here.' } ] },
  { id: 'ammini', name: 'Ammini', role: 'Knows every price, and why', building: 'angadi', look: malabar({ dress: 0xe0a83a, coat: 0xe0a83a, hairStyle: 'bun', trim: 0x6a2430 }), lines: [
    { t: 'You want pepper. Everybody wants pepper. Nobody ever asks how it feels about that.' },
    { t: 'Your people brought the king twelve hats and a barrel of honey. Honey! The poorest pilgrim from Mecca would have given more. We still tell it at weddings.' } ] },
  { id: 'madhavi', name: 'Madhavi Amma', role: 'Head of fifty relations', building: 'tharavad', look: malabar({ dress: 0xf4efe0, coat: 0xf4efe0, trim: 0xe0a83a, hairStyle: 'bun', hair: 0xb9b2a6, build: 'broad' }), lines: [
    { t: 'The house belongs to me, and before that it belonged to my mother. The men belong to it, too, some of the time.' },
    { t: 'Have you eaten?' } ] },
  { id: 'kunjan', name: 'Kunjan', role: 'Weighs, and is not to be hurried', building: 'thulas', look: malabar({ coat: 0x8a5a2e, hair: 0x8a8378, beard: 'short' }), lines: [
    { t: 'Green it is young, black it is dried, white it has taken its coat off. It is always the same berry. With people it is not much different.' },
    { t: 'A Portuguese puts his thumb on the scales. A Venetian puts his elbow on. An honest man puts his hands behind his back, and is the only one who notices that I have done it.' } ] },
  { id: 'menon', name: 'Achutha Menon', role: 'Writes on palm leaves', building: 'kovilakam', look: malabar({ coat: 0xf4efe0, trim: 0xe0a83a, hatStyle: 'none' }), lines: [
    { t: 'His Highness will receive you. Not today, and possibly not you. But he will receive.' },
    { t: 'He is called the Lord of the Sea. He has never been on it. That would not be proper. It comes to him.' } ] },
];
const weigh = craft('thulas', 'weighed', { label: 'Buy a sack, and watch his thumbs', title: 'The pepper scales', icon: 'sack', hint: 'He says that nobody has ever caught him', check: { skill: 'eyes', study: 'folk', dc: 13, past: 'merchant', lean: 'curious' }, gift: 'peppergarland', learn: ['folk', 3],
  win: 'You put your hands behind your back. You do not look at his thumbs at all. You look at the pepper, and see that it is a little too shiny. "It has been wetted", you say. "Water is heavy." For a moment it is quite still. Then Kunjan laughs until he has to sit down on the sack. "Thirty years!" he cries. "Thirty years, and a Fleming has to come!" He hangs a string of green pepper round your neck.', lose: 'You look at his thumbs, for a whole hour, without blinking. They do not move. When you have gone you find that the sack is half sand.',
  after: { label: 'Help him to watch the others', hint: 'He pays in bananas', title: 'On the other side of the scales', text: 'You sit beside him and look bored, as he has taught you. A Venetian puts his elbow on the scales. You both look at the sky.' } });
const court = (T) => {
  const { w, s } = T, G = T.G, ck = { skill: 'tongue', study: 'folk', speech: 'malayalam', dc: 13, past: 'player', lean: 'kind' }, wait = Math.floor(w.courtDay ?? -9) >= Math.floor(s.day), have = G.have('coffee') + G.have('incense') + G.have('ambergris') + G.have('copper') > 0;
  if (w.court) return [{ label: 'Watch the lamps being lit', icon: 'flame', hint: 'A thousand and one, every evening', run() { G.addMorale(5); T.back('kovilakam', 'A thousand and one lamps', 'They light them one from another, from the outside to the inside. When all of them are burning somebody blows a shell, and the elephants kneel down. The clerk writes it on a palm leaf, as he does every day.', ['Morale +5']); } }];
  return [roll(T, 'kovilakam', { label: 'Ask to be received', title: 'Before the Lord of the Sea', icon: 'palace', hint: wait ? 'Tomorrow, perhaps' : have ? 'You have something in the hold that would do for a present' : 'It would help to have something better with you than a hat', disabled: wait, check: { ...ck, dc: ck.dc - (have ? 3 : 0) },
    win: 'You are led through four courts, and in each of them it is quieter. In the last one there lies somebody on a green couch, under a white umbrella, with his back to you, and is chewing betel. You say your sentence. You have practised it all night. Nothing happens. Then somebody laughs, quietly, not unkindly. "He asks", says the clerk, "whether it is true that you have not brought any honey." You say that it is true. "Then you are welcome", says the clerk, and hands you a white shell which turns the wrong way round.',
    lose: 'You are led through three courts. In the third one there is a bench. In the evening somebody comes and lights the lamps, and is surprised that you are still sitting there.',
    done: (ok) => { w.courtDay = s.day; if (!ok) return []; w.court = 1; return gain(T, { fame: 15, gift: 'courtshell' }); } })];
};
export const CALICUT = {
  id: 'calicut', name: 'Calicut', theme: 'shore', speech: 'malayalam', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'There is no harbour. There is a beach, and on the beach there are two hundred ships, pulled up on the sand like slippers in front of a door. Behind them is a town made of wood, thatch and palm trees, as large as London, and it smells of pepper from as far out as one can see it. A man wades out to you up to his chest, with an umbrella. "What have you brought?" he calls. "What do you want? And are you going to shoot?"',
    again: ['"The third question we can leave out", says Raman.', 'An elephant is pulling a ship up the beach. It nods to you, as one nods to a colleague.'],
    towed: 'A long black boat with forty paddles brings you in, at a run, and the drum does not stop until you are standing on the beach.',
    kadavu: 'Ships on rollers, sacks, cats, elephants, and a thousand people who are all shouting numbers. The surf comes in between, and is told to wait.',
    pilots: 'The tree has let down so many roots that one can no longer see which was the first one. Under it sit the people who go to Mecca, and to Malacca, and who come back.',
    angadi: 'A mile of roofs, and below them pepper, ginger, cloth, brass, parrots, umbrellas. People from eleven countries are bargaining with their fingers, under a cloth, and nobody shouts.',
    tharavad: 'Wood, as black as a violin, and in the middle a square of sky. There is a pond behind the house, and everybody has just come out of it.',
    thulas: 'A beam as long as a mast hangs from the roof. On one side there is a stone with the Zamorin\'s mark, and on the other a sack. The air makes one sneeze. Nobody takes any notice of that.',
    kovilakam: 'A long low roof over a very large courtyard. There is sand on it, raked in lines. You are standing on the only footprints, and they are yours.',
  },
  market: { flag: 'malabar', sells: { pepper: 0.9, ginger: 0.9, coir: 0.5 }, guests: ['cinnamon', 'calico'], wants: ['copper', 'tin', 'incense', 'dates', 'coffee', 'broadcloth'], greet: 'Have you eaten? Then we can talk. You have not eaten? Then we cannot.' },
  tells: ['spidernets', 'pillarisles', 'threeseas', 'romangold', 'peacock'],
  idle: ['"The Portuguese want everybody to buy a pass for the sea", says somebody. "Next they will sell us one for the rain."', '"Kunjali\'s boats were out again last night", someone says, very quietly, and with great satisfaction.', 'Two clerks are arguing about a sum. One is using a palm leaf, and the other his toes. The one with the toes is right.'],
  choices: { pilots: bench('africa'), thulas: weigh, kovilakam: court },
  goal: (T) => (!T.w.court ? { text: 'The Lord of the Sea receives, now and then', building: 'kovilakam' } : !T.w.weighed ? { text: 'Kunjan weighs pepper, and has never been caught', building: 'thulas' } : null),
};
