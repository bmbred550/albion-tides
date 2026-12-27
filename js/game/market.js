/**
 * One market for every town of the world. What each of them sells and wants stands in data/market.js, the goods in data/goods.js.
 *
 * A price is made of factors: the London price of the good x its place in this town (own, wanted, or neither) x a slow drift x the time of year
 * x the news of the town x G.marketRules, and then what the captain's own selling and buying has done to it, and his bargain.
 * Drift, year and news are reckoned from the day and a number of the voyage, never stored: every town of the world has a price at any time.
 *
 * state.market = { seed, towns: { <market id>: { day, sat: { good: glut }, gone: { good: the share that is missing from the store }, until, deal, haggled, asked, heard } } }
 *
 * G.marketRules is the door for whatever changes trade later on (tariffs, war, a black market): a rule is
 *   { id, apply({ G, s, market, good, id, side: 'buy' | 'sell', role }) => null | { k: a factor for the price, ban: 'why not', note: 'said in the row' } }
 */
import { TUNE } from './data/tuning.js';
import { GOODS, MARKET_EVENTS } from './data/goods.js';
import { MARKETS, NEAR, FAR, FOREIGN, TASTES, YEAR, YEAR_WORDS, TOWN_NEWS, SMALL } from './data/market.js';
import { REGIONS } from './data/seas.js';
import { harbourById, worldOf } from '../core/geo.js';
import { monthOf } from './calendar.js';
import { clamp, num } from './util.js';

export const SAT_MAX = 0.6;
const T = TUNE.market, LONDON = 'london';
/** 0..1, always the same for the same words. */
export function chance(...words) { let h = 2166136261; for (const c of words.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const placeOf = (id) => { const p = MARKETS[id].port, h = harbourById[p]; return h ? { lon: h.lon, lat: h.lat } : { lon: 0, lat: 51.5 }; };
const worldAtMarket = Object.fromEntries(Object.keys(MARKETS).map((id) => { const p = placeOf(id); return [id, worldOf(p.lon, p.lat).id]; }));
/** The parts of the world in which a good is at home. */
const homes = Object.fromEntries(Object.entries(GOODS).map(([id, g]) => [id, new Set(g.english ? ['europe'] : (g.from || []).filter((r) => REGIONS[r]).map((r) => worldOf(...REGIONS[r].at).id))]));

/** The time of year for a good in a town: 1 is the usual price. */
export function yearFactor(id, good, day) {
  const lat = placeOf(id).lat, cat = GOODS[good].cat, tropic = Math.abs(lat) < 23.5, m = (monthOf(day) + (lat < 0 ? 6 : 0)) % 12;
  const list = (!tropic && YEAR.goods[good]) || (tropic ? YEAR.tropic : YEAR.north)[cat] || (worldAtMarket[id] === 'europe' && YEAR.europe[cat]); return list ? list[m] : 1;
}

export function repairMarket(s) {
  const m = s.market, old = m.towns && typeof m.towns === 'object' && !Array.isArray(m.towns) ? m.towns : {}, clean = (o, a, b) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([g, v]) => GOODS[g] && Number.isFinite(v)).map(([g, v]) => [g, clamp(v, a, b)]));
  const towns = {}; for (const [id, r] of Object.entries(old)) if (MARKETS[id] && r && typeof r === 'object') towns[id] = { ...r, day: num(r.day, s.day), sat: clean(r.sat, -0.5, SAT_MAX), gone: clean(r.gone, 0, 1), until: num(r.until), deal: clamp(num(r.deal, 1), 0.5, 1.5) };
  s.market = Number.isFinite(m.seed) ? { seed: m.seed, towns } : { towns };   // the seed is drawn by refreshMarket
}

export function installMarket(G) {
  G.public.push('marketList', 'marketQuote', 'marketSell', 'marketBuy', 'marketNews', 'marketInfo', 'marketHaggles', 'marketHaggle', 'marketAsk', 'sellAdvice');
  const S = () => G.state, M = () => S().market;
  G.marketRules = [];
  const lvl = () => S().player.lvl.trade, may = (g) => !GOODS[g].lvl || lvl() >= GOODS[g].lvl;

  /** A new voyage, or a long time ashore. */
  G.refreshMarket = () => { const m = M(); if (!Number.isFinite(m.seed)) m.seed = Math.floor(G.rng() * 1e9); m.towns ||= {}; for (const id of Object.keys(m.towns)) rec(id); };
  /** What is remembered of a market, brought up to today. */
  function rec(id) {
    const m = M(), D = MARKETS[id], day = S().day; m.towns ||= {}; let r = m.towns[id];
    if (!r || r.day > day + 1) r = m.towns[id] = { day, sat: {}, gone: {}, until: 0, deal: 1 };
    const d = day - r.day; if (d <= 0) return r;
    for (const g of Object.keys(r.sat)) { r.sat[g] *= Math.exp(-D.heal * d); if (Math.abs(r.sat[g]) < 0.01) delete r.sat[g]; } for (const g of Object.keys(r.gone)) { r.gone[g] -= d / D.restock; if (r.gone[g] <= 0.001) delete r.gone[g]; }
    r.day = day; if (r.until && r.until <= day) Object.assign(r, { until: 0, deal: 1, haggled: false, asked: false, heard: false });
    return r;
  }
  const bargain = (r) => { r.until ||= S().day + T.deal; };

  // ---- what moves a price -------------------------------------------------------------------------
  const dice = (...w) => chance(M().seed || 0, ...w);
  const drift = (id, good) => { const x = S().day / T.drift + dice(id, good, 'phase'), n = Math.floor(x), f = x - n, e = f * f * (3 - 2 * f), at = (i) => dice(id, good, i) * 2 - 1; return 1 + T.swing * (at(n) * (1 - e) + at(n + 1) * e); };
  /** What has happened in a town, or null. */
  G.townNews = (id) => {
    const x = S().day + dice(id, 'news') * T.news.every, n = Math.floor(x / T.news.every), day = x - n * T.news.every; if (dice(id, n, 'any') > T.news.often || day > T.news.least + dice(id, n, 'long') * T.news.more) return null;
    const month = monthOf(S().day - day), D = MARKETS[id], list = (D.own ? MARKET_EVENTS : SMALL.includes(id) ? TOWN_NEWS.filter((e) => e.any) : TOWN_NEWS).filter((e) => !e.months || e.months.includes(month)); return list[Math.floor(dice(id, n, 'which') * list.length)] || null;
  };
  const guestOf = (id) => { const D = MARKETS[id], list = D.guests.filter(may); return list.length ? list[Math.floor(dice(id, 'guest', Math.floor(S().day / D.restock)) * list.length)] : null; };
  const share = (id, good) => MARKETS[id].sells[good] ?? (guestOf(id) === good ? T.guest : null);
  /** 'own': sold here, 'want': asked for, 'else' */
  const roleOf = (id, good) => (share(id, good) != null ? 'own' : MARKETS[id].wants.includes(good) ? 'want' : 'else');
  function usual(id, good, role) {
    const D = MARKETS[id], g = GOODS[good]; if (role === 'own') return g.base * D.cheap; if (role === 'want') return g.base * D.dear * (g.english ? 1 : FOREIGN);
    return g.base * (D.mark ?? (homes[good].has(worldAtMarket[id]) ? NEAR : FAR) * (TASTES[D.flag]?.[g.cat] ?? 1));
  }
  const mood = (id, good) => { const n = G.townNews(id); return drift(id, good) * clamp(yearFactor(id, good, S().day) * (n?.goods?.[good] ?? n?.cats?.[GOODS[good].cat] ?? 1), T.least, T.most); };
  /** Everything about one good in one market. price: before gluts; k: beside the usual price. */
  function look(id, good, side) {
    const role = roleOf(id, good); let k = mood(id, good), ban = null; const notes = [];
    for (const r of G.marketRules) { const x = r.apply({ G, s: S(), market: MARKETS[id], good: GOODS[good], id: good, side, role }); if (!x) continue; if (x.ban) ban = x.ban; if (x.k != null) k *= x.k; if (x.note) notes.push(x.note); }
    return { role, k, ban, notes, price: usual(id, good, role) * k };
  }
  /** What one more costs, or brings, while there is no glut. */
  function unit(id, good, side) {
    const D = MARKETS[id], r = rec(id), L = look(id, good, side), ask = (p) => p * (1 - G.fx('buy')) * r.deal; if (side === 'buy') return ask(L.price);
    const give = L.price * (1 + G.fx('sell')) * (1 + (1 - r.deal) / 2); return L.role === 'own' ? Math.min(give * D.back, ask(look(id, good, 'buy').price) * 0.88) : give;   // nothing can be bought and sold again at a profit on the same day
  }
  const step = (id, good) => 0.5 / (GOODS[good].depth * MARKETS[id].size * (1 + G.fx('depth')));
  /** How many are for sale today. 0 for goods that this market does not sell. */
  const fullStore = (id, good) => Math.max(2, GOODS[good].depth * share(id, good) * (1 + 0.08 * (lvl() - 1)) * (1 + G.fx('stock')) * (0.85 + 0.3 * dice(id, good, 'store', Math.floor(S().day / MARKETS[id].restock))));
  G.marketStock = (id, good) => (share(id, good) == null || !may(good) ? 0 : Math.max(0, Math.round(fullStore(id, good) * (1 - (rec(id).gone[good] || 0)))));

  // ---- trade ------------------------------------------------------------------------------------------
  /** Gold for selling, or the cost of buying, n units at once, with the price moving as you go. */
  G.marketQuote = (good, n, side, id = 'london') => {
    let sat = rec(id).sat[good] || 0, total = 0; const p = unit(id, good, side), d = step(id, good) * (side === 'buy' ? MARKETS[id].rise : 1);
    for (let i = 0; i < n; i++) { total += p * (1 - sat); sat = side === 'sell' ? Math.min(SAT_MAX, sat + d) : Math.max(-0.5, sat - d); }
    return { total: side === 'sell' ? Math.floor(total) : Math.ceil(total), sat };
  };
  const costOf = (good) => S().ship.cargo.find((c) => c.id === good)?.cost || 0;
  /** Every good of the world, as this market sees it. buy: null if it is not sold here. index: per cent of the usual price. */
  G.marketList = (id = 'london') => Object.keys(GOODS).map((good) => {
    const g = GOODS[good], L = look(id, good, 'sell'), own = L.role === 'own', sat = rec(id).sat[good] || 0, B = own ? look(id, good, 'buy') : null, index = Math.round(L.k * (1 - sat) * 100);
    return { id: good, name: g.name, cat: g.cat, icon: g.icon, english: !!g.english, have: G.have(good), cost: costOf(good), role: L.role, wanted: L.role === 'want', ban: L.ban, banBuy: B?.ban || null, notes: [...new Set([...L.notes, ...(B?.notes || [])])],
      sell: Math.max(1, G.marketQuote(good, 1, 'sell', id).total), buy: own && may(good) ? G.marketQuote(good, 1, 'buy', id).total : null, stock: own ? G.marketStock(id, good) : 0, index, trend: L.k > 1.12 ? 1 : L.k < 0.88 ? -1 : 0, glut: sat > 0.15, wants: g.wants };
  });
  G.marketSell = (good, n, id = 'london') => {
    n = Math.min(G.have(good), Math.floor(n)); if (!(n > 0)) return { ok: false }; const L = look(id, good, 'sell'); if (L.ban) return { ok: false, msg: L.ban };
    const q = G.marketQuote(good, n, 'sell', id), profit = q.total - costOf(good) * n, home = id === 'london'; G.takeCargo(good, n); rec(id).sat[good] = q.sat; G.addGold(q.total);
    if (L.role !== 'own') { if (home) S().flags.seaSales += q.total; G.addXp('trade', Math.max(q.total / 50, profit / (home ? 6 : 10))); }
    S().flags.profit = (S().flags.profit || 0) + profit; if (home) G.storyEvent('sold', { id: good, n, gold: q.total });
    return { ok: true, gold: q.total, profit: Math.round(profit) };
  };
  G.marketBuy = (good, n, id = 'london') => {
    const stock = G.marketStock(id, good); n = Math.min(Math.floor(n), G.cargoFree(), stock); if (!stock) return { ok: false, msg: 'There is none left.' }; if (!(n > 0)) return { ok: false, msg: 'There is no room in the hold.' };
    const ban = look(id, good, 'buy').ban; if (ban) return { ok: false, msg: ban }; const q = G.marketQuote(good, n, 'buy', id), r = rec(id); if (q.total > S().player.gold) return { ok: false, msg: 'You cannot afford that.' };
    G.addGold(-q.total); G.sfx('coin'); r.sat[good] = q.sat; r.gone[good] = Math.min(1, (r.gone[good] || 0) + n / fullStore(id, good)); G.addCargo(good, n, q.total / n);
    if (id !== 'london') { S().flags.bought = true; G.questEvent('bought', { id: good, n }); G.storyEvent('bought', { id: good, n }); }
    return { ok: true, n, gold: q.total };
  };
  /** How many to sell in one go: stops when the price has sagged below cost or below half. Nothing that is sold here, and nothing that is promised. */
  G.sellAdvice = (good, id = 'london') => {
    const c = S().ship.cargo.find((x) => x.id === good); if (!c) return 0; const L = look(id, good, 'sell'); if (L.ban || L.role === 'own') return 0;
    const max = Math.max(0, c.qty - G.reserved(good)), one = G.marketQuote(good, 1, 'sell', id).total; let n = 0, last = 0;
    if (id !== 'london' && one < c.cost) return 0;   // abroad nobody clears the hold at a loss
    while (n < max) { const t = G.marketQuote(good, n + 1, 'sell', id).total; if (t - last < Math.max(c.cost * 0.85, one * 0.4)) break; last = t; n++; } return n;
  };

  // ---- the person behind the table ------------------------------------------------------------------------
  /** Walking in: hearing a language is practice. */
  G.openMarket = (id) => { const r = rec(id); bargain(r); if (!r.heard) { r.heard = true; if (MARKETS[id].speech) G.practise(MARKETS[id].speech); } G.panel({ type: 'market', id }); };
  /** The trader, in the form in which G.haggle knows the masters of ships. */
  const trader = (id) => { const r = rec(id); return { id, shore: true, kind: 'merchant', flag: MARKETS[id].flag, speech: MARKETS[id].speech || null, stubborn: T.stubborn, deal: r.deal, haggled: !!r.haggled }; };
  G.marketHaggles = (id) => G.haggleOptions(trader(id));
  G.marketHaggle = (id, way) => { const r = rec(id), who = trader(id), out = G.haggle(who, way); if (out.ok) { bargain(r); r.haggled = true; r.deal = who.deal; } return out; };
  /** What hangs over the door today: the news of the town, or null. */
  G.marketNews = (id = 'london') => G.townNews(id)?.text || (id === 'london' ? 'No great news. Prices are behaving, which makes the traders uneasy.' : null);
  G.marketInfo = (id) => { const D = MARKETS[id], r = rec(id), l = D.speech && G.language(D.speech); return { id, port: D.port, name: D.name, keeper: D.keeper, greet: D.greet, news: G.marketNews(id), haggled: !!r.haggled, deal: r.deal, speech: l || null, asked: !!r.asked, canAsk: !r.asked && (!l || l.total >= TUNE.speech.chat) }; };
  /** Trade talk: from the same part of the world, since nobody here has been anywhere else. */
  function gossip(id) {
    const D = MARKETS[id], near = Object.keys(MARKETS).filter((x) => x !== id && MARKETS[x].port === x && worldAtMarket[x] === worldAtMarket[id]), name = (x) => (x === LONDON ? 'London' : harbourById[x].town || harbourById[x].name), out = [];
    const cats = [...new Set([...Object.keys(D.sells), ...D.wants, ...S().ship.cargo.map((c) => c.id)].map((g) => GOODS[g].cat))].filter((c) => YEAR_WORDS[c]).map((c) => { const g = Object.keys(GOODS).find((x) => GOODS[x].cat === c && !YEAR.goods[x]); return [c, yearFactor(id, g, S().day) - 1]; }).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    if (cats && Math.abs(cats[1]) >= 0.1) out.push(YEAR_WORDS[cats[0]][cats[1] > 0 ? 0 : 1]);
    const told = near.map((x) => [x, G.townNews(x)]).filter(([, n]) => n); if (told.length) { const [x, n] = told[Math.floor(G.rng() * told.length)]; out.push(`Word from ${name(x)}: "${n.text}"`); }
    const asks = near.flatMap((x) => MARKETS[x].wants.filter((g) => may(g) && (share(id, g) != null || G.have(g))).map((g) => [x, g])); if (asks.length) { const [x, g] = asks[Math.floor(G.rng() * asks.length)]; out.push(`"${GOODS[g].name}? In ${name(x)} they would thank you for that."`); }
    return out;
  }
  /** Asking for news: trade, and abroad whatever else is talked of. Once for each bargain. */
  G.marketAsk = (id) => {
    const i = G.marketInfo(id), r = rec(id); if (!i.canAsk) return { ok: false }; bargain(r); r.asked = true; if (i.speech) G.practise(i.speech.id, TUNE.speech.win);
    const list = gossip(id); if (id !== 'london' || !list.length) list.push(G.rumour()); return { ok: true, text: list };
  };
}
