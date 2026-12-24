/** The pages of Tycho Brahe's lock (data/seas/baltic-tale.js), drawn like those of drawings.js: name(g, w, h, wall). */
const TAU = Math.PI * 2, INK = '#2a2118', RED = '#8b3a22', rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
const paper = (g, w, h, c = '#e2d3ab') => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? 'rgba(90,70,40,.10)' : 'rgba(255,250,230,.14)'; g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i + 0.2) * 3, 1 + rnd(i + 0.7) * 2); } };
const line = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const arc = (g, x, y, r, a = 0, b = TAU) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const star = (g, x, y, r, n = 6) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * 0.4 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
export const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'], PLANET_COLOURS = ['#c9ccc8', '#f1dfa0', '#d2603a', '#e6b87a', '#b9a06a'];
/** The signs of the wanderers, drawn with a pen, so that no typeface is needed. */
export function sign(g, k, x, y, r, c = INK, lw = r * 0.2) {
  g.save(); g.translate(x, y); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; const s = r;
  if (k < 2) { const Y = k ? -s * 0.3 : -s * 0.15; arc(g, 0, Y, s * 0.42); line(g, [0, Y + s * 0.42], [0, s]); line(g, [-s * 0.3, s * 0.65], [s * 0.3, s * 0.65]); if (!k) arc(g, 0, Y - s * 0.78, s * 0.36, 0.15, Math.PI - 0.15); }
  if (k === 2) { arc(g, -s * 0.15, s * 0.25, s * 0.5); line(g, [s * 0.2, -s * 0.1], [s * 0.75, -s * 0.7]); line(g, [s * 0.3, -s * 0.75], [s * 0.78, -s * 0.73], [s * 0.76, -s * 0.24]); }
  if (k === 3) { g.beginPath(); g.moveTo(-s * 0.6, -s * 0.5); g.bezierCurveTo(-s * 0.4, -s * 1.05, s * 0.45, -s * 0.8, s * 0.05, -s * 0.1); g.quadraticCurveTo(-s * 0.2, s * 0.25, -s * 0.65, s * 0.35); g.lineTo(s * 0.7, s * 0.35); g.stroke(); line(g, [s * 0.4, -s * 0.5], [s * 0.4, s * 0.95]); }
  if (k === 4) { line(g, [-s * 0.2, -s], [-s * 0.2, s * 0.5]); line(g, [-s * 0.55, -s * 0.65], [s * 0.2, -s * 0.65]); g.beginPath(); g.moveTo(-s * 0.2, -s * 0.05); g.bezierCurveTo(s * 0.3, -s * 0.55, s * 0.85, -s * 0.05, s * 0.3, s * 0.45); g.quadraticCurveTo(s * 0.1, s * 0.75, s * 0.45, s * 0.9); g.stroke(); }
  g.restore();
}
export const BALTIC_DRAW = {
  /** Tycho's order: the Earth in the middle, the Sun goes round it, and the five go round the Sun. */
  heavens(g, w, h, wall) {
    if (!wall) paper(g, w, h); const u = Math.min(w, h) / 400; g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.fillStyle = '#1d3448'; g.beginPath(); g.arc(0, 0, 196, 0, TAU); g.fill(); g.strokeStyle = '#b08a45'; g.lineWidth = 7; arc(g, 0, 0, 193); g.fillStyle = '#e9d59a'; for (let i = 0; i < 46; i++) { const a = i * 0.1366 * 1.01; g.beginPath(); g.arc(Math.cos(a) * 183, Math.sin(a) * 183, i % 5 ? 1.4 : 3, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(0, 0, 176, 0, TAU); g.clip(); const S = [-34, -36], E = [22, 44]; // the Sun and the Earth
    g.strokeStyle = 'rgba(233,213,154,.35)'; g.lineWidth = 1.4; g.setLineDash([5, 5]); arc(g, ...E, Math.hypot(S[0] - E[0], S[1] - E[1])); arc(g, ...E, 22); g.setLineDash([]);
    const R = [24, 44, 70, 98, 128], A = [0.4, 3.5, 5.45, 2.75, 1.05]; g.lineWidth = 2; R.forEach((r, i) => { g.strokeStyle = PLANET_COLOURS[i]; g.globalAlpha = 0.6; arc(g, ...S, r); g.globalAlpha = 1; });
    g.fillStyle = '#e2a93a'; star(g, ...S, 17, 12); g.fillStyle = '#ffe28d'; g.beginPath(); g.arc(...S, 9, 0, TAU); g.fill(); g.fillStyle = '#6f9a5c'; g.beginPath(); g.arc(...E, 10, 0, TAU); g.fill(); g.strokeStyle = '#e9d59a'; g.lineWidth = 2; arc(g, ...E, 10); g.fillStyle = '#e8e4d2'; g.beginPath(); g.arc(E[0] + 21, E[1] + 7, 4, 0, TAU); g.fill();
    R.forEach((r, i) => { const x = S[0] + Math.cos(A[i]) * r, y = S[1] + Math.sin(A[i]) * r, d = i < 2 ? 15 : 17; g.fillStyle = PLANET_COLOURS[i]; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill(); const lx = x + Math.cos(A[i]) * d, ly = y + Math.sin(A[i]) * d; sign(g, i, lx, ly, i < 2 ? 9 : 11, '#fff4d0', 2.2); }); g.restore();
  },
  /** The same star four times: 84, 47, 28, 47. */
  starlog(g, w, h, wall) {
    if (!wall) { g.fillStyle = '#4b463d'; g.fillRect(0, 0, w, h); } const u = w / 400, c = '#efe9d8'; g.save(); g.scale(u, u); g.fillStyle = g.strokeStyle = c; g.textBaseline = 'middle'; g.font = '27px "IM Fell English SC", Georgia, serif'; g.textAlign = 'center'; g.fillText('The new Star in the Chair', 200, 30); g.lineWidth = 2; line(g, [40, 52], [360, 50]);
    [['9 in the evening', 84], ['3 in the night', 47], ['9 in the morning', 28], ['3 in the afternoon', 47]].forEach(([t, n], i) => { const y = 84 + i * 44; star(g, 34, y, 9, 5); g.textAlign = 'left'; g.font = '24px "IM Fell English", Georgia, serif'; g.fillText(t, 56, y); g.textAlign = 'right'; g.font = '30px "IM Fell English", Georgia, serif'; g.fillText(`${n}°`, 366, y); }); g.font = 'italic 16px "IM Fell English", Georgia, serif'; g.textAlign = 'center'; g.fillText('and still I saw it', 264, 171); g.lineWidth = 1.5; line(g, [214, 181], [314, 180]); g.font = '20px "IM Fell English", Georgia, serif'; g.fillText('heights above the north horizon', 200, 262); g.restore();
  },
  /** An arch from the lowest to the highest, with the Pole half-way. */
  middle(g, w, h) {
    paper(g, w, h, '#b99a6c'); const u = w / 400; g.save(); g.scale(u, u); const H = h / u, x = 150, y = H * 0.5, r = Math.min(86, H * 0.36); g.strokeStyle = g.fillStyle = '#33220f'; g.lineWidth = 3; g.lineCap = 'round'; line(g, [24, H * 0.93], [376, H * 0.93]); arc(g, x, y, r); g.fillStyle = '#33220f'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); star(g, x, y - r, 11, 5); star(g, x, y + r, 11, 5); g.setLineDash([5, 6]); g.lineWidth = 1.6; for (const Y of [y - r, y, y + r]) line(g, [x + 12, Y], [268, Y]); g.setLineDash([]); g.font = '23px "IM Fell English", Georgia, serif'; g.textBaseline = 'middle'; g.fillText('highest', 276, y - r); g.fillText('the Pole', 276, y); g.fillText('lowest', 276, y + r); g.restore();
  },
  /** The two rings. */
  belt(g, w, h, wall) {
    if (!wall) paper(g, w, h, '#c9a75c'); const u = Math.min(w, h) / 300; g.save(); g.translate(w / 2, h / 2); g.scale(u, u); g.strokeStyle = g.fillStyle = '#3a2812'; g.lineWidth = 4; arc(g, 0, 0, 112); g.save(); g.rotate(0.6); g.lineWidth = 2.5; line(g, [0, -132], [0, 132]); g.fillStyle = RED; star(g, 0, -134, 11, 6); g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 112, 26, 0, 0, TAU); g.stroke(); g.strokeStyle = '#3a2812'; g.lineWidth = 2.5; arc(g, 0, 0, 96); for (let i = 0; i <= 9; i++) { const a = -i * 10 * Math.PI / 180; line(g, [Math.cos(a) * 96, Math.sin(a) * 96], [Math.cos(a) * (i % 3 ? 88 : 80), Math.sin(a) * (i % 3 ? 88 : 80)]); } g.fillStyle = '#3a2812'; g.font = '19px "IM Fell English", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const n of [0, 30, 60, 90]) { const a = -n * Math.PI / 180; g.fillText(n, Math.cos(a) * 64, Math.sin(a) * 64); } g.restore(); g.fillStyle = '#3a2812'; g.font = '20px "IM Fell English SC", Georgia, serif'; g.fillText('the Pole', 60, -128); g.fillStyle = RED; g.fillText('the belt', -92, 132); g.restore();
  },
  sight(g, w, h) {
    paper(g, w, h); g.fillStyle = '#b08a45'; g.strokeStyle = '#4a3515'; g.lineWidth = w * 0.006; g.fillRect(w * 0.12, h * 0.6, w * 0.76, h * 0.09); g.strokeRect(w * 0.12, h * 0.6, w * 0.76, h * 0.09); for (const x of [0.17, 0.71]) { g.fillStyle = '#c9a257'; g.fillRect(w * x, h * 0.26, w * 0.12, h * 0.34); g.strokeRect(w * x, h * 0.26, w * 0.12, h * 0.34); g.fillStyle = '#2a2118'; g.fillRect(w * (x + 0.054), h * 0.32, w * 0.012, h * 0.2); }
  },
};
