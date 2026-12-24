/**
 * Caffa in 1589, which is Feodosia: a Genoese town for two hundred years, since 1475 the Sultan's, with walls, churches, mosques and prayer houses for
 * everybody, and the largest slave market of the north. The streets are in js/city/caffa.js. The walls and towers, Saint Sergius with its carved
 * crosses, the market and those who collected money to buy people free are real. The people are invented, and what happened at the Gate is told
 * plainly: it is no joke, nothing is bought there but freedom, and nobody has to go in. See docs/GAME_DESIGN.md.
 */
import { L, gown, roll, gain } from './look.js';

const HOUSES = {
  kule: { name: 'The Quay of the Round Tower', prompt: 'Speak to the harbour officer', icon: 'harbour', who: 'iskender', kind: 'quay', stock: [[9, 'Enough for the river mouths, or for Trebizond'], [22, 'Enough for the whole sea']], food: 'Salt fish, millet, sour cream, and a side of bacon that is not on the list, because nobody here has ever heard of bacon.', mend: 'The planks come from Sinope, the pitch from the Danube, the nails from Genoa. They have been in the wall since 1380. They are still good.', hire: 'One Greek, one Tatar, one Armenian, and one who says that it is a long story. They all swear in Genoese.', hands: 'Between them they can say "pull" in seven languages' },
  bazar: { name: 'The Genoese Market', prompt: 'Enter the market hall', icon: 'market', who: 'battista', kind: 'market' },
  serai: { name: 'The Anchor of Saint Clement', prompt: 'Enter the Anchor', icon: 'tavern', who: 'mariam', kind: 'inn', sleep: 'Three nights inside the walls', nights: ['Five times a voice from a tower, three times a bell, once somebody blows a horn, and on Friday evening a hundred windows light up at the same moment. By the third night you miss whichever of them is not there.', 'The wind comes off the steppe, and smells of wormwood. There is nothing between you and China but grass.', 'You sleep in a Genoese bed. There is a coat of arms over your head, and it is a castle, and a mouse lives in the gate.'], listen: 'At the long table' },
  gate: { theme: 'court', name: 'The Gate of the Rowers', prompt: 'Go to the Gate of the Rowers', icon: 'lock', who: 'tadeusz' },
  wells: { theme: 'patio', name: 'The Street of the Wells', prompt: 'Walk down the street of the wells', icon: 'gem', who: 'nazeli' },
  sergius: { name: 'Saint Sergius', prompt: 'Enter the Armenian church', icon: 'church', who: 'hakob', kind: 'church', listen: { label: 'Stand among the stone crosses', hint: 'No two of them are alike', title: 'Lace, but of stone', text: 'They are let into the wall wherever there was room: crosses that have begun to grow, with leaves, and grapes, and small birds. Every family that arrived here from the burnt cities brought one along, or had one cut. "One cannot carry a house", says Father Hakob. "But one can carry a stone, if there are enough of one."' }, box: { label: 'Put something into the bag for the Gate', text: 'It is an ordinary linen bag, and it hangs beside the door at the height of a hand. In the mosque hangs one too, and in the prayer house of the Karaites. On the first of the month they empty them out on the same table.' }, read: { label: 'Read in the book of the town', hint: 'The scribes here have written down everything for three hundred years', study: 'folk', speech: 'greek', dc: 13, win: 'In 1347 a ship went from here to Messina, and had the plague on board, and the scribe has written: "We did not know. God forgive the wind." After that there is half a page with nothing on it.', lose: 'It is in Armenian. You hold it the wrong way up, and a boy turns it round for you, and it helps less than you would think.', tip: ['sudak', 'cherson'] } },
};

const PEOPLE = [
  { id: 'iskender', name: 'Iskender', role: 'Harbour officer, son of a Genoese who stayed', building: 'kule', look: L({ skin: 0xe6bc94, hair: 0x4a3020, beard: 'short', dress: 0x3a4a7a, coat: 0x3a4a7a, hatStyle: 'turban', hat: 0xf4efe2 }), lines: [
    { t: 'My grandfather was called Alessandro. Then there was a siege of five days, and since then we have been called Iskender. It is the same man. He had a horse.' },
    { t: 'Little Constantinople, they say. We have as many tongues, and fewer cats.' },
    { t: 'That gate? It has another name in the books. Go in, or do not go in. But do not stand in front of it and look. That is worst.' } ] },
  { id: 'battista', name: 'Giovanni Battista', role: 'The last of the Genoese', building: 'bazar', look: L({ skin: 0xe6bc94, hair: 0xb8b0a4, beard: 'short', coat: 0x7a2f2a, ruff: true }), lines: [
    { t: 'Fur from Muscovy, caviar from the Don, and grain. I had a cousin in the other business, at the Gate. We do not eat together. I know that this is not much.' },
    { t: 'Once a week I wind up the clock in the tower of Saint Clement. It has shown the time in Genoa since 1390.' },
    { t: 'The Venetians? Is there still a Venice? One hears so little.' } ] },
  { id: 'mariam', name: 'Mariam', role: 'Keeper of the Anchor, a Karaite', building: 'serai', look: gown(0x2f6a5a, { skin: 0xf0c8a4, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xe9dcc0, apron: 0xf4efe2 }), lines: [
    { t: 'On Fridays the Muslims do not come, on Saturdays I do not, on Sundays the Christians do not. On Mondays there is a fight for the tables.' },
    { t: 'A pie with mutton in it, as large as a hand, and one eats it standing. If one sits down to it, one eats eleven.' },
    { t: 'I give the ones who come out through that gate a pie, and do not ask anything. They always eat only half. They have put away the other half before you can look.' } ] },
  { id: 'tadeusz', name: 'Brother Tadeusz', role: 'Buys people free', building: 'gate', look: L({ skin: 0xf0c8a4, dress: 0xe9dcc0, coat: 0xe9dcc0, hair: 0x8a8078, beard: 'none', hatStyle: 'none' }), lines: [
    { t: 'I came to buy one. My brother. He had been sold on, two days before. So I had the money, and I was standing there. That was nineteen years ago.' },
    { t: 'They ask me whether it does any good. For every one that I take out, ten go in. That is right. Ask the one.' },
    { t: 'The bag comes from three houses of God. The merchants think that this must be a trick.' } ] },
  { id: 'nazeli', name: 'Nazeli', role: 'Strings beads, speaks everything', building: 'wells', look: gown(0x8a4a6a, { skin: 0xe6bc94, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xf4efe2 }), lines: [
    { t: 'Every people has dug its own well here. It is the same water. We have tried it.' },
    { t: 'I am Armenian from my mother, Greek from my father, and Tatar from the street. I count in Genoese. I dream in soup.' },
    { t: 'Eight beads. It was seven for a hundred years. Now I have to learn to say it: wo-ter. You all sound as if you had some in your mouth.', if: (s) => (s.towns?.caffa?.words || 0) >= 7 } ] },
  { id: 'hakob', name: 'Father Hakob', role: 'Priest and scribe', building: 'sergius', look: L({ skin: 0xe6bc94, dress: 0x26242a, coat: 0x26242a, beard: 'full', hair: 0x4a3a2a, hatStyle: 'hood', hat: 0x26242a }), lines: [
    { t: 'We came here from Ani, by way of everywhere. We are always on the point of going home. The church has very thick walls.' },
    { t: 'I copy one page a day. At the end of a book one writes one\'s name, and asks the reader for a prayer, and complains about the cold. It has been like that for a thousand years.' },
    { t: 'The bag beside the door is not for the roof.' } ] },
  { id: 'devlet', name: 'Devlet', role: 'Eleven, can ride, and would like you to know it', building: null, look: L({ build: 'child', skin: 0xe0b088, coat: 0x2f7f8f, hair: 0x1f1a16, hatStyle: 'cap', hat: 0x6a4a2a }), lines: [
    { t: 'I had a horse before I had teeth. My mother says so.' },
    { t: 'You have a wooden horse, and it goes only where the wind goes. Mine goes only where HE goes. It is nearly the same.' },
    { t: 'In winter one can ride to Taman. Over the sea! With a cart! Only one must not stand still and talk.' } ] },
];

// ---- the word for water, at seven wells
const WELLS = [
  { who: 'An old Turkish soldier lets the bucket down, listens to it, and says "Su".', ask: 'Which "su" is it?', say: 'su', right: 'Turkish', wrong: ['Genoese', 'Slavonic'], text: 'Two letters. "One can say it even with a dry mouth", says the old man. "That is why."' },
  { who: 'A woman with a jug on her head goes by without spilling. "Neró", she says to the child behind her, and the child is all wet.', ask: 'Neró. Which well are you at?', say: 'neró', right: 'Greek', wrong: ['Armenian', 'Turkish'], text: 'It means "the fresh one", says Nazeli. "It has meant that for a thousand years, and they still say it as if it had come up this morning."' },
  { who: 'Father Hakob\'s housekeeper is washing cabbages. "Jur", she says, and holds up a dripping hand.', ask: 'Jur. And whose is that?', say: 'jur', right: 'Armenian', wrong: ['Greek', 'Circassian'], text: '"From the mountain where the ship stood still", says Nazeli. "We have had enough of it since then."' },
  { who: 'Giovanni Battista is watering one single geranium. "Ægua", he says, tenderly.', ask: 'It sounds nearly like church. Nearly.', say: 'ægua', right: 'Genoese', wrong: ['Latin', 'Slavonic'], text: 'It is Latin that has spent a thousand years by the sea. "In Venice they cannot even say that", says Giovanni Battista.' },
  { who: 'A big fair man, with a mark on his ankle, drinks out of both hands for a long time. "Voda", he says at last, and wipes his face, and stays there.', ask: 'Voda. Where does he come from?', say: 'voda', right: 'Slavonic', wrong: ['Circassian', 'Genoese'], text: 'Brother Tadeusz brings them here first, when they come out. Before the pie, before the priest. "He has been free since eleven o\'clock", says Nazeli softly.' },
  { who: 'A rider in a long coat with silver tubes on his chest waters the horse first. To the horse he says "Psy".', ask: 'Psy. It is very short, and the end of it whistles.', say: 'psy', right: 'Circassian', wrong: ['Hebrew', 'Turkish'], text: '"He says that every river at home has it at the end of its name", says Nazeli. "And in between are sixty letters that nobody else can say. He says it is so that nobody asks for the way."' },
  { who: 'Mariam has come out of the Anchor with a copper bowl, and pours it over her hands, first over the right one, then over the left. "Mayim", she says.', ask: 'Mayim. The oldest of them, perhaps.', say: 'mayim', right: 'Hebrew', wrong: ['Armenian', 'Greek'], text: '"It is always more than one", says Mariam. "There is no word for one water. We think that this is quite clever."' },
];
function wells(T) {
  const { G, s, w } = T, n = w.words || 0, q = WELLS[n], wait = Math.floor(w.miss ?? -9) >= Math.floor(s.day);
  if (!q) return [{ label: 'Say good morning at all eight wells', icon: 'gem', run() { T.back('wells', 'Water', 'Su, neró, jur, ægua, voda, psy, mayim. And from the end of the street a child\'s voice, very proud: "WO-TER!"', gain(T, { morale: 6, calm: 2 })); } }];
  const opts = [q.right, ...q.wrong].sort((a, b) => ((a.length * 7 + a.charCodeAt(1) + n * 5) % 11) - ((b.length * 7 + b.charCodeAt(1) + n * 5) % 11));
  return [{ label: n ? `Go on to well number ${n + 1}` : 'Ask what "water" is called here', icon: 'gem', hint: wait ? 'Tomorrow. Everybody in the street is still laughing' : `${n} of 7 beads on the thread`, disabled: wait, run: () => G.panel({ type: 'event', icon: 'gem', theme: 'patio', title: `Well number ${n + 1}`, text: `${q.who}\n\n"Well?" says Nazeli. "${q.ask}"`, choices: opts.map((o) => ({ label: o, run() {
    if (o !== q.right) { w.miss = s.day; return T.back('wells', `That is not ${o}`, 'It is repeated from door to door, all down the street, until somebody at the far end falls off a stool. Nobody means it badly. You are given a drink.', gain(T, { morale: 3 }), false); }
    w.words = n + 1; const last = n + 1 === WELLS.length; T.back('wells', q.say[0].toUpperCase() + q.say.slice(1), `${q.text}${last ? '\n\nShe pulls the thread tight. There are seven beads on it, and none is like the other, and she puts it round your wrist. "Now you can get something to drink from here to China", she says. "And how do YOU say it?" You tell her. The whole street tries it. An eighth bead is looked for.' : ''}`, gain(T, last ? { morale: 10, learn: ['tongues', 5], gift: 'sevenbeads' } : { learn: ['tongues', 1] })); } })) }) }];
}

// ---- the Gate
const HELD = [
  { id: 'oksana', name: 'Oksana', of: 'from a village on the Dnieper', price: 80, text: 'She does not say thank you. She asks whether it is true, and she asks Brother Tadeusz, not you. Then she walks out through the gate, and as far as the corner, and stands there. After a while one can hear her sing, very quietly, as one tries out a leg. She has a grandfather, she says. He went off to burn a town, before her father was born, and never came home. Everybody at home still tells of him. He is supposed to have had a very long pipe.' },
  { id: 'brothers', name: 'Osip and Maksim', of: 'brothers, eleven and nine', price: 120, text: 'They have been holding each other by the sleeve for so long that the cloth has gone shiny. Mariam comes with two pies. They eat half of each. "There is a cart with salt going north on Thursday", says Brother Tadeusz, "and the driver is a decent man. He was in here himself." On Thursday they sit on the salt, and still have hold of the sleeve. The smaller one waves with the other hand.' },
  { id: 'tlepsh', name: 'Tlepsh', of: 'a smith from the mountains', price: 150, text: 'He asks to have the chain. Brother Tadeusz thinks that he has heard wrongly. The smith goes with it to the harbour, where somebody has a fire, and is there until the evening. When he comes back it is a hinge, and a latch, and eleven good nails. He gives them to Mariam. The next morning he walks off eastwards, along the beach, towards the snow.' },
  { id: 'anna', name: 'Old Anna', of: 'whom nobody has asked for', price: 30, text: 'She has been here for so long that she knows the names of all the guards\' children. "But where should I go?" she says. Nobody has an answer to that, and it is very quiet. Then Father Hakob clears his throat. The housekeeper has been saying for years that there is too much cabbage for one. Anna thinks about it. She takes her spoon with her.' },
];
function gate(T) {
  const { G, s, w } = T, n = w.freed || 0, c = HELD[n], shut = s.day < (w.shut ?? -1), free = (paid) => {
    w.freed = n + 1; if (c.id === 'oksana') w.oksana = 1; G.lean('kind'); const last = n + 1 === HELD.length; return { last, rewards: [...gain(T, { fame: 8 + n * 3, morale: 8, fortune: last ? 1 : 0 }), ...(paid ? [`-${paid} crowns`] : [])] }; };
  const end = '\n\nBrother Tadeusz draws a line in his book, under the last name. Beneath it the page is empty. "Until Thursday", he says. "On Thursday they bring the next ones." He shuts the book, and looks at it. "Today it is empty. I have waited nineteen years to see that. Would you like to see it too?" You both look at the empty page for some time.';
  if (!c) return [{ label: 'Put something in the bag', icon: 'coin', hint: '25 crowns. It is Thursday again', disabled: T.poor(25) || s.day - (w.bag ?? -99) < 7, run() { T.pay(25); w.bag = s.day; T.back('gate', 'The bag', 'Brother Tadeusz writes it down, without your name. "There will be somebody", he says.', [...gain(T, { morale: 5, fame: 3 }), '-25 crowns']); } }];
  return [
    { label: `Pay for ${c.name}, ${c.of}`, icon: 'coin', lean: 'kind', hint: shut ? 'Nobody is let in for some days' : `${c.price} crowns, and a paper that says that nobody owns them`, disabled: shut || T.poor(c.price), run() { T.pay(c.price); const r = free(c.price); T.back('gate', c.name, `${c.text}${r.last ? end : ''}`, r.rewards); } },
    !w.night && roll(T, 'gate', { label: 'Ask Brother Tadeusz about the old drain', title: 'Under the wall', icon: 'moonstar', hint: shut ? 'Not now. They are counting' : 'The Genoese have built it. It comes out beside your ship. It can only be done once', disabled: shut, check: { skill: 'craft', study: 'relics', dc: 14, past: 'privateer', lean: 'bold' },
      win: `He looks at you for a long time. "Tonight", he says. It is as high as a table, and two hundred paces long, and at the seventh pace a rat comes towards you and turns round out of courtesy. You count: one lamp, one rope, and behind you somebody who is breathing very quietly. At the other end there is a smell of tar, and stars.\n\n${c.text}`, lose: 'You are nearly at the grating when a dog barks. It is over quickly. Nobody is hurt. Somebody writes something down. They put a new lock on the drain, and you pay for the lock, and for the dog. Brother Tadeusz says nothing, and then he says, "You did go in". The gate stays shut for ten days.',
      done(ok) { w.night = 1; if (ok) return free(0).rewards; const n2 = Math.min(s.player.gold, 90); if (n2) T.pay(n2); w.shut = s.day + 10; return [`-${n2} crowns`, 'The Gate is shut for ten days']; } }),
    { label: 'Take their messages with you', icon: 'letter', lean: 'kind', hint: w.post ? 'They are in your sea-chest' : 'It costs nothing', disabled: !!w.post, run() { w.post = 1; G.lean('kind'); T.back('gate', 'What they say', 'Hardly anybody can write. So they say it, and you write. "Tell them that I am alive." "Tell them that the cow is Hanna\'s." "Tell them not to wait. No. Do not tell them that." It gets dark over it. You have written in very small letters, and all the paper is full.', gain(T, { morale: 4, learn: ['folk', 3] })); } },
  ].filter(Boolean);
}

export const CAFFA = {
  id: 'caffa', name: 'Caffa', theme: 'caffa', speech: 'turkish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The wall runs right round the bay, over the hills and down again, with thirty towers in it, and on each is a stone with somebody\'s coat of arms: a castle, an eagle, a saint with a dragon. The Genoese have gone. Nobody has taken down the saint. Behind it stand pointed hats of churches, round hats of mosques, and roofs up to the sky. A hundred ships lie in front, and it is loud, and rich, and smells of fish and fur. Only on one side of the harbour it is quite still. There is a gate, and nobody is looking at it.',
    again: ['The clock on Saint Clement\'s tower strikes for Genoa. It is always a little too early here.', 'The wind comes off the steppe today. All the washing in the town points at the sea.'],
    towed: 'A galley brings you in. Its oars go up and down very evenly, and nobody on your ship talks. When you want to thank them, the drum has begun again already.',
    kule: 'A thick round tower stands with its feet in the water, and the cross of Genoa is still over the door. Iskender has hung his turban on it, because it is hot. "It holds very well", he says.',
    bazar: 'It is a hall with nine arches. Under the first they are shouting in Turkish, and under the last in something that nobody has identified yet. Giovanni Battista is sitting on a barrel of caviar, with a small bone spoon in his buttonhole.',
    serai: 'One long table goes through the whole house, and everybody sits at it. "I had four tables", says Mariam. "Then there were four opinions." She puts down a pie in front of you. It is steaming.',
    gate: 'It is a yard with high walls. There are benches along them, and on the benches people are sitting, quite quietly, as one sits when one has stopped asking how long. You see a girl plaiting a smaller girl\'s hair. A friar in a grey-white habit is going from one to the next, and says something to each, and writes. Then he sees you. "You can go out again", he says. "Most people do. I should not think badly of you." He holds the door open.',
    wells: 'It is only an alley, with steps, and a fig tree across it like a roof. But there are seven wells in it, one after the other, with seven different buckets, and Nazeli sits in the middle, with a bowl of beads in her lap and a needle between her teeth. "Whoever wants to buy something here", she says, "must first be thirsty."',
    sergius: 'You have to go down two steps, and there is a smell of wax and old paper. All the walls are full of crosses, as if somebody had pressed ferns between the stones. In a corner Father Hakob is blowing on his ink.',
  },
  fee: 'Iskender takes {n} crowns, and writes it down twice: once for the Sultan, and once in Genoese, out of habit.',
  market: { flag: 'crimea', sells: { caviar: 0.6, furs: 0.4, hides: 0.6, wax: 0.4, salt: 0.6 }, guests: ['wool', 'silk'], wants: ['tin', 'broadcloth', 'wine', 'linen', 'pepper', 'glass', 'coffee'], greet: 'Fur, fish and salt. The other thing is not sold in this hall. Not while I am sitting in it.' },
  tells: ['sudak', 'ayudag', 'balaklava', 'cherson', 'taman'],
  idle: ['"In the year of the ice they went over to Taman with the cannon", says a man. "The cannon is still on its way."', '"The Khan has got a fountain that weeps", says somebody. "No, he has not", says somebody else. "He has only ordered it."', '"My father said that when the Genoese sailed away one of them forgot his dog", says the woman beside you. "All the dogs here understand when one says \'Sit\' in Italian."'],
  choices: { wells, gate },
  goal: (T) => ((T.w.words || 0) < WELLS.length ? { text: 'In the street of the wells water has seven names', building: 'wells' } : null),
};
