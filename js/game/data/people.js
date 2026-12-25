import { patronsIn } from './patrons.js';
import { SEVEN } from './strange.js';
/**
 * City people. `look` (also used for state.player.avatar), colours are hex numbers:
 *   build: 'broad' | 'slim' | 'child'      skin, hair: colour
 *   hairStyle: 'short' | 'long' | 'bun' | 'bald' | 'curly'
 *   beard: 'none' | 'short' | 'full' | 'moustache'
 *   coat, trim, hose: colour                dress: colour or null (skirt to the ankle instead of hose)
 *   apron: colour or null                   cloak: colour or null
 *   hat: colour, hatStyle: 'none' | 'flat' | 'tall' | 'brim' | 'coif' | 'hood' | 'helmet'
 *   ruff: bool
 * favour: a small errand. { to, give, ask, wait, done, reward } carries a message to another person.
 * lines: { t, if?(s) } where s is game.state. The most specific matching lines come first in talk.
 */
const L = (o) => ({ build: 'slim', skin: 0xe0b48c, hair: 0x4a3222, hairStyle: 'short', beard: 'none', coat: 0x6b4a2f, trim: 0xd9c08a, hose: 0x3a3230, dress: null, apron: null, cloak: null, hat: 0x2b2622, hatStyle: 'flat', ruff: false, ...o });
export const DEFAULT_LOOK = L({ coat: 0xb5862c, trim: 0xe7cf8e, hose: 0x2c3846, hat: 0x7d231c, hatStyle: 'brim', hair: 0x5b3a22, ruff: true });
const found = (s, id) => !!s.discoveries[id];
const nFound = (s) => Object.keys(s.discoveries).length;

export const PEOPLE = [
  { id: 'pettigrew', name: 'Wat Pettigrew', role: 'Harbourmaster', building: 'harbour',
    look: L({ build: 'broad', coat: 0x2f4858, trim: 0xc9a14a, beard: 'full', hair: 0xb9b2a3, hat: 0x1f2a33, hatStyle: 'brim' }),
    lines: [
      { t: 'Provision for the voyage you will have, Captain, not the one you want.' },
      { t: 'Ten hands drink a cask of water in a day. They would drink a cask of beer in an hour.' },
      { t: 'If a tide-waiter asks you for a tide fee, he is mine and it is legal. Mostly.', if: (s) => s.player.gold > 400 },
      { t: 'You brought her back in one piece! I had a shilling on it. At long odds.', if: (s) => s.flags.voyages === 1 },
      { t: 'There is a berth with your name painted on it now. I had them paint it small, in case.', if: (s) => s.player.fame > 200 },
      { t: 'The guns at Tilbury are not for show this year. If you hear them, turn round.', if: (s) => s.story.step >= 5 },
    ],
    favour: {to: "holloway",give: "Pettigrew sent you this pie",ask: "Do me a kindness? Take this pie to Captain Holloway at the Admiralty. It is not a bribe. It is a pie.",wait: "Has Holloway had his pie? It is best before the rats find it.",done: "A pie! From Pettigrew! What has he done now? Never mind. I have forgiven it already.",reward: {gold: 35,xp: ["battle",10]}} },
  { id: 'quill', name: 'Dame Philippa Quill', role: 'Adventurers\' Guild', building: 'adventurers',
    look: L({ dress: 0x28584f, coat: 0x28584f, trim: 0xe7cf8e, hair: 0xa8a29a, hairStyle: 'bun', hatStyle: 'tall', hat: 0x1d2b2a, ruff: true }),
    lines: [
      { t: 'I pay for what you have seen, Captain. What you have heard I get for nothing at the tavern.' },
      { t: 'Bring the spyglass up when you are near a mark. Half our members sail straight past wonders while eating a pie.' },
      { t: 'Ten sights! I shall have to buy a longer shelf.', if: (s) => nFound(s) >= 10 },
      { t: 'The Causeway in Ireland, you say, and every stone six-sided? I believe you. Nobody else will.', if: (s) => found(s, 'giants') },
    ] },
  { id: 'fenn', name: 'Tobias Fenn', role: 'Merchants\' Guild', building: 'merchants',
    look: L({ build: 'broad', coat: 0x5a2f3f, trim: 0xd9b565, hatStyle: 'flat', hat: 0x35202a, beard: 'short', hair: 0x6b4526, ruff: true, cloak: 0x35202a }),
    lines: [
      { t: 'Buy from the ship that has come farthest. She is tired, and so is her price.' },
      { t: 'Carry something out as well as home. An empty hold is a hole that you feed.' },
      { t: 'Sell a little of many things. London will eat forty barrels, but it will not enjoy the last ten.' },
      { t: 'People ask me who you are. I tell them that you are my idea.', if: (s) => s.player.lvl.trade >= 5 },
    ] },
  { id: 'holloway', name: 'Captain Rafe Holloway', role: 'The Admiralty', building: 'admiralty',
    look: L({ build: 'broad', skin: 0xb07b52, coat: 0x7d231c, trim: 0xe3c06a, hair: 0x1f1a17, beard: 'moustache', hatStyle: 'brim', hat: 0x1a1a1f, ruff: true, cloak: 0x232a33 }),
    lines: [
      { t: 'Guns are on the sides of a ship. You would be amazed how many captains find that out late.' },
      { t: 'Turn your broadside to him, fire, and turn away while you load. That is all there is, and it takes ten years.' },
      { t: 'When her hull is half gone, come alongside and board. A sunk prize pays nobody.' },
      { t: 'Pike is in irons and complaining about the food. Good work.', if: (s) => s.story.step > 6 },
      { t: 'I hear that merchants have begun to follow your sails for safety. Try to look flattered.', if: (s) => s.player.lvl.battle >= 5 },
    ] },
  { id: 'meg', name: 'Meg Harrow', role: 'Keeper of the Mermaid\'s Elbow', building: 'tavern',
    look: L({ dress: 0x7a4a2a, coat: 0x7a4a2a, apron: 0xe8dfc8, hair: 0xa3491f, hairStyle: 'curly', hatStyle: 'coif', hat: 0xe8dfc8 }),
    lines: [
      { t: 'Sailors tell me everything. It is the beer that does it, and the fact that I own the beer.' },
      { t: 'Your uncle still owes for a broken window, two stools and a goose.', if: (s) => !s.flags.ending },
      { t: 'Barnaby is back and has already criticised the stew. I have missed him terribly. He is barred.', if: (s) => s.flags.ending },
      { t: 'Buy a round before you sail. A crew that likes you will row for you.' },
      { t: 'Never trust a fisherman\'s arms when he says how big it was.' },
    ],
    favour: {to: "tull",give: "Meg says that you left this at the bar",ask: "The Dean left his hymn book here. Take it back, will you? And say that I saw nothing.",wait: "Has the Dean got his hymn book? He will be humming by now.",done: "Ah. Yes. I was visiting the sick. They were very sick, by the end. Take this for the poor, or for yourself, if you qualify.",reward: {gold: 30,morale: 5}} },
  { id: 'crale', name: 'Jasper Crale', role: 'Banker', building: 'bank',
    look: L({ coat: 0x24242b, trim: 0x8a8a90, hose: 0x24242b, hair: 0x77716a, hatStyle: 'tall', hat: 0x18181c, beard: 'short', skin: 0xe9cdb0, ruff: true }),
    lines: [
      { t: 'Your uncle was a dear friend. Five hundred crowns dear.', if: (s) => s.bank.debt > 0 },
      { t: 'Paid in full. I find that I do not know what to say to you now.', if: (s) => s.bank.debt <= 0 },
      { t: 'Insurance is a wager that you will drown. I always hope to lose it.' },
      { t: 'A crown in the vault earns a little. A crown in the sea earns a splash.' },
    ] },
  { id: 'tull', name: 'Reverend Amos Tull', role: 'Dean of St Paul\'s', building: 'church',
    look: L({ coat: 0x1f2126, trim: 0xf0e9d8, dress: 0x1f2126, hatStyle: 'flat', hat: 0x1f2126, hair: 0xcfc8ba, beard: 'short' }),
    lines: [
      { t: 'The Almighty watches over sailors. He asks that you also carry enough water.' },
      { t: 'I have prayed for a fair wind and had complaints from ships going the other way.' },
      { t: 'If you are ever quite without money, come to me. The poor box is for the poor, and captains qualify more often than they say.' },
      { t: 'You heard the bells off Dunwich? Then somebody there is still keeping better time than my sexton.', if: (s) => found(s, 'dunwich') },
    ],
    favour: {to: "crale",give: "The Dean found your spectacles",ask: "Master Crale's spectacles were in the collection plate. I do not think that he meant to be so generous. Would you return them?",wait: "Are Master Crale's spectacles back on Master Crale?",done: "My spectacles! I have been adding up in the dark since Sunday. I appear to have been kind to several people.",reward: {gold: 40,fame: 3}} },
  { id: 'joan', name: 'Joan Ketteridge', role: 'Shipwright', building: 'shipyard',
    look: L({ build: 'broad', coat: 0x6a5a3a, trim: 0x3f3524, apron: 0x7a5a38, hair: 0x2c1d14, hairStyle: 'bun', hatStyle: 'coif', hat: 0xb5452c, skin: 0xc98f66 }),
    lines: [
      { t: 'She does not leak. She perspires.', if: (s) => s.ship.classId === 'balinger' },
      { t: 'Bigger is not better. Bigger is bigger. Bring me a purpose and I will find you a ship.' },
      { t: 'A deeper hold makes her slower, and so does thick oak. Every gift I give you sends a bill.' },
      { t: 'What have you done to my ship? No, let me look first, and then cry.', if: (s) => s.flags.hullPct < 0.5 },
    ] },
  { id: 'bewick', name: 'Dr Lucian Bewick', role: 'Librarian', building: 'library',
    look: L({ coat: 0x4a3a5a, dress: 0x4a3a5a, trim: 0xbfae7a, hair: 0xd8d2c6, beard: 'full', hatStyle: 'flat', hat: 0x2f2540 }),
    lines: [
      { t: 'Speak softly. The books are asleep, and some of them bite.' },
      { t: 'Whatever you have in that pocket, Captain, my clock has stopped. Take it to Mistress Vane, in the back room.', if: (s) => !s.flags.strange && !s.flags.vaneMet && SEVEN.some((id) => s.tools?.[id] != null) },
      { t: 'A sight that nobody writes down has only half happened. Bring me your notes and I will bring out the purse.' },
      { t: 'Snakes turned to stone? The older books say so. The stones themselves look sceptical.', if: (s) => found(s, 'lyme') },
      { t: 'The map of England has fewer holes in it since you began. I find that I sleep better.', if: (s) => nFound(s) >= 15 },
    ],
    favour: {to: "kit",give: "Dr Bewick wants his book back",ask: "A player called Kit has had one of our books since Michaelmas. Would you ask, with menaces?",wait: "And my book? The gap on the shelf looks at me.",done: "The book! I have been standing on it to look taller. Here. There is an old sketch in the back that nobody has claimed.",reward: {xp: ["adventure",15]},lead: true} },
  { id: 'lacey', name: 'Sir Edmund Lacey', role: 'Under-secretary to the Queen', building: 'palace',
    look: L({ coat: 0x1f3a52, trim: 0xe7cf8e, hose: 0xd8cfb8, hair: 0x7a5230, beard: 'short', hatStyle: 'flat', hat: 0x15202c, ruff: true, cloak: 0x7d231c }),
    lines: [
      { t: 'Her Majesty is well, is busy, and is not to be asked about Spain.' },
      { t: 'I have a drawer for good news. You may have noticed that it sticks.', if: (s) => s.story.step < 9 },
      { t: 'The Rutter is under lock and key, and your uncle under advice to stay off it.', if: (s) => s.flags.ending },
      { t: 'Deeds first, Captain, and titles after. We did try it the other way about.' },
    ] },
  { id: 'etienne', name: 'Étienne Marchand', role: 'Tailor', building: 'tailor',
    look: L({ coat: 0x2f6a74, trim: 0xf0dca0, hose: 0xb5452c, hair: 0x1f1712, hairStyle: 'curly', beard: 'moustache', hatStyle: 'none', ruff: true }),
    lines: [
      { t: 'I left Rouen with a needle and my religion. London has let me keep both.' },
      { t: 'That coat, Captain, has seen the sea. I think that the sea won.' },
      { t: 'Vermilion for courage, blue for credit. Brown is for people who owe money.' },
    ],
    favour: {to: "griet",give: "Étienne sends you this lace",ask: "There is a weaver here, Griet. Would you give her this scrap of lace? Say that it is nothing. Say it so that she knows it is not nothing.",wait: "Did she say anything? Tell me slowly.",done: "He made this? With his own hands? Tell him that the stitches are crooked. Tell him that I am keeping it.",reward: {fame: 4,morale: 8}} },
  { id: 'nell', name: 'Goody Nell Sparrow', role: 'Market trader', building: 'market',
    look: L({ build: 'broad', dress: 0x4f6b3a, coat: 0x4f6b3a, apron: 0xd9cba8, hair: 0x8a8178, hairStyle: 'bun', hatStyle: 'brim', hat: 0xc9a869 }),
    lines: [
      { t: 'Fresh fish! Fresh yesterday, and yesterday was a very good day!' },
      { t: 'Price of wine moves up and down like a bishop\'s eyebrows. Watch for the news on the board.' },
      { t: 'What came in cheap this week will be dear when it is gone, my love. That is the whole of the art.' },
    ],
    favour: { ask: 'I\'d give my second-best hat for five barrels of good herring. The last lot had opinions.', need: 'Bring 5 barrels of herring', done: 'Oh, look at the eyes on them! Bright as buttons. Here, and do not tell the others.', good: { herring: 5 }, reward: { gold: 130, xp: ['trade', 25] } } },
  { id: 'pip', name: 'Pip', role: 'Mudlark', building: null,
    look: L({ build: 'child', coat: 0x8a7350, hose: 0x5b4a38, hair: 0xc08a45, hairStyle: 'curly', hatStyle: 'flat', hat: 0x5f6b50, skin: 0xe6bd98 }),
    lines: [
      { t: 'I found a tooth, a spoon and half a Roman. You can have the spoon.' },
      { t: 'When I am big I am going to have a ship and call it Pip\'s Ship so nobody gets confused.' },
      { t: 'You fought a pirate? A real one? Did he have all his bits?', if: (s) => (s.flags.wins || 0) > 0 },
    ],
    favour: { ask: 'Have you seen a puffin? They have a nose like a painted boat. If you see one, tell me if it is true.', need: 'Find one, and know it when you see it', done: 'I KNEW it. Everyone said that I made it up. Have my lucky button, it is my best thing.', find: 'puffin', reward: { luck: 0.05, xp: ['adventure', 40] } } },
  { id: 'ned', name: 'Old Cuttle', role: 'Retired sailor', building: null, rumour: true,
    look: L({ coat: 0x3d5566, trim: 0x3d5566, hose: 0x8a7a5a, hair: 0xe2ddd2, beard: 'full', hatStyle: 'hood', hat: 0x7a3a2a, skin: 0xc58a62 }),
    lines: [
      { t: 'I sailed with a man who whistled on deck. We still do not discuss it.' },
      { t: 'If the wind is in your teeth, do not argue with it. Go across it, then across it back. Marriage is much the same.' },
      { t: 'Reef your sails in a storm. Pride is heavier than canvas.' },
      { t: 'The Race off Portland took my hat in \'61. I have seen it since, on a seal.' },
    ],
    favour: {to: "joan",give: "Old Cuttle asks about his leg",ask: "Ask Joan at the yard whether my new wooden leg is ready. I do not need one yet. I like to be beforehand.",wait: "What did Joan say about my leg?",done: "He has two good legs! Oh, tell the old fool that it is ready, and that it is oak, and here is what he overpaid.",reward: {gold: 45,luck: 0.02}} },
  { id: 'kit', name: 'Kit Merriweather', role: 'Player', building: null,
    look: L({ coat: 0xb5862c, trim: 0x7d231c, hose: 0x7d231c, hair: 0x2a1a12, hairStyle: 'long', hatStyle: 'brim', hat: 0x7d231c, skin: 0x8d5a3b, cloak: 0x2b2f52, ruff: true }),
    lines: [
      { t: 'I play kings on Monday, corpses on Tuesday, and on Wednesday I play hungry.' },
      { t: 'There is a young man from Stratford holding horses outside the playhouse. He keeps correcting my lines.' },
      { t: 'We are doing your fight with Pike. I play you. We have made you taller.', if: (s) => s.story.step > 6 },
    ],
    favour: { ask: 'We need sailcloth money for a tempest, or it will be two boys and a bucket again. Twenty-five crowns would do it.', need: 'Give 25 crowns to the players', done: 'You shall have a line in the prologue! Your crew are invited too, if they promise not to rescue anybody.', gold: 25, reward: { morale: 25, fame: 8 } } },
  { id: 'griet', name: 'Griet van der Zee', role: 'Antwerp weaver', building: null, rumour: true,
    look: L({ dress: 0x54607a, coat: 0x54607a, trim: 0xf0e9d8, apron: 0xf0e9d8, hair: 0xd8b26a, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4efe2, skin: 0xf0cfae }),
    lines: [
      { t: 'Since Antwerp fell, half of my street lives in London and the other half writes to us for news.' },
      { t: 'Flemish masters come through the Narrow Seas and the estuary. Ask for cloth, and count the ells yourself.' },
      { t: 'Your uncle bought a shawl for a lady with a black-and-white flag. I thought it romantic. Now I think it evidence.', if: (s) => s.story.step >= 6 && !s.flags.ending },
    ] },
  ...patronsIn('london'),
];
export const personById = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
export const hostOf = Object.fromEntries(PEOPLE.filter((p) => p.building && !p.patron).map((p) => [p.building, p]));
