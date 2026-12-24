/** The pages of the cave of Patana (data/seas/indies-tale.js), drawn like those of drawings.js: name(g, w, h, wall). The signs are free drawings after the kind of figures that the Taíno left on rock. */
const TAU = Math.PI * 2, INK = '#2a2118', RED = '#8a3322', rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
const line = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const arc = (g, x, y, r, a = 0, b = TAU) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const skin = (g, w, h, a = '#d8c6a0', b = '#c2ab82') => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(90,64,36,.09)' : 'rgba(255,250,230,.13)'; g.beginPath(); g.ellipse(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i + 0.2) * w * 0.02, 1 + rnd(i + 0.7) * h * 0.012, rnd(i) * 3, 0, TAU); g.fill(); } };
/** Drawn with a finger: a dark groove with a light edge. */
const finger = (g, lw, f) => { g.lineCap = g.lineJoin = 'round'; for (const [c, k, d] of [['rgba(255,248,226,.7)', 1.35, lw * 0.18], ['#7d5f3e', 1, 0], ['rgba(70,46,26,.55)', 0.4, -lw * 0.1]]) { g.save(); g.translate(d, d); g.strokeStyle = g.fillStyle = c; g.lineWidth = lw * k; f(); g.restore(); } };

/** Signs in a circle of radius r about 0, 0. The first five hang on the ringing stones, in the order of their values. */
export const STONES = [
  function bone(g, r) { g.save(); g.rotate(-0.7); line(g, [-r * 0.55, 0], [r * 0.55, 0]); for (const s of [-1, 1]) for (const e of [-1, 1]) arc(g, s * r * 0.68, e * r * 0.17, r * 0.17); g.restore(); },
  function gourd(g, r) { arc(g, 0, r * 0.3, r * 0.5); g.beginPath(); g.moveTo(-r * 0.2, -r * 0.14); g.quadraticCurveTo(-r * 0.05, -r * 0.4, -r * 0.18, -r * 0.62); g.moveTo(r * 0.2, -r * 0.14); g.quadraticCurveTo(r * 0.1, -r * 0.4, r * 0.05, -r * 0.62); g.stroke(); arc(g, -r * 0.06, -r * 0.7, r * 0.13); line(g, [-r * 0.34, r * 0.3], [r * 0.34, r * 0.3]); },
  function fish(g, r) { g.beginPath(); g.moveTo(-r * 0.8, 0); g.quadraticCurveTo(-r * 0.1, -r * 0.7, r * 0.45, 0); g.quadraticCurveTo(-r * 0.1, r * 0.7, -r * 0.8, 0); g.stroke(); line(g, [r * 0.45, 0], [r * 0.85, -r * 0.4], [r * 0.85, r * 0.4], [r * 0.45, 0]); arc(g, -r * 0.45, -r * 0.05, r * 0.05); line(g, [-r * 0.12, -r * 0.24], [-r * 0.12, r * 0.24]); },
  function wave(g, r) { for (const y of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(-r * 0.85, r * y); for (let i = 0; i < 4; i++) { const x = -0.85 + i * 0.425; g.quadraticCurveTo(r * (x + 0.106), r * (y - 0.36), r * (x + 0.2125), r * y); g.quadraticCurveTo(r * (x + 0.319), r * (y + 0.36), r * (x + 0.425), r * y); } g.stroke(); } },
  function frog(g, r) { g.beginPath(); g.ellipse(0, r * 0.05, r * 0.28, r * 0.42, 0, 0, TAU); g.stroke(); for (const s of [-1, 1]) { arc(g, s * r * 0.17, -r * 0.5, r * 0.11); line(g, [s * r * 0.24, -r * 0.15], [s * r * 0.62, -r * 0.3], [s * r * 0.6, -r * 0.68]); line(g, [s * r * 0.24, r * 0.28], [s * r * 0.75, r * 0.12], [s * r * 0.5, r * 0.75], [s * r * 0.75, r * 0.84]); } },
];
const spin = (g, x, y, r, n = 3) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * TAU * n; g.lineTo(x + Math.cos(a) * r * t, y + Math.sin(a) * r * t); } g.stroke(); };
/** The nine animals beside the cups, crab to snake. */
export const CUPS = [
  (g, r) => { g.beginPath(); g.ellipse(0, 0, r * 0.45, r * 0.3, 0, 0, TAU); g.stroke(); for (const s of [-1, 1]) { line(g, [s * r * 0.4, -r * 0.15], [s * r * 0.75, -r * 0.45]); arc(g, s * r * 0.75, -r * 0.62, r * 0.17, 0.4, 5.6); for (const k of [0, 0.2]) line(g, [s * r * 0.4, r * (0.05 + k)], [s * r * 0.8, r * (0.2 + k * 1.6)]); } },
  (g, r) => { arc(g, 0, 0, r * 0.48); line(g, [-r * 0.3, -r * 0.2], [r * 0.3, r * 0.2]); line(g, [r * 0.3, -r * 0.2], [-r * 0.3, r * 0.2]); arc(g, 0, -r * 0.66, r * 0.17); for (const s of [-1, 1]) { line(g, [s * r * 0.4, -r * 0.3], [s * r * 0.8, -r * 0.5]); line(g, [s * r * 0.4, r * 0.3], [s * r * 0.75, r * 0.6]); } },
  (g, r) => { g.beginPath(); g.moveTo(-r * 0.85, r * 0.6); g.quadraticCurveTo(-r * 0.4, -r * 0.3, r * 0.2, -r * 0.1); g.lineTo(r * 0.75, -r * 0.45); g.stroke(); arc(g, r * 0.68, -r * 0.4, r * 0.14); for (let i = 0; i < 5; i++) line(g, [r * (-0.5 + i * 0.2), r * (0.05 - i * 0.05)], [r * (-0.5 + i * 0.2), r * (-0.22 - i * 0.05)]); for (const x of [-0.35, 0.25]) line(g, [r * x, 0], [r * (x + 0.05), r * 0.5], [r * (x + 0.25), r * 0.5]); },
  STONES[4],
  (g, r) => { arc(g, 0, 0, r * 0.2); for (const s of [-1, 1]) { line(g, [s * r * 0.1, -r * 0.18], [s * r * 0.17, -r * 0.42]); line(g, [s * r * 0.2, 0], [s * r * 0.5, -r * 0.5], [s * r * 0.92, -r * 0.3], [s * r * 0.75, r * 0.25], [s * r * 0.5, 0], [s * r * 0.3, r * 0.3], [0, r * 0.2]); } },
  (g, r) => { g.beginPath(); g.ellipse(0, r * 0.1, r * 0.45, r * 0.68, 0, 0, TAU); g.stroke(); for (const s of [-1, 1]) { arc(g, s * r * 0.19, -r * 0.22, r * 0.16); line(g, [s * r * 0.3, -r * 0.45], [s * r * 0.4, -r * 0.8]); } line(g, [-r * 0.07, 0], [0, r * 0.14], [r * 0.07, 0]); },
  STONES[2],
  (g, r) => { line(g, [-r * 0.6, r * 0.7], [-r * 0.5, 0], [r * 0.4, 0], [r * 0.5, r * 0.7]); line(g, [-r * 0.5, 0], [-r * 0.85, -r * 0.4]); line(g, [r * 0.4, 0], [r * 0.45, -r * 0.45], [r * 0.6, -r * 0.65], [r * 0.62, -r * 0.42], [r * 0.92, -r * 0.3], [r * 0.45, -r * 0.1]); },
  (g, r) => { g.beginPath(); g.moveTo(-r * 0.85, r * 0.5); g.bezierCurveTo(-r * 0.3, r, -r * 0.5, -r * 0.5, 0, 0); g.bezierCurveTo(r * 0.5, r * 0.5, r * 0.2, -r * 0.6, r * 0.75, -r * 0.5); g.stroke(); line(g, [r * 0.75, -r * 0.5], [r * 0.95, -r * 0.62]); line(g, [r * 0.75, -r * 0.5], [r * 0.95, -r * 0.4]); },
];
/** What covers the walls of the passage: suns, spirals, faces. */
export const GLYPHS = [
  (g, r) => { arc(g, 0, 0, r * 0.4); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; line(g, [Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52], [Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85]); } dot(g, -r * 0.14, -r * 0.08, r * 0.05); dot(g, r * 0.14, -r * 0.08, r * 0.05); },
  (g, r) => spin(g, 0, 0, r * 0.8), (g, r) => { for (const q of [0.25, 0.48, 0.75]) arc(g, 0, 0, r * q); },
  (g, r) => { arc(g, 0, 0, r * 0.7); for (const s of [-1, 1]) { arc(g, s * r * 0.27, -r * 0.15, r * 0.15); line(g, [s * r * 0.27, r * 0.05], [s * r * 0.27, r * 0.48]); } arc(g, 0, r * 0.3, r * 0.12); },
  (g, r) => { arc(g, 0, -r * 0.55, r * 0.2); line(g, [0, -r * 0.35], [0, r * 0.3]); line(g, [-r * 0.6, -r * 0.5], [-r * 0.5, -r * 0.1], [r * 0.5, -r * 0.1], [r * 0.6, -r * 0.5]); line(g, [-r * 0.4, r * 0.85], [0, r * 0.3], [r * 0.4, r * 0.85]); },
  STONES[4],
];
/** The weeping face: with(g, r) in lines. */
const weeper = (g, r) => { arc(g, 0, 0, r); for (const s of [-1, 1]) { arc(g, s * r * 0.38, -r * 0.15, r * 0.22); arc(g, s * r * 0.38, -r * 0.15, r * 0.08); g.beginPath(); g.moveTo(s * r * 0.33, r * 0.1); g.lineTo(s * r * 0.36, r * 0.78); g.moveTo(s * r * 0.45, r * 0.1); g.lineTo(s * r * 0.5, r * 0.68); g.stroke(); } g.beginPath(); g.ellipse(0, r * 0.45, r * 0.24, r * 0.12, 0, 0, TAU); g.stroke(); line(g, [0, -r * 0.05], [-r * 0.08, r * 0.2], [r * 0.08, r * 0.2]); };

export const INDIES_DRAW = {
  fingers(g, w, h) {
    skin(g, w, h, '#e6d9b8', '#d3c096'); const u = w / 400, H = h / u; g.save(); g.scale(u, u); const y = H * 0.52;
    finger(g, 5, () => { // the snout of land, its coast above and below
      g.beginPath(); g.moveTo(12, y - H * 0.24); g.bezierCurveTo(90, y - H * 0.3, 150, y - H * 0.12, 236, y - 6); g.quadraticCurveTo(250, y + 6, 232, y + 14); g.bezierCurveTo(160, y + H * 0.08, 110, y + H * 0.2, 12, y + H * 0.24); g.stroke();
      g.beginPath(); g.arc(330, y + 6, 40, Math.PI, 0); g.stroke(); for (let i = 0; i < 8; i++) { const a = Math.PI + (i + 0.5) / 8 * Math.PI; line(g, [330 + Math.cos(a) * 49, y + 6 + Math.sin(a) * 49], [330 + Math.cos(a) * 66, y + 6 + Math.sin(a) * 66]); }
      for (const k of [18, 34]) { g.beginPath(); g.moveTo(262, y + k); for (let i = 0; i < 5; i++) g.quadraticCurveTo(275 + i * 26, y + k - 11, 288 + i * 26, y + k); g.stroke(); } });
    finger(g, 3, () => { for (const s of [-1, 1]) { arc(g, 330 + s * 14, y - 10, 4.5); line(g, [330 + s * 14, y - 3], [330 + s * 15, y + 4]); } });
    finger(g, 3, () => { for (let i = 0; i < 9; i++) dot(g, 208 - i * 14.5, y + 2 - Math.sin(i * 0.5) * 11, 3.4); arc(g, 72, y - 2, 13); }); g.restore();
  },
  /** Two men from above; north is not marked. One looks along the yellow line, the other a quarter farther to the right. */
  quarter(g, w, h, wall) {
    if (!wall) skin(g, w, h, '#cdb98f', '#b39b70'); const u = Math.min(w / 400, h / 300); g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.lineCap = g.lineJoin = 'round';
    const A = -Math.PI / 4, man = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = g.fillStyle = c; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 15, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#e8d8b0'; dot(g, 3, 0, 14); g.fillStyle = c; dot(g, 3, 0, 10.5); g.beginPath(); g.moveTo(12, -5); g.lineTo(27, 0); g.lineTo(12, 5); g.fill(); g.beginPath(); g.moveTo(-4, -32); g.quadraticCurveTo(-34, -22, -27, 0); g.quadraticCurveTo(-34, 22, -4, 32); g.stroke(); g.strokeStyle = '#e8d8b0'; g.lineWidth = 3; line(g, [-32, -5], [-23, 5]); line(g, [-32, 5], [-23, -5]); g.restore(); };
    g.strokeStyle = '#d9a21c'; g.lineWidth = 8; line(g, [92 + Math.cos(A) * 38, 26 + Math.sin(A) * 38], [92 + Math.cos(A) * 122, 26 + Math.sin(A) * 122]); g.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = 92 + Math.cos(A) * 136, y = 26 + Math.sin(A) * 136; line(g, [x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * 18, y + Math.sin(a) * 18]); }
    man(92, 26, A, RED); man(-92, 26, A + Math.PI / 2, INK); g.strokeStyle = '#2f6f9a'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { const x = -92 + 34 + (i % 3) * 20 - (i > 2 ? -8 : 0), y = 26 + 34 + (i % 3) * 14 + (i > 2 ? 26 : 0); line(g, [x, y], [x + 11, y + 11]); }
    g.strokeStyle = RED; g.lineWidth = 4; g.setLineDash([3, 10]); arc(g, -92, 26, 62, A, A + Math.PI / 2); g.setLineDash([]); g.strokeStyle = '#d9a21c'; g.lineWidth = 4; line(g, [-92 + Math.cos(A) * 40, 26 + Math.sin(A) * 40], [-92 + Math.cos(A) * 66, 26 + Math.sin(A) * 66]); g.restore();
  },
  cups(g, w, h) {
    skin(g, w, h, '#a8977a', '#8a7a60'); const y = h * 0.56, s = w / 9.6; g.lineCap = g.lineJoin = 'round'; g.fillStyle = 'rgba(255,240,180,.35)'; g.beginPath(); g.moveTo(0, y - h * 0.09); g.lineTo(w, y - h * 0.15); g.lineTo(w, y - h * 0.03); g.lineTo(0, y + h * 0.03); g.fill();
    CUPS.forEach((f, i) => { const x = s * (0.8 + i), q = g.createRadialGradient(x - s * 0.08, y - s * 0.1, s * 0.05, x, y, s * 0.36); q.addColorStop(0, '#241c12'); q.addColorStop(0.8, '#4a3c28'); q.addColorStop(1, '#7d6c50'); g.fillStyle = q; dot(g, x, y, s * 0.34); g.save(); g.translate(x, y + (i % 2 ? -1 : 1) * h * 0.29); g.strokeStyle = g.fillStyle = '#2f2214'; g.lineWidth = s * 0.055; f(g, s * 0.4); g.restore(); });
  },
  face(g, w, h) {
    skin(g, w, h, '#d9b45c', '#8a6a34'); const u = Math.min(w, h) / 300; g.save(); g.translate(w / 2, h * 0.42); g.scale(u, u); const q = g.createRadialGradient(-20, -30, 10, 0, 0, 108); q.addColorStop(0, '#fff0b0'); q.addColorStop(0.7, '#e2b75a'); q.addColorStop(1, '#a87a34'); g.fillStyle = q; dot(g, 0, 0, 92); g.strokeStyle = g.fillStyle = '#4a3014'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; weeper(g, 92); g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 66, 82); g.quadraticCurveTo(s * 96, 128, s * 8, 134); g.stroke(); for (const k of [-6, 0, 6]) line(g, [s * 10, 134], [s * -4, 134 + k]); } g.restore();
  },
};
