/**
 * Visby in 1588, under Denmark: once as rich as Lübeck, now a small town with a very large wall. The wall and its towers, the churches burned in 1525,
 * the silver that comes out of the fields and the law about it are real. The people are invented.
 */
export const HOUSES = {
  quay: { name: 'The Old Harbour', prompt: 'Speak to the harbour bailiff', icon: 'harbour', who: 'botvid', sign: ['Old Harbour', '#1f4f6b', 'harbour'] },
  hall: { name: 'The House of the Last Merchant', prompt: 'Enter the merchant\'s house', icon: 'merchants', who: 'clas', sign: ['Last Merchant', '#8a3b26', 'merchants'] },
  inn: { name: 'The Rose in December', prompt: 'Enter the Rose in December', icon: 'tavern', who: 'gertrud', sign: ['The Rose', '#8a2f4a', 'tavern'] },
  church: { name: 'Saint Mary\'s', prompt: 'Enter Saint Mary\'s', icon: 'church', who: 'jacob', sign: ["Saint Mary's", '#5b5344', 'church'] },
  yard: { name: 'The Boat-shed', prompt: 'Enter the boat-shed', icon: 'shipyard', who: 'olof', sign: ['Boat-shed', '#4a5a36', 'shipyard'] },
  own: { name: 'Ragnvald\'s Farm', prompt: 'Knock at the farm', icon: 'pick', who: 'ragnvald', sign: ["Ragnvald's", '#6a5a2c', 'market', 'farm'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf4d2b0, hair: 0xe0c078, hairStyle: 'short', beard: 'none', coat: 0x4a4f5c, trim: 0x7a6350, hose: 0x5d5040, dress: null, apron: null, cloak: null, hat: 0x3a3a40, hatStyle: 'flat', ruff: false, ...o });
const far = (id) => (s) => !!(s.discoveries[id] || s.secrets?.[id]?.found);
export const TOWNSFOLK = [
  { id: 'botvid', name: 'Botvid', role: 'Harbour bailiff', building: 'quay', look: L({ build: 'broad', beard: 'full', coat: 0x7a2f2a }), lines: [
    { t: 'There is a law of the sea that is called the Law of Visby. All the ships from Russia to Spain follow it. We did not write it. But it was very kind of them to say so.' },
    { t: 'In the year 1361 King Valdemar of Denmark came. We shut the gate, and he killed the farmers outside it, all in one day. Then we opened the gate. The farmers\' children still come in here to sell turnips. They remember it.' },
    { t: 'That tower is five hundred years old, near enough. It was put there to keep the harbour. Now it keeps herring barrels.' } ] },
  { id: 'clas', name: 'Clas Hansson', role: 'The last merchant', building: 'hall', look: L({ hair: 0xcfc4b0, beard: 'short', coat: 0x26303c, hatStyle: 'tall', ruff: true }), lines: [
    { t: 'My forefathers weighed silver with stones, and the pigs ate from silver troughs. That is what the song says. I have got one pig. It eats from a bucket.' },
    { t: 'Arabic money, with writing on it like a fishing-net! It comes out of the turnip fields. What were we selling them? We have forgotten. It must have been something very good.' } ] },
  { id: 'gertrud', name: 'Gertrud', role: 'Keeper of the Rose', building: 'inn', look: L({ dress: 0x8a2f4a, coat: 0x8a2f4a, apron: 0xf4efe2, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea, build: 'broad' }), lines: [
    { t: 'They bloom till Christmas. It is the wall that does it. It holds the summer in, like a pot.' },
    { t: 'A girl let King Valdemar into the town, because he had such nice manners. They walled her up in the tower by the sea. One can hear her when it blows. Will you have ale?' },
    { t: 'You have seen the stone men up on Fårö? My uncle is one of them, they say. He always did take a long time over a thing.', if: far('raukar') } ] },
  { id: 'jacob', name: 'Jacob', role: 'Sexton of the one church with a roof', building: 'church', look: L({ hair: 0xd8d2c6, coat: 0x2b2a2e }), lines: [
    { t: 'There were sixteen churches within the wall. Then the men of Lübeck came, in 1525. This one was the Germans\' own, so they left it. One must have somewhere to give thanks.' },
    { t: 'In the gable of Saint Nicholas there were two red stones, that shone at night like the sun, and ships steered home by them. King Valdemar took them. His ship sank off the Karl Islands with everything in it. So they are still shining, only lower down.' } ] },
  { id: 'olof', name: 'Olof', role: 'Builds boats, and one coffin a month', building: 'yard', look: L({ beard: 'full', hair: 0xb8683a, coat: 0x6b7a4a, apron: 0x7a5a3a }), lines: [
    { t: 'You take a plank of pine, and you ask it what it would like to do. Pine wants to be a boat. Oak wants to be a door.' },
    { t: 'The ships on the old stones have got a net of ropes under the sail. I made one like it, a small one. She goes. I do not know why she goes.', if: far('picturestone') },
    { t: 'The land is getting up out of the sea. My father\'s boat-shed is my cabbage garden.' } ] },
  { id: 'ragnvald', name: 'Ragnvald', role: 'Farmer, of a sort', building: 'own', look: L({ build: 'broad', beard: 'full', coat: 0x5d5040, hatStyle: 'flat' }), lines: [
    { t: 'I plough very slowly. Everybody here ploughs very slowly.' },
    { t: 'All that is found in the ground belongs to the King. I tell that to the ground every spring.' },
    { t: 'My father found a jar. My grandfather found a jar. I have found a horseshoe. But I have only been at it for forty years.' } ] },
  { id: 'ailikn', name: 'Ailikn', role: 'Looks after some sheep', building: null, look: L({ build: 'child', dress: 0x4a5a6a, coat: 0x4a5a6a, apron: 0xe6dcc6, hairStyle: 'long', hatStyle: 'hood', hat: 0x8a2f4a }), lines: [
    { t: 'They have horns, the girls as well as the boys. We call them all lambs, even when they are old. It is more polite.' },
    { t: 'I know where there is a hole under Saint Catherine, and it goes all the way to Lübeck. I have been in as far as the first bend.' } ] },
];
export const SAY = {
  first: 'It is white, all of it, and at first you take it for a cliff. Then you see that it has towers, one after another, forty and more of them, and that they stand round a town that is much too small. Inside the wall are churches with trees growing out of the top. Nobody runs to take your rope. A sheep looks at you.',
  again: 'The wall, the roses, and the sky where the roofs should be. The sheep has told the others that you were coming.',
  towed: 'Two brothers row out, and tow you in past the old mole. They argue all the way about which of them saw you first.',
  quay: 'There were three hundred ships here once in a summer. The rings for them are still in the stones. A bailiff is sitting on one of the stones, mending a net, and he puts on his hat to be official.',
  hall: 'The house is five floors high and four of them are empty. In the great door hangs a beam with a wheel for hauling up the riches of the East. This week it has hauled up a cheese.',
  inn: 'It is black with tar outside, and warm as a loaf within. There is a rose in a jug on every table, in whatever month. The guests speak slowly, sing their vowels, and leave long spaces, in which you are apparently meant to think.',
  church: 'After the ruins it is quite a shock to look up and see a ceiling. Seafarers of nine nations have left their marks on the pillars. One of the towers was built without asking the bishop, and he is still cross about it, according to an inscription.',
  yard: 'It smells of pine and porridge. Two small ships lie side by side, sharp at both ends, and as light as baskets. There are no drawings. There is a stick with some notches in it.',
  own: 'The farm has stone walls a yard thick, and a roof of sedge that comes down nearly to your hat. There is a spade by the door, and it has been worn quite small. "Turnips", says Ragnvald. He looks you straight in the eye.',
};
export const NIGHTS = [
  'It is so quiet that you wake up. In the end you find out what is missing. There is no tide here. The sea has simply been left standing.',
  'Gertrud has put a hot stone in your bed, wrapped in a stocking. It has a picture of half a horse on it.',
  'The wind gets into the towers one after another, and each of them has a different note. Your cook says that it is the maiden in the wall. The bosun says that it is A flat.',
];
export const BARKS = {
  any: ['We were rich, once. It was very tiring.', 'Mind the church. It drops a bit on Fridays.', 'That stone is from Saint Olaf. So is my pigsty.', 'He is from Hamburg. We do not hold it against him. Not aloud.', 'It blooms till Christmas, that one.'],
  quay: ['Lime, and tar, and lambskins. That is all there is.', 'A ship! No, sit down. It is only the one.', 'There is not a drop less in it than yesterday.'],
  square: ['Turnips! With no silver in them! I looked!', 'Warm stockings, knitted while walking!', 'Mead! It is older than he is!'],
  church: ['Those are carved by a man who was homesick for France.', 'If you hear singing in there, it is only the wind. In there too.'],
  night: ['Is the gate shut? What for?', 'She is singing again, in the tower.', 'Look, one can see the sea shine. It is thinking of its rubies.'],
};
/** More than seven hundred hoards of silver have been found on Gotland. By Danish law such finds were the King's. */
export const FIELD = {
  title: 'Turnips', text: 'You walk out behind the plough. The field is thin and stony, and sprinkled with small bits of old pot. "Somebody was afraid", says Ragnvald. "One evening. A ship had been seen. He put it all in a kettle, and he counted his steps from something. Then he went to meet them, and nobody came back to count." He looks round at his field as if it owed him an answer.',
  spots: [
    { id: 'thorn', label: 'By the old thorn tree', hint: 'Anybody would remember a tree', wrong: 'The thorn is forty years old. He tells you this when you are four feet down.' },
    { id: 'stone', label: 'At the foot of the tall grey stone', hint: 'It has been standing there for ever', wrong: 'You find the bottom of the stone. It goes on a good deal longer than you had hoped, and it nearly comes to meet you.' },
    { id: 'house', label: 'Inside the ring of low stones', hint: 'It was a house once, before there were roofs like his', wrong: 'You find a hearth, a comb, and the leg bone of an excellent sheep. Somebody sat here in the evenings and was not afraid of anything.' },
    { id: 'spring', label: 'Where the ground is always wet', hint: 'A man who runs away stops to drink', wrong: 'You find water. You find more and more of it.' },
  ],
  clue: { thorn: 'the bones of a much older tree, grey as iron, stand in the root of the new one', stone: 'a hand and a small pointing horse are scratched on the side of the grey stone where the moss is thinnest', house: 'one of the low stones has been lifted once and put back the wrong way up', spring: 'under the mud by the spring lie three flat stones that no water put there' },
  hit: 'The spade says something. It is a small word, and quite different from the word for stone. You go down on your knees, both of you, and there is a green kettle, and it has burst like a chestnut. Coins with sharp foreign writing, arm-rings twisted like ropes, bits of cut-up brooches: nine pounds of silver, and somebody\'s bad evening.',
  king: 'Botvid writes it all down, piece by piece, with his tongue out. The King\'s share is the whole of it. The King\'s thanks are a third, in new money. "I have been bailiff for eleven years", he says, "and this is the first time that anybody has TOLD me."',
  keep: 'You share it on the kitchen table with the shutters closed. Ragnvald takes the arm-ring that is most worn, and puts it on, and says that he found it in a turnip. "You were never here", he says. "Come again."',
  put: 'You look at it for a while, the three of you, since his wife has come out too. Then you put it back. Ragnvald counts eleven steps from the stone, aloud, so that this time somebody knows. In the evening the whole street has heard, and not one of them has heard what.',
  rest: 'There is nothing to be done until the ground has been turned again. "In the spring", says Ragnvald, "or when I feel like turnips."',
};

export const VISBY = {
  id: 'visby', name: 'Visby', theme: 'ruin', speech: 'danish', folk: TOWNSFOLK, say: SAY,
  houses: {
    quay: { ...HOUSES.quay, kind: 'quay', stock: [[10, 'Enough for any harbour round about'], [24, 'Enough for London'], [30, 'Enough for Narva and back']], food: 'Smoked lamb, flat bread, and turnips. He looks sorry about the turnips.', mend: 'Olof and his brother do it, and argue about which of them did it best.', hire: 'Two of them have never been off the island. They ask if it is far to the edge.' },
    hall: { ...HOUSES.hall, kind: 'market' },
    inn: { ...HOUSES.inn, kind: 'inn', sleep: 'Three nights with a hot stone', nights: NIGHTS, listen: 'What they say, in between' },
    church: { ...HOUSES.church, kind: 'church', listen: { label: 'Sit in the church without a roof', hint: 'Next door. You will be calm afterwards', text: 'The arches of Saint Catherine\'s go on holding up the sky, since nobody has told them that they may stop. A thrush is singing in the choir. She has the place to herself, and she knows it.' }, box: { label: 'A coin for a roof', text: 'There is a box for each of the sixteen churches. "Choose one", says Jacob. "At this rate we shall have the first of them dry in nine hundred years."' }, read: { label: 'Read the marks on the pillars', title: 'Nine nations of sailors', hint: 'They all left something', study: 'tongues', dc: 13, win: 'House-marks, runes, a Russian saint, and somebody\'s ship with a net of ropes under the sail. "That is copied", says Jacob. "From the big stones, up in the north-east. We used to have better artists."', lose: 'You make out HERE WAS HANS. There are eleven of him.', tip: ['picturestone', 'raukar'] } },
    yard: { ...HOUSES.yard, kind: 'yard', price: 0.85, work: [['sails', 'Rig her the old way', 'He puts a net of thin ropes under the foot of your sail, like the ships on the stones. He does not know why it works, and neither do you, but it does.', 'The ship is faster'], ['hull', 'New pine below, new tar above', 'He asked the planks, he says, and they were quite willing.', 'The hull is stronger']] },
    own: { ...HOUSES.own, icon: 'spade' },
  },
  fee: 'It costs {n} crowns to lie here. It is the same as in the year 1350, when it was cheap.',
  market: { flag: 'denmark', sells: { oxhide: 0.5, tar: 0.6, timber: 0.4, wool: 0.6 }, guests: ['iron', 'wax', 'rye'], wants: ['broadcloth', 'knives', 'salt', 'beer', 'pewter', 'wine'], cheap: 0.52, dear: 1.55, greet: '"My great-great-grandfather would have bought the ship as well. I will take a small piece of the cheese."' },
  idle: ['There is a long pause. "No", says somebody in the end.', '"Somebody has painted his door", says Gertrud. "It is all that we talk about."'],
  choices: {
    own: (T) => {
      const { G, s, w } = T, f = (w.field ||= { spot: Math.floor(G.rng() * FIELD.spots.length), clue: 0, day: -999, found: 0, wrong: [] }), rest = Math.ceil(f.day + (f.found ? 120 : 6) - s.day), read = { skill: 'eyes', study: 'relics', dc: 14, ashore: true, past: 'warrener' };
      const spot = FIELD.spots[f.spot], back = (title, text, rewards, good) => T.back('own', title, text, rewards, good);
      const share = () => T.event({ icon: 'chest', pic: 'visby-hoard', title: 'Somebody\'s bad evening', text: FIELD.hit, choices: [
        { label: 'Take it to the bailiff', icon: 'letter', lean: 'careful', hint: 'It is the King\'s by law', run() { G.lean('careful'); G.addGold(110); G.addFame(16); back('The King\'s share', FIELD.king, ['+110 crowns', 'Fame +16']); } },
        { label: 'Share it with Ragnvald, behind the shutters', icon: 'coin', lean: 'shrewd', hint: 'It is the ground\'s by custom', run() { G.lean('shrewd'); G.addGold(230); back('Turnips', FIELD.keep, ['+230 crowns']); } },
        { label: 'Put it back', icon: 'spade', lean: 'kind', hint: 'He never came back to count it', run() { G.lean('kind'); G.addMorale(14); G.calm(3); G.learn('relics', 5); const luck = G.addFortune(1); back('Eleven steps from the stone', FIELD.put, ['Morale +14', 'Antiquities: 5 notes', ...(luck ? ['Fortune +1'] : [])]); } }] });
      const dig = (x) => { s.day += 0.5; f.day = s.day; if (x.id !== spot.id) { f.wrong.push(x.id); return back(x.label, `${x.wrong} ${FIELD.rest}`, ['Half a day'], false); } f.found++; f.spot = Math.floor(G.rng() * FIELD.spots.length); f.clue = 0; f.wrong = []; share(); };
      const walk = () => T.event({ icon: 'spade', pic: 'visby-field', title: FIELD.title, text: `${FIELD.text}${f.clue ? `\n\nYou have seen this much: ${FIELD.clue[spot.id]}.` : ''}`, choices: [
        !f.clue && { label: 'Walk the field slowly, and look', icon: 'spyglass', check: G.odds(read), run: () => G.attempt({ title: 'A thin and stony field', icon: 'spade', check: read, settle: (r) => { f.clue = r.ok ? 1 : 0; if (!r.ok) { s.day += 0.5; } return { text: r.ok ? `You go up and down until the light comes in low from the side. Then you see it: ${FIELD.clue[spot.id]}.` : 'You find a button. Ragnvald says that it is his.', then: walk }; } }) },
        ...FIELD.spots.filter((x) => !f.wrong.includes(x.id)).map((x) => ({ label: x.label, icon: 'spade', hint: x.hint, run: () => dig(x) })), { label: 'Leave the ground alone', cancel: true, run: () => T.open('own') }].filter(Boolean) });
      return [{ label: 'Walk over the field with him', icon: 'spade', hint: rest > 0 ? 'The ground has to be turned first' : 'Everybody here ploughs very slowly', disabled: rest > 0, run: walk }];
    },
  },
  text: { own: (T) => { const f = T.w.field; return f && T.s.day - f.day < (f.found ? 120 : 6) ? `${SAY.own}\n\n${FIELD.rest}` : null; } },
  goal: (T) => (!T.w.field ? { text: 'Everybody in Visby ploughs very slowly. Knock at Ragnvald\'s farm, or cast off from the old harbour', building: 'own' } : null),
};
