/**
 * What tools/build-coast.mjs changes on the coast of the Middle Sea: straits that a ship under full sail can steer through, the lagoon of
 * Venice as an island behind its sandbanks, the harbour of Alexandria, and small islands that the source leaves out. Shapes by eye from charts.
 */
import { toWorld, toGeo } from '../js/core/geo.js';

/** Water made wider: [lon, lat, half width in world units]. Shores inside such a disc move out to its rim. */
const chain = (P, n = 6) => P.slice(0, -1).flatMap((a, i) => Array.from({ length: n }, (_, k) => a.map((v, j) => v + (P[i + 1][j] - v) * k / n))).concat([P.at(-1)]);
const WIDE = [
  ...chain([[-5.95, 35.95, 24], [-5.6, 35.95, 25], [-5.3, 36.02, 24]]),                                                            // the Strait of Gibraltar
  ...chain([[15.56, 38.02, 26], [15.6, 38.12, 23], [15.62, 38.2, 21], [15.65, 38.27, 21], [15.68, 38.33, 22]]),                      // Messina
  ...chain([[28.88, 40.965, 26], [28.98, 40.985, 27]], 3), [29.0, 41.03, 17], [28.955, 41.03, 12],                                    // before Constantinople, and the Golden Horn
];
function widen(ring) {
  const near = (p) => p[0] > -7 && p[0] < 30, D = WIDE.map(([lon, lat, r]) => ({ ...toWorld(lon, lat), r })), out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length]; out.push(a); if (!near(a)) continue;
    const p = toWorld(...a), q = toWorld(...b), L = Math.hypot(q.x - p.x, q.z - p.z); if (L > 400 || !D.some((d) => Math.hypot(p.x - d.x, p.z - d.z) < d.r + L + 5)) continue;
    const n = Math.floor(L / 3); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / (n + 1), a[1] + (b[1] - a[1]) * k / (n + 1)]);
  }
  return out.map((g) => { if (!near(g)) return g; let { x, z } = toWorld(...g), hit = false; for (let t = 0; t < 4; t++) for (const d of D) { const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); if (l < d.r) { x = d.x + dx / (l || 1) * d.r; z = d.z + dz / (l || 1) * d.r; hit = true; } } if (!hit) return g; const w = toGeo(x, z); return [w.lon, w.lat]; });
}

/** The Dardanelles: the middle of the channel, with its half width. Both banks are drawn from it. */
const HELLESPONT = [[26.09, 39.99, 30], [26.2, 40.05, 24], [26.31, 40.12, 21], [26.38, 40.2, 21], [26.48, 40.27, 21], [26.6, 40.36, 21], [26.73, 40.44, 22], [26.88, 40.49, 23], [27.02, 40.54, 26]];
function banks(P) {
  const L = P.map(([lon, lat, w]) => ({ ...toWorld(lon, lat), w })), out = [[], []];
  L.forEach((m, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; for (const [k, e] of [[0, 1], [1, -1]]) { const g = toGeo(m.x + dz * m.w * e, m.z - dx * m.w * e); out[k].push([g.lon, g.lat]); } });
  return out;                                                                                  // north, south
}
const [EUROPE, ASIA] = banks(HELLESPONT);

/** The lagoon of Venice, from the mouth of the Piave to Chioggia. */
const LAGOON = [[12.62, 45.505], [12.52, 45.53], [12.47, 45.57], [12.38, 45.6], [12.27, 45.6], [12.15, 45.57], [12.05, 45.52], [12.0, 45.45], [11.98, 45.37], [12.02, 45.29], [12.1, 45.22], [12.2, 45.18], [12.3, 45.16]];
/** The two harbours of Alexandria, on both sides of the causeway to Pharos. */
const ALEX = [[29.76, 31.12], [29.79, 31.16], [29.8, 31.2], [29.83, 31.225], [29.82, 31.25], [29.795, 31.265], [29.82, 31.287], [29.86, 31.287], [29.89, 31.272], [29.875, 31.25], [29.868, 31.21], [29.885, 31.165], [29.93, 31.137], [29.985, 31.13], [30.03, 31.148], [30.06, 31.185], [30.072, 31.235], [30.095, 31.27]];
const isle = (lon, lat, a, b = a, turn = 0) => Array.from({ length: 14 }, (_, i) => { const m = toWorld(lon, lat), q = i / 14 * 6.2832, k = 1 + 0.12 * Math.sin(q * 3 + lon * 9), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k, g = toGeo(m.x + x * Math.cos(turn) - y * Math.sin(turn), m.z + x * Math.sin(turn) + y * Math.cos(turn)); return [g.lon, g.lat]; });
/** Land that is missing in the source. Sizes in world units, larger than life where a ship should find them. */
export const MED_ISLES = [
  isle(12.17, 45.47, 24, 13, -0.15), isle(12.47, 45.425, 3.6, 14, 0.62), isle(12.37, 45.2, 3.4, 12, 0.35), isle(12.31, 45.55, 5, 4),   // Venice, the Lido, Pellestrina, Murano
  isle(15.215, 38.79, 9), isle(14.24, 40.55, 8, 5), isle(25.268, 37.395, 4.5, 10), isle(23.3, 35.87, 6, 11, 0.4),                         // Stromboli, Capri, Delos, Antikythera
  isle(25.405, 36.402, 5, 4.5), isle(29.06, 41.13, 17, 9, 0.4),                                                                          // the burnt island in the middle of Santorini; the Bosphorus, shut to foreign ships
];
/** Santorini: a ring with the sea in the middle. */
const THERA = [[25.36, 36.475], [25.4, 36.495], [25.44, 36.485], [25.475, 36.46], [25.495, 36.41], [25.485, 36.36], [25.44, 36.335], [25.39, 36.335], [25.35, 36.345], [25.375, 36.362], [25.42, 36.368], [25.45, 36.395], [25.45, 36.43], [25.425, 36.455], [25.39, 36.455]];
export const medLands = [...MED_ISLES, THERA.map(([a, b]) => [25.41 + (a - 25.41) * 1.75, 36.41 + (b - 36.41) * 1.75])];
/** Rings of the source that the shapes above replace. */
export const medDrop = (ring) => { let e = -99, w = 99, n = -99, s = 99; for (const [x, y] of ring) { e = Math.max(e, x); w = Math.min(w, x); n = Math.max(n, y); s = Math.min(s, y); } const inside = (W, S, E, N) => w > W && e < E && s > S && n < N; return inside(12.2, 45.25, 12.5, 45.5) || inside(25.2, 36.25, 25.6, 36.6) || inside(23.2, 35.8, 23.4, 35.95) || inside(14.15, 40.5, 14.3, 40.6) || inside(15.15, 38.75, 15.28, 38.85); };
export const medShape = (reshore) => (ring) => widen(reshore(reshore(reshore(reshore(reshore(reshore(ring, [12.66, 45.52], [12.32, 45.14], LAGOON, 'Lagoon of Venice'), [29.77, 31.12], [30.07, 31.33], ALEX, 'Harbours of Alexandria'), [26.17, 40.06], [27.0, 40.57], EUROPE, 'European bank of the Dardanelles'), [26.15, 39.98], [27.05, 40.44], ASIA, 'Asian bank of the Dardanelles'), [21.66, 38.36], [22.14, 38.355], [[21.72, 38.4], [21.9, 38.43], [22.05, 38.41]], 'North shore at Lepanto'), [21.65, 38.16], [22.21, 38.19], [[21.76, 38.2], [21.9, 38.25], [22.06, 38.24]], 'South shore at Lepanto'));
