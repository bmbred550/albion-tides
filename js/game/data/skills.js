/**
 * Who the captain is: six skills, a past, a temper, and the shipmates who lend a hand.
 * A check is one twenty-sided die plus the skill and whatever helps or hinders, against a difficulty (see ../dice.js).
 */
export const SKILLS = {
  eyes: { name: 'Lookout', icon: 'spyglass', text: 'Notice what other ships sail past.' },
  craft: { name: 'Fieldcraft', icon: 'fish', text: 'Read beasts, birds, weather and tracks.' },
  wits: { name: 'Learning', icon: 'book', text: 'Old books, old stones and hard questions.' },
  hand: { name: 'Seamanship', icon: 'anchor', text: 'Ropes, shoals, repairs and hard rowing.' },
  tongue: { name: 'Charm', icon: 'cup', text: 'Bargain, comfort, and lie politely.' },
  nerve: { name: 'Daring', icon: 'swords', text: 'Fight, climb, bluff, and go first.' },
};
export const SKILL_IDS = Object.keys(SKILLS);
export const MAX_RANK = 6;

/** Ranks at the start. Each past also gives an advantage (two dice, keep the better) on choices marked with it. */
export const PASTS = {
  fisher: { name: 'Fisher\'s child', skills: { hand: 2, craft: 1 }, text: 'Born in a Leigh cockle boat, during an argument. You know the sea, and it knows you.' },
  scholar: { name: 'Runaway scholar', skills: { wits: 2, eyes: 1 }, text: 'Cambridge asked you to stay. You left by the window with three books, two of them yours.' },
  privateer: { name: 'Privateer\'s hand', skills: { nerve: 2, hand: 1 }, text: 'Two years under a captain who called it trade. You still sleep with one eye open.' },
  merchant: { name: 'Merchant\'s heir', skills: { tongue: 2, wits: 1 }, text: 'Raised in Cheapside among ledgers. You can hear a false coin land in the next room, and say so in Flemish.' },
  warrener: { name: 'Gamekeeper\'s child', skills: { craft: 2, eyes: 1 }, text: 'You learned to sit still in wet grass until the wood forgot that you were there.' },
  player: { name: 'Strolling player', skills: { tongue: 1, nerve: 1, eyes: 1 }, fortune: 1, text: 'You have been a king in every barn in Kent. Your luck is good because it has had to be.' },
};

/** Three tempers, each with two ends. A choice that leans one way moves you; three steps make a trait. */
export const TEMPERS = {
  daring: { bold: { name: 'Bold', skill: 'nerve', n: 2, text: 'You go first and count afterwards.' }, careful: { name: 'Careful', skill: 'hand', n: 2, text: 'You count first, and then count again.' } },
  heart: { kind: { name: 'Kind', skill: 'tongue', n: 2, text: 'People tell you things, because you listen.' }, hard: { name: 'Hard', skill: 'nerve', n: 2, text: 'People tell you things, because you wait.' } },
  mind: { curious: { name: 'Curious', skill: 'wits', n: 2, text: 'You have never left a lid shut.' }, shrewd: { name: 'Shrewd', skill: 'eyes', n: 2, text: 'You see the price of a thing before its colour.' } },
};
export const LEANS = Object.fromEntries(Object.entries(TEMPERS).flatMap(([axis, ends]) => Object.keys(ends).map((k, i) => [k, { axis, sign: i ? -1 : 1, other: Object.keys(ends)[1 - i], ...ends[k] }])));
export const TRAIT_AT = 3;

/** The four of London. What the party needs besides, and the ten others, is in party.js. `likes` and `dislikes` are leanings: they watch what you choose. speaks: languages in which they interpret, by level (speech.js). */
export const MATES = {
  pip: { name: 'Pip', skill: 'eyes', likes: 'curious', dislikes: 'hard', join: 'Me? On a ship? I can see a farthing at forty yards, Captain. I can see one in your pocket now.', full: 'I have a berth, a blanket and a biscuit. I am never going home.', off: 'They call it eyes like a hawk, Captain. The hawk is a bit put out.', leave: 'You are not nice, Captain. I am going back to the mud, where people are nice.' },
  ned: { name: 'Old Cuttle', skill: 'hand', likes: 'careful', dislikes: 'bold', join: 'One more voyage, then. I have said that eleven times, and been right about it ten.', full: 'You will do, Captain. I have said that to two people, and the other one was a horse.', off: 'My knee says rain. The other knee is not speaking to me.', leave: 'I did not get this old by standing next to people like you, Captain.' },
  kit: { name: 'Kit Merriweather', skill: 'tongue', likes: 'bold', dislikes: 'careful', join: 'At last, a part with a boat in it! I shall be charming to everybody, and seasick in verse.', full: 'I have put you in a play, Captain. You are the one who does not die.', off: 'I could talk a lobster out of the pot. I have, in fact. It was a poor supper.', leave: 'I asked for adventure, Captain, and you have given me arithmetic. Farewell!' },
  griet: { name: 'Griet van der Zee', skill: 'wits', speaks: { flemish: 4, latin: 3, french: 2, spanish: 2 }, likes: 'kind', dislikes: 'hard', join: 'I read four languages, and I weave rope that does not break. You need both, I think.', full: 'In Antwerp I trusted nobody. It is pleasant to be out of practice.', off: 'I have been reading your charts, Captain. Who drew them? A goat?', leave: 'I have seen hard men, Captain. I crossed the sea to have no more of them.' },
};
