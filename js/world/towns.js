/** London at the head of the Thames and the closed ports around the coast. */
import * as THREE from 'three';
import { toWorld, LONDON } from '../core/geo.js';
import { shoreDist, seaward, snapToShore } from './coast.js';
import { groundHeight } from './land.js';
import { Kit, WALLS, ROOFS } from './kit.js';
import { drawPlant } from '../gfx/vegetation.js';
import { rng, hashStr } from './noise.js';

export const PORTS = [
  { id: 'bristol', name: 'Bristol', lon: -2.76, lat: 51.5, size: 1.2, why: 'The Merchant Venturers have shut the river to strangers.' },
  { id: 'plymouth', name: 'Plymouth', lon: -4.14, lat: 50.35, size: 1.1, why: 'The Sound is full of the Queen\'s ships and the pilots wave you off.' },
  { id: 'portsmouth', name: 'Portsmouth', lon: -1.1, lat: 50.79, size: 1.1, wall: true, why: 'The chain is up across the harbour mouth.' },
  { id: 'dover', name: 'Dover', lon: 1.33, lat: 51.12, size: 0.8, castle: true, why: 'The harbour is silted up again and nobody will say whose fault it is.' },
  { id: 'hull', name: 'Hull', lon: -0.3, lat: 53.73, size: 1, why: 'Fever in the town. A yellow flag flies on the quay.' },
  { id: 'newcastle', name: 'Newcastle', lon: -1.42, lat: 55.01, size: 1.1, why: 'The keelmen are in dispute. Not a coal is moving.' },
  { id: 'yarmouth', name: 'Yarmouth, the port of Norwich', lon: 1.73, lat: 52.6, size: 1, why: 'The herring fleet has filled every berth.' },
  { id: 'harwich', name: 'Harwich', lon: 1.27, lat: 51.94, size: 0.7, why: 'The harbour master wants papers you do not have.' },
  { id: 'falmouth', name: 'Penryn', lon: -5.06, lat: 50.16, size: 0.7, why: 'The townsfolk take you for a pirate, or for competition.' },
  { id: 'southampton', name: 'Southampton', lon: -1.4, lat: 50.86, size: 0.9, wall: true, why: 'The Water Gate is shut.' },
  { id: 'chester', name: 'Chester', lon: -3.12, lat: 53.32, size: 0.8, why: 'The Dee has silted and the quay stands in a meadow.' },
  { id: 'calais', name: 'Calais', lon: 1.86, lat: 50.96, size: 1, wall: true, why: 'The French hold it now, and they remember.' },
  { id: 'dublin', name: 'Dublin', lon: -6.18, lat: 53.35, size: 1, why: 'No pilot will take you over the bar.' },
];
/** Small boat, bow towards +z */
export function boat(k, x, y, z, ry, s = 1, mast = false) {
  k.at(x, y, z, ry, s); const c = '#6b4a2e';
  const P = [[-1.6, 0.5], [-0.8, 0.72], [0.4, 0.68], [1.3, 0.36], [1.9, 0.03]];
  for (let i = 0; i < 4; i++) for (const e of [1, -1]) { const a = P[i], b = P[i + 1]; const q = [[a[1] * e, 0.55, a[0]], [b[1] * e, 0.55, b[0]], [b[1] * 0.4 * e, -0.25, b[0]], [a[1] * 0.4 * e, -0.25, a[0]]]; if (e < 0) q.reverse(); k.quad(q[1], q[0], q[3], q[2], c); }
  k.quad([-0.5, 0.55, -1.6], [0.5, 0.55, -1.6], [0.2, -0.25, -1.6], [-0.2, -0.25, -1.6], c); k.box(0, 0.15, 0, 1.1, 0.06, 2.4, '#a07c50'); k.box(0, 0.3, 0.1, 1.2, 0.08, 0.25, '#4d3420');
  if (mast) { k.cyl(0, 0.2, 0.3, 0.07, 0.04, 5, '#5a3f28', 5); k.box(0, 3.1, 0.3, 0.2, 0.2, 2.4, '#cbbd9a'); }
}
export function crane(k, x, y, z, ry) { k.at(x, y, z, ry); k.box(0, 0, 0, 1.8, 2.2, 1.8, '#7a5a3a'); k.roof(0, 2.2, 0, 1.8, 1, 1.8, '#5f4a34'); k.cyl(0, 2.6, 0.3, 0.13, 0.1, 2.6, '#5a3f28', 5); k.quad([-0.1, 5.2, 0.2], [0.1, 5.2, 0.2], [0.08, 6.4, 4], [-0.08, 6.4, 4], '#5a3f28'); k.quad([0.1, 5, 0.2], [-0.1, 5, 0.2], [-0.08, 6.2, 4], [0.08, 6.2, 4], '#5a3f28'); k.box(0, 3.4, 3.95, 0.04, 2.9, 0.04, '#2b231b'); }
export function castle(k, stone, r, keepOnly) {
  k.box(0, -3, 0, 5.4, 11.5, 5.4, stone, 0.96); k.battlement(0, 8.5, 0, 5.4, 5.4, stone, 4);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.box(a * 2.5, -3, b * 2.5, 1.5, 13, 1.5, stone); k.battlement(a * 2.5, 10, b * 2.5, 1.5, 1.5, stone, 2); }
  for (const x of [-1.2, 1.2]) for (const y of [2.5, 5.5]) { k.window(x, y, 2.66, 0.35, 0.9); k.window(x, y, -2.66, 0.35, 0.9, 1); }
  if (keepOnly) return;
  const n = 7, R = 10.5, pts = Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.283 + 0.3) * R, Math.sin(i / n * 6.283 + 0.3) * R * 0.85]);
  for (let i = 0; i < n; i++) {
    const [x, z] = pts[i], [u, v] = pts[(i + 1) % n]; k.cyl(x, -5, z, 1.5, 1.35, 10, stone, 8); k.cyl(x, 5, z, 1.55, 1.55, 0.6, stone, 8);
    const nx = (v - z), nz = -(u - x), l = Math.hypot(nx, nz), a = nx / l * 0.45, b = nz / l * 0.45, t = 3.6;
    k.quad([x + a, -5, z + b], [x + a, t, z + b], [u + a, t, v + b], [u + a, -5, v + b], stone); k.quad([u - a, -5, v - b], [u - a, t, v - b], [x - a, t, z - b], [x - a, -5, z - b], stone); k.quad([x - a, t, z - b], [u - a, t, v - b], [u + a, t, v + b], [x + a, t, z + b], stone);
  }
}

export function buildLondon(material) {
  const k = new Kit(), r = rng(1588), c = toWorld(LONDON.lon, LONDON.lat), g = { x: 0, z: 0 };
  const place = []; const free = (x, z, q) => place.every((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 > (p[2] + q) ** 2);
  const bank = (x, side) => { let z = 1111; const step = side * 0.5; while (shoreDist(x, z) > 0) z += step; return z; };
  // London-specific half-timbered construction: overhanging upper storeys,
  // exposed oak framing, leaded window divisions and brick chimney stacks.
  const londonHouse = (w, h, d, wall, roof, jetty = false) => {
    k.house(w, h, d, wall, roof, jetty);
    const beam = '#49352a', trim = '#6b4935', front = d / 2 + 0.075, back = -d / 2 - 0.075;
    for (const z of [front, back]) {
      for (const y of [0.08, h * 0.52, h * 0.96]) k.box(0, y, z, w * 1.04, 0.13, 0.13, beam);
      for (const x of [-w * 0.46, 0, w * 0.46]) k.box(x, -1.1, z, 0.13, h + 1.25, 0.14, beam);
      for (const x of [-w * 0.27, w * 0.27]) {
        const wy = h * 0.6, ww = w * 0.17, wh = h * 0.22;
        k.box(x - ww * 0.57, wy - 0.06, z, 0.10, wh + 0.12, 0.12, trim);
        k.box(x + ww * 0.57, wy - 0.06, z, 0.10, wh + 0.12, 0.12, trim);
        k.box(x, wy - 0.06, z, ww + 0.12, 0.09, 0.13, trim);
        k.box(x, wy + wh + 0.03, z, ww + 0.12, 0.09, 0.13, trim);
        k.box(x, wy, z + (z > 0 ? 0.075 : -0.075), 0.045, wh, 0.055, '#4a4034');
      }
    }
    // A heavy jetty plate and projecting floor joists make the overhang legible.
    if (jetty) {
      k.box(0, h * 0.49, 0, w * 1.12, 0.18, d * 1.12, trim);
      for (let x = -w * 0.42; x <= w * 0.43; x += w * 0.28) k.box(x, h * 0.43, 0, 0.12, 0.42, d * 1.08, beam);
    }
    // Tall, uneven brick stacks and pale stone chimney caps break up the roofline.
    for (const x of [-w * 0.31, w * 0.31]) {
      const ch = 0.85 + (x > 0 ? 0.28 : 0);
      k.box(x, h + d * 0.22, -d * 0.18, 0.34, ch, 0.38, '#875747');
      k.box(x, h + d * 0.22 + ch, -d * 0.18, 0.44, 0.12, 0.48, '#b7a58c');
    }
    // Ridge cap and subtle raised seams suggest individually laid roof courses.
    k.box(0, h + d * 0.32, 0, w * 0.92, 0.10, 0.13, '#665448');
  };
  // London Bridge, crowded with houses
  const bx = 996, zn = bank(bx, -1), zs = bank(bx, 1), len = zs - zn + 8, mid = (zn + zs) / 2, n = 9, stone = '#b3a992';
  k.at(bx, 0, mid);
  for (let i = 0; i <= n; i++) { const z = -len / 2 + i * len / n; k.box(0, -4, z, 5.4, 6.2, 1.25, stone); k.box(0, -4, z, 7.6, 4.4, 1.9, '#8f8672', 0.8); }
  for (let i = 0; i < n; i++) { const z = -len / 2 + (i + 0.5) * len / n, h = len / n / 2; for (const x of [-2.6, 2.6]) for (const e of [1, -1]) k.quad([x, 1, z - h * e], [x, 2.2, z], [x, 2.6, z], [x, 2.6, z - h * e], stone), k.quad([x, 2.6, z - h * e], [x, 2.6, z], [x, 2.2, z], [x, 1, z - h * e], stone); }
  k.box(0, 2.2, 0, 5.6, 0.8, len, stone);
  for (let i = 0; i < 11; i++) { const z = mid - len / 2 + 2.4 + i * (len - 4.8) / 10; if (i === 5) continue; for (const e of [-1, 1]) { k.at(bx + e * 1.7, 3, z, e > 0 ? 1.571 : -1.571); londonHouse((len - 4.8) / 10 * 0.96, 3.4 + r() * 1.8, 2.3, WALLS[r() * 5 | 0], ROOFS.tile[r() * 3 | 0], true); } }
  k.at(bx, 3, mid + 0.2); k.box(0, 0, 0, 5, 6, 3, '#c0b59c'); k.battlement(0, 6, 0, 5, 3, '#c0b59c', 3);
  // The Tower
  const tx = 1026, tz = bank(tx, -1) - 14; k.at(tx, groundHeight(tx, tz), tz, 0.1, 1.05); castle(k, '#d8d0bc', r); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.cyl(a * 2.5, 10.4, b * 2.5, 0.9, 0, 1.8, '#5b6670', 8, false); } place.push([tx, tz, 15]);
  // Old St Paul's
  const px = 962, pz = bank(px, -1) - 27, py = groundHeight(px, pz), L = '#c9bfa8'; k.at(px, py, pz, 1.72, 1);
  k.box(0, -3, 0, 5.6, 11, 27, L); { const y = 8, w = 3, l = 13.6, t = 11; k.quad([w, y, l], [w, y, -l], [0, t, -l], [0, t, l], '#69747d'); k.quad([-w, y, -l], [-w, y, l], [0, t, l], [0, t, -l], '#626d76'); k.tri([-w, y, l], [w, y, l], [0, t, l], L); k.tri([w, y, -l], [-w, y, -l], [0, t, -l], L); }
  k.box(0, -3, 0, 17, 10.6, 5, L); k.roof(0, 7.6, 0, 17, 2.8, 5, '#69747d', L); k.box(0, 0, 0, 5.4, 17.5, 5.4, L, 0.95); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.spire(a * 2.4, 17.5, b * 2.4, 0.6, 3, '#a99f8a', 4); k.spire(0, 17.5, 0, 2.7, 23, '#77838d', 8);
  for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) { k.window(2.8, 2, i * 2, 0.8, 4, 2); k.window(-2.8, 2, i * 2, 0.8, 4, 3); k.box(3, -3, i * 2 + 1, 0.8, 8, 0.4, L); k.box(-3, -3, i * 2 + 1, 0.8, 8, 0.4, L); }
  // Gothic buttresses and roof-line details give the great church a less block-like silhouette.
  for (const z of [-11, -5.5, 5.5, 11]) for (const x of [-3.25, 3.25]) {
    k.box(x, -2, z, 0.72, 10.5, 0.95, '#b6ad9a');
    k.box(x, 7.8, z, 1.0, 0.42, 1.2, '#a79d89');
  }
  for (const z of [-9, -3, 3, 9]) {
    k.box(0, 8.2, z, 5.8, 0.22, 0.22, '#b6ad9a');
  }
  place.push([px, pz, 15]);
  // parish churches
  for (const [x, o, s] of [[983, -18, 0.85], [1008, -22, 0.8], [1046, -24, 0.8], [942, -14, 0.8], [1062, -13, 0.7], [990, -44, 0.8], [984, 17, 1], [1030, 24, 0.75]]) { const z = bank(x, Math.sign(o)) + o; k.at(x, groundHeight(x, z), z, 1.2 + r() * 0.8, s); k.church('#bdb29b', '#69747d', r() < 0.72); place.push([x, z, 5.5]); }
  // A much denser urban mass: continuous rows of tall, tightly packed houses.
  for (let side = -1; side <= 1; side += 2) for (let row = 0; row < (side < 0 ? 12 : 7); row++) for (let x = 920; x < 1105 - row * 3; x += 3.7 + r() * 0.9) {
    const z = bank(x, side) + side * (6 + row * 5.2 + r() * 1.2 + Math.sin(x * 0.12) * 1.2); if (shoreDist(x, z) > -5 || !free(x, z, 2.15) || r() < (row > 8 ? 0.3 : 0.045) || Math.abs(x - bx) < 4 && row < 2) continue;
    seaward(x, z, g, 14); k.at(x, groundHeight(x, z), z, Math.atan2(g.x, g.z) + (r() < 0.25 ? 1.571 : 0) + (r() - 0.5) * 0.2, 0.95 + r() * 0.2); londonHouse(3.2 + r() * 1.6, 3.5 + r() * 2.2, 2.9, WALLS[r() * 5 | 0], ROOFS.tile[r() * 3 | 0], r() < 0.8);
  }
  // Landmark skyline: tall parish towers and steeples deliberately rise above the roof sea.
  for (const [x, offset, towerH, spireH, width] of [
    [928, -32, 18, 31, 3.8], [948, 22, 16, 27, 3.4], [974, -48, 21, 34, 4.2],
    [1000, 34, 17, 29, 3.6], [1042, -42, 20, 32, 4.0], [1072, 24, 15, 26, 3.3],
    [1085, -30, 18, 30, 3.6]
  ]) {
    const z = bank(x, Math.sign(offset)) + offset, y = groundHeight(x, z);
    k.at(x, y, z, (r() - 0.5) * 0.18);
    k.box(0, -2, 0, width, towerH, width, '#bdb29b');
    k.box(0, towerH - 2, 0, width * 1.28, 1.0, width * 1.28, '#a99f8a');
    k.battlement(0, towerH - 1, 0, width * 1.25, width * 1.25, '#bdb29b', 4);
    k.box(0, towerH, 0, width * 0.78, 2.4, width * 0.78, '#8d887c');
    k.spire(0, towerH + 2, 0, width * 0.72, spireH, '#69747d', 6);
  }
  // quays, cranes, moored boats
  for (let x = 1006; x < 1088; x += 6) { const z = bank(x, -1); k.at(x + 3, 0, z - 2.4); k.box(0, -3, 0, 6.4, 3.8, 5.4, '#857a68'); for (let q = 0; q < 6; q++) k.box(-2.6 + q * 1.05, 0.8, 0, 0.95, 0.3, 5.5, q % 2 ? '#a08a68' : '#937d5c'); for (const q of [-2.9, 2.9]) k.box(q, 0.9, 2.5, 0.35, 1, 0.35, '#5a4632'); if ((x | 0) % 3 === 0) { k.box(1, 1.1, 0, 0.9, 0.8, 0.9, '#7a5a3a'); k.cyl(-1, 1.1, 0.8, 0.45, 0.4, 0.9, '#8a6238', 7); } }
  crane(k, 1041, 1.1, bank(1041, -1) - 2.4, 0.1); crane(k, 1060, 1.1, bank(1060, -1) - 2.4, -0.2);
  for (const [x, s, o, m] of [[1015, -1, 5, 1], [1034, -1, 4.5, 1], [1052, -1, 4.5, 0], [1067, -1, 5, 1], [1077, 1, 5, 1], [1022, 1, 5, 0], [1060, 1, 6, 1], [1005, 1, 6, 1], [975, 1, 4, 0], [968, -1, 4, 0]]) boat(k, x, 0.1, bank(x, s) - s * o, 1.4 + r() * 0.4, m ? 1.5 : 1, !!m);
  // Sparse oaks beyond the house rows on the Thames approach. Draw with
  // a separate seed, so the existing skyline/boat layout is unchanged.
  const trees = rng(691);
  for (const x of [911, 916, 1110, 1116]) for (const side of [-1, 1]) {
    const z = bank(x, side) + side * (11 + trees() * 8);
    if (shoreDist(x, z) > -7 || !free(x,z,3)) continue;
    k.at(x, groundHeight(x,z), z, trees()*6.28, 5.5+trees()*1.8);
    drawPlant(k, 'oak', side === -1 ? 2 : 3, x % 2 ? 19 : 23);
  }
  const m = new THREE.Mesh(k.geometry(), material); m.name = 'london';
  return { mesh: m, clear: [{ x: 1010, z: 1080, r: 92 }, { x: 1010, z: 1140, r: 60 }], center: c, bridgeX: bx };
}

export function buildPort(p, material) {
  const k = new Kit(), r = rng(hashStr(p.id)), w = toWorld(p.lon, p.lat), s = snapToShore(w.x, w.z, -13), g = { x: 0, z: 0 };
  seaward(s.x, s.z, g, 18); const tx = -g.z, tz = g.x, at = (t, n) => [s.x + tx * t - g.x * n, s.z + tz * t - g.z * n];
  const face = Math.atan2(g.x, g.z); let q;
  if (p.castle) { q = snapToShore(...at(34, 14), -20); k.at(q.x, groundHeight(q.x, q.z) - 0.5, q.z, face, 1); castle(k, '#c9c0aa', r); }
  q = at(-6, 16); if (shoreDist(...q) < -8) { k.at(q[0], groundHeight(...q), q[1], face + 1.2, 0.95); k.church('#aea48e', '#69747d', true); }
  if (p.size > 0.9) { q = at(22, 12); if (shoreDist(...q) < -8) { k.at(q[0], groundHeight(...q), q[1], face + 0.4, 0.8); k.church('#b5ab96', '#7a5a45', false); } }
  for (let row = 0; row < 4; row++) for (let t = -34 * p.size; t < 34 * p.size; t += 4.8 + r() * 1.8) {
    const [x, z] = at(t + r(), -5 + row * 7 + r() * 2); const d = shoreDist(x, z); if (d > -5.5 || d < -60 || r() < 0.12 + row * 0.12 || (Math.abs(t + 6) < 6 && row > 1 && row < 4) || (Math.abs(t - 22) < 5 && row === 2)) continue;
    const y = groundHeight(x, z); if (y > 18) continue; k.at(x, y, z, face + (r() - 0.5) * 0.35 + (r() < 0.2 ? 1.571 : 0)); k.house(3.2 + r() * 1.5, 2.4 + r() * 1.2, 2.7, WALLS[r() * 5 | 0], (r() < 0.6 ? ROOFS.tile : ROOFS.slate)[r() * 3 | 0], r() < 0.55);
  }
  // jetty, crane, boats
  const e = snapToShore(...at(0, -2), 0); k.at(e.x, 0, e.z, face); for (let i = 0; i < 6; i++) { k.box(-1.1, -4, i * 2.4 - 1, 0.35, 5.4, 0.35, '#4c3a29'); k.box(1.1, -4, i * 2.4 - 1, 0.35, 5.4, 0.35, '#4c3a29'); } k.box(0, 1.1, 5, 2.8, 0.25, 15, '#8a6c49', 1, true);
  crane(k, e.x - g.x * 3 + tx * 5, 0.9, e.z - g.z * 3 + tz * 5, face);
  for (const [t, n, m] of [[7, -9, 1], [-6, -7, 0], [-13, -11, 1], [15, -8, 0]]) { const b = snapToShore(...at(t, n - 6), 6); boat(k, b.x, 0.1, b.z, face + 1.5 + r() * 0.5, m ? 1.5 : 1, !!m); }
  if (p.wall) for (const t of [-26, 26]) { q = snapToShore(...at(t * p.size, -2), -5); k.at(q.x, groundHeight(q.x, q.z), q.z); k.cyl(0, -3, 0, 2.6, 2.4, 9, '#aba18b', 10); k.battlement(0, 6, 0, 3.6, 3.6, '#aba18b', 3); }
  const mesh = new THREE.Mesh(k.geometry(), material); mesh.name = p.id;
  return { mesh, x: s.x, z: s.z, r: 36 * p.size, toastX: e.x, toastZ: e.z };
}
