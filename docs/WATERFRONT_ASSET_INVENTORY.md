# V4 waterfront inventory — MCAS phase 1

The registry in [waterfront-assets.js](../js/world/waterfront-assets.js) indexes the fourteen already-shipped design pairs. The files in `art/waterfronts/` remain their canonical packed sources, sharing `surfaces.webp`. IDs refer to a fixed pair index, not an individual city's placement. The original four city slot lists remain unchanged.

Measured directly from the checked-in binary positions and index counts. Dimensions are unscaled L0 model-space bounding boxes (width × height × depth, rounded); they are not in-game plot sizes.

| Asset ID | L0 triangles | L2 triangles | Bounds (W × H × D) |
| --- | ---: | ---: | --- |
| v4-venetian-01 | 8594 | 458 | 10.77 × 15.11 × 11.75 |
| v4-venetian-02 | 10382 | 516 | 14.77 × 15.11 × 11.75 |
| v4-venetian-03 | 5882 | 304 | 10.77 × 11.56 × 11.74 |
| v4-dutch-01 | 4862 | 466 | 6.81 × 13.63 × 11.54 |
| v4-dutch-02 | 4986 | 498 | 7.22 × 15.14 × 11.53 |
| v4-dutch-03 | 3724 | 444 | 6.56 × 11.13 × 11.53 |
| v4-dutch-04 | 5162 | 562 | 7.42 × 14.74 × 11.53 |
| v4-japanese-01 | 5024 | 278 | 6.87 × 6.68 × 8.90 |
| v4-japanese-02 | 4888 | 268 | 7.87 × 7.18 × 8.91 |
| v4-japanese-03 | 4528 | 266 | 6.17 × 6.54 × 8.91 |
| v4-japanese-04 | 5122 | 278 | 7.37 × 7.05 × 8.91 |
| v4-tahitian-01 | 1920 | 190 | 6.71 × 4.58 × 4.88 |
| v4-tahitian-02 | 3592 | 286 | 10.96 × 5.44 × 6.53 |
| v4-tahitian-03 | 1848 | 190 | 5.85 × 4.30 × 4.33 |

All are exterior studies, not interiors or city heroes. Source recipes/manifests are external to the four packed binaries; exact per-variant archival evidence, rights, anchors and collision compatibility are not yet audited. Their current use is an artistic interpretation of approximately 1650 studies for the 1588 game. Do not automatically approve them for other cities.

## Adding a compatible harbour

After historical/visual approval, add an entry to WATERFRONT_CITIES with an ordered array of existing stable IDs and hook up that harbour's frontage placements. The loader resolves referenced packs and indices without another asset file. Keep fallback meshes. A single town load requests each pack once; it does not keep a global geometry cache across scenes, because the scene shelf disposes geometry. This phase does not change the packed binaries or town layouts.

Next candidate: review a small Japanese shop-house frontage in existing Nagasaki against its 1588 evidence and terrain. A resolver test already exercises a second set of slots referencing the Sakai models without another binary. This is a technical proof only; Nagasaki has not been visually changed. Consider the Dutch/Hanseatic differentiation test next rather than indiscriminately reusing Amsterdam houses.

When repacking, retain the original source asset order and version; do not silently replace a released asset ID with a different building. Re-run [waterfront tests](../tests/waterfront.test.mjs) and review the packed geometry before merging. See [city architecture](../CITY_ARCHITECTURE.md) for broader grammar and performance targets.
