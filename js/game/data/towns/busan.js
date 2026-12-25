/**
 * Busan in 1589, the harbour in the south-east of Korea. The streets are in js/city/busan.js.
 * Real: the Japan House, where merchants from Tsushima were allowed to live, in this one harbour only since 1547; the letters that King Sejong had made known in 1446, with the shapes of the mouth in them; floors heated from below by the smoke of the
 * kitchen; ginseng, and cotton for silver; the clay figures on the roofs of palaces; pickles in buried jars (still without red pepper); in 1590 two envoys went to Hideyoshi, and came back with two opposite answers to the question whether he would
 * come. He came on 13 April 1592 (by the Korean calendar), and here. The people are invented.
 */
import { joseon, nihon, craft, sayings } from './east.js';
const HOUSES = {
  pogu: { name: 'The Harbour under the Kettle Hill', prompt: 'Speak to the harbour officer', icon: 'harbour', who: 'seo', kind: 'quay', stock: [[14, 'Enough as far as Nagasaki or Jeju'], [30, 'Enough as far as the Great Wall']], food: 'Rice, barley, dried pollack, and cabbage in jars, which talks to itself at night.', mend: 'They use nails of wood. In water these swell, and hold; iron rusts, and lets go. Your carpenter thinks about that for a whole day.', hire: 'Fishermen, who can swear in Japanese, and are polite in Korean.', hands: 'They sing while they are rowing, and one of them always weeps a little, because it belongs to the song' },
  jang: { name: 'The Fifth-Day Market', prompt: 'Go in among the white coats', icon: 'merchants', who: 'bong', kind: 'market' },
  kiwa: { name: 'The House with the Tiled Roof', prompt: 'Take off your shoes, and go in', icon: 'tavern', who: 'yun', kind: 'inn', sleep: 'Three nights on the warm floor', nights: ['The floor is warm. Underneath, the smoke of the kitchen is going for a walk to the chimney. You lie on your back like a loaf, and have never slept like this in your life.', 'Two women are beating the washing smooth with sticks, on a stone, in the house next door: tock-tock, tock-tock. Slowly it turns into a song.', 'It is raining. Somebody is making pancakes with spring onions, because it sounds like rain in the pan.'], listen: 'What Madam Yun has heard' },
  seodang: { theme: 'library', name: 'The Schoolroom', prompt: 'Sit down on the floor, at the back', icon: 'quill', who: 'master' },
  tiler: { theme: 'yard', name: 'The Maker of Roof Ghosts', prompt: 'Look in at the tiler', icon: 'urn', who: 'dol' },
};
const PEOPLE = [
  { id: 'seo', name: 'Officer Seo', role: 'Has a very tall hat, and a very small boat', building: 'pogu', look: joseon({ coat: 0x3a5a8a, hatStyle: 'brim', hat: 0x15131a, beard: 'long' }), lines: [
    { t: 'You are not in the regulations. There are Chinese, Japanese, Jurchen and people from the Lequios. I have looked under "Other". There it says: feed, and send on.' },
    { t: 'The hat is of horsehair. One can see through it. It is not there to keep out the rain, it is there so that one does not do anything hasty.' },
    { t: 'Over there is the Japan House. They have come with copper for a hundred years, and quarrelled about the weight. Now they want to have a chart of the road to Seoul. I have told them that it is muddy.' } ] },
  { id: 'bong', name: 'Pedlar Bong', role: 'Knows every pass, and what is sold behind it', building: 'jang', look: joseon({ coat: 0xe6dcc4, hatStyle: 'brim', hat: 0xd8c48a, beard: 'short' }), lines: [
    { t: 'I found a ginseng root of ninety years. I had dreamed of my grandfather, and he pointed. One calls out "simmani!" when one sees it, and lies down flat on one\'s face. So that it does not run away.' },
    { t: 'Why do we all wear white? Some say, because we are mourning for some king or other. Some say, because it is pure. My wife says: because I do not have to wash it.' } ] },
  { id: 'yun', name: 'Madam Yun', role: 'Looks out at the harbour, from a very warm floor', building: 'kiwa', look: joseon({ coat: 0x5a6a7a, dress: 0x5a6a7a, hair: 0x8a8378 }), lines: [
    { t: 'Have you eaten? No? Sit down. Yes? Then sit down and eat a little more.' },
    { t: 'There are too many ships over there. My grandson counts them for me. He is seven, and says: grandmother, those are not for fish.' },
    { t: 'On my roof there are five figures: a monk, a monkey, a pig, and two of whom nobody knows any more. They keep the ghosts away. Against people they only look.' } ] },
  { id: 'master', name: 'Schoolmaster Heo', role: 'Teaches the wrong letters to the wrong people', building: 'seodang', look: joseon({ coat: 0xf6f2e6, hatStyle: 'brim', hat: 0x15131a, beard: 'long', hair: 0x8a8378 }), lines: [
    { t: 'The scholars call them the letters of the women. They are ashamed of them. Their mothers write to them in it every week, and they read it, and weep, and answer in Chinese.' },
    { t: 'The king himself sat up over it, with bad eyes. "The people want to say something, and cannot", he wrote. "I am sorry for that. So I have made twenty-eight letters." Do you know of another king who was sorry about spelling?' } ] },
  { id: 'dol', name: 'Dol', role: 'Tiler. The ghosts do not come to him', building: 'tiler', look: joseon({ coat: 0xb08a68 }), lines: [
    { t: 'They have to be ugly, but not wicked. A ghost sees one and thinks: here somebody already lives. Then he goes next door.' },
    { t: 'In the Japan House they have ordered no tiles this spring. If one means to stay one mends one\'s roof. I have only noticed it. I am a tiler.' } ] },
];
const ghost = craft('tiler', 'ghost', { label: 'Knead a roof ghost', title: 'Ugly, but not wicked', icon: 'urn', hint: 'The clay is cold', check: { skill: 'hand', study: 'folk', dc: 13, past: 'player', lean: 'curious' }, gift: 'roofdog', learn: ['folk', 3],
  win: 'First you give him teeth, and he is wicked. Then you give him a belly, and he is harmless. Then you happen to think of the cook, early in the morning, when somebody has been at the sugar. Your thumb does the rest. Dol takes a step back. "Yes", he says. "He would not come in there, and I would not either." He puts him into the kiln, on the best place, and in the evening you carry him home, still warm.', lose: 'He has become rather sweet. Dol turns him round, and round again. "A ghost will want to take that one home", he says, and kneads him back into the lump, with an apology.',
  after: { label: 'Look at the roofs with Dol', hint: 'From the wall one sees them all', title: 'A whole town of them', text: 'They sit up there in rows, against the evening sky, and look out to sea. "What are they waiting for?" you ask. "That is what they are for", says Dol. "So that we do not have to."' } });
const letters = sayings({ house: 'seodang', key: 'letters', speech: 'korean', icon: 'quill', title: 'A wise man needs a morning', gift: null, learn: ['tongues', 3], label: () => 'Learn a letter among the children', hint: 'They have made room for you. You are blocking the light', ask: 'What do you answer?', wrong: 'Eleven children hold their hands before their mouths. Schoolmaster Heo looks at the sky. "Ten days", he murmurs. "The king said ten days."',
  done: { label: 'Read something aloud', hint: 'They have chosen it for you', text: 'You read, syllable by syllable: "The cap-tain is too large for the bench." You have read it without a mistake, and only then do you understand it. The applause is enormous.' },
  list: [['Schoolmaster Heo draws a corner, open below: ㄱ. "That is g", he says. "Say it: g, g. And now tell me what I have drawn there."', '"The tongue, as it lies in my mouth"', ['"A corner of a house"', '"A gallows"'], '"The tongue, seen from the side!" he cries. "The letter looks like what one does when one says it. Forty thousand signs have the others, and not one of them looks like a tongue."'],
    ['He draws a square: ㅁ. "That is m. Say it. What do your lips do?"', '"They shut. It is a mouth"', ['"They whistle. It is a window"', '"They laugh. It is a box"'], '"A mouth. Mmm. And with that one can write the first word of all children", he says. A small girl at the front has already written it: eomma. She holds it up. It means mother.'],
    ['He draws a long line, a short line, and a dot. "These are the vowels. One lies, one stands, and one is round. What can that be?"', '"The earth, man, and the sky"', ['"A bed, a post, and a plate"', '"Asleep, awake, and drunk"'], 'He is silent for a moment. "Earth, man and sky", he says. "With these three one can write down everything that anybody has ever said. A king thought of it, so that a peasant could complain about a judge." He wipes his spectacles for a long time.']] });
export const BUSAN = {
  id: 'busan', name: 'Busan', theme: 'shore', speech: 'korean', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A hill like an upturned kettle, a low wall, roofs of straw like mushrooms, and among them a few of grey tile with wings. On the shore stand people in white, a whole crowd of them, like birds. One of them has a hat through which one can see the sky. He opens a book, turns over the pages, comes to the end, begins again. At last he shuts it. "Have you eaten?" he asks. It seems that this was not in the book.',
    again: ['Officer Seo has entered you, under "Other". There you are quite alone.', 'More sails are standing off the Japan House than last time. Nobody mentions it.'],
    towed: 'Four boats with straw sails bring you in. On shore somebody has already begun to boil something.',
    pogu: 'Bales of cotton, copper bars, and nets with floats of gourd. An old man is mending one, and has a pipe that is longer than his arm. There is nothing in it. It helps him to think.',
    jang: 'Every fifth day there is a town here, and in between there is a field. Today it is a town: hats, horses, brass bowls, rice cakes, and a man who is balancing all of it on his back.',
    kiwa: 'Low rooms round a yard, and in the yard forty brown jars, sorted by size, like a family. Doors of paper. The floor is of oiled paper, too, as yellow as honey, and it is warm.',
    seodang: 'Eleven children are rocking to and fro and reading aloud, all at once, and each of them something different. It sounds like a pond.',
    tiler: 'From the shelves they are all looking at you: monkeys, lions, something with horns, something with your mate\'s nose.',
  },
  market: { flag: 'korea', sells: { ginseng: 0.9, mulberrypaper: 1, seacabbage: 0.9, rice: 0.8 }, guests: ['iwamisilver', 'katana'], wants: ['pepper', 'silk', 'sappan', 'iwamisilver', 'sulphur', 'porcelain', 'wine'], greet: 'Have you eaten? So have I. Then let us get on with it.' },
  tells: ['jejudivers', 'dragonhead', 'fuji', 'turtleship'],
  idle: ['Two old men are playing chess. The king is called "palace", and may not leave it. "Like ours", says one of them, and looks round.', '"They want to borrow our road, to go to China", says a pedlar. "I have never yet had a road back that I had lent."', 'Someone is singing over the hill, in a voice that has a crack in it, on purpose. People have put down their baskets.'],
  choices: { tiler: ghost, seodang: letters },
  goal: (T) => (!T.w.ghost ? { text: 'Dol makes ghosts for roofs. One may help', building: 'tiler' } : (T.w.letters || 0) < 3 ? { text: 'One can learn the letters of Korea among the children', building: 'seodang' } : null),
};
