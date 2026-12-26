/**
 * Shared light, sky and fog. Every material in the sea scene goes through seaMaterial(),
 * so distant things fade into exactly the colour the sky has behind them.
 */
import * as THREE from 'three';
import { rng } from './noise.js';

export const U = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(0.3, 0.6, 0.4) },        // direction of the sun, may be below the horizon
  uKey: { value: new THREE.Vector3(0.3, 0.6, 0.4) },        // direction of the light in use: sun or moon
  uKeyCol: { value: new THREE.Color(1, 1, 1) },
  uZenith: { value: new THREE.Color(0.1, 0.3, 0.7) },
  uHorizon: { value: new THREE.Color(0.6, 0.8, 0.9) },
  uGlow: { value: new THREE.Color(0, 0, 0) },
  uAmb: { value: new THREE.Color(0.3, 0.35, 0.4) },
  uFogK: { value: 0.0008 },
  uNight: { value: 0 },
  uFlash: { value: 0 },
  uNoise: { value: null },
  uSlope: { value: null },
  uMud: { value: new THREE.Vector4(0.1, 0.08, 0.05, 0) },  // the water of the river that the ship is on, and how far she is into it
};

/** Tileable RGBA noise: R smooth fbm, G fine fbm, B cellular-ish, A white. */
export function noiseTexture(size = 256) {
  const r = rng(7), data = new Uint8Array(size * size * 4);
  const layer = (freq, oct, gain) => {
    const out = new Float32Array(size * size); let amp = 1, sum = 0;
    for (let o = 0; o < oct; o++, freq *= 2, amp *= gain) {
      const g = new Float32Array(freq * freq).map(() => r()); sum += amp;
      for (let y = 0; y < size; y++) {
        const v = y / size * freq, j = v | 0, b0 = v - j, b = b0 * b0 * (3 - 2 * b0), j1 = (j + 1) % freq;
        for (let x = 0; x < size; x++) {
          const u = x / size * freq, i = u | 0, a0 = u - i, a = a0 * a0 * (3 - 2 * a0), i1 = (i + 1) % freq;
          out[y * size + x] += amp * ((g[j * freq + i] * (1 - a) + g[j * freq + i1] * a) * (1 - b) + (g[j1 * freq + i] * (1 - a) + g[j1 * freq + i1] * a) * b);
        }
      }
    }
    let lo = 9, hi = -9; for (const v of out) { const q = v / sum; if (q < lo) lo = q; if (q > hi) hi = q; }
    return out.map((v) => (v / sum - lo) / (hi - lo));
  };
  const A = layer(4, 6, 0.55), B = layer(16, 4, 0.6);
  // cellular: distance to nearest feature point, wrapped
  const cells = 14, px = [], C = new Float32Array(size * size);
  for (let i = 0; i < cells * cells; i++) px.push([r(), r()]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * cells, v = y / size * cells, i = u | 0, j = v | 0; let m1 = 9, m2 = 9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const p = px[((j + dj + cells) % cells) * cells + (i + di + cells) % cells];
      const d = Math.hypot(i + di + p[0] - u, j + dj + p[1] - v);
      if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d;
    }
    C[y * size + x] = Math.min(1, (m2 - m1) * 1.3);
  }
  for (let k = 0; k < size * size; k++) { data[k * 4] = A[k] * 255; data[k * 4 + 1] = B[k] * 255; data[k * 4 + 2] = C[k] * 255; data[k * 4 + 3] = r() * 255; }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** How steep the noise is: across and up for its R channel in RG, for its B channel in BA. Relief from this has no blocks in it, unlike screen derivatives. */
export function slopeTexture(noise) {
  const { data, width: n } = noise.image, out = new Uint8Array(n * n * 4), G = new Float32Array(n * n * 4), at = (x, y, c) => data[(((y + n) % n) * n + (x + n) % n) * 4 + c];
  for (const [c, o, s] of [[0, 0, 2], [2, 2, 1]]) {
    let sum = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4 + o; G[k] = at(x + s, y, c) - at(x - s, y, c); G[k + 1] = at(x, y + s, c) - at(x, y - s, c); sum += G[k] ** 2 + G[k + 1] ** 2; }
    const m = 127 / (Math.sqrt(sum / (2 * n * n)) * 2.6); for (let k = o; k < n * n * 4; k += 4) for (const q of [k, k + 1]) out[q] = Math.max(0, Math.min(255, 127.5 + G[q] * m));
  }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

let ripples = null;
/** Tileable ripple slopes in RG, for the sea and the rivers. Made once. */
export function rippleTexture(size = 256) {
  if (ripples) return ripples;
  const r = rng(31), h = new Float32Array(size * size), W = [];
  for (let i = 0; i < 70; i++) {
    const m = 3 + r() * r() * 26, a = -0.6 + (r() - 0.5) * 3.2; const kx = Math.round(Math.cos(a) * m), ky = Math.round(Math.sin(a) * m);
    if (kx || ky) W.push([kx, ky, r() * 6.28, 1 / Math.pow(Math.hypot(kx, ky), 1.15)]);
  }
  for (const [kx, ky, p, a] of W) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const s = Math.sin((kx * x + ky * y) / size * Math.PI + p); h[y * size + x] -= a * Math.abs(s) * 1.6;
  }
  const d = new Uint8Array(size * size * 4); let mx = 0; const G = new Float32Array(size * size * 2);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const k = y * size + x, a = h[y * size + (x + 1) % size] - h[y * size + (x + size - 1) % size], b = h[((y + 1) % size) * size + x] - h[((y + size - 1) % size) * size + x];
    G[k * 2] = a; G[k * 2 + 1] = b; mx += a * a + b * b;
  }
  mx = Math.sqrt(mx / (2 * size * size)) * 3.2; const q8 = (v) => Math.max(0, Math.min(255, 127.5 + v / mx * 127));
  for (let k = 0; k < size * size; k++) { d[k * 4] = q8(G[k * 2]); d[k * 4 + 1] = q8(G[k * 2 + 1]); d[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return ripples = t;
}

export const SKY_GLSL = /* glsl */`
uniform float uTime; uniform vec3 uSun; uniform vec3 uKey; uniform vec3 uKeyCol; uniform vec3 uZenith; uniform vec3 uHorizon;
uniform vec3 uGlow; uniform vec3 uAmb; uniform float uFogK; uniform float uNight; uniform float uFlash; uniform sampler2D uNoise; uniform sampler2D uSlope; uniform vec4 uMud;
vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0);
  vec3 c = mix(uHorizon, uZenith, 1.0 - exp(-h * 3.2));
  float mu = max(dot(d, uSun), 0.0);
  float low = exp(-h * 4.0);
  c += uGlow * (pow(mu, 5.0) * 0.55 * low + pow(mu, 40.0) * 0.6);
  return c + uFlash * vec3(0.55, 0.6, 0.75);
}
vec3 seaFog(vec3 col, vec3 toPoint) {
  float dist = length(toPoint);
  vec3 d = toPoint / max(dist, 0.001);
  float f = dist * uFogK; f = 1.0 - exp(-f * f);
  return mix(col, skyBase(normalize(vec3(d.x, max(d.y, 0.0) * 0.6, d.z))), f);
}
`;

/**
 * Adds the shared fog to a built-in material, plus optional GLSL hooks:
 *   vHead, vBegin (after begin_vertex, may change `transformed`), vNormal (after beginnormal_vertex),
 *   fHead, fColor (after the diffuse colour is known, may change `diffuseColor`), fEmissive (may change totalEmissiveRadiance),
 *   uniforms, key
 */
export function seaMaterial(mat, h = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, h.uniforms || {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vToPoint;\n${h.vHead || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${h.vNormal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${h.vBegin || ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvToPoint = transpose(mat3(viewMatrix)) * mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vToPoint;\n${SKY_GLSL}\n${h.fHead || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${h.fColor || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${h.fEmissive || ''}`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = seaFog(gl_FragColor.rgb, vToPoint);');
  };
  mat.customProgramCacheKey = () => `sea-${h.key || 'plain'}`;
  return mat;
}
/** Vertex-coloured scenery: colour attribute rgb, glow attribute = lit at night (windows, beacons). */
export function sceneryMaterial(opts = {}) {
  return seaMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, side: opts.side ?? THREE.FrontSide }), {
    key: 'scenery',
    vHead: 'attribute float glow; varying float vGlow; varying vec3 vLp;', vBegin: 'vGlow = glow; vLp = position;',
    fHead: 'varying float vGlow; varying vec3 vLp;',
    // a brush over everything, so that no wall, leaf or stone is one flat colour
    fColor: 'vec3 br = texture2D(uNoise, vLp.xz * 0.061 + vLp.yy * vec2(0.047, 0.083)).rgb; diffuseColor.rgb *= 0.80 + 0.26 * br.r + 0.16 * br.g;',
    fEmissive: 'totalEmissiveRadiance += vGlow * (0.06 + uNight) * vec3(1.6, 0.85, 0.3);',
  });
}
