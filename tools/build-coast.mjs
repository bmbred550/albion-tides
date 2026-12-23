#!/usr/bin/env node
/**
 * Builds data/coast.json (England) and data/coast-indies.json (the Caribbean) from Natural Earth 10m land (public domain) in the
 * world-atlas TopoJSON packaging.
 *   node tools/build-coast.mjs path/to/land-10m.json
 * Output: { q, polys: [[x0,y0,dx,dy,...], ...] }, integers in units of q degrees (lon, lat).
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHARTS, toWorld, toGeo } from '../js/core/geo.js';

const src = process.argv[2] || '/tmp/three/x-world-atlas-2.0.2.tgz/package/land-10m.json';
const topo = JSON.parse(fs.readFileSync(src, 'utf8'));
const { scale, translate } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; });
});
const rings = [];
for (const g of topo.objects.land.geometries || [topo.objects.land]) {
  const polys = g.type === 'Polygon' ? [g.arcs] : g.arcs;
  for (const poly of polys) {
    const ring = [];                       // outer ring only: lakes are not navigable
    for (const i of poly[0]) {
      const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
      ring.push(...(ring.length ? a.slice(1) : a));
    }
    ring.pop();
    rings.push(ring);
  }
}

// --- clip to the game bounds plus a margin (Sutherland-Hodgman)
const boxOf = (B) => ({ w: B.west - 0.7, e: B.east + 0.7, s: B.south - 0.5, n: B.north + 0.5 });
function clip(ring, box) {
  const edges = [[0, box.w, 1], [0, box.e, -1], [1, box.s, 1], [1, box.n, -1]];
  for (const [ax, v, sg] of edges) {
    const res = [];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const ia = (a[ax] - v) * sg >= 0, ib = (b[ax] - v) * sg >= 0;
      if (ia) res.push(a);
      if (ia !== ib) {
        const t = (v - a[ax]) / (b[ax] - a[ax]);
        res.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    ring = res;
    if (!ring.length) return ring;
  }
  return ring;
}

// --- the Thames, widened for play. lon, lat, half width in world units
const THAMES = [
  [0.67, 51.506, 27], [0.58, 51.503, 25], [0.5, 51.499, 23], [0.43, 51.468, 22], [0.355, 51.449, 21],
  [0.285, 51.47, 21], [0.225, 51.508, 21], [0.155, 51.516, 21], [0.1, 51.494, 22], [0.05, 51.5, 25],
  [0.0, 51.503, 21], [-0.06, 51.496, 14], [-0.12, 51.505, 8],
];
function thamesBanks() {
  const P = THAMES.map(([lon, lat, w]) => { const p = toWorld(lon, lat); return [p.x, p.z, w]; });
  const line = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      line.push([0, 1, 2].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t
        + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t)));
    }
  }
  line.push(P.at(-1));
  const north = [], south = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    const [x, z, w] = line[i];                                  // travelling west, north bank on the right
    const n = toGeo(x - dz * w, z + dx * w), s = toGeo(x + dz * w, z - dx * w);
    north.push([n.lon, n.lat]); south.push([s.lon, s.lat]);
  }
  if (north[0][1] < south[0][1]) return { north: south, south: north };
  return { north, south };
}
function carveThames(ring) {
  const near = (lon, lat) => ring.findIndex((p) => Math.abs(p[0] - lon) < 0.004 && Math.abs(p[1] - lat) < 0.003);
  const a = near(0.643, 51.534), b = near(0.697, 51.477);       // north and south shore of the estuary
  if (a < 0 || b < 0) return ring;
  const { north, south } = thamesBanks();
  const path = [...north, ...south.reverse()];
  const fwd = (b - a + ring.length) % ring.length, bwd = ring.length - fwd;
  const res = [];
  if (fwd < bwd) { for (let i = b; ; i = (i + 1) % ring.length) { res.push(ring[i]); if (i === a) break; } res.push(...path); }
  else { for (let i = a; ; i = (i + 1) % ring.length) { res.push(ring[i]); if (i === b) break; } res.push(...path.reverse()); }
  console.log(`Thames carved, removed ${Math.min(fwd, bwd) - 1} points`);
  return res;
}

// --- the bay of Santiago de Cuba: a narrow mouth and a wide harbour, drawn larger than life. Steps east and south of the mouth, in world units
const BAY = { lon: -75.865, lat: 19.97, shape: [[-15, 3], [-13, -9], [-25, -21], [-32, -38], [-27, -56], [-9, -67], [11, -66], [27, -55], [31, -37], [22, -21], [13, -9], [15, 3]] };
function carveBay(ring) {
  const m = toWorld(BAY.lon, BAY.lat), P = ring.map(([lon, lat]) => { const p = toWorld(lon, lat); return [p.x - m.x, p.z - m.z]; }), near = P.map((p) => Math.abs(p[1]) < 25 && Math.abs(p[0]) < 160);
  let a = -1, b = -1;                                            // the last shore point west of the mouth, and the first one east of it
  for (let i = 0; i < P.length; i++) if (near[i]) { if (P[i][0] < -17 && (a < 0 || P[i][0] > P[a][0])) a = i; if (P[i][0] > 17 && (b < 0 || P[i][0] < P[b][0])) b = i; }
  if (a < 0 || b < 0) return ring;
  const bay = BAY.shape.map(([x, z]) => { const g = toGeo(m.x + x, m.z + z); return [g.lon, g.lat]; }), res = [], n = ring.length, east = (b - a + n) % n < n / 2;
  const [from, to, path] = east ? [a, b, bay] : [b, a, bay.reverse()];
  for (let i = to; ; i = (i + 1) % n) { res.push(ring[i]); if (i === from) break; }
  console.log(`Bay of Santiago carved, removed ${n - res.length} points`); return [...res, ...path];
}

// --- Douglas-Peucker in world units
function simplify(ring, tol) {
  const P = ring.map(([lon, lat]) => { const p = toWorld(lon, lat); return [p.x, p.z]; });
  const n = P.length; if (n < 8) return ring;
  let far = 0, fd = 0;
  for (let i = 1; i < n; i++) { const d = Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]); if (d > fd) { fd = d; far = i; } }
  P.push(P[0]);
  const keep = new Uint8Array(n + 1); keep[0] = keep[far] = keep[n] = 1;
  const stack = [[0, far], [far, n]];
  while (stack.length) {
    const [i, j] = stack.pop();
    const [ax, az] = P[i], dx = P[j][0] - ax, dz = P[j][1] - az, L = dx * dx + dz * dz || 1e-9;
    let best = -1, bd = tol;
    for (let k = i + 1; k < j; k++) {
      const t = Math.max(0, Math.min(1, ((P[k][0] - ax) * dx + (P[k][1] - az) * dz) / L));
      const d = Math.hypot(P[k][0] - ax - dx * t, P[k][1] - az - dz * t);
      if (d > bd) { bd = d; best = k; }
    }
    if (best > 0) { keep[best] = 1; stack.push([i, best], [best, j]); }
  }
  return ring.filter((_, i) => keep[i]);
}
const area = (ring) => {
  let s = 0; const P = ring.map(([a, b]) => toWorld(a, b));
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a.x * b.z - b.x * a.z; }
  return Math.abs(s / 2);
};

const q = 0.0005;
function build(chart, { shape = (ring) => ring, tol, least, note }) {
  const box = boxOf(chart.bounds), out = fileURLToPath(new URL(`../data/${chart.coast}`, import.meta.url)), polys = []; let pts = 0;
  for (const r of rings) {
    if (!r.some(([x, y]) => x > box.w && x < box.e && y > box.s && y < box.n)) continue;
    let c = clip(r, box); if (c.length < 3) continue;
    c = simplify(shape(c), tol);
    if (c.length < 3 || area(c) < least) continue;
    const flat = []; let px = 0, py = 0;
    for (const [lon, lat] of c) { const x = Math.round(lon / q), y = Math.round(lat / q); flat.push(x - px, y - py); px = x; py = y; }
    polys.push({ flat, a: area(c) }); pts += c.length;
  }
  polys.sort((a, b) => b.a - a.a);
  fs.writeFileSync(out, JSON.stringify({ source: `Natural Earth 10m land, public domain; ${note}`, q, polys: polys.map((p) => p.flat) }));
  console.log(`${chart.coast}: ${polys.length} polygons, ${pts} points, ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
}
build(CHARTS.home, { shape: carveThames, tol: 1.8, least: 25, note: 'Thames widened for play' });
build(CHARTS.indies, { shape: carveBay, tol: 1.4, least: 12, note: 'bay of Santiago de Cuba widened for play' });
