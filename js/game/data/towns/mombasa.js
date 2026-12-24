/**
 * Mombasa in 1588: the strongest town of the Zanj coast, on an island between two creeks. The streets are in js/city/mombasa.js.
 * Real: the Portuguese burned it in 1505, 1528 and 1589; the Turkish captain Mir Ali Beg came with a few galleys in 1586 and again in 1588; the fort of the Portuguese was only begun in
 * 1593. The people are invented.
 */
import { zanj, arab, bench, craft } from './east.js';
const HOUSES = {
  bandari: { name: 'The Creek Landing', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'said', kind: 'quay', stock: [[14, 'Enough for the coast'], [30, 'Enough for India, if the wind is kind']], food: 'Rice, smoked shark, bananas, and honey in a gourd. They count the casks, and the cannon as well.', mend: 'Here they know how to mend things. They have had practice.', hire: 'They come aboard, look at the cannon, and ask whether these are used often.', hands: 'They would prefer a ship that is not on fire' },
  pilots: { theme: 'shore', name: 'The Pilots\' Bench', prompt: 'Sit down with the pilots', icon: 'moonstar', who: 'mbaruk' },
  soko: { name: 'The Ivory Market', prompt: 'See what there is', icon: 'merchants', who: 'chiku', kind: 'market' },
  mnarani: { name: 'The Roof with the Lamps', prompt: 'Go up to the roof', icon: 'tavern', who: 'fatuma', kind: 'inn', sleep: 'Three nights on the roof', nights: ['On the roof there is a wind, and stars, and an aunt. In the morning you know everything about everybody in the street.', 'A drum, somewhere on the mainland. Nobody turns over. If it were the other drum, says Fatuma, you would notice.', 'At four in the morning somebody tests the big gun. "Only to see whether it has slept well", they tell you.'], listen: 'What one hears on the roof' },
  fundi: { theme: 'yard', name: 'The Yard of the Needle', prompt: 'Watch the shipwright sew', icon: 'rope', who: 'omari' },
};
const PEOPLE = [
  { id: 'said', name: 'Said bin Ali', role: 'Harbour master, and careful', building: 'bandari', look: arab({ coat: 0x2f5f3f, trim: 0xe0a83a }), lines: [
    { t: 'You are English? Is that a sort of Portuguese? No? Say it again. Louder, please, so that those on the wall can hear it.' },
    { t: 'They have burned us down three times. We have become quick at it. A roof takes two days. A door takes a year, so we carry the doors out first.' },
    { t: 'The Turk came with five boats, and promised us the whole sea. The Portuguese came with twenty, and did not promise anything.' } ] },
  { id: 'mbaruk', name: 'Mbaruk', role: 'Keeps the pilots in tea', building: 'pilots', look: zanj({ coat: 0xb5402f, hatStyle: 'cap', hat: 0xf4efe0, beard: 'short' }), lines: [
    { t: '"Tua tanga!" means: down with the sail. You do not say it in a normal voice. There is no occasion for that.' },
    { t: 'We did have a pilot for da Gama. He would have put him on the rocks. Da Gama noticed it, and that is how Malindi became famous.' },
    { t: 'In April it begins to blow from the south, and then they all want to go at once. In June nobody wants to any more.' } ] },
  { id: 'chiku', name: 'Chiku', role: 'Buys teeth, sells cloth', building: 'soko', look: zanj({ dress: 0x2f6f7a, coat: 0x2f6f7a, hatStyle: 'hood', hat: 0xe0a83a, build: 'broad' }), lines: [
    { t: 'From Malindi? I thought so. You smell of oranges.' },
    { t: 'The tusks go to India, and there they turn them into bangles, and when a woman is burned or buried the bangles go with her. So they always need new ones. It is very good business, and I do not like to think about it.' } ] },
  { id: 'fatuma', name: 'Fatuma', role: 'Rents out her roof', building: 'mnarani', look: zanj({ dress: 0x5a3a5e, coat: 0x5a3a5e, hatStyle: 'hood', hat: 0x2b2622 }), lines: [
    { t: 'You see that baobab? My grandfather buried his silver under it when the Portuguese came. The next time my father did. Now there are eleven families digging there, and nobody says what for.' },
    { t: 'On the right the creek, on the left the creek, in front the sea. We live in a lock without a key.' } ] },
  { id: 'omari', name: 'Fundi Omari', role: 'Sews ships', building: 'fundi', look: zanj({ coat: 0x8a6a42, hair: 0x8a8378, beard: 'short', build: 'broad' }), lines: [
    { t: 'The stitch is always the same. In, round, out, wedge. Eleven thousand times. Then you have a ship, and no thumbs.' },
    { t: 'You put iron into wood. That is as if you put a stone into bread.' } ] },
];
const sew = craft('fundi', 'sewn', { label: 'Try to sew on a plank', title: 'In, round, out, wedge', icon: 'rope', hint: 'He gives you a needle as long as your hand', check: { skill: 'hand', study: 'folk', dc: 13, past: 'fisher', lean: 'curious' }, gift: 'sewingneedle', learn: ['folk', 3],
  win: 'By noon you have done forty stitches, and the last ten are straight. Fundi Omari pours a bucket of water over them. He waits. He looks underneath. Nothing. "Well", he says, "if the thing with the ship should come to nothing", and gives you the needle.', lose: 'By noon you have sewn on the plank, and also your sleeve. He cuts you loose. "One day", he says, "somebody will find that seam, and wonder."',
  after: { label: 'Sew another row', hint: 'He has left you the easy side', title: 'Another row', text: 'You sew, he sews, and nobody says anything until the shade has moved round. When he checks your row he only pulls out two.' } });
export const MOMBASA = {
  id: 'mombasa', name: 'Mombasa', theme: 'shore', speech: 'swahili', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The town stands on an island, high, white and close together, with towers that have cannon in them and women who are looking out between the cannon. Everything smells of fresh lime. A boat comes to look at your flag. They look at it for a long time, and then they turn it round, and look at the back.',
    again: ['"Still English?" asks the harbour master.', 'There are three new roofs in the street. Nobody says why.'],
    towed: 'Two rowing boats pull you into the creek. "It was not us", the harbour master says at once.',
    bandari: 'The creek is deep and still, and the ships lie with their bowsprits over the street. On the wall somebody is counting your guns, half aloud.',
    pilots: 'The bench stands where one sees who comes in, and also who is coming after him. The tea is very sweet, and very strong.',
    soko: 'Tusks lie in rows like cut grass, and next to them bales of cloth, wax and rice. It is loud. Everybody has a brother in the interior, and he is always on his way.',
    mnarani: 'You go up by a dark stair, and come out into the light: roofs, lamps, washing, two creeks and the whole ocean.',
    fundi: 'A ship stands between the palms, with no nail in her and no paint. She looks like a basket that has had big ideas.',
  },
  market: { flag: 'zanj', sells: { copal: 0.8, coir: 0.7, dates: 0.3, incense: 0.3 }, guests: ['ambergris', 'coffee'], wants: ['calico', 'copper', 'broadcloth', 'pewter', 'knives'], greet: 'Put it down there, where I can see it. And your hands too, please.' },
  tells: ['husuni', 'sewnship', 'dugong', 'moonfire', 'landtortoise'],
  idle: ['"The Turk will come again", says one. "The Portuguese will come again", says the other. They order something to drink.', 'A door is being carried through the street by six men, like a sick king.', '"From Malindi nothing good has ever come", says an old man, "apart from my wife."'],
  choices: { pilots: bench('india'), fundi: sew },
  goal: (T) => (!T.w.sewn ? { text: 'A man in the yards is sewing a ship together', building: 'fundi' } : null),
};
