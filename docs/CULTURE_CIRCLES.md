# Culture circles, puffin and people: the Blender tests

The puffin, the houses of three city styles and the three people are in the game; the pictures are look-development only.

| Test | Script | Makes |
|---|---|---|
| City styles | `tools/blender/culture_circles.py <out> [city] [--count]` | One harbour street in four traditions, as `.png` and `.exr` (HDR) |
| Puffin | `tools/blender/puffin.py <out> [pose] [--glb]` | Pictures, `puffin.blend`, `wild-puffin-{hero,game,far}.glb` |
| People | `tools/blender/people_hd.py <MakeHuman data> <out> [sheet]` | Clay, shadow, movement, colour and face sheets of three figures |
| People for the game | `tools/blender/people_glb.py <MakeHuman data> <out> kit trader labourer` | `person-<name>.glb` and `person-<name>-light.glb` |

`hd.py` holds what the city test uses: geometry collector, surfaces, sky, camera. All surfaces are made in code, so there is nothing to license.
The human bodies are the MakeHuman base mesh and targets, CC0 (`pip download anny`, folder `anny/data/mpfb2`). Skin, eyes, brows and lashes start from the MakeHuman pictures
(`npm pack makehuman-data`, folder `package/public/data`, given with `--assets=`): CC0 since 2020 as well, by the project's licence page; that page does not name the skins. Reference photographs are not in the repository.

## City styles: what is shared

Street, quay, water, camera, sun, air, and the places of all props are the same in every city.

| | London | Amsterdam | Danzig | Seville |
|---|---|---|---|---|
| Used as it is | walls with openings, windows, doors, deep roof, chimney, lantern, awning, stall, barrel, crate, sack, basket, cart, bollard, boats | walls, windows, doors, deep roof, chimney, props, boats | walls, windows, doors, deep roof, chimney, lantern, props, boats | walls, doors, arches, awning, stall, props, boats |
| Same part, other numbers | plot 4.8 to 6.4 m, cobbles, timber quay | plot 4.1 to 5 m, small brick paving, stone quay | plot 6.2 to 7.6 m, field stones, timber quay | plot 7.4 to 10.4 m, pebbles, stone quay |
| Same part, other surface | plaster, oak, red plain tile | small dark brick, pale stone, dark pantile | big red brick, hollow red tile | limewash, ochre, pale hollow tile |
| New for this circle | jettied frame with braces, oriel | stepped gable, wooden shop front, folding shutters, hoist beam | pointed bays, pier gable, stone terrace, granary | roof along the street, iron cages and balconies, lookout, orange trees, palms |
| Never shared | Old St Paul's without its spire | the Old Church with its tower of 1565 | St Mary's, the Crane | the Giralda, cathedral, Tower of Gold |

## City styles: the light version for phones

Counted with `--count`, in triangles. Limits in the brief: 3,000 a house, 8,000 a landmark, 120,000 a scene, textures up to 1024 px.

| | House, average | House, largest | Whole scene |
|---|---|---|---|
| London | 2,436 | 3,820 | 64,860 |
| Amsterdam | 2,265 | 2,265 | 68,494 |
| Danzig | 3,856 | 4,591 | 70,624 |
| Seville | 2,430 | 4,174 | 59,642 |

The far bank is flat fronts. In the game the houses are lighter still, since `town_styles.py` throws away every face that nobody can see:

| Kit | A house on a phone | In high quality | Whole towns on a phone |
|---|---|---|---|
| `dutch-houses` | 830 on average | 2,340 | Amsterdam 119,000 |
| `hanse-houses` | 1,160 on average | 3,100 | Danzig 110,000, Lübeck 104,000, Hamburg 82,000 |
| `spanish-houses` | 670 on average | 2,280 | Seville 64,000 |

London keeps its own kit (`timber-houses`); its whole town is 337,000. The surfaces are the game's shared ones, so there are no new textures.
Not in the game yet: the granary, the landmarks of the pictures (each town has its own already), and the Spanish houses in the colonies.

## Uncertain

- Danzig's turned balusters and Amsterdam's rows of like houses are tidier than 1588 was.
- Glazed tiles beside a Seville street door are kept small, and cannot be seen in the test picture; most were indoors or in courtyards.
- The skylines are placed for the picture, not surveyed.

## Puffin

Measured from the side photograph; real scale, bill to +Z, origin on the ground between the feet, one atlas each. Body, wings, tail, bill, face and legs are separate objects.

| File | Triangles | Limit | Atlas |
|---|---|---|---|
| `wild-puffin-hero.glb` | 13,464 | 15,000 | 2048 px |
| `wild-puffin-game.glb` | 5,000 | 5,000 | 1024 px |
| `wild-puffin-far.glb` | 1,481 | 1,500 | 512 px |

In the game (slot `wild-puffin`): `python tools/blender/puffin.py art --rig` (`puffin_rig.py`) makes a fourth file, 4,962 triangles, one mesh on 13 bones,
with the clips `fly` (0.4 s) and `sit` (7 s, afloat). It carries folded and open wings; each clip shrinks the pair that it does not need to nothing.
Second pass (January 2027, after Cucu's audit), in all four files: a wider, shorter, matt bill; small flat rosettes; rows of overlapping feathers below the collar in place of clumped hairs
(`scales()`); shorter toes with an arch and webs nearly to the claws; open wings 30 % narrower from front to back (`CHORD`). Feathers are baked with two faces (`twofold()`), or the wings turn black.
The plumage in the pictures is about 600,000 single hairs; the .glb files carry it as relief and colour, so they look smoother.

## People

One skeleton (53 bones), one way of cutting clothes, three bodies. The picture sheets show single poses; the game files have the clips idle, walk, run and talk, in which the feet are
placed on the ground and the knees follow (`legs()` in `people_glb.py`).
`faces.py` makes the faces: shape targets with a little asymmetry, skin colour from the pictures in the tone asked for, lines of age cut into the surface, real eyes, lashes, hairs of the brow.

| | Triangles, computers | Triangles, phones | Map |
|---|---|---|---|
| Kit Merriweather | 15,574 | 4,553 | 1024 / 512 |
| Trader | 15,477 | 4,298 | 1024 / 512 |
| Labourer | 14,592 | 4,147 | 1024 / 512 |

Known faults: hands have no nails or creases of their own and stay half open, cloth follows the bones and does not swing, Kit's slashed sleeves lose their white puffs on phones.
Each figure needs about 3 GB of memory while its files are made: three at a time, not six.
