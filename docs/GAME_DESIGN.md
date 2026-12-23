# Albion Tides: game design

A short-session exploration game about 1588 England. The player is a young captain with an
old ship, an uncle who is probably not drowned, and a debt of 500 crowns.

## Pillars

1. **Every sight is worth finding.** 31 real places with true coordinates and short, accurate lore.
2. **Every purchase is a decision.** Food, water and goods share one hold; a deeper hold is slower.
3. **Losing is a story, not an ending.** A beaten ship is towed home. The parish helps anyone who is broke.
4. **Short voyages.** At sea one real second is 0.02 days. London to Dover takes about 80 seconds in the first
   ship, and the player is at sea within three minutes. Early voyages take 3-7 minutes, mid-game voyages 8-15,
   because the goals lie farther out and there is more to do on the way.
   Tapping London on the chart offers two ways home: the helmsman sails there for nothing (touch the stick to take the wheel), or a
   pilot does it at once for a fee. The pilot takes less from a poor captain and brings food, so nobody is ever stuck at sea.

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
- **Leads.** Most sights end with a hook that rings the next one; following them reaches all 31.
- **Nine sets** of 3-4 sights: 150 crowns, 25 fame and a small lasting perk each. The Rutter shows outlines for the missing.
- **21 diversions** with one choice each and at most about 60 crowns; a race may be for a stake or for honour.
  Five belong to the Thames, so that the way home is not empty. None comes in the last 230 units before London.
- Rough water: regions are rated 1-5, ships stand 1-5, oak doubling adds half a grade. Too rough wears the hull (never below a
  quarter) and tires the crew; the player is told on the card, at the harbour, in the shipyard and on entering.
- Full sail in a strong wind and storms wear the canvas. Running aground hurts the hull and never the crew.

Data: `js/game/data/lore.js`, `diversions.js`, `seas.js`; rules in `js/game/explore.js`.

## Clock, calendar and wildlife

One clock (`state.day`, day 0 = 1 April 1588) drives the sea and the city: a day is 50 seconds at sea and 6 minutes on foot. The
tavern sells lodgings by the week or until a chosen month, so that every season can be reached. Rules: `js/game/calendar.js`, `nature.js`.

Ten living things are kept apart from the 31 sights, few on purpose. Each exists only in its real months and waters
(`js/game/data/wildlife.js`); it moves a little every five days and is ringed only when followed. Pay is 45-130 crowns at the Library.

| Creature | Where | Months | Source |
|---|---|---|---|
| Harbour porpoise | Thames Estuary | all year, best in spring and late summer | Marine Conservation Research |
| Puffin | Lundy, Flamborough, Farnes | April-July | Landmark Trust (Lundy) |
| Manx shearwater | Pembrokeshire, Lundy, by night | April-September | Landmark Trust (Lundy) |
| Thrift | Cornwall, Devon cliffs | April-July | The Wildlife Trusts |
| Basking shark | Cornwall, then Isle of Man | May-October | Shark Trust; the months at each place are a simplification |
| Sea-fire (Noctiluca) | Channel, by night | June-September | general knowledge, months not confirmed |
| Minke whale | Northumberland, then Whitby | June-October | Visit North Yorkshire (late summer and autumn, after herring); June-July is an estimate |
| Brent goose | Essex shore | October-March | Port of London Authority (winter visitor); exact months general knowledge |
| Grey seal pups | Farne Islands | October-December | National Trust (autumn); exact months general knowledge |
| Common dolphin | Western Channel | November-March | general knowledge, months not confirmed |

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

**The trade card keeps its promise.** The good it names is in stock with every merchant of that region at 54-64% of the
London price. A captain short of cash gets an advance from the guild with the card (up to 170 crowns + 70 a trade level,
from the second voyage, one at a time, no interest); the quay sheet takes it back on return.

Pacing of a perfect robot, mean gold after voyages 1-6 (from `npm test`):

| Career | 1 | 2 | 3 | 4 | 5 | 6 | Crowns a minute |
|---|---|---|---|---|---|---|---|
| Adventure | 312 | 664 | 812 | 1,032 | 875 | 899 | 101 |
| Trade | 401 | 638 | 803 | 992 | 1,024 | 1,398 | 93 |
| Battle | 438 | 629 | 844 | 1,366 | 1,790 | 1,857 | 110 |

Measured in the browser by `tests/e2e/play.mjs`, which steers, hails and fights through the interface. Three runs of six
voyages for each style; crowns earned in voyages 2-6 (purse and cargo at cost, plus what was spent on ships and
upgrades, less the advance):

| Style | Run A | Run B | Run C | Mean a voyage | Minutes a voyage | Crowns a minute |
|---|---|---|---|---|---|---|
| Story and exploring | 772 | 291 | 553 | 539 | 10.7 | 50 |
| Trade | 386 | 468 | 418 | 424 | 9.5 | 45 |
| Battle | 297 | 344 | 484 | 375 | 5.9 | 64 |

The best is 1.44 times the worst for each voyage and for each minute. Single runs differ more than careers do: one tow
home costs about a voyage's income. Run C was played with the present upgrade prices, A and B with 290-300 crowns.

First upgrade (from 340 crowns) after voyage 2, first new ship (hoy) after voyages 3-7; a fighter tends to wait longer.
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

"Level" is the highest of the three careers. The Magpie (chapter 11) wants an armed barque; the card, the harbour and the
story name the cheapest ship that is fit for a trip. The bot had her after about 130 minutes and saw the ending at about 150.
Four upgrades have three grades each.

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
rough water, pacing and career parity, length of the opening texts, the trade card's promise. `tests/e2e/play.mjs` plays through the real interface.
`tests/e2e/checks.mjs --port=N` runs 21 regression checks in the browser (reloads, touch, keyboard, storage, small screens).
