/**
 * The helmsman: knows the way by water to any place in his world. No three.js, imports in Node.
 *   const helm = createHelm(rocks, world)   rocks: [{ x, z, r }] standing in the water; world: one of WORLDS, Europe if left out. Its ways (./ways.js) must be loaded
 *   const way = helm.to(x, z, ship)     a way to the sailable water nearest to that point
 *   way.x, way.z                        that water
 *   way.left(x, z)                      how far it still is: distance, more in narrow water, less where she runs fast (swift in CHARTS); Infinity when there is no way
 *   way.aim(x, z, out)                  a point ahead that can be steered for in a straight line
 *   way.path(x, z)                      { points: [[x, z], ...], length } for the chart
 *   helm.home                           the way to the first harbour of that world
 *   helm.rocks(list)                    other rocks from now on. true when a way that was worked out before may run into one
 */
import { shoreDist } from './coast.js';
import { getWays, roomOf, cornerX, cornerZ, haste, barred, STEP, NEED } from './ways.js';
import { WORLDS, toWorld, chartAt } from '../core/geo.js';

const ROOM = 34;                      // the water a helmsman likes to have
const LIE = 11;                       // the water she likes to lie in when she gets there
const STEPS = [[1, 0, 1, 0, 1], [-1, 0, 1, 0, 0], [0, 1, 1, 1, 1], [0, -1, 1, 1, 0], [1, 1, 1.4142, 2, 1], [-1, -1, 1.4142, 2, 0], [-1, 1, 1.4142, 3, 1], [1, -1, 1.4142, 3, 0]]; // dx, dz, length, bit of the link, whose link it is
const BLOCK = 24;                     // squares to a side for which the waters are looked up once
const speeds = {};                    // by world: how swift the waters are, for each block

export function createHelm(rocks = [], sea = WORLDS.europe) {
  const world = sea.world || sea, L = toWorld(world.port.lon, world.port.lat), cell = STEP;
  let W = null, w = 0, h = 0, x0 = 0, z0 = 0, home = null, last = null, wet = null, bw = 0; const stones = new Map();   // square -> water left between the rocks
  const rockDist = (x, z) => { let d = 1e9; for (const r of rocks) d = Math.min(d, Math.hypot(x - r.x, z - r.z) - r.r); return d; };
  const depth = (x, z) => Math.min(shoreDist(x, z), rockDist(x, z));
  const at = (x, z) => { const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
  const px = (k) => x0 + (k % w) * cell + (W.deep[k] ? cornerX(W.deep[k]) : 0), pz = (k) => z0 + ((k / w) | 0) * cell + (W.deep[k] ? cornerZ(W.deep[k]) : 0);

  function chart() {
    if (W) return; W = getWays(world.id); ({ w, h, x0, z0 } = W); bw = Math.ceil(w / BLOCK); wet = speeds[world.id] ||= new Float32Array(bw * Math.ceil(h / BLOCK)); mark();
  }
  function mark() { stones.clear(); for (const r of rocks) { const R = Math.ceil((r.r + ROOM) / cell), ci = Math.round((r.x - x0) / cell), cj = Math.round((r.z - z0) / cell); for (let j = Math.max(0, cj - R); j <= Math.min(h - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(w - 1, ci + R); i++) { const k = j * w + i, d = Math.hypot(px(k) - r.x, pz(k) - r.z) - r.r; if (d < ROOM) stones.set(k, Math.min(d, stones.get(k) ?? 1e9)); } } }
  /** What each unit of the way through a square costs: 1 in open water, more near a shore, less where she runs fast, 0 where she cannot go. */
  function cost(k) {
    const v = W.deep[k]; if (!v) return 0; let d = roomOf(v); if (stones.size && stones.has(k)) { d = Math.min(d, stones.get(k)); if (d < NEED) return 0; }
    if (d < ROOM) return 1 + 2.2 * (1 - d / ROOM); if (d < 90) return 1;
    const i = k % w, j = (k / w) | 0, b = ((j / BLOCK) | 0) * bw + ((i / BLOCK) | 0), s = wet[b] ||= chartAt(x0 + (((i / BLOCK) | 0) + 0.5) * BLOCK * cell, z0 + (((j / BLOCK) | 0) + 0.5) * BLOCK * cell).swift || 1;
    return 1 / haste(s, d);
  }
  /** Dijkstra outwards from one square, with a ring of buckets for a queue. With `from` it stops a good way past that square. */
  function flood(s, from = -1) {
    const n = w * h, far = new Float32Array(n).fill(Infinity), next = new Int32Array(n).fill(-1), RING = 256, WIDE = cell / 6, ring = Array.from({ length: RING }, () => []), { link } = W;
    far[s] = 0; ring[0].push(s); let left = 1;
    for (let b = 0, end = Infinity; left > 0 && b * WIDE < end; b++) {
      if (from >= 0 && end === Infinity && far[from] < b * WIDE) end = far[from] * 1.05 + 300;
      const list = ring[b % RING];
      for (let q = 0; q < list.length; q++) {
        const k = list[q], d = far[k]; left--; if (Math.floor(d / WIDE) < b) continue; // reached by a shorter way already
        const i = k % w, c = cost(k);
        for (const [a, e, l, bit, mine] of STEPS) {
          const u = i + a, m = k + e * w + a; if (u < 0 || u >= w || m < 0 || m >= n || !(link[mine ? k : m] >> bit & 1)) continue;
          const o = cost(m); if (!o) continue; const f = d + l * cell * (c + o) / 2; if (f < far[m] - 1e-3) { far[m] = f; next[m] = k; ring[Math.floor(f / WIDE) % RING].push(m); left++; }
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
    const start = (x, z) => { const look = () => { const k = at(x, z); return k >= 0 && far[k] < Infinity ? k : near(x, z, 6, (q) => (far[q] < Infinity ? 0 : Infinity)); }, k = look(); if (k >= 0 || whole) return k; ({ far, next, whole } = flood(s)); return look(); };
    return { x: gx, z: gz, square: s, far,
      left(x, z) { const k = start(x, z); return k < 0 ? Infinity : far[k]; },
      aim(x, z, out = {}) {
        let k = start(x, z); if (k < 0) return null;
        const clear = Math.min(16, Math.max(3.5, depth(x, z) * 0.7)); let bx = px(k), bz = pz(k);
        for (let i = 0; i < 24 && next[k] >= 0; i++) { k = next[k]; const x1 = px(k), z1 = pz(k); if (i > 1 && !open(x, z, x1, z1, clear)) break; bx = x1; bz = z1; }
        if (next[k] < 0 && open(x, z, gx, gz, 3)) { bx = gx; bz = gz; }
        out.x = bx; out.z = bz; return out;
      },
      path(x, z) {
        let k = start(x, z), a = [x, z]; if (k < 0) return null; const length = far[k], points = [a];
        for (let i = 0; k >= 0 && i < 20000; i++) { const b = [px(k), pz(k)]; if (i % 3 === 0) points.push(b); k = next[k]; }
        points.push([gx, gz]); return { points, length };
      },
    };
  }
  const helm = {
    ready() { chart(); }, depth,
    get home() { if (!home) { chart(); const s = near(L.x, L.z, 8, (q) => (cost(q) ? 0 : Infinity)); home = wayTo(s, L.x, L.z); } return home; },
    rocks(list) { rocks = list; if (!W) return false; mark(); const old = last; last = null; home = null; return !!old; },
    /** Any point will do, on land too: she goes to the nearest water she can lie in. from: { x, z } of the ship, which saves time. */
    to(x, z, from) {
      chart(); const s = near(x, z, 80, (q) => (cost(q) ? Math.max(0, LIE - depth(px(q), pz(q))) * 0.18 : Infinity)); if (s < 0) return null;
      if (Math.hypot(x - L.x, z - L.z) < cell) return helm.home; if (last?.square === s && Math.hypot(last.goal.x - x, last.goal.z - z) < 4) return last; let start = from ? at(from.x, from.z) : -1; if (start >= 0 && !cost(start)) start = near(from.x, from.z, 6, (q) => (cost(q) ? 0 : Infinity));
      // from the middle of that square on, straight towards the place, as far as she has enough water
      let gx = px(s), gz = pz(s); const D = Math.hypot(x - gx, z - gz), ux = (x - gx) / D, uz = (z - gz) / D; for (let d = 4; d <= Math.min(D, 60); d += 4) { if (depth(px(s) + ux * d, pz(s) + uz * d) < 7 || (world.id === 'europe' && barred(px(s) + ux * d, pz(s) + uz * d))) break; gx = px(s) + ux * d; gz = pz(s) + uz * d; } if (Math.hypot(x - gx, z - gz) < 4.1 && depth(x, z) >= LIE) { gx = x; gz = z; }
      last = wayTo(s, gx, gz, start); last.goal = { x, z }; return last;
    },
  };
  return helm;
}
