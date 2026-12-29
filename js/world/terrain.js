/** Streams the land around the camera in chunks with three levels of detail, plus woods, rocks and villages. */
import * as THREE from 'three';
import { toGeo, toWorld, climateOf, pacific, worldAt, harbourById } from '../core/geo.js';
import { seaMaterial, sceneryMaterial } from './shade.js';
import { plantGeometry } from '../gfx/vegetation.js';
import { forestAt } from '../core/rivers.js';
import { shoreDist, seaward } from './coast.js';
import { region, cliffAt, groundHeight } from './land.js';
import { noise2, rng, smooth, clamp, hash2 } from './noise.js';
import { Kit, WALLS, ROOFS } from './kit.js';
import { hut } from './harbour.js';

const SIZE = 400;
const g2 = { x: 0, z: 0 };

/** Snow, walls of ice with blue in their cracks, and black rock where a coast is too steep for snow. reg: ice, rock. The names at the top are those of the other lands' shader below. */
const ICE_COLOR = (low) => /* glsl */`
    vec3 gn = normalize((vec4(cross(dFdx(vNear), dFdy(vNear)), 0.0) * viewMatrix).xyz); if (gn.y < 0.0) gn = -gn; gN = gn; float dist = length(vToPoint), far = smoothstep(260.0, 900.0, dist);
    vec4 a = nz(vWp.xz * 0.0031), b = nz(vWp.xz * 0.021), c = nz(vWp.xz * 0.13), drift = nz(vWp.xz * vec2(0.012, 0.055) + (a.rg - 0.5) * 0.3);
    vec3 un = normalize(vUpN), slope = normalize(mix(un, gn, 0.45)); gDx = dFdx(vWp); gDy = dFdy(vWp); gSide = smoothstep(0.32, 0.68, un.x * un.x / (un.x * un.x + un.z * un.z + 0.0001));${low ? ' gSide = step(0.5, gSide);' : ''}
    vec3 snow = mix(vec3(0.56, 0.68, 0.80), vec3(0.86, 0.89, 0.92), clamp(a.r * 0.45 + drift.r * 0.55 + 0.12, 0.0, 1.0)); snow *= mix(vec3(0.84, 0.92, 1.04), vec3(1.05, 1.03, 0.98), clamp(0.5 + dot(un.xz, normalize(vec2(-0.5, 0.86))) * 1.2, 0.0, 1.0));
    float bare = vReg.y, face = smoothstep(0.80, 0.60, slope.y + (c.r - 0.5) * 0.12), crag = smoothstep(0.88, 0.74, slope.y + (b.g - 0.5) * 0.22) * smoothstep(12.0, 40.0, vWp.y) * smoothstep(0.25, 0.6, bare), steep = max(face, crag); vec3 cliff = snow;
    if (steep > 0.0) {
      vec4 w1 = wall(0.0072, 0.0095, 0.0), w2 = wall(0.031, 0.022, 0.4), wv = wall(0.034, 0.0036, 0.2); float lay = vWp.y + (w1.r - 0.5) * 5.0; vec4 bd = textureGrad(uNoise, vec2(0.31, lay * 0.045), vec2(0.0, gDx.y * 0.045), vec2(0.0, gDy.y * 0.045));
      float tone = clamp(w1.r * 0.5 + w2.r * 0.5, 0.0, 1.0), crack = smoothstep(0.46, 0.26, wv.r + (w2.r - 0.5) * 0.25);
      vec3 ice = mix(vec3(0.42, 0.63, 0.76), vec3(0.84, 0.91, 0.95), smoothstep(0.2, 0.75, tone + (bd.g - 0.5) * 0.35)); ice = mix(ice, vec3(0.07, 0.34, 0.55), crack * 0.62); ice = mix(ice, vec3(0.16, 0.48, 0.58), smoothstep(3.2, 0.3, vWp.y + (w2.g - 0.5) * 1.6) * 0.75);   // where the sea has eaten into it
      vec3 stone = mix(vec3(0.055, 0.055, 0.065), vec3(0.34, 0.30, 0.28), smoothstep(0.15, 0.9, tone)); stone = mix(stone, snow, smoothstep(0.56, 0.68, bd.g * 0.6 + w2.r * 0.4) * 0.9); stone = mix(stone, vec3(0.05, 0.05, 0.055), smoothstep(3.0, 0.4, vWp.y) * 0.8);
      cliff = mix(ice, stone, max(smoothstep(0.36, 0.62, bare + (w1.g - 0.5) * 0.7), crag)); vRelief = dent(0.0072, 0.0095, 0.0) * 0.9 + dent(0.031, 0.022, 0.4) * 0.7${low ? '' : ' + dent(0.034, 0.0036, 0.2) * 0.8 * (1.0 - far)'}; }
    vec3 shore = mix(snow * 0.94, vec3(0.16, 0.155, 0.16) * (0.7 + c.r * 0.6), smoothstep(0.45, 0.75, bare) * smoothstep(2.6, 1.2, vWp.y + (b.r - 0.5) * 1.6));   // black sand where there is rock
    vec3 col = mix(shore, cliff, steep); col *= mix(vec3(0.42, 0.62, 0.70), vec3(1.0), smoothstep(0.0, 0.55, vWp.y + (b.r - 0.5) * 0.3)); diffuseColor.rgb = col; vInRock = steep;
    vec4 l1 = texture2D(uSlope, vWp.xz * vec2(0.012, 0.055)); vRelief = mix(vec3((l1.x - 0.5) * 0.35, 0.0, (l1.y - 0.5) * 0.35) * (1.0 - far), vRelief, vInRock);`;

const terrainMaterial = (tropic, dry, low, ice) => seaMaterial(new THREE.MeshLambertMaterial({ color: 0xffffff }), {
  key: (ice ? 'terrain-ice' : tropic ? 'terrain-indies' : dry ? 'terrain-dry' : 'terrain') + (low ? '-low' : ''),
  vHead: 'attribute vec4 reg; attribute vec2 inl; varying vec4 vReg; varying vec2 vInl; varying vec3 vWp; varying vec3 vNear; varying vec3 vUpN;',
  vBegin: 'vUpN = normal; vReg = reg; vInl = inl; vWp = (modelMatrix * vec4(position, 1.0)).xyz; vNear = (modelViewMatrix * vec4(position, 1.0)).xyz;',
  fHead: /* glsl */`const float TROPIC = ${tropic ? '1.0' : '0.0'}; const float DRY = ${dry ? '1.0' : '0.0'}; varying vec4 vReg; varying vec2 vInl; varying vec3 vWp; varying vec3 vNear; varying vec3 vUpN;
    vec3 gN; vec3 vRelief = vec3(0.0); float gSide; vec3 gDx, gDy;
    vec4 nz(vec2 p) { return texture2D(uNoise, p); }
    // a wall seen from both sides, blended by the way it faces: one side alone smears into stripes
    vec4 side(sampler2D t, float a, float b, float o, bool z) { vec2 k = vec2(a, b); return z ? textureGrad(t, vWp.zy * k + vec2(o, 0.0), gDx.zy * k, gDy.zy * k) : textureGrad(t, vWp.xy * k + vec2(o, 0.0), gDx.xy * k, gDy.xy * k); }
    vec4 wall(float a, float b, float o) { if (gSide < 0.01) return side(uNoise, a, b, o, false); if (gSide > 0.99) return side(uNoise, a, b, o, true); return mix(side(uNoise, a, b, o, false), side(uNoise, a, b, o, true), gSide); }
    vec3 dent(float a, float b, float o) { vec3 p = vec3(0.0); if (gSide < 0.99) p.xy += (side(uSlope, a, b, o, false).xy - 0.5) * (1.0 - gSide); if (gSide > 0.01) p.zy += (side(uSlope, a, b, o, true).xy - 0.5) * gSide; return p; }`,
  // reg: chalk, red, moor, wood. inl: distance inland, cliff height
  fColor: ice ? ICE_COLOR(low) : /* glsl */`
    // the slope, from places as the eye sees them: 40000 units out, on another chart, places in the world are too coarse for this
    vec3 gn = normalize((vec4(cross(dFdx(vNear), dFdy(vNear)), 0.0) * viewMatrix).xyz); if (gn.y < 0.0) gn = -gn; gN = gn;
    float dist = length(vToPoint);
    vec4 a = nz(vWp.xz * 0.0031), b = nz(vWp.xz * 0.021), c = nz(vWp.xz * 0.13);
    float fine = mix(c.g, 0.5, smoothstep(150.0, 700.0, dist));
    vec3 grass = mix(vec3(0.155, 0.235, 0.050), vec3(0.275, 0.335, 0.085), a.r * 0.75 + b.r * 0.4 - 0.1);
    grass = mix(grass, mix(vec3(0.095, 0.195, 0.050), vec3(0.235, 0.300, 0.090), a.r * 0.75 + b.r * 0.4 - 0.1), TROPIC);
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
    // the crowns of a wood, close together, with dark between them; and gorse and thorn on open slopes
    vec4 lv = nz(vWp.xz * 0.0185 + (b.rg - 0.5) * 0.05 + (c.rg - 0.5) * 0.02); float crown = smoothstep(-0.25, 0.55, lv.b) * (0.75 + 0.25 * c.r), wood = smoothstep(0.30, 0.56, vReg.w + (b.r - 0.5) * 0.35 + TROPIC * 0.36) * smoothstep(6.0, 14.0, vInl.x);
    vec3 leafy = mix(mix(vec3(0.075, 0.135, 0.036), vec3(0.055, 0.140, 0.034), TROPIC), mix(vec3(0.225, 0.300, 0.075), vec3(0.165, 0.330, 0.070), TROPIC), crown * (0.45 + 0.55 * a.g)); leafy = mix(leafy, leafy * vec3(1.15, 0.98, 0.85) + 0.012, DRY);
    float open = 1.0 - farm; float bush = smoothstep(0.60, 0.72, b.g + (a.r - 0.5) * 0.5) * smoothstep(0.15, 0.5, nz(vWp.xz * 0.041).b) * open * smoothstep(1.6, 3.0, vWp.y);
    grass = mix(grass, leafy * 0.92, bush * 0.7); grass = mix(grass, leafy, wood * open);
    float rise = clamp(0.5 + dot(vUpN.xz, normalize(vec2(-0.5, 0.86))) * 0.9, 0.0, 1.0); grass *= mix(vec3(0.86, 0.94, 1.04), vec3(1.10, 1.05, 0.92), rise);   // warm on the open side of a hill
    vec3 slope = normalize(mix(normalize(vUpN), gn, 0.45));
    float face = smoothstep(0.80, 0.66, slope.y + (c.r - 0.5) * 0.16) * smoothstep(3.0, 7.0, vInl.y + vWp.y * 0.12);
    float crag = smoothstep(0.86, 0.72, slope.y + (b.g - 0.5) * 0.24) * smoothstep(30.0, 80.0, vWp.y) * (1.0 - TROPIC * 0.6);
    // rock faces: crooked beds of different thickness, joints that stop at a bed, and grass wherever there is a ledge
    vec3 rock = vec3(0.0); vec3 un = normalize(vUpN); gDx = dFdx(vWp); gDy = dFdy(vWp); gSide = smoothstep(0.32, 0.68, un.x * un.x / (un.x * un.x + un.z * un.z + 0.0001));${low ? ' gSide = step(0.5, gSide);' : ''}
    if (max(face, crag) > 0.0) {
    vec4 w1 = wall(0.0072, 0.0095, 0.0), w2 = wall(0.031, 0.022, 0.4), w3 = ${low ? 'w2.grba' : 'wall(0.074, 0.052, 0.7)'}, wv = wall(0.030, 0.0042, 0.2);
    float lay = vWp.y + (w1.r - 0.5) * 9.0 + (w2.r - 0.5) * 1.6 + (vWp.x + vWp.z) * 0.02; vec4 bd = textureGrad(uNoise, vec2(0.31 + w1.r * 0.05, lay * 0.026), vec2(0.0, gDx.y * 0.026), vec2(0.0, gDy.y * 0.026)), bd2 = textureGrad(uNoise, vec2(0.77 + w2.r * 0.03, lay * 0.071), vec2(0.0, gDx.y * 0.071), vec2(0.0, gDy.y * 0.071));
    float bed = bd.g * 0.6 + bd2.g * 0.4, shelf = smoothstep(0.60, 0.74, bed), under = smoothstep(0.42, 0.28, bed), far = smoothstep(260.0, 900.0, dist);
    float joint = smoothstep(0.42, 0.24, wv.r + (w2.r - 0.5) * 0.3) * 0.75, hollow = smoothstep(0.52, 0.22, w1.g);   // gullies, where the water comes down
    float tone = clamp(w1.r * 0.52 + w2.r * 0.36 + (w3.r * 0.16 + w3.g * 0.07) * (1.0 - far) + shelf * 0.22 - under * 0.20 - 0.04, 0.0, 1.0);
    vec3 chalk = mix(vec3(0.72, 0.69, 0.60), vec3(0.98, 0.96, 0.90), smoothstep(0.12, 0.62, tone)); chalk = mix(chalk, vec3(0.78, 0.66, 0.44), smoothstep(0.55, 0.85, w1.b * 0.4 + w2.r * 0.7) * 0.34); // rust that ran down from the soil
    chalk = mix(chalk, vec3(0.47, 0.50, 0.48), smoothstep(0.62, 0.72, bd2.g) * smoothstep(0.35, 0.6, w2.g) * 0.34);   // lines of flint
    vec3 stone = mix(vec3(0.235, 0.205, 0.175), vec3(0.735, 0.635, 0.50), smoothstep(0.08, 0.92, tone)); stone = mix(stone, stone * vec3(0.86, 0.97, 1.08), smoothstep(0.45, 0.7, a.b)); stone = mix(stone, vec3(0.62, 0.52, 0.20), smoothstep(0.70, 0.86, w2.g + w1.b * 0.12) * 0.42); // lichen
    stone = mix(stone, mix(vec3(0.50, 0.43, 0.33), vec3(0.93, 0.85, 0.70), smoothstep(0.08, 0.9, tone)), DRY);
    vec3 redr = mix(vec3(0.33, 0.125, 0.070), vec3(0.74, 0.37, 0.205), smoothstep(0.1, 0.85, tone));
    rock = mix(mix(stone, redr, vReg.y), chalk, smoothstep(0.35, 0.65, vReg.x));
    rock *= 1.12 - joint * mix(0.46, 0.20, vReg.x); rock *= 1.0 - under * 0.16; rock *= 1.0 - hollow * 0.24;
    rock += vec3(0.035, 0.028, 0.016) * (1.0 - vReg.x); float up = smoothstep(0.0, 9.0, vWp.y), tuft = max(shelf * smoothstep(0.42, 0.62, w2.r), smoothstep(0.62, 0.8, w1.g) * smoothstep(0.40, 0.55, w2.g)) * up * mix(0.85, 0.32, smoothstep(0.3, 0.7, vReg.x)); 
    tuft = max(tuft, smoothstep(-1.5, 0.5, vWp.y - vInl.y * 0.93 + (w2.g - 0.5) * 9.0) * 0.8 * up);   // turf hangs over the edge
    rock = mix(rock, mix(grass, leafy, 0.35) * 1.1, tuft);
    rock = mix(rock, vec3(0.90, 0.88, 0.82), smoothstep(0.66, 0.76, w3.r) * shelf * 0.35 * (1.0 - vReg.x) * (1.0 - TROPIC)); // where the birds sit
    rock = mix(rock, mix(vec3(0.20, 0.19, 0.12), vec3(0.34, 0.35, 0.22), vReg.x), smoothstep(3.4, 0.6, vWp.y + (w2.g - 0.5) * 2.4) * 0.72);   // weed and wet below the tide mark
    vRelief = dent(0.0072, 0.0095, 0.0) * 1.1 + dent(0.031, 0.022, 0.4) * 0.95${low ? '' : ' + dent(0.074, 0.052, 0.7) * 0.5 * (1.0 - far) + dent(0.030, 0.0042, 0.2) * 0.9'}; }
    // beach
    vec3 sand = mix(vec3(0.60, 0.49, 0.31), vec3(0.74, 0.64, 0.44), b.g); sand = mix(sand, vec3(0.42, 0.40, 0.36), smoothstep(0.55, 0.75, a.b + vReg.x * 0.1) * 0.6 * (1.0 - TROPIC) * (1.0 - DRY * 0.7));
    sand = mix(sand, mix(vec3(0.84, 0.76, 0.58), vec3(0.95, 0.90, 0.76), b.g), TROPIC);            // coral sand
    sand = mix(sand, vec3(0.23, 0.17, 0.10) * (0.8 + b.g * 0.4) + uMud.rgb * 0.7, uMud.a * 0.82);           // the banks of a river are made of what it brought
    float bch = smoothstep(2.35 - uMud.a * 0.75, 1.55 - uMud.a * 0.7, vWp.y + (b.r - 0.5) * 1.3) * smoothstep(26.0, 12.0, vInl.x);
    vec3 col = mix(grass, rock, max(face, crag * 0.8)); col = mix(col, sand * (0.86 + fine * 0.28), bch * (1.0 - face));
    col *= mix(0.55, 1.0, smoothstep(0.0, 0.55, vWp.y + (b.r - 0.5) * 0.3));                 // wet line
    diffuseColor.rgb = col; vInRock = max(face, crag);
{ vec4 l1 = texture2D(uSlope, vWp.xz * 0.0185 + (b.rg - 0.5) * 0.05), l2 = texture2D(uSlope, vWp.xz * 0.045); vec2 g = (l1.zw - 0.5) * wood * open * 1.5 + (l2.xy - 0.5) * (0.25 + 0.7 * max(bush, wood * open)); vRelief = mix(vec3(g.x, 0.0, g.y) * (1.0 - bch), vRelief, vInRock); }`,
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
export function woodAt(x, z, moor) { const F = forestAt(x, z); return Math.max(F * (0.72 + 0.28 * noise2(x * 0.02, z * 0.02)), clamp(smooth(0.52, 0.74, noise2(x * 0.0105 + 40, z * 0.0105 + 90) * 0.72 + noise2(x * 0.04, z * 0.04) * 0.28) - moor * 0.6, 0, 1)); }

/** A palm: a bent stem and a crown of falling leaves. */
export function palm(k, h, lean, leaf, n = 9) {
  let x = 0; for (let i = 0; i < 4; i++) { // each piece ends where the next one begins, however far she leans
    const X = x + lean * (i + 1) / 10, ring = (cx, y, r) => Array.from({ length: 5 }, (_, j) => [cx + Math.cos(j * 1.2566) * r, y, Math.sin(j * 1.2566) * r]), a = ring(x, i * h / 4, 0.085 - i * 0.012), b = ring(X, (i + 1) * h / 4, 0.073 - i * 0.012);
    for (let j = 0; j < 5; j++) k.quad(a[(j + 1) % 5], a[j], b[j], b[(j + 1) % 5], i % 2 ? '#8f8068' : '#a39478', j % 2 ? -0.03 : 0.03); x = X;
  }
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + (i % 2) * 0.2, L = 0.85 + (i % 3) * 0.1, up = i % 2 ? 0.28 : 0.1, c = Math.cos(a), s = Math.sin(a), at = (t, w, y) => [x + c * L * t - s * w, h + y, s * L * t + c * w];
    const A = at(0, 0, 0), B = at(0.5, 0.13, up), B2 = at(0.5, -0.13, up), M = at(0.55, 0, up + 0.05), D = at(1, 0, up - 0.5);
    k.tri(A, M, B, leaf, 0.06); k.tri(A, B, M, leaf, -0.2); k.tri(B, M, D, leaf, 0.02); k.tri(B, D, M, leaf, -0.2); k.tri(A, B2, M, leaf, -0.04); k.tri(A, M, B2, leaf, -0.2); k.tri(B2, D, M, leaf, -0.08); k.tri(B2, M, D, leaf, -0.2);
  }
}
/**
 * The trees of a chart, about 1.6 units high before scaling. Crowns are soft lumps whose normals lean away from the middle, so a tree is lit as one round thing.
 * oak: the tree of the woods, pine: the one of the shore and the north, birch / broom / stonepine for variety, bush: what grows between.
 */
const lumps = (k, list, lo, hi, ref, level, lump = 0.24) => (level ? list : list.slice(0, 2)).forEach(([x, y, z, q, sy = 0.8], i) => { if (!level) q *= 1.12; k.puff(x, y, z, q, q * sy, q, lo, hi, { seed: i * 3 + 7, lump, seg: level ? 6 : 5, rings: level ? 4 : 3, ref }); });
const stem = (k, pts, r0, r1, c) => { const n = pts.length - 1; k.skin(pts.map(([x, y, z], i) => { const q = r0 + (r1 - r0) * (i / n); return Array.from({ length: 5 }, (_, j) => [x + Math.cos(j * 1.2566) * q, y, z + Math.sin(j * 1.2566) * q]); }), () => c, { caps: false }); };
/** Skirts of drooping boughs, one above the other. */
function spruce(k, lo, hi, level, w = 0.62, h = 2.15) {
  stem(k, [[0, -0.1, 0], [0, 0.5, 0]], 0.1, 0.08, '#5a4230'); const tiers = 3 + level, seg = level > 1 ? 12 : level ? 8 : 6;
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers, y0 = 0.28 + u * (h - 0.62), q = w * (1 - u * 0.78), y1 = y0 + (h - y0) * (t === tiers - 1 ? 1 : 0.62), row = (f, y, sag) => Array.from({ length: seg }, (_, j) => { const a = (j + t * 0.37) / seg * 6.28319, out = f * (j % 2 ? 1 : 0.70) * (0.92 + ((j * 7 + t * 3) % 5) * 0.04); return [Math.cos(a) * out, y - sag * (j % 2 ? 1 : 0.1), Math.sin(a) * out]; });
    k.skin([row(q * 0.3, y0 + 0.06, 0), row(q, y0, 0.12), row(q * 0.55, y0 + (y1 - y0) * 0.42, 0.03), row(0.012, y1, 0)], (i, j) => (i < 1 ? lo : i === 1 ? (j % 2 ? hi : lo) : hi), { caps: false });
  }
}
/** level: 2 near on a computer, 1 near on a phone or far on a computer, 0 far on a phone. */
function treeGeometries(tropic, dry, level) {
  const fine = level > 1, make = (draw) => { const k = new Kit(); draw(k); return k.geometry(); }, rock = make((k) => k.rock(0, 0.1, 0, 1, dry ? '#8f887a' : '#77726a', 4, 0.75, fine ? 1 : 0));
  const bush = (lo, hi) => make((k) => { lumps(k, fine ? [[0, 0.2, 0, 0.62, 0.7], [0.5, 0.12, 0.2, 0.42, 0.7]] : [[0, 0.2, 0, 0.66, 0.7]], lo, hi, [0, -0.3, 0], level, 0.3); });
  const palmy = (h, lean, leaf, n) => make((k) => palm(k, h, lean, leaf, n));
  if (tropic) return { // ceiba and cedar with broad crowns, a tall one that stands out of the wood, and palms by the water
    oak: make((k) => { stem(k, [[0, -0.2, 0], [0.03, 0.5, 0], [0, 1.1, 0]], 0.13, 0.07, '#8d7c64'); lumps(k, fine ? [[0, 1.35, 0, 0.62], [0.52, 1.14, 0.18, 0.46], [-0.46, 1.18, -0.24, 0.5], [0.06, 1.1, -0.52, 0.42], [-0.1, 1.08, 0.5, 0.44]] : [[0, 1.3, 0, 0.66], [0.48, 1.1, 0.24, 0.48], [-0.42, 1.12, -0.26, 0.52]], '#1f4a1f', '#6fa83c', [0, 0.7, 0], level); }),
    birch: make((k) => { stem(k, [[0, -0.2, 0], [0.02, 0.9, 0], [0, 1.75, 0]], 0.11, 0.05, '#b8ab94'); lumps(k, fine ? [[0, 1.95, 0, 0.56, 0.62], [0.42, 1.76, 0.1, 0.38, 0.62], [-0.38, 1.8, 0.16, 0.4, 0.62], [0, 1.74, -0.4, 0.36, 0.62]] : [[0, 1.9, 0, 0.62, 0.6], [0.34, 1.72, 0.1, 0.42, 0.6]], '#2c5a22', '#93bf48', [0, 1.3, 0], level); }),
    pine: palmy(2.1, 0.9, '#5a9a38', level ? 5 + level * 3 : 5), bush: bush('#24521f', '#7fb244'), rock };
  if (dry) return { // olives, cypresses, stone pines like umbrellas, and palms in the south
    oak: make((k) => { stem(k, [[0, -0.2, 0], [0.09, 0.32, 0.02], [0.02, 0.8, 0]], 0.17, 0.08, '#7b6d5a'); lumps(k, fine ? [[0.05, 1.02, 0, 0.5], [0.42, 0.88, 0.16, 0.36], [-0.36, 0.92, -0.16, 0.38], [0, 0.86, 0.42, 0.33], [0.1, 0.9, -0.4, 0.32]] : [[0, 1, 0, 0.56], [0.4, 0.86, 0.14, 0.4]], '#4c5a3a', '#b4bd8c', [0, 0.5, 0], level); }),
    pine: make((k) => { stem(k, [[0, -0.2, 0], [0, 0.25, 0]], 0.07, 0.06, '#5a4630'); const n = fine ? 9 : 6, L = [[0.12, 0.1], [0.27, 0.42], [0.3, 0.95], [0.24, 1.6], [0.13, 2.25], [0.01, 2.75]]; k.skin(L.map(([q, y], i) => Array.from({ length: n }, (_, j) => { const a = (j + i * 0.5) / n * 6.28319, f = q * (0.88 + ((j * 5 + i * 3) % 4) * 0.08); return [Math.cos(a) * f, y, Math.sin(a) * f]; })), (i) => ['#1f3420', '#29442a', '#355535', '#45683d', '#557847', '#668a50'][i], { caps: false }); }),
    birch: make((k) => { stem(k, [[0, -0.2, 0], [0.06, 0.6, 0], [0, 1.35, 0]], 0.1, 0.06, '#8a5f45'); stem(k, [[0.03, 0.9, 0], [0.42, 1.4, 0.1]], 0.05, 0.03, '#8a5f45'); lumps(k, fine ? [[0, 1.62, 0, 0.62, 0.42], [0.5, 1.5, 0.14, 0.44, 0.42], [-0.46, 1.52, -0.1, 0.46, 0.42], [0.04, 1.5, -0.48, 0.4, 0.42]] : [[0, 1.56, 0, 0.78, 0.4], [0.42, 1.48, 0.12, 0.46, 0.42]], '#2c4a24', '#7f9c48', [0, 0.9, 0], level); }),
    palm: palmy(2.1, 0.5, '#6f9440', level ? 5 + level * 3 : 5), bush: bush('#4a5a34', '#a3a868'), rock };
  return {
    oak: make((k) => { stem(k, [[0, -0.2, 0], [0.03, 0.35, 0], [0, 0.8, 0]], 0.17, 0.09, '#5b4634'); lumps(k, fine ? [[0, 1.42, 0, 0.62, 0.86], [0.46, 1.1, 0.2, 0.46], [-0.44, 1.14, -0.14, 0.48], [0.1, 1.02, -0.46, 0.42], [-0.12, 1.04, 0.46, 0.44]] : [[0, 1.36, 0, 0.66, 0.9], [0.4, 1.02, 0.22, 0.48], [-0.38, 1.04, -0.2, 0.5]], '#2c4a1c', '#93ae48', [0, 0.75, 0], level); }),
    birch: make((k) => { stem(k, [[0, -0.2, 0], [0.04, 0.6, 0], [0, 1.3, 0]], 0.07, 0.04, '#d8d2c2'); lumps(k, fine ? [[0, 1.6, 0, 0.42, 1.25], [0.2, 1.2, 0.12, 0.34, 1], [-0.2, 1.24, -0.1, 0.34, 1]] : [[0, 1.45, 0, 0.44, 1.3]], '#3f5f24', '#b8c65c', [0, 1, 0], level); }),
    pine: make((k) => spruce(k, '#1d3a26', '#5a8248', level)), bush: bush('#34501f', '#93a544'), rock };
}

/**
 * keepClear: [{ x, z, r }] where no trees or villages may stand.
 */
export function createTerrain(scene, { quality, keepClear = [] }) {
  const south = toWorld(0, 33.6).z, low = quality.level === 'low', scenery = sceneryMaterial();   // south of it grow palms, and roofs are flat
  /** Four lands: mild, dry, tropic and ice. Each has its ground and its trees, made when a ship first comes there. */
  const lands = {};
  // Local pilot zones only; broader ecology remains unchanged until reviewed.
  const pilots = ['london','matavai'].map(id => ({ id, ...toWorld(harbourById[id].lon, harbourById[id].lat) }));
  const landOf = (cx, cz) => {
    const x = (cx + .5) * SIZE, z = (cz + .5) * SIZE, g = toGeo(x,z), kind = climateOf(g.lon,g.lat);
    const pilot = pilots.find(p => Math.hypot(x-p.x,z-p.z)<460)?.id;
    const profile = pilot==='london'&&kind==='mild'?'oak':pilot==='matavai'&&kind==='tropic'?'coconut-palm':null, key=profile?kind+':'+profile:kind;
    return (lands[key] ||= makeLand(kind,profile));
  };
  function makeLand(kind, profile) {
    const tropic = kind === 'tropic', dry = kind === 'dry', ice = kind === 'ice', mat = terrainMaterial(tropic, dry, low, ice), trees = [low ? 1 : 2, low ? 0 : 1].map((level) => treeGeometries(tropic, dry, level)), base = mat.onBeforeCompile;
    // `vInRock` lets the lighting use some of the flat facets on rock; `vRelief` is the relief of beds, gullies and treetops
    mat.onBeforeCompile = (sh) => { base(sh); sh.fragmentShader = sh.fragmentShader.replace('vec3 gN;', 'vec3 gN; float vInRock = 0.0;').replace('#include <normal_fragment_maps>', `normal = normalize(mix(normal, (viewMatrix * vec4(gN, 0.0)).xyz, vInRock * 0.28));
normal = normalize(normal - (viewMatrix * vec4(vRelief, 0.0)).xyz);`); };
    if (profile) {
      const slot = profile==='oak'?'oak':'pine';
      // Terrain scales normalized meshes up by 2–3.7; use only the very
      // distant recipe for repeated forest, preserving the original count.
      for (const level of trees) { level[slot].dispose(); level[slot] = plantGeometry(profile, 3, 19, profile==='oak'?1.9:2.55); }
    }
    return { tropic, dry, ice, mat, trees };
  }
  const chunks = new Map(), LODS = low ? [[430, 10], [1000, 20], [2300, 40]] : [[470, 5], [950, 10], [2500, 20]];
  const queue = []; let lastKey = '';
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const clear = (x, z, pad = 0) => { for (const k of keepClear) if ((x - k.x) ** 2 + (z - k.z) ** 2 < (k.r + pad) ** 2) return false; return true; };

  function plant(ch) {
    const { tropic, dry, ice, trees } = ch.land;
    const r = rng(Math.imul(ch.cx, 73856093) ^ Math.imul(ch.cz, 19349663)), X0 = ch.cx * SIZE, Z0 = ch.cz * SIZE, lists = { oak: [], pine: [], birch: [], palm: [], bush: [], rock: [] };
    const group = new THREE.Group(), tries = ice ? 0 : low ? (tropic ? 1500 : 800) : 2200, wild = forestAt(X0 + SIZE / 2, Z0 + SIZE / 2) > 0.2, cap = (low ? 130 : 400) * (wild ? 3 : 1);
    // villages first so that trees keep out of them
    const vill = [], kit = new Kit();
    for (let t = 0; t < 14 && !ice && vill.length < 2; t++) {
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = -shoreDist(x, z); if (d < 13 || d > 95 || !clear(x, z, 60)) continue;
      const h = groundHeight(x, z, d); if (h > 26 || Math.abs(groundHeight(x + 12, z) - h) > 3.2 || Math.abs(groundHeight(x, z + 12) - h) > 3.2) continue;
      if (tropic && r() < 0.45) continue; vill.push({ x, z, r: 24 }); const here = worldAt(x).id === 'indies' && !tropic ? camp : tropic ? hamlet : dry ? casale : village; here(kit, x, z, r);
    }
    const bushAt = (x, z, d, rg) => { if (cliffAt(x, z, rg) > 4 && d < 10) return; const y = groundHeight(x, z, d); if (y < 1.8 || y > 150 || !clear(x, z) || vill.some((v) => (v.x - x) ** 2 + (v.z - z) ** 2 < v.r * v.r)) return; lists.bush.push([x, y - 0.12, z, 0.9 + r() * r() * 1.3, r()]); };
    for (let t = 0; t < tries * (wild ? 1.5 : 1) && lists.oak.length + lists.pine.length + lists.birch.length + lists.palm.length < cap; t++) {
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = -shoreDist(x, z); if (d < (wild ? 6.5 : 9) || d > 300 || (wild && d > 60 && r() < 0.62)) continue;
      const rg = region(x, z), moor = rg.moor, wood = woodAt(x, z, moor), north = !dry && z < -1200, warm = dry && z > south; if (r() > (tropic ? 0.5 : dry ? 0.09 : 0.055) + wood * 1.1 - moor * (tropic ? 0.2 : 0.03)) { if (lists.bush.length < cap * (low ? 0.3 : 0.5) && d < 170 && r() < 0.3) bushAt(x, z, d, rg); continue; }
      const cl = cliffAt(x, z, rg); if (cl > 4 && d < 11) continue;
      const y = groundHeight(x, z, d); if (y < 1.6 || y > 120 || !clear(x, z) || vill.some((v) => (v.x - x) ** 2 + (v.z - z) ** 2 < v.r * v.r)) continue;
      if (warm && (d < 40 || r() < 0.5)) { lists.palm.push([x, y - 0.3, z, 2 + r() * 1.5, r()]); continue; }
      (r() < (dry ? 0.3 : tropic ? (d < 34 ? 0.85 : 0.22) : north ? 0.6 : 0.12) ? lists.pine : r() < (north || tropic ? 0.3 : 0.2) ? lists.birch : lists.oak).push([x, y - 0.3, z, 2 + r() * 1.7, r()]);
    }
    for (let t = 0; t < 700 && lists.rock.length < (low ? 24 : 70); t++) {                  // fallen rocks under cliffs
      const x = X0 + r() * SIZE, z = Z0 + r() * SIZE, d = shoreDist(x, z); if (d < (ice ? 0 : -4) || d > (ice ? 10 : 4.5)) continue;
      const rg = region(x, z), c = cliffAt(x, z, rg); if (c < 9) continue; const chalk = rg.chalk, red = rg.red; if (ice) { lists.rock.push([x, -0.3, z, 0.4 + r() * r() * 2.6, r(), r() < 0.5 ? '#cfe3ec' : '#a9cfdf']); continue; }   // ice that broke off
      lists.rock.push([x, -0.35, z, 0.5 + r() * r() * 2.3, r(), chalk > 0.5 ? '#cfcbbd' : red > 0.5 ? '#7a4630' : '#5e574c']);
    }
    for (const [name, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const im = new THREE.InstancedMesh(trees[ch.lod][name], scenery, list.length);
      list.forEach((q, i) => { M.compose(P.set(q[0] - X0, q[1], q[2] - Z0), Q.setFromAxisAngle(UP, q[4] * 6.28), S.set(q[3] * (0.85 + q[4] * 0.3), q[3], q[3])); im.setMatrixAt(i, M); im.setColorAt(i, name === 'rock' ? C.set(q[5]).multiplyScalar(2.1) : C.setRGB(0.80 + (q[4] * 13 % 1) * 0.55, 0.88 + q[4] * 0.3, 0.72 + (q[4] * 7 % 1) * 0.36)); });
      im.computeBoundingSphere(); im.userData.kind = name; im.userData.tree = name !== 'rock' && name !== 'bush'; group.add(im);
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
  /** What stands on the cool and the dry shores of America: domes of bark and tents of hide in the woods and on the plains, and flat houses of mud where it never rains. */
  function camp(kit, x, z, r) {
    const g = toGeo(x, z), mud = pacific(g.lon, g.lat) && g.lat < 0 && g.lat > -33, tents = !mud && r() < 0.4, n = 5 + (r() * 5 | 0), a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 6.28 + r() * 0.4, q = (mud ? 4 : 7) + r() * 7, hx = x + Math.cos(a) * q, hz = z + Math.sin(a) * q; if (-shoreDist(hx, hz) < 8) continue;
      kit.at(hx, groundHeight(hx, hz), hz, a + 1.57 + (r() - 0.5) * 0.4);
      if (mud) { hut(kit, 'flat', 3 + r() * 1.6, 1.8 + r() * 0.7, 2.8 + r(), ['#cfa878', '#c29a6a', '#dbb88a'][r() * 3 | 0], '#b08a5c'); continue; }
      if (tents) { kit.spire(0, -0.6, 0, 1.7, 4.2, r() < 0.5 ? '#d9cba8' : '#c4a988', 9); for (let j = 0; j < 3; j++) kit.box(Math.cos(j * 2.1) * 0.16, 3.2, Math.sin(j * 2.1) * 0.16, 0.07, 0.9, 0.07, '#5a4432'); kit.box(0, 0, 1.36, 0.7, 1.2, 0.3, '#3d2c1c'); continue; }
      const c = ['#a48a62', '#94784f', '#b09468'][r() * 3 | 0]; kit.cyl(0, -0.8, 0, 2, 1.8, 1.9, c, 10, false); kit.cyl(0, 1.1, 0, 1.8, 0.5, 1.0, c, 10); kit.box(0, 0, 1.75, 0.8, 1.3, 0.3, '#3d2c1c');
    }
  }
  /** White or yellow houses close together, as there is not much shade: tiled in the north, flat in the south. */
  function casale(kit, x, z, r) {
    const flat = z > south || (z > south * 0.8 && r() < 0.5), n = 7 + (r() * 7 | 0), a0 = r() * 6.28, wall = ['#efe6d2', '#e2d2ae', '#d9bf94', '#f4eee0'];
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
    ch.land ||= landOf(ch.cx, ch.cz); ch.mesh = new THREE.Mesh(g, ch.land.mat); ch.mesh.position.set(ch.cx * SIZE, 0, ch.cz * SIZE); ch.mesh.matrixAutoUpdate = false; ch.mesh.updateMatrix(); scene.add(ch.mesh);
    if (lod <= 1 && !ch.green) { ch.green = plant(ch); scene.add(ch.green); }
    if (ch.green) { ch.green.visible = lod <= 1; if (lod <= 1) for (const o of ch.green.children) if (o.isInstancedMesh) o.geometry = ch.land.trees[lod][o.userData.kind]; }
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
