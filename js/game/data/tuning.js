/**
 * The numbers that shape how the game plays, in one place. Change them here, not in the modules.
 * Content (names, texts, places, prices of single things) lives in the other files of this folder.
 */
export const TUNE = {
  day: { sea: 50, city: 360 },                  // seconds in a day: at sea, on foot in London
  start: { gold: 90, debt: 500, food: 9, water: 9, crew: 8, morale: 75, hour: 0.35 },
  sea: {
    cruise: 2.45,                               // ship speed outside battle is multiplied by this
    eventGap: 0.9, eventRate: 1.6,              // days between two events, and chance per day after that
    foodPerHand: 0.1,                           // casks for each sailor and day; the same for water
    wage: 0.5,                                  // crowns for each sailor and day
    diversionGap: 0.6, taleChance: 0.3,         // days between two strange sails, and how often one is an adventure
  },
  dice: {
    fortune: 2, maxFortune: 5, maxUneasy: 3, points: 2,
    near: 2, pityAfter: 2, pity: 3,             // a near miss; after so many failures the next roll gets a bonus
    rerolls: 2, mate: 2, friend: 3, friendAt: 5, leaveAt: -3,
  },
  /** What a find is worth, by how far away it is (the rank of the sight). */
  find: [null, { fame: 8, xp: 30, gold: 40 }, { fame: 14, xp: 55, gold: 95 }, { fame: 22, xp: 85, gold: 170 }, { fame: 36, xp: 130, gold: 290 }],
  search: { radius: [0, 155, 185, 215, 245], creature: 130 },
  hidden: { hold: 0.7, night: 0.16, retry: 0.8, again: 0.3, clue: 2, clues: 3 },   // see secrets.js
  study: {
    ranks: [0, 1, 3, 5, 8, 11, 15, 19, 24, 29, 35],   // notes needed for each rank, 0 to 10
    find: 1, great: 2, check: 1, name: 1,       // notes for an ordinary find, a hidden one, a won roll that used the field, a name worked out
    lesson: { gold: 20, more: 12, notes: 2, days: 0.5 },   // more: for each rank already held
    paid: [0.4, 0.7, 1],                        // share of the Library's price for a thing seen, half known, and rightly named
    namer: { rank: 5, gold: 18 },               // Dr Bewick can name what needs no more than this rank, for so much a rank
  },
  speech: {
    levels: [0, 2, 6, 12, 20, 30],              // points for each level of a language, 0 to 5. The level goes on the dice
    use: 1, win: 2, faster: 0.1,                // points for hearing or trying it, and for a roll won with it; faster: for each rank in Linguistics
    lesson: { gold: 24, more: 16, points: 2, days: 0.5, upto: 2 },   // lessons only go up to this level
    chat: 2,                                    // the level at which a foreign master tells you the news
  },
  work: {
    active: 4, refresh: 1.5,
    board: { adventurers: 4, merchants: 2, admiralty: 2 },   // exploring comes first, so its board is the longest
    seeks: 2,                                   // sealed letters on the adventurers' board at one time
  },
  pirates: { base: 0.09, danger: 0.03, rest: 2.4, restLater: 1.1, bigAt: 3, hugeAt: 7 },
  gunner: { dc: 11, hull: 0.24, crew: 0.12 },   // a fight left to the master gunner: one roll, and what losing it costs
};
/** For tests and experiments: overlay some numbers. */
export const tune = (o, on = TUNE) => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && !Array.isArray(v)) tune(v, on[k] ||= {}); else on[k] = v; };
