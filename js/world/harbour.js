import { finishTown } from './waterfront.js';
/**
 * A town as it looks from the sea, from a short description, on whatever coast it stands: the houses follow the shore and look at the water.
 * townView({ seed, reach, houses, deep, high, walls, roofs, shape: 'gable' | 'side' | 'steps' | 'flat', size: [width, depth, height], churches: [[along, inland, stone, roof, spire, size]],
 *   castle: [along, inland, colour, size], quay: 'stone' | 'wood', cranes, boats, extras(k, at, r) })(material, harbour) => { mesh }
 * along: units to the right as one looks at the town from the water. inland: units from the water's edge.
 */
import * as THREE from 'three';
import { toWorld } from '../core/geo.js';
import { shoreDist } from './coast.js';
import { groundHeight } from './land.js';
import { Kit } from './kit.js';
import { rng } from './noise.js';
import { boat, crane, castle } from './towns.js';

const WOOD = '#5a4028';
/** One house, front at +z. */
export function hut(k, shape, w, h, d, wall, tile) {
  k.box(0, -3, 0, w, h + 3, d, wall); const rh = w * 0.72;
  if (shape === 'flat') { for (const e of [-1, 1]) { k.box(e * (w / 2 - 0.1), h, 0, 0.2, 0.45, d, wall); k.box(0, h, e * (d / 2 - 0.1), w, 0.45, 0.2, wall); } k.box(0, h - 0.05, 0, w - 0.3, 0.1, d - 0.3, tile); }
  else if (shape === 'side') k.roof(0, h, 0, w, d * 0.55, d, tile, wall, 0.12);
  else { const a = w / 2 + 0.12, b = d / 2 + 0.1; k.quad([a, h - 0.1, b], [a, h - 0.1, -b], [0, h + rh, -b], [0, h + rh, b], tile); k.quad([-a, h - 0.1, -b], [-a, h - 0.1, b], [0, h + rh, b], [0, h + rh, -b], tile, -0.05); k.tri([-w / 2, h, d / 2], [w / 2, h, d / 2], [0, h + rh, d / 2], wall); k.tri([w / 2, h, -d / 2], [-w / 2, h, -d / 2], [0, h + rh, -d / 2], wall); if (shape === 'steps') for (let i = 0; i < 4; i++) k.box(0, h + i * w * 0.2, d / 2 + 0.05, w * (1.02 - i * 0.26), w * 0.21, 0.24, wall); }
  for (let y = 0.5; y < h - 0.5; y += 1.4) for (const x of [-w * 0.24, w * 0.24]) k.window(x, y, d / 2 + 0.02, w * 0.2, 0.7);
}
export const townView = (o) => (material, harbour) => {
  const k = new Kit(), r = rng(o.seed || 7), H = toWorld(harbour.lon, harbour.lat), taken = [], pick = (a) => a[(r() * a.length) | 0], depth = (x, z) => shoreDist(x, z), ground = (x, z) => Math.max(0.6, groundHeight(x, z)), [W, D, T] = o.size || [2.6, 4, 4];
  const free = (x, z, q) => taken.every((t) => (t[0] - x) ** 2 + (t[1] - z) ** 2 > (t[2] + q) ** 2), take = (x, z, q) => taken.push([x, z, q]);
  // the side that the town is on: where land is nearest (o.look turns it by hand, in radians clockwise from north)
  let look = o.look ?? 0, near = Infinity; if (o.look == null) for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832; for (let d = 4; d < 130; d += 2) if (depth(H.x + Math.sin(a) * d, H.z - Math.cos(a) * d) < -5) { if (d < near) { near = d; look = a; } break; } }
  const fx = Math.sin(look), fz = -Math.cos(look), rx = -fz, rz = fx;
  /** From (along, inland) to the world: walks in from the water to the shore, then on. */
  // The Venice berth lies across the lagoon. Start beyond the sandbars.
  const [start, limit] = o.shoreRange ?? [0, 140];
  const at = (u, v) => { let d = start; while (depth(H.x + rx * u + fx * d, H.z + rz * u + fz * d) > 0 && d < limit) d += 0.5; return { x: H.x + rx * u + fx * (d + v), z: H.z + rz * u + fz * (d + v), ok: d < limit }; };
  const sea = (x, z) => { const e = 3, gx = depth(x + e, z) - depth(x - e, z), gz = depth(x, z + e) - depth(x, z - e); return Math.hypot(gx, gz) < 0.2 ? Math.atan2(-fx, -fz) : Math.atan2(gx, gz); }, put = (p, ry = sea(p.x, p.z), s = 1) => k.at(p.x, ground(p.x, p.z), p.z, ry, s);

  if (o.castle) { const [u, v, c, s = 1] = o.castle, p = at(u, v); put(p, 0.2, s); castle(k, c, r); take(p.x, p.z, 13 * s); }
  for (const [u, v, stone, roof, spire = true, s = 1] of o.churches || []) { const p = at(u, v); put(p, 1.2 + r() * 0.6, s); k.church(stone, roof, spire, 1); take(p.x, p.z, 6 * s); }
  o.extras?.(k, { at, put, free, take, sea, H, depth, ground }, r);
  const reach = o.reach || 62; let left = o.houses ?? 90; for (let row = 0; row < 9 && left > 0; row++) for (let u = -reach; u < reach && left > 0; u += W + 0.2 + r() * 0.6) {
    const p = at(u, 5.5 + row * (D + 2.4) + r()); if (!p.ok || Math.abs(u) > reach - row * 6 || r() < 0.05 + row * 0.05) continue; if (depth(p.x, p.z) > -3.2 || depth(p.x, p.z) < -(o.deep || 52) || ground(p.x, p.z) > (o.high || 17) || !free(p.x, p.z, W * 0.62)) continue;
    put(p, sea(p.x, p.z) + (r() - 0.5) * 0.08); hut(k, o.shape || 'gable', W * (0.85 + r() * 0.3), T * (0.75 + r() * 0.55) - row * 0.12, D, pick(o.walls), pick(o.roofs)); take(p.x, p.z, W * 0.55); left--;
  }
  for (let u = -(o.quayLength || 34); u <= (o.quayLength || 34); u += 4) { const p = at(u, 0.6); if (!p.ok) continue; const ry = sea(p.x, p.z); k.at(p.x, 0, p.z, ry); if (o.quay === 'wood') { k.box(0, 1, 0.4, 4.3, 0.4, 3.4, '#8f744f', 1, true); for (const e of [-1.6, 1.6]) k.box(e, -4, 1.8, 0.35, 6.2, 0.35, WOOD); } else { k.box(0, -4, 0, 4.3, 5.5, 2.2, o.stone || '#8a8474'); k.box(0, 0, 1.2, 0.3, 2.4, 0.3, WOOD); } }
  for (const u of o.cranes || [-14, 15]) { const p = at(u, 0.4); if (p.ok) crane(k, p.x, 1.4, p.z, sea(p.x, p.z)); }
  for (const [u, off, s = 1.4, mast = 1] of o.boats || [[-26, 5], [-19, 6, 1.1, 0], [21, 5, 1.6], [28, 6, 1.1, 0], [36, 5]]) { const p = at(u, -off); if (p.ok && depth(p.x, p.z) > 2) boat(k, p.x, 0.1, p.z, sea(p.x, p.z) + 1.4 + r() * 0.4, s, !!mast); }
  return finishTown(k, material, harbour.id);
};
