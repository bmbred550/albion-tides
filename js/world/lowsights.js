/** The finds of the Low Countries as they look from the sea. Used by sights.js, like farsights.js: LOW_BUILD draws into a Kit, LOW_LIVE returns { object, update }. */
import * as THREE from 'three';
import { Kit } from './kit.js';

/** [min, max] distance from the shore, and how near a hull may come, as in sights.js. */
export const LOW_RULE = { blunt: [-26, -14], moated: [-24, -13], boulder: [12, 900], spoonbills: [9, 900], drownedfort: [9, 900], sluice: [-8, -4], lonetower: [-13, -7] };
export const LOW_HIT = { boulder: 6, drownedfort: 11 };
const BRICK = '#a5624a', OLD = '#8f5a46', PALE = '#d9cdb2', SLATE = '#55626c', TILE = '#b5563a', WET = '#5b5f58', GRASS = '#55722c';

/** A Dutch house with a stepped gable to the sea. */
function gabled(k, x, z, w, h, d, wall) {
  k.box(x, -1, z, w, h + 1, d, wall); k.roof(x, h, z, w, w * 0.75, d, TILE, wall, 0.1); for (let i = 0; i < 3; i++) k.box(x, h + i * w * 0.24, z + d / 2, w * (0.95 - i * 0.3), w * 0.26, 0.3, wall);
  k.window(x - w * 0.22, h * 0.45, z + d / 2 + 0.02, 0.5, 0.8); k.window(x + w * 0.22, h * 0.45, z + d / 2 + 0.02, 0.5, 0.8);
}

export const LOW_BUILD = {
  blunt(k) { // a church tower as wide as a street, that was never finished
    k.box(0, -2, -13, 9, 11, 16, BRICK); k.roof(0, 9, -13, 9, 6, 16, SLATE, BRICK, 0.3); k.box(0, -2, 0, 11, 12, 11, BRICK, 0.97); k.box(0, 10, 0, 11, 0.7, 11, PALE); k.box(0, 10.7, 0, 10.2, 10, 10.2, BRICK, 0.97); k.box(0, 20.7, 0, 10.6, 0.7, 10.6, PALE); k.battlement(0, 21.4, 0, 10.2, 10.2, BRICK, 5);
    for (const [x, z] of [[-5.3, -5.3], [5.3, -5.3], [-5.3, 5.3], [5.3, 5.3]]) k.box(x, -2, z, 1.7, 20, 1.7, PALE, 0.75);
    for (const y of [2.5, 13]) for (const x of [-2.4, 2.4]) { k.window(x, y, 5.56, 1.5, 4.6); k.window(x, y, -5.56, 1.5, 4.6, 1); } k.box(3.4, 21.4, -3, 0.15, 6, 0.15, '#4c3a29'); k.quad([3.4, 25, -3], [6.6, 24.8, -3], [6.6, 27, -3], [3.4, 27.2, -3], '#e07b2e'); k.quad([3.4, 27.2, -3], [6.6, 27, -3], [6.6, 24.8, -3], [3.4, 25, -3], '#e07b2e');
    for (const [x, z, w] of [[-12, 4, 4], [-17, 2, 3.6], [12, 3, 4.2], [17, 5, 3.6], [22, 1, 3.8]]) gabled(k, x, z, w, 3.6, 5, x % 2 ? BRICK : PALE);
  },
  moated(k) { // a square of brick with a round tower at every corner, in its own water
    const N = 24, R = 15; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; k.tri([Math.cos(b) * R, 0.35, Math.sin(b) * R], [Math.cos(a) * R, 0.35, Math.sin(a) * R], [0, 0.4, 0], '#3f6a70'); }
    for (const [x, z, w, d] of [[0, 7, 15, 1.6], [0, -7, 15, 1.6], [7, 0, 1.6, 15], [-7, 0, 1.6, 15]]) { k.box(x, -2, z, w, 9, d, BRICK); k.battlement(x, 7, z, w, d, BRICK, w > d ? 7 : 2); }
    for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { k.cyl(x, -0.2, z, 2.7, 2.5, 11.2, BRICK, 12); k.cyl(x, 10.6, z, 2.8, 2.8, 0.6, PALE, 12); k.spire(x, 11.2, z, 3, 5, SLATE, 12); }
    k.box(0, -2, -3.6, 12, 11, 5, OLD); k.roof(0, 9, -3.6, 12, 4.6, 5, SLATE, OLD, 0.2); k.box(0, -2, 7.6, 4.6, 12, 3, BRICK); k.roof(0, 10, 7.6, 4.6, 2.8, 3, SLATE, BRICK, 0.2); k.box(0, 0.4, 9.15, 2, 3.4, 0.12, '#2c211a'); k.box(0, 0.5, 13, 2, 0.3, 8, '#7a5a3a', 1, true);
    for (const x of [-4.5, 4.5]) k.window(x, 3.4, 7.82, 0.6, 1.5);
  },
  boulder(k) { // the one stone of the Zuiderzee, and a boat going out to it with a key
    k.rock(0, 0.6, 0, 4.6, '#8a8983', 12, 0.72, 2); k.rock(4.2, -0.6, 1.6, 1.9, '#77766f', 15, 0.6, 1); k.box(0.6, 3.6, 0.5, 0.5, 0.18, 0.3, '#eef0ea'); k.box(0.9, 3.7, 0.5, 0.2, 0.2, 0.2, '#eef0ea');
    k.box(-8, 0.1, 3, 1.5, 0.5, 4, '#6b4a30', 1.12, true); k.box(-8, 0.55, 2.2, 1.3, 0.1, 0.4, '#a2835a'); k.box(-8, 0.6, 3.4, 0.5, 1, 0.4, '#2f4a68'); k.box(-8, 1.6, 3.4, 0.34, 0.4, 0.34, '#d9a27a'); for (const e of [-1, 1]) k.box(-8 + e * 1.5, 0.65, 3.2, 2, 0.08, 0.12, '#a2835a');
  },
  drownedfort(k, r) { // the square walls that the sea shows at a very low tide
    for (const [a, c, b, d] of [[-9, -8, 9, -8], [9, -8, 9, 8], [9, 8, -9, 8], [-9, 8, -9, -8]]) { const n = 9; for (let i = 0; i < n; i++) { if (r() < 0.2) continue; const t = (i + 0.5) / n, x = a + (b - a) * t, z = c + (d - c) * t, h = 0.3 + r() * 1.5; k.box(x, -2, z, a === b ? 1.5 : 2.1, 2 + h, a === b ? 2.1 : 1.5, r() < 0.5 ? WET : '#7f7363'); if (r() < 0.4) k.box(x, h, z, 1.3, 0.12, 1.3, '#4f6a34'); } }
    for (const [x, z] of [[-9, -8], [9, -8], [9, 8], [-9, 8]]) { k.cyl(x, -2, z, 2, 1.9, 2.9 + r() * 0.9, '#7f7363', 10); }
    k.box(-1, -2, 0, 6.5, 2.7, 0.8, WET); k.box(2.2, -2, 3, 0.8, 3, 5, '#7f7363'); for (let i = 0; i < 9; i++) k.box(-6 + r() * 12, -0.3, -5 + r() * 10, 0.9, 0.6, 0.6, i % 2 ? OLD : '#8f8672');
  },
  sluice(k) { // a gate in the dyke, and a stone woman over it
    k.box(0, -1, -3, 34, 3.4, 6, GRASS, 0.8); for (const e of [-1, 1]) { k.box(e * 2.7, -3, 0, 1.8, 7.4, 6.4, PALE); k.box(e * 1.05, -3, 1.8, 1.8, 5.2, 0.35, '#5a4028'); } k.box(0, 4.4, 0, 7.6, 1, 6.6, BRICK); k.box(0, 5.4, 0, 3, 0.5, 2, PALE);
    k.box(0, 5.9, 0.2, 0.75, 1.1, 0.6, '#cfc8b6', 0.8); k.box(0, 7, 0.2, 0.46, 0.5, 0.46, '#cfc8b6'); k.box(0, 6.6, -0.12, 0.62, 0.9, 0.2, '#6f8a4a'); for (const e of [-1, 1]) k.box(e * 0.5, 6.3, 0.35, 0.2, 0.65, 0.25, '#cfc8b6'); // the tail curls round the block that she sits on
    for (let i = 0; i < 6; i++) k.box(0.3 + Math.sin(i * 0.55) * 1.1, 5.9 - i * 0.06, 0.45 + i * 0.17, 0.55 - i * 0.06, 0.34, 0.34, '#b9c0a8'); k.box(1.2, 5.75, 1.6, 1, 0.14, 0.5, '#b9c0a8');
    for (const [x, w, c] of [[-10, 3.6, BRICK], [-14.5, 3.4, PALE], [9.5, 3.8, BRICK], [14, 3.4, OLD]]) gabled(k, x, -8, w, 4.6, 5, c); k.box(-20, -1, -9, 4, 13, 4, BRICK); k.spire(-20, 12, -9, 2.6, 7, SLATE, 8);
  },
  lonetower(k) { // the tower that was left, on a dyke, and the last four houses
    k.box(0, -1, -2, 44, 2.6, 9, GRASS, 0.75); k.box(0, 0, 0, 5.6, 17, 5.6, BRICK, 0.94); for (const y of [5.4, 10.8]) k.box(0, y, 0, 5.75, 0.35, 5.75, PALE); k.roof(0, 17, 0, 5.4, 3, 5.4, SLATE, BRICK, 0.3); k.box(0, 1.6, 2.83, 1.2, 2.2, 0.12, '#2c211a');
    for (const y of [7, 12.4]) { k.window(0, y, 2.74, 0.8, 2); k.window(0, y, -2.74, 0.8, 2, 1); }
    for (const [x, c] of [[-9, PALE], [-14, OLD], [9.5, OLD], [15, PALE]]) { k.box(x, 1, -4, 3.6, 2.4, 4.4, c); k.roof(x, 3.4, -4, 3.6, 1.9, 4.4, '#8b7443', c, 0.3); k.window(x, 2.2, -1.78, 0.5, 0.7); }
    for (let i = 0; i < 12; i++) k.box(-16.5 + i * 3, -2, 6.4, 0.35, 3.4 + (i * 1.7 % 1), 0.35, '#4c3a29');
  },
};

/** White waders in a line, sweeping their beaks from side to side. */
function spoonbills(spot, material) {
  const body = new Kit(), head = new Kit(), W = '#f6f3ea', D = '#2b2826';
  for (const e of [-1, 1]) body.cyl(e * 0.16, -1.2, 0, 0.05, 0.05, 1.9, D, 5); body.rock(0, 1.1, 0, 0.62, W, 5, 0.7, 1); body.rock(0, 1.15, -0.5, 0.4, W, 6, 0.6, 1); body.quad([-0.12, 1.1, 0.4], [0.12, 1.1, 0.4], [0.1, 1.75, 0.85], [-0.1, 1.75, 0.85], W); body.quad([0.12, 1.1, 0.4], [-0.12, 1.1, 0.4], [-0.1, 1.75, 0.85], [0.1, 1.75, 0.85], W);
  head.rock(0, 0, 0, 0.2, W, 8, 0.9, 1); head.quad([-0.05, 0, 0.12], [0.05, 0, 0.12], [0.05, -1, 0.75], [-0.05, -1, 0.75], D); head.quad([0.05, 0, 0.12], [-0.05, 0, 0.12], [-0.05, -1, 0.75], [0.05, -1, 0.75], D); head.box(0, -1.24, 0.82, 0.24, 0.28, 0.1, '#d9a83a'); head.box(0, 0.05, -0.28, 0.08, 0.1, 0.3, '#e8d9a0');
  const B = body.geometry(), H = head.geometry(), group = new THREE.Group(), list = []; group.position.set(spot.x, 0, spot.z);
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(), h = new THREE.Mesh(H, material); h.position.set(0, 1.8, 0.9); g.add(new THREE.Mesh(B, material), h); g.scale.setScalar(1.1 + (i % 3) * 0.1); group.add(g); list.push([g, h]); }
  return { object: group, update(dt, t) { list.forEach(([g, h], i) => { const a = t * 0.045; g.position.set(Math.cos(a) * 5 + (i - 3) * 2.3, 0.35, Math.sin(a) * 5 + Math.sin(i * 2.4) * 0.9); g.rotation.y = -a; h.rotation.y = Math.sin(t * 2.1 + i * 0.7) * 0.75; h.rotation.z = Math.sin(t * 2.1 + i * 0.7) * 0.12; }); } };
}
export const LOW_LIVE = { spoonbills };
