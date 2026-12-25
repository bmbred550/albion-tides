/**
 * The five-star quest of the Black Sea: the coat of the ram that flew to Colchis.
 * Real: the story as Apollonius of Rhodes tells it in the Argonautica, with the dove, the helmsman Tiphys who died at Heraclea, and the four springs that Hephaestus
 * made for King Aeëtes: milk, wine, oil, and water that ran warm when the Pleiades set and cold when they rose. The cave of Sataplia, "the place of honey",
 * near Kutaisi, with three-toed footprints of dinosaurs in its limestone. Strabo's account of sheepskins that catch gold in the streams.
 * Invented: the letter, Tiphys' oar, the bronze spouts, the door, and that anything was left hanging behind it.
 */
export const PAGES = {
  ramletter: { name: 'A Greek schoolboy\'s copy', text: '"Write out ten times: Phrixus rode to Colchis on a ram, and gave its golden coat to King Aeëtes, who hung it up where a dragon looked after it. Jason came and fetched it home." Under it, in another hand: "Master, he cannot have. My uncle has been to Aia. It is still there. They gave Jason the other one."' },
  oar: { name: 'The helmsman\'s blade', draw: 'oarblade', text: 'The blade of a steering oar, on the wall of a chapel, with a candle under it. Something is scratched on it: a coast, a river with four bends, a hill. By the hill is a bee.' },
  steersman: { name: 'What stands on the handle', text: 'Greek, burned in with a hot nail. "I steered them through the rocks. I shall not see the rest. The door will ask how he STOOD, and how FAR HE WENT. I had it from a man of that country. Tiphys, for whoever steers next."' },
  guestrule: { name: 'The rule of the house', draw: 'guestrule', text: '"THUS AEËTES RECEIVES A GUEST. FIRST LET HIM WASH. THEN LET HIM BE RUBBED WITH OIL. THEN GIVE HIM WINE, AND ASK HIS NAME. AND WHEN THE LAMP IS OUT, WARM MILK, THAT HE MAY SLEEP. THE HONEY IS OURS."' },
  smithsprings: { name: 'A note by a Greek', text: '"Hephaestus made these for the king. One runs with milk, one with wine, one with oil, and one with water, and that one is warm when the Seven Sisters go down and cold as ice when they come up. I have tried all four. My name is Timon, and I cannot find the way out."' },
  dragonwalk: { name: 'The footprints', draw: 'dragonwalk', text: 'You have drawn them as they lie in the stone. The great ones go from wall to wall. The small ones came later, on top, and went looking for the honey.' },
  bronzetooth: { name: 'A tooth of bronze', text: 'As long as your hand, and hollow, with a square root. It was sown in the last footprint, point upwards. King Aeëtes had a bag of such teeth. If one sows them, one gets soldiers. You have pulled this one out in good time.' },
  goldcoat: { name: 'The coat', draw: 'goldcoat', text: 'A ram\'s skin with the legs on, hung up by four nails. In every curl sits gold as fine as flour. It is heavier than the bosun.' },
};
export const TALE = {
  title: 'The Ram\'s Coat', field: 'folk', person: 'bewick', find: 'fleece', start: ['ramletter'],
  intro: ['Dr Bewick is sitting on the floor of the Library with a sheepskin. He has poured sand over it, and is looking at it through a glass. "Do not sneeze", he says.', '"Everybody knows this story, Captain. Fifty heroes in a ship, a witch, a dragon, and all that for the coat of a ram. And I have always asked myself: why a sheep? If you are making something up, you take a lion. Nobody makes up a sheep."', '"And now look at this. A copy-book, two thousand years old, from the rubbish heaps of Egypt. A boy has been told to write the story out ten times. He has done it nine times. The tenth time he has written the truth."'],
  steps: [
    { kind: 'riddle', title: 'Two brothers', goal: 'Read the boy\'s copy, and answer the riddle with a page of your Rutter', page: 'ramletter',
      text: 'On the back, very small, the boy has written down how his uncle went:', verse: ['Two brothers stood in the door and fought,', 'And ground to flour what the water brought.', 'A lady went first, and left them her tail.', 'Since then they are quiet. Go by them, and sail.'],
      answer: ['rocks'], ask: 'Which page of your Rutter is it?',
      right: 'The Clashing Rocks, and the lady is the dove. So the uncle came through the Bosphorus, on the track of the Argo, stop by stop. And the next one who could tell the way is the man who steered her. He never got home. He died at Heraclea of a cold, and they buried him there with his oar.',
      wrong: ['There are two of something there. But they have never in their lives had a quarrel.', 'You hold your page beside the verse. They have nothing to say to each other.', 'It is a door, in a way. Nobody has lost a tail in it.'],
      hints: ['The brothers are not people. They stood in a door made of water.', 'The lady who went first could fly.', 'The Argonauts sent a dove ahead of them. Which door did they have to go through?'] },
    { kind: 'search', title: 'The man who steered', goal: 'Sail to Heraclea, on the south coast, and ask for the helmsman\'s oar', lon: 31.36, lat: 41.36, radius: 120, page: 'oar',
      text: 'Tiphys, the helmsman of the Argo, is buried at Heraclea. The people there are Greeks and Turks, and both light candles to him. The Greeks say that he is Saint Phocas, and the Turks say that he is somebody\'s grandfather. It does not seem to disturb him.',
      look: 'Ask for the sailor who had a cold', scene: 'A chapel as large as a wardrobe, over the harbour. In place of a picture there hangs a piece of black wood, taller than you, and flat at one end. Fishermen have kissed it so often that it shines. An old man keeps the key. He is also the postman.',
      ways: [
        { label: 'Ask him, as one helmsman another', skill: 'tongue', speech: 'greek', study: 'folk', dc: 14, past: 'fisher', lean: 'kind', win: '"You steer?" He looks at your hands, and then he lifts the oar off its hooks and lays it across them. "He does not get to hold a hand very often", he says. It is heavy, and it lies well. And now you see that the handle has been written on, all the way round.', bonus: 'steersman', lose: 'He lets you look, from here. You draw the blade. The end with the handle is up in the dark, and he has only the one candle.' },
        { label: 'Bring the smallest candle and the longest patience', skill: 'eyes', study: 'relics', dc: 14, past: 'scholar', lean: 'careful', win: 'You hold the light flat along the wood. At once the scratches stand up like waves in the evening: a coast, a river, a bee. You go on, up the handle, and there he has written something with a nail, for you.', bonus: 'steersman', lose: 'You find the coast, the river and the bee. Then the candle has gone, and so has the postman.' },
        { label: 'Offer to carry his letters up the hill', skill: 'nerve', study: 'nature', dc: 13, past: 'player', win: 'There are four letters and two hundred and eighty steps. There are also three dogs. When you come down again he has washed the oar for you, with vinegar. "I have been meaning to since my wedding", he says. "It has got writing on the handle! Fancy."', bonus: 'steersman', lose: 'There are four letters, two hundred and eighty steps and three dogs. You draw the blade sitting down. You are not asked in to see the handle, on account of the state of your trousers.' }],
      hints: ['He was buried where he died, half way along the south coast.', 'It is the place with the cave of the three-headed dog. That was once called Heraclea.', 'Sail to the coast by the cave, west of Amasra. When the star shows, use the button at the bottom.'] },
    { kind: 'name', title: 'By the bee', goal: 'Look at the helmsman\'s blade, and say where to leave the river', text: 'Round the edge of the blade he has cut a verse, as sailors do who are ill and have time:', verse: ['Four bends up, and the town on your right.', 'Do not go in. They are not polite.', 'Smell your way to where nobody ploughs:', 'It hums in the wall, and it drips on your brows.'],
      ask: 'Where will you leave the boat?',
      options: [
        { label: 'At the king\'s palace in the town', reply: 'They are not polite there. They were not polite to Jason either: he was given two bulls that breathed fire, and a field.' },
        { label: 'At the watermill, where it drips and hums', reply: 'A mill does drip and hum. But where there is a mill somebody ploughs.' },
        { label: 'At the hill that they call the place of honey', ok: true, reply: 'Sataplia, says the man in the hollow tree, the place of honey. The wild bees live in the cracks of the cliff, and the honey runs down. There is a cave behind it. His grandfather fetched the honey. He did not go in to where the feet are. What feet? He has remembered that he has to be somewhere.' },
        { label: 'In the marsh, by the old anchor', reply: 'They will show you the anchor of the Argo there, for money. There are two of them, and one is made of iron. It hums a little: those are the flies.' }],
      hints: ['It hums, and it drips, and it is sweet. What lives in a wall?', 'There is a bee scratched on the blade, next to a hill.', 'Follow the bees, and not the king.'] },
    { kind: 'site', title: 'The place of honey', goal: 'Land at the boat landing on the Phasis, and go up the river to the place of honey', place: 'aiamouth', site: 'sataplia', hook: 'Be paddled up four bends, to the hill that hums', tease: 'It smells of honey, very faintly, from up the river',
      text: 'The man in the hollow tree paddles you for a day and a half, and it rains only twice. At the fourth bend he will not come any further. The hill is all boxwood and ivy, and the whole cliff hums like a church before the service. Honey has run down out of the cracks and gone hard, in long brown tears. Behind them is a hole.', hints: [] },
    { kind: 'report', title: 'What Jason did not get', goal: 'Tell Dr Bewick where the ram\'s coat is', building: 'library', text: 'You have gold dust under your fingernails. You notice that you are keeping your hands in your pockets.',
      pages: ['You tell him everything, and in the end you put your hand on the desk, and he looks at your fingernails through his glass for a very long time.', '"So it was no ram that flew", says Dr Bewick. "It was somebody who knew how to catch gold in a stream. And he took the king\'s daughter the best thing that he had. A wet sheep." He begins to laugh, and has to wipe his eyes. "And they made it fly! Oh, I like them. I do like them."', '"But who hung up the second one? And why has nobody taken it?" He looks at his own sheepskin on the floor, with the sand in it. "I think that they were tired of people coming, Captain. So they gave him one, and were very sad about it, and waved."'],
      choices: [
        { label: 'Publish it: the fleece, the cave and the feet', lean: 'bold', text: 'The feet cause the greater stir. A bishop proves that they are the feet of a very large hen, which was too late for the Ark. You are the best-known captain in Europe for six weeks. The bees have moved into the last chamber as well, writes the man in the hollow tree, and nobody gets past them now.', gain: { fame: 44, fortune: 1 } },
        { label: 'Write that Jason got the right one', lean: 'kind', text: '"He was so proud of it", you say. Dr Bewick thinks for a while. Then he takes the boy\'s copy-book, and lays it at the very bottom of the chest, and puts the sheepskin on top. In the autumn there comes a jar of honey, without a letter. It has a thumbprint on the lid, and the thumbprint shines.', gain: { fame: 22, calm: 3, morale: 16, fortune: 1 } },
        { label: 'Tell the goldsmiths how one uses a sheep', lean: 'shrewd', text: 'They send eleven men and forty fleeces to a stream in Wales. By Easter they have really got gold: as much as would go on a wedding ring, for a small bride. But they had paid you beforehand.', gain: { gold: 380 } }],
      hints: ['Dr Bewick is waiting in the Library, on the floor.', 'Sail home to London: through the Bosphorus, and the Pillars of Hercules.', 'Go to the Library.'] },
  ],
};
export const SEEK = { id: 'ramscoat', find: 'fleece', field: 'folk', title: 'The Ram\'s Coat', giver: 'Dr Lucian Bewick', tale: 'fleece', needs: { found: ['rocks', 'phasis', 'ares'], study: { folk: 5, relics: 3 } }, reward: { gold: 560, fame: 60, xp: ['adventure', 280] },
  text: '"They gave Jason the other one, Captain. It is written here, by a boy of ten, who had to write it out ten times, and lost patience. If he is right, then the most famous sheepskin in the world has never been stolen at all. I would go myself. But somebody has to look after the sand."',
  hints: ['', '', ''] };

/** For data/sites.js. North is up (-z), metres. The cave goes straight into the hill: the spouts, the footprints, the door, and what is behind it. */
export const SITE = {
  name: 'The place of honey', start: 'mouth', enter: 'Behind the curtain of honey it is cool and dry. Your lamp goes on ahead. Somebody has smoothed the floor, a long time ago, and at the end of the light a row of small bronze faces is looking at you. All of them have their mouths open.', out: { node: 'mouth', at: [0, 1.5, 4.6], label: 'Out to the bees' },
  sounds: { ring: 'ratchet' },
  nodes: {
    mouth: { name: 'Behind the honey', at: [0, 0.6], look: 0, to: ['hall'] },
    hall: { name: 'The guest hall', at: [0, -7], look: 0, to: ['mouth', 'spouts', 'trail'] },
    spouts: { name: 'The bronze faces', at: [-0.3, -8], look: 270, to: ['hall'] },
    trail: { name: 'The hall of the feet', at: [0, -17], look: 0, tilt: -16, to: ['hall', 'door'] },
    door: { name: 'The door', at: [0, -22.9], look: 0, to: ['trail', 'chamber'] },
    chamber: { name: 'Behind the door', at: [0, -28.4], look: 0, tilt: 3, to: ['door'] },
  },
  gates: {
    trail: { from: 'hall', until: 'water', shut: 'A sheet of boiling water comes down across the passage, out of a slit in the rock. It is as thin as a curtain, and it hisses. Somebody has built it in, in place of a doorman.' },
    chamber: { from: 'door', until: 'lock', shut: 'A door of bronze, green all over, with a dragon on it who has got his eyes shut. There are two wheels with strokes on them, and between the wheels the dragon\'s mouth. One tooth is missing.' },
  },
  things: {
    rule: { kind: 'read', page: 'guestrule', near: ['hall'], view: { from: [1.7, 1.6, -7.6], at: [4.0, 1.6, -7.9] }, label: 'The writing on the wall', text: 'Large Greek letters, cut deep, and painted red once. Next to them somebody has drawn a very small guest with his arms spread out.' },
    timon: { kind: 'read', page: 'smithsprings', near: ['hall'], view: { from: [1.5, 1.4, -9.4], at: [3.4, 1.25, -11.1] }, label: 'Scratches lower down', text: 'Lower down, at the height of a man who is sitting on the floor, somebody has been scratching with a buckle.' },
    goat: { kind: 'pulls', group: 'water', value: 0, near: ['spouts'], label: 'The goat', at: [-3.9, 1.35, -6] },
    bee: { kind: 'pulls', group: 'water', value: 4, near: ['spouts'], label: 'The bee', at: [-3.9, 1.35, -7] },
    vine: { kind: 'pulls', group: 'water', value: 1, near: ['spouts'], label: 'The vine', at: [-3.9, 1.35, -8] },
    sisters: { kind: 'pulls', group: 'water', value: 3, near: ['spouts'], label: 'The seven stars', at: [-3.9, 1.35, -9] },
    olive: { kind: 'pulls', group: 'water', value: 2, near: ['spouts'], label: 'The olive', at: [-3.9, 1.35, -10] },
    feet: { kind: 'read', page: 'dragonwalk', near: ['trail'], view: { from: [0, 2.3, -17.6], at: [0, 0, -19.2] }, label: 'The footprints', text: 'They are pressed into the solid stone, as if it had been dough. Each is as long as your arm. It came out of the wall on the left, walked through the room, and went into the wall on the right, and there is no door on either side. The mate has drawn his sword. He is not sure what for.' },
    bronze: { kind: 'take', page: 'bronzetooth', near: ['trail'], view: { from: [2.2, 1.2, -18.3], at: [3.5, 0.05, -19.6] }, label: 'Something in the last footprint', text: 'In the last print, before the wall, something green is sticking out of the ground, point upwards. It is a tooth, and it is made of bronze. You pull. It comes out with a small, disappointed sound.', gone: 'The hole that it stood in. Nobody has grown in it so far.' },
    toes: { kind: 'dial', steps: 8, start: 4, names: ['I', 'II', 'III', 'IIII', 'IIIII', 'IIIIII', 'IIIIIII', 'IIIIIIII'], near: ['door'], view: { from: [-0.75, 1.5, -23.5], at: [-1.05, 1.35, -24.9] }, label: 'The wheel on the left', text: 'A wheel with strokes from one to eight. Over it is a small bronze foot. The toes have been filed off.' },
    paces: { kind: 'dial', steps: 12, start: 8, names: ['I', 'II', 'III', 'IIII', 'IIIII', 'IIIIII', 'IIIIIII', 'IIIIIIII', 'IIIIIIIII', 'IIIIIIIIII', 'IIIIIIIIIII', 'IIIIIIIIIIII'], near: ['door'], view: { from: [0.75, 1.5, -23.5], at: [1.05, 1.35, -24.9] }, label: 'The wheel on the right', text: 'A wheel with strokes from one to twelve. Over it a bronze dragon is walking along, very small, and looking back over his shoulder.' },
    jaw: { kind: 'lever', near: ['door'], label: 'The dragon\'s mouth', act: 'Put in the tooth, and turn', view: { from: [0, 1.5, -23.3], at: [0, 1.25, -24.9] }, solve: 'lock' },
    coat: { kind: 'take', page: 'goldcoat', near: ['chamber'], view: { from: [0, 1.65, -29.4], at: [0, 1.75, -32.2] }, label: 'What hangs on the wall', text: 'You had thought that it would be bigger. It is a ram, an ordinary one, rather long in the leg. Then your lamp gets there, and the whole wall lights up, and all your faces with it, as if somebody had opened an oven. It smells of sheep. The mate puts out one finger, and then puts it back.', gone: 'It goes on shining a little, after you have taken the lamp away.' },
  },
  tune: [3, 2, 1, 0], power: 'bronze', answer: { toes: 2, paces: 6 }, marks: ['Goat', 'Vine', 'Olive', 'Stars', 'Bee'],
  dull: ['You think. A bee has come in with you, and thinks too.', 'You are sure that Medea would know. She would also want something for it.', 'You think of honey on toast.'],
  stages: [
    { id: 'water', title: 'How one receives a guest', done: 'First water, then oil, then something red and very old, then something white. Each runs for as long as one could hold out one\'s hands, and stops. Then a voice in the wall gargles, and the boiling curtain gets thinner, and drips, and is gone. "Good evening", says the mate, to be on the safe side.', wrong: 'All the faces shut their mouths together. After a moment they open them again. They have been brought up well.',
      hints: ['Four things run here, and a fifth face has nothing to do with you. Read the rule of the house.', 'The rule says water, oil, wine, milk. But which face is the water? A Greek has scratched it into the wall lower down: it goes by the Seven Sisters.', 'Who gives the oil, who gives the wine, and who gives the milk? And who in this house would mind if you took the honey?'] },
    { id: 'bronze', title: 'What was sown here', done: '', hints: ['The curtain is down. Go on.', 'There is a hall beyond it, with something in the floor.', 'Look at the last of the footprints, on the right.'] },
    { id: 'lock', title: 'How he stood, and how far he went', done: 'The tooth fits. The dragon shuts his mouth on it, and seems to feel better. Both wheels run back by themselves, and the door goes down into the floor, inch by inch, with a sigh that has been waiting for three thousand years.',
      unwound: 'You put your hand into the dragon\'s mouth, up to the wrist. There is a square hole, where a tooth ought to be. You take your hand out again. You count your fingers.',
      toesWrong: 'The tooth goes a quarter round and stops. He did not stand like that, says the wheel on the left.', pacesWrong: 'The tooth goes half round. The left wheel is content. The right one is not: he did not walk that far, or he walked farther.',
      hints: ['How he STOOD, and how FAR HE WENT. It has to do with feet.', 'There are two trails in the hall, one over the other. One of them is a bear, who came for the honey: five toes. The other one is he.', 'Leave the bear out of it. Count the toes on one foot of the other, and then count how often he put a foot down.'] },
    { id: 'coat', title: 'The other one', done: '', hints: ['The door is open.', 'Go in.', 'Go in through the door, and hold up your lamp.'] },
  ],
};
