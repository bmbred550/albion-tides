/** The pages of the Sunken Palace (data/seas/med-tale.js), drawn like those of drawings.js: name(g, w, h, wall). */
const TAU = Math.PI * 2, INK = '#2a2118', rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
const paper = (g, w, h, c = '#e2d3ab') => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? 'rgba(90,70,40,.10)' : 'rgba(255,250,230,.14)'; g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i + 0.2) * 3, 1 + rnd(i + 0.7) * 2); } };
const line = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const arc = (g, x, y, r, a = 0, b = TAU) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const flame = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x + s * 0.7, y - s * 0.1, x, y + s * 0.4); g.quadraticCurveTo(x - s * 0.7, y - s * 0.1, x, y - s); g.stroke(); };
/** The five signs of the chains, in a circle of radius r about 0, 0. */
export const SIGNS = {
  sun(g, r) { arc(g, 0, 0, r * 0.42); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 2 ? 0.75 : 0.95; line(g, [Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55], [Math.cos(a) * r * k, Math.sin(a) * r * k]); } },
  stag(g, r) { line(g, [-r * 0.22, r * 0.25], [-r * 0.12, r * 0.85], [r * 0.12, r * 0.85], [r * 0.22, r * 0.25], [0, 0], [-r * 0.22, r * 0.25]); for (const s of [-1, 1]) { line(g, [s * r * 0.15, r * 0.08], [s * r * 0.3, -r * 0.3], [s * r * 0.72, -r * 0.5], [s * r * 0.75, -r * 0.88]); line(g, [s * r * 0.3, -r * 0.3], [s * r * 0.22, -r * 0.85]); line(g, [s * r * 0.5, -r * 0.4], [s * r * 0.48, -r * 0.85]); line(g, [s * r * 0.22, r * 0.2], [s * r * 0.5, r * 0.1]); } },
  eagle(g, r) { arc(g, r * 0.05, -r * 0.62, r * 0.16); line(g, [r * 0.2, -r * 0.65], [r * 0.36, -r * 0.56], [r * 0.18, -r * 0.54]); line(g, [0, -r * 0.45], [-r * 0.2, 0], [0, r * 0.45], [r * 0.2, 0], [0, -r * 0.45]); for (const s of [-1, 1]) { line(g, [s * r * 0.1, -r * 0.35], [s * r * 0.55, -r * 0.7], [s * r * 0.92, -r * 0.45], [s * r * 0.9, r * 0.25]); for (const k of [0.75, 0.55, 0.37]) line(g, [s * r * k, -r * 0.4], [s * r * k * 0.95, r * (0.45 - k * 0.2)]); line(g, [0, r * 0.45], [s * r * 0.3, r * 0.88]); } line(g, [-r * 0.3, r * 0.88], [r * 0.3, r * 0.88]); },
  lion(g, r) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 0.5) / 14 * TAU, c = (i + 1) / 14 * TAU; line(g, [Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65], [Math.cos(b) * r * 0.92, Math.sin(b) * r * 0.92], [Math.cos(c) * r * 0.65, Math.sin(c) * r * 0.65]); } arc(g, 0, 0, r * 0.5); for (const s of [-1, 1]) { arc(g, s * r * 0.2, -r * 0.14, r * 0.05); line(g, [0, r * 0.12], [s * r * 0.2, r * 0.27]); } line(g, [-r * 0.1, r * 0.04], [r * 0.1, r * 0.04], [0, r * 0.14], [-r * 0.1, r * 0.04]); },
  lamp(g, r) { line(g, [-r * 0.45, r * 0.88], [-r * 0.3, r * 0.1], [r * 0.3, r * 0.1], [r * 0.45, r * 0.88], [-r * 0.45, r * 0.88]); line(g, [-r * 0.2, r * 0.1], [-r * 0.16, -r * 0.3], [r * 0.16, -r * 0.3], [r * 0.2, r * 0.1]); flame(g, 0, -r * 0.5, r * 0.34); for (const s of [-1, 1]) for (const k of [-0.1, 0.25]) line(g, [s * r * 0.35, -r * (0.55 + k * 0.2)], [s * r * 0.85, -r * (0.55 + k)]); },
};
/** The mason's mark: a triangle on its point, K, L. In the water it reads Delta, Kappa, Gamma. */
export function mark(g, w, h, c) {
  g.strokeStyle = g.fillStyle = c; g.lineWidth = h * 0.085; g.lineCap = 'butt'; g.lineJoin = 'miter'; const y0 = h * 0.2, y1 = h * 0.8, m = h / 2;
  line(g, [w * 0.24, y1], [w * 0.10, y0], [w * 0.38, y0], [w * 0.24, y1], [w * 0.10, y0]); g.beginPath(); g.arc(w * 0.48, m, h * 0.05, 0, TAU); g.fill();
  line(g, [w * 0.58, y0], [w * 0.58, y1]); line(g, [w * 0.72, y0], [w * 0.59, m], [w * 0.72, y1]); line(g, [w * 0.8, y0], [w * 0.8, y1], [w * 0.92, y1]);
}
export const MED_DRAW = {
  gilles(g, w, h) {
    paper(g, w, h); g.strokeStyle = g.fillStyle = INK; const u = w / 400, H = h / u; g.save(); g.scale(u, u); g.lineWidth = 2.4; g.lineJoin = 'round';
    for (const [x, k] of [[60, 1], [340, 1], [128, 0.66], [272, 0.66], [168, 0.42], [232, 0.42]]) { const t = 14 * k, y0 = H * 0.5 - H * 0.42 * k, y1 = H * 0.5 + H * 0.2 * k; g.strokeRect(x - t, y0, t * 2, y1 - y0); g.strokeRect(x - t * 1.6, y0 - 9 * k, t * 3.2, 9 * k); }
    for (const [a, b, k] of [[74, 326, 1], [137, 263, 0.66], [174, 226, 0.42]]) { g.beginPath(); g.ellipse(200, H * 0.5 - H * 0.42 * k, (b - a) / 2, H * 0.09 * k + 4, 0, Math.PI, TAU); g.stroke(); }
    g.beginPath(); g.moveTo(140, H * 0.76); g.quadraticCurveTo(200, H * 0.92, 262, H * 0.76); g.closePath(); g.stroke(); arc(g, 182, H * 0.63, 6); line(g, [182, H * 0.65], [182, H * 0.76]); arc(g, 222, H * 0.64, 6); line(g, [222, H * 0.66], [222, H * 0.76]); line(g, [222, H * 0.69], [246, H * 0.86]); line(g, [182, H * 0.69], [166, H * 0.62]); flame(g, 166, H * 0.57, 10);
    for (let i = 0; i < 9; i++) line(g, [30 + rnd(i) * 300, H * (0.84 + rnd(i + 3) * 0.12)], [55 + rnd(i) * 300, H * (0.84 + rnd(i + 3) * 0.12)]); g.restore();
  },
  falls(g, w, h, wall) {
    if (!wall) paper(g, w, h, '#a59a80'); const r = Math.min(h * 0.15, w * 0.17); g.strokeStyle = g.fillStyle = wall ? '#3a3226' : INK; g.lineWidth = r * 0.12; g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle';
    const x = w * 0.42, X = w * 0.78; [0.2, 0.5, 0.8].forEach((f, i) => { const y = h * f; if (!i) { g.save(); g.translate(x, y); g.lineWidth = r * 0.14; arc(g, -r * 0.1, -r * 0.7, r * 0.22); line(g, [-r * 0.1, -r * 0.45], [0, r * 0.2], [r * 0.45, r * 0.35], [r * 0.2, r * 0.95]); line(g, [0, -r * 0.2], [r * 0.6, -r * 0.75]); line(g, [-r * 0.6, r * 0.95], [r * 0.8, r * 0.95]); g.restore(); } else { g.save(); g.translate(x, y); g.lineWidth = r * 0.09; SIGNS[i === 1 ? 'stag' : 'eagle'](g, r); g.restore(); } for (let k = 0; k <= i; k++) line(g, [X + k * r * 0.45, y - r * 0.6], [X + k * r * 0.45, y + r * 0.6]); if (i) { g.lineWidth = r * 0.09; flame(g, x + r * 1.45, y + r * 0.3, r * 0.7); flame(g, x - r * 1.45, y + r * 0.3, r * 0.7); } });
  },
  marks(g, w, h, wall) { if (!wall) paper(g, w, h, '#a8a08a'); const k = Math.min(h, w * 0.42); g.save(); g.translate(0, (h - k) / 2); mark(g, w, k, wall ? '#2b261d' : '#33291b'); g.restore(); },
  face(g, w, h) {
    paper(g, w, h, '#e9dcb4'); const u = Math.min(w, h) / 300; g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.strokeStyle = '#4a3820'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const a = Math.PI * (0.98 + i / 25 * 1.04); arc(g, Math.cos(a) * 78, -28 + Math.sin(a) * 84, 13, i, i + 4.6); } for (let i = 0; i < 30; i++) { const a = Math.PI * i / 29, r = 70 + (i % 3) * 14; arc(g, Math.cos(a) * r * 0.85, 34 + Math.sin(a) * r, 12, i * 2, i * 2 + 4.4); }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 14, -26); g.quadraticCurveTo(s * 34, -42, s * 56, -24); g.stroke(); g.beginPath(); g.moveTo(s * 18, -8); g.quadraticCurveTo(s * 34, -20, s * 50, -8); g.quadraticCurveTo(s * 34, 2, s * 18, -8); g.stroke(); line(g, [s * 58, -20], [s * 56, 22]); } line(g, [-8, -26], [-9, 20], [-13, 30], [0, 35], [13, 30], [9, 20]); g.beginPath(); g.moveTo(-24, 54); g.quadraticCurveTo(0, 44, 24, 54); g.quadraticCurveTo(0, 66, -24, 54); g.stroke(); g.restore();
  },
};
