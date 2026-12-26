/**
 * Santiago de Cuba in 1588: who lives there and what is behind each door. The rules are in ../santiago.js, the streets in js/city/santiago.js.
 * The town, its history and the house of Velázquez are real. The people are invented; what is real and what is not is listed in docs/GAME_DESIGN.md.
 */
export const HOUSES = {
  muelle: { name: 'The Quay', prompt: 'Speak to the quay clerk', icon: 'harbour', who: 'ines' },
  mercado: { name: 'The Hide Market', prompt: 'Enter the Hide Market', icon: 'merchants', who: 'lope' },
  taberna: { name: "Catalina's Tavern", prompt: "Enter Catalina's", icon: 'tavern', who: 'catalina' },
  casa: { name: "The Lieutenant's House", prompt: "Enter the Lieutenant's house", icon: 'flag', who: 'gaspar' },
  iglesia: { name: 'The Church', prompt: 'Enter the church', icon: 'church', who: 'anselmo' },
  fragua: { name: 'The Copper Forge', prompt: 'Enter the forge', icon: 'repair', who: 'domingo' },
};
export const HOUSE_IDS = Object.keys(HOUSES);

const L = (o) => ({ build: 'slim', skin: 0xb07b52, hair: 0x1a1614, hairStyle: 'short', beard: 'none', coat: 0xe9dcc0, trim: 0xd9c08a, hose: 0xcdb98e, dress: null, apron: null, cloak: null, hat: 0xd8bf83, hatStyle: 'brim', ruff: false, ...o });
const been = (s) => s.west.crossings > 1, far = (id) => (s) => !!s.discoveries[id];
/** In the form of PEOPLE in people.js. */
export const NEIGHBOURS = [
  { id: 'ines', name: 'Inés Calderón', role: 'Quay clerk', building: 'muelle', look: L({ dress: 0x2f6a74, coat: 0x2f6a74, trim: 0xf0e9d8, hairStyle: 'bun', skin: 0xd39d74, hatStyle: 'coif', hat: 0xf4efe2 }), lines: [
    { t: 'Everybody knows that you are English. Nobody has noticed officially.' },
    { t: 'The last ship from Spain came in March. She was looking for Havana.' },
    { t: 'I write down every ship. In the column for yours I have written "weather".' },
    { t: 'You came back! I had you down as weather. I shall have to put "more weather".', if: been } ] },
  { id: 'lope', name: 'Lope Barrera', role: 'Hide dealer', building: 'mercado', look: L({ build: 'broad', coat: 0x8a4a2a, beard: 'moustache', skin: 0xc58a62 }), lines: [
    { t: 'There are more cows on this island than people. The cows have the better land.' },
    { t: 'It is forbidden to trade with foreigners. So I say "good morning" very loudly, and then we begin.' },
    { t: 'Cloth, knives, pewter. We have sugar, hides and sun. You see that somebody has made a mistake somewhere.' } ] },
  { id: 'catalina', name: 'Catalina Zape', role: 'Keeper of the tavern', building: 'taberna', look: L({ dress: 0xc75b2e, coat: 0xc75b2e, trim: 0xf6d488, apron: 0xf4efe2, skin: 0x6d432b, hairStyle: 'bun', hatStyle: 'hood', hat: 0xe0a92e }), lines: [
    { t: 'My mother was born over the water, and sold here. I was born here, and I own the roof. Sit down. You pay first.' },
    { t: 'Eat the green ones, for the gums. The yellow ones are for being happy.' },
    { t: 'When the drums start on the hill, that is not trouble. That is Sunday.' },
    { t: 'So the bay really burns blue? My grandmother told me. I told her to go to sleep.', if: far('vieques') } ] },
  { id: 'gaspar', name: 'Don Gaspar Olivares', role: 'Lieutenant of the Governor', building: 'casa', look: L({ coat: 0x2b2622, trim: 0xe7cf8e, hose: 0x2b2622, beard: 'full', hair: 0x6b5a4a, skin: 0xe0b48c, hat: 0x2b2622, hatStyle: 'tall', ruff: true }), lines: [
    { t: 'The Governor is in Havana. The soldiers are in Havana. The money is in Havana. I am here, with a very good view.' },
    { t: 'Your Queen and my King are at war. I am told that it is going well. I am not told for whom.' },
    { t: 'I have asked for cannon since 1580. They have sent me a bell.' } ] },
  { id: 'anselmo', name: 'Fray Anselmo', role: 'Franciscan', building: 'iglesia', look: L({ coat: 0x6b5a44, dress: 0x6b5a44, trim: 0xe9dcc0, hairStyle: 'bald', skin: 0xd9a27a, hatStyle: 'none', beard: 'short' }), lines: [
    { t: 'We call it a cathedral. The roof calls it something else, when it rains.' },
    { t: 'You are a heretic, of course. Mind the step.' },
    { t: 'Bishops are sent to us from Spain. Several have nearly arrived.' } ] },
  { id: 'domingo', name: 'Domingo Bran', role: 'Coppersmith', building: 'fragua', look: L({ build: 'broad', coat: 0x9a5a48, apron: 0x5a3a22, skin: 0x5a3622, beard: 'short', hatStyle: 'none', hairStyle: 'curly' }), lines: [
    { t: 'I came here in the bottom of a ship, and I was sold on that beach. It took me eleven years to buy myself back. I keep the paper dry.' },
    { t: 'The red hill to the west is copper. They will want men to dig it. They will not ask the men.' },
    { t: 'This bell came from Spain with a crack in it. Now it is my bell.' } ] },
  { id: 'mateo', name: 'Mateo Guaní', role: 'Fisherman and pilot', building: null, look: L({ coat: 0xd8c49a, skin: 0xa8683f, hair: 0x15100d, hairStyle: 'long', hatStyle: 'brim' }), lines: [
    { t: 'My people had a name for this bay before it was a saint. We live at Caney now, up the hill. They write that we are all gone. I have asked them to look up.' },
    { t: '"Hurricane" is our word. So are "canoe", "hammock" and "tobacco". You are welcome.' },
    { t: 'Do not anchor under the black cliff. The sea there breathes in, and then it breathes out.' },
    { t: 'You have seen the circles in the cave? Good. Then you know that somebody here was counting, long before anybody came to count us.', if: far('suncave') } ] },
  { id: 'lucia', name: 'Lucía', role: 'Nine years old', building: null, look: L({ build: 'child', dress: 0xe0a92e, coat: 0xe0a92e, trim: 0xf4efe2, skin: 0x8d5a3b, hairStyle: 'curly', hatStyle: 'none' }), lines: [
    { t: 'Are you a pirate? My brother says that you are a pirate. He has the wrong brother for it, he is scared of hens.' },
    { t: 'I have a crab. He is called Don Gaspar. Do not tell Don Gaspar.' },
    { t: 'Is it true that in England the rain is cold? Why do you not send it back?' } ] },
];
export const neighbourById = Object.fromEntries(NEIGHBOURS.map((p) => [p.id, p]));

/** The words of the houses. */
export const SAY = {
  first: 'White walls, red roofs, and green mountains standing up behind them as if they had been painted there to impress somebody. Hens cross the square on business. Everybody knows at once that you are English. Nobody has noticed officially.',
  again: 'The same hens, the same sun, and the same soldier asleep against the same wall. Somebody has taken your line and made it fast before you could ask.',
  towed: 'Fishermen from Caney bring you in on a rope, and will take no money until it is offered twice.',
  muelle: 'Planks, pelicans and a table with one leg in a bucket. Inés Calderón looks at your ship, looks at your flag, and writes something down with great care. "Weather", she says.',
  taberna: 'A palm roof, no walls to speak of, and a pot that has not been empty since Catalina was a girl. There are limes in a heap by the door. Your surgeon would cry if you had one.',
  casa: 'A stone house on the square, with carved cedar screens so that it can look at everybody without being looked at. Diego Velázquez built it. In the back there is a furnace where the King\'s share of the gold was melted. It has been cold for fifty years. Now it is where Don Gaspar keeps his cheese.',
  iglesia: 'Cool, dark, and smelling of wax and wet stone. Somebody has put a bucket under Saint James.',
  fragua: 'Charcoal, red light, and a hammer that keeps better time than your drummer. Domingo Bran does not look up until the pot that he is making is finished.',
  known: 'He looks at you for some time. "They say in the market that you are English", he says. "I told them that I would have noticed."',
  watched: '"I have now been told by eleven people that you are English", he says. "At twelve, I have to write a letter."',
  sworn: 'They know the seal that you carry. Nobody has noticed you, and several people have noticed that.',
  paper: 'You have his paper: a ship of no particular country, in need of repairs.',
};
/** Rests at the tavern: one is told each time. */
export const NIGHTS = [
  'A hammock, a breeze, and frogs that all know the same word. You sleep as you have not slept since Scilly.',
  'Somebody has a drum, somebody else has a different drum, and by midnight your bosun is dancing with a widow from Bayamo. Nobody will mention it at sea.',
  'It rains as if somebody had tipped it out. Then it stops, and every leaf in the town drips in turn. The crew listen to it with their mouths open.',
];
/** What Catalina, Mateo and the masters of small boats tell about the finds. One line each; the hint of the find follows. */
export const TOLD = {
  yunque: 'There is a table up there with nobody sitting at it', pitons: 'Two teeth, and no mouth', manatee: 'My cousin saw three ladies in the river. He married a woman from Bayamo after all', pitch: 'There is a lake that you can walk on, and it will keep your shoes',
  navidad: 'The Admiral lost a ship on Christmas Eve, and never came back for the bill', vieques: 'Go in on a night with no moon, and put your hand in the water', suncave: 'Circles. Hundreds. My grandfather would not say what they counted',
};
/** Fugitives were a fact of the island. He asks once. */
export const ANTON = {
  title: 'A man behind the forge', text: 'He has been standing so still that you took him for a shadow. His name is Antón. He has walked for nine nights from a cattle farm at Bayamo, and there are dogs coming. "I can haul a rope", he says. "I will not go back." Domingo goes on hammering, rather loudly.',
  take: 'He goes aboard inside a rolled sail, between two of your men who are arguing about a hat. By evening he is the best hand on the foremast, and nobody has ever seen him before. Everybody has always known him.',
  food: 'You give him bread, a knife and your own shoes. He looks at them, and at you, and is gone towards the mountains. There are people up there who have built houses, says Domingo, and who do not have a road.',
  leave: 'He nods, as if you had told him the time. When you look again there is only a shadow. It bothers you for longer than you expected.',
};
