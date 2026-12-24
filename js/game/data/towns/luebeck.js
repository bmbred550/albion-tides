/**
 * Lübeck in 1588: who lives there and what is behind each door. The gate, the salt stores, the town hall, the seafarers' guild, the painted
 * Dance of Death and the end of the great ship Adler are real. The people are invented; the list is in docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  quay: { name: 'The Salt Quay', prompt: 'Speak to the harbour clerk', icon: 'harbour', who: 'hinrich', sign: ['Salt Quay', '#1f4f6b', 'harbour'] },
  hall: { name: 'The Town Hall', prompt: 'Enter the Town Hall', icon: 'merchants', who: 'anneke', sign: ['Town Hall', '#8a3b26', 'merchants'] },
  inn: { name: 'The Seafarers\' Guild', prompt: 'Enter the Seafarers\' Guild', icon: 'tavern', who: 'tideke', sign: ["Seafarers' Guild", '#7a4a1f', 'tavern'] },
  church: { name: 'Saint Mary\'s', prompt: 'Enter Saint Mary\'s', icon: 'church', who: 'jochim', sign: ["Saint Mary's", '#5b5344', 'church'] },
  yard: { name: 'The Lastadie', prompt: 'Enter the shipyard', icon: 'shipyard', who: 'klaus', sign: ['The Lastadie', '#4a5a36', 'shipyard'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x9a7444, hairStyle: 'short', beard: 'none', coat: 0x2b2a2e, trim: 0xf4f0e6, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'tall', ruff: true, ...o });
const far = (id) => (s) => !!(s.discoveries[id] || s.secrets?.[id]?.found);
export const TOWNSFOLK = [
  { id: 'hinrich', name: 'Hinrich Brömse', role: 'Clerk of the salt', building: 'quay', look: L({ beard: 'short', hair: 0x8a7a68, hatStyle: 'flat' }), lines: [
    { t: 'The salt comes from Lüneburg and the herring from Scania. We only introduce them to each other. For three hundred years the whole of Lent has paid us for it.' },
    { t: 'You are looking at the gate. Everybody asks. It leans because it is tired, and it has been tired since the week that it was finished.' },
    { t: 'We were the queen of the Hanse. We still are. It is only that the other ladies no longer come to call.' },
    { t: 'The herring have moved. Nobody knows where to. If you should meet them, tell them that we have kept the salt.' } ] },
  { id: 'anneke', name: 'Anneke Wulf', role: 'Keeper of the council\'s scales', building: 'hall', look: L({ dress: 0x4a2f3a, coat: 0x4a2f3a, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea }), lines: [
    { t: 'The holes in the wall up there are for the wind. The council is very old, and we were afraid that the front would blow over. Then we painted the holes. Now they are art.' },
    { t: 'Red wine from Bordeaux is quite ordinary. You put it in a cellar in Lübeck, and forget it, and it becomes excellent. Nobody has been able to find out who is doing this.' },
    { t: 'The door to the great hall is high on the left and low on the right. If the council let you off, you went out standing. If not, you bowed. It saved a lot of talking.' } ] },
  { id: 'tideke', name: 'Tideke Paulsen', role: 'Elder of the Seafarers\' Guild', building: 'inn', look: L({ build: 'broad', beard: 'full', hair: 0xd8d2c6, coat: 0x26303c, hatStyle: 'flat', ruff: false }), lines: [
    { t: 'Each company has its own bench: the Bergen men, the Riga men, the Novgorod men. Nobody has sailed to Novgorod for ninety years. The bench is dusted every Saturday.' },
    { t: 'You may sit there. No. There. That is where Captain Lüth sits. He was lost in the year 60, but one does not like to be the one to say so.' },
    { t: 'Our guild prays for all who are at sea, and looks after the widows of those for whom it did not help.' },
    { t: 'You have been off the Blue Maiden and not left her a present? Well. You are still here. She must have been out.', if: far('blakulla') } ] },
  { id: 'jochim', name: 'Jochim the verger', role: 'Has the keys of Saint Mary\'s', building: 'church', look: L({ hair: 0xe0dccf, beard: 'none', coat: 0x3a3a40, hatStyle: 'flat', build: 'slim' }), lines: [
    { t: 'The Devil helped to carry the bricks, because we had told him that it was going to be a wine cellar. You can see where he was sitting when he found out.' },
    { t: 'In the chapel on the north side everybody is dancing. Go in and look for yourself. I mean that exactly as I say it.' },
    { t: 'The same master carved a dragon for the Swedes, in Stockholm, with real elk horns on it. He gave us Death, and he gave them somebody winning. I have never quite got over that.' } ] },
  { id: 'klaus', name: 'Klaus Reppin', role: 'Shipbreaker, once shipwright', building: 'yard', look: L({ build: 'broad', beard: 'full', hair: 0x6b4a30, coat: 0x6b5a3a, hose: 0x5d5040, apron: 0x7a5a3a, hatStyle: 'flat', hat: 0x4a3a2c, ruff: false }), lines: [
    { t: 'That was the Eagle of Lübeck. Three thousand oaks. She was the biggest ship in the world, and peace broke out on the day that she was ready.' },
    { t: 'She carried salt to Lisbon and it broke her heart, and then her back. I helped to build her. Now I am taking the nails out. It is quieter work.' },
    { t: 'You cannot buy oak like this. It has been twenty years at sea, and it still thinks that it is a forest.' } ] },
  { id: 'geseke', name: 'Geseke', role: 'Sells marzipan, or something like it', building: null, look: L({ dress: 0x7d3b2c, coat: 0x7d3b2c, apron: 0xf4efe2, hair: 0xc09a5c, hairStyle: 'bun', hatStyle: 'hood', hat: 0xf4efe2, ruff: false, build: 'broad' }), lines: [
    { t: 'Almonds and sugar, Captain! The apothecary says that it is a medicine. I say, have two.' },
    { t: 'They tell you that it was invented in a famine, when there was no flour left, only almonds. I should like to have a famine like that.' } ] },
  { id: 'marx', name: 'Marx', role: 'A boy with a very small drum', building: null, look: L({ build: 'child', coat: 0x8a3b2c, hatStyle: 'flat', ruff: false, hair: 0xe0c078 }), lines: [
    { t: 'I am going to be a town piper, like my uncle. He stands up there and blows when a ship comes. He blew for you. It was the short one.' },
    { t: 'Did you see the big ship? You can only see half of it now. I saw the other half on Tuesday.' } ] },
];
export const SAY = {
  first: 'You smell salt and smoked fish before you see anything. Then there are spires, seven of them, all sharpened, and under them a river full of masts. A gate stands on the bank, as fat as two aldermen who have dined together, and it leans in on itself to hear what you are going to say. Over the way through are four words in gold: peace at home, and friendship out of doors.',
  again: 'Seven spires, one tired gate, and somewhere high up a man with a trumpet who has already told everybody that it is you.',
  towed: 'Two salt barges tow you up the Trave, taking it in turns to be sorry for you.',
  quay: 'Grain, tar, salt and furs go up into the gables on ropes, floor above floor, and seem to be enjoying the view. A clerk with inky fingers has a book open at a clean page. He has written the day in it, and the wind, and a small drawing of your ship. It is not flattering.',
  hall: 'The walls are striped in black and red, and shine like a wet cat. Inside, the merchants of half the sea are walking up and down on stone flags, two by two, talking in Low German about rye. It is the language of every harbour from here to Reval, and it was made for counting.',
  inn: 'A hall as high as a church, and as dark as a hold. Ships hang from the beams, complete to the last block, and sail in the smoke. The guests sit in rows on carved benches like passengers. You have the feeling that the whole house will presently cast off.',
  church: 'It is the highest vault of brick in the world, and it was built by people who sold fish, to show the bishop what fish can do. It is so tall that there is weather in it. In the chapel on the north side a painting runs round three walls like a ribbon.',
  yard: 'Something enormous is lying on the bank with its ribs open. Men walk about in it with crowbars, and look like mice in a whale. On the ground lies a wooden eagle as long as a boat, with a surprised expression.',
};
export const NIGHTS = [
  'You sleep under a roof beam that was once a keel. In the night it creaks, and all the captains in the house turn over to the same side.',
  'A piper on the tower blows the hours. At three he blows a wrong note, waits, and blows the hour again from the beginning. Nobody in Lübeck complains. It is still three.',
  'The guild serves herring in eleven ways. By the ninth you understand what it was that the whole sea was fighting about.',
];
export const BARKS = {
  any: ['It leans no more than it did yesterday.', 'Rye is down. Everything is down. The Dutch are up.', 'My grandfather was a councillor in Novgorod. He had a bear.', 'Peace at home! Who threw that?', 'In Hamburg they have a stock exchange. It will not last.'],
  quay: ['Salt! Mind your eyes! Salt!', 'Is that all the herring? Is that ALL?', 'Eleven days from Riga, and it snowed on all of them.', 'Do not lean on the sacks, sir. They lean back.'],
  square: ['Smoked eel! Only a little surprised!', 'Red wine, forgotten since eighty-two!', 'Gingerbread, thirds of it broken, half the price!', 'I weigh honestly, but I weigh loudly.'],
  church: ['Hush. They are tuning Death.', 'You can hear the organ from the harbour. One does not always want to.'],
  night: ['Twelve, and all the spires are there!', 'Shut the hatch, the moon is getting on the rye.', 'Who is walking on my roof? Oh. It is only the wind, with its shoes on.'],
};
/** Bernt Notke painted it in 1463: twenty-four people of every rank, with Death between each two. */
export const DANCE = {
  title: 'The Dance of Death', text: 'Twenty-four people are holding hands, in a row, as large as life: Pope, Emperor, Empress, Cardinal, King, and so on down to the farmer and the child in the cradle. Between each two there is a dead man, and he is the only one who can dance. Behind them, quite small, are the towers of Lübeck, and the river, and a ship coming in.\n\nThe line does not close. There is a gap at the end, about as wide as you are.',
  pass: 'You put out your hand. The plaster is cold. You stand there as long as a psalm lasts, between the merchant and the clerk, and think about every time that it was close. Nobody pulls. When you step back you notice that you are not afraid of the painted fellow any more. He has only got the one dance, and now you know how it begins.',
  fail: 'You put out your hand, and take it back, and look to see if the verger has noticed. He has. "It took me nine years", says Jochim. "Come again when you are older. Or when you are nearly not going to be."',
  known: 'He is still dancing. You nod to each other.',
  gain: 'Death knows your face: once, when a sickness or a wound would kill you, you get up again',
  saved: 'It is quite quiet, and there is music. He holds out his hand, very politely, and you see that it is the thin one from Lübeck. You tell him that you know this dance, and that you are not on his card today. He looks. He turns over the card. He goes and asks somebody else.',
};
/** The Adler von Lübeck was broken up in 1588. */
export const ADLER = { title: 'Three thousand oaks', text: 'Klaus walks round your ship twice, and puts his hand flat on her side as one does with a horse. Then he goes to the great wreck and chooses, for a long time. The planks that he brings are black, and as hard as a bill. "She never got her battle", he says. "Perhaps with you."', gain: 'Planks of the Eagle: a stronger hull' };

export const LUEBECK = {
  id: 'luebeck', name: 'Lübeck', theme: 'hansa', speech: 'german', folk: TOWNSFOLK, say: SAY,
  houses: {
    quay: { ...HOUSES.quay, kind: 'quay', stock: [[10, 'Enough for Copenhagen'], [20, 'Enough for London'], [30, 'Enough for the whole of this sea']], food: 'Salt herring, salt pork, salt butter, and a small bag of salt, as a present.', mend: 'It is mended by the guild of menders. The guild of hammerers sends an observer.', hire: 'They come with their own spoons, and ask which bench is theirs.' },
    hall: { ...HOUSES.hall, kind: 'market' },
    inn: { ...HOUSES.inn, kind: 'inn', sleep: 'Three nights at the guild', nights: NIGHTS, listen: 'What they say on the benches' },
    church: { ...HOUSES.church, kind: 'church', listen: { label: 'Listen to the great organ', hint: 'You will be calm afterwards', text: 'It starts under the floor, and comes up through your boots. By the time it has reached the roof you have forgotten which of your troubles was the big one.' }, box: { label: 'Put a coin in the seafarers\' box', text: 'It is a small iron ship with a slot in the deck. The coin goes down into the hold, and you hear it land on a great many others.' } },
    yard: { ...HOUSES.yard, kind: 'yard', price: 0.88, work: [['hull', 'New oak along the waterline', 'It is old oak, he says, and that is the point. New oak still has opinions.', 'The hull is stronger'], ['hold', 'Shift the bulkheads', 'He finds you the room of eleven barrels, behind a wall that nobody could explain.', 'The hold is bigger']] },
  },
  fee: 'The clerk asks for {n} crowns of harbour money, half of it for the river and half for the view.',
  market: { flag: 'hansa', sells: { salt: 0.7, rye: 0.6, wine: 0.4, hbeer: 0.4, tar: 0.4 }, guests: ['furs', 'wax', 'amber'], wants: ['herring', 'stockfish', 'broadcloth', 'books', 'copper', 'cheese', 'pewter'], cheap: 0.55, dear: 1.5, greet: '"Peace at home, Captain, and friendship out of doors. This is the door. Shall we begin?"' },
  idle: ['"The queen of the Hansa does not gossip", says the clerk. "She remarks."', '"Eleven of the seven spires are being mended", says somebody. You decide not to count.'],
  choices: {
    church: (T) => {
      const { G, s, w } = T, have = G.hasTool('dance'), spent = s.flags['spent-dance'], wait = Math.ceil((w.danced ?? -99) + 20 - s.day), near = s.life.scars.length;
      const check = { skill: 'nerve', study: 'folk', dc: 14, ashore: true, mods: near ? [{ label: 'You have been close to it before', n: 2 * near }] : [] };
      return [{ label: have ? 'Nod to the thin one' : 'Go into the chapel on the north side', icon: 'moonstar', hint: have ? 'The Dance of Death' : spent ? 'He has asked somebody else, once. He will not do it twice' : 'The Dance of Death, painted on three walls', run() {
        w.seen = 1; const step = !have && !spent && wait <= 0; T.event({ icon: 'moonstar', pic: 'luebeck-dance', title: DANCE.title, text: have || spent ? DANCE.known : DANCE.text, choices: [
          step && { label: 'Put out your hand, and step into the gap', icon: 'hand', check: G.odds(check), run() { G.attempt({ title: DANCE.title, icon: 'moonstar', check, settle: (r) => { w.danced = s.day; if (!r.ok) return { text: DANCE.fail, then: () => T.open('church') }; G.calm(3); const got = G.giveGift('dance'); return { text: DANCE.pass, rewards: [got, DANCE.gain], then: () => T.open('church') }; } }); } },
          { label: !have && !spent && wait > 0 ? `Not yet. Come again in ${wait} days` : 'Go back into the light', cancel: true, run: () => T.open('church') }].filter(Boolean) }); } }];
    },
    yard: (T) => [!T.G.hasTool('eagle') && { label: 'Ask for planks of the Eagle', icon: 'shield', hint: '320 crowns. Black oak from the biggest ship in the world', disabled: T.poor(320), run() { T.pay(320); const got = T.G.giveGift('eagle'); T.back('yard', ADLER.title, ADLER.text, ['-320 crowns', got, 'Enemy shot does 8% less damage']); } }],
  },
  goal: (T) => (!T.w.seen ? { text: 'Walk about the town, look in at St Mary\'s, or cast off from the quay', building: 'church' } : null),
};
