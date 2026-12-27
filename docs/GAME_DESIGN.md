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

## What the game says, and what it leaves out

Screens name things; they do not explain them. This holds for new text, too.

- No sheet tells how a rule works, what a choice is worth in numbers that the dice do not show, or when, where and with whom a thing would go better. The player finds that out by trying, and from what people say.
- A page that is not understood names one field of study, never the rank or the earlier pages that are missing.
- The little games say what is seen and heard. What it means shows in what happens next.
- The hints for a riddle narrow it down. The last one gives the way to the answer, never the answer itself. The answers stand in `?review` only.
- Controls are the exception: how to walk, steer and use the chart is said plainly, once.

## The loop

1. **Come home.** The quay sheet sells cargo, hands in drawings, claims commissions, hires, restocks and mends with one
   button ("Do it all") or line by line. Goods promised to a commission are kept.
2. **Where next?** Up to three ways to explore, and a line each for trade and battle. Each shows a hook, pay, days, minutes and risk. The chosen card is
   the followed goal: HUD, chart, minimap and beacon point to it. The journal and the chart can change it. The ship sails on while the chart lies open; every other sheet stops the clock.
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

Eleven living things (the herring gull came in version 0.5, as the easiest page of all) are kept apart from the 31 sights, few on purpose. Each exists only in its real months and waters
(`js/game/data/wildlife.js`); it moves a little every five days and is never ringed on the chart. Pay is 45-130 crowns at the Library.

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

## Dice, skills and temper (version 0.4)

What sets this game apart from the trading and sailing games it grew out of: **who your captain is decides what you can
find**, and every risky thing you try is one roll of a twenty-sided die that you can read before you throw it.
The models are tabletop role-playing (open dice, several ways through) and games about character (what you do changes
who you are, and acting against it costs you).

**A check** is d20 + skill + whatever helps or hinders, against a difficulty (DC). The choice shows the chance, the skill
and the DC. The card then shows the die and every part of the sum.

| Part | Rule |
|---|---|
| Skills | Lookout, Fieldcraft, Learning, Seamanship, Charm, Daring. Rank 0 to 6. Two points at the start, then one for every two career levels |
| Past | One of six. Gives ranks, and **two dice, keep the better** on choices that suit it |
| Companions | One to five people with names, see "The party". For each skill only the best of them counts, +1 in their own skill as a true friend. They like some choices and not others, and an unhappy one stays ashore |
| Conditions | Fog -4, storm -3, rain -2, darkness -2, calm sea +1 (Lookout and Fieldcraft at sea); storm -2 for Seamanship |
| Natural 20 and 1 | Always succeeds, always fails |

**Chance is controlled**, so that it surprises without being cruel:

- *Fortune* (at most 5, back to 2 when you leave London) rolls a failed die again, twice at most for one check. Earned by
  finds, by a natural 1, and by staying in character.
- After two failures running, the next roll gets +3. The very first roll of a new captain has two dice.
- A miss by 1 or 2 is a *near miss*, and adventures give part of the prize for it.
- Failure costs time, pride or a little gold. It never ends a story: there is always another way or another day.

**Temper.** Bold or careful, kind or hard, curious or shrewd. Marked choices move you. Three steps one way make a trait
(+2 to a skill). After that, a choice in character now and then earns Fortune, and one against it makes you *uneasy*:
-1 on every roll, up to -3, until you find something or spend a night at the tavern.

Old plain chances `p` became `DC = 22 - 20p`, so a captain with one or two points in the right place does as well as before.

## Adventures

Short stories: eleven in `js/game/data/adventures.js` (eight at landing places of the first chart, three met at sea), and six at the landing places of
the Norse Seas in `js/game/data/seas/north-adventures.js`. Each has two to four ways
through, with different skills, and ends that differ. They give clues, Fortune, gold, experience or a shipmate's trust.
Each is played once. A landing place with a story left in it shows it in gold at the top of its list.

## Hidden discoveries: the sealed pages

Seven things that a ship can sail straight past. None is marked on the chart. Each needs its **season, hour and weather**.
The captain notices one in passing when 10 + skill + 2 for each clue reaches its DC; otherwise the lookout only has a
feeling, and *Search the water* rolls for it. Clues (three each: what, where, when) come from old tales in the Library,
the tavern, adventures and failed attempts. With all three clues, in the right place and season, the weather soon turns kind.
Noticing is not enough: a choice of three approaches decides whether you see it properly. A failure leaves it for another day.

| Page | Where | When | Behind it |
|---|---|---|---|
| The Marsh Lanterns | Essex marshes | April to September, 9 pm to 5 am, not in rain | Will-o'-the-wisp, reported in English marshes and fens until they were drained |
| The Lifted Coast | off Hastings | June to August, by day, clear and calm | Superior mirage seen from Hastings on 26 July 1798 (Latham, Philosophical Transactions) |
| The Drowned Bells | off Dunwich | any day of rain or storm | The medieval port lost to the sea from 1286 on; the bells are a local legend |
| The Ring of Trees | Holme, Norfolk | November to February, mornings | The timber circle of 2049 BC, uncovered in 1998 ("Seahenge") |
| Saint Elmo's Fire | anywhere at sea | a storm by night | Glow of charged air at mastheads, known since antiquity |
| The Goose Tree | Pile of Foulders, Lancashire | October to March, by day | John Gerard's Herball, 1597: geese born from barnacles |
| The Northern Fires | north of 53.75 N | October to March, 8 pm to 5 am, clear | Northern lights |

Five of the ten wild creatures are **shy** (puffin 11, shearwater 12, dolphin 13, minke whale 13, basking shark 14): a poor
lookout sails past them, a good one sees them, and anybody may search. The other five show themselves to everyone.

## Knowledge (version 0.5)

**Seeing a thing is not the same as knowing it.** Every find has three levels, and what the captain has studied decides which one goes
on the page: the name, the description, the picture (a dotted outline, a half-drawn plate, the full plate), the pay and what it leads to.

| Level | Example, minke whale | Pay | Opens the next find |
|---|---|---|---|
| Seen | "A Breath and a Black Back" | 40% | No |
| Half known | "A Whale" | 70% | Usually |
| Rightly known | "Minke Whale" | 100% | Yes |

- Five fields: Natural history, Antiquities, Geography, Peoples and customs, Linguistics. Each has ranks 0 to 10. Half the rank, rounded up, is added to
  dice that use the field. Notes come from finds, from trying, and from lessons with Dr Bewick in the Library.
- Linguistics is the science of language: where words come from, how sounds change, old names, old hands and ciphers. Being able to speak a language is not a
  study: that is what languages are for.
- **Languages are learned one by one, by using them** (Latin, French, Flemish, Spanish, Danish, Cornish, Welsh; `data/speech.js`). Five levels, at 2, 6, 12,
  20 and 30 points. Hearing one is 1 point (once for each foreign ship, once a day on a Cornish or Welsh coast), a roll that uses it is 2 when won and 1
  when lost. Dr Bewick sells the first two levels of Latin and of any language that the captain has heard; the rest comes from talking. The level goes on
  the dice: haggling with foreign masters, asking the people beside a Cornish or Welsh find, old books, some adventures. From level 2 a foreign master
  tells the news. Griet interprets four languages. Each rank in Linguistics makes every language grow 10% faster, and does not speak a word of any.
- **How much it takes depends on how rare the thing is.** A gull is known at a glance; a minke whale takes 2 and 7. Where a creature or place lives in
  people's stories, *Peoples and customs* lowers the ranks: a sailor's name for a bird is a way in.
- At the find itself, two or three choices are one try each at knowing more: look for the marks that matter (the field), ask the oldest hand (people).
- Study later corrects the old page. The Library then pays the difference.
- A half-known page counts for most prerequisites. A few ask for the right name.

### Stars (version 0.6)

Every discovery has one to five stars (`js/game/data/stars.js`), and the stars say what it takes to understand it:

| Stars | What it takes | How many | Example |
|---|---|---|---|
| 1 | Nothing: known at a glance | 9 | The White Cliffs of Dover, a herring gull |
| 2 | A study. Without it you draw "some black birds" | 20 | A puffin, Natural history 3 |
| 3 | A study, and an earlier page to compare it with | 18 | A minke whale, Natural history 7 and a porpoise |
| 4 | Several studies and several earlier pages | 9 | A basking shark, Natural history 7, Geography 2, sea-fire and a porpoise |
| 5 | The same, and a place to solve | 1 | The Abbot's Sea-Clock |

- An earlier page is good enough when it is half understood. "A black and white bird" is not enough, "a kind of auk" is.
- Without the earlier page the best that can be had is "half understood": no roll and no doctor stands in for it. When the missing page
  is drawn, the old one makes sense by itself, and the Library pays the difference.
- The page says what is still missing, but a page that has not been found stays "a blank page: living things".
- Stars are shown only on what has been found, and in letters that ask for a find. The chart never shows them.
- The Library pays by the stars: 80% for one, 100%, 120%, 145% and 160% for five.
- Riddles, drawings and a landing place of their own belong to five stars only. The tests hold every discovery to this ladder.

**Nature keeps its secrets.** The game no longer says where or when anything lives. The calendar shows only what the captain has seen, the
Rutter has blank pages, and people talk: gossip in the tavern, a shipmate's remark, a turn of the month.

## Linked finds

Eight finds stay shut until others are drawn. When the last page needed comes in, a card lays the drawings side by side and lets the player
draw the conclusion.

| Find | Comes from | Behind it |
|---|---|---|
| The Roman Light of Dover | Reculver, Dover, Antiquities 2 | The Roman lighthouse inside Dover Castle |
| The King's Ship under the Grass | Orford, the adventure of the mounds, Antiquities 4 | Sutton Hoo, a ship burial of about 625. Tudor licences to dig for treasure in Suffolk are recorded |
| The Sea-Dragon in the Cliff | Lyme, a digger's bundle, Natural history 3 | Ichthyosaur; Mary Anning's find of 1811-12 |
| The Wood under the Waves | Dunwich, St Michael's Mount rightly known, Peoples 2 | The drowned forest at Borth |
| The Walls of Lyonesse | Tintagel, Land's End, Scilly, Peoples 4 | Field walls under the shallows between the Isles of Scilly |
| The Garefowl | Peel, a puffin, Natural history 4 | The great auk. A drawing of one on the Isle of Man was made by Daniel King in the 1650s |
| The Land under the German Ocean | The wood, the ring of trees, a long dredge | Doggerland |
| The Abbot's Sea-Clock | A long quest: Reculver, the Roman light, Antiquities 3, Geography 2 | Richard of Wallingford's clock at St Albans, from 1327, which showed the tide at London Bridge. That a second one stands under Binham is invented |

## Sealed letters

Eight letters each seek one find, and one long quest seeks the clock (`js/game/data/seeks.js`). A letter gives its first hint at once. Another line comes with every voyage, or
from Dr Bewick, or by thinking (a roll). The chart shows nothing: the player reads, and decides where to look.

## The sample quest: The Abbot's Sea-Clock

Five steps: a riddle answered with a page of the player's own Rutter; a search at that place; the name of a tower that fits a verse; a place
to walk through and solve; and the choice of whom to tell. The place is played like the classic slow puzzle games: walk from spot to spot, look closely, touch, listen.
Nothing is timed and nothing can be lost.

Under Binham Priory (closed in 1539) there are three locks, each with its answer somewhere else in the same place:

1. A gate opens to a tune. The tune is five holes in a gravestone, at three heights. The bells hang above their ropes, and size gives the pitch.
2. The clock needs its key. Prints in the dust tell which way the fiddler went, and that he did not come back. (A fiddler who vanished in a tunnel from Binham is a
   Norfolk legend; Fiddler's Hill near the village is named after him.)
3. The clock starts only from the night on which it stopped. The painted wall gives the moon's age, and the tide table from Reculver gives the hour:
   high water at 3 on the day of the new moon, and 48 minutes later each day. This is the old rule in the St Albans table for London Bridge ("flod at london brigge").

*Think it over* in the notebook rolls for one of three hints for each lock, from a nudge to the answer, and gets easier after each failure. So nobody is stuck for good.

Solving it gives a tide table that is a tool in the workshop, and the ending chosen changes Fame, gold or study.

## Workshop

Three branches of four tools (finding the way, hull and rig, field kit) and one of ships. Tools are bought once and stay whatever ship is sailed. They add to dice, to the ship, or
open finds: nobody gets the sea-dragon without a spade. The Surveyor is a ship for explorers.

## Trade and battle

Kept, but moved aside: "Where next?" shows up to three ways to explore, with one trade and one battle job on one line each under *On the side*.

## Story: The Albion Rutter (12 chapters)

Letter (under 50 words) > harbour > cast off > White Cliffs > Adventurers' Guild > first trade (120 crowns) > tavern >
Gap-Tooth Pike > wreck of the Halcyon > palace > the Lizard beacon > the Magpie > palace. Then free play:
fill the Rutter, finish the sets, earn titles, hunt Black Sorley. Data: `js/game/data/story.js`.

## Economy

- Merchants at sea sell at 60-76% of the London base price and pay 125-150% for English goods.
  Each region sells different goods. One haggle for each merchant.
- One market for every town since 1.33: it buys everything, sells its own goods, and can be haggled with and asked for news (once for each bargain of 10 days).
  London pays the London price for all goods. Another town asks 0.56 for its own goods, pays 1.5 for English goods that it wants (0.72 of that for others it wants), and for the rest
  0.62 if they are at home in its part of the world and 0.85 if they come from another, times the taste of the country.
- All prices drift by up to 13%, follow the year (food is dear before the harvest, coal in winter, fish in Lent, spices until the ships come home from India; six months later south of the line)
  and the news of the town. Year and news together stay between 0.5 and 1.8. A price sags as you sell: `depth` units cost half of it (floor 40%). London heals by 12% a day, other towns by 2.5%.
- Sinks: wages 0.5 a hand a day, food 2, water 1, repairs, upgrades, ships, insurance (5% of ship value).
- Nothing can be bought and sold again for profit in a town on the same day, with any skill; tests/market.test.mjs proves it for all of them, and another trades from bed in London for 40 days.

**Trade between foreign towns.** A store fills up again in 45 days, and a glut takes as long to go. Without that a shuttle between Copenhagen and Lübeck, six minutes long, earned four times what
any other trade did. Measured in 1.33 with 70 casks: 23 crowns a day there, 82 between London and Amsterdam, 86 between London and Lisbon.

**Stores.** The food and water that the quay suggests cover the way there and back, or the way out if the goal is in another sea. The length of a way comes from
`js/game/roads.js`, which was held against the helmsman's own ways for 3,600 trips (version 1.9.1): nine in ten are between 8% short and 21% long.
A ship with a big crew cannot carry more than 20 days, and Venice is 25 away: the quay then names a harbour to fill the casks in (`G.stopOver`). Venice without a stop
costs a captain about a third of the health, and one in twenty comes to the edge of death (simulated, 600 captains).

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

## A life (version 0.6)

The game goes on until the captain dies. Rules: `js/game/life.js`. Everything that can be changed: `js/game/data/life.js` and `TUNE.life`.

- **Age.** The captain begins at 20 to 25, by past. Time passes on every voyage; the ship then lies in dock (35 days, and 3 for each day at sea,
  at most 80); a season ashore takes three months. Years add to some skills and later take from others. From 45 every birthday is a save.
  In any other port she lies in dock too (10 days, and 3 for each day at sea, at most 45; not in Santiago, where nobody wants to be looked at for long),
  so that a captain who never goes home grows older as well. No wages are due for those weeks.
- **Health.** 10, more for some pasts and with levels, less for each scar. It comes back slowly: a point in ten days at sea, one in a week
  ashore, one a day with the sisters of St Bartholomew's for 3 crowns.
- **Wounds.** Splinters in a fight, boarding, lost fights, storms, falls. A choice that can cost health says how much before you take it.
- **Sickness.** Scurvy, ship's fever, the flux, marsh ague, lung fever, plague, wound fever. Each comes from something that the player can do
  something about: old food, a tired ship, stale water, the marshes in summer, winter storms, the city in a plague year (1592, 1593, 1603, 1609, 1625 and 1636, which are
  history), a deep wound. First a save to keep it off, then one save a day: so many good days and it is over, each bad day costs health.
- **Between life and death.** At no health: a d20 against 10, three good rolls before three bad ones. A 20 is up at once, a 1 counts twice.
  Fortune can be spent once. A shipmate aboard gives +2. Who comes back keeps a scar, which changes a skill or two and takes a point of health.
- **The last page.** Who the captain was, how the end came, eight numbers, the hardest find, the events year by year, and what was
  left undone. Of the finds, only those with five stars are told again (`TUNE.life.lastPageStars`): a long life has too many. The calendar and the Rutter keep them all. It is kept in the browser under "Past captains" (the last twelve), where the player can delete one or all; achievements stay. A captain who begins a new life starts from nothing; an heir does not (next section).
- Until the third chapter of the story nobody falls ill and nobody dies.
- Settings has a button that ends the life at once, for testing. `TUNE.life.testEnd = false` takes it away.

**How long is a life?** 120 simulated captains of each kind of play (`N` = 40 each): careful 57 voyages (about 9 hours), usual 72 (12 hours), bold 33 (5 hours) in the middle
of the field; one in ten lives twice as long. Fights kill about a third, ship's fever a third, old age 3 to 23%.
**And the far places?** The New World is in the game since version 0.7 (see below). The rest is not. With the same rules a captain of middling skill would come home from the
Antarctic ice or from a voyage round the world about once in 25 to 100: hard to do in one lifetime, and not impossible for one who prepares.

## Passing on the ship (version 1.26, the family since 1.28.1)

After the last page the player may choose somebody of the party to go on as captain, or begin a new life. Rules: `js/game/heirs.js`. Numbers: `TUNE.heirs`.

- **Who.** Everybody aboard who can stand. Children come first in the list. Somebody under 16 grows up first: the years pass, the ship waits in London, and whoever is not family leaves.
- **The family.** Whoever stays aboard is somebody else to the new captain: `kin` on the person is *sibling*, *parent*, *family* for all others, or *ward* when a companion took over. No `kin` means the captain's own child, so a widow who takes over keeps her children. Whoever married an earlier captain of the ship is not in her tavern again.
- **What stays with the ship.** The ship and her cargo, the Rutter, charts, tools, letters, the story, the company, debts, and the rest of the party. At sea the heir takes over where she lies, in the middle of an ocean too, with a little food, water and hull to go on with.
- **What passes in part.** Money: all of it to the family, 60% to a companion. Fame, trust of governments and patrons, levels, studies and languages: more to a child than to a companion, and more to whoever has sailed long. A quarrel with a government is half forgotten.
- **What ends.** The office, professions, honours of the nobles, achievements and the temper of the dead captain. The House goes on only in the family. An heir has their own age, skills, looks, languages and temper: what a companion liked in the captain is what they are.
- **Achievements** that an earlier captain of the same ship has earned are not earned again by the heir.
- **The next last page** tells only of the heir's own years. The calendar keeps everything.

## Tap and sail (version 0.6)

A tap on the chart sets a flag and draws the way there round the land. *Sail here* gives the wheel to the helmsman, who keeps to deep water, and stops at
the flag. Touching the stick takes the wheel back, and "Sail on to ..." gives it away again. In London the course is set before casting off.
The way is found on the grid of depths that the ship uses (`js/world/helm.js`), so there is a way to every piece of water. A point on land means the nearest water.

## The New World (version 0.7)

**Getting ready.** The chapter opens when Land's End and the Isles of Scilly are drawn and understood. It asks for St Michael's Mount as well, 12 pages,
Geography 4, the cross-staff, a ship that stands rough seas (a pinnace or better) and 40 days of food and water. The journal's "West" page keeps the list.

**The Horn of the Vinland Ship** (4 stars) is a relic on the Isle of Man. It is linked to Lindisfarne and Peel, and takes the digger's bundle and Peoples and customs 3.
Nobody needs it. With it: +1 on every roll of the way out (+2 when its page is fully understood), +1 on the way home, 15% less morale lost,
the best of two dice when the crew want to turn back, and a second way across, by Iceland, Greenland and Vinland, from April to August.

**The crossing** is told, one page of the journal for each leg (`data/west.js`): days pass, stores go down, things happen, and there is a roll to find the land at the end.
Until the open ocean the ship can turn back. Below that the crew decide. Every page is saved, so a reload goes on from it.

| 400 crossings each, played by machine, always taking the best odds | Arrives | Dies | The rest |
|---|---|---|---|
| South, no horn | 60% | 14% | turn back |
| South, no horn, weak skills | 32% | 24% | turn back |
| South, with the horn | 92% | 4% | turn back |
| South, with the horn, weak skills | 81% | 10% | turn back |
| North, with the horn | 96% | few | turn back |
| Home | 97% | few | towed in |

**The Caribbean** is a second chart in the same world (x = -20000). Seven finds lie on it; the eighth, Vinland, is only on the northern way.
Spanish patrols ask questions, turtle boats trade.

**Santiago de Cuba** has six houses and eight people. "Everybody knows you are English. Nobody has noticed officially." Trading, bragging and staying raise `west.watch`;
at 7 a guard stops the captain, who pays, talks, or goes over the wall. A gift to the Lieutenant buys a paper for 40 days. Limes, sleep and stores for the way home are here.

**Real:** the town (founded 1515, arms in 1522, sacked by the French in the 1550s); the hides sold to anybody who came, against the law; the house of Diego Velázquez with its gold furnace;
the ship burial at Balladoole; the Norse houses at L'Anse aux Meadows, from 1021; all eight finds, though nobody has proved where La Navidad stood.
Slavery was part of this town and the game says so: three of its people speak about it, and nobody can be bought or sold.
**Invented:** the horn (no horn was found at Balladoole), every person in Santiago, the forge and the tavern, the street plan, and the days of each leg, which are only roughly right.
The game year is about 1588, so the later fort, El Morro, is not there.

### The Caribbean, built out (version 1.9)

Four more places to go ashore, 28 more finds, and a quest with five stars. Getting there is as hard as before: the crossing and the horn are not touched, and nothing here helps with them.

**What each place is for.** Havana: three evenings with an engineer who has made his chain too short, and a water ditch with a leak that is a garden. Santo Domingo: Brother Tomás, who gives a word of Taíno a day and has a page that he cannot read; a day on the ward of the first hospital. Cartagena: an account of a ransom that has never added up, a cook who trades better than the captain, and a house where the drums are for the dead and for those who will not be there tomorrow. The Kalinago village: say who you are in the right order, open a canoe with hot stones, race it, and hear about the mountain that cooks.
**Finds.** 1 star: the Falling Stairs, Saba, the Giants' Marbles, the snow of Santa Marta, the flying fish. 2: the bearded trees, the Lantern of Maracaibo, the Stones with Faces, the end of the silver road, the scarlet ibis, the green turtle, the frigatebird. 3: the blue hole (after the Falling Stairs), the ball court (after the faces), Cubagua (after the silver road), Guanahaní (after El Yunque), Kick 'em Jenny (after the Pitons), La Isabela (after La Navidad), the sea wolf (after the manatee), the humpback (after the flying fish), the bee hummingbird (after the bearded trees), the painted ship of Mona, the green ray. 4: the City That Nobody Lost, the boiling lake, the Fountain of Youth, the governor's fleet of 1502. 5: the Cave Where the Sun Was Born.
**The friar's page.** A riddle (the Cave of the Circles), a search (the caves of Mona), a place on the chart (the Cape of Maisí), and then the cave of Patana before sunrise: five stones that ring in the order of a story, a gourd of water, two small brothers with tied hands, nine cups. It can be begun and ended in London or in Santo Domingo.

**Real:** Fray Ramón Pané and what he wrote down; the twins Boinayel and Márohu, Mácocael, Yaya's gourd, the children who became frogs; the finger drawings and "Plura fecit Deus" on Mona; the idol of Patana, lit by the sun on summer mornings and sawn into five pieces in 1915. Antonelli, the governor Tejeda and the water ditch in Havana. Drake's months in Santo Domingo and Cartagena in 1586, and the sums. The palenques, the towns of those who had run away. The great house, the hammocks, the pepper pot, the canoes and the two ways of speaking of the Kalinago. The stories of all 28 finds.
**Invented:** all the townspeople. The lost page, the brothers that turn, the nine cups, the bowl and the ringing order. Where the Governor's ships lie: nobody has found them. The pool of the Fountain of Youth is one of the healing holes of Andros. The canoe race. The Kalinago wear a plain tunic here, which is more than they would have worn. That they ate people was reported by those who wanted leave to enslave them, and nobody in the game says it as a fact.
**Handled with care:** slave ships landed in Cartagena and Havana, and the game says so. Nobody can be bought or sold; a captain can only help people to get away.
**Sources:** Pané's account in the life of Columbus by his son Ferdinand; Harrington, Cuba before Columbus (1921); the British Museum and University of Leicester work on Mona; UNESCO on Havana, Santo Domingo and Cartagena; Bigges on Drake's voyage; Breton's Carib dictionary (1665).

## West Africa, down to the Cape of Good Hope (version 1.10)

A map of its own, reached from the mouth of the Mediterranean by a small told voyage, and by nothing else. It is meant to be the easy one of the two.

**The passage.** Out: along the shore (about 12 days, past Cape Bojador) or by the islands (15 days, with stores in Madeira). Home: the Turn of the Sea from the north of the map (18 days), or by Saint Helena from the Cape (40 days, three landings), so that nobody has to sail the coast twice. It needs any ship above the smallest and food for 16 days. Rolls are lower, losses smaller, and a missed landfall gets easier each time.
In 60 robot voyages each, choosing the best roll on every page, every ship arrived on both ways out and on the way home; on the southern way to the New World without the horn it was 58%.

**What each place is for.** Ribeira Grande: water, cloth, and a woman who has never left the island and has the whole coast in her knots. Elmina: the gold market, the caster of proverbs in brass, and a castle with a cellar that nobody wants to talk about. Gwato: the pepper of Benin, the brass casters, the altar of the hand. Mpinda: a Christian kingdom with a school and a very long talk about a goat. Hoerikwa: a camp under Table Mountain with mat houses, a heap of stones and an old man's fire.
**Finds.** 1 star: the bank of Arguin, Fogo, the Skeleton Coast, the dune sea, Table Mountain, the jackass penguin. 2: the stone circles of the Gambia, the Lion Mountain, Mount Cameroon, the needle of Sao Tome, the valley of the Moon, Cape Cross, Saint Helena, the Cape of Good Hope, Yellala, the river horse, the grey parrot, the elephants in the surf, the quagga. 3: Cape Agulhas (after the Cape), the right whale (after the penguin), the white shark (after Cape Cross), the old walls of Eredo (after the Lion Mountain), the Magellanic Clouds, the plant with two leaves. 4: the gold wreck, the hairy people, the giant of the storm. 5: the First Mark.
**The First Mark.** A riddle (the rock of Yellala), a search (the painted hands), a name on the chart (the Bay of Still Water), and then a cave: paint in the order of a song, a moon of eight shells and a shadow of a stick that say when the sea goes home, and the oldest drawing in the world. It can be begun and ended in London or at Table Bay.

**Real:** the ways of the Portuguese (the volta do mar, Gil Eanes at Bojador in 1434), Drake's raid on Ribeira Grande in 1585, the castle of Elmina and Kwamena Ansa, the Richard of Arundel at Benin in 1588, the brass casters of Igun Street, the letters of the kings of Kongo, Almeida's death at Table Bay in 1510, the rock of Yellala with the names of Cao's men, the padrao of Cape Cross, the wreck of the Bom Jesus (1533, found 2008), Sungbo's Eredo, Hanno's "hairy people". Blombos Cave: the drawing of about 73,000 years, the cut ochre, the shell beads, the paint in abalone shells.
**Invented:** everybody ashore. That the cave was open in 1588, the old woman, the song, the room behind the water. The hands lie at Elands Bay; that an older mark is under them is invented. Distances on the map are drawn smaller than they are.
**Handled with care:** Ribeira Grande and Elmina lived on selling people, and the game says so in the mouths of those who live there. Nobody can be bought or sold. The Oba's stop to the sale of men, and King Afonso's letters against it, are told as well.
**Sources:** Hakluyt (Welsh's voyages to Benin); Pacheco Pereira's Esmeraldo; the Periplus of Hanno; Henshilwood and others in Nature (2018) and Science (2011).

## East Africa, Arabia, India, and the wind between them (version 1.11)

Africa is one map: a ship that has come down the west coast sails on round the Cape. Asia is a map of its own, over the monsoon sea; India is its western end.

**The crossing: people and timing.** The Atlantic is about endurance, West Africa is the gentle one, and this one asks two things that no ship's store sells. **Season:** the wind blows to India from April to September and back to Africa from November to March. In June and July it is so strong that the harbours of India are shut. The game's own words (route hints, journal, goals) never say that season or pilot matter, not even as "you can go without"; the player finds out. People on the quay do, and dhows, flags and drying sails show it. **Language:** pilots sit on a bench in every harbour. A captain without a word of Swahili or Arabic cannot hire a good one, only old Gomes, who has done it once and was seasick; each try teaches a little. With some words a real pilot comes aboard, and shouts his orders in his own language on the way. A captain who speaks well also notices who is lying.
**It never blocks.** Anybody may leave in any month, with nobody. In 40 robot voyages each, choosing the best roll on every page: a pilot whom one understands and the right wind, all arrived, in 17 days; the same pilot without a common word 22 days; alone 27; with a liar 30. Against the wind with a pilot 95% in 37 days; alone 70% in 43 days; along the coasts against the wind all of them, in 55. Those who do not arrive turn back, or are in danger of their lives.

**What each place is for.** Sofala: gold in a pan, and very little of it. Kilwa: a great town grown quiet, rhymes on its coins. Mombasa: a ship without a nail. Malindi: the pilots. Muscat: two forts, coffee, the short way over. Calicut: pepper and the Lord of the Sea. Goa: Lisbon in the sun, and an English Jesuit. Colombo: cinnamon, and a fort under siege from time to time.
**Finds of East Africa and Arabia (18).** 1 star: the Place of Thunder, the baobabs, the fort of Mozambique, the giant tortoise. 2: the pillar of Malindi, Husuni Kubwa, Karthala, the dragon trees of Socotra, Cape Guardafui, Bab el-Mandeb, Hormuz, the dugong. 3: the sewn ship, the dodo, the silent town of Gedi, the kamal. 4: the coelacanth, the egg of the elephant bird.
**Finds of India (19).** 1: Adam's Bridge, Cape Comorin, Diu, the peacock. 2: Adam's Peak, the Chinese nets of Cochin, the pearl banks, San Thome, Mahabalipuram, St Mary's Islands, the swimming elephants. 3: Konark, Elephanta, the blue whale, the turtles of Orissa, Roman gold at Muziris. 4: the tiger of the Sundarbans, the drowned city of Krishna, the stone of three languages.

**Real:** the two monsoons and their months; the pilot whom da Gama was given at Malindi in April 1498, 23 days to India, and his way back against the wind in three months, with more than thirty dead; the pillar of Malindi; Mir Ali Bey and the fall of Mombasa in 1589; the forts of Muscat (1586 to 1588); the siege of Colombo (1587 to 1588); Thomas Stephens, the English Jesuit in Goa; the sewn ships and the kamal; the Galle stone in Chinese, Tamil and Persian, set up by Zheng He in 1409 and found in 1911; the coelacanth, known to science since 1938; the dodo, first described by the Dutch in 1598.
**Invented:** all pilots, and nearly everybody ashore. The famous navigator Ibn Majid was not da Gama's pilot, and the real one's name is not known. That the Galle stone could be seen in 1590, that a captain sees a living elephant bird's egg, and the prices. Distances are drawn smaller than they are.
**Languages:** Swahili, Malayalam, Hindustani and Tamil are new, and Arabic is spoken on more coasts. Merchant ships under the flags of these coasts speak them, so that one can also learn at sea.

## Southeast Asia (version 1.12)

India and Southeast Asia are one map, called Asia, and a ship sails from Goa to the Spice Islands without a gate or a small game. **Malay** is the tongue of all its harbours: learned in one town, it helps in every other.

**What each place is for.** Malacca: where the winds meet, a black fortress, blades with a wave in them. Ayutthaya: canals, elephants, a brown river. Banten: pepper, a mosque with five roofs, a man with a box of shadows. Ternate: cloves, a sultan, and somebody who remembers Drake. Manila: silver from one side of the world, silk from the other.
**Finds (20).** 1 star: Krakatoa, the Dragon's Teeth, Tanah Lot, the fireflies. 2: the Shwedagon, Ha Long, Mayon, Kinabalu, the Banda Islands, the Cham towers, the proboscis monkey. 3: the underground river of Palawan, the oldest clove tree, the orang-utan, the wreck of the Flor de la Mar. 4: the dragon of Komodo, the birds of paradise, Angkor, the painted pig of Sulawesi. 5: Borobudur.
**The five-star quest: "The Mountain That Somebody Made".** Five hands on a palm leaf. A verse leads to the Shwedagon, a stone ship lies on a doorstep at Jepara, a second verse names the south shore of Java. On the hill: light a lamp before the right four of five figures, in the order in which one walks round a holy place; find the small bell and the hidden pictures; ring it at the one bell in seventy-two that the pictures describe.

**Real:** Borobudur, its 504 Buddhas and what their hands say on each side, its 72 pierced bells in rings of 32, 24 and 16, its hidden foot, and that it lay under ash and trees until 1814; Portuguese Malacca; Ayutthaya in the last year of King Maha Thammaracha; Drake at Ternate in 1579; Manila rebuilt after the fire of 1583; the wreck of the Flor de la Mar in 1511; the pig of Leang Tedongnge, among the oldest known pictures; the lake whose river runs backwards every summer.
**Invented:** everybody ashore, Mbah Sumi and her broom, the lamps, the marigolds, the small bell, and that a captain could see the wreck, the pig or Angkor in passing. In truth Angkor lies far up the Mekong and the lake; in the game a boat takes the captain there from the river's mouth. Distances are drawn smaller than they are.

## Northeast Asia (version 1.13)

China, Korea, Japan and the islands between them lie on the same map of Asia. **Chinese, Japanese and Korean** are three tongues that do not help one another; on the Lequios (Ryukyu) they understand Japanese.

**What each place is for.** Macau: a town that is allowed to be there, and nobody knows by whom. Moon Harbour: the one port of China that may send out ships. Naha: a small kingdom that is friends with everybody. Nagasaki: the Black Ship, once a year, and a town that has just changed its lord. Sakai: merchants, guns, and a very small room for tea. Busan: ginseng, warm floors, and a sea that has become too quiet.
**Finds (20).** 1 star: Mount Fuji, the red gate of Itsukushima, the cliffs of Taroko, the reef manta. 2: the Old Dragon's Head of the Great Wall, the divers of Jeju, the Kuanyin of Putuo, the whirlpools of Naruto, the Buddha of Kamakura, Matsushima, the red-crowned crane. 3: the tide of the Qiantang, the gunsmiths of Tanegashima, the firefly squid, the alligator of the Yangtze, the turtle ship. 4: the cat of Iriomote, the Khan's fleet, the steps of Yonaguni. 5: the room of Seokguram.
**The five-star quest: "The Flute That Calms Ten Thousand Waves".** Half a flute. A verse leads to the divers of Jeju, a king lies between rocks in the sea north of Busan, and somebody looks at him from the top of a mountain. There: wake the house by striking four instruments in the order that is cut into the flute; find the other half behind the one whom everybody looks at; turn a mirror to the right beast and the right morning.

**Real:** the grotto of Seokguram (finished about 774), its plan, its figures and its cracked capstone, and that it looks towards the winter sunrise and the sea; the underwater tomb of King Munmu, who wished to become a dragon, and the temple of Gameunsa with its hollow under the floor; the legend of the flute Manpasikjeok; that drum, wooden fish, cloud gong and bell call beasts, water creatures, birds and those below; the fleet of 1281 and its bombs, found off Takashima; Na Dae-yong's drawings of a turtle ship; Hideyoshi's order against the missionaries (1587) and his sword hunt (1588); Yuegang's licences for sea trade from 1567; the guns of Tanegashima in 1543; Sen no Rikyu's tea at Sakai.
**Invented:** everybody ashore, Beopjin and his chestnuts, the half flute, the verses, the mirror and the stone with twelve beasts, and that a captain could see any of it in passing. In truth the grotto had no court of instruments before its door. Whether people had a hand in the steps of Yonaguni is disputed, and most geologists say no. The firefly squid and the cat of Iriomote were known to those who lived there, long before they had a name in books. Distances are drawn smaller than they are.

## Oceania and the Pacific (version 1.15)

Oceania is a map of its own: nearly fifty islands and lands with their names, six harbours, 27 finds. Eleven ways lead to it, from it, and past it. Five little games are played on them, one for each way in which people really crossed that ocean. None of them is ever closed. The season and the language of the one who helps make them easier or harder, and the game never says so.

| Way | Game | What one has to see |
|---|---|---|
| Bering Strait, Asia and America, both ways | The ice | Clouds are bright above ice and dark above open water, so the sky is a chart |
| Philippine Sea, Asia and Guam, both ways | The path of the stars | The pilot sings a star. Steer for the one that he means, while it stands low |
| North Pacific and South Pacific, from Oceania to America | The staircase of the winds | Sail away from the warm until the west wind blows, stay there, and do not go on into the gales |
| Galleon Road, Humboldt Current, Pacific Ocean, from America to Oceania | The birds | Birds that sleep on land fly home in the evening and out in the morning. The others prove nothing |
| Arafura Sea and Torres Strait, Asia and New Guinea, both ways | The reef | Colours of the water, the tide, and the sun: in front of you it blinds you, so wait |

**What each harbour is for.** Humåtak: bowls on pillars, and a proa that is nearly as fast as its own rumour. Kealakekua: a wave for chiefs, and feathers. Matavai: a house full of stars. Muʻa: who drinks first. Ūawa: carving, and being asked who your mountain is. Hanuabada: pots, that sail away and come back as sago.
**Finds.** 1 star: Bora Bora, the Great Barrier Reef, Kīlauea, the Moeraki boulders, the kangaroo. 2: Milford Sound, Yasur, Ball's Pyramid, the House of Taga, the Haʻamonga, the Place of Refuge, the tiki of the Marquesas, the humpback whale, the coconut crab. 3: the stone money of Yap, Taputapuātea, the Wandjina, the stick chart, the eel farms of Budj Bim, the kiwi, the cassowary. 4: the kula ring, the kūmara, the living stones of Shark Bay, the Challenger Deep, the platypus. 5: Nan Madol.
**The five-star quest.** "The City That Came Through the Air": a verse about bowls leads to the House of Taga, an old woman at Lelu explains five signs, and at Nan Madol one asks before one goes in. Press the stones in the order in which the cup goes round, ending where it began; fetch the cup; let the beam float at the fifth knot while the sea is rising, with one step left; and ask.

**Real:** the star path and its songs; the birds, and that noddies, fairy terns and boobies sleep on land; ice blink and water sky; Urdaneta's way back of 1565, and the galleons from Acapulco, which called at Humåtak; Magellan's ninety-nine days; Cavendish's Desire; Torres in 1606; the hiri from Hanuabada; the haʻa of the kava circle; latte, stone money, the kula; the American name of the kūmara; Nan Madol, its basalt and its eel, and that people still ask first.
**Early or invented:** nearly everybody ashore, and what they say. In 1590 no European knew most of these islands, Torres had not sailed yet, and nobody had gone through the Bering Strait in a large ship, which happened only in 1648. The names of countries that came later stand on the chart where a player needs them. The hiri, the wooden houses of refuge and parts of the tapa and carving are told as they were seen later. Of Nan Madol we have invented the signs, the cord and the beam. Distances are drawn smaller than they are.

## Antarctica (version 1.16)

An empty page: the coast, the shelves of ice, the islands, and nothing else. There is no town, no find and no other ship. The way there is the Drake Passage, from Cape Horn, both ways.

- **The little game:** six waves. A long one is for running, a steep one for the shoulder, a breaking one for lying to. A wrong answer costs hull and days. A sound ship always arrives; one that was in a bad state before may have to turn round, and can try again. Season and language make the waves easier or harder to read, and the game never says so.
- **Real:** the coast, the ice shelves, the drift to the east, Sarmiento's settlers in the Strait of Magellan. **Invented:** Inés, that one of them guides ships south, and that anybody of 1588 got there. The names of the seas are mostly later ones.

## North and South America (version 1.14)

America is one map, with the Caribbean in the middle of it. A ship can sail from Labrador round Cape Horn to California. The short way to the other ocean leads over the Isthmus of Panama, where the ship is carried across the hills in pieces, in a small game of its own. **Algonquian, Nahuatl, Quechua and Tupi** are new; Spanish is understood in most harbours.

**What each place is for.** Saint John's: cod, and a judge who was simply the first to arrive. Tadoussac: canoes sewn from bark, kettles for furs. Croatoan: Manteo, and people whom everybody at home thinks lost. Veracruz: bronze rings, chocolate, riddles. Acapulco: once a year the richest ship in the world. Panama: silver, mud and mules. Lima: covered ladies, and somebody who reads knots. Buenos Aires: a shop that is always shut, and sells everything. Rio: a chief who sits as his fathers sat. Salvador: two towns, one above the other, and the drums.
**Finds in the north (22).** 1 star: the icebergs, Percé Rock, the redwoods, Orizaba, the horseshoe crab. 2: Manhattan, Red Bay, the Bay of Fundy, Tulum, the arch of Cabo San Lucas, the great auk, the sea otter. 3: Drake's New Albion, the mouth of the Mississippi, the Golden Gate, an Olmec head, the grey whale, the monarch butterfly. 4: the word on the post at Roanoke, El Tajín, the buried houses of Ozette. 5: Chichén Itzá.
**Finds in the south (21).** 1 star: the mouth of the Amazon, the Sugarloaf, Chimborazo, the Magellanic penguin. 2: the Candelabra of Paracas, Chan Chan, the Lençóis, the fires of Tierra del Fuego, the glacier Pius XI, Balboa's shore, the marine iguana, the condor. 3: Port Famine, Cape Horn, the skin of the giant sloth, the giant tortoise, the pink dolphin. 4: Easter Island, the lines of Nazca, the Chinchorro mummies. 5: Machu Picchu.
**The five-star quests.** "The Night the Snake Comes Down": a Maya calendar that has lost a day, a town with a lamp in two windows, a port on a round island. On the square: answer four stones with the right noise, read the number in the ball court, set two wheels in the tower, and watch the right side of the stair. "The Knots That Remember": three cords of a khipu. The page of the Candlestick leads to the shore below Nazca, and a llama has the last cord. Above the bend of the river: open the sluices in the order of the song, add up the cords, and stand where the sun comes in.

**Real:** the serpent of light on the north stair of El Castillo about the equinox, its 91 steps on four sides, the ball court and the round tower; the 260 days of the Maya count; Machu Picchu, its fountains, and the window of the round tower through which the sun of the June solstice falls along the edge of the rock; the khipu, with units, tens and hundreds by the place of the knot; Drake's five weeks in California in 1579; Croatoan, and the word that John White found in August 1590; the Basque whalers of Red Bay; Sarmiento's town in the Strait, of which nearly everybody starved; the house of Ozette under its landslide; the Chinchorro, who kept their dead two thousand years before Egypt; the Cimarrons of Panama, and Balboa's ships carried over the hills in 1517.
**Invented:** nearly everybody ashore, the calendar without its day, the three cords and the llama, the sluices, the two wheels, the stones that answer; that the lost colony was at Croatoan in 1589 (a good guess); that a whole ship goes over the Isthmus with everything in it. That a captain could see Nazca, Machu Picchu, El Tajín, Ozette's houses or the mummies in passing: most lie inland or under the ground, and were found by scholars much later. The hoist of Salvador, the ribbons and the rules of mate are a little early. Distances are drawn smaller than they are.

## The great rivers (version 1.24)

Seventeen rivers can be sailed from the sea to a place where a ship has to stop: the Amazon with the Black River, Orinoco, Mississippi, Saint Lawrence, Paraná, Nile, Danube, Rhine, Niger, Zambezi, Yellow River, Yangtze, Mekong, Irrawaddy, Ganges and Indus. Some hundred others are only drawn on the chart. A current runs against the ship, half as strong again in the months of flood. A little way up, the water is sweet and the casks fill by themselves. Nothing in the game explains either.

Real: the courses (Natural Earth), the months of flood, the colours, the finds. The Yellow River runs to the sea in the south, through the bed of the Huai, as it did from 1494 to 1855; a modern map shows it in the north. The sphinx stands in sand to its neck, as it did then.

Invented or bent: the width of the rivers; a sea ship on the upper Yellow River, the Ganges or the Danube; the bronze of Igbo-Ukwu is found in 1588 (in life 1938) and Mohenjo-daro is recognised (in life 1921); Longmen, Iguazú and the sphinx stand on the bank of the river, though they lie some way from it.

## Amsterdam (version 0.9)

**Why go.** The Open Compass buys copies of your pages (30% of the Library's price, 60% for the New World). You keep the page and the Library still pays. At 5, 12 and 24 true coasts there is a present: a sheet that marks two finds, a pilot-book (+1 on Geography rolls, and you see farther), and your name on the title page.
**Finds.** Eight, on the star ladder: Brill and Muiden 1, Urk and the spoonbills 2, the Wadden Sea, Brittenburg and the Mermaid of Edam 3, the tower of Koudekerke 4. No 5: there is one long riddle in the game, and it is in England.
**Trade.** One weigh house. Cheese, linen and charts go to London; beer, cloth, pewter and books come from it.

**Real:** the piles and the harbour gate, the weigh house on the Dam, the Old Church with its captains' gravestones and the town-paid organ, the taking of Brill in 1572 and its English garrison from 1585, the ruin off Katwijk seen at low water in the 16th century, the legends of Edam (1403), Urk and Koudekerke, Waghenaer's pilot-book of 1584, the windmill sawyer of Uitgeest.
**Invented:** Geertrui Pauwels and the Open Compass, the Dry Herring, Mayken Verhulst's story, all the townspeople, the pile money's price, and both sealed letters. The town is a small model of the real one, not a map of it.

## The Norse Seas (version 1.0)

The sea from the Hebrides to the Skaw and from the Elbe to the Faroes. Three cities: Edinburgh (still in English waters), Bergen and Hamburg.

**Finds.** Twenty-two, on the star ladder. 1: Staffa, Kirkwall, the Skaw, Heligoland, the Pulpit. 2: Callanish, St Kilda, Brodgar, Mousa, Folgefonna, the amber shore, the bonxie, the sea eagle. 3: the Swelkie (after Portland Race), Urnes (after Lindisfarne), Rungholt (after Dunwich), Kirkjubøur (after Kirkwall), the grampus (after the porpoise), the simmer dim (June and July, at night, after Mousa), and the wreck of El Gran Grifón (after Mousa and the Farne Islands, and not before the end of September 1588, when it happened). 4: the pirates' steeple of Marienhafe (after Heligoland and Rungholt). 5: Maeshowe.
**Letters.** Paid by the Hour of Darkness (the simmer dim), The Mast that Rang (Marienhafe).
**Few animals.** Three, each where and when it can be seen: orcas off Shetland from May to August and off Norway in winter, great skuas from April to August, sea eagles all year.

**Real:** the places, their dates and their stories: the melodious cave and the visit of 1772, the murder of Earl Magnus and the skull found in 1919, the lights of the Skaw of 1560, the white cliff of Heligoland that was quarried and fell in 1711, the seven parishes under the ice, the mill Grotti, the north wall of Urnes, the flood of 1362 and the pig in bed, the unfinished cathedral of Kirkjubøur, the two pairs of lovers in the tower of Mousa, the 300 guests of Fair Isle and Juan Gómez de Medina, the Likedeelers at Marienhafe and the masts full of gold (a legend), the Dutch herring fleet in Bressay Sound.
**Invented:** all the townspeople, the wind-seller's prices, the drying bird that is as hard as a shoe, the fourth mast in the steeple, both letters, and what everybody says. The Swelkie is drawn as a neat whirlpool. The Skaw of 1588 had a light, but nobody knows exactly what it looked like.
**The second long riddle: the House of the Shortest Day (five stars).** Dr Bewick gives the letter to a captain with Brodgar and Mousa in the Rutter, Antiquities 3 and Linguistics 2. A rhyme (Brodgar), a search (a carved stick at Mousa), a harbour (Hamnavoe), then the inside of the howe of Maeshowe: a chest with three rings (twig runes spell S, O, L), a mirror (the treasure is "in the north-west" and "high up", and the passage looks at the midwinter sunset, so the left cell is the north-west one), and the door.
**Real there:** the room, its three cells and its passage to the midwinter sunset, the Norse break-in through the roof about 1153, the dragon, the boast of the treasure in the north-west, Hakon who carried it off, "carved high up", and twig runes with three families counted from the last. **Invented there:** the chest, the mirror, the faint runes, the stick, and that a mirror could bring the light in out of season. The wall texts are free versions, drawn in the younger futhark; they are not copies of the real ones.
**Sources:** Historic Environment Scotland and the UNESCO lists (Orkney, St Kilda, Urnes, the Wadden Sea), Orkneyinga saga, Egil's saga, Snorri's Edda, Colin Martin on El Gran Grifón, Andreas Busch and the Nordfriisk Instituut on Rungholt, NatureScot and the Shetland Amenity Trust on orcas, skuas and the simmer dim.

**Aberdeen** (added in 1.1.4) is the fourth town of this sea. St Nicholas with its lead spire and its great bell, King's College with its stone crown, the fishermen of Futty and their forbidden words, the salmon and the
knitted stockings are real. So is the goose: Hector Boece, first principal of the college, wrote in 1527 of geese that grow in driftwood. A captain whose page of the brent goose is
understood can show it to the regent. That apprentices had salmon limited in their contracts is an old joke told of many towns, and no such contract is known.

**The six adventures ashore.** Every person in them is invented. What is behind them:

- *Three knots of wind*: women who sold winds to sailors, on a knotted string, are told of all over the north. The best known one lived above Stromness (Hamnavoe), two centuries after the game.
- *Five hundred ships and a stocking*: the Dutch herring fleet met in Bressay Sound every June, and knitted stockings were what the Shetlanders sold there. That a family could be known by its pattern is a story of the knitting coasts, not a proven custom.
- *The parliament of one sheep*: the Faroese parliament met on Tinganes, and the oldest law of the islands, the Sheep Letter of 1298, is about sheep.
- *The arm of Saint Swithun*: Stavanger's cathedral was his, and a list of 1517 names a piece of his arm there. It was long thought to have been melted down with the rest at the Reformation, but archaeologists found what may be parts of its shrine in the cellar of the cathedral (sciencenorway.no), which suggests that somebody hid it. In the game, the old bakehouse is invented. His wish to lie out in the rain is his English legend.
- *The women in masks*: the women of Fanø did the farming and wore masks against sun and sand.
- *The last pirate of Neuwerk*: the tower was built by Hamburg about 1310. Störtebeker was beheaded in Hamburg in 1401, and he is still sung about.

## The Baltic (version 1.1)

The sea from the Skaw to Narva. Six cities: Copenhagen, Lübeck, Danzig, Visby, Stockholm and, since 1.1.3, Reval. A new language, Swedish.

**What each city is for.** Copenhagen: the Sound toll, which one can pay or talk down, and a King of eleven who pays for true stories. He asks for a kind of find, and three pages of the Rutter are offered. After 2, 4 and 7 good answers he gives a pass (no more toll), a letter to Tycho Brahe, and a faster mizzen. Lübeck: the Dance of Death, where a steady captain gets a second life, once, and planks of the great Eagle. Danzig: the amber turner, whose three stones can be told apart, and who cuts one of three things from yours. Visby: a hoard in a turnip field, and what to do with it. Stockholm: Saint George and the Dragon, and a clerk who wants to hear of runes; 1, 3 and 5 places give a lesson, a rune-staff and one's name in stone. Reval: the apothecary asks after beasts, and gives a case after three; the Black Heads shoot at a wooden parrot from April to August; an old man comes out of the lake and asks whether the town is ready, and the right answer is no; the altar in the Holy Ghost pays a captain who has seen the painting in Lübeck and the dragon in Stockholm, all three by Bernt Notke.
**Gifts** (`data/gifts.js`) are things that cannot be bought. They work like tools.
**Finds.** Twenty-five, on the star ladder. 1: Kronborg, Møn, Hammershus, Kalmar, Saint Olaf's spire. 2: the Kullen, the picture stones, the amber shore, the stone men of Fårö, Narva, the swimming elk. 3: Uraniborg and Jussarö (after the Kullen), Ale's Stones (after the picture stones), the Blue Maiden (after the stone men), Vineta (after Dunwich), the harbour that walked away (after Reculver), the walking sands (after the Goodwins), the long-tailed duck (after the brent goose), and the road across the ice (January to March, after the harbour). 4: Frauenburg (after Uraniborg and the amber shore), and three that two pages open together: Arkona, the Gribshund, the crater of Kaali. 5: Stjerneborg.
**The Star that Was Not There.** The second quest with riddles. It needs Uraniborg, Frauenburg, geography 4, antiquities 2 and the King's letter. Its sum is a real one: a star's highest and lowest place give the height of the Pole and its distance from it. Tycho's star of 1572 (62 degrees above the equator of the sky) seen from Hven (56 degrees north) stands at 84 and at 28.

**Real:** the places and their stories. Christian IV was eleven when he became king in 1588, drew ships and loved forges. The toll of 1429 to 1857, Hven, Uraniborg, Stjerneborg, Jepp the dwarf and Sophie Brahe, Elias Olsen's journey to Frauenburg in 1584 for the three sticks of Copernicus. The Dance of Death by Bernt Notke (1463, repainted in 1701, burnt in 1942) and his Saint George in Stockholm. The Adler von Lübeck, broken up in 1588. The clock of Danzig, the seven hundred hoards of Gotland, Valdemar at Visby in 1361, the runes of Johannes Bureus, the wreck of 1495 with the monster's head raised in 2015, the crater of Kaali, the land that rises in the Bothnian Sea, the iron of Jussarö that turns compasses, the post road over the ice of the Åland Sea. In Reval: the apothecary's shop and the family Burchart, the Black Heads and their parrot, Old Thomas, Balthasar Russow and his chronicle, Notke's altar of 1483, Ivo Schenkenberg, and the sieges of 1571 and 1577. The old man of Lake Ülemiste and Mart's almond bread are legends.
**Invented:** all the townspeople except the King, Tycho Brahe, his sister, Jepp, Bureus, Burchart and Russow, and everything that these say. The locks of Stjerneborg, the letter, the canon's sums in the window-sill, and all the gifts. Vineta is a legend. Bureus was in fact twenty, and began with the runes a few years later.
**Sources:** the UNESCO lists (Kronborg, Lübeck, Visby, the Curonian Spit), Tycho Brahe's Astronomiae Instauratae Mechanica, the Tycho Brahe Museum on Ven, the National Museum of Denmark and Blekinge Museum on the Gribshund, the Swedish History Museum on hoards and picture stones, Saxo Grammaticus on Arkona, Olaus Magnus on the ice roads, HELCOM on the long-tailed duck.

## The Middle Sea (version 1.2)

The sea from the Pillars of Hercules to Jaffa and the Bosphorus. Since 1.7 it is on the same map as England: the ship sails round Finisterre and through the Strait. Four cities: Venice, Constantinople, Alexandria and Algiers. New languages: Italian, Greek, Turkish, Arabic, and Sabir, the harbour talk that everybody spoke badly and understood. The land is dry (`dry` in CHARTS): olives, cypresses, stubble, flat roofs in the south.

**What each city is for.** Venice: the list of the Seven Wonders, with a prize at 2, 4 and 6 finds, and two lenses that make a telescope twenty years too early (the full one in front, the hollow one at the eye). The Lion's Mouth takes slips about other people, and remembers. Constantinople: a letter from the English ambassador, three evenings at a star-shed with a girl who measures, the shadow theatre, the bath, and Hagia Sophia across the water. Alexandria: a pillar that is not Pompey's, dives to the stones of the Pharos, a pigeon to Cairo, a boat up the Nile. Algiers: captives with names who can be bought free, a Cornishman with a red ship who misses his mother, and a pass that corsairs respect: 40 crowns with the ambassador's letter, 190 without.
**Corsairs** (`pirate` in the pack) have a flag, names and words of their own. A captive freed can save the captain's life once: somebody is praying for him.
**Finds.** Thirty-four, on the star ladder. 1: Gibraltar, Stromboli, Malta, the rock of Aphrodite. 2: the Lantern of Genoa, Scylla, the Blue Grotto, Sunium, Athos, Andromeda's rock, Leptis, the flamingo. 3: Baiae and Santorini (after Stromboli), the nuraghe (after Malta), Delos and the ship road of Corinth (after Sunium), Carthage (after Gibraltar), Delphi (after Athos), the loggerhead (after Delos), the monk seal (after the Blue Grotto), the road of the storks (after the flamingo), and three linked finds: the marriage of the sea and the Fata Morgana. 4: Troy, the Labyrinth, and the bronze wheels off Antikythera. 5: the Sunken Palace and the Seven Wonders (see below).
**Few animals.** Four, each in its season: flamingos in the Camargue in summer and at Tunis in winter, loggerheads on Zante from June to August by night, monk seals in sea caves, storks over the Bosphorus and the Strait when they travel.
**Fish from the Cellar.** The quest of the Sunken Palace. A riddle (Andromeda), a search (the papers of Pierre Gilles on Djerba), a door (the house behind Hagia Sophia with a cat on its step), and then the cistern itself, by boat: chains with the signs of sun, stag and eagle, a crank under the Medusa who lies on her head, and two wheels with letters that can only be read in the water.

**Real:** the places, their dates and stories. The Fondaco, the quarantine and the health passes of Venice, the Bocca di Leone, the marriage of the sea on Ascension Day. William Harborne's trading rights of 1580 and Edward Barton, his successor at Constantinople; the observatory of Taqi ad-Din at Galata, pulled down in 1580; Hero of Alexandria's tricks; the column that Diocletian was given in 298, and that every traveller called Pompey's; the corsairs of Algiers and their European captains; the captives and those who collected money for them. The Basilica Cistern of Justinian (about 532), its 336 columns, the two heads of Medusa, one upside down and one on its side, and Pierre Gilles, who was rowed through it about 1550 after he saw people buying fish from their cellars. The Antikythera wreck, found by sponge divers in 1900. The tideless reefs, the winds and the seasons of the animals.
**Invented:** all the townspeople except Barton, and what they all say. The locks of the cistern, the chains, the letters on the columns, and that the Zeus of Olympia left a trace there: he was indeed taken to the palace of Lausus in Constantinople, and burnt in 475. In 1589 nobody had raised the wheels of Antikythera, dived to the Pharos, or dug at Troy, Knossos, Olympia or Santorini; the captain sees a little more than anybody could. The Medusa heads were under mud until 1987. The telescope is twenty years early, and is explained away.
**Sources:** the UNESCO lists (Venice, Istanbul, Delos, Delphi, Olympia, Leptis Magna, Su Nuraxi, Valletta, the Casbah of Algiers), Pierre Gilles, De topographia Constantinopoleos (1561), Braudel's The Mediterranean, Hakluyt on Harborne and Barton, the National Archaeological Museum in Athens on Antikythera, the Centre d'Études Alexandrines on the Pharos, IUCN on the monk seal and the loggerhead.

### Livorno and Ragusa (version 1.3)

Two cities where the chart was emptiest, with eight finds. **Livorno** is about new things: a free port drawn with a ruler, and Galileo, twenty-five years old, who asks two questions that can be thought out (both balls land together; the wide and the small swing take the same time). Three rowers can be paid free. The third is the father of Yunes in Algiers, who then has something to say. **Ragusa** is about judgement: three cases before a Rector who rules for one month, where no answer is wrong and each gives something else, and a garden where a seed needs two months of the calendar. In this game nobody can be bought or sold, only set free.

**Real:** Livorno as the new town of the Medici, the landing of Christina of Lorraine in April 1589, the English ship Swallow of 1573, rowers with small shops and knitting, Galileo's first post at Pisa in 1589, his poem against the gown and his lectures on the size of Dante's Hell (1588). In Ragusa: the Rector's month, "Obliti privatorum publica curate", the words over the customs house, Orlando's forearm as the ell, the Franciscan pharmacy of 1317, the quarantine of 1377, the law of 1416 against the trade in people, the foundling wheel of 1432, Richard the Lionheart and Lokrum in 1192, the garden at Trsteno, Marija Gundulić Gozze's defence of women in her husband's book. The stories of all eight finds.

**Moved or invented:** all other people; the talks with Galileo; the drop from a tower is told by his pupil Viviani and may never have happened, here it is a church scaffold in Livorno; the lamp is told of Pisa. The three cases. Pisa stands on the coast, and Our Lady of the Rocks at the mouth of its bay, where a ship can come. The couple on the couch of Populonia is from Cerveteri. The flags are simplified. The Middle Sea now has five kinds of animals, one more than before.

## The Seven Wonders, and the assayer (version 1.18)

Seven places with five stars, each with a riddle out of its own history. The last stage of each has **two right answers**. Both open the page; only the second gives an old thing with a black bead in it. The game never says that something was missed. Whoever has not got the thing can go in again, and is not paid twice.

| Place | First lock | Last lock: the plain answer, and the other one |
|---|---|---|
| Rhodes, the pit where the Colossus was cast | His height, from his foot | The horses of the Sun: as they rise, or as they swim home |
| Halicarnassus, under the bean field | Which master carved which side | What the Queen gave the King: the crown, or the cup she drank him from |
| Ephesus, under the frog pond | The six Ephesian words | The sand sacks of Chersiphron, or put out the lamps and sleep |
| Olympia, the workshop of Pheidias | The sacred truce: every fourth year, full moon | Zeus with his staff, or with an open hand, for the lightning |
| Alexandria, under the fort | Two mirrors | Whose light: the King's name on the plaster, or the builder's under it |
| Memphis, inside the great pyramid | Its height, by the slope of the builders | South to Orion, or north to the old pole star, Thuban |
| Babylon, the garden under a mound | A hundred, written in sixties | The seven colours by the tower, or by the days of the week |

Everything is in `js/game/data/seas/med-wonders.js` (words and answers) and `js/site/wonders.js` (shapes). **Tamsin Vane**, Assayer to the Mint, takes the back room of the Library in London after the first old thing. With the seventh she opens the strange road: the flag `strange` holds the day, `strangeHow` the choice (0 bold, 1 curious, 2 careful). **Nothing hangs on these flags yet**: what comes after is a plan only (`js/game/strange.js`, `js/game/data/strange.js`).

**Real:** Chares of Lindos and the seventy cubits; the names of the four horses, and the golden cup in which Helios sails home; the four sculptors and Artemisia, who is said to have drunk the ashes of Mausolus; the Ephesia Grammata, the sandbags and the dream of Chersiphron (Pliny); the workshop of Pheidias at Olympia, and the lightning that answered him (Pausanias); Sostratos of Knidos, whose name came out from under the King's plaster (Lucian); 280 cubits, 440 cubits and the slope of the great pyramid, its two shafts to the north and south sky, Thuban as pole star; the sixties of Babylon and the planets of the days.
**Invented:** that anything of these rooms was left in 1589, all the locks, the notes on the walls, the seven things and their beads, and Tamsin Vane. No one has found the Hanging Gardens; here a part of them was carried west, to the Gulf of Alexandretta. The colours of the seven steps differ from source to source.

## Patrons (version 1.19)
Hard discoveries cost money and ships. Four nobles and four merchants pay for them. Rules: `js/game/patrons.js`; people: `js/game/data/patrons.js`; numbers: `TUNE.patrons`; the tab "Standing" of the Party sheet: `js/ui/standing.js`.

- **Who.** Nobles: George Clifford, Earl of Cumberland (London), Diane de France, Duchess of Angoulême (Paris), Dona Catarina, Duchess of Braganza (Lisbon), Ferdinando I de' Medici (Livorno). Merchants: William Sanderson (London), Reynier Pauw (Amsterdam), Giacomo Ragazzoni (Venice), Naya Sukezaemon (Sakai). They pay from chapter 5 of the story on.
- **The first talk.** A noble receives a captain with enough fame, or with an honour from another noble. Anybody else rolls. A merchant hears one of three pitches; each merchant has one that suits, and the result decides how large a share the merchant wants for the money (15, 25 or 35 parts in a hundred).
- **A venture.** One at a time, for one patron. Up to three are offered: finds with three stars or more, a sealed letter in hand, linked pages that have opened, or the first crossing of an ocean. Patrons lean towards what they like and the sea they live on. They give money, or lend a ship that is better than the captain's own. The own ship waits in their town, exactly as it was. A lent ship cannot be sold or rebuilt, but can be bought when the venture is done.
- **Coming back.** 240 days, or 420 beyond Europe. Late means half the thanks. A page that is not understood at all has to be understood first. Giving up costs trust and most of the money. 240 days after the last day a lent ship is fetched home.
- **Nobles** give fame and trust. Trust also grows, a little and once a month, from the story of an old find. At trust 8 comes an honour, after about three or four ventures. With the first one the captain founds a House: arms, up to three people in the household (each a small perk), later a seat, and with two honours and trust 16 in all a barony, named after the hardest place on the captain's own pages.
- **Merchants** give gold, and put money in the till of a company. The till pays for agents: go to a town and open a house there from the journal. Agents earn by distance, every thirty days, with some good and bad luck. What has been earned can be shared out by the shares; the partners' own money stays in the business. A company worth 1,500, 5,000 (two partners) and 12,000 (three partners) rises in rank and gives slightly better prices. It is kept light on purpose: no prices to watch, no ships to manage.
- **What the game leaves unsaid.** Which pitch suits whom, what a patron likes, what trust is worth, and what comes at which trust.

**Real:** the eight people, what they traded or paid for, Sanderson and the voyages of John Davis and the great globe, Cumberland's ships, the Duchess who brought two kings together, the claim of the Duchess of Braganza, the Grand Duke who had been a cardinal and built Livorno, the Order of Saint Stephen, the Order of Saint Michael, Pauw's trade in timber, salt and grain and the later Compagnie van Verre, the Luzon jars of Sukezaemon.
**Invented:** all that they say, their ships' names in this use, that any of them paid for this captain, and the honour from the House of Braganza. Ragazzoni's years in London and at Constantinople are told from memory of the literature and were not checked against a source. Sukezaemon sailed to Luzon a few years later than the game begins.

For other parts of the game: `G.company()` (null, or name, value, rank, till, stake, posts), `G.isHonoured(patronId)`, `G.styling()`, `G.onLoan()`.

## The Black Sea (version 1.7.1)

From the Bosphorus to the river Phasis and up to the ice of Azov, on the track of the Argo. It is part of the map of Europe: a ship sails up the Bosphorus past Constantinople. Four cities: Varna, Sinope, Trebizond and Caffa. New language: Slavonic.

**The castle.** Once, when she first comes to the top of the Bosphorus, a castle asks a foreign ship what she wants (`toll` in the pack, `js/game/castle.js`). It never turns her back: a paper from Yusuf Aga in Constantinople, patience, money, a talk in Turkish or a dark night all lead through, and differ in what they cost.
**What each city is for.** Varna: roses that must be picked before sunrise, and an old Cossack in a Roman bath who trades stories for his pipe, which keeps his cousins at a distance. Sinope: three questions of a man who lives in a storage jar, and cheap work on the hull. Trebizond: three kinds of honey, one of them dangerous, a round dance, and the window from which the last emperor saw the Sultan come. Caffa: water in seven languages, and the Gate of the Rowers. Whoever frees Oksana there finds her again in Varna, with her grandfather.
**The Gate** is told plainly and without a joke. Nobody has to go in; nothing can be bought there but freedom.
**Finds.** Twenty-nine, on the star ladder, four of them animals, each in its season: white pelicans in the delta, the great sturgeon, the saiga on the steppe, the pheasant in its own woods. Some finds are there only at one time of the year: the frozen strait in deep winter, Xenophon's hill in flower.
**The Ram's Coat.** The five-star quest. A riddle (the Clashing Rocks), a search (the oar of Tiphys at Heraclea), a door (the place of honey), and then the cave of Sataplia: four springs in the order in which a guest is received, a bronze tooth in the last footprint, and a lock that asks how the dragon stood and how far he went.

**Real:** the places and their stories. The ban on foreign ships in the Black Sea after 1475; the Roman bath, the battle of 1444 and the wheat of Varna; Sinope as the birthplace of Diogenes, and its shipyard; Trebizond as the last Greek empire (to 1461), its walls, Hagia Sophia and the hazelnuts; the honey of the Pontic rhododendron that felled Xenophon's men; Caffa's Genoese walls, its many peoples and its market in captives, and the friars, congregations and families who raised ransoms. The Cossack boats and their raids. Ovid at Tomis. The dead water below about 150 metres, and the salt river on the sea floor. Fleeces that caught gold in the streams of Colchis (Strabo), the springs of Aeetes in Apollonius of Rhodes, the footprints in the cave of Sataplia, which were found in 1933.
**Invented:** all the townspeople and what they say; the Rose House (roses are certain in that country only from somewhat later); the oar, the bronze faces, the door and the second fleece. Places have been moved a little where a ship has to reach them. Strictly foreign ships were kept out altogether: here the castle lets itself be talked to. The flags of the Khan and the Cossacks are simplified.

## France, Spain and Portugal (version 1.8)

The coast between the English and the Middle Sea, which was empty water when the charts became one map in 1.7. Three cities and sixteen finds, two of them animals.

**Lisbon** is about waiting. A poem with one line missing (the right line has somebody in it who stayed behind: the hand that had not waved); a map with one island too many (a real island has a harbour where somebody has landed; Antilia has only bishops); and three mornings on the steps with the old nurse of King Sebastian. **Seville** is about stories. Miguel needs a hero and asks what he should fight, and all three answers lead to the same book; three plants from America to taste; a tower without steps; a secret map that is only shown to those who know a mistake in it. **Paris** is about asking a thing itself instead of a book. Why is there a stone fish on a hill (there was water there), how does one ask a bezoar a question (two dogs, one stone, no poison), and which monster is a portrait. Paris lies up the Seine as London lies up the Thames, and a ship sails there.

**Finds.** 1: Mont-Saint-Michel, Finisterre, Étretat. 2: Cadiz, the Roman lighthouse of Corunna, Cordouan, Belém, the lynx. 3: Benagil (after Durdle Door), Carnac (after Corunna), Sagres (after Finisterre), Château Gaillard (after Mont-Saint-Michel), the Basque whale (after the porpoise), and two linked finds, Joan's ashes at Rouen and the great wave of Nazaré. 4: the painted cave of Altamira.

**Real:** the places and their stories. King Sebastian, lost at Alcácer Quibir in 1578 and expected on a foggy morning; Camões, who is said to have saved his poem from a wreck off the Mekong; the Teixeira family of map-makers; Antilia with its seven bishops; the rhinoceros of 1515; Drake and Norreys before Lisbon in May 1589, and Essex's lance in the gate. Cervantes as a commissary for wheat and oil in Andalusia from 1587, his hand, his four attempts to escape from Algiers, his excommunication at Écija and the answer to his application of 1590; Nicolás Monardes and his garden; the ramps of the Giralda; the Padrón Real in the House of Trade. Palissy's burnt furniture, his lectures on fossils and his answer to Henry III in the Bastille; Paré's wounds without boiling oil, his artificial hands and the bezoar that did not save a cook; the barricades of May 1588; the unfinished Pont Neuf and town hall.

**Moved or invented:** all other people, and every talk with the famous ones. The missing line and the three lines round it are ours, not Camões's. Miguel's answer about America comes a year early, and the windmill stands nearer. The trial with two dogs, the portrait on Notre-Dame and the donkey are invented. The caves of Altamira were found in 1868; the captain sees a little more than anybody could. In Paris the gate to Notre-Dame stands at the end of the quay. Languages are simplified: people in Lisbon speak "Spanish".

## Speed and distance (version 1.8.2)

Up to 1.8.1 each sea had its own swiftness (1 round England, up to 3.8 in the Middle Sea), and the gauge showed the speed of the picture times 0.3. The first ship could read more than 30 knots off Italy.
Now one number, 2.2, holds in open water on every sea of Europe. Near a shore, in a fight, in a race and at the spyglass it is 1. The gauge shows true knots: miles of the chart against days of the calendar.
The first ship makes about 3 knots along a shore and 6 to 7 in open water. The best ship with the best sails makes 9 to 12 in a strong wind. Above 9 knots only a quarter of what wind and canvas add still counts.
A day at sea is still 50 seconds. With the first ship: London to Amsterdam 3 minutes and 4 days, to Lisbon 8 and 9, to Constantinople 21 and 25.

## Life at sea

Ten hands use one cask each of food and water a day. Fatigue slows the ship and the guns; more hands share the watch.
Below 3 days of supplies the player is warned. Random events never come within 45 seconds of each other
(75 seconds on average), never before the first discovery and never in a fight. Scurvy waits ten days without
fresh food. Losing costs 25% of gold and half the cargo (half of that with insurance).

## Careers

Adventure, Trade and Battle, 15 levels each; level L needs 55 x (L-1)^1.75 experience. Each level gives one
perk (`js/game/data/careers.js`). Eight titles come with fame, from the palace. On top of the levels a captain has a profession.

## Achievements and honours (version 1.21)

After the achievement lists of Paradox games such as Europa Universalis V, and only the hard kind: 26, in three grades (hard, very hard, beyond reason).
Each gives an honour, a title that the captain may wear and that stands on the last page. An honour changes no dice and no prices.

- **What the player is told:** the goal in one line, and how far along it is. Never the way there. "The Back Room" does not even name its goal.
- **Two years round the world:** Thomas Cavendish came home in September 1588 after 780 days, the fastest until then; Drake had needed 1,018. "The World Is Not Enough" is Philip II's motto, *Non sufficit orbis*; *Primus circumdedisti me* stood in the arms of Elcano.
- **Eighty Loads of Hay** asks for a Thames hoy: a balinger is not allowed out over an ocean, and a hoy only with a much improved hull.
- **Eighty years old** was tried in Node with a captain of the highest levels who is nursed ashore and always has Fortune in hand: 49 of 120 got there. At sea, far fewer will.

## The party (version 1.25, growth 1.27)

After the adjutants of Uncharted Waters Online. It grew out of the single shipmate of 0.4: Pip, Old Cuttle, Kit and Griet are in it, with ten others.
Rules: `js/game/party.js`; people: `js/game/data/party.js`; numbers: `TUNE.party`; the Party sheet: `js/ui/party.js`.

- **For whom one sails** decides how many come and who. Alone: one berth, two with some fame or charm; who turns up is chance, and the captain's temper, past, skills, studies and languages. A company: three or four, mostly people of trade. A flag (a government that relies on the captain, an office, or a noble): three to five, and the better ones. The player chooses among those that are open, in harbour.
- **Meeting.** Now and then somebody sits in an inn, and stays two weeks. One roll wins them, and signing on costs money. After a bad talk they are seen again some weeks later. Who has sailed before comes back without a roll. The four of London stand in its streets as they always have, and take no wages.
- **Aboard** each may hold one post out of their own (lookout, pilot, purser, surgeon, master gunner), which is worth more after 90 and 300 days at sea. They interpret, and stand in for the London four where a scene asks for one.
- **Death.** They have a health of their own. Illness, hunger, fights that cost sailors, and age wear it down. At nothing there is one roll, with a surgeon and friendship to help, and Fortune can be spent. Who dies is gone for good, leaves a notebook, and stands on the last page. Pip is a child, and is sent home.
- **Growth.** Whoever is aboard learns from the experience that the captain gains. Each step is one skill up by one and takes longer than the last; the young learn fast, and those who are good already (grade 2 and 3) or no longer young learn slowly. What they learn is partly their own trade and partly what the captain does most: exploring, trading or fighting. No skill grows beyond 4. Curves: `GROWTH` in `data/party.js`. Ashore nobody learns, and nobody forgets.
- **What is real.** The people are invented. Real are cliff climbing for eggs in Norway, the chasqui runners, the gold weights of the Akan, the hidden finger prices of Gujarati brokers, and masterless samurai in Sakai.
- The game says none of this. The review page has the rules.

## Hearing of another continent (version 1.30)

Asked for by the owner: a new captain does not know the other continents, and a quest or a discovery leads to each. A new captain has Europe on the chart and nothing else. Rules: `js/game/lands.js`. Everything that is said: `js/game/data/lands.js`.

- **Before that**, there is no mark, no page in the journal and nothing in the Rutter. Whoever sails to the edge all the same is turned round by a crew that wants to know what is there.
- **Any one of these is enough**, and each has to be understood, not only seen:

| To | From | A find | A favour |
|---|---|---|---|
| Africa | Europe | The Rock of Gibraltar, the compass of Sagres, or the stone rhinoceros of Belém | Stockfish for an old pilot in Lisbon |
| America | Europe | Land's End with Scilly, or the Vinland horn | Pewter for a clerk in Seville |
| Asia | Africa | The pillar of Gama, the star string, or the island of salt | Coconut rope for a sailmender in Sofala, or a pilot on a quay whom the captain understands |
| Africa | Asia | The fort of Diu, or the stone in three languages | Leather for a friar in Goa, or a pilot |
| America | Asia | Mayon, or Matsushima | Rope for a bosun in Manila |
| Oceania | Asia | The Banda Islands, or the bird of paradise | Rice for a rower in Ternate |
| Asia | America | Nova Albion, or the grey whales | Hammocks for a sailor in Acapulco |
| Oceania | America | Balboa's beach, or the Candelabra of Paracas | Maize for a sailor in Callao |
| Antarctica | America | The Land of Fires, or Cape Horn | Tobacco for a cold man in Buenos Aires |
| Asia | Oceania | The kangaroo, or the cassowary | Bark cloth for a gong in Hanuabada |
| America | Oceania | The pillars of Tinian, or the sweet potato | Flax for a steerswoman on Tongatapu |

- **Taverns hint** from the third chapter on, two whispers for each place. They stay in the journal, under Crossings, until the place is known.
- **Afterwards nothing is new**: season, language and the ship decide how hard a crossing is, and never whether it is allowed. What the first Atlantic crossing takes has not changed.
- **Nobody loses a continent**: older saves keep what they had, and an heir knows what the last captain knew.

**Real:** the places and what they stand for, Gama's pilot at Malindi, the Manila galleon and her course, Mendaña's voyage to the Solomon Islands from Callao in 1567, the sweet potato in Polynesia, and the trade of gongs, bark cloth and feathers. The story of Tupac Yupanqui's voyage is told by Spanish chroniclers and is not proved. **Invented:** all the people who ask for something, and everything that they say. Nobody is known to have seen Antarctica before 1820.

## Tavern girls, marriage and children (version 1.28)

Asked for by the owner: as in Uncharted Waters Online, a friendship in a tavern that is worth something, and that can end in a wedding. Rules: `js/game/hearts.js` (courting) and `js/game/family.js` (life aboard). People: `js/game/data/hearts.js`. Words: `js/game/data/family.js`. Numbers: `TUNE.hearts`, `TUNE.family`.

- **Twelve women, in twelve taverns**: London, Amsterdam, Copenhagen, Paris, Lisbon, Seville, Venice, Constantinople, Havana, Goa, Malacca, Nagasaki. All are invented and grown up (23 to 29 in 1588). Each has a job that she is good at, a temper, a language, two favourite presents, and an opinion.
- **How she comes to like the captain** (0 to 100, five hearts at 10, 30, 50, 70, 90): a talk every three days with a best, a fair and a wrong answer; one thing from the hold (a favourite 8, a good one 4, a dull one 1, the same again half); a story about something of two stars or more that the captain has found (a Charm roll, with her language). A captain of her own temper gets on better, one of the opposite temper worse. After the three talks, evenings are only pleasant.
- **What a friend is good for**: 1 heart: she has read the captain's sealed letter, and knows the next line of it, or something about a sealed page, or what is said in port, every six days. 2 hearts: **a page of the Rutter that nobody else in any tavern speaks about**. 3 hearts: a keepsake (one Fortune). 4 hearts: what she wishes for most, a find or a thing from far away. When that is done, the fifth heart.
- **The twelve pages** existed before and were told at random in taverns. They are listed in `KEPT`. They can still be found by sailing past with a good eye. Only the talk has moved.
- **Marriage**: a ring for 300 crowns, a free berth, four days of feasting. She sails along, takes a berth and a post, draws no wage and never leaves. There is one marriage at a time; the others stay friends, up to three hearts. If she dies, the captain may one day court again.
- **Children**: at the end of every year of the marriage there may be one (75%, 60%, 45%, 30% by how many there are; at most four, and none after her 44th year). The captain picks the name. They take no berth.
- **What a child becomes**: three gifts, the captain's best skill, the mother's, and one of the child's own. At 6, 10 and 13 the captain decides who teaches it: that gift grows by one. Skin, hair, temper and languages come from both. A child is no help before six, some help from then on, and one of the crew at sixteen. Until sixteen no child can fall gravely ill or be hurt.
- **Growing** is not a straight line: see "The party". A wife learns as a companion does; a child learns slowly at first, fastest between ten and sixteen, and then like anybody else.
- The game does not say how many hearts do what, or which answer is the best. It shows the hearts, and that she liked it.

## Professions and governments (version 1.20)

After Uncharted Waters Online: a captain wears one profession at a time, learns it by working in its branch, and a mastered
one opens the next. 29 general ones in four tiers (`js/game/data/professions.js`), signed at the guild in London or at the seat of a government.

- **Learning.** Experience of the branch counts for the profession that is worn; the rest is kept as credit, worth half, and
  goes into the next one. Mastering takes 100, 350, 900 and 1,500 experience by tier. A mastered profession leaves 35% of its lasting effects for good;
  its dice bonus counts only while it is worn. Changing back costs nothing.
- **Trust.** Each of the six governments (the same six as in Uncharted Waters Online: England, Portugal, Spain, the Netherlands, France, Venice)
  has its own trust, from -30 to 100, in seven words. Errands make it: pages of the Rutter, a letter, wares, a pirate fewer. A letter can be opened under way.
  An honoured patron of that country is worth 8, and so is a merchant who trusts the captain as much. Entering a service costs trust with its rivals.
  Taking a ship that is no pirate costs 8 with her crown; a Sea Dog who takes one of England's enemies loses no fame by it. From 45 on, or in its service,
  the officers of a crown let the captain pass: Santiago and the King's patrols ask no questions of Spain's own people.
- **Offices.** Two for each country. The first wants trust of 25 and a tier-one profession, the second trust of 70, a master of the branch, and,
  for the two East India companies, a trading company of the captain's own. Each has three stations on the quays of far towns; all three crown it.
- **Councils.** The six highest offices are asked for one decision every 60 days, at home. That is the whole of the management, on purpose: the game is about adventure.
- **What the player is not told:** how much trust an errand gives, that rivals mind (it is hinted at when signing), and what the stations will ask.

| Government | Seat | First office | Highest office |
|---|---|---|---|
| England | Whitehall, London | Sea Dog | Governor of the East India Company |
| Portugal | House of India, Lisbon | Missionary | Captain-Major of the Japan Voyage |
| Spain | House of Trade, Seville | Pilot Major | Captain-General of the Treasure Fleet |
| The Netherlands | The Open Compass, Amsterdam | Pilot of the Northern Passage | Director-General of the United Company |
| France | The unfinished town hall, Paris | Fur Trader | Viceroy of New France |
| Venice | Doge's Palace, Venice | Dragoman | Captain-General of the Sea |

**Real:** the offices, the people who sit at the seats, the routes, the towns and the quarrels between the countries. **Bent:** the English company
was founded in 1600 and the Dutch one in 1602, and a captain may be early; the title of Director-General for the Dutch one is ours; Rodrigo Zamorano was the
real Pilot Major from 1586; New France had a viceroy's title long before it had a colony; a layman could not simply become a missionary by signing.
**Invented:** all conversations, errands, and what happens at the stations.

## Tests

`npm test`: contract, places reachable by water, saves, story completion, economy, battle, dead ends, events,
every commission type, search areas, leads and sets, "Where next?", reload with pending choices, diversions, the quay,
rough water, pacing and career parity, length of the opening texts, the trade card's promise. `tests/e2e/play.mjs` plays through the real interface.
`tests/e2e/checks.mjs --port=N` runs 40 regression checks in the browser (reloads, touch, keyboard, storage, small screens).
