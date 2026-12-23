/** Shape of the land: regional character, height function. No three.js. */
import { toWorld, toGeo, BOUNDS } from '../core/geo.js';
import { shoreDist, getField } from './coast.js';
import { noise2, smooth, clamp, lerp } from './noise.js';

// [lon, lat, radius in degrees of latitude, value]
const HILLS = [
  [-3.8, 52.9, 0.55, 150], [-3.6, 52.1, 0.55, 95], [-3.2, 51.85, 0.35, 90], [-3.1, 54.5, 0.32, 140], [-2.25, 54.6, 0.6, 95], [-1.95, 53.4, 0.4, 80],
  [-2.6, 55.4, 0.5, 95], [-4.4, 55.2, 0.55, 100], [-5.2, 55.7, 0.5, 120], [-3.9, 50.6, 0.35, 70], [-5.0, 50.3, 0.4, 42], [-3.6, 51.15, 0.3, 78], [-1.05, 54.38, 0.35, 70],
  [-2.2, 51.8, 0.45, 48], [-0.6, 50.95, 0.35, 34], [0.35, 51.15, 0.3, 30], [0.2, 50.85, 0.25, 36], [-1.3, 50.6, 0.12, 34], [-2.3, 50.7, 0.35, 40], [-0.3, 54.0, 0.3, 30],
  [-4.55, 54.2, 0.2, 100], [-6.2, 53.0, 0.4, 110], [-6.0, 54.2, 0.35, 110], [-6.6, 55.0, 0.5, 70], [-7.0, 52.2, 0.6, 60], [-4.9, 51.9, 0.35, 34], [-1.8, 49.4, 0.5, 30], [1.8, 50.6, 0.4, 28], [0.4, 49.5, 0.6, 30], [-3.5, 48.8, 0.5, 40],
  [1.0, 52.6, 0.5, 9], [-3.0, 55.9, 0.4, 70], [-2.0, 55.4, 0.4, 60],
];
const CLIFFS = [                                               // height, chalk 0..1, red 0..1
  [1.27, 51.13, 0.075, 36, 1, 0], [1.4, 51.17, 0.03, 26, 1, 0], [1.43, 51.36, 0.06, 13, 1, 0], [0.2, 50.75, 0.075, 42, 1, 0], [0.09, 50.77, 0.05, 28, 1, 0], [-0.1, 50.8, 0.05, 14, 1, 0],
  [-1.56, 50.665, 0.045, 32, 1, 0], [-1.3, 50.58, 0.09, 20, 0.35, 0.3], [-1.15, 50.66, 0.05, 20, 1, 0], [-1.94, 50.635, 0.04, 24, 1, 0], [-2.2, 50.6, 0.12, 24, 0.6, 0], [-2.45, 50.54, 0.05, 20, 0.45, 0], [-2.9, 50.71, 0.12, 24, 0, 0.45], [-3.25, 50.66, 0.16, 20, 0, 1],
  [-0.1, 54.12, 0.09, 30, 1, 0], [-0.25, 54.2, 0.06, 18, 0.7, 0], [0.35, 49.75, 0.35, 30, 1, 0], [1.65, 50.9, 0.12, 26, 1, 0], [-3.55, 50.35, 0.2, 18, 0, 0.6], [-4.2, 50.3, 0.35, 18, 0, 0.1],
  [-5.4, 50.1, 0.45, 26, 0, 0.12], [-4.8, 50.65, 0.35, 28, 0, 0], [-4.1, 51.15, 0.35, 28, 0, 0.15], [-6.3, 49.93, 0.1, 8, 0, 0], [-4.67, 51.18, 0.06, 26, 0, 0.1], [-5.1, 51.8, 0.35, 20, 0, 0.25], [-4.2, 51.6, 0.2, 18, 0.15, 0],
  [-4.6, 52.85, 0.3, 18, 0, 0], [-4.5, 53.3, 0.25, 18, 0, 0], [-3.8, 53.32, 0.1, 20, 0.35, 0], [-4.6, 54.2, 0.25, 22, 0, 0], [-3.6, 54.52, 0.06, 20, 0, 0.9], [-0.65, 54.5, 0.2, 28, 0, 0.35], [-0.4, 54.3, 0.12, 20, 0, 0.3], [-1.35, 54.95, 0.15, 9, 0.2, 0.1],
  [-1.6, 55.5, 0.35, 10, 0, 0], [-2.15, 55.92, 0.2, 28, 0, 0.35], [-4.9, 54.8, 0.4, 18, 0, 0], [-5.5, 55.5, 0.5, 20, 0, 0], [-6.4, 55.2, 0.25, 30, 0, 0], [-5.8, 54.6, 0.5, 9, 0, 0], [-6.1, 53.2, 0.3, 14, 0, 0], [-7.0, 52.0, 0.7, 16, 0, 0.2], [-1.9, 49.65, 0.2, 18, 0, 0], [-2.4, 49.4, 0.35, 16, 0, 0.1], [-3.4, 48.85, 0.4, 14, 0, 0.35],
  [1.3, 52.94, 0.12, 9, 0, 0.35], [-3.2, 51.4, 0.15, 12, 0.2, 0.2], [1.0, 51.37, 0.08, 6, 0, 0.2],
];
const MOORS = [[-3.9, 50.6, 0.3, 1], [-4.6, 50.55, 0.12, 0.8], [-3.7, 51.12, 0.2, 0.9], [-1.0, 54.4, 0.3, 1], [-2.2, 54.7, 0.5, 0.9], [-3.1, 54.5, 0.25, 0.7], [-3.8, 52.8, 0.5, 0.7], [-2.6, 55.4, 0.6, 0.8], [-4.8, 55.6, 0.9, 0.9], [-5.6, 50.15, 0.14, 0.5], [-6.2, 53.0, 0.3, 0.6], [-6.5, 55.0, 0.4, 0.5]];

const STEP = 48;
let G = null;
/** Precomputes the regional fields on a coarse grid. */
export function initLand() {
  if (G) return;
  const a = toWorld(BOUNDS.west - 1.2, BOUNDS.north + 0.9), b = toWorld(BOUNDS.east + 1.2, BOUNDS.south - 0.9);
  const w = Math.ceil((b.x - a.x) / STEP) + 1, h = Math.ceil((b.z - a.z) / STEP) + 1, f = new Float32Array(w * h * 5);
  const blob = (g, lon, lat) => { const dx = (lon - g[0]) * 0.61, dy = lat - g[1]; return Math.exp(-(dx * dx + dy * dy) / (g[2] * g[2])); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const { lon, lat } = toGeo(a.x + i * STEP, a.z + j * STEP), k = (j * w + i) * 5;
    let hill = 16, cl = 0, ch = 0, red = 0, moor = 0, ws = 0;
    for (const g of HILLS) { const v = blob(g, lon, lat); hill = Math.max(hill, g[3] * v + (g[3] < 16 ? 0 : 0)); if (g[3] < 12 && v > 0.4) hill = Math.min(hill, lerp(16, g[3], v)); }
    for (const g of CLIFFS) { const v = blob(g, lon, lat); cl = Math.max(cl, g[3] * Math.min(1, v * 1.35)); const q = v * v + 1e-9; ch += g[4] * q; red += g[5] * q; ws += q; }
    for (const g of MOORS) moor = Math.max(moor, g[3] * Math.min(1, blob(g, lon, lat) * 1.3));
    f[k] = hill; f[k + 1] = cl; f[k + 2] = ch / ws; f[k + 3] = red / ws; f[k + 4] = moor;
  }
  G = { f, w, h, x0: a.x, z0: a.z };
  erodeCliffs();
}
const R = { hill: 0, cliff: 0, chalk: 0, red: 0, moor: 0 };
/** Regional character at a point. Returns a shared object: copy what you need. */
export function region(x, z) {
  const u = clamp((x - G.x0) / STEP, 0, G.w - 1.001), v = clamp((z - G.z0) / STEP, 0, G.h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j;
  const k = (j * G.w + i) * 5, m = k + 5, n = k + G.w * 5, o = n + 5, f = G.f, s = (c) => (f[k + c] * (1 - a) + f[m + c] * a) * (1 - b) + (f[n + c] * (1 - a) + f[o + c] * a) * b;
  R.hill = s(0); R.cliff = s(1); R.chalk = s(2); R.red = s(3); R.moor = s(4); return R;
}
/** Bites gullies and buttresses into cliffed shores, in the distance field itself so that everything agrees. */
function erodeCliffs() {
  const F = getField(), { data, w, h, cell } = F;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, d = data[k]; if (d > 26 || d < -26) continue;
    const x = F.x0 + i * cell, z = F.z0 + j * cell, c = region(x, z).cliff; if (c < 7) continue;
    const n = 1 - Math.abs(noise2(x * 0.045 + 9, z * 0.045) * 2 - 1), m = noise2(x * 0.11, z * 0.11 + 4);
    data[k] = d + (n * n * 7 + m * 5) * smooth(7, 15, c) * smooth(26, 12, Math.abs(d));
  }
}
let coves = [];
/** Places [{ x, z }] where the cliffs must open into a beach, so that a boat can land. */
export function setCoves(list) { coves = list; }
/** Local cliff height, with coves where it drops to a beach. */
export function cliffAt(x, z, r) {
  if (r.cliff < 1) return 0;
  const n = noise2(x * 0.0085 + 31, z * 0.0085 + 7), m = noise2(x * 0.034 + 3, z * 0.034 + 71);
  const cove = smooth(0.2, 0.34, n + r.chalk * 0.2 * smooth(18, 30, r.cliff));
  let open = 1;
  for (const c of coves) { const dx = x - c.x, dz = z - c.z, d2 = dx * dx + dz * dz; if (d2 < 4900) open = Math.min(open, smooth(26, 68, Math.sqrt(d2))); }
  return r.cliff * (0.62 + 0.3 * n + 0.34 * m) * cove * open;
}
/** Ground height. d = distance inland (-shoreDist); pass it when already known. */
export function groundHeight(x, z, d = -shoreDist(x, z)) {
  if (d < -60) return -9;
  const r = region(x, z), c = cliffAt(x, z, r);
  if (d <= 0) return Math.max(-9, d * (c > 7 ? 0.5 : 0.22) - 0.12);
  const beach = d < 14 ? Math.min(2.2, d * 0.17) : 2.2;
  let h = lerp(beach, c + 1.4, smooth(1, 8, c)) * (c > 1 ? smooth(0, lerp(9, 3.2, smooth(2, 12, c)), d) : 1);
  const n1 = noise2(x * 0.0042 + 11, z * 0.0042 + 3), n2 = noise2(x * 0.0125, z * 0.0125 + 50), n3 = noise2(x * 0.041 + 70, z * 0.041);
  const rise = smooth(6, 330, d), rough = r.hill > 60 ? 1 - Math.abs(n2 * 2 - 1) : n2;
  h += r.hill * rise * (0.28 + 0.6 * n1 + 0.42 * (rough - 0.4)) + smooth(8, 60, d) * (n2 * 7 * (0.35 + r.hill / 60) + n3 * 1.6 * (0.6 + r.hill / 70)) * 0.8;
  return h;
}
