/**
 * Animals, birds and flowers at sea. game.wildNow() says what is about today and where; this file builds and moves it.
 * Each entry looks like a sight ({ s, spot, x, z, gx, gz, r, built, mesh }), so the spyglass and its camera work on both.
 */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { whales } from './sights.js';
import { shoreDist, snapToShore } from './coast.js';
import { groundHeight } from './land.js';
import { waveHeight } from './water.js';
import { rng, hashStr } from './noise.js';
import { createCreatures } from './creature.js';
import { SEA_WILD, SEA_WILD_WATER } from './seas/index.js';

const NEAR = 1000, FAR = 1300;         // built inside NEAR, dropped beyond FAR
/** Least water under them. Flowers want the cliff top instead. */
const WATER = { orca: 30, bonxie: 14, seaeagle: 14, porpoise: 24, dolphin: 60, shark: 40, whale: 50, puffin: 26, shearwater: 40, brent: 12, gull: 16, pups: 13, seafire: 60, ...SEA_WILD_WATER };
const two = (k, a, b, c, color) => { k.tri(a, b, c, color); k.tri(c, b, a, color); };

/** A smooth swimmer along z, nose at +z. rad: radii from nose to tail. side(q, lo) gives the colour of a face. */
function body(k, rad, len, side, flat = 0.88) {
  const N = rad.length - 1, S = 10, P = (q, t) => [Math.cos(t) * rad[q], Math.sin(t) * rad[q] * flat, len * (0.5 - q / N)];
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = j / S * 6.2832, b = (j + 1) / S * 6.2832, up = Math.sin((a + b) / 2); k.quad(P(i, a), P(i, b), P(i + 1, b), P(i + 1, a), side(i, up), (j % 2) * 0.04); }
}
function fluke(k, z, w, c) { for (const e of [-1, 1]) two(k, [e * 0.04, 0, z + w * 0.3], [e * w, 0.06, z - w * 0.35], [0, 0.02, z - w * 0.12], c); }
function fin(k, z, h, l, c, lean = 0.6) { two(k, [0, 0, z + l / 2], [0, h, z - l * lean], [0, 0, z - l / 2], c); }

const SWIM = {
  porpoise: { n: 3, scale: 1.5, ring: 9, gap: 1.1, rate: 1.5, up: 0.55, down: 1.5, tilt: 0.5, make(k) { const c = '#39424a'; body(k, [0.1, 0.34, 0.46, 0.5, 0.44, 0.28, 0.13, 0.05], 3.2, (i, u) => (u < -0.3 ? '#b9bdb9' : u < 0.2 ? '#68727a' : c)); fluke(k, -1.6, 0.62, c); k.at(0, 0.4, 0); fin(k, -0.15, 0.42, 0.7, c, 0.5); } },
  dolphin: { n: 7, scale: 1.6, ring: 13, gap: 0.62, rate: 2.1, up: 2.1, down: 2.0, tilt: 0.95, splash: true, make(k) { const c = '#2c3440'; body(k, [0.07, 0.11, 0.33, 0.46, 0.47, 0.4, 0.22, 0.1, 0.04], 3.7, (i, u) => (u < -0.45 ? '#e9e6da' : u < 0.35 ? (i < 4 ? '#d8b867' : '#9aa4aa') : c)); fluke(k, -1.85, 0.66, c); for (const e of [-1, 1]) two(k, [e * 0.36, -0.2, 0.9], [e * 0.95, -0.55, 0.25], [e * 0.36, -0.22, 0.45], c); k.at(0, 0.38, 0); fin(k, -0.1, 0.62, 0.8, c, 0.7); } },
  orca: { n: 5, scale: 1.9, ring: 15, gap: 0.95, rate: 0.85, up: 0.75, down: 2.1, tilt: 0.42, make(k) { const c = '#15181c'; body(k, [0.12, 0.42, 0.66, 0.8, 0.84, 0.74, 0.52, 0.28, 0.1], 6, (i, u) => (u < -0.45 || (i < 3 && u < -0.1) ? '#f4f3ec' : i === 5 && u < 0.35 ? '#9aa1a4' : c)); for (const e of [-1, 1]) { k.rock(e * 0.6, 0.38, 1.75, 0.24, '#f4f3ec', 3, 0.6, 0); two(k, [e * 0.5, -0.25, 1.3], [e * 1.6, -0.75, 0.5], [e * 0.5, -0.3, 0.5], c); } fin(k, -0.1, 1.75, 1.25, c, 0.4); fluke(k, -3.1, 1.25, c); } },
  shark: { n: 2, scale: 1.5, ring: 16, gap: 2.6, rate: 0, up: 0.75, down: 0, tilt: 0, make(k) { const c = '#5d5a50', d = '#48463f'; body(k, [0.62, 0.86, 1.02, 1.08, 1, 0.8, 0.52, 0.26, 0.12], 10.5, (i, u) => (u < -0.2 ? '#7d786a' : i % 3 ? c : d)); k.at(0, 0, 0); k.cyl(0, -0.35, 5.0, 0.6, 0.56, 0.7, '#ece4d2', 10); k.rock(0, 0.5, 5.5, 0.42, c, 9, 0.7, 1); for (const e of [-1, 1]) two(k, [e * 0.8, -0.3, 2.6], [e * 2.5, -0.7, 1], [e * 0.8, -0.3, 1.4], d); k.at(0, 0.85, 0); fin(k, -0.4, 1.75, 1.9, d, 0.45); k.at(0, 0, 0); two(k, [0, 0.1, -4.9], [0, 1.9, -6.6], [0, 0.1, -5.7], d); two(k, [0, 0, -5.1], [0, -0.9, -6.1], [0, 0.1, -5.7], d); } },
};
function swimmers(spot, material, spec, seed) {
  const k = new Kit(); spec.make(k); const geo = k.geometry(), group = new THREE.Group(), r = rng(seed), dir = 1; group.position.set(spot.x, 0, spot.z);
  const list = Array.from({ length: spec.n }, (_, i) => { const m = new THREE.Group(); m.add(new THREE.Mesh(geo, material)); m.scale.setScalar(spec.scale * (1 - (i % 3) * 0.1)); m.userData = { a: -i * spec.gap * (0.8 + r() * 0.4) * 0.6, R: spec.ring + (i % 3) * 3.2, ph: i * 1.9 + r(), last: 0 }; group.add(m); return m; });
  geo.computeBoundingBox(); const long = geo.boundingBox.max.z - geo.boundingBox.min.z;
  return { object: group, lead: list[0], perform: 0, slots: list.map((m) => ({ holder: m, own: [m.children[0]], size: long, clip: ['swim', 'idle'] })), update(dt, t, fx) { const show = (this.perform = Math.max(0, this.perform - dt)); list.forEach((m) => {
    const q = m.userData, a = q.a + dir * t * (spec.rate ? 0.24 : 0.07), x = Math.cos(a) * q.R, z = Math.sin(a) * q.R, base = waveHeight(spot.x + x, spot.z + z, t);
    let y = spec.up, tilt = 0; if (spec.rate) { const ph = t * spec.rate + q.ph, s = Math.sin(ph); y = s > 0 ? s * spec.up : s * spec.down * (show ? 0.35 : 1); tilt = -Math.cos(ph) * spec.tilt; const above = s > 0.02; if (above !== q.last) { q.last = above; if (spec.splash && fx) for (let i = 0; i < 5; i++) fx.spray(spot.x + x, base + 0.3, spot.z + z, 0, 0); else if (above && fx) fx.emit(1, spot.x + x, base + 0.7, spot.z + z, 0, 3.4, 0, 0.35, 0.8, 0.6, 1.2, 1.25, 1.28, 0.4); } } else if (fx && Math.random() < dt * 3) fx.spray(spot.x + x, base + 0.2, spot.z + z, 0, 0);
    m.position.set(x, base + y, z); m.rotation.set(tilt, -a, spec.rate ? 0 : Math.sin(t * 0.8 + q.ph) * 0.05, 'YXZ'); }); } };
}

const BIRD = {
  puffin: { sit: 16, fly: 5, flap: 17, high: [3, 7], size: 1.7, wing: [0.34, 0.95], ring: [14, 24], speed: 0.62, back: '#1d1b1e', belly: '#f4f0e6', sitting(k) { k.rock(0, 0.12, 0, 0.3, '#1d1b1e', 3, 0.75, 1); k.rock(0, 0.1, 0.16, 0.22, '#f4f0e6', 4, 0.8, 1); k.rock(0, 0.5, 0.2, 0.17, '#f4f0e6', 5, 1, 1); k.box(0, 0.6, 0.16, 0.2, 0.1, 0.24, '#1d1b1e'); k.box(0, 0.42, 0.42, 0.09, 0.18, 0.22, '#e2661f'); }, head(k) { k.rock(0, 0.03, 0.5, 0.16, '#f4f0e6', 5, 1, 1); k.box(0, -0.06, 0.7, 0.08, 0.17, 0.2, '#e2661f'); } },
  gull: { sit: 9, fly: 8, flap: 3.2, high: [3.5, 10], size: 1.6, wing: [0.32, 1.15], ring: [9, 26], speed: 0.5, back: '#b9c0c4', belly: '#fbf9f1', sitting(k) { k.rock(0, 0.16, 0, 0.32, '#fbf9f1', 3, 0.75, 1); k.rock(0, 0.24, -0.14, 0.27, '#b9c0c4', 4, 0.6, 1); k.box(0, 0.2, -0.5, 0.14, 0.08, 0.34, '#22252a'); k.rock(0, 0.56, 0.24, 0.15, '#fbf9f1', 5, 1, 1); k.box(0, 0.5, 0.42, 0.06, 0.08, 0.18, '#e6ad2e'); }, head(k) { k.box(0, -0.04, 0.5, 0.14, 0.13, 0.24, '#fbf9f1'); k.box(0, -0.06, 0.66, 0.06, 0.07, 0.16, '#e6ad2e'); } },
  shearwater: { sit: 0, fly: 11, flap: 0, high: [0.9, 4.5], size: 1.8, wing: [0.24, 1.35], ring: [10, 34], speed: 0.42, back: '#2a2624', belly: '#eeeae0', head(k) { k.box(0, -0.04, 0.55, 0.12, 0.12, 0.3, '#2a2624'); } },
  bonxie: { sit: 6, fly: 5, flap: 3.4, high: [4, 12], size: 2, wing: [0.42, 1.2], ring: [8, 24], speed: 0.5, back: '#4f3d2c', belly: '#6b543c', sitting(k) { k.rock(0, 0.18, 0, 0.36, '#5a4632', 3, 0.8, 1); k.rock(0, 0.27, -0.16, 0.3, '#43342a', 4, 0.6, 1); k.rock(0, 0.6, 0.24, 0.17, '#4f3d2c', 5, 1, 1); k.box(0, 0.53, 0.43, 0.08, 0.1, 0.18, '#22201d'); }, head(k) { k.box(0, -0.05, 0.5, 0.17, 0.15, 0.24, '#4f3d2c'); k.box(0, -0.07, 0.67, 0.08, 0.09, 0.15, '#22201d'); for (const e of [-1, 1]) k.box(e * 0.95, 0.03, 0.02, 0.24, 0.02, 0.26, '#f4f0e6'); } },
  seaeagle: { sit: 0, fly: 2, flap: 1.1, high: [9, 15], size: 3.4, wing: [0.62, 1.55], ring: [12, 22], speed: 0.24, back: '#6b5236', belly: '#5a452f', head(k) { k.box(0, -0.06, 0.52, 0.2, 0.18, 0.3, '#c9b083'); k.box(0, -0.1, 0.73, 0.1, 0.13, 0.18, '#efb72e'); k.box(0, -0.04, -0.62, 0.36, 0.05, 0.42, '#f6f3ea'); } },
  brent: { sit: 18, fly: 7, flap: 7, high: [6, 9], size: 1.9, wing: [0.3, 1.05], ring: [26, 26], speed: 0.24, vee: true, back: '#3a3735', belly: '#6d665d', sitting(k) { k.rock(0, 0.14, 0, 0.36, '#4a4541', 6, 0.7, 1); k.rock(0, 0.12, -0.34, 0.22, '#f1ede2', 7, 0.8, 1); k.cyl(0, 0.2, 0.3, 0.1, 0.08, 0.62, '#171717', 6); k.rock(0, 0.86, 0.36, 0.13, '#171717', 8, 0.9, 1); k.box(0, 0.8, 0.52, 0.07, 0.07, 0.16, '#171717'); k.box(0, 0.62, 0.3, 0.23, 0.05, 0.16, '#f1ede2'); }, head(k) { k.cyl(0, 0, 0.4, 0.09, 0.09, 0.1, '#171717', 6); k.box(0, -0.05, 0.72, 0.13, 0.13, 0.7, '#171717'); } },
};
function flock(spot, material, B, seed) {
  const group = new THREE.Group(), r = rng(seed); group.position.set(spot.x, 0, spot.z);
  let raft = null, anchor = new THREE.Object3D(); const slots = [], span = 2 * (B.wing[1] + 0.12); group.add(anchor);
  if (B.sit) { const k = new Kit(), seats = []; for (let i = 0; i < B.sit; i++) { const a = i * 2.4, q = 1.2 + Math.sqrt(i) * 1.7, at = [Math.cos(a) * q, 0, Math.sin(a) * q, r() * 6.28, B.size * (0.9 + r() * 0.2)]; k.at(...at); B.sitting(k); if (i < 9) seats.push(at); }
    const own = new THREE.Mesh(k.geometry(), material); raft = new THREE.Group(); raft.add(own); group.add(raft); for (const [x, , z, a, s] of seats) { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = a; h.scale.setScalar(s); raft.add(h); slots.push({ holder: h, own: [own], size: span, axis: 'x', foot: true, only: ['sit', 'swim'], clip: ['sit', 'swim'] }); } }
  const kb = new Kit(); body(kb, [0.06, 0.16, 0.2, 0.17, 0.08, 0.05], 1, (i, u) => (u < 0.1 ? B.belly : B.back), 0.9); B.head(kb); const bodyG = kb.geometry();
  const wingG = [-1, 1].map((e) => { const k = new Kit(), [w, l] = B.wing; const A = [0, 0, w * 0.6], C = [0, 0, -w * 0.6], D = [e * l * 0.55, 0.02, w * 0.5], E = [e * l, 0, -w * 0.35], F = [e * l * 0.5, 0, -w * 0.55]; for (const [p, q, s] of [[A, D, F], [A, F, C], [D, E, F]]) { if (e > 0) { k.tri(p, q, s, B.back); k.tri(s, q, p, B.belly); } else { k.tri(s, q, p, B.back); k.tri(p, q, s, B.belly); } } return k.geometry(); });
  const birds = Array.from({ length: B.fly }, (_, i) => { const g = new THREE.Group(), w = wingG.map((q) => new THREE.Mesh(q, material)); g.add(new THREE.Mesh(bodyG, material), ...w); g.scale.setScalar(B.size); g.userData = { w, a: B.vee ? 0 : r() * 6.28, R: B.ring[0] + r() * (B.ring[1] - B.ring[0]), y: B.high[0] + r() * (B.high[1] - B.high[0]), ph: r() * 6.28, i }; group.add(g); slots.push({ holder: g, own: [...g.children], size: span, axis: 'x', clip: ['fly', 'glide'] }); return g; });
  return { object: group, lead: anchor, perform: 0, slots, update(dt, t) {
    if (raft) { raft.position.y = waveHeight(spot.x, spot.z, t) * 0.8; raft.rotation.y = t * 0.02; }
    for (const g of birds) { const q = g.userData; let a = q.a + t * B.speed * (B.vee ? 1 : 0.85 + (q.i % 4) * 0.1), R = q.R, y = q.y; if (B.vee) { const row = Math.ceil(q.i / 2), e = q.i % 2 ? 1 : -1; a -= row * 0.085; R += e * row * 1.5; y = B.high[0] + 1; } y += Math.sin(t * 0.9 + q.ph) * (B.flap ? 0.4 : 1.2);
      if (!B.flap) y = Math.max(y, waveHeight(spot.x + Math.cos(a) * R, spot.z + Math.sin(a) * R, t) + 0.8);
      const bank = B.flap ? 0.25 : 0.35 + Math.sin(t * 0.7 + q.ph) * 0.6; g.position.set(Math.cos(a) * R, y, Math.sin(a) * R); g.rotation.set(0, -a, -bank, 'YXZ'); const f = B.flap ? Math.sin(t * B.flap + q.ph) * 0.75 : 0.06; q.w[0].rotation.z = -f; q.w[1].rotation.z = f; }
  } };
}
function pups(spot, material) {
  const k = new Kit(), rock = '#5d584f'; const flesh = new Kit(), holds = []; for (const [x, z, q] of [[0, 0, 5], [6, 2.4, 3.4], [-5.6, 2, 3.4], [1.6, -5.4, 2.8]]) k.rock(x, -0.9, z, q, rock, x + 71, 0.42, 1, '#7a7460');
  const stone = new THREE.Mesh(k.geometry(), material), seal = (x, y, z, a, s, c, d) => { const k = flesh; k.at(x, y, z, a, s); k.rock(0, 0.28, 0, 0.62, c, 3, 0.62, 1); k.rock(0, 0.2, -0.75, 0.42, c, 4, 0.5, 1); k.rock(0, 0.6, 0.62, 0.32, c, 5, 1, 1); for (const e of [-1, 1]) k.box(e * 0.13, 0.66, 0.88, 0.08, 0.09, 0.07, '#15130f'); k.box(0, 0.52, 0.92, 0.12, 0.08, 0.08, '#15130f'); two(k, [-0.35, 0.15, -1.1], [0, 0.22, -1.8], [0.35, 0.15, -1.1], d); };
  for (const [x, y, z, a, grown] of [[-0.8, 1.15, 0.9, 0.4, 0], [0.9, 1.2, 0.2, 5.6, 0], [-1.6, 1.05, -1.4, 2.4, 1], [2.1, 1, -1.5, 1.2, 0], [5.8, 0.55, 2.4, 0.9, 1], [6.9, 0.45, 3.4, 0.2, 0], [-5.4, 0.55, 2.2, 5.2, 0], [-6.4, 0.45, 1, 4.6, 1], [1.7, 0.35, -5.2, 3, 0]]) { if (!grown) holds.push([x, y, z, a]); seal(x, y, z, a, grown ? 1.75 : 1.15, grown ? '#6f6a62' : '#f7f2e4', grown ? '#5a554e' : '#e6dfcc'); }
  const m = new THREE.Group(), own = new THREE.Mesh(flesh.geometry(), material); m.add(stone, own); m.position.set(spot.x, 0, spot.z);
  return { object: m, birds: true, update: null, slots: holds.map(([x, y, z, a]) => { const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = a; m.add(h); return { holder: h, own: [own], size: 3.4, foot: true, clip: ['idle', 'sit'] }; }) };
}
function thrift(spot, material) {
  const k = new Kit(), r = rng(12), C = ['#e58bb0', '#ef9fc0', '#d9719c', '#f3b6cf'], tufts = []; let top = 0;
  for (let i = 0; i < 230; i++) { const a = r() * 6.2832, q = Math.sqrt(r()) * 19, x = spot.x + Math.cos(a) * q, z = spot.z + Math.sin(a) * q; if (shoreDist(x, z) > -3.5) continue; const y = groundHeight(x, z); top = Math.max(top, y); k.rock(x - spot.x, y - spot.y + 0.1, z - spot.z, 0.55 + r() * 0.75, C[i % 4], i, 0.5, 0, C[(i + 1) % 4]); if (i % 5 === 0) tufts.push([x - spot.x, y - spot.y, z - spot.z, i]); }
  const m = new THREE.Group(), own = new THREE.Mesh(k.geometry(), material); m.add(own); m.position.set(spot.x, spot.y, spot.z);
  return { object: m, update: null, top, slots: tufts.map(([x, y, z, a]) => { const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = a; m.add(h); return { holder: h, own: [own], size: 2.6, axis: 'x', foot: true, clip: ['idle'] }; }) };
}
function seafire(spot) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(4); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) { const a = r() * 6.28, q = Math.pow(r(), 0.7) * 118, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q, s = (1 - q / 122) * (2 + r() * 9), o = g.createRadialGradient(x, y, 0, x, y, s); o.addColorStop(0, `rgba(${r() < 0.3 ? '190,255,255' : '40,170,255'},${0.35 + r() * 0.5})`); o.addColorStop(1, 'rgba(0,40,120,0)'); g.fillStyle = o; g.fillRect(x - s, y - s, s * 2, s * 2); }
  const map = new THREE.CanvasTexture(c), mat = () => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60 });
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), group = new THREE.Group(), a = new THREE.Mesh(geo, mat()), b = new THREE.Mesh(geo, mat()); a.scale.setScalar(96); b.scale.setScalar(62); a.renderOrder = b.renderOrder = 11 /* the water is drawn at 10 */; group.add(a, b); group.position.set(spot.x, 0, spot.z);
  return { object: group, update(dt, t, fx, night, pl) { const h = waveHeight(spot.x, spot.z, t); a.position.y = 0.55 + h * 0.4; b.position.y = 0.75 + h * 0.4; a.rotation.y = t * 0.012; b.rotation.y = -t * 0.02; a.material.opacity = night * (0.75 + 0.2 * Math.sin(t * 0.8)); b.material.opacity = night * (0.7 + 0.3 * Math.sin(t * 1.3 + 1));
    if (night > 0.4 && fx) { for (let i = 0; i < 2; i++) if (Math.random() < dt * 22) { const q = Math.random() * 6.28, d = Math.random() * 40; fx.emit(1, spot.x + Math.cos(q) * d, 0.7, spot.z + Math.sin(q) * d, 0, 1.2, 0, 0.35, 0.3, 0.9, 0.3, 1.6, 2.6, 0.9); } if (pl && pl.speed > 3 && Math.hypot(pl.x - spot.x, pl.z - spot.z) < 90 && Math.random() < dt * 60) fx.emit(1, pl.x - Math.sin(pl.heading) * 5 + (Math.random() - 0.5) * 4, 0.6, pl.z + Math.cos(pl.heading) * 5 + (Math.random() - 0.5) * 4, 0, 0.8, 0, 0.6, 0.8, 1.6, 0.3, 1.5, 2.6, 0.9); } } };
}

export function createWildlife({ scene, game, material, player: pl, art }) {
  const list = [], creatures = createCreatures(art); let wait = 0;
  function spotFor(o) {
    const need = WATER[o.model]; if (o.model === 'thrift') { const p = snapToShore(o.x, o.z, -13); return { x: p.x, z: p.z, y: groundHeight(p.x, p.z), model: o.model, hit: 0 }; }
    const p = shoreDist(o.x, o.z) < need ? snapToShore(o.x, o.z, need) : o; return { x: p.x, z: p.z, y: 0, model: o.model, hit: 0 };
  }
  function make(e) {
    const m = e.o.model, seed = hashStr(e.o.id);
    const b = SEA_WILD[m] ? SEA_WILD[m](e.spot, material, seed) : m === 'whale' ? whales(e.spot, material) : SWIM[m] ? swimmers(e.spot, material, SWIM[m], seed) : BIRD[m] ? flock(e.spot, material, BIRD[m], seed) : m === 'pups' ? pups(e.spot, material) : m === 'thrift' ? thrift(e.spot, material) : seafire(e.spot);
    e.built = b; e.mesh = b.object; scene.add(e.mesh); creatures.dress(e.s.id, b); return e.mesh;
  }
  function drop(e) { if (e.mesh) { e.built.gone = true; scene.remove(e.mesh); e.mesh.traverse((q) => { if (q.userData.art) return; q.geometry?.dispose(); if (q.material && q.material !== material) { q.material.map?.dispose(); q.material.dispose(); } }); } e.mesh = e.built = null; }
  return {
    list,
    /** Four times a second: who is near, who has moved on. */
    tick(force) {
      if (!force && (wait -= 0.25) > 0) return; wait = 1; const now = game.wildNow?.() || [];
      for (let i = list.length - 1; i >= 0; i--) { const e = list[i], o = now.find((q) => q.key === e.o.key), d = Math.hypot(e.x - pl.x, e.z - pl.z), moved = o && Math.hypot(o.x - e.o.x, o.z - e.o.z) > 1; if (!o || d > FAR || (moved && d > 420)) { drop(e); list.splice(i, 1); } else { e.o.seen = o.seen; e.o.hidden = o.hidden; e.awake = o.awake; } }
      for (const o of now) { if (Math.hypot(o.x - pl.x, o.z - pl.z) > NEAR || list.some((e) => e.o.key === o.key)) continue; const spot = spotFor(o); list.push({ o: { ...o }, wild: true, awake: o.awake, s: { id: o.id, name: o.name }, spot, x: spot.x, z: spot.z, y: spot.y || 0, gx: spot.x, gz: spot.z, r: o.model === 'seafire' || o.model === 'whale' ? 75 : 62, built: null, mesh: null, build() { return make(this); } }); }
      for (const e of list) { if (!e.mesh && Math.hypot(e.x - pl.x, e.z - pl.z) < 750) { make(e); if (!force) break; } }
      for (const e of list) if (e.mesh) e.mesh.visible = (e.awake || e.o.model === 'seafire') && !e.o.hidden;
    },
    update(dt, t, fx, night) { for (const e of list) if (e.built && e.mesh.visible && Math.hypot(e.x - pl.x, e.z - pl.z) < 700) { e.built.update?.(dt, t, fx, night, pl); if (e.built.mixers) for (const m of e.built.mixers) m.update(dt); } },
    clear() { for (const e of list) drop(e); list.length = 0; wait = 0; },
  };
}
