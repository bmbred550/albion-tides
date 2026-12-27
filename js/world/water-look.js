/** How water looks, for the sea (water.js) and for the harbour of every town (city/env.js): the baked maps, the light on the surface, the foam. The numbers are in water-numbers.js. */
import * as THREE from 'three';
import { rippleTexture, noiseTexture, U } from './shade.js';
import { LAYERS } from './water-numbers.js';

/* ------------------------------------------------------------------- maps */
let maps = null;
/** The maps baked by tools/blender/water_lookdev.py. Until they are there, and if they never come, the game's own ripples stand in. */
export function waterMaps() {
  if (maps) return maps;
  U.uNoise.value ||= noiseTexture(256);
  maps = { uRipple: { value: rippleTexture() }, uShort: { value: rippleTexture() }, uFoamMap: { value: U.uNoise.value }, ready: Promise.resolve() };
  if (typeof document === 'undefined') return maps;
  const loader = new THREE.TextureLoader(), get = (key, file) => new Promise((done) => loader.load(`./art/water/${file}.webp`, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; maps[key].value = t; done();
  }, undefined, () => { console.warn(`[water] ${file} is missing`); done(); }));
  maps.ready = Promise.all([get('uRipple', 'ripple'), get('uShort', 'chop'), get('uFoamMap', 'foam')]);
  return maps;
}

/* ------------------------------------------------------------------- glsl */
/** p: place minus the origin of the layers. Slopes come back as minus the gradient, so that vec3(g.x, 1, g.y) is the normal. */
export const WATER_GLSL = /* glsl */`
uniform sampler2D uRipple, uShort, uFoamMap; uniform vec4 uLayer[${LAYERS.length}]; uniform float uPix, uRippleK, uShortK;
vec2 laid(vec2 p, vec4 l) { return vec2(dot(p, l.xy), dot(p, vec2(-l.y, l.x))) + l.zw; }
vec2 slopeOf(vec2 t, vec4 l) { vec2 u = normalize(l.xy), s = (t - 0.5) * 6.8; return -(u * s.x + vec2(-u.y, u.x) * s.y); }
/** Small waves. rough gathers the steepness of all that is too fine to be seen from here; bump is the height of the short waves, -1 to 1. */
vec2 smallWaves(vec2 p, float foot, float k, inout float rough, out float bump) {
  vec2 g = vec2(0.0); vec4 t; float q, a;
  t = texture2D(uRipple, laid(p, uLayer[0])); a = uRippleK * k * 0.72; q = 1.0 / (1.0 + foot * foot * 5.0); g += slopeOf(t.xy, uLayer[0]) * a; rough += a * a * (1.0 - q);
  t = texture2D(uShort, laid(p, uLayer[1])); a = uShortK * k * 0.78; q = 1.0 / (1.0 + foot * foot * 0.09); g += slopeOf(t.xy, uLayer[1]) * a; rough += a * a * (1.0 - q); bump = t.z * 2.0 - 1.0;
  #if MAPS > 2
  t = texture2D(uRipple, laid(p, uLayer[2])); a = uRippleK * k * 0.66; q = 1.0 / (1.0 + foot * foot * 0.9); g += slopeOf(t.xy, uLayer[2]) * a; rough += a * a * (1.0 - q);
  #endif
  #if MAPS > 2
  if (foot < 0.12) { t = texture2D(uRipple, laid(p, uLayer[0]).yx * 3.0); a = uRippleK * k * 0.44 * smoothstep(0.12, 0.03, foot); g += slopeOf(t.yx, vec4(uLayer[0].xy, 0.0, 0.0)) * a; }     // the finest, only close by. Whole multiples only: a layer's offset jumps by one now and then
  #endif
  #if MAPS > 3
  t = texture2D(uShort, laid(p, uLayer[3])); a = uShortK * k * 0.55; q = 1.0 / (1.0 + foot * foot * 0.014); g += slopeOf(t.xy, uLayer[3]) * a; rough += a * a * (1.0 - q); bump = bump * 0.7 + (t.z * 2.0 - 1.0) * 0.5;
  #endif
  return g;
}
/** Mirror of a rough surface, seen from afar as well as near (after Bruneton, Neyret and Holzschuch 2010). */
float waterMirror(float nv, float rough) { float s = sqrt(rough); return 0.02 + 0.98 * pow(1.0 - nv, 5.0 * exp(-2.69 * s)) / (1.0 + 22.7 * s * sqrt(s)); }
/** Light of a lamp or the sun on the water: how many of the little facets here have the slope that throws it into the eye. Near, single sparks; far, one broken path. */
float glint(vec2 g, vec3 V, vec3 L, float var) { vec3 H = normalize(V + L); vec2 d = H.xz / max(H.y, 0.02) - g; float f = 0.02 + 0.98 * pow(1.0 - max(dot(V, H), 0.0), 5.0); float x = f * exp(-dot(d, d) / (2.0 * var)) / (var * 25.0 * max(V.y, 0.06) * H.y * H.y * H.y * H.y + 1e-5); return x / (1.0 + x * 0.16); }
/** Foam that thins out goes over from a white blanket into a net and then into threads. much: 0 to 1. */
float foamAt(vec2 p, float much, float foot) {
  vec2 u = laid(p, uLayer[4]); vec4 t = texture2D(uFoamMap, u), s = texture2D(uFoamMap, u.yx * 4.0 + 0.31); float net = t.r * 0.62 + s.r * 0.38;
  net = mix(net, 0.5, smoothstep(0.8, 4.0, foot) * 0.7); float low = 0.86 - much * 0.86, f = smoothstep(low, low + 0.42, net);
  return f * (0.42 + 0.58 * f) * mix(0.5 + 0.5 * s.g * (0.6 + 0.6 * t.r), 0.74, smoothstep(0.04, 0.4, foot));
}
`;
