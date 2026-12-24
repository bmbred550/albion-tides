/** The Caribbean: the cave where the Sun was born, solved as a player would, begun and ended with the friars in Santo Domingo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { harbourById, toWorld } from '../js/core/geo.js';
import { INDIES } from '../js/game/data/seas/indies.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';

const put = (s, id) => { const h = harbourById[id]; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };

test('the friar\'s page: from Santo Domingo to the face, and back again', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; s.west.open = 1; s.west.crossings = 1; put(s, 'domingo'); t.panels.length = 0;
  for (const id of ['suncave', 'ballcourt']) { s.discoveries[id] = 1; if (id === 'suncave') s.secrets[id] = { clues: 3, found: 1 }; s.ident[id] = 2; } Object.assign(s.captain.study, { folk: 40, relics: 40 });
  const r = game.takeSeek('sunletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.suncradle, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'ballcourt').ok); assert.ok(game.answerRiddle(id, 'suncave').ok); t.drain();
  s.mode = 'sea'; const at = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(at).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('fingers'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'suncradle');
  const D = SITES.suncradle, go = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); }, touch = (k) => game.siteTouch(k);
  assert.equal(touch('guard').page, 'guard'); go('throat'); go('hall'); assert.ok(!game.siteMove('nook').ok); for (const k of ['pullbone', 'pullfrog', 'pullgourd', 'pullfish']) assert.ok(!touch(k).solved); for (const k of ['pullbone', 'pullgourd', 'pullfish']) touch(k); assert.ok(touch('pullsea').solved); assert.ok(v().open.nook);
  go('twinroom'); assert.match(touch('set').text, /looking-glass/); assert.ok(!game.siteMove('sunroom').ok); go('hall'); go('nook'); assert.equal(touch('quarter').page, 'quarter'); assert.equal(touch('bowl').page, 'bowl'); go('hall'); go('twinroom');
  assert.match(touch('set').text, /shadow of the wet brother/); game.siteDial('rain', D.things.rain.names.indexOf('South-east') - v().dial.rain); assert.match(touch('set').text, /wrong place/); game.siteDial('cup', D.things.cup.names.indexOf('The frog') - v().dial.cup); assert.ok(touch('set').solved);
  go('sunroom'); assert.ok(!v().finished); assert.ok(touch('face').solved); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.sunborn.found != null); t.drain(); s.mode = 'city';
  const gold = s.player.gold; game.taleReport('frailes').run(); t.panels.shift().choices[1].run(); t.drain(); assert.ok(s.quests.done.includes('seek:sunletter')); assert.ok(s.player.gold >= gold);
});
test('the answers stand in the notebook: each clue names what it is about', () => {
  const P = INDIES.pages; assert.match(P.yaya.text, /bones[\s\S]*gourd[\s\S]*fishes[\s\S]*sea/); assert.match(P.children.text, /frogs[\s\S]*rain/); assert.match(P.marohu.text, /north-east/); assert.match(P.quarter.text, /right hand[\s\S]*quarter/); assert.match(P.guard.text, /fifth only sings/);
});
