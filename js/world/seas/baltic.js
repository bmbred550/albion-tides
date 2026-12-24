/**
 * The finds of the Baltic as they look from the sea, in the same form as ../lowsights.js.
 * BUILD draws into a Kit whose front (+z) looks out to sea; LIVE, RELICS and WILD return { object, update }.
 */
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { shoreDist, seaward } from '../coast.js';
import { groundHeight } from '../land.js';
import { waveHeight } from '../water.js';
import { rng } from '../noise.js';
import { townView } from '../harbour.js';

/** [min, max] distance from the shore (below 0 on land), and how near a hull may come. */
export const RULE = {
  kronborg: [-22, -13], chalkwall: [1, 4], cragcastle: [-24, -14], watercastle: [-22, -14], tallspire: [-32, -20], cragtower: [-13, -7], picturestones: [-13, -7], ambershore: [-3, 1], raukar: [0, 5],
  twincastles: [-20, -12], uraniborg: [-60, -9], shipstones: [-16, -9], bluemaiden: [-60, -4], drownedcity: [16, 900], dryharbour: [-13, -7], ironisle: [-60, -4], walkingdune: [-22, -12], canonstower: [-24, -14],
};
export const HIT = { drownedcity: 0, raukar: 6 };
/** For the linked finds: how far from the shoreline the model stands. */
export const RELIC_SHORE = { templecliff: -13, monsterhead: 40, craterlake: -24, iceroad: 70 };

const BRICK = '#a5563f', DARK = '#87432f', STONE = '#c3b697', PALE = '#ddd2b8', GREY = '#8b8a84', COPPER = '#6fa58c', TILE = '#a8503a', SLATE = '#55626c', WOOD = '#5a4028', CHALK = '#f1ede0', GRASS = '#6f8a45', DOOR = '#2c211a';

/** A flat disc of ground or water. */
function disc(k, x, y, z, a, b, color, n = 20) { for (let i = 0; i < n; i++) { const p = i / n * 6.2832, q = (i + 1) / n * 6.2832; k.tri([x + Math.cos(q) * a, y, z + Math.sin(q) * b], [x + Math.cos(p) * a, y, z + Math.sin(p) * b], [x, y, z], color); } }
/** A rounded heap: grass, sand or snow. */
function heap(k, x, z, a, b, h, colors, y0 = -0.5, n = 16) {
  const M = 5, P = (i, j) => { const t = i / n * 6.2832, q = j / M; return [x + Math.cos(t) * a * q, y0 + (h - y0) * (1 - q * q) ** 0.85, z + Math.sin(t) * b * q]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const c = colors[(i + j) % colors.length]; if (j) k.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), c); else k.tri(P(0, 0), P(i + 1, 1), P(i, 1), c); }
}
/** Both faces of a thin sheet: flags, sails, wings. */
function sheet(k, a, b, c, d, color) { k.quad(a, b, c, d, color); k.quad(d, c, b, a, color); }
function flag(k, x, y, z, w, field, cross) { k.box(x, y - 5, z, 0.14, 5, 0.14, WOOD); sheet(k, [x, y - 2, z], [x + w, y - 2.1, z + 0.3], [x + w, y - 0.1, z + 0.3], [x, y, z], field); if (cross) { sheet(k, [x, y - 1.2, z + 0.04], [x + w, y - 1.3, z + 0.34], [x + w, y - 0.9, z + 0.34], [x, y - 0.8, z + 0.04], cross); sheet(k, [x + w * 0.3, y - 2, z + 0.13], [x + w * 0.42, y - 2, z + 0.17], [x + w * 0.42, y, z + 0.17], [x + w * 0.3, y, z + 0.13], cross); } }
/** A round tower with a cone, or a flat battered top without a colour for the roof. */
function round(k, x, z, r, h, wall, roof, tall = 1.6) { k.cyl(x, -3, z, r * 1.06, r, h + 3, wall, 12); if (roof) { k.cyl(x, h, z, r * 1.1, r * 1.1, 0.4, PALE, 12); k.spire(x, h + 0.4, z, r * 1.18, r * tall, roof, 12); } }
/** A Renaissance spire: bulb, lantern and needle. */
function lantern(k, x, y, z, r, color) { k.cyl(x, y, z, r, r * 1.25, r * 0.7, color, 8); k.cyl(x, y + r * 0.7, z, r * 1.25, r * 0.55, r * 0.9, color, 8); k.cyl(x, y + r * 1.6, z, r * 0.45, r * 0.45, r * 1.1, PALE, 8); k.cyl(x, y + r * 2.7, z, r * 0.7, 0, r * 3, color, 8, false); }
/** A gable that climbs in steps, across x, on the front of a house. */
function steps(k, x, y, z, w, color, n = 4) { for (let i = 0; i < n; i++) k.box(x, y + i * w * 0.2, z, w * (1 - i / n * 0.85), w * 0.21, 0.4, color); }
function cottage(k, x, z, w, wall, roof = '#8b7443') { k.box(x, -2, z, w, 4, w * 0.8, wall); k.roof(x, 2, z, w, w * 0.45, w * 0.8, roof, wall, 0.3); k.box(x, 0, z + w * 0.4 + 0.03, 0.7, 1.4, 0.06, DOOR); k.window(x + w * 0.28, 0.8, z + w * 0.4 + 0.02, 0.5, 0.5); }
function pine(k, x, y, z, h, c = '#3f5c3a') { k.cyl(x, y - 1, z, 0.22, 0.14, h * 0.6 + 1, '#7a4f36', 5); for (let i = 0; i < 3; i++) k.cyl(x, y + h * (0.32 + i * 0.2), z, h * (0.24 - i * 0.05), 0, h * 0.36, c, 7, false); }

export const BUILD = {
  kronborg(k) { // four wings of pale stone under copper, and guns to the Sound
    k.box(0, -3, 2, 34, 5, 27, '#7d8f56', 0.9); k.box(0, 2, 0, 24, 0.5, 20, '#a9a08a');
    for (const [x, z, w, d] of [[0, 8, 22, 4], [0, -8, 22, 4]]) { k.box(x, 2, z, w, 7.4, d, STONE); k.roof(x, 9.4, z, w, 3.2, d, COPPER, STONE, 0.2); for (let i = 0; i < 7; i++) { k.window(-8.4 + i * 2.8, 3.8, z + 2.02, 0.7, 1.4); k.window(-8.4 + i * 2.8, 6.8, z + 2.02, 0.7, 1.2); } }
    for (const x of [-9, 9]) { k.box(x, 2, 0, 4, 7.4, 12, STONE); for (const e of [-1, 1]) k.quad([x + e * 2.2, 9.3, e * 6], [x + e * 2.2, 9.3, -e * 6], [x, 12.4, -e * 6], [x, 12.4, e * 6], COPPER); }
    k.box(-3.5, 9.4, 10.1, 3.4, 3, 0.6, PALE); k.roof(-3.5, 12.4, 10.1, 3.4, 1.4, 0.6, COPPER, PALE); k.box(4, 9.4, 10.1, 3.4, 3, 0.6, PALE); k.roof(4, 12.4, 10.1, 3.4, 1.4, 0.6, COPPER, PALE);
    k.box(10.4, 2, 9.4, 4.2, 14, 4.2, STONE); lantern(k, 10.4, 16, 9.4, 2.1, COPPER); k.box(-10.6, 2, 9.4, 3.2, 9.6, 3.2, STONE); lantern(k, -10.6, 11.6, 9.4, 1.6, COPPER); k.box(-10.4, 2, -9, 3.4, 11, 3.4, STONE); k.spire(-10.4, 13, -9, 2.6, 5, COPPER, 8);
    for (let i = 0; i < 8; i++) { const x = -12 + i * 3.4; k.box(x, 2, 14.2, 1.7, 1, 1.5, '#8f8672'); k.box(x + 1.7, 2.5, 15, 0.42, 0.42, 2.2, '#2b2826'); }
    flag(k, 0, 17.4, 0, 5, '#b3262d', '#f4efe2');
  },
  chalkwall(k, r) { // white cliffs under a beech wood, higher than Dover for their width
    for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5, h = 15 + Math.sin(i * 1.9) * 4 + (i === 4 ? 5 : 0); k.rock(x, h * 0.34, -3 - (i % 2) * 2.5, 5.4, CHALK, 30 + i, h / 7.6, 2, GRASS); if (i % 2) k.spire(x + 2, 0, 1.4, 2.3, h * 0.75, '#e6e1d2', 6); }
    for (let i = 0; i < 26; i++) { const x = -27 + r() * 54; k.rock(x, 17 + Math.sin((x + 26) / 6.5 * 1.9) * 3, -7 - r() * 5, 1.7 + r(), ['#5f8a3e', '#6f9a49', '#4f7a38'][i % 3], i, 0.8, 0); }
    for (let i = 0; i < 12; i++) k.rock(-24 + r() * 48, -0.1, 4 + r() * 3, 0.5 + r() * 0.8, i % 3 ? CHALK : '#4d4a48', i, 0.6, 0);
  },
  cragcastle(k, r) { // a brick stronghold on a bare headland, half of it alive
    k.rock(0, -2, 0, 17, '#777a72', 8, 0.42, 2, GRASS); k.rock(9, -1, 9, 7, '#6d7068', 9, 0.6, 1);
    const Y = 4.6; k.box(0, Y - 3, -2, 24, 5.6, 1.2, BRICK); k.box(0, Y - 3, 8, 20, 5, 1.2, BRICK); for (const x of [-11, 11]) k.box(x, Y - 3, 3, 1.2, 5.3, 10, BRICK); for (const x of [-8, -3, 3, 8]) k.battlement(x, Y + 2, 8, 4, 1, BRICK, 3);
    k.box(-2, Y - 3, 1, 6.4, 17, 6.4, BRICK); for (const y of [Y + 3, Y + 7, Y + 10.6]) { k.window(-3.3, y, 4.22, 0.7, 1.4); k.window(-0.7, y, 4.22, 0.7, 1.4); } k.roof(-2, Y + 14, 1, 6.4, 3.4, 6.4, TILE, BRICK, 0.2);
    k.box(6.4, Y - 2, 1, 6, 7, 5, DARK); k.roof(6.4, Y + 5, 1, 6, 3, 5, TILE, DARK, 0.2); k.box(-8.4, Y - 2, 2, 3.4, 8, 3.4, BRICK); for (let i = 0; i < 5; i++) k.box(-9.6 + i * 0.6, Y + 6, 2, 0.6, 0.5 + r() * 1.8, 3.4, BRICK);
    flag(k, -2, Y + 22.5, 1, 4, '#b3262d', '#f4efe2');
  },
  watercastle(k) { // round towers with green caps, standing in the sea
    k.rock(0, -2, 0, 15, '#8a8983', 14, 0.26, 1, GRASS); k.box(0, -2, 0, 19, 8, 15, PALE, 0.98); for (let i = 0; i < 5; i++) k.window(-6 + i * 3, 3, 7.5, 0.7, 1.3);
    for (const e of [-1, 1]) k.quad([e * 9.6, 6, 7.6 * e], [e * -9.6, 6, 7.6 * e], [e * -9.6, 9.4, 4 * e], [e * 9.6, 9.4, 4 * e], TILE); k.box(0, 6, 0, 18.6, 3.2, 8, TILE, 0.96);
    for (const [x, z, h] of [[-9.6, 7.6, 10], [9.6, 7.6, 10], [-9.6, -7.6, 11.5], [9.6, -7.6, 11.5]]) { round(k, x, z, 3, h, PALE, null); k.cyl(x, h, z, 3.3, 2.6, 1.6, COPPER, 12); k.cyl(x, h + 1.6, z, 2.6, 1, 1.4, COPPER, 12); lantern(k, x, h + 3, z, 0.9, COPPER); k.window(x, 4, z + 3.04, 0.6, 1.2); }
    k.box(0, 0.6, 12.6, 2.4, 0.4, 10.4, '#7a5a3a', 1, true); for (const z of [10, 13, 16]) for (const e of [-1, 1]) k.box(e, -2, z, 0.25, 2.8, 0.25, WOOD); k.box(0, -1, 7.8, 4, 9, 1.4, STONE); k.box(0, 1, 8.54, 1.8, 2.8, 0.08, DOOR); flag(k, 0, 17, 0, 4.4, '#2f5f95', '#e8bd3a');
  },
  tallspire(k, r) { // a town wall with red caps, and one spire above everything on the sea
    k.box(0, -4, -4, 12, 13, 18, '#b9ae94'); k.box(0, 9, -4, 12, 0.4, 18, PALE); for (const e of [-1, 1]) k.quad([e * 6.3, 9, e * 5], [e * 6.3, 9, e * -13], [0, 15.6, e * -13], [0, 15.6, e * 5], TILE);
    k.box(0, -4, 7.6, 7.4, 26, 7.4, '#b9ae94', 0.96); for (const y of [4, 11, 17]) k.window(0, y, 11.34, 1.1, 2.6); k.cyl(0, 22, 7.6, 4.6, 0, 27, COPPER, 8, false); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) k.spire(a, 22, 7.6 + b, 0.9, 4, COPPER, 6); k.box(0, 48.6, 7.6, 0.16, 2.4, 0.16, '#d9b44a'); k.box(0, 50, 7.6, 1, 0.16, 0.16, '#d9b44a');
    for (let i = 0; i < 7; i++) { const x = -24 + i * 8; if (x) round(k, x, 12.6, 2, 6, '#a9a08a', TILE, 1.7); if (i < 6) { k.box(x + 4, -3, 12.6, 6, 7, 1.2, '#a9a08a'); k.battlement(x + 4, 4, 12.6, 6, 1.1, '#a9a08a', 4); } }
    for (let i = 0; i < 12; i++) { const x = (i < 6 ? -9 - i * 3 : 9 + (i - 6) * 3), z = 3 + (i % 3) * 2.6; k.box(x, -3, z, 2.8, 6.4 + r() * 2, 4, [PALE, '#d8c08a', '#c9b99a'][i % 3]); k.roof(x, 4.6, z, 2.8, 2.2, 4, TILE, PALE, 0.15); }
  },
  cragtower(k, r) { // a lantern on the last rock of Sweden, and the holes under it
    k.rock(0, -1, -3, 13, '#7b6d66', 5, 0.95, 2, '#7d8f56'); k.rock(9, -1, 3, 6.6, '#6f625c', 6, 0.8, 1); k.rock(-10, -1, 2, 7, '#746760', 7, 0.7, 1, '#7d8f56'); for (const [x, y, z, q] of [[-3, 1.2, 8.6, 1.9], [4.4, 0.8, 8.4, 1.4]]) k.rock(x, y, z, q, '#1e1a19', 9, 1.2, 1);
    k.cyl(0, 9, -3, 2.3, 2, 7, PALE, 10); k.cyl(0, 16, -3, 2.5, 2.5, 0.4, GREY, 10); k.glow = 2.4; k.cyl(0, 16.6, -3, 1.1, 0.9, 1.5, '#d9963f', 7); k.glow = 0; for (let i = 0; i < 6; i++) k.box(Math.cos(i * 1.047) * 1.8, 16.4, -3 + Math.sin(i * 1.047) * 1.8, 0.18, 2.3, 0.18, '#4a463e'); k.cyl(0, 18.7, -3, 2.4, 0, 1.9, SLATE, 10);
    for (let i = 0; i < 7; i++) k.rock(-12 + r() * 24, -0.3, 8 + r() * 4, 0.7 + r(), '#6f625c', i, 0.7, 0);
  },
  picturestones(k) { // tall slabs with round heads, painted red and white long ago
    for (const [x, z, s, a] of [[-6.5, 0, 1, 0.15], [0, 1.4, 1.3, 0], [6.5, -0.4, 1.05, -0.2], [11.6, -3, 0.7, -0.4]]) {
      k.at(k.ox + Math.cos(k.face) * x + Math.sin(k.face) * z, k.oy, k.oz - Math.sin(k.face) * x + Math.cos(k.face) * z, k.face + a, s); const E = [[1.2, -1], [1.28, 3], [1.15, 3.5], [1.62, 3.9], [1.75, 4.5], [1.4, 5.2], [0.7, 5.6], [0, 5.7]], C = '#cbbfa4', T = 0.28; // half of a mushroom, cut from a slab
      for (let i = 0; i < E.length - 1; i++) { const [a, y0] = E[i], [b, y1] = E[i + 1]; k.quad([-a, y0, T], [a, y0, T], [b, y1, T], [-b, y1, T], C); k.quad([a, y0, -T], [-a, y0, -T], [-b, y1, -T], [b, y1, -T], C); k.quad([a, y0, T], [a, y0, -T], [b, y1, -T], [b, y1, T], '#aea28a'); k.quad([-a, y0, -T], [-a, y0, T], [-b, y1, T], [-b, y1, -T], '#aea28a'); }
      const g = (x0, y0, x1, y1, w, c) => { const d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d * w, ny = (x1 - x0) / d * w; k.quad([x0 - nx, y0 - ny, 0.3], [x1 - nx, y1 - ny, 0.3], [x1 + nx, y1 + ny, 0.3], [x0 + nx, y0 + ny, 0.3], c); }, R = '#a8412e';
      g(-0.95, 0.9, 0.95, 0.9, 0.12, R); g(-0.95, 0.9, -1.15, 1.5, 0.08, R); g(0.95, 0.9, 1.15, 1.5, 0.08, R); g(0, 0.9, 0, 2.7, 0.05, R); k.quad([-0.8, 1.6, 0.3], [0.8, 1.6, 0.3], [0.8, 2.6, 0.3], [-0.8, 2.6, 0.3], '#eadfc4'); for (let i = 0; i < 4; i++) g(-0.8 + i * 0.53, 1.6, -0.8 + i * 0.53, 2.6, 0.03, R); for (let i = 0; i < 10; i++) { const p = i * 0.628, q = p + 0.628; g(Math.cos(p) * 0.55, 4.25 + Math.sin(p) * 0.55, Math.cos(q) * 0.55, 4.25 + Math.sin(q) * 0.55, 0.06, R); }
    }
    k.at(k.ox, k.oy, k.oz, k.face);
  },
  ambershore(k, r) { // a sandy bluff, nets on poles, and a gallows for whoever picks up a stone
    heap(k, 0, -9, 26, 9, 7, ['#d9c690', '#d5c18b', '#dccb97']); for (let i = 0; i < 8; i++) pine(k, -21 + i * 6, 3.4, -10 - (i % 2) * 2, 5 + r() * 2);
    k.box(-13, -1, 1, 0.35, 7.5, 0.35, WOOD); k.box(-9.6, -1, 1, 0.35, 7.5, 0.35, WOOD); k.box(-11.3, 6.3, 1, 4.4, 0.35, 0.35, WOOD); k.box(-11.3, 4.6, 1, 0.07, 1.8, 0.07, '#8d8264');
    for (let i = 0; i < 3; i++) { const x = 1 + i * 4.6; k.at(k.ox + Math.cos(k.face) * x + Math.sin(k.face) * 5, k.oy, k.oz - Math.sin(k.face) * x + Math.cos(k.face) * 5, k.face + i * 0.7); k.box(0, -0.6, 0, 0.8, 1.7, 0.6, ['#6b4a2f', '#4e5a63', '#7a3f30'][i]); k.box(0, 1.1, 0, 0.5, 0.55, 0.5, '#d9a27a'); k.cyl(0.8, -0.4, 0.4, 0.07, 0.07, 4.4, WOOD, 5); k.cyl(0.8, 3.8, 0.4, 0.2, 0.9, 1.3, '#a59a80', 8, false); } k.at(k.ox, k.oy, k.oz, k.face);
    k.glow = 0.7; for (let i = 0; i < 26; i++) k.rock(-16 + r() * 32, 0.25, 2.4 + r() * 3, 0.16 + r() * 0.24, ['#e8a62c', '#d98a1f', '#f1c04a'][i % 3], i, 0.7, 0); k.glow = 0;
  },
  raukar(k, r) { // tall stones with heads, necks and hats, as if a crowd had stopped at the water
    for (const [x, z, h, w, lean] of [[-14, 0, 6, 1.9, 0.3], [-9, 2.6, 9, 2.1, -0.2], [-4, -1, 5, 1.7, 0.4], [1, 1.6, 11, 2.4, 0.5], [6, -0.6, 7, 2, -0.5], [10.4, 2.4, 9.4, 2, 0.2], [15, 0, 5.4, 1.8, -0.3]]) { const c = ['#bdb5a2', '#aaa28f', '#c9c1ad'][r() * 3 | 0]; k.rock(x, h * 0.16, z, w, c, x + 40, h * 0.17 / w + 0.35, 1); k.rock(x + lean * 0.5, h * 0.5, z, w * 0.72, c, x + 41, h * 0.24 / w, 1); k.rock(x + lean, h * 0.84, z + 0.3, w * 0.95, c, x + 42, h * 0.13 / w + 0.12, 1); k.rock(x + lean * 1.6, h * 0.82, z + w * 0.8, w * 0.28, c, x + 43, 0.8, 0); }
    for (let i = 0; i < 20; i++) k.rock(-18 + r() * 36, -0.2, -3 + r() * 9, 0.4 + r() * 0.6, '#d2cab7', i, 0.5, 0);
  },
  twincastles(k) { // a white tower and a black fort, with one river between them
    disc(k, 0, 0.35, 4, 4.4, 17, '#4e7680'); k.box(-13, -3, 0, 15, 7.4, 13, PALE); k.battlement(-13, 4.4, 0, 15, 13, PALE, 6); k.box(-11.4, 0, -1, 6.4, 19, 6.4, '#ebe4d2', 0.95); for (const y of [7, 12, 16]) k.window(-11.4, y, 2.2, 0.7, 1.4); k.cyl(-11.4, 19, -1, 4.2, 3.2, 1.2, TILE, 8); lantern(k, -11.4, 20.2, -1, 1.7, TILE); flag(k, -18, 13, 4, 4, '#2f5f95', '#e8bd3a');
    k.box(16, -3, -1, 22, 8.4, 15, '#6e6a62'); k.battlement(16, 5.4, -1, 22, 15, '#6e6a62', 8); for (const [x, z] of [[5.4, 6.4], [16, 7], [26.8, 6.4], [5.4, -8.4], [26.8, -8.4]]) { round(k, x, z, 3.1, 8.6, '#625e57', null); k.spire(x, 8.6, z, 3.6, 4, '#4c3a29', 10); } k.box(16, 5, -3, 4, 5, 4, '#ebe4d2'); k.cyl(16, 10, -3, 1.4, 1.9, 1, '#d9b44a', 10); k.cyl(16, 11, -3, 1.9, 0, 2, '#d9b44a', 10);
  },
  uraniborg(k, r) { // a small palace of domes in a square garden, on an empty island
    k.box(0, -4, 0, 28, 4.8, 28, '#6f8a45', 0.94); for (const [x, z, w, d] of [[0, 13, 26, 1.2], [0, -13, 26, 1.2], [13, 0, 1.2, 26], [-13, 0, 1.2, 26]]) k.box(x, 0.4, z, w, 1.9, d, '#8f8672'); for (let i = 0; i < 28; i++) { const x = -10.5 + (i % 7) * 3.5, z = [-10, -7.4, 7.4, 10][i / 7 | 0]; if (Math.abs(x) > 1) k.rock(x, 1.5, z, 0.9, i % 2 ? '#4f7a38' : '#6f9a49', i, 1, 0); }
    k.box(0, 0.6, 0, 8, 7, 8, BRICK); for (const y of [2.4, 5.2, 7.4]) k.box(0, y, 0, 8.15, 0.3, 8.15, PALE); for (const e of [-1, 1]) { k.window(e * 2.4, 2.8, 4.02, 0.8, 1.7); k.window(e * 2.4, 5.7, 4.02, 0.7, 1.3); }
    for (const e of [-1, 1]) { k.cyl(e * 6.4, 0.6, 0, 2.7, 2.7, 6, BRICK, 12); k.cyl(e * 6.4, 6.6, 0, 3, 3, 0.4, PALE, 12); k.cyl(e * 6.4, 7, 0, 2.9, 0, 3.4, '#8d9a94', 12); k.cyl(e * 10.4, 0.6, 0, 1.5, 1.5, 4, PALE, 10); k.cyl(e * 10.4, 4.6, 0, 1.7, 0, 2.2, '#8d9a94', 10); }
    k.roof(0, 7.6, 0, 8, 3, 8, COPPER, BRICK, 0.3); k.cyl(0, 9.6, 0, 2.2, 2.2, 2.6, PALE, 8); lantern(k, 0, 12.2, 0, 2, COPPER); k.box(0, 20.6, 0, 0.12, 1.4, 0.12, '#d9b44a'); k.box(0, 21.4, 0, 1.5, 0.3, 0.1, '#d9b44a'); k.box(0, 0.8, 4.2, 2.2, 3.4, 0.5, PALE); k.box(0, 0.8, 4.48, 1.2, 2.2, 0.06, DOOR);
    for (const [x, z] of [[-13, 13], [13, 13], [-13, -13], [13, -13]]) { k.box(x, 0, z, 3, 4, 3, PALE); k.roof(x, 4, z, 3, 2, 3, TILE, PALE, 0.2); }
    for (const [x, z, q] of [[18, 7, 1.9], [21, 3, 1.5], [18.5, 1, 1.6]]) { k.cyl(x, -1.2, z, q, q, 1.6, PALE, 10); k.cyl(x, 0.4, z, q, q * 0.72, q * 0.5, COPPER, 10); k.cyl(x, 0.4 + q * 0.5, z, q * 0.72, 0, q * 0.4, COPPER, 10); } // the second observatory: only its lids show
  },
  shipstones(k) { // standing stones in the outline of a ship, on a grass bluff
    heap(k, 0, 0, 24, 13, 1.2, [GRASS, '#7a934d', '#64803f'], -4, 22); const N = 28;
    for (let i = 0; i < N; i++) { const t = i / N * 6.2832, x = Math.cos(t) * 15, z = Math.sin(t) * 5.4 * (1 - Math.abs(Math.cos(t)) ** 3 * 0.55); k.rock(x, 1.7, z, 0.72, i % 3 ? '#97928a' : '#86817a', i, 2.1, 0); }
    for (const e of [-1, 1]) k.rock(e * 16.4, 2.6, 0, 1, '#a39d92', 50 + e, 2.9, 0); for (const [x, z] of [[7, 8.6], [-9, 9], [2, 10]]) k.rock(x, 0.4, z, 0.45, '#f3efe4', x, 0.8, 0);
  },
  bluemaiden(k, r) { // one round dome of red rock and dark wood, alone in the strait
    k.rock(0, -3, 0, 19, '#9a6f66', 61, 0.75, 2); k.rock(7, -2, 5, 11, '#8a625b', 62, 0.6, 1); k.rock(-10, -2, 3, 10, '#93685f', 63, 0.55, 1);
    for (let i = 0; i < 60; i++) { const a = i * 2.4, q = Math.sqrt(i) * 1.75; k.rock(Math.cos(a) * q, 12.5 - q * q * 0.055, Math.sin(a) * q - 1, 1.5 + r() * 0.8, ['#33523a', '#3f6142', '#2c4833'][i % 3], i, 1, 0); }
    for (let i = 0; i < 26; i++) { const t = i * 0.47, R = 0.8 + i * 0.11; k.rock(6 + Math.cos(t) * R, 4.4 - i * 0.035, 11 + Math.sin(t) * R * 0.7, 0.24, '#d8d0bd', i, 0.7, 0); } // the maze of pebbles
  },
  drownedcity(k, r) { // towers and roofs that the water has let through, in the slack of the evening
    k.glow = 0.35; const C = ['#8fa79b', '#7e988f', '#a0b3a3'];
    for (const [x, z, w, h] of [[-9, 2, 3.4, 1.4], [0, -2, 4.4, 2.6], [8.6, 3, 3, 1], [3.4, 8, 2.6, 0.5], [-5, -8, 3, 0.8]]) { k.box(x, -3, z, w, h + 3, w, C[(x + 20) % 3 | 0]); for (let i = 0; i < 4; i++) k.box(x + (i < 2 ? -1 : 1) * w * 0.34, h, z + (i % 2 ? -1 : 1) * w * 0.34, w * 0.25, 0.5 + r() * 0.5, w * 0.25, C[i % 3]); }
    k.spire(0, 2.6, -2, 2.2, 5.6, '#7e988f', 8); k.box(0, 8, -2, 0.12, 1.2, 0.12, '#d9c67a'); k.box(0, 8.6, -2, 0.7, 0.12, 0.12, '#d9c67a');
    for (let i = 0; i < 22; i++) { const x = -13 + r() * 26, z = -11 + r() * 22; k.box(x, -0.7, z, 1.8 + r(), 0.75, 0.6, C[i % 3]); } k.glow = 0;
  },
  dryharbour(k, r) { // boathouses and a jetty, a long way from the sea
    for (let i = 0; i < 9; i++) k.box(-1, -2, -2 + i * 1.7, 0.3, 3.7, 0.3, WOOD), k.box(1.4, -2, -2 + i * 1.7, 0.3, 3.7, 0.3, WOOD); k.box(0.2, 1.7, 4.8, 3, 0.25, 15, '#8d8264', 1, true);
    for (const [x, z, c] of [[-13, -3, '#a13f2f'], [-8, -4, '#8f3829'], [7, -4, '#a13f2f'], [12.4, -3, '#96402e'], [17, -5, '#8f3829']]) { k.box(x, -2, z, 3.8, 5, 6, c); for (const e of [-1, 1]) k.quad([x + e * 2.2, 2.8, z + e * 3.3], [x + e * 2.2, 2.8, z - e * 3.3], [x, 5.4, z - e * 3.3], [x, 5.4, z + e * 3.3], '#6e6a55'); k.tri([x - 1.9, 3, z + 3], [x + 1.9, 3, z + 3], [x, 5.3, z + 3], c); k.box(x, -0.2, z + 3.03, 2.4, 2.8, 0.06, DOOR); }
    for (let i = 0; i < 24; i++) k.rock(-16 + r() * 34, 0.1, 1 + r() * 9, 0.4 + r() * 0.6, i % 3 ? '#9a958b' : '#7d8f56', i, 0.6, 0); k.box(-5.4, 0.1, 5, 1.7, 1, 5, '#6b4a30', 1.15, true); // a boat left where the water left it
    for (const y of [0.6, 1.5, 2.4]) k.box(5, y, 6.9, 2.4, 0.16, 0.1, '#efe6d2'); k.rock(5, 0.6, 5.4, 2.3, '#8b8a84', 77, 1.3, 1); for (let i = 0; i < 6; i++) pine(k, -18 + i * 7.4, 0, -10, 7 + r() * 2);
  },
  ironisle(k, r) { // black rock with rust running down it
    k.rock(0, -2, 0, 14, '#54423d', 71, 0.36, 2); k.rock(-11, -1, 3, 6, '#6e4636', 72, 0.4, 1); k.rock(12, -1, 2, 6.4, '#3f3b3d', 73, 0.36, 1); for (let i = 0; i < 9; i++) k.rock(-9 + i * 2.3, 1.6 + Math.sin(i) * 0.8, 7 - Math.abs(i - 4) * 0.6, 1, i % 2 ? '#8a4a2c' : '#a3592f', i, 0.6, 0);
    for (let i = 0; i < 7; i++) pine(k, -10 + i * 3.4, 2.2, -4 - (i % 2) * 2, 4.4 + r() * 2.4, '#35502f'); k.box(4, 2, 4, 0.3, 6, 0.3, WOOD); k.cyl(4, 8, 4, 0.8, 0.8, 0.9, '#a13f2f', 8);
  },
  walkingdune(k, r) { // a hill of sand with a village going under it
    heap(k, -3, -5, 30, 14, 14, ['#e8d7a4', '#e4d29d', '#ebdba9'], -3, 24); heap(k, 20, -2, 15, 9, 7, ['#e8d7a4', '#e4d29d'], -3); heap(k, -26, 0, 12, 8, 5, ['#e4d29d', '#e0cd98'], -3);
    k.box(12, 0, 6.6, 3.2, 5.4, 4.4, PALE); k.spire(12, 5.4, 6.6, 2.3, 4.6, SLATE, 4); k.box(17.4, 0.6, 7.2, 4, 1.4, 3.2, '#8d8264'); k.roof(17.4, 2, 7.2, 4, 1.7, 3.2, '#8b7443', '#8d8264', 0.3); k.roof(22.6, 0.6, 7, 4, 1.7, 3.2, '#7a6a3e', '#8d8264', 0.3); // roofs, each lower than the last
    for (let i = 0; i < 30; i++) { const x = -30 + r() * 54; k.box(x, 0.2, 7 + r() * 4, 0.08, 0.9 + r() * 0.7, 0.08, '#8f9a5a'); }
  },
  canonstower(k) { // a cathedral of brick on its own hill, with four thin turrets and a wall
    k.box(0, -4, 0, 40, 7, 26, GRASS, 0.8); const Y = 3; k.box(0, Y - 1, -2, 22, 9, 8, BRICK); k.roof(0, Y + 8, -2, 22, 7, 8, TILE, BRICK, 0.2); for (const [x, z] of [[-11, 2], [11, 2], [-11, -6], [11, -6]]) { k.cyl(x, Y - 1, z, 0.95, 0.95, 14, BRICK, 8); k.spire(x, Y + 13, z, 1.15, 5, SLATE, 8); } for (let i = 0; i < 6; i++) k.window(-8 + i * 3.2, Y + 1.6, 2.04, 0.8, 4.4); k.cyl(0, Y + 14.6, -2, 0.6, 0.6, 2, SLATE, 6); k.spire(0, Y + 16.6, -2, 0.8, 5, SLATE, 6);
    k.box(0, Y - 3, 9.6, 34, 5.6, 1.2, DARK); for (const x of [-12, -4, 4, 12]) k.battlement(x, Y + 2.6, 9.6, 6.6, 1, DARK, 4); k.box(-17, Y - 3, 9.6, 5, 11, 5, BRICK); k.roof(-17, Y + 8, 9.6, 5, 3, 5, TILE, BRICK, 0.2); k.window(-17, Y + 5, 12.12, 0.9, 1.4); // the canon's own tower
    k.box(17, Y - 3, 9, 6, 16, 6, BRICK); k.cyl(17, Y + 13, 9, 3.6, 2.4, 1.4, SLATE, 8); lantern(k, 17, Y + 14.4, 9, 1.5, SLATE);
  },
};
export const LIVE = {};

// ----- the linked finds

const facing = (spot) => { const f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); return Math.atan2(f.x, f.z); };
const stand = (k, spot, ry, material) => { const m = new THREE.Mesh(k.geometry(), material); m.position.set(spot.x, spot.y || 0, spot.z); m.rotation.y = ry; return m; };

/** Rügen's north cape: a chalk edge, a rampart as high as a mast, and the shape of a square hall. */
function templecliff(spot, material) {
  const k = new Kit(), r = rng(68), H = 13; k.rock(0, 2, -5, 15, CHALK, 5, 0.75, 2, GRASS); k.rock(-14, 1, -4, 9, CHALK, 6, 0.8, 1, GRASS); k.rock(14, 1, -5, 10, '#e6e1d2', 7, 0.8, 1, GRASS); k.box(0, 2, -7, 26, H - 2, 15, '#d9d3c0', 0.9); disc(k, 0, H + 0.05, -7, 13, 7.6, GRASS);
  for (let i = 0; i < 15; i++) { const a = Math.PI * (1.05 + i / 14 * 0.9); heap(k, Math.cos(a) * 12.4, -7 + Math.sin(a) * 6.4, 3, 2.4, H + 3.6, [GRASS, '#64803f'], H - 1, 8); }
  for (const [x, z] of [[-3, -9], [3, -9], [-3, -4], [3, -4]]) k.cyl(x, H - 0.5, z, 0.42, 0.36, 2 + r() * 2.2, '#6e5a44', 6); k.cyl(0, H - 0.5, -6.5, 1.3, 1.2, 1, GREY, 10);
  for (let i = 0; i < 10; i++) k.rock(-15 + r() * 30, 0, 6 + r() * 4, 0.7 + r(), CHALK, i, 0.7, 0); return { object: stand(k, spot, facing(spot), material) };
}
/** A monster with its mouth full, looking up out of nine fathoms of still water. */
function monsterhead(spot, material) {
  const k = new Kit(), O = '#5b4632', L = '#7d6344', group = new THREE.Group(); k.box(0, -7, -3, 1.6, 9, 1.6, O); k.box(0, 0.4, -1.6, 1.9, 2, 3.6, L); k.box(0, 1.6, 0.6, 1.7, 0.8, 3.4, L, 0.82); k.box(0, 0.1, 0.4, 1.5, 0.55, 2.8, O, 0.9);
  for (const e of [-1, 1]) { k.tri([e * 0.8, 2.3, -2.4], [e * 1.7, 4, -3], [e * 0.5, 2.3, -3.2], L); k.tri([e * 0.5, 2.3, -3.2], [e * 1.7, 4, -3], [e * 0.8, 2.3, -2.4], L); k.rock(e * 0.72, 2.3, -0.7, 0.42, '#e6d7a8', 4 + e, 1, 1); k.rock(e * 0.88, 2.36, -0.5, 0.18, '#1c1512', 7, 1, 0); for (let i = 0; i < 6; i++) k.spire(e * 0.62, 0.65, -0.6 + i * 0.42, 0.13, 0.6, '#efe6d2', 4); }
  k.box(0, 0.75, 1.5, 0.8, 0.8, 1.1, '#c39a78'); for (const e of [-1, 1]) k.box(e * 0.2, 1.2, 2.06, 0.13, 0.13, 0.05, '#1c1512'); k.box(0, 0.95, 2.06, 0.34, 0.1, 0.05, '#1c1512'); // the man in its mouth
  const head = new THREE.Mesh(k.geometry(), material); group.add(head); group.position.set(spot.x, 0, spot.z); head.scale.setScalar(1.7);
  const w = new Kit(), r = rng(95); for (let i = 0; i < 11; i++) w.box((i % 2 ? 1 : -1) * (3 + r()), -2.2, -13 + i * 2.1, 0.5, 2.1 + r() * 0.7, 0.6, O); group.add(new THREE.Mesh(w.geometry(), material)); const ry = facing(spot); group.rotation.y = ry;
  return { object: group, update(dt, t) { head.position.y = -0.9 + Math.sin(t * 0.7) * 0.35; head.rotation.z = Math.sin(t * 0.43) * 0.05; head.rotation.x = -0.12 + Math.sin(t * 0.5) * 0.03; } };
}
/** A round green pond in a round bank, where no pond should be. */
function craterlake(spot, material) {
  const k = new Kit(), r = rng(110), N = 26, R = 11; disc(k, 0, 0.7, 0, 8, 8, '#4c7a62', N);
  for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, P = (t, q, y) => [Math.cos(t) * q, y, Math.sin(t) * q], c = i % 2 ? '#8a8a72' : '#7c8266'; k.quad(P(b, 7.6, 0.6), P(a, 7.6, 0.6), P(a, R, 5.4), P(b, R, 5.4), c); k.quad(P(b, R, 5.4), P(a, R, 5.4), P(a, R + 7, -1.5), P(b, R + 7, -1.5), i % 2 ? GRASS : '#64803f'); if (i % 2) k.rock(Math.cos(a) * 9.4, 3 + r(), Math.sin(a) * 9.4, 0.9 + r() * 0.5, '#a9a595', i, 0.6, 0); }
  for (let i = 0; i < 18; i++) { const a = 3.4 + i * 0.16 + r() * 0.1, q = 12.5 + r() * 3; pine(k, Math.cos(a) * q, 3, Math.sin(a) * q, 5 + r() * 3, '#4c6e3c'); } return { object: stand(k, { ...spot, y: (spot.y || 0) + 0.4 }, facing(spot), material) };
}
/** The winter road: ice from shore to shore, a line of spruce tops, and a sledge upon it. */
function iceroad(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(1323), C = ['#e8eef0', '#dfe8ec', '#f1f5f5', '#d3dfe5']; group.position.set(spot.x, 0, spot.z);
  for (let i = 0; i < 150; i++) { const a = i * 2.4, q = Math.sqrt(i) * 3.1, x = Math.cos(a) * q * 1.5, z = Math.sin(a) * q; if (shoreDist(spot.x + x, spot.z + z) < 1) continue; k.cyl(x, -0.6, z, 3.7 + r() * 0.6, 3.4 + r() * 0.5, 1.05 + r() * 0.22, C[i % 4], 6); if (i % 13 === 0) k.rock(x + 1, 0.7, z, 0.9, '#cfe0e8', i, 0.8, 0); }
  for (let i = 0; i < 11; i++) { pine(k, -50 + i * 10, 0.5, Math.sin(i * 0.7) * 4 + 3, 3.6, '#35502f'); } group.add(new THREE.Mesh(k.geometry(), material));
  const s = new Kit(); for (const e of [-1, 1]) s.box(e * 0.7, 0, 0, 0.16, 0.2, 4.4, WOOD); s.box(0, 0.3, -0.4, 1.7, 0.9, 3, '#8a5a34'); s.box(0, 1.2, -0.9, 0.9, 1.3, 0.8, '#6f2f2a'); s.box(0, 2.5, -0.9, 0.5, 0.5, 0.5, '#d9a27a'); s.box(0, 2.9, -0.9, 0.7, 0.35, 0.7, '#4c3a29');
  s.box(0, 1.2, 4.2, 0.95, 1.1, 2.6, '#6b4a30'); s.box(0, 2, 5.6, 0.5, 1.4, 0.6, '#6b4a30'); s.box(0, 3, 6, 0.46, 0.55, 1.1, '#5b3e28'); for (const x of [-0.32, 0.32]) for (const z of [3.2, 5.2]) s.box(x, 0, z, 0.2, 1.3, 0.2, '#4f3422'); for (const e of [-1, 1]) s.box(e * 0.62, 1.1, 2.6, 0.09, 0.09, 4, WOOD);
  const sled = new THREE.Mesh(s.geometry(), material); group.add(sled);
  return { object: group, update(dt, t) { const x = ((t * 3) % 100) - 50; sled.position.set(x, 0.55, Math.sin((x + 50) / 10 * 0.7) * 4); sled.rotation.y = Math.PI / 2 - Math.cos((x + 50) / 10 * 0.7) * 0.25; } };
}
export const RELICS = { shore: RELIC_SHORE, build: { templecliff, monsterhead, craterlake, iceroad } };

// ----- creatures

/** A raft of small talking ducks with long tails, up and down like corks, and gone under one after another. */
function longtail(spot, material) {
  const k = new Kit(), W = '#f4f1e8', B = '#33292a'; k.rock(0, 0.12, 0, 0.42, W, 3, 0.62, 1); k.rock(0, 0.3, -0.05, 0.3, B, 4, 0.5, 1); k.rock(0, 0.1, 0.32, 0.25, B, 5, 0.8, 1); k.cyl(0, 0.25, 0.42, 0.12, 0.1, 0.34, W, 6); k.rock(0, 0.68, 0.46, 0.18, W, 6, 0.95, 1); k.box(0, 0.6, 0.68, 0.09, 0.08, 0.17, '#d98a94'); for (const e of [-1, 1]) k.box(e * 0.15, 0.56, 0.44, 0.07, 0.16, 0.13, B);
  k.tri([-0.05, 0.25, -0.35], [0.05, 0.25, -0.35], [0, 0.75, -1.45], B); k.tri([0.05, 0.25, -0.35], [-0.05, 0.25, -0.35], [0, 0.75, -1.45], B); const geo = k.geometry(), group = new THREE.Group(), r = rng(12), list = []; group.position.set(spot.x, 0, spot.z);
  for (let i = 0; i < 20; i++) { const m = new THREE.Group(), a = i * 2.4, q = 1.6 + Math.sqrt(i) * 2; m.add(new THREE.Mesh(geo, material)); m.scale.setScalar(1.7); m.userData = { x: Math.cos(a) * q, z: Math.sin(a) * q, ph: i * 0.55, turn: r() * 6.28 }; group.add(m); list.push(m); }
  return { object: group, birds: true, lead: list[0], perform: 0, slots: list.slice(0, 8).map((m) => ({ holder: m, own: [m.children[0]], size: 1.9, foot: true, clip: ['swim', 'sit'] })), update(dt, t, fx) {
    const show = (this.perform = Math.max(0, this.perform - dt)); for (const m of list) { const q = m.userData, s = show ? 0 : Math.max(0, Math.sin(t * 0.32 + q.ph) - 0.72) * 6, x = q.x + Math.sin(t * 0.13 + q.ph) * 1.2, z = q.z + Math.cos(t * 0.11 + q.ph) * 1.2; m.position.set(x, waveHeight(spot.x + x, spot.z + z, t) - Math.min(1.4, s), z); m.rotation.set(Math.min(1.1, s), q.turn + Math.sin(t * 0.2 + q.ph) * 0.5, 0, 'YXZ'); if (fx && s > 0.05 && s < 0.12 && Math.random() < 0.3) fx.splash(spot.x + x, 0.4, spot.z + z, 0.3); }
  } };
}
/** One great head crossing a channel, with a rack like two open hands, and a calf behind it. */
function elk(spot, material) {
  const make = (horns) => { const k = new Kit(), C = '#4b382b', D = '#3b2b21', P = '#cbb58c'; k.rock(0, -0.35, -1.5, 1.25, C, 4, 0.62, 1); k.rock(0, 0.15, -0.5, 0.85, D, 5, 0.85, 1); k.box(0, 0.05, 0.4, 0.72, 1.35, 0.95, C, 0.85); k.box(0, 0.95, 1.15, 0.56, 0.62, 1.7, C, 0.9); k.rock(0, 1.05, 2.05, 0.4, D, 6, 0.85, 1); k.box(0, 0.05, 0.95, 0.12, 0.9, 0.3, D);
    for (const e of [-1, 1]) { k.box(e * 0.29, 1.35, 0.9, 0.06, 0.12, 0.14, '#120e0b'); k.tri([e * 0.3, 1.5, 0.35], [e * 0.95, 1.85, 0.1], [e * 0.3, 1.2, 0.15], C); k.tri([e * 0.3, 1.2, 0.15], [e * 0.95, 1.85, 0.1], [e * 0.3, 1.5, 0.35], C); if (!horns) continue; k.box(e * 0.55, 1.6, 0.35, 0.8, 0.18, 0.2, P); sheet(k, [e * 0.9, 1.6, 0.6], [e * 0.9, 1.6, -0.1], [e * 2, 2.35, -0.5], [e * 2, 2.35, 0.9], P); for (let i = 0; i < 5; i++) { const z = -0.45 + i * 0.32; k.tri([e * 1.95, 2.3, z], [e * 1.95, 2.3, z + 0.2], [e * 2.45, 3, z + 0.1], P); k.tri([e * 1.95, 2.3, z + 0.2], [e * 1.95, 2.3, z], [e * 2.45, 3, z + 0.1], P); } } return k.geometry(); };
  const group = new THREE.Group(); group.position.set(spot.x, 0, spot.z); const list = [[true, 1.75, 0], [false, 1.15, -5.5]].map(([h, s, back]) => { const m = new THREE.Group(); m.add(new THREE.Mesh(make(h), material)); m.scale.setScalar(s); m.userData = back; group.add(m); return m; });
  return { object: group, lead: list[0], perform: 0, slots: list.map((m) => ({ holder: m, own: [m.children[0]], size: 5, clip: ['swim', 'idle'] })), update(dt, t, fx) { for (const m of list) { const a = t * 0.055 + m.userData / 17, x = Math.cos(a) * 17, z = Math.sin(a) * 17; m.position.set(x, waveHeight(spot.x + x, spot.z + z, t) * 0.7 + Math.sin(t * 2 + m.userData) * 0.08, z); m.rotation.y = -a; if (fx && Math.random() < dt * 2) fx.emit(1, spot.x + x, 0.5, spot.z + z, 0, 0.6, 0, 0.3, 0.8, 0.5, 1.2, 1.25, 1.28, 0.3); } } };
}
export const WILD = { longtail, elk };
export const WILD_WATER = { longtail: 40, elk: 12 };

// ----- the towns

const RED = ['#a5563f', '#8f4a3a', '#b8684a', '#c98a66', '#9a5240'], TILES = ['#a84f38', '#8c4636', '#b5603f', '#9c5a40'];
/** A round tower with a hat, at the place that is set. */
const tower = (k, x, z, R, h, wall, hat, up = 1.4) => { k.cyl(x, -3, z, R, R * 0.96, h + 3, wall, 10); k.spire(x, h, z, R * 1.16, R * up * 1.6, hat, 10); };
export const TOWNS = {
  copenhagen: townView({ seed: 1588, houses: 105, walls: [...RED, '#d8b98a', '#e6d3ab'], roofs: TILES, shape: 'steps', size: [2.5, 4.4, 4.4], churches: [[14, 34, '#a05a44', COPPER, true, 1.35], [34, 22, '#96503c', COPPER, true, 0.85]], cranes: [24, 40],
    extras(k, { at, put, take }) { const p = at(-22, 13); put(p, undefined, 1); k.box(0, -3, 0, 19, 9, 9, '#a5563f'); k.roof(0, 6, 0, 19, 4, 9, '#8c4636', '#a5563f'); tower(k, 9.5, 2.5, 2.6, 13, '#8f4a3a', '#3f6f9a', 2); k.cyl(9.5, 21, 2.5, 0.1, 0.1, 3, '#c9a13a', 5); for (const y of [21.6, 22.6, 23.6]) k.box(9.5, y, 2.5, 1.3 - (y - 21.6) * 0.3, 0.4, 0.3, '#e0b63a'); tower(k, -9, 3, 2.2, 8, '#a5563f', COPPER); take(p.x, p.z, 13); } }),
  luebeck: townView({ seed: 1463, houses: 120, walls: RED, roofs: TILES, shape: 'steps', size: [2.3, 4.6, 5.2], churches: [[-40, 26, '#96503c', COPPER, true, 1], [-20, 34, '#a05a44', COPPER, true, 1.45], [-6, 40, '#a05a44', COPPER, true, 1.2], [16, 34, '#96503c', COPPER, true, 1.15], [38, 26, '#8f4a3a', COPPER, true, 1]], cranes: [-24, 24],
    extras(k, { at, put, take }) { const p = at(2, 8); put(p); for (const e of [-1, 1]) tower(k, e * 4.4, 0, 3, 8, '#8f4a3a', '#5a636c', 1.7); k.box(0, -3, 0, 7, 11, 4, '#a5563f'); k.box(0, 0, 2.05, 2.4, 4, 0.2, '#231c17'); for (let i = 0; i < 3; i++) k.box(0, 8 + i * 1.2, 1, 6 - i * 2, 1.2, 0.8, '#a5563f'); take(p.x, p.z, 9);
      const q = at(20, 8); for (let i = 0; i < 5; i++) { put(at(15 + i * 3, 7)); k.box(0, -3, 0, 2.7, 9.5, 6, '#8f4a3a'); k.roof(0, 6.5, 0, 6, 2.4, 2.7, '#8c4636', '#8f4a3a'); } take(q.x, q.z, 9); } }),
  danzig: townView({ seed: 1343, houses: 120, walls: [...RED, '#e6d3ab', '#d9b48a'], roofs: TILES, shape: 'steps', size: [2.2, 4.8, 6], churches: [[-22, 40, '#a05a44', '#8c4636', false, 1.7], [20, 34, '#96503c', COPPER, true, 0.95], [40, 26, '#a05a44', COPPER, true, 0.85]], cranes: [30],
    extras(k, { at, put, take }) { // the Crane, black and broad, with its beak over the water; and the thin spire of the town hall
      const p = at(0, 2); put(p); for (const e of [-1, 1]) k.cyl(e * 4, -3, 0, 2.6, 2.5, 11, '#8f4a3a', 10); k.box(0, 3, 1, 6.4, 13, 6, '#3f342c'); k.box(0, 11, 4.6, 4.6, 5, 4.4, '#4a3d33'); k.roof(0, 16, 1.6, 6.6, 3, 9, '#5a4a3e', '#3f342c'); k.box(0, 4.4, 6.4, 0.16, 7, 0.16, '#d8c9a4'); take(p.x, p.z, 9);
      const q = at(-4, 30); put(q); k.box(0, -3, 0, 5, 17, 5, '#a05a44'); k.box(0, 14, 0, 3.6, 7, 3.6, '#a05a44'); k.spire(0, 21, 0, 2.3, 11, COPPER, 8); take(q.x, q.z, 6); } }),
  visby: townView({ seed: 1361, houses: 55, reach: 44, quayLength: 20, walls: ['#e6e1d2', '#d8d2c0', '#5b4636', '#cfc6b2'], roofs: ['#a84f38', '#8c4636', '#6b5a48'], shape: 'steps', size: [2.5, 4.4, 3.6], stone: '#cfc8b4', churches: [[-4, 32, '#dcd5c2', '#4f463e', true, 1.1]], cranes: [], boats: [[-15, 5, 1.1, 0], [12, 5, 1.3], [19, 6, 1, 0]],
    extras(k, { at, put, take, ground }) { const W = '#d8d2c0'; let last = null; for (let i = 0; i <= 26; i++) { // the wall goes up from the water, round the back, and down again
        const a = Math.PI * i / 26, p = at(-Math.cos(a) * 50, 5 + Math.sin(a) * 40); if (!p.ok) { last = null; continue; } put(p, 0); if (i % 2 === 0) { k.box(0, -4, 0, 3, 12, 3, W); k.battlement(0, 8, 0, 3, 3, W, 2); } take(p.x, p.z, 2.4);
        if (last) { const dx = p.x - last.x, dz = p.z - last.z, l = Math.hypot(dx, dz), mx = (p.x + last.x) / 2, mz = (p.z + last.z) / 2; k.at(mx, Math.min(ground(p.x, p.z), ground(last.x, last.z)), mz, Math.atan2(-dz, dx)); k.box(0, -4, 0, l + 0.6, 9, 1, W); } last = p; }
      for (const [u, v] of [[-22, 24], [20, 26]]) { const p = at(u, v); put(p, 0.4); for (const e of [-1, 1]) { k.box(0, -3, e * 2.6, 11, 10, 0.7, W); for (const x of [-3.4, 0, 3.4]) k.box(x, 1.6, e * 2.6, 1.2, 4, 0.9, '#6f7a74'); } k.box(-5.2, -3, 0, 0.7, 14, 5.6, W); take(p.x, p.z, 7); } } }),
  reval: townView({ seed: 1219, houses: 95, reach: 52, walls: ['#e6dcc6', '#d8c08a', '#c9b99a', '#e0b890', '#cfc6b2'], roofs: TILES, shape: 'steps', size: [2.4, 4.4, 4.8], stone: '#b9ae94', churches: [[20, 30, '#e6e1d2', '#4f5a5a', true, 0.8]], cranes: [22],
    extras(k, { at, put, take }) { const S = '#c4b99e'; // Fat Margaret at the gate, and the upper town on its rock with Long Hermann
      const g = at(3, 6); put(g); tower(k, 0, 0, 4.6, 8, S, '#8c4636', 0.5); take(g.x, g.z, 7); for (const [u, v, h] of [[-26, 13, 10], [14, 15, 11], [34, 13, 10], [44, 22, 9]]) { const p = at(u, v); if (!p.ok) continue; put(p); tower(k, 0, 0, 2, h, S, '#a84f38'); take(p.x, p.z, 3); }
      const p = at(6, 50); put(p); k.rock(0, -3, 0, 17, '#a9a08a', 5, 0.62, 2, '#7d8f56'); k.box(0, 5, 0, 22, 7, 9, S); k.roof(0, 12, 0, 22, 4, 9, '#a84f38', S); tower(k, -12, 2, 2.2, 21, S, '#a84f38', 0.4); k.church('#e6e1d2', '#4f5a5a', true, 1); take(p.x, p.z, 16); } }),
  stockholm: townView({ seed: 1523, houses: 100, reach: 54, walls: ['#d8a06a', '#c98a56', '#e6c088', '#b8684a', '#a8483a', '#e6d3ab'], roofs: ['#6b5a54', '#8c4636', '#5a636c', '#7a4a3a'], shape: 'steps', size: [2.4, 4.4, 5], stone: '#8f8578', churches: [[12, 13, '#b5694c', COPPER, true, 1.15], [30, 9, '#a05a44', COPPER, true, 0.85]], cranes: [24],
    extras(k, { at, put, take }) { const p = at(-32, 14); put(p, undefined, 0.85); const G = '#cbbd9f'; k.box(0, -4, 0, 24, 13, 16, G); k.roof(0, 9, 5.4, 24, 3.4, 5.4, COPPER, G); k.roof(0, 9, -5.4, 24, 3.4, 5.4, COPPER, G); for (const x of [-8, -4, 0, 4, 8]) for (const y of [2, 5.6]) k.window(x, y, 8.05, 1.1, 1.7); k.cyl(3, 0, -1, 4.2, 4, 19, '#b8ab90', 14); k.spire(3, 19, -1, 4.6, 5, COPPER, 14); k.cyl(3, 23, -1, 0.12, 0.12, 4, '#c9a13a', 5); for (const [x, y] of [[-0.9, 25.6], [0.9, 25.6], [0, 26.8]]) k.box(3 + x, y, -1, 1, 0.7, 0.4, '#e0b63a'); tower(k, -12, 8, 2.4, 11, G, COPPER); tower(k, 12, 8, 2.4, 11, G, COPPER); take(p.x, p.z, 13); } }),
};
export const CUE = {};
