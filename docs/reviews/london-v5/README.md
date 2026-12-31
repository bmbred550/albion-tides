# London V5 — Environment integration

Baseline: `7b151e9` (vegetation pilot); target year 1588. The offline comparison captures the original review candidate; the release refinement below fixes two small mesh construction defects without adding triangles.

## Audit and decisions

- Sailing London's dense single-mesh town repeated very detailed façade boxwork on inland rows. Retain the seeded plot placement, coast, named landmarks, docks and bridge position; concentrate details on its first two rows and bridge. Draw the background as architectural shells, not a second copy of the packed town. Adapt the localized V4 Tudor-shop grammar (plinth, jettied storeys, framing, pitched roofs, openings, chimneys); the single seed-1588 generated benchmark is documented in [manifest](tudor-sample-manifest.json). No new GLB runtime or texture downloads.
- Correct the sea model of Old St Paul's, which had its pre-fire spire even though the game is set after the 1561 fire. The existing walking landmark has the low roof. See [St Paul's own timeline](https://www.stpauls.co.uk/our-timeline) and [heritage assessment](https://www.stpauls.co.uk/sites/default/files/2026-10/St%20Pauls%20Setting%20Study%20FINAL%20Oct%202026.pdf). The compressed parish skyline, bridge and port layout are artistic interpretation, not a surveyed reconstruction.
- Reuse the walking town's packed Tudor façades, existing interactions, collision, trees and paths. Add timber fenders and a damp tidal course below the coping. Match the approach's fenders. Improve the shared native oak recipe with taper, spreading forked limbs and clustered crowns; retain existing species placement, seed and collider. Keep the low-detail fallback and reserve denser tree geometry for selected churchyard and central trees. Oak is still a stylized study, not photorealistic foliage.

## Matched offline views

These are Blender renders of **exported runtime geometry** with vertex colours (the city uses the existing light asset packs plus native oak meshes), fixed cameras and lighting. They omit the browser's textured materials, smooth normals, ships/characters, UI, atmosphere and dynamic water; they are not screenshots of a running game. Flat facets and missing material texture are visible. The same renderer, camera and export method were used on both revisions.

| Thames approach: before | Thames approach: candidate |
| --- | --- |
| ![Before](before-sea.webp) | ![Candidate](after-sea.webp) |
| Churchyard: before | Churchyard: candidate |
| ![Before](before-city.webp) | ![Candidate](after-city.webp) |

Sea camera: world origin shifted by (1010,0,1111); camera at (70,-1,12) and look at (-26,8,7) in Blender's Z-up view. Churchyard camera at (-82,3,3.8) looking at (-99,21,5) in Z-up view. Both 1000 × 480, focal length 27 mm. Sea export includes a matching simple sampled land surface; water Plane is rendered separately.

## Geometry checks (not FPS)

| Exported geometry | Baseline triangles | Candidate triangles | Change |
| --- | ---: | ---: | ---: |
| London sea town + fixed terrain sample | 327,032 | 66,872 | −79.6% |
| Light packed static walking town + native oaks | 344,449 | 346,797 | +0.7% |

The walking export includes entire static town batches, not visible per-frame triangles, and omits the other trees, playable character, UI, water and dynamic props. The original published budget of 120k for the whole light town needs a separate audit; do not infer a 30 FPS pass. New test caps the sailing town mesh itself at 75k triangles and checks the bridge anchor and review lookout. The original candidate passed 22 targeted tests. No local browser binary was present despite Chromium's wrapper being installed; WebGL rendering and the three real-phone 30-second approaches remain unmeasured.

## Release refinement and checks — 30 December 2026

- Lowered the chimney base to intersect either roof pitch, preserving the cap height. Reversed the arch soffit winding so it faces the water. Geometry counts remain unchanged.
- Six London-specific tests passed, including a finite helmsman route to the original London dock and an isolated review save/load round trip. High/low city-kits, fallback town builds, module exports, Spice Islands, Oceania, vegetation and waterfront checks also passed (321 distinct targeted checks altogether).
- The eight-file targeted suite finished 319/319; the final six London checks include two additional tests, giving 321 distinct passes. The full world suite was started but completion was not verified at the release cutoff. The local browser preview was unavailable; live visual inspection, physical phone p95 frame time and real-browser save acceptance remain outstanding. None of the offline geometry counts are FPS measurements.

## Remaining device acceptance

Use the existing isolated routes:
- `?review=shore-london&q=low` — view and select Sail
- `?review=vegetation-london&q=low` — walk the town and check the churchyard, wharf, walking path, doors, collision, and UI
- repeat with `q=high`; use the four existing waterfront previews to check no regression.

Record real phone p95 frame time, visible triangles/draws and route clearance per [performance procedure](../../../PERFORMANCE_BUDGET.md). Confirm that ordinary saves are untouched. The visual integration is ready for release on the targeted automated checks; full-suite and device acceptance remain tracked on the roadmap.
