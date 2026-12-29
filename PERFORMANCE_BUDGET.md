# Mobile rendering budget

The [art brief](docs/ART_BRIEF.md) defines these geometry limits. Use its individual asset tables for other categories.

| Scope | Triangle limit |
| --- | ---: |
| Whole town in light form | Under 120,000 |
| Guest character on phones | 4,600 |
| Guest character at full detail | 17,000 |

## Proposed sailing target

Aim for 30 frames per second or better during a steady approach. Use 33.3 ms per frame at the 95th percentile as an initial benchmark. This target awaits device measurements. Record draw calls, visible triangles and transfer sizes before setting further caps.

## Reproduce a measurement

1. Use the same phone, browser, orientation, viewport and quality settings for both revisions. Record the device and revision.
2. Open a [waterfront preview](PROJECT_STATUS.md). Measure cold loading separately. Select **Sail** and record 30 seconds along the same approach after loading.
3. Repeat three times. Record the median of the three 95th-percentile frame times and note stalls, texture gaps or abrupt detail changes.
4. If performance drops, compare visible geometry, material counts and texture sizes. Adjust the most expensive contributor and repeat the route.

| Revision | Device and browser | Port | p95 ms | Calls | Triangles | Notes |
| --- | --- | --- | ---: | ---: | ---: | --- |
| Pending | — | — | — | — | — | — |
