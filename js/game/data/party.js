/**
 * The people who can sail in the captain's party. Rules: ../party.js. Numbers: TUNE.party.
 * The four of London stand in its streets (people.js). The ten others turn up in taverns, now here and now there.
 *   role, zh: the career, and its Chinese name for the review page    born: a year    home: the harbour near which they are met more often
 *   side: whom they look for: 'adventure' a lone captain, 'trade' a company, 'crown' a captain in somebody's service    nation: whose service they like best
 *   grade: 1 to 3, how good, and how hard to win    skills: the first one is their own; only the best of the party counts for each skill
 *   posts: what they can do aboard (POSTS)    as: whose place they can take in a scene that asks for one of the London four, or for a gunner
 *   speaks: languages in which they interpret, by level    field: what is in the notebook that they leave behind
 *   likes, dislikes: leanings of the captain (skills.js)    pasts: captains with whom they feel at home
 *   meet: how they are found    ways: two ways to win them    join, full, leave: said on coming aboard, as a true friend, on going
 *   sea: said now and then on the voyage    last: how it ends    look: as in people.js    child: goes home instead of dying
 */
import { personById } from './people.js';
import { MATES } from './skills.js';

/** What somebody can do aboard. One each. fx: as in careers.js, and it grows with the days that they have sailed. */
export const POSTS = {
  lookout: { name: 'Lookout', icon: 'spyglass', text: 'Sees it first', fx: { sight: 0.06 } },
  pilot: { name: 'Pilot', icon: 'anchor', text: 'Knows the way, and the wind', fx: { speed: 0.03, storm: 0.05 } },
  purser: { name: 'Purser', icon: 'coin', text: 'Keeps the money, and an eye on it', fx: { buy: 0.02, sell: 0.02, wage: 0.06 } },
  surgeon: { name: 'Surgeon', icon: 'health', text: 'Keeps the rest of you', fx: { water: 0.04 } },
  gunner: { name: 'Master gunner', icon: 'fire', text: 'Has names for the guns', fx: { gun: 0.04, reload: 0.03, board: 0.04 } },
};
/** Under what the party sails. */
export const FORMS = {
  alone: { name: 'On your own', icon: 'boat', text: 'A captain, a ship, and whoever likes the look of you.' },
  company: { name: 'For the company', icon: 'merchants', text: 'People who can count want to know who pays.' },
  crown: { name: 'Under a flag', icon: 'flag', text: 'The good ones ask whose colours you wear.' },
};
/** By how long they have sailed with the captain. */
export const STAGES = ['New aboard', 'Seasoned', 'Old hand'];

/**
 * How people learn from what the captain lives through. pace: [from which age, share of the captain's experience]; steps: experience for each step, one skill up a step,
 * and every step takes longer than the one before; top: no skill grows beyond this. Who is good already, or no longer young, learns slowly.
 */
export const GROWTH = {
  fresh: { pace: [[0, 1], [30, 0.7], [45, 0.4]], steps: [150, 500, 1200, 2400, 4200], top: 4 },
  seasoned: { pace: [[0, 0.5], [45, 0.35], [60, 0.2]], steps: [150, 500, 1200, 2400, 4200], top: 4 },
  spouse: { pace: [[0, 0.9], [30, 0.65], [45, 0.35]], steps: [150, 500, 1200, 2400, 4200], top: 4 },
  child: { pace: [[0, 0], [6, 0.2], [10, 0.6], [13, 1.1], [16, 1.3], [20, 1], [30, 0.65], [45, 0.35]], steps: [120, 400, 1000, 2000, 3600, 5600], top: 5 }, // slowly, then all at once, and then like anybody else
};
/** What one learns beside a captain who explores, trades or fights. */
export const LEANING = { adventure: ['eyes', 'craft', 'wits'], trade: ['tongue', 'wits', 'hand'], battle: ['nerve', 'hand', 'eyes'] };

const L = (o) => ({ build: 'slim', skin: 0xe0b48c, hair: 0x4a3222, hairStyle: 'short', beard: 'none', coat: 0x6b4a2f, trim: 0xd9c08a, hose: 0x3a3230, dress: null, apron: null, cloak: null, hat: 0x2b2622, hatStyle: 'flat', ruff: false, ...o });

const LONDON = {
  pip: { role: 'Mudlark', zh: '拾荒童', born: 1577, home: 'london', side: 'adventure', grade: 1, skills: { eyes: 2 }, posts: ['lookout'], as: [], field: 'nature', pasts: [], child: true, sea: ['Can I steer? Can I steer if nobody is looking?', 'I counted the stars. I got to eleven, and then it was morning.'],
    last: 'You put Pip on the first ship home, wrapped in every blanket that you had. There will be a bed, and soup, and no sea for a very long time.' },
  ned: { role: 'Retired sailor', zh: '老水手', born: 1534, home: 'london', side: 'adventure', grade: 1, skills: { hand: 2 }, posts: ['pilot'], as: [], field: 'globe', pasts: ['fisher'], sea: ['I have been wetter. I have not been wetter for longer.', 'That cloud owes me money.'],
    last: 'He asks which way the wind is. You tell him. "Told you so", he says. He was a sailor for fifty years, and he was retired for three weeks of it.' },
  kit: { role: 'Player', zh: '演員', born: 1562, home: 'london', side: 'adventure', grade: 1, skills: { tongue: 2 }, posts: ['purser'], as: [], field: 'folk', pasts: ['player'], sea: ['I have taught the cook a sonnet. Supper will be late.', 'If we sink, I should like it to be at sunset.'],
    last: 'Kit has died in front of people three hundred times, and always got up again to bow. You wait a little longer than is sensible.' },
  griet: { role: 'Weaver', zh: '織工', born: 1557, home: 'london', side: 'trade', grade: 1, skills: { wits: 2 }, posts: ['purser'], as: ['gunner'], field: 'tongues', pasts: ['scholar', 'merchant'], sea: ['Your rope is badly laid, Captain. I have laid it again.', 'In Antwerp, the sea stays where one has put it.'],
    last: 'She has folded everything that she owned into a square, and written on it who is to have what. There is something for you. It is a very good rope.' },
};

const TEN = [
  // ---- for whoever sails alone
  { id: 'ingrid', name: 'Ingrid Skaar', role: 'Cliff climber', zh: '攀崖採蛋人', born: 1569, home: 'bergen', side: 'adventure', grade: 1, skills: { craft: 2, nerve: 1 }, posts: ['lookout'], as: ['pip'], speaks: { danish: 5, german: 2 }, field: 'nature', likes: 'bold', dislikes: 'careful', pasts: ['warrener', 'fisher'],
    look: L({ coat: 0x4f6b5a, trim: 0xe8e0cc, hose: 0x3a4438, hair: 0xe2c27a, hairStyle: 'long', hatStyle: 'hood', hat: 0x7d2f24, skin: 0xf0cfae }),
    meet: 'She has a rope over her shoulder, and there are feathers on her sleeves. At home she is let down a cliff for eggs, with the sea underneath. "The rope is the dull part", she says.',
    ways: [{ label: 'Ask what one sees from down there', skill: 'craft', study: 'nature', win: '"Everything", she says. Then she tells you all of it, and her soup goes cold.', lose: 'You ask if the eggs are good. She looks at you as if you had asked whether the sea is wet.' }, { label: 'Bet that you can climb the house', skill: 'nerve', lean: 'bold', win: 'You are both on the roof. The landlord is not. "Good", says Ingrid. "When do we sail?"', lose: 'You are halfway up. She passes you twice, in opposite directions.' }],
    join: 'I shall sleep up there. It is too far from the edge down here.', full: 'At home I had one rope that I trusted. Now there are two of you.', leave: 'You hold on too tightly, Captain. I am going back to my cliff.', sea: ['Eleven gannets. Fish under them. Shall I?', 'From the top you all look like buttons.'],
    last: 'She did not fall. She was always very clear about that. She asks to lie near birds.' },
  { id: 'wayra', name: 'Wayra Quispe', role: 'Runner of the Inca roads', zh: '印加驛道信使', born: 1564, home: 'callao', side: 'adventure', grade: 2, skills: { eyes: 2, craft: 1 }, posts: ['lookout', 'pilot'], as: ['pip'], speaks: { quechua: 5, spanish: 3 }, field: 'folk', likes: 'curious', dislikes: 'hard', pasts: ['warrener', 'scholar'],
    look: L({ coat: 0xa8283a, trim: 0xf0c24a, hose: 0x5b3a24, hair: 0x15100d, hairStyle: 'long', hatStyle: 'flat', hat: 0xf0c24a, skin: 0xa8683f, cloak: 0x2f4a7a }),
    meet: 'He sits by the door, with his feet already pointing outwards. His father ran messages for the last Inca, a mile and a half at a time. "The roads are still there", he says. "Nobody sends anything."',
    ways: [{ label: 'Ask how a message is kept in knots', skill: 'wits', study: 'folk', lean: 'curious', win: 'He takes off his belt and reads it to you. It is his grandmother, and she is being funny.', lose: 'You pull at the wrong end. A whole harvest comes undone.' }, { label: 'Give him a letter that must go round the world', skill: 'tongue', win: 'He weighs it in his hand. "How far is the next runner?" There is none, you say. He smiles for the first time.', lose: '"What does it say?" Nothing yet, you admit. He gives it back to you.' }],
    join: 'I have never carried anything over water. Is it uphill?', full: 'A runner hands over the message, and stops. I have looked for the place where I stop. It is not here.', leave: 'You shout at people who are already running. I shall run somewhere else.', sea: ['There is land. No, wait. Now there is land.', 'The sea has no road. How do you all bear it?'],
    last: 'He gives you the belt, and shows you the last knot. It is new. "That one is you", he says.' },
  { id: 'yusuf', name: 'Yusuf ibn Harun', role: 'Physician', zh: '醫師', born: 1539, home: 'algiers', side: 'adventure', grade: 3, skills: { wits: 3, craft: 1 }, posts: ['surgeon'], as: ['griet'], speaks: { arabic: 5, sabir: 5, spanish: 5, latin: 4, turkish: 3 }, field: 'nature', likes: 'kind', dislikes: 'hard', pasts: ['scholar'],
    look: L({ coat: 0x2f5a5f, dress: 0x2f5a5f, trim: 0xf0e9d8, hair: 0xb8b0a2, beard: 'full', hatStyle: 'coif', hat: 0xf4efe2, skin: 0xb98558 }),
    meet: 'He is bandaging the landlord\'s dog. He was born in Granada, driven out of it, and has since been a doctor in five harbours. The dog was not his patient. The landlord is.',
    ways: [{ label: 'Hold the dog', skill: 'tongue', lean: 'kind', win: 'It takes an hour, and it is not a grateful dog. "You did not ask what it would bring you", says the doctor.', lose: 'The dog has now bitten three people. He bandages you too, and says nothing about it.' }, { label: 'Name the herb in his mortar', skill: 'wits', study: 'nature', win: '"Yarrow. And how much of it?" You tell him. He looks up at last.', lose: 'You name a herb. It is a good herb. It would have killed the dog.' }],
    join: 'I bring forty jars and one opinion on ship\'s biscuit. The jars are fragile.', full: 'I have written home that I am well. I did not know which home, so I have given it to you.', leave: 'I mend people, Captain. You are making too many of them for me.', sea: ['Drink that. No, do not smell it. Drink it.', 'The whole crew is healthy. I am very suspicious.'],
    last: 'He knew what it was before anybody else did. He has labelled the jars for you, in large letters, in case you are in a hurry.' },
  // ---- for whoever has a company
  { id: 'joost', name: 'Joost Claesz', role: 'Bookkeeper', zh: '簿記員', born: 1567, home: 'amsterdam', side: 'trade', grade: 1, skills: { wits: 2 }, posts: ['purser'], as: ['griet'], speaks: { flemish: 5, german: 3, latin: 3 }, field: 'globe', likes: 'careful', dislikes: 'bold', pasts: ['merchant'],
    look: L({ coat: 0x24242b, trim: 0xf4efe2, hose: 0x24242b, hair: 0xc89a5a, hatStyle: 'brim', hat: 0x18181c, ruff: true, skin: 0xf0cfae }),
    meet: 'He has his beer in front of him, and next to it a small book in which he has entered the beer. He has worked for three houses. He found the mistake in all three, and it was always the owner.',
    ways: [{ label: 'Lay your own books on the table', skill: 'wits', win: 'He reads for a long time. "It is a disaster", he says, with shining eyes.', lose: 'He finds the place where you have written "some fish". He closes the book, quite gently.' }, { label: 'Offer him a share, in writing', skill: 'tongue', lean: 'careful', win: 'He corrects two commas, and signs.', lose: 'He reads the small print. You had hoped that nobody would.' }],
    join: 'Where is the ledger? ... You have a ledger?', full: 'I have made a column for you. It has no sum at the bottom. I could not think of one.', leave: 'The risk does not balance, Captain. I have checked it twice.', sea: ['We have eaten four more biscuits than we have.', 'The storm has cost us eleven crowns. I mention it only.'],
    last: 'The books are ruled off, dated and correct. On the last line stands: "Nothing owing."' },
  { id: 'ama', name: 'Ama Boatema', role: 'Gold weigher', zh: '金秤商', born: 1560, home: 'elmina', side: 'trade', grade: 2, skills: { tongue: 2, eyes: 1 }, posts: ['purser', 'lookout'], as: ['kit'], speaks: { spanish: 4, edo: 2, flemish: 2 }, field: 'folk', likes: 'shrewd', dislikes: 'hard', pasts: ['merchant', 'player'],
    look: L({ dress: 0xc9862c, coat: 0xc9862c, trim: 0x7d231c, hair: 0x15100d, hairStyle: 'bun', hatStyle: 'coif', hat: 0x2f6f5a, skin: 0x6f452c }),
    meet: 'Little brass figures stand on her table: a fish, a drum, a man falling out of a tree. They are weights for gold dust. She puts the falling man on the scales. "That one", she says, "is for captains."',
    ways: [{ label: 'Ask what proverb the fish stands for', skill: 'tongue', study: 'folk', win: 'She tells you, and it is about you. It is also quite fair.', lose: 'You guess. She writes it down, to tell her sisters.' }, { label: 'Find the weight that is a hair too light', skill: 'eyes', lean: 'shrewd', win: 'It is the drum. She sweeps it into her sleeve. "Nobody has seen that for four years."', lose: 'You point at the fish. The fish is perfect. The fish was made by her mother.' }],
    join: 'I weigh everything once, Captain. You I shall weigh again at sea.', full: 'I have had a new weight made. It is a captain. It is heavier than it looks.', leave: 'My mother says that a loud drum is hollow. She never met you, and yet.', sea: ['That merchant smiled too soon. Go back tomorrow.', 'Gold does not float. People should think about that more often.'],
    last: 'She gives the weights away, one to each of the crew, with the proverb. Yours is the man who falls out of the tree. "He gets up again", she says. "It is on the back."' },
  { id: 'virji', name: 'Virji Shah', role: 'Broker', zh: '古吉拉特掮客', born: 1551, home: 'goa', side: 'trade', grade: 2, skills: { wits: 2, tongue: 1 }, posts: ['purser'], as: ['griet'], speaks: { hindustani: 5, malayalam: 3, arabic: 3, swahili: 3, spanish: 3 }, field: 'tongues', likes: 'careful', dislikes: 'bold', pasts: ['merchant', 'scholar'],
    look: L({ coat: 0xf0e8d6, dress: 0xf0e8d6, trim: 0xb5452c, hair: 0x2a211c, beard: 'moustache', hatStyle: 'coif', hat: 0xb5452c, skin: 0x9a6238 }),
    meet: 'Two merchants have their hands under a cloth, and tap out prices on each other\'s fingers. He holds the cloth. He also holds a broom, with which he sweeps ants out of the way before he sits down.',
    ways: [{ label: 'Put your hand under the cloth', skill: 'wits', study: 'tongues', win: 'Three taps, a pinch, and a pause. You have bought nothing, and he has understood you perfectly.', lose: 'You seem to have bought a horse. He undoes it for you, which takes until evening.' }, { label: 'Step round the ants', skill: 'eyes', lean: 'kind', win: 'He sees where you put your feet. That was the whole interview.', lose: 'It was only one ant. He is very polite about it.' }],
    join: 'My cousins are in eleven harbours. I shall tell them that you are coming, and what you may be charged.', full: 'In the family book I have entered you among the cousins. It was the simplest thing.', leave: 'With courage like yours, Captain, one can earn a fortune once. I prefer twice.', sea: ['No, no. In this harbour a nod means no.', 'My cousin will be at the quay. He is always at the quay.'],
    last: 'He has written to all eleven cousins. For a year you cannot pay for a meal in any harbour between Mombasa and Malacca.' },
  { id: 'marietta', name: 'Marietta Corner', role: 'Spice merchant', zh: '香料商人', born: 1554, home: 'venice', side: 'trade', grade: 3, skills: { tongue: 3, wits: 1 }, posts: ['purser'], as: ['kit'], speaks: { italian: 5, greek: 3, turkish: 3, arabic: 3, french: 2 }, field: 'relics', likes: 'shrewd', dislikes: 'curious', pasts: ['merchant'],
    look: L({ dress: 0x5a2238, coat: 0x5a2238, trim: 0xe7cf8e, hair: 0x9a4a22, hairStyle: 'bun', hatStyle: 'none', ruff: true, cloak: 0x2b1a24, skin: 0xe9c4a0 }),
    meet: 'She has bought the whole table, so that nobody can sit at it. Her husband left her two ships and a great deal of bad advice. She has sold the advice. "Be quick", she says, "and be interesting."',
    ways: [{ label: 'Be quick', skill: 'tongue', lean: 'shrewd', win: 'You say one sentence. It has a sum in it. She pushes a chair towards you with her foot.', lose: 'You are quick. It is over so fast that she did not notice.' }, { label: 'Tell her which of her sacks is false saffron', skill: 'wits', study: 'nature', win: '"The third", she says. "I know. I wanted to see who else does."', lose: 'You accuse the cinnamon. The cinnamon has papers.' }],
    join: 'I shall take the cabin with the window. Which one is yours? Oh. Then you will move.', full: 'I have sold everything once, Captain, except good company. There was never enough of it to set a price.', leave: 'You collect sights, Captain. I collect debts. Let us part before I collect yours.', sea: ['Never look at what you want to buy. Look at the man\'s shoes.', 'It smells of cloves. Turn left.'],
    last: 'She leaves a will of one page. It has beaten down the notary, the priest and, as far as one can tell, Death, by eleven days.' },
  // ---- for whoever sails under a flag
  { id: 'jeanne', name: 'Jeanne Morel', role: 'Gunner', zh: '砲手', born: 1562, home: 'paris', side: 'crown', nation: 'france', grade: 2, skills: { nerve: 2, hand: 1 }, posts: ['gunner'], as: ['gunner'], speaks: { french: 5, spanish: 2 }, field: 'globe', likes: 'bold', dislikes: 'careful', pasts: ['privateer'],
    look: L({ build: 'broad', coat: 0x54407a, trim: 0xd9b565, hose: 0x2c2430, hair: 0x2a1a12, hairStyle: 'curly', hatStyle: 'flat', hat: 0x7d231c, skin: 0xd9a27a }),
    meet: 'She comes from Dieppe, has no eyebrows, and speaks rather loudly. She has served on four corsairs. Three are at the bottom of the sea, she says, and that was not the guns. The guns were excellent.',
    ways: [{ label: 'Let her look at your guns', skill: 'hand', win: 'She knocks on each, and listens, and pats the last one. "This one likes you", she shouts.', lose: 'She looks into the barrel. She takes out a nest. There is an egg in it.' }, { label: 'Light the fuse that she is holding out to you', skill: 'nerve', lean: 'bold', win: 'It was only a fuse. You did not know that. She did, and she watched your face.', lose: 'You drop it, and stamp on it, and apologise to it. The whole tavern has seen.' }],
    join: 'What? ... Yes! I SAID YES!', full: 'I have named the big one after you. It pulls to the left.', leave: 'Your powder is dry, Captain, and so are you.', sea: ['WHAT?', 'She pulls to the left. I like her.'],
    last: 'They fire all the guns, one after the other, and slowly. The big one pulls to the left.' },
  { id: 'tome', name: 'Tomé Vaz', role: 'Pilot of the India voyage', zh: '印度航線領航員', born: 1547, home: 'lisbon', side: 'crown', nation: 'portugal', grade: 3, skills: { hand: 3, eyes: 1 }, posts: ['pilot', 'lookout'], as: ['ned'], speaks: { spanish: 5, arabic: 2, malayalam: 2, swahili: 2 }, field: 'globe', likes: 'careful', dislikes: 'bold', pasts: ['fisher', 'privateer'],
    look: L({ build: 'broad', coat: 0x23405a, trim: 0xc9a14a, hair: 0x8a8178, beard: 'full', hatStyle: 'flat', hat: 0x15202c, cloak: 0x15202c, skin: 0xc58a62 }),
    meet: 'Eight times to Goa, and seven times back. He does not explain the difference. He has drawn a chart in the spilled wine, and it is better than yours.',
    ways: [{ label: 'Put your finger on the shoal that he left out', skill: 'hand', study: 'globe', win: '"So", he says. "You have been there." He wipes the table, and draws the rest.', lose: 'That is not a shoal. That is an olive.' }, { label: 'Say nothing, and pour', skill: 'eyes', lean: 'careful', win: 'After the second glass he talks about the eighth ship. After the third he asks where yours is lying.', lose: 'He says nothing either. He is much better at it.' }],
    join: 'I steer. You decide where. If you decide badly, I shall cough.', full: 'I have not coughed for a month. Have you noticed?', leave: 'I have lost one ship to a brave captain. It is enough.', sea: ['Hm.', '*coughs*'],
    last: 'He asks to be turned so that he can see the compass. "South-west, a little west", he says. "Hold that." Everybody does, long after it has stopped being the course.' },
  { id: 'hayato', name: 'Mori Hayato', role: 'Swordsman without a master', zh: '浪人', born: 1558, home: 'sakai', side: 'crown', grade: 3, skills: { nerve: 3, hand: 1 }, posts: ['gunner', 'lookout'], as: ['gunner'], speaks: { japanese: 5, chinese: 2, spanish: 2 }, field: 'folk', likes: 'hard', dislikes: 'kind', pasts: ['privateer'],
    look: L({ coat: 0x2b3a5a, trim: 0xd8d2c6, hose: 0x3a3a40, hair: 0x15100d, hairStyle: 'bun', hatStyle: 'none', skin: 0xdcb088 }),
    meet: 'There is a free place on either side of him, though the room is full. His lord lost a battle, and then everything else. He is mending a sandal, with great care. "I am not for hire", he says. "I am looking for somebody to follow. It is not the same."',
    ways: [{ label: 'Tell him about the worst thing that you ever ordered', skill: 'nerve', lean: 'hard', win: 'He listens to the end. He asks one question, and it is the right one. Then he puts on the sandal.', lose: 'You leave out the important part. He has heard the hole in it.' }, { label: 'Sit down, and wait until he has finished', skill: 'hand', win: 'It takes until the lamps are lit. "Most people speak", he says.', lose: 'You last a quarter of an hour, which you believe to be an hour.' }],
    join: 'If you give a foolish order I shall carry it out. Therefore, think.', full: 'My lord never asked what I thought. You have asked four times today. I am becoming used to it.', leave: 'You ask forgiveness before anything has happened. I cannot follow that.', sea: ['Three men on that ship are pretending not to look at us.', 'The cook holds the knife wrongly. The soup is good. I say nothing.'],
    last: 'He has written a poem of three lines, and will not have it explained. You keep it. In calm weather you believe that you nearly understand it.' },
];

/** Everybody: { id: { id, name, skill: their own, ... } }. */
export const FOLK = Object.fromEntries([...Object.entries(LONDON).map(([id, x]) => ({ id, ...MATES[id], ...x, london: true })), ...TEN].map((p) => [p.id, { ...p, skill: Object.keys(p.skills)[0] }]));
export const FOLK_IDS = Object.keys(FOLK), TEN_IDS = TEN.map((p) => p.id);
for (const p of TEN) personById[p.id] ??= { id: p.id, name: p.name, role: p.role, building: null, look: p.look, lines: [{ t: p.join }] };
