#!/usr/bin/env node
/**
 * Builds the coasts in data/, one for each world (WORLDS in js/core/geo.js), from Natural Earth 10m land (public domain) in the
 * world-atlas TopoJSON packaging.
 *   npm install --no-save world-atlas@2.0.2 polygon-clipping@0.15.7
 *   node tools/build-coast.mjs [world, or all of them if left out]
 *   node tools/build-ways.mjs        afterwards, always: the ways of the helmsman
 * What a build() at the end can ask for:
 *   water: [[[lon, lat, half width in world units], ...], ...]   channels cut into the land: a river, a strait, a harbour, wide enough to sail (15 or more)
 *   more: [[[lon, lat], ...], ...]   land that the source does not have    isles: the same, put in after the channels are cut    drop(ring): true for land to leave out    shape(ring): anything else
 *   tol: how far a shore may be from the true one, least: the smallest island, both in world units    note: for the licence line in the file
 * Output: { q, polys: [[x0,y0,dx,dy,...], ...] }, integers in units of q degrees (lon, lat).
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import clipping from 'polygon-clipping';
import { WORLDS, toWorld as place, toGeo } from '../js/core/geo.js';
import { BLACK_ISLES, BLACK_WATER } from './coast-black.mjs';
import { medShape, medLands, medDrop } from './coast-med.mjs';
import { BALTIC_WATER, BALTIC_ISLES } from './coast-baltic.mjs';
import { WESTERN_WATER, WESTERN_ISLES } from './coast-iberia.mjs';
import { AFRICAN_WATER, AFRICAN_ISLES } from './coast-africa.mjs';
import { ZANJ_WATER, ZANJ_ISLES, INDIAN_WATER, INDIAN_ISLES } from './coast-east.mjs';
import { OCEANIC_WATER, OCEANIC_ISLES, oceanicDrop } from './coast-oceania.mjs';
import { AMERICAN_WATER, AMERICAN_LANDS, AMERICAN_ISLES } from './coast-america.mjs';
import { SHELVES, smallThings } from './coast-antarctica.mjs';
import { WAYS } from '../js/core/river-ways.js';
import { SPICE_WATER, SPICE_ISLES, spiceDrop, CATHAY_WATER, CATHAY_ISLES, cathayDrop } from './coast-asia.mjs';

const src = fileURLToPath(import.meta.resolve('world-atlas/land-10m.json')), only = process.argv[2];
let sheet = WORLDS.europe; // the world that is being built
const toWorld = (lon, lat) => place(lon, lat, sheet);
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

// --- Holland as it was in 1588. The map in the source is a modern one: the Zuiderzee has been closed off and half drained since,
// and the harbours at the mouth of the Maas are built on sand. Shores from old charts, by eye; the IJ before Amsterdam is widened for play.
const MAAS = [[4.125, 51.985], [4.17, 51.955], [4.235, 51.93], [4.16, 51.912], [4.09, 51.89], [4.05, 51.868]];
const ZUIDERZEE = [
  [4.8, 52.945], [4.79, 52.9], [4.82, 52.855], [4.8, 52.81], [4.88, 52.795], [4.95, 52.765], [5.05, 52.775], [5.11, 52.775], [5.2, 52.76], [5.28, 52.735], [5.31, 52.705],   // Den Helder, Medemblik, Enkhuizen
  [5.25, 52.685], [5.23, 52.65], [5.14, 52.635], [5.06, 52.63], [5.03, 52.6], [5.01, 52.57], [5.05, 52.54], [5.075, 52.51], [5.07, 52.485], [5.03, 52.475], [5.02, 52.445], [5.06, 52.43], [5.05, 52.417], // Hoorn, Edam, Monnickendam
  [5.0, 52.413], [4.95, 52.418], [4.9, 52.422], [4.84, 52.425], [4.8, 52.43], [4.74, 52.445], [4.69, 52.47], [4.665, 52.455], [4.7, 52.425], [4.76, 52.4], [4.82, 52.385], [4.87, 52.377], [4.92, 52.374], [4.97, 52.37], // the IJ, there and back
  [5.02, 52.362], [5.06, 52.335], [5.11, 52.325], [5.17, 52.315], [5.22, 52.315], [5.27, 52.295], [5.32, 52.265], [5.38, 52.255], [5.46, 52.275], [5.52, 52.3], [5.6, 52.345], [5.67, 52.375], [5.74, 52.415], [5.82, 52.455], // Muiden, Harderwijk, Elburg
  [5.87, 52.5], [5.84, 52.55], [5.88, 52.59], [5.95, 52.615], [5.97, 52.65], [5.93, 52.69], [5.87, 52.74], [5.83, 52.785], [5.76, 52.825], [5.7, 52.84], [5.62, 52.84], [5.54, 52.845], [5.46, 52.85], [5.39, 52.87], // Kampen, Lemmer
  [5.35, 52.89], [5.38, 52.93], [5.405, 52.96], [5.4, 53.01], [5.385, 53.05], [5.4, 53.1],                                                                                      // Stavoren, Makkum
];
/** Islands that are land no longer, or part of the land now: Wieringen, Marken, Urk, Schokland. [lon, lat, half width, half height, turn] in degrees of latitude */
const DUTCH_ISLES = [[4.98, 52.902, 0.05, 0.02, 0], [5.125, 52.455, 0.016, 0.013, 0.3], [5.595, 52.66, 0.017, 0.014, 0.5], [5.775, 52.64, 0.008, 0.026, 0]]
  .map(([lon, lat, a, b, t]) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 6.2832, k = 1 + 0.12 * Math.sin(q * 3 + lon * 9), x = Math.cos(q) * a * k, y = Math.sin(q) * b * k; return [lon + (x * Math.cos(t) - y * Math.sin(t)) / 0.61, lat + x * Math.sin(t) + y * Math.cos(t)]; }));
/** Puts a new shore between the points of a ring that lie nearest to two places, the shorter way round. */
function reshore(ring, from, to, path, name) {
  const near = ([lon, lat]) => { let k = -1, bd = 0.05; ring.forEach((p, i) => { const d = Math.hypot((p[0] - lon) * 0.61, p[1] - lat); if (d < bd) { bd = d; k = i; } }); return k; }, a = near(from), b = near(to), n = ring.length;
  if (a < 0 || b < 0) return ring;
  const fwd = (b - a + n) % n < n / 2, [i0, i1, line] = fwd ? [b, a, path] : [a, b, [...path].reverse()], res = [];
  for (let i = i0; ; i = (i + 1) % n) { res.push(ring[i]); if (i === i1) break; }
  console.log(`${name} drawn, removed ${n - res.length} points`); return [...res, ...line];
}
const holland = (ring) => reshore(reshore(ring, [4.14, 52.0], [4.065, 51.845], MAAS, 'Mouth of the Maas'), [4.75, 52.955], [5.415, 53.16], ZUIDERZEE, 'Zuiderzee');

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

// --- channels: every stretch a box, every bend a disc
function channel(line) {
  const P = line.map(([lon, lat, w]) => ({ ...toWorld(lon, lat), w })), geo = (pts) => { const r = pts.map(([x, z]) => { const g = toGeo(x, z); return [g.lon, g.lat]; }); return [[...r, r[0]]]; }, parts = [];
  P.forEach((a, i) => {
    parts.push(geo(Array.from({ length: 14 }, (_, k) => [a.x + Math.cos(k * 0.4488) * a.w, a.z + Math.sin(k * 0.4488) * a.w])));
    const b = P[i + 1]; if (!b) return; const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
    parts.push(geo([[a.x + nx * a.w, a.z + nz * a.w], [b.x + nx * b.w, b.z + nz * b.w], [b.x - nx * b.w, b.z - nz * b.w], [a.x - nx * a.w, a.z - nz * a.w]]));
  });
  return clipping.union(...parts);
}
/** Cuts the channels out of a ring. What is left may be several pieces. */
function cut(ring, channels) {
  if (!channels.length) return [ring];
  const outer = (polys) => polys.map((poly) => poly[0].slice(0, -1));                                  // outer rings only: water with land all round it is not navigable
  try { return outer(clipping.difference([[...ring, ring[0]]], ...channels)); } catch { /* a coast as long as America's is too much for it with every digit: round, and take one channel at a time */ }
  const r5 = (v) => Math.round(v * 1e5) / 1e5, even = (polys) => polys.map((poly) => poly.map((r) => r.map(([x, y]) => [r5(x), r5(y)])));
  return outer(channels.reduce((land, c) => clipping.difference(even(land), even(c)), [[[...ring, ring[0]]]]));
}

/** The great rivers of a world, by the points of tools/build-rivers.mjs. */
const rivers = (...ids) => ids.map((id) => WAYS[id].way.map((p) => [...p, WAYS[id].w]));

const q = 0.0005;
const pack = (ring) => { const flat = []; let px = 0, py = 0; for (const [lon, lat] of ring) { const x = Math.round(lon / q), y = Math.round(lat / q); flat.push(x - px, y - py); px = x; py = y; } return flat; };
/** Antarctica is worked out on the plane of its map, because a ring round the pole has no left and right in degrees. */
function buildPolar(W, { shelves, small, tol, least, note }) {
  if (only && only !== W.id) return; sheet = W;
  const flat = (r) => { const p = r.map(([lon, lat]) => { const c = toWorld(lon, lat); return [Math.round(c.x * 100) / 100, Math.round(c.z * 100) / 100]; }); return [[...p, p[0]]]; }, geo = (r) => r.slice(0, -1).map(([x, z]) => { const g = toGeo(x, z); return [g.lon, g.lat]; });
  const land = rings.map((r) => r.filter(([, lat]) => lat > -89.9)).filter((r) => r.length > 2 && r.every(([, lat]) => lat < W.bounds.north - 0.5));   // the source runs down to the pole and back along the line where the day changes
  const whole = clipping.union(land.map(flat), ...shelves.map(flat)).map((p) => geo(p[0])), more = small((lon, lat) => toWorld(lon, lat), W.unit).map((r) => geo([...r, r[0]]));
  const main = whole.reduce((a, b) => (area(b) > area(a) ? b : a)), P = main.map(([lon, lat]) => toWorld(lon, lat));
  const ashore = ([lon, lat]) => { const { x, z } = toWorld(lon, lat); let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].z > z) !== (P[j].z > z) && x < (P[j].x - P[i].x) * (z - P[i].z) / (P[j].z - P[i].z) + P[i].x) on = !on; return on; };   // on the mainland: rock in a lake of the source, or ice that ran too far
  const polys = [...whole.map((r) => simplify(r, tol)).filter((r) => r.length > 2 && area(r) >= least), ...more].sort((a, b) => area(b) - area(a)).filter((r, i) => !i || !r.some(ashore));
  fs.writeFileSync(fileURLToPath(new URL(`../data/${W.coast}`, import.meta.url)), JSON.stringify({ source: `Natural Earth 10m land, public domain; ${note}`, q, polys: polys.map(pack) }));
  console.log(`${W.coast}: ${polys.length} polygons, ${polys.reduce((n, r) => n + r.length, 0)} points`);
}
buildPolar(WORLDS.antarctica, { shelves: SHELVES, small: smallThings, tol: 1.6, least: 90, note: 'fronts of the ice shelves, small islands and stranded tables of ice drawn by eye' });
function build(chart, { shape = (ring) => ring, more = [], water = [], isles = [], drop = () => false, tol, least, note, turn = false }) {
  if (only && only !== chart.id) return; sheet = chart; const channels = water.map(channel);
  const box = boxOf(chart.bounds), out = fileURLToPath(new URL(`../data/${chart.coast}`, import.meta.url)), polys = []; let pts = 0;
  for (const raw of [...rings, ...more, ...isles]) {
    const r = turn && raw.every(([x]) => x <= 0 || x > 170) ? raw.map(([x, y]) => [x < 0 ? x + 360 : x, y]) : raw;   // turn: longitudes that run on past 180
    if (!r.some(([x, y]) => x > box.w && x < box.e && y > box.s && y < box.n)) continue;
    const whole = clip(r, box); if (whole.length < 3 || drop(whole)) continue;
    for (const piece of isles.includes(raw) ? [whole] : cut(shape(whole), channels)) {
    const c = simplify(piece, tol);
    if (c.length < 3 || area(c) < least) continue;
    polys.push({ flat: pack(c), a: area(c) }); pts += c.length;
    }
  }
  polys.sort((a, b) => b.a - a.a);
  fs.writeFileSync(out, JSON.stringify({ source: `Natural Earth 10m land, public domain; ${note}`, q, polys: polys.map((p) => p.flat) }));
  console.log(`${chart.coast}: ${polys.length} polygons, ${pts} points, ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
}
build(WORLDS.indies, { shape: carveBay, more: AMERICAN_LANDS, water: [...AMERICAN_WATER, ...rivers('amazon', 'negro', 'orinoco', 'mississippi', 'stlawrence', 'parana')], isles: AMERICAN_ISLES, tol: 1.6, least: 14, note: 'bay of Santiago de Cuba, sounds, straits and harbours widened for play, small islands drawn larger' });
build(WORLDS.africa, { water: [...AFRICAN_WATER, ...ZANJ_WATER, ...rivers('niger', 'zambezi')], isles: [...AFRICAN_ISLES, ...ZANJ_ISLES], tol: 1.4, least: 10, note: 'rivers and harbours widened for play, small islands drawn larger' });
build(WORLDS.oceania, { water: OCEANIC_WATER, isles: OCEANIC_ISLES, turn: true, drop: (ring) => oceanicDrop(ring, area(ring)), tol: 1.2, least: 10, note: 'harbours and straits widened for play, small islands and atolls drawn larger' });
build(WORLDS.india, { water: [...INDIAN_WATER, ...SPICE_WATER, ...CATHAY_WATER, ...rivers('indus', 'ganges', 'irrawaddy', 'mekong', 'yangtze', 'yellow')], isles: [...INDIAN_ISLES, ...SPICE_ISLES, ...CATHAY_ISLES], drop: (ring) => spiceDrop(ring) || cathayDrop(ring), tol: 1.4, least: 10, note: 'rivers, straits and harbours widened for play, small islands drawn larger' });
/** The Elbe up to Hamburg and the fjords round Bergen, wide enough for a ship under sail. Many sounds of Norway are narrower than a ship on this chart. */
const NORTH_WATER = [
  [[8.6, 53.95, 26], [8.95, 53.87, 24], [9.2, 53.86, 21], [9.42, 53.74, 19], [9.58, 53.61, 18], [9.8, 53.56, 18], [9.96, 53.545, 22], [10.02, 53.54, 15]],
  [[4.6, 60.62, 26], [4.95, 60.55, 20], [5.12, 60.46, 18], [5.24, 60.405, 18], [5.29, 60.396, 15]],              // Bergen, from the north-west
  [[5.0, 59.75, 22], [5.4, 59.78, 18], [5.75, 59.93, 18], [6.05, 60.12, 17], [6.4, 60.33, 16], [6.62, 60.42, 16]], // the Hardanger
  [[5.5, 59.1, 22], [5.85, 59.05, 18], [6.0, 58.93, 17], [6.2, 58.98, 16], [6.42, 59.03, 16]],                   // the Lysefjord
  [[4.75, 61.02, 22], [5.3, 61.07, 18], [6.0, 61.12, 17], [6.6, 61.1, 17], [7.1, 61.12, 16], [7.35, 61.25, 15]],   // the Sognefjord
  [[-3.6, 58.75, 26], [-3.2, 58.83, 22], [-3.0, 58.9, 26], [-2.75, 58.8, 20]],                                 // Scapa Flow
  [[-2.7, 59.1, 24], [-2.86, 59.04, 20], [-2.95, 59.01, 18]],                                                    // Kirkwall
  [[-7.15, 58.3, 24], [-6.95, 58.25, 18], [-6.8, 58.21, 17]],                                                    // Loch Roag
];
/** Bends of the Thames, eased for ships at full sail: shore points inside a disc move out to its rim. [x, z, radius] */
const EASE = [[1266, 1163, 27], [1246, 1146, 20], [1290, 1143, 17]];
const ease = (ring) => ring.map((g) => { const p = toWorld(...g); let hit = false; for (const [x, z, r] of EASE) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r) { const k = r / (d || 1); p.x = x + dx * k; p.z = z + dz * k; hit = true; } } if (!hit) return g; const q = toGeo(p.x, p.z); return [q.lon, q.lat]; });
const med = medShape(reshore);
build(WORLDS.europe, { shape: (ring) => ease(med(holland(carveThames(ring)))), more: [...DUTCH_ISLES, ...medLands, ...WESTERN_ISLES], water: [...NORTH_WATER, ...BALTIC_WATER, ...WESTERN_WATER, ...BLACK_WATER, ...rivers('nile', 'danube', 'rhine')], isles: [...BALTIC_ISLES, ...BLACK_ISLES], drop: medDrop, tol: 1.8, least: 25,
  note: 'rivers, straits, fjords and harbours widened for play, small islands added, Holland redrawn as in 1588' });
