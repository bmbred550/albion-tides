/** The Baltic: its towns' own business, the gifts, and the observatory under the grass. What every sea has is tested in seas.test.mjs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { CHARTS, chartAt, chartOf, toWorld, harbourById } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { entryById } from '../js/game/discoveries.js';
import { TALES } from '../js/game/data/tales.js';
import { SITES } from '../js/game/data/sites.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { REGIONS } from '../js/game/data/seas.js';
import { BALTIC } from '../js/game/data/seas/baltic.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
const start = (id, seed = 4) => { const t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; t.game.G.rng = () => 0.02; return t; };
/** Presses a button on the panel in front, by its words, and lets the dice stand. */
const press = (t, words) => { const p = t.panels.shift(); const c = p.choices.find((x) => x.label.includes(words)); assert.ok(c && !c.disabled, `${words} on "${p.title}": ${p.choices.map((x) => x.label).join(' | ')}`); c.run(); t.stand(); return t.panels[0]; };
const onwards = (t) => { while (t.panels[0]?.outcome || t.panels[0]?.type === 'roll') { const p = t.panels.shift(); p.choices.at(-1).run(); } };

test('baltic: the King gives a pass, a letter and a mizzen for true stories, and the toll is off', () => {
  const t = start('copenhagen'), { game } = t, { G, state: s } = game; s.discoveries = { ...s.discoveries }; for (const id of ['kronborg', 'kalmar', 'olaf', 'hammershus', 'raukar', 'blakulla', 'vineta', 'ales', 'dunwich', 'kullen', 'uraniborg']) { s.discoveries[id] = 1; s.ident[id] = 2; } s.wild.porpoise = 1; s.ident.porpoise = 2;
  let turns = 0; while (!G.hasTool('mizzen')) {
    assert.ok(++turns < 60, 'he is never satisfied'); s.day += 1; t.panels.length = 0; game.openBuilding('castle'); press(t, 'Ask for the King'); const p = t.panels[0], a = s.towns.copenhagen.king.turn % 5; let best = -1;
    if (p.choices[0].label.startsWith('Another')) { p.choices[0].run(); continue; }
    const good = p.choices.findIndex((c) => { const e = Object.values(entryById).find((x) => G.nameOf(x.id) === c.label); return e && [/Whale|Sea beast|Beast/, /Fortress|Sea castle/, /Legend|Curiosity|wonder|island/, /Ruin|Ship of stones|Abbey|Wreck/, /Lighthouse|Cliffs|Headland|Sea mark|Observatory|Hazard/][a].test(e.def.kind); }); p.choices[good < 0 ? 0 : good].run();
    t.panels.splice(0, 1); onwards(t);
  }
  assert.ok(G.hasTool('kingspass') && G.hasTool('kingletter')); const gold = s.player.gold; t.panels.length = 0; game.arrivePort(); assert.equal(s.player.gold, gold); assert.equal(t.panels[0].choices.length, 1); assert.match(t.panels[0].text, /wax/);
});

test('baltic: the toll can be paid, and it is never more than the captain has', () => {
  const t = start('copenhagen'), { game } = t, s = game.state; s.player.gold = 5; game.arrivePort(); press(t, 'Pay the toll'); assert.ok(s.player.gold >= 0); t.drain();
});

test('baltic: the place in the dance is asked for once, and wakes the captain once', () => {
  const t = start('luebeck'), { game } = t, { G, state: s } = game; game.openBuilding('church'); press(t, 'chapel'); press(t, 'Put out your hand'); onwards(t); assert.ok(G.hasTool('dance')); assert.match(t.panels[0].choices[0].label, /Nod/);
  const g = G.reprieve(); assert.ok(g.text.length > 80); g.spend(); assert.equal(G.reprieve(), null); assert.ok(!G.hasTool('dance'));
});

test('baltic: the silver of Visby lies where the clue says, and the ground rests afterwards', () => {
  const t = start('visby'), { game } = t, s = game.state; game.openBuilding('own'); press(t, 'Walk over the field'); press(t, 'Walk the field slowly'); onwards(t); const f = s.towns.visby.field; assert.equal(f.clue, 1); assert.match(t.panels[0].text, /You have seen this much/);
  const label = ['old thorn', 'tall grey stone', 'ring of low stones', 'always wet'][f.spot], gold = s.player.gold; press(t, label); press(t, 'bailiff'); assert.equal(s.player.gold, gold + 110); t.drain(); game.openBuilding('own'); assert.ok(t.panels[0].choices[0].disabled);
});

test('baltic: Bureus gives letters, a staff and a stone for what one has seen', () => {
  const t = start('stockholm'), { game } = t, { G, state: s } = game; for (let i = 0; i < 5; i++) { t.panels.length = 0; game.openBuilding('own'); press(t, 'Tell him of'); onwards(t); } assert.ok(G.hasTool('runestaff')); assert.equal(s.towns.stockholm.told.length, 5); assert.ok(game.objective());
});

test('baltic: the ships of every region can be met, and speak', () => {
  const t = start('baltic'), { game } = t; let i = 0; game.G.rng = () => (i = (i * 16807 + 11) % 2147483647) / 2147483647;
  const at = (id) => { for (let lat = 54; lat < 61; lat += 0.05) for (let lon = 9.8; lon < 29; lon += 0.05) if (BALTIC.regionAt(lon, lat) === id) { const w = toWorld(lon, lat); if (shoreDist(w.x, w.z) > 20) return { lon, lat }; } return null; };
  for (const [id, r] of Object.entries(REGIONS)) { if (r.chart !== 'baltic') continue; const h = at(id); assert.ok(h, `no water in ${id}`); for (let k = 0; k < 40; k++) { const n = game.G.spawnNpc(game.G.rng, toWorld(h.lon, h.lat)); assert.ok(!n || n.name, id); } }
});

test('baltic: the star that was not there, from the letter to the place in the sky', () => {
  const t = start('newstar'), { game } = t, { G, state: s } = game; G.rng = () => 0.02; const seen = []; t.bus.on('site', (d) => seen.push(d));
  const r = game.takeSeek('newstar'); assert.ok(r.ok, JSON.stringify(r)); const id = r.quest.id, T = TALES.newstar, D = SITES.stjerneborg; t.drain(); assert.ok(!game.answerRiddle(id, 'kullen').ok); assert.ok(game.answerRiddle(id, 'frauenburg').ok);
  s.mode = 'sea'; Object.assign(s.pos, toWorld(19.68, 54.37)); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(s.pos).find((x) => x.id === `tale:${id}`); assert.ok(o?.ready); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('middle')); assert.ok(r.quest.pages.includes('chair'));
  assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.panels.length = 0; game.openLanding('hven'); const way = t.panels.shift().choices.find((c) => c.label === T.steps[3].hook); assert.ok(way); way.run();
  const v = () => game.siteView(), go = (...ns) => { for (const n of ns) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } };
  assert.equal(v().at, 'steps'); go('porch'); assert.ok(!game.siteMove('warm').ok); assert.ok(game.siteTouch('lintel').page && game.siteTouch('heavens').page); for (const k of ['saturn', 'jupiter', 'mars', 'venus', 'mercury']) game.siteTouch(k); assert.ok(!v().open.warm); for (const k of ['mercury', 'venus', 'mars', 'jupiter', 'saturn']) game.siteTouch(k); assert.ok(v().open.warm);
  go('warm', 'rings'); assert.equal(game.siteTouch('fit').text, D.things.fit.no); assert.match(game.siteTouch('lid').text, /nothing in the bracket/); go('warm', 'quadrant'); assert.ok(game.siteTouch('starlog').page); go('warm', 'sextant'); assert.ok(game.siteTouch('jepp').page); assert.equal(v().stage.id, 'star'); go('warm', 'rings'); assert.ok(game.siteTouch('fit').solved);
  assert.match(game.siteTouch('lid').text, /first ring gives a click/); game.siteDial('pole', D.answer.pole - v().dial.pole); assert.match(game.siteTouch('lid').text, /do not have the star/); game.siteDial('height', D.answer.height - v().dial.height); assert.equal(v().dial.pole * D.things.pole.by, 56); assert.equal(v().dial.height * D.things.height.by, 62);
  assert.ok(game.siteTouch('lid').finished); assert.ok(game.siteOver()); assert.ok(s.secrets.stjerneborg.found != null); t.drain(); s.mode = 'city'; s.pos = { ...toWorld(harbourById.london.lon, harbourById.london.lat), heading: 0 }; const rep = game.taleReport('library'); assert.ok(rep); rep.run(); t.panels.shift().choices[0].run(); t.drain(); assert.ok(s.quests.done.includes('seek:newstar'));
});

test('baltic: the numbers of the star are the real ones', () => {
  const page = TALES.newstar && readFileSync(new URL('../js/site/drawings-baltic.js', import.meta.url), 'utf8'); for (const n of ['84', '28']) assert.ok(page.includes(n), `the chalk says ${n}`); const pole = (84 + 28) / 2; assert.equal(pole, 56); assert.equal(90 - (84 - pole), 62); assert.ok(Math.abs(BALTIC.landings.find((l) => l.id === 'hven').lat - pole) < 0.2, 'the Pole stands as high as the island lies north');
});

test('baltic: one can come from London and go home again', () => {
  const a = harbourById.london, b = harbourById.stockholm, A = toWorld(a.lon, a.lat), B = toWorld(b.lon, b.lat); assert.equal(chartOf(b.lon, b.lat).id, 'baltic'); assert.equal(chartAt(B.x, B.z).id, 'baltic'); assert.equal(chartAt(A.x, A.z).id, 'home');
});

test('baltic: Reval: three beasts for a case, a parrot in season, and one right word at the lake', () => {
  const t = start('reval'), { game } = t, { G, state: s } = game, w = () => s.towns.reval; for (let i = 0; i < 3; i++) { t.panels.length = 0; game.openBuilding('own'); press(t, 'Tell him of'); onwards(t); } assert.ok(G.hasTool('physiccase')); assert.equal(new Set(w().beasts).size, 3);
  t.panels.length = 0; game.openBuilding('inn'); press(t, 'Shoot at the parrot'); press(t, 'Take your bolt'); onwards(t); assert.ok(G.hasTool('silverparrot'));
  t.panels.length = 0; const fame = s.player.fame; game.openBuilding('inn'); press(t, 'Walk out to the lake'); press(t, 'a great deal still to do'); assert.ok(s.player.fame > fame); onwards(t); t.panels.length = 0; game.openBuilding('inn'); press(t, 'Walk out to the lake'); assert.match(t.panels[0].text, /knows what you are going to say/);
  const u = start('reval'), z = u.game.state; z.player.gold = 5; u.game.openBuilding('inn'); press(u, 'Walk out to the lake'); press(u, 'quite ready'); assert.equal(z.player.gold, 0); u.panels.length = 0; z.day += 200; u.game.openBuilding('inn'); assert.ok(u.panels[0].choices[0].disabled, 'no parrot in December');
});

test('baltic: the three works of Bernt Notke belong together', () => {
  const t = start('reval'), { game } = t, s = game.state, ask = () => { t.panels.length = 0; game.openBuilding('church'); press(t, 'Look at the altar'); press(t, 'Who carved'); return t.panels[0].text; }; delete s.towns.luebeck; delete s.towns.stockholm; assert.match(ask(), /only the door/);
  s.towns.luebeck = { ashore: 1, seen: 1 }; assert.match(ask(), /seen this hand before/); s.towns.stockholm = { ashore: 1, dragon: 1 }; assert.match(ask(), /First somebody/); assert.equal(s.towns.reval.altar, 1);
});
