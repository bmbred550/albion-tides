/** Small geometry kit: accumulates coloured primitives into one mesh. Local axes: y up, front = +z. */
import * as THREE from 'three';
import { rng } from './noise.js';
import { skinOf } from '../gfx/skin.js';

const col = new THREE.Color();
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.at(0, 0, 0); this.glow = 0; }
  /** Sets the local frame. */
  at(x, y, z, ry = 0, s = 1) { this.x = x; this.y = y; this.z = z; this.cs = Math.cos(ry) * s; this.sn = Math.sin(ry) * s; this.s = s; return this; }
  _v(x, y, z) { return [this.x + this.cs * x + this.sn * z, this.y + y * this.s, this.z - this.sn * x + this.cs * z]; }
  tri(a, b, c, color, wobble = 0) {
    const A = this._v(...a), B = this._v(...b), D = this._v(...c);
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    col.set(color); const k = 1 + wobble;
    this.p.push(...A, ...B, ...D);
    for (let i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(col.r * k, col.g * k, col.b * k); this.g.push(this.glow); }
  }
  quad(a, b, c, d, color, w = 0) { this.tri(a, b, c, color, w); this.tri(a, c, d, color, w); }
  /** Box centred on x, z with its base at y. taper scales the top. */
  box(x, y, z, w, h, d, color, taper = 1, bottom = false) {
    const a = w / 2, b = d / 2, c = a * taper, e = b * taper, t = y + h;
    this.quad([x - a, y, z + b], [x + a, y, z + b], [x + c, t, z + e], [x - c, t, z + e], color);
    this.quad([x + a, y, z - b], [x - a, y, z - b], [x - c, t, z - e], [x + c, t, z - e], color);
    this.quad([x + a, y, z + b], [x + a, y, z - b], [x + c, t, z - e], [x + c, t, z + e], color, -0.06);
    this.quad([x - a, y, z - b], [x - a, y, z + b], [x - c, t, z + e], [x - c, t, z - e], color, -0.06);
    this.quad([x - c, t, z + e], [x + c, t, z + e], [x + c, t, z - e], [x - c, t, z - e], color);
    if (bottom) this.quad([x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], color);
  }
  /** Gable roof, ridge along x, walls' gable triangles included. */
  roof(x, y, z, w, h, d, color, gable = color, over = 0.2) {
    const a = w / 2, b = d / 2 + over, o = a + over, t = y + h, dy = -over * h / (d / 2);
    this.quad([x - o, y + dy, z + b], [x + o, y + dy, z + b], [x + o, t, z], [x - o, t, z], color);
    this.quad([x + o, y + dy, z - b], [x - o, y + dy, z - b], [x - o, t, z], [x + o, t, z], color, -0.05);
    this.tri([x + a, y, z + d / 2], [x + a, y, z - d / 2], [x + a, t - 0.03, z], gable, -0.08); this.tri([x - a, y, z - d / 2], [x - a, y, z + d / 2], [x - a, t - 0.03, z], gable, -0.08);
  }
  cyl(x, y, z, r0, r1, h, color, seg = 8, cap = true) {
    for (let i = 0; i < seg; i++) {
      const a = i / seg * 6.28319, b = (i + 1) / seg * 6.28319, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const w = i % 2 ? -0.03 : 0.03;
      if (r1 > 0.001) this.quad([x + cb * r0, y, z + sb * r0], [x + ca * r0, y, z + sa * r0], [x + ca * r1, y + h, z + sa * r1], [x + cb * r1, y + h, z + sb * r1], color, w);
      else this.tri([x + cb * r0, y, z + sb * r0], [x + ca * r0, y, z + sa * r0], [x, y + h, z], color, w);
      if (cap && r1 > 0.001) this.tri([x + cb * r1, y + h, z + sb * r1], [x + ca * r1, y + h, z + sa * r1], [x, y + h, z], color);
    }
  }
  /** Square or polygonal spire */
  spire(x, y, z, r, h, color, seg = 4) { this.cyl(x, y, z, r, 0, h, color, seg, false); }
  /** Crenellated wall top as small blocks along x or z */
  battlement(x, y, z, w, d, color, n = 5) {
    const s = w / (n * 2 - 1), q = d / (n * 2 - 1);
    for (let i = 0; i < n; i++) { const a = -w / 2 + s / 2 + i * s * 2, b = -d / 2 + q / 2 + i * q * 2; for (const e of [-1, 1]) { this.box(x + a, y, z + e * (d / 2 - 0.12), s, 0.5, 0.24, color); if (i && i < n - 1) this.box(x + e * (w / 2 - 0.12), y, z + b, 0.24, 0.5, q, color); } }
  }
  /** Rough boulder or crag: a displaced icosphere. sy stretches it, flat < 1 squares off the top. */
  rock(x, y, z, r, color, seed = 1, sy = 1, detail = 1, top = null) {
    const g = new THREE.IcosahedronGeometry(1, detail), a = g.attributes.position, R = rng(seed * 7919 + 13), m = new Map(), P = [], K = [], q = [R() * 6.28, R() * 6.28, R() * 6.28], jag = detail ? 0.22 : 0.42;
    for (let i = 0; i < a.count; i++) {
      const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), k = `${X.toFixed(2)},${Y.toFixed(2)},${Z.toFixed(2)}`;
      if (!m.has(k)) m.set(k, { s: 0.99 + 0.11 * (Math.sin(X * 2.6 + q[0]) + Math.sin(Y * 3.1 + q[1]) + Math.sin(Z * 2.8 + q[2])) + (R() - 0.5) * jag, n: [0, 0, 0] }); const v = m.get(k); K.push(v); P.push([x + X * v.s * r, y + Y * v.s * r * sy, z + Z * v.s * r]);
    }
    const N = []; for (let i = 0; i < P.length; i += 3) {
      const [A, B, D] = [P[i], P[i + 1], P[i + 2]], n = [(B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])];
      N.push(n); for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) K[i + e].n[c] += n[c];
    }
    for (let i = 0; i < P.length; i += 3) { // worn by weather: half facet, half round
      const n = N[i / 3], l = Math.hypot(...n) || 1, o = this.n.length; this.tri(P[i], P[i + 1], P[i + 2], top && n[1] > 0.8 * l ? top : color, (R() - 0.5) * 0.08 + n[1] / l * 0.12);
      for (let e = 0; e < 3; e++) { const v = K[i + e].n, w = Math.hypot(...v) || 1, u = [0, 1, 2].map((c) => n[c] / l * 0.45 + v[c] / w * 0.55), t = Math.hypot(...u) || 1, X = u[0] / t, Z = u[2] / t; this.n[o + e * 3] = (this.cs * X + this.sn * Z) / this.s; this.n[o + e * 3 + 1] = u[1] / t; this.n[o + e * 3 + 2] = (this.cs * Z - this.sn * X) / this.s; }
    }
  }
  /** A smooth skin over rings of points, see js/gfx/skin.js. */
  skin(rings, paint, { caps = true } = {}) {
    const { P, N, C, T } = skinOf(rings, paint, caps), V = P.map((q) => this._v(...q)), M = N.map((u) => [(this.cs * u[0] + this.sn * u[2]) / this.s, u[1], (this.cs * u[2] - this.sn * u[0]) / this.s]);
    for (const t of T) for (const v of t) { this.p.push(...V[v]); this.n.push(...M[v]); this.c.push(...C[v]); this.g.push(this.glow); }
  }
  /** A soft lump: leaves, moss, a round back. Colour runs from lo underneath to hi on top. ref: normals lean away from this point, so that several lumps light up as one. */
  puff(x, y, z, rx, ry, rz, lo, hi, { seed = 1, lump = 0.2, seg = 7, rings = 4, ref = null } = {}) {
    const R = rng(seed * 6151 + 5), A = new THREE.Color(lo), B = new THREE.Color(hi), rows = [];
    for (let i = 1; i < rings; i++) { const t = i / rings * Math.PI, row = []; for (let j = 0; j < seg; j++) { const a = (j + (i % 2) * 0.5) / seg * 6.28319, f = 1 + (R() - 0.5) * 2 * lump; row.push([x + Math.cos(a) * Math.sin(t) * rx * f, y - Math.cos(t) * ry * f, z + Math.sin(a) * Math.sin(t) * rz * f]); } rows.push(row); }
    const from = this.n.length; const near = (e) => Array.from({ length: seg }, () => [x, y + e * ry, z]);
    this.skin([near(-1), ...rows, near(1)], (i, j, p) => col.copy(A).lerp(B, Math.min(1, Math.max(0, (p[1] - y) / ry * 0.55 + 0.45))), { caps: false });
    if (ref) { const r = this._v(...ref); for (let i = from; i < this.n.length; i += 3) { const dx = this.p[i] - r[0], dy = this.p[i + 1] - r[1], dz = this.p[i + 2] - r[2], l = Math.hypot(dx, dy, dz) || 1, a = this.n[i] + dx / l * 1.3, b = this.n[i + 1] + dy / l * 1.3, c = this.n[i + 2] + dz / l * 1.3, m = Math.hypot(a, b, c) || 1; this.n[i] = a / m; this.n[i + 1] = b / m; this.n[i + 2] = c / m; } }
  }
  /** Lit window on the +z face */
  window(x, y, z, w = 0.4, h = 0.5, face = 0) {
    this.glow = 1; const c = '#5d4a30', e = 0.03;
    if (face === 0) this.quad([x - w / 2, y, z + e], [x + w / 2, y, z + e], [x + w / 2, y + h, z + e], [x - w / 2, y + h, z + e], c);
    else if (face === 1) this.quad([x + w / 2, y, z - e], [x - w / 2, y, z - e], [x - w / 2, y + h, z - e], [x + w / 2, y + h, z - e], c);
    else { const s = face === 2 ? 1 : -1; this.quad([x + s * e, y, z + w / 2 * s], [x + s * e, y, z - w / 2 * s], [x + s * e, y + h, z - w / 2 * s], [x + s * e, y + h, z + w / 2 * s], c); }
    this.glow = 0;
  }
  // ----- buildings. Real-world 10 m is 4 units here: the ships are giants.
  house(w, h, d, wall, roof, jetty = false) {
    if (jetty) { this.box(0, -1.5, 0, w * 0.9, h * 0.5 + 1.5, d * 0.9, '#8b7a63'); this.box(0, h * 0.5, 0, w, h * 0.5, d, wall); } else this.box(0, -1.5, 0, w, h + 1.5, d, wall);
    this.roof(0, h, 0, w, d * 0.62, d, roof, wall);
    if (jetty) for (const x of [-w * 0.48, -w * 0.16, w * 0.16, w * 0.48]) { this.box(x, h * 0.5, d / 2, 0.14, h * 0.5, 0.06, '#3d2a1b'); this.box(x, h * 0.5, -d / 2, 0.14, h * 0.5, 0.06, '#3d2a1b'); }
    for (const x of [-w * 0.27, w * 0.27]) { this.window(x, h * 0.6, d / 2, w * 0.17, h * 0.22); this.window(x, h * 0.6, -d / 2, w * 0.17, h * 0.22, 1); }
    this.box(w * 0.32, h, d * 0.12, 0.42, d * 0.62 + 0.55, 0.42, '#8a5a45');
  }
  church(stone, roof, spire = true, k = 1) {
    this.box(0, -2, 0, 3 * k, 5 * k + 2, 6.4 * k, stone); // nave along z: rotate roof by building it by hand
    const y = 5 * k, w = 1.7 * k, l = 3.3 * k, t = y + 2 * k;
    this.quad([w, y - 0.2, l], [w, y - 0.2, -l], [0, t, -l], [0, t, l], roof); this.quad([-w, y - 0.2, -l], [-w, y - 0.2, l], [0, t, l], [0, t, -l], roof, -0.06);
    this.tri([-w, y, l], [w, y, l], [0, t, l], stone); this.tri([w, y, -l], [-w, y, -l], [0, t, -l], stone);
    for (const z of [-2, -0.6, 0.8, 2.2]) { this.window(1.5 * k, 1.6 * k, z * k, 0.55 * k, 2 * k, 2); this.window(-1.5 * k, 1.6 * k, z * k, 0.55 * k, 2 * k, 3); }
    this.box(0, -2, l + 1.1 * k, 2.5 * k, 8.4 * k + 2, 2.5 * k, stone);
    if (spire) { this.box(0, 8.4 * k, l + 1.1 * k, 2.7 * k, 0.3, 2.7 * k, stone); const s = this.cs, q = this.sn; this.spire(0, 8.6 * k, l + 1.1 * k, 1.35 * k, 8 * k, '#6d7681', 8); this.cs = s; this.sn = q; } else this.battlement(0, 8.4 * k, l + 1.1 * k, 2.5 * k, 2.5 * k, stone, 3);
  }
  lighthouse(h, color = '#d8d0bd') {
    this.box(0, -2, 0, 4, 3.2, 4, '#9a9486'); this.cyl(0, 1.2, 0, 1.5, 1.1, h, color, 8); this.cyl(0, h + 1.2, 0, 1.6, 1.6, 0.35, '#7d776b', 8);
    this.glow = 2.2; this.cyl(0, h + 1.55, 0, 0.8, 0.8, 1.3, '#b98a48', 6); this.glow = 0; for (let i = 0; i < 4; i++) this.box(Math.cos(i * 1.571 + 0.78) * 1.1, h + 1.5, Math.sin(i * 1.571 + 0.78) * 1.1, 0.18, 1.4, 0.18, '#4a463e');
    this.cyl(0, h + 2.9, 0, 1.6, 0, 1.4, '#6d4438', 8);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.g, 1)); g.computeBoundingSphere(); return g;
  }
}
export const WALLS = ['#e9dfc6', '#ded0b0', '#efe6d2', '#cdbd9c', '#d9c3a0'];
export const ROOFS = { tile: ['#94604a', '#a06c50', '#865643'], thatch: ['#a58a56', '#8f7848', '#b39a63'], slate: ['#5d6873', '#4f5a66', '#6b7078'] };
