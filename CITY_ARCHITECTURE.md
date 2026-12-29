# City architecture and map expansion (MCAS V1)

Direction agreed with Bee, 28 December 2026. This is the design and workflow for future city development, not a claim that the shared registry or generator is already implemented.

**Function is universal. Construction is cultural. Landmarks are unique.** Expand the map by configuring cities from reusable assets, not by rebuilding a bespoke set of buildings for every port. Preserve the existing art style and 1588 setting ([art direction](ART_DIRECTION.md)).

## Rules for every new city

1. Inspect existing models, manifests, generators and town builders first.
2. Prefer an existing compatible building, then a seeded/material/attachment variant, then an assembly of shared components. Generate missing reusable components only after those options fail. Create a unique whole building only for justified landmarks.
3. A port in an established culture should normally be a city config, district layout, palette and optional heroes. Do not copy asset files into each city. Use stable asset IDs and shared references.
4. Keep gameplay slots and interior interactions consistent; do not force incompatible cultures into the same physical shells. Preserve existing ports, saves and low-cost fallbacks.
5. Document historical compatibility and new modelling needs before generating a batch. Reuse targets are planning goals, not measured results or reasons to introduce anachronisms.

| Expansion | Target reuse | New work |
| --- | --- | --- |
| Minor port, existing circle | 85–95% | Config, palette, layout; normally no heroes |
| Major city, existing circle | 70–85% | Config, local variants, up to 3 heroes |
| Related culture | 50–75% | Shared structural families plus missing grammar |
| New culture | 30–50% overall; aim for ~50% shared modules where appropriate | New construction/facade/sacred/signage kit |

Budget 0 heroes for minor ports, 1 for port towns, up to 3 for major cities; justify exceptions. Never reuse a complete unique landmark elsewhere, but reuse its constituent modules when appropriate.

## Reuse layers

- **Universal components:** quay sections, steps, jetty piles, mooring fittings, crates, barrels, sacks, baskets, carts, bridge and crane components, street/market modules. Use culture- and period-appropriate geometry for stalls, forts and other locally distinctive structures.
- **Structural families:** timber frame, masonry, post-and-beam, lightweight/open-sided structures, etc. Share useful shells (narrow/standard/wide/corner, shop-house, courtyard, small/large warehouse, shed, hall, tower) and attach roofs, doors, windows, gables, shutters, balconies, lattice and signs. Plot widths of roughly 4/6/9 m are defaults, not universal constraints.
- **Culture grammar:** define footprint, floors, roof pitch/form/material, eaves, jetty, openings, facade rhythm, sacred architecture, signs, palette and street/harbour form. Vary dimensions and attachments within plausible seeded bounds; avoid repeated identical rows.
- **Regional, period and city modifiers:** terrain, climate, local materials, wealth, trade, density, waterfront and street geometry, district mix and weathering. Mixed ports use geographically bounded influence zones rather than a second full city kit.
- **Heroes:** distinctive skyline landmarks, not a new bespoke common-building library.

Standard functional recipes: poor/middling/rich dwelling, shop-house, inn/tavern (local equivalents), small/large warehouse, workshop/shipyard, civic/guild hall, market/stalls, small/large sacred, watch/fort gate, bathhouse where appropriate, foreign merchant house. Implement frequent recipes first.

## Culture grammar and current reuse candidates

Use the shipped building studies as seeds, not proof of historical compatibility with other cities.

| Seed / circle | Differentiation and potential reuse |
| --- | --- |
| London / English | Jettied timber/plaster, steep roofs, chimneys; candidate for other English ports with local stone, weather and layout variants. |
| Amsterdam / Dutch | Narrow tall masonry plots, gable-to-waterfront and hoist beams; candidate for Dutch ports. |
| Hanseatic | Share compatible Dutch masonry modules, but use wider warehouse plots, plainer brick, large goods doors, river frontage and brick Gothic skyline. Test against Dutch early. |
| Venice / Venetian | Preserve local palace/arcade character; reuse compatible arches, masonry and roof components in related Adriatic ports. |
| Iberian | Courtyards, masonry/whitewash, shallow tile or terrace, shutters/balconies, plaza and bell towers; tropical overlay for appropriate colonial settlements. |
| Sakai / Japanese | Deep narrow machiya, timber/post-and-beam, plaster, kawara roofs, deep eaves and lattice; candidate for Japanese ports with locally researched variants. |
| Chinese coastal | Deep shophouse plots, brick/plaster/timber, curved roof/eaves, lattice, vertical signs; mixed influence zones for Macau. |
| Ottoman | Courtyards, masonry and timber upper floors, shallow tile/eaves, lattice, dome/minaret skyline; check Maghreb separately. |
| Matavai / Pacific | Tahitian fare study seeds lightweight/open-sided construction where locally appropriate; do not apply Tahitian forms indiscriminately across Oceania. |

Build missing grammar only as map demand warrants: English, Dutch/Hanseatic differentiation, Iberian, Japanese, Chinese coastal, Ottoman, then further regional families as required. Research each settlement at the game date. V4 samples are curated around 1650; verify features against 1588 and flag conjecture rather than silently substituting a generic style.

## Shared registry and city configuration (phased implementation)

The first implementation indexes the existing V4 pairs by stable ID and resolves ordered city frontage configurations to canonical packed assets; see the [initial inventory](docs/WATERFRONT_ASSET_INVENTORY.md). The wider procedural city generator and metadata audit remain planned. Audit and register usable existing assets before rebuilding anything. Inventory stable ID, source path/recipe and provenance/rights, version, compatible circle/region/date, structural family, function, footprint/dimensions, orientation and anchors, material/texture dependencies, permitted variations, LOD triangle counts, collision, and hero-only flag. Mark unknown or unverified fields explicitly.

Each city config should reference asset IDs and specify harbour ID, reference year, culture/structural family weights, regional modifiers, terrain/coastline, street/plot and waterfront grammar, district/wealth/density and gameplay slot mix, seeded placements/variants, influence zones, palette and optional landmark IDs. Keep one canonical model per shared asset. A repeated model should not require another download or duplicate source file. Use deterministic seeds and cache compatible assemblies.

## Migration and actual integration

The game currently has V4 packed exteriors for Venice (3 design pairs), Amsterdam (4), Sakai (4) and Matavai (3). London has existing town geometry and a V4 Tudor study is available in the building skill. See [status](PROJECT_STATUS.md). Do not assume all source manifests are checked in.

- Keep the working per-port binaries in `art/waterfronts/` and existing rendering paths until a replacement passes regression tests.
- The current [packer](tools/pack-waterfronts.mjs) regenerates four port-specific binaries from external V4 manifests; the [loader](js/world/waterfront.js) shares geometry within a port and uses a shared surface atlas, L0/L2 pairs and fallback geometry. The asset-ID registry now separates city slot lists from pack filenames; the four shipped city mappings retain their original contents. Nagasaki is the first cross-port pilot: six existing shore plots reference three of the four Japanese assets in Sakai's pack. Historical uncertainty and phone visual review remain documented in the inventory. Audit source specs and local procedural town assets before extending the registry. Do not duplicate binaries as the long-term solution.
- Use the Reference to 3D Building V4 skill for missing geometry: start with supported recipes and existing modules; generate offline, retain manifests and source evidence, and inspect representative results before batches. Follow [asset pipeline](ASSET_PIPELINE.md). New ports still need normal map/content integration via [adding content](docs/ADDING_CONTENT.md), harbour IDs, placements, review routes and [waterfront tests](tests/waterfront.test.mjs).
- Modular during authoring, optimized at runtime: reuse geometry/materials and atlases, instance or batch compatible meshes, stream relevant districts/ports, retain unique silhouettes at distance, load interiors only when required, use simplified collision and one appropriate LOD per placement. Respect [mobile budgets](PERFORMANCE_BUDGET.md); never infer phone FPS from triangles.

## Acceptance and handoff

Before mass production, compare London, Amsterdam, Danzig and Seville with the same basic street layout, camera, lighting and phone-size viewport. First test silhouette without landmarks/colour, then actual layout with materials. Amsterdam vs Danzig must separate by plot, doors, waterfront and skyline, not just texture. Include Sakai and Matavai to test non-European construction. Aim for 90% correct circle identification in blind reviews; document participant count and ambiguous cases. Fix grammar before adding decorative detail. Check seeded repetition, proportions, dated evidence and hero budget.

For every expansion, record existing vs modified vs new reusable components vs unique heroes, estimated modelling effort saved, evidence/uncertainty, config and asset IDs, and tests. Run `npm test` and relevant waterfront checks; compare offshore, approach and alongside on a phone, test unavailable-asset fallback, and check saves/review mode. Record frame times, draws, transfer and visible triangles using the existing performance guide. Update status with shipped evidence; do not label design targets or planned systems as implemented.
