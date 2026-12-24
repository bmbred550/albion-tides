/** Lisbon, Seville and Paris: every story of the towns to its end, by the right answers and past the wrong ones. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { CHARTS, harbourById, toWorld } from '../js/core/geo.js';
import { loadCoast } from '../js/world/coast.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
function town(id, seed = 5) {
  const t = rig(seed), s = t.game.state, h = harbourById[id]; s.story.step = 6; s.captain.past = 'scholar'; s.pending = []; s.mode = 'city'; s.player.gold = 2000; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; t.panels.length = 0;
  const find = (re) => t.panels.at(-1).choices.find((x) => re.test(x.label));
  return { t, s, G: t.game.G, w: s.towns[id], find, go: (b) => { t.panels.length = 0; t.game.openBuilding(b); }, press(re) { const p = t.panels.at(-1), c = find(re); assert.ok(c && !c.disabled, `${re} in ${p.title}: ${p.choices.map((x) => x.label)}`); t.panels.length = 0; c.run(); return t.panels.at(-1); } };
}
const next = (x) => { x.s.day += 1; x.s.life.day = x.s.day; };

test('Lisbon: the missing line is the one with somebody in it, and only one try a day', () => {
  const x = town('lisbon'); x.go('sardine'); x.press(/missing line/); x.press(/whales/); assert.ok(!x.w.poem); x.go('sardine'); assert.ok(x.find(/missing line/).disabled); next(x);
  x.go('sardine'); x.press(/missing line/); x.press(/not waved/); assert.ok(x.w.poem && x.G.hasTool('fogpoem')); x.go('sardine'); assert.ok(x.find(/verse together/));
});
test('Lisbon: the island without a harbour is not there, and may stay or go', () => {
  for (const [re, k] of [[/Scrape/, 'gone'], [/Leave it/, 'keep']]) { const x = town('lisbon'); x.go('maps'); x.press(/not there/); x.press(/volcano/); assert.ok(!x.w.isle); next(x); x.go('maps'); x.press(/not there/); x.press(/seven bishops/); x.press(re); assert.equal(x.w.isle, k); }
});
test('Lisbon: three foggy mornings on the steps, and none in the afternoon', () => {
  const x = town('lisbon'); x.s.day = Math.floor(x.s.day) + 0.6; x.go('steps'); assert.ok(x.find(/Wait for the King/).disabled);
  for (let i = 0; i < 3; i++) { x.s.day = Math.floor(x.s.day) + 1.3; x.s.life.day = x.s.day; x.go('steps'); x.press(/Wait for the King/); assert.equal(x.w.fog, i + 1); x.go('steps'); assert.ok(x.find(/Wait for the King/).disabled); } assert.equal(x.t.game.objective()?.building === 'steps', false);
});
test('Seville: whatever he fights it becomes the same book; three tastes; a tower; a map', () => {
  for (const re of [/dragon/, /tax collector/, /Nobody/]) { const x = town('seville'); x.go('inn'); x.press(/man in the corner/); x.press(re); assert.ok(x.G.hasTool('crossbook')); x.go('inn'); x.press(/with Miguel/); }
  const x = town('seville'); for (const re of [/red apple/, /lump/, /brown foam/]) { x.go('garden'); x.press(re); } assert.equal(x.w.taste, 7); x.go('garden'); x.press(/yellow flower/);
  x.go('giralda'); x.press(/Climb/); assert.ok(x.w.up != null); x.go('giralda'); assert.ok(x.find(/Climb/).disabled);
  for (let i = 0; i < 30 && !x.w.map; i++) { x.s.day += 2; x.s.life.day = x.s.day; x.go('casa'); x.press(/Report a mistake/); x.t.drain(); } assert.ok(x.w.map);
});
test('Paris: the fish lived there, the stone does nothing, and one monster has a cold', () => {
  const x = town('paris'); x.go('bastille'); x.press(/fish on the hill/); x.press(/Flood/); assert.ok(!x.w.fish); next(x); x.go('bastille'); x.press(/fish on the hill/); x.press(/There was water/); assert.ok(x.G.hasTool('stonefish'));
  const gold = x.s.player.gold; x.go('bastille'); x.press(/fire and a blanket/); assert.equal(gold - x.s.player.gold, 25); x.go('bastille'); assert.ok(x.find(/fire and a blanket/).disabled);
  x.go('surgeon'); x.press(/against all poisons/); x.press(/famous doctor/); assert.ok(!x.w.stone); x.go('surgeon'); x.press(/against all poisons/); x.press(/Two dogs/); assert.ok(x.w.stone);
  x.go('surgeon'); assert.ok(x.find(/wounds/).disabled); x.s.life.hp -= 5; const hp = x.s.life.hp; x.go('surgeon'); x.press(/wounds/); assert.ok(x.s.life.hp > hp && x.s.life.hp <= x.G.maxHealth());
  for (let i = 0; i < 30 && !x.w.face; i++) { x.s.day += 2; x.s.life.day = x.s.day; x.go('notredame'); x.press(/monsters/); x.t.drain(); } assert.ok(x.w.face);
});
