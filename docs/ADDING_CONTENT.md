# Adding things to Albion Tides

Most new content is one entry in a data file. No rule, screen or model has to change. Everything a player can find goes into
one register (`js/game/discoveries.js`), so a new entry shows up in the Rutter, the Library, rewards and prerequisites by itself.
Run `npm test` after every change (`node tools/check.mjs` runs the same tests side by side and prints only failures): it reads all data files and says what is missing or cannot be reached.

| I want to add | File in `js/game/data/` | Also needed |
|---|---|---|
| A place on the coast | `sights.js` + its story in `lore.js` | A name for each level of knowledge in `names.js` |
| An animal or plant | `wildlife.js` | `names.js`; a model in `js/world/wildlife.js`, or a `.glb` in the art slot `wild-<id>` |
| A linked find | `relics.js` (`needs` says what comes first) | `names.js`; a builder in `js/world/relics.js` |
| A hidden wonder | `secrets.js` | `names.js`; a builder in `js/world/secrets.js` |
| A sealed letter (a quest for one find) | `seeks.js` | Nothing |
| A long quest with riddles | `tales.js` + one line in `seeks.js` | A place to solve in `sites.js`, if it has one |
| A place to solve | `sites.js` | A builder in `js/site/<name>.js`, named in `PLACES` in `js/site/site.js` |
| A tool or a branch of the tech tree | `workshop.js` | Nothing |
| A field of study | `fields.js` | Lines in `names.js` that use it |
| An adventure | `adventures.js`, or `adventures` in the pack of its sea | Nothing. A picture may go in the slot `tale-<id>` |
| A random event at sea | `events.js` | Nothing. A picture may go in the slot `event-<id>` |
| A ship | `ships.js` | A shape in `js/world/ship.js` and `js/city/city.js` |
| A sort of the Rutter (what a thing is) | `SORTS` in `catalog.js`. A new `kind` needs a word there | Nothing |
| A number to balance | `tuning.js` | Nothing |

## Names: what the captain makes of a thing

`names.js` holds the three levels of every find:

```js
minke: { field: 'nature',        // the study that recognises it
  at: [2, 7],                    // rank for "half known", rank for "rightly known" (0 to 10)
  folk: { less: 1, say: '...' }, // another way in: knowing peoples and customs lowers both ranks
  seen: ['A Breath and a Black Back', 'what the page says when nothing is understood'],
  kind: ['A Whale', 'what it says when half is understood'] }
```

The third level is the true name and lore in the data file of the find itself. **Common things get low ranks, rare things high ones.**
`null` as a name means that everybody knows the name and only the description changes.

## Stars: how hard a find is

`stars.js` has a line for every find: `minke: [3, { found: ['porpoise'] }]`. The number is the stars, the rest is what the page takes besides its own
field. One star: `at: [0, 0]` in `names.js` and nothing else. Two: a rank in the field. Three: and one earlier page. Four: at least two studies and two
pages. Five: a long quest with a place to solve (`tales.js`, `sites.js`). `npm test` says which find breaks the ladder, or needs a find that is harder than itself.
**Only five-star finds need riddles, drawings and a landing place.** Everything else is a line in the data files and a shape.

## Sickness, scars and ways to die

`js/game/data/life.js`: an illness is one entry in `ILLS` (when it comes near, how hard it is to shake off, what a bad day costs, words), a scar one in `SCARS`,
a cause of death one in `CAUSES`. A choice in `events.js` or `adventures.js` can hurt with `hurt: 6` (the die) and `cause: 'fall'`.
A picture for an illness goes in the art slot `ill-<id>`, for a cause `edge-<cause>`.

## Prerequisites: `needs`

The same words work for relics, letters, tools and options:

| Key | Meaning |
|---|---|
| `found: ['lyme', ['mount', 2]]` | These pages, understood by half at least; `2` asks for rightly known; `0` is content with any drawing |
| `study: { nature: 3 }` | Rank in a field |
| `speech: { welsh: 2 }` | A language spoken by the captain, or interpreted by a companion. A roll uses one with `speech: 'welsh'`. New languages go in `data/speech.js` |
| `tool: ['spades']`, `scene: ['mound']`, `count: 14`, `lvl: { adventure: 5 }` | A tool, an adventure lived through, a number of finds, a career level |
| `skill`, `mate`, `past`, `fame`, `quest`, `any` | See `NEED` in `discoveries.js` |

So a page with "a penguin" opens the next page, and a page with "a black and white bird" does not.

## Options that open with knowledge

An option in `adventures.js` or `events.js` may carry `needs: { study: { nature: 2 } }`. Only a captain who has what it takes sees it,
and it wears a tag ("Natural history 2") that says why. Skills, tools, shipmates, pasts and earlier finds work in the same way.

## A new system

`tests/together.test.mjs` holds what the systems have to know of one another. When you add one, look for the places that decide by an older one
(patrons, governments, achievements, the last page, Rowen's points and his `CHANGES`), and add a line to that test. Ask `G.beenOn(side)` or `G.mapsSeen()`
where the captain has been, not `crossings`: there are several ways to every coast.

## A starting point for Rowen, the test captain

Add an entry to `POINTS` in `data/rowen.js`. The comment at its top lists every key; only `id`, `title`, `tests`, `tries` and `at` are needed.
`set(G, s)` runs last and may change the state freely. `npm test` starts every point, saves it, loads it again, and checks that a ship at sea is on water.
It can then be opened with `?rowen=<id>`. The list on the screen stays short on purpose: it shows only the points in `SHOWN`, at the end of `data/rowen.js`, with one or two famous towns for each sea.

## The New World: a find, a scene of the crossing, another town

- **A find in the Caribbean:** an entry in `data/seas/indies.js`, as in any other sea pack, with its shape in `js/world/seas/indies.js` and its plate in `js/ui/seas/indies.js`. The first eight finds are older: they are lines in `FAR_SIGHTS` (`data/indies.js`), with the name in `data/names.js`, its stars in `data/stars.js`, a plate in `js/ui/plates.js` and, for a new shape,
  a model in `js/world/farsights.js`. `npm test` checks that a ship from Santiago can reach it.
- **A find in Africa:** the same with `data/seas/africa.js`. Something that happens on the way there goes into `data/south.js`, in the forms that `data/west.js` explains.
- **A find in East Africa, Arabia or Asia:** the same with `data/seas/zanj.js`, `data/seas/india.js` or, east of the Bay of Bengal, `data/seas/spice.js`, and for China, Korea and Japan `data/seas/cathay.js`.
- **A find in Oceania:** `data/seas/oceania.js`. West of Greenwich it counts on past 180: Tahiti lies at 210.5, not at -149.5.
- **A way over the Pacific:** a gate in `js/game/data/crossings.js`, a door and a route in `js/game/data/pacific.js`. A new little game is an entry in `GAMES` (`js/game/pacific.js`), its words in `data/pacific-games.js`, and its picture in `js/ui/board.js`.
- **The first find or harbour in Antarctica:** `data/seas/antarctica.js` has empty lists so far. A real harbour takes the place of `DRAKE` in `js/core/geo.js`; `tests/antarctica.test.mjs` checks that the page is empty, and has to change with it.
- **A find in North or South America:** `data/seas/norumbega.js` (north of the Caribbean and up the Pacific side from Nicaragua) and `data/seas/peru.js` (all the rest, to Cape Horn).
- **A pilot, or a word that he shouts:** `PILOTS` and `CALLS` in `data/monsoon.js`. A pilot needs a language that is spoken on his quay; a false one needs a `lie`, which a captain who speaks well will notice.
- **A crossing to another map:** a line in `CROSSINGS` (`data/crossings.js`) puts the mark on the chart and asks the question there. The gate must lie more than 100 units inside the rim of the map. Its panel is opened by `G.openOcean` (`js/game/west.js`), and what a ship needs on the way out comes from `G.<side>Ready()`.
- **Hearing of a continent first:** a crossing stays off the chart until the captain knows its other side. In `js/game/data/lands.js`, every pair of maps needs a lead (a find that speaks of the place), a favour in an inn there, two whispers, and a text for the edge of the chart. `tests/lands.test.mjs` says what is missing.
- **Something that happens on the ocean:** an entry in `SCENES` (`data/west.js`). Its `pool` says on which legs it can come.

## Another sea

A sea beyond the first chart is a set of files of its own. `north` (the Norse Seas) is the model; copy its four files.

1. `js/core/geo.js`: a line in `CHARTS` (world, name, bounds, `swift: SWIFT` like every other sea of Europe, and `claims(lon, lat)`, which places are its own) and a line in `HARBOURS` for each town. The waters of Europe share one map, one scale and one scene: a ship sails across the line without noticing.
2. The coast of Europe is one file. Widen channels and add small islands in a list like `tools/coast-baltic.mjs`, run `node tools/build-coast.mjs europe`, and then always `node tools/build-ways.mjs`, which works out where a ship can go. Add the corners of the new sea to `js/game/roads.js`.
3. `js/game/data/seas/<id>.js`: one object with everything that is said and found there, added to `PACKS` in `js/game/data/packs.js`. All the shared lists read every pack,
   so no shared list has to be edited. Keys, all in the form of the list with the same name: `regions`, `regionAt(lon, lat)`, `flags`, `sheet` (compass roses and names of
   lands on the chart), `sights`, `landings`, `fishing`, `names`, `stars`, `leads`, `short`, `sets`, `categories`, `goods`, `trade` (old goods sold or wanted there), `speech`,
   `told` (`{ find: 'what people say about it' }`, for rumours), `idle` (what they say when there is nothing to tell), `relics` (linked finds), `secrets`, `wildlife`, `seeks`,
   `tales`, `pages`, `sites`, `shipNames`, `fishers`, `navy`, `villains`, `rowen`.
   Also: `gifts` (things that people give and nobody sells, see `data/gifts.js`; `needs: { gift: [...] }` asks for one), `ashore` (what a landing finds and says) and `looks` (what one does at a find).
   `fishers` and `navy` are `{ flag, names }`, with an entry for a region where it is different. A fishing ground needs a `good` and a `rate`.
   A pack must not import the shared lists, because they import it.
4. `js/world/seas/<id>.js`: the shapes: `RULE`, `HIT`, `BUILD`, `LIVE` for finds, `TOWNS` for towns seen from the sea, `RELICS`, `CUE`. Add it to `LOOKS` in `js/world/seas/index.js`.
   Hills, cliffs and moors are an entry in `js/world/seas/land.js`. Name a model in `OPEN` when cliffs should stand back round it, so that it can be seen from the water.
5. No way in is needed: whatever the coast leaves open can be sailed.

`toll` is a castle that speaks to a foreign ship once, when she first comes into a region (`js/game/castle.js`; the Black Sea has one).

More keys of a pack: `pirate: { flag, names, brag, pass, turned }` gives the sea pirates of its own, and `pass` is a gift that makes them let you go. In CHARTS, `tropic` gives palms and warm water, and `dry` olives, cypresses, stubble and white villages. A model that would stand on top of a cliff goes into `OPEN` in js/world/seas/<id>.js.

`tests/towns.test.mjs` tests every town and the way to it, and `tests/seas.test.mjs` every find, landing, creature, set and Rowen point of a pack, without a line for them.
A find that depends on history can need `since: 179`: the days that must have passed since 1 April 1588.

Animals of a sea are `WILD` and `WILD_WATER` in its file under `js/world/seas/`. Its engraved plates are `js/ui/seas/<id>.js`, with a line in `js/ui/seas/index.js`.
A place to walk through and solve (5 stars) is an entry in `sites` of the pack, a scene `js/site/<name>.js` and a line in `js/site/places.js`. The comment at the top of `js/game/data/sites.js` explains the levers, dials and stages.
A linked find can be such a place by itself, without a quest: give the relic a `site` and a `gift` (the Seven Wonders, `js/game/data/seas/med-wonders.js`). A stage with `other`, or a lever with `other`, has a second right answer; `deep` is what is said then, and only that one gives the `gift`.
A thing must not have the same key as a node, or a tap on the one is taken for the other. Rowen's point has to be within 105 metres of where the model stands on the shore, which can be some way from `lon` and `lat`.

## Another great river

1. `tools/build-rivers.mjs`: its way from the mouth to the end (it needs the Natural Earth files named at the top of the tool). Run `node tools/build-rivers.mjs ways`, then `node tools/build-coast.mjs` and `node tools/build-ways.mjs`.
2. `js/core/rivers.js`: a line in `RIVERS`: name, sign, flow, flood, water, and `head`, the words at its end. The current, the fresh water, the colour, the name on the chart, the achievement and Rowen's "Every river" follow from it.
3. `js/game/data/seas/rivers.js`: something to find on it, under the chart that it lies on. Shape in `js/world/seas/rivers.js`, page in `js/ui/seas/rivers.js`.
4. `tests/rivers.test.mjs`: the harbour near it in `NEAR`.

## Another town

1. A line in `HARBOURS` (`js/core/geo.js`).
2. `js/game/data/towns/<id>.js`, and its line in `data/towns/index.js`, whose comment lists every key. `js/game/town.js` runs the quay, market, inn, church, yard and school.
   What only this town has goes into `choices`, `talk`, `text`, `arrive` and `goal`, which get a small toolkit `T`.
3. `js/city/<id>.js`, which exports `PLAN`. `makeTown(spec)` in `js/city/plan.js` builds it from a description: house style, places, church, hills, people, words.
   A sign is `[own name, colour, icon, word?]`. The town map never shows the own name, only a plain word such as Pub, Dock or Library, the same in every town.
   The icon decides the word; where that is wrong, add a key of `WORDS` (`js/game/data/places.js`) as the fourth item. `labels` on the map are plain words too.
   In `choices`, `roll` and `gain` of `data/towns/look.js` write a choice with a throw of the dice, and pay out what it brings, in one line each.
   Walls, towers, gates, Greek and Armenian churches and wooden houses are in `js/city/euxine.js`; mosques, markets and fountains in `js/city/southern.js`.
   `style.house(W, S, o)` replaces the ordinary houses. A village without a quay has `beach: colour`, `berth: { x, z }` (the ship lies at anchor), `bare: true` and `ground.yards: false`: see `js/city/kalinago.js`.
   `js/city/caribbean.js` holds the Spanish houses of the Caribbean. In a look, `tunic: true` is a plain wrap with bare arms and feet, `robe: true` a long gown with a sash and wide sleeves; the hats `cone` (straw) and `gat` (black horsehair) go with it.
   `js/city/guinea.js` holds houses of earth, leaves and mats for Africa. `js/city/monsoon.js` holds coral houses, wind towers and temples for East Africa, Arabia and India, `js/city/spice.js` shop houses, teak houses and many-roofed mosques for Southeast Asia, `js/city/cathay.js` town houses with grey tiles, storehouses and courtyards for China, Korea and Japan, `js/city/america.js` lodges, mat houses, stages and adobe for North and South America, `js/city/moana.js` houses on posts and on stones, meeting houses, canoes and gardens for Oceania.
   `pack: ['street', 'harbour', 'walls', ...]` in the plan takes models made in Blender: the list of kits is in `docs/ART_BRIEF.md`. Start with `street` and `harbour`, which fit any port,
   and add the town to `PLANS` in `tests/kits.test.mjs`. Look at it in the game: the surfaces change too.
   For something special, give a site its own `draw`, or build it in `extras`. `js/city/santiago.js` and `js/city/amsterdam.js` are plans written by hand.
4. Its look from the sea in `TOWNS` of `js/world/seas/<sea>.js`, with `townView` from `js/world/harbour.js`.

`main.js` finds the scene by the id. There is nothing to register.

## Another patron
One entry in `PATRONS` (`js/game/data/patrons.js`, keys at its top) and, for a town that has none yet, `...patronsIn('<town>')` at the end of its list of people, which puts them beside the door of `house`. `tests/patrons.test.mjs` then plays a whole venture with them. More to join the House, more seats, arms and lines about agents are lists in the same file. Another kind of standing in the journal is one more entry of `SECTIONS` in `js/ui/standing.js`.

## Another companion
One entry in `TEN` (`js/game/data/party.js`, keys at its top; the name of the list is history once there are more). `tests/party.test.mjs` then meets, wins and loses them in several towns, and counts them, so change the 10 there.

Somebody made during play (a wife, a child) comes in with `G.enrol(person, { bond, free, growth, xp })`, lives in `state.party.people`, and is found with `folkOf(state, id)` like everybody else. When one dies, `partydied` is sent with `{ id, bond, home }`.

## Another tavern girl
One entry in `GIRLS` (`js/game/data/hearts.js`, keys at its top) and one in `ABOARD` (`js/game/data/family.js`). She has to be an adult, live in a town with an inn, and there is one to a town. `page.find` must be a sight that ordinary talk may lose: it is then left out of rumours, tips and leads until she has told it. `tests/hearts.test.mjs` courts and marries everybody on the list, and counts them.

## A profession, or a government

- A profession is an entry in `js/game/data/professions.js`; its comment lists the keys. `after` puts it in the tree.
- An office of one country also has `nation` and `trust`, three stations in `STATIONS` and an ending in `DONE` (`js/game/data/service.js`); with `great: true` it needs a `COUNCIL` too.
- A government is an entry in `js/game/data/nations.js`. Its seat is a house that a town already has. Write what people do and say, not what it is worth in trust.
- `node tools/check.mjs careers` checks that every town, house, field, ware and icon exists.

## Looks

- Colours, fonts and lines are variables in `css/theme.css`. Change them there and every screen follows.
- Icons are in `js/ui/icons.js`, engraved pictures in `js/ui/plates.js` (finds) and `js/ui/vignette.js` (events).
- Any of them can be replaced by a file, without code: see `docs/ART_BRIEF.md`.
