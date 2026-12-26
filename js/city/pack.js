/**
 * Houses, sights, street furniture and surfaces made in Blender (tools/blender/london.py), all in one file for a whole town.
 *
 * The file is gzip. Inside: "TOWN", the length of the header (uint32), the header (JSON), then plain arrays, each starting at a multiple of 4 bytes.
 * Header: { name: { ...what the maker noted (w, d, top, smokes), parts: [{ mat, n corners, f faces, wide, p, m, u, c, i }] } }; p to i say where each array starts:
 *   p positions int16 x n, y x n, z x n (400 to a metre) · m normals int8 (127) · u places on the texture int16 (512 to one repeat) · c colours uint8 (root of the linear colour / 1.6) · i corners of the faces, uint16 or, if wide, uint32
 */
import * as THREE from 'three';
import { Batch } from '../gfx/batch.js';

const SURFACES = ['plaster', 'timber', 'brick', 'stone', 'roof', 'cobble', 'planks', 'thatch', 'lead'], BOLD = ['brick', 'stone', 'roof'], PLAIN = ['dirt', 'grass', 'win', 'win-glow', 'leaf'];

export function openPack(buffer) {
  const v = new DataView(buffer), size = v.getUint32(4, true); if (v.getUint32(0, true) !== 0x4e574f54) throw new Error('not a town pack');
  const base = 8 + size, head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, size)));
  for (const o of Object.values(head)) for (const q of o.parts) {
    const n = q.n; q.P = new Int16Array(buffer, base + q.p, n * 3); q.N = new Int8Array(buffer, base + q.m, n * 3); q.U = new Int16Array(buffer, base + q.u, n * 2); q.C = new Uint8Array(buffer, base + q.c, n * 3); q.I = new (q.wide ? Uint32Array : Uint16Array)(buffer, base + q.i, q.f * 3);
  }
  const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2 * 1.6);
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
          o.c.push(LIN[C[k]] * t[0], LIN[C[n + k]] * t[1], LIN[C[2 * n + k]] * t[2]); o.u.push(U[k] / 512, U[n + k] / 512);
        }
        for (let k = 0; k < I.length; k += 3) o.i.push(from + I[k], from + I[k + (mirror ? 2 : 1)], from + I[k + (mirror ? 1 : 2)]);
        o.count += n; b.tris += q.f;
      }
    },
  };
}

/** Fetches the models and surfaces of a town. Null when anything is missing or the browser is too old: then the town is built by code, as every other one is. */
export async function loadPack(ctx, town, high) {
  const slot = `${town}-${high ? 'city' : 'city-light'}`; if (!ctx.art?.has(slot) || typeof DecompressionStream === 'undefined') return null;
  try {
    const dir = `./art/${town}/`, loader = new THREE.TextureLoader(), tex = {};
    const paint = async (key, file, colour) => { const t = await loader.loadAsync(dir + file); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = high ? 8 : 4; tex[key] = t; };
    const model = fetch(ctx.art.url(slot)).then((r) => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(openPack);
    const [pack] = await Promise.all([model, ...SURFACES.flatMap((k) => [paint(k, `${k}.webp`, true), ...(high || k === 'cobble' || BOLD.includes(k) ? [paint(`${k}-n`, `${k}-n.webp`, false)] : [])]), ...PLAIN.map((k) => paint(k, `${k}.webp`, true))]);
    tex.leaf.wrapS = tex.leaf.wrapT = THREE.ClampToEdgeWrapping; pack.tex = tex; return pack;
  } catch (e) { console.warn(`[art] could not load the models of ${town}`, e); return null; }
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

/** A Batch that draws nothing. The game's own code runs on it to place lamps, doors, smoke and walls to bump into, where a model takes over the looks. */
class Quiet extends Batch { quad() {} tri() {} box() {} beam() {} lathe() {} pole() {} rope() {} blob() {} skin() {} buf() { return { p: [], n: [], c: [], u: [], i: [], count: 0 }; } }
export function quietly(W, fn) { const old = W.b, q = new Quiet(0); q.stack = [old.m.clone()]; q.flat = old.flat; W.b = q; try { return fn(); } finally { W.b = old; } }

/** The street furniture of props.js and kit.js, with a model wherever the pack has one. */
export function furnished(W, pack, K) {
  const put = (name, x, z, y, turn, s = 1) => W.b.at(x, y, z, turn, () => pack.put(W.b, name), 0, 0, s), r = W.r, out = { ...K };
  const swap = (fn, name, place) => { out[fn] = (w, ...a) => { const n = name(...a); if (!pack.has(n)) return K[fn](w, ...a); put(n, ...place(...a)); return quietly(W, () => K[fn](w, ...a)); }; };
  swap('barrel', () => 'barrel', (x, z, y = 0) => [x, z, y, r() * 6.28]);
  swap('crate', () => 'crate', (x, z, s = 1, y = 0, turn = 0) => [x, z, y, turn, s]);
  swap('sack', () => 'sack', (x, z, y = 0) => [x, z, y, r() * 6.28]);
  swap('bench', (x, z, table) => (table ? '' : 'bench'), (x, z) => [x, z, 0, 0]);
  swap('stall', (x, z, turn, i) => `stall-${i % 6}`, (x, z, turn) => [x, z, 0, turn]);
  swap('conduit', () => 'conduit', (x, z) => [x, z, 0, 0]);
  swap('crane', () => 'crane', (x, z, turn) => [x, z, 0, turn]);
  swap('bollard', () => 'bollard', (x, z) => [x, z, 0, r() * 6.28]);
  swap('cart', (x, z, turn, load = 'hay', horse) => (horse ? '' : `cart-${load}`), (x, z, turn) => [x, z, 0, turn]);
  swap('topiary', (x, z, s, tall) => (tall ? 'topiary-tall' : 'topiary'), (x, z, s = 1) => [x, z, 0, r() * 6.28, s]);
  swap('lampPost', (x, z, h = 3.1) => (h === 3.1 ? 'lamp' : ''), (x, z) => [x, z, 0, 0]);
  return out;
}
