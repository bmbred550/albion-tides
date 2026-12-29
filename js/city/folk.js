/** Named people, passers-by, their chatter, and the animals underfoot. */
import * as THREE from 'three';
import { createCharacter } from '../gfx/character.js';
import { canvas, toTexture, rng } from '../gfx/textures.js';
import { createActor } from './swap.js';
import { createResidentPaths } from './resident-path.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';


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

export function createFolk({ ctx, scene, plan, W, hit, high, shadows, player, kit = null, townId = null }) {
  const root = new THREE.Group(); root.name = 'folk'; scene.add(root); const r = rng(2024), named = [], walkers = [], still = []; const guests = {}; let model = null, made = false, namedKey = '';
  const { nodes: NODES, ways: WAYS, barks: BARKS, look: randomLook } = plan, links = {}; for (const [a, b] of WAYS) { (links[a] ||= []).push(b); (links[b] ||= []).push(a); }
  const pilot = ['london', 'amsterdam'].includes(townId) && typeof ctx.game.societyResidents === 'function';
  const paths = pilot ? createResidentPaths(NODES, links) : null;
  let residentHour = null;
  function applyResidentLook(w, p) {
    const child = p.age < 12, key = p.id + ':' + child;
    if (w.lookKey === key || model || w.guest) return;
    const seed = Number(p.id.split(':').at(-1)) * 1009 + (townId === 'london' ? 1588 : 1589);
    const look = randomLook(rng(seed), child ? 8 : 0);
    look.build = child ? 'child' : (look.build === 'child' ? 'slim' : look.build);
    if (p.sex === 'f') { look.dress = look.coat; look.beard = 'none'; look.hatStyle = 'coif'; look.hairStyle = 'bun'; }
    else { look.dress = null; if (look.hatStyle === 'coif') look.hatStyle = 'flat'; }
    const old = w.actor.object, replacement = makeActor(look, 0.6);
    replacement.object.position.copy(old.position); replacement.object.rotation.copy(old.rotation);
    root.remove(old); w.actor.mesh?.skeleton.dispose(); root.add(replacement.object);
    w.actor = replacement; w.child = child; w.lookKey = key;
  }
  function residentTick() {
    if (!pilot || !ctx.state) return;
    const hour = Math.floor(ctx.state.day * 24);
    if (residentHour === hour) return; residentHour = hour;
    const list = ctx.game.societyResidents(townId), pool = new Map(list.map(p => [p.id, p]));
    const used = new Set(walkers.map(w => w.resident?.id).filter(id => pool.has(id)));
    for (const w of walkers) {
      const p = pool.get(w.resident?.id) || list.find(q => !used.has(q.id));
      w.resident = p || null;
      if (!p) { w.actor.object.visible = false; continue; }
      used.add(p.id); applyResidentLook(w, p);
      const d = p.place && W.doors[p.place];
      w.target = d ? paths.nearest(d.x, d.z) : paths.home(p.household || p.id);
    }
  }
  const bubbles = [bubble(), bubble()].map((q) => { q.s.visible = false; root.add(q.s); return { ...q, who: null, t: 0 }; }); let barkT = 5;

  function makeActor(look, detail) { return model ? createActor(clone(model), 1.72, shadows) : createCharacter(look, { detail, shadow: shadows, kit }); }
  function placeNamed() {
    const list = plan.people || ctx.game.cityFolk || [], key = list.map((p) => p.id).join(); if (key === namedKey) return; namedKey = key; for (const p of named) { root.remove(p.actor.object, p.tag); p.actor.mesh?.skeleton.dispose(); p.tag.material.map?.dispose(); p.tag.material.dispose(); } named.length = 0;
    const street = plan.street; let si = 0; const taken = [];
    for (const p of list) {
      const d = p.building && W.doors[p.building]; let spots = d ? d.spots : [[street[si % street.length][0], 0, street[si++ % street.length][1]]]; if (plan.at?.[p.id]) spots = [plan.at[p.id]];
      const ok = (x, z) => !hit.blocked(x, z, 0.5) && !taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < 1.6); let s = spots.find((q) => ok(q[0], q[2])); let x, z; if (s) [x, , z] = s; else [x, z] = hit.free(spots[0][0], spots[0][2], 0.5); taken.push([x, z]);
      const a = guests[p.id] ? createActor(clone(guests[p.id]), null, shadows) : createCharacter(p.look, { detail: 1, shadow: shadows, kit }), yaw = d ? d.yaw + (Math.atan2(d.x - x, d.z - z) - d.yaw > 0 ? 0.35 : -0.35) : Math.atan2(-10 - x, 40 - z) * 0.5; a.object.position.set(x, 0, z); a.object.rotation.y = yaw; root.add(a.object);
      const tag = nameTag(p.name || p.id, p.role || ''); tag.position.set(x, a.look.build === 'child' ? 1.6 : 2.12, z); tag.visible = false; root.add(tag); named.push({ id: p.id, name: p.name || p.id, role: p.role, actor: a, x, z, yaw, home: yaw, tag, greeted: false, building: p.building });
    }
  }
  function populate() {
    placeNamed(); if (made) return; made = true;
    const n = high ? plan.walkers || 32 : 14, keys = Object.keys(NODES);
    for (let i = 0; i < n; i++) { const a = keys[(i * 7 + 3) % keys.length], b = links[a][(r() * links[a].length) | 0], actor = makeActor(randomLook(r, i), 0.6); root.add(actor.object); const w = { actor, a, b, u: r(), pace: 1.05 + r() * 0.65, side: 0.45 + r() * 0.65, speed: 1, yaw: 0, ox: 0, oz: 0, pause: 0, x: 0, z: 0, child: i % 9 === 8 }; const p = NODES[a], q = NODES[b]; w.x = p[0] + (q[0] - p[0]) * w.u; w.z = p[1] + (q[1] - p[1]) * w.u; walkers.push(w); }
    // stallholders, gate guards, idlers
    for (const [x, , z, yaw] of W.folkSpots.slice(0, high ? 14 : 5)) stand(randomLook(r, still.length), x, z, yaw, 'stall');
    for (const [x, z, yaw] of plan.guards) stand(plan.guard, x, z, yaw, 'guard');
    if (high) for (const [x, z, yaw] of plan.chat) stand(randomLook(r, 1), x, z, yaw, 'chat');
  }
  function stand(look, x, z, yaw, kind) { const a = kind === 'guard' ? createCharacter(look, { detail: 0.6, shadow: shadows, kit }) : makeActor(look, 0.6); a.object.position.set(x, 0, z); a.object.rotation.y = yaw; root.add(a.object); still.push({ actor: a, x, z, yaw, kind, next: r() * 6 }); }

  /* pigeons, hens and a dog: cheap instanced or tiny meshes */
  const animalGeo = (parts) => { const p = [], c = [], ix = []; for (const [x, y, z, rx, ry, rz, hex] of parts) { const g = new THREE.IcosahedronGeometry(1, 1), v = g.attributes.position, k = new THREE.Color(hex), o = p.length / 3; for (let i = 0; i < v.count; i++) { p.push(v.getX(i) * rx + x, v.getY(i) * ry + y, v.getZ(i) * rz + z); const s = 0.7 + 0.3 * (v.getY(i) + 1) / 2; c.push(k.r * s, k.g * s, k.b * s); ix.push(o + i); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const amat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const pigeonG = animalGeo([[0, 0.13, 0, 0.075, 0.075, 0.12, '#8d99a8'], [0, 0.23, 0.09, 0.04, 0.05, 0.045, '#4f6a72'], [0, 0.22, 0.145, 0.012, 0.012, 0.025, '#d8a050'], [0, 0.13, -0.15, 0.04, 0.015, 0.08, '#5a6472'], [0.03, 0.03, 0, 0.01, 0.05, 0.015, '#c9614a'], [-0.03, 0.03, 0, 0.01, 0.05, 0.015, '#c9614a']]), henG = animalGeo([[0, 0.24, 0, 0.13, 0.14, 0.19, '#c9803f'], [0, 0.42, 0.16, 0.055, 0.09, 0.055, '#d99a55'], [0, 0.52, 0.17, 0.015, 0.035, 0.045, '#c8322a'], [0, 0.45, 0.235, 0.016, 0.014, 0.035, '#e2b04a'], [0, 0.36, -0.19, 0.03, 0.12, 0.08, '#6b3d22'], [0.05, 0.07, 0, 0.012, 0.09, 0.012, '#e2b04a'], [-0.05, 0.07, 0, 0.012, 0.09, 0.012, '#e2b04a']]);
  const flock = (geo, spots) => { const m = new THREE.InstancedMesh(geo, amat, spots.length); m.frustumCulled = false; root.add(m); return { m, a: spots.map(([x, z]) => ({ x, z, hx: x, hz: z, y: 0, yaw: r() * 6, t: r() * 3, fly: 0, vx: 0, vz: 0 })) }; };
  const pig = [], hen = []; for (let i = 0; i < (high ? 16 : 7); i++) { const q = plan.pigeons[i % 3 ? 0 : 1]; pig.push([q[0] + (r() - 0.5) * 7, q[1] + (r() - 0.5) * 5]); } for (let i = 0; i < 6; i++) hen.push([plan.hens[0] + r() * 6, plan.hens[1] + r() * 7]);
  const birds = [flock(pigeonG, pig), flock(henG, hen)], mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3(1, 1, 1);
  const dog = (() => { const g = new THREE.Group(), body = new THREE.Mesh(animalGeo([[0, 0.42, 0, 0.13, 0.14, 0.3, '#b98a55'], [0, 0.44, 0.2, 0.135, 0.15, 0.16, '#e8d6b0'], [0, 0.62, 0.36, 0.1, 0.1, 0.12, '#b98a55'], [0, 0.58, 0.49, 0.05, 0.045, 0.08, '#e8d6b0'], [0, 0.6, 0.565, 0.02, 0.018, 0.018, '#1f1713'], [0.085, 0.68, 0.34, 0.025, 0.07, 0.045, '#7a5030'], [-0.085, 0.68, 0.34, 0.025, 0.07, 0.045, '#7a5030'], [0.045, 0.645, 0.455, 0.014, 0.016, 0.01, '#1f1713'], [-0.045, 0.645, 0.455, 0.014, 0.016, 0.01, '#1f1713']]), amat), tail = new THREE.Mesh(animalGeo([[0, 0.1, -0.06, 0.03, 0.13, 0.04, '#b98a55']]), amat); tail.position.set(0, 0.48, -0.28); const legG = animalGeo([[0, -0.17, 0, 0.035, 0.18, 0.04, '#e8d6b0']]), legs = [[0.08, 0.2], [-0.08, 0.2], [0.08, -0.2], [-0.08, -0.2]].map(([x, z]) => { const l = new THREE.Mesh(legG, amat); l.position.set(x, 0.35, z); g.add(l); return l; }); g.add(body, tail); g.traverse((o) => { o.castShadow = shadows; }); root.add(g); return { g, legs, tail, x: 6, z: 46, yaw: 0, tx: 6, tz: 46, t: 2, sp: 0 }; })();

  const fwd = (w) => { const p = NODES[w.a], q = NODES[w.b], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); return [p, dx / L, dz / L, L]; };
  const cast = (p, d2) => { const m = p.actor.mesh; if (m) m.castShadow = shadows && d2 < 1000; };
  let near = null; const range = high ? 95 : 55;
  const api = {
    named, walkers, still, populate, resetResidents() { residentHour = null; },
    useModel(m) { model = m; for (const w of walkers) { root.remove(w.actor.object); w.actor = makeActor(null, 1); root.add(w.actor.object); } for (const s of still) if (s.kind !== 'guard') { root.remove(s.actor.object); s.actor = makeActor(null, 1); s.actor.object.position.set(s.x, 0, s.z); s.actor.object.rotation.y = s.yaw; root.add(s.actor.object); } },
    /** People modelled whole (tools/blender/people_glb.py): plan.guests says who is one: { <id of a named person>, stall, walker: slot }. Each stands in the town once; phones get the light one. */
    async invite(art, load) {
      await Promise.all(Object.entries(plan.guests || {}).map(async ([who, slot]) => { const s = high ? slot : `${slot}-light`, m = art.has(s) && await load(art, s); if (m) guests[who] = m; })); if (!Object.keys(guests).length) return;
      namedKey = ''; if (made) placeNamed(); const swap = (p, m) => { const o = p.actor.object; root.remove(o); p.actor.mesh?.skeleton.dispose(); p.actor = createActor(clone(m), null, shadows); p.actor.object.position.copy(o.position); p.actor.object.rotation.copy(o.rotation); root.add(p.actor.object); };
      const s = still.find((q) => q.kind === 'stall'), w = walkers.find((q) => !q.child); if (guests.stall && s) swap(s, guests.stall); if (guests.walker && w) { w.guest = true; swap(w, guests.walker); }
    },
    nearest(x, z, max) { let b = null, bd = max; for (const p of named) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } near = b; if (pilot) for (const w of walkers) if (w.resident && w.actor.object.visible) { const d = Math.hypot(w.x - x, w.z - z); if (d < bd) { bd = d; b = { id: w.resident.id, name: w.resident.name }; } } return b && { id: b.id, name: b.name, dist: bd }; },
    greet(id) { const p = named.find((q) => q.id === id) || walkers.find(q => q.resident?.id === id); if (p) p.actor.gesture('talk', 4); },
    markers: () => named.map((p) => ({ id: p.id, name: p.name, x: p.x, z: p.z })),
    eachVisible(fn) { for (const l of [walkers, named, still]) for (const p of l) if (p.actor.object.visible) fn(p.x, p.z, 1.15); if (dog.g.visible) fn(dog.x, dog.z, 0.8); },
    /** Passers-by step aside for the player, who never gets blocked. */
    shove(x, z, h, dt) { for (const w of walkers) { if (!w.actor.object.visible) continue; const dx = w.x - x, dz = w.z - z, d = Math.hypot(dx, dz); if (d < 0.95 && d > 0.01) { const k = (0.95 - d) * Math.min(1, dt * 14); w.ox += dx / d * k; w.oz += dz / d * k; w.x += dx / d * k; w.z += dz / d * k; } } void h; },
    update(dt, t, camera, night, focus) {
      if (!focus) residentTick();
      const cx = camera.position.x, cz = camera.position.z, px = focus ? 1e6 : player.x, pz = focus ? 1e6 : player.z, seeAt = focus ? 130 : range;
      for (const w of walkers) {
        if (pilot && !focus && !w.resident) { w.actor.object.visible = false; continue; }
        const arrived = !focus && w.resident && w.a === w.target && w.u === 0;
        if (arrived && w.resident.activity === 'home') { w.actor.object.visible = false; continue; }
        const [p, dx, dz, L] = fwd(w), px2 = px - w.x, pz2 = pz - w.z, pd = Math.hypot(px2, pz2), ahead = (px2 * dx + pz2 * dz) / (pd || 1);
        let goal = arrived || w.pause > 0 ? 0 : w.pace; w.pause -= dt; if (pd < 1.9 && ahead > 0.35) goal = 0; w.speed += (goal - w.speed) * Math.min(1, dt * 5);
        if (arrived) w.speed = 0; w.u += w.speed * dt / L; if (w.u >= 1) { const opts = links[w.b].filter((k) => k !== w.a), nx = (!focus && w.resident && paths.next(w.b, w.target)) || (opts.length ? opts[(Math.random() * opts.length) | 0] : w.a); w.a = w.b; w.b = nx; w.u = 0; if (Math.random() < 0.16) w.pause = 1.5 + Math.random() * 4; continue; }
        const gx = p[0] + dx * L * w.u - dz * w.side, gz = p[1] + dz * L * w.u + dx * w.side; w.ox *= Math.exp(-dt * 0.9); w.oz *= Math.exp(-dt * 0.9);
        const k = 1 - Math.exp(-dt * 1.7), [nx, nz] = hit.resolve(w.x + (gx + w.ox - w.x) * k, w.z + (gz + w.oz - w.z) * k, 0.26), sp = Math.hypot(nx - w.x, nz - w.z) / Math.max(dt, 1e-3); if (sp > 0.25) w.yaw += Math.atan2(Math.sin(Math.atan2(nx - w.x, nz - w.z) - w.yaw), Math.cos(Math.atan2(nx - w.x, nz - w.z) - w.yaw)) * Math.min(1, dt * 7); w.x = nx; w.z = nz; const o = w.actor.object; const c2 = (w.x - cx) ** 2 + (w.z - cz) ** 2; o.visible = c2 < seeAt * seeAt && (c2 > 2.4 || camera.position.y > 4); cast(w, c2); if (!o.visible) continue; o.position.set(w.x, 0, w.z); o.rotation.y = w.yaw;
        let ht = null; if (pd < 4.5) { ht = Math.atan2(px2, pz2) - w.yaw; ht = Math.atan2(Math.sin(ht), Math.cos(ht)); if (Math.abs(ht) > 1.7) ht = 0; } w.actor.update(dt, { speed: Math.min(sp, 3), t, headTo: ht });
      }
      for (const s of still) { const o = s.actor.object, d = Math.hypot(px - s.x, pz - s.z); cast(s, (s.x - cx) ** 2 + (s.z - cz) ** 2); o.visible = (s.x - cx) ** 2 + (s.z - cz) ** 2 < seeAt * seeAt; if (!o.visible) continue; let ht = null; if (d < 6) { ht = Math.atan2(px - s.x, pz - s.z) - s.yaw; ht = Math.atan2(Math.sin(ht), Math.cos(ht)); if (Math.abs(ht) > 1.6) ht = null; } if (s.kind !== 'guard' && (s.next -= dt) < 0) { s.next = 3 + Math.random() * 7; s.actor.gesture(s.kind === 'stall' && Math.random() < 0.4 ? 'wave' : 'talk', 1.6 + Math.random()); } s.actor.update(dt, { speed: 0, t, headTo: ht }); }
      for (const p of named) {
        const o = p.actor.object, d = Math.hypot(px - p.x, pz - p.z); o.visible = (p.x - cx) ** 2 + (p.z - cz) ** 2 < seeAt * seeAt; p.tag.visible = d < 10; cast(p, (p.x - cx) ** 2 + (p.z - cz) ** 2); if (!o.visible) continue;
        const face = d < 5 ? Math.atan2(px - p.x, pz - p.z) : p.home; p.yaw += Math.atan2(Math.sin(face - p.yaw), Math.cos(face - p.yaw)) * Math.min(1, dt * 3.5); o.rotation.y = p.yaw; if (d < 5.5 && !p.greeted) { p.greeted = true; p.actor.gesture('wave', 1.8); } else if (d > 16) p.greeted = false;
        p.actor.update(dt, { speed: 0, t, headTo: null }); if (p.tag.visible) { const cd = Math.hypot(cx - p.x, cz - p.z), s = THREE.MathUtils.clamp(cd * 0.075, 0.38, 0.8) * (p === near ? 1.12 : 1); p.tag.scale.set(4 * s, s, 1); p.tag.material.opacity = THREE.MathUtils.clamp((10 - d) / 2.5, 0, 1); }
      }
      /* chatter */
      if (!focus && (barkT -= dt) < 0) { const b = bubbles.find((q) => !q.who); const c = [...walkers, ...still.filter((s) => s.kind !== 'guard')].filter((w) => Math.hypot(w.x - px, w.z - pz) < 11 && w.actor.object.visible && !bubbles.some((q) => q.who === w)); if (b && c.length) { const w = c[(Math.random() * c.length) | 0], set = night > 0.6 && Math.random() < 0.6 ? BARKS.night : BARKS[plan.place(w)]; b.who = w; b.t = 3.8; b.say(w.resident ? w.resident.name + ': ' + (w.resident.activity === 'working' ? 'Off to work.' : w.resident.activity === 'shopping' ? 'I must buy food.' : 'Good day to you.') : set[(Math.random() * set.length) | 0]); w.actor.gesture('talk', 2.4); } barkT = 5 + Math.random() * 7; }
      for (const b of bubbles) if (b.who) { b.t -= dt; b.s.visible = b.t > 0 && !focus && b.who.actor.object.visible; if (b.t <= 0 || focus) { b.who = null; b.s.visible = false; continue; } b.s.position.set(b.who.x, (b.who.child ? 1.75 : 2.42) + 0.12, b.who.z); b.s.material.opacity = Math.min(1, b.t * 3, (3.8 - b.t) * 5); }
      /* birds */
      birds.forEach((f, fi) => { f.a.forEach((a, i) => { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz); a.t -= dt; if (fi === 0 && !a.fly && d < 2.8) { a.fly = 1; a.ft = 0; a.yaw = Math.atan2(dx, dz) + (Math.random() - 0.5); } if (a.fly) { a.ft += dt; a.x += Math.sin(a.yaw) * dt * 6; a.z += Math.cos(a.yaw) * dt * 6; a.y = Math.min(14, a.ft * 4.2); if (a.ft > 6 && Math.hypot(a.hx - px, a.hz - pz) > 7) { a.fly = 0; a.x = a.hx; a.z = a.hz; a.y = 0; } } else if (a.t < 0) { a.t = 0.6 + Math.random() * 2.5; a.yaw += (Math.random() - 0.5) * 2; const b = Math.hypot(a.x - a.hx, a.z - a.hz); if (b > 2) a.yaw = Math.atan2(a.hx - a.x, a.hz - a.z); a.go = Math.random() < 0.6 ? 0.5 : 0; } else if (a.go > 0) { a.go -= dt; a.x += Math.sin(a.yaw) * dt * 0.7; a.z += Math.cos(a.yaw) * dt * 0.7; } const peck = a.fly || a.go > 0 ? 0 : Math.max(0, Math.sin(t * 5 + i * 2)) * 0.5; qq.setFromEuler(new THREE.Euler(peck, a.yaw, 0, 'YXZ')); sv.set(a.fly ? 1.5 + Math.sin(t * 26 + i) * 1.2 : 1, 1, 1); f.m.setMatrixAt(i, mm.compose(pv.set(a.x, a.y, a.z), qq, sv)); }); f.m.instanceMatrix.needsUpdate = true; });
      /* the quay dog trots about and comes to say hello */
      dog.t -= dt; const dp = Math.hypot(px - dog.x, pz - dog.z); if (dog.t < 0) { dog.t = 2 + Math.random() * 5; if (dp < 9 && Math.random() < 0.7) { dog.tx = px + (Math.random() - 0.5) * 3; dog.tz = pz + (Math.random() - 0.5) * 3; } else { dog.tx = plan.dog[0] + (Math.random() - 0.5) * 24; dog.tz = plan.dog[1] + (Math.random() - 0.5) * 6; } }
      { const dx = dog.tx - dog.x, dz = dog.tz - dog.z, d = Math.hypot(dx, dz), sp = d > 0.7 ? Math.min(2.6, d * 1.5) : 0; dog.sp += (sp - dog.sp) * Math.min(1, dt * 5); if (d > 0.7) { const a = Math.atan2(dx, dz); dog.yaw += Math.atan2(Math.sin(a - dog.yaw), Math.cos(a - dog.yaw)) * Math.min(1, dt * 5); const q = hit.move(dog.x, dog.z, Math.sin(dog.yaw) * dog.sp * dt, Math.cos(dog.yaw) * dog.sp * dt, 0.3); if (Math.hypot(q[0] - dog.x, q[1] - dog.z) < dog.sp * dt * 0.3) dog.t = Math.min(dog.t, 0.2); [dog.x, dog.z] = q; } dog.g.visible = Math.hypot(dog.x - cx, dog.z - cz) < seeAt; dog.g.position.set(dog.x, Math.abs(Math.sin(t * 11)) * 0.03 * dog.sp / 2.6, dog.z); dog.g.rotation.y = dog.yaw; const s = Math.sin(t * 11) * Math.min(1, dog.sp / 2) * 0.7; dog.legs.forEach((l, i) => { l.rotation.x = i === 0 || i === 3 ? s : -s; }); dog.tail.rotation.z = Math.sin(t * (dp < 4 ? 18 : 7)) * 0.6; dog.tail.rotation.x = -0.5; }
    },
  };
  void up; return api;
}
