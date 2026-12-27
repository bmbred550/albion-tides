/**
 * Great works that any town can order: walls, towers, gates, quays, stone bridges, a ship on the slip. Local axes: x along the front, +z outwards.
 * Each has a model in the kits (see pack.js); without one it is built here. W.fine: drawn for Blender, with all the detail that the game leaves out.
 */
import { mul } from '../gfx/batch.js';
import { battlements, door, lantern, windowAt, wall, framed, gableRoof, flagPole } from './kit.js';
import { modelled } from './pack.js';

const N = Math.PI, P2 = N / 2, STONE = '#e6d8b8';

/* ---------------------------------------------------------------- town wall */
/** One length of wall, 9 m, 5.4 m high, wall walk on top. */
export function wallPiece(W, L = 9, c = STONE) {
  const { b } = W, H = 5.4;
  b.box('stone', 0, 0, 0, L, H, 1.6, c, { grad: 0.7, skip: 'dlr' });
  if (W.fine) for (const s of [0, N]) b.at(0, 0, 0, s, () => { // battered foot, a string course, slits to shoot from, holes of the scaffolding
    b.quad('stone', [-L / 2, 0, 1.15], [L / 2, 0, 1.15], [L / 2, 1.3, 0.8], [-L / 2, 1.3, 0.8], mul(c, 0.8), c); b.box('stone', 0, 4.35, 0.84, L, 0.2, 0.16, mul(c, 1.08), { skip: 'blr' });
    for (const x of [-2.25, 2.25]) { b.box('stone', x, 2.1, 0.8, 0.62, 1.5, 0.1, mul(c, 1.1), { skip: 'b' }); b.box('flat', x, 2.25, 0.855, 0.13, 1.2, 0.01, '#15110d', { skip: 'b' }); b.box('flat', x, 2.75, 0.855, 0.36, 0.13, 0.01, '#15110d', { skip: 'b' }); }
    for (const [x, y] of [[-3.6, 3.7], [-0.3, 3.5], [3.4, 3.8], [0.4, 1.7]]) b.box('flat', x, y, 0.8, 0.16, 0.16, 0.01, '#1d1712', { skip: 'b' });
  });
  battlements(b, L, 1.7, H, c, 'stone', 1.1, 0.9, 0.35);
}
/** A run of wall between two points. */
export function townWall(W, x0, z0, x1, z1, c = STONE) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), long = W.pack?.has('wall') ? 9 : 45, n = Math.max(1, Math.round(L / long)); let k = 0;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; W.b.at(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, a, () => { if (long === 9) W.pack.put(W.b, 'wall', { sx: L / n / 9, mirror: (k = (k * 5 + 3) % 7) > 3 }); else wallPiece(W, L / n, c); }); }
  W.b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => W.solid(0, 0, L, 1.6, 5.4)); W.plan.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: L, d: 2, rot: a, kind: 'wall' });
}
/** A round tower of the wall. */
export const drum = modelled((W, x, z, R = 3, c = STONE) => {
  const { b } = W; b.lathe('stone', x, 0, z, [[R * 1.12, 0], [R, 1.2], [R, 8], [R + 0.3, 8.4], [R + 0.3, 9.2]], 12, c); b.lathe('roof', x, 9.2, z, [[R - 0.2, 0.03], [R + 0.4, 0], [0.06, 4.2]], 12, '#e8d0c0');
  if (W.fine) { for (let i = 0; i < 14; i++) b.at(x, 0, z, i / 14 * 2 * N, () => { b.box('stone', 0, 7.75, R + 0.12, 0.34, 0.6, 0.34, mul(c, 1.08), { skip: 'b' }); if (i % 2) b.box('stone', 0, 8.55, R + 0.3, 0.5, 0.36, 0.04, '#241d16', { skip: 'b' }); }); for (const [a, y] of [[0.4, 2.6], [2.5, 2.6], [4.6, 2.6], [1.4, 5.2], [3.6, 5.2], [5.7, 5.2]]) b.at(x, 0, z, a, () => { b.box('stone', 0, y, R - 0.02, 0.56, 1.4, 0.1, mul(c, 1.1), { skip: 'b' }); b.box('flat', 0, y + 0.15, R + 0.075, 0.13, 1.1, 0.01, '#15110d', { skip: 'b' }); }); b.lathe('stone', x, 1.2, z, [[R + 0.1, 0], [R + 0.1, 0.18], [R, 0.24]], 14, mul(c, 1.08), { cap: false }); b.lathe('lead', x, 13.3, z, [[0.1, 0], [0.16, 0.2], [0.05, 0.4], [0.02, 1.1]], 7, '#a9bcc6'); }
  W.round(x, z, R * 1.12, 9);
}, (x, z, R = 3) => (R === 3 ? 'drum' : ''), (x, z) => [x, z, 0, 0]);
/** A gate with two towers, its door towards +z. */
export const townGate = modelled((W, x, z, turn, c = STONE) => {
  const { b } = W; b.at(x, 0, z, turn, () => {
    b.box('stone', 0, 0, 0, 10, 10, 4.4, c, { grad: 0.75 }); b.box('stone', 0, 9.88, 0, 10.4, 0.18, 4.8, c, { skip: '' }); battlements(b, 10.3, 4.7, 10, c);
    for (const s of [-1, 1]) { b.lathe('stone', s * 5, 0, 1.6, [[2.2, 0], [2, 1], [2, 11.6], [2.3, 12], [2.3, 12.6]], 12, c); b.lathe('roof', s * 5, 12.6, 1.6, [[1.9, 0.03], [2.4, 0], [0.06, 3.6]], 12, '#e8d0c0'); }
    if (W.fine) { for (const s of [-1, 1]) { for (const y of [3, 6.2, 9]) b.at(s * 5, 0, 1.6, s * 0.35, () => { b.box('stone', 0, y, 1.98, 0.5, 1.3, 0.1, mul(c, 1.1), { skip: 'b' }); b.box('flat', 0, y + 0.12, 2.075, 0.12, 1.05, 0.01, '#15110d', { skip: 'b' }); }); for (const y of [1, 5.3, 11.4]) b.lathe('stone', s * 5, y, 1.6, [[2.1, 0], [2.1, 0.2], [2, 0.26]], 14, mul(c, 1.08), { cap: false }); } b.box('stone', 0, 5.3, 2.24, 6, 0.24, 0.2, mul(c, 1.1), { skip: 'b' }); b.box('stone', 0, 9.6, 2.26, 6.4, 0.3, 0.24, mul(c, 1.1), { skip: 'b' }); for (let i = 0; i < 7; i++) b.box('stone', -2.7 + i * 0.9, 9.15, 2.3, 0.34, 0.5, 0.36, c, { skip: 'b' }); }
    b.at(0, 0, 2.2, 0, () => { door(W, 0, 3.4, 2.7, { arch: true, stone: true, c: '#5d3c25', lamp: false }); for (const s of [-1, 1]) lantern(W, s * 2.4, 2.7, 0.5, true, 1.2); windowAt(W, 0, 6.2, 2, 1.8, { frame: '#efe2c6' }); }); W.solid(0, 0.4, 14, 5.4, 12);
  });
}, () => 'town-gate', (x, z, turn) => [x, z, 0, turn]);

/* ---------------------------------------------------------------- the water's edge */
/** 20 m of river wall with coping stones and fenders. The water is at -3.2. */
export const quayWall = modelled((W, x, z) => {
  const { b, r } = W; b.at(x, 0, z, 0, () => {
    b.quad('stone', [-10, -6, 0], [10, -6, 0], [10, -2.6, 0], [-10, -2.6, 0], '#5f6a4c', '#8d8c6c'); b.quad('stone', [-10, -2.6, 0], [10, -2.6, 0], [10, 0, 0], [-10, 0, 0], '#8d8c6c', '#eadcbf');
    for (let i = 0; i < 10; i++) b.box('stone', -9 + i * 2, -0.16, -0.22, 1.95, 0.24, 0.9, mul('#f6e9d0', 0.9 + r() * 0.15), { skip: 'b' }); for (let i = 0; i < 4; i++) b.box('timber', -7.5 + i * 5, -4.4, 0.14, 0.32, 4.1, 0.3, '#836245');
    if (W.fine) for (const x0 of [-5, 5]) { b.box('flat', x0, -0.95, 0.03, 0.12, 0.2, 0.08, '#2d2622', { skip: '' }); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * N, d = (i + 1) / 10 * 2 * N; b.beam('flat', x0 + Math.sin(a) * 0.2, -1.1 + Math.cos(a) * 0.2, x0 + Math.sin(d) * 0.2, -1.1 + Math.cos(d) * 0.2, 0.05, 0.05, '#2d2622', 0.06); } }
  });
}, () => 'quay', (x, z) => [x, z, 0, 0]);

/* ---------------------------------------------------------------- a stone bridge, along z */
export const SPAN = 10;
/** One arch: the deck is 16 m wide, the pier with its island stands at +z. */
export const bridgeSpan = modelled((W, x, z, c = '#efe0c2') => {
  const { b } = W, w = 16, soffit = -0.75, water = -3.2, R = (SPAN - 4) / 2, rise = -water + soffit, k = W.fine ? 15 : 10;
  b.at(x, 0, z, 0, () => {
    b.quad('cobble', [-w / 2, 0.02, SPAN / 2], [w / 2, 0.02, SPAN / 2], [w / 2, 0.02, -SPAN / 2], [-w / 2, 0.02, -SPAN / 2], '#fff');
    for (const s of [-1, 1]) b.at(s * w / 2, 0, 0, s * P2, () => {
      const at = (g, q = 0) => [Math.cos(g) * (R + q), water + Math.sin(g) * (rise + q), 0];
      for (let i = 0; i < k; i++) {
        const g = N - i / k * N, h = N - (i + 1) / k * N, A = at(g), D = at(h); b.quad('stone', A, D, [D[0], 0, 0], [A[0], 0, 0], mul(c, 0.85), c); b.quad('stone', [A[0], A[1], -w / 2], [D[0], D[1], -w / 2], D, A, mul(c, 0.42));
        if (W.fine) { const u = at(g - 0.012, 0.2), v = at(h + 0.012, 0.2); b.beam('stone', u[0], u[1], v[0], v[1], 0.44, i === (k - 1) / 2 ? 0.2 : 0.13 + (i % 2) * 0.03, mul('#fff5e0', 0.92 + (i * 7 % 5) * 0.03)); } else b.beam('stone', A[0], A[1] + 0.12, D[0], D[1] + 0.12, 0.34, 0.12, '#fff5e0');
      }
      for (const e of [-1, 1]) b.quad('stone', e < 0 ? [-SPAN / 2, -6, 0] : [R, -6, 0], e < 0 ? [-R, -6, 0] : [SPAN / 2, -6, 0], e < 0 ? [-R, 0, 0] : [SPAN / 2, 0, 0], e < 0 ? [-SPAN / 2, 0, 0] : [R, 0, 0], '#6f7455', c);
      b.box('stone', 0, -0.05, 0.05, SPAN, 0.2, 0.3, '#fff5e0', { skip: '' }); if (W.fine) for (let i = 0; i < 12; i++) b.box('stone', -SPAN / 2 + (i + 0.5) * SPAN / 12, -0.3, 0.12, 0.26, 0.26, 0.26, c, { skip: 'b' });
    });
    // the island round the pier: piles driven side by side, rubble within
    b.at(0, water - 2.4, SPAN / 2, 0, () => {
      const l = w / 2 + 3.5, h = 3.1, pts = [[-l, 0], [-w / 2, 2.6], [w / 2, 2.6], [l, 0], [w / 2, -2.6], [-w / 2, -2.6]];
      for (let i = 0; i < 6; i++) { const p = pts[i], q = pts[(i + 1) % 6]; b.quad('timber', [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], '#4f4a35', '#8f7a56'); if (W.fine) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 0.62); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, y = h - 0.1 + ((j * 37 + i * 11) % 10) * 0.045; b.lathe('timber', p[0] + (q[0] - p[0]) * t, 0, p[1] + (q[1] - p[1]) * t, [[0.27, 0], [0.26, y]], 7, (j % 3 ? '#8a7656' : '#75654a')); } } }
      b.quad('dirt', [-w / 2, h, 2.6], [w / 2, h, 2.6], [w / 2, h, -2.6], [-w / 2, h, -2.6], '#d8cba8'); b.tri('dirt', [w / 2, h, 2.6], [l, h, 0], [w / 2, h, -2.6], '#d8cba8'); b.tri('dirt', [-w / 2, h, -2.6], [-l, h, 0], [-w / 2, h, 2.6], '#d8cba8');
      if (W.fine) for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x0 = s * (w / 2 + 0.3 + (i * 0.37 % 2.4)), z0 = ((i * 0.83) % 2.6) - 1.3, q = 0.18 + (i * 0.13 % 0.2); if (Math.abs(z0) < 2.2 * (1 - (Math.abs(x0) - w / 2) / 3.5)) b.blob('stone', x0, h + 0.08, z0, q * 1.3, q, q, mul(c, 0.7), mul(c, 0.95), W.r, 0.25, 6, 4); }
    });
  });
}, () => 'bridge-span', (x, z) => [x, z, 0, 0]);
/** A house that stands across the roadway, on two walls. */
export const overHouse = modelled((W, x, z, c = '#efe0c2') => {
  const { b } = W; b.at(x, 0, z, 0, () => {
    b.at(0, 4.6, 0, 0, () => { for (const s of 'fb') wall(b, s, 7.4, 3.4, () => framed(W, 7.4, 2.9, { plaster: '#f7dfae', timber: '#4b3526', bays: 4, pattern: 'diamond' })); b.quad('planks', [-3.7, 0, -1.7], [3.7, 0, -1.7], [3.7, 0, 1.7], [-3.7, 0, 1.7], '#5a4029'); gableRoof(W, 7.4, 3.4, 2.9, 2, { eave: 0.4 }); });
    if (W.fine) for (const q of [-1.25, 0, 1.25]) b.box('timber', 0, 4.28, q, 6.6, 0.32, 0.3, '#5a4029', { skip: 'lr', turn: true });
    for (const s of [-1, 1]) b.box('stone', s * 3.5, 0, 0, 0.6, 4.6, 3.2, c, { skip: 'd' }); W.solid(-3.5, 0, 0.6, 3.2, 8, 0, false); W.solid(3.5, 0, 0.6, 3.2, 8, 0, false);
  });
}, () => 'bridge-house', (x, z) => [x, z, 0, 0]);
/** The great gate on the bridge, shut, seen from -z. */
export const bridgeGate = modelled((W, x, z, c = '#efe0c2') => {
  const { b } = W; b.at(x, 0, z, 0, () => {
    b.box('stone', 0, 0, 0, 15, 11, 6, c, { grad: 0.75 }); b.box('stone', 0, 10.88, 0, 15.4, 0.18, 6.4, c, { skip: '' }); battlements(b, 15.3, 6.3, 11, c);
    for (const s of [-1, 1]) { b.lathe('stone', s * 7, 0, -3, [[1.9, 0], [1.7, 1], [1.7, 13], [2, 13.3], [2, 13.9]], 12, c); b.lathe('lead', s * 7, 13.9, -3, [[1.6, 0.03], [2.1, 0], [0.06, 3.4]], 12, '#a9bcc6'); if (W.fine) { for (const y of [1, 5.1, 9.2, 12.6]) b.lathe('stone', s * 7, y, -3, [[1.8, 0], [1.8, 0.2], [1.7, 0.26]], 14, mul(c, 1.08), { cap: false }); for (const y of [2.6, 6.4, 10.2]) b.at(s * 7, 0, -3, N - s * 0.3, () => { b.box('stone', 0, y, 1.68, 0.5, 1.4, 0.1, mul(c, 1.1), { skip: 'b' }); b.box('flat', 0, y + 0.14, 1.775, 0.12, 1.12, 0.01, '#15110d', { skip: 'b' }); }); } }
    b.at(0, 0, -3, N, () => {
      door(W, 0, 3.6, 2.9, { arch: true, stone: true, c: '#5d3c25', lamp: false, z: 0.05 }); lantern(W, -3, 2.8, 0.5, true, 1.3); lantern(W, 3, 2.8, 0.5, true, 1.3); b.box('flat', 0, 6, 0.06, 1.6, 1.9, 0.1, '#b3272d', { skip: 'b' }); b.box('flat', 0, 6, 0.1, 0.4, 1.9, 0.1, '#f7f0e0', { skip: 'b' }); b.box('flat', 0, 6.8, 0.09, 1.6, 0.4, 0.1, '#f7f0e0', { skip: 'b' });
      if (W.fine) { for (const x0 of [-3.4, 3.4]) windowAt(W, x0, 6, 1.1, 1.9, { frame: '#efe2c6' }); b.box('stone', 0, 5.2, 0.06, 10.4, 0.24, 0.2, mul(c, 1.1), { skip: 'b' }); b.box('stone', 0, 5.8, 0.03, 2.1, 0.16, 0.24, mul(c, 1.1), { skip: 'b' }); b.box('stone', 0, 7.95, 0.03, 2.1, 0.16, 0.24, mul(c, 1.1), { skip: 'b' }); for (let i = 0; i < 11; i++) b.box('stone', -4.8 + i * 0.96, 10.45, 0.12, 0.36, 0.55, 0.36, c, { skip: 'b' }); }
    }); flagPole(W, 0, 11, 0, 6, '#f7f0e0', '#b3272d', { len: 3, tall: 1.9 }); W.solid(0, 0, 16, 7, 12);
  });
}, () => 'bridge-gate', (x, z) => [x, z, 0, 0]);

/* ---------------------------------------------------------------- a ship on the slip */
/** A hull in frame, 21 m, bow towards +z, planked up to the turn of the bilge, with staging on both sides. */
export const slipway = modelled((W, x, z, turn = 0) => {
  const { b } = W, L = 21, B = 3.6, n = W.fine ? 26 : 13, m = W.fine ? 9 : 4, rib = '#c99a63', keel = '#8d6238';
  b.at(x, 0, z, turn, () => {
    b.box('timber', 0, 0.9, 0, 0.5, 0.5, L, keel, { skip: '' }); for (let i = 0; i < 6; i++) b.box('timber', 0, 0, -L / 2 + 2 + i * 3.4, 1.3, 0.9, 0.5, '#7a5535');
    const half = (t) => B * Math.pow(Math.sin(N * (0.14 + t * 0.8)), 0.55), five = (t) => { const w = half(t); return [[0.2, 1.2], [w * 0.55, 1.5], [w * 0.92, 2.5], [w, 3.9], [w * 0.94, 5.4 + (2 * t - 1) ** 2 * 0.8]]; };
    // the five points of a frame, or a smooth curve through them
    const pr = (t) => { const p = five(t); if (!W.fine) return p; const out = []; for (let i = 0; i <= m; i++) { const u = i / m * 4, k = Math.min(3, Math.floor(u)), f = u - k, q = (j) => p[Math.max(0, Math.min(4, j))], h = (d) => 0.5 * (2 * q(k)[d] + (q(k + 1)[d] - q(k - 1)[d]) * f + (2 * q(k - 1)[d] - 5 * q(k)[d] + 4 * q(k + 1)[d] - q(k + 2)[d]) * f * f + (3 * q(k)[d] - q(k - 1)[d] - 3 * q(k + 1)[d] + q(k + 2)[d]) * f ** 3); out.push([Math.max(0.15, h(0)), h(1)]); } return out; }, at = (t) => -L / 2 + 0.8 + (L - 1.6) * t;
    for (let i = 0; i <= n; i++) { const p = pr(i / n); b.at(0, 0, at(i / n), 0, () => { for (let k = 0; k < m; k++) for (const s of [-1, 1]) { const a = p[k], e = p[k + 1], wd = W.fine ? 0.27 - k * 0.012 : 0.3; b.beam('timber', s * a[0], a[1], s * e[0], e[1], wd, 0.26, rib, -0.13); b.at(0, 0, 0, N, () => b.beam('timber', -s * a[0], a[1], -s * e[0], e[1], wd, 0.13, rib, 0)); } }); }
    if (W.fine) { // strakes one by one, some still missing; beams for the deck; ribbands that hold the frames
      const on = (t, u) => { const p = pr(t), k = Math.min(m - 1, Math.floor(u * m)), f = u * m - k; return [p[k][0] + (p[k + 1][0] - p[k][0]) * f + 0.17, p[k][1] + (p[k + 1][1] - p[k][1]) * f, at(t)]; };
      const strake = (u0, u1, t0, t1, c) => { const q = Math.max(1, Math.round((t1 - t0) * n)); for (let i = 0; i < q; i++) for (const s of [-1, 1]) { const a = t0 + (t1 - t0) * i / q, d = t0 + (t1 - t0) * (i + 1) / q, P = (t, u, o = 0) => { const v = on(t, u); return [s * (v[0] + o), v[1], v[2]]; }, F = [P(d, u0, 0.07), P(a, u0, 0.07), P(a, u1, 0.07), P(d, u1, 0.07)], I = [P(a, u0), P(d, u0), P(d, u1), P(a, u1)], T = [P(d, u1, 0.07), P(a, u1, 0.07), P(a, u1), P(d, u1)]; for (const [Q, k] of [[F, 1], [I, 0.5], [T, 1.1]]) b.quad('planks', ...(s > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]), mul(c, k)); } };
      for (let i = 0; i < 9; i++) { const u = 0.015 + i * 0.058, c = mul('#d8ad78', 0.9 + (i * 5 % 4) * 0.06); if (i === 7) strake(u, u + 0.054, 0.02, 0.62, c); else if (i === 8) strake(u, u + 0.054, 0.02, 0.36, c); else strake(u, u + 0.054, 0.02, 0.98, c); }
      strake(0.76, 0.81, 0.02, 0.98, '#a87443'); strake(0.93, 0.975, 0.02, 0.98, '#a87443');
      for (let i = 2; i < n - 1; i += 2) { const p = on(i / n, 0.74); b.box('timber', 0, p[1], p[2], p[0] * 2 - 0.5, 0.24, 0.24, '#b98a56', { skip: 'lr', turn: true }); } b.box('timber', 0, 1.42, 0, 0.42, 0.3, L - 3, '#a87a4a', { skip: '' });
    } else for (let i = 0; i < n; i++) { const p = pr(i / n), q = pr((i + 1) / n), z0 = at(i / n), z1 = at((i + 1) / n); for (const s of [-1, 1]) for (const k of [0, 1, 3]) { const A = [s * (p[k][0] + 0.17), p[k][1], z0], C = [s * (q[k][0] + 0.17), q[k][1], z1], D = [s * (q[k + 1][0] + 0.17), k === 3 ? q[k][1] + 0.7 : q[k + 1][1], z1], E = [s * (p[k + 1][0] + 0.17), k === 3 ? p[k][1] + 0.7 : p[k + 1][1], z0], c = k === 3 ? '#a87443' : '#d8ad78'; if (s > 0) { b.quad('planks', C, A, E, D, c); b.quad('planks', A, C, D, E, mul(c, 0.5)); } else { b.quad('planks', A, C, D, E, c); b.quad('planks', C, A, E, D, mul(c, 0.5)); } } }
    if (W.fine) { let p = [1.15, L / 2 - 1]; for (let i = 1; i <= 7; i++) { const t = i / 7, q = [1.15 + 5.9 * t ** 1.25, L / 2 - 1 + 2.4 * Math.sin(t * P2)]; const k = 0.12 / Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) * k, (q[1] - p[1]) * k]; b.pole('timber', [0, p[0] - d[0], p[1] - d[1]], [0, q[0] + d[0], q[1] + d[1]], 0.26, 0.26, 8, keel); p = q; } } else b.pole('timber', [0, 1.2, L / 2 - 0.6], [0, 6.8, L / 2 + 1.4], 0.26, 0.2, 6, keel);
    b.pole('timber', [0, 1.2, -L / 2 + 0.8], [0, 6.4, -L / 2 - 0.4], 0.26, 0.24, 6, keel);
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const q = -8 + i * 4; b.pole('timber', [s * 4.3, 0, q], [s * 4.3, 6.4, q], 0.1, 0.09, 5, '#a87a4a'); b.pole('timber', [s * 4.3, 0, q + 0.6], [s * 3.2, 3.2, q], 0.11, 0.09, 5, '#8a6238'); if (W.fine) b.pole('timber', [s * 4.4, 3.62, q], [s * 3.5, 3.62, q], 0.07, 0.07, 5, '#a87a4a'); } if (W.fine) for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) b.box('planks', s * (3.85 + i * 0.27), 3.7 + (k % 2) * 0.03, -6.4 + k * 4.25, 0.25, 0.06, 4.4, mul('#cda36f', 0.88 + ((i * 3 + k * 5) % 6) * 0.04), { skip: '' }); else b.box('planks', s * 4.05, 3.7, 0, 0.75, 0.08, 17, '#cda36f', { skip: '' }); b.pole('timber', [s * 4.3, 4.7, -8.2], [s * 4.3, 4.7, 8.2], 0.05, 0.05, 4, '#a87a4a'); }
    b.at(-4.5, 0, 8.6, 0, () => { b.pole('timber', [-0.25, 0, 1.4], [-0.25, 3.8, 0], 0.05, 0.05, 4, '#a87a4a'); b.pole('timber', [0.25, 0, 1.4], [0.25, 3.8, 0], 0.05, 0.05, 4, '#a87a4a'); for (let i = 1; i < 9; i++) b.pole('timber', [-0.25, i * 0.42, 1.4 - i * 0.155], [0.25, i * 0.42, 1.4 - i * 0.155], 0.03, 0.03, 4, '#a87a4a'); });
    W.solid(0, 0, 9, 23, 6);
  });
}, () => 'slipway', (x, z, turn = 0) => [x, z, 0, turn]);
