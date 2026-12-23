/** Sky dome, sun, moon, stars, clouds, light rig, weather, rain and lightning. */
import * as THREE from 'three';
import { U, SKY_GLSL, noiseTexture } from './shade.js';
import { smooth, lerp, clamp } from './noise.js';

const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
// Keyed by the height of the sun: [height, zenith, horizon, glow, key light, ambient]
const KEYS = [
  [-0.30, C('#0b1a44', 1.0), C('#2a4470', 1.0), C('#000000'), C('#a8c4f4', 1.25), C('#6484c4', 1.1)],
  [-0.10, C('#1c3268', 1.0), C('#6a6c98', 1.0), C('#c0603a', 0.6), C('#8ea8e0', 0.6), C('#6a80b8', 0.95)],
  [0.03, C('#34549c', 0.85), C('#f59468', 0.95), C('#ff6418', 1.6), C('#ff8a44', 1.9), C('#9488b4', 1.05)],
  [0.18, C('#3579c4', 0.95), C('#f6cd98', 0.95), C('#ffb060', 0.9), C('#ffcb8c', 2.7), C('#a6b8d0', 1.1)],
  [0.45, C('#2673c4', 0.95), C('#b4dcee', 1.0), C('#fff0c8', 0.4), C('#fff0d6', 3.3), C('#a8c8e4', 1.15)],
];
const GREY_Z = new THREE.Color('#5d6e80'), GREY_H = new THREE.Color('#a4b1ba');
/** cover: cloud cover, fog: density, wind: strength 0..1, amp: wave height factor, dark: overcast, rain */
export const WEATHER = {
  clear: { cover: 0.34, fog: 0.00068, wind: 0.5, amp: 0.65, dark: 0, rain: 0 },
  breeze: { cover: 0.5, fog: 0.00076, wind: 0.78, amp: 1.05, dark: 0.1, rain: 0 },
  fog: { cover: 0.7, fog: 0.0042, wind: 0.32, amp: 0.4, dark: 0.8, rain: 0 },
  rain: { cover: 0.85, fog: 0.0014, wind: 0.75, amp: 1.2, dark: 0.68, rain: 0.6 },
  storm: { cover: 1, fog: 0.0019, wind: 1, amp: 2.1, dark: 0.92, rain: 1 },
};
const NEXT = { clear: ['breeze', 'breeze', 'clear', 'fog'], breeze: ['clear', 'clear', 'rain', 'breeze'], fog: ['clear', 'breeze'], rain: ['breeze', 'clear', 'storm', 'fog'], storm: ['rain', 'rain', 'breeze'] };

export function createSky(scene, { quality, bus }) {
  U.uNoise.value ||= noiseTexture(256);
  const low = quality.level === 'low';
  const cloud = { uCover: { value: 0.4 }, uDark: { value: 0 }, uMoon: { value: new THREE.Vector3(0, -1, 0) } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...cloud },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; }',
    fragmentShader: /* glsl */`
      varying vec3 vDir; uniform float uCover; uniform float uDark; uniform vec3 uMoon; ${SKY_GLSL}
      float dens(vec2 p) {
        float n = texture2D(uNoise, p * 0.035 + uTime * vec2(0.0006, 0.0003)).r * 0.62
                + texture2D(uNoise, p * 0.13 - uTime * vec2(0.0005, 0.0)).r * 0.26 + texture2D(uNoise, p * 0.47).g * 0.12;
        return smoothstep(0.78 - uCover * 0.52, 1.0 - uCover * 0.38, n);
      }
      void main() {
        vec3 d = normalize(vDir);
        vec3 c = skyBase(d);
        float up = smoothstep(0.0, 0.12, d.y);
        // stars
        if (uNight > 0.02 && d.y > 0.0) {
          vec3 s = d * 95.0; vec3 id = floor(s); vec3 f = fract(s) - 0.5;
          float h = fract(sin(dot(id, vec3(12.99, 78.23, 37.72))) * 43758.5453);
          vec3 o = (vec3(fract(h * 71.3), fract(h * 337.1), fract(h * 913.7)) - 0.5) * 0.6;
          float st = step(0.965, h) * smoothstep(0.16, 0.0, length(f - o)) * (0.6 + 0.4 * sin(uTime * 2.0 + h * 900.0));
          c += st * uNight * up * vec3(0.9, 0.95, 1.1) * (0.6 + 1.6 * fract(h * 53.0));
        }
        // sun and moon
        float mu = dot(d, uSun);
        vec3 disc = vec3(0.0);
        disc += uKeyCol * (1.0 - uNight) * (smoothstep(0.99955, 0.9998, mu) * 6.0 + pow(max(mu, 0.0), 900.0) * 1.2) * smoothstep(-0.02, 0.01, d.y);
        float mm = dot(d, uMoon);
        float md = smoothstep(0.9994, 0.99955, mm);
        disc += md * uNight * vec3(1.05, 1.02, 0.9) * (0.65 + 0.5 * texture2D(uNoise, d.xy * 9.0).r) + pow(max(mm, 0.0), 260.0) * uNight * vec3(0.16, 0.2, 0.3);
        // clouds on a curved ceiling
        float cl = 0.0; vec3 cc = vec3(1.0);
        if (d.y > 0.005) {
          vec2 p = d.xz / (d.y + 0.16) * 6.0;
          cl = dens(p);
          vec2 toSun = normalize(uKey.xz + 0.0001) * 0.45 * (1.1 - uKey.y);
          float shade = dens(p + toSun) * 0.6 + dens(p + toSun * 2.4) * 0.4;
          float lit = exp(-shade * 1.7);
          vec3 base = mix(uHorizon, uZenith, 0.35) * 0.62 + uAmb * 0.18;
          cc = base * (1.0 - uDark * 0.35) + uKeyCol * lit * 0.27 * (1.0 - uDark * 0.8) + uGlow * lit * pow(max(mu, 0.0), 3.0) * 0.6;
          cc += uFlash * vec3(0.9, 0.95, 1.2) * (0.4 + lit);
          cl *= smoothstep(0.01, 0.16, d.y) * 0.95;
          float rim = cl * (1.0 - cl) * 4.0;
          cc += uKeyCol * rim * pow(max(dot(d, uKey), 0.0), 8.0) * 0.35;
        }
        c += disc * (1.0 - cl * 0.96);
        c = mix(c, cc, cl);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = 5;
  scene.add(dome);

  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = quality.shadows;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 });
  sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.05;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x445566, 1);
  scene.add(sun, sun.target, hemi);

  // rain: line segments wrapped around the camera in the vertex shader
  const N = low ? 700 : 1800, rp = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = Math.random(), y = Math.random(), z = Math.random();
    rp.set([x, y, z, x, y, z + 10], i * 6);
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rainU = { uRain: { value: 0 }, uWindV: { value: new THREE.Vector2() }, ...U };
  const rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: rainU,
    vertexShader: /* glsl */`uniform float uTime; uniform vec2 uWindV; varying float vA;
      void main(){ vec3 p = position; float tail = 0.0; if (p.z > 5.0) { p.z -= 10.0; tail = 1.0; }
        vec3 box = vec3(90.0, 60.0, 90.0); vec3 vel = vec3(uWindV.x, -75.0, uWindV.y);
        vec3 w = p * box + vel * uTime * (0.9 + 0.2 * p.x);
        vec3 r = mod(w - cameraPosition, box) - box * 0.5;
        r -= vel * tail * 0.022; vA = 1.0 - tail * 0.8;
        gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + r, 1.0); }`,
    fragmentShader: `uniform float uRain; varying float vA; ${SKY_GLSL}
      void main(){ gl_FragColor = vec4(uHorizon * 0.8 + 0.25, 0.34 * uRain * vA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  rain.frustumCulled = false; rain.renderOrder = 30; rain.visible = false; scene.add(rain);

  // lightning bolt, rebuilt on each strike
  const boltG = new THREE.BufferGeometry(); boltG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(26 * 2 * 3), 3));
  const bolt = new THREE.Mesh(boltG, new THREE.MeshBasicMaterial({ color: 0xdfe8ff, side: THREE.DoubleSide, transparent: true, toneMapped: false, fog: false }));
  const idx = []; for (let i = 0; i < 25; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  boltG.setIndex(idx); bolt.frustumCulled = false; bolt.visible = false; bolt.renderOrder = 6; scene.add(bolt);
  let boltLife = 0, strikeIn = 4;

  const w = { ...WEATHER.clear, name: 'clear', left: 40 };
  const tmp = new THREE.Color(), col = [0, 1, 2, 3, 4].map(() => new THREE.Color());
  const api = {
    weather: w, sun, hemi, dome,
    windDir: 0.9, windSpeed: 0.5,                       // direction the wind blows TOWARD, compass radians
    setWeather(name, instant) { if (!WEATHER[name]) return; w.name = name; w.left = 45 + Math.random() * 50; if (instant) for (const k in WEATHER[name]) w[k] = WEATHER[name][k]; },
    update(dt, t, day, focus, camera, freeze) {
      U.uTime.value = t;
      // --- weather
      if (!freeze && (w.left -= dt) <= 0) { const o = NEXT[w.name]; api.setWeather(o[(Math.random() * o.length) | 0]); }
      const goal = WEATHER[w.name], k = 1 - Math.exp(-dt / 5);
      for (const key in goal) w[key] = lerp(w[key], goal[key], k);
      api.windDir += (Math.sin(t * 0.021) * 0.010 + Math.sin(t * 0.0083 + 2) * 0.008) * dt;
      api.windSpeed = clamp(w.wind + Math.sin(t * 0.23) * 0.05 + Math.sin(t * 0.61) * 0.03, 0.15, 1.1);
      // --- sun and moon
      const f = ((day % 1) + 1) % 1;
      const p = (f - 0.21) / 0.62, q = ((f - 0.83 + 1) % 1) / 0.38;
      const e = Math.sin(Math.PI * clamp(p, -0.3, 1.3)) * 0.9;
      const night = f < 0.21 || f > 0.83 ? Math.sin(Math.PI * clamp(q, 0, 1)) : 0;
      const sy = p >= 0 && p <= 1 ? e : -Math.min(0.5, night * 0.7);
      U.uSun.value.set(Math.cos(Math.PI * p), sy, 0.42).normalize();
      cloud.uMoon.value.set(Math.cos(Math.PI * (0.15 + q * 0.7)), 0.25 + 0.5 * Math.sin(Math.PI * q), 0.5).normalize();
      const h = U.uSun.value.y;
      U.uNight.value = smooth(0.04, -0.2, h);
      let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
      const a = KEYS[i], b = KEYS[i + 1], m = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
      for (let c = 0; c < 5; c++) col[c].copy(a[c + 1]).lerp(b[c + 1], m);
      const [zen, hor, glow, key, amb] = col, dark = w.dark;
      const lum = 0.22 + 0.78 * smooth(-0.2, 0.25, h);       // how bright grey weather is now
      zen.lerp(tmp.copy(GREY_Z).multiplyScalar(lum * (1 - dark * 0.25 - w.rain * 0.42)), dark * 0.92);
      hor.lerp(tmp.copy(GREY_H).multiplyScalar(lum * (1 - dark * 0.1 - w.rain * 0.42)), dark * 0.9);
      glow.multiplyScalar(1 - dark * 0.9); key.multiplyScalar(1 - dark * 0.78);
      amb.lerp(tmp.copy(GREY_H).multiplyScalar(lum * 1.2), dark * 0.6);
      U.uZenith.value.copy(zen); U.uHorizon.value.copy(hor); U.uGlow.value.copy(glow); U.uAmb.value.copy(amb);
      // the key light passes from sun to moon while it is dimmed
      const useSun = h > -0.02, dim = useSun ? smooth(-0.02, 0.03, h) : smooth(-0.02, -0.12, h);
      U.uKey.value.copy(useSun ? U.uSun.value : cloud.uMoon.value);
      if (U.uKey.value.y < 0.06) { U.uKey.value.y = 0.06; U.uKey.value.normalize(); }
      key.multiplyScalar(dim); U.uKeyCol.value.copy(key);
      U.uFogK.value = w.fog; cloud.uCover.value = w.cover; cloud.uDark.value = dark;
      // --- lightning
      if (w.name === 'storm' && w.rain > 0.7 && !freeze && (strikeIn -= dt) <= 0) {
        strikeIn = 3 + Math.random() * 8; boltLife = 0.45;
        const an = Math.random() * 6.28, r = 700 + Math.random() * 700, P = boltG.attributes.position;
        let x = focus.x + Math.cos(an) * r, z = focus.z + Math.sin(an) * r; const sx = -Math.sin(an), sz = Math.cos(an);
        for (let n = 0; n < 26; n++) { const y = 520 * (1 - n / 25), wd = 3.2 * (1 - n / 30); P.setXYZ(n * 2, x - sx * wd, y, z - sz * wd); P.setXYZ(n * 2 + 1, x + sx * wd, y, z + sz * wd); const j = (Math.random() - 0.5) * 60; x += sx * j; z += sz * j; }
        P.needsUpdate = true; bus?.emit('sfx', 'storm');
      }
      boltLife = Math.max(0, boltLife - dt);
      U.uFlash.value = boltLife > 0 ? (boltLife > 0.3 || (boltLife > 0.12 && boltLife < 0.2) ? 0.9 : 0.25) * Math.min(1, boltLife * 5) : 0;
      bolt.visible = boltLife > 0.05; bolt.material.opacity = Math.min(1, boltLife * 4);
      // --- lights
      sun.color.copy(key); sun.intensity = 1;
      sun.position.copy(focus).addScaledVector(U.uKey.value, 60); sun.target.position.copy(focus);
      hemi.color.copy(amb).lerp(zen, 0.25); hemi.groundColor.copy(amb).multiplyScalar(0.72); hemi.intensity = 1.6 + U.uFlash.value * 2;
      dome.position.copy(camera.position);
      rain.visible = w.rain > 0.04; rainU.uRain.value = w.rain;
      rainU.uWindV.value.set(Math.sin(api.windDir), -Math.cos(api.windDir)).multiplyScalar(26 * api.windSpeed);
    },
  };
  return api;
}
