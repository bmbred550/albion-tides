/**
 * Hollows out rooms, tunnels and caves. A place is one function solid(x, y, z): below 0 where there is air, above 0 where there is stone.
 * `room`, `tunnel` and `dome` make such functions; the smallest of several is all of them joined, so ways never have to be cut into walls by hand.
 * carve() lays a skin on the border between the two (surface nets), with texture coordinates in metres and corners that are a little darker.
 */
import * as THREE from 'three';

/** Gives a hollow its way of laying the texture: uv(point, middle of the triangle, normal) -> [along, up] in metres. Without one, it is laid from the side that fits best. */
const laid = (f, uv) => { f.uv = uv; return f; };
/** Up a wall and over a vault: y until h, then along the curve. q: how far from the middle. */
const over = (q, y, a, h, rise) => (y <= h ? y : h + Math.atan2((y - h) / rise, Math.max(0, q) / a) * (a + rise) / 2);
const flatly = (p, n) => { const [ax, ay, az] = n.map(Math.abs); return ay > ax && ay > az ? [p[0], p[2]] : ax > az ? [p[2], p[1]] : [p[0], p[1]]; };

/** A room along z with a barrel vault: x0..x1, z0..z1, walls of `h`, and the vault `rise` above them. */
export function room(x0, x1, z0, z1, h, rise) {
  const c = (x0 + x1) / 2, a = (x1 - x0) / 2;
  return laid((x, y, z) => { const q = Math.abs(x - c); return Math.max(q - a, z0 - z, z - z1, -y, (y - h - rise * Math.sqrt(Math.max(0, 1 - (q / a) ** 2))) * 0.8); },
    (p, m, n) => (Math.abs(n[2]) > 0.8 ? [p[0], p[1]] : [p[2], over(Math.abs(p[0] - c), p[1], a, h, rise)]));
}
/** A way from a to b ([x, z]), as wide as 2w, with a round roof. */
export function tunnel([ax, az], [bx, bz], w, h) {
  const ux = bx - ax, uz = bz - az, l = ux * ux + uz * uz, L = Math.sqrt(l);
  return laid((x, y, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l)), d = Math.hypot(x - ax - ux * t, z - az - uz * t); return Math.max(d - w, -y, (y - h - Math.sqrt(Math.max(0, w * w - d * d)) * 0.6) * 0.85); },
    (p) => { const x = p[0] - ax, z = p[2] - az; return [(x * ux + z * uz) / L, over(Math.abs(x * uz - z * ux) / L, p[1], w, h, w * 0.6)]; });
}
/** A round chamber under a dome. */
export function dome(cx, cz, r, h, rise) {
  return laid((x, y, z) => { const d = Math.hypot(x - cx, z - cz); return Math.max(d - r, -y, (y - h - rise * Math.sqrt(Math.max(0, 1 - (d / r) ** 2))) * 0.8); },
    (p, m) => { const a = Math.atan2(m[2] - cz, m[0] - cx), b = Math.atan2(p[2] - cz, p[0] - cx), turn = Math.PI * 2; return [(b - turn * Math.round((b - a) / turn)) * r, over(Math.hypot(p[0] - cx, p[2] - cz), p[1], r, h, rise)]; });
}
/** Stairs going up along +z from z0, `slope` high for each metre. */
export const stairs = (x0, x1, z0, z1, slope, h) => (x, y, z) => { const f = Math.max(0, z - z0) * slope; return Math.max(x0 - x, x - x1, z0 - 0.4 - z, z - z1, f - y, y - f - h); };
/** Cheap lumps, for rock. */
export const lumps = (x, y, z) => Math.sin(x * 1.7 + z * 0.6) * Math.sin(y * 2.1 + x * 0.5) * 0.5 + Math.sin(z * 2.3 - y * 1.1) * Math.sin(x * 3.1 + z * 1.3) * 0.3 + Math.sin(x * 5.3 + y * 4.1) * Math.sin(z * 4.7) * 0.2;

/**
 * parts: [{ f, kind }]: kind names the material of the wall that part makes. size: [x0, y0, z0, x1, y1, z1].
 * Returns { kind: BufferGeometry }.
 */
export function carve(parts, size, step) {
  const N = [0, 1, 2].map((i) => Math.ceil((size[i + 3] - size[i]) / step) + 1), [nx, ny, nz] = N, id = (i, j, k) => i + nx * (j + ny * k);
  const at = (x, y, z) => { let m = 1e9; for (const p of parts) { const v = p.f(x, y, z); if (v < m) m = v; } return m; }, partAt = (x, y, z) => { let m = 1e9, w = null; for (const p of parts) { const v = p.f(x, y, z); if (v < m) { m = v; w = p; } } return w; };
  const val = new Float32Array(nx * ny * nz); for (let k = 0, n = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) val[n] = at(size[0] + i * step, size[1] + j * step, size[2] + k * step);
  const vert = new Int32Array(val.length).fill(-1), P = [], G = [], A = [], out = {};
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, n = 0; const c = id(i, j, k), first = val[c] < 0; let mixed = false;
    for (let q = 1; q < 8 && !mixed; q++) mixed = (val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))] < 0) !== first; if (!mixed) continue;
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) { if (q & b) continue; const r = q | b, u = val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))], v = val[id(i + (r & 1), j + (r >> 1 & 1), k + (r >> 2))]; if ((u < 0) === (v < 0)) continue; const t = u / (u - v); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2) + (b === 4 ? t : 0); n++; }
    const X = size[0] + (i + x / n) * step, Y = size[1] + (j + y / n) * step, Z = size[2] + (k + z / n) * step, e = step * 0.6;
    const gx = at(X - e, Y, Z) - at(X + e, Y, Z), gy = at(X, Y - e, Z) - at(X, Y + e, Z), gz = at(X, Y, Z - e) - at(X, Y, Z + e), l = Math.hypot(gx, gy, gz) || 1;
    vert[c] = P.length / 3; P.push(X, Y, Z); G.push(gx / l, gy / l, gz / l); const o = 0.9; A.push(0.45 + 0.55 * Math.max(0, Math.min(1, -at(X + gx / l * o, Y + gy / l * o, Z + gz / l * o) / o)));
  }
  const tri = (a, b, c) => {
    const p = [a, b, c].map((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]), u = p[1].map((v, i) => v - p[0][i]), w = p[2].map((v, i) => v - p[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n[0] * G[a * 3] + n[1] * G[a * 3 + 1] + n[2] * G[a * 3 + 2] < 0) { p.reverse(); [a, c] = [c, a]; n.forEach((v, i) => { n[i] = -v; }); }
    const m = [0, 1, 2].map((i) => (p[0][i] + p[1][i] + p[2][i]) / 3), l = Math.hypot(...n) || 1, flat = n[1] / l > 0.75, part = partAt(...m), kind = flat ? 'floor' : part.kind, uv = !flat && part.f.uv, o = out[kind] ||= { p: [], n: [], u: [], c: [] }, N1 = n.map((v) => v / l);
    for (const [q, v] of [[p[0], a], [p[1], b], [p[2], c]]) { o.p.push(...q); o.n.push(G[v * 3], G[v * 3 + 1], G[v * 3 + 2]); o.c.push(A[v], A[v], A[v]); o.u.push(...(uv ? uv(q, m, N1) : flatly(q, n))); }
  };
  // Each edge of the grid that goes through the border gives a square between the four cells round it.
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = val[id(i, j, k)] < 0;
    for (const [di, dj, dk, q] of [[1, 0, 0, [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]]], [0, 1, 0, [[0, 0, 0], [-1, 0, 0], [-1, 0, -1], [0, 0, -1]]], [0, 0, 1, [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]]]]) {
      if ((val[id(i + di, j + dj, k + dk)] < 0) === s) continue; const v = q.map(([a, b, c]) => vert[id(i + a, j + b, k + c)]); if (v.some((x) => x < 0)) continue; tri(v[0], v[1], v[2]); tri(v[0], v[2], v[3]);
    }
  }
  return Object.fromEntries(Object.entries(out).map(([kind, o]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); return [kind, g]; }));
}

/** Stone, drawn once: squared blocks, paving, long flat slabs (flag), or bare rock. A file in the art slot `site-wall`, `site-floor`, `site-flag` or `site-rock` takes its place. */
export function stone(kind) {
  const S = 512, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = c.height = b.width = b.height = S; const g = c.getContext('2d'), h = b.getContext('2d'); let seed = { wall: 5, floor: 11, rock: 23, flag: 7 }[kind] || 3; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const base = { wall: [150, 140, 120], floor: [122, 114, 100], rock: [116, 104, 90], flag: [158, 138, 108] }[kind] || [140, 130, 115], tint = (k) => `rgb(${base.map((v) => Math.round(v * k)).join()})`;
  g.fillStyle = tint(kind === 'rock' ? 1 : 0.5); g.fillRect(0, 0, S, S); h.fillStyle = kind === 'rock' ? '#888' : '#222'; h.fillRect(0, 0, S, S);
  if (kind !== 'rock') { const rows = kind === 'floor' ? 4 : kind === 'flag' ? 15 : 8, H = S / rows; for (let j = 0; j < rows; j++) { const n = kind === 'floor' ? 3 + (j % 2) : kind === 'flag' ? 1 + (j % 3 === 1) : 4 + (j % 3 === 0), W = S / n, off = r() * W; for (let i = 0; i < n; i++) { const x = (i * W + off) % S, m = 3 + r() * 2, k = 0.84 + r() * 0.3, l = 150 + r() * 80; for (const X of [x, x - S]) { g.fillStyle = tint(k); g.beginPath(); g.roundRect(X + m, j * H + m, W - m * 2, H - m * 2, 7); g.fill(); h.fillStyle = `rgb(${l},${l},${l})`; h.beginPath(); h.roundRect(X + m, j * H + m, W - m * 2, H - m * 2, 9); h.fill(); } } } }
  for (let i = 0; i < (kind === 'rock' ? 1500 : 700); i++) { const x = r() * S, y = r() * S, q = (kind === 'rock' ? 4 + r() * 34 : 2 + r() * 13), a = 0.03 + r() * 0.07, d = r() < 0.5; for (const X of [x, x - S, x + S]) for (const Y of [y, y - S, y + S]) { if (X < -q || Y < -q || X > S + q || Y > S + q) continue; g.fillStyle = d ? `rgba(40,32,24,${a})` : `rgba(235,224,198,${a})`; g.beginPath(); g.ellipse(X, Y, q, q * (0.35 + r() * 0.5), r() * 3, 0, 7); g.fill(); h.fillStyle = d ? `rgba(0,0,0,${a * 1.6})` : `rgba(255,255,255,${a * 1.6})`; h.beginPath(); h.ellipse(X, Y, q, q * 0.5, r() * 3, 0, 7); h.fill(); } }
  if (kind !== 'floor') for (let i = 0; i < 60; i++) { const x = r() * S, y = r() * S; g.fillStyle = `rgba(74,92,58,${0.04 + r() * 0.09})`; g.beginPath(); g.ellipse(x, y, 10 + r() * 34, 5 + r() * 16, r() * 3, 0, 7); g.fill(); } // damp
  const tex = (q, srgb) => { const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(kind === 'rock' ? 0.3 : 0.36); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshLambertMaterial({ map: tex(c, true), bumpMap: tex(b), bumpScale: kind === 'rock' ? 5 : 3, vertexColors: true });
}
