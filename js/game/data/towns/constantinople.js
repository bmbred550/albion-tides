/**
 * Constantinople in 1588: Galata, on the north side of the Golden Horn, where the merchants from the west live, and the great city across the water.
 * The streets are in js/city/constantinople.js. The English embassy, the coffee, the covered market, the bath, the arsenal, the star-house that was pulled
 * down in 1580 and the mosque of Kilic Ali are real. The people are invented, except those whom they talk about. See docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  iskele: { name: 'The Galata Landing', prompt: 'Speak to the harbour officer', icon: 'harbour', who: 'yusuf' },
  bedesten: { name: 'The Covered Market', prompt: 'Enter the covered market', icon: 'merchants', who: 'esther' },
  kahve: { name: 'The Plane Tree', prompt: 'Sit down at the Plane Tree', icon: 'tavern', who: 'dede' },
  elci: { name: 'The English House', prompt: 'Enter the English House', icon: 'letter', who: 'barton' },
  hamam: { name: 'The Bath', prompt: 'Enter the bath', icon: 'barrel', who: 'nesrin' },
  rasat: { name: 'The Star-Shed', prompt: 'Knock at the star-shed', icon: 'moonstar', who: 'cemile' },
  kayik: { name: 'The Boat Across', prompt: 'Speak to the boatman', icon: 'ship', who: 'niko' },
  tersane: { name: 'The Galley Yard', prompt: 'Speak at the galley yard', icon: 'shipyard', who: 'piyale' },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xd9a87c, hair: 0x1f1610, hairStyle: 'short', beard: 'full', coat: 0x2f5a6b, trim: 0xd9c08a, hose: 0xe9dcc0, dress: null, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
export const PEOPLE = [
  { id: 'yusuf', name: 'Yusuf Aga', role: 'Officer of the landing', building: 'iskele', look: L({ dress: 0x7a2430, coat: 0x7a2430, build: 'broad' }), lines: [
    { t: 'English? From the island with the lady king? Good. You are at war with Spain, and Spain is at war with us. Sit down.' },
    { t: 'Behind me are seven hills, a thousand fountains and half a million people. Please do not lose your hat.' },
    { t: 'No, you may not go up to the Black Sea. Nobody may. It is where we keep our dinner.' },
    { t: 'You counted the storks? I also count them. My wife thinks that I am at work.', if: found('storkroad') } ] },
  { id: 'esther', name: 'Esther Mendes', role: 'Silk merchant', building: 'bedesten', look: L({ dress: 0x3a4a7a, coat: 0x3a4a7a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xe9dcc0, skin: 0xe6bc94 }), lines: [
    { t: 'My grandmother was from Lisbon, and we still have the key of the house. The Sultan said: how foolish of Spain, to make itself poor, and us rich.' },
    { t: 'We speak seven languages in this market, and lie in none of them. We leave that to the scales.' },
    { t: 'Feel it. No, with the back of the hand. The front of the hand has been to sea.' } ] },
  { id: 'dede', name: 'Hasan Dede', role: 'Keeper of the Plane Tree', building: 'kahve', look: L({ dress: 0x6b7a4a, coat: 0x6b7a4a, hair: 0xd8d2c6 }), lines: [
    { t: 'Black, hot, bitter, and forbidden about every ten years. That is what I call a drink.' },
    { t: 'The learned men argued whether coffee is allowed. They argued all night. They could not stop. That was the coffee.' },
    { t: 'We have a shadow theatre on Fridays. The Sultan is in it. He is very short. Nobody has told him.' } ] },
  { id: 'barton', name: 'Edward Barton', role: 'Left in charge of the English House', building: 'elci', look: L({ skin: 0xf0c8a4, hair: 0x7a4a26, beard: 'short', coat: 0x26242a, trim: 0xf4f0e6, hose: 0x26242a, ruff: true, hatStyle: 'tall', hat: 0x1f1d22 }), lines: [
    { t: 'Master Harborne has gone home by land, after ten years. He left me the house, the horse, and all of the French.' },
    { t: 'The French ambassador and I both claim to stand next to the Grand Vizier. We have both been elbowed a good deal.' },
    { t: 'I have been writing to London for more money for so long that I now do it in verse.' },
    { t: 'You came out of the ground beside the Great Church, wet to the knees? I shall need a new kind of letter.', if: found('sunken') } ] },
  { id: 'nesrin', name: 'Nesrin Hanim', role: 'Mistress of the bath', building: 'hamam', look: L({ dress: 0x9a6a4a, coat: 0x9a6a4a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xf7f1e2, build: 'broad' }), lines: [
    { t: 'You are not brown, Captain. We shall see what you are.' },
    { t: 'An Englishman told me that it is dangerous to wash in winter. I asked him to stand further off, and tell me again.' },
    { t: 'The women have the mornings, the men have the evenings, and the cat has the warm stone.' } ] },
  { id: 'cemile', name: 'Cemile Hatun', role: 'Daughter of an observer of stars', building: 'rasat', look: L({ dress: 0x2a3a5a, coat: 0x2a3a5a, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0xdfe6ea }), lines: [
    { t: 'My father worked for Taqi al-Din, in the best house of stars in the world. It stood for three years. Then the Sultan sent the marines to pull it down.' },
    { t: 'There was a comet in the year 77. The master said that it meant good luck. There followed a plague, a war, and several deaths. He should have said "a comet".' },
    { t: 'I kept one arc, two screws and the notes. I tell people that I repair clocks. I do repair clocks.' },
    { t: 'You have a clock that shows the tide? In a priory? Under a hill? Sit down. Do not leave anything out.', if: found('seaclock') } ] },
  { id: 'niko', name: 'Niko', role: 'Rows people across', building: 'kayik', look: L({ beard: 'moustache', coat: 0xe9dcc0, hose: 0x2f5a7a, hatStyle: 'flat', hat: 0xa3202c, skin: 0xc58a62, build: 'broad' }), lines: [
    { t: 'Across, Captain? One coin for me, one for the boat, and one for the current. The current is my brother.' },
    { t: 'My grandmother draws fish from a hole in the kitchen floor. In the city! There is no river. She says, do not ask, eat.' },
    { t: 'The water runs out on top, and runs in underneath. Put down a basket on a rope and it will pull you north. True! My uncle was never seen again.' },
    { t: 'So that is where the fish come from. I will never eat at her house again. Well. Sundays.', if: found('sunken') } ] },
  { id: 'piyale', name: 'Master Piyale', role: 'Shipwright', building: 'tersane', look: L({ coat: 0x8a6a3c, apron: 0x7a5a3a, build: 'broad', hair: 0x8a8078 }), lines: [
    { t: 'After Lepanto we built a new fleet in one winter. The Vizier said: with silver anchors and silk ropes, if you like. I asked for nails.' },
    { t: 'You cut off our beard. We cut off your arm. A beard grows. I like that saying, but it was my beard.' },
    { t: 'She is fat, your ship, but she has a good behind. I speak as a builder.' } ] },
  { id: 'ayla', name: 'Ayla', role: 'Nine years old, looks after eleven cats', building: null, look: L({ build: 'child', dress: 0xc24a34, coat: 0xc24a34, beard: 'none', hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'This one is Pasha. This one is Pasha also. This one is a Vizier, because he falls off things.' },
    { t: 'You must not chase a cat. The Prophet cut off his own sleeve, so that he would not wake one.' },
    { t: 'There is a palace under the ground, and it has a lady in it who is upside down. My brother says no. My brother is six.' } ] },
];
