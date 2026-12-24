/**
 * The bodies of the animals. Everything here is a smooth skin over a few cross-sections (Kit.skin), coloured corner by corner,
 * so that a back is round, a fin is solid and a pattern sits where it does on the living animal. Nose or bill towards +z, y up.
 * wildlife.js, sights.js and seas/ move them; lifelike models from art/ may still take their place (creature.js).
 */
import * as THREE from 'three';

const TAU = 6.28318, clamp01 = (v) => Math.min(1, Math.max(0, v)), A = new THREE.Color(), B = new THREE.Color();
/** Between two colours, as a new colour string-free value that Kit.skin understands. */
export const blend = (a, b, t) => A.set(a).lerp(B.set(b), clamp01(t)).clone();
const spline = (P, t) => { const n = P.length - 1, q = Math.min(n - 1e-6, Math.max(0, t * n)), i = q | 0, f = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };

/** A body along z. secs: [z, y of the middle, half width, height above, depth below], nose to tail. paint(t, up, p): t runs 0 to 1 nose to tail, up from -1 to 1. */
export function hull(k, secs, paint, { seg = 12, rings = 14, x = 0 } = {}) {
  k.skin(Array.from({ length: rings + 1 }, (_, i) => { const [z, y, w, h, d] = spline(secs, i / rings); return Array.from({ length: seg }, (_, j) => { const a = (j + 0.5) / seg * TAU, s = Math.sin(a); return [x + Math.cos(a) * Math.max(0.004, w), y + s * Math.max(0.004, s > 0 ? h : d), z]; }); }),
    typeof paint !== 'function' ? () => paint : (i, j, p) => paint(i / rings, Math.sin((j + 0.5) / seg * TAU), p));
}
/** A round thing: head, eye, belly. */
export function ball(k, x, y, z, rx, ry, rz, paint, seg = 8, rings = 6) {
  const N = Array.from({ length: rings - 1 }, (_, i) => (i + 1) / rings * Math.PI);
  k.skin([[0.02, 1], ...N.map((a) => [Math.sin(a), Math.cos(a)]), [0.02, -1]].map(([q, c]) => Array.from({ length: seg }, (_, j) => { const a = (j + 0.5) / seg * TAU; return [x + Math.cos(a) * q * rx, y + Math.sin(a) * q * ry, z + c * rz]; })), typeof paint !== 'function' ? () => paint : (i, j, p) => paint(p, (p[1] - y) / ry), { caps: false });
}
/** A bent rod: leg, neck, antler. pts: [x, y, z, radius]. */
export function limb(k, pts, paint, { seg = 6, rings = pts.length * 2 } = {}) {
  const P = Array.from({ length: rings + 1 }, (_, i) => spline(pts, i / rings));
  k.skin(P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(rings, i + 1)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(Math.abs(d.x) > 0.9 ? 0 : 1, Math.abs(d.x) > 0.9 ? 1 : 0, 0).cross(d).normalize(), v = d.clone().cross(u); return Array.from({ length: seg }, (_, j) => { const t = j / seg * TAU, c = Math.cos(t) * p[3], s = Math.sin(t) * p[3]; return [p[0] + u.x * c + v.x * s, p[1] + u.y * c + v.y * s, p[2] + u.z * c + v.z * s]; }); }), typeof paint !== 'function' ? () => paint : (i, j, p) => paint(i / rings, p));
}
/** A solid fin or wing. rows: [front edge, back edge, half thickness] from the root to the tip; n: which way it is thick. paint(row 0 to 1, upper side?, across 0 front to 1 back). */
export function blade(k, rows, n, paint) {
  const at = ([L, T, q], u, s) => [0, 1, 2].map((c) => L[c] + (T[c] - L[c]) * u + n[c] * q * s), side = [[0, 0], [0.28, 1], [0.66, 0.7], [1, 0], [0.66, -0.7], [0.28, -1]];
  k.skin(rows.map((r) => side.map(([u, s]) => at(r, u, s))), typeof paint !== 'function' ? () => paint : (i, j) => paint(i / (rows.length - 1), j < 4, side[j][0]));
}
/** A fin on the back: swept, with a hollow back edge. */
export const dorsal = (k, y, z, h, l, c, lean = 0.7, thick = 0.07) => blade(k, [0, 0.3, 0.6, 0.85, 1].map((t) => { const back = lean * l * t ** 1.4, w = l * (1 - t) ** 0.8 + l * 0.07, Y = y - h * 0.08 + h * t; return [[0, Y, z + l / 2 - back - (l - w) * 0.25], [0, Y, z + l / 2 - back - (l - w) * 0.25 - w], thick * l * (1.05 - t)]; }), [1, 0, 0], c);
/** The two halves of a whale's tail, lying flat. */
export const flukes = (k, z, w, c, y = 0) => { for (const e of [-1, 1]) blade(k, [[0, 0.30, -0.16], [0.35, 0.20, -0.22], [0.7, -0.08, -0.36], [1, -0.44, -0.50]].map(([s, a, b], i) => [[e * w * s, y + s * s * w * 0.06, z + a * w], [e * w * s, y + s * s * w * 0.06, z + b * w], w * 0.055 * (1 - s * 0.85)]), [0, 1, 0], c); };
/** Side fins, at x, y, z, reaching out l and back and down. */
export const flippers = (k, x, y, z, l, c, { chord = 0.42, back = 0.55, drop = 0.4 } = {}) => { for (const e of [-1, 1]) blade(k, [[0, 1], [0.4, 0.95], [0.75, 0.62], [1, 0.16]].map(([s, q]) => { const X = e * (x + s * l), Y = y - s * s * l * drop, Z = z - s * s * l * back; return [[X, Y, Z + chord * l * 0.5 * q], [X, Y, Z - chord * l * 0.5 * q], l * 0.06 * (1.1 - s)]; }), [0, 1, 0], c); };
const eyes = (k, x, y, z, q, c = '#0d0d0f') => { for (const e of [-1, 1]) ball(k, e * x, y, z, q, q, q, c, 5, 4); };

// ----- in the water

export function porpoise(k) {
  const D = '#465059';
  hull(k, [[1.62, 0, 0.05, 0.06, 0.05], [1.42, 0.03, 0.24, 0.25, 0.2], [1, 0.02, 0.4, 0.42, 0.36], [0.35, 0, 0.47, 0.46, 0.42], [-0.45, 0, 0.36, 0.38, 0.32], [-1.1, 0.02, 0.13, 0.2, 0.17], [-1.55, 0.02, 0.04, 0.09, 0.08]], (t, u) => (u > 0.35 ? D : u > -0.25 ? blend('#aeb4b3', D, (u + 0.25) / 0.6) : '#dcdcd4'));
  flukes(k, -1.55, 0.5, D); flippers(k, 0.34, -0.2, 0.75, 0.5, '#3a434b'); dorsal(k, 0.42, -0.25, 0.36, 0.62, '#3d464e', 0.35); eyes(k, 0.27, 0.08, 1.3, 0.035);
}
export function dolphin(k) { // the sand and grey hourglass of the common dolphin
  const D = '#34414f', S = '#e2bd68', G = '#aeb9bf', W = '#f1eee2';
  hull(k, [[1.98, -0.03, 0.03, 0.03, 0.03], [1.76, -0.02, 0.09, 0.07, 0.07], [1.52, 0.02, 0.15, 0.16, 0.12], [1.3, 0.05, 0.3, 0.29, 0.26], [0.85, 0.03, 0.42, 0.42, 0.38], [0.2, 0.02, 0.47, 0.47, 0.43], [-0.5, 0.02, 0.38, 0.41, 0.34], [-1.15, 0.02, 0.17, 0.25, 0.2], [-1.65, 0.02, 0.06, 0.11, 0.09], [-1.85, 0.02, 0.03, 0.05, 0.05]],
    (t, u) => { const cross = Math.abs(t - 0.55), cape = 0.52 - Math.max(0, 1 - cross * 5) * 0.62; return u > cape ? D : u < -0.52 ? (t > 0.72 ? G : W) : t < 0.10 ? D : t < 0.55 ? blend(S, '#efd9a0', -u) : G; }, { rings: 20, seg: 14 });
  flukes(k, -1.82, 0.62, D); flippers(k, 0.36, -0.2, 0.85, 0.62, D); dorsal(k, 0.44, -0.05, 0.56, 0.7, D, 0.75); eyes(k, 0.29, 0.06, 1.25, 0.04);
}
export function orca(k) {
  const D = '#1d2229', W = '#f6f4ec';
  hull(k, [[3.02, -0.02, 0.1, 0.1, 0.1], [2.75, 0, 0.42, 0.36, 0.34], [2.2, 0, 0.68, 0.62, 0.58], [1.2, 0, 0.84, 0.82, 0.76], [0.1, 0, 0.83, 0.86, 0.78], [-1, 0, 0.62, 0.7, 0.56], [-1.95, 0, 0.3, 0.42, 0.33], [-2.65, 0, 0.12, 0.2, 0.18], [-3, 0, 0.06, 0.09, 0.09]],
    (t, u) => (u < -0.5 || (t < 0.2 && u < -0.12) || (t > 0.55 && t < 0.72 && u < -0.05 && u > -0.8) ? W : t > 0.42 && t < 0.54 && u > 0.55 && u < 0.98 ? '#8f989e' : D), { rings: 22, seg: 16 });
  for (const e of [-1, 1]) k.skin([-1, -0.5, 0, 0.5, 1].map((s) => Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU, q = Math.sqrt(1.02 - s * s); return [e * (0.55 + Math.cos(a) * 0.1 * q - s * 0.09), 0.36 + Math.sin(a) * 0.12 * q - s * 0.05, 2.02 + s * 0.36]; })), () => W);
  flukes(k, -2.95, 1.2, (s, up) => (up ? D : '#dfe0da')); flippers(k, 0.62, -0.32, 1.45, 1.05, D, { chord: 0.62, back: 0.35 }); dorsal(k, 0.8, 0, 1.75, 1.15, D, 0.45); eyes(k, 0.55, 0.12, 2.45, 0.05, '#050607');
}
/** The basking shark, mouth open like a church door. */
export function shark(k) {
  const D = '#6b665a', L = '#8d8676', M = '#575348', spots = (t, u) => blend(D, L, 0.5 + 0.5 * Math.sin(t * 41 + u * 5) * Math.sin(t * 23 - u * 9));
  hull(k, [[5.05, 0.02, 0.72, 0.66, 0.66], [4.5, 0, 0.92, 0.86, 0.86], [3.2, 0, 1.03, 1.02, 0.98], [1.4, 0, 1.06, 1.06, 1], [-0.8, 0, 0.85, 0.92, 0.8], [-2.8, 0.03, 0.46, 0.55, 0.46], [-4.2, 0.05, 0.2, 0.28, 0.24], [-5.1, 0.12, 0.08, 0.16, 0.12]], (t, u) => (u < -0.35 ? blend('#b5ae9c', D, (u + 0.85) * 1.2) : t > 0.14 && t < 0.29 && Math.sin(t * 210) > 0.35 && u < 0.75 ? M : spots(t, u)), { rings: 34, seg: 16 });
  hull(k, [[5.12, 0, 0.6, 0.55, 0.55], [4.4, 0, 0.5, 0.46, 0.46], [3.6, 0, 0.2, 0.2, 0.2]], (t) => blend('#efe3cf', '#5d3d36', t * 1.6), { rings: 4 }); k.skin([[0.74, 5.06], [0.82, 5.2], [0.7, 5.26]].map(([q, z]) => Array.from({ length: 14 }, (_, j) => { const a = j / 14 * TAU; return [Math.cos(a) * q, 0.02 + Math.sin(a) * q * 0.92, z]; })), () => '#e9e0cc', { caps: false });
  hull(k, [[6, 0.75, 0.05, 0.05, 0.05], [5.75, 0.72, 0.26, 0.2, 0.14], [5.2, 0.66, 0.46, 0.26, 0.2], [4.5, 0.58, 0.6, 0.3, 0.3]], spots, { rings: 6 }); eyes(k, 0.42, 0.72, 5.3, 0.06);
  flippers(k, 0.85, -0.35, 2.4, 1.9, M, { chord: 0.5, back: 0.6, drop: 0.28 }); dorsal(k, 0.98, 0.1, 1.6, 1.9, M, 0.5, 0.05); dorsal(k, 0.44, -3.1, 0.42, 0.6, M, 0.5); flippers(k, 0.3, -0.3, -2.1, 0.6, M);
  blade(k, [0, 0.35, 0.7, 1].map((t) => [[0, 0.1 + t * 1.95, -4.75 - t * 1.75], [0, 0.0 + t * 2, -5.65 - t * 1.0 + t * t * 0.1], 0.07 * (1.1 - t)]), [1, 0, 0], M); blade(k, [0, 0.5, 1].map((t) => [[0, 0.1 - t * 1.05, -4.85 - t * 1.05], [0, 0.05 - t, -5.6 - t * 0.5], 0.06 * (1.1 - t)]), [1, 0, 0], M);
}
/** A finner: slate back, pale and pleated throat, and the white armband of the minke. */
export function whale(k) {
  const D = '#4d5b66', W = '#dfe2dc';
  hull(k, [[6.75, -0.1, 0.12, 0.08, 0.12], [6.2, -0.1, 0.62, 0.36, 0.5], [5, -0.08, 1.22, 0.86, 1.1], [3, 0, 1.72, 1.45, 1.6], [0.6, 0, 1.78, 1.62, 1.6], [-1.8, 0.05, 1.28, 1.35, 1.15], [-4, 0.1, 0.62, 0.85, 0.68], [-5.6, 0.1, 0.26, 0.42, 0.36], [-6.7, 0.1, 0.12, 0.18, 0.18]],
    (t, u) => { if (t < 0.5 && u < -0.15) return Math.sin(u * 34) > 0.2 ? W : '#a3adb0'; return u < -0.35 ? blend(W, D, (u + 0.9) * 1.4) : t < 0.3 && u > 0.15 && u < 0.3 ? '#8d999f' : blend(D, '#66757f', 0.5 + 0.5 * Math.sin(t * 17 + u * 6) * Math.sin(t * 9 - u * 11)); }, { rings: 26, seg: 24 });
  hull(k, [[6.4, 0.24, 0.05, 0.05, 0.02], [4.4, 0.72, 0.1, 0.16, 0.1], [3.4, 1.2, 0.34, 0.3, 0.2], [2.7, 1.36, 0.1, 0.05, 0.1]], '#5b6a75', { rings: 8, seg: 8 }); // the ridge to the blowhole
  flukes(k, -7.1, 2.25, (s, up) => (up ? '#43505a' : '#b9c0c0'), 0.1); flippers(k, 1.4, -0.7, 3, 2.3, (s) => (s > 0.3 && s < 0.9 ? '#f2f3ee' : '#46535d'), { chord: 0.34, back: 0.7, drop: 0.35 }); dorsal(k, 1.12, -2.9, 0.85, 1.4, '#43505a', 0.8); eyes(k, 1.28, -0.12, 4.6, 0.09);
}
export function manatee(k) {
  const C = '#9a958a', D = '#77736a';
  hull(k, [[2.62, -0.05, 0.2, 0.16, 0.2], [2.45, -0.04, 0.36, 0.28, 0.32], [2.1, 0.02, 0.46, 0.4, 0.4], [1.6, 0.02, 0.6, 0.54, 0.54], [0.7, 0, 0.96, 0.8, 0.82], [-0.4, 0, 1.02, 0.84, 0.82], [-1.5, 0, 0.72, 0.58, 0.54], [-2.3, 0, 0.42, 0.26, 0.24], [-2.8, 0, 0.62, 0.12, 0.12], [-3.35, 0, 0.6, 0.07, 0.07], [-3.7, 0, 0.12, 0.03, 0.03]], (t, u) => blend(D, u > 0.6 ? '#93a07c' : C, 0.6 + 0.3 * Math.sin(t * 33) + u * 0.3), { rings: 24 });
  flippers(k, 0.72, -0.42, 1.05, 0.78, D, { chord: 0.6, back: 0.3, drop: 0.8 }); eyes(k, 0.36, 0.14, 2.2, 0.045); for (const e of [-1, 1]) ball(k, e * 0.1, 0.06, 2.62, 0.05, 0.05, 0.04, '#3a3733', 5, 4);
}
/** A seal lying on rock, or upright in the water when tall is set. */
export function seal(k, c, d, belly) {
  hull(k, [[1.2, 0.56, 0.06, 0.05, 0.05], [1.1, 0.58, 0.17, 0.13, 0.12], [0.9, 0.64, 0.27, 0.25, 0.22], [0.62, 0.6, 0.31, 0.29, 0.32], [0.28, 0.42, 0.42, 0.4, 0.4], [-0.25, 0.32, 0.56, 0.46, 0.34], [-0.85, 0.24, 0.46, 0.34, 0.24], [-1.35, 0.16, 0.2, 0.17, 0.14], [-1.62, 0.13, 0.1, 0.08, 0.08]], (t, u) => (u < -0.3 ? belly : blend(c, d, 0.5 + 0.5 * Math.sin(t * 29 + u * 7) * Math.sin(t * 17 - u * 5))), { rings: 18 });
  for (const e of [-1, 1]) { blade(k, [[0, 0], [0.5, 0.12], [1, 0.3]].map(([s, x]) => [[e * (0.06 + x), 0.13, -1.5 - s * 0.55], [e * (0.02 + x * 0.35), 0.13, -1.5 - s * 0.6], 0.05]), [0, 1, 0], d); ball(k, e * 0.17, 0.72, 1.03, 0.06, 0.065, 0.05, '#0e0c0b', 6, 4); }
  flippers(k, 0.38, 0.22, 0.4, 0.46, d, { chord: 0.55, back: 0.6, drop: 0.35 }); ball(k, 0, 0.6, 1.2, 0.07, 0.05, 0.05, '#1a1614', 6, 4);
}
export function monkhead(k) { // seen from the front, for once: the whole round face of it
  const D = '#5a4d45', P = '#dccfb8';
  hull(k, [[1.02, 0.12, 0.1, 0.08, 0.08], [0.88, 0.14, 0.3, 0.2, 0.22], [0.6, 0.24, 0.48, 0.42, 0.38], [0.2, 0.28, 0.58, 0.56, 0.5], [-0.2, 0.2, 0.6, 0.56, 0.7], [-0.6, -0.1, 0.72, 0.6, 1], [-1.1, -0.6, 0.6, 0.5, 0.8], [-1.5, -1.1, 0.2, 0.2, 0.3]], (t, u, p) => (t < 0.32 && u < 0.1 ? '#7d6e62' : u < -0.45 && t > 0.3 ? P : blend(D, '#6d5e54', 0.5 + 0.5 * Math.sin(t * 23 + u * 9))), { rings: 18, seg: 16 });
  for (const e of [-1, 1]) { ball(k, e * 0.27, 0.46, 0.68, 0.11, 0.12, 0.08, '#120d0b', 8, 6); ball(k, e * 0.25, 0.51, 0.76, 0.03, 0.03, 0.02, '#fffdf4', 5, 4); for (let i = 0; i < 4; i++) limb(k, [[e * 0.16, 0.08 + i * 0.05, 0.96, 0.012], [e * 0.45, 0.06 + i * 0.09, 1.02, 0.008], [e * 0.72, -0.04 + i * 0.12, 0.94, 0.004]], '#efe6d2', { seg: 3, rings: 3 }); }
  ball(k, 0, 0.2, 1.02, 0.09, 0.06, 0.05, '#16110f', 8, 5);
}
export function turtle(k) { // shell of plates, each with its own light middle
  const N = 18, R = 9, rows = Array.from({ length: R + 1 }, (_, i) => { const t = i / R; return Array.from({ length: N }, (_, j) => { const a = j / N * TAU, q = Math.max(0.01, Math.sin(t * Math.PI)), taper = 1 - 0.22 * Math.max(0, -Math.sin(a)) * 1.2; return [Math.cos(a) * q * 1.02 * taper, 0.22 + (t < 0.5 ? Math.cos(t * Math.PI) * 0.56 : Math.cos(t * Math.PI) * 0.2), Math.sin(a) * q * 1.34 - 0.05]; }); });
  k.skin(rows, (i, j, p) => (p[1] < 0.2 ? '#e2c886' : i === 4 ? '#a98a58' : (i % 2 ? j % 3 === 0 : j % 3 === 1) ? '#4a3524' : i < 2 ? '#6d5236' : blend('#7a5c3a', '#a08250', (j % 4) / 4)), { caps: false });
  hull(k, [[2.06, 0.2, 0.04, 0.05, 0.08], [1.92, 0.26, 0.17, 0.15, 0.13], [1.68, 0.3, 0.27, 0.24, 0.2], [1.4, 0.28, 0.24, 0.2, 0.18], [1.05, 0.22, 0.26, 0.18, 0.16]], (t, u) => (u > 0.2 ? (Math.sin(t * 40) * Math.cos(u * 8) > 0 ? '#6f5236' : '#a5854f') : '#e6d6a8'), { rings: 10 }); eyes(k, 0.22, 0.36, 1.76, 0.05);
  for (const e of [-1, 1]) blade(k, [[0, 0.24], [0.5, 0.2], [1, 0.05]].map(([s, q]) => [[e * (0.6 + s * 0.42), 0.12, -1.05 - s * 0.42 + q], [e * (0.6 + s * 0.42), 0.12, -1.05 - s * 0.42 - q], 0.05]), [0, 1, 0], '#8c6d45');
}
/** One long front flipper, for the side e, hinged at its root. */
export const paddle = (k, e) => blade(k, [[0, 0.28, 0], [0.45, 0.30, -0.02], [0.95, 0.24, -0.22], [1.45, 0.15, -0.55], [1.8, 0.04, -0.85]].map(([s, q, z]) => [[e * s, -s * s * 0.03, z + q], [e * s, -s * s * 0.03, z - q], 0.065 * (1.15 - s / 1.8)]), [0, 1, 0], (s, up, c) => (up ? (c < 0.4 ? '#6b4f35' : s > 0.5 && c > 0.9 ? '#e3d3a0' : '#957548') : '#ead7a6'));

// ----- in the air and on the water

/** One wing for the side e, w deep and l long. tip: paler or darker hand; fingers: spread flight feathers, as an eagle has. */
export function wing(k, e, w, l, { back, belly, tip = back, flash = null, fingers = 0, edge = null }) {
  const R = fingers ? [[0, 0.46, -0.5, 0], [0.3, 0.58, -0.6, 0.05], [0.6, 0.56, -0.58, 0.07], [0.84, 0.4, -0.46, 0.05]] : [[0, 0.46, -0.52, 0], [0.24, 0.6, -0.6, 0.05], [0.46, 0.62, -0.52, 0.07], [0.72, 0.26, -0.5, 0.04], [0.9, -0.16, -0.52, 0.01], [1, -0.5, -0.6, -0.01]];
  const last = R[R.length - 1][0]; blade(k, R.map(([s, a, b, y]) => [[e * s * l, y * l, a * w], [e * s * l, y * l, b * w], 0.05 * w * (1.15 - s)]), [0, 1, 0], (q, up, c) => { const s = q * last; if (flash && s > 0.6 && s < 0.85 && c > 0.3) return flash; if (!up) return s > 0.8 ? tip : belly; return s > 0.82 ? tip : edge && c > 0.6 ? edge : back; });
  for (let i = 0; i < fingers; i++) { const z = 0.34 - i * 0.78 / (fingers - 1), f = 0.2 - Math.abs(i - fingers * 0.35) * 0.02; blade(k, [[0, 1], [0.6, 0.9], [1, 0.2]].map(([s, q]) => [[e * l * (0.8 + s * f), l * (0.05 + s * 0.04), w * (z + (z - 0.1) * s * 0.35 + 0.075 * q)], [e * l * (0.8 + s * f), l * (0.05 + s * 0.04), w * (z + (z - 0.1) * s * 0.35 - 0.075 * q)], 0.015 * w]), [0, 1, 0], tip); }
}
const bill = (k, y, z, w, h, l, paint, hook = 0) => hull(k, [[z + l, y - hook, 0.008, 0.008, 0.008 + hook * 0.4], [z + l * 0.7, y, w * 0.5, h * 0.55, h * 0.5], [z, y, w, h, h * 0.8]], paint, { seg: 6, rings: 4 });

/** Flying bodies, about one long. wing: how the wings are painted, for wing(). */
export const FLYING = {
  puffin(k) { hull(k, [[0.62, 0.02, 0.1, 0.12, 0.1], [0.45, 0.03, 0.14, 0.15, 0.13], [0.15, 0, 0.19, 0.17, 0.17], [-0.2, 0, 0.15, 0.13, 0.13], [-0.5, 0.02, 0.09, 0.03, 0.03]], (t, u) => (t < 0.22 ? (u > 0.65 ? '#23222a' : '#f4f0e6') : t < 0.36 ? '#23222a' : u < -0.05 ? '#f4f0e6' : '#23222a')); bill(k, 0.01, 0.6, 0.045, 0.11, 0.22, (t) => (t < 0.55 ? '#e8662a' : t < 0.8 ? '#f0c34a' : '#51606e')); eyes(k, 0.115, 0.06, 0.55, 0.025); for (const e of [-1, 1]) blade(k, [[[e * 0.05, -0.09, -0.4], [e * 0.05, -0.09, -0.5], 0.02], [[e * 0.12, -0.1, -0.58], [e * 0.02, -0.1, -0.64], 0.015]], [0, 1, 0], '#ea6a2c'); },
  gull(k) { hull(k, [[0.62, 0.02, 0.05, 0.06, 0.05], [0.5, 0.03, 0.1, 0.1, 0.09], [0.32, 0.01, 0.11, 0.1, 0.11], [0.05, 0, 0.16, 0.13, 0.15], [-0.25, 0, 0.12, 0.09, 0.1], [-0.55, 0.01, 0.1, 0.025, 0.025], [-0.68, 0.01, 0.13, 0.012, 0.012]], (t, u) => (t > 0.38 && t < 0.72 && u > 0.35 ? '#b8c3cb' : '#fbf8f0')); bill(k, 0.01, 0.6, 0.03, 0.035, 0.17, (t) => (t < 0.35 ? '#e8a11e' : '#f0c23c')); eyes(k, 0.08, 0.06, 0.55, 0.018); },
  shearwater(k) { hull(k, [[0.64, 0, 0.05, 0.05, 0.05], [0.5, 0.01, 0.09, 0.09, 0.08], [0.1, 0, 0.14, 0.11, 0.12], [-0.3, 0, 0.1, 0.07, 0.08], [-0.62, 0.01, 0.07, 0.015, 0.015]], (t, u) => (u > -0.1 ? '#37312f' : '#f0ece2')); bill(k, -0.005, 0.62, 0.022, 0.03, 0.18, '#22201f', 0.02); },
  bonxie(k) { const S = (t, u) => (Math.sin(t * 60) * Math.sin(u * 13 + t * 20) > 0.6 ? '#8a6e4c' : u > 0.1 ? '#5f4a35' : '#7a6046'); hull(k, [[0.62, 0.01, 0.06, 0.07, 0.06], [0.48, 0.03, 0.12, 0.12, 0.11], [0.1, 0, 0.2, 0.16, 0.18], [-0.3, 0, 0.14, 0.1, 0.12], [-0.62, 0.01, 0.13, 0.02, 0.02]], S, { rings: 18 }); bill(k, 0, 0.6, 0.04, 0.05, 0.18, '#2a2624', 0.04); eyes(k, 0.095, 0.06, 0.55, 0.02); },
  seaeagle(k) { hull(k, [[0.68, 0.01, 0.07, 0.07, 0.06], [0.52, 0.03, 0.12, 0.11, 0.11], [0.3, 0.01, 0.14, 0.12, 0.13], [0, 0, 0.2, 0.15, 0.17], [-0.32, 0, 0.14, 0.09, 0.1], [-0.5, 0.01, 0.1, 0.04, 0.04]], (t, u) => (t < 0.34 ? blend('#e2cfa4', '#c4a878', t * 3) : Math.sin(t * 52 + u * 7) > 0.4 ? '#8d6f4c' : '#6a5038'), { rings: 18 }); for (let i = -2; i <= 2; i++) blade(k, [[[i * 0.035, 0.01, -0.4], [i * 0.05, 0.01, -0.46], 0.02], [[i * 0.12 + 0.05, 0.01, -0.82 + Math.abs(i) * 0.05], [i * 0.12 - 0.05, 0.01, -0.82 + Math.abs(i) * 0.05], 0.012]], [0, 1, 0], '#f7f4ea'); bill(k, 0, 0.66, 0.05, 0.075, 0.19, '#f2bd38', 0.07); eyes(k, 0.095, 0.06, 0.6, 0.02, '#c08a1e'); for (const e of [-1, 1]) ball(k, e * 0.07, -0.13, -0.3, 0.035, 0.035, 0.12, '#efb93a', 5, 4); },
  brent(k) { hull(k, [[1.08, 0, 0.05, 0.05, 0.05], [0.98, 0.01, 0.075, 0.075, 0.07], [0.84, 0, 0.05, 0.05, 0.05], [0.45, 0, 0.07, 0.07, 0.07], [0.15, 0, 0.19, 0.16, 0.18], [-0.2, 0, 0.17, 0.13, 0.14], [-0.5, 0, 0.08, 0.04, 0.05], [-0.62, 0.01, 0.1, 0.012, 0.012]], (t, u) => (t < 0.46 ? (t > 0.24 && t < 0.32 ? '#f1ede2' : '#1f1e20') : t > 0.74 ? (t > 0.94 ? '#1f1e20' : '#f4f1e8') : u > 0 ? '#4c4744' : '#8b8278'), { rings: 22 }); bill(k, 0, 1.06, 0.03, 0.035, 0.12, '#17171a'); },
  stork(k) { hull(k, [[1.14, -0.05, 0.03, 0.03, 0.03], [1.06, -0.05, 0.1, 0.1, 0.09], [0.9, -0.05, 0.07, 0.07, 0.07], [0.5, -0.03, 0.08, 0.09, 0.08], [0.22, 0, 0.25, 0.2, 0.22], [-0.15, 0, 0.27, 0.2, 0.22], [-0.45, 0.02, 0.14, 0.09, 0.1], [-0.72, 0.03, 0.12, 0.02, 0.02]], '#f8f5ec', { seg: 9, rings: 10 }); bill(k, -0.05, 1.12, 0.035, 0.045, 0.72, '#e0452e'); for (const e of [-1, 1]) limb(k, [[e * 0.07, -0.08, -0.35, 0.03], [e * 0.06, -0.08, -1, 0.022], [e * 0.05, -0.08, -1.5, 0.03]], '#dd4a34', { seg: 4, rings: 2 }); },
};
/** Birds sitting on the water or on a rock, waterline at y = 0. */
const sitter = (k, o) => { // body [length, width, height], neck height, colours
  const [L, w, h] = o.body; hull(k, [[L * 0.52, h * 0.5, w * 0.35, h * 0.35, h * 0.35], [L * 0.36, h * 0.42, w * 0.8, h * 0.5, h * 0.55], [0, h * 0.36, w, h * 0.55, h * 0.55], [-L * 0.32, h * 0.42, w * 0.7, h * 0.4, h * 0.42], [-L * 0.62, h * 0.62, w * 0.26, h * 0.12, h * 0.12], [-L * 0.8, h * 0.72, w * 0.14, h * 0.04, h * 0.04]], o.paint, { rings: 14, seg: 12 });
  const [ny, nz, nr] = o.neck, [q, c] = o.head; limb(k, [[0, h * 0.6, L * 0.3, nr * 1.7], [0, (h * 0.7 + ny) / 2, L * 0.4, nr], [0, ny, nz, nr]], o.throat, { seg: 7, rings: 4 }); ball(k, 0, ny + q * 0.35, nz + q * 0.25, q * 0.88, q, q * 1.12, c, 8, 7); const [bc, bw, bh, bl, hook = 0] = o.bill; bill(k, ny + q * 0.22, nz + q * 1.2, bw, bh, bl, bc, hook); eyes(k, q * 0.74, ny + q * 0.55, nz + q * 0.7, q * 0.15);
};
export const SITTING = {
  puffin: (k) => { sitter(k, { body: [0.82, 0.24, 0.44], neck: [0.56, 0.24, 0.13], head: [0.18, (p, u) => (u > 0.5 || p[2] < 0.2 ? '#23222a' : '#f6f2e8')], throat: '#23222a', bill: [(t) => (t < 0.5 ? '#ec6a2a' : t < 0.8 ? '#f0c34a' : '#566574'), 0.05, 0.13, 0.22], paint: (t, u) => (u > 0.05 ? '#26242b' : '#f4f0e6') }); },
  gull: (k) => { sitter(k, { body: [1, 0.26, 0.4], neck: [0.56, 0.3, 0.1], head: [0.15, '#fdfbf4'], throat: '#fdfbf4', bill: [(t) => (t < 0.35 ? '#e79a1c' : '#f2c740'), 0.032, 0.04, 0.17], paint: (t, u) => (t > 0.82 ? (t > 0.9 ? '#24272c' : '#e9e7df') : t > 0.24 && u > 0.12 ? '#b4c0c8' : '#fbf8f0') }); },
  bonxie: (k) => { sitter(k, { body: [1.08, 0.31, 0.46], neck: [0.6, 0.3, 0.13], head: [0.17, (p, u) => (u > 0.4 ? '#4c3a2b' : '#7b6148')], throat: (t) => (t < 0.5 ? '#6b533c' : '#8c6f4e'), bill: ['#2a2624', 0.04, 0.055, 0.17, 0.03], paint: (t, u) => (Math.sin(t * 44) * Math.sin(u * 11 + t * 17) > 0.5 ? '#8a6e4c' : u > 0.1 ? '#5b4632' : '#7a6046') }); },
  brent: (k) => { sitter(k, { body: [1.12, 0.29, 0.44], neck: [0.82, 0.36, 0.075], head: [0.125, '#1f1e20'], throat: (t) => (t > 0.5 && t < 0.78 ? '#f1ede2' : '#1f1e20'), bill: ['#17171a', 0.035, 0.04, 0.12], paint: (t, u) => (t > 0.76 ? (t > 0.9 ? '#1f1e20' : '#f4f1e8') : t < 0.2 ? '#262427' : u > 0.1 ? '#524c48' : Math.sin(t * 60) > 0.2 ? '#a59b8f' : '#7a7168') }); },
  longtail: (k) => { sitter(k, { body: [1.0, 0.31, 0.44], neck: [0.6, 0.34, 0.1], head: [0.16, (p, u) => (u < 0.15 && p[2] < 0.42 ? '#5a4644' : '#fbf8f0')], throat: '#fbf8f0', bill: [(t) => (t > 0.35 && t < 0.8 ? '#ef9aa4' : '#33292a'), 0.045, 0.05, 0.14], paint: (t, u) => (t < 0.34 ? '#3a2e2e' : u > 0.55 ? '#3a2e2e' : t > 0.4 && u > 0.05 ? '#d9d4c8' : '#fbf8f0') }); limb(k, [[0, 0.3, -0.55, 0.05], [0, 0.42, -0.95, 0.03], [0, 0.78, -1.5, 0.008]], '#33292a', { seg: 4, rings: 4 }); },
};
/** A puffin on its feet, 0.95 high: upright, white-faced, with the striped bill and the orange feet that tell it from far off. */
export function puffinStanding(k) {
  const D = '#23222a', W = '#f8f5ec', ring = (y, z, rx, front, back) => Array.from({ length: 14 }, (_, j) => { const a = j / 14 * TAU, s = Math.sin(a); return [Math.cos(a) * rx, y, z + s * (s > 0 ? front : back)]; });
  k.skin([ring(0.12, -0.02, 0.1, 0.1, 0.12), ring(0.18, 0, 0.19, 0.19, 0.19), ring(0.32, 0.01, 0.235, 0.24, 0.22), ring(0.46, 0, 0.215, 0.22, 0.2), ring(0.58, -0.01, 0.16, 0.155, 0.15), ring(0.65, 0, 0.135, 0.13, 0.13), ring(0.73, 0.03, 0.165, 0.16, 0.16), ring(0.81, 0.035, 0.155, 0.15, 0.155), ring(0.88, 0.03, 0.1, 0.1, 0.11), ring(0.91, 0.02, 0.03, 0.03, 0.03)],
    (i, j, p) => { const front = p[2] > -0.02; return i < 5 ? (front && Math.abs(p[0]) < 0.19 ? W : D) : i < 6 ? D : i < 8 ? (p[2] > -0.045 && Math.abs(p[0]) > 0.03 ? W : D) : D; });
  hull(k, [[0.44, 0.7, 0.008, 0.03, 0.02], [0.36, 0.745, 0.028, 0.075, 0.07], [0.27, 0.76, 0.045, 0.1, 0.085], [0.17, 0.76, 0.055, 0.1, 0.08]], (t) => (t < 0.52 ? '#e8602a' : t < 0.68 ? '#f3c84e' : '#586878'), { seg: 8, rings: 8 });
  for (const e of [-1, 1]) {
    ball(k, e * 0.128, 0.79, 0.125, 0.022, 0.022, 0.022, '#141216', 6, 4); ball(k, e * 0.075, 0.72, 0.185, 0.022, 0.022, 0.014, '#f0a13a', 5, 4);
    blade(k, [[0.56, 0.05, -0.1], [0.4, 0.1, -0.16], [0.24, 0.03, -0.24], [0.13, -0.14, -0.3]].map(([y, f, b]) => [[e * (0.2 + (0.56 - y) * 0.09), y, f], [e * (0.17 + (0.56 - y) * 0.02), y - 0.03, b], 0.02]), [e, 0, 0], '#2b2a33');
    limb(k, [[e * 0.085, 0.17, 0, 0.032], [e * 0.09, 0.03, 0.02, 0.024]], '#ee6b27', { seg: 5, rings: 2 }); blade(k, [[[e * 0.06, 0.02, 0.17], [e * 0.06, 0.02, -0.02], 0.014], [[e * 0.17, 0.02, 0.15], [e * 0.11, 0.02, -0.02], 0.014]], [0, 1, 0], '#ee6b27');
  }
  blade(k, [[[0, 0.2, -0.14], [0, 0.13, -0.14], 0.09], [[0, 0.13, -0.33], [0, 0.1, -0.33], 0.06]], [1, 0, 0], D);
}
/** Body and legs of a flamingo; the neck is apart, so that it can bend down. */
export function flamingoBody(k) {
  hull(k, [[0.62, 1.86, 0.1, 0.12, 0.1], [0.42, 1.78, 0.28, 0.28, 0.3], [0, 1.68, 0.42, 0.38, 0.4], [-0.45, 1.66, 0.34, 0.28, 0.3], [-0.85, 1.6, 0.16, 0.12, 0.12], [-1.12, 1.52, 0.05, 0.04, 0.04]], (t, u) => (t > 0.86 ? '#2b2024' : t > 0.42 && u > -0.1 && u < 0.6 ? '#e8716a' : blend('#f0a19a', '#fbd3cb', u * 0.5 + 0.4)), { rings: 12 });
  for (const e of [-1, 1]) { limb(k, [[e * 0.13, 1.4, 0, 0.09], [e * 0.13, 0.72, -0.06, 0.04], [e * 0.13, 0.62, -0.06, 0.055], [e * 0.13, 0.5, -0.05, 0.035], [e * 0.13, -1.4, 0.05, 0.035]], '#e27a72', { seg: 5, rings: 7 }); }
}
export function flamingoNeck(k) {
  limb(k, [[0, 1.78, 0.4, 0.17], [0, 2.02, 0.72, 0.105], [0, 2.42, 0.78, 0.085], [0, 2.85, 0.58, 0.08], [0, 3.22, 0.62, 0.08], [0, 3.4, 0.86, 0.09]], (t) => blend('#f3aca5', '#fbcfc8', t), { seg: 7, rings: 13 }); ball(k, 0, 3.4, 0.98, 0.13, 0.14, 0.18, '#f8c4bc', 8, 6);
  limb(k, [[0, 3.38, 1.1, 0.1], [0, 3.32, 1.26, 0.085], [0, 3.16, 1.36, 0.075], [0, 2.98, 1.34, 0.03]], (t) => (t > 0.62 ? '#1f1a1c' : '#f6e0d0'), { seg: 6, rings: 6 }); eyes(k, 0.115, 3.45, 1.02, 0.028, '#e9c53a');
}
/** A swimming elk, water at y = 0. Rack: two open hands with fingers. */
export function elkBody(k, horns) {
  const C = '#6a5240', D = '#4d3a2d', P = '#dcc79a';
  hull(k, [[0.75, 0.2, 0.3, 0.4, 0.5], [0.2, 0.22, 0.52, 0.55, 0.6], [-0.4, 0.12, 0.72, 0.62, 0.7], [-1.4, -0.1, 0.75, 0.48, 0.7], [-2.5, -0.35, 0.5, 0.35, 0.5], [-3, -0.5, 0.12, 0.1, 0.1]], (t, u) => blend(D, C, 0.5 + u * 0.5), { rings: 12 });
  limb(k, [[0, 0.1, 0.2, 0.5], [0, 0.6, 0.62, 0.38], [0, 1.1, 0.88, 0.27]], (t) => blend(D, C, t), { seg: 9, rings: 5 });
  hull(k, [[2.36, 0.98, 0.14, 0.12, 0.16], [2.2, 1.04, 0.24, 0.2, 0.25], [1.85, 1.14, 0.2, 0.19, 0.2], [1.4, 1.24, 0.23, 0.21, 0.23], [1.02, 1.3, 0.29, 0.25, 0.28], [0.72, 1.26, 0.2, 0.2, 0.24]], (t) => blend('#8a715a', C, t * 1.8), { rings: 12 }); limb(k, [[0, 0.95, 1.05, 0.1], [0, 0.6, 1.08, 0.08], [0, 0.3, 1.02, 0.02]], D, { seg: 5, rings: 4 });
  eyes(k, 0.25, 1.38, 1.2, 0.045); for (const e of [-1, 1]) { ball(k, e * 0.13, 1.03, 2.32, 0.05, 0.05, 0.05, '#231a15', 5, 4); blade(k, [[[e * 0.2, 1.45, 0.92], [e * 0.2, 1.36, 0.72], 0.05], [[e * 0.5, 1.66, 0.84], [e * 0.5, 1.5, 0.62], 0.05], [[e * 0.84, 1.8, 0.66], [e * 0.82, 1.76, 0.6], 0.02]], [0, 0.4, 0.9], C);
    if (!horns) continue; limb(k, [[e * 0.16, 1.46, 0.86, 0.085], [e * 0.55, 1.62, 0.82, 0.08], [e * 0.95, 1.72, 0.7, 0.09]], P, { seg: 6, rings: 4 }); blade(k, [[[e * 0.85, 1.72, 0.92], [e * 0.85, 1.72, 0.42], 0.05], [[e * 1.3, 1.92, 1.2], [e * 1.3, 1.96, 0], 0.06], [[e * 1.75, 2.24, 1.2], [e * 1.75, 2.32, -0.35], 0.055], [[e * 1.98, 2.5, 1], [e * 1.98, 2.56, -0.4], 0.04]], [0.25 * -e, 1, 0], (s, up) => (up ? '#e7d5ab' : '#b89e70'));
    for (let i = 0; i < 6; i++) { const z = 1.12 - i * 0.31; limb(k, [[e * 1.86, 2.4, z, 0.07], [e * 2.12, 2.64, z + (0.3 - i * 0.12) * 0.3, 0.05], [e * 2.3, 2.98 - Math.abs(i - 2.5) * 0.06, z + (0.3 - i * 0.12) * 0.7, 0.008]], P, { seg: 5, rings: 4 }); } for (const z of [1.15, 1.4]) limb(k, [[e * 0.95, 1.74, z - 0.35, 0.06], [e * 1.1, 1.86, z, 0.045], [e * 1.15, 2.1, z + 0.22, 0.008]], P, { seg: 5, rings: 4 }); }
}

// ----- on four legs, in the towns (drawn into a Batch, js/gfx/batch.js)

const leg = (k, x, z, top, r0, c, foot, back = 0) => { limb(k, [[x, top, z, r0], [x, top * 0.55, z + back, r0 * 0.55], [x, top * 0.45, z + back, r0 * 0.6], [x, top * 0.1, z, r0 * 0.38], [x, 0.03, z + 0.03, r0 * 0.62]], (t) => (t > 0.9 ? foot : c), { seg: 6, rings: 9 }); };
export function camel(k, c = '#c99f68') {
  const D = blend(c, '#5a3c22', 0.45), L = blend(c, '#fff0cf', 0.3); hull(k, [[1.05, 1.62, 0.12, 0.14, 0.18], [0.75, 1.62, 0.36, 0.34, 0.46], [0.2, 1.62, 0.46, 0.5, 0.5], [-0.35, 1.68, 0.44, 0.5, 0.42], [-0.85, 1.6, 0.32, 0.36, 0.32], [-1.1, 1.55, 0.1, 0.12, 0.12]], (t, u) => blend(D, c, u * 0.8 + 0.7), { rings: 12 });
  hull(k, [[0.42, 2.05, 0.08, 0.06, 0.1], [0.2, 2.12, 0.24, 0.3, 0.2], [-0.08, 2.16, 0.27, 0.42, 0.2], [-0.4, 2.1, 0.2, 0.22, 0.2], [-0.6, 2.02, 0.06, 0.05, 0.1]], (t, u) => (u > 0.5 ? D : c), { rings: 8, seg: 9 });
  limb(k, [[0, 1.66, 0.85, 0.27], [0, 1.36, 1.3, 0.19], [0, 1.6, 1.66, 0.15], [0, 2.2, 1.78, 0.12], [0, 2.52, 1.84, 0.13]], (t) => (t > 0.25 && t < 0.5 ? D : c), { seg: 8, rings: 10 }); hull(k, [[2.44, 2.42, 0.07, 0.05, 0.07], [2.34, 2.46, 0.12, 0.08, 0.1], [2.1, 2.55, 0.11, 0.1, 0.1], [1.86, 2.62, 0.14, 0.13, 0.13], [1.7, 2.6, 0.08, 0.08, 0.1]], (t) => (t < 0.18 ? D : L), { rings: 8, seg: 8 }); eyes(k, 0.125, 2.67, 1.98, 0.028);
  for (const e of [-1, 1]) { ball(k, e * 0.13, 2.74, 1.76, 0.03, 0.08, 0.03, D, 5, 4); leg(k, e * 0.24, 0.62, 1.45, 0.16, c, D); leg(k, e * 0.24, -0.72, 1.45, 0.19, c, D, -0.1); } limb(k, [[0, 1.6, -1.05, 0.05], [0, 1.2, -1.2, 0.03], [0, 0.95, -1.18, 0.06]], D, { seg: 4, rings: 4 });
}
export function horse(k, c = '#6d472c') {
  const D = blend(c, '#1f140d', 0.6), L = blend(c, '#e0a870', 0.28); hull(k, [[1.02, 1.3, 0.1, 0.12, 0.14], [0.8, 1.28, 0.28, 0.3, 0.34], [0.4, 1.24, 0.35, 0.36, 0.4], [-0.1, 1.22, 0.36, 0.33, 0.38], [-0.6, 1.28, 0.36, 0.38, 0.4], [-0.95, 1.26, 0.2, 0.24, 0.28], [-1.06, 1.24, 0.06, 0.08, 0.1]], (t, u) => (u > 0.2 ? L : c), { rings: 14, seg: 12 });
  limb(k, [[0, 1.32, 0.72, 0.31], [0, 1.68, 1.02, 0.2], [0, 2.02, 1.22, 0.14]], c, { seg: 9, rings: 6 }); hull(k, [[1.86, 1.68, 0.07, 0.06, 0.07], [1.78, 1.72, 0.1, 0.08, 0.1], [1.55, 1.88, 0.09, 0.1, 0.11], [1.32, 2.04, 0.13, 0.13, 0.17], [1.14, 2.1, 0.1, 0.1, 0.12]], (t) => (t < 0.2 ? D : L), { rings: 9, seg: 9 }); eyes(k, 0.115, 2.08, 1.42, 0.03);
  for (const e of [-1, 1]) { limb(k, [[e * 0.07, 2.16, 1.18, 0.045], [e * 0.09, 2.27, 1.2, 0.035], [e * 0.09, 2.38, 1.21, 0.006]], c, { seg: 4, rings: 3 }); leg(k, e * 0.18, 0.62, 1.12, 0.14, c, '#2a221d', 0.02); leg(k, e * 0.18, -0.68, 1.12, 0.17, c, '#2a221d', -0.09); }
  limb(k, [[0, 1.52, 0.66, 0.05], [0, 1.88, 0.86, 0.09], [0, 2.14, 1.06, 0.08], [0, 2.22, 1.24, 0.03]], D, { seg: 5, rings: 7 }); limb(k, [[0, 1.42, -1, 0.05], [0, 1.2, -1.2, 0.09], [0, 0.72, -1.24, 0.08], [0, 0.45, -1.2, 0.01]], D, { seg: 6, rings: 7 });
}
