/**
 * Where a ship can go: a grid over a whole world, made beforehand from the coast by tools/build-ways.mjs (data/ways-<world>.bin), because
 * a phone should not have to measure every shore of Europe. No three.js, imports in Node.
 *   await loadWays(null, 'europe')   fetches it once (pass the bytes to skip the fetch; the file is packed with gzip)       getWays(id)   { w, h, x0, z0, deep, link }
 *   deep[k]: 0 where she cannot go. Else 1 + room * 4 + corner: how much water there is, and which corner of the square has the most.
 *   link[k]: from which squares one can sail straight on: 1 east, 2 south, 4 south-east, 8 south-west.
 */
import { CHARTS, WORLDS, chartAt, shutAt, worldAt } from '../core/geo.js';
import { shoreDist } from './coast.js';

export const STEP = 24, NEED = 5;      // size of a square, and the least water for a ship, in world units
const BRIDGE = { x0: 890, x1: 1016, z: 1112, r: 45 };   // London Bridge: nothing with a mast goes above it
export const barred = (x, z) => x > BRIDGE.x0 && x < BRIDGE.x1 && Math.abs(z - BRIDGE.z) < BRIDGE.r;
/** Room is kept in 62 steps: exact near the shore, coarse out at sea. */
const pack = (d) => Math.min(62, d < 34 ? Math.round(d) : 34 + Math.round((Math.min(d, 314) - 34) / 10));
export const roomOf = (v) => { const q = (v - 1) >> 2; return q <= 34 ? q : 34 + (q - 34) * 10; };
export const cornerX = (v) => ((v - 1) & 1) * 12 - 6, cornerZ = (v) => (((v - 1) >> 1) & 1) * 12 - 6;
export const LINKS = [[1, 0], [0, 1], [1, 1], [-1, 1]];

const unpack = async (bytes) => { const b = new Uint8Array(bytes); return b[0] === 0x1f && b[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.buffer; };
const ways = {}, loading = {}, idOf = (id = 'europe') => (WORLDS[id] ? id : CHARTS[id].world.id);
export function readWays(buffer) {
  const b = buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength), v = new DataView(b.buffer, b.byteOffset), w = v.getUint32(0, true), h = v.getUint32(4, true);
  return { w, h, x0: v.getFloat32(8, true), z0: v.getFloat32(12, true), stamp: v.getUint32(16, true), deep: b.subarray(20, 20 + w * h), link: b.subarray(20 + w * h, 20 + 2 * w * h) };
}
export async function loadWays(bytes, name) {
  const id = idOf(name); if (ways[id]) return ways[id];
  loading[id] ||= (async () => { bytes ||= await (await fetch(new URL(`../../data/${WORLDS[id].ways}`, import.meta.url))).arrayBuffer(); return (ways[id] = readWays(await unpack(bytes))); })();
  return loading[id];
}
export const getWays = (id) => ways[idOf(id)] || null;

/** Works the grid out. The coast of that world must be loaded. port: { x, z }: water that cannot be reached from there is left out. */
export function makeWays(box, port, stamp = 0) {
  const w = Math.floor((box.x1 - box.x0) / STEP), h = Math.floor((box.z1 - box.z0) / STEP), x0 = box.x0 + STEP / 2, z0 = box.z0 + STEP / 2, W = worldAt(port.x), deep = new Uint8Array(w * h), link = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * STEP, z = z0 + j * STEP, mid = shoreDist(x, z), k = j * w + i; if (mid < -14 || barred(x, z) || shutAt(W, x, z)) continue;
    let best = 0, bd = -1e9; for (let c = 0; c < 4; c++) { const d = mid > 60 ? mid : shoreDist(x + (c & 1) * 12 - 6, z + (c >> 1) * 12 - 6); if (d > bd) { bd = d; best = c; } }
    if (bd >= NEED) deep[k] = 1 + pack(bd) * 4 + best;
  }
  const px = (k) => x0 + (k % w) * STEP + cornerX(deep[k]), pz = (k) => z0 + ((k / w) | 0) * STEP + cornerZ(deep[k]);
  const open = (a, b) => { if (roomOf(deep[a]) > 40 && roomOf(deep[b]) > 40) return true; const ax = px(a), az = pz(a), dx = px(b) - ax, dz = pz(b) - az, n = Math.ceil(Math.hypot(dx, dz) / 5); for (let s = 1; s < n; s++) if (shoreDist(ax + dx * s / n, az + dz * s / n) < 3.4) return false; return true; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (!deep[k]) continue; LINKS.forEach(([a, b], n) => { const u = i + a, v = j + b; if (u < 0 || u >= w || v >= h) return; const m = v * w + u; if (deep[m] && open(k, m)) link[k] |= 1 << n; }); }
  // what cannot be reached is no water for us
  const seen = new Uint8Array(w * h), i0 = Math.round((port.x - x0) / STEP), j0 = Math.round((port.z - z0) / STEP), list = []; for (let r = 0; r < 4 && !list.length; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const k = (j0 + b) * w + i0 + a; if (!list.length && deep[k]) { list.push(k); seen[k] = 1; } }
  while (list.length) { const k = list.pop(), i = k % w; LINKS.forEach(([a, b], n) => { const m = k + b * w + a, q = k - b * w - a; if (link[k] >> n & 1 && !seen[m]) { seen[m] = 1; list.push(m); } if (q >= 0 && i - a >= 0 && i - a < w && link[q] >> n & 1 && !seen[q]) { seen[q] = 1; list.push(q); } }); }
  let lost = 0; for (let k = 0; k < w * h; k++) if (deep[k] && !seen[k]) { deep[k] = link[k] = 0; lost++; }
  const out = new Uint8Array(20 + 2 * w * h), v = new DataView(out.buffer); v.setUint32(0, w, true); v.setUint32(4, h, true); v.setFloat32(8, x0, true); v.setFloat32(12, z0, true); v.setUint32(16, stamp, true); out.set(deep, 20); out.set(link, 20 + w * h);
  return { bytes: out, lost };
}
/** A number that changes when the coast does. */
export const stampOf = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };

/** How much faster she runs with `room` of open water round her, on waters with this `swift`. */
export const haste = (swift, room) => { const t = Math.max(0, Math.min(1, (room - 90) / 170)); return 1 + (swift - 1) * t * t * (3 - 2 * t); };
/** What a hull makes of the speed that wind and canvas would give her: beyond `hull` only a quarter still counts. */
export const hullSpeed = (drive, hull) => (drive > hull ? hull + (drive - hull) / 4 : drive);
export const swiftAt = (x, z) => haste(chartAt(x, z).swift || 1, shoreDist(x, z));
