# Albion Tides: architecture and contracts

A single-player 3D age-of-sail exploration game, in the spirit of the classic
"sail, trade, discover, fight" genre. All names, art, text and code are original.
The year is 1588-ish (Elizabethan). Version 0.1 covers **England and its seas**, with
**London as the only port that can be entered**.

Static site, no build step: plain ES modules, three.js r188 vendored in `vendor/`.
Imports use the import map in `index.html` (`three`, `three/addons/`). It must run
from any sub-path (GitHub Pages), so every URL is relative. Google Fonts is the only
outside resource. No `alert/confirm/prompt`, pointer lock, or downloads.
Phones come first: touch controls, 360px-wide portrait and landscape, 60 fps on a
desktop and 30+ fps on a mid-range phone.

## Game loop (what the player does)

1. **London (walkable 3D city).** Talk to people, enter buildings (menus), take
   commissions, buy goods, hire crew, stock food and water, refit the ship.
2. **Sail.** Down the Thames and around England. Manage wind, sails, food, water,
   fatigue, hull. Weather, currents, day and night.
3. **Find things.** Discoveries (landmarks, wrecks, wildlife) by sailing near and
   using the spyglass; landing spots (coves and beaches, not ports) to go ashore for
   water, foraging and digs, through event menus.
4. **Trade at sea.** Other ports are closed to the player, so goods are bought from
   merchant ships that are hailed at sea, from fishing grounds and from landing
   spots, then sold in London, whose prices move.
5. **Fight or flee.** Pirates and privateers: real-time broadsides, or boarding.
6. Three career tracks with levels, **Adventure, Trade, Battle**, unlock ships,
   commissions, titles. A short main story gives direction.

## Files and owners

| Owner | Files |
|---|---|
| Lead | `index.html`, `js/main.js`, `js/core/*`, `js/gfx/art.js`, `docs/ARCHITECTURE.md`, `tools/serve.mjs` |
| Engineer (sea) | `js/world/*`, `data/coast-*.json`, `data/ways-*.bin`, `tools/build-coast.mjs`, `tools/build-ways.mjs` |
| Graphics (city) | `js/city/*`, `js/gfx/*` (except `art.js`), `art/*`, `docs/ART_BRIEF.md` |
| Gameplay | `js/game/*`, `js/ui/*`, `css/*`, `tests/*`, `docs/GAME_DESIGN.md` |

Edit only the files you own. Ask the lead for contract changes.

## ctx

`main.js` builds one object passed to every factory:

```js
ctx = { renderer, canvas, bus, input, art, game, ui, quality, state }   // state === game.state (live getter)
// quality: { level: 'low'|'high', shadows: bool, pixelRatio: number }
```

## Scene contract

`js/world/sea.js` exports `createSea(ctx, world)`, `js/city/city.js` exports `createCity(ctx, plan)`. A town is a plan (`PLAN` of `js/city/<harbour>.js`, or `makeTown(spec)` in `js/city/plan.js`), a sea is a world (`WORLDS`: Europe, America, Africa, Asia, Oceania, Antarctica). `js/core/shelf.js` keeps the last few scenes and throws the oldest away.
Both may be async and return:

```js
{ scene, camera,
  enter(params),   // sea: { from: 'london' } | { resume: true };  city: { from: 'sea' | 'load' }
  exit(),
  update(dt, t),   // dt seconds, max 0.1. Not called while paused (a panel is open)
  resize(w, h),
  debug }          // handy handles for tests: teleport(...), etc.
```

Before `enter` and while paused the scene is still rendered. Each scene owns its lights,
fog, sky and camera. The scene reads `ctx.input` and `ctx.state`, and changes game
state only through `ctx.game` methods.

## Prompts

When the player can act on something nearby the scene calls
`ctx.ui.setPrompt({ label: 'Enter the Market' })` each time the target changes, and
`ctx.ui.setPrompt(null)` when there is none. It acts when `ctx.input.pressed('interact')`.
The UI draws the prompt as a button which presses `interact`.

## Shared geography

`js/core/geo.js`: 1 unit = about 100 m, +x east, +z south, sea level y = 0, bounds, `LONDON`.

## Game API (`js/game/game.js`, `createGame({ bus })`)

Pure logic: no DOM, no three.js, must import in Node.

```js
game.state                          // see below; plain JSON
game.hasSave() / game.newGame({ name, avatar }) / game.load() / game.save()
game.shipStats() -> { classId, name, maxHull, speed, turn, cargo, crewMax, crewMin, cannons,
                      gunDamage, gunRange, reload }  // speed: units/s with full sail and fair wind
game.seaTick(dtDays, { x, z, heading, speed, sail, windSpeed, weather, nearLand })
                                    // food, water, fatigue, morale, random events; may emit 'panel'
game.discoverAt(id)                 // spyglass used on a sight in range -> bool newly found
game.sights                         // [{ id, name, kind, lon, lat, radius, model }] every discovery at sea
game.landings                       // [{ id, name, lon, lat, radius }]
game.fishing                        // [{ id, name, lon, lat, radius }]
game.openLanding(id) / game.fish(id)
game.hailShip(npc)                  // opens barter panel. npc = the object below
game.battleStart(npc)               // npc turned hostile, or player fired on it
game.playerHit({ damage }) / game.npcHit(npc, { damage }) // game applies numbers, npc.hull mutates
game.battleEnd({ npc, result })     // 'won' | 'fled' | 'captured' | 'lost': rewards, panel
game.boardable(npc) -> bool / game.board(npc)            // resolves boarding, panel
game.spawnNpc(rng, { x, z }) -> npc // picks type, flag, name, goods, hull, guns for a region
game.arriveLondon() / game.departLondon() -> { ok, reasons: [] }  // departure check
game.openBuilding(id) / game.talkTo(npcId)
game.cityFolk                       // [{ id, name, role, look, building|null }] story/named people to place in the city
game.objective() -> { text, target: { lon, lat } | null, building: id | null, person: id | null }  // for HUD and markers; with a person the city's beacon stands on him, not on the door
```

npc (sea): `{ id, kind: 'merchant'|'pirate'|'fisher'|'navy', name, flag, hull, maxHull, guns,
gunDamage, gunRange, speed, turn, goods, hostile, mood }`. The sea module adds its own
runtime fields under `npc.rt`.

### State

```js
{ v: 1, day: 0 /* float */, mode: 'city'|'sea', player: { name, avatar, gold, fame, xp:{adventure,trade,battle}, lvl:{...}, title },
  ship: { classId, name, hull, sails /*0..1 condition*/, crew, food, water, fatigue, morale, cargo: [{ id, qty, cost }], upgrades: {} },
  pos: { x, z, heading } /* sea position, kept up to date by the sea scene */,
  discoveries: { id: day }, quests: { active: [...], done: [...] }, story: { step }, market: {...}, log: [...], flags: {}, settings: { sound, quality } }
```

Real time to game time: 1 real second at sea = 0.02 days (one day is 50 s). In the city
the clock runs at the same rate for light only; no supplies are used.

## Building ids (city places one of each, with a sign and a doorway)

`harbour` (harbourmaster: set sail, supplies), `market`, `shipyard`, `tavern` (crew, rumours),
`adventurers` (guild), `merchants` (guild), `admiralty` (battle commissions), `bank`, `church`,
`library` (discoveries journal, lore), `palace` (story, titles), `tailor` (outfit/avatar colour).

## UI API (`js/ui/ui.js`, `createUI({ bus, game, input, art, ctx })`)

```js
ui.setMode('title'|'city'|'sea') / ui.setPrompt(p|null) / ui.toast(text, kind)
ui.updateHud(dt, info)   // each frame. sea info: { x, z, heading, speed, sail, windDir, windSpeed, weather,
                         //   targets:[{ kind, name, x, z, hull01? }], coast }  city info: { x, z, heading, markers:[{id,name,own,x,z}] (name: the plain word for the map, own: the name on the sign), bounds }
ui.paused                // true while a modal panel is open, except the sea chart: behind it the ship sails on (spec.sails)
ui.covered               // true while any panel is open: no steering, no hints
ui.openMap() / ui.openJournal() / ui.openMenu()
```

The UI draws the title screen, HUD, minimap/chart, touch joystick and buttons
(fire, sail up/down, spyglass, interact), panels for every building, barter, events.
City scene exposes `hudInfo()`, sea scene exposes `hudInfo()`; main passes them through.

## Bus events

`game:start` ({ resume }), `sail` (leave London), `dock` (enter London), `panel` (panel descriptor,
UI renders it), `toast` ({ text, kind }), `discovery` (sight), `levelup`, `shake` (amount),
`sfx` (name: cannon, splash, hit, coin, door, bell, creak, gull, step, click, storm, discover),
`shipchange` (class or upgrades changed), `outfit` (avatar changed), `gameover`.

`js/ui/audio.js` synthesises every `sfx` and light ambience with WebAudio. No audio files.

## Art swapping

`ctx.art` (see `js/gfx/art.js`). Every texture, portrait and hero model has a slot name.
Built-in procedural art is used until a file is listed in `art/manifest.json`.

## Testing in a browser

`PORT=<own port> node tools/serve.mjs`, then Playwright from `/opt/node-tools/node_modules/playwright`
(or any install). `?manual` stops the frame loop; drive it with `__game.step(dt)`. `?q=low|high` forces quality.
The city scene also has `titleUpdate(dt, t)`: a slow camera move behind the title screen.

## Additions for the fun rounds (v0.2)

Game API used by the sea scene (gameplay implements, engineer calls; always guard with `?.`):

```js
game.wantedNear({ x, z }) -> [{ key, lon, lat, npc: () => npc }]  // villains and hunt targets whose mark is within 600 units and
                              // who are not beaten or abroad. The scene spawns them within ~80 units of the mark,
                              // ignoring the fleet cap; they stay within 120 of it and chase from 350.
                              // spawnNpc no longer returns them.
game.searchAreas() -> [{ id, sight, lon, lat, radius, hint }]     // rumours: circle on chart/minimap, never the exact spot
game.spyHint({ x, z }) -> { text } | null    // spyglass used and nothing found: warmer/colder within a search area
game.challenged(npc) -> bool  // a hostile pirate first closes to ~130 units. true: a panel was opened (fight, pay, run).
                              // Afterwards npc.mood is 'fight' | 'paid' | 'run'. 'paid': it leaves for good. 'run': player gets +10% speed until clear.
game.nextDiversion({ x, z, heading, homeward }) -> { id, kind: 'flotsam'|'signal'|'race'|'castaway'|'chase', label } | null
                              // asked after ~35 s with nothing to react to; the scene puts a marker/model ~250-350 ahead
game.openDiversion(d)         // player reached it (prompt). 'race': scene runs it, then game.raceEnd({ won }) once, or ({ cancelled: true }) without room
game.strainSails(amount 0..1) // canvas wear from full sail in strong wind
game.groundHull(damage)       // running aground: hull only, never crew, own text at 0 hull
```

`discoverAt(id)` is called at the END of a 2.5 s spyglass hold on the real 3D sight. During it the scene emits bus
`spotting` ({ id, name, seconds }) and the UI shows only the name over the view; then the card opens as a half-height sheet.

`hudInfo()` at sea adds `windFavour` 0..1 (best point of sail = 1), `enemy: { bearing, dist, onScreen }` with bearing in
radians relative to the camera's view direction (clockwise), `escape` 0..1 while fleeing. Minimap/target kind `villain`.

`hudInfo()` at sea also has `gust`, `strain`, `race { you, rival, left }`, and `enemy.side/inArc/inRange`. Target kinds
`diversion` and `finish`; ship targets may carry `known`, `flag`, `strength`, `label`. Input has a `'tap'` action.
`game.strainSails` receives at most 0.0045 per second. The scene calls `game.dropDiversion?.()` when one expires.

## Version 0.3 additions

- `game.wildNow()` -> [{ id, key, name, model, x, z, seen, awake }], `spotWild(id)`, `wildNotes(month?)`, `wildSoon(month)`, `cityTick(seconds)`, `lodgePlans()`, `lodge(id)`. State: `state.wild[id] = day`. Followed as `wild:<id>`.
- Bus: `course` { to: 'london' | undefined } gives the wheel to the helmsman or takes it back; `way` { id } lays the city trail to a house.
- `hudInfo()`: sea adds `helm` { to, left, seconds } | null; city adds `way`.
- `js/world/helm.js` finds the way home by water (Dijkstra from London over the shore-distance field). `js/world/wildlife.js` builds and moves the animals.
- UI: `ui.openHere()` (round corner map: streets or local waters), `ui.openMap()` (whole England), `ui.openTown()`, `ui.openCalendar()`; `js/ui/almanac.js`.

## Version 0.4 additions

Rules (`js/game/`): `dice.js` (checks, skills, temper, Fortune), `scenes.js` (adventures), `secrets.js` (sealed pages);
data in `data/skills.js`, `data/adventures.js`, `data/secrets.js`. Saves gained `state.captain` and `state.secrets`; older saves
are repaired on load, get their skill points, and `captain.past` stays null until the player has answered `pastSheet`.

```js
// for the rules
G.odds({ skill, dc | p, mods, past, mate, adv, outdoors, glow })   // what a choice shows: { p, dc, word, mod, parts, adv }
G.attempt({ title, icon, check, settle: (r) => ({ text, rewards, choices | then }), done })  // rolls, offers Fortune, prints the card
G.skill(id)  G.passive(id, more)  G.lean('bold')  G.addFortune(n)  G.calm(n)  G.secretClue(id?)
// public
game.newGame({ past, points: [skillIds], ... })  game.captainInfo()  game.spendPoint(id)  game.setPast(id)
game.partyInfo()  game.joinParty(id)  game.leaveParty(id)  game.setPost(id, post | null)  game.setForm(id)  game.strangerAt()  game.openScene(id)   // the party: party.js
// G.aboard(id)  G.standIn('pip' | 'gunner')  G.interpreter(lang)  G.partyFeels('bold')
game.secretsNow({ x, z })     // [{ id, key, name, model, x, z, noticed, look, ready, anywhere }]
game.openSecret(id)  game.findSecret(id)  game.secretPages()  game.weatherWish({ x, z })
game.searchHidden({ key, id, wild })  game.canSearch(key)
```

- Choices in an `event` panel may carry `check` (from `G.odds`), `lean` and `star`. New panel types: `roll` (the dice card) and `trait`.
- `G.rt.reveal(id)` is set by the sea scene: it returns true when it will show the secret through the spyglass and then call `findSecret`.
  Without a scene (tests) the find is made at once.
- `wildNow()` entries have `hidden`: the animal is there, but nobody aboard has made it out. The scene must not draw or mark it.
- `js/world/secrets.js` draws the seven pages. Entries work like sights. The three in the sky bring a `pose` for `spotting.js`.
- `js/world/creature.js` puts models from the art slots `wild-<id>` in place of built-in animals. A built creature lists its
  `slots`: `{ holder, own, size, axis, foot, clip }`.
- `js/ui/dice.js` holds every screen about dice and the captain. `.after` elements stay hidden until the die has landed (`.landed`).
- `?review` opens the review list; `?review=riddle&way=5` presses the fifth button of one part. New parts go in `STOPS` in `js/ui/review.js`. The game runs on storage in memory there, so the saved voyage is never read or written. A browser check opens every button.
- `?rowen` plays as Rowen, the test captain: real play from a prepared starting point, in a save slot of his own (`rowen:` before every storage key). `?rowen=fight` starts one point at once; a reload goes on from where he was. Points are data in `data/rowen.js`, the rules that set them up and the list of changes (`CHANGES`) are in `js/game/rowen.js`, the screens in `js/ui/rowen.js`. `ui.sandbox` is true in both modes. The link in the Settings goes away with `TUNE.rowen = false`.
- `node tests/e2e/checks.mjs --part=1/3` runs a third of the browser checks, so that three can run side by side.

## Version 0.5 additions

**Data first.** `docs/ADDING_CONTENT.md` says which file to edit for each kind of content. All numbers for balance are in `data/tuning.js`.

| File | What it holds |
|---|---|
| `js/game/discoveries.js` | The register of everything that can be found (`entryById`), prerequisites (`G.meets`), and what the captain makes of it (`G.tierOf`, `nameOf`, `describe`) |
| `js/game/studies.js` | Fields of study, lessons, tools, the tech tree |
| `js/game/expeditions.js` | Sealed letters and long quests |
| `js/game/speech.js` | Languages: how well the captain speaks, lessons, interpreters, foreign masters |
| `js/game/site.js` | The rules of places to solve. No picture |
| `js/site/site.js` | Walks through a place: camera, spots, close looks. Knows nothing about any one place |
| `js/site/binham.js` | What one place is made of. Others are added to `PLACES` |
| `js/site/carve.js` | Hollows rooms, tunnels and domes out of stone, and draws the stone |
| `js/site/drawings.js` | Drawings that are both a page in the notebook and a picture on a wall |
| `js/ui/rutter.js`, `discovery.js`, `plates.js`, `vignette.js`, `learning.js`, `quest.js`, `site.js` | One screen or picture maker each |
| `css/theme.css` | Colours and fonts as variables. `css/adventure.css` has the new screens |

```js
game.rutter(cat?) -> [{ id, kind, cat, status: 'found'|'clue'|'blank', name, tier, ... }]   game.entry(id)  game.describe(id, tier?)
game.seekOffers()  game.takeSeek(id)  game.seekView(questId)  game.think(questId)  game.answerRiddle(questId, findId)  game.answerName(questId, i)
game.toolTree()  game.buyTool(id)  game.hasTool(id)  game.study(field)  game.canLesson(field)  game.lessonCost(field)  game.takeLesson(field)
game.languages()  game.language(id)  game.languageCost(id)  game.takeLanguage(id)  game.shipSpeech(npc)  game.canChat(npc)  game.chat(npc)
game.canAskSeek(questId)  game.askSeekHint(questId)  game.taleStep(questId)  game.taleReport(building)  game.namePrice(id)  game.askName(id)  game.pageDef(id)
game.siteView()  game.siteMove(node)  game.siteTouch(thing)  game.siteDial(id, by)  game.siteThink()  game.leaveSite()  game.siteOver()
```

- Scene `site`: `main.js` builds it on bus `site:enter` ({ id, quest }) and goes back to sea on `site:leave`. `state.mode` stays `'sea'`, so a save made
  below ground resumes at the ship, and the place remembers what was solved (`quest.site`). A scene may have `prepare(params)`, awaited behind the veil.
- Bus `site` ({ what: 'ring'|'open'|'wrong'|'take'|'turn'|'wind'|'clunk'|'run', ... }) moves the picture and makes the sound. `site:pick` (key) is a touch.
- New panel types: `link` (two pages that belong together) and `letter` with `told: true` (narration, printed without quotation marks).
- State: `state.ident[id]` = level 0-2, `state.captain.study[field]` = notes, `state.captain.speech[language]` = points (no entry: never heard), `state.tools[id]`; linked finds share `state.secrets[id]` with the sealed pages. Older saves are repaired on load: what was found before counts as known.

## Version 0.6 additions

| File | What |
|---|---|
| `js/world/helm.js` | `createHelm(rocks)`: `to(x, z)` gives the way to any point as a field of directions, `home` the way to London |
| `js/game/life.js`, `data/life.js` | Age, health, sickness, wounds, the rolls at the edge, the last page |
| `js/ui/life.js`, `css/life.css` | Their screens: `lifeCard`, `dyingSheet`, `seasonSheet`, `lifeSheet`, `livesSheet`, `endLifeTest` |
| `js/game/data/stars.js` | One to five stars for each find, and what it takes besides its field |

- Bus: `course` ({ to: { x, z, name } | 'london' | null }) sets or clears a course; `hurt` ({ n }) flashes the screen; `died` (the record of the life).
- Panels: `dying` ({ good, bad, turns, roll, odds, text, choices }), `life` ({ life }). After `life` nothing else is shown until a new game.
- State: `state.course`, `state.life` (see `freshLife`). `G.live()` lives through the days that have passed since it was last called; call it after every jump in time.
  `G.hurt(n, cause)` takes health; `G.panel` shows the rolls at the edge after the panel that tells how it happened.
- `G.log(text, icon)`: with an icon the line is kept for the life story as well. `G.chronicle()` is the diary: finds and events in order of day. The last page leaves out the finds below five stars.
- `localStorage['albion-tides-lives']` keeps the past captains; `game.forgetLives(id)` takes one off, without an id all. The saved voyage of a dead captain stays until the next one begins.

## Version 0.7 additions

| File | What |
|---|---|
| `js/core/geo.js` | `WORLDS`: Europe and the Caribbean side by side. `worldAt(x)` says which one a place is in, and `G.abroad()` whether the ship is over there. `CHARTS` are the waters of a world; see "One Europe" |
| `js/game/west.js`, `data/west.js` | The chapter, the crossing, the way home. `state.west` is described at the top |
| `js/game/santiago.js`, `data/santiago.js` | The rules, houses and people of Santiago. They wrap the London ones and act only abroad |
| `data/indies.js` | Finds, landings, regions and ships of the Caribbean |
| `js/city/santiago.js`, `js/city/londoners.js` | The town of Santiago; London's walkers, taken out of the common code |
| `js/world/santiago.js`, `js/world/farsights.js` | The town seen from the sea; the shapes of the far finds |
| `js/ui/west.js`, `js/ui/ocean-land.js`, `css/west.css` | The map of the ocean and the page "West" |

- Scenes: `main.js` looks for `city:indies` and `sea:indies` when the ship is abroad. `G.arrivePort` and `G.departPort` stand for London or Santiago.
- Bus: `castoff` leaves the town, `west` opens the journal at that page, `ocean` ({ text }) changes the sea.
- Categories with `far: true` are neither shown nor counted before the chapter opens.

## Version 0.8 additions: the shared look

- `js/gfx/style.js` is where the look is decided: `PALETTE`, `useGrade(renderer)` (tone and colour of the whole picture, inside three's tone mapping, so it costs no extra pass) and `CLOUD_GLSL` (the same clouds over town and sea).
- `js/gfx/pace.js` watches the time between frames. When the picture stays slower than about 28 a second it lowers the resolution in steps, and takes shadows away last. If less resolution does not help, sharpness comes back and only the shadows go. The choice is kept in the browser under `albion-pace`. `?q=low`, `?q=high` and `?manual` switch it off.
- `ctx.quality`: `shadows` (houses, ships and trees cast them, phones too), `people` (people cast them, computers only). `?shadows=off` for comparing.
- One ship model everywhere: `buildShip` in `js/world/ship.js` draws the ships at sea and those moored in a town (`W.ships` in the town's plan, `lendLight` in `js/city/env.js` gives them the town's light). `fine: 2` is the player's own ship. `railAt(t, side)` tells where a rope or gangplank meets the rail.
- `js/city/pack.js` reads the kits that Blender made (`art/kit/`, see `docs/ART_BRIEF.md`). A plan names the kits it wants in `pack: ['street', 'harbour', ...]`; `build(ctx, high, pack)` gets them, or `null`, and hands them to `createWorks`. After that every call of `props.js`, `kit.js` or `works.js` that is wrapped in `modelled()` draws the model by itself where the kits have one. `quietly()` still runs the building code without drawing, for its lamps, doors and walls, and throws the same dice.
- `js/city/works.js`: town wall, tower, gate, quay, stone bridge and slipway, for any town.
- `js/gfx/people.js` dresses people from one wardrobe (`art/people/`). A town with a `pack` uses it. `outfit(look)` returns `null` for a look the wardrobe can't serve yet (`robe`, `tunic`), and `character.js` then builds the figure by code, as in every town without kits.
- `js/city/dressing.js` holds what makes a building look lived in, each piece in the frame of its building with dice of its own. It is called from `BUILDINGS` in `landmarks.js`.
- A new town: plan it as `js/city/santiago.js` does. Walls, roofs, lamps and awnings come from `kit.js`, small things from `props.js`, water from `makeRiver` through `plan.water` (colours per town). Never set lights, fog or tone mapping in a town: `makeSky` does it.
- The captain is `createCharacter({ boots: true, ...avatar, captain: true })`.

## Version 0.9 additions: Amsterdam

| File | What |
|---|---|
| `js/core/geo.js` | `portNear(x, z)` says which harbour a place belongs to |
| `js/game/amsterdam.js`, `data/amsterdam.js` | The rules, houses and people. They wrap the London ones and act only there. `state.low` is described at the top |
| `js/game/data/holland.js` | Finds, landings and waters of the Low Countries |
| `js/city/amsterdam.js` | The town, scene `city:amsterdam` |
| `js/world/amsterdam.js`, `js/world/lowsights.js` | The town from the sea; the shapes of the finds |

- `G.port()` is the harbour that the ship lies in or is nearest to. `G.refuge()` is where a pilot, or a tow, would take her.
- A course may carry `dock`, the id of a harbour: the ship then goes in by herself.
- `data/coast-europe.json` is made by `tools/build-coast.mjs`, which also opens the Zuiderzee again and takes the later polders away.

## Version 1.4 additions: coasts, animals, Santiago

| File | What |
|---|---|
| `js/gfx/skin.js` | A smooth skin over rings of points. `Kit.skin` (sea) and `Batch.skin` (towns) both use it, so one animal can stand in either |
| `js/world/crags.js` | Rocks and castles of the famous sights of the home waters; `sights.js` chooses them by sight |
| `js/world/beasts.js` | Bodies of all animals: `hull`, `ball`, `limb`, `blade`, `wing`, and one function per kind. Movement stays in `wildlife.js`, `sights.js` and `seas/` |
| `js/gfx/hills.js` | Mountains behind a town: `hills(scene, high, ridges, colours)` |
| `js/world/terrain.js` | Rock, turf and woods in the ground shader; trees for three climates in `treeGeometries(tropic, dry, level)` |

- `slopeTexture` in `js/world/shade.js` holds the slope of the noise (R in RG, B in BA). Relief is read from it, because relief from screen derivatives shows 2 by 2 pixel blocks.
- Inside `if (max(face, crag) > 0.0)` in the ground shader, textures are read with `textureGrad`; plain reads have no defined derivatives there.
- Trees change shape with distance: `im.geometry` is swapped when a chunk changes its level of detail. The phone version of the shader (key `-low`) reads the rock from one side only and leaves two layers of relief out.
- `Kit.rock` is half flat, half round, and stays within about 0.5 to 1.5 of its radius.
- `dressCasa` in `js/city/santiago.js` has dice of its own (`nth`), so a change there moves nothing else in town.

## Africa (version 1.10)

A third world, `africa`, from the White Cape (21 N) to the Cape of Needles (35 S). No ship can sail there from Europe: the only way is the told passage.

| File | What |
|---|---|
| `data/south.js` | The passage: gates, four ways, landings on the way, landfall, words. `js/game/west.js` holds the rules for this one and for the crossing to the west; `side: 'south'` on a route picks `TUNE.south` |
| `data/seas/africa.js`, `africa-finds.js`, `africa-tale.js`, `africa-rowen.js` | The sea pack, the linked finds, the quest "The First Mark", the test points |
| `tools/coast-africa.mjs` | Makes `data/coast-africa.json`; after it run `node tools/build-ways.mjs` |
| `js/world/seas/africa.js`, `js/ui/seas/africa.js` | Shapes at sea, plates in the Rutter |
| `js/city/guinea.js` | Earth, leaf and mat houses for the five towns |
| `js/site/ochrecave.js`, `js/site/drawings-africa.js` | The cave of the quest and its drawings |

- `state.south` is to Africa what `state.west` is to the New World. The chapter opens with the page on Gibraltar, or when a ship simply sails to the Canary Sea. The New World opens the same way, with the pages of Land's End and Scilly or in the North Atlantic.
- `js/game/data/crossings.js` lists every place where a ship leaves one map for another: a named water, with a blue mark on the chart, a line under it and a ring in the corner map. `G.crossings()` gives those of a world with what is still missing, `G.crossingAt(p)` the one that a ship is in. `js/world/sea.js` opens the question once when she comes in, and not when the helmsman only passes through on the way to another place; after that there is a button. A test checks that the helmsman reaches each one from every harbour.
- In `BUILD` a Kit already stands where the find is, so `k.at(...)` there means a place in the world, not in the model: it moves the shape thousands of units away.

## East Africa, Arabia and India (version 1.11)

The world `africa` now reaches from the White Cape round the Cape of Good Hope to Hormuz, in one piece: there is no gate at the Cape. It has two waters (`CHARTS`), `africa` and `zanj`. A fourth world, `india`, holds the coast from the Indus to the Ganges, with Ceylon.

| File | What |
|---|---|
| `data/east.js` | The crossing: its three gates, the ways, the pages, the landfall, the words. `side: 'monsoon'` on a route picks `TUNE.monsoon` |
| `data/monsoon.js` | The wind for each month (`TOWARDS`), the pilots, what they shout, what is said on the bench, and all the numbers (`N`) |
| `js/game/monsoon.js` | What season and language do to a crossing, and the pilots' bench (`G.pilotBench`, used by the towns) |
| `data/seas/zanj*.js`, `india*.js`, `east-rowen.js` | The two sea packs, the linked finds, the test points |
| `js/city/monsoon.js` | Coral houses, palm roofs, wind towers and temples for the eight towns |
| `js/world/seas/{zanj,india}.js`, `js/ui/seas/{zanj,india}.js` | Shapes at sea, plates in the Rutter |
| `js/ui/ocean-land.js` | The small map of the crossing, made by `tools/build-ocean.mjs` |

- `state.monsoon` holds the pilot (`pilot`), when each one was last listened to (`heard`) and the counters. Season and language only change rolls, days and losses. No code may use them to refuse a crossing; `tests/east.test.mjs` sails in the worst month without a word and expects to arrive.
- A new flag for merchants needs three things: names (`shipNames` of a pack), a drawing (`FLAGS` in `js/world/ship.js`) and a language with that flag (`flags` in `speech`). Without names no ship can be made, and the sea does not open. A test checks it.
- In a Rowen point the month of `date` counts from 1.

## Asia (versions 1.12 and 1.13)

The world `india` is now called Asia, and reaches from the Indus to the Spice Islands and to the north of Japan in one piece. Its id stayed `india`, because saves say so. It has three waters, `india`, `spice` and `cathay`; nobody notices the lines between them.

| File | What |
|---|---|
| `data/seas/spice.js` | The pack: waters, finds, animals, goods, Malay. `spice-finds.js` has the linked finds, `spice-tale.js` the five-star quest with its place, `spice-rowen.js` the test points |
| `js/city/spice.js` | Shop houses with bent roofs, teak houses, mosques of many roofs, prangs and chedis for the five towns |
| `js/site/stonelotus.js`, `drawings-asia.js` | The hill on Java, and the pages of its notebook |
| `js/world/seas/spice.js`, `js/ui/seas/spice.js` | Shapes at sea, plates in the Rutter |
| `data/seas/cathay.js` | The same for China, Korea and Japan, with Chinese, Japanese and Korean; `cathay-finds.js`, `cathay-tale.js` and `cathay-rowen.js` belong to it |
| `js/city/cathay.js` | Town houses with grey tiles, storehouses, courtyards, coral walls, pagodas, gates and boats for the six towns of Northeast Asia |
| `js/site/calmflute.js`, `drawings-cathay.js` | The room on Mount Toham, and the pages of its notebook |
| `js/world/seas/cathay.js`, `js/ui/seas/cathay.js` | Shapes at sea, plates in the Rutter |
| `tools/coast-asia.mjs` | The coasts, by hand on top of the map data: straits, river mouths and small islands that the data leaves out |

- The sea roads have a sheet for each world (`SHEETS` in `js/game/roads.js`). After a change to a coast: `node tools/build-coast.mjs india && node tools/build-ways.mjs india`.
- The picture on a sign must be one of `icons` in `js/gfx/textures.js`, or the town does not open. A test checks it.
- The boats in a town's `boats` list lie at a height counted from the water, not from the quay.

## Oceania and the Pacific (version 1.15)

Oceania is a world of its own (`WORLDS.oceania`), from the Palaus to Pitcairn and from Hawaiʻi to Aotearoa. It lies across the line of 180 degrees, so its longitudes count on past it: Tahiti is at 210.5. `oceanic(lon, lat)` in `js/core/geo.js` draws the line to Asia.

| File | What |
|---|---|
| `data/seas/oceania.js` | The pack, with `oceania-finds.js`, `oceania-tale.js` and `oceania-rowen.js` |
| `data/pacific.js` | The eleven crossings: gates, doors, routes, seasons, scenes, and what season and language are worth |
| `data/pacific-games.js` | All words and numbers of the five little games |
| `js/game/pacific.js` | The games themselves: `ice`, `stars`, `winds`, `bread`, `reef`. Each is `{ begin, sane, show, move, end }`, and its whole state is one small object in `state.west.voyage.play`, so it survives a reload; `sane` throws away what has been damaged |
| `js/game/west.js` | Tells the voyage. A step of the kind `play` hands over to a game |
| `js/ui/board.js` | Their pictures (`playboard`) |
| `js/city/moana.js` | Canoes, houses and stones of the six harbours |
| `js/site/nanmadol.js`, `drawings-oceania.js` | The city on the reef, and the pages of its notebook |

- After a change to a coast: `node tools/build-coast.mjs oceania && node tools/build-ways.mjs oceania`.
- `state.pacific.maps` holds the worlds that she has come to over the Pacific; the row "Look at" of the chart reads it.
- A game must not wait for the dice to say something else (`do pick while same`): checks run with fixed dice. Take the old one out of the list and pick once.
- A lead (`LEADS`) can only point at a sight, never at an animal: only sights can be ringed on the chart.

## Antarctica (version 1.16)

The sixth world, and the only one seen from above the pole (`polar: true` in `WORLDS`): the map is round, north is outwards, and it ends at 57 degrees south.

- `northAt(x, z)` in `js/core/geo.js` is the direction of north at a place. The compass, the sky and the stars turn with it. On the other maps it is 0.
- `worldBox(world, side, ends)` gives the rectangle of any world. Do not read `bounds` as a rectangle: here it is a circle.
- `DRAKE` is a harbour that is only a point at sea (`open: true`, radius 0). It stands where other code expects a harbour of the map. Nobody can put in there, and a lost ship is taken to Buenos Aires.
- `js/world/seas/land-antarctica.js` shapes the land, `ICE_COLOR` in `js/world/terrain.js` colours it. The pack `js/game/data/seas/antarctica.js` has seas with names, and no finds, people or ships.
- The crossing: `js/game/data/antarctic.js` holds its words, routes and seasons, `waves` in `js/game/pacific.js` its little game. A side of the ocean that has its own guide and little game is listed in `GUIDED` (`js/game/data/west.js`).
- After a change to the coast: `node tools/build-coast.mjs antarctica && node tools/build-ways.mjs antarctica`. Shelves, small islands and stranded tables of ice are in `tools/coast-antarctica.mjs`.
- `seasonOf(month, south)`: south of the line January is summer, on every map.

## America (version 1.14)

The world of the Caribbean is now called America, and reaches from Labrador to Cape Horn, with the ocean on both sides. Its id stayed `indies`, because saves say so. It has three waters: `norumbega` (the north), `indies` (the Caribbean) and `peru` (the south). `pacific(lon, lat)` in `js/core/geo.js` says on which side of the land a place lies; each of the two new waters has both.

| File | What |
|---|---|
| `data/seas/norumbega.js` | The pack of the north, with Algonquian and Nahuatl; `norumbega-finds.js`, `norumbega-tale.js` and `norumbega-rowen.js` belong to it |
| `data/seas/peru.js` | The same for the south, with Quechua and Tupi; `peru-finds.js`, `peru-tale.js`, `peru-rowen.js` |
| `data/isthmus.js` | The ship carried over the Isthmus of Panama. It is told like a crossing, but both of its ends lie on this map (`js/game/west.js`) |
| `js/city/america.js` | Houses of the ten towns: bark lodges, mat houses, fishing stages, adobe, balconies |
| `js/site/snakeday.js`, `drawings-norumbega.js` | The square of Chichén Itzá, and the pages of its notebook |
| `js/site/sunknot.js`, `drawings-peru.js` | Machu Picchu before sunrise, and its pages |
| `js/world/seas/norumbega.js`, `peru.js`, `js/ui/seas/norumbega.js`, `peru.js` | Shapes at sea, plates in the Rutter |
| `tools/coast-america.mjs` | The coasts, by hand on top of the map data: the Strait, river mouths, small islands |

- `worldAt(x)` tells the worlds apart by x; America is everything below -76000.
- After a change to a coast: `node tools/build-coast.mjs indies && node tools/build-ways.mjs indies`.
- A helmsman from one ocean needs a very long way to the other. Tests that measure a way start from a harbour on the same side.
- Vinland lies on this map, so it can be sailed to, as well as reached by the northern crossing.

## One Europe (version 1.7)

Up to 1.6 every sea had a chart, a scale and a scene of its own, and passages led from one to the next. Now all of Europe is one world with one scene, and a ship sails from Bergen to Alexandria without a break.
Only America, Africa, Asia, Oceania and Antarctica are other worlds, because the ocean between them and Europe is told and not drawn.

- **Worlds and waters.** `WORLDS` has the projection, the coast and the grid of ways. `CHARTS` are the *waters* of a world: which pack a place belongs to (`claims`), its climate, and how fast a ship runs there (`swift`). `chartAt(x, z)` needs both numbers. Nothing in the game may notice the line between two waters.
- **Projection.** One degree of longitude is 677 units everywhere in Europe. Round England a degree of latitude is 1112 units; south and north of it the scale follows the latitude, as on a Mercator chart, so that coasts keep their shape. Places are always written as longitude and latitude.
- **Shore distance** (`coast.js`) is worked out in small tiles, when somebody first asks for them. The land (`land.js`), the near coast in the water shader (`water.js`), and the finds, landings and rocks of `sea.js` (`gather`) are made in the same way, for the surroundings of the ship only.
- **Ways** (`ways.js`, `helm.js`). The helmsman reads a grid that `tools/build-ways.mjs` makes from the coast. Run it after every change of a coast; a test fails if it is forgotten.
- **Swift.** With open water all round her a ship runs up to `swift` times as fast, and slows down near a shore, a fight or a spyglass. `way.left` counts such water as shorter, so that times come out right. It is the same number on every sea of Europe (`SWIFT` in geo.js), and a test keeps it so. The gauge shows knots over the chart against the calendar (`knotsOf`), and beyond `TUNE.sea.hull` only a quarter of any further drive counts (`hullSpeed` in ways.js).
- **Rough distances** for cards and stores come from `js/game/roads.js`, a net of sea roads drawn by hand. A new sea needs its corners there.
- **Old saves** are moved to the new positions once (`fromOld`, `state.geo`).

## The great rivers (version 1.24)

- `js/core/river-ways.js` (generated) holds the way of each river that a ship can sail, `js/core/rivers.js` what it is like. `riverAt(x, z)` says which river a place is on and how far up, `currentAt(x, z, month)` how the water pushes, `forestAt(x, z)` how thick the forest stands.
- The bed is cut into the coast itself (`tools/build-coast.mjs`), so the helmsman, the shore and the chart need to know nothing about rivers. A river is about 40 units wide, wider than life, or no ship could turn.
- `U.uMud` (js/world/shade.js) is the colour of the river that the ship is on. Water and banks both read it, so all the water in view has one colour.
- `data/rivers-<world>.json` are thin lines for the chart only. They are fetched with the chart, not with the game.
- `state.rivers` = `{ id: day }`, the rivers whose end was reached.
- `roads.js`: `seaRoad` goes down one river, over the sea and up the other.

## The sky

`js/world/heavens.js` reckons where the sun, the moon, five planets and the stars stand, from `state.day` and the ship's latitude and longitude. It uses no 3D library, so
the rules use it too: `G.sunHeight()` decides when a lookout has "Darkness". The clock is a sundial: noon is when the sun is highest at that place.
`js/world/stars.js` draws the stars, the Milky Way and the moon for the sea (`sky.js`) and the towns (`city/env.js`); colours and light follow the height of the sun, never the hour.
`js/ui/skychart.js` is "The sky tonight", opened from the calendar. In towns +z is south, as on their maps.

`js/world/stars-data.js` and `js/game/data/constellations.js` are made by `tools/build-stars.mjs` from the Yale Bright Star Catalogue and the figures of d3-celestial
(Copyright (c) 2015, Olaf Frohn, BSD-3-Clause). Only constellations that were drawn on globes in 1588 are named. Kepler's new star of 1604 is in it.
Drawn larger than life: the moon and the sun. Left out: refraction, eclipses of the sun, comets.

## Chart, journal and Rutter (version 1.17)

- **Two orders of discoveries.** `cat` (`CATEGORIES`) says where a find belongs, which chapter opens it and how it is looked at. `sorted` (`SORTS`) says what it is, and only that is shown in the Rutter. `game.total(key)`, `countFound(key)` and `rutter(key)` take either. A sealed or linked page is under `sealed` until it is found (`G.sortNow`).
- **Chart.** The lower part folds away (`folded`, kept while the page is open); its size is watched, so the canvas is measured anew. Crossings are chosen by their mark or their name on the map: `paintGates` notes where it drew them (`c.at`, `c.sign`).
- **`G.mapsSeen()`** gives the worlds for "Look at": by crossings, and `state.flags.maps`, which Rowen's points beyond Europe fill with all of them.
- **Journal.** All oceans share the tab `crossings`; a new one is a line in `WAYS` (`js/ui/west.js`). The bus event `west` still takes `south`, `monsoon` or `pacific`.
- **Sheets of their own.** The Rutter (`ui.openRutter(cat)`) and the Party with its tab Standing (`ui.openParty(tab, more)`) are not in the journal. `ui.openJournal('sights' | 'party' | 'standing')` still leads there.

## Hearing of a continent (version 1.30)

- `js/game/lands.js` holds the rules, `js/game/data/lands.js` the finds, favours, whispers and words. `state.lands` is described at the top of the first.
- `G.landKnown(world)` is the one question to ask: Europe, whatever she has been told of, and wherever she has been. `G.crossings()`, the chart, the corner map and the Rutter go by it. `G.learnLand(world)` opens one and its journal.
- `G.openOcean()` at a gate to an unknown world shows `G.landEdge`, and starts nothing. A crossing back to Europe is never shut.
- `G.settleLands()` runs after loading and after Rowen is set up. A save from before 1.30 (no `lands`) keeps every continent whose journal was open, and all that was on the charts of the far maps where she had been.

## Markets (version 1.33)

- **Files.** `js/game/market.js` (all sums), `js/game/data/market.js` (the markets, the year, the news, the tastes), `js/ui/market.js` (the one sheet), `TUNE.market`. Kinds of goods: `CATS` in `data/goods.js`.
- **A new town** needs only `market` in its own file, see `data/towns/index.js`. London, Amsterdam and Santiago stand in `data/market.js`. A house opens it with `G.openMarket(id)`.
- **Game API.** `marketList(id)`, `marketQuote(good, n, side, id)`, `marketSell(good, n, id)`, `marketBuy(good, n, id)`, `marketInfo(id)`, `marketHaggle(id, way)`, `marketAsk(id)`. Without an id they mean London.
- **Nothing but trade is stored** (`state.market`). Drift, news and guests are reckoned from the day and `seed`, so every town has its price on any day, visited or not.
- **Room for tariffs, war and a black market.** `G.marketRules.push({ id, apply({ G, s, market, good, id, side, role }) })` returns null, or `{ k }` (a factor), `{ ban }` (a text: the good is refused).
  A tariff is one rule that reads its own state; a war is a rule with factors and bans; a black market is one more entry in `MARKETS` with an id of its own and `port`, for which the rule does not ban. None of them is in the game yet.

## Achievements (version 1.21)

- **Files.** `js/game/data/honours.js` (the list; an entry is all that a new one takes), `js/game/honours.js` (facts and rules), `js/ui/honours.js` (the sheet, the card in the journal), `TUNE.honours`.
- **When.** `G.beforeSave` runs before every save, whoever asks for it (an autosave, a new scene, the menu, Rowen), and looks at the facts. An error there never stops the save. Install it last, since it reads all the others and writes only `state.honours`. An `honour` event on the bus shows a banner; it is no panel, so it never stops the ship.
- **Round the world.** `trail.at` is the longitude counted on past 180. Crossings may jump, as long as each jump is less than half the world. Antarctica is not counted, or a walk round the pole would do. `G.towHome` breaks the lap.
- **Kept.** `lifeRecord()` carries `honours` and `honour` (the worn one); older records have neither. `G.everEarned()` is what any captain in this browser has earned, for the title screen.

## Tavern girls and family (version 1.28)
- `state.hearts` (keys at the top of `js/game/hearts.js`) holds everything about courting, the marriage, and a birth that is not told yet. A new captain gets `freshHearts()`. Wife and children themselves are members of the party, `bond: 'wife' | 'child'`; the people made in play are in `state.party.people`.
- `game.girlDoor(house)`, `game.hearts()`, `game.family()`. Inside: `G.girlChoice(house)` for inns, `G.keptBy(find)` for whoever tells about finds, `G.wifeOf()`, `G.weds(girl)`, `G.bear(birth, name)`, `G.keepFamily()`, `G.familyWords()`.
- `family.js` tells one thing at a time (a birth, then birthdays), and only when `G.live` is not quiet, nobody is dying and no battle is on. What happens on a quiet voyage waits for `G.flushEdge`.

## Professions and governments (version 1.20)

- **Files.** `js/game/careers.js` (rules), `js/game/data/professions.js`, `nations.js`, `service.js` (stations and councils), `js/ui/careers.js` (tree, card, section of the journal), `TUNE.careers`.
- **State.** `state.service`, explained at the top of `careers.js`. A save from before it keeps all its experience as credit.
- **Game API.** `job()`, `jobTree(branch)`, `takeJob(id)`, `nations()`, `trust(id)`, `seatAt(port, house)`, `openSeat(id)`, `errandLine(id)`; inside the rules also `G.addTrust(id, n, quiet)` and `G.serviceChoices(port, house)`, which a house adds to its own choices.
- **Hooks.** It wraps `G.fx`, `G.gear`, `G.quickEar`, `G.addXp`, `G.questEvent` and `G.arrivePort`, so it is installed after the towns. It reads `G.company()` and `G.isHonoured(id)` of the patrons, and writes nothing there.
- **Panels.** A talk panel with `narrated: true` shows its text without quotation marks around it.

## The water (version 1.34)

One system for every sea and harbour. To change how a sea looks, change numbers in `js/world/water-numbers.js`, not shaders.

| File | What it holds |
|---|---|
| `js/world/waves.js` | Four trains of Gerstner waves. The same sum in JavaScript (`waveHeight`, on which ships float) and in GLSL (`WAVE_GLSL`): change both, `tests/water.test.mjs` compares them |
| `js/world/water-numbers.js` | `PALETTES` (home, tropic, cathay, polar), `SEA_STATES` (calm, breeze, rough, storm, mist, harbour), `STATE_OF` (weather to state), `TIERS` (full, light, plain), the drifting layers of small waves |
| `js/world/water-look.js` | The baked maps, and the GLSL for small waves, sky mirror, glitter and foam, shared by sea and harbours |
| `js/world/water.js` | The sea: colour by depth, surf, foam at the hull, bow wave, wake. `js/city/env.js` `makeRiver` is the harbour |

- `water.set(weather)` names a state, and the numbers ease over to it; `water.set(weather, true)` jumps, for a new scene only.
- The layers' offsets wrap at 1. A second sample of a layer must use a whole multiple of its coordinates, or it jumps when the offset wraps.
- Slow machines: `js/gfx/pace.js` lowers sharpness first, and `js/main.js` then calls `setTier('light' | 'plain')`: fewer waves and fewer layers.
- The maps in `art/water/` come from `python tools/blender/water_lookdev.py -- --bake=art/water`; `-- --render=dir` draws the four reference pictures. If a map is missing, one is made in code.
- `node tools/water-shots.mjs --out=/tmp/w` takes the fixed views; `--time` measures drawing, `--frames` writes a strip to look for flicker.
