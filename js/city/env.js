/** Materials, light, sky, river, smoke, lamplight and gulls for the city. */
import * as THREE from 'three';
import { makeTextures, TILE, rng } from '../gfx/textures.js';
import { AREA, WATER_Y, QUAY } from './town.js';

export const U = { time: { value: 0 }, night: { value: 0 } };

export function makeMaterials(ctx, high) {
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
  for (const k of ['cobble', 'plaster', 'brick', 'roof', 'stone', 'planks']) ctx.art.applyTexture(M[k], `tex-${k}`);
  M._tex = T; return M;
}

/** tint: colour of the bare earth. */
export function makeGround(ctx, T, mask, high, { tint = [1.02, 0.98, 0.9] } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: T.cobble });
  ctx.art.applyTexture(m, 'tex-cobble');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMask: { value: mask }, uGrass: { value: T.grass }, uDirt: { value: T.dirt } });
    s.vertexShader = 'varying vec2 vXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vXZ = position.xz;');
    s.fragmentShader = 'varying vec2 vXZ; uniform sampler2D uMask, uGrass, uDirt;\n' + s.fragmentShader.replace('#include <map_fragment>', `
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
  };
  const w = AREA.maxX - AREA.minX, d = QUAY - AREA.minZ, g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2); g.translate((AREA.maxX + AREA.minX) / 2, 0, (QUAY + AREA.minZ) / 2);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = high; mesh.name = 'ground'; return mesh;
}

/* ------------------------------------------------------------ sky + light */
const C = (h) => new THREE.Color(h);
// hour fraction, sun colour, sun power, hemisphere sky, hemisphere ground, hemi power, horizon/fog, zenith, night
const KEYS = [
  [0.0, '#9db8ff', 1.25, '#5f7fc8', '#4a4058', 1.9, '#24365c', '#0b1535', 1], [0.215, '#9db8ff', 1.1, '#6a86c8', '#55485c', 1.9, '#33456e', '#131f45', 1],
  [0.265, '#ffb27e', 2.0, '#a9b4d8', '#7d6a66', 2.0, '#efb48f', '#5a78ad', 0.45], [0.33, '#ffd9a2', 3.7, '#bcd2ea', '#8f7a5e', 2.0, '#ecdcbc', '#4f8ec8', 0], [0.5, '#fff0d0', 4.3, '#c4ddf0', '#9a8564', 2.1, '#d6e4e2', '#3d86c9', 0],
  [0.66, '#ffe0a8', 4.2, '#c0d4e8', '#9c8460', 2.0, '#ecdcb4', '#4a88c0', 0], [0.745, '#ffb868', 4.1, '#b4bcd8', '#9a7a5a', 1.8, '#f6cb8c', '#6b93bf', 0.12], [0.795, '#ff8c56', 2.6, '#9a9cc8', '#7a6060', 1.8, '#ea9c72', '#4d5f95', 0.55],
  [0.845, '#a9a4e0', 1.2, '#6f80c0', '#584a62', 1.9, '#4a4c7c', '#1a2650', 1], [1.0, '#9db8ff', 1.25, '#5f7fc8', '#4a4058', 1.9, '#24365c', '#0b1535', 1],
].map((k) => ({ t: k[0], sun: C(k[1]), si: k[2], hs: C(k[3]), hg: C(k[4]), hi: k[5], fog: C(k[6]), zen: C(k[7]), n: k[8] }));

export function makeSky(scene, high) {
  const cur = { sun: C('#fff'), si: 1, hs: C('#fff'), hg: C('#fff'), hi: 1, fog: C('#fff'), zen: C('#fff'), n: 0, dir: new THREE.Vector3(0, 1, 0), sunDir: new THREE.Vector3(0, 1, 0) };
  const un = { uZen: { value: cur.zen }, uHor: { value: cur.fog }, uSun: { value: cur.sun }, uDir: { value: cur.sunDir }, uNight: U.night, uTime: U.time };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: un,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uZen, uHor, uSun, uDir; uniform float uNight, uTime;
      float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < ${high ? 5 : 3}; i++) { s += a * ns(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.);
        vec3 c = mix(uHor, uZen, pow(smoothstep(0., .75, y), .62));
        float sd = max(dot(d, uDir), 0.); float day = 1. - uNight;
        c += uSun * (pow(sd, 6.) * .16 + pow(sd, 48.) * .35 + smoothstep(.9988, .9994, sd) * 3.) * (uDir.y > -.1 ? 1. : 0.) * (.25 + day);
        if (d.y > .015) {
          vec2 q = d.xz / (d.y + .16) * 1.15 + vec2(uTime * .006, uTime * .002);
          float n = fb(q), m = fb(q * 1.0 + vec2(.13, .1) + uDir.xz * .12);
          float cov = smoothstep(.47, .68, n) * smoothstep(.0, .16, d.y);
          float lit = clamp(.55 + (n - m) * 3.2, 0., 1.);
          vec3 cl = mix(mix(uZen, uHor, .62) * .82, mix(uHor, uSun, .55) * 1.12 + .05 * day, lit);
          c = mix(c, cl, cov * mix(.86, .5, uNight));
          vec2 sp = d.xz / (d.y + .35) * 70.; float st = step(.985, h2(floor(sp))) * smoothstep(.42, .1, length(fract(sp) - .5)) * (.55 + .45 * sin(uTime * 2. + h2(floor(sp) + 3.) * 40.));
          c += st * uNight * uNight * (1. - cov) * smoothstep(.05, .3, d.y) * vec3(.9, .95, 1.);
        }
        vec3 md = normalize(vec3(.35, .62, .7)); float mo = dot(d, md);
        c += uNight * (smoothstep(.9990, .9993, mo) * vec3(1.3, 1.25, 1.05) + pow(max(mo, 0.), 90.) * .22 * vec3(.7, .8, 1.));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  scene.fog = new THREE.Fog(0xffffff, 60, 640);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(hemi, sun, sun.target);
  if (high) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 1; c.far = 220; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.2; sun.shadow.intensity = 0.88; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; }
  const q = new THREE.Vector3(); let tick = 0;
  return {
    cur, sun, hemi, dome,
    set(f) {
      f = ((f % 1) + 1) % 1; let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= f) i++;
      const a = KEYS[i], b = KEYS[i + 1], k = THREE.MathUtils.smoothstep(f, a.t, b.t);
      for (const n of ['sun', 'hs', 'hg', 'fog', 'zen']) cur[n].lerpColors(a[n], b[n], k); for (const n of ['si', 'hi', 'n']) cur[n] = a[n] + (b[n] - a[n]) * k;
      const w = (f - 0.25) * Math.PI * 2; cur.sunDir.set(Math.cos(w), Math.sin(w) * 0.92, 0.42 + 0.25 * Math.sin(w)).normalize();
      if (f > 0.235 && f < 0.815) { cur.dir.copy(cur.sunDir); cur.dir.y = Math.max(cur.dir.y, 0.3); cur.dir.normalize(); } else cur.dir.set(0.35, 0.62, 0.7).normalize();
      // fade across the hand-over from sun to moon
      const e = Math.min(Math.abs(f - 0.235), Math.abs(f - 0.815)) / 0.012; sun.intensity = cur.si * Math.min(1, e); sun.color.copy(cur.sun);
      hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi; scene.fog.color.copy(cur.fog); U.night.value = cur.n;
    },
    follow(p, cam) {
      dome.position.copy(cam.position);
      if (high) { if (tick++ % 2 === 0) sun.shadow.needsUpdate = true; else return; const s = 76 / 2048 * 4; q.set(Math.round(p.x / s) * s, 0, Math.round(p.z / s) * s); sun.target.position.copy(q); sun.position.copy(q).addScaledVector(cur.dir, 110); } else { sun.target.position.set(0, 0, 0); sun.position.copy(cur.dir).multiplyScalar(100); }
    },
  };
}

/* ------------------------------------------------------------------ river */
/** far: z of the other bank. deep, shallow: colours of the water. */
export function makeRiver(scene, sky, high, { far = 150, deep = [0.03, 0.10, 0.10], shallow = [0.085, 0.20, 0.17], lamps = 1 } = {}) {
  const v3 = (c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`;
  const f = scene.fog, un = { uTime: U.time, uNight: U.night, uFog: { value: f.color }, uZen: { value: sky.cur.zen }, uSun: { value: sky.cur.sun }, uDir: { value: sky.cur.dir }, uNear: { value: f.near }, uFar: { value: f.far } };
  const g = new THREE.PlaneGeometry(1400, far - 50); g.rotateX(-Math.PI / 2); g.translate(0, WATER_Y, 58 + (far - 50) / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: un, vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec3 vP; varying float vZ; uniform float uTime, uNight, uNear, uFar; uniform vec3 uFog, uZen, uSun, uDir;
      float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float hgt(vec2 p){ return ns(p * vec2(.32, .55) + vec2(uTime * .35, uTime * .1)) * .6 + ns(p * vec2(.9, 1.5) - vec2(uTime * .5, uTime * .22)) * .3 ${high ? '+ ns(p * vec2(2.4, 3.6) + vec2(uTime * .8, 0.)) * .14' : ''}; }
      void main(){
        vec2 p = vP.xz; float e = .22, h = hgt(p); vec3 n = normalize(vec3((h - hgt(p + vec2(e, 0.))) * 1.05, 1., (h - hgt(p + vec2(0., e))) * 1.05));
        vec3 v = normalize(cameraPosition - vP); float fr = pow(1. - max(dot(n, v), 0.), 3.5);
        vec3 r = reflect(-v, n); vec3 sky = mix(uFog, mix(uZen, uFog, .45), smoothstep(0., .7, r.y)); sky = mix(sky, vec3(dot(sky, vec3(.33))), .25);
        float day = 1. - uNight * .8;
        vec3 deep = mix(${v3(deep)}, ${v3(shallow)}, smoothstep(.2, .95, h)) * (.2 + day * .75) * (uFog * 1.1 + .12);
        vec3 c = mix(deep, sky * .8, clamp(.10 + fr * .75, 0., 1.));
        c += uSun * pow(max(dot(r, uDir), 0.), 90.) * 1.5 * (.4 + day);
        c = mix(c, uFog, smoothstep(.80, .92, h) * .12 * day);
        float ed = min(p.y - 60., ${far.toFixed(1)} - p.y); // foam and the dark of the walls
        c *= .62 + .38 * smoothstep(-1., 7., ed); c += smoothstep(.9, .1, ed + (h - .5) * 1.4) * .16 * day * uFog;
        // lamplight running down the water at night
        float str = ns(vec2(p.x * .55, 3.)) * ns(vec2(p.x * .16 + 9., 1.)); float rip = smoothstep(.42, .75, ns(vec2(p.x * 1.2, p.y * 2.6 - uTime * .9)));
        c += vec3(1., .56, .2) * uNight * uNight * str * rip * (exp(-(p.y - 60.) * .09) + exp(-(${far.toFixed(1)} - p.y) * .07)) * ${(1.9 * lamps).toFixed(2)};
        c = mix(c, uFog, smoothstep(uNear, uFar, vZ));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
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
    if (scan <= 0 && night > 0.02) { scan = 0.3; const near = lamps.filter((l) => l.y < 6 && (l.x - p.x) ** 2 + (l.z - p.z) ** 2 < 26 * 26).sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - (b.x - p.x) ** 2 - (b.z - p.z) ** 2).slice(0, real.length); for (const l of real) if (!near.includes(l.userData.want)) l.userData.want = null; for (const n2 of near) if (!real.some((l) => l.userData.want === n2)) { const f = real.find((l) => !l.userData.want); if (f) f.userData.want = n2; } }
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
