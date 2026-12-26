/**
 * Achievements, only hard ones, after the long lists of the grand strategy games. Each gives an honour: a title that the captain may wear, and
 * that stands on the last page. The list tells the goal and never the way to it. Rules: ../honours.js, which is also where each `is` gets its facts.
 *   { id, name, goal, title: the honour, icon, grade: 1 hard, 2 very hard, 3 beyond reason,
 *     is(f): earned?  or  of(f): [done, all] for those that can be counted, secret: what stands there instead of the goal until it is earned }
 * To add one, add an entry; the list, the title and the last page follow by themselves.
 */
import { TUNE } from './tuning.js';

const N = TUNE.honours;
export const GRADES = ['', 'Hard', 'Very hard', 'Beyond reason'];

export const HONOURS = [
  // ---- the world
  { id: 'elcano', grade: 2, icon: 'globe', name: 'Primus Circumdedisti Me', goal: 'Sail right round the world, and come home to London.', title: 'Circumnavigator', is: (f) => f.trail.laps > 0 },
  { id: 'cavendish', grade: 3, icon: 'wind', name: 'Hold My Astrolabe', goal: `Go round the world, from London to London, in less than ${N.lap / 365} years.`, title: 'Swiftest Round the World', is: (f) => f.trail.best != null && f.trail.best < N.lap },
  { id: 'haybarge', grade: 3, icon: 'boat', name: 'Eighty Loads of Hay', goal: 'Go round the world in a Thames hoy, or something smaller, all the way.', title: 'Admiral of the Hay Barges', is: (f) => f.trail.barges > 0 },
  { id: 'orbis', grade: 2, icon: 'chart', name: 'The World Is Not Enough', goal: `Sail the waters of every map that there is within ${N.maps / 365} years of the first morning.`, title: 'Opener of the Seas', of: (f) => [f.maps, f.allMaps], by: N.maps },
  { id: 'harbours', grade: 2, icon: 'anchor', name: 'A Tavern in Every Port', goal: 'Walk ashore in every harbour that there is.', title: 'Friend of Every Harbour', of: (f) => f.harbours },
  { id: 'rivers', grade: 2, icon: 'wave', name: 'As Far as the Water Goes', goal: 'Sail up every great river until no ship can go further.', title: 'Pilot of the Great Rivers', of: (f) => f.rivers },
  // ---- discovery
  { id: 'wonders', grade: 1, icon: 'urn', name: 'Herodotus Had a List', goal: 'See all seven wonders of the ancient world.', title: 'Keeper of the Seven Wonders', of: (f) => f.wonders },
  { id: 'riddles', grade: 2, icon: 'star', name: 'Did Not Look It Up', goal: 'Draw every page that has five stars.', title: 'Master of Riddles', of: (f) => f.riddles },
  { id: 'noah', grade: 3, icon: 'bird', name: 'Noah\'s Clerk', goal: 'Draw every living creature.', title: 'Clerk of the Ark', of: (f) => f.creatures },
  { id: 'rutter', grade: 3, icon: 'book', name: 'It Belongs in the Rutter', goal: 'Leave no page of the Rutter blank.', title: 'Author of the World', of: (f) => f.pages },
  { id: 'strange', grade: 2, icon: 'lantern', name: 'The Back Room', goal: 'Bring seven strange things to one table, and hear what they are.', secret: 'Nobody can tell you what this is. Somebody in London would like to.', title: 'Opener of the Strange Road', is: (f) => f.strange },
  // ---- learning
  { id: 'babel', grade: 2, icon: 'speech', name: 'Babel, Put Right', goal: `Be fluent in ${N.tongues} languages.`, title: 'Voice of All Nations', of: (f) => [Math.min(f.tongues, N.tongues), N.tongues] },
  { id: 'scholar', grade: 2, icon: 'quill', name: 'Nothing Left to Teach', goal: 'Bring every study as far as it goes.', title: 'Doctor of All Sciences', of: (f) => f.studies },
  { id: 'three', grade: 2, icon: 'adventure', name: 'Master of Three Trades', goal: 'Reach the highest level in adventure, trade and battle.', title: 'Complete Captain', of: (f) => f.levels },
  { id: 'papers', grade: 3, icon: 'letter', name: 'A Drawer Full of Papers', goal: 'Master every profession of all three guilds.', title: 'Grand Master of the Guilds', of: (f) => f.professions },
  // ---- courts
  { id: 'courts', grade: 1, icon: 'fame', name: 'Knighted Until It Hurts', goal: 'Be honoured by every noble patron.', title: 'Knight of Four Courts', of: (f) => f.nobles },
  { id: 'dynasty', grade: 1, icon: 'castle', name: 'Salt in the Blood', goal: 'Hold a barony, with a house by the sea and three people under its roof.', title: 'Founder of a Dynasty', is: (f) => f.dynasty },
  { id: 'peace', grade: 2, icon: 'leaf', name: 'Somehow, Everybody\'s Friend', goal: 'Be one of their own to all six governments at the same time.', title: 'Peacemaker of Europe', of: (f) => f.friends },
  { id: 'turncoat', grade: 2, icon: 'flag', name: 'Two Flags in One Sea-Chest', goal: 'Do all that the highest office asks, for two governments that hate each other.', title: 'Servant of Two Crowns', is: (f) => f.turncoat },
  // ---- money
  { id: 'tycoon', grade: 2, icon: 'merchants', name: 'Too Big to Sink', goal: 'Own a great company, and every single share of it.', title: 'Prince of Merchants', is: (f) => f.tycoon },
  { id: 'gold', grade: 2, icon: 'coin', name: 'A Small Mountain of Gold', goal: `Have ${N.gold.toLocaleString('en-GB')} crowns, in the purse and at the bank.`, title: 'Golden Captain', of: (f) => [Math.min(f.gold, N.gold), N.gold] },
  // ---- guns
  { id: 'scourge', grade: 1, icon: 'pirate', name: 'Nobody Left to Fight', goal: 'Beat every pirate who has a name.', title: 'Scourge of the Pirates', of: (f) => f.villains },
  { id: 'sling', grade: 3, icon: 'swords', name: 'A Stone and a Sling', goal: 'Beat Black Sorley, from the deck of a balinger.', title: 'Giant-Killer', is: (f) => f.sling },
  { id: 'gentle', grade: 2, icon: 'hand', name: 'A Harsh Word at Most', goal: `Reach ${N.gentle.fame.toLocaleString('en-GB')} fame with no more than ${N.gentle.wins} fights won.`, title: 'Gentle Captain', is: (f) => f.fame >= N.gentle.fame && f.wins <= N.gentle.wins },
  // ---- a life
  { id: 'lives', grade: 1, icon: 'health', name: 'Nine Lives, Give or Take', goal: `Come back from the edge of death ${N.saved} times.`, title: 'Unsinkable Captain', of: (f) => [Math.min(f.saved, N.saved), N.saved] },
  { id: 'patience', grade: 2, icon: 'moonstar', name: 'Just a Little More Patience', goal: `Live to be ${N.age}.`, title: 'Ancient Mariner', is: (f) => f.age >= N.age },
  { id: 'dozen', grade: 3, icon: 'shield', name: 'Leave Some for the Others', goal: `Earn ${N.dozen} of these honours in one life.`, title: 'Glory of the Age', of: (f) => [Math.min(f.won, N.dozen), N.dozen] },
];
export const honourById = Object.fromEntries(HONOURS.map((x) => [x.id, x]));
