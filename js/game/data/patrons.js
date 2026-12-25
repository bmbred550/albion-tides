/**
 * Patrons: eight real people of the time who paid for other people's voyages, or could have done. The rules are in ../patrons.js, the numbers
 * in TUNE.patrons, and what is real and what is invented in docs/GAME_DESIGN.md ("Patrons"). No code here, and no import of a town: the
 * towns import their patron from here.
 *   { id, side: 'noble' | 'merchant', town, house: the door behind which they can also be found (or none), name, short (after "for"), role, look,
 *     speech: the language of the first talk, likes: { sorts: [SORTS], sides: [charts, see sideOf; 'home'] },
 *     lines: said to anybody, meet: what they say to a captain worth meeting, again: [when they know you], none: nothing to offer,
 *     ask: over the list, out: { money, ship }, thanks: [], late, drop, taken (a ship that had to be fetched back), ship: the name of a ship that they lend }
 *   nobles:    fame: enough to be let in, cold / win / lose: the first talk without it, friend (trust 3),
 *              honour: { name, icon, text }: the first real rank that they can give (trust 8)
 *   merchants: pitch: [{ label, skill, study, dc, win }], cold, lose
 */
const L = (o) => ({ build: 'slim', skin: 0xe6bc94, hair: 0x3a2618, hairStyle: 'short', beard: 'none', coat: 0x26242a, trim: 0xd9c08a, hose: 0x26242a, dress: null, apron: null, cloak: null, hat: 0x1f1d22, hatStyle: 'flat', ruff: true, ...o });

export const PATRONS = [
  { id: 'cumberland', side: 'noble', town: 'london', house: 'palace', name: 'The Earl of Cumberland', short: 'the Earl of Cumberland', role: 'Buys ships, and loses them at dice', ship: 'Red Dragon', fame: 60,
    look: L({ beard: 'short', hair: 0x6a3f22, coat: 0x8a2430, trim: 0xe7cf8e, cloak: 0x2a3a55, hatStyle: 'tall', hat: 0x2a2024 }), likes: { sorts: ['relics', 'sites', 'land'], sides: ['indies', 'norumbega', 'peru'] },
    lines: [{ t: 'I have a county, a debt, and a mathematics degree. Only one of them is any use at sea.' }, { t: 'My wife says that I would sail to the moon if somebody bet me I would not. Has somebody said something?' }, { t: 'A gentleman tilts at other gentlemen. In between he needs something to do.' }],
    cold: 'And you are? No, do not tell me. Tell me something better.', win: 'Ha! Sit down. No, not there, that is the dog\'s.', lose: 'Charming. My man will show you where the street is.',
    meet: 'So you are the one with the book. I heard about you at the tennis court, and I lost the point. Sit down.', again: ['Is there salt on that coat? Good. Do not brush it off.', 'I had two ships on Tuesday. I would rather not talk about Wednesday.'],
    none: 'I have run out of rumours. Come back when I have been to dinner somewhere.', ask: 'Some things keep me awake. Pick one, so that I can sleep.',
    out: { money: 'He counts it out in gold, and then flips the last coin with himself for it, and loses. You get that one as well.', ship: 'She lies at Deptford with her yards crossed. "Bring her back with the same number of masts", he says. "I counted."' },
    thanks: ['He makes you tell it twice, and the second time he does the voices.', 'He does not say a word for quite a while. Then he orders wine for the whole corridor.'], late: 'I had given you up, and paid for a very nice sermon. Still. Tell me.',
    drop: 'You gave up? One is allowed to. One just does not say it so near the portraits.', taken: 'My captain found my ship where you had left her. He says that she was glad to see him.',
    friend: 'The porter has been told to stop announcing you. You just walk in. The dog has moved over.', honour: { name: 'Knight of the Realm', icon: 'swords', text: 'He has talked to somebody, who has talked to Her Majesty. It takes less than a minute, and she is surprisingly quick with the sword. "Get up", she says. "The next one is waiting."' } },

  { id: 'diane', side: 'noble', town: 'paris', house: 'notredame', name: 'Diane de France', short: 'the Duchess of Angoulême', role: 'Duchess of Angoulême. Makes enemies have supper', ship: 'Croissant', fame: 120, speech: 'french',
    look: L({ dress: 0x2b2a33, coat: 0x2b2a33, trim: 0xd8dce4, hair: 0x9a8a78, hairStyle: 'bun', hatStyle: 'coif', hat: 0x1f1d22, cloak: 0x3a3a48 }), likes: { sorts: ['holy', 'art', 'sites'], sides: ['home', 'africa'] },
    lines: [{ t: 'I am a king\'s daughter by the side door. One hears a great deal by the side door.' }, { t: 'I am having a house built in the Marais. There are dogs and moons all over the front. The mason thinks that I am fond of dogs.' }, { t: 'I have two cousins who want to kill each other. I have seated them next to the same pie.' }],
    cold: 'You bow like somebody getting out of a boat. Say something in French, and I shall decide.', win: 'The grammar was dreadful, and the story was not. Come in.', lose: 'I am sure that it was a compliment. Try it on the pigeons first.',
    meet: 'I have read a copy of a copy of your book. Somebody had left out all the jokes. Is it true, about the birds?', again: ['Play something. No? Then talk, and I shall play.', 'Today everybody has been polite to me since six o\'clock. Please begin.'],
    none: 'No news. Only politics, and that is the opposite.', ask: 'People tell me things at supper, and then they are embarrassed. I have kept these.',
    out: { money: 'A purse with a moon on it. "It is for the voyage", she says. "But if you should pass a decent inn, I have not said a word."', ship: 'A pilot is waiting at Rouen with a ship, and a letter. The letter says that nobody is to ask you anything.' },
    thanks: ['She lets you finish. That is rarer in this town than gold.', 'She has the drawing hung where her cousins will have to look at it. Both of them.'], late: 'Late. But I have waited for kings, and they had less to say.',
    drop: 'Then it stays where it is, and we shall both think about it at night.', taken: 'My ship came home without you. I have told everybody that you lent her to me.',
    friend: 'You are expected on Thursdays. If there is shouting, go through to the garden. It will be my family.', honour: { name: 'Knight of Saint Michael', icon: 'shield', text: 'It is a gold collar of cockle shells. The King puts it on you himself, and gets it caught on your ear. "They used to be rarer", says the Duchess. "But they were never better."' } },

  { id: 'catarina', side: 'noble', town: 'lisbon', house: 'cathedral', name: 'Dona Catarina', short: 'the Duchess of Braganza', role: 'Duchess of Braganza. Is not the Queen', ship: 'Santa Engrácia', fame: 150, speech: 'spanish',
    look: L({ dress: 0x20303c, coat: 0x20303c, trim: 0xe8dcc0, hair: 0x4a3426, hairStyle: 'bun', hatStyle: 'hood', hat: 0x14181c, cloak: 0x14181c, skin: 0xe0b48c }), likes: { sorts: ['towns', 'holy', 'land'], sides: ['africa', 'zanj', 'india', 'oceania'] },
    lines: [{ t: 'There were seven of us with a claim to the throne, and one of us had an army. That is how one counts to seven.' }, { t: 'They offered me Brazil if I would keep quiet. I said that I would think about it, and I am still thinking about it, loudly.' }, { t: 'At home in Vila Viçosa the front of the house is as long as a street. My grandfather could not decide which window to look out of.' }],
    cold: 'An English captain, in Lisbon, in this year. You are either very brave, or very lost. Which is it?', win: 'Lost, then. The honest answer. Sit where the canon cannot see you.', lose: 'I see. Mind the step. It is Portuguese.',
    meet: 'Your name has come up the river before you. The Spaniards do not like it. Welcome.', again: ['Speak up. The man behind the pillar has to write all this down.', 'Every ship that comes in now flies another king\'s flag. Yours is at least nobody\'s fault.'],
    none: 'I have nothing for you today. They read my letters before I do.', ask: 'Our captains used to bring us such things. These were left over.',
    out: { money: 'It comes in a basket, under oranges. There are a great many oranges.', ship: 'She was built for the India run, and then nobody could agree whose India. She has been waiting for somebody without an opinion.' },
    thanks: ['She writes it down with her own hand, in a book that has no king on the first page.', 'She closes her eyes while you tell it. "For as long as that lasted", she says, "we were still the ones who go and look."'], late: 'We are used to waiting for ships. We are not used to their coming. Tell me.',
    drop: 'It was there before us, Captain. It will wait.', taken: 'The harbour gave me back my ship, and a bill. I have kept the ship.',
    friend: 'My steward has put your name in the household book. You are between the falconer and the bread.', honour: { name: 'Fidalgo of the House of Braganza', icon: 'castle', text: 'You kneel in a very long corridor. She has no crown, and therefore no hurry. "It is not from a king", she says. "It only comes from people who would know one."' } },

  { id: 'ferdinando', side: 'noble', town: 'livorno', house: 'fortress', name: 'Ferdinando de\' Medici', short: 'the Grand Duke', role: 'Grand Duke. Was a cardinal until recently', ship: 'Livornina', fame: 150, speech: 'italian',
    look: L({ build: 'broad', beard: 'full', hair: 0x2a2018, coat: 0x6a1f2c, trim: 0xe7cf8e, cloak: 0xa3202c, hatStyle: 'flat', hat: 0x5a1a24 }), likes: { sorts: ['sky', 'art', 'relics', 'fossils'], sides: ['home', 'peru', 'indies'] },
    lines: [{ t: 'They made me a cardinal at fourteen. Nobody had asked me whether I believed that I should like it.' }, { t: 'I dug a Venus out of a garden in Rome, and I built her a room. My wife says that I may keep her if she stays in it.' }, { t: 'My brother collected poisons. I collect harbours. You see that the family is getting better.' }],
    cold: 'I have eleven minutes, and nine of them are for the harbour. Begin.', win: 'That was three minutes. The harbour can wait.', lose: 'Thank you. The wall over there is also interesting.',
    meet: 'The captain with the book! I have a room with a map of the world on every cupboard, and there is one cupboard that I cannot shut. Sit.', again: ['Mind the plans. That is a hospital you are standing on.', 'Tell me something that is not about drains.'],
    none: 'Today I am building a wall. Come back when it is dry.', ask: 'There are gaps in my cupboards. These are the ones that I can feel at night.',
    out: { money: 'A clerk counts it, a second clerk counts the clerk, and the Grand Duke adds a handful without counting.', ship: 'She is new, and smells of it. "She has never been anywhere", he says. "Do not frighten her at once."' },
    thanks: ['He takes you by the sleeve and shows it to the cupboard.', 'He has the bells rung. There is only one so far, so they ring it for longer.'], late: 'I have built half a town in the meantime. Never mind. Which cupboard?',
    drop: 'A gap is also a kind of exhibit. I shall have a label written.', taken: 'My galleys met my ship, and brought her home. They were very pleased with themselves. I was not.',
    friend: 'I have given you a key. It is for the cupboards, and also for the kitchen.', honour: { name: 'Knight of Saint Stephen', icon: 'anchor', text: 'A white cloak, a red cross, and an oath to be good to widows and bad to pirates. "Most of them cannot swim", he says of the other knights. "I thought it would be nice to have one."' } },

  { id: 'sanderson', side: 'merchant', town: 'london', house: 'merchants', name: 'William Sanderson', short: 'William Sanderson', role: 'Fishmonger, and pays for the North-West', ship: 'Sunneshine',
    look: L({ beard: 'full', hair: 0x7a6248, coat: 0x4a3a2c, trim: 0xe8dfc8, hatStyle: 'tall', hat: 0x2a2420, skin: 0xe8c4a0 }), likes: { sorts: ['land', 'sky', 'sealife'], sides: ['home', 'norumbega', 'indies'] },
    lines: [{ t: 'I have paid for three voyages to find the North-West Passage. We have found a great deal of north, and some west.' }, { t: 'I am having a globe made, two feet across. It is the largest thing in the world with the world on it.' }, { t: 'Master Davis named a mountain after me. It is behind the ice. I am told that it is very like.' }],
    cold: 'I have put money on ice, Captain. You will have to be more interesting than ice.', lose: 'I shall ask the cod. If the cod likes it, I shall send for you.',
    pitch: [{ label: 'Show him where the chart is wrong', skill: 'eyes', study: 'globe', dc: 12, best: true, win: 'He puts his thumb on the empty part, and leaves it there. "How much", he asks, "for what is under my thumb?"' }, { label: 'Tell him about the profits', skill: 'tongue', dc: 14, win: '"I sell fish", he says. "Everybody tells me about profits. But you blushed. I like that."' }, { label: 'Name the date of your return', skill: 'nerve', dc: 14, win: '"To the day?" he says. "Davis only gave me the year."' }],
    meet: 'So we are partners. My hand smells a little. It is the honest part of the business.', again: ['Has anybody passed through yet? Never mind. I ask everyone.', 'My wife asks how our money is. I said that it was out, and seeing the world.'],
    none: 'Not today. The ice is in, and so are the creditors.', ask: 'These are what the pilots talk about when they think that I am looking at the fish.',
    out: { money: 'The purse is a little scaly. The coins are perfect.', ship: 'She is small, and she has been to Greenland. "If she stops", he says, "it is not a rock. She is remembering."' },
    thanks: ['He turns his globe until he has found the place, and makes a dot with his own pen.', 'He sends out for the good fish.'], late: 'I had written it off, Captain. Now I shall have to write it on again. That is a lovely feeling.',
    drop: 'It goes into the book under "ice". It is a long page.', taken: 'I sent a man for my ship. It is what I would do for a barrel of herring.' },

  { id: 'pauw', side: 'merchant', town: 'amsterdam', house: null, name: 'Reynier Pauw', short: 'Reynier Pauw', role: 'Timber, salt, grain, and opinions', ship: 'Hoop',
    look: L({ beard: 'moustache', hair: 0x9a7444, coat: 0x2b2a2e, trim: 0xf4f0e6, hatStyle: 'tall', hat: 0x26242a, skin: 0xf0c8a4 }), likes: { sorts: ['sealife', 'plants', 'land'], sides: ['spice', 'india', 'cathay'] },
    lines: [{ t: 'I sell the Portuguese Norwegian trees, and buy salt from them, and sell the salt to the Norwegians. In between there is a very small amount of water.' }, { t: 'Pepper costs what the Portuguese say it costs. I find that interesting. I find it interesting every morning.' }, { t: 'Nine gentlemen come to my house on Thursdays, and we talk about something far away. My wife calls it the club of the long spoons.' }],
    cold: 'I am listening. I am also adding something up, but I can do both.', lose: 'No. But it is a clear no, and costs you nothing.',
    pitch: [{ label: 'Go through the figures, line by line', skill: 'wits', dc: 12, best: true, win: 'He finds a mistake, in your favour, and corrects it. Then he signs.' }, { label: 'Tell him what the East smells of', skill: 'tongue', study: 'nature', dc: 14, win: 'He closes his eyes. "That is not an argument", he says. "Go on."' }, { label: 'Say nothing, and wait', skill: 'craft', dc: 14, win: 'He waits also. The clock strikes. "I see that we understand each other", he says.' }],
    meet: 'Good. Now I own a part of you. I shall try to buy the good part.', again: ['You are standing on nine ells of my timber.', 'How are we doing? No, not you. The figures.'],
    none: 'Nothing. I have looked twice, and once more on the back.', ask: 'I have a few lines here with a question mark at the end. I do not like question marks.',
    out: { money: 'It is exactly the sum. You will have to sign for the bag.', ship: 'She has a round belly, few ropes, and no figurehead. "A figurehead does not carry anything", he says.' },
    thanks: ['He takes the question mark, and turns it into a full stop.', 'He says "good". The clerk drops his pen. In this house that is a speech.'], late: 'You are late. I have worked out what that has cost. It is on the back.',
    drop: 'One closes a book, and opens another. The first one still costs money.', taken: 'I had my ship fetched. Here is the bill for the fetching. I have paid it. That is the last time.' },

  { id: 'ragazzoni', side: 'merchant', town: 'venice', house: 'rialto', name: 'Giacomo Ragazzoni', short: 'Giacomo Ragazzoni', role: 'Ships, wine, wool, and letters from everybody', ship: 'Santa Lucia',
    look: L({ build: 'broad', beard: 'full', hair: 0xd8d2c6, dress: 0x3a2430, coat: 0x3a2430, trim: 0xc9a14a, hatStyle: 'flat', hat: 0x1f1d22 }), likes: { sorts: ['towns', 'relics', 'art', 'plants'], sides: ['home', 'zanj', 'africa'] },
    lines: [{ t: 'I was in London as a boy, for the wool. I learned that when an Englishman says "perhaps", he has already gone home.' }, { t: 'My ships are out in the storm, all but one, and that one leaks. So I sit here, and look calm. It is a trade like any other.' }, { t: 'Once I went to Constantinople to talk about peace, and came home with an excellent carpet. The peace did not last.' }],
    cold: 'Everyone at the Rialto has an idea, my friend. Yours has at least got wet shoes. Speak.', lose: 'It is a beautiful idea. Take good care of it, somewhere else.',
    pitch: [{ label: 'Tell him about the people you have met', skill: 'tongue', speech: 'italian', dc: 12, best: true, win: 'He asks after every one of them, by name, and then after their cousins. By evening you have a partner.' }, { label: 'Lay your best drawing on the table', skill: 'hand', study: 'relics', dc: 14, win: '"Who else has seen this?" he asks, and puts his sleeve over it.' }, { label: 'Name a figure, and double it', skill: 'nerve', dc: 14, win: 'He laughs until somebody brings him water. Then he agrees to the first one.' }],
    meet: 'Partner! In my language that is almost a relative. So I shall complain about you at table.', again: ['Sit, sit. Who has died, who has married, and what does pepper cost?', 'Did you see my ship out there? A little one, leaning to the left?'],
    none: 'Nothing. Even the gossip is from last week.', ask: 'I get forty letters a week. In some of them somebody was astonished.',
    out: { money: 'He pays in five kinds of coin, and tells you a story about each.', ship: 'This is the one that leaned to the left. She has been mended. He pats her, and wipes his hand.' },
    thanks: ['He writes forty letters that evening. In all of them somebody is astonished.', 'He kisses the drawing, then you, then the clerk.'], late: 'You are alive! I had wept already. I do not get that back, you know.',
    drop: 'So, the sea said no. She says it to me every Tuesday.', taken: 'My cousin saw my ship, and brought her home. I have a cousin everywhere. I thought that you knew.' },

  { id: 'sukezaemon', side: 'merchant', town: 'sakai', house: 'naya', name: 'Naya Sukezaemon', short: 'Naya Sukezaemon', role: 'Wants to go to Luzon, for the pots', ship: 'Umikaze',
    look: L({ coat: 0x2f5a5a, dress: 0x2f5a5a, trim: 0xf0e6cc, hair: 0x14110f, hairStyle: 'bun', hatStyle: 'none', ruff: false, skin: 0xe8c39a }), likes: { sorts: ['relics', 'art', 'towns'], sides: ['spice', 'cathay', 'oceania'] },
    lines: [{ t: 'In Luzon they keep pickles in a jar, and throw the jar away. Here a lord will give a village for it. So I ask: what else do they throw away?' }, { t: 'They say that I live too well. I have painted the ceiling, that is all. One has to look at something.' }, { t: 'A thing has no price until two people want it. I am usually the second.' }],
    cold: 'You have come a long way to stand in front of my tea. Drink it. Then tell me what it was in.', lose: 'The tea was good, and the talk was tea. Come again.',
    pitch: [{ label: 'Look at the bowl before you speak', skill: 'eyes', study: 'relics', dc: 12, best: true, win: 'You turn it round, once, and put it down where it was. "Most of them", he says, "tell me what it costs."' }, { label: 'Tell him what they throw away elsewhere', skill: 'wits', dc: 14, win: 'He writes a list. It is a long one, and by the end his hand is shaking.' }, { label: 'Praise the ceiling', skill: 'tongue', speech: 'japanese', dc: 14, win: '"Nobody ever looks up", he says. He has to turn away for a moment.' }],
    meet: 'Now we have drunk from the same bowl. It is worse than a contract.', again: ['Did they throw anything away?', 'I have had the ceiling painted again. You are on it. You are the small one.'],
    none: 'Nothing new under the lid today.', ask: 'I have heard of things for which nobody has named a price yet.',
    out: { money: 'It is wrapped in blue cloth, and the knot is so beautiful that you do not like to undo it.', ship: 'She has red papers, and a sail like a fan. "She knows the way to the south", he says. "I only know the way to her."' },
    thanks: ['He listens, and then moves the best bowl a hand\'s breadth towards you.', 'He says nothing, and has a tea jar brought in. It is empty. Apparently that is the point.'], late: 'The maple has been red once since then. But look, it is going to do it again.',
    drop: 'Then it goes on having no price. That is the best kind.', taken: 'My ship came home. She did not say where she had left you.' },
];
export const patronById = Object.fromEntries(PATRONS.map((p) => [p.id, p]));
/** For the list of people of a town. `building` puts them beside that door. */
export const patronsIn = (town) => PATRONS.filter((p) => p.town === town).map((p) => ({ id: p.id, name: p.name, role: p.role, building: p.house, look: p.look, lines: p.lines, patron: true }));

/** Arms: a colour for the shield, and an icon (js/ui/icons.js) on it. */
export const FIELDS_OF_ARMS = { gules: ['Red', '#9c2f2a'], azure: ['Blue', '#27507a'], vert: ['Green', '#35633f'], sable: ['Black', '#26242a'], purpure: ['Purple', '#5b3563'], or: ['Gold', '#c99a34'] };
export const CHARGES = { ship: 'Ship', anchor: 'Anchor', star: 'Star', bird: 'Bird', fish: 'Fish', castle: 'Castle', moonstar: 'Moon', book: 'Book' };
/** People who may join the House. fx: as in the perks (careers.js). */
export const KIN = [
  { id: 'isott', name: 'Isott', role: 'A cousin. Counts everything', icon: 'coin', fx: { sell: 0.03 }, join: 'She has brought her own ink.' },
  { id: 'perran', name: 'Old Perran', role: 'Steward. Has buried three captains', icon: 'home', fx: { wage: 0.12 }, join: 'He looks at your crew, and your crew stand up straight.' },
  { id: 'wat', name: 'Wat', role: 'A page, eleven. Sees everything', icon: 'spyglass', fx: { sight: 0.06 }, join: 'He has already been up the mast, and wants to know what the thing on the horizon is.' },
  { id: 'ysolde', name: 'Aunt Ysolde', role: 'Prays for people, in alphabetical order', icon: 'church', fx: { luck: 0.05 }, join: 'She has put you under A, for Adventurer. It is quicker.' },
  { id: 'gerrans', name: 'Gerrans', role: 'Master-at-arms. Knits', icon: 'swords', fx: { board: 0.06 }, join: 'He brings a pike, a cat, and one unfinished sock.' },
];
export const SEATS = [
  { id: 'cliff', name: 'A house on the cliff', text: 'Eleven chimneys, nine of them for show. You can see your own ship from the bath.' },
  { id: 'river', name: 'A manor on the river', text: 'The tide comes into the cellar twice a day, and is very civil about it.' },
  { id: 'tower', name: 'A tower by the sea', text: 'It was built against the French. The French have asked twice whether it is to let.' },
];
/** The company, by what it is worth. fx count for the captain's own trade. */
export const RANKS = [{ at: 0, name: 'A venture', fx: {} }, { at: 1500, name: 'A company', fx: { sell: 0.02 } }, { at: 5000, investors: 2, name: 'A chartered company', fx: { sell: 0.03, buy: 0.03 } }, { at: 12000, investors: 3, name: 'A great company', fx: { sell: 0.05, buy: 0.05 } }];
export const NEWS = {
  good: ['The agent in {town} has sold a cargo of something that he had bought by mistake.', 'A bishop has been in the shop in {town}, and now everybody wants one.', 'A rival in {town} has gone over to poetry.', 'The agent in {town} has married the customs officer.'],
  bad: ['There were mice in the warehouse in {town}. There are now a great many mice.', 'The agent in {town} lent money to a cousin. It was everybody\'s cousin.', 'A cellar in {town} has flooded. The nutmeg enjoyed it.', 'Somebody in {town} has paid with tin.'],
};
