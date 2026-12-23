/**
 * Short diversions between places. kind: 'flotsam' | 'signal' | 'race' | 'castaway' | 'chase'.
 * Same shape as the panels in events.js: one real choice, a modest reward. `home` ones suit the way back.
 */
import { randInt, pick } from '../util.js';
const xp = (G, c, n) => G.addXp(c, n);
const pay = (G, a, b) => { const n = randInt(G.rng, a, b); G.addGold(n); return n; };
const tired = (G, n) => G.tired(n);
export const DIVERSIONS = [
  { id: 'chair', kind: 'flotsam', label: 'Look at the floating chair', icon: 'boat', title: 'A chair, afloat', text: 'A good oak armchair goes by, upright, as if it had somewhere to be. A cat is sitting in it.', choices: [
    { label: 'Rescue the cat', hint: 'Morale', run: (G) => { G.addMorale(10); return 'The cat inspects the ship, finds fault with the bread and takes your bunk. Morale +10'; } },
    { label: 'Rescue the chair', hint: 'Worth a little', run: (G) => `The cat steps off onto a passing plank, with contempt. The chair fetches ${pay(G, 22, 40)} crowns from the purser, who has a bad back.` }] },
  { id: 'coffin', kind: 'flotsam', label: 'Inspect the long box', icon: 'chest', title: 'A long box', text: 'It is six feet long, tarred, and knocking gently against the hull. The crew remember other duties.', choices: [
    { label: 'Open it', p: 0.62, win: (G) => { const n = G.addCargo('aqua', 3, 0) || 0; return n ? `It is packed with bottles. Somebody was not dead, only thirsty. ${n} of Aqua vitae.` : `It is packed with bottles, and your hold is full. The crew find room. ${pay(G, 20, 35)} crowns.`; }, lose: (G) => { G.addMorale(-6); return 'It is a coffin. It is occupied. You close it, apologise, and read a psalm. Morale -6'; } },
    { label: 'Say a few words and let it go', run: (G) => { G.addMorale(5); return 'Your words are short and your hats are off. The crew think well of you. Morale +5'; } }] },
  { id: 'onions', kind: 'flotsam', label: 'Net the floating onions', icon: 'food', title: 'A sea of onions', text: 'Some hundreds of onions are bobbing along together. No ship is in sight. No ship is coming forward, either.', choices: [
    { label: 'Fill the nets', hint: 'Fresh food, tired arms', run: (G) => { const n = Math.min(G.cargoFree(), 4); G.state.ship.food += n; G.state.flags.freshDay = G.state.day; tired(G, 5); return `Food +${n}. There is not a dry eye aboard.`; } },
    { label: 'Follow the trail to its owner', p: 0.55, win: (G) => { xp(G, 'trade', 10); return `A weeping Fleming in a leaking hoy pays you ${pay(G, 35, 60)} crowns for the news of his onions.`; }, lose: () => 'The trail ends in one last, very large onion. You feel that it is a sign, but not of what.' }] },
  { id: 'chart', kind: 'flotsam', label: 'Pick up the map case', icon: 'chart', title: 'A map case', text: 'A leather tube, sealed with wax. The seal says PRIVATE in three languages.', choices: [
    { label: 'Open it, in any language', run: (G) => G.lead('The map inside is half eaten by salt.') },
    { label: 'Deliver it unopened', hint: 'Honest, and it pays', run: (G) => { G.addFame(4); return `At the next ship you meet, a grateful surveyor gives you ${pay(G, 25, 45)} crowns and tells everybody. Fame +4`; } }] },
  { id: 'colours', kind: 'signal', label: 'Answer the signal', icon: 'flag', title: 'A muddle of flags', text: 'A hoy is flying every flag she owns. Read together, they say "HELP", "PLAGUE" and "MARRIED".', choices: [
    { label: 'Go alongside', p: 0.7, win: (G) => { G.addMorale(8); return `It is a wedding, and the best man did the flags. You are given cake, and ${pay(G, 15, 30)} crowns for the loan of your fiddler. Morale +8`; }, lose: (G) => { tired(G, 8); return 'It is two weddings, and a fight. You leave with somebody else\'s hat. Fatigue +8'; } },
    { label: 'Wave, politely, from here', run: (G) => { G.addMorale(3); return 'Everybody waves back. One of them is waving a leg of mutton. Morale +3'; } }] },
  { id: 'pilot', kind: 'signal', label: 'Hear the pilot out', icon: 'spyglass', title: 'A pilot with opinions', text: 'An old man in a skiff rows out and shouts that you are holding the sea wrong.', choices: [
    { label: 'Ask what he has seen', run: (G) => G.lead('He draws in spilt beer on your deck.') },
    { label: 'Ask how to hold it right', hint: 'Experience', run: (G) => { xp(G, 'adventure', 18); return 'An hour later you know the name of every rock from here to Harwich, and which of them owe him money. 18 adventure experience'; } }] },
  { id: 'light', kind: 'signal', label: 'See who is flashing the mirror', icon: 'sun', title: 'A mirror on the shore', text: 'Somebody on a rock is signalling with a shaving glass. He has clearly been at it for some time.', choices: [
    { label: 'Send the boat', hint: 'Some effort', run: (G) => { tired(G, 5); xp(G, 'adventure', 10); return `He is a tax collector. The villagers rowed him out to "see the seals". He is surprisingly generous: ${pay(G, 30, 50)} crowns.`; } },
    { label: 'Flash back "GOOD MORNING"', run: (G) => { G.addMorale(6); return 'He seems to take it badly. The crew take it very well. Morale +6'; } }] },
  { id: 'widow', kind: 'race', label: 'Hear the challenge', icon: 'flag', title: 'The Merry Widow', text: 'A smart little hoy draws level. "To the marker and no crying!" shouts her mistress, who is eighty if she is a day.', stake: 25 },
  { id: 'apprentice', kind: 'race', label: 'Hear the challenge', icon: 'flag', title: 'The Prentice Boys', text: 'Nine apprentices in a borrowed pinnace want to race you. They would like it known that the owner is their friend. "Was", says one.', stake: 40 },
  { id: 'fiddler', kind: 'castaway', label: 'Take up the castaway', icon: 'crew', title: 'A man on a hatch cover', text: 'He is adrift on a hatch cover with a fiddle and no trousers. "I can explain", he says, and then does not.', choices: [
    { label: 'Sign him on', hint: 'One more hand', run: (G) => { const s = G.state.ship; if (s.crew < G.shipStats().crewMax) { s.crew++; G.addMorale(4); return 'He knows two tunes, and plays both of them at once. Crew +1, morale +4'; } G.addMorale(6); return 'There is no hammock for him, so he plays until the next fishing boat takes him off. Morale +6'; } },
    { label: 'Lend him trousers and set him ashore', run: (G) => { G.addFame(3); return `It turns out that he has an aunt with money. She sends ${pay(G, 25, 45)} crowns and one pair of trousers. Fame +3`; } }] },
  { id: 'preacher', kind: 'castaway', label: 'Pull alongside the barrel', icon: 'church', title: 'A preacher in a barrel', text: 'A preacher is floating in a barrel. He says that he was thrown overboard for his sermons. Nobody doubts it.', choices: [
    { label: 'Bring him aboard', p: 0.55, win: (G) => { G.addMorale(8); G.state.flags.blessed = Math.max(G.state.flags.blessed || 0, G.state.day + 6); return 'He preaches on patience, briefly. Morale +8, and better luck for 6 days.'; }, lose: (G) => { G.addMorale(-6); return 'He preaches on beer, at length. Morale -6. At the next cove he is thanked and returned.'; } },
    { label: 'Give him a paddle and directions', run: (G) => { xp(G, 'adventure', 6); return 'He forgives you in advance, which is worse. 6 adventure experience'; } }] },
  { id: 'spaniard', kind: 'castaway', label: 'Take up the swimmer', icon: 'crew', title: 'A very wet gentleman', text: 'He says that he is a simple Welsh fisherman. He says it in Spanish.', choices: [
    { label: 'Hand him to the Admiralty', hint: 'Fame', run: (G) => { G.addFame(6); xp(G, 'battle', 12); return 'The next Queen\'s ship takes him with thanks. He asks whether the food is better there. Fame +6'; } },
    { label: 'Let him buy his way ashore', hint: 'Crowns', run: (G) => `He pays ${pay(G, 40, 65)} crowns and bows to everybody, including the cat.` }] },
  { id: 'pig', kind: 'chase', label: 'Catch the swimming pig', icon: 'wave', title: 'A pig, swimming strongly', text: 'The pig is heading for France and making good time. Behind you, faintly, a farmer is crying.', choices: [
    { label: 'Return the pig', run: (G) => { G.addFame(3); G.addMorale(4); return `The farmer kisses the pig, then the bosun, then gives you ${pay(G, 15, 30)} crowns. Fame +3, morale +4`; } },
    { label: 'Invite the pig to dinner', hint: 'Fresh food', run: (G) => { const n = Math.min(G.cargoFree(), 5); G.state.ship.food += n; G.state.flags.freshDay = G.state.day; return `Food +${n}. The crew are silent and happy. The cook keeps the ears for luck.`; } }] },
  { id: 'smuggler', kind: 'chase', label: 'Hail the hurrying skiff', icon: 'lantern', title: 'A skiff in a hurry', text: 'You have run down a skiff that did not want to be run down. There are six kegs aboard, marked FISH.', choices: [
    { label: 'Buy the "fish" for 40 crowns', cost: () => 40, hint: 'Aqua vitae, by the smell', run: (G) => { G.addGold(-40); const n = G.addCargo('aqua', 3, 13); return n ? `${n} of Aqua vitae, and a wink. London pays about 58 each.` : 'You pay, and then remember that your hold is full. They wish you a good day, warmly.'; } },
    { label: 'Call the customs men', p: 0.6, win: (G) => { G.addFame(4); xp(G, 'battle', 10); return `A cutter takes them off your hands. Your share is ${pay(G, 30, 50)} crowns. Fame +4`; }, lose: () => 'You turn to signal, and turn back to an empty sea. They have even taken your bucket.' }] },
  { id: 'letter', kind: 'chase', home: true, label: 'Catch the mail boat', icon: 'letter', title: 'The mail boat', text: 'The mail boat has lost her rudder. She is going to London in circles and would like to go in a line.', choices: [
    { label: 'Carry the letters for her', hint: 'Paid on the spot', run: (G) => { G.addFame(2); return `You take the bag, and ${pay(G, 25, 45)} crowns. You do not read the letters. You read one letter. Oh dear, poor Gerald. Fame +2`; } },
    { label: 'Mend the rudder', p: 0.65, win: (G) => { G.addMorale(5); xp(G, 'adventure', 14); return G.lead('The mailman knows every coast by its complaints.'); }, lose: (G) => { tired(G, 6); return 'She now goes in circles the other way. Fatigue +6'; } }] },
  { id: 'race2', kind: 'race', home: true, label: 'Hear the challenge', icon: 'flag', title: 'Home for supper', text: 'A Wapping collier wants to race you home, or at least as far as the marker. Her crew are already betting. So are yours.', stake: 30 },
];
export const pickDiversion = pick;
