/**
 * Building shapes for the towns of the Middle Sea, shared by Venice, Constantinople, Alexandria and Algiers:
 * arcades, palaces, domes, minarets, white houses with flat roofs, Ottoman houses that lean over the street, cypresses and palms.
 * Also the parts that every town plan needs (doors, ground, town map, far hills), so that a plan holds only what is its own.
 * Frames are those of js/city/kit.js: origin on the ground, +z is the front.
 */
import * as THREE from 'three';
import { Batch, mul } from '../gfx/batch.js';
import { rng, canvas, toTexture } from '../gfx/textures.js';
import { createWorks, hipRoof, gableRoof, lantern, door, wall, panel } from './kit.js';
import { sign } from './landmarks.js';
import { AREA } from './town.js';

export const P2 = Math.PI / 2, N = Math.PI, pick = (r, a) => a[(r() * a.length) | 0];
export const MARBLE = '#fff4e2', DARK = '#2a1f1a', GOLD = '#d9a83c', LEAD = '#cfc9ba', IZNIK = ['#1f5f9a', '#2f8f9a', '#f4f1e6', '#c24a34'];

/* ------------------------------------------------------------------ arches */
/** The line of an arch, from left to right, as [x, y] pairs. shape: 'round' | 'point' | 'ogee' | 'shoe'. */
function curve(w, rise, shape, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = -1 + 2 * i / n, a = i / n * Math.PI, k = Math.abs(u);
    if (shape === 'round') out.push([-Math.cos(a) * w / 2, Math.sin(a) * rise]);
    else if (shape === 'ogee') out.push([u * w / 2, rise * (k > 0.45 ? 0.62 * Math.sqrt(1 - ((k - 0.45) / 0.55) ** 2) : 0.62 + 0.38 * (1 - k / 0.45) ** 1.7)]);
    else if (shape === 'shoe') { const q = -0.35 + (Math.PI + 0.7) * i / n; out.push([-Math.cos(q) * w * 0.53, Math.max(0, (Math.sin(q) + 0.34) / 1.34 * rise)]); } else out.push([u * w / 2, rise * (1 - k ** 1.8) ** 0.72]);
  }
  return out;
}
/** The wall above an arch, up to top, with the thickness t of its underside. In a wall frame, face at z. */
export function archWall(b, mat, x, w, y, rise, top, z, t, c, shape = 'round', n = 8) {
  const p = curve(w, rise, shape, n);
  for (let i = 0; i < n; i++) {
    const [ax, ay] = p[i], [bx, by] = p[i + 1];
    b.quad(mat, [x + ax, y + ay, z], [x + bx, y + by, z], [x + bx, top, z], [x + ax, top, z], c);
    if (t) b.quad(mat, [x + ax, y + ay, z - t], [x + bx, y + by, z - t], [x + bx, y + by, z], [x + ax, y + ay, z], mul(c, 0.62));
  }
}
/** The filled head of an arch: a window or a door. */
export function archFill(b, mat, x, w, y, rise, z, c, shape = 'round', n = 8) {
  const p = curve(w, rise, shape, n); for (let i = 0; i < n; i++) b.tri(mat, [x, y, z], [x + p[i + 1][0], y + p[i + 1][1], z], [x + p[i][0], y + p[i][1], z], c);
}
/** A band of stone that follows an arch. */
export function archBand(b, mat, x, w, y, rise, t, d, c, shape = 'round', n = 8, stripe = null, z = 0) {
  const p = curve(w + t, rise + t / 2, shape, n); for (let i = 0; i < n; i++) b.beam(mat, x + p[i][0], y + p[i][1], x + p[i + 1][0], y + p[i + 1][1], t, d, stripe && i % 2 ? stripe : c, z);
}
/** A window with an arched head in a stone frame. */
export function archWindow(W, x, y, w, h, { shape = 'ogee', frame = MARBLE, lit = null, rise = w * 0.75, balcony = false, lattice = false, z = 0 } = {}) {
  const { b } = W, on = lit ?? W.r() < 0.5, hh = h - rise, seg = W.high ? 8 : 6;
  b.quad(on ? 'winLit' : 'winDark', [x - w / 2, y, z + 0.03], [x + w / 2, y, z + 0.03], [x + w / 2, y + hh, z + 0.03], [x - w / 2, y + hh, z + 0.03], '#fff', '#fff', [0, 0, 1, 1]);
  archFill(b, 'flat', x, w, y + hh, rise, z + 0.03, on ? '#8a6a3a' : '#33434c', shape, seg);
  for (const s of [-1, 1]) b.box('stone', x + s * (w / 2 + 0.06), y, z + 0.05, 0.13, hh, 0.12, frame, { skip: 'bd' });
  archBand(b, 'stone', x, w, y + hh, rise, 0.14, 0.12, frame, shape, seg, null, z); b.box('stone', x, y - 0.12, z + 0.1, w + 0.4, 0.13, 0.24, frame, { skip: 'b' });
  if (lattice) for (let i = 1; i < 5; i++) { b.beam('timber', x - w / 2 + w * i / 5, y, x - w / 2 + w * i / 5, y + hh, 0.04, 0.05, '#6d4a30', z + 0.03); b.beam('timber', x - w / 2, y + hh * i / 5, x + w / 2, y + hh * i / 5, 0.04, 0.05, '#6d4a30', z + 0.04); }
  if (balcony) { b.box('stone', x, y - 0.22, z + 0.4, w + 0.7, 0.2, 0.8, frame, { skip: '' }); b.box('stone', x, y + 0.72, z + 0.74, w + 0.7, 0.1, 0.12, frame, { skip: '' }); const n = Math.max(4, Math.round(w / 0.25)); for (let i = 0; i <= n; i++) b.box('stone', x - w / 2 - 0.25 + (w + 0.5) * i / n, y, z + 0.74, 0.07, 0.75, 0.07, frame); }
}
/** Columns and arches in front of a shaded walk. In a wall frame; n bays over width w; the walk is `deep` metres. solid: columns stop the captain. */
export function arcade(W, w, { n = Math.max(1, Math.round(w / 3)), y = 0, h = 2.4, rise = 0.9, top = 4, deep = 2.4, c = MARBLE, mat = 'stone', shape = 'round', r = 0.17, back = '#6d5442', solid = true, stripe = null, wide = 0.82, cap = true, ends = [1, 1] } = {}) {
  const { b } = W, bay = w / n, t = 0.4, span = bay * wide, seg = W.high ? 8 : 6;
  if (deep) { // the shaded walk: back wall, ceiling and two ends. ends: 0 where the walk goes round a corner
    const x0 = -w / 2 + (ends[0] ? 0 : deep), x1 = w / 2 - (ends[1] ? 0 : deep); b.quad('flat', [x0, y, -deep], [x1, y, -deep], [x1, top, -deep], [x0, top, -deep], mul(back, 0.55), back); b.quad('flat', [-w / 2, top - 0.02, -deep], [w / 2, top - 0.02, -deep], [w / 2, top - 0.02, 0], [-w / 2, top - 0.02, 0], mul(back, 0.6));
    for (const s of [-1, 1]) { if (!ends[s < 0 ? 0 : 1]) continue; const p = [[s * w / 2, y, -deep], [s * w / 2, y, 0], [s * w / 2, top, 0], [s * w / 2, top, -deep]], q = [p[1], p[0], p[3], p[2]]; b.quad('flat', ...p, mul(back, 0.7)); b.quad('flat', ...q, mul(back, 0.7)); } }
  for (let i = 0; i < n; i++) { const x = -w / 2 + bay * (i + 0.5); archWall(b, mat, x, span, y + h, rise, top, 0, t, c, shape, seg); archBand(b, 'stone', x, span - 0.05, y + h, rise - 0.02, 0.16, 0.05, stripe ? stripe[0] : mul(c, 1.03), shape, seg, stripe?.[1]); }
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + bay * i, q = bay * (1 - wide), end = i === 0 || i === n, pw = end ? q / 2 + 0.02 : q, px = i === 0 ? x + pw / 2 : i === n ? x - pw / 2 : x;
    b.box(mat, px, y + h, -t / 2, pw, top - y - h, t, c, { skip: 'd' });
    if (cap) b.lathe('stone', px, y, -t / 2, [[r * 1.7, 0], [r * 1.6, 0.14], [r, 0.24], [r * 0.9, h - 0.42], [r * 1.1, h - 0.36], [r * 1.9, h - 0.06], [r * 1.9, h]], W.high ? 9 : 6, mul(c, 0.97), { cap: false }); else b.box(mat, px, y, -t / 2, pw, h, t, c, { skip: 'd' });
    if (solid && y < 1) W.round(px, -t / 2, cap ? 0.26 : Math.max(0.26, pw / 2), 3.4, false);
  }
}

/* ------------------------------------------------------------------ roofs */
/** A dome on a drum. mat 'lead' or 'lime'. fin: a gilded crescent or a cross on top. */
export function dome(W, x, y, z, r, { h = r * 0.9, drum = r * 0.35, mat = 'lead', c = LEAD, wallC = MARBLE, fin = 'crescent', seg = W.high ? 18 : 12, windows = true, onion = 0 } = {}) {
  const { b } = W, prof = [], k = W.high ? 9 : 6;
  if (drum) { b.cyl(mat === 'lead' ? 'stone' : mat, x, y, z, r * 1.02, r * 1.02, drum, seg, wallC, { flat: false }); if (windows) for (let i = 0; i < seg; i += 2) { const a = i / seg * 6.283; b.at(x + Math.sin(a) * r * 1.03, y + drum * 0.2, z + Math.cos(a) * r * 1.03, a, () => { const q = Math.min(0.7, r * 0.16); b.quad('winDark', [-q / 2, 0, 0.03], [q / 2, 0, 0.03], [q / 2, drum * 0.62, 0.03], [-q / 2, drum * 0.62, 0.03], '#fff', '#fff', [0, 0, 1, 1]); }); } b.cyl('stone', x, y + drum - 0.12, z, r * 1.08, r * 1.08, 0.2, seg, mul(wallC, 0.92)); }
  for (let i = 0; i <= k; i++) { const a = i / k * P2; prof.push([Math.max(0.05, r * Math.cos(a) * (1 + onion * Math.sin(a * 2))), Math.sin(a) * h, mul(c, 0.78 + 0.3 * i / k)]); }
  b.lathe(mat, x, y + drum, z, prof, seg, c, { cap: false }); if (fin) finial(W, x, y + drum + h, z, Math.max(0.8, r * 0.3), fin);
}
export function finial(W, x, y, z, s = 1, kind = 'crescent') {
  const { b } = W; b.lathe('flat', x, y - 0.05, z, [[0.07 * s, 0], [0.16 * s, 0.25 * s], [0.05 * s, 0.45 * s], [0.12 * s, 0.7 * s], [0.03 * s, 0.9 * s]], 7, GOLD, { cap: false });
  if (kind === 'cross') { b.box('flat', x, y + 0.8 * s, z, 0.09 * s, 0.95 * s, 0.09 * s, GOLD); b.box('flat', x, y + 1.3 * s, z, 0.6 * s, 0.1 * s, 0.09 * s, GOLD, { skip: '' }); return; }
  for (let i = 0; i < 7; i++) { const a0 = -2.3 + i * 0.66, a1 = a0 + 0.66, R = 0.32 * s, cy = y + 1.2 * s; b.pole('flat', [x + Math.sin(a0) * R, cy - Math.cos(a0) * R, z], [x + Math.sin(a1) * R, cy - Math.cos(a1) * R, z], (0.075 - Math.abs(i - 3) * 0.018) * s, (0.075 - Math.abs(i - 2.6) * 0.018) * s, 4, GOLD); }
}
/** A slender Turkish minaret, or a square one of the Barbary coast. */
export function minaret(W, x, z, h, { r = 0.95, rings = 1, square = false, c = '#fbeed6', tile = '#2f8f9a' } = {}) {
  const { b } = W, seg = W.high ? 12 : 8;
  if (square) {
    const w = r * 2; b.at(x, 0, z, 0, () => { for (const s of 'fbrl') wall(b, s, w, w, () => { panel(b, 'lime', 0, 0, w, h, c, 0.82, 0.95); for (let q = 0; q < 3; q++) { const y = h * (0.42 + q * 0.17); b.quad('flat', [-w * 0.32, y, 0.03], [w * 0.32, y, 0.03], [w * 0.32, y + h * 0.1, 0.03], [-w * 0.32, y + h * 0.1, 0.03], q % 2 ? tile : mul(c, 0.8)); archFill(b, 'flat', 0, w * 0.4, y + 0.1, h * 0.075, 0.05, DARK, 'shoe', 8); } b.box('flat', 0, h - 0.6, 0.04, w, 0.4, 0.08, tile, { skip: 'b' }); });
      for (let i = 0; i < 4; i++) for (const s of 'fbrl') wall(b, s, w, w, () => b.box('lime', -w / 2 + w * (i + 0.5) / 4, h, -0.12, w / 7, 0.55, 0.24, c, { skip: 'd' })); b.box('lime', 0, h, 0, w * 0.52, 2.4, w * 0.52, c); dome(W, 0, h + 2.4, 0, w * 0.27, { drum: 0, mat: 'lime', c: '#fff8ea', h: w * 0.3 }); W.solid(0, 0, w, w, h); }); return;
  }
  b.lathe('stone', x, 0, z, [[r * 1.6, 0], [r * 1.6, h * 0.14], [r, h * 0.2]], 8, c, { flat: true, cap: false }); b.cyl('stone', x, h * 0.2, z, r, r * 0.92, h * 0.62, seg, c);
  for (let i = 0; i < rings; i++) { const y = h * (0.82 - i * 0.19); b.lathe('stone', x, y - 1, z, [[r * 0.95, 0], [r * 1.75, 0.8], [r * 1.75, 1.75]], seg, mul(c, 0.94), { cap: false }); b.lathe('stone', x, y - 0.1, z, [[r * 1.75, 0], [r * 0.8, 0.02]], seg, mul(c, 0.7), { cap: false }); W.halo(x + r * 1.9, y + 1, z, 0.6, 0); }
  b.cyl('stone', x, h * 0.82, z, r * 0.78, r * 0.74, h * 0.1, seg, c); b.lathe('lead', x, h * 0.92, z, [[r * 0.98, 0], [r * 0.5, h * 0.07], [0.05, h * 0.16]], seg, '#8fa3ad', { cap: false }); finial(W, x, h * 1.08, z, 0.9); W.round(x, z, r * 1.6, h);
}
/** A flat roof with a low wall round it, perhaps with washing or a vine on it. */
export function flatRoof(W, w, d, y, { c = '#fff8ea', mat = 'lime', lip = 0.6, life = true } = {}) {
  const { b, r } = W; b.quad('dirt', [-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2], '#ead9b8');
  for (const s of 'fbrl') wall(b, s, w, d, (q) => b.box(mat, 0, y - 0.1, -0.12, q, lip + 0.1, 0.24, c, { skip: 'd' }));
  if (!life || !W.high) return; const k = r();
  if (k < 0.25) { for (const s of [-1, 1]) b.cyl('timber', s * w * 0.3, y, 0, 0.05, 0.05, 1.9, 5, '#6d4b33'); for (let i = 0; i < 4; i++) { const x = -w * 0.24 + i * w * 0.16; b.quad('cloth', [x - w * 0.06, y + 0.9, 0], [x + w * 0.06, y + 0.9, 0], [x + w * 0.06, y + 1.8, 0], [x - w * 0.06, y + 1.8, 0], pick(r, ['#c24a34', '#f3e6c8', '#2f7f8f', '#e0a63a'])); } b.beam('flat', -w * 0.3, y + 1.8, w * 0.3, y + 1.8, 0.03, 0.03, '#4a3a2a'); } else if (k < 0.5) { b.box('lime', w * 0.22, y, -d * 0.2, w * 0.36, 1.9, d * 0.36, mul(c, 0.98)); b.quad('planks', [w * 0.22 - 0.4, y, -d * 0.02 + 0.02], [w * 0.22 + 0.4, y, -d * 0.02 + 0.02], [w * 0.22 + 0.4, y + 1.6, -d * 0.02 + 0.02], [w * 0.22 - 0.4, y + 1.6, -d * 0.02 + 0.02], '#4f7a86'); } else if (k < 0.65) for (let i = 0; i < 3; i++) b.lathe('flat', -w * 0.25 + i * 0.7, y, -d * 0.2, [[0.18, 0], [0.32, 0.3], [0.14, 0.7], [0.2, 0.8]], 7, '#b8693f');
}

/* ------------------------------------------------------------------ houses */
const VENICE = ['#e9b196', '#f3d3a2', '#d98f78', '#f6e4c4', '#e8c08a', '#cf8671', '#f0c9b4', '#e2a27e'], TILE = ['#f0b896', '#e2a486', '#f7c6a2', '#d89a7c'];
const SHUTTER = ['#3f6a52', '#2f5a6b', '#6b4a35', '#4f6f3f'];
/** A Venetian house: pink or yellow plaster, tall windows with pointed heads, the grand ones side by side in the middle, and a chimney like a flowerpot. */
export function palazzo(W, { w, d, floors = 3, c, sides = '', shop = false, grand = false, water = false, collide = true, doorX, trim = MARBLE }) {
  const { b, r } = W, col = c || pick(r, VENICE), h0 = 3.7, h1 = grand ? 4 : 3.2, h = h0 + h1 * (floors - 1), sh = pick(r, SHUTTER), dx = doorX ?? (grand || w < 6 ? 0 : (r() < 0.5 ? -1 : 1) * w * 0.24);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, col, 0.74, 0.92); b.box('stone', 0, h - 0.22, 0.1, q + 0.2, 0.24, 0.2, trim, { skip: 'b' }); if (s === 'f' || sides.includes(s)) b.box('brick', 0, 0, 0.03, q, 0.8 + r() * 0.5, 0.05, '#e6b49a', { skip: 'bd' }); });
  const face = (q, front) => {
    for (let f = 1; f < floors; f++) {
      const y = h0 + h1 * (f - 1) + 0.55, wh = h1 - 1.05; b.box('stone', 0, y - 0.6, 0.05, q, 0.14, 0.1, trim, { skip: 'b' });
      if (front && (grand || w > 7) && f === 1) { const k = Math.max(3, Math.round(q * 0.42 / 1.05)); for (let i = 0; i < k; i++) archWindow(W, (i - (k - 1) / 2) * 1.05, y, 0.78, wh, { shape: 'ogee', frame: trim, lit: true, rise: 0.8 }); b.box('stone', 0, y - 0.2, 0.45, k * 1.05 + 0.3, 0.2, 0.9, trim, { skip: '' }); b.box('stone', 0, y + 0.7, 0.84, k * 1.05 + 0.3, 0.1, 0.12, trim, { skip: '' }); const m = k * 4; for (let i = 0; i <= m; i++) b.box('stone', -k * 0.525 + k * 1.05 * i / m, y, 0.84, 0.07, 0.72, 0.07, trim); for (const s of [-1, 1]) if (q * 0.5 - k * 0.525 > 1.3) archWindow(W, s * (k * 0.525 + (q * 0.5 - k * 0.525) / 2), y, 0.85, wh, { frame: trim, balcony: r() < 0.4 }); continue; }
      const k = Math.max(1, Math.round(q / 2.1)); for (let i = 0; i < k; i++) { const x = -q / 2 + q * (i + 0.5) / k; archWindow(W, x, y, 0.85, wh, { shape: f % 2 ? 'ogee' : 'round', frame: trim, rise: f % 2 ? 0.7 : 0.43 }); if (r() < 0.35) for (const s of [-1, 1]) b.box('planks', x + s * 0.78, y, 0.06, 0.4, wh - 0.5, 0.06, sh, { skip: 'bd' }); }
    }
  };
  wall(b, 'f', w, d, () => {
    if (shop) { b.quad('flat', [-w * 0.44, 0.9, 0.05], [w * 0.1, 0.9, 0.05], [w * 0.1, 2.9, 0.05], [-w * 0.44, 2.9, 0.05], DARK, '#4a3626'); b.box('planks', -w * 0.17, 0.82, 0.4, w * 0.56, 0.1, 0.8, '#b98a58', { skip: '', turn: true }); W.solid(-w * 0.17, 0.4, w * 0.56, 0.8, 1); }
    door(W, shop ? w * 0.3 : dx, grand ? 1.7 : 1.15, grand ? 2.4 : 2.1, { arch: true, stone: true, c: sh, lamp: grand || r() < 0.4, steps: water ? 0 : 1 });
    if (!shop) { const k = Math.max(1, Math.round((w - 2.6) / 2.4)); for (let i = 0; i < k; i++) { const x = -w / 2 + w * (i + 0.5) / k; if (Math.abs(x - dx) > 1.5) { b.quad('flat', [x - 0.45, 1.3, 0.04], [x + 0.45, 1.3, 0.04], [x + 0.45, 2.5, 0.04], [x - 0.45, 2.5, 0.04], DARK); for (let q = 0; q < 4; q++) b.box('flat', x - 0.34 + q * 0.23, 1.3, 0.1, 0.035, 1.2, 0.035, '#4a4640'); b.box('stone', x, 1.18, 0.07, 1.2, 0.12, 0.16, trim, { skip: 'b' }); b.box('stone', x, 2.5, 0.07, 1.2, 0.14, 0.16, trim, { skip: 'b' }); } } }
    face(w, true);
  });
  for (const s of sides) wall(b, s, w, d, (q) => face(q, false));
  hipRoof(W, w, d, h, Math.min(2.2, Math.min(w, d) * 0.22), { c: pick(r, TILE), eave: 0.45 });
  if (r() < 0.75) { const x = (r() - 0.5) * w * 0.6, z = -d * 0.2; b.box('lime', x, h, z, 0.6, 1.9, 0.6, col); b.lathe('flat', x, h + 1.8, z, [[0.34, 0], [0.66, 0.85], [0.7, 1]], 8, mul(col, 0.85), { flat: true }); if (r() < 0.4) W.smoke(x, h + 3, z); }
  if (collide) W.solid(0, 0, w, d, h + 1, 0.4); return h;
}
/** A white or ochre house with a flat roof, few windows and one bright door. */
export function cube(W, { w, d, floors = 1, c, trim, sides = '', collide = true, shop = false, dome: top = false }) {
  const { b, r } = W, col = c || pick(r, ['#fffaf0', '#fff6e4', '#fdeed2', '#f6e2bf']), g = trim || pick(r, ['#2f7f8f', '#3f7a5a', '#8a4a2c', '#27608a']), h = 3.5 * floors + 0.2;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, col, 0.84, 0.94); if (s !== 'f' && !sides.includes(s)) return; const k = Math.max(1, Math.round(q / 2.8)); for (let f = 0; f < floors; f++) for (let i = 0; i < k; i++) { const x = -q / 2 + q * (i + 0.5) / k; if (s === 'f' && !f && Math.abs(x) < 1.7) continue; if (r() < 0.25) continue; const y = f * 3.5 + 1.6; b.quad('flat', [x - 0.35, y, 0.03], [x + 0.35, y, 0.03], [x + 0.35, y + 0.85, 0.03], [x - 0.35, y + 0.85, 0.03], DARK); archFill(b, 'flat', x, 0.7, y + 0.85, 0.35, 0.03, DARK, 'round', 6); if (W.high) for (let u = 1; u < 4; u++) { b.box('timber', x - 0.35 + u * 0.175, y, 0.06, 0.03, 1, 0.03, g); b.box('timber', x, y + u * 0.24, 0.07, 0.7, 0.03, 0.03, g, { skip: '' }); } } });
  wall(b, 'f', w, d, () => {
    if (shop) { arcade(W, Math.min(w - 0.6, 5.4), { n: 2, h: 1.6, rise: 0.8, top: 2.9, deep: 1.2, c: col, mat: 'lime', shape: 'shoe', cap: false, solid: false, wide: 0.86 }); b.box('planks', 0, 0.7, 0.35, Math.min(w - 0.9, 5), 0.1, 0.9, '#b98a58', { skip: '', turn: true }); W.solid(0, 0.4, w * 0.8, 0.8, 1); } else { b.quad('planks', [-0.6, 0, 0.05], [0.6, 0, 0.05], [0.6, 1.8, 0.05], [-0.6, 1.8, 0.05], mul(g, 0.75), g); archFill(b, 'planks', 0, 1.2, 1.8, 0.75, 0.05, g, 'shoe', 8); archBand(b, 'stone', 0, 1.3, 1.8, 0.8, 0.22, 0.08, '#f4e2c0', 'shoe', 8); for (const s of [-1, 1]) b.box('stone', s * 0.76, 0, 0.05, 0.22, 1.8, 0.1, '#f4e2c0', { skip: 'bd' }); }
    if (floors > 1 && r() < 0.6) { const x = (r() - 0.5) * w * 0.3; b.box('lime', x, 3.3, 0.55, 2.4, 2.4, 1.1, col, { skip: '' }); for (let i = 0; i < 4; i++) b.pole('timber', [x - 0.9 + i * 0.6, 2.6, 0], [x - 0.9 + i * 0.6, 3.3, 0.95], 0.06, 0.06, 5, '#7a5a3c'); b.quad('flat', [x - 0.4, 4, 1.13], [x + 0.4, 4, 1.13], [x + 0.4, 5.1, 1.13], [x - 0.4, 5.1, 1.13], DARK); }
  });
  flatRoof(W, w, d, h, { c: col }); if (top) dome(W, 0, h, 0, Math.min(w, d) * 0.28, { drum: 0.4, mat: 'lime', c: '#fffaf0', windows: false, fin: null });
  if (collide) W.solid(0, 0, w, d, h + 0.6, 0.3); return h;
}
/** An Ottoman town house: a stone foot, painted boards above, the upper floor leaning over the street on struts, lattices, wide eaves. */
export function konak(W, { w, d, floors = 2, c, sides = '', collide = true, shop = false }) {
  const { b, r } = W, col = c || pick(r, ['#b5492f', '#d8a24a', '#c9b48c', '#8a5a44', '#a8b7a0', '#d9c7a2']), h0 = 3.2, h1 = 2.9, h = h0 + h1 * (floors - 1), T = '#5f4430', j = 0.9;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, h0, '#e6d3b4', 0.8, 0.92); });
  const D = d + j; b.at(0, h0, j / 2, 0, () => {
    b.box('planks', 0, -0.12, 0, w + 0.1, 0.16, D + 0.1, '#5a4030', { skip: '' });
    for (const s of 'fbrl') wall(b, s, w, D, (q) => { panel(b, 'planks', 0, 0, q, h - h0, col, 0.85, 0.9); for (let f = 0; f < floors - 1; f++) { b.box('timber', 0, f * h1, 0.04, q, 0.16, 0.1, T, { skip: 'b' }); if (s !== 'f' && !sides.includes(s)) continue; const k = Math.max(2, Math.round(q / 1.5)); for (let i = 0; i < k; i++) { const x = -q / 2 + q * (i + 0.5) / k; b.quad(r() < 0.5 ? 'winLit' : 'winDark', [x - 0.42, f * h1 + 0.7, 0.05], [x + 0.42, f * h1 + 0.7, 0.05], [x + 0.42, f * h1 + 2.2, 0.05], [x - 0.42, f * h1 + 2.2, 0.05], '#fff', '#fff', [0, 0, 1, 1]); for (const e of [-1, 1]) b.beam('timber', x + e * 0.46, f * h1 + 0.6, x + e * 0.46, f * h1 + 2.3, 0.1, 0.09, '#efe0c0', 0.03); b.beam('timber', x - 0.5, f * h1 + 2.28, x + 0.5, f * h1 + 2.28, 0.1, 0.1, '#efe0c0', 0.03); const lat = '#8a6238'; for (let u = 1; u < (W.high ? 6 : 3); u++) { const v = u / (W.high ? 6 : 3); b.beam('timber', x - 0.42, f * h1 + 0.7 + v * 0.9, x + 0.42, f * h1 + 0.7 + v * 0.9, 0.035, 0.04, lat, 0.06); b.beam('timber', x - 0.42 + v * 0.84, f * h1 + 0.7, x - 0.42 + v * 0.84, f * h1 + 1.6, 0.035, 0.04, lat, 0.07); } } } });
  });
  for (const x of [-w / 2 + 0.3, 0, w / 2 - 0.3]) b.at(x, 0, d / 2, P2, () => b.beam('timber', 0, h0 - 1.1, -j, h0 - 0.05, 0.16, 0.16, T, -0.08));
  wall(b, 'f', w, d, () => { if (shop) { b.quad('flat', [-w * 0.42, 0.7, 0.04], [w * 0.42, 0.7, 0.04], [w * 0.42, 2.5, 0.04], [-w * 0.42, 2.5, 0.04], DARK, '#4a3626'); b.box('planks', 0, 0.6, 0.35, w * 0.86, 0.12, 0.8, '#a87848', { skip: '', turn: true }); W.solid(0, d / 2 + 0.35, w * 0.86, 0.8, 1); } else door(W, (r() - 0.5) * w * 0.4, 1.2, 2.1, { c: '#6b4a30', frame: T, lamp: r() < 0.3 }); });
  b.at(0, 0, j / 2, 0, () => hipRoof(W, w, D, h, Math.min(1.9, w * 0.2), { c: pick(r, TILE), eave: 0.95 })); if (collide) W.solid(0, 0, w, d, h + 1, j + 0.5); return h;
}
/** A mosque with one great dome, half domes, a porch of small ones and its minarets. */
export function mosque(W, { w = 18, big = 6.4, h = 7.5, minarets = [[-1, -1], [1, -1]], mh = 26, rings = 2, c = '#f6ead2', half = true, porch = true }) {
  const { b } = W;
  for (const s of 'fbrl') wall(b, s, w, w, (q) => { panel(b, 'stone', 0, 0, q, h, c, 0.84, 0.95); for (const y of [1.4, 4.4]) for (let i = 0; i < 5; i++) { const x = -q / 2 + q * (i + 0.5) / 5; if (s === 'f' && y < 2 && Math.abs(x) < 2) continue; archWindow(W, x, y, 0.95, 2, { shape: 'point', rise: 0.6, frame: '#e9d6b2', lit: y > 2 }); } b.box('stone', 0, h - 0.2, 0.1, q + 0.2, 0.3, 0.25, mul(c, 0.94), { skip: 'b' }); });
  b.quad('lead', [-w / 2, h, w / 2], [w / 2, h, w / 2], [w / 2, h, -w / 2], [-w / 2, h, -w / 2], '#8d9ea6'); b.cyl('stone', 0, h, 0, big * 1.12, big * 1.08, 1.6, 8, c, { flat: true });
  if (half) for (let i = 0; i < 4; i++) { const a = i * P2; dome(W, Math.sin(a) * big * 0.82, h, Math.cos(a) * big * 0.82, big * 0.62, { drum: 0.5, h: big * 0.5, windows: false, fin: null }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) dome(W, sx * (w / 2 - 1.7), h, sz * (w / 2 - 1.7), 1.4, { drum: 0.5, windows: false });
  dome(W, 0, h + 1.6, 0, big, { drum: 1.7, h: big * 0.78 });
  wall(b, 'f', w, w, () => { door(W, 0, 2, 2.8, { arch: true, stone: true, c: '#7a4a2a', steps: 1 }); b.box('flat', 0, 4.45, 0.12, 3.2, 0.7, 0.1, IZNIK[0], { skip: 'b' }); b.box('flat', 0, 4.65, 0.18, 2.6, 0.12, 0.02, GOLD, { skip: 'b' }); });
  if (porch) b.at(0, 0, w / 2 + 3, 0, () => { arcade(W, w, { n: 5, h: 2.9, rise: 1.1, top: 4.7, deep: 0, c, shape: 'point', stripe: ['#f6ead2', '#b5604a'], r: 0.2 }); b.box('stone', 0, 4.7, -1.5, w, 0.25, 3.2, c, { skip: '' }); for (let i = 0; i < 5; i++) dome(W, -w / 2 + w * (i + 0.5) / 5, 4.9, -1.5, 1.35, { drum: 0.2, windows: false, fin: i === 2 ? 'crescent' : null }); });
  W.solid(0, 0, w, w, h + 6, 0.4); for (const [sx, sz] of minarets) minaret(W, sx * (w / 2 + 1.4), sz * (w / 2 - 0.4), mh, { rings });
}
/** A covered market street: a wall of open shops under a row of small domes. */
export function bazaar(W, { n = 5, bay = 4, d = 7, h = 4.2, c = '#ecd8b6', shape = 'point', white = false }) {
  const { b, r } = W, w = n * bay, mat = white ? 'lime' : 'stone'; for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, mat, 0, 0, q, h, c, 0.8, 0.95));
  wall(b, 'f', w, d, () => { arcade(W, w, { n, h: 2.1, rise: 1.2, top: h, deep: 2.6, c, mat, shape, cap: false, wide: 0.78, back: '#5a3f2c', stripe: white ? null : ['#ecd8b6', '#b5604a'] });
    for (let i = 0; i < n; i++) { const x = -w / 2 + bay * (i + 0.5); b.box('planks', x, 0.62, -0.9, bay * 0.7, 0.12, 1.4, '#a87848', { skip: '', turn: true }); b.quad('cloth', [x - bay * 0.35, 0.05, -0.18], [x + bay * 0.35, 0.05, -0.18], [x + bay * 0.35, 0.66, -0.18], [x - bay * 0.35, 0.66, -0.18], pick(r, ['#8a2f2a', '#2f5f7a', '#8a6a2c', '#4a6a3f'])); for (let q = 0; q < (W.high ? 6 : 3); q++) { const X = x - bay * 0.28 + q * bay * (W.high ? 0.11 : 0.24), col = pick(r, ['#c24a34', '#e0a63a', '#2f7f8f', '#7d3b62', '#e9dcc0', '#5f8a3f']); if ((i + q) % 3) b.lathe('flat', X, 0.74, -0.8, [[0.12, 0], [0.24, 0.12], [0.1, 0.36], [0.14, 0.42]], 7, col); else b.blob('flat', X, 0.8, -0.7, 0.2, 0.26, 0.2, mul(col, 0.6), col, r, 0, 6, 4); } b.quad('cloth', [x - bay * 0.3, 1.7, -2.4], [x + bay * 0.3, 1.7, -2.4], [x + bay * 0.3, 3, -2.4], [x - bay * 0.3, 3, -2.4], pick(r, ['#a8392f', '#2f6a80', '#c98a2c']), pick(r, ['#7a2f2a', '#234f66', '#9a6a22'])); lantern(W, x + bay * 0.3, 2.1, -0.4); }
  });
  b.quad(white ? 'lime' : 'lead', [-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2], white ? '#fff6e4' : '#8d9ea6'); for (let i = 0; i < n; i++) dome(W, -w / 2 + bay * (i + 0.5), h, 0, bay * 0.42, { drum: 0.35, windows: false, fin: null, ...(white ? { mat: 'lime', c: '#fffaf0' } : {}) });
  W.solid(0, -0.2, w, d - 0.4, h + 1.5);
}
/** A square fountain house with tiles, a wide lead roof and taps on every side. */
export function fountain(W, x, z, { s = 3, c = '#f8ecd4' } = {}) {
  const { b } = W; b.at(x, 0, z, 0, () => { b.box('stone', 0, 0, 0, s + 1.2, 0.2, s + 1.2, '#e2d2b4'); for (const q of 'fbrl') wall(b, q, s, s, () => { panel(b, 'stone', 0, 0.2, s, 3, c); archFill(b, 'flat', 0, s * 0.6, 1.5, 0.9, 0.03, IZNIK[1], 'point'); b.quad('flat', [-s * 0.3, 0.8, 0.03], [s * 0.3, 0.8, 0.03], [s * 0.3, 1.5, 0.03], [-s * 0.3, 1.5, 0.03], IZNIK[0]); b.box('stone', 0, 0.2, 0.35, s * 0.6, 0.55, 0.6, c, { skip: 'b' }); b.quad('flat', [-s * 0.24, 0.76, 0.6], [s * 0.24, 0.76, 0.6], [s * 0.24, 0.76, 0.12], [-s * 0.24, 0.76, 0.12], '#4f97a0'); b.box('flat', 0, 1.15, 0.12, 0.08, 0.08, 0.25, GOLD, { skip: '' }); }); hipRoof(W, s, s, 3.2, 1.1, { mat: 'lead', c: '#9fb0b8', eave: 1 }); finial(W, 0, 4.3, 0, 0.8); W.solid(0, 0, s + 1.2, s + 1.2, 3.4, 0.4); });
}
/** A long boat with a high iron beak: a gondola, as black as the law of 1562 wanted it. */
export function gondola(b, x, z, turn, y = 0) {
  b.at(x, y, z, turn, () => { const L = 9.4, n = 12, sec = (t) => { const w = 0.72 * Math.sin(Math.PI * Math.min(0.985, 0.015 + t * 0.97)) ** 0.7, up = 0.42 + 1.05 * Math.abs(2 * t - 1) ** 3.2, low = -0.12 + 0.75 * Math.abs(2 * t - 1) ** 3; return [w, up, low, -L / 2 + L * t]; };
    for (let i = 0; i < n; i++) { const [w0, u0, l0, z0] = sec(i / n), [w1, u1, l1, z1] = sec((i + 1) / n); for (const s of [-1, 1]) { const q = [[s * w0 * 0.5, l0, z0], [s * w1 * 0.5, l1, z1], [s * w1, u1, z1], [s * w0, u0, z0]]; b.quad('planks', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), '#1d1b1d', '#35302f'); b.quad('planks', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), '#4a3a30'); } b.quad('planks', [-w0 * 0.5, l0 + 0.05, z0], [-w1 * 0.5, l1 + 0.05, z1], [w1 * 0.5, l1 + 0.05, z1], [w0 * 0.5, l0 + 0.05, z0], '#5a4636'); }
    b.box('flat', 0, 1.3, L / 2 - 0.02, 0.05, 0.85, 0.3, '#c9d0d4', { skip: '' }); for (let i = 0; i < 5; i++) b.box('flat', 0, 1.35 + i * 0.14, L / 2 + 0.2, 0.04, 0.07, 0.26, '#c9d0d4', { skip: '' }); b.box('cloth', 0, 0.3, -0.6, 0.95, 0.35, 1.2, '#7a2430'); b.lathe('cloth', 0, 0.5, 0.2, [[0.75, 0], [0.75, 0.8], [0.4, 1.15], [0.05, 1.25]], 8, '#2b2730', { cap: false, sz: 1.35 }); b.pole('timber', [0.7, 0.6, -2.6], [1.6, -0.3, -4.2], 0.04, 0.05, 5, '#b58a55'); });
}

/** A caique of the Bosphorus: narrow, sharp at both ends, with a carved edge. */
export function caique(b, x, z, turn, c = '#e9d3a4') {
  b.at(x, 0, z, turn, () => { const L = 7.6, n = 10, sec = (t) => { const u = Math.abs(2 * t - 1); return [0.8 * Math.sqrt(Math.max(0.004, 1 - u ** 2.2)), 0.42 + 0.75 * u ** 3.4, -0.12 + 0.5 * u ** 4, -L / 2 + L * t]; };
    for (let i = 0; i < n; i++) { const [w0, u0, l0, z0] = sec(i / n), [w1, u1, l1, z1] = sec((i + 1) / n); for (const s of [-1, 1]) { const q = [[s * w0 * 0.5, l0, z0], [s * w1 * 0.5, l1, z1], [s * w1, u1, z1], [s * w0, u0, z0]]; b.quad('planks', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), mul(c, 0.7), c); b.quad('planks', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), '#8a6238'); } b.quad('planks', [-w0 * 0.5, l0 + 0.05, z0], [-w1 * 0.5, l1 + 0.05, z1], [w1 * 0.5, l1 + 0.05, z1], [w0 * 0.5, l0 + 0.05, z0], '#a87848'); }
    for (const q of [-1.4, 0.2]) b.box('planks', 0, 0.2, q, 1.4, 0.07, 0.3, '#c79a63', { skip: '', turn: true }); b.box('cloth', 0, 0.1, 2, 1, 0.3, 1.2, '#a8392f'); for (const s of [-1, 1]) b.pole('timber', [s * 0.6, 0.6, 0], [s * 2.8, 0, -0.8], 0.05, 0.04, 5, '#c99f68'); });
}

/** A small ship with one great three-cornered sail on a yard longer than herself. */
export function felucca(b, x, z, turn, s = 1, c = '#d9b47c', sail = '#f7eed8') {
  b.at(x, 0, z, turn, () => { const L = 11, n = 10, sec = (t) => { const u = Math.abs(2 * t - 1); return [1.7 * Math.sqrt(Math.max(0.004, 1 - u ** 2.6)), 0.9 + 0.9 * u ** 3, -0.3 + 0.8 * u ** 4, -L / 2 + L * t]; };
    for (let i = 0; i < n; i++) { const [w0, u0, l0, z0] = sec(i / n), [w1, u1, l1, z1] = sec((i + 1) / n); for (const q of [-1, 1]) { const f = [[q * w0 * 0.5, l0, z0], [q * w1 * 0.5, l1, z1], [q * w1, u1, z1], [q * w0, u0, z0]]; b.quad('planks', ...(q < 0 ? f : [f[1], f[0], f[3], f[2]]), mul(c, 0.6), c); b.quad('planks', ...(q > 0 ? f : [f[1], f[0], f[3], f[2]]), '#7a5a38'); } b.quad('planks', [-w0 * 0.85, u0 - 0.35, z0], [-w1 * 0.85, u1 - 0.35, z1], [w1 * 0.85, u1 - 0.35, z1], [w0 * 0.85, u0 - 0.35, z0], '#b98a58'); }
    b.pole('timber', [0, 0.4, 1], [0, 8.4, 1.5], 0.14, 0.09, 6, '#8a6238'); b.pole('timber', [0.1, 1.9, 6.4], [0.1, 15, -3.4], 0.1, 0.05, 5, '#a87848'); const A = [0.15, 2, 6.3], B = [0.15, 14.6, -3.1], C = [1.5, 2, -4.4], m = [0.9, 6.4, -0.4]; for (const t of [[A, C, m], [C, B, m], [B, A, m]]) { b.tri('cloth', ...t, sail, '#fffaf0'); } }, 0, 0, s);
}

/* ------------------------------------------------------------------ what grows: cypress, palm, plane or fig, oleander, stone pine */
function fronds(b, r, y, n, len, lo, hi, high) {
  const seg = high ? 5 : 3; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.3, up = 0.55 + (i % 3) * 0.3, L = len * (0.85 + r() * 0.3), at = (t) => { const o = L * t * (1 - 0.18 * t); return [Math.sin(a) * o, y + up * L * t * 0.7 - L * t * t, Math.cos(a) * o]; };
    for (let k = 0; k < seg; k++) { const t0 = k / seg, t1 = (k + 1) / seg, p = at(t0), q = at(t1), w0 = 0.42 * Math.sin(Math.PI * (0.12 + t0 * 0.86)) * len / 3, w1 = 0.42 * Math.sin(Math.PI * (0.12 + t1 * 0.86)) * len / 3, cx = Math.cos(a), cz = -Math.sin(a); for (const s of [-1, 1]) { const e0 = [p[0] + cx * w0 * s, p[1] - w0 * 0.45, p[2] + cz * w0 * s], e1 = [q[0] + cx * w1 * s, q[1] - w1 * 0.45, q[2] + cz * w1 * s]; b.quad('cloth', ...(s > 0 ? [p, e0, e1, q] : [p, q, e1, e0]), lo, hi); } } }
}
export const TREE = { cypress: 0, palm: 1, plane: 2, bush: 3, pine: 4 };
export const TREES = [
  (b, r, hi) => { b.cyl('flat', 0, 0, 0, 0.2, 0.14, 1.2, 6, '#6b5038'); for (const [y, s, h] of [[0.6, 0.85, 3], [2.4, 0.95, 4], [5, 0.72, 4], [7.6, 0.36, 2.6]]) b.blob('flat', 0, y + h / 2, 0, s, h * 0.6, s, '#1f3a26', '#5a7a42', r, 0.14, hi ? 9 : 6, hi ? 7 : 5); },
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.36, 0, '#6f5a40'], [0.24, 0.6, '#8a7250'], [0.2, 7.4, '#9a8260']], 7, '#8a7250', { cap: false }); if (hi) for (let i = 1; i < 12; i++) b.cyl('flat', 0, i * 0.62, 0, 0.27, 0.22, 0.14, 7, '#6d5638'); fronds(b, r, 7.3, hi ? 15 : 9, 3, '#4a6a2c', '#93ac4c', hi); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; b.blob('flat', Math.sin(a) * 0.5, 6.7, Math.cos(a) * 0.5, 0.2, 0.45, 0.2, '#8a4a1e', '#d98a34', r, 0.2, 5, 4); } },
  (b, r, hi) => { b.lathe('flat', 0, 0, 0, [[0.75, 0, '#8a7d68'], [0.5, 0.8, '#b3a78e'], [0.42, 4.2, '#c9bfa6']], 8, '#b3a78e', { cap: false }); for (const [x, y, z, s] of [[0, 7.2, 0, 2.7], [2.2, 6.2, 0.8, 1.9], [-2.1, 6.4, -0.6, 2], [0.4, 6, -2.2, 1.9], [-0.5, 6.2, 2.1, 1.9]]) { b.pole('flat', [0, 3.6, 0], [x * 0.7, y - 0.8, z * 0.7], 0.24, 0.12, 5, '#bfb49a'); b.blob('flat', x, y, z, s, s * 0.72, s, '#3a5a24', '#a3b952', r, 0.2, hi ? 9 : 6, hi ? 6 : 4); } },
  (b, r) => { for (let i = 0; i < 4; i++) { const a = i * 1.6; b.blob('flat', Math.sin(a) * 0.35, 0.8, Math.cos(a) * 0.35, 0.55, 0.8, 0.55, '#35562a', '#86a450', r, 0.25, 6, 4); } for (let i = 0; i < 9; i++) { const a = r() * 6.28; b.blob('flat', Math.sin(a) * 0.75, 0.8 + r() * 0.8, Math.cos(a) * 0.75, 0.11, 0.1, 0.11, '#c24a6a', '#f0a0b4', r, 0, 4, 2); } },
  (b, r, hi) => { b.pole('flat', [0, 0, 0], [0.5, 6.6, 0.2], 0.32, 0.2, 7, '#8a5f44'); for (const [x, z] of [[1.6, 0.6], [-0.9, 1], [0.3, -1.4]]) b.pole('flat', [0.4, 5.6, 0.2], [x, 7.6, z], 0.13, 0.08, 5, '#8a5f44'); for (const [x, y, z, s] of [[0.4, 8.2, 0.1, 2.9], [2.2, 7.8, 0.7, 1.7], [-1.5, 7.9, 1, 1.7], [0.3, 7.9, -1.9, 1.7]]) b.blob('flat', x, y, z, s, s * 0.36, s, '#2f4f28', '#83a04a', r, 0.16, hi ? 10 : 6, hi ? 5 : 4); },
];

/* ------------------------------------------------------------------ the parts of a plan */
/** Starts a town: the batch, the list of what was built, and the helpers that put houses down. */
export function begin(ctx, high, seed) {
  const r = rng(seed), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high), trees = W.trees = []; W.plan = []; W.mill = null; const atlas = W.atlas = ctx.signs;
  const tree = (kind, x, z, s = 1, solid = true) => { trees.push([TREE[kind], x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, kind === 'plane' ? 0.9 : kind === 'bush' ? 0.7 : 0.35, 4, false); };
  /** A house with a door that opens. draw(w, d) in its own frame, front at +d/2. s: where the sign hangs. */
  const place = (id, x, z, ry, { w, d, doorX = 0, trigger = 1.6, doorZ = 0, top = 6, s = {} }, draw) => {
    b.at(x, 0, z, ry, () => {
      draw(w, d); if (s) sign(W, atlas, id, s.x ?? doorX + 1.8, s.y ?? 3.3, d / 2 + (s.z ?? 0.05), { ...s, bz: d / 2 + (s.bz ?? 0.05) });
      const t = W.world(doorX, 0, d / 2 + trigger), p = W.world(doorX, 0, d / 2 + doorZ);
      W.doors[id] = { id, x: t[0], z: t[2], doorX: p[0], doorZ: p[2], yaw: ry, top, spots: [[3, 2.6], [-3, 2.6], [4.2, 3.2], [-4.2, 3.2], [2.2, 4], [-2.2, 4]].map(([a, c]) => W.world(doorX + a, 0, d / 2 + doorZ + c)) };
    }); W.plan.push({ x, z, w, d, rot: ry, id });
  };
  const home = (make, x, z, ry, o) => { b.at(x, 0, z, ry, () => make(W, o)); W.plan.push({ x, z, w: o.w, d: o.d, rot: ry }); };
  /** Houses side by side: front line at z (ry 0 looks south, N looks north), or at x with ry ±P2. spans: [from, to, options]. */
  const row = (make, line, ry, spans, o = {}) => spans.forEach(([p, q, e = {}], i) => { const w = Math.abs(q - p) - 0.12, d = e.d || o.d || 8, m = (p + q) / 2, back = d / 2; const [x, z] = Math.abs(Math.cos(ry)) > 0.5 ? [m, line - Math.cos(ry) * back] : [line - Math.sin(ry) * back, m]; home(e.make || make, x, z, ry, { w, d, sides: i === 0 || i === spans.length - 1 ? 'lr' : '', ...o, ...e }); });
  return { r, b, W, trees, atlas, tree, place, home, row };
}
/** Is there room for a circle of radius q? */
export const free = (W, x, z, q) => !W.solids.some((s) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z; return s.r ? Math.hypot(dx, dz) < s.r + q : Math.abs(dx * c - dz * n) < s.hw + q && Math.abs(dx * n + dz * c) < s.hd + q; });

/** What the ground is made of. paved: [x, z, w, d] of stone; grass: how much grows outside the streets (0 to 1). */
export const ground = ({ streets, paved = [], grass = 0.7, base = 'rgb(0,0,0)', stoneStreets = false, seed = 5 }) => (W, high) => {
  const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht), r = rng(seed);
  g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ); const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
  soft(`rgb(0,${Math.round(235 * grass)},0)`, 5); g.fillRect(-140, -110, 280, 170); soft(stoneStreets ? 'rgb(255,0,0)' : base, 2); g.lineCap = g.lineJoin = 'round'; for (const [x0, z0, x1, z1, w] of streets) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); } g.fillRect(-66, 42, 132, 18);
  soft('rgb(255,0,0)', 1); for (const [x, z, w, d] of paved) g.fillRect(x - w / 2, z - d / 2, w, d); g.fillRect(-140, 57.4, 280, 3);
  if (!stoneStreets) { soft('rgb(0,140,0)', 2); for (let i = 0; i < 90 * grass; i++) { g.globalAlpha = 0.3; g.beginPath(); g.ellipse(-62 + r() * 124, -56 + r() * 112, 0.6 + r() * 1.8, 0.4 + r(), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }
  g.shadowBlur = 0; g.globalCompositeOperation = 'lighter';
  for (const f of W.feet) { g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0)); for (const [grow, a] of f.r ? [[0.7, 60], [0.3, 50]] : [[1.9, 28], [1.1, 34], [0.5, 50]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); } g.restore(); }
  const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
};
/** The town drawn on paper. water: more water than the harbour, [x, z, w, d]; labels: [text, x, z, size, colour]; roof: the colour of plain houses. */
export const townMap = ({ streets, water = [], bridges = [], labels = [], roof = '#d08a62', sea = '#86b6bd', seed = 6 }) => (W) => {
  const B = { minX: -74, maxX: 74, minZ: -74, maxZ: 94 }, k = 6, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(seed);
  g.fillStyle = '#ecd9a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,246,212,.18)' : 'rgba(150,105,50,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ); g.strokeStyle = g.fillStyle = '#f8ecca'; g.lineCap = 'round'; for (const [x0, z0, x1, z1, wd] of streets) { g.lineWidth = wd; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
  g.fillStyle = sea; g.fillRect(-90, 60, 180, 60); g.strokeStyle = '#4d3520'; g.lineWidth = 0.6; for (const [x, z, a, d] of water) { g.fillRect(x - a / 2, z - d / 2, a, d); g.strokeRect(x - a / 2, z - d / 2, a, d); } g.fillStyle = '#e2c792'; for (const [x, z, a, d] of bridges) { g.fillRect(x - a / 2, z - d / 2, a, d); g.strokeRect(x - a / 2, z - d / 2, a, d); }
  g.strokeStyle = 'rgba(38,96,104,.45)'; g.lineWidth = 0.35; for (let i = 0; i < 60; i++) { const x = -72 + r() * 140, z = 64 + r() * 28; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
  g.strokeStyle = '#4d3520'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-74, 60); g.lineTo(74, 60); g.stroke();
  for (const p of W.plan) { g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.4; g.strokeStyle = '#5a3b22'; g.fillStyle = p.id ? '#dcae48' : p.fill || roof; g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d); g.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d); if (!p.id) { g.lineWidth = 0.25; g.beginPath(); g.moveTo(-p.w / 2, 0); g.lineTo(p.w / 2, 0); g.stroke(); } g.restore(); }
  for (const [, x, z, s] of W.trees) { if (Math.abs(x) > 72 || z < -72) continue; g.strokeStyle = '#42692c'; g.fillStyle = 'rgba(92,130,58,.85)'; g.lineWidth = 0.35; g.beginPath(); g.arc(x, z, 1.3 * s, 0, 7); g.fill(); g.stroke(); }
  g.textAlign = 'center'; for (const [t, x, z, s, col = '#6d4c2c'] of labels) { g.fillStyle = col; g.font = `italic ${s}px Georgia, serif`; g.fillText(t, x, z); } g.restore();
  g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); return { image: c, bounds: B };
};
/** Far hills behind the town and across the water, and the land they stand on. ridges: [from, to, distance, height, depth, seed, foot]; angles clockwise from north. */
export const far = ({ ridges, colours, land = '#a9a565', plain = true, more }) => (scene, high) => {
  const P = [], C = [], ix = [], r = rng(8), n = high ? 96 : 56, c = new THREE.Color(), [lo, mid, top] = colours.map((q) => new THREE.Color(q));
  const noise = (x) => Math.sin(x * 1.7 + 1) * 0.5 + Math.sin(x * 3.9 + 4) * 0.28 + Math.sin(x * 8.3 + 2) * 0.16 + Math.sin(x * 17.1) * 0.07;
  for (const [a0, a1, d, h, deep, seed, foot = -0.4] of ridges) {
    const rows = 6, base = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, H = h * (0.72 + noise(t * 9 + seed) * 0.42) * Math.min(1, Math.sin(Math.PI * t) * 3 + 0.1); for (let k = 0; k <= rows; k++) { const u = k / rows, y = foot + H * (u ** 1.35) * (1 + 0.16 * noise(t * 40 + k * 2.1 + seed)), D = d + deep * u + noise(t * 23 + k + seed) * deep * 0.09; P.push(Math.sin(a) * D, y, 20 - Math.cos(a) * D); const s = Math.min(1, y / 95); c.copy(lo).lerp(mid, Math.min(1, s * 2.4)).lerp(top, Math.max(0, s - 0.45) * 1.5); const q = 0.82 + r() * 0.3; C.push(c.r * q, c.g * q, c.b * q); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const o = base + i * (rows + 1) + k; ix.push(o, o + rows + 1, o + 1, o + 1, o + rows + 1, o + rows + 2); }
  }
  if (P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals(); g.dispose(); const m = new THREE.Mesh(f, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'hills'; m.frustumCulled = false; scene.add(m); }
  if (plain) { const e = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-P2).translate(0, -0.35, -292), new THREE.MeshLambertMaterial({ color: land })); e.name = 'plain'; scene.add(e); }
  more?.(scene, high);
};
/** The stone front of a quay along z = 60, with a lip and mooring rings. */
export function quayFront(W, z0, { c = '#e6d6b8', low = '#6d7a5c', steps = [] } = {}) {
  const { b } = W; for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, z0, 0, () => { b.quad('stone', [-10, -6, 0], [10, -6, 0], [10, 0, 0], [-10, 0, 0], low, c); b.box('stone', 0, -0.02, -0.45, 20, 0.14, 0.9, mul(c, 1.06), { skip: 'b' }); });
  for (const x of steps) b.at(x, 0, z0, 0, () => { for (let i = 0; i < 7; i++) b.box('stone', 0, -0.45 * (i + 1), 0.25 + i * 0.4, 6, 0.45, 0.5, mul(c, 0.96), { skip: 'b' }); });
}
export { gableRoof };
