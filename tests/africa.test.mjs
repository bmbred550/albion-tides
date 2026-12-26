/** Africa: the way there is told and is the easy one, and the cave of the first mark, solved as a player would, ended by the fire at Table Bay. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { harbourById, toWorld, worldAt } from '../js/core/geo.js';
import { AFRICA } from '../js/game/data/seas/africa.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { GATE } from '../js/game/data/south.js';

const put = (s, id) => { const h = harbourById[id]; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };
/** Sails a told passage, always with the best choice on the page. True if she arrives. */
function sail(point, route, seed) {
  const t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === point)); const s = t.game.state; const gate = { south: GATE.out, southhome: GATE.home }[point]; if (gate) Object.assign(s.pos, toWorld(gate.lon, gate.lat)); t.panels.length = 0; t.game.openOcean(); const from = worldAt(s.pos.x).id; let n = 0;
  while (t.panels.length) { assert.ok(++n < 400, 'it never ends'); const p = t.panels.shift(); if (p.type === 'life') break; if (!p.choices) { p.done?.(); continue; } const list = p.choices.filter((c) => !c.disabled); assert.ok(list.length, `dead end: ${p.title}`);
    ((n === 1 && list.find((c) => c.label.startsWith(route))) || [...list].filter((c) => !/Turn back|Sail past|Stay clear/i.test(c.label)).sort((a, b) => (b.check?.p ?? 0.6) - (a.check?.p ?? 0.6))[0] || list[0]).run(); }
  return { ok: !s.life.ended && worldAt(s.pos.x).id !== from, to: worldAt(s.pos.x).id, pages: n };
}
const share = (point, route, n = 30) => { let ok = 0; for (let i = 0; i < n; i++) if (sail(point, route, i * 7 + 1).ok) ok++; return ok / n; };

test('Africa is a world of its own, and the passage is much easier than the one to the west', () => {
  assert.equal(worldAt(toWorld(-0.6, 5.0).x).id === worldAt(toWorld(-5.4, 36).x).id, false); assert.equal(sail('south', 'Along', 4).to, 'africa');
  const south = share('south', 'Along'), isles = share('south', 'By the'), west = share('west', 'South'); assert.ok(south >= 0.93, `along the shore ${south}`); assert.ok(isles >= 0.93, `by the islands ${isles}`); assert.ok(south > west + 0.15, `south ${south}, west ${west}`); assert.ok(share('southhome', 'The Turn') >= 0.93);
});
test('the red stone: from London to the mark, and the old man at Table Bay hears of it', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; G.learnLand('africa'); put(s, 'hoerikwa'); t.panels.length = 0;
  for (const id of ['yellala', 'goodhope']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { folk: 60, relics: 60 });
  const r = game.takeSeek('ochreletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.ochrecave, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'goodhope').ok); assert.ok(game.answerRiddle(id, 'yellala').ok); t.drain();
  s.mode = 'sea'; const at = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(at).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('hands'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'ochrecave');
  const D = SITES.ochrecave, go = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); }, touch = (k) => game.siteTouch(k);
  go('hearth'); assert.ok(!game.siteMove('nook').ok); for (const k of ['pullred', 'pullhoney', 'pullbone', 'pullcoal']) assert.ok(!touch(k).solved); for (const k of ['pullred', 'pullbone', 'pullcoal']) touch(k); assert.ok(touch('pullwater').solved); assert.ok(v().open.nook);
  go('nook'); assert.equal(touch('water').page, 'water'); assert.equal(touch('crayon').page, 'crayon'); go('hearth'); go('ledge'); assert.ok(!touch('ask').solved);
  game.siteDial('moon', D.answer.moon - v().dial.moon); game.siteDial('stick', D.answer.stick - v().dial.stick); assert.ok(touch('ask').solved); go('hearth'); go('back'); go('under'); assert.ok(!v().finished); touch('mark'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.firstmark.found != null); t.drain(); s.mode = 'city';
  const gold = s.player.gold; game.taleReport('elderfire').run(); t.panels.shift().choices[1].run(); t.drain(); assert.ok(s.quests.done.includes('seek:ochreletter')); assert.ok(s.player.gold >= gold);
});
test('the answers stand in the notebook: each clue names what it is about', () => {
  const P = AFRICA.pages; assert.match(P.song.text, /red one[\s\S]*run[\s\S]*tree[\s\S]*sea[\s\S]*bee may not come in/); assert.match(P.shells.text, /moon is quite round/); assert.match(P.water.text, /round moon[\s\S]*same length[\s\S]*still climbing/); assert.match(P.hands.text, /needle[\s\S]*two suns[\s\S]*walls in the water/);
});
