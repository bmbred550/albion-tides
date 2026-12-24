/**
 * The linked finds (../game/data/relics.js) as they look at sea. One builder for each `model`: (spot, material, player) -> { object, update? }.
 * SHORE: how far from the shoreline a model stands, below 0 on land. FREE models stay where the data puts them, in open water.
 */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { shoreDist, seaward, snapToShore } from './coast.js';
import { toWorld, worldOf } from '../core/geo.js';
import { SEA_RELICS } from './seas/index.js';
import { RELICS } from '../game/data/relics.js';
import { groundHeight } from './land.js';
import { waveHeight } from './water.js';
import { rng } from './noise.js';

export const SHORE = { pharos: -15, mound: -20, boatstones: -14, seadragon: -3, stumps: 3, auks: 30, walls: 60, ...SEA_RELICS.shore };
export const FREE = { dredge: true };
const RED = '#a5533c', FLINT = '#b9b29c';
/** Turns a group so that its front looks out to sea. */
function facing(spot) { const f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); return Math.atan2(f.x, f.z); }
/** The height of the ground under a point given in the turned frame of the group. */
const under = (spot, ry) => (x, z) => { const wx = spot.x + Math.cos(ry) * x + Math.sin(ry) * z, wz = spot.z - Math.sin(ry) * x + Math.cos(ry) * z; return (shoreDist(wx, wz) > 0 ? -0.3 : groundHeight(wx, wz)) - spot.y; };
const done = (k, spot, ry, material) => { const m = new THREE.Mesh(k.geometry(), material); m.position.set(spot.x, spot.y, spot.z); m.rotation.y = ry; return m; };

/** A stump with eight sides, striped with Roman brick, and a small church leaning on it. */
function pharos(spot, material) {
  const k = new Kit(), ry = facing(spot), r = rng(41); let y = -3;
  const rad = (h) => 2.75 - h * 0.075; k.cyl(0, y, 0, 3, 2.9, 3, FLINT, 8);
  for (let h = 0; h < 9.4; h += 1.18) { k.cyl(0, h, 0, rad(h), rad(h + 0.9), 0.9, FLINT, 8); k.cyl(0, h + 0.9, 0, rad(h + 0.9) + 0.06, rad(h + 1.18) + 0.06, 0.28, RED, 8); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; k.box(Math.cos(a) * 1.55, 9.2, Math.sin(a) * 1.55, 0.95, 0.35 + r() * 1.5, 0.95, i % 3 ? FLINT : RED, 0.7); }
  for (const [h, s] of [[0.2, 1.5], [3.9, 0.95], [6.6, 0.8]]) { k.box(0, h, rad(h) - 0.14, s * 0.8, s * 1.55, 0.5, '#231c17'); k.box(0, h + s * 1.55, rad(h) - 0.1, s * 1.15, 0.26, 0.5, RED); }
  k.box(6.6, -2, -0.4, 6.4, 5.2, 3.8, '#c9c0a8'); k.roof(6.6, 3.2, -0.4, 6.4, 1.9, 3.8, '#8a5a45', '#c9c0a8'); k.box(8.2, -2, -0.4, 2.6, 8, 2.6, '#c9c0a8'); k.battlement(8.2, 6, -0.4, 2.6, 2.6, '#c9c0a8', 3); for (const x of [4.7, 6.2]) k.window(x, 1, 1.5, 0.5, 1.2);
  for (let i = 0; i < 9; i++) k.rock(-5 + r() * 12, 0.15, 3.4 + r() * 3, 0.34, '#f3efe4', i, 0.8, 0); // sheep
  return { object: done(k, spot, ry, material) };
}

/** Five long mounds in a row. The biggest has been dug from the top, in the wrong place. */
function mound(spot, material) {
  const k = new Kit(), ry = facing(spot), g = under(spot, ry), G = ['#7f9450', '#8aa057', '#75894a'];
  const hump = (x0, z0, a, b, h, hole) => {
    const N = 16, M = 5, base = g(x0, z0), P = (i, j) => { const t = i / N * 6.2832, q = j / M, x = Math.cos(t) * a * q, z = Math.sin(t) * b * q; let y = h * (1 - q * q) ** 0.8; if (hole) { const d = Math.hypot(x - a * 0.2, z); if (d < 1.9) y -= (1.9 - d) * 1.15; } return [x0 + x, base + y - 0.25 * q, z0 + z]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const c = hole && j < 2 ? '#7a6242' : G[(i + j) % 3]; if (j) k.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), c); else k.tri(P(0, 0), P(i + 1, 1), P(i, 1), c); }
  };
  hump(0, 0, 8.2, 4.1, 3, true); hump(-13, -2.5, 4.4, 2.7, 1.7); hump(12.6, -2.5, 4.8, 2.7, 1.8); hump(21, -4, 3.2, 2.2, 1.2); hump(-20.5, -4, 3.1, 2.1, 1.1);
  k.at(2.6, g(2.6, 1.9) + 2.3, 1.9, 0.5); k.box(0, 0, 0, 0.12, 2, 0.12, '#6b4a2f'); k.box(0, -0.5, 0, 0.5, 0.7, 0.08, '#4e5458'); k.box(0, 1.9, 0, 0.55, 0.12, 0.12, '#6b4a2f'); k.at(0, 0, 0); // the uncle's spade
  return { object: done(k, spot, ry, material) };
}

/** A low hill with a ring of white stones in the shape of a boat, and a small roofless chapel behind it. */
function boatstones(spot, material) {
  const k = new Kit(), ry = facing(spot), g = under(spot, ry), r = rng(23), N = 26;
  for (let i = 0; i < N; i++) { const t = i / N * 6.2832, x = Math.cos(t) * 7.2, z = Math.sin(t) * 2.7 * (1 - Math.abs(Math.cos(t)) ** 3 * 0.55); k.rock(x, g(x, z) + 0.2, z, 0.5 + r() * 0.22, i % 3 ? '#e4dfd0' : '#cfc9ba', i, 1.1, 0); }
  for (const s of [-1, 1]) { k.at(s * 8, g(s * 8, 0), 0); k.rock(0, 0.5, 0, 0.75, '#ece7d8', 40 + s, 1.9, 0); }
  const y = g(1, -8); k.at(1, y, -8, 0.15); k.box(0, -2, 0, 6.4, 4, 0.7, '#a9a191'); k.box(-2.9, -2, 1.9, 0.7, 4.8, 4.4, '#a9a191'); k.box(2.9, -2, 1.9, 0.7, 3.4, 4.4, '#9c9484'); k.window(0, 0.6, 0.4, 0.5, 1.1);
  k.at(0, 0, 0); return { object: done(k, spot, ry, material) };
}

/** A ledge of blue stone with something long lying in it. */
function seadragon(spot, material) {
  const k = new Kit(), ry = facing(spot), g = under(spot, ry), S = ['#6f7780', '#7b838b', '#666d75'], B = '#eadfbf', r = rng(17), y0 = Math.max(0.6, g(0, 0));
  for (let i = 0; i < 4; i++) k.box((r() - 0.5) * 2, y0 - 3 + i * 0.95 - 0.95, -3.2 - i * 0.9, 21 - i * 1.7, 3.2, 6, S[i % 3], 0.97);
  const face = (x, y, z = 0) => [x, y0 + 0.3 + y, 0.75 + z + (1.5 - y) * 0.42]; // a slab that leans back; the bones are proud of it
  k.quad(face(-8.4, -1.3), face(8.4, -1.3), face(8.1, 4.1), face(-8.1, 4.1), '#8a9198');
  const bone = (x, y, w, h, z = 0.1) => k.quad(face(x - w / 2, y - h / 2, z), face(x + w / 2, y - h / 2, z), face(x + w / 2, y + h / 2, z), face(x - w / 2, y + h / 2, z), B, (r() - 0.5) * 0.1);
  const spine = (t) => 1.55 + Math.sin(t * 2.5) * 0.65;
  for (let i = 0; i < 27; i++) { const t = i / 26, x = -3 + t * 9.8, y = spine(t); bone(x, y, 0.29, 0.44 * (1 - t * 0.65)); if (i < 15) for (const e of [-1, 1]) { const l = (1.55 - Math.abs(i - 6) * 0.13) * (e < 0 ? 1 : 0.35), a = face(x - 0.06, y + e * 0.2, 0.1), b = face(x + 0.06, y + e * 0.2, 0.1), c = face(x + 0.32, y + e * (0.2 + l), 0.1); if (e > 0) k.tri(a, b, c, B); else k.tri(b, a, c, B); } }
  k.tri(face(6.7, 2, 0.1), face(7.9, 0.7, 0.1), face(7.7, 3.4, 0.1), B); // the tail
  k.tri(face(-3, 0.85, 0.12), face(-3, 2.35, 0.12), face(-7.6, 1.2, 0.12), B); k.tri(face(-3, 0.75, 0.12), face(-7.6, 1.05, 0.12), face(-7.4, 0.8, 0.12), B, -0.12); // the long jaw
  const eye = (R, c, z) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; k.tri(face(-3.95, 1.68, z), face(-3.95 + Math.cos(a) * R, 1.68 + Math.sin(a) * R, z), face(-3.95 + Math.cos(b) * R, 1.68 + Math.sin(b) * R, z), c); } }; eye(0.52, '#3c4248', 0.16); eye(0.3, '#cdbf97', 0.2); eye(0.13, '#23282c', 0.24);
  for (let i = 0; i < 16; i++) k.box(-7.2 + i * 0.27, 0, 0, 0.001, 0.001, 0.001, B);
  for (const [x, y] of [[-1.9, 0.35], [3.1, 0.75]]) for (let i = 0; i < 9; i++) bone(x + (i % 3) * 0.3 + Math.floor(i / 3) * 0.16, y - Math.floor(i / 3) * 0.32, 0.24, 0.25); // paddles
  for (let i = 0; i < 14; i++) k.rock(-10 + r() * 20, y0 - 0.9 - r() * 0.5, 3 + r() * 2.8, 0.35 + r() * 0.75, S[i % 3], i, 0.7, 0);
  return { object: done(k, spot, ry, material) };
}

/** Black stumps standing in the tide, their roots still holding the clay. */
function stumps(spot, material) {
  const k = new Kit(), r = rng(23), C = ['#463c33', '#53473b', '#3b332c'], group = new THREE.Group(); group.position.set(spot.x, 0, spot.z);
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4, q = 2 + Math.sqrt(i) * 3, x = Math.cos(a) * q * 1.3, z = Math.sin(a) * q, d = shoreDist(spot.x + x, spot.z + z); if (d > 26 || d < -7) continue;
    const y = d > 0 ? -0.5 : groundHeight(spot.x + x, spot.z + z) - 0.4, R = 0.55 + r() * 0.6, h = 1 + r() * 1.35, c = C[i % 3]; k.cyl(x, y, z, R, R * 0.72, h, c, 7); k.cyl(x, y + h, z, R * 0.42, 0.05, 0.1, '#7a6a55', 6);
    for (let j = 0; j < 5; j++) { const b = j * 1.257 + r(), l = R * (2 + r() * 1.3), w = 0.24, X = Math.cos(b), Z = Math.sin(b); const A = [x + X * R * 0.7 - Z * w, y + 0.65, z + Z * R * 0.7 + X * w], B = [x + X * R * 0.7 + Z * w, y + 0.65, z + Z * R * 0.7 - X * w], T = [x + X * l, y + 0.2, z + Z * l]; k.tri(A, B, T, c); k.tri(B, A, T, c); }
    if (i % 4 === 0) k.box(x + R, y + 0.7, z, 0.4, 0.3, 0.7, '#5f7048');
  }
  for (const [x, z, a, l] of [[-9, 6, 0.4, 9], [11, -5, 2.2, 7]]) { k.at(x, 0.15, z, a); k.cyl(0, -0.2, 0, 0.5, 0.5, 0.01, C[0]); k.box(0, -0.35, 0, l, 0.75, 0.8, C[1], 0.8); k.at(0, 0, 0); } // two fallen trunks
  group.add(new THREE.Mesh(k.geometry(), material)); return { object: group };
}

/** Walls, a gate and a roof under clear water, seen from the boat as long pale lines, with the tops of the tallest awash. */
function walls(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(66), C = ['#7c857d', '#6d776f', '#88918a']; group.position.set(spot.x, 0, spot.z);
  const wall = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.25); for (let i = 0; i <= n; i++) { if (r() < 0.12) continue; const t = i / n; k.rock(x0 + (x1 - x0) * t + (r() - 0.5) * 0.3, -0.25 + r() * 0.35, z0 + (z1 - z0) * t + (r() - 0.5) * 0.3, 0.72 + r() * 0.3, C[i % 3], i % 9, 0.9, 0, i % 4 ? null : '#5f7a4a'); } };
  wall(-24, -13, 22, -16); wall(-24, -13, -21, 13); wall(22, -16, 24, 12); wall(-21, 13, -5, 14); wall(3, 14, 24, 12); wall(1, -15, 3, 14);
  k.box(-5, -1.5, 14, 1, 4, 1, C[0]); k.box(3, -1.5, 14, 1, 4, 1, C[0]); k.box(-1, 2.4, 14, 9.4, 0.7, 1.1, C[2]); // the gate still stands
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; k.box(-13 + Math.cos(a) * 3.2, -1, -2 + Math.sin(a) * 3.2, 1.5, 1.4 + r() * 1.4, 1, C[i % 3], 0.85); } // a round house
  group.add(new THREE.Mesh(k.geometry(), material));
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = (x, z) => [128 + x * 3.7, 128 + z * 3.7]; const sh = g.createRadialGradient(128, 128, 20, 128, 128, 126); sh.addColorStop(0, 'rgba(120,196,190,.5)'); sh.addColorStop(0.7, 'rgba(110,190,188,.32)'); sh.addColorStop(1, 'rgba(110,190,190,0)'); g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(28,62,64,.5)'; g.lineWidth = 5; g.beginPath(); for (const [a, b] of [[[-24, -13], [22, -16]], [[-24, -13], [-21, 13]], [[22, -16], [24, 12]], [[-21, 13], [-5, 14]], [[3, 14], [24, 12]], [[1, -15], [3, 14]], [[-31, 2], [-23, 1]], [[24, 4], [32, 7]]]) { g.moveTo(...q(...a)); g.lineTo(...q(...b)); } g.stroke();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(69, 69).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60 })); glow.renderOrder = 12; glow.position.y = 0.6; group.add(glow);
  return { object: group, update(dt, t) { glow.position.y = 0.5 + waveHeight(spot.x, spot.z, t) * 0.4; glow.material.opacity = 0.85 + Math.sin(t * 0.6) * 0.12; } };
}

/** A low rock in the sea, with great auks standing about on it as if they were waiting for a boat. */
function auks(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(9), top = (x, z) => 1.15 * Math.max(0, 1 - (x * x / 90 + z * z / 34)); group.position.set(spot.x, 0, spot.z);
  k.rock(0, -0.7, 0, 8, '#5c5f5b', 4, 0.32, 2, '#6d7068'); k.rock(-7, -0.8, 2, 4, '#53564f', 5, 0.4, 1, '#6d7068'); k.rock(7.4, -0.8, -1, 4.4, '#5c5f5b', 6, 0.36, 1, '#8b8a7c'); k.rock(2, 0.8, -3.4, 2, '#6d7068', 8, 0.5, 1, '#ece8da');
  group.add(new THREE.Mesh(k.geometry(), material));
  const b = new Kit(), dk = '#17181b', wh = '#f6f2e6', S = 1; for (const [y, a, c, h] of [[0.1, 0.4, 0.52, 0.55], [0.65, 0.52, 0.47, 0.6], [1.25, 0.47, 0.3, 0.45]]) for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283, u = (i + 1) / 10 * 6.283, P = (q, R, Y) => [Math.cos(q) * R * 0.88, Y, Math.sin(q) * R], front = Math.sin((t + u) / 2) > 0.25; b.quad(P(u, a, y), P(t, a, y), P(t, c, y + h), P(u, c, y + h), front ? wh : dk); }
  b.cyl(0, 1.7, 0.03, 0.3, 0.22, 0.36, dk, 8); b.rock(0, 2.2, 0.08, 0.27, dk, 3, 0.95, 1); b.rock(0.12, 2.3, 0.25, 0.1, wh, 2, 1, 0); b.rock(-0.12, 2.3, 0.25, 0.1, wh, 2, 1, 0); // the white patch before the eye
  b.quad([-0.07, 2.04, 0.3], [0.07, 2.04, 0.3], [0.05, 2.08, 0.82], [-0.05, 2.08, 0.82], '#2b2e33'); b.quad([-0.08, 2.32, 0.3], [-0.05, 2.12, 0.84], [0.05, 2.12, 0.84], [0.08, 2.32, 0.3], '#3a3e44'); for (const e of [-1, 1]) { b.tri([e * 0.08, 2.32, 0.3], [e * 0.07, 2.04, 0.3], [e * 0.05, 2.1, 0.84], '#2b2e33'); b.tri([e * 0.05, 2.1, 0.84], [e * 0.07, 2.04, 0.3], [e * 0.08, 2.32, 0.3], '#2b2e33'); b.box(e * 0.2, -0.04, 0.24, 0.2, 0.1, 0.42, '#2b2a28'); }
  const wing = [-1, 1].map((e) => { const w = new Kit(); w.quad([0, 0, 0.13], [0, 0, -0.17], [e * 0.15, -0.8, -0.12], [e * 0.13, -0.8, 0.02], dk); w.quad([0, 0, -0.17], [0, 0, 0.13], [e * 0.13, -0.8, 0.02], [e * 0.15, -0.8, -0.12], dk); return w.geometry(); }), geo = b.geometry(), birds = [];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = 1.4 + Math.sqrt(i) * 1.35, x = Math.cos(a) * q * 1.35, z = Math.sin(a) * q * 0.8, o = new THREE.Group(), w = wing.map((gw, n) => { const m = new THREE.Mesh(gw, material); m.position.set((n ? 1 : -1) * 0.43, 1.42, 0); return m; }); o.add(new THREE.Mesh(geo, material), ...w); o.position.set(x, top(x, z) + 0.72, z); o.rotation.y = r() * 6.28; o.scale.setScalar(S * (0.9 + r() * 0.2) * 1.15); o.userData = { w, ph: r() * 20, ry: o.rotation.y }; group.add(o); birds.push(o); }
  return { object: group, update(dt, t) { for (const o of birds) { const q = o.userData, s = Math.sin(t * 0.5 + q.ph), f = Math.max(0, Math.sin(t * 0.37 + q.ph * 1.7) - 0.8) * 5; o.rotation.z = Math.sin(t * 1.1 + q.ph) * 0.05; o.rotation.y = q.ry + (s > 0.6 ? (s - 0.6) * 2 : 0); q.w[0].rotation.z = -f * 0.9 - 0.08; q.w[1].rotation.z = f * 0.9 + 0.08; } } };
}

/** Where the dredge bites: a ring of brown water, a buoy, and what has come up. */
function dredge(spot, material) {
  const group = new THREE.Group(), k = new Kit(); group.position.set(spot.x, 0, spot.z); k.cyl(0, -0.6, 0, 0.9, 0.9, 1.5, '#a5522f', 9); k.cyl(0, 0.9, 0, 0.1, 0.07, 3.4, '#6b4a2f', 6); k.quad([0, 4.2, 0], [1.7, 3.9, 0], [1.7, 3.1, 0], [0, 3.1, 0], '#f0cf7c'); k.quad([1.7, 3.9, 0], [0, 4.2, 0], [0, 3.1, 0], [1.7, 3.1, 0], '#f0cf7c');
  const buoy = new THREE.Mesh(k.geometry(), material); group.add(buoy);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 6, 64, 64, 62); q.addColorStop(0, 'rgba(96,74,40,.75)'); q.addColorStop(0.6, 'rgba(104,86,52,.4)'); q.addColorStop(1, 'rgba(100,90,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(46, 46).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60 })); mud.renderOrder = 12; group.add(mud);
  return { object: group, update(dt, t, fx) { const h = waveHeight(spot.x, spot.z, t); buoy.position.y = h; buoy.rotation.set(Math.sin(t * 1.3) * 0.12, 0, Math.sin(t * 1.7) * 0.14); mud.position.y = 0.5 + h * 0.4; if (Math.random() < dt * 2) { const a = Math.random() * 6.28, d = Math.random() * 9; fx.emit?.(1, spot.x + Math.cos(a) * d, 0.4, spot.z + Math.sin(a) * d, 0, 0.4, 0); } } };
}
/** Where finds stand on land, so that no village grows on top of them. */
export const relicGround = (world) => RELICS.filter((r) => SHORE[r.model] < 0 && worldOf(r.lon, r.lat).id === world.id);
export const relicSpot = (r) => { const w = toWorld(r.lon, r.lat), p = snapToShore(w.x, w.z, SHORE[r.model]); return { x: p.x, z: p.z, r: 20, model: r.model }; };
export const RELIC_MODELS = { pharos, mound, boatstones, seadragon, stumps, walls, auks, dredge, ...SEA_RELICS.build };
