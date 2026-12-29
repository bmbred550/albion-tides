/**
 * Kits: houses, sights, street furniture and surfaces made in Blender (tools/blender/town_kits.py), once for every town that wants them.
 * A town names its kits in its plan (`pack`). What each holds is listed in tools/blender/record.mjs.
 *
 * The file is gzip. Inside: "TOWN", the length of the header (uint32), the header (JSON), then plain arrays, each starting at a multiple of 4 bytes.
 * Header: { name: { ...what the maker noted (w, d, top, smokes), parts: [{ mat, n corners, f faces, wide, p, m, u, c, i }] } }; p to i say where each array starts:
 *   p positions int16 x n, y x n, z x n (400 to a metre) · m normals int8 (127) · u places on the texture int16 (512 to one repeat) · c colours uint8 (root of the linear colour / 1.6) · i corners of the faces, uint16 or, if wide, uint32
 */
import * as THREE from 'three';
import { Batch } from '../gfx/batch.js';
import { weatherTint } from './building-layers.js';

const SURFACES = ['plaster', 'timber', 'brick', 'stone', 'roof', 'cobble', 'planks', 'thatch', 'lead'], BOLD = ['brick', 'stone', 'roof'], PLAIN = ['dirt', 'grass', 'win', 'win-glow', 'leaf'];

/** Reads one file: { name: model }. */
export function readPack(buffer) {
  const v = new DataView(buffer), size = v.getUint32(4, true); if (v.getUint32(0, true) !== 0x4e574f54) throw new Error('not a town pack');
  const base = 8 + size, head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, size)));
  for (const o of Object.values(head)) for (const q of o.parts) {
    const n = q.n; q.P = new Int16Array(buffer, base + q.p, n * 3); q.N = new Int8Array(buffer, base + q.m, n * 3); q.U = new Int16Array(buffer, base + q.u, n * 2); q.C = new Uint8Array(buffer, base + q.c, n * 3); q.I = new (q.wide ? Uint32Array : Uint16Array)(buffer, base + q.i, q.f * 3);
  }
  return head;
}

/** Models of one or more kits, ready to be written into a Batch. */
export function openPack(...heads) {
  const head = Object.assign({}, ...heads), LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2 * 1.6);
  return {
    names: Object.keys(head), has: (name) => name in head, of: (name) => head[name],
    /** Writes a model into a Batch, in the batch's present frame. tint: colour per material, to multiply with. mirror: left and right changed over. */
    put(b, name, { tint = {}, mirror = false, sx = 1, sy = 1, sz = 1 } = {}) {
      const e = b.m.elements, X = (mirror ? -sx : sx) / 400, Y = sy / 400, Z = sz / 400, mx = mirror ? -1 : 1;
      for (const q of head[name].parts) {
        const { n, P, N, U, C, I } = q, t = tint[q.mat] || [1, 1, 1], o = b.buf(q.mat), from = o.count;
        for (let k = 0; k < n; k++) {
          const x = P[k] * X, y = P[n + k] * Y, z = P[2 * n + k] * Z, u = N[k] * mx, v = N[n + k], w = N[2 * n + k];
          o.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
          const a = e[0] * u + e[4] * v + e[8] * w, c = e[1] * u + e[5] * v + e[9] * w, d = e[2] * u + e[6] * v + e[10] * w, l = 1 / (Math.hypot(a, c, d) || 1); o.n.push(a * l, c * l, d * l);
          const j = o.p.length - 3, wear = b.buildingWear ? weatherTint(b.buildingWear, q.mat, o.p[j], o.p[j + 1], o.p[j + 2], c * l) : 1;
          o.c.push(LIN[C[k]] * t[0] * wear, LIN[C[n + k]] * t[1] * wear, LIN[C[2 * n + k]] * t[2] * wear); o.u.push(U[k] / 512, U[n + k] / 512);
        }
        for (let k = 0; k < I.length; k += 3) o.i.push(from + I[k], from + I[k + (mirror ? 2 : 1)], from + I[k + (mirror ? 1 : 2)]);
        o.count += n; b.tris += q.f;
      }
    },
  };
}

/** Fetches the kits that a town asks for, and the surfaces they share. Null when anything is missing or the browser is too old: then the town is built by code. */
export async function loadPack(ctx, kits, high) {
  const slots = kits.map((k) => `kit-${k}${high ? '' : '-light'}`); if (slots.some((k) => !ctx.art?.has(k)) || typeof DecompressionStream === 'undefined') return null;
  try {
    const loader = new THREE.TextureLoader(), tex = {}, paint = async (key, file, colour) => { const t = await loader.loadAsync(`./art/kit/surfaces/${file}`); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = high ? 8 : 4; tex[key] = t; };
    const models = slots.map((k) => fetch(ctx.art.url(k)).then((r) => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(readPack));
    const [heads] = await Promise.all([Promise.all(models), ...SURFACES.flatMap((k) => [paint(k, `${k}.webp`, true), ...(high || k === 'cobble' || BOLD.includes(k) ? [paint(`${k}-n`, `${k}-n.webp`, false)] : [])]), ...PLAIN.map((k) => paint(k, `${k}.webp`, true))]);
    tex.leaf.wrapS = tex.leaf.wrapT = THREE.ClampToEdgeWrapping; return Object.assign(openPack(...heads), { tex });
  } catch (e) { console.warn(`[art] could not load the kits ${kits}`, e); return null; }
}

/** Gives a town's materials their surfaces: colour, and relief from the slopes in <name>-n (on a phone only where it shows most). */
export function dressMaterials(M, tex, high) {
  const rough = (m, k, s = 1) => { m.map = tex[k]; if (!high && !BOLD.includes(k)) return; m.normalMap = tex[`${k}-n`]; m.normalScale.set(s, s); m.needsUpdate = true; };
  for (const k of SURFACES) rough(M[k], k, k === 'plaster' ? 0.55 : 1);
  M.lime.map = tex.plaster; M.dirt.map = tex.dirt;
  for (const k of ['winLit', 'winDark']) { M[k].map = tex.win; M[k].emissiveMap = tex['win-glow']; } M.winDark.emissive.set(0x140e0a); Object.assign(M.winLit.userData, { day: 0.1, night: 1.05 });
  M.hedge = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.grass, color: new THREE.Color(4, 3.2, 5) });
  M.leaf = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.leaf, alphaTest: 0.42, side: THREE.DoubleSide });
  // a card of leaves is lit as a part of its round crown, from both sides alike
  M.leaf.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
}

/** A Batch that draws nothing, and throws the dice as often as the real one, so that a town stays the same with and without its kits. The game's own code runs on it to place lamps, doors, smoke and walls to bump into, where a model takes over the looks. */
class Quiet extends Batch { quad() {} tri() {} box() {} beam() {} lathe() {} pole() {} rope() {} blob(m, x, y, z, rx, ry, rz, lo, hi, r, lump, seg = 8, rings = 5) { for (let i = (rings - 1) * seg; i > 0; i--) r(); } skin() {} buf() { return { p: [], n: [], c: [], u: [], i: [], count: 0 }; } }
export function quietly(W, fn) { const old = W.b, q = new Quiet(0); q.stack = [old.m.clone()]; q.flat = old.flat; W.b = q; try { return fn(); } finally { W.b = old; } }

/**
 * A piece of a town with a model in the kits: where W.pack has one, that is drawn, and fn only places lamps, smoke and walls to bump into.
 * name(...a) gives the name of the model ('' for none), place(...a) its x, z, y, turn (null: any) and size.
 */
export const modelled = (fn, name, place) => (W, ...a) => {
  const n = W.pack ? name(...a) : ''; if (!n || !W.pack.has(n)) return fn(W, ...a);
  const [x, z, y = 0, turn = 0, s = 1] = place(...a); W.b.at(x, y, z, turn === null ? (x * 12.99 + z * 78.23) % 6.28 : turn, () => W.pack.put(W.b, n), 0, 0, s); return quietly(W, () => fn(W, ...a));
};
