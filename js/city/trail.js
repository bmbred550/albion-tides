/** The golden trail: finds a walkable way over the collision grid and lays fading arrows along the first stretch of it. */
import * as THREE from 'three';

const X0 = -128, Z0 = -100, W = 256, H = 200, MARKS = 22, GAP = 1.45;
export function createTrail(scene, hit) {
  const cost = new Uint8Array(W * H), g = new Float32Array(W * H), from = new Int32Array(W * H), done = new Uint8Array(W * H), heapK = new Int32Array(W * H * 4), heapF = new Float32Array(W * H * 4);
  let built = false, n = 0; const path = []; // [{ x, z }]
  const X = (k) => X0 + k % W, Z = (k) => Z0 + ((k / W) | 0);
  function build() { built = true; for (let k = 0; k < W * H; k++) { const x = X(k), z = Z(k); cost[k] = hit.blocked(x, z, 0.5) ? 0 : hit.blocked(x, z, 1.3) ? 3 : 1; } }
  function push(f, k) { if (n >= heapK.length) return; let i = n++; while (i) { const p = (i - 1) >> 1; if (heapF[p] <= f) break; heapF[i] = heapF[p]; heapK[i] = heapK[p]; i = p; } heapF[i] = f; heapK[i] = k; }
  function pop() { const top = heapK[0], f = heapF[--n], k = heapK[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= f) break; heapF[i] = heapF[c]; heapK[i] = heapK[c]; i = c; } heapF[i] = f; heapK[i] = k; return top; }
  function cellNear(x, z) { const i = Math.round(x - X0), j = Math.round(z - Z0); for (let r = 0; r < 7; r++) { let b = -1, bd = 1e9; for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { if (Math.max(Math.abs(a), Math.abs(c)) !== r) continue; const u = i + a, v = j + c; if (u < 0 || v < 0 || u >= W || v >= H || !cost[v * W + u]) continue; const d = Math.hypot(X0 + u - x, Z0 + v - z); if (d < bd) { bd = d; b = v * W + u; } } if (b >= 0) return b; } return -1; }
  const clear = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), m = Math.ceil(d / 0.5); for (let i = 1; i < m; i++) if (hit.blocked(ax + (bx - ax) * i / m, az + (bz - az) * i / m, 0.55)) return false; return true; };
  function find(ax, az, bx, bz) {
    if (!built) build(); path.length = 0; const s = cellNear(ax, az), e = cellNear(bx, bz); if (s < 0 || e < 0) return false;
    g.fill(1e9); done.fill(0); n = 0; g[s] = 0; from[s] = -1; push(0, s); const ex = X(e), ez = Z(e); let ok = false;
    while (n) {
      const k = pop(); if (done[k]) continue; done[k] = 1; if (k === e) { ok = true; break; } const i = k % W, j = (k / W) | 0;
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
        if ((!a && !c) || i + a < 0 || j + c < 0 || i + a >= W || j + c >= H) continue; const q = k + a + c * W; if (!cost[q] || done[q] || (a && c && (!cost[k + a] || !cost[k + c * W]))) continue;
        const d = g[k] + (a && c ? 1.414 : 1) * cost[q]; if (d < g[q]) { g[q] = d; from[q] = k; push(d + Math.hypot(i + a + X0 - ex, j + c + Z0 - ez), q); }
      }
    }
    if (!ok) return false;
    const raw = []; for (let k = e; k >= 0; k = from[k]) raw.push(k); raw.reverse();
    path.push({ x: ax, z: az }); let at = 0; // pull the string tight
    while (at < raw.length - 1) { const a = path[path.length - 1]; let j = Math.min(raw.length - 1, at + 26); while (j > at + 1 && !clear(a.x, a.z, X(raw[j]), Z(raw[j]))) j--; at = j; path.push({ x: X(raw[j]), z: Z(raw[j]) }); }
    path.push({ x: bx, z: bz }); return true;
  }
  // ---------- arrows on the ground
  const sh = new THREE.Shape(); sh.moveTo(0, 0.42); sh.lineTo(0.36, -0.06); sh.lineTo(0.36, -0.36); sh.lineTo(0, 0.1); sh.lineTo(-0.36, -0.36); sh.lineTo(-0.36, -0.06); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh).rotateX(Math.PI / 2), alpha = new THREE.InstancedBufferAttribute(new Float32Array(MARKS), 1).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aA', alpha);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
    vertexShader: 'attribute float aA; varying float vA; varying float vE; void main(){ vA = aA; vE = position.z; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float vA; varying float vE; void main(){ if (vA < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.95, 0.55, 0.06), vec3(1.0, 0.82, 0.32), smoothstep(-0.3, 0.4, vE)), vA);\n#include <colorspace_fragment>\n}' });
  const mesh = new THREE.InstancedMesh(geo, mat, MARKS); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; scene.add(mesh);
  const M = new THREE.Matrix4(); let tx = 1e9, tz = 0, seg = 0, off = 0, again = 0, shown = 0;
  return {
    mesh, path, find,
    /** The next point to walk to, for a captain who follows the trail by himself, or null when there is no way yet. */
    ahead(p) { if (path.length < 2) return null; let i = Math.min(seg + 1, path.length - 1); while (i < path.length - 1 && Math.hypot(path[i].x - p.x, path[i].z - p.z) < 0.7) i++; return path[i]; },
    prepare() { if (!built) build(); }, reset() { tx = 1e9; path.length = 0; },
    /** to: { x, z } or null */
    update(dt, t, p, to) {
      again -= dt; if (!to) { shown = Math.max(0, shown - dt * 2); if (!shown) { mesh.visible = false; path.length = 0; tx = 1e9; return; } }
      if (to && (to.x !== tx || to.z !== tz)) { tx = to.x; tz = to.z; again = 0.8; seg = 0; off = 0; find(p.x, p.z, tx, tz); }
      if (path.length < 2) { mesh.visible = false; return; }
      // where are we on it?
      let bd = 1e9, bs = seg, bu = 0; for (let i = Math.max(0, seg - 1); i < Math.min(path.length - 1, seg + 3); i++) { const a = path[i], b = path[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1e-6, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L)), d = Math.hypot(a.x + dx * u - p.x, a.z + dz * u - p.z); if (d < bd - 0.01) { bd = d; bs = i; bu = u; } }
      seg = bs; if (bd > 3.2 && again <= 0 && to) { again = 0.8; seg = 0; find(p.x, p.z, tx, tz); return; }
      const left = Math.hypot(tx - p.x, tz - p.z); shown += ((to && left > 3.5 ? 1 : 0) - shown) * Math.min(1, dt * 3); mesh.visible = shown > 0.02; if (!mesh.visible) return;
      // lay marks from the player on; they creep towards the goal
      off = (off + dt * 1.1) % GAP; let i = seg, a = path[i], b = path[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z) || 1e-6, d = bu * L + 1.5 + off, c = 0, run = 1.5 + off;
      while (c < MARKS) {
        while (d > L) { d -= L; i++; if (i >= path.length - 1) break; a = path[i]; b = path[i + 1]; L = Math.hypot(b.x - a.x, b.z - a.z) || 1e-6; } if (i >= path.length - 1) break;
        const u = d / L; M.makeRotationY(Math.atan2(b.x - a.x, b.z - a.z)); M.setPosition(a.x + (b.x - a.x) * u, 0.07, a.z + (b.z - a.z) * u); mesh.setMatrixAt(c, M);
        const far = run / (MARKS * GAP); alpha.array[c] = shown * Math.min(1, (run - 1.4) * 0.8) * (1 - far) * (0.62 + 0.38 * Math.sin(run * 0.9 - t * 4)); c++; d += GAP; run += GAP;
      }
      mesh.count = c; mesh.instanceMatrix.needsUpdate = true; alpha.needsUpdate = true;
    },
  };
}
