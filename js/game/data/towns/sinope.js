/**
 * Sinope in 1589: a wall across a neck of land, a harbour on either side of it, and the Sultan's slips, where a third of a fleet was built in the
 * winter after Lepanto. The streets are in js/city/sinope.js. The walls of Mithridates, the shipyard and the bonito are real, and so is Diogenes, who was
 * born here and thrown out because of the coins. The man in the barrel is invented. He says that this is also only an opinion. See docs/GAME_DESIGN.md.
 */
import { L, gown, roll, gain } from './look.js';

const HOUSES = {
  liman: { name: 'The Quiet Harbour', prompt: 'Speak to the harbour officer', icon: 'harbour', who: 'temel', kind: 'quay', stock: [[9, 'Enough for either corner of this sea'], [20, 'Enough for all four']], food: 'Dried bonito, dried bonito, bulgur, and a small surprise. The surprise is dried bonito.', mend: 'They had a galley on the slip. They have put it aside for you. It is only for the Sultan.', hire: 'The best sailors of the Sultan come from here, and they will all tell you so, at the same time.', hands: 'Every one of them was born on a slipway' },
  halat: { name: 'The Rope Market', prompt: 'Enter the rope market', icon: 'market', who: 'hacer', kind: 'market' },
  mackerel: { name: 'The Smoked Mackerel', prompt: 'Enter the Smoked Mackerel', icon: 'tavern', who: 'fatma', kind: 'inn', sleep: 'Three nights between two seas', nights: ['Through the front window comes the sound of the calm sea, and through the back window that of the wild one. You lie in the middle, and are asked by both.', 'Somewhere they are hammering a galley together. Towards two o\'clock they find the rhythm of your heart, and after that you hear nothing more.', 'It smells of smoke and beech and fish. In your dream you are being kept for the winter.'], listen: 'Beside the smoke oven' },
  slips: { name: 'The Sultan\'s Slips', prompt: 'Enter the shipyard', icon: 'shipyard', who: 'kemal', kind: 'yard', price: 0.72, work: [['hull', 'Ribs of Black Sea oak', 'Master Kemal walks round her with a little hammer, and knocks, and listens, like a doctor. "She has been unhappy here", he says. In a week she is not.', 'A stronger hull'], ['sails', 'A mast from one single tree', 'They fetch it down from the mountain with sixteen oxen and a flute. It is so straight that Temel closes one eye and says a prayer.', 'She runs better'], ['guns', 'Guns out of the Sultan\'s cellar', 'They have a crescent on them, and somebody has written on the largest one, in chalk, SORRY.', 'More weight of shot']] },
  barrel: { theme: 'ruin', name: 'The Barrel', prompt: 'Knock on the barrel', icon: 'barrel', who: 'diyojen' },
  mosque: { name: 'The Court of Alaeddin', prompt: 'Go into the court', icon: 'moonstar', who: 'imam', kind: 'church', listen: { label: 'Sit under the lime trees', hint: 'Nobody will ask you anything', title: 'Under the lime trees', text: 'A wall, five domes in a row, a basin, and three lime trees full of bees. You take off your shoes, because everybody has. An old man washes his feet and looks up at the sky, as if he were expecting somebody. Nothing happens for an hour, and it is one of the best hours of the whole voyage.' }, box: { label: 'Leave something for the soup', text: 'There is a stone by the gate with a hollow in it. Whoever has something puts it in, and whoever needs something takes it out, and one does it with the whole hand, so that nobody can see which of the two one is doing.' }, read: { label: 'Read the stones in the wall', hint: 'Half of the town wall is made of older towns', study: 'relics', speech: 'greek', win: 'A gravestone, head down: "Traveller, I was a cook. I have no regrets." Beside it a piece of a decree, and a very old map scratched with a nail, with a boat on it, and a dog with too many heads.', lose: 'You read a whole line, and are proud of it, until the imam tells you that it is a drain.', tip: ['acheron', 'amasra'] } },
};

const T0 = { skin: 0xe6bc94, hair: 0x2a1c14, beard: 'moustache', hatStyle: 'turban', hat: 0xf4efe2 };
const PEOPLE = [
  { id: 'temel', name: 'Temel', role: 'Harbour officer, tells everything twice', building: 'liman', look: L({ ...T0, coat: 0x2f4f6b, build: 'broad' }), lines: [
    { t: 'We have two harbours. If the wind is north, we take the south one. If the wind is south, we take the north one. If there is no wind we argue.' },
    { t: 'There are three good harbours in this sea: Sinope, June and July.' },
    { t: 'I threw my watch into the water here to mark the place. It is a very good place. The watch has not moved.' } ] },
  { id: 'hacer', name: 'Hacer Kadın', role: 'Sells rope by the mile', building: 'halat', look: gown(0x3f6a5a, { skin: 0xe6bc94, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xe9dcc0 }), lines: [
    { t: 'Three strands to the right, and three of those to the left. Then they hold on to each other, because each of them wants to get away. It is the same with families.' },
    { t: 'The Sultan\'s navy uses a rope as long as from here to Egypt. I have asked who is holding the other end.' },
    { t: 'English? You make good tin. You also make a face, when one says a price.' } ] },
  { id: 'fatma', name: 'Fatma Kadın', role: 'Keeper of the Smoked Mackerel', building: 'mackerel', look: gown(0xb8641f, { skin: 0xe6bc94, hair: 0x4a3020, hatStyle: 'hood', hat: 0xf8f4ea, apron: 0xf4efe2, build: 'broad' }), lines: [
    { t: 'In autumn they come down along the coast so thick that you can hear them. Then nobody here sleeps, or marries, or dies. One has no time.' },
    { t: 'You are thin. That is not a question.' },
    { t: 'There is nothing that one cannot make out of an anchovy. My sister has a hat.' } ] },
  { id: 'kemal', name: 'Master Kemal', role: 'Shipwright to the Sultan', building: 'slips', look: L({ ...T0, hair: 0x8a8078, beard: 'full', coat: 0x8a6a3c, apron: 0x7a5a3a }), lines: [
    { t: 'The winter after Lepanto. Twenty-four galleys on this beach, in the snow. We warmed the pitch and ourselves at the same fire. I have never been so tired, and I should do it again tomorrow.' },
    { t: 'The forest begins behind the last house, and ends in Georgia. We have made a small hole in it.' },
    { t: 'Wood does not lie. Captains do. I ask the wood.' } ] },
  { id: 'diyojen', name: 'The man in the barrel', role: 'Wants nothing, and says so', building: 'barrel', look: L({ skin: 0xd8a880, hair: 0xb8b0a4, hairStyle: 'long', beard: 'full', coat: 0x8a7a5e, hose: 0xd8a880, hatStyle: 'none' }), lines: [
    { t: 'You are standing in my sun. No, stay. I only wanted to say it once. My ancestor became famous for it.' },
    { t: 'I had a cup. Then I saw a child drink out of its hand. Now I have a cup that I am ashamed of.' },
    { t: 'They threw him out of this town because the money was false. He said that they were condemned to stay. It is the best thing that has ever been said about Sinope, and we have carved it on nothing.' } ] },
  { id: 'imam', name: 'Hodja Bekir', role: 'Looks after a court and three trees', building: 'mosque', look: L({ ...T0, hair: 0xd8d4cc, beard: 'full', dress: 0xe9dcc0, coat: 0xe9dcc0 }), lines: [
    { t: 'The bees were here before the mosque. We asked them. They had no objection.' },
    { t: 'A ship is only a carpet that one has to hold on to.' },
    { t: 'You may come in. God is not at home more, or less, because of a hat.' } ] },
  { id: 'zeynep', name: 'Zeynep', role: 'Seven, inspector of ships', building: null, look: L({ build: 'child', dress: 0x2f7f8f, coat: 0x2f7f8f, skin: 0xe6bc94, hair: 0x2a1c14, hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'I go under all of them before they are launched. I am the only one who fits. I have written my name in nine galleys. The Sultan does not know.' },
    { t: 'Yours has a hole in the front, for the rope. I looked in. There is somebody asleep.' },
    { t: 'The man in the barrel has two barrels. The other one is for Sundays. I have promised not to tell.' } ] },
];

// ---- the man in the barrel: three questions, a day apart, and no wrong answers, only short ones
const ASKED = [
  { q: '"First", says the voice out of the barrel. "What have you got on your ship that you do not need?"', ways: [
    ['A hat for visits', 'It has its own box', 'A hand comes out, and a nose. "And when was the last visit?" You think. "Then the hat has you", says the voice. It sounds pleased. That evening the hat is on the ship\'s cat, and suits her.', { morale: 8 }],
    ['Two of the cannons', 'One never knows', '"One never knows", says the voice. "That is what is written on every cannon. In very small letters." There is a pause. "Keep them", it says. "But polish them less."', { fame: 5 }],
    ['Nothing. I need it all', 'You have thought about it', '"Ha!" says the barrel. It rolls half a turn, from laughing. "Somebody has said that to me before. He had a horse, and half of Asia. I told him to step out of the sun."', { calm: 2 }]] },
  { q: '"Second. You have found out something true, and nobody at home believes it. What do you do?"', ways: [
    ['Say it again, louder', 'They may not have heard', '"That is what I did", says the voice. "In the market. With a lamp, by day. They heard it. They also moved."', { fame: 6 }],
    ['Draw it, as well as I can', 'And write the place beside it', 'There is a silence. Then a sheet of paper is pushed out of the barrel, with one corner of a coast on it, drawn by somebody who could draw. "My grandfather", says the voice. "Nobody believed him either. Look there."', { tip: ['amasra', 'acheron', 'rocks'] }],
    ['Keep it, and be glad', 'It is still true', '"And who told you?" says the voice. "Somebody did not keep it." You have to sit down on a stone for that one.', { calm: 3 }]] },
  { q: '"Third, and then I want my sun back. My ancestor went about at noon with a lamp, and looked for an honest person. What do you say to him, if he holds it up to your face?"', ways: [
    ['"Not today. Try me on Thursday"', 'It is Tuesday', 'It is quiet for so long that you bend down to look in. He is crying with laughter, with his beard in his mouth.', { morale: 10 }],
    ['"Hold it lower. I should like to see where I am going"', 'It is also a lamp', '"Two thousand years", says the voice, "and nobody has thought of that."', { morale: 10 }],
    ['Nothing. You look back', 'It takes a while', 'You look at him, and he looks at you. A bee goes by. In the end it is he who puts down his eyes. "Well", he says. "There goes the search."', { morale: 10 }]] },
];
function barrel(T) {
  const { G, s, w } = T, n = w.asked || 0, a = ASKED[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  if (!a) return [{ label: 'Stand beside him, out of the light', icon: 'sun', run() { T.back('barrel', 'Out of the light', 'He moves up a little. There is really room for two in it, if nobody has any property.', gain(T, { calm: 3 })); } }];
  return [{ label: ['Ask him something. He asks first', 'The second question', 'The last question'][n], icon: 'speech', hint: wait ? 'Tomorrow. He is thinking about your answer, and wishes to be alone with it' : 'Any answer will do, if it is yours', disabled: wait, run: () => G.panel({ type: 'event', icon: 'barrel', theme: 'ruin', title: ['The first question', 'The second question', 'The last question'][n], text: a.q, choices: a.ways.map(([label, hint, text, r]) => ({ label, hint, run() {
    w.asked = n + 1; w.sat = s.day; const last = n + 1 === ASKED.length, out = [...gain(T, r), ...(r.tip ? T.tip(r.tip) : [])]; if (last) out.push(...gain(T, { gift: 'dogstar', learn: ['folk', 4] }));
    T.back('barrel', label, `${text}${last ? '\n\nHe gets something out from under the straw. It is a lamp of bronze, no longer than your hand, with a dent in it. "It was his", he says. "Or it was not. I have no use for it. I have got the sun." Then he looks at you. "Go on", he says. "You are standing in it again."' : ''}`, out); } })) }) }];
}

// ---- what is put before you at the Smoked Mackerel
const DISHES = [['Anchovies in maize flour', 'That is how one begins', 'They come standing on their heads in the pan, like a sun with a hundred rays. You eat the sun.'], ['Anchovy bread', 'There is also bread in it', 'It is green, for some reason. You decide not to ask, and it is wonderful, and then you do ask. It is the chard.'], ['Anchovy pilaf, turned out of the pot', 'It looks like a hat', 'A dome of small silver fishes, all looking inwards, and under it rice with currants. The whole inn has stopped talking, to see what face you make. You make the right one.'], ['Anchovy jam', 'It is a joke. It is not a joke', 'It is sweet. It is also not only sweet. For a moment you know everything. Then it is gone, and you ask for some more. Fatma Kadın kisses you on both cheeks and calls her sister in, with the hat.']];
function table(T) {
  const { s, w } = T, n = w.dish || 0, d = DISHES[n], wait = Math.floor(w.ate ?? -9) >= Math.floor(s.day); if (!d) return [];
  return [roll(T, 'mackerel', { label: `Eat what is put before you: ${d[0][0].toLowerCase()}${d[0].slice(1)}`, title: d[0], icon: 'fish', hint: wait ? 'Tomorrow. You cannot even look at the sea' : d[1], disabled: wait, check: { skill: 'nerve', study: 'folk', dc: 9 + n * 2, past: 'fisher' }, win: d[2], lose: 'You do your best. Fatma Kadın looks at the plate, and at you, and takes your temperature with the back of her hand. "Tomorrow", she says. It is not a question either.', done(ok) { w.ate = s.day; if (!ok) return gain(T, { morale: 2 }); w.dish = n + 1; return gain(T, n + 1 === DISHES.length ? { fame: 10, morale: 14, fortune: 1 } : { morale: 6 + n * 2 }); } })];
}

export const SINOPE = {
  id: 'sinope', name: 'Sinope', theme: 'sinope', speech: 'turkish', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'A long neck of land goes out into the sea, with a mountain at the end of it for a head, and round the neck, like a collar, lies a wall. It has towers, and older towers inside the towers. On one side of it the sea is throwing itself about. On the other side it is as flat as a plate, and there lie the ships. It smells of cut oak. From the beach comes a noise as if a hundred woodpeckers had been given a date.',
    again: ['They have launched the galley, and begun the next one. The woodpeckers are in good form.', 'North wind outside, and in here a duck, asleep. Temel lifts his cap to you, twice.'],
    towed: 'You are hauled in by a crew that is singing about your ship. Temel translates. It is about a cow who wanted to see the sea.',
    liman: 'A stone quay on the quiet side of the town. Temel has a book for ships that come and a book for ships that go, and they do not agree. "Some are still here", he says, and looks out, with one hand over his eyes.',
    halat: 'It is the longest shop you have ever been in, and it is one foot wide. Fourteen women walk backwards down it, singing, and in front of each of them a rope comes out of nothing. Hacer Kadın sits at the end, and catches them.',
    mackerel: 'The smoke goes up through the ceiling into the room where the fish hang, and through the roof to where the gulls stand. On the wall is a list of what there is today. It is a drawing of an anchovy.',
    slips: 'Three galleys stand on the beach with their ribs showing, like three meals that a giant has not quite finished. Master Kemal goes about under them. "She is for the Sultan", he says, "and she is for the Sultan, and that one is for me, but nobody knows it yet."',
    barrel: 'Outside the land gate, where the sun lies longest, there is a wine barrel on its side, and it is large. Two feet are looking out of it. Beside them stands a cup, with its face to the wall.',
    mosque: 'You go in through a low gate, and it becomes quiet, as if somebody had laid a hand on the town. There is a court, with a basin and three lime trees. Hodja Bekir is sweeping the shade.',
  },
  fee: 'Temel writes {n} crowns into the book for ships that go, crosses it out, and writes it into the other one.',
  market: { flag: 'turkey', sells: { hemp: 0.6, tar: 0.5, timber: 0.7, boxwood: 0.3 }, guests: ['copper', 'wax', 'cotton'], wants: ['tin', 'broadcloth', 'iron', 'pewter', 'glass', 'linen'], greet: 'Pull. Go on, pull! That is how one buys a rope.' },
  tells: ['amasra', 'acheron', 'ares', 'ayudag', 'rocks'],
  idle: ['"Temel fell into the harbour", says somebody. "They threw him a rope. He measured it, and said that it was too dear."', '"The Amazons lived to the east of here", says an old sailor. "By the river. Without men. They left it very tidy."', '"This year the bonito come early", says one. "This year the bonito come late", says another. They have been waiting at the same table since August.'],
  choices: { barrel, mackerel: table },
  goal: (T) => ((T.w.asked || 0) < ASKED.length ? { text: 'Outside the land gate somebody lives in a barrel, and has three questions', building: 'barrel' } : (T.w.dish || 0) < DISHES.length ? { text: 'Fatma Kadın has not finished with you yet', building: 'mackerel' } : null),
};
