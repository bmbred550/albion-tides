import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSociety, advanceSociety, repairSociety, residentRoutine, PILOT_TOWNS } from '../js/game/society.js';
import { createGame, freshState, repairState } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { memStore } from './helpers.mjs';
import { AMSTERDAM, toWorld } from '../js/core/geo.js';
import { createResidentPaths } from '../js/city/resident-path.js';

test('two cohorts start with 40 distinct persistent citizens, and old saves begin at their current day', () => {
  const s = freshSociety(100);
  for (const t of Object.values(s.towns)) {
    assert.equal(t.citizens.length, 40);
    assert.equal(new Set(t.citizens.map(p => p.id)).size, 40);
    assert.ok(t.citizens.every(p => p.household && p.goal));
  }
  const old = freshState(); delete old.society; old.day = 2000.5;
  const repaired = repairState(old);
  assert.equal(repaired.society.day, 2000); assert.equal(repaired.day, old.day);
  assert.equal(repaired.society.towns.london.citizens.length, 40);
});
test('fractional days, skipped days, save round-trip and bounded catch-up are deterministic', () => {
  const a = freshSociety(), b = freshSociety();
  assert.equal(advanceSociety(a, .9), 0);
  advanceSociety(a, 200);
  for (let i = 1; i <= 93; i++) advanceSociety(b, i);
  const saved = repairSociety(JSON.parse(JSON.stringify(b)), 100);
  assert.equal(advanceSociety(saved, 200, PILOT_TOWNS, 30), 30);
  advanceSociety(saved, 200);
  assert.deepEqual(a, saved);
  assert.equal(advanceSociety(saved, 200), 0);
  const bad = JSON.parse(JSON.stringify(a)); bad.towns.london.citizens[0].money = -999;
  assert.deepEqual(repairSociety(bad, 200), freshSociety(200));
});
test('50 years: populations remain bounded, relationships consistent, records and news persist', () => {
  const s = freshSociety(), low = {}, high = {};
  for (let i = 1; i <= 365 * 50; i++) {
    advanceSociety(s, i);
    for (const t of Object.values(s.towns)) {
      low[t.id] = Math.min(low[t.id] ?? 40, t.citizens.length);
      high[t.id] = Math.max(high[t.id] ?? 40, t.citizens.length);
      assert.ok(t.stock >= 0 && t.price >= 2 && t.price <= 7);
      assert.ok(t.news.length <= 24);
      if (i % 30 === 0) {
        const ids = new Map(t.citizens.map(p => [p.id, p]));
        assert.equal(ids.size, t.citizens.length);
        for (const p of t.citizens) {
          assert.ok(p.money >= 0 && p.money <= 500 && p.health >= 0 && p.health <= 100);
          if (p.partner) assert.equal(ids.get(p.partner)?.partner, p.id);
          if (p.friend) assert.ok(ids.has(p.friend));
        }
      }
    }
  }
  for (const t of Object.values(s.towns)) {
    assert.ok(low[t.id] >= 20 && high[t.id] <= 60, JSON.stringify({ low, high }));
    assert.ok(t.totals.birth > 0 && t.totals.death > 0 && t.totals.marriage > 0 && t.totals.work > 0);
  }
  assert.ok(JSON.stringify(s).length < 100000);
  assert.deepEqual(repairSociety(JSON.parse(JSON.stringify(s)), s.day), s);
});
test('routine has work/shopping/home phases; nearest street node and routes use existing graph', () => {
  const p = freshSociety().towns.london.citizens[0]; p.job = 'baker';
  assert.equal(residentRoutine(p, 0.1, PILOT_TOWNS.london).activity, 'home');
  assert.equal(residentRoutine(p, 0.3, PILOT_TOWNS.london).place, 'market');
  assert.equal(residentRoutine(p, 0.5, PILOT_TOWNS.london).activity, 'working');
  const route = createResidentPaths({ a: [0,0], b: [2,0], c: [4,0], d: [9,0] }, { a: ['b'], b: ['a','c'], c: ['b'], d: ['d'] });
  assert.equal(route.nearest(3.8, 0), 'c'); assert.equal(route.next('a', 'c'), 'b'); assert.equal(route.next('b', 'c'), 'c'); assert.equal(route.next('c', 'c'), null); assert.equal(route.next('d', 'c'), null); assert.equal(route.home('person'), route.home('person'));
});
test('clock and saved voyage advance both towns without touching market API; residents can be met and heard', () => {
  const storage = memStore(), bus = createBus(), panels = []; bus.on('panel', p => panels.push(p));
  const game = createGame({ storage, bus }); game.newGame();
  const london = game.societyResidents('london')[0], G = game.G;
  assert.equal(typeof G.townNews, 'function'); assert.equal(game.societyResidents('venice').length, 0);
  game.state.day = 40.5; game.save();
  assert.equal(game.state.society.day, 40);
  assert.equal(game.societyResidents('amsterdam').length > 0, true);
  const saved = JSON.parse(JSON.stringify(game.state.society));
  const loaded = createGame({ storage, bus }); assert.ok(loaded.load());
  assert.deepEqual(loaded.state.society, saved);
  game.talkTo(london.id); assert.equal(panels.at(-1).title, london.name);
  const point = toWorld(AMSTERDAM.lon, AMSTERDAM.lat); game.state.pos.x = point.x; game.state.pos.z = point.z;
  game.openSocietyNews('amsterdam'); assert.equal(panels.at(-1).title, 'News from Amsterdam');
});
