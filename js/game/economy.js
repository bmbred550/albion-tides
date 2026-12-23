/** London market, merchants at sea, bank. Prices are in crowns. */
import { TUNE } from './data/tuning.js';
import { GOODS, MARKET_EVENTS } from './data/goods.js';
import { STORY } from './data/story.js';
import { clamp, pick, rand, randInt } from './util.js';

export const SAT_MAX = 0.6;
export function installEconomy(G) {
  G.public.push('marketList', 'marketQuote', 'marketSell', 'marketBuy', 'npcBuy', 'npcSell', 'haggle', 'bankInfo', 'deposit', 'withdraw', 'borrow', 'repay', 'payDebt', 'buyInsurance', 'cargoUsed', 'cargoFree', 'cargoValue', 'dumpCargo');
  const M = () => G.state.market, S = () => G.state;
  const slot = (id) => (M().goods[id] ||= { drift: 1, sat: 0 });

  /** Advances prices to today. full = fresh start. */
  G.refreshMarket = (full) => {
    const s = G.state, m = s.market;
    if (full || !m.goods) { m.goods = {}; m.day = s.day; m.event = null; for (const id in GOODS) m.goods[id] = { drift: rand(G.rng, 0.9, 1.1), sat: 0 }; }
    const days = Math.max(0, s.day - (m.day ?? s.day));
    m.day = s.day;
    for (const id in GOODS) {
      const g = slot(id);
      g.sat *= Math.exp(-0.12 * days);
      if (Math.abs(g.sat) < 0.01) g.sat = 0;
      if (days > 0.5) g.drift = clamp(1 + (g.drift - 1) * 0.7 + rand(G.rng, -0.12, 0.12), 0.8, 1.25);
    }
    if (m.event && m.eventUntil < s.day) m.event = null;
    if (!m.event && (days > 1) && G.rng() < 0.6) {
      const ev = pick(G.rng, MARKET_EVENTS);
      m.event = ev.id; m.eventUntil = s.day + rand(G.rng, 8, 16);
    }
  };
  const eventDef = () => MARKET_EVENTS.find((e) => e.id === M().event);
  const londonPrice = (id) => GOODS[id].base * slot(id).drift * (eventDef()?.goods[id] || 1);
  const satStep = (id) => 0.5 / (GOODS[id].depth * (1 + G.fx('depth')));

  /** Gold for selling or cost of buying n units at once, with the price moving as you go. */
  G.marketQuote = (id, n, side) => {
    let sat = slot(id).sat, total = 0;
    const p = londonPrice(id), step = satStep(id);
    for (let i = 0; i < n; i++) {
      if (side === 'sell') { total += p * (1 - sat) * (1 + G.fx('sell')) * (GOODS[id].english ? 0.6 : 1); sat = Math.min(SAT_MAX, sat + step); }
      else { total += p * (1 - sat) * 1.05; sat = Math.max(-0.5, sat - step); }
    }
    return { total: side === 'sell' ? Math.floor(total) : Math.ceil(total), sat };
  };
  G.marketList = () => Object.keys(GOODS).map((id) => {
    const g = GOODS[id], have = G.have(id), f = londonPrice(id) / g.base;
    return { id, name: g.name, cat: g.cat, icon: g.icon, english: !!g.english, have, cost: G.state.ship.cargo.find((c) => c.id === id)?.cost || 0,
      sell: Math.max(1, G.marketQuote(id, 1, 'sell').total), buy: g.english && (!g.lvl || G.state.player.lvl.trade >= g.lvl) ? G.marketQuote(id, 1, 'buy').total : null,
      trend: f > 1.12 ? 1 : f < 0.88 ? -1 : 0, glut: slot(id).sat > 0.15, wants: g.wants };
  });
  G.marketNews = () => eventDef()?.text || 'No great news. Prices are behaving, which makes the traders uneasy.';
  G.public.push('marketNews', 'advanceFor');
  G.marketSell = (id, n) => {
    n = Math.min(G.have(id), Math.floor(n));
    if (!(n > 0)) return { ok: false };
    const q = G.marketQuote(id, n, 'sell'), cost = (G.state.ship.cargo.find((c) => c.id === id)?.cost || 0) * n;
    G.takeCargo(id, n); slot(id).sat = q.sat;
    G.addGold(q.total);
    const profit = q.total - cost;
    if (!GOODS[id].english) {
      G.state.flags.seaSales += q.total;
      G.addXp('trade', Math.max(q.total / 50, profit / 6));
    }
    G.state.flags.profit = (G.state.flags.profit || 0) + profit;
    G.storyEvent('sold', { id, n, gold: q.total });
    return { ok: true, gold: q.total, profit: Math.round(profit) };
  };
  G.marketBuy = (id, n) => {
    n = Math.min(Math.floor(n), G.cargoFree());
    if (!GOODS[id].english || !(n > 0)) return { ok: false, msg: 'There is no room in the hold.' };
    const q = G.marketQuote(id, n, 'buy');
    if (q.total > G.state.player.gold) return { ok: false, msg: 'You cannot afford that.' };
    G.addGold(-q.total); G.sfx('coin'); slot(id).sat = q.sat; G.addCargo(id, n, q.total / n);
    return { ok: true, gold: q.total };
  };
  /** Rough London worth of everything in the hold. */
  G.cargoValue = () => G.state.ship.cargo.reduce((v, c) => v + G.marketQuote(c.id, c.qty, 'sell').total, 0);
  G.dumpCargo = (id, n) => { const t = G.takeCargo(id, n); if (t) G.sfx('splash'); return t; };

  /** Stock for a merchant of a region. */
  G.stockFor = (rng, region, scale = 1, asked = false) => {
    const lvl = G.state.player.lvl.trade, out = [];
    const pool = Object.keys(GOODS).filter((id) => GOODS[id].from?.includes(region) && (!GOODS[id].lvl || lvl >= GOODS[id].lvl) && id !== 'oysters');
    const n = Math.min(pool.length, scale < 0.2 ? 2 : randInt(rng, 2, 3) + (lvl >= 6 ? 1 : 0));
    // Merchants tend to have what the player is looking for.
    const sought = asked ? G.soughtGood(region) : null, want = !asked ? [] : pool.includes(sought) ? [sought] : pool.filter((id) => S().quests.active.some((q) => q.type === 'deliver' && q.good === id && G.have(id) < q.qty)), start = Math.max(0, 5 - lvl) * 0.012;
    while (out.length < n) {
      const id = pool.splice(want.length && !out.length && (sought || rng() < 0.65) ? pool.indexOf(want[0]) : Math.floor(rng() * pool.length), 1)[0], g = GOODS[id];
      const qty = Math.max(scale < 0.3 ? 1 : 3, Math.round(rand(rng, 0.17, 0.34) * g.depth * (1 + 0.09 * (lvl - 1)) * (1 + G.fx('stock')) * scale));
      // The good on the trade card is always there, in fair quantity and at a fair price.
      out.push(id === sought ? { id, qty: Math.max(qty, Math.round(g.depth * 0.25 * scale)), price: Math.max(2, Math.round(g.base * rand(rng, 0.54, 0.64))) } : { id, qty, price: Math.max(2, Math.round(g.base * rand(rng, 0.6 - start, 0.76 - start))) });
    }
    return out;
  };
  /** The good that the followed trade goal is about, for merchants of a region. */
  G.soughtGood = (region) => {
    const s = S(), id = s.quests.tracked, [kind, , good] = String(id).split(':'), q = s.quests.active.find((x) => x.id === id);
    if (kind === 'trade' && GOODS[good]?.from?.includes(region)) return G.have(good) < G.shipStats().cargo * 0.45 ? good : null;
    if (q?.type === 'deliver' && GOODS[q.good].from?.includes(region) && q.good !== 'oysters') return G.have(q.good) < q.qty ? q.good : null;
    if (!q && !kind.startsWith('area') && STORY[s.story.step]?.id === 'trade' && GOODS.flemish.from.includes(region)) return G.have('flemish') < 8 ? 'flemish' : null;
    return null;
  };
  /**
   * The Merchants' Guild lends the money for goods to a captain who sails on a trade goal: no fee, paid back from the sale.
   * One advance at a time, and only for a purse that is small for the captain's trade level.
   */
  G.advanceFor = () => {
    const s = S(), cap = 170 + 70 * s.player.lvl.trade, n = Math.round(Math.min(cap, cap * 1.5 - s.player.gold) / 10) * 10;
    return s.bank.advance > 0 || s.flags.voyages < 1 || n < 40 ? 0 : n;
  };
  const tradeGoal = () => { const s = S(), id = s.quests.tracked, q = s.quests.active.find((x) => x.id === id); return q ? q.type === 'deliver' && !q.ready : id ? id.startsWith('trade:') : STORY[s.story.step]?.id === 'trade'; };
  G.takeAdvance = () => { const n = tradeGoal() ? G.advanceFor() : 0; if (n) { S().bank.advance = n; G.addGold(n); G.toast(`The Merchants' Guild advances you ${n} crowns for goods. You pay it back from the sale.`, 'good'); } return n; };
  G.wantsFor = (rng, region) => {
    const lvl = G.state.player.lvl.trade;
    const pool = Object.keys(GOODS).filter((id) => GOODS[id].wants?.includes(region) && (!GOODS[id].lvl || lvl >= GOODS[id].lvl));
    const out = [], n = Math.min(pool.length, randInt(rng, 1, 2));
    while (out.length < n) {
      const id = pool.splice(Math.floor(rng() * pool.length), 1)[0], g = GOODS[id];
      out.push({ id, qty: Math.max(3, Math.round(rand(rng, 0.14, 0.3) * g.depth * (1 + 0.08 * (lvl - 1)))), price: Math.round(g.base * rand(rng, 1.25, 1.5)) });
    }
    return out;
  };
  G.npcPrice = (npc, line) => Math.max(1, Math.round(line.price * (1 - G.fx('buy')) * (npc.deal ?? 1)));
  G.npcOffer = (npc, line) => Math.max(1, Math.round(line.price * (2 - (npc.deal ?? 1))));
  G.public.push('npcPrice', 'npcOffer');
  G.npcBuy = (npc, id, n) => {
    const line = npc.goods?.find((g) => g.id === id);
    if (!line) return { ok: false, msg: 'She has none left.' };
    n = Math.min(Math.floor(n), line.qty, G.cargoFree());
    const price = G.npcPrice(npc, line);
    if (!(n > 0)) return { ok: false, msg: 'There is no room in the hold.' };
    if (n * price > G.state.player.gold) return { ok: false, msg: 'You cannot afford that.' };
    G.addGold(-n * price); G.sfx('coin'); G.addCargo(id, n, price); line.qty -= n;
    G.state.flags.bought = true;
    G.questEvent('bought', { id, n }); G.storyEvent('bought', { id, n });
    return { ok: true, gold: n * price };
  };
  G.npcSell = (npc, id, n) => {
    const line = npc.wants?.find((g) => g.id === id);
    if (!line) return { ok: false };
    n = Math.min(Math.floor(n), line.qty, G.have(id));
    if (!(n > 0)) return { ok: false };
    const cost = G.state.ship.cargo.find((c) => c.id === id).cost, gold = n * G.npcOffer(npc, line);
    G.takeCargo(id, n); line.qty -= n; G.addGold(gold);
    G.addXp('trade', Math.max(1, (gold - cost * n) / 10));
    return { ok: true, gold, profit: Math.round(gold - cost * n) };
  };
  installHaggle(G);

  G.bankInfo = () => { const b = G.state.bank, l = G.state.player.lvl.trade; return { ...b, maxLoan: 200 + 150 * l + Math.floor(G.state.player.fame / 2), premium: G.premium() }; };
  G.premium = () => Math.max(20, Math.round(G.shipValue() * 0.05));
  G.deposit = (n) => { n = Math.min(Math.floor(n), G.state.player.gold); if (n > 0) { G.addGold(-n); G.state.bank.deposit += n; G.sfx('coin'); } };
  G.withdraw = (n) => { n = Math.min(Math.floor(n), Math.floor(G.state.bank.deposit)); if (n > 0) { G.state.bank.deposit -= n; G.addGold(n); } };
  /** One loan at a time, with a flat fee of one tenth. */
  G.borrow = (n) => {
    const b = G.state.bank;
    if (b.loan > 0) return { ok: false, msg: 'Crale lends once at a time. Repay the last loan first.' };
    n = Math.min(Math.floor(n), G.bankInfo().maxLoan); if (!(n > 0)) return { ok: false };
    b.loan = Math.ceil(n * 1.1); G.addGold(n); return { ok: true };
  };
  G.repay = (n) => { const b = G.state.bank; n = Math.min(Math.floor(n), b.loan, G.state.player.gold); if (n > 0) { b.loan -= n; G.addGold(-n); G.sfx('coin'); } };
  G.payDebt = () => {
    const b = G.state.bank;
    if (b.debt <= 0 || G.state.player.gold < b.debt) return { ok: false, msg: 'You need 500 crowns to clear your uncle\'s debt.' };
    G.addGold(-b.debt); b.debt = 0; G.addFame(40); G.log('Paid Barnaby\'s debt to Jasper Crale.', 'coin'); G.toast('The debt is paid. Fame +40', 'good');
    return { ok: true };
  };
  G.buyInsurance = () => {
    const c = G.premium(); if (G.state.bank.insured || G.state.player.gold < c) return { ok: false, msg: 'You cannot afford the premium.' };
    G.addGold(-c); G.sfx('coin'); G.state.bank.insured = 1; return { ok: true };
  };
}

export const HAGGLES = {
  firm: { label: 'Stand firm', hint: 'Bigger cut, riskier', p: 0.42, cut: 0.17, skill: 'nerve' },
  flatter: { label: 'Praise the ship', hint: 'Smaller cut, safer', p: 0.66, cut: 0.09, skill: 'tongue' },
  drink: { label: 'Share a cup', hint: 'Uses 1 cask of drink', p: 0.84, cut: 0.12, skill: 'tongue', needs: ['beer', 'wine', 'aqua'] },
};
function installHaggle(G) {
  const check = (npc, h) => ({ skill: h.skill, speech: G.shipSpeech(npc), p: h.p, mods: [{ label: 'Practice', n: Math.round(G.fx('haggle') * 20) }, { label: 'Stubborn master', n: -Math.round((npc.stubborn || 0) * 20) }] });
  G.haggleOptions = (npc) => Object.entries(HAGGLES).map(([id, h]) => ({ id, label: h.label, hint: h.hint, cut: h.cut, check: G.odds(check(npc, h)), odds: G.odds(check(npc, h)).p, ok: !npc.haggled && (!h.needs || h.needs.some((g) => G.have(g))) }));
  /** One try for each merchant. */
  G.haggle = (npc, id) => {
    const o = G.haggleOptions(npc).find((x) => x.id === id);
    if (!o?.ok) return { ok: false, text: 'The master has heard enough bargaining for one day.' };
    npc.haggled = true;
    if (id === 'drink') G.takeCargo(HAGGLES.drink.needs.find((g) => G.have(g)), 1);
    const roll = G.throwDie(check(npc, HAGGLES[id])), won = roll.ok; G.sfx('dice'); G.state.captain.rolls++;
    npc.deal = won ? 1 - o.cut : id === 'firm' ? 1.07 : 1.02;
    if (won) G.addXp('trade', 4); if (roll.speech) G.practise(roll.speech, won ? TUNE.speech.win : TUNE.speech.use);
    return { ok: true, won, roll, text: won
      ? { firm: '"You drive a nail like a carpenter. Very well!"', flatter: '"She is handsome, is she not? For you, a friend\'s price."', drink: '"Your health! And, hic, a fair discount."' }[id]
      : { firm: '"I have been insulted by better captains than you." The price goes up.', flatter: '"That is the bilge you are praising." The price goes up a little.', drink: '"This tastes of rope." The price goes up a little.' }[id] };
  };
  G.public.push('haggleOptions');
}
