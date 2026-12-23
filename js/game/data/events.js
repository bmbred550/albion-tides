/**
 * Random events at sea. w(G, i) = weight now (0 = cannot happen). i = the seaTick info.
 * Either `toast` (no pause) or `panel`. run(G) returns [text, ...] for the outcome.
 */
import { SIGHTS } from './sights.js';
import { pick, randInt } from '../util.js';
const days = (G, k) => G.state.ship[k] / G.dailyUse();
export const SEA_EVENTS = [
  { id: 'dolphins', w: () => 5, toast: 'Dolphins at the bow. The crew place bets on them.', fx: (G) => G.addMorale(5) },
  { id: 'song', w: (G) => (G.state.ship.morale > 55 ? 4 : 0), toast: 'Somebody has a fiddle, and nobody has thrown it overboard yet.', fx: (G) => { G.addMorale(4); G.state.ship.fatigue = Math.max(0, G.state.ship.fatigue - 4); } },
  { id: 'rain', w: (G) => (days(G, 'water') < 9 && G.cargoFree() > 0 ? 6 : 1), toast: 'Clean rain fills the sailcloth. Water +2', fx: (G) => { G.state.ship.water += Math.min(2, G.cargoFree()); } },
  { id: 'fishjump', w: (G) => (days(G, 'food') < 9 && G.cargoFree() > 0 ? 6 : 1), toast: 'The cook trails a line and looks smug. Food +2', fx: (G) => { G.state.ship.food += Math.min(2, G.cargoFree()); } },
  { id: 'chafe', w: () => 3, toast: 'A sail has chafed through. Canvas condition -6%', fx: (G) => { G.state.ship.sails = Math.max(0.3, G.state.ship.sails - 0.06); }, kind: 'bad' },
  { id: 'rats', w: (G) => (G.state.ship.food > 5 ? 6 : 0), panel: { icon: 'rat', title: 'Rats in the bread', text: 'Something has been at the biscuit. It has left the weevils, which tells you what it thinks of the weevils.', choices: [
    { label: 'Set the ship\'s boy and a cat on them', hint: 'Likely to work', p: 0.72, skill: 'craft', win: (G) => { G.addMorale(4); return 'The cat is promoted to quartermaster.'; }, lose: (G) => { const n = Math.ceil(G.state.ship.food * 0.2); G.state.ship.food -= n; return `The cat makes friends with them. Food -${n}`; } },
    { label: 'Throw out the spoiled sacks', lean: 'careful', hint: 'Lose a little food', run: (G) => { const n = Math.ceil(G.state.ship.food * 0.1); G.state.ship.food -= n; return `The rats follow the sacks over the side, out of loyalty. Food -${n}`; } }] } },
  { id: 'overboard', w: (G, i) => (i.windSpeed > 0.8 || /storm|rain|gale/.test(i.weather) ? 7 : 2), panel: { icon: 'wave', title: 'Man overboard!', text: 'A hand has slipped from the yard and is going past the stern with an expression of mild surprise.', choices: [
    { label: 'Bring her about', hint: 'Costs time and effort', p: 0.86, skill: 'hand', lean: 'kind', past: 'fisher', win: (G) => { G.state.ship.fatigue = Math.min(100, G.state.ship.fatigue + 6); G.addMorale(8); return 'You fish him out. He asks if anybody saved his hat. Morale +8'; }, lose: (G) => { G.loseCrew(1); G.addMorale(-4); return 'You search until dark. Crew -1'; } },
    { label: 'Throw a barrel and a rope', hint: 'Quick, less sure', p: 0.55, skill: 'hand', win: (G) => { G.addMorale(4); return 'He rides the barrel home like a duke. Morale +4'; }, lose: (G) => { G.loseCrew(1); G.addMorale(-12); return 'The rope falls short. Nobody speaks at supper. Crew -1, morale -12'; } }] } },
  { id: 'fire', w: () => 2.5, panel: { icon: 'flame', title: 'Fire in the galley', text: 'The cook reports that the soup is ready, and also that the galley is.', choices: [
    { label: 'Use the drinking water', lean: 'careful', hint: 'Certain, costs water', run: (G) => { const n = Math.min(G.state.ship.water, Math.ceil(G.state.ship.water * 0.25)); G.state.ship.water -= n; return `Out in a moment. Water -${n}`; } },
    { label: 'Form a chain with sea buckets', hint: 'Free, if it works', p: 0.62, skill: 'hand', lean: 'bold', win: (G) => { G.addMorale(3); return 'Out it goes. The soup is saltier now, and better.'; }, lose: (G) => { const n = Math.round(G.shipStats().maxHull * 0.12); G.hurtHull(n); return `It reaches the deck beams before you win. Hull -${n}`; } }] } },
  { id: 'scurvy', w: (G) => (G.state.day - (G.state.flags.freshDay ?? G.state.day) > 10 ? 9 : 0), panel: { icon: 'crew', title: 'Sore gums and bad tempers', text: 'Two hands have loose teeth and one has fallen out with his own shoes. It is scurvy. Nobody knows why some food keeps it away and some does not.', choices: [
    { label: 'Give out the ship\'s best food', lean: 'kind', hint: 'Costs 3 food', run: (G) => { G.state.ship.food = Math.max(0, G.state.ship.food - 3); G.state.flags.freshDay = G.state.day - 5; return 'Onions, cider and complaint. They mend slowly. Food -3'; } },
    { label: 'Send for the green stuff from the last landing', needs: { study: { nature: 2 } }, hint: 'You have drawn that plant before', run: (G) => { G.state.flags.freshDay = G.state.day; G.addMorale(6); return 'It grows on every sea wall in England, and it is called scurvy grass, and nobody had thought to ask why. They eat it with terrible faces. By Sunday they can whistle again. Morale +6'; } },
    { label: 'Tell them to bear it until landfall', hint: 'Risky', p: 0.4, skill: 'tongue', lean: 'hard', win: () => 'They bear it, loudly.', lose: (G) => { const n = G.loseCrew(Math.max(1, Math.round(G.state.ship.crew * 0.1))); G.addMorale(-10); return `You bury ${n} at sea. Morale -10. Land at a cove and forage.`; } }] } },
  { id: 'leak', w: (G) => (G.state.ship.hull < G.shipStats().maxHull * 0.7 ? 7 : 1.5), panel: { icon: 'hull', title: 'Water in the well', text: 'The carpenter comes up wet to the knee and says that the ship is letting in more sea than he would choose.', choices: [
    { label: 'All hands to the pumps', hint: 'Tiring', run: (G) => { G.state.ship.fatigue = Math.min(100, G.state.ship.fatigue + 12); return 'They pump and sing, and in the end the pump wins. Fatigue +12'; } },
    { label: 'Let the carpenter dive with a patch', hint: 'He says it is likely', p: 0.66, skill: 'hand', lean: 'bold', past: 'fisher', win: (G) => { const s = G.state.ship; s.hull = Math.min(G.shipStats().maxHull, s.hull + 10); return 'Tar, sailcloth and a short prayer. Hull +10'; }, lose: (G) => { G.hurtHull(12); return 'The patch floats past a minute later. Hull -12'; } }] } },
  { id: 'bottle', w: (G) => (SIGHTS.some((s) => !G.state.areas[s.id] && !G.state.known[s.id] && !G.state.discoveries[s.id]) ? 4 : 0), panel: { icon: 'bottle', title: 'A bottle in the water', text: 'A green bottle bobs along with a paper inside. It might be a chart. It might be a bill.', choices: [
    { label: 'Fish it out', lean: 'curious', run: (G) => G.lead('A sketch, in a shaky hand.') },
    { label: 'Leave it to the fishes', run: () => 'The fishes are welcome to it.' }] } },
  { id: 'grumble', w: (G) => (G.state.ship.morale < 40 || G.state.ship.fatigue > 65 ? 10 : 0), panel: { icon: 'crew', title: 'The crew have a word', text: 'A small deputation stands at your door with its hats off, which is worse than if they were on.', choices: [
    { label: 'Pay a bonus of 2 crowns a head', lean: 'kind', cost: (G) => G.state.ship.crew * 2, run: (G) => { G.addGold(-G.state.ship.crew * 2); G.addMorale(22); return 'Hats go back on. Morale +22'; } },
    { label: 'Give a stirring speech', hint: 'You are quite good at these', p: 0.55, skill: 'tongue', past: 'player', win: (G) => { G.addMorale(14); return 'You mention England, and pie. Morale +14'; }, lose: (G) => { G.addMorale(-8); return 'Somebody at the back says "Where is the pie, then?" Morale -8'; } },
    { label: 'Rest for half a day', hint: 'Fatigue -30', run: (G) => { G.passDays(0.5); G.state.ship.fatigue = Math.max(0, G.state.ship.fatigue - 30); G.addMorale(6); return 'You heave to. Snoring is heard as far off as Flanders.'; } }] } },
  { id: 'cask', w: (G) => (G.cargoFree() > 4 ? 4 : 0), panel: { icon: 'barrel', title: 'Drifting cargo', text: 'Casks and planks are rolling in the swell. Somebody had a worse week than you.', choices: [
    { label: 'Lower the boat and salvage', hint: 'There may be a reason they are drifting', p: 0.75, skill: 'eyes', lean: 'curious', past: 'privateer', win: (G) => { const id = pick(G.rng, ['wine', 'tar', 'salt', 'hides', 'tin']), n = G.addCargo(id, randInt(G.rng, 2, 5), 0); return `You recover ${n} of ${G.goodName(id)}.`; }, lose: (G) => { G.state.ship.fatigue = Math.min(100, G.state.ship.fatigue + 8); return 'It is eleven casks of old bilge water, carefully sealed. Fatigue +8'; } },
    { label: 'Sail on', run: () => 'You raise your hat to them and sail on.' }] } },
  { id: 'fog', w: (G, i) => (/fog|mist/.test(i.weather) ? 8 : 1), panel: { icon: 'wave', title: 'Bells in the fog', text: 'You hear a bell, close by. It is either a ship, a buoy or a cow.', choices: [
    { label: 'Ring back and steer wide', lean: 'careful', run: () => 'A collier slides past, close enough to shake hands. You shake hands.' },
    { label: 'Hold your course', hint: 'It is probably a cow', p: 0.6, skill: 'eyes', lean: 'bold', win: () => 'It was a cow, on a raft. You decide not to log it.', lose: (G) => { const n = Math.round(G.shipStats().maxHull * 0.1); G.hurtHull(n); return `It was a collier. Hull -${n}`; } }] } },
];
/** What can be done at a landing place. One try each per visit cycle (3 days). */
export const LANDING_ACTIONS = {
  water: { label: 'Fill the water casks', icon: 'water', hint: 'Safe, as much as you can carry' },
  forage: { label: 'Forage for fresh food', icon: 'food', hint: 'Keeps scurvy away', skill: 'craft', study: 'nature', dc: 6, past: 'warrener' },
  rest: { label: 'Rest the crew ashore', icon: 'crew', hint: 'Half a day. Fatigue and morale mend' },
  dig: { label: 'Dig where the ground looks wrong', icon: 'spade', hint: 'Could be treasure', skill: 'eyes', study: 'relics', dc: 13 },
  locals: { label: 'Follow the cart tracks', icon: 'lantern', hint: 'Smugglers, very likely', skill: 'eyes', dc: 10, past: 'privateer' },
};
