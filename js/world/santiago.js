/** Santiago de Cuba as it looks from the bay: limewashed houses on a slope, a white church, palms, and thatch at the edges. */
import * as THREE from 'three';
import { toWorld, SANTIAGO } from '../core/geo.js';
import { shoreDist } from './coast.js';
import { groundHeight } from './land.js';
import { Kit } from './kit.js';
import { rng } from './noise.js';
import { boat, crane } from './towns.js';
import { bohio, palm } from './terrain.js';

const LIME = ['#f3ead6', '#f0d9a0', '#e8b98e', '#a9cdd0', '#efe3c4', '#d98f72', '#b9d0a8', '#f3ead6'], TILE = ['#b5623f', '#a85a3c', '#c0704a'], WOOD = '#6b4327';

/** A house with a low tiled roof, tall shutters, and sometimes a gallery along the front. */
function casa(k, w, h, d, wall, tile, gallery) {
  k.box(0, -2, 0, w, h + 2, d, wall); k.box(0, -2, 0, w + 0.08, 2.5, d + 0.08, '#8c6a55'); k.roof(0, h, 0, w, d * 0.32, d, tile, wall, 0.35);
  for (const x of [-w * 0.3, w * 0.3]) for (const e of [1, -1]) { k.window(x, h * 0.42, e * d / 2, 0.42, h * 0.4, e > 0 ? 0 : 1); for (const s of [-1, 1]) k.box(x + s * 0.33, h * 0.4, e * (d / 2 + 0.03), 0.2, h * 0.44, 0.06, '#4d7a74'); }
  k.box(0, 0, d / 2 + 0.03, 0.6, 1.3, 0.08, WOOD);
  if (gallery) { k.box(0, h * 0.55, d / 2 + 0.45, w, 0.12, 0.9, WOOD, 1, true); for (const x of [-w * 0.46, 0, w * 0.46]) k.box(x, 0, d / 2 + 0.82, 0.12, h, 0.12, WOOD); k.box(0, h * 0.55 + 0.5, d / 2 + 0.86, w, 0.08, 0.06, WOOD); k.quad([-w / 2, h + 0.02, d / 2 + 1.05], [w / 2, h + 0.02, d / 2 + 1.05], [w / 2, h + 0.4, d / 2 - 0.05], [-w / 2, h + 0.4, d / 2 - 0.05], tile); }
}

export function buildSantiago(material) {
  const k = new Kit(), r = rng(1515), H = toWorld(SANTIAGO.lon, SANTIAGO.lat), taken = [];
  const put = (x, z, ry = 0, s = 1) => { const X = H.x + x, Z = H.z + z; k.at(X, groundHeight(X, Z), Z, ry, s); };
  const depth = (x, z) => shoreDist(H.x + x, H.z + z), free = (x, z, q) => taken.every((t) => (t[0] - x) ** 2 + (t[1] - z) ** 2 > (t[2] + q) ** 2);
  const shore = (z) => { let x = 0; while (depth(x, z) > 0 && x < 80) x += 0.5; return x; };   // the east bank
  const PLAZA = { x: 62, z: -14 }, west = -Math.PI / 2;

  // the plaza: the church, the governor's house, a cross and a ceiba
  put(PLAZA.x + 14, PLAZA.z - 1, west, 1.15); k.church('#f4ecda', '#b5623f', false, 1); k.box(0, 8.4, 4.4, 2.2, 1.6, 2.2, '#f4ecda'); k.spire(0, 10, 4.4, 1.8, 1.4, '#b5623f', 4); taken.push([PLAZA.x + 14, PLAZA.z - 1, 8]);
  put(PLAZA.x - 1, PLAZA.z - 11, 0, 1.1); k.box(0, -2, 0, 7, 6.4, 4.4, '#e6dbc3'); k.roof(0, 4.4, 0, 7, 1.5, 4.4, TILE[1], '#e6dbc3', 0.4); k.box(0, 2.3, 2.7, 6, 1.7, 0.9, '#5a3822', 1, true); for (let i = -4; i <= 4; i++) k.box(i * 0.7, 2.3, 3.18, 0.1, 1.7, 0.06, '#8a5c38'); k.box(0, 0, 2.23, 1, 1.9, 0.1, WOOD); taken.push([PLAZA.x - 1, PLAZA.z - 11, 6]);
  put(PLAZA.x, PLAZA.z); k.box(0, -1, 0, 1.4, 1.3, 1.4, '#cfc4ab'); k.box(0, 0.3, 0, 0.22, 3.2, 0.22, WOOD); k.box(0, 2.4, 0, 1.4, 0.22, 0.22, WOOD);
  put(PLAZA.x - 1, PLAZA.z + 7); k.cyl(0, -1, 0, 0.7, 0.4, 5.4, '#a49a86', 7, false); for (const [x, y, z, q] of [[0, 5, 0, 2.6], [2, 4.6, 0.6, 1.8], [-1.9, 4.7, -0.5, 1.9], [0.2, 4.5, -2, 1.7]]) k.rock(x, y, z, q, '#4d8a35', x * 9 + 20, 0.5, 1);
  taken.push([PLAZA.x, PLAZA.z, 7], [PLAZA.x - 1, PLAZA.z + 7, 3.5]);

  // streets up the slope, tiled near the plaza and thatched at the edges
  for (let row = 0; row < 9; row++) for (let z = -56; z < 18; z += 5.6 + r() * 1.4) {
    const x = shore(z) + 9 + row * 7.4 + r() * 1.2; if (depth(x, z) > -6 || !free(x, z, 3) || r() < 0.05 + row * 0.055) continue;
    const far = Math.hypot(x - PLAZA.x, z - PLAZA.z) / 46 + r() * 0.35; put(x, z, west + (r() - 0.5) * 0.12 + (r() < 0.18 ? 1.571 : 0), 1);
    if (far > 1) bohio(k, r() < 0.3, 0.95); else casa(k, 3.7 + r() * 1.5, r() < 0.3 ? 4 : 2.6 + r() * 0.5, 3, LIME[r() * LIME.length | 0], TILE[r() * 3 | 0], r() < 0.45);
    taken.push([x, z, 2.6]);
  }
  for (let i = 0; i < 90; i++) { const z = -64 + r() * 92, x = shore(z) + 2 + r() * 74; if (depth(x, z) > -2 || !free(x, z, 1.4)) continue; put(x, z, r() * 6.28, 1.5 + r() * 0.7); palm(k, 2 + r() * 1.1, 0.5 + r() * 0.6, r() < 0.5 ? '#5a9a38' : '#4c8a34', 8); taken.push([x, z, 1.2]); }

  // the muelle, its sheds and the small boats
  const jz = PLAZA.z + 5, jx = shore(jz); k.at(H.x + jx, 0, H.z + jz, west);
  for (let i = 0; i < 7; i++) for (const e of [-1.2, 1.2]) k.box(e, -4, i * 2.4 - 1, 0.32, 5.3, 0.32, '#5a4632'); k.box(0, 1.1, 6, 3.1, 0.22, 17, '#a2835a', 1, true);
  for (const [x, z, h] of [[-0.9, 9, 0.8], [0.9, 11, 0.6], [0.8, 5, 0.9]]) k.box(x, 1.32, z, 0.9, h, 0.9, '#8a6238');
  crane(k, H.x + jx + 2.5, 1, H.z + jz + 5, west);
  for (const z of [-9, 9]) { const x = shore(jz + z) + 4.5; put(x, jz + z, west); k.box(0, -2, 0, 6, 3.6, 3, '#c9b48a'); k.roof(0, 1.6, 0, 6.4, 1.5, 3.4, '#94804f', '#a98d5e', 0.4); }
  for (const [a, b, ry, m] of [[-9, 7, 1, 1], [-7, -8, 1.8, 0], [-13, -20, 1.2, 1], [-6, 16, 2.2, 0], [-10, -31, 0.6, 1]]) { const x = shore(jz + b) + a; if (depth(x, jz + b) > 2) boat(k, H.x + x, 0.1, H.z + jz + b, ry, m ? 1.5 : 1, !!m); }
  const mesh = new THREE.Mesh(k.geometry(), material); mesh.name = 'santiago'; return { mesh };
}
