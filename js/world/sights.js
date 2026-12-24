/**
 * Models for discoveries, landing places and fishing grounds.
 * placeSight(sight) finds a sensible spot: rocks stand in the water, castles on the shore.
 */
import * as THREE from 'three';
import { toWorld } from '../core/geo.js';
import { shoreDist, seaward, snapToShore } from './coast.js';
import { groundHeight, region } from './land.js';
import { Kit } from './kit.js';
import { castle, boat } from './towns.js';
import { rng, hashStr, clamp } from './noise.js';
import { U, SKY_GLSL } from './shade.js';
import { FAR_RULE, FAR_BUILD, FAR_LIVE } from './farsights.js';
import { SEA_RULE, SEA_HIT, SEA_BUILD, SEA_LIVE } from './seas/index.js';
import { LOW_RULE, LOW_HIT, LOW_BUILD, LOW_LIVE } from './lowsights.js';

const CHALK = '#ebe7da', STONE = '#7d766a', DARK = '#57524a', GRASS = '#5d7a2e', SAND = '#c9b37e';
// [min, max] allowed shore distance, > 0 is water. hit = collision radius
const RULE = {
  cliffs: [-9, -6], stonehenge: [-40, -12], arch: [5, 9], stack: [9, 900], castle: [-26, -15], abbey: [-20, -12], lighthouse: [-14, -8], wreck: [9, 900], whale: [45, 900], seals: [11, 900],
  puffins: [12, 900], island: [16, 900], giant: [-60, -14], ruin: [-14, -8], sandbank: [15, 900], needles: [12, 900], causeway: [2, 3.5], tower: [-12, -7], fossil: [1, 3], whirlpool: [30, 900], beacon: [-14, -8], ...FAR_RULE, ...LOW_RULE, ...SEA_RULE,
};
const HIT = { arch: 6, stack: 6, seals: 5, puffins: 7, island: 15, needles: 9, sandbank: 11, wreck: 5, causeway: 7, ...LOW_HIT, ...SEA_HIT };

export function placeSight(s) {
  const model = RULE[s.model] ? s.model : 'beacon', [lo, hi] = RULE[model], w = toWorld(s.lon, s.lat), d = shoreDist(w.x, w.z);
  let p = { x: w.x, z: w.z, d };
  if (d < lo || d > hi) p = snapToShore(w.x, w.z, d < lo ? lo + Math.min(2, (hi - lo) / 2) : hi - Math.min(2, (hi - lo) / 2));
  return { x: p.x, z: p.z, model, hit: HIT[model] || 0, moved: Math.hypot(p.x - w.x, p.z - w.z) };
}

const BUILD = {
  cliffs(k, r, o) { // the cliff is the terrain itself; give the headland a crown and fallen stacks
    const c = o.chalk > 0.4 ? CHALK : DARK, y = o.y; k.at(o.x, y, o.z, o.face); k.cyl(-4, -1, -8, 1.3, 1.1, 5, '#8b8474', 8); k.box(-4, 4, -8, 0.3, 2.6, 0.3, '#4c3a29'); k.glow = 1.6; k.box(-4, 6.4, -8, 0.8, 0.7, 0.8, '#7a5a3a'); k.glow = 0;
    for (const [t, n, h, q] of [[-10, 15, 9, 2.6], [-5, 18, 6, 2], [13, 16, 12, 3], [17, 19, 5, 1.8]]) { k.at(o.x, 0, o.z, o.face); k.rock(t, h * 0.2, n, q, c, t + 40, h / q * 0.55, 2, GRASS); }
  },
  stonehenge(k) { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = Math.cos(a) * 7, z = Math.sin(a) * 7; if (i === 4 || i === 9) continue; k.at(k.ox + x, k.oy, k.oz + z, -a); k.box(0, -1, 0, 0.9, 5, 1.7, '#8d897e', 0.88); if (i % 5 !== 3 && i !== 8) { const b = a + 0.224; k.at(k.ox + Math.cos(b) * 7, k.oy + 4, k.oz + Math.sin(b) * 7, -b); k.box(0, 0, 0, 1.05, 0.8, 3.4, '#969287'); } } for (const a of [0.5, 2, 3.6]) { k.at(k.ox + Math.cos(a) * 3.4, k.oy, k.oz + Math.sin(a) * 3.4, -a); for (const z of [-1.1, 1.1]) k.box(0, -1, z, 1, 6.6, 1.2, '#837f74', 0.9); k.box(0, 5.6, 0, 1.2, 0.9, 3.8, '#8d897e'); } },
  arch(k, r, o) { // a wall of rock walking into the sea with a door in it
    const c = '#b8a888', n = 9; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; k.rock(Math.cos(a) * 6.2, Math.sin(a) * 9 + 0.5, 0, 2.5 - Math.sin(a) * 0.35, c, i + 3, 0.95, 1, i > 2 && i < 7 ? GRASS : null); }
    for (let i = 0; i < 5; i++) k.rock(-8.5 - i * 2.4, 2 + i * 0.9, r() - 0.5, 3.2, c, i + 30, 1.25, 1, GRASS); k.rock(8, 1, 0, 2.6, c, 77, 1.3, 1); k.rock(12.5, 0, 2, 1.4, c, 78, 1, 1);
  },
  stack(k, r, o) { const c = o.chalk > 0.4 ? CHALK : DARK; for (const [x, z, q, h] of [[0, 0, 3.4, 13], [6.5, 1.5, 2.3, 9], [-6, -1, 2, 6], [10.5, 3, 1.3, 4]]) { k.rock(x, 0, z, q * 1.15, c, x * 3 + 90, 0.8, 1); k.rock(x, h * 0.36, z, q * 0.95, c, x * 3 + 91, h / q * 0.36, 2); k.rock(x, h * 0.72, z, q, c, x * 3 + 92, 0.75, 1, GRASS); } },
  castle(k, r) { castle(k, '#b7ad98', r); k.box(0, 10, 0, 0.12, 5, 0.12, '#4c3a29'); k.quad([0, 13, 0], [2.6, 12.8, 0], [2.6, 14.6, 0], [0, 14.8, 0], '#c9343a'); k.quad([0, 14.8, 0], [2.6, 14.6, 0], [2.6, 12.8, 0], [0, 13, 0], '#c9343a'); },
  abbey(k) { const c = '#c0b28f'; for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -9 + i * 3; k.box(e * 2.8, -2, z, 0.8, 9 + (i > 4 ? -i : 0), 0.9, c); if (i < 6) { k.box(e * 2.8, 5.4 - (i > 3 ? 1.5 : 0), z + 1.5, 0.7, 1.7, 2.4, c, 1, true); } } k.box(-2.8, -2, -9, 1.6, 15, 1.6, c); k.box(2.8, -2, -9, 1.6, 12, 1.6, c); k.box(0, 8, -9, 4.2, 1.2, 0.8, c, 1, true); k.spire(-2.8, 13, -9, 1, 3, c, 4); k.box(0, 0, -9, 0.4, 8, 0.4, c); k.box(0, 4, -9, 4, 0.35, 0.5, c, 1, true); k.box(4.6, -1, 5, 1, 4, 5, '#a99c7c'); k.rock(1, 0, 9, 1.1, '#a99c7c', 5, 0.6); },
  lighthouse(k) { k.lighthouse(11); },
  wreck(k, r) { // a hull broken over a ledge
    const c = '#6a4d33'; k.rock(4, -1, 4, 3.5, DARK, 9, 0.6); k.rock(-6, -1.2, 5, 2.8, DARK, 10, 0.6); k.at(k.ox, -0.6, k.oz, k.face + 0.9); const sect = (z) => 3 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(z) / 9, 2.4)));
    for (let i = 0; i <= 13; i++) { const z = -8.4 + i * 1.3, w = sect(z), miss = i > 7; for (const e of [-1, 1]) { const h = e > 0 ? 3.6 - (i % 3) * 0.6 : miss ? 1.4 : 4.4; for (let j = 0; j < 3; j++) { const a = j / 3, b = (j + 1) / 3, X = (t) => e * w * Math.pow(t, 0.5) + 1.2 * t, Y = (t) => t * h - 0.6; const p = [X(a), Y(a), z], q = [X(b), Y(b), z]; k.quad([p[0], p[1], z - 0.17], [p[0], p[1], z + 0.17], [q[0], q[1], z + 0.17], [q[0], q[1], z - 0.17], '#3d2b1c'); k.quad([p[0], p[1], z + 0.17], [p[0], p[1], z - 0.17], [q[0], q[1], z - 0.17], [q[0], q[1], z + 0.17], '#4c3724'); } } }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { if (r() < 0.25) continue; const z = -8 + i * 1.6, w = (q) => -sect(q) * Math.pow((j + 1) / 5, 0.5) + 1.1 * (j + 1) / 5, y = j * 0.82; const a = [w(z), y, z], b = [w(z + 1.6), y, z + 1.6]; k.quad(a, b, [b[0] - 0.05, y + 0.7, b[2]], [a[0] - 0.05, y + 0.7, a[2]], c, r() * 0.2 - 0.1); k.quad(b, a, [a[0] - 0.05, y + 0.7, a[2]], [b[0] - 0.05, y + 0.7, b[2]], c); }
    const m = k; m.quad([0.2, 1, -2], [0.6, 1, -2], [6.4, 8.6, -3], [6.1, 8.6, -3], '#5a3f28'); m.quad([0.6, 1, -2], [0.2, 1, -2], [6.1, 8.6, -3], [6.4, 8.6, -3], '#5a3f28'); m.quad([0.2, 1, -2.3], [0.2, 1, -1.8], [6.1, 8.6, -2.8], [6.1, 8.6, -3.2], '#4a3220'); m.quad([4, 6, -4.6], [5.4, 7, -1.2], [5.6, 3.4, -1.4], [4.2, 2.6, -4.6], '#b8ab8c'); m.quad([4.2, 2.6, -4.6], [5.6, 3.4, -1.4], [5.4, 7, -1.2], [4, 6, -4.6], '#a99c7c');
  },
  seals(k, r) { for (const [x, z, q] of [[0, 0, 4], [6, 2, 2.8], [-5, 3, 3], [2, -5, 2.4], [-8, -2, 2]]) k.rock(x, -0.8, z, q, DARK, x + 60, 0.45, 1, '#6f6a55'); for (const [x, y, z, a, h] of [[-0.6, 1, 0.8, 0.4, 0], [1.4, 0.95, -0.6, 2, 1], [5.6, 0.5, 2.2, 1, 0], [-5, 0.55, 3, 4, 1], [-4.2, 0.4, 4, 5, 0], [2, 0.3, -5, 3, 1]]) { k.at(k.ox + x, y, k.oz + z, a, 1.25); const c = h ? '#8f8a80' : '#4b4843'; k.rock(0, 0.25, 0, 0.62, c, 3, 0.6, 1); k.rock(0, 0.2, -0.75, 0.42, c, 4, 0.5, 1); k.rock(0, 0.62, 0.62, 0.3, c, 5, 1, 1); k.quad([-0.35, 0.1, -1.2], [0.35, 0.1, -1.2], [0.2, 0.25, -1.75], [-0.2, 0.25, -1.75], c); k.quad([-0.2, 0.25, -1.75], [0.2, 0.25, -1.75], [0.35, 0.1, -1.2], [-0.35, 0.1, -1.2], c); } },
  puffins(k, r) { k.rock(0, 1.4, 0, 6, STONE, 44, 0.75, 2, GRASS); k.rock(6, 0, 2, 3, STONE, 45, 0.7, 1, GRASS); k.rock(-6, 0, -2, 2.6, STONE, 46, 0.7, 1); for (let i = 0; i < 16; i++) { const a = r() * 6.28, q = r() * 3.6; k.at(k.ox + Math.cos(a) * q, 5.2 - q * 0.42, k.oz + Math.sin(a) * q, r() * 6.28, 1.5); k.box(0, 0, 0, 0.28, 0.5, 0.26, '#1c1a1c'); k.box(0, 0.05, 0.11, 0.2, 0.36, 0.1, '#f4f0e6'); k.box(0, 0.48, 0.02, 0.22, 0.22, 0.24, '#f4f0e6'); k.box(0, 0.5, 0.2, 0.09, 0.14, 0.2, '#e2661f'); } },
  island(k, r) { const seedy = (r() * 90) | 0; for (const [x, z, q, h] of [[0, 0, 10, 0.75], [8, 4, 6, 0.6], [-9, 3, 6.5, 0.5], [-3, -8, 5, 0.5], [14, -2, 3, 0.7]]) k.rock(x, 0, z, q, '#8b8272', x + 200 + seedy, h, 2, '#6d8436'); k.at(k.ox - 1, 6.4, k.oz, 0.5, 0.8); k.cyl(0, 0, 0, 1.4, 1.2, 4, '#a8a08e', 8); k.battlement(0, 4, 0, 2, 2, '#a8a08e', 2); },
  giant(k) { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; k.box(Math.cos(a) * 3 , 0.05, Math.sin(a) * 5, 0.7, 0.12, 0.7, CHALK); } },
  ruin(k, r) { const c = '#8a8375'; k.cyl(0, -2, 0, 2.6, 2.4, 6, c, 9); for (let i = 0; i < 5; i++) { const a = i * 0.6 + 0.4; k.box(Math.cos(a) * 2.2, 4, Math.sin(a) * 2.2, 1.1, 1 + (i * 1.7 % 2), 0.8, c); } for (const [x, z, w, h, d] of [[-6, 0, 6, 3, 0.8], [-9, 3, 0.8, 4.4, 6], [-5, 6.5, 7, 2, 0.8], [4.5, 4, 0.8, 2.6, 7], [0, 8, 5, 3.6, 0.8]]) k.box(x, -2, z, w, h + 2, d, c); k.box(-3, 0, 8, 0.8, 5.6, 0.9, c); k.rock(3, 0, 9, 1, c, 3, 0.7); },
  sandbank(k, r) { for (const [x, z, a, b, h] of [[0, 0, 13, 5, 1.1], [15, 3, 7, 3, 0.8], [-15, -3, 8, 3, 0.8]]) { for (let i = 0; i < 18; i++) { const p = i / 18 * 6.283, q = (i + 1) / 18 * 6.283, P = (t, s) => [x + Math.cos(t) * a * s, s > 0.9 ? -0.5 : s > 0.4 ? h * 0.62 : h, z + Math.sin(t) * b * s]; for (const [s0, s1] of [[1, 0.6], [0.6, 0.01]]) k.quad(P(q, s0), P(p, s0), P(p, s1), P(q, s1), SAND); } } k.at(k.ox + 5, 0.6, k.oz, 0.4); k.quad([0, 0, 0], [0.4, 0, 0], [1.6, 6, 0.4], [1.3, 6, 0.4], '#4a3626'); k.quad([0.4, 0, 0], [0, 0, 0], [1.3, 6, 0.4], [1.6, 6, 0.4], '#4a3626'); for (let i = 0; i < 6; i++) k.box(-1.8, -0.4, -1 - i * 0.9, 0.2, 1.7 - i * 0.18, 0.25, '#4a3626'), k.box(0.4, -0.4, -1 - i * 0.9, 0.2, 1.1, 0.25, '#4a3626'); },
  needles(k) { for (const [x, q, h] of [[-7.5, 3, 9], [0, 2.6, 8], [6.4, 1.1, 14], [11, 2.4, 6.5]]) { k.rock(x, 0, 0, q * 1.2, CHALK, x + 30, 0.7, 1); k.rock(x, h * 0.33, 0, q, CHALK, x + 31, h / q * 0.42, 2); k.rock(x + 0.3, h * 0.66, 0.1, q * 0.66, CHALK, x + 32, h / q * 0.5, 2); } },
  causeway(k, r) { for (let i = -7; i <= 7; i++) for (let j = -2; j < 12; j++) { const x = i * 1.15 + (j & 1) * 0.57, z = j * 1, h = Math.max(-0.4, 6.4 - j * 0.62 - Math.abs(i) * 0.42 + (r() - 0.5) * 1.3); if (h > -0.3) k.cyl(x, -2, z - 3, 0.66, 0.64, h + 2, ['#4d4a48', '#5b5753', '#45433f', '#66614f'][r() * 4 | 0], 6); } },
  tower(k) { const c = '#b0a68f'; for (const x of [-2.6, 2.6]) { k.box(x, -2, 0, 3.2, 12, 3.2, c); k.battlement(x, 10, 0, 3.2, 3.2, c, 3); for (const y of [3, 6.5]) { k.window(x, y, 1.62, 0.5, 1.2); k.window(x, y, -1.62, 0.5, 1.2, 1); } k.spire(x, 10.2, 0, 1.6, 3.4, '#6d7681', 4); } k.box(0, -2, 0, 2.6, 8, 2.4, c); },
  fossil(k) { // a great ammonite in a slab
    k.rock(0, 0.3, 0, 4, '#6d6a66', 21, 0.35, 1); k.rock(4, 0, 2, 2, '#6d6a66', 22, 0.5, 1); let px, pr; for (let i = 0; i < 44; i++) { const a = i * 0.36, R = 0.35 + i * 0.062, x = Math.cos(a) * R, y = 3.3 + Math.sin(a) * R; k.box(x, y - 0.24, 0.7 + i * 0.004, 0.24 + i * 0.011, 0.2 + i * 0.013, 0.5 + i * 0.012, i % 2 ? '#c5a45f' : '#a98848'); } k.box(0, 0.2, 0.2, 6.2, 6.2, 0.7, '#56534f', 0.94); },
  beacon(k) { k.lighthouse(6, '#c9b99a'); }, ...FAR_BUILD, ...LOW_BUILD, ...SEA_BUILD,
};

export function buildSight(s, spot, material) {
  const k = new Kit(), r = rng(hashStr(s.id)), g = { x: 0, z: 0 }; seaward(spot.x, spot.z, g, 14); const face = Math.atan2(g.x, g.z) || 0;
  const water = shoreDist(spot.x, spot.z) > 0, y = water ? 0 : Math.max(0.3, groundHeight(spot.x, spot.z)); const reg = region(spot.x, spot.z);
  Object.assign(k, { ox: spot.x, oy: y, oz: spot.z, face }); k.at(spot.x, y, spot.z, face);
  const out = { object: null, update: null, birds: ['cliffs', 'puffins', 'stack', 'island', 'needles', 'seals', 'arch'].includes(spot.model) };
  if (spot.model === 'whale') return Object.assign(out, whales(spot, material));
  if (spot.model === 'whirlpool') return Object.assign(out, whirlpool(spot));
  const live = FAR_LIVE[spot.model] || LOW_LIVE[spot.model] || SEA_LIVE[spot.model]; if (live) return Object.assign(out, live(spot, material));
  BUILD[spot.model](k, r, { x: spot.x, y, z: spot.z, face, chalk: reg.chalk });
  out.object = new THREE.Mesh(k.geometry(), material); return out;
}

export function whales(spot, material) {
  const group = new THREE.Group(), k = new Kit(), c = '#2f3a42', N = 12, rad = [0.15, 0.9, 1.45, 1.75, 1.85, 1.8, 1.6, 1.3, 1, 0.7, 0.42, 0.25, 0.1];
  for (let i = 0; i < N; i++) for (let j = 0; j < 10; j++) { const a = j / 10 * 6.283, b = (j + 1) / 10 * 6.283, P = (q, t) => [Math.cos(t) * rad[q], Math.sin(t) * rad[q] * 0.85, 6.5 - q * 1.12]; const lo = Math.sin((a + b) / 2) < -0.35; k.quad(P(i, a), P(i, b), P(i + 1, b), P(i + 1, a), lo ? '#9aa3a6' : c, (j % 2) * 0.05); }
  for (const e of [-1, 1]) { const q = [[e * 0.1, 0.1, -6.3], [e * 2.4, 0.5, -8.2], [e * 0.2, 0.15, -7.6]]; k.tri(...q, c); k.tri(q[2], q[1], q[0], c); const f = [[e * 1.6, -0.4, 3], [e * 4, -1.4, 1.2], [e * 1.6, -0.5, 1.6]]; k.tri(...f, c); k.tri(f[2], f[1], f[0], c); } k.tri([0, 1.2, -2.2], [0, 2, -3.2], [0, 0.9, -3.6], c); k.tri([0, 0.9, -3.6], [0, 2, -3.2], [0, 1.2, -2.2], c);
  const geo = k.geometry(), list = [0, 1, 2].map((i) => { const m = new THREE.Group(); m.add(new THREE.Mesh(geo, material)); m.scale.setScalar(1.35 - i * 0.28); group.add(m); return m; });
  group.position.set(spot.x, 0, spot.z);
  // perform: seconds left of a show for the spyglass, all of them at the surface
  return { object: group, lead: list[0], perform: 0, slots: list.map((m) => ({ holder: m, own: [m.children[0]], size: 14.7, clip: ['swim', 'idle'] })), update(dt, t, fx) { const show = (this.perform = Math.max(0, this.perform - dt)); list.forEach((m, i) => { const a = t * 0.09 + i * 0.5, R = 26 + i * 7, ph = show ? Math.max(0.15, 0.5 + (3.6 - show) * 0.6 - i * 0.35) : (t * 0.55 + i * 1.7) % 6.283; m.position.set(Math.cos(a) * R, Math.sin(ph) * 2.6 - 1.7, Math.sin(a) * R); m.rotation.set(-Math.cos(ph) * 0.42, -a, 0, 'YXZ'); if (ph > 1.3 && ph < 1.75 && Math.random() < dt * 40) fx.spout(spot.x + m.position.x - Math.sin(a) * 5, 1, spot.z + m.position.z + Math.cos(a) * 5); }); } };
}
function whirlpool(spot) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(20, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60,
    vertexShader: 'varying vec2 vL; varying vec3 vTo; void main(){ vL = position.xz / 20.0; vec4 w = modelMatrix * vec4(position, 1.0); vTo = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vL; varying vec3 vTo; ${SKY_GLSL} void main(){ float r = length(vL), a = atan(vL.y, vL.x); float s = texture2D(uNoise, vec2(a / 6.2832 * 3.0 + r * 1.6 - uTime * 0.10, r * 1.3 - uTime * 0.05)).b; float n = texture2D(uNoise, vL * 0.9 + uTime * 0.02).g; float arm = sin(a * 3.0 + r * 13.0 + uTime * 1.8) * 0.5 + 0.5; float f = smoothstep(0.55, 0.05, s * 0.8 + n * 0.3 - arm * 0.35); vec3 c = mix(vec3(0.01, 0.09, 0.12) * (uAmb + uKeyCol * 0.3), uAmb * 0.62 + uKeyCol * 0.26, f); gl_FragColor = vec4(seaFog(c, vTo), smoothstep(1.0, 0.72, r) * (0.35 + 0.65 * f)); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.position.set(spot.x, 0.5, spot.z); m.renderOrder = 13;
  return { object: m, update(dt, t, fx) { if (Math.random() < dt * 14) { const a = Math.random() * 6.28, r = Math.random() * 16; fx.splash(spot.x + Math.cos(a) * r, 0.4, spot.z + Math.sin(a) * r, 0.7); } } };
}

/** Jolly boat and flag on a beach */
export function buildLanding(l, material) {
  const w = toWorld(l.lon, l.lat), p = snapToShore(w.x, w.z, -3.2), g = { x: 0, z: 0 }, k = new Kit(); seaward(p.x, p.z, g, 10); const face = Math.atan2(g.x, g.z), y = groundHeight(p.x, p.z);
  boat(k, p.x + g.x * 1.6, 0.25, p.z + g.z * 1.6, face + 2.7, 1.25); k.at(p.x, y, p.z, face);
  k.cyl(2.8, -1, -2, 0.13, 0.08, 7.5, '#5a3f28', 5); for (const e of [0, 0.02]) k.quad([2.8, 4.6, -2 + e], [6, 4.4, -1.4 + e], [6, 6.3, -1.4 + e], [2.8, 6.4, -2 + e], '#e2b23c'); k.quad([6, 4.4, -1.4], [2.8, 4.6, -2], [2.8, 6.4, -2], [6, 6.3, -1.4], '#e2b23c'); k.box(-1.6, 0, -1.8, 1, 0.8, 0.8, '#7a5a3a'); k.cyl(-3, 0, -1, 0.45, 0.4, 1, '#8a6238', 7);
  k.glow = 2; k.cyl(-0.4, 0, -4, 0.7, 0.1, 1, '#8a4a22', 5); k.glow = 0;
  const q = snapToShore(p.x, p.z, 6);
  return { mesh: new THREE.Mesh(k.geometry(), material), x: q.x, z: q.z };
}
/** Ring of herring silver just under the surface */
export function buildShoal(f) {
  const w = toWorld(f.lon, f.lat); let p = { x: w.x, z: w.z }; if (shoreDist(p.x, p.z) < 22) p = snapToShore(p.x, p.z, 26);
  const R = Math.min(26, f.radius * 0.6), m = new THREE.Mesh(new THREE.CircleGeometry(R, 32).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...U, uR: { value: R } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60,
    vertexShader: 'varying vec2 vL; varying vec3 vTo; uniform float uR; void main(){ vL = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vTo = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vL; varying vec3 vTo; uniform float uR; ${SKY_GLSL} void main(){ float r = length(vL) / uR; vec2 p = vL * 0.55; vec2 q = p + vec2(sin(uTime * 0.6 + p.y * 0.7), cos(uTime * 0.5 + p.x * 0.8)) * 0.8; vec2 i = floor(q), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(41.3, 289.1))) * 43758.5); float g = smoothstep(0.34, 0.0, abs(f.x + f.y * (h - 0.5)) * 2.4 + abs(f.y)) * pow(max(0.0, sin(uTime * (1.5 + h * 2.5) + h * 40.0)), 6.0) * step(0.25, h); float ring = smoothstep(0.6, 0.3, texture2D(uNoise, vL * 0.05 + uTime * 0.01).b); vec3 c = uKeyCol * 0.9 + uAmb * 0.9; gl_FragColor = vec4(seaFog(c, vTo), (g + ring * 0.12) * smoothstep(1.0, 0.5, r)); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.position.set(p.x, 0.5, p.z); m.renderOrder = 13; return { mesh: m, x: p.x, z: p.z };
}
