/**
 * The six governments that a captain can work for, the same six as in Uncharted Waters Online. Rules in ../careers.js.
 *   seat: { port, house }: where their man sits. house: the door of the town that he is found behind
 *   people: who sits there, the last one whose `from` (day since 1 April 1588) has come    rivals: who takes it badly when the captain enters this service
 *   fields, goods, letters: what they ask for: pages of a field of study, wares, and towns that letters go to
 *   by, and what they are at war about, is history; the conversations are invented. See docs/GAME_DESIGN.md, "Professions and governments".
 */
const L = (o) => ({ build: 'slim', skin: 0xecc4a0, hair: 0x6a5a4a, hairStyle: 'short', beard: 'short', coat: 0x1f1d22, trim: 0xf4efe2, hose: 0x1f1d22, dress: null, apron: null, cloak: 0x1f1d22, hat: 0x1f1d22, hatStyle: 'flat', ruff: true, ...o });
export const NATIONS = {
  england: { name: 'England', of: 'the Queen of England', seat: { port: 'london', house: 'palace' }, place: 'Whitehall', start: 10, rivals: ['spain', 'portugal'], offices: ['seadog', 'eastindia'],
    people: [{ from: -999, name: 'Sir Francis Walsingham', role: 'Principal Secretary to the Queen', look: L({ hair: 0x3a3230 }) }, { from: 735, name: 'Lord Burghley', role: 'Lord Treasurer of England', look: L({ hair: 0xe8e4dc, beard: 'full', build: 'broad' }) }, { from: 3778, name: 'Sir Robert Cecil', role: 'Principal Secretary to the Queen', look: L({ hair: 0x5a4030 }) }],
    first: 'He knows your name, your ship, and what you had for breakfast. "Her Majesty has very little money, Captain, and a great deal of sea. She is always glad to meet somebody who needs less of the one than of the other."',
    again: ['"You were seen in the Strand", he says. "It is quite all right. Everybody is."', 'He finishes a letter in cipher, blots it, and burns the blotter.', '"There is less danger in fearing too much than too little, Captain. Sit where I can see you."'],
    fields: ['globe', 'nature', 'folk'], goods: ['tar', 'hemp', 'saltpetre', 'wine', 'pepper'], letters: ['edinburgh', 'constantinople', 'livorno', 'bergen', 'hamburg'] },
  portugal: { name: 'Portugal', of: 'the crown of Portugal', seat: { port: 'lisbon', house: 'india' }, place: 'the House of India in Lisbon', start: 0, rivals: ['england', 'holland'], offices: ['missionary', 'capmajor'],
    people: [{ from: -999, name: 'The Cardinal Archduke', role: 'Albert of Austria, Viceroy of Portugal', look: L({ coat: 0x9a2430, cloak: 0x9a2430, hat: 0x9a2430, hatStyle: 'cap', hair: 0xb08a5a }) }, { from: 1948, name: 'Dom João', role: 'One of the five Governors of the Kingdom', look: L({ hair: 0x8a8078 }) }],
    first: 'Upstairs it is cool, and smells of cloves. "Portugal has the same king as Spain", you are told, "and nothing else in common. We should like that to be remembered. Half the world is on our books, Captain, and we have run out of people to send there."',
    again: ['A clerk comes in with a list of ships, and goes out with a shorter one.', '"Sit down. Not on that one. It is waiting for the King."', 'There is a monkey on the cupboard. Nobody mentions it.'],
    fields: ['folk', 'nature', 'globe'], goods: ['stockfish', 'copper', 'ginger', 'porcelain', 'coral'], letters: ['ribeira', 'elmina', 'goa', 'seville', 'salvador'] },
  spain: { name: 'Spain', of: 'the King of Spain', seat: { port: 'seville', house: 'casa' }, place: 'the House of Trade in Seville', start: 0, rivals: ['england', 'holland', 'france'], offices: ['pilotmajor', 'silverfleet'],
    people: [{ from: -999, name: 'The President of the House', role: 'Reads everything, and forwards it to the King', look: L({ beard: 'full', hair: 0x9a9088 }) }],
    first: '"His Majesty reads every report himself", says the President, "and corrects the spelling. If you wish to serve him, be brief, be accurate, and leave a wide margin." He looks at your hat. "And be Irish."',
    again: ['A paper has come back from the King. In the margin he has written: "Are there really insects of this size?"', '"You are late", says the President. "So is the fleet. Only one of you matters."', 'Behind the third lock somebody is sneezing on the map of the world.'],
    fields: ['globe', 'relics', 'nature'], goods: ['tar', 'hemp', 'timber', 'rye', 'copper'], letters: ['lisbon', 'havana', 'domingo', 'livorno', 'veracruz'] },
  holland: { name: 'The Netherlands', of: 'the States of the Netherlands', seat: { port: 'amsterdam', house: 'kaart' }, place: 'the back room of the Open Compass in Amsterdam', start: 0, rivals: ['spain', 'portugal'], offices: ['northpilot', 'voc'],
    people: [{ from: -999, name: 'Johan van Oldenbarnevelt', role: 'Advocate of the States of Holland', look: L({ beard: 'full', hair: 0xb8b0a4, build: 'broad' }) }],
    first: '"We have no king", says the Advocate. "We had one, and gave him notice in writing. What we have now is meetings." He moves a chair for you with his foot. "A country that lies under the sea has to be on good terms with sailors."',
    again: ['"Seven provinces, seven opinions", he says. "On a good day."', 'He has brought his own candle, and puts it out when you sit by the window.', 'The minutes of the last meeting hold the door open.'],
    fields: ['globe', 'relics', 'nature'], goods: ['rye', 'timber', 'salt', 'tin', 'nutmeg'], letters: ['edinburgh', 'danzig', 'copenhagen', 'hamburg', 'stockholm'] },
  france: { name: 'France', of: 'the King of France', seat: { port: 'paris', house: 'greve' }, place: 'the unfinished town hall in Paris', start: 0, rivals: ['spain'], offices: ['furtrader', 'newfrance'],
    people: [{ from: -999, name: 'The Secretary of the Navy', role: 'Has survived three kings and a town council', look: L({ beard: 'moustache', coat: 0x2f3f6a, cloak: 0x2f3f6a, hair: 0x4a3626 }) }],
    first: 'His office has three walls and a very fine view. "You wish to serve the King", he says. "Good. We have between one and three of them at present. The sea, however, is the same for all, and somebody ought to be on it in our name."',
    again: ['It is raining on the fourth side of the room. He has moved the desk.', '"France has everything, Captain", he says. "This is why it so rarely gets up."', 'He eats a pear while he listens, and does both properly.'],
    fields: ['folk', 'nature', 'relics'], goods: ['tin', 'pewter', 'furs', 'cotton', 'silk'], letters: ['edinburgh', 'constantinople', 'livorno', 'copenhagen', 'stjohns'] },
  venice: { name: 'Venice', of: 'the Most Serene Republic of Venice', seat: { port: 'venice', house: 'bocca' }, place: 'the Doge\'s Palace in Venice', start: 0, rivals: [], offices: ['dragoman', 'seacaptain'],
    people: [{ from: -999, name: 'Doge Pasquale Cicogna', role: 'Doge of Venice', look: L({ coat: 0xc9a24a, cloak: 0xc9a24a, hat: 0xc9a24a, hatStyle: 'cap', hair: 0xf0ece4, beard: 'full', ruff: false }) }, { from: 2581, name: 'Doge Marino Grimani', role: 'Doge of Venice', look: L({ coat: 0xc9a24a, cloak: 0xc9a24a, hat: 0xc9a24a, hatStyle: 'cap', hair: 0xd8d0c4, beard: 'full', ruff: false }) }],
    first: 'He is very old, and dressed in gold, and may not open his own letters without witnesses. There are six witnesses. "Venice has no friends, Captain", he says kindly, "and has had them for a thousand years. We should like to hear what you have seen. All of us. One at a time."',
    again: ['One of the six witnesses nods to you. It is written down.', '"The sea and I are married", says the Doge. "There is a ceremony, with a ring. She has never once written."', 'Somebody has put a letter about you into the Lion\'s Mouth. "It was quite flattering", says the Doge.'],
    fields: ['relics', 'folk', 'globe'], goods: ['timber', 'tin', 'pepper', 'silk', 'amber'], letters: ['ragusa', 'alexandria', 'constantinople', 'livorno', 'trebizond'] },
};
export const NATION_IDS = Object.keys(NATIONS);
/** What the captain is to them, from the lowest: [trust, word]. */
export const STANDING = [[-99, 'Watched'], [0, 'A stranger'], [10, 'Known by name'], [25, 'Welcome'], [45, 'Relied upon'], [70, 'One of their own']];
/** Said when a sealed letter is handed over, by the country that it comes from. */
export const LETTERS = {
  england: 'It is taken from you by somebody who was already holding out a hand.', portugal: 'It is read at once, by the window, and then a second time, sitting down.', spain: 'The seal is as big as a biscuit. The answer will take a year, and will be "Not yet".',
  holland: 'It turns out to be an invoice. Everybody is relieved.', france: 'It begins with eleven lines of compliments. The twelfth is torn off and put in a sleeve.', venice: 'It is held over a candle, and between the lines there are other lines.',
};
/** A business friend of these patrons (data/patrons.js) in their government: patron -> nation. */
export const PATRON_OF = { cumberland: 'england', diane: 'france', catarina: 'portugal', sanderson: 'england', pauw: 'holland', ragazzoni: 'venice' };
