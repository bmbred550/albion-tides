/**
 * Geometry batcher. Everything that never moves is written here as coloured quads and
 * merged into one mesh per material and map chunk, so a whole town costs a few dozen
 * draw calls. Colours are vertex tints multiplied with the painterly textures.
 */
import * as THREE from 'three';
import { TILE } from './textures.js';
import { skinOf } from './skin.js';
import { weatherTint } from '../city/building-layers.js';

const cache = new Map();
/** CSS colour -> linear [r,g,b]. */
export function col(c) {
  if (Array.isArray(c)) return c;
  let v = cache.get(c);
  if (!v) { const k = new THREE.Color(c); cache.set(c, v = [k.r, k.g, k.b]); }
  return v;
}
export const mul = (c, f) => { const [r, g, b] = col(c); return [r * f, g * f, b * f]; };
export const mix = (a, b, t) => { a = col(a); b = col(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };

const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), tmp = new THREE.Matrix4();
const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();

export class Batch {
  constructor(chunk = 0) {
    this.chunk = chunk; this.bufs = new Map(); this.stack = [new THREE.Matrix4()]; this.cell = '0'; this.tris = 0;
  }
  get m() { return this.stack[this.stack.length - 1]; }
  /** Runs fn in a frame moved to x,y,z, turned by ry (then rx, rz). Top-level frames pick the chunk. */
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    if (this.stack.length === 1 && this.chunk) this.cell = `${Math.floor(x / this.chunk)},${Math.floor((z + 40) / this.chunk)}`;
    tmp.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')); if (s !== 1) tmp.scale(v.set(s, s, s)); tmp.setPosition(x, y, z);
    this.stack.push(this.m.clone().multiply(tmp));
    try { fn(this); } finally { this.stack.pop(); }
  }
  /** Loose pieces written at the top level pick their own chunk. */
  spot(x, z) { if (this.stack.length === 1 && this.chunk) this.cell = `${Math.floor(x / this.chunk)},${Math.floor((z + 40) / this.chunk)}`; }
  buf(mat) {
    const k = `${mat}|${this.lock || this.cell}`;
    let b = this.bufs.get(k);
    if (!b) this.bufs.set(k, b = { mat, p: [], n: [], c: [], u: [], i: [], count: 0 });
    return b;
  }
  vert(b, x, y, z, nx, ny, nz, c, u, w) {
    v.set(x, y, z).applyMatrix4(this.m); b.p.push(v.x, v.y, v.z);
    const e = this.m.elements;
    n.set(e[0] * nx + e[4] * ny + e[8] * nz, e[1] * nx + e[5] * ny + e[9] * nz, e[2] * nx + e[6] * ny + e[10] * nz).normalize();
    const wear = this.buildingWear ? weatherTint(this.buildingWear, b.mat, v.x, v.y, v.z, n.y) : 1;
    b.n.push(n.x, n.y, n.z); b.c.push(c[0] * wear, c[1] * wear, c[2] * wear); b.u.push(u, w);
    return b.count++;
  }
  /** Counter-clockwise a,b,c,d as [x,y,z]. cb = colour of a,b; ct = colour of c,d. uv in metres unless given. */
  quad(mat, a, b, c, d, cb, ct = cb, uv = null, uOff = 0) {
    cb = col(cb); ct = col(ct); this.spot(a[0], a[2]);
    e1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); e2.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    let w = e1.length(), h = e2.length();
    if (w < 1e-6) { e1.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); w = e1.length(); }
    n.crossVectors(e1, e2).normalize();
    const nx = n.x, ny = n.y, nz = n.z, B = this.buf(mat);
    let U;
    if (uv) U = [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]];
    else {
      const t = TILE[mat] || 1, top = e1.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]).length(), k = (w - top) / 2;
      const v0 = this.vAbs ? a[1] / t : 0;
      U = [uOff / t, v0, (uOff + w) / t, v0, (uOff + w - k) / t, v0 + h / t, (uOff + k) / t, v0 + h / t];
    }
    const i0 = this.vert(B, a[0], a[1], a[2], nx, ny, nz, cb, U[0], U[1]);
    this.vert(B, b[0], b[1], b[2], nx, ny, nz, cb, U[2], U[3]);
    this.vert(B, c[0], c[1], c[2], nx, ny, nz, ct, U[4], U[5]);
    this.vert(B, d[0], d[1], d[2], nx, ny, nz, ct, U[6], U[7]);
    B.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); this.tris += 2;
  }
  tri(mat, a, b, c, cb, ct = cb) {
    cb = col(cb); ct = col(ct); this.spot(a[0], a[2]);
    e1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); e2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const w = e1.length(), len = e2.length(), dx = e1.dot(e2) / w, dy = Math.sqrt(Math.max(0, len * len - dx * dx));
    n.crossVectors(e1, e2).normalize();
    const nx = n.x, ny = n.y, nz = n.z, B = this.buf(mat), t = TILE[mat] || 1;
    const i0 = this.vert(B, ...a, nx, ny, nz, cb, 0, 0); this.vert(B, ...b, nx, ny, nz, cb, w / t, 0); this.vert(B, ...c, nx, ny, nz, ct, dx / t, dy / t);
    B.i.push(i0, i0 + 1, i0 + 2); this.tris++;
  }
  /** Box standing on y. skip: letters of faces to leave out (f b l r t d). grad darkens the foot. */
  box(mat, x, y, z, w, h, d, c, { skip = 'd', grad = 1, turn = false, top = null } = {}) {
    const X0 = x - w / 2, X1 = x + w / 2, Y1 = y + h, Z0 = z - d / 2, Z1 = z + d / 2, ct = col(c), cb = grad === 1 ? ct : mul(ct, grad);
    const s = (k) => !skip.includes(k);
    // turn: run the grain along the long horizontal side (beams, planks)
    const q = turn ? (a, b, e, f, g1, g2) => this.quad(mat, b, e, f, a, g1, g2) : (a, b, e, f, g1, g2) => this.quad(mat, a, b, e, f, g1, g2);
    if (s('f')) q([X0, y, Z1], [X1, y, Z1], [X1, Y1, Z1], [X0, Y1, Z1], cb, ct);
    if (s('b')) q([X1, y, Z0], [X0, y, Z0], [X0, Y1, Z0], [X1, Y1, Z0], cb, ct);
    if (s('r')) q([X1, y, Z1], [X1, y, Z0], [X1, Y1, Z0], [X1, Y1, Z1], cb, ct);
    if (s('l')) q([X0, y, Z0], [X0, y, Z1], [X0, Y1, Z1], [X0, Y1, Z0], cb, ct);
    if (s('t')) q([X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0], top ? col(top) : ct, top ? col(top) : ct);
    if (s('d')) q([X0, y, Z0], [X1, y, Z0], [X1, y, Z1], [X0, y, Z1], mul(ct, 0.6), mul(ct, 0.6));
  }
  /** Beam between two points in the local XY plane, standing out of z=0 by t. */
  beam(mat, x0, y0, x1, y1, wd, t, c, z = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-3, px = -dy / L * wd / 2, py = dx / L * wd / 2, C = col(c), D = mul(C, 0.62);
    const a = [x0 - px, y0 - py], b = [x1 - px, y1 - py], e = [x1 + px, y1 + py], f = [x0 + px, y0 + py], Z = z + t;
    if (mat === 'timber' && t < 0.18) mat = 'beam'; // thin wall timbers never need to cast shadows
    this.quad(mat, [b[0], b[1], Z], [e[0], e[1], Z], [f[0], f[1], Z], [a[0], a[1], Z], C);
    if (this.flat && t < 0.18) return;
    this.quad(mat, [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], Z], [a[0], a[1], Z], D);
    if (mat === 'beam') return; // seen from the street, the upper edge never shows
    this.quad(mat, [e[0], e[1], z], [f[0], f[1], z], [f[0], f[1], Z], [e[0], e[1], Z], mul(C, 1.1));
  }
  /** Surface of revolution. prof: [[r, y, colour?], ...] bottom to top. Smooth unless flat. */
  lathe(mat, x, y, z, prof, seg, c, { flat = false, cap = true, a0 = 0, sx = 1, sz = 1 } = {}) {
    const t = TILE[mat] || 1; let run = 0; this.spot(x, z);
    const cs = prof.map((p) => col(p[2] || c));
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], sl = Math.hypot(r1 - r0, y1 - y0) || 1e-4, ny = (r0 - r1) / sl, nr = (y1 - y0) / sl;
      const B = this.buf(mat), cir = 2 * Math.PI * Math.max(r0, r1);
      const rep = Math.max(1, Math.round(cir / t));
      if (flat) {
        for (let k = 0; k < seg; k++) {
          const A = a0 + k / seg * Math.PI * 2, A2 = a0 + (k + 1) / seg * Math.PI * 2;
          const p = (r, a, yy) => [x + Math.sin(a) * r * sx, y + yy, z + Math.cos(a) * r * sz];
          this.quad(mat, p(r0, A, y0), p(r0, A2, y0), p(r1, A2, y1), p(r1, A, y1), cs[i], cs[i + 1]);
        }
      } else {
        const base = B.count;
        for (let k = 0; k <= seg; k++) {
          const a = a0 + k / seg * Math.PI * 2, s = Math.sin(a), q = Math.cos(a);
          this.vert(B, x + s * r0 * sx, y + y0, z + q * r0 * sz, s * nr, ny, q * nr, cs[i], k / seg * rep, run / t);
          this.vert(B, x + s * r1 * sx, y + y1, z + q * r1 * sz, s * nr, ny, q * nr, cs[i + 1], k / seg * rep, (run + sl) / t);
        }
        for (let k = 0; k < seg; k++) { const o = base + k * 2; B.i.push(o, o + 2, o + 3, o, o + 3, o + 1); }
        this.tris += seg * 2;
      }
      run += sl;
    }
    const last = prof[prof.length - 1];
    if (cap && last[0] > 0.01) {
      const B = this.buf(mat), C = cs[cs.length - 1], o = this.vert(B, x, y + last[1], z, 0, 1, 0, C, 0, 0);
      for (let k = 0; k <= seg; k++) { const a = a0 + k / seg * Math.PI * 2; this.vert(B, x + Math.sin(a) * last[0] * sx, y + last[1], z + Math.cos(a) * last[0] * sz, 0, 1, 0, C, Math.sin(a) * last[0] / t, Math.cos(a) * last[0] / t); }
      for (let k = 0; k < seg; k++) B.i.push(o, o + 1 + k, o + 2 + k);
      this.tris += seg;
    }
  }
  cyl(mat, x, y, z, r0, r1, h, seg, c, o) { this.lathe(mat, x, y, z, [[r0, 0], [r1, h]], seg, c, o); }
  /** Thin round pole between two 3D points (spars, ropes when r is tiny). */
  pole(mat, a, b, r0, r1, seg, c) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.divideScalar(L);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    this.stack.push(this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a), q, new THREE.Vector3(1, 1, 1))));
    this.lathe(mat, 0, 0, 0, [[r0, 0], [r1, L]], seg, c, { cap: false });
    this.stack.pop();
  }
  /** Sagging rope of n flat-shaded segments. */
  rope(a, b, sag, c = '#3a2c1d', r = 0.025, n0 = 6) {
    let p = a;
    for (let i = 1; i <= n0; i++) {
      const t = i / n0, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      this.pole('flat', p, q, r, r, 3, c); p = q;
    }
  }
  /** A smooth skin over rings of points, see skin.js. With it the animals of js/world/beasts.js can stand in a town. */
  skin(rings, paint, { caps = true } = {}) {
    const { P, N, C, T } = skinOf(rings, paint, caps); this.spot(P[0][0], P[0][2]); const B = this.buf('flat'), o = B.count; P.forEach((q, i) => this.vert(B, ...q, ...N[i], C[i], 0, 0)); for (const t of T) B.i.push(o + t[0], o + t[1], o + t[2]); this.tris += T.length;
  }
  /** Lumpy ball: foliage, sacks, hay. Colour runs from dark foot to light crown. */
  blob(mat, x, y, z, rx, ry, rz, cLow, cHigh, r, lump = 0.18, seg = 8, rings = 5) {
    this.spot(x, z); const B = this.buf(mat), base = B.count, t = TILE[mat] || 1; cLow = col(cLow); cHigh = col(cHigh);
    const pts = [];
    for (let i = 0; i <= rings; i++) for (let k = 0; k <= seg; k++) {
      if (k === seg) { pts.push(pts[pts.length - seg]); continue; }
      const p = i / rings * Math.PI, a = k / seg * Math.PI * 2 + (i % 2) * Math.PI / seg, f = (i === 0 || i === rings) ? 1 : 1 + (r() - 0.5) * 2 * lump;
      pts.push([Math.sin(p) * Math.sin(a) * f, -Math.cos(p) * f, Math.sin(p) * Math.cos(a) * f]);
    }
    for (const q of pts) this.vert(B, x + q[0] * rx, y + q[1] * ry, z + q[2] * rz, q[0] / rx, q[1] / ry, q[2] / rz, mix(cLow, cHigh, Math.min(1, Math.max(0, q[1] * 0.55 + 0.45))), q[0] * rx / t, q[1] * ry / t);
    const s1 = seg + 1;
    for (let i = 0; i < rings; i++) for (let k = 0; k < seg; k++) {
      const o = base + i * s1 + k;
      if (i > 0) { B.i.push(o, o + 1, o + s1 + 1); this.tris++; }
      if (i < rings - 1) { B.i.push(o, o + s1 + 1, o + s1); this.tris++; }
    }
  }
  /** Adds meshes for everything written so far. shadow: 'flat' etc. all cast unless listed in noCast. */
  build(materials, parent, { shadows = false, noCast = [] } = {}) {
    const out = [];
    for (const b of this.bufs.values()) {
      if (!b.count) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.p), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.n), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.c), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.u), 2));
      g.setIndex(b.count > 65535 ? new THREE.BufferAttribute(new Uint32Array(b.i), 1) : new THREE.BufferAttribute(new Uint16Array(b.i), 1));
      const m = new THREE.Mesh(g, materials[b.mat]);
      if (!materials[b.mat]) throw new Error(`no material ${b.mat}`);
      m.name = b.mat; m.castShadow = shadows && !noCast.includes(b.mat); m.receiveShadow = shadows;
      m.matrixAutoUpdate = false; parent.add(m); out.push(m);
    }
    this.bufs.clear();
    return out;
  }
}
