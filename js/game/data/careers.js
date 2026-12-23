/**
 * Three careers, levels 1-15. Every level has one perk. fx keys are summed:
 *  sight (range), speed, xp, reward, water (less used), storm (less damage), luck, survey, bounty,
 *  buy (discount), sell (bonus), haggle, stock, wants, depth, cargo, wage (less),
 *  gun, reload, armour, board, turn, repair, loot
 */
export const CAREERS = {
  adventure: { name: 'Adventure', blurb: 'Find things and come home to boast about them.' },
  trade: { name: 'Trade', blurb: 'Buy low, sell high, smile throughout.' },
  battle: { name: 'Battle', blurb: 'Make the seas safer, or at least quieter.' },
};
export const MAX_LEVEL = 15;
/** Total experience needed to reach a level. */
export const xpForLevel = (l) => (l <= 1 ? 0 : Math.round(55 * (l - 1) ** 1.75));
const P = (name, text, fx) => ({ name, text, fx });
export const PERKS = {
  adventure: [null, null,
    P('Keen Eye', 'Sights can be spied from 10% farther away.', { sight: 0.1 }),
    P('Weather Nose', 'Storms do 15% less harm.', { storm: 0.15 }),
    P('Short Rations', 'The crew uses 10% less food and water.', { water: 0.1 }),
    P('Good Trim', 'The ship sails 3% faster.', { speed: 0.03 }),
    P('Travelled Tongue', 'Reports at the library pay 15% more.', { reward: 0.15 }),
    P('Lucky Star', 'Luck smiles a little on every risk.', { luck: 0.06 }),
    P('Spyglass of Middelburg', 'Sights can be spied from another 15% farther away.', { sight: 0.15 }),
    P('Tide Tables', 'The ship sails another 3% faster.', { speed: 0.03 }),
    P('Salt Beef Secrets', 'The crew uses another 10% less food and water.', { water: 0.1 }),
    P('Storm Rider', 'Storms do another 20% less harm.', { storm: 0.2 }),
    P('Learned Friends', 'Reports at the library pay another 20% more.', { reward: 0.2 }),
    P('Fair Hand at Charts', 'Survey commissions pay 25% more.', { survey: 0.25 }),
    P('Child of Fortune', 'More luck in every risk.', { luck: 0.08 }),
    P('Pilot of Albion', 'The ship sails another 5% faster.', { speed: 0.05 })],
  trade: [null, null,
    P('Firm Handshake', 'Haggling works 8% more often.', { haggle: 0.08 }),
    P('Known Customer', 'Merchants at sea sell 3% cheaper.', { buy: 0.03 }),
    P('Careful Stowage', 'The hold takes 5% more.', { cargo: 0.05 }),
    P('Market Friends', 'London pays you 3% more.', { sell: 0.03 }),
    P('Deep Pockets', 'Merchants at sea carry 20% more stock.', { stock: 0.2 }),
    P('Wide Acquaintance', 'London takes 15% more of a good before the price sags.', { depth: 0.15 }),
    P('Silver Tongue', 'Haggling works another 8% more often.', { haggle: 0.08 }),
    P('Thrifty Purser', 'Wages cost 15% less.', { wage: 0.15 }),
    P('Merchant Adventurer', 'Merchants at sea sell another 3% cheaper.', { buy: 0.03 }),
    P('Cunning Stowage', 'The hold takes another 7% more.', { cargo: 0.07 }),
    P('Freeman of the City', 'London pays you another 3% more.', { sell: 0.03 }),
    P('Bulk Buyer', 'Merchants at sea carry another 30% more stock.', { stock: 0.3 }),
    P('City Connections', 'London takes another 20% more before the price sags.', { depth: 0.2 }),
    P('Prince of Cheapside', 'London pays you another 5% more.', { sell: 0.05 })],
  battle: [null, null,
    P('Steady Aim', 'Shot does 5% more damage.', { gun: 0.05 }),
    P('Quick Matches', 'Guns reload 5% faster.', { reload: 0.05 }),
    P('Splinter Nets', 'Enemy shot does 5% less damage.', { armour: 0.05 }),
    P('Cutlass Drill', 'Boarding goes better.', { board: 0.12 }),
    P('Hard Over', 'The ship turns 8% faster.', { turn: 0.08 }),
    P('Carpenter\'s Mate', 'Repairs cost 20% less.', { repair: 0.2 }),
    P('Double Shot', 'Shot does another 6% more damage.', { gun: 0.06 }),
    P('Prize Rules', 'Captured ships give 20% more gold.', { loot: 0.2 }),
    P('Powder Monkeys', 'Guns reload another 7% faster.', { reload: 0.07 }),
    P('Stout Planks', 'Enemy shot does another 6% less damage.', { armour: 0.06 }),
    P('Boarders Away', 'Boarding goes better still.', { board: 0.18 }),
    P('Crown Bounties', 'Admiralty commissions pay 20% more.', { bounty: 0.2 }),
    P('Raking Fire', 'Shot does another 8% more damage.', { gun: 0.08 }),
    P('Terror of the Narrow Seas', 'Enemy shot does another 8% less damage and guns reload 6% faster.', { armour: 0.08, reload: 0.06 })],
};
export const TITLES = [
  { fame: 0, name: 'Unproven Captain', gift: 0 },
  { fame: 60, name: 'Captain of Good Report', gift: 60 },
  { fame: 180, name: 'Master Mariner', gift: 150 },
  { fame: 400, name: 'Queen\'s Pilot', gift: 300 },
  { fame: 750, name: 'Warden of the Narrow Seas', gift: 600 },
  { fame: 1250, name: 'Elder of Trinity House', gift: 1000 },
  { fame: 1900, name: 'Admiral of the Coast', gift: 1600 },
  { fame: 2800, name: 'Legend of Albion', gift: 3000 },
];
