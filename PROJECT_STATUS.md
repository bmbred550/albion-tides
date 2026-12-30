# Albion Tides project status

Baseline reviewed 28 December 2026 at [546cb1c](https://github.com/bmbred550/albion-tides/commit/546cb1c5f0875b855d51d547b8ed62d863c3861d).

The [browser game](https://bmbred550.github.io/albion-tides/) starts in 1588. Players can explore London on foot, sail between regions, trade and fight. See the [README](README.md) for controls and the wider voyage.

## Latest waterfront release

Four V4 exteriors are integrated into regular sailing. Open a preview and select **Sail** to test the approach with a temporary captain.

| Port | Packed building pairs |
| --- | ---: |
| [Venice](https://bmbred550.github.io/albion-tides/?review=shore-venice) | 3 |
| [Sakai](https://bmbred550.github.io/albion-tides/?review=shore-sakai) | 4 |
| [Matavai](https://bmbred550.github.io/albion-tides/?review=shore-matavai) | 3 |
| [Amsterdam](https://bmbred550.github.io/albion-tides/?review=shore-amsterdam) | 4 |

[Waterfront tests](tests/waterfront.test.mjs) check packed data. Phone frame times and matching before-and-after views remain to be recorded here. See the [roadmap](ROADMAP.md) for proposed follow-up.

## Vegetation pilot (29 December 2026)

[Shared vegetation workflow](docs/VEGETATION.md): English oak in London, coconut palm at Matavai, and the existing Ternate clove-tree Rutter discovery. Native geometry is shared across scales with two deterministic city variants and level-of-detail budgets. The targeted vegetation, Spice Islands, Oceania and waterfront tests passed (20/20); in-game visual acceptance and phone frame-time recording remain pending (local Chromium binary unavailable). The review links in the guide use isolated test captains.

## London V5 release (30 December 2026)

[Review evidence and acceptance gate](docs/reviews/london-v5/README.md). Sea-scale Tudor frontage, more varied period skyline, quayside fenders and shared oak refinement. Release scope: refined sea-scale Tudor exteriors and bridge arch normals, quay fenders and existing shared oak pilot. The Thames approach geometry is 79.6% lighter in the matched offline export. 321 distinct targeted checks passed, including London navigation, isolated save/reload, high/low packed town and fallback, vegetation and waterfront assets. The full world regression was started but not yet completed at the release verification cutoff; browser visual and physical phone performance acceptance remain open. The next oak realism pass is separately deferred in the roadmap.
