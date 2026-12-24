/**
 * Sealed letters: quests that each lead to one hidden discovery. They wait on the Adventurers' board and in the Library.
 *   find: the id of the discovery, of any kind. needs: what the captain must have or know first (G.meets in ../discoveries.js).
 *   text: the request. hints: three, from riddle to nearly plain. The first comes with the letter, the giver sends another each time
 *   you come home without it, and Dr Bewick can be asked for one (field: what the question is about).
 *   tale: a longer quest with its own steps, see tales.js.
 */
import { all } from './packs.js';
export const SEEKS = [
  { id: 'puffing', find: 'porpoise', field: 'nature', title: 'The Pig that Puffs', giver: 'The cook of Trinity House', needs: {}, reward: { gold: 45, fame: 5, xp: ['adventure', 20] },
    text: '"We are to serve it on Friday, because it is a fish. The new priest says that a fish does not sneeze. Find me one alive, Captain, and tell me who is right."',
    hints: ['It is a pig that never saw a sty. It is a fish that comes up to breathe. You have passed it already.', 'You will hear it before you see it: one puff, like a kettle. It does not go far from the river.', 'Where the Thames has grown so wide that you can no longer shout across it, go slowly, and look for a small dark back.'] },
  { id: 'pharosq', find: 'pharos', field: 'relics', title: 'The Belfry with No Bell', giver: 'Dr Lucian Bewick', needs: { found: ['dover', 'reculver'] }, reward: { gold: 80, fame: 8, xp: ['adventure', 35] },
    text: '"A verger writes to me that his belfry has no stair for a ringer, no beam for a bell, and soot at the top. He asks what kind of priest needed so much smoke. I should like to know that too."',
    hints: ['It is older than the church that leans on it. It is older than the word for church.', 'Think of the flat red bricks in the walls at Reculver. Where else on the coast of Kent have you drawn a castle and a cliff?', 'It stands on the cliff beside Dover Castle, a little to the west. You must know something of Antiquities to see it for what it is.'] },
  { id: 'lanterns', find: 'wisps', field: 'folk', title: 'Lamps with Nobody', giver: 'A widow in Leigh', needs: { study: { folk: 1 } }, reward: { gold: 90, fame: 10, xp: ['adventure', 40] },
    text: '"My husband followed a light, and was found in the spring. They say that he was drunk. He was never drunk on a Tuesday. Go and see what he saw."',
    hints: ['They dance, and nobody holds them. They bow when you breathe. They hate rain, and they are never seen by honest people, because honest people are in bed.', 'The marsh makes them, when it is warm. Where the river ends there is a great deal of marsh.', 'Lie off the Essex shore in the warm half of the year, late, on a night without rain. Then wait for Daring or Fieldcraft to tell you what to do.'] },
  { id: 'soup', find: 'shark', field: 'nature', title: 'The Fish that Eats Soup', giver: 'A frightened captain', needs: { study: { nature: 2 } }, reward: { gold: 150, fame: 14, xp: ['adventure', 70] },
    text: '"It was longer than my ship, and its mouth was open. It swam past. It did not bite. I have not slept since. Tell me that it does not bite."',
    hints: ['It has the largest mouth in the sea, and hardly any use for it. It is where the water is green and thick with life too small to see.', 'It follows the warm months up the western side of the land. In the east nobody has ever heard of it.', 'Try the far end of Cornwall when summer begins. Later, ask the Manxmen.'] },
  { id: 'elder', find: 'garefowl', field: 'nature', title: 'The Puffin\'s Big Brother', giver: 'Pip\'s cousin, on Man', needs: { found: ['puffin'], study: { nature: 3 } }, reward: { gold: 180, fame: 16, xp: ['adventure', 90] },
    text: '"Pip says you have seen a puffin. That is nothing. I have seen one that came up to here. Nobody believes me. Pip does not believe me, and Pip believes in mermaids."',
    hints: ['It has wings, and has never left the ground. It has a black coat, and has never been to a funeral. That may change.', 'You will need to know the birds well, and you must have looked at the castle on the west side of Man.', 'South of Man there is a small island called the Calf. Go in early summer, and go quietly.'] },
  { id: 'dragon', find: 'seadragon', field: 'nature', title: 'A Tooth from Nowhere', giver: 'Étienne Marchand, tailor', needs: { found: ['lyme'] }, reward: { gold: 160, fame: 14, xp: ['adventure', 75] },
    text: '"A lady wishes this set in a brooch. It is a tooth. Captain, I have measured many people, and nobody has teeth like this. Where is the rest, and is it hungry?"',
    hints: ['It swam, and it is made of stone. It has been dead for longer than there has been a Friday.', 'You have been to the place already, and taken home the wrong stones. You will want better tools than a sailor\'s knife.', 'Buy the digger\'s bundle at the shipyard, learn some Natural history, and go back to the cliffs just east of Lyme.'] },
  { id: 'kingship', find: 'boatgrave', field: 'relics', title: 'The Uncle\'s Spade', giver: 'A fisherman of Orford', needs: { found: ['orford'], study: { relics: 2 } }, reward: { gold: 190, fame: 18, xp: ['adventure', 90] },
    text: '"My uncle paid the Crown for a paper that lets a man dig for gold. He dug one day, and came home without his spade. I want to know what he saw. I would also like the spade."',
    hints: ['It sailed one time, over dry land, and it has not moved since. Its captain is still aboard.', 'You must learn to know a ship when it is wearing grass. There is a field at Pegwell Bay that can teach you.', 'Look at the high ground over the river Deben, south of Orford. You will need Antiquities 4.'] },
  { id: 'below', find: 'lyonesse', field: 'folk', title: 'A Rent Unpaid', giver: 'The Duchy of Cornwall', needs: { found: ['landsend'], study: { folk: 2 } }, reward: { gold: 260, fame: 24, xp: ['adventure', 130] },
    text: '"In the rolls of the Duchy there are one hundred and forty parishes that have paid no rent for five hundred years. We have written to them. Kindly find out why there has been no answer."',
    hints: ['Its bells are quiet and its fields are wet. One man rode out of it, on a white horse, and did not look round.', 'Ask at Tintagel, ask at Land\'s End, ask in Scilly. Each of them has a third of the truth, and does not know it.', 'On a calm day, look straight down into the water between the Isles of Scilly.'] },
  { id: 'stork', find: 'urk', field: 'globe', title: 'Where They Come From', giver: 'A midwife of Wapping', needs: { study: { globe: 1 } }, reward: { gold: 110, fame: 10, xp: ['adventure', 45] },
    text: '"A Dutch sailor\'s wife tells me that I have it all wrong. Where she was born, she says, the father rows out for them, and there is a key. I have been doing this for thirty years, Captain. Go and look."',
    hints: ['It came a long way, and it did not walk. It has a door that nobody has seen. A girl is cheaper.', 'It lies in a sea that is nearly a lake, in a country that is nearly a sea.', 'Go in past Texel, and look for a very small island in the middle of the Zuiderzee. It is in the water beside it.'] },
  { id: 'merman', find: 'plompe', field: 'folk', title: 'A Husband\'s Curse', giver: 'A notary of Flushing', needs: { found: ['edam', 'dunwich'], study: { folk: 2 } }, reward: { gold: 240, fame: 22, xp: ['adventure', 120] },
    text: '"I have the deeds of fourteen villages, and I cannot find the villages. The last tenant wrote in the margin: He was right to be angry. Who was, Captain? And is he finished?"',
    hints: ['He asked for his wife, and they laughed. He has been taking the rent ever since, twice a day.', 'You have drawn a woman who was kept, and a town that went over a cliff. Put the two pages side by side, and go where both of them are true.', 'It stands on the south shore of Schouwen, in Zeeland, and it is the only thing there that is still standing.'] },
  { id: 'seaclock', find: 'seaclock', field: 'relics', title: 'The Abbot\'s Sea-Clock', giver: 'Dr Lucian Bewick', tale: 'seaclock', needs: { found: ['reculver', 'pharos'], study: { relics: 3, globe: 2 } }, reward: { gold: 320, fame: 40, xp: ['adventure', 180] },
    text: '"Half a page, Captain, out of a fire. It speaks of a machine that told the sea what to do. If any of it still exists, it is in the dark, and it is waiting for somebody who can count. It will need patience and a good head rather than guns."',
    hints: ['', '', ''] },
  ...all('seeks'),
];
export const seekById = Object.fromEntries(SEEKS.map((x) => [x.id, x]));
export const seekFor = Object.fromEntries(SEEKS.map((x) => [x.find, x]));
