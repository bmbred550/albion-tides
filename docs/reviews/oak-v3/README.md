# London oak V3: for review (31 December 2026)

**Not merged. Waiting for Bee's verdict on the look.** Branch `review/london-oak-v3`, made from `main` at `cd7e695`.

- [Every version under one light and camera](all-versions.webp) · [Close up](close.webp) · [London, before and after](in-game.webp) · [Phone quality](phone.webp) · [Iterations](iterations.webp)
- See it live: `npm start`, then `http://localhost:8080/?review=vegetation-london&q=high` (or `q=low`), and walk to the churchyard at the west end. One tree alone: `http://localhost:8080/tools/flora/stage.html?show=original,new&view=close`.

## What was kept and why

| Version | Kept | Dropped |
| --- | --- | --- |
| Original (pack `tree-0`) | Leaf cards lit as part of a round crown | Leaf picture (serrated, not an oak's), one straight pole with a few limbs |
| V1 and the V5 oak that is live | Root flare, winding limbs, fallback for browsers without the pictures | Opaque lumps of green |
| V2 | Layer order, bark with a picture, no opaque filler | 25 large sprays, timber planks as bark |

## Triangles

| Level | V3 | Live (V5) | V2 | Used |
| --- | ---: | ---: | ---: | --- |
| 0 | 49,028 | – | 2,024 | within 12 m, two trees at most, never on phones |
| 1 | 10,402 | 6,438 | 1,552 | within 30 m (phone 10 m, two trees at most) |
| 2 | 3,182 | – | 652 | within 75 m (phone 28 m) |
| 3 | 806 | 206 | 276 | beyond |

Worst place to stand in London: 183,582 triangles for all 25 oaks on high, 44,900 for 26 on light. The live oaks need 36,104 and 8,584 everywhere.
Download: 4 pictures, about 280 KB; phones fetch 2 of them. Growing both variants takes about 0.15 s on a desktop processor, once.

## Cost of a frame

Software renderer, no graphics chip, shadows already drawn: good for comparing, **not** for frames per second on a device.

| View | High: live → new | Phone: live → new | Draw calls, phone |
| --- | --- | --- | --- |
| One oak fills the screen | 449 → 1411 ms | 63 → 143 ms | 82 → 91 |
| Churchyard | 453 → 843 ms | 76 → 104 ms | 100 → 111 |
| From the river | 1079 → 1049 ms | 88 → 101 ms | 131 → 135 |

Leaves with cut-out edges cost most when a tree fills the screen. **A real phone still has to be measured** by PERFORMANCE_BUDGET.md. If it is too slow, lower `reach` and `most` in js/city/city.js first.

## Still open

- No measurement on a real phone.
- The sea still shows its own simple trees: that scene has one opaque material (js/world/kit.js). Level 3 holds its outline at 95 m on the review stage, but is not wired in there.
- Under a crown it is very dark at midday.
- Levels change at once, without a fade.
