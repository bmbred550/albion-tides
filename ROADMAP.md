# Development roadmap

These are proposed priorities. The [status page](PROJECT_STATUS.md) tracks shipped work.

## 1. Check the four waterfronts on phones

Run the [measurement procedure](PERFORMANCE_BUDGET.md) at each preview. Record the slowest approach and capture any visible model switches. Verify that returning to the regular game preserves the saved captain and location.

## 2. Validate London V5 on devices

The Thames visual integration and automated dock-route check are complete. Compare the [matched offline views](docs/reviews/london-v5/README.md) with the live low/high-quality sailing and walking previews. Record real phone frame times and route clearance, check the normal captain save after preview, and complete the full world regression before closing this item.

## 3. Review the starting ship

Identify the default vessel in a fresh test voyage. Compare its hull, sails and rigging under the normal sailing camera. Check turning, waterline and deck clearance in motion. Keep the comparison and performance results with the change before extending it to other ships.

## 4. Prepare reusable city kits for map expansion

Follow [city architecture (MCAS V1)](CITY_ARCHITECTURE.md). Audit the shipped V4 waterfronts, source manifests and procedural town geometry. Establish a versioned shared asset registry and a config-driven pilot port in an existing culture before mass-producing new city assets. Keep existing waterfronts operational; compare London, Amsterdam, Danzig and Seville at phone size and test Sakai/Matavai for structural-family coverage. Measure reuse and runtime performance before expanding the pilot. No wholesale rebuild of existing city assets.

## Backlog — London oak refinement (deferred)

Defer further oak realism work until Claude's usage allowance resets. Review the [London V5 candidate and comparison renders](https://github.com/bmbred550/albion-tides/pull/6); refine the English oak's trunk/root flare, branching hierarchy, irregular crown, foliage and near/mid/far LOD transitions using the shared vegetation workflow. Preserve existing placements and collisions; compare matched walking and sailing views and measure mobile performance. This is a subsequent visual-quality task, not a requirement for shipping the other London V5 improvements once the release tests pass.
