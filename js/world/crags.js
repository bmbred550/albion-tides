/**
 * Famous rocks and ruins of the home waters, each with one outline that can be told from far off (Cucu's art pack 3):
 * chalk needles, a door of rock, flat-topped stacks, castles on crags and an abbey against the sky.
 * Drawn into a Kit (kit.js), front = +z = seaward. sights.js puts them on the shore.
 */
import * as THREE from 'three';
import { rng } from './noise.js';
import { skinOf } from '../gfx/skin.js';

const TAU = 6.28318, A = new THREE.Color(), B = new THREE.Color(), mix = (a, b, t) => new THREE.Color(a).lerp(B.set(b), Math.min(1, Math.max(0, t)));
const WEED = '#4d5340', TURF = '#6f8a3a', TURF2 = '#89a04c';

/** A skin cut into facets: half chisel, half weather. paint(p, n, i) colours a facet by its middle and normal; i counts the rings from the foot. */
function chisel(k, rows, seg, paint, R) {
  const { P, N, T } = skinOf(rows, () => '#fff');
  for (const [a, b, c] of T) {
    const p = P[a], q = P[b], r = P[c], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f) || 1, n = f.map((e) => e / l), o = k.n.length;
    k.tri(p, q, r, paint([(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3], n, Math.min(a, b, c) / seg | 0), (R() - 0.5) * 0.09);
    [a, b, c].forEach((e, i) => { const m = [0, 1, 2].map((d) => n[d] * 0.62 + N[e][d] * 0.38), t = Math.hypot(...m) || 1, X = m[0] / t, Z = m[2] / t; k.n[o + i * 3] = (k.cs * X + k.sn * Z) / k.s; k.n[o + i * 3 + 1] = m[1] / t; k.n[o + i * 3 + 2] = (k.cs * Z - k.sn * X) / k.s; });
  }
}
/** Height of the ground at a point of the frame that the place stands in; over water it is the bottom. */
const under = (k, x, z) => (k.ground ? k.ground(x, z) : 0);

/**
 * A mass of rock. w, d: half widths at the foot, h: height above y. shape(t) scales the width from the foot (0) to the top (1).
 * lean: [x, z] drift of the top. c: [light, shade] colours. grass: turf on what lies flat. tilt: how much higher one end of the top is.
 */
export function crag(k, x, y, z, w, d, h, { shape = (t) => 1 - 0.25 * t, lean = [0, 0], c = ['#f3efe2', '#cfc8b4'], grass = false, seed = 1, rib = 0.16, seg = 18, rings = 12, tilt = 0, sink = 3, bands = 3.1 } = {}) {
  const R = rng(seed * 4337 + 11), wet = !k.ground, ribs = Array.from({ length: seg }, (_, j) => (R() - 0.5) * 2 * rib + Math.sin(j / seg * TAU * 3 + seed) * rib * 0.6), rows = [];
  const foot = ribs.map((_, j) => { const a = j / seg * TAU, q = shape(0) * (1 + ribs[j]); return wet ? y - sink : Math.min(y + h * 0.5, under(k, x + Math.cos(a) * w * q, z + Math.sin(a) * d * q)) - 1.5; });
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, f = shape(t), step = 1 + (i % 3 === 1 ? 0.05 : -0.02), row = [];
    for (let j = 0; j < seg; j++) {
      const a = (j + (i % 2) * 0.18) / seg * TAU, q = f * step * (1 + ribs[j] * (0.55 + 0.45 * Math.sin(t * 5 + j * 1.7)) + (R() - 0.5) * 0.12), px = Math.cos(a) * w * q;
      row.push([x + px + lean[0] * t, foot[j] + (y + h - foot[j]) * t + (i && i < rings ? (R() - 0.5) * 0.5 * h / rings : 0) + (t > 0.6 ? (t - 0.6) * 2.5 : 0) * (tilt * px / w + (R() - 0.5) * 0.05 * h), z + Math.sin(a) * d * q + lean[1] * t]);
    }
    rows.push(row);
  }
  chisel(k, rows, seg, (p, n, i) => {
    if (grass && n[1] > (i >= rings - 2 ? 0.5 : 0.8) && (i >= rings - 2 || !wet)) return mix(TURF, TURF2, R());
    const rock = mix(c[0], c[1], 0.3 - n[1] * 0.35 + (Math.sin(p[1] * bands + p[0] * 0.3) > 0.7 ? 0.35 : 0) + R() * 0.3); return wet && p[1] < 1.4 ? mix(WEED, rock, p[1] / 1.4) : rock;
  }, R);
}
const CHALK = ['#f7f3e7', '#c3bda9'], LIME = ['#e2cc9a', '#a88b5c'], BASALT = ['#8d887e', '#5f5b55'], SLATE = ['#a29d8a', '#6f6b5e'];

/** The Needles: a row of blades, each thinner than the last, with one gap where a fourth has fallen. */
export function needles(k) {
  const fin = (sharp) => (t) => (1 - t) ** sharp * 0.96 + 0.045;
  for (const [x, w, d, h, s, l] of [[-10.5, 5.2, 2.7, 13.5, 0.62, 1.6], [-1.2, 4.1, 2.3, 15.5, 0.72, 0.9], [6.8, 3, 1.9, 11, 0.7, 0.5]]) crag(k, x, 0, 0, w, d, h, { shape: fin(s), lean: [l, 0], c: CHALK, seed: x + 30, rib: 0.13, seg: 18, rings: 14 });
  crag(k, 12.3, 0, 0.6, 1.7, 1.3, 2.6, { shape: fin(0.5), c: CHALK, seed: 7 }); for (const [x, z] of [[-5.8, 1.9], [3.1, -1.6], [9.6, 1.8]]) crag(k, x, 0, z, 1.2, 1, 0.9, { shape: fin(0.5), c: CHALK, seed: x + 60, seg: 9, rings: 5 });
}

/** Durdle Door: a ridge that walks into the sea, with a door in it. */
export function door(k) {
  const R = rng(77), N = 30, S = 16, bump = Array.from({ length: S }, () => (R() - 0.5) * 0.22), rows = [];
  for (let i = 0; i <= N; i++) { // from the foot in the sea (+x) over the arch to the ridge (-x)
    const t = i / N, a = Math.min(1, t / 0.72) * Math.PI, over = Math.max(0, (t - 0.72) / 0.28), cx = 5.3 * Math.cos(a) + 0.4, cy = -1.5 + 9.6 * Math.sin(a) ** 0.72, tx = -Math.sin(a), ty = Math.cos(a);
    const thick = (t < 0.72 ? 2.1 + 1.1 * (t / 0.72) + (1 - Math.sin(a)) * 0.9 : 3.8), row = [];
    for (let j = 0; j < S; j++) { const b = j / S * TAU, o = Math.cos(b), q = 1 + bump[j] + (R() - 0.5) * 0.2; const out = o > 0 ? thick * 0.92 * o * (1 + 0.5 * Math.max(0, -Math.cos(a)) * (1 - over)) : thick * 0.62 * o; row.push([cx + ty * out * q - over * 0.6, cy - tx * out * q - (over ? over * 2 : 0), Math.sin(b) * (2.5 + 0.9 * t) * q]); }
    rows.push(row);
  }
  chisel(k, rows, S, (p, n) => (p[1] < 0.5 ? WEED : n[1] > 0.55 && p[1] > 6.6 && p[0] < 3.5 ? mix(TURF, TURF2, R()) : mix(LIME[0], LIME[1], 0.2 - n[1] * 0.3 + (Math.sin(p[0] * 1.5 + p[1] * 2.1) > 0.6 ? 0.3 : 0) + R() * 0.35)), R);
  for (const [x, w, h, s] of [[-7.6, 3.6, 9.4, 3], [-12.4, 4.6, 10.2, 5], [-18, 5, 9, 6]]) crag(k, x, 0, -0.4 - (x < -14 ? 1.4 : 0), w, 3.6, h, { shape: (t) => 1.08 - 0.45 * t ** 2, c: LIME, seed: s, grass: true, tilt: 0.6 });
  crag(k, 9.8, 0, 1.4, 1.5, 1.2, 1.3, { c: LIME, seed: 9, seg: 9, rings: 5 });
}

/** Old Harry and his like: flat-topped columns that were a headland once. */
export function stacks(k, chalk) {
  const c = chalk ? CHALK : SLATE;
  for (const [x, z, w, h, s] of [[-7.4, -1, 3.6, 11.5, 1], [0.6, 0.4, 2.5, 13, 2], [6.2, 1.4, 1.55, 8.2, 3], [9.8, 2.6, 1.2, 2.6, 4]]) crag(k, x, 0, z, w, w * 0.85, h, { shape: (t) => 1.08 - 0.42 * Math.sin(t * Math.PI * 0.62) + (t > 0.86 ? 0.13 : 0), c, seed: s * 5 + (chalk ? 1 : 2), grass: h > 5, rib: 0.11, seg: 15, rings: 13 });
}
/** What has fallen from a cliff. */
export function fallen(k, chalk) { for (const [x, z, w, h, s] of [[-10, 15, 3.3, 8.5, 1], [-5, 18, 2, 2.4, 2], [13, 16, 3.6, 11, 3], [18, 19, 1.8, 3.2, 4]]) crag(k, x, 0, z, w, w * 0.9, h, { shape: (t) => 1.05 - 0.6 * t ** 1.4, c: chalk ? CHALK : SLATE, seed: s + 40, grass: h > 5, seg: 13 }); }

// ----- walls

const stoneOf = (c, q = 0.86) => A.set(c).multiplyScalar(q).clone();
/** A square or round tower with a darker foot, a string course and battlements. */
function tower(k, x, y, z, w, h, c, { round = false, n = 3, foot = 5, roof = null } = {}) {
  const dk = `#${stoneOf(c, 0.8).getHexString()}`, lt = `#${mix(c, '#fff3d8', 0.35).getHexString()}`;
  if (round) { k.cyl(x, y - foot, z, w * 0.62, w * 0.52, h * 0.35 + foot, dk, 10, false); k.cyl(x, y + h * 0.35, z, w * 0.52, w * 0.5, h * 0.65, c, 10); k.cyl(x, y + h - 0.9, z, w * 0.56, w * 0.6, 0.9, lt, 10); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.box(x + Math.cos(a) * w * 0.5, y + h, z + Math.sin(a) * w * 0.5, w * 0.24, 0.7, w * 0.24, c); } }
  else { k.box(x, y - foot, z, w * 1.12, h * 0.3 + foot, w * 1.12, dk, 0.93); k.box(x, y + h * 0.3, z, w, h * 0.7, w, c); k.box(x, y + h - 0.7, z, w * 1.1, 0.7, w * 1.1, lt); k.battlement(x, y + h, z, w * 1.1, w * 1.1, c, n); }
  if (roof) k.spire(x, y + h, z, w * 0.62, w * 0.9, roof, round ? 10 : 4);
}
/** A curtain wall from a to b (x, z), top at h, with merlons. */
function curtain(k, y, [ax, az], [bx, bz], h, c, foot = 5) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 1.5)), dx = (bx - ax) / L, dz = (bz - az) / L, nx = -dz * 0.5, nz = dx * 0.5, dk = stoneOf(c, 0.84);
  const P = (u, e, q) => [ax + (bx - ax) * u + nx * e, y + q, az + (bz - az) * u + nz * e], face = (u, v, e, lo, hi, col) => { const q = [P(u, e, lo), P(v, e, lo), P(v, e, hi), P(u, e, hi)]; e > 0 ? k.quad(q[0], q[1], q[2], q[3], col) : k.quad(q[1], q[0], q[3], q[2], col); };
  for (const e of [-1, 1]) { face(0, 1, e, -foot, h * 0.4, dk); face(0, 1, e, h * 0.4, h, c); } k.quad(P(0, 1, h), P(1, 1, h), P(1, -1, h), P(0, -1, h), c);
  for (let i = 0; i < n; i++) { const u = (i + 0.2) / n, v = (i + 0.75) / n; for (const e of [-1, 1]) face(u, v, e, h, h + 0.7, c); k.quad(P(u, 1, h + 0.7), P(v, 1, h + 0.7), P(v, -1, h + 0.7), P(u, -1, h + 0.7), c); }
}
/** A wall with a row of pointed windows that the sky shows through. tops: height of each bay, so that it can be broken. */
function lancets(k, x0, y, z, bay, tops, c, { sill = 1.4, wide = 0.56, t = 0.7, foot = 3 } = {}) {
  tops.forEach((h, i) => {
    const x = x0 + (i + 0.5) * bay, o = bay * wide / 2, side = (bay / 2 - o), spring = Math.max(sill + 0.6, h - o * 1.9 - 0.9), full = h > sill + o * 2 + 1.2;
    k.box(x, y - foot, z, bay, foot + sill, t, c); for (const e of [-1, 1]) k.box(x + e * (o + side / 2), y + sill, z, side, h - sill, t, c);
    if (!full) return; for (const f of [-1, 1]) for (const e of [-1, 1]) { const Z = z + f * t / 2, tri = [[x + e * o, y + spring, Z], [x, y + spring + o * 1.8, Z], [x + e * o, y + spring + o * 1.8, Z]]; (e * f > 0) ? k.tri(tri[0], tri[2], tri[1], c) : k.tri(tri[0], tri[1], tri[2], c); }
    for (const e of [-1, 1]) { const a = [x + e * o, y + spring], b = [x, y + spring + o * 1.8]; const q = [[a[0], a[1], z + t / 2], [a[0], a[1], z - t / 2], [b[0], b[1], z - t / 2], [b[0], b[1], z + t / 2]]; e > 0 ? k.quad(q[0], q[1], q[2], q[3], c, -0.25) : k.quad(q[1], q[0], q[3], q[2], c, -0.25); }
    k.box(x, y + spring + o * 1.8, z, o * 2, h - spring - o * 1.8, t, c);
  });
}
const pennant = (k, x, y, z, c = '#c9343a') => { k.box(x, y, z, 0.12, 4.4, 0.12, '#4c3a29'); for (const [a, b] of [[0, 1], [1, 0]]) { const P = [[x, y + 2.7, z], [x + 2.8, y + 3.1, z]], Q = [[x, y + 4.3, z], [x + 2.8, y + 3.9, z]]; k.quad(P[a], P[b], Q[b], Q[a], c); } };
const lights = (k, x, y, z, list) => { for (const [a, b] of list) k.window(x + a, y + b, z, 0.42, 1.05); };

/** Tilbury, Peel, Caernarfon: walls, round towers and a keep. */
export function fortress(k) {
  const c = '#c3b393', P = [[-10, 5], [-3, 8.5], [5, 8], [11, 3.5], [8, -6], [-7, -6.5]]; P.forEach((p, i) => { curtain(k, 0, p, P[(i + 1) % P.length], 3.8, c); tower(k, p[0], 0, p[1], 3.2, i % 2 ? 7.6 : 6.2, c, { round: true }); });
  tower(k, 0.5, 0, -0.5, 6.2, 10.5, c, { n: 4 }); for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) tower(k, 0.5 + a * 3, 0, -0.5 + b * 3, 1.7, 12.4, c, { n: 2 }); lights(k, 0.5, 0, 2.66, [[-1.3, 4.5], [1.1, 4.5], [-1.3, 7.5], [1.1, 7.5]]); pennant(k, 0.5, 10.5, -0.5);
}
/** Bamburgh: a long red-grey castle along the top of a black crag, with the great square keep in the middle. */
export function bamburgh(k) {
  const c = '#c49b7d'; crag(k, 0, 0, 2.5, 21, 8.5, 5.2, { shape: (t) => 1.04 - 0.24 * t, c: BASALT, grass: true, seed: 12, rib: 0.09, seg: 24, rings: 5 });
  const y = 5, F = [[-15.5, 5.6], [-8.5, 7], [-1, 7.4], [7, 7], [14.5, 5]]; F.forEach((p, i) => { if (F[i + 1]) curtain(k, y, p, F[i + 1], 3.2, c, 3); tower(k, p[0], y, p[1], 2.6, [5.4, 4.4, 5, 4.6, 6][i], c, { round: i === 0 || i === 4, foot: 3 }); }); curtain(k, y, F[4], [13, -3.5], 3, c, 3); curtain(k, y, [-14, -3.5], F[0], 3, c, 3);
  tower(k, -1, y, 0.4, 7.2, 11.5, c, { n: 5, foot: 3 }); for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) tower(k, -1 + a * 3.4, y, 0.4 + b * 3.4, 1.9, 13, c, { n: 2, foot: 3 }); lights(k, -1, y, 4.06, [[-1.5, 4.6], [1.5, 4.6], [-1.5, 8], [1.5, 8]]);
  k.at(k.x, k.y, k.z, k.face); k.box(8.4, y - 2, 1.6, 8, 6, 3.6, c); k.roof(8.4, y + 4, 1.6, 8, 2.2, 3.6, '#66707a', c); lights(k, 8.4, y, 3.44, [[-2.4, 2], [0, 2], [2.4, 2]]); k.box(-9.5, y - 2, 1.4, 5, 5.4, 3.4, c); k.roof(-9.5, y + 3.4, 1.4, 5, 2, 3.4, '#66707a', c); pennant(k, -1, y + 11.5, 0.4);
}
/** St Michael's Mount: a steep wooded cone with a priory for a crown and a few roofs at its foot. */
export function mount(k) {
  crag(k, 0, 0, 0, 17, 14, 13, { shape: (t) => 1.02 - 0.72 * t ** 0.82, c: SLATE, grass: true, seed: 21, rib: 0.1, seg: 22, rings: 10 }); const R = rng(5), c = '#cdbf9f', y = 12.4;
  for (let i = 0; i < 46; i++) { const a = R() * TAU, t = 0.1 + R() * 0.62, q = (1.0 - 0.72 * t ** 0.82), s = 0.9 + R() * 0.9; k.puff(Math.cos(a) * 17 * q, t * 13 + s * 0.2, Math.sin(a) * 14 * q, s * 1.2, s, s * 1.2, '#3c5427', '#7f9a45', { seed: i, seg: 6, rings: 3 }); }
  k.box(0, y - 4, 0, 9.4, 7, 5.2, c, 0.97); k.battlement(0, y + 3, 0, 9.2, 5.2, c, 6); tower(k, 0.4, y, -0.2, 3.8, 8.2, c, { n: 3, foot: 2 }); tower(k, -4.6, y, 1.2, 2.5, 5, c, { foot: 5 }); tower(k, 4.9, y, 0.8, 2.3, 4.2, c, { round: true, foot: 5 }); k.box(3.2, y + 2, -0.6, 4, 1.6, 3, c); k.roof(3.2, y + 3.6, -0.6, 4, 1.6, 3, '#66707a', c);
  lights(k, 0, y - 1, 2.62, [[-2.6, 1], [-1, 1], [1.2, 1], [2.8, 1]]); lights(k, 0.4, y, 1.72, [[0, 5]]); pennant(k, 0.4, y + 8.2, -0.2);
  for (const [x, z, a, r] of [[-9, 13.4, 0.2, '#a25c42'], [-4.6, 14.6, 0, '#66707a'], [0, 15, -0.05, '#a25c42'], [4.8, 14.4, -0.1, '#66707a'], [9, 13, -0.3, '#a25c42']]) { k.at(k.ox + Math.cos(k.face) * x + Math.sin(k.face) * z, k.oy, k.oz - Math.sin(k.face) * x + Math.cos(k.face) * z, k.face + a); k.house(3.2, 2, 2.4, '#e6dabd', r); } k.at(k.ox, k.oy, k.oz, k.face);
}
/** Tintagel: broken walls on two heads of rock, and a gap between them that a bridge once crossed. */
export function tintagel(k) {
  const c = '#8d8778'; crag(k, -8.5, 0, 3, 8.5, 7, 4.6, { shape: (t) => 1.05 - 0.3 * t, c: SLATE, grass: true, seed: 31, rings: 5 }); crag(k, 10.5, 0, 4, 6, 5.6, 7.2, { shape: (t) => 1.08 - 0.4 * t, c: SLATE, grass: true, seed: 32, rings: 6 });
  lancets(k, -15.2, 4.4, 5.4, 2.7, [2.4, 4.8, 6.2, 5.6, 3], c, { wide: 0.46 }); k.box(-15, 3, 2.2, 0.8, 5.4, 6.4, c); k.box(-1.9, 3, 2.6, 0.8, 4.2, 5.4, c); k.box(-9.5, 3, -0.6, 6, 6.6, 0.8, c); k.box(-12.2, 3, -0.6, 2, 9, 1.4, c, 0.8); k.cyl(-4.2, 2.6, -0.4, 1.9, 1.7, 5.6, c, 9);
  lancets(k, 7, 7, 5.4, 2.6, [3.2, 6.4, 2.2], c, { wide: 0.5 }); k.box(7, 5.4, 3, 0.8, 4.6, 5, c); k.box(12.6, 5.4, 2.4, 1.2, 8, 1.2, c, 0.8);
}
/** Lindisfarne: a small castle on a sugarloaf, and the priory with its rainbow arch on the flat beside it. */
export function lindisfarne(k) {
  const c = '#c2a07f', y = 10; crag(k, 6, 0, 1, 9, 7.4, 10.4, { shape: (t) => 1.05 - 0.62 * t ** 0.8, c: BASALT, grass: true, seed: 41, seg: 18, rings: 9 });
  tower(k, 4, y, 1, 3, 4.6, c, { round: true, foot: 4 }); k.box(6.6, y - 3, 1, 4.4, 6, 3.6, c); k.battlement(6.6, y + 3, 1, 4.4, 3.6, c, 4); tower(k, 8.8, y, 1, 2.4, 5.6, c, { foot: 4 }); lights(k, 6.4, y, 2.84, [[-0.9, 1], [0.8, 1]]);
  lancets(k, -16.5, 0.2, 3, 2.7, [5.4, 6.6, 6.6, 5, 2.6], c, { wide: 0.54 }); lancets(k, -16.5, 0.2, -2.4, 2.7, [6, 4.4, 2.4], c, { wide: 0.54 }); for (const x of [-16.8, -9]) k.box(x, -3, x < -10 ? 0.3 : -2.4, 1.5, x < -10 ? 13 : 11, 1.5, c, 0.92);
  let p = null; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI, q = [-12.9 - Math.cos(a) * 3.9, 6.6 + Math.sin(a) * 4, 0.3 - i * 0.27]; if (p) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; k.box(m[0], m[1] - 0.4, m[2], 1.35, 0.85, 0.9, c, 1, true); } p = q; }
}
/** Whitby: the long church seen from its side, with tall lights against the sky and one gable still whole. */
export function abbey(k) {
  const c = '#c9b58c', y = 0; lancets(k, -15, y, 2.6, 3, [6, 8.8, 9.4, 9.4, 9.4, 7.4, 4.6, 8.8, 10.4], c, { sill: 1.6, wide: 0.5 }); lancets(k, -9, y, -3, 3, [5, 8.6, 9.4, 7.8, 3.4, 2.6, 9.6], c, { sill: 1.6, wide: 0.5 });
  k.at(k.x, k.y, k.z, k.face + Math.PI / 2); lancets(k, -2.8, y, 12.4, 1.9, [12, 14.4, 12], c, { sill: 2.2, wide: 0.5, t: 0.9 }); lancets(k, -2.8, y, -15.2, 1.9, [6, 8, 4], c, { sill: 2.2, wide: 0.5, t: 0.9 }); k.at(k.ox, k.oy, k.oz, k.face);
  for (const z of [2.9, -3.2]) { k.box(12.4, -3, z, 1.5, 17.4, 1.5, c, 0.94); k.spire(12.4, 14.4, z, 1.05, 3.2, c, 6); } for (const x of [-15.3, -6, 0, 6]) { k.box(x, -3, 3.4, 0.7, x === 0 ? 8 : 10.5, 1.5, c, 0.72); } k.box(0, -3, -3.4, 0.9, 13.4, 1.2, c, 0.85); k.spire(-15.3, 7, 2.9, 0.7, 2.4, c, 6);
}
