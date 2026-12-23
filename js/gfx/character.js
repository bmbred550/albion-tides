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

const BONES = [ // name, parent, rest position
  ['hips', -1, 0, 0.92, 0], ['chest', 0, 0, 1.12, 0], ['head', 1, 0, 1.45, 0],
  ['armL', 1, 0.205, 1.37, 0], ['foreL', 3, 0.245, 1.1, 0.0], ['armR', 1, -0.205, 1.37, 0], ['foreR', 5, -0.245, 1.1, 0.0],
  ['thighL', 0, 0.095, 0.9, 0], ['shinL', 7, 0.1, 0.48, 0], ['thighR', 0, -0.095, 0.9, 0], ['shinR', 9, -0.1, 0.48, 0],
  ['cloak', 1, 0, 1.38, -0.1], ['item', 6, -0.25, 0.84, 0.03],
];
const B = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

class Skin { // vertex accumulator with bone weights
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.n = 0; }
  v(x, y, z, c, w) {
    this.p.push(x, y, z); this.c.push(c[0], c[1], c[2]);
    const [a, wa, b = 0, wb = 0, d = 0, wd = 0] = typeof w === 'number' ? [w, 1] : w;
    this.si.push(a, b, d, 0); this.sw.push(wa, wb, wd, 0); return this.n++;
  }
  /** Tube through rings { y, rx, rz, x, z, c, w }. c may be a function of the angle (0 = front). */
  loft(rings, seg, { cap0 = false, cap1 = false, wave = 0 } = {}) {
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
  ball(x, y, z, rx, ry, rz, c, w, seg = 7, rings = 5, c2 = c) {
    if (this.coarse) { if (rx < 0.006) return; seg = Math.min(seg, 5); rings = Math.min(rings, 3); }
    const rs = []; for (let i = 0; i <= rings; i++) { const p = i / rings * Math.PI, s = Math.max(0.02, Math.sin(p)); rs.push({ y: y - Math.cos(p) * ry, rx: rx * s, rz: rz * s, x, z, c: mix(c, c2, i / rings), w }); }
    this.loft(rs, seg);
  }
  /** Open sheet: rows of points, both faces are drawn by the material. */
  sheet(rows, color, w) {
    const base = this.n, m = rows[0].length;
    rows.forEach((row, i) => row.forEach((p, k) => this.v(p[0], p[1], p[2], typeof color === 'function' ? color(i / (rows.length - 1), k / (m - 1)) : col(color), typeof w === 'function' ? w(i / (rows.length - 1), p[0]) : w)));
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < m - 1; k++) { const a = base + i * m + k; this.i.push(a, a + 1, a + m + 1, a, a + m + 1, a + m); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}

const hex = (v, d) => (v === null || v === undefined || v === false ? d : typeof v === 'number' ? `#${(v & 0xffffff).toString(16).padStart(6, '0')}` : v);
const WHITE = '#f6efe0';

/** Tolerant reading of a look object. */
export function readLook(l = {}) {
  l = l || {};
  const dress = l.dress === true ? l.coat : l.dress;
  return {
    build: l.build || 'slim', skin: hex(l.skin, '#e0b48c'), hair: hex(l.hair ?? l.hairColor, '#4a3222'), hairStyle: l.hairStyle || 'short', beard: l.beard === true ? 'full' : l.beard || 'none',
    coat: hex(l.coat ?? l.color, '#6b4a2f'), trim: hex(l.trim, '#d9c08a'), hose: hex(l.hose, '#3a3230'), dress: hex(dress, null), apron: hex(l.apron, null), cloak: hex(l.cloak, null),
    hat: hex(l.hat, '#2b2622'), hatStyle: typeof l.hatStyle === 'string' ? l.hatStyle : l.hat ? 'flat' : 'none', ruff: !!l.ruff, boots: !!l.boots, item: l.item || null, tabard: hex(l.tabard, null),
  };
}

function buildGeometry(look, hi) {
  const L = readLook(look), S = new Skin(), broad = L.build === 'broad', W = broad ? 1.17 : 1, seg = hi ? 14 : 8, lim = hi ? 8 : 5;
  const coat = col(L.coat), trim = col(L.trim), skin = col(L.skin), hose = col(L.hose), hair = col(L.hair), dk = mul(coat, 0.55), gown = L.dress ? col(L.dress) : null, apron = L.apron ? col(L.apron) : null;
  S.coarse = !hi;
  /* legs */
  for (const [s, T, Q] of [[1, B.thighL, B.shinL], [-1, B.thighR, B.shinR]]) {
    if (!gown) {
      const st = mix(hose, '#efe3c8', 0.12), knee = [T, 0.5, Q, 0.5];
      const boot = L.boots ? col('#4a3020') : null, low = boot || st;
      S.loft([{ y: 0.07, rx: 0.052, rz: 0.058, c: low, w: Q }, { y: 0.16, rx: 0.05, rz: 0.056, c: low, w: Q }, { y: 0.31, rx: 0.068, rz: 0.075, z: -0.012, c: low, w: Q }, { y: 0.42, rx: 0.062, rz: 0.068, c: boot ? mul(boot, 1.4) : st, w: Q }, { y: 0.48, rx: 0.066, rz: 0.07, c: st, w: knee }, { y: 0.56, rx: 0.075, rz: 0.08, c: st, w: T }, { y: 0.66, rx: 0.088, rz: 0.09, c: st, w: T }].map((q) => ({ ...q, x: s * 0.1 })), lim);
      // paned trunk hose
      const pane = (a, k) => (k % 2 ? coat : mix(trim, coat, 0.15)), puff = { x: s * 0.1 * W };
      S.loft([{ ...puff, y: 0.56, rx: 0.085, rz: 0.09, c: mul(coat, 0.6), w: T }, { ...puff, y: 0.6, rx: 0.135 * W, rz: 0.15 * W, c: pane, w: T }, { ...puff, y: 0.71, rx: 0.155 * W, rz: 0.18 * W, c: pane, w: T }, { ...puff, y: 0.84, rx: 0.14 * W, rz: 0.165 * W, c: pane, w: [T, 0.6, B.hips, 0.4] }, { ...puff, y: 0.95, rx: 0.1 * W, rz: 0.13 * W, c: mul(coat, 0.75), w: B.hips }], hi ? 12 : 7);
    } else S.loft([{ y: 0.05, rx: 0.045, rz: 0.05, c: '#cbbfa6', w: Q }, { y: 0.3, rx: 0.06, rz: 0.06, c: '#cbbfa6', w: Q }].map((q) => ({ ...q, x: s * 0.1 })), 6);
    // shoe
    const sh = col(L.boots ? '#3b2618' : '#3a281c');
    S.loft([{ y: 0.0, rx: 0.052, rz: 0.075, front: 0.165, c: mul(sh, 0.5), w: Q }, { y: 0.035, rx: 0.06, rz: 0.08, front: 0.175, c: sh, w: Q }, { y: 0.08, rx: 0.05, rz: 0.068, front: 0.1, c: mul(sh, 1.3), w: Q }, { y: 0.11, rx: 0.045, rz: 0.055, front: 0.05, c: sh, w: Q }].map((q) => ({ ...q, x: s * 0.1 })), 8, { cap0: true, cap1: true });
  }
  /* gown skirt, with the front in apron colour */
  const front = (base, c, half) => (a) => (c && Math.abs(a) < half ? c : base);
  if (gown) {
    const wt = (k) => (sn) => (Math.abs(sn) < 0.25 ? [B.hips, 1 - k * 0.7, B.thighL, k * 0.35, B.thighR, k * 0.35] : [B.hips, 1 - k * 0.7, sn > 0 ? B.thighL : B.thighR, k * 0.7]);
    const f = (k) => front(mul(gown, k), apron && mul(apron, 0.75 + k * 0.25), 0.62), G = hi ? 20 : 11;
    S.loft([{ y: 0.05, rx: 0.37 * W, rz: 0.35 * W, c: mul(gown, 0.55), w: wt(0.6) }, { y: 0.075, rx: 0.385 * W, rz: 0.365 * W, c: trim, w: wt(0.6) }, { y: 0.12, rx: 0.375 * W, rz: 0.355 * W, c: f(0.75), w: wt(0.55) }, { y: 0.4, rx: 0.32 * W, rz: 0.3 * W, c: f(0.9), w: wt(0.5) }, { y: 0.7, rx: 0.265 * W, rz: 0.25 * W, c: f(1.05), w: wt(0.25) }, { y: 0.88, rx: 0.22 * W, rz: 0.2 * W, c: f(1.1), w: B.hips }, { y: 0.99, rx: 0.15 * W, rz: 0.125 * W, c: f(0.9), w: B.hips }], G);
  }
  /* body */
  const cy = gown || coat, belt = '#3b281a';
  const btn = (c) => (a) => (Math.abs(a) < 0.24 ? trim : c);
  if (!gown) S.loft([{ y: 0.86, rx: 0.2 * W, rz: 0.17 * W, front: 0.18 * W, c: trim, w: B.hips }, { y: 0.89, rx: 0.195 * W, rz: 0.16 * W, front: 0.175 * W, c: dk, w: B.hips }, { y: 0.985, rx: 0.155 * W, rz: 0.12 * W, front: 0.15 * W, c: coat, w: B.hips }], seg);
  const belly = broad ? 1.18 : 1;
  S.loft([{ y: 0.965, rx: 0.158 * W, rz: 0.125 * W, front: 0.148 * W * belly, c: belt, w: B.hips }, { y: 1.005, rx: 0.158 * W, rz: 0.125 * W, front: 0.15 * W * belly, c: belt, w: B.hips }, { y: 1.01, rx: 0.15 * W, rz: 0.12 * W, front: 0.145 * W * belly, c: btn(mul(cy, 0.8)), w: [B.hips, 0.6, B.chest, 0.4] }, { y: 1.1, rx: 0.162 * W, rz: 0.125 * W, front: 0.158 * W * belly, c: btn(cy), w: B.chest }, { y: 1.22, rx: 0.188 * W, rz: 0.13 * W, front: 0.158 * W, c: btn(mul(cy, 1.08)), w: B.chest }, { y: 1.33, rx: 0.2 * W, rz: 0.125, front: 0.135, c: btn(mul(cy, 1.1)), w: B.chest }, { y: 1.4, rx: 0.15 * W, rz: 0.1, front: 0.1, c: cy, w: B.chest }, { y: 1.44, rx: 0.075, rz: 0.075, c: trim, w: B.chest }], seg);
  S.ball(0, 0.985, 0.152 * W * belly, 0.026, 0.024, 0.012, '#d9a93f', B.hips, 6, 4);
  if (apron && !gown) S.sheet([1.28, 1.02, 0.8, 0.56].map((y, i) => [-1, -0.4, 0.4, 1].map((k) => [k * [0.1, 0.16, 0.19, 0.2][i] * W, y, ([0.165, 0.175, 0.2, 0.225][i] * W * (i < 2 ? belly : 1) - Math.abs(k) ** 3 * 0.05)])), (v) => mul(apron, 1 - v * 0.22), (v) => (v < 0.4 ? B.chest : [B.hips, 0.6, B.thighL, 0.2, B.thighR, 0.2]));
  if (L.tabard) S.sheet([1.36, 1.1, 0.85, 0.62].map((y, i) => [-1, -0.34, 0.34, 1].map((k) => [k * 0.17 * W, y, [0.15, 0.17, 0.2, 0.225][i] * W - Math.abs(k) ** 3 * 0.04])), (v, u) => (u > 0.3 && u < 0.7 ? trim : col(L.tabard)), (v) => (v < 0.5 ? B.chest : B.hips));
  /* arms: puffed shoulder, sleeve, cuff, mitten hand */
  for (const [s, A, F] of [[1, B.armL, B.foreL], [-1, B.armR, B.foreR]]) {
    const ax = (y) => s * (0.205 * W + (1.37 - y) * 0.13), sl = gown ? mul(gown, 0.92) : mul(coat, 0.95), slash = (a, k) => (k % 2 ? sl : mix(trim, sl, 0.2)), el = [A, 0.5, F, 0.5];
    S.loft([{ y: 0.9, rx: 0.036, rz: 0.04, c: WHITE, w: F }, { y: 0.945, rx: 0.05, rz: 0.054, c: WHITE, w: F }, { y: 0.95, rx: 0.044, rz: 0.048, c: trim, w: F }, { y: 1.03, rx: 0.052, rz: 0.056, c: sl, w: F }, { y: 1.1, rx: 0.055, rz: 0.06, c: mul(sl, 0.92), w: el }, { y: 1.19, rx: 0.06, rz: 0.066, c: sl, w: A }, { y: 1.27, rx: 0.068, rz: 0.074, c: sl, w: A }, { y: 1.28, rx: 0.088, rz: 0.092, c: slash, w: A }, { y: 1.34, rx: 0.1, rz: 0.102, c: slash, w: A }, { y: 1.395, rx: 0.075, rz: 0.08, x: ax(1.395) - s * 0.02, c: mul(sl, 1.05), w: [A, 0.6, B.chest, 0.4] }, { y: 1.415, rx: 0.02, rz: 0.03, x: ax(1.4) - s * 0.05, c: sl, w: [A, 0.4, B.chest, 0.6] }].map((q) => ({ x: ax(q.y), ...q })), lim, { cap1: true });
    S.ball(ax(0.86), 0.86, 0.008, 0.036, 0.062, 0.046, mul(skin, 0.92), F, 7, 5, skin); S.ball(ax(0.88) - s * 0.008, 0.88, 0.05, 0.016, 0.034, 0.018, skin, F, 5, 4);
  }
  /* neck, ruff, collar */
  S.loft([{ y: 1.4, rx: 0.056, rz: 0.058, c: mul(skin, 0.7), w: B.chest }, { y: 1.52, rx: 0.052, rz: 0.055, c: mul(skin, 0.82), w: B.head }], 8);
  if (L.ruff) { const n = hi ? 30 : 14; S.loft([{ y: 1.435, rx: 0.07, rz: 0.07, c: mul(WHITE, 0.7), w: B.chest }, { y: 1.44, rx: 0.165, rz: 0.165, c: mul(WHITE, 0.85), w: B.chest, lift: 0.014 }, { y: 1.465, rx: 0.178, rz: 0.178, c: WHITE, w: B.chest, lift: 0.016 }, { y: 1.49, rx: 0.165, rz: 0.165, c: WHITE, w: B.chest, lift: 0.014 }, { y: 1.485, rx: 0.065, rz: 0.065, c: mul(WHITE, 0.8), w: B.chest }], n, { wave: 0.035 }); } else S.loft([{ y: 1.42, rx: 0.105, rz: 0.1, c: WHITE, w: B.chest }, { y: 1.445, rx: 0.11, rz: 0.112, c: WHITE, w: B.chest }, { y: 1.475, rx: 0.07, rz: 0.072, c: mul(WHITE, 0.85), w: B.chest }], 10);
  /* head */
  const hy = 1.62, H = B.head, blush = mix(skin, '#d8654c', 0.35), hs = hi ? 16 : 9;
  const face = (k) => (a) => { const q = Math.abs(a); return k && q > 0.45 && q < 1 ? mix(skin, blush, k) : skin; };
  S.loft([{ y: hy - 0.15, rx: 0.035, rz: 0.04, front: 0.066, z: 0.008, c: mul(skin, 0.8), w: H }, { y: hy - 0.135, rx: 0.062, rz: 0.075, front: 0.092, c: skin, w: H }, { y: hy - 0.09, rx: 0.1, rz: 0.108, front: 0.114, c: face(0.3), w: H }, { y: hy - 0.04, rx: 0.12, rz: 0.125, front: 0.127, c: face(1), w: H }, { y: hy + 0.01, rx: 0.127, rz: 0.13, front: 0.127, c: face(0.3), w: H }, { y: hy + 0.07, rx: 0.124, rz: 0.128, front: 0.124, c: skin, w: H }, { y: hy + 0.115, rx: 0.1, rz: 0.105, c: skin, w: H }, { y: hy + 0.145, rx: 0.05, rz: 0.055, c: skin, w: H }], hs, { cap0: true, cap1: true });
  const brow = mul(L.hairStyle === 'bald' && L.beard === 'none' ? '#6b5038' : hair, 0.75);
  for (const s of [-1, 1]) {
    S.ball(s * 0.048, hy - 0.002, 0.1165, 0.021, 0.025, 0.012, '#fffaf0', H, 8, 5); S.ball(s * 0.047, hy - 0.004, 0.1255, 0.0125, 0.0175, 0.007, '#2a1c14', H, 7, 5); S.ball(s * 0.043, hy + 0.004, 0.132, 0.0042, 0.0048, 0.003, '#ffffff', H, 5, 3);
    S.sheet([[[s * 0.074, hy + 0.03, 0.1125], [s * 0.05, hy + 0.042, 0.1255], [s * 0.022, hy + 0.036, 0.1325]], [[s * 0.074, hy + 0.041, 0.111], [s * 0.05, hy + 0.055, 0.1235], [s * 0.022, hy + 0.05, 0.1305]]], brow, H);
    S.ball(s * 0.128, hy - 0.012, -0.004, 0.018, 0.034, 0.024, mix(skin, blush, 0.4), H, 6, 4);
  }
  S.ball(0, hy - 0.032, 0.133, 0.0185, 0.021, 0.021, mix(skin, blush, 0.45), H, 7, 5); S.sheet([[[-0.009, hy - 0.03, 0.137], [0.009, hy - 0.03, 0.137]], [[-0.006, hy + 0.028, 0.127], [0.006, hy + 0.028, 0.127]]], mix(skin, '#ffffff', 0.08), H);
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
  const hat = col(L.hat), hk = mul(hat, 0.7), hl = mul(hat, 1.25), Hs = hi ? 16 : 9, feather = () => { const m = [[0.1, 0.1, 0.02], [0.155, 0.19, -0.02], [0.15, 0.27, -0.09], [0.1, 0.3, -0.17], [0.05, 0.27, -0.22]]; S.sheet([m.map(([x, y, z]) => [x, hy + y, z]), m.map(([x, y, z], i) => [x + 0.012, hy + y + [0.02, 0.05, 0.065, 0.055, 0.01][i], z - 0.035])], (v, u) => mix('#fff8ea', trim, u * 0.4), H); };
  const ring = (y, r0, c, z = 0, k = 1) => ({ y: hy + y, rx: r0, rz: r0 * k, z, c, w: H });
  if (L.hatStyle === 'flat') { S.loft([ring(0.07, 0.135, hk), ring(0.066, 0.185, hk, 0.008), ring(0.078, 0.19, hl, 0.008), ring(0.092, 0.14, hat), ring(0.1, 0.16, trim), ring(0.112, 0.178, hat, -0.01), ring(0.15, 0.18, hl, -0.018), ring(0.178, 0.12, hl, -0.02), ring(0.186, 0.03, hat, -0.02)], Hs, { cap1: true }); if (L.ruff) feather(); }
  if (L.hatStyle === 'brim') { S.loft([ring(0.075, 0.13, hk), ring(0.06, 0.235, hk, 0.01), ring(0.07, 0.24, hl, 0.01), ring(0.092, 0.137, hat), ring(0.096, 0.14, trim), ring(0.125, 0.136, trim), ring(0.128, 0.133, hat), ring(0.2, 0.118, hl), ring(0.232, 0.085, hl), ring(0.236, 0.02, hat)], Hs, { cap1: true }); feather(); }
  if (L.hatStyle === 'tall') { S.loft([ring(0.075, 0.13, hk), ring(0.07, 0.2, hk), ring(0.08, 0.203, hl), ring(0.092, 0.136, hat), ring(0.096, 0.139, trim), ring(0.13, 0.134, trim), ring(0.133, 0.131, hat), ring(0.3, 0.1, hl), ring(0.33, 0.075, hl), ring(0.334, 0.02, hat)], Hs, { cap1: true }); if (L.ruff) feather(); }
  if (L.hatStyle === 'helmet') S.loft([ring(0.06, 0.13, '#8d949b'), ring(0.045, 0.15, '#7b828a', 0, 1.45), ring(0.06, 0.155, '#c4ccd2', 0, 1.5), ring(0.085, 0.14, '#aab3ba', 0, 1.05), ring(0.17, 0.12, '#cdd5da', 0, 1.1), ring(0.22, 0.05, '#dfe6ea', 0, 1.8), ring(0.255, 0.008, '#aab3ba', 0, 8)], Hs, { cap1: true });
  if (L.hatStyle === 'coif' || L.hatStyle === 'hood') { const hood = L.hatStyle === 'hood', n = 12, rows = []; for (let i = 0; i <= 5; i++) { const v = i / 5, row = []; for (let k = 0; k <= n; k++) { const a = (k / n - 0.5) * (hood ? 5 : 4.5) + Math.PI, u = Math.abs(a - Math.PI) / 2.3, low = hood ? -0.15 : -0.1 + u * 0.05, y = 0.185 + (low - 0.185) * v, h = Math.min(1, (0.185 - y) / 0.14), R = 0.15 * Math.sqrt(1 - (1 - h) ** 2) + (hood ? 0.012 + (v > 0.8 ? 0.03 : 0) : 0); row.push([Math.sin(a) * R, hy + y, Math.cos(a) * R * 1.03 + (k === 0 || k === n ? 0.012 : 0) - 0.004]); } rows.push(row); } S.sheet(rows, (v, u) => (u < 0.06 || u > 0.94 ? mul(hat, 1.18) : mul(hat, 1.05 - v * 0.25)), H); S.loft([ring(0.155, 0.085, hat, -0.02), ring(0.186, 0.05, hl, -0.02), ring(0.19, 0.01, hl, -0.02)], 10, { cap1: true }); }
  if (L.hatStyle === 'crown') S.loft([ring(0.09, 0.13, '#b8862f'), ring(0.17, 0.145, '#ffd86b')], 12, { wave: 0.05 });
  /* cloak */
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
  if (!material) material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  return material;
}

export function createCharacter(look, { detail = 1, shadow = false } = {}) {
  const key = JSON.stringify(look || {}) + detail;
  let geo = cache.get(key); if (!geo) cache.set(key, geo = buildGeometry(look, detail >= 1));
  if (cache.size > 160) cache.delete(cache.keys().next().value);
  const bones = BONES.map(() => new THREE.Bone());
  BONES.forEach(([name, par, x, y, z], i) => { const q = par < 0 ? [0, 0, 0] : BONES[par].slice(2); bones[i].name = name; bones[i].position.set(x - q[0], y - q[1], z - q[2]); if (par >= 0) bones[par].add(bones[i]); });
  const mesh = new THREE.SkinnedMesh(geo, characterMaterial()); mesh.castShadow = mesh.receiveShadow = shadow;
  mesh.add(bones[0]); bones[0].updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7);
  const object = new THREE.Group(); object.add(mesh);
  const L = readLook(look), child = L.build === 'child', scale = child ? 0.7 : L.build === 'broad' ? 1.03 : 1;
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
