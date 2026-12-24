/** Mountains and hills behind a town: folded, wooded low down, bare on top, with soft light. Too big for the batches of the town. */
import * as THREE from 'three';
import { rng, canvas, toTexture } from './textures.js';

let dabs = null;
/** Short strokes, light and dark: tree crowns from afar. */
function strokes() {
  if (dabs) return dabs; const [c, g] = canvas(256, 256), r = rng(515); g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { const x = r() * 256, y = r() * 256, q = 3 + r() * 6, v = i % 3 ? 150 + r() * 60 : 225 + r() * 30; g.fillStyle = `rgba(${v},${v},${v},${0.35 + r() * 0.35})`; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { if (x + dx < -9 || x + dx > 265 || y + dy < -9 || y + dy > 265) continue; g.beginPath(); g.ellipse(x + dx, y + dy, q, q * 0.62, 0, 0, 7); g.fill(); } }
  return dabs = toTexture(c);
}
/** ridges: [from angle, to angle (0 is north, clockwise), distance of the foot, height, depth, seed, height of the foot]. colours: low, middle, top. */
export function hills(scene, high, ridges, colours, name = 'hills') {
  if (!ridges.length) return; const P = [], C = [], T = [], ix = [], n = high ? 150 : 84, rows = high ? 12 : 8, c = new THREE.Color(), [lo, mid, top] = colours.map((h) => new THREE.Color(h)), dark = mid.clone().multiplyScalar(0.62);
  const noise = (x) => Math.sin(x * 1.7 + 1) * 0.5 + Math.sin(x * 3.9 + 4) * 0.28 + Math.sin(x * 8.3 + 2) * 0.16 + Math.sin(x * 17.1) * 0.07;
  for (const [a0, a1, d, h, deep, seed, foot = -0.4] of ridges) {
    const base = P.length / 3, wide = (a1 - a0) * d / Math.max(60, h * 1.6 + 30); // folds as wide as the hill is high
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + (a1 - a0) * t, H = h * (0.72 + noise(t * 9 + seed) * 0.42) * Math.min(1, Math.sin(Math.PI * t) * 3 + 0.1);
      for (let k = 0; k <= rows; k++) {
        const u = k / rows, lean = t * wide + u * 0.7 + seed, fold = 1 - Math.abs(noise(lean * 1.35)) * 1.5, small = noise(lean * 4.1 + k * 0.2), D = d + deep * u + noise(t * 23 + u * 4 + seed) * deep * 0.05, y = foot + H * u ** 1.3 * (1 + (fold * 0.30 + small * 0.10) * (1 - u * 0.75)) * (k === rows ? 0.97 : 1);
        P.push(Math.sin(a) * D, y, 20 - Math.cos(a) * D); T.push(a * d / 34, u * Math.hypot(deep, h) / 34);
        const s = Math.max(0, Math.min(1, y / 95)); c.copy(lo).lerp(mid, Math.min(1, s * 2.4)).lerp(top, Math.min(1, Math.max(0, s - 0.45) * 1.6)); const wood = Math.max(0, Math.min(1, 0.5 - fold * 0.9 + noise(t * 31 + u * 5 + seed) * 0.5)) * (1 - s * 0.8); c.lerp(dark, wood * 0.75); c.multiplyScalar(1.12); C.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const o = base + i * (rows + 1) + k; ix.push(o, o + rows + 1, o + 1, o + 1, o + rows + 1, o + rows + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: strokes(), side: THREE.DoubleSide })); m.name = name; m.frustumCulled = false; scene.add(m);
}
