/**
 * What can happen to a captain: sicknesses, wounds, scars, age, and what is written at the end. The numbers are in tuning.js, under life.
 * To add a sickness, add an entry to ILLS. The rules, the panels and the last page follow.
 */
import { dateOf } from '../calendar.js';

/** How old and how tough, by the captain's past. */
export const BODY = { fisher: { age: 20, hardy: 2 }, scholar: { age: 23, hardy: 0 }, privateer: { age: 24, hardy: 2 }, merchant: { age: 22, hardy: 0 }, warrener: { age: 21, hardy: 1 }, player: { age: 25, hardy: 1 } };

/** Years give and take: a bonus on a skill from an age on. The last one that has been reached counts. */
export const YEARS = {
  wits: [[40, 1], [55, 2]], tongue: [[45, 1], [60, 2]],
  eyes: [[50, -1], [62, -2]], nerve: [[55, -1], [66, -2]], hand: [[58, -1], [68, -2]],
};

/** Years when the plague was in London. */
export const PLAGUE_YEARS = [1592, 1593, 1603, 1609, 1625, 1636];
const summer = (m) => m >= 5 && m <= 9, winter = (m) => m === 10 || m === 11 || m <= 1;

/**
 * w: { sea, month, year, fresh: days since fresh food, out: days since London, tired: 0-100, hungry, crowded, storm, wet, marsh }
 *   p(w)   chance in a day that it comes near the captain; a save against dc(w) keeps it off
 *   hurt   the die of health lost on a day when the save fails
 *   need   good days that end it. cure(w): ended at once by something else
 */
export const ILLS = {
  scurvy: { name: 'Scurvy', of: 'of scurvy', icon: 'food', hurt: 2, need: 99, dc: (w) => Math.min(16, 6 + Math.floor((w.fresh - 14) / 8)), p: (w) => (w.sea && w.fresh > 10 ? Math.min(0.5, (w.fresh - 10) * 0.05) : 0), cure: (w) => w.fresh < 2,
    text: 'You bite into an apple, and leave a tooth in it. Then you remember that there are no apples aboard. It was the table.', tip: 'Only fresh food ends it. Land at a cove and forage, or cast the nets.', better: 'Green stuff, and a great deal of it. Your teeth decide to stay.' },
  fever: { name: 'Ship\'s fever', of: 'of ship\'s fever', icon: 'flame', hurt: 6, need: 3, dc: () => 12, p: (w) => (w.sea || w.abroad ? 0.0035 + (w.tired > 70 ? 0.02 : 0) + (w.hungry ? 0.04 : 0) + (w.crowded ? 0.005 : 0) : 0.0002),
    text: 'It begins with a headache and red spots, and then the deck starts to breathe. Half the lower hammocks have it too.', tip: 'Rest helps, and so do clean water and good stores. A tired, hungry ship breeds it.', better: 'The fever breaks at dawn. You ask for soup, and are given it with some ceremony.' },
  flux: { name: 'The flux', of: 'of the bloody flux', icon: 'water', hurt: 4, need: 3, dc: () => 11, p: (w) => (w.sea ? 0.002 + (w.out > 12 ? 0.012 : 0) : 0.0004),
    text: 'The water in the last cask was green, and looked back at you. You drank it anyway. Everybody did.', tip: 'Old water carries it. Fill the casks ashore when you can.', better: 'You keep down a whole biscuit. The cook takes the credit.' },
  ague: { name: 'Marsh ague', of: 'of the marsh ague', icon: 'rat', hurt: 3, need: 3, dc: () => 11, p: (w) => (summer(w.month) ? (w.marsh ? 0.012 : w.sea ? 0 : 0.0005) : 0),
    text: 'Hot, then cold, then hot again, every second day, as regular as a clock. Essex people do not even call it an illness. They call it Tuesday.', tip: 'It lives in the marshes of the Thames in summer.', better: 'Tuesday comes, and you do not shake. Essex would be proud.' },
  lung: { name: 'Lung fever', of: 'of a fever on the lungs', icon: 'wind', hurt: 6, need: 3, dc: () => 12, p: (w) => (winter(w.month) && !w.abroad ? (w.sea ? (w.wet ? 0.02 : 0.005) : 0.0005) : 0),
    text: 'You were wet for three days and called it bracing. Now every breath has a small knife in it.', tip: 'Winter storms bring it. A sea voyage in summer is kinder.', better: 'You breathe in, all the way to the bottom. You had forgotten that there was a bottom.' },
  plague: { name: 'The plague', of: 'of the plague', icon: 'moonstar', hurt: 8, need: 3, dc: () => 14, p: (w) => (!w.sea && !w.abroad && summer(w.month) ? (PLAGUE_YEARS.includes(w.year) ? 0.0035 : 0.00006) : 0),
    text: 'There is a swelling under your arm that was not there last night. The innkeeper sees you look at it, and crosses the street, indoors.', tip: 'It is a city sickness, and worst in summer. The sea is safer in a plague year.', better: 'The swelling opens, and you live. The searchers of the dead go away, a little disappointed.' },
  rot: { name: 'Wound fever', of: 'of a wound that would not heal', icon: 'knife', hurt: 4, need: 3, dc: () => 12, p: () => 0,
    text: 'The wound was only a scratch when you got it. It is hot now, and has a smell, and the surgeon has stopped making jokes.', tip: 'It follows deep wounds. Rest and clean linen are all that anybody knows.', better: 'The surgeon sniffs, and smiles, and goes back to making jokes.' },
};
export const ILL_IDS = Object.keys(ILLS);

/** What a captain can do about a sickness. care: bonus on every save. odds: what it does to every other roll meanwhile. */
export const CARE = {
  bunk: { label: 'Keep to your bunk', lean: 'careful', care: 3, odds: -3, hint: 'You mend faster. The ship will miss you', text: 'You give your orders through the door. Some of them are carried out.' },
  deck: { label: 'Stay on deck and say nothing', lean: 'bold', care: 0, odds: -1, morale: 4, hint: 'The crew will like it. You may not', text: 'You hold the rail and look at the horizon. The crew think that you are thinking.' },
  herbs: { label: 'Brew willow bark and yarrow', needs: { study: { nature: 3 } }, care: 5, odds: -2, hint: 'You have drawn both of them', text: 'It tastes like a hedge. You have drawn that hedge. It works, and nobody will know why for two hundred years.' },
};

/** What a captain keeps from having nearly died. One of each. skill: a small change that goes with it. */
export const SCARS = [
  { id: 'leg', name: 'A stiff left leg', on: ['wound', 'storm', 'fall'], skill: { nerve: -1, tongue: 1 }, text: 'It says when rain is coming, and it is always right.' },
  { id: 'eye', name: 'One eye', on: ['wound'], skill: { eyes: -1, nerve: 1 }, text: 'The patch frightens people, so on the whole you are even.' },
  { id: 'hand', name: 'Three fingers on the left hand', on: ['wound', 'storm'], skill: { hand: -1, wits: 1 }, text: 'You have learned to count in other ways.' },
  { id: 'voice', name: 'A voice like gravel', on: ['ill'], skill: { tongue: -1, nerve: 1 }, text: 'You used to sing. The crew remember it, and do not ask.' },
  { id: 'hair', name: 'White hair', on: ['ill', 'storm'], skill: { wits: 1, hand: -1 }, text: 'It went white in one night. You look like somebody who knows things.' },
  { id: 'dream', name: 'The dream about the water', on: ['storm', 'fall', 'ill'], skill: { eyes: 1, nerve: -1 }, text: 'You sleep lightly now, and miss nothing.' },
  { id: 'rib', name: 'A rib that clicks', on: ['wound', 'fall', 'age'], skill: {}, text: 'Children like it.' },
  { id: 'chest', name: 'A short breath', on: ['ill', 'age'], skill: { craft: -1, tongue: 1 }, text: 'You let other people finish their sentences, and are thought wise.' },
];

/** Ways to come to the edge. of: how it is written afterwards. at: what stands on the panel. kind: which scars it can leave. */
export const CAUSES = {
  shot: { kind: 'wound', icon: 'swords', of: 'of a wound, in a fight at sea', at: 'A shot has come through the rail and taken a yard of oak with it, and most of the oak is now in you.' },
  board: { kind: 'wound', icon: 'swords', of: 'sword in hand, on another ship\'s deck', at: 'Somebody shorter than you has come in under your guard. It is a very short person, and a very good stroke.' },
  storm: { kind: 'storm', icon: 'wave', of: 'at sea, in a storm', at: 'The sea has come aboard, and is leaving again, and it is taking you with it.' },
  fall: { kind: 'fall', icon: 'hand', of: 'of a fall', at: 'You have come down a good deal faster than you went up. The sky is a long way off, and nobody is saying anything.' },
  mishap: { kind: 'wound', icon: 'knife', of: 'of an accident', at: 'It did not look like much when it happened. Now your boots are full, and it is not water.' },
  hunger: { kind: 'ill', icon: 'food', of: 'of hunger and thirst', at: 'There has been no water since the day before yesterday. You have started to talk to somebody who is not there, and they are losing patience.' },
  age: { kind: 'age', icon: 'moonstar', of: 'in bed, of old age', at: 'You sit down for a moment, in the afternoon, and find that you cannot think of a reason to get up.' },
  test: { kind: 'age', icon: 'book', of: 'for a reason that nobody wrote down', at: '' },
};

/** The last line, by how much the captain was known for. [fame, words] */
export const REMEMBERED = [
  [0, 'Remembered until the end of the week, in one tavern.'], [60, 'Remembered by a crew, two creditors and a dog.'], [150, 'Remembered on the river, where people still point at the wrong house.'],
  [320, 'Remembered in London for a generation. There was a song. It had nine verses.'], [600, 'Remembered in every port in England, and spelled correctly in some of them.'], [1000, 'Remembered wherever there is a chart. Half of the coast is drawn as this captain drew it.'], [1700, 'Remembered as long as ships sail.'],
];
/** What nobody of that age could be expected to do in one life. One of these stands under what was left undone, as long as there is one that was. */
export const FAR = { indies: 'The New World. It is still there, and somebody else will have to go.', round: 'The way round the earth. Drake took three years over it, and came home with one ship of five.', antarctica: 'The bottom of the chart, where the mapmakers had only drawn a question and some ice.' };

/** Ways to spend a season ashore. days and price are in tuning.js. */
export const SEASONS_ASHORE = {
  mend: { label: 'Rest and mend', icon: 'home', hint: 'All your health comes back, and any sickness is nursed', text: 'You sleep until noon, eat what is put in front of you, and learn the names of the neighbours.', log: 'Rested ashore' },
  read: { label: 'Read at Gresham College', icon: 'book', hint: 'Six notes in a field that you choose', text: 'You are the only student with a sunburned neck.', log: 'Read' },
  drill: { label: 'Practise a skill', icon: 'target', hint: 'A skill point. Each one takes a season longer than the last', text: 'You do the same thing badly every morning, until one morning you do not.', log: 'Practised' },
  river: { label: 'Pilot ships on the Thames', icon: 'anchor', hint: 'Honest money for a steady hand', check: { skill: 'hand', dc: 11, past: 'fisher' }, text: '', log: 'Piloted ships on the Thames' },
  court: { label: 'Dine out on your stories', icon: 'cup', hint: 'Fame, if they laugh in the right places', check: { skill: 'tongue', dc: 12, past: 'player' }, text: '', log: 'Dined out in London' },
};

/** What a birthday says, by age; the others pass quietly. */
export const BIRTHDAYS = { 25: 'You are twenty-five. The cook has made a cake, in the loosest sense.', 30: 'You are thirty. The ship\'s boy calls you "sir or madam", to be safe.', 35: 'You are thirty-five, which is halfway, says the Bible, and it does not say to what.', 40: 'You are forty. You make a noise when you sit down. People have begun to ask you for advice.', 50: 'You are fifty. The horizon is not as sharp as it was, and you suspect the horizon.', 60: 'You are sixty. Almost nobody on the river is. They have started to save you a chair.', 70: 'You are seventy. The parish clerk has checked twice.' };
export const yearOf = (day) => dateOf(day).year;
