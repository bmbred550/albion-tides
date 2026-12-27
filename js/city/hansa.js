/**
 * Building bricks for the towns of the Baltic: brick gables with steps, pointed niches and pale bands, tall churches, round towers with
 * cone roofs, town walls, gates and wharves. One town is one file that calls begin(), builds, and hands its streets to plan().
 * The frame is that of London (town.js): x east, z south, metres, the harbour beyond z = 60. ry 0 looks south, to the water.
 */
import * as THREE from 'three';
import { Batch, mul } from '../gfx/batch.js';
import { rng, canvas, toTexture } from '../gfx/textures.js';
import { createWorks, house, gableRoof, gableRoofZ, hipRoof, lampPost, door, wall, panel, windowAt, chimney, awning, goods, battlements, flagPole } from './kit.js';
import { styled } from './styles.js';
import { sign } from './landmarks.js';
import { AREA, QUAY } from './town.js';
import * as K from './props.js';

export const P2 = Math.PI / 2, N = Math.PI;
export const pick = (r, a) => a[(r() * a.length) | 0];
export const TAR = '#4a3b30', PALE = '#f4e8cd', COPPER = '#8fc4b0', LEAD = '#9fb0b4', IRON = '#2b2723';
export const RED = ['#f2c0a8', '#e2ad98', '#f6cdb2', '#d6a590', '#ecb8a2'], CLAY = ['#f0cdbb', '#e2bba8', '#d8b09c', '#ecc6b2', '#c9a592'];

/** Clear of everything solid by q metres. */
export const free = (W, x, z, q) => !W.solids.some((s) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z; return s.r ? Math.hypot(dx, dz) < s.r + q : Math.abs(dx * c - dz * n) < s.hw + q && Math.abs(dx * n + dz * c) < s.hd + q; });

/** A pointed window or, with no glass, a pale blind niche. In a wall frame. */
export function lancet(b, x, y, w, h, glass = true) {
  if (glass) { b.quad('gothic', [x - w / 2, y, 0.05], [x + w / 2, y, 0.05], [x + w / 2, y + h, 0.05], [x - w / 2, y + h, 0.05], '#e8eef0', '#fff', [0, 0, 1, 1]); return; }
  const t = y + h - w * 0.8; b.quad('plaster', [x - w / 2, y, 0.04], [x + w / 2, y, 0.04], [x + w / 2, t, 0.04], [x - w / 2, t, 0.04], '#e6d8ba', '#fbf1da'); b.tri('plaster', [x - w / 2, t, 0.04], [x + w / 2, t, 0.04], [x, y + h, 0.04], '#fbf1da');
}
/** A gable on the front wall, foot at y, for a roof of height rh. style: 'steps' | 'niche' (steps with blind arches) | 'curve' | 'plain'. In a wall frame. */
export function gable(W, w, y, rh, c, style = 'steps', trim = PALE, mat = 'brick') {
  const { b } = W;
  if (style === 'plain' || style === 'curve') {
    b.tri('plaster', [-w / 2, y, 0.02], [w / 2, y, 0.02], [0, y + rh, 0.02], c, mul(c, 1.04)); windowAt(W, 0, y + rh * 0.18, 0.9, 1, { frame: trim });
    if (style === 'curve') { for (const s of [-1, 1]) { b.box('stone', s * w * 0.36, y, -0.15, w * 0.28, rh * 0.36, 0.4, c, { skip: '' }); b.blob('stone', s * w * 0.42, y + rh * 0.36, -0.15, 0.3, 0.3, 0.24, trim, trim, W.r, 0, 8, 5); } b.box('stone', 0, y + rh * 0.36, -0.15, w * 0.5, rh * 0.4, 0.4, c, { skip: '' }); b.box('stone', 0, y + rh * 0.76, -0.12, w * 0.58, 0.18, 0.5, trim, { skip: '' }); b.tri('stone', [-w * 0.26, y + rh * 0.8, 0.12], [w * 0.26, y + rh * 0.8, 0.12], [0, y + rh * 1.1, 0.12], trim); windowAt(W, 0, y + rh * 0.42, 0.9, 1.1, { frame: trim, z: 0.09 }); }
    else for (const s of [-1, 1]) b.beam('stone', s * (w / 2 + 0.1), y - 0.1, 0, y + rh + 0.1, 0.28, 0.16, trim, 0.02);
    return;
  }
  const n = style === 'niche' ? 7 : Math.max(4, Math.round(w / 1.1)), odd = style === 'niche', step = (rh + 0.8) / (odd ? 4 : n);
  if (odd) { for (let i = 0; i < n; i++) { const k = 3 - Math.abs(i - 3), q = w / n, X = -w / 2 + q * (i + 0.5), h = step * (k + 1) - 0.25; b.box(mat, X, y, -0.2, q * 0.8, h, 0.5, i % 2 ? c : mul(c, 1.06), { skip: 'd' }); b.box(mat, X, y, -0.28, q * 1.01, h - 0.5, 0.36, mul(c, 0.92), { skip: 'd' }); b.at(0, 0, 0.05, 0, () => { for (let j = 0; j <= k; j++) lancet(b, X, y + 0.25 + j * step, q * 0.5, step * 0.74, false); }); b.box('stone', X, y + h, -0.2, q * 0.94, 0.14, 0.62, trim, { skip: '' }); } return; }
  for (let i = 0; i < n; i++) { const q = Math.max(0.9, w * (1 - i / n) + 0.12), Y = y + i * step; b.box(mat, 0, Y, -0.18, q, step + 0.02, 0.42, i % 2 ? c : mul(c, 1.05), { skip: 'd' }); const nx = i === n - 1 ? 0 : Math.max(0.9, w * (1 - (i + 1) / n) + 0.12), s = (q - nx) / 2; if (nx) for (const e of [-1, 1]) b.box('stone', e * (q / 2 - s / 2), Y + step, -0.18, s + 0.12, 0.13, 0.54, trim, { skip: '' }); else b.box('stone', 0, Y + step, -0.18, q + 0.14, 0.15, 0.54, trim, { skip: '' }); }
  windowAt(W, 0, y + rh * 0.2, 1, 1.2, { frame: trim, z: 0.06 });
}
/** A merchant's house with its gable to the street: a high ground floor for living in, and stores under the roof. */
export function gabled(W, { w, d, floors = 2, c, tile, style = 'steps', sides = '', shop = false, collide = true, doorX, stoop = false, lamp = true, hoist = true, mat: stuff }) {
  const { b, r } = W, face = c || pick(r, RED), mat = stuff || (style === 'plain' || style === 'curve' ? 'plaster' : 'brick'), trim = mat !== 'plaster' ? PALE : '#e6d9bc', roof = tile || pick(r, CLAY), h0 = 3.9, h1 = 2.8, h = h0 + h1 * (floors - 1), rh = w * 0.8, dx = doorX ?? (r() < 0.5 ? -1 : 1) * (w / 2 - 1.25), sh = pick(r, ['#2f5a4a', '#7a2f2a', '#2f4f6b', '#8a6a2c']);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => panel(b, mat, 0, 0, q, h, s === 'f' ? face : mul(face, 0.95), 0.72, 0.94));
  wall(b, 'f', w, d, () => {
    b.box('stone', 0, 0, 0.04, w, 0.55, 0.08, '#cfc3ac', { skip: 'bd' }); if (mat === 'brick') for (let f = 1; f <= floors; f++) b.box('stone', 0, h0 + h1 * (f - 1) - 0.12, 0.05, w, 0.16, 0.1, trim, { skip: 'b' });
    door(W, dx, 1.2, 2.4, { c: sh, stone: true, arch: mat === 'brick', steps: stoop ? 4 : 1, lamp: lamp && r() < 0.5 });
    const x = -Math.sign(dx) * 1.05, q = w - 2.7;
    if (shop) { windowAt(W, x, 1.05, q, 1.8, { frame: trim, z: 0.05 }); b.box('planks', x, 0.85, 0.4, q + 0.1, 0.09, 0.8, '#c49a68', { skip: '', turn: true }); goods(W, x, 0.94, 0.42, q - 0.2, 0.5, 5); awning(b, x, 3.1, 0.05, q + 0.3, 1.25, 0.6, pick(r, [['#b5402f', '#f3e2bd'], ['#2f6070', '#efe0bb'], ['#c98a2c', '#f6ead0']])); if (collide) W.solid(x, 0.4, q, 0.8, 1); } else windowAt(W, x, 1.2 + (stoop ? 0.5 : 0), Math.min(2.4, q), 1.9, { frame: trim, shutters: q > 2.6 ? sh : null });
    for (let f = 1; f < floors; f++) { const n = Math.max(2, Math.round(w / 1.9)); for (let i = 0; i < n; i++) windowAt(W, -w / 2 + w * (i + 0.5) / n, h0 + h1 * (f - 1) + 0.55, Math.min(1.1, w / n - 0.5), 1.6, { frame: trim }); }
    gable(W, w, h, rh, face, style, trim, mat === 'stone' ? 'stone' : 'brick'); if (hoist && r() < 0.4) { b.box('timber', 0, h + rh * 0.6, 0.7, 0.2, 0.22, 1.6, TAR, { skip: '' }); b.pole('flat', [0, h + rh * 0.6, 1.35], [0, h + rh * 0.6 - 1.4, 1.35], 0.02, 0.02, 3, '#3a2c1d'); }
    if (stoop) { b.box('stone', -Math.sign(dx) * 0.9, 0, 1.1, w - 2.6, 0.7, 1.9, '#e0d3b8', { skip: 'b' }); if (collide) W.solid(-Math.sign(dx) * 0.9, 1.1, w - 2.6, 1.9, 0.9); for (const e of [-1, 1]) b.blob('stone', dx + e * 1, 1.2, 1.7, 0.28, 0.28, 0.28, '#cfc3ac', '#f4e8cd', r, 0, 8, 6); }
  });
  wall(b, 'b', w, d, () => b.tri(mat, [-w / 2, h, 0], [w / 2, h, 0], [0, h + rh, 0], mul(face, 0.9))); b.at(0, 0, -0.2, 0, () => gableRoofZ(W, w, d - 0.4, h, rh, { c: roof, over: 0, eave: 0.12, sag: 0, barge: TAR, n: 1, gable: () => {} }));
  for (const s of sides) wall(b, s, w, d, (q) => { for (let f = 0; f < floors; f++) for (const x of [-q * 0.26, q * 0.18]) if (r() < 0.75) windowAt(W, x, (f ? h0 + h1 * (f - 1) : 0.7) + 0.6, 0.85, 1.35, { frame: trim }); });
  chimney(W, (r() < 0.5 ? -1 : 1) * w * 0.22, -d * 0.25, h + rh * 0.4, rh * 0.75 + 0.5, { w: 0.6, d: 0.8, c: mul(face, 1.1), pots: 1, smoke: r() < 0.25 }); if (collide) W.solid(0, 0, w, d, h + 3, 0.5); return { dx, c: face, roof, shop };
}
/** A house of a row: where the town has the Hanseatic kit, a model takes the place of stepped and niched gables, and of half the curved ones, in brick red. */
function brickHouse(W, o) {
  const [x, , z] = W.world(0, 0, 0), odd = Math.abs(Math.round(x * 7 + z * 13)), model = !o.mat && (o.style === 'steps' || o.style === 'niche' || (o.style === 'curve' && odd % 2)); if (!model) return gabled(W, o);
  return styled(W, 'hanse', o, () => ({ ...gabled(W, o), ...(W.pack ? { c: RED[odd % RED.length] } : {}) }));
}
/** A tower with a cone. mat 'stone' or 'brick'. open: nothing on top. */
export function tower(W, x, z, R, h, { c = '#efe2c8', mat = 'stone', roof = '#c08c78', tall = 1.7, bands = 1, open = false, square = false, solid = true } = {}) {
  const { b, high } = W; b.at(x, 0, z, 0, () => {
    if (square) { for (const s of 'fbrl') wall(b, s, R * 2, R * 2, (q) => { panel(b, mat, 0, 0, q, h, c, 0.7, 0.95); for (const y of [h * 0.35, h * 0.68]) b.quad('flat', [-0.22, y, 0.04], [0.22, y, 0.04], [0.22, y + 1.1, 0.04], [-0.22, y + 1.1, 0.04], '#241a14', '#3a2c20'); }); if (open) battlements(b, R * 2, R * 2, h, c, mat); else hipRoof(W, R * 2, R * 2, h, R * tall * 1.2, { c: roof, eave: 0.3 }); }
    else {
      b.lathe(mat, 0, 0, 0, [[R * 1.06, 0], [R, h * 0.3], [R, h]], high ? 18 : 12, c, { cap: false }); for (let i = 1; i <= bands; i++) b.lathe('stone', 0, h * i / (bands + 1), 0, [[R + 0.1, 0], [R + 0.1, 0.3]], high ? 18 : 12, PALE, { cap: false }); b.lathe('stone', 0, h - 0.1, 0, [[R + 0.22, 0], [R + 0.22, 0.4]], high ? 18 : 12, PALE, { cap: true });
      for (let i = 0; i < 6; i++) b.at(0, h * (0.35 + (i % 2) * 0.33), 0, i * 1.047, () => b.quad('flat', [-0.2, 0, R + 0.05], [0.2, 0, R + 0.05], [0.2, 1, R + 0.05], [-0.2, 1, R + 0.05], '#241a14', '#3a2c20')); if (!open) { b.lathe('roof', 0, h + 0.25, 0, [[R + 0.45, 0], [R * 0.5, R * tall * 0.52], [0.05, R * tall]], high ? 18 : 12, roof); b.blob('flat', 0, h + 0.3 + R * tall, 0, 0.16, 0.3, 0.16, '#c99a35', '#ffe28d', W.r, 0, 6, 4); }
    } if (solid) W.solid(0, 0, R * 1.9, R * 1.9, h + 4);
  }); W.plan.push({ x, z, w: R * 2, d: R * 2, rot: 0, kind: 'tower', R });
}
/** A run of town wall with a walk along its top. */
export function rampart(W, x0, z0, x1, z1, h, { c = '#efe2c8', mat = 'stone', t = 1.6, merlons = true, plan = true } = {}) {
  const { b } = W, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.ceil(L / 40);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, l = L / n; b.at(x0 + (x1 - x0) * k, 0, z0 + (z1 - z0) * k, a, () => { b.box(mat, 0, 0, 0, l + 0.05, h, t, c, { grad: 0.72 }); if (merlons) for (let j = 0; j < Math.round(l / 1.9); j++) for (const s of [-1, 1]) b.box(mat, -l / 2 + 0.95 + j * 1.9, h, s * (t / 2 - 0.2), 1.05, 0.8, 0.4, c, { skip: 'd' }); W.solid(0, 0, l, t, h + 0.6); }); }
  if (plan) W.plan.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: L, d: t, rot: a, kind: 'wall' });
}
/** A square spire of lead or copper, sharp as a needle. */
export function needle(b, x, y, z, R, h, c = COPPER) { b.lathe('lead', x, y, z, [[R * 1.12, 0], [R * 0.82, h * 0.1], [0.05, h]], 8, c, { flat: true }); b.blob('flat', x, y + h, z, 0.26, 0.26, 0.26, '#c99a35', '#ffe28d', () => 0.5, 0, 6, 4); b.box('flat', x, y + h, z, 0.08, 1.6, 0.08, '#c99a35', { skip: '' }); b.box('flat', x, y + h + 0.95, z, 0.7, 0.08, 0.08, '#c99a35', { skip: '' }); }
/**
 * A gothic church of brick or stone, front +z. towers: 1 or 2 on the front. top: 'needle' | 'bulb' | 'saddle' | 'none'.
 * w x d is the nave; the towers stand on the front end of it, so the door is at d/2.
 */
export function minster(W, { w, d, h = 12, th = 28, T = 7, towers = 1, top = 'needle', spire = 22, c = '#cf9a86', mat = 'brick', roof = '#c08c78', spireC = COPPER, doorC = '#4a3a30', pitch = 0.9, roofless = false }) {
  const { b, r } = W, zf = d / 2 - T / 2, zn = -T / 2 + 0.2, dn = d - T;
  for (const s of 'fbrl') b.at(0, 0, zn, 0, () => wall(b, s, w, dn, (q) => { panel(b, mat, 0, 0, q, h, c, 0.7, 0.92); b.box('stone', 0, 0, 0.06, q, 0.8, 0.12, '#cfc3ac', { skip: 'bd' }); if (s === 'l' || s === 'r') { const n = Math.max(3, Math.round(q / 5.2)); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n; if (roofless) b.quad('flat', [x - 1, 2.6, 0.05], [x + 1, 2.6, 0.05], [x + 1, h * 0.72, 0.05], [x - 1, h * 0.72, 0.05], '#8fb2c4', '#b9d0d8'); else lancet(b, x, 2.6, 2.3, h * 0.68); if (i) b.box(mat, x - q / n / 2, 0, 0.5, 0.95, h - 1, 1, mul(c, 0.95), { skip: 'b' }); } } if (s === 'b') lancet(b, 0, 2.6, 3, h * 0.72); }));
  if (!roofless) b.at(0, 0, zn, 0, () => gableRoofZ(W, w, dn, h, w * pitch, { c: roof, over: 0.1, eave: 0.4, sag: 0, barge: PALE, n: 2, gable: (gw, gh) => b.tri(mat, [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }));
  else for (let i = 0; i < 9; i++) b.box(mat, pick(r, [-1, 1]) * (w / 2 - 0.4), h - 0.1, zn - dn / 2 + dn * (i + 0.5) / 9, 0.8, 0.5 + r() * 2.2, 1.6 + r() * 1.4, c, { skip: 'd' });
  const at = towers === 2 ? [-(w / 2 - T / 2 + 0.6), w / 2 - T / 2 + 0.6] : [0];
  for (const x of at) b.at(x, 0, zf, 0, () => {
    for (const s of 'fbrl') wall(b, s, T, T, (q) => { panel(b, mat, 0, 0, q, th, c, 0.72, 0.98); for (const k of [0.3, 0.62, 0.98]) b.box('stone', 0, th * k, 0.08, q + 0.2, 0.3, 0.2, PALE, { skip: 'b' }); if (s !== 'b') for (const k of [0.34, 0.67]) for (const e of [-1, 1]) lancet(b, e * q * 0.22, th * k + 0.6, q * 0.26, th * 0.22, k > 0.6); });
    if (top === 'needle') { for (const s of 'fblr') wall(b, s, T, T, (q) => b.tri(mat, [-q / 2, th, 0.02], [q / 2, th, 0.02], [0, th + T * 0.8, 0.02], c)); needle(b, 0, th, 0, T * 0.62, spire, spireC); }
    if (top === 'bulb') { b.lathe('stone', 0, th, 0, [[T * 0.44, 0], [T * 0.42, 3.4], [T * 0.5, 3.7]], 8, '#f0e2c4', { flat: true }); b.lathe('lead', 0, th + 3.7, 0, [[T * 0.48, 0], [T * 0.56, 1.2], [T * 0.4, 2.8], [T * 0.16, 4], [T * 0.14, 5.4], [T * 0.2, 6.2], [0.06, spire]], 8, spireC, { flat: true }); }
    if (top === 'saddle') b.at(0, 0, 0, 0, () => gableRoof(W, T, T, th, T * 0.9, { c: roof, over: 0, eave: 0.2, sag: 0, n: 1, barge: PALE, gable: (gw, gh) => b.tri(mat, [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }));
    if (top === 'none') for (let i = 0; i < 6; i++) b.box(mat, (i % 3 - 1) * T * 0.33, th - 0.1, (i > 2 ? 1 : -1) * T * 0.42, T * 0.3, 0.5 + r() * 2, 0.9, c, { skip: 'd' });
    W.solid(0, 0, T, T, th, 0.3);
  });
  b.at(0, 0, d / 2, 0, () => door(W, 0, 2.6, 3.4, { arch: true, stone: true, c: doorC, steps: 1, z: towers === 2 ? 0.06 : 0.02 })); if (towers === 2) b.at(0, 0, zf, 0, () => { b.box(mat, 0, 0, -0.4, w - T * 2 + 1.4, h + 1, T - 0.8, c); wall(b, 'f', w - T * 2, T - 1.6, () => lancet(b, 0, 5.4, 3, h * 0.5)); W.solid(0, 0, w - T * 2 + 1, T - 1, h); });
  W.solid(0, zn, w + 1.6, dn, h + 6, 0.3);
}
/** Still water inside the town, with a stone kerb. rect: [x0, z0, x1, z1]. The ground is one plane, so the water lies on it. */
export function basin(W, [x0, z0, x1, z1], { c = '#3f6466', kerb = '#d9cbae', sides = 'nsew' } = {}) {
  const { b, r } = W, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; for (let x = x0; x < x1 - 0.01; x += 7) for (let z = z0; z < z1 - 0.01; z += 7) { const X = Math.min(x1, x + 7), Z = Math.min(z1, z + 7); b.quad('flat', [x, 0.05, Z], [X, 0.05, Z], [X, 0.05, z], [x, 0.05, z], mul(c, 0.94 + r() * 0.08), mul(c, 1.03)); }
  for (let i = 0; i < w * d / 14; i++) { const x = x0 + 0.8 + r() * (w - 1.6), z = z0 + 0.5 + r() * (d - 1), q = 0.3 + r() * 0.7; b.quad('flat', [x - q, 0.065, z + 0.05], [x + q, 0.065, z + 0.05], [x + q * 0.8, 0.065, z - 0.05], [x - q * 0.8, 0.065, z - 0.05], pick(r, ['#86aaa6', '#6d9696', '#a9c4b8'])); }
  for (const s of sides) { const v = s === 'e' || s === 'w'; b.box('stone', v ? (s === 'e' ? x1 : x0) : mx, 0, v ? mz : (s === 's' ? z1 : z0), v ? 0.5 : w + 0.5, 0.42, v ? d + 0.5 : 0.5, kerb, { skip: 'd' }); } W.solid(mx, mz, w + 0.4, d + 0.4, 0.5, 0, false);
}
/** Masonry quay wall, bollards and the two rows of posts. gaps: [[x0, x1]] where something else stands. */
export function wharf(W, { c = '#e4d6b8', timber = false, bollards = [] } = {}) {
  const { b } = W; for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, QUAY, 0, () => { b.quad(timber ? 'planks' : 'brick', [-10, -6, 0], [10, -6, 0], [10, 0, 0], [-10, 0, 0], '#6a5a4a', timber ? '#a58a68' : '#e8c4a4'); if (Math.abs(x + 10) < 90) { b.box(timber ? 'planks' : 'stone', 0, -0.2, -0.3, 20, 0.28, 1, c, { skip: 'd' }); for (let i = 0; i < 5; i++) b.box('timber', -8 + i * 4, -5, 0.25, 0.36, 5.8, 0.36, TAR); } });
  for (const x of bollards) K.bollard(W, x, 58.6);
}
/** A wooden jetty from the quay out to z = 81, at x. */
export function jetty(W, x, len = 21) { const { b } = W; b.at(x, 0, 60 + len / 2, 0, () => { b.box('planks', 0, -0.2, 0, 3.6, 0.24, len, '#b98f5e', { skip: '' }); for (let z = -len / 2 + 1.5; z <= len / 2; z += 3.2) for (const s of [-1, 1]) b.cyl('timber', s * 1.75, -6, z, 0.24, 0.2, 7.2, 7, TAR); }); K.crate(W, x + 1, 59 + len, 0.8, 0, 0.2); lampPost(W, x - 1.2, 60 + len * 0.55, 2.7); K.barrel(W, x - 1, 59.4 + len); }

/** The frame of a town: its batch, works, trees, and the calls that put houses along streets. */
export function begin(ctx, high, seed, { styles = ['steps'], wood = 0, faces = RED, tiles = CLAY, shop = 0.2, stoop = 0, mat, pack = null } = {}) {
  const r = rng(seed), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high, pack), trees = W.trees = []; W.plan = []; const atlas = W.atlas = ctx.signs;
  const tree = (k, x, z, s = 1, solid = true) => { trees.push([k, x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, 0.4, 4, false); };
  /** A house with a door that opens. draw(w, d) works in the house's own frame, front at +d/2. */
  const place = (id, x, z, ry, { w, d, doorX = 0, trigger = 1.6, doorZ = 0, top = 6, s }, draw) => {
    b.at(x, 0, z, ry, () => {
      draw(w, d); sign(W, atlas, id, s.x, s.y, d / 2 + (s.z ?? 0.05), { ...s, bz: d / 2 + (s.bz ?? 0.05) }); const t = W.world(doorX, 0, d / 2 + trigger), p = W.world(doorX, 0, d / 2 + doorZ);
      W.doors[id] = { id, x: t[0], z: t[2], doorX: p[0], doorZ: p[2], yaw: ry, top, spots: [[3, 2.6], [-3, 2.6], [4.2, 3.2], [-4.2, 3.2], [2.2, 4], [-2.2, 4]].map(([a, c]) => W.world(doorX + a, 0, d / 2 + doorZ + c)) };
    }); W.plan.push({ x, z, w, d, rot: ry, id });
  };
  const home = (x, z, ry, o) => { b.at(x, 0, z, ry, () => (o.wood ? house(W, { w: o.w, d: o.d, floors: o.floors, sides: o.sides, gz: r() < 0.5, shop: o.shop, plaster: o.c, ground: r() < 0.6 ? 'brick' : 'plaster', jetty: 0.3 }) : brickHouse(W, o))); W.plan.push({ x, z, w: o.w, d: o.d, rot: ry, kind: 'house' }); };
  /** A row of houses from a to e along a street: at = the line of the fronts, side = where they look (n, s, e, w). */
  const row = (a, e, at, side, { d = 8.5, tall = 0.45, ends = true, wide = 6.2, ...o } = {}) => {
    const L = Math.abs(e - a), n = Math.max(1, Math.round(L / wide)), dir = Math.sign(e - a), raw = Array.from({ length: n }, () => 0.85 + r() * 0.3), sum = raw.reduce((p, q) => p + q, 0); let p = a;
    raw.forEach((q, i) => { const w = q / sum * L, m = p + dir * w / 2, wd = r() < (o.wood ?? wood), h = { w: w - 0.06, d, floors: r() < tall ? 3 : 2, wood: wd, style: pick(r, o.styles || styles), c: wd ? undefined : pick(r, o.faces || faces), tile: pick(r, tiles), mat: o.mat || mat, shop: r() < (o.shop ?? shop) && w > 5.2, stoop: r() < (o.stoop ?? stoop), sides: ends && (i === 0 || i === n - 1) ? 'lr' : '' }; p += dir * w; if (h.stoop) h.shop = false; if (side === 's') home(m, at - d / 2, 0, h); if (side === 'n') home(m, at + d / 2, N, h); if (side === 'e') home(at - d / 2, m, P2, h); if (side === 'w') home(at + d / 2, m, -P2, h); });
  };
  /** Trees, bushes and rocks outside the walls. pines: 0 to 1. */
  const wild = (n, { pines = 0.3, rocks = 0, x0 = 72, back = -72, up = 0 } = {}) => { for (let i = 0; i < (high ? n : n * 0.45); i++) { const s = pick(r, [-1, 1]), side = r() < 0.6, x = side ? s * (x0 + r() * (134 - x0)) : -x0 + r() * x0 * 2, z = side ? -104 + r() * 150 : back - r() * (106 + back); if (r() < rocks) b.blob('stone', x, 0.2 + up, z, 0.8 + r() * 1.8, 0.5 + r() * 1.1, 0.8 + r() * 1.6, '#8c8880', '#cbc5b6', r, 0.3, 7, 5); else if (r() < pines) fir(b, x, 0, z, 5 + r() * 6, high); else trees.push([pick(r, [0, 1]), x, z, 0.7 + r() * 0.5, r() * 6]); } };
  return { r, b, W, tree, place, home, row, wild, high };
}
/** A spruce or a pine: trunk and four skirts. */
export function fir(b, x, y, z, h, high = true, c = '#4a6b44') { b.cyl('timber', x, y, z, 0.22, 0.12, h * 0.5, 5, '#8a5f44'); for (let i = 0; i < (high ? 4 : 3); i++) b.lathe('flat', x, y + h * (0.18 + i * 0.19), z, [[h * (0.23 - i * 0.045), 0, mul(c, 0.7)], [0.04, h * 0.33, mul(c, 1.15)]], high ? 8 : 6, c, { cap: false, flat: true }); }

const spline = (g, l) => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); };
/** Paving in the streets, yards inside the walls, grass outside. land: { out: 0-255, yard: 0-255 }. squares: [[x, z, w, d]]. greens: the same. */
const mask = ({ STREETS, squares = [], greens = [], inner = [-66, -62, 132, 122] }) => (W, high) => {
  const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht);
  g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ); const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
  soft('rgb(0,235,0)', 4); g.fillRect(-140, -110, 280, 170); soft('rgb(0,0,0)', 2); g.fillRect(...inner); soft('rgb(0,190,0)', 2); for (const q of greens) g.fillRect(...q);
  soft('rgb(235,0,0)', 1); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const l of STREETS) { g.lineWidth = l[4]; spline(g, l); } for (const q of squares) g.fillRect(...q); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter';
  for (const f of W.feet) { g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0)); for (const [grow, a] of f.r ? [[0.7, 60], [0.3, 50]] : [[1.9, 28], [1.1, 34], [0.5, 50]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); } g.restore(); }
  const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
};
/** The map in the corner and on the chart page. waters: [[x, z, w, d]]; labels: [[text, x, z, size, turn?, water?]]. */
const map = ({ STREETS, squares = [], waters = [], labels = [], bridges = [] }) => (W) => {
  const B = { minX: -74, maxX: 74, minZ: -70, maxZ: 114 }, k = 5.4, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(6);
  g.fillStyle = '#ecd9a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,246,212,.18)' : 'rgba(150,105,50,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ); g.strokeStyle = g.fillStyle = '#f8ecca'; g.lineCap = 'round'; for (const l of STREETS) { g.lineWidth = l[4]; spline(g, l); } for (const q of squares) g.fillRect(...q);
  for (const q of [[-90, 60, 180, 60], ...waters]) { g.fillStyle = '#93b9b4'; g.fillRect(...q); g.strokeStyle = '#4d3520'; g.lineWidth = 0.6; g.strokeRect(...q); } g.strokeStyle = 'rgba(38,86,96,.45)'; g.lineWidth = 0.35; for (let i = 0; i < 70; i++) { const x = -72 + r() * 140, z = 64 + r() * 46; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
  g.fillStyle = '#c2a16c'; g.strokeStyle = '#4d3520'; for (const q of bridges) { g.fillRect(...q); g.strokeRect(...q); }
  for (const p of W.plan) { g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.4; g.strokeStyle = '#5a3b22'; g.fillStyle = p.id ? '#dcae48' : p.kind === 'house' ? '#c98a72' : '#b8a68c'; if (p.kind === 'tower') { g.beginPath(); g.arc(0, 0, p.R || 3, 0, 7); g.fill(); g.stroke(); } else { g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d); g.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d); if (!p.id && p.kind === 'house') { g.lineWidth = 0.25; g.beginPath(); g.moveTo(0, -p.d / 2); g.lineTo(0, p.d / 2); g.stroke(); } } g.restore(); }
  for (const [, x, z, s] of W.trees) { if (Math.abs(x) > 72 || z < -68) continue; g.strokeStyle = '#42692c'; g.fillStyle = 'rgba(92,130,58,.85)'; g.lineWidth = 0.3; g.beginPath(); g.arc(x, z, 1.5 * s, 0, 7); g.fill(); g.stroke(); }
  g.textAlign = 'center'; for (const [t, x, z, s, turn = 0, wet] of labels) { g.save(); g.translate(x, z); g.rotate(turn); g.font = `italic ${s}px Georgia, serif`; g.fillStyle = wet ? '#1f5560' : '#6d4c2c'; g.fillText(t, 0, 0); g.restore(); } g.restore();
  g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); return { image: c, bounds: B };
};
/** Far away behind the last house. kind: 'fields' | 'forest' | 'rocks'. */
const scenery = (kind, seed) => (scene, high) => {
  const r = rng(seed), field = new THREE.Mesh(new THREE.PlaneGeometry(1600, 800).rotateX(-P2).translate(0, -0.35, -342), new THREE.MeshLambertMaterial({ color: kind === 'forest' ? '#6f8a4a' : kind === 'rocks' ? '#8a9468' : '#93aa55' })); field.name = 'land'; scene.add(field);
  const n = high ? 90 : 44, c = new THREE.Color(), P = [], C = [], put = (g, x, y, z, col) => { g = g.toNonIndexed(); g.translate(x, y, z); P.push(...g.attributes.position.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); g.dispose(); };
  for (let i = 0; i < n; i++) { const a = -1.5 + 3 * i / n, d = 210 + r() * 170, x = Math.sin(a) * d, z = 20 - Math.cos(a) * d; if (kind === 'fields') { put(new THREE.BoxGeometry(24 + r() * 40, 3 + r() * 5, 6), x, 1.5, z, pick(r, ['#5f7f4a', '#6d8c56', '#557548'])); if (r() < 0.14) { put(new THREE.BoxGeometry(3, 9, 3), x, 4, z + 6, '#b9a08a'); put(new THREE.ConeGeometry(2.4, 9, 4).rotateY(0.78), x, 13, z + 6, '#7f929a'); } }
    else { const R = 16 + r() * 26; put(new THREE.SphereGeometry(R, 9, 5).scale(1.6, kind === 'rocks' ? 0.42 : 0.5, 0.7), x, -2, z, pick(r, kind === 'rocks' ? ['#7f8a72', '#8b8f7f', '#6f8264'] : ['#46643f', '#527348', '#3f5c3e'])); for (let k = 0; k < 5; k++) put(new THREE.ConeGeometry(3 + r() * 2, 12 + r() * 9, 5), x + (r() - 0.5) * R * 2, R * 0.4 + 4, z + 6 + r() * 6, pick(r, ['#3f5c3a', '#4a6a42', '#35502f'])); } }
  for (let i = 0; i < 20; i++) put(kind === 'fields' ? new THREE.BoxGeometry(30 + r() * 60, 2 + r() * 3, 8) : new THREE.SphereGeometry(24 + r() * 22, 8, 4).scale(1.5, 0.3, 0.6), -440 + r() * 880, 0, 420 + r() * 40, pick(r, ['#5f7f5a', '#6a8a60', '#557250'])); // the far shore
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.name = 'horizon'; m.frustumCulled = false; scene.add(m);
};

const SKINS = [0xf4d2b0, 0xf0c8a4, 0xe8b890, 0xf4d2b0, 0xdca87c], DARK = [0x2b2a2e, 0x26303c, 0x3a3038, 0x2f3a34, 0x4a3a30], HAIR = [0x9a7444, 0xc09a5c, 0x5b3a22, 0xe0c078, 0xe8d29a, 0x8a4a2a];
/** The people in the street. bright: the colours of plain clothes; fur: how often a hood or a fur collar is seen. */
export const looks = ({ bright = [0x8a3b2c, 0x2f5a72, 0x7a6a3a, 0x9a6a2c, 0x5a6f4a, 0x6a4a6a], fur = 0.25, dark = DARK, hats = ['flat', 'tall', 'flat'] } = {}) => (r, i) => {
  const gown = r() < 0.46, child = i % 9 === 8, plain = r() < 0.6, coat = pick(r, plain ? bright : dark), warm = r() < fur;
  return { build: child ? 'child' : pick(r, ['slim', 'slim', 'broad']), skin: pick(r, SKINS), hair: pick(r, HAIR), hairStyle: pick(r, gown ? ['bun', 'long'] : ['short', 'long']), beard: child || gown ? 'none' : pick(r, ['none', 'short', 'moustache', 'full']), coat, trim: warm ? 0x7a6350 : pick(r, [0xf4f0e6, 0xd9c08a]), hose: pick(r, [0x2b2a2e, 0x5d5040, 0x3a3a44, 0x7a6a50]), dress: gown ? coat : null, apron: gown ? (r() < 0.6 ? 0xf4efe2 : null) : r() < 0.2 ? 0x7a5a3a : null, cloak: r() < 0.25 ? 0x3a3034 : null, hatStyle: warm ? 'hood' : pick(r, gown ? ['coif', 'coif', 'hood'] : hats), hat: gown && !warm ? 0xf8f4ea : pick(r, [0x4a3a2c, 0x2f3f52, 0x6a2f2a, 0x26242a]), ruff: !plain && !child && r() < 0.6, item: r() < 0.3 ? 'basket' : null };
};

/** Everything that createCity needs, out of the few things that differ between two towns. */
export function plan(o) {
  return {
    id: o.id, name: o.name, SIGNS: o.SIGNS, prompts: o.prompts, build: o.build, pack: o.pack, groundMask: mask(o), townMap: map(o), WALK: o.WALK, SPAWN: o.SPAWN, STREETS: o.STREETS, SHIP_BERTH: o.SHIP_BERTH || { x: 22, z: 66.3 }, TREES: K.TREES,
    mill: o.mill || null, scenery: scenery(o.land || 'fields', o.seed), folk: { hens: [-26, 21], dog: [24, 52], walkers: 30, look: looks(o.dressed), ...o.folk },
    ground: { tint: o.tint || [1.05, 0.99, 0.94] }, water: { far: 460, deep: [0.026, 0.075, 0.090], shallow: [0.075, 0.150, 0.150], lamps: 0.8, bank: [0.34, 0.29, 0.25], ...o.water },
    boats: [(b) => { K.rowBoat(b, 13, 63, 1.4, '#a5563c', 0); K.rowBoat(b, 42.6, 68, 0.2, '#4f7a86', 0); }, (b) => { K.rowBoat(b, -36, 63.4, 1.5, '#a87245', 0); K.rowBoat(b, 33.6, 74, 0.1, '#7f8a4c', 0); K.rowBoat(b, -14, 92, 2.9, '#a87245', 0); K.rowBoat(b, 6, 82, 2.2, '#8a3b2c', 0); }],
  };
}
/** An ordinary quayside: barrels, sacks, carts, a crane, lamps and stalls, dropped where there is room. */
export function dress(T, { lamps = [], stalls = [], crates = [], benches = [], carts = [], crane = null, trees = [] } = {}) {
  const { W, tree } = T; for (const [x, z] of lamps) if (free(W, x, z, 0.4)) lampPost(W, x, z); stalls.forEach(([x, z, ry], i) => K.stall(W, x, z, ry, i)); for (const [x, z] of crates) if (free(W, x, z, 0.8)) { K.crate(W, x, z, 1, 0, 0.3); K.barrel(W, x + 1.3, z + 0.3); K.sack(W, x - 1.1, z + 0.5); }
  for (const [x, z, t] of benches) K.bench(W, x, z, !!t); for (const [x, z, ry, load, horse] of carts) K.cart(W, x, z, ry, load, horse); if (crane) K.crane(W, ...crane); for (const [k, x, z, s] of trees) if (free(W, x, z, 0.8)) tree(k, x, z, s);
}
export { K, QUAY, mul, wall, panel, windowAt, door, gableRoof, gableRoofZ, hipRoof, chimney, awning, goods, battlements, flagPole, lampPost };
export { lantern, flag, house } from './kit.js';
