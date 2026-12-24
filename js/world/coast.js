/**
 * Coastline data and the signed shore-distance field used by everything at sea:
 * collision, foam, shallows, terrain, steering. No three.js, imports in Node.
 *   await loadCoast()        fetches the coast of England once (pass the parsed JSON to skip the fetch)
 *   await loadCoast(null, 'indies')   the same for another chart (CHARTS in ../core/geo.js)
 *   getCoastPolygons(id)     [[[x, z], ...], ...] in world units, land outer rings
 *   shoreDist(x, z)          distance to the shore: > 0 on water, < 0 on land (world units)
 */
import { CHARTS, chartAt, toWorld } from '../core/geo.js';

const CELL = 6;
const LIMIT = 900;                 // distances are only meaningful up to this far from a shore
/** Water widened for ships at full sail (bends of the Thames): shore points inside a disc move out to its rim. [x, z, radius] */
const EASE = { home: [[1266, 1163, 27], [1246, 1146, 20], [1290, 1143, 17]] };
const polygons = {}, fields = {}, loading = {};

export async function loadCoast(json, id = 'home') {
  if (fields[id]) return polygons[id];
  loading[id] ||= (async () => {
    json ||= await (await fetch(new URL(`../../data/${CHARTS[id].coast}`, import.meta.url))).json();
    polygons[id] = json.polys.map((flat) => {
      const ring = []; let a = 0, b = 0;
      for (let i = 0; i < flat.length; i += 2) {
        a += flat[i]; b += flat[i + 1];
        const p = toWorld(a * json.q, b * json.q, CHARTS[id]);
        for (const [x, z, r] of EASE[id] || []) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r) { const k = r / (d || 1); p.x = x + dx * k; p.z = z + dz * k; } }
        ring.push([p.x, p.z]);
      }
      return ring;
    });
    fields[id] = buildField(polygons[id], CHARTS[id]);
    return polygons[id];
  })();
  return loading[id];
}
export const getCoastPolygons = (id = 'home') => polygons[id] || [];
/** { data: Float32Array, w, h, x0, z0, cell } */
export const getField = (id = 'home') => fields[id] || null;

function buildField(polys, chart) {
  const B = chart.bounds, a = toWorld(B.west - 0.68, B.north + 0.48, chart), b = toWorld(B.east + 0.68, B.south - 0.48, chart);
  const w = Math.ceil((b.x - a.x) / CELL), h = Math.ceil((b.z - a.z) / CELL);
  const x0 = a.x, z0 = a.z, n = w * h;
  // 1. inside mask by scanline
  const inside = new Uint8Array(n);
  const rows = Array.from({ length: h }, () => []);
  for (const ring of polys) {
    for (const r of rows) r.length = 0;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length];
      const [t, u] = p[1] < q[1] ? [p, q] : [q, p];
      if (t[1] === u[1]) continue;
      const j0 = Math.max(0, Math.ceil((t[1] - z0) / CELL)), j1 = Math.min(h - 1, Math.ceil((u[1] - z0) / CELL) - 1);
      const m = (u[0] - t[0]) / (u[1] - t[1]);
      for (let j = j0; j <= j1; j++) rows[j].push(t[0] + (z0 + j * CELL - t[1]) * m);
    }
    for (let j = 0; j < h; j++) {
      const xs = rows[j]; if (!xs.length) continue;
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] - x0) / CELL)), i1 = Math.min(w - 1, Math.floor((xs[k + 1] - x0) / CELL));
        if (i1 >= i0) inside.fill(1, j * w + i0, j * w + i1 + 1);
      }
    }
  }
  // 2. exact nearest shore point in a narrow band, then propagated outwards (8SSED)
  const nx = new Float32Array(n).fill(1e9), nz = new Float32Array(n).fill(1e9), d2 = new Float32Array(n).fill(1e18);
  const minX = x0 + CELL, maxX = x0 + (w - 1) * CELL, minZ = z0 + CELL, maxZ = z0 + (h - 1) * CELL;
  const border = (p, q) => (p[0] < minX && q[0] < minX) || (p[0] > maxX && q[0] > maxX) || (p[1] < minZ && q[1] < minZ) || (p[1] > maxZ && q[1] > maxZ);
  for (const ring of polys) for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    if (border(p, q)) continue;                            // the clip rectangle is not a shore
    const dx = q[0] - p[0], dz = q[1] - p[1], L = dx * dx + dz * dz || 1e-9, len = Math.sqrt(L);
    const steps = Math.max(1, Math.ceil(len / CELL));
    for (let s = 0; s <= steps; s++) {
      const ci = Math.round((p[0] + dx * s / steps - x0) / CELL), cj = Math.round((p[1] + dz * s / steps - z0) / CELL);
      for (let jj = Math.max(0, cj - 2); jj <= Math.min(h - 1, cj + 2); jj++) for (let ii = Math.max(0, ci - 2); ii <= Math.min(w - 1, ci + 2); ii++) {
        const X = x0 + ii * CELL, Z = z0 + jj * CELL;
        const t = Math.max(0, Math.min(1, ((X - p[0]) * dx + (Z - p[1]) * dz) / L));
        const ex = p[0] + dx * t, ez = p[1] + dz * t, dd = (X - ex) ** 2 + (Z - ez) ** 2, k = jj * w + ii;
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
    const Z = z0 + j * CELL;
    for (let i = 0; i < w; i++) {
      const k = j * w + i, X = x0 + i * CELL;
      if (i) relax(k, X, Z, k - 1);
      if (j) { relax(k, X, Z, k - w); if (i) relax(k, X, Z, k - w - 1); if (i < w - 1) relax(k, X, Z, k - w + 1); }
    }
    for (let i = w - 2; i >= 0; i--) relax(j * w + i, x0 + i * CELL, Z, j * w + i + 1);
  }
  for (let j = h - 1; j >= 0; j--) {
    const Z = z0 + j * CELL;
    for (let i = w - 1; i >= 0; i--) {
      const k = j * w + i, X = x0 + i * CELL;
      if (i < w - 1) relax(k, X, Z, k + 1);
      if (j < h - 1) { relax(k, X, Z, k + w); if (i) relax(k, X, Z, k + w - 1); if (i < w - 1) relax(k, X, Z, k + w + 1); }
    }
    for (let i = 1; i < w; i++) relax(j * w + i, x0 + i * CELL, Z, j * w + i - 1);
  }
  const data = d2;                                         // reuse the buffer
  for (let k = 0; k < n; k++) { const d = Math.min(LIMIT, Math.sqrt(data[k])); data[k] = inside[k] ? -d : d; }
  return { data, w, h, x0, z0, cell: CELL };
}

export function shoreDist(x, z) {
  const f = fields[chartAt(x).id]; if (!f) return LIMIT;
  let u = (x - f.x0) / CELL, v = (z - f.z0) / CELL;
  u = u < 0 ? 0 : u > f.w - 1.001 ? f.w - 1.001 : u; v = v < 0 ? 0 : v > f.h - 1.001 ? f.h - 1.001 : v;
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * f.w + i, d = f.data;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + f.w] * (1 - a) + d[k + f.w + 1] * a) * b;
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
