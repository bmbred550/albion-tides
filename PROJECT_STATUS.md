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


## Experimental branch: Living cities and building layers V5 (29 December 2026)

Branch `pilot/living-society-building-v5`, not deployed to the main game. [Implementation details and research](docs/LIVING_CITIES_PILOT.md).

- 40 tracked citizens each in London and Amsterdam, with persistent household, occupation, health, money and relationships; independent daily tick and hourly visible street routines. Dated news in both inns. Existing author-written NPCs, trading prices, and current save version retained.
- Shared V5 weathering layer for common house placements in both walkable cities, applied to existing packed and procedural surfaces; no added model triangles or downloads. Existing V4 sailing waterfronts unchanged.
- 50 game-year deterministic simulation (18,250 days): London min/max/final 32/45/34; Amsterdam 33/46/33. Both showed birth, death, marriage, occupation changes and food shortages followed by recovery. Combined society JSON at year 50: 21,825 bytes.
- Node v24.24.0 CPU benchmark, one run: 18,250 pilot days in ~660 ms (0.036 ms/day); 2,000 starting records across 60 synthetic towns, 365 days in ~392 ms (1.07 ms/day). This is not a phone rendering measurement.
- Focused automated tests: 88 passed across society, layer contract, actual packed/procedural geometry, city kits, models, waterfront, markets, life, heirs and module exports. Installed V4 generator verification also passed. Three additional 50-year seeds (7, 99, 2048) stayed within 31–49 residents across both towns. The full suite was restarted after retrieving the required data and assets via the connector; completion is not yet confirmed. Browser/device visuals and actual FPS not verified.

Next release gate: run the full suite from a complete checkout, review the two cities on phone and desktop (including long time skips and fallback assets), and measure geometry/draws and frame timing before any merge. Physical plot ownership, live building condition, and cross-city economics remain future work.
