/** Every sea of js/game/data/seas: its finds, landings, creatures, sets and letters. A new sea is tested here without a line of its own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { PACKS } from '../js/game/data/packs.js';
import { CHARTS, chartOf, toWorld } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { createHelm } from '../js/world/helm.js';
import { entryById, ENTRIES } from '../js/game/discoveries.js';
import { GOODS } from '../js/game/data/goods.js';
import { CATEGORIES } from '../js/game/data/catalog.js';
import { STARS } from '../js/game/data/stars.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { ICONS } from '../js/ui/icons.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
const words = (t) => t.split(/\s+/).length, read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8'), plates = read('../js/ui/plates.js') + readdirSync(new URL('../js/ui/seas/', import.meta.url)).map((n) => read(`../js/ui/seas/${n}`)).join('');

for (const P of PACKS) {
  const look = readFileSync(new URL(`../js/world/seas/${P.chart}.js`, import.meta.url), 'utf8'), chart = CHARTS[P.chart], haunts = (P.wildlife || []).flatMap((w) => w.haunts.map((h) => ({ ...h, id: w.id })));
  test(`${P.chart}: every find is drawn, described and on its own chart`, () => {
    for (const s of P.sights || []) {
      assert.ok(words(s.short) >= 15 && words(s.short) <= 40, `${s.id}: ${words(s.short)} words`); assert.ok(s.lore.length > 150 && s.hint && s.radius >= 40, s.id); assert.ok(CATEGORIES[entryById[s.id].cat]);
      assert.ok(P.told?.[s.id], `nobody talks about ${s.id}`); assert.ok(new RegExp(`\\b${s.model}(\\(|:)`).test(look) || /whirlpool|sandbank|island|wreck|ruin|castle|abbey|lighthouse/.test(s.model), `${s.id} has no shape: ${s.model}`);
    }
    for (const o of [...(P.sights || []), ...(P.landings || []), ...(P.relics || []).filter((r) => !r.quest), ...haunts]) assert.equal(chartOf(o.lon, o.lat).id, P.chart, o.id);
    for (const e of ENTRIES.filter((x) => P.stars?.[x.id])) { assert.ok(STARS[e.id]); assert.match(plates, new RegExp(`\\n\\s+${e.id}: \\[`), `${e.id} has no plate`); }
    for (const [id, [to, text]] of Object.entries(P.leads || {})) { assert.ok(entryById[id] && entryById[to], `${id} -> ${to}`); assert.ok(text.length > 40); }
    for (const x of P.sets || []) { assert.ok(ICONS && x.sights.length >= 3 && x.perk && Object.keys(x.fx).length, x.id); for (const id of x.sights) assert.ok(entryById[id], id); }
    for (const f of P.fishing || []) assert.ok(GOODS[f.good], f.good); for (const x of P.seeks || []) assert.ok(entryById[x.find] && x.hints.length === 3, x.id);
  });
  test(`${P.chart}: the helmsman reaches every find, landing, shoal and creature from the first harbour`, () => {
    const helm = createHelm([], chart), h = chart.harbours[0], H = toWorld(h.lon, h.lat);
    for (const o of [...(P.sights || []), ...(P.landings || []), ...(P.fishing || []), ...(P.relics || []).filter((r) => !r.quest), ...haunts]) {
      const w = toWorld(o.lon, o.lat), way = helm.to(w.x, w.z, H); assert.ok(way && way.left(H.x, H.z) < 14000, `${o.id} cannot be reached`); const off = Math.hypot(way.x - w.x, way.z - w.z); assert.ok(off < (o.radius || 100), `${o.id}: she lies ${Math.round(off)} off`); assert.ok(shoreDist(way.x, way.z) >= 5, o.id);
    }
  });
  test(`${P.chart}: whoever knows enough understands every page, and its sets are paid`, () => {
    const t = rig(4), { game } = t, s = game.state, G = game.G; s.story.step = 7; for (const f in s.captain.study) s.captain.study[f] = 9999; for (const e of ENTRIES.filter((x) => x.kind === 'sight')) { s.discoveries[e.id] ??= P.sights?.some((q) => q.id === e.id) ? undefined : 1; if (s.discoveries[e.id] == null) delete s.discoveries[e.id]; else s.ident[e.id] = 2; }
    let sets = 0; for (const q of P.sights || []) { s.day += 1; assert.ok(game.discoverAt(q.id), q.id); const p = t.panels.find((x) => x.type === 'discovery'); if (p.set?.done) sets++; t.drain(); assert.equal(G.tierOf(q.id), 2, q.id); } assert.equal(sets, (P.sets || []).filter((x) => x.sights.every((id) => entryById[id].kind === 'sight')).length);
  });
  for (const r of P.rowen || []) test(`${P.chart}: Rowen at ${r.id}`, () => { const t = rig(3, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === r.id)); assert.ok(r.tries.length >= 2 && r.title && r.tests); const s = t.game.state; if (s.mode === 'sea') assert.ok(shoreDist(s.pos.x, s.pos.z) > 4, 'aground'); });
}
