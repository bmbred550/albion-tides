import { frontage } from '../waterfront.js';
/**
 * The finds of the Middle Sea as they look from the water, in the same form as ../lowsights.js.
 * The small things (heap, hut, boat ...) are exported for the seas next door.
 * BUILD draws into a Kit whose front (+z) looks out to sea; LIVE, RELIC and WILD return { object, update }.
 */
import { FLYING, ball, camel, flamingoBody, flamingoNeck, hull, limb, monkhead, paddle, turtle, wing } from '../beasts.js';
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { seaward } from '../coast.js';
import { waveHeight } from '../water.js';
import { rng } from '../noise.js';
import { townView } from '../harbour.js';

/** [min, max] distance from the shore (below 0 on land), and how near a hull may come. */
export const RULE = {
  therock: [-30, -12], firemountain: [-60, -10], bulwark: [-26, -14], foamrock: [9, 900], greatlantern: [-14, -7], scylla: [-14, -6], bluecave: [-14, -5], capetemple: [-16, -8], holymountain: [-60, -16], chainrocks: [14, 900], sandcity: [-20, -10],
  drownedvilla: [14, 900], nuraghe: [-16, -8], lionterrace: [-22, -9], burntisles: [22, 900], shiproad: [-5, -1], roundharbour: [-24, -13], oracle: [-26, -14],
  leantower: [-18, -9], sparkisle: [-18, -8], palacetown: [-20, -11], twowrecks: [-18, -8],
};
export const HIT = { drownedvilla: 0, foamrock: 9, chainrocks: 12, burntisles: 17 };
/** The cliffs keep away from these, or they would stand on top of one, out of sight. */
export const OPEN = ['caravanroad', 'therock', 'bulwark', 'scylla', 'capetemple', 'holymountain', 'greatlantern', 'nuraghe', 'lionterrace', 'roundharbour', 'oracle', 'sandcity', 'shiproad', 'chainrocks', 'firemountain', 'knightscastle', 'marshcolumn', 'rivergrove', 'qaitbay', 'nilemouth', 'windyhill', 'bullhorns', 'leantower', 'sparkisle', 'palacetown', 'twowrecks', 'whitequarry', 'slagtombs'];
/** For the linked finds: how far from the shoreline the model stands. */
const RELIC_SHORE = { bucentaur: 45, skycity: 60, twoposts: 12, knightscastle: -16, marshcolumn: -14, rivergrove: -12, qaitbay: -12, nilemouth: -10, caravanroad: -14, windyhill: -22, bullhorns: -20, spongeboat: 30, cisternwell: -14, whitequarry: -20, slagtombs: -14, handisle: 22 };

const MARBLE = '#f0eadb', AGED = '#ddd2ba', HONEY = '#dcc08c', SAND = '#e3cf9b', GREY = '#8f8b83', DARK = '#5d5953', BLACK = '#3b3634', TILE = '#b9694a', GOLD = '#d9ac3c', GRASS = '#8a8f4e', SCRUB = '#71803f', DOOR = '#2c211a', WOOD = '#5a4028', RED = '#a8382c', LEAD = '#7f8c92', GRANITE = '#a8665a', SEA = '#2f7f8f';

/** Both faces of a thin sheet: flags, sails, wings. */
export function sheet(k, a, b, c, d, color) { k.quad(a, b, c, d, color); k.quad(d, c, b, a, color); }
export function disc(k, x, y, z, a, b, color, n = 22) { for (let i = 0; i < n; i++) { const p = i / n * 6.2832, q = (i + 1) / n * 6.2832; k.tri([x + Math.cos(q) * a, y, z + Math.sin(q) * b], [x + Math.cos(p) * a, y, z + Math.sin(p) * b], [x, y, z], color); } }
/** A rounded heap: earth, ash or sand. */
export function heap(k, x, z, a, b, h, colors, y0 = -0.5, n = 18, pow = 0.9) {
  const M = 5, P = (i, j) => { const t = i / n * 6.2832, q = j / M; return [x + Math.cos(t) * a * q, y0 + (h - y0) * (1 - q * q) ** pow, z + Math.sin(t) * b * q]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const c = colors[(i * 7 + j * 5 + (i * j) % 3) % colors.length]; if (j) k.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), c); else k.tri(P(0, 0), P(i + 1, 1), P(i, 1), c); }
}
export function flag(k, x, y, z, w, color, mark) { k.box(x, y - 5, z, 0.14, 5, 0.14, WOOD); sheet(k, [x, y - 2, z], [x + w, y - 2.1, z + 0.3], [x + w, y - 0.1, z + 0.3], [x, y, z], color); if (mark) sheet(k, [x + w * 0.35, y - 1.5, z + 0.14], [x + w * 0.65, y - 1.5, z + 0.24], [x + w * 0.65, y - 0.6, z + 0.24], [x + w * 0.35, y - 0.6, z + 0.14], mark); }
/** A column with a foot and a head. Broken ones have no head. */
export function column(k, x, y, z, h, r = 0.5, color = MARBLE, whole = true) { k.box(x, y, z, r * 2.7, 0.3, r * 2.7, color); k.cyl(x, y + 0.3, z, r, r * 0.84, h - (whole ? 0.8 : 0.3), color, 10); if (whole) { k.cyl(x, y + h - 0.5, z, r * 0.84, r * 1.3, 0.25, color, 10); k.box(x, y + h - 0.25, z, r * 2.6, 0.25, r * 2.6, color); } }
/** Round arches standing across x: a row of n, each w wide. */
export function arches(k, x, y, z, w, h, n, color, d = 1) {
  const p = w * 0.22, R = (w - p) / 2; for (let i = 0; i <= n; i++) k.box(x + (i - n / 2) * w, y, z, p, h, d, color);
  for (let i = 0; i < n; i++) { const c = x + (i - n / 2 + 0.5) * w; for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI, b = (j + 1) / 8 * Math.PI, X = (t) => c + Math.cos(t) * R, Y = (t) => y + h + Math.sin(t) * R, T = y + h + R + p; for (const e of [1, -1]) { const q = [[X(a), Y(a), z + e * d / 2], [X(a), T, z + e * d / 2], [X(b), T, z + e * d / 2], [X(b), Y(b), z + e * d / 2]]; if (e < 0) q.reverse(); k.quad(...q, color); } k.quad([X(a), Y(a), z + d / 2], [X(b), Y(b), z + d / 2], [X(b), Y(b), z - d / 2], [X(a), Y(a), z - d / 2], color, -0.1); } }
  k.box(x, y + h + R + p, z, n * w + p, 0.3, d * 1.1, color);
}
export function cypress(k, x, y, z, h) { k.cyl(x, y - 0.5, z, 0.18, 0.14, h * 0.2 + 0.5, WOOD, 5); k.cyl(x, y + h * 0.12, z, h * 0.09, h * 0.12, h * 0.25, '#2f4a33', 7, false); k.cyl(x, y + h * 0.37, z, h * 0.12, 0, h * 0.63, '#35523a', 7, false); }
export function palm(k, x, y, z, h, seed = 0) { k.cyl(x, y - 0.6, z, 0.26, 0.17, h + 0.6, '#8a6b45', 6); for (let i = 0; i < 9; i++) { const a = i * 0.698 + seed, c = Math.cos(a), s = Math.sin(a), L = h * 0.42; sheet(k, [x, y + h, z], [x + c * L * 0.55 - s * 0.3, y + h + 0.5, z + s * L * 0.55 + c * 0.3], [x + c * L, y + h - L * 0.4, z + s * L], [x + c * L * 0.55 + s * 0.3, y + h + 0.5, z + s * L * 0.55 - c * 0.3], i % 2 ? '#5d7f3a' : '#4d6f33'); } }
export function olive(k, x, y, z, q, i = 1) { k.cyl(x, y - 0.4, z, 0.2, 0.15, q + 0.4, '#6b5a42', 5); k.rock(x, y + q * 1.35, z, q * 0.8, i % 2 ? '#7d8a5c' : '#6f7d50', i, 0.75, 1); }
export function hut(k, x, y, z, w, h, d, wall = MARBLE, roof = TILE) { k.box(x, y - 2, z, w, h + 2, d, wall); if (roof) k.roof(x, y + h, z, w, w * 0.28, d, roof, wall, 0.15); else k.box(x, y + h, z, w * 1.04, 0.2, d * 1.04, wall); k.window(x + w * 0.22, y + h * 0.5, z + d / 2, w * 0.14, h * 0.24); k.box(x - w * 0.18, y, z + d / 2 + 0.02, w * 0.2, h * 0.55, 0.05, DOOR); }
export function minaret(k, x, y, z, h, color = MARBLE) { k.box(x, y - 1, z, 1.3, 2.6, 1.3, color); k.cyl(x, y + 1.6, z, 0.5, 0.42, h, color, 8); k.cyl(x, y + h * 0.75, z, 0.5, 0.85, 0.3, color, 8); k.cyl(x, y + h + 1.6, z, 0.55, 0, h * 0.24, LEAD, 8, false); }
export function domed(k, x, y, z, r, color = LEAD, n = 14) { for (let j = 0; j < 4; j++) { const a = j / 4 * 1.5708, b = (j + 1) / 4 * 1.5708; k.cyl(x, y + Math.sin(a) * r, z, Math.cos(a) * r, Math.cos(b) * r, (Math.sin(b) - Math.sin(a)) * r, color, n, false); } k.box(x, y + r, z, 0.12, r * 0.3, 0.12, GOLD); }
/** A person, small, for scale. */
export function person(k, x, y, z, color, hat) { k.box(x, y, z, 0.7, 1.4, 0.5, color, 0.8); k.box(x, y + 1.4, z, 0.4, 0.45, 0.4, '#c99a72'); if (hat) k.box(x, y + 1.8, z, 0.55, 0.3, 0.55, hat); }
/** An open boat along z. */
export function boat(k, x, y, z, l, color = '#7a5638') { k.box(x, y - 0.3, z, l * 0.3, 0.9, l * 0.7, color, 1.15, true); for (const e of [-1, 1]) { k.quad([x - l * 0.17, y + 0.6, z + e * l * 0.35], [x, y + 0.9, z + e * l * 0.55], [x, y - 0.2, z + e * l * 0.48], [x - l * 0.15, y - 0.3, z + e * l * 0.35], color); k.quad([x, y + 0.9, z + e * l * 0.55], [x + l * 0.17, y + 0.6, z + e * l * 0.35], [x + l * 0.15, y - 0.3, z + e * l * 0.35], [x, y - 0.2, z + e * l * 0.48], color); k.quad([x - l * 0.15, y - 0.3, z + e * l * 0.35], [x, y - 0.2, z + e * l * 0.48], [x, y + 0.9, z + e * l * 0.55], [x - l * 0.17, y + 0.6, z + e * l * 0.35], color); k.quad([x + l * 0.17, y + 0.6, z + e * l * 0.35], [x, y + 0.9, z + e * l * 0.55], [x, y - 0.2, z + e * l * 0.48], [x + l * 0.15, y - 0.3, z + e * l * 0.35], color); } }
export function lateen(k, x, y, z, h, color = MARBLE) { k.cyl(x, y, z, 0.13, 0.09, h * 0.8, WOOD, 5); k.tri([x, y + 0.6, z + h * 0.45], [x, y + 0.9, z - h * 0.4], [x, y + h * 1.15, z - h * 0.15], color); k.tri([x, y + 0.9, z - h * 0.4], [x, y + 0.6, z + h * 0.45], [x, y + h * 1.15, z - h * 0.15], color); }

export const BUILD = {
  therock(k, r) { // a lion lying down, with a tower on his flank and apes on his back
    const C = '#a9a69a'; k.rock(4, 4, -4, 15, C, 5, 1.75, 2, GRASS); k.rock(-9, 2, -5, 13, '#9f9c91', 6, 1.35, 2, GRASS); k.rock(-22, 0, -5, 9, C, 7, 1, 2, SCRUB); k.rock(17, 0, -3, 8, '#b3b0a4', 8, 1.7, 1); k.rock(10, 0, 5, 6, C, 9, 1.4, 1);
    k.box(-14, -2, 8, 20, 4.4, 1.2, HONEY); k.battlement(-14, 2.4, 8, 20, 1.2, HONEY, 9); k.box(-17, 5, 2, 5, 8, 5, '#c9a878'); k.battlement(-17, 13, 2, 5, 5, '#c9a878', 3); for (let i = 0; i < 9; i++) hut(k, -24 + i * 2.6, 1 + (i % 2), 4.6 - (i % 3), 2.2, 2.2, 2.4, i % 2 ? MARBLE : HONEY, i % 3 ? TILE : null);
    flag(k, -17, 19, 2, 4, GOLD, RED); for (let i = 0; i < 7; i++) k.rock(-20 + r() * 40, 0.2, 9 + r() * 3, 0.8 + r(), C, i, 0.7, 0);
  },
  bulwark(k, r) { // a city that is all wall, honey-coloured, with a chain of guns
    k.box(0, -4, -3, 42, 9, 22, '#cfae74', 0.94); for (const [x, z] of [[-21, 8], [0, 11], [21, 8]]) { k.box(x, -4, z, 9, 11, 8, HONEY, 0.86); k.battlement(x, 7, z, 7.6, 6.8, HONEY, 4); k.cyl(x + 3.3, 7, z + 2.9, 0.8, 0.8, 1.8, HONEY, 6); k.cyl(x + 3.3, 8.8, z + 2.9, 1, 0, 1, HONEY, 6); for (const e of [-2, 0, 2]) { k.box(x + e, 2.4, z + 3.9, 1, 1, 0.3, DOOR); k.box(x + e, 2.7, z + 4.4, 0.35, 0.35, 1.4, '#2b2826'); } }
    for (let i = 0; i < 30; i++) { const x = -18 + (i % 10) * 4, z = -10 + (i / 10 | 0) * 5.4, h = 3 + r() * 3; k.box(x, 4, z, 3.5, h, 4.4, [HONEY, '#e6cd9c', '#d2b47c'][i % 3]); k.window(x, 4 + h * 0.5, z + 2.2, 0.5, 0.9); }
    k.box(-4, 4, -2, 8, 7, 7, '#e6cd9c'); for (const e of [-1, 1]) { k.box(-4 + e * 3.2, 4, 2, 2.2, 10, 2.2, HONEY); k.spire(-4 + e * 3.2, 14, 2, 1.7, 2.6, HONEY, 4); } flag(k, -21, 14, 8, 5, RED, MARBLE); flag(k, 21, 14, 8, 5, RED, MARBLE);
  },
  foamrock(k, r) { // three pale rocks, the great one leaning to look at the shore
    k.rock(0, 0, 0, 6.4, '#d9d0bd', 12, 1.15, 2); k.rock(-8, -1, 2, 3.4, '#cfc5b0', 13, 1, 1); k.rock(6.6, -1, 3.4, 2.4, '#e2dac8', 14, 0.9, 1); k.rock(9.4, -0.6, -1, 1.5, '#cfc5b0', 15, 0.8, 0);
    for (let i = 0; i < 54; i++) { const a = r() * 6.28, q = 6.6 + r() * 3; k.rock(Math.cos(a) * q - (i % 3 ? 0 : 7), 0.1, Math.sin(a) * q + 1, 0.5 + r() * 0.8, '#ffffff', i, 0.4, 0); }
  },
  greatlantern(k) { // one square tower on the shoulders of another, with the red cross of Genoa
    k.rock(0, -1, -1, 12, '#8d8a80', 21, 0.55, 2); const Y = 5, tower = (y, w, h) => { k.box(0, y, 0, w, h, w, AGED, 0.95); k.box(0, y + h, 0, w * 1.22, 0.8, w * 1.22, MARBLE); k.battlement(0, y + h + 0.8, 0, w * 1.2, w * 1.2, MARBLE, 5); }; tower(Y, 6.6, 15); tower(Y + 16, 5, 13);
    k.box(0, Y + 6, 3.32, 3.6, 6, 0.08, '#f7f3ea'); k.box(0, Y + 6, 3.4, 0.9, 6, 0.08, RED); k.box(0, Y + 8.7, 3.4, 3.6, 0.9, 0.09, RED); for (const y of [3, 13]) k.window(0, Y + y, 3.24, 0.6, 1.2); k.window(0, Y + 21, 2.4, 0.6, 1.4); k.box(0, Y, 3.4, 1.4, 2.6, 0.1, DOOR);
    k.glow = 2.4; k.cyl(0, Y + 30, 0, 1.4, 1.4, 2.2, '#d9963f', 8); k.glow = 0; for (let i = 0; i < 8; i++) k.box(Math.cos(i * 0.785) * 1.8, Y + 29.8, Math.sin(i * 0.785) * 1.8, 0.16, 2.8, 0.16, '#4a463e'); k.cyl(0, Y + 32.4, 0, 2.3, 0, 2, LEAD, 10);
    for (const [x, z] of [[-9, 3], [-12.4, 1], [9, 2], [12.6, 0]]) hut(k, x, 2, z, 3, 4.4, 3.4, x % 2 ? '#e0a679' : '#e9cf9f');
  },
  scylla(k, r) { // a castle on a rock with six barking caves, and beach houses beside it
    k.rock(0, -1, -2, 13, '#93806e', 31, 1.05, 2, SCRUB); k.rock(10, -1, 2, 6.5, '#877564', 32, 1, 1); k.rock(-10, -1, 1, 7, '#877564', 33, 0.9, 1); for (let i = 0; i < 6; i++) k.rock(-12 + i * 4.6, 0.8 + (i % 2) * 0.9, 9.6 - Math.abs(i - 2.5) * 1.5, 2, '#1b1614', i, 1.25, 1);
    const Y = 11; k.box(0, Y - 3, -3, 14, 8.6, 8, AGED); k.battlement(0, Y + 5.6, -3, 14, 8, AGED, 7); for (const [x, h] of [[-7, 10], [7, 8.6]]) { k.box(x, Y - 4, 0, 4.4, h + 3, 4.4, '#cfc2a4', 0.94); k.battlement(x, Y + h - 1, 0, 4.4, 4.4, '#cfc2a4', 3); } for (const x of [-3, 0, 3]) k.window(x, Y + 1.4, 1, 0.8, 1.6);
    for (let i = 0; i < 10; i++) hut(k, 15 + (i % 5) * 2.9, 0.4 + (i / 5 | 0) * 2.6, 3 - (i / 5 | 0) * 4, 2.6, 2.6 + r() * 1.4, 3, ['#e9cf9f', '#e0a679', MARBLE][i % 3]); flag(k, -7, Y + 14, 0, 4, GOLD, RED);
  },
  bluecave(k, r) { // a white cliff, and at its foot a hole that shines blue
    for (let i = 0; i < 7; i++) k.rock(-21 + i * 7, 4, -5 - (i % 2) * 2, 8, i % 2 ? '#d9d2c0' : '#cdc5b1', 40 + i, 1.7 + Math.sin(i * 1.7) * 0.4, 2, SCRUB);
    k.rock(0, 1, 3.4, 4.6, '#d2cab6', 48, 1, 1); k.glow = 1.5; disc(k, 0, 0.35, 8.8, 3.4, 2.6, '#2f8fe0'); k.quad([-1.7, 0.1, 7.9], [1.7, 0.1, 7.9], [1.1, 2, 7.6], [-1.1, 2, 7.6], '#1f6fd0'); k.glow = 0; for (const e of [-1, 1]) k.rock(e * 2.9, 0.4, 7.4, 1.6, '#c3bba6', 50 + e, 1.3, 1); k.rock(0, 2.9, 7, 2.2, '#c9c1ac', 53, 0.7, 1);
    for (let i = 0; i < 9; i++) olive(k, -20 + i * 5, 14 + Math.sin(i * 1.7) * 2, -7, 1.4, i); boat(k, 6, 0.4, 13, 5); person(k, 6, 0.7, 12.6, '#d9d2c0', '#b5472f');
  },
  capetemple(k, r) { // a row of white columns on a cliff, with half a roof beam
    k.rock(0, -1, -3, 16, '#a58d6c', 61, 0.62, 2, SCRUB); k.rock(-13, -1, -2, 9, '#9a8262', 62, 0.6, 1, SCRUB); k.rock(13, -1, -3, 9, '#9a8262', 63, 0.55, 1, SCRUB); const Y = 8; k.box(0, Y - 2, -3, 19, 2.6, 9.6, AGED, 0.96); k.box(0, Y + 0.6, -3, 17.6, 0.4, 8.6, MARBLE);
    for (let i = 0; i < 9; i++) { const x = -8 + i * 2; if (i !== 8) column(k, x, Y + 1, 0.8, 7.6, 0.55, MARBLE); if (i < 5 && i !== 2) column(k, x, Y + 1, -6.8, 7.6, 0.55, MARBLE, i !== 4); } for (const z of [-1.7, -4.2]) column(k, -8, Y + 1, z, 7.6, 0.55);
    k.box(-1, Y + 8.6, 0.8, 15.4, 0.9, 1.3, MARBLE); k.box(-8, Y + 8.6, -3, 1.3, 0.9, 6.4, MARBLE); for (let i = 0; i < 12; i++) k.cyl(-9 + r() * 20, Y - 1.6, 3.2 + r() * 2, 0.55, 0.55, 0.8 + r(), AGED, 8);
  },
  holymountain(k, r) { // a white peak, and monasteries like nests with red balconies
    k.rock(0, 6, -12, 24, '#a7a49b', 71, 1.6, 3); k.rock(-1, 38, -11, 9, '#f3f1ea', 72, 1.1, 2); k.rock(-20, 2, -9, 16, '#7f8a5c', 73, 0.95, 2); k.rock(20, 2, -9, 16, '#768353', 74, 0.85, 2); k.rock(0, 0, 2, 11, '#8a8d6d', 75, 0.8, 2);
    for (const [x, y, z, s] of [[-14, 5, 7, 1], [2, 9, 9, 1.25], [17, 4, 7, 0.9]]) { k.box(x, y - 9, z, 9 * s, 13 * s, 6 * s, AGED, 0.95); for (let i = 0; i < 3; i++) { k.box(x, y + i * 1.6 * s, z + 3.3 * s, 8.4 * s, 0.9 * s, 1.2 * s, i % 2 ? '#b0503c' : '#e6ddc6'); k.box(x, y + i * 1.6 * s - 0.2, z + 3.4 * s, 9 * s, 0.2, 1.5 * s, WOOD); } k.roof(x, y + 5 * s, z, 9 * s, 1.6 * s, 6.6 * s, TILE, AGED); k.box(x - 3 * s, y, z - 1, 2.2 * s, 9.4 * s, 2.2 * s, AGED); k.cyl(x + 1.6 * s, y + 5 * s, z - 0.6, 1.2 * s, 1.2 * s, 1.8 * s, RED, 8); domed(k, x + 1.6 * s, y + 6.8 * s, z - 0.6, 1.3 * s); }
    for (let i = 0; i < 26; i++) { const x = -28 + r() * 56; if (Math.abs(x) > 5) cypress(k, x, 4 + r() * 5, 1 + r() * 3, 4 + r() * 3); } boat(k, 9, 0.4, 16, 5);
  },
  chainrocks(k, r) { // a row of black teeth, a chain, and a town like a flight of steps
    for (let i = 0; i < 11; i++) k.rock(-15 + i * 3, -0.4, Math.sin(i * 1.1) * 2.4, 1.5 + r() * 1.3, i % 2 ? BLACK : '#4a4442', i, 1.1 + r() * 0.6, 1); k.rock(1, 0, 0.4, 3, '#4a4442', 77, 1.5, 1); for (let i = 0; i < 8; i++) k.box(1.6 + i * 0.32, 3.4 - i * 0.42, 2.6 + (i % 2) * 0.1, 0.4, 0.34, 0.16, '#7a6f62');
    boat(k, -7, 0.4, 7, 5); person(k, -7, 0.8, 6.4, '#2f6a8a', MARBLE); person(k, -7, 0.8, 8, RED);
  },
  sandcity(k, r) { // a marble street up to its shoulders in a dune
    heap(k, 0, -8, 30, 12, 8, [SAND, '#e8d7a4', '#dcc790'], -2, 24); heap(k, -20, 0, 14, 9, 4, [SAND, '#dcc790'], -2); heap(k, 22, -1, 12, 8, 4.6, [SAND, '#e8d7a4'], -2);
    k.box(-5, 0, -1, 2.6, 8, 3.6, MARBLE); k.box(3, 0, -1, 2.6, 8, 3.6, MARBLE); arches(k, -1, 1, -1, 6.4, 5.4, 1, MARBLE, 3.4); k.box(-1, 10, -1, 11.4, 1.3, 4.2, AGED); k.box(-1, 11.3, -1, 8, 1.6, 3.6, MARBLE, 0.9);
    for (let i = 0; i < 14; i++) { const x = 7 + (i % 7) * 2.7, z = i < 7 ? 2 : -3, h = 6 - (i % 7) * 0.7 + r(); column(k, x, 0, z, h, 0.5, i % 3 ? AGED : GRANITE, r() > 0.35); } for (let i = 0; i < 6; i++) column(k, -10 - i * 2.8, 0, 1, 4.4 - i * 0.4 + r(), 0.5, AGED, i % 2 === 0); k.box(9.7, 5.7, 2, 6, 0.7, 1.3, MARBLE);
    k.box(-9, 0.6, 5.6, 2.4, 0.8, 1.1, MARBLE); for (let i = 0; i < 4; i++) k.box(-10 + i * 0.55, 1.2, 5.6 + i * 0.05, 0.4, 1.7 - Math.abs(i - 1.5) * 0.3, 0.4, MARBLE); k.box(1.2, 13, -1, 1, 0.8, 0.5, '#6b4a30'); k.box(1.8, 13.5, -1, 0.4, 0.5, 0.4, '#6b4a30');
  },
  drownedvilla(k, r) { // walls and a floor just under the water, an arm above it, and the new mountain behind
    k.glow = 0.3; for (const [x, z, w, d] of [[0, -6, 16, 0.8], [0, 6, 16, 0.8], [-8, 0, 0.8, 12], [8, 0, 0.8, 12], [2, 0, 0.8, 12], [-13, 3, 9, 0.8]]) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6 - 0.5; k.box(x + (w > d ? t * w : 0), -2.4, z + (w > d ? 0 : t * d), w > d ? w / 6.6 : w, 2.3 + r() * 1.5, w > d ? d : d / 6.6, i % 2 ? '#b08a70' : AGED); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) k.box(-6.6 + i * 1.05, -0.28, -4 + j * 1.05, 0.98, 0.3, 0.98, (i + j) % 2 ? '#e6ddc6' : ['#5f8f94', '#b0503c'][i % 2]); k.glow = 0;
    column(k, 5, -2, 3, 5.6, 0.5, MARBLE); column(k, 5, -2, -3, 3.8, 0.5, MARBLE, false); k.cyl(11, -1, 0, 0.55, 0.42, 3, MARBLE, 8); k.box(11, 2, 0, 0.7, 0.8, 0.5, MARBLE); for (let i = 0; i < 4; i++) k.box(10.7 + i * 0.2, 2.7, 0, 0.14, 0.7 + (i % 3) * 0.12, 0.2, MARBLE); // a marble hand, asking for its cup
    k.rock(-13, -0.4, -3, 1.4, GREY, 5, 0.6, 0);
  },
  nuraghe(k, r) { // a black tower of huge stones, with its smaller ones round it
    heap(k, 0, -1, 20, 11, 3, [GRASS, SCRUB, '#94985a'], -3); const ring = (x, z, R, h, y0) => { const rows = Math.round(h / 1.3); for (let j = 0; j < rows; j++) { const q = R * (1 - j / rows * 0.3), n = Math.max(7, Math.round(q * 4)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) / 2) / n * 6.2832; if (j > rows - 3 && r() < 0.35) continue; k.rock(x + Math.cos(a) * q, y0 + j * 1.25, z + Math.sin(a) * q, 0.98, ['#4b4542', '#59524d', '#3f3a38'][(i + j) % 3], i + j * 30, 0.8, 0); } } k.cyl(x, y0 - 1, z, R * 0.92, R * 0.68, h, '#332e2c', 12); };
    ring(0, -2, 5, 12, 2.4); ring(-8, 1.6, 2.7, 5, 1.6); ring(8, 1.6, 2.7, 6, 1.6); ring(0, 6, 2.4, 3.4, 1); k.box(0, 2.4, 3.3, 1.5, 2.8, 0.5, '#120e0c');
    for (let i = 0; i < 8; i++) { const x = -14 + r() * 28; k.box(x, 0.8, 8 + r() * 2, 0.9, 0.7, 0.55, MARBLE); k.box(x + 0.5, 1.2, 8.6, 0.35, 0.4, 0.35, BLACK); } for (const [x, z] of [[-14, -3], [15, -4], [12, -6]]) olive(k, x, 1, z, 2.2, x + 20);
  },
  lionterrace(k, r) { // five thin lions on their terrace, and an empty city
    k.box(0, -3, -3, 38, 4.4, 20, '#b8a67f', 0.92); for (let i = 0; i < 5; i++) { const x = -11 + i * 4.6; k.box(x, 1.4, 4, 1.8, 1.2, 3.4, AGED); const y = 2.6; k.box(x, y, 3.4, 0.9, 0.9, 1.7, MARBLE); for (const e of [-0.28, 0.28]) k.box(x + e, y, 5, 0.26, 2.2, 0.32, MARBLE); k.quad([x - 0.45, y + 0.9, 2.7], [x - 0.45, y + 0.2, 5.1], [x - 0.42, y + 2.6, 5.2], [x - 0.42, y + 2.2, 4.4], MARBLE); k.quad([x + 0.45, y + 0.2, 5.1], [x + 0.45, y + 0.9, 2.7], [x + 0.42, y + 2.2, 4.4], [x + 0.42, y + 2.6, 5.2], MARBLE); k.box(x, y + 2, 4.7, 0.84, 0.7, 0.9, MARBLE); k.box(x, y + 2.5, 5.1, 0.8, 0.85, 1.1, MARBLE, 0.9); k.box(x, y + 2.55, 5.68, 0.5, 0.26, 0.06, DOOR); }
    for (let i = 0; i < 24; i++) { const x = -17 + r() * 34, z = -11 + r() * 9; if (i % 3) column(k, x, 1.4, z, 1.5 + r() * 5, 0.42, i % 4 ? MARBLE : AGED, r() > 0.6); else k.box(x, 1.4, z, 2 + r() * 3, 0.8 + r() * 2, 0.6, AGED); } palm(k, 14.6, 1.4, 1, 7.4, 1); k.rock(6, 1, -16, 9, '#a99c7d', 5, 0.7, 1);
  },
  burntisles(k, r) { // the new black island in the ring, smoking, and a slice of the white-topped wall
    for (let i = 0; i < 34; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 14; k.rock(Math.cos(a) * q, 0.2 + (14 - q) * 0.22, Math.sin(a) * q * 0.7, 1.6 + r() * 1.8, i % 5 ? BLACK : '#5a332a', i, 0.8, 0); } k.rock(0, 1.6, 0, 7.4, '#322d2c', 91, 0.72, 2); k.glow = 1.4; k.rock(0.4, 5.4, 0.3, 1.2, '#c2542a', 3, 0.5, 0); k.glow = 0;
    k.glow = 0.25; for (let i = 0; i < 22; i++) { const a = r() * 6.28, q = 13.5 + r() * 3; disc(k, Math.cos(a) * q, 0.24, Math.sin(a) * q * 0.75, 1 + r(), 0.8, i % 2 ? '#c9a24a' : '#d8bd6a', 7); } k.glow = 0; // yellow water, where the sea is cooking
  },
  shiproad(k) { // a paved slip that comes out of the sea and goes over the hill, with a ship upon it
    const Y = (z) => Math.max(-0.7, (8 - z) * 0.2), S = 13; for (let i = 0; i < S; i++) { const z = 10 - i * 2.2, y = Y(z), y1 = Y(z - 2.2); for (let j = 0; j < 4; j++) { const x = -4.5 + j * 3; k.quad([x - 1.45, y, z], [x + 1.45, y, z], [x + 1.45, y1, z - 2.1], [x - 1.45, y1, z - 2.1], (i + j) % 3 ? AGED : '#cdbd9c'); } for (const e of [-1, 1]) k.quad([e * 2.2 - 0.25, y + 0.04, z], [e * 2.2 + 0.25, y + 0.04, z], [e * 2.2 + 0.25, y1 + 0.04, z - 2.2], [e * 2.2 - 0.25, y1 + 0.04, z - 2.2], '#7a6d55'); }
    for (const e of [-1, 1]) { heap(k, e * 14, -8, 12, 14, 4.6, [GRASS, SCRUB, '#a59a63'], -2); for (let i = 0; i < 4; i++) olive(k, e * (9 + i * 2.6), 2.6, -3 - (i % 2) * 4, 1.9, i + 5); for (let i = 0; i < 5; i++) k.box(e * 6.7, Y(6 - i * 5) - 1.4, 6 - i * 5, 0.8, 1.9, 2.6, AGED); }
    const z = -7, y = Y(z); for (const e of [-1, 1]) for (const f of [-1, 1]) k.cyl(e * 2.2, y + 0.1, z + f * 2.6, 0.7, 0.7, 0.4, WOOD, 8); k.box(0, y + 0.8, z, 5.4, 0.5, 9, WOOD); boat(k, 0, y + 2.1, z, 13, '#8f5a34'); k.cyl(0, y + 2, z, 0.18, 0.12, 9, WOOD, 6); for (const [x, q] of [[-4, 4], [4, 4], [-4.4, 6], [4.4, 6]]) person(k, x, Y(q - 2), q - 2, x > 0 ? '#c9a24a' : '#7a8a94');
  },
  roundharbour(k, r) { // a perfectly round pond with a round island, on a low hill with arches
    k.box(0, -4, -2, 44, 5.4, 26, '#b7a66d', 0.92); k.glow = 0.15; disc(k, 0, 1.5, 0, 12, 9, SEA, 36); k.glow = 0; disc(k, 0, 1.75, 0, 5, 3.8, '#c7b781', 24); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832; if (Math.abs(a - 1.571) < 0.12) continue; k.box(Math.cos(a) * 12.7, 1, Math.sin(a) * 9.6, 1.2, 1.2 + (r() < 0.4 ? r() * 2.6 : 0), 1.2, AGED); }
    for (let i = 0; i < 8; i++) column(k, Math.cos(i * 0.785) * 3, 1.7, Math.sin(i * 0.785) * 2.3, 1.6 + r() * 3, 0.36, MARBLE, r() > 0.5); k.box(0, -1, 11.4, 2.6, 2.55, 5, SEA);
    arches(k, -13, 1, -11, 4.4, 4.6, 5, '#b08a60', 1.6); arches(k, 12, 1, -12, 4.4, 3.4, 4, '#a98257', 1.6); k.box(20, 1, -11, 5, 6, 5, '#b08a60', 0.9); for (const [x, z] of [[-19, 3], [18, 4], [20, 1]]) palm(k, x, 1.4, z, 6 + r() * 2, x); for (let i = 0; i < 4; i++) k.box(-17 + i * 1.8, 1.4, 6, 1, 0.8, 0.6, i % 2 ? '#6b4a30' : MARBLE);
  },
  oracle(k, r) { // two shining cliffs, a village, and a few columns between the kitchens
    k.rock(-11, 10, -14, 15, '#c9a98a', 81, 1.9, 2); k.rock(12, 10, -14, 15, '#bf9d7e', 82, 1.75, 2); k.rock(0, 0, -5, 17, '#99915f', 83, 0.62, 2, SCRUB); k.rock(-18, -2, 0, 10, SCRUB, 84, 0.6, 1); k.rock(18, -2, 0, 10, GRASS, 85, 0.6, 1);
    for (let i = 0; i < 16; i++) { const a = i % 6, b = i / 6 | 0; hut(k, -9 + a * 3.7 + b, 6.4 + b * 2.6 - Math.abs(a - 2.5) * 0.7, 5 - b * 4.6, 2.9, 2.2 + r(), 2.9, [AGED, MARBLE, '#d8c08a'][i % 3]); } for (const x of [-4.6, -2.8, -1]) column(k, x, 5, 8.4, 6.6, 0.5, AGED, x < -2); k.box(-3.7, 11.4, 8.4, 3.2, 0.7, 1.3, AGED);
    for (let i = 0; i < 22; i++) olive(k, -20 + r() * 40, 0.8 + r() * 1.2, 7 + r() * 5, 1.3 + r() * 0.6, i); for (const x of [-13, 13, 15]) cypress(k, x, 5, 3, 7); for (const e of [-1, 1]) { sheet(k, [e * 6, 33, -8], [e * 6 + 1.8, 34, -8.6], [e * 6, 33.4, -9], [e * 6 - 1.8, 34, -8.6], WOOD); }
  },
  leantower(k, r) { // eight rings of columns, leaning out, and a white church that stands up straight
    k.box(0, -3, -4, 44, 4.4, 24, '#93a060', 0.94); const Y = 1.4, T = 0.2, X = (y) => -10 + y * T - y * y * 0.0022; const ring = (y, q, h, n) => { k.cyl(X(y), Y + y, 0, q * 0.8, q * 0.8, h, AGED, 16); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; k.cyl(X(y) + Math.cos(a) * q, Y + y, Math.sin(a) * q, 0.17, 0.15, h - 0.3, MARBLE, 5); } k.cyl(X(y + h), Y + y + h - 0.34, 0, q * 1.13, q * 1.13, 0.34, MARBLE, 18); };
    ring(0, 3.6, 3.8, 14); for (let i = 0; i < 6; i++) ring(3.8 + i * 2.5, 3.4, 2.5, 16); ring(18.8, 2.5, 2.6, 10); k.cyl(X(21.4), Y + 21.4, 0, 2.6, 0.2, 0.9, AGED, 14); k.box(X(0) - 0.2, Y, 3, 1.2, 2.2, 0.4, DOOR);
    k.box(8, Y, -3, 8, 8.4, 16, MARBLE); k.roof(8, Y + 8.4, -3, 8, 2.6, 16, LEAD, MARBLE, 0.2); for (const e of [-1, 1]) { k.box(8 + e * 5.6, Y, -3, 3.4, 4.8, 15, MARBLE); k.quad([8 + e * 3.9, Y + 6.4, 4.6], [8 + e * 7.4, Y + 4.8, 4.6], [8 + e * 7.4, Y + 4.8, -10.6], [8 + e * 3.9, Y + 6.4, -10.6], LEAD); k.quad([8 + e * 7.4, Y + 4.8, 4.6], [8 + e * 3.9, Y + 6.4, 4.6], [8 + e * 3.9, Y + 6.4, -10.6], [8 + e * 7.4, Y + 4.8, -10.6], LEAD); }
    for (let f = 0; f < 3; f++) arches(k, 8, Y + 2.6 + f * 2.2, 5.2, 1, 1, f ? 7 : 13, AGED, 0.3); for (const x of [2.4, 8, 13.6]) k.box(x, Y, 5.1, 1.2, 2, 0.3, DOOR); domed(k, 8, Y + 9.6, -8, 3); for (const x of [-19, 19.5]) cypress(k, x, Y, 1, 7);
    for (let i = 0; i < 5; i++) person(k, -14 + i * 2.6 + r(), Y, 7 + r() * 1.6, [RED, '#2f4a68', GOLD, SEA, '#5f6a3a'][i], i % 2 ? SAND : null);
  },
  sparkisle(k, r) { // green on one side, red as a wound on the other, with smoke, sleds and a black beach
    k.rock(-10, 1, -9, 14, '#7f945c', 41, 1.2, 2, '#6f8a50'); k.rock(12, 0, -10, 12, '#b86a4a', 42, 0.95, 2, '#a88a5a'); k.rock(24, 0, -9, 7, '#a85a40', 43, 0.7, 1); k.rock(-24, 0, -6, 9, '#7f8a5c', 44, 0.8, 1, SCRUB); for (let j = 0; j < 4; j++) k.box(12, 0.4 + j * 2.5, 6 - j * 2.6, 17 - j * 2.4, 2.6, 5, ['#c8704a', '#b05a3c', '#d08254', '#a8553a'][j], 0.9);
    disc(k, 10, 0.5, 11, 13, 3.4, '#33302f', 26); k.glow = 1.1; for (let i = 0; i < 40; i++) k.box(-1 + r() * 22, 0.55, 9 + r() * 4, 0.16, 0.12, 0.16, '#cfd6da'); k.glow = 0; for (const [x, y, z] of [[8, 3.6, 7], [14, 6.1, 4.4], [11, 8.6, 1.8]]) { k.box(x, y, z, 1.5, 2, 0.4, DOOR); person(k, x + 1.8, y, z + 0.4, AGED, RED); }
    for (let i = 0; i < 6; i++) hut(k, -15 + i * 3, 0.6, 7 - Math.abs(i - 2) * 0.7, 2.6, 2.6 + r(), 3, ['#e9cf9f', '#e0a679', MARBLE][i % 3]); k.box(-9, 9, 3.4, 8, 5, 5, HONEY); k.battlement(-9, 14, 3.4, 8, 5, HONEY, 5); for (let i = 0; i < 8; i++) olive(k, -20 + i * 2.4, 8 + Math.sin(i) * 2, 4 - i % 2, 1.4, i); boat(k, 3, 0.4, 16, 6); k.box(3, 0.9, 16, 1.6, 0.7, 2.6, '#8f3f2a');
  },
  palacetown(k, r) { // a Roman wall with arches along the sea, and a town that looks out over the top of it
    const Y = 0.6; k.box(0, Y - 4, -4, 42, 13, 18, AGED, 0.95); k.box(0, Y + 9, 5.1, 42.4, 0.5, 0.8, MARBLE); for (let i = 0; i < 19; i++) { const x = -19 + i * 2.11; k.box(x, Y + 5.2, 5.2, 0.34, 3.4, 0.4, MARBLE); if (i < 18) k.box(x + 1.05, Y + 5.6, 5.06, 1, 2.4, 0.12, i % 3 ? DOOR : '#b98a5c'); } for (const x of [-21, 21]) { k.box(x, Y - 4, 4, 5, 16.6, 5, '#cfc2a4', 0.97); k.battlement(x, Y + 12.6, 4, 5, 5, '#cfc2a4', 3); }
    for (let i = 0; i < 16; i++) { const x = -18 + (i % 8) * 5, z = i < 8 ? 2.4 : -5; hut(k, x, Y + 9, z, 3.4, 2 + r() * 3, 4, ['#e9cf9f', MARBLE, '#d8b48a', '#e2d3b4'][i % 4]); } k.cyl(-2, Y + 8, -5, 4.4, 4.4, 7, MARBLE, 8); k.cyl(-2, Y + 15, -5, 4.9, 0.1, 2.6, TILE, 8, false); let y = Y + 9; for (let j = 0; j < 5; j++) { const w = 4 - j * 0.3; k.box(4.4, y, -4, w, 4, w, MARBLE, 0.98); k.window(4.4, y + 1.6, -4 + w / 2, 0.9, 1.7); k.box(4.4, y + 4, -4, w + 0.5, 0.3, w + 0.5, AGED); y += 4.2; } k.spire(4.4, y, -4, 1.8, 3.6, TILE, 4);
    for (let i = 0; i < 9; i++) hut(k, -19 + i * 4.8, Y, 8.4 + (i % 2) * 0.5, 2.8, 2.4 + r() * 1.4, 2.4, ['#e0a679', MARBLE, '#e9cf9f'][i % 3]); for (let i = 0; i < 10; i++) { const x = -13 + i * 0.8; sheet(k, [x, Y + 5, 6.4], [x + 0.6, Y + 5, 6.4], [x + 0.6, Y + 6.1, 6.4], [x, Y + 6.1, 6.4], [MARBLE, RED, '#7fb0c4', GOLD][i % 4]); } for (const x of [-16, 9, 16]) palm(k, x, Y, 11, 5.4, x); boat(k, -4, 0.4, 15, 5); boat(k, 6, 0.4, 16, 6, '#3f6a8a');
  },
  twowrecks(k, r) { // a long green island, a lake with an island in it, and the ribs of two ships from different books
    k.rock(-17, 0, -11, 9, '#7a9458', 51, 0.8, 2, '#6a8a4c'); k.rock(16, 0, -12, 10, '#7f985c', 52, 0.7, 2, '#6a8a4c'); k.rock(0, 0, -18, 11, '#7a9458', 53, 0.95, 2, '#6a8a4c'); k.box(0, -3, 0, 40, 4.2, 13, '#7f9a55', 0.95); disc(k, 0, 1.3, -0.6, 11, 4.6, '#3f9ab0', 26); k.rock(0, 0.8, -1, 3.8, '#a9b06e', 54, 0.3, 1); k.box(0.4, 1.8, -1.4, 4.4, 2.4, 2.6, HONEY); k.roof(0.4, 4.2, -1.4, 4.4, 1, 2.6, TILE, HONEY, 0.1); k.box(-2.4, 1.8, -1.2, 1.3, 5.4, 1.3, HONEY); k.spire(-2.4, 7.2, -1.2, 0.9, 1.4, TILE, 4); cypress(k, 3.4, 1.8, -0.4, 4);
    const ribs = (x, z, n, c, a) => { for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const q = Math.sin((i + 1) / (n + 1) * Math.PI) * 1.9; k.box(x + (i - n / 2) * 1, 0, z + e * q, 0.26, 1.2 + q, 0.26, c); } k.box(x, 0.2, z, n, 0.4, 0.5, c); if (a) k.box(x - 1, 0.4, z, 0.3, 5, 0.3, c); }; ribs(-12, 9, 8, '#3f3129'); ribs(12, 9, 7, '#8f7a5a', true); sheet(k, [11, 5, 9], [13, 4.6, 9.3], [12.8, 2.6, 9.3], [11, 2.8, 9], AGED);
    for (let i = 0; i < 26; i++) { const x = -19 + r() * 38; k.cyl(x, 0.6, 5.4 + r() * 1.4, 0.15, 0.12, 1.4, WOOD, 5); k.rock(x, 3, 5.8 + r(), 1.1 + r() * 0.5, i % 2 ? '#4f7a45' : '#5f8a4c', i, 1.15, 1); } person(k, 0, 1.2, 7, '#7a2f4a', MARBLE);
  },
};

// ----- things that move

/** A burning mountain: black cone, a village, and every few minutes a handful of fire. */
function firemountain(spot, material) {
  const k = new Kit(), r = rng(29), group = new THREE.Group(), C = ['#4a413d', '#554a44', '#3f3835'], H = 34, N = 26, M = 7, P = (i, j) => { const a = i / N * 6.2832, q = 0.1 + j / M * 0.9; return [Math.cos(a) * 25 * q * (1 + Math.sin(i * 2.7) * 0.05), H * (1 - q) ** 1.12 * (1 + Math.sin(i * 1.9 + j) * 0.03) - 1, Math.sin(a) * 22 * q - 6]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) k.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), j > 4 && (i * 7 + j) % 3 ? SCRUB : C[(i + j) % 3]); k.glow = 1.8; disc(k, 0, P(0, 0)[1] - 0.4, -6, 2.4, 2.1, '#e0632a'); k.glow = 0;
  for (let i = 0; i < 11; i++) hut(k, -13 + (i % 6) * 3, 1 + (i / 6 | 0) * 2.4, 14 - (i / 6 | 0) * 3.4 - Math.abs(i % 6 - 2) * 0.7, 2.4, 2, 2.4, MARBLE, null); group.add(new THREE.Mesh(k.geometry(), material)); group.position.set(spot.x, spot.y || 0, spot.z); group.rotation.y = facing(spot);
  const b = new Kit(); b.glow = 3; b.rock(0, 0, 0, 0.55, '#ff8a3a', 2, 1, 0); const bg = b.geometry(), sparks = [], top = P(0, 0)[1]; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(bg, material); m.visible = false; m.userData = { a: r() * 6.28, v: 1.4 + r() * 2.6, u: 9 + r() * 6 }; group.add(m); sparks.push(m); }
  const s = new Kit(); s.rock(0, 0, 0, 2.4, '#8f8783', 6, 0.8, 1); const sg = s.geometry(), puffs = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(sg, material); group.add(m); puffs.push(m); }
  return { object: group, update(dt, t) { const q = t % 24; sparks.forEach((m) => { const u = m.userData; m.visible = q < 4; if (m.visible) { m.position.set(Math.cos(u.a) * u.v * q, top + u.u * q - 4.4 * q * q, -6 + Math.sin(u.a) * u.v * q); if (m.position.y < top * 0.35) m.visible = false; } }); puffs.forEach((m, i) => { const p = (t * 0.05 + i / 6) % 1; m.position.set(p * 16, top + 1 + p * 15, -6 - p * 5); m.scale.setScalar(0.4 + p * 1.7); m.rotation.y = p * 3 + i; m.visible = p < 0.94; }); } };
}
export const LIVE = { firemountain };

// ----- the linked finds

export const facing = (spot) => { const f = { x: 0, z: 0 }; seaward(spot.x, spot.z, f, 12); return Math.atan2(f.x, f.z); };
/** A find that stands still: draw(k, r) into a Kit whose front looks out to sea. */
export const still = (seed, draw) => (spot, material) => { const k = new Kit(); draw(k, rng(seed)); const m = new THREE.Mesh(k.geometry(), material); m.position.set(spot.x, spot.y || 0, spot.z); m.rotation.y = facing(spot); return { object: m }; };

/** The Bucintoro: gold from the water to the flag, forty-two oars, and a crowd of small boats round her. */
function bucentaur(spot, material) {
  const group = new THREE.Group(), k = new Kit(), r = rng(1177), G = GOLD, G2 = '#b98a2a'; group.position.set(spot.x, 0, spot.z);
  k.box(0, -0.6, 0, 5.4, 2.8, 26, G, 1.12); k.box(0, -0.4, 15, 3.6, 2.8, 5, G, 0.8); k.box(0, 0.5, 18.6, 0.9, 0.9, 5, G2, 0.5); k.box(0, 2.2, 0, 6.6, 0.4, 27, G2); for (let i = 0; i < 12; i++) for (const e of [-1, 1]) { const z = -11 + i * 2; k.box(e * 3, 2.6, z, 0.32, 2.6, 0.32, G); k.box(e * 3.12, 0.7, z + 1, 0.12, 1, 1.2, i % 2 ? RED : MARBLE); }
  k.box(0, 5.2, -0.4, 6.8, 0.5, 26, RED); for (const e of [-1, 1]) k.quad([e * 3.5, 5.6, e * 12.4], [e * 3.5, 5.6, e * -13], [0, 7, e * -13], [0, 7, e * 12.4], '#b8402f'); k.box(0, 2.6, -13.6, 5.6, 5.6, 1.4, G, 1.1); k.box(0, 8, -13.6, 3, 1.4, 1, G2, 0.6);
  k.box(0, 2.6, 13.4, 0.9, 2.2, 0.8, MARBLE); k.box(0, 4.8, 13.4, 0.6, 0.65, 0.6, MARBLE); k.box(0.9, 4, 13.6, 0.14, 2.8, 0.14, G); k.cyl(0, 7, -4, 0.16, 0.1, 6, WOOD, 5); sheet(k, [0, 10.4, -4], [0, 10.2, -9.4], [0, 12.9, -9.4], [0, 13, -4], RED); sheet(k, [0.05, 11, -5.4], [0.05, 11, -7.6], [0.05, 12.4, -7.6], [0.05, 12.4, -5.4], GOLD); person(k, 0, 5, -15, MARBLE, GOLD);
  const ship = new THREE.Group(); ship.add(new THREE.Mesh(k.geometry(), material)); const o = new Kit(); for (let i = 0; i < 21; i++) o.box(3.4, -0.1, -11 + i * 1.1, 7, 0.14, 0.2, RED); const og = o.geometry(), oars = [0, Math.PI].map((a) => { const m = new THREE.Mesh(og, material); m.rotation.y = a; m.position.y = 1.2; ship.add(m); return m; }); group.add(ship);
  const c = new Kit(); boat(c, 0, 0.3, 0, 6, '#2c2826'); person(c, 0, 0.6, -1.6, MARBLE, RED); person(c, 0, 0.6, 0.8, RED); const cg = c.geometry(), small = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(cg, material); m.userData = { a: i * 0.42 + r(), q: 15 + r() * 14 }; group.add(m); small.push(m); }
  return { object: group, update(dt, t) { const a = t * 0.022, x = Math.cos(a) * 12, z = Math.sin(a) * 12; ship.position.set(x, waveHeight(spot.x + x, spot.z + z, t) * 0.25, z); ship.rotation.y = -a; oars.forEach((m, i) => { m.rotation.z = (i ? 1 : 1) * (-0.12 + Math.sin(t * 1.6) * 0.1); }); small.forEach((m) => { const u = m.userData, b = u.a + a * 1.3, X = x + Math.cos(b) * u.q, Z = z + Math.sin(b) * u.q; m.position.set(X, waveHeight(spot.x + X, spot.z + Z, t) * 0.6, Z); m.rotation.y = -b; }); } };
}
/** A white city standing on the sea, too tall, trembling, and gone when you blink. */
function skycity(spot, material) {
  const k = new Kit(), r = rng(1643), C = ['#e9e4dc', '#dfe3e6', '#f3efe8']; k.glow = 0.55;
  for (const [y, s, up] of [[2, 1, 1], [17, 1.05, -1], [20, 0.9, 1]]) for (let i = 0; i < 13; i++) { const x = -30 + i * 5, h = (3 + (Math.sin(i * 2.3) + 1) * 3.6) * s, c = C[i % 3], Y = up > 0 ? y : y - h; k.box(x, Y, 0, 3.6, h, 1.4, c); if (i % 3 === 0) k.box(x, up > 0 ? y + h : y - h - 4, 0, 1.4, 4, 1, c); if (i % 4 === 1) arches(k, x + 2.6, Y, 0.6, 2.2, h * 0.6, 2, c, 0.8); }
  const m = new THREE.Mesh(k.geometry(), material), g = new THREE.Group(); g.add(m); g.position.set(spot.x, 0, spot.z); g.rotation.y = facing(spot) + Math.PI;
  return { object: g, update(dt, t) { m.scale.set(1 + Math.sin(t * 0.7) * 0.02, 0.9 + Math.sin(t * 0.43) * 0.13, 1); m.position.x = Math.sin(t * 1.9) * 0.18; m.position.y = Math.sin(t * 0.31) * 0.8; } };
}
/** The harbour mouth of Rhodes: two moles, two posts, windmills, and nobody astride it. */
const twoposts = still(280, (k, r) => {
  for (const e of [-1, 1]) { k.box(e * 17, -4, -4, 7, 5.4, 26, AGED, 0.95); for (let i = 0; i < 12; i++) k.rock(e * (13 + r()), -0.4, -14 + i * 2, 1.1, '#a89a7c', i, 0.7, 0); k.box(e * 17, 1.4, 6, 2.4, 6, 2.4, MARBLE, 0.9); k.box(e * 17, 7.4, 6, 3, 0.5, 3, AGED); const y = 7.9; k.box(e * 17, y + 1.2, 6, 0.6, 0.9, 1.9, '#5f7f6a'); for (const [a, b] of [[-0.2, -0.7], [0.2, -0.7], [-0.2, 0.7], [0.2, 0.7]]) k.box(e * 17 + a, y, 6 + b, 0.14, 1.3, 0.14, '#5f7f6a'); k.box(e * 17, y + 2, 6.9, 0.34, 1.1, 0.4, '#5f7f6a'); k.box(e * 17, y + 2.9, 7.2, 0.36, 0.4, 0.8, '#5f7f6a'); for (const f of [-1, 1]) k.box(e * 17 + f * 0.3, y + 3.2, 6.9, 0.1, 0.8, 0.1, '#5f7f6a', 2); }
  for (let i = 0; i < 3; i++) { const z = -13 + i * 6; k.cyl(-17, 1.4, z, 1.9, 1.6, 5, MARBLE, 10); k.cyl(-17, 6.4, z, 2, 0, 2, '#8b7443', 10); for (let j = 0; j < 8; j++) { const a = j * 0.785 + i * 0.3; k.tri([-17, 5.6, z + 2.1], [-17 + Math.cos(a) * 3, 5.6 + Math.sin(a) * 3, z + 2.2], [-17 + Math.cos(a + 0.35) * 2.6, 5.6 + Math.sin(a + 0.35) * 2.6, z + 2.1], MARBLE); } }
  k.box(17, 1.4, -10, 7, 11, 7, HONEY); k.battlement(17, 12.4, -10, 7, 7, HONEY, 4); k.box(0, -2, -22, 40, 7, 3, HONEY); k.battlement(0, 5, -22, 40, 3, HONEY, 14); minaret(k, -6, 4, -25, 10); domed(k, -2, 6, -26, 3); flag(k, 17, 19, -10, 4, RED, MARBLE); boat(k, 0, 0.3, 2, 7); lateen(k, 0, 0.6, 2, 8);
});
/** Bodrum: a Frankish castle of grey stone with white slabs, lions, and the red flag on it. */
const knightscastle = still(1494, (k, r) => {
  k.rock(0, -2, -2, 20, '#8f8a78', 14, 0.42, 2, SCRUB); const Y = 5, C = '#a39a84'; k.box(0, Y - 5, 6, 34, 9.4, 2, C); k.battlement(0, Y + 4.4, 6, 34, 2, C, 13); for (const [x, z, w, h] of [[-15, 4, 5.4, 13], [15, 4, 5.4, 11], [-5, -5, 6.4, 17], [5, -5, 6, 19]]) { k.box(x, Y - 5, z, w, h, w, x < 0 ? '#b0a68c' : C, 0.96); k.battlement(x, Y - 5 + h, z, w, w, C, 4); k.window(x, Y + h * 0.4 - 2, z + w / 2, 0.7, 1.4); }
  for (let i = 0; i < 34; i++) k.box(-16 + r() * 32, Y - 4 + r() * 7.4, 7.03, 1 + r() * 1.6, 0.6 + r() * 0.5, 0.12, MARBLE); for (let i = 0; i < 6; i++) { const x = -9 + i * 3.4; k.box(x, Y + 1, 7.1, 3.1, 1.7, 0.12, MARBLE); for (const e of [-0.8, 0.5]) { k.box(x + e, Y + 1.2, 7.2, 0.4, 1, 0.1, i % 2 ? '#c98f7a' : '#8fa6b0'); k.box(x + e, Y + 2.2, 7.2, 0.26, 0.26, 0.1, AGED); } }
  for (const e of [-1, 1]) { k.box(e * 2.8, Y + 2.8, 7.8, 1, 1, 2, MARBLE); k.box(e * 2.8, Y + 3.2, 8.9, 1.2, 1.2, 1, AGED); } k.box(0, Y - 4, 7.1, 2.2, 3.6, 0.1, DOOR); flag(k, 5, Y + 20, -5, 4.4, RED, MARBLE); for (const x of [-20, 20, 22]) palm(k, x, 1, 4, 6, x);
});
/** Ephesus: a marsh, one patched column, and a stork on top of it. */
const marshcolumn = still(1869, (k, r) => {
  k.box(0, -3, -4, 44, 3.6, 24, '#8f9a52', 0.94); k.glow = 0.12; disc(k, 1, 0.68, -1, 11, 6.4, '#4f7a70', 26); k.glow = 0; const X = 2; k.box(X, -0.4, -1, 3.4, 1.4, 3.4, MARBLE); for (let i = 0; i < 9; i++) k.cyl(X + (r() - 0.5) * 0.3, 1 + i * 1.5, -1 + (r() - 0.5) * 0.3, 1.15, 1.1, 1.48, i % 3 ? AGED : MARBLE, 12); const T = 14.5;
  for (let i = 0; i < 24; i++) k.box(X + (r() - 0.5) * 2.4, T + r() * 0.5, -1 + (r() - 0.5) * 2.4, 1.6, 0.12, 0.14, WOOD); k.rock(X, T + 2.3, -1, 0.8, MARBLE, 5, 0.75, 1); k.box(X, T + 0.5, -1, 0.1, 1.4, 0.1, RED); k.box(X, T + 2.6, -0.4, 0.22, 1.3, 0.22, MARBLE); k.box(X, T + 3.8, 0, 0.3, 0.3, 0.5, MARBLE); k.box(X, T + 3.85, 0.7, 0.1, 0.1, 1, RED); k.box(X, T + 2.2, -1.8, 0.7, 0.3, 0.8, BLACK);
  for (const [x, z] of [[-4, -3], [-6, 2], [7, -4], [9, 1]]) { k.cyl(x, -0.2, z, 1.1, 1.1, 1.4 + r(), AGED, 12); } for (let i = 0; i < 70; i++) { const a = r() * 6.28, q = 1 + r() * 0.35; k.box(1 + Math.cos(a) * 11 * q, 0.4, -1 + Math.sin(a) * 6.4 * q, 0.1, 1.6 + r() * 1.3, 0.1, i % 2 ? '#7a8f3e' : '#a89a55'); }
  heap(k, -17, -12, 13, 9, 9, [GRASS, SCRUB], -2); heap(k, 18, -13, 14, 9, 7, [SCRUB, GRASS], -2); k.box(-15, 5, -7, 6, 3, 4, '#b8a67f'); k.battlement(-15, 8, -7, 6, 4, '#b8a67f', 4); // the later castle on the hill
});
/** The mouth of the Alpheus: a brown river, pines, a round hill, and a field. */
const rivergrove = still(1766, (k, r) => {
  k.box(0, -3, -8, 44, 4, 26, '#a3a45a', 0.92); k.glow = 0.1; k.quad([-3.4, 1.1, 6], [1.4, 1.1, 6], [5.6, 1.1, -20], [2.6, 1.1, -20], '#a08a5a'); k.quad([-3.6, 0.3, 13], [2, 0.3, 13], [1.4, 1.1, 6], [-3.4, 1.1, 6], '#a08a5a'); k.glow = 0; heap(k, -12, -15, 11, 8, 11, [SCRUB, '#5f7340', GRASS], 0); for (let i = 0; i < 20; i++) { const a = r() * 6.28, q = r() * 7; k.cyl(-12 + Math.cos(a) * q, 9 - q * 0.8, -15 + Math.sin(a) * q * 0.8, 0.2, 0.14, 3, WOOD, 5); k.rock(-12 + Math.cos(a) * q, 12.6 - q * 0.8, -15 + Math.sin(a) * q * 0.8, 1.9, i % 2 ? '#4c6e3c' : '#58793f', i, 0.55, 0); }
  for (let i = 0; i < 9; i++) olive(k, 8 + (i % 3) * 4.4, 1, 3 - (i / 3 | 0) * 6, 2, i); for (let i = 0; i < 8; i++) k.box(-14 + i * 1.1, 1, -1, 0.95, 0.14, 1, MARBLE); for (const [x, z] of [[-13, -5], [-9.4, -5.4], [-6, -4.6]]) k.cyl(x, 0.7, z, 1, 1, 0.9, AGED, 12); k.cyl(-16.4, 1.6, -3, 1, 1, 3.4, AGED, 12); person(k, 0, 1, -1, '#8a5a34', SAND); heap(k, 18, 5, 9, 5, 2.4, [SAND, '#dcc790'], -1);
});
/** Qaitbay's fort on the feet of the Pharos, and the shapes that shine through the water before it. */
const qaitbay = still(1477, (k, r) => {
  k.box(0, -4, -2, 34, 6, 20, '#cdb98a', 0.94); k.box(0, 0, 6, 30, 5, 1.6, '#e6d2a0'); k.battlement(0, 5, 6, 30, 1.6, '#e6d2a0', 12); for (const x of [-15, 15]) { k.cyl(x, -1, 5.6, 2.4, 2.3, 7.4, '#e6d2a0', 12); k.cyl(x, 6.4, 5.6, 2.7, 2.7, 0.5, MARBLE, 12); } const Y = 2; k.box(0, Y, -4, 14, 12, 12, '#ecdcb0'); k.battlement(0, Y + 12, -4, 14, 12, '#ecdcb0', 6); for (const [x, z] of [[-7, 2], [7, 2], [-7, -10], [7, -10]]) { k.cyl(x, Y - 1, z, 2.1, 2, 15, '#e6d2a0', 12); k.cyl(x, Y + 14, z, 2.5, 2.5, 0.6, MARBLE, 12); }
  k.box(0, Y, 2.1, 4, 6.4, 0.3, GRANITE); k.box(0, Y, 2.3, 2, 4.6, 0.1, DOOR); for (const x of [-4.4, 4.4]) { k.window(x, Y + 3, 2.03, 0.8, 1.6); k.window(x, Y + 7.6, 2.03, 0.8, 1.6); } k.window(0, Y + 8.4, 2.03, 1.1, 2); for (const x of [-5, -2.5, 2.5, 5]) k.cyl(x, Y + 5.6, 2, 0.4, 0.4, 0.8, GRANITE, 8); flag(k, 0, Y + 20, -4, 5, RED, MARBLE);
  k.glow = 0.3; for (let i = 0; i < 12; i++) k.box(-14 + r() * 28, -0.9, 13 + r() * 8, 2 + r() * 2.4, 1, 1.4 + r() * 1.4, i % 3 ? '#a98a84' : '#c9b9a0'); k.box(-6, -0.5, 16, 1.5, 0.9, 4, GRANITE); k.box(-6, 0, 18.2, 1.3, 1.2, 1.2, GRANITE, 0.8); k.glow = 0; boat(k, 5, 0.3, 17, 5); person(k, 5, 0.6, 16.4, MARBLE, MARBLE);
});
/** The mouth of the Nile at Rosetta: brown water, palms, feluccas, a minaret, and very far off three points. */
const nilemouth = still(2560, (k, r) => {
  k.box(-14, -3, -8, 24, 4, 24, '#a3a95a', 0.94); k.box(17, -3, -8, 22, 3.8, 24, '#9aa354', 0.94); k.glow = 0.1; k.quad([-3, 0.25, 12], [8, 0.25, 12], [6.6, 0.3, -20], [-2, 0.3, -20], '#9a8452'); k.glow = 0; for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1; palm(k, 2.5 + s * (7.6 + r() * 14), 0.9, 2 - r() * 15, 6 + r() * 4, i); }
  for (let i = 0; i < 9; i++) hut(k, -20 + (i % 5) * 3, 1, 1 - (i / 5 | 0) * 4, 2.6, 2.8 + r() * 1.6, 2.8, i % 2 ? '#b9855a' : '#d2b083', null); k.box(-17, 1, -9, 6, 4.6, 6, '#e6d2a0'); domed(k, -17, 5.6, -9, 2.6, MARBLE); minaret(k, -12.6, 1, -8, 11, '#ecdcb0');
  for (const [x, z, h] of [[0, 4, 10], [4.4, -5, 9], [1, -14, 8]]) { boat(k, x, 0.6, z, 8, '#5f4630'); lateen(k, x, 1, z, h, '#f6eeda'); } k.glow = 0.5; for (const [x, s] of [[14, 8.6], [23, 8], [30, 4.4]]) k.spire(x, 0.6, -40, s, s * 1.12, '#e6cfa4', 4); k.glow = 0; k.box(20, 1, 2, 1.6, 1.1, 2.6, '#6b5a4a'); k.box(20, 1.9, 3.6, 0.8, 0.8, 0.9, '#6b5a4a');
});
/** The road from Scanderoon: a few huts in a marsh, English bales, and camels going up into the mountains. */
const caravanroad = still(1583, (k, r) => {
  k.box(0, -3, -6, 46, 4, 26, '#b6a766', 0.93); for (const [x, z, h, w] of [[-20, -22, 20, 15], [-4, -28, 27, 18], [16, -24, 22, 16], [28, -18, 14, 11]]) k.rock(x, 0, z, w, '#8f8a6c', x + 40, h / w, 2, '#a89a74');
  const at = [k.x, k.y, k.z], road = (t) => [-14 + t * 30 + Math.sin(t * 5) * 3, 1.1 + t * t * 5, 5 - t * 20]; for (let i = 0; i < 16; i++) { const a = road(i / 16), b = road((i + 1) / 16); k.quad([a[0], a[1], a[2] + 1.3], [b[0], b[1], b[2] + 1.3], [b[0], b[1], b[2] - 1.3], [a[0], a[1], a[2] - 1.3], '#dcc490'); }
  for (let i = 0; i < 9; i++) { const p = road(0.04 + i * 0.1), q = road(0.05 + i * 0.1); k.at(at[0] + p[0], at[1] + p[1], at[2] + p[2], Math.atan2(q[0] - p[0], q[2] - p[2]), 1.25); camel(k, i % 2 ? '#c99f68' : '#b98a55'); k.box(0, 2.2, 0, 1.5, 0.7, 0.9, ['#a8392f', '#5d8069', '#c9a04c'][i % 3]); } k.at(...at);
  for (const [x, z] of [[-17, 2], [-13, -1], [15, 3]]) hut(k, x, 1, z, 3.4, 2.4, 3, '#cdb98a', null); for (let i = 0; i < 9; i++) k.box(-6 + (i % 4) * 1.5, 1 + (i / 4 | 0) * 0.9, 7, 1.3, 0.9, 1, i % 2 ? '#d8c9a4' : '#b99a6a'); person(k, -8.4, 1, 7.4, RED, '#2f2a24'); person(k, 1.4, 1, 7, '#e6dfce', MARBLE); for (let i = 0; i < 5; i++) palm(k, 8 + r() * 13, 0.9, 3 - r() * 8, 5 + r() * 3, i); flag(k, -4, 7.5, 8, 5, MARBLE, RED);
});
/** Hisarlik: a low hill with sheep, burnt layers in its side, and grave mounds along the shore. */
const windyhill = still(1180, (k, r) => {
  k.box(0, -3, -4, 46, 4, 26, '#b5a75f', 0.93); heap(k, 0, -8, 18, 9, 9, ['#a59a55', '#b5a75f', SCRUB], 0, 24, 0.6); for (let j = 0; j < 7; j++) k.box(3, 1.4 + j * 0.8, 0.9 - j * 0.32, 9 - j * 0.7, 0.8, 1.4, ['#8f7a55', '#3f332c', '#c2a878', '#96502f', '#a58f66', '#3a2f29', '#c9b284'][j]); k.box(-6.4, 2.4, 0.4, 5, 2.4, 1.3, AGED, 0.92); k.box(-9.6, 2, -0.6, 2, 3.6, 2, AGED, 0.9);
  for (const [x, z, h] of [[-20, 4, 6.4], [19, 5, 7.4], [25, 1, 5]]) heap(k, x, z, 6, 5, h, [GRASS, '#a59a55'], 0, 14, 0.8); for (let i = 0; i < 12; i++) { const x = -9 + r() * 18, y = 8.4 - Math.abs(x) * 0.12; k.box(x, y, -8 + r() * 4, 0.9, 0.7, 0.55, MARBLE); } for (let i = 0; i < 8; i++) olive(k, -16 + i * 4.4, 1, 6 + (i % 2) * 2, 1.2, i); column(k, 10, 1, 4, 2.4, 0.5, MARBLE, false);
});
/** Knossos before anybody dug: the horns of a stone bull over a bean field, and great jars in a row. */
const bullhorns = still(1878, (k, r) => {
  k.box(0, -3, -6, 44, 4, 26, '#a9a45c', 0.93); heap(k, 0, -10, 19, 9, 6.4, [GRASS, '#a9a45c', SCRUB], 0, 22, 0.6); const Y = 5.8; k.box(0, Y, -8, 6.4, 1, 1.4, AGED); for (const e of [-1, 1]) { k.quad([e * 3.2, Y + 1, -7.4], [e * 1.2, Y + 1, -7.4], [e * 3, Y + 6, -7.6], [e * 3.5, Y + 6, -7.6], AGED); k.quad([e * 1.2, Y + 1, -7.4], [e * 3.2, Y + 1, -7.4], [e * 3.5, Y + 6, -7.6], [e * 3, Y + 6, -7.6], AGED); k.box(e * 2.5, Y + 1, -8, 1.7, 4, 1.1, AGED, 0.5); }
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3; k.cyl(x, 0.6, 1, 0.7, 1.35, 1.7, '#b56a42', 12, false); k.cyl(x, 2.3, 1, 1.35, 1, 1.3, '#a95f3a', 12, false); k.cyl(x, 3.6, 1, 1.1, 1.1, 0.25, '#c27a50', 12); disc(k, x, 3.88, 1, 0.75, 0.75, '#2a1c14', 12); } for (const x of [9.4, 11.4]) { k.cyl(x, 3, -3.4, 0.42, 0.6, 3.4, RED, 10); k.cyl(x, 6.4, -3.4, 0.9, 0.9, 0.4, BLACK, 10); } k.box(10.4, 6.8, -3.4, 4.4, 0.8, 1.6, AGED); k.box(10.4, 2, -4.2, 4.4, 4.8, 0.3, '#c99a72'); k.box(10.4, 1, -3.4, 5, 2, 2.4, AGED);
  for (let i = 0; i < 36; i++) { const x = -18 + (i % 12) * 3.2, z = 4 + (i / 12 | 0) * 1.6; k.box(x, 0.7, z, 0.08, 1.9, 0.08, WOOD); k.rock(x, 1.7, z, 0.5, i % 2 ? '#5f8a3e' : '#6f9a49', i, 1.2, 0); } for (let i = 0; i < 7; i++) olive(k, -18 + i * 6, 1.4, -5 - (i % 2) * 3, 2, i); person(k, -13, 1, 1.4, '#2f4a68', SAND); k.rock(-14, 5, -24, 14, '#9f9a86', 12, 0.9, 1);
});
/** A sponge boat under a cliff, everybody looking over the side, and green hands in the deep. */
function spongeboat(spot, material) {
  const g = new THREE.Group(), k = new Kit(), r = rng(1900), V = '#5f9a86'; g.position.set(spot.x, 0, spot.z); boat(k, 0, 0.5, 0, 9, '#c9d3cf'); k.box(0, 1, 0, 2.9, 0.16, 6.4, '#2f6f9a', 1, true); lateen(k, 0, 1, 1, 0.1); k.cyl(0, 1, 1, 0.13, 0.09, 6, WOOD, 5); for (const [x, z, c] of [[1.1, 1.8, RED], [1.1, 0.2, '#2f4a68'], [1.1, -1.6, MARBLE]]) { k.box(x, 1.1, z, 0.7, 0.9, 0.6, c); k.box(x + 0.6, 1.7, z, 0.9, 0.5, 0.5, c); k.box(x + 1.2, 1.7, z, 0.4, 0.4, 0.4, '#b98a62'); }
  for (let i = 0; i < 5; i++) k.rock(-0.7, 1.4, -2.6 + i * 0.6, 0.42, '#c79a4a', i, 0.8, 1); const b = new THREE.Mesh(k.geometry(), material); g.add(b); g.rotation.y = facing(spot) + Math.PI / 2;
  const s = new Kit(); s.glow = 0.45; for (let i = 0; i < 9; i++) { const x = 4 + r() * 9, z = -7 + r() * 14, h = 0.5 + r() * 1; s.cyl(x, -2.4, z, 0.45, 0.32, 2.2 + h * 0.4, V, 7); s.rock(x, 0.05 + h * 0.4, z, 0.42, V, i, 1.2, 1); s.box(x + 0.7, -0.6 + h * 0.4, z, 1.5, 0.24, 0.24, V); for (let j = 0; j < 3; j++) s.box(x + 1.6, -0.6 + h * 0.4, z - 0.14 + j * 0.14, 0.4, 0.1, 0.1, V); } s.box(9, -0.6, 3, 2.6, 1, 0.9, V); s.box(10.4, 0, 3, 0.7, 1.3, 0.6, V); s.box(10.9, 0.9, 3, 1, 0.5, 0.45, V); const deep = new THREE.Mesh(s.geometry(), material); g.add(deep);
  return { object: g, update(dt, t) { b.position.y = waveHeight(spot.x, spot.z, t) * 0.6; b.rotation.z = -0.06 + Math.sin(t * 1.1) * 0.03; deep.position.y = -0.55 + Math.sin(t * 0.6) * 0.25; } };
}
/** The old city over the cistern: the great mosque, a street of houses, and a bucket on a rope. */
const cisternwell = still(532, (k, r) => {
  k.box(0, -4, -6, 46, 6, 26, '#9aa060', 0.92); k.box(0, -2, 6.6, 44, 6, 1.6, '#b98a68'); k.battlement(0, 4, 6.6, 44, 1.6, '#b98a68', 14); const Y = 2; k.box(0, Y, -10, 17, 8, 14, '#c98f72'); for (const e of [-1, 1]) { k.box(e * 7.6, Y, -10, 3.4, 11, 6, '#b97e62', 0.92); domed(k, 0, Y + 8, -10 + e * 5, 4.8); } k.cyl(0, Y + 8, -10, 6.4, 6.4, 3.4, '#c98f72', 20); domed(k, 0, Y + 11.4, -10, 6.6, LEAD, 20); for (const [x, z] of [[-11, -4], [11, -4], [-11, -16], [11, -16]]) minaret(k, x, Y, z, 17, MARBLE);
  for (let i = 0; i < 12; i++) { const x = -20 + i * 3.6; if (Math.abs(x) < 2.6) continue; hut(k, x, Y, 2 - (i % 2) * 1.4, 3, 3.4 + r() * 1.6, 3.4, ['#c26a4a', '#d9b46a', '#8fa6a0', MARBLE][i % 4]); } for (const x of [-17, 17, 19]) cypress(k, x, Y, -5, 7); k.cyl(0, Y, 3, 1.1, 1.1, 1.2, AGED, 12); k.box(0, Y + 1.25, 3, 1.6, 0.06, 1.6, '#0f1c20'); for (const e of [-1, 1]) k.box(e * 1.2, Y, 3, 0.2, 3.4, 0.2, WOOD); k.box(0, Y + 3.4, 3, 2.8, 0.2, 0.2, WOOD); k.box(0, Y + 1.4, 3, 0.05, 2, 0.05, SAND);
});
/** The mountain that has been cut into white steps, with a road for the sleds down to the sea. */
const whitequarry = still(1505, (k, r) => {
  const W1 = ['#fbfaf4', '#eeebe0', '#f6f3ea', '#e4e0d4']; k.box(0, -3, 2, 40, 4, 14, '#9aa46a', 0.94); for (const [x, z, q, h, c] of [[-19, -20, 17, 1.5, '#8f9288'], [20, -21, 18, 1.4, '#989a8f'], [0, -28, 24, 2, '#a7a89e']]) k.rock(x, 2, z, q, c, x + 60, h, 2, '#dcd9cf');
  for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const w = (30 - j * 2.2) / 6; k.box((i - 2.5) * w + Math.sin(j * 2.1) * 1.6, 0.5 + j * 3.1, -4 - j * 2.7 - r() * 1.6, w * 1.03, 3.4, 7, W1[(i * 3 + j) % 4], 0.99); }
  for (let j = 0; j < 7; j++) k.box(9 - j * 1.4, 1.2 + j * 1.5, 7 - j * 2, 3, 0.4, 3.2, '#cdc4ae'); k.box(8, 2.6, 5.4, 2.4, 1.9, 3.2, W1[0]); for (const e of [-1, 1]) k.box(8 + e * 0.9, 1.6, 5.4, 0.3, 0.9, 5, WOOD); person(k, 9.4, 1, 9.4, RED); for (let i = 0; i < 6; i++) person(k, 5.6 + (i % 2) * 5, 2 + (i >> 1) * 0.6, 4 - (i >> 1) * 1.6, ['#5f6a3a', '#2f4a68', AGED][i % 3], SAND);
  for (let i = 0; i < 16; i++) k.box(-15 + r() * 17, 1, 3 + r() * 5, 1 + r() * 1.6, 0.8 + r(), 1 + r(), W1[i % 4]); for (let i = 0; i < 8; i++) k.box(-12 + r() * 22, 3.6 + (i % 5) * 3.1, -0.4 - (i % 5) * 2.7, 0.35, 0.8, 0.3, BLACK); for (let i = 0; i < 6; i++) olive(k, -20 + i * 1.8, 1, 9 - i % 2, 1.4, i); boat(k, -2, 0.4, 14, 6);
});
/** A hill of black slag, cut open by the rain, with a round stone house in the cut; the old castle above. */
const slagtombs = still(1908, (k, r) => {
  k.box(0, -3, -2, 42, 4, 20, '#8a9058', 0.94); heap(k, -9, -5, 15, 9, 9, ['#3f3835', '#54453d', '#6a4a3a', '#33302e'], 0, 22, 0.75); heap(k, 14, -8, 12, 8, 6, ['#54453d', '#6f7a48', '#3f3835'], 0, 18, 0.8); disc(k, 0, 1.08, 6, 17, 4, '#3a3533', 26);
  for (const [x, z, q, c] of [[1.4, 2.4, 4, AGED], [12, 1.6, 3, '#cfc2a4']]) { k.cyl(x, 0.6, z, q, q, 2.6, c, 20); k.cyl(x, 3.2, z, q * 1.1, q * 1.1, 0.4, MARBLE, 20); k.cyl(x, 3.6, z, q, q * 0.25, 1.6, '#7f8a50', 18); k.box(x, 0.8, z + q, 1.4, 2, 0.5, DOOR); k.box(x, 2.8, z + q, 2.1, 0.4, 0.7, MARBLE); k.box(x, 0.6, z + q + 1, 2.2, 0.5, 1.4, MARBLE); }
  k.rock(-22, 0, -14, 13, '#8f9a62', 61, 1.1, 2, SCRUB); k.box(-22, 11, -13, 9, 6, 6, HONEY); k.battlement(-22, 17, -13, 9, 6, HONEY, 5); k.box(-25, 11, -11.6, 3, 10, 3, HONEY); k.battlement(-25, 21, -11.6, 3, 3, HONEY, 3); person(k, 4, 1, 8, '#2f4a68', SAND); person(k, 5.4, 1, 8.4, RED); for (const x of [-16, 19]) { olive(k, x, 1, 5, 2, x); }
});
/** A chapel like a cupboard on a rock in the water, and a line of boats full of stones coming to make it larger. */
function handisle(spot, material) {
  const g = new THREE.Group(), k = new Kit(), r = rng(1452); g.position.set(spot.x, 0, spot.z); k.rock(0, -0.6, 0, 7, '#a9a598', 71, 0.22, 1); for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = 4 + r() * 4.2; k.rock(Math.cos(a) * q, 0.2 + r() * 0.4, Math.sin(a) * q, 0.6 + r() * 0.7, i % 2 ? '#c4c0b2' : '#96928a', i, 0.7, 0); } k.box(0, 0.6, 0, 3.6, 3, 4.6, MARBLE); k.roof(0, 3.6, 0, 3.6, 1.5, 4.6, TILE, MARBLE, 0.25); k.box(0, 0.7, 2.34, 1.1, 1.8, 0.1, '#3f6a8a'); k.box(0, 4.7, 2, 0.8, 1.6, 0.6, MARBLE); k.box(0, 6.3, 2, 0.12, 0.9, 0.12, GOLD); k.box(0, 6.7, 2, 0.5, 0.12, 0.12, GOLD); k.glow = 1.6; k.box(0, 2.9, 2.36, 0.4, 0.4, 0.1, '#ffd27a'); k.glow = 0; cypress(k, 3.2, 0.6, -2, 5); g.add(new THREE.Mesh(k.geometry(), material)); g.rotation.y = facing(spot);
  const b = new Kit(); boat(b, 0, 0.3, 0, 4.4, '#5f4632'); for (let i = 0; i < 5; i++) b.rock(-0.3 + (i % 2) * 0.6, 0.7, -0.9 + i * 0.4, 0.34, '#c4c0b2', i, 0.8, 0); person(b, 0, 0.5, 1.2, MARBLE, RED); person(b, 0, 0.5, -1.4, '#2f4a68', RED); b.glow = 1.8; b.box(0, 1.9, -1.9, 0.26, 0.4, 0.26, '#ffc060'); b.glow = 0; const bg = b.geometry(), line = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(bg, material); g.add(m); return m; });
  return { object: g, update(dt, t) { line.forEach((m, i) => { const a = 0.5 + i * 0.27 + t * 0.02, q = 13 + Math.sin(i * 0.8 + t * 0.15) * 0.7; m.position.set(Math.cos(a) * q, waveHeight(spot.x + Math.cos(a) * q, spot.z + Math.sin(a) * q, t) * 0.5, Math.sin(a) * q); m.rotation.set(0, -a, Math.sin(t * 1.2 + i) * 0.04); }); } };
}
const RELIC = { bucentaur, skycity, twoposts, knightscastle, marshcolumn, rivergrove, qaitbay, nilemouth, caravanroad, windyhill, bullhorns, spongeboat, cisternwell, whitequarry, slagtombs, handisle };

// ----- creatures

/** A line of pink stilts, stamping and sweeping, that now and then runs along the water and flies. */
function flamingo(spot, material) {
  const k = new Kit(), neck = new Kit(), group = new THREE.Group(), r = rng(8), list = []; flamingoBody(k); flamingoNeck(neck);
  const g1 = k.geometry(), g2 = neck.geometry(); group.position.set(spot.x, 0, spot.z); for (let i = 0; i < 24; i++) { const g = new THREE.Group(), h = new THREE.Mesh(g2, material); g.add(new THREE.Mesh(g1, material), h); g.scale.setScalar(1.25 + r() * 0.3); g.userData = { x: -14 + (i % 12) * 2.5 + r(), z: (i / 12 | 0) * 3 + r() * 1.6, ph: r() * 6.28 }; group.add(g); list.push([g, h]); }
  return { object: group, birds: true, lead: list[0][0], perform: 0, slots: list.slice(0, 8).map(([g]) => ({ holder: g, own: [...g.children], size: 3, foot: true, clip: ['walk', 'idle'] })), update(dt, t) { this.perform = Math.max(0, this.perform - dt); for (const [g, h] of list) { const u = g.userData, s = Math.sin(t * 0.5 + u.ph); g.position.set(u.x + t * 0.25 % 6 * 0.3 + s * 0.3, 0.3 + (this.perform ? Math.abs(Math.sin(t * 3 + u.ph)) * 0.35 : 0), u.z); g.rotation.y = 1.4 + s * 0.25; h.rotation.x = Math.max(0, Math.sin(t * 0.33 + u.ph)) * 0.9; h.rotation.z = Math.sin(t * 1.7 + u.ph) * 0.06; } } };
}
/** One large turtle at the edge of the surf, coming up and going down again, and small ones behind her in the season. */
function loggerhead(spot, material) {
  const k = new Kit(); turtle(k); const group = new THREE.Group(), body = new THREE.Group(); body.add(new THREE.Mesh(k.geometry(), material)); const flip = [1, -1].map((e) => { const f = new Kit(); paddle(f, e); const m = new THREE.Mesh(f.geometry(), material); m.position.set(e * 0.85, 0.2, 0.75); body.add(m); return m; }); body.scale.setScalar(1.8); group.add(body); group.position.set(spot.x, 0, spot.z);
  return { object: group, lead: body, perform: 0, slots: [{ holder: body, own: [...body.children], size: 3.4, clip: ['swim', 'idle'] }], update(dt, t) { this.perform = Math.max(0, this.perform - dt); const a = t * 0.07, x = Math.cos(a) * 8, z = Math.sin(a) * 5, d = this.perform ? 0 : Math.max(0, Math.sin(t * 0.21) - 0.6) * 5; body.position.set(x, waveHeight(spot.x + x, spot.z + z, t) * 0.85 + 0.12 - d, z); body.rotation.set(d * 0.2, -a, Math.sin(t * 0.8) * 0.05); flip.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.5) * 0.45 * (i ? -1 : 1); }); } };
}
/** One dark seal that looks at you with its whole face, thinks, and goes under. */
function monkseal(spot, material) {
  const k = new Kit(); monkhead(k);
  const group = new THREE.Group(), m = new THREE.Group(); m.add(new THREE.Mesh(k.geometry(), material)); m.scale.setScalar(1.7); group.add(m); const c = new Kit(); for (let i = 0; i < 7; i++) c.rock(-9 + i * 3, -0.3, -7 + Math.abs(i - 3) * 1.4, 2 + (i % 3) * 0.7, '#b8b0a0', i, 1.1, 2); c.rock(0, 0.4, -5.2, 1.9, '#1b1614', 9, 1, 1); const cave = new THREE.Mesh(c.geometry(), material); group.add(cave); group.position.set(spot.x, 0, spot.z); group.rotation.y = facing(spot);
  return { object: group, lead: m, perform: 0, slots: [{ holder: m, own: [m.children[0]], size: 3, clip: ['idle', 'swim'] }], update(dt, t) { this.perform = Math.max(0, this.perform - dt); const u = Math.sin(t * 0.25), d = this.perform ? 0 : Math.max(0, u - 0.35) * 4, x = Math.sin(t * 0.09) * 5; m.position.set(x, waveHeight(spot.x + x, spot.z, t) * 0.7 - 0.1 - d, 2 + Math.cos(t * 0.11) * 2); m.rotation.y = Math.sin(t * 0.4) * 0.5; } };
}
/** A turning tower of storks over the narrow water, wings held flat, never one beat. */
function storkroad(spot, material) {
  const k = new Kit(), group = new THREE.Group(), r = rng(1822), list = []; FLYING.stork(k); for (const e of [-1, 1]) wing(k, e, 0.62, 2.3, { back: '#f6f2e8', belly: '#f0ece2', tip: '#26221f', edge: '#26221f', fingers: 5 });
  const g = k.geometry(); group.position.set(spot.x, 0, spot.z); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(g, material); m.scale.setScalar(1.1); m.userData = { h: r(), a: r() * 6.28, q: 5 + r() * 9, s: 0.28 + r() * 0.1 }; group.add(m); list.push(m); }
  return { object: group, birds: true, lead: list[0], perform: 0, slots: list.slice(0, 6).map((m) => ({ holder: m, own: [], size: 3, clip: ['fly', 'glide'] })), update(dt, t) { this.perform = Math.max(0, this.perform - dt); for (const m of list) { const u = m.userData, h = (u.h + t * 0.006) % 1, a = u.a + t * u.s, out = h > 0.86 ? (h - 0.86) * 260 : 0; m.position.set(Math.cos(a) * u.q * (1 + h * 0.5) * (out ? 0.6 : 1) + out, 9 + Math.min(h, 0.86) * 48 - out * 0.35, Math.sin(a) * u.q * (1 + h * 0.5) * (out ? 0.6 : 1)); m.rotation.set(0, out ? Math.PI / 2 : -a, out ? 0 : 0.28); } } };
}
/** A long pale thing in the mouth of a spring, four small legs, three red feathers behind each ear, going from side to side without hurry. */
function olm(spot, material) {
  const P = '#f6dcd2', group = new THREE.Group(), g = new THREE.Group(), cave = new Kit(), n = 9; for (let i = 0; i < 7; i++) cave.rock(-7.5 + i * 2.5, -0.2, -5 + Math.abs(i - 3) * 0.9, 1.9 + (i % 3) * 0.6, i % 2 ? '#a9a598' : '#8f8b7f', i, 1.2, 2); cave.rock(0, 0.1, -3.8, 2, '#141a1c', 9, 0.8, 1); for (let i = 0; i < 7; i++) cave.rock(-4 + i * 1.3, -0.5, 1.8 + (i % 3) * 0.5, 0.5, '#7f8a78', i + 20, 0.6, 0);
  const seg = Array.from({ length: n }, (_, i) => { const k = new Kit(), q = i < 2 ? 0.34 : 0.33 - Math.max(0, i - 4) * 0.045; ball(k, 0, 0, 0, q * 0.92, q * 0.86, 0.42, P, 9, 6); if (!i) { hull(k, [[0.92, -0.05, 0.16, 0.04, 0.05], [0.8, -0.04, 0.22, 0.09, 0.08], [0.45, -0.02, 0.25, 0.17, 0.14], [0.1, 0, 0.28, 0.24, 0.2]], P, { rings: 6, seg: 9 }); for (const e of [-1, 1]) for (let j = 0; j < 3; j++) { limb(k, [[e * 0.22, 0.08, -0.06 - j * 0.12, 0.05], [e * 0.44, 0.26 - j * 0.05, -0.2 - j * 0.14, 0.045], [e * 0.66, 0.36 - j * 0.09, -0.36 - j * 0.17, 0.012]], '#e0503f', { seg: 5, rings: 4 }); for (let q = 0; q < 3; q++) limb(k, [[e * (0.36 + q * 0.1), 0.2 + q * 0.04 - j * 0.05, -0.16 - q * 0.05 - j * 0.14, 0.02], [e * (0.42 + q * 0.1), 0.38 + q * 0.03 - j * 0.05, -0.24 - q * 0.06 - j * 0.14, 0.006]], '#f07a62', { seg: 4, rings: 2 }); } } if (i === 1 || i === 5) for (const e of [-1, 1]) limb(k, [[e * 0.2, -0.12, 0, 0.08], [e * 0.5, -0.2, 0.06, 0.055], [e * 0.6, -0.36, 0.16, 0.05], [e * 0.64, -0.38, 0.32, 0.015]], P, { seg: 6, rings: 6 }); if (i > 5) k.box(0, 0.1, -0.1, 0.05, 0.34, 0.5, '#f0c8bc'); const m = new THREE.Mesh(k.geometry(), material); g.add(m); return m; });
  g.scale.setScalar(1.5); group.add(new THREE.Mesh(cave.geometry(), material), g); group.position.set(spot.x, 0, spot.z); group.rotation.y = facing(spot);
  return { object: group, lead: g, perform: 0, slots: [{ holder: g, own: [...g.children], size: 3, clip: ['swim', 'idle'] }], update(dt, t) { this.perform = Math.max(0, this.perform - dt); const u = Math.sin(t * 0.1) * 2.4, w = this.perform ? 3 : 1.2; g.position.set(u, 0.42 + Math.sin(t * 0.7) * 0.05, 1); g.rotation.y = Math.cos(t * 0.1) * 0.9; seg.forEach((m, i) => { m.position.set(Math.sin(t * w - i * 0.75) * 0.05 * (i + 1), 0, 1.2 - i * 0.46); m.rotation.y = Math.cos(t * w - i * 0.75) * 0.24; }); } };
}
export const WILD = { flamingo, loggerhead, monkseal, storkroad, olm };
export const WILD_WATER = { flamingo: 9, loggerhead: 14, monkseal: 12, storkroad: 30, olm: 9 };

export const RELICS = { shore: RELIC_SHORE, build: RELIC };
/** How a find shows itself from afar: see ../sea.js. */
export const CUE = { foamrock: 'splash', chainrocks: 'birds', burntisles: 'birds', scylla: 'splash', drownedvilla: 'glint' };
/** A dome of rings on a drum, in the local frame of the kit. */
export const cupola = (k, x, y, z, r, c, wall, n = 14) => { k.cyl(x, y - r * 0.3, z, r * 1.04, r * 1.02, r * 0.34, wall, n); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI / 2, b = (i + 1) / 5 * Math.PI / 2; k.cyl(x, y + Math.sin(a) * r * 0.86, z, Math.cos(a) * r, Math.max(0.02, Math.cos(b) * r), (Math.sin(b) - Math.sin(a)) * r * 0.86, c, n, false); } k.cyl(x, y + r * 0.84, z, r * 0.05, 0.02, r * 0.5, '#d8b25a', 5); };
const turret = (k, x, z, h, s = 1) => { k.cyl(x, -3, z, 0.95 * s, 0.75 * s, h * 0.72 + 3, '#ded8c8', 8); k.cyl(x, h * 0.72, z, 1.25 * s, 1.25 * s, 0.7 * s, '#cfc8b4', 8); k.cyl(x, h * 0.75, z, 0.62 * s, 0.58 * s, h * 0.13, '#ded8c8', 8); k.cyl(x, h * 0.88, z, 0.85 * s, 0, h * 0.2, '#66727a', 8, false); };
/** A great mosque: a dome on a square house, half domes before and behind, small ones at the corners. */
export const mosque = (k, r, wall, lead, towers) => { k.box(0, -3, 0, r * 2.5, r * 1.15 + 3, r * 2.5, wall); for (const e of [-1, 1]) { cupola(k, 0, r * 1.15, e * r * 0.95, r * 0.72, lead, wall); for (const f of [-1, 1]) cupola(k, e * r * 0.98, r * 1.15, f * r * 0.98, r * 0.3, lead, wall, 8); k.box(e * r * 1.3, -3, 0, r * 0.3, r * 1.2 + 3, r * 0.5, wall); } k.box(0, r * 1.1, 0, r * 1.7, r * 0.5, r * 1.7, wall); cupola(k, 0, r * 1.75, 0, r, lead, wall, 18); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) k.window(-r + i * r * 0.4, r * 0.35, e * r * 1.26, r * 0.12, r * 0.3, e < 0 ? Math.PI : 0); for (const [x, z] of towers) turret(k, x * r, z * r, r * 3.4, r / 7); };
const PALE = ['#fbf6ea', '#f3ead6', '#f7f0de', '#e9dfc6'], TERRA = ['#b5673f', '#a85c3a', '#bf7448'], BEIGE = ['#e6d5ae', '#d9c496', '#efe2c4'];
export const TOWNS = {
  venice: townView({ seed: 1587, shoreRange: [150, 225], houses: 130, reach: 72, walls: ['#c9836a', '#d8b48a', '#b8604a', '#e2cda8', '#c79a76'], roofs: TERRA, shape: 'side', size: [2.9, 4, 5.2], churches: [[-44, 26, '#b56a52', TERRA[1], true, 0.8], [46, 22, '#c08066', TERRA[0], true, 0.75]], stone: '#d9d2c0', cranes: [], boats: [[-34, 5], [-24, 6, 1, 0], [-12, 5, 0.9, 0], [10, 6, 0.9, 0], [22, 5, 1.6], [32, 7, 1, 0], [44, 5, 1.5]],
    extras(k, { at, take, ground, sea }) { // the Doge's Palace, the domes of Saint Mark, the bell tower, and two pillars on the quay
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); };
      for (const [i,u] of [-32,-22,-12].entries()) {
        set(u,5.2,5);
        frontage(k,i,.73,i===1?10:7.3,7.3,q => hut(q,0,0,0,7,7,7,'#dda578',TERRA[0]));
      }
      set(9, 8, 8); k.box(0, -3, 0, 13, 5.4, 8, '#e6dcca'); for (let i = 0; i < 9; i++) k.box(-5.6 + i * 1.4, 0, 4.05, 0.8, 1.7, 0.1, '#4a4038'); k.box(0, 2.4, 0, 13.3, 4.4, 8.3, '#e3bfa6'); for (let i = 0; i < 6; i++) k.box(-5 + i * 2, 3.4, 4.2, 0.9, 2, 0.1, '#54443a'); k.battlement(0, 6.8, 0, 13.3, 8.3, '#f1e9da', 9);
      set(8, 24, 8); k.box(0, -3, 0, 11, 7.5, 9, '#d8cbb0'); for (const [x, z, r] of [[0, 0, 2.5], [-3.6, 0, 1.8], [3.6, 0, 1.8], [0, 3.2, 1.9], [0, -3.2, 1.8]]) cupola(k, x, 5.4, z, r, '#8c979c', '#d8cbb0', 12);
      set(-5, 19, 4); k.box(0, -3, 0, 3.4, 20, 3.4, '#b5604a', 0.97); k.box(0, 17, 0, 3.7, 3, 3.7, '#efe7d6'); for (const e of [-0.8, 0.8]) k.box(e, 17.5, 1.86, 0.8, 1.9, 0.05, '#4a4038'); k.box(0, 20, 0, 3, 1.8, 3, '#b5604a'); k.spire(0, 21.8, 0, 2.2, 5.6, '#6fa39a'); k.rock(0, 27.6, 0, 0.35, '#e0b860', 3, 1, 0);
      for (const u of [-5.5, -0.5]) { const p = at(u, 2); k.at(p.x, 1.4, p.z, sea(p.x, p.z)); k.cyl(0, -1, 0, 0.4, 0.34, 6.4, '#b8aca0', 10); k.box(0, 5.4, 0, 1.1, 0.5, 1.1, '#d8cbb0'); k.rock(0, 6.3, 0, 0.5, '#5d8069', 4, 0.9, 1); take(p.x, p.z, 1.5); } } }),
  constantinople: townView({ seed: 1453, houses: 150, reach: 80, high: 24, walls: ['#a8644a', '#c9a27a', '#8a5a3c', '#d8c4a0', '#b87a58'], roofs: TERRA, shape: 'side', size: [2.8, 4, 4.4], stone: '#9a917e', cranes: [], boats: [[-40, 6], [-30, 5, 1, 0], [-16, 6, 1.6], [-4, 5, 0.9, 0], [14, 5, 1, 0], [28, 6, 1.6], [42, 5]],
    extras(k, { at, take, ground, sea, free }) { // the sea wall, Hagia Sophia, the mosque of Suleiman, the trees of the palace
      for (let u = -70; u <= 70; u += 4) { const p = at(u, 3); if (!p.ok) continue; k.at(p.x, ground(p.x, p.z), p.z, sea(p.x, p.z)); k.box(0, -3, 0, 4.3, 5.6, 1.1, '#a89c84'); k.battlement(0, 2.6, 0, 4.3, 1.1, '#a89c84', 3); if (u % 20 === 10) { k.box(0, -3, 0.3, 2.8, 8, 2.8, '#9c9078'); k.battlement(0, 5, 0.3, 2.8, 2.8, '#9c9078', 3); } }
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); };
      set(6, 26, 15); mosque(k, 7, '#cf9a80', '#8a959a', [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]); set(-38, 34, 15); mosque(k, 6.4, '#d8d0bc', '#7f8a90', [[-1.6, 1.5], [1.6, 1.5], [-1.6, 3], [1.6, 3]]); set(-62, 26, 8); mosque(k, 3.4, '#d8d0bc', '#7f8a90', [[1.6, 1.4]]);
      for (let i = 0; i < 26; i++) { const p = at(36 + (i % 7) * 5, 12 + ((i / 7) | 0) * 7 + (i % 3)); if (p.ok && free(p.x, p.z, 1.6)) { k.at(p.x, ground(p.x, p.z), p.z, i); k.cyl(0, -1, 0, 0.9, 0.1, 6 + (i % 4), '#3f5a3c', 6, false); take(p.x, p.z, 1.6); } } set(50, 22, 6); k.box(0, -3, 0, 9, 7, 5, '#ddd4be'); cupola(k, -2.4, 4.9, 0, 1.7, '#7f8a90', '#ddd4be'); cupola(k, 2.4, 4.9, 0, 1.7, '#7f8a90', '#ddd4be'); k.box(4.6, -3, -1, 2.4, 11, 2.4, '#ddd4be'); k.spire(4.6, 8, -1, 1.9, 4, '#7f8a90'); } }),
  alexandria: townView({ seed: 331, houses: 150, reach: 66, walls: BEIGE, roofs: BEIGE, shape: 'flat', size: [3.2, 4, 3.4], stone: '#b8a582', cranes: [-14], boats: [[-28, 5, 1.5], [-18, 6, 1, 0], [18, 5, 1], [27, 6, 1.6], [40, 5]],
    extras(k, { at, take, ground, sea, free }) { // the tall pillar on its hill, two mosques, palms, mounds of rubbish
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); return p; };
      set(24, 48, 9); k.rock(0, -2, 0, 9, '#c4ab7c', 5, 0.45, 2, '#cdb88c'); k.box(0, 1, 0, 3, 2.6, 3, '#b8a582'); k.cyl(0, 3.6, 0, 1.15, 0.98, 14, '#b9735c', 14); k.cyl(0, 17.6, 0, 1, 1.7, 1.6, '#c9b088', 10); set(-14, 26, 9); mosque(k, 3.6, '#d9c8a0', '#cbb48a', [[1.6, 1.5]]); set(44, 24, 7); mosque(k, 2.6, '#d9c8a0', '#cbb48a', [[-1.7, 1.5]]);
      for (let i = 0; i < 24; i++) { const p = at(-60 + ((i * 37) % 120), 9 + (i * 13) % 34); if (!p.ok || !free(p.x, p.z, 1.5)) continue; take(p.x, p.z, 1.5); k.at(p.x, ground(p.x, p.z), p.z, i); k.cyl(0, -1, 0, 0.24, 0.17, 6.4, '#8a6f4c', 6); for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, c = Math.cos(a), s = Math.sin(a); k.quad([0, 5.4, 0], [c * 1.3 - s * 0.3, 6, s * 1.3 + c * 0.3], [c * 2.6, 4.7, s * 2.6], [c * 1.3 + s * 0.3, 6, s * 1.3 - c * 0.3], j % 2 ? '#5f7a3c' : '#6f8a48'); } } } }),
  algiers: townView({ seed: 1516, houses: 170, reach: 58, deep: 80, high: 40, walls: PALE, roofs: PALE, shape: 'flat', size: [2.7, 3.2, 3.2], stone: '#a89c84', cranes: [], boats: [[-30, 5, 1.6], [-20, 6, 1, 0], [18, 5, 1.6], [28, 6, 1.6], [38, 5, 1, 0]],
    extras(k, { at, take, ground, sea, H }) { // the mole with its tower, the wall, the fort on top of the hill
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); return p; };
      const a = at(-12, 0), b = { x: a.x + (H.x - a.x) * 0.55 - 6, z: a.z + (H.z - a.z) * 0.55 }; for (let i = 0; i < 9; i++) { k.at(a.x + (b.x - a.x) * i / 8, 0, a.z + (b.z - a.z) * i / 8, 0); k.box(0, -4, 0, 4.4, 5.6, 4.4, '#a89c84'); } k.at(b.x, 1.5, b.z, 0); k.cyl(0, -4, 0, 4.6, 4.3, 7, '#cfc4a8', 12); k.battlement(0, 3, 0, 7, 7, '#cfc4a8', 4); k.cyl(0, 3, 0, 1.6, 1.3, 8, '#e4dcc8', 8); k.cyl(0, 11, 0, 1.7, 1.7, 0.5, '#cfc4a8', 8); cupola(k, 0, 12.2, 0, 1.1, '#e4dcc8', '#e4dcc8', 8);
      set(4, 15, 8); mosque(k, 3.2, '#f0eadb', '#f0eadb', []); k.box(6, -3, 0, 2.2, 15, 2.2, '#efe8d8'); k.box(6, 12, 0, 1.2, 2.2, 1.2, '#efe8d8'); set(0, 74, 9); k.box(0, -4, 0, 12, 8, 8, '#cdbf9e', 0.97); k.battlement(0, 4, 0, 12, 8, '#cdbf9e', 6); k.box(3.4, 4, 0, 3, 4, 3, '#d8ccb0'); } }),
  livorno: townView({ seed: 1577, houses: 78, reach: 42, deep: 46, high: 8, walls: ['#ecc489', '#e0a679', '#f0dcb4', '#d98f6a', '#e9cf9f'], roofs: TERRA, shape: 'side', size: [3, 4.4, 4.4], churches: [[4, 24, '#e6d3b0', TERRA[0], true, 0.8]], stone: '#c98f6c', cranes: [14, -24], boats: [[-34, 5, 1.6], [-14, 6, 1, 0], [8, 6, 1.6], [20, 5, 1, 0], [32, 6, 1.5]],
    extras(k, { at, take, ground, sea, H }) { // the brick fortress with its round tower, a white lighthouse in the water, and scaffolding everywhere
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); return p; }, BR = '#b8694a';
      set(-24, 6, 10); k.box(0, -4, 0, 17, 9, 11, BR, 0.9); k.box(0, 5, 0, 15.6, 0.5, 10.2, '#e2cda8'); k.battlement(0, 5.4, 0, 15, 9.6, BR, 6); k.cyl(3, 4, -1, 3, 2.8, 10, '#c98f6c', 14); k.cyl(3, 14, -1, 3.4, 3.4, 0.8, '#e2cda8', 14); k.battlement(3, 14.8, -1, 4.8, 4.8, '#c98f6c', 3); k.box(3, 15, -1, 0.12, 6, 0.12, WOOD); k.quad([3, 18.6, -1], [6.4, 18.4, -0.8], [6.4, 20.6, -0.8], [3, 20.8, -1], MARBLE); k.quad([6.4, 18.4, -0.8], [3, 18.6, -1], [3, 20.8, -1], [6.4, 20.6, -0.8], RED);
      const a = at(30, 0), x = a.x + (H.x - a.x) * 0.5, z = a.z + (H.z - a.z) * 0.5 - 4; k.at(x, 0, z, 0); k.rock(0, -0.6, 0, 4.4, '#a39c8c', 8, 0.4, 1); k.cyl(0, 0, 0, 2.1, 1.8, 9, '#f6f1e4', 14); k.cyl(0, 9, 0, 2.3, 2.3, 0.5, '#e2cda8', 14); k.cyl(0, 9.5, 0, 1.4, 1.2, 6, '#f6f1e4', 12); k.glow = 2; k.cyl(0, 15.5, 0, 0.8, 0.8, 1.3, '#f0b04a', 8); k.glow = 0; k.cyl(0, 16.8, 0, 1.2, 0.1, 1, TERRA[0], 10);
      for (const [u, v] of [[16, 12], [-6, 12], [26, 18]]) { set(u, v, 4); k.box(0, -2, 0, 6, 6, 5, '#e6d3b0'); for (let i = 0; i < 4; i++) { k.box(-3.4 + i * 2.27, -1, 3.2, 0.16, 9, 0.16, WOOD); } for (const y of [2.2, 4.8]) k.box(0, y, 3, 7.4, 0.18, 1.2, '#b98c5c'); }
    } }),
  ragusa: townView({ seed: 1358, houses: 120, reach: 46, deep: 44, high: 26, walls: ['#ece2c8', '#e2d5b8', '#f0e8d4', '#d9ccae'], roofs: ['#d07a45', '#c86f3e', '#dc8850'], shape: 'side', size: [2.9, 4, 4], churches: [[-8, 22, '#ece2c8', '#c86f3e', false, 0.9]], stone: '#d9cfb6', cranes: [], boats: [[-22, 5, 1], [-10, 6, 1.6], [4, 5, 1, 0], [18, 6, 1.6], [28, 5, 1, 0]],
    extras(k, { at, take, ground, sea }) { // one wall right round, the round tower at the highest corner, the fort by itself on its rock
      const S1 = '#e0d6bc', S2 = '#d3c8ab'; const post = (u, v, h, w = 4.3) => { const p = at(u, v); if (!p.ok) return; k.at(p.x, ground(p.x, p.z), p.z, sea(p.x, p.z)); k.box(0, -4, 0, w, h + 4, 1.8, S1); k.battlement(0, h, 0, w, 1.8, S1, 3); }; for (let u = -44; u <= 44; u += 4) post(u, 3, 5.4 + Math.max(0, -u) * 0.05); for (let u = -44; u <= 44; u += 5) post(u, 42, 7, 5.4); for (const e of [-46, 46]) for (let v = 5; v < 42; v += 3.6) { const p = at(e, v); if (p.ok) { k.at(p.x, ground(p.x, p.z), p.z, sea(p.x, p.z)); k.box(0, -4, 0, 2, 10, 4.2, S1); } }
      const set = (u, v, q) => { const p = at(u, v), y = ground(p.x, p.z); take(p.x, p.z, q); k.at(p.x, y, p.z, sea(p.x, p.z)); }; const tw = (u, v, q, h) => { set(u, v, q + 1); k.cyl(0, -4, 0, q * 1.06, q, h + 4, S2, 16); k.cyl(0, h, 0, q * 1.14, q * 1.14, 0.7, S1, 16); k.battlement(0, h + 0.7, 0, q * 1.6, q * 1.6, S1, 4); }; tw(-44, 42, 4.6, 14); tw(44, 3, 4, 11); tw(-45, 3, 3.6, 9); tw(44, 42, 3.4, 9);
      set(6, 18, 6); k.box(0, -3, 0, 7, 10, 10, '#f0e8d4'); k.roof(0, 7, 0, 7, 2, 10, '#c86f3e', '#f0e8d4', 0.2); cupola(k, 0, 9.4, -2, 2.6, '#b9c0bd', '#f0e8d4'); set(16, 14, 3); k.box(0, -3, 0, 2.4, 15, 2.4, '#ece2c8'); cupola(k, 0, 12.6, 0, 1.2, '#7f8a86', '#ece2c8', 8);
      set(-62, 5, 9); k.rock(0, -2, 0, 8, '#a9a294', 9, 0.9, 1); k.box(0, 4, -1, 11, 9, 6, S2, 0.95); k.battlement(0, 13, -1, 11, 6, S2, 6); k.box(3, 13, -1, 0.12, 6, 0.12, WOOD); k.quad([3, 16.4, -1], [6.6, 16.2, -0.8], [6.6, 18.6, -0.8], [3, 18.8, -1], '#f7f3e6'); k.quad([6.6, 16.2, -0.8], [3, 16.4, -1], [3, 18.8, -1], [6.6, 18.6, -0.8], '#f7f3e6');
    } }),
};

