/**
 * Coastline data and the signed distance to the shore, used by everything at sea: collision, foam, shallows, terrain, steering.
 * No three.js, imports in Node.
 *   await loadCoast(null, 'europe')   fetches the coast of a world once (WORLDS in ../core/geo.js; the id of a chart will do). Pass the parsed JSON to skip the fetch
 *   getCoastPolygons(id)     [[[x, z], ...], ...] in world units, land outer rings
 *   shoreDist(x, z)          distance to the shore: > 0 on water, < 0 on land (world units)
 * A world is far too large for one fine grid. A coarse one (FAR) covers it all, and tells what is out at sea or deep inland. Near a shore
 * the distance comes from fine tiles, each made when somebody first asks for a point on it.
 */
import { CHARTS, WORLDS, worldAt, toWorld } from '../core/geo.js';
import { bite } from './land.js';

const CELL = 6, SPAN = 128, REST = 40;   // a fine cell, the cells of a tile, and the cells round it in which shores are looked for
const FAR = 48, NEAR = 228;              // a coarse cell, and the distance from which the coarse grid is good enough
const LIMIT = 900;                       // distances are only meaningful up to this far from a shore
const TILE = CELL * SPAN;
const worlds = {}, loading = {};
const idOf = (id = 'europe') => (WORLDS[id] ? id : CHARTS[id].world.id);

export async function loadCoast(json, name) {
  const id = idOf(name); if (worlds[id]) return worlds[id].polygons;
  loading[id] ||= (async () => {
    const W = WORLDS[id]; json ||= await (await fetch(new URL(`../../data/${W.coast}`, import.meta.url))).json();
    const polygons = json.polys.map((flat) => {
      const ring = []; let a = 0, b = 0;
      for (let i = 0; i < flat.length; i += 2) { a += flat[i]; b += flat[i + 1]; const p = toWorld(a * json.q, b * json.q, W); ring.push([p.x, p.z]); }
      return ring;
    });
    worlds[id] = build(polygons, W); return polygons;
  })();
  return loading[id];
}
export const getCoastPolygons = (id) => worlds[idOf(id)]?.polygons || [];
/** The rectangle that the grids of a world cover: { x0, z0, x1, z1 }. */
export const coastBox = (id) => worlds[idOf(id)]?.box || null;

function build(polygons, W) {
  const B = W.bounds, a = toWorld(B.west - 0.6, B.north + 0.4, W), b = toWorld(B.east + 0.6, B.south - 0.4, W), box = { x0: a.x, z0: a.z, x1: b.x, z1: b.z };
  const nw = Math.ceil((b.x - a.x) / TILE), nh = Math.ceil((b.z - a.z) / TILE), near = Array.from({ length: nw * nh }, () => []), rows = Array.from({ length: nh }, () => []);
  const reach = REST * CELL + 2, clampI = (v) => Math.max(0, Math.min(nw - 1, v)), clampJ = (v) => Math.max(0, Math.min(nh - 1, v));
  /** Which stretches of shore each tile has to look at, and which it has to count to know land from water. */
  polygons.forEach((ring, r) => { for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), z0 = Math.min(p[1], q[1]), z1 = Math.max(p[1], q[1]), s = [p[0], p[1], q[0], q[1], r];
    for (let j = clampJ(Math.floor((z0 - box.z0) / TILE)); j <= clampJ(Math.floor((z1 - box.z0) / TILE)); j++) rows[j].push(s);
    if (edge(s, box)) continue;                            // the clip rectangle is not a shore
    for (let j = clampJ(Math.floor((z0 - reach - box.z0) / TILE)); j <= clampJ(Math.floor((z1 + reach - box.z0) / TILE)); j++) for (let k = clampI(Math.floor((x0 - reach - box.x0) / TILE)); k <= clampI(Math.floor((x1 + reach - box.x0) / TILE)); k++) near[j * nw + k].push(s);
  } });
  const all = polygons.flatMap((ring, r) => ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return [p[0], p[1], q[0], q[1], r]; }));
  const far = grid(all, all.filter((s) => !edge(s, box)), box.x0, box.z0, Math.ceil((b.x - a.x) / FAR) + 2, Math.ceil((b.z - a.z) / FAR) + 2, FAR);
  return { polygons, box, nw, nh, near, rows, far, fw: Math.ceil((b.x - a.x) / FAR) + 2, fh: Math.ceil((b.z - a.z) / FAR) + 2, tiles: new Array(nw * nh) };
}
const edge = (s, B) => { const m = CELL; return (s[0] < B.x0 + m && s[2] < B.x0 + m) || (s[0] > B.x1 - m && s[2] > B.x1 - m) || (s[1] < B.z0 + m && s[3] < B.z0 + m) || (s[1] > B.z1 - m && s[3] > B.z1 - m); };

/** Signed distances on a grid of w by h points. count: the stretches that tell land from water, shore: those that are measured. */
function grid(count, shore, x0, z0, w, h, cell) {
  const n = w * h, inside = new Uint8Array(n), rows = Array.from({ length: h }, () => []);
  // 1. inside mask by scanline, one ring at a time
  for (const s of count) {
    const [ax, az, bx, bz, r] = s, up = az < bz, tx = up ? ax : bx, tz = up ? az : bz, uz = up ? bz : az; if (az === bz) continue;
    const j0 = Math.max(0, Math.ceil((tz - z0) / cell)), j1 = Math.min(h - 1, Math.ceil((uz - z0) / cell) - 1), m = (bx - ax) / (bz - az);
    for (let j = j0; j <= j1; j++) rows[j].push([r, tx + (z0 + j * cell - tz) * m]);
  }
  rows.forEach((xs, j) => { xs.sort((p, q) => p[0] - q[0] || p[1] - q[1]); for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k][1] - x0) / cell)), i1 = Math.min(w - 1, Math.floor((xs[k + 1][1] - x0) / cell)); if (i1 >= i0) inside.fill(1, j * w + i0, j * w + i1 + 1); } });
  // 2. exact nearest shore point in a narrow band, then propagated outwards (8SSED)
  const nx = new Float32Array(n).fill(1e9), nz = new Float32Array(n).fill(1e9), d2 = new Float32Array(n).fill(1e18);
  for (const [px, pz, qx, qz] of shore) {
    const dx = qx - px, dz = qz - pz, L = dx * dx + dz * dz || 1e-9, steps = Math.max(1, Math.ceil(Math.sqrt(L) / cell));
    for (let s = 0; s <= steps; s++) {
      const ci = Math.round((px + dx * s / steps - x0) / cell), cj = Math.round((pz + dz * s / steps - z0) / cell);
      for (let jj = Math.max(0, cj - 2); jj <= Math.min(h - 1, cj + 2); jj++) for (let ii = Math.max(0, ci - 2); ii <= Math.min(w - 1, ci + 2); ii++) {
        const X = x0 + ii * cell, Z = z0 + jj * cell, t = Math.max(0, Math.min(1, ((X - px) * dx + (Z - pz) * dz) / L));
        const ex = px + dx * t, ez = pz + dz * t, dd = (X - ex) ** 2 + (Z - ez) ** 2, k = jj * w + ii;
        if (dd < d2[k]) { d2[k] = dd; nx[k] = ex; nz[k] = ez; }
      }
    }
  }
  const relax = (k, X, Z, m) => {
    if (nx[m] > 1e8) return;
    const ex = X - nx[m], ez = Z - nz[m], dd = ex * ex + ez * ez;
    if (dd < d2[k]) { d2[k] = dd; nx[k] = nx[m]; nz[k] = nz[m]; }
  };
  for (let j = 0; j < h; j++) {
    const Z = z0 + j * cell;
    for (let i = 0; i < w; i++) {
      const k = j * w + i, X = x0 + i * cell;
      if (i) relax(k, X, Z, k - 1);
      if (j) { relax(k, X, Z, k - w); if (i) relax(k, X, Z, k - w - 1); if (i < w - 1) relax(k, X, Z, k - w + 1); }
    }
    for (let i = w - 2; i >= 0; i--) relax(j * w + i, x0 + i * cell, Z, j * w + i + 1);
  }
  for (let j = h - 1; j >= 0; j--) {
    const Z = z0 + j * cell;
    for (let i = w - 1; i >= 0; i--) {
      const k = j * w + i, X = x0 + i * cell;
      if (i < w - 1) relax(k, X, Z, k + 1);
      if (j < h - 1) { relax(k, X, Z, k + w); if (i) relax(k, X, Z, k + w - 1); if (i < w - 1) relax(k, X, Z, k + w + 1); }
    }
    for (let i = 1; i < w; i++) relax(j * w + i, x0 + i * cell, Z, j * w + i - 1);
  }
  for (let k = 0; k < n; k++) { const d = Math.min(LIMIT, Math.sqrt(d2[k])); d2[k] = inside[k] ? -d : d; }
  return d2;
}

/** The fine distances on one tile, with one row and column more than it has cells, so that neighbours meet. */
function tile(W, i, j) {
  const k = j * W.nw + i, X0 = W.box.x0 + i * TILE, Z0 = W.box.z0 + j * TILE, n = SPAN + 1, m = n + 2 * REST, rest = REST * CELL;
  const count = [...new Set([...(W.rows[j - 1] || []), ...W.rows[j], ...(W.rows[j + 1] || [])])], big = grid(count, W.near[k], X0 - rest, Z0 - rest, m, m, CELL), data = new Float32Array(n * n);
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const d = big[(b + REST) * m + a + REST]; data[b * n + a] = Math.abs(d) < 26 ? bite(X0 + a * CELL, Z0 + b * CELL, d) : d; }
  return (W.tiles[k] = data);
}
const blend = (f, k, w, a, b) => (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + w] * (1 - a) + f[k + w + 1] * a) * b;

export function shoreDist(x, z) {
  const W = worlds[worldAt(x).id]; if (!W) return LIMIT;
  let u = x - W.box.x0, v = z - W.box.z0; const U = W.nw * TILE - 0.01, V = W.nh * TILE - 0.01; u = u < 0 ? 0 : u > U ? U : u; v = v < 0 ? 0 : v > V ? V : v;
  const p = Math.min(u / FAR, W.fw - 1.001), q = Math.min(v / FAR, W.fh - 1.001), pi = p | 0, qi = q | 0, d = blend(W.far, qi * W.fw + pi, W.fw, p - pi, q - qi);
  if (d > NEAR || d < -NEAR) return d;
  const i = (u / TILE) | 0, j = (v / TILE) | 0, t = W.tiles[j * W.nw + i] || tile(W, i, j), a = (u - i * TILE) / CELL, b = (v - j * TILE) / CELL, ai = a | 0, bi = b | 0;
  return blend(t, bi * (SPAN + 1) + ai, SPAN + 1, a - ai, b - bi);
}
export const isLand = (x, z) => shoreDist(x, z) < 0;

/** Unit vector towards open water, written to `out` ({ x, z }). */
export function seaward(x, z, out, e = 6) {
  const gx = shoreDist(x + e, z) - shoreDist(x - e, z), gz = shoreDist(x, z + e) - shoreDist(x, z - e);
  const l = Math.hypot(gx, gz);
  if (l < 1e-5) { out.x = 0; out.z = 0; return out; }
  out.x = gx / l; out.z = gz / l; return out;
}
/** Walks along the field until shoreDist is about `want`. Returns { x, z, d }. */
export function snapToShore(x, z, want) {
  const g = { x: 0, z: 0 };
  for (let i = 0; i < 60; i++) {
    const d = shoreDist(x, z), err = want - d;
    if (Math.abs(err) < 0.6) break;
    seaward(x, z, g);
    if (!g.x && !g.z) { x += 5; z += 3; continue; }
    const s = Math.sign(err) * Math.min(Math.abs(err), 60) * 0.8;
    x += g.x * s; z += g.z * s;
  }
  return { x, z, d: shoreDist(x, z) };
}
/** True when the straight line a-b keeps at least `clear` units from land. */
export function clearWater(ax, az, bx, bz, clear = 14) {
  const L = Math.hypot(bx - ax, bz - az); let s = 0;
  while (s < L) {
    const d = shoreDist(ax + (bx - ax) * s / L, az + (bz - az) * s / L);
    if (d < clear) return false;
    s += Math.max(4, d - clear);
  }
  return true;
}
