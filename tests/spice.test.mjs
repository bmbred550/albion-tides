/** Asia as one map, and the hill on Java: solved as a player would, and told to the puppet player in Banten. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { harbourById, toWorld, worldOf, chartOf } from '../js/core/geo.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { SPICE } from '../js/game/data/seas/spice.js';
import { seaRoad } from '../js/game/roads.js';

const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat);
const put = (s, id) => { Object.assign(s.pos, at(id)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };

test('Asia is one map: a ship sails from Calicut to the Spice Islands without a gate', () => {
  for (const id of ['malacca', 'ayutthaya', 'banten', 'ternate', 'manila']) { const h = harbourById[id]; assert.equal(worldOf(h.lon, h.lat).name, 'Asia'); assert.equal(chartOf(h.lon, h.lat).id, 'spice'); assert.ok(seaRoad(at('calicut'), at(id)) < 60000, id); }
  assert.equal(worldOf(harbourById.goa.lon, harbourById.goa.lat).name, 'Asia');
});

test('the five hands: from London to the hill, and Ki Lengser hears of it', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; put(s, 'banten'); t.panels.length = 0;
  for (const id of ['shwedagon', 'krakatoa']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { folk: 60, relics: 60 });
  const r = game.takeSeek('handsletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.stonelotus, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'krakatoa').ok); assert.ok(game.answerRiddle(id, 'shwedagon').ok); t.drain();
  s.mode = 'sea'; const spot = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(spot).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('stoneship'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'stonelotus');
  const D = SITES.stonelotus, go = (...l) => { for (const n of l) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } }, touch = (k) => { const x = game.siteTouch(k); assert.ok(x, `${k} is not here`); return x; };
  go('east'); assert.ok(!game.siteMove('bells').ok); touch('pulleast'); go('ne'); touch('pullteacher'); go('north'); touch('pullnorth'); go('nw', 'west'); assert.ok(!touch('pullwest').solved); // the wrong way round, with the talker
  go('sw', 'south', 'se'); assert.ok(!game.siteMove('foot').ok); go('east'); touch('pulleast'); go('se', 'south'); touch('pullsouth'); go('sw', 'west'); touch('pullwest'); go('nw', 'north'); assert.ok(touch('pullnorth').solved); assert.ok(v().open.foot);
  go('ne', 'east', 'se', 'foot'); assert.equal(touch('deeds').page, 'deeds'); assert.equal(touch('handbell').page, 'handbell'); go('se', 'east', 'bells'); assert.ok(!game.siteMove('top').ok); assert.ok(!touch('ask').solved);
  for (const k of ['ring', 'side']) game.siteDial(k, D.answer[k] - v().dial[k]); assert.ok(touch('ask').solved); go('top'); assert.ok(!v().finished); touch('marker'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.stonelotus.found != null); t.drain();
  s.mode = 'city'; const gold = s.player.gold; game.taleReport('wayang').run(); t.panels.shift().choices[2].run(); t.drain(); assert.ok(s.quests.done.includes('seek:handsletter')); assert.ok(s.player.gold > gold);
});

test('the answers stand in the notebook', () => {
  const P = SPICE.pages; assert.match(P.walkrhyme.text, /where the sun begins[\s\S]*the hand you eat with[\s\S]*calls the earth[\s\S]*gives[\s\S]*sits quite still[\s\S]*do not be afraid[\s\S]*talks may wait/); assert.match(P.eathand.text, /RIGHT/); assert.match(P.shipback.text, /Thirty-two\. Twenty-four\. Sixteen/); assert.match(P.deeds.text, /Between the one who calls the earth and the one who says do not be afraid[\s\S]*a day and a night/);
});
