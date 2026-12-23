/** The finds of the Caribbean as they look from the sea. Used by sights.js: FAR_BUILD draws into a Kit, FAR_LIVE returns { object, update }. */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { groundHeight } from './land.js';
import { U } from './shade.js';
import { palm } from './terrain.js';

/** [min, max] distance from the shore, as in sights.js. */
export const FAR_RULE = { tableland: [-46, -30], pitons: [-14, -4], manatees: [10, 900], pitch: [-22, -12], wreckcross: [-9, -5], glowbay: [9, 900], seacave: [-7, -2] };
const LUSH = '#3f7f33', LIMESTONE = '#a89d86';

const palms = (k, list, seed = 1) => { for (const [i, [x, z, h]] of list.entries()) { const c = Math.cos(k.face), s = Math.sin(k.face), X = k.ox + c * x + s * z, Z = k.oz - s * x + c * z; k.at(X, groundHeight(X, Z) - 0.1, Z, i * 2.1 + seed, h); palm(k, 2.3, 0.7, i % 2 ? '#5a9a38' : '#4c8a34', 8); } k.at(k.ox, k.oy, k.oz, k.face); };

export const FAR_BUILD = {
  tableland(k, r) { // steep green sides, a pale cliff, and a top like a table
    const N = 22, ring = Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832; return [Math.cos(a) * (0.94 + r() * 0.12), Math.sin(a) * (0.62 + r() * 0.1)]; }), L = [[31, -6, LUSH], [24, 7, LUSH], [18.5, 15, '#4b8a3a'], [17, 22.5, LIMESTONE], [15.5, 24, LUSH]];
    for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < N; i++) { const p = ring[i], q = ring[(i + 1) % N], [a, y0] = L[j], [b, y1, c] = L[j + 1]; k.quad([q[0] * a, y0, q[1] * a], [p[0] * a, y0, p[1] * a], [p[0] * b, y1, p[1] * b], [q[0] * b, y1, q[1] * b], c, (r() - 0.5) * 0.16); }
    for (let i = 0; i < N; i++) { const p = ring[i], q = ring[(i + 1) % N]; k.tri([q[0] * 15.5, 24, q[1] * 15.5], [p[0] * 15.5, 24, p[1] * 15.5], [0, 24.8, 0], '#4f8f3c', (r() - 0.5) * 0.1); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()); k.rock(Math.cos(a) * q * 13.5, 24.6, Math.sin(a) * q * 8.5, 0.9 + r() * 0.7, i % 2 ? '#3f7f33' : '#5a9a3c', i, 0.7, 0); }
  },
  pitons(k) {
    for (const [x, z, q, h, seed] of [[-12, -3, 8.5, 34, 3], [12, 2, 7, 31, 8]]) { const N = 14; const at = (t, j) => { const a = t / N * 6.2832, w = [1.35, 0.86, 0.55, 0.3, 0.09][j] * q * (1 + 0.16 * Math.sin(a * 3 + seed + j)); return [x + Math.cos(a) * w, [-26, 0.2, 0.52, 0.8, 1][j] * (j ? h : 1), z + Math.sin(a) * w]; };
      for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) k.quad(at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1), j > 1 && (i + seed) % 5 === 0 ? '#7f7a63' : i % 2 ? LUSH : '#4a8a39', ((i * 7 + j) % 5) * 0.03 - 0.06); for (let i = 0; i < N; i++) k.tri(at(i + 1, 4), at(i, 4), [x, h + 0.8, z], LUSH); }
    palms(k, [[-2, 7, 1.7], [1, 6, 2], [3, 8, 1.6]]);
  },
  pitch(k, r) {
    const y = 0.35; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, b = (i + 1) / 26 * 6.2832, P = (t) => [Math.cos(t) * (14 + Math.sin(t * 3)), y, Math.sin(t) * (8 + Math.cos(t * 2))]; k.tri(P(b), P(a), [0, y + 0.12, 0], '#26221f', (i % 3) * 0.1); const p = P(a), q = P(b); k.quad([q[0], -4, q[2]], [p[0], -4, p[2]], p, q, '#2f2924'); }
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = r() * 9; k.cyl(Math.cos(a) * q, y, Math.sin(a) * q * 0.6, 1.1 + r(), 0.7, 0.2, i % 3 ? '#38322c' : '#6f8790', 9); }
    k.box(3, y, 3, 0.14, 1.9, 0.14, '#6b4327'); k.box(4.1, y, 3.3, 0.9, 0.8, 0.9, '#6b4327'); palms(k, [[-15, -4, 2], [15, -5, 2.2], [11, -9, 1.8], [-9, -9, 2]]);
  },
  wreckcross(k, r) { // burnt posts in a square, a ditch, a cross, and one rib of a ship
    for (let i = 0; i < 26; i++) { const s = i / 26 * 4, e = s | 0, t = (s - e) * 11 - 5.5, [x, z] = [[t, -5.5], [5.5, t], [-t, 5.5], [-5.5, -t]][e]; if (r() < 0.25) continue; k.box(x, -1, z, 0.4, 1.6 + r() * 2.4, 0.4, r() < 0.5 ? '#2a221c' : '#4a3a2c', 0.8); }
    k.box(0, -1, 0, 0.35, 6.4, 0.35, '#5a4632'); k.box(0, 3.6, 0, 2.4, 0.35, 0.35, '#5a4632');
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) for (let j = 0; j < 4; j++) k.box(9 + e * (0.5 + j * 0.62), -0.4 + j * j * 0.28, -4 + i * 1.6, 0.7, 0.5 + j * 0.14, 0.26, '#5d4a37');
    palms(k, [[-9, -6, 2], [-10, 2, 1.7], [4, -10, 2.1]], 4);
  },
  seacave(k) { // a low cliff of coral rock with a dark mouth, and the rings inside it
    for (const [x, q, h, s] of [[-7, 4.2, 0.95, 1], [7, 4.4, 0.9, 2], [-12, 3, 0.7, 3], [12.5, 3, 0.75, 4]]) k.rock(x, 0.6, 0, q, LIMESTONE, s + 50, h, 1, LUSH); k.box(0, -2, -3.4, 13, 7.4, 1.6, '#3a3128'); k.rock(0, 6.2, -1, 6.8, LIMESTONE, 57, 0.36, 2, LUSH);
    const ring = (x, y, q, c, z) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832, p = q * 0.84; k.quad([x + Math.cos(a) * q, y + Math.sin(a) * q, z], [x + Math.cos(b) * q, y + Math.sin(b) * q, z], [x + Math.cos(b) * p, y + Math.sin(b) * p, z], [x + Math.cos(a) * p, y + Math.sin(a) * p, z], c); } };
    k.glow = 0.5; for (let i = 0; i < 5; i++) ring(0, 2.3, 1.95 - i * 0.38, i % 2 ? '#e0cfae' : '#a8392a', -2.55 + i * 0.01); for (const x of [-3.3, 3.3]) for (let i = 0; i < 3; i++) ring(x, 2.7, 0.95 - i * 0.3, i % 2 ? '#a8392a' : '#e0cfae', -2.55); k.glow = 0;
    palms(k, [[-15, 1, 1.8], [16, -1, 2]], 2);
  },
};

function manatees(spot, material) {
  const k = new Kit(), C = '#8d8a80', seg = 9, prof = [[2.5, 0.28], [2.2, 0.5], [1.7, 0.62], [0.8, 0.95], [-0.4, 1.02], [-1.5, 0.7], [-2.3, 0.34], [-2.7, 0.5], [-3.3, 0.55], [-3.7, 0.15]];
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) { const P = (q, t) => { const a = t / seg * 6.2832, [z, w] = prof[q], flat = q > 6 ? 0.2 : 0.85; return [Math.cos(a) * w * (q > 6 ? 1.5 : 1), Math.sin(a) * w * flat, z]; }; k.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), C, (j % 2) * 0.05); }
  for (const e of [-1, 1]) { k.box(e * 0.95, -0.55, 1, 0.75, 0.16, 0.5, '#7b786f', 1, true); k.box(e * 0.3, 0.38, 2.05, 0.09, 0.09, 0.09, '#1c1a18'); }
  const geo = k.geometry(), group = new THREE.Group(); group.position.set(spot.x, 0, spot.z); const list = [[0, 0, 1.5], [4.5, 2.5, 1.35], [2.4, 1.2, 0.75]].map(([x, z, s], i) => { const m = new THREE.Mesh(geo, material); m.scale.setScalar(s); m.userData = { x, z, i }; group.add(m); return m; });
  return { object: group, update(dt, t, fx) { for (const m of list) { const { x, z, i } = m.userData, a = t * 0.05 + i * 0.5, up = Math.sin(t * 0.42 + i * 1.3); m.position.set(x + Math.cos(a) * 6, 0.1 + up * 0.65, z + Math.sin(a) * 6); m.rotation.set(-0.22 - up * 0.16, -a, 0); if (up > 0.96 && Math.random() < dt * 3) fx.splash(spot.x + m.position.x, 0.4, spot.z + m.position.z, 0.3); } } };
}

/** Water that burns blue where something moves. By day it only looks a little milky. */
function glowbay(spot) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(34, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60,
    vertexShader: 'varying vec2 vL; void main(){ vL = position.xz / 34.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vL; uniform float uTime, uNight; uniform sampler2D uNoise; void main(){ float r = length(vL); float a = texture2D(uNoise, vL * 0.8 + uTime * 0.012).g, b = texture2D(uNoise, vL * 2.6 - uTime * 0.02).b; float line = smoothstep(0.09, 0.0, abs(a - 0.5)) + smoothstep(0.06, 0.0, abs(b - 0.52)) * 0.7; float edge = smoothstep(1.0, 0.45, r); float k = edge * (0.16 + line) * mix(0.012, 1.0, uNight); gl_FragColor = vec4(vec3(0.10, 0.62, 1.0) * k * 0.95, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.position.set(spot.x, 0.5, spot.z); m.renderOrder = 13;
  return { object: m, update(dt, t, fx) { if (Math.random() < dt * 2) { const a = Math.random() * 6.28, r = Math.random() * 26; fx.emit?.(1, spot.x + Math.cos(a) * r, 0.4, spot.z + Math.sin(a) * r, 0, 2.5, 0, 0.7, 0.4, 0.5, 0.4, 1.2, 2, 0.6); } } };
}
export const FAR_LIVE = { manatees, glowbay };
