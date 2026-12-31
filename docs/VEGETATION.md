# Vegetation

## Grown trees (js/gfx/flora.js), since the oak of 31 December 2026: under review

A species is a recipe of about ten lines (js/gfx/oak.js) and two pairs of pictures (art/flora). `flora.js` does the rest: skeleton, four levels of detail, materials, stands. Works for broadleaved trees and shrubs. Palms, vines, grasses and field crops need their own growth step; they can share the pictures, materials and stands.

1. **Look first.** One photograph of the species bare or seen from below, one of a tree standing alone in leaf, one of bark, one of a twig with leaves. Write down: width to height, height of the lowest leaves, where the trunk divides, angle of low and of high limbs, how the leaves sit on the shoot. Check that it grew there in 1588 (range and date of introduction, from a botanical source).
2. **Leaves.** Add the species to `SPECIES` in tools/flora/bake_leaves.py: half the outline of one leaf, how many crowd at a shoot's tip, colours. `python3 tools/flora/bake_leaves.py oak /tmp/bake` (3 minutes, needs `pip install bpy`). Look at the atlas: is one leaf enough to name the species?
3. **Bark.** The same in tools/flora/bake_bark.py.
4. **Recipe.** Copy js/gfx/oak.js. Get the bare tree right before any leaf: `node tools/flora/shoot.mjs /tmp/shots bare='show=new&bare=1'` beside the photograph. Then crown, then colour.
5. **Judge** on tools/flora/stage.html (the game's own light): side, close, foot, canopy, under, back, far; every level; both variants; then in the town at `q=high` and `q=low`.
6. **Bind it with tests** like tests/oak.test.mjs: same seed same tree, sound geometry, limits for each level, worst place to stand.

What made the difference for the oak: the right leaf outline; great limbs laid out first and only the rest grown; hundreds of small shoots instead of a few large cards; darkness inside the crown worked out from the leaves above.

Photographs used, for study only (nothing of them is in the game), Wikimedia Commons: [winter skeleton, Vosswinkel](https://commons.wikimedia.org/wiki/File:Stieleiche_bei_Vosswinkel.jpg), [crown in leaf, Uetersen](https://commons.wikimedia.org/wiki/File:Uetersen_Stieleiche_Sportplatz_02.jpg), [bark](https://commons.wikimedia.org/wiki/File:Quercus_robur_bark.jpg), [twig and leaves](https://commons.wikimedia.org/wiki/File:Quercus_robur.jpg). Method: Runions, Lane and Prusinkiewicz, Modeling Trees with a Space Colonization Algorithm, 2007.

Looked at and not used: [EZ-Tree](https://github.com/dgreenheck/ez-tree) (MIT; its settings have no crown outline to steer, and it is a new runtime), [vegetation-artist](https://github.com/arjun988/blender-skills) (MIT; a checklist, no generator).

Measurements and pictures: [reviews/oak-v3](reviews/oak-v3/README.md).

## Vegetation pilot — 29 December 2026

**One species recipe, several scales, historically appropriate placement.** This pilot extends the reuse-first asset policy to plants. Models are original procedural geometry in `js/gfx/vegetation.js`, adapted from the workflow in the localized `reference-to-3d-vegetation` skill. Blender 4.3.2 was used to generate and benchmark the skill's GLB studies; the shipped game uses its existing Kit/three.js pipeline, not the experimental GLBs. No new texture dependency, model pack, external runtime or third-party artwork is shipped.

## Scope and evidence

| Species | Historical rationale | Game use |
| --- | --- | --- |
| English oak (*Quercus robur*) | Native to Britain. Broad, irregular crown; branching woody trunk and lobed foliage. | Replace London's existing oak placements; nearby terrain and a few sparse trees on the outskirts of the sailing town. |
| Coconut palm (*Cocos nucifera*) | Traditional Tahitian food/material resource, associated with inhabited coasts; curved trunk, arching feathered fronds. | Matavai's existing coconut palm placements, sailing settlement and nearby tropical coastal terrain. |
| Clove (*Syzygium aromaticum*) | Native to the Maluku Islands; opposite leaves and reddish terminal flower buds. | Existing Ternate discovery `afoclove` / `clovetree`, with visible buds and the existing fence, villagers and background. |

References (botanical and ethnobotanical guidance, not copied images):
- [Kew, English oak](https://powo.science.kew.org/taxon/304293-2/general-information)
- [Museum of Tahiti and the Islands, ethnobotanical trail](https://www.museetahiti.pf/wp-content/uploads/2017/10/Parcours-ethno-botanique.pdf#page=11)
- [University of Hawaiʻi Press, Ancient Tahitian Society, Food](https://manifold.uhpress.hawaii.edu/read/e4f37987-0a90-4874-9e65-4d856dbf24e1/section/9066bd88-4013-4ce1-8448-3cd0bef847b1)
- [Kew, clove](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:601421-1/general-information)

These are botanical studies stylized for the existing game's light and compressed scale, not a reconstruction of named individual trees or a surveyed 1588 planting plan. Do not scatter modern monoculture plantations over pre-contact settlements. Existing tree positions/collision are kept on foot; sailing terrain selection is restricted to chunks near the two pilots. Other species, ports, gameplay, discovery IDs, trade rules and save format are unchanged. Clove buds are deliberately enlarged for legibility.

## Geometry budget

Triangles per reference plant (seed 19; double-sided foliage included):

| Species | L0 specimen | L1 prominent city | L2 near approach / light city | L3 background |
| --- | ---: | ---: | ---: | ---: |
| Oak | 14942 | 7102 | 1784 | 204 |
| Coconut palm | 7536 | 5184 | 584 | 218 |
| Clove | 8782 | 4542 | 1784 | 204 |

Native city plans: London's pilot trees use 10,044 triangles in light mode and 18,896 in high; Matavai's use 11,422 and 44,232 respectively. Counts exclude other unchanged plant kinds and the town itself. They are geometry estimates (not FPS). Four instanced batches at most per pilot species per city, two seeded variants per used level. Terrain uses L3 only; sailing town groups reuse L2/L3; one L0 clove specimen. Existing static city and water rendering is unmodified. More detailed geometry should not be used for hundreds of background trees.

## Review and validation

- [London on foot](https://bmbred550.github.io/albion-tides/?review=vegetation-london)
- [London from the Thames](https://bmbred550.github.io/albion-tides/?review=shore-london)
- [Matavai on foot](https://bmbred550.github.io/albion-tides/?review=vegetation-matavai)
- [Matavai from sea](https://bmbred550.github.io/albion-tides/?review=shore-matavai)
- [Old clove tree — Rutter review](https://bmbred550.github.io/albion-tides/?review=spice&way=4)

Review routes use temporary in-memory saves. Use `&q=low` or `&q=high` for repeatable comparisons; verify the routes after Pages deploys. The Node tests cover finite positions/normals/colors, reproducibility, ground pivot, LOD limits, actual city counts and finite sailing-town/Rutter geometry. The affected vegetation, Spice Islands, Oceania and waterfront tests pass (20/20). An off-screen Blender render of the native geometry was inspected and revised once. Browser visual review was blocked by the missing Chromium binary in the execution environment, so actual in-game appearance and device frame time are not yet signed off. See PERFORMANCE_BUDGET.md for the phone measurement procedure.

## Extend only after the pilot is accepted

1. Check the target date, native/cultivated range and reference evidence: plant silhouette first, then bark, leaf/needle arrangement, fruit or blossoms, and season. Don't infer historical cultivation from a modern range map.
2. Run `reference-to-3d-vegetation` for one species benchmark; retain seed, measurements, sources, license and LODs. Adapt to the native recipe or an approved GLB path depending on the camera distance and documented budget.
3. Reuse the recipe in seed-stable placement profiles. Keep paths, collision and existing goods/quests untouched; keep high-detail specimens sparse.
4. Add and test the Rutter entry independently only when approved. Respect existing IDs and gating; use a recognizable living specimen and appropriate cultivation context, not a generic reskinned tree. Potential next studies: nutmeg on Banda (already a discovery), kumara in pre-European Aotearoa garden context, and region-specific staple gardens. These are candidates, not implemented discoveries or asserted sites.
5. Run `node --test tests/vegetation.test.mjs tests/spice.test.mjs tests/oceania.test.mjs tests/waterfront.test.mjs`, `npm test`, review the affected port on mobile, and check performance before further rollout.
