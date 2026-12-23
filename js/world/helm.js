/**
 * The helmsman: knows the way home to London by water from anywhere on the chart. No three.js, imports in Node.
 *   const helm = createHelm(rocks)      rocks: [{ x, z, r }] standing in the water
 *   helm.ready()                        works the chart out (once, about a tenth of a second)
 *   helm.left(x, z)                     distance home by water in world units, Infinity when there is none
 *   helm.aim(x, z, out)                 a point ahead on the way home that can be steered for in a straight line
 */
import { getField, shoreDist } from './coast.js';
import { LONDON, toWorld } from '../core/geo.js';

const STEP = 2;                       // field cells in one step of the chart
const NEED = 5, ROOM = 34;            // least water, and the water a helmsman likes to have
const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

export function createHelm(rocks = []) {
  let far = null, next = null, w = 0, h = 0, x0 = 0, z0 = 0, cell = 1;
  const rockDist = (x, z) => { let d = 1e9; for (const r of rocks) d = Math.min(d, Math.hypot(x - r.x, z - r.z) - r.r); return d; };
  const depth = (x, z) => Math.min(shoreDist(x, z), rockDist(x, z));
  const at = (x, z) => { const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };

  function ready() {
    if (far) return;
    const f = getField(); cell = f.cell * STEP; x0 = f.x0; z0 = f.z0; w = Math.floor(f.w / STEP); h = Math.floor(f.h / STEP);
    const n = w * h, cost = new Float32Array(n); far = new Float32Array(n).fill(Infinity); next = new Int32Array(n).fill(-1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = f.data[j * STEP * f.w + i * STEP]; cost[j * w + i] = d < NEED ? 0 : 1 + 2.2 * Math.max(0, 1 - d / ROOM); }
    for (const r of rocks) { const R = Math.ceil((r.r + ROOM) / cell), ci = Math.round((r.x - x0) / cell), cj = Math.round((r.z - z0) / cell); for (let j = Math.max(0, cj - R); j <= Math.min(h - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(w - 1, ci + R); i++) { const d = Math.hypot(x0 + i * cell - r.x, z0 + j * cell - r.z) - r.r, k = j * w + i; if (d < NEED) cost[k] = 0; else if (cost[k] && d < ROOM) cost[k] = Math.max(cost[k], 1 + 2.2 * (1 - d / ROOM)); } }
    // Dijkstra outwards from London, with a ring of buckets for a queue
    const L = toWorld(LONDON.lon, LONDON.lat), RING = 64, WIDE = cell / 4, ring = Array.from({ length: RING }, () => []);
    const s = at(L.x, L.z); cost[s] ||= 1; far[s] = 0; ring[0].push(s); let left = 1;
    for (let b = 0; left > 0; b++) {
      const list = ring[b % RING];
      for (let q = 0; q < list.length; q++) {
        const k = list[q], d = far[k]; left--; if (Math.floor(d / WIDE) < b) continue; // reached by a shorter way already
        const i = k % w, j = (k / w) | 0;
        for (const [a, c, l] of STEPS) {
          const u = i + a, v = j + c; if (u < 0 || v < 0 || u >= w || v >= h) continue;
          const m = v * w + u; if (!cost[m] || (a && c && (!cost[j * w + u] || !cost[v * w + i]))) continue;
          const e = d + l * cell * (cost[k] + cost[m]) / 2; if (e < far[m] - 1e-3) { far[m] = e; next[m] = k; ring[Math.floor(e / WIDE) % RING].push(m); left++; }
        }
      }
      list.length = 0;
    }
  }
  /** The nearest square of the chart that leads home. */
  function start(x, z) {
    const k = at(x, z); if (k >= 0 && far[k] < Infinity) return k;
    const i0 = Math.round((x - x0) / cell), j0 = Math.round((z - z0) / cell); let best = -1, bd = 1e9;
    for (let r = 1; r < 9 && best < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = i0 + i, v = j0 + j; if (u < 0 || v < 0 || u >= w || v >= h) continue; const q = v * w + u, d = Math.hypot(i, j); if (far[q] < Infinity && d < bd) { bd = d; best = q; } }
    return best;
  }
  /** Can she sail straight from a to b with `clear` of water on both sides? */
  function open(ax, az, bx, bz, clear) { const L = Math.hypot(bx - ax, bz - az); for (let s = 0; s < L;) { const d = depth(ax + (bx - ax) * s / L, az + (bz - az) * s / L); if (d < clear) return false; s += Math.max(3, d - clear); } return true; }
  return {
    ready, depth,
    left(x, z) { ready(); const k = start(x, z); return k < 0 ? Infinity : far[k]; },
    aim(x, z, out = {}) {
      ready(); let k = start(x, z); if (k < 0) return null;
      const here = depth(x, z), clear = Math.min(16, Math.max(3.5, here * 0.7)); let bx = x0 + (k % w) * cell, bz = z0 + ((k / w) | 0) * cell;
      for (let i = 0; i < 40 && next[k] >= 0; i++) { k = next[k]; const x1 = x0 + (k % w) * cell, z1 = z0 + ((k / w) | 0) * cell; if (i > 1 && !open(x, z, x1, z1, clear)) break; bx = x1; bz = z1; }
      if (next[k] < 0) { const L = toWorld(LONDON.lon, LONDON.lat); if (open(x, z, L.x, L.z, 3)) { bx = L.x; bz = L.z; } }
      out.x = bx; out.z = bz; return out;
    },
  };
}
