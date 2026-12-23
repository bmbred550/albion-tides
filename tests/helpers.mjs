import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { makeRng } from '../js/game/util.js';
import { toWorld } from '../js/core/geo.js';
import { REGIONS } from '../js/game/data/seas.js';

export function memStore(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}
/** A game whose panels are collected in a queue, like the real UI does. */
export function rig(seed = 1, opts = {}) {
  const bus = createBus(), panels = [], events = [];
  const rng = makeRng(seed), storage = opts.storage || memStore();
  const game = createGame({ bus, rng, storage });
  bus.on('panel', (p) => panels.push(p));
  for (const n of ['toast', 'discovery', 'levelup', 'gameover', 'dock', 'shipchange', 'outfit', 'objective']) bus.on(n, (d) => events.push([n, d]));
  bus.on('dock', () => game.arriveLondon());
  game.newGame({ name: 'Test Captain', avatar: {} });
  if (!opts.raw) { game.startStory(); game.state.captain.rolls = 1; /* past beginner's luck */ }
  const t = { game, bus, panels, events, rng, storage,
    /** Lets a failed die stand, so that the outcome is the next panel. */
    stand() { while (panels[0]?.type === 'roll' && panels[0].open) panels.shift().choices.at(-1).run(); return panels[0]; },
    /** Answers every waiting panel. choose(panel) -> index of the choice. */
    drain(choose = (p) => p.choices.findIndex((c) => c.cancel && !c.disabled)) {
      let n = 0;
      while (panels.length) {
        if (++n > 300) throw new Error('panels never end');
        const p = panels.shift();
        if (p.choices) { let i = choose(p); if (i < 0) i = p.choices.findIndex((c) => !c.disabled); if (i < 0) throw new Error(`dead-end panel ${p.title}`); p.choices[i].run(); } else if (p.type === 'discovery') p.done();
      }
    } };
  t.drain();
  return t;
}
/** Shows of best-effort trading: one voyage, meeting `met` merchants in the given regions. */
export function tradeVoyage(t, { regions = ['estuary', 'dover'], met = 4, days = 9, outward = true } = {}) {
  const { game, rng } = t, G = game.G, s = game.state, start = s.player.gold + G.cargoValue();
  G.repair(); if (s.ship.crew < G.shipStats().crewMin) G.hire(99);
  const pl = G.supplyPlan(days + 2); G.buySupply('water', pl.water); G.buySupply('food', pl.food);
  if (outward) for (const m of G.marketList().filter((x) => x.buy)) { const n = Math.min(Math.floor(s.player.gold * 0.25 / m.buy), Math.floor(G.cargoFree() * 0.3)); if (n > 0) G.marketBuy(m.id, n); }
  const dep = game.departLondon();
  if (!dep.ok) return { ok: false, reasons: dep.reasons };
  s.mode = 'sea'; let bought = 0;
  for (let i = 0; i < met; i++) {
    const r = regions[i % regions.length], p = toWorld(...REGIONS[r].at);
    let npc; for (let k = 0; k < 200; k++) { npc = game.spawnNpc(rng, p); if (npc.kind === 'merchant') break; }
    game.hailShip(npc); t.panels.length = 0; game.haggle(npc, 'flatter');
    for (const w of npc.wants) if (G.have(w.id)) G.npcSell(npc, w.id, 999);
    for (const g of [...npc.goods].sort((a, b) => game.goods[b.id].base - game.goods[a.id].base)) { const n = Math.min(g.qty, Math.floor(s.player.gold / G.npcPrice(npc, g)), G.cargoFree()); if (n > 0) { G.npcBuy(npc, g.id, n); bought += n; } }
    G.passDays(days / met);
  }
  game.arriveLondon();
  for (const c of [...s.ship.cargo]) { for (let n = c.qty; n > 0; n--) { const m = G.marketList().find((x) => x.id === c.id); if (m.sell < c.cost * 0.8) break; G.marketSell(c.id, 1); } }
  t.drain();
  return { ok: true, profit: s.player.gold + G.cargoValue() - start, bought, gold: s.player.gold };
}
/** Simple duel. aim = share of our balls that hit, dodge = share of enemy balls that miss. */
export function duel(t, npc, { aim = 0.55, enemyAim = 0.4, board = true } = {}) {
  const { game } = t, G = game.G; let time = 0, mine = 0, his = 2;
  game.battleStart(npc);
  while (time < 400) {
    time += 0.25; const st = game.shipStats(); mine -= 0.25; his -= 0.25;
    if (mine <= 0 && time > 6) { mine = st.reload; for (let i = 0; i < st.cannons / 2; i++) if (t.rng() < aim && !npc.done) game.npcHit(npc, { damage: st.gunDamage }); }
    if (npc.done) return { win: true, time, hull: game.state.ship.hull / st.maxHull };
    if (his <= 0) { his = 5; for (let i = 0; i < npc.guns / 2; i++) if (t.rng() < enemyAim) { const r = game.playerHit({ damage: npc.gunDamage }); if (r.lost) return { win: false, time, hull: 0 }; } }
    if (board && game.boardable(npc) && game.boardOdds(npc) > 0.6) { game.board(npc); t.drain((p) => (p.type === 'boarding' ? 0 : -1)); if (npc.done) return { win: true, time: time + 5, boarded: true, hull: game.state.ship.hull / st.maxHull }; }
  }
  return { win: false, time, draw: true };
}
/**
 * One voyage of a player who follows the first "Where next?" card of a career, takes what the quay offers with the
 * default button, and buys the career's upgrades and ships when there is money. Returns gold earned and minutes.
 */
export const SHIP_PATH = { adventure: ['hoy', 'pinnace', 'barque'], trade: ['hoy', 'flyboat', 'galleon'], battle: ['pinnace', 'barque', 'race'] };
export function careerVoyage(t, career, { shop = true, meet = 1 } = {}) {
  const { game, rng } = t, G = game.G, s = game.state, out = { bought: [], start: s.player.gold };
  const next = game.whereNext(), { talk } = next, cards = [...next.cards, ...next.side]; if (talk) { game.openBuilding(talk.building); t.drain(); }
  let c = cards.find((x) => x.career === career && x.target && (x.risk < 3 || x.career !== 'battle')) || cards.find((x) => x.career === 'trade'); game.takeNext(c); t.drain();
  out.card = c; const want = game.provision(game.goalDays()); if (want.casks) G.stockUp(want.days);
  if (career === 'trade') for (const m of G.marketList().filter((x) => x.buy && x.wants.includes(c.region))) { const n = Math.min(Math.floor(s.player.gold * 0.25 / m.buy), Math.floor(G.cargoFree() * 0.2)); if (n > 0) G.marketBuy(m.id, n); }
  let d = game.departLondon(); if (!d.ok) { G.repair(); game.charity(); G.hire(4); G.stockUp(game.provision(6).days); d = game.departLondon(); } if (!d.ok) return { ...out, stuck: d.reasons };
  s.mode = 'sea'; t.drain(); const at = toWorld(c.target.lon, c.target.lat), q = s.quests.active.find((x) => x.id === s.quests.tracked), half = c.days * 0.5;
  const trade = (region, n) => { for (let i = 0; i < n; i++) { let npc; const [lon, lat] = REGIONS[region].at, p = toWorld(lon, lat); for (let k = 0; k < 400; k++) { npc = game.spawnNpc(rng, p); if (npc.kind === 'merchant') break; } game.haggle(npc, 'flatter'); for (const w of npc.wants) if (G.have(w.id)) G.npcSell(npc, w.id, 999); for (const g of [...npc.goods].sort((a, b) => game.goods[b.id].base - game.goods[a.id].base)) { const m = Math.min(g.qty, Math.floor((s.player.gold - 15) / G.npcPrice(npc, g)), G.cargoFree()); if (m > 0) G.npcBuy(npc, g.id, m); } t.drain(); } };
  if (q?.good === 'oysters' || q?.type === 'fish') { const n = G.addCargo(q.good || 'herring', q.qty || q.count, 0); G.questEvent('fish', n); }
  G.passDays(half); trade(c.region, career === 'trade' ? Math.max(2, Math.round(c.days / 1.7)) : meet);
  if (career === 'adventure') {
    const id = c.track?.startsWith('area:') ? c.track.slice(5) : q?.sight || (c.story ? ({ cliffs: 'dover', wreck: 'halcyon', beacon: 'lizard' })[c.id.split(':')[1]] : null); if (id) game.discoverAt(id);
    if (q?.type === 'survey') for (const p of q.points) G.questEvent('at', p); if (q?.type === 'rescue') G.questEvent('at', q.point);
    const near = game.sights.filter((x) => { const p = toWorld(x.lon, x.lat); return !s.discoveries[x.id] && Math.hypot(p.x - at.x, p.z - at.z) < 330; })[0]; if (near && rng() < 0.6) game.discoverAt(near.id); // something else on the way
  }
  if (c.career === 'battle') for (let i = 0; i < (q?.count || 1) && !s.flags.towed; i++) { G.rt.spawned = {}; G.rt.battle = null; const w = game.wantedNear(at)[0]; if (w) { duel(t, w.npc(), { aim: 0.42 }); t.drain(); } }
  t.drain(); if (s.mode === 'sea') G.passDays(half); else out.lost = true;
  if (!out.lost) game.arriveLondon(); t.panels.length = 0; s.pending = []; game.settle(game.settlePlan().map((l) => l.id)); t.drain();
  out.minutes = c.minutes; out.gold = s.player.gold;
  if (shop) {
    const next = SHIP_PATH[career].find((id) => game.ships[id].price > game.ships[s.ship.classId].price);
    if (next && game.shipLevelOk(next) && s.player.gold > game.ships[next].price - game.tradeIn() + 110) { if (game.buyShip(next).ok) { out.bought.push(next); const st = G.shipStats(); G.hire(Math.max(0, Math.ceil((career === 'battle' ? st.crewMax * 0.6 : st.crewMin * 1.3) - s.ship.crew))); } }
    const k = { adventure: 'sails', trade: 'hold', battle: 'guns' }[career]; if (G.upgradeCost(k) && !s.ship.upgrades[k] && s.player.gold > G.upgradeCost(k) + 110) { G.buyUpgrade(k); out.bought.push(k); }
  }
  return { ...out, end: s.player.gold };
}
