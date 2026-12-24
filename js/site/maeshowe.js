/**
 * Inside the howe of Maeshowe: one room of great flat stones with three cells, a hole in the roof, and a long low passage to the door.
 * Positions are those of data/seas/north-tale.js, in metres; x east, z south on the plan, though in truth the passage (+z) looks south-west.
 * The day falls through the hole on to the mirror, and the mirror throws it where the two wheels say (TARGET).
 */
import { Kit } from '../world/kit.js';
import { carve, stone, tunnel } from './carve.js';
import { draw } from './drawings.js';
import { runeStrip } from './drawings-north.js';

const TAU = Math.PI * 2, SLAB = '#a08c6c', PALE = '#b8a582', DARK = '#7e6d54', OAK = '#5d4630', BRONZE = '#a8803e', BONE = '#d8ccb0', R = 3, EAVES = 2.95, MIRROR = [0, 1.32, 0], UP = [0.45, 1.05, 1.72, 2.68];
/** Where the light lands, and which way the wall there looks. */
const TARGET = (turn, tilt) => { const a = turn * TAU / 8, x = Math.sin(a), z = -Math.cos(a), even = turn % 2 === 0, far = turn === 4 && tilt < 2 ? 8 : even ? (tilt === 1 ? 3.9 : 2.97) : 3.12; return { at: [x * far, turn === 4 && tilt < 2 ? 0.3 : UP[tilt], z * far], out: [-x, 0, -z] }; };

export function createMaeshowe({ THREE, art, quality }) {
  const group = new THREE.Scene(), low = quality.level === 'low', solid = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), junk = [solid]; group.background = new THREE.Color('#070605'); group.fog = new THREE.FogExp2('#0a0806', 0.03);
  const keep = (x) => { junk.push(x); return x; }, mesh = (k, to = group, m = solid) => { const o = new THREE.Mesh(keep(k.geometry ? k.geometry() : k), m); to.add(o); return o; }, at = (x, y, z, ry = 0, to = group) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; to.add(g); return g; };
  const canvasTex = (c) => { const x = keep(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };

  // ---- the hollow: walls that lean together over the head, three cells, the passage, the hole
  const box = (x0, x1, y0, y1, z0, z1) => (x, y, z) => Math.max(x0 - x, x - x1, y0 - y, y - y1, z0 - z, z - z1);
  const chamber = (x, y, z) => { const lean = Math.max(0, y - EAVES), step = Math.floor(lean / 0.24) * 0.24, w = R - (step * 0.62 + lean * 0.38) * 0.94; return Math.max(Math.abs(x) - w, Math.abs(z) - w, -y, y - 5.6); }, hole = (x, y, z) => Math.max(Math.hypot(x + 0.1, z) - 0.72 - Math.sin(x * 7 + z * 5) * 0.08, 4.6 - y);
  const skins = carve([
    { kind: 'flag', f: chamber }, { kind: 'rock', f: hole }, { kind: 'flag', f: tunnel([0, 2.6], [0, 14], 0.58, 1.08) },
    { kind: 'flag', f: box(-0.68, 0.68, 0.74, 1.74, -4.6, -2.8) }, { kind: 'flag', f: box(-4.6, -2.8, 0.74, 1.74, -0.68, 0.68) }, { kind: 'flag', f: box(2.8, 4.6, 0.74, 1.74, -0.68, 0.68) },
  ], [-5, -0.4, -5, 5, 7.4, 12.6], low ? 0.25 : 0.2);
  for (const [kind, g] of Object.entries(skins)) { const m = keep(stone(kind)); if (kind === 'floor') m.color.set('#cdb892'); art?.applyTexture(m, `site-${kind}`, [0.36, 0.36]); keep(m.map); keep(m.bumpMap); mesh(g, group, m); }

  // ---- what stands in it
  const k = new Kit(), pillar = 2.62;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { for (let i = 0, y = 0; i < 9; i++) { const h = [0.36, 0.26, 0.4, 0.3][(i + (x > 0) + (z > 0) * 2) % 4]; k.box(x * pillar, y, z * pillar, 0.9 - (i % 3) * 0.02, h - 0.012, 0.9 - ((i + 1) % 3) * 0.02, [SLAB, '#97835f', '#a89474', DARK][(i * 3 + (x > 0)) % 4]); y += h; } k.box(x * (pillar - 0.5), 0, z * (pillar + 0.1), 0.13, 2.75, 0.72, PALE, 0.94); } // each corner has a tower, and beside it one tall slab
  for (const [x, z, t] of [[0, -3, 0], [-3, 0, Math.PI / 2], [3, 0, Math.PI / 2]]) { k.at(x, 0, z, t); k.box(0, 1.72, 0, 1.9, 0.17, 0.2, PALE); k.box(0, 0.58, 0, 1.6, 0.17, 0.22, PALE); k.at(0, 0, 0); }
  k.box(0, 1.42, 2.95, 1.9, 0.26, 0.3, PALE); for (const e of [-1, 1]) k.box(e * 0.72, 0, 2.97, 0.24, 1.42, 0.22, DARK); // the mouth of the passage
  k.box(-1.15, 0, 2.35, 0.8, 0.78, 0.66, '#8f7d5e'); // the stone that once shut a cell
  for (let i = 0; i < 9; i++) { const y = 3.02 + i * 0.24, w = R - (y - EAVES) * 0.94 + 0.04; for (const e of [-1, 1]) { k.box(0, y - 0.03, e * w, w * 2, 0.045, 0.16, i % 2 ? SLAB : DARK); k.box(e * w, y - 0.03, 0, 0.16, 0.045, w * 2, i % 2 ? DARK : SLAB); } } // the courses of the roof
  for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 0.45 + (i % 6) * 0.13; k.rock(Math.cos(a) * r, 0, Math.sin(a) * r * 0.9 - 0.05, 0.13 + (i % 4) * 0.06, [SLAB, DARK, PALE][i % 3], i, 0.5, 0); } // the old roof, on the floor
  k.box(0, 0, 0, 0.52, 1.14, 0.4, '#6f6049', 0.82); k.rock(0.02, 1.08, 0, 0.23, '#7d6d53', 7, 0.35, 0); // the broken standing stone
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.12 + (i % 5) * 0.15; k.rock(-1.95 + Math.cos(a) * r, (i % 3) * 0.12, -1.95 + Math.sin(a) * r, 0.17 + (i % 3) * 0.08, i % 2 ? SLAB : DARK, i + 30, 0.6, 0); } // the corner with the fallen stones
  for (let i = 0; i < 7; i++) { const a = i * 2.1, r = 0.1 + (i % 4) * 0.13, x = -1.92 + Math.cos(a) * r, z = 1.72 + Math.sin(a) * r; k.rock(x, 0.02, z, 0.1, BONE, i, 0.85, 1); k.box(x, 0.02, z + 0.12, 0.08, 0.07, 0.13, BONE); k.box(x + 0.16, 0.01, z - 0.1, 0.32, 0.035, 0.04, '#c9bb9a'); } // the corner with the bones
  for (let i = 0; i < 4; i++) k.box([3.7, 3.4, -3.6, -3.9][i], 0.76, [0.2, -0.25, 0.1, -0.3][i], 0.34, 0.04, 0.05, BONE);
  k.cyl(-0.55, 0.3, -0.25, 0.02, 0.02, 5.8, '#b9a57e', 5); for (let i = 0; i < 9; i++) k.cyl(-0.55, 0.8 + i * 0.5, -0.25, 0.042, 0.042, 0.07, '#cbb88e', 6); // the rope
  mesh(k);

  // ---- what is written
  const page = (name, w, h, x, y, z, ry, px = 640, more) => { const m = keep(new THREE.MeshLambertMaterial({ map: canvasTex(draw(name, px, Math.round(px * h / w), { wall: true })), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, ...more })), o = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m); if (art) art.applyTexture(m, `page-${name}`); o.position.set(x, y, z); o.rotation.y = ry; group.add(o); return m; };
  const E = -Math.PI / 2, W = Math.PI / 2, inset = 0.045; page('trees', 1.5, 0.66, 0, 2.27, -R + inset, 0); page('northwest', 2.3, 0.72, R - inset, 2.32, 0.1, E, 800); page('high', 1.36, 0.92, -R + inset, 1.42, 1.44, W, 700); page('hakon', 1.24, 0.6, 1.36, 1.12, R - inset, Math.PI);
  page('dragon', 0.62, 0.62, pillar, 1.62, -pillar + 0.462, 0, 420); page('knot', 0.62, 0.62, pillar, 1.62, pillar - 0.462, Math.PI, 420); const faint = page('faint', 2.2, 0.56, -R + inset, 2.66, 0, W, 900, { opacity: 0 });

  // ---- the chest and its rings
  const chest = at(0, 0.75, -3.42), hinge = at(0, 0.42, -0.24, 0, chest); { const q = new Kit(); q.box(0, 0, 0, 1.06, 0.42, 0.48, OAK); for (const x of [-0.48, 0.48]) q.box(x, 0, 0, 0.07, 0.43, 0.5, BRONZE); q.box(0, 0.02, 0.24, 1, 0.045, 0.06, BRONZE); q.box(0, 0.33, 0.24, 1, 0.045, 0.06, BRONZE); for (const x of [-0.3, 0, 0.3]) q.tri([x - 0.03, 0.36, 0.445], [x, 0.3, 0.445], [x + 0.03, 0.36, 0.445], '#f0d9a0'); mesh(q, chest); const l = new Kit(); l.box(0, 0, 0.24, 1.08, 0.1, 0.5, '#6b5138'); for (const x of [-0.48, 0, 0.48]) l.box(x, 0, 0.24, 0.07, 0.115, 0.52, BRONZE); mesh(l, hinge); }
  const strip = canvasTex(runeStrip(1024, 160)), face = keep(new THREE.MeshLambertMaterial({ map: strip, emissive: '#2a1c08' })), end = keep(new THREE.MeshLambertMaterial({ color: BRONZE })), drum = keep(new THREE.CylinderGeometry(0.135, 0.135, 0.22, 32));
  const rings = [-0.3, 0, 0.3].map((x) => { const o = new THREE.Mesh(drum, [face, end, end]); o.position.set(x, 0.19, 0.27); chest.add(o); return o; });

  // ---- the mirror, and the light
  const mirror = at(...MIRROR), dish = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 32)), keep(new THREE.MeshPhongMaterial({ color: '#d9a850', specular: '#fff0c0', shininess: 90, emissive: '#6b4a1c' }))); { const q = new Kit(); q.box(0, -0.012, 0.32, 0.035, 0.024, 0.26, BRONZE); q.cyl(0, -0.02, 0, 0.225, 0.225, 0.018, BRONZE, 24); mesh(q, dish); mirror.add(dish); }
  const glow = (c, o) => keep(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })), rod = keep(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true));
  /* four rods, one in another, so that the edge is soft */ const shaft = (r, m) => { const o = new THREE.Group(); o.userData.r = r; o.material = m; for (const q of [1, 0.8, 0.58, 0.34]) { const c = new THREE.Mesh(rod, m); c.scale.set(q, 1, q); o.add(c); } group.add(o); return o; }, A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), stretch = (o, a, b) => { A.set(...a); B.set(...b); const l = A.distanceTo(B); o.position.copy(A).add(B).multiplyScalar(0.5); o.scale.set(o.userData.r, l, o.userData.r); o.quaternion.setFromUnitVectors(Y, B.sub(A).divideScalar(l || 1)); };
  const day = shaft(0.34, glow('#cfdde0', 0.1)); stretch(day, [-0.1, 6.6, 0], [0, 1.2, 0]); const ray = shaft(0.16, glow('#ffe9b0', 0)); const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.55, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return keep(new THREE.CanvasTexture(c)); })();
  const patch = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), glow('#ffe2a0', 0)); patch.material.map = soft; group.add(patch); const sun = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.35, 1.5)), glow('#ffb347', 0)); sun.material.map = soft; sun.position.set(0, 1.25, -R + 0.07); group.add(sun);
  const bar = new THREE.Mesh(keep(new THREE.BoxGeometry(0.62, 0.7, 15)), glow('#ffb45a', 0)); bar.position.set(0, 0.72, 4.6); group.add(bar); const pool = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.1, 15.5)), glow('#ff9c3c', 0)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.06, 4.6); pool.material.map = soft; group.add(pool);

  // ---- the door, and the evening outside
  const door = at(-0.62, 0, 11.75); { const q = new Kit(); q.box(0.62, 0.02, 0.1, 1.24, 1.16, 0.24, '#8a7857', 0.96); for (let i = 0; i < 5; i++) q.box(0.62 + (i % 2) * 0.05, 0.16 + i * 0.21 + (i % 3) * 0.03, -0.022, 1.02 - (i % 3) * 0.16, 0.014, 0.01, '#5d5039'); q.rock(1.0, 0.44, -0.02, 0.07, '#a08c68', 4, 0.5, 0); mesh(q, door); }
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#6d7f94'); q.addColorStop(0.55, '#e8b27a'); q.addColorStop(0.7, '#ffd894'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff3cc'; g.beginPath(); g.arc(300, 168, 13, 0, 7); g.fill(); g.fillStyle = '#5b6a72'; g.beginPath(); g.moveTo(0, 182); g.quadraticCurveTo(90, 146, 180, 172); g.quadraticCurveTo(260, 158, 330, 178); g.lineTo(512, 176); g.lineTo(512, 256); g.lineTo(0, 256); g.fill(); g.fillStyle = '#c9a77c'; g.fillRect(0, 190, 512, 16); g.fillStyle = '#4e5a34'; g.fillRect(0, 204, 512, 52); g.fillStyle = '#3a342b'; g.beginPath(); g.moveTo(238, 214); g.lineTo(243, 150); g.lineTo(262, 144); g.lineTo(268, 214); g.fill(); const o = new THREE.Mesh(keep(new THREE.PlaneGeometry(7, 3.5)), keep(new THREE.MeshBasicMaterial({ map: canvasTex(c), fog: false }))); o.position.set(0, 0.62, 15.4); o.rotation.y = Math.PI; group.add(o); } // the loch, the hills of Hoy, and one standing stone
  const sky = new THREE.Mesh(keep(new THREE.PlaneGeometry(4, 4)), keep(new THREE.MeshBasicMaterial({ color: '#dbe6e8', fog: false }))); sky.position.set(0, 7.1, 0); sky.rotation.x = Math.PI / 2; group.add(sky);

  // ---- light
  const lamp = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); group.add(l); return l; };
  group.add(new THREE.HemisphereLight('#a8b0b0', '#40331f', 0.62)); const lantern = lamp('#ffbf78', 11, 14, 0, 0, 0), roof = lamp('#d4e2e6', 13, 9, 0, 4.4, 0), hit = lamp('#ffe2a0', 0, 5, 0, 0, 0), gold = lamp('#ffa848', 0, 11, 0, 1.35, -1.7), dusk = lamp('#ffb066', 0, 9, 0, 0.75, 10.9);
  const N = low ? 80 : 180, dust = new THREE.Points(keep(new THREE.BufferGeometry()), keep(new THREE.PointsMaterial({ color: '#ffe9c4', size: 0.022, map: soft, transparent: true, opacity: 0.55, depthWrite: false }))); dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, (_, i) => (i % 3 === 1 ? Math.random() * 4.6 : (Math.random() - 0.5) * (i % 2 ? 1.4 : 5))), 3)); dust.frustumCulled = false; group.add(dust);

  // ---- how it stands, and how it moves
  const now = { a: 0, b: 7, c: 12, lid: 0, door: 0, x: 0, y: 1, z: 3, on: 0, read: 0, sun: 0 }, want = { ...now }, out = new THREE.Vector3(), up = new THREE.Vector3(); let jolt = 0, ajar = false, late = 0, normal = [0, 0, 1];
  const near = (a, b, s) => a + Math.max(-s, Math.min(s, b - a)), nearest = (from, to, all) => from + (to - from) - all * Math.round((to - from) / all);
  return {
    group, exposure: 1.3, shutAt: { crawl: [0, 0.75, 3.1] },
    sync(v, once) {
      if (!v) return; const D = v.dial; want.a = nearest(want.a, D.ring1, 16); want.b = nearest(want.b, D.ring2, 16); want.c = nearest(want.c, D.ring3, 16); want.lid = v.done.chest ? 1 : 0; ajar ||= !!v.done.door; want.door = v.done.door ? 1.45 : ajar ? 0.42 : 0;
      const t = TARGET(D.turn, D.tilt); [want.x, want.y, want.z] = t.at; normal = t.out; mirror.visible = !!v.done.chest && !v.got.mirror; want.on = mirror.visible ? 1 : 0; want.read = v.done.light ? (v.got.mirror ? 0.4 : 0.95) : v.done.chest && D.turn === 6 && D.tilt === 3 ? 0.8 : v.done.chest && D.turn === 6 && D.tilt === 2 ? 0.16 : 0; want.sun = v.done.door ? 1 : 0; if (once) Object.assign(now, want);
    },
    on(e) { if (e.what === 'clunk') { jolt = 1; if (e.id === 'slab') ajar = true; } if (e.what === 'run' && e.id === 'slab') late = 0.6; },
    update(dt, t, camera, pos) {
      const f = 0.92 + Math.sin(t * 11) * 0.03 + Math.sin(t * 7.3) * 0.04; lantern.intensity = 8 * f * (1 - now.sun * 0.45); lantern.position.set(pos.x + 0.3, pos.y + 0.2, pos.z); jolt = Math.max(0, jolt - dt * 2.4); late = Math.max(0, late - dt); const kick = Math.sin(jolt * 34) * jolt * 0.012, q = Math.min(1, dt * 9);
      for (const n of ['a', 'b', 'c']) now[n] += (want[n] - now[n]) * q; rings.forEach((o, i) => { o.rotation.y = -([now.a, now.b, now.c][i] + 0.5) * TAU / 16 + kick * 2; }); now.lid = near(now.lid, want.lid, dt * 0.9); hinge.rotation.x = -now.lid * 1.25 + kick;
      for (const n of ['x', 'y', 'z']) now[n] += (want[n] - now[n]) * Math.min(1, dt * 6); now.on = near(now.on, want.on, dt * 1.4); now.read = near(now.read, want.read, dt * 0.9); if (!late) now.sun = near(now.sun, want.sun, dt * 0.45); now.door = near(now.door, want.door, dt * 0.8); door.rotation.y = -now.door + kick;
      const to = [now.x, now.y, now.z]; if (now.on > 0.01) stretch(ray, MIRROR, to); ray.visible = patch.visible = now.on > 0.01; ray.material.opacity = now.on * (0.055 + Math.sin(t * 1.7) * 0.004); patch.material.opacity = now.on * 0.2; patch.position.set(to[0] + normal[0] * 0.07, to[1], to[2] + normal[2] * 0.07); patch.rotation.y = Math.atan2(normal[0], normal[2]); patch.scale.set(1.5, 0.8, 1);
      out.set(...to).sub(up.set(...MIRROR)).normalize(); up.set(0, 1, 0).add(out).normalize(); dish.quaternion.setFromUnitVectors(Y, up); hit.position.set(to[0] + normal[0] * 0.6, to[1], to[2] + normal[2] * 0.6); hit.intensity = now.on * 3.2; day.material.opacity = 0.022 + now.lid * 0.014 - now.sun * 0.018;
      faint.opacity = now.read; const g = now.sun; sun.material.opacity = g * 0.75; bar.material.opacity = g * 0.16; pool.material.opacity = g * 0.5; gold.intensity = g * 34; dusk.intensity = Math.min(1, now.door) * 5 + g * 10; roof.intensity = 13 - g * 5; dust.rotation.y = t * 0.015; dust.position.y = Math.sin(t * 0.2) * 0.1;
    },
    dispose() { for (const x of junk) x.dispose?.(); },
  };
}
