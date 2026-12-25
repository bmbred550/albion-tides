/**
 * What the seven places of the wonders (./wonders.js) have in common: rooms cut out of stone, wheels with a pointer, things that are pulled, gates, and what happens at the end.
 * place(ctx, id, look) gives an S to build with; S.done() is the object that js/site/site.js wants.
 *   S.gate(id, f)       f(k): the gate, from shut (0) to open (1)
 *   S.pull(id, group)   something that is pulled. S.held(id) is 0 to 1; a wrong end lets them all go
 *   S.wheel(id, ...)    a disc with a face for every value; S.dial(id, f) hears the value as well, turning smoothly
 *   S.end(f, secs)      f(k, deep) when the last riddle is solved
 */
import { Kit } from '../world/kit.js';
import { ball, limb } from '../world/beasts.js';
import { carve, stone } from './carve.js';
import { draw } from './drawings.js';
import { SITES } from '../game/data/sites.js';

export const TAU = Math.PI * 2, H = Math.PI / 2, GOLD = '#d8a63a', BRONZE = '#8a6a3a', GREEN = '#5f8f78', OAK = '#6b4a2e';
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, near = (a, b, s) => a + Math.max(-s, Math.min(s, b - a)), rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
/** A room with a flat ceiling. */
export const hall = (x0, x1, z0, z1, h, y0 = 0) => (x, y, z) => Math.max(x0 - x, x - x1, z0 - z, z - z1, y0 - y, y - h);

/** A person of stone, bronze or ivory, 1.8 high, looking along +z. arms: [[elbow], [hand]] for the right one (on our left) and the left one. */
export function figure(k, { skin = '#e6dcc6', robe = '#cfc5ad', fold = '#b0a58c', hair = '#6b5a44', beard = false, arms = [[[-0.3, 1.1, 0.02], [-0.3, 0.86, 0.16]], [[0.3, 1.1, 0.02], [0.3, 0.86, 0.16]]], seated = false, bare = false, long = false } = {}) {
  const B = (...a) => ball(k, ...a, 12, 9);
  if (seated) { for (const e of [-1, 1]) { limb(k, [[e * 0.1, 0.56, -0.05, 0.14], [e * 0.14, 0.58, 0.26, 0.13], [e * 0.15, 0.56, 0.46, 0.11]], robe, { seg: 10 }); limb(k, [[e * 0.15, 0.54, 0.47, 0.11], [e * 0.15, 0.3, 0.5, 0.1], [e * 0.15, 0.1, 0.48, 0.12]], robe, { seg: 10 }); B(e * 0.15, 0.05, 0.58, 0.06, 0.05, 0.13, skin); } for (let i = 0; i < 7; i++) limb(k, [[-0.21 + i * 0.07, 0.58, 0.5, 0.03], [-0.23 + i * 0.077, 0.32, 0.585, 0.028], [-0.24 + i * 0.08, 0.1, 0.57, 0.035]], i % 2 ? fold : robe, { seg: 5 }); }
  else { limb(k, [[0, 0.03, 0, 0.27], [0, 0.4, 0, 0.23], [0, 0.95, 0, 0.19]], robe, { seg: 14 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; limb(k, [[Math.cos(a) * 0.27, 0.02, Math.sin(a) * 0.25, 0.04], [Math.cos(a) * 0.22, 0.45, Math.sin(a) * 0.21, 0.028], [Math.cos(a) * 0.17, 0.95, Math.sin(a) * 0.16, 0.02]], i % 2 ? fold : robe, { seg: 5 }); } for (const e of [-1, 1]) B(e * 0.1, 0.04, 0.27, 0.05, 0.05, 0.11, skin); }
  const q = seated ? -0.37 : 0, top = bare ? skin : robe, Y = (y) => y + q; limb(k, [[0, Y(0.9), 0, 0.18], [0, Y(1.12), 0.01, 0.185], [0, Y(1.34), 0, 0.2], [0, Y(1.46), 0, 0.1]], top, { seg: 14, rings: 10 }); if (bare) { for (const e of [-1, 1]) B(e * 0.09, Y(1.3), 0.12, 0.1, 0.075, 0.07, skin); limb(k, [[-0.2, Y(1.0), 0.1, 0.05], [0.02, Y(1.2), 0.19, 0.05], [0.18, Y(1.44), 0.03, 0.06]], robe, { seg: 7 }); }
  limb(k, [[0, Y(1.42), 0, 0.07], [0, Y(1.56), 0.01, 0.06]], skin, { seg: 9 }); B(0, Y(1.67), 0.01, 0.1, 0.13, 0.115, skin); limb(k, [[0, Y(1.7), 0.12, 0.012], [0, Y(1.655), 0.15, 0.02]], skin, { seg: 5 }); for (const e of [-1, 1]) { B(e * 0.04, Y(1.69), 0.105, 0.018, 0.011, 0.012, '#3a3026'); limb(k, [[e * 0.016, Y(1.712), 0.118, 0.007], [e * 0.066, Y(1.712), 0.098, 0.006]], hair, { seg: 4 }); } limb(k, [[-0.034, Y(1.624), 0.104, 0.005], [0, Y(1.612), 0.12, 0.009], [0.034, Y(1.624), 0.104, 0.005]], '#a8604c', { seg: 4, rings: 6 });
  B(0, Y(1.71), -0.03, 0.115, 0.125, 0.12, hair); for (let i = 0; i < 11; i++) { const a = -0.3 + i / 10 * (Math.PI + 0.6); B(Math.cos(a) * 0.108, Y(1.7) + Math.sin(a) * 0.105, 0.05, 0.03, 0.03, 0.032, hair); } if (beard) { B(0, Y(1.56), 0.07, 0.075, 0.085, 0.06, hair); for (let i = 0; i < 5; i++) limb(k, [[-0.05 + i * 0.025, Y(1.58), 0.115, 0.018], [-0.04 + i * 0.02, Y(1.47), 0.11, 0.01]], hair, { seg: 4 }); } if (beard || long) for (const e of [-1, 1]) limb(k, [[e * 0.1, Y(1.68), 0, 0.035], [e * 0.13, Y(1.5), 0.05, 0.03], [e * 0.12, Y(1.36), 0.12, 0.015]], hair, { seg: 5 });
  arms.forEach(([el, ha], i) => { const e = i ? 1 : -1; limb(k, [[e * 0.18, Y(1.39), 0, 0.075], [el[0], el[1], el[2], 0.055], [ha[0], ha[1], ha[2], 0.036]], skin, { seg: 8, rings: 8 }); B(ha[0], ha[1], ha[2], 0.045, 0.045, 0.045, skin); });
}

export function place({ THREE, quality }, id, look) {
  const def = SITES[id], low = quality.level === 'low', group = new THREE.Scene(), junk = []; group.background = new THREE.Color(look.dark); group.fog = new THREE.FogExp2(look.dark, look.fog ?? 0.022);
  const keep = (x) => { junk.push(x); return x; }, solid = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), bright = keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const mesh = (k, to = group, m = solid) => { const o = new THREE.Mesh(keep(k.geometry ? k.geometry() : k), m); to.add(o); return o; }, at = (x, y, z, ry = 0, to = group) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; to.add(g); return g; };
  /** A mesh drawn by f into a fresh kit. */
  const make = (f, to = group, m = solid) => { const k = new Kit(); f(k); return mesh(k, to, m); };
  const tex = (c) => { const x = keep(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; }, paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return tex(c); };
  const board = (map, x, y, z, w, h, ry = 0, to = group, o = {}) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE[o.lit ? 'MeshBasicMaterial' : 'MeshLambertMaterial']({ map, transparent: !!o.clear, side: THREE.DoubleSide }))); m.position.set(x, y, z); m.rotation.y = ry; if (o.flat) m.rotation.set(-H, 0, 0); to.add(m); return m; };
  const soft = paint(64, 64, (g, w) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const glow = (x, y, z, s, color, opacity = 0.5, to = group) => { const o = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); o.scale.setScalar(s); o.position.set(x, y, z); to.add(o); return o; };
  const lamp = (x, y, z, color, power, reach = 0, to = group) => { const l = new THREE.PointLight(color, power, reach, 1.7); l.position.set(x, y, z); to.add(l); l.full = power; return l; };
  const [sky, ground, power] = look.air; group.add(new THREE.HemisphereLight(sky, ground, power)); const own = lamp(0, 0, 0, look.hand?.[0] || '#ffce8a', look.hand?.[1] ?? 7, 16);

  const gates = {}, wheels = {}, dials = {}, pulls = {}, ends = [], ticks = []; let deep = false, over = 0, want = 0, view = null, jolt = 0;
  const S = {
    THREE, def, low, group, keep, mesh, make, at, paint, board, glow, lamp, bright, solid, Kit,
    /** Hollows. parts: { f, kind }, tints: { kind: [stone, colour] }. */
    shell(parts, size, tints, step = 0.25) { for (const [kind, g] of Object.entries(carve(parts, size, low ? step * 1.3 : step))) { const [st, c, boost = 1] = tints[kind] || tints.wall, m = keep(stone(st)); m.color.set(c).multiplyScalar(boost); m.side = THREE.DoubleSide; for (const t of [m.map, m.bumpMap]) keep(t); mesh(g, group, m); } },
    /** Letters cut or painted on a wall. */
    sign(lines, x, y, z, w, h, { ry = 0, ink = '#3a2f24', ground = null, size = 0, to = group } = {}) { const W = 1024, Q = Math.round(W * h / w); return board(paint(W, Q, (g) => { if (ground) { g.fillStyle = ground; g.fillRect(0, 0, W, Q); } g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = size || Q / lines.length * 0.62; lines.forEach((t, i) => { g.font = `600 ${s}px Georgia, serif`; const f = Math.min(1, W * 0.94 / g.measureText(t).width); g.font = `600 ${s * f}px Georgia, serif`; g.fillText(t, W / 2, Q * (i + 0.5) / lines.length); }); }), x, y, z, w, h, ry, to, { clear: !ground }); },
    /** The same drawing as in the notebook. */
    page(name, x, y, z, w, h, o = {}) { return board(tex(draw(name, 1000, Math.round(1000 * h / w), { wall: true })), x, y, z, w, h, o.ry || 0, o.to, o); },
    /** A wheel with a face for every value; the one under the pointer counts. face(g, i) draws round 0, 0 in a circle of 60. */
    wheel(thing, x, y, z, r, { face, ry = 0, tilt = 0, ground = '#d8c39a', ink = '#33281c', rim = BRONZE, to = group } = {}) {
      const g = at(x, y, z, ry, to); g.rotation.set(tilt, ry, 0, 'YXZ'); const disc = new THREE.Group(); g.add(disc); const n = def.things[thing].steps, names = def.things[thing].names, P = 640, R = P / 2, ring = Math.min(0.72, 0.5 + n * 0.022), room = Math.min(R * 0.4, Math.PI * ring * R / n);
      const map = paint(P, P, (c) => { c.translate(R, R); c.fillStyle = ground; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(40,26,14,.07)' : 'rgba(255,250,235,.09)'; c.beginPath(); c.arc((rnd(i) - 0.5) * P, (rnd(i + 0.4) - 0.5) * P, 3 + rnd(i + 0.2) * 16, 0, TAU); c.fill(); }
        for (let i = 0; i < n; i++) { c.save(); c.rotate((i + 0.5) / n * TAU); c.strokeStyle = 'rgba(50,36,22,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -R * 0.2); c.lineTo(0, -R); c.stroke(); c.restore(); c.save(); c.rotate(i / n * TAU); c.translate(0, -R * ring); c.fillStyle = c.strokeStyle = ink; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; if (face) { c.scale(room / 66, room / 66); face(c, i); } else { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 60px Georgia, serif'; const s = Math.min(66, 60 * room * 2 / c.measureText(names[i]).width); c.font = `700 ${s}px Georgia, serif`; c.fillText(names[i], 0, 0); } c.restore(); } });
      const f = new THREE.Mesh(keep(new THREE.CircleGeometry(r, 48)), keep(new THREE.MeshLambertMaterial({ map }))); f.position.z = 0.03; disc.add(f); make((k) => { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, b = (i + 1) / 48 * TAU, p = (t, q, Z) => [Math.cos(t) * q, Math.sin(t) * q, Z]; k.quad(p(a, r * 0.98, 0.05), p(b, r * 0.98, 0.05), p(b, r * 1.07, 0.03), p(a, r * 1.07, 0.03), i % 2 ? rim : '#6f552d'); k.quad(p(a, r * 1.07, 0.03), p(b, r * 1.07, 0.03), p(b, r * 1.07, -0.1), p(a, r * 1.07, -0.1), rim); } ball(k, 0, 0, 0.04, r * 0.12, r * 0.12, 0.05, rim, 12, 6); }, disc);
      make((k) => { k.tri([-r * 0.13, r * 1.26, 0.09], [r * 0.13, r * 1.26, 0.09], [0, r * 1.0, 0.09], '#c4452c'); }, g, bright); wheels[thing] = { disc, n }; return g;
    },
    dial(thing, f) { (dials[thing] ||= { list: [], n: def.things[thing].steps, now: 0, aim: 0 }).list.push(f); },
    gate(g, f, secs = 2.6) { gates[g] = { f, secs, k: 0, want: 0 }; f(0); },
    pull(thing, g, f) { pulls[thing] = { g, f, k: 0, on: false, kick: 0, home: g?.position.clone() }; return g; }, held: (thing) => pulls[thing].k,
    end(f, secs = 3, wait = 0) { ends.push({ f, secs, wait }); f(0, false); }, tick(f) { ticks.push(f); },
    get jolt() { return jolt; }, get view() { return view; },
    done() {
      const loose = () => { for (const p of Object.values(pulls)) p.on = false; };
      return {
        group, exposure: look.exposure ?? 1.25, finale: look.finale, shutAt: look.shutAt,
        sync(v, once) {
          if (!v) return; view = v; deep = v.deep; want = v.finished ? 1e3 : 0; for (const [k, g] of Object.entries(gates)) g.want = v.open[k] ? 1 : 0;
          for (const [k, d] of Object.entries(dials)) d.aim += v.dial[k] - d.aim - d.n * Math.round((v.dial[k] - d.aim) / d.n);
          if (once) { loose(); over = 0; for (const g of Object.values(gates)) { g.k = g.want; g.f(g.k); } for (const d of Object.values(dials)) { d.now = d.aim; for (const f of d.list) f(d.now, 0); } for (const p of Object.values(pulls)) p.k = p.kick = 0; for (const e of ends) e.f(0, false); }
        },
        on(e) { if (e.what === 'ring') { const p = pulls[e.id]; if (p) { p.kick = 1; p.on = true; look.ring?.(e.id, pulls); } } if (e.what === 'wrong') loose(); if (e.what === 'clunk') jolt = 1; },
        update(dt, t, camera, pos) {
          jolt = Math.max(0, jolt - dt * 2.4); own.position.set(pos.x + 0.3, pos.y + 0.4, pos.z + 0.2); own.intensity = own.full * (0.93 + Math.sin(t * 11) * 0.03 + Math.sin(t * 7.3) * 0.04) * (S.dim ?? 1);
          for (const g of Object.values(gates)) if (g.k !== g.want) { g.k = near(g.k, g.want, dt / g.secs); g.f(smooth(0, 1, g.k)); }
          for (const d of Object.values(dials)) { d.now += (d.aim - d.now) * Math.min(1, dt * 7); for (const f of d.list) f(d.now, Math.sin(jolt * 30) * jolt * 0.03); }
          for (const p of Object.values(pulls)) { p.k = near(p.k, p.on ? 1 : 0, dt * 2.6); p.kick = Math.max(0, p.kick - dt * 1.8); p.f(smooth(0, 1, p.k), p.kick, t); }
          if (want) { over += dt; } for (const e of ends) e.f(smooth(0, 1, (over - e.wait) / e.secs), deep, over); for (const f of ticks) f(dt, t, camera, pos);
        },
        dispose() { for (const x of junk) x.dispose?.(); },
      };
    },
  };
  /** Every wheel turns with its value. */
  for (const [k, x] of Object.entries(def.things)) if (x.kind === 'dial') S.dial(k, (v, kick) => { const w = wheels[k]; if (w) w.disc.rotation.z = v / w.n * TAU + kick; });
  return S;
}
