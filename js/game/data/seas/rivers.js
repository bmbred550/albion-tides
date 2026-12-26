/**
 * What there is to find along the great rivers (js/core/rivers.js), sorted by the chart on which it lies: ../packs.js adds each part to the pack of that chart, so that the shared lists need not know.
 * The keys are those of a pack. The shapes are in js/world/seas/rivers.js, the drawings in js/ui/seas/rivers.js. What is real and what is invented is listed in docs/GAME_DESIGN.md.
 */
const S1 = (field, kind) => ({ field, at: [0, 0], seen: [null, ''], kind: [null, kind] });
const F = (field, at, say, vague, known) => ({ field, at, folk: { less: 1, say }, seen: [null, vague], kind: [null, known] });
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };

const HERE = { ship: 'barque', upgrades: 1, crew: 16, days: 34, gold: 2800, levels: 9, skills: 4, study: 5, voyages: 42, tools: 'all', at: 'sea' };
const west = (G, s) => { s.west.open = Math.floor(s.day) - 320; s.west.crossings = 1; }, east = (G, s) => { s.south.open = Math.floor(s.day) - 420; s.south.crossings = 1; s.monsoon.open = Math.floor(s.day) - 260; s.monsoon.crossings = 1; };

export const ON_RIVERS = {
  peru: {
    sights: [
      { cat: 'peru', far: true, id: 'twowaters', name: 'Two Rivers in One Bed', kind: 'River', lon: -59.887, lat: -3.154, radius: 80, model: 'twowaters', rank: 3, hint: 'a long way up the Amazon, where the Black River comes in from the north',
        short: 'The left half of the river is black, and the right half is yellow, with a seam down the middle, as neat as a jester\'s hose. They have been going along like this for miles, and have not been introduced.',
        lore: 'The Rio Negro is as dark as tea, because it has been steeping leaves for a thousand miles. The Solimões is yellow with the mud of the Andes. The one is warm, light and in no hurry, the other cold, heavy and three times as quick, and so they run side by side for six kilometres before they give in. Francisco de Orellana came past in June 1542, and gave the black one its name. "Black as ink", wrote the friar who was with him, and he had not got much ink left.' },
      { cat: 'peru', far: true, id: 'giantlily', name: 'The Leaf That One Can Stand On', kind: 'Plant', lon: -57.0, lat: -2.527, radius: 60, model: 'giantlily', rank: 4, hint: 'in quiet water on the Amazon, half way up to the Black River',
        short: 'Green trays are lying on the water, six feet across, each with a rim, as if somebody meant to serve dinner. A heron is walking from one to the next. The ship\'s boy asks if he may.',
        lore: 'The giant water lily of the Amazon has leaves up to three metres wide, with ribs underneath like those of a church, and spines against fish. A leaf will carry a child. The flower opens in the evening, white and warm, and smells of pineapple. Beetles come in, and it shuts the door. The next evening it is pink, and lets them go, and they are covered in pollen. In 1849 a gardener named Joseph Paxton got one to flower in England, stood his little daughter on a leaf, and then built the Crystal Palace the same way.' },
      { cat: 'peru', far: true, id: 'iguazu', name: 'The Great Water', kind: 'Waterfall', lon: -54.604, lat: -25.63, radius: 75, model: 'iguazu', rank: 4, hint: 'at the end of the Paraná, where the river has gone narrow',
        short: 'The wood smokes. Then the trees stop, and the whole country falls over the edge, in two hundred and seventy-five places at once. One has to shout, and there is nothing to say.',
        lore: 'Iguazú is Guaraní, and means great water, which nobody can deny. The falls are nearly three kilometres wide, and up to eighty metres high. The first stranger who saw them was Álvar Núñez Cabeza de Vaca, in January 1542. He had already walked across North America barefoot, and gave them half a sentence: the river makes a leap, and one can hear it from far away. Swifts nest behind the water, and fly in through it. Nobody has worked out how they choose the moment.' },
    ],
    wildlife: [
      { id: 'anaconda', rumour: '"We tied up to a log", says the man from Belém, "and in the morning the log had gone, and we were somewhere else."', name: 'Green Anaconda', model: 'anaconda', shy: 6, sign: 'A tree trunk is lying in the shallows, olive green, with round black spots on it. There is no tree anywhere near that it could have come from.', kind: 'Reptile', pay: 330, peak: M(7, 11), hours: [6, 18],
        haunts: [{ lon: -55.2, lat: -2.2, months: M(6, 0) }, { lon: -62.6, lat: 8.45, months: M(11, 3) }], where: 'on the banks of the Amazon and the Orinoco', when: 'In the dry months, when the banks come out of the water',
        short: 'You count the black spots, and lose your place, and it goes on. The head at the front is no larger than a shoe, and it has been counting you.',
        lore: 'The green anaconda is the heaviest snake in the world: five metres long, as thick as a man, and up to a hundred kilos. It has no poison and does not need any. The large ones are all ladies. The gentlemen are so much smaller that a dozen of them may turn up for one bride, and make a ball that lasts for four weeks. She has her young alive, forty at a time, and they can swim at once. After a proper meal she is not at home to anybody for months. Every traveller has met one of thirty feet, and none has had a rope with him.' },
    ],
    names: {
      twowaters: S1('globe', 'One river, two colours. The mate says that he saw it first. He also says that he has not been drinking.'),
      giantlily: F('nature', [1, 4], '"My daughter sits on it", says the woman in the canoe, "when I am fishing. She must sit in the middle. She has learned that."', 'Large green plates, floating. No dinner on them.', 'It is one leaf, with its edge turned up, and it is a water lily, a relation of the one in the pond at home. Underneath there are ribs, large ones, and between them small ones, and spines on all of them. Who is it afraid of?'),
      iguazu: F('globe', [1, 4], '"A god had a canoe cut in half here", says the Guaraní, "together with the river. The girl in it had not wanted him. She is that rock, and he is that palm tree, and they can see one another. It serves him right."', 'Water, falling down. You have got wet, and so has the page.', 'It does not fall in one piece. There is an edge, hard and black, in steps, and the softer stone below it is being washed out, and then the edge breaks off, and the fall goes a step backwards. How long has it been walking, and where did it begin?'),
      anaconda: { field: 'nature', at: [2, 5], folk: { less: 1, say: '"Mother of the water", says the woman in the canoe, and paddles round the place in a circle. "She is asleep. We are only passing."' }, seen: ['A Trunk in the Shallows', 'A tree trunk. It has blinked. You have not gone nearer, and call that seamanship.'], kind: ['A Snake Without an End', 'A snake, as thick as the mate, and it has just eaten. One can see what: it had four legs. There are no teeth to speak of, and no poison. She has only held it tight, and waited until it breathed out. How long can she wait?'] },
    },
    stars: { twowaters: [1], giantlily: [2], iguazu: [2], anaconda: [2] },
    told: { twowaters: 'One half of the river did not speak to the other. I have an uncle and an aunt like that', giantlily: 'The boy stood on a leaf. He has been unbearable ever since', iguazu: 'It took me a day to dry, and I had only been looking' },
    leads: { twowaters: ['giantlily', '"You will have come past the plates", says the pilot. "On the north side, where the water stands still. You thought that they were waves. Everybody does."'] },
    sets: [{ id: 'freshwater', name: 'Not a Drop of Salt', sights: ['twowaters', 'porcelaintower', 'varanasi', 'sphinx', 'lorelei'], perk: 'Your helmsman has learned to read water that wants to go somewhere: the ship answers the helm 8% more quickly.', fx: { turn: 0.08 } }],
    rowen: [
      { ...HERE, speech: { spanish: 8, tupi: 5 }, id: 'amazon', title: 'Up the Amazon', tests: 'The great river, its current, its sweet water and what lives in it', pos: [-52.2, -1.42], date: [1590, 9, 3, 8], days: 9, pages: [{ stars: 2 }, 'gibraltar', 'vinland'], without: ['twowaters', 'giantlily', 'iguazu', 'anaconda', 'pinkdolphin'], set: west,
        tries: ['Open the chart and tap the far end of the river.', 'Look into the water casks after a while.', 'Look at every log twice.'] },
    ],
  },

  norumbega: {
    sights: [
      { cat: 'norumbega', far: true, id: 'cahokia', name: 'The Hill That Was Carried', kind: 'Lost city', lon: -90.13, lat: 38.66, radius: 75, model: 'cahokia', rank: 4, hint: 'at the very end of the Mississippi, where another great river comes in from the west',
        short: 'A green hill with four steps, quite square, and more of them behind it. It is raining. Down at the bottom the rain has washed something out, and it is a basket mark.',
        lore: 'About the year 1100 this was the largest town north of Mexico, with perhaps fifteen thousand people, and London had hardly more. The great mound is thirty metres high, stands on more ground than the Pyramid of Cheops, and was carried here in baskets, some fifteen million of them. On the top stood the house of the ruler. Beside it was a ring of red posts, in which one could read the year by the sun. By 1350 everybody had gone, and nobody has left word why. Not even the name is known: the Cahokia, after whom it is called, came later, and wondered as well.' },
      { cat: 'norumbega', far: true, id: 'hochelaga', name: 'Three Rings of Posts', kind: 'Lost city', lon: -73.5, lat: 45.49, radius: 60, model: 'hochelaga', rank: 4, hint: 'at the end of the Saint Lawrence, below a hill with three tops',
        short: 'A field below the hill, and in it black posts in three rings, burnt off at the height of a man. Maize is growing between them, by itself. Nobody has come to fetch it.',
        lore: 'On the 3rd of October 1535 Jacques Cartier was led up to a town with three palisades, fifty long houses and more than a thousand people. They brought him their sick, and he read them the Gospel of John, because he could not think of anything else. Then he climbed the hill, called it Mont Royal, and saw the rapids, beyond which must be China. When the next Frenchman came, in 1603, there was nothing left, neither the town nor its language. War, cold summers or a sickness: it is still being argued over. Montréal stands on top of the answer.' },
    ],
    names: {
      cahokia: F('relics', [2, 5], '"It is not ours", says the hunter. "We found it, as you find it. My grandmother said that one ought to talk quietly there, and so we do."', 'A hill with corners. The rabbits like it.', 'It is all earth, and in the earth there are patches, black, red and yellow, each as large as a basket. So somebody dug here, and there, and over there, and carried it. There were no carts, for there is no road, and no wheel. How many people does one need, and who told them to?'),
      hochelaga: F('relics', [1, 4], '"My mother was born here", says the old woman at Tadoussac. "She had a word for this kind of snow. I am the only one left who knows it, and when I say it, nobody goes to fetch a shovel."', 'Burnt posts in a field. Somebody has moved out.', 'There were three rings, the middle one upright, and the other two leaning against it, like a roof. Inside are the marks of long houses, with one hearth after another. It is just as Cartier describes it, only that there is nobody in it. That was fifty years ago. What has happened in fifty years?'),
    },
    stars: { cahokia: [3, { found: ['bigriver'] }], hochelaga: [2] },
    told: { cahokia: 'I have climbed a hill that somebody had carried there. In baskets. My back has hurt ever since', hochelaga: 'There was a town in the Frenchman\'s book, and a field where the town was' },
    leads: { hochelaga: ['cahokia', '"There were large towns once", says the old woman. "On the other river, the one that goes to the warm sea. My mother\'s uncle traded shells there. Or his uncle did. It is a long river, and that is a long time."'] },
    rowen: [
      { ...HERE, speech: { spanish: 8, algonquian: 6 }, id: 'mississippi', title: 'To the End of the Mississippi', tests: 'A long river, and a hill at the end of it', pos: [-89.95, 37.952], date: [1590, 7, 3, 8], pages: [{ stars: 2 }, 'gibraltar', 'vinland', 'bigriver'], without: ['cahokia', 'hochelaga'], set: west, tries: ['Sail on until the river divides, and look at the hills.', 'Turn round, and feel how much quicker it goes.'] },
    ],
  },

  med: {
    sights: [
      { cat: 'med', id: 'sphinx', name: 'The Father of Terror', kind: 'Statue', lon: 31.2, lat: 29.975, radius: 60, model: 'sphinx', rank: 4, hint: 'at the end of the Nile, across from Cairo, where the sand begins',
        short: 'A stone head as high as a house is sticking out of the sand up to the chin, and looks past you at the sunrise. It has no nose. It gives the impression that it knows who has got it.',
        lore: 'What one sees in the year 1588 is only the head: the lion that belongs to it, seventy-three metres long, lies under the sand, and will be dug out in 1936. It was buried in the time of the Pharaohs too. A prince fell asleep in its shadow, and dreamed that it said to him: dig me out, and you shall be king. He did, and he was, and put up a stone about it. Napoleon has been blamed for the nose. But Arab scholars write that a pious man chiselled it off in 1378, because the peasants were bringing it presents, and that he was punished for it.' },
    ],
    names: { sphinx: F('relics', [1, 3], '"Abu al-Hol", says the boatman, and spits into the river to be on the safe side. "The Father of Terror. My father says that he keeps the sand off the fields. Then they broke his nose. Look at the fields now."', 'A large head in the sand. The rest has presumably gone on ahead.', 'The cloth round the head is that of a king, and at the neck the rock is worn into bands, as cliffs are. So it has not been built, but has been cut out of the hill, and the neck goes down, and there must be shoulders on it. And below the shoulders? You have only got one spade.') },
    stars: { sphinx: [2] },
    told: { sphinx: 'It was up to its chin in sand, and did not ask for help' },
    rowen: [
      { ...HERE, speech: { arabic: 6 }, id: 'nile', title: 'Up the Nile to Cairo', tests: 'The river through the desert, and who is waiting at the end of it', pos: [30.8, 30.75], date: [1589, 8, 12, 8], pages: [{ stars: 1 }], without: ['sphinx'], tries: ['Sail south until there is a city that does not stop.', 'Look at the side where the sand begins.'] },
    ],
  },

  black: {
    sights: [
      { cat: 'black', id: 'irongate', name: 'The Emperor\'s Road', kind: 'Gorge', lon: 22.26, lat: 44.6, radius: 65, model: 'irongate', rank: 4, hint: 'where the Danube comes out of the mountains, and ships have to turn round',
        short: 'In the cliff, just above the water, there is half a road. The other half was of wood, and has been missing for a thousand years. At the end hangs a tablet, with two dolphins holding it up.',
        lore: 'In the year 100 the Emperor Trajan wanted to get to Dacia, where there was gold, and the Danube left no room beside it. So his soldiers cut a ledge into the rock for him, and hung the rest of the road out over the water on beams. On the tablet he says so himself: mountains cut away, brackets put up, road made. Five years later his architect Apollodorus built a bridge below the gorge, more than a kilometre long. For a thousand years nobody managed a longer one. The river has been dammed since, and the tablet has been sawn out and hung up again twenty metres higher.' },
    ],
    names: { irongate: F('relics', [1, 4], '"The Romans", says the raftsman. "They could not swim, so they built a road where there was no room for one. My grandfather fell off it."', 'Half a road. You have been up the other half, at home, with the cart.', 'It is a ledge, six feet deep, cut with the chisel, and below it there is a row of square holes, all at the same height. Beams were stuck in those, and planks on top of them. On the tablet one can read IMP CAESAR and MONTIBUS EXCISIS. How many men hung here on ropes, and what did they think of the Emperor?') },
    stars: { irongate: [2] },
    told: { irongate: 'The Romans had nailed a road to a mountain. Ours at home is on the ground, and has more holes in it' },
  },

  north: {
    sights: [
      { cat: 'norse', id: 'lorelei', name: 'The Rock That Answers', kind: 'Rock', lon: 7.719, lat: 50.136, radius: 60, model: 'lorelei', rank: 3, hint: 'far up the Rhine, where it is narrowest',
        short: 'A black wall of slate stands out into the river. The mate shouts his name. The rock says it back seven times, and each time it sounds a little less sure of it.',
        lore: 'The Lorelei is 132 metres high, and at its foot the Rhine was at its narrowest, deepest and worst. In old books dwarfs live inside it, and it was they who answered. The lady with the comb is much younger: a poet named Clemens Brentano made her up in 1801, and gave her a broken heart, and Heinrich Heine set her on top of the rock, and since then everybody has always known about her. In 1588 the boatmen say a prayer here, look at the water, and do not look up, which would have been good advice for the later ones.' },
      { cat: 'norse', id: 'colognecrane', name: 'The Crane on the Cathedral', kind: 'Curiosity', lon: 6.965, lat: 50.941, radius: 60, model: 'colognecrane', rank: 4, hint: 'on the west bank of the Rhine, in the city of the Three Kings',
        short: 'A choir as high as heaven, then a gap, with houses in it, and then half a tower. On the tower stands a crane. It is bowing. It has been bowing for some time.',
        lore: 'Cologne began its cathedral in 1248, over the bones of the Three Kings, and stopped about 1560, because there was no money left and nobody remembered what the hurry had been. The wooden crane on the south tower stayed where it was for four hundred years, and became the sign of the city. Once they took down its arm, and there was such a thunderstorm that they put it back up. In 1814 half of the old plan turned up in an attic in Darmstadt, where beans had been dried on it, and in 1880 the cathedral was finished, exactly as it had been drawn. It was the tallest building in the world, for four years.' },
    ],
    names: {
      lorelei: S1('globe', 'A black rock with an opinion. The mate has asked it what is for supper, and it wanted to know the same.'),
      colognecrane: F('relics', [1, 3], '"When is it going to be finished?", you ask. "When the world ends", says the toll collector. "Therefore we are not in a hurry."', 'A church with a gap in it. Somebody has gone to lunch.', 'It works by a wheel, in which two men walk. The rope has rotted, and there is grass in the wheel. The last stone is still lying below, with the mark of the mason on it, dressed on three sides. He laid down his chisel, and meant to come back tomorrow. Has nobody got the plan any more?'),
    },
    stars: { lorelei: [1], colognecrane: [2] },
    told: { lorelei: 'I shouted, and it shouted. In the end I let it have the last word', colognecrane: 'They have been building a church for three hundred years, and the crane has got moss on it' },
    leads: { colognecrane: ['lorelei', '"Up the river there is a rock", says the toll collector, "that says everything after you. We have offered it a seat on the council."'] },
  },

  africa: {
    sights: [
      { cat: 'africa', far: true, id: 'igboukwu', name: 'The Shell of Bronze', kind: 'Grave of a king', lon: 6.75, lat: 6.13, radius: 60, model: 'igboukwu', rank: 4, hint: 'on the east bank of the Niger, two days up from the sea, among the yam fields',
        short: 'The man was digging a hole for water, and has found a snail, as large as a melon, of bronze. On it sit four frogs, each being eaten by a snake, and eight flies, smaller than rice.',
        lore: 'In 1938 Isaiah Anozie wanted a cistern in his yard at Igbo-Ukwu, and dug into the treasure of a priest-king who had been dead for a thousand years. He sat in his grave upright, on a stool, with a crown, and with him lay more than a hundred and fifty thousand beads, some of them from Egypt and India. The bronzes are cast in lost wax, so finely that every fly is there. Nobody else could do that in the ninth century, and nobody had taught it to them. That somebody found a piece as early as 1588 is made up, but he would have done just the same: he gave some of it to the neighbours, to water the goats from.' },
    ],
    names: { igboukwu: F('relics', [2, 5], '"There is always something in the ground", says the man with the spade. "My father found a bowl. The goat drinks from it. It is a good bowl."', 'A snail made of metal, very fine, and full of earth. The man would like it back for the goat.', 'It has been cast in one piece, and then again in another round it, with threads on it as fine as if a spider had done it. For that one makes it in wax first. There is no copper here, and no tin. And the blue beads beside it you have seen before, in the bazaar at Cairo. Who was lying here, that all roads led to him?') },
    stars: { igboukwu: [3, { found: ['stonecircles'] }] },
    told: { igboukwu: 'A goat was drinking from something that the Queen would have locked up' },
  },

  zanj: {
    sights: [
      { cat: 'zanj', far: true, id: 'kebrabasa', name: 'Where the Work Ends', kind: 'Gorge', lon: 32.73, lat: -15.575, radius: 60, model: 'kebrabasa', rank: 3, hint: 'at the end of the Zambezi, above Tete',
        short: 'The river comes through a crack, white, and with its elbows out. In the middle lie rocks as large as churches. A hippopotamus is standing at the edge and has thought better of it.',
        lore: 'The name is Kebrabasa, and is said to mean: here the work is finished, for this was where the paddlers put down their paddles. In 1856 David Livingstone walked past it, was told that there were some rapids, did not go and look, and wrote home that the Zambezi was a highway for ships into the heart of Africa. Two years later he came back with a steamer and the money of the government, and stood in front of it. He tried twice. Since 1974 there has been a dam across the gorge, and behind it a lake that is 250 kilometres long, and quite smooth.' },
    ],
    names: { kebrabasa: S1('globe', 'Rapids. The pilot has laid down his pole, sat down on it, and unpacked his lunch.') },
    stars: { kebrabasa: [1] },
    told: { kebrabasa: 'The river was standing on its head, and the hippopotamus and I looked at one another' },
  },

  india: {
    sights: [
      { cat: 'india', far: true, id: 'varanasi', name: 'The Steps Down to the River', kind: 'Holy place', lon: 83.029, lat: 25.285, radius: 65, model: 'varanasi', rank: 3, hint: 'a long way up the Ganges, on the side that sees the sun rise',
        short: 'For three miles the city comes down to the water on steps, and everybody on it: bathers, widows, cows, a wrestler. It smells of smoke and marigolds. The whole town is looking into the sun.',
        lore: 'Whoever dies in Varanasi need not be born again, and so many come here for just that, and are in no hurry about it. The fires on the steps have not gone out for as long as anyone can remember. Ralph Fitch, a merchant from London, was here about 1584, and wrote that the city was large, that the people went down to the water before sunrise, and that he had seen idols with four hands. He was away for eight years. At home they had divided up his things already. Shakespeare read about his ship, the Tiger, and put it into Macbeth.' },
      { cat: 'india', far: true, id: 'mohenjodaro', name: 'The Mound of the Dead', kind: 'Lost city', lon: 68.15, lat: 27.29, radius: 65, model: 'mohenjodaro', rank: 4, hint: 'on the west bank of the Indus, nearly as far up as ships go',
        short: 'Red hills in a bare plain. The rain has cut one of them open, and inside there is a street, quite straight, with a drain down the side, and a lid on the drain. Nobody knows whose.',
        lore: 'Mohenjo-daro means the mound of the dead, and that was all that anyone knew until 1922, when Rakhal Das Banerji went to look at a ruined shrine on top of it, and found a city underneath that is as old as the Pyramids. Forty thousand people lived there. Every brick had the same shape, nearly every house had a bathroom, and there were covered drains, such as London got four thousand years later. There was no palace, no temple and no king, as far as anyone can see. They wrote as well, on little seals with a bull on them. Nobody can read it.' },
    ],
    wildlife: [
      { id: 'susu', rumour: '"It says its own name", says the ferryman on the Ganges. "Su, su. Then it has gone. It is polite, and blind, and it has never once run into me."', name: 'Ganges River Dolphin', model: 'susu', shy: 7, sign: 'Beside the boat somebody sneezes. When you look there is a ring on the brown water, and in the ring a bubble.', kind: 'Whale', pay: 320, peak: M(9, 3), hours: [5, 19],
        haunts: [{ lon: 87.3, lat: 25.28, months: M(8, 5) }, { lon: 68.35, lat: 26.0, months: M(9, 4) }], where: 'in the brown water of the Ganges and the Indus', when: 'After the rains, when the water falls again',
        short: 'A snout like a pair of tongs, then a grey back. It swims on its side, and feels along the bottom with one fin, like someone looking for a ring.',
        lore: 'The susu has eyes as small as a pinhole, without a lens, for in the Ganges there is nothing to see. It sees with its ears: it clicks, all day and all night, and listens to what comes back, and finds a single shrimp that way. It swims on its side, and does not sleep for longer than a minute at a time, or the river would carry it off. The Emperor Babur described one in 1526. The Ganges, it is told, came down from heaven, and the creatures in it announced her, and this was the first of them. There are a few thousand left, and each still says its name.' },
    ],
    names: {
      varanasi: S1('folk', 'Steps, and on the steps a city, washing. The mate has gone down too, and has come back without his hat, and quite cheerful.'),
      mohenjodaro: F('relics', [2, 5], '"We take the bricks", says the man with the donkey. "They are good bricks. My house is made of them, and my father\'s. The dead do not say anything. They have not got any use for a drain."', 'Red hills, with walls in them. Somebody was tidy.', 'All the bricks are the same: twice as long as wide, twice as wide as high. The streets cross like the lines on a chessboard. In the rubbish there is a seal, no larger than a penny, with a bull on it, and above it five signs. You have copied them out. They are not like anything that you know. Older than Rome? Than Troy?'),
      susu: { field: 'nature', at: [2, 4], folk: { less: 1, say: '"She is the messenger of the river", says the ferryman. "When she stops coming up, the river will be ill, and then so will we."' }, seen: ['Something That Sneezed', 'Something sneezed, in the river. You said "Bless you", and nobody laughed.'], kind: ['A Blind Dolphin', 'It breathes, it has a navel, so it is a dolphin, and a very long way from the sea. The eye is a pinprick. It cannot see you. But it turned aside for the oar before the oar was there. What does it do that with?'] },
    },
    stars: { varanasi: [1], mohenjodaro: [3, { found: ['varanasi'] }], susu: [2] },
    told: { varanasi: 'A whole city was sitting on the stairs, and it was the best place in the house', mohenjodaro: 'They had better drains than London, and then they went, and took nobody\'s name down' },
    leads: { varanasi: ['mohenjodaro', '"This is the oldest city in the world", says the priest on the steps. A man from Sind puts down his bundle. "At home we have an older one", he says. "But there is nobody in it. We get our bricks there."'] },
    rowen: [
      { ...HERE, speech: { hindustani: 5 }, id: 'ganges', title: 'Up the Ganges', tests: 'The holy river, the city on the steps, and somebody who sneezes', pos: [86.6, 25.35], date: [1591, 11, 3, 8], pages: [{ stars: 2 }], without: ['varanasi', 'mohenjodaro', 'susu'], set: east, tries: ['Stay on deck, and listen to the water beside the ship.', 'Sail up to the steps in the morning.'] },
    ],
  },

  spice: {
    sights: [
      { cat: 'spice', far: true, id: 'turnriver', name: 'The River That Turns Round', kind: 'River', lon: 104.985, lat: 11.6, radius: 60, model: 'turnriver', rank: 4, hint: 'on the Mekong, where four arms of the river meet',
        short: 'Houses on legs, twenty feet above the mud, with a ladder down to nothing. The people are painting their boats. "Is there going to be water?", you ask. "Yes", they say. "From the other side."',
        lore: 'For half the year the Tonlé Sap runs out of its lake into the Mekong. In June the Mekong rises so high that it pushes back, and the river stops, thinks, and runs uphill for five months. The lake grows to six times its size, and the fish swim into the woods and eat the fruit off the trees. In November the river turns round again, and a whole country goes out to catch the fish. The King used to cut a string across the water with a golden knife, and gave it leave to go. It has never once refused.' },
      { cat: 'spice', far: true, id: 'bagan', name: 'As Many Temples as Trees', kind: 'Pagoda', lon: 94.86, lat: 21.19, radius: 70, model: 'bagan', rank: 3, hint: 'far up the Irrawaddy, on the dry plain inside the great bend',
        short: 'Towers to the edge of the sky, red ones and white ones, and one of gold. You begin to count, and get to four hundred, and then the mist lifts, and that was the front row.',
        lore: 'From 1044 to 1287 the kings of Bagan built, and so did everybody else who had anything on his conscience: over ten thousand temples, on a plain that is no larger than a county town with its fields. Two thousand two hundred are still standing. At one of them, it is said, the King had the bricks tested with a needle, and where it went in the bricklayer lost his hand. The Mongols came, or were expected, which was enough, and the court moved out, and the wood for the ovens had run out as well. The monks stayed, and the goats, and the bells, which ring when there is a wind.' },
    ],
    names: {
      turnriver: F('globe', [1, 4], '"It goes to the sea, and then it comes back", says the fisherman. "It has forgotten something. Every year. We are glad of it."', 'A river with houses standing on tiptoe beside it. It is not clear which way it is going, and it does not seem to know either.', 'You have thrown in a coconut, and it went north, and the pilot swears that at the new year it went south. On the posts of the houses there is a line of mud, higher than your mast is above the deck. So the one river pushes the other back into its lake. And what do the fish say to that?'),
      bagan: S1('relics', 'Temples. After the four hundredth you stopped counting, and only looked.'),
    },
    stars: { turnriver: [2], bagan: [1] },
    told: { turnriver: 'The river had turned round to look for something. I know that. I do it on stairs', bagan: 'Somebody had sown temples there, and they had all come up' },
  },

  cathay: {
    sights: [
      { cat: 'cathay', far: true, id: 'ironpagoda', name: 'The Iron Pagoda That Is Not of Iron', kind: 'Pagoda', lon: 114.36, lat: 34.83, radius: 75, model: 'ironpagoda', rank: 4, hint: 'on the south bank of the Yellow River, in the old capital of the Song',
        short: 'A tower of thirteen storeys, brown like rust, and as thin as a finger. The dike beside it is higher than the roofs of the town. The river is up there. The people are down here.',
        lore: 'The Iron Pagoda of Kaifeng was built in 1049, of bricks with a rust-brown glaze, and on them there are fifty kinds of dragons, lions, musicians and flowers. It has stood through thirty-eight earthquakes. The river has been harder on it. The Yellow River carries so much mud that it builds up its own bed, until it runs above the country like a road on a wall, and then it falls off. In 1642 the dikes were broken on purpose, in a war, and Kaifeng drowned. Under the streets lie six older Kaifengs, one on top of another. The foot of the pagoda is down there too.' },
      { cat: 'cathay', far: true, id: 'longmen', name: 'The Empress in the Rock', kind: 'Cave temple', lon: 112.47, lat: 34.875, radius: 75, model: 'longmen', rank: 4, hint: 'near the end of the Yellow River, at the Dragon Gate south of Luoyang',
        short: 'The cliff is full of holes, like a cheese, and in every hole somebody is sitting, and smiling. In the middle sits one as high as a mast. She has got everybody else\'s smile as well.',
        lore: 'At Longmen, the Dragon Gate, people cut Buddhas into the limestone for four hundred years: a hundred thousand of them, the smallest an inch high, and the largest seventeen metres. For that one the Empress Wu Zetian gave twenty thousand strings of cash in the year 675, out of her money for powder and rouge. She was the only woman who was ever Emperor of China in her own name, and it is said that the face is hers. The river below is only a small one, the Yi. The game has put the cliff where one can see it from the ship, which the Empress would certainly have approved of.' },
      { cat: 'cathay', far: true, id: 'porcelaintower', name: 'The Tower of Porcelain', kind: 'Pagoda', lon: 118.72, lat: 32.08, radius: 70, model: 'porcelaintower', rank: 3, hint: 'on the south side of the Long River, at the southern capital',
        short: 'Nine storeys, white, green and yellow, and it shines as if somebody had just washed up. On every corner hangs a bell. At dusk they light a hundred and forty lamps, and the river has a second one.',
        lore: 'The Yongle Emperor had the tower built at Nanjing in memory of his mother. It took from 1412 to 1431, and was nearly eighty metres high, with a skin of white porcelain bricks. Sailors who had never been to China put it on their lists of the wonders of the world. Three of every piece were made, one for the tower and two, with numbers on them, to be buried, in case anything broke. In 1856 a war broke all of it, on purpose, so that nobody could look down from it into the city. The spare parts were found in 1958. They are still in good order.' },
      { cat: 'cathay', far: true, id: 'kuimen', name: 'The Gate of the Gorges', kind: 'Gorge', lon: 109.6, lat: 31.028, radius: 60, model: 'kuimen', rank: 4, hint: 'at the very end of the Long River, where the mountains shut',
        short: 'Two walls, and between them the largest river of Asia has to go through sideways. High up in the rock there are wooden boxes, in a crack, where nobody can get to. The pilot does not point at them.',
        lore: 'At Kuimen the Yangtze, which is a mile wide elsewhere, is squeezed through a gap of a hundred metres. A rock stood in front of it, and the boatmen had a rhyme: when it is as large as an elephant, do not go up, when it is as large as a horse, do not go down. Junks were pulled up on ropes of bamboo, by hundreds of men, and the ropes have cut grooves into the stone. The boxes are the coffins of a people called the Ba, some two thousand years old. How they got up there is not known. The gate is on the back of the Chinese ten-yuan note.' },
    ],
    wildlife: [
      { id: 'baiji', rumour: '"She was a princess", says the woman who is washing rice in the Long River. "They wanted to give her to a man whom she did not love. So she went into the water. You can see that she is pale."', name: 'Baiji, the White River Dolphin', model: 'baiji', shy: 9, sign: 'The fishermen have stopped talking, and all look at the same place on the water. One of them takes off his hat.', kind: 'Whale', pay: 420, peak: M(2, 5), hours: [5, 18],
        haunts: [{ lon: 116.9, lat: 30.45, months: M(1, 10) }], where: 'in the Long River, below the great lakes', when: 'Nearly all the year, best in spring',
        short: 'Pale as a shell, with a long beak, she comes up without a sound and looks at you out of one very small eye. Then the river shuts over her.',
        lore: 'The baiji lived in the Yangtze for twenty million years, and nowhere else. The people called her the Goddess of the River, and did not catch her. In 1950 there were still some thousands. Then came the ships, the hooks, the dams, and a time in which there were to be no goddesses. One male, Qi Qi, lived in a tank in Wuhan for twenty-two years, alone, and died in 2002. In 2006 two ships searched the whole river with listening gear, for six weeks, and heard nothing. In this game she is still there. One would like to have asked her what she thought of us.' },
    ],
    names: {
      ironpagoda: F('relics', [1, 4], '"It is made of iron", says the boy, "and when I knock on it, it says so." He knocks. It does not say so. "It is having a rest", he says.', 'A brown tower. You have knocked on it, and hurt your hand.', 'It is not iron, but brick, glazed, and every brick has been pressed for its own place, with a groove, as if it were wood. So it can give a little when the ground shakes. But the door is below the street, and one goes down to it. Has the tower sunk, or has the town grown?'),
      longmen: F('folk', [2, 5], '"Whoever has a sin has a Buddha cut", says the stonemason. "A small sin, a small one. That one there in the middle was the Empress."', 'A cliff with people in it. They were all looking at you, and were all very friendly about it.', 'The older ones are thin, with long faces, like the saints at Chartres, and the later ones are round and well fed. So this took centuries. Below each there is writing: for my father, for my son in the army, for the ox. And who paid for the large one, with that lady\'s face?'),
      porcelaintower: S1('relics', 'A tower of plates and cups, nine storeys of it, and not one is chipped. The cook has cried a little.'),
      kuimen: F('globe', [1, 4], '"A horse", says the pilot, and looks at the rock in the river. "Yesterday it was an ox. We go tomorrow, when it is a horse again." He is quite serious.', 'Two very high walls and a good deal of water. It got dark at two in the afternoon.', 'There are grooves in the rock, as deep as a hand, side by side: that is where the ropes have run, for a thousand years. The mark of last summer\'s flood is as high above you as the masthead. And the boxes, up there in the crack: were they let down from above, or was the river higher once?'),
      baiji: { field: 'nature', at: [3, 5], folk: { less: 1, say: '"When she comes up, the wind will change", says the woman with the rice. "She does not make it. She only knows it before we do. That is what goddesses are for."' }, seen: ['Something Pale', 'Something pale came up, and went down. Nobody said anything until it was dark.'], kind: ['A White Dolphin', 'Like the pink ones and the grey ones in the other great rivers it has a long beak, hardly any fin, and an eye that is as good as shut. And yet these rivers have never met. Did each of them make its own, or did the sea once reach all the way up here?'] },
    },
    stars: { porcelaintower: [1], ironpagoda: [2], kuimen: [2], longmen: [3, { found: ['ironpagoda'] }], baiji: [3, { found: ['porpoise'] }] },
    told: { ironpagoda: 'The river was above the town. I have never slept so badly in a bed', longmen: 'A hundred thousand people smiled at me, and I had not even shaved', porcelaintower: 'It was a tower of best china, and nobody had told the wind to be careful', kuimen: 'There were coffins half way up a cliff. I have asked everybody how, and now I am asking you' },
    leads: { ironpagoda: ['longmen', '"The large one, further up, has the face of an Empress", says the boy at the pagoda. "My aunt has been there. She says that the Empress looks as if she had just won."'], porcelaintower: ['kuimen', '"All this water comes through a gap that is no wider than from here to the tea house", says the monk. "I have seen it. I was carried."'] },
    sets: [{ id: 'yellowbed', name: 'The Bed of the Dragon', sights: ['ironpagoda', 'longmen', 'porcelaintower', 'kuimen'], perk: 'You have seen what water can do when it has the time. The crew keep up their spirits 6% better.', fx: { morale: 0.06 } }],
    rowen: [
      { ...HERE, speech: { chinese: 6 }, id: 'yellowriver', title: 'Up the Yellow River', tests: 'A river that runs higher than the country beside it', pos: [115.14, 34.856], date: [1591, 5, 3, 8], pages: [{ stars: 2 }], without: ['ironpagoda', 'longmen', 'porcelaintower', 'kuimen', 'baiji'], set: east, tries: ['Look for the brown tower on the south bank.', 'Sail on to the end, and look at the cliff.'] },
      { ...HERE, speech: { chinese: 6 }, id: 'longriver', title: 'Up the Long River', tests: 'The tower of porcelain, the white dolphin and the gorges', pos: [118.95, 32.17], date: [1591, 5, 3, 8], pages: [{ stars: 2 }, 'porpoise'], without: ['ironpagoda', 'longmen', 'porcelaintower', 'kuimen', 'baiji'], set: east, tries: ['Go close to the tower at dusk.', 'Stop where the fishermen have stopped talking.'] },
    ],
  },
};
