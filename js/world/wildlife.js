/**
 * Animals, birds and flowers at sea. game.wildNow() says what is about today and where; this file builds and moves it.
 * Each entry looks like a sight ({ s, spot, x, z, gx, gz, r, built, mesh }), so the spyglass and its camera work on both.
 */
import * as THREE from 'three';
import { Kit } from './kit.js';
import * as Beast from './beasts.js';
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

const SWIM = {
  porpoise: { n: 3, scale: 1.5, ring: 9, gap: 1.1, rate: 1.5, up: 0.55, down: 1.5, tilt: 0.5, make: Beast.porpoise },
  dolphin: { n: 7, scale: 1.6, ring: 13, gap: 0.62, rate: 2.1, up: 2.1, down: 2.0, tilt: 0.95, splash: true, make: Beast.dolphin },
  orca: { n: 5, scale: 1.9, ring: 15, gap: 0.95, rate: 0.85, up: 0.75, down: 2.1, tilt: 0.42, make: Beast.orca },
  shark: { n: 2, scale: 1.5, ring: 16, gap: 2.6, rate: 0, up: 0.35, down: 0, tilt: 0, make: Beast.shark },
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
  puffin: { sit: 16, fly: 5, flap: 17, high: [3, 7], size: 1.7, wing: [0.34, 0.95], ring: [14, 24], speed: 0.62, back: '#26242b', belly: '#8d8b8c' },
  gull: { sit: 9, fly: 8, flap: 3.2, high: [3.5, 10], size: 1.6, wing: [0.32, 1.15], ring: [9, 26], speed: 0.5, back: '#b4c0c8', belly: '#f6f4ec', tip: '#24272c', edge: '#f2f1ea' },
  shearwater: { sit: 0, fly: 11, flap: 0, high: [0.9, 4.5], size: 1.8, wing: [0.24, 1.35], ring: [10, 34], speed: 0.42, back: '#37312f', belly: '#eeeae0' },
  bonxie: { sit: 6, fly: 5, flap: 3.4, high: [4, 12], size: 2, wing: [0.42, 1.2], ring: [8, 24], speed: 0.5, back: '#604b36', belly: '#7a6046', tip: '#3b2f26', flash: '#f4f0e6', edge: '#4b3a2b' },
  seaeagle: { sit: 0, fly: 2, flap: 1.1, high: [9, 15], size: 3.4, wing: [0.62, 1.55], ring: [12, 22], speed: 0.24, back: '#83684a', belly: '#6a5038', tip: '#463527', edge: '#54402e', fingers: 6 },
  brent: { sit: 18, fly: 7, flap: 7, high: [6, 9], size: 1.9, wing: [0.3, 1.05], ring: [26, 26], speed: 0.24, vee: true, back: '#4c4744', belly: '#7a7168', tip: '#2a2729' },
};
function flock(spot, material, id, seed) {
  const B = BIRD[id];
  const group = new THREE.Group(), r = rng(seed); group.position.set(spot.x, 0, spot.z);
  let raft = null, anchor = new THREE.Object3D(); const slots = [], span = 2 * (B.wing[1] + 0.12); group.add(anchor);
  if (B.sit) { const k = new Kit(), seats = []; for (let i = 0; i < B.sit; i++) { const a = i * 2.4, q = 1.2 + Math.sqrt(i) * 1.7, at = [Math.cos(a) * q, 0, Math.sin(a) * q, r() * 6.28, B.size * (0.9 + r() * 0.2)]; k.at(...at); Beast.SITTING[id](k); if (i < 9) seats.push(at); }
    const own = new THREE.Mesh(k.geometry(), material); raft = new THREE.Group(); raft.add(own); group.add(raft); for (const [x, , z, a, s] of seats) { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = a; h.scale.setScalar(s); raft.add(h); slots.push({ holder: h, own: [own], size: span, axis: 'x', foot: true, only: ['sit', 'swim'], clip: ['sit', 'swim'] }); } }
  const kb = new Kit(); Beast.FLYING[id](kb); const bodyG = kb.geometry(), wingG = [-1, 1].map((e) => { const k = new Kit(); Beast.wing(k, e, ...B.wing, B); return k.geometry(); });
  const birds = Array.from({ length: B.fly }, (_, i) => { const g = new THREE.Group(), w = wingG.map((q) => new THREE.Mesh(q, material)); g.add(new THREE.Mesh(bodyG, material), ...w); g.scale.setScalar(B.size); g.userData = { w, a: B.vee ? 0 : r() * 6.28, R: B.ring[0] + r() * (B.ring[1] - B.ring[0]), y: B.high[0] + r() * (B.high[1] - B.high[0]), ph: r() * 6.28, i }; group.add(g); slots.push({ holder: g, own: [...g.children], size: span, axis: 'x', clip: ['fly', 'glide'] }); return g; });
  return { object: group, lead: anchor, perform: 0, slots, update(dt, t) {
    if (raft) { raft.position.y = waveHeight(spot.x, spot.z, t) * 0.8; raft.rotation.y = t * 0.02; }
    for (const g of birds) { const q = g.userData; let a = q.a + t * B.speed * (B.vee ? 1 : 0.85 + (q.i % 4) * 0.1), R = q.R, y = q.y; if (B.vee) { const row = Math.ceil(q.i / 2), e = q.i % 2 ? 1 : -1; a -= row * 0.085; R += e * row * 1.5; y = B.high[0] + 1; } y += Math.sin(t * 0.9 + q.ph) * (B.flap ? 0.4 : 1.2);
      if (!B.flap) y = Math.max(y, waveHeight(spot.x + Math.cos(a) * R, spot.z + Math.sin(a) * R, t) + 0.8);
      const bank = B.flap ? 0.25 : 0.35 + Math.sin(t * 0.7 + q.ph) * 0.6; g.position.set(Math.cos(a) * R, y, Math.sin(a) * R); g.rotation.set(0, -a, -bank, 'YXZ'); const f = B.flap ? Math.sin(t * B.flap + q.ph) * 0.75 : 0.06; q.w[0].rotation.z = -f; q.w[1].rotation.z = f; }
  } };
}
function pups(spot, material) {
  const k = new Kit(), rock = '#5d584f'; const flesh = new Kit(), holds = []; for (const [x, z, q] of [[0, 0, 5], [6, 2.4, 3.4], [-5.6, 2, 3.4], [1.6, -5.4, 2.8]]) k.rock(x, -0.9, z, q, rock, x + 71, 0.42, 2, '#8d866f');
  const stone = new THREE.Mesh(k.geometry(), material), seal = (x, y, z, a, s, c, d) => { flesh.at(x, y, z, a, s); Beast.seal(flesh, c, d, c); };
  for (const [x, y, z, a, grown] of [[-0.8, 1.15, 0.9, 0.4, 0], [0.9, 1.2, 0.2, 5.6, 0], [-1.6, 1.05, -1.4, 2.4, 1], [2.1, 1, -1.5, 1.2, 0], [5.8, 0.55, 2.4, 0.9, 1], [6.9, 0.45, 3.4, 0.2, 0], [-5.4, 0.55, 2.2, 5.2, 0], [-6.4, 0.45, 1, 4.6, 1], [1.7, 0.35, -5.2, 3, 0]]) { if (!grown) holds.push([x, y, z, a]); seal(x, y, z, a, grown ? 1.75 : 1.15, grown ? (a > 3 ? '#a39c8f' : '#8a837a') : '#fbf7ea', grown ? '#5f5a53' : '#e9e0c8'); }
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
    const b = SEA_WILD[m] ? SEA_WILD[m](e.spot, material, seed) : m === 'whale' ? whales(e.spot, material) : SWIM[m] ? swimmers(e.spot, material, SWIM[m], seed) : BIRD[m] ? flock(e.spot, material, m, seed) : m === 'pups' ? pups(e.spot, material) : m === 'thrift' ? thrift(e.spot, material) : seafire(e.spot);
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
