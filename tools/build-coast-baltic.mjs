#!/usr/bin/env node
/**
 * Builds data/coast-baltic.json from Natural Earth 10m land (public domain) in the world-atlas TopoJSON packaging, and mends it for play:
 * small islands that the source leaves out, the lagoon of the Vistula, and channels wide enough for a ship to Copenhagen, Lübeck, Danzig and Stockholm.
 *   npm install --prefix /tmp/geo polygon-clipping
 *   node tools/build-coast-baltic.mjs path/to/land-10m.json /tmp/geo/node_modules/polygon-clipping/dist/polygon-clipping.cjs.js
 * Output: the format of tools/build-coast.mjs.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CHARTS } from '../js/core/geo.js';

const [src, lib] = process.argv.slice(2), pc = createRequire(import.meta.url)(lib), C = CHARTS.baltic, B = C.bounds, UX = C.unit * Math.cos(C.lat0 * Math.PI / 180), U = C.unit;
const topo = JSON.parse(fs.readFileSync(src, 'utf8')), { scale, translate } = topo.transform, box = { w: B.west - 0.7, e: B.east + 0.7, s: B.south - 0.5, n: B.north + 0.5 };
const arcs = topo.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
const rings = []; for (const g of topo.objects.land.geometries || [topo.objects.land]) for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs) { const ring = []; for (const i of poly[0]) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; ring.push(...(ring.length ? a.slice(1) : a)); } if (ring.some(([x, y]) => x > box.w && x < box.e && y > box.s && y < box.n)) rings.push(ring); }

const rad = (u) => [u / UX, u / U];                                    // world units to degrees
/** A disc of water or land. r in world units; k: how uneven its shore is. */
const disc = (lon, lat, r, ry = r, turn = 0, k = 0.1) => [Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.2832, q = 1 + k * Math.sin(a * 3 + lon * 9) + k * 0.6 * Math.sin(a * 5 + lat * 7), x = Math.cos(a) * r * q, y = Math.sin(a) * ry * q; return [lon + rad(x * Math.cos(turn) - y * Math.sin(turn))[0], lat + rad(x * Math.sin(turn) + y * Math.cos(turn))[1]]; })];
/** A channel of water along points [lon, lat, half width in world units]. */
const channel = (pts) => pts.flatMap(([lon, lat, w], i) => { const out = [disc(lon, lat, w, w, 0, 0.04)]; if (i) { const [a, b, v] = pts[i - 1], dx = (lon - a) * UX, dy = (lat - b) * U, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; out.push([[[a + rad(nx * v)[0], b + rad(ny * v)[1]], [lon + rad(nx * w)[0], lat + rad(ny * w)[1]], [lon - rad(nx * w)[0], lat - rad(ny * w)[1]], [a - rad(nx * v)[0], b - rad(ny * v)[1]]]]); } return out; });

const WATER = [
  ...channel([[12.56, 56.12, 44], [12.655, 56.045, 30], [12.69, 55.98, 40]]),                                                       // the Sound at Helsingør
  ...channel([[12.78, 55.83, 40], [12.74, 55.74, 34], [12.655, 55.705, 27]]), disc(12.64, 55.702, 34, 27, 0.4), ...channel([[12.73, 55.74, 34], [12.79, 55.62, 36], [12.7, 55.5, 44]]), // the roads of Copenhagen, and the deep water east of Amager
  ...channel([[10.98, 54.02, 34], [10.9, 53.965, 24], [10.83, 53.93, 22], [10.78, 53.905, 24], [10.735, 53.875, 27]]),               // the Trave, up to Lübeck
  ...channel([[18.85, 54.47, 34], [18.73, 54.405, 26], [18.67, 54.375, 28]]),                                                        // the mouth of the Vistula, down to Danzig
  ...channel([[19.86, 54.66, 26], [19.97, 54.63, 26], [19.9, 54.55, 38], [19.78, 54.47, 40], [19.62, 54.395, 38], [19.42, 54.33, 34], [19.32, 54.27, 24]]), // the lagoon behind the Vistula spit
  ...channel([[19.25, 59.2, 40], [18.95, 59.27, 34], [18.72, 59.345, 30], [18.52, 59.375, 28], [18.33, 59.36, 28], [18.2, 59.33, 28], [18.115, 59.32, 30]]), // the way in to Stockholm
];
const LAND = [
  disc(12.695, 55.907, 19, 13, 0.4),                                    // Hven
  disc(16.795, 57.252, 11, 9, 0.5),             // the Blue Maiden
  disc(15.185, 55.32, 7, 5, 0.3), disc(24.52, 59.57, 12, 7, 0.2),       // Christiansø, Naissaar
  disc(23.565, 59.83, 13, 7, 0.1), disc(18.09, 59.262, 9, 6, 0), disc(17.965, 57.285, 14, 9, 1.2), // Jussarö, Stora Karlsö
];

let land = pc.union(...rings.map((r) => [r])); land = pc.difference(land, ...WATER); land = pc.union(land, ...LAND);
land = pc.intersection(land, [[[box.w, box.s], [box.e, box.s], [box.e, box.n], [box.w, box.n], [box.w, box.s]]]);
const P = ([lon, lat]) => [(lon - C.lon0) * UX, -(lat - C.lat0) * U];
function simplify(ring, tol) {
  const pts = ring.map(P), n = pts.length; if (n < 8) return ring; let far = 0, fd = 0; for (let i = 1; i < n; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > fd) { fd = d; far = i; } }
  pts.push(pts[0]); const keep = new Uint8Array(n + 1), stack = [[0, far], [far, n]]; keep[0] = keep[far] = 1;
  while (stack.length) { const [i, j] = stack.pop(), [ax, az] = pts[i], dx = pts[j][0] - ax, dz = pts[j][1] - az, L = dx * dx + dz * dz || 1e-9; let best = -1, bd = tol; for (let k = i + 1; k < j; k++) { const t = Math.max(0, Math.min(1, ((pts[k][0] - ax) * dx + (pts[k][1] - az) * dz) / L)), d = Math.hypot(pts[k][0] - ax - dx * t, pts[k][1] - az - dz * t); if (d > bd) { bd = d; best = k; } } if (best > 0) { keep[best] = 1; stack.push([i, best], [best, j]); } }
  return ring.filter((_, i) => keep[i]);
}
const area = (ring) => { const q = ring.map(P); return Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2); };
const q = 0.0005, polys = []; let pts = 0;
for (const [outer] of land) { const c = simplify(outer.slice(0, -1), 1.6), a = area(c); if (c.length < 3 || a < 34) continue; const flat = []; let px = 0, py = 0; for (const [lon, lat] of c) { const x = Math.round(lon / q), y = Math.round(lat / q); flat.push(x - px, y - py); px = x; py = y; } polys.push({ flat, a }); pts += c.length; }
polys.sort((a, b) => b.a - a.a);
const out = fileURLToPath(new URL(`../data/${C.coast}`, import.meta.url));
fs.writeFileSync(out, JSON.stringify({ source: 'Natural Earth 10m land, public domain; Hven, the Blue Maiden and the Vistula lagoon added, the ways in to the harbours widened for play', q, polys: polys.map((p) => p.flat) }));
console.log(`${C.coast}: ${polys.length} polygons, ${pts} points, ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
