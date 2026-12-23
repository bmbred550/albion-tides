/**
 * Small things that turn up when the sea has been quiet: floating crates, a signal, castaways, a race.
 * The game chooses what (game.nextDiversion), this file puts it on the water ahead, and game.openDiversion tells the story.
 */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { boat } from './towns.js';
import { buildShip } from './ship.js';
import { shoreDist, clearWater } from './coast.js';
import { waveHeight } from './water.js';
import { float, polar } from './fleet.js';
import { clamp, lerp, wrapAngle, rng } from './noise.js';

const REACH = 55, RACE = 900;
const HAIL = { pies: 'A pie boat, and it smells of pie', swans: 'A great many swans, in good order', hay: 'A haystack, sailing', boys: 'Small boys on a raft', eels: 'An eel man, standing up', chair: 'An armchair, afloat', coffin: 'A long black box', onions: 'Onions. Hundreds of onions', chart: 'Wreckage, and a map case', light: 'A mirror flashing from a rock', pilot: 'A skiff, and an old man shouting', pig: 'A pig, swimming', smuggler: 'A skiff in a great hurry', letter: 'The mail boat, going in circles', preacher: 'A man in a barrel',  flotsam: 'Crates in the water', signal: 'Smoke, and somebody waving', castaway: 'A raft', race: 'A smart sloop, and she is showing off', chase: 'A sail in a great hurry', whale: 'She blows! A spout' };
const flagOn = (k, x, y, z, w, h, c) => { for (const e of [0, 1]) { const q = [[x, y, z], [x + w, y - 0.15, z + 0.3], [x + w, y - 0.15 + h, z + 0.3], [x, y + h, z]]; if (e) q.reverse(); k.quad(...q, c); } };
const man = (k, x, y, z, coat) => { k.box(x, y, z, 0.5, 0.75, 0.32, '#4a3a2c', 0.95); k.box(x, y + 0.75, z, 0.62, 0.8, 0.36, coat, 0.9); k.rock(x, y + 1.82, z, 0.27, '#d9a77e', 2, 1, 1); k.box(x, y + 2.02, z, 0.6, 0.1, 0.6, '#3b2a1e'); };
const BUILD = {
  flotsam(k, few) {
    const r = rng(5); if (!few) for (const [x, z, s, a] of [[0, 0, 2.1, 0.3], [3.4, 1.6, 1.6, 1], [-3, 2.2, 1.8, 0.7], [1.4, -3.4, 1.5, 0.1], [-4.4, -2.2, 1.3, 1.3], [5.6, -2, 1.2, 0.5]]) { k.at(x, -s * 0.45, z, a); k.box(0, 0, 0, s, s, s, '#a5753f'); for (const e of [-1, 1]) { k.box(e * s * 0.42, -0.02, 0, s * 0.18, s + 0.06, s + 0.06, '#7a5228'); } }
    for (const [x, z] of [[2.6, -1.2], [-1.6, 4.2], [-6, 0.6]]) { k.at(x, -0.1, z, r() * 6); k.cyl(0, -0.4, 0, 0.62, 0.62, 1.4, '#8a5a30', 9); k.cyl(0, 0.1, 0, 0.7, 0.7, 0.18, '#3b3a38', 9); }
    k.at(-0.6, 0, 0.8, 0.4); k.quad([-0.14, -1, 0], [0.14, -1, 0], [1.5, 7.2, 0.3], [1.3, 7.2, 0.3], '#6b4a2c'); k.quad([0.14, -1, 0], [-0.14, -1, 0], [1.3, 7.2, 0.3], [1.5, 7.2, 0.3], '#6b4a2c'); flagOn(k, 1.3, 4.6, 0.25, 3.4, 2.2, '#c9382c');
  },
  signal(k) { boat(k, 0, 0.35, 0, 0, 2.3, true); k.at(0, 0, 0); man(k, 0.1, 0.9, -1.8, '#c9a13a'); man(k, -0.3, 0.9, 1.9, '#3d6a7c'); k.box(0.2, 0.9, 0.2, 1.1, 0.5, 1.1, '#4a4038'); k.glow = 2.4; k.cyl(0.2, 1.4, 0.2, 0.45, 0.1, 0.9, '#e2722a', 6); k.glow = 0; flagOn(k, 0, 9, 0.7, 2.8, 1.7, '#e08a24'); },
  castaway(k) {
    for (let i = 0; i < 7; i++) k.box(-2.1 + i * 0.7, -0.25, 0, 0.62, 0.55, 5.2 + (i % 3) * 0.6, i % 2 ? '#8a6238' : '#a07a48'); for (const z of [-1.6, 1.6]) k.box(0, 0.3, z, 5, 0.22, 0.34, '#6b4a2c');
    k.cyl(0.2, 0, -0.6, 0.13, 0.09, 6.8, '#6b4a2c', 6); flagOn(k, 0.2, 4.4, -0.6, 2.6, 2, '#f1ead8'); man(k, -1.1, 0.45, 0.7, '#a8432f'); k.box(1.2, 0.4, 1.2, 0.9, 0.8, 0.8, '#7a5228'); k.box(1.3, 0.4, -0.9, 0.8, 0.4, 1.5, '#5a6e58');
  },
  // special ones, by the game's id
  chair(k) { BUILD.flotsam(k, true); k.at(1.2, 0.1, 0, 0.6, 2.1); const c = '#7a4a26'; k.box(0, 0, 0, 1.3, 0.75, 1.2, c); k.box(0, 0.75, -0.52, 1.3, 1.5, 0.2, c); for (const e of [-1, 1]) k.box(e * 0.58, 0.75, 0.05, 0.16, 0.5, 1.1, '#93602f'); k.box(0, 0.75, 0.05, 1, 0.14, 0.95, '#a8432f'); k.rock(0, 1.2, 0, 0.33, '#e08a34', 3, 1.1); k.rock(0, 1.68, 0.16, 0.22, '#e08a34', 4, 1); for (const e of [-1, 1]) k.cyl(e * 0.12, 1.8, 0.16, 0.08, 0, 0.18, '#c9742a', 4); },
  swans(k) { for (let i = 0; i < 14; i++) { const a = i * 2.4, q = 3 + (i % 5) * 1.9; k.at(Math.cos(a) * q, 0, Math.sin(a) * q, 0.3 + (i % 3) * 0.4, 1.7); k.rock(0, 0.25, 0, 0.62, '#fbfaf4', i, 0.62, 1); k.cyl(0, 0.4, -0.55, 0.11, 0.09, 1.2, '#fbfaf4', 6); k.rock(0, 1.66, -0.62, 0.17, '#fbfaf4', i, 0.9, 1); k.box(0, 1.56, -0.86, 0.09, 0.08, 0.26, '#e2722a'); } k.at(0, 0, 0); boat(k, 0, 0.35, 0, 0, 1.7, false); man(k, 0, 0.8, 0.5, '#a8232c'); },
  hay(k) { boat(k, 0, 0.35, 0, 0, 3.1, false); k.at(0, 0, 0); k.box(0, 1.1, 0.4, 3, 2.5, 5.4, '#d9b85a', 0.86); k.box(0, 3.5, 0.4, 2.2, 0.9, 4.4, '#e3c670', 0.7); man(k, 0, 1, -3.6, '#5b6b3a'); flagOn(k, 0, 4.4, 1, 1.8, 1.1, '#c9382c'); },
  coffin(k) { BUILD.flotsam(k, true); k.at(1.4, -0.3, 0, 0.5, 1.7); k.box(0, 0, 0, 1.5, 0.95, 3.8, '#2e2620', 0.94); k.box(0, 0.95, 0, 1.3, 0.12, 3.6, '#40352b'); k.box(0, 1.07, 0, 0.16, 0.05, 2.2, '#c9a13a'); k.box(0, 1.07, -0.5, 0.8, 0.05, 0.16, '#c9a13a'); },
  onions(k) { BUILD.flotsam(k, true); const r = rng(8); for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = 2 + r() * 9; k.at(0, 0, 0); k.rock(Math.cos(a) * q, 0.12, Math.sin(a) * q, 0.42 + r() * 0.3, ['#d99a3c', '#c9803a', '#e8c078', '#a8476a'][i % 4], i, 1, 1); } },
  pig(k) { k.at(0, 0, 0, 0, 2.6); const c = '#eba79a'; k.rock(0, 0.2, 0.2, 0.75, c, 11, 0.8, 1); k.rock(0, 0.2, -0.6, 0.68, c, 12, 0.8, 1); k.rock(0, 0.75, -1.25, 0.5, c, 13, 0.95, 1); k.cyl(0, 0.62, -1.8, 0.2, 0.2, 0.3, '#d97f72', 7); for (const e of [-1, 1]) { k.cyl(e * 0.28, 1.05, -1.15, 0.17, 0, 0.4, '#d97f72', 4); k.box(e * 0.2, 0.85, -1.62, 0.09, 0.09, 0.09, '#1c1512'); } k.box(0, 0.7, 0.95, 0.08, 0.4, 0.08, '#d97f72'); },
  smuggler(k) { boat(k, 0, 0.35, 0, Math.PI, 2.2, false); k.at(0, 0, 0); man(k, 0.2, 0.9, 1.6, '#2e2a33'); man(k, -0.2, 0.9, -0.4, '#3b3022'); for (let i = 0; i < 6; i++) k.cyl(i % 2 ? 0.5 : -0.5, 0.8, -1.4 - (i >> 1) * 0.7, 0.34, 0.34, 0.8, '#7a4f2a', 7); k.cyl(0, 0.8, 0.6, 0.12, 0.08, 7, '#5a3f28', 5); for (const e of [0, 1]) { const q = [[0.05, 1.9, 0.6], [2.6, 2.1, 1.9], [0.05, 7.4, 0.6]]; if (e) q.reverse(); k.tri(...q, '#5b4a44'); } },
  letter(k) { boat(k, 0, 0.35, 0, Math.PI, 2.2, false); k.at(0, 0, 0); man(k, 0, 0.9, 1.4, '#a8232c'); k.box(0, 0.9, -1, 1.3, 0.9, 1.1, '#d9c79a'); k.cyl(0, 0.8, 0.3, 0.12, 0.08, 7.6, '#5a3f28', 5); for (const e of [0, 1]) { const q = [[0.05, 2, 0.3], [3, 2, 1.5], [0.05, 7.4, 0.3]]; if (e) q.reverse(); k.tri(...q, '#f1ead8'); } flagOn(k, 0, 7.4, 0.3, 2.2, 1.1, '#c9382c'); },
  light(k) { k.rock(0, 0, 0, 4.6, '#6d675d', 31, 0.55, 2); k.rock(3.8, 0, 2, 2.6, '#6d675d', 32, 0.5, 1); man(k, 0.2, 2.2, 0, '#22252c'); k.box(0.7, 3.9, 0.2, 0.5, 0.6, 0.1, '#e9f2f4'); flagOn(k, -1.4, 5, 0, 2, 1.4, '#f1ead8'); k.cyl(-1.4, 1.5, 0, 0.09, 0.07, 5, '#6b4a2c', 5); },
  preacher(k) { k.cyl(0, -1.1, 0, 1.25, 1.35, 2.7, '#8a5a30', 11); for (const y of [-0.1, 1]) k.cyl(0, y, 0, 1.42, 1.42, 0.2, '#3b3a38', 11); man(k, 0, 0.9, 0, '#1d1a1c'); k.box(0, 2.35, 0.2, 0.7, 0.2, 0.2, '#f6f1e2'); k.cyl(1, 0.6, 0, 0.08, 0.06, 6, '#6b4a2c', 5); flagOn(k, 1, 4.8, 0, 2.2, 1.7, '#f1ead8'); },
  buoys(k) { for (const e of [-1, 1]) { k.at(e * 34, 0, 0, 0, 1.9); k.cyl(0, -0.8, 0, 2.1, 1.7, 1.9, '#b93a2b', 10); k.cyl(0, 1.1, 0, 1.7, 0.3, 1.1, '#f1ead8', 10); k.cyl(0, 1.9, 0, 0.16, 0.1, 10.5, '#6b4a2c', 6); flagOn(k, 0, 8.6, 0, 5.4, 3.4, '#f2c230'); flagOn(k, 0, 8.6, 0.05, 2.7, 3.4, '#c9382c'); } },
};

export function createDiversions({ scene, game, bus, fx, material, quality, water, player: pl, sfx }) {
  let cur = null, race = null; const st = { y: 0, pitch: 0, roll: 0 }, toast = (text, kind = 'info') => bus.emit('toast', { text, kind });
  const mesh = (fn) => { const k = new Kit(); fn(k); return new THREE.Mesh(k.geometry(), material); };
  function ahead(from, heading, d0, d1, wide, clear = 34) {
    for (let i = 0; i < 26; i++) { const a = heading + (i % 2 ? 1 : -1) * (0.06 + wide * i / 26) , d = d1 - (d1 - d0) * (i / 26), x = from.x + Math.sin(a) * d, z = from.z - Math.cos(a) * d; if (shoreDist(x, z) > clear && clearWater(from.x, from.z, x, z, Math.min(clear * 0.6, Math.max(5, shoreDist(from.x, from.z) - 2)))) return { x, z, a }; }
    return null;
  }
  function drop() { if (!cur) return; if (cur.mesh) { scene.remove(cur.mesh); cur.mesh.geometry.dispose(); } if (cur.ship) { scene.remove(cur.ship.object); cur.ship.dispose(); cur.wake.dispose(); } cur = null; }
  function endRace(won, quiet) {
    if (!race) return; const r = race; race = null; scene.remove(r.buoys); r.buoys.geometry.dispose(); cur = r.cur; cur.leaving = 14;
    if (!quiet) game.raceEnd?.({ won, id: r.cur.d.id });
  }
  const api = {
    get cur() { return cur; }, get race() { return race; }, REACH,
    clear() { if (race) { cur = race.cur; scene.remove(race.buoys); race.buoys.geometry.dispose(); race = null; } drop(); },
    /** Puts d on the water ahead. Returns false when there is no room. */
    place(d) {
      if (race || cur && api.coming()) return false; drop();
      const p = (d.river ? null : ahead(pl, pl.heading, 230, 330, 0.9) || ahead(pl, pl.heading, 150, 230, 1.6, 24)) || (d.kind !== 'race' ? ahead(pl, pl.heading, 110, 210, 0.8, 9) : null); if (!p) return false;
      cur = { d, kind: d.kind, x: p.x, z: p.z, heading: Math.random() * 6.28, t: 0, puff: 0, best: 1e9, speed: 0, done: false, leaving: 0 };
      if (d.kind === 'race') { cur.ship = buildShip({ classId: d.id === 'apprentice' ? 'pinnace' : 'balinger', flag: d.flag || 'dutch', colors: ['#d9a92c', '#f6f1e2'], detail: quality.level === 'low' ? 0 : 1 }); cur.wake = water.createWake(); cur.heading = pl.heading; scene.add(cur.ship.object); }
      else { cur.mesh = mesh(BUILD[d.id] || BUILD[d.kind] || BUILD.flotsam); cur.runs = d.kind === 'chase' ? { pig: 0.34, letter: 0.22 }[d.id] || 0.55 : 0; scene.add(cur.mesh); }
      const rel = wrapAngle(Math.atan2(p.x - pl.x, -(p.z - pl.z)) - pl.heading), side = Math.abs(rel) < 0.2 ? 'dead ahead' : rel > 0 ? 'on the starboard bow' : 'on the port bow';
      toast(d.hail || `${HAIL[d.id] || HAIL[d.kind] || 'Something in the water'} ${side}!`, 'info'); bus.emit('sfx', d.kind === 'race' || d.kind === 'signal' ? 'bell' : 'gull'); return true;
    },
    /** Still ahead or close by, so worth waiting for. */
    coming() { return !!cur && !cur.done && (cur.asked || api.dist() < 90 || (cur.t < 45 && api.dist() < cur.best + 50)); },
    dist() { return cur ? Math.hypot(cur.x - pl.x, cur.z - pl.z) : 1e9; },
    ready() { return !!cur && !cur.done && !race && api.dist() < REACH; },
    open() { const c = cur; if (!c) return; c.done = true; const r = game.openDiversion?.(c.d); if (c.kind === 'race' && r !== false) c.asked = true; else c.leaving = 6; },
    /** Lays the finish line and starts the rival. */
    startRace() {
      const c = cur; if (!c || race) return false; let p = null; for (const L of [RACE, 760, 620, 480]) { p = ahead(pl, pl.heading, L * 0.92, L, 1.3, 46) || null; if (p) break; }
      if (!p) { c.asked = false; c.leaving = 6; game.raceEnd?.({ won: false, id: c.d.id, cancelled: true }); toast('No room for a race here. She waves, and all stakes are off.', 'info'); return false; }
      const a = Math.atan2(p.x - pl.x, -(p.z - pl.z)), L = Math.hypot(p.x - pl.x, p.z - pl.z), b = mesh(BUILD.buoys); b.position.set(p.x, 0, p.z); b.rotation.y = -a; scene.add(b);
      const side = wrapAngle(Math.atan2(c.x - pl.x, -(c.z - pl.z)) - a) >= 0 ? 1 : -1; c.x = pl.x + Math.cos(a) * 26 * side; c.z = pl.z + Math.sin(a) * 26 * side; if (shoreDist(c.x, c.z) < 14) { c.x = pl.x - Math.cos(a) * 26 * side; c.z = pl.z - Math.sin(a) * 26 * side; }
      c.heading = a; c.speed = Math.max(4, pl.speed); c.wake.reset?.(); race = { x: p.x, z: p.z, a, L, t: 0, buoys: b, cur: c, skill: 0.9 + Math.random() * 0.08, you: 0, rival: 0, left: L }; c.asked = false; cur = c;
      toast(`Race! First between the red and gold buoys, ${Math.round(L / 10) * 10} fathoms ahead.`, 'good'); bus.emit('sfx', 'bell'); return true;
    },
    endRace,
    /** vmax: the player's own best speed, so that the rival is always beatable by good sailing. */
    update(dt, t, wind, vmax, night, paused) {
      const c = cur; if (!c) return; c.t += dt; const dist = Math.hypot(c.x - pl.x, c.z - pl.z); c.best = Math.min(c.best, dist);
      if (c.asked && !paused) { if (c.d.declined || c.d.accepted === false) { c.asked = false; c.leaving = 10; } else api.startRace(); }
      if (c.ship) {
        let want = c.heading, goal = vmax * 0.55;
        if (race) { want = Math.atan2(race.x - c.x, -(race.z - c.z)); const off = Math.abs(wrapAngle(wind.dir + Math.PI - c.heading)); goal = vmax * race.skill * polar(off) * (0.74 + 0.36 * wind.speed); }
        else if (!c.done) { goal = dist < 90 ? Math.min(vmax * 0.7, pl.speed * 0.85) : vmax * 0.25; want = dist < 120 ? pl.heading : c.heading; } else if (c.leaving) goal = vmax * 0.8;
        const s1 = shoreDist(c.x + Math.sin(c.heading) * 40, c.z - Math.cos(c.heading) * 40); if (s1 < 18) want = c.heading + 1.2;
        c.heading = wrapAngle(c.heading + clamp(wrapAngle(want - c.heading) * 1.4, -0.7, 0.7) * dt); c.speed = lerp(c.speed, goal, 1 - Math.exp(-dt / 2.4));
        c.x += Math.sin(c.heading) * c.speed * dt; c.z -= Math.cos(c.heading) * c.speed * dt;
        const min = (c.ship.half + pl.half) * 0.6; if (dist < min && dist > 0.1) { const q = (min - dist) / dist; c.x += (c.x - pl.x) * q; c.z += (c.z - pl.z) * q; }
        const rel = wrapAngle(wind.dir - c.heading); float(c.ship.object, c.x, c.z, c.heading, c.ship.half, c.ship.beam, t, clamp(-Math.sin(rel) * 0.16 * wind.speed, -0.2, 0.2), dt, st);
        c.ship.update(dt, t, { sail: race ? 4 : 3, windRel: rel, windSpeed: wind.speed, night }); c.wake.update(t, c.x - Math.sin(c.heading) * c.ship.half * 0.7, c.z + Math.cos(c.heading) * c.ship.half * 0.7, c.heading, c.speed, c.ship.beam);
      } else {
        if (c.runs) { // tries to get away, never very well
          const flee = c.d.id === 'letter' ? c.heading + 0.5 : dist < 260 ? Math.atan2(c.x - pl.x, -(c.z - pl.z)) + Math.sin(c.t * 0.5) * 0.5 : c.heading, s1 = shoreDist(c.x + Math.sin(c.heading) * 34, c.z - Math.cos(c.heading) * 34);
          c.heading = wrapAngle(c.heading + clamp(wrapAngle((s1 < 16 ? c.heading + 1.4 : flee) - c.heading) * 1.5, -0.8, 0.8) * dt);
          c.speed = lerp(c.speed, c.done ? 0 : vmax * c.runs, 1 - Math.exp(-dt)); c.x += Math.sin(c.heading) * c.speed * dt; c.z -= Math.cos(c.heading) * c.speed * dt;
          if (dist < 420 && Math.random() < dt * (c.d.id === 'pig' ? 14 : 6)) fx.spray(c.x - Math.sin(c.heading) * 3, 0.4, c.z + Math.cos(c.heading) * 3, 0, 0);
        } else c.heading += dt * 0.05;
        float(c.mesh, c.x, c.z, c.heading, 2.6, 2, t, 0, dt, st);
        if (dist < 700 && (c.puff -= dt) <= 0) { if (c.kind === 'signal' && c.d.id !== 'light' && !c.done) { c.puff = 0.22; fx.column(c.x, 3, c.z, 0.95, 0.5, 0.2, 1.1); } else c.puff = 0.5; }
        if (c.leaving && c.leaving < 2.5) c.mesh.position.y -= (2.5 - c.leaving) * 2.4;
      }
      if (race) {
        const r = race, prog = (x, z) => 1 + ((x - r.x) * Math.sin(r.a) - (z - r.z) * Math.cos(r.a)) / r.L, across = (x, z) => Math.abs((x - r.x) * Math.cos(r.a) + (z - r.z) * Math.sin(r.a));
        r.t += dt; r.buoys.position.y = waveHeight(r.x, r.z, t) * 0.5; r.you = clamp(prog(pl.x, pl.z), 0, 1); r.rival = clamp(prog(c.x, c.z), 0, 1); r.left = Math.hypot(r.x - pl.x, r.z - pl.z);
        if (r.you >= 1 && across(pl.x, pl.z) < 46) endRace(true); else if (r.rival >= 1) endRace(false); else if (r.left > r.L + 260 || r.t > 150) { toast('You are out of the race. He waves his hat.', 'info'); endRace(false); }
        return;
      }
      if (c.leaving) { if ((c.leaving -= dt) <= 0 && (!c.ship || dist > 160 || c.leaving < -20)) drop(); return; }
      if (!c.done && !c.asked && (dist > 520 || (c.t > 12 && dist > c.best + 170) || c.t > 110)) { game.dropDiversion?.(c.d); drop(); }
    },
  };
  return api;
}
