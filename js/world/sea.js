/**
 * The sea scene: sailing, weather, sights, other ships, battle. See docs/ARCHITECTURE.md.
 * hudInfo() extras beyond the contract: windDir is the compass direction in radians the wind blows
 * TOWARD (0 = north, clockwise); windSpeed is 0.15..1.1 (0.5 light air, 0.8 breeze, 1 gale);
 * sail is 0..4; speed is in world units per second; region is a sea name; reload is 0..1 (1 = loaded) for the side
 * facing the enemy and reloadSides has both; battle is true while an enemy is engaged. targets[].kind is one of
 * merchant, pirate, villain, fisher, navy, london, sight (not yet discovered, has inRange), seen, landing, fishing, port, diversion, finish.
 * Ships looked at through the spyglass also carry known: true, flag, strength and label. Also in hudInfo(): windFavour, enemy
 * { bearing, dist, onScreen, side, inArc, inRange }, escape 0..1, gust 0..1, strain 0..1 (canvas in danger), race { you, rival, left } | null.
 */
import * as THREE from 'three';
import { knotsOf, toWorld, toGeo, WORLDS, chartAt, shutAt, worldAt, worldBox, northAt, portNear } from '../core/geo.js';
import { RIVERS, riverAt } from '../core/rivers.js';
import { loadCoast, getCoastPolygons, shoreDist, seaward, isLand, snapToShore } from './coast.js';
import { groundHeight, setCoves } from './land.js';
import { loadWays, haste, hullSpeed } from './ways.js';
import { createSky } from './sky.js';
import { createWater, wave, waveHeight } from './water.js';
import { waterMaps } from './water-look.js';
import { createTerrain } from './terrain.js';
import { buildShip } from './ship.js';
import { createFx } from './fx.js';
import { createFleet, float, polar } from './fleet.js';
import { createAim, ARC } from './aim.js';
import { createSpotting } from './spotting.js';
import { createDiversions } from './diversions.js';
import { createWildlife } from './wildlife.js';
import { relicGround, relicSpot } from './relics.js';
import { createSecrets } from './secrets.js';
import { createHelm } from './helm.js';
import { PORTS, buildPort } from './towns.js';
import { TOWN_VIEWS, SEA_CUE, SEA_OPEN } from './seas/index.js';
import { placeSight, buildSight, buildLanding, buildShoal } from './sights.js';
import { clamp, lerp, wrapAngle, smooth } from './noise.js';
import { CRUISE } from '../game/voyage.js';
import { TUNE } from '../game/data/tuning.js';
import { REGIONS, regionAt } from '../game/data/seas.js';
import { lowAt } from '../game/data/holland.js';
import { U, seaMaterial } from './shade.js';

const DAY = 0.02;                                 // days per real second
export const TUNING = {
  cruise: CRUISE,                                  // world speed = shipStats().speed x this when no enemy is near
  battle: 1.2,                                    // the same during a fight, so guns and helm matter
  sail: [0, 0.42, 0.66, 0.85, 1],
  hailRange: 45, boardRange: 26, edge: 90, view: 2300, dayPerSecond: DAY,
  quiet: 24,                                      // seconds without an event before something turns up
  spot: 2.5,                                      // seconds of the spyglass hold on a sight
  arrive: 13,                                     // how near a place the helmsman brings her before he furls the sails
  gust: 0.26, strainFrom: 0.75, halfTurn: 1.25, run: 1.1,
};

/** world: one of WORLDS (../core/geo.js). Each has a scene of its own; inside it a ship sails from one sea to the next without a break. */
export async function createSea(ctx, world = WORLDS.europe) {
  const { game, input, bus, quality } = ctx;
  await Promise.all([loadCoast(null, world.id), loadWays(null, world.id), waterMaps().ready]); const europe = world.id === 'europe', port = world.port, knot = knotsOf(world, TUNE.day.sea);   // against the calendar; a fight is sailed in slower time, and the log line knows it
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.6, 6500);
  const sky = createSky(scene, { quality, bus }), water = createWater(scene, { quality }), fx = createFx(scene, { quality });

  // ---------- places
  const home = toWorld(port.lon, port.lat), all = game.placesOn(world.id);
  /** Every harbour of this world that lets us in. The first one is home. */
  const docks = world.harbours.map((p) => ({ id: p.id, name: p.short, r: p.dockRadius, ...toWorld(p.lon, p.lat) })), alongside = (less = 0) => docks.find((d) => Math.hypot(d.x - pl.x, d.z - pl.z) < d.r - less) || null, hollandAt = europe ? docks[1] : null;
  const ports = (europe ? PORTS : []).map((p) => { const w = toWorld(p.lon, p.lat), s = snapToShore(w.x, w.z, -13); return { ...p, x: s.x, z: s.z, r: 36 * p.size, mesh: null, told: false }; });
  /**
   * Everything that is fixed on the coast, and what of it lies round the ship. A place is put on its shore when she first comes near:
   * to do it for all of Europe at once would take a phone too long. The lists below hold only what is near, and `gather` fills them.
   */
  const AROUND = 3200, WHERE = {
    sights: (s, w) => { const spot = placeSight(s); return { s, spot, x: spot.x, z: spot.z, gx: w.x, gz: w.z, r: s.radius || 45, built: null }; },
    landings: (l, w) => { const p = snapToShore(w.x, w.z, 6); return { l, x: p.x, z: p.z, gx: w.x, gz: w.z, r: Math.max(20, l.radius || 26), built: null }; },
    fishing: (f, w) => { const p = shoreDist(w.x, w.z) < 22 ? snapToShore(w.x, w.z, 26) : w; return { f, x: p.x, z: p.z, gx: w.x, gz: w.z, r: f.radius || 40, built: null }; },
    grounds: (r) => relicSpot(r),
  };
  const known = Object.fromEntries(Object.keys(WHERE).map((k) => [k, (k === 'grounds' ? relicGround(world) : all[k]).map((o) => ({ o, w: toWorld(o.lon, o.lat), at: null }))]));
  const sights = [], landings = [], fishing = [], grounds = [], lists = { sights, landings, fishing, grounds }, rocks = [], keepClear = [], coves = [], places = [];
  /** What she must find again on land and on the water, for one kind of place. */
  const VIEW = { sights: (s) => { s.build = () => { s.built = buildSight(s.s, s.spot, terrain.material); return s.built.object; }; }, landings: (l) => { l.build = () => buildLanding(l.l, terrain.material).mesh; }, fishing: (f) => { f.build = () => buildShoal(f.f).mesh; } };
  const towns = world.harbours.map((p, i) => ({ ...(p.id === 'london' ? { x: 1010, z: 1108 } : { x: docks[i].x, z: docks[i].z }), build: () => TOWN_VIEWS[p.id](terrain.material, p).mesh, mesh: null })); ports.forEach((p) => { p.build = () => buildPort(p, terrain.material).mesh; });
  const townGround = [...(europe ? [{ x: 1010, z: 1080, r: 92 }, { x: 1010, z: 1140, r: 60 }, { x: hollandAt.x, z: hollandAt.z + 40, r: 100 }] : []), ...docks.slice(europe ? 2 : 0).map((d) => ({ x: d.x, z: d.z, r: 105 })), ...ports.map((p) => ({ x: p.x, z: p.z, r: p.r + 8 }))];
  let gatherX = Infinity, gatherZ = 0;
  function gather(now = false) {
    if (!now && Math.hypot(pl.x - gatherX, pl.z - gatherZ) < 250) return false; gatherX = pl.x; gatherZ = pl.z;
    for (const [k, list] of Object.entries(lists)) { list.length = 0; for (const q of known[k]) if (Math.abs(q.w.x - pl.x) < AROUND && Math.abs(q.w.z - pl.z) < AROUND) { if (!q.at) { q.at = WHERE[k](q.o, q.w); VIEW[k]?.(q.at); } list.push(q.at); } }
    const fill = (list, ...from) => { list.length = 0; for (const f of from) list.push(...f); };
    fill(rocks, sights.filter((s) => s.spot.hit).map((s) => ({ x: s.x, z: s.z, r: s.spot.hit })));
    fill(keepClear, townGround, grounds, sights.filter((s) => shoreDist(s.x, s.z) < 0).map((s) => ({ x: s.x, z: s.z, r: 16 })), landings.map((l) => ({ x: l.x, z: l.z, r: 14 })));
    fill(coves, landings, sights.filter((q) => SEA_OPEN.includes(q.spot.model)), grounds.filter((q) => SEA_OPEN.includes(q.model))); setCoves(coves);   // cliffs open for a boat, and for what would be hidden on top of them
    const was = new Set(places); fill(places, towns, ports, sights, landings, fishing); for (const p of places) was.delete(p); for (const p of was) if (p.mesh) p.mesh.visible = false;
    return true;
  }
  const terrain = createTerrain(scene, { quality, keepClear });
  const REACH = quality.level === 'low' ? 1300 : 1700;
  function showPlaces(all) {
    let built = 0;
    for (const p of places) {
      const d = Math.hypot(p.x - pl.x, p.z - pl.z), on = d < REACH;
      if (on && !p.mesh && (all || !built)) { p.mesh = p.build(); scene.add(p.mesh); built++; }
      if (p.mesh) p.mesh.visible = on;
    }
  }
  // ---------- the player's ship
  const pl = { x: home.x, z: home.z, heading: Math.PI / 2, speed: 0, rudder: 0, sail: 1, half: 5, y: 0, pitch: 0, roll: 0, reload: [0, 0], hitCd: 0, stuck: 0 };
  let me = null, stats = game.shipStats(), statsIn = 0, artToken = 0;
  const wake = water.createWake();
  function dressShip() {
    if (me) { scene.remove(me.object); me.dispose(); }
    stats = game.shipStats(); const id = stats.classId;
    me = buildShip({ classId: id, flag: 'england', emblem: 'none', detail: 1, shadows: quality.shadows, fine: 2, heroDetail: true }); pl.half = me.half; scene.add(me.object);
    const token = ++artToken, ship = me;
    (async () => { const m = (id === 'balinger' && await ctx.art?.model?.('ship-small')) || await ctx.art?.model?.(`ship-${id}`); if (m && token === artToken) { ship.setVisual(m); return; } const h = await ctx.art?.model?.(`hull-${id}`); if (h && token === artToken) ship.setHull(h); })();
  }
  const fleet = createFleet({ scene, game, bus, quality, water, fx, player: pl, world }), aim = createAim(scene, water), spotting = createSpotting();
  const fun = createDiversions({ scene, game, bus, fx, material: terrain.material, quality, water, player: pl });
  const wild = createWildlife({ scene, game, material: terrain.material, player: pl, art: ctx.art }), secrets = createSecrets({ scene, game, material: terrain.material, player: pl, ship: () => me }), helm = ctx.helm = createHelm([], world);
  const seen = (s) => (s.wild ? s.o.seen || !s.awake || s.o.hidden : !!ctx.state.discoveries?.[s.s.id]), eachSight = function* () { yield* sights; yield* wild.list; };   // fixed places, then whatever lives here now
  const range = (s) => s.r * (Number(game.sightRange?.()) || 1);           // how far off a sight can be made out

  // ---------- runtime
  const wind = { dir: 0.9, speed: 0.5 }, cam = { yaw: 0, pitch: 0.27, dist: 28, idle: 9, heading: 0, x: 0, y: 0, z: 0, fov: 55, shake: 0, set: false, fight: 0, swing: 0 }, spy = { t: 0, sight: null, done: false, ship: null, far: null, back: 0, k: 0, name: '' };
  const g = { x: 0, z: 0 }, focus = new THREE.Vector3(), look = new THREE.Vector3();
  let active = false, over = false, pace = TUNING.cruise, fast = 1, time = 0, promptKey = null, act = null, slow = 0, sailCd = 0, edgeTold = false, oldExposure = 1, aspect = 1.6, night = 0, region = '', queue = [], broadHint = false, quiet = 0, askIn = 0, wantIn = 0, strainIn = 0, gustK = 0, strain = 0, homeD = 0, cue = null, cueIn = 0, overAt;   // overAt: the crossing whose waters she is in
  const met = new Set(), foeInfo = { bearing: 0, dist: 0, onScreen: false, side: 1, inArc: false, inRange: false };
  const event = () => { quiet = 0; };
  bus.on('panel', event); bus.on('dock', event);
  const E = worldBox(world), E0 = { x: E.x0, z: E.z0 }, E1 = { x: E.x1, z: E.z1 };
  bus.on('gameover', () => { if (!active) return; over = true; fx.clear(); queue.length = 0; });
  bus.on('shipchange', () => { if (active) dressShip(); });
  bus.on('shake', (v) => { if (active) cam.shake = Math.min(1.2, Math.max(cam.shake, +v || 0.4)); });
  const toast = (text, kind = 'info') => bus.emit('toast', { text, kind });

  function seaName(x, z) {
    const over = game.crossingAt?.({ x, z }); if (over) return over.name;
    const { lon, lat } = toGeo(x, z), river = riverAt(x, z); if (river) return RIVERS[river.id].name; if (world.id === 'indies' && Math.hypot(x - home.x, z - home.z) < 130) return 'Bay of Santiago'; for (const [i, d] of docks.entries()) if (world.harbours[i].water && Math.hypot(d.x - x, d.z - z) < 170) return world.harbours[i].water; if (chartAt(x, z).id !== 'home') return REGIONS[regionAt(x, z)].name;
    if (Math.hypot(x - home.x, z - home.z) < 60) return 'London River';
    if (Math.hypot(x - hollandAt.x, z - hollandAt.z) < 260 && lat < 52.47) return 'The IJ';
    if (lowAt(lon, lat) === 'zuider') return 'The Zuiderzee'; if (lon > 4.7 && lat > 53.05 && lat < 53.42) return 'The Wadden Sea'; if (lowAt(lon, lat)) return lat < 51.85 ? 'Coast of Zeeland' : 'Coast of Holland';
    if (lat > 51.35 && lat < 51.62 && lon > -0.2 && lon < 0.66) return 'River Thames';
    if (lat > 51.3 && lat < 51.95 && lon >= 0.66 && lon < 1.6) return 'Thames Estuary';
    if (lat > 50.8 && lat < 51.45 && lon > 0.95 && lon < 2.1) return 'Strait of Dover';
    if (lat > 50.68 && lat < 50.92 && lon > -1.62 && lon < -1.02 && shoreDist(x, z) < 60) return 'The Solent';
    if (lon < -2.4 && lon > -4 && lat > 55.8) return 'Firth of Forth'; if (lon > -2.2 && lat > 50.9) return 'North Sea';
    if (lat > 51 && lat < 51.8 && lon > -4.9 && lon < -2.2) return 'Bristol Channel';
    if (lat < 51 && lon > -5.3) return 'English Channel';
    if (lat > 52 && lat < 54.75 && lon < -2.5) return lon > -5 && lat < 52.95 && lat > 52.2 ? 'Cardigan Bay' : 'Irish Sea';
    if (lat >= 54.75 && lon < -2.5) return 'North Channel';
    if (lat >= 51.6 && lon < -5) return 'St George\'s Channel';
    return 'Celtic Sea';
  }

  // ---------- the helmsman sails to any place on the chart (bus: 'course' { to: { x, z, name, dock? } | 'london' (the first port of this world) | null }). dock: the id of a harbour, where she goes alongside
  // state.course remembers the place, so that she can sail on after a fight or a look round.
  const HOME = { x: home.x, z: home.z, name: port.short, home: !port.open }, onChart = (p) => !Number.isFinite(p?.x) || worldAt(p.x) === world;
  const reached = (c) => onChart(c) && (c.home ? alongside(-20)?.id === port.id : c.dock && alongside(-20)?.id === c.dock);
  let pilot = null, offer = 0; const aimAt = { x: 0, z: 0 };
  function letGo(text, kind = 'info', keep = true) { if (!pilot) return; if (!keep) ctx.state.course = null; else if (ctx.state.course) offer = 75; pilot = null; if (text) toast(text, kind); }
  bus.on('course', ({ to } = {}) => {
    if (!active || over) return; if (!to) { if (pilot) letGo('You have the wheel, Captain.'); else { ctx.state.course = null; offer = 0; } return; }
    if (!onChart(to)) { toast(`No helmsman can simply sail to ${to.name} from here.`, 'bad'); return; }
    const quay = docks.find((d) => d.id === to.dock), goal = to === 'london' || to.home ? HOME : quay ? { x: quay.x, z: quay.z, name: quay.name, dock: quay.id } : to, way = goal.home ? helm.home : helm.to(goal.x, goal.z, pl), left = way ? way.left(pl.x, pl.z) : Infinity;
    if (left === Infinity) { toast(`The helmsman can find no way to ${goal.name} from here.`, 'bad'); return; }
    if (!goal.home && !quay && Math.hypot(way.x - pl.x, way.z - pl.z) < TUNING.arrive) { toast(`You are there already: ${goal.name}.`, 'place'); return; }
    ctx.state.course = { x: goal.x, z: goal.z, name: goal.name, home: !!goal.home, dock: goal.dock }; offer = 0;
    pilot = { way, name: goal.name, home: !!goal.home, dock: goal.dock, steer: 0, in: 0, sailIn: 0, left }; setSail(Math.max(3, pl.sail)); toast(`The helmsman steers for ${goal.name}. Touch the wheel to take her back.`, 'good'); bus.emit('sfx', 'bell');
  });
  /** New rocks have come in sight. A way that was worked out without them is looked at again. */
  function mindRocks() {
    if (!helm.rocks(rocks.slice()) || !pilot) return; const { points } = pilot.way.path(pl.x, pl.z) || {}; if (!points) return;
    let bad = false; for (let i = 0, d = 0; i + 1 < points.length && d < AROUND && !bad; i++) { const [ax, az] = points[i], [bx, bz] = points[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; d += Math.sqrt(L); bad = rocks.some((r) => { const t = clamp(((r.x - ax) * dx + (r.z - az) * dz) / L, 0, 1); return Math.hypot(ax + dx * t - r.x, az + dz * t - r.z) < r.r + 9; }); }
    if (bad) pilot.way = (pilot.home ? helm.home : helm.to(pilot.way.x, pilot.way.z, pl)) || pilot.way;
  }
  function followCourse(dt) {
    const foe = fleet.nearestHostile(), { way } = pilot;
    if (Math.hypot(input.move.x, input.move.y) > 0.35) { letGo('You have the wheel, Captain.'); return; }
    if (foe && (foe.fought || foe.rt.challenged) && foe.rt.dist < 200) { letGo('An enemy! The helmsman gives you the wheel.', 'battle'); return; }
    if (fun.race) { letGo(null); return; }
    if (input.pressed('sailUp') || input.pressed('sailDown')) pilot.sailIn = 12;          // the captain's own choice of canvas stands for a while
    if ((pilot.in -= dt) <= 0) { pilot.in = 0.2; if (!way.aim(pl.x, pl.z, aimAt)) { letGo('The helmsman has lost his way. You have the wheel.', 'bad'); return; } pilot.left = way.left(pl.x, pl.z); }
    const off = wrapAngle(Math.atan2(aimAt.x - pl.x, -(aimAt.z - pl.z)) - pl.heading), gap = Math.hypot(way.x - pl.x, way.z - pl.z); pilot.steer = clamp(off * 2.4 - pl.rudder * 0.5, -1, 1);
    if ((pilot.sailIn -= dt) <= 0) { pilot.sailIn = 0.6; const tight = helm.depth(pl.x, pl.z) < 9 && pilot.left > 60, storm = wind.speed > 0.92; setSail(Math.abs(off) > 1.1 ? 1 : Math.abs(off) > 0.6 ? 2 : pilot.left < 90 || tight ? 2 : storm ? 2 : strain > 0.05 || wind.speed > TUNING.strainFrom ? 3 : 4); }
    if (pilot.home || pilot.dock) { if (alongside(3)?.id === (pilot.dock || port.id) && !spy.t) { pilot = null; ctx.state.course = null; over = true; bus.emit('dock'); } }
    else if (gap < TUNING.arrive) { const { name } = pilot; letGo(null, 'info', false); setSail(0); toast(`${name}. The sails are furled, Captain.`, 'place'); bus.emit('sfx', 'bell'); }
  }
  // ---------- sailing
  function setSail(n) { n = clamp(n, 0, 4); if (n === pl.sail) return; pl.sail = n; bus.emit('sfx', 'creak'); }
  function sail(dt) {
    if (pilot && !over) followCourse(dt); else if (offer > 0) offer -= dt;
    if (input.pressed('sailUp')) setSail(pl.sail + 1);
    if (input.pressed('sailDown')) setSail(pl.sail - 1);
    const my = input.move.y; if (Math.abs(my) > 0.62 && Math.abs(my) > Math.abs(input.move.x) * 0.8) { if ((sailCd -= dt) <= 0) { setSail(pl.sail + Math.sign(my)); sailCd = 0.55; } } else sailCd = 0;
    const hostile = fleet.nearestHostile(), hot = !over && hostile && (hostile.fought || hostile.mood === 'run' ? hostile.rt.dist < 260 : hostile.rt.dist < 135);
    pace = lerp(pace, hot ? TUNING.battle : TUNING.cruise, 1 - Math.exp(-dt / (hot ? 1.1 : 2.5)));
    fast = lerp(fast, hot || fun.race || spy.t || fleet.chased() || pl.sail < 3 ? 1 : haste(chartAt(pl.x, pl.z).swift || 1, shoreDist(pl.x, pl.z)), 1 - Math.exp(-dt / 2.2));   // with open water all round her she makes a long way short
    const vmax = stats.speed * pace * fast, off = Math.abs(wrapAngle(wind.dir + Math.PI - pl.heading));
    const drive = vmax * TUNING.sail[pl.sail] * polar(off) * (0.74 + 0.36 * wind.speed) * (1 + TUNING.gust * gustK) * (fleet.chased() ? TUNING.run : 1), goal = hullSpeed(drive * knot, TUNE.sea.hull) / knot;
    // a full press of canvas in a strong wind costs canvas
    const hard = pl.sail === 4 ? clamp((wind.speed + gustK * 0.08 - TUNING.strainFrom) / 0.25, 0, 1) * (off > 0.6 ? 1 : 0.4) : 0; strain = lerp(strain, hard, 1 - Math.exp(-dt * 2));
    if (hard > 0.02 && !over && (strainIn -= dt) <= 0) { strainIn = 1; game.strainSails?.(hard * 0.0045);   // a gale costs about a quarter of the canvas in a minute, a strong breeze a twentieth
      if (Math.random() < 0.25) bus.emit('sfx', 'creak'); }
    pl.speed = lerp(pl.speed, goal, 1 - Math.exp(-dt / (goal > pl.speed ? 2.2 : 2.8)));
    const steer = pilot ? pilot.steer : Math.abs(input.move.x) > 0.12 ? input.move.x : 0;
    pl.rudder = lerp(pl.rudder, steer, 1 - Math.exp(-dt * (steer ? 3.2 : 4.5)));
    pl.speed *= 1 - Math.abs(pl.rudder) * 0.10 * dt;
    pl.heading = wrapAngle(pl.heading + pl.rudder * stats.turn * (pl.sail === 2 ? TUNING.halfTurn : 1) * (0.42 + 0.58 * clamp(pl.speed / (stats.speed * 0.8), 0, 1)) * dt);
    pl.x += Math.sin(pl.heading) * pl.speed * dt; pl.z -= Math.cos(pl.heading) * pl.speed * dt;
    const flow = over ? null : game.currentHere?.(pl.x, pl.z); if (flow) { pl.x += flow.x * dt; pl.z += flow.z * dt; }   // a great river carries her down, or holds her back
    collide(dt); edges(dt);
  }
  function collide(dt) {
    pl.hitCd -= dt; lead.hit = 0; let touch = 0;
    for (let i = -1; i <= 1; i++) {
      const px = pl.x + Math.sin(pl.heading) * pl.half * 0.8 * i, pz = pl.z - Math.cos(pl.heading) * pl.half * 0.8 * i, d = shoreDist(px, pz), need = 2.6;
      if (d >= need) continue;
      seaward(px, pz, g); if (!g.x && !g.z) { g.x = home.x > px ? 1 : -1; }
      pl.x += g.x * Math.min(need - d, 6); pl.z += g.z * Math.min(need - d, 6); touch = Math.max(touch, 1); bump(g.x, g.z, dt, i);
    }
    for (const r of rocks) { const dx = pl.x - r.x, dz = pl.z - r.z, m = r.r + pl.half * 0.5, d = Math.hypot(dx, dz); if (d < m) { const l = d || 1; g.x = dx / l; g.z = dz / l; pl.x += g.x * (m - d); pl.z += g.z * (m - d); touch = 1; bump(g.x, g.z, dt, 1); } }
    // the bridge closes the river to anything with a mast
    if (europe && pl.x < 1012 && pl.x > 900 && Math.abs(pl.z - home.z) < 45) { pl.x += (1012 - pl.x); touch = 1; bump(1, 0, dt, 1); }
    pl.stuck = touch && pl.speed < 3 ? pl.stuck + dt : 0; if (!over) shallows(dt, touch);
    // aground: the crew warp the bow round, the way the helm says or else towards open water
    if (pl.stuck > 0.4 && Math.abs(input.move.x) > 0.3) pl.heading = wrapAngle(pl.heading + Math.sign(input.move.x) * dt * 1.6);
    else if (pl.stuck > 0.7 && pl.sail > 0 && europe && pl.x < 1030 && pl.x > 900 && Math.abs(pl.z - home.z) < 60) pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(Math.PI / 2 - pl.heading), -1, 1) * dt * 1.1); // under the bridge: down the river
    else if (pl.stuck > 0.7 && pl.sail > 0) { seaward(pl.x, pl.z, g, 14); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(Math.atan2(g.x, -g.z) - pl.heading), -1, 1) * dt * 1.1); }
  }
  /** What a captain notices of the bottom: the leadsman calls before it, and a slow grounding is felt, seen and said. */
  const lead = { told: 0, call: 0, foam: 0, hit: 0 };
  function shallows(dt, touch) {
    lead.told -= dt; lead.call -= dt; const fx0 = Math.sin(pl.heading), fz = -Math.cos(pl.heading);
    if (touch && lead.hit > 0.8) {
      if (lead.foam < time) { lead.foam = time + 0.45; const e = Math.random() < 0.5 ? -1 : 1; fx.splash(pl.x + fx0 * pl.half * 0.9 - fz * e, 0.3, pl.z + fz * pl.half * 0.9 + fx0 * e, 0.7); }
      if (lead.told <= 0) { lead.told = 14; lead.call = 20; if (lead.hit <= 6) { bus.emit('shake', 0.35); bus.emit('sfx', 'creak'); } toast(pilot ? 'She touches the bottom. The helmsman brings her off.' : lead.hit > 6 ? 'She strikes the shore, and it costs her some hull. Turn towards open water!' : 'She touches the bottom! Turn towards open water.', 'bad'); }
    } else if (!pilot && lead.call <= 0 && pl.speed > 2 && !docks.some((d) => Math.hypot(d.x - pl.x, d.z - pl.z) < d.r * 2.2)) {
      const far = pl.half + pl.speed * 2.2; if (shoreDist(pl.x + fx0 * far, pl.z + fz * far) < 2.6) { lead.call = 30; toast('The leadsman calls shallow water ahead!', 'bad'); }
    }
  }
  function bump(nx, nz, dt, where) {
    const fx0 = Math.sin(pl.heading), fz = -Math.cos(pl.heading), into = -(fx0 * nx + fz * nz) * pl.speed;     // speed towards the shore
    if (into <= 0) return; lead.hit = Math.max(lead.hit, into);
    if (into > 6 && pl.hitCd <= 0) {
      pl.hitCd = 2.2; bus.emit('shake', Math.min(0.9, into / 22)); bus.emit('sfx', 'hit'); fx.splash(pl.x + fx0 * pl.half * where, 0.4, pl.z + fz * pl.half * where, 1.2);
      const harm = Math.min(5, (into - 5) * 0.28); if (!over) { if (game.groundHull) game.groundHull(harm); else { game.playerHit({ damage: harm }); toast('She strikes the shore. Mind the lead line!', 'bad'); } }
    }
    // slide: lose the inward part and swing the bow along the shore
    const slip = Math.sqrt(Math.max(0, 1 - (into / Math.max(pl.speed, 0.01)) ** 2)); pl.speed *= lerp(1, 0.25 + 0.75 * slip, clamp(dt * 7, 0, 1));
    const tx = -nz, tz = nx, s = fx0 * tx + fz * tz >= 0 ? 1 : -1, along = Math.atan2(tx * s + nx * 0.25, -(tz * s + nz * 0.25)); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(along - pl.heading), -1, 1) * clamp(dt * 1.9, 0, 1));
  }
  function edges(dt) {
    if (over) return;
    const m = TUNING.edge; let dx = pl.x < E0.x + m ? 1 : pl.x > E1.x - m ? -1 : 0, dz = pl.z < E0.z + m ? 1 : pl.z > E1.z - m ? -1 : 0;
    if (world.polar) { const x = pl.x - world.x0, r = Math.hypot(x, pl.z) || 1, near = shutAt(world, pl.x + x / r * m, pl.z + pl.z / r * m); dx = near ? -x / r : 0; dz = near ? -pl.z / r : 0; }   // a round map: back towards the middle
    else if (shutAt(world, pl.x - m, pl.z - m)) { const c = world.corner; if (c.x - pl.x < c.z - pl.z) dx = 1; else dz = 1; }   // the corner that belongs to another map
    if (!dx && !dz) { if (world.polar ? Math.hypot(pl.x - world.x0, pl.z) < E1.x - world.x0 - m * 3 : pl.x > E0.x + m * 3 && pl.x < E1.x - m * 3 && pl.z > E0.z + m * 3 && pl.z < E1.z - m * 3) edgeTold = false; return; }
    if (!edgeTold) { edgeTold = true; const [c] = (game.crossings?.() || []).sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z)); toast(`Beyond here the chart is blank.${c ? ` Ships cross to ${c.toName} from ${c.name.replace(/^The /, 'the ')}, the blue mark on the chart.` : ' The helmsman brings her about.'}`, 'info'); }
    const want = Math.atan2(dx, -dz); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(want - pl.heading), -1, 1) * dt * 1.3);
    if (world.polar) { const x = pl.x - world.x0, r = Math.hypot(x, pl.z), most = E1.x - world.x0 - 6; if (r > most) { pl.x = world.x0 + x / r * most; pl.z *= most / r; } return; }
    if (shutAt(world, pl.x, pl.z)) { const c = world.corner; if (dx) pl.x = c.x; else pl.z = c.z; }
    pl.x = clamp(pl.x, E0.x + 6, E1.x - 6); pl.z = clamp(pl.z, E0.z + 6, E1.z - 6);
  }

  // ---------- guns
  function broadside() {
    if (over) return;
    if (!(stats.cannons > 0)) { toast('You have no guns to fire.', 'bad'); return; }
    let target = fleet.nearestHostile(); const range = stats.gunRange || 34;
    if (target && target.rt.dist > range * 1.6) target = null;
    if (!target) for (const n of fleet.ships) if (!n.done && n.hull > 0 && n.rt.dist < range && (!target || n.rt.dist < target.rt.dist)) target = n;
    let side = 1, bear = 0;
    if (target) { bear = Math.atan2(target.rt.x - pl.x, -(target.rt.z - pl.z)); side = wrapAngle(bear - pl.heading) >= 0 ? 1 : -1; } else side = pl.reload[1] <= pl.reload[0] ? 1 : -1;
    const si = side > 0 ? 1 : 0; if (pl.reload[si] > 0) { if (!broadHint) { broadHint = true; toast('Still reloading that side. Turn her and use the other guns.', 'info'); } return; }
    const off = target ? wrapAngle(bear - pl.heading - side * 1.571) : 0, aim = target && Math.abs(off) < ARC + 0.05 ? target : null, n = Math.max(1, Math.round(stats.cannons / 2)), guns = me.guns.filter((q) => q.side === side);
    pl.reload[si] = stats.reload; pl.kick = side * Math.min(0.11, 0.03 + n * 0.006);
    for (let i = 0; i < n; i++) queue.push({ in: i * Math.min(0.09, 0.7 / n) + Math.random() * 0.04, gun: guns[i % Math.max(1, guns.length)] || { x: side * 1.7, y: 1, z: (i - n / 2) * 0.8 }, side, aim, range, tight: pl.sail <= 2 ? 0.62 : 1, off: clamp(off, -0.5, 0.5) });
  }
  function shootQueue(dt) {
    for (let i = queue.length - 1; i >= 0; i--) {
      const q = queue[i]; if ((q.in -= dt) > 0) continue; queue.splice(i, 1);
      const c = Math.cos(pl.heading), n = Math.sin(pl.heading), s = me.scale, x = pl.x + (q.gun.x * c - q.gun.z * n) * s, z = pl.z + (q.gun.x * n + q.gun.z * c) * s, y = pl.y + q.gun.y * s; let tx, tz;
      if (q.aim) { const r = q.aim.rt, d = Math.min(r.dist, q.range * 1.12), k = d / Math.max(1, r.dist), T = d / 52, e = (0.05 + 0.0011 * d) * q.tight; tx = pl.x + (r.x - pl.x) * k + Math.sin(r.heading) * r.speed * T + (Math.random() - 0.5) * d * e * 2 + (x - pl.x) * 0.5; tz = pl.z + (r.z - pl.z) * k - Math.cos(r.heading) * r.speed * T + (Math.random() - 0.5) * d * e * 2 + (z - pl.z) * 0.5; }
      else { const a = pl.heading + q.side * 1.571 + q.off + (Math.random() - 0.5) * 0.08, d = q.range * (0.86 + Math.random() * 0.24); tx = pl.x + Math.sin(a) * d; tz = pl.z - Math.cos(a) * d; }
      fx.puff(x, y, z, c * q.side, n * q.side); fx.shoot(x, y, z, tx, tz, 'player', stats.gunDamage); bus.emit('sfx', 'cannon'); cam.shake = Math.max(cam.shake, 0.22);
    }
  }
  const strikes = (b, x, z, heading, half, beam, y) => { const dx = b.x - x, dz = b.z - z, s = Math.sin(heading), c = -Math.cos(heading), a = dx * s + dz * c, w = -dx * c + dz * s; return Math.abs(a) < half * 1.02 && Math.abs(w) < beam * 1.15 && b.y < y + 3.4; };
  function ballHits(b) {
    if (b.from === 'player') {
      for (const n of fleet.ships) { const r = n.rt; if (n.done || n.hull <= 0 || r.dist > 90) continue; if (strikes(b, r.x, r.z, r.heading, r.ship.half, r.ship.beam, r.y)) { fx.splinters(b.x, b.y, b.z); bus.emit('sfx', 'hit'); const was = n.fought; game.npcHit(n, { damage: b.damage }); if (!was) r.lost = 0; return true; } }
    } else if (strikes(b, pl.x, pl.z, pl.heading, me.half, me.beam, pl.y)) { fx.splinters(b.x, b.y, b.z); bus.emit('sfx', 'hit'); bus.emit('shake', 0.45); if (!over) game.playerHit({ damage: b.damage }); return true; }
    return !!(b.y < 4 && shoreDist(b.x, b.z) < -4 && groundHeight(b.x, b.z) > b.y && (fx.splinters(b.x, b.y, b.z), true));
  }

  // ---------- what can be done here
  const near = (p) => Math.min(Math.hypot(p.x - pl.x, p.z - pl.z), Math.hypot(p.gx - pl.x, p.gz - pl.z));
  /** Something is near that nobody aboard has made out yet: a sealed page, or a shy creature. */
  function unseen() {
    const s = secrets.unseen(); if (s && game.canSearch(s.o.key)) return { key: s.o.key, id: s.s.id };
    for (const e of wild.list) if (e.o.hidden && e.awake && !e.o.seen && near(e) < 135 && game.canSearch(e.o.key)) return { key: e.o.key, id: e.s.id, wild: true };
    return null;
  }
  function toCross() { letGo(null, 'info', false); Object.assign(ctx.state.pos, { x: pl.x, z: pl.z }); pl.speed *= 0.3; setSail(Math.min(1, pl.sail)); game.openOcean(); }
  /** She has come into the waters of a crossing: the question is asked once, unless she is only passing on the way to somewhere else. */
  function crossing() {
    const c = game.crossingAt?.(pl)?.id || null, was = overAt; if (c === was) return; if (!c || was === undefined) { overAt = c; return; }
    if (over || spy.t || spy.k > 0.4 || fleet.nearestHostile()?.rt.dist < 200 || !game.oceanGate(pl)) return;   // later, when it is quiet
    overAt = c; if (!pilot || game.crossingAt(pilot.way)?.id === c) toCross();
  }
  function findAction() {
    if (over) return null;
    let best = null, bd = 1e9;
    for (const n of fleet.ships) if (n.rt.dist < TUNING.boardRange && game.boardable(n) && n.rt.dist < bd) { best = n; bd = n.rt.dist; }
    if (best) return { key: `b${best.id}`, label: `Board the ${best.name}`, run: () => game.board(best) };
    const foe = fleet.nearestHostile(), fight = foe && foe.fought && foe.rt.dist < 160;
    const quay = alongside(); if (quay) return { key: 'dock', label: `Dock at ${quay.name}`, run: () => { over = true; bus.emit('dock'); } };
    if (fight) return null;
    const gate = game.oceanGate?.(pl); if (gate) return { key: 'ocean', label: gate, run: toCross };
    for (const s of eachSight()) if (!seen(s)) { const d = near(s); if (d < range(s) && d < bd) { best = s; bd = d; } }
    if (best) return { key: `s${best.s.id}`, label: 'Use the spyglass', run: () => startSpy(best) };
    const secret = secrets.ready(); if (secret) return { key: secret.o.key, label: secret.o.look, run: () => { pl.speed *= 0.3; setSail(Math.min(1, pl.sail)); game.openSecret(secret.s.id); } };
    if (fun.ready()) return { key: `d${fun.cur.d.id}`, label: fun.cur.d.label || 'Take a closer look', run: () => { if (fun.cur?.kind !== 'race') pl.speed *= 0.35; fun.open(); } };
    for (const l of landings) { const d = near(l); if (d < l.r && d < bd) { best = l; bd = d; } }
    if (best) return { key: `l${best.l.id}`, label: `Land at ${best.l.name}`, run: () => { pl.speed *= 0.2; setSail(Math.min(1, pl.sail)); game.openLanding(best.l.id); } };
    const lost = unseen(); if (lost) return { key: `q${lost.key}`, label: 'Search the water', run: () => game.searchHidden(lost) };
    for (const n of fleet.ships) if (!n.done && n.hull > 0 && n.rt.dist < TUNING.hailRange && n.rt.dist < bd) { best = n; bd = n.rt.dist; }
    if (best) return { key: `h${best.id}`, label: best.kind === 'pirate' ? `Parley with the ${best.name}` : `Hail the ${best.name}`, run: () => { best.rt.waitT = 8; if (best.kind === 'pirate' && best.hostile) best.rt.challenged = true; game.hailShip(best); } };
    for (const f of fishing) { const d = near(f); if (d < f.r && d < bd) { best = f; bd = d; } }
    if (best) return { key: `f${best.f.id}`, label: `Cast nets: ${best.f.name}`, run: () => { pl.speed *= 0.3; game.fish(best.f.id); } };
    return null;
  }
  const FLAGS = { black: 'the black flag', pirate: 'the black flag', england: 'the flag of England', flanders: 'the flag of Flanders', france: 'the French flag', denmark: 'the Danish flag', sweden: 'the Swedish flag', hansa: 'the flag of the Hansa', ireland: 'the Irish flag', scotland: 'the Scottish flag', portugal: 'the Portuguese flag', spain: 'the Spanish flag', dutch: 'Dutch colours', malay: 'a green and yellow flag, from the Malay ports', jawa: 'nine red and white stripes, from Java', siam: 'the flag of Siam', junk: 'a red flag with a golden sign, from China', japan: 'a white flag with a red sun', korea: 'a blue and white flag with a dragon', ryukyu: 'a purple flag with three golden drops, from the Lequios', proa: 'a long red pennant, from the Marianas', vaka: 'a plume of feathers on the sail, from the islands', lakatoi: 'feathers and shells on a sail like a crab\'s claw' };
  function strengthOf(n) { // guns and timber against ours
    if (!n.guns) return 'no guns'; const mine = Math.max(1, stats.cannons * stats.gunDamage) * Math.max(1, ctx.state.ship?.hull || stats.maxHull), q = n.guns * (n.gunDamage || 6) * n.hull / mine;
    return q < 0.5 ? 'much weaker than you' : q < 0.85 ? 'weaker than you' : q < 1.25 ? 'a fair match' : q < 2.2 ? 'stronger than you' : 'far stronger than you';
  }
  function startSpy(s) {
    spy.t = 0.001; spy.sight = s || null; spy.ship = spy.far = null; spy.done = false; bus.emit('sfx', 'click');
    if (!s) return;
    if (!s.mesh) { s.mesh = s.build(); scene.add(s.mesh); } s.mesh.visible = true; spotting.compose(s, pl, aspect); ctx.ui.setPrompt(null); promptKey = null; act = null;
    bus.emit('spotting', { id: s.s.id, name: game.nameOf(s.s.id) || s.s.name, seconds: TUNING.spot });
  }
  function shipInView() { // the ship nearest to where the captain is looking
    const face = cam.heading + cam.yaw; let best = null, bd = 0.34;
    for (const n of fleet.ships) { if (n.done || n.hull <= 0 || n.rt.dist > 650) continue; const a = Math.abs(wrapAngle(Math.atan2(n.rt.x - pl.x, -(n.rt.z - pl.z)) - face)) + n.rt.dist * 0.0002; if (a < bd) { bd = a; best = n; } } return best;
  }
  function spyglass(dt) {
    if (input.pressed('spyglass') && !spy.t && !over) {
      let best = null, bd = 1e9; for (const s of eachSight()) if (!seen(s)) { const d = near(s); if (d < range(s) * 1.1 && d < bd) { best = s; bd = d; } }
      const foe = fleet.nearestHostile(), busy = foe && foe.fought && foe.rt.dist < 160; if (busy) best = null;
      if (!best && !busy) { const page = secrets.ready(), lost = page ? null : unseen(); if (page) { game.openSecret(page.s.id); return; } if (lost) { game.searchHidden(lost); return; } }
      startSpy(best);
      if (!best) { // a ship in the direction of view, or a hint of something further off
        spy.ship = shipInView(); if (!spy.ship) {
          const face = cam.heading + cam.yaw; let fd = 1e9;
          for (const s of eachSight()) if (!seen(s)) { const d = near(s); if (d < Math.max(420, s.r * 6) && d < fd && Math.abs(wrapAngle(Math.atan2(s.x - pl.x, -(s.z - pl.z)) - face)) < 0.7) { spy.far = s; fd = d; } }
        }
      }
    }
    if (!spy.t) { spy.k = Math.max(0, spy.k - dt / 0.9); if (!spy.k) spy.sight = null; return; }
    spy.t += dt;
    if (spy.sight) {
      spy.k = Math.min(1, spy.k + dt / 1.15);
      if (spy.t > 0.45 && (input.pressed('tap') || input.pressed('interact') || input.pressed('spyglass') || input.pressed('fire'))) spy.t = Math.max(spy.t, TUNING.spot), spy.k = 1;
      if (spy.t >= TUNING.spot) { spy.t = 0; event(); const q = spy.sight; if (q.secret) game.findSecret(q.s.id); else if (q.wild) { q.o.seen = true; game.spotWild(q.s.id); } else game.discoverAt(q.s.id); }
      return;
    }
    if (!spy.done && spy.t > 0.9) {
      spy.done = true; const n = spy.ship;
      if (n) {
        const strong = (n.kind === 'pirate' && game.sizeUp?.(n)) || strengthOf(n); n.rt.known = { strength: strong, label: `${n.name}: ${FLAGS[n.flag] || 'a strange flag'}, ${n.guns ? `${n.guns} guns, ${strong}` : strong}` }; toast(`${n.captain ? `${n.captain} of the ` : 'The '}${n.rt.known.label}.`, n.hostile ? 'battle' : 'info');
      } else {
        const hint = game.spyHint?.({ x: pl.x, z: pl.z });
        if (hint?.text) toast(hint.text, 'info');
        else if (spy.far) { const b = Math.atan2(spy.far.x - pl.x, -(spy.far.z - pl.z)), c = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((b + 6.283) % 6.283) / 0.7854) % 8]; toast(`Something stands out to the ${c}. Sail closer.`, 'info'); } else toast('Water, sky and one gull with opinions.', 'info');
      }
    }
    if (spy.t > 2.1) { spy.t = 0; spy.ship = spy.far = null; }
  }

  // ---------- camera
  function battleFoe() { const f = over ? null : fleet.nearestHostile(); return f && (f.fought ? f.rt.dist < 230 : (f.rt.challenged || f.mood === 'run') && f.rt.dist < 170) ? f : null; }
  function moveCamera(dt) {
    const zoomed = spy.t > 0 && !spy.sight, foe = battleFoe(), pin = aspect < 0.8 ? 1.42 : aspect < 1.2 ? 1.15 : 1, vf = Math.tan((aspect < 0.8 ? 64 : 55) * Math.PI / 360), hf = Math.atan(vf * aspect);
    if (input.look.dx || input.look.dy) { cam.yaw = wrapAngle(cam.yaw - input.look.dx * 0.0052); cam.pitch = clamp(cam.pitch + input.look.dy * 0.0038, -0.95, 1.25); cam.idle = 0; } else cam.idle += dt;
    if (input.zoom) cam.dist = clamp(cam.dist * Math.exp(input.zoom * 0.0011), 17, 95);
    if (input.pressed('camera')) { cam.yaw = 0; cam.pitch = 0.27; cam.dist = 28; }
    if (foe && cam.idle > 2.4) {                                  // keep the enemy in the frame, by turning no more than that takes
      const D = cam.dist * (me.half / 5.3) * pin * 1.35, d = Math.max(12, foe.rt.dist), rel = wrapAngle(Math.atan2(foe.rt.x - pl.x, -(foe.rt.z - pl.z)) - cam.heading), A = Math.min(1.25, hf * 1.3), slack = Math.min(Math.PI, A + (D * Math.sin(A) >= d ? 9 : Math.asin(D * Math.sin(A) / d)));
      const like = Math.abs(rel) > 2.5 ? cam.yaw : Math.sign(rel) * Math.min(0.785, Math.abs(rel) * 0.6), want = rel + clamp(wrapAngle(like - rel), -slack, slack), k = 1 - Math.exp(-dt * 2.6 * Math.min(1, (cam.idle - 2.4) * 1.5));
      cam.yaw = wrapAngle(cam.yaw + clamp(wrapAngle(want - cam.yaw) * k, -dt * 2.2, dt * 2.2)); cam.pitch = lerp(cam.pitch, 0.3, k * 0.4);
    } else if (cam.idle > (cam.pitch < 0 ? 9 : 3.2) && pl.speed > 2) { const k = 1 - Math.exp(-dt * 0.9); cam.yaw = lerp(cam.yaw, 0, k); cam.pitch = lerp(cam.pitch, 0.27, k * 0.5); }
    cam.fight = lerp(cam.fight, foe ? 1 : 0, 1 - Math.exp(-dt * (foe ? 1.8 : 0.9)));
    cam.heading = wrapAngle(cam.heading + wrapAngle(pl.heading - cam.heading) * (1 - Math.exp(-dt * 2.1)));
    let face = cam.heading + cam.yaw, dist = cam.dist * (me.half / 5.3) * pin * (1 + 0.35 * cam.fight), pitch = Math.max(0.045, cam.pitch);
    const ty = me.height * 0.42 + pl.y * 0.5; let cx = pl.x - Math.sin(face) * Math.cos(pitch) * dist, cz = pl.z + Math.cos(face) * Math.cos(pitch) * dist, cy = ty + Math.sin(pitch) * dist;
    // between steep walls the camera comes nearer instead of climbing the cliff behind the ship
    { let q = 1; const over = (u) => groundHeight(pl.x + (cx - pl.x) * u, pl.z + (cz - pl.z) * u) + 3.5 - (ty + (cy - ty) * u); if (shoreDist(cx, cz) < 6 && over(1) > 5) while (q > 0.4 && over(q) > 2) q -= 0.1; cam.near = cam.set ? lerp(cam.near ?? 1, q, 1 - Math.exp(-dt * 3)) : q; if (cam.near < 0.995) { cx = pl.x + (cx - pl.x) * cam.near; cz = pl.z + (cz - pl.z) * cam.near; cy = ty + (cy - ty) * Math.max(0.75, cam.near); } }
    cy = Math.max(cy, waveHeight(cx, cz, time) + 1.6); if (shoreDist(cx, cz) < 6) cy = Math.max(cy, groundHeight(cx, cz) + 3.5, groundHeight((cx + pl.x) / 2, (cz + pl.z) / 2) + 2.5);
    const k = cam.set ? 1 - Math.exp(-dt * 9) : 1; cam.set = true; cam.y = lerp(cam.y || cy, cy, k); cam.shake *= Math.exp(-dt * 4.5);
    camera.position.set(cx, k === 1 ? cy : cam.y, cz); if (k === 1) cam.y = cy;
    look.set(pl.x + Math.sin(cam.heading) * 5, ty + 0.6, pl.z - Math.cos(cam.heading) * 5);
    if (foe) { const a = wrapAngle(Math.atan2(foe.rt.x - cx, -(foe.rt.z - cz)) - face); cam.swing = lerp(cam.swing, clamp(a * 0.52, -hf * 0.8, hf * 0.8), 1 - Math.exp(-dt * 4)); } else cam.swing *= Math.exp(-dt * 2);
    if (Math.abs(cam.swing) > 0.002) { const a = face + cam.swing, L = Math.hypot(look.x - cx, look.z - cz); V1.set(cx + Math.sin(a) * L, look.y, cz - Math.cos(a) * L); look.lerp(V1, Math.max(cam.fight, 0.2)); }
    if (aspect > 1.2) look.y += 3.2 * cam.fight;                       // clear of the cards along the top
    if (cam.pitch < 0.045) { const L = Math.hypot(look.x - cx, look.z - cz); look.y = camera.position.y + Math.tan(Math.min(1.35, Math.atan2(look.y - camera.position.y, L) + 0.045 - cam.pitch)) * L; } // up at the sky
    let fov = aspect < 0.8 ? 64 : 55;
    if (zoomed) { // through the glass, from the masthead
      const e = smooth(0, 0.5, spy.t) * smooth(2.1, 1.75, spy.t), top = me.height * 0.75, at = spy.ship ? spy.ship.rt : spy.far, aimX = at ? at.x : pl.x + Math.sin(face) * 300, aimZ = at ? at.z : pl.z - Math.cos(face) * 300;
      camera.position.lerp(V1.set(pl.x + Math.sin(face) * 3, top + pl.y, pl.z - Math.cos(face) * 3), e);
      const ay = spy.ship ? 6 : spy.far && isLand(aimX, aimZ) ? Math.max(4, groundHeight(aimX, aimZ) * 0.7 + 4) : 5; look.lerp(V1.set(aimX, ay, aimZ), e);
      const dd = Math.hypot(aimX - pl.x, aimZ - pl.z); fov = lerp(fov, clamp(Math.atan((spy.ship ? 13 : 24) / Math.min(1, aspect * 1.2) / Math.max(20, dd)) * 114.6, 7, 52), e);
    }
    if (spy.k > 0 && spy.sight) fov = spotting.apply(camera, look, smooth(0, 1, spy.k), spy.t, fov);
    camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix();
    if (cam.shake > 0.01) { const s = cam.shake * 0.9; camera.position.x += Math.sin(time * 61) * s * 0.5; camera.position.y += Math.sin(time * 73 + 1) * s * 0.5; look.x += Math.sin(time * 57 + 2) * s * 0.4; look.y += Math.sin(time * 67) * s * 0.4; }
    { const q = 0.1 * (1 - spy.k); camera.up.set(Math.sin(pl.roll) * q * Math.cos(face - pl.heading), 1, Math.sin(pl.roll) * q * Math.sin(face - pl.heading)); } camera.lookAt(look); camera.updateMatrixWorld();
  }
  const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), raceInfo = { you: 0, rival: 0, left: 0 };

  // ---------- HUD
  const hud = { x: 0, z: 0, heading: 0, speed: 0, sail: 1, windDir: 0, windSpeed: 0, windFavour: 0, north: 0, gust: 0, strain: 0, enemy: null, escape: 0, race: null, weather: 'clear', region: '', targets: [], coast: null, battle: false, reload: 1, reloadSides: { port: 1, starboard: 1 }, camera: 0 }, pool = [];
  function targets() {
    const T = hud.targets; T.length = 0; let n = 0;
    const put = (kind, name, x, z, hull01, id, extra) => { const o = pool[n] ||= {}; n++; o.kind = kind; o.name = name; o.x = x; o.z = z; o.hull01 = hull01; o.id = id; o.hostile = extra === true; o.known = false; o.label = o.flag = o.strength = undefined; o.inRange = o.radius = undefined; T.push(o); };
    for (const s of fleet.ships) if (!s.done && s.rt.dist < (s.rt.mark ? 700 : 620)) { put(s.rt.mark ? 'villain' : s.kind, s.name, s.rt.x, s.rt.z, s.hull / s.maxHull, s.id, s.hostile); const o = T[T.length - 1], q = s.rt.known; o.known = !!q; o.flag = q ? s.flag : undefined; o.strength = q?.strength; o.label = q?.label; o.inRange = o.radius = undefined; }
    if (fun.race) put('finish', 'The finish', fun.race.x, fun.race.z, undefined, 'finish');
    if (fun.cur && !fun.cur.done) put('diversion', fun.cur.d.label || 'Something in the water', fun.cur.x, fun.cur.z, undefined, 'diversion');
    if (!port.open) put('london', port.short, home.x, home.z, undefined, 'london'); for (const d of docks.slice(1)) if (Math.hypot(d.x - pl.x, d.z - pl.z) < 2600) put('london', d.name, d.x, d.z, undefined, d.id);
    for (const s of secrets.list) if (s.o.noticed && !s.gone && !s.sky) put('diversion', s.o.look, s.x, s.z, undefined, s.o.key);
    for (const s of eachSight()) { const known = seen(s), R = range(s); if (s.wild ? known || near(s) >= R : !known && near(s) >= R) continue; put(known ? 'seen' : 'sight', known ? game.nameOf(s.s.id) || s.s.name : 'Something in sight', s.x, s.z, undefined, s.s.id); T[T.length - 1].inRange = !known; T[T.length - 1].radius = R; }
    for (const l of landings) if (near(l) < 700) put('landing', l.l.name, l.x, l.z, undefined, l.l.id);
    for (const f of fishing) if (near(f) < 700) put('fishing', f.f.name, f.x, f.z, undefined, f.f.id);
    for (const p of ports) if (Math.hypot(p.x - pl.x, p.z - pl.z) < 900) put('port', p.name, p.x, p.z, undefined, p.id);
  }

  // In the right water, season and hour, a captain who knows what to wait for does not wait for ever.
  let wishIn = 12;
  function wish() { if ((wishIn -= 0.25) > 0) return; const w = game.weatherWish?.({ x: pl.x, z: pl.z }); if (!w || w === sky.weather.name) { wishIn = 4; return; } wishIn = 40; if (Math.random() < 0.7) sky.setWeather(w); }
  function slowTick() {
    if (gather()) mindRocks(); showPlaces(false); wild.tick(false); secrets.tick(false); wish(); if ((wantIn -= 0.25) <= 0) { wantIn = 1; try { fleet.tendWanted(game.wantedNear?.({ x: pl.x, z: pl.z }) || []); } catch (e) { console.error(e); } }
    targets(); pickCue(); lull(); region = seaName(pl.x, pl.z); crossing();
    stats = game.shipStats();
    for (const p of ports) { const d = Math.hypot(p.x - pl.x, p.z - pl.z); if (d < p.r + 30 && !p.told) { p.told = true; toast(`${p.name} is closed to you. ${p.why}`, 'place'); } else if (d > 400) p.told = false; }
    // gulls gather over fish, cliffs and beaches, or follow the ship
    let bx = pl.x, bz = pl.z, by = me.height + 2, br = 15, bd = 340, bs = 1;
    for (const f of fishing) { const d = Math.hypot(f.x - pl.x, f.z - pl.z); if (d < bd) { bd = d; bx = f.x; bz = f.z; by = 6; br = 17; } }
    for (const s of sights) if (s.built?.birds) { const d = Math.hypot(s.x - pl.x, s.z - pl.z); if (d < bd) { bd = d; bx = s.x; bz = s.z; by = 17; br = 20; } }
    if ((fun.cur?.kind === 'flotsam' || fun.cur?.d.id === 'pig') && !fun.cur.leaving && fun.dist() < 420) { bx = fun.cur.x; bz = fun.cur.z; by = 9; br = 11; bd = 0; bs = 1.5; }
    else if (cue?.kind === 'birds' && bd >= 340) { bx = cue.s.x; bz = cue.s.z; by = cue.y; br = 20; bd = 0; bs = clamp(cue.d / 150, 1, 4.2); }                                 // a wheeling cloud of gulls marks a sight from far off
    const F = fx.flock; F.x = bx; F.z = bz; F.y = by; F.r = br; F.s = bs; fx.birds.visible = night < 0.75 && sky.weather.rain < 0.8 && (bd < 340 || shoreDist(pl.x, pl.z) < 160);
  }

  // ---------- signs of something undiscovered: no mark on the map, but the eye can find it
  const CUE = { cliffs: 'birds', arch: 'birds', stack: 'birds', puffins: 'birds', island: 'birds', needles: 'birds', seals: 'birds', sandbank: 'birds', whale: 'spout', porpoise: 'splash', dolphin: 'splash', shark: 'splash', puffin: 'birds', shearwater: 'birds', brent: 'birds', pups: 'birds', seafire: 'none', thrift: 'glint', whirlpool: 'mist', castle: 'smoke', abbey: 'glint', tower: 'glint', lighthouse: 'glint', beacon: 'glint', ruin: 'smoke', wreck: 'glint', fossil: 'glint', causeway: 'glint', pitch: 'smoke', manatees: 'splash', wreckcross: 'smoke', glowbay: 'mist', giant: 'glint', stonehenge: 'glint', ...SEA_CUE };
  const starC = document.createElement('canvas'); starC.width = starC.height = 64; { const q = starC.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,250,225,1)'); a.addColorStop(0.12, 'rgba(255,232,170,.75)'); a.addColorStop(0.4, 'rgba(255,205,120,.16)'); a.addColorStop(1, 'rgba(255,190,90,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); q.globalCompositeOperation = 'lighter'; q.fillStyle = 'rgba(255,240,200,.8)'; for (const [w, h] of [[60, 1.6], [1.6, 60]]) { q.beginPath(); q.ellipse(32, 32, w / 2, h / 2, 0, 0, 7); q.fill(); } }
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(starC), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); star.visible = false; star.renderOrder = 21; scene.add(star);
  function pickCue() {
    let best = null, bd = 900; for (const s of eachSight()) { if (s.wild && near(s) > 480) continue; if (seen(s)) continue; const d = near(s); if (d < bd) { bd = d; best = s; } }
    if (!best) { cue = null; return; }
    if (cue?.s !== best) { cue = { s: best, kind: CUE[best.spot.model] || 'glint', y: 12 + (best.y || 0), d: bd }; cueIn = 0; if (!best.wild && best.built?.object?.geometry) cue.y = 0; }
    cue.d = bd; if (best.built?.object?.geometry && !cue.y) { const q = best.built.object.geometry; q.boundingBox || q.computeBoundingBox(); cue.y = q.boundingBox.max.y + (cue.kind === 'glint' ? -1 : 3); } cue.y ||= 12;
    if (bd < 420 && !met.has(best.s.id)) { met.add(best.s.id); event(); }
  }
  function showCue(dt) {
    star.visible = false; if (spy.k > 0) return;
    if (fun.cur?.d.id === 'light' && !fun.cur.done) { const q = Math.sin(time * 5) > 0.2 ? 1 : 0; star.visible = !!q; star.position.set(fun.cur.x + 0.7, 5, fun.cur.z); star.scale.setScalar(clamp(fun.dist() * 0.09, 5, 34)); star.material.opacity = 1; return; }
    if (fun.race) { star.visible = true; star.position.set(fun.race.x, 17, fun.race.z); star.scale.setScalar(clamp(fun.race.left * 0.06, 5, 40)); star.material.opacity = 0.6 + 0.35 * Math.sin(time * 4); return; }
    const page = secrets.list.find((e) => e.o.noticed && e.o.ready && !e.gone && !e.sky); if (page) { const d = Math.hypot(page.x - pl.x, page.z - pl.z), q = 0.55 + 0.45 * Math.sin(time * 2.2); star.visible = true; star.position.set(page.x, page.y + 9, page.z); star.scale.setScalar(clamp(d * 0.07, 5, 40) * (0.6 + 0.4 * q)); star.material.opacity = 0.35 + 0.5 * q; return; }
    if (!cue) return; const s = cue.s;
    if (cue.kind === 'glint') { const q = Math.max(0, Math.sin(time * 1.15)) ** 6 + 0.6 * Math.max(0, Math.sin(time * 1.15 + 0.55)) ** 14; if (q > 0.02) { star.visible = true; star.position.set(s.x, cue.y, s.z); star.scale.setScalar(clamp(cue.d * 0.085, 5, 62) * (0.4 + 0.6 * q)); star.material.opacity = q; } }
    else if ((cueIn -= dt) <= 0) {
      if (cue.kind === 'smoke') { cueIn = 0.3; fx.column(s.x + 3, cue.y, s.z, 0.62, 0.6, 0.62, 1.25); }
      else if (cue.kind === 'mist') { cueIn = 0.12; const a = Math.random() * 6.28, q = Math.random() * 16; fx.emit(1, s.x + Math.cos(a) * q, 0.5, s.z + Math.sin(a) * q, 0, 9 + Math.random() * 9, 0, 2.2, 2.4, 1.4, 1.1, 1.15, 1.2, 0.5); }
      else if (cue.kind === 'splash') { cueIn = 0.9 + Math.random(); fx.splash(s.x + (Math.random() - 0.5) * 16, 0.4, s.z + (Math.random() - 0.5) * 16, 0.9); }
      else if (cue.kind === 'spout') { cueIn = 0.05; if (time % 4.2 < 0.9) fx.emit(1, s.x, 1, s.z, (Math.random() - 0.5) * 2, 15 + Math.random() * 6, (Math.random() - 0.5) * 2, 2.4, 3, 1.7, 1.2, 1.25, 1.28, 0.7); }
    }
  }

  // ---------- the sea is never dull for long
  function lull() { // four times a second
    const foe = fleet.nearestHostile(); if (over || spy.t || act || (foe && foe.rt.dist < (foe.fought || foe.rt.challenged ? 330 : 190)) || fun.race || (fun.cur && !fun.cur.leaving && fun.coming())) { quiet = 0; return; }
    for (const n of fleet.ships) if (!n.done && !n.rt.met && n.rt.dist < 170) { n.rt.met = true; quiet = Math.min(quiet, 8); } // a passing ship is only half an event
    for (const l of landings) if (!met.has(l.l.id) && near(l) < 110) { met.add(l.l.id); quiet = Math.min(quiet, 8); }
    if (gustK > 0.5 && !pl.gusted) { pl.gusted = true; quiet = Math.max(0, quiet - 8); } else if (gustK < 0.1) pl.gusted = false;
    if ((quiet += 0.25) < TUNING.quiet || (askIn -= 0.25) > 0 || shoreDist(pl.x, pl.z) < 9) return;
    askIn = 3; const hd = Math.hypot(home.x - pl.x, home.z - pl.z), aim2 = Math.abs(wrapAngle(Math.atan2(home.x - pl.x, -(home.z - pl.z)) - pl.heading)) < 1.1, homeward = aim2 || hd < homeD - 60; homeD = hd;
    const d = game.nextDiversion?.({ x: pl.x, z: pl.z, heading: pl.heading, homeward }); if (d) { pending = d; }
    if (pending && fun.place(pending)) { pending = null; quiet = 0; }
  }
  let pending = null;

  // ---------- gusts: dark cat's paws that run down the wind. Catch one for a few seconds of extra speed
  const gusts = water.uniforms.uGust.value; gusts.forEach((q, i) => { q.life = -i * 5; q.set(0, 0, 50, 0); });
  function blow(dt) {
    const vx = Math.sin(wind.dir), vz = -Math.cos(wind.dir); let inside = 0;
    for (const q of gusts) {
      q.life -= dt; const d = Math.hypot(q.x - pl.x, q.y - pl.z);
      if (q.life <= 0) { q.w = Math.max(0, q.w - dt * 0.8); if (q.w > 0 || q.life > -4) continue; const a = pl.heading + (Math.random() - 0.5) * 1.5, R = 120 + Math.random() * 190; q.x = pl.x + Math.sin(a) * R - vx * 30; q.y = pl.z - Math.cos(a) * R - vz * 30; q.z = 34 + Math.random() * 26; if (shoreDist(q.x, q.y) < 20) { q.life = -3; continue; } q.life = 14 + Math.random() * 12; continue; }
      if (d > 430) { q.life = 0; continue; }
      q.x += vx * (7 + wind.speed * 9) * dt; q.y += vz * (7 + wind.speed * 9) * dt; q.w = Math.min(0.55 + wind.speed * 0.45, q.w + dt * 0.7); if (d < q.z * 0.95 && q.w > 0.3) inside = 1;
    }
    if (inside && gustK < 0.05 && pl.sail > 0 && !over) { bus.emit('sfx', 'creak'); }
    gustK += (inside - gustK) * (1 - Math.exp(-dt / (inside ? 0.7 : 2.6)));
    if (gustK > 0.4 && pl.sail > 1 && Math.random() < dt * 16) { const a = Math.random() * 8 - 4; fx.emit(0, pl.x - vx * 14 + vz * a, 2 + Math.random() * 6, pl.z - vz * 14 - vx * a, vx * 38, 0, vz * 38, 0.5, 0.4, 0.55, 1.1, 1.15, 1.2, 0.28); }
  }

  function ambience(dt) {
    night = U.uNight.value; showCue(dt);
    const fq = Math.sin(pl.heading), fz = -Math.cos(pl.heading);
    if (pl.speed > 9 && wave.amp > 0.8) { const p = pl.pitch; if (p < -0.03 && Math.random() < dt * (14 + pl.speed)) for (let i = 0; i < 4; i++) fx.spray(pl.x + fq * me.half * 0.92, 0.7 + pl.y, pl.z + fz * me.half * 0.92, fq * 4 + (Math.random() - 0.5) * 9, fz * 4 + (Math.random() - 0.5) * 9); }
    if (ctx.state.ship && ctx.state.ship.hull < stats.maxHull * 0.3 && Math.random() < dt * 4) fx.burn(pl.x, 2.4, pl.z);
  }

  function frame(dt, moving) {
    const day = ctx.state?.day ?? 0.4; time += dt;
    focus.set(pl.x, 2, pl.z);
    sky.update(dt, time, day, focus, camera, !moving, toGeo(pl.x, pl.z), northAt(pl.x, pl.z));
    wind.dir = sky.windDir; wind.speed = sky.windSpeed; water.set(sky.weather.name); water.advance(dt, time, wind, pl.x, pl.z);
    fx.wx = Math.sin(wind.dir) * wind.speed * 3.4; fx.wz = -Math.cos(wind.dir) * wind.speed * 3.4;
    const rel = wrapAngle(wind.dir - pl.heading); pl.kick = (pl.kick || 0) * Math.exp(-dt * 3);
    const heel = clamp(-Math.sin(rel) * 0.2 * pl.sail / 4 * wind.speed * (1 + strain * 0.75 + gustK * 0.3), -0.36, 0.36) + pl.rudder * pl.speed * 0.0065 + pl.kick;
    float(me.object, pl.x, pl.z, pl.heading, me.half, me.beam, time, heel, dt, pl);
    me.update(dt, time, { sail: pl.sail, windRel: rel, windSpeed: wind.speed + gustK * 0.15, night });
    wake.update(time, pl.x - Math.sin(pl.heading) * me.half * 0.75, pl.z + Math.cos(pl.heading) * me.half * 0.75, pl.heading, pl.speed, me.beam);
    fleet.update(dt, time, wind, pace, night, over); fun.update(dt, time, wind, stats.speed * pace, night, !moving || !!ctx.ui?.covered);
    const f = battleFoe(); if (f) { const q = wrapAngle(Math.atan2(f.rt.x - pl.x, -(f.rt.z - pl.z)) - pl.heading); foeInfo.side = q >= 0 ? 1 : -1; foeInfo.inArc = Math.abs(Math.abs(q) - 1.571) < ARC; foeInfo.inRange = f.rt.dist <= (stats.gunRange || 34) * 1.1; }
    aim.update(dt, pl, me.half, stats.gunRange || 34, 1 - Math.max(0, pl.reload[0]) / (stats.reload || 4), 1 - Math.max(0, pl.reload[1]) / (stats.reload || 4), f && f.fought && f.rt.dist < 200 && stats.cannons > 0 && !spy.k ? foeInfo : null);
    fx.update(dt, time, ballHits);
    wild.update(dt, time, fx, U.uNight.value); secrets.update(dt, time, fx);
    for (const s of sights) if (s.built?.update && s.mesh?.visible && Math.hypot(s.x - pl.x, s.z - pl.z) < 700) s.built.update(dt, time, fx);
    ambience(dt); if (!ctx.shoreView) moveCamera(dt);
    terrain.update(pl.x, pl.z, false);
    water.update(pl.x, pl.z, { x: pl.x, z: pl.z, heading: pl.heading, speed01: clamp(pl.speed / fast / 22, 0, 1), half: me.half, beam: me.beam }, lights());
  }
  /** The two lights nearest to the ship that run down the water at night: lanterns of other ships, windows of a harbour. */
  const lit = [];
  function lights() {
    lit.length = 0; if (night < 0.03) return lit;
    for (const n of fleet.ships) if (n.rt.dist < 260) lit.push({ x: n.rt.x, y: 4.5, z: n.rt.z, w: 0.8, d: n.rt.dist });
    for (const d of docks) { const far = Math.hypot(d.x - pl.x, d.z - pl.z); if (far < 420) lit.push({ x: d.x, y: 7, z: d.z, w: 3, d: far * 0.6 }); }
    return lit.sort((a, b) => a.d - b.d);
  }

  function settle() {                                                    // everything around the ship is built behind the loading veil
    cam.heading = pl.heading; cam.yaw = 0; cam.set = false; pl.y = pl.pitch = pl.roll = 0; wake.reset(); if (gather(true)) mindRocks(); showPlaces(true); wild.tick(true); secrets.tick(true); terrain.update(pl.x, pl.z, true); slowTick(); frame(0.016, false);
  }
  function putShip(x, z, heading) {
    if (shoreDist(x, z) < 6) { const p = snapToShore(x, z, 12); x = p.x; z = p.z; }
    Object.assign(pl, { x, z, speed: 0, rudder: 0, stuck: 0 }); if (heading !== undefined) pl.heading = heading;
  }

  dressShip();
  const api = {
    scene, camera, coastPolygons: getCoastPolygons(world.id),
    enter(params = {}) {
      active = true; ctx.helm = helm; setCoves(coves); over = false; act = null; promptKey = null; spy.t = 0; queue.length = 0; fx.clear(); pl.reload[0] = pl.reload[1] = 0; pace = TUNING.cruise;
      oldExposure = ctx.renderer.toneMappingExposure; ctx.renderer.toneMappingExposure = 1.08;
      dressShip(); (ctx.helms ||= {})[world.id] = helm; fast = 1;
      const p = ctx.state.pos;
      if (params.resume && p && Number.isFinite(p.x)) { putShip(p.x, p.z, Number.isFinite(p.heading) ? p.heading : 0); pl.sail = params.crossed ? 3 : 1; pl.speed = params.crossed ? 6 : 0; if (params.crossed) { const n = shoreDist(pl.x, pl.z); if (n < 20) { const w = snapToShore(pl.x, pl.z, 24); pl.x = w.x; pl.z = w.z; } setTimeout(() => active && toast(chartAt(pl.x, pl.z).name, 'place'), 400); } } else {
        const from = docks.find((d) => p && d.id === portNear(p.x, p.z).id) || docks[0] || home; putShip(from.x, from.z, world.harbours[docks.indexOf(from)]?.heading ?? (world.far ? Math.PI : 1.75)); pl.sail = 1; pl.speed = 4; sky.setWeather('clear', true); sky.weather.left = 75; sky.windDir = 1.15;            // a fair wind to start with
      }
      water.set(sky.weather.name, true); fleet.reset(); fun.clear(); wild.clear(); secrets.clear(); met.clear(); wishIn = 12; overAt = undefined;
      game.G.rt.reveal = (id) => { const e = secrets.get(id); if (!active || !e) return false; startSpy(e); return true; }; /* the game tells, the spyglass shows, then findSecret */
      pilot = null; offer = 0; quiet = 0; askIn = 0; wantIn = 0; pending = null; gustK = strain = 0; cam.fight = cam.swing = 0; spy.k = 0; spy.sight = null; cam.dist = 28; cam.pitch = 0.27; settle();
      const c = ctx.state.course; if (c && (!params.resume || params.onward) && !reached(c)) setTimeout(() => { if (active && !pilot && ctx.state.course === c) bus.emit('course', { to: c }); }, 1200); else if (c) offer = 75;   // a course that was set on the quay
    },
    exit() { active = false; pilot = null; fun.clear(); wild.clear(); secrets.clear(); if (game.G) game.G.rt.reveal = null; ctx.renderer.toneMappingExposure = oldExposure; fleet.clear(); fx.clear(); ctx.ui?.setPrompt(null); },
    update(dt) {
      if (ctx.shoreView) { ctx.shoreView(camera); frame(dt, false); return; }
      dt = Math.min(dt, 0.1); blow(dt); sail(spy.sight && spy.t ? dt * 0.3 : dt); pl.reload[0] -= dt; pl.reload[1] -= dt;
      if (input.pressed('fire')) broadside(); shootQueue(dt); spyglass(dt);
      frame(dt, true);
      if ((slow -= dt) <= 0) { slow = 0.25; slowTick(); act = spy.t || spy.k > 0.4 ? null : findAction(); const key = act?.key || null; if (key !== promptKey) { promptKey = key; ctx.ui.setPrompt(act ? { label: act.label } : null); } }
      const sd = shoreDist(pl.x, pl.z);
      // a captain under the least sail, or none, who looks up at the sky gets a longer night of it
      if (!over) game.seaTick(dt * DAY * (cam.pitch < 0 && pl.sail <= 1 && !battleFoe() ? 0.2 : 1), { x: pl.x, z: pl.z, heading: pl.heading, speed: pl.speed / fast, sail: pl.sail / 4, windSpeed: wind.speed, weather: sky.weather.name, nearLand: sd < 26 || spy.t > 0 });
      const pos = ctx.state.pos; if (pos && !over) { pos.x = pl.x; pos.z = pl.z; pos.heading = pl.heading; }
      if (act && input.pressed('interact')) { const a = act; act = null; promptKey = null; ctx.ui.setPrompt(null); slow = 0.4; a.run(); }
    },
    resize(w, h) { aspect = w / h; camera.aspect = aspect; camera.fov = aspect < 0.8 ? 64 : 55; camera.updateProjectionMatrix(); fx.resize(h * (quality.pixelRatio || 1), camera.fov); },
    hudInfo() {
      hud.x = pl.x; hud.z = pl.z; hud.heading = ((pl.heading % 6.28319) + 6.28319) % 6.28319; hud.speed = pl.speed; hud.knots = pl.speed * knot * TUNING.cruise / pace; hud.sail = pl.sail; hud.windDir = ((wind.dir % 6.28319) + 6.28319) % 6.28319; hud.windSpeed = wind.speed; hud.weather = sky.weather.name; hud.region = region; hud.north = northAt(pl.x, pl.z); hud.coast = api.coastPolygons;
      hud.reloadSides.port = clamp(1 - pl.reload[0] / (stats.reload || 4), 0, 1); hud.reloadSides.starboard = clamp(1 - pl.reload[1] / (stats.reload || 4), 0, 1); hud.camera = cam.heading + cam.yaw;
      const f = fleet.nearestHostile(), R = hud.reloadSides, off = Math.abs(wrapAngle(wind.dir + Math.PI - pl.heading)); hud.windFavour = clamp((polar(off) - 0.42) / 0.58, 0, 1); hud.gust = gustK; hud.strain = strain; hud.race = null; if (fun.race) { hud.race = raceInfo; raceInfo.you = fun.race.you; raceInfo.rival = fun.race.rival; raceInfo.left = fun.race.left; }
      hud.helm = pilot ? { to: pilot.name, home: pilot.home, left: pilot.left, seconds: pilot.left / Math.max(9, pl.speed / fast) } : null; hud.offer = !pilot && offer > 0 && !over ? ctx.state.course : null;
      hud.escape = 0; for (const n of fleet.ships) if (n.hostile && !n.done && n.rt.escape > hud.escape) hud.escape = n.rt.escape;
      const b = battleFoe(); hud.enemy = null; if (b) { hud.enemy = foeInfo; V2.set(b.rt.x, 3, b.rt.z).project(camera); foeInfo.onScreen = Math.abs(V2.x) < 1 && Math.abs(V2.y) < 1 && V2.z < 1; foeInfo.dist = b.rt.dist; camera.getWorldDirection(V2); foeInfo.bearing = wrapAngle(Math.atan2(b.rt.x - camera.position.x, -(b.rt.z - camera.position.z)) - Math.atan2(V2.x, -V2.z)); } hud.reload = f && f.rt.dist < 120 ? (wrapAngle(Math.atan2(f.rt.x - pl.x, -(f.rt.z - pl.z)) - pl.heading) >= 0 ? R.starboard : R.port) : Math.max(R.port, R.starboard); hud.battle = !!(f && f.fought && f.rt.dist < 260); return hud;
    },
    debug: {
      player: pl, cam, spy, spotting, fun, aim, gusts, get cue() { return cue; }, get quiet() { return quiet; }, set quiet(v) { quiet = v; }, get gustK() { return gustK; }, startSpy: (id) => startSpy(known.sights.find((q) => q.o.id === id)?.at), sky, fleet, fx, terrain, water, sights, landings, fishing, ports, wild, secrets, helm, get steering() { return pilot; }, wind, TUNING, shoreDist, groundHeight, toWorld, toGeo,
      teleport(x, z, heading) { putShip(x, z, heading); settle(); }, teleportGeo(lon, lat, heading) { const p = toWorld(lon, lat); api.debug.teleport(p.x, p.z, heading); },
      setSail, setWeather: (n) => { sky.setWeather(n, true); water.set(n, true); }, setDay: (f) => { ctx.state.day = Math.floor(ctx.state.day) + f; },
      spawn(npc, dx = 60, dz = 0, heading = 0) { return fleet.add(npc, pl.x + dx, pl.z + dz, heading); }, get act() { return act; }, get pace() { return pace; }, get fast() { return fast; }, known, get me() { return me; },
    },
  };
  return api;
}
