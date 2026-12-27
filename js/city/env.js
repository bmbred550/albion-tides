/** Materials, light, sky, river, smoke, lamplight and gulls for the city. */
import * as THREE from 'three';
import { makeTextures, TILE, rng } from '../gfx/textures.js';
import { AREA, WATER_Y, QUAY } from './town.js';
import { CLOUD_GLSL } from '../gfx/style.js';
import { U as SEA, noiseTexture } from '../world/shade.js';
import { WATER_GLSL, waterMaps } from '../world/water-look.js';
import { createLayers, SEA_STATES } from '../world/water-numbers.js';
import { smooth } from '../world/noise.js';
import { dressMaterials } from './pack.js';
import { createStars, H, HEAVENS_GLSL, MOON } from '../world/stars.js';

export const U = { time: { value: 0 }, night: { value: 0 } };

/** pack: models and surfaces made in Blender for this town, see pack.js. */
export function makeMaterials(ctx, high, pack = null) {
  const T = makeTextures(high ? 8 : 2), M = {};
  const lam = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  for (const k of ['plaster', 'lime', 'timber', 'brick', 'stone', 'roof', 'thatch', 'cobble', 'planks', 'lead', 'dirt']) M[k] = lam({ map: T[k] });
  M.beam = M.timber; M.grassland = lam({ map: T.grass }); M.flat = lam({}); M.cloth = lam({ side: THREE.DoubleSide });
  M.flag = lam({ side: THREE.DoubleSide });
  M.flag.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.vertexShader = `uniform float uTime;\nattribute vec2 uv2x;\n${s.vertexShader}`.replace('attribute vec2 uv2x;\n', '')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float fw = uv.x * uv.x * .3 + uv.x * .7;
        transformed += objectNormal * sin(uv.x * 7. - uTime * 5.5 + position.x * .7 + position.z) * fw * .22;
        transformed.y += (sin(uv.x * 4. - uTime * 3.4 + position.z) * .1 - .1) * fw;`);
  };
  M.flag.defines = { USE_UV: '' };
  M.winLit = lam({ map: T.winLit, emissiveMap: T.winLitGlow, emissive: 0xffffff }); M.winDark = lam({ map: T.winDark, emissiveMap: T.winDarkGlow, emissive: 0xffffff });
  M.gothic = lam({ map: T.gothic, emissiveMap: T.gothicGlow, emissive: 0xffffff, alphaTest: 0.5 });
  M.sign = lam({ map: ctx.signs.texture, emissiveMap: ctx.signs.texture, emissive: 0xffffff, emissiveIntensity: 0.12 });
  M.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  if (pack) { dressMaterials(M, pack.tex, high); Object.assign(T, { cobble: pack.tex.cobble, cobbleSlope: pack.tex['cobble-n'], dirt: pack.tex.dirt, grass: pack.tex.grass }); M.grassland.map = T.grass; } else for (const k of ['cobble', 'plaster', 'brick', 'roof', 'stone', 'planks']) ctx.art.applyTexture(M[k], `tex-${k}`);
  M._tex = T; return M;
}

/** tint: colour of the bare earth. */
export function makeGround(ctx, T, mask, high, { tint = [1.02, 0.98, 0.9] } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: T.cobble });
  const slope = T.cobbleSlope; if (!slope) ctx.art.applyTexture(m, 'tex-cobble');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMask: { value: mask }, uGrass: { value: T.grass }, uDirt: { value: T.dirt }, uSlope: { value: slope } });
    s.vertexShader = 'varying vec2 vXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vXZ = position.xz;');
    s.fragmentShader = 'varying vec2 vXZ; uniform sampler2D uMask, uGrass, uDirt, uSlope;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec2 mu = (vXZ - vec2(${AREA.minX.toFixed(1)}, ${AREA.minZ.toFixed(1)})) / vec2(${(AREA.maxX - AREA.minX).toFixed(1)}, ${(AREA.maxZ - AREA.minZ).toFixed(1)});
      vec3 mk = texture2D(uMask, mu).rgb;
      vec3 cob = texture2D(map, vXZ / ${TILE.cobble.toFixed(2)}).rgb, gr = texture2D(uGrass, vXZ / ${TILE.grass.toFixed(2)}).rgb, di = texture2D(uDirt, vXZ / ${TILE.dirt.toFixed(2)}).rgb;
      vec3 big = texture2D(uDirt, vXZ / 47.).rgb;
      float n = dot(di, vec3(.6)) - .35;
      float wc = smoothstep(.3, .62, mk.r + (dot(cob, vec3(.33)) - .3) * .55);
      float wg = smoothstep(.25, .7, mk.g + n * .8) * (1. - wc);
      vec3 g = mix(mix(di * vec3(${tint.map((v) => v.toFixed(3)).join(', ')}), gr, wg), cob * vec3(.88, .83, .76), wc);
      g *= .74 + big.r * .8;
      g *= 1. - min(.62, mk.b * 1.05) * vec3(.88, .95, 1.);
      diffuseColor.rgb *= g;`);
    if (slope) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `vec2 sl = texture2D(uSlope, vXZ / ${TILE.cobble.toFixed(2)}).xy * 2. - 1.; normal = normalize(mat3(viewMatrix) * normalize(vec3(sl.x * wc * 1.1, 1., sl.y * wc * -1.1 )));`);
  };
  const w = AREA.maxX - AREA.minX, d = QUAY - AREA.minZ, g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2); g.translate((AREA.maxX + AREA.minX) / 2, 0, (QUAY + AREA.minZ) / 2);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = ctx.quality.shadows; mesh.name = 'ground'; return mesh;
}

/* ------------------------------------------------------------ sky + light */
const C = (h) => new THREE.Color(h);
// hour fraction, sun colour, sun power, hemisphere sky, hemisphere ground, hemi power, horizon/fog, zenith, night
const KEYS = [
  [0.0, '#9db8ff', 1.25, '#5f7fc8', '#4a4058', 1.9, '#24365c', '#0b1535', 1], [0.215, '#9db8ff', 1.1, '#6a86c8', '#55485c', 1.9, '#33456e', '#131f45', 1],
  [0.265, '#ffb27e', 2.0, '#a9b4d8', '#7d6a66', 2.0, '#efb48f', '#5a78ad', 0.45], [0.33, '#ffd9a2', 3.7, '#bcd2ea', '#8f7a5e', 2.0, '#e6dfc8', '#4388cc', 0], [0.5, '#fff0d0', 4.4, '#bfdcf4', '#9a8564', 2.05, '#cfe3e8', '#2f7ccb', 0],
  [0.66, '#ffe0a8', 4.2, '#c0d4e8', '#9c8460', 2.0, '#ecdcb4', '#4a88c0', 0], [0.745, '#ffb05c', 4.3, '#b0b8da', '#9a7452', 1.75, '#f8c47c', '#6a8fc2', 0.12], [0.795, '#ff8c56', 2.6, '#9a9cc8', '#7a6060', 1.8, '#ea9c72', '#4d5f95', 0.55],
  [0.845, '#a9a4e0', 1.2, '#6f80c0', '#584a62', 1.9, '#4a4c7c', '#1a2650', 1], [1.0, '#9db8ff', 1.25, '#5f7fc8', '#4a4058', 1.9, '#24365c', '#0b1535', 1],
].map((k) => ({ t: k[0], sun: C(k[1]), si: k[2], hs: C(k[3]), hg: C(k[4]), hi: k[5], fog: C(k[6]), zen: C(k[7]), n: k[8] }));

// The hours in KEYS are those of a day in spring. What counts is the height of the sun: [height (sine), hour in KEYS], up in the morning and down in the evening.
const UP = [[-0.26, 0.2], [-0.13, 0.235], [0, 0.265], [0.19, 0.33], [0.5, 0.5]], DOWN = [[-0.26, 0.86], [-0.13, 0.82], [-0.01, 0.795], [0.13, 0.745], [0.32, 0.66], [0.6, 0.5]];
const along = (T, s) => { if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s < T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T.at(-1)[1]; };
const NIGHT = new THREE.Vector3(0.35, 0.62, 0.7).normalize(), HANDOVER = -0.115;

/** The player's ship is the sea's own model: while she lies here, its shaders take their light from the town's sky. */
export function lendLight(sky) {
  const c = sky.cur; SEA.uFogK.value = 0; SEA.uNight.value = c.n; SEA.uFlash.value = 0; SEA.uTime.value = U.time.value;
  SEA.uKey.value.copy(c.dir); SEA.uKeyCol.value.copy(c.sun).multiplyScalar(c.si * 0.8); SEA.uAmb.value.copy(c.hs);
}

export function makeSky(scene, high, shadows = high) {
  SEA.uNoise.value ||= noiseTexture(256);
  const cur = { sun: C('#fff'), si: 1, hs: C('#fff'), hg: C('#fff'), hi: 1, fog: C('#fff'), zen: C('#fff'), n: 0, dir: new THREE.Vector3(0, 1, 0), sunDir: new THREE.Vector3(0, 1, 0) };
  const un = { uZen: { value: cur.zen }, uHor: { value: cur.fog }, uSun: { value: cur.sun }, uDir: { value: cur.sunDir }, uNight: U.night, uTime: U.time, uNoise: SEA.uNoise, ...H };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: un,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uZen, uHor, uSun, uDir; uniform float uNight, uTime;
      uniform sampler2D uNoise;
      ${CLOUD_GLSL} ${HEAVENS_GLSL}
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.);
        vec3 c = mix(uHor, uZen, pow(smoothstep(0., .75, y), .55));
        float sd = max(dot(d, uDir), 0.); float day = 1. - uNight, up = uDir.y > -.1 ? 1. : 0., low = 1. - smoothstep(.15, .6, uDir.y);
        c += uSun * (pow(sd, 5.) * (.13 + .2 * low) * exp(-y * 2.) + pow(sd, 48.) * .35 + smoothstep(.9988, .9994, sd) * 3.) * up * (.25 + day);
        if (d.y > .004) {
          vec3 k = clouds(d, normalize(uDir.xz + .0001), max(uDir.y, 0.), .47);
          vec3 shade = mix(uZen, uHor, .58) * mix(.80, 1., day * .5), light = mix(uHor, uSun, .5) * 1.18 + .07 * day;
          vec3 cl = mix(shade, light, k.y) + uSun * (k.z * pow(sd, 6.) * .5 + low * pow(sd, 3.) * .25) * day * up;
          c = mix(c, cl, k.x * mix(.92, .5, uNight));
          c += (milkyWay(d) * smoothstep(.02, .3, d.y) + moonLight(d, c, ${MOON}, max(uNight, .02))) * (1. - k.x * .9);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = 3; scene.add(dome); // behind everything and drawn last, so that no cloud is painted where a house stands
  const stars = createStars(scene, { noise: SEA.uNoise, time: U.time, order: 4 });
  scene.fog = new THREE.Fog(0xffffff, 60, 640);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(hemi, sun, sun.target);
  // One shadow map over the ground in front of the camera. With people in it, it is drawn every other frame;
  // on a phone only houses, ships and trees are in it, so it is drawn again only when the walker or the sun has moved on.
  const SIZE = high ? 2048 : 1024, HALF = high ? 46 : 50;
  if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(SIZE, SIZE); const c = sun.shadow.camera; c.left = c.bottom = -HALF; c.right = c.top = HALF; c.near = 1; c.far = 240; sun.shadow.bias = -0.0008; sun.shadow.normalBias = high ? 0.05 : 0.09; sun.shadow.radius = high ? 2.2 : 1.4; sun.shadow.intensity = 0.9; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; }
  const tone = new THREE.Color(), q = new THREE.Vector3(), ahead = new THREE.Vector3(), drawn = new THREE.Vector3(0, 9, 0), sunAt = new THREE.Vector3(); let tick = 0;
  return {
    cur, sun, hemi, dome,
    /** above: from heavens(). day: state.day. */
    set(above, day) {
      const f = ((day % 1) + 1) % 1, s = above.sun[1], late = f > 0.9 ? 1 - smooth(0.97, 1.03, f) : f < 0.1 ? 1 - smooth(0.97, 1.03, f + 1) : smooth(0.45, 0.55, f);
      const spot = (t) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; return [KEYS[i], KEYS[i + 1], THREE.MathUtils.smoothstep(t, KEYS[i].t, KEYS[i + 1].t)]; };
      const [a, b, k] = spot(along(UP, s)), [c, d, q] = spot(along(DOWN, s)), moonlit = stars.update(above, day, 0.47);
      for (const n of ['sun', 'hs', 'hg', 'fog', 'zen']) cur[n].lerpColors(a[n], b[n], k).lerp(tone.lerpColors(c[n], d[n], q), late);
      for (const n of ['si', 'hi', 'n']) cur[n] = (a[n] + (b[n] - a[n]) * k) * (1 - late) + (c[n] + (d[n] - c[n]) * q) * late;
      cur.sunDir.fromArray(above.sun);
      if (s > HANDOVER) cur.dir.copy(cur.sunDir); else { cur.dir.copy(NIGHT).lerp(H.uMoon.value, smooth(0, 0.25, moonlit)); cur.si *= 0.62 + 0.5 * moonlit; }
      cur.dir.y = Math.max(cur.dir.y, 0.3); cur.dir.normalize();
      // fade across the hand-over from sun to moon
      sun.intensity = cur.si * Math.min(1, Math.abs(s - HANDOVER) / 0.03); sun.color.copy(cur.sun);
      hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi; scene.fog.color.copy(cur.fog); U.night.value = cur.n;
    },
    follow(p, cam) {
      dome.position.copy(cam.position);
      if (!shadows) { sun.target.position.set(0, 0, 0); sun.position.copy(cur.dir).multiplyScalar(100); return; }
      cam.getWorldDirection(ahead); ahead.y = 0; ahead.normalize();
      const s = high ? HALF / SIZE * 8 : 8; q.set(Math.round((p.x + ahead.x * HALF * 0.55) / s) * s, 0, Math.round((p.z + ahead.z * HALF * 0.55) / s) * s);
      if (high ? tick++ % 2 : tick++ % 12 && drawn.y === 0 || (drawn.y === 0 && drawn.distanceToSquared(q) < 90 && sunAt.dot(cur.dir) > 0.99995)) return;
      drawn.copy(q); sunAt.copy(cur.dir); sun.shadow.needsUpdate = true; sun.target.position.copy(q); sun.position.copy(q).addScaledVector(cur.dir, 120);
    },
  };
}

/* ------------------------------------------------------------------ river */
/** far: z of the other bank. deep, shallow: colours of the water. lights: lamps whose light runs down the water at night. */
export function makeRiver(scene, sky, high, { far = 150, deep = [0.030, 0.075, 0.066], shallow = [0.075, 0.135, 0.100], lamps = 1, bank = [0.36, 0.27, 0.18], lights = [] } = {}) {
  const v3 = (c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`, n = high ? 18 : 10, last = far.toFixed(1);
  // lamps along the water, spread out: always take the one furthest from those already taken
  const near = lights.filter((l) => l.y > -1 && l.y < 9 && l.z > 50 && l.z < far + 14), L = []; let from = { x: 20, z: 60 };
  while (L.length < n && near.length) { let bi = 0, bd = -1; near.forEach((l, i) => { const d = L.length ? Math.min(...L.map((o) => Math.hypot(o.x - l.x, o.z - l.z))) : -Math.hypot(l.x - from.x, l.z - from.z) + 1e4; if (d > bd) { bd = d; bi = i; } }); L.push(...near.splice(bi, 1)); }
  const at = Array.from({ length: n }, (_, i) => (L[i] ? new THREE.Vector4(L[i].x, L[i].y, L[i].z, 1) : new THREE.Vector4(0, 5, 60, 0)));
  // the same water as at sea (world/water-look.js), in its state of rest: only the mirror is another one, with the banks and the ships in it
  const f = scene.fog, maps = waterMaps(), layers = createLayers(THREE.Vector4, 1.2), calm = SEA_STATES.harbour, K = high ? 4 : 2, hulls = Array.from({ length: K }, () => [new THREE.Vector4(), new THREE.Vector4()]);
  const un = { uTime: U.time, uNight: U.night, uFog: { value: f.color }, uZen: { value: sky.cur.zen }, uSun: { value: sky.cur.sun }, uDir: { value: sky.cur.dir }, uSunK: { value: 1 }, uNear: { value: f.near }, uFar: { value: f.far }, uNoise: SEA.uNoise, uLamp: { value: at },
    uRipple: maps.uRipple, uShort: maps.uShort, uFoamMap: maps.uFoamMap, uLayer: { value: layers.value }, uPix: { value: 0.0016 }, uRippleK: { value: calm.ripple }, uShortK: { value: calm.short }, uWaterDeep: { value: new THREE.Vector3(...deep) }, uWaterShallow: { value: new THREE.Vector3(...shallow) }, uHullA: { value: hulls.map((h) => h[0]) }, uHullB: { value: hulls.map((h) => h[1]) } };
  const g = new THREE.PlaneGeometry(1400, far - 50); g.rotateX(-Math.PI / 2); g.translate(0, WATER_Y, 58 + (far - 50) / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: un, defines: { MAPS: high ? 4 : 3 }, vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: /* glsl */`varying vec3 vP; varying float vZ; uniform float uTime, uNight, uNear, uFar, uSunK; uniform vec3 uFog, uZen, uSun, uDir, uWaterDeep, uWaterShallow; uniform sampler2D uNoise; uniform vec4 uLamp[${n}], uHullA[${K}], uHullB[${K}];
      ${WATER_GLSL}
      void main(){
        vec2 p = vP.xz; vec3 v = cameraPosition - vP; float dist = length(v); v /= dist; float foot = dist * uPix / (.22 + .78 * max(v.y, 0.)), rough = .0009, bump, day = 1. - uNight * .82;
        vec4 big = texture2D(uNoise, p * .0061 + uTime * .0006);
        vec2 s = smallWaves(p, foot, .62 + .7 * big.g, rough, bump); vec3 n = normalize(vec3(s.x, 1., s.y));
        float fr = waterMirror(max(dot(n, v), .004), rough);
        vec3 r = reflect(-v, n); r.y = abs(r.y) + .9 * sqrt(rough) * (1. - max(dot(n, v), 0.)); r = normalize(r);
        vec3 sky = mix(uFog, uZen, pow(smoothstep(0., .75, r.y), .55)); sky = mix(sky, vec3(dot(sky, vec3(.3, .5, .2))), .3);
        // the two banks stand mirrored in the water: a stone foot, then walls and roofs of uneven height
        float side = r.z < 0. ? p.y - 60. : ${last} - p.y, t = max(side, 0.) / max(abs(r.z), .04), top = ${WATER_Y.toFixed(2)} + r.y * t, x = p.x + r.x * t;
        vec4 q = texture2D(uNoise, vec2(x * .011, .37)); float roof = 3.5 + q.r * 9.;
        vec3 wall = mix(${v3(bank)}, ${v3(bank)} * 2.0, smoothstep(.3, .7, texture2D(uNoise, vec2(x * .035, .71)).r)); wall = mix(vec3(.30, .28, .22), wall, smoothstep(-1.2, 1., top));
        sky = mix(sky, wall * (uFog * .75 + uSun * .22) * day, smoothstep(roof + 2.5, roof - 2.5, top) * .7 * smoothstep(420., 120., vZ));
        // ships: each hull is a long box, dark in the water beside it
        float shade = 0.; for (int i = 0; i < ${K}; i++) if (uHullA[i].z > 0.) {
          vec2 d = p - uHullA[i].xy, ax = uHullB[i].xy, o = vec2(dot(d, ax), dot(d, vec2(-ax.y, ax.x))), k = vec2(dot(r.xz, ax), dot(r.xz, vec2(-ax.y, ax.x))); vec2 h = uHullA[i].zw;
          vec2 inv = 1. / (k + vec2(.0001)), a1 = (-h - o) * inv, a2 = (h - o) * inv, lo = min(a1, a2), hi = max(a1, a2); float t0 = max(max(lo.x, lo.y), 0.), t1 = min(hi.x, hi.y), y = r.y * t0;
          if (t1 > t0) { float in_ = smoothstep(uHullB[i].z + .5, uHullB[i].z - .5, y) * smoothstep(0., h.y * 1.5, t1 - t0); sky = mix(sky, mix(vec3(.10, .062, .036), vec3(.30, .21, .10), smoothstep(.45, .75, y / uHullB[i].z)) * (uFog * .8 + uSun * .15) * day, in_ * .82); }
          shade = max(shade, exp(-length(max(abs(o) - h * vec2(.94, .86), 0.)) * .9));
        }
        vec3 body = mix(uWaterDeep, uWaterShallow, clamp(big.r * 1.1 - .1 + bump * .12, 0., 1.)) * (uFog * 1.05 + .10) * (.16 + day * .84) * clamp(1. + dot(s, normalize(uDir.xz + .0001)) * 2.4 * day, .5, 1.7) + uZen * vec3(.8, 1.05, .9) * uNight * (.2 + bump * .1 + s.x);
        vec3 c = mix(body, sky, fr);
        c += uSun * min(glint(s, v, uDir, rough + .0006) * .5, 6.) * (.12 + day * .5);
        float ed = min(p.y - 60., ${last} - p.y); // foam and the dark of the walls
        c *= .5 + .5 * smoothstep(-1., 7., ed); c *= 1. - .6 * shade;
        float much = max(smoothstep(2.2, -.4, ed + (big.g - .5) * 3.) * .55, smoothstep(.86, 1., shade) * .22); if (much > .01) c = mix(c, (uFog * .7 + uSun * .1) * (.1 + day * .9), foamAt(p, much, foot) * .7);
        if (uNight > .05) { vec3 lit = vec3(0.);
          for (int i = 0; i < ${n}; i++) if (uLamp[i].w > 0.) { vec3 to = uLamp[i].xyz - vP; float d = length(to); lit += min(glint(s, v, to / d, rough + .0018) * .55, 4.) * (.3 + .7 * fract(float(i) * .618 + .35)) / (1. + d * .02 + d * d * .0004); }
          c += lit * vec3(1., .52, .18) * uNight * ${(1.0 * lamps).toFixed(2)}; }
        c = mix(c, uFog, smoothstep(uNear, uFar, vZ));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  let was = 0, px = new THREE.Vector2(), first = true;
  m.onBeforeRender = (r, s, c) => { const t = U.time.value; layers.advance(THREE.MathUtils.clamp(t - was, 0, 0.2), 1.2, 0, 0, first); first = false; was = t; r.getDrawingBufferSize(px); un.uPix.value = 2 / (c.projectionMatrix.elements[5] * px.y); };
  /** Ships that lie here stand in the water with their heads down: [{ x, z, ry, half, beam, high }]. */
  m.userData.ships = (list) => hulls.forEach(([a, b], i) => { const s = list[i]; if (!s) { a.z = 0; return; } a.set(s.x, s.z, s.half, s.beam); b.set(Math.sin(s.ry), Math.cos(s.ry), s.high, 0); });
  m.name = 'river'; scene.add(m); return m;
}

/* --------------------------------------------------------- smoke and lamps */
export function makeSmoke(scene, sources, tex, high) {
  const r = rng(9), per = high ? 9 : 5, n = sources.length * per, P = new Float32Array(n * 3), S = new Float32Array(n * 2); let i = 0;
  for (const s of sources) { const o = r(); for (let k = 0; k < per; k++, i++) { P.set(s, i * 3); S[i * 2] = (k + r() * 0.5) / per + o; S[i * 2 + 1] = r(); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('sd', new THREE.BufferAttribute(S, 2));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.time, uTex: { value: tex }, uPx: { value: 500 }, uCol: { value: new THREE.Color('#fff') } },
    vertexShader: `attribute vec2 sd; uniform float uTime, uPx; varying float vA; void main(){ float a = fract(sd.x + uTime * .085); vec3 p = position; p.y += a * 7.5 + a * a * 2.; p.x += a * a * 6.5 + sin(a * 6. + sd.y * 9.) * .35; p.z += a * 1.2 + cos(a * 5. + sd.y * 7.) * .3;
      vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vA = smoothstep(0., .08, a) * (1. - a) * .5 * smoothstep(420., 60., -mv.z); gl_PointSize = min(300., (.7 + a * 3.4) * uPx / max(1., -mv.z)); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uCol; varying float vA; void main(){ float a = texture2D(uTex, gl_PointCoord).a; gl_FragColor = vec4(uCol, a * vA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const m = new THREE.Points(g, mat); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return mat;
}

export function makeLamps(scene, lamps, tex, high) {
  const n = lamps.length, P = new Float32Array(n * 3), S = new Float32Array(n), pos = [], uv = [], idx = [];
  lamps.forEach((l, i) => {
    P.set([l.x, l.y, l.z], i * 3); S[i] = l.size;
    if (!l.pool || l.y > 5 || l.y < 0 || (l.z > QUAY && l.x < -53) || (l.z > QUAY && l.x > -37)) return;
    const R = 4.6 * l.pool * (0.8 + l.size * 0.2), x0 = l.x - R, x1 = l.x + R, z0 = l.z - R, z1 = l.z < QUAY ? Math.min(QUAY - 0.02, l.z + R) : l.z + R, k = pos.length / 3, vv = (z1 - z0) / (2 * R), y = 0.045 + (i % 9) * 0.0035;
    pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0); uv.push(0, 0, 0, vv, 1, vv, 1, 0); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('sz', new THREE.BufferAttribute(S, 1));
  const halo = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTex: { value: tex }, uPx: { value: 500 }, uNight: U.night, uTime: U.time },
    vertexShader: 'attribute float sz; uniform float uPx, uTime, uNight; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); mv.xyz *= 1. - .45 / max(1., length(mv.xyz)); gl_Position = projectionMatrix * mv; float fl = .92 + .08 * sin(uTime * 9. + position.x * 7.) * sin(uTime * 5.3 + position.z * 3.); vA = uNight * fl * (1. - smoothstep(120., 300., -mv.z) * .6); gl_PointSize = clamp(2.5 * sz * uPx / max(.8, -mv.z), 3., 420.); }',
    fragmentShader: `uniform sampler2D uTex; varying float vA; void main(){ float a = texture2D(uTex, gl_PointCoord).a; gl_FragColor = vec4(vec3(1., .62, .26) * a * vA * .85, a * vA);
      #include <colorspace_fragment>
      }` });
  const pts = new THREE.Points(g, halo); pts.frustumCulled = false; pts.renderOrder = 7; scene.add(pts);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(idx);
  const pool = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xff9d45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false })); pool.renderOrder = 2; scene.add(pool);
  // a few real lights hop between the lamps nearest the player
  const real = Array.from({ length: high ? 3 : 1 }, () => { const l = new THREE.PointLight(0xffa552, 0, 15, 1.6); l.userData = { at: null, k: 0 }; scene.add(l); return l; });
  let scan = 0;
  return { halo, pool, update(dt, p, night, t) {
    pts.visible = pool.visible = night > 0.02; pool.material.opacity = night * 0.42; scan -= dt;
    if (scan <= 0 && night > 0.02) { scan = 0.3; const near = lamps.filter((l) => l.y < 6 && l.size > 0.5 && (l.x - p.x) ** 2 + (l.z - p.z) ** 2 < 26 * 26).sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - (b.x - p.x) ** 2 - (b.z - p.z) ** 2).slice(0, real.length); for (const l of real) if (!near.includes(l.userData.want)) l.userData.want = null; for (const n2 of near) if (!real.some((l) => l.userData.want === n2)) { const f = real.find((l) => !l.userData.want); if (f) f.userData.want = n2; } }
    for (const l of real) { const u = l.userData; if (u.at !== u.want) { u.k -= dt * 3; if (u.k <= 0) { u.k = 0; u.at = u.want; if (u.at) l.position.set(u.at.x, u.at.y - 0.05, u.at.z); } } else u.k = Math.min(1, u.k + dt * 2); l.intensity = u.at ? u.k * night * 34 * (0.94 + 0.06 * Math.sin(t * 11 + l.position.x)) : 0; }
  } };
}

/** Gulls wheeling over the river; flap in the vertex shader. */
export function makeGulls(scene, n, sky) {
  const r = rng(3), p = [], a = [], w = [], birds = [];
  for (let i = 0; i < n; i++) birds.push([-90 + r() * 200, 12 + r() * 16, 62 + r() * 46, 8 + r() * 20, r() * 6.28, (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.2)]);
  const T = [[[0, 0, 0.32], [0.09, 0.03, 0], [-0.09, 0.03, 0], 0.95], [[0.09, 0.03, 0], [0, 0.02, -0.36], [-0.09, 0.03, 0], 0.85]]; for (const s of [-1, 1]) { T.push([[s * 0.07, 0.03, 0.12], [s * 0.5, 0.06, 0.08], [s * 0.07, 0.03, -0.12], 1]); T.push([[s * 0.5, 0.06, 0.08], [s * 0.48, 0.06, -0.1], [s * 0.07, 0.03, -0.12], 0.9]); T.push([[s * 0.5, 0.06, 0.08], [s * 1.02, 0.02, -0.12], [s * 0.48, 0.06, -0.1], 0.35]); }
  for (const b of birds) for (const t of T) for (let k = 0; k < 3; k++) { p.push(...t[k]); a.push(b[0], b[1], b[2], b[3]); w.push(b[4], b[5], t[3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('orb', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('w', new THREE.Float32BufferAttribute(w, 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.time, uNight: U.night, uCol: { value: sky.cur.sun } },
    vertexShader: 'attribute vec4 orb; attribute vec3 w; uniform float uTime; varying float vC; void main(){ float t = uTime * w.y + w.x, fl = sin(uTime * 7. + w.x * 9.) * smoothstep(-.3, .6, sin(uTime * .7 + w.x * 5.)); vec3 q = position; q.y += abs(q.x) * fl * .55; float bk = .35 * sign(w.y); q = vec3(q.x * cos(bk) - q.y * sin(bk), q.x * sin(bk) + q.y * cos(bk), q.z); float h = -t + (w.y > 0. ? 0. : 3.14159); vec3 u = vec3(q.x * cos(h) + q.z * sin(h), q.y, -q.x * sin(h) + q.z * cos(h)); vec3 c = vec3(orb.x + cos(t) * orb.w, orb.y + sin(uTime * .4 + w.x) * 1.5, orb.z + sin(t) * orb.w); vC = w.z; gl_Position = projectionMatrix * viewMatrix * vec4(c + u * 1.15, 1.); }',
    fragmentShader: `uniform vec3 uCol; uniform float uNight; varying float vC; void main(){ gl_FragColor = vec4(mix(vec3(.95), uCol, .35) * vC * (1. - uNight * .75), 1.);
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; scene.add(m); return m;
}
