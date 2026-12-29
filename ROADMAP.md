# Development roadmap

These are proposed priorities. The [status page](PROJECT_STATUS.md) tracks shipped work.

## 1. Check the four waterfronts on phones

Run the [measurement procedure](PERFORMANCE_BUDGET.md) at each preview. Record the slowest approach and capture any visible model switches. Verify that returning to the regular game preserves the saved captain and location.

## 2. Make London recognizable from the helm

Capture the existing Thames approach first. Compare the skyline, wharves and rooflines with the [art direction](ART_DIRECTION.md). Prototype the most visible change at the same camera distance. Accept when the difference reads on a phone and the route to the dock remains clear.

## 3. Review the starting ship

Identify the default vessel in a fresh test voyage. Compare its hull, sails and rigging under the normal sailing camera. Check turning, waterline and deck clearance in motion. Keep the comparison and performance results with the change before extending it to other ships.

## 4. Prepare reusable city kits for map expansion

Follow [city architecture (MCAS V1)](CITY_ARCHITECTURE.md). Audit the shipped V4 waterfronts, source manifests and procedural town geometry. Finish reviewing the V4 stable-ID registry and the Nagasaki same-circle pilot (six replacements sharing Sakai's binary; see the [inventory](docs/WATERFRONT_ASSET_INVENTORY.md)). Do not mass-produce new city assets until the pilot's in-game and phone checks are complete. Keep existing waterfronts operational; compare London, Amsterdam, Danzig and Seville at phone size and test Sakai/Matavai for structural-family coverage. Measure reuse and runtime performance before expanding the pilot. No wholesale rebuild of existing city assets.
