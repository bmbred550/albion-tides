# Living cities and building layers V5 — pilot

## Scope and compatibility

This is an experimental branch, not a main release. Albion Tides begins in 1588, uses plain ES modules, vendored Three.js, WebGL, packed Blender town kits and existing procedural fallbacks. No new runtime dependencies, AI services, assets or build step. Preserve the authored story characters, plot and market rules. London and Amsterdam are the only enabled cohort cities. The existing city art and V4 sailing waterfront binaries are not replaced.

## Society contract

- [society.js](../js/game/society.js) owns the sampled population. The two pilots start with 40 each, not the historical census. Each record has an ID, household, name, birth day, health, job, money, goal, parents, partner and friend. Names and numerical rules are design estimates, not archival demographic data.
- Advance exactly once per elapsed game day using a saved per-town RNG and world cursor. City and sea time advance through the existing life clock; save and resident/news reads also catch up. The cursor is independent of captain RNG and survives saves. Older saves start their cohorts at their existing date; malformed society data is reset without replacing the captain save. Catch-up is limited to 366 days per call after unusually long skips; the next calls resume it. It does not simulate real time when the game is closed.
- Food stocks, seasonal supply, prices, wages, family support, living costs, work transitions, sickness, marriage, births, deaths and immigration/emigration create persistent consequences. The population band is intentionally an open sampling policy. News retains the last 24 events per town and aggregate counts. The food economy is abstract and **not** connected to the existing player trading prices. There is no closed accounting, full job-vacancy market, inter-city trade or explicit destination for emigrants yet.
- Public API: `game.societyResidents(id)`, `game.societyNews(id)`, `game.openSocietyNews(id)`. Do not override existing market `G.townNews`.
- [folk.js](../js/city/folk.js) binds residents to existing walkers in the active city only (14 on low quality; existing plan count on high quality). It keeps assigned IDs while alive, uses seeded appearances where procedural assets are available, and refreshes destinations once per game hour. Existing whole-character guest assets keep their own appearance. [resident-path.js](../js/city/resident-path.js) caches shortest-hop routes to street nodes near existing door anchors. This is route intent, not an interior simulation: virtual households map to a street node until physical plot IDs are introduced. At home the walker is hidden on arrival. Named story NPCs and decorative stallholders remain separate. The player can speak to visible residents and read dated neighbourhood news for London at the Mermaid's Elbow or Amsterdam at the Dry Herring. No bodies/path searches for distant cities.
- For expansion, add a config with unique port ID, positive seed, population budget, appropriate names, jobs and existing door IDs. Do not add a city-specific simulation engine. A larger world may need smaller per-tick catch-up budgets, lazy cohorts/weekly aggregation, and storage policy.

## V5 building layers contract

[building-layers.js](../js/city/building-layers.js) records stable placement IDs (town/function/position), version, culture, seeded condition, and the five visible layers:
1. Shape: existing footprint, floor heights, collision and silhouette.
2. Construction: existing timber/masonry grammar.
3. Openings and roof: local proportions and visible details.
4. Surfaces: existing shared kit textures/materials and palette.
5. Weathering: new, deterministic, per-placement vertex tint for damp base courses, timber wear and muted exposed roofs. It affects eligible materials only (not windows or signs), respects moving sunlight, and leaves source assets unchanged.

The pilot wraps London ordinary house rows and Amsterdam common houses; both packed geometry and procedural fallbacks apply the same tint. No change to triangle count, material count, texture downloads, hidden inner structure or batch count. This is a **first runtime layer implementation**, not a finished replacement generator or a new photorealistic asset set. It does not yet alter the sailing V4 models. The effect is static at scene build; society-driven property ownership/maintenance needs physical plot IDs and a cheap local rebatch or shader parameter. Do not rebuild entire towns when one resident moves.

The installed Reference to 3D Building V4 was audited and its verification script passed 140 designs and 40 region/wealth combinations. Four London and four Amsterdam study assets were regenerated locally from the existing 1650 recipes. These are study references only; use dated 1588 evidence before importing a new form. No generated binary was uploaded. The V5 contract extends reuse policy in [CITY_ARCHITECTURE](../CITY_ARCHITECTURE.md); do not distribute an exact replica of a city as historical fact.

## External GitHub skill / dependency assessment (29 Dec 2026)

No external code or skill was copied/installed. Licenses below are upstream declarations, not a substitute for checking the exact dependency revision and notices if adopted.

| Candidate | Compatibility / license | Decision |
| --- | --- | --- |
| [OpenAI Game Studio Three WebGL skill](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/three-webgl-game/SKILL.md) | [Plugin manifest](https://github.com/openai/plugins/blob/main/plugins/game-studio/.codex-plugin/plugin.json) MIT; advice targets TypeScript/Vite, Rapier and WebGL | Use as reference for browser debugging only; no framework migration |
| [wolffe/three.js-skills](https://github.com/wolffe/three.js-skills) | WebGPU/TSL-only, no WebGL fallback | Reject for current engine; license not verified |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform/blob/main/LICENSE.md) | MIT for core/CLI; inspect subpackages (viewer has different terms) | Candidate offline asset optimization; not necessary for packed city path |
| [meshoptimizer](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) | MIT; compatible as offline optimizer or future glTF compression pipeline | Defer until measured geometry/transfer bottleneck |
| [Yuka](https://github.com/Mugen87/yuka) | MIT, JavaScript game AI/graph/steering | Not needed for small authored street graph; reconsider if behaviors expand |
| [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js/blob/main/LICENSE) | MIT; navmesh/WASM integration and download overhead | Defer until existing graph proves inadequate |
| [fast-check](https://github.com/dubzzz/fast-check/blob/main/packages/packaged/LICENSE) | MIT; Node property-based testing | Useful dev-only option; current Node tests cover deterministic invariants |
| [bitECS](https://github.com/NateTheGreatt/bitECS/blob/main/package.json) | MPL-2.0 declared by current package; new architecture and notice obligations | Defer; simple JSON records are fast enough |

The narrowest useful project-specific agent playbooks are below. They are instructions for agents working in this repository, not installed external packages:
- **Reference-to-3D Building V5:** retain V4 generator and manifests; reuse structure and add visible layers only; test one model and both packed/fallback paths.
- **Historical society:** use stable IDs and versioned cohort state; check birth/death/relationship invariants and old saves, never mutate authored quest characters.
- **Historical economy:** keep background food/wages separate from player market until a controlled design links them; define explicit resources and sinks, test shocks and recovery.
- **NPC routine generator:** use existing graph/door anchors, only update active city at hour boundaries; preserve walker cap; no route work for distant cities; use renderer-independent routine tests.
- **Balance testing:** run seeded 50-year and 2,000-citizen stress runs; report min/max populations, event counts, save bytes, CPU time, and test device separately; compare against the prior revision.

## Verification and next gate

From repo root, run:
```sh
node --test tests/society.test.mjs tests/building-layers.test.mjs tests/market.test.mjs tests/life.test.mjs tests/heirs.test.mjs tests/modules.test.mjs
node --test tests/layers-integration.test.mjs tests/kits.test.mjs tests/models.test.mjs tests/waterfront.test.mjs
node tools/benchmark-society.mjs
npm test
npm start
```

The focused test groups passed (88 tests, including three real-geometry cases at two detail levels). The packed London and Dutch houses and procedural fallback preserve geometry, normals, UVs, indices, collision, lights and smoke anchors while changing eligible vertex colours. The additional seed runs were: seed 7, London 36–47 / Amsterdam 33–49; seed 99, 34–46 / 32–49; seed 2048, 37–47 / 31–48. Local browser execution was unavailable, so the visual gate remains open.

Open the game in review mode with a temporary captain. Check London and Amsterdam at dawn, midday, evening and after lodging/time skips; approach a walker to see the resident dialogue; open both inns for news. Confirm existing story/market interactions and save isolation. Compare weathered vs baseline house rows at the same close and far camera positions, with/without kit assets, low and high quality. Record actual mobile p95 frame time, draw count and triangles using [performance budget](../PERFORMANCE_BUDGET.md). Do not infer phone FPS from CPU timing.

Next: verify runtime render and phone controls in a browser, add stable plot registry and job capacity, bind simulated ownership to signs/material wear, define economic trade coupling with the player, test multiple demographic/economic policies and physical routes, and add only historically verified additional cities. Do not merge until reviewed.
