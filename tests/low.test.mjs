/** Version 0.9: Amsterdam, the chart shop, and the finds of the Low Countries. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { AMSTERDAM, LONDON, SANTIAGO, portNear, toWorld } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { loadWays } from '../js/world/ways.js';
import { createHelm } from '../js/world/helm.js';
import { LOW_SIGHTS, LOW_LANDINGS, LOW_REGIONS, LOW_TOLD } from '../js/game/data/holland.js';
import { HOUSE_IDS, HOUSES, TOWNSFOLK, RUNGS } from '../js/game/data/amsterdam.js';
import { regionAt } from '../js/game/data/seas.js';
import { GOODS } from '../js/game/data/goods.js';
import { TUNE } from '../js/game/data/tuning.js';
import { ENTRIES } from '../js/game/discoveries.js';
import { ICONS } from '../js/ui/icons.js';
import { KEPT } from '../js/game/data/hearts.js';

const coast = async () => { await loadCoast(JSON.parse(readFileSync(new URL('../data/coast-europe.json', import.meta.url)))); await loadWays(readFileSync(new URL('../data/ways-europe.bin', import.meta.url)), 'europe'); };
const at = (id, seed = 3) => { const t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };
const open = (p) => p.choices.filter((c) => !c.disabled), words = (p) => JSON.stringify([p.title, p.text, p.rewards, p.choices?.map((c) => [c.label, c.hint])]);
const pick = (t, re) => { const p = t.panels.shift(), c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${p.title}: no ${re} in ${p.choices.map((x) => x.label).join(' | ')}`); c.run(); return p; };

test('a position says which harbour the ship lies in', () => {
  for (const p of [LONDON, AMSTERDAM, SANTIAGO]) { const w = toWorld(p.lon, p.lat); assert.equal(portNear(w.x + 9, w.z - 9), p); }
  for (const [id, r] of Object.entries(LOW_REGIONS)) { const w = toWorld(...r.at); assert.equal(regionAt(w.x, w.z), id); }
});

test('the helmsman finds a way from London to Amsterdam and to every find and beach on the Dutch coast, and back', async () => {
  await coast(); const helm = createHelm([]), L = toWorld(LONDON.lon, LONDON.lat);
  for (const o of [AMSTERDAM, ...LOW_SIGHTS, ...LOW_LANDINGS]) { const w = toWorld(o.lon, o.lat), way = helm.to(w.x, w.z); assert.ok(way && way.left(L.x, L.z) < 9000, o.id); assert.ok(Math.hypot(way.x - w.x, way.z - w.z) < (o.radius || AMSTERDAM.dockRadius), `${o.id}: she lies ${Math.hypot(way.x - w.x, way.z - w.z).toFixed(0)} off`); assert.ok(helm.home.left(way.x, way.z) < 9000, `${o.id} home`); }
  assert.ok(shoreDist(...Object.values(toWorld(AMSTERDAM.lon, AMSTERDAM.lat))) > 15);
});

test('Amsterdam: every house and every person answers, and the town has a door for each', () => {
  const town = readFileSync(new URL('../js/city/amsterdam.js', import.meta.url), 'utf8'); for (const id of HOUSE_IDS) { assert.ok(new RegExp(`\\b${id}\\b`).test(town), `${id} has no house`); assert.ok(ICONS[HOUSES[id].icon], id); }
  for (const id of HOUSE_IDS) for (let k = 0; k < 9; k++) {
    const t = at('amsterdam', k + 1); if (k > 4) t.game.state.player.gold = 0; t.game.openBuilding(id); const p = t.panels.shift(); assert.ok(p, id); if (!p.choices) { assert.equal(p.type, 'market'); continue; } for (const c of p.choices) if (c.icon) assert.ok(ICONS[c.icon], c.icon); assert.ok(open(p).length, id);
    const list = open(p); if (k < list.length) { list[k].run(); for (let n = 0; t.panels.length && n < 60; n++) { const q = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(words(q)), words(q)); if (!q.choices) { q.done?.(); continue; } (q.choices.find((c) => c.cancel) || open(q)[0]).run(); if (n > 8) break; } } assert.ok(t.game.state.player.gold >= 0);
  }
  for (const n of TOWNSFOLK) { const t = at('amsterdam'); for (let i = 0; i < 4; i++) { t.game.talkTo(n.id); assert.ok(t.panels[0]?.choices?.length && !/undefined/.test(words(t.panels[0])), n.id); t.panels.length = 0; } }
  const t = at('amsterdam'); t.game.openBuilding('shipyard'); assert.equal(t.panels.length, 0, 'London stays in London');
});

test('the chart shop buys each page once, gives its presents in turn, and leaves the Library its share', () => {
  const t = at('amsterdam'), { game } = t, s = game.state, first = game.chartShop(); assert.ok(first.list.length >= RUNGS[0].at); const gold = s.player.gold, id = first.list[0].id; delete s.paid[id]; const owed = game.unreported().find((x) => x.id === id)?.pay; assert.ok(first.list[0].gold < owed, 'less than the Library');
  game.openBuilding('kaart'); pick(t, /copy/); assert.equal(s.player.gold, gold + first.gold); assert.equal(game.unreported().find((x) => x.id === id).pay, owed); const p = pick(t, /Go on/); assert.equal(p.title, 'Copied'); assert.equal(t.panels[0].title, RUNGS[0].title); assert.ok(t.panels[0].rewards.some((x) => /On your chart/.test(x))); pick(t, /Thank/); while (/^Thank/.test(t.panels[0].choices[0].label)) pick(t, /Thank/);
  assert.equal(game.chartShop().list.length, 0); assert.equal(s.low.rung, RUNGS.filter((r) => first.list.length >= r.at).length); assert.ok(t.panels[0].choices[0].disabled);
  // a page that is not understood is not bought
  s.captain.study = Object.fromEntries(Object.keys(s.captain.study).map((k) => [k, 0])); s.discoveries.flamborough = 1; s.ident.flamborough = 0; delete s.low.sold.flamborough; const shop = game.chartShop(); assert.ok(!shop.list.some((x) => x.id === 'flamborough')); assert.ok(shop.dim > 0);
  // the pilot-book counts on the dice and on the horizon
  s.mode = 'sea'; s.low.rung = 1; const see = game.sightRange(), before = game.odds({ skill: 'eyes', study: 'globe', dc: 12 }).mod; s.low.rung = 2; assert.ok(game.sightRange() > see); assert.equal(game.odds({ skill: 'eyes', study: 'globe', dc: 12 }).mod, before + 1);
});

test('the copper plates: every way ends, once', () => {
  for (const [re, k] of [[/Walk her/, 'shop'], [/Buy the plates/, 'buy'], [/good cloak/, 'tell']]) {
    const t = at('amsterdam'), s = t.game.state; s.low.sold = { dover: 1 }; const price = t.game.chartShop().list[0].gold; t.game.openBuilding('herberg'); pick(t, re); assert.equal(s.low.plates, k); pick(t, /Go on/); assert.match(t.panels[0].title, /Herring/); t.panels.length = 0; t.game.openBuilding('herberg'); assert.match(t.panels[0].title, /Herring/); t.panels.length = 0;
    if (k === 'tell') assert.ok(t.game.chartShop().list[0].gold < price); if (k === 'buy') { t.game.openBuilding('kaart'); pick(t, /copper plates/); assert.equal(s.low.plates, 'shop'); }
  }
  const t = at('amsterdam'), s = t.game.state; s.low.sold = { dover: 1 }; t.game.openBuilding('herberg'); pick(t, /peace/); pick(t, /Go on/); assert.match(t.panels[0].title, /Herring/); assert.equal(s.low.plates, null);
});

test('coming in, casting off, towed in and piloted in: she lies where she should', () => {
  let paid = 0, counted = 0; for (let seed = 0; seed < 24; seed++) { const t = at('arrive', seed), { game } = t, s = game.state, gold = s.player.gold; game.arrivePort(); assert.equal(s.mode, 'city'); assert.ok(game.inHolland()); assert.match(game.objective().text, /Open Compass/); pick(t, seed % 2 ? /Pay/ : /Count/); t.stand?.(); t.drain(); if (s.low.toll) { counted++; assert.equal(s.player.gold, gold); } else { paid++; assert.ok(s.player.gold < gold); }
    const r = game.departPort(); assert.ok(r.ok, r.reasons.join()); assert.equal(portNear(s.pos.x, s.pos.z).id, 'amsterdam'); } assert.ok(counted > 1 && paid > 12, `${counted} counted, ${paid} paid`);
  const u = at('holland'); u.game.G.towHome('She is lost.'); u.drain(); assert.ok(u.game.inHolland()); u.game.arrivePort(); u.drain(); assert.ok(u.game.inHolland());
  const v = at('holland'), w = toWorld(2.1, 52.6); v.game.state.pos.x = w.x; v.game.state.pos.z = w.z; v.game.G.towHome('She is lost.'); v.drain(); assert.equal(v.game.port(), 'london', 'nearer home she is towed home');
  const y = at('holland'), days = y.game.pilotQuote().days; assert.ok(days < 4, `${days} days`); assert.ok(y.game.pilotHome().ok); y.game.arrivePort(); assert.ok(y.game.inHolland());
});

test('saves from before Amsterdam are filled in, and new ones come back the same', () => {
  const t = at('amsterdam'), raw = JSON.parse(JSON.stringify(t.game.state)); t.game.openBuilding('kaart'); pick(t, /copy/); t.panels.length = 0; t.game.save(); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.deepEqual(g.state.low, t.game.state.low); assert.ok(g.inHolland());
  delete raw.low; const st = memStore(); st.setItem('albion-tides-save', JSON.stringify(raw)); const o = createGame({ bus: createBus(), storage: st }); assert.ok(o.load()); assert.deepEqual(o.state.low.sold, {}); assert.equal(o.state.low.rung, 0); assert.ok(o.chartShop().list.length > 0);
});

test('trade: Dutch goods make a fair profit in London, and London goods in Amsterdam, but not more than the finds', () => {
  const t = at('amsterdam'), { game } = t; game.openBuilding('waag'); assert.equal(t.panels[0].type, 'market'); const own = game.marketList('amsterdam').filter((m) => m.stock); assert.ok(own.length >= 3);
  for (const m of own) { const sell = game.marketQuote(m.id, m.stock, 'sell').total, cost = game.marketQuote(m.id, m.stock, 'buy', 'amsterdam').total; assert.ok(sell > cost * 0.9 && sell < cost * 2.6, `${m.id}: ${cost} to ${sell}`); }
  const cheese = () => game.marketList('amsterdam').find((m) => m.id === 'cheese').stock, full = cheese(); assert.ok(game.marketBuy('cheese', 10, 'amsterdam').ok); assert.ok(cheese() <= full - 9, 'the store is smaller now'); game.state.day += 90; assert.ok(cheese() > full * 0.6, 'and full again after a season');
  for (const id of ['cheese', 'linen', 'charts']) assert.ok(GOODS[id].from.includes('zuider'));
});

test('talk: every Dutch find is told of in Amsterdam, and London hears of the chart shop only after some pages', () => {
  assert.deepEqual(Object.keys(LOW_TOLD).sort(), LOW_SIGHTS.map((x) => x.id).sort()); const t = at('amsterdam'), s = t.game.state; for (let i = 0; i < 9; i++) assert.ok(t.game.G.rumour().length > 20); assert.equal(Object.keys(s.areas).filter((id) => LOW_SIGHTS.some((x) => x.id === id)).length, LOW_SIGHTS.filter((x) => !s.discoveries[x.id] && !KEPT[x.id]).length);
  const u = at('ready'), has = () => u.game.whereNext().cards.find((c) => c.id === 'port:amsterdam'); assert.ok(has()); u.game.takeNext(has()); assert.match(u.game.objective().text, /Texel/); u.game.state.discoveries = { dover: 1 }; for (const m of ['wild', 'secrets']) u.game.state[m] = {}; assert.ok(!has());
  assert.ok(ENTRIES.filter((e) => e.cat === 'low').length === 8);
});
