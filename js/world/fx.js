/** Pooled particles, cannonballs and gulls. No allocation after start. */
import * as THREE from 'three';
import { U, SKY_GLSL, seaMaterial } from './shade.js';
import { waveHeight } from './water.js';

export function createFx(scene, { quality }) {
  const N = quality.level === 'low' ? 320 : 720;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), size = new Float32Array(N);
  const vel = new Float32Array(N * 3), life = new Float32Array(N), max = new Float32Array(N), kind = new Uint8Array(N), grow = new Float32Array(N), alpha = new Float32Array(N);
  let head = 0, live = 0;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const uni = { ...U, uPx: { value: 500 } };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aCol; attribute float aSize; uniform float uPx; varying vec4 vC; varying vec3 vTo; varying float vS;
      void main(){ vS = fract(float(gl_VertexID) * 0.618); vC = aCol; vTo = position - cameraPosition; vec4 m = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = min(420.0, aSize * uPx / max(0.5, -m.z)); if (aSize <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec4 vC; varying vec3 vTo; varying float vS; ${SKY_GLSL}
      void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; vec2 q = gl_PointCoord * 0.3 + vec2(vS, vS * 7.3); float n = texture2D(uNoise, q).r * 0.7 + texture2D(uNoise, q * 2.7).g * 0.45;
        float soft = smoothstep(1.0, 0.0, r * 0.95 + (n - 0.45) * 1.5) * smoothstep(1.0, 0.8, r); if (vC.a <= 0.0 || soft <= 0.01) discard;
        vec3 lit = vC.r > 1.5 ? vC.rgb : vC.rgb * (uAmb * 0.8 + uKeyCol * (0.26 - p.y * 0.12));
        gl_FragColor = vec4(seaFog(lit, vTo), soft * min(1.0, vC.a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  points.frustumCulled = false; points.renderOrder = 22; scene.add(points);
  // kind: 0 smoke (rises, slows), 1 spray (falls), 2 splinter (falls), 3 flash
  function emit(k, x, y, z, vx, vy, vz, s, gr, l, r, gg, b, a) {
    const i = head; head = (head + 1) % N; kind[i] = k; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
    size[i] = s; grow[i] = gr; life[i] = max[i] = l; col[i * 4] = r; col[i * 4 + 1] = gg; col[i * 4 + 2] = b; col[i * 4 + 3] = a; alpha[i] = a; live = 1;
  }
  const R = () => Math.random() - 0.5;

  // --- cannonballs
  const BALLS = 72, balls = Array.from({ length: BALLS }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, from: null, damage: 0 }));
  const bm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 1), seaMaterial(new THREE.MeshLambertMaterial({ color: 0x1c1d20 })), BALLS); bm.frustumCulled = false; bm.count = 0; scene.add(bm);
  const M = new THREE.Matrix4(); const GRAV = 20;

  // --- gulls
  const GN = quality.level === 'low' ? 14 : 26, gg = new THREE.BufferGeometry();
  { const q = [[-1.5, 0, 0.1, -0.7, 0.1, -0.22, -0.7, 0.1, 0.26], [-0.7, 0.1, -0.22, 0, 0, -0.24, 0, 0, 0.3], [-0.7, 0.1, -0.22, 0, 0, 0.3, -0.7, 0.1, 0.26], [1.5, 0, 0.1, 0.7, 0.1, 0.26, 0.7, 0.1, -0.22], [0.7, 0.1, -0.22, 0, 0, 0.3, 0, 0, -0.24], [0.7, 0.1, -0.22, 0.7, 0.1, 0.26, 0, 0, 0.3], [-0.1, 0, -0.55, 0.1, 0, -0.55, 0, 0.02, 0.6]];
    gg.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); gg.computeVertexNormals(); }
  const birds = new THREE.InstancedMesh(gg, seaMaterial(new THREE.MeshLambertMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide, emissive: 0x3a3f44 }), { key: 'gull', vBegin: 'float fl = sin(uTime * (7.0 + mod(float(gl_InstanceID), 3.0)) + float(gl_InstanceID) * 2.1) * (0.4 + 0.6 * step(0.0, sin(uTime * 0.7 + float(gl_InstanceID)))); float ax = abs(position.x); transformed.y += ax * ax * 0.34 * fl - (1.0 - smoothstep(0.0, 1.0, ax)) * fl * 0.1;', vHead: 'uniform float uTime;' }), GN);
  birds.frustumCulled = false; scene.add(birds);
  const flock = { x: 0, z: 0, y: 9, r: 16, s: 1 }, nowF = { x: 0, z: 0, y: 9, r: 16, s: 1 }, QQ = new THREE.Quaternion(), EE = new THREE.Euler(0, 0, 0, 'YXZ'), PP = new THREE.Vector3(), SS = new THREE.Vector3();

  const api = {
    emit, balls, flock,
    resize(h, fov) { uni.uPx.value = h / (2 * Math.tan(fov * Math.PI / 360)); },
    puff(x, y, z, dx, dz) {
      emit(3, x + dx * 0.5, y, z + dz * 0.5, dx * 3, 0, dz * 3, 2.2, 6, 0.1, 9, 5, 1.6, 0.95);
      for (let i = 0; i < 10; i++) { const s = 2 + i * 1.6 + Math.random() * 5, w = 0.55 + Math.random() * 0.25; emit(0, x + dx * 0.4, y, z + dz * 0.4, dx * s + R() * 2.4, 0.5 + Math.random() * 1.6, dz * s + R() * 2.4, 0.9 + Math.random() * 0.8, 2.2 + Math.random() * 1.6, 1.6 + Math.random() * 1.8, w * 1.25, w * 1.22, w * 1.16, 0.62); }
    },
    splash(x, y, z, k = 1) { for (let i = 0; i < 16 * k; i++) emit(1, x + R() * 0.9, y, z + R() * 0.9, R() * 3.6 * k, (5 + Math.random() * 8) * Math.sqrt(k), R() * 3.6 * k, 0.22 + Math.random() * 0.6 * k, 0.9, 0.7 + Math.random() * 0.6, 1.15, 1.2, 1.22, 0.85); },
    splinters(x, y, z) { for (let i = 0; i < 9; i++) emit(2, x, y, z, R() * 13, 2 + Math.random() * 9, R() * 13, 0.16 + Math.random() * 0.3, 0, 0.9 + Math.random() * 0.6, 0.62, 0.38, 0.2, 1); for (let i = 0; i < 4; i++) emit(0, x, y, z, R() * 3, 1 + Math.random() * 2, R() * 3, 0.8, 2, 1.2, 0.45, 0.4, 0.36, 0.55); },
    spout(x, y, z) { emit(1, x + R() * 0.4, y, z + R() * 0.4, R() * 1.5, 11 + Math.random() * 4, R() * 1.5, 0.6, 1.6, 1.1, 1.2, 1.25, 1.28, 0.6); },
    spray(x, y, z, vx, vz) { emit(1, x, y, z, vx + R() * 2, 2 + Math.random() * 3.4, vz + R() * 2, 0.35 + Math.random() * 0.5, 1.1, 0.5 + Math.random() * 0.3, 1.15, 1.2, 1.22, 0.55); },
    burn(x, y, z) { emit(0, x + R(), y, z + R(), R() * 1.5, 2 + Math.random() * 2, R() * 1.5, 1.4, 2.6, 2.4, 0.2, 0.18, 0.17, 0.5); if (Math.random() < 0.4) emit(3, x + R() * 2, y, z + R() * 2, 0, 2, 0, 1.2, -1, 0.4, 5, 2, 0.4, 0.8); },
    /** Lobs a ball from (x, y, z) to land on (tx, tz) */
    shoot(x, y, z, tx, tz, from, damage) {
      const b = balls.find((q) => !q.on); if (!b) return; const dx = tx - x, dz = tz - z, d = Math.max(4, Math.hypot(dx, dz)), T = d / 52;
      b.on = true; b.x = x; b.y = y; b.z = z; b.vx = dx / T; b.vz = dz / T; b.vy = (1.2 - y) / T + GRAV * T / 2; b.t = 0; b.from = from; b.damage = damage;
    },
    /** One breath of a tall smoke column, seen for a long way. */
    column(x, y, z, r, g, b, k = 1) { emit(0, x + R(), y, z + R(), R() * 0.8, (4.5 + Math.random() * 1.5) * k, R() * 0.8, 2 * k, 1.1 * k, 7, r, g, b, 0.62); },
    clear() { for (const b of balls) b.on = false; },
    /** test(ball) returns true when the ball struck something */
    update(dt, t, test) {
      let n = 0;
      for (const b of balls) {
        if (!b.on) continue;
        const steps = 2; let gone = false;
        for (let s = 0; s < steps && !gone; s++) {
          const h = dt / steps; b.vy -= GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.t += h;
          if (test(b)) gone = true; else if (b.y < waveHeight(b.x, b.z, t) || b.t > 5) { gone = true; api.splash(b.x, 0.2, b.z, 1); api.onSplash?.(b); }
        }
        if (gone) { b.on = false; continue; }
        M.makeTranslation(b.x, b.y, b.z); bm.setMatrixAt(n++, M);
      }
      bm.count = n; if (n) bm.instanceMatrix.needsUpdate = true;
      if (live) {
        live = 0; const drag = Math.exp(-dt * 2.6);
        for (let i = 0; i < N; i++) {
          if (life[i] <= 0) continue;
          life[i] -= dt; if (life[i] <= 0) { size[i] = 0; col[i * 4 + 3] = 0; live = 1; continue; } live = 1;
          const k = i * 3; if (kind[i] === 0) { vel[k] *= drag; vel[k + 2] *= drag; vel[k + 1] *= Math.exp(-dt * 0.8); pos[k] += api.wx * dt; pos[k + 2] += api.wz * dt; } else if (kind[i] !== 3) vel[k + 1] -= 17 * dt;
          pos[k] += vel[k] * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += vel[k + 2] * dt; size[i] += grow[i] * dt;
          const f = life[i] / max[i]; col[i * 4 + 3] = alpha[i] * Math.min(1, f * 1.6);
        }
        g.attributes.position.needsUpdate = g.attributes.aCol.needsUpdate = g.attributes.aSize.needsUpdate = true;
      }
      // gulls wheel around the flock point
      const e = 1 - Math.exp(-dt * 0.8); if (Math.hypot(nowF.x - flock.x, nowF.z - flock.z) > 160) Object.assign(nowF, flock); for (const k in nowF) nowF[k] += (flock[k] - nowF[k]) * e;
      for (let i = 0; i < GN; i++) {
        const s = i % 2 ? 1 : -1, sp = 0.32 + (i % 5) * 0.06, a = t * sp * s + i * 2.4, r = nowF.r * (0.55 + (i * 0.37 % 1) * 0.9);
        PP.set(nowF.x + Math.cos(a) * r + Math.sin(t * 0.3 + i) * 3, nowF.y + (i * 0.61 % 1) * 9 + Math.sin(t * 0.8 + i * 1.7) * 1.6, nowF.z + Math.sin(a) * r);
        EE.set(0, -a + (s > 0 ? 0 : Math.PI), -s * 0.4); M.compose(PP, QQ.setFromEuler(EE), SS.setScalar(0.62 * nowF.s)); birds.setMatrixAt(i, M);
      }
      birds.instanceMatrix.needsUpdate = true;
    },
    birds, wx: 0, wz: 0,
  };
  return api;
}
