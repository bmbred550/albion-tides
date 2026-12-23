/**
 * Hidden things as they look at sea: the sealed pages here, the linked finds in relics.js. An item without a model is a place where a quest wants
 * something done; it has only its star. game.secretsNow() says which are here and whether the captain has noticed them;
 * nothing at all is drawn until then. Entries look like sights ({ s, spot, x, z, gx, gz, r, built, mesh }), so the spyglass works on them.
 * Three are not places but sights in the sky (mirage, elmo, aurora): they follow the ship and bring their own camera pose.
 */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { shoreDist, snapToShore, seaward } from './coast.js';
import { groundHeight } from './land.js';
import { waveHeight } from './water.js';
import { rng, clamp, lerp } from './noise.js';
import { U } from './shade.js';
import { RELIC_MODELS, SHORE as RELIC_SHORE, FREE } from './relics.js';

const LINGER = 22;                                      // seconds that it stays after it has been found
/** How far from the shoreline each one stands: below 0 is on land. */
const SHORE = { wisps: -5, bells: 34, ring: -9, geese: -5, ...RELIC_SHORE };
const SKY = { mirage: true, elmo: true, aurora: true };

function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  a.addColorStop(0, '#e6f6ff'); a.addColorStop(0.1, inner); a.addColorStop(0.42, outer); a.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const glowMaterial = (map) => new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false });

function wisps(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(31), mat = glowMaterial(glowTexture('rgba(90,180,255,.85)', 'rgba(20,80,230,.24)')); group.position.set(spot.x, 0, spot.z);
  for (let i = 0; i < 210; i++) { const a = r() * 6.283, q = 3 + Math.sqrt(r()) * 24, x = Math.cos(a) * q, z = Math.sin(a) * q, d = shoreDist(spot.x + x, spot.z + z); if (d > 1.5) continue; const y = d > 0 ? -0.3 : groundHeight(spot.x + x, spot.z + z) - 0.2, h = 1.6 + r() * 2.2, l = (r() - 0.5) * 0.8, c = ['#7d8a4a', '#8f9a58', '#6b7a42'][i % 3]; for (const e of [0, 1]) { const w = 0.13, A = [x - w, y, z], B = [x + w, y, z], C = [x + l, y + h, z + l * 0.5]; if (e) k.tri(A, B, C, c); else k.tri(B, A, C, c); } }
  group.add(new THREE.Mesh(k.geometry(), material));
  const list = Array.from({ length: 11 }, (_, i) => { const s = new THREE.Sprite(mat.clone()); s.userData = { a: r() * 6.28, q: 3 + r() * 15, v: 0.1 + r() * 0.16, ph: r() * 6.28, y: 1.6 + r() * 2.4 }; s.renderOrder = 21; group.add(s); return s; });
  mat.dispose();
  return { object: group, update(dt, t, fx, pl, k1) { for (const s of list) { const q = s.userData, a = q.a + t * q.v, R = q.q + Math.sin(t * 0.31 + q.ph) * 4, x = Math.cos(a) * R, z = Math.sin(a) * R * 0.6, g = shoreDist(spot.x + x, spot.z + z) < 0 ? groundHeight(spot.x + x, spot.z + z) : 0; s.position.set(x, g + q.y + Math.sin(t * 1.3 + q.ph) * 0.7, z); const f = Math.max(0, Math.sin(t * 0.5 + q.ph * 2) * 0.5 + 0.62) * (0.86 + 0.14 * Math.sin(t * 9 + q.ph)); s.scale.setScalar(3.2 + f * 2.4); s.material.opacity = f * k1; } } };
}

function bells(spot, material) {
  const group = new THREE.Group(), k = new Kit(), stone = '#7f8a80', weed = '#3f5f45', r = rng(12); group.position.set(spot.x, 0, spot.z);
  k.box(0, -9, 0, 5.2, 11, 5.2, stone); k.battlement(0, 2, 0, 5.2, 5.2, stone, 4); for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) k.box(x, 2, z, 1.2, 3.4, 1.2, stone); k.box(0, 5.2, 0, 5.4, 0.6, 5.4, stone); k.spire(0, 5.8, 0, 3, 2.4, '#5d6a66', 4);
  for (let i = 0; i < 26; i++) { const a = i % 4, e = (r() - 0.5) * 4.8, y = -2 + r() * 6, h = 1 + r() * 2.6; const p = a === 0 ? [e, 2.72] : a === 1 ? [e, -2.72] : a === 2 ? [2.72, e] : [-2.72, e]; k.box(p[0], y - h, p[1], 0.34, h, 0.34, weed, 0.4); }
  const tower = new THREE.Mesh(k.geometry(), material); group.add(tower);
  const b = new Kit(); b.cyl(0, -1.7, 0, 1.15, 0.8, 0.5, '#c79a4a', 12); b.cyl(0, -1.2, 0, 0.8, 0.5, 1, '#c79a4a', 12); b.cyl(0, -0.2, 0, 0.5, 0.1, 0.3, '#a97f38', 12); b.rock(0, -1.8, 0, 0.3, '#4c4236', 2, 1, 0); const bell = new THREE.Mesh(b.geometry(), material); bell.position.y = 5; bell.scale.setScalar(1.1); tower.add(bell);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; for (const [q, o, w] of [[60, 0.9, 3], [50, 0.45, 2]]) { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.arc(64, 64, q, 0, 7); g.stroke(); }
  const map = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60 })); m.renderOrder = 13; group.add(m); return m; });
  let up = 0;
  return { object: group, perform: 0, update(dt, t, fx) {
    this.perform = Math.max(0, this.perform - dt); up = lerp(up, this.perform > 0 ? 1 : 0, 1 - Math.exp(-dt * 1.6)); const h = waveHeight(spot.x, spot.z, t);
    tower.position.y = -5.6 + up * 5 + Math.sin(t * 0.7) * 0.4; bell.rotation.z = Math.sin(t * 2.1) * 0.55;
    rings.forEach((m, i) => { const p = (t * 0.16 + i / 4) % 1; m.scale.setScalar(8 + p * 74); m.position.y = 0.6 + h * 0.4; m.material.opacity = (1 - p) * 0.5; });
    if (up > 0.2 && Math.random() < dt * 9) { const a = Math.random() * 6.28; fx.splash(spot.x + Math.cos(a) * 3.4, 0.5, spot.z + Math.sin(a) * 3.4, 0.7); } } };
}

function ring(spot, material) {
  const k = new Kit(), r = rng(55), R = 6.4, c = ['#4a4037', '#574a3f', '#3d352e'], g = (x, z) => groundHeight(spot.x + x, spot.z + z); let top = 0;
  for (let i = 0; i < 55; i++) { if (i === 27) continue; const a = i / 55 * 6.2832, x = Math.cos(a) * R, z = Math.sin(a) * R, h = 1.5 + r() * 1.5, y = g(x, z) - spot.y; k.cyl(x, y - 1, z, 0.37, 0.29 + r() * 0.06, h + 1, c[i % 3], 7); top = Math.max(top, y + h); }
  k.cyl(0, -0.8, 0, 1.15, 0.95, 2.6, c[1], 10); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + r() * 0.3, l = 1.5 + r() * 1.5, y = 1.6 + r() * 0.4, w = 0.3, X = Math.cos(a), Z = Math.sin(a); for (const e of [0, 1]) { const A = [X * 0.7 - Z * w, y, Z * 0.7 + X * w], B = [X * 0.7 + Z * w, y, Z * 0.7 - X * w], T = [X * l, y + 0.7 + r() * 1.1, Z * l]; if (e) k.tri(A, B, T, c[0]); else k.tri(B, A, T, c[0]); } }
  // the pool that the tide has left inside the ring
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, b = (i + 1) / 20 * 6.283, P = (t) => [Math.cos(t) * 5.6, Math.max(0.12, g(Math.cos(t) * 5.6, Math.sin(t) * 5.6) - spot.y + 0.1), Math.sin(t) * 5.6]; k.tri([0, 0.16, 0], P(b), P(a), '#7f9aa0'); }
  const m = new THREE.Mesh(k.geometry(), material); m.position.set(spot.x, spot.y, spot.z); return { object: m, update: null };
}

function geese(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(7), f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); group.position.set(spot.x, spot.y, spot.z); group.rotation.y = Math.atan2(f.x, f.z);
  const wood = '#5b4a3a', y0 = 1.1; // a trunk lying across the beach, hung with goose barnacles
  for (let i = 0; i < 9; i++) { const x0 = -7 + i * 1.6, q = 0.95 - i * 0.05; for (let j = 0; j < 8; j++) { const P = (x, s, t) => [x, y0 + Math.sin(t) * s, Math.cos(t) * s], a = j / 8 * 6.283, b = (j + 1) / 8 * 6.283; k.quad(P(x0, q, a), P(x0, q, b), P(x0 + 1.6, q - 0.05, b), P(x0 + 1.6, q - 0.05, a), wood, (j % 2) * 0.08); } }
  for (const [x, y, z, a] of [[-4, 1.8, 0, 0.4], [1.5, 1.7, 0.1, -0.5], [4.5, 1.6, 0, 0.7]]) { const w = 0.3; for (const e of [0, 1]) { const A = [x - w, y, z], B = [x + w, y, z], T = [x + a * 3, y + 3.2, z + a]; if (e) k.tri(A, B, T, wood); else k.tri(B, A, T, wood); } }
  for (let i = 0; i < 70; i++) { const x = -6.8 + r() * 13.6, z = 0.55 + r() * 0.55, l = 0.7 + r() * 0.8, y = y0 - 0.1 + r() * 0.5, sway = (r() - 0.5) * 0.3; k.box(x, y - l, z, 0.13, l, 0.13, '#7a6f68'); k.rock(x + sway, y - l - 0.1, z + 0.08, 0.24, '#f4efe2', i, 1.3, 0); }
  group.add(new THREE.Mesh(k.geometry(), material));
  const b = new Kit(), n = new Kit(), S = 1.35; // barnacle geese: grey, barred, black neck and white face
  b.at(0, 0, 0, 0, S); b.rock(0, 0.92, -0.1, 0.62, '#8d959b', 6, 0.8, 1); b.rock(0, 0.78, 0.18, 0.5, '#e6e2d8', 7, 0.8, 1); b.rock(0, 0.98, 0.42, 0.34, '#1b1a1c', 8, 1, 1); b.box(0, 0.9, -0.85, 0.42, 0.16, 0.6, '#23221f', 0.7); for (const e of [-1, 1]) b.box(e * 0.18, 0, 0.05, 0.08, 0.5, 0.1, '#1b1a1c');
  n.at(0, 0, 0, 0, S); n.cyl(0, 0, 0, 0.15, 0.12, 0.8, '#1b1a1c', 7); n.rock(0, 0.95, 0.1, 0.22, '#f6f2e6', 9, 0.95, 1); n.rock(0, 1.1, 0, 0.17, '#1b1a1c', 10, 0.8, 1); n.box(0, 0.86, 0.36, 0.1, 0.1, 0.2, '#1b1a1c');
  const bg = b.geometry(), ng = n.geometry(), birds = []; for (let i = 0; i < 17; i++) { const a = i * 2.4, q = 3.4 + (i % 6) * 1.5, x = Math.cos(a) * q * 1.25, z = 1 + Math.abs(Math.sin(a) * q) * 0.8, o = new THREE.Group(), neck = new THREE.Mesh(ng, material), w = new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), group.rotation.y), wx = spot.x + w.x, wz = spot.z + w.z, d = shoreDist(wx, wz); if (d > 5) continue; neck.position.set(0, 1.05 * S, 0.5 * S); o.add(new THREE.Mesh(bg, material), neck); o.position.set(x, d > 0 ? -spot.y - 0.35 : groundHeight(wx, wz) - spot.y, z); o.rotation.y = Math.atan2(-x, -z) + (r() - 0.5) * 1.6; o.userData = { neck, ph: r() * 9 }; group.add(o); birds.push(o); }
  return { object: group, birds: true, update(dt, t) { for (const o of birds) { const q = o.userData, s = Math.sin(t * 0.45 + q.ph); q.neck.rotation.x = s > 0.45 ? Math.min(1, (s - 0.45) * 3) * 1.9 : Math.sin(t * 1.4 + q.ph) * 0.08; } } };
}

/** The French coast, drawn in light and hung over the horizon. */
function mirage(spot, material, pl) {
  const W = 1024, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(77);
  const land = (flip) => { g.save(); if (flip) { g.translate(0, H); g.scale(1, -1); g.globalAlpha = 0.5; } const base = 66, top = (x) => base - 14 - 13 * Math.sin(x * 0.006 + 1) - 7 * Math.sin(x * 0.021); const fill = g.createLinearGradient(0, 20, 0, base); fill.addColorStop(0, '#4f7350'); fill.addColorStop(0.42, '#7f9468'); fill.addColorStop(0.56, '#d8c9a2'); fill.addColorStop(1, '#b3a98c'); g.fillStyle = fill; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x) + r() * 2); g.lineTo(W, base); g.fill();
    for (let i = 0; i < 46; i++) { const x = 60 + r() * (W - 120), y = top(x); g.fillStyle = i % 3 ? '#b36a4d' : '#6d7681'; g.fillRect(x, y - 5, 7, 4); g.fillStyle = '#f0e6cf'; g.fillRect(x, y - 1, 7, 7); }
    g.strokeStyle = '#4b4038'; for (const x of [150, 340, 505, 720, 890]) { const y = top(x); g.fillStyle = '#5b4a3c'; g.fillRect(x - 3, y - 15, 6, 15); g.lineWidth = 1.6; g.beginPath(); for (const a of [0.5, 2.07, 3.64, 5.21]) { g.moveTo(x, y - 15); g.lineTo(x + Math.cos(a) * 12, y - 15 + Math.sin(a) * 12); } g.stroke(); }
    for (const x of [255, 610, 820]) { const y = top(x); g.fillStyle = '#8b98a3'; g.fillRect(x - 4, y - 18, 8, 18); g.beginPath(); g.moveTo(x - 5, y - 18); g.lineTo(x, y - 36); g.lineTo(x + 5, y - 18); g.fill(); }
    g.fillStyle = '#fffaf0'; for (let i = 0; i < 18; i++) { const x = 40 + r() * (W - 80), s = 5 + r() * 6; g.beginPath(); g.moveTo(x, base + 3); g.lineTo(x, base + 3 - s * 1.7); g.lineTo(x + s, base + 1); g.fill(); g.fillRect(x - s * 0.7, base + 3, s * 1.6, 2); } g.restore(); };
  land(true); land(false); g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'transparent'); e.addColorStop(0.16, '#000'); e.addColorStop(0.84, '#000'); e.addColorStop(1, 'transparent'); g.fillStyle = e; g.fillRect(0, 0, W, H);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: map }, uK: { value: 0 }, uTime: U.uTime, uHorizon: U.uHorizon },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; uniform float uK; uniform float uTime; uniform vec3 uHorizon; varying vec2 vUv; void main(){ vec2 p = vUv; p.x += sin(p.y * 46.0 + uTime * 1.7) * 0.0016; p.y += sin(p.x * 30.0 + uTime * 0.8) * 0.012; vec4 c = texture2D(map, p); gl_FragColor = vec4(mix(c.rgb, uHorizon, 0.12), c.a * uK * 0.96);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.renderOrder = 7; m.frustumCulled = false; const D = 1500, dir = 2.35;                    // south-east, towards Boulogne
  return { object: m, dir, D, high: 62, update(dt, t, fx, p, k) { m.position.set(pl.x + Math.sin(dir) * D, 62 + Math.sin(t * 0.2) * 3, pl.z - Math.cos(dir) * D); m.rotation.y = -dir; m.scale.set(1500, 230, 1); m.material.uniforms.uK.value = k; } };
}

/** Cold blue flames on the mastheads. */
function elmo(spot, material, pl, ship) {
  const group = new THREE.Group(), mat = glowMaterial(glowTexture('rgba(90,150,255,1)', 'rgba(40,60,240,.38)')), list = []; for (let i = 0; i < 3; i++) { const halo = new THREE.Sprite(mat.clone()), core = new THREE.Sprite(mat.clone()); halo.renderOrder = core.renderOrder = 22; group.add(halo, core); list.push({ halo, core, ph: i * 2.1 }); } mat.dispose();
  return { object: group, update(dt, t, fx, p, k) { const me = ship(), s = Math.sin(pl.heading), c = -Math.cos(pl.heading), h = me.height; for (const [i, q] of list.entries()) { const along = [0, 0.62, -0.62][i] * me.half, y = pl.y + h * [1.03, 0.8, 0.74][i], f = 0.8 + 0.2 * Math.sin(t * 17 + q.ph) * Math.sin(t * 5.3 + q.ph), lean = Math.sin(t * 3 + q.ph) * 0.12; q.halo.position.set(pl.x + s * along + pl.roll * c * -y * 0.9, y + 0.3, pl.z + c * along + pl.roll * s * y * 0.9); q.core.position.copy(q.halo.position); q.core.position.y += 0.5; q.halo.scale.setScalar((i ? 4 : 6) * f); q.core.scale.set(0.9 + lean, (i ? 2.2 : 3.4) * f, 1); q.halo.material.opacity = 0.75 * k * f; q.core.material.opacity = k; if (Math.random() < dt * 5) fx.emit(1, q.core.position.x, q.core.position.y, q.core.position.z, (Math.random() - 0.5) * 3, 3, (Math.random() - 0.5) * 3, 0.5, 0.4, 0.7, 0.5, 0.9, 2.4, 0.8); } } };
}

/** Green curtains across the northern sky. */
function aurora(spot, material, pl) {
  const group = new THREE.Group(), sheets = [[2600, 900, 0, 1], [2900, 1150, 3.1, 0.8], [2350, 620, 5.7, 0.6]].map(([R, H, seed, a], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uK: { value: 0 }, uSeed: { value: seed }, uNoise: U.uNoise },
      vertexShader: 'uniform float uTime; uniform float uSeed; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float w = sin(uv.x * 9.0 + uTime * 0.11 + uSeed) + 0.5 * sin(uv.x * 23.0 - uTime * 0.17 + uSeed * 2.0); p.xz *= 1.0 + w * 0.09; p.y += w * 60.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: `uniform float uTime; uniform float uK; uniform float uSeed; uniform sampler2D uNoise; varying vec2 vUv; void main(){ float x = vUv.x, y = vUv.y;
        float ray = texture2D(uNoise, vec2(x * 3.1 + uSeed + uTime * 0.004, uSeed * 0.13 + uTime * 0.006)).r; float fine = texture2D(uNoise, vec2(x * 13.0 - uTime * 0.008, 0.3 + uSeed + uTime * 0.01)).g;
        float body = smoothstep(0.30, 0.78, ray) * (0.55 + 0.75 * fine); float foot = smoothstep(0.0, 0.10 + 0.08 * fine, y), fade = pow(1.0 - y, 1.7 + (1.0 - fine) * 1.6);
        float ends = smoothstep(0.0, 0.14, x) * smoothstep(1.0, 0.86, x); vec3 c = mix(vec3(0.05, 0.62, 0.17), vec3(0.10, 0.20, 0.55), smoothstep(0.3, 0.85, y)); c = mix(vec3(0.62, 0.07, 0.26), c, smoothstep(0.02, 0.16, y));
        gl_FragColor = vec4(c * body * foot * fade * ends * uK * 0.9, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
    m.position.y = 260 + H / 2 + i * 60; m.renderOrder = 6; m.frustumCulled = false; m.userData.a = a; group.add(m); return m; });
  return { object: group, dir: 0, update(dt, t, fx, p, k) { group.position.set(pl.x, 0, pl.z); for (const m of sheets) m.material.uniforms.uK.value = k * m.userData.a * lerp(0.35, 1, U.uNight.value); } };
}
const BUILD = { wisps, mirage, bells, ring, elmo, geese, aurora, ...RELIC_MODELS };

/** Camera poses for the three in the sky: see spotting.compose. */
const POSE = {
  mirage: (c, pl, aspect, b) => Object.assign(c, { still: true, fov: aspect < 0.8 ? 40 : 22, az: Math.atan2(-Math.sin(b.dir), Math.cos(b.dir)), Dd: b.D, tx: pl.x + Math.sin(b.dir) * b.D, tz: pl.z - Math.cos(b.dir) * b.D, ty: 60, lift: 13, up: aspect < 0.8 ? 0.26 : 0.3 }),
  aurora: (c, pl, aspect) => Object.assign(c, { still: true, fov: aspect < 0.8 ? 74 : 62, az: 0, Dd: 34, tx: pl.x, tz: pl.z, ty: aspect < 0.8 ? 14 : 16, lift: 7, up: aspect < 0.8 ? 0.2 : 0.16 }),
  elmo: (c, pl, aspect, b, me) => Object.assign(c, { still: true, fov: aspect < 0.8 ? 60 : 46, az: -pl.heading + Math.PI + 0.55, Dd: me.half * (aspect < 0.8 ? 3.9 : 3.6), tx: pl.x, tz: pl.z, ty: pl.y + me.height * 0.82, lift: me.height * 0.55 + 2, up: aspect < 0.8 ? 0.3 : 0.24 }),
};

export function createSecrets({ scene, game, material, player: pl, ship }) {
  const list = []; let wait = 0;
  function entry(o) {
    const sky = SKY[o.model], p = sky ? { x: pl.x, z: pl.z } : FREE[o.model] || !o.model ? { x: o.x, z: o.z } : snapToShore(o.x, o.z, SHORE[o.model]), y = sky || shoreDist(p.x, p.z) > 0 ? 0 : Math.max(0.2, groundHeight(p.x, p.z)), spot = { x: p.x, z: p.z, y, model: o.model, hit: 0 };
    const e = { o, secret: true, sky, s: { id: o.id, name: o.name }, spot, x: p.x, z: p.z, y, gx: p.x, gz: p.z, r: o.model ? 105 : 170, k: 0, left: LINGER, built: null, mesh: null, build() { this.built = BUILD[o.model](spot, material, pl, ship); this.mesh = this.built.object; scene.add(this.mesh); return this.mesh; } };
    if (sky) { e.pose = (c, me, aspect) => POSE[o.model](c, pl, aspect, e.built, ship()); } return e;
  }
  function drop(e) { if (e.mesh) { scene.remove(e.mesh); e.mesh.traverse((q) => { if (!q.isSprite) q.geometry?.dispose(); if (q.material && q.material !== material) { (q.material.map || q.material.uniforms?.map?.value)?.dispose?.(); q.material.dispose(); } }); } e.mesh = e.built = null; }
  return {
    list,
    /** Four times a second; asks the game once a second. */
    tick(force) {
      if (!force && (wait -= 0.25) > 0) return; wait = 1; const now = game.secretsNow?.({ x: pl.x, z: pl.z }) || [];
      for (const e of list) e.gone = true;
      for (const o of now) { let e = list.find((q) => q.o.key === o.key); if (!e) list.push(e = entry(o)); e.o = o; e.gone = false; e.left = LINGER; if (o.noticed && o.model && !e.mesh) e.build(); }
      for (let i = list.length - 1; i >= 0; i--) { const e = list[i]; if (e.gone && (!e.mesh || (e.left -= 1) <= 0)) { drop(e); list.splice(i, 1); } }
    },
    /** What the captain can act on: noticed and near enough, or something of the sky. */
    ready() { return list.find((e) => !e.gone && e.o.ready && (e.sky || Math.hypot(e.x - pl.x, e.z - pl.z) < e.r)) || null; },
    /** Something is here and nobody has seen it yet. */
    unseen() { return list.find((e) => !e.gone && !e.o.noticed) || null; },
    get(id) { return list.find((e) => e.s.id === id) || null; },
    update(dt, t, fx) { for (const e of list) { if (!e.mesh) continue; e.k = clamp(e.k + dt * (e.gone && e.left < 4 ? -0.3 : 0.5), 0, 1); if (e.sky) { e.x = e.gx = pl.x; e.z = e.gz = pl.z; } e.built.update?.(dt, t, fx, pl, e.k); } },
    clear() { for (const e of list) drop(e); list.length = 0; wait = 0; },
  };
}
