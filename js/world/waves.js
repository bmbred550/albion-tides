/**
 * The waves: one state, read by the shader (WAVE_GLSL) and by every hull and bird that asks waveHeight().
 *
 * Four trains of Gerstner waves follow the wind, the long ones slowly and the short ones at once. A train is kept as a phase at an origin
 * near the ship, not as a function of world place and time: so its direction can turn without the sea sliding away under her, and the
 * numbers stay small enough for the half-precise arithmetic of phones, however far from London she is.
 */
import { shoreDist } from './coast.js';
import { smooth } from './noise.js';

const TAU = Math.PI * 2, G = 9.81;
// L length in metres, a height at waveHeight 1, off angle to the wind, lag seconds that it takes to follow the wind
export const TRAINS = [
  { L: 88, a: 0.54, off: -0.34, lag: 90 }, { L: 49, a: 0.34, off: 0.27, lag: 45 }, { L: 26, a: 0.2, off: -0.66, lag: 20 }, { L: 14.6, a: 0.095, off: 0.55, lag: 10 },
].map((w) => ({ ...w, k: TAU / w.L, w: Math.sqrt(G * TAU / w.L) }));
const GROUP = { k: TAU / 410, w: TAU / 410 * 5.2, deep: 0.24 };      // waves come in sets: a slow swell of the height itself

/** swell: how much higher the two long trains go than the short ones. amp: waveHeight, 1 is a fresh breeze. chop: how far the crests lean into points. used: trains in use, fewer on slow phones. */
export const wave = { amp: 1, swell: 1, chop: 1.2, used: 4, x: 0, z: 0, t: 0, set: 0, setDir: 0.9, trains: TRAINS.map((w, i) => ({ dir: 0.9 + w.off, ph: i * 1.7, on: 1 })) };

const wrap = (a) => a - TAU * Math.floor(a / TAU), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ex = (d) => Math.sin(d), ez = (d) => -Math.cos(d);              // compass radians, as everywhere in the game

/** Moves the waves on by dt. wind: { dir } towards which it blows. x, z: where the ship is. snap: at once, behind the loading veil. */
export function advanceWaves(dt, t, dir, x, z, snap = false) {
  const far = Math.hypot(x - wave.x, z - wave.z), dx = x - wave.x, dz = z - wave.z, move = far > 48;
  TRAINS.forEach((w, i) => {
    const s = wave.trains[i];
    if (move) s.ph -= w.k * (ex(s.dir) * dx + ez(s.dir) * dz);
    s.dir += turn(dir + w.off - s.dir) * (snap ? 1 : 1 - Math.exp(-dt / w.lag)); s.ph = wrap(s.ph + w.w * dt);
    s.on += ((i < wave.used ? (i < 2 ? wave.swell : 1) : 0) - s.on) * (snap ? 1 : 1 - Math.exp(-dt));
  });
  if (move) { wave.set -= GROUP.k * (ex(wave.setDir) * dx + ez(wave.setDir) * dz); wave.x = x; wave.z = z; }
  wave.setDir += turn(dir - wave.setDir) * (snap ? 1 : 1 - Math.exp(-dt / 90)); wave.set = wrap(wave.set + GROUP.w * dt); wave.t = t;
}
const damp = (x, z) => 0.13 + 0.87 * smooth(4, 75, shoreDist(x, z));

/** Height of the water above the world point (x, z). The hull sits on this, and the shader draws the same. */
export function waveHeight(x, z) {
  const X = x - wave.x, Z = z - wave.z, A = wave.amp * damp(x, z) * (1 - GROUP.deep + GROUP.deep * Math.sin(GROUP.k * (ex(wave.setDir) * X + ez(wave.setDir) * Z) - wave.set)); let ox = 0, oz = 0, y = 0;
  for (let pass = 0; pass < 2; pass++) {                               // the crests lean, so look for the water that has come to stand here
    const px = X - ox, pz = Z - oz; ox = oz = y = 0;
    for (let i = 0; i < TRAINS.length; i++) {
      const w = TRAINS[i], s = wave.trains[i], ux = ex(s.dir), uz = ez(s.dir), ph = (ux * px + uz * pz) * w.k - s.ph, a = w.a * A * s.on, q = Math.sin(ph) * a * wave.chop;
      ox -= ux * q; oz -= uz * q; y += Math.cos(ph) * a;
    }
  }
  return y;
}

/** The uniforms of WAVE_GLSL. sync() copies the state into them, once a frame. */
export function waveUniforms(V2, V4) {
  const u = { uOrg: { value: new V2() }, uTrain: { value: TRAINS.map(() => new V4()) }, uSet: { value: new V4() }, uWaveHeight: { value: 1 }, uChop: { value: 1.2 } };
  return { u, sync() {
    u.uOrg.value.set(wave.x, wave.z); u.uWaveHeight.value = wave.amp; u.uChop.value = wave.chop; u.uSet.value.set(ex(wave.setDir) * GROUP.k, ez(wave.setDir) * GROUP.k, wave.set, GROUP.deep);
    wave.trains.forEach((s, i) => u.uTrain.value[i].set(ex(s.dir), ez(s.dir), s.ph, TRAINS[i].a * s.on));
  } };
}
const f = (v) => v.toFixed(6);
/** p: world place minus uOrg. */
export const WAVE_GLSL = /* glsl */`
uniform float uWaveHeight, uChop; uniform vec2 uOrg; uniform vec4 uTrain[${TRAINS.length}]; uniform vec4 uSet;
uniform sampler2D uShore; uniform vec4 uShoreBox;
float shoreAt(vec2 w) { vec2 e = abs(w - uShoreBox.xy); if (max(e.x, e.y) > uShoreBox.w) return 140.0; return (texture2D(uShore, w / uShoreBox.z).r * 255.0 - 64.0) * 0.75; }
float waveAmp(vec2 p, float sd) { return uWaveHeight * (0.13 + 0.87 * smoothstep(4.0, 75.0, sd)) * (1.0 - uSet.w + uSet.w * sin(dot(p, uSet.xy) - uSet.z)); }
vec3 waveOffset(vec2 p, float A, float dist) {
  vec3 o = vec3(0.0); float ph, a;
  ${TRAINS.map((w, i) => `a = uTrain[${i}].w * A * (1.0 - smoothstep(${f(6 / w.k)}, ${f(28 / w.k)}, dist)); ph = dot(p, uTrain[${i}].xy) * ${f(w.k)} - uTrain[${i}].z;
  o += vec3(-uTrain[${i}].x * uChop * sin(ph), cos(ph), -uTrain[${i}].y * uChop * sin(ph)) * a;`).join('\n  ')}
  return o;
}
/** Slopes of the same waves (xy), how pointed the water is here (z) and was a moment ago (w). foot: metres that one pixel covers; what is finer goes into rough. */
vec4 waveSlope(vec2 p, float A, float foot, inout float rough) {
  vec4 g = vec4(0.0); float ph, a, q;
  ${TRAINS.map((w, i) => `ph = dot(p, uTrain[${i}].xy) * ${f(w.k)} - uTrain[${i}].z; a = uTrain[${i}].w * A * ${f(w.k)}; q = exp(-foot * foot * ${f(w.k * w.k * 0.16)}); rough += a * a * 0.5 * (1.0 - q * q); a *= q;
  g += vec4(uTrain[${i}].xy * sin(ph), cos(ph), cos(ph + 0.9)) * a;`).join('\n  ')}
  return g;
}
`;
