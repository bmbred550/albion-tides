/**
 * What people wrote, carved and painted in the long quests. Each is drawn on a canvas, so that the page in the notebook and the
 * wall in the 3D place are the same drawing. A painted file (art slot `page-<id>`) takes its place in both.
 * draw(name, w, h, how) returns a canvas. how.wall: without paper, for a texture.
 */
import { MED_DRAW } from './drawings-med.js';
import { WONDER_DRAW } from './drawings-wonders.js'; // the Seven Wonders
import { AFRICA_DRAW } from './drawings-africa.js'; // the cave over the still water
import { ASIA_DRAW } from './drawings-asia.js'; // the hill on Java
import { CATHAY_DRAW } from './drawings-cathay.js'; // the stone room in Korea
import { NORUMBEGA_DRAW } from './drawings-norumbega.js'; // the year of stone in Yucatan
import { OCEANIA_DRAW } from './drawings-oceania.js'; // the city on the reef
import { PERU_DRAW } from './drawings-peru.js'; // knots and what they say
import { INDIES_DRAW } from './drawings-indies.js'; // the cave of Patana
import { BALTIC_DRAW } from './drawings-baltic.js'; // the pages of another sea: one file, one line here, one line in DRAW
import { BLACK_DRAW } from './drawings-black.js';
import { NORTH_DRAW } from './drawings-north.js'; // the pages of another sea: one file, one line here, one line in DRAW

const INK = '#2a2118', TAU = Math.PI * 2;
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const line = (g, ...pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const speckle = (g, w, h, n, col) => { g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i + 0.2) * 3, 1 + rnd(i + 0.7) * 2); };
const HOLES = [0.74, 0.28, 0.51, 0.28, 0.74]; // low, high, middle, high, low
export const TIDES = [['new moon', '3 of the clock'], ['1 day old', '3 and 48 min'], ['2 days old', '4 and 36 min'], ['3 days old', '5 and 24 min']];

const DRAW = {
  /** Five round holes at three heights. */
  slab(g, w, h, wall) {
    if (!wall) { g.fillStyle = '#b9b19b'; g.fillRect(0, 0, w, h); }
    speckle(g, w, h, 500, 'rgba(60,54,44,.16)'); speckle(g, w, h, 300, 'rgba(255,250,235,.16)');
    g.strokeStyle = 'rgba(50,44,36,.35)'; g.lineWidth = w * 0.004; for (const f of [0.28, 0.51, 0.74]) line(g, [w * 0.07, h * f], [w * 0.93, h * f]);
    HOLES.forEach((f, i) => { const x = w * (0.14 + i * 0.18), y = h * f, r = w * 0.052, q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r); q.addColorStop(0, '#120e0a'); q.addColorStop(0.8, '#2b241b'); q.addColorStop(1, '#6b6250'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,248,226,.5)'; g.lineWidth = w * 0.006; g.beginPath(); g.arc(x, y, r * 1.08, 0.3, 2.2); g.stroke(); });
  },
  /** A fiddler, a dog, a young moon, and five strokes of the brush. */
  painting(g, w, h, wall) {
    const u = w / 400; if (!wall) { g.fillStyle = '#d9caa4'; g.fillRect(0, 0, w, h); }
    g.save(); g.scale(u, u); const H = h / u;
    g.fillStyle = 'rgba(214,198,160,.9)'; g.beginPath(); g.moveTo(14, 20); g.lineTo(386, 12); g.lineTo(391, H - 22); g.lineTo(200, H - 12); g.lineTo(9, H - 18); g.fill();
    g.fillStyle = '#6f7f52'; g.beginPath(); g.moveTo(14, H * 0.6); g.quadraticCurveTo(120, H * 0.5, 210, H * 0.62); g.lineTo(230, H - 14); g.lineTo(12, H - 18); g.fill();
    g.fillStyle = '#2f2a24'; g.beginPath(); g.moveTo(204, H * 0.62); g.quadraticCurveTo(262, H * 0.36, 330, H * 0.62); g.lineTo(340, H - 14); g.lineTo(226, H - 12); g.fill(); // the way down
    g.strokeStyle = '#8b3a22'; g.fillStyle = '#8b3a22'; g.lineWidth = 5; g.lineCap = 'round';
    g.save(); g.translate(168, H * 0.6); // the fiddler
    g.fillRect(-13, -52, 26, 40); g.fillStyle = '#d8b08a'; g.beginPath(); g.arc(0, -64, 11, 0, TAU); g.fill(); g.fillStyle = '#23303a'; g.beginPath(); g.ellipse(0, -73, 17, 5, 0, 0, TAU); g.fill(); g.fillRect(-8, -84, 16, 11);
    g.strokeStyle = '#23303a'; line(g, [-6, -12], [-12, 14]); line(g, [6, -12], [15, 12]); g.fillStyle = '#a5642a'; g.beginPath(); g.ellipse(20, -50, 15, 7, -0.35, 0, TAU); g.fill(); g.strokeStyle = '#3a2413'; g.lineWidth = 3; line(g, [6, -60], [44, -40]); line(g, [30, -56], [52, -66]); g.restore();
    g.save(); g.translate(98, H * 0.66); g.fillStyle = '#f1e8d2'; g.strokeStyle = '#3a2413'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, -14, 24, 9, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(25, -23, 9, 0, TAU); g.fill(); g.stroke(); line(g, [-15, -6], [-18, 10]); line(g, [15, -6], [19, 10]); line(g, [-23, -17], [-35, -31]); g.fillStyle = '#3a2413'; g.beginPath(); g.ellipse(20, -29, 4, 7, 0.6, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#f3ecd6'; g.strokeStyle = '#6b5a35'; g.lineWidth = 2; g.beginPath(); g.arc(300, 62, 27, -1.35, 1.35); g.quadraticCurveTo(322, 62, 305.900, 35.600); g.fill(); g.stroke(); // a young moon, lit on the right
    g.strokeStyle = '#8b3a22'; g.lineWidth = 6; for (let i = 0; i < 5; i++) line(g, [214 + i * 13, 48 + (i % 2) * 3], [211 + i * 13, 82 - (i % 3) * 3]);
    g.restore(); speckle(g, w, h, 420, 'rgba(120,104,74,.28)'); speckle(g, w, h, 200, 'rgba(240,232,210,.35)');
  },
  /** The sheet of lead from Reculver. */
  table(g, w, h) {
    g.fillStyle = '#8f9696'; g.fillRect(0, 0, w, h); speckle(g, w, h, 700, 'rgba(40,48,50,.14)'); speckle(g, w, h, 500, 'rgba(255,255,255,.12)');
    const u = w / 400; g.save(); g.scale(u, u); g.fillStyle = '#20282a'; g.strokeStyle = '#20282a'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '30px "IM Fell English SC", Georgia, serif'; g.fillText('Flod at London brigge', 200, 34); g.lineWidth = 2; line(g, [24, 58], [376, 58]);
    TIDES.forEach(([d, t], i) => { const y = 88 + i * 42; moon(g, 46, y, 13, i); g.textAlign = 'left'; g.font = '25px "IM Fell English", Georgia, serif'; g.fillText(d, 76, y); g.textAlign = 'right'; g.fillText(t, 372, y); });
    g.restore(); g.fillStyle = '#5d6566'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.86); for (let i = 0; i <= 16; i++) g.quadraticCurveTo(w * ((i + 0.5) / 17), h * (0.83 + rnd(i + 3) * 0.15), w * ((i + 1) / 17), h * (0.85 + rnd(i) * 0.05)); g.lineTo(w, h); g.fill();
  },
  prints(g, w, h, wall) {
    if (!wall) { g.fillStyle = '#c9b88e'; g.fillRect(0, 0, w, h); speckle(g, w, h, 600, 'rgba(80,66,40,.18)'); } g.fillStyle = 'rgba(48,38,24,.72)';
    for (let i = 0; i < 6; i++) { const y = h * (0.9 - i * 0.145), x = w * (0.3 + (i % 2) * 0.1); g.beginPath(); g.ellipse(x, y, w * 0.026, h * 0.05, 0.05, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x, y + h * 0.055, w * 0.02, h * 0.018, 0, 0, TAU); g.fill(); }
    const paw = (x, y, up) => { g.beginPath(); g.ellipse(x, y, w * 0.017, h * 0.016, 0, 0, TAU); g.fill(); for (const k of [-1, 0, 1]) { g.beginPath(); g.ellipse(x + k * w * 0.015, y - up * h * 0.026, w * 0.007, h * 0.01, 0, 0, TAU); g.fill(); } };
    for (let i = 0; i < 8; i++) paw(w * (0.5 + (i % 2) * 0.045), h * (0.92 - i * 0.11), 1);
    for (let i = 0; i < 5; i++) { const y = h * (0.1 + i * 0.19); paw(w * 0.7, y, -1); paw(w * 0.75, y + h * 0.02, -1); paw(w * 0.71, y + h * 0.062, -1); paw(w * 0.76, y + h * 0.072, -1); }
  },
  ...NORTH_DRAW,
  key(g, w, h) {
    g.fillStyle = '#d9caa4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#33302c'; g.lineWidth = w * 0.045; g.beginPath(); g.arc(w * 0.22, h * 0.5, w * 0.1, 0, TAU); g.stroke(); line(g, [w * 0.32, h * 0.5], [w * 0.84, h * 0.5]); g.fillStyle = '#33302c'; g.fillRect(w * 0.76, h * 0.5, w * 0.09, h * 0.2); g.fillRect(w * 0.64, h * 0.5, w * 0.05, h * 0.13);
  },
  ...BALTIC_DRAW,
  ...MED_DRAW, ...WONDER_DRAW, ...BLACK_DRAW, ...INDIES_DRAW, ...AFRICA_DRAW, ...ASIA_DRAW, ...CATHAY_DRAW, ...NORUMBEGA_DRAW, ...PERU_DRAW, ...OCEANIA_DRAW,
};
/** A moon as many days old as said, lit on the right while it grows. */
export function moon(g, x, y, r, age, dark = '#20282a', light = '#eef0ea') {
  const f = (age % 30) / 30, c = Math.cos(f * TAU), grows = f < 0.5; g.save(); g.translate(x, y); g.fillStyle = dark; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = Math.max(1, r * 0.1); g.strokeStyle = light; g.stroke();
  if (f > 0.01 && f < 0.99) { g.fillStyle = light; g.beginPath(); g.arc(0, 0, r * 0.92, -Math.PI / 2, Math.PI / 2, !grows); g.ellipse(0, 0, Math.abs(c) * r * 0.92, r * 0.92, 0, Math.PI / 2, -Math.PI / 2, grows ? c > 0 : c < 0); g.fill(); } g.restore();
}
export const hasDrawing = (name) => !!DRAW[name];
export function draw(name, w, h, { wall = false } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; DRAW[name](c.getContext('2d'), w, h, wall); return c; }
