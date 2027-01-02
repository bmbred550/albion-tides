/** A town on foot (London, or another plan with the same fields): builds it and runs the walker, camera, townsfolk and clock. */
import * as THREE from 'three';
import { Batch } from '../gfx/batch.js';
import { signAtlas, toTexture, rng } from '../gfx/textures.js';
import { createCharacter } from '../gfx/character.js';
import { LONDON_PLAN, WATER_Y } from './town.js';
import { buildShip } from '../world/ship.js';
import { U, makeMaterials, makeGround, makeSky, makeRiver, makeSmoke, makeLamps, makeGulls, lendLight } from './env.js';
import { waterMaps } from '../world/water-look.js';
import { createCollider } from './collide.js';
import { createTrail } from './trail.js';
import { createFolk } from './folk.js';
import { heavens } from '../world/heavens.js';
import { harbourById, LONDON } from '../core/geo.js';
import { dayOf } from '../game/calendar.js';
import { placeWord } from '../game/data/places.js';
import { loadPack } from './pack.js';
import { TREES } from './props.js';
import { cityPlant, cityPlantLevel, plantGeometry } from '../gfx/vegetation.js';
import { loadPeople } from '../gfx/people.js';
import { fitModel, createActor, loadPerson } from './swap.js';

const HULL_LENGTH = { balinger: 19, hoy: 19, pinnace: 22, flyboat: 26, barque: 27, race: 32, surveyor: 25, galleon: 34 }; // metres, by class
/** A golden speech bubble with three dots: what hangs over a person the goal sends you to. */
function speechMark() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(30, 14); g.lineTo(98, 14); g.quadraticCurveTo(118, 14, 118, 34); g.lineTo(118, 68); g.quadraticCurveTo(118, 88, 98, 88); g.lineTo(78, 88); g.lineTo(64, 118); g.lineTo(50, 88); g.lineTo(30, 88); g.quadraticCurveTo(10, 88, 10, 68); g.lineTo(10, 34); g.quadraticCurveTo(10, 14, 30, 14); g.closePath();
  g.lineWidth = 12; g.strokeStyle = '#3b2415'; g.stroke(); g.fillStyle = '#ffcf57'; g.fill(); g.fillStyle = '#3b2415'; for (const x of [38, 64, 90]) { g.beginPath(); g.arc(x, 51, 8, 0, 7); g.fill(); } return c;
}
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** plan: see LONDON_PLAN in town.js for every field. */
export async function createCity(ctx, plan = LONDON_PLAN) {
  const { WALK, SPAWN, STREETS, SHIP_BERTH, SIGNS } = plan, SIGN_IDS = Object.keys(SIGNS);
  const t00 = performance.now(), high = ctx.quality.level === 'high';
  ctx.signs = signAtlas(SIGNS);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.25, 1600);
  const [pack, kit] = await Promise.all([plan.pack ? loadPack(ctx, plan.pack, high) : null, loadPeople(ctx, high)]), M = makeMaterials(ctx, high, pack), T = M._tex;
  const { W, swapped } = plan.build(ctx, high, pack);
  const buildOpts = { shadows: ctx.quality.shadows, noCast: ['beam', 'glow', 'sign', 'grassland', 'cobble', 'winLit', 'winDark', 'gothic'] };
  const stat = new THREE.Group(); stat.name = 'town'; scene.add(stat); W.b.build(M, stat, buildOpts);
  const ground = makeGround(ctx, T, plan.groundMask(W, high), high, plan.ground); scene.add(ground);
  await waterMaps().ready; const sky = makeSky(scene, high, ctx.quality.shadows), water = makeRiver(scene, sky, high, { ...plan.water, lights: W.lamps }); plan.scenery?.(scene, high);
  const smoke = makeSmoke(scene, high ? W.smokes : W.smokes.filter((_, i) => i % 2 === 0), T.puff, high), lamps = makeLamps(scene, W.lamps, T.glow, high); makeGulls(scene, high ? 16 : 8, sky);
  const map = plan.townMap(W);

  /* trees */
  plan.TREES.forEach((paint, kind) => {
    const list = W.trees.filter((q) => q[0] === kind); if (!list.length) return;
    const species = cityPlant(plan.id, kind);
    if (species) {
      // Preserve the plan's positions, yaw, scale and collider; two variants
      // per level, grouped once following the existing instancing pattern.
      const groups = new Map(), r = rng(7 + kind);
      list.forEach(([, x, z, s, a], i) => {
        const lod = cityPlantLevel(plan.id, x, z, high), variant = i % 2, key = lod * 2 + variant;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push([x, z, s, a, .92 + r() * .2, .88 + r() * .12]);
      });
      const height = species === 'oak' ? 7.1 : 7.4, m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0), c = new THREE.Color();
      for (const [key, items] of groups) {
        const lod = key >> 1, g = plantGeometry(species, lod, key % 2 ? 23 : 19, height);
        const im = new THREE.InstancedMesh(g, M.flat, items.length);
        im.name = `vegetation:${species}:L${lod}`;
        items.forEach(([x,z,s,a,y,t],i) => { m.compose(new THREE.Vector3(x,0,z),q.setFromAxisAngle(up,a),new THREE.Vector3(s,s*y,s)); im.setMatrixAt(i,m); im.setColorAt(i,c.setRGB(t,t,t*.97)); });
        im.castShadow = !!ctx.quality.shadows && lod <= 2; im.receiveShadow = !!ctx.quality.shadows; im.computeBoundingSphere(); scene.add(im);
      }
      return;
    }
    const tb = new Batch(0), g = new THREE.Group(); const model = `tree-${TREES.indexOf(paint)}`; if (pack?.has(model)) pack.put(tb, model); else paint(tb, rng(100 + kind), high); tb.build(M, g);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), r = rng(7 + kind);
    const parts = [...g.children].map((src) => new THREE.InstancedMesh(src.geometry, src.material, list.length)); // solid wood, and leaves seen from both sides
    list.forEach(([, x, z, s, a], i) => { m.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s * (0.92 + r() * 0.2), s)); c.setHSL(0.13 + r() * 0.08, 0.25, 0.82 + r() * 0.16); for (const im of parts) { im.setMatrixAt(i, m); im.setColorAt(i, c); } });
    for (const im of parts) { im.castShadow = im.receiveShadow = ctx.quality.shadows; im.computeBoundingSphere(); scene.add(im); }
  });

  /* windmill sails and bobbing boats */
  const loose = (fn) => { const lb = new Batch(0), g = new THREE.Group(); fn(lb); lb.build(M, g, buildOpts); scene.add(g); return g; };
  const mill = plan.mill && loose(plan.mill); if (mill) { mill.position.set(W.mill.x, W.mill.y, W.mill.z); mill.rotation.y = W.mill.yaw; }
  const boats = plan.boats.map(loose);

  /* other people's ships, at anchor or drifting by */
  const shipping = (W.ships || []).map((q, i) => {
    const s = buildShip({ classId: q.cls, flag: q.flag, colors: q.colors, look: q.look, length: q.length, detail: q.near || high && i < 3 ? 1 : 0, shadows: ctx.quality.shadows && !q.sail });
    s.object.position.set(q.x, WATER_Y, q.z); s.object.rotation.y = q.ry + Math.PI; const pose = { sail: q.sail || 0, windRel: 0.3 + (i % 3) * 0.3, windSpeed: 0.45, night: 0 }; s.update(9, 0, pose); scene.add(s.object); return { s, pose };
  });

  /* the player's own ship */
  let berth = null, berthKey = '', moored = null;
  /** The water mirrors the hulls: hers first, then the largest of the others. */
  const mirror = () => water.userData.ships([...(berth ? [{ x: berth.position.x, z: berth.position.z, ry: Math.PI / 2, half: moored.half, beam: moored.beam, high: moored.beam * 1.5 }] : []), ...shipping.map(({ s }) => ({ x: s.object.position.x, z: s.object.position.z, ry: s.object.rotation.y, half: s.half, beam: s.beam, high: s.beam * 1.5 })).sort((a, b) => b.half - a.half)]);
  function moorShip() {
    const id = ctx.state?.ship?.classId || 'balinger'; if (id === berthKey) return; berthKey = id;
    if (berth) { scene.remove(berth); berth.userData.quay.traverse((o) => o.geometry?.dispose()); moored.dispose(); }
    // the same ship as at sea, at the size of a real one, with her sails furled. Bow to the east.
    moored = buildShip({ classId: id, flag: 'england', emblem: 'none', length: HULL_LENGTH[id] || 27, detail: 1, shadows: ctx.quality.shadows, fine: 2 });
    { const ship = moored; ctx.art?.model?.(`hull-${id}`).then((m) => { if (m && ship === moored) ship.setHull(m); }); }
    const k = moored.scale, z = plan.anchored ? SHIP_BERTH.z : 60 + moored.beam + 1.1, X = SHIP_BERTH.x, at = (t) => { const p = moored.railAt(t, 1); return [X - p.z * k, WATER_Y + p.y * k, z - p.x * k]; };
    berth = new THREE.Group(); berth.position.set(X, WATER_Y, z); moored.object.rotation.y = -Math.PI / 2; moored.update(9, 0, { sail: 0, windRel: 0.35, windSpeed: 0.5 }); berth.add(moored.object); scene.add(berth);
    // gangplank and mooring ropes stay still, attached to the quay
    const pb = new Batch(0), g = new THREE.Group(), [gx, deck, edge] = at(0.52);
    if (!plan.anchored) { pb.quad('planks', [gx - 0.6, 0.06, 59.2], [gx - 0.6, deck, edge + 0.3], [gx + 0.6, deck, edge + 0.3], [gx + 0.6, 0.06, 59.2], '#d8b07c'); pb.quad('planks', [gx + 0.6, -0.02, 59.2], [gx + 0.6, deck - 0.1, edge + 0.3], [gx - 0.6, deck - 0.1, edge + 0.3], [gx - 0.6, -0.02, 59.2], '#6b4c30');
    for (let i = 0; i < 7; i++) { const u = (i + 0.7) / 7.4, y = 0.09 + (deck - 0.06) * u, q = 59.2 + (edge + 0.3 - 59.2) * u; pb.box('timber', gx, y, q, 1.1, 0.05, 0.07, '#8a6238', { skip: '' }); }
    for (const [t, bx] of [[0.03, -6], [0.95, 6]]) { const [rx, ry, rz] = at(t); pb.rope([rx, ry - 0.1, rz], [X + bx * k * moored.spec.L / 22, 0.7, 58.9], 0.35, '#b99a66', 0.035, 6); } } else { const s = moored.spec.L * k / 2; pb.rope([X + s * 0.98, 1.6, z], [X + s * 2.2, WATER_Y - 1, z + 3], 0.4, '#b99a66', 0.035, 6); } // a beach has no quay: she lies at anchor
    pb.build(M, g, buildOpts); berth.userData.quay = g; berth.add(g); g.position.set(-berth.position.x, -berth.position.y, -berth.position.z); mirror();
  }

  /* actors */
  const hit = createCollider(W.solids, WALK);
  const player = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw, speed: 0, actor: null, stepN: 0, r: 0.36 };
  const holder = new THREE.Group(); scene.add(holder); let playerGlb = null;
  let worn = '';
  function dress() {
    if (playerGlb) return; const key = JSON.stringify(ctx.state?.player?.avatar || 0); if (key === worn) return; worn = key;
    if (player.actor) { holder.remove(player.actor.object); player.actor.mesh?.skeleton.dispose(); player.actor.mesh?.geometry.dispose(); }
    player.actor = createCharacter({ boots: true, ...ctx.state?.player?.avatar, captain: true }, { detail: 1, shadow: ctx.quality.people, kit }); holder.add(player.actor.object);
  }
  dress();
  const folk = createFolk({ ctx, scene, plan: plan.folk, W, hit, high, shadows: ctx.quality.people, player, kit });
  const trail = createTrail(scene, hit), blobTex = T.glow;

  /* soft contact shadows, one draw call */
  const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 64); blobs.frustumCulled = false; blobs.renderOrder = 3; scene.add(blobs);
  const bm = new THREE.Matrix4();

  /* objective beacon */
  const beacon = new THREE.Group(); scene.add(beacon); beacon.visible = false;
  const gold = new THREE.MeshBasicMaterial({ color: 0xffcf57, fog: false }), goldDk = new THREE.MeshBasicMaterial({ color: 0xd98f1f, fog: false });
  const arrow = new THREE.Group(); { const a = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), gold); a.rotation.x = Math.PI; const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 4), goldDk); c.position.y = 0.76; arrow.add(a, c); beacon.add(arrow); }
  // over a person instead of the arrow: a word with him, not a door to enter
  const say = new THREE.Sprite(new THREE.SpriteMaterial({ map: toTexture(speechMark(), { repeat: false }), transparent: true, depthWrite: false, fog: false, toneMapped: false })); say.center.set(0.5, 0); say.renderOrder = 21; say.visible = false; beacon.add(say); let sought = null;
  /** The person of the goal: his name can be read from across the square, and the bubble hangs above it. */
  function seekMark(t, far) {
    const tag = sought.tag, cd = Math.hypot(camera.position.x - sought.x, camera.position.z - sought.z), s = THREE.MathUtils.clamp(cd * 0.075, 0.38, 1.4) * (far < 2.3 ? 1.12 : 1), { width, height } = tag.material.map.image, h = height / 128 * s; // as folk.js sizes it, but it goes on growing
    tag.visible = far < 40; tag.scale.set(h * width / height, h, 1); tag.position.y = sought.tagY + Math.max(0, s - 0.8) * 0.5; tag.material.opacity = THREE.MathUtils.clamp((40 - far) / 4, 0, 1);
    const k = THREE.MathUtils.clamp(cd / 18, 0.5, 2.6); say.scale.set(k, k, 1); say.position.y = tag.position.y + h * 0.5 + 0.04 + Math.sin(t * 2.4) * 0.06;
  }
  const beamC = document.createElement('canvas'); beamC.width = 4; beamC.height = 64; { const g = beamC.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,214,110,0)'); gr.addColorStop(1, 'rgba(255,214,110,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 26, 20, 1, true).translate(0, 13, 0), new THREE.MeshBasicMaterial({ map: toTexture(beamC, { repeat: false }), transparent: true, opacity: 0.3, depthWrite: false, fog: false })); beam.renderOrder = 8; beacon.add(beam);
  const ringM = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.12, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffcf57, transparent: true, opacity: 0.8, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ringM.position.y = 0.07; beacon.add(ringM);

  /* ------------------------------------------------- swapped-in art */
  const swaps = [];
  for (const [id, s] of Object.entries(swapped)) {
    const g = new THREE.Group(); s.batch.build(M, g, buildOpts); scene.add(g);
    swaps.push(ctx.art.model(id).then((m) => { if (!m) return; const f = fitModel(m, s.w, s.d, s.h, ctx.quality.shadows); f.position.set(s.x, 0, s.z); f.rotation.y = s.ry; f.name = `swap:${id}`; scene.add(f); g.visible = false; }));
  }
  if (ctx.art.has('player')) swaps.push(loadPerson(ctx.art, 'player').then((m) => { if (!m) return; playerGlb = createActor(m, 1.75, ctx.quality.shadows); holder.remove(player.actor.object); player.actor = playerGlb; holder.add(playerGlb.object); }));
  if (plan.folk.guests && !ctx.art.has('townsfolk')) swaps.push(folk.invite(ctx.art, loadPerson));
  if (ctx.art.has('townsfolk')) swaps.push(loadPerson(ctx.art, 'townsfolk').then((m) => m && folk.useModel(m)));

  /* ------------------------------------------------------------ camera */
  const cam = { yaw: 0, pitch: 0.24, dist: 6.6, cur: 6.6, idle: 9, target: new THREE.Vector3(), shake: 0, lift: 0 };
  const eye = new THREE.Vector3(), look = new THREE.Vector3(); let portrait = false;
  function placeCamera(dt, snap) {
    const ty = 1.72, k = snap ? 1 : 1 - Math.exp(-dt * 14); look.set(player.x, ty, player.z);
    if (snap) cam.target.copy(look); else cam.target.lerp(look, k);
    const want = cam.dist * (portrait ? 1.12 : 1), base = Math.max(-0.16, cam.pitch) + (portrait ? 0.1 : 0), good = Math.min(want, 4.4);
    // something close behind the captain: look over it from higher up rather than from inside a hat
    let lift = 0, most = -1; for (let i = 0; i < 5; i++) { const q = Math.min(1.3, base + i * 0.2), c = Math.cos(q), f = hit.sweep(player.x, ty, player.z, Math.sin(cam.yaw) * c, Math.sin(q), Math.cos(cam.yaw) * c, want); if (f > most + 0.4) { most = f; lift = i * 0.2; } if (f >= good) break; }
    if (most < 2.6 && (snap || cam.idle > 0.6)) { // back to a wall or a stall: come round to the open side
      const c = Math.cos(base), sn = Math.sin(base); let to = 0, bf = most + 0.8;
      for (let i = 1; i < 10; i++) { const a = (i & 1 ? 1 : -1) * ((i + 1) >> 1) * 0.42, f = hit.sweep(player.x, ty, player.z, Math.sin(cam.yaw + a) * c, sn, Math.cos(cam.yaw + a) * c, want); if (f > bf + 0.5) { bf = f; to = a; } if (f >= good) break; }
      if (to) { cam.yaw += snap ? to : to * (1 - Math.exp(-dt * 3.5)); if (snap) lift = 0; }
    }
    cam.lift = snap ? lift : cam.lift + (lift - cam.lift) * (1 - Math.exp(-dt * (lift > cam.lift ? 6 : 1.6)));
    const pitch = Math.min(1.3, base + cam.lift), cp = Math.cos(pitch), sx = Math.sin(cam.yaw) * cp, sy = Math.sin(pitch), sz = Math.cos(cam.yaw) * cp;
    const free = hit.sweep(player.x, ty, player.z, sx, sy, sz, want);
    cam.cur = snap || free < cam.cur ? (snap ? free : Math.min(free, cam.cur + (free - cam.cur) * Math.min(1, dt * 18))) : cam.cur + (free - cam.cur) * Math.min(1, dt * 3.2);
    if (cam.cur > free + 0.02) cam.cur = free;
    eye.set(cam.target.x + sx * cam.cur, Math.max(0.45, cam.target.y + sy * cam.cur), cam.target.z + sz * cam.cur);
    if (cam.shake > 0) { cam.shake -= dt; eye.x += (Math.random() - 0.5) * cam.shake * 0.15; eye.y += (Math.random() - 0.5) * cam.shake * 0.15; }
    camera.position.copy(eye); // look a little ahead of the walker's head so that signs and gables fill the frame
    camera.lookAt(cam.target.x - sx * 1.5, cam.target.y + 0.35 + Math.max(0, 0.35 - pitch) * 1.6, cam.target.z - sz * 1.5);
    if (cam.pitch < -0.16) camera.rotateX(-0.16 - cam.pitch); // up at the sky
    holder.visible = cam.cur > 0.95;
  }

  /* -------------------------------------------------------------- clock */
  let clock = 0.38, prompt = null, promptKey = '', objT = 0, gullT = 12, inTitle = false;
  const HERE = harbourById[plan.id] || LONDON, SHOW = dayOf(1588, 9, 10) + 0.686; // the title: an evening in October
  function light(day) {
    sky.set(heavens(day, HERE.lat, HERE.lon), day); const n = sky.cur.n;
    M.winLit.emissiveIntensity = (M.winLit.userData.day ?? 0.42) * (1 - n) + n * (M.winLit.userData.night ?? 1.85); M.winDark.emissiveIntensity = n; M.gothic.emissiveIntensity = 0.12 + n * 1.25; M.sign.emissiveIntensity = 0.3 + n * 0.4;
    M.glow.color.setRGB(1.0 + n * 2.6, 0.78 + n * 1.0, 0.45 + n * 0.12); smoke.uniforms.uCol.value.copy(sky.cur.fog).lerp(sky.cur.sun, 0.35).multiplyScalar(1 - n * 0.6); smoke.uniforms.uPx.value = lamps.halo.uniforms.uPx.value = pxScale;
    blobs.material.opacity = ctx.quality.people ? 0.42 : 0.6;
  }
  let pxScale = 500, farT = -9; // farT: when the hand last reached for nothing
  function common(dt, t) {
    U.time.value = t % 3600; lendLight(sky); for (const [i, q] of shipping.entries()) { q.pose.night = sky.cur.n; q.s.update(dt, t, q.pose); q.s.object.position.y = WATER_Y + Math.sin(t * 0.7 + i * 1.7) * 0.07; q.s.object.rotation.x = Math.sin(t * 0.5 + i) * 0.01; } moored?.update(dt, t, { sail: 0, windRel: 0.35, windSpeed: 0.5, night: sky.cur.n }); if (mill) mill.rotation.z = -t * 0.45;
    boats.forEach((g, i) => { g.position.y = WATER_Y + Math.sin(t * 1.1 + i * 2) * 0.05; }); if (berth) { berth.position.y = WATER_Y + Math.sin(t * 0.8) * 0.06; moored.object.rotation.x = Math.sin(t * 0.55) * 0.012; berth.userData.quay.position.y = -berth.position.y; }
  }
  function drawBlobs() {
    let i = 0; const put = (x, z, s) => { if (i < 64) { bm.makeScale(s, 1, s); bm.setPosition(x, 0.05, z); blobs.setMatrixAt(i++, bm); } };
    if (holder.visible && !inTitle) put(player.x, player.z, 1.25); folk.eachVisible((x, z, s) => put(x, z, s)); blobs.count = i; blobs.instanceMatrix.needsUpdate = true;
  }

  function refreshPrompt() {
    let best = null, bd = 1e9;
    for (const d of Object.values(W.doors)) { const q = Math.hypot(d.x - player.x, d.z - player.z); if (q < 2.3 && q < bd) { bd = q; best = { kind: 'door', id: d.id, label: plan.prompts[d.id] || `Enter ${SIGNS[d.id][0]}` }; } }
    const f = folk.nearest(player.x, player.z, 2.3); if (f && (f.id === sought?.id || f.dist < bd - 0.1)) best = { kind: 'talk', id: f.id, label: `Talk to ${f.name}` };
    const key = best ? best.kind + best.id : ''; if (key !== promptKey) { promptKey = key; prompt = best; ctx.ui?.setPrompt(best ? { label: best.label, kind: best.kind, id: best.id } : null); }
  }
  let goal = null, lastDoor = null, way = null; // way: a house that the captain picked on the town map
  ctx.bus.on('way', ({ id } = {}) => { way = W.doors[id] ? id : null; objT = 0; if (scene.userData.active) refreshObjective(); });
  /** The captain walks along the trail by himself, until he is there or somebody touches the controls. */
  const stroll = { on: false, t: 0, slow: 0 };
  ctx.bus.on('stroll', () => {
    if (!scene.userData.active) return; way = null; refreshObjective(); if (!goal) return ctx.bus.emit('toast', { text: 'There is no goal in this town. Tap a house on the town map to be shown the way.', kind: 'info' });
    Object.assign(stroll, { on: true, t: 0, slow: 0 }); objT = 0.5; ctx.bus.emit('toast', { text: 'You follow the golden trail. Move, and you choose your own way again.', kind: 'place' });
  });
  /** Which way he walks, or null when it is over. */
  function strolling(dt, real) {
    if (Math.hypot(ctx.input.move.x, ctx.input.move.y) > 0.2 || !goal) { stroll.on = false; return null; }
    if (Math.hypot(goal.x - player.x, goal.z - player.z) < 1.5) { stroll.on = false; return null; }
    const to = trail.ahead(player); stroll.t += dt; if (!to) { if (stroll.t > 1) stroll.on = false; return null; }
    stroll.slow = real < 0.5 && stroll.t > 0.6 ? stroll.slow + dt : 0; if (stroll.slow > 2.5) { stroll.on = false; return null; }
    return Math.atan2(to.x - player.x, to.z - player.z);
  }
  function refreshObjective() {
    let o = null; try { o = ctx.game.objective?.() || null; } catch { /* not ready */ }
    const id = way || o?.building, who = !way && (o?.person || o?.npc), man = who && folk.named.find((q) => q.id === (who.id || who)), d = man ? { x: man.x, z: man.z, top: 3.4 } : id && W.doors[id];
    if (sought !== (man || null)) { if (sought) sought.tag.position.y = sought.tagY; sought = man || null; if (man) man.tagY ??= man.tag.position.y; } say.visible = !!man; arrow.visible = !man;
    if (!d) goal = null; else if (!goal || goal.x !== d.x || goal.z !== d.z) goal = { x: d.x, z: d.z }; beacon.visible = !!d && !inTitle; if (d) { beacon.position.set(d.x, 0, d.z); beacon.userData.top = d.top; }
  }
  function putPlayer(x, z, yaw) { [player.x, player.z] = hit.free(x, z, player.r); player.yaw = yaw; player.speed = 0; cam.yaw = yaw + Math.PI; cam.pitch = 0.24; holder.position.set(player.x, 0, player.z); holder.rotation.y = yaw; placeCamera(0, true); promptKey = '?'; refreshPrompt(); }

  ctx.bus.on('outfit', dress); ctx.bus.on('shipchange', () => { if (scene.userData.active) moorShip(); });
  ctx.bus.on('shake', (a) => { if (scene.userData.active) cam.shake = Math.min(0.6, a); });

  /* title path: river, bridge, square, cathedral, and round again */
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true, 'centripetal');
  const pathP = curve([[62, 15, 104], [14, 11, 98], [-16, 17, 106], [-82, 32, 92], [-116, 32, 44], [-70, 27, 14], [-26, 24, 6], [12, 17, 10], [40, 20, 8], [52, 26, 44], [70, 19, 92], [82, 15, 112]]), pathL = curve([[4, 8, 40], [-22, 7, 44], [-48, 9, 46], [-60, 9, 10], [-60, 14, -30], [-60, 18, -52], [4, 6, -36], [24, 7, -52], [58, 9, -10], [106, 15, 18], [104, 13, 22], [40, 8, 30]]);

  const api = {
    scene, camera,
    enter({ from } = {}) {
      inTitle = false; scene.userData.active = true; holder.visible = true;
      dress(); folk.populate(); moorShip();
      const day = ctx.state?.day ?? 0.38; clock = ((day % 1) + 1) % 1; light(day);
      const door = from === 'load' && lastDoor && W.doors[lastDoor]; trail.prepare(); trail.reset();
      if (door) putPlayer(door.x, door.z, door.yaw); else if (from === 'sea' && !plan.GATE) putPlayer(SHIP_BERTH.x + 2, 52.6, Math.PI * 1.06); else putPlayer(SPAWN.x, SPAWN.z, SPAWN.yaw);   // a town with a wall is entered in front of its gate
      objT = 0; refreshObjective();
    },
    exit() { scene.userData.active = false; way = null; stroll.on = false; ctx.ui?.setPrompt(null); promptKey = ''; prompt = null; },
    update(dt, t) {
      common(dt, t); ctx.game.cityTick(dt); clock = (((ctx.state.day % 1) + 1) % 1); light(ctx.state.day);   // one clock for the city and the sea
      const inp = ctx.input;
      /* camera control */
      const drag = Math.abs(inp.look.dx) + Math.abs(inp.look.dy); cam.idle = drag ? 0 : cam.idle + dt;
      cam.yaw -= inp.look.dx * 0.0052; cam.pitch = THREE.MathUtils.clamp(cam.pitch + inp.look.dy * 0.004, -0.95, 1.15); if (inp.zoom) cam.dist = THREE.MathUtils.clamp(cam.dist + inp.zoom * 0.006, 2.6, 13);
      /* walking */
      const mv = inp.move, mag = Math.min(1, Math.hypot(mv.x, mv.y)), led = stroll.on ? strolling(dt, player.real || 0) : null; let want = 0;
      if (led !== null) {
        want = 5; player.yaw = lerpAngle(player.yaw, led, 1 - Math.exp(-dt * 9)); if (cam.idle > 0.9) cam.yaw = lerpAngle(cam.yaw, led + Math.PI, 1 - Math.exp(-dt * 1.4));
      } else if (mag > 0.08) {
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), dx = fx * mv.y - fz * mv.x, dz = fz * mv.y + fx * mv.x, run = inp.held('run') || (inp.isTouch && mag > 0.93);
        want = run ? 8 : 5 * Math.max(0.35, mag); const h = Math.atan2(dx, dz); player.yaw = lerpAngle(player.yaw, h, 1 - Math.exp(-dt * 12));
        if (cam.idle > 0.9 && mv.y > -0.3) cam.yaw = lerpAngle(cam.yaw, h + Math.PI, 1 - Math.exp(-dt * 1.25 * Math.min(1, Math.abs(mv.x) + 0.25)));
      }
      player.speed += (want - player.speed) * (1 - Math.exp(-dt * (want > player.speed ? 9 : 14))); if (player.speed < 0.03) player.speed = 0;
      let real = 0;
      if (player.speed) {
        const d = player.speed * dt, ox = player.x, oz = player.z, h = mag > 0.08 || led !== null ? player.yaw : holder.rotation.y; folk.shove(player.x, player.z, h, dt);
        [player.x, player.z] = hit.move(ox, oz, Math.sin(h) * d, Math.cos(h) * d, player.r); real = Math.hypot(player.x - ox, player.z - oz) / Math.max(dt, 1e-4);
      }
      player.real = real; holder.position.set(player.x, 0, player.z); holder.rotation.y = player.yaw;
      player.actor.update(dt, { speed: Math.min(player.speed, real * 1.05), t }); if (player.actor.step !== player.stepN) { player.stepN = player.actor.step; if (real > 0.6) ctx.bus.emit('sfx', 'step'); }
      placeCamera(dt); folk.update(dt, t, camera, sky.cur.n); refreshPrompt(); sky.follow(player, camera); lamps.update(dt, player, sky.cur.n, t);
      if ((objT -= dt) <= 0) { objT = 0.5; refreshObjective(); }
      if (beacon.visible) { arrow.position.y = beacon.userData.top + Math.sin(t * 2.4) * 0.28; arrow.rotation.y = t * 1.6; const s = 1 + 0.12 * Math.sin(t * 3); ringM.scale.set(s, 1, s); const far = Math.hypot(player.x - beacon.position.x, player.z - beacon.position.z); arrow.scale.setScalar(THREE.MathUtils.clamp(far / 26, 1, 2.6)); if (sought) seekMark(t, far); beam.material.opacity = THREE.MathUtils.clamp((far - 4) / 30, 0.05, 0.34) * (sought ? 0.5 : 1); }
      trail.update(dt, t, player, goal); drawBlobs(); if ((gullT -= dt) < 0) { gullT = 14 + Math.random() * 26; if (player.z > 20) ctx.bus.emit('sfx', 'gull'); }
      if (prompt && inp.pressed('interact')) {
        if (prompt.kind === 'door') { lastDoor = prompt.id; if (prompt.id === way) way = null; ctx.game.openBuilding(prompt.id); } else { folk.greet(prompt.id); ctx.game.talkTo(prompt.id); }
      } else if (!prompt && inp.pressed('interact') && !(t - farT < 4)) { farT = t; ctx.bus.emit('toast', { text: 'Nobody within reach, and no door. Walk closer first.', kind: 'info' }); }
    },
    titleUpdate(dt, t) {
      if (!inTitle) { inTitle = true; holder.visible = false; beacon.visible = false; trail.mesh.visible = false; folk.populate(); moorShip(); light(SHOW); api.titleT = 0; }
      common(dt, t); api.titleT += dt; const u = (api.titleT / 210) % 1; pathP.getPointAt(u, camera.position); pathL.getPointAt((u + 0.004) % 1, look); camera.position.y += Math.sin(t * 0.3) * 0.3; if (portrait) camera.position.y += 3; camera.lookAt(look);
      sky.follow({ x: look.x, z: look.z }, camera); folk.update(dt, t, camera, sky.cur.n, look); lamps.update(dt, look, sky.cur.n, t); drawBlobs();
    },
    resize(w, h) { portrait = h > w; camera.aspect = w / h; camera.fov = portrait ? 68 : 55; camera.updateProjectionMatrix(); pxScale = h * ctx.renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); smoke.uniforms.uPx.value = lamps.halo.uniforms.uPx.value = pxScale; },
    hudInfo() { return { town: plan.name, x: player.x, z: player.z, heading: ((Math.PI - player.yaw) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2), markers, bounds: map.bounds, mapImage: map.image, mapBounds: map.bounds, streets: STREETS, time: clock, people: folk.markers(), way }; },
    debug: {
      W, hit, player, cam, folk, trail, get goal() { return goal; }, get seeking() { return say.visible ? sought?.id : null; }, sky, doors: W.doors, swaps, buildMs: 0, SPAWN,
      teleport(x, z, yaw = 0) { putPlayer(x, z, yaw); }, setTime(f) { ctx.state.day = Math.floor(ctx.state.day) + f; clock = f; light(ctx.state.day); }, get prompt() { return prompt; }, get clock() { return clock; },
      gotoDoor(id) { const d = W.doors[id]; putPlayer(d.x, d.z, d.yaw + Math.PI); }, moorShip,
    },
  };
  const markers = SIGN_IDS.map((id) => ({ id, name: placeWord(SIGNS[id], id), own: SIGNS[id][0], x: W.doors[id].x, z: W.doors[id].z }));
  light(SHOW); folk.populate(); moorShip(); placeCamera(0, true);
  api.debug.buildMs = Math.round(performance.now() - t00); return api;
}
