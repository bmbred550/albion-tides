# Albion Tides: game design

A short-session exploration game about 1588 England. The player is a young captain with an
old ship, an uncle who is probably not drowned, and a debt of 500 crowns.

## Pillars

1. **Every sight is worth finding.** 32 real places with true coordinates and short, accurate lore.
2. **Every purchase is a decision.** Food, water and goods share one hold; a deeper hold is slower.
3. **Losing is a story, not an ending.** A beaten ship is towed home. The parish helps anyone who is broke.
4. **Short voyages.** At sea one real second is 0.02 days. London to Dover takes about 80 seconds in the first
   ship, and the player is at sea within three minutes. Early voyages take 3-7 minutes, mid-game voyages 8-15,
   because the goals lie farther out and there is more to do on the way.
   A pilot can take the ship home for a fee, supplies and the lost chance to trade.

## The loop

1. **Come home.** The quay sheet sells cargo, hands in drawings, claims commissions, hires, restocks and mends with one
   button ("Do it all") or line by line. Goods promised to a commission are kept.
2. **Where next?** Three cards: explore, trade, fight. Each shows a hook, pay, days, minutes and risk. The chosen card is
   the followed goal: HUD, chart, minimap and beacon point to it. The journal and the chart can change it.
3. **Cast off** from the same sheet, provisioned for the trip, or **walk in London** for story, rumours, favours and upgrades.
4. **At sea**: search, hail, fight, land, fish, and a diversion after a quiet half minute.

`state.quests.tracked` holds the goal: commission id, `area:<sight>`, `trade:<region>:<good>`, or null for the story.
Panels with consequences are kept in `state.pending` and come back after a reload.

## Exploring

- Only Tilbury, Reculver and Dover are marked exactly. Rumours, bottles and commissions ring water of 155-245 units
  (by rank) with a clue; the sight is inside and off centre. The spyglass answers warmer, colder, and then points.
- **Leads.** Most sights end with a hook that rings the next one; following them reaches all 32.
- **Nine sets** of 3-4 sights: 150 crowns, 25 fame and a small lasting perk each. The Rutter shows outlines for the missing.
- **16 diversions** with one choice each and at most about 60 crowns; a race may be for a stake or for honour.
- Rough water: regions are rated 1-5, ships stand 1-5, oak doubling adds half a grade. Too rough wears the hull (never below a
  quarter) and tires the crew; the player is told on the card, at the harbour, in the shipyard and on entering.
- Full sail in a strong wind and storms wear the canvas. Running aground hurts the hull and never the crew.

Data: `js/game/data/lore.js`, `diversions.js`, `seas.js`; rules in `js/game/explore.js`.

## Story: The Albion Rutter (12 chapters)

Letter (under 50 words) > harbour > cast off > White Cliffs > Adventurers' Guild > first trade (120 crowns) > tavern >
Gap-Tooth Pike > wreck of the Halcyon > palace > the Lizard beacon > the Magpie > palace. Then free play:
fill the Rutter, finish the sets, earn titles, hunt Black Sorley. Data: `js/game/data/story.js`.

## Economy

- Merchants at sea sell at 60-76% of the London base price and pay 125-150% for English goods.
  Each region sells different goods. One haggle for each merchant.
- London prices drift by 0.8-1.25, react to news (one event at a time), and sag as you sell: `depth` units cost
  half of the price (floor 40%). The sag heals by 12% a day.
- Sinks: wages 0.5 a hand a day, food 2, water 1, repairs, upgrades, ships, insurance (5% of ship value).
- Nothing can be bought and sold for profit inside London; a test trades from bed for 40 days to prove it.

Best-effort trading by the test bot, five-day voyages:

| Ship, trade level | Merchants met | Profit |
|---|---|---|
| Balinger, 1 | 3 | about 120 |
| Hoy, 4 | 4 | about 730 |
| Flyboat, 8 | 5 | about 1,940 |
| Great galleon, 14 | 6 | about 3,750 |

Commissions add 70-1,650 each, library reports 45-290 each.

Pacing of a perfect robot, mean gold after voyages 1-6 (a person earns roughly half to two thirds of this):

| Career | 1 | 2 | 3 | 4 | 5 | 6 | Crowns a minute, voyages 1-12 |
|---|---|---|---|---|---|---|---|
| Adventure | 318 | 495 | 972 | 1,120 | 941 | 1,258 | 105 |
| Trade | 379 | 529 | 859 | 992 | 787 | 1,127 | 81 |
| Battle | 438 | 570 | 1,039 | 1,564 | 2,064 | 1,965 | 104 |

First upgrade (about 200 crowns) after voyage 1-3, first new ship after voyage 4-6. The three stay within 1.5x.
The quay offers to load English goods for a trade run (under 45% of the purse), so that the outward leg earns too.

## Ships

| Class | Price | Level | Hull | Speed | Hold | Crew | Guns | Stands |
|---|---|---|---|---|---|---|---|---|
| Balinger | 300 | 1 | 100 | 11.0 | 40 | 4-14 | 4 | 1 |
| Thames hoy | 1,250 | 2 | 115 | 10.6 | 85 | 4-14 | 4 | 2 |
| Pinnace | 2,600 | 4 | 120 | 14.6 | 60 | 6-24 | 8 | 3 |
| Flyboat | 4,400 | 6 | 160 | 11.8 | 190 | 8-28 | 8 | 3 |
| Armed barque | 5,200 | 7 | 210 | 13.0 | 120 | 12-48 | 14 | 4 |
| Race-built galleon | 11,500 | 10 | 300 | 13.8 | 140 | 22-80 | 24 | 4 |
| Great galleon | 17,500 | 13 | 420 | 12.0 | 300 | 32-120 | 32 | 5 |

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

A hostile pirate first comes close and speaks: fight, pay, a bluff with odds, or run. Until battle level 3 there is never
more than one about. Boarding is one panel with the odds, then the result.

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
every commission type, search areas, leads and sets, "Where next?", reload with pending choices, diversions, the quay,
rough water, pacing and career parity, length of the opening texts. `tests/e2e/play.mjs` plays through the real interface.
