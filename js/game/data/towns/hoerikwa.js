/**
 * A Khoekhoe camp under Table Mountain, which they called Hoerikwaggo, the mountain in the sea, in 1588. The huts are in js/city/hoerikwa.js.
 * Real: the round houses of bent poles and reed mats that go on an ox's back when the camp moves; the long-horned cattle and the sheep with fat tails; the clicks; buchu; the cairns of the hero Heitsi-Eibib, to which
 * everybody adds a stone; Francisco de Almeida, Viceroy of India, who raided a village here in 1510, and was killed on the beach with some sixty of his men; that after that the Portuguese sailed past
 * this bay for a hundred years. The people are invented. No town stood here until 1652.
 */
const HOUSES = {
  surfside: { name: 'The Water Place', prompt: 'Speak to the girl by the stream', icon: 'harbour', who: 'namis', kind: 'quay', stock: [[10, 'Enough for the way round the corner'], [24, 'Enough for the way home']], food: 'Fat mutton, sour milk in a skin, wild onions, mussels, and the sweetest water since the Tagus. Everybody lies down flat to drink it, and then the scurvy goes away, one tooth at a time.', mend: 'There are three trees, and they are fond of them. But a wreck lies in the next bay, they say, and she will not mind.', hire: 'Two of them want to come along as far as the corner, to see what is behind it. Their mother has put on a face like the south-east wind.', hands: 'They want to see where the big canoes go' },
  kraal: { name: 'The Cattle Ring', prompt: 'Sit down by the cattle', icon: 'merchants', who: 'koro', kind: 'market' },
  mathouse: { theme: 'tavern', name: 'The Large Mat House', prompt: 'Creep into the mat house', icon: 'home', who: 'taras', kind: 'inn', sleep: 'Three nights under the mats', nights: ['When it is dry, the mats let the light through in a thousand small points, and one lies under one\'s own sky. When it rains the reeds swell, and shut. It is the cleverest wall that you have ever seen, and they roll it up.', 'A lion says something in the night, far off. Every ox in the ring says something back. Somebody laughs in the dark, and turns over.', 'The south-east wind comes down from the mountain and leans on the house. The house bends, and goes on sleeping. Yours at home would have argued.'], listen: 'Beside the milk skins' },
  cairn: { theme: 'shore', name: 'The Heap of Stones', prompt: 'Look at the heap of stones', icon: 'hand', who: 'ous' },
  elderfire: { theme: 'shore', name: 'The Old Man\'s Fire', prompt: 'Sit down at the fire', icon: 'flame', who: 'gorachou' },
};
const L = (o) => ({ build: 'slim', skin: 0xa8784e, hair: 0x17110e, hairStyle: 'short', beard: 'none', coat: 0x8a5a34, trim: 0xe9dcc0, hose: 0xa8784e, dress: null, apron: null, cloak: 0x6a4a30, hat: 0x8a5a34, hatStyle: 'none', ruff: false, tunic: true, ...o });
const PEOPLE = [
  { id: 'namis', name: 'Namis', role: 'Watches the ships go by', building: 'surfside', look: L({ dress: 0x9a6a3c, coat: 0x9a6a3c }), lines: [
    { t: 'You are the fourth this year. The others only looked. They had long glasses, and I waved, and they looked at me through their long glasses, and did not wave back.' },
    { t: 'The water comes from up there, out of the cloud. It is new every day.' },
    { t: 'The Portuguese do not stop here. They stopped once. My grandmother\'s grandmother was there. They took the children away with them, and the cows. So our people called the cows. The cows came back. They came back through the Portuguese.' } ] },
  { id: 'koro', name: 'Koro', role: 'Knows each ox by its first name', building: 'kraal', look: L({ coat: 0x6a4a30, build: 'broad' }), lines: [
    { t: 'That one is not for sale. That one is not for sale, either. That one is my uncle\'s, and she knows it. This one you may look at.' },
    { t: 'For the horns one takes warm fat, and patience. In three years they grow round like that. He is very proud of them. He goes through no door.' },
    { t: 'Copper, yes. Iron, yes. Beads, if they are blue. A "mirror" the last one gave us. My brother has not come out of the hut since.' } ] },
  { id: 'taras', name: 'Taras', role: 'It is her house', building: 'mathouse', look: L({ dress: 0x7a4a2c, coat: 0x7a4a2c, build: 'broad', hatStyle: 'cap', hat: 0x5a3a24 }), lines: [
    { t: 'The house belongs to the woman, the milk belongs to the woman, and the man belongs to his mother. It is quite simple.' },
    { t: 'When the grass is finished, we roll up the house, and put it on the ox. By evening I live somewhere else, with the same view of the pots.' },
    { t: 'You live in the middle of the water, in a house that cannot be rolled up? And if you do not like the neighbours?' } ] },
  { id: 'ous', name: 'Ous', role: 'Straightens the stones', building: 'cairn', look: L({ dress: 0x8a5a34, coat: 0x8a5a34, hair: 0xb9b2a6 }), lines: [
    { t: 'Heitsi-Eibib lies there. He died many times, and stood up again every time. He lies under every heap from here to the river. So he is well spread.' },
    { t: 'You put a stone on it, or a green twig, and say where you want to go. He was always on the way himself.' } ] },
  { id: 'gorachou', name: 'Old Gorachou', role: 'Has the oldest fire', building: 'elderfire', look: L({ hair: 0xe0dccf, coat: 0x5a3a24, cloak: 0x3a2a1c }), lines: [
    { t: 'The fire has come along with us. My mother carried it here in a horn. It has never gone out. It has only moved house.' },
    { t: 'People come from the sea, and go back into the sea. We think that you have run out of land. We are sorry about it.' },
    { t: 'She gave you mussels. So she liked you. She does not give the bishop any, I am told.', if: (s) => s.secrets.firstmark?.found != null } ] },
  { id: 'kai', name: 'Kai', role: 'Seven. Teaches you the four clicks', building: null, look: L({ build: 'child', cloak: null }), lines: [
    { t: 'You have to click INSIDE the word. Not before it. Not after it. You are not a gecko.' },
    { t: 'My sheep has a tail that is heavier than your hat.' } ] },
];
const CLICKS = [
  ['The first: the one for a pity', 'Tongue behind the teeth, and pull it away: the sound that your aunt makes when somebody has died, or has broken a cup. "But in the middle of the word", says the old man. You say it. A dog comes. It is a start.'],
  ['The second: the one for a cork', 'Tongue to the roof of the mouth, and down with it. It goes off like a bottle. All the children do it at the same moment. It sounds as if it were raining on a tent. "That was \'lion\'", they tell you. "And that was \'also lion\'."'],
  ['The third: the one for horses', 'At the side of the tongue, as one clicks to a horse at home. You can do that one straight away. They are quite astonished. "He is talking", says Kai. "He is saying nothing. But he is talking."'],
  ['The fourth: the one like a twig', 'Hard, and further back, like a dry branch. Your tongue is tied in a knot. Everybody looks into your mouth, to help. Then it comes, all by itself, in the middle of a word, and the word means "fire". It is quite still. The old man takes a stick out of the fire, and gives it to you, burning end away. "Now you can have some", he says.'],
];
function fire(T) {
  const { G, s, w } = T, n = w.clicks || 0, c = CLICKS[n], wait = Math.floor(w.sat ?? -9) >= Math.floor(s.day);
  return [c && { label: n ? 'Learn the next click' : 'Try to say good evening', icon: 'speech', hint: wait ? 'Tomorrow. "Let the tongue lie down for a bit"' : n ? `You can do ${n} of ${CLICKS.length}` : 'There is a nut in the middle of the word', disabled: wait, run() { w.clicks = n + 1; w.sat = s.day; G.practise('khoe', 2); G.addMorale(3); const out = ['Your Khoekhoe is better', 'Morale +3']; if (n + 1 === CLICKS.length) { G.learn('tongues', 4); G.addFame(8); out.push('Linguistics: 4 notes', 'Fame +8', G.giveGift('buchu')); } T.back('elderfire', c[0], c[1], out.filter(Boolean)); } },
    { label: 'Ask about the end of the land', icon: 'spyglass', hint: 'He has been there, on foot', run() { const need = !s.discoveries.goodhope ? 'goodhope' : !s.discoveries.agulhas ? 'agulhas' : null; T.back('elderfire', 'The end of the land', need === 'goodhope' ? '"It gets thinner, and thinner", says the old man, "and then there is only wind. It is a day from here, to the south. Your people take their hats off there. Then the hats are gone."' : need ? '"That is not the end", he says. "It only makes the most noise. The end is over there, where the sun gets up, and it is quite flat. A real end does not need to shout."' : '"You have seen both", he says. "The loud one and the right one." He moves over a little. It is warmer on that side.', need ? T.tip([need]) : []); } }].filter(Boolean);
}
function stone(T) {
  const { G, w } = T;
  return [{ label: 'Put a stone on the heap, and say where you are going', icon: 'hand', hint: w.stone ? 'You have asked already. He is seeing to it' : 'Everybody who comes by does it', disabled: !!w.stone, run() { w.stone = 1; const f = G.addFortune(1); G.calm(2); G.learn('folk', 2); T.back('cairn', 'One more stone', 'You look for one that is not too large. "Round the corner", you say, "and home again." It rolls a little, and lies still. There are thousands. You think of all those who have stood here with a stone in their hand, and wanted to go somewhere. "He nodded", says Ous. You had not seen anything. "He does not do it with his head", she says.', ['You are no longer uneasy', 'Peoples and customs: 2 notes', ...(f ? ['Fortune +1'] : [])]); } },
    { label: 'Help to straighten the stones', icon: 'spade', run() { G.addMorale(3); T.back('cairn', 'Straightening', 'The baboons come down at night and look for scorpions under them. In the morning Ous puts everything back. "They are looking for something, too", she says. "One should not be hard on them."', ['Morale +3']); } }];
}
export const HOERIKWA = {
  id: 'hoerikwa', name: 'Table Bay', theme: 'shore', speech: 'khoe', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The mountain has been standing there since yesterday noon. It is flat on top, and a cloud is running down the front of it like milk that has boiled over. Under it are a white beach, a brook, and round huts like loaves of bread, with smoke coming out of them. A hundred oxen look at you, and then the people do. They have stood still. "The last ones who landed here took children", says the pilot quietly. "It was eighty years ago. They have not forgotten it. Go first, Captain, and go slowly, and leave the hat on the boat."',
    again: ['A girl by the stream lifts her arm. You lift yours. She has been practising that.', 'The cloth is on the Table. "She is expecting somebody", says the pilot. It is you.'],
    towed: 'They come down to the beach with ropes of ox hide and twenty oxen, and pull. The oxen look back over their shoulders at what they have caught. They have seen better.',
    surfside: 'A brook runs over the white sand into the sea, so clear that you only see it when you are standing in it. Behind it are penguins, in a row, like people waiting for a ferry.',
    kraal: 'Thorn bushes, laid in a ring, and inside it horns, horns, horns. Some have been bent into circles, one into a knot. In the middle stand the sheep, with tails like bolsters.',
    mathouse: 'From outside it is a basket upside down. Inside it is large, and golden, and smells of thyme and milk. Everything hangs up: skins, spoons, a tortoise-shell, a baby.',
    cairn: 'It is a heap of stones, as high as a man, by the path, where one sees the bay for the last time. There are green twigs between them, and one very old Portuguese button.',
    elderfire: 'Three logs, laid like a star, and somebody always pushes them in. The old man sits with his back to the mountain. He has seen it. He is looking at your ship.',
  },
  market: { flag: 'portugal', sells: { oxhide: 0.9, furs: 0.3, salt: 0.5 }, guests: ['gumarabic', 'raffia', 'maleguetta'], wants: ['copper', 'knives', 'tin', 'linen', 'pewter', 'beer'], greet: 'Sit down. First you say something nice about the cow.' },
  tells: ['tablemountain', 'goodhope', 'jackass', 'quagga', 'whiteshark', 'dunesea'],
  idle: ['"The wind is only cleaning up", says Taras. A hut goes by. "That one was not tied down."', '"In winter the big black ones come into the bay beyond the corner, and have their children", says Namis. "One goes there, and sits down, and is quiet."', '"There are people in the hills who have no cows", says Koro. "They say that ours are theirs. It is a long conversation."'],
  choices: { elderfire: fire, cairn: stone },
  goal: (T) => ((T.w.clicks || 0) < CLICKS.length ? { text: T.w.clicks ? 'The old man has another click for you, one a day' : 'Somebody has kept a place for you at the old man\'s fire', building: 'elderfire' } : !T.w.stone ? { text: 'By the path lies a heap of stones, and yours is missing', building: 'cairn' } : null),
};
