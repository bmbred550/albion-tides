/**
 * Muʻa on Tongatapu in 1590, the seat of the Tuʻi Tonga for four hundred years. The streets are in js/city/mua.js.
 * Real: the langi, stepped royal tombs of cut coral stone, with blocks up to seven metres long; the canoe harbour with its stone mole; kava, and who drinks when; bark cloth, which the women beat all together; the tribute of the first fruits,
 * the ʻinasi, from as far as Samoa and ʻUvea; the title of the Tuʻi Haʻatakalaua beside that of the Tuʻi Tonga; that nobody may stand higher than the king. The Dutch will come in 1616 and 1643. The people are invented.
 */
import { craft, sayings } from './east.js';
import { moana } from './moana.js';
const HOUSES = {
  mole: { name: 'The Stone Mole', prompt: 'Speak to the harbour chief', icon: 'harbour', who: 'motuapuaka', kind: 'quay', stock: [[14, 'Enough for the islands'], [32, 'Enough for a long way']], food: 'Yams as long as your leg, pigs, taro, coconuts, and fish wrapped in leaves.', mend: 'The canoe builders came from Samoa for a visit, eleven generations ago, and are still here. They look at your keel, and say "hm" in Samoan.', hire: 'They bow to your chair first, and then to you.', hands: 'They have fetched tribute from six kingdoms' },
  malae: { name: 'The Mats of the First Fruits', prompt: 'See what has been brought', icon: 'merchants', who: 'ana', kind: 'market' },
  kava: { name: 'The Kava House', prompt: 'Sit down cross-legged', icon: 'tavern', who: 'matapule', kind: 'inn', sleep: 'Three nights on fine mats', nights: ['Nobody raises his voice here. Even the dogs bark behind their hands.', 'Your head is clear, and your legs have gone to sleep. That is the kava. It is the right way round.', 'From the other side of the road one can hear mallets, twenty of them, like rain that has learned to count.'], listen: 'What is said between two bowls' },
  langi: { theme: 'yard', name: 'The Stairs of the Kings', prompt: 'Walk round them, low down', icon: 'urn', who: 'lehau', kind: 'church', listen: { label: 'Put your ear against the stone', hint: 'It is as long as four men', title: 'The longest stone', text: 'One single slab, twenty-four feet long, cut from the reef at low water, floated over on two canoes, and put on its edge. At the corner it goes round: they have cut the corner out of the stone, so that there is no joint there. "He should have it quiet", says the man with the measuring string. You ask how many people it took. "All", he says.' }, box: { label: 'Pull up the grass between the stones', text: 'You pull up grass until your knees hurt. A small boy comes, and does the next row. That is how one says a prayer here.' } },
  tapahouse: { theme: 'yard', name: 'The House of the Mallets', prompt: 'Go where it is thumping', icon: 'cloth', who: 'mele' },
};
const PEOPLE = [
  { id: 'motuapuaka', name: 'Motuʻapuaka', role: 'Harbour chief, and speaks for somebody who does not', building: 'mole', look: moana({ coat: 0x7a3a2c, build: 'broad' }), lines: [
    { t: 'Please sit down. Nobody here stands higher than he does. He is lying down at the moment, so it is a little uncomfortable.' },
    { t: 'From ʻUvea comes stone, from Samoa mats, from Viti wood, and sometimes a quarrel. We give them our daughters in return. That works out cheaper than a war, and one sees one another more often.' } ] },
  { id: 'ana', name: 'ʻAna', role: 'Counts the yams of a kingdom', building: 'malae', look: moana({ dress: 0xd9a23c, coat: 0xd9a23c }), lines: [
    { t: 'The first yam belongs to him, so that there may be a second. He gives it to his sister, for she is higher than he is. She gives it to me, for I am hungry.' } ] },
  { id: 'matapule', name: 'The Matāpule', role: 'Calls out the names, in order', building: 'kava', look: moana({ coat: 0xf0e6cc, hair: 0x8a8278, beard: 'short' }), lines: [
    { t: 'When your name is called you clap twice, drink it at one go, and throw the shell back. You must not say what it tastes like. We know.' },
    { t: 'You will be the last. That is an honour. Behind you there is only the door.' } ] },
  { id: 'lehau', name: 'Lehauʻuli', role: 'Measures stones with a string', building: 'langi', look: moana({ coat: 0x9a7a4c }), lines: [
    { t: 'My people cut this one, and that one, and the one over there. For this one, here, there is no king in it yet. One does not talk about it. But he likes to come and look.' } ] },
  { id: 'mele', name: 'Mele', role: 'Gives the beat', building: 'tapahouse', look: moana({ dress: 0x8a4a2c, coat: 0x8a4a2c, build: 'broad' }), lines: [
    { t: 'It is bark. One beats it until it has forgotten that. Then one glues it to the next piece, and that one to the next. The longest one went from here down to the harbour and back.' },
    { t: 'Whoever hears us knows that nobody has died. For then we are quiet.' } ] },
];
const beat = craft('tapahouse', 'beaten', { label: 'Take the thirteenth mallet', title: 'In time', icon: 'cloth', hint: 'Twelve women, and all of them are looking at your hands', check: { skill: 'hand', study: 'folk', speech: 'moana', dc: 12, past: 'merchant', lean: 'kind' }, gift: 'tapacloth', learn: ['folk', 3],
  win: 'Tok, tok-tok, tok. You are too early. Tok, tok-tok, tok. You are too late. Then you stop counting, and there it is, it had been going on the whole time, and it is carrying you like a swell. The strip gets wider beneath your mallet, and thinner, and white. After an hour somebody begins to sing, and you know when your turn is, although you do not know the words. In the evening Mele holds it up to the light. "There you are", she says, and shows you a place.', lose: 'Tok, tok-tok, thumb.',
  after: { label: 'Beat along for a while', hint: 'So that people hear that nobody has died', title: 'The twelfth day', text: 'Tok, tok-tok, tok. The mate is standing in the door, and listens. "On board they would need only one such thing", he says, "and nobody would ever have to shout again."' } });
const order = sayings({ house: 'kava', key: 'kava', label: (n) => (n ? 'Drink another round' : 'Take your place in the ring'), hint: 'The names are called', title: 'The bowl', icon: 'jar', ask: 'What do you do?', learn: ['folk', 2], speech: 'moana', gift: null,
  wrong: 'It is quiet. Then somebody coughs, very kindly, and the bowl goes on to the next one, and nobody has seen anything.',
  list: [['The bowl has four legs. The strings on it lie stretched out, and point at one of the men. He is sitting there like everybody else, a little bored.', 'Turn towards him, and look at the ground', ['Point at him as well', 'Ask which of them is the king'], 'It gets very quiet, and then it gets warm. The strings always point at the highest one. "Who told you that?" asks the Matāpule later on. The string, you say.'],
    ['Your name is called. It takes you a moment, for it has got two more vowels now.', 'Clap twice, and drink it at one go', ['Take a small sip, and praise it', 'Pass it on politely'], 'It tastes like a wet garden path. You throw back the shell. Somebody behind you says "Mālie!", and that means that you may sit here from now on.'],
    ['An old man comes in late, in a torn mat, and sits down by the door. Everybody has stopped talking.', 'Move down, and make room for him further up', ['Go on drinking', 'Give him a coin'], 'He is the king\'s mother\'s brother, and may take away anything from the king that he likes. He looks at you, and at your hat. Then he shakes his head: he has one already.']],
  done: { label: 'Sit down in the ring', hint: 'You have a place now', text: 'Your name is called, the eleventh. The day before yesterday you were the fourteenth. You could not explain to anybody in London why that makes you so happy.' } });
export const MUA = {
  id: 'mua', name: 'Muʻa', theme: 'shore', speech: 'moana', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'It is flat, so that you have seen it only when you were almost on it: a green table with trees. Then you go in through a lagoon that gets smaller and smaller, past stone walls, and there lies a harbour, built, with a mole of cut stone, and in it canoes from half the ocean. On the mole somebody is sitting under a sunshade. Everybody else is sitting as well, only lower. Nobody calls out. A man creeps to the edge, and says it quite softly, and so everybody hears it: "Where you come from, do they stand while they talk?"',
    again: ['Everybody sits down when you come. It has taken you a while to understand that this is a greeting.', 'Your place on the mole has been swept. It is one yard further up than last time.'],
    towed: 'They tow you in slowly, and sitting down.',
    mole: 'Blocks of coral, cut and fitted, go out into the lagoon. A double canoe with a house on it is just being unloaded. The house is staying on.',
    malae: 'A field of grass, as smooth as a table, and on it yams, tied up in twos, painted red, with ribbons on. They look as if they had come to be married.',
    kava: 'A ring of men with straight backs. In the middle a wooden bowl on four legs. Somebody is wringing something out in it. It is the most solemn washing-up that you have ever seen.',
    langi: 'Five steps of grey stone, each as high as your chest, go up to a grassy place on which nobody may stand. There are twenty of these in the wood. The trees hold their leaves still.',
    tapahouse: 'One hears it from far off, and then one feels it. Twelve women are sitting at one long log, and beat a tree into a cloth.',
  },
  market: { flag: 'vaka', sells: { yams: 1, tapa: 1, pandanmats: 0.8, copra: 0.9 }, guests: ['featherwork', 'shellmoney'], wants: ['knives', 'broadcloth', 'pewter', 'greenstone'], greet: 'You may lift it. You may smell it. When you laugh you have bought it.' },
  tells: ['haamonga', 'humpback', 'coconutcrab', 'yasur'],
  idle: ['Two chiefs are finding out which of them is the higher one. They have got as far as their great-great-grandmothers.', 'A child is carrying a sunshade for a pig. It is a very particular pig.', '"The ones from Viti are coming on Thursday", somebody whispers. "Hide the good canoe."'],
  choices: { tapahouse: beat, kava: order },
  goal: (T) => ((T.w.kava || 0) < 3 ? { text: 'There is a place free in the ring round the bowl', building: 'kava' } : !T.w.beaten ? { text: 'Twelve women are beating a tree into a cloth', building: 'tapahouse' } : null),
};
