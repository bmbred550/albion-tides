/** Patrons: every way through a venture, the honours and the House, and the books of the company. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { PATRONS, patronById, KIN, SEATS, CHARGES, RANKS } from '../js/game/data/patrons.js';
import { SORTS } from '../js/game/data/catalog.js';
import { JOURNAL } from '../js/game/data/west.js';
import { SKILLS } from '../js/game/data/skills.js';
import { SHIPS } from '../js/game/data/ships.js';
import { ICONS } from '../js/ui/icons.js';
import { ENTRIES, entryById, sideOf } from '../js/game/discoveries.js';
import { repairState } from '../js/game/game.js';
import { harbourById, toWorld } from '../js/core/geo.js';
import { TUNE } from '../js/game/data/tuning.js';

const N = TUNE.patrons;
/** In the town of a patron, with a story far enough and a name. */
function at(id, o = {}) {
  const t = rig(o.seed || 3), s = t.game.state, G = t.game.G; s.story.step = 6; s.player.fame = o.fame ?? 400; s.player.gold = 2000; go(t, patronById[id].town); G.rng = () => o.rng ?? 0.02; return { ...t, G, s, p: patronById[id] };
}
function go(t, town) { const h = harbourById[town], w = toWorld(h.lon, h.lat), s = t.game.state; s.mode = 'city'; s.pos.x = w.x; s.pos.z = w.z; t.panels.length = 0; }
const pickOne = (t, re) => { t.stand(); const p = t.panels.shift(); assert.ok(p?.choices, `no panel for ${re}`); const c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${re} not in: ${p.choices.map((x) => x.label).join(' | ')}`); c.run(); return p; };
const texts = (p) => JSON.stringify([p.title, p.text, p.pages, p.rewards, p.choices?.map((c) => [c.label, c.hint])]);
const clean = (t) => { while (t.panels.length) { const p = t.panels.shift(); assert.ok(!/undefined|NaN|\bnull\b.*"text"/.test(texts(p)), texts(p)); if (p.type === 'discovery') p.done(); } };
function take(t, p, means) { t.game.talkTo(p.id); pickOne(t, /like to have found/); const list = t.panels[0].choices; assert.ok(list.length > 1, `${p.id} has nothing`); list[0].run(); t.panels.shift(); pickOne(t, means === 'ship' ? /^A ship/ : /crowns$/); clean(t); return t.game.state.patrons.venture; }
const find = (t, id) => { const s = t.game.state; s.discoveries[id] = s.day; t.game.G.onFound(id); s.ident[id] = 2; clean(t); };
const meet = (t, p) => { t.game.state.patrons.met[p.id] = 1; };

test('the people: words, skills, sorts, seas and pictures all exist', () => {
  assert.equal(new Set(PATRONS.map((p) => p.id)).size, PATRONS.length);
  for (const side of ['noble', 'merchant']) assert.ok(PATRONS.filter((p) => p.side === side).length >= 4);
  for (const p of PATRONS) {
    assert.ok(harbourById[p.town], p.town); for (const k of ['name', 'short', 'role', 'cold', 'lose', 'meet', 'none', 'ask', 'late', 'drop', 'taken', 'ship']) assert.ok(p[k]?.length > 2, `${p.id}.${k}`);
    assert.ok(p.out.money && p.out.ship && p.thanks.length > 1 && p.again.length > 1 && p.lines.length > 2); for (const x of p.likes.sorts) assert.ok(SORTS[x], x); for (const x of p.likes.sides) assert.ok(x === 'home' || JOURNAL[x], x);
    if (p.side === 'noble') assert.ok(p.fame && p.win && p.friend && ICONS[p.honour.icon]); else { assert.equal(p.pitch.filter((o) => o.best).length, 1); for (const o of p.pitch) assert.ok(SKILLS[o.skill], o.skill); }
  }
  for (const id of Object.keys(CHARGES)) assert.ok(ICONS[id], id); for (const k of KIN) assert.ok(ICONS[k.icon], k.icon); for (const f of Object.values(N.fleet).flat()) assert.ok(SHIPS[f], f); assert.equal(RANKS.length, 4);
});

test('nobody pays before the story has begun, and strangers are asked who they are', () => {
  const t = at('cumberland', { fame: 0 }); t.s.story.step = 1; t.game.talkTo('cumberland'); assert.equal(t.panels.shift().choices.length, 1); assert.equal(t.G.patronDoor('palace'), null);
  t.s.story.step = 6; assert.ok(t.G.patronDoor('palace')); t.G.rng = () => 0.99; t.game.talkTo('cumberland'); pickOne(t, /about the sea/); t.stand(); clean(t); assert.equal(t.s.patrons.met.cumberland, undefined); assert.ok(t.s.patrons.rest.cumberland > t.s.day);
  t.game.talkTo('cumberland'); assert.equal(t.panels.shift().choices.length, 1, 'not again today'); t.s.day += 11; t.s.player.fame = 60; t.game.talkTo('cumberland'); assert.ok(t.s.patrons.met.cumberland != null, 'a name opens the door');
});

for (const p of PATRONS) test(`${p.name}: money, the find, and the thanks`, () => {
  const t = at(p.id); meet(t, p); const gold = t.s.player.gold, v = take(t, p, 'money'); assert.equal(v.patron, p.id); assert.equal(t.s.player.gold, gold + v.gave); assert.ok(v.gave >= 260); assert.ok(entryById[v.id].stars >= 3); assert.ok(t.s.areas[v.id], 'the water is ringed');
  t.game.talkTo(p.id); assert.ok(t.panels[0].choices.some((c) => c.label === 'Give it up')); clean(t); find(t, v.id); const fame = t.s.player.fame, had = t.s.player.gold; t.game.talkTo(p.id); clean(t);
  assert.equal(t.s.patrons.venture, null); assert.ok(t.s.patrons.trust[p.id] >= 2); assert.equal(t.s.patrons.done[p.id], 1); if (p.side === 'noble') assert.ok(t.s.player.fame >= fame + 50); else assert.ok(t.s.player.gold > had);
});

test('a lent ship: she sails, she is not sold, and the own ship comes back as she was', () => {
  const t = at('cumberland'); meet(t, t.p); const own = structuredClone(t.s.ship); own.upgrades.hull = t.s.ship.upgrades.hull = 2; t.s.ship.cargo = [{ id: 'wool', qty: 10, cost: 5 }]; t.s.bank.insured = 1; const v = take(t, t.p, 'ship');
  assert.equal(t.s.ship.classId, 'pinnace'); assert.equal(t.s.ship.name, 'Red Dragon'); assert.ok(t.G.cargoUsed() <= t.G.shipStats().cargo); assert.ok(t.G.supplyDays().food > 5); assert.ok(t.s.ship.crew >= SHIPS.pinnace.crewMin);
  t.s.player.gold = 90000; t.s.player.lvl.trade = 15; assert.equal(t.G.buyShip('hoy').ok, false); assert.equal(t.G.buyUpgrade('hull').ok, false); assert.equal(t.G.upgradeCost('hull'), null); assert.equal(t.G.onLoan().id, 'cumberland');
  t.s.ship.cargo = [{ id: 'wool', qty: 55, cost: 5 }]; find(t, v.id); t.game.talkTo('cumberland'); assert.ok(t.panels[0].choices.some((c) => /^Keep her/.test(c.label) && !c.disabled)); pickOne(t, /^Give back/); clean(t);
  assert.equal(t.s.ship.classId, own.classId); assert.equal(t.s.ship.name, own.name); assert.equal(t.s.ship.upgrades.hull, 2); assert.equal(t.s.bank.insured, 1); assert.ok(t.G.cargoUsed() <= t.G.shipStats().cargo, 'and nothing hangs over the side'); assert.equal(t.G.onLoan(), null);
});

test('or she is bought', () => {
  const t = at('cumberland'); meet(t, t.p); t.s.player.lvl.adventure = 9; const v = take(t, t.p, 'ship'); find(t, v.id); t.s.player.gold = 5000; t.game.talkTo('cumberland'); pickOne(t, /^Keep her/); assert.equal(t.s.ship.classId, 'pinnace'); assert.ok(t.s.player.gold < 5000); assert.equal(t.G.onLoan(), null); assert.ok(t.G.upgradeCost('hull') > 0);
});

test('giving up costs trust and money, and a ship that stays away is fetched home', () => {
  const t = at('diane'); meet(t, t.p); t.s.patrons.trust.diane = 3; t.s.flags.patronFriend = { diane: 1 }; const v = take(t, t.p, 'money'), gold = t.s.player.gold; t.game.talkTo('diane'); pickOne(t, /Give it up/); clean(t); assert.equal(t.s.patrons.trust.diane, 1); assert.equal(t.s.player.gold, gold - Math.round(v.gave * N.back));
  const u = at('cumberland'); meet(u, u.p); const name = u.s.ship.name; take(u, u.p, 'ship'); u.s.day = u.s.patrons.venture.due + N.grace + 5; Object.assign(u.s.life, { day: u.s.day }); go(u, 'venice'); u.s.flags.outDay = u.s.flags.departDay = u.s.flags.freshDay = u.s.day; u.G.arrivePort(); assert.equal(u.s.patrons.venture, null); assert.equal(u.s.ship.name, name); assert.ok(u.panels.some((p) => p.type === 'letter')); clean(u);
});

test('late thanks are half, and a page that is not understood has to be understood first', () => {
  const t = at('ferdinando'); meet(t, t.p); const v = take(t, t.p, 'money'); find(t, v.id); t.s.ident[v.id] = 0; t.game.talkTo('ferdinando'); clean(t); if (t.G.tierOf(v.id) < 1) assert.ok(t.s.patrons.venture); t.s.ident[v.id] = 2; t.s.day = v.due + 3; t.game.talkTo('ferdinando'); clean(t); assert.equal(t.s.patrons.trust.ferdinando, 1);
});

test('an honour, a House, a household, a seat and a barony', () => {
  const t = at('cumberland'), P = t.s.patrons; for (const p of PATRONS) if (p.side === 'noble') meet(t, p); assert.equal(t.G.foundHouse('azure', 'ship').ok, false, 'not without an honour');
  P.trust.cumberland = 7; find(t, 'dunwich'); let v = take(t, t.p, 'money'); find(t, v.id); t.game.talkTo('cumberland'); pickOne(t, /Go on/); const p = t.panels.shift(); assert.equal(p.title, t.p.honour.name); assert.ok(t.G.isHonoured('cumberland')); clean(t);
  assert.equal(t.G.styling(), 'Knight of the Realm'); assert.ok(t.G.foundHouse('azure', 'ship').ok); assert.equal(P.house.name, 'House of Captain'); const base = t.G.fx('sell'); assert.ok(t.G.joinHouse('isott').ok); assert.ok(t.G.fx('sell') > base);
  assert.equal(t.G.takeSeat('cliff').ok, false); P.trust.diane = 9; P.honours.diane = 5; t.s.player.gold = 9000; for (const e of ENTRIES) if (e.kind === 'sight' && e.stars === 4 && sideOf(e) == null) { t.s.discoveries[e.id] = 3; t.s.ident[e.id] = 2; }
  assert.ok(t.G.takeSeat(SEATS[0].id).ok); assert.ok(P.house.barony, 'two honours, a seat and trust'); assert.match(t.G.styling(), /^Holder of the Barony of /); assert.ok(t.G.joinHouse('wat').ok); assert.ok(t.G.standing().house.kin.length === 2); assert.match(t.G.lifeRecord('test').words, /House of Captain/);
});

test('a company: a talk, a name, a till, agents, income, dividends and partners', () => {
  const t = at('pauw', { fame: 0 }), P = t.s.patrons; assert.equal(t.G.company(), null); t.game.talkTo('pauw'); pickOne(t, /line by line/); pickOne(t, /Shake hands/); pickOne(t, /Company$/); clean(t);
  const c = t.G.company(); assert.ok(c.till >= N.seed && c.stake < 1 && c.stake > 0.6); assert.ok(P.met.pauw != null); const plan = t.G.postPlan(); assert.equal(plan.town, 'amsterdam'); assert.ok(t.G.openPost().ok); assert.equal(P.company.posts.amsterdam, 1);
  const till = P.company.till; t.G.rng = () => 0.5; t.s.day += 95; const now = t.G.company(); assert.equal(now.till, till + 3 * plan.gain); assert.equal(t.G.company().till, now.till, 'only once'); const gold = t.s.player.gold, r = t.G.shareOut(); assert.ok(r.ok && r.mine < r.all && r.all === 3 * plan.gain, 'only what was earned'); assert.equal(t.s.player.gold, gold + r.mine); assert.equal(t.G.shareOut().ok, false); P.company.ripe = P.company.till = 300; t.G.shareOut(); assert.equal(P.trust.pauw, 1, 'the partner remembers it');
  t.s.player.gold = 90000; for (let i = 0; i < 40; i++) t.G.putIn(200); while (t.G.openPost().ok); assert.equal(P.company.posts.amsterdam, 3); go(t, 'venice'); t.G.rng = () => 0.02; t.game.talkTo('ragazzoni'); pickOne(t, /people you have met/); pickOne(t, /Shake hands/); clean(t); assert.equal(t.G.company().investors, 2); assert.ok(t.G.openPost().ok);
  for (let i = 0; i < 4; i++) { t.s.day += 31; t.G.company(); } assert.ok(t.G.company().rank >= 2, 'chartered'); assert.ok(t.G.fx('buy') > 0); assert.ok(t.G.buyBack('pauw').ok); assert.equal(t.G.company().investors, 1); clean(t);
});

test('stories of old finds win a little trust, once each', () => {
  const t = at('diane'); meet(t, t.p); for (const e of ENTRIES.filter((x) => x.kind === 'sight' && x.stars === 3 && sideOf(x) == null).slice(0, 2)) { t.s.discoveries[e.id] = 2; t.s.ident[e.id] = 2; }
  t.game.talkTo('diane'); pickOne(t, /^Tell the story/); clean(t); assert.equal(t.s.patrons.trust.diane, 1); t.game.talkTo('diane'); assert.ok(!t.panels[0].choices.some((c) => /^Tell the story/.test(c.label))); clean(t); t.s.day += 31; t.game.talkTo('diane'); pickOne(t, /^Tell the story/); assert.equal(t.s.patrons.told.diane.ids.length, 2);
});

test('offers never name what is still hidden, and old or broken saves load', () => {
  for (const p of PATRONS) { const t = at(p.id); meet(t, p); t.s.west.open = 1; t.s.secrets.maelstrom = { clues: 2, open: null }; for (const e of ENTRIES) if (e.kind === 'relic' && e.def.from?.length) t.s.secrets[e.id] = { clues: 2, open: 1 }; t.game.talkTo(p.id); pickOne(t, /like to have found/);
    const seen = texts(t.panels[0]); for (const o of t.s.patrons.offers[p.id].list) if (o.kind === 'relic') assert.ok(!seen.includes(entryById[o.id].name), entryById[o.id].name); clean(t); }
  const t = at('pauw'), raw = JSON.parse(JSON.stringify(t.s)); delete raw.patrons; assert.deepEqual(repairState(raw).patrons.trust, {}); const bad = JSON.parse(JSON.stringify(t.s)); bad.patrons = { trust: { nobody: 3, pauw: 2 }, venture: { patron: 'x' }, house: { name: 'x' }, company: { name: 'A', posts: { nowhere: 1, venice: 9 }, stakes: { pauw: 0.2 } } }; const P = repairState(bad).patrons; assert.deepEqual(P.trust, { pauw: 2 }); assert.equal(P.venture, null); assert.equal(P.house, null); assert.deepEqual(P.company.posts, { venice: 3 });
});
