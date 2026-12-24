/** Runes, and the pages of the quest in Orkney (data/seas/north-tale.js). Joined to the others in drawings.js. */
import { RUNES, FAMILIES, TWIGS } from '../game/data/seas/north-tale.js';

const CUT = 'rgba(38,26,14,.86)', LIT = 'rgba(255,240,205,.38)';
/** Strokes of each rune in a box of 1 by 1, from the top down. */
const V = [0.5, 0, 0.5, 1], SHAPE = {
  f: [[0.25, 0, 0.25, 1], [0.25, 0.42, 0.62, 0.02], [0.25, 0.7, 0.88, 0.1]], u: [[0.2, 1, 0.2, 0], [0.2, 0, 0.78, 0.35, 0.78, 1]], th: [[0.28, 0, 0.28, 1], [0.28, 0.22, 0.78, 0.46, 0.28, 0.7]], o: [V, [0.18, 0.2, 0.82, 0.42], [0.18, 0.46, 0.82, 0.68]],
  r: [[0.22, 0, 0.22, 1], [0.22, 0, 0.74, 0.2, 0.22, 0.48, 0.8, 1]], k: [[0.3, 0, 0.3, 1], [0.3, 0.52, 0.8, 0.05]], h: [V, [0.16, 0.28, 0.84, 0.72], [0.84, 0.28, 0.16, 0.72]], n: [V, [0.2, 0.36, 0.8, 0.64]], i: [V], a: [V, [0.2, 0.64, 0.8, 0.36]],
  s: [[0.24, 0, 0.24, 0.58, 0.74, 0.42, 0.74, 1]], t: [V, [0.14, 0.32, 0.5, 0, 0.86, 0.32]], b: [[0.24, 0, 0.24, 1], [0.24, 0, 0.78, 0.25, 0.24, 0.5, 0.78, 0.75, 0.24, 1]], m: [V, [0.14, 0, 0.5, 0.36, 0.86, 0]], l: [V, [0.5, 0, 0.88, 0.34]], R: [V, [0.14, 1, 0.5, 0.64, 0.86, 1]],
};
const path = (g, q, x, y, w, h) => { g.beginPath(); for (let i = 0; i < q.length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + q[i] * w, y + q[i + 1] * h); g.stroke(); };
/** Cut into stone: a bright edge beside a dark one. thin: scratched. */
const cut = (g, q, x, y, w, h, t) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = t; g.strokeStyle = LIT; path(g, q, x + t * 0.5, y + t * 0.5, w, h); g.strokeStyle = CUT; path(g, q, x, y, w, h); };
export const rune = (g, id, x, y, h, t = h * 0.09) => { for (const q of SHAPE[id]) cut(g, q, x, y, h * 0.62, h, t); };
/** A line of runes. "th" is one rune, | is a point between two words. */
const write = (g, words, x, y, h, wide, t) => { const list = words.match(/th|[a-zR]|\||./g).filter((c) => SHAPE[c] || c === '|' || c === ' '), n = list.reduce((a, c) => a + (c === ' ' || c === '|' ? 0.5 : 1), 0), step = Math.min(h * 0.74, wide / n); let at = x + (wide - step * n) / 2; for (const c of list) { if (c === '|') { for (const d of [0.38, 0.62]) cut(g, [0, 0, 0.01, 0.01], at + step * 0.2, y + h * d, h, h, h * 0.1); } else if (c !== ' ') for (const q of SHAPE[c]) cut(g, q, at, y + Math.sin(at) * h * 0.03, step * 0.82, h, t || h * 0.08); at += c === ' ' || c === '|' ? step * 0.5 : step; } };
/** A twig rune: a stave with so many twigs on each side. */
const tree = (g, left, right, x, y, h, t = h * 0.045) => { cut(g, [0, 0, 0, 1], x, y, h, h, t); const twig = (n, e) => { for (let i = 0; i < n; i++) cut(g, [0, 0.16 + i * 0.13, e * 0.26, 0.04 + i * 0.13], x, y, h, h, t); }; twig(left, -1); twig(right, 1); };
const paper = (g, w, h, wall, c = '#c9b48c') => { if (wall) return; g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${i % 2 ? '70,50,26' : '255,240,205'},.07)`; g.fillRect(0, h * ((i * 0.37) % 1), w, h * 0.09); } };

export const NORTH_DRAW = {
  trees(g, w, h, wall) { paper(g, w, h, wall); TWIGS.forEach(([a, b], i) => tree(g, a, b, w * (0.2 + i * 0.3), h * 0.07, h * 0.6)); write(g, 'thisar runar raist sa mathr', w * 0.05, h * 0.78, h * 0.13, w * 0.9); },
  stick(g, w, h) {
    paper(g, w, h, false, '#b98f58'); g.strokeStyle = 'rgba(80,46,16,.35)'; g.lineWidth = h * 0.006; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, h * (0.05 + i * 0.12)); g.bezierCurveTo(w * 0.3, h * (0.02 + i * 0.12), w * 0.6, h * (0.1 + i * 0.12), w, h * (0.05 + i * 0.12)); g.stroke(); }
    const X = (i) => w * (0.225 + i * 0.13), Y = (j) => h * (0.27 + j * 0.24); for (let i = 0; i < 6; i++) tree(g, 0, i + 1, X(i) - w * 0.005, h * 0.03, h * 0.19, h * 0.012);
    FAMILIES.forEach((f, j) => { tree(g, j + 1, 0, w * 0.105, Y(j), h * 0.19, h * 0.013); f.forEach((r, i) => rune(g, r, X(i) - w * 0.03, Y(j) + h * 0.015, h * 0.155, h * 0.014)); }); g.strokeStyle = CUT; g.lineWidth = h * 0.006; for (let j = 0; j < 3; j++) path(g, [0.04, 0, 0.97, 0], 0, Y(j) - h * 0.025, w, 0); path(g, [0, 0.03, 0, 0.97], w * 0.155, 0, 0, h);
  },
  northwest(g, w, h, wall) { paper(g, w, h, wall); write(g, 'i utnorthr | ir fi', w * 0.04, h * 0.08, h * 0.24, w * 0.92); write(g, 'folhit | mikit', w * 0.06, h * 0.4, h * 0.24, w * 0.88); write(g, 'sal ir sa ir finr', w * 0.04, h * 0.72, h * 0.18, w * 0.92); },
  high(g, w, h, wall) {
    paper(g, w, h, wall); const u = h / 100, man = (x, y, arm) => { for (const q of [[0, -18, 0, 0], [0, 0, -5, 15], [0, 0, 5, 15], [0, -14, arm ? 12 : -7, arm ? -22 : -4], [0, -14, -7, arm ? -6 : -20], ...(arm ? [] : [[0, -14, 7, -20]])]) cut(g, q, x, y, u, u, u * 1.7); g.lineWidth = u * 1.7; g.strokeStyle = CUT; g.beginPath(); g.arc(x, y - 23 * u, 4.6 * u, 0, 7); g.stroke(); };
    man(w * 0.27, h * 0.82, false); man(w * 0.27, h * 0.46, true); cut(g, [12, -30, 12, -14], w * 0.27, h * 0.46, u, u, u * 1.7); cut(g, [12, -30, 19, -31, 19, -23, 12, -25], w * 0.27, h * 0.46, u, u, u * 1.7);
    write(g, 'tholfir | raist', w * 0.44, h * 0.18, h * 0.16, w * 0.52); write(g, 'runar thisar', w * 0.44, h * 0.44, h * 0.16, w * 0.52); write(g, 'hat', w * 0.5, h * 0.7, h * 0.16, w * 0.4);
  },
  hakon(g, w, h, wall) { paper(g, w, h, wall); write(g, 'hakun ain bar fi', w * 0.04, h * 0.12, h * 0.26, w * 0.92); write(g, 'or hauhi thisum', w * 0.05, h * 0.46, h * 0.22, w * 0.86); write(g, 'sihir han', w * 0.52, h * 0.78, h * 0.13, w * 0.4, h * 0.012); },
  faint(g, w, h, wall) { paper(g, w, h, wall, '#8d7a5c'); write(g, 'thair ir hauh brutu', w * 0.04, h * 0.08, h * 0.19, w * 0.92, h * 0.012); write(g, 'laitathu kuls | kul kumr in', w * 0.03, h * 0.38, h * 0.17, w * 0.94, h * 0.012); write(g, 'um tur | ain aftan', w * 0.05, h * 0.68, h * 0.19, w * 0.86, h * 0.012); },
  /** The dragon of Maeshowe, looking back. */
  dragon(g, w, h, wall) {
    paper(g, w, h, wall); const u = Math.min(w, h) / 100, L = (...q) => cut(g, q, w / 2 - 50 * u, h / 2 - 50 * u, u, u, u * 1.6), C = (d) => { const P = new Path2D(d); g.save(); g.translate(w / 2 - 50 * u, h / 2 - 50 * u); g.scale(u, u); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 1.7; g.save(); g.translate(0.8, 0.8); g.strokeStyle = LIT; g.stroke(P); g.restore(); g.strokeStyle = CUT; g.stroke(P); g.restore(); };
    C('M22 62c4-16 18-24 34-22 10 1 16-3 16-12 0-7-5-11-11-10l-17 6 4 4 12-2c4 0 5 5 1 7-10 4-24 4-32 16-5 7-9 12-7 13zM58 21a1.500 1.500 0 1 0 .1 0M66 19c4-7 9-9 14-8M70 23c5-4 9-4 13-1'); C('M56 40c12 2 20 10 20 22 0 6 4 8 8 6M22 62c-4 6-12 6-13-1-1-6 6-9 9-4M34 58c-1 9-5 14-4 22l8 0M42 56c1 9 0 15 3 24l8-1M64 56c0 9 6 13 5 23l8 0M70 60c3 8 9 10 10 18l6-1'); C('M34 58c10 5 22 4 32-2M40 50c4 3 8 3 12 0M48 47c4 3 8 3 12 0'); L(30, 32, 66, 68); L(28, 38, 36, 30);
  },
  /** The knot of a snake. */
  knot(g, w, h, wall) { paper(g, w, h, wall); const u = Math.min(w, h) / 100, P = new Path2D('M20 78C10 50 70 66 74 40 77 20 50 14 44 32c-6 18 30 34 38 18 6-12-8-20-20-12C44 50 34 40 28 30c-6-10-18-4-14 6 6 16 46 30 60 46M20 78l-8 6 10 2'); g.save(); g.translate(w / 2 - 50 * u, h / 2 - 50 * u); g.scale(u, u); g.lineCap = 'round'; for (const [c, t] of [[CUT, 6.5], ['rgba(170,146,108,.95)', 3.2]]) { g.strokeStyle = c; g.lineWidth = t; g.stroke(P); } g.restore(); },
};
/** One ring of the chest as a strip: sixteen runes, one after the other. */
export function runeStrip(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), s = w / 16; g.fillStyle = '#a8803e'; g.fillRect(0, 0, w, h); RUNES.forEach((r, i) => { g.fillStyle = i % 2 ? 'rgba(255,220,140,.12)' : 'rgba(60,34,8,.12)'; g.fillRect(i * s, 0, s, h); rune(g, r, i * s + s * 0.5 - h * 0.17, h * 0.2, h * 0.6, h * 0.07); }); return c; }
