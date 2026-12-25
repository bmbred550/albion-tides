/**
 * Matavai on Tahiti in 1590, a bay of black sand under a green mountain. Europeans will not come before 1767. The streets are in js/city/matavai.js.
 * Real: the great double canoes; the arioi, a company of players and dancers who travel from island to island, and may make fun of chiefs; tattooing, which has its name from here (tatau); breadfruit, put down in pits to last through the
 * bad months; that captains found their way by stars, swell, clouds and birds, and that Tupaia of Raiatea knew some seventy-four islands by heart in 1769; that iron nails would one day pull Wallis's ship to pieces here. The people are invented.
 */
import { craft, sayings } from './east.js';
import { moana } from './moana.js';
const HOUSES = {
  blacksand: { name: 'The Black Sand', prompt: 'Speak to the man with the canoes', icon: 'harbour', who: 'terii', kind: 'quay', stock: [[14, 'Enough for the islands'], [40, 'Enough for the way to the sunrise']], food: 'Breadfruit, fresh and from the pit, pigs, bananas in seventeen kinds, and nuts for drinking.', mend: 'They sew her up. The carpenter turns away. Then he turns back, and asks how one does that.', hire: 'They bring their own pillow, and an uncle to see them off.', hands: 'They never ask how far it is' },
  leafmarket: { name: 'The Shade by the River', prompt: 'See what there is', icon: 'merchants', who: 'purea', kind: 'market' },
  arioi: { name: 'The Long House of the Players', prompt: 'Go where the drums are', icon: 'tavern', who: 'tavi', kind: 'inn', sleep: 'Three nights, and nobody sleeps in the first', nights: ['They are playing the arrival of a foreign ship. The captain has a very large hat, and falls over everything. You laugh. Then you recognise your own walk.', 'The drums go on until the moon is down, and then the crickets do.', 'It smells of flowers and wood smoke, and rain comes down from the mountain on bare feet.'], listen: 'What the players make fun of' },
  tattooer: { theme: 'yard', name: 'The House of the Small Hammer', prompt: 'Listen to the tapping', icon: 'star', who: 'hina' },
  starhouse: { theme: 'yard', name: 'The House of the Captain Without a Chart', prompt: 'Ask where everything is', icon: 'globe', who: 'maui' },
};
const PEOPLE = [
  { id: 'terii', name: 'Teriʻi', role: 'His are the canoes, and the beach they lie on', building: 'blacksand', look: moana({ coat: 0xb5402f, build: 'broad' }), lines: [
    { t: 'That one there holds three hundred men. We have a hundred and sixty of that sort. No, not I alone. My cousin as well.' },
    { t: 'The nails in your ship are beautiful. I only want to say that. If one or two of them should be too many for you.' } ] },
  { id: 'purea', name: 'Purea', role: 'Has the breadfruit, and therefore everything else', building: 'leafmarket', look: moana({ dress: 0xc9582f, coat: 0xc9582f }), lines: [
    { t: 'One plants a tree when a child is born. It bears for seventy years. After that one does not have to worry about the child any more, and may go and swim.' },
    { t: 'In the pit it goes sour, and smells. For years. In a bad season one is glad of it. In a good season one digs it up for guests.' } ] },
  { id: 'tavi', name: 'Tavi of the Arioi', role: 'Player. He may say everything', building: 'arioi', look: moana({ coat: 0xe0b83a, trim: 0x2f6f5a }), lines: [
    { t: 'We come in sixty canoes, with drums, and for a week nobody quarrels, because everybody is laughing at the chief. Then we go on. The chief pays for it. He knows why.' },
    { t: 'May I borrow your hat? Only for tonight. And your walk.' } ] },
  { id: 'hina', name: 'Hina', role: 'Writes on people', building: 'tattooer', look: moana({ dress: 0x5a3a2c, coat: 0x5a3a2c }), lines: [
    { t: 'The comb is made of bone, the black comes from the nut that one burns for light. The rest is patience, and it has to be yours.' },
    { t: 'What it means? This one says that he has buried his father. This one: that he has crossed over to Hawaiʻi. That one there: that he had been drinking.' } ] },
  { id: 'maui', name: 'Tupa', role: 'Captain. Has never in his life been lost', building: 'starhouse', look: moana({ coat: 0xf0e6cc, hair: 0xb8b0a4 }), lines: [
    { t: 'You have drawn the sea from above. Who looks at it from there? The birds. And they do not need it.' },
    { t: 'Whoever wants to go to the sunrise must not wish to be there soon. Down in the south the wind blows from the evening side. It is cold there, and it does not stop. I turned back. I had forgotten my cloak.' } ] },
];
const tatau = craft('tattooer', 'marked', { label: 'Lie down on the mat', title: 'Ta-tau, ta-tau', icon: 'star', hint: 'It is quite a small one', check: { skill: 'nerve', study: 'folk', dc: 13, past: 'player', lean: 'bold' }, gift: 'tattoo', learn: ['folk', 3],
  win: 'Ta-tau, ta-tau, ta-tau goes the little hammer. It is a comb with twelve teeth, and it wanders along behind your ear like a very angry mouse. You count the beams in the roof. There are forty-one. Then Hina wipes it with a leaf, and holds a bowl of water for you as a mirror. "And what does it say?" you ask. She thinks. "Has come a long way, and was not in the way", she says. It is the nicest thing that anybody has said about you for years.', lose: 'After the third tap you remember something urgent. Hina does not hold it against you. She lets the half dot stay there. "To be continued", it means.',
  after: { label: 'Hold somebody else\'s hand', hint: 'The bosun is having a ship done', title: 'The bosun\'s back', text: 'It is to be a ship under full sail. The bosun grips your fingers, and sings a hymn, all the verses. In the end there is a very good canoe on his back. Hina had not seen many ships.' } });
const seaways = sayings({ house: 'starhouse', key: 'signs', label: (n) => (n ? 'Ask for the next sign' : 'Ask how he finds land'), hint: 'He asks back', title: 'Where is the land?', icon: 'globe', ask: 'What do you do?', learn: ['globe', 2], speech: 'moana', gift: null,
  wrong: '"Then you will have a long journey", says Tupa, quite friendly. "Come again tomorrow, if you are still here."',
  list: [['"It is evening. White terns fly past you, low and quick, with fish in their beaks. You cannot see any land."', 'Follow them: they are going home to their young', ['Sail the way that they have come from', 'It is the albatross that one has to follow'], '"In the evening", says Tupa. "In the morning they fly the other way, and whoever follows them then finds fish, and dies fed. And the large one with the long wings does not know himself where he lives."'],
    ['"All the clouds are moving. One is standing still."', 'Sail towards it: there is a mountain in it', ['Wait until it moves as well', 'Reef the sails, a storm is coming'], '"And if it is green underneath?" Then there is a lagoon under it, you say, and it is shining up. He slaps his knee.'],
    ['"You want to go east, and the wind has been coming from the east since you were born."', 'Go south first, until it comes from the west', ['Tack, for as long as it takes', 'Row'], '"Far to the south", says Tupa. "Farther than one likes. In the warm months there it is only cold. In the others it is no pleasure at all. And take along something to eat that does not taste good, or else it will be gone too soon."']],
  done: { label: 'Lie down in the grass beside him', hint: 'He tells the islands, one after another', text: 'He says their names, seventy-four of them, and for each he points in another direction, without opening his eyes. You have the compass in your pocket. You check three of them. Then you put it away, for it seems to you impolite.' } });
export const MATAVAI = {
  id: 'matavai', name: 'Matavai', theme: 'shore', speech: 'moana', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The mountain is so green that one would like to eat it, and it goes straight up, with waterfalls like loose threads. Below it lies black sand, and on it, as far as one can see, canoes with bows as high as steeples. Then drums begin. They have thought about how one receives somebody whom nobody was expecting. It seems that one sings. A thousand people sing, in four parts, and a very old woman steps into the water up to her knees, and calls something out to you. It is a question, and it is a long one. "She wishes to know who your grandmother is", says somebody.',
    again: ['A breadfruit is thrown to you, and then a baby is held out, so that you can see how it has grown.', 'The players are already on the beach. One of them is wearing your hat, and it is not your hat.'],
    towed: 'A war canoe with a hundred and forty paddles takes you on its rope. They have put flowers on the rope.',
    blacksand: 'The bows go up like the necks of swans, and at the top of each sits a small carved man, and looks out to sea. The sand is black and warm, and gets into everything.',
    leafmarket: 'Bananas, red ones and thick ones and some that one has to bake. Pearls in a coconut shell, beside the ginger. One gives something, and one takes something. Nobody writes anything down.',
    arioi: 'The roof is a hundred yards long, and there are no walls, so that everybody can see in. Somebody is just being a very fat chief, and the very fat chief is sitting in the front row, and weeping with laughter.',
    tattooer: 'Ta-tau, ta-tau, ta-tau. A man is lying on his stomach, and has been lying there since Tuesday. His friends are singing for him.',
    starhouse: 'In the whole house there is nothing at all: no chart, no needle, no paper. There is a mat, and there is a man on it.',
  },
  market: { flag: 'vaka', sells: { tapa: 0.9, copra: 1, yams: 0.8, pearls: 0.5 }, guests: ['featherwork', 'pandanmats'], wants: ['knives', 'broadcloth', 'copper', 'greenstone'], greet: 'Take it. No, take it. And later on you will think of something that I should like.' },
  tells: ['borabora', 'taputapuatea', 'tikis', 'kumara'],
  idle: ['"He counted the bananas", says a boy about your cook, and shakes his head.', 'The carpenter is missing eleven nails. Everybody is very sorry for him.', 'Somebody is teaching the ship\'s dog to swim. The dog knew how to, but is being polite.'],
  choices: { tattooer: tatau, starhouse: seaways },
  goal: (T) => ((T.w.signs || 0) < 3 ? { text: 'A captain without a chart knows where everything is', building: 'starhouse' } : !T.w.marked ? { text: 'Somebody is tapping with a very small hammer', building: 'tattooer' } : null),
};
