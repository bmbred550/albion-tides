# London oak V2 — Claude handoff (29 December 2026)

**Status: review candidate; not visually accepted; do not merge automatically.**
Base main: `7b151e958687ebe3a6779efbbc42b9efbb822e1d` (vegetation V1).
Goal: a recognizably realistic mature English oak (*Quercus robur*) in Albion Tides' Tudor London, warm painted game style, suitable for phone rendering. Bee prefers layering like the buildings. Do not remake cities individually or proliferate unrelated vegetation assets.

## What was attempted

- Upstream [arjun988/blender-skills vegetation-artist](https://github.com/arjun988/blender-skills/tree/main/.claude/skills/vegetation-artist) (MIT), localized as the personal `reference-to-3d-vegetation` skill; it supports deterministic botanical research, Blender procedural specimens, texture atlases, LODs, and review. Also used the layered-construction approach of `reference-to-3d-building`. The external EZ-Tree, yomotsu/vegetation and SeedThree examples were considered but not run or imported. The game uses its own native Three.js rendering, not those external runtimes.
- V1 (`js/gfx/vegetation.js`) improved roots and branching but its opaque crown had large distracting green lumps. The prior packed `tree-0` had a more plausible leaf texture/silhouette. Matavai palm and Ternate clove were also piloted; do not regress them.
- V2 (`js/gfx/oak.js`) combines roots/curved bole, eight tapering primary forks, secondary limbs, textured bark and overlapping cutout leaf sprays. It deliberately omits opaque canopy fill. Reuses `art/kit/surfaces/timber.webp`, the existing oak quadrant of `leaf.webp`, and the existing city Lambert material and shader (`js/city/pack.js`). No new asset downloads, dependencies, or save data. City instancing in `js/city/city.js` uses two materials per group and retains W.trees placement, scale, collision, seeded variation; if pack/material loading fails it falls back to V1. Applies only to London on foot; sailing/terrain/Rutter are untouched by V2.
- Built and inspected equal-height off-screen Blender comparison (original packed oak, V1, V2, left to right). V2 is materially more convincing than V1, especially foliage; roots and branch structure are better than original. Not photorealistic: planar cards visibly cross/flatten at close range, crown silhouette remains angular/asymmetric, bark detail is limited. Offline lighting and transparency differ from Three.js, so the render is evidence of geometry, not a game screenshot. No browser WebGL/mobile signoff; no full-suite confirmation.

## Reproduce

From repository root, Node 24 (module hooks) and Blender 4.3.2:

```sh
node tools/vegetation-review/export-oak.mjs /tmp/albion-oak-review
blender -b -t 8 -P tools/vegetation-review/render-oak.py -- /tmp/albion-oak-review
node --test tests/oak.test.mjs tests/vegetation.test.mjs tests/spice.test.mjs tests/oceania.test.mjs tests/waterfront.test.mjs
```

Open `/tmp/albion-oak-review/comparison.png`. Compare the prominent-city L1 seed 19 assets at the same camera and light. The old packed tree is scaled to the same 7.1 m reference height for the render only. Both variants 19/23 have deterministic finite positions, normals, UVs and indices; actual London light/high city plan vegetation budgets tested. Final affected suite: 22 passing, zero failures (including both oak tests). Triangles alone do not measure performance.

| Version | L0 | L1 | L2 | L3 |
| --- | ---: | ---: | ---: | ---: |
| V1 native opaque | 14942 | 7102 | 1784 | 204 |
| V2 layered | 2024 | 1552 | 652 | 276 |
| Original packed high | — | 1588 | — | — |

Actual London V2 pilot tree count: light 26 trees / 8,304 triangles (V1 10,044); high 25 / 9,452 (V1 18,896). City foliage has additional draw calls and alpha coverage; measure actual GPU cost. Keep mobile alpha overdraw, batch count, textures, and existing town budgets in mind.

## Suggested next step for Claude

1. Keep useful parts of old packed tree-0 and V2 trunk; improve branching silhouette from actual mature English oak references, including irregular wide spreading crown, branching taper, overlapping but distinct groups, gaps between branches. Avoid a topiary, conical sapling, giant flat cards, and overly regular ring distribution. Test seed 19 and 23 and more than one view.
2. Investigate smaller layered twig-bearing leaf sprays or a scanned/photogrammetric-looking, locally baked original atlas (not third-party art without license). Retain alpha test, diffuse clustered shading, UV bark relief, and realistic leaf sizes. Do not solve it just by adding triangles. Try Blender offline on top, side and close-up, then actual gameplay.
3. Review with our existing in-game route `?review=vegetation-london&q=high` and `&q=low`; compare same camera/time/device to main and measure actual phone draw calls and frame time as in PERFORMANCE_BUDGET.md. The candidate must beat the OLD packed tree as well as V1; choose original packed fallback if V2 remains unsatisfactory. Test secondary views and backlit foliage; merging only after Bee accepts.
4. Only after city oak is accepted, revisit London sailing shoreline/terrain using same species silhouette and far LOD (Kit is opaque, separate material pipeline; do not simply copy this city geometry to sea). Keep mobile approach and distance limits. Matavai palm and clove discovery are not changed here. Other Rutter plantation discoveries should follow historical/local species research and require approval before new content, see docs/VEGETATION.md.

Relevant files: `js/gfx/oak.js`, `js/city/city.js`, `js/gfx/vegetation.js`, `js/city/pack.js`, `tools/blender/town_kits.py` (tree + leaf card generation), `tests/oak.test.mjs`, `docs/VEGETATION.md`, `ART_DIRECTION.md`, `PERFORMANCE_BUDGET.md`, `AGENTS.md`.
