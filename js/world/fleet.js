/** The other ships: spawning, routes, pirates, gunnery and sinking. */
import * as THREE from 'three';
import { BOUNDS, toWorld } from '../core/geo.js';
import { buildShip } from './ship.js';
import { shoreDist, seaward, clearWater } from './coast.js';
import { waveHeight } from './water.js';
import { clamp, lerp, wrapAngle, smooth } from './noise.js';

export const polar = (off) => lerp(0.58, 1, smooth(0.55, 1.75, off)) * lerp(1, 0.88, smooth(2.5, 3.1, off)); // off: bow's angle from the wind's eye
const g = { x: 0, z: 0 };
const EDGE = { ...toWorld(BOUNDS.west, BOUNDS.north) }, EDGE2 = toWorld(BOUNDS.east, BOUNDS.south);
const inside = (x, z, m) => x > EDGE.x + m && x < EDGE2.x - m && z > EDGE.z + m && z < EDGE2.z - m;

/** A ship sits on the waves: height, pitch and roll from three samples. */
export function float(obj, x, z, heading, half, beam, t, heel, dt, st) {
  const sx = Math.sin(heading), sz = -Math.cos(heading), f = half * 0.75, b = beam * 1.1;
  const hb = waveHeight(x + sx * f, z + sz * f, t), hs = waveHeight(x - sx * f, z - sz * f, t), hp = waveHeight(x - sz * b, z + sx * b, t), hq = waveHeight(x + sz * b, z - sx * b, t);
  const y = (hb + hs) * 0.32 + (hp + hq) * 0.18, pitch = Math.atan2(hb - hs, 2 * f) * 0.85, roll = Math.atan2(hp - hq, 2 * b) * 0.45 + heel, k = 1 - Math.exp(-dt * 5);
  st.y = lerp(st.y, y, k); st.pitch = lerp(st.pitch, pitch, k); st.roll = lerp(st.roll, roll, k);
  obj.position.set(x, st.y, z); obj.rotation.set(st.pitch, -heading, st.roll, 'YXZ');
}

export function createFleet({ scene, game, bus, quality, water, fx, player }) {
  const ships = [], WANT = quality.level === 'low' ? 7 : 10, detail = quality.level === 'low' ? 0 : 1;
  let spawnIn = 0;
  const freeSpot = (x, z) => inside(x, z, 60) && shoreDist(x, z) > 34 && ships.every((n) => Math.hypot(n.rt.x - x, n.rt.z - z) > 60);

  function add(npc, x, z, heading) {
    const ship = buildShip({ classId: npc.cls || { pirate: 'pinnace', navy: 'race', fisher: 'hoy', merchant: 'flyboat' }[npc.kind], flag: npc.kind === 'navy' ? 'navy' : npc.flag, detail, scale: npc.kind === 'fisher' ? 0.8 : 1 });
    npc.rt = { x, z, heading, speed: 0, rudder: 0, sail: 3, ship, wake: water.createWake(), reload: [2, 2], goal: null, think: Math.random(), y: 0, pitch: 0, roll: 0, sink: 0, chase: 0, lost: 0, queue: [], hail: false };
    scene.add(ship.object); ships.push(npc); return npc;
  }
  function remove(npc) { const r = npc.rt; scene.remove(r.ship.object); r.ship.dispose(); r.wake.dispose(); ships.splice(ships.indexOf(npc), 1); }
  function trySpawn(near) {
    for (let i = 0; i < 14; i++) {
      const a = player.speed > 4 && Math.random() < 0.7 ? player.heading + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283, d = near ? 230 + Math.random() * 400 : 470 + Math.random() * 220;
      const x = player.x + Math.sin(a) * d, z = player.z - Math.cos(a) * d; if (!freeSpot(x, z)) continue;
      const npc = game.spawnNpc(Math.random, { x, z }); if (!npc) return;
      return add(npc, x, z, Math.random() * 6.283);
    }
  }
  function newGoal(npc) {
    const r = npc.rt;
    for (let i = 0; i < 12; i++) {
      const fisher = npc.kind === 'fisher', a = fisher ? Math.random() * 6.283 : r.heading + (Math.random() - 0.5) * (i < 6 ? 2 : 6.2), d = fisher ? 60 + Math.random() * 120 : 400 + Math.random() * 700;
      const x = r.x + Math.sin(a) * d, z = r.z - Math.cos(a) * d; if (inside(x, z, 80) && shoreDist(x, z) > 38 && (i > 8 || clearWater(r.x, r.z, x, z, 20))) { r.goal = { x, z }; return; }
    }
    seaward(r.x, r.z, g, 20); r.goal = { x: r.x + g.x * 200, z: r.z + g.z * 200 };
  }
  const active = (npc) => npc.hostile && !npc.done && npc.hull > 0;

  function volley(npc, side, target, dist) {
    const r = npc.rt, n = Math.max(1, Math.round(npc.guns / 2)), guns = r.ship.guns.filter((q) => q.side === side);
    for (let i = 0; i < n; i++) r.queue.push({ in: i * 0.09 + Math.random() * 0.06, gun: guns[i % Math.max(1, guns.length)] || { x: side * 1.6, y: 1, z: 0 }, side });
  }
  function fireGun(npc, q, target) {
    const r = npc.rt, s = r.ship.scale, c = Math.cos(r.heading), n = Math.sin(r.heading), x = r.x + (q.gun.x * c - q.gun.z * n) * s, z = r.z + (q.gun.x * n + q.gun.z * c) * s, y = r.y + q.gun.y * s;
    const d = Math.hypot(target.x - r.x, target.z - r.z), T = d / 52, e = 0.10 + 0.0016 * d;
    const vx = Math.sin(target.heading) * target.speed, vz = -Math.cos(target.heading) * target.speed, out = r.ship.beam;
    const tx = target.x + vx * T * 0.9 + (Math.random() - 0.5) * d * e * 2, tz = target.z + vz * T * 0.9 + (Math.random() - 0.5) * d * e * 2;
    fx.puff(x, y, z, c * q.side, n * q.side); fx.shoot(x, y, z, tx, tz, npc, npc.gunDamage || 6); bus.emit('sfx', 'cannon');
  }

  function steer(npc, dt, wind, pace, over) {
    const r = npc.rt, dx = player.x - r.x, dz = player.z - r.z, dist = Math.hypot(dx, dz); r.dist = dist;
    let want = r.heading, sail = 3, k = 1;
    if (npc.done || npc.hull <= 0) { sail = 0; k = 0; } else if (active(npc) && !over && dist < 420) {
      const pirate = npc.kind === 'pirate', range = npc.gunRange || 30, bear = Math.atan2(dx, -dz);
      if (!npc.guns || (npc.wronged && npc.kind !== 'navy')) { want = bear + Math.PI; sail = 4; } else if (dist < (npc.fought ? 420 : 170)) {
        r.chase += dt; sail = 4;
        if (dist > range * 0.72) want = bear + clamp(wrapAngle(player.heading - bear), -0.5, 0.5) * 0.6; // lead the target a little
        else { const l = wrapAngle(bear + 1.571 - r.heading), q = wrapAngle(bear - 1.571 - r.heading); want = r.heading + (Math.abs(l) < Math.abs(q) ? l + 0.12 : q - 0.12) * (dist < 15 ? 1 : 0.9); if (dist < 14) want = bear + (Math.abs(l) < Math.abs(q) ? 1.9 : -1.9); k = clamp(0.35 + player.speed / Math.max(4, npc.speed * pace) * 0.55, 0.35, 0.9); }
        if (!npc.fought && dist < Math.max(70, range * 1.7) && pirate) game.battleStart(npc);
      } else sail = 2;
      const side = wrapAngle(bear - r.heading) > 0 ? 1 : -1, off = Math.abs(Math.abs(wrapAngle(bear - r.heading)) - 1.571), si = side > 0 ? 1 : 0;
      if (npc.fought && npc.guns && dist < range && off < 0.6 && r.reload[si] <= 0) { volley(npc, side, player, dist); r.reload[si] = 5.2 + Math.random() * 1.6; }
      if (npc.crippled) k *= 0.45;
      // out of reach: the fight is over
      r.lost = dist > 150 ? r.lost + dt : 0; if (npc.fought && (dist > 400 || r.lost > 14)) { game.battleEnd({ npc, result: 'fled' }); r.lost = 0; if (pirate) npc.hostile = false, r.calm = 60; }
    } else {
      if (r.calm > 0 && (r.calm -= dt) <= 0 && npc.kind === 'pirate' && !npc.done) npc.hostile = true;
      if (!r.goal || Math.hypot(r.goal.x - r.x, r.goal.z - r.z) < 30) newGoal(npc);
      want = Math.atan2(r.goal.x - r.x, -(r.goal.z - r.z)); sail = npc.kind === 'fisher' ? 2 : 3;
      if (r.waitT > 0) { r.waitT -= dt; k = 0.15; }                 // heaves to after being hailed
      if (dist < 34 && !active(npc)) { const b = Math.atan2(dx, -dz); if (Math.abs(wrapAngle(b - want)) < 0.9) want = b + (wrapAngle(want - b) >= 0 ? 1 : -1); k = Math.min(k, 0.7); }
    }
    // keep off the shore
    const sx = Math.sin(r.heading), sz = -Math.cos(r.heading), d1 = shoreDist(r.x + sx * 34, r.z + sz * 34), d0 = shoreDist(r.x, r.z);
    if (d1 < 20 || d0 < 14) { seaward(r.x + sx * 18, r.z + sz * 18, g, 12); const away = Math.atan2(g.x, -g.z), rel = wrapAngle(away - r.heading); want = r.heading + clamp(rel, -1.4, 1.4); if (d0 < 20 || d1 < 6) r.goal = null; }
    r.rudder = lerp(r.rudder, clamp(wrapAngle(want - r.heading) * 1.8, -1, 1), 1 - Math.exp(-dt * 2.5));
    r.heading = wrapAngle(r.heading + r.rudder * (npc.turn || 0.4) * (0.4 + 0.6 * clamp(r.speed / 8, 0, 1)) * dt);
    r.sail = sail; const off = Math.abs(wrapAngle(wind.dir + Math.PI - r.heading));
    const goal = (npc.speed || 7) * pace * [0, 0.4, 0.65, 0.85, 1][sail] * lerp(1, polar(off), 0.6) * k; r.speed = lerp(r.speed, goal, 1 - Math.exp(-dt / 2.4));
    let nx = r.x + Math.sin(r.heading) * r.speed * dt, nz = r.z - Math.cos(r.heading) * r.speed * dt; const d = shoreDist(nx, nz);
    if (d < 8) { seaward(nx, nz, g); nx += g.x * (8 - d); nz += g.z * (8 - d); }
    r.x = nx; r.z = nz; r.reload[0] -= dt; r.reload[1] -= dt;
  }

  return {
    ships, add, remove, trySpawn, active,
    /** Fills the sea when the player sets out */
    reset() { while (ships.length) remove(ships[0]); for (let i = 0; i < WANT; i++) trySpawn(true); },
    clear() { while (ships.length) remove(ships[0]); },
    nearestHostile() { let b = null, bd = 1e9; for (const n of ships) if (active(n) && n.rt.dist < bd) { b = n; bd = n.rt.dist; } return b; },
    update(dt, t, wind, pace, night, over) {
      if ((spawnIn -= dt) <= 0) { spawnIn = 1.6; if (ships.length < WANT) trySpawn(false); }
      for (let i = ships.length - 1; i >= 0; i--) {
        const npc = ships[i], r = npc.rt; steer(npc, dt, wind, pace, over);
        const gone = npc.done && (npc.hull <= 0 || npc.captured); if (gone) r.sink += dt;
        if (r.dist > 820 || r.sink > 16) { remove(npc); continue; }
        // hull against hull
        const min = (r.ship.half + player.half) * 0.52; if (r.dist < min && !gone) { const p = (min - r.dist), ux = (r.x - player.x) / (r.dist || 1), uz = (r.z - player.z) / (r.dist || 1); r.x += ux * p * 0.7; r.z += uz * p * 0.7; player.x -= ux * p * 0.3; player.z -= uz * p * 0.3; player.speed *= 1 - dt * 0.8; r.speed *= 1 - dt * 0.8; }
        const near = r.dist < 520;
        const rel = wrapAngle(wind.dir - r.heading), heel = clamp(-Math.sin(rel) * 0.16 * r.sail / 4 * wind.speed, -0.2, 0.2) + r.rudder * r.speed * 0.006;
        if (near || r.sink) float(r.ship.object, r.x, r.z, r.heading, r.ship.half, r.ship.beam, t, heel, dt, r); else { r.ship.object.position.set(r.x, 0, r.z); r.ship.object.rotation.set(0, -r.heading, heel, 'YXZ'); }
        if (r.sink) { const s = r.sink; r.ship.object.position.y -= s * s * 0.055; r.ship.object.rotation.x += Math.min(0.55, s * 0.05); r.ship.object.rotation.z += Math.min(0.5, s * 0.045); if (s < 9 && Math.random() < dt * 14) fx.burn(r.x, 2.5 - s * 0.2, r.z); if (Math.random() < dt * 8) fx.splash(r.x + (Math.random() - 0.5) * 8, 0, r.z + (Math.random() - 0.5) * 8, 0.6); }
        else if (npc.crippled && near && Math.random() < dt * 5) fx.burn(r.x, 3, r.z);
        r.ship.update(dt, t, { sail: r.sail, windRel: rel, windSpeed: wind.speed, night });
        if (near && !r.sink) r.wake.update(t, r.x - Math.sin(r.heading) * r.ship.half * 0.7, r.z + Math.cos(r.heading) * r.ship.half * 0.7, r.heading, r.speed, r.ship.beam); else r.wake.mesh.visible = false;
        for (let q = r.queue.length - 1; q >= 0; q--) if ((r.queue[q].in -= dt) <= 0) { if (!over && !npc.done) fireGun(npc, r.queue[q], player); r.queue.splice(q, 1); }
      }
    },
  };
}
