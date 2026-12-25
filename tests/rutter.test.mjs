import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { ENTRIES, entryById } from '../js/game/discoveries.js';
import { APART_IDS, CATEGORIES, SORTS, SORT_IDS } from '../js/game/data/catalog.js';
import { ICONS } from '../js/ui/icons.js';

const at = (id) => { const t = rig(3, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };

test('the Rutter: every find has a sort, and every sort has finds', () => {
  assert.deepEqual(ENTRIES.filter((e) => !SORTS[e.sorted]).map((e) => `${e.id} (${e.def.kind})`), [], 'give the kind a place in SORTS, or the find a line in APART (data/catalog.js)');
  for (const id of SORT_IDS) { assert.ok(!CATEGORIES[id], `${id} is a category too`); assert.ok(ICONS[SORTS[id].icon], id); if (id !== 'sealed') assert.ok(ENTRIES.some((e) => e.sorted === id), `${id} is empty`); }
  for (const id of APART_IDS) assert.ok(entryById[id], `${id} is not a find`);
  const kinds = SORT_IDS.flatMap((id) => SORTS[id].kinds); assert.equal(new Set(kinds).size, kinds.length, 'a kind stands under two sorts');
});
test('the Rutter: the sorts add up, and a sealed page keeps its secret until it is found', () => {
  const { game } = at('all'), sum = (f) => SORT_IDS.reduce((n, id) => n + f(id), 0); assert.equal(sum((id) => game.total(id)), game.total()); assert.equal(sum((id) => game.countFound(id)), game.countFound());
  const t = rig(3), g = t.game; assert.ok(!g.rutter('sky').some((e) => e.id === 'aurora')); assert.equal(g.entry('aurora').sorted, 'sealed'); const n = g.total('sealed');
  g.state.secrets.aurora = { clues: 3, found: 1 }; assert.equal(g.entry('aurora').sorted, 'sky'); assert.ok(g.rutter('sky').some((e) => e.id === 'aurora')); assert.equal(g.total('sealed'), n - 1);
});
test('the maps to look at: only those that she has come to, whichever way she came', () => {
  const t = rig(3), g = t.game, s = g.state; assert.deepEqual(g.mapsSeen(), ['europe']); s.west.crossings = 1; assert.deepEqual(g.mapsSeen(), ['europe', 'indies']);
  s.pacific.maps.push('india'); assert.ok(g.mapsSeen().includes('india')); assert.ok(!g.mapsSeen().includes('africa')); s.monsoon.returns = 1; assert.ok(g.mapsSeen().includes('africa'), 'Africa, reached from India');
  s.antarctic.crossings = 1; assert.ok(g.mapsSeen().includes('antarctica'));
  assert.equal(at('antarctica').game.mapsSeen().length, 6, 'Rowen can unroll them all out there'); assert.equal(at('ready').game.mapsSeen().length, 1);
});
