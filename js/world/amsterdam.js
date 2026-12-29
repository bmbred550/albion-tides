import { frontage, finishTown } from './waterfront.js';
/** Amsterdam as it looks from the IJ: two rows of piles with a gate, the mouth of the Damrak, stepped gables along the quay, and the Old Church over them. */
import * as THREE from 'three';
import { toWorld, AMSTERDAM } from '../core/geo.js';
import { shoreDist } from './coast.js';
import { groundHeight } from './land.js';
import { Kit } from './kit.js';
import { rng } from './noise.js';
import { boat, crane } from './towns.js';

const WALLS = ['#a5624a', '#8f5a46', '#b87356', '#d9cdb2', '#7d4f40', '#c08a63'], TILES = ['#b5563a', '#a34d36', '#8c4a38', '#5a5f66'], WOOD = '#5a4028', PALE = '#ded4bd', SLATE = '#55626c';

/** Tall and narrow, with a gable of steps to the street, a hoist beam, and shutters below. */
function canalHouse(k, w, h, d, wall, tile) {
  k.box(0, -2, 0, w, h + 2, d, wall); k.roof(0, h, 0, w, w * 0.85, d, tile, wall, 0.06); for (const e of [1, -1]) for (let i = 0; i < 4; i++) k.box(0, h + i * w * 0.22, e * d / 2, w * (1.02 - i * 0.26), w * 0.23, 0.26, wall);
  for (let y = 0.5; y < h - 0.6; y += 1.35) for (const x of [-w * 0.24, w * 0.24]) { k.window(x, y, d / 2 + 0.02, w * 0.24, 0.85); k.box(x, y - 0.08, d / 2 + 0.03, w * 0.32, 0.1, 0.06, PALE); } k.box(0, h + w * 0.46, d / 2 + 0.4, 0.12, 0.12, 0.9, WOOD);
}
function windmill(k, x, y, z, ry, turn) {
  k.at(x, y, z, ry); k.cyl(0, -1, 0, 2.1, 1.35, 6.5, '#8b7443', 8); k.cyl(0, 5.5, 0, 1.5, 0.3, 1.5, '#6d5a3a', 8); k.box(0, 6, 1.3, 0.25, 0.25, 1.2, WOOD);
  for (let i = 0; i < 4; i++) { const a = turn + i * 1.5708, c = Math.cos(a), s = Math.sin(a), P = (l, w) => [c * l - s * w, 6.1 + s * l + c * w, 1.95]; for (const f of [0, 1]) { const q = [P(0.3, -0.1), P(5.2, -0.1), P(5.2, 0.95), P(1.1, 0.95)]; if (f) q.reverse(); k.quad(...q, '#e4d8ba'); } }
}

export function buildAmsterdam(material) {
  const k = new Kit(), r = rng(1585), H = toWorld(AMSTERDAM.lon, AMSTERDAM.lat), taken = [];
  const depth = (x, z) => shoreDist(H.x + x, H.z + z), put = (x, z, ry = 0, s = 1) => { const X = H.x + x, Z = H.z + z; k.at(X, Math.max(0.5, groundHeight(X, Z)), Z, ry, s); };
  const free = (x, z, q) => taken.every((t) => (t[0] - x) ** 2 + (t[1] - z) ** 2 > (t[2] + q) ** 2);
  const shore = (x) => { let z = 0; while (depth(x, z) > 0 && z < 90) z += 0.5; return z; }, north = Math.PI, zc = shore(0);   // the town lies on the south bank

  // the Damrak goes in between two rows of houses, and the Dam closes it
  k.at(H.x, 0, H.z); k.quad([-2.6, 1.55, zc - 2], [-2.6, 1.55, zc + 34], [2.6, 1.55, zc + 34], [2.6, 1.55, zc - 2], '#4d747b'); for (const e of [-1, 1]) k.box(e * 2.9, -3, zc + 16, 0.7, 5, 36, '#8a8474'); k.box(0, 1.2, zc + 9, 7, 0.5, 2.2, WOOD, 1, true); taken.push(...Array.from({ length: 9 }, (_, i) => [0, zc + i * 4.4, 2.6]));
  put(0, zc + 40, north, 1.15); k.box(0, -2, 0, 7, 7, 6, '#c9b88f'); k.roof(0, 5, 0, 7, 3.4, 6, SLATE, '#c9b88f', 0.2); k.box(0, 8, 0, 1.6, 2.2, 1.6, PALE); k.spire(0, 10.2, 0, 1.3, 2.6, SLATE, 8); for (const x of [-2, 0, 2]) k.box(x, 0, 3.02, 1.2, 2.4, 0.1, '#2c211a'); taken.push([0, zc + 40, 7]);

  // the Old Church, east of the water, and the lesser towers
  const cx = 24, cz = shore(24) + 25; put(cx, cz, 1.2, 1); k.box(0, -2, 0, 7.5, 9, 20, '#a08066'); k.roof(0, 7, 0, 7.5, 5.6, 20, SLATE, '#a08066', 0.2); for (const e of [-1, 1]) { k.box(e * 5.6, -2, 0, 3.8, 6.4, 18, '#a08066'); k.roof(e * 5.6, 4.4, 0, 3.8, 2.4, 18, SLATE, '#a08066', 0.1); for (let i = -3; i <= 3; i++) k.window(e * 7.52, 1, i * 2.4, 1, 2.8, e > 0 ? 2 : 3); }
  k.box(0, -2, 11.5, 5, 18, 5, '#97735c', 0.95); k.box(0, 16, 11.5, 4.2, 3.6, 4.2, PALE); k.cyl(0, 19.6, 11.5, 2, 1.5, 3, SLATE, 8); k.cyl(0, 22.6, 11.5, 1, 1, 2, PALE, 8); k.spire(0, 24.6, 11.5, 1.2, 6.5, SLATE, 8); taken.push([cx, cz, 11], [cx + 6, cz + 4, 9]);
  for (const [x, o] of [[-30, 30], [52, 24]]) { const z = shore(x) + o; put(x, z, 1.4, 0.9); k.church('#a5705a', SLATE, true, 1); taken.push([x, z, 6]); }
  { const z = shore(38) + 2; put(38, z); k.cyl(0, -3, 0, 2.7, 2.5, 9.5, '#97735c', 12); k.spire(0, 6.5, 0, 3, 5, SLATE, 12); taken.push([38, z, 4]); }   // the round tower at the corner of the wall

  // Merchant fronts flank the Damrak. Leave the gate and cranes clear.
  for (const [i,x] of [-27,-21,-15,-9,9,15,21,27].entries()) {
    const z = shore(x)+5.5;
    put(x,z,north);
    frontage(k,i%4,.79,5.5,7.9, q => canalHouse(q,5,7,7.5,WALLS[i%6],TILES[i%4]));
    taken.push([x,z,4.1]);
  }
  // gables along the quay, and streets behind
  for (let row = 0; row < 7; row++) for (let x = -74; x < 78;) {
    const w = 2.1 + r() * 0.9; x += w + 0.1; if (r() < 0.05 + row * 0.03) { x += 1.5; continue; } const z = shore(x) + 6 + row * 7.2 + r() * 0.8; if (depth(x, z) > -3.5 || !free(x, z, 1.7) || Math.abs(x) > 76 - row * 5) continue;
    put(x, z, north + (r() - 0.5) * 0.04); canalHouse(k, w, 4.2 + r() * 3.4 - row * 0.2, 4.6, WALLS[r() * WALLS.length | 0], TILES[r() * TILES.length | 0]);
  }
  for (const [x, o, a] of [[-82, 9, 0.4], [-96, 16, 1.1], [86, 10, 0.1], [101, 18, 0.8], [-64, 52, 0.6]]) { const z = shore(x) + o; if (depth(x, z) < -4) { const X = H.x + x, Z = H.z + z; windmill(k, X, Math.max(0.5, groundHeight(X, Z)), Z, north + 0.3, a); } }

  // the quay
  for (let x = -40; x < 46; x += 4) { if (Math.abs(x) < 5) continue; const z = shore(x); k.at(H.x + x, 0, H.z + z + 0.4); k.box(0, -4, 0, 4.1, 5.6, 2.2, '#8a8474'); k.box(0, 0, -1.2, 0.35, 2.6, 0.35, WOOD); }
  for (const x of [-16, 13]) crane(k, H.x + x, 1.5, H.z + shore(x) + 0.6, north); for (const [x, h] of [[-10, 0.9], [-9, 0.7], [8, 1], [19, 0.8], [20.3, 0.6]]) { k.at(H.x + x, 1.6, H.z + shore(x) + 0.8); k.box(0, 0, 0, 1, h, 1, '#8a6238'); }
  for (const [x, o, a, m] of [[-24, 5, 1.4, 1], [-18, 6, 1.7, 1], [-31, 5, 1.5, 0], [22, 5, 1.6, 1], [29, 6, 1.4, 1], [35, 5, 1.8, 0], [12, 5, 1.5, 0]]) boat(k, H.x + x, 0.1, H.z + shore(x) - o, a, m ? 1.7 : 1.1, !!m);

  // the piles: two rows across the harbour, with a gap for ships on both sides of the berth. They stand clear of the way in
  for (let x = -58; x <= 58; x += 1.9) { if (Math.abs(x) < 24) continue; const z = shore(x) - 11; for (const o of [0, -3]) if (depth(x, z + o) > 4) { k.at(H.x + x, 0, H.z + z + o); k.cyl(0, -5, 0, 0.26, 0.2, 7 + r() * 0.7, WOOD, 5); } if (depth(x, z) > 4) { k.at(H.x + x, 0, H.z + z); k.box(0, 1.2, 0, 2, 0.2, 0.2, '#6b4e32', 1, true); } }
  return finishTown(k, material, 'amsterdam');
}
