/** The pages of the place of honey (data/seas/black-tale.js), drawn like those of drawings.js: name(g, w, h, wall). */
const TAU = Math.PI * 2, INK = '#2a2118', rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
const paper = (g, w, h, c = '#e2d3ab') => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? 'rgba(90,70,40,.10)' : 'rgba(255,250,230,.14)'; g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i + 0.2) * 3, 1 + rnd(i + 0.7) * 2); } };
const line = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const blob = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };

/** The five signs over the spouts, in a circle of radius r about 0, 0. */
export const SPOUT_SIGNS = {
  goat(g, r) { blob(g, 0, r * 0.2, r * 0.26, r * 0.42); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.12, -r * 0.15); g.quadraticCurveTo(s * r * 0.25, -r * 0.95, s * r * 0.8, -r * 0.55); g.stroke(); line(g, [s * r * 0.22, 0], [s * r * 0.62, r * 0.12]); } line(g, [0, r * 0.6], [0, r * 0.92]); },
  bee(g, r) { for (let i = 0; i < 4; i++) blob(g, 0, r * (-0.12 + i * 0.24), r * (0.3 - Math.abs(i - 1.2) * 0.05), r * 0.09); blob(g, 0, -r * 0.42, r * 0.18, r * 0.16); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.52, -r * 0.18, r * 0.36, r * 0.18, s * -0.5, 0, TAU); g.stroke(); line(g, [s * r * 0.06, -r * 0.55], [s * r * 0.25, -r * 0.85]); } },
  vine(g, r) { for (const [x, y] of [[-0.36, -0.1], [0, -0.1], [0.36, -0.1], [-0.18, 0.2], [0.18, 0.2], [0, 0.5]]) blob(g, x * r, y * r, r * 0.17, r * 0.17); g.beginPath(); g.moveTo(0, -r * 0.25); g.quadraticCurveTo(r * 0.05, -r * 0.7, r * 0.5, -r * 0.8); g.stroke(); blob(g, -r * 0.3, -r * 0.55, r * 0.3, r * 0.2, 0.5); },
  sisters(g, r) { for (const [x, y, q] of [[-0.6, 0.25, 1], [-0.2, 0.35, 0.8], [0.1, 0.02, 1.2], [0.5, 0.2, 0.9], [-0.3, -0.25, 0.8], [0.12, -0.5, 1], [0.62, -0.4, 0.8]]) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, l = r * 0.19 * q; line(g, [x * r - Math.cos(a) * l, y * r - Math.sin(a) * l], [x * r + Math.cos(a) * l, y * r + Math.sin(a) * l]); } },
  olive(g, r) { g.beginPath(); g.moveTo(-r * 0.7, r * 0.7); g.quadraticCurveTo(0, r * 0.1, r * 0.55, -r * 0.8); g.stroke(); for (let i = 0; i < 5; i++) { const x = r * (-0.45 + i * 0.22), y = r * (0.42 - i * 0.25); blob(g, x - r * 0.2, y - r * 0.12, r * 0.24, r * 0.08, 0.5); blob(g, x + r * 0.22, y + r * 0.1, r * 0.24, r * 0.08, 0.5); } blob(g, r * 0.32, r * 0.42, r * 0.15, r * 0.2); },
};

/** The floor of the hall of the feet, in metres: x from -FLOOR.w/2, y down from the far wall. The great one has three toes and goes seven steps; the bear has five and goes nine. */
export const FLOOR = { w: 11, h: 5.3, z: -18.25 };
const GREAT = Array.from({ length: 7 }, (_, i) => [-5.2 + i * 1.45, i % 2 ? 2.1 : 1.3]), BEAR = Array.from({ length: 9 }, (_, i) => [4.6 - i * 1.02, 4.5 - i * 0.26 + (i % 2 ? 0.17 : -0.17)]);
function tracks(g, w, c, c2) {
  const u = w / FLOOR.w; g.save(); g.scale(u, u); g.translate(FLOOR.w / 2, 0); g.fillStyle = c;
  for (const [x, y] of GREAT) { g.save(); g.translate(x, y); blob(g, -0.16, 0, 0.2, 0.17); for (const a of [-0.55, 0, 0.55]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-0.1, -0.1); g.quadraticCurveTo(0.3, -0.13, a ? 0.46 : 0.6, 0); g.quadraticCurveTo(0.3, 0.13, -0.1, 0.1); g.fill(); g.restore(); } g.restore(); }
  g.fillStyle = c2; for (const [i, [x, y]] of BEAR.entries()) { g.save(); g.translate(x, y); g.rotate(Math.PI - 0.25 + (i % 2 ? 0.12 : -0.12)); blob(g, 0, 0, 0.11, 0.085); for (let t = -2; t <= 2; t++) blob(g, 0.17 - Math.abs(t) * 0.02, t * 0.043, 0.025, 0.018); g.restore(); }
  g.restore();
}

export const BLACK_DRAW = {
  oarblade(g, w, h) {
    paper(g, w, h); const u = Math.min(w / 400, h / 300); g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.fillStyle = '#5b4632'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-190, -14); g.lineTo(-120, -18); g.quadraticCurveTo(-70, -92, 60, -96); g.quadraticCurveTo(178, -90, 180, 0); g.quadraticCurveTo(178, 90, 60, 96); g.quadraticCurveTo(-70, 92, -120, 18); g.lineTo(-190, 14); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = g.fillStyle = '#ead9b0'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(-62, -66); g.quadraticCurveTo(-30, -30, -54, 0); g.quadraticCurveTo(-30, 34, -60, 68); g.stroke(); g.beginPath(); g.moveTo(-46, 0); for (let i = 0; i < 4; i++) g.quadraticCurveTo(-28 + i * 36, i % 2 ? 34 : -34, -10 + i * 36, 0); g.stroke(); // the coast, and four bends
    line(g, [70, 22], [70, 42], [92, 42], [92, 22], [86, 22], [86, 28], [80, 28], [80, 22], [70, 22]); g.beginPath(); g.moveTo(104, 6); g.quadraticCurveTo(128, -48, 154, 6); g.stroke(); g.save(); g.translate(130, -48); g.lineWidth = 2; SPOUT_SIGNS.bee(g, 18); g.restore(); g.restore();
  },
  guestrule(g, w, h, wall) {
    if (!wall) paper(g, w, h, '#b9ae95'); const c = '#8f2f22'; g.fillStyle = g.strokeStyle = c; g.textAlign = 'left'; g.textBaseline = 'middle'; const q = h / 6.4; g.font = `700 ${q * 0.72}px Georgia, serif`;
    ['ΟΥΤΩΣ ΞΕΝΟΝ ΔΕΧΕΤΑΙ', 'ΛΟΥΣΑΤΩ ΠΡΩΤΟΝ', 'ΕΙΤΑ ΕΛΑΙΟΝ', 'ΕΙΤΑ ΟΙΝΟΝ', 'ΕΙΤΑ ΓΑΛΑ', 'ΤΟ ΔΕ ΜΕΛΙ ΗΜΕΤΕΡΟΝ'].forEach((t, i) => g.fillText(t, w * 0.05, q * (0.72 + i), w * 0.74));
    const x = w * 0.88, y = h * 0.62, r = h * 0.05; g.lineWidth = h * 0.016; g.beginPath(); g.arc(x, y - r * 3, r, 0, TAU); g.stroke(); line(g, [x, y - r * 2], [x, y + r * 1.4], [x - r * 1.2, y + r * 4]); line(g, [x, y + r * 1.4], [x + r * 1.2, y + r * 4]); line(g, [x - r * 2.6, y - r * 2.4], [x, y - r], [x + r * 2.6, y - r * 2.4]);
  },
  dragonwalk(g, w, h, wall) {
    if (!wall) { paper(g, w, h, '#cdc3ab'); const k = w * FLOOR.h / FLOOR.w; g.save(); g.translate(0, (h - k) / 2); g.strokeStyle = 'rgba(60,50,36,.5)'; g.lineWidth = w * 0.006; line(g, [w * 0.01, 0], [w * 0.01, k]); line(g, [w * 0.99, 0], [w * 0.99, k]); tracks(g, w, '#4a3f31', '#7a5a38'); g.restore(); } else tracks(g, w, 'rgba(24,18,12,.78)', 'rgba(48,32,18,.72)');
  },
  goldcoat(g, w, h) {
    paper(g, w, h, '#d9c79c'); const u = Math.min(w, h) / 300; g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.lineCap = 'round'; g.lineWidth = 3; const inside = (x, y) => Math.hypot(x / 66, (y - 4) / 88) < 1 || (Math.abs(Math.abs(x) - 82) < 34 && Math.abs(Math.abs(y - 4) - 78) < 17) || Math.hypot(x / 24, (y + 100) / 30) < 1;
    for (let i = 0; i < 700; i++) { const x = (rnd(i) - 0.5) * 240, y = (rnd(i + 0.4) - 0.5) * 270; if (!inside(x, y)) continue; g.strokeStyle = ['#b8821e', '#dba933', '#f0c95a', '#8f6216'][i % 4]; g.beginPath(); g.arc(x, y, 5 + rnd(i + 0.8) * 4, i, i + 4.4); g.stroke(); }
    g.fillStyle = INK; for (const [x, y] of [[-108, -74], [108, -74], [-108, 82], [108, 82]]) blob(g, x, y, 5, 5); g.restore();
  },
};
