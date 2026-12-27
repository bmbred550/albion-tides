/** One market for the whole world: js/game/market.js, js/game/data/market.js. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { GOODS, CATS, MARKET_EVENTS } from '../js/game/data/goods.js';
import { MARKETS, YEAR, YEAR_WORDS, TOWN_NEWS, TASTES } from '../js/game/data/market.js';
import { TOWNS } from '../js/game/data/towns/index.js';
import { harbourById, toWorld } from '../js/core/geo.js';
import { yearFactor } from '../js/game/market.js';
import { dayOf } from '../js/game/calendar.js';

const at = (id, seed = 5) => { const t = rig(seed), s = t.game.state, h = harbourById[id]; s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 5000; if (h) Object.assign(s.pos, toWorld(h.lon, h.lat)); return t; };
const row = (t, good, id) => t.game.marketList(id).find((m) => m.id === good);

test('every town has the same market, and every good has a kind', () => {
  for (const id of ['london', 'amsterdam', 'santiago', ...TOWNS.map((t) => t.id)]) { const M = MARKETS[id]; assert.ok(M, id); assert.ok(M.keeper?.look, `${id}: nobody stands there`); assert.ok(TASTES[M.flag] || ['france', 'arab'].includes(M.flag), `${id}: ${M.flag}`); for (const g of [...Object.keys(M.sells), ...M.guests, ...M.wants]) assert.ok(GOODS[g], g); }
  for (const [id, g] of Object.entries(GOODS)) assert.ok(CATS[g.cat], id); for (const c of Object.keys(CATS)) assert.ok(Object.values(GOODS).some((g) => g.cat === c), c);
  for (const o of [YEAR.north, YEAR.tropic, YEAR.europe]) for (const [c, l] of Object.entries(o)) { assert.ok(CATS[c], c); assert.equal(l.length, 12); } for (const c of Object.keys(YEAR_WORDS)) assert.ok(CATS[c]); for (const e of TOWN_NEWS) for (const c of Object.keys(e.cats)) assert.ok(CATS[c], c); for (const e of MARKET_EVENTS) for (const g of Object.keys(e.goods)) assert.ok(GOODS[g], g);
});

test('whatever is in the hold can be sold in every town', () => {
  for (const id of Object.keys(MARKETS)) { const t = at(id), { game } = t; for (const g of ['coal', 'pepper', 'yams', 'beer']) { game.G.addCargo(g, 3, 1); const gold = game.state.player.gold, r = game.marketSell(g, 3, id); assert.ok(r.ok && r.gold > 0, `${g} in ${id}`); assert.equal(game.state.player.gold, gold + r.gold); assert.equal(game.G.have(g), 0); } }
});

test('nothing can be bought and sold again at a profit in the same town, however good the captain is', () => {
  for (const id of Object.keys(MARKETS)) { const t = at(id), { game } = t, G = game.G; game.state.player.lvl.trade = 15; const fx = G.fx; G.fx = (k) => (['buy', 'sell'].includes(k) ? 0.35 : fx(k)); game.state.market.towns[id] = { day: game.state.day, sat: {}, gone: {}, until: game.state.day + 9, deal: 0.83, haggled: true };
    for (const m of game.marketList(id).filter((x) => x.stock)) { const n = Math.min(12, m.stock), was = game.state.player.gold = 90000; if (game.marketBuy(m.id, n, id).ok) { game.marketSell(m.id, 99, id); assert.ok(game.state.player.gold < was, `${m.id} in ${id}`); } } }
});

test('food is dear before the harvest and cheap after it, six months later in the south', () => {
  const day = (m) => dayOf(1590, m, 15); assert.ok(yearFactor('london', 'rye', day(2)) > 1.2 && yearFactor('london', 'rye', day(8)) < 0.9); assert.ok(yearFactor('buenosaires', 'maize', day(8)) > 1.2 && yearFactor('buenosaires', 'maize', day(2)) < 0.9);
  assert.ok(yearFactor('london', 'coal', day(0)) > yearFactor('london', 'coal', day(6)) * 1.4); assert.ok(yearFactor('lisbon', 'pepper', day(8)) < yearFactor('lisbon', 'pepper', day(3))); assert.equal(yearFactor('malacca', 'pepper', day(8)), 1);
});

test('prices move from week to week, stay within bounds, and are the same when a save comes back', () => {
  const t = at('lisbon'), { game } = t, seen = new Set(); let news = 0; for (let i = 0; i < 120; i++) { game.state.day += 3; const m = row(t, 'cork', 'lisbon'); seen.add(m.buy); assert.ok(m.index >= 40 && m.index <= 210, String(m.index)); if (game.G.townNews('lisbon')) news++; } assert.ok(seen.size > 6); assert.ok(news > 15 && news < 80, String(news));
  game.marketBuy('cork', 5, 'lisbon'); game.save(); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.deepEqual(g.marketList('lisbon'), game.marketList('lisbon'));
});

test('selling makes a glut, and time heals it', () => {
  const t = at('venice'), { game } = t; game.G.addCargo('tin', 20, 10); const a = row(t, 'tin', 'venice').index; game.marketSell('tin', 20, 'venice'); const b = row(t, 'tin', 'venice').index; assert.ok(b < a * 0.85); const sat = game.state.market.towns.venice.sat.tin; game.state.day += 40; game.marketList('venice'); assert.ok((game.state.market.towns.venice.sat.tin || 0) < sat * 0.45);
});

test('haggling and news: once for each bargain, in every town, and in London too', () => {
  for (const id of ['london', 'amsterdam', 'santiago', 'venice', 'edinburgh', 'mua']) { const t = at(id), { game } = t, G = game.G; for (const l of Object.keys(game.state.captain.speech)) game.state.captain.speech[l] = 999; if (MARKETS[id].speech) game.state.captain.speech[MARKETS[id].speech] = 999; G.openMarket(id);
    G.rng = () => 0.01; const good = Object.keys(MARKETS[id].sells)[0], before = game.marketQuote(good, 5, 'buy', id).total, h = game.marketHaggle(id, 'firm'); assert.ok(h.ok, id); const after = game.marketQuote(good, 5, 'buy', id).total; assert.ok(h.won ? after < before : after >= before); assert.equal(game.marketHaggle(id, 'flatter').ok, false);
    const n = game.marketAsk(id); assert.ok(n.ok && n.text.length && n.text.every((x) => typeof x === 'string' && x.length > 10 && !/undefined/.test(x)), id); assert.equal(game.marketAsk(id).ok, false); game.state.day += 11; assert.ok(game.marketInfo(id).canAsk && !game.marketInfo(id).haggled, id); }
});

test('a rule can put a tariff on a town, or forbid a good', () => {
  const t = at('seville'), { game } = t, G = game.G; game.G.addCargo('pewter', 5, 1); const was = game.marketQuote('pewter', 5, 'sell', 'seville').total, there = game.marketQuote('pewter', 5, 'sell', 'lisbon').total;
  G.marketRules.push({ id: 'tariff', apply: ({ market, good, side }) => (market.id === 'seville' && good.english && side === 'sell' ? { k: 0.8 } : null) }); const now = game.marketQuote('pewter', 5, 'sell', 'seville').total; assert.ok(Math.abs(now / was - 0.8) < 0.02); assert.equal(game.marketQuote('pewter', 5, 'sell', 'lisbon').total, there);
  G.marketRules.push({ id: 'ban', apply: ({ id }) => (id === 'pewter' ? { ban: 'The King forbids it.' } : null) }); assert.equal(game.marketSell('pewter', 5, 'seville').msg, 'The King forbids it.'); assert.equal(game.G.have('pewter'), 5); assert.equal(game.sellAdvice('pewter', 'seville'), 0);
});

test('a save from before 1.33 keeps its goods and gets the new markets', () => {
  const t = at('london'); t.game.G.addCargo('coal', 4, 3); const raw = JSON.parse(JSON.stringify(t.game.state)); raw.market = { goods: { coal: { drift: 1.1, sat: 0.3 } }, day: raw.day, event: 'frost', eventUntil: raw.day + 5 }; raw.towns.venice = { ashore: 1, left: 0, stall: { goods: [], wants: [] }, played: -99, read: 0 };
  t.storage.setItem('albion-tides-save', JSON.stringify(raw)); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.equal(g.G.have('coal'), 4); assert.ok(Number.isFinite(g.state.market.seed)); assert.ok(g.marketList().every((m) => m.sell > 0)); assert.equal(g.state.towns.venice.stall, undefined);
});
