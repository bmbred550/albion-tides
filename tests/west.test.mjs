import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { makeRng } from '../js/game/util.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { chartAt, toWorld, SANTIAGO, CHARTS } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { FAR_SIGHTS, FAR_LANDINGS } from '../js/game/data/indies.js';
import { ENTRIES, sideOf } from '../js/game/discoveries.js';
import { ROUTES, SCENES, STOPS, GATE, HORN } from '../js/game/data/west.js';
import { HOUSE_IDS, NEIGHBOURS } from '../js/game/data/santiago.js';
import { monthOf } from '../js/game/calendar.js';
import { ICONS } from '../js/ui/icons.js';
import { CROSSINGS } from '../js/game/data/crossings.js';

const at = (id, seed = 3) => { const t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };
const open = (p) => p.choices.filter((c) => !c.disabled);
/** Plays the crossing. pick(panel, choices) -> choice; each(t) is called with every panel on the table. */
function cross(t, route, { each } = {}) {
  t.game.openOcean(); const titles = []; let n = 0;
  while (t.panels.length) {
    assert.ok(++n < 400, 'the crossing never ends'); each?.(t, n); const p = t.panels.shift(); if (p.type === 'life') break; if (!p.choices) { p.done?.(); continue; } titles.push(p.title);
    const list = open(p); assert.ok(list.length, `dead end: ${p.title}`); assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify([p.title, p.text, p.rewards, list.map((c) => [c.label, c.hint])])), p.title);
    const want = (n === 1 && list.find((c) => c.label.startsWith(route))) || [...list].filter((c) => !/Turn back|Sail past|Stay clear/i.test(c.label)).sort((a, b) => (b.check?.p ?? 0.6) - (a.check?.p ?? 0.6))[0] || list[0]; want.run();
  }
  return titles;
}

test('the New World: nobody hears of it before the two western pages are drawn', () => {
  const t = rig(2), { game } = t, G = game.G; assert.equal(game.westInfo(), null); assert.equal(game.total('west'), 0); assert.ok(!game.rutter().some((e) => e.cat === 'west')); const all = game.total();
  for (const f in game.state.captain.study) game.state.captain.study[f] = 400; for (const k in game.state.captain.skills) game.state.captain.skills[k] = 5; // or the pages stay unread
  for (const id of ['landsend', 'scilly']) { game.discoverAt(id); t.drain(); } assert.ok(game.westInfo()); assert.equal(game.total(), all + ENTRIES.filter((e) => ['indies', 'norumbega', 'peru'].includes(sideOf(e))).length); assert.ok(!game.westInfo().ok);
  assert.ok(!G.isFound(HORN.id)); const list = game.westInfo().list; assert.ok(!list.some((x) => /horn/i.test(x.text)), 'the horn is never a condition');
});

test('the New World: every way across and the way home can be sailed, and the horn helps', () => {
  const made = (id, route, n = 40) => { let ok = 0; for (let i = 0; i < n; i++) { const t = at(id, i * 7 + 1); cross(t, route); const s = t.game.state; if (s.life.ended) continue; assert.equal(s.west.voyage, null); assert.ok(!(s.pending || []).some((p) => p.type === 'west')); if (route === 'Steer' ? s.west.returns : t.game.abroad()) { ok++; assert.ok(s.west.seen.length >= 3); assert.ok(s.ship.food >= 0 && s.ship.water >= 0); if (route === 'North') assert.ok(t.game.isFound('vinland')); } } return ok / n; };
  const bare = made('west', 'South'), horn = made('west-horn', 'South'), north = made('west-horn', 'North'), home = made('cuba', 'Steer');
  assert.ok(bare > 0.35 && bare < 0.85, `without the horn ${bare}`); assert.ok(horn > bare + 0.08, `with it ${horn}, without ${bare}`); assert.ok(north > 0.8, `north ${north}`); assert.ok(home > 0.8, `home ${home}`);
});

test('the New World: without the horn there is no northern way, and in winter the ice shuts it', () => {
  let t = at('west'); t.game.openOcean(); assert.ok(!t.panels[0].choices.some((c) => c.label.startsWith('North')));
  t = at('west-horn'); t.game.state.day += 200; t.game.openOcean(); assert.ok(t.panels[0].choices.find((c) => c.label.startsWith('North')).disabled);
});

test('the New World: a crossing goes on after a reload, from the same page', () => {
  const t = at('west-horn', 11); let shown = 0;
  cross(t, 'North', { each: ({ panels, storage, game }) => {
    const p = panels[0], v = game.state.west.voyage; if (!v || p.outcome || p.type !== 'event') return; const g = createGame({ bus: createBus(), storage, rng: makeRng(5) }), got = []; g.G.bus?.on?.('panel', (x) => got.push(x));
    assert.ok(g.load(), p.title); assert.equal(g.state.west.voyage?.leg, v.leg); assert.equal(g.state.west.voyage.at, v.at); assert.ok(g.state.pending.some((x) => x.type === 'west')); shown++;
  } });
  assert.ok(shown > 6, `${shown} pages`);
});

test('the New World: every scene has choices that work, with icons and words', () => {
  const pools = new Set(Object.values(ROUTES).flatMap((r) => r.legs.flatMap((l) => l.pool))); for (const x of SCENES) { assert.ok(pools.has(x.pool), x.id); assert.ok(ICONS[x.icon], `${x.id}: ${x.icon}`); assert.ok(x.choices.length > 1); for (const c of x.choices) assert.ok(c.out?.text || (c.win?.text && c.lose?.text && c.dc), `${x.id}: ${c.label}`); }
  for (const r of Object.values(ROUTES)) { assert.ok(r.legs.at(-1).land); for (const l of r.legs) if (l.stop) assert.ok(STOPS[l.stop]); }
});

test('the Caribbean: every find, landing and gate lies in water that a ship can reach from Santiago', async () => {
  await loadCoast(JSON.parse(readFileSync(new URL('../data/coast-indies.json', import.meta.url))), 'indies');
  const C = 9, key = (i, j) => i * 100000 + j, s0 = toWorld(SANTIAGO.lon, SANTIAGO.lat), a = toWorld(CHARTS.indies.bounds?.west ?? -86, CHARTS.indies.bounds?.north ?? 24), b = toWorld(CHARTS.indies.bounds?.east ?? -58, CHARTS.indies.bounds?.south ?? 9);
  let start = null; for (let r = 0; r < 60 && !start; r += 4) for (let k = 0; k < 16 && !start; k++) { const x = s0.x + Math.cos(k * 0.393) * r, z = s0.z + Math.sin(k * 0.393) * r; if (shoreDist(x, z) > 7) start = [Math.round(x / C), Math.round(z / C)]; }
  assert.ok(start, 'no water at Santiago'); const seen = new Set([key(...start)]), q = [start];
  for (let h = 0; h < q.length; h++) { const [i, j] = q[h]; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + u) * C, z = (j + v) * C, k = key(i + u, j + v); if (seen.has(k) || x < a.x || x > b.x || z < Math.min(a.z, b.z) || z > Math.max(a.z, b.z) || shoreDist(x, z) < 5) continue; seen.add(k); q.push([i + u, j + v]); } }
  const near = (g, r) => { const p = toWorld(g.lon, g.lat), i = Math.round(p.x / C), j = Math.round(p.z / C), n = Math.ceil(r / C); for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) if (Math.hypot(u, v) * C <= r && seen.has(key(i + u, j + v))) return true; return false; };
  for (const f of FAR_SIGHTS) if (chartAt(toWorld(f.lon, f.lat).x).id === 'indies' && f.id !== 'vinland') assert.ok(near(f, 90), `${f.id} cannot be reached`); for (const f of FAR_LANDINGS) assert.ok(near(f, 45), `${f.id} cannot be reached`);
  assert.ok(near(GATE.land, 20), 'arrival');
});

test('Santiago: every house and every person answers, and the town has a door for each', () => {
  const town = readFileSync(new URL('../js/city/santiago.js', import.meta.url), 'utf8'); for (const id of HOUSE_IDS) assert.ok(town.includes(`place('${id}',`) && new RegExp(`${id}: \\[['"]`).test(town), `${id} has no house or no sign`);
  for (const id of HOUSE_IDS) for (let k = 0; k < 9; k++) {
    const t = at('santiago', k + 1); t.game.openBuilding(id); const p = t.panels.shift(); assert.ok(p, id); if (!p.choices) continue; assert.ok(p.choices.some((c) => !c.disabled), id); const list = open(p); if (k < list.length) { list[k].run(); t.drain(); } assert.ok(!t.game.state.life.ended); assert.ok(t.game.state.player.gold >= 0);
  }
  for (const n of NEIGHBOURS) { const t = at('santiago'); t.game.talkTo(n.id); assert.ok(t.panels[0]?.choices?.length, n.id); t.drain(); }
  const t = at('santiago'); t.game.openBuilding('shipyard'); assert.equal(t.panels.length, 0, 'London stays in London');
});

test('Santiago: people notice, the guard comes, and a licence stops it', () => {
  const t = at('santiago'), w = t.game.state.west; w.watch = 9; t.game.openBuilding('mercado'); assert.match(t.panels[0].title, /notic|guard|word/i); t.drain();
  const u = at('santiago'); u.game.state.west.watch = 9; u.game.state.west.paper = u.game.state.day + 20; u.game.openBuilding('taberna'); assert.ok(!/noticed/i.test(u.panels[0].title));
});

test('Santiago: arriving, casting off, and being towed in all end where they should', () => {
  const t = at('cuba'), { game } = t, s = game.state; game.arrivePort(); t.drain(); assert.equal(s.mode, 'city'); assert.ok(game.abroad()); const r = game.departPort(); if (!r.ok) { game.G.stockUp?.(12); } t.drain(); assert.ok(game.abroad());
  const u = at('cuba'); u.game.G.towHome('The ship is lost.'); u.drain(); assert.ok(u.game.abroad(), 'a wreck off Cuba is towed to Santiago'); assert.equal(u.game.state.mode, 'city'); assert.match(u.game.objective().title + u.game.objective().text, /Santiago|home|World/i);
  const h = rig(4); h.game.arrivePort(); h.drain(); assert.ok(!h.game.abroad());
});

test('the Isthmus: she is carried over and back in every season, whatever one speaks, and it is harder in the rains', () => {
  const G0 = CROSSINGS.find((c) => c.id === 'nombre').gate, S0 = CROSSINGS.find((c) => c.id === 'pearls').gate;
  const run = (gate, month, n = 24) => { let ok = 0, days = 0; for (let i = 0; i < n; i++) { const t = at('cuba', i * 5 + 2), s = t.game.state; Object.assign(s.pos, toWorld(gate.lon, gate.lat)); while (monthOf(s.day) !== month) s.day += 5; s.life.day = s.day; for (const f of ['freshDay', 'departDay', 'outDay']) s.flags[f] = s.day; t.game.provision(60); s.ship.food = s.ship.water = Math.round(t.game.dailyUse() * 60); const d0 = s.day; cross(t, 'Take her apart'); if (s.life.ended) continue; assert.equal(s.west.voyage, null); const other = gate === G0 ? S0 : G0, p = toWorld(other.lon, other.lat); if (Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < 200) { ok++; days += s.day - d0; } } return { ok: ok / n, days: days / ok }; };
  const dry = run(G0, 1), wet = run(G0, 7), back = run(S0, 1); assert.ok(dry.ok > 0.7, `dry ${JSON.stringify(dry)}`); assert.ok(wet.ok > 0.3, `wet ${JSON.stringify(wet)}`); assert.ok(back.ok > 0.8, `back ${JSON.stringify(back)}`); assert.ok(wet.days > dry.days + 5, `${wet.days} days in the rains, ${dry.days} without`);
});
test('older saves: a ship in the Caribbean, from before America was drawn, lies where she lay', () => {
  const box = memStore(), t = rig(3, { storage: box }); setUp(t.game, POINTS.find((p) => p.id === 'cuba')); const s = t.game.state; s.mode = 'sea'; t.game.save(); const now = { ...s.pos }, key = [...box.m.keys()].find((k) => /"geo":4/.test(box.m.get(k))), old = JSON.parse(box.m.get(key));
  old.geo = 3; old.pos.x += 74000; delete old.isthmus; box.setItem(key, JSON.stringify(old)); const g = createGame({ bus: createBus(), storage: box }); assert.ok(g.load()); assert.ok(Math.hypot(g.state.pos.x - now.x, g.state.pos.z - now.z) < 1); assert.ok(g.state.isthmus);
});
