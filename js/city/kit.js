/**
 * The town builder's kit: timber-framed walls, windows, roofs, chimneys, houses.
 * Local frames: origin on the ground at the centre of the footprint, +Z is the street front.
 */
import { modelled } from './pack.js';
import * as THREE from 'three';
import { mul, mix, col } from '../gfx/batch.js';

const P = new THREE.Vector3();
export const PLASTER = ['#fff3d9', '#f7dfae', '#f3cf9a', '#efc9ae', '#f6e6c6', '#e8d7b4', '#dfe0c4', '#f2d3b9', '#ecd9c9'];
export const TIMBER = ['#7d583a', '#6b4b34', '#8a6240', '#5d483b', '#93704c'];
export const ROOF = ['#fff4ea', '#dcc9ba', '#e6d6b8', '#bfb0a6', '#cdbfae', '#f0cdb0', '#b3aca6', '#d2bd98'];

/** Everything the scene needs to know about what was built. */
/** pack: the models of the kits (pack.js), or null. */
export function createWorks(b, r, high, pack = null) {
  const W = {
    b, r, high, pack, solids: [], feet: [], lamps: [], smokes: [], doors: {}, folkSpots: [],
    world(x, y, z) { P.set(x, y, z).applyMatrix4(W.b.m); return [P.x, P.y, P.z]; },
    yaw() { const e = W.b.m.elements; return Math.atan2(e[8], e[10]); },
    /** Solid box in local coordinates. over: extra width higher up that only the camera avoids. */
    solid(x, z, w, d, h = 10, over = 0, foot = true) {
      const [wx, , wz] = W.world(x, 0, z), s = { x: wx, z: wz, hw: w / 2, hd: d / 2, rot: W.yaw(), h, over };
      W.solids.push(s); if (foot) W.feet.push(s); return s;
    },
    round(x, z, rad, h = 3, foot = true) { const [wx, , wz] = W.world(x, 0, z), s = { x: wx, z: wz, r: rad, h, over: 0 }; W.solids.push(s); if (foot) W.feet.push(s); return s; },
    /** Halo, light pool and candidate for a real point light. */
    halo(x, y, z, size = 1, pool = 1) { const [wx, wy, wz] = W.world(x, y, z); W.lamps.push({ x: wx, y: wy, z: wz, size, pool }); },
    smoke(x, y, z) { W.smokes.push(W.world(x, y, z)); },
  };
  return W;
}

/** Runs fn on one wall of a w x d box: x right, y up, z outwards. */
export function wall(b, side, w, d, fn, y = 0, out = 0) {
  if (side === 'f') b.at(0, y, d / 2 + out, 0, () => fn(w));
  else if (side === 'b') b.at(0, y, -d / 2 - out, Math.PI, () => fn(w));
  else if (side === 'r') b.at(w / 2 + out, y, 0, Math.PI / 2, () => fn(d));
  else b.at(-w / 2 - out, y, 0, -Math.PI / 2, () => fn(d));
}

/** Wall panel shaded darker at the foot and under the eaves. */
export function panel(b, mat, x, y, w, h, c, foot = 0.72, head = 0.8) {
  const m = y + h * 0.4, X0 = x - w / 2, X1 = x + w / 2, C = col(c);
  b.quad(mat, [X0, y, 0], [X1, y, 0], [X1, m, 0], [X0, m, 0], mul(C, foot), C);
  b.quad(mat, [X0, m, 0], [X1, m, 0], [X1, y + h, 0], [X0, y + h, 0], C, mul(C, head));
}

export function windowAt(W, x, y, w, h, { frame = '#916745', z = 0.03, sill = true, lit = null, shutters = null, box = false } = {}) {
  const { b, r } = W, on = lit === null ? r() < 0.62 : lit, t = 0.1;
  const n = Math.max(1, Math.round(w / 1.15)), pw = w / n; // one repeat of the texture per light
  for (let i = 0; i < n; i++) {
    const X = x - w / 2 + pw * i;
    b.quad(on ? 'winLit' : 'winDark', [X, y, z], [X + pw, y, z], [X + pw, y + h, z], [X, y + h, z], '#fff', '#fff', [0, 0, 1, 1]);
  }
  b.beam('timber', x - w / 2 - t, y + h, x + w / 2 + t, y + h, 0.13, 0.13, frame);
  b.beam('timber', x - w / 2, y, x - w / 2, y + h, 0.11, 0.11, frame);
  b.beam('timber', x + w / 2, y, x + w / 2, y + h, 0.11, 0.11, frame);
  if (sill) b.box('timber', x, y - 0.12, 0.11, w + 0.36, 0.12, 0.24, frame, { skip: 'b', turn: true });
  if (shutters) for (const s of [-1, 1]) {
    const sw = Math.min(0.55, w * 0.42), cx = x + s * (w / 2 + sw / 2 + 0.07);
    b.box('planks', cx, y, 0.05, sw, h, 0.07, shutters, { skip: 'bd' });
    b.box('flat', cx, y + h * 0.18, 0.1, sw, 0.07, 0.03, mul(shutters, 0.5), { skip: 'bd' }); b.box('flat', cx, y + h * 0.75, 0.1, sw, 0.07, 0.03, mul(shutters, 0.5), { skip: 'bd' });
  }
  if (box) {
    b.box('planks', x, y - 0.36, 0.28, w + 0.1, 0.24, 0.26, '#8a6239', { skip: 'b', turn: true });
    for (let i = 0; i < 4; i++) b.blob('flat', x - w * 0.38 + i * w * 0.25, y - 0.04, 0.3, 0.2, 0.17, 0.17, '#41602b', ['#d8574e', '#f2c14f', '#eee3e0', '#c26a9b'][(r() * 4) | 0], r, 0.3, 5, 3);
  }
}

export function door(W, x, w, h, { c = '#6e4527', frame = '#674932', arch = false, stone = false, steps = 0, lamp = true, z = 0.02 } = {}) {
  const { b } = W, fm = stone ? 'stone' : 'timber', fc = stone ? '#fff1d6' : frame, t = stone ? 0.34 : 0.2;
  const y = steps * 0.17;
  for (let i = 0; i < steps; i++) b.box('stone', x, 0, 0.35 + (steps - 1 - i) * 0.32, w + 1.2 + (steps - i) * 0.4, (i + 1) * 0.17, 0.7, '#e9dcc4', { skip: 'bd' });
  b.quad('planks', [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], mul(c, 0.8), c);
  if (arch) {
    const n = 8, R = w / 2;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI, a2 = (i + 1) / n * Math.PI, k = 0.9;
      b.tri('planks', [x, y + h, z], [x + Math.cos(a) * R, y + h + Math.sin(a) * R * k, z], [x + Math.cos(a2) * R, y + h + Math.sin(a2) * R * k, z], c);
      const q = (ang, rr) => [x + Math.cos(ang) * rr, y + h + Math.sin(ang) * rr * k];
      const m0 = q(a, R + t / 2), m1 = q(a2, R + t / 2);
      b.beam(fm, m0[0], m0[1], m1[0], m1[1], t, 0.16, fc);
    }
  } else b.beam(fm, x - w / 2 - t, y + h + t / 2, x + w / 2 + t, y + h + t / 2, t, 0.2, fc);
  b.beam(fm, x - w / 2 - t / 2, 0, x - w / 2 - t / 2, y + h, t, 0.16, fc);
  b.beam(fm, x + w / 2 + t / 2, 0, x + w / 2 + t / 2, y + h, t, 0.16, fc);
  for (const k of [0.18, 0.76]) b.box('flat', x, y + h * k, z + 0.02, w * 0.94, 0.09, 0.03, '#2b2521', { skip: 'bd' }); // straps
  if (w > 1.7) b.box('flat', x, y, z + 0.015, 0.05, h, 0.03, '#2b1c12', { skip: 'bd' });
  b.blob('flat', x + w * 0.3, y + h * 0.48, z + 0.06, 0.06, 0.06, 0.06, '#b58a35', '#ffe08a', W.r, 0, 4, 2);
  if (lamp) lantern(W, x + w / 2 + 0.55, Math.min(2.45, h * 0.88), 0.42, true);
}

/** Hanging lantern (bracket = fixed to a wall behind it). */
export function lantern(W, x, y, z, bracket = false, size = 1) {
  const { b } = W, i = '#2d2622';
  if (bracket) { b.box('flat', x, y + 0.5, z / 2, 0.05, 0.05, z, i, { skip: 'b' }); b.beam('flat', x, y + 0.15, x, y + 0.5, 0.04, 0.03, i); }
  b.lathe('glow', x, y - 0.06, z, [[0.1 * size, 0], [0.15 * size, 0.34 * size]], 6, '#fff', { cap: false, flat: true });
  b.lathe('flat', x, y + 0.34 * size - 0.06, z, [[0.2 * size, 0], [0.03, 0.18 * size], [0.02, 0.24 * size]], 6, i, { cap: false });
  b.lathe('flat', x, y - 0.12, z, [[0.06, 0], [0.12 * size, 0.07]], 6, i, { cap: false });
  W.halo(x, y + 0.12, z, size, bracket ? 0.8 : 1);
}
export const lampPost = modelled((W, x, z, h = 3.1) => {
  W.b.at(x, 0, z, W.r() * 0.3, (b) => {
    b.box('stone', 0, 0, 0, 0.5, 0.35, 0.5, '#d9cbb2');
    b.box('timber', 0, 0.3, 0, 0.16, h, 0.16, '#674d38');
    b.beam('timber', 0, h - 0.4, 0.52, h + 0.12, 0.09, 0.09, '#674d38', -0.04); b.box('timber', 0.3, h + 0.1, 0, 0.85, 0.1, 0.1, '#674d38', { turn: true, skip: '' });
    lantern(W, 0.6, h - 0.36, 0);
    W.round(0, 0, 0.24, 3.2);
  });
}, (x, z, h = 3.1) => (Math.abs(h - 3.1) < 0.5 ? 'lamp' : ''), (x, z, h = 3.1) => [x, z, h - 3.1 < 0 ? h - 3.1 : 0, 0]);

/** Timber-framed wall in the current wall frame. Windows sit centred in the bays. */
export function framed(W, w, h, o = {}) {
  const { b, r } = W, { plaster = '#fff3d9', timber = '#7e593d', bays = Math.max(1, Math.round(w / 2.1)), pattern = 'brace', win = 0.95, winH = 1.15, winW = 1.05, shutters = null, box = 0, doorBay = -1, mat = 'plaster', plain = false } = o;
  panel(b, mat, 0, 0, w, h, plaster);
  const T = 0.07, pw = 0.2, bw = w / bays;
  b.beam('timber', -w / 2, 0.11, w / 2, 0.11, 0.22, T + 0.03, timber);
  b.beam('timber', -w / 2, h - 0.1, w / 2, h - 0.1, 0.2, T + 0.03, timber);
  for (let i = 0; i <= bays; i++) { const x = -w / 2 + bw * i + (i === 0 ? pw / 2 : i === bays ? -pw / 2 : 0); b.beam('timber', x, 0, x, h, i === 0 || i === bays ? pw * 1.15 : pw * 0.8, T, timber); }
  if (plain) return;
  const wy = h * 0.5 - winH / 2 + 0.16;
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + bw * (i + 0.5), hasW = i !== doorBay && r() < win, ww = Math.min(winW, bw - 0.4);
    if (i === doorBay) continue;
    if (hasW) {
      windowAt(W, x, wy, ww, winH, { frame: mul(timber, 1.12), shutters: shutters && bw > 2.1 ? shutters : null, box: r() < box, sill: true });
      b.beam('timber', x - bw / 2, wy - 0.16, x + bw / 2, wy - 0.16, 0.13, T * 0.9, timber);
    } else b.beam('timber', x - bw / 2, h * 0.52, x + bw / 2, h * 0.52, 0.15, T * 0.9, timber);
    const lo = 0.2, hi = hasW ? wy - 0.2 : h * 0.5, xl = x - bw / 2 + 0.08, xr = x + bw / 2 - 0.08;
    if (hi - lo > 0.25) {
      if (pattern === 'studs') for (let k = 1; k < 5; k++) { const q = xl + (xr - xl) * k / 5; b.beam('timber', q, lo, q, hasW ? hi : h - 0.2, 0.12, T * 0.8, timber); }
      else if (pattern === 'cross') { b.beam('timber', xl, lo, xr, hi, 0.13, T * 0.7, timber); b.beam('timber', xl, hi, xr, lo, 0.13, T * 0.8, timber); } else if (pattern === 'herring') for (let k = 0; k < 3; k++) { const q = xl + (xr - xl) * k / 3, q2 = xl + (xr - xl) * (k + 1) / 3; b.beam('timber', i % 2 ? q : q2, lo, i % 2 ? q2 : q, hi, 0.11, T * 0.7, timber); } else if (pattern === 'brace') b.beam('timber', i % 2 ? xl : xr, lo, i % 2 ? xr : xl, hi, 0.14, T * 0.7, timber);
      else if (pattern === 'diamond') { const m = (lo + hi) / 2; b.beam('timber', xl, m, x, hi, 0.1, T * 0.7, timber); b.beam('timber', x, hi, xr, m, 0.1, T * 0.7, timber); b.beam('timber', xr, m, x, lo, 0.1, T * 0.7, timber); b.beam('timber', x, lo, xl, m, 0.1, T * 0.7, timber); }
    }
  }
}

/** Pitched roof, ridge along local X. w,d are the walls below; over = gable overhang, eave = eaves overhang. */
export function gableRoof(W, w, d, y, h, { mat = 'roof', c = '#fff', over = 0.3, eave = 0.45, sag = 0.14, ends = 'lr', gable = null, barge = '#7e593d', thick = 0.17, n = 4 } = {}) {
  const { b } = W, L = w / 2 + over, k = h / (d / 2), D = d / 2 + eave, ye = y - eave * k, C = col(c);
  const pt = (t, side, top) => { // t along the ridge 0..1, side: +1 front eave, -1 back eave, 0 ridge
    const s = -sag * (1 - (2 * t - 1) ** 2);
    return [-L + 2 * L * t, thick * 0.9 + (side ? ye + s * 0.6 : y + h + s) - (top ? 0 : thick * (side ? 0.7 : 1.3)), side * D];
  };
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, u = 2 * L * t0, c1 = mul(C, 0.82), c2 = mul(C, 1.12);
    b.quad(mat, pt(t0, 1, 1), pt(t1, 1, 1), pt(t1, 0, 1), pt(t0, 0, 1), c1, c2, null, u);
    b.quad(mat, pt(t1, -1, 1), pt(t0, -1, 1), pt(t0, 0, 1), pt(t1, 0, 1), c1, c2, null, 2 * L - u);
    const dk = mul(C, 0.4), ed = mul(C, 0.62);
    b.quad(mat, pt(t0, 0, 0), pt(t1, 0, 0), pt(t1, 1, 0), pt(t0, 1, 0), dk);
    b.quad(mat, pt(t1, 0, 0), pt(t0, 0, 0), pt(t0, -1, 0), pt(t1, -1, 0), dk);
    b.quad(mat, pt(t0, 1, 0), pt(t1, 1, 0), pt(t1, 1, 1), pt(t0, 1, 1), ed);
    b.quad(mat, pt(t1, -1, 0), pt(t0, -1, 0), pt(t0, -1, 1), pt(t1, -1, 1), ed);
    // ridge tiles
    const a = pt(t0, 0, 1), e = pt(t1, 0, 1), rc = mul(C, 0.95);
    b.quad(mat, [a[0], a[1] - 0.1, 0.2], [e[0], e[1] - 0.1, 0.2], [e[0], e[1] + 0.09, 0], [a[0], a[1] + 0.09, 0], rc);
    b.quad(mat, [e[0], e[1] - 0.1, -0.2], [a[0], a[1] - 0.1, -0.2], [a[0], a[1] + 0.09, 0], [e[0], e[1] + 0.09, 0], rc);
  }
  for (const s of [-1, 1]) {
    const has = ends.includes(s < 0 ? 'l' : 'r');
    b.at(s * w / 2, y, 0, s * Math.PI / 2, () => {
      if (gable) gable(d, h, has); else b.tri('plaster', [-d / 2, 0, 0], [d / 2, 0, 0], [0, h, 0], '#d8c39c', '#f0dcb4');
    });
    // barge boards close the end of the roof sandwich
    b.at(s * L, 0, 0, s * Math.PI / 2, () => {
      const bw = 0.26, m = thick * 0.9 - 0.12;
      b.beam('timber', -D, ye + m, 0, y + h + m, bw, 0.07, barge, -0.03); b.beam('timber', 0, y + h + m, D, ye + m, bw, 0.07, barge, -0.03);
    });
  }
}
/** The same roof with its ridge along Z, so a gable faces the street. */
export const gableRoofZ = (W, w, d, y, h, o = {}) => W.b.at(0, 0, 0, Math.PI / 2, () => gableRoof(W, d, w, y, h, { ...o, ends: 'lr' }));

/** Four-sided roof with an optional short ridge. */
export function hipRoof(W, w, d, y, h, { mat = 'roof', c = '#fff', eave = 0.4 } = {}) {
  const { b } = W, X = w / 2 + eave, Z = d / 2 + eave, rx = Math.max(0, w / 2 - d / 2), rz = Math.max(0, d / 2 - w / 2), t = y + h, C = mul(c, 0.8), T = mul(c, 1.1), E = y - 0.12;
  const A = [-X, E, Z], B = [X, E, Z], Cc = [X, E, -Z], D = [-X, E, -Z], f = rz ? [0, t, rz] : [rx, t, 0], g = rz ? [0, t, -rz] : [-rx, t, 0];
  if (rz) { b.tri(mat, A, B, f, C, T); b.quad(mat, B, Cc, g, f, C, T); b.tri(mat, Cc, D, g, C, T); b.quad(mat, D, A, f, g, C, T); } else { b.quad(mat, A, B, f, g, C, T); b.tri(mat, B, Cc, f, C, T); b.quad(mat, Cc, D, g, f, C, T); b.tri(mat, D, A, g, C, T); }
  b.quad(mat, D, Cc, B, A, mul(c, 0.4));
}

export function chimney(W, x, z, y0, h, { w = 0.75, d = 0.95, c = '#fff', pots = 2, smoke = false, mat = 'brick' } = {}) {
  const { b } = W;
  b.box(mat, x, y0, z, w, h, d, c, { grad: 0.8 });
  b.box(mat, x, y0 + h - 0.42, z, w + 0.18, 0.16, d + 0.18, mul(c, 0.9), { skip: '' });
  b.box(mat, x, y0 + h - 0.08, z, w + 0.24, 0.16, d + 0.24, c, { skip: '' });
  for (let i = 0; i < pots; i++) b.cyl('flat', x, y0 + h + 0.07, z + (i - (pots - 1) / 2) * 0.42, 0.14, 0.11, 0.42, 6, '#a4553a', { flat: true });
  if (smoke) W.smoke(x, y0 + h + 0.45, z);
}

export function dormer(W, x, y, z, { w = 1.5, h = 1.1, c = '#fff', plaster, timber, depth = 1.8, mat = 'roof' }) {
  const { b } = W;
  b.at(x, y, z, 0, () => {
    panel(b, 'plaster', 0, 0, w, h, plaster); windowAt(W, 0, 0.2, w - 0.5, h - 0.35, { frame: timber });
    for (const s of [-1, 1]) { b.beam('timber', s * (w / 2 - 0.07), 0, s * (w / 2 - 0.07), h, 0.14, 0.06, timber); b.at(s * w / 2, 0, -depth / 2, s * Math.PI / 2, () => b.quad('plaster', [-depth / 2, 0, 0], [depth / 2, 0, 0], [depth / 2, h, 0], [-depth / 2, h, 0], mul(plaster, 0.75))); }
    b.at(0, 0, -depth / 2 + 0.05, 0, () => gableRoofZ(W, w, depth, h, 0.75, { mat, c, over: 0.18, eave: 0.18, sag: 0, n: 1, thick: 0.08, barge: timber, gable: (gw, gh) => b.tri('plaster', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], mul(plaster, 0.9)) }));
  });
}

/** Timbered gable triangle in the current wall frame. */
export function timberGable(W, w, h, plaster, timber, rich = true, win = true) {
  const { b } = W;
  b.tri('plaster', [-w / 2, 0, 0], [w / 2, 0, 0], [0, h, 0], plaster, mul(plaster, 0.82));
  if (!rich) return;
  const X = (y) => (1 - y / h) * w / 2, y1 = h * 0.42;
  b.beam('timber', -w / 2, 0.09, w / 2, 0.09, 0.2, 0.09, timber);
  b.beam('timber', -X(y1), y1, X(y1), y1, 0.16, 0.07, timber); b.beam('timber', 0, y1, 0, h * 0.93, 0.16, 0.06, timber);
  if (win && w > 3.4 && h > 2) windowAt(W, 0, h * 0.07 + 0.1, 0.95, y1 - 0.35, { frame: timber, sill: false });
  for (const s of [-1, 1]) { b.beam('timber', s * w * 0.18, 0, s * w * 0.18, y1, 0.14, 0.06, timber); b.beam('timber', s * w * 0.44, 0.1, s * w * 0.2, y1 * 0.98, 0.13, 0.05, timber); b.beam('timber', s * X(y1) * 0.62, y1, 0, h * 0.74, 0.11, 0.05, timber); }
}

/** Shop front: open counter with goods and a cloth awning. */
function shopFront(W, x, w, y, timber) {
  const { b, r } = W, c = [['#b5402f', '#f3e2bd'], ['#2f6070', '#efe0bb'], ['#66803a', '#f1e4c2'], ['#c98a2c', '#f6ead0']][(r() * 4) | 0];
  b.quad('flat', [x - w / 2, 0.95, 0.03], [x + w / 2, 0.95, 0.03], [x + w / 2, y - 0.35, 0.03], [x - w / 2, y - 0.35, 0.03], '#2b1d14', '#3b2717');
  b.beam('timber', x - w / 2, 0.9, x - w / 2, y - 0.2, 0.14, 0.12, timber); b.beam('timber', x + w / 2, 0.9, x + w / 2, y - 0.2, 0.14, 0.12, timber);
  b.box('planks', x, 0.86, 0.32, w + 0.2, 0.09, 0.62, '#c49a68', { turn: true, skip: 'b' });
  for (const s of [-1, 1]) b.beam('timber', x + s * w * 0.42, 0.35, x + s * w * 0.42, 0.86, 0.09, 0.45, timber);
  goods(W, x, 0.95, 0.35, w - 0.2, 0.42, 6);
  awning(b, x, y - 0.32, 0.05, w + 0.5, 1.25, 0.6, c);
}
export function awning(b, x, y, z, w, d, drop, c, n = Math.round(w / 0.42)) {
  for (let i = 0; i < n; i++) {
    const x0 = x - w / 2 + w * i / n, x1 = x0 + w / n, k = c[i % 2];
    b.quad('cloth', [x0, y - drop, z + d], [x1, y - drop, z + d], [x1, y, z], [x0, y, z], k, mul(k, 0.85));
    b.quad('cloth', [x0, y - drop - 0.2, z + d + 0.01], [x1, y - drop - 0.2, z + d + 0.01], [x1, y - drop, z + d], [x0, y - drop, z + d], mul(k, 0.92), k);
  }
}
/** A spill of colourful wares on a surface. */
export function goods(W, x, y, z, w, d, n) {
  const { b, r } = W;
  for (let i = 0; i < n; i++) {
    const px = x - w / 2 + w * (i + 0.5) / n, k = r();
    if (k < 0.45) { const c = ['#c94434', '#e8a53a', '#86a441', '#d9d2a8', '#9b4a6b'][(r() * 5) | 0]; b.cyl('flat', px, y, z, 0.2, 0.24, 0.14, 7, '#9a7444'); for (let j = 0; j < 4; j++) b.blob('flat', px + (r() - 0.5) * 0.24, y + 0.18, z + (r() - 0.5) * 0.24, 0.11, 0.11, 0.11, mul(c, 0.6), c, r, 0, 5, 2); } else if (k < 0.7) b.box('flat', px, y, z, 0.32, 0.2 + r() * 0.18, d * 0.8, ['#7d3b52', '#3f6d86', '#c08b3a', '#5f7d4a', '#e2d2ab'][(r() * 5) | 0], { grad: 0.8 });
    else if (k < 0.88) b.lathe('flat', px, y, z, [[0.09, 0], [0.15, 0.12], [0.07, 0.28], [0.09, 0.32]], 7, ['#b0683f', '#5f8a83', '#d6c393'][(r() * 3) | 0]);
    else b.blob('flat', px, y + 0.12, z, 0.24, 0.14, 0.17, '#a3702c', '#f0c678', r, 0.05, 6, 4);
  }
}

/** Climbing ivy on a wall frame. */
export function ivy(W, x, y, w, h, n = 14) {
  const { b, r } = W;
  for (let i = 0; i < (W.high ? n : n / 2); i++) { const t = r(); b.blob('flat', x + (r() - 0.5) * w * (1 - t * 0.6), y + t * h, 0.05, 0.3 + r() * 0.3, 0.28 + r() * 0.3, 0.13, '#33502a', r() < 0.3 ? '#93a94c' : '#6d8a3d', r, 0.3, 6, 4); }
}

/** Ordinary town house. o.sides: which side walls are visible and get full framing ('l','r','b'). */
export function house(W, o) {
  const { b, r } = W, pick = (a) => a[(r() * a.length) | 0];
  const { w = 6, d = 10, floors = 2 + (r() < 0.6 ? 1 : 0), sides = '', gz = r() < 0.6, jetty = 0.45, ground = pick(['plaster', 'plaster', 'brick', 'stone']), shop = r() < 0.4, roofMat = 'roof', back = true, collide = true, simple = false } = o;
  const plaster = o.plaster || pick(PLASTER), timber = o.timber || pick(TIMBER), roofC = o.roofC || pick(ROOF), pattern = o.pattern || pick(['brace', 'studs', 'cross', 'herring', 'diamond']);
  const h0 = o.h0 || 2.9 + r() * 0.35, hs = [h0]; for (let i = 1; i < floors; i++) hs.push(2.65 - i * 0.08 + r() * 0.15);
  const shutters = r() < 0.4 ? pick(['#5c7f6b', '#8b4a36', '#4f6d86', '#a98444']) : null;
  let y = 0, ext = 0; const keepFlat = simple || !W.high; b.flat = keepFlat;
  const full = 'lr'.split('').filter((s) => sides.includes(s));
  for (let i = 0; i < floors; i++) {
    const h = hs[i], D = d + ext, zc = ext / 2;
    b.at(0, y, zc, 0, () => {
      wall(b, 'f', w, D, () => {
        if (i === 0) {
          const dx = o.doorX ?? (r() < 0.5 ? -1 : 1) * (w / 2 - 1.15);
          if (ground === 'plaster') framed(W, w, h, { plaster, timber, bays: Math.max(2, Math.round(w / 2)), plain: true });
          else { panel(b, ground, 0, 0, w, h, ground === 'brick' ? '#fff' : '#f4e7cf'); b.beam('timber', -w / 2, h - 0.12, w / 2, h - 0.12, 0.24, 0.12, timber); }
          if (!simple) {
            door(W, dx, 1.12, 2.05, { c: pick(['#7a4c2b', '#54693f', '#8a3f2e', '#3f5f70', '#a0713a']), frame: timber, lamp: !!o.lamp });
            const sx = dx < 0 ? 1 : -1, room = w - 2.3, cx = dx + sx * (0.95 + room / 2);
            if (shop && room > 2) shopFront(W, cx, Math.min(room - 0.4, 3.2), h, timber); else if (room > 1.2) windowAt(W, cx, 1.05, Math.min(2.2, room - 0.4), 1.2, { frame: timber, shutters: room > 3 ? shutters : null, box: r() < 0.3 });
          }
        } else framed(W, w, h, { plaster, timber, pattern, bays: Math.max(1, Math.round(w / 2)), shutters: i === 1 ? shutters : null, box: 0.12, win: 0.92 });
      });
      for (const s of ['l', 'r']) wall(b, s, w, D, (q) => { if (full.includes(s)) framed(W, q, h, { plaster, timber, pattern: i ? pattern : 'brace', win: 0.55, bays: Math.round(q / 2.6), mat: 'plaster' }); else b.quad('plaster', [-q / 2, 0, 0], [q / 2, 0, 0], [q / 2, h, 0], [-q / 2, h, 0], mul(plaster, 0.7), mul(plaster, 0.85)); });
      b.flat = true;
      if (back) wall(b, 'b', w, D, () => framed(W, w, h, { plaster: mul(plaster, 0.92), timber, bays: Math.max(2, Math.round(w / 2.8)), pattern: 'none', win: simple ? 0.8 : 0.6 }));
      else wall(b, 'b', w, D, () => b.quad('plaster', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], mul(plaster, 0.7)));
      b.flat = keepFlat;
    });
    y += h;
    if (i < floors - 1 && jetty) {
      const z0 = d / 2 + ext, j = jetty; ext += j;
      b.quad('planks', [-w / 2, y, z0], [w / 2, y, z0], [w / 2, y, z0 + j], [-w / 2, y, z0 + j].slice(), '#4a3423');
      b.box('timber', 0, y - 0.02, z0 + j + 0.02, w + 0.06, 0.3, 0.2, timber, { turn: true, skip: 'b' });
      if (!simple) for (const x of [-w / 2 + 0.14, 0, w / 2 - 0.14]) b.at(x, y, z0, Math.PI / 2, () => b.beam('timber', 0, -0.62, -j, -0.02, 0.15, 0.15, timber, -0.075));
    }
  }
  const D = d + ext, pitch = o.pitch || 0.95 + r() * 0.3;
  b.at(0, 0, ext / 2, 0, () => {
    const gab = (gw, gh, vis) => timberGable(W, gw, gh, plaster, timber, vis);
    if (gz) {
      const h = w / 2 * pitch * 1.12;
      b.at(0, 0, 0, Math.PI / 2, () => gableRoof(W, D, w, y, h, { mat: roofMat, c: roofC, over: 0.4, eave: sides.length > 1 ? 0.4 : 0.14, ends: 'lr', gable: (gw, gh) => gab(gw, gh, true), barge: timber }));
      if (r() < 0.75) chimney(W, (r() < 0.5 ? -1 : 1) * w * 0.27, -D * 0.2, y + h * 0.25, h * 0.75 + 1, { smoke: r() < 0.35 });
    } else {
      const h = Math.min(4.4, D / 2 * pitch * 0.72);
      gableRoof(W, w, D, y, h, { mat: roofMat, c: roofC, over: sides.length ? 0.25 : 0.06, eave: 0.5, ends: full.join(''), gable: gab, barge: timber });
      if (!simple && w > 4.6) { const n = w > 7 ? 2 : 1; for (let i = 0; i < n; i++) dormer(W, n > 1 ? (i - 0.5) * w * 0.5 : 0, y + h * 0.16 + (roofMat === 'thatch' ? 0.35 : 0.1), D / 2 - 1.05, { c: roofC, plaster, timber, mat: roofMat }); }
      if (r() < 0.8) chimney(W, (r() < 0.5 ? -1 : 1) * (w / 2 - 0.8), -D * 0.1, y + h * 0.6, h * 0.4 + 1.3, { smoke: r() < 0.4 });
    }
  });
  b.flat = false;
  if (collide) W.solid(0, 0, w, d, y + 2, ext + 0.3);
  return { top: y, ext };
}

/** Battlements around a w x d parapet. */
export function battlements(b, w, d, y, c = '#efe2ca', mat = 'stone', s = 0.8, h = 0.75, t = 0.4) {
  for (const [len, side] of [[w, 'f'], [w, 'b'], [d, 'l'], [d, 'r']]) wall(b, side, w, d, () => {
    const n = Math.max(2, Math.round(len / (s * 2))), st = len / n;
    b.box(mat, 0, y, -t / 2, len, 0.5, t, c, { skip: 'd' });
    for (let i = 0; i < n; i++) b.box(mat, -len / 2 + st * (i + 0.5), y + 0.5, -t / 2, st * 0.55, h, t, c, { skip: 'd' });
  });
}
export function flagPole(W, x, y, z, h, c1, c2, { len = 2.4, tall = 1.3 } = {}) {
  const { b } = W;
  b.cyl('flat', x, y, z, 0.07, 0.04, h, 5, '#6a4b30'); b.blob('flat', x, y + h, z, 0.11, 0.11, 0.11, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
  flag(b, x + 0.05, y + h - tall - 0.1, z, len, tall, c1, c2);
}
/** Waving flag, cross of c2 on c1. Material "flag" animates by uv.x (0 at the pole). */
export function flag(b, x, y, z, len, tall, c1, c2, cross = true) {
  const n = 8, yk = cross ? [0, 0.4, 0.6, 1] : [0, 0.5, 1];
  for (let i = 0; i < n; i++) for (let k = 0; k < yk.length - 1; k++) {
    const u0 = i / n, u1 = (i + 1) / n, onX = cross && (k === 1 || i === 2), taper = cross ? 1 : 1 - u0 * 0.75, tp1 = cross ? 1 : 1 - u1 * 0.75;
    const Y = (v, q) => y + tall * (0.5 + (v - 0.5) * q);
    b.quad('flag', [x + len * u0, Y(yk[k], taper), z], [x + len * u1, Y(yk[k], tp1), z], [x + len * u1, Y(yk[k + 1], tp1), z], [x + len * u0, Y(yk[k + 1], taper), z], onX || (!cross && k) ? c2 : c1, undefined, [u0, 0, u1, 1]);
  }
}
export { mul, mix, col };
