/** The sea: the surface with its shading, the foam round the hull, wakes. The waves themselves are in waves.js, how water looks in water-look.js. */
import * as THREE from 'three';
import { toGeo, climateOf, chartAt } from '../core/geo.js';
import { U, SKY_GLSL } from './shade.js';
import { shoreDist } from './coast.js';
import { RIVERS, riverAt } from '../core/rivers.js';
import { smooth } from './noise.js';
import { advanceWaves, wave, waveUniforms, WAVE_GLSL } from './waves.js';
import { WATER_GLSL, waterMaps } from './water-look.js';
import { createLayers, PALETTES, SEA_STATES, STATE_OF, TIERS } from './water-numbers.js';
export { wave, waveHeight } from './waves.js';

const LAMPS = 3, TONE = ['deep', 'shallow', 'crest'], COLOURS = Object.fromEntries(Object.entries(PALETTES).map(([id, p]) => [id, { ...p, ...Object.fromEntries(TONE.map((k) => [k, new THREE.Color(p[k])])) }]));

export function createWater(scene, { quality }) {
  const low = quality.level === 'low';
  // Shore distance round the ship as an 8-bit texture: value * 0.75 - 48 units. It is a window that rolls along with her: each point of the
  // world has its place in it for good, and only the rows and columns that she uncovers are measured.
  const SQ = 8, N = low ? 384 : 512, bytes = new Uint8Array(N * N).fill(255), shore = new THREE.DataTexture(bytes, N, N, THREE.RedFormat); let wi = NaN, wj = NaN;
  shore.unpackAlignment = 1; shore.wrapS = shore.wrapT = THREE.RepeatWrapping; shore.minFilter = shore.magFilter = THREE.LinearFilter;
  const mod = (v) => ((v % N) + N) % N, measure = (i, j) => { bytes[mod(j) * N + mod(i)] = Math.max(0, Math.min(255, shoreDist((i + 0.5) * SQ, (j + 0.5) * SQ) / 0.75 + 64)); };
  function roll(x, z) {
    const i = Math.round(x / SQ), j = Math.round(z / SQ), H = N / 2; if (Math.abs(i - wi) < 6 && Math.abs(j - wj) < 6) return;
    const jump = !(Math.abs(i - wi) < N && Math.abs(j - wj) < N);
    if (jump) { for (let b = -H; b < H; b++) for (let a = -H; a < H; a++) measure(i + a, j + b); } else {
      for (let a = i - H; a < i + H; a++) { const fresh = a < wi - H || a >= wi + H; for (let b = j - H; b < j + H; b++) if (fresh || b < wj - H || b >= wj + H) measure(a, b); }
    }
    wi = i; wj = j; shore.needsUpdate = true; wu.uShoreBox.value.set(i * SQ, j * SQ, N * SQ, (H - 9) * SQ);
  }
  const W = waveUniforms(THREE.Vector2, THREE.Vector4), layers = createLayers(THREE.Vector4), maps = waterMaps(), state = { ...SEA_STATES.calm }, tone = { reach: COLOURS.home.reach, ...Object.fromEntries(TONE.map((k) => [k, COLOURS.home[k].clone()])) };
  /** Everything that makes one sea different from another. water.set() and water.region() change them; nothing is built anew. */
  const wu = {
    ...U, ...W.u, uRipple: maps.uRipple, uShort: maps.uShort, uFoamMap: maps.uFoamMap, uLayer: { value: layers.value }, uPix: { value: 0.0016 },
    uWindSpeed: { value: 0.5 }, uWindDir: { value: new THREE.Vector2(0, -1) }, uFoamAmount: { value: 0 }, uRippleK: { value: state.ripple }, uShortK: { value: state.short },
    uWaterDeep: { value: tone.deep }, uWaterShallow: { value: tone.shallow }, uWaterCrest: { value: tone.crest }, uReach: { value: tone.reach },
    uShore: { value: shore }, uShoreBox: { value: new THREE.Vector4(0, 0, N * SQ, 0) }, uTropic: { value: 0 },
    uShip: { value: new THREE.Vector4(0, 0, 0, 0) }, uShipDim: { value: new THREE.Vector3(6, 2, 0) }, uGust: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 1, 0)) },
    uLamp: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) }, uGeoFade: { value: low ? 0.55 : 1 },
  };
  // Square grid, even near the ship and growing geometrically to the horizon
  const inner = low ? 26 : 44, cell = low ? 3.6 : 2.4, outer = low ? 26 : 36, axis = [];
  let v = 0; for (let i = 0; i <= inner; i++) { axis.push(v); v += cell; }
  let s = cell; const grow = low ? 1.24 : 1.165; v = axis.at(-1);
  for (let i = 0; i < outer; i++) { s *= grow; v += s; axis.push(v); }
  const full = [...axis.slice(1).reverse().map((a) => -a), ...axis], n = full.length, pos = new Float32Array(n * n * 3), ix = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    pos[(j * n + i) * 3] = full[i]; pos[(j * n + i) * 3 + 2] = full[j];
    if (i < n - 1 && j < n - 1) { const k = j * n + i; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(ix);

  const mat = new THREE.ShaderMaterial({
    uniforms: wu, transparent: true, defines: {},
    vertexShader: /* glsl */`
      varying vec2 vP; varying vec2 vAt; varying vec3 vW; varying float vSd; uniform float uGeoFade; ${WAVE_GLSL}
      void main() {
        vec3 w = (modelMatrix * vec4(position, 1.0)).xyz; vAt = w.xz; vP = w.xz - uOrg;
        float sd = shoreAt(vAt); vSd = sd;
        w += waveOffset(vP, waveAmp(vP, sd), length(position.xz) / uGeoFade);
        vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vP; varying vec2 vAt; varying vec3 vW; varying float vSd; uniform vec4 uShip; uniform vec3 uShipDim; uniform vec4 uGust[3]; uniform float uTropic, uFoamAmount, uReach, uWindSpeed; uniform vec2 uWindDir;
      uniform vec3 uWaterDeep, uWaterShallow, uWaterCrest; uniform vec4 uLamp[${LAMPS}];
      ${SKY_GLSL} ${WAVE_GLSL} ${WATER_GLSL}
      void main() {
        vec3 toP = vW - cameraPosition; float dist = length(toP); vec3 V = -toP / dist;
        float foot = dist * uPix / (0.22 + 0.78 * max(V.y, 0.0));                     // how much water a pixel covers, with the help of anisotropic maps
        float sd = shoreAt(vAt), A = waveAmp(vP, sd), rough = 0.0012, bump;
        vec4 big = texture2D(uNoise, vP * 0.0031), far = texture2D(uNoise, vP * 0.00083 + 0.3);      // no two stretches of water are alike
        vec4 sw = waveSlope(vP, A, foot, rough);

        // gusts: cat's paws, where the wind presses on the water
        float gust = 0.0;
        for (int i = 0; i < 3; i++) { vec2 e = (vAt - uGust[i].xy) / uGust[i].z; float q = dot(e, e); if (q < 1.8) gust = max(gust, uGust[i].w * smoothstep(1.1, 0.25, q + (big.g - 0.5) * 1.4)); }
        float lee = mix(0.5, 1.0, smoothstep(3.0, 60.0, sd)) * (0.55 + 0.9 * far.r) * (1.0 + gust * 0.75);
        vec2 g = sw.xy / max(1.0 - uChop * sw.z, 0.35) + smallWaves(vP, foot, lee, rough, bump);

        // the hull presses the water aside: a ridge off the bow, and the smooth of the wake
        vec2 q = vAt - uShip.xy, fw = vec2(sin(uShip.z), -cos(uShip.z)), sidev = vec2(-fw.y, fw.x); float al = dot(q, fw), sc = dot(q, sidev), ac = abs(sc), hullE = 99.0, sp = uShip.w, bowF = 0.0;
        bool nearHull = abs(al) < 60.0 && ac < 34.0;
        if (nearHull) {
          float t = clamp(al / uShipDim.x, -1.0, 1.0), hw = uShipDim.y * (t > 0.0 ? sqrt(max(1.0 - t * t * t, 0.0)) : 1.0 - 0.25 * t * t);
          hullE = length(vec2(max(ac - hw, 0.0), max(abs(al) - uShipDim.x, 0.0)));
          float arm = ac - hw - (uShipDim.x * 0.92 - al) * 0.24, on = smoothstep(0.05, 0.5, sp) * smoothstep(uShipDim.x + 1.0, uShipDim.x - 1.5, al) * smoothstep(-uShipDim.x * 3.4, uShipDim.x * 0.4, al);
          g += sidev * sign(sc) * on * sin(clamp(arm * 1.15, -3.1416, 3.1416)) * 0.26;
          bowF = on * exp(-arm * arm * 0.32);
        }
        vec3 Nn = normalize(vec3(g.x, 1.0, g.y));
        vec3 Ns = normalize(vec3(g.x * 0.72, 1.0, g.y * 0.72)); float nd = dot(Ns, V), nv = 0.5 * (nd + sqrt(nd * nd + 0.07 * uWaveHeight * V.y + 0.001)), F = min(waterMirror(nv, rough + 0.004), mix(0.95, 0.4, smoothstep(0.03, 0.3, V.y)));     // a facet turned away from us hides behind its neighbour, it is no mirror
        // the sky in the water. Far off only the sides of the waves that face us are seen, and they mirror the higher, darker sky
        vec3 R = reflect(-V, Ns); R.y = abs(R.y) + 1.5 * sqrt(rough) * (1.0 - nv); vec3 sky = skyBase(normalize(R));
        sky = mix(sky, vec3(dot(sky, vec3(0.3, 0.55, 0.15))) * vec3(0.84, 1.04, 1.0), 0.42) * (0.86 + 0.28 * far.g);

        // the water itself
        vec3 light = uAmb * 0.42 + uKeyCol * (0.05 + 0.2 * max(uKey.y, 0.0));
        float shallow = exp(-max(sd, 0.0) / uReach), mottled = big.r - 0.5;
        vec3 body = mix(uWaterDeep, uWaterShallow, clamp(shallow * 0.95 + mottled * shallow * 0.7, 0.0, 1.0));
        body = mix(body, vec3(0.30, 0.56, 0.46), uTropic * smoothstep(0.55, 1.0, shallow) * 0.6);                           // white sand under glass
        float river = smoothstep(1520.0, 1400.0, vAt.x) * smoothstep(850.0, 940.0, vAt.x) * smoothstep(960.0, 1000.0, vAt.y) * smoothstep(1290.0, 1230.0, vAt.y), silt = max(river, smoothstep(300.0, 900.0, vAt.x) * smoothstep(1500.0, 1250.0, vAt.y) * smoothstep(5200.0, 2600.0, vAt.x) * 0.6);
        body = mix(body, vec3(0.05, 0.095, 0.075), silt * 0.7);                                                              // the Thames
        body = mix(body, uMud.rgb * (0.78 + 0.5 * big.r + 0.22 * shallow + bump * 0.06), uMud.a * 0.92);                      // a river has the colour of the land that it carries
        body *= light * (0.82 + 0.36 * far.b + mottled * 0.3);
        // light through the thin top of a wave, most when the sun stands behind it
        float back = pow(max(dot(-V, normalize(uKey + vec3(0.0, 0.2, 0.0))), 0.0), 3.0), top = smoothstep(-0.25, 1.25, vW.y / (uWaveHeight * 0.9 + 0.25)) * smoothstep(-0.02, 0.2, sw.w + bump * uShortK * 0.8);
        body += uWaterCrest * (uKeyCol * (0.035 + 0.30 * back) + uAmb * 0.07) * top * min(uWaveHeight, 1.5) * (1.0 - uMud.a);
        body *= (1.0 - gust * 0.3) * clamp(1.0 + dot(g, normalize(uKey.xz + 0.0001)) * 2.2 * (1.0 - 0.6 * uNight) + bump * 0.10, 0.45, 1.8);
        float lift = smoothstep(-1.5, 1.5, vW.y / (uWaveHeight * 0.75 + 0.2));
        vec3 col = mix(body, sky, F) * mix(1.0, 0.70 + 0.42 * lift, min(uWaveHeight * 0.6, 1.0));     // troughs lie in the shade of the waves round them
        if (nearHull) col *= 1.0 - 0.62 * exp(-hullE * 0.75);

        // sun or moon, and lanterns
        float sunUp = smoothstep(0.0, 0.05, uKey.y);
        col += uKeyCol * mix(vec3(1.0), vec3(1.0, 0.86, 0.66), smoothstep(0.45, 0.05, uKey.y) * (1.0 - uNight)) * min(glint(g, V, uKey, rough + 0.0005 + foot * 0.0004) * mix(0.55, 0.2, smoothstep(0.25, 0.65, uKey.y)), 1.7) * sunUp;
        if (uNight > 0.03) for (int i = 0; i < ${LAMPS}; i++) if (uLamp[i].w > 0.0) { vec3 to = uLamp[i].xyz - vW; float d2 = dot(to, to); col += vec3(1.0, 0.5, 0.16) * uNight * uLamp[i].w * min(glint(g, V, normalize(to), rough + 0.004) * 0.5, 5.0) / (1.0 + d2 * 0.0006); }

        // foam. Fresh where the water folds over, then a net behind the crest that thins away; and only here and there along it
        vec4 patches = texture2D(uFoamMap, laid(vP, uLayer[5]));
        float ruffle = bump * (uShortK * 1.1 + 0.09 * uFoamAmount) + (patches.b - 0.5) * 0.34, limit = mix(0.12, 0.30, uFoamAmount), fresh = uChop * sw.z + ruffle, old = uChop * sw.w + ruffle;
        float much = max(smoothstep(limit, limit + 0.22, fresh) * 0.88, smoothstep(limit - 0.04, limit + 0.3, old) * 0.56) * smoothstep(0.0, 0.3, uFoamAmount) * smoothstep(0.34, 0.66, patches.b + uFoamAmount * 0.18);
        much *= 1.0 - 0.45 * smoothstep(300.0, 1500.0, dist);
        #if ROWS
        if (uFoamAmount > 0.6) { vec2 w = laid(vP, uLayer[5]); much = max(much, (uFoamAmount - 0.6) * 0.95 * smoothstep(0.52, 0.8, texture2D(uFoamMap, w * vec2(1.0, 4.0)).b)); }   // a gale combs the foam into rows
        #endif
        // surf: bands that run up the shore, each at its own pace
        float bend = (big.g - 0.5) * 2.0, thin = max(1.0, foot * 0.7), run = fract(sd * 0.055 + uTime * 0.085 + bend * 0.9), surf = smoothstep(22.0, 4.0, sd + bend * 3.0) * smoothstep(0.0, 0.12, run) * smoothstep(0.8, 0.12, run) * 0.86 + smoothstep(5.0 * thin, 0.4, sd + bend * 1.6) * 0.98;
        surf *= (0.5 + 0.5 * min(uWaveHeight, 1.3)) * (1.0 - river * 0.55) * (1.0 - uMud.a * 0.72) * step(-6.0, sd);
        much = max(much, surf);
        if (nearHull) {
          float side = max(exp(-hullE * 1.1) * (0.34 + 0.6 * sp), smoothstep(0.7, 0.1, hullE) * 0.5), wash = bowF * smoothstep(0.04, 0.4, sp) * (0.5 + 0.5 * smoothstep(-uShipDim.x * 2.6, uShipDim.x, al));
          much = max(much, clamp(max(side, wash), 0.0, 0.96));
        }
        float foam = much > 0.01 ? foamAt(vP, much, foot) : 0.0;
        col += uWaterCrest * light * 0.16 * much * (1.0 - uMud.a);                    // air under the foam makes the water paler
        col = mix(col, (uAmb * 0.55 + uKeyCol * (0.10 + 0.17 * max(uKey.y, 0.0))) * (0.9 + 0.5 * dot(Nn.xz, uKey.xz)), foam * 0.9);

        float alpha = clamp(smoothstep(-1.0, 9.0, sd) + foam * 0.7, 0.0, 1.0);
        alpha = max(alpha, F * 0.8); alpha = max(alpha, smoothstep(500.0, 900.0, dist));
        col = seaFog(col, toP);
        // towards the horizon the sea goes over into haze, before there could be a line
        col = mix(col, skyBase(normalize(vec3(toP.x, 0.0, toP.z))), smoothstep(0.075, 0.003, V.y) * smoothstep(80.0, 800.0, dist));
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 10; mesh.name = 'sea'; scene.add(mesh);
  const px = new THREE.Vector2(); mesh.onBeforeRender = (r, s, c) => { r.getDrawingBufferSize(px); wu.uPix.value = 2 / (c.projectionMatrix.elements[5] * px.y); };
  let tier = ''; const setTier = (t) => { if (!TIERS[t] || t === tier) return; tier = t; wave.used = TIERS[t].trains; mat.defines = { MAPS: TIERS[t].maps, ROWS: TIERS[t].rows }; mat.needsUpdate = true; };
  setTier(quality.water || (low ? 'light' : 'full'));

  const wakeMat = new THREE.ShaderMaterial({
    uniforms: wu, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30, defines: { MAPS: 2 },
    vertexShader: /* glsl */`
      attribute vec3 info; varying vec3 vI; varying vec3 vTo; varying vec2 vP; ${WAVE_GLSL}
      void main(){ vec3 w = position; vP = w.xz - uOrg; vI = info; w += waveOffset(vP, waveAmp(vP, shoreAt(w.xz)), 0.0); w.y += 0.1 + length(w - cameraPosition) * 0.0016;
        vTo = w - cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: /* glsl */`
      varying vec3 vI; varying vec3 vTo; varying vec2 vP; uniform vec3 uWaterCrest; ${SKY_GLSL} ${WATER_GLSL}
      void main(){ // info: side -1..1, age 0..1, strength
        float s = abs(vI.x), age = vI.y, foot = length(vTo) * uPix * 2.0, fade = 1.0 - age;
        float torn = (texture2D(uNoise, vP * 0.06).r - 0.5) * 0.35;
        float mid = smoothstep(0.7, 0.05, s + torn) * fade * fade * 0.86, arms = smoothstep(0.55, 0.86, s + torn * 0.4) * smoothstep(1.0, 0.9, s) * fade * 0.56;
        float much = max(mid, arms) * vI.z * smoothstep(0.0, 0.03, age + 0.01);
        float foam = foamAt(vP, clamp(much * 1.05, 0.0, 0.94), foot), pale = smoothstep(0.85, 0.1, s) * smoothstep(0.0, 0.35, fade) * vI.z * 0.26;     // churned water stays pale long after its foam is gone
        vec3 white = uAmb * 0.55 + uKeyCol * (0.10 + 0.17 * max(uKey.y, 0.0)), c = mix(uWaterCrest * (uAmb * 0.5 + uKeyCol * 0.22), white, clamp(foam * 1.4, 0.0, 1.0));
        gl_FragColor = vec4(seaFog(c, vTo), clamp(foam * 0.92 + pale * (1.0 - foam), 0.0, 0.92));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const P = low ? 26 : 44;
  function createWake() {
    const g = new THREE.BufferGeometry(), pa = new Float32Array(P * 6), ia = new Float32Array(P * 6), idx = [];
    for (let i = 0; i < P - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.BufferAttribute(pa, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('info', new THREE.BufferAttribute(ia, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.Mesh(g, wakeMat); m.frustumCulled = false; m.renderOrder = 12; scene.add(m);
    // trail points: x, z, dir x, dir z, born, strength
    const T = new Float32Array(P * 6); let head = 0, count = 0, lx = 0, lz = 0;
    const LIFE = 9;
    const put = (i, x, z, dx, dz, t, st) => { T[i * 6] = x; T[i * 6 + 1] = z; T[i * 6 + 2] = dx; T[i * 6 + 3] = dz; T[i * 6 + 4] = t; T[i * 6 + 5] = st; };
    return {
      mesh: m,
      reset() { count = 0; m.visible = false; },
      dispose() { scene.remove(m); g.dispose(); },
      /** x, z is the stern; speed in units/s */
      update(t, x, z, heading, speed, beam) {
        const dx = Math.sin(heading), dz = -Math.cos(heading), st = Math.min(1, speed / 14);
        if (!count || Math.hypot(x - lx, z - lz) > 90) { count = 2; head = 1; put(0, x, z, dx, dz, t, 0); put(1, x, z, dx, dz, t, st); lx = x; lz = z; }
        put(head, x, z, dx, dz, t, st);
        const gap = Math.max(1.6, speed * LIFE / P);
        if (Math.hypot(x - lx, z - lz) > gap) { head = (head + 1) % P; count = Math.min(P, count + 1); put(head, x, z, dx, dz, t, st); lx = x; lz = z; }
        for (let k = 0; k < P; k++) {
          const i = (head - Math.min(k, count - 1) + P) % P * 6, age = Math.min(1, (t - T[i + 4]) / LIFE);
          const w = beam * 0.62 + age * LIFE * (0.9 + T[i + 5] * 2.1), nx = -T[i + 3] * w, nz = T[i + 2] * w, o = k * 6;
          pa[o] = T[i] + nx; pa[o + 2] = T[i + 1] + nz; pa[o + 3] = T[i] - nx; pa[o + 5] = T[i + 1] - nz;
          ia[o] = -1; ia[o + 1] = age; ia[o + 2] = T[i + 5]; ia[o + 3] = 1; ia[o + 4] = age; ia[o + 5] = T[i + 5];
        }
        g.attributes.position.needsUpdate = g.attributes.info.needsUpdate = true; m.visible = true;
      },
    };
  }
  let started = false; const mud = new THREE.Vector4();
  /** The colour of the river she is on. It begins at the mouth, a little more with every length upstream. */
  function muddy(x, z, ease) {
    const r = riverAt(x, z), m = wu.uMud.value; if (r) { const c = RIVERS[r.id].water; mud.set(c[0], c[1], c[2], RIVERS[r.id].into ? 1 : smooth(-20, 160, r.s)); if (m.w < 0.02) m.set(mud.x, mud.y, mud.z, m.w); } else mud.w = 0;
    m.lerp(mud, ease); if (m.w < 0.004) m.w = 0;
  }
  const goal = () => SEA_STATES[STATE_OF[weather]] || SEA_STATES.breeze;
  let weather = 'clear';
  return {
    mesh, uniforms: wu, createWake, maps, state, get tier() { return tier; }, setTier,
    /** The sea that belongs to a weather. It comes by itself, over some seconds; instant only behind the loading veil. */
    set(name, instant) { weather = name; if (instant) { Object.assign(state, goal()); wave.amp = state.waveHeight; wave.chop = state.chop; wave.swell = state.swell; } },
    /** Before anything floats: moves the waves on, so that hulls and surface agree. wind: { dir, speed }. */
    advance(dt, t, wind, x, z) {
      const k = 1 - Math.exp(-dt / 6), to = goal(), snap = !started, gusty = 0.86 + 0.28 * wind.speed; for (const n in to) state[n] += (to[n] - state[n]) * (snap ? 1 : k);
      wave.amp = state.waveHeight; wave.chop = state.chop; wave.swell = state.swell; advanceWaves(dt, t, wind.dir, x, z, snap); layers.advance(dt, wind.dir, wave.x, wave.z, snap);
      wu.uRippleK.value = state.ripple * gusty; wu.uShortK.value = state.short * gusty; wu.uFoamAmount.value = state.foam; wu.uWindSpeed.value = wind.speed; wu.uWindDir.value.set(Math.sin(wind.dir), -Math.cos(wind.dir)); W.sync();
    },
    /** ship: { x, z, heading, speed01, half, beam }. lamps: other lights near by, [{ x, y, z, w }]. */
    update(x, z, ship, lamps = []) {
      roll(x, z); const g = toGeo(x, z), climate = climateOf(g.lon, g.lat), warm = climate === 'tropic' || climate === 'dry' ? 1 : 0, P1 = COLOURS[climate === 'ice' ? 'polar' : chartAt(x, z).id === 'cathay' ? 'cathay' : warm ? 'tropic' : 'home'], ease = started ? 0.01 : 1;
      for (const k of TONE) tone[k].lerp(P1[k], ease); wu.uReach.value += (P1.reach - wu.uReach.value) * ease; wu.uTropic.value += (warm - wu.uTropic.value) * ease; muddy(x, z, started ? 0.02 : 1); started = true;
      mesh.position.set(Math.round(x / cell) * cell, 0, Math.round(z / cell) * cell);
      if (ship) {
        wu.uShip.value.set(ship.x, ship.z, ship.heading, ship.speed01); wu.uShipDim.value.set(ship.half, ship.beam, 0);
        const L = wu.uLamp.value, a = ship.half * 0.98; L[0].set(ship.x - Math.sin(ship.heading) * a, ship.half * 0.62, ship.z + Math.cos(ship.heading) * a, 1); for (let i = 1; i < LAMPS; i++) { const l = lamps[i - 1]; if (l) L[i].set(l.x, l.y, l.z, l.w ?? 1); else L[i].w = 0; }
      }
    },
  };
}
