/**
 * The sea scene: sailing, weather, sights, other ships, battle. See docs/ARCHITECTURE.md.
 * hudInfo() extras beyond the contract: windDir is the compass direction in radians the wind blows
 * TOWARD (0 = north, clockwise); windSpeed is 0.15..1.1 (0.5 light air, 0.8 breeze, 1 gale);
 * sail is 0..4; speed is in world units per second; region is a sea name; reload is 0..1 (1 = loaded) for the side
 * facing the enemy and reloadSides has both; battle is true while an enemy is engaged. targets[].kind is one of
 * merchant, pirate, fisher, navy, london, sight (not yet discovered, has inRange), seen, landing, fishing, port.
 */
import * as THREE from 'three';
import { toWorld, toGeo, BOUNDS, LONDON } from '../core/geo.js';
import { loadCoast, getCoastPolygons, shoreDist, seaward, isLand, snapToShore } from './coast.js';
import { groundHeight, initLand, setCoves } from './land.js';
import { createSky } from './sky.js';
import { createWater, wave, waveHeight } from './water.js';
import { createTerrain } from './terrain.js';
import { buildShip } from './ship.js';
import { createFx } from './fx.js';
import { createFleet, float, polar } from './fleet.js';
import { PORTS, buildLondon, buildPort } from './towns.js';
import { placeSight, buildSight, buildLanding, buildShoal } from './sights.js';
import { clamp, lerp, wrapAngle, smooth } from './noise.js';
import { CRUISE } from '../game/voyage.js';
import { U, seaMaterial } from './shade.js';

const DAY = 0.02;                                 // days per real second
export const TUNING = {
  cruise: CRUISE,                                  // world speed = shipStats().speed x this when no enemy is near
  battle: 1.2,                                    // the same during a fight, so guns and helm matter
  sail: [0, 0.42, 0.66, 0.85, 1],
  hailRange: 45, boardRange: 26, edge: 90, view: 2300, dayPerSecond: DAY,
};

export async function createSea(ctx) {
  const { game, input, bus, quality } = ctx;
  await loadCoast(); initLand();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.6, 6500);
  const sky = createSky(scene, { quality, bus }), water = createWater(scene, { quality }), fx = createFx(scene, { quality });

  // ---------- places
  const home = toWorld(LONDON.lon, LONDON.lat);
  const ports = PORTS.map((p) => { const w = toWorld(p.lon, p.lat), s = snapToShore(w.x, w.z, -13); return { ...p, x: s.x, z: s.z, r: 36 * p.size, mesh: null, told: false }; });
  const sights = (game.sights || []).map((s) => { const spot = placeSight(s), w = toWorld(s.lon, s.lat); return { s, spot, x: spot.x, z: spot.z, gx: w.x, gz: w.z, r: s.radius || 45, built: null }; });
  const landings = (game.landings || []).map((l) => { const w = toWorld(l.lon, l.lat), p = snapToShore(w.x, w.z, 6); return { l, x: p.x, z: p.z, gx: w.x, gz: w.z, r: Math.max(20, l.radius || 26), built: null }; });
  const fishing = (game.fishing || []).map((f) => { const w = toWorld(f.lon, f.lat), p = shoreDist(w.x, w.z) < 22 ? snapToShore(w.x, w.z, 26) : w; return { f, x: p.x, z: p.z, gx: w.x, gz: w.z, r: f.radius || 40, built: null }; });
  const keepClear = [{ x: 1010, z: 1080, r: 92 }, { x: 1010, z: 1140, r: 60 }, ...ports.map((p) => ({ x: p.x, z: p.z, r: p.r + 8 })), ...sights.filter((s) => shoreDist(s.x, s.z) < 0).map((s) => ({ x: s.x, z: s.z, r: 16 })), ...landings.map((l) => ({ x: l.x, z: l.z, r: 14 }))];
  setCoves(landings);
  const terrain = createTerrain(scene, { quality, keepClear });
  const london = { x: 1010, z: 1108, build: () => buildLondon(terrain.material).mesh, mesh: null };
  const places = [london,
    ...ports.map((p) => { p.build = () => buildPort(p, terrain.material).mesh; return p; }),
    ...sights.map((s) => { s.build = () => { s.built = buildSight(s.s, s.spot, terrain.material); return s.built.object; }; return s; }),
    ...landings.map((l) => { l.build = () => buildLanding(l.l, terrain.material).mesh; return l; }),
    ...fishing.map((f) => { f.build = () => { const b = buildShoal(f.f); return b.mesh; }; return f; })];
  const REACH = quality.level === 'low' ? 1300 : 1700;
  function showPlaces(all) {
    let built = 0;
    for (const p of places) {
      const d = Math.hypot(p.x - pl.x, p.z - pl.z), on = d < REACH;
      if (on && !p.mesh && (all || !built)) { p.mesh = p.build(); scene.add(p.mesh); built++; }
      if (p.mesh) p.mesh.visible = on;
    }
  }
  const rocks = sights.filter((s) => s.spot.hit);

  // ---------- the player's ship
  const pl = { x: home.x, z: home.z, heading: Math.PI / 2, speed: 0, rudder: 0, sail: 1, half: 5, y: 0, pitch: 0, roll: 0, reload: [0, 0], hitCd: 0, stuck: 0 };
  let me = null, stats = game.shipStats(), statsIn = 0, artToken = 0;
  const wake = water.createWake();
  function dressShip() {
    if (me) { scene.remove(me.object); me.dispose(); }
    stats = game.shipStats(); const id = stats.classId;
    me = buildShip({ classId: id, flag: 'england', detail: 1, shadows: quality.shadows }); pl.half = me.half; scene.add(me.object);
    const token = ++artToken, ship = me;
    (async () => { const m = (id === 'balinger' && await ctx.art?.model?.('ship-small')) || await ctx.art?.model?.(`ship-${id}`); if (m && token === artToken) ship.setVisual(m); })();
  }
  const fleet = createFleet({ scene, game, bus, quality, water, fx, player: pl });

  // ---------- runtime
  const wind = { dir: 0.9, speed: 0.5 }, cam = { yaw: 0, pitch: 0.27, dist: 28, idle: 9, heading: 0, x: 0, y: 0, z: 0, fov: 55, shake: 0, set: false }, spy = { t: 0, sight: null, done: false };
  const g = { x: 0, z: 0 }, focus = new THREE.Vector3(), look = new THREE.Vector3();
  let active = false, over = false, pace = TUNING.cruise, time = 0, promptKey = null, act = null, slow = 0, sailCd = 0, edgeTold = false, oldExposure = 1, aspect = 1.6, night = 0, region = '', queue = [], broadHint = false;
  const E0 = toWorld(BOUNDS.west, BOUNDS.north), E1 = toWorld(BOUNDS.east, BOUNDS.south);
  bus.on('gameover', () => { over = true; fx.clear(); queue.length = 0; });
  bus.on('shipchange', () => { if (active) dressShip(); });
  bus.on('shake', (v) => { cam.shake = Math.min(1.2, Math.max(cam.shake, +v || 0.4)); });
  const toast = (text, kind = 'info') => bus.emit('toast', { text, kind });

  function seaName(x, z) {
    const { lon, lat } = toGeo(x, z);
    if (Math.hypot(x - home.x, z - home.z) < 60) return 'London River';
    if (lat > 51.35 && lat < 51.62 && lon > -0.2 && lon < 0.66) return 'River Thames';
    if (lat > 51.3 && lat < 51.95 && lon >= 0.66 && lon < 1.6) return 'Thames Estuary';
    if (lat > 50.8 && lat < 51.45 && lon > 0.95 && lon < 2.1) return 'Strait of Dover';
    if (lat > 50.68 && lat < 50.92 && lon > -1.62 && lon < -1.02 && shoreDist(x, z) < 60) return 'The Solent';
    if (lon > -2.2 && lat > 50.9) return 'North Sea';
    if (lat > 51 && lat < 51.8 && lon > -4.9 && lon < -2.2) return 'Bristol Channel';
    if (lat < 51 && lon > -5.3) return 'English Channel';
    if (lat > 52 && lat < 54.75 && lon < -2.5) return lon > -5 && lat < 52.95 && lat > 52.2 ? 'Cardigan Bay' : 'Irish Sea';
    if (lat >= 54.75 && lon < -2.5) return 'North Channel';
    if (lat >= 51.6 && lon < -5) return 'St George\'s Channel';
    return 'Celtic Sea';
  }

  // ---------- sailing
  function setSail(n) { n = clamp(n, 0, 4); if (n === pl.sail) return; pl.sail = n; bus.emit('sfx', 'creak'); }
  function sail(dt) {
    if (input.pressed('sailUp')) setSail(pl.sail + 1);
    if (input.pressed('sailDown')) setSail(pl.sail - 1);
    const my = input.move.y; if (Math.abs(my) > 0.62 && Math.abs(my) > Math.abs(input.move.x) * 0.8) { if ((sailCd -= dt) <= 0) { setSail(pl.sail + Math.sign(my)); sailCd = 0.55; } } else sailCd = 0;
    const hostile = fleet.nearestHostile(), hot = !over && hostile && (hostile.fought ? hostile.rt.dist < 260 : hostile.rt.dist < 130);
    pace = lerp(pace, hot ? TUNING.battle : TUNING.cruise, 1 - Math.exp(-dt / (hot ? 1.1 : 2.5)));
    const vmax = stats.speed * pace, off = Math.abs(wrapAngle(wind.dir + Math.PI - pl.heading));
    const goal = vmax * TUNING.sail[pl.sail] * polar(off) * (0.76 + 0.32 * wind.speed);
    pl.speed = lerp(pl.speed, goal, 1 - Math.exp(-dt / (goal > pl.speed ? 2.2 : 2.8)));
    const steer = Math.abs(input.move.x) > 0.12 ? input.move.x : 0;
    pl.rudder = lerp(pl.rudder, steer, 1 - Math.exp(-dt * (steer ? 3.2 : 4.5)));
    pl.speed *= 1 - Math.abs(pl.rudder) * 0.10 * dt;
    pl.heading = wrapAngle(pl.heading + pl.rudder * stats.turn * (0.42 + 0.58 * clamp(pl.speed / (stats.speed * 0.8), 0, 1)) * dt);
    pl.x += Math.sin(pl.heading) * pl.speed * dt; pl.z -= Math.cos(pl.heading) * pl.speed * dt;
    collide(dt); edges(dt);
  }
  function collide(dt) {
    pl.hitCd -= dt; let touch = 0;
    for (let i = -1; i <= 1; i++) {
      const px = pl.x + Math.sin(pl.heading) * pl.half * 0.8 * i, pz = pl.z - Math.cos(pl.heading) * pl.half * 0.8 * i, d = shoreDist(px, pz), need = 2.6;
      if (d >= need) continue;
      seaward(px, pz, g); if (!g.x && !g.z) { g.x = home.x > px ? 1 : -1; }
      pl.x += g.x * Math.min(need - d, 6); pl.z += g.z * Math.min(need - d, 6); touch = Math.max(touch, 1); bump(g.x, g.z, dt, i);
    }
    for (const r of rocks) { const dx = pl.x - r.x, dz = pl.z - r.z, m = r.spot.hit + pl.half * 0.5, d = Math.hypot(dx, dz); if (d < m) { const l = d || 1; g.x = dx / l; g.z = dz / l; pl.x += g.x * (m - d); pl.z += g.z * (m - d); touch = 1; bump(g.x, g.z, dt, 1); } }
    // the bridge closes the river to anything with a mast
    if (pl.x < 1012 && pl.x > 900 && Math.abs(pl.z - home.z) < 45) { pl.x += (1012 - pl.x); touch = 1; bump(1, 0, dt, 1); }
    pl.stuck = touch && pl.speed < 3 ? pl.stuck + dt : 0;
    // aground: the crew warp the bow round towards open water
    if (pl.stuck > 0.7 && pl.sail > 0) { seaward(pl.x, pl.z, g, 14); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(Math.atan2(g.x, -g.z) - pl.heading), -1, 1) * dt * 1.1); }
  }
  function bump(nx, nz, dt, where) {
    const fx0 = Math.sin(pl.heading), fz = -Math.cos(pl.heading), into = -(fx0 * nx + fz * nz) * pl.speed;     // speed towards the shore
    if (into <= 0) return;
    if (into > 6 && pl.hitCd <= 0) {
      pl.hitCd = 2.2; bus.emit('shake', Math.min(0.9, into / 22)); bus.emit('sfx', 'hit'); fx.splash(pl.x + fx0 * pl.half * where, 0.4, pl.z + fz * pl.half * where, 1.2);
      if (!over) game.playerHit({ damage: Math.min(5, (into - 5) * 0.28) }); toast('She strikes the shore. Mind the lead line!', 'bad');
    }
    // slide: lose the inward part and swing the bow along the shore
    const slip = Math.sqrt(Math.max(0, 1 - (into / Math.max(pl.speed, 0.01)) ** 2)); pl.speed *= lerp(1, 0.25 + 0.75 * slip, clamp(dt * 7, 0, 1));
    const tx = -nz, tz = nx, s = fx0 * tx + fz * tz >= 0 ? 1 : -1, along = Math.atan2(tx * s + nx * 0.25, -(tz * s + nz * 0.25)); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(along - pl.heading), -1, 1) * clamp(dt * 1.9, 0, 1));
  }
  function edges(dt) {
    const m = TUNING.edge, dx = pl.x < E0.x + m ? 1 : pl.x > E1.x - m ? -1 : 0, dz = pl.z < E0.z + m ? 1 : pl.z > E1.z - m ? -1 : 0;
    if (!dx && !dz) { if (pl.x > E0.x + m * 3 && pl.x < E1.x - m * 3 && pl.z > E0.z + m * 3 && pl.z < E1.z - m * 3) edgeTold = false; return; }
    if (!edgeTold) { edgeTold = true; toast('Beyond here the chart is blank. The helmsman brings her about.', 'info'); }
    const want = Math.atan2(dx, -dz); pl.heading = wrapAngle(pl.heading + clamp(wrapAngle(want - pl.heading), -1, 1) * dt * 1.3);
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
    const off = target ? wrapAngle(bear - pl.heading - side * 1.571) : 0, aim = target && Math.abs(off) < 0.95 ? target : null, n = Math.max(1, Math.round(stats.cannons / 2)), guns = me.guns.filter((q) => q.side === side);
    pl.reload[si] = stats.reload; pl.kick = side * Math.min(0.11, 0.03 + n * 0.006);
    for (let i = 0; i < n; i++) queue.push({ in: i * Math.min(0.09, 0.7 / n) + Math.random() * 0.04, gun: guns[i % Math.max(1, guns.length)] || { x: side * 1.7, y: 1, z: (i - n / 2) * 0.8 }, side, aim, range, off: clamp(off, -0.5, 0.5) });
  }
  function shootQueue(dt) {
    for (let i = queue.length - 1; i >= 0; i--) {
      const q = queue[i]; if ((q.in -= dt) > 0) continue; queue.splice(i, 1);
      const c = Math.cos(pl.heading), n = Math.sin(pl.heading), s = me.scale, x = pl.x + (q.gun.x * c - q.gun.z * n) * s, z = pl.z + (q.gun.x * n + q.gun.z * c) * s, y = pl.y + q.gun.y * s; let tx, tz;
      if (q.aim) { const r = q.aim.rt, d = Math.min(r.dist, q.range * 1.12), k = d / Math.max(1, r.dist), T = d / 52, e = 0.05 + 0.0011 * d; tx = pl.x + (r.x - pl.x) * k + Math.sin(r.heading) * r.speed * T + (Math.random() - 0.5) * d * e * 2 + (x - pl.x) * 0.5; tz = pl.z + (r.z - pl.z) * k - Math.cos(r.heading) * r.speed * T + (Math.random() - 0.5) * d * e * 2 + (z - pl.z) * 0.5; }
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
  function findAction() {
    if (over) return null;
    let best = null, bd = 1e9;
    for (const n of fleet.ships) if (n.rt.dist < TUNING.boardRange && game.boardable(n) && n.rt.dist < bd) { best = n; bd = n.rt.dist; }
    if (best) return { key: `b${best.id}`, label: `Board the ${best.name}`, run: () => game.board(best) };
    const foe = fleet.nearestHostile(), fight = foe && foe.fought && foe.rt.dist < 160;
    if (Math.hypot(home.x - pl.x, home.z - pl.z) < LONDON.dockRadius) return { key: 'dock', label: 'Dock at London', run: () => { over = true; bus.emit('dock'); } };
    if (fight) return null;
    for (const s of sights) if (!ctx.state.discoveries?.[s.s.id]) { const d = near(s); if (d < s.r && d < bd) { best = s; bd = d; } }
    if (best) return { key: `s${best.s.id}`, label: 'Use the spyglass', run: () => startSpy(best) };
    for (const l of landings) { const d = near(l); if (d < l.r && d < bd) { best = l; bd = d; } }
    if (best) return { key: `l${best.l.id}`, label: `Land at ${best.l.name}`, run: () => { pl.speed *= 0.2; setSail(Math.min(1, pl.sail)); game.openLanding(best.l.id); } };
    for (const n of fleet.ships) if (!n.done && n.hull > 0 && n.rt.dist < TUNING.hailRange && n.rt.dist < bd) { best = n; bd = n.rt.dist; }
    if (best) return { key: `h${best.id}`, label: best.kind === 'pirate' ? `Parley with the ${best.name}` : `Hail the ${best.name}`, run: () => { best.rt.waitT = 8; game.hailShip(best); } };
    for (const f of fishing) { const d = near(f); if (d < f.r && d < bd) { best = f; bd = d; } }
    if (best) return { key: `f${best.f.id}`, label: `Cast nets: ${best.f.name}`, run: () => { pl.speed *= 0.3; game.fish(best.f.id); } };
    return null;
  }
  function startSpy(s) { spy.t = 0.001; spy.sight = s || null; spy.done = false; bus.emit('sfx', 'click'); }
  function spyglass(dt) {
    if (input.pressed('spyglass') && !spy.t) {
      let best = null, bd = 1e9; for (const s of sights) if (!ctx.state.discoveries?.[s.s.id]) { const d = near(s); if (d < s.r * 1.15 && d < bd) { best = s; bd = d; } }
      startSpy(best);
      if (!best) { // a hint about something further off, in the direction of view
        const face = pl.heading + cam.yaw; let far = null, fd = 1e9;
        for (const s of sights) if (!ctx.state.discoveries?.[s.s.id]) { const d = near(s); if (d < Math.max(260, s.r * 4) && d < fd && Math.abs(wrapAngle(Math.atan2(s.x - pl.x, -(s.z - pl.z)) - face)) < 0.85) { far = s; fd = d; } }
        spy.far = far;
      } else spy.far = null;
    }
    if (!spy.t) return;
    spy.t += dt;
    if (!spy.done && spy.t > 1.0) {
      spy.done = true;
      if (spy.sight) { game.discoverAt(spy.sight.s.id); spy.t = 1.7; }
      else if (spy.far) { const b = Math.atan2(spy.far.x - pl.x, -(spy.far.z - pl.z)), c = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((b + 6.283) % 6.283) / 0.7854) % 8]; toast(`Something stands out to the ${c}. Sail closer.`, 'info'); } else toast('Water, sky and one gull with opinions.', 'info');
    }
    if (spy.t > 2.1) { spy.t = 0; spy.sight = null; }
  }

  // ---------- camera
  function moveCamera(dt) {
    const zoomed = spy.t > 0;
    if (input.look.dx || input.look.dy) { cam.yaw = wrapAngle(cam.yaw - input.look.dx * 0.0052); cam.pitch = clamp(cam.pitch + input.look.dy * 0.0038, 0.045, 1.25); cam.idle = 0; } else cam.idle += dt;
    if (input.zoom) cam.dist = clamp(cam.dist * Math.exp(input.zoom * 0.0011), 17, 95);
    if (input.pressed('camera')) { cam.yaw = 0; cam.pitch = 0.27; cam.dist = 28; }
    if (cam.idle > 3.2 && pl.speed > 2) { const k = 1 - Math.exp(-dt * 0.9); cam.yaw = lerp(cam.yaw, 0, k); cam.pitch = lerp(cam.pitch, 0.27, k * 0.5); }
    cam.heading = wrapAngle(cam.heading + wrapAngle(pl.heading - cam.heading) * (1 - Math.exp(-dt * 2.1)));
    let face = cam.heading + cam.yaw, dist = cam.dist * (me.half / 5.3) * (aspect < 0.8 ? 1.42 : aspect < 1.2 ? 1.15 : 1), pitch = cam.pitch;
    const ty = me.height * 0.42 + pl.y * 0.5; let cx = pl.x - Math.sin(face) * Math.cos(pitch) * dist, cz = pl.z + Math.cos(face) * Math.cos(pitch) * dist, cy = ty + Math.sin(pitch) * dist;
    cy = Math.max(cy, waveHeight(cx, cz, time) + 1.6); if (shoreDist(cx, cz) < 6) cy = Math.max(cy, groundHeight(cx, cz) + 3.5, groundHeight((cx + pl.x) / 2, (cz + pl.z) / 2) + 2.5);
    const k = cam.set ? 1 - Math.exp(-dt * 9) : 1; cam.set = true; cam.y = lerp(cam.y || cy, cy, k); cam.shake *= Math.exp(-dt * 4.5);
    camera.position.set(cx, k === 1 ? cy : cam.y, cz); if (k === 1) cam.y = cy;
    look.set(pl.x + Math.sin(cam.heading) * 5, ty + 0.6, pl.z - Math.cos(cam.heading) * 5);
    let fov = aspect < 0.8 ? 64 : 55;
    if (zoomed) { // through the glass, from the masthead
      const e = smooth(0, 0.5, spy.t) * smooth(2.1, 1.75, spy.t), top = me.height * 0.75, aimX = spy.sight ? spy.sight.x : spy.far ? spy.far.x : pl.x + Math.sin(face) * 300, aimZ = spy.sight ? spy.sight.z : spy.far ? spy.far.z : pl.z - Math.cos(face) * 300;
      camera.position.lerp(V1.set(pl.x + Math.sin(face) * 3, top + pl.y, pl.z - Math.cos(face) * 3), e);
      const ay = spy.sight ? (isLand(aimX, aimZ) ? Math.max(4, groundHeight(aimX, aimZ) * (spy.sight.spot.model === 'cliffs' ? 0.45 : 0.9) + 4) : 5) : 4; look.lerp(V1.set(aimX, ay, aimZ), e);
      const dd = Math.hypot(aimX - pl.x, aimZ - pl.z); fov = lerp(fov, clamp(Math.atan((spy.sight?.spot.model === 'cliffs' ? 34 : 15) / Math.max(20, dd)) * 114.6, 14, 52), e);
    }
    camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix();
    if (cam.shake > 0.01) { const s = cam.shake * 0.9; camera.position.x += Math.sin(time * 61) * s * 0.5; camera.position.y += Math.sin(time * 73 + 1) * s * 0.5; look.x += Math.sin(time * 57 + 2) * s * 0.4; look.y += Math.sin(time * 67) * s * 0.4; }
    camera.up.set(Math.sin(pl.roll) * 0.10 * Math.cos(face - pl.heading), 1, Math.sin(pl.roll) * 0.10 * Math.sin(face - pl.heading)); camera.lookAt(look); camera.updateMatrixWorld();
  }
  const V1 = new THREE.Vector3();

  // ---------- HUD
  const hud = { x: 0, z: 0, heading: 0, speed: 0, sail: 1, windDir: 0, windSpeed: 0, weather: 'clear', region: '', targets: [], coast: null, battle: false, reload: 1, reloadSides: { port: 1, starboard: 1 }, camera: 0 }, pool = [];
  function targets() {
    const T = hud.targets; T.length = 0; let n = 0;
    const put = (kind, name, x, z, hull01, id, extra) => { const o = pool[n] ||= {}; n++; o.kind = kind; o.name = name; o.x = x; o.z = z; o.hull01 = hull01; o.id = id; o.hostile = extra === true; T.push(o); };
    for (const s of fleet.ships) if (!s.done && s.rt.dist < 620) put(s.kind, s.name, s.rt.x, s.rt.z, s.hull / s.maxHull, s.id, s.hostile);
    put('london', 'London', home.x, home.z, undefined, 'london');
    for (const s of sights) { const seen = !!ctx.state.discoveries?.[s.s.id]; if (seen || near(s) < s.r * 1.15) put(seen ? 'seen' : 'sight', seen ? s.s.name : 'Something in sight', s.x, s.z, undefined, s.s.id); T[T.length - 1].inRange = !seen && near(s) < s.r; T[T.length - 1].radius = s.r; }
    for (const l of landings) if (near(l) < 700) put('landing', l.l.name, l.x, l.z, undefined, l.l.id);
    for (const f of fishing) if (near(f) < 700) put('fishing', f.f.name, f.x, f.z, undefined, f.f.id);
    for (const p of ports) if (Math.hypot(p.x - pl.x, p.z - pl.z) < 900) put('port', p.name, p.x, p.z, undefined, p.id);
  }

  function slowTick() {
    showPlaces(false); targets(); region = seaName(pl.x, pl.z);
    stats = game.shipStats();
    for (const p of ports) { const d = Math.hypot(p.x - pl.x, p.z - pl.z); if (d < p.r + 30 && !p.told) { p.told = true; toast(`${p.name} is closed to you. ${p.why}`, 'place'); } else if (d > 400) p.told = false; }
    // gulls gather over fish, cliffs and beaches, or follow the ship
    let bx = pl.x, bz = pl.z, by = me.height + 2, br = 15, bd = 340;
    for (const f of fishing) { const d = Math.hypot(f.x - pl.x, f.z - pl.z); if (d < bd) { bd = d; bx = f.x; bz = f.z; by = 6; br = 17; } }
    for (const s of sights) if (s.built?.birds) { const d = Math.hypot(s.x - pl.x, s.z - pl.z); if (d < bd) { bd = d; bx = s.x; bz = s.z; by = 17; br = 20; } }
    Object.assign(fx.flock, { x: bx, z: bz, y: by, r: br }); fx.birds.visible = night < 0.6 && sky.weather.rain < 0.8 && (bd < 340 || shoreDist(pl.x, pl.z) < 160);
  }

  function ambience(dt) {
    night = U.uNight.value;
    const fq = Math.sin(pl.heading), fz = -Math.cos(pl.heading);
    if (pl.speed > 9 && wave.amp > 0.8) { const p = pl.pitch; if (p < -0.03 && Math.random() < dt * (14 + pl.speed)) for (let i = 0; i < 4; i++) fx.spray(pl.x + fq * me.half * 0.92, 0.7 + pl.y, pl.z + fz * me.half * 0.92, fq * 4 + (Math.random() - 0.5) * 9, fz * 4 + (Math.random() - 0.5) * 9); }
    if (ctx.state.ship && ctx.state.ship.hull < stats.maxHull * 0.3 && Math.random() < dt * 4) fx.burn(pl.x, 2.4, pl.z);
  }

  function frame(dt, moving) {
    const day = ctx.state?.day ?? 0.4; time += dt;
    focus.set(pl.x, 2, pl.z);
    sky.update(dt, time, day, focus, camera, !moving);
    wind.dir = sky.windDir; wind.speed = sky.windSpeed; wave.amp = lerp(wave.amp, sky.weather.amp, 1 - Math.exp(-dt * 0.5));
    fx.wx = Math.sin(wind.dir) * wind.speed * 3.4; fx.wz = -Math.cos(wind.dir) * wind.speed * 3.4;
    const rel = wrapAngle(wind.dir - pl.heading); pl.kick = (pl.kick || 0) * Math.exp(-dt * 3);
    const heel = clamp(-Math.sin(rel) * 0.19 * pl.sail / 4 * wind.speed, -0.22, 0.22) + pl.rudder * pl.speed * 0.0065 + pl.kick;
    float(me.object, pl.x, pl.z, pl.heading, me.half, me.beam, time, heel, dt, pl);
    me.update(dt, time, { sail: pl.sail, windRel: rel, windSpeed: wind.speed, night });
    wake.update(time, pl.x - Math.sin(pl.heading) * me.half * 0.75, pl.z + Math.cos(pl.heading) * me.half * 0.75, pl.heading, pl.speed, me.beam);
    fleet.update(dt, time, wind, pace, night, over);
    fx.update(dt, time, ballHits);
    for (const s of sights) if (s.built?.update && s.mesh?.visible && Math.hypot(s.x - pl.x, s.z - pl.z) < 700) s.built.update(dt, time, fx);
    ambience(dt); moveCamera(dt);
    terrain.update(pl.x, pl.z, false);
    water.update(pl.x, pl.z, { x: pl.x, z: pl.z, heading: pl.heading, speed01: clamp(pl.speed / 22, 0, 1), half: me.half, beam: me.beam });
  }

  function settle() {                                                    // everything around the ship is built behind the loading veil
    cam.heading = pl.heading; cam.yaw = 0; cam.set = false; pl.y = pl.pitch = pl.roll = 0; wake.reset(); showPlaces(true); terrain.update(pl.x, pl.z, true); slowTick(); frame(0.016, false);
  }
  function putShip(x, z, heading) {
    if (shoreDist(x, z) < 6) { const p = snapToShore(x, z, 12); x = p.x; z = p.z; }
    Object.assign(pl, { x, z, speed: 0, rudder: 0, stuck: 0 }); if (heading !== undefined) pl.heading = heading;
  }

  dressShip();
  const api = {
    scene, camera, coastPolygons: getCoastPolygons(),
    enter(params = {}) {
      active = true; over = false; act = null; promptKey = null; spy.t = 0; queue.length = 0; fx.clear(); pl.reload[0] = pl.reload[1] = 0; pace = TUNING.cruise;
      oldExposure = ctx.renderer.toneMappingExposure; ctx.renderer.toneMappingExposure = 1.08;
      dressShip();
      const p = ctx.state.pos;
      if (params.resume && p && Number.isFinite(p.x)) { putShip(p.x, p.z, Number.isFinite(p.heading) ? p.heading : 0); pl.sail = 1; } else {
        putShip(home.x, home.z, 1.75); pl.sail = 1; pl.speed = 4; sky.setWeather('clear', true); sky.weather.left = 75; sky.windDir = 1.15;            // a fair wind to start with
      }
      wave.amp = sky.weather.amp; fleet.reset(); settle();
    },
    exit() { active = false; ctx.renderer.toneMappingExposure = oldExposure; fleet.clear(); fx.clear(); ctx.ui?.setPrompt(null); },
    update(dt) {
      dt = Math.min(dt, 0.1); sail(dt); pl.reload[0] -= dt; pl.reload[1] -= dt;
      if (input.pressed('fire')) broadside(); shootQueue(dt); spyglass(dt);
      frame(dt, true);
      if ((slow -= dt) <= 0) { slow = 0.25; slowTick(); act = spy.t ? null : findAction(); const key = act?.key || null; if (key !== promptKey) { promptKey = key; ctx.ui.setPrompt(act ? { label: act.label } : null); } }
      const sd = shoreDist(pl.x, pl.z);
      if (!over) game.seaTick(dt * DAY, { x: pl.x, z: pl.z, heading: pl.heading, speed: pl.speed, sail: pl.sail / 4, windSpeed: wind.speed, weather: sky.weather.name, nearLand: sd < 26 });
      const pos = ctx.state.pos; if (pos && !over) { pos.x = pl.x; pos.z = pl.z; pos.heading = pl.heading; }
      if (act && input.pressed('interact')) { const a = act; act = null; promptKey = null; ctx.ui.setPrompt(null); slow = 0.4; a.run(); }
    },
    resize(w, h) { aspect = w / h; camera.aspect = aspect; camera.fov = aspect < 0.8 ? 64 : 55; camera.updateProjectionMatrix(); fx.resize(h * (quality.pixelRatio || 1), camera.fov); },
    hudInfo() {
      hud.x = pl.x; hud.z = pl.z; hud.heading = ((pl.heading % 6.28319) + 6.28319) % 6.28319; hud.speed = pl.speed; hud.sail = pl.sail; hud.windDir = ((wind.dir % 6.28319) + 6.28319) % 6.28319; hud.windSpeed = wind.speed; hud.weather = sky.weather.name; hud.region = region; hud.coast = api.coastPolygons;
      hud.reloadSides.port = clamp(1 - pl.reload[0] / (stats.reload || 4), 0, 1); hud.reloadSides.starboard = clamp(1 - pl.reload[1] / (stats.reload || 4), 0, 1); hud.camera = cam.heading + cam.yaw;
      const f = fleet.nearestHostile(), R = hud.reloadSides; hud.reload = f && f.rt.dist < 120 ? (wrapAngle(Math.atan2(f.rt.x - pl.x, -(f.rt.z - pl.z)) - pl.heading) >= 0 ? R.starboard : R.port) : Math.max(R.port, R.starboard); hud.battle = !!(f && f.fought && f.rt.dist < 260); return hud;
    },
    debug: {
      player: pl, cam, sky, fleet, fx, terrain, water, sights, landings, fishing, ports, wind, TUNING, shoreDist, groundHeight, toWorld, toGeo,
      teleport(x, z, heading) { putShip(x, z, heading); settle(); }, teleportGeo(lon, lat, heading) { const p = toWorld(lon, lat); api.debug.teleport(p.x, p.z, heading); },
      setSail, setWeather: (n) => { sky.setWeather(n, true); wave.amp = sky.weather.amp; }, setDay: (f) => { ctx.state.day = Math.floor(ctx.state.day) + f; },
      spawn(npc, dx = 60, dz = 0, heading = 0) { return fleet.add(npc, pl.x + dx, pl.z + dz, heading); }, get act() { return act; }, get pace() { return pace; }, get me() { return me; },
    },
  };
  return api;
}
