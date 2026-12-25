/**
 * Procedural painterly textures. Everything is drawn on small canvases at start-up,
 * so the game ships no image files. All tile seamlessly.
 */
import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function toTexture(c, { repeat = true, srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

/** Draws fn at every wrapped position so shapes crossing an edge still tile. */
function wrap(g, size, x, y, r, fn) {
  for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
    const px = x + ox, py = y + oy;
    if (px < -r || py < -r || px > size + r || py > size + r) continue;
    g.save(); g.translate(px, py); fn(g); g.restore();
  }
}

/** Soft cloudy blotches: the "watercolour" base every texture shares. */
function mottle(g, S, r, n, colors, min, max, alpha) {
  for (let i = 0; i < n; i++) {
    const rad = min + r() * (max - min), col = colors[(r() * colors.length) | 0];
    wrap(g, S, r() * S, r() * S, rad, (q) => {
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, rad);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      q.globalAlpha = alpha; q.fillStyle = gr; q.fillRect(-rad, -rad, rad * 2, rad * 2);
    });
  }
  g.globalAlpha = 1;
}
/** Short dry-brush strokes. */
function strokes(g, S, r, n, len, width, angle, spread, color, alpha) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = angle + (r() - 0.5) * spread, l = len * (0.4 + r()), w = width * (0.4 + r());
    const c = color(r), al = alpha * (0.4 + r() * 0.6);
    wrap(g, S, r() * S, r() * S, l, (q) => {
      q.globalAlpha = al; q.strokeStyle = c; q.lineWidth = w;
      q.beginPath(); q.moveTo(-Math.cos(a) * l / 2, -Math.sin(a) * l / 2);
      q.quadraticCurveTo((r() - 0.5) * w * 2, (r() - 0.5) * w * 2, Math.cos(a) * l / 2, Math.sin(a) * l / 2); q.stroke();
    });
  }
  g.globalAlpha = 1;
}
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

const paint = {
  plaster(S = 256) {
    const [c, g] = canvas(S), r = rng(11);
    g.fillStyle = '#ece3d0'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 26, ['#fffaf0', '#dccbab', '#e4d8c0', '#f8efdc'], 20, 70, 0.34);
    strokes(g, S, r, 260, 26, 5, 0.3, 2.2, (q) => (q() < 0.5 ? '#fff9ea' : '#c9b998'), 0.13);
    strokes(g, S, r, 26, 60, 3, Math.PI / 2, 0.1, () => '#a8916a', 0.1);
    return c;
  },
  /** Fresh limewash: brighter and calmer than London's plaster. */
  lime(S = 256) {
    const [c, g] = canvas(S), r = rng(15);
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 16, ['#ffffff', '#efe6d2', '#fffdf6'], 24, 70, 0.22);
    strokes(g, S, r, 220, 30, 5, 0.3, 2.2, (q) => (q() < 0.5 ? '#ffffff' : '#e2d6bd'), 0.14);
    return c;
  },
  timber(S = 256) {
    const [c, g] = canvas(S), r = rng(12);
    g.fillStyle = '#d6bd9c'; g.fillRect(0, 0, S, S);
    strokes(g, S, r, 420, 90, 3, Math.PI / 2, 0.08, (q) => ['#a5825c', '#f6dfbd', '#c09c72', '#8a6b49'][(q() * 4) | 0], 0.4);
    for (let i = 0; i < 6; i++) wrap(g, S, r() * S, r() * S, 12, (q) => {
      q.globalAlpha = 0.5; q.strokeStyle = '#4a3724'; q.lineWidth = 2;
      for (const k of [3, 6, 9]) { q.beginPath(); q.ellipse(0, 0, k * 0.55, k, 0, 0, 7); q.stroke(); }
    });
    return c;
  },
  brick(S = 512) {
    const [c, g] = canvas(S), r = rng(13), rows = 24, cols = 8, bh = S / rows, bw = S / cols;
    g.fillStyle = '#bda58a'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 20, ['#d8c5a8', '#94795f'], 20, 60, 0.4);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const flem = (x + y) % 2, w = flem ? bw * 1.24 : bw * 0.76;
      const px = x * bw + (y % 2 ? 0 : bw * 0.1) + (flem ? -bw * 0.12 : bw * 0.12);
      const col = hsl(10 + r() * 14, 32 + r() * 15, 43 + r() * 16);
      const hl = r() * 0.3, jx = r() - 0.5;
      wrap(g, S, px + bw / 2, y * bh + bh / 2, bw, (q) => {
        q.fillStyle = 'rgba(60,30,20,.45)'; rr(q, -w / 2 + 2, -bh / 2 + 3, w - 3, bh - 3, 3); q.fill();
        q.fillStyle = col; rr(q, -w / 2 + 1 + jx, -bh / 2 + 1.5, w - 3, bh - 4, 3); q.fill();
        q.fillStyle = `rgba(255,214,170,${hl})`; q.fillRect(-w / 2 + 4, -bh / 2 + 3, w - 10, 3);
      });
    }
    strokes(g, S, r, 220, 26, 6, 0, 0.8, (q) => (q() < 0.5 ? '#e8a27c' : '#5f2c22'), 0.12);
    return c;
  },
  stone(S = 512) {
    const [c, g] = canvas(S), r = rng(14), rows = 10, bh = S / rows;
    g.fillStyle = '#9c8f7b'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < rows; y++) {
      const n = 5 + (y % 2), off = r() * 60, ws = Array.from({ length: n }, () => 0.7 + r() * 0.6), sum = ws.reduce((a, b) => a + b);
      let x = off;
      for (const k of ws) {
        const w = k / sum * S, col = hsl(34 + r() * 12, 16 + r() * 14, 70 + r() * 15), dark = r() * 0.16;
        wrap(g, S, x + w / 2, y * bh + bh / 2, w, (q) => {
          q.fillStyle = col; rr(q, -w / 2 + 1.5, -bh / 2 + 1.5, w - 3, bh - 3, 5); q.fill();
          q.fillStyle = 'rgba(255,250,232,.42)'; q.fillRect(-w / 2 + 6, -bh / 2 + 3, w - 12, 3);
          q.fillStyle = `rgba(80,66,50,${0.16 + dark})`; q.fillRect(-w / 2 + 5, bh / 2 - 7, w - 10, 4);
        });
        x += w;
      }
    }
    mottle(g, S, r, 26, ['#fff4dc', '#7f755f', '#a39a78'], 30, 90, 0.2);
    strokes(g, S, r, 300, 22, 5, 0.5, 2.6, (q) => (q() < 0.5 ? '#fff7e2' : '#80735e'), 0.12);
    return c;
  },
  roof(S = 512) {
    const [c, g] = canvas(S), r = rng(15), rows = 16, cols = 16, h = S / rows, w = S / cols;
    g.fillStyle = '#7a4a38'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const col = hsl(13 + r() * 13, 34 + r() * 14, 46 + r() * 15), j = (r() - 0.5) * 4, moss = r() < 0.035;
      wrap(g, S, x * w + (y % 2 ? w / 2 : 0) + w / 2, y * h + h / 2 + j, w * 1.2, (q) => {
        q.fillStyle = 'rgba(48,16,10,.55)'; rr(q, -w / 2 + 1, -h / 2, w - 1, h + 3, 6); q.fill();
        q.fillStyle = moss ? '#7d7b46' : col; rr(q, -w / 2 + 1, -h / 2 - 2, w - 2.5, h + 1, 6); q.fill();
        q.fillStyle = 'rgba(255,196,150,.22)'; q.fillRect(-w / 2 + 5, h / 2 - 8, w - 11, 4);
        q.fillStyle = 'rgba(40,10,6,.28)'; q.fillRect(-w / 2 + 1, -h / 2 - 2, w - 2, 5);
      });
    }
    mottle(g, S, r, 18, ['#ffc48f', '#472018', '#8f8a55'], 30, 90, 0.18);
    return c;
  },
  thatch(S = 256) {
    const [c, g] = canvas(S), r = rng(16);
    g.fillStyle = '#b3935a'; g.fillRect(0, 0, S, S);
    strokes(g, S, r, 1100, 44, 2.6, Math.PI / 2, 0.3, (q) => ['#e8cd8d', '#8a6a37', '#caa864', '#6f5530', '#f5e0a6'][(q() * 5) | 0], 0.6);
    for (let y = 0; y < 4; y++) { g.fillStyle = 'rgba(70,48,20,.16)'; g.fillRect(0, y * 64 + 58, S, 6); }
    return c;
  },
  cobble(S = 512) {
    const [c, g] = canvas(S), r = rng(17), rows = 17, h = S / rows;
    g.fillStyle = '#80725d'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 24, ['#90846a', '#6b5d49', '#7d7a5a'], 20, 60, 0.5);
    for (let y = 0; y < rows; y++) {
      const n = 13 + ((r() * 3) | 0), ws = Array.from({ length: n }, () => 0.7 + r() * 0.7), sum = ws.reduce((a, b) => a + b);
      let x = r() * 40;
      for (const k of ws) {
        const w = k / sum * S, jy = (r() - 0.5) * 5, hh = h * (0.84 + r() * 0.12);
        const col = hsl(28 + r() * 16, 9 + r() * 12, 52 + r() * 14), rot = (r() - 0.5) * 0.16;
        wrap(g, S, x + w / 2, y * h + h / 2 + jy, w, (q) => {
          q.rotate(rot);
          q.fillStyle = 'rgba(45,34,24,.6)'; rr(q, -w / 2 + 2, -hh / 2 + 3, w - 3, hh, 10); q.fill();
          q.fillStyle = col; rr(q, -w / 2 + 1.5, -hh / 2, w - 4, hh - 1, 10); q.fill();
          q.fillStyle = 'rgba(255,240,212,.2)'; q.beginPath(); q.ellipse(-w * 0.08, -hh * 0.18, w * 0.27, hh * 0.18, 0, 0, 7); q.fill();
        });
        x += w;
      }
    }
    strokes(g, S, r, 160, 20, 6, 0, 3, (q) => (q() < 0.5 ? '#f3e2bf' : '#4c3d2d'), 0.09);
    return c;
  },
  planks(S = 512) {
    const [c, g] = canvas(S), r = rng(18), n = 8, w = S / n;
    for (let i = 0; i < n; i++) {
      const l = 50 + r() * 14;
      g.fillStyle = hsl(31 + r() * 8, 17 + r() * 8, l + 15); g.fillRect(i * w, 0, w, S);
    }
    strokes(g, S, r, 520, 130, 2.4, Math.PI / 2, 0.03, (q) => ['#8a7355', '#f3e2c4', '#a89070'][(q() * 3) | 0], 0.32);
    for (let i = 0; i < n; i++) {
      g.fillStyle = 'rgba(38,24,12,.72)'; g.fillRect(i * w - 1.5, 0, 3.5, S);
      g.fillStyle = 'rgba(255,232,190,.25)'; g.fillRect(i * w + 3, 0, 2, S);
      const j = r() * S; g.fillStyle = 'rgba(38,24,12,.65)'; g.fillRect(i * w, j, w, 3);
      g.fillStyle = 'rgba(35,26,20,.8)';
      for (const o of [-9, 9]) for (const x of [12, w - 12]) { g.beginPath(); g.arc(i * w + x, (j + o + S) % S, 2.2, 0, 7); g.fill(); }
    }
    return c;
  },
  lead(S = 256) {
    const [c, g] = canvas(S), r = rng(19);
    g.fillStyle = '#8b98a3'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 26, ['#b7c5cb', '#66727f', '#8fa79b'], 18, 60, 0.45);
    strokes(g, S, r, 150, 50, 4, Math.PI / 2, 0.2, (q) => (q() < 0.5 ? '#c5d2d6' : '#5b6773'), 0.18);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(45,54,66,.55)'; g.fillRect(i * 64, 0, 4, S); g.fillStyle = 'rgba(230,240,242,.4)'; g.fillRect(i * 64 + 4, 0, 3, S); }
    return c;
  },
  grass(S = 512) {
    const [c, g] = canvas(S), r = rng(20);
    g.fillStyle = '#7d9146'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 40, ['#a3ad55', '#5c7738', '#8d9a4c', '#b5b061'], 30, 100, 0.4);
    strokes(g, S, r, 1500, 15, 2.6, Math.PI / 2, 1, (q) => ['#a9ba5c', '#57712f', '#90a34c', '#c5c46f'][(q() * 4) | 0], 0.5);
    for (let i = 0; i < 46; i++) { g.fillStyle = ['#fff6dc', '#f4d35e', '#e9c3d0'][(r() * 3) | 0]; g.beginPath(); g.arc(r() * S, r() * S, 1.6 + r() * 1.3, 0, 7); g.fill(); }
    return c;
  },
  dirt(S = 512) {
    const [c, g] = canvas(S), r = rng(21);
    g.fillStyle = '#a58a63'; g.fillRect(0, 0, S, S);
    mottle(g, S, r, 40, ['#c4a97d', '#85694a', '#b39a70', '#947a55'], 30, 100, 0.4);
    strokes(g, S, r, 340, 26, 4, 0.1, 1.6, (q) => (q() < 0.5 ? '#d2b98c' : '#7b6143'), 0.2);
    for (let i = 0; i < 130; i++) { const s = 1 + r() * 4; g.fillStyle = r() < 0.5 ? '#c9b791' : '#77624a'; g.beginPath(); g.ellipse(r() * S, r() * S, s * 1.3, s, r() * 3, 0, 7); g.fill(); }
    return c;
  },
};

/** Two-light leaded casement: returns [colour, glow]. */
function windowPair(kind, S = 256) {
  const [c, g] = canvas(S), [e, h] = canvas(S), r = rng(kind === 'lit' ? 30 : 31);
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  g.fillStyle = '#6e5337'; g.fillRect(0, 0, S, S);
  const pane = (x, y, w, hh) => {
    const gr = g.createLinearGradient(x, y, x + w * 0.6, y + hh);
    gr.addColorStop(0, '#9fc0c4'); gr.addColorStop(0.45, '#4c6f7b'); gr.addColorStop(1, '#2c4652');
    g.fillStyle = gr; g.fillRect(x, y, w, hh);
    const eg = h.createRadialGradient(x + w / 2, y + hh * 0.62, 4, x + w / 2, y + hh * 0.6, hh * 0.75);
    if (kind === 'lit') { eg.addColorStop(0, '#ffdf96'); eg.addColorStop(0.6, '#f79f3e'); eg.addColorStop(1, '#8d3f12'); } else { eg.addColorStop(0, '#2a2018'); eg.addColorStop(1, '#0b0a0c'); }
    h.fillStyle = eg; h.fillRect(x, y, w, hh);
    g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); h.save(); h.beginPath(); h.rect(x, y, w, hh); h.clip();
    const st = 25;
    for (let i = -20; i < 24; i++) for (let j = 0; j < 14; j++) if (r() < 0.12) {
      g.fillStyle = `rgba(235,250,240,${0.1 + r() * 0.25})`;
      g.beginPath(); const cx = x + (i + (j % 2) / 2) * st, cy = y + j * st / 1.4;
      g.moveTo(cx, cy - 16); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 12, cy); g.fill();
    }
    for (const [q, col, lw] of [[g, '#2c2a2a', 2.4], [h, '#1a0b03', 3]]) {
      q.strokeStyle = col; q.lineWidth = lw; q.beginPath();
      for (let k = -hh; k < w + hh; k += st) { q.moveTo(x + k, y); q.lineTo(x + k + hh * 0.7, y + hh); q.moveTo(x + k, y); q.lineTo(x + k - hh * 0.7, y + hh); }
      q.stroke();
    }
    g.restore(); h.restore();
  };
  for (const x of [18, 137]) { pane(x, 18, 101, 66); pane(x, 98, 101, 140); }
  g.strokeStyle = 'rgba(255,226,180,.3)'; g.lineWidth = 3; g.strokeRect(5, 5, S - 10, S - 10);
  return [c, e];
}
/** Pointed church window with tracery and coloured glass, transparent outside the arch. */
function gothicPair() {
  const [c, g] = canvas(128, 256), [e, h] = canvas(128, 256), r = rng(33);
  h.fillStyle = '#000'; h.fillRect(0, 0, 128, 256);
  const arch = (q, x, w, top, bot) => { q.beginPath(); q.moveTo(x, bot); q.lineTo(x, top + w * 0.8); q.quadraticCurveTo(x + w * 0.05, top + w * 0.2, x + w / 2, top); q.quadraticCurveTo(x + w * 0.95, top + w * 0.2, x + w, top + w * 0.8); q.lineTo(x + w, bot); q.closePath(); };
  g.fillStyle = '#cbbfa6'; arch(g, 2, 124, 2, 254); g.fill();
  const glass = ['#37618f', '#7b2f3a', '#3f7d6b', '#b98a35', '#4d4a86', '#2f5570'];
  const light = (x, w, top, bot) => {
    for (const q of [g, h]) { q.save(); arch(q, x, w, top, bot); q.clip(); }
    for (let yy = top; yy < bot; yy += 14) for (let xx = x; xx < x + w; xx += 12) {
      const col = glass[(r() * glass.length) | 0]; g.fillStyle = col; g.fillRect(xx, yy, 13, 15); h.fillStyle = col; h.fillRect(xx, yy, 13, 15);
      h.fillStyle = 'rgba(255,190,90,.5)'; h.fillRect(xx, yy, 13, 15);
    }
    for (const q of [g, h]) { q.strokeStyle = '#1c1a20'; q.lineWidth = 1.6; q.beginPath(); for (let yy = top; yy < bot; yy += 14) { q.moveTo(x, yy); q.lineTo(x + w, yy); } for (let xx = x; xx < x + w; xx += 12) { q.moveTo(xx, top); q.lineTo(xx, bot); } q.stroke(); q.restore(); }
  };
  light(12, 48, 74, 246); light(68, 48, 74, 246);
  for (const q of [g, h]) { q.save(); q.beginPath(); q.arc(64, 54, 21, 0, 7); q.clip(); q.fillStyle = '#a8653a'; q.fillRect(40, 30, 50, 50); q.fillStyle = '#37618f'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(64 + Math.cos(i * 1.047) * 13, 54 + Math.sin(i * 1.047) * 13, 6.5, 0, 7); q.fill(); } q.restore(); }
  return [c, e];
}

function glowTex() {
  const [c, g] = canvas(64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.5)'); gr.addColorStop(0.6, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return toTexture(c, { repeat: false });
}
function puffTex() {
  const [c, g] = canvas(64), r = rng(40);
  for (let i = 0; i < 16; i++) {
    const a = r() * 7, d = r() * 13, x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, R = 9 + r() * 9;
    const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  return toTexture(c, { repeat: false });
}

/** Metres covered by one repeat of each tiling texture. Also quoted in docs/ART_BRIEF.md. */
export const TILE = { plaster: 3, lime: 3, timber: 1.6, beam: 1.6, brick: 2.4, stone: 4, roof: 3.6, thatch: 2.4, cobble: 3.1, planks: 2.4, lead: 3, grass: 7, dirt: 8, grassland: 37 };

export function makeTextures(aniso) {
  const o = {};
  for (const k of Object.keys(paint)) o[k] = toTexture(paint[k](), { aniso });
  const [wl, wle] = windowPair('lit'), [wd, wde] = windowPair('dark'), [go, goe] = gothicPair();
  o.winLit = toTexture(wl); o.winLitGlow = toTexture(wle);
  o.winDark = toTexture(wd); o.winDarkGlow = toTexture(wde);
  o.gothic = toTexture(go, { repeat: false }); o.gothicGlow = toTexture(goe, { repeat: false });
  o.glow = glowTex(); o.puff = puffTex();
  return o;
}

/* ------------------------------------------------------------------ signs */
export const SIGNS = {
  harbour: ['Harbour Office', '#1f4f6b'], market: ['Market', '#9a3b26'], shipyard: ['Shipyard', '#5a4326'],
  tavern: ["The Mermaid's Elbow", '#7a2430'], adventurers: ["Adventurers' Guild", '#2f5b3a'], merchants: ["Merchants' Guild", '#274a7a', 'merchants', 'merchants'],
  admiralty: ['Admiralty', '#16314f'], bank: ['Bank', '#4b3b63'], church: ["St Paul's", '#5b5344'], library: ['Library', '#3d4f2f'],
  palace: ['Royal Palace', '#8a1f2d'], tailor: ['Tailor', '#8c3f6a'],
};
export const SIGN_IDS = Object.keys(SIGNS);
const G = '#f1d38a';
/** Icon drawers in a 100x100 box centred on 0,0. Exported so other modules can reuse them. */
export const icons = {
  harbour(g) { g.lineWidth = 8; g.beginPath(); g.arc(0, -33, 8, 0, 7); g.moveTo(0, -24); g.lineTo(0, 38); g.moveTo(-20, -12); g.lineTo(20, -12); g.stroke(); g.beginPath(); g.arc(0, 4, 34, 0.35, Math.PI - 0.35); g.stroke(); },
  market(g) { g.beginPath(); g.moveTo(-38, -4); g.lineTo(38, -4); g.lineTo(28, 36); g.lineTo(-28, 36); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(0, -4, 28, Math.PI, 0); g.stroke(); for (const [x, y] of [[-15, -13], [0, -19], [15, -13]]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } },
  shipyard(g) { g.beginPath(); g.moveTo(-42, 12); g.lineTo(42, 12); g.quadraticCurveTo(32, 38, 12, 38); g.lineTo(-20, 38); g.quadraticCurveTo(-36, 34, -42, 12); g.fill(); g.fillRect(-3, -40, 6, 52); g.beginPath(); g.moveTo(7, -36); g.quadraticCurveTo(42, -16, 36, 4); g.lineTo(7, 4); g.fill(); g.beginPath(); g.moveTo(-7, -30); g.quadraticCurveTo(-30, -12, -28, 4); g.lineTo(-7, 4); g.fill(); },
  tavern(g) { rr(g, -26, -20, 40, 56, 5); g.fill(); g.lineWidth = 8; g.beginPath(); g.arc(17, 8, 15, -1.4, 1.5); g.stroke(); for (const x of [-22, -7, 8]) { g.beginPath(); g.arc(x, -22, 12, 0, 7); g.fill(); } },
  adventurers(g) { g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke(); g.beginPath(); g.moveTo(22, -22); g.lineTo(8, 8); g.lineTo(-22, 22); g.lineTo(-8, -8); g.fill(); },
  merchants(g) { g.lineWidth = 6; g.fillRect(-3, -38, 6, 72); g.fillRect(-20, 32, 40, 6); g.fillRect(-36, -28, 72, 6); for (const x of [-30, 30]) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, -26); g.lineTo(x - 13, 8); g.moveTo(x, -26); g.lineTo(x + 13, 8); g.stroke(); g.beginPath(); g.arc(x, 8, 15, 0, Math.PI); g.fill(); } },
  admiralty(g) { g.beginPath(); g.moveTo(0, -40); g.lineTo(34, -28); g.quadraticCurveTo(34, 18, 0, 42); g.quadraticCurveTo(-34, 18, -34, -28); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, 16); g.lineTo(18, -20); g.moveTo(18, 16); g.lineTo(-18, -20); g.stroke(); g.globalCompositeOperation = 'source-over'; },
  bank(g) { for (const [x, y] of [[-18, 20], [18, 20], [0, -14]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); g.globalCompositeOperation = 'source-over'; } },
  mortar(g) { g.beginPath(); g.moveTo(-32, -10); g.lineTo(32, -10); g.quadraticCurveTo(28, 24, 10, 28); g.lineTo(18, 40); g.lineTo(-18, 40); g.lineTo(-10, 28); g.quadraticCurveTo(-28, 24, -32, -10); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(2, -18); g.lineTo(24, -40); g.stroke(); },
  church(g) { g.fillRect(-6, -40, 12, 80); g.fillRect(-26, -20, 52, 12); },
  crescent(g) { g.beginPath(); g.arc(-3, 0, 37, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(10, 0, 30, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? 6 : 14; g.lineTo(18 + Math.cos(a) * q, Math.sin(a) * q); } g.fill(); },
  library(g) { g.beginPath(); g.moveTo(-2, -18); g.quadraticCurveTo(-22, -32, -42, -22); g.lineTo(-42, 26); g.quadraticCurveTo(-22, 18, -2, 32); g.fill(); g.beginPath(); g.moveTo(2, -18); g.quadraticCurveTo(22, -32, 42, -22); g.lineTo(42, 26); g.quadraticCurveTo(22, 18, 2, 32); g.fill(); },
  palace(g) { g.beginPath(); g.moveTo(-36, 26); g.lineTo(-40, -20); g.lineTo(-18, 2); g.lineTo(0, -34); g.lineTo(18, 2); g.lineTo(40, -20); g.lineTo(36, 26); g.fill(); g.fillRect(-36, 30, 72, 8); },
  // a sail on a yard, and a star over it
  moonstar(g) { g.beginPath(); g.moveTo(-38, 8); g.lineTo(18, -38); g.quadraticCurveTo(26, -8, 2, 14); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-34, 20); g.lineTo(34, 20); g.quadraticCurveTo(26, 38, 8, 38); g.lineTo(-14, 38); g.quadraticCurveTo(-30, 36, -34, 20); g.fill(); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 12; g.lineTo(33 + Math.cos(a) * r, -18 + Math.sin(a) * r); } g.fill(); },
  coin(g) { g.lineWidth = 6; g.beginPath(); g.arc(-10, 4, 28, 0, 7); g.stroke(); g.beginPath(); g.arc(-10, 4, 13, 0, 7); g.fill(); g.beginPath(); g.arc(28, -20, 13, 0, 7); g.fill(); },
  sack(g) { g.beginPath(); g.moveTo(-10, -24); g.quadraticCurveTo(-46, 10, -30, 36); g.lineTo(30, 36); g.quadraticCurveTo(46, 10, 10, -24); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-16, -40); g.lineTo(16, -40); g.lineTo(9, -28); g.lineTo(-9, -28); g.closePath(); g.fill(); },
  cup(g) { g.beginPath(); g.moveTo(-32, -10); g.lineTo(22, -10); g.quadraticCurveTo(20, 28, -5, 30); g.quadraticCurveTo(-30, 28, -32, -10); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(26, 4, 10, -1.6, 1.6); g.stroke(); g.fillRect(-36, 34, 62, 5); g.lineWidth = 5; for (const x of [-16, 4]) { g.beginPath(); g.moveTo(x, -18); g.quadraticCurveTo(x + 9, -27, x, -36); g.stroke(); } },
  pagoda(g) { for (const [y, w] of [[-26, 20], [-4, 30], [18, 40]]) { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(-w * 0.4, y - 2, -w * 0.24, y - 13); g.lineTo(w * 0.24, y - 13); g.quadraticCurveTo(w * 0.4, y - 2, w, y); g.fill(); g.fillRect(-w * 0.45, y + 2, w * 0.9, 7); } g.fillRect(-2, -48, 4, 12); g.fillRect(-18, 26, 11, 14); g.fillRect(7, 26, 11, 14); },
  strings(g) { g.save(); g.rotate(0.7); g.fillRect(-4, -46, 8, 60); g.fillRect(-13, -46, 26, 6); rr(g, -17, 10, 34, 30, 9); g.fill(); g.restore(); },
  leaf(g) { g.beginPath(); g.moveTo(-34, 30); g.quadraticCurveTo(-36, -30, 36, -36); g.quadraticCurveTo(38, 28, -20, 22); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(-42, 40); g.lineTo(-22, 20); g.stroke(); },
  swords(g) { for (const e of [-1, 1]) { g.save(); g.scale(e, 1); g.rotate(0.62); g.lineWidth = 8; g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(14, 10, -14, -4, 0, -14); g.bezierCurveTo(9, -22, -5, -30, 0, -42); g.stroke(); g.fillRect(-13, 20, 26, 6); g.fillRect(-4, 24, 8, 18); g.restore(); } }, // two wavy blades
  elephant(g) { g.beginPath(); g.moveTo(-40, 36); g.lineTo(-40, -2); g.quadraticCurveTo(-36, -30, -6, -28); g.quadraticCurveTo(14, -42, 30, -24); g.quadraticCurveTo(40, -10, 36, 30); g.lineTo(28, 30); g.quadraticCurveTo(28, 8, 20, 6); g.lineTo(12, 8); g.lineTo(12, 36); g.lineTo(-2, 36); g.lineTo(-2, 14); g.lineTo(-24, 14); g.lineTo(-24, 36); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(22, -16, 3.4, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; },
  jar(g) { g.beginPath(); g.moveTo(-14, -36); g.lineTo(14, -36); g.lineTo(11, -24); g.bezierCurveTo(44, -14, 36, 22, 16, 40); g.lineTo(-16, 40); g.bezierCurveTo(-36, 22, -44, -14, -11, -24); g.closePath(); g.fill(); },
  quill(g) { g.beginPath(); g.moveTo(-24, 26); g.quadraticCurveTo(-20, -30, 36, -42); g.quadraticCurveTo(34, 8, -14, 22); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(-38, 42); g.lineTo(-14, 12); g.stroke(); },
  flame(g) { g.beginPath(); g.moveTo(2, -44); g.bezierCurveTo(10, -18, 34, -10, 28, 16); g.bezierCurveTo(24, 38, -22, 42, -28, 14); g.bezierCurveTo(-30, -4, -14, -8, -14, -22); g.bezierCurveTo(-4, -18, -2, -8, 0, -4); g.bezierCurveTo(8, -14, 6, -30, 2, -44); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(-34, 42); g.lineTo(34, 42); g.stroke(); },
  drums(g) { g.beginPath(); g.ellipse(0, -14, 34, 12, 0, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(-34, -12); g.lineTo(-28, 28); g.bezierCurveTo(-14, 40, 14, 40, 28, 28); g.lineTo(34, -12); g.moveTo(-32, 2); g.lineTo(-10, 34); g.lineTo(6, 2); g.lineTo(20, 33); g.lineTo(32, 0); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(8, -20); g.lineTo(32, -44); g.stroke(); },
  craft(g) { g.lineWidth = 8; g.beginPath(); g.moveTo(-30, 38); g.lineTo(10, -10); g.stroke(); g.beginPath(); g.moveTo(-8, -30); g.lineTo(12, -42); g.lineTo(38, -12); g.lineTo(22, 6); g.closePath(); g.fill(); }, // a mallet
  tailor(g) { g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 18, 26, 12, 0, 7); g.stroke(); g.beginPath(); g.moveTo(s * 11, 16); g.lineTo(-s * 16, -40); g.stroke(); } },
};
/** 4x3 atlas, one cell per building id. Returns { texture, uv(id) -> [u0,v0,u1,v1] }. */
/** signs: { id: [name, colour, icon if it is not the id] } */
export function signAtlas(signs = SIGNS) {
  const W = 1024, H = 512, cw = W / 4, ch = H / 3, [c, g] = canvas(W, H), r = rng(50);
  const ids = Object.keys(signs);
  ids.forEach((id, i) => {
    const [name, col, icon = id] = signs[id], x = (i % 4) * cw, y = ((i / 4) | 0) * ch;
    g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip(); g.translate(x, y);
    g.fillStyle = col; g.fillRect(0, 0, cw, ch);
    for (let k = 0; k < 60; k++) { g.globalAlpha = 0.07; g.fillStyle = r() < 0.5 ? '#fff' : '#000'; g.fillRect(r() * cw - 40, r() * ch, 40 + r() * 80, 2 + r() * 5); }
    g.globalAlpha = 1; g.strokeStyle = '#2c1c0f'; g.lineWidth = 10; g.strokeRect(0, 0, cw, ch);
    g.strokeStyle = G; g.lineWidth = 3.5; rr(g, 11, 11, cw - 22, ch - 22, 9); g.stroke();
    const [ic, ig] = canvas(116); // own layer: some icons cut holes
    ig.translate(58, 58); ig.fillStyle = ig.strokeStyle = G; ig.lineCap = ig.lineJoin = 'round'; icons[icon](ig);
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowOffsetY = 2; g.shadowBlur = 3;
    g.drawImage(ic, cw / 2 - 54, 9, 108, 108);
    g.fillStyle = '#fff3cf'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 34; do { g.font = `bold ${fs}px Georgia, 'Times New Roman', serif`; fs--; } while (g.measureText(name).width > cw - 38);
    g.fillText(name, cw / 2, ch - 35); g.restore();
  });
  const texture = toTexture(c, { repeat: false, aniso: 8 });
  return { texture, uv(id) { const i = ids.indexOf(id), x = i % 4, y = (i / 4) | 0; return [x / 4, 1 - (y + 1) / 3, (x + 1) / 4, 1 - y / 3]; } };
}
