import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rig, memStore, tradeVoyage, duel } from './helpers.mjs';
import { createGame, SAVE_KEY } from '../js/game/game.js';
import { BOUNDS, toWorld } from '../js/core/geo.js';
import { STORY } from '../js/game/data/story.js';
import { PERKS } from '../js/game/data/careers.js';
import { REGIONS, VILLAINS, regionAt } from '../js/game/data/seas.js';
import { SEA_EVENTS } from '../js/game/data/events.js';
import { PEOPLE } from '../js/game/data/people.js';
import { SIGHTS, LANDINGS, FISHING } from '../js/game/data/sights.js';
import { SURVEYS } from '../js/game/data/commissions.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';

const MODELS = ['cliffs', 'stonehenge', 'arch', 'stack', 'castle', 'abbey', 'lighthouse', 'wreck', 'whale', 'seals', 'puffins', 'island', 'giant', 'ruin', 'sandbank', 'needles', 'causeway', 'tower', 'fossil', 'whirlpool'];
const spawn = (t, region, kind) => { const p = toWorld(...REGIONS[region].at); for (let i = 0; i < 4000; i++) { const n = t.game.spawnNpc(t.rng, p); if (n.kind === kind) return n; } throw new Error(`no ${kind} in ${region}`); };

test('contract: every method and field in the architecture document exists', () => {
  const { game } = rig(1);
  for (const m of ['hasSave', 'newGame', 'load', 'save', 'shipStats', 'seaTick', 'discoverAt', 'openLanding', 'fish', 'hailShip', 'battleStart', 'playerHit', 'npcHit', 'battleEnd', 'boardable', 'board', 'spawnNpc', 'arriveLondon', 'departLondon', 'openBuilding', 'talkTo', 'objective']) assert.equal(typeof game[m], 'function', m);
  for (const k of ['classId', 'name', 'maxHull', 'speed', 'turn', 'cargo', 'crewMax', 'crewMin', 'cannons', 'gunDamage', 'gunRange', 'reload']) assert.ok(game.shipStats()[k] !== undefined, k);
  assert.deepEqual(JSON.parse(JSON.stringify(game.state)), game.state, 'state is plain JSON');
  assert.ok(game.sights.length >= 24 && game.landings.length >= 8 && game.fishing.length >= 6 && game.cityFolk.length >= 12);
});

test('places are inside the world, use known models, and can be reached by water', async () => {
  await loadCoast(JSON.parse(readFileSync(new URL('../data/coast.json', import.meta.url))));
  const reach = (o) => { const p = toWorld(o.lon, o.lat); for (let r = 0; r <= o.radius; r += 4) for (let a = 0; a < 24; a++) if (shoreDist(p.x + Math.cos(a / 3.82) * r, p.z + Math.sin(a / 3.82) * r) > 6) return true; return false; };
  const ids = new Set();
  for (const o of [...SIGHTS, ...LANDINGS, ...FISHING]) {
    assert.ok(o.lon > BOUNDS.west && o.lon < BOUNDS.east && o.lat > BOUNDS.south && o.lat < BOUNDS.north, o.id);
    assert.ok(!ids.has(o.id), `duplicate ${o.id}`); ids.add(o.id);
    assert.ok(reach(o), `${o.id} has no water within its radius`);
  }
  for (const s of SIGHTS) { assert.ok(MODELS.includes(s.model), s.model); assert.ok(s.lore.length > 120, s.id); }
  for (const [k, v] of Object.entries(VILLAINS)) { const p = toWorld(...v.at); assert.ok(shoreDist(p.x, p.z) > 20, `${k} is ashore`); assert.equal(regionAt(p.x, p.z), v.region, k); }
  for (const [r, list] of Object.entries(SURVEYS)) for (const [n, lon, lat] of list) { const p = toWorld(lon, lat); assert.ok(shoreDist(p.x, p.z) > -20, `${n} (${r}) is ${shoreDist(p.x, p.z).toFixed(0)}`); }
  for (const [r, v] of Object.entries(REGIONS)) { const p = toWorld(...v.at); assert.equal(regionAt(p.x, p.z), r); assert.ok(shoreDist(p.x, p.z) > 40, r); }
});

test('save and load round trip, damaged saves, blocked storage', () => {
  const t = rig(2), { game, storage } = t;
  game.G.addGold(500); game.discoverAt('dover'); game.G.addCargo('wine', 5, 40); game.save(); t.drain();
  const snap = JSON.stringify(game.state), other = createGame({ storage });
  assert.ok(other.hasSave()); assert.ok(other.load()); assert.equal(JSON.stringify(other.state), snap);
  for (const bad of ['{', 'null', '[]', '{"v":99,"player":{},"ship":{}}', '{"v":1}']) {
    const g = createGame({ storage: memStore({ [SAVE_KEY]: bad }) });
    assert.equal(g.hasSave(), false, bad); assert.equal(g.load(), false, bad); assert.ok(g.state, 'still has a usable state');
  }
  const half = JSON.parse(snap); delete half.market; delete half.bank; half.ship.cargo.push({ id: 'unicorn', qty: 3 }); half.player.gold = 'NaN'; half.player.lvl.trade = 900; half.ship.classId = 'submarine';
  const g = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(half) }) });
  assert.ok(g.load()); assert.equal(g.state.ship.classId, 'balinger'); assert.equal(g.state.player.lvl.trade, 15); assert.ok(Number.isFinite(g.state.player.gold)); assert.ok(g.marketList().every((m) => m.sell > 0));
  const blocked = createGame({ storage: { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } } });
  blocked.newGame({ name: 'X' }); assert.ok(blocked.save()); assert.ok(blocked.load(), 'memory fallback');
  game.deleteSave(); game.save(); assert.equal(game.hasSave(), false, 'a deleted save is not written back when the page closes');
  game.newGame({ name: 'New' }); assert.ok(game.hasSave());
});

test('the story can be finished from start to end', () => {
  for (const seed of [3, 4, 5]) {
    const t = rig(seed), { game } = t, s = game.state, G = game.G; let guard = 0;
    while (s.story.step < STORY.length) {
      assert.ok(++guard < 80, `stuck at ${STORY[s.story.step].id}`);
      const st = STORY[s.story.step], o = game.objective(); assert.ok(o.text);
      if (st.id === 'trade') { const r = tradeVoyage(t, { met: 3, days: 4 }); if (!r.ok) { game.charity(); G.restNight(); } continue; }
      if (st.scene) { game.openBuilding(st.building); t.drain(); continue; }
      G.repair(); G.stockUp(10); let d = game.departLondon();
      if (!d.ok) { game.charity(); d = game.departLondon(); }
      assert.ok(d.ok, `${st.id}: ${d.reasons}`); s.mode = 'sea';
      if (st.villain) {
        // The story asks for a stronger ship by the last fight; earn it honestly first.
        if (st.villain === 'magpie') { s.mode = 'city'; let n = 0; while (s.ship.classId !== 'barque' && n++ < 40) { tradeVoyage(t, { regions: ['dover', 'channel', 'northsea'], met: 5, days: 7 }); const nx = { balinger: 'hoy', hoy: 'barque' }[s.ship.classId]; if (s.player.gold > 1.25 * (game.ships[nx].price - game.tradeIn())) { game.buyShip(nx); game.hire(18); } } assert.equal(s.ship.classId, 'barque'); G.repair(); }
        const p = toWorld(...VILLAINS[st.villain].at), npc = game.spawnNpc(t.rng, p);
        assert.equal(npc.villain, st.villain); assert.notEqual(game.spawnNpc(t.rng, p).villain, st.villain, 'no twins');
        duel(t, npc); t.drain(); if (s.flags.towed) { t.drain(); } G.rt.spawned = {}; if (s.mode === 'sea') game.arriveLondon(); t.drain(); continue;
      }
      if (st.target) { const id = SIGHTS.find((x) => x.lon === st.target.lon && x.lat === st.target.lat)?.id; assert.ok(id, st.id); assert.ok(game.discoverAt(id)); }
      t.drain(); game.arriveLondon(); t.drain();
    }
    assert.ok(s.flags.ending); assert.equal(s.bank.debt, 0); assert.match(game.objective().text, /Rutter/);
  }
});

test('trade pays, grows with level, and never turns into a money machine', () => {
  const stage = (ship, lvl, gold, regions, met) => { let sum = 0; const N = 24; for (let i = 0; i < N; i++) { const t = rig(100 + i), s = t.game.state; s.discoveries.dover = 1; s.player.lvl.trade = lvl; s.ship.classId = ship; s.ship.hull = 1e3; s.ship.hull = t.game.shipStats().maxHull; s.ship.crew = Math.round(t.game.shipStats().crewMin * 1.25); s.player.gold = gold; const r = tradeVoyage(t, { regions, met, days: 5 }); assert.ok(r.ok, r.reasons); sum += r.profit; } return Math.round(sum / N); };
  const early = stage('balinger', 1, 160, ['estuary', 'dover'], 3), mid = stage('hoy', 4, 1200, ['dover', 'channel'], 4), late = stage('flyboat', 8, 5000, ['channel', 'west', 'northsea'], 5), top = stage('galleon', 14, 15000, ['west', 'northsea', 'channel'], 6);
  console.log(`  profit per voyage: balinger L1 ${early}, hoy L4 ${mid}, flyboat L8 ${late}, galleon L14 ${top}`);
  assert.ok(early > 50 && early < 260, `early ${early}`); assert.ok(mid > early * 2 && mid < 1200, `mid ${mid}`); assert.ok(late > mid * 1.8 && late < 5000, `late ${late}`); assert.ok(top > late && top < 9000, `top ${top}`);
});

test('nothing in port makes money out of nothing', () => {
  for (let seed = 0; seed < 12; seed++) {
    const t = rig(seed), { game } = t, s = game.state, G = game.G; s.player.gold = 3000; s.ship.classId = 'flyboat'; s.player.lvl.trade = 15; s.ship.crew = 8;
    for (const day of Array(40).keys()) {
      for (const m of G.marketList().filter((x) => x.buy)) { const n = 10, before = s.player.gold; if (G.marketBuy(m.id, n).ok) { G.marketSell(m.id, n); assert.ok(s.player.gold < before, `${m.id} round trip`); } }
      for (const m of G.marketList().filter((x) => x.buy && x.trend < 0)) G.marketBuy(m.id, 8); // hoard the cheap, sell the dear
      for (const m of G.marketList().filter((x) => x.have && x.trend > 0)) G.marketSell(m.id, m.have);
      G.restNight(); assert.ok(day >= 0);
    }
    for (const c of [...s.ship.cargo]) G.marketSell(c.id, c.qty);
    t.drain(); assert.ok(s.player.gold < 3150, `speculation from bed made ${s.player.gold - 3000}`);
  }
  const t = rig(1), G = t.game.G, s = t.game.state; s.player.gold = 1000; G.deposit(1000); const n = G.borrow(200); assert.ok(n.ok); assert.equal(G.borrow(200).ok, false); G.repay(999); assert.ok(s.player.gold + s.bank.deposit <= 1000);
});

test('one merchant cannot be milked, and haggling is one try', () => {
  const t = rig(9), { game } = t, npc = spawn(t, 'dover', 'merchant'); game.state.player.gold = 1e5;
  const total = npc.goods.reduce((n, g) => n + g.qty, 0); for (let i = 0; i < 9; i++) for (const g of npc.goods) game.npcBuy(npc, g.id, 999);
  assert.ok(game.cargoUsed() <= game.shipStats().cargo && total < 200);
  assert.ok(game.haggle(npc, 'firm').ok); assert.equal(game.haggle(npc, 'firm').ok, false);
  for (const w of npc.wants) assert.ok(!npc.goods.some((g) => g.id === w.id), 'never buys what it sells');
});

test('battle: win rates by ship class', () => {
  const rate = (ship, lvl, tier) => { let w = 0, time = 0; const N = 60; for (let i = 0; i < N; i++) { const t = rig(i * 13 + tier), s = t.game.state; s.player.lvl.battle = lvl; s.ship.classId = ship; const st = t.game.shipStats(); s.ship.hull = st.maxHull; s.ship.crew = Math.round(st.crewMax * 0.72); s.mode = 'sea'; s.story.step = 99; const region = [0, 'estuary', 'northsea', 'irish', 'north'][tier]; s.quests.active = [{ id: 'x', type: 'hunt', region, tier, count: 9, have: 0, reward: {} }]; const r = duel(t, spawn(t, region, 'pirate')); w += r.win ? 1 : 0; time += r.time; } return { win: w / N, time: time / N }; };
  const table = {}; for (const [ship, lvl] of [['balinger', 1], ['pinnace', 4], ['barque', 7], ['race', 10], ['galleon', 13]]) table[ship] = [1, 2, 3, 4].map((x) => rate(ship, lvl, x));
  for (const [k, v] of Object.entries(table)) console.log(`  ${k.padEnd(9)} ${v.map((r, i) => `tier ${i + 1}: ${Math.round(r.win * 100)}% in ${Math.round(r.time)} s`).join(', ')}`);
  assert.ok(table.balinger[0].win > 0.85, 'the first ship beats a weak pirate'); assert.ok(table.balinger[2].win < 0.15, 'and not a strong one');
  assert.ok(table.pinnace[1].win > 0.8); assert.ok(table.barque[2].win > 0.8); assert.ok(table.race[3].win > 0.8);
});

test('losing is never the end', () => {
  const t = rig(11), { game } = t, s = game.state; s.player.gold = 0; game.departLondon(); s.mode = 'sea'; game.G.addCargo('wine', 6, 40);
  const npc = spawn({ ...t, game }, 'dover', 'merchant'); game.battleStart(npc);
  for (let i = 0; i < 200 && !s.flags.towed; i++) game.playerHit({ damage: 12 });
  assert.ok(s.flags.towed); game.battleEnd({ npc, result: 'lost' }); t.drain(); assert.equal(s.mode, 'city'); assert.ok(s.ship.hull > 0);
  for (const c of [...s.ship.cargo]) game.G.takeCargo(c.id, 99); s.player.gold = 0; s.ship.crew = 0; s.ship.food = 0; s.ship.water = 0; s.ship.hull = 5;
  assert.equal(game.departLondon().ok, false); assert.ok(game.canHaveCharity()); assert.ok(game.charity().ok); assert.ok(game.departLondon().ok, 'the parish always gets you to sea'); assert.ok(s.player.gold >= 40);
  for (const ship of Object.keys(game.ships)) { s.ship.classId = ship; Object.assign(s.ship, { crew: 0, food: 0, water: 0, hull: 1, cargo: [] }); s.player.gold = 0; assert.ok(game.charity().ok); assert.ok(game.departLondon().ok, ship); }
  s.mode = 'sea'; s.ship.food = s.ship.water = 0; for (let i = 0; i < 4000 && !s.flags.towed; i++) { game.seaTick(0.01, { x: 1900, z: 1500, sail: 1, weather: 'storm', windSpeed: 1 }); t.drain(); if (s.mode === 'city') break; }
  assert.equal(s.mode, 'city', 'a starving ship is brought home');
});

test('sea events come at most once in 45 seconds and every choice works', () => {
  const t = rig(21), { game } = t, s = game.state; game.departLondon(); s.mode = 'sea'; game.discoverAt('dover'); t.drain();
  const times = []; let day0 = s.day;
  for (let i = 0; i < 6000; i++) { s.ship.food = s.ship.water = 9; s.ship.hull = 90; s.ship.crew = 9; const last = game.G.rt.lastEvent; game.seaTick(0.004, { x: 2100, z: 1900, sail: 0.7, weather: 'clear', windSpeed: 0.6 }); if (game.G.rt.lastEvent !== last) times.push(s.day); t.drain((p) => Math.floor(t.rng() * p.choices.length)); }
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= 0.89); const every = ((s.day - day0) / times.length) * 50; console.log(`  one event every ${Math.round(every)} s`); assert.ok(every > 50 && every < 130);
  for (const e of SEA_EVENTS.filter((x) => x.panel)) for (let c = 0; c < e.panel.choices.length; c++) for (let k = 0; k < 6; k++) { const u = rig(k * 7 + c), G = u.game.G; u.game.state.player.gold = 300; G.addCargo('wine', 1, 1); G.eventPanel(e.panel); const p = u.panels.shift(); p.choices[c].run(); assert.ok(u.panels[0].text && !/undefined|NaN/.test(u.panels[0].text), e.id); u.drain(); }
});

test('landings, fishing, talk and every commission type', () => {
  for (let seed = 0; seed < 25; seed++) {
    const t = rig(seed), { game } = t, s = game.state; s.player.gold = 400; s.mode = 'sea';
    const any = (p) => { const ok = p.choices.map((c, i) => (c.disabled ? -1 : i)).filter((i) => i >= 0); return t.rng() < 0.3 ? p.choices.findIndex((c) => c.cancel) : ok[Math.floor(t.rng() * ok.length)]; };
    for (const l of game.landings) { game.openLanding(l.id); t.drain(any); } for (const f of game.fishing) { game.fish(f.id); t.drain(any); }
    s.mode = 'city'; for (const p of PEOPLE) for (let i = 0; i < 4; i++) { game.talkTo(p.id); t.drain(any); }
    assert.ok(s.player.gold >= 0 && Number.isFinite(s.player.gold)); assert.ok(game.cargoUsed() <= game.shipStats().cargo + 1); assert.equal(JSON.stringify(s).includes('null,null'), false);
  }
  const seen = new Set();
  for (let seed = 0; seed < 14; seed++) {
    const t = rig(seed + 50), { game } = t, s = game.state, G = game.G; for (const k of ['adventure', 'trade', 'battle']) s.player.lvl[k] = 1 + (seed % 10); s.story.step = 99; s.ship.classId = 'galleon'; s.ship.crew = 40;
    for (const guild of ['adventurers', 'merchants', 'admiralty']) for (let n = 0; n < 6; n++) {
      const board = game.commissions(guild); assert.ok(board.length >= 4, `${guild} has ${board.length}`); const r = game.acceptQuest(guild, board[n % board.length].id); assert.ok(r.ok); const q = r.quest; seen.add(q.type); game.trackQuest(q.id); assert.ok(game.objective().text);
      if (q.type === 'find') game.discoverAt(q.sight);
      if (q.type === 'deliver') { for (const c of [...s.ship.cargo]) G.takeCargo(c.id, 999); assert.equal(G.addCargo(q.good, q.qty, 5), q.qty); }
      if (q.type === 'fish') G.questEvent('fish', 50);
      if (q.type === 'survey') for (const p of q.points) G.questEvent('at', p);
      if (q.type === 'rescue') G.questEvent('at', q.point);
      if (q.type === 'hunt') for (let i = 0; i < q.count; i++) { let npc; const p = q.villain ? toWorld(...VILLAINS[q.villain].at) : toWorld(q.target.lon, q.target.lat); for (let k = 0; k < 3000; k++) { npc = game.spawnNpc(t.rng, p); if (q.villain ? npc.villain === q.villain : npc.kind === 'pirate' && !npc.villain) break; } assert.equal(npc.kind, 'pirate'); game.battleEnd({ npc, result: 'won' }); t.drain(); }
      t.drain(); const c = game.claimQuest(q.id); assert.ok(c.ok, `${q.type} ${q.title}`); t.drain();
    }
  }
  assert.deepEqual([...seen].sort(), ['deliver', 'find', 'fish', 'hunt', 'rescue', 'survey']);
});

test('careers: 15 levels, a perk each, and titles', () => {
  for (const c of Object.values(PERKS)) { assert.equal(c.length, 16); for (const p of c.slice(2)) assert.ok(p.name && p.text && Object.keys(p.fx).length); }
  const t = rig(1), { game } = t; game.G.addXp('trade', 1e6); assert.equal(game.state.player.lvl.trade, 15); game.G.addFame(5000); let n = 0; while (game.claimTitle().ok) n++; assert.equal(n, 7);
});

test('game code is free of the DOM and of three.js', () => {
  const dir = new URL('../js/game/', import.meta.url);
  for (const f of readdirSync(dir, { recursive: true }).filter((x) => String(x).endsWith('.js'))) { const src = readFileSync(new URL(String(f), dir), 'utf8'); assert.ok(!/from 'three|document\.|window\./.test(src), f); }
});
