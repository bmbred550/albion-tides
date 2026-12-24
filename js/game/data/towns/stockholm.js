/**
 * Stockholm in 1588, under King John III, who builds and prays and builds. The castle of the Three Crowns (burned 1697), the iron trade, Saint George
 * and the Dragon in the great church, and Johannes Bureus, who is twenty and will be the first to read the runes, are real. The rest are invented,
 * and Bureus is given his passion for runes a few years early.
 */
export const HOUSES = {
  quay: { name: 'The Iron Quay', prompt: 'Speak to the weigh-master', icon: 'harbour', who: 'jarn', sign: ['Iron Quay', '#1f4f6b', 'harbour'] },
  hall: { name: 'The Town Hall', prompt: 'Enter the Town Hall', icon: 'merchants', who: 'margareta', sign: ['Town Hall', '#8a3b26', 'merchants'] },
  inn: { name: 'The Golden Bear', prompt: 'Enter the Golden Bear', icon: 'tavern', who: 'kerstin', sign: ['Golden Bear', '#7a4a1f', 'tavern'] },
  church: { name: 'Saint Nicholas, the Great Church', prompt: 'Enter the Great Church', icon: 'church', who: 'erik', sign: ['Great Church', '#5b5344', 'church'] },
  yard: { name: 'The Boat Islands', prompt: 'Enter the ship-yard', icon: 'shipyard', who: 'henrik', sign: ['Shipyard', '#4a5a36', 'shipyard'] },
  own: { name: 'The Chancery', prompt: 'Climb to the attic', icon: 'scroll', who: 'johannes', sign: ['Chancery', '#2f4f7a', 'library', 'office'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf4d2b0, hair: 0xe0c078, hairStyle: 'short', beard: 'none', coat: 0x26303c, trim: 0xf4f0e6, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'flat', ruff: false, ...o });
const far = (id) => (s) => !!(s.discoveries[id] || s.secrets?.[id]?.found);
export const TOWNSFOLK = [
  { id: 'jarn', name: 'Nils Järn', role: 'Weigh-master', building: 'quay', look: L({ build: 'broad', beard: 'full', coat: 0x5a4a44 }), lines: [
    { t: 'Iron, copper, tar, and furs. We do not sell anything that you could eat. There was nothing left over.' },
    { t: 'There is a mountain at Falun, made of copper. The King eats off it, prays under it, and pays with it. One day we shall find the bottom, and then we shall have a hole.' },
    { t: 'I have heard of that island. The Finns say that there is so much iron in it that the compass goes and hides. I should like to weigh it.', if: far('needle') } ] },
  { id: 'margareta', name: 'Margareta Persdotter', role: 'Ironmonger, and a widow twice', building: 'hall', look: L({ dress: 0x2f4a5a, coat: 0x2f4a5a, apron: 0xf4efe2, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea }), lines: [
    { t: 'On this square, in 1520, a Danish king had ninety heads cut off after a dinner party. He had given his word. So now, when a Dane says good evening, we ask for it in writing.' },
    { t: 'King John had a brother who was king before him. He is said to have died of pea soup. We do not serve it on Thursdays when there is Court.' } ] },
  { id: 'kerstin', name: 'Kerstin', role: 'Hostess of the Golden Bear', building: 'inn', look: L({ dress: 0x9a3a2c, coat: 0x9a3a2c, apron: 0xf4efe2, build: 'broad', hairStyle: 'long', hatStyle: 'hood', hat: 0x3a3034 }), lines: [
    { t: 'In June one cannot sleep because it is light, and in December one cannot wake because it is dark. In between we work.' },
    { t: 'You will say yes, please, and thank you, and thank you for the last time, and then you may sit down.' },
    { t: 'Öregrund? My mother is from there! Can you still see the ring in the rock, where grandfather tied up? In the middle of the cow-field?', if: far('rising') } ] },
  { id: 'erik', name: 'Master Erik', role: 'Verger, and dusts the dragon', building: 'church', look: L({ hair: 0xd8d2c6, beard: 'short', coat: 0x2b2a2e, hatStyle: 'none' }), lines: [
    { t: 'The spikes on the dragon are real. Elk horn. I have to dust each of them. I have a long feather, and I say good morning to it first.' },
    { t: 'The King has written a new Mass. It is red, and everybody is angry with it. He has locked up those who are angriest. It is a beautiful Mass.' } ] },
  { id: 'henrik', name: 'Henrik the Dutchman', role: 'Shipwright', building: 'yard', look: L({ beard: 'full', hair: 0xb8683a, coat: 0x6b7a4a, apron: 0x7a5a3a, hatStyle: 'none' }), lines: [
    { t: 'They want more guns on top. Always more guns on top. I say: one day you will build one that falls over in the harbour, on a Sunday, with everybody looking. They laugh.' },
    { t: 'Oak from Kalmar, tar from Finland, and rope from Riga. The water we have got ourselves.' } ] },
  { id: 'johannes', name: 'Johannes Bureus', role: 'Clerk; is supposed to be copying a letter', building: 'own', look: L({ hair: 0x9a7444, hairStyle: 'long', beard: 'moustache', coat: 0x2f4f7a, hatStyle: 'none', ruff: true }), lines: [
    { t: 'They are everywhere! They are in the walls of churches, upside down! They mend bridges with them! And if you ask, they say: it is only old scratches.' },
    { t: 'There is an old farmer in Dalarna who writes his milk bill in them. I have walked there. Eleven days. He thought that I had come about the milk.' },
    { t: 'On the big stone it says who raised it, and for whom. I had tears in my eyes. And then it says who has been cheated over a boat.' } ] },
  { id: 'anna', name: 'Anna', role: 'Rows the ferry between the islands', building: null, look: L({ dress: 0x5a4a44, coat: 0x5a4a44, build: 'broad', hatStyle: 'hood', hat: 0x8a3b2c }), lines: [
    { t: 'We ferrywomen are known for our language. The bishop came with us once. He has walked round ever since, by Södertälje.' },
    { t: 'Fourteen islands. Or twenty-four thousand, if one counts properly. Who has the time?' } ] },
];
export const SAY = {
  first: 'For a day and a night you have been sailing between rocks, one like the next, with a spruce on each and a red cottage on every hundredth. You had stopped believing in it. Then the last island steps aside, and there it stands on the water: walls of copper green, a tower as thick as a hill, and on the top of it, above all the smoke, three gold crowns.',
  again: 'Rocks, rocks, rocks, and then the three crowns. You find that you had been holding your breath for the last mile.',
  towed: 'A boat with six women at the oars takes your line. You learn a number of words from them, none of which can be used in church.',
  quay: 'Iron lies on the quay in bars, stacked up like firewood. It does not look like much, but the quay is bending under it. The weigh-master hits each bar with a little hammer and listens to it with his head on one side, as if it were telling him about its journey.',
  hall: 'There is a smell of wet fur, and of a wood fire that has been burning since All Saints. They let each other finish what they are saying. Then nobody says anything for a little, out of respect. You close the first bargain before you have understood that it had begun.',
  inn: 'Above the bar hangs a bear, painted gold. It was brown until King Gustav slept here. There is herring in seven ways, and each of them has to be drunk to separately, looking one another in the eyes.',
  church: 'You come round a pillar, and stop. He has just raised his sword. The horse screams, the dragon has got hold of the broken lance, and all over the floor lie pieces of the last few who tried. It is wood. You know that it is wood. At the back a princess is kneeling beside a lamb, and waiting to hear how it went.',
  yard: 'They are building between the bare rocks, right down at the water. There are chips up to your knees, and a pot of tar that nobody has let go out since the old King\'s day. The ribs of a warship stand against the sky. She is a little narrow, you think.',
  own: 'Up five stairs and a ladder. The attic is so full of paper that the clerk has to come out before you can go in. On every sheet are the same thin strokes, like birds\' feet, like fences, like twigs. He has ink on his ear. "Can you READ this?" he asks, instead of good morning.',
};
export const NIGHTS = [
  'The bed is a cupboard, and they shut the doors on you. In the dark somebody says good night, very politely. There had been somebody in it already.',
  'It does not get dark. At two o\'clock a thrush sings, and somebody is mending his roof. You give up, and sit on the quay, and it is the best night that you have had for a year.',
  'The snow on the roof lets go all at once, with a sigh. Then it is so quiet that you hear the lamp burning.',
];
export const BARKS = {
  any: ['Not bad. No, not bad at all. (She is beside herself with joy.)', 'The King is building again. One can tell by the taxes.', 'If I open my window, I am in her kitchen.', 'He is from Finland. He said a word last week.', 'Thanks for the last time! When was that?'],
  quay: ['Osmund iron! Twelve in the barrel, and count them yourself!', 'Tar! The good black!', 'Give way! Give way! The bishop is on board!', 'It is not cold. That is only the wind.'],
  square: ['Smoked eel! Smoked ram! Smoked cheese!', 'Elk skin! It has only been shot once!', 'Crispbread, with a hole in it! The hole is free!', 'It was over there that it ran, all the way to the corner. In 1520.'],
  church: ['Do not touch the dragon. He has just been dusted.', 'He was made by a man from Lübeck. He must have met one.'],
  night: ['Ten o\'clock, and broad daylight! Put out your lights!', 'Mind the ice. It minds you.', 'There goes the watch. Good evening, watch.'],
};
/** The three runes of the attic: what Bureus gives for places that you have seen with your own eyes. */
export const RUNES = {
  finds: {
    picturestone: 'The ships on the Gotland stones have no writing under them. "Because they are OLDER", he says, and he has to walk round the table. "First they drew it. Then they found out how to say it."',
    ales: '"And there was not one word on any of them?" Not one. He writes this down as well. "Then it was so well known that nobody thought of it", he says. "Remember that. It is always what everybody knows that gets lost."',
    raukar: '"A face, on a stone that nobody cut?" He turns your drawing upside down, and the right way up again. "I once read half an inscription that turned out to be a snail", he admits.',
    olaf: 'There was a Swedish merchant in Reval called Olof, who scratched his name on everything. He has got three of him. You have brought him the fourth.',
    kalmar: 'There is one in the foundations of Kalmar, face to the wall. You have seen a corner of it. "Then I shall have to pull down the castle", he says. He makes a note.',
    arkona: 'You tell him of a god with four faces. He looks at his own strokes, with four corners to a cross. "They did not write", he says. "They carved faces. Perhaps that came to the same thing."',
    iceroad: 'The men who drove across the ice had cut the days into a stick. He takes it out of your hand as if it were an egg. "It is an almanac!" he says. "The whole of the year! And it fits in a boot!"',
  },
  none: '"Bring me something that I have not got", he says. "From Gotland. From Skåne. From wherever they pulled a boat up. I will teach you to read it. I only have to learn it first."',
  gifts: [
    { at: 1, id: 'abc', title: 'Sixteen letters', text: 'He writes them down for you: sixteen strokes, for a language that needs twice as many. "The same one is a D and a T, the same one is a G and a K. One simply has to know what they wanted to say." You practise on the table. It says HERRING. He is delighted.', gain: 'A lesson in Linguistics' },
    { at: 3, id: 'staff', title: 'A rune-staff', text: 'It is a stick of apple wood, worn dark. Seven signs go round and round for the days, nineteen for the moon, and little pictures for the feasts: a horn, a fish, a key. "With that a farmer knows when it will be new moon, for as long as the world lasts", says Bureus. "Mine came from the man with the milk."', gain: 'A rune-staff: the moon and the season are easier to reckon. +1 whenever you use geography' },
    { at: 5, id: 'name', title: 'Your name in stone', text: 'He takes you out behind the great church, where a runestone has been built into the corner of a house, and shows you a place low down where the moss is new. He has been out at night, with a chisel. It says: THE CAPTAIN SAW THIS. "In five hundred years", says Bureus, "somebody will walk eleven days to read that."', gain: 'Fame, and somewhere to be remembered' },
  ],
};
/** Saint George and the Dragon, by Bernt Notke of Lübeck, 1489: the hand that painted the Dance of Death. */
export const DRAGON = { text: 'You walk slowly round it. From the front you are the dragon, and from behind you are the princess. Only from one place, over by the third pillar, can you see the rider\'s face. He is not angry. He is not even looking at the dragon. He looks as if he were a long way off already, and it had been a long day.', ok: 'You have seen that look before: on the bishop, and the emperor, and the merchant, in a chapel in Lübeck, where Death took them by the hand. It is the same knife, and the same man. He made the one that nobody can beat, and then he went over the sea and made one who tries. You stand there until they lock up.', no: 'It is a very fine horse, you think. There is something else, but you cannot get hold of it. It has to do with the face.' };

export const STOCKHOLM = {
  id: 'stockholm', name: 'Stockholm', theme: 'hansa', speech: 'swedish', folk: TOWNSFOLK, say: SAY,
  houses: {
    quay: { ...HOUSES.quay, kind: 'quay', stock: [[10, 'Enough for Åland or Visby'], [24, 'Enough for London'], [30, 'Enough for Narva and home']], food: 'Dried pike, crispbread, and a cheese that has to be warmed at the fire before it lets you in.', mend: 'Tar, moss, and iron nails. They do not save on the nails.', hire: 'They say yes. That is all they say. But they mean it.' },
    hall: { ...HOUSES.hall, kind: 'market' },
    inn: { ...HOUSES.inn, kind: 'inn', sleep: 'Three nights in a cupboard', nights: NIGHTS, listen: 'What they say after the second herring' },
    church: { ...HOUSES.church, kind: 'church', listen: { label: 'Listen to the King\'s new Mass', hint: 'It is beautiful, and forbidden, or the other way about. You will be calm afterwards', text: 'Half of the people are singing it, and the other half are not singing it, as loudly as they can. It does not matter. The sound goes up, and in the roof it becomes one thing.' }, box: { label: 'A coin for the ferrywomen', text: '"It is for new oars", says Master Erik. "And for soap, for their mouths. They have asked me to say that they bought oars."' } },
    yard: { ...HOUSES.yard, kind: 'yard', price: 0.88, work: [['hull', 'Swedish iron in her ribs', 'He puts bolts through her as long as your arm, and strikes each of them once. They all give the same note.', 'The hull is stronger'], ['guns', 'Copper guns from Falun', 'They are as red as foxes. "Not on top", says Henrik. "Down. Down! One day somebody will remember that I said so."', 'More guns']] },
    own: { ...HOUSES.own, icon: 'library', theme: 'study' },
  },
  fee: 'The weigh-master takes {n} crowns, and gives you a nod. The nod is not included in the price.',
  market: { flag: 'sweden', sells: { iron: 0.9, falun: 0.6, tar: 0.7, furs: 0.3 }, guests: ['timber', 'oxhide', 'stockfish'], wants: ['broadcloth', 'salt', 'rye', 'wine', 'knives', 'pewter', 'hbeer', 'sugar'], cheap: 0.52, dear: 1.5, greet: '"Welcome." That is the whole speech. She has already poured you something.' },
  idle: ['"It is lighter today than yesterday", says somebody. The others consider it.', '"The King has built another tower. He has gone up to see where to put the next."'],
  choices: {
    church: (T) => {
      const { G, s, w } = T, dance = !!s.towns.luebeck?.seen, check = { skill: 'wits', study: 'relics', dc: 15, ashore: true, mods: dance ? [{ label: 'You have seen the Dance of Death in Lübeck', n: 6 }] : [] };
      return [{ label: w.dragon ? 'Go round the dragon once more' : 'Walk round the rider and the dragon', icon: 'swords', check: w.dragon ? null : G.odds(check), hint: w.dragon ? 'You know now who made him' : 'Carved by a man from Lübeck', run() {
        if (w.dragon) return T.back('church', 'The rider', 'He still does not look at the dragon. You find that you like him better for it.', []);
        T.event({ icon: 'swords', pic: 'stockholm-dragon', title: 'The rider\'s face', text: DRAGON.text, choices: [{ label: 'Where have you seen him before?', icon: 'spyglass', check: G.odds(check), run: () => G.attempt({ title: 'The rider\'s face', icon: 'swords', check, settle: (r) => { s.day += 0.3; if (!r.ok) return { text: `${DRAGON.no}${dance ? '' : ' Somebody says that there is another work by the same hand, in Lübeck.'}`, then: () => T.open('church') }; w.dragon = 1; G.learn('relics', 5); G.calm(2); const luck = G.addFortune(1); return { text: dance ? DRAGON.ok : 'He made it as other people pray, you think: with his whole weight. There is another face like that somewhere. "In Lübeck", says Master Erik. "The same hand painted Death there. I should like to see it. Or perhaps not."', rewards: ['Antiquities: 5 notes', ...(luck ? ['Fortune +1'] : [])], then: () => T.open('church') }; } }) }, { label: 'Leave him to his work', cancel: true, run: () => T.open('church') }] }); } }];
    },
    own: (T) => {
      const { G, s, w } = T, told = (w.told ||= []), list = Object.keys(RUNES.finds).filter((id) => G.isFound(id) && !told.includes(id)).slice(0, 4), next = RUNES.gifts.find((g) => told.length < g.at);
      const tell = (id) => () => {
        told.push(id); G.addXp('adventure', 15); G.practise('swedish'); G.learn('tongues', 2); const gift = RUNES.gifts.find((g) => g.at === told.length), rewards = ['Linguistics: 2 notes', 'Adventure +15'];
        if (!gift) return T.back('own', G.nameOf(id), RUNES.finds[id], rewards);
        T.event({ icon: 'letter', title: G.nameOf(id), text: RUNES.finds[id], rewards, good: true, outcome: true, choices: [T.go(() => { const got = gift.id === 'abc' ? (G.learn('tongues', 8), 'Linguistics: 8 notes') : gift.id === 'staff' ? G.giveGift('runestaff') : (G.addFame(30), G.mark('Had a runestone cut for him in Stockholm.', 'letter'), 'Fame +30'); T.back('own', gift.title, gift.text, [got, ...(gift.id === 'staff' ? ['+1 on every roll of geography'] : [])]); })] });
      };
      return [...list.map((id) => ({ label: `Tell him of ${G.nameOf(id)}`, icon: 'quill', hint: 'You have seen it with your own eyes', run: tell(id) })),
        !list.length && { label: 'Ask what he would like to hear of', icon: 'quill', hint: next ? 'He has a list' : 'He has no more questions, for once', run() { T.back('own', 'A long list', next ? RUNES.none : 'He looks at his table, and at you, and at the table. "I shall need a larger attic", he says.', next ? T.tip(Object.keys(RUNES.finds).filter((id) => !G.isFound(id))) : []); } }];
    },
  },
  goal: (T) => (!T.w.told ? { text: 'Somebody is throwing paper out of an attic at the Chancery. Go up, or cast off from the iron quay', building: 'own' } : null),
};
