# Albion Tides: game design

A short-session exploration game about 1588 England. The player is a young captain with an
old ship, an uncle who is probably not drowned, and a debt of 500 crowns.

## Pillars

1. **Every sight is worth finding.** 32 real places with true coordinates and short, accurate lore.
2. **Every purchase is a decision.** Food, water and goods share one hold; a deeper hold is slower.
3. **Losing is a story, not an ending.** A beaten ship is towed home. The parish helps anyone who is broke.
4. **Short voyages.** At sea one real second is 0.02 days. London to Dover takes about 80 seconds in the first
   ship, so the first discovery comes within three minutes. A trading voyage takes 4-10 minutes.
   A pilot can take the ship home for a fee, supplies and the lost chance to trade.

## Story: The Albion Rutter (12 chapters)

Letter > harbour > Adventurers' Guild > cast off > White Cliffs > first trade (120 crowns of sales) > tavern >
Gap-Tooth Pike > wreck of the Halcyon > palace > the Lizard beacon > the Magpie > palace. Then free play:
fill the Rutter, earn titles, hunt Black Sorley. Data: `js/game/data/story.js`.

## Economy

- Merchants at sea sell at 60-76% of the London base price and pay 125-150% for English goods.
  Each region sells different goods. One haggle for each merchant.
- London prices drift by 0.8-1.25, react to news (one event at a time), and sag as you sell: `depth` units cost
  half of the price (floor 40%). The sag heals by 12% a day.
- Sinks: wages 0.5 a hand a day, food 2, water 1, repairs, upgrades, ships, insurance (5% of ship value).
- Nothing can be bought and sold for profit inside London; a test trades from bed for 40 days to prove it.

Best-effort trading by the test bot, five-day voyages, average of 24 seeds:

| Ship, trade level | Merchants met | Profit |
|---|---|---|
| Balinger, 1 | 3 | about 105 |
| Hoy, 4 | 4 | about 700 |
| Flyboat, 8 | 5 | about 1,970 |
| Great galleon, 14 | 6 | about 3,860 |

Commissions add 70-1,650 each, library reports 45-290 each.

## Ships

| Class | Price | Level | Hull | Speed | Hold | Crew | Guns |
|---|---|---|---|---|---|---|---|
| Balinger | 300 | 1 | 100 | 11.0 | 40 | 4-14 | 4 |
| Thames hoy | 700 | 2 | 115 | 10.6 | 85 | 4-14 | 4 |
| Pinnace | 1,700 | 4 | 120 | 14.6 | 60 | 6-24 | 8 |
| Flyboat | 4,200 | 6 | 160 | 11.8 | 190 | 8-28 | 8 |
| Armed barque | 5,200 | 7 | 210 | 13.0 | 120 | 12-48 | 14 |
| Race-built galleon | 11,500 | 10 | 300 | 13.8 | 140 | 22-80 | 24 |
| Great galleon | 17,500 | 13 | 420 | 12.0 | 300 | 32-120 | 32 |

"Level" is the highest of the three careers. Four upgrades have three grades each.

## Battle

`gunDamage` is the damage of one ball; half of `cannons` fire in a broadside. An enemy at 45% hull or less may be
boarded; the odds are shown. A capture pays the full purse and hold, a sinking half and a third.

Win rate of the test duel (55% of our balls hit, 40% of theirs, 60 fights). It assumes perfect turning, so a person
needs about twice as long; in the 3D scene a simple autopilot took 20-47 seconds.

| Ship, battle level | Tier 1 (4 guns) | Tier 2 (6) | Tier 3 (10) | Tier 4 (16) |
|---|---|---|---|---|
| Balinger, 1 | 100%, 31 s | 48%, 54 s | 0% | 0% |
| Pinnace, 4 | 100%, 16 s | 100%, 25 s | 8% | 0% |
| Armed barque, 7 | 100%, 12 s | 100%, 17 s | 100%, 27 s | 7% |
| Race-built galleon, 10 | 100%, 8 s | 100%, 11 s | 100%, 16 s | 100%, 23 s |
| Great galleon, 13 | 100%, 6 s | 100%, 9 s | 100%, 14 s | 100%, 20 s |

The Magpie is tier 3 with 230 hull: come in an armed barque, or be very good in a pinnace.

## Life at sea

Ten hands use one cask each of food and water a day. Fatigue slows the ship and the guns; more hands share the watch.
Below 3 days of supplies the player is warned. Random events never come within 45 seconds of each other
(75 seconds on average), never before the first discovery and never in a fight. Scurvy waits ten days without
fresh food. Losing costs 25% of gold and half the cargo (half of that with insurance).

## Careers

Adventure, Trade and Battle, 15 levels each; level L needs 55 x (L-1)^1.75 experience. Each level gives one
perk (`js/game/data/careers.js`). Eight titles come with fame, from the palace.

## Tests

`npm test`: contract, places reachable by water, saves, story completion, economy, battle, dead ends, events,
every commission type.
