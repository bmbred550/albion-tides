/**
 * The helmsman: knows the way by water to any place on the chart. No three.js, imports in Node.
 *   const helm = createHelm(rocks, chart)   rocks: [{ x, z, r }] standing in the water; chart: one of CHARTS, England if left out
 *   const way = helm.to(x, z, ship)     a way to the sailable water nearest to that point (a tenth of a second the first time)
 *   way.x, way.z                        that water
 *   way.left(x, z)                      distance still to sail, weighed by how narrow the water is; Infinity when there is no way
 *   way.aim(x, z, out)                  a point ahead that can be steered for in a straight line
 *   way.path(x, z)                      { points: [[x, z], ...], length } for the chart
 *   helm.home                           the way to the harbour of that chart; helm.ready() works it out before it is asked for
 */
import { getField, shoreDist } from './coast.js';
import { CHARTS, toWorld } from '../core/geo.js';

const STEP = 2;                       // field cells in one step of the chart
const NEED = 5, ROOM = 34;            // least water, and the water a helmsman likes to have
const LIE = 11;                       // the water she likes to lie in when she gets there
const BRIDGE = { x0: 890, x1: 1016, r: 45 };   // London Bridge: nothing with a mast goes above it
const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

export function createHelm(rocks = [], sea = CHARTS.home) {
  const L = toWorld(sea.port.lon, sea.port.lat);
  let cost = null, w = 0, h = 0, x0 = 0, z0 = 0, cell = 1, home = null, last = null;
  const rockDist = (x, z) => { let d = 1e9; for (const r of rocks) d = Math.min(d, Math.hypot(x - r.x, z - r.z) - r.r); return d; };
  const depth = (x, z) => Math.min(shoreDist(x, z), rockDist(x, z));
  const at = (x, z) => { const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
  const px = (k) => x0 + (k % w) * cell, pz = (k) => z0 + ((k / w) | 0) * cell;

  /** What a step through each square costs: 1 in open water, more near a shore, 0 where she cannot go. */
  function chart() {
    if (cost) return;
    const f = getField(sea.id); cell = f.cell * STEP; x0 = f.x0; z0 = f.z0; w = Math.floor(f.w / STEP); h = Math.floor(f.h / STEP); cost = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = f.data[j * STEP * f.w + i * STEP], k = j * w + i, x = px(k); cost[k] = d < NEED || (sea.id === 'home' && x > BRIDGE.x0 && x < BRIDGE.x1 && Math.abs(pz(k) - L.z) < BRIDGE.r) ? 0 : 1 + 2.2 * Math.max(0, 1 - d / ROOM); }
    for (const r of rocks) { const R = Math.ceil((r.r + ROOM) / cell), ci = Math.round((r.x - x0) / cell), cj = Math.round((r.z - z0) / cell); for (let j = Math.max(0, cj - R); j <= Math.min(h - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(w - 1, ci + R); i++) { const d = Math.hypot(x0 + i * cell - r.x, z0 + j * cell - r.z) - r.r, k = j * w + i; if (d < NEED) cost[k] = 0; else if (cost[k] && d < ROOM) cost[k] = Math.max(cost[k], 1 + 2.2 * (1 - d / ROOM)); } }
    cost[at(L.x, L.z)] ||= 1;
  }
  /** Dijkstra outwards from one square, with a ring of buckets for a queue. With `from` it stops a good way past that square. */
  function flood(s, from = -1) {
    const n = w * h, far = new Float32Array(n).fill(Infinity), next = new Int32Array(n).fill(-1), RING = 64, WIDE = cell / 4, ring = Array.from({ length: RING }, () => []);
    far[s] = 0; ring[0].push(s); let left = 1;
    for (let b = 0, end = Infinity; left > 0 && b * WIDE < end; b++) {
      if (from >= 0 && end === Infinity && far[from] < b * WIDE) end = far[from] * 1.25 + 400;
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
    return { far, next, whole: left <= 0 };
  }
  /** The best square within `reach` steps: by distance and whatever else `score` minds. Skips squares for which it says Infinity. */
  function near(x, z, reach, score) {
    const i0 = Math.round((x - x0) / cell), j0 = Math.round((z - z0) / cell); let best = -1, bd = Infinity;
    for (let r = 0; r <= reach && r <= bd; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r || 1) { const u = i0 + i, v = j0 + j; if (u < 0 || v < 0 || u >= w || v >= h) continue; const q = v * w + u, d = Math.hypot(i, j) + score(q); if (d < bd) { bd = d; best = q; } }
    return best;
  }
  /** Can she sail straight from a to b with `clear` of water on both sides? */
  function open(ax, az, bx, bz, clear) { const D = Math.hypot(bx - ax, bz - az); for (let s = 0; s < D;) { const d = depth(ax + (bx - ax) * s / D, az + (bz - az) * s / D); if (d < clear) return false; s += Math.max(3, d - clear); } return true; }

  function wayTo(s, gx, gz, from) {
    let { far, next, whole } = flood(s, from);
    const start = (x, z) => { const look = () => { const k = at(x, z); return k >= 0 && far[k] < Infinity ? k : near(x, z, 9, (q) => (far[q] < Infinity ? 0 : Infinity)); }, k = look(); if (k >= 0 || whole) return k; ({ far, next, whole } = flood(s)); return look(); };
    return { x: gx, z: gz, square: s, far,
      left(x, z) { const k = start(x, z); return k < 0 ? Infinity : far[k]; },
      aim(x, z, out = {}) {
        let k = start(x, z); if (k < 0) return null;
        const clear = Math.min(16, Math.max(3.5, depth(x, z) * 0.7)); let bx = px(k), bz = pz(k);
        for (let i = 0; i < 40 && next[k] >= 0; i++) { k = next[k]; const x1 = px(k), z1 = pz(k); if (i > 1 && !open(x, z, x1, z1, clear)) break; bx = x1; bz = z1; }
        if (next[k] < 0 && open(x, z, gx, gz, 3)) { bx = gx; bz = gz; }
        out.x = bx; out.z = bz; return out;
      },
      path(x, z) {
        let k = start(x, z), length = 0, a = [x, z]; if (k < 0) return null; const points = [a];
        for (let i = 0; k >= 0 && i < 9000; i++) { const b = [px(k), pz(k)]; length += Math.hypot(b[0] - a[0], b[1] - a[1]); if (i % 4 === 0) points.push(b); a = b; k = next[k]; }
        points.push([gx, gz]); return { points, length };
      },
    };
  }
  const helm = {
    ready() { helm.home; }, depth,
    get home() { if (!home) { chart(); home = wayTo(at(L.x, L.z), L.x, L.z); } return home; },
    /** Distances from one place to any other: reach(x, z) returns (x, z) => distance, Infinity when there is no way. */
    reach(x, z) { chart(); let s = at(x, z); if (s < 0 || !cost[s]) s = near(x, z, 40, (q) => (cost[q] ? 0 : Infinity)); if (s < 0) return () => Infinity; const { far } = flood(s); return (u, v) => { let k = at(u, v); if (k < 0 || far[k] === Infinity) k = near(u, v, 40, (q) => (far[q] < Infinity ? 0 : Infinity)); return k < 0 ? Infinity : far[k]; }; },
    /** Any point will do, on land too: she goes to the nearest water she can lie in. from: { x, z } of the ship, which saves time. */
    to(x, z, from) {
      const H = helm.home, s = near(x, z, 160, (q) => { if (H.far[q] === Infinity) return Infinity; return Math.max(0, LIE - depth(px(q), pz(q))) * 0.35; }); if (s < 0) return null;
      if (s === H.square) return H; if (last?.square === s) return last;
      const f = from ? at(from.x, from.z) : -1, start = f >= 0 && H.far[f] < Infinity ? f : -1;
      return (last = at(x, z) === s && depth(x, z) >= LIE ? wayTo(s, x, z, start) : wayTo(s, px(s), pz(s), start));
    },
  };
  return helm;
}
