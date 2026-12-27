# Albion Tides: art brief

For the artist (Cucu, or anyone) who makes images and 3D models for the game. The game already draws
everything itself, so every item here is optional. Send one file or all of them; each replaces its
built-in version the moment it is installed, and a missing or broken file simply falls back.

## 1. The look in one paragraph

London in the spring of 1588, as a hand-painted miniature: warm, crooked and busy. Think of a
storybook gouache of a Tudor port, or a wooden toy town left in late-afternoon sun. Shapes are simple
and slightly exaggerated (big gables, leaning storeys, chunky beams, sagging roof ridges), surfaces
are painterly with visible brush marks, and light is golden with cool blue shade. Friendly and a little
humorous. **Not** photo-real, not grim, not grey, not high fantasy.

**Original work only.** Do not copy characters, buildings, logos or interface art from any existing game,
film or book, and do not name one in a prompt. No writing, watermarks or signatures in any image.

### Palette

| Use | Colours |
|---|---|
| Plaster | `#fff3d9` cream, `#f7dfae` straw, `#efc9ae` blush |
| Oak beams | `#7d583a`, `#5d483b` |
| Roof tile, brick | `#b5654a`, `#9c5a44`; stone dressings `#f6ead2` |
| Lead and copper roofs | `#8b98a3`, `#a7cdc6` |
| Cloth accents | madder red `#b5402f`, river blue `#2f6a80`, moss `#5f8040`, ochre `#d1902f`, plum `#7d3b62` |
| Gold (goals, signs) | `#ffcf57`, `#f1d38a` |
| Thames | deep green `#1c3b36`, golden highlights |
| Night | sky `#0b1535`, moonlight `#9db8ff`, lamplight `#ffa552` |

The game's own picture is graded towards warm light and cool blue shade (`js/gfx/style.js`), so paint textures
in plain, slightly soft colours: a picture that is already strongly tinted will come out too yellow.

## 2. How to install a file

1. Save the file in the `art/` folder, named after its slot (`tavern.glb`, `tex-roof.webp`).
2. Add one line to `art/manifest.json`: `"slot-name": "file-name"`.

```json
{
  "tavern": "tavern.glb",
  "tex-roof": "tex-roof.webp",
  "portrait-meg": "portrait-meg.webp"
}
```

3. Reload the page. The browser console prints `[art] could not load ...` if a file is broken.

Names are lower case with hyphens. Remove the line to go back to the built-in art.

## 3. 3D models (`.glb`)

Rules for every model:

- **Format:** one binary glTF 2.0 file (`.glb`) with textures inside. No Draco, meshopt or KTX2 compression
  (the game does not ship those decoders).
- **Units:** 1 unit = 1 metre. **Up is +Y. The front (street door, or a person's face) looks towards +Z.**
- **Origin:** on the ground, at the centre of the footprint.
- **Materials:** 1 or 2, base colour texture up to 1024 px (WebP, PNG or JPEG), roughness about 0.9, metalness 0.
  Paint soft shade into the texture. No lights, cameras or ground plane in the file.
- The game scales the model evenly until it fits the footprint below, puts its front wall on the street line and
  sets it on the ground. A model that is wider or deeper than the box is shrunk, so keep to the proportions.
- **Leave out the sign, name and people.** The game hangs its own readable sign and puts the doorway trigger at
  the spot in the "Door" column. Collision always uses the footprint in this table.

### Buildings

Size is width (X) x depth (Z) x height to the top. "Door" is its X position seen from the street, + is right.

| Slot | Size, m | Door | Triangles | What it is |
|---|---|---|---|---|
| `harbour` | 17 x 11 x 15 | 0 | 6k | Harbour office: stone ground floor with arches, cream plaster and oak above, bell cupola and flag |
| `tavern` | 15 x 12 x 13 | 0 | 8k | The Mermaid's Elbow: ochre plaster, dark beams, sagging tile roof with three gables, big warm windows, ivy, smoking chimneys |
| `shipyard` | 18 x 12 x 11 | +4.4 | 6k | Plank workshop, left two thirds open to the street, office on the right, hoist beam, timber stacks |
| `market` | 24 x 12 x 15 | 0 | 8k | Timber market hall on oak posts, open ground floor, clock gable, cupola. The player can walk between the posts |
| `adventurers` | 15 x 11 x 15 | 0 | 8k | Stone ground floor, timber above, round corner turret with a golden armillary sphere, green shutters |
| `merchants` | 16 x 12 x 17 | 0 | 8k | Rich brick and pale stone hall, curved Flemish gables, columned porch, slate-blue roof |
| `admiralty` | 14 x 11 x 17 | 0 | 6k | Red brick with stone corners, balcony, battlements, tall flagpole |
| `bank` | 13 x 12 x 11 | 0 | 5k | Pale stone, four heavy columns and a pediment with a gold coin, iron-studded door, barred windows |
| `library` | 18 x 11 x 17 | 0 | 8k | Small gothic stone hall, coloured pointed windows, gabled entrance tower, thin spire, ivy |
| `tailor` | 9 x 11 x 14 | 0 | 6k | Tall narrow rose-plaster house, two bay windows full of cloth bolts, striped awning, flower boxes |
| `church` | 60 x 40 x 46 | 0 | 20k | Old St Paul's: long gothic nave, transepts, great square tower **without** a spire. The door is in the south transept |
| `palace` | 44 x 24 x 22 | 0 | 15k | Tudor brick palace: gatehouse with two octagonal towers and copper caps, clock, long battlemented wings |

### People and ships

| Slot | Size, m | Triangles | Notes |
|---|---|---|---|
| `player` | 1.75 tall | 8k | The young captain. Head a little large (about 1/6 of the height). Rigged, with clips named `idle`, `walk`, `run`: looping, in place (no forward movement), walk about 2 m/s, run about 6 m/s. Without clips the game adds a simple bob. Replaces the avatar, so the tailor's colour choices no longer show in the city |
| `townsfolk` | 1.72 tall | 3k | One ordinary citizen, same rig rules, used for all passers-by and stallholders. Named people keep their own look |
| `ship-small` | about 19 long, 6 wide | 8k | The player's first ship, shown **at sea** (the moored ship in the city stays built-in). Long side along Z with the **bow towards -Z**, the one exception to the front rule. Sails set. Scaled to length by the game. Later ships use the slots `ship-hoy`, `ship-pinnace`, `ship-flyboat`, `ship-barque`, `ship-race`, `ship-galleon` |

| `hull-balinger` | 10 units long, bow towards -Z | 20k | The first ship's hull with decks, masts, gear and crew, **without sails, yards, flags and rigging**: the game keeps moving those. At sea and at the quay. The lines and the places of the masts must be those of `hullGeometry()` in `js/world/ship.js`; other classes take `hull-<class>` in the same way. `ship-small` replaces the whole ship and wins over it |

### Models made in Blender by script

`tools/blender/` makes `wild-minke`, `wild-puffin` and `hull-balinger` with Blender's Python module: no window and no graphics card needed.
The head of `common.py` says how to install it. The shapes, the painting and the swimming stroke are all in the script, so change
the script and run it again, and never edit the .glb. `minke.py` is the pattern for an animal (a dense body is baked onto a light one),
`balinger.py` for a ship or a building (one painted map, shade in the corners of the mesh). To check a new one, look at it
in the game's own light: a face that points inwards gives no error and only looks hollow or dark.

**Towns** are put together from kits. Each kit is made once and serves every town that names it in its plan (`pack: [...]`):

| Kit | What it holds | For |
|---|---|---|
| `street` | barrel, crate, sack, bench, table, stalls, lamp post, conduit, carts, haystack, trees | any town |
| `harbour` | crane, bollard, rope, nets, anchor, cannon, quay wall, ship on the slip | any port |
| `walls` | a length of town wall, tower, gate | any walled town |
| `stone-bridge` | an arch with its pier, a house across the road, the gate | any wide river |
| `timber-houses` | nine houses for a row, five for a corner, two for a bridge, a cottage | the north of Europe |
| `london` | London's own sights | London |
| `dutch-houses` | seven stepped-gable houses with a wooden shop front, 2 and 3 floors | Dutch and Flemish towns |
| `hanse-houses` | eight brick houses with a gable of piers, 3 and 4 floors, three with a stone terrace | Hanseatic towns |
| `spanish-houses` | six limewashed houses with iron cages, balconies and a lookout, 2 and 3 floors | Spain and its colonies |

Each is `art/kit/<kit>.bin`, with `<kit>-light.bin` for phones, both listed in `art/manifest.json` as `kit-<kit>` and `kit-<kit>-light`.
All share the surfaces in `art/kit/surfaces/`, each with its slopes in `<name>-n.webp`. From the repository:

1. `node tools/blender/record.mjs work/kits.json` runs the game's own building code and notes every wall, beam, window and roof, piece by piece.
   So a change to a piece in `kit.js`, `landmarks.js`, `props.js` or `works.js` reaches Blender by itself.
2. `python tools/blender/town_kits.py work/kits.json . [kit ...]` builds each piece again in detail, lets Blender work out the shade, and packs the kit.
3. `python tools/blender/surfaces.py . [name ...]` paints the surfaces.

The three kits of city styles come from another script, because their houses are grown from a grammar and not noted from the game:
`python tools/blender/town_styles.py . [kit ...]` (about 30 s each). A town of `plan.js` takes them with `model: 'dutch' | 'hanse' | 'spanish'` in its `style`,
others through `styled()` in `js/city/styles.js`; both also need the kit in `pack`. The town's own colours go onto the walls and roofs.
Keep a whole town under 120,000 triangles in its light form.

A new kit, for example for Oceania: write its pieces in code as ever, add `start('<kit>')` and a `rec(...)` line for each piece to `record.mjs`,
two lines to the manifest, and wrap the pieces in `modelled()` (`js/city/pack.js`), which takes the model wherever there is one.
The code still places every lamp, door and wall to bump into; a kit only gives the looks, and without it the town is built by code as before.
A `.glb` in one of the slots above still wins. `tests/kits.test.mjs` checks every kit and every town in its `PLANS`.

**People** come from one wardrobe, `art/people/`, which every town loads, with or without kits: five heads, hair, beards, hats, clothes, things to carry. `python tools/blender/people.py work/people [piece ...]`
models the pieces, `--pack .` writes the files. The texture holds shade and amounts of tint, no colours, so one doublet serves every colour of cloth.
A new garment is an entry in `LIST` there and a line in `outfit()` of `js/gfx/people.js`. A thin cloth needs a net (`net_apron`, `net_cloak`), or it is torn when it is made light,
and a box that is wider than its folds.

**Whole people** (`person-<name>`, `person-<name>-light`) are single figures with their own clothes, bones and clips (`idle`, `walk`, `run`, `talk`), in metres, feet at zero.
`tools/blender/people_glb.py` makes them. A town invites them with `guests` in its `folk`: the id of a named person, `stall` (one stallholder) or `walker` (one passer-by).
They keep one set of colours, so each stands in a town only once. Limits: 17,000 triangles, 4,600 on phones.

### Wildlife (lifelike)

**These are the one exception to the painted look.** The aim is an animal close to its true appearance: right proportions,
real markings, natural colour, believable movement. Photographs may be used as reference, not as textures you have no right to.
The game already moves each animal along its path (surfacing, circling, gliding), so the model only has to look right and
move its own body.

- One `.glb` for each species. +Y up, **nose or bill towards +Z**, true size in metres, the middle of the body at the origin.
- Rigged, with looping clips in place. The game looks for these words in the clip names: `swim` (whales, dolphins, shark),
  `fly` and `sit` (birds), `idle` (seals, flowers). Without a `sit` clip the birds on the water are left out.
- One material, base colour up to 1024 px (2048 px for the whale and the shark), a normal map if it helps, roughness 0.4 to 0.7 for wet skin.
- Several copies are shown at once, on phones too: keep to the triangle counts. The game scales the model to the size it needs.

| Slot | Species | True size | Triangles | Look for |
|---|---|---|---|---|
| `wild-porpoise` | Harbour porpoise, *Phocoena phocoena* | 1.6 m long | 6k | Small, blunt head with no beak, low triangular fin, grey back fading to a pale belly |
| `wild-dolphin` | Common dolphin, *Delphinus delphis* | 2.2 m long | 8k | Hourglass pattern: ochre patch in front, pale grey behind, dark cape in a V under the fin |
| `wild-minke` | Minke whale, *Balaenoptera acutorostrata* | 8 m long | 12k | Pointed snout, white band on each flipper, curved fin two thirds along |
| `wild-shark` | Basking shark, *Cetorhinus maximus* | 7 m long | 12k | Huge open white mouth, gill slits nearly round the head, tall fin, mottled brown-grey |
| `wild-puffin` | Atlantic puffin, *Fratercula arctica* | 0.55 m wingspan | 4k | Summer bill in blue, yellow and orange-red, white face, orange feet |
| `wild-shearwater` | Manx shearwater, *Puffinus puffinus* | 0.8 m wingspan | 4k | Black above, white below, long stiff wings, a `fly` clip that is mostly gliding |
| `wild-brent` | Dark-bellied brent goose, *Branta bernicla bernicla* | 1.15 m wingspan | 4k | Black head and neck with a small white collar, dark belly, white stern |
| `wild-pups` | Grey seal pup beside its mother, *Halichoerus grypus* | 1.8 m long (the mother) | 10k | White fluffy pup, long Roman nose on the adult, one base |
| `wild-thrift` | Thrift, *Armeria maritima* | cushion 0.3 m wide | 2k | Tight green cushion with pink pompom flowers on thin stalks |

`Sea-Fire` is light in the water and needs no model. Painted or photographic plates for the notebook and the discovery card go
in the slots `plate-<id>`, 880 x 768, WebP: the same ids without `wild-`, any sight, and the sealed pages
(`wisps`, `mirage`, `bells`, `ring`, `elmo`, `geese`, `aurora`).

## 4. Tiling textures

Square, **seamless on all four sides**, 512 or 1024 px, WebP (quality 85) or PNG, under 400 KB. Flat, even light:
no cast shadows, no perspective, no single eye-catching mark that shows the repeat. The game multiplies them by
tints (cream, blush, straw and so on), so keep them light and moderately coloured.

| Slot | Covers | Content |
|---|---|---|
| `tex-cobble` | 3.1 x 3.1 m | Rounded street cobbles, 14 to 18 stones across, warm grey-brown |
| `tex-plaster` | 3 x 3 m | Pale cream lime plaster, nearly white, soft trowel marks |
| `tex-brick` | 2.4 x 2.4 m | Tudor brick, 24 courses, soft red to brown, pale mortar |
| `tex-roof` | 3.6 x 3.6 m | Clay roof tiles, 16 rows, lower edges towards the bottom of the picture, terracotta |
| `tex-stone` | 4 x 4 m | Squared limestone blocks, 10 courses, pale honey |
| `tex-planks` | 2.4 x 2.4 m | 8 weathered boards running up and down the picture, pale brown |

## 5. Images

| Slot | Size | Format | Content |
|---|---|---|---|
| `title-bg` | 1920 x 1080 | WebP or JPEG, under 500 KB | London from the river at golden hour. Keep the left 45% calm and darker for the title and buttons, main interest right of centre |
| `harbour-concept` | 1600 x 900 | WebP or JPEG | Mood painting of the quay. Reference and store art, not shown in play |
| `portrait-<id>` | 512 x 640 | WebP or PNG, under 150 KB | Head and shoulders, three-quarter view, looking slightly towards the viewer, face in the upper middle, plain dark painterly background |

Status: installed are `title-bg`, all 16 portraits, a plate for every page of the Rutter, all six textures, 16 pop-up
pictures, four of the five clue pages, `wild-minke` and `hull-balinger` (made in Blender by script, see section 3) and `wild-dolphin` (Cucu's packs 1, 2 and 4 to 10; Bee chose gouache for the title and
the world, watercolour for portraits and charts). `page-prints` still waits for a repaint: it must show boot prints, with a
sole and a heel, going in beside the dog's, and only the dog's coming back. `tex-stone` was made less yellow, because the
game's warm light adds its own. Before new art goes in, look at all four edges of every plate for a sliver of the
neighbouring picture (packs 6 to 10 had many), and check that a model's faces point outwards: `wild-dolphin` came inside out,
which shows as a dark animal looking pale.
A painted plate is shown in full and half-known; a find known only by
its outline keeps the drawn shape. The title picture replaces the living city as soon as it has
loaded; upright phones show the part from the ship to the cathedral, which `css/art.css` places above the buttons, so a new
picture needs its ship and landmark at about the same spots or new numbers there. Portraits show at 4:5 in the talk and place
panels and square in small lists. `harbour-concept` is reserved and not shown.

Cucu's pack 3 is a set of drawn reference sheets, not models. The shapes are built in code from them: landmarks in
`js/world/crags.js`, puffin and dolphin in `js/world/beasts.js`, the first ship in `js/world/ship.js`, town houses in
`js/city/landmarks.js`, the captain in `js/gfx/character.js`. A model file in one of the slots below still replaces them.

### Pictures for events, letters and places (version 0.5)

Every pop-up now has a picture at its head. Until a file is there, the game draws an engraving with the right hour and weather. **Size 1200 x 480**, WebP, under
200 KB, main interest in the middle (phones cut the sides), no text.

| Slot | Shown | Ids are in `js/game/data/` |
|---|---|---|
| `event-<id>` | Random events at sea | `events.js` |
| `tale-<id>` | Adventures ashore and at sea; the opening of a long quest (`tale-seaclock`) | `adventures.js`, `tales.js` |
| `landing-<id>` | Coming ashore at a cove | `sights.js`, `LANDINGS` |
| `find-<id>` | The scene in which a hidden wonder or linked find is met | `secrets.js`, `relics.js` |
| `sail-<id>`, `villain-<id>`, `pirate` | Meetings with a named ship, a named pirate, any pirate | `diversions.js`, `seas.js` |
| `link-<id>` | Two pages that belong together | `relics.js` |

| Slot | Size | Content |
|---|---|---|
| `plate-<id>` | 880 x 768 | The page in the Rutter and on the discovery card, for a find that is rightly known. Ids of all sights, creatures (without `wild-`), wonders and linked finds (`pharos`, `boatgrave`, `seadragon`, `sunkwood`, `lyonesse`, `garefowl`, `dogger`, `seaclock`). The game makes the half-known and unknown versions itself |
| `page-<id>` | 1040 x 728 | Pages of the long quest, also shown on the wall under Binham: `page-slab`, `page-painting`, `page-prints`, `page-table`, `page-key`. **These carry clues.** Keep: five holes at heights low, high, middle, high, low; five strokes beside a young moon; the numbers in the table |
| `site-wall`, `site-floor`, `site-rock` | 1024 square, seamless | Squared blocks, paving and bare chalk under Binham |

### Portrait list

| Slot | Person | Look |
|---|---|---|
| `portrait-pettigrew` | Wat Pettigrew, harbourmaster | Broad, full grey beard, slate-blue coat, brimmed hat, dry humour |
| `portrait-quill` | Dame Philippa Quill, Adventurers' Guild | Grey hair, deep green gown, tall hat, ruff, bright curious eyes |
| `portrait-fenn` | Tobias Fenn, Merchants' Guild | Stout, short brown beard, plum doublet and cloak, gold trim, pleased with himself |
| `portrait-holloway` | Captain Rafe Holloway, Admiralty | Brown skin, black moustache, crimson coat, dark cloak, upright |
| `portrait-meg` | Meg Harrow, tavern keeper | Curly auburn hair under a cream coif, brown dress, apron, sleeves rolled, laughing |
| `portrait-crale` | Jasper Crale, banker | Thin, pale, all in black, tall hat, thin smile |
| `portrait-tull` | Reverend Amos Tull, vicar | White hair, short beard, black gown, soft flat cap, kind and absent-minded |
| `portrait-joan` | Joan Ketteridge, shipwright | Strong build, tanned, rust-red headscarf, leather apron, wood shavings |
| `portrait-bewick` | Dr Lucian Bewick, librarian | Long white beard, violet scholar's gown, flat cap, ink on fingers |
| `portrait-lacey` | Sir Edmund Lacey, the Queen's under-secretary | Neat brown beard, navy doublet, red cloak, fine ruff, guarded |
| `portrait-etienne` | Étienne Marchand, tailor | Black curls, moustache, teal doublet, pins in the cuff, amused |
| `portrait-nell` | Goody Nell Sparrow, market trader | Round and weathered, straw hat, moss-green dress, herring in hand |
| `portrait-pip` | Pip, mudlark | About ten, freckles, sandy curls, cap too large, muddy cheeks, grin |
| `portrait-ned` | Old Cuttle, retired sailor | White beard, faded red hood, sea-blue smock, deep wrinkles |
| `portrait-kit` | Kit Merriweather, player | Dark skin, long dark hair, mustard doublet, feathered red hat, theatrical |
| `portrait-griet` | Griet van der Zee, Antwerp weaver | Fair hair in a bun, white coif, dusty blue dress, thoughtful |

## 6. Prompts to paste

Put this **style line** at the end of every image prompt:

> hand-painted gouache storybook style, warm golden late-afternoon light, cool blue shadows, visible brush strokes,
> simple slightly exaggerated shapes, Elizabethan England 1588, cream plaster, oak brown, terracotta, moss green,
> river blue and touches of gold, cheerful, original design, no text, no lettering, no watermark, no signature

Put this **model line** at the end of every 3D prompt:

> stylised low-poly game asset with hand-painted texture, single building or figure only, no ground, no sign, no text,
> front facing +Z, Y up, clean closed mesh, matte materials, warm painterly colours, original design

### Models

- **harbour**: Tudor harbour office, wide two-storey building, honey stone ground floor with two arches each side of a
  blue plank door, cream plaster upper floor with dark oak framing, hipped clay-tile roof with two dormers, small
  bell cupola with a copper cap in the middle, 17 m wide, 11 m deep, 15 m tall.
- **tavern**: crooked Tudor riverside inn, stone ground floor with wide leaded windows and a red door, ochre plaster
  upper floor leaning out over the street with dark herringbone beams and a central bay window, sagging
  clay-tile roof with three gables, two large brick chimneys, ivy, flower boxes, 15 m wide, 12 m deep, 13 m tall.
- **shipyard**: Tudor shipwright's workshop, tall plank barn, left two thirds open at the front with heavy oak posts and
  braces, timber stacks inside, small office with green door on the right, hoist beam under a gable, sagging tiled roof,
  18 m wide, 12 m deep, 11 m tall.
- **market**: Tudor market hall raised on oak posts with an open ground floor, red door in the centre, cream upper floor
  with diamond-pattern beams and a row of windows, big central gable with a blue and gold clock, tiled roof, bell
  cupola, 24 m wide, 12 m deep, 15 m tall.
- **adventurers**: explorers' guild hall, stone ground floor with an arched green door, timber-framed upper floor, tall
  tiled gable, round stone turret on the right corner with a conical copper roof and a golden armillary sphere, ivy,
  15 m wide, 11 m deep, 15 m tall.
- **merchants**: wealthy merchants' guild, pale stone ground floor, red brick upper floor with tall stone-framed windows,
  two curved Flemish gables at the front, columned porch with a blue arched door, blue slate roof, gilded cupola,
  16 m wide, 12 m deep, 17 m tall.
- **admiralty**: naval office, red brick with cream corner stones, arched navy-blue door, stone balcony, tall windows,
  brick battlements, tall bare flagpole, 14 m wide, 11 m deep, 17 m tall.
- **bank**: small severe Renaissance bank, pale stone, broad steps, four thick columns, pediment with a plain gold coin,
  dark studded door, barred windows, low violet-grey lead roof, 13 m wide, 12 m deep, 11 m tall.
- **library**: small gothic library in honey stone, buttresses, pointed stained-glass windows, square entrance tower
  with battlements and little pinnacles, arched oak door, steep lead roof with one thin spire, ivy, 18 m wide, 11 m
  deep, 17 m tall.
- **tailor**: tall narrow Tudor tailor's shop, rose-pink plaster, plum timber framing, two bay windows filled with
  colourful rolls of cloth, pink and cream striped awning, flower boxes, steep front gable, 9 m wide, 11 m deep, 14 m tall.
- **church**: long medieval gothic cathedral, honey stone, flying buttresses, pinnacles, coloured windows, cross-shaped
  plan 60 m long and 40 m across, massive square central tower 43 m tall with corner pinnacles and no spire, great
  arched door at the end of the front transept, lead roofs.
- **palace**: Tudor royal palace front, warm red brick with cream stone, central gatehouse with two octagonal towers and
  green copper caps, large arched crimson door, blue clock, long two-storey wings with big mullioned windows and
  battlements, corner towers, spiral brick chimneys, 44 m wide, 24 m deep, 22 m tall.
- **player**: young Elizabethan sea captain, stylised with a slightly large head and friendly expressive face, mustard
  doublet with pale gold trim, small white ruff, short red cloak, dark blue breeches, brown boots, brimmed red hat with a
  white feather, empty hands, standing in A-pose, 1.75 m tall, rigged humanoid with idle, walk and run loops.
- **townsfolk**: ordinary Elizabethan townsperson, stylised with a slightly large head, moss-green wool jerkin, cream
  collar, brown breeches, flat cap, plain shoes, A-pose, 1.72 m tall, rigged humanoid with idle, walk and run loops.
- **ship-small**: small Elizabethan two-masted ship, rounded oak hull, red and gold painted bands, raised stern with a
  little lantern, cream sails set, simple rigging, bow facing -Z, about 19 m long.

### Textures

Start each with: *seamless tileable texture, straight top-down flat view, even light, no shadows from outside the picture,*

- **tex-cobble**: rounded worn street cobblestones of mixed sizes in rough rows, warm grey and brown, sandy joints.
- **tex-plaster**: old cream lime plaster, nearly white, soft trowel and brush marks, very low contrast.
- **tex-brick**: hand-made Tudor bricks, mixed long and short, soft red to brown, pale lime mortar, 24 rows.
- **tex-roof**: overlapping flat clay roof tiles with rounded lower edges, terracotta with a few mossy ones, 16 rows.
- **tex-stone**: squared honey-coloured limestone blocks of mixed lengths, thin joints, chipped edges, 10 rows.
- **tex-planks**: eight weathered pale oak boards running vertically, dark gaps, iron nails, gentle grain.

### Images

- **title-bg**: wide view over the River Thames at golden hour, tall wooden ships with furled sails at a stone quay,
  timber-framed houses with steep red roofs, a great cathedral with a square tower and no spire on the skyline, an old
  bridge covered in houses to the left, gulls, chimney smoke, calm dark water and soft shade on the left side for a title.
- **harbour-concept**: busy Elizabethan quay seen at eye level, cobbles, barrels, a wooden treadwheel crane, a red and
  gold ship alongside, striped market stalls, a tiled tavern with glowing windows, friendly townsfolk, evening light.
- **portrait-...**: head and shoulders portrait of *[copy the person's "Look" from the table]*, three-quarter view, large
  expressive eyes, plain dark warm background with loose brush marks, consistent series of character portraits.

## 7. Best value first

1. `player` (always on screen)  2. `tavern`, `market`, `harbour`  3. `tex-cobble`, `tex-plaster`, `tex-roof`
4. the lifelike `wild-` animals, `wild-puffin` and `wild-dolphin` first
5. `title-bg` and the portraits  6. everything else

Check before sending: opens in a glTF viewer, front looks to +Z, feet on y = 0, size in metres, under the triangle
count, no text or marks, and the artist has the right to give it to the project.
