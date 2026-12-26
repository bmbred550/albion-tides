/**
 * Patrons: a noble or a merchant pays for a hard discovery, with money or with a ship. Nobles give trust, an honour and at last a House;
 * merchants put money into a company of the captain's own. Who they are: data/patrons.js. Numbers: TUNE.patrons. No DOM.
 * state.patrons = { trust: { id: n }, met: { id: day }, rest: { id: day that they receive again }, offers: { id: { day, list: [offer] } },
 *   venture: null | offer & { patron, means: 'money' | 'ship', gave, day, due, home: the captain's own ship while a lent one is sailed },
 *   done: { id: n }, told: { id: { day, ids } }, honours: { id: day }, house: null | { name, field, charge, day, kin: [], seat, barony },
 *   company: null | { name, day, till, ripe: the part of it that has been earned, stakes: { patron: part }, posts: { town: 1-3 }, seen: day the books were last made up, shared: day, news: [{ day, text }] } }
 * offer = { kind: 'sight' | 'letter' | 'relic' | 'cross', id: a find (cross: a record of JOURNAL), stars, far }
 */
import { PATRONS, patronById, KIN, SEATS, RANKS, NEWS, FIELDS_OF_ARMS, CHARGES } from './data/patrons.js';
import { SHIPS } from './data/ships.js';
import { GOODS } from './data/goods.js';
import { JOURNAL } from './data/west.js';
import { TUNE } from './data/tuning.js';
import { ENTRIES, entryById, sideOf } from './discoveries.js';
import { harbourById, chartOf, LONDON } from '../core/geo.js';
import { FOOD_PER_HAND } from './game.js';
import { clamp, num, pick, plural } from './util.js';

const CROSS = { west: 'Cross the North Atlantic', south: 'Sail south, past the Canary Sea', monsoon: 'Cross the Indian Ocean', pacific: 'Cross the Pacific', antarctic: 'Pass south of Cape Horn' };
const low = (t) => t.replace(/^(The|A|An) /, (m) => m.toLowerCase()), sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), townName = (id) => harbourById[id]?.short || harbourById[id]?.name || id;

export const freshPatrons = () => ({ trust: {}, met: {}, rest: {}, offers: {}, venture: null, done: {}, told: {}, honours: {}, house: null, company: null });
const okOffer = (o) => !!o && (o.kind === 'cross' ? !!CROSS[o.id] : !!entryById[o.id]);
export function repairPatrons(s) {
  const P = s.patrons;
  for (const k of ['trust', 'met', 'rest', 'done', 'honours']) for (const id of Object.keys(P[k])) if (!patronById[id] || !Number.isFinite(P[k][id])) delete P[k][id];
  for (const id of Object.keys(P.offers)) if (!patronById[id] || !Array.isArray(P.offers[id]?.list)) delete P.offers[id]; else P.offers[id].list = P.offers[id].list.filter(okOffer);
  for (const id of Object.keys(P.told)) if (!patronById[id] || !Array.isArray(P.told[id]?.ids)) delete P.told[id];
  const v = P.venture; if (v && (!patronById[v.patron] || !okOffer(v) || !Number.isFinite(v.due) || (v.means === 'ship' && !SHIPS[v.home?.classId]))) P.venture = null;
  const h = P.house; if (h) { if (!h.name || !FIELDS_OF_ARMS[h.field] || !CHARGES[h.charge]) P.house = null; else { h.kin = (Array.isArray(h.kin) ? h.kin : []).filter((k) => KIN.some((x) => x.id === k)); if (!SEATS.some((x) => x.id === h.seat)) h.seat = null; } }
  const c = P.company; if (c) { if (!c.name) P.company = null; else { c.till = Math.max(0, Math.round(num(c.till))); c.seen = num(c.seen, s.day); c.ripe = Math.max(0, num(c.ripe)); c.best = clamp(Math.round(num(c.best)), 0, 3); c.shared = num(c.shared, s.day); c.stakes = obj(c.stakes); c.posts = obj(c.posts); c.news = Array.isArray(c.news) ? c.news : []; for (const k of Object.keys(c.stakes)) if (!patronById[k] || !(c.stakes[k] > 0)) delete c.stakes[k]; for (const k of Object.keys(c.posts)) if (!harbourById[k]) delete c.posts[k]; else c.posts[k] = clamp(Math.round(num(c.posts[k], 1)), 1, 3); } }
}

export function installPatrons(G) {
  G.public.push('patronDoor', 'standing', 'company', 'isHonoured', 'foundHouse', 'joinHouse', 'takeSeat', 'openPost', 'postPlan', 'shareOut', 'putIn', 'buyBack', 'onLoan');
  G.townName = townName; const S = () => G.state, P = () => S().patrons, N = TUNE.patrons, trust = (id) => P().trust[id] || 0, poor = (n) => S().player.gold < n;
  const addTrust = (id, n) => { P().trust[id] = clamp(trust(id) + n, 0, 20); };
  const allTrust = () => PATRONS.reduce((n, p) => n + (p.side === 'noble' ? trust(p.id) : 0), 0);
  const surname = () => S().player.name.trim().split(/\s+/).at(-1);
  G.isHonoured = (id) => P().honours[id] != null;
  /** A patron who speaks for the captain elsewhere: a noble after the honour, a merchant after as much trust. */
  G.speaksFor = (id) => (patronById[id]?.side === 'merchant' ? trust(id) >= N.honour : G.isHonoured(id));

  // ---- what they would like to have found ----------------------------------------------------------
  const farOf = (e) => sideOf(e) != null, open = (side) => side == null || G.beenOn(side);
  const real = (o) => (o.kind === 'cross' ? !S()[o.id].crossings : !G.isFound(o.id) && (o.kind !== 'letter' || S().quests.active.some((q) => q.type === 'seek' && G.seekFind(q) === o.id)));
  function pool() {
    const s = S(), out = [], put = (kind, e) => out.push({ kind, id: e.id, stars: e.stars, far: farOf(e) }), held = new Set(s.quests.active.filter((q) => q.type === 'seek').map((q) => G.seekFind(q)));
    for (const e of ENTRIES) { if (e.stars < 3 || G.isFound(e.id)) continue; if (held.has(e.id)) put('letter', e); else if (e.kind === 'sight' && e.stars < 5 && open(sideOf(e))) put('sight', e); else if (e.kind === 'relic' && s.secrets[e.id]?.open != null) put('relic', e); }
    for (const id of Object.keys(CROSS)) if (s[id].open != null && !s[id].crossings) out.push({ kind: 'cross', id, stars: 4, far: true });
    return out;
  }
  const likes = (p, o) => { if (o.kind === 'cross') return p.likes.sides.some((x) => JOURNAL[x] === o.id); const e = entryById[o.id]; return p.likes.sorts.includes(e.sorted) || p.likes.sides.includes(sideOf(e) || 'home'); };
  /** On the waters that their town lies on. */
  const near = (p, o) => { if (o.kind === 'cross') return false; const c = chartOf(harbourById[p.town].lon, harbourById[p.town].lat), side = sideOf(entryById[o.id]); return c.far ? JOURNAL[side] === JOURNAL[c.id] : side == null; };
  function offers(p) {
    const old = P().offers[p.id], keep = old && S().day - old.day < N.stale ? old.list.filter(real) : []; if (keep.length) return keep;
    const kinds = {}, list = pool().map((o) => ({ o, n: (likes(p, o) ? 1 : 0) + (near(p, o) ? 0.7 : 0) + (o.kind === 'sight' ? 0 : 0.6) + G.rng() })).sort((a, b) => b.n - a.n).map((x) => x.o)
      .filter((o) => { if (o.kind === 'sight') return true; if (kinds[o.kind]) return false; return (kinds[o.kind] = true); }).slice(0, N.offers);
    P().offers[p.id] = { day: S().day, list }; return list;
  }
  /** Never more than the captain has heard: a letter by its title, linked pages by the pages. */
  const titleOf = (o) => (o.kind === 'cross' ? CROSS[o.id] : o.kind === 'letter' ? S().quests.active.find((q) => q.type === 'seek' && G.seekFind(q) === o.id)?.title || 'A sealed letter' : o.kind === 'relic' && !G.isFound(o.id) ? `What lies behind ${low(G.nameOf(entryById[o.id].def.from[0]))}` : entryById[o.id].name);
  const hintOf = (o) => (o.kind === 'sight' ? entryById[o.id].def.hint : o.kind === 'letter' ? 'The letter in your pocket' : o.kind === 'relic' ? 'The pages that belong together' : 'Nobody here has done it');
  const value = (p, o) => Math.round((o.kind === 'cross' ? N.money.cross : N.money[o.stars] * (o.far ? N.far : 1)) * (p.side === 'merchant' ? N.merchant : 1) * (1 + N.trust * Math.min(10, trust(p.id))) / 10) * 10;
  /** The best ship that they would trust this captain with, if it is better than the captain's own. */
  const lends = (p) => { const n = N.at.filter((x) => trust(p.id) >= x).length - 1, id = N.fleet[p.side][n]; return SHIPS[id].price > SHIPS[S().ship.classId].price && S().ship.cargo.reduce((k, c) => k + c.qty, 0) <= SHIPS[id].cargo ? id : null; };

  // ---- the ship of somebody else -----------------------------------------------------------------------
  G.onLoan = () => (P().venture?.means === 'ship' ? patronById[P().venture.patron] : null);
  function board(p, classId) {
    const s = S(), sh = s.ship, c = SHIPS[classId], home = { classId: sh.classId, name: sh.name, hull: sh.hull, sails: sh.sails, upgrades: { ...sh.upgrades }, insured: s.bank.insured };
    Object.assign(sh, { classId, name: p.ship, upgrades: { sails: 0, hull: 0, guns: 0, hold: 0 }, sails: 1, fatigue: 0, crew: clamp(Math.ceil(c.crewMin * 1.25), sh.crew, c.crewMax) }); if (sh.crew > c.crewMax) sh.crew = c.crewMax; s.bank.insured = 0; sh.hull = G.shipStats().maxHull;
    for (const k of ['food', 'water']) { const free = G.shipStats().cargo - G.cargoUsed(), want = Math.ceil(sh.crew * FOOD_PER_HAND * N.days) - sh[k]; sh[k] += clamp(want, 0, Math.max(0, k === 'food' ? Math.floor(free / 2) : free)); }
    G.emit('shipchange', sh); return home;
  }
  /** Back into her own planks. What does not fit is sold on the quay. Returns lines for the rewards. */
  function ashore(home) {
    const s = S(), sh = s.ship, c = SHIPS[home.classId], out = []; Object.assign(sh, { classId: home.classId, name: home.name, upgrades: { ...home.upgrades }, sails: num(home.sails, 1) }); s.bank.insured = home.insured || 0;
    const st = G.shipStats(); sh.hull = clamp(home.hull, 1, st.maxHull); sh.crew = Math.min(sh.crew, c.crewMax); let over = sh.cargo.reduce((n, x) => n + x.qty, 0) - st.cargo, gold = 0;
    for (const x of [...sh.cargo]) { if (over <= 0) break; const n = G.takeCargo(x.id, over); over -= n; gold += n * Math.round(GOODS[x.id].base * 0.6); } if (gold) { G.addGold(gold); out.push(`Goods that did not fit: ${gold} crowns`); }
    for (const k of ['water', 'food']) { const too = G.cargoUsed() - st.cargo; if (too > 0) sh[k] = Math.max(0, sh[k] - too); }
    G.emit('shipchange', sh); out.push(`You are back aboard the ${sh.name}`); return out;
  }
  const buyShip = G.buyShip, upgradeCost = G.upgradeCost, buyUpgrade = G.buyUpgrade, hers = () => ({ ok: false, msg: `She belongs to ${G.onLoan().short}.` });
  G.buyShip = (id) => (G.onLoan() ? hers() : buyShip(id)); G.upgradeCost = (k) => (G.onLoan() ? null : upgradeCost(k)); G.buyUpgrade = (k) => (G.onLoan() ? hers() : buyUpgrade(k));

  // ---- talking to them ------------------------------------------------------------------------------------
  const say = (p, text, choices, rewards) => G.panel({ type: 'talk', person: p, text, rewards, choices });
  const bye = (label = 'Good day') => ({ label, cancel: true, quiet: true, run() {} }), on = (p) => ({ label: 'Go on', cancel: true, run: () => talk(p) });
  const count = (p) => { const k = `patron-${p.id}`, f = (S().flags.said ||= {}); return (f[k] = (f[k] || 0) + 1) - 1; };
  const here = (p) => S().mode === 'city' && G.port() === p.town, ready = () => S().story.step >= N.step;
  /** For the door of a house: a choice, as G.taleOffer gives it. */
  G.patronDoor = (house) => { const p = house && PATRONS.find((x) => x.house === house && here(x)); return p && ready() ? { id: p.id, name: p.name, role: p.role, title: `Ask for ${p.short}`, hint: P().met[p.id] != null ? '' : p.role, known: P().met[p.id] != null, run: () => talk(p) } : null; };
  const talkElse = G.talkTo; G.talkTo = (id) => { const p = patronById[id]; if (!p || !here(p)) return talkElse(id); return talk(p); };

  function talk(p) {
    if (!ready() || S().life.dying) return say(p, p.lines[count(p) % p.lines.length].t, [bye()]);
    return P().met[p.id] == null ? first(p) : P().venture?.patron === p.id ? report(p) : at(p);
  }
  function first(p) {
    const wait = (P().rest[p.id] || 0) - S().day; if (wait > 0) return say(p, p.lines[count(p) % p.lines.length].t, [bye()]);
    if (p.side === 'merchant') return say(p, p.cold, [...p.pitch.map((o) => { const c = { skill: o.skill, study: o.study, speech: o.speech, dc: o.dc, ashore: true }; return { label: o.label, check: G.odds(c), run: () => G.attempt({ title: p.name, icon: 'merchants', check: c, settle: (r) => (r.ok ? { text: o.win, label: 'Shake hands', then: () => deal(p, r.crit || (o.best && r.total >= o.dc + 5) ? 0 : o.best ? 1 : 2) } : (P().rest[p.id] = S().day + N.again, { text: p.lose })) }) }; }), bye('Another day')]);
    if (S().player.fame >= p.fame || Object.keys(P().honours).length) return known(p, p.meet);
    const c = { skill: 'tongue', speech: p.speech, dc: N.dc, ashore: true };
    return say(p, p.cold, [{ label: 'Tell them about the sea', check: G.odds(c), run: () => G.attempt({ title: p.name, icon: 'palace', check: c, settle: (r) => (r.ok ? { text: p.win, then: () => known(p, p.meet) } : (P().rest[p.id] = S().day + N.wait, { text: p.lose })) }) }, bye('Bow, and go')]);
  }
  const known = (p, text) => { P().met[p.id] = Math.floor(S().day); G.log(`Received by ${p.short}.`, p.side === 'noble' ? 'palace' : 'merchants'); if (p.speech) G.practise(p.speech); G.autosave(); say(p, text, menu(p)); };
  const at = (p, text) => say(p, text || p.again[count(p) % p.again.length], menu(p));
  function menu(p) {
    const s = S(), v = P().venture, out = [], c = P().company, tale = p.side === 'noble' && news(p);
    if (!v) out.push({ label: 'Is there anything that you would like to have found?', icon: 'spyglass', run: () => table(p) });
    if (tale) out.push({ label: `Tell the story of ${low(G.nameOf(tale))}`, icon: 'book', run() { const t = (P().told[p.id] ||= { day: 0, ids: [] }); t.day = s.day; t.ids.push(tale); addTrust(p.id, 1); const r = [`${p.name} trusts you more`]; say(p, p.thanks[0], [on(p)], r); rise(p); G.autosave(); } });
    if (p.side === 'merchant' && c && !c.stakes[p.id] && ready()) out.push({ label: `Offer a share of ${c.name}`, icon: 'merchants', hint: `${seed(N.stakes[1])} crowns for a quarter`, disabled: G.ownShare() - N.stakes[1] < 0.2, run() { invest(p, N.stakes[1]); } });
    if (c?.stakes[p.id]) { const cost = G.buyPrice(p.id); out.push({ label: `Buy back a share of ${pc(c.stakes[p.id])}`, icon: 'coin', hint: `${cost} crowns`, disabled: poor(cost), run() { G.buyBack(p.id); at(p); } }); }
    return [...out, bye()];
  }
  const news = (p) => { const t = P().told[p.id]; if (t && S().day - t.day < N.tale) return null; return ENTRIES.filter((e) => e.stars >= 3 && G.isFound(e.id) && G.tierOf(e.id) >= 1 && !t?.ids.includes(e.id)).map((e) => ({ id: e.id, n: e.stars + (likes(p, { kind: e.kind, id: e.id }) ? 2 : 0) })).sort((a, b) => b.n - a.n)[0]?.id || null; };

  function table(p) {
    const list = offers(p); if (!list.length) return at(p, p.none);
    say(p, p.ask, [...list.map((o) => ({ label: titleOf(o), icon: o.kind === 'cross' ? 'globe' : 'pin', hint: hintOf(o), run: () => terms(p, o) })), { label: 'Not now', cancel: true, quiet: true, run: () => at(p) }]);
  }
  function terms(p, o) {
    const gold = value(p, o), ship = lends(p), days = o.far ? N.farTerm : N.term;
    say(p, `${titleOf(o)}. I can wait ${days} days. What do you need for it?`, [{ label: `${gold} crowns`, icon: 'coin', run: () => begin(p, o, 'money') }, ship ? { label: `A ship: the ${p.ship}, ${SHIPS[ship].name}`, icon: 'ship', hint: `With her crew and stores. The ${S().ship.name} waits here`, run: () => begin(p, o, 'ship') } : null, { label: 'Let me think', cancel: true, quiet: true, run: () => table(p) }].filter(Boolean));
  }
  function begin(p, o, means) {
    if (P().venture || !real(o)) return at(p); const s = S(), gave = means === 'money' ? value(p, o) : 0, rewards = [];
    const v = { ...o, title: titleOf(o), patron: p.id, means, gave, worth: value(p, o), day: Math.floor(s.day), due: Math.floor(s.day) + (o.far ? N.farTerm : N.term), home: null };
    if (gave) { G.addGold(gave); rewards.push(`+${gave} crowns`); } else { const id = lends(p); if (!id) return at(p); v.home = board(p, id); rewards.push(`The ${p.ship}, ${SHIPS[id].name}`, `${plural(s.ship.crew, 'hand')} aboard`); }
    P().venture = v; delete P().offers[p.id];
    if (o.kind === 'sight') { if (G.openArea(o.id, 'patron')) rewards.push('Water to search on your chart'); G.track(s.areas[o.id] ? `area:${o.id}` : null); } else if (o.kind === 'relic') G.track(`secret:${o.id}`); else if (o.kind === 'cross') G.track(o.id === 'antarctic' ? null : o.id); else G.track(s.quests.active.find((q) => q.type === 'seek' && G.seekFind(q) === o.id)?.id);
    G.log(`${p.name} pays for a voyage: ${v.title}.`, 'letter'); G.sfx(gave ? 'coin' : 'bell'); say(p, p.out[means], [{ label: 'I shall be back', cancel: true, run() {} }], rewards); G.autosave();
  }
  const reached = (v) => (v.kind === 'cross' ? S()[v.id].crossings > 0 : G.isFound(v.id)), clear = (v) => reached(v) && (v.kind === 'cross' || G.tierOf(v.id) >= 1);
  function report(p) {
    const v = P().venture, days = Math.floor(v.due - S().day);
    if (reached(v) && !clear(v)) return say(p, `You have seen it, and cannot say what it is? Go and ask somebody who can read. I should like to know what I have paid for.`, [bye()]);
    if (!reached(v)) return say(p, p.again[count(p) % p.again.length], [{ label: 'Not yet', hint: days >= 0 ? `${plural(days, 'day')} left for "${v.title}"` : `${plural(-days, 'day')} late with "${v.title}"`, cancel: true, run() {} }, { label: 'Give it up', quiet: true, hint: v.means === 'ship' ? 'The ship goes back' : `${Math.round(v.gave * N.back)} crowns, or what you have`, run: () => { const r = end(v, N.drop); say(p, p.drop, [bye()], r); } }]);
    settle(p, v);
  }
  /** Without the find: trust, and whatever was lent. */
  function end(v, lost) {
    const out = []; addTrust(v.patron, -lost); P().venture = null; if (v.means === 'ship') out.push(...ashore(v.home)); else { const n = Math.min(S().player.gold, Math.round(v.gave * N.back)); G.addGold(-n); out.push(`-${n} crowns`); } out.push(`${patronById[v.patron].name} trusts you less`);
    delete P().offers[v.patron]; P().rest[v.patron] = S().day + N.sulk; G.log(`Gave up: ${v.title}.`); G.autosave(); return out;
  }
  function settle(p, v) {
    const s = S(), late = s.day > v.due, k = late ? N.half : 1, full = v.kind === 'cross' || G.tierOf(v.id) >= 2 ? 1 : 0, rewards = [], cost = v.means === 'ship' ? keepPrice(v) : null; P().venture = null; P().done[p.id] = (P().done[p.id] || 0) + 1;
    if (p.side === 'noble') { const fame = Math.round((v.kind === 'cross' ? N.crossFame : N.fame[0] + N.fame[1] * v.stars) * k); G.addFame(fame); rewards.push(`Fame +${fame}`); }
    else { const n = Math.round(v.worth * N.pay * k / 5) * 5; G.addGold(n); rewards.push(`+${n} crowns`); }
    addTrust(p.id, late ? 1 : v.stars - 2 + full + (likes(p, v) ? 1 : 0)); rewards.push(`${p.name} trusts you more`);
    G.log(`${v.title}: brought to ${p.short}.`, p.side === 'noble' ? 'palace' : 'merchants'); G.sfx('fanfare');
    const text = late ? p.late : p.thanks[P().done[p.id] % p.thanks.length], next = () => { if (!rise(p)) talk(p); };
    if (cost == null) say(p, text, [{ label: 'Go on', cancel: true, run: next }], rewards);
    else { const c = SHIPS[s.ship.classId], ok = G.shipLevelOk(s.ship.classId); say(p, text, [{ label: `Give back the ${s.ship.name}`, icon: 'ship', cancel: true, run() { const r = ashore(v.home); say(p, 'And here is yours. Somebody has washed her.', [{ label: 'Go on', cancel: true, run: next }], r); G.autosave(); } }, { label: `Keep her, the ${c.name}`, icon: 'coin', hint: !ok ? 'Nobody would sell her to you yet' : cost >= 0 ? `${cost} crowns, and the ${v.home.name} stays here` : `${-cost} crowns to you, and the ${v.home.name} stays here`, disabled: !ok || poor(cost), run() { G.addGold(-cost); G.log(`Bought the ${s.ship.name}.`, 'ship'); G.autosave(); next(); } }], rewards); }
    G.autosave();
  }
  const keepPrice = (v) => { const h = v.home, max = SHIPS[h.classId].hull * (1 + 0.14 * (h.upgrades.hull || 0)); return Math.round(SHIPS[S().ship.classId].price * N.keep - G.shipValue(h.classId, h.upgrades) * 0.6 * (0.6 + 0.4 * h.hull / max)); };

  // ---- nobles: trust, honour, a House ----------------------------------------------------------------------
  /** What a noble gives once there is enough trust. True when a panel was shown. */
  function rise(p) {
    if (p.side !== 'noble') return false; const f = (S().flags.patronFriend ||= {});
    if (trust(p.id) >= N.honour && !G.isHonoured(p.id)) { f[p.id] = 1; const firstOne = !Object.keys(P().honours).length; P().honours[p.id] = Math.floor(S().day); G.addFame(60); G.addFortune(1); G.log(`${p.honour.name}, by the grace of ${p.short}.`, p.honour.icon); G.sfx('fanfare');
      G.panel({ type: 'event', icon: p.honour.icon, theme: 'study', pic: `honour-${p.id}`, title: p.honour.name, text: p.honour.text, rewards: ['Fame +60', 'Fortune +1', ...(firstOne ? ['You may bear arms'] : [])], good: true, outcome: true, choices: [...(firstOne ? [{ label: 'Choose a coat of arms', icon: 'shield', run: () => G.emit('open', { sheet: 'standing', id: 'house' }) }] : []), { label: 'Get up again', cancel: true, run() {} }] }); G.autosave(); return true; }
    if (trust(p.id) >= N.friend && !f[p.id]) { f[p.id] = 1; say(p, p.friend, [on(p)]); return true; } return false;
  }
  const house = () => P().house;
  G.foundHouse = (field, charge) => { if (house() || !Object.keys(P().honours).length || !FIELDS_OF_ARMS[field] || !CHARGES[charge]) return { ok: false }; P().house = { name: `House of ${surname()}`, field, charge, day: Math.floor(S().day), kin: [], seat: null, barony: null }; G.addFame(20); G.log(`Founded the House of ${surname()}.`, 'shield'); G.sfx('fanfare'); G.autosave(); return { ok: true }; };
  const kinRoom = () => (house() ? Math.min(3, 1 + Math.floor(allTrust() / N.kin / 2)) : 0);
  G.joinHouse = (id) => { const h = house(), k = KIN.find((x) => x.id === id); if (!h || !k) return { ok: false }; if (h.kin.includes(id)) { h.kin = h.kin.filter((x) => x !== id); G.autosave(); return { ok: true }; } if (h.kin.length >= kinRoom()) return { ok: false, msg: 'There is no bed left in the House.' }; h.kin.push(id); G.log(`${k.name} joined the House.`); G.autosave(); return { ok: true, text: k.join }; };
  G.takeSeat = (id) => { const h = house(), x = SEATS.find((q) => q.id === id); if (!h || h.seat || !x || allTrust() < N.seat.trust) return { ok: false }; if (poor(N.seat.gold)) return { ok: false, msg: 'You cannot afford that.' }; G.addGold(-N.seat.gold); G.addFame(N.seat.fame); h.seat = id; G.log(`${h.name} has a home: ${low(x.name)}.`, 'home'); G.sfx('fanfare'); G.autosave(); barony(); return { ok: true }; };
  /** The land is named after the hardest place that the captain has drawn. */
  function barony() {
    const h = house(); if (!h?.seat || h.barony || allTrust() < N.barony.trust || Object.keys(P().honours).length < 2) return; const e = ENTRIES.filter((x) => x.kind === 'sight' && G.isFound(x.id) && G.tierOf(x.id) >= 2).sort((a, b) => b.stars - a.stars)[0]; if (!e) return;
    h.barony = e.name.replace(/^The /, ''); G.addFame(N.barony.fame); G.log(`Received the Barony of ${h.barony}.`, 'castle'); G.sfx('fanfare');
    G.panel({ type: 'event', icon: 'castle', theme: 'study', pic: 'barony', title: `The Barony of ${h.barony}`, text: 'The letter has three seals, and a map as large as a table. On it is a place that nobody knew before you drew it. It belongs to you now. There is no income from it, but there is a view.', rewards: [`Fame +${N.barony.fame}`], good: true, outcome: true, choices: [{ label: 'Hang up the map', cancel: true, run() {} }] }); G.autosave();
  }
  /** How the captain is styled at court, or ''. */
  G.styling = () => { const h = house(), last = PATRONS.filter((p) => G.isHonoured(p.id)).sort((a, b) => P().honours[b.id] - P().honours[a.id])[0]; return h?.barony ? `Holder of the Barony of ${h.barony}` : last ? last.honour.name : ''; };

  /** The noble in whose name the captain sails: one who has honoured them, or who pays for this voyage. */
  G.patronName = () => { const v = P().venture && patronById[P().venture.patron], p = v?.side === 'noble' ? v : PATRONS.find((x) => G.isHonoured(x.id)); return p?.name || null; };
  /** One sentence for the last page of the captain's life. */
  G.houseWords = () => { const h = house(), c = co(), own = c && Object.keys(c.posts).length; return [h ? `The arms of the ${h.name} hang over the door.` : '', own ? `${c.name} has ${plural(own, 'agent')}, and they all say that they are sorry.` : ''].filter(Boolean).join(' '); };

  // ---- merchants: the company ---------------------------------------------------------------------------------
  const co = () => P().company, pc = (n) => `${Math.round(n * 100)}%`, level = () => S().player.lvl.trade;
  G.ownShare = () => (co() ? Math.max(0, 1 - sum(co().stakes)) : 0);
  /** What an agent there earns in thirty days, at the first step. */
  const yields = (id) => { const h = harbourById[id], c = chartOf(h.lon, h.lat); if (c.far) return N.post.far; const k = Math.cos(51 * Math.PI / 180), km = Math.hypot((h.lon - LONDON.lon) * 111 * k, (h.lat - LONDON.lat) * 111); return Math.round(Math.min(N.post.most, N.post.base + km / N.post.per)); };
  const monthly = () => Object.entries(co()?.posts || {}).reduce((n, [id, l]) => n + yields(id) * l, 0);
  const worth = () => (co() ? Math.round(co().till + monthly() * N.month + N.will * PATRONS.reduce((n, p) => n + (p.side === 'merchant' ? P().done[p.id] || 0 : 0), 0)) : 0);
  const seed = (part) => Math.round(Math.max(N.seed, worth() * part) / 10) * 10, investors = () => Object.keys(co()?.stakes || {}).length;
  /** What it has once been called it stays, however empty the till. */
  const rank = () => (co() ? Math.max(co().best, RANKS.reduce((n, r, i) => (worth() >= r.at && P().company.best >= i - 1 && Object.keys(P().met).filter((id) => patronById[id].side === 'merchant').length >= (r.investors || 0) ? i : n), 0)) : 0);
  const room = () => N.posts + 2 * Object.keys(P().met).filter((id) => patronById[id].side === 'merchant').length + Math.floor(level() / 3);
  /** null, or { name, value, rank 0-3, title, till, stake: the captain's own part, posts: { town: 1-3 }, monthly, room, investors }. Other parts of the game may read this. */
  G.company = () => { const c = co(); if (!c) return null; books(); return { name: c.name, value: worth(), rank: rank(), title: RANKS[rank()].name, till: c.till, ripe: ripe(), stake: G.ownShare(), posts: { ...c.posts }, monthly: monthly(), room: room(), investors: investors(), news: c.news.slice(0, 5) }; };
  function deal(p, how) {
    const part = N.stakes[how], c = co(); if (c) { invest(p, part, true); return known(p, p.meet); }
    const gold = seed(part), names = [`${surname()} & Company`, `The ${S().ship.name} Company`, 'The Company of the Blank Page'];
    say(p, `${gold} crowns, for ${pc(part)}. What is it called?`, [...names.map((name) => ({ label: name, icon: 'quill', run() { P().company = { name, day: Math.floor(S().day), till: 0, ripe: 0, stakes: {}, posts: {}, seen: S().day, shared: S().day, best: 0, news: [] }; G.log(`Founded a company: ${name}.`, 'merchants'); invest(p, part, true); known(p, p.meet); } })), { label: 'I shall think about a name', cancel: true, quiet: true, run() {} }]);
  }
  function invest(p, part, quiet) { const c = co(), gold = seed(part); if (!c || c.stakes[p.id] || G.ownShare() - part < 0.15) return; c.till += gold; c.stakes[p.id] = part; P().met[p.id] ??= Math.floor(S().day); G.log(`${p.name} put ${gold} crowns into ${c.name}.`); G.toast(`${gold} crowns for the till of ${c.name}.`, 'good'); G.sfx('coin'); G.autosave(); if (!quiet) at(p); }
  /** Makes up the books: thirty days at a time, with a line now and then about what went wrong. */
  function books() {
    const c = co(), day = S().day; if (!c || day - c.seen < 30) return; let n = Math.floor((day - c.seen) / 30); c.seen += 30 * n; n = Math.min(n, N.idle / 30); const ids = Object.keys(c.posts); if (!ids.length) return;
    for (let i = 0; i < n; i++) { let got = monthly(); const r = G.rng(), town = pick(G.rng, ids), tell = (list) => { c.news.unshift({ day: Math.floor(c.seen - 30 * (n - 1 - i)), text: pick(G.rng, list.filter((x) => x !== c.last)) }); c.last = c.news[0].text; c.news[0].text = c.last.replace('{town}', townName(town)); c.news.length = Math.min(c.news.length, 6); }; if (r < N.bad) { got = Math.round(got * 0.5); tell(NEWS.bad); } else if (r < N.bad + N.good) { got = Math.round(got * 1.5); tell(NEWS.good); } c.till += got; c.ripe += got; }
    const now = rank(); if (now > c.best) { c.best = now; G.addFame(20 * now); G.addXp('trade', 60 * now); G.log(`${c.name} is now ${low(RANKS[now].name)}.`, 'merchants'); G.toast(`${c.name} is now ${low(RANKS[now].name)}.`, 'good'); }
  }
  /** The agent in the town where the ship lies: { town, name, level, cost, gain, why } or null when nothing can be done here. */
  G.postPlan = () => { const c = co(), id = G.port(); if (!c || S().mode !== 'city' || !harbourById[id]) return null; const l = c.posts[id] || 0, y = yields(id), cost = l < 3 ? y * N.post.cost[l] : null; return { town: id, name: townName(id), level: l, cost, gain: y, why: cost == null ? 'The best agent that there is' : !l && Object.keys(c.posts).length >= room() ? 'You know nobody else whom you would trust with a till' : c.till < cost ? 'There is not enough in the till' : null }; };
  G.openPost = () => { const p = G.postPlan(); if (!p || p.why) return { ok: false, msg: p?.why }; const c = co(); if (!Object.keys(c.posts).length) c.seen = S().day; c.till -= p.cost; c.posts[p.town] = p.level + 1; G.log(p.level ? `More room for ${c.name} in ${p.name}.` : `${c.name} has an agent in ${p.name}.`, p.level ? undefined : 'merchants'); G.addXp('trade', 20); G.sfx('coin'); G.autosave(); return { ok: true }; };
  /** Everybody gets a part of the till. The partners remember it. */
  const ripe = () => (co() ? Math.min(co().till, co().ripe) : 0);   // what has been earned; the partners' money stays in the business
  G.shareOut = () => { const c = co(); const all = ripe(); if (!c || all < 20) return { ok: false, msg: 'Nothing has been earned yet.' }; const mine = Math.round(all * G.ownShare()); c.till -= all; c.ripe = 0; G.addGold(mine); if (all >= 100 && S().day - c.shared >= N.share) { for (const id of Object.keys(c.stakes)) addTrust(id, 1); c.shared = S().day; } G.log(`${c.name} shared out ${all} crowns.`); G.autosave(); return { ok: true, all, mine }; };
  G.putIn = (n = N.put) => { const c = co(); if (!c) return { ok: false }; if (poor(n)) return { ok: false, msg: 'You cannot afford that.' }; G.addGold(-n); c.till += n; G.sfx('coin'); G.autosave(); return { ok: true }; };
  G.buyPrice = (id) => Math.round(Math.max(N.floor, worth()) * (co()?.stakes[id] || 0) * N.buyback / 5) * 5;
  G.buyBack = (id) => { const c = co(), cost = G.buyPrice(id); if (!c?.stakes[id]) return { ok: false }; if (poor(cost)) return { ok: false, msg: 'You cannot afford that.' }; G.addGold(-cost); delete c.stakes[id]; G.log(`Bought back the share of ${patronById[id].short}.`); G.sfx('coin'); G.autosave(); return { ok: true }; };

  /** What the House and the company add to G.fx. */
  G.houseFx = (key) => { let v = 0; for (const id of house()?.kin || []) v += KIN.find((k) => k.id === id).fx[key] || 0; if (co()) v += RANKS[co().best || 0].fx[key] || 0; return v; };

  // ---- coming home --------------------------------------------------------------------------------------------
  const onFound = G.onFound; G.onFound = (id, boost) => { onFound(id, boost); const v = P().venture; if (v && v.kind !== 'cross' && v.id === id) heard(v); };
  const heard = (v) => { if (v.told) return; v.told = true; const p = patronById[v.patron]; G.toast(`${p.name} is waiting to hear of this in ${townName(p.town)}.`, 'good'); if (p.town !== 'london' && !S().quests.tracked) G.track(`port:${p.town}`); };
  /** In every harbour: news of the venture, and the end of a patron's patience. */
  const landed = () => {
    const v = P().venture, f = S().flags; books(); barony();
    if (!f.patronCall && ready() && G.port() === 'london' && S().player.fame >= patronById.cumberland.fame) { f.patronCall = 1; G.toast('Somebody at Whitehall Palace has asked who pays for your voyages.', 'info'); } if (!v || S().life.dying) return; const p = patronById[v.patron], late = S().day - v.due;
    if (v.kind === 'cross' && reached(v)) heard(v);
    if (v.means === 'ship' && late > N.grace && !here(p) && !reached(v)) { const r = end(v, N.taken); G.panel({ type: 'letter', who: p.id, person: p, title: 'A letter on the quay', told: true, pages: [p.taken], choices: [{ label: r.at(-2) || 'So be it', cancel: true, run() {} }] }); }
    else if (late > 0 && !reached(v) && !v.warned) { v.warned = true; G.toast(`${p.name} has asked after you.`, 'info'); }
  };
  const port = G.arrivePort, home = G.arriveLondon; let deep = 0; const wrap = (f) => (...a) => { deep++; try { return f(...a); } finally { if (!--deep) landed(); } };
  G.arrivePort = wrap(port); G.arriveLondon = wrap(home);

  // ---- for the journal --------------------------------------------------------------------------------------------
  G.standing = () => {
    const s = S(), v = P().venture, met = PATRONS.filter((p) => P().met[p.id] != null); if (!met.length) return null; const p = v && patronById[v.patron];
    return { met: met.map((x) => ({ ...x, trust: trust(x.id), word: ['Has heard of you', 'Knows you', 'Trusts you', 'Would lend you anything'][x.side === 'noble' && G.isHonoured(x.id) ? 3 : trust(x.id) >= N.friend ? 2 : trust(x.id) > 0 ? 1 : 0], honour: G.isHonoured(x.id) ? x.honour.name : null, where: townName(x.town) })),
      venture: v ? { title: v.title, patron: p, where: townName(p.town), days: Math.floor(v.due - s.day), done: reached(v), ship: v.means === 'ship' ? s.ship.name : null, own: v.home?.name } : null,
      arms: Object.keys(P().honours).length > 0, house: house() ? { ...house(), room: kinRoom(), seatOpen: !house().seat && allTrust() >= N.seat.trust, seatCost: N.seat.gold } : null, styling: G.styling(), company: G.company(), post: G.postPlan() };
  };
}
