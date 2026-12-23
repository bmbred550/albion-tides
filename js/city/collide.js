/** 2D collision: circles and turned boxes in a spatial hash, plus the walkable rectangles. */
const CELL = 8;
export function createCollider(solids, walk) {
  const grid = new Map(), key = (i, j) => i * 4096 + j;
  for (const s of solids) {
    const ov = s.over || 0; s.c = Math.cos(s.rot || 0); s.s = Math.sin(s.rot || 0);
    const ex = s.r ?? Math.abs(s.c) * (s.hw + ov) + Math.abs(s.s) * (s.hd + ov), ez = s.r ?? Math.abs(s.s) * (s.hw + ov) + Math.abs(s.c) * (s.hd + ov), P = 1;
    for (let i = Math.floor((s.x - ex - P) / CELL); i <= Math.floor((s.x + ex + P) / CELL); i++) for (let j = Math.floor((s.z - ez - P) / CELL); j <= Math.floor((s.z + ez + P) / CELL); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
  }
  const seen = new Set();
  const none = [], near = (x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || none;
  const inWalk = (x, z) => walk.some((w) => x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1);
  function clampWalk(x, z) {
    if (inWalk(x, z)) return [x, z];
    let b = null, bd = 1e9; for (const w of walk) { const cx = Math.min(w.x1, Math.max(w.x0, x)), cz = Math.min(w.z1, Math.max(w.z0, z)), d = (cx - x) ** 2 + (cz - z) ** 2; if (d < bd) { bd = d; b = [cx, cz]; } } return b;
  }
  /** Depth and direction of the deepest overlap of a circle with s, or null. */
  function push(s, x, z, r) {
    const dx = x - s.x, dz = z - s.z;
    if (s.r) { const d = Math.hypot(dx, dz), m = s.r + r; if (d >= m) return null; return d < 1e-5 ? [m, 0] : [dx / d * (m - d), dz / d * (m - d)]; }
    const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c, qx = Math.max(-s.hw, Math.min(s.hw, lx)), qz = Math.max(-s.hd, Math.min(s.hd, lz)); let nx = lx - qx, nz = lz - qz, px, pz; const d = Math.hypot(nx, nz);
    if (d > 1e-6) { if (d >= r) return null; px = nx / d * (r - d); pz = nz / d * (r - d); } else { const ox = s.hw - Math.abs(lx) + r, oz = s.hd - Math.abs(lz) + r; if (ox < oz) { px = Math.sign(lx || 1) * ox; pz = 0; } else { px = 0; pz = Math.sign(lz || 1) * oz; } }
    return [px * s.c + pz * s.s, -px * s.s + pz * s.c];
  }
  function blocked(x, z, r) { if (!inWalk(x, z)) return true; for (const s of near(x, z)) { const p = push(s, x, z, r); if (p && Math.hypot(p[0], p[1]) > 0.004) return true; } return false; }
  function resolve(x, z, r) {
    for (let n = 0; n < 6; n++) { let any = false; for (const s of near(x, z)) { const p = push(s, x, z, r); if (p) { x += p[0]; z += p[1]; any = true; } } const c = clampWalk(x, z); if (c[0] !== x || c[1] !== z) { [x, z] = c; any = true; } if (!any) break; }
    return [x, z];
  }
  return {
    blocked, resolve, solids,
    /** Moves in short steps and slides; never ends inside anything it did not start in. */
    move(x, z, dx, dz, r) {
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
      for (let i = 0; i < n; i++) { const q = resolve(x + dx / n, z + dz / n, r); if (!blocked(q[0], q[1], r) || blocked(x, z, r)) { [x, z] = q; } else break; }
      return [x, z];
    },
    /** Nearest open spot to a wished position. */
    free(x, z, r) { if (!blocked(x, z, r)) return [x, z]; for (let d = 0.4; d < 14; d += 0.4) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, q = x + Math.sin(a) * d, w = z + Math.cos(a) * d; if (!blocked(q, w, r)) return [q, w]; } return [x, z]; },
    /** Distance the camera may go from (x,y,z) along a unit direction before it meets a wall. */
    sweep(x, y, z, dx, dy, dz, max) {
      const pad = 0.34; let best = max, post = max; seen.clear();
      const slab = (s, grow) => {
        if (s.r) { const ox = x - s.x, oz = z - s.z, R = s.r + pad, a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - R * R; if (c < 0) return -1; const D = b * b - a * c; if (D < 0 || a < 1e-9) return null; const t = (-b - Math.sqrt(D)) / a; return t < 0 ? null : t; }
        const rx = x - s.x, rz = z - s.z, ox = rx * s.c - rz * s.s, oz = rx * s.s + rz * s.c, vx = dx * s.c - dz * s.s, vz = dx * s.s + dz * s.c, hx = s.hw + grow + pad, hz = s.hd + grow + pad; let t0 = -1e9, t1 = 1e9;
        for (const [o, v, h] of [[ox, vx, hx], [oz, vz, hz]]) { if (Math.abs(v) < 1e-9) { if (Math.abs(o) > h) return null; continue; } let a = (-h - o) / v, b = (h - o) / v; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
        if (t0 > t1 || t1 < 0) return null; return t0 < 0 ? -1 : t0;
      };
      const steps = Math.ceil(max / (CELL * 0.45));
      for (let i = 0; i <= steps; i++) for (const s of near(x + dx * max * i / steps, z + dz * max * i / steps)) {
        const high = s.cam || s.h; // cam: height of an awning over a low counter
        if (seen.has(s) || high < 1.6) continue; seen.add(s);
        let t = slab(s, s.over || 0); if (t === -1 && s.over) t = slab(s, 0); // standing under a jetty: test the wall itself
        if (t === null || t === -1 || t >= best) continue; if (y + dy * t > high) continue; if (s.r < 0.45) post = Math.min(post, t); else best = t;
      }
      if (post < best && best - post < 2.2) best = post; // a lamp post right before the lens; one further off hides next to nothing
      return Math.max(0.5, best - 0.06);
    },
  };
}
