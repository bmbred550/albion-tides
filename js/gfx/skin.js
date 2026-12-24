/** Smooth skins over rings of points, for the Kit of the sea (js/world/kit.js) and the Batch of the towns (js/gfx/batch.js). */
import * as THREE from 'three';

const col = new THREE.Color();
/**
 * rings: each ring the same length and going the same way round. The ends are closed unless caps is false.
 * paint(i, j, p, n) gives the colour of a corner: ring, place on the ring, point, normal. Which way round does not matter.
 * Returns points P, normals N, colours C (linear) and triangles T, all facing outwards.
 */
export function skinOf(rings, paint, caps = true) {
  const R = rings.length, n = rings[0].length, P = rings.flat(), T = [], id = (i, j) => i * n + j % n; let vol = 0;
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < n; j++) T.push([id(i, j), id(i, j + 1), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i + 1, j)]);
  if (caps) for (const [i, out] of [[0, 0], [R - 1, 1]]) { const m = [0, 0, 0]; for (const q of rings[i]) for (let a = 0; a < 3; a++) m[a] += q[a] / n; P.push(m); for (let j = 0; j < n; j++) T.push(out ? [id(i, j), id(i, j + 1), P.length - 1] : [id(i, j + 1), id(i, j), P.length - 1]); }
  const o = P[0], sum = P.map(() => [0, 0, 0]), F = T.map(([a, b, c]) => {
    const A = P[a], B = P[b], D = P[c], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2], f = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    vol += (A[0] - o[0]) * f[0] + (A[1] - o[1]) * f[1] + (A[2] - o[2]) * f[2]; return f;
  }), s = vol < 0 ? -1 : 1;
  T.forEach((t, q) => { for (const v of t) for (let a = 0; a < 3; a++) sum[v][a] += F[q][a] * s; });
  const C = [], N = sum.map((q, v) => { const l = Math.hypot(...q) || 1, u = [q[0] / l, q[1] / l, q[2] / l], i = v < R * n ? v / n | 0 : v === R * n ? 0 : R - 1; col.set(paint(i, v < R * n ? v % n : 0, P[v], u)); C.push([col.r, col.g, col.b]); return u; });
  return { P, N, C, T: T.filter((t, q) => F[q][0] ** 2 + F[q][1] ** 2 + F[q][2] ** 2 > 1e-16).map((t) => (s > 0 ? t : [t[0], t[2], t[1]])) };
}
