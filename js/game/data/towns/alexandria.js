/**
 * Alexandria in 1588: a small town with a very large past. The streets are in js/city/alexandria.js.
 * The two needles (one standing, one fallen), the great pillar, the cisterns, the spice ships, the pigeons that carry letters and the trade in mummies
 * for medicine are real. The people are invented. See docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  gumruk: { name: 'The Sea Gate', prompt: 'Speak to the customs officer', icon: 'harbour', who: 'mahmud' },
  fondaco: { name: 'The Spice Fondaco', prompt: 'Enter the Spice Fondaco', icon: 'merchants', who: 'caterina' },
  nakhla: { name: 'The Date Palm', prompt: 'Sit down at the Date Palm', icon: 'tavern', who: 'umm' },
  hafr: { name: 'The Digger\'s Yard', prompt: 'Look into the digger\'s yard', icon: 'spyglass', who: 'girgis' },
  ghattas: { name: 'The Divers', prompt: 'Speak to the divers', icon: 'fish', who: 'salma' },
  nil: { name: 'The Nile Boat', prompt: 'Speak to the Nile pilot', icon: 'ship', who: 'abdu' },
  amud: { name: 'The Great Pillar', prompt: 'Read the great pillar', icon: 'book', who: null },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xb07b52, hair: 0x1a1210, hairStyle: 'short', beard: 'full', coat: 0xe9dcc0, trim: 0x2f6f8f, hose: 0xe9dcc0, dress: 0xe9dcc0, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
export const PEOPLE = [
  { id: 'mahmud', name: 'Mahmud Effendi', role: 'Officer of the Sea Gate', building: 'gumruk', look: L({ dress: 0x2f5a6b, coat: 0x2f5a6b, build: 'broad' }), lines: [
    { t: 'Swords, powder, wine. You have all three, and I have seen none of them. That will be four crowns.' },
    { t: 'The west harbour is better. It is only for Muslims. You get the one with the rocks, and the history.' },
    { t: 'When a ship is in sight, I write how many sails, and a pigeon takes it to Cairo. The pigeon is there before dinner. I have never been.' },
    { t: 'You went down and touched it? The lighthouse? We tie boats to it.', if: found('alexlight') } ] },
  { id: 'caterina', name: 'Caterina Emo', role: 'Keeps the books of the Venetians', building: 'fondaco', look: L({ skin: 0xe6bc94, dress: 0x7a2430, coat: 0x7a2430, beard: 'none', hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4eee0, ruff: true }), lines: [
    { t: 'Pepper has walked across a desert, been taxed by nine governors, and been sneezed on by camels. And you say that it is dear.' },
    { t: 'They shut our gate from the outside every night. For our safety, they say. We say thank you. It is that kind of town.' },
    { t: 'My husband came for three months. That was eleven years ago. He counts cloves.' } ] },
  { id: 'umm', name: 'Umm Bakr', role: 'Keeper of the Date Palm', building: 'nakhla', look: L({ dress: 0x6b4a7a, coat: 0x6b4a7a, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0x2a3a5a, build: 'broad' }), lines: [
    { t: 'Sit in the shade. No, that is my shade. That one is yours.' },
    { t: 'There were four thousand palaces here, and four thousand baths. Now there is me. Eat something.' },
    { t: 'Dates, bread, lentils, and a story. The story is about the lentils.' } ] },
  { id: 'girgis', name: 'Girgis', role: 'Digs holes, for a living', building: 'hafr', look: L({ dress: 0x8a7a5a, coat: 0x8a7a5a, hair: 0x8a8078, hat: 0x2a3a5a }), lines: [
    { t: 'You dig for a well, you find a king. You dig for a king, you find a well. I dig for onions, and take what comes.' },
    { t: 'An English gentleman bought six hundred pounds of mummy. To eat! As medicine! I said: he died, sir. It did not work for him.' },
    { t: 'Every Frank asks me for the tomb of Alexander. I have shown it to them in five places. They were all very moved.' },
    { t: 'You read the pillar? And it is not Pompey? Do not tell the visitors. I have a song about Pompey.', if: (s) => !!s.town?.alexandria?.pillar } ] },
  { id: 'salma', name: 'Salma', role: 'Diver', building: 'ghattas', look: L({ dress: null, coat: 0x2f6f8f, hose: 0xc9b48c, beard: 'none', hairStyle: 'short', hatStyle: 'hood', hat: 0xc24a34, skin: 0x8d5a3b }), lines: [
    { t: 'There are people down there. Big ones, of stone. One of them has a hand open. I always put a shell in it.' },
    { t: 'You breathe out before you go down, not in. Nobody believes me. Then they come up very fast.' },
    { t: 'My father could stay under for three psalms. He was not religious. It was how we counted.' } ] },
  { id: 'abdu', name: 'Rais Abdu', role: 'Pilot on the Nile', building: 'nil', look: L({ skin: 0x6d432b, dress: 0xf4ecd8, coat: 0xf4ecd8, beard: 'short', hair: 0x8a8078 }), lines: [
    { t: 'The river comes up every summer without any rain. Everybody has a reason. The river has not told anybody.' },
    { t: 'The sand at the mouth moves. I ask it every morning, and every morning it lies in a new place.' },
    { t: 'The crocodile lies on the bank with his mouth open, and a small bird picks his teeth. I have never met a man whom I trust so much.' },
    { t: 'So, you have seen them. Everybody is quiet on the way back. That is how I know that they paid attention.', if: found('pyramids') } ] },
  { id: 'nour', name: 'Nour', role: 'Ten years old, keeper of the letter pigeons', building: null, look: L({ build: 'child', dress: 0x3f7a5a, coat: 0x3f7a5a, beard: 'none', hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'This one has been to Cairo two hundred times. He has seen nothing. He only looks for his wife.' },
    { t: 'If it is a very important letter, we send two pigeons. If it is a very, very important letter, we send my uncle.' },
    { t: 'The big stone one lying down over there is a needle. Nobody could find the thread.' } ] },
];

/** The pillar has "Pompey" in every travel book of the time. The Greek on its foot says something else. */
export const PILLAR = {
  look: 'It is one piece of red stone, as high as a ship\'s mast and as thick as a house, and there is nothing on top of it except a stork. Every traveller writes that it is the grave of Pompey. Low on the west side, where the sand has rubbed it, there are four lines of Greek.',
  win: 'You wait until the sun stands so low that every scratch has a shadow. A letter comes, and then a word. It does not say Pompey. It says that Publius, governor of Egypt, set it up for the most holy emperor, the guardian god of Alexandria: Diocletian. For a thousand years everybody has admired the wrong man.',
  lose: 'You read a P. You are sure about the P. You read it again, and it is a crack with a lizard in it. The stork looks down at you.',
};
