/**
 * Stylised low-poly people, one skinned mesh (one draw call) each.
 *   const p = createCharacter(look, { detail: 1 });
 *   p.object            add to a scene; faces +Z, feet at y = 0
 *   p.update(dt, { speed, t, lookAt })   speed in m/s drives idle -> walk -> run
 *   p.gesture('wave'|'talk', seconds)
 * `look` is described in js/game/data/people.js. Every field is optional.
 */
import * as THREE from 'three';
import { col, mul, mix } from './batch.js';
import { tailor, jointsOf, stature } from './people.js';

const PLAIN = [ // name, parent, rest position
  ['hips', -1, 0, 0.92, 0], ['chest', 0, 0, 1.12, 0], ['head', 1, 0, 1.45, 0],
  ['armL', 1, 0.205, 1.37, 0], ['foreL', 3, 0.245, 1.1, 0.0], ['armR', 1, -0.205, 1.37, 0], ['foreR', 5, -0.245, 1.1, 0.0],
  ['thighL', 0, 0.095, 0.9, 0], ['shinL', 7, 0.1, 0.48, 0], ['thighR', 0, -0.095, 0.9, 0], ['shinR', 9, -0.1, 0.48, 0],
  ['cloak', 1, 0, 1.38, -0.1], ['item', 6, -0.25, 0.84, 0.03],
];
const B = Object.fromEntries(PLAIN.map((b, i) => [b[0], i]));

class Skin { // vertex accumulator with bone weights
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.g = []; this.n = 0; this.part = 0; }
  v(x, y, z, c, w) {
    this.p.push(x, y, z); this.c.push(c[0], c[1], c[2]);
    const [a, wa, b = 0, wb = 0, d = 0, wd = 0] = typeof w === 'number' ? [w, 1] : w;
    this.si.push(a, b, d, 0); this.sw.push(wa, wb, wd, 0); this.g.push(this.part); return this.n++;
  }
  /** Tube through rings { y, rx, rz, x, z, c, w }. c may be a function of the angle (0 = front). */
  loft(rings, seg, { cap0 = false, cap1 = false, wave = 0 } = {}) {
    this.part++; if (rings.some((q) => q.c?.crisp)) return this.panes(rings, seg);
    const base = this.n;
    for (const q of rings) for (let k = 0; k < seg; k++) {
      const a = k / seg * Math.PI * 2, f = 1 + (wave ? (k % 2 ? wave : -wave) : 0), sn = Math.sin(a), cs = Math.cos(a);
      const c = typeof q.c === 'function' ? q.c(a > Math.PI ? a - Math.PI * 2 : a, k) : col(q.c), w = typeof q.w === 'function' ? q.w(sn) : q.w;
      this.v((q.x || 0) + sn * q.rx * f, q.y + (wave && q.lift ? (k % 2 ? q.lift : -q.lift) : 0), (q.z || 0) + cs * (cs > 0 && q.front ? q.front : q.rz) * f, c, w);
    }
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) {
      const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg; this.i.push(a, b, b + seg, a, b + seg, a + seg);
    }
    const cap = (i, up) => {
      const q = rings[i], c = typeof q.c === 'function' ? q.c(0, 0) : col(q.c), m = this.v(q.x || 0, q.y, q.z || 0, c, typeof q.w === 'function' ? q.w(0) : q.w);
      for (let k = 0; k < seg; k++) { const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg; up ? this.i.push(m, a, b) : this.i.push(m, b, a); }
    };
    if (cap0) cap(0, false); if (cap1) cap(rings.length - 1, true);
  }
  /** The same tube, cut so that each strip of cloth keeps its own colour up to the seam. */
  panes(rings, seg) {
    const w = (q, sn) => (typeof q.w === 'function' ? q.w(sn) : q.w), at = (q, k) => { const a = k / seg * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); return [(q.x || 0) + sn * q.rx, q.y, (q.z || 0) + cs * (cs > 0 && q.front ? q.front : q.rz), sn]; };
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) {
      const a = (k + 0.5) / seg * Math.PI * 2, m = a > Math.PI ? a - Math.PI * 2 : a, ids = [[i, k], [i, k + 1], [i + 1, k + 1], [i + 1, k]].map(([j, e]) => { const q = rings[j], p = at(q, e); return this.v(p[0], p[1], p[2], typeof q.c === 'function' ? q.c(m, k) : col(q.c), w(q, p[3])); });
      this.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    }
  }
  /** Round stick between two points: sword, scabbard, straps. */
  stick(a, b, r0, r1, c, w, seg = 6) {
    this.part++; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(0.31, 0.2, 0.93).cross(d).normalize(), v = d.clone().cross(u), base = this.n, C = col(c);
    for (const [p, r] of [[a, r0], [b, r1]]) for (let k = 0; k < seg; k++) { const t = k / seg * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r; this.v(p[0] + u.x * x + v.x * y, p[1] + u.y * x + v.y * y, p[2] + u.z * x + v.z * y, C, w); }
    for (let k = 0; k < seg; k++) { const e = (k + 1) % seg; this.i.push(base + k, base + e, base + seg + e, base + k, base + seg + e, base + seg + k); }
  }
  ball(x, y, z, rx, ry, rz, c, w, seg = 7, rings = 5, c2 = c) {
    if (this.coarse) { if (rx < 0.006) return; seg = Math.min(seg, 5); rings = Math.min(rings, 3); }
    const rs = []; for (let i = 0; i <= rings; i++) { const p = i / rings * Math.PI, s = Math.max(0.02, Math.sin(p)); rs.push({ y: y - Math.cos(p) * ry, rx: rx * s, rz: rz * s, x, z, c: mix(c, c2, i / rings), w }); }
    this.loft(rs, seg);
  }
  /** Open sheet: rows of points, both faces are drawn by the material. */
  sheet(rows, color, w) {
    this.part++;
    const base = this.n, m = rows[0].length;
    rows.forEach((row, i) => row.forEach((p, k) => this.v(p[0], p[1], p[2], typeof color === 'function' ? color(i / (rows.length - 1), k / (m - 1)) : col(color), typeof w === 'function' ? w(i / (rows.length - 1), p[0]) : w)));
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < m - 1; k++) { const a = base + i * m + k; this.i.push(a, a + 1, a + m + 1, a, a + m + 1, a + m); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.i); g.computeVertexNormals();
    // strips that were cut along a seam are lit as one smooth surface
    const m = g.attributes.normal, sum = new Map(), key = (i) => `${this.g[i]}|${Math.round(this.p[i * 3] * 2e4)}|${Math.round(this.p[i * 3 + 1] * 2e4)}|${Math.round(this.p[i * 3 + 2] * 2e4)}`, ks = [];
    for (let i = 0; i < this.n; i++) { const k = ks[i] = key(i), q = sum.get(k); if (q) { q[0] += m.getX(i); q[1] += m.getY(i); q[2] += m.getZ(i); } else sum.set(k, [m.getX(i), m.getY(i), m.getZ(i)]); }
    for (let i = 0; i < this.n; i++) { const q = sum.get(ks[i]), l = Math.hypot(...q) || 1; m.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
    return g;
  }
}

const hex = (v, d) => (v === null || v === undefined || v === false ? d : typeof v === 'number' ? `#${(v & 0xffffff).toString(16).padStart(6, '0')}` : v);
const WHITE = '#f6efe0';

/** Tolerant reading of a look object. */
export function readLook(l = {}) {
  l = l || {};
  const dress = l.robe ? l.dress || l.coat : l.tunic ? null : l.dress === true ? l.coat : l.dress; // robe: straight to the ground, crossed over the chest, with a sash and wide sleeves
  // tunic: a plain wrap to the knee, with bare arms and feet
  return {
    build: l.build || 'slim', skin: hex(l.skin, '#e0b48c'), hair: hex(l.hair ?? l.hairColor, '#4a3222'), hairStyle: l.hairStyle || 'short', beard: l.beard === true ? 'full' : l.beard || 'none',
    coat: hex(l.coat ?? l.color, '#6b4a2f'), trim: hex(l.trim, '#d9c08a'), hose: hex(l.hose, '#3a3230'), dress: hex(dress, null), apron: hex(l.apron, null), cloak: hex(l.cloak, null),
    hat: hex(l.hat, '#2b2622'), hatStyle: typeof l.hatStyle === 'string' ? l.hatStyle : l.hat ? 'flat' : 'none', ruff: !!l.ruff, boots: !!l.boots, item: l.item || null, tabard: hex(l.tabard, null), captain: !!l.captain, tunic: !!l.tunic && !l.robe, robe: !!l.robe,
  };
}

const crisp = (f) => { f.crisp = true; return f; };

function buildGeometry(look, hi) {
  const L = readLook(look), S = new Skin(), broad = L.build === 'broad', cap = L.captain && !L.dress, W = broad ? 1.17 : 1, seg = hi ? 18 : 8, lim = hi ? 10 : 5;
  const coat = col(L.coat), trim = col(L.trim), skin = col(L.skin), hose = col(L.hose), hair = col(L.hair), dk = mul(coat, 0.55), gown = L.dress ? col(L.dress) : null, apron = L.apron ? col(L.apron) : null;
  S.coarse = !hi;
  /* legs */
  for (const [s, T, Q] of [[1, B.thighL, B.shinL], [-1, B.thighR, B.shinR]]) {
    if (!gown) {
      const st = L.tunic ? skin : mix(hose, '#efe3c8', 0.12), knee = [T, 0.5, Q, 0.5];
      const boot = L.boots ? col('#4a3020') : null, low = boot || st;
      S.loft([{ y: 0.07, rx: 0.052, rz: 0.058, c: low, w: Q }, { y: 0.16, rx: 0.05, rz: 0.056, c: low, w: Q }, { y: 0.31, rx: 0.068, rz: 0.075, z: -0.012, c: low, w: Q }, { y: 0.42, rx: 0.062, rz: 0.068, c: boot ? mul(boot, 1.4) : st, w: Q }, { y: 0.48, rx: 0.066, rz: 0.07, c: st, w: knee }, { y: 0.56, rx: 0.075, rz: 0.08, c: st, w: T }, { y: 0.66, rx: 0.088, rz: 0.09, c: st, w: T }].map((q) => ({ ...q, x: s * 0.1 })), lim);
      // paned trunk hose
      if (!L.tunic) { const pane = crisp((a, k) => (k % 3 ? mul(coat, k % 3 === 1 ? 1.06 : 0.9) : mix(trim, coat, 0.12))), puff = { x: s * 0.1 * W };
      S.loft([{ ...puff, y: 0.56, rx: 0.085, rz: 0.09, c: mul(coat, 0.6), w: T }, { ...puff, y: 0.6, rx: 0.135 * W, rz: 0.15 * W, c: pane, w: T }, { ...puff, y: 0.71, rx: 0.155 * W, rz: 0.18 * W, c: pane, w: T }, { ...puff, y: 0.84, rx: 0.14 * W, rz: 0.165 * W, c: pane, w: [T, 0.6, B.hips, 0.4] }, { ...puff, y: 0.95, rx: 0.1 * W, rz: 0.13 * W, c: mul(coat, 0.75), w: B.hips }], hi ? 21 : 9); }
      if (L.boots) S.loft([{ x: s * 0.1, y: 0.42, rx: 0.074, rz: 0.08, c: mul(boot, 0.8), w: Q }, { x: s * 0.1, y: 0.435, rx: 0.098, rz: 0.104, c: mul(boot, 1.9), w: Q }, { x: s * 0.1, y: 0.52, rx: 0.106, rz: 0.112, c: mul(boot, 1.6), w: knee }, { x: s * 0.1, y: 0.525, rx: 0.082, rz: 0.088, c: mul(boot, 0.5), w: knee }], lim);
    } else S.loft([{ y: 0.05, rx: 0.045, rz: 0.05, c: '#cbbfa6', w: Q }, { y: 0.3, rx: 0.06, rz: 0.06, c: '#cbbfa6', w: Q }].map((q) => ({ ...q, x: s * 0.1 })), 6);
    // shoe
    const sh = L.tunic ? mul(skin, 0.8) : col(L.boots ? '#3b2618' : '#3a281c');
    S.loft([{ y: 0.0, rx: 0.052, rz: 0.075, front: 0.165, c: mul(sh, 0.5), w: Q }, { y: 0.035, rx: 0.06, rz: 0.08, front: 0.175, c: sh, w: Q }, { y: 0.08, rx: 0.05, rz: 0.068, front: 0.1, c: mul(sh, 1.3), w: Q }, { y: 0.11, rx: 0.045, rz: 0.055, front: 0.05, c: sh, w: Q }].map((q) => ({ ...q, x: s * 0.1 })), 8, { cap0: true, cap1: true });
  }
  /* gown skirt, with the front in apron colour */
  const front = (base, c, half) => crisp((a) => (c && Math.abs(a) < half ? c : base));
  if (gown) {
    const wt = (k) => (sn) => (Math.abs(sn) < 0.25 ? [B.hips, 1 - k * 0.7, B.thighL, k * 0.35, B.thighR, k * 0.35] : [B.hips, 1 - k * 0.7, sn > 0 ? B.thighL : B.thighR, k * 0.7]);
    const f = (k) => front(mul(gown, k), apron && mul(apron, 0.75 + k * 0.25), 0.62), G = hi ? 20 : 11;
    if (L.robe) S.loft([{ y: 0.05, rx: 0.235 * W, rz: 0.21 * W, c: mul(gown, 0.5), w: wt(0.75) }, { y: 0.07, rx: 0.245 * W, rz: 0.22 * W, c: trim, w: wt(0.75) }, { y: 0.1, rx: 0.243 * W, rz: 0.218 * W, c: f(0.8), w: wt(0.72) }, { y: 0.4, rx: 0.225 * W, rz: 0.195 * W, c: f(0.92), w: wt(0.6) }, { y: 0.7, rx: 0.207 * W, rz: 0.18 * W, c: f(1.04), w: wt(0.3) }, { y: 0.88, rx: 0.188 * W, rz: 0.158 * W, c: f(1.08), w: B.hips }, { y: 0.99, rx: 0.156 * W, rz: 0.127 * W, c: f(0.95), w: B.hips }], G);
    else S.loft([{ y: 0.05, rx: 0.37 * W, rz: 0.35 * W, c: mul(gown, 0.55), w: wt(0.6) }, { y: 0.075, rx: 0.385 * W, rz: 0.365 * W, c: trim, w: wt(0.6) }, { y: 0.12, rx: 0.375 * W, rz: 0.355 * W, c: f(0.75), w: wt(0.55) }, { y: 0.4, rx: 0.32 * W, rz: 0.3 * W, c: f(0.9), w: wt(0.5) }, { y: 0.7, rx: 0.265 * W, rz: 0.25 * W, c: f(1.05), w: wt(0.25) }, { y: 0.88, rx: 0.22 * W, rz: 0.2 * W, c: f(1.1), w: B.hips }, { y: 0.99, rx: 0.15 * W, rz: 0.125 * W, c: f(0.9), w: B.hips }], G);
  }
  if (L.tunic) { // open at the bottom, moved a little by each thigh
    const wt = (k) => (sn) => (Math.abs(sn) < 0.25 ? [B.hips, 1 - k, B.thighL, k / 2, B.thighR, k / 2] : [B.hips, 1 - k, sn > 0 ? B.thighL : B.thighR, k]), G = hi ? 18 : 9;
    S.loft([{ y: 0.6, rx: 0.2 * W, rz: 0.17 * W, c: mul(coat, 0.45), w: wt(0.55) }, { y: 0.52, rx: 0.235 * W, rz: 0.2 * W, c: mul(coat, 0.7), w: wt(0.6) }, { y: 0.545, rx: 0.236 * W, rz: 0.2 * W, c: trim, w: wt(0.58) }, { y: 0.57, rx: 0.232 * W, rz: 0.198 * W, c: mul(coat, 0.9), w: wt(0.55) }, { y: 0.8, rx: 0.205 * W, rz: 0.175 * W, c: coat, w: wt(0.25) }, { y: 0.99, rx: 0.156 * W, rz: 0.13 * W, front: 0.15 * W, c: mul(coat, 1.05), w: B.hips }], G);
  }
  /* body */
  const cy = gown || coat, belt = L.robe ? mul(trim, 0.9) : '#3b281a';
  const btn = (c) => c;
  if (!gown && !L.tunic) S.loft([{ y: 0.86, rx: 0.2 * W, rz: 0.17 * W, front: 0.18 * W, c: trim, w: B.hips }, { y: 0.89, rx: 0.195 * W, rz: 0.16 * W, front: 0.175 * W, c: dk, w: B.hips }, { y: 0.985, rx: 0.155 * W, rz: 0.12 * W, front: 0.15 * W, c: coat, w: B.hips }], seg);
  const belly = broad ? 1.18 : 1;
  S.loft([{ y: 0.965, rx: 0.158 * W, rz: 0.125 * W, front: 0.148 * W * belly, c: belt, w: B.hips }, { y: 1.005, rx: 0.158 * W, rz: 0.125 * W, front: 0.15 * W * belly, c: belt, w: B.hips }, { y: 1.01, rx: 0.15 * W, rz: 0.12 * W, front: 0.145 * W * belly, c: btn(mul(cy, 0.8)), w: [B.hips, 0.6, B.chest, 0.4] }, { y: 1.1, rx: 0.162 * W, rz: 0.125 * W, front: 0.158 * W * belly, c: btn(cy), w: B.chest }, { y: 1.22, rx: 0.188 * W, rz: 0.13 * W, front: 0.158 * W, c: btn(mul(cy, 1.08)), w: B.chest }, { y: 1.33, rx: 0.2 * W, rz: 0.125, front: 0.135, c: btn(mul(cy, 1.1)), w: B.chest }, { y: 1.4, rx: 0.15 * W, rz: 0.1, front: 0.1, c: cy, w: B.chest }, { y: 1.44, rx: 0.075, rz: 0.075, c: trim, w: B.chest }], seg);
  if (!L.robe) S.ball(0, 0.985, 0.152 * W * belly, 0.026, 0.024, 0.012, '#d9a93f', B.hips, 6, 4);
  // the front of the doublet at (x, y): what lies on the cloth is laid along it
  const FR = [[0.965, 0.148 * belly, 0.158], [1.1, 0.158 * belly, 0.162], [1.22, 0.158, 0.188], [1.33, 0.135 / W, 0.2], [1.4, 0.1 / W, 0.15], [1.45, 0.075 / W, 0.1]], BK = [0.125, 0.125, 0.13, 0.125 / W, 0.1 / W, 0.075 / W];
  const on = (x, y, lift = 0.004, back = false) => { let i = 0; while (i < FR.length - 2 && y > FR[i + 1][0]) i++; const k = (y - FR[i][0]) / (FR[i + 1][0] - FR[i][0]), z = (back ? BK[i] + (BK[i + 1] - BK[i]) * k : FR[i][1] + (FR[i + 1][1] - FR[i][1]) * k) * W + lift, rx = (FR[i][2] + (FR[i + 1][2] - FR[i][2]) * k) * W + lift, q = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)); return [x, y, z * q * (back ? -1 : 1)]; };
  if (hi && !apron && !L.tabard && !L.tunic) {
    const ys = [1.015, 1.08, 1.15, 1.22, 1.29, 1.35, 1.41], strip = (x0, x1, c, lift = 0.004) => S.sheet(ys.map((y) => [on(x0(y), y, lift), on((x0(y) + x1(y)) / 2, y, lift), on(x1(y), y, lift)]), c, (v) => (v < 0.1 ? [B.hips, 0.6, B.chest, 0.4] : B.chest));
    if (L.robe) for (const [a, e, l] of [[-0.075, 0.07, 0.005], [0.075, -0.07, 0.009]]) { const m = (y) => e + (a - e) * ((y - 1.015) / 0.395); strip((y) => m(y) - 0.019, (y) => m(y) + 0.019, trim, l); }
    else { strip(() => -0.02, () => 0.02, mul(cy, 0.78)); for (let i = 0; i < 7; i++) { const p = on(0, 1.04 + i * 0.057, 0.008); S.ball(p[0], p[1], p[2], 0.0095, 0.0095, 0.007, '#d9a93f', i ? B.chest : B.hips, 6, 4); }
    for (const s of [-1, 1]) strip((y) => s * (0.045 + (y - 1.0) * 0.2), (y) => s * (0.058 + (y - 1.0) * 0.2), trim, 0.005); }
  }
  if (cap) { // sword belt over the shoulder, and the sword on the left hip
    for (const back of [false, true]) { const rows = [0, 1].map((e) => Array.from({ length: 12 }, (_, i) => { const u = i / 11; return on((-0.115 + u * 0.265 + (e ? 0.022 : -0.022)) * W, 1.405 - u * 0.4 + (e ? 0.018 : -0.018), 0.011, back); })); S.sheet(rows, '#5a3820', B.chest); }
    const bk = on(0.01, 1.2, 0.016); S.ball(bk[0], bk[1], bk[2], 0.022, 0.022, 0.006, '#d9a93f', B.chest, 8, 4);
    const hx = 0.205 * W; S.stick([hx, 0.96, 0.05], [hx + 0.07, 0.36, -0.42], 0.017, 0.010, '#33211a', B.hips, 7); S.stick([hx + 0.066, 0.4, -0.39], [hx + 0.074, 0.335, -0.44], 0.013, 0.009, '#d9a93f', B.hips, 7);
    S.stick([hx, 0.965, 0.055], [hx - 0.012, 1.06, 0.13], 0.011, 0.012, '#2b1a12', B.hips, 6); S.ball(hx - 0.014, 1.075, 0.142, 0.02, 0.02, 0.02, '#d9a93f', B.hips, 7, 5);
    S.stick([hx - 0.075, 0.965, 0.075], [hx + 0.075, 0.99, 0.045], 0.008, 0.008, '#d9a93f', B.hips, 5); S.stick([hx - 0.02, 0.965, 0.085], [hx - 0.005, 1.02, 0.135], 0.006, 0.006, '#d9a93f', B.hips, 5); S.stick([hx - 0.005, 1.02, 0.135], [hx - 0.014, 1.07, 0.142], 0.006, 0.006, '#d9a93f', B.hips, 5);
  }
  if (apron && !gown) S.sheet([1.28, 1.02, 0.8, 0.56].map((y, i) => [-1, -0.4, 0.4, 1].map((k) => [k * [0.1, 0.16, 0.19, 0.2][i] * W, y, ([0.165, 0.175, 0.2, 0.225][i] * W * (i < 2 ? belly : 1) - Math.abs(k) ** 3 * 0.05)])), (v) => mul(apron, 1 - v * 0.22), (v) => (v < 0.4 ? B.chest : [B.hips, 0.6, B.thighL, 0.2, B.thighR, 0.2]));
  if (L.tabard) S.sheet([1.36, 1.1, 0.85, 0.62].map((y, i) => [-1, -0.34, 0.34, 1].map((k) => [k * 0.17 * W, y, [0.15, 0.17, 0.2, 0.225][i] * W - Math.abs(k) ** 3 * 0.04])), (v, u) => (u > 0.3 && u < 0.7 ? trim : col(L.tabard)), (v) => (v < 0.5 ? B.chest : B.hips));
  /* arms: puffed shoulder, sleeve, cuff, mitten hand */
  for (const [s, A, F] of [[1, B.armL, B.foreL], [-1, B.armR, B.foreR]]) {
    const ax = (y) => s * (0.205 * W + (1.37 - y) * 0.13), sl = L.tunic ? skin : gown ? mul(gown, 0.92) : mul(coat, 0.95), cuff = L.tunic ? skin : WHITE, slash = crisp((a, k) => (k % 3 ? sl : mix(trim, sl, 0.15))), el = [A, 0.5, F, 0.5];
    S.loft([{ y: 0.9, rx: 0.036, rz: 0.04, c: cuff, w: F }, { y: 0.945, rx: L.tunic ? 0.04 : 0.05, rz: L.tunic ? 0.044 : 0.054, c: cuff, w: F }, { y: 0.95, rx: 0.044, rz: 0.048, c: trim, w: F }, { y: 0.958, rx: 0.046, rz: 0.05, c: sl, w: F }, { y: 1.03, rx: 0.052, rz: 0.056, c: sl, w: F }, { y: 1.1, rx: 0.055, rz: 0.06, c: mul(sl, 0.92), w: el }, { y: 1.19, rx: 0.06, rz: 0.066, c: sl, w: A }, { y: 1.27, rx: 0.068, rz: 0.074, c: sl, w: A }, { y: 1.345, rx: 0.085, rz: 0.09, c: mul(sl, 0.7), w: A }, { y: 1.395, rx: 0.075, rz: 0.08, x: ax(1.395) - s * 0.02, c: mul(sl, 1.05), w: [A, 0.6, B.chest, 0.4] }, { y: 1.415, rx: 0.02, rz: 0.03, x: ax(1.4) - s * 0.05, c: sl, w: [A, 0.4, B.chest, 0.6] }].map((q) => ({ x: ax(q.y), ...q })), lim, { cap1: true });
    if (L.robe) S.loft([{ y: 1.02, rx: 0.04, rz: 0.05, c: mul(sl, 0.4), w: F }, { y: 0.93, rx: 0.07, rz: 0.115, c: mul(sl, 0.55), w: F }, { y: 0.93, rx: 0.075, rz: 0.12, c: trim, w: F }, { y: 0.95, rx: 0.075, rz: 0.118, c: sl, w: F }, { y: 1.09, rx: 0.07, rz: 0.1, c: mul(sl, 0.95), w: el }, { y: 1.25, rx: 0.075, rz: 0.086, c: sl, w: A }, { y: 1.35, rx: 0.08, rz: 0.088, c: mul(sl, 1.05), w: A }, { y: 1.39, rx: 0.07, rz: 0.078, x: ax(1.39) - s * 0.022, c: mul(sl, 1.05), w: [A, 0.6, B.chest, 0.4] }, { y: 1.415, rx: 0.02, rz: 0.03, x: ax(1.4) - s * 0.05, c: sl, w: [A, 0.4, B.chest, 0.6] }].map((q) => ({ x: ax(q.y), ...q })), hi ? 13 : 8);
    else if (!L.tunic) S.loft([{ y: 1.262, rx: 0.066, rz: 0.07, c: mul(sl, 0.6), w: A }, { y: 1.285, rx: 0.092, rz: 0.096, c: slash, w: A }, { y: 1.34, rx: 0.103, rz: 0.106, c: slash, w: A }, { y: 1.385, rx: 0.086, rz: 0.092, x: ax(1.385) - s * 0.012, c: slash, w: [A, 0.7, B.chest, 0.3] }, { y: 1.415, rx: 0.03, rz: 0.04, x: ax(1.4) - s * 0.05, c: sl, w: [A, 0.4, B.chest, 0.6] }].map((q) => ({ x: ax(q.y), ...q })), hi ? 15 : 9);
    S.ball(ax(0.86), 0.86, 0.008, 0.036, 0.062, 0.046, mul(skin, 0.92), F, 7, 5, skin); S.ball(ax(0.88) - s * 0.008, 0.88, 0.05, 0.016, 0.034, 0.018, skin, F, 5, 4);
  }
  /* neck, ruff, collar */
  S.loft([{ y: 1.4, rx: 0.056, rz: 0.058, c: mul(skin, 0.7), w: B.chest }, { y: 1.52, rx: 0.052, rz: 0.055, c: mul(skin, 0.82), w: B.head }], 8);
  if (L.ruff) { const n = hi ? 30 : 14; S.loft([{ y: 1.435, rx: 0.07, rz: 0.07, c: mul(WHITE, 0.7), w: B.chest }, { y: 1.44, rx: 0.165, rz: 0.165, c: mul(WHITE, 0.85), w: B.chest, lift: 0.014 }, { y: 1.465, rx: 0.178, rz: 0.178, c: WHITE, w: B.chest, lift: 0.016 }, { y: 1.49, rx: 0.165, rz: 0.165, c: WHITE, w: B.chest, lift: 0.014 }, { y: 1.485, rx: 0.065, rz: 0.065, c: mul(WHITE, 0.8), w: B.chest }], n, { wave: 0.035 }); } else if (L.tunic) S.loft([{ y: 1.425, rx: 0.1, rz: 0.098, c: trim, w: B.chest }, { y: 1.45, rx: 0.082, rz: 0.084, c: trim, w: B.chest }], hi ? 16 : 8, { wave: 0.05 }); // a string of shells
  else if (L.robe) S.loft([{ y: 1.41, rx: 0.1, rz: 0.094, c: trim, w: B.chest }, { y: 1.45, rx: 0.075, rz: 0.074, c: trim, w: B.chest }], 10);
  else S.loft([{ y: 1.42, rx: 0.105, rz: 0.1, c: WHITE, w: B.chest }, { y: 1.445, rx: 0.11, rz: 0.112, c: WHITE, w: B.chest }, { y: 1.475, rx: 0.07, rz: 0.072, c: mul(WHITE, 0.85), w: B.chest }], 10);
  /* head */
  const hy = 1.62, H = B.head, blush = mix(skin, '#d8654c', 0.35), hs = hi ? 16 : 9;
  const face = (k) => (a) => { const q = Math.abs(a); return k && q > 0.45 && q < 1 ? mix(skin, blush, k) : skin; };
  S.loft([{ y: hy - 0.15, rx: 0.035, rz: 0.04, front: 0.066, z: 0.008, c: mul(skin, 0.8), w: H }, { y: hy - 0.135, rx: 0.062, rz: 0.075, front: 0.092, c: skin, w: H }, { y: hy - 0.09, rx: 0.1, rz: 0.108, front: 0.114, c: face(0.3), w: H }, { y: hy - 0.04, rx: 0.12, rz: 0.125, front: 0.127, c: face(1), w: H }, { y: hy + 0.01, rx: 0.127, rz: 0.13, front: 0.127, c: face(0.3), w: H }, { y: hy + 0.07, rx: 0.124, rz: 0.128, front: 0.124, c: skin, w: H }, { y: hy + 0.115, rx: 0.1, rz: 0.105, c: skin, w: H }, { y: hy + 0.145, rx: 0.05, rz: 0.055, c: skin, w: H }], hs, { cap0: true, cap1: true });
  const brow = mul(L.hairStyle === 'bald' && L.beard === 'none' ? '#6b5038' : hair, 0.75);
  for (const s of [-1, 1]) {
    S.ball(s * 0.047, hy - 0.001, 0.1165, 0.0195, 0.0165, 0.012, '#f8f0e2', H, 8, 5); S.ball(s * 0.0455, hy - 0.002, 0.1262, 0.0098, 0.0118, 0.0052, '#3a2a1c', H, 7, 5); S.ball(s * 0.042, hy + 0.003, 0.1312, 0.003, 0.0034, 0.002, '#ffffff', H, 5, 3);
    if (hi) { const lid = mix(skin, '#6d3a26', 0.32); S.sheet([[[s * 0.069, hy + 0.003, 0.1145], [s * 0.047, hy + 0.0115, 0.1285], [s * 0.026, hy + 0.004, 0.1265]], [[s * 0.071, hy + 0.021, 0.112], [s * 0.047, hy + 0.028, 0.1225], [s * 0.024, hy + 0.02, 0.1235]]], (v) => mix(lid, skin, v), H); S.sheet([[[s * 0.067, hy - 0.022, 0.1145], [s * 0.047, hy - 0.026, 0.121], [s * 0.027, hy - 0.021, 0.122]], [[s * 0.066, hy - 0.012, 0.1155], [s * 0.047, hy - 0.015, 0.1265], [s * 0.028, hy - 0.012, 0.1255]]], (v) => mix(skin, lid, v * 0.7), H); }
    S.sheet([[[s * 0.077, hy + 0.028, 0.1125], [s * 0.052, hy + 0.04, 0.126], [s * 0.021, hy + 0.031, 0.1325]], [[s * 0.075, hy + 0.034, 0.1115], [s * 0.052, hy + 0.051, 0.1245], [s * 0.021, hy + 0.044, 0.131]]], brow, H);
    S.ball(s * 0.128, hy - 0.012, -0.004, 0.018, 0.034, 0.024, mix(skin, blush, 0.4), H, 6, 4);
  }
  if (hi) { S.sheet([[[-0.019, hy - 0.034, 0.128], [0, hy - 0.03, 0.156], [0.019, hy - 0.034, 0.128]], [[-0.013, hy - 0.005, 0.1275], [0, hy - 0.002, 0.1455], [0.013, hy - 0.005, 0.1275]], [[-0.011, hy + 0.03, 0.1255], [0, hy + 0.032, 0.134], [0.011, hy + 0.03, 0.1255]]], (v, u) => (u === 0.5 ? mix(skin, '#ffffff', 0.1) : mul(skin, 0.86)), H); S.ball(0, hy - 0.035, 0.141, 0.0135, 0.0125, 0.014, mix(skin, blush, 0.35), H, 7, 5); for (const s of [-1, 1]) S.ball(s * 0.0135, hy - 0.037, 0.131, 0.0085, 0.009, 0.01, mix(skin, blush, 0.3), H, 6, 4); } else S.ball(0, hy - 0.032, 0.133, 0.0185, 0.021, 0.021, mix(skin, blush, 0.45), H, 7, 5); if (!hi) S.sheet([[[-0.009, hy - 0.03, 0.137], [0.009, hy - 0.03, 0.137]], [[-0.006, hy + 0.028, 0.127], [0.006, hy + 0.028, 0.127]]], mix(skin, '#ffffff', 0.08), H);
  if (L.beard !== 'full') S.sheet([[[-0.029, hy - 0.071, 0.1145], [0, hy - 0.079, 0.1225], [0.029, hy - 0.071, 0.1145]], [[-0.029, hy - 0.066, 0.115], [0, hy - 0.067, 0.1235], [0.029, hy - 0.066, 0.115]]], mix(skin, '#8d2f2a', 0.62), H);
  /* beard and moustache */
  if (L.beard !== 'none') {
    const m = [[-0.05, -0.066], [-0.025, -0.052], [0, -0.05], [0.025, -0.052], [0.05, -0.066]]; S.sheet([m.map(([x, y]) => [x, hy + y - 0.013, 0.129 - Math.abs(x) * 0.42]), m.map(([x, y]) => [x * 0.9, hy + y + 0.006, 0.131 - Math.abs(x) * 0.4])], mul(hair, 1.1), H);
    if (L.beard !== 'moustache') { const long = L.beard === 'full', n = 9, rows = [[-0.035, 1.03], [-0.085, 1.09], [-0.135, long ? 1.02 : 0.8], [long ? -0.215 : -0.165, long ? 0.62 : 0.42], [long ? -0.27 : -0.175, 0.12]]; S.sheet(rows.map(([dy, k], i) => Array.from({ length: n }, (_, q) => { const a = (q / (n - 1) - 0.5) * 3.1, u = Math.abs(a) / 1.55, r0 = 0.12 * k, y = hy + dy + (i === 0 ? u * 0.03 - (1 - u) * 0.052 : i === 1 ? -(1 - u) * 0.012 : 0) + u * 0.035 * (i > 1 ? 1 : 0); return [Math.sin(a) * r0 * 1.02, y, Math.cos(a) * r0 * 1.03 + 0.006 + (i > 2 ? 0.02 : 0)]; })), (v) => mix(mul(hair, 1.15), mul(hair, 0.8), v), H); }
  }
  /* hair: a shell whose lower edge is high at the brow and low at the nape */
  if (L.hairStyle !== 'bald') {
    const long = L.hairStyle === 'long', curly = L.hairStyle === 'curly', n = hi ? 18 : 11, rows = hi ? 5 : 4, wave = curly ? 0.07 : 0.018;
    const edge = (a) => { const u = Math.abs(a) / Math.PI; return u < 0.3 ? 0.072 - u * 0.05 : u < 0.42 ? 0.055 - (u - 0.3) * 0.9 : -0.055 - (long ? Math.min(1, (u - 0.42) * 5) * 0.17 : 0.03); };
    const pts = []; for (let i = 0; i <= rows; i++) { const v = i / rows, row = []; for (let k = 0; k <= n; k++) { const a = (k / n) * 2 * Math.PI - Math.PI, e = edge(a), top = 0.165 + (curly ? 0.02 : 0), y = top + (e - top) * v ** 1.25, h = Math.min(1, Math.max(0, (top - y) / 0.13)), R = 0.138 * Math.sqrt(1 - (1 - h) ** 2) * (1 + ((k + i) % 2 ? wave : -wave * 0.4)) + (long && y < -0.08 ? 0.012 : 0) + (curly ? 0.008 : 0); row.push([Math.sin(a) * R, hy + y, Math.cos(a) * R * 1.02 - 0.004]); } pts.push(row); }
    S.sheet(pts, (v, u) => mul(hair, (0.95 + 0.35 * (1 - v)) * (Math.round(u * n) % 3 ? 1 : 0.86)), (v) => (long && v > 0.8 ? [H, 0.7, B.chest, 0.3] : H));
    if (L.hairStyle === 'bun') S.ball(0, hy + 0.02, -0.155, 0.06, 0.055, 0.05, mul(hair, 0.8), H, 8, 6, mul(hair, 1.2));
  }
  /* hats */
  const hat = col(L.hat), hk = mul(hat, 0.7), hl = mul(hat, 1.25), Hs = hi ? 16 : 9, feather = () => { // a soft plume, swept back from the band
    const n = hi ? 9 : 5, m = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [0.128 + 0.045 * Math.sin(u * 2.6), 0.1 + 0.2 * Math.sin(u * 2.2), 0.05 - 0.36 * u * u - 0.02 * u, Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI) * 0.045 + 0.012]; });
    for (const e of [-1, 1]) S.sheet([m.map(([x, y, z]) => [x, hy + y, z]), m.map(([x, y, z, w], i) => [x + e * w * 0.35, hy + y + (e > 0 ? w : -w * 0.55) + (i % 2 ? 0.008 : 0), z - w * 0.4])], (v, u) => mix('#fff8ea', trim, u * 0.35 + v * 0.1), H);
  };
  const ring = (y, r0, c, z = 0, k = 1) => ({ y: hy + y, rx: r0, rz: r0 * k, z, c, w: H });
  if (L.hatStyle === 'flat') { S.loft([ring(0.07, 0.135, hk), ring(0.066, 0.185, hk, 0.008), ring(0.078, 0.19, hl, 0.008), ring(0.092, 0.14, hat), ring(0.1, 0.16, trim), ring(0.112, 0.178, hat, -0.01), ring(0.15, 0.18, hl, -0.018), ring(0.178, 0.12, hl, -0.02), ring(0.186, 0.03, hat, -0.02)], Hs, { cap1: true }); if (L.ruff) feather(); }
  if (L.hatStyle === 'brim') { const n0 = S.n; S.loft([ring(0.075, 0.13, hk), ring(0.062, 0.19, hk, 0.006), ring(0.06, 0.245, hk, 0.012), ring(0.07, 0.25, hl, 0.012), ring(0.078, 0.19, hat, 0.006), ring(0.092, 0.137, hat), ring(0.096, 0.14, trim), ring(0.125, 0.136, trim), ring(0.128, 0.133, hat), ring(0.2, 0.122, hl), ring(0.226, 0.1, hl), ring(0.23, 0.02, mul(hat, 0.9))], Hs, { cap1: true });
    for (let i = n0; i < S.n; i++) { const x = S.p[i * 3], z = S.p[i * 3 + 2], q = Math.hypot(x, z); if (q > 0.16) S.p[i * 3 + 1] += (q - 0.16) * (x > 0 ? 0.95 * (x / q) ** 2 : 0.1) + (q - 0.16) * (z < 0 ? 0.2 : -0.12) * Math.abs(z / q); } feather(); }
  if (L.hatStyle === 'tall') { S.loft([ring(0.075, 0.13, hk), ring(0.07, 0.2, hk), ring(0.08, 0.203, hl), ring(0.092, 0.136, hat), ring(0.096, 0.139, trim), ring(0.13, 0.134, trim), ring(0.133, 0.131, hat), ring(0.3, 0.1, hl), ring(0.33, 0.075, hl), ring(0.334, 0.02, hat)], Hs, { cap1: true }); if (L.ruff) feather(); }
  if (L.hatStyle === 'cone') S.loft([ring(0.075, 0.13, mul('#b89a5c', 0.5)), ring(0.055, 0.27, mul('#b89a5c', 0.6)), ring(0.062, 0.275, '#d8c084'), ring(0.13, 0.15, '#e6d29a'), ring(0.215, 0.012, '#d8c084')], Hs, { cap1: true }); // a straw hat like a roof
  if (L.hatStyle === 'gat') S.loft([ring(0.085, 0.12, hk), ring(0.092, 0.27, hk), ring(0.1, 0.272, hl), ring(0.108, 0.105, hat), ring(0.235, 0.088, hl), ring(0.24, 0.02, hat)], Hs, { cap1: true }); // black horsehair on a wide brim, from Korea
  if (L.hatStyle === 'helmet') S.loft([ring(0.06, 0.13, '#8d949b'), ring(0.045, 0.15, '#7b828a', 0, 1.45), ring(0.06, 0.155, '#c4ccd2', 0, 1.5), ring(0.085, 0.14, '#aab3ba', 0, 1.05), ring(0.17, 0.12, '#cdd5da', 0, 1.1), ring(0.22, 0.05, '#dfe6ea', 0, 1.8), ring(0.255, 0.008, '#aab3ba', 0, 8)], Hs, { cap1: true });
  if (L.hatStyle === 'coif' || L.hatStyle === 'hood') { const hood = L.hatStyle === 'hood', n = 12, rows = []; for (let i = 0; i <= 5; i++) { const v = i / 5, row = []; for (let k = 0; k <= n; k++) { const a = (k / n - 0.5) * (hood ? 5 : 4.5) + Math.PI, u = Math.abs(a - Math.PI) / 2.3, low = hood ? -0.15 : -0.1 + u * 0.05, y = 0.185 + (low - 0.185) * v, h = Math.min(1, (0.185 - y) / 0.14), R = 0.15 * Math.sqrt(1 - (1 - h) ** 2) + (hood ? 0.012 + (v > 0.8 ? 0.03 : 0) : 0); row.push([Math.sin(a) * R, hy + y, Math.cos(a) * R * 1.03 + (k === 0 || k === n ? 0.012 : 0) - 0.004]); } rows.push(row); } S.sheet(rows, (v, u) => (u < 0.06 || u > 0.94 ? mul(hat, 1.18) : mul(hat, 1.05 - v * 0.25)), H); S.loft([ring(0.155, 0.085, hat, -0.02), ring(0.186, 0.05, hl, -0.02), ring(0.19, 0.01, hl, -0.02)], 10, { cap1: true }); }
  if (L.hatStyle === 'turban') { S.loft([ring(0.055, 0.137, hk), ring(0.062, 0.168, hk), ring(0.095, 0.19, hat), ring(0.118, 0.186, hk), ring(0.132, 0.193, hl), ring(0.162, 0.186, hat), ring(0.172, 0.176, hk), ring(0.19, 0.172, hl), ring(0.222, 0.135, hat), ring(0.228, 0.1, trim), ring(0.262, 0.07, trim), ring(0.27, 0.01, trim)], Hs, { cap1: true }); }
  if (L.hatStyle === 'janissary') { S.loft([ring(0.06, 0.137, trim), ring(0.06, 0.152, trim), ring(0.11, 0.152, trim), ring(0.112, 0.143, hat), ring(0.3, 0.13, hl), ring(0.36, 0.11, hl, -0.03), ring(0.365, 0.02, hat, -0.04)], Hs, { cap1: true }); S.sheet([[[-0.1, hy + 0.35, -0.13], [0.1, hy + 0.35, -0.13]], [[-0.12, hy + 0.12, -0.2], [0.12, hy + 0.12, -0.2]], [[-0.13, hy - 0.16, -0.19], [0.13, hy - 0.16, -0.19]]], hl, H); }
  if (L.hatStyle === 'crown') S.loft([ring(0.09, 0.13, '#b8862f'), ring(0.17, 0.145, '#ffd86b')], 12, { wave: 0.05 });
  /* cloak */
  if (cap && !L.cloak) { const ck = mix(hat, '#1d1220', 0.2), n = hi ? 14 : 8, rows = [[1.445, 0.1, 0.095], [1.405, 0.19, 0.125], [1.33, 0.262, 0.165], [1.15, 0.285, 0.2], [0.96, 0.31, 0.235], [0.8, 0.335, 0.262], [0.785, 0.337, 0.264]]; S.sheet(rows.map(([y, rx, rz], i) => Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI - 0.12 + (k / n - 0.5) * [3.6, 3.5, 3.2, 2.9, 2.7, 2.6, 2.6][i], fold = i > 2 ? (k % 2 ? 0.011 : -0.011) * (i - 1.5) : 0; return [Math.sin(a) * (rx * W + fold), y, Math.cos(a) * (rz + fold) - 0.012]; })), (v, u) => (v > 0.9 || u < 0.04 || u > 0.96 ? trim : mul(ck, 1.25 - v * 0.4)), (v) => (v < 0.4 ? B.chest : [B.chest, 1 - v * 0.8, B.cloak, v * 0.8])); }
  if (L.cloak) { const ck = col(L.cloak), rows = [[1.42, 0.13, 0.1], [1.36, 0.225, 0.15], [1.15, 0.25, 0.19], [0.85, 0.29, 0.25], [0.52, 0.33, 0.3]], n = 10; S.sheet(rows.map(([y, rx, rz], i) => Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI + (k / n - 0.5) * [4, 3.7, 3.3, 3.0, 2.8][i], fold = i > 1 ? (k % 2 ? 0.014 : -0.014) * i : 0; return [Math.sin(a) * (rx * W + fold), y, Math.cos(a) * (rz + fold) - 0.01]; })), (v, u) => (v > 0.99 || u < 0.03 || u > 0.97 ? trim : mul(ck, 1.1 - v * 0.35)), (v) => (v < 0.3 ? B.chest : [B.chest, 1 - v, B.cloak, v])); }
  /* things in the hand */
  const ix = -0.262 * W;
  if (L.item === 'halberd') { S.loft([{ y: 0.05, rx: 0.017, rz: 0.017 }, { y: 2.35, rx: 0.014, rz: 0.014 }].map((q) => ({ ...q, x: ix, z: 0.06, c: '#7a5535', w: B.item })), 5); S.loft([{ y: 2.32, rx: 0.02, rz: 0.02 }, { y: 2.7, rx: 0.002, rz: 0.002 }].map((q) => ({ ...q, x: ix, z: 0.06, c: '#cfd6da', w: B.item })), 4); S.sheet([[[ix, 2.12, 0.07], [ix, 2.05, 0.25]], [[ix, 2.28, 0.07], [ix, 2.36, 0.27]]], '#cfd6da', B.item); S.sheet([[[ix, 2.18, 0.05], [ix, 2.17, -0.1]], [[ix, 2.26, 0.05], [ix, 2.2, -0.1]]], '#cfd6da', B.item); }
  if (L.item === 'basket') { S.loft([{ y: 0.58, rx: 0.1, rz: 0.13 }, { y: 0.72, rx: 0.13, rz: 0.17 }].map((q) => ({ ...q, x: ix - 0.03, z: 0.04, c: '#b58a52', w: B.item })), 9, { cap0: true }); for (const [x, z, c] of [[0, 0.05, '#c94434'], [-0.05, -0.05, '#86a441'], [0.05, -0.06, '#e8a53a']]) S.ball(ix - 0.03 + x, 0.73, 0.04 + z, 0.05, 0.05, 0.05, c, B.item, 6, 4); S.sheet([[[ix - 0.03, 0.72, -0.12], [ix - 0.03, 0.86, 0], [ix - 0.03, 0.86, 0.08], [ix - 0.03, 0.72, 0.2]], [[ix - 0.01, 0.72, -0.12], [ix - 0.01, 0.86, 0], [ix - 0.01, 0.86, 0.08], [ix - 0.01, 0.72, 0.2]]], '#94703f', B.item); }
  if (L.item === 'staff') S.loft([{ y: 0.02, rx: 0.018, rz: 0.018 }, { y: 1.5, rx: 0.02, rz: 0.02 }].map((q) => ({ ...q, x: ix, z: 0.07, c: '#8a6238', w: B.item })), 5, { cap1: true });
  return S.geometry();
}

const cache = new Map();
let material;
export function characterMaterial() {
  if (!material) {
    material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // a soft edge of sky light lifts people off the street behind them
    material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = 1.0 - abs(dot(normalize(vViewPosition), normal)); outgoingLight += (reflectedLight.indirectDiffuse * 0.55 + diffuseColor.rgb * 0.02) * rimK * rimK * rimK;\n#include <opaque_fragment>'); };
  }
  return material;
}

/** kit: the pieces made in Blender (loadPeople in people.js). Without them, or for clothes that they lack, the person is built here. */
export function createCharacter(look, { detail = 1, shadow = false, kit = null } = {}) {
  const L = readLook(look), piece = kit && (detail >= 1 ? kit.near : kit.far), key = JSON.stringify(look || {}) + detail + (piece ? piece.material.uuid : '');
  let geo = cache.get(key); if (!geo) cache.set(key, geo = (piece && tailor(piece.head, L)) || buildGeometry(look, detail >= 1));
  const sewn = !!geo.attributes.trim, BONES = sewn ? jointsOf(L) : PLAIN;
  if (cache.size > 160) cache.delete(cache.keys().next().value);
  const bones = BONES.map(() => new THREE.Bone());
  BONES.forEach(([name, par, x, y, z], i) => { const q = par < 0 ? [0, 0, 0] : BONES[par].slice(2); bones[i].name = name; bones[i].position.set(x - q[0], y - q[1], z - q[2]); if (par >= 0) bones[par].add(bones[i]); });
  const mesh = new THREE.SkinnedMesh(geo, sewn ? piece.material : characterMaterial()); mesh.castShadow = mesh.receiveShadow = shadow;
  mesh.add(bones[0]); bones[0].updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7);
  const object = new THREE.Group(); object.add(mesh);
  const child = L.build === 'child', scale = (child ? 0.7 : L.build === 'broad' ? 1.03 : 1) * (sewn ? stature(L) : 1);
  object.scale.setScalar(scale); if (child) bones[B.head].scale.setScalar(1.25);
  const b = Object.fromEntries(BONES.map((q, i) => [q[0], bones[i]])), seed = Math.random() * 10, hipY = b.hips.position.y;
  let phase = seed, move = 0, runK = 0, gest = null, gestT = 0, gestK = 0, headYaw = 0, headPitch = 0;
  const armed = L.item, skirt = L.dress ? 0.62 : 1;
  const api = {
    object, mesh, step: 0, look: L,
    gesture(name, secs = 2) { gest = name; gestT = secs; },
    /** headTo: yaw relative to the body to look towards, or null. */
    update(dt, { speed = 0, t = 0, headTo = null } = {}) {
      const s = speed / scale, k = 1 - Math.exp(-dt * 10);
      move += (Math.min(1, s / 1.2) - move) * k; runK += (THREE.MathUtils.clamp((s - 3.6) / 3.2, 0, 1) - runK) * k;
      // stride grows with speed, so feet keep pace with the ground
      const stride = 0.62 + Math.min(s, 9) * 0.2; phase += dt * s / stride * Math.PI; api.step = Math.floor(phase / Math.PI);
      const sn = Math.sin(phase), cs = Math.cos(phase), leg = move * (0.42 + runK * 0.5 + Math.min(s, 5) * 0.045) * skirt, idle = 1 - move, br = Math.sin(t * 1.7 + seed);
      gestT -= dt; gestK += ((gestT > 0 ? 1 : 0) - gestK) * Math.min(1, dt * 7);
      for (const [T, S, q, c] of [[b.thighL, b.shinL, sn, cs], [b.thighR, b.shinR, -sn, -cs]]) { T.rotation.x = -q * leg - runK * 0.12; S.rotation.x = move * (Math.max(0, c) * (0.75 + runK * 0.75) + 0.08 + runK * 0.15) * skirt; }
      const arm = move * (0.5 + runK * 0.45);
      b.armL.rotation.set(sn * arm - gestK * 0.0, 0, 0.06 + runK * 0.08 + idle * (0.02 + br * 0.012)); b.armR.rotation.set(-sn * arm * (armed ? 0.3 : 1), 0, -0.06 - runK * 0.08 - idle * (0.02 + br * 0.012));
      b.foreL.rotation.x = -(0.16 + move * 0.2 + runK * 1.15 + Math.max(0, -sn) * move * 0.3); b.foreR.rotation.x = -(armed ? 0.25 : 0.16 + move * 0.2 + runK * 1.15 + Math.max(0, sn) * move * 0.3);
      b.item.rotation.x = -b.armR.rotation.x - b.foreR.rotation.x;
      if (gestK > 0.01) { const w = Math.sin(t * (gest === 'wave' ? 9 : 3.6)); if (gest === 'wave') { b.armL.rotation.z += gestK * (2.35 - 0.06); b.foreL.rotation.z = gestK * (0.35 + w * 0.35); b.foreL.rotation.x *= 1 - gestK; } else { b.armL.rotation.x -= gestK * (0.55 + w * 0.12); b.foreL.rotation.x -= gestK * (0.75 + w * 0.25); if (!armed) { b.armR.rotation.x -= gestK * (0.35 - w * 0.16); b.foreR.rotation.x -= gestK * (0.6 - w * 0.3); } } } else b.foreL.rotation.z = 0;
      b.hips.position.y = hipY + move * (Math.abs(cs) * (0.028 + runK * 0.05) - 0.025 - runK * 0.03) + idle * br * 0.003; b.hips.rotation.set(0.0, sn * move * 0.09, cs * move * 0.025 + idle * Math.sin(t * 0.55 + seed) * 0.018);
      b.chest.rotation.set(0.03 + move * 0.03 + runK * 0.17 + idle * br * 0.012, -sn * move * 0.17, -b.hips.rotation.z);
      const want = headTo === null ? idle * Math.sin(t * 0.37 + seed * 3) * 0.35 : THREE.MathUtils.clamp(headTo, -1.1, 1.1); headYaw += (want - headYaw) * Math.min(1, dt * 4); headPitch += (-runK * 0.14 + (gest === 'talk' ? gestK * Math.sin(t * 4) * 0.05 : 0) - headPitch) * k; b.head.rotation.set(headPitch - 0.03, headYaw - b.chest.rotation.y, 0);
      b.cloak.rotation.x = move * (0.14 + runK * 0.5) + Math.sin(phase * 2) * move * 0.05 + idle * br * 0.015;
    },
  };
  api.update(0, { t: 0 });
  return api;
}
export { hex };
