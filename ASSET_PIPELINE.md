# Asset generation and integration

Choose the runtime path first. Standard models and images follow the [art brief](docs/ART_BRIEF.md), including its prompt examples, manifest keys and export conventions. The four V4 waterfronts use a separate packer.

## Reuse before generation

For buildings, waterfronts and new ports, follow [city architecture (MCAS V1)](CITY_ARCHITECTURE.md). Audit reusable assets/recipes and identify actual gaps first. Keep the V4 source manifests and design specifications, record stable IDs and compatibility, and do not create duplicate city-specific source models. The shared cross-port registry is a planned migration; the existing per-port packing workflow below remains supported until its replacement is tested.

## Generate one sample

Give the generation tool a dated reference, location, intended camera distance and [visual constraints](ART_DIRECTION.md). Save the source, tool version, settings and reuse rights alongside the working files. Inspect the sample at phone scale before expanding the set.

## Rebuild V4 waterfronts

Obtain the V4 kit scripts including `building.js` and unpack the sample folders. Each of Venice, Amsterdam, Japan and Tahiti needs a `manifest.json` with asset specs. Japan maps to Sakai and Tahiti to Matavai. From the repository root run

```sh
node tools/pack-waterfronts.mjs /path/to/kit/scripts /path/to/samples
node --test tests/waterfront.test.mjs
npm test
```

The [packer](tools/pack-waterfronts.mjs) requests levels 0 and 2 and rebuilds all four binaries. Resolve generator warnings and review every changed output under `art/waterfronts/`. Check the shared `surfaces.webp` against the [loader](js/world/waterfront.js).

For a new port, check its harbour ID, placement in the world, [review route](js/ui/review.js) and expected pair count in [tests](tests/waterfront.test.mjs). Run `npm start`, open the local review menu and sail past the asset. Record [mobile measurements](PERFORMANCE_BUDGET.md) and inspect the fallback with the asset unavailable.


## V5 pilot layer

The [living cities pilot](docs/LIVING_CITIES_PILOT.md) adds a seeded placement weathering layer to existing packed and procedural common houses in London and Amsterdam. It reuses the existing surface textures, geometry and batching. It is not a replacement for the V4 external generator or an upgrade of the four sailing binaries. Keep visible construction, roof and openings as separate authoring concerns; use dated evidence before extending geometry into new periods. Test one representative placement, then compare high/low quality and missing-pack fallback.
