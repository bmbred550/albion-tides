import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rig, memStore, tradeVoyage, duel, careerVoyage } from './helpers.mjs';
import { createGame, SAVE_KEY } from '../js/game/game.js';
import { BOUNDS, toWorld, chartOf, CHARTS } from '../js/core/geo.js';
import { STORY, LETTER } from '../js/game/data/story.js';
import { createBus } from '../js/core/bus.js';
import { PERKS } from '../js/game/data/careers.js';
import { REGIONS, VILLAINS, regionAt } from '../js/game/data/seas.js';
import { SEA_EVENTS } from '../js/game/data/events.js';
import { PEOPLE } from '../js/game/data/people.js';
import { SIGHTS, LANDINGS, WORLD_LANDINGS, FISHING } from '../js/game/data/sights.js';
import { SURVEYS } from '../js/game/data/commissions.js';
import { LEADS, SETS, SHORT } from '../js/game/data/lore.js';
import { DIVERSIONS } from '../js/game/data/diversions.js';
import { PIRATE_NAMES } from '../js/game/data/seas.js';
import { SKILLS, SKILL_IDS, PASTS, MATES, LEANS } from '../js/game/data/skills.js';
import { ADVENTURES } from '../js/game/data/adventures.js';
import { SECRETS } from '../js/game/data/secrets.js';
import { TUNE } from '../js/game/data/tuning.js';
import { WILDLIFE, monthsOf } from '../js/game/data/wildlife.js';
import { dayOf, dateOf, seasonOf, monthOf } from '../js/game/calendar.js';
import { createHelm } from '../js/world/helm.js';
import { LONDON } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { loadWays } from '../js/world/ways.js';
const coast = async () => { await loadCoast(JSON.parse(readFileSync(new URL('../data/coast-europe.json', import.meta.url)))); await loadWays(readFileSync(new URL('../data/ways-europe.bin', import.meta.url)), 'europe'); };

const MODELS = ['cliffs', 'stonehenge', 'arch', 'stack', 'castle', 'abbey', 'lighthouse', 'wreck', 'whale', 'seals', 'puffins', 'island', 'giant', 'ruin', 'sandbank', 'needles', 'causeway', 'tower', 'fossil', 'whirlpool', 'blunt', 'moated', 'boulder', 'spoonbills', 'drownedfort', 'sluice', 'lonetower'];
const spawn = (t, region, kind) => { const p = toWorld(...REGIONS[region].at); for (let i = 0; i < 4000; i++) { const n = t.game.spawnNpc(t.rng, p); if (n.kind === kind) return n; } throw new Error(`no ${kind} in ${region}`); };

test('contract: every method and field in the architecture document exists', () => {
  const { game } = rig(1);
  for (const m of ['hasSave', 'newGame', 'load', 'save', 'shipStats', 'seaTick', 'discoverAt', 'openLanding', 'fish', 'hailShip', 'battleStart', 'playerHit', 'npcHit', 'battleEnd', 'boardable', 'board', 'spawnNpc', 'arriveLondon', 'departLondon', 'openBuilding', 'talkTo', 'objective', 'wantedNear', 'searchAreas', 'spyHint', 'challenged', 'nextDiversion', 'openDiversion', 'raceEnd', 'strainSails', 'groundHull', 'sightRange', 'whereNext', 'settlePlan', 'settle']) assert.equal(typeof game[m], 'function', m);
  for (const k of ['classId', 'name', 'maxHull', 'speed', 'turn', 'cargo', 'crewMax', 'crewMin', 'cannons', 'gunDamage', 'gunRange', 'reload']) assert.ok(game.shipStats()[k] !== undefined, k);
  assert.deepEqual(JSON.parse(JSON.stringify(game.state)), game.state, 'state is plain JSON');
  assert.ok(game.sights.length >= 24 && game.landings.length >= 8 && game.fishing.length >= 6 && game.cityFolk.length >= 12);
});

test('places are inside the world, use known models, and can be reached by water', async () => {
  await coast();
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
  for (const [r, v] of Object.entries(REGIONS)) { const p = toWorld(...v.at); assert.equal(regionAt(p.x, p.z), r); assert.ok(shoreDist(p.x, p.z) > 40, r); for (const h of v.haunts) { const q = toWorld(...h); assert.ok(shoreDist(q.x, q.z) > 40, `${r} haunt ${h}`); assert.equal(regionAt(q.x, q.z), r, `${r} haunt ${h}`); } }
});

test('save and load round trip, damaged saves, blocked storage', () => {
  const t = rig(2), { game, storage } = t;
  game.G.addGold(500); game.discoverAt('dover'); game.G.addCargo('wine', 5, 40); game.save(); t.drain();
  game.state.flags.towed = null; const snap = JSON.stringify(game.state), other = createGame({ storage });
  assert.ok(other.hasSave()); assert.ok(other.load()); assert.equal(JSON.stringify(other.state), snap);
  for (const bad of ['{', 'null', '[]', '{"v":99,"player":{},"ship":{}}', '{"v":1}', '{"v":1,"player":{},"ship":{}}', '{"v":2}']) {
    const g = createGame({ storage: memStore({ [SAVE_KEY]: bad }) });
    assert.equal(g.hasSave(), false, bad); assert.equal(g.load(), false, bad); assert.ok(g.state, 'still has a usable state'); assert.ok(['old', 'unreadable'].includes(g.saveTrouble)); 
  }
  const half = JSON.parse(snap); delete half.market; delete half.bank; half.ship.cargo.push({ id: 'unicorn', qty: 3 }); half.player.gold = 'NaN'; half.player.lvl.trade = 900; half.ship.classId = 'submarine'; half.log = [null, 3, { day: 1, text: 'ok' }]; half.quests.board = { adventurers: [null, { type: 'survey' }], merchants: 7 }; half.quests.active = [{ type: 'hunt', id: 'q9', title: 'x', region: 'nowhere', reward: { gold: 1, xp: ['battle', 1] } }]; half.ship.upgrades = { wings: 9, sails: 99 }; half.areas = { atlantis: {}, beachy: { lon: 'x' } }; half.pending = [null, { type: 'prize' }]; half.flags.towed = { gold: 1 };
  const g = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(half) }) });
  assert.ok(g.load()); assert.equal(g.state.ship.classId, 'balinger'); assert.equal(g.state.player.lvl.trade, 15); assert.ok(Number.isFinite(g.state.player.gold)); assert.ok(g.marketList().every((m) => m.sell > 0)); assert.equal(g.state.log.length, 1); assert.equal(g.state.quests.active.length, 0); assert.deepEqual(g.state.ship.upgrades, { sails: 3, hull: 0, guns: 0, hold: 0 }); assert.equal(g.state.flags.towed, null, 'never invulnerable after a reload'); assert.ok(g.whereNext().cards.length >= 2);
  const blocked = createGame({ storage: { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } } });
  blocked.newGame({ name: 'X' }); assert.equal(blocked.save(), false, 'says so when nothing was written'); assert.equal(blocked.saveTrouble, 'blocked'); assert.ok(blocked.load(), 'memory fallback');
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
      assert.equal(o.person || null, st.scene ? st.scene.who : null, `${st.id}: the beacon stands on the person to speak to`);
      if (st.scene) { const p = game.cityFolk.find((q) => q.id === o.person); if (p && s.story.step % 2 === 0) game.talkTo(p.id); else game.openBuilding(st.building); assert.ok(t.panels.length, st.id); t.drain(); continue; } // in the street or at the door, it is the same talk
      G.repair(); G.stockUp(10); let d = game.departLondon();
      if (!d.ok) { game.charity(); d = game.departLondon(); }
      assert.ok(d.ok, `${st.id}: ${d.reasons}`); s.mode = 'sea';
      if (st.villain) {
        // The story asks for a stronger ship by the last fight; earn it honestly first.
        if (st.villain === 'magpie') { s.mode = 'city'; let n = 0; while (s.ship.classId !== 'barque' && n++ < 40) { tradeVoyage(t, { regions: ['dover', 'channel', 'northsea'], met: 5, days: 7 }); const nx = { balinger: 'hoy', hoy: 'barque' }[s.ship.classId]; if (s.player.gold > 1.25 * (game.ships[nx].price - game.tradeIn())) { game.buyShip(nx); game.hire(18); } } assert.equal(s.ship.classId, 'barque'); G.repair(); }
        const p = toWorld(...VILLAINS[st.villain].at), w = game.wantedNear(p).find((o) => o.key === st.villain), npc = w.npc();
        assert.equal(npc.villain, st.villain); assert.ok(!game.wantedNear(p).some((o) => o.key === st.villain), 'no twins');
        duel(t, npc); t.drain(); if (s.flags.towed) { t.drain(); } G.rt.spawned = {}; if (s.mode === 'sea') game.arriveLondon(); t.drain(); continue;
      }
      if (st.sight) assert.ok(game.discoverAt(st.sight));
      t.drain(); game.arriveLondon(); t.drain();
    }
    assert.ok(s.flags.ending); assert.equal(s.bank.debt, 0); assert.match(game.objective().text, /sights drawn/);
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
  const h = game.haggle(npc, 'firm'); assert.ok(h.ok); assert.ok(h.roll.die >= 1 && h.roll.die <= 20, 'the panel shows the die'); assert.equal(game.haggle(npc, 'firm').ok, false);
  for (const w of npc.wants) assert.ok(!npc.goods.some((g) => g.id === w.id), 'never buys what it sells');
});

test('battle: win rates by ship class', () => {
  const rate = (ship, lvl, tier) => { let w = 0, time = 0; const N = 60; for (let i = 0; i < N; i++) { const t = rig(i * 13 + tier), { game } = t, s = t.game.state; s.player.lvl.battle = lvl; s.ship.classId = ship; const st = t.game.shipStats(); s.ship.hull = st.maxHull; s.ship.crew = Math.round(st.crewMax * 0.72); s.mode = 'sea'; s.story.step = 99; const region = [0, 'estuary', 'northsea', 'irish', 'north'][tier]; const [lon, lat] = REGIONS[region].at; s.quests.active = [{ id: 'x', type: 'hunt', region, tier, count: 9, have: 0, reward: {}, target: { lon, lat } }]; const r = duel(t, game.wantedNear(toWorld(lon, lat))[0].npc()); w += r.win ? 1 : 0; time += r.time; } return { win: w / N, time: time / N }; };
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
  for (const e of SEA_EVENTS.filter((x) => x.panel)) for (let c = 0; c < e.panel.choices.length; c++) for (let k = 0; k < 6; k++) { const u = rig(k * 7 + c), G = u.game.G; u.game.state.player.gold = 300; G.addCargo('wine', 1, 1); Object.assign(u.game.state.captain.study, { nature: 40, globe: 40 }); G.eventPanel(e.panel); const p = u.panels.shift(); p.choices[c].run(); u.stand(); assert.ok(u.panels[0].text && !/undefined|NaN/.test(u.panels[0].text), e.id); u.drain(); }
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
      const board = game.commissions(guild); assert.ok(board.length >= TUNE.work.board[guild], `${guild} has ${board.length}`); const r = game.acceptQuest(guild, board[n % board.length].id); assert.ok(r.ok); const q = r.quest; seen.add(q.type); game.trackQuest(q.id); assert.ok(game.objective().text);
      if (q.type === 'find') game.discoverAt(q.sight);
      if (q.type === 'deliver') { for (const c of [...s.ship.cargo]) G.takeCargo(c.id, 999); assert.equal(G.addCargo(q.good, q.qty, 5), q.qty); }
      if (q.type === 'fish') G.questEvent('fish', 50);
      if (q.type === 'survey') for (const p of q.points) G.questEvent('at', p);
      if (q.type === 'rescue') G.questEvent('at', q.point);
      if (q.type === 'hunt') for (let i = 0; i < q.count; i++) { let npc; G.rt.spawned = {}; const p = q.villain ? toWorld(...VILLAINS[q.villain].at) : toWorld(q.target.lon, q.target.lat); npc = game.wantedNear(p).find((o) => (q.villain ? o.key === q.villain : o.key.includes(q.id)))?.npc(); assert.equal(npc.kind, 'pirate'); game.battleEnd({ npc, result: 'won' }); t.drain(); }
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
  for (const f of readdirSync(dir, { recursive: true }).filter((x) => String(x).endsWith('.js'))) { const src = readFileSync(new URL(String(f), dir), 'utf8'); assert.ok(!/from 'three|\b(document|window)\??\.[a-z_$]/i.test(src), f); }
});

// ---------------------------------------------------------------- version 0.2
const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
test('search areas always hold their sight, off centre, in water that a ship can reach', async () => {
  await coast();
  for (let seed = 0; seed < 25; seed++) {
    const { game } = rig(seed), G = game.G;
    for (const x of SIGHTS) {
      G.openArea(x.id); const a = game.searchAreas().find((o) => o.sight === x.id); assert.ok(a || game.state.known[x.id], x.id); if (!a) continue;
      const c = toWorld(a.lon, a.lat), p = toWorld(x.lon, x.lat), d = D(c, p);
      assert.ok(a.radius >= 150 && a.radius <= 250); assert.ok(d < a.radius * 0.8, `${x.id} inside`); assert.ok(d > a.radius * 0.3, `${x.id} not at the centre`);
      let wet = 0; for (let i = 0; i < 24; i++) for (const r of [0.3, 0.6, 0.9]) if (shoreDist(c.x + Math.cos(i / 3.82) * a.radius * r, c.z + Math.sin(i / 3.82) * a.radius * r) > 8) wet++;
      assert.ok(wet > (x.id === 'tilbury' ? 6 : 14), `${x.id} ring is ${wet} of 72 water`); assert.ok(a.hint);
    }
    assert.equal(game.chartMarks().filter((m) => m.kind === 'rumour').length, Object.keys(game.state.known).length, 'no exact marks for rumours');
  }
});

test('the spyglass says warmer and colder, and points in the end', () => {
  const { game } = rig(3); game.G.openArea('needles'); Object.assign(game.state.areas.needles, { lon: -1.62, lat: 50.655 }); const p = toWorld(-1.594, 50.662), at = (dx, dz) => ({ x: p.x + dx, z: p.z + dz });
  assert.equal(game.spyHint({ x: 0, z: 0 }), null); assert.ok(!/armer!|older/.test(game.spyHint(at(-120, 60)).text));
  assert.match(game.spyHint(at(-90, 40)).text, /Warmer/); assert.match(game.spyHint(at(-150, 60)).text, /Colder/); assert.match(game.spyHint(at(-80, 0)).text, /points east/);
  for (let i = 0; i < 40; i++) { const h = game.spyHint(at(i * 9 - 180, i * 5 - 100)); if (h) assert.ok(!/undefined|\. \./.test(h.text) && h.text.split(' ').length < 34, h.text); }
});

test('chains: every sight is reached from the opening ones, and every set can be finished', () => {
  const ids = new Set(SIGHTS.map((s) => s.id)); assert.ok(Object.keys(LEADS).length >= 12);
  for (const s of SIGHTS) { const n = s.short.split(' ').length; assert.ok(n >= 15 && n <= 32, `${s.id} ${n} words`); assert.ok(s.set, `${s.id} is in a set`); }
  const seen = new Set(), go = (id) => { while (id && !seen.has(id)) { assert.ok(ids.has(id)); seen.add(id); id = LEADS[id]?.[0]; } };
  ['tilbury', 'reculver', 'dover', 'halcyon', 'lizard'].forEach(go); assert.equal(seen.size, SIGHTS.length, `not led to: ${[...ids].filter((i) => !seen.has(i))}`);
  const t = rig(5), { game } = t, s = game.state, todo = ['tilbury', 'reculver', 'dover']; s.story.step = 7; let sets = 0; // play it through, following only the leads
  for (const id of ['halcyon', 'lizard']) { game.G.openArea(id, 'story'); todo.push(id); }
  while (todo.length) { const id = todo.shift(); if (s.discoveries[id]) continue; const gold = s.player.gold; assert.ok(game.discoverAt(id)); const p = t.panels.find((q) => q.type === 'discovery'); if (p.lead) { assert.ok(p.lead.text); assert.ok(s.areas[p.lead.to]); todo.push(p.lead.to); } if (p.set.done) { sets++; assert.ok(s.player.gold >= gold + 150); } t.drain(); }
  assert.equal(Object.keys(s.discoveries).length, SIGHTS.length); assert.equal(sets, SETS.filter((x) => x.sights.every((i) => ids.has(i))).length); assert.ok(game.sightRange() > 1.05); assert.equal(game.searchAreas().length, 0);
});

test('where next: adventures first, with one trade run and one hunt beside them, and all of it can be taken and followed', () => {
  for (let seed = 0; seed < 12; seed++) for (const step of [2, 3, 6, 9, 12]) {
    const t = rig(seed), { game } = t, s = game.state; s.story.step = step; if (step > 2) { game.discoverAt('dover'); t.drain(); } for (const k of ['adventure', 'trade', 'battle']) s.player.lvl[k] = 1 + (seed % 9);
    const { cards, side } = game.whereNext(); assert.ok(cards.length >= 1 && cards.length <= 3); assert.ok(side.length <= 2 && side.every((c) => c.career !== 'adventure')); assert.equal(new Set([...cards, ...side].map((c) => c.id)).size, cards.length + side.length); if (step > 3) assert.ok(cards.filter((c) => c.career === 'adventure').length >= 2);
    for (const c of [...cards, ...side]) { if (s.quests.active.length >= TUNE.work.active) s.quests.active = []; assert.ok(c.title && c.hook && Number.isFinite(c.pay) && (c.seek || (c.riskText && c.minutes >= 3 && c.days >= 1)), JSON.stringify(c)); assert.ok(!/undefined|NaN/.test(JSON.stringify(c)), JSON.stringify(c)); assert.ok(game.takeNext(c).ok); s.mode = 'sea'; const o = game.objective(); s.mode = 'city'; assert.ok(o.text && (o.target || c.story || c.seek || /sealed page|do not know when/i.test(o.title + o.text)), `${c.id} ${JSON.stringify(o)}`); assert.ok(game.objective().building); }
  }
  const t = rig(1), { game } = t, s = game.state; s.story.step = 99; for (const x of SIGHTS) { game.discoverAt(x.id); } t.drain(); const { cards, side } = game.whereNext(); assert.ok(cards.length >= 1 && side.length === 2, 'also when every sight is found');
});

test('pending choices survive a reload', () => {
  const t = rig(8), { game, storage } = t, s = game.state; game.openBuilding('harbour'); t.drain(); game.departLondon(); s.mode = 'sea'; t.drain();
  const npc = game.G.wantedNear.call(null, { x: 0, z: 0 })[0] || game.spawnNpc(t.rng, toWorld(1.3, 50.85)); Object.assign(npc, { kind: 'pirate', hostile: true, tier: 1, crew: 2, hull: 10, region: 'dover', gold: 60 });
  s.quests.active = [{ id: 'q99', type: 'hunt', title: 'Test', region: 'dover', count: 1, have: 0, tier: 1, target: { lon: 1.3, lat: 50.8 }, reward: { gold: 10, fame: 1, xp: ['battle', 1] } }];
  game.battleEnd({ npc, result: 'captured' }); assert.ok(s.quests.active[0].ready, 'the bounty counts before the panel is answered'); assert.ok(s.player.xp.battle > 0);
  const bus = createBus(), panels = [], again = createGame({ storage, bus }); bus.on('panel', (p) => panels.push(p)); assert.ok(again.load()); again.resume(); const prize = panels.find((p) => p.type === 'battle'); assert.ok(prize); const g0 = again.state.player.gold; prize.choices[0].run(); assert.ok(again.state.player.gold > g0); assert.equal(again.state.pending.length, 0);
  // towed home, then the page is closed before the button is pressed
  again.departLondon(); again.state.mode = 'sea'; again.playerHit({ damage: 1e4 }); assert.ok(again.state.flags.towed);
  const third = createGame({ storage }); assert.ok(third.load()); third.resume(); assert.equal(third.state.flags.towed, null); assert.equal(third.state.mode, 'city'); assert.ok(third.departLondon().ok || third.charity().ok); third.state.mode = 'sea'; const h = third.state.ship.hull; third.playerHit({ damage: 5 }); assert.ok(third.state.ship.hull < h, 'can be hit again');
});

test('pirates: one at a time for beginners, and every answer to a challenge works', () => {
  const p = toWorld(1.3, 50.85);
  for (let seed = 0; seed < 20; seed++) { const t = rig(seed), { game } = t; game.state.story.step = 99; let n = 0; for (let i = 0; i < 40; i++) if (game.spawnNpc(t.rng, p).kind === 'pirate') n++; assert.ok(n <= 1, `${n} at once`); }
  const moods = new Set(); for (let seed = 0; seed < 40; seed++) { const t = rig(seed), { game } = t; game.state.story.step = 99; game.state.player.gold = 200; const n = { ...spawn(t, 'dover', 'pirate') }; assert.ok(game.challenged(n)); assert.equal(game.challenged(n), false); const q = t.panels.shift(); q.choices[seed % 5].run(); t.drain(); moods.add(n.mood); if (n.mood === 'paid') assert.equal(n.hostile, false); } assert.deepEqual([...moods].sort(), ['fight', 'paid', 'run']);
  const ships = new Set(Object.values(VILLAINS).map((v) => v.ship)); for (const n of PIRATE_NAMES) assert.ok(!ships.has(n), n);
});

test('diversions: varied, answered in one choice, modest', () => {
  assert.ok(DIVERSIONS.length >= 10); const t = rig(4), { game } = t, s = game.state; s.story.step = 4; let tales = 0; const at = toWorld(1.3, 50.85), seen = new Set();
  const river = toWorld(0.5, 51.49), town = toWorld(0.15, 51.5);
  assert.equal(game.nextDiversion({ ...town, homeward: true }), null, 'none just before the quay');
  for (let i = 0; i < 120; i++) { s.day += 1; const d = game.nextDiversion({ ...(i % 3 ? at : river), heading: 0, homeward: i % 2 }); if (i % 3 === 0) assert.ok(DIVERSIONS.find((x) => x.id === d.id).river, d.id); else tales += d.id.startsWith('scene:'); assert.ok(d?.label); if (!d.id.startsWith('scene:')) seen.add(d.id); assert.equal(game.nextDiversion(at), null, 'not twice in a row'); }
  assert.equal(seen.size, DIVERSIONS.length); assert.ok(tales > 8, 'longer adventures turn up too');
  for (const d of DIVERSIONS) for (let c = 0; c < 2; c++) for (let k = 0; k < 6; k++) { const u = rig(k * 5 + c); u.game.state.player.gold = 100; u.game.openDiversion(d); const q = u.panels.shift(); assert.ok(q.choices.length >= 2); q.choices[c].run(); if (d.kind === 'race') u.game.raceEnd({ won: k % 2 }); else assert.ok(u.stand().text && !/undefined|NaN/.test(u.panels[0].text), d.id); u.drain(); const gain = u.game.state.player.gold - 100; assert.ok(gain <= 70 && gain >= -45, `${d.id} ${gain}`); assert.equal(u.game.state.pending.length, 0); }
});

test('the quay settles everything with one button, and keeps promised goods', () => {
  const t = rig(6), { game } = t, s = game.state, G = game.G; s.player.gold = 60; G.addCargo('wine', 8, 40); G.addCargo('salt', 5, 12); s.ship.hull = 60; s.ship.food = 1; game.discoverAt('dover'); t.drain();
  s.quests.active = [{ id: 'q1', type: 'deliver', good: 'wine', qty: 3, title: 'Wine', guild: 'merchants', reward: { gold: 200, fame: 1, xp: ['trade', 5] } }, { id: 'q2', type: 'deliver', good: 'salt', qty: 20, title: 'Salt', guild: 'merchants', reward: { gold: 200, fame: 1, xp: ['trade', 5] } }];
  const plan = game.settlePlan(), sum = plan.reduce((n, l) => n + l.gold, 0), r = game.settle(plan.map((l) => l.id)); assert.ok(r.did.length >= 5, r.did.join()); assert.ok(Math.abs(r.gold - sum) < 25, `${r.gold} for ${sum}`);
  assert.equal(G.have('salt'), 5, 'salt is promised'); assert.equal(G.have('wine'), 0); assert.ok(game.supplyDays().food > 9); assert.equal(Math.round(s.ship.hull), 100); assert.equal(game.settlePlan().length, 0, JSON.stringify(game.settlePlan()));
});

test('the quay suggests goods that fit the purse, the hold and the region', () => {
  for (let seed = 0; seed < 10; seed++) { const { game } = rig(seed); game.state.player.gold = 60 + seed * 90; for (const r of ['estuary', 'dover', 'northsea', 'channel', 'west']) { const l = game.loadAdvice(r), cost = l.reduce((n, x) => n + x.cost, 0); assert.ok(cost <= game.state.player.gold * 0.46 && l.reduce((n, x) => n + x.n, 0) <= game.cargoFree() * 0.36); for (const x of l) assert.ok(game.goods[x.id].wants.includes(r)); } }
});

test('small ships suffer in rough seas and are told so; canvas and keel wear', () => {
  const run = (cls) => { const t = rig(2), s = t.game.state; s.ship.classId = cls; s.ship.hull = t.game.shipStats().maxHull; s.mode = 'sea'; const at = toWorld(-4.9, 53.6); for (let i = 0; i < 100; i++) { s.ship.food = s.ship.water = 20; t.game.seaTick(0.04, { ...at, sail: 0.5, weather: 'clear', windSpeed: 0.5 }); } return { left: s.ship.hull / t.game.shipStats().maxHull, told: t.events.some(([n, d]) => n === 'toast' && /too rough/.test(d.text)) }; };
  const a = run('balinger'), b = run('barque'); assert.ok(a.told && !b.told); assert.ok(a.left < 0.8 && a.left > 0.24); assert.ok(b.left > 0.98);
  const t = rig(2), s = t.game.state; s.mode = 'sea'; t.game.strainSails(0.1); assert.ok(s.ship.sails < 0.95); const crew = s.ship.crew; t.game.groundHull(20); assert.equal(s.ship.crew, crew); t.game.groundHull(500); assert.ok(s.flags.towed); assert.ok(!/enemy/i.test(t.panels.at(-1).text));
});

test('pacing: upgrades, the first ship, and three careers that pay alike', () => {
  const V = 12, N = 20, res = {};
  for (const c of ['adventure', 'trade', 'battle']) { const gold = Array(V).fill(0), up = [], ship = []; let income = 0, minutes = 0;
    for (let i = 0; i < N; i++) { const t = rig(700 + i); t.game.openBuilding('harbour'); t.drain(); let u = 99, h = 99; for (let v = 0; v < V; v++) { const r = careerVoyage(t, c); assert.ok(!r.stuck, `${c} is stuck: ${r.stuck}`); gold[v] += r.gold / N; income += r.gold - r.start; minutes += r.minutes; if (r.bought.some((x) => /sails|hold|guns/.test(x))) u = Math.min(u, v + 1); if (r.bought.some((x) => t.game.ships[x])) h = Math.min(h, v + 1); } up.push(u); ship.push(h); }
    const med = (a) => a.sort((x, y) => x - y)[N >> 1]; res[c] = income / minutes; console.log(`  ${c.padEnd(9)} gold after voyages 1-6: ${gold.slice(0, 6).map(Math.round).join(', ')}; first upgrade voyage ${med(up)}, first ship voyage ${med(ship)}; ${res[c].toFixed(0)} crowns a minute`);
    assert.ok(gold[0] > 150 && gold[0] < 800, `${c} ${gold[0]}`); assert.ok(med(up) <= 3); assert.ok(med(ship) >= 3 && med(ship) <= 10, `${c} ship ${med(ship)}`); }
  const v = Object.values(res); assert.ok(Math.max(...v) / Math.min(...v) < 1.5, JSON.stringify(res));
});

test('the trade card keeps its promise, and the guild lends the money for it', () => {
  for (let seed = 0; seed < 12; seed++) {
    const t = rig(seed), { game } = t, s = game.state, G = game.G; s.story.step = 6; s.flags.voyages = 2; s.player.gold = 90; s.discoveries = { dover: 1, tilbury: 1 };
    const c = game.whereNext().side.find((x) => x.career === 'trade'); assert.ok(game.takeNext(c).ok); assert.ok(c.advance >= 100, `advance ${c.advance}`); assert.ok(game.departLondon().ok); s.mode = 'sea'; assert.equal(s.bank.advance, c.advance); assert.equal(s.player.gold, 90 + c.advance);
    const good = c.track.startsWith('trade:') ? c.track.split(':')[2] : s.quests.active[0].good, p = toWorld(c.target.lon, c.target.lat); if (good !== 'herring' && good !== 'oysters') { let n; for (let i = 0; i < 60; i++) { n = game.spawnNpc(t.rng, p); if (n.kind === 'merchant') break; } const line = n.goods.find((g) => g.id === good); assert.ok(line && line.price < game.goods[good].base * 0.66, `${good} in ${n.region}`); assert.ok(game.npcBuy(n, good, 3).ok); }
    game.arriveLondon(); t.panels.length = 0; const owed = s.bank.advance; game.settle(game.settlePlan().map((l) => l.id)); assert.ok(s.bank.advance < owed, 'paid back'); assert.ok(s.player.gold >= 0);
    if (s.bank.advance) { assert.equal(game.advanceFor(), 0, 'one at a time'); }
  }
});

test('one race, one result', () => {
  const t = rig(2), { game } = t, s = game.state; game.openDiversion({ id: 'widow' }); t.panels.shift().choices[1].run(); const xp = s.player.xp.adventure; game.raceEnd({ won: true }); for (let i = 0; i < 50; i++) game.raceEnd({ won: true }); assert.equal(s.player.xp.adventure, xp + 14);
  game.openDiversion({ id: 'widow' }); t.panels.shift().choices[1].run(); game.raceEnd({ won: true, cancelled: true }); assert.equal(s.player.xp.adventure, xp + 14, 'a race that never ran pays nothing');
});

test('words: the opening is short, and errands reach real people', () => {
  const n = (t) => t.split(/\s+/).length; assert.ok(n(LETTER.text.join(' ')) <= 50, `letter ${n(LETTER.text.join(' '))}`);
  for (const id of ['letter', 'guild']) { const w = n(STORY.find((x) => x.id === id).scene.pages.join(' ')); assert.ok(w <= 48, `${id} ${w}`); }
  const ids = new Set(PEOPLE.map((p) => p.id)); let errands = 0; for (const p of PEOPLE) if (p.favour?.to) { errands++; assert.ok(ids.has(p.favour.to) && p.favour.to !== p.id); const t = rig(1), s = t.game.state; t.game.talkTo(p.id); t.panels.length = 0; if (s.flags.favours?.[p.id] !== 'asked') continue; t.game.talkTo(p.favour.to); const c = t.panels.shift().choices.find((x) => x.label === p.favour.give); assert.ok(c, p.id); c.run(); assert.equal(s.flags.favours[p.id], 'done'); t.drain(); }
  assert.ok(errands >= 6);
});

/** Lets the helmsman steer from one place to another. Returns the seconds it took and how often she touched the ground. */
function steer(way, x, z, { near = 14, most = 4500 } = {}) {
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), first = way.aim(x, z), dt = 0.2; if (shoreDist(x, z) < 5) ({ x, z } = first); let head = Math.atan2(first.x - x, -(first.z - z)), n = 0, aground = 0;
  while (Math.hypot(way.x - x, way.z - z) > near && n++ < most) { const a = way.aim(x, z), e = wrap(Math.atan2(a.x - x, -(a.z - z)) - head); head += Math.max(-1, Math.min(1, e * 2.4)) * 0.5 * dt; const v = 22 * (1 - 0.6 * Math.min(1, Math.abs(e))); x += Math.sin(head) * v * dt; z -= Math.cos(head) * v * dt; if (shoreDist(x, z) < 0 && n > 60) aground++; }
  return { n, aground, there: n < most };
}
const EVERYWHERE = [...SIGHTS, ...LANDINGS, ...FISHING, ...WILDLIFE.flatMap((w) => w.haunts.map((h) => ({ ...h, id: w.id })))].filter((o) => chartOf(o.lon, o.lat).id === 'home');
test('the helmsman finds a way home by water from every place on the chart', async () => {
  await coast(); const helm = createHelm([]);
  for (const o of EVERYWHERE) {
    const { x, z } = toWorld(o.lon, o.lat); assert.ok(helm.home.left(x, z) < 20000, `${o.id} has no way home`);
    const r = steer(helm.home, x, z, { near: LONDON.dockRadius - 3 }); assert.ok(r.there, `${o.id} never arrives`); assert.ok(r.aground < 5, `${o.id} runs aground`);
  }
});
test('the helmsman sails to any point that is tapped, and lies off the coast when it is on land', async () => {
  await coast(); const helm = createHelm([]), L = toWorld(LONDON.lon, LONDON.lat);
  for (const o of EVERYWHERE.filter((_, i) => i % 4 === 0)) {
    const p = toWorld(o.lon, o.lat), way = helm.to(p.x, p.z, L); assert.ok(way, o.id); assert.ok(shoreDist(way.x, way.z) >= 5 || way === helm.home, `${o.id}: lies too near the shore`);
    assert.ok(Math.hypot(way.x - p.x, way.z - p.z) <= (o.radius || 60) + 30, `${o.id}: lies ${Math.round(Math.hypot(way.x - p.x, way.z - p.z))} away`);
    const r = steer(way, L.x, L.z); assert.ok(r.there, `${o.id} never arrives`); assert.ok(r.aground < 5, `${o.id} runs aground`);
    const line = way.path(L.x, L.z); assert.ok(line.length > 100 && line.length < 14000 && line.points.length > 5, `${o.id}: ${Math.round(line.length)}`);
  }
  const town = toWorld(-1.9, 52.48), land = helm.to(town.x, town.z); assert.ok(land && shoreDist(land.x, land.z) > 5, 'Birmingham is reached as nearly as a ship can');
  assert.ok(helm.to(L.x, L.z) === helm.home, 'London is London'); const up = toWorld(-0.6, 51.48); assert.ok(helm.to(up.x, up.z).x > 1012, 'nothing with a mast goes above the bridge');
});

test('a pilot never leaves a poor or hungry captain at sea', () => {
  const t = rig(3), { game } = t, s = game.state; s.mode = 'sea'; Object.assign(s.pos, toWorld(-5.7, 50)); s.player.gold = 3; s.ship.food = s.ship.water = 0;
  const q = game.pilotQuote(), crew = s.ship.crew; assert.ok(q.ok && q.fee === 3 && q.full > 3 && q.short); assert.ok(game.pilotHome().ok); assert.equal(s.player.gold, 0); assert.equal(s.ship.crew, crew);
});

test('calendar: months, seasons and one clock', () => {
  assert.deepEqual([dateOf(0).d, dateOf(0).month, dateOf(0).year], [1, 3, 1588]); assert.equal(dayOf(1588, 4), 30); assert.equal(dateOf(dayOf(1589, 1, 28)).d, 28);
  assert.deepEqual([0, 3, 6, 9, 11].map((m) => seasonOf(m)), ['Winter', 'Spring', 'Summer', 'Autumn', 'Winter']);
  assert.deepEqual([0, 3, 6, 9, 11].map((m) => seasonOf(m, true)), ['Summer', 'Autumn', 'Winter', 'Spring', 'Summer'], 'south of the line');
  const { game } = rig(2), d = game.state.day; for (let i = 0; i < 360; i++) game.cityTick(1); assert.ok(Math.abs(game.state.day - d - 1) < 1e-6);
});

test('wildlife keeps its seasons, lives in water a ship can reach, and there is always something about', async () => {
  await coast(); for (const c of Object.values(CHARTS)) { const n = WILDLIFE.filter((w) => w.haunts.some((h) => chartOf(h.lon, h.lat) === c)).length; assert.ok(n <= ({ home: 12, med: 5, indies: 8, africa: 7, zanj: 5, india: 6, spice: 5, cathay: 6, norumbega: 5, peru: 6, oceania: 6 }[c.id] ?? 4), `${c.id}: a small set`); }
  for (const w of WILDLIFE) { const n = w.short.split(' ').length; assert.ok(n >= 15 && n <= 32, `${w.id} ${n} words`); assert.ok(w.peak.every((m) => monthsOf(w).includes(m)), w.id); }
  const t = rig(4), { game } = t, s = game.state;
  for (let i = 0; i < 366; i++) { s.day = i + 0.9; const now = game.wildNow(); assert.ok(new Set(now.map((o) => o.id)).size >= 3, `day ${i}`); for (const o of now) { assert.ok(monthsOf(WILDLIFE.find((w) => w.id === o.id)).includes(monthOf(s.day))); let wet = false; for (let a = 0; a < 16 && !wet; a++) wet = shoreDist(o.x + Math.cos(a / 2.55) * 45, o.z + Math.sin(a / 2.55) * 45) > 8; assert.ok(wet || shoreDist(o.x, o.z) > 8, `${o.id} on day ${i}`); } }
  const at = (m) => { s.day = dayOf(1588, m, 10) + 0.5; return game.wildNow().map((o) => o.id); };
  assert.ok(at(7).includes('minke') && !at(11).includes('minke')); assert.ok(at(11).includes('brent') && !at(6).includes('brent')); assert.ok(at(5).includes('puffin') && !at(8).includes('puffin'));
});

test('wildlife: seen once, paid at the library, and waited for in lodgings without being told for what', () => {
  const t = rig(6), { game } = t, s = game.state; assert.ok(game.spotWild('porpoise')); assert.ok(!game.spotWild('porpoise')); const p = t.panels.find((q) => q.type === 'discovery'); assert.ok(p.kind === 'wild' && p.reward.report > 0); t.drain();
  assert.equal(game.unreported().length, 1); const g = s.player.gold; assert.ok(game.submitReports().ok); assert.ok(s.player.gold > g); assert.equal(game.unreported().length, 0);
  t.events.length = 0;
  s.player.gold = 5000; const plan = game.lodgePlans().find((x) => x.month === 9); assert.ok(plan); assert.ok(game.lodge(plan.id).ok); assert.equal(monthOf(s.day), 9); const said = JSON.stringify([game.lodgePlans(), t.events]); for (const w of WILDLIFE) assert.ok(!said.includes(w.name.toLowerCase()) && !said.includes(w.name), `${w.id} is given away`); s.player.gold = 0; assert.ok(!game.lodge('week').ok);
});

test('an old save keeps its whales', () => {
  const t = rig(8), st = memStore(), old = JSON.parse(JSON.stringify(t.game.state)); delete old.wild; delete old.captain.study; old.discoveries = { whales: 12, dover: 3 }; old.reported = { whales: 14 }; st.setItem(SAVE_KEY, JSON.stringify(old));
  const g = createGame({ bus: createBus(), storage: st }); assert.ok(g.load()); assert.equal(g.state.wild.minke, 12); assert.ok(!('whales' in g.state.discoveries)); assert.equal(g.unreported().filter((x) => x.id === 'minke').length, 0); assert.equal(g.tierOf('minke'), 2, 'what has been read is not forgotten'); assert.ok(g.study('globe').notes >= 1);
});

// ---------------------------------------------------------------- version 0.4: dice, tempers, adventures, sealed pages
test('dice: the odds shown are the odds thrown, and an advantage is worth having', () => {
  const t = rig(77), G = t.game.G, c = t.game.state.captain; c.skills.eyes = 3;
  for (const check of [{ skill: 'eyes', dc: 12 }, { skill: 'eyes', dc: 22 }, { skill: 'nerve', dc: 2 }, { skill: 'eyes', dc: 15, adv: 'A test' }]) {
    const o = G.odds(check); let win = 0; const N = 6000; for (let i = 0; i < N; i++) { const r = G.throwDie(check); assert.ok(r.die >= 1 && r.die <= 20); assert.equal(r.total, r.die + r.mod); win += r.ok; }
    assert.ok(Math.abs(win / N - o.p) < 0.025, `${check.dc}: ${win / N} for ${o.p}`); assert.equal(o.parts.reduce((n, p) => n + p.n, 0), o.mod);
  }
  assert.ok(G.odds({ skill: 'eyes', dc: 15, adv: 'x' }).p > G.odds({ skill: 'eyes', dc: 15 }).p + 0.15);
  assert.equal(G.odds({ skill: 'eyes', dc: 12 }).p, 0.6, '3 against 12 is a 9 or better');
});

test('fortune rolls again, a natural 1 pays for itself, and bad luck does not last', () => {
  const t = rig(5), G = t.game.G, c = t.game.state.captain; let rolls = 0, seq = [0.99, 0.0]; const real = G.rng; G.rng = () => seq[rolls++ % 2];
  let end = null; G.attempt({ title: 'x', icon: 'coin', check: { skill: 'eyes', dc: 12 }, settle: (r) => { end = r; return { text: 'done' }; } });
  const p = t.panels.shift(); assert.ok(p.open && !p.roll.ok); assert.equal(end, null, 'nothing has happened yet'); p.choices[0].run(); assert.equal(c.fortune, 1); assert.ok(end.ok); t.drain();
  G.rng = () => 0.99; c.fortune = 0; G.attempt({ title: 'x', check: { skill: 'eyes', dc: 12 }, settle: () => ({ text: 'no' }) }); assert.equal(c.fortune, 1, 'a natural 1'); assert.equal(c.bad, 1); t.drain();
  c.bad = 2; assert.ok(G.odds({ skill: 'eyes', dc: 12 }).parts.some((q) => q.label === 'Due some luck')); G.rng = real;
});

test('temper: three steps make a trait, and acting against it weighs on you', () => {
  const t = rig(6), G = t.game.G, c = t.game.state.captain; for (let i = 0; i < 3; i++) G.lean('bold'); assert.equal(c.traits.daring, 'bold'); assert.equal(G.skill('nerve').total, 2); assert.ok(t.panels.some((p) => p.type === 'trait')); t.drain();
  const f = c.fortune; t.game.state.day += 5; G.lean('bold'); assert.equal(c.fortune, f + 1); G.lean('bold'); assert.equal(c.fortune, f + 1, 'not every time');
  G.lean('careful'); assert.equal(c.uneasy, 1); assert.ok(G.odds({ skill: 'nerve', dc: 10 }).parts.some((p) => p.label === 'Uneasy')); t.game.discoverAt('dover'); assert.equal(c.uneasy, 0); t.drain();
  for (let i = 0; i < 12; i++) G.lean('careful'); assert.equal(c.traits.daring, 'careful'); t.drain();
  for (const L of Object.values(LEANS)) assert.ok(SKILLS[L.skill]);
});

test('a past, skill points and shipmates', () => {
  for (const id of Object.keys(PASTS)) { const t = rig(1), { game } = t; assert.ok(game.setPast(id)); assert.equal(game.setPast(id), false); assert.equal(Object.values(game.state.captain.skills).reduce((a, b) => a + b, 0), 3, id); }
  const t = rig(1), { game } = t, c = game.state.captain, G = game.G; assert.equal(c.points, 2); assert.ok(game.spendPoint('eyes')); assert.ok(game.spendPoint('eyes')); assert.equal(game.spendPoint('eyes'), false);
  G.addXp('trade', 1e6); t.drain(); assert.equal(c.points, 7, 'fourteen levels give seven points');
  assert.ok(game.canJoin('pip')); game.discoverAt('dover'); game.discoverAt('tilbury'); t.drain(); game.talkTo('pip'); t.drain(); assert.equal(game.canJoin('pip'), null); assert.ok(game.joinParty('pip')); assert.equal(G.skill('eyes').total, 4);
  for (let i = 0; i < 5; i++) { G.lean('curious'); G.lean('shrewd'); } t.drain(); assert.equal(c.mates.pip, 5); assert.equal(G.partyParts('eyes')[0].n, 3); for (let i = 0; i < 9; i++) G.lean('hard'); t.drain(); G.partyAshore(); assert.ok(!G.aboard('pip')); t.drain();
  for (const m of Object.values(MATES)) { assert.ok(LEANS[m.likes] && LEANS[m.dislikes] && SKILLS[m.skill]); }
});

test('a save from before there were dice goes on, with points for its levels', () => {
  const t = rig(8), { game, storage } = t; game.state.player.lvl = { adventure: 6, trade: 4, battle: 3 }; game.save(); const raw = JSON.parse(storage.getItem(SAVE_KEY)); delete raw.captain; delete raw.secrets;
  const g = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(raw) }) }); assert.ok(g.load()); assert.equal(g.state.captain.points, 2 + 5); assert.equal(g.state.captain.past, null); assert.equal(g.captainInfo().skills.length, SKILL_IDS.length);
  raw.captain = { past: 'wizard', skills: { eyes: 99, magic: 3 }, points: -4, fortune: 1e9, lean: { daring: 'x' }, traits: { daring: 'purple' }, mate: 'dragon', mates: { dragon: 2 }, scenes: {} }; raw.secrets = { ring: { clues: 44 }, moon: {} };
  const b = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(raw) }) }); assert.ok(b.load()); const c = b.state.captain; assert.deepEqual([c.past, c.skills.eyes, c.skills.magic, c.points, c.fortune, c.lean.daring, b.state.party.crew.length], [null, 6, undefined, 0, 5, 0, 0]); assert.deepEqual(Object.keys(b.state.secrets), ['ring']); assert.equal(b.state.secrets.ring.clues, 3);
});

test('adventures: every node can be reached, every choice leads on, and none is a dead end or a gold mine', () => {
  const words = (s) => s.split(/\s+/).length; let paths = 0;
  for (const a of ADVENTURES) {
    const reach = new Set(['start']), walk = (id) => { for (const c of a.nodes[id].choices) for (const o of [c.win, c.near, c.lose, c.out]) if (o?.go && !reach.has(o.go)) { assert.ok(a.nodes[o.go], `${a.id}: ${o.go}`); reach.add(o.go); walk(o.go); } }; walk('start'); assert.equal(reach.size, Object.keys(a.nodes).length, a.id);
    for (const [k, n] of Object.entries(a.nodes)) { assert.ok(n.choices.length >= 3, `${a.id}.${k}`); assert.ok(words(n.text) < 75, `${a.id}.${k} is long`); assert.ok(new Set(n.choices.map((c) => c.skill || c.label)).size >= 3, `${a.id}.${k}: three different ways`); assert.ok(n.choices.some((c) => !c.cost), 'one costs nothing');
      for (const m of Object.keys(n.say || {})) assert.ok(MATES[m]);
      for (const c of n.choices) { assert.ok(c.out || (c.win && c.lose && SKILLS[c.skill] && c.dc >= 8 && c.dc <= 16), `${a.id}: ${c.label}`); if (c.lean) assert.ok(LEANS[c.lean]); if (c.past) assert.ok(PASTS[c.past]); if (c.mate) assert.ok(MATES[c.mate]); } }
    if (a.place) assert.ok(WORLD_LANDINGS.some((l) => l.id === a.place), a.place);
  }
  for (let seed = 0; seed < 90; seed++) { const a = ADVENTURES[seed % ADVENTURES.length], t = rig(seed), { game } = t, s = game.state; s.mode = 'sea'; s.player.gold = 200; { const id = [null, 'pip', 'ned', 'kit', 'griet'][seed % 5]; s.party.crew = id ? [{ id, post: null, joined: 0, days: 0, hp: 8 }] : []; if (id) s.party.known[id] = 1; } let back = 0; game.openScene(a.id, () => back++);
    t.drain((p) => { paths++; assert.ok(!/undefined|NaN|object/.test(JSON.stringify([p.title, p.text, p.rewards])), JSON.stringify(p)); const ok = p.choices.map((c, i) => (c.disabled ? -1 : i)).filter((i) => i >= 0); return ok[Math.floor(t.rng() * ok.length)]; });
    assert.equal(back, 1, a.id); assert.ok(s.captain.scenes[a.id] != null); assert.equal(s.pending.length, 0); assert.ok(s.player.gold <= 400 && s.player.gold >= 100, `${a.id} ${s.player.gold}`); assert.equal(game.sceneAt(a.place || 'x'), null); assert.deepEqual(JSON.parse(JSON.stringify(s)), s); }
  assert.ok(paths > 200);
});

test('an adventure survives a reload in the middle', () => {
  const t = rig(3), { game, storage } = t; game.state.mode = 'sea'; game.openScene('coop'); const p = t.panels.shift(); game.state.player.gold = 50; p.choices[2].run(); t.panels.shift().choices[0].run(); assert.match(t.panels[0].text, /quiet/); game.save();
  const bus = createBus(), seen = []; bus.on('panel', (q) => seen.push(q)); const g = createGame({ bus, storage }); g.load(); g.G.resume(); assert.equal(seen.length, 1); assert.match(seen[0].text, /quiet/); assert.ok(seen[0].choices[0].check.parts.some((q) => q.label === 'A better mood'));
});

test('sealed pages: each can be met in its own season, hour and weather, by somebody, and never otherwise', async () => {
  await coast();
  for (const x of SECRETS) {
    const words = (s) => s.split(/\s+/).length; assert.equal(x.clues.length, 3); assert.equal(x.ways.length, 3); assert.equal(new Set(x.ways.map((w) => w.skill)).size, 3, x.id); assert.ok(words(x.short) >= 15 && words(x.short) <= 32, `${x.id} ${words(x.short)}`); assert.ok(x.lore.length > 200); assert.ok(x.dc <= 16);
    for (const w of x.ways) { assert.ok(SKILLS[w.skill] && w.win && w.lose); if (w.past) assert.ok(PASTS[w.past]); if (w.mate) assert.ok(MATES[w.mate]); if (w.lean) assert.ok(LEANS[w.lean]); }
    const at = toWorld(x.lon ?? -2, x.lat ?? 50.3); if (!x.anywhere) { let wet = 0; for (let i = 0; i < 24; i++) for (const r of [0.3, 0.6, 0.9]) wet += shoreDist(at.x + Math.cos(i / 3.82) * x.radius * r, at.z + Math.sin(i / 3.82) * x.radius * r) > 8; assert.ok(wet > 18, `${x.id} has ${wet} of 72 water`); }
    const t = rig(4), { game } = t, s = game.state, G = game.G; s.mode = 'sea'; const month = x.months ? x.months[1] : 5, h = x.hours ? (x.hours[0] + 1) % 24 : 12, right = dayOf(1589, month, 12) + h / 24;
    const now = (day, weather, p = at) => { s.day = day; G.rt.noticed = {}; G.rt.wx = { weather, wind: 0.6 }; return game.secretsNow(p).find((o) => o.id === x.id); };
    assert.ok(now(right, x.sky[0]), `${x.id} is there`); s.captain.skills.eyes = s.captain.skills.craft = 6; assert.ok(now(right, x.sky[0]).noticed, `${x.id} can be noticed`); s.captain.skills.eyes = s.captain.skills.craft = 0;
    if (x.months) { const off = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].find((m) => !x.months.includes(m)); assert.equal(now(dayOf(1589, off, 12) + h / 24, x.sky[0]), undefined, `${x.id} out of season`); }
    if (x.hours) assert.equal(now(dayOf(1589, month, 12) + ((x.hours[0] + 23) % 24) / 24, x.sky[0]), undefined, `${x.id} at the wrong hour`);
    if (x.sky.length < 5) assert.equal(now(right, ['clear', 'breeze', 'fog', 'rain', 'storm'].find((w) => !x.sky.includes(w))), undefined, `${x.id} in the wrong weather`);
    if (!x.anywhere) assert.equal(now(right, x.sky[0], toWorld(-4.6, 49.9)), undefined, `${x.id} elsewhere`);
    s.secrets[x.id] = { clues: 3 }; assert.ok(now(right, x.sky[0]).noticed || x.dc > 16, `${x.id}: the clues are enough for anybody`);
    let tries = 0; while (s.secrets[x.id].found == null) { assert.ok(++tries < 30); s.day = right; s.secrets[x.id].tried = null; game.openSecret(x.id); t.drain((p) => (p.type === 'event' && p.story ? tries % 3 : -1)); }
    assert.equal(game.unreported().filter((u) => u.id === x.id).length, 1); assert.equal(now(right, x.sky[0]), undefined, 'only once');
  }
});

test('the weather is kind to a captain who waits for a sealed page, and brings no storm unasked', () => {
  const t = rig(6), { game } = t, s = game.state; s.mode = 'sea'; s.secrets = { elmo: { clues: 3 }, bells: { clues: 3 } }; const G = game.G, at = (h, tracked, p = toWorld(-6, 50)) => { s.day = dayOf(1589, 5, 12) + h / 24; s.quests.tracked = tracked; G.rt.wx = { weather: 'clear', wind: 0.6 }; return game.weatherWish(p); };
  assert.equal(at(22, null), null); assert.equal(at(12, 'secret:elmo'), null); assert.equal(at(22, 'secret:elmo'), 'storm'); assert.equal(at(12, null, toWorld(1.72, 52.275)), 'rain');
});

test('the very first roll of a captain has two dice, and only that one', () => {
  const t = rig(9), { game } = t, c = game.state.captain; c.rolls = 0; assert.equal(game.odds({ skill: 'eyes', dc: 11 }).adv, 'Beginner\'s luck'); assert.equal(game.odds({ skill: 'eyes', dc: 11 }).p, 0.75);
  game.G.attempt({ title: 'x', icon: 'coin', check: { skill: 'eyes', dc: 11 }, settle: () => ({ text: '' }) }); t.stand(); assert.equal(c.rolls, 1); assert.equal(game.odds({ skill: 'eyes', dc: 11 }).adv, null);
});

test('clues come a piece at a time, and lead to a goal on the chart', () => {
  const t = rig(12), { game } = t, s = game.state, G = game.G, got = []; for (let i = 0; i < 30; i++) { const c = G.secretClue(); if (c) got.push(c); } assert.equal(got.length, SECRETS.length * 3); assert.equal(new Set(got).size, got.length); assert.equal(G.secretClue(), null);
  for (const p of game.rutter('wonders')) { assert.equal(p.name, undefined, 'the name stays hidden'); assert.ok(p.track); game.track(p.track); for (const mode of ['city', 'sea']) { s.mode = mode; const o = game.objective(); assert.ok(o.text && !/undefined/.test(o.text), o.text); if (mode === 'sea' && !p.def.anywhere) assert.ok(o.target); } }
  Object.assign(s.captain.study, { relics: 40, folk: 10 }); for (const id of ['dunwich', 'orford']) { s.discoveries[id] = 1; s.ident[id] = 1; } game.findSecret('ring'); assert.equal(game.rutter('wonders').find((p) => p.id === 'ring').name, 'The Ring of Trees'); t.drain();
});

test('shy creatures hide from a poor lookout and show themselves to a good one', () => {
  const t = rig(3), { game } = t, s = game.state, G = game.G; s.mode = 'sea'; s.day = dayOf(1588, 5, 10) + 0.5; G.rt.wx = { weather: 'breeze', wind: 0.8 };
  const shark = () => game.wildNow().find((w) => w.id === 'shark'); assert.ok(shark().hidden); assert.ok(!game.wildNow().find((w) => w.id === 'porpoise').hidden, 'the first one is easy');
  s.captain.skills.eyes = 6; assert.ok(!shark().hidden); s.captain.skills.eyes = 0; G.rt.noticed = {}; assert.ok(shark().hidden);
  let n = 0; while (shark().hidden) { assert.ok(++n < 40); G.rt.searched = {}; game.searchHidden({ key: shark().key, id: 'shark', wild: true }); t.drain(); } assert.equal(game.canSearch(shark().key), false, 'and then the lookout rests');
});
