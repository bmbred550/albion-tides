/** Every sea of js/game/data/seas: its finds, landings, creatures, sets and letters. A new sea is tested here without a line of its own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { PACKS } from '../js/game/data/packs.js';
import { CHARTS, chartAt, chartOf, harbourById, toWorld } from '../js/core/geo.js';
import { passageById } from '../js/game/passages.js';
import { WILDLIFE } from '../js/game/data/wildlife.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { createHelm } from '../js/world/helm.js';
import { entryById, ENTRIES } from '../js/game/discoveries.js';
import { GOODS } from '../js/game/data/goods.js';
import { CATEGORIES } from '../js/game/data/catalog.js';
import { STARS } from '../js/game/data/stars.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { ICONS } from '../js/ui/icons.js';
import { SITES } from '../js/game/data/sites.js';
import * as packs from '../js/game/data/tales.js';
import { RUNES, FAMILIES, TWIGS } from '../js/game/data/seas/north-tale.js';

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

test('the house of the shortest day: from the letter to the last choice, solved as a player would', () => {
  const { TALES, PAGES } = packs, T = TALES.shortday, D = SITES.maeshowe, t = rig(4, { storage: memStore() }), { game } = t, s = game.state, G = game.G; setUp(game, POINTS.find((p) => p.id === 'shortday')); t.drain(); const id = game.state.quests.tracked;
  assert.equal(game.seekView(id).now.kind, 'riddle'); assert.ok(!game.answerRiddle(id, 'mousa').ok); assert.ok(game.answerRiddle(id, 'brodgar').ok); assert.equal(game.seekView(id).now.kind, 'search'); assert.ok(game.objective().target);
  G.openTaleSearch(id); t.panels.shift().choices[0].run(); t.drain(); assert.ok(game.seekView(id).pages.some((p) => p.id === 'stick')); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); assert.ok(game.objective().target, 'the chart shows the landing place');
  G.openLanding(T.steps[3].place); const way = t.panels.shift().choices.find((c) => c.label === T.steps[3].hook); assert.ok(way); way.run(); const v = () => game.siteView(), go = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); }, to = (k, n) => game.siteDial(k, n - v().dial[k]);
  assert.ok(!v().things.includes('turn') && !v().things.includes('mirror'), 'no mirror yet'); for (const k of ['trees', 'northwest', 'high', 'hakon']) assert.ok(game.siteTouch(k).page, k);
  go('back'); assert.match(game.siteTouch('lid').text, /Nothing/);
  // The answer of the chest, worked out from the trees and the stick as a player does.
  TWIGS.forEach(([family, place], i) => to(`ring${i + 1}`, RUNES.indexOf(FAMILIES[family - 1][place - 1]))); assert.deepEqual(['ring1', 'ring2', 'ring3'].map((k) => RUNES[v().dial[k]]), ['s', 'o', 'l']); assert.ok(game.siteTouch('lid').solved); assert.ok(!v().things.includes('lid'));
  go('middle'); const deny = game.siteMove('mouth'); assert.ok(deny.ok); assert.ok(!game.siteMove('crawl').ok, 'no reason to crawl yet'); go('middle');
  // The door looks south-west (225 degrees), and the mirror counts from the back wall (45 degrees) by the right.
  const nw = ((315 - 45) / 45 + 8) % 8; assert.match(game.siteTouch('follow').text, /Good stone/); to('turn', nw); assert.match(game.siteTouch('follow').text, /only the feet/); to('tilt', 3); assert.ok(game.siteTouch('follow').solved);
  assert.equal(game.siteTouch('faint').page, 'faint'); go('mouth'); go('crawl'); go('door'); assert.match(game.siteTouch('slab').text, /not the shortest day/); go('crawl'); go('mouth'); go('middle'); assert.ok(game.siteTouch('mirror').solved); go('mouth'); go('crawl'); go('door');
  const end = game.siteTouch('slab'); assert.ok(end.finished); assert.equal(v().at, 'middle'); assert.ok(v().finished); assert.ok(game.siteOver()); t.drain(); assert.ok(game.isFound('maeshowe')); assert.equal(game.seekView(id).now.kind, 'report');
  s.mode = 'city'; const rep = game.taleReport('library'); assert.ok(rep); rep.run(); t.panels.shift().choices[1].run(); t.drain(); assert.ok(!game.state.quests.active.some((q) => q.id === id)); for (const p of Object.keys(D.things)) assert.ok(D.things[p].page == null || PAGES[D.things[p].page], p);
});

test('places to solve: every way leads somewhere, every page exists, and no thing has the name of a node', () => {
  for (const [id, D] of Object.entries(SITES)) {
    for (const [n, q] of Object.entries(D.nodes)) for (const to of q.to) assert.ok(D.nodes[to], `${id}: ${n} -> ${to}`);
    for (const [k, q] of Object.entries(D.things)) { assert.ok(!D.nodes[k], `${id}: ${k} is a node and a thing`); assert.ok(q.near.every((n) => D.nodes[n]), k); assert.ok(q.page == null || packs.PAGES[q.page], `${id}: ${k} has no page`); }
    for (const x of D.stages) assert.equal(x.hints.length, 3, `${id}: ${x.id}`);
  }
});

test('the long way round Finisterre: its days are counted, and there is bread to be had on it', () => {
  const t = rig(4), { game } = t, s = game.state, G = game.G, h = harbourById.algiers, trip = G.tripTo(h.lon, h.lat); assert.ok(trip.far && trip.days > 2 * passageById.finisterre.days + 6, `${trip.days} days`); assert.ok(G.tripStores(trip) > passageById.finisterre.days + 6); const near = G.tripTo(1.4, 51.1); assert.ok(!near.far && G.tripStores(near) <= 26);
  s.mode = 'sea'; s.player.gold = 900; s.ship.food = s.ship.water = Math.ceil(G.dailyUse() * 11); const at = toWorld(...passageById.finisterre.ends.home.at); t.panels.length = 0; const d0 = s.day; assert.ok(G.takePassage('finisterre', { ...at, heading: 3 }));
  t.panels.shift().choices[0].run(); const last = t.panels.shift(), shop = last.choices.find((c) => c.icon === 'barrel'); assert.ok(shop, 'no village'); shop.run();
  assert.equal(chartAt(s.pos.x).id, 'med'); assert.equal(Math.round(s.day - d0), passageById.finisterre.days); assert.ok(s.player.gold < 900); const left = game.supplyDays(); assert.ok(Math.min(left.food, left.water) >= 12, `${left.food} and ${left.water} days`);
});
test('the prize for living things is given for each sea', () => {
  const t = rig(6), { game } = t, s = game.state, north = WILDLIFE.filter((w) => w.haunts.some((h) => chartOf(h.lon, h.lat).id === 'north')); for (const [i, w] of north.entries()) { const gold = s.player.gold; game.G.spotWild(w.id); assert.equal(s.player.gold > gold, i === north.length - 1, w.id); }
});
