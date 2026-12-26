/**
 * The great rivers that a ship can sail up from the sea. The water itself is cut into the coast (tools/build-coast.mjs) along the ways of ./river-ways.js; here stands what is
 * known about each: its name, how strongly it runs, when it is in flood, and what is said to whoever comes to the end of it. No DOM and no three.js.
 * To open another one: tools/build-rivers.mjs, a line in RIVERS, and docs/ADDING_CONTENT.md.
 */
import { WAYS } from './river-ways.js';
import { toWorld, worldAt } from './geo.js';

/**
 * id: { name, sign: [lon, lat] where the chart writes the name, flow: the current in world units a second, water: its colour, linear light; wild: forest stands on both banks, from this part of the way up (0 = from the mouth); flood: months of high water (0 = January), into: the river it joins, head: the end of the way }
 * Where a river is high in two seasons only the larger one is given.
 */
export const RIVERS = {
  amazon: { name: 'The Amazon', sign: [-57.4, -4.6], flow: 3.0, water: [0.155, 0.092, 0.034], wild: 0, flood: [3, 4, 5, 6], head: 'Here the river is as wide as at the mouth, and Peru is still a thousand miles off. You turn round. The river does not seem to mind either way.' },
  negro: { name: 'The Black River', sign: [-61.4, -1.9], flow: 1.4, water: [0.022, 0.012, 0.006], wild: 0, flood: [4, 5, 6], into: 'amazon' },
  orinoco: { name: 'The Orinoco', sign: [-64.0, 7.3], flow: 2.6, water: [0.14, 0.085, 0.034], wild: 0.35, flood: [6, 7, 8, 9], head: 'The pilot points ahead. "Manoa is up there, all of gold, on a lake." How far? "Always the same", he says.' },
  mississippi: { name: 'The Mississippi', sign: [-91.9, 34.6], flow: 3.0, water: [0.12, 0.08, 0.036], flood: [2, 3, 4, 5], head: 'A second river comes in from the west, brown as a cow, with whole trees in it. You have come to the middle of a continent, by ship, and there is nobody to tell.' },
  stlawrence: { name: 'The Saint Lawrence', sign: [-73.8, 47.1], flow: 2.2, water: [0.02, 0.1, 0.115], flood: [3, 4, 5], head: 'White water from bank to bank. Jacques Cartier stood here as well, and thought that China must be behind it.' },
  parana: { name: 'The Paraná', sign: [-61.6, -29.6], flow: 2.4, water: [0.165, 0.08, 0.032], wild: 0.5, flood: [0, 1, 2, 3], head: 'The river has gone narrow and quick, and there is thunder in the ground. No ship has come this far, and none will come any further.' },
  nile: { name: 'The Nile', sign: [31.6, 30.8], flow: 1.8, water: [0.05, 0.095, 0.05], flood: [7, 8, 9], head: 'Cairo lies on the bank, and goes on for longer than one can look. Behind it the river comes out of the desert, and nobody can tell you where it got the water.' },
  danube: { name: 'The Danube', sign: [25.6, 43.3], flow: 2.4, water: [0.055, 0.1, 0.068], flood: [3, 4, 5], head: 'The mountains close, and the river comes out between them like beer out of a barrel. On the other side lies Hungary, and there is no way through.' },
  rhine: { name: 'The Rhine', sign: [6.3, 51.35], flow: 2.6, water: [0.035, 0.105, 0.088], flood: [4, 5, 6], head: 'Vineyards on both sides, and a customs house at every bend. You have paid eleven times, and turn round before the twelfth.' },
  niger: { name: 'The Niger', sign: [7.4, 6.9], flow: 1.8, water: [0.105, 0.082, 0.034], wild: 0, flood: [8, 9, 10], head: 'The river divides here into two, and both of them are as large as the one. The scholars in London say that it runs the other way. You have a cork, and proof.' },
  zambezi: { name: 'The Zambezi', sign: [34.3, -17.6], flow: 2.6, water: [0.06, 0.1, 0.066], flood: [1, 2, 3], head: 'Rocks, and between the rocks the whole river, standing on its edge. The pilot takes off his hat to it, and puts the helm over.' },
  yellow: { name: 'The Yellow River', sign: [114.6, 35.9], flow: 3.2, water: [0.27, 0.145, 0.03], flood: [6, 7, 8, 9], head: 'Everything on board is yellow now: the sails, the soup, and the cat. In front of you the river comes down between two walls of clay, and brings the next country with it.' },
  yangtze: { name: 'The Long River', sign: [112.9, 31.4], flow: 3.0, water: [0.155, 0.1, 0.045], flood: [5, 6, 7, 8], head: 'A hundred men are pulling a junk up through the gap on a rope, and singing, for otherwise they would hear the water. You have no hundred men.' },
  mekong: { name: 'The Mekong', sign: [106.9, 12.4], flow: 2.6, water: [0.16, 0.088, 0.036], wild: 0, flood: [6, 7, 8, 9], head: 'Four thousand islands, and between them the river falls down the stairs. The fishermen have been standing there for a good while, and have been waiting to see what you would do.' },
  irrawaddy: { name: 'The Irrawaddy', sign: [94.3, 19.6], flow: 2.4, water: [0.135, 0.092, 0.042], wild: 0, flood: [6, 7, 8], head: 'The old capital of Ava, with its walls and its monks. A raft of teak comes down past you, with a house on it, and washing, and a hen. They have the right idea.' },
  ganges: { name: 'The Ganges', sign: [84.8, 26.3], flow: 2.2, water: [0.11, 0.095, 0.052], flood: [6, 7, 8], head: 'Two rivers meet here, one grey and one green, and a third comes in from below, says the priest, only one cannot see it. Everybody is bathing. You put one foot in.' },
  indus: { name: 'The Indus', sign: [69.4, 25.9], flow: 2.2, water: [0.125, 0.102, 0.058], flood: [6, 7, 8], head: 'Sandbanks, and on every one of them a heron that knows better. Alexander came down this river with two thousand boats. Up it he did not go.' },
};
export const RIVER_IDS = Object.keys(RIVERS);
/** The rivers that have an end worth reaching. */
export const HEADS = RIVER_IDS.filter((id) => RIVERS[id].head);

const CELL = 80, LINES = {}, NET = new Map();
for (const id of RIVER_IDS) {
  const P = WAYS[id].way.map((q) => toWorld(...q)), at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  LINES[id] = { P, at, length: at.at(-1), w: WAYS[id].w };
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], m = WAYS[id].w + 8; for (let u = Math.floor((Math.min(a.x, b.x) - m) / CELL); u <= Math.floor((Math.max(a.x, b.x) + m) / CELL); u++) for (let v = Math.floor((Math.min(a.z, b.z) - m) / CELL); v <= Math.floor((Math.max(a.z, b.z) + m) / CELL); v++) { const k = `${u},${v}`; if (!NET.has(k)) NET.set(k, []); NET.get(k).push([id, i]); } }
}
/** How long the way up a river is, in world units. */
export const lengthOf = (id) => LINES[id].length;
/** A point of the way: s units up from the mouth. */
export function pointOn(id, s) { const { P, at, length } = LINES[id]; s = Math.max(0, Math.min(length, s)); let i = at.findIndex((v) => v >= s); if (i < 1) i = 1; const t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1); return { x: P[i - 1].x + (P[i].x - P[i - 1].x) * t, z: P[i - 1].z + (P[i].z - P[i - 1].z) * t }; }
/**
 * The river that a place lies on, or null: { id, s: units up from the mouth, left: units to the head, off: distance from the middle, down: { x, z } the way the water runs }.
 * reach: how far from the middle still counts, half the width of the river and a little more unless something else is said (at most eight units more).
 */
export function riverAt(x, z, reach = 5) {
  let best = null; for (const [id, i] of NET.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) || []) {
    const { P, at, length, w } = LINES[id], a = P[i - 1], b = P[i], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (L * L))), off = Math.hypot(a.x + dx * t - x, a.z + dz * t - z);
    if (off <= w + reach && (!best || off < best.off)) { const s = at[i - 1] + t * L; best = { id, s, left: length - s, off, down: { x: -dx / L, z: -dz / L } }; }
  }
  return best;
}
/** The current at a place, in world units a second: nothing at sea, most in the middle of the river, and half as much again in flood. month: 0 to 11. */
export function currentAt(x, z, month) {
  const r = riverAt(x, z, 0); if (!r) return null; const R = RIVERS[r.id], wide = LINES[r.id].w, k = R.flow * (R.flood.includes(month) ? 1.5 : 1) * (1 - 0.6 * (r.off / wide) ** 2) * Math.min(1, r.s / 160);
  return { x: r.down.x * k, z: r.down.z * k };
}
/** The rivers of one world, for the chart. */
export const riversOf = (world) => RIVER_IDS.filter((id) => worldAt(LINES[id].P[0].x).id === world);

const WOODS = 90; let woods = null;
/** How much of a great forest stands at a place, 0 to 1. It is thick along the banks of the wild rivers and thins out inland. */
export function forestAt(x, z) {
  if (!woods) { woods = new Map(); for (const id of RIVER_IDS) { const from = RIVERS[id].wild; if (from == null) continue; for (let s = from * lengthOf(id); s < lengthOf(id); s += 45) { const p = pointOn(id, s), i = Math.round(p.x / WOODS), j = Math.round(p.z / WOODS); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const v = Math.min(1, 1.9 - Math.hypot(a, b) * 0.38), k = `${i + a},${j + b}`; if (v > 0 && v > (woods.get(k) || 0)) woods.set(k, v); } } } }
  const u = x / WOODS, v = z / WOODS, i = Math.floor(u), j = Math.floor(v), at = (a, b) => woods.get(`${i + a},${j + b}`) || 0, p = u - i, q = v - j;
  return (at(0, 0) * (1 - p) + at(1, 0) * p) * (1 - q) + (at(0, 1) * (1 - p) + at(1, 1) * p) * q;
}
