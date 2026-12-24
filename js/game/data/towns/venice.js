/**
 * Venice in 1588: who lives there and what is behind each door. The streets are in js/city/venice.js.
 * The Piazza, the palace, the Library, the Lion's Mouth, the Health Office, the glass of Murano and the bridge that was begun this very summer are real.
 * The people are invented; what is real and what is not is listed in docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  sanita: { name: 'The Health Office', prompt: 'Speak to the Health Office', icon: 'harbour', who: 'zorzi' },
  rialto: { name: 'The Rialto', prompt: 'Enter the Rialto market', icon: 'merchants', who: 'marin' },
  marciana: { name: 'The Library of St Mark', prompt: 'Enter the Library', icon: 'book', who: 'elena' },
  granchi: { name: 'The Three Crabs', prompt: 'Enter the Three Crabs', icon: 'tavern', who: 'betta' },
  vetri: { name: 'The Blue Glass', prompt: 'Enter the glass shop', icon: 'spyglass', who: 'nane' },
  basilica: { name: 'St Mark\'s', prompt: 'Enter St Mark\'s', icon: 'church', who: 'piero' },
  bocca: { name: 'The Lion\'s Mouth', prompt: 'Look into the Lion\'s Mouth', icon: 'letter', who: null },
  arsenal: { name: 'The Arsenal', prompt: 'Speak at the Arsenal gate', icon: 'shipyard', who: 'tonio' },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xe6bc94, hair: 0x3a2618, hairStyle: 'short', beard: 'none', coat: 0x26242a, trim: 0xd9c08a, hose: 0x26242a, dress: null, apron: null, cloak: null, hat: 0x1f1d22, hatStyle: 'flat', ruff: false, ...o });
const found = (id) => (s) => !!s.discoveries[id];
export const PEOPLE = [
  { id: 'zorzi', name: 'Zorzi Balbi', role: 'Clerk of the Health Office', building: 'sanita', look: L({ beard: 'short', hair: 0x8a8078, ruff: true }), lines: [
    { t: 'Forty days on an island, Captain, if anybody on your ship has so much as coughed. That is why it is called forty. In our language.' },
    { t: 'In the year 76 one in four of us died. So I count sailors, and I smell letters, and nobody asks me to dinner.' },
    { t: 'Your ship is healthy. You look surprised. I was surprised also.' },
    { t: 'From Alexandria? Stand there. No, further. Now tell me all about it.', if: found('alexlight') } ] },
  { id: 'marin', name: 'Marin Tron', role: 'Merchant at the Rialto', building: 'rialto', look: L({ build: 'broad', beard: 'full', coat: 0x7a2430, dress: 0x7a2430, ruff: true }), lines: [
    { t: 'Everything here has a price, and everybody at the Rialto knows it, and nobody will tell you. Welcome.' },
    { t: 'The Portuguese carry pepper round the bottom of Africa. My grandfather said that it would never last. We are still waiting.' },
    { t: 'They have pulled down the old bridge to build one of stone. One arch, he says, the architect. His name is da Ponte. What else could he do?' },
    { t: 'You sailed past Scylla, and you complain about my prices?', if: found('scylla') } ] },
  { id: 'elena', name: 'Elena Grimani', role: 'Copyist at the Library', building: 'marciana', look: L({ dress: 0x2f4f5a, coat: 0x2f4f5a, hair: 0x7a4a26, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf4eee0, ruff: true }), lines: [
    { t: 'A cardinal left us nine hundred Greek books. For eighty years the Republic kept them in boxes, and was grateful.' },
    { t: 'Seven Wonders, Captain. Every author has the same list, and no two have the same seven.' },
    { t: 'Everybody asks where Atlantis was. Nobody asks where Leptis was, and Leptis has a door.' },
    { t: 'You have put your hand on it? The actual stone? Which hand? May I see it?', if: found('mausoleum') } ] },
  { id: 'betta', name: 'Betta Zen', role: 'Keeper of the Three Crabs', building: 'granchi', look: L({ dress: 0x8a4a2a, coat: 0x8a4a2a, apron: 0xf4efe2, build: 'broad', hairStyle: 'bun', hatStyle: 'hood', hat: 0xe9dcc0 }), lines: [
    { t: 'There are three crabs. One is on the sign, one is in the pot, and one is my husband.' },
    { t: 'You take the small ones when they change their shells, in spring, when they have nothing on. Everybody is easier to catch then.' },
    { t: 'If your floor is dry, you are not in Venice. If my floor is dry, I have not opened yet.' } ] },
  { id: 'nane', name: 'Nane Barovier', role: 'Glass-maker of Murano', building: 'vetri', look: L({ beard: 'moustache', coat: 0x2f5f7a, apron: 0x6b5038, hatStyle: 'none', build: 'broad' }), lines: [
    { t: 'If I leave Venice without permission, they bring me back. If I go far, they send someone who does not bring me back. It is a kind of compliment.' },
    { t: 'My ancestor found out how to make glass as clear as water. Before him people drank out of green, and hoped.' },
    { t: 'Two glasses, one behind the other? Everybody tries it. Everything is upside down, and then the glass falls out.' } ] },
  { id: 'piero', name: 'Father Piero', role: 'Sacristan of St Mark\'s', building: 'basilica', look: L({ dress: 0x2a2730, coat: 0x2a2730, hatStyle: 'none', hair: 0xcfc8bc, hairStyle: 'short' }), lines: [
    { t: 'St Mark came from Alexandria under a load of pork, so that the customs men would not look. It is all in the mosaic. Even the pork.' },
    { t: 'The four horses are from Constantinople. We borrowed them in 1204.' },
    { t: 'The floor goes up and down like the sea. The saints do not mind. It is the bishops who fall over.' } ] },
  { id: 'tonio', name: 'Tonio Bressan', role: 'Foreman of the Arsenal', building: 'arsenal', look: L({ build: 'broad', beard: 'full', hair: 0x1f1812, coat: 0x6a5a3a, hose: 0x7a2430, apron: 0x7a5a3a }), lines: [
    { t: 'When the King of France came to dinner, we built him a galley between the soup and the fruit. He did not finish the fruit.' },
    { t: 'Two thousand men, one gate, one bell. If you hear the bell and you are not through the gate, your wife hears about it.' },
    { t: 'You English build round ships, and wait for wind. We build long ships, and hire it.' } ] },
  { id: 'bepi', name: 'Bepi', role: 'Eleven years old, has the use of a gondola', building: null, look: L({ build: 'child', coat: 0xc24a34, hose: 0xe9dcc0, hatStyle: 'brim', hat: 0xd8bf83 }), lines: [
    { t: 'I can take you anywhere, sir, as long as it is on this side.' },
    { t: 'All the gondolas have to be black. It is the law. My uncle painted his very, very dark red.' },
    { t: 'On Ascension Day the Doge marries the sea. Every year! And it is always the same sea.' },
    { t: 'He threw it in? A real gold ring? And you saw where?', if: found('sposalizio') } ] },
  { id: 'veronica', name: 'Donna Laura', role: 'Reads poems, for people who can listen', building: null, look: L({ dress: 0xb58a2c, coat: 0xb58a2c, hair: 0xc98a3a, hairStyle: 'bun', hatStyle: 'none', cloak: 0x5a2430, ruff: true }), lines: [
    { t: 'I have been called learned by eleven gentlemen. Nine of them were surprised, and I threw nothing at them.' },
    { t: 'We bleach our hair on the roof, in a hat with no top. Then we talk about philosophy. It is very hot up there.' },
    { t: 'You have come from the end of the world, and you look at our pigeons. I like you.' } ] },
];
