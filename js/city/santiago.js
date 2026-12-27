/**
 * Santiago de Cuba on foot, 1588. The same frame as London (js/city/town.js): x east, z south, metres, water beyond z = 60.
 * Quay and tavern on the water, a street behind them, then the plaza with the church, the house of Velázquez and the hide market.
 * Limewashed houses with red tiles and cedar galleries in the middle, palm-thatched bohíos at the edges, and the Sierra Maestra behind it all.
 */
import * as THREE from 'three';
import { Batch, mul } from '../gfx/batch.js';
import { hills } from '../gfx/hills.js';
import { rng, canvas, toTexture } from '../gfx/textures.js';
import { createWorks, gableRoof, hipRoof, lantern, lampPost, door, wall, panel, goods } from './kit.js';
import { sign } from './landmarks.js';
import { AREA, QUAY } from './town.js';
import * as K from './props.js';
import { HOUSES, NEIGHBOURS } from '../game/data/santiago.js';

const P2 = Math.PI / 2, N = Math.PI, pick = (r, a) => a[(r() * a.length) | 0];
const LIME = ['#fff6e2', '#fbe3a6', '#f6c79c', '#bfe0de', '#fff0cc', '#eeb092', '#d3e3b9', '#f3d6dd', '#fff6e2'], TILES = ['#ffc7a0', '#f7b48c', '#ffd2ae', '#eda981'];
const WOOD = '#7a4a2c', GREENS = ['#3f7a6a', '#2f6f8f', '#7a3b2c', '#86602c', '#4f7a42'];

const WALK = [{ x0: -66, x1: 66, z0: -66, z1: 59.1 }, { x0: -20.4, x1: -17.6, z0: 50, z1: 83.4 }];
const SPAWN = { x: 4, z: 51, yaw: Math.PI };
const SHIP_BERTH = { x: 22, z: 66.3 };
const STREETS = [[-66, 51, 66, 51, 17], [0, 44, 0, 18, 8], [-62, 22, 62, 22, 9], [0, 18, 0, -24, 42], [-40, 46, -40, -50, 7], [40, 46, 40, -50, 7], [-60, -52, 60, -52, 7], [-40, -28, -20, -24, 6], [40, -28, 20, -24, 6]];
const SIGNS = { muelle: ['The Quay', '#1f4f6b', 'harbour'], mercado: ['Hide Market', '#9a3b26', 'market'], taberna: ["Catalina's", '#b5562a', 'tavern'], casa: ["The Lieutenant's", '#5a2f22', 'palace', 'governor'], iglesia: ['The Church', '#5b5344', 'church'], fragua: ['The Forge', '#7a3a1e', 'shipyard', 'smith'] };

/* ------------------------------------------------------------------ houses */
/** A tall window with a turned wooden grille and shutters, as they still are in Cuba. In a wall frame. */
function reja(W, x, y, w, h, c, out = 0.32) {
  const { b } = W; b.quad('flat', [x - w / 2, y, 0.02], [x + w / 2, y, 0.02], [x + w / 2, y + h, 0.02], [x - w / 2, y + h, 0.02], '#2a1c14', '#46301f');
  if (W.r() < 0.45) b.quad('winLit', [x - w / 2 + 0.1, y + 0.1, 0.03], [x + w / 2 - 0.1, y + 0.1, 0.03], [x + w / 2 - 0.1, y + h - 0.1, 0.03], [x - w / 2 + 0.1, y + h - 0.1, 0.03], '#fff', '#fff', [0, 0, 1, 1]);
  for (const s of [-1, 1]) b.at(x + s * (w / 2 + 0.02), y, 0.04, s * -1.05, () => b.box('planks', s * w * 0.24, 0, 0, w * 0.48, h, 0.06, c, { skip: '' }));
  b.box('timber', x, y - 0.12, out / 2, w + 0.2, 0.12, out + 0.1, WOOD, { skip: '', turn: true }); b.box('timber', x, y + h, out / 2, w + 0.2, 0.12, out + 0.1, WOOD, { skip: '', turn: true });
  const n = Math.max(3, Math.round(w / 0.24)); for (let i = 0; i <= n; i++) b.cyl('timber', x - w / 2 + w * i / n, y, out, 0.035, 0.035, h, W.high ? 5 : 4, '#94613a');
}
/** Posts and a rail: a gallery along the front, at height y, d deep. */
function gallery(W, w, y, d, h, { posts = true, c = WOOD, bays = Math.max(2, Math.round(w / 2.4)), rail = true } = {}) {
  const { b } = W; if (y > 0.5) b.box('planks', 0, y - 0.16, d / 2, w, 0.16, d, '#9a6b42', { skip: '', turn: true });
  for (let i = 0; i <= bays; i++) { const x = -w / 2 + 0.1 + (w - 0.2) * i / bays; b.box('timber', x, posts ? 0 : y, d - 0.1, 0.17, posts ? y + h : h, 0.17, c); if (posts) W.round(x, d - 0.1, 0.16, y + h, false); b.beam('timber', x - 0.4, y + h - 0.05, x, y + h - 0.45, 0.09, 0.09, c, d - 0.14); }
  if (rail) { b.box('timber', 0, y + 0.95, d - 0.1, w, 0.09, 0.12, c, { skip: '' }); const n = Math.round(w / (W.high ? 0.32 : 0.6)); for (let i = 0; i < n; i++) b.box('timber', -w / 2 + w * (i + 0.5) / n, y, d - 0.1, 0.05, 0.95, 0.05, mul(c, 1.2)); }
}
/** The flag of the King of Spain's soldiers and ships: the ragged red cross of Burgundy on white. */
function burgundy(W, x, y, z, h) {
  const { b } = W, L = 2.7, H = 1.7, n = 8, y0 = y + h - H - 0.1, px = (u) => x + 0.05 + L * u, py = (v) => y0 + H * v;
  b.cyl('flat', x, y, z, 0.07, 0.04, h, 5, '#6a4b30'); b.blob('flat', x, y + h, z, 0.11, 0.11, 0.11, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
  for (let i = 0; i < n; i++) { const u = i / n, w = (i + 1) / n, uv = [u, 0, w, 1]; b.quad('flag', [px(u), y0, z], [px(w), y0, z], [px(w), y0 + H, z], [px(u), y0 + H, z], '#f7f0e0', undefined, uv);
    for (const s of [-0.03, 0.03]) for (const down of [0, 1]) { const a = down ? 1 - u : u, e = down ? 1 - w : w, t = i % 2 ? 0.1 : 0.065; b.quad('flag', [px(u), py(Math.max(0, a - t)), z + s], [px(w), py(Math.max(0, e - t)), z + s], [px(w), py(Math.min(1, e + t)), z + s], [px(u), py(Math.min(1, a + t)), z + s], '#b3272d', undefined, uv); } }
}
/** A limewashed house: 1 or 2 floors, red tiles, and a balcony or a porch. */
function casa(W, { w, d, floors = 1, wallC, trim, porch = false, sides = '', doorX = 0, plain = false, collide = true }) {
  const { b, r } = W, c = wallC || pick(r, LIME), g = trim || pick(r, GREENS), h = floors === 2 ? 6.3 : 3.7 + r() * 0.3, base = mul(pick(r, ['#c78a62', '#8fa9a0', '#b9805f', '#d9b06a']), 0.95);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'lime', 0, 0, q, h, c, 0.86, 0.88); if (s !== 'b') b.box('lime', 0, 0, 0.03, q, 0.75, 0.05, base, { skip: 'bd' }); });
  wall(b, 'f', w, d, () => {
    door(W, doorX, 1.35, 2.5, { z: 0.09, c: g, frame: WOOD, lamp: !plain && r() < 0.5 });
    const n = Math.max(1, Math.round((w - 1.8) / 2.6)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; if (Math.abs(x - doorX) > 1.45) reja(W, x, 0.75, 1.05, 1.95, g); }
    if (floors === 2) { gallery(W, w * 0.92, 3.4, 1.05, 2.55, { posts: false }); for (const x of w > 6 ? [-w * 0.28, 0, w * 0.28] : [-w * 0.22, w * 0.22]) { b.quad('planks', [x - 0.5, 3.45, 0.03], [x + 0.5, 3.45, 0.03], [x + 0.5, 5.6, 0.03], [x - 0.5, 5.6, 0.03], mul(g, 0.7), g); b.beam('timber', x, 3.45, x, 5.6, 0.05, 0.04, WOOD, 0.03); } }
    if (porch) { gallery(W, w, 0, 2.1, 2.75, { rail: false }); }
  });
  for (const s of sides) wall(b, s, w, d, (q) => { for (const x of q > 7 ? [-q * 0.25, q * 0.25] : [0]) reja(W, x, 0.95, 0.95, 1.6, g, 0.22); });
  if (porch) { const z0 = d / 2, z1 = d / 2 + 2.45; b.quad('roof', [-w / 2 - 0.2, 2.7, z1], [w / 2 + 0.2, 2.7, z1], [w / 2 + 0.2, 3.45, z0], [-w / 2 - 0.2, 3.45, z0], mul('#ffc7a0', 0.85), '#ffc7a0'); b.quad('planks', [-w / 2 - 0.2, 3.38, z0], [w / 2 + 0.2, 3.38, z0], [w / 2 + 0.2, 2.62, z1], [-w / 2 - 0.2, 2.62, z1], '#6d4a2e'); }
  const tc = pick(r, TILES), rh = Math.min(2.3, d * 0.24);
  if (r() < 0.45) hipRoof(W, w, d, h, rh, { c: tc, eave: 0.55 }); else gableRoof(W, w, d, h, rh, { c: tc, over: 0.25, eave: 0.55, sag: 0.05, barge: WOOD, gable: (gw, gh) => b.tri('lime', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], mul(c, 0.95)) });
  dressCasa(W, { w, d, h, c, g, floors, doorX, porch, plain, sides, base });
  if (collide) W.solid(0, 0, w, d, h + 1.5, 0.6);
}
/** What sun, rain and the people inside have done to a house: painted bands, plaster off the brick, pots, jars, a vine. Dice of its own, so that nothing else in town moves. */
const BLOOM = [['#8a1f5c', '#e85aa6'], ['#a8321f', '#ff7a4a'], ['#7a2a86', '#d08af0'], ['#b8761a', '#ffd25a'], ['#c9b8a0', '#fffaf0']];
function flowers(b, r, x, y, z, w, h, [lo, hi], n, deep = 0.16) { for (let i = 0; i < n; i++) { const u = (r() + r()) * 0.5 - 0.5 + (r() - 0.5) * 0.3, v = r(), s = 0.07 + r() * 0.07, leaf = i % 3 === 0; b.blob('flat', x + u * w, y + v * h, z + deep * (0.4 + r()), s * (leaf ? 1.4 : 1), s, s, leaf ? '#2f5a26' : lo, leaf ? '#86ac46' : hi, r, 0.25, 5, 3); } }
function jar(b, x, z, s, c = '#c4683c') { b.lathe('flat', x, 0, z, [[0.18 * s, 0, mul(c, 0.6)], [0.44 * s, 0.32 * s, c], [0.46 * s, 0.6 * s, mul(c, 1.1)], [0.26 * s, 0.92 * s, c], [0.31 * s, 1.0 * s, mul(c, 1.15)]], 10, c, { cap: false }); b.lathe('flat', x, 0.9 * s, z, [[0.25 * s, 0], [0.02, 0.01]], 8, '#2f2018'); }
function dressCasa(W, { w, d, h, c, g, floors, doorX, porch, plain, sides, base }) {
  const { b } = W, r = rng(900 + (W.casas = (W.casas ?? -1) + 1) * 7), white = '#fffaf0', trim = r() < 0.6 ? white : mul(c, 1.18), paint = pick(r, ['#c9573a', '#2f7f8a', '#d9a23c', '#8a4a6a', '#5a8a4a']), bloom = pick(r, BLOOM);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => {
    if (s === 'b' && !W.high) return;
    b.box('lime', 0, h - 0.34, 0.06, q + 0.12, 0.34, 0.12, trim, { skip: 'b' }); b.box('lime', 0, h - 0.62, 0.03, q, 0.12, 0.05, paint, { skip: 'b' }); b.box('lime', 0, 0.75, 0.04, q, 0.07, 0.07, trim, { skip: 'b' }); if (floors === 2) b.box('lime', 0, 3.14, 0.05, q + 0.06, 0.2, 0.1, trim, { skip: 'b' });
    for (const e of [-1, 1]) { b.box('lime', e * (q / 2 - 0.2), 0, 0.05, 0.42, h - 0.3, 0.1, trim, { skip: 'bd' }); if (W.high) for (let y = 0.9; y < h - 0.6; y += 0.62) b.box('lime', e * (q / 2 - 0.2), y, 0.07, 0.46, 0.05, 0.1, mul(c, 0.8), { skip: 'bd' }); }
    const n = Math.round(q / 0.62); if (W.high && (s === 'f' || s === 'b')) for (let i = 0; i < n; i++) b.box('timber', -q / 2 + q * (i + 0.5) / n, h - 0.46, 0.3, 0.12, 0.13, 0.5, '#6d4529', { skip: 'bt' }); // rafter ends
    if (s !== 'f' && r() < 0.8) { const x = (r() < 0.5 ? -1 : 1) * q * (0.3 + r() * 0.06), y = 0.86 + r() * 0.5, W2 = 0.35 + r() * 0.5; for (let k = 0; k < 3; k++) { const ww = W2 * [0.7, 1, 0.55][k]; b.quad('brick', [x - ww, y + k * 0.19, 0.022], [x + ww * 0.8, y + k * 0.19, 0.022], [x + ww, y + k * 0.19 + 0.19, 0.022], [x - ww * 0.8, y + k * 0.19 + 0.19, 0.022], '#d99a78', '#eab694'); } } // where the plaster fell off
    if (s !== 'f' && s !== 'b' && !sides.includes(s)) { const x = 0; b.box('lime', x, 1.1, 0.05, 1.3, 1.75, 0.08, trim, { skip: 'b' }); b.at(0, 0, 0.09, 0, () => reja(W, x, 1.2, 0.95, 1.45, g, 0.2)); }
    if (s === 'l' || s === 'r') { b.at(0, h + 0.55, 0.03, 0, () => { b.lathe('flat', 0, 0, 0, [[0.36, 0], [0.3, 0.06]], 10, trim, { cap: false }); b.lathe('flat', 0, 0, 0, [[0.28, 0], [0.27, 0.03]], 10, '#4a3626'); }, P2); }
  });
  wall(b, 'f', w, d, () => {
    if (!porch) { // a painted hood on two scrolls over the door
      const y = 2.72; b.box('lime', doorX, y, 0.16, 2.05, 0.15, 0.36, trim, { skip: 'b' }); b.box('lime', doorX, y + 0.15, 0.2, 2.3, 0.1, 0.46, mul(trim, 0.95), { skip: 'b' }); for (const e of [-1, 1]) { b.box('lime', doorX + e * 0.92, 0, 0.05, 0.24, y, 0.12, trim, { skip: 'bd' }); b.box('lime', doorX + e * 0.92, y - 0.3, 0.12, 0.2, 0.3, 0.24, paint, { skip: 'b' }); } if (floors === 1) b.tri('lime', [doorX - 0.9, y + 0.25, 0.2], [doorX + 0.9, y + 0.25, 0.2], [doorX, y + 0.66, 0.2], c);
      if (r() < 0.75) { const e = doorX > 0 ? -1 : 1; lantern(W, doorX + e * 1.5, 2.15, 0.42, true, 0.9); }
    }
    b.box('stone', doorX, 0, porch ? 0.5 : 0.42, 2.2, 0.14, 0.8, '#efdcb8', { skip: 'bd' });
    const n = Math.max(1, Math.round((w - 1.8) / 2.6)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; if (Math.abs(x - doorX) <= 1.45) continue; b.box('lime', x, 2.84, 0.18, 1.5, 0.13, 0.42, trim, { skip: 'b' }); if (r() < 0.7) { b.box('flat', x, 0.62, 0.52, 1.0, 0.16, 0.24, '#b5643c', { skip: '' }); flowers(b, r, x, 0.78, 0.42, 0.95, 0.14, pick(r, BLOOM), W.high ? 11 : 5, 0.12); } }
    if (floors === 2) for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.3 + 0.5; if (r() < 0.7) { b.lathe('flat', x, 4.42, 0.98, [[0.1, 0], [0.16, 0.2]], 7, '#b5643c'); flowers(b, r, x, 4.62, 0.9, 0.42, 0.2, pick(r, BLOOM), W.high ? 7 : 4, 0.1); } }
    if (!plain && r() < 0.6) { // bougainvillea up one corner and along under the eaves
      const e = doorX > 0 ? -1 : 1, x = e * (w / 2 - 0.42), top = Math.min(h - 0.5, 3.4), k = W.high ? 1 : 0.32; b.pole('flat', [x, 0, 0.14], [x - e * 0.1, top * 0.6, 0.12], 0.07, 0.05, 5, '#6d563f'); b.pole('flat', [x - e * 0.1, top * 0.6, 0.12], [x - e * 0.5, top, 0.14], 0.05, 0.03, 5, '#6d563f');
      flowers(b, r, x - e * 0.05, 1.3, 0.1, 0.8, top - 1.3, bloom, 60 * k | 0, 0.2); flowers(b, r, x - e * 1.1, top - 0.35, 0.1, 2.3, 0.6, bloom, 70 * k | 0, 0.24);
    }
    const Z = porch ? 2.7 : 0.75, side = doorX > 0 ? -1 : 1; if (r() < 0.7) { const x = Math.max(-w / 2 + 0.6, Math.min(w / 2 - 0.6, doorX + side * 1.65)); jar(b, x, Z, 0.75 + r() * 0.35, pick(r, ['#c4683c', '#d98a52', '#a85a38'])); } if (r() < 0.5) { const x = doorX - side * 1.5; if (Math.abs(x) < w / 2 - 0.4) { b.lathe('flat', x, 0, Z, [[0.2, 0], [0.3, 0.42], [0.34, 0.46]], 8, '#b5643c', { cap: false }); flowers(b, r, x, 0.46, Z - 0.15, 0.6, 0.45, pick(r, BLOOM), W.high ? 14 : 6, 0.3); } }
  });
}
/** A palm-thatched house of poles and palm boards. */
function bohio(W, { w = 6, d = 4.6, open = false, collide = true } = {}) {
  const { b, r } = W, h = 2.1, c = pick(r, ['#c9a878', '#b99468', '#d6b88a']);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl('timber', sx * (w / 2 - 0.1), 0, sz * (d / 2 - 0.1), 0.12, 0.1, h + 0.3, 6, '#7b5a3a');
  if (!open) for (const s of 'fbrl') wall(b, s, w - 0.3, d - 0.3, (q) => { if (s === 'f') { for (const e of [-1, 1]) b.box('planks', e * (q / 4 + 0.32), 0, 0, q / 2 - 0.62, h, 0.08, c, { turn: true, skip: 'bd' }); b.quad('flat', [-0.65, 0, -0.03], [0.65, 0, -0.03], [0.65, h, -0.03], [-0.65, h, -0.03], '#241811', '#3b281a'); } else b.box('planks', 0, 0, 0, q, h, 0.08, mul(c, 0.9), { turn: true, skip: 'bd' }); });
  hipRoof(W, w, d, h, 2.9, { mat: 'thatch', c: pick(r, ['#fff2cf', '#e6d2a2', '#f3deb0']), eave: 0.85 }); b.beam('timber', -w / 2 + d / 2, h + 2.95, w / 2 - d / 2, h + 2.95, 0.22, 0.3, '#7b5a3a', -0.15);
  if (collide && !open) W.solid(0, 0, w, d, 4, 0.8);
}

/* ------------------------------------------------------------------ trees: royal palm, coconut, ceiba, plantain */
function fronds(b, r, y, n, len, droop, lo, hi, high, lift = 0.5) {
  const seg = high ? 5 : 3;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.3, up = lift + (i % 3) * 0.28, L = len * (0.85 + r() * 0.3), at = (t) => { const o = L * t * (1 - 0.18 * t); return [Math.sin(a) * o, y + up * L * t * 0.7 - droop * L * t * t, Math.cos(a) * o]; };
    for (let k = 0; k < seg; k++) { const t0 = k / seg, t1 = (k + 1) / seg, p = at(t0), q = at(t1), w0 = 0.52 * Math.sin(Math.PI * (0.12 + t0 * 0.86)) * (len / 3), w1 = 0.52 * Math.sin(Math.PI * (0.12 + t1 * 0.86)) * (len / 3), cx = Math.cos(a), cz = -Math.sin(a), c0 = k ? hi : lo;
      for (const s of [-1, 1]) { const e0 = [p[0] + cx * w0 * s, p[1] - w0 * 0.45, p[2] + cz * w0 * s], e1 = [q[0] + cx * w1 * s, q[1] - w1 * 0.45, q[2] + cz * w1 * s]; b.quad('cloth', ...(s > 0 ? [p, e0, e1, q] : [p, q, e1, e0]), c0, hi); } } }
}
const TREES = [
  (b, r, high) => { b.lathe('flat', 0, 0, 0, [[0.36, 0, '#a89e8c'], [0.27, 0.8, '#c4bba8'], [0.33, 4.4, '#d8d0be'], [0.22, 8.4, '#cfc7b5']], 8, '#cfc7b5', { cap: false }); b.lathe('flat', 0, 8.3, 0, [[0.24, 0, '#7fa04a'], [0.19, 1.3, '#93b558'], [0.05, 1.7, '#93b558']], 7, '#7fa04a'); fronds(b, r, 9.7, high ? 13 : 9, 3.5, 0.95, '#3f6a2a', '#7da23e', high, 0.55); },
  (b, r, high) => { let p = [0, 0, 0]; for (let i = 0; i < 6; i++) { const q = [0.07 * (i + 1) ** 1.55, (i + 1) * 1.12, 0]; b.pole('flat', p, q, 0.23 - i * 0.017, 0.215 - i * 0.017, 7, i % 2 ? '#a08a68' : '#8d7858'); p = q; } b.at(p[0], 0, 0, 0, () => { fronds(b, r, p[1], high ? 12 : 8, 3, 1.2, '#4b7a2c', '#a4bd4a', high, 0.62); for (let i = 0; i < 5; i++) { const a = i * 1.26; b.blob('flat', Math.sin(a) * 0.28, p[1] - 0.22, Math.cos(a) * 0.28, 0.17, 0.2, 0.17, '#5b6a24', '#a4a03c', r, 0, 6, 4); } }); },
  (b, r, high) => { b.lathe('flat', 0, 0, 0, [[1.5, 0, '#8f8676'], [0.9, 0.9, '#aaa190'], [0.8, 5, '#b8b0a0'], [0.6, 7.4, '#a59c8b']], 9, '#aaa190', { cap: false }); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.tri('cloth', [0, 2.6, 0], [Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6], [Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3], '#978e7d'); }
    for (const [x, y, z, s] of [[0, 9.6, 0, 3], [3.4, 8.8, 0.6, 2.3], [-3.2, 8.9, -0.8, 2.4], [0.5, 8.7, -3.3, 2.3], [-0.4, 8.6, 3.3, 2.2], [2.2, 10.4, -1.8, 1.8], [-2, 10.5, 1.7, 1.9]]) { b.pole('flat', [0, 6.6, 0], [x * 0.8, y - 0.6, z * 0.8], 0.3, 0.14, 5, '#a59c8b'); b.blob('flat', x, y, z, s, s * 0.55, s, '#2f5220', '#86aa44', r, 0.16, high ? 10 : 7, high ? 6 : 4); if (high) for (let i = 0; i < 5; i++) { const a = i * 2.4 + s, q = 0.45 + (i % 3) * 0.24, k = s * (0.36 + r() * 0.12); b.blob('flat', x + Math.cos(a) * s * q, y + s * 0.42 * (1.15 - q * 0.8), z + Math.sin(a) * s * q, k, k * 0.62, k, '#3f6a28', i % 2 ? '#a2c254' : '#8db348', r, 0.22, 6, 4); } } },
  (b, r, high) => { b.cyl('flat', 0, 0, 0, 0.17, 0.1, 1.6, 7, '#93a45e'); for (let i = 0; i < (high ? 10 : 6); i++) { const a = i * 2.4, L = 1.7 + r() * 0.7, S = Math.sin(a), Q = Math.cos(a), up = 1.1 + r() * 0.5, seg = high ? 6 : 2, at = (t) => [S * L * t, 1.5 + up * 2 * t - up * 2.1 * t * t, Q * L * t];
    for (let k = 0; k < seg; k++) { const p = at(k / seg), q = at((k + 0.86) / seg), w0 = 0.33 * Math.sin(Math.PI * (0.1 + k / seg * 0.82)), w1 = 0.33 * Math.sin(Math.PI * (0.1 + (k + 0.86) / seg * 0.82)); for (const e of [-1, 1]) { const e0 = [p[0] + Q * w0 * e, p[1] - w0 * 0.3, p[2] - S * w0 * e], e1 = [q[0] + Q * w1 * e, q[1] - w1 * 0.42, q[2] - S * w1 * e]; b.quad('cloth', ...(e > 0 ? [p, e0, e1, q] : [p, q, e1, e0]), k % 2 ? '#5c9434' : '#4c862e', '#a4c850'); } } }
    b.pole('flat', [0, 1.7, 0], [0.42, 1.55, 0.2], 0.05, 0.03, 4, '#6d7a3a'); for (let i = 0; i < 7; i++) b.blob('flat', 0.4 + Math.sin(i * 2.1) * 0.1, 1.5 - i * 0.05, 0.2 + Math.cos(i * 2.1) * 0.1, 0.045, 0.11, 0.045, '#8a9a2f', '#d8cf4a', r, 0, 5, 3); },
];

/* ------------------------------------------------------------------ the town */
function build(ctx, high, pack = null) {
  const r = rng(1515), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high, pack), trees = W.trees = []; W.plan = []; W.mill = null; const atlas = W.atlas = ctx.signs;
  const tree = (k, x, z, s = 1, solid = true) => { trees.push([k, x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, k === 2 ? 1.5 : 0.35, 4, false); };
  /** A house with a door that opens. draw(w, d) in its own frame, front at +d/2. */
  const place = (id, x, z, ry, { w, d, doorX = 0, trigger = 1.6, doorZ = 0, top = 6, s }, draw) => {
    b.at(x, 0, z, ry, () => {
      draw(w, d); sign(W, atlas, id, s.x, s.y, d / 2 + (s.z ?? 0.05), { ...s, bz: d / 2 + (s.bz ?? 0.05) });
      const t = W.world(doorX, 0, d / 2 + trigger), p = W.world(doorX, 0, d / 2 + doorZ);
      W.doors[id] = { id, x: t[0], z: t[2], doorX: p[0], doorZ: p[2], yaw: ry, top, spots: [[3, 2.6], [-3, 2.6], [4.2, 3.2], [-4.2, 3.2], [2.2, 4], [-2.2, 4]].map(([a, c]) => W.world(doorX + a, 0, d / 2 + doorZ + c)) };
    }); W.plan.push({ x, z, w, d, rot: ry, id });
  };
  const home = (x, z, ry, o) => { b.at(x, 0, z, ry, () => casa(W, o)); W.plan.push({ x, z, w: o.w, d: o.d, rot: ry, kind: 'house' }); };
  const hut = (x, z, ry, o = {}) => { b.at(x, 0, z, ry, () => bohio(W, o)); W.plan.push({ x, z, w: o.w || 6, d: o.d || 4.6, rot: ry, kind: 'hut' }); };

  /* the six houses */
  place('muelle', -13, 37.6, 0, { w: 12, d: 8.4, doorZ: 2.2, trigger: 3, s: { x: 7.4, y: 3.9, z: -0.2, bx: 0, by: 3.75, bz: 0.1 } }, (w, d) => { casa(W, { w, d, wallC: '#cfe6e2', trim: '#2f6f8f', porch: true, sides: 'lr' }); K.barrel(W, 4.6, d / 2 + 1.1); K.crate(W, -4.6, d / 2 + 1.1, 0.8, 0, 0.3); K.sack(W, 3.7, d / 2 + 1); });
  place('taberna', 19, 37, 0, { w: 15, d: 9, doorZ: 0.4, trigger: 1.4, s: { x: 8, y: 3.4, z: -0.4, bx: 0, by: 2.5, bz: 0.75 } }, (w, d) => {
    for (const x of [-w / 2 + 0.3, -w / 6, w / 6, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) { b.cyl('timber', x, 0, z, 0.17, 0.14, 2.8, 7, '#8a6340'); if (z > 0) W.round(x, z, 0.2, 3, false); }
    hipRoof(W, w, d, 2.6, 4, { mat: 'thatch', c: '#fff0c8', eave: 1.1 }); wall(b, 'b', w, d, (q) => panel(b, 'lime', 0, 0, q, 2.7, '#f3b27e')); b.box('planks', 0, 0, -1.6, 8, 1.1, 0.8, '#b98450'); goods(W, 0, 1.1, -1.6, 7.4, 0.5, high ? 12 : 6); b.box('flat', 0, 0, -3.6, 9, 2, 0.5, '#5a3b24'); goods(W, 0, 2, -3.6, 8.4, 0.4, 8);
    W.solid(0, -2.4, w, 3.6, 3, 0.4); for (const x of [-4.6, 4.6]) { b.at(x, 0, 1.6, 0, () => K.bench(W, 0, 0, true)); lantern(W, x, 2.1, 1.6); } for (const x of [-6.2, 6.2]) { b.blob('flat', x, 0.3, d / 2 + 1.4, 0.7, 0.42, 0.6, '#5f8a2a', '#c6dc55', r, 0.3, 9, 5); W.round(x, d / 2 + 1.4, 0.7, 1); }
    b.lathe('flat', 2.4, 0.1, -0.6, [[0.3, 0], [0.5, 0.3], [0.42, 0.7]], 9, '#2f2b2a', { cap: false }); W.smoke(2.4, 6.8, -0.6);
  });
  place('casa', -29, -4, P2, { w: 20, d: 13, doorZ: 0, trigger: 1.7, top: 8.6, s: { x: 4.6, y: 3, z: 0.05, board: false } }, (w, d) => {
    const st = '#f4e6c8'; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, 3.9, st, 0.85, 0.9); panel(b, 'lime', 0, 3.9, q, 3.4, '#fff4dc', 0.92, 0.85); });
    wall(b, 'f', w, d, () => { door(W, 0, 2.1, 2.7, { arch: true, stone: true, c: '#6b3d22', steps: 1 }); for (const x of [-7.6, -4.4, 4.4, 7.6]) reja(W, x, 0.95, 1.2, 2.2, '#5a3422');
      b.box('planks', 0, 3.85, 0.8, w * 0.96, 0.2, 1.6, '#8a5a36', { skip: '', turn: true }); // the closed cedar balcony, a screen of crossed laths from end to end
      for (const y of [4.05, 5, 6.7]) b.box('timber', 0, y, 1.5, w * 0.96, 0.14, 0.16, '#5f371f', { skip: '' }); for (let i = 0; i <= 12; i++) b.box('timber', -w * 0.48 + w * 0.96 * i / 12, 4, 1.5, 0.16, 2.9, 0.16, '#5f371f');
      b.quad('flat', [-w * 0.48, 4.1, 1.42], [w * 0.48, 4.1, 1.42], [w * 0.48, 6.7, 1.42], [-w * 0.48, 6.7, 1.42], '#3d2415', '#55331f'); const n = high ? 60 : 24; for (let i = 0; i < n; i++) { const x = -w * 0.48 + w * 0.96 * (i + 0.5) / n; b.beam('timber', x - 0.32, 5.1, x + 0.32, 6.65, 0.05, 0.04, '#9a6238', 1.46); b.beam('timber', x + 0.32, 5.1, x - 0.32, 6.65, 0.05, 0.04, '#8a5530', 1.47); }
      for (const x of [-8, -4, 0, 4, 8]) b.beam('timber', x, 3.2, x, 3.85, 0.18, 0.6, '#5f371f', 0.1); });
    for (const s of 'lr') wall(b, s, w, d, () => { for (const x of [-3.4, 3.4]) { reja(W, x, 1, 1, 1.9, '#5a3422', 0.2); reja(W, x, 4.4, 1, 1.9, '#5a3422', 0.2); } });
    hipRoof(W, w, d, 7.3, 2.7, { c: TILES[0], eave: 1.75 }); W.solid(0, 0, w, d, 9, 1.6); burgundy(W, 8.6, 9.2, 0, 4); lantern(W, -2, 2.5, 0.4 + d / 2);
  });
  place('mercado', 28.5, -4, -P2, { w: 20, d: 11, doorZ: 0.6, trigger: 1.6, s: { x: 5.4, y: 3.4, z: 0.4, bx: 0, by: 2.85, bz: 1 } }, (w, d) => {
    for (const x of [-9.6, -4.8, 0, 4.8, 9.6]) for (const z of [-5, 0, 5]) { if (!x && z === 5) continue; b.cyl('timber', x, 0, z, 0.18, 0.15, 3.1, 7, '#7d5a3a'); W.round(x, z, 0.22, 3, false); }
    gableRoof(W, w, d, 3, 3.3, { mat: 'thatch', c: '#f6e3b4', over: 0.9, eave: 1.2, sag: 0.2, barge: '#7d5a3a', gable: () => {} });
    for (let i = 0; i < 5; i++) { const x = -8 + i * 1.5; for (let q = 0; q < 7; q++) b.box('flat', x + (r() - 0.5) * 0.12, q * 0.16, -2.6, 1.25, 0.15, 2.1 + r() * 0.3, pick(r, ['#8a5a36', '#a87448', '#6d452b', '#c49a6c', '#4d3323']), { skip: 'd' }); } W.solid(-5, -2.6, 7.6, 2.4, 1.2);
    for (let i = 0; i < 4; i++) { b.pole('timber', [2.2 + i * 1.9, 0, -4.2], [2.2 + i * 1.9, 2.4, -4.2], 0.06, 0.06, 5, '#7d5a3a'); if (i < 3) b.quad('cloth', [2.35 + i * 1.9, 0.45, -4.15], [3.95 + i * 1.9, 0.55, -4.15], [3.85 + i * 1.9, 2.3, -4.2], [2.45 + i * 1.9, 2.35, -4.2], ['#a87448', '#7a4a2c', '#d0a878'][i], ['#c49a6c', '#94603a', '#e8c89a'][i]); } b.beam('timber', 2, 2.4, 8.1, 2.4, 0.09, 0.09, '#7d5a3a', -4.2);
    b.box('planks', 5, 0.8, 1.5, 6, 0.1, 1.2, '#bf935f', { skip: '', turn: true }); for (const x of [2.3, 7.7]) b.box('timber', x, 0, 1.5, 0.12, 0.8, 1, WOOD); goods(W, 5, 0.9, 1.5, 5.6, 0.8, high ? 12 : 7); W.solid(5, 1.5, 6, 1.2, 1); for (const x of [-6, -5.2, -4.5]) K.sack(W, x, 1.6 + r() * 0.5); K.barrel(W, -7.6, 1.5); lantern(W, 0, 2.5, 0); lantern(W, -6, 2.5, 3);
  });
  place('iglesia', 0, -37, 0, { w: 15, d: 26, doorZ: 0.3, trigger: 2, top: 9, s: { x: 4.6, y: 3.2, z: 0.05, board: false } }, (w, d) => {
    const c = '#fffaf0', h = 7.4; for (const s of 'fbrl') wall(b, s, w, d, (q) => panel(b, 'lime', 0, 0, q, h, c, 0.88, 0.94));
    gableRoof(W, d, w, h, 4, { c: TILES[1], over: 0, eave: 0, n: 1, ends: '', barge: WOOD }); // turned by the next line for the nave
  });
  // the nave roof runs north, behind a stepped white front with a bell wall
  b.at(0, 0, -37, 0, () => {
    const c = '#fffaf0', d = 26, w = 15; wall(b, 'f', w, d, () => {
      const steps = [[7.6, 9], [6.2, 10.4], [4.2, 11.6]]; for (const [hw, y] of steps) b.box('lime', 0, 7, -0.3, hw * 2, y - 7, 0.9, c, { skip: '' }); for (const x of [-7.2, 7.2]) { b.box('lime', x, 0, 0.1, 1, 9.4, 0.7, '#f5ead2'); b.lathe('stone', x, 9.4, 0.1, [[0.45, 0], [0.5, 0.4], [0.12, 1.2], [0.2, 1.4], [0.02, 1.7]], 8, '#fff1d4'); }
      b.box('lime', 0, 11.6, -0.3, 5.6, 3.4, 0.9, c, { skip: '' }); b.tri('lime', [-2.9, 15, 0.16], [2.9, 15, 0.16], [0, 16.7, 0.16], c); b.tri('lime', [2.9, 15, -0.76], [-2.9, 15, -0.76], [0, 16.7, -0.76], c); for (const s of [-1, 1]) b.quad('roof', ...(s > 0 ? [[3.1, 14.9, 0.3], [3.1, 14.9, -0.9], [0, 16.8, -0.9], [0, 16.8, 0.3]] : [[-3.1, 14.9, -0.9], [-3.1, 14.9, 0.3], [0, 16.8, 0.3], [0, 16.8, -0.9]]), TILES[0]);
      for (const x of [-1.35, 1.35]) { b.quad('flat', [x - 0.6, 12.2, 0.17], [x + 0.6, 12.2, 0.17], [x + 0.6, 14.2, 0.17], [x - 0.6, 14.2, 0.17], '#33454f', '#5c7682'); b.lathe('flat', x, 12.75, 0.2, [[0.42, 0], [0.34, 0.15], [0.24, 0.6], [0.05, 0.8]], 9, '#b98a35'); }
      b.box('timber', 0, 16.6, -0.3, 0.14, 1.7, 0.14, '#3a2c20'); b.box('timber', 0, 17.5, -0.3, 0.9, 0.14, 0.14, '#3a2c20'); door(W, 0, 2.6, 3.4, { arch: true, stone: true, c: '#6b3d22', steps: 2 }); b.at(0, 8.3, 0.16, 0, () => b.lathe('flat', 0, 0, 0, [[0.95, 0], [0.8, 0.05]], 14, '#4a6a7a'), P2);
      for (const x of [-4.6, 4.6]) { b.quad('flat', [x - 0.5, 3.4, 0.03], [x + 0.5, 3.4, 0.03], [x + 0.5, 5.4, 0.03], [x - 0.5, 5.4, 0.03], '#3c4f58', '#5c7682'); } });
    for (const s of 'lr') wall(b, s, w, d, () => { for (const x of [-9, -3, 3, 9]) { b.box('lime', x + 3, 0, 0.45, 1, 5.6, 0.9, '#f5ead2'); b.quad('flat', [x - 0.45, 3.6, 0.03], [x + 0.45, 3.6, 0.03], [x + 0.45, 5.6, 0.03], [x - 0.45, 5.6, 0.03], '#3c4f58', '#5c7682'); } });
    W.solid(0, 0, w + 1.6, d + 0.6, 12, 0.3);
  });
  place('fragua', 48, 7, -P2, { w: 12, d: 8, doorZ: 0.4, trigger: 1.5, s: { x: 4.8, y: 3.3, z: 0.4, bx: 0, by: 2.75, bz: 1 } }, (w, d) => {
    for (const x of [-5.8, 5.8]) for (const z of [-3.8, 3.8]) { b.box('timber', x, 0, z, 0.24, 3, 0.24, WOOD); W.round(x, z, 0.24, 3, false); } wall(b, 'b', w, d, (q) => panel(b, 'stone', 0, 0, q, 3, '#d8b898')); for (const s of 'lr') wall(b, s, w, d, (q) => panel(b, 'lime', 0, 0, q, 3, '#e3ab84'));
    hipRoof(W, w, d, 3, 2.3, { c: TILES[3], eave: 0.9 }); b.box('brick', -3, 0, -2.4, 3, 1.1, 2, '#ffd2b8'); b.box('brick', -3, 1.1, -3.1, 3, 3.6, 0.7, '#e6b498'); b.quad('glow', [-4.1, 1.12, -1.6], [-1.9, 1.12, -1.6], [-1.9, 1.12, -2.7], [-4.1, 1.12, -2.7], '#ff9a3c'); W.halo(-3, 1.5, -2, 1.4, 1); W.smoke(-3, 6, -3); W.solid(-3, -2.4, 3, 2.2, 3);
    b.box('timber', 0.6, 0, -0.6, 0.7, 0.6, 0.7, '#5a3b24'); b.box('flat', 0.6, 0.6, -0.6, 0.9, 0.3, 0.35, '#3b3d42'); W.round(0.6, -0.6, 0.5, 1); for (let i = 0; i < 6; i++) b.lathe('flat', 2 + (i % 3) * 1.1, i > 2 ? 0.75 : 0, -3 + (i > 2 ? 0 : 0.7), [[0.2, 0], [0.36, 0.18], [0.3, 0.55], [0.36, 0.6]], 9, pick(r, ['#c8703c', '#d98850', '#b05c30']), { cap: false }); b.box('planks', 3.1, 0.62, -3, 3.6, 0.1, 0.8, '#a87a4b', { skip: '' });
  });

  /* the streets */
  const row = (z, ry, xs, o = {}) => xs.forEach(([x0, x1, q = {}], i) => { const w = x1 - x0, d = q.d || o.d || 8; home((x0 + x1) / 2, z + (ry ? d / 2 : -d / 2), ry, { w: w - 0.12, d, floors: r() < 0.32 ? 2 : 1, sides: i === 0 || i === xs.length - 1 ? 'lr' : '', doorX: (r() - 0.5) * (w - 3.4), ...o, ...q }); });
  row(42, 0, [[-65, -57], [-57, -50], [-50, -44]]); row(42, 0, [[-36, -28, { floors: 2 }], [-28, -20.5]]); row(42, 0, [[4.6, 11, { floors: 1 }]]); row(42, 0, [[27.5, 36, { floors: 2 }]]); row(42, 0, [[44, 51.5], [51.5, 58], [58, 65]]);
  row(27, N, [[-62, -54.5], [-54.5, -44]], { d: 5.6 }); row(27, N, [[-36, -28.5]], { d: 5.6 }); row(27, N, [[44, 52], [52, 60]], { d: 5.6 });
  row(17, 0, [[-60, -52.5], [-52.5, -44]], { d: 7 }); row(17, 0, [[-35.5, -22.3, { d: 8, floors: 2 }], [22.3, 35.5, { d: 8, floors: 2, wallC: '#fbe3a6' }]]);
  row(-24, 0, [[-22, -10.6, { floors: 2, d: 8, wallC: '#f6c79c' }], [10.6, 22, { floors: 2, d: 8, wallC: '#bfe0de' }]]);
  for (const [x, z, ry, w, d, f] of [[-48.5, -3, P2, 9, 9, 1], [-48.5, -13, P2, 9, 9, 1], [48.5, -8.5, -P2, 9, 9, 1], [48.5, -19, -P2, 9, 9, 2], [-48, -24.5, P2, 10, 8, 1]]) home(x, z, ry, { w, d, floors: f, sides: 'lr' });
  for (const [x, z, ry] of [[-50, -39, P2], [-59, -30, 0.4], [51, -33, -P2], [59, -41, -1.2], [-30, -60, 0.1], [-14, -60.5, -0.1], [18, -60, 0.05], [33, -60.5, 0], [52, -58, -0.5], [-51, -59, 0.6], [-28, -41, N], [28, -41, N], [60, 6, -P2], [-61, 4, 1.3]]) hut(x, z, ry, { w: 5.6 + r() * 1.4, d: 4.4 });
  for (const [x0, z0, x1, z1] of [[-22, 12.8, -22, 8.4], [22, 12.8, 22, 8.4], [-10.3, -32, -8.3, -32], [8.3, -32, 10.3, -32], [-35.7, 33.7, -21, 33.7]]) K.gardenWall(W, x0, z0, x1, z1, 2.1, 'lime');
  hut(35, 31, 0, { w: 5, d: 4, open: true });

  /* the plaza: a cross on steps, a ceiba, benches, a few awnings */
  b.at(0, 0, 2, 0, () => { b.lathe('stone', 0, 0, 0, [[2.2, 0], [2.2, 0.3], [1.6, 0.3], [1.6, 0.6], [1, 0.6], [1, 0.9]], 8, '#fff1d4', { flat: true }); b.box('timber', 0, 0.9, 0, 0.26, 4, 0.26, '#5a3b24'); b.box('timber', 0, 3.6, 0, 1.9, 0.24, 0.24, '#5a3b24', { skip: '' }); W.round(0, 0, 2, 4); });
  tree(2, -10, -9, 1.05); tree(2, 12.5, 9.5, 0.8); for (const [x, z] of [[-10, -4.6], [-5.4, -9.6]]) K.bench(W, x, z); [[-14, 8.6, 0.35, 0], [-8.2, 12.6, 0.1, 4], [14.5, -14.5, -0.8, 2]].forEach(([x, z, t, i]) => K.stall(W, x, z, t, i));
  for (const [x, z] of [[-17.5, -19.5], [17.5, -19.5], [-17.5, 14.5], [19, 14.8]]) tree(0, x, z, 1.05); K.cart(W, 16, 2.4, 0.5, 'sacks'); K.horse(W, 14.4, -3.4, 2.1, '#8a6a48');
  for (const [x, z] of [[-19.4, 6], [19.4, -16.5], [-6.6, 18.3], [6.6, 18.3], [-36, 23], [36, 24.5], [-44, 1.5], [44, 13.2], [-7, 45.2], [13, 45], [-30, 57.6], [6, 57.8], [38, 57.8], [58, 57.6], [-54, 57.6]]) lampPost(W, x, z, 2.9);

  /* the quay, a jetty, boats and nets */
  for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, QUAY, 0, () => { b.quad('stone', [-10, -6, 0], [10, -6, 0], [10, 0, 0], [-10, 0, 0], '#6d7a5c', '#f0dcb4'); if (Math.abs(x + 10) < 70) { b.box('planks', 0, -0.14, -0.6, 20, 0.2, 1.7, '#c79f6c', { skip: 'b', turn: true }); for (let i = 0; i < 4; i++) b.box('timber', -7.5 + i * 5, -5, 0.2, 0.34, 5.4, 0.34, '#836245'); } });
  b.at(-19, 0, 71.5, 0, () => { b.box('planks', 0, -0.2, 0, 3.4, 0.24, 25, '#c79f6c', { skip: '' }); for (let z = -10; z <= 12; z += 3.2) for (const s of [-1, 1]) b.cyl('timber', s * 1.65, -6, z, 0.2, 0.17, 7, 7, '#836245'); }); K.crate(W, -18, 81.8, 0.8, 0, 0.2); K.barrel(W, -20, 82); lampPost(W, -17.7, 74, 2.7);
  for (const x of [-60, -48, -36, -8, 8, 16, 28, 44, 56]) K.bollard(W, x, 58.6); K.crane(W, 35, 55.6, 0.2); K.netRack(W, -44, 55.4, 0.1); K.netRack(W, -52, 54.6, -0.2); K.anchorProp(W, 48, 54.4, 0.6); K.cannon(W, 61, 56.6, 0); K.cannon(W, 64, 56.6, 0); K.cannon(W, -62, 56.6, 0);
  [[2, 56.8], [2.9, 57.1], [2.4, 57.9], [-27, 55.8], [-26.1, 56.2]].forEach(([x, z]) => K.barrel(W, x, z)); [[30, 56.6, 0.9], [31.1, 56.9, 0.8]].forEach(([x, z, s]) => K.crate(W, x, z, s, 0, r())); for (const [x, z] of [[-4.6, 56.6], [-5.3, 57], [10.8, 56.6]]) K.sack(W, x, z); K.ropeCoil(W, 13, 57.6);
  for (let i = 0; i < 4; i++) for (let q = 0; q < 6; q++) b.box('flat', 39.6 + i * 1.4, q * 0.15, 52.4, 1.2, 0.14, 1.9, pick(r, ['#8a5a36', '#a87448', '#6d452b', '#c49a6c']), { skip: 'd' }); W.solid(41.7, 52.4, 5.6, 2, 1);
  K.laundry(W, -36.5, 9, -43.6, 9.4, 4.4); K.laundry(W, 36.5, -14, 44, -13.6, 4.4); K.cart(W, -40.4, 34, 0.15, 'hay', true); K.cart(W, 40.6, -30, 3, 'barrels');

  /* across the streets: little flags for the saint's day; under the palms: hammocks, jars, fruit */
  const q = rng(77), bunting = (x0, z0, x1, z1, y, n = high ? 16 : 9) => { b.rope([x0, y, z0], [x1, y, z1], 0.7, '#e6dabd', 0.016, 7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, Y = y - 2.8 * t * (1 - t), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L * 0.2, uz = (z1 - z0) / L * 0.2; for (const e of [1, -1]) b.tri('cloth', [x - ux * e, Y, z - uz * e], [x + ux * e, Y, z + uz * e], [x, Y - 0.46, z], ['#d8442f', '#f6c93e', '#2f8a9a', '#f7efe0', '#d9609a'][i % 5]); } };
  bunting(-9.6, 33.4, 11.4, 33.6, 4.1); bunting(-12, 40, 4.8, 41.4, 4); bunting(-22, 14, 22, 14.4, 5.6, high ? 30 : 16); bunting(-18.6, -20, 18.6, -20, 6, high ? 26 : 14); bunting(-28, 41.6, -36, 41.8, 5.4); bunting(36, 41.7, 44, 41.8, 5);
  for (const [x, z, s] of [[-14.8, -3.4, 1.3], [-15.8, -4.4, 1], [16.6, 11.4, 1.2], [-8.6, 45.6, 1.1], [14.2, 44.4, 1.25], [-24.6, 44.2, 1], [40.4, 43.6, 1.1], [7.6, -21.2, 1.2], [-7.6, -21.2, 1.2]]) if (free(W, x, z, 0.5)) { jar(b, x, z, s, pick(q, ['#c4683c', '#d98a52', '#a85a38'])); W.round(x, z, 0.5 * s, 1); }
  for (const [x, z, a] of [[-54, 47.4, 0.2], [61.4, 46.6, -0.3], [-31, 25, 0.1]]) if (free(W, x, z, 1.4)) b.at(x, 0, z, a, () => { for (const e of [-1, 1]) { b.pole('timber', [e * 1.5, 0, 0], [e * 1.7, 1.9, 0], 0.09, 0.07, 6, '#7d5a3a'); b.rope([e * 1.66, 1.6, 0], [e * 1.05, 0.95, 0], 0.05, '#d9c8a0', 0.018, 2); } const n = 8; for (let i = 0; i < n; i++) { const f = (t) => [-1.05 + 2.1 * t, 0.95 - 1.7 * t * (1 - t)], [xa, ya] = f(i / n), [xb, yb] = f((i + 1) / n), w = 0.42; for (const e of [-1, 1]) b.quad('cloth', ...(e > 0 ? [[xa, ya, 0], [xa, ya + 0.16, w], [xb, yb + 0.16, w], [xb, yb, 0]] : [[xa, ya, 0], [xb, yb, 0], [xb, yb + 0.16, -w], [xa, ya + 0.16, -w]]), i % 2 ? '#d8442f' : '#f3e2b8', i % 2 ? '#e8735a' : '#fff4d6'); } });
  for (const [x, z] of [[-10.6, 41.8], [12.6, 45.6], [31, 44.4], [-41.6, 41.2], [22, 45.2], [-17, 11.4]]) if (free(W, x, z, 0.4)) for (let k = 0; k < 2; k++) { const X = x + k * 0.62, c = pick(q, [['#b8761a', '#ffc84a'], ['#5a8a2a', '#b8d85a'], ['#a8321f', '#ff7a4a']]); b.lathe('thatch', X, 0, z, [[0.2, 0], [0.32, 0.3]], 8, '#d9ae6a'); for (let i = 0; i < (high ? 10 : 5); i++) b.blob('flat', X + (q() - 0.5) * 0.4, 0.34 + q() * 0.08, z + (q() - 0.5) * 0.4, 0.1, 0.09, 0.1, c[0], c[1], q, 0.05, 6, 4); }
  for (let i = 0; i < (high ? 90 : 36); i++) { const x = -64 + q() * 128, z = -58 + q() * 112; if (Math.abs(x) < 22 && z > -24 && z < 19) continue; if (!free(W, x, z, 0.35) || free(W, x, z, 1.3)) continue; for (let k = 0; k < 4; k++) { const a = q() * 6.28; b.tri('cloth', [x + Math.cos(a) * 0.12, 0, z + Math.sin(a) * 0.12], [x - Math.cos(a) * 0.12, 0, z - Math.sin(a) * 0.12], [x + Math.sin(a) * 0.22, 0.3 + q() * 0.25, z + Math.cos(a) * 0.22], '#5f7f34', '#a9c05a'); } if (i % 3 === 0) flowers(b, q, x, 0.12, z, 0.5, 0.25, pick(q, BLOOM), 5, 0.3); } // weeds and flowers along the walls

  /* gardens and what grows in them */
  const plot = (x, z, w, d) => { for (let i = 0; i < w / 1.3; i++) for (let q = 0; q < d / 1.3; q++) if (r() < 0.86) { const X = x + i * 1.3 + r() * 0.3, Z = z + q * 1.3; b.blob('flat', X, 0.35, Z, 0.36, 0.42, 0.36, '#3f6a28', r() < 0.3 ? '#cfd062' : '#8db84a', r, 0.4, 5, 3); } };
  plot(-24, -66, 9, 3.6); plot(4, -66, 10, 4); plot(-64, -50, 7, 8); plot(56, -28, 8, 7); K.fenceRun(W, -26, -56.8, -10, -56.8); K.fenceRun(W, 2, -56.8, 15, -56.8); K.hay(W, 57, -8, 0.8);
  for (let i = 0; i < 24; i++) { const x = pick(r, [-1, 1]) * (52 + r() * 13), z = -62 + r() * 86; if (free(W, x, z, 1.3)) tree(3, x, z, 0.9 + r() * 0.4, false); } for (const [x, z] of [[-30.5, 31], [-24.5, 30.6], [-27, 29.6], [30.5, 30.6], [8, 31], [5, 30], [-6, 31]]) tree(3, x, z, 1, false);
  for (const [x, z, k] of [[-64, 55, 1], [-57, 47.6, 1], [-31.5, 47.8, 1], [15, 47.6, 1], [25.6, 47.4, 1], [40, 47.6, 1], [63.6, 50, 1], [-43.4, 19, 0], [43.6, 28.6, 0], [-8, 27, 1], [9.6, 27.4, 1], [30, -20.5, 0], [-30, -19.5, 0], [12, -45, 0], [-12, -45.5, 0], [-44, -47, 0], [45, -46, 0], [58, -52, 1], [-61, -20, 0], [60.5, 17.6, 0], [-24, -53.6, 1], [25, -54, 0], [-63, 24, 1], [63.6, -16, 1], [44.4, -40, 1], [-58, -44, 1]]) if (free(W, x, z, 0.8)) tree(k, x, z, 0.95 + r() * 0.2);
  // beyond the last house: palms and scrub
  for (let i = 0; i < (high ? 190 : 80); i++) { const a = r() * N, far = 74 + r() * 80, x = Math.cos(a) * far * 1.25, z = 30 - Math.sin(a) * far * 1.15; if (Math.abs(x) < 69 && z > -69) continue; if (z > 54) continue; trees.push([r() < 0.55 ? 0 : 1, x, z, 0.85 + r() * 0.5, r() * 6.28]); }
  for (let i = 0; i < (high ? 120 : 50); i++) { const s = pick(r, [-1, 1]), x = r() < 0.5 ? s * (69 + r() * 60) : -70 + r() * 140, z = Math.abs(x) > 69 ? -80 + r() * 132 : -70 - r() * 34; b.blob('flat', x, 0.5, z, 1 + r() * 1.8, 0.9 + r() * 1.2, 1 + r() * 1.8, '#355a26', pick(r, ['#8aa94a', '#a5b955', '#6f9a3e']), r, 0.25, 7, 4); }
  return { W, swapped: {} };
}
const free = (W, x, z, q) => !W.solids.some((s) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z; return s.r ? Math.hypot(dx, dz) < s.r + q : Math.abs(dx * c - dz * n) < s.hw + q && Math.abs(dx * n + dz * c) < s.hd + q; });

/** Behind the town, on the other side of the bay and out to sea: mountains, too big for the batches of the town. */
function scenery(scene, high) {
  hills(scene, high, [[-1.75, 1.75, 150, 34, 110, 3], [-1.95, 1.95, 270, 92, 190, 11], [-1.6, 1.7, 420, 150, 160, 23], // the Sierra Maestra
    [2.0, 2.92, 330, 26, 90, 5, -3.6], [3.42, 4.3, 300, 30, 100, 17, -3.6]], ['#6f9a3f', '#4a7a44', '#6b8a86'], 'sierra'); // the two sides of the bay, with the way out between them
  const e = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-P2).translate(0, -0.35, -292), new THREE.MeshLambertMaterial({ color: '#86a04f' })); e.name = 'savanna'; scene.add(e);
}

/** Bare warm earth, worn smooth in the middle of the streets; grass at the edges; stone only on the quay and round the church. */
function groundMask(W, high) {
  const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht), r = rng(78);
  g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ); const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
  soft('rgb(0,235,0)', 5); g.fillRect(-140, -110, 280, 170); soft('rgb(0,0,0)', 3); g.lineCap = g.lineJoin = 'round'; for (const [x0, z0, x1, z1, w] of STREETS) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); } g.fillRect(-23, -25, 46, 44); g.fillRect(-66, 42, 132, 18); g.fillRect(42, 0, 8, 14);
  soft('rgb(0,150,0)', 2); for (let i = 0; i < 130; i++) { g.globalAlpha = 0.3; g.beginPath(); g.ellipse(-62 + r() * 124, -56 + r() * 112, 0.6 + r() * 1.8, 0.4 + r(), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
  soft('rgb(255,0,0)', 1); g.fillRect(-10, -24, 20, 5); g.fillRect(-66, 57.4, 132, 3); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter';
  for (const f of W.feet) { g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0)); for (const [grow, a] of f.r ? [[0.7, 60], [0.3, 50]] : [[1.9, 28], [1.1, 34], [0.5, 50]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); } g.restore(); }
  const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
}

function townMap(W) {
  const B = { minX: -74, maxX: 74, minZ: -74, maxZ: 94 }, k = 6, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(6);
  g.fillStyle = '#ecd9a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,246,212,.18)' : 'rgba(150,105,50,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ); g.strokeStyle = g.fillStyle = '#f8ecca'; g.lineCap = 'round'; for (const [x0, z0, x1, z1, wd] of STREETS) { g.lineWidth = wd; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
  g.fillStyle = '#86bdb8'; g.fillRect(-90, 60, 180, 60); g.strokeStyle = 'rgba(38,96,104,.45)'; g.lineWidth = 0.35; for (let i = 0; i < 60; i++) { const x = -72 + r() * 140, z = 64 + r() * 28; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
  g.fillStyle = '#c2a16c'; g.fillRect(-20.6, 60, 3.2, 24); g.strokeStyle = '#4d3520'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-74, 60); g.lineTo(74, 60); g.stroke();
  for (const p of W.plan) { g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.4; g.strokeStyle = '#5a3b22'; g.fillStyle = p.id ? '#dcae48' : p.kind === 'hut' ? '#c9b684' : '#d08a62'; g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d); g.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d); if (!p.id) { g.lineWidth = 0.25; g.beginPath(); g.moveTo(-p.w / 2, 0); g.lineTo(p.w / 2, 0); g.stroke(); } g.restore(); }
  for (const [kind, x, z, s] of W.trees) { if (Math.abs(x) > 72 || z < -72) continue; g.strokeStyle = '#42692c'; g.fillStyle = 'rgba(92,130,58,.85)'; g.lineWidth = 0.35; if (kind === 2) { g.beginPath(); g.arc(x, z, 3.4 * s, 0, 7); g.fill(); g.stroke(); } else for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, z); g.lineTo(x + Math.sin(i * 1.047) * 1.6 * s, z + Math.cos(i * 1.047) * 1.6 * s); g.stroke(); } }
  g.textAlign = 'center'; const label = (t, x, z, s) => { g.font = `italic ${s}px Georgia, serif`; g.fillText(t, x, z); }; g.fillStyle = '#1f5560'; label('T H E   B A Y', 34, 80, 6); g.fillStyle = '#6d4c2c'; label('Square', 9.5, 15.5, 3.4); g.restore();
  g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); return { image: c, bounds: B };
}

/* ------------------------------------------------------------------ the people */
const SKINS = [0xe0b48c, 0xd39d74, 0xc58a62, 0xb07b52, 0xa8683f, 0x8d5a3b, 0x6d432b, 0x5a3622], COLOURS = [0xf4ecd8, 0xe9dcc0, 0xf0e6cc, 0xc75b2e, 0x2f7a86, 0xe0a92e, 0x8a4a2a, 0x5f8a5a, 0xb83a44, 0xf4ecd8];
function look(r, i) {
  const gown = r() < 0.46, child = i % 9 === 8, coat = pick(r, COLOURS), skin = pick(r, SKINS), dark = skin < 0xb00000;
  return { build: child ? 'child' : pick(r, ['slim', 'slim', 'broad']), skin, hair: pick(r, [0x1a1614, 0x2a1a12, 0x15100d]), hairStyle: pick(r, gown ? ['bun', 'long', 'curly'] : dark ? ['curly', 'short'] : ['short', 'long']), beard: child || gown ? 'none' : pick(r, ['none', 'none', 'short', 'moustache']), coat, trim: pick(r, [0xf4efe2, 0xe7cf8e, 0xc75b2e]), hose: pick(r, [0xe9dcc0, 0xcdb98e, 0x8a7a5a, 0x5d7486]), dress: gown ? coat : null, apron: r() < 0.3 ? pick(r, [0xf4efe2, 0xe0a92e]) : null, cloak: null, hatStyle: pick(r, gown ? ['hood', 'none', 'brim', 'hood'] : ['brim', 'brim', 'brim', 'none']), hat: pick(r, gown ? [0xf4efe2, 0xc75b2e, 0xe0a92e, 0x2f7a86] : [0xe6d09a, 0xd8bf83, 0xcaa968]), ruff: false, item: r() < 0.3 ? 'basket' : null };
}
const FOLK = {
  nodes: { a: [-56, 50], b: [-40, 50], c: [-24, 50], d: [0, 50], e: [14, 50.6], f: [30, 50], g: [40, 49], h: [56, 50], i: [0, 34], j: [0, 22], k: [-40, 22], l: [40, 22], m: [-58, 22], n: [58, 22], o: [-40, 0], p: [40, 0], q: [-40, -28], r: [40, -28], s: [-40, -51], t: [40, -51], u: [0, -53], v: [0, 12], w: [-15, 0], x: [15, -9], y: [0, -20], z: [-17, -16], aa: [56, -52], ab: [-56, -52], ac: [-19, 64], ad: [-19, 78] },
  ways: 'a-b b-c c-d d-e e-f f-g g-h d-i i-j j-k j-l k-m l-n b-k g-l k-o l-p o-q p-r q-s r-t s-u u-t s-ab t-aa j-v v-w v-x w-z z-y x-y w-y c-ac ac-ad'.split(' ').map((s) => s.split('-')),
  barks: {
    any: ['Too hot. It was too hot yesterday also.', 'He says that he is Flemish.', 'My hen is on the church again.', 'It will rain at four. It always rains at four.', 'Who took my hammock?', 'Bayamo people. They dance well, I give them that.', 'Shh! Is that the Englishman?', 'In Havana they have everything. Let them keep it.'],
    quay: ['Turtle! Fresh! He is still annoyed!', 'Mind the pelican. He bites, and then he looks at you.', 'No ship from Spain. Again.', 'That is not a Spanish flag. I did not say so.', 'Look at the depth of her. She could take five hundred hides.'],
    square: ['Limes! Guavas! Plantains!', 'Cloth? Real cloth? From where? No, do not tell me.', 'Feel that hide. That was a good cow.', 'Cassava bread! It keeps for a year! It tastes like it!'],
    church: ['The roof is new. It is new every year.', 'The bishop is coming. He has been coming since I was a boy.', 'Fray Anselmo snores in Latin.'],
    night: ['Listen: tree frogs.', 'Drums on the hill. Come on.', 'Put out that lamp, the moths are eating my hat.', 'The land breeze. At last.'],
  },
  look, guard: { coat: 0xc99a3a, trim: 0xb3272d, hose: 0x7a3b2c, hatStyle: 'helmet', beard: 'moustache', hair: 0x1a1614, skin: 0xc58a62, tabard: 0xb3272d, item: 'halberd', boots: true, build: 'slim' },
  people: NEIGHBOURS, street: [[-8, 53.4], [-4, -14]], at: { mateo: [-16.8, 0, 58.2], lucia: [-4.4, 0, -13.6] }, guards: [[-21.2, -7.8, P2], [57.6, 54.4, 0]], chat: [[-6.6, -4.4, 0.6], [-5.4, -3.4, -2.4], [9.4, 47.6, 1], [10.6, 48.2, -2.2], [-36.4, 26.4, 0.4]],
  place: (w) => (w.z > 40 ? 'quay' : w.kind === 'stall' ? 'square' : w.z < -14 && Math.abs(w.x) < 22 ? 'church' : 'any'), walkers: 28, pigeons: [[6, -12], [-12, 4]], hens: [-14, -14], dog: [6, 51],
};

export const PLAN = {
  id: 'santiago', name: 'Santiago', SIGNS, prompts: Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [k, v.prompt])),
  build, groundMask, townMap, WALK, SPAWN, STREETS, SHIP_BERTH, TREES, mill: null, scenery, folk: FOLK,
  ground: { tint: [1.42, 1.16, 0.86] }, water: { far: 420, deep: [0.02, 0.19, 0.22], shallow: [0.08, 0.42, 0.40], lamps: 0.25 },
  boats: [(b) => { K.rowBoat(b, -23.4, 68, 0.2, '#c75b2e', 0); K.rowBoat(b, -14.4, 76, -0.3, '#2f7a86', 0); }, (b) => { K.rowBoat(b, -46, 64, 1.5, '#e0a92e', 0); K.rowBoat(b, 48, 66, 1.2, '#4f8a5a', 0); K.rowBoat(b, 8, 96, 2.2, '#c75b2e', 0); }],
};
/** What the other Spanish towns of this sea are built with (./caribbean.js). */
export { LIME, TILES, WOOD, GREENS, TREES, bohio, burgundy, casa, flowers, gallery, jar, reja };
