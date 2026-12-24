/**
 * Havana in 1589: the harbour where the treasure fleets meet before they go home. The streets are in js/city/havana.js.
 * The old castle with the gold weather-woman still to come, the chain across the harbour mouth, the two new castles, the engineer Bautista Antonelli, the
 * governor Juan de Tejeda and the ditch that brings the water from La Chorrera are real. The people of the houses are invented, and so are the engineer's jokes.
 * Every Spaniard here knows what Drake did in 1586, so the captain is a Fleming for the day. See docs/GAME_DESIGN.md.
 */
const HOUSES = {
  caballeria: { name: 'The Horse Quay', prompt: 'Speak to the harbour guard', icon: 'harbour', who: 'ginebra', kind: 'quay', stock: [[10, 'Enough for Santiago or Jamaica'], [24, 'Enough for a long look about you']], food: 'Jerked beef, plantains, a turtle that is not pleased, and ship\'s bread that has crossed the ocean twice already.', mend: 'There is cedar here, and mahogany, and people who know what to do with it. They mend an ordinary plank with a wood that kings have tables of.', hire: 'They have been left behind by the last fleet. Each of them has a reason, and it is always the same one, and her name is different.', hands: 'They missed the fleet' },
  feria: { name: 'The Plaza of the Fair', prompt: 'Go round the stalls', icon: 'merchants', who: 'bernarda', kind: 'market' },
  gallo: { name: 'The Patient Cock', prompt: 'Enter the Patient Cock', icon: 'tavern', who: 'melchora', kind: 'inn', sleep: 'Three nights, waiting like everybody else', nights: ['The room has eleven hammocks and fourteen guests. They have a system. Nobody can explain it, and you sleep very well.', 'In the night all the land crabs of the island walk through the town to the sea. They come in at the front door, and go out at the back. Melchora has left both of them open.', 'The breeze goes round to the land at ten, and smells of tobacco, wet earth and somebody\'s supper. You dream that you had supper twice.'], listen: 'What people say who have been waiting for six months' },
  castillo: { theme: 'court', name: 'The New Castle on the Rock', prompt: 'Climb up to the engineer', icon: 'castle', who: 'antonelli' },
  zanja: { theme: 'shore', name: 'The Ditch', prompt: 'Look for the water', icon: 'water', who: 'cayetana' },
  parroquia: { name: 'The Parish Church', prompt: 'Enter the church', icon: 'church', who: 'benito', kind: 'church', listen: { label: 'Listen to the singing lesson', hint: 'Forty children, and one of them is good', title: 'One of them', text: 'They are all singing the same thing, more or less. Then thirty-nine of them breathe in, and one does not. The priest puts down his stick. He looks out of the window for some time.' }, box: { label: 'Light a candle for the fleet', text: 'There is a candle for every ship that has not come. The sacristan knows them all by name. He gives you the one for the Santa Inés. "She is only three years late", he says.' }, read: { label: 'Read what the pilots have hung on the wall', hint: 'They promise a picture when they are in trouble, and paint it when they are out of it', study: 'globe', dc: 13, win: 'Little boats, large waves, and in the corner always the Virgin, on a cloud. But whoever painted this one has also painted exactly where the reef was.', lose: 'You learn that all waves have the same shape, and that the Virgin of Regla is very busy.', tip: ['bluehole', 'guanahani', 'beebird'] } },
};
const L = (o) => ({ build: 'slim', skin: 0xd9a27a, hair: 0x2a1a12, hairStyle: 'short', beard: 'none', coat: 0xf2e6c8, trim: 0xb3402c, hose: 0x7a6a50, dress: null, apron: null, cloak: null, hat: 0xe0c088, hatStyle: 'flat', ruff: false, ...o });
const PEOPLE = [
  { id: 'ginebra', name: 'Ginebra de Rojas', role: 'Counts the ships in and out', building: 'caballeria', look: L({ dress: 0x2f6f8f, coat: 0x2f6f8f, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf6efe0 }), lines: [
    { t: 'You are a Fleming, it says here. I have written it down myself, so it is true. Please do not sing anything.' },
    { t: 'In July there will be a hundred ships in this bay, with ten years of Peru in them. You could walk across on the decks. In August there is me, and a pelican.' },
    { t: 'He came by here in the year 86, the Dragon. Eighty sails. He looked in, and went away again. We still do not know what we did right.' } ] },
  { id: 'bernarda', name: 'Bernarda Mina', role: 'Bought herself free, and then this stall', building: 'feria', look: L({ dress: 0xd99a2c, coat: 0xd99a2c, skin: 0x5a3622, hairStyle: 'bun', hatStyle: 'hood', hat: 0xb3402c, apron: 0xf6efe0 }), lines: [
    { t: 'I cooked for the fleet for nineteen years, and kept one coin out of ten. Then I put them on the table. He counted them three times. I had counted them more often than that.' },
    { t: 'An egg is worth nothing in May. In July, with six thousand sailors in the town, it is worth a silver real. I explain that to the hens every year.' },
    { t: 'My daughter was born free. She does not think anything of it. I could look at that all day.' } ] },
  { id: 'melchora', name: 'Melchora', role: 'Keeper of the Patient Cock', building: 'gallo', look: L({ dress: 0x9a3b46, coat: 0x9a3b46, build: 'broad', hairStyle: 'bun', hatStyle: 'none', apron: 0xf6efe0 }), lines: [
    { t: 'He is called patient because he has been in that pot, over there, three times. Each time somebody came in with a fish.' },
    { t: 'People come for one week, until the fleet sails. Then she sails without them. I have a gentleman here who has been just leaving since 1571.' },
    { t: 'Would you like to know what everything costs, or would you like to enjoy it?' } ] },
  { id: 'antonelli', name: 'Bautista Antonelli', role: 'Engineer to the King, from Romagna', building: 'castillo', look: L({ coat: 0x2b2a30, hose: 0x2b2a30, ruff: true, beard: 'full', hair: 0x5a4632, hatStyle: 'tall', hat: 0x2b2a30 }), lines: [
    { t: 'The King has sent me to put a lock on the Indies. All of them. I have eleven castles to build, and one mule.' },
    { t: 'I said to them: whoever has that hill has Havana. They nodded, and built the castle down there, because it is nearer to lunch.' },
    { t: 'A wall is an argument, Captain. If it is good, nobody has to answer.' },
    { t: 'She hangs, she holds, and she goes up in four minutes! You are my best Fleming.', if: (s) => (s.towns?.havana?.chain || 0) >= 3 } ] },
  { id: 'cayetana', name: 'Cayetana', role: 'Looks after the water', building: 'zanja', look: L({ dress: 0x4f8a6a, coat: 0x4f8a6a, skin: 0x8a5a3c, hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'It is two leagues long, it has cost twenty years, and it runs downhill. The last thing was the difficult one.' },
    { t: 'Before, we drank from the ships. Yes. When the fleet was in, we drank Seville.' },
    { t: 'Everybody wants it to go past his own door. It is only a ditch. It has eleven lawsuits.' } ] },
  { id: 'benito', name: 'Father Benito', role: 'Priest, with a choir', building: 'parroquia', look: L({ dress: 0x2b2a30, coat: 0x2b2a30, hairStyle: 'bald', beard: 'short', hair: 0x9a9080, hatStyle: 'none' }), lines: [
    { t: 'A French captain burnt this church in 1555, and left a note. It was quite well spelt.' },
    { t: 'The boy in the second row. His mother is from Angola, his father was from Galicia. When he sings, the crabs stop.' } ] },
  { id: 'tito', name: 'Tito', role: 'Nine. Sells water by the cup', building: null, look: L({ build: 'child', coat: 0xf2e6c8, skin: 0xa8714c, hatStyle: 'none' }), lines: [
    { t: 'Water! Cold water! It is from the ditch, but from the good end!' },
    { t: 'When the ditch comes, I shall have to think of something else. I have thought of ice. Nobody knows how.' } ] },
];
// ---- the chain across the mouth of the harbour: three questions, one a day
const CHAIN = [
  { title: 'How long is a chain?', text: 'The harbour mouth is four hundred paces wide. Antonelli has ordered a chain of four hundred paces, and it is lying there. "And it is too short!" he says. "I measured it myself!" He has two men pull. It rises out of the water, and one end comes off the rock.', ways: [
    { label: 'It hangs. What hangs is longer', ok: true, reply: 'He looks at your hand, which is drawing a curve in the air. Then he hits himself on the forehead, twice, so that the hat falls into the harbour. "It wants to hang! Of course it wants to hang! I should want to hang, too!" He orders forty paces more.' },
    { label: 'The water has shrunk it', reply: '"It is iron", he says, after a while, in a very friendly voice. The mule looks away.' },
    { label: 'Move the rocks nearer together', reply: 'He really does think about it. He is that sort of engineer. "No", he says at last. "The King would want to know why."' }] },
  { title: 'Forty men, or one mule', text: 'Now it is long enough, and nobody can lift it. It weighs as much as a church. "If a ship comes, it must be up in the time of two Our Fathers", says Antonelli. "I have forty men. They need the whole rosary." He has a beam, a barrel, a rope, and the mule.', ways: [
    { label: 'Hang it on floating logs, and pull only one end', ok: true, reply: 'There is silence on the rock. "The sea", says Antonelli slowly, "is to carry it. The sea. She is there anyway!" By evening it lies on the water, on cedar logs, like a string of sausages, and the mule closes the harbour of Havana all by himself. He seems to have grown.' },
    { label: 'Pray faster', reply: 'Father Benito is asked. He can do two Our Fathers in eleven seconds. It turns out that this makes it worse.' },
    { label: 'Get another mule', reply: '"There is no other mule", says Antonelli. He strokes him. "There is only Bartolomeo."' }] },
  { title: 'Where the guns should look', text: 'The last evening. He has drawn the harbour mouth, with the castle on the rock on one side and a little fort on the other. "My guns reach three hundred paces, and it is four hundred across. The governor says: larger guns. The King says: no money." He puts the pencil into your hand.', ways: [
    { label: 'Guns on both sides, each to the middle and a bit more', ok: true, reply: 'He draws the two half circles, and they overlap, just over the chain, just where the mule will stop them. He looks at it for a long time. "So it needs two", he says. "Two that would be too weak alone, looking at each other. Captain, that is not a fort. That is a marriage."' },
    { label: 'One gun, on the mule', reply: 'Bartolomeo shakes his head. You could swear to it.' },
    { label: 'Paint some on the other side', reply: '"That has been done in Cartagena", he says gloomily. "The Dragon came nearer, to look at the brushwork."' }] },
];
function castle(T) {
  const { G, s, w } = T, n = w.chain || 0, c = CHAIN[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  if (!c) return [{ label: 'See the harbour being locked for the night', icon: 'lock', run: () => T.back('castillo', 'Good night, Havana', 'The sun goes down. Bartolomeo walks eleven paces, in his own time, and stands still. Out in the harbour mouth the logs draw themselves into a straight line. "He gets a carrot", says Antonelli. "It is in the King\'s accounts."') }];
  return [{ label: c.title, icon: 'lock', hint: wait ? 'Tomorrow. He is still ordering what you thought of today' : 'The engineer is talking to himself, and would be glad of an answer', disabled: wait, run: () => T.event({ icon: 'castle', theme: 'court', title: c.title, text: c.text, choices: c.ways.map((o) => ({ label: o.label, run() {
    if (!o.ok) { G.addMorale(3); return T.back('castillo', c.title, `${o.reply} You may think again.`, ['Morale +3'], false); }
    w.chain = n + 1; w.sat = s.day; G.addFame(8); G.learn('globe', 2); const out = ['Fame +8', 'Geography: 2 notes']; if (n + 1 === CHAIN.length) { G.addGold(160); out.push('+160 crowns', G.giveGift('havanakey')); } T.back('castillo', c.title, n + 1 === CHAIN.length ? `${o.reply} He gives you a link of the chain that was left over. You need both arms for it.` : o.reply, out.filter(Boolean)); } })) }) }];
}
// ---- the ditch, which loses half of its water on the way
function ditch(T) {
  const { G, w } = T, card = (t, x, r) => T.back('zanja', t, x, r);
  if (w.ditch) return [{ label: 'Drink a cup', icon: 'water', run() { G.addMorale(3); card('Water', w.ditch === 2 ? 'It is cold, and comes past a garden that was not there before. Somebody has planted mint along the edge. The old man lifts his hat to you, with the watering can in his other hand.' : 'It is cold, and there is a great deal of it. Cayetana watches you drink, like somebody watching a play that she has written.', ['Morale +3']); } }];
  const eyes = { skill: 'eyes', study: 'globe', dc: 13, past: 'warrener', lean: 'curious' };
  return [{ label: 'Walk along the ditch with her', icon: 'water', hint: 'Two barrels go in at the top, and one comes out', check: G.odds(eyes), run: () => G.attempt({ title: 'Where does it go?', icon: 'water', check: eyes, settle: (r) => {
    const text = r.ok ? 'You do not look at the ditch. You look at the grass. For a league and a half it is brown on both sides, and then, behind a wall, it is green.' : 'You look into the ditch for a league and a half, and fall in. Somebody pulls you out, over a wall. It is remarkably green behind the wall.';
    return { text, then: () => T.event({ icon: 'leaf', theme: 'shore', title: 'Behind the wall', text: 'An old man is standing there between beans, squash and sweet peppers, with his hat in his hand. A small channel runs through all of it, neatly, with stones along it. "I was on the ditch for twenty years", he says. "Digging. When it was finished they said thank you." Cayetana says nothing. She looks at you.', choices: [
      { label: 'Close the channel', hint: 'It is the town\'s water', lean: 'careful', run() { w.ditch = 1; G.addFame(12); G.addGold(60); card('Two barrels in, two barrels out', 'He closes it himself, with three stones. He has always known where they were. In the town the fountain jumps a foot higher, and people come out of their houses to look at it. The council gives you sixty crowns. Nobody asks where the water had been.', ['Fame +12', '+60 crowns']); } },
      { label: 'Ask the council to grant him a finger\'s breadth', hint: 'Twenty years ought to be worth a finger', lean: 'kind', run() { w.ditch = 2; G.addFame(6); G.addMorale(15); const f = G.addFortune(1); card('One finger', 'It becomes the twelfth lawsuit. It lasts for one afternoon, which is a record. They ask whose finger. "His", you say. He holds it up. It is as thick as a broom handle, from all that digging, and that is how wide they make the hole. In the evening there are beans.', ['Fame +6', 'Morale +15', ...(f ? ['Fortune +1'] : [])]); } }] }) }; } }) }];
}
export const HAVANA = {
  id: 'havana', name: 'Havana', theme: 'indies', speech: 'spanish', hurry: true, houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A narrow door between two rocks, and behind it a bay in which all the ships in the world could turn round. White houses, red roofs, palms, and a low square castle with a moat. The pilot has made a Fleming of you: they belong to the King of Spain, more or less, and nobody can understand them either. "Say something Flemish", says the guard. The mate says "cheese". You are in.',
    again: ['Everybody is still waiting for the fleet. It will come any day now. They have been saying so since you were last here.', 'The guard at the quay says "cheese" to you, very politely, and lifts his hat.'],
    towed: 'A sloop full of tobacco tows you in between the two rocks. The mule on the shore watches you go by, and does not close the door.',
    caballeria: 'They used to water the horses here. Now there are hides, barrels and masts lying about, and in between them stands Ginebra with a list that is longer than she is.',
    feria: 'Tables made of doors, under sails that somebody will want back. There is nothing here that one needs, in any quantity. Bernarda has the best corner. She has the shade until noon, and everybody else has to go on standing in the sun.',
    gallo: 'A low room, open to the yard. The cock is sitting on the rim of the pot, asleep. The guests talk softly.',
    castillo: 'A boat puts you across, and then there are two hundred steps in the sun. On the top there is a wall that stops in the middle, a great many strings, and a man in black who is shouting at the sea. A mule stands beside him, and seems to agree.',
    zanja: 'Between two gardens runs a ditch, as wide as a man is tall, and in it runs some water, as wide as a cat. Cayetana walks along beside it every day, from one end to the other, like somebody walking a very long dog.',
    parroquia: 'Four white walls, a new roof, and the old one in a heap beside it. It smells of lime, wax and guavas. Somebody has left guavas on the altar.',
  },
  market: { flag: 'spain', sells: { tobacco: 0.6, cuero: 0.7, isugar: 0.5, saltfish: 0.4 }, guests: ['cacao', 'indigo', 'logwood'], wants: ['broadcloth', 'linen', 'pewter', 'wine', 'oil', 'knives', 'cheese'], greet: 'Buy now, my heart. In July you will not be able to afford to look at it.' },
  tells: ['bluehole', 'guanahani', 'dunns', 'isabela', 'suncave'],
  idle: ['"When the fleet sails, I shall sail with her", says a gentleman. Everybody drinks to him. They have been doing it for eighteen years.', '"The new castle will be finished in two years", says the mason. "Or in forty. It depends on lunch."', 'Somebody has seen a sail. Everybody runs to the quay. It is a pelican.'],
  choices: { castillo: castle, zanja: ditch },
  goal: (T) => ((T.w.chain || 0) < CHAIN.length ? { text: 'Up on the rock an engineer is shouting at a chain', building: 'castillo' } : !T.w.ditch ? { text: 'The new ditch is losing half of its water', building: 'zanja' } : null),
};
