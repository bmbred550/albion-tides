# Culture circles, puffin and people: the Blender tests

The puffin, the houses of three city styles and the three people are in the game; the pictures are look-development only.

| Test | Script | Makes |
|---|---|---|
| City styles | `tools/blender/culture_circles.py <out> [city] [--count] [--pack]` | One harbour street in four traditions, as `.png` and `.exr` (HDR) |
| City styles, measured | `node tools/blender/culture_measure.mjs <out>` (after `--count --pack`) | Triangles, draw calls, texture memory and drawing time of the light scenes, beside two towns of the game |
| Puffin | `tools/blender/puffin.py <out> [pose] [--glb]` | Pictures, `puffin.blend`, `wild-puffin-{hero,game,far}.glb` |
| People | `tools/blender/people_hd.py <MakeHuman data> <out> [sheet]` | Clay, shadow, movement, colour and face sheets of three figures |
| People for the game | `tools/blender/people_glb.py <MakeHuman data> <out> kit trader labourer` | `person-<name>.glb` and `person-<name>-light.glb` |

`hd.py` holds what the city test uses: geometry collector, surfaces, sky, camera. All surfaces are made in code, so there is nothing to license.
The human bodies are the MakeHuman base mesh and targets, CC0 (`pip download anny`, folder `anny/data/mpfb2`). Skin, eyes, brows and lashes start from the MakeHuman pictures
(`npm pack makehuman-data`, folder `package/public/data`, given with `--assets=`): CC0 since 2020 as well, by the project's licence page; that page does not name the skins. Reference photographs are not in the repository.

## City styles: what is shared

Camera, length of the street and water level are the same in every city. Since the second pass each has its own quay, goods, boats, sun and air.

| | London | Amsterdam | Danzig | Seville |
|---|---|---|---|---|
| Used as it is | walls with openings, windows, doors, deep roof, chimney, lantern, stall, barrel, crate, sack, basket, cart, bollard, boats | walls, windows, doors, deep roof, chimney, barrel, basket, crate, boats | walls, windows, doors, deep roof, chimney, lantern, props, boats | walls, doors, arches, awning, stall, props, boats |
| Same part, other numbers | plot 4.8 to 6.4 m, cobbles, timber quay | plot 4.1 to 5 m, small brick paving, stone quay | plot 6.2 to 7.6 m, field stones, timber quay | plot 7.4 to 10.4 m, pebbles, stone quay |
| Same part, other surface | plaster, oak, red plain tile | small dark brick, pale stone, dark pantile | big red brick, hollow red tile | limewash, ochre, pale hollow tile |
| New for this circle | jettied frame with braces, oriel, boarded shop roof | stepped gable, older house with a front all of boards, wooden shop front, shutters that fold or stand closed, hoist beam | pointed bays, pier gable, stone terrace with slabs, balusters or oak rails, granary | roof along the street, iron cages, balconies, boxes of crossed laths, board shutters, lookout, orange trees, palms |
| On the quay | cloth bales, sea-coal, firewood, watermen's stairs and wherries; oak quay | herring casks, drying nets, peat, sledges, cheeses, a row of elms, broad bluff boats; brick quay | weighing beam, heaps of grain sacks, stacked deals, tar casks, long river barges; oak quay | olive jars, water jars, chests, esparto baskets; no quay: boats drawn up on the sand of the Arenal |
| Never shared | Old St Paul's without its spire | the Old Church with its tower of 1565 | St Mary's, the Crane | the Giralda, cathedral, Tower of Gold |

## City styles: the light version for phones

Counted with `--count`, in triangles, after the faces that nobody can see from street, water or above are thrown away (as `town_styles.py` does for the game).
Limits in the brief: 3,000 a house, 8,000 a landmark, 120,000 a scene, textures up to 1024 px.

| | House, average | House, largest | The same before hidden faces go | Whole scene |
|---|---|---|---|---|
| London | 1,751 | 2,384 | 3,280 | 41,857 |
| Amsterdam | 1,294 | 1,667 | 2,229 | 41,828 |
| Danzig | 2,165 | 2,686 | 3,481 | 42,753 |
| Seville | 1,956 | 2,990 | 3,658 | 44,734 |

Measured with `culture_measure.mjs`: 390 x 844 at pixel ratio 1.5, on the game's shared surfaces, with a processor instead of a graphics chip. The times compare scenes; **they are not a phone's frame rate, which is still unmeasured**.
The test scenes have no people, moving water, smoke or game logic, so they are lighter than a finished town would be.

| | Triangles drawn | Draw calls | Textures | Texture memory with mipmaps | Time for one picture |
|---|---|---|---|---|---|
| London, test scene | 41,857 | 9 | 12 | 39.3 MB | 89 ms |
| Amsterdam, test scene | 41,828 | 10 | 12 | 39.3 MB | 97 ms |
| Danzig, test scene | 42,753 | 8 | 11 | 38 MB | 126 ms |
| Seville, test scene | 44,734 | 10 | 12 | 43.3 MB | 69 ms |
| Amsterdam, the town in the game | 332,983 | 117 | 60 | 113.9 MB | 260 ms |
| London, the town in the game | 287,745 | 74 | 60 | 113.9 MB | 187 ms |

The far bank is flat fronts, and the whole skyline of each city, landmarks together, is 1,700 to 3,900 triangles. In the game the houses are lighter still, since `town_styles.py` throws away every face that nobody can see:

| Kit | A house on a phone | In high quality | Whole towns on a phone |
|---|---|---|---|
| `dutch-houses` | 830 on average | 2,340 | Amsterdam 119,000 |
| `hanse-houses` | 1,160 on average | 3,100 | Danzig 110,000, Lübeck 104,000, Hamburg 82,000 |
| `spanish-houses` | 670 on average | 2,280 | Seville 64,000 |

London keeps its own kit (`timber-houses`); its whole town is 337,000. The surfaces are the game's shared ones, so there are no new textures.
Not in the game yet: the granary, the landmarks of the pictures (each town has its own already), and the Spanish houses in the colonies.

## Uncertain

- The share of board-fronted houses in Amsterdam (one in four) and the kinds of terrace front in Danzig are judgement, not counts from a source.
- Old St Paul's follows the general shape in Hollar's later views, from memory; no picture was traced.
- The changes of the second pass are in the pictures only: with `KIT` set, as `town_styles.py` does, the houses are still the ones in the game.
- Glazed tiles beside a Seville street door are kept small, and cannot be seen in the test picture; most were indoors or in courtyards.
- The skylines are placed for the picture, not surveyed.

## Puffin

Measured from the side photograph; real scale, bill to +Z, origin on the ground between the feet, one atlas each. Body, wings, tail, bill, face and legs are separate objects.

| File | Triangles | Limit | Atlas |
|---|---|---|---|
| `wild-puffin-hero.glb` | 13,466 | 15,000 | 2048 px |
| `wild-puffin-game.glb` | 4,997 | 5,000 | 1024 px |
| `wild-puffin-far.glb` | 1,478 | 1,500 | 512 px |

In the game (slot `wild-puffin`): `python tools/blender/puffin.py art --rig` (`puffin_rig.py`) makes a fourth file, 4,962 triangles, one mesh on 13 bones,
with the clips `fly` (0.4 s) and `sit` (7 s, afloat). It carries folded and open wings; each clip shrinks the pair that it does not need to nothing.
The bill, wings and tail of the three files above were inside out until `outward()` in `puffin_glb.py`; they have not been made again.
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
