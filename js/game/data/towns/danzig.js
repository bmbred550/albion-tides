/**
 * Danzig in 1588: the richest town on the Baltic, German in speech, Polish by its king, and its own in everything else. The Crane, the Artus Court,
 * the amber turners, the clock in Saint Mary's and the grain fleet are real. The people are invented.
 */
export const HOUSES = {
  quay: { name: 'The Grain Quay', prompt: 'Speak to the grain-measurer', icon: 'harbour', who: 'matthis', sign: ['Grain Quay', '#1f4f6b', 'harbour'] },
  hall: { name: 'The Town Hall', prompt: 'Enter the Town Hall', icon: 'merchants', who: 'dorothea', sign: ['Town Hall', '#8a3b26', 'merchants'] },
  inn: { name: 'The Artus Court', prompt: 'Enter the Artus Court', icon: 'tavern', who: 'eberhard', sign: ['Artus Court', '#7a4a1f', 'tavern'] },
  church: { name: 'Saint Mary\'s', prompt: 'Enter Saint Mary\'s', icon: 'church', who: 'veit', sign: ["Saint Mary's", '#5b5344', 'church'] },
  yard: { name: 'The Crane', prompt: 'Speak to the crane-master', icon: 'shipyard', who: 'jurgen', sign: ['The Crane', '#4a5a36', 'shipyard'] },
  own: { name: 'The House of Burning Stone', prompt: 'Enter the amber turner\'s', icon: 'gem', who: 'stenzel', sign: ['Burning Stone', '#b8741f', 'bank'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x9a7444, hairStyle: 'short', beard: 'none', coat: 0x2b2a2e, trim: 0x7a6350, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'tall', ruff: true, ...o });
const far = (id) => (s) => !!(s.discoveries[id] || s.secrets?.[id]?.found);
export const TOWNSFOLK = [
  { id: 'matthis', name: 'Matthis Krell', role: 'Grain-measurer', building: 'quay', look: L({ build: 'broad', beard: 'full', hatStyle: 'flat', coat: 0x5d5040, ruff: false }), lines: [
    { t: 'It comes down the Vistula on rafts, from places that I cannot say. The rafts are sold for timber, and the men walk home. It is five hundred miles. They sing.' },
    { t: 'If I put down this scoop, a baker in Lisbon would look up.' },
    { t: 'The grain has a smell when it is going to catch fire. Like bread, but sorry.' } ] },
  { id: 'dorothea', name: 'Dorothea Giese', role: 'Trades under her own name', building: 'hall', look: L({ dress: 0x6a2f3a, coat: 0x6a2f3a, hairStyle: 'bun', hatStyle: 'hood', hat: 0x3a2a30 }), lines: [
    { t: 'We have a king. He lives in Kraków. In 1577 he came to visit, with cannon, because we had not answered his letters. We answered then.' },
    { t: 'They are choosing a Swede to be King of Poland now. The Poles choose their kings. I have always thought that it was brave of them to go on doing it.' },
    { t: 'My great-uncle was painted by Holbein, in London, with a carnation. He was as deaf as a post, and it does not show.' } ] },
  { id: 'eberhard', name: 'Eberhard Ferber', role: 'Steward of the Artus Court', building: 'inn', look: L({ beard: 'short', hair: 0xcfc4b0, coat: 0x26303c, cloak: 0x3a3034 }), lines: [
    { t: 'It is named after your King Arthur. All men are equal at the table. Craftsmen, pedlars and people who work for wages are of course not let in.' },
    { t: 'No talk of business here, that is the rule. One may say in passing that rye is at thirty-one.' },
    { t: 'The stove has five hundred and twenty tiles, with all the rulers of Europe on them. Yours is near the bottom. It is the warmest place.' } ] },
  { id: 'veit', name: 'Veit', role: 'Winds the clock', building: 'church', look: L({ hair: 0xe0dccf, beard: 'none', coat: 0x3a3a40, hatStyle: 'flat', ruff: false }), lines: [
    { t: 'The man who made it was called Düringer. They say that the council had his eyes put out, so that he could not make another for Lübeck. It is not true. It is only what people would like to believe of a council.' },
    { t: 'It shows the hour, the day, the moon, and the saint. It is wrong about the moon. I have not told anybody.' },
    { t: 'So you have been in his tower, at Frauenburg! He used to come here to buy paper, my grandfather said. He asked to see the clock, and laughed. Nobody knew why, then.', if: far('frauenburg') } ] },
  { id: 'jurgen', name: 'Jürgen Holt', role: 'Crane-master', building: 'yard', look: L({ build: 'broad', beard: 'full', hair: 0xb8683a, coat: 0x6b5a3a, hose: 0x5d5040, apron: 0x7a5a3a, hatStyle: 'none', ruff: false }), lines: [
    { t: 'Four men walk in the big wheel. They go nowhere all day, and at the end of it a mast has been put into a ship. I think about that at night.' },
    { t: 'It lifts forty hundredweight. It once lifted the burgomaster, for a bet. We let him down again when he had paid.' } ] },
  { id: 'stenzel', name: 'Stenzel', role: 'Amber turner', building: 'own', look: L({ hair: 0x5b3a22, beard: 'moustache', coat: 0x7a5a2a, apron: 0x7a5a3a, hatStyle: 'flat', ruff: false }), lines: [
    { t: 'It is warm. Feel it. Glass is cold, and stone is cold. That is how you can tell. And it floats in brine, and it smells of church when it burns. A liar can do one of the three.' },
    { t: 'It was honey once, for some tree. Then a gnat sat down in it. The gnat has now been to the King of France.' },
    { t: 'You were there, on the shore? And you came back with your pockets sewn up, I hope. They counted my brother-in-law\'s pockets.', if: far('amber') } ] },
  { id: 'basia', name: 'Basia', role: 'Came down the river on a raft', building: null, look: L({ dress: 0x8a3b2c, coat: 0x8a3b2c, apron: 0xf4efe2, hair: 0xe0c078, hairStyle: 'long', hatStyle: 'hood', hat: 0xb3262d, ruff: false }), lines: [
    { t: 'My father steers by singing. If the song comes back from the left, there is a bank.' },
    { t: 'I had never seen the sea. I thought that it would have an edge.' } ] },
];
export const SAY = {
  first: 'You come up between two rows of masts as if between two hedges. On the one side stand three hundred granaries, shoulder to shoulder, and on the other a black wooden thing as high as a church leans over the water, with a hook. All the bells begin at once, not quite together. A clerk has counted you before the rope is fast.',
  again: 'The hook, the bells, and the smell of rye. The clerk writes you down without looking up. It is an honour, in its way.',
  towed: 'A grain barge brings you in, stern first, and puts you down where the Crane can reach you. That turns out to be the point.',
  quay: 'Men run up planks with sacks on their necks, and down again without them, all day, like something in an hourglass. The dust hangs gold in the light, and everybody is sneezing in four languages.',
  hall: 'There is a ceiling that must not be looked at for too long, or you miss the price of rye. Furriers from Moscow, a Scot with ribbons, two Armenians, a man who has got a bear: all of them are waiting, and all have been here longer than you.',
  inn: 'It is a hall for giants. Four thin stone pillars hold up the dark. On the walls hang ships, antlers, armour, and a painted stag with real horns coming out of the picture. Drummers come in with the beer, so that nobody shall think that it came by itself.',
  church: 'They say that there is room for twenty-five thousand people in it, and that there was once a sermon to test it. The clock is as high as a house. At noon Adam and Eve will ring the bell, and Death will come out and look round the door.',
  yard: 'Inside the Crane it is dark, and it groans. Two wheels as high as three men stand side by side, and in each of them four men are walking, slowly, uphill, for ever.',
  own: 'The whole room is the colour of late afternoon. Amber lies about in bowls, like butter, like honey, like old beer, like smoke. A foot-lathe is humming. The dust smells as if somebody had said a prayer in it.',
};
export const NIGHTS = [
  'The Artus Court has no beds, but it has a cousin round the corner who has. You sleep over a warehouse, on eleven hundred tons of rye. It settles in the night, with a sigh, and so do you.',
  'Somebody shuts the shutters at nine, and somebody else comes round to see if they are shut. A third man comes to see if the second has been. You have never felt so safe, or so observed.',
  'There is a yellow drink here with little flakes of gold in it. Your crew drink it, and spend the next morning looking for the gold.',
];
export const BARKS = {
  any: ['The King may come in with his hat on, but not with his army.', 'My terrace is higher than hers. By one step.', 'He has made his money in rye, and it sounds like it.', 'They speak German, they swear in Polish, and they count in both.', 'There is a Scotsman in my attic. There is always a Scotsman in the attic.'],
  quay: ['Rye for Amsterdam! Mind the plank!', 'Heave! And walk! And heave!', 'Potash, pitch, and one bishop!', 'Under the hook, sir? I should not.'],
  square: ['Gingerbread from Thorn! Hard as the town it comes from!', 'Real amber! Bite it! Do not swallow it!', 'Pike! He bit me first!', 'Ribbons, from Dundee, sir, ribbons!'],
  church: ['Hush. Adam is going to ring.', 'Do not stand under the big weight.', 'It took them a hundred and fifty years. They stopped for lunch.'],
  night: ['Nine o\'clock! Is that shutter shut?', 'The wheels are still. Listen how loud it is.', 'Put out that pipe! There is flour in the air!'],
};
/** What the turner makes out of a piece of raw amber. */
export const WORKS = [
  { id: 'glass', label: 'A burning-glass', text: 'He boils the lump in oil for a day and a night until it is as clear as wine, and then he grinds it. You hold it up. The whole world is gold, and has an edge to it. "I would not look at your creditors through it", says Stenzel. "They look rich."', gain: 'An amber glass: +1 on every roll that uses your eyes' },
  { id: 'king', label: 'A chess king', text: 'He is no longer than your finger, and he looks tired, and very wise, and a little like somebody that you know. In the middle of him there is a bubble of air. "He has been holding that breath since before the Flood", says Stenzel.', gain: 'An amber king: people who like fine things listen to you. +1 on every roll that uses your tongue' },
  { id: 'gnat', label: 'Leave the gnat in it', text: 'He only takes off the crust. Then he gives it back, and you both look at it for a long time. She has six legs and one wing up, and she is just about to go. "I never touch the good ones", says Stenzel.', gain: 'Your crew keep her in the binnacle, for luck: one more Fortune' },
];
export const TEST = { title: 'Three pieces', text: 'He puts three yellow stones on a cloth. "One of them is amber", he says. "One is glass, from Venice. One is honest resin, from a tree that is still alive. A man from Nuremberg wants to sell me all the three. You have good hands. Which one?"', right: 'You warm each of them in your fist, and rub it on your sleeve, and hold it over a crumb of straw. One of them picks up the straw. "Ha!" says Stenzel.', wrong: 'You choose with great assurance. He takes your piece, lays it on the bench, and hits it with a hammer. You are both covered with Venice.' };
/** Düringer's clock was made between 1464 and 1470. */
export const CLOCK = { text: 'It has three floors. On the lowest there is a wheel with every day for more than sixty years on it. Above that go the sun and the moon, round and round, past the beasts of the sky. On the top the twelve apostles walk out of one door and in at another, and look as if they had forgotten something.\n\nYou stand before the middle one with your notebook. If the Earth stands still, this is how it all has to go.', ok: 'You see it at last: how much brass it takes to keep the Earth in the middle. There is a wheel upon a wheel upon a wheel, only so that nothing need move under our feet. Somebody came here to buy paper, and looked up at this, and laughed.', no: 'You follow the moon with your finger, and lose her behind the Scorpion. When you look up it is evening, and Veit is standing there with the key.' };
