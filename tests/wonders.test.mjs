/** The Seven Wonders: every place can be walked and solved, with either answer; only one of the two gives the old thing; and the assayer in London, who gets all seven. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { RELICS } from '../js/game/data/relics.js';
import { SITES } from '../js/game/data/sites.js';
import { GIFTS } from '../js/game/data/gifts.js';
import { toWorld } from '../js/core/geo.js';
import { SEVEN, SAYS } from '../js/game/data/strange.js';

const W = RELICS.filter((x) => x.site), G2 = (game, x) => { game.G.rt.wx = { weather: x.sky[0], wind: 0.6 }; }, ready = (id, seed = 4) => { const t = rig(seed), s = t.game.state; s.mode = 'sea'; s.secrets[id] = { clues: 3, open: 1 }; return t; };
/** Walks to the node from which a thing can be touched, by way of the open gates. */
function reach(game, near) {
  const v = game.siteView(), seen = { [v.at]: null }, q = [v.at]; while (q.length) { const n = q.shift(); if (near.includes(n)) { const way = []; for (let x = n; seen[x]; x = seen[x]) way.unshift(x); for (const x of way) assert.ok(game.siteMove(x).ok); return true; } for (const to of v.def.nodes[n].to) { const g = v.def.gates?.[to]; if (to in seen || (g?.from === n && !v.open[to])) continue; seen[to] = n; q.push(to); } } return false;
}
/** Reads everything that can be read, and answers each stage; deep: with the other right answer, where there is one. */
export function solve(game, deep) {
  const def = game.siteView().def; let last;
  for (const st of def.stages) {
    for (const [k, t] of Object.entries(def.things)) if (t.kind === 'read' && game.siteView().def && reach(game, t.near)) assert.ok(game.siteTouch(k).text, k);
    const lever = Object.entries(def.things).find(([, t]) => t.solve === st.id), two = deep && (lever ? lever[1].other : st.other);
    if (lever) { const want = two || lever[1].answer; for (const [k, n] of Object.entries(want)) { assert.ok(reach(game, def.things[k].near), k); game.siteDial(k, n - game.siteView().dial[k]); } assert.ok(reach(game, lever[1].near)); last = game.siteTouch(lever[0]); } else {
      const list = two ? two.any || two : def[Object.values(def.things).find((t) => t.group === st.id && t.tune)?.tune || 'tune']; for (const n of list) { const [k, t] = Object.entries(def.things).find(([, x]) => x.group === st.id && x.value === n); assert.ok(reach(game, t.near), k); last = game.siteTouch(k); } }
    assert.ok(last?.solved, `${def.name}: ${st.id}`); assert.equal(last.text, two ? st.deep : st.done);
  }
  assert.ok(last.finished); assert.ok(game.siteView().finished); return last;
}

test('there are seven wonders with five stars, each with a place, and each place has one stage with two right answers', () => {
  assert.equal(W.length, 7); assert.deepEqual(W.map((x) => x.gift).sort(), [...SEVEN].sort());
  for (const x of W) {
    const d = SITES[x.site]; assert.ok(d && GIFTS[x.gift] && SAYS[x.gift], x.id); assert.equal(d.gift, x.gift); assert.ok(d.nodes[d.out.node]);
    const both = d.stages.filter((st) => st.other || Object.values(d.things).some((t) => t.solve === st.id && t.other)); assert.equal(both.length, 1, x.id); assert.ok(both[0].deep); assert.equal(both[0], d.stages.at(-1));
    for (const st of d.stages) { assert.equal(st.hints.length, 3); assert.ok(!st.hints.some((h) => /two (right )?answers|another answer|something else to find/i.test(h))); }
    for (const [n, v] of Object.entries(d.nodes)) for (const to of v.to) assert.ok(d.nodes[to].to.includes(n), `${x.site}: ${to} leads back to ${n}`);
    for (const t of Object.values(d.things)) for (const n of t.near) assert.ok(d.nodes[n]);
    for (const k of Object.keys(d.things)) assert.ok(!d.nodes[k], `${x.site}: ${k} is a node and a thing, so a tap cannot tell them apart`);
  }
});

test('either answer opens the page, and only the second one gives the old thing', () => {
  for (const x of W) for (const deep of [false, true]) {
    const t = ready(x.id), { game } = t, s = game.state; game.enterWonder(x.id); solve(game, deep); assert.equal(game.G.hasTool(x.gift), deep, `${x.id} ${deep}`);
    assert.ok(game.siteOver()); t.drain(); assert.ok(s.secrets[x.id].found != null); assert.equal(game.siteView(), null);
    s.mode = 'sea'; G2(game, x); assert.equal(game.secretsNow(toWorld(x.lon, x.lat)).some((o) => o.id === x.id), !deep, `${x.id}: there is a way back in only for whoever has not got everything`);
  }
});

test('whoever missed the thing can go in again, gets it then, and is paid only once', () => {
  for (const x of W) {
    const t = ready(x.id), { game } = t, s = game.state; game.enterWonder(x.id); solve(game, false); game.siteOver(); t.drain(); const day = s.secrets[x.id].found, fame = s.player.fame;
    game.openSecret(x.id); const p = t.panels.shift(); p.choices[0].run(); assert.ok(game.siteView() && !game.siteView().finished, x.id); solve(game, true); assert.ok(game.G.hasTool(x.gift)); assert.ok(game.siteOver()); t.drain(); assert.equal(s.secrets[x.id].found, day); assert.equal(s.player.fame, fame);
  }
});

test('a half-solved place is still as it was after leaving and loading', () => {
  const t = ready('pyramids'), { game } = t; game.enterWonder('pyramids'); reach(game, ['slab']); game.siteDial('hundreds', 2 - 4); game.siteDial('tens', 4); assert.ok(game.siteTouch('lift').solved); game.leaveSite(); const was = JSON.parse(JSON.stringify(game.state.secrets.pyramids.place));
  game.state.secrets = JSON.parse(JSON.stringify(game.state.secrets)); game.enterWonder('pyramids'); const v = game.siteView(); assert.equal(v.at, 'slab'); assert.ok(v.done.height && v.open.box); assert.deepEqual(was.pages, v.pages);
});

test('wrong answers cost nothing, say so, and never finish a place', () => {
  const t = ready('olympia'), { game } = t; game.enterWonder('olympia'); reach(game, ['screen']); const r = game.siteTouch('part'); assert.ok(r.soft || !r.solved); assert.ok(r.text); game.siteDial('years', 3); game.siteDial('moon', 3); assert.ok(game.siteTouch('part').solved); reach(game, ['model']);
  game.siteDial('right', 2); game.siteDial('left', 3); game.siteDial('head', 3); assert.match(game.siteTouch('oil').text, /left hand/); assert.ok(!game.G.hasTool('skyglass'));
});

test('the assayer appears with the first thing, never says what is missing, and opens the road with the seventh', () => {
  const t = rig(5), { game } = t, s = game.state, G = game.G; assert.equal(game.assayer(), null);
  for (const [i, id] of SEVEN.entries()) {
    G.giveGift(id); t.panels.length = 0; const a = game.assayer(); assert.equal(a.fresh, 1); a.run(); const p = t.panels.shift(); assert.equal(p.type, 'letter'); assert.ok(p.pages.at(-1).includes(GIFTS[id].name)); assert.ok(!/seven|missing|six more/i.test(p.pages.join(' '))); if (i < 6) { p.choices[0].run(); assert.equal(s.flags.strange, undefined); assert.equal(game.assayer().fresh, 0); t.panels.length = 0; game.assayer().run(); assert.equal(t.panels.shift().type, 'talk'); continue; }
    p.choices[0].run(); const o = t.panels.shift(); assert.ok(o.pages.length >= 6); o.choices[0].run(); const c = t.panels.find((q) => q.type === 'event'); t.panels.length = 0; assert.equal(c.choices.length, 3); c.choices[1].run(); assert.ok(s.flags.strange != null); assert.equal(s.flags.strangeHow, 1); assert.match(t.panels.shift().text, /bearing/);
    const fame = s.player.fame; t.panels.length = 0; game.assayer().run(); assert.equal(t.panels.shift().type, 'talk'); assert.equal(s.player.fame, fame);
  }
});
