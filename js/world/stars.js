/**
 * The night as it is drawn over the sea and over the towns: 3,249 real stars, the planets, the Milky Way and the moon with its phase.
 * Where they stand comes from heavens.js; the domes (sky.js, city/env.js) take HEAVENS_GLSL and the uniforms in H.
 */
import * as THREE from 'three';
import { STARS64 } from './stars-data.js';
import { NEW_STAR } from './heavens.js';
import { CLOUD_GLSL } from '../gfx/style.js';
import { smooth, clamp } from './noise.js';

/** uDeep: how dark the sky is for faint things, 0..1. uSky: from the scene to the Milky Way's own frame. uMoonUp: north on the moon's face. */
export const H = {
  uMoon: { value: new THREE.Vector3(0, -1, 0) }, uSunTrue: { value: new THREE.Vector3(0, 1, 0) }, uMoonUp: { value: new THREE.Vector3(0, 1, 0) }, uEclipse: { value: 0 },
  uDeep: { value: 0 }, uSky: { value: new THREE.Matrix3() }, uEq: { value: new THREE.Matrix3() }, uFaint: { value: -9 },
};
// Rows: towards the heart of the Milky Way, along it, and its pole (equator of 2000)
const GALAXY = new THREE.Matrix3().set(-0.0548756, -0.8734371, -0.4838350, 0.4941094, -0.4448296, 0.7469822, -0.8676661, -0.1980764, 0.4559838);
export const HEAVENS_GLSL = /* glsl */`
  uniform vec3 uMoon, uSunTrue, uMoonUp; uniform float uEclipse, uDeep; uniform mat3 uSky;
  vec3 milkyWay(vec3 d) {
    vec3 g = uSky * d; float b = g.z, core = 0.5 + 0.5 * g.x / max(0.2, length(g.xy));
    if (abs(b) > 0.5) return vec3(0.0);
    vec2 q = vec2(atan(g.y, g.x) / 6.28319, asin(b) / 6.28319);                                        // whole numbers of tiles go round it, so there is no seam
    float n = textureLod(uNoise, q * 5.0, 0.0).r, m = textureLod(uNoise, q * 9.0 + 0.3, 0.0).r, w = mix(0.10, 0.19, core * core) * (0.75 + 0.5 * m);
    float band = exp(-b * b / (w * w)) * (0.15 + 1.2 * n * n + 0.35 * m) * (0.35 + 0.9 * core * core);
    band *= 1.0 - 0.75 * exp(-pow((b - 0.02 + (n - 0.5) * 0.10) / 0.035, 2.0)) * smoothstep(0.30, 0.62, m) * smoothstep(0.35, 0.8, core);   // the dark lane
    return vec3(0.62, 0.70, 0.95) * band * uDeep * 0.13;
  }
  /** The face of the moon and its light on the air, to be added to the sky behind it. size: its radius, drawn larger than life. dark: how far the night has come. */
  vec3 moonLight(vec3 d, vec3 sky, float size, float dark) {
    float mm = dot(d, uMoon); if (mm < 0.9) return vec3(0.0);
    float lit = 0.5 - 0.5 * dot(uMoon, uSunTrue); vec3 c = vec3(0.16, 0.20, 0.30) * pow(mm, 260.0) * dark * lit * lit * (1.0 - 0.8 * uEclipse);
    vec3 side = normalize(cross(uMoonUp, -uMoon)), top = cross(-uMoon, side); vec2 q = vec2(dot(d, side), dot(d, top)) / size; float r = dot(q, q);
    if (r < 1.0) {
      vec3 n = side * q.x + top * q.y - uMoon * sqrt(1.0 - r); float day = smoothstep(-0.04, 0.16, dot(n, uSunTrue));
      // the seas of the moon, west to east
      float s = smoothstep(0.50, 0.12, length((q - vec2(0.52, 0.05)) * vec2(1.1, 0.8))) + smoothstep(0.36, 0.10, length(q - vec2(0.30, 0.52))) + smoothstep(0.24, 0.10, length(q - vec2(-0.30, 0.30))) + smoothstep(0.24, 0.10, length(q - vec2(-0.62, 0.30)))
        + smoothstep(0.17, 0.06, length(q - vec2(-0.86, 0.29))) + smoothstep(0.26, 0.08, length(q - vec2(-0.72, -0.03))) + smoothstep(0.22, 0.08, length(q - vec2(-0.52, 0.12))) + smoothstep(0.22, 0.06, length(q - vec2(0.42, -0.36))) + smoothstep(0.20, 0.06, length(q - vec2(0.10, -0.32)));
      vec3 face = vec3(1.08, 1.04, 0.92) * (1.0 - 0.42 * min(1.0, s)) * (0.92 + 0.16 * texture2D(uNoise, q * 0.35).r);
      face = mix(face, vec3(0.40, 0.11, 0.045) * (0.8 + 0.4 * r), uEclipse);
      c += (face * day * mix(0.5, 0.86, dark) + vec3(0.030, 0.036, 0.05) * dark - sky * 0.75 * dark) * smoothstep(1.0, 0.94, r);
    }
    return c;
  }`;

/** How large the moon is drawn. The real one would be four pixels wide. */
export const MOON = 0.032;
const EXTRA = 6, colour = (bv, c) => { const k = clamp((bv + 0.3) / 1.9, 0, 1); return c.setRGB(0.72 + 0.34 * k, 0.84 + 0.12 * k - 0.22 * k * k, 1.12 - 0.62 * k); };
let shared = null;
function geometry() {
  if (shared) return shared;
  const raw = Uint8Array.from(atob(STARS64), (c) => c.charCodeAt(0)), v = new DataView(raw.buffer), n = raw.length / 6, P = new Float32Array((n + EXTRA) * 3), C = new Float32Array((n + EXTRA) * 3), G = new Float32Array(n + EXTRA).fill(99), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const ra = v.getUint16(i * 6, true) / 65536 * Math.PI * 2, dec = v.getInt16(i * 6 + 2, true) / 32767 * Math.PI / 2, k = i + EXTRA;
    P.set([Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)], k * 3); colour(raw[i * 6 + 5] / 85 - 0.5, c).toArray(C, k * 3); G[k] = raw[i * 6 + 4] / 30 - 2;
  }
  return (shared = { P, C, G });
}

/** noise, time: uniforms of the scene. lift: brightness against its exposure. */
export function createStars(scene, { noise, time, order, lift = 1 }) {
  const { P, C, G } = geometry(), g = new THREE.BufferGeometry(), mag = new THREE.BufferAttribute(G.slice(), 1), pos = new THREE.BufferAttribute(P.slice(), 3), col = new THREE.BufferAttribute(C.slice(), 3), c = new THREE.Color();
  g.setAttribute('position', pos); g.setAttribute('tint', col); g.setAttribute('mag', mag);
  const un = { uNoise: noise, uTime: time, uEq: H.uEq, uFaint: H.uFaint, uMoon: H.uMoon, uCover: { value: 0.4 }, uVeil: { value: 0 }, uPx: { value: 1 }, uLift: { value: lift } };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: un,
    vertexShader: /* glsl */`attribute float mag; attribute vec3 tint; uniform mat3 uEq; uniform float uFaint, uCover, uVeil, uPx, uTime; uniform vec3 uMoon; uniform sampler2D uNoise; varying vec3 vC; ${CLOUD_GLSL}
      void main() {
        vec3 d = uEq * position; float low = max(d.y, 0.02), m = mag + 0.22 / low - 0.22, seen = smoothstep(0.0, 1.6, uFaint - m);           // the air near the horizon dims them
        if (d.y < 0.0 || seen <= 0.0 || dot(d, uMoon) > ${Math.cos(MOON).toFixed(5)}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec3(0.0); return; }
        float cl = clouds(d, vec2(1.0, 0.0), 0.5, uCover).x, power = pow(10.0, -0.4 * (m - 1.5)), size = 1.7 + 2.3 * pow(power, 0.42);
        float wink = 1.0 + (0.10 + 0.30 * smoothstep(0.7, 0.05, d.y)) * sin(uTime * (3.0 + fract(position.x * 91.7) * 5.0) + position.y * 700.0);
        vC = tint * seen * wink * min(1.7, 0.42 + 0.75 * pow(power, 0.40)) * smoothstep(0.0, 0.07, d.y) * (1.0 - min(1.0, cl * 1.25)) * (1.0 - uVeil);
        gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * d, 1.0); gl_Position.z = gl_Position.w * 0.99999; gl_PointSize = min(16.0, size * uPx);
      }`,
    fragmentShader: /* glsl */`varying vec3 vC; uniform float uLift; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * uLift * (smoothstep(0.75, 0.15, r) + 0.25 * smoothstep(1.0, 0.0, r)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  points.name = 'stars'; points.frustumCulled = false; points.renderOrder = order; scene.add(points);
  const size = new THREE.Vector2(); points.onBeforeRender = (r) => { r.getDrawingBufferSize(size); un.uPx.value = clamp(Math.min(size.x, size.y * 1.2) / 620, 0.9, 2.4); };
  const wander = new Map(); let placed = 1e9;
  return {
    points,
    /** sky: from heavens(). cover, veil: clouds, and what fog or rain hides. Returns how much the moon lights the world, 0..1. */
    update(sky, now, cover = 0.4, veil = 0) {
      const s = sky.sun[1], up = smooth(-0.02, 0.22, sky.moon[1]) * sky.lit * sky.lit * (1 - 0.85 * sky.eclipse), night = smooth(-0.05, -0.3, s);
      H.uSunTrue.value.fromArray(sky.sun); H.uMoon.value.fromArray(sky.moon); H.uEclipse.value = sky.eclipse;
      H.uMoonUp.value.fromArray(sky.pole).addScaledVector(H.uMoon.value, -H.uMoon.value.dot(H.uMoonUp.value)).normalize();
      // Venus shows at sunset, the first stars half an hour later, and the faint ones when the last light has gone; a full moon drowns them again
      H.uFaint.value = (s > -0.1 ? -4.5 + 5.5 * smooth(0.02, -0.1, s) : 1 + 4.9 * smooth(-0.1, -0.29, s)) - 1.7 * up * night; H.uDeep.value = smooth(-0.2, -0.31, s) * (1 - 0.85 * up);
      const m = sky.eq; H.uEq.value.set(...m[0], ...m[1], ...m[2]); H.uSky.value.copy(H.uEq.value).transpose().premultiply(GALAXY);
      un.uCover.value = cover; un.uVeil.value = veil; points.visible = s < 0.04 && veil < 0.98;
      if (Math.abs(now - placed) > 0.1) {
        placed = now; let i = 0; for (const p of [...sky.planets, { ...NEW_STAR, mag: sky.nova }]) { pos.setXYZ(i, ...p.eq); mag.setX(i, p.mag); if (!wander.has(i)) { wander.set(i, 1); colour(p.bv, c); col.setXYZ(i, c.r, c.g, c.b); col.needsUpdate = true; } i++; }
        pos.needsUpdate = mag.needsUpdate = true;
      }
      return up;
    },
  };
}
