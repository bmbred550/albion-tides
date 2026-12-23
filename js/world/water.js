/** The sea: Gerstner waves shared by GPU and CPU, shading, wakes. */
import * as THREE from 'three';
import { U, SKY_GLSL } from './shade.js';
import { getField, shoreDist } from './coast.js';
import { rng, smooth } from './noise.js';

// direction (x, z), wavelength, amplitude at factor 1
const WAVES = [[0.83, -0.56, 78, 0.52], [0.98, 0.2, 47, 0.36], [0.5, -0.87, 29, 0.24], [0.94, -0.34, 18.5, 0.13], [0.2, -0.98, 11.7, 0.075]]
  .map(([x, z, l, a]) => { const n = Math.hypot(x, z), k = 2 * Math.PI / l; return { x: x / n, z: z / n, k, w: Math.sqrt(9.81 * k), a }; });
const CHOP = 1.25;
export const wave = { amp: 1 };
const damp = (x, z) => 0.13 + 0.87 * smooth(4, 75, shoreDist(x, z));

/** Height of the water surface above world point (x, z). */
export function waveHeight(x, z, t) {
  const A = wave.amp * damp(x, z); let ox = 0, oz = 0, y = 0;
  for (let pass = 0; pass < 2; pass++) {
    const px = x - ox, pz = z - oz; ox = oz = y = 0;
    for (let i = 0; i < 5; i++) {
      const w = WAVES[i], ph = (w.x * px + w.z * pz) * w.k - w.w * t, a = w.a * A, c = Math.cos(ph) * a * CHOP;
      ox -= w.x * Math.sin(ph) * a * CHOP; oz -= w.z * Math.sin(ph) * a * CHOP; y += c / CHOP;
    }
  }
  return y;
}
const f = (v) => v.toFixed(6);
export const WAVE_GLSL = /* glsl */`
uniform float uAmp; uniform sampler2D uShore; uniform vec4 uShoreBox;
float shoreAt(vec2 p) { return (texture2D(uShore, (p - uShoreBox.xy) / uShoreBox.zw).r * 255.0 - 64.0) * 0.75; }
float waveDamp(float sd) { return 0.13 + 0.87 * smoothstep(4.0, 75.0, sd); }
vec3 waveOffset(vec2 p, float A, float dist) {
  vec3 o = vec3(0.0); float ph, a;
  ${WAVES.map((w) => `a = ${f(w.a)} * A * (1.0 - smoothstep(${f(6 / w.k)}, ${f(26 / w.k)}, dist)); ph = dot(p, vec2(${f(w.x)}, ${f(w.z)})) * ${f(w.k)} - ${f(w.w)} * uTime;
  o += vec3(${f(-w.x * CHOP)} * sin(ph), cos(ph), ${f(-w.z * CHOP)} * sin(ph)) * a;`).join('\n  ')}
  return o;
}
`;

export function createWater(scene, { quality, chart = 'home' }) {
  const low = quality.level === 'low';
  const fld = getField(chart);
  // Shore distance as an 8-bit texture: value*0.75-48 units
  const bytes = new Uint8Array(fld.w * fld.h);
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.max(0, Math.min(255, fld.data[i] / 0.75 + 64));
  const shore = new THREE.DataTexture(bytes, fld.w, fld.h, THREE.RedFormat);
  shore.unpackAlignment = 1; shore.minFilter = shore.magFilter = THREE.LinearFilter; shore.needsUpdate = true;
  const wu = {
    ...U, uAmp: { value: 1 }, uShore: { value: shore },
    uShoreBox: { value: new THREE.Vector4(fld.x0 - fld.cell / 2, fld.z0 - fld.cell / 2, fld.w * fld.cell, fld.h * fld.cell) },
    uNorm: { value: ripples() }, uShip: { value: new THREE.Vector4(0, 0, 0, 0) }, uShipDim: { value: new THREE.Vector3(6, 2, 0) }, uGust: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 1, 0)) },
    uGeoFade: { value: low ? 0.55 : 1 },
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
    uniforms: wu, transparent: true, defines: { ...(low ? { LOW: 1 } : {}), ...(chart === 'home' ? {} : { TROPIC: 1 }) },
    vertexShader: /* glsl */`
      uniform float uTime; varying vec2 vP; varying vec3 vW; varying float vSd; uniform float uGeoFade; ${WAVE_GLSL}
      void main() {
        vec3 w = (modelMatrix * vec4(position, 1.0)).xyz; vP = w.xz;
        float sd = shoreAt(vP); vSd = sd;
        float dist = length(position.xz) / uGeoFade;
        w += waveOffset(vP, uAmp * waveDamp(sd), dist);
        vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vP; varying vec3 vW; varying float vSd; uniform sampler2D uNorm; uniform vec4 uShip; uniform vec3 uShipDim; uniform vec4 uGust[3];
      ${SKY_GLSL} ${WAVE_GLSL}
      void main() {
        vec3 toP = vW - cameraPosition; float dist = length(toP); vec3 V = -toP / dist;
        float sd = shoreAt(vP);
        float A = uAmp * waveDamp(sd);
        // analytic normal of the same waves, softened with distance
        vec2 g = vec2(0.0); float ph, a, crest = 0.0;
        ${WAVES.map((w) => `ph = dot(vP, vec2(${f(w.x)}, ${f(w.z)})) * ${f(w.k)} - ${f(w.w)} * uTime; a = ${f(w.a * w.k)} * A * (1.0 - 0.85 * smoothstep(${f(20 / w.k)}, ${f(90 / w.k)}, dist)); g += vec2(${f(w.x)}, ${f(w.z)}) * sin(ph) * a; crest += cos(ph) * a;`).join('\n        ')}
        float rough = 0.55 + 0.45 * min(uAmp, 1.6);
        vec2 n1 = texture2D(uNorm, vP * 0.031 + uTime * vec2(0.021, -0.013)).xy - 0.5;
        vec2 n2 = texture2D(uNorm, vP * 0.0093 + uTime * vec2(-0.006, -0.009)).xy - 0.5;
        vec2 n0 = texture2D(uNorm, vP.yx * 0.105 + uTime * vec2(-0.045, 0.034)).xy - 0.5;
        #ifdef LOW
        vec2 d = n0 * 0.4 * exp(-dist * 0.006) + n1 * 0.42 + n2 * 0.2;
        #else
        vec2 n00 = texture2D(uNorm, vP * 0.31 + uTime * vec2(0.06, -0.08)).xy - 0.5;
        vec2 d = n00 * 0.36 * exp(-dist * 0.016) + n0 * 0.42 * exp(-dist * 0.004) + n1 * 0.30 + n2 * 0.18;
        #endif
        float calm = mix(0.55, 1.0, smoothstep(5.0, 60.0, sd));
        g += d * rough * calm * mix(1.0, 0.42, smoothstep(150.0, 1500.0, dist));
        // cat's paws: a gust roughens the water into a dark patch with torn edges
        float gust = 0.0;
        for (int i = 0; i < 3; i++) { vec2 e = (vP - uGust[i].xy) / uGust[i].z; float q = dot(e, e); if (q < 1.6) gust = max(gust, uGust[i].w * smoothstep(1.0, 0.45, q + (texture2D(uNoise, vP * 0.021).r - 0.5) * 1.3)); }
        g += (n1.yx * 1.1 + n0 * 0.8) * gust * 0.5;
        vec3 N = normalize(vec3(g.x, 1.0, g.y));
        float nv = max(dot(N, V), 0.0);
        float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
        F *= mix(1.0, 0.62, smoothstep(60.0, 1200.0, dist) * min(uAmp, 1.0));     // distant waves hide their mirror angles
        vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.02; R = normalize(R);
        vec3 sky = skyBase(R);
        // body colour: deep blue-green, turquoise over shallows and through crests
        vec3 light = uAmb * 0.62 + uKeyCol * (0.12 + 0.3 * max(uKey.y, 0.0));
        float shallow = exp(-max(sd, 0.0) * 0.055);
        float mid = exp(-max(sd, 0.0) * 0.011);
        float mottled = texture2D(uNoise, vP * 0.004).r;
        vec3 deep = mix(vec3(0.006, 0.05, 0.095), vec3(0.012, 0.115, 0.15), mid * 0.8 + mottled * 0.25);
        float river = smoothstep(1520.0, 1400.0, vP.x) * smoothstep(850.0, 940.0, vP.x) * smoothstep(960.0, 1000.0, vP.y) * smoothstep(1290.0, 1230.0, vP.y);
        float silt = max(river, smoothstep(300.0, 900.0, vP.x) * smoothstep(1500.0, 1250.0, vP.y) * 0.75);
        deep = mix(deep, vec3(0.022, 0.085, 0.085), river * 0.8);
        vec3 body = mix(deep, mix(vec3(0.045, 0.27, 0.27), vec3(0.085, 0.165, 0.125), silt), clamp(shallow * 0.9 + (mottled - 0.5) * shallow, 0.0, 1.0));
        #ifdef TROPIC
        // clear blue water that turns to turquoise and then to glass over white sand
        float reef = exp(-max(sd, 0.0) * 0.024);
        body = mix(mix(vec3(0.004, 0.055, 0.135), vec3(0.008, 0.085, 0.17), mottled), vec3(0.015, 0.36, 0.40), clamp(reef * 0.85 + (mottled - 0.5) * reef * 0.8, 0.0, 1.0));
        body = mix(body, vec3(0.19, 0.52, 0.46), shallow * shallow * 0.75);
        #endif
        body *= light;
        float back = pow(max(dot(-V, normalize(uKey + vec3(0.0, 0.25, 0.0))), 0.0), 3.0);
        body += vec3(0.02, 0.2, 0.17) * (uKeyCol * (0.10 + 0.5 * back) + uAmb * 0.12) * smoothstep(-0.02, 0.24, crest);
        vec3 col = mix(body, sky, F);
        col *= 1.0 - gust * 0.42;
        // glitter
        vec3 H = normalize(uKey + V); float nh = max(dot(N, H), 0.0);
        float gl = pow(nh, 420.0) * 9.0 + pow(nh, 70.0) * 0.35;
        col += uKeyCol * gl * smoothstep(0.0, 0.05, uKey.y) * mix(1.0, 1.35, uNight);
        // foam
        vec4 fn = texture2D(uNoise, vP * 0.045 + g * 0.05 + uTime * 0.004);
        vec4 fm = texture2D(uNoise, vP * 0.17 - uTime * vec2(0.012, 0.006));
        vec4 fs = texture2D(uNoise, vP * 0.43 + (fm.rg - 0.5) * 0.25 + uTime * vec2(0.01, 0.0));
        float lace = 1.0 - smoothstep(0.05, 0.5, fm.b * 0.38 + fs.b * 0.42 + (fs.g - 0.5) * 0.3 + (fn.r - 0.45) * 0.35);
        float caps = smoothstep(0.55, 1.15, uAmp) * smoothstep(0.13, 0.30, crest + (fn.r - 0.5) * 0.22) * (0.25 + 0.75 * lace);
        caps *= 1.0 - 0.55 * smoothstep(200.0, 900.0, dist);
        float swash = sin(sd * 0.55 + uTime * 0.9 + fn.r * 5.0) * 0.5 + 0.5;
        float surf = smoothstep(mix(15.0, 5.0, river), 1.0, sd) * smoothstep(0.35, 0.95, swash) * (0.3 + 0.7 * lace) + smoothstep(4.5, 0.6, sd + (fn.g - 0.5) * 3.0) * 0.9;
        surf *= (0.55 + 0.45 * min(uAmp, 1.3)) * (1.0 - river * 0.45);
        // the player's hull: contact shadow, bow wave, foam along the side
        vec2 q = vP - uShip.xy; vec2 fw = vec2(sin(uShip.z), -cos(uShip.z)); float al = dot(q, fw), ac = abs(dot(q, vec2(-fw.y, fw.x)));
        float hullF = 0.0;
        if (abs(al) < 40.0 && ac < 24.0) {
          float t = clamp(al / uShipDim.x, -1.0, 1.0);
          float hw = uShipDim.y * (t > 0.0 ? sqrt(max(1.0 - t * t * t, 0.0)) : 1.0 - 0.25 * t * t);
          float e = length(vec2(ac - hw, max(abs(al) - uShipDim.x, 0.0)) * vec2(1.0, 0.8)); if (ac < hw && abs(al) < uShipDim.x) e = 0.0;
          float sp = uShip.w;
          col *= 1.0 - 0.55 * exp(-e * 0.8);
          float bow = exp(-pow(max(ac - hw - (uShipDim.x - al) * 0.17, 0.0) * 1.3, 2.0)) * smoothstep(uShipDim.x + 0.8, uShipDim.x - 1.2, al) * smoothstep(-uShipDim.x * 1.2, uShipDim.x * 0.6, al);
          hullF = (bow * smoothstep(0.08, 0.7, sp) * 1.25 + exp(-e * 3.0) * (0.35 + 0.45 * sp)) * (0.25 + 0.9 * lace);
        }
        float foam = clamp(caps + surf + hullF, 0.0, 1.0);
        col = mix(col, (uAmb * 0.62 + uKeyCol * 0.26) * 0.95, foam * 0.92);
        float alpha = clamp(smoothstep(-1.0, 9.0, sd) + foam * 0.7, 0.0, 1.0);
        alpha = max(alpha, F * 0.8); alpha = max(alpha, smoothstep(500.0, 900.0, dist));
        col = seaFog(col, toP);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 10;
  scene.add(mesh);

  const wakeMat = new THREE.ShaderMaterial({
    uniforms: wu, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30,
    vertexShader: /* glsl */`
      uniform float uTime; attribute vec3 info; varying vec3 vI; varying vec3 vTo; varying vec2 vP; ${WAVE_GLSL}
      void main(){ vec3 w = position; vP = w.xz; vI = info; vec3 cc = w; w += waveOffset(vP, uAmp * waveDamp(shoreAt(vP)), 0.0); w.y += 0.12 + length(w - cameraPosition) * 0.0016;
        vTo = w - cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: /* glsl */`
      varying vec3 vI; varying vec3 vTo; varying vec2 vP; ${SKY_GLSL}
      void main(){ // info: side -1..1, age 0..1, strength
        float s = abs(vI.x), age = vI.y;
        float n = texture2D(uNoise, vP * 0.16).b * 0.45 + texture2D(uNoise, vP * 0.43).b * 0.45 + (texture2D(uNoise, vP * 0.07).r - 0.45) * 0.5;
        float lace = 1.0 - smoothstep(0.05, 0.25 + 0.4 * (1.0 - age), n * (0.55 + age));
        float arms = smoothstep(0.45, 0.88, s) * smoothstep(1.0, 0.86, s) * smoothstep(0.0, 0.10, age) * (0.45 + 0.55 * lace);
        float mid = smoothstep(0.62, 0.0, s) * (1.0 - age * 0.75);
        float a = (arms * 0.7 + mid * 0.95) * (0.10 + 0.90 * lace) * pow(1.0 - age, 1.5) * vI.z * 0.85;
        vec3 c = seaFog(uAmb * 0.62 + uKeyCol * 0.26, vTo);
        gl_FragColor = vec4(c, clamp(a, 0.0, 0.92));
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
    const LIFE = 7;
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
          const w = beam * 0.62 + age * LIFE * (0.7 + T[i + 5] * 1.5), nx = -T[i + 3] * w, nz = T[i + 2] * w, o = k * 6;
          pa[o] = T[i] + nx; pa[o + 2] = T[i + 1] + nz; pa[o + 3] = T[i] - nx; pa[o + 5] = T[i + 1] - nz;
          ia[o] = -1; ia[o + 1] = age; ia[o + 2] = T[i + 5]; ia[o + 3] = 1; ia[o + 4] = age; ia[o + 5] = T[i + 5];
        }
        g.attributes.position.needsUpdate = g.attributes.info.needsUpdate = true; m.visible = true;
      },
    };
  }
  return {
    mesh, uniforms: wu, createWake,
    update(x, z, ship) {
      mesh.position.set(Math.round(x / cell) * cell, 0, Math.round(z / cell) * cell);
      wu.uAmp.value = wave.amp;
      if (ship) { wu.uShip.value.set(ship.x, ship.z, ship.heading, ship.speed01); wu.uShipDim.value.set(ship.half, ship.beam, 0); }
    },
  };
}

/** Tileable ripple slopes in RG. */
function ripples(size = 256) {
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
  return t;
}
