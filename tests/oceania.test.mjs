/** Oceania and the ways over the Pacific: one map, eleven crossings with five little games, and the city on the reef, solved as a player would. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { harbourById, toWorld, worldAt, worldOf, chartOf } from '../js/core/geo.js';
import { ICONS } from '../js/ui/icons.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { SPEECH } from '../js/game/data/speech.js';
import { ROUTES } from '../js/game/data/west.js';
import { DOORS } from '../js/game/data/pacific.js';
import { CROSSINGS } from '../js/game/data/crossings.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { GAMES, badTime } from '../js/game/pacific.js';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { dayOf } from '../js/game/calendar.js';
import { seaRoad } from '../js/game/roads.js';
import { OCEANIA } from '../js/game/data/seas/oceania.js';

const TOWNS = ['humatak', 'kealakekua', 'matavai', 'mua', 'uawa', 'hanuabada'], WAYS = CROSSINGS.filter((c) => c.side === 'pacific'), at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat);

test('Oceania is one map: its six harbours lie on it, over the line of 180 degrees as well', () => {
  for (const id of TOWNS) { const h = harbourById[id]; assert.equal(worldOf(h.lon, h.lat).id, 'oceania', id); assert.equal(chartOf(h.lon, h.lat).id, 'oceania', id); const d = seaRoad(at('mua'), at(id)); assert.ok(id === 'mua' || (d > 1000 && d < 40000), `${id}: ${d}`); }
  assert.equal(worldOf(120.9, 14.4).id, 'india'); assert.ok(OCEANIA.sheet.lands.length > 30, 'the islands have names');
});

/** At the gate of a crossing, in a good or a bad month, with sixty days of stores. */
const ready = (c, seed, bad) => {
  const t = rig(seed, { storage: memStore() }), R = ROUTES[DOORS[c.id].route]; setUp(t.game, POINTS.find((p) => p.id === 'humatak')); const G = t.game.G, s = G.state; s.mode = 'sea'; const m = Array.from({ length: 12 }, (_, i) => i).find((i) => badTime(R, dayOf(1591, i, 15)) === bad);
  s.day = dayOf(1591, m, 15) + 0.4; s.life.day = s.day; Object.assign(s.flags, { freshDay: s.day, departDay: s.day, outDay: s.day }); Object.assign(s.pos, toWorld(c.gate.lon, c.gate.lat)); s.ship.food = s.ship.water = G.dailyUse() * 60; s.ship.morale = 80; t.panels.length = 0; return { t, G, s, R };
};
const words = (p) => JSON.stringify([p.title, p.text, p.choices?.map((q) => [q.label, q.hint, q.note])]);

test('the Pacific: every one of the eleven ways can be sailed, in a good season and in a bad one, and lands on the other map', () => {
  assert.equal(WAYS.length, 11); assert.equal(new Set(WAYS.map((c) => ROUTES[DOORS[c.id].route].game)).size, 5, 'five different games'); const pairs = new Set(WAYS.map((c) => `${c.from}>${c.to}`)); for (const p of ['india>indies', 'indies>india', 'india>oceania', 'oceania>india', 'oceania>indies', 'indies>oceania']) assert.ok(pairs.has(p), p);
  for (const c of WAYS) for (const bad of [false, true]) {
    let there = 0; const played = new Set();
    for (let k = 0; k < 5 && !there; k++) {
      const { t, G, s, R } = ready(c, k * 13 + 5, bad); assert.equal(worldAt(s.pos.x).id, c.from, c.id); assert.ok(SPEECH[R.lang], R.lang); s.captain.speech[R.lang] = 30; const d0 = s.day; G.openOcean(); let n = 0;
      while (t.panels.length) { assert.ok(++n < 300, `${c.id} never ends`); const p = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(words(p)), words(p)); if (!p.choices) { p.done?.(); continue; } for (const q of p.choices) if (q.icon) assert.ok(ICONS[q.icon], q.icon); if (p.board) played.add(s.west.voyage.play.id); const on = p.choices.filter((q) => !q.disabled); (p.board ? on[Math.floor(G.rng() * on.length)] : on.find((q) => !/Turn|Not today/.test(q.label)) || on[0]).run?.(); }
      if (worldAt(s.pos.x).id === c.to) { there++; assert.ok(s.day - d0 > 6, c.id); assert.ok(s.pacific.crossings >= 1); assert.ok(s.pacific.ways.includes(DOORS[c.id].route)); assert.equal(s.west.voyage, null); }
    }
    assert.ok(there, `${c.id}, ${bad ? 'bad' : 'good'} season: nobody arrives`); assert.ok(played.has(ROUTES[DOORS[c.id].route].game), `${c.id}: nothing to play`);
  }
});

test('the Pacific: a game that is broken off goes on after loading, and a spoiled one starts afresh', () => {
  for (const id of ['anian', 'philippine', 'northpacific', 'galleon', 'arafura']) {
    const c = WAYS.find((x) => x.id === id), storage = memStore(), { t, G, s } = ready(c, 5, false); G.openOcean(); let n = 0; while (t.panels.length && !t.panels[0].board && n++ < 80) { const p = t.panels.shift(); if (!p.choices) { p.done?.(); continue; } (p.choices.find((q) => !q.disabled && !/Turn|Not today/.test(q.label)) || p.choices[0]).run?.(); }
    assert.ok(t.panels[0]?.board, `${id}: no board`); const was = JSON.parse(JSON.stringify(s.west.voyage.play)); t.game.save(); for (const [k, x] of t.storage.m) storage.m.set(k, x);
    const load = (change) => { const st = memStore(); for (const [k, x] of storage.m) st.m.set(k, change && /voyage/.test(x) ? change(x) : x); const g = createGame({ bus: createBus(), storage: st }); assert.ok(g.load(), id); return g.state; };
    assert.deepEqual(load().west.voyage.play, was, `${id}: the board has changed`); assert.ok(GAMES[was.id].sane(was)); const odd = load((x) => x.replace(/"play":\{"id":"(\w+)"/, '"play":{"broken":true,"id":"$1","bad":"x"')); assert.ok(!odd.west.voyage || odd.west.voyage.play?.bad !== 'x', id);
  }
});

test('the cup goes round: from London to the city on the reef, and Kepuha hears of it', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; Object.assign(s.pos, at('humatak')); s.towns.humatak = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; t.panels.length = 0;
  for (const id of ['tagahouse', 'yasur']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { relics: 60, globe: 60, folk: 40 });
  const r = game.takeSeek('cupletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.nanmadol, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'yasur').ok); assert.ok(game.answerRiddle(id, 'tagahouse').ok); t.drain();
  s.mode = 'sea'; G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(toWorld(T.steps[1].lon, T.steps[1].lat)).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('fourbeasts'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'nanmadol');
  const D = SITES.nanmadol, go = (...l) => { for (const n of l) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } }, touch = (k) => { const x = game.siteTouch(k); assert.ok(x, `${k} is not here`); return x; };
  assert.equal(touch('foursteps').page, 'foursteps'); go('gate', 'west'); assert.ok(!game.siteMove('inner').ok); go('sw', 'stones'); for (const k of ['turtle', 'bird', 'flower', 'eel']) assert.ok(!touch(`pull${k}`).solved); for (const k of ['turtle', 'bird', 'flower']) touch(`pull${k}`); assert.ok(touch('pullturtle').solved); assert.ok(v().open.inner);
  go('sw', 'west', 'inner'); assert.ok(!game.siteMove('crypt').ok); assert.equal(touch('ask').text, D.stages[2].unwound); go('west', 'nw', 'pool'); assert.equal(touch('cup').page, 'sakaucup'); go('nw', 'west', 'inner'); assert.equal(touch('ask').text, D.stages[2].beamWrong);
  game.siteDial('beam', D.answer.beam - v().dial.beam); assert.equal(touch('ask').text, D.stages[2].tideWrong); game.siteDial('tide', D.answer.tide - v().dial.tide); assert.ok(touch('ask').solved); go('crypt'); assert.ok(!v().finished); touch('marker'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.nanmadol.found != null); t.drain();
  s.mode = 'city'; const gold = s.player.gold; game.taleReport('latte').run(); t.panels.shift().choices[2].run(); t.drain(); assert.ok(s.quests.done.includes('seek:cupletter')); assert.ok(s.player.gold > gold);
});

test('the answers stand in the notebook', () => {
  const P = OCEANIA.pages; assert.match(P.cupverse.text, /sits highest[\s\S]*speaks for him[\s\S]*married him[\s\S]*back to where the first one went/); assert.match(P.fourbeasts.text, /TURTLE: only the highest chief[\s\S]*BIRD: it talks[\s\S]*FLOWER[\s\S]*wife/); assert.match(P.knotcord.text, /count upwards: one knot, two, three, four, five\. Round the fifth/); assert.match(P.foursteps.text, /With each quarter that the sea rises one of them goes under/); assert.match(P.laststep.text, /ONE STEP LEFT/);
});

test('the texts of the ways do not give away what makes them easier', () => {
  for (const c of WAYS) { const d = DOORS[c.id]; for (const f of [false, true]) { const { t, G } = ready(c, 3, f); G.openOcean(); assert.ok(!/season|need a pilot|understand him|speak his/i.test(t.panels[0].text), `${c.id}: ${t.panels[0].text}`); } assert.ok(d.route); }
});
