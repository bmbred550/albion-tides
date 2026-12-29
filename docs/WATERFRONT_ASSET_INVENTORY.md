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

## First cross-city pilot: Nagasaki

The existing Nagasaki sea-town layout, landmarks, boats and local seeded house plots are preserved. The first six suitable existing house plots nearest the berth now use three Japanese IDs from Sakai's pack (two placements per design), at smaller scale with seaward orientation. Each candidate is inland, terrain-checked and respects the original reserved spacing. No new model or binary was authored. The pilot adds 29,348 L0 / 1,644 L2 triangles for the six placements combined, excluding unchanged town geometry and the small foundations; only one LOD per placement is rendered at a time.

Historical basis: [Nagasaki City, International Trading Port](https://www.city.nagasaki.lg.jp/uploaded/attachment/12227.pdf) records the founding of six towns in 1571 and Portuguese maritime trade. [Nagasaki City's historical town development booklet](https://www.city.nagasaki.lg.jp/uploaded/attachment/18713.pdf) documents the early peninsula settlement and Christian port history, plus traditional lattice townhouses in later periods. These establish context and plausible broad construction vocabulary, not proof of the three specific circa-1650 V4 shop-house designs in 1588. The pilot is an artistic interpretation; no Dejima, later Dutch quarter, or new landmarks have been added. Retain uncertainty about the precise roof, lattice and facade details.

The Node [runtime geometry test](../tests/waterfront-runtime.test.mjs) uses actual vendored Three.js, terrain and packed geometry with mocked transport/image loading. It checks all five ports, the Nagasaki count, placement spacing, ground height, LOD triangle counts, canonical Sakai binary reference and fallback on failure. Open `?review=shore-nagasaki` in a browser to check the pilot visually and use Sail to try the approach. A matched 390 × 844 offline Blender geometry preview (vertex colours without the runtime atlas/shader) caught an obstructing carrack and informed the revised lookout camera. The revised angle exposes the upgraded houses. Both the start position and lookout camera are over navigable water in the game's terrain data. Actual browser atlas rendering, physical phone frame time, in-game visual and historical detail approval are still pending. Consider the Dutch/Hanseatic differentiation test next rather than indiscriminately reusing Amsterdam houses.

When repacking, retain the original source asset order and version; do not silently replace a released asset ID with a different building. Re-run [waterfront tests](../tests/waterfront.test.mjs) and review the packed geometry before merging. See [city architecture](../CITY_ARCHITECTURE.md) for broader grammar and performance targets.
