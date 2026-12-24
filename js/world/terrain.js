/** Streams the land around the camera in chunks with three levels of detail, plus woods, rocks and villages. */
import * as THREE from 'three';
import { CHARTS, toWorld } from '../core/geo.js';
import { seaMaterial, sceneryMaterial } from './shade.js';
import { shoreDist, seaward } from './coast.js';
import { region, cliffAt, groundHeight, initLand } from './land.js';
import { noise2, rng, smooth, clamp, hash2 } from './noise.js';
import { Kit, WALLS, ROOFS } from './kit.js';
import { hut } from './harbour.js';

const SIZE = 400;
const g2 = { x: 0, z: 0 };

const terrainMaterial = (tropic, dry) => seaMaterial(new THREE.MeshLambertMaterial({ color: 0xffffff }), {
  key: tropic ? 'terrain-indies' : dry ? 'terrain-dry' : 'terrain',
  vHead: 'attribute vec4 reg; attribute vec2 inl; varying vec4 vReg; varying vec2 vInl; varying vec3 vWp; varying vec3 vNear;',
  vBegin: 'vReg = reg; vInl = inl; vWp = (modelMatrix * vec4(position, 1.0)).xyz; vNear = (modelViewMatrix * vec4(position, 1.0)).xyz;',
  fHead: /* glsl */`const float TROPIC = ${tropic ? '1.0' : '0.0'}; const float DRY = ${dry ? '1.0' : '0.0'}; varying vec4 vReg; varying vec2 vInl; varying vec3 vWp; varying vec3 vNear;
    vec3 gN;
    vec4 nz(vec2 p) { return texture2D(uNoise, p); }`,
  // reg: chalk, red, moor, wood. inl: distance inland, cliff height
  fColor: /* glsl */`
    // the slope, from places as the eye sees them: 40000 units out, on another chart, places in the world are too coarse for this
    vec3 gn = normalize((vec4(cross(dFdx(vNear), dFdy(vNear)), 0.0) * viewMatrix).xyz); if (gn.y < 0.0) gn = -gn; gN = gn;
    float dist = length(vToPoint);
    vec4 a = nz(vWp.xz * 0.0031), b = nz(vWp.xz * 0.021), c = nz(vWp.xz * 0.13);
    float fine = mix(c.g, 0.5, smoothstep(150.0, 700.0, dist));
    vec3 grass = mix(vec3(0.155, 0.235, 0.050), vec3(0.275, 0.335, 0.085), a.r * 0.75 + b.r * 0.4 - 0.1);
    grass = mix(grass, mix(vec3(0.075, 0.215, 0.045), vec3(0.20, 0.345, 0.065), a.r * 0.75 + b.r * 0.4 - 0.1), TROPIC);
    grass = mix(grass, mix(vec3(0.23, 0.245, 0.095), vec3(0.47, 0.39, 0.175), smoothstep(0.25, 0.8, a.r * 0.75 + b.r * 0.45)), DRY); // grass that has seen July
    // patchwork of fields between hedges, in low and gentle country
    vec2 fp = mat2(0.94, 0.34, -0.34, 0.94) * vWp.xz * 0.030 + (a.rg - 0.5) * 0.55; vec2 fi = floor(fp), ff = fract(fp);
    float fh = fract(sin(dot(fi, vec2(127.1, 311.7))) * 43758.5453); 
    float split = step(0.5, fh); vec2 f2 = split > 0.5 ? vec2(ff.x * 2.0, ff.y) : vec2(ff.x, ff.y * 2.0); fh = fract(fh * 17.0 + floor(f2.x) * 0.37 + floor(f2.y) * 0.61); f2 = fract(f2);
    vec2 ed = min(f2, 1.0 - f2) * (split > 0.5 ? vec2(16.0, 33.0) : vec2(33.0, 16.0));
    vec3 crop = fh < 0.38 ? vec3(0.20, 0.31, 0.065) : fh < 0.6 ? vec3(0.30, 0.38, 0.10) : fh < 0.76 ? vec3(0.52, 0.42, 0.15) : fh < 0.88 ? vec3(0.27, 0.185, 0.10) : vec3(0.15, 0.25, 0.06);
    crop = mix(crop, fh < 0.3 ? vec3(0.30, 0.31, 0.12) : fh < 0.62 ? vec3(0.60, 0.48, 0.21) : fh < 0.8 ? vec3(0.42, 0.29, 0.16) : vec3(0.24, 0.29, 0.10), DRY); // olives, stubble, red earth, vines
    crop *= 0.94 + 0.12 * sin((split > 0.5 ? f2.x * 16.0 : f2.y * 16.0) * 5.0) * smoothstep(260.0, 60.0, dist);
    float hedge = smoothstep(1.7, 0.7, min(ed.x, ed.y) + (c.r - 0.5) * 1.2);
    float farm = smoothstep(16.0, 30.0, vInl.x) * (1.0 - vReg.z) * smoothstep(0.90, 0.965, gn.y) * smoothstep(0.62, 0.5, a.g + vReg.w * 0.5) ;
    grass = mix(grass, mix(crop, vec3(0.07, 0.125, 0.03), hedge), farm * 0.92 * (1.0 - TROPIC));   // no hedges in the Indies
    // moor: heather, bracken, rough grass
    vec3 heath = mix(vec3(0.24, 0.20, 0.085), vec3(0.245, 0.135, 0.17), smoothstep(0.42, 0.62, b.r)); heath = mix(heath, vec3(0.17, 0.215, 0.07), smoothstep(0.52, 0.75, a.g));
    heath = mix(heath, mix(vec3(0.36, 0.32, 0.12), vec3(0.24, 0.27, 0.08), a.g), TROPIC);          // dry savanna
    heath = mix(heath, mix(vec3(0.44, 0.38, 0.22), vec3(0.27, 0.28, 0.13), a.g), DRY);              // stones and thyme
    grass = mix(grass, heath, vReg.z * smoothstep(8.0, 40.0, vWp.y) * 0.9);
    grass = mix(grass, mix(vec3(0.075, 0.125, 0.035), vec3(0.035, 0.125, 0.030), TROPIC) + vec3(0.09, 0.06, 0.02) * DRY, smoothstep(0.35, 0.7, vReg.w) * 0.75);
    grass *= 0.72 + fine * 0.56;
    // rock faces
    float along = vWp.x * 0.7 + vWp.z * 0.7; float strata = sin(vWp.y * 2.6 + b.r * 5.0 + along * 0.05) * 0.5 + 0.5;
    vec4 e = nz(vec2(along * 0.045, vWp.y * 0.021)), e2 = nz(vec2(along * 0.16, vWp.y * 0.09));
    vec4 e3 = nz(vec2(along * 0.021 + vWp.y * 0.006, vWp.y * 0.012 - along * 0.004)); float crack = smoothstep(0.10, 0.0, e2.b) * 0.5 + smoothstep(0.09, 0.0, e3.b) * 0.5;
    vec3 chalk = mix(vec3(0.80, 0.79, 0.74), vec3(0.95, 0.94, 0.90), e2.r); 
    chalk *= 1.0 - 0.16 * smoothstep(0.55, 0.85, e.r) - 0.13 * smoothstep(0.86, 0.98, sin(vWp.y * 1.55 + e.r * 2.0) * 0.5 + 0.5);
    chalk *= 1.0 - crack * 0.16; chalk = mix(chalk, vec3(0.42, 0.46, 0.33), smoothstep(3.5, 0.0, vWp.y) * 0.6 + smoothstep(0.62, 0.9, e2.g) * 0.12);
    vec3 stone = mix(vec3(0.27, 0.24, 0.195), vec3(0.50, 0.45, 0.375), e.r * 0.55 + e2.r * 0.35 + strata * 0.12); stone *= 1.0 - crack * 0.5; stone = mix(stone, vec3(0.30, 0.29, 0.13), smoothstep(0.6, 0.8, e.g) * 0.35);
    stone = mix(stone, stone * vec3(1.42, 1.36, 1.26) + 0.05, DRY);                                // limestone
    vec3 redr = mix(vec3(0.33, 0.13, 0.075), vec3(0.56, 0.27, 0.15), strata * 0.5 + e2.r * 0.5);
    vec3 rock = mix(mix(stone, redr, vReg.y), chalk, smoothstep(0.35, 0.65, vReg.x));
    float face = smoothstep(0.80, 0.66, gn.y + (c.r - 0.5) * 0.16) * smoothstep(3.0, 7.0, vInl.y + vWp.y * 0.12);
    float crag = smoothstep(0.84, 0.72, gn.y + (b.g - 0.5) * 0.2) * smoothstep(30.0, 80.0, vWp.y);
    // beach
    vec3 sand = mix(vec3(0.60, 0.49, 0.31), vec3(0.74, 0.64, 0.44), b.g); sand = mix(sand, vec3(0.42, 0.40, 0.36), smoothstep(0.55, 0.75, a.b + vReg.x * 0.1) * 0.6 * (1.0 - TROPIC) * (1.0 - DRY * 0.7));
    sand = mix(sand, mix(vec3(0.84, 0.76, 0.58), vec3(0.95, 0.90, 0.76), b.g), TROPIC);            // coral sand
    float bch = smoothstep(2.35, 1.55, vWp.y + (b.r - 0.5) * 1.3) * smoothstep(26.0, 12.0, vInl.x);
    vec3 col = mix(grass, rock, max(face, crag * 0.8)); col = mix(col, sand * (0.86 + fine * 0.28), bch * (1.0 - face));
    col *= mix(0.55, 1.0, smoothstep(0.0, 0.55, vWp.y + (b.r - 0.5) * 0.3));                 // wet line
    diffuseColor.rgb = col; vInRock = max(face, crag);`,
}, 0);

/** One chunk's ground mesh. */
function groundGeometry(cx, cz, cell) {
  const n = Math.round(SIZE / cell), m = n + 3, X0 = cx * SIZE, Z0 = cz * SIZE;       // one extra ring for normals
  const px = new Float32Array(m * m), py = new Float32Array(m * m), pz = new Float32Array(m * m), dd = new Float32Array(m * m), cc = new Float32Array(m * m);
  let any = false;
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const k = j * m + i; let x = X0 + (i - 1) * cell, z = Z0 + (j - 1) * cell, d = -shoreDist(x, z);
    const c = d > -60 && d < 60 ? cliffAt(x, z, region(x, z)) : 0;
    if (Math.abs(d) < cell * 0.56 && cell < 21) { seaward(x, z, g2); x += g2.x * d; z += g2.z * d; d = 0; py[k] = -0.12; if (d < 0.02 && c < 5) py[k] = -0.05; } else py[k] = groundHeight(x, z, d);
    if (d > 0) any = true;
    px[k] = x; pz[k] = z; dd[k] = d; cc[k] = c;
  }
  if (!any) return null;
  const nx = new Float32Array(m * m), ny = new Float32Array(m * m), nz = new Float32Array(m * m);
  const face = (a, b, c) => {
    const ux = px[b] - px[a], uy = py[b] - py[a], uz = pz[b] - pz[a], vx = px[c] - px[a], vy = py[c] - py[a], vz = pz[c] - pz[a];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    nx[a] += x; ny[a] += y; nz[a] += z; nx[b] += x; ny[b] += y; nz[b] += z; nx[c] += x; ny[c] += y; nz[c] += z;
  };
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = j * m + i; face(k, k + m, k + 1); face(k + 1, k + m, k + m + 1); }
  const w = n + 1, V = w * w + w * 4, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), reg = new Uint8Array(V * 4), inl = new Float32Array(V * 2), ix = [];
  const emit = (o, k, drop) => {
    pos[o * 3] = px[k] - X0; pos[o * 3 + 1] = py[k] - drop; pos[o * 3 + 2] = pz[k] - Z0;
    const l = Math.hypot(nx[k], ny[k], nz[k]) || 1; nor[o * 3] = nx[k] / l; nor[o * 3 + 1] = ny[k] / l; nor[o * 3 + 2] = nz[k] / l;
    const r = region(px[k], pz[k]);
    reg[o * 4] = r.chalk * 255; reg[o * 4 + 1] = Math.min(1, r.red) * 255; reg[o * 4 + 2] = Math.min(1, r.moor) * 255; reg[o * 4 + 3] = woodAt(px[k], pz[k], r.moor) * 255;
    inl[o * 2] = dd[k]; inl[o * 2 + 1] = cc[k];
  };
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i, k = (j + 1) * m + i + 1; emit(o, k, 0);
    if (i < n && j < n && (dd[k] > -30 || dd[k + 1] > -30 || dd[k + m] > -30 || dd[k + m + 1] > -30)) ix.push(o, o + w, o + 1, o + 1, o + w, o + w + 1);
  }
  let o = w * w; const drop = cell * 0.6 + 1;                                    // skirts hide seams between detail levels
  for (const [s, step, flip] of [[0, 1, 0], [(w - 1) * w, 1, 1], [0, w, 1], [w - 1, w, 0]]) for (let i = 0; i < w; i++, o++) {
    const e = s + i * step, k = (Math.floor(e / w) + 1) * m + (e % w) + 1; emit(o, k, drop);
    if (i < n && dd[k] > -4) { const e1 = e + step; if (flip) ix.push(e, o, e1, e1, o, o + 1); else ix.push(e, e1, o, e1, o + 1, o); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('reg', new THREE.BufferAttribute(reg, 4, true)); g.setAttribute('inl', new THREE.BufferAttribute(inl, 2)); g.setIndex(ix); g.computeBoundingSphere();
  return g;
}
/** One thatched house, square or round. */
export function bohio(k, round, s = 1) {
  if (round) { k.cyl(0, -1, 0, 1.6 * s, 1.6 * s, 2.5 * s, '#a98d5e', 9, false); k.spire(0, 1.4 * s, 0, 2.3 * s, 2.6 * s, '#8f7b4c', 9); k.box(0, 0, 1.55 * s, 0.8 * s, 1.3 * s, 0.2, '#3d2c1c'); return; }
  k.box(0, -1, 0, 3.6 * s, 2.6 * s, 2.5 * s, '#b59a6b'); k.roof(0, 1.55 * s, 0, 4.2 * s, 2 * s, 3 * s, '#94804f', '#a98d5e', 0.3); k.box(0, 0, 1.24 * s, 0.8 * s, 1.3 * s, 0.1, '#3d2c1c');
}
export function woodAt(x, z, moor) { return clamp(smooth(0.52, 0.74, noise2(x * 0.0105 + 40, z * 0.0105 + 90) * 0.72 + noise2(x * 0.04, z * 0.04) * 0.28) - moor * 0.6, 0, 1); }

/** A palm: a bent stem and a crown of falling leaves. */
export function palm(k, h, lean, leaf, n = 9) {
  let x = 0; for (let i = 0; i < 4; i++) { k.cyl(x, i * h / 4, 0, 0.085 - i * 0.012, 0.075 - i * 0.012, h / 4 + 0.03, i % 2 ? '#8f8068' : '#a39478', 5, false); x += lean * (i + 1) / 10; }
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + (i % 2) * 0.2, L = 0.85 + (i % 3) * 0.1, up = i % 2 ? 0.28 : 0.1, c = Math.cos(a), s = Math.sin(a), at = (t, w, y) => [x + c * L * t - s * w, h + y, s * L * t + c * w];
    const A = at(0, 0, 0), B = at(0.5, 0.13, up), B2 = at(0.5, -0.13, up), M = at(0.55, 0, up + 0.05), D = at(1, 0, up - 0.5);
    k.tri(A, M, B, leaf, 0.06); k.tri(A, B, M, leaf, -0.2); k.tri(B, M, D, leaf, 0.02); k.tri(B, D, M, leaf, -0.2); k.tri(A, B2, M, leaf, -0.04); k.tri(A, M, B2, leaf, -0.2); k.tri(B2, D, M, leaf, -0.08); k.tri(B2, M, D, leaf, -0.2);
  }
}
/** The same three names as at home, so that planting does not care: oak is the tree of the woods, pine the one of the shore. */
function tropicTrees() {
  const k = new Kit(); k.cyl(0, 0, 0, 0.14, 0.09, 1.1, '#7d6c56', 5, false); k.rock(0, 1.35, 0, 0.66, '#3d7a2c', 3, 0.6, 0); k.rock(0.42, 1.2, 0.2, 0.46, '#4f9134', 5, 0.6, 0); k.rock(-0.4, 1.25, -0.22, 0.48, '#2f6a28', 8, 0.65, 0);
  const oak = k.geometry(), q = new Kit(); palm(q, 2.1, 0.9, '#5a9a38');
  const r = new Kit(); r.rock(0, 0.1, 0, 1, '#77726a', 4, 0.75, 0); return { oak, pine: q.geometry(), rock: r.geometry() };
}
/** Where it does not rain in summer: olive trees, cypresses, and palms in the south. */
function dryTrees() {
  const k = new Kit(); k.cyl(0, 0, 0, 0.17, 0.1, 0.7, '#6f6352', 5, false); k.rock(0, 1.0, 0, 0.6, '#7d8c5c', 3, 0.72, 0); k.rock(0.42, 0.9, 0.16, 0.42, '#8c9a68', 5, 0.75, 0); k.rock(-0.38, 0.95, -0.18, 0.44, '#6f7f50', 8, 0.75, 0);
  const c = new Kit(); c.cyl(0, 0, 0, 0.08, 0.07, 0.3, '#5a4630', 4, false); c.cyl(0, 0.2, 0, 0.2, 0.3, 0.7, '#3a5535', 6, false); c.cyl(0, 0.9, 0, 0.3, 0, 1.9, '#456340', 6, false);
  const q = new Kit(); palm(q, 2.1, 0.5, '#6f9440', 11); const r = new Kit(); r.rock(0, 0.1, 0, 1, '#8f887a', 4, 0.75, 0); return { oak: k.geometry(), pine: c.geometry(), palm: q.geometry(), rock: r.geometry() };
}
function treeGeometries(tropic, dry) {
  if (tropic) return tropicTrees(); if (dry) return dryTrees();
  const k = new Kit();
  k.cyl(0, 0, 0, 0.16, 0.12, 0.5, '#4a3524', 4, false); k.rock(0, 0.95, 0, 0.62, '#5d8a33', 3, 0.95, 0); k.rock(0.25, 1.45, 0.1, 0.48, '#6f9c3f', 5, 0.9, 0); k.rock(-0.3, 1.2, -0.12, 0.42, '#4f7a2c', 8, 0.9, 0);
  const oak = k.geometry(), q = new Kit();
  q.cyl(0, 0, 0, 0.12, 0.1, 0.4, '#4a3524', 4, false); q.cyl(0, 0.3, 0, 0.62, 0.22, 0.95, '#386238', 6, false); q.cyl(0, 0.9, 0, 0.46, 0, 1.25, '#437043', 6, false);
  const pine = q.geometry(), r = new Kit(); r.rock(0, 0.1, 0, 1, '#77726a', 4, 0.75, 0);
  return { oak, pine, rock: r.geometry() };
}

/**
 * keepClear: [{ x, z, r }] where no trees or villages may stand.
 */
export function createTerrain(scene, { quality, keepClear = [], chart = 'home' }) {
  initLand(chart); const { dry = false } = CHARTS[chart], tropic = !!CHARTS[chart].tropic && !dry, south = dry ? toWorld(CHARTS[chart].lon0, 33.6, CHARTS[chart]).z : Infinity;
  const low = quality.level === 'low', mat = terrainMaterial(tropic, dry), scenery = sceneryMaterial(), trees = treeGeometries(tropic, dry);
  // `vInRock` lets the lighting use flat facets on rock and smooth normals on grass
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => { base(sh); sh.fragmentShader = sh.fragmentShader.replace('vec3 gN;', 'vec3 gN; float vInRock = 0.0;').replace('#include <normal_fragment_maps>', 'normal = normalize(mix(normal, (viewMatrix * vec4(gN, 0.0)).xyz, vInRock * 0.75));'); };
  const chunks = new Map(), LODS = low ? [[430, 10], [1000, 20], [2300, 40]] : [[470, 5], [950, 10], [2500, 20]];
  const queue = []; let lastKey = '';
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const clear = (x, z, pad = 0) => { for (const k of keepClear) if ((x - k.x) ** 2 + (z - k.z) ** 2 < (k.r + pad) ** 2) return false; return true; };

  function plant(ch) {
    const r = rng(Math.imul(ch.cx, 73856093) ^ Math.imul(ch.cz, 19349663)), X0 = ch.cx * SIZE, Z0 = ch.cz * SIZE, lists = { oak: [], pine: [], palm: [], rock: [] };
    const group = new THREE.Group(), tries = low ? 520 : 1300, cap = low ? 130 : 330;
    // villages first so that trees keep out of them
    const vill = [], kit = new Kit();
    for (let t = 0; t < 14 && vill.length < 2; t++) {
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = -shoreDist(x, z); if (d < 13 || d > 95 || !clear(x, z, 60)) continue;
      const h = groundHeight(x, z, d); if (h > 26 || Math.abs(groundHeight(x + 12, z) - h) > 3.2 || Math.abs(groundHeight(x, z + 12) - h) > 3.2) continue;
      if (tropic && r() < 0.45) continue; vill.push({ x, z, r: 24 }); (tropic ? hamlet : dry ? casale : village)(kit, x, z, r);
    }
    for (let t = 0; t < tries && lists.oak.length + lists.pine.length + lists.palm.length < cap; t++) {
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = -shoreDist(x, z); if (d < 9 || d > 300) continue;
      const rg = region(x, z), moor = rg.moor, wood = woodAt(x, z, moor), north = !dry && z < -1200; if (r() > (tropic ? 0.22 : 0.05) + wood * 1.1 - moor * (tropic ? 0.17 : 0.03)) continue;
      const cl = cliffAt(x, z, rg); if (cl > 4 && d < 11) continue;
      const y = groundHeight(x, z, d); if (y < 1.6 || y > 120 || !clear(x, z) || vill.some((v) => (v.x - x) ** 2 + (v.z - z) ** 2 < v.r * v.r)) continue;
      if (z > south && (d < 40 || r() < 0.5)) { lists.palm.push([x, y - 0.3, z, 2 + r() * 1.5, r()]); continue; }
      (r() < (dry ? 0.3 : tropic ? (d < 34 ? 0.85 : 0.22) : north ? 0.6 : 0.12) ? lists.pine : lists.oak).push([x, y - 0.3, z, 2 + r() * 1.5, r()]);
    }
    for (let t = 0; t < 700 && lists.rock.length < (low ? 24 : 70); t++) {                  // fallen rocks under cliffs
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = shoreDist(x, z); if (d < -4 || d > 4.5) continue;
      const rg = region(x, z), c = cliffAt(x, z, rg); if (c < 9) continue; const chalk = rg.chalk, red = rg.red;
      lists.rock.push([x, -0.35, z, 0.5 + r() * r() * 2.3, r(), chalk > 0.5 ? '#cfcbbd' : red > 0.5 ? '#7a4630' : '#5e574c']);
    }
    for (const [name, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const im = new THREE.InstancedMesh(trees[name], scenery, list.length);
      list.forEach((q, i) => { M.compose(P.set(q[0] - X0, q[1], q[2] - Z0), Q.setFromAxisAngle(UP, q[4] * 6.28), S.set(q[3] * (0.85 + q[4] * 0.3), q[3], q[3])); im.setMatrixAt(i, M); im.setColorAt(i, name === 'rock' ? C.set(q[5]).multiplyScalar(2.1) : C.setRGB(0.8 + q[4] * 0.5, 0.85 + q[4] * 0.3, 0.75 + (q[4] * 7 % 1) * 0.3)); });
      im.computeBoundingSphere(); im.userData.tree = name !== 'rock'; group.add(im);
    }
    if (kit.p.length) { const v = new THREE.Mesh(kit.geometry(), scenery); v.position.set(-X0, 0, -Z0); group.add(v); }
    group.position.set(X0, 0, Z0); return group;
  }
  /** Palm-thatched houses round a yard: bohios, as the Taino built them and everybody after. */
  function hamlet(kit, x, z, r) {
    const n = 4 + (r() * 4 | 0), a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 6.28 + r() * 0.4, q = 7 + r() * 7, hx = x + Math.cos(a) * q, hz = z + Math.sin(a) * q; if (-shoreDist(hx, hz) < 7) continue;
      kit.at(hx, groundHeight(hx, hz), hz, a + 1.57); bohio(kit, r() < 0.35, 1);
    }
  }
  /** White or yellow houses close together, as there is not much shade: tiled in the north, flat in the south. */
  function casale(kit, x, z, r) {
    const flat = z > south || (z > south * 0.4 && r() < 0.5), n = 7 + (r() * 7 | 0), a0 = r() * 6.28, wall = ['#efe6d2', '#e2d2ae', '#d9bf94', '#f4eee0'];
    for (let i = 0; i < n; i++) {
      const a = a0 + i * 2.4, q = 2.2 + Math.sqrt(i) * 4.6, hx = x + Math.cos(a) * q, hz = z + Math.sin(a) * q; if (-shoreDist(hx, hz) < 8) continue;
      kit.at(hx, groundHeight(hx, hz), hz, a0 + (i % 2) * 1.57 + (r() - 0.5) * 0.3); hut(kit, flat ? 'flat' : 'side', 3 + r() * 1.4, 2.2 + r() * 1.6, 2.8 + r() * 0.8, wall[r() * 4 | 0], ['#b5673f', '#a85c3a', '#bf7448'][r() * 3 | 0]);
    }
  }
  function village(kit, x, z, r) {
    const rg = region(x, z), roofs = rg.moor > 0.4 || rg.hill > 70 ? ROOFS.slate : r() < 0.5 ? ROOFS.thatch : ROOFS.tile, n = 6 + (r() * 7 | 0), a0 = r() * 6.28;
    if (r() < 0.6) kit.at(x, groundHeight(x, z), z, a0, 0.8), kit.church('#a8a08e', roofs[0], r() < 0.62);
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 6.28 + r() * 0.4, q = 9 + r() * 9, hx = x + Math.cos(a) * q, hz = z + Math.sin(a) * q; if (-shoreDist(hx, hz) < 8) continue;
      const y = groundHeight(hx, hz); kit.at(hx, y, hz, a + 1.57 + (r() - 0.5) * 0.5); kit.house(3.4 + r() * 1.6, 2.1 + r() * 0.7, 2.6 + r() * 0.5, WALLS[r() * 5 | 0], roofs[r() * 3 | 0], r() < 0.4);
    }
  }

  const lodFor = (dist) => { for (let i = 0; i < 3; i++) if (dist < LODS[i][0]) return i; return -1; };
  function build(ch) {
    const lod = ch.want; if (ch.lod === lod) return;
    if (ch.mesh) { scene.remove(ch.mesh); ch.mesh.geometry.dispose(); ch.mesh = null; }
    ch.lod = lod;
    if (lod < 0) { if (ch.green) scene.remove(ch.green), dropGreen(ch); return; }
    if (ch.empty) return;
    const g = groundGeometry(ch.cx, ch.cz, LODS[lod][1]);
    if (!g) { ch.empty = true; return; }
    ch.mesh = new THREE.Mesh(g, mat); ch.mesh.position.set(ch.cx * SIZE, 0, ch.cz * SIZE); ch.mesh.matrixAutoUpdate = false; ch.mesh.updateMatrix(); scene.add(ch.mesh);
    if (lod <= 1 && !ch.green) { ch.green = plant(ch); scene.add(ch.green); }
    if (ch.green) ch.green.visible = lod <= 1;
  }
  function dropGreen(ch) { ch.green.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh) o.geometry.dispose(); }); ch.green = null; }
  function plan(x, z) {
    const R = LODS[2][0], r = Math.ceil(R / SIZE), ci = Math.floor(x / SIZE), cj = Math.floor(z / SIZE);
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      const key = `${i},${j}`, dx = Math.max(0, Math.abs((i + 0.5) * SIZE - x) - SIZE / 2), dz = Math.max(0, Math.abs((j + 0.5) * SIZE - z) - SIZE / 2), dist = Math.hypot(dx, dz);
      let ch = chunks.get(key); const lod = lodFor(dist);
      if (!ch) { if (lod < 0) continue; chunks.set(key, ch = { cx: i, cz: j, lod: -1, want: -1, mesh: null, green: null, empty: shoreDist((i + 0.5) * SIZE, (j + 0.5) * SIZE) > SIZE * 0.75 }); }
      ch.dist = dist;
    }
    queue.length = 0;
    for (const [key, ch] of chunks) {
      const dx = Math.max(0, Math.abs((ch.cx + 0.5) * SIZE - x) - SIZE / 2), dz = Math.max(0, Math.abs((ch.cz + 0.5) * SIZE - z) - SIZE / 2); ch.dist = Math.hypot(dx, dz);
      ch.want = lodFor(ch.dist); if (ch.want < 0) { build(ch); chunks.delete(key); } else if (ch.want !== ch.lod && !ch.empty) queue.push(ch);
    }
    queue.sort((a, b) => a.dist - b.dist);
  }
  return {
    chunks, material: scenery,
    /** all = true builds everything now (behind the loading veil) */
    update(x, z, all) {
      const key = `${Math.floor(x / 100)},${Math.floor(z / 100)}`;
      if (key !== lastKey || all) { lastKey = key; plan(x, z); }
      if (all) { for (const ch of queue) build(ch); queue.length = 0; } else if (queue.length) build(queue.shift());
    },
    pending: () => queue.length,
  };
}
