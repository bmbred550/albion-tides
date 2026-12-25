/**
 * Sakai in 1589, the town of merchants on the bay of Osaka. The streets are in js/city/sakai.js.
 * Real: a town that governed itself behind its own moats until Nobunaga came, and whose moats Hideyoshi had filled in in 1586; its gunsmiths and knife-smiths; Sen no Rikyu, born here, the greatest master of tea, who in 1591 had to
 * take his own life; the tea room of two mats with a door through which one has to creep; the rough bowls that he preferred to the fine ones from China; the great burial mounds behind the town. Mending bowls with lacquer and gold is known
 * from about this time. The people are invented; the master is only spoken of.
 */
import { patronsIn } from '../patrons.js';
import { nihon, craft, sayings } from './east.js';
const HOUSES = {
  hama: { name: 'The Beach of the Thousand Boats', prompt: 'Speak to the elder of the harbour', icon: 'harbour', who: 'elder', kind: 'quay', stock: [[14, 'Enough as far as the Whirlpools and back'], [30, 'Enough as far as Matsushima']], food: 'Rice, noodles of buckwheat, dried sardines, and sake in casks wrapped in straw.', mend: 'No nail can be seen afterwards. You look for it, and the master looks on, and is quietly happy.', hire: 'They come from good families that have gone bankrupt in a very refined manner.', hands: 'They sweep the deck before they scrub it, and rake the ballast' },
  naya: { name: 'The Hall of the Warehouse Masters', prompt: 'Go in under the blue curtain', icon: 'merchants', who: 'joan', kind: 'market' },
  sakaya: { name: 'The Sign of the Cedar Ball', prompt: 'Duck under the cedar ball', icon: 'tavern', who: 'okuni', kind: 'inn', sleep: 'Three nights by the canal', nights: ['Over the door hangs a ball of cedar twigs. When it is green the sake is new, and when it is brown it is good. It is just turning.', 'There are lanterns on the canal. A drum, a flute, and forty people dancing in a row, with their hands over their heads, as if they were carrying the moon.', 'Snow falls for an hour. Everybody goes out, stands there, and looks at it. Then they go in again. Nobody has said anything.'], listen: 'What is said under the cedar ball' },
  bowls: { theme: 'yard', name: 'The Mender of Bowls', prompt: 'Look in at the mender', icon: 'jar', who: 'ryo' },
  tea: { theme: 'library', name: 'The Room of Two Mats', prompt: 'Creep in through the little door', icon: 'leaf', who: 'myoki' },
};
const PEOPLE = [
  { id: 'elder', name: 'Elder Beniya', role: 'One of the thirty-six who used to rule here', building: 'hama', look: nihon({ coat: 0x3a4a3e, hair: 0xb9b2a6 }), lines: [
    { t: 'Whoever quarrelled outside the moat might kill each other as they pleased. Inside the moat they had to drink together. Three years ago the great lord had the moat filled in. Since then they have been drinking less.' },
    { t: 'You see those wooded hills behind the town? Those are not hills. Those are emperors. The largest one is half a mile long, and has the shape of a keyhole. Nobody knows which of them is in it, so we greet all of them.' } ] },
  { id: 'joan', name: 'Naya Joan', role: 'Sells what others go to war for', building: 'naya', look: nihon({ coat: 0x2b3a5a }), lines: [
    { t: 'We made four thousand guns for one lord, and four thousand for his enemy. They were very good guns. Now both of them are dead, and there is peace. We have gone over to kitchen knives.' },
    { t: 'A tea jar from Luzon, the kind in which they keep pickles there, was sold here for the price of a castle. I asked the buyer why. "It does not know what it is worth", he said.' } ] },
  { id: 'okuni', name: 'O-Kuni', role: 'Innkeeper, and dances', building: 'sakaya', look: nihon({ coat: 0xa83a4a, dress: 0xa83a4a }), lines: [
    { t: 'I saw a play in which nothing happened for two hours. Then somebody lifted a hand. Everyone in the house had tears in their eyes. I have been practising that hand ever since.' },
    { t: 'Sake should be as warm as the hand of a person who likes you. If it is too hot, you cannot taste that it is bad.' } ] },
  { id: 'ryo', name: 'Ryo', role: 'Mends what others throw away', building: 'bowls', look: nihon({ coat: 0x7a6a4a, beard: 'short' }), lines: [
    { t: 'A lord broke his bowl, and sent it to China to be mended. It came back with iron clamps, like an old dog\'s jaw. So I sat down and thought.' },
    { t: 'I am asked if I could not make the crack invisible. I could. But then the bowl would have to lie for the rest of its life.' } ] },
  { id: 'myoki', name: 'Myoki', role: 'Pupil of a great master, sweeps his path', building: 'tea', look: nihon({ coat: 0x5a5248, dress: 0x5a5248, hairStyle: 'short' }), lines: [
    { t: 'The master told his son to sweep the garden. He swept it three times, until not a leaf was left. "Not like that", said the master, and shook the maple, so that a few red ones fell on it. Since then I have been sweeping up to that point, and then I wait for wind.' },
    { t: 'The master now lives in the great lord\'s castle, and makes tea for him in a room of pure gold. He does not write what he thinks of it. He writes that the plum tree at home will be in flower.' } ] },
  ...patronsIn('sakai'),
];
const mend = craft('bowls', 'mended', { label: 'Help him to mend a bowl', title: 'A road of gold', icon: 'jar', hint: 'Lacquer, gold dust, and no sneezing', check: { skill: 'hand', study: 'relics', dc: 13, past: 'warrener', lean: 'kind' }, gift: 'crackedbowl', learn: ['relics', 3],
  win: 'It is a brown bowl, a little crooked, and it has broken in five. You lay the edges together with lacquer, as thin as breath. Then you wait. Then comes the gold, from a small tube with a feather, tapped with one finger. It falls on the wet line, and stays there, and nowhere else. "Look", says Ryo. A river with four arms runs across the brown, like a chart of a country that one would like to see. "Before that it was a bowl", he says. "Now it is that bowl." He puts it into your hands. It is still a little crooked.', lose: 'You do not sneeze. The cat does. For the next hour you, the cat, the ceiling and Ryo are worth more than you have ever been before.',
  after: { label: 'Sit with Ryo and wait for lacquer', hint: 'It takes three weeks to dry', title: 'Waiting for lacquer', text: 'It only dries when it is damp, he says. Everything about it is the wrong way round. You drink tea, out of bowls with rivers on them.' } });
const tea = sayings({ house: 'tea', key: 'tea', speech: 'japanese', icon: 'leaf', title: 'A very small room', gift: null, learn: ['folk', 3], label: () => 'Creep in, and drink tea', hint: 'The door is as high as your knee', ask: 'What do you say?', wrong: 'Myoki goes on whisking. The kettle sings. It was not wrong, exactly. It was only rather loud.',
  done: { label: 'Creep in, and say nothing', hint: 'The kettle does the talking', text: 'You sit. The kettle sounds like wind in pine trees, very far off. When you creep out again it is evening. You have no idea what you have been thinking about, and it was very good.' },
  list: [['You have to go down on hands and knees to get in, and leave your sword outside, on a rack. The great lord had to do that, too. "Why is the door so small?" asks Myoki, when you are in and have found your legs again.', '"So that everybody has to bow, whoever he is"', ['"So that the warm air stays in"', '"The carpenter had to save wood"'], '"In here there are no captains", says Myoki. He looks at you. "And no Flemings either." You had not told him that.'],
    ['In the alcove there is one flower, in a piece of bamboo. The master once had a whole garden full of morning glories, says Myoki. The great lord wanted to see them. When he came all of them had been cut off. He was furious. Then he crept in at the door. "What did he see?"', '"One"', ['"A picture of the garden"', '"The bill of the gardener"'], '"One", says Myoki. "The most beautiful one. He had never seen a morning glory before. Only a great many."'],
    ['The tea is green, and foams, and is as bitter as an honest friend. You turn the bowl before you drink. "Every time that one meets", says Myoki, "one should do it..."', '"...as if it were the only time"', ['"...as often as possible"', '"...by appointment"'], '"One time, one meeting", he says. "You will sail away. I shall wash up. It was exactly this tea, and there will not be another one." You drink it to the end. It has not got any sweeter. You would not like to have missed it.']] });
export const SAKAI = {
  id: 'sakai', name: 'Sakai', theme: 'shore', speech: 'japanese', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A long beach, a long row of pines, and behind it warehouses, white and black, as if somebody had drawn them with a ruler. No castle. No lord. Where the moat was there is now a flower bed, and people walk round it, out of habit. An old man in very plain, very expensive clothes is standing on the beach. "You have come", he says, "from the place with the clocks." He has read about it. He has read about everything.',
    again: ['Somebody has raked the sand where you are going to land. You hardly dare to.', 'Elder Beniya bows, by exactly as much as last time. He had written it down.'],
    towed: 'Twelve fishing boats pull you in, without a word, and then go away again before you can thank them. In the evening there is a sea bream on the deck, in a cloth.',
    hama: 'Casks in straw coats, boats with square sails, and a man who is counting sardines, and is not to be spoken to.',
    naya: 'Behind the blue curtain sit six gentlemen in grey, and are saying nothing. That is a negotiation, Naya Joan whispers. It is already the second day.',
    sakaya: 'It is warm and loud. On the wall hang wooden tablets with what there is, and you can read none of them, so you order the third from the left. It has suckers.',
    bowls: 'On the shelves there is nothing that is whole, and all of it is beautiful. A young man is looking through a crack in a cup, at the sky.',
    tea: 'The path goes over nine stones, each of them wet, though it has not rained. At the end stands a hut with a roof of straw, as large as your cabin.',
  },
  market: { flag: 'japan', sells: { katana: 1, lacquer: 1, iwamisilver: 0.7, tea: 0.3, mulberrypaper: 0.8, fans: 1, seacabbage: 0.4 }, guests: ['ginseng', 'tea'], wants: ['saltpetre', 'silk', 'calico', 'cloves', 'incense', 'porcelain', 'sappan', 'ginseng'], greet: 'We are not in a hurry. The sardines are not in a hurry either.' },
  tells: ['whirlpools', 'openbuddha', 'fuji', 'teppo', 'matsushima'],
  idle: ['"The great lord was the son of a peasant, and carried another man\'s sandals", says somebody, quite softly. "He warmed them under his shirt. One should not underestimate anybody with warm sandals."', 'A man has been standing in front of a stone for half an hour. Another one joins him.', '"They have built a Buddha in Kyoto, larger than the one in Nara", says a carpenter. "Out of peasants\' swords, they say. I think out of vanity. But the nails are good."'],
  choices: { bowls: mend, tea },
  goal: (T) => (!T.w.mended ? { text: 'Ryo is mending a bowl with gold, and needs a steady hand', building: 'bowls' } : (T.w.tea || 0) < 3 ? { text: 'There is tea in the Room of Two Mats', building: 'tea' } : null),
};
