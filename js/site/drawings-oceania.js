/** The pages of the city that came through the air (data/seas/oceania-tale.js), drawn like those of drawings.js: name(g, w, h, wall). The five signs are ours; the turtle, the eel and the cup are Pohnpei's. */
const TAU = Math.PI * 2, INK = '#2a211c', RED = '#b23a2c', FIBRE = '#b98a52', rnd = (n) => { const x = Math.sin(n * 78.3) * 43758.5453; return x - Math.floor(x); };
const line = (g, P, w = 2, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const shape = (g, P, c, w = 1.4) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
const dot = (g, x, y, a, b = a, c = INK, w = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
const word = (g, x, y, t, size = 7, c = INK) => { g.fillStyle = c; g.textAlign = 'center'; g.font = `italic ${size}px Georgia, serif`; g.fillText(t, x, y); };
/** Bark cloth with a field of 200 by 140 in the middle. */
const page = (g, w, h, f, ground = '#eee2c6') => { g.fillStyle = ground; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = i % 2 ? 'rgba(140,100,56,.10)' : 'rgba(255,255,248,.3)'; g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, i % 4 < 2 ? w * 0.06 : 1.5, i % 4 < 2 ? 1.5 : h * 0.06); } const k = Math.min(w / 200, h / 140); g.save(); g.translate((w - 200 * k) / 2, (h - 140 * k) / 2); g.scale(k, k); f(); g.restore(); };

/** Turtle, bird, flower, eel, crab: as somebody scratches them into stone, about 24 wide round 0, 0. */
export const SIGNS = [
  (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 1, 7, 8.4, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, -10, 2.4, 2.8, 0, 0, TAU); g.stroke(); line(g, [[0, -7], [0, 9]], w * 0.8, c); line(g, [[-6, -2], [6, -2]], w * 0.8, c); line(g, [[-6, 4], [6, 4]], w * 0.8, c); for (const e of [-1, 1]) { line(g, [[e * 5, -5], [e * 11, -9], [e * 9, -3]], w, c); line(g, [[e * 5, 7], [e * 9, 11], [e * 8, 6]], w, c); } },
  (g, c, w) => { line(g, [[-12, -4], [-5, -7], [0, -1], [5, -7], [12, -4]], w, c); line(g, [[0, -1], [0, 5], [-4, 11], [0, 9], [4, 11], [0, 5]], w, c); line(g, [[0, -1], [0, -6], [3, -9], [0, -9.5], [-1.4, -7]], w, c); },
  (g, c, w) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 5, 3.3, a, 0, TAU); g.stroke(); } dot(g, 0, 0, 1.8, 1.8, c); },
  (g, c, w) => { g.strokeStyle = c; g.lineWidth = w * 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, 7); g.bezierCurveTo(-7, -9, -3, -9, -1, 1); g.bezierCurveTo(1, 11, 6, 10, 9, -5); g.stroke(); g.lineWidth = w; g.beginPath(); g.ellipse(9.8, -8, 2.6, 3.8, 0.3, 0, TAU); g.stroke(); dot(g, 10.2, -9, 0.9, 0.9, c); },
  (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 2, 7.4, 4.8, 0, 0, TAU); g.stroke(); for (const e of [-1, 1]) { for (let i = 0; i < 3; i++) line(g, [[e * (6 - i), 4 + i * 1.3], [e * (11 - i), 5 + i * 3], [e * (11 - i * 1.4), 8 + i * 1.8]], w * 0.8, c); line(g, [[e * 5, -2], [e * 9, -6]], w, c); g.beginPath(); g.arc(e * 9, -9, 3.2, e > 0 ? 2.2 : -0.6, e > 0 ? 7.4 : 4.5); g.stroke(); line(g, [[e * 2, -2.6], [e * 2.4, -5]], w * 0.8, c); } },
];
const sign = (g, i, x, y, k, c = INK, w = 1.8) => { g.save(); g.translate(x, y); g.scale(k, k); SIGNS[i](g, c, w); g.restore(); };
/** One sign cut into a boulder: dark in the groove, light at its edge. */
export const cut = (i) => (g, w, h) => { g.clearRect(0, 0, w, h); const k = w / 32; for (const [d, c, q] of [[1.6, 'rgba(255,248,226,.55)', 2.8], [0, 'rgba(16,13,12,.95)', 2.6]]) sign(g, i, w / 2 + d, h / 2 + d + k, k, c, q); };

/** A bit of cord with a round knot on it, seen from the side. */
const knot = (g, x, y, red) => { for (const e of [-1, 1]) dot(g, x, y + e * 1.8, 6, 3.4, FIBRE, 1.4, e * 0.35); line(g, [[x - 4, y + 2], [x + 4, y - 2]], 1.2); if (red) { for (let i = -2; i < 3; i++) line(g, [[x - 6.4, y + i * 1.6 + 1], [x + 6.4, y + i * 1.6 - 1]], 1.5, RED); line(g, [[x + 6, y], [x + 15, y + 5], [x + 13, y + 11]], 1.4, RED); } };
export const OCEANIA_DRAW = {
  /** From the shell upwards: five knots, the fifth with a red thread, and then nothing. */
  knotcord: (g, w, h) => page(g, w, h, () => {
    const P = Array.from({ length: 40 }, (_, i) => [100 + Math.sin(i * 0.24) * 5, 124 - i * 3]); line(g, P, 5); line(g, P, 3, FIBRE); for (let i = 1; i < 39; i += 1) line(g, [[P[i][0] - 1.6, P[i][1] + 1], [P[i][0] + 1.6, P[i][1] - 1]], 0.7);
    [32, 28, 24, 20, 16].forEach((q, i) => { const p = P[37 - q]; knot(g, p[0], p[1], i === 4); }); shape(g, [[100, 121], [91, 127], [92, 135], [100, 138], [108, 135], [109, 127]], '#f4e4cc'); for (const x of [-5, -2, 2, 5]) line(g, [[100 + x * 0.4, 123], [100 + x * 1.2, 136]], 0.9, '#a8704c'); for (let i = 0; i < 6; i++) line(g, [[P[39][0] - 3 + i * 1.2, P[39][1]], [P[39][0] - 7 + i * 2.6, P[39][1] - 6 - (i % 2) * 2]], 0.8, FIBRE);
    word(g, 146, 134, 'the shell from the sea bed', 6.6); word(g, 42, 12, 'and nothing more', 6.6);
  }),
  /** Five signs in the stone floor of Lelu. */
  fourbeasts: (g, w, h) => page(g, w, h, () => {
    shape(g, [[8, 34], [60, 27], [118, 31], [192, 26], [195, 88], [140, 95], [70, 91], [6, 96]], '#6f6a62', 2); for (let i = 0; i < 90; i++) dot(g, 14 + rnd(i) * 172, 36 + rnd(i + 0.4) * 50, 0.4 + rnd(i + 0.2), 0.5, i % 2 ? 'rgba(20,18,16,.35)' : 'rgba(240,236,222,.35)');
    for (let i = 0; i < 5; i++) { sign(g, i, 28 + i * 36, 61, 1.16, '#efe6cf', 2); word(g, 28 + i * 36, 112, ['turtle', 'bird', 'flower', 'eel', 'crab'][i], 9); } word(g, 28, 122, 'the highest', 6); word(g, 64, 122, 'his voice', 6); word(g, 100, 122, 'his wife', 6); word(g, 136, 122, 'let him sleep', 6); word(g, 172, 122, 'would like to', 6);
  }),
  /** The gate at four heights of the sea. */
  foursteps: (g, w, h) => page(g, w, h, () => {
    for (let q = 0; q < 4; q++) { const X = 6 + q * 48, up = q * 13; for (let i = 0; i < 4; i++) { shape(g, [[X + 4 + i * 8, 112], [X + 4 + i * 8, 99 - i * 13], [X + 42, 99 - i * 13], [X + 42, 112]], i % 2 ? '#7f7a70' : '#8d877b', 1.2); for (let j = 0; j < 4; j++) dot(g, X + 7 + i * 8 + j * 1.6, 104 - i * 13, 0.8, 0.8, '#f0e8d4'); } const y = 108 - up; g.fillStyle = 'rgba(70,150,150,.72)'; g.fillRect(X, y, 44, 112 - y + 4); line(g, [[X, y], [X + 11, y - 1.6], [X + 22, y], [X + 33, y - 1.6], [X + 44, y]], 1.4, '#1f5a60'); word(g, X + 22, 128, ['low water', 'a quarter', 'half', 'three quarters'][q], 6.8); }
    word(g, 100, 24, 'the sea at the gate', 9);
  }),
  /** Raked coral, rain, two leaves' worth of quiet, and a small blue fish. */
  marker3: (g, w, h) => page(g, w, h, () => {
    shape(g, [[14, 10], [186, 10], [186, 130], [14, 130]], '#3a3632', 2); shape(g, [[34, 30], [166, 30], [166, 114], [34, 114]], '#f2ece0', 1.4); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(120,110,96,.5)'; g.lineWidth = 0.9; g.beginPath(); for (let x = 36; x <= 164; x += 4) { const y = 38 + i * 9 + Math.sin(x * 0.07 + i * 0.3) * 1.6; x === 36 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 26; i++) { const x = 70 + rnd(i) * 60, y = 12 + rnd(i + 0.4) * 80; line(g, [[x, y], [x - 1.4, y + 9]], 0.9, 'rgba(70,120,140,.7)'); } g.save(); g.translate(98, 76); g.rotate(-0.4); g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-4, -14, 22, 0); g.quadraticCurveTo(-4, 14, -22, 0); g.fillStyle = '#5f8f3f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); line(g, [[-28, 1], [20, 0]], 1); for (let i = -3; i < 4; i++) for (const e of [-1, 1]) line(g, [[i * 5, 0], [i * 5 + 4, e * 6 * (1 - Math.abs(i) * 0.18)]], 0.6); g.restore();
    dot(g, 150, 122, 5, 2.4, '#3f8ad0', 1); shape(g, [[145.5, 122], [141, 119], [141, 125]], '#3f8ad0', 1); dot(g, 152.6, 121.5, 0.6);
  }, '#d8ccb0'),
};
