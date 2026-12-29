# Working on Albion Tides

Start with [project status](PROJECT_STATUS.md) and the user's current task. Check the latest branch and local changes before editing. Preserve unrelated work. The [roadmap](ROADMAP.md) lists ideas and their acceptance checks.

## Find the right guide

- For runtime changes, follow [architecture](docs/ARCHITECTURE.md). The browser runs plain JavaScript modules with vendored three.js and no build step.
- For encounters, places and balance, consult [adding content](docs/ADDING_CONTENT.md) and [game design](docs/GAME_DESIGN.md).
- For visual work, read [art direction](ART_DIRECTION.md), [asset pipeline](ASSET_PIPELINE.md) and [mobile budgets](PERFORMANCE_BUDGET.md). Test one representative asset before a batch.

## Verify and hand off

Run `npm test` for code or asset changes. Use `npm start` and open http://localhost:8080/?review for a temporary captain. Preserve existing voyages and keep review state isolated. Check affected controls on phone and desktop. For documentation changes, check links and commands against the repository.

Report what changed, tests run, any untested devices and the published revision if applicable. When a milestone lands, update status with evidence and retire its roadmap item. Change the relevant guide when a workflow or budget changes. Keep the handoff short enough to read in a new session.
