/**
 * Copenhagen in 1588. King Frederick II died in April; his son Christian is eleven, and four lords of the council rule until he is grown.
 * The castle with the Blue Tower, the forge at Bremerholm, the Old Market, the toll and the boy's love of ships are real. The rest of the people are invented.
 */
export const HOUSES = {
  quay: { name: 'The Customs House', prompt: 'Speak to the customs man', icon: 'harbour', who: 'oluf', sign: ['Customs', '#1f4f6b', 'harbour'] },
  hall: { name: 'The Old Market', prompt: 'Enter the Town Hall', icon: 'merchants', who: 'karen', sign: ['Town Hall', '#8a3b26', 'merchants'] },
  inn: { name: 'The Blue Anchor', prompt: 'Enter the Blue Anchor', icon: 'tavern', who: 'mette', sign: ['Blue Anchor', '#2f4f7a', 'tavern'] },
  church: { name: 'Our Lady', prompt: 'Enter Our Lady', icon: 'church', who: 'hans', sign: ['Our Lady', '#5b5344', 'church'] },
  yard: { name: 'The Forge at Bremerholm', prompt: 'Enter the King\'s yard', icon: 'shipyard', who: 'bagge', sign: ['Bremerholm', '#4a5a36', 'shipyard'] },
  castle: { name: 'Copenhagen Castle', prompt: 'Ask for the King', icon: 'crown', who: 'kaas', sign: ['The Castle', '#8a1f2d', 'palace'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0xc09a5c, hairStyle: 'short', beard: 'none', coat: 0x2b2a2e, trim: 0xf4f0e6, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'tall', ruff: true, ...o });
const far = (id) => (s) => !!(s.discoveries[id] || s.secrets?.[id]?.found);
export const TOWNSFOLK = [
  { id: 'oluf', name: 'Oluf Skriver', role: 'Customs man', building: 'quay', look: L({ beard: 'full', build: 'broad', coat: 0x7a2f2a, hatStyle: 'flat' }), lines: [
    { t: 'You pay at Elsinore, because the ship goes through the Sound. You pay here, because the ship has stopped. If you were to sink, I should have to look it up.' },
    { t: 'You tell us yourself what your cargo is worth. But the King may buy it at that price. You would be surprised how honest it makes people.' },
    { t: 'The old King drank himself to death, God keep him. The bishop said so, in the sermon, at the funeral, in front of the widow. Everybody nodded.' } ] },
  { id: 'karen', name: 'Karen Rasmusdatter', role: 'Sells corn, buys everything', building: 'hall', look: L({ dress: 0x3f5a46, coat: 0x3f5a46, apron: 0xf4efe2, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea, ruff: false, build: 'broad' }), lines: [
    { t: 'Rye, butter, oxen. We feed the whole Hanse, and they say that we are peasants. They say it with their mouths full.' },
    { t: 'The herring used to be so thick in the Sound that a halberd stood upright in them. My grandmother swore to it. She did not say who had put the halberd in.' } ] },
  { id: 'mette', name: 'Mette with the Keys', role: 'Keeper of the Blue Anchor', building: 'inn', look: L({ dress: 0x2f4f7a, coat: 0x2f4f7a, apron: 0xf4efe2, hair: 0xe0c078, hairStyle: 'bun', hatStyle: 'hood', hat: 0xf4efe2, ruff: false }), lines: [
    { t: 'Snaps first, then the fish, then snaps for the fish. It has to swim.' },
    { t: 'The gentleman with the metal nose was here. He was very correct. He asked if he might put out all the lamps in the street.' },
    { t: 'You have been in his house? And did he keep the elk on the stairs? It drank, that elk. We all heard about it.', if: far('uraniborg') } ] },
  { id: 'hans', name: 'Master Hans', role: 'Teaches at the university', building: 'church', look: L({ hair: 0xd8d2c6, beard: 'full', coat: 0x26242a, cloak: 0x26242a }), lines: [
    { t: 'The university is next door. We have four professors of divinity and none of them agree, so it is going very well.' },
    { t: 'There is a Danish book by a man called Saxo, and in it there is a prince of Jutland called Amleth, who pretends to be mad. It has a great deal of poison in it. Somebody ought to do something with it.' } ] },
  { id: 'bagge', name: 'Jens Bagge', role: 'Master of the forge', building: 'yard', look: L({ build: 'broad', beard: 'full', hair: 0x5b3a22, coat: 0x4a3a30, hose: 0x3a3a44, apron: 0x5a3f28, hatStyle: 'none', ruff: false }), lines: [
    { t: 'Fourteen men on one hammer. If they are together, it is an anchor. If they are not, it is a funeral.' },
    { t: 'His Majesty comes on Thursdays. He is eleven. Last week he told me that my keel was two inches out. I measured it when he had gone. I do not wish to talk about it.' } ] },
  { id: 'kaas', name: 'Niels Kaas', role: 'Chancellor, for a King of eleven', building: 'castle', look: L({ hair: 0xcfc4b0, beard: 'full', coat: 0x26242a, cloak: 0x3a2a30, trim: 0x7a6350 }), lines: [
    { t: 'Four of us are ruling Denmark until the King is of age. It is like carrying a very full basin across a very long room.' },
    { t: 'He has asked me for a ship of his own, a better map of the North, and to be let off Latin. I can grant one of the three.' } ] },
  { id: 'kirsten', name: 'Kirsten', role: 'Sells shrimps', building: null, look: L({ dress: 0x8a3b2c, coat: 0x8a3b2c, apron: 0xf4efe2, hair: 0xe0c078, hairStyle: 'long', hatStyle: 'coif', hat: 0xf8f4ea, ruff: false }), lines: [
    { t: 'Shrimps! They were in the sea this morning, and they are still talking about it!' },
    { t: 'My mother says that if you throw a coin into the Sound you will come back. The King says that if you do not throw a coin into the Sound you will be fired upon.' } ] },
];
export const SAY = {
  first: 'The land is low and green, and the light comes from underneath, off the water. A blue spire with three gold crowns on it stands over the harbour. Hammers are ringing, all together, somewhere on the left. Two men-of-war lie at anchor, very clean, and a small boy in black velvet is looking at your ship from the castle wall, through his fist.',
  again: 'The three crowns, the hammers, and the light. The small boy on the wall has now got a proper spyglass.',
  towed: 'A royal galley tows you in, with eighty oars and a drum. It is more honour than you had in mind.',
  quay: 'Two scales, a strongbox with four locks, and a list on the wall of everything on which one pays. Under that hangs a list of everything on which one does not. It is a nail.',
  hall: 'Butter in tubs, oxen by the horn, and a whipping-post with a small copper man on it, who is holding the rod and looks sorry about it. The town hall stands across the middle of the market, so that nobody can say that he has not seen it.',
  inn: 'It smells of dill, tar and wet dog. The dog is by the stove. The ship\'s bell over the bar comes from a ship that said it would pay tomorrow.',
  church: 'The spire is so high that it has its own lightning. The choir is practising. In the nave hang the arms of all the families who own Denmark, and one can see that they have run out of wall.',
  yard: 'It is as hot as noon and as dark as midnight. Fourteen men lift one hammer together, and let it go. In the red light an anchor is lying, larger than a horse, and it is turning into a better one.',
  castle: 'The guards take your sword and give you a ticket for it. You go up a stair, and up another, and along a gallery with a crack in the wall that somebody has hung a king in front of.',
};
export const NIGHTS = [
  'It never gets quite dark. You lie awake, and so does everybody else, and at two in the morning the whole street is sitting on its doorsteps, talking about how tired it is.',
  'There is a feather bed below you and another one on top. In the morning your bosun has to be dug out.',
  'Mette sings a ballad about a knight who meets the elves. He says no to them forty times, and it does not help. Your crew hum it for a week.',
];
export const BARKS = {
  any: ['It is a fine day. It is a fine day somewhere else.', 'He is eleven, and he already drinks like a king.', 'My cousin is in the Blue Tower. Not to look at the view.', 'You speak Danish as if you had a potato. What is a potato?', 'The Swedes are coming. They have been coming since my grandfather.'],
  quay: ['Way for the King\'s hemp!', 'All ships to Elsinore first! First, I said!', 'Butter to London! It will be soft when it gets there.', 'She draws eleven feet. He draws an ox-cart. Badly.'],
  square: ['Eels! Smoked, jellied, or insulted!', 'Six skilling the pound, and the thumb is free!', 'Wool stockings, only one previous leg!'],
  church: ['The bishop is preaching. Bring something to eat.', 'That spire has been hit twice. We think that it is meant kindly.'],
  night: ['The clock has struck ten! Look to your fire and light!', 'Is it night yet? How should I know?', 'He is on the tower again with his spyglass. Wave. It is the King.'],
};
/** The King asks for a page of the Rutter. ask: which kinds of page please him. */
export const KING = {
  first: 'Behind a table that was made for a much larger king sits a boy of eleven with a pale plait on one side of his face. He has a ship in front of him, a yard long, and he is correcting its rigging. The Chancellor coughs. "Is it true", says Christian the Fourth, by the Grace of God King of Denmark and Norway, of the Wends and the Goths, "that you have SEEN things?"',
  again: 'The ship on the table is a new one. It has more guns. "Good", says the King of Denmark and Norway. "They have been at me with Latin since Tuesday."',
  asks: [
    { id: 'teeth', ask: 'Have you got one with teeth?', want: ['Beast', 'Sea beast', 'Whale', 'Seal', 'Shark'], cats: ['wild'], good: 'He makes you do the noise. He makes the Chancellor do the noise. Then he writes it down, with the length, and asks whether it could sink a pinnace.' },
    { id: 'guns', ask: 'Have you got one with walls, that nobody could take?', want: ['Fortress', 'Castle', 'Tower'], cats: [], good: 'He draws it from what you say, and then he draws himself taking it. He does it from the landward side, by night, with the wind behind him. You cannot find anything wrong with it. That is a little frightening.' },
    { id: 'why', ask: 'Have you got one that nobody can explain? Not even Master Tycho?', want: ['Legend', 'Curiosity', 'Natural wonder', 'Mystery', 'Whirlpool'], cats: ['mystery'], good: 'He is silent for quite a long time. "Somebody will explain it", he says in the end. "I shall pay them." And one day, you think, he probably will.' },
    { id: 'old', ask: 'Have you got one that is older than anybody?', want: ['Ruin', 'Ship of stones', 'Stones', 'Tomb', 'Wreck', 'Temple', 'Lost temple', 'Lost city'], cats: ['relic'], good: '"Was it one of ours?" he asks. You say that it was probably one of his. He goes and tells the wall, where all the other kings are hanging.' },
    { id: 'light', ask: 'Have you got one that is good for ships? A light, or a mark?', want: ['Lighthouse', 'Sea mark', 'Cliffs', 'Cape', 'Island', 'Observatory', 'Harbour'], cats: [], good: '"There should be a better lamp on it", says the King of Denmark. He takes a clean sheet, and begins to draw a better lamp.' },
  ],
  poor: '"That is very nice", he says politely. You know that voice. You have used it to aldermen.', none: 'You turn over the pages, and there is none that he has not had. "Then go and find one", says the King. "I would, if I were you. I would go NOW."',
};
/** What he gives, at so many pages told. */
export const GIFTS = [
  { at: 2, id: 'pass', title: 'A free passage', text: 'He writes it himself, with his tongue between his teeth, and puts so much wax on it that the Chancellor has to open a window, and it says that this captain is to be let through the Sound for nothing, because he tells the truth, "or at least it is good".', gain: 'You pay no more toll in the Sound' },
  { at: 4, id: 'letter', title: 'A letter to Master Tycho', text: '"My father gave him an island", says the King. "He does not like visitors. He likes letters even less. But he has to read THIS one." On the outside, in a round hand, stands: To Tycho, at the Stars.', gain: 'The King\'s letter to Tycho Brahe' },
  { at: 7, id: 'model', title: 'The ship on the table', text: 'He turns it round so that the bow points to you, and pushes it across the table. It costs him something. "The mizzen is too far forward", he says. "In a real one I would move it. You could move yours." Jens Bagge does it that same week, and will not take money. He was quite right about the mizzen.', gain: 'The King\'s mizzen: a faster ship' },
];
