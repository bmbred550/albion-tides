/**
 * Naha in 1589, the harbour of the kingdom of the Lequios (Ryukyu). The streets are in js/city/naha.js.
 * Real: a small kingdom that lived by trading between China, Japan, Korea and Siam; Shuri castle on the hill above the harbour, and in it the bell "Bridge of Ten Thousand Nations" of 1458; the Chinese village of Kumemura;
 * the sanshin, with three strings and a skin of snake, and the lacquer; awamori, spirit of rice from Siam; the pottery lions. King Shō Nei came to the throne in 1589; in 1609 the Satsuma took the islands. The people are invented.
 */
import { lequio, hokkien, craft, sayings } from './east.js';
const HOUSES = {
  tomari: { name: 'The Quay of the Tribute Ships', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'aniya', kind: 'quay', stock: [[14, 'Enough as far as Nagasaki'], [30, 'Enough as far as Malacca, as in the old days']], food: 'Taro, pork, seaweed and bitter melon. "Bitter outside, bitter inside, and good for you", says the cook. The crew say that they know somebody like that.', mend: 'They copy a plank by looking at it for some time. Then it fits.', hire: 'Their grandfathers sailed to Siam and Java every year. They themselves have so far only been told about it.', hands: 'They dance when there is nothing to do, and also when there is' },
  tenbusu: { name: 'The Market of the Women', prompt: 'Go in among the baskets', icon: 'merchants', who: 'kamado', kind: 'market' },
  awamoriya: { name: 'The House of the Long Jars', prompt: 'Sit down on the veranda', icon: 'tavern', who: 'ushi', kind: 'inn', sleep: 'Three nights behind the stone wall', nights: ['The walls are of coral, and the roofs are tied down with white mortar. In the night the wind goes over it and tries every tile, one after another.', 'Somebody is playing three strings, a long way off, and somebody nearer by answers. It goes to and fro across the harbour until the moon has set.', 'A gecko on the ceiling laughs seven times. "Good", says the landlady behind the wall. "With eight it would have rained."'], listen: 'What the old people tell' },
  strings: { theme: 'yard', name: 'The House of the Three Strings', prompt: 'Look in at the maker', icon: 'speech', who: 'chotoku' },
  bell: { name: 'The Bell of Ten Thousand Nations', prompt: 'Go up to the bell', icon: 'church', who: 'scribe', kind: 'church', listen: { label: 'Read what is written on the bell', hint: 'The scribe reads it aloud', title: 'A bridge of ships', text: '"The land of the Lequios lies in the southern sea, in a good place. It has taken what is best from Korea. It is to China as the wheel is to the axle, and to Japan as the lips are to the teeth. With our ships we have built a bridge to ten thousand nations, and strange goods and treasures fill the whole land." The scribe strokes the bronze. "That was a hundred and thirty years ago", he says. "We still have the bell. Now and then a ship comes, too. Welcome."' }, box: { label: 'Strike the bell once', text: 'The beam swings, the bell answers. It is a deep, friendly note, and goes out over the harbour. Down there three people look up and wave, to be on the safe side.' } },
};
const PEOPLE = [
  { id: 'aniya', name: 'Aniya', role: 'Greets everybody. It is his office', building: 'tomari', look: lequio({ coat: 0x2f6f7a, hatStyle: 'cap', hat: 0xe0a83a, beard: 'long' }), lines: [
    { t: 'To the Chinese we say that we are the most loyal servants of China. To the Japanese we say something similar. Both are very pleased. It is a great deal of work.' },
    { t: 'We have a new king this year. He is twenty-five, and reads. The gentlemen of Satsuma have sent him a present, and a man who looked at everything very carefully.' },
    { t: 'You do not have to give up your weapons. We have looked at them. We are only going to pretend that they are walking sticks.' } ] },
  { id: 'kamado', name: 'Kamado', role: 'Carries her shop on her head', building: 'tenbusu', look: lequio({ coat: 0xb5742c, dress: 0xb5742c }), lines: [
    { t: 'The money is with the women here. The men have the honour. It is a good arrangement: one cannot lose honour in the market.' },
    { t: 'Look at my hands. The blue marks were made when I married. They say to the next world: this one has worked, let her sit down.' } ] },
  { id: 'ushi', name: 'Grandmother Ushi', role: 'Eighty-eight, and will not hear of ninety', building: 'awamoriya', look: lequio({ coat: 0x5a6a8a, dress: 0x5a6a8a, hair: 0xd8d2c6 }), lines: [
    { t: 'The jar at the back was filled when my grandmother was married. We drink one cup of it, and fill up one cup from the next jar. So it never gets empty, and never gets young.' },
    { t: 'How does one get as old as this? Eat until you are eight parts full. Have friends whom you quarrel with. And never sit down on something from which you cannot get up.' } ] },
  { id: 'chotoku', name: 'Chotoku', role: 'Makes lutes, and has trouble with snakes', building: 'strings', look: lequio({ coat: 0x7a3a3a, beard: 'moustache' }), lines: [
    { t: 'The neck is ebony. It has to be so black that one can see oneself in it. The body does not matter so much. Whoever has got money buys the neck. As with people.' },
    { t: 'In Japan the snakes are too small. They have now started to make them with cat. I say nothing to that. The cats have said something to it.' } ] },
  { id: 'scribe', name: 'Tei Do', role: 'His fathers came from Fujian, two hundred years ago', building: 'bell', look: hokkien({ coat: 0x3a4a6a, hatStyle: 'cap', hat: 0x15100d }), lines: [
    { t: 'We in Kume village write the letters to the emperor. Chinese we write like Chinese. But at home we quarrel in the speech of the islands. One can only be really angry in that.' } ] },
];
const strings = craft('strings', 'strings', { label: 'Let him show you a tune', title: 'Three strings', icon: 'speech', hint: 'He puts a horn on your finger', check: { skill: 'hand', study: 'folk', dc: 13, past: 'player', lean: 'kind' }, gift: 'sanshin', learn: ['folk', 3],
  win: 'There are only five notes in it, and one of them always comes a little later than you think. "Not on the beat", says Chotoku. "Where the wave turns round." You wait for the wave. Then it goes by itself, and out in the lane a woman puts down her basket, lifts her hands, and dances three steps, and picks up her basket again. Chotoku takes a lute down from the wall. "It has been waiting for somebody with a ship", he says. "It wants to see where the snake comes from."', lose: 'You play on the beat. A dog goes away. "In your country", asks Chotoku, carefully, "is there much marching?"',
  after: { label: 'Play with him till evening', hint: 'The lane is waiting for it', title: 'Where the wave turns round', text: 'First the children dance, then the women with the baskets, and in the end Grandmother Ushi. She is the best.' } });
const stories = sayings({ house: 'awamoriya', key: 'proverbs', speech: 'japanese', icon: 'jar', title: 'What Grandmother Ushi says', gift: null, learn: ['folk', 2], label: () => 'Drink a small cup with Grandmother Ushi', hint: 'She begins a proverb, and you have to end it', ask: 'How does it go on?', wrong: '"One might also put it like that", says Grandmother Ushi, "if one were in a hurry", and fills up your cup by exactly one drop.',
  done: { label: 'Tell her a proverb from home', hint: 'She collects them', text: '"The early bird catches the worm." She thinks about it. "And the worm?" she asks. "Did he get up early as well?" Your proverb will never again be the same.' },
  list: [['"Once we have met..."', '"...we are brothers and sisters"', ['"...we have met"', '"...it is the other man\'s turn to pay"'], '"Ichariba chode", she says. "You have come in at the door. So now you are my grandchild. Eat something."'],
    ['"If your hand wants to strike, hold it back. If your temper goes out..."', '"...pull in your hand"', ['"...go out after it"', '"...take a bigger stick"'], '"If your hand goes out, pull in your temper. And if your temper goes out, pull in your hand", she says. "Somebody made half of a whole art of fighting out of that. The other half is running away."'],
    ['"The world is a boat. If only one side rows..."', '"...one goes round in a circle"', ['"...the other side can sleep"', '"...one gets strong arms on that side"'], 'She laughs until she has to hold on to the jar. "Say that to the gentlemen in Satsuma", she says. Then she stops laughing, and looks out at the harbour for a while.']] });
export const NAHA = {
  id: 'naha', name: 'Naha', theme: 'shore', speech: 'japanese', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The water gets so clear that the ship seems to hang in the air. Then a white beach, walls of coral, red roofs with a lion on every one, and above them on the hill a castle whose walls run in curves, as if somebody had drawn them without lifting the pen. On the quay stand forty people in yellow and purple, and all of them bow at once. You look round. There is nobody behind you.',
    again: ['They bow. You bow. The mate has a stiff neck by now, but he bows best of all.', 'Aniya knows your name, and that of the mate, and that of the goat.'],
    towed: 'A long black boat with a dragon\'s head pulls you in. The rowers sing, one half the question, and the other half the answer.',
    tomari: 'On the quay stand Chinese jars, Korean jars, Siamese jars, and a cat, which has slept in all of them.',
    tenbusu: 'Two hundred women sit in rows, and each of them has a cloth, a scale and an opinion. A man is holding an umbrella over one of them. He is a captain in the king\'s guard.',
    awamoriya: 'Jars as tall as children stand along the wall, up to their shoulders in sand, and from the oldest hangs a cup that holds as much as a thimble.',
    strings: 'It smells of wood oil, and slightly of snake. The skins hang on frames in the shade, and the pattern on them looks like a chart with a great many islands.',
    bell: 'It hangs under a small red roof before the castle gate. It is as tall as a man, green, and covered with writing from top to bottom.',
  },
  market: { flag: 'ryukyu', sells: { awamori: 1, sulphur: 1, lacquer: 0.8, seacabbage: 0.6, noodles: 0.4 }, guests: ['porcelain', 'silk', 'katana', 'sappan'], wants: ['pepper', 'sappan', 'porcelain', 'ginseng', 'calico', 'tin'], greet: 'Mensore! Sit down in the shade first. One does not buy with a red face.' },
  tells: ['mantaray', 'taroko', 'teppo', 'fuji'],
  idle: ['A lion of clay lies on the roof opposite, and shows his teeth to the wind. "He is for storms", says a child. "Yours is for what?" The child means the goose.', '"Three kings used to live here, and quarrelled", says an old man. "Then there was one. Now it is quieter, but there are fewer weddings."', 'Two men are practising with their empty hands, very slowly, in a yard. When you look they are dancing.'],
  choices: { strings, awamoriya: stories },
  goal: (T) => (!T.w.strings ? { text: 'Chotoku can show you a tune with three strings', building: 'strings' } : (T.w.proverbs || 0) < 3 ? { text: 'Grandmother Ushi begins proverbs, and somebody has to end them', building: 'awamoriya' } : null),
};
