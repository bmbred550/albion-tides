/**
 * Muscat in 1589: a white town in a crack between black rocks, with a Portuguese fort on each side of the harbour. The streets are in js/city/muscat.js.
 * Real: the two forts, finished in 1587 and 1588 after the Turks had taken the town twice; the heat; horses and dates sent to India; the poems of the pilots of Oman, which hold the ways and
 * the stars. The people are invented.
 */
import { arab, firangi, bench, craft } from './east.js';
const HOUSES = {
  marsa: { name: 'The Cove Between the Forts', prompt: 'Speak to the man with the seal', icon: 'harbour', who: 'gaspar', kind: 'quay', stock: [[14, 'Enough for the Gulf'], [26, 'Enough for India, if the wind is kind']], food: 'Dates, dates, dried shark, rice, and dates. The water comes on a donkey, and the donkey sets the price.', mend: 'They caulk her with cotton and shark oil. One gets used to it. One gets used to it slowly.', hire: 'They come with a prayer mat, a knife and a poem.', hands: 'It is cooler at sea' },
  pilots: { theme: 'shore', name: 'The Bench of the Nakhodas', prompt: 'Sit down with the captains', icon: 'moonstar', who: 'rashid' },
  suq: { name: 'The Suq in the Shade', prompt: 'See what there is', icon: 'merchants', who: 'nasir', kind: 'market' },
  sath: { name: 'The Wind Tower', prompt: 'Go in, where it is cool', icon: 'tavern', who: 'moza', kind: 'inn', sleep: 'Three nights under the wind tower', nights: ['The tower catches every breath above the roofs, and brings it down to your bed. At two in the morning it brings a bat.', 'It is so hot that the candle has bent over, and is looking at the floor. You do as it does.', 'You sleep on the roof, and are woken by a goat, that is of the opinion that it is her place.'], listen: 'What comes down the wind tower' },
  qahwa: { theme: 'shore', name: 'The Coffee Corner', prompt: 'Accept a cup', icon: 'cup', who: 'salma' },
};
const PEOPLE = [
  { id: 'gaspar', name: 'Gaspar', role: 'Clerk of the customs, melting', building: 'marsa', look: firangi({ coat: 0x5a4a5e, hatStyle: 'brim' }), lines: [
    { t: 'I asked for a post by the sea. They were very kind about it.' },
    { t: 'A Persian has written that the bones boil here in the marrow, and that a knife melts in its sheath. That is exaggerated. It is only the handle.' },
    { t: 'English? I am going to write "Fleming". It is too hot for a war.' } ] },
  { id: 'rashid', name: 'Rashid', role: 'Says the poem', building: 'pilots', look: arab({ coat: 0xf4efe0, trim: 0x6a2430, hair: 0x8a8378 }), lines: [
    { t: 'The Portuguese have paper. When their ship sinks, they no longer know the way. If mine sinks, I swim, and say it to myself aloud.' },
    { t: 'Yamin is right, yasar is left. If I shout "nazzil", then let the sail down, and do not ask me why. By then you will see why.' },
    { t: 'In August, when the big waves are tired, we go. In April we go as well. Those who go in January would like to see Africa.' } ] },
  { id: 'nasir', name: 'Nasir', role: 'Sells horses to people with boats', building: 'suq', look: arab({ coat: 0x2f5f8a, build: 'broad', hatStyle: 'cap', hat: 0xb5402f }), lines: [
    { t: 'In India the horses die of the food. They give them boiled mutton. So I sell the same king the same horse every year. It is a very good trade, and very sad.' },
    { t: 'You must try this date. And this one. No, that one you must buy now, you have bitten into it.' } ] },
  { id: 'moza', name: 'Moza', role: 'Mistress of the only cool room', building: 'sath', look: arab({ dress: 0x2b2622, coat: 0x2b2622, beard: 'none', hatStyle: 'hood', hat: 0x6a2430 }), lines: [
    { t: 'The Turks came with a very old admiral, who drew maps. He took the fort, and everything that was in it, and then he sailed home, and they cut off his head. He had drawn America, they say. It did not help him.' },
    { t: 'You can always tell a Portuguese by the fact that he walks on the sunny side of the street.' } ] },
  { id: 'salma', name: 'Umm Salma', role: 'Roasts, pounds, pours', building: 'qahwa', look: arab({ dress: 0x8a5a2e, coat: 0x8a5a2e, beard: 'none', hatStyle: 'hood', hat: 0xe0a83a }), lines: [
    { t: 'The first cup is for the guest, the second for the pleasure, the third for the sword. After that one stops.' },
    { t: 'In your country they do not have it at all? What do people do there in the mornings?' } ] },
];
const cup = craft('qahwa', 'poured', { label: 'Drink with the captains', title: 'The third cup', icon: 'cup', hint: 'Nobody tells you how it stops', check: { skill: 'wits', study: 'folk', dc: 12, past: 'merchant', lean: 'curious' }, gift: 'coffeecup', learn: ['folk', 3],
  win: 'She pours, you drink, she pours. It is black, and tastes of smoke, cardamom, and being wide awake. After the third cup you see that your neighbour shakes his from side to side, twice, before he gives it back. You do the same. The whole bench nods. "He has eyes", says Umm Salma, and lets you keep the cup.', lose: 'She pours, you drink, she pours. It would be impolite to say no. After the eleventh cup you can hear the donkeys thinking. You will not sleep until Thursday. Come back tomorrow, says Umm Salma. You say that you will certainly still be up.',
  after: { label: 'Three cups, and shake it', hint: 'As one does', title: 'Three cups', text: 'One for the guest, one for the pleasure, one for the sword. You shake the cup. You have been told by three captains where the wind is going to be next week, and all of them were right.' } });
export const MUSCAT = {
  id: 'muscat', name: 'Muscat', theme: 'shore', speech: 'arabic', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'Black rocks without a blade of grass, as sharp as broken glass, and between them a harbour like a drawer that somebody has pulled open. On the left there is a fort, and on the right another one, and in the middle a small white town, holding its breath. The heat comes out to meet you, lays a hand on your chest, and asks what you want here.',
    again: ['The heat has kept your place for you.', '"Still a Fleming?" asks Gaspar, and is already writing it.'],
    towed: 'A galley tows you in. The rowers sing. Gaspar writes "Fleming, damp".',
    marsa: 'The water is as green as a bottle. Ships\' names have been painted on the rocks, in white, in eleven kinds of writing. Everybody who has come here wanted somebody to know about it.',
    pilots: 'Seven men sit on the wall, in seven degrees of white. One of them is saying something, without any expression, line by line, and the others move their lips.',
    suq: 'The lane is so narrow that a mat covers it from roof to roof. Below it is dark, and smells of incense, dates and horses. Something with a bell on it would like to get past.',
    sath: 'A square tower stands on the roof, open at the top on all four sides. Below it there is a room, and in the room there is a wind. You would not have thought it possible.',
    qahwa: 'A corner, a mat, a small fire. A woman is pounding something in a brass mortar, and she does it in time, so that the whole street knows: now.',
  },
  market: { flag: 'portugal', sells: { dates: 1, copal: 0.3, coir: 0.4, incense: 0.6, coffee: 0.5 }, guests: ['pearls'], wants: ['tin', 'broadcloth', 'pepper', 'calico', 'copper'], greet: 'Sit down. No, further into the shade. Now, what have you brought me from the country where it rains?' },
  tells: ['saltisland', 'starstring', 'tearsgate', 'dragontrees', 'spicecape'],
  idle: ['"It was hotter when my father was young", says somebody. Nobody has the strength to contradict him.', 'A sentry on the fort calls the hour. The sentry on the other fort calls a different one.', '"There goes one who wants to be in Goa before the rains", says Rashid, and looks after a sail. "He wants to."'],
  choices: { pilots: bench('india'), qahwa: cup },
  goal: (T) => (!T.G.pilot() && !T.s.monsoon.crossings ? { text: 'From here, too, one can cross to India. Sit down with the captains', building: 'pilots' } : !T.w.poured ? { text: 'Something black is being drunk at the corner', building: 'qahwa' } : null),
};
