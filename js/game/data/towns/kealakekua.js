/**
 * Kealakekua on the island of Hawaiʻi in 1590, "the way of the god". No European has been here yet. The streets are in js/city/kealakekua.js.
 * Real: Līloa's son ʻUmi, who was a taro farmer and became the first to rule the whole island, and lived down here in Kona, about a hundred years ago in the time of the game; the heiau at the bay; surfing, which chiefs and
 * everybody else did; the feather cloaks, for which each bird gives only a few feathers, and is let go; the fields above the bay in long strips; the kapu; that James Cook was made much of here in January 1779, came back in
 * February with a broken mast, and was killed on the other side of the bay. People, talk and the bet with the board are invented.
 */
import { craft, sayings } from './east.js';
import { moana } from './moana.js';
const HOUSES = {
  landing: { name: 'The Canoe Landing', prompt: 'Speak to the master of the canoes', icon: 'harbour', who: 'keawe', kind: 'quay', stock: [[14, 'Enough for the islands'], [40, 'Enough for the way over the great water']], food: 'Taro, pounded and sour, so that it keeps, pigs, sweet potatoes, salt, and gourds full of water.', mend: 'They have a koa log for you that has been lying in the shade for nine years. It was meant for somebody else. They ask him. He says yes.', hire: 'Tall, calm, and they laugh when a wave comes in.', hands: 'They know every wave by its first name' },
  mats: { name: 'The Place Where One Exchanges', prompt: 'See what has come down from the mountain', icon: 'merchants', who: 'kalei', kind: 'market' },
  oven: { name: 'The House by the Oven', prompt: 'Follow the smoke', icon: 'tavern', who: 'mahana', kind: 'inn', sleep: 'Three nights under the breadfruit tree', nights: ['The oven is opened, and the whole village stands round in the steam, and is quiet for a moment.', 'Somebody tells the names of his fathers, back to the time when there was only darkness. It takes until morning. Nobody goes away.', 'There is a red glow on the clouds, over the mountain. "She is up", say the people, and lower their voices.'], listen: 'What is told by the oven' },
  heiau: { name: 'The Platform of the Priests', prompt: 'Stop where the sticks are crossed', icon: 'church', who: 'kahuna', kind: 'church', theme: 'yard', listen: { label: 'Stand still, and listen to the chant', hint: 'He does not breathe for a very long time', title: 'The song of the beginning', text: 'It begins in the dark, in the slime at the bottom of the sea. First the coral was born. Then the starfish, the worm, the mussel. Then come the fish and the seaweed, always two and two, one in the sea and one on the land that watches over it. After that the birds, the pigs, the gods. People come only in the eighth night. "In our book we come on the sixth day", you say. "And who watches over whom?" he asks.' }, box: { label: 'Lay something on the wall, and go backwards', text: 'You have a knife, and it is a good one. You lay it down on the black stones. In the morning a red feather lies there, and nobody has seen anybody.' } },
  wave: { theme: 'yard', name: 'The Beach of the Boards', prompt: 'Look at what they are doing out there', icon: 'wave', who: 'nalu' },
  feathers: { theme: 'yard', name: 'The House of the Bird Catcher', prompt: 'Go in quietly', icon: 'leaf', who: 'manu' },
};
const PEOPLE = [
  { id: 'keawe', name: 'Keawe', role: 'Master of the canoes', building: 'landing', look: moana({ coat: 0xb5402f, build: 'broad' }), lines: [
    { t: 'You came from under the sky. Did you have to stoop?' },
    { t: 'We come from Kahiki, everybody does. For a long time one sailed there and back, to fetch priests, and gods, and gossip. Then no more. I do not know why. Perhaps we had fallen out.' },
    { t: 'There are three hundred words here for the rain, and as many for the wind. You have two for each, I hear: "good" and "bad".' } ] },
  { id: 'kalei', name: 'Kaleialoha', role: 'Exchanges fish for taro, and has done nothing but', building: 'mats', look: moana({ dress: 0xe0a83a, coat: 0xe0a83a }), lines: [
    { t: 'My brother lives up there, and has taro. I live down here, and have fish. So we meet halfway up. That is the whole of our trade, and it is called: family.' } ] },
  { id: 'mahana', name: 'Mahana', role: 'Bakes for the men. Eats elsewhere', building: 'oven', look: moana({ dress: 0x8a4a30, coat: 0x8a4a30, build: 'broad' }), lines: [
    { t: 'I may not eat with the men, and I may not have bananas, and not pork. It is kapu. The gods would send a wave.' },
    { t: 'Whether I have ever tried it? What a question.' } ] },
  { id: 'kahuna', name: 'The Kahuna', role: 'Knows who watches over whom', building: 'heiau', look: moana({ coat: 0xf4efe0, hair: 0xd9d2c6, beard: 'full' }), lines: [
    { t: 'In winter Lono comes round the island, along the beach, on a tall pole with white cloth. Then there is no war for four months, and people play. You have white cloth on tall poles. It is not winter. I only mention it.' } ] },
  { id: 'nalu', name: 'Nalu', role: 'Has not been dry since she was four', building: 'wave', look: moana({ dress: 0x2f6f7a, coat: 0x2f6f7a }), lines: [
    { t: 'The chiefs have long boards of wiliwili wood, and I have a short one of breadfruit. We have the same wave.' },
    { t: 'One does not ride it. It takes one along.' } ] },
  { id: 'manu', name: 'Kiamanu', role: 'Catches birds, and lets them go', building: 'feathers', look: moana({ coat: 0xd9b23a, hair: 0x6a6058 }), lines: [
    { t: 'This bird is black, and has two yellow tufts, there, under the wings. I take a few. Then he flies off, and grows new ones, and swears at me. My father knew his father.' },
    { t: 'For a cloak one needs eighty thousand birds. This one was begun by my great-grandfather. I shall not finish it. That is not a sad thing. Somebody is waiting for it, that is all.' } ] },
];
const surf = craft('wave', 'surfed', { label: 'Take the short board', title: 'Heʻe nalu', icon: 'wave', hint: 'Nalu gives you some advice: "Now!"', check: { skill: 'nerve', study: 'nature', speech: 'moana', dc: 14, past: 'privateer', lean: 'bold' }, gift: 'fishhook', learn: ['nature', 3],
  win: 'You lie on a plank, and that is not dignified, and behind you a hill gets up. "Now!" You paddle. Then it is as if somebody had taken you by the collar, somebody very large and in a good mood. You stand up. You stand! For as long as it takes to say an Our Father you are the fastest Englishman in the world, and you do not say an Our Father. On the beach a hundred people are jumping up and down. Nalu\'s grandfather unties something from his wrist.', lose: 'The wave takes you along. It just does not take you along in one piece. You find the sea bottom, the sky, the sea bottom, and in the end your trousers.',
  after: { label: 'Go out again', hint: 'Only one. That is what everybody says', title: 'Only one more', text: 'It becomes evening. The water is gold, and then it is red. You were going to do something today. It cannot have been important.' } });
const cloak = sayings({ house: 'feathers', key: 'cloak', label: (n) => (n ? 'Ask about the next bird' : 'Help him to tie the feathers'), hint: 'He asks you things while he ties', title: 'The cloak', icon: 'leaf', ask: 'What do you say?', learn: ['folk', 2], speech: 'moana', gift: null,
  wrong: 'Kiamanu looks at you for some time. Then he ties on another feather. That is how one says "no" here.',
  list: [['"The yellow bird is worth more than the red one", says Kiamanu. "But the yellow bird is black. Why is he worth more?"', 'Because he has so few that are yellow', ['Because he sings better', 'Because he is larger'], 'He nods. "The red one is red all over, one gets a cloak out of him while one is still young. From this one I get six. Whoever wears yellow wears time."'],
    ['"The chief wears it in the battle, and it is red and yellow, and everybody can see him. Is that clever?"', 'That is what it is for: they should see him', ['No, he ought to wear green', 'Yes, for it keeps off the rain'], '"If he hides", says Kiamanu, "then who is it that we are following?" He ties. "Besides, if the other chief wins, then he gets the cloak. It has belonged to three of them already. It has always been on the winning side."'],
    ['"I shall die before it is ready. My son will, too. So for whom am I tying?"', 'For the one who will wear it', ['For the birds', 'You ought to work faster'], 'He holds it up against the light. It is as if somebody had woven a fire. "I do not know his name", he says. "He is perhaps not born for a hundred years. But he will have my shoulders. I have made it a little wide."']],
  done: { label: 'Sit down beside him, and tie', hint: 'Six feathers a day', text: 'You tie six feathers. Somewhere under the left shoulder, some day, when a king puts it on, he will be wearing a quarter of an hour of yours.' } });
export const KEALAKEKUA = {
  id: 'kealakekua', name: 'Kealakekua', theme: 'shore', speech: 'moana', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'Behind the last bay the mountain goes up, so gently and for so long that you only see where it ends when the clouds part, and there is snow. On palm trees! And then the canoes come. There are a hundred, there are five hundred, people are swimming in between them, a girl is standing upright on a plank and comes towards you on a wave, as if it were a carriage. Nobody in Europe knows that this exists. The mate has laid down his pen. "What do I call it?" he asks. A man in the first canoe laughs, and tells him.',
    again: ['"Aloha!" You had not known that one can hear a whole bay smile.', 'Somebody hangs a string of flowers round your neck, and another one round the capstan.'],
    towed: 'Sixty paddles take you in through the surf. In front stands a boy blowing a shell, with his cheeks as round as apples.',
    landing: 'Under long roofs lie canoes, some with two hulls and as long as your ship. They are black and shining, and people take off their shoes, that is, they would if they had any.',
    mats: 'Fish on this side, taro on that one. Nobody is haggling. They are talking about a wedding.',
    oven: 'A hole in the ground, hot stones, a pig, leaves, earth on top. "Now we wait", says Mahana. That seems to be the main thing.',
    heiau: 'Black stones, piled up as high as a house, quite level on top. There stand figures with their mouths wide open, and a tower wrapped in white cloth. Two sticks with a ball of white bark stand crossed before the way up. You understand them at once.',
    wave: 'Out there a wave gets up, green, with the sun in it. On the wave people are standing: men, women, a grandmother, two children on one board. They shout. It is not that they are being drowned.',
    feathers: 'It is dark, so that they do not fade. On a net as fine as hair lie red and yellow, row upon row, and it moves when you breathe.',
  },
  market: { flag: 'vaka', sells: { yams: 0.9, tapa: 0.8, featherwork: 0.5, copra: 0.7 }, guests: ['blackpearls', 'pandanmats'], wants: ['knives', 'broadcloth', 'copper', 'greenstone'], greet: 'How much? I do not know. How large is your family?' },
  tells: ['kilauea', 'refuge', 'borabora', 'humpback'],
  idle: ['"He came back", say two women. "The wave did not." It is some sort of joke.', 'Two men are playing a game with black and white stones, and a hundred others know better.', 'Somebody is asleep on a board, on the sand. He moves his feet.'],
  choices: { wave: surf, feathers: cloak },
  goal: (T) => (!T.w.surfed ? { text: 'People are standing on the waves out there', building: 'wave' } : (T.w.cloak || 0) < 3 ? { text: 'The bird catcher is tying a cloak, and would like company', building: 'feathers' } : null),
};
