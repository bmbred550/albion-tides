# Adding things to Albion Tides

Most new content is one entry in a data file. No rule, screen or model has to change. Everything a player can find goes into
one register (`js/game/discoveries.js`), so a new entry shows up in the Rutter, the Library, rewards and prerequisites by itself.
Run `npm test` after every change: it reads all data files and says what is missing or cannot be reached.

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
| An adventure | `adventures.js` | Nothing. A picture may go in the slot `tale-<id>` |
| A random event at sea | `events.js` | Nothing. A picture may go in the slot `event-<id>` |
| A ship | `ships.js` | A shape in `js/world/ship.js` and `js/city/city.js` |
| A category of the Rutter | `catalog.js` | Nothing |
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
| `speech: { welsh: 2 }` | A language spoken by the captain, or interpreted by the shipmate. A roll uses one with `speech: 'welsh'`. New languages go in `data/speech.js` |
| `tool: ['spades']`, `scene: ['mound']`, `count: 14`, `lvl: { adventure: 5 }` | A tool, an adventure lived through, a number of finds, a career level |
| `skill`, `mate`, `past`, `fame`, `quest`, `any` | See `NEED` in `discoveries.js` |

So a page with "a penguin" opens the next page, and a page with "a black and white bird" does not.

## Options that open with knowledge

An option in `adventures.js` or `events.js` may carry `needs: { study: { nature: 2 } }`. Only a captain who has what it takes sees it,
and it wears a tag ("Natural history 2") that says why. Skills, tools, shipmates, pasts and earlier finds work in the same way.

## A starting point for Rowen, the test captain

Add an entry to `POINTS` in `data/rowen.js`. The comment at its top lists every key; only `id`, `title`, `tests`, `tries` and `at` are needed.
`set(G, s)` runs last and may change the state freely. `npm test` starts every point, saves it, loads it again, and checks that a ship at sea is on water.
It can then be opened with `?rowen=<id>`.

## The New World: a find, a scene of the crossing, another town

- **A find in the Caribbean:** a line in `FAR_SIGHTS` (`data/indies.js`), with its name in `data/names.js`, its stars in `data/stars.js`, a plate in `js/ui/plates.js` and, for a new shape,
  a model in `js/world/farsights.js`. `npm test` checks that a ship from Santiago can reach it.
- **Something that happens on the ocean:** an entry in `SCENES` (`data/west.js`). Its `pool` says on which legs it can come.
- **Another town:** a plan with the fields of `SANTIAGO_PLAN` (`js/city/santiago.js`), and a factory in `js/main.js`.

- **Another town on the same chart as London:** as Amsterdam does. Its place goes into `harbours` in `js/core/geo.js`, its rules wrap the common ones (`js/game/amsterdam.js`), its plan is `js/city/amsterdam.js`,
  its view from the sea is `js/world/amsterdam.js`, and `js/main.js` chooses the scene by harbour. A find on its coast is a line in `LOW_SIGHTS` (`data/holland.js`).

## Looks

- Colours, fonts and lines are variables in `css/theme.css`. Change them there and every screen follows.
- Icons are in `js/ui/icons.js`, engraved pictures in `js/ui/plates.js` (finds) and `js/ui/vignette.js` (events).
- Any of them can be replaced by a file, without code: see `docs/ART_BRIEF.md`.
