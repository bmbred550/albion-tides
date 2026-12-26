import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { POINTS, SHOWN } from '../js/game/data/rowen.js';
import { CHARTS } from '../js/core/geo.js';
import { setUp, change, CHANGES } from '../js/game/rowen.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { entryById, ENTRIES } from '../js/game/discoveries.js';
import { SEEKS } from '../js/game/data/seeks.js';
import { ICONS } from '../js/ui/icons.js';

const fresh = (seed = 3) => { const storage = memStore(), t = rig(seed, { storage }); t.panels.length = 0; return { ...t, storage }; };
/** Is the ship on water? A point in other waters can have its own answer here. */
const coast = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const afloat = async (s) => { for (const c of Object.values(CHARTS)) await loadCoast(coast(c.coast), c.id); return shoreDist(s.pos.x, s.pos.z) > 4; };

test('Rowen: every starting point is set up as it says, silently, and lives through a reload', async () => {
  assert.equal(new Set(POINTS.map((p) => p.id)).size, POINTS.length); assert.ok(ICONS.crew);
  for (const P of POINTS) {
    const t = fresh(), s = setUp(t.game, P), G = t.game.G; assert.equal(t.panels.length, 0, `${P.id} says something`); assert.ok(P.title && P.tests && P.tries?.length, P.id); assert.equal(s.player.name, 'Rowen'); assert.equal(s.mode, P.at === 'sea' ? 'sea' : 'city');
    assert.equal(s.life.ended, null); assert.ok(s.life.hp >= 1 && s.life.hp <= G.maxHealth(), P.id); if (P.age) assert.equal(G.age(), P.age); if (P.at === 'sea') assert.ok(await afloat(s), `${P.id}: the ship is on land`); assert.ok(G.cargoUsed() <= G.shipStats().cargo, `${P.id}: too much aboard`); assert.ok(s.ship.crew >= G.shipStats().crewMin);
    for (const x of P.pages || []) { const id = x.stars ? null : [].concat(x)[0]; if (id && !(P.without || []).includes(id)) assert.ok(entryById[id] && G.isFound(id), `${P.id}: ${id}`); } for (const id of P.without || []) assert.ok(!G.isFound(id)); assert.ok(!/undefined|NaN/.test(JSON.stringify(s)), P.id);
    const o = t.game.objective(); assert.ok(o.title && o.text, P.id);
    const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load(), P.id); assert.equal(g.state.day, s.day); assert.deepEqual(g.state.discoveries, s.discoveries); assert.equal(g.state.quests.active.length, (P.letters || []).length); assert.equal(g.state.ship.classId, P.ship || (P.step === 0 ? 'balinger' : 'hoy'));
  }
});

test('Rowen: the list is short, and names real points, each once', () => {
  const ids = SHOWN.flatMap((g) => g.points); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length <= 20, `${ids.length} points are too many to choose from`);
  for (const id of ids) assert.ok(POINTS.some((p) => p.id === id), id); assert.ok(SHOWN.every((g) => g.title && g.points.length));
});

test('Rowen: the points for the stars are what they promise', () => {
  const at = (id) => { const t = fresh(), P = POINTS.find((x) => x.id === id); setUp(t.game, P); return t; }, near = (t, id) => { const w = t.game.wildNow().find((x) => x.id === id), p = t.game.state.pos; return w ? Math.hypot(w.x - p.x, w.z - p.z) : Infinity; };
  let t = at('three'); assert.ok(near(t, 'minke') < 260, `the whale is ${near(t, 'minke')} away`); t.game.spotWild('minke'); assert.equal(t.game.tierOf('minke'), 1); t.game.spotWild('porpoise'); t.drain(); assert.equal(t.game.tierOf('minke'), 2);
  t = at('four'); assert.ok(near(t, 'shark') < 260, `the shark is ${near(t, 'shark')} away`); t.game.spotWild('shark'); assert.equal(t.game.tierOf('shark'), 2);
  t = at('dolphin'); assert.ok(near(t, 'dolphin') < 80, `the dolphins are ${near(t, 'dolphin')} away`); { const w = t.game.wildNow().find((x) => x.id === 'dolphin'); assert.ok(w.awake && !w.hidden && !w.seen, 'the spyglass finds them at once'); }
  t = at('letter'); assert.ok(t.game.seekOffers().some((x) => x.id === 'seaclock' && !x.locked)); t = at('priory'); assert.equal(t.game.seekView(t.game.state.quests.tracked).now.kind, 'site');
  t = at('linked'); t.game.discoverAt('reculver'); t.drain((p) => Math.max(0, p.choices.findIndex((c) => c.cancel))); assert.ok(t.game.state.secrets.pharos?.open != null); t = at('ill'); assert.equal(t.game.lifeInfo().ill.name, 'Ship\'s fever');
  t = at('all'); assert.equal(ENTRIES.filter((e) => !t.game.isFound(e.id)).map((e) => e.id).sort().join(), ENTRIES.filter((e) => e.stars === 5).map((e) => e.id).sort().join());
});

test('Rowen: every change does something, and leaves a game that can be saved', async () => {
  for (const C of CHANGES) for (const [v, label] of C.list) {
    const t = fresh(), G = t.game.G; setUp(t.game, POINTS[0]); const s = t.game.state, was = JSON.stringify(s); const then = change(t.game, C.id, v); assert.ok(label && C.label); if (C.now && C.id !== 'month') assert.equal(C.now(G, s), v, `${C.id} ${v}`);
    assert.equal(t.panels.length, 0); then?.(); if (then) { assert.ok(t.panels.length, `${C.id} ${v}`); t.panels.length = 0; } else if (!C.now) assert.ok(JSON.stringify(s) !== was || v === 'full' || v === 'london', `${C.id} ${v}`); if (s.mode === 'sea') assert.ok(await afloat(s), `${v} is on land`);
    const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load(), `${C.id} ${v}`); assert.equal(g.state.life.ended, null);
  }
  const t = fresh(); setUp(t.game, POINTS[0]); const day = t.game.state.day, hp = t.game.state.life.hp; change(t.game, 'month', 0); assert.ok(t.game.state.day > day + 60); t.game.G.live(); assert.equal(t.game.state.life.hp, hp, 'the months between are not lived through'); t.game.die('test'); assert.equal(change(t.game, 'gold', 1000), null);
});
