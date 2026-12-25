/** The other ships: spawning, routes, pirates, gunnery and sinking. */
import * as THREE from 'three';
import { WORLDS, shutAt, toWorld } from '../core/geo.js';
import { buildShip } from './ship.js';
import { shoreDist, seaward, clearWater, snapToShore } from './coast.js';
import { waveHeight } from './water.js';
import { clamp, lerp, wrapAngle, smooth } from './noise.js';

/** Share of full speed by the bow's angle from the wind's eye: 0.42 in irons, about 0.6 close-hauled, 1 with the wind abeam or on the quarter, 0.84 dead before it. */
export const polar = (off) => lerp(0.42, 1, smooth(0.35, 1.55, off)) * lerp(1, 0.84, smooth(2.35, 3.05, off));
/** Clear of a pursuer: 25 s beyond 90 units, or 8 s beyond 150. */
export const ESCAPE = { near: 90, nearFor: 25, far: 150, farFor: 8 };
export const CHALLENGE = 130;
/** Within this distance of harbour no pirate follows: the guns of Tilbury look down the river, and those of Santiago down the bay. */
export const SAFE = 250;
const g = { x: 0, z: 0 };

/** A ship sits on the waves: height, pitch and roll from three samples. */
export function float(obj, x, z, heading, half, beam, t, heel, dt, st) {
  const sx = Math.sin(heading), sz = -Math.cos(heading), f = half * 0.75, b = beam * 1.1;
  const hb = waveHeight(x + sx * f, z + sz * f, t), hs = waveHeight(x - sx * f, z - sz * f, t), hp = waveHeight(x - sz * b, z + sx * b, t), hq = waveHeight(x + sz * b, z - sx * b, t);
  const y = (hb + hs) * 0.32 + (hp + hq) * 0.18, pitch = Math.atan2(hb - hs, 2 * f) * 0.85, roll = Math.atan2(hp - hq, 2 * b) * 0.45 + heel, k = 1 - Math.exp(-dt * 5);
  st.y = lerp(st.y, y, k); st.pitch = lerp(st.pitch, pitch, k); st.roll = lerp(st.roll, roll, k);
  obj.position.set(x, st.y, z); obj.rotation.set(st.pitch, -heading, st.roll, 'YXZ');
}

export function createFleet({ scene, game, bus, quality, water, fx, player, world = WORLDS.europe }) {
  const B = world.bounds, HOME = toWorld(world.port.lon, world.port.lat), SAFES = world.harbours.map((p) => ({ ...toWorld(p.lon, p.lat), guns: p.id === 'london' ? 'Tilbury' : p.short })), EDGE = toWorld(B.west, B.north, world), EDGE2 = toWorld(B.east, B.south, world);
  const inside = (x, z, m) => x > EDGE.x + m && x < EDGE2.x - m && z > EDGE.z + m && z < EDGE2.z - m && !shutAt(world, x - m, z - m);
  const ships = [], WANT = quality.level === 'low' ? 7 : 10, detail = quality.level === 'low' ? 0 : 1;
  let spawnIn = 0;
  const freeSpot = (x, z) => inside(x, z, 60) && shoreDist(x, z) > 34 && ships.every((n) => Math.hypot(n.rt.x - x, n.rt.z - z) > 60);

  function add(npc, x, z, heading) {
    const ship = buildShip({ classId: npc.cls || { pirate: 'pinnace', navy: 'race', fisher: 'hoy', merchant: 'flyboat' }[npc.kind], flag: npc.kind === 'navy' ? 'navy' : npc.flag, look: npc.villain ? 'villain' : npc.kind, detail, scale: npc.kind === 'fisher' ? 0.8 : 1 });
    npc.rt = { x, z, heading, speed: 0, rudder: 0, sail: 3, ship, wake: water.createWake(), reload: [2, 2], goal: null, think: Math.random(), y: 0, pitch: 0, roll: 0, sink: 0, lost: 0, clear: 0, escape: 0, challenged: false, leave: false, mark: null, dist: Math.hypot(x - player.x, z - player.z), queue: [] };
    scene.add(ship.object); ships.push(npc); return npc;
  }
  function remove(npc) { const r = npc.rt; if (r.mark?.ship === npc) r.mark.ship = null; scene.remove(r.ship.object); r.ship.dispose(); r.wake.dispose(); ships.splice(ships.indexOf(npc), 1); }
  function trySpawn(near) {
    for (let i = 0; i < 14; i++) {
      const a = player.speed > 4 && Math.random() < 0.7 ? player.heading + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283, d = near ? 230 + Math.random() * 400 : 470 + Math.random() * 220;
      const x = player.x + Math.sin(a) * d, z = player.z - Math.cos(a) * d; if (!freeSpot(x, z)) continue;
      const npc = game.spawnNpc(Math.random, { x, z }); if (!npc) return;
      return add(npc, x, z, Math.random() * 6.283);
    }
  }
  // ---------- villains and hunted ships wait where the chart says
  const marks = new Map();
  function markOf(w) {
    let m = marks.get(w.key); if (m) return m;
    const p = toWorld(w.lon, w.lat), q = shoreDist(p.x, p.z) < 60 ? snapToShore(p.x, p.z, 62) : p; m = { key: w.key, x: q.x, z: q.z, wanted: true, ship: null }; marks.set(w.key, m); return m;
  }
  /** list from game.wantedNear(). Called about once a second. */
  function tendWanted(list) {
    for (const m of marks.values()) m.wanted = false;
    for (const w of list) {
      const m = markOf(w); m.wanted = true; if (m.ship) continue;
      const pd = Math.hypot(m.x - player.x, m.z - player.z); let bx = 0, bz = 0, best = -1e9;
      for (let i = 0; i < 40; i++) { // prefers open water some way off, so that nobody pops up alongside; when the captain waits on the mark, a little outside it
        const a = i * 2.4 + Math.random(), d = (pd < 130 && i > 14 ? 150 : 78) * Math.sqrt(Math.random()), x = m.x + Math.sin(a) * d, z = m.z - Math.cos(a) * d; if (!inside(x, z, 40) || shoreDist(x, z) < 26) continue;
        const q = Math.hypot(x - player.x, z - player.z), v = Math.min(q, 190) - d * 0.25 - (clearWater(x, z, player.x, player.z, 12) ? 0 : 40) - (ships.some((n) => Math.hypot(n.rt.x - x, n.rt.z - z) < 30) ? 60 : 0); if (v > best) { best = v; bx = x; bz = z; }
      }
      if (best < -1e8) { bx = m.x; bz = m.z; }
      const npc = w.npc(); if (!npc) continue;
      add(npc, bx, bz, Math.atan2(player.x - bx, -(player.z - bz)) + (Math.random() - 0.5)); npc.rt.mark = m; m.ship = npc; npc.rt.speed = 6;
    }
  }
  function newGoal(npc) {
    const r = npc.rt, m = r.mark;
    if (m) { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = 30 + Math.random() * 70, x = m.x + Math.sin(a) * d, z = m.z - Math.cos(a) * d; if (shoreDist(x, z) > 24 && Math.hypot(x - r.x, z - r.z) > 40) { r.goal = { x, z }; return; } } r.goal = { x: m.x, z: m.z }; return; }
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
    let want = r.heading, sail = 3, k = 1; const pirate = npc.kind === 'pirate';
    if (npc.mood === 'paid' || (npc.done && npc.hull > 0 && !npc.captured)) { r.leave = true; npc.hostile = false; }
    const guns = pirate && active(npc) && !npc.crippled && SAFES.find((p) => Math.hypot(player.x - p.x, player.z - p.z) < SAFE)?.guns; if (guns) { // home waters
      if (npc.fought || r.challenged) bus.emit('toast', { text: `The ${npc.name} turns back. No pirate comes under the guns of ${guns}.`, kind: 'good' });
      if (npc.fought) { npc.fought = false; game.battleEnd({ npc, result: 'fled' }); } r.leave = true; npc.hostile = false; npc.mood = 'calm'; r.escape = 0;
    }
    if (r.leave) { want = Math.atan2(-dx, dz); sail = 4; r.escape = 0; }                    // paid off: gone for good
    else if (npc.done || npc.hull <= 0) { sail = 0; k = 0; } else if (active(npc) && !over && dist < 460) {
      const range = npc.gunRange || 30, bear = Math.atan2(dx, -dz), run = npc.mood === 'run', engaged = npc.fought || run || r.challenged;
      if (!npc.guns || (npc.wronged && npc.kind !== 'navy')) { want = bear + Math.PI; sail = 4; } else if (dist < (engaged ? 460 : r.mark ? 350 : 170)) {
        sail = 4;
        if (pirate && !engaged && dist > CHALLENGE * 0.8) { const T = clamp(dist / (r.speed + player.speed + 4), 0, 9); want = Math.atan2(dx + Math.sin(player.heading) * player.speed * T, -(dz - Math.cos(player.heading) * player.speed * T)); } // cuts the corner
        else if (dist > range * 0.72) want = bear + clamp(wrapAngle(player.heading - bear), -0.5, 0.5) * 0.6; // lead the target a little
        else { const l = wrapAngle(bear + 1.571 - r.heading), q = wrapAngle(bear - 1.571 - r.heading); want = r.heading + (Math.abs(l) < Math.abs(q) ? l + 0.12 : q - 0.12) * (dist < 15 ? 1 : 0.9); if (dist < 14) want = bear + (Math.abs(l) < Math.abs(q) ? 1.9 : -1.9); k = clamp(0.35 + player.speed / Math.max(4, npc.speed * pace) * 0.55, 0.35, 0.9); }
        if (pirate && !npc.fought) {
          if (!r.challenged && dist < CHALLENGE) { r.challenged = true; r.clear = r.lost = 0; game.challenged?.(npc); }
          else if (r.challenged && dist < (run ? range : Math.max(70, range * 1.7))) game.battleStart(npc);
        }
      } else sail = 2;
      const side = wrapAngle(bear - r.heading) > 0 ? 1 : -1, off = Math.abs(Math.abs(wrapAngle(bear - r.heading)) - 1.571), si = side > 0 ? 1 : 0;
      if (npc.fought && npc.guns && dist < range && off < 0.6 && r.reload[si] <= 0) { volley(npc, side, player, dist); r.reload[si] = 5.2 + Math.random() * 1.6; }
      if (npc.crippled) k *= 0.45; else if (run) k *= 0.96; // a stern chase is a long chase
      if (engaged) { // out of reach long enough: the chase is over
        r.clear = dist > ESCAPE.near ? r.clear + dt : Math.max(0, r.clear - dt * 3); r.lost = dist > ESCAPE.far ? r.lost + dt : 0; r.escape = Math.min(1, Math.max(r.clear / ESCAPE.nearFor, r.lost / ESCAPE.farFor));
        if (r.escape >= 1 || dist > 400) {
          if (npc.fought) game.battleEnd({ npc, result: 'fled' }); else if (pirate) bus.emit('toast', { text: `You have shaken off the ${npc.name}.`, kind: 'good' });
          r.lost = r.clear = r.escape = 0; r.challenged = false; if (pirate) { npc.hostile = false; npc.mood = 'calm'; r.calm = r.mark ? 25 : 60; r.goal = null; }
        }
      }
    } else {
      r.escape = 0; if (r.calm > 0 && (r.calm -= dt) <= 0 && pirate && !npc.done) npc.hostile = true;
      if (!r.goal || Math.hypot(r.goal.x - r.x, r.goal.z - r.z) < 30) newGoal(npc);
      want = Math.atan2(r.goal.x - r.x, -(r.goal.z - r.z)); sail = npc.kind === 'fisher' || r.mark ? 2 : 3;
      if (r.waitT > 0) { r.waitT -= dt; k = 0.15; }                 // heaves to after being hailed
      if (dist < 34 && !active(npc)) { const b = Math.atan2(dx, -dz); if (Math.abs(wrapAngle(b - want)) < 0.9) want = b + (wrapAngle(want - b) >= 0 ? 1 : -1); k = Math.min(k, 0.7); }
    }
    // keep off the shore
    const sx = Math.sin(r.heading), sz = -Math.cos(r.heading), d1 = shoreDist(r.x + sx * 34, r.z + sz * 34), d0 = shoreDist(r.x, r.z);
    if (d1 < 20 || d0 < 14) { seaward(r.x + sx * 18, r.z + sz * 18, g, 12); const away = Math.atan2(g.x, -g.z), rel = wrapAngle(away - r.heading); want = r.heading + clamp(rel, -1.4, 1.4); if (d0 < 20 || d1 < 6) r.goal = null; }
    r.rudder = lerp(r.rudder, clamp(wrapAngle(want - r.heading) * 1.8, -1, 1), 1 - Math.exp(-dt * 2.5));
    r.heading = wrapAngle(r.heading + r.rudder * (npc.turn || 0.4) * (0.4 + 0.6 * clamp(r.speed / 8, 0, 1)) * dt);
    r.sail = sail; const off = Math.abs(wrapAngle(wind.dir + Math.PI - r.heading));
    const goal = (npc.speed || 7) * pace * [0, 0.4, 0.65, 0.85, 1][sail] * lerp(1, polar(off), 0.6) * (0.74 + 0.36 * wind.speed) * k; r.speed = lerp(r.speed, goal, 1 - Math.exp(-dt / 2.4));
    let nx = r.x + Math.sin(r.heading) * r.speed * dt, nz = r.z - Math.cos(r.heading) * r.speed * dt; const d = shoreDist(nx, nz);
    if (d < 8) { seaward(nx, nz, g); nx += g.x * (8 - d); nz += g.z * (8 - d); }
    if (world.id === 'europe' && nx < HOME.x + 20 && nx > HOME.x - 120 && Math.abs(nz - HOME.z) < 60) { nx = HOME.x + 20; r.goal = null; } // nothing with a mast passes the bridge
    r.x = nx; r.z = nz; r.reload[0] -= dt; r.reload[1] -= dt;
  }

  return {
    ships, add, remove, trySpawn, active, tendWanted, marks,
    /** Someone the captain chose to run from is still in chase. */
    chased() { for (const n of ships) if (n.mood === 'run' && active(n) && n.rt.dist < 420) return true; return false; },
    /** Fills the sea when the player sets out */
    reset() { while (ships.length) remove(ships[0]); marks.clear(); for (let i = 0; i < WANT; i++) trySpawn(true); },
    clear() { while (ships.length) remove(ships[0]); },
    nearestHostile() { let b = null, bd = 1e9; for (const n of ships) if (active(n) && n.rt.dist < bd) { b = n; bd = n.rt.dist; } return b; },
    update(dt, t, wind, pace, night, over) {
      if ((spawnIn -= dt) <= 0) { spawnIn = 1.6; let n = 0; for (const q of ships) if (!q.rt.mark && !q.rt.leave) n++; if (n < WANT) trySpawn(false); }
      for (let i = ships.length - 1; i >= 0; i--) {
        const npc = ships[i], r = npc.rt; steer(npc, dt, wind, pace, over);
        const gone = npc.done && (npc.hull <= 0 || npc.captured); if (gone) r.sink += dt;
        if (r.dist > (r.mark ? 960 : r.leave ? 480 : 820) || r.sink > 16 || (r.mark && !r.mark.wanted && !npc.fought && r.dist > 500)) { remove(npc); continue; }
        if (gone && r.mark) { r.mark.ship = null; r.mark = null; }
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
