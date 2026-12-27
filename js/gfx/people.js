/**
 * People put together from pieces made in Blender (tools/blender/people.py): heads, hands, hair, clothes, hats, things to carry.
 *
 * The file is gzip. Inside: "FOLK", the length of the header (uint32), the header (JSON), then plain arrays, each starting at a multiple of 4 bytes.
 * Header: { piece: { n corners, f faces, p, m, u, b, w, i } }; p to i say where each array starts:
 *   p positions int16 x 3 (8000 to a metre) · m normals int8 x 3 · u places on the texture uint16 x 2 · b three bones · w their weights uint8 (sum 255) · i corners of the faces, uint16
 * The texture holds no colours but three amounts: red is light and shade (root of the shade / 1.3), green how much of the second tint shows
 * instead of the first (trimmings, eyebrows), blue how much blood is under the skin. So one doublet serves for every colour of cloth.
 */
import * as THREE from 'three';
import { col, mul, mix } from './batch.js';

/** Bones: name, parent, place at rest. The same bones as in character.js, at the joints of a real body. */
export const JOINTS = [
  ['hips', -1, 0, 0.93, -0.01], ['chest', 0, 0, 1.08, -0.015], ['head', 1, 0, 1.475, -0.012], ['armL', 1, 0.188, 1.395, -0.022], ['foreL', 3, 0.248, 1.11, -0.01], ['armR', 1, -0.188, 1.395, -0.022], ['foreR', 5, -0.248, 1.11, -0.01],
  ['thighL', 0, 0.092, 0.9, -0.01], ['shinL', 7, 0.094, 0.49, -0.008], ['thighR', 0, -0.092, 0.9, -0.01], ['shinR', 9, -0.094, 0.49, -0.008], ['cloak', 1, 0, 1.43, -0.06], ['item', 6, -0.262, 0.81, 0.03],
];
const OTHER = { 3: 5, 4: 6, 5: 3, 6: 4, 7: 9, 8: 10, 9: 7, 10: 8 }, WIDE = 0.02;
const HATS = ['none', 'flat', 'brim', 'tall', 'coif', 'hood', 'helmet'], HAIR = ['short', 'long', 'bun', 'curly', 'bald'], LINEN = '#f3ecdf', EYES = ['#8a5a34', '#6b4a2e', '#8fb0c4', '#9aa87c', '#7a8fa0'];

export function openPeople(buffer) {
  const v = new DataView(buffer), size = v.getUint32(4, true); if (v.getUint32(0, true) !== 0x4b4c4f46) throw new Error('not a wardrobe');
  const base = 8 + size, head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, size)));
  for (const q of Object.values(head)) { const { n } = q; q.P = new Int16Array(buffer, base + q.p, n * 3); q.N = new Int8Array(buffer, base + q.m, n * 3); q.U = new Uint16Array(buffer, base + q.u, n * 2); q.B = new Uint8Array(buffer, base + q.b, n * 3); q.W = new Uint8Array(buffer, base + q.w, n * 3); q.I = new Uint16Array(buffer, base + q.i, q.f * 3); }
  return head;
}

/** Dyes of the time are a little duller than those of a paint box. */
const dye = (c) => { const q = col(c), g = (q[0] + q[1] + q[2]) / 3; return mix(q, [g, g, g], 0.16); };
/** The same number for the same look, so that a person keeps their face. */
const dice = (L) => { let h = 7; for (const c of `${L.skin}${L.hair}${L.coat}${L.trim}${L.hose}${L.hat}${L.beard}${L.hairStyle}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (k) => ((h >>> (k * 5)) & 1023) / 1024; };

/** What somebody wears: [piece, first tint, second tint, where]. where: 'both' sides, 'trunk' (wider on a broad person), 'right' (goes with the arm). Null if the wardrobe lacks something. */
export function outfit(L) {
  if (L.robe || L.tunic || !HATS.includes(L.hatStyle) || !HAIR.includes(L.hairStyle)) return null;
  const child = L.build === 'child', broad = L.build === 'broad', gown = !!L.dress, d = dice(L), coat = dye(L.coat), trim = dye(L.trim), hat = dye(L.hat), hair = col(L.hair), skin = col(L.skin), hood = L.hatStyle === 'hood', out = [];
  const add = (piece, a, b = a, where = '') => out.push([piece, a, b, where]);
  add(gown || child ? (d(1) < 0.5 && !broad ? 'head-f0' : 'head-f1') : broad ? (d(1) < 0.6 ? 'head-m2' : 'head-m0') : d(1) < 0.55 ? 'head-m0' : 'head-m1', skin, mul(L.hairStyle === 'bald' && L.beard === 'none' ? col('#6b5038') : hair, 0.55));
  add('eye', '#f4efe8', EYES[(d(2) * EYES.length) | 0], 'both'); add('hand', skin, skin, 'both'); add('cuff', LINEN, LINEN, 'both');
  if (gown) { const c = dye(L.dress); add('bodice', c, trim, 'trunk'); add('sleeve-gown', mul(c, 0.95), trim, 'both'); add('skirt', c, trim, 'trunk'); if (L.apron) add('apron', L.apron, L.apron, 'trunk'); } else {
    add('doublet', coat, trim, 'trunk'); add('sleeve', mul(coat, 0.96), trim, 'both'); add('breeches', mul(coat, 0.8), mix(trim, coat, 0.25), 'trunk'); if (!L.boots) add('hose', mix(L.hose, '#efe3c8', 0.1), trim, 'both');
    if (L.tabard) add('tabard', dye(L.tabard), trim, 'trunk'); else if (L.apron) add('apron-m', L.apron, L.apron, 'trunk');
  }
  if (L.boots && !gown) add('boot', '#5a3b26', '#5a3b26', 'both'); else add('shoe', '#4a3222', '#4a3222', 'both');
  if (L.ruff) add('ruff', '#f8f3ea'); else if (!hood) add('collar', LINEN);
  if (L.hairStyle !== 'bald' || gown) add(L.hatStyle === 'coif' || hood || L.hatStyle === 'helmet' ? 'hair-short' : `hair-${L.hairStyle === 'bald' ? 'bun' : L.hairStyle}`, hair);
  if (L.beard !== 'none' && !child && !gown) add(L.beard === 'moustache' ? 'beard-moustache' : L.beard === 'short' ? 'beard-short' : 'beard-full', mul(hair, 1.05));
  if (L.hatStyle === 'helmet') add('hat-helmet', '#b9c1c8'); else if (L.hatStyle !== 'none') add(`hat-${L.hatStyle}`, hat, trim);
  if (L.hatStyle === 'brim' || (L.ruff && (L.hatStyle === 'flat' || L.hatStyle === 'tall'))) add('feather', '#fbf5e8', trim);
  if (L.cloak) add('cloak', dye(L.cloak), trim, 'trunk'); else if (L.captain && !gown) add('cape', mix(hat, '#1d1220', 0.2), trim, 'trunk');
  if (L.captain && !gown) { add('baldric', '#8a5a36', '#e0b04a', 'trunk'); add('sword', '#6a4630', '#e0b04a', 'left'); }
  if (L.item === 'halberd') { add('pole', '#8a6240', '#8a6240', 'right'); add('blade', '#c4ccd2', '#c4ccd2', 'right'); } else if (L.item === 'staff') add('staff', '#8a6238', '#8a6238', 'right'); else if (L.item === 'basket') { add('basket', '#c09458', '#c09458', 'right'); add('fruit', '#c84a32', '#b9b04a', 'right'); }
  return out;
}

/** One mesh out of all pieces. */
export function tailor(head, L) {
  const list = outfit(L); if (!list || list.some(([p]) => !head[p])) return null;
  const broad = L.build === 'broad', all = list.flatMap(([p, a, b, w]) => (w === 'both' ? [[p, a, b, w, false], [p, a, b, w, true]] : [[p, a, b, w, false]])), n = all.reduce((s, q) => s + head[q[0]].n, 0), f = all.reduce((s, q) => s + head[q[0]].f, 0);
  const P = new Float32Array(n * 3), N = new Int8Array(n * 3), T = new Uint16Array(n * 2), C = new Float32Array(n * 3), D = new Float32Array(n * 3), B = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = new (n > 65535 ? Uint32Array : Uint16Array)(f * 3); let o = 0, e = 0;
  for (const [name, a, b, where, mirror] of all) {
    const q = head[name], A = col(a), Z = col(b), m = mirror ? -1 : 1, leg = /shoe|boot|hose/.test(name), sx = broad && where === 'trunk' ? 1.12 : 1, sz = broad && where === 'trunk' ? 1.1 : 1, dx = !broad ? 0 : where === 'both' && name !== 'eye' ? (leg ? 0.009 : WIDE) : where === 'right' ? -WIDE : where === 'left' ? WIDE : 0;
    for (let i = 0; i < q.n; i++) {
      const j = o + i; P[j * 3] = (q.P[i * 3] / 8000 * sx + dx) * m; P[j * 3 + 1] = q.P[i * 3 + 1] / 8000; P[j * 3 + 2] = q.P[i * 3 + 2] / 8000 * sz; N[j * 3] = q.N[i * 3] * m; N[j * 3 + 1] = q.N[i * 3 + 1]; N[j * 3 + 2] = q.N[i * 3 + 2]; T[j * 2] = q.U[i * 2]; T[j * 2 + 1] = q.U[i * 2 + 1];
      for (let k = 0; k < 3; k++) { C[j * 3 + k] = A[k]; D[j * 3 + k] = Z[k]; const bone = q.B[i * 3 + k]; B[j * 4 + k] = mirror ? OTHER[bone] ?? bone : bone; W[j * 4 + k] = q.W[i * 3 + k]; }
    }
    for (let i = 0; i < q.I.length; i += 3) { I[e++] = o + q.I[i]; I[e++] = o + q.I[i + (mirror ? 2 : 1)]; I[e++] = o + q.I[i + (mirror ? 1 : 2)]; } o += q.n;
  }
  const g = new THREE.BufferGeometry(), set = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm));
  set('position', P, 3); set('normal', N, 3, true); set('uv', T, 2, true); set('color', C, 3); set('trim', D, 3); set('skinIndex', B, 4); set('skinWeight', W, 4, true); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
/** The joints of this person: arms further out on a broad one. */
export const jointsOf = (L) => (L.build !== 'broad' ? JOINTS : JOINTS.map(([n, p, x, y, z]) => [n, p, /arm|fore|item/.test(n) ? x + Math.sign(x) * WIDE : /thigh|shin/.test(n) ? x + Math.sign(x) * 0.009 : x, y, z]));
/** People differ a little in height. */
export const stature = (L) => (L.build === 'child' ? 1 : (L.dress ? 0.95 : 0.985) + dice(L)(3) * 0.05);

function cloth(map, normalMap) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map, normalMap });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 trim; varying vec3 vTrim;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrim = trim;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTrim;').replace('#include <color_fragment>', '')
      .replace('#include <map_fragment>', 'vec3 amount = texture2D(map, vMapUv).rgb; diffuseColor.rgb = mix(vColor.rgb, vTrim, amount.g) * amount.r * amount.r * 1.3 * mix(vec3(1.), vec3(1.12, .66, .60), amount.b);')
      // a soft edge of sky light lifts people off the street behind them
      .replace('#include <opaque_fragment>', 'float rimK = 1.0 - abs(dot(normalize(vViewPosition), normal)); outgoingLight += reflectedLight.indirectDiffuse * 0.4 * rimK * rimK * rimK;\n#include <opaque_fragment>');
  };
  return m;
}

let kit = null;
/** Fetches the wardrobe once: { near, far }, each with its pieces and material. Phones get the light one for everybody. Null when it can't be had: then people are built by code. */
export async function loadPeople(ctx, high) {
  if (kit && (kit.high || !high)) return kit; if (!ctx.art?.has('people-light') || typeof DecompressionStream === 'undefined') return null;
  try {
    const loader = new THREE.TextureLoader(), one = async (slot, relief) => {
      const url = ctx.art.url(slot), at = url.replace(/\.bin.*$/, ''), tex = async (f) => { const t = await loader.loadAsync(at + f); t.anisotropy = high ? 8 : 4; return t; };
      const [head, map, normal] = await Promise.all([fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(openPeople), tex('.webp'), relief ? tex('-n.webp') : null]);
      return { head, material: cloth(map, normal) };
    };
    const [far, near] = await Promise.all([one('people-light', high), high ? one('people', true) : null]); return kit = { high, far, near: near || far };
  } catch (e) { console.warn('[art] could not load the people', e); return null; }
}
