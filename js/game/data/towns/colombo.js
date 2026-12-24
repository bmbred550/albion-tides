/**
 * Colombo in 1589: a Portuguese fort on a rock, a year after the great siege. The streets are in js/city/colombo.js.
 * Real: King Rajasinha of Sitawaka lay before it from June 1587 to February 1588, with elephants, and drained the lake; cinnamon, peeled by one caste as a service to the king; the
 * mudaliyars, village lords between two masters. The people are invented.
 */
import { malabar, firangi, bench, craft } from './east.js';
const HOUSES = {
  jetty: { name: 'The Landing Under the Rock', prompt: 'Speak to the harbour sergeant', icon: 'harbour', who: 'simao', kind: 'quay', stock: [[14, 'Enough to go round the island'], [28, 'Enough for a long way']], food: 'Rice, coconuts, dried tuna as hard as a chair leg. "It saved us in the siege", says the sergeant. "We ate the fish first, and then the chairs."', mend: 'They have become very good at patching up holes. They can also tell you what made them.', hire: 'They come aboard, and look first of all where the food is kept.', hands: 'Eight months in a fort were enough for them' },
  pilots: { theme: 'shore', name: 'The Bench at the Breach', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'cassim' },
  bazaar: { name: 'The Cinnamon Bazaar', prompt: 'See what there is', icon: 'merchants', who: 'thangam', kind: 'market' },
  kade: { name: 'The Tavern of the Two Kings', prompt: 'Go in', icon: 'tavern', who: 'joana', kind: 'inn', sleep: 'Three nights by the lake', nights: ['Fireflies sit in one tree, and all of them go on and off at the same time. You lie awake and try to be the one who notices who begins.', 'In the night something large leans against the wall. The wall leans back. In the morning the bananas have gone.', 'It rains so loudly that nobody can snore against it.'], listen: 'What is said about both of the kings' },
  kurundu: { theme: 'yard', name: 'The Peelers\' Yard', prompt: 'Follow the smell', icon: 'leaf', who: 'menika' },
};
const PEOPLE = [
  { id: 'simao', name: 'Sergeant Simão', role: 'Was there, and tells you so', building: 'jetty', look: firangi({ coat: 0x5a6a42, ruff: false }), lines: [
    { t: 'Fifty thousand men! Two thousand elephants! And he let the lake run out, so that the crocodiles were sitting there like people whose bath has been taken away.' },
    { t: 'An elephant does not mind bullets. But they cannot bear burning straw in their faces. Nor can I. We understood each other.' } ] },
  { id: 'cassim', name: 'Cassim', role: 'Waits for the wind, and for his money', building: 'pilots', look: malabar({ coat: 0xf4efe0, hatStyle: 'cap', hat: 0x2f5f3f, beard: 'full' }), lines: [
    { t: 'From here to Africa? First back round the corner, up to Calicut, and out to sea from there. And in the cool months. Yamin is right and yasar is left, whatever anybody tells you.' },
    { t: 'The Portuguese think that Ceylon ends at their wall. We think that the wall begins there.' } ] },
  { id: 'thangam', name: 'Thangam', role: 'Speaks four languages, and is silent in a fifth', building: 'bazaar', look: malabar({ dress: 0x6a2430, coat: 0x6a2430, hairStyle: 'bun', skin: 0x5a3826 }), lines: [
    { t: 'This stone is a ruby. This one is a ruby that would like to be one. I shall tell you which is which when you have paid.' },
    { t: 'The pearls come in March. In March the whole coast stinks, and everybody is rich.' } ] },
  { id: 'joana', name: 'Joana', role: 'Has two portraits, and changes them over', building: 'kade', look: malabar({ dress: 0x2f5f8a, coat: 0x2f5f8a, skin: 0x8a5a3c, hairStyle: 'bun', build: 'broad' }), lines: [
    { t: 'On this side hangs King Philip, and on the back is Rajasinha. During the siege I turned it round every evening, to be on the safe side.' },
    { t: 'My mother is from the mountains, and my father is from the Algarve. At home we threw plates in two languages.' } ] },
  { id: 'menika', name: 'Podi Menika', role: 'Peels cinnamon, all in one', building: 'kurundu', look: malabar({ dress: 0xc9762c, coat: 0xc9762c, hairStyle: 'bun', skin: 0x7a4c30 }), lines: [
    { t: 'You must do it after the rain, when the tree has loosened its shirt.' },
    { t: 'The merchants tell people in the west that giant birds build their nests of it, and that one has to steal it from them. I should like to be paid like somebody who steals from giant birds.' } ] },
];
const peel = craft('kurundu', 'peeled', { label: 'Try to peel a branch in one strip', title: 'After the rain', icon: 'leaf', hint: 'She gives you a small bent knife', check: { skill: 'hand', study: 'nature', dc: 13, past: 'warrener', lean: 'careful' }, gift: 'cinnamonroll', learn: ['nature', 3],
  win: 'Scrape, rub with the brass rod, one cut lengthwise, and then the thumb underneath, slowly, slowly. It comes off like a stocking. Podi Menika holds it up against the light. There is no hole in it. She rolls up one of her own, a yard and a half long, as thin as paper, and gives it to you, like a letter. "For somebody whom you like", she says.', lose: 'Scrape, rub, cut. It comes off, in eleven pieces. "For soup", says Podi Menika kindly.',
  after: { label: 'Peel a branch with her', hint: 'You come out smelling like Christmas', title: 'Another branch', text: 'You sit on your heels among twenty peelers. They are singing. It has a great many verses, and in one of them you occur. You smell of it for a week.' } });
export const COLOMBO = {
  id: 'colombo', name: 'Colombo', theme: 'shore', speech: 'spanish', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The wind smells of cinnamon, and then the island comes. A low rock with a fort on it, and its walls are full of holes that have been filled in with whatever was at hand: palm trunks, tombstones, half a boat. Behind them is a lake, and behind the lake there is forest, right up into the clouds. A sergeant is standing on the landing stage and looks at your flag. "Have you got anything to eat?" he asks. "It is only a habit", he adds.',
    again: ['One more hole has been filled in. This time it is a door, with a knocker on it.', '"Have you got anything to eat?" asks the sergeant.'],
    towed: 'An elephant pulls you up on to the sand. "One of theirs", says the sergeant. "He has stayed."',
    jetty: 'Below the rock there is a small quay, a crane, and a heap of cannon balls, sorted: ours, theirs.',
    pilots: 'The bench stands in the breach that the elephants made. There is a good draught here, and a fine view.',
    bazaar: 'Bundles of cinnamon as high as a man, rubies in a rice bowl, areca nuts, elephants\' tail hairs against bad dreams. All of it is counted in Tamil, and sworn at in Portuguese.',
    kade: 'Six tables, a well, and a picture on the wall. It is hanging a little crooked, as if it had been turned round a great deal.',
    kurundu: 'Branches, knives, brass rods, and a smell that is like all the kitchens of your childhood at once. Curls of bark hang on strings between the trees.',
  },
  market: { flag: 'portugal', sells: { cinnamon: 0.8, coir: 0.6, ginger: 0.4, oxhide: 0.3, pearls: 0.3 }, guests: ['chintz'], wants: ['wine', 'incense', 'calico', 'dates', 'stockfish'], greet: 'In which language do you want to be cheated? No, please, that was a joke. In which?' },
  tells: ['footpeak', 'pearlbank', 'monkeybridge', 'thomasshore', 'swimelephant'],
  idle: ['"He will come again", says Simão, and looks towards the mountains. "Kings always do."', 'A monk, a friar and a mullah are sharing an umbrella. It is not large enough for a discussion.', '"The lake has never been quite right since", says somebody. "The crocodiles have become suspicious."'],
  choices: { pilots: bench('africa'), kurundu: peel },
  goal: (T) => (!T.w.peeled ? { text: 'Follow the smell of cinnamon', building: 'kurundu' } : null),
};
