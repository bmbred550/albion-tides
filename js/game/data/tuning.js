/**
 * The numbers that shape how the game plays, in one place. Change them here, not in the modules.
 * Content (names, texts, places, prices of single things) lives in the other files of this folder.
 */
export const TUNE = {
  day: { sea: 50, city: 360 },                  // seconds in a day: at sea, on foot in London
  start: { gold: 90, debt: 500, food: 9, water: 9, crew: 8, morale: 75, hour: 0.35 },
  sea: {
    cruise: 2.45,                               // ship speed outside battle is multiplied by this
    hull: 9,                                    // knots. Beyond it only a quarter of what wind and canvas add still counts: no hull of the time is faster than 10 or 11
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
  rowen: true,   // a link to the test captain in the Settings (data/rowen.js)
  stars: { pay: [0, 0.8, 1, 1.2, 1.45, 1.6] },   // what the Library pays for a page, by its stars (stars.js)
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
  /** How hard a captain is to kill. See life.js and data/life.js. */
  life: {
    from: 3,                                    // the step of the opening story from which a captain can fall ill, or die
    health: 10, perLevels: 4, leastHealth: 4,   // most health at the start, a point more for so many career levels, and never less than this
    mend: { sea: 0.1, shore: 0.15, nursed: 1 }, // health that comes back in a day
    bold: 4, badly: 5,                          // a bold deed that fails by so much costs a die of health
    splinter: 0.1, splinterDie: 4,              // for each ball that strikes the ship: chance and die
    boardDie: 6, wonBoard: 0.4, lostDie: 8,     // leading boarders: die when thrown back, chance of a scratch when not; and a lost battle
    rot: { from: 5, p: 0.25 },                  // a wound of so much health may turn bad
    save: 10, turns: 3, mateHelps: 2, abed: 3,  // the rolls at the edge: difficulty, successes or failures that end it, a shipmate's help, days below deck after it
    sickly: 1,                               // all chances of falling ill are multiplied by this
    maxScars: 5, immune: 3,                     // what a sickness that was lived through gives against the next one
    old: { from: 45, dc: 7, each: 2 },          // from this birthday on, a save every year: difficulty, and one more for so many years
    refit: { least: 35, perDay: 3, most: 80 }, // days in dock after a voyage
    layUp: { least: 10, perDay: 3, most: 45 },  // the same in any other port, where the yard is in less of a hurry to be admired
    season: { days: 90, price: 40, notes: 6 },
    nurse: { price: 3, most: 60 },              // crowns a day at St Bartholomew's
    lastPageStars: 5,                           // the last page tells again only of the finds with this many stars or more
    testEnd: true,                              // the button in Settings that ends a life at once, for testing. Set to false to take it away
  },
  /** The crossing (west.js, data/west.js). */
  west: {
    gloom: 1.3,                                 // morale lost in a day out of sight of land, on top of the usual
    harder: { south: 4, north: 8, home: 7 }, harsh: 1.7,    // added to what every roll needs; what a loss of hull or morale is multiplied by
    mutiny: 14, sinking: 0.17,                  // morale, and part of the hull, at which the crew want to go home
    winter: 2,                                  // taken off every roll from October to February
    vinland: 24,                                // days of water, fish and grapes to be had there
    back: 0.7, lesson: 4,                       // how long the way back takes, next to the way out; what a failed try teaches
    reward: { out: { fame: 160, xp: ['adventure', 900], fortune: 2 }, home: { gold: 1500, fame: 240, xp: ['adventure', 1200], fortune: 2 } },
  },
  /** The way to Africa (data/south.js), by the same rules, and meant to be the gentle one. */
  south: { gloom: 0.5, harder: {}, harsh: 1, mutiny: 7, sinking: 0.1, winter: 0, back: 0.5, lesson: 2, reward: { out: { fame: 60, xp: ['adventure', 400], fortune: 1 }, home: { gold: 400, fame: 80, xp: ['adventure', 500], fortune: 1 } } },
  /** The monsoon sea (data/east.js). What the season and the pilot do is in data/monsoon.js. */
  monsoon: { gloom: 0.55, harder: {}, harsh: 1, mutiny: 7, sinking: 0.1, winter: 0, back: 0.5, lesson: 3, reward: { out: { fame: 120, xp: ['adventure', 700], fortune: 2 }, home: { gold: 600, fame: 90, xp: ['adventure', 600], fortune: 1 } } },
  /** Over the Isthmus of Panama (data/isthmus.js, where the season and the language are). */
  isthmus: { gloom: 0.5, harder: {}, harsh: 1, mutiny: 7, sinking: 0.1, winter: 0, back: 0.5, lesson: 2, reward: { out: { fame: 120, xp: ['adventure', 700], fortune: 1 }, home: { fame: 50, xp: ['adventure', 400] } } },
  /** Over the Drake Passage (data/antarctic.js). */
  antarctic: { gloom: 0.5, harder: {}, harsh: 1.15, mutiny: 7, sinking: 0.1, winter: 0, back: 0.5, lesson: 3, reward: { out: { fame: 140, xp: ['adventure', 900], fortune: 1 } } },
  /** Over the Pacific (data/pacific.js, where the season and the language are). */
  pacific: { gloom: 0.45, harder: {}, harsh: 1, mutiny: 7, sinking: 0.1, winter: 0, back: 0.5, lesson: 3, reward: { out: { fame: 80, xp: ['adventure', 600], fortune: 1 } } },
  santiago: {
    most: 12, close: 7, forget: 4,              // how many people can notice an English ship, when it becomes official, and days for one of them to forget
    paper: 40, gift: 60, fine: 40,              // days that the lieutenant's paper holds; crowns
    dc: { story: 13, licence: 14, guard: 13, run: 12, register: 14 },
    limes: 8, fame: 18,                         // days that limes keep; for bringing Antón away
  },
  amsterdam: {
    pile: 0.12, dc: { piles: 14, stones: 13 },  // harbour money for each cask that she can hold; counting the piles, and reading the gravestones
    page: 0.3, far: 0.6, shame: 0.67, xp: 8,    // what the chart shop gives for a copy, as a share of the Library's price; for a page of the New World; after a betrayal
    sheet: 60, title: 25, sight: 0.1,           // crowns if there is nothing left to show, fame, and how much further the pilot-book lets you see
    lesson: 20, organ: 5, yard: 0.85,           // crowns; days until the organist plays again; the shipyard's price beside London's
    plates: 60, cloak: 90, fame: 14,
    call: 8,                                    // pages found before anybody in London mentions the place
  },
  market: {
    drift: 9, swing: 0.13,                                     // days in which a price wanders from one value to the next, and how far
    news: { every: 24, often: 0.62, least: 9, more: 9 },       // something may happen in a town every so many days, how often it does, and how long it is felt
    least: 0.5, most: 1.8,                                     // what the time of year and the news can do to a price between them
    guest: 0.3, deal: 10, stubborn: 0.05,                      // the store of a good that is only passing through; days for which a bargain holds, and until news may be asked for again
  },
  town: { fee: 0.1, room: 0.9, round: 10, listen: 5, box: 5, lesson: 20, yard: 0.9, dc: 13 },  // every town of data/towns: harbour money for each cask she can hold; an inn for each hand; a round; days between concerts; the poor box; an hour of the language; the yard's price beside London's; reading old stones
  patrons: {
    step: 5, offers: 3, stale: 60,              // chapter of the story from which anybody pays for anything; ventures on the table; days until there are others
    wait: 10, again: 20, dc: 15,                // days after a bad first talk with a noble, with a merchant; the first talk without a name
    money: { 3: 260, 4: 480, 5: 800, cross: 900 }, far: 1.5, merchant: 1.25, trust: 0.05,  // crowns by the stars of the find; beyond Europe; from a merchant; more for each point of trust, up to ten
    term: 240, farTerm: 420, grace: 240, drop: 2, back: 0.9, sulk: 90, taken: 4,   // days, days beyond Europe, days until a ship is fetched home; trust lost, and the part of the money, when it is given up
    fame: [15, 12], crossFame: 80, half: 0.5,   // for a noble: fame, and fame for each star; what is left of the thanks when late
    pay: 0.5, days: 30, fleet: { noble: ['pinnace', 'barque', 'surveyor', 'race'], merchant: ['pinnace', 'flyboat', 'barque', 'surveyor'] }, at: [0, 3, 6, 10], keep: 0.8,   // merchants' thanks as a part of the money; stores in a lent ship; what is lent at which trust; the price of keeping her
    tale: 30, friend: 3, honour: 8, kin: 5, seat: { trust: 10, gold: 2500, fame: 60 }, barony: { trust: 16, fame: 150 },
    seed: 500, stakes: [0.15, 0.25, 0.35], floor: 1000, month: 12, will: 300,   // what a merchant puts in at least; the share for it after a very good, a good and a poor talk; what a company is worth with nothing in it, how many months of income count, and each venture done
    post: { base: 10, per: 260, most: 24, far: 30, cost: [9, 11, 13] }, posts: 2, idle: 360,   // income of an agent in thirty days, by distance; the price of each step in months; agents at first; days after which the books stop filling
    share: 90, buyback: 1.25, bad: 0.12, good: 0.12, put: 200,
  },
  /** Professions and governments (careers.js). */
  careers: {
    master: [100, 350, 900, 1500], aside: 0.5, keep: 0.35,   // experience that teaches a profession, by its tier; what experience from outside it is worth later; the part of a mastered one that stays
    least: -30, watched: -10, fine: 400, show: 10, showGreat: 45,   // trust: the least there is, where doors close, what opens them again, and where the two offices are first spoken of
    pass: 45, taken: 8, letter: 15,   // trust at which the officers of a crown let the captain pass; what it loses for a ship of theirs; the fame that a letter of marque gives back
    leave: 8, rival: 15, friend: 8, caught: 6, sold: 180,    // trust lost by leaving, and with the rivals by signing; what an honoured patron is worth; for a broken seal; crowns for a secret
    fresh: 20, goodsWorth: 420, retry: 6, council: 60,       // days until other errands lie on the table; crowns; days until a station can be tried again, and between two councils
    dc: { seal: 14 }, station: { trust: 6, gold: 120, fame: 14, xp: 150 }, crown: { trust: 8, gold: 500, fame: 60 }, pay: { office: 70, great: 200, most: 180 },   // pay: crowns in 30 days, for so many days at most
  },
  /** Tavern girls, marriage and children (hearts.js). */
  lands: { from: 3, whisper: 0.35, xp: 60 },   // hearing of another continent: the story step from which taverns talk of it, how often they do, and what a favour teaches
  hearts: {
    step: 3, at: [10, 30, 50, 70, 90],          // chapter of the story from which anybody looks up; affection at which each heart is won
    meet: 4, talk: [-3, 3, 5], evening: 2, give: [1, 4, 8], story: 3,   // affection: the first meeting; a wrong, a fair and the best answer; an evening without a question; a dull, a good and the best gift; a story, and one more for each star
    again: 3, gift: 3, news: 6, fine: 40, dc: 11,   // days until the next talk, until the next gift or story, and until there is news again; crowns that a gift costs at least; telling a story well
    against: { kind: 'hard', hard: 'kind', bold: 'careful', careful: 'bold', curious: 'shrewd', shrewd: 'curious' },
    ring: 300, feast: 4,                        // crowns, and days
  },
  /** The family (family.js): days in a year of marriage; chance of a child in it, by how many there are; the most; the mother's age after which there are none; joy: morale. */
  family: {
    every: 365, chance: [0.75, 0.6, 0.45, 0.3], most: 4, until: 44, joy: 12,
    wife: [2, 1], best: 3,                      // the skills she brings; and the most that a child can have
    missed: 3,                                  // so many years later nobody asks any more
    share: [[0, 0], [6, 0.34], [10, 0.5], [13, 0.7], [16, 1]],   // how much of its gifts a child has, from which age
    useful: 6, grown: 16,                       // the age at which a child is of any help, and at which it is one of the crew
  },
  /** The great rivers (../rivers.js). sweet: units from the mouth where the water is fresh; low, days: casks are filled below `low` days, up to `days`; head: units from the end that count as the end. */
  rivers: { sweet: 120, low: 8, days: 16, head: 50, fame: 12, xp: 90 },
  /** Who goes on after the last page (heirs.js). share: the part of the money, the name, the trust and the learning that passes on, and whether the House does. */
  heirs: {
    age: 16, share: { child: { gold: 1, fame: 0.6, trust: 0.7, learn: 0.5, house: true }, wife: { gold: 1, fame: 0.5, trust: 0.6, learn: 0.4, house: true }, sibling: { gold: 1, fame: 0.5, trust: 0.6, learn: 0.4, house: true }, parent: { gold: 1, fame: 0.5, trust: 0.6, learn: 0.4, house: true }, family: { gold: 1, fame: 0.5, trust: 0.6, learn: 0.4, house: true }, mate: { gold: 0.6, fame: 0.3, trust: 0.4, learn: 0.3, house: false } },
    stage: [0, 0.1, 0.2], points: 9, field: 2,  // more learning for whoever has sailed long with the captain; most skill points to place; the least rank in their own study, plus their grade
    hull: 0.4, morale: 45, stores: 8,           // the least that is left of the ship and the crew's temper, and days of food and water
  },
  /** The party (party.js, data/party.js). Lists by grade 1 to 3, or by form. */
  party: {
    most: 5, room: { alone: [1, 2], company: [3, 3, 4, 4], flag: 3, office: 4, great: 5 }, known: 150, charming: 4,   // berths: alone, and with a name or some charm; by the rank of the company; under a flag, with an office, with the highest one
    chance: { alone: 0.5, company: 0.65, crown: 0.75 }, stay: 14, sulk: 40, later: 5,   // is anybody in this tavern; days that they stay, that they remember a bad talk, and a change of mind
    weigh: { alone: { grade: [1, 0.55, 0.15], side: { adventure: 1.3, trade: 0.8, crown: 0.7 } }, company: { grade: [1, 0.9, 0.55], side: { adventure: 0.5, trade: 4, crown: 0.4 } }, crown: { grade: [0.35, 1, 1.4], side: { adventure: 1, trade: 0.5, crown: 2.5 } } },
    near: [3, 1.4, 0.4], own: 2, fame: 120,     // on the waters of their home, in the same part of the world, far away; in the service of their own country; the name that each grade has to have heard
    dc: 9, dcGrade: 3, dcForm: 3, sign: [30, 90, 220], wage: [0.5, 1, 1.5],   // winning them: the least, more for each grade, less in the right company; crowns to sign on, and a day at sea
    stages: [0, 90, 300], grow: [1, 1.5, 2],    // days at sea that make an old hand, and what a post is worth then
    health: 8, mend: { sea: 0.08, shore: 0.2 }, ill: { sea: 0.0016, shore: 0.0003, hungry: 8, surgeon: 0.5, die: 8 }, beside: 0.07, wound: 6,   // health in a day; the chance to fall ill in a day, and the die; for each sailor lost the chance that one of them stood there, and the die
    old: { from: 60, p: 0.02 }, edge: 14, edgeAge: 4, nurse: 1, grief: 14, notes: 4, like: 1.6, zeal: 1.25, talk: 6,   // from that age, each New Year; the roll that saves a life; what a surgeon adds for the captain; morale; notes in what they leave; how much of what they learn is the captain's kind of work; a true friend learns faster; days between two remarks
  },
  /** Achievements (data/honours.js): days for a lap of the world (Thomas Cavendish needed 780) and for all maps; fluent: the level of a language; trust: the last word of STANDING. */
  honours: { lap: 730, maps: 1825, tongues: 10, fluent: 4, trust: 70, gold: 100000, gentle: { fame: 2800, wins: 2 }, saved: 5, age: 80, dozen: 12 },
  gunner: { dc: 11, hull: 0.24, crew: 0.12 },   // a fight left to the master gunner: one roll, and what losing it costs
};
/** For tests and experiments: overlay some numbers. */
export const tune = (o, on = TUNE) => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && !Array.isArray(v)) tune(v, on[k] ||= {}); else on[k] = v; };
