/** Named people, passers-by, their chatter, and the animals underfoot. */
import * as THREE from 'three';
import { createCharacter } from '../gfx/character.js';
import { canvas, toTexture, rng } from '../gfx/textures.js';
import { createActor } from './swap.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

/** Walking routes: street junctions and the ways between them. */
export const NODES = {
  a: [-84, -2], b: [-66, -2], c: [-45, -2], d: [-22, -2], e: [5, -2], f: [39, -2], g: [62, -2], h: [80, -2], q0: [-84, 52], q1: [-64, 52], q2: [-45, 52], q3: [-26, 50], q4: [-14, 48.6], q5: [5, 50], q6: [27, 50], q7: [39, 48],
  m1: [5, 24], l1: [39, 24], b1: [-45, 24], r1: [-45, 66], r2: [-45, 90], t1: [80, 20], t2: [80, 38], t3: [81, 53], w1: [100, 54.5], w2: [122, 54.5], n1: [-41, -69], n2: [-10, -69], n3: [34, -69], n4: [60, -69], n5: [80, -69], p1: [-41, -36],
  s1: [12, -9], s2: [-8.6, -10], s3: [-8.6, -49], s4: [10, -48.4], s5: [22.5, -48.4], s6: [40.5, -32], s7: [40.4, -9.6], s8: [16, -22], c1: [-82, -14], c2: [-82, -27], v1: [-86, 25], v2: [-70.5, 25], v3: [-78.7, 7.2], v4: [-78.7, 43], j1: [-30, 66], y1: [57, 44], u1: [80, -38], z1: [92.4, -6], z2: [92.4, -42], z3: [-58, -80.5], z4: [-93, -79.5], k1: [-7, -4], s9: [40.5, -47], s10: [11.6, -32], s11: [20.6, -32], v5: [-78.7, 20], v6: [-78.7, 30],
};
export const WAYS = 'a-b b-c c-d e-f f-g g-h q0-q1 q1-q2 q2-q3 q3-q4 q4-q5 q5-q6 q6-q7 e-m1 m1-q5 f-l1 l1-q7 c-b1 b1-q2 q2-r1 r1-r2 h-t1 t1-t2 t2-t3 t3-w1 w1-w2 h-u1 u1-n5 n5-n4 n4-n3 n3-n2 n2-n1 n1-p1 p1-c e-s1 s1-s2 s2-s3 s3-s4 s4-s5 s5-s9 s9-s6 s6-s7 s7-s1 s1-s8 s8-s10 s10-s4 s8-s11 s11-s5 a-c1 c1-c2 a-v3 v3-v5 v5-v1 v5-v2 v6-v1 v6-v2 v6-v4 v4-q0 v4-q1 q3-j1 y1-q7 h-z1 z1-z2 n1-z3 z3-z4 d-k1 k1-e k1-s2 f-s7'.split(' ').map((s) => s.split('-'));

const BARKS = {
  any: ['Mind the puddle!', 'Fine drying weather.', 'Have you seen the price of candles?', 'Good day to you.', 'My feet, my poor feet.', 'They say it will rain by Tuesday.', 'Hot pies! Well, warm pies.', 'I had a cousin in Bristol once.', 'Who left that cart there?', 'Late again. Always late.', 'Somebody ought to write a play about it.', 'Is that mutton I smell?'],
  quay: ['The tide waits for nobody.', 'Mackerel! Fresh as gossip!', 'Mind your toes, crate coming!', 'A fair wind tomorrow, I reckon.', 'That gull has my breakfast.', 'She came in from the Humber last night.'],
  square: ['Two for a penny!', 'Best apples in the city!', 'Feel that cloth. Go on, feel it.', 'Is this a fair price? Is it?', 'Onions! Strong ones!'],
  church: ['They promised us a new spire.', 'Quiet, for once.', 'Struck by lightning, she was.'],
  night: ['Lanterns out! Mind the dark!', 'All is well, more or less.', 'Home, before the watch asks.', 'One more cup, then bed.'],
};
const HUES = [0x8b3a2c, 0x3d5a6e, 0x5f6f3a, 0xa9752f, 0x6d4a6b, 0x7a5a3c, 0x356258, 0x9a5a48, 0xb08a4a, 0x4a4f6a, 0xc07a52, 0x5a7a86], SKINS = [0xf0cfae, 0xe0b48c, 0xd39d74, 0xb07b52, 0x8d5a3b, 0x6d432b, 0xe9c39f], HAIRS = [0x2a1a12, 0x4a3222, 0x7a5230, 0xa3491f, 0xc9a25a, 0x9b948a, 0x1a1614];

function randomLook(r, i) {
  const p = (a) => a[(r() * a.length) | 0], gown = r() < 0.45, coat = p(HUES);
  return { build: i % 9 === 8 ? 'child' : p(['slim', 'slim', 'broad']), skin: p(SKINS), hair: p(HAIRS), hairStyle: p(gown ? ['bun', 'long', 'curly', 'bun'] : ['short', 'curly', 'long', 'short', 'bald']), beard: i % 9 === 8 || gown ? 'none' : p(['none', 'short', 'full', 'moustache', 'none']), coat, trim: p([0xe7cf8e, 0xf0e9d8, 0xc9a14a, 0x2b2622]), hose: p(HUES), dress: gown ? coat : null, apron: r() < 0.4 ? p([0xf0e9d8, 0xd9cba8, 0x8a6a4a]) : null, cloak: r() < 0.16 ? p(HUES) : null, hatStyle: p(gown ? ['coif', 'coif', 'brim', 'hood', 'none'] : ['flat', 'flat', 'brim', 'tall', 'none', 'hood']), hat: p([0x2b2622, 0x5b4632, 0xf0e9d8, 0x4a3a5a, 0x6b4a2f, 0xc9a869]), ruff: r() < 0.2, item: r() < 0.22 ? 'basket' : null };
}
const GUARD = (coat, trim) => ({ coat, trim, hose: 0x7a1f28, hatStyle: 'helmet', beard: 'short', hair: 0x4a3222, tabard: coat, item: 'halberd', boots: true, build: 'broad' });

function textSprite(w, h, px) { const [c, g] = canvas(w, h), t = toTexture(c, { repeat: false }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(px * w / h, px, 1); s.renderOrder = 20; return { s, g, t, c }; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function nameTag(name, role) {
  const q = textSprite(512, 128, 0.62), g = q.g; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,16,8,.85)';
  let fs = 50; do { g.font = `bold ${fs}px Georgia, serif`; fs -= 2; } while (g.measureText(name).width > 480); g.lineWidth = 10; g.strokeText(name, 256, 44); g.fillStyle = '#ffeec2'; g.fillText(name, 256, 44);
  if (role) { fs = 32; do { g.font = `italic ${fs}px Georgia, serif`; fs -= 2; } while (g.measureText(role).width > 490); g.lineWidth = 7; g.strokeText(role, 256, 96); g.fillStyle = '#e8d6ad'; g.fillText(role, 256, 96); } q.t.needsUpdate = true; return q.s;
}
function bubble() {
  const q = textSprite(512, 160, 0.95);
  q.say = (text) => { const g = q.g; g.clearRect(0, 0, 512, 160); g.font = '32px Georgia, serif'; const words = text.split(' '), lines = ['']; for (const w of words) { const l = lines[lines.length - 1]; if (g.measureText(`${l} ${w}`).width > 430 && l) lines.push(w); else lines[lines.length - 1] = l ? `${l} ${w}` : w; } const tw = Math.max(...lines.map((l) => g.measureText(l).width)) + 44, th = lines.length * 40 + 26, x = 256 - tw / 2, y = 138 - th; g.fillStyle = 'rgba(255,248,226,.96)'; g.strokeStyle = '#6b4826'; g.lineWidth = 4; rr(g, x, y, tw, th, 18); g.fill(); g.stroke(); g.beginPath(); g.moveTo(244, 137); g.lineTo(256, 156); g.lineTo(272, 137); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,248,226,1)'; g.fillRect(246, 131, 24, 7); g.fillStyle = '#3b2415'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 256, y + 34 + i * 40)); q.t.needsUpdate = true; };
  return q;
}

export function createFolk({ ctx, scene, W, hit, high, shadows, player }) {
  const root = new THREE.Group(); root.name = 'folk'; scene.add(root); const r = rng(2024), named = [], walkers = [], still = []; let model = null, made = false, namedKey = '';
  const links = {}; for (const [a, b] of WAYS) { (links[a] ||= []).push(b); (links[b] ||= []).push(a); }
  const bubbles = [bubble(), bubble()].map((q) => { q.s.visible = false; root.add(q.s); return { ...q, who: null, t: 0 }; }); let barkT = 5;

  function makeActor(look, detail) { return model ? createActor(clone(model), 1.72, shadows) : createCharacter(look, { detail, shadow: shadows }); }
  function placeNamed() {
    const list = ctx.game.cityFolk || [], key = list.map((p) => p.id).join(); if (key === namedKey) return; namedKey = key; for (const p of named) { root.remove(p.actor.object, p.tag); p.actor.mesh?.skeleton.dispose(); p.tag.material.map?.dispose(); p.tag.material.dispose(); } named.length = 0;
    const street = [[2.6, 47.4], [15.5, 48.2], [-19, 45.6], [24, -34], [9, -34], [-70, 46.5], [33, -8]]; let si = 0; const taken = [];
    for (const p of list) {
      const d = p.building && W.doors[p.building]; let spots = d ? d.spots : [[street[si % street.length][0], 0, street[si++ % street.length][1]]]; if (p.id === 'pip') spots = [[-29.8, 0, 60.5]];
      const ok = (x, z) => !hit.blocked(x, z, 0.5) && !taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < 1.6); let s = spots.find((q) => ok(q[0], q[2])); let x, z; if (s) [x, , z] = s; else [x, z] = hit.free(spots[0][0], spots[0][2], 0.5); taken.push([x, z]);
      const a = createCharacter(p.look, { detail: 1, shadow: shadows }), yaw = d ? d.yaw + (Math.atan2(d.x - x, d.z - z) - d.yaw > 0 ? 0.35 : -0.35) : Math.atan2(-10 - x, 40 - z) * 0.5; a.object.position.set(x, 0, z); a.object.rotation.y = yaw; root.add(a.object);
      const tag = nameTag(p.name || p.id, p.role || ''); tag.position.set(x, a.look.build === 'child' ? 1.75 : 2.28, z); tag.visible = false; root.add(tag); named.push({ id: p.id, name: p.name || p.id, role: p.role, actor: a, x, z, yaw, home: yaw, tag, greeted: false, building: p.building });
    }
  }
  function populate() {
    placeNamed(); if (made) return; made = true;
    const n = high ? 32 : 14, keys = Object.keys(NODES);
    for (let i = 0; i < n; i++) { const a = keys[(i * 7 + 3) % keys.length], b = links[a][(r() * links[a].length) | 0], actor = makeActor(randomLook(r, i), 0.6); root.add(actor.object); const w = { actor, a, b, u: r(), pace: 1.05 + r() * 0.65, side: 0.45 + r() * 0.65, speed: 1, yaw: 0, ox: 0, oz: 0, pause: 0, x: 0, z: 0, child: i % 9 === 8 }; const p = NODES[a], q = NODES[b]; w.x = p[0] + (q[0] - p[0]) * w.u; w.z = p[1] + (q[1] - p[1]) * w.u; walkers.push(w); }
    // stallholders, gate guards, idlers
    for (const [x, , z, yaw] of W.folkSpots.slice(0, high ? 14 : 5)) stand(randomLook(r, still.length), x, z, yaw, 'stall');
    const red = GUARD(0xa8232c, 0xe8b84a); for (const [x, z, yaw] of [[-88.9, 21.6, Math.PI / 2], [-88.9, 28.4, Math.PI / 2], [84.4, 22.6, -Math.PI / 2], [84.4, 27.4, -Math.PI / 2]]) stand(red, x, z, yaw, 'guard');
    if (high) for (const [x, z, yaw] of [[-20.6, 44.4, 1.2], [-18.6, 44.9, -1.6], [49.5, 38.9, 2.6], [-53.6, 50.4, 0.4], [28.5, -47.5, 2.2], [27.2, -48.6, 0.6]]) stand(randomLook(r, 1), x, z, yaw, 'chat');
  }
  function stand(look, x, z, yaw, kind) { const a = kind === 'guard' ? createCharacter(look, { detail: 0.6, shadow: shadows }) : makeActor(look, 0.6); a.object.position.set(x, 0, z); a.object.rotation.y = yaw; root.add(a.object); still.push({ actor: a, x, z, yaw, kind, next: r() * 6 }); }

  /* pigeons, hens and a dog: cheap instanced or tiny meshes */
  const animalGeo = (parts) => { const p = [], c = [], ix = []; for (const [x, y, z, rx, ry, rz, hex] of parts) { const g = new THREE.IcosahedronGeometry(1, 1), v = g.attributes.position, k = new THREE.Color(hex), o = p.length / 3; for (let i = 0; i < v.count; i++) { p.push(v.getX(i) * rx + x, v.getY(i) * ry + y, v.getZ(i) * rz + z); const s = 0.7 + 0.3 * (v.getY(i) + 1) / 2; c.push(k.r * s, k.g * s, k.b * s); ix.push(o + i); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const amat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const pigeonG = animalGeo([[0, 0.13, 0, 0.075, 0.075, 0.12, '#8d99a8'], [0, 0.23, 0.09, 0.04, 0.05, 0.045, '#4f6a72'], [0, 0.22, 0.145, 0.012, 0.012, 0.025, '#d8a050'], [0, 0.13, -0.15, 0.04, 0.015, 0.08, '#5a6472'], [0.03, 0.03, 0, 0.01, 0.05, 0.015, '#c9614a'], [-0.03, 0.03, 0, 0.01, 0.05, 0.015, '#c9614a']]), henG = animalGeo([[0, 0.24, 0, 0.13, 0.14, 0.19, '#c9803f'], [0, 0.42, 0.16, 0.055, 0.09, 0.055, '#d99a55'], [0, 0.52, 0.17, 0.015, 0.035, 0.045, '#c8322a'], [0, 0.45, 0.235, 0.016, 0.014, 0.035, '#e2b04a'], [0, 0.36, -0.19, 0.03, 0.12, 0.08, '#6b3d22'], [0.05, 0.07, 0, 0.012, 0.09, 0.012, '#e2b04a'], [-0.05, 0.07, 0, 0.012, 0.09, 0.012, '#e2b04a']]);
  const flock = (geo, spots) => { const m = new THREE.InstancedMesh(geo, amat, spots.length); m.frustumCulled = false; root.add(m); return { m, a: spots.map(([x, z]) => ({ x, z, hx: x, hz: z, y: 0, yaw: r() * 6, t: r() * 3, fly: 0, vx: 0, vz: 0 })) }; };
  const pig = [], hen = []; for (let i = 0; i < (high ? 16 : 7); i++) { const q = i % 3 ? [16, -24.5] : [-78, -22]; pig.push([q[0] + (r() - 0.5) * 7, q[1] + (r() - 0.5) * 5]); } for (let i = 0; i < 6; i++) hen.push([101 + r() * 6, -27 + r() * 7]);
  const birds = [flock(pigeonG, pig), flock(henG, hen)], mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3(1, 1, 1);
  const dog = (() => { const g = new THREE.Group(), body = new THREE.Mesh(animalGeo([[0, 0.42, 0, 0.13, 0.14, 0.3, '#b98a55'], [0, 0.44, 0.2, 0.135, 0.15, 0.16, '#e8d6b0'], [0, 0.62, 0.36, 0.1, 0.1, 0.12, '#b98a55'], [0, 0.58, 0.49, 0.05, 0.045, 0.08, '#e8d6b0'], [0, 0.6, 0.565, 0.02, 0.018, 0.018, '#1f1713'], [0.085, 0.68, 0.34, 0.025, 0.07, 0.045, '#7a5030'], [-0.085, 0.68, 0.34, 0.025, 0.07, 0.045, '#7a5030'], [0.045, 0.645, 0.455, 0.014, 0.016, 0.01, '#1f1713'], [-0.045, 0.645, 0.455, 0.014, 0.016, 0.01, '#1f1713']]), amat), tail = new THREE.Mesh(animalGeo([[0, 0.1, -0.06, 0.03, 0.13, 0.04, '#b98a55']]), amat); tail.position.set(0, 0.48, -0.28); const legG = animalGeo([[0, -0.17, 0, 0.035, 0.18, 0.04, '#e8d6b0']]), legs = [[0.08, 0.2], [-0.08, 0.2], [0.08, -0.2], [-0.08, -0.2]].map(([x, z]) => { const l = new THREE.Mesh(legG, amat); l.position.set(x, 0.35, z); g.add(l); return l; }); g.add(body, tail); g.traverse((o) => { o.castShadow = shadows; }); root.add(g); return { g, legs, tail, x: 6, z: 46, yaw: 0, tx: 6, tz: 46, t: 2, sp: 0 }; })();

  const fwd = (w) => { const p = NODES[w.a], q = NODES[w.b], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); return [p, dx / L, dz / L, L]; };
  const cast = (p, d2) => { const m = p.actor.mesh; if (m) m.castShadow = shadows && d2 < 1000; };
  let near = null; const range = high ? 95 : 55;
  const api = {
    named, walkers, still, populate,
    useModel(m) { model = m; for (const w of walkers) { root.remove(w.actor.object); w.actor = makeActor(null, 1); root.add(w.actor.object); } for (const s of still) if (s.kind !== 'guard') { root.remove(s.actor.object); s.actor = makeActor(null, 1); s.actor.object.position.set(s.x, 0, s.z); s.actor.object.rotation.y = s.yaw; root.add(s.actor.object); } },
    nearest(x, z, max) { let b = null, bd = max; for (const p of named) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } near = b; return b && { id: b.id, name: b.name, dist: bd }; },
    greet(id) { const p = named.find((q) => q.id === id); if (p) p.actor.gesture('talk', 4); },
    markers: () => named.map((p) => ({ id: p.id, name: p.name, x: p.x, z: p.z })),
    eachVisible(fn) { for (const l of [walkers, named, still]) for (const p of l) if (p.actor.object.visible) fn(p.x, p.z, 1.15); if (dog.g.visible) fn(dog.x, dog.z, 0.8); },
    /** Passers-by step aside for the player, who never gets blocked. */
    shove(x, z, h, dt) { for (const w of walkers) { const dx = w.x - x, dz = w.z - z, d = Math.hypot(dx, dz); if (d < 0.95 && d > 0.01) { const k = (0.95 - d) * Math.min(1, dt * 14); w.ox += dx / d * k; w.oz += dz / d * k; w.x += dx / d * k; w.z += dz / d * k; } } void h; },
    update(dt, t, camera, night, focus) {
      const cx = camera.position.x, cz = camera.position.z, px = focus ? 1e6 : player.x, pz = focus ? 1e6 : player.z, seeAt = focus ? 130 : range;
      for (const w of walkers) {
        const [p, dx, dz, L] = fwd(w), px2 = px - w.x, pz2 = pz - w.z, pd = Math.hypot(px2, pz2), ahead = (px2 * dx + pz2 * dz) / (pd || 1);
        let goal = w.pause > 0 ? 0 : w.pace; w.pause -= dt; if (pd < 1.9 && ahead > 0.35) goal = 0; w.speed += (goal - w.speed) * Math.min(1, dt * 5);
        w.u += w.speed * dt / L; if (w.u >= 1) { const opts = links[w.b].filter((k) => k !== w.a), nx = opts.length ? opts[(Math.random() * opts.length) | 0] : w.a; w.a = w.b; w.b = nx; w.u = 0; if (Math.random() < 0.16) w.pause = 1.5 + Math.random() * 4; continue; }
        const gx = p[0] + dx * L * w.u - dz * w.side, gz = p[1] + dz * L * w.u + dx * w.side; w.ox *= Math.exp(-dt * 0.9); w.oz *= Math.exp(-dt * 0.9);
        const k = 1 - Math.exp(-dt * 1.7), [nx, nz] = hit.resolve(w.x + (gx + w.ox - w.x) * k, w.z + (gz + w.oz - w.z) * k, 0.26), sp = Math.hypot(nx - w.x, nz - w.z) / Math.max(dt, 1e-3); if (sp > 0.25) w.yaw += Math.atan2(Math.sin(Math.atan2(nx - w.x, nz - w.z) - w.yaw), Math.cos(Math.atan2(nx - w.x, nz - w.z) - w.yaw)) * Math.min(1, dt * 7); w.x = nx; w.z = nz; const o = w.actor.object; const c2 = (w.x - cx) ** 2 + (w.z - cz) ** 2; o.visible = c2 < seeAt * seeAt && (c2 > 2.4 || camera.position.y > 4); cast(w, c2); if (!o.visible) continue; o.position.set(w.x, 0, w.z); o.rotation.y = w.yaw;
        let ht = null; if (pd < 4.5) { ht = Math.atan2(px2, pz2) - w.yaw; ht = Math.atan2(Math.sin(ht), Math.cos(ht)); if (Math.abs(ht) > 1.7) ht = 0; } w.actor.update(dt, { speed: Math.min(sp, 3), t, headTo: ht });
      }
      for (const s of still) { const o = s.actor.object, d = Math.hypot(px - s.x, pz - s.z); cast(s, (s.x - cx) ** 2 + (s.z - cz) ** 2); o.visible = (s.x - cx) ** 2 + (s.z - cz) ** 2 < seeAt * seeAt; if (!o.visible) continue; let ht = null; if (d < 6) { ht = Math.atan2(px - s.x, pz - s.z) - s.yaw; ht = Math.atan2(Math.sin(ht), Math.cos(ht)); if (Math.abs(ht) > 1.6) ht = null; } if (s.kind !== 'guard' && (s.next -= dt) < 0) { s.next = 3 + Math.random() * 7; s.actor.gesture(s.kind === 'stall' && Math.random() < 0.4 ? 'wave' : 'talk', 1.6 + Math.random()); } s.actor.update(dt, { speed: 0, t, headTo: ht }); }
      for (const p of named) {
        const o = p.actor.object, d = Math.hypot(px - p.x, pz - p.z); o.visible = (p.x - cx) ** 2 + (p.z - cz) ** 2 < seeAt * seeAt; p.tag.visible = d < 13; cast(p, (p.x - cx) ** 2 + (p.z - cz) ** 2); if (!o.visible) continue;
        const face = d < 5 ? Math.atan2(px - p.x, pz - p.z) : p.home; p.yaw += Math.atan2(Math.sin(face - p.yaw), Math.cos(face - p.yaw)) * Math.min(1, dt * 3.5); o.rotation.y = p.yaw; if (d < 5.5 && !p.greeted) { p.greeted = true; p.actor.gesture('wave', 1.8); } else if (d > 16) p.greeted = false;
        p.actor.update(dt, { speed: 0, t, headTo: null }); if (p.tag.visible) { const cd = Math.hypot(cx - p.x, cz - p.z), s = THREE.MathUtils.clamp(cd * 0.085, 0.42, 0.95) * (p === near ? 1.12 : 1); p.tag.scale.set(4 * s, s, 1); p.tag.material.opacity = THREE.MathUtils.clamp((13 - d) / 3, 0, 1); }
      }
      /* chatter */
      if (!focus && (barkT -= dt) < 0) { const b = bubbles.find((q) => !q.who); const c = [...walkers, ...still.filter((s) => s.kind !== 'guard')].filter((w) => Math.hypot(w.x - px, w.z - pz) < 11 && w.actor.object.visible && !bubbles.some((q) => q.who === w)); if (b && c.length) { const w = c[(Math.random() * c.length) | 0], set = night > 0.6 && Math.random() < 0.6 ? BARKS.night : w.kind === 'stall' && w.z < 0 ? BARKS.square : w.z > 40 && Math.random() < 0.7 ? BARKS.quay : w.x < -52 && w.z < -8 ? BARKS.church : BARKS.any; b.who = w; b.t = 3.8; b.say(set[(Math.random() * set.length) | 0]); w.actor.gesture('talk', 2.4); } barkT = 5 + Math.random() * 7; }
      for (const b of bubbles) if (b.who) { b.t -= dt; b.s.visible = b.t > 0 && !focus && b.who.actor.object.visible; if (b.t <= 0 || focus) { b.who = null; b.s.visible = false; continue; } b.s.position.set(b.who.x, (b.who.child ? 1.75 : 2.42) + 0.12, b.who.z); b.s.material.opacity = Math.min(1, b.t * 3, (3.8 - b.t) * 5); }
      /* birds */
      birds.forEach((f, fi) => { f.a.forEach((a, i) => { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz); a.t -= dt; if (fi === 0 && !a.fly && d < 2.8) { a.fly = 1; a.ft = 0; a.yaw = Math.atan2(dx, dz) + (Math.random() - 0.5); } if (a.fly) { a.ft += dt; a.x += Math.sin(a.yaw) * dt * 6; a.z += Math.cos(a.yaw) * dt * 6; a.y = Math.min(14, a.ft * 4.2); if (a.ft > 6 && Math.hypot(a.hx - px, a.hz - pz) > 7) { a.fly = 0; a.x = a.hx; a.z = a.hz; a.y = 0; } } else if (a.t < 0) { a.t = 0.6 + Math.random() * 2.5; a.yaw += (Math.random() - 0.5) * 2; const b = Math.hypot(a.x - a.hx, a.z - a.hz); if (b > 2) a.yaw = Math.atan2(a.hx - a.x, a.hz - a.z); a.go = Math.random() < 0.6 ? 0.5 : 0; } else if (a.go > 0) { a.go -= dt; a.x += Math.sin(a.yaw) * dt * 0.7; a.z += Math.cos(a.yaw) * dt * 0.7; } const peck = a.fly || a.go > 0 ? 0 : Math.max(0, Math.sin(t * 5 + i * 2)) * 0.5; qq.setFromEuler(new THREE.Euler(peck, a.yaw, 0, 'YXZ')); sv.set(a.fly ? 1.5 + Math.sin(t * 26 + i) * 1.2 : 1, 1, 1); f.m.setMatrixAt(i, mm.compose(pv.set(a.x, a.y, a.z), qq, sv)); }); f.m.instanceMatrix.needsUpdate = true; });
      /* the quay dog trots about and comes to say hello */
      dog.t -= dt; const dp = Math.hypot(px - dog.x, pz - dog.z); if (dog.t < 0) { dog.t = 2 + Math.random() * 5; if (dp < 9 && Math.random() < 0.7) { dog.tx = px + (Math.random() - 0.5) * 3; dog.tz = pz + (Math.random() - 0.5) * 3; } else { dog.tx = 5 + (Math.random() - 0.5) * 24; dog.tz = 51 + (Math.random() - 0.5) * 6; } }
      { const dx = dog.tx - dog.x, dz = dog.tz - dog.z, d = Math.hypot(dx, dz), sp = d > 0.7 ? Math.min(2.6, d * 1.5) : 0; dog.sp += (sp - dog.sp) * Math.min(1, dt * 5); if (d > 0.7) { const a = Math.atan2(dx, dz); dog.yaw += Math.atan2(Math.sin(a - dog.yaw), Math.cos(a - dog.yaw)) * Math.min(1, dt * 5); const q = hit.move(dog.x, dog.z, Math.sin(dog.yaw) * dog.sp * dt, Math.cos(dog.yaw) * dog.sp * dt, 0.3); if (Math.hypot(q[0] - dog.x, q[1] - dog.z) < dog.sp * dt * 0.3) dog.t = Math.min(dog.t, 0.2); [dog.x, dog.z] = q; } dog.g.visible = Math.hypot(dog.x - cx, dog.z - cz) < seeAt; dog.g.position.set(dog.x, Math.abs(Math.sin(t * 11)) * 0.03 * dog.sp / 2.6, dog.z); dog.g.rotation.y = dog.yaw; const s = Math.sin(t * 11) * Math.min(1, dog.sp / 2) * 0.7; dog.legs.forEach((l, i) => { l.rotation.x = i === 0 || i === 3 ? s : -s; }); dog.tail.rotation.z = Math.sin(t * (dp < 4 ? 18 : 7)) * 0.6; dog.tail.rotation.x = -0.5; }
    },
  };
  void up; return api;
}
