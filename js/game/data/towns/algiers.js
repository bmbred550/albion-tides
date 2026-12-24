/**
 * Algiers in 1588: a white town on a hill, a mole, and a hundred galleys that live on other people's ships. The streets are in js/city/algiers.js.
 * The mole, the captives in the bagnos, the friars who came to buy them free, the renegade captains and the English treaty with the Sultan are real.
 * Cervantes was a captive here from 1575 to 1580. The people are invented. In this game nobody can be bought or sold: a captain can only pay to set
 * people free. See docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  mole: { name: 'The Mole', prompt: 'Speak to the captain of the mole', icon: 'harbour', who: 'ramdan' },
  suq: { name: 'The Little Market', prompt: 'Enter the market', icon: 'merchants', who: 'dahbia' },
  funduq: { name: 'The Fig Tree', prompt: 'Enter the Fig Tree', icon: 'tavern', who: 'zohra' },
  bagno: { name: 'The House of Captives', prompt: 'Speak to the friar', icon: 'church', who: 'jorge' },
  rais: { name: 'The Cornishman\'s House', prompt: 'Knock at the corsair\'s door', icon: 'ship', who: 'penrose' },
  jenina: { name: 'The Pasha\'s House', prompt: 'Enter the Pasha\'s house', icon: 'letter', who: 'secretary' },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xc58a62, hair: 0x1a1210, hairStyle: 'short', beard: 'full', coat: 0xf0e6cc, trim: 0xa3202c, hose: 0xe9dcc0, dress: null, apron: null, cloak: null, hat: 0xf7f1e2, hatStyle: 'turban', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
export const PEOPLE = [
  { id: 'ramdan', name: 'Ramdan', role: 'Captain of the mole', building: 'mole', look: L({ dress: 0x2f5a6b, coat: 0x2f5a6b, build: 'broad' }), lines: [
    { t: 'The Spaniards had a fort on this rock, forty steps from our door. We took it, and made the mole from the pieces. Very good stone. Very well cut.' },
    { t: 'The Emperor came in the year 41 with five hundred ships. Then came the wind. We call it the best of our captains.' },
    { t: 'You have a paper? Good. Without a paper you are a guest of another kind.' } ] },
  { id: 'dahbia', name: 'Dahbia', role: 'Sells everything that floats in', building: 'suq', look: L({ dress: 0xc24a34, coat: 0xc24a34, beard: 'none', hairStyle: 'long', hatStyle: 'hood', hat: 0xe0a63a }), lines: [
    { t: 'Eleven clocks, all from different ships, and none of them agree. It is like the council.' },
    { t: 'Do not ask me where it comes from. Ask me what it costs. That is also a sad story.' },
    { t: 'In spring we eat what we grow. In summer we eat what you grow.' } ] },
  { id: 'zohra', name: 'Zohra', role: 'Keeper of the Fig Tree', building: 'funduq', look: L({ dress: 0x3f7a5a, coat: 0x3f7a5a, beard: 'none', hairStyle: 'bun', hatStyle: 'hood', hat: 0xf7f1e2, build: 'broad' }), lines: [
    { t: 'My mother was from Granada. She could describe every tile of her kitchen. I have never seen it, and I could find the salt.' },
    { t: 'Everybody here comes from somewhere else. That is what makes it a town, and not a family.' },
    { t: 'Eat with the right hand. The left hand also has work, but we do not talk about it at dinner.' } ] },
  { id: 'jorge', name: 'Brother Jorge', role: 'Friar, who buys people free', building: 'bagno', look: L({ skin: 0xe6bc94, dress: 0xf4efe2, coat: 0xf4efe2, trim: 0x2f5a86, hatStyle: 'none', hairStyle: 'short', beard: 'short', hair: 0x8a8078 }), lines: [
    { t: 'There are twenty-five thousand of them in this town, Captain. I have a purse. I say good morning to the arithmetic every day.' },
    { t: 'We had one here, a soldier with a bad left hand, who escaped four times. Four times! He came back each time, not from choice. He told very good stories.' },
    { t: 'There are Moors chained to oars in Cadiz and Livorno. I tell my brothers so in every letter. They write back about the weather.' },
    { t: 'She writes from Bristol! She says that it rains. She says that it is the most beautiful rain she ever saw.', if: (s) => !!s.town?.algiers?.freed } ] },
  { id: 'penrose', name: 'Hasan Rais, once Hugh Penrose', role: 'Corsair captain, from Mousehole', building: 'rais', look: L({ skin: 0xd9a87c, hair: 0xa05a2c, coat: 0x7a2430, dress: 0x7a2430, trim: 0xd9a83c, build: 'broad' }), lines: [
    { t: 'You are from home! Say "Mousehole". No, properly. Oh, that is bad. That is lovely. Say it again.' },
    { t: 'I was pressed, wrecked, sold and freed, in that order, and then I was asked what I could do. In Cornwall nobody had asked.' },
    { t: 'I have a house with a fountain, two ships, and figs. My brother has the farm, and it is on a slope.' },
    { t: 'Do they still think that I am dead? Good. My mother would only worry.' } ] },
  { id: 'secretary', name: 'Sidi Kamal', role: 'Secretary to the Pasha', building: 'jenina', look: L({ dress: 0x3a4a7a, coat: 0x3a4a7a, hair: 0x8a8078 }), lines: [
    { t: 'The Pasha comes from Constantinople for three years. In the first he learns the names. In the third he packs. I am always here.' },
    { t: 'The Sultan has written that we must not take English ships. We put the letter on our head, and kissed it. Then we asked the captains whether they could read.' },
    { t: 'A pass costs money. No pass costs more. I like to be clear.' } ] },
  { id: 'yunes', name: 'Yunes', role: 'Eight years old, watches for sails', building: null, look: L({ build: 'child', coat: 0xe0a63a, beard: 'none', hatStyle: 'none' }), lines: [
    { t: 'I saw your sail before anybody! I get a fig for every sail. Yours was two figs, because it was ugly.' },
    { t: 'Do you have snow in your country? Zohra says that it is salt that melts. I would eat it.' },
    { t: 'The hill is all steps. If you drop an orange at the top, you get it back at the harbour. Mostly.' } ] },
];
