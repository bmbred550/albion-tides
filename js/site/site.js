/**
 * Walks through a place of data/sites.js, one step at a time: the camera stands at a node, looks round, comes close to things, and goes on.
 * What a place is made of comes from PLACES[id] (./places.js) in its own file: { finale (where to look when it is solved), group, light(dt, t), sync(view), on(event), update(dt, t), via, exposure, dispose }.
 * What is said and pressed is in js/ui/site.js, which reads hudInfo().site and calls its act.
 */
import * as THREE from 'three';
import { PLACES } from './places.js';

const EYE = 1.62, TAU = Math.PI * 2, wrap = (a) => a - TAU * Math.round(a / TAU), ease = (t) => t * t * (3 - 2 * t);

export function createSite(ctx) {
  const { renderer, input, game, bus, art, quality } = ctx, camera = new THREE.PerspectiveCamera(60, 1, 0.05, 70), empty = new THREE.Scene(), V = new THREE.Vector3(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let spots = [], place = null, id = null, def = null, scene = empty, active = false, exposure = 1, W = 1, H = 1, yaw = 0, pitch = 0, move = null, close = null, t = 0, stepped = 0, over = null;
  const pos = new THREE.Vector3(), here = () => game.siteView(), node = (n) => def.nodes[n], rad = (d) => d * Math.PI / 180;
  const stand = (n) => new THREE.Vector3(node(n).at[0], EYE + (node(n).at[2] || 0), node(n).at[1]);
  /** Angles that look from a to b. Yaw 0 is north (-z), and east is to the right. */
  const aimAt = (a, b) => { const x = b[0] - a.x, y = b[1] - a.y, z = b[2] - a.z; return { yaw: Math.atan2(x, -z), pitch: Math.atan2(y, Math.hypot(x, z)) }; };
  const glide = (to, aim, time, via) => { move = { from: pos.clone(), to, y0: yaw, dy: wrap(aim.yaw - yaw), p0: pitch, p1: aim.pitch, via, t: 0, time: calm.matches ? 0.05 : time, walk: time > 1.05 }; };
  const things = () => { const v = here(); return v && !v.finished ? v.things.filter((x) => { const q = def.things[x]; return !(q.kind === 'take' && v.got[x]) && !(q.solve && v.done[q.solve]) && !(q.group && v.stage?.id !== q.group); }) : []; };
  const act = {
    /** Walks to another node. The rules have already said yes. */
    go(n) { const to = stand(n), dir = Math.atan2(to.x - pos.x, -(to.z - pos.z)), look = rad(node(n).look), on = Math.abs(wrap(dir - look)) < 1.8; close = null; glide(to, { yaw: on ? look : dir, pitch: on ? rad(node(n).tilt || 0) : 0 }, 1.25, place.via?.[`${over}>${n}`]); over = n; },
    /** Comes close to a thing. */
    look(k) { const v = def.things[k].view; if (!v) return; close = k; const to = new THREE.Vector3(...v.from), a = aimAt(to, v.at); if (H < 500) a.pitch -= 0.12; /* the words lie over the lower half */ glide(to, a, 0.9); },
    back() { if (!close) { if (here()?.finished && place.finale) { const to = stand(over); glide(to, aimAt(to, place.finale), 2.6); } return; } const n = here()?.at; if (n !== over && here()?.finished) { close = null; over = n; glide(stand(n), { yaw: rad(node(n).look), pitch: 0 }, 5); return; } const v = def.things[close].view, to = stand(over); close = null; const end = here()?.finished && place.finale, a = aimAt(to, end || v.at); glide(to, { yaw: a.yaw, pitch: end ? a.pitch : 0 }, end ? 2.6 : 0.8); },
    /** Turns to the next thing on that side that is not in view yet, or a quarter round when there is none. */
    turn(d) { if (!move && !close) { const l = side(d), a = (l.find((s) => !s.on) || l[0])?.a, by = a == null ? d * Math.PI / 2 : a; move = { from: pos.clone(), to: pos.clone(), y0: yaw, dy: by, p0: pitch, p1: pitch, t: 0, time: calm.matches ? 0.05 : 0.25 + Math.abs(by) * 0.2 }; } },
  };
  /** What lies to the left (-1) or right (1) of the middle of the view, nearest first; a: how far to turn. */
  const side = (d) => spots.map((s) => ({ ...s, a: wrap(s.dir - yaw) })).filter((s) => s.a * d > 0.14).sort((p, q) => Math.abs(p.a) - Math.abs(q.a));
  bus.on('site', (e) => { if (active) { place.on(e, here()); place.sync(here()); } });

  function pose(dt) {
    if (move) {
      const m = move; m.t = Math.min(1, m.t + dt / m.time); const k = ease(m.t); pos.lerpVectors(m.from, m.to, k); if (m.via) { const b = Math.sin(k * Math.PI); pos.x += m.via[0] * b; pos.z += m.via[1] * b; } if (m.walk) pos.y += Math.abs(Math.sin(k * 9)) * 0.045;
      yaw = m.y0 + m.dy * k; pitch = m.p0 + (m.p1 - m.p0) * k; if (m.walk && Math.floor(k * 3.2) !== stepped) { stepped = Math.floor(k * 3.2); bus.emit('sfx', def.sounds?.step || 'step'); } if (m.t >= 1) { move = null; yaw = wrap(yaw); pos.copy(m.to); }
    } else {
      const s = input.isTouch ? 0.0052 : 0.0036; yaw -= input.look.dx * s; pitch += input.look.dy * s; yaw += input.move.x * dt * 1.9; pitch = Math.max(-1, Math.min(1.1, pitch));
      if (close && (Math.abs(input.look.dx) > 26 || input.move.y < -0.5)) act.back();
    }
    camera.position.copy(pos); camera.position.y += calm.matches ? 0 : Math.sin(t * 1.1) * 0.012; V.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).add(camera.position); camera.lookAt(V); camera.updateMatrixWorld();
  }
  /** Everything that can be touched from here, in screen pixels. */
  function hot() {
    if (move) return []; const v = here(), out = []; if (!v) return out;
    const put = (key, kind, at, label, extra) => { const dir = aimAt(pos, at).yaw; V.set(...at).project(camera); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H; out.push({ key, kind, label, dir, x, y, on: V.z < 1 && x > 20 && x < W - 20 && y > 74 && y < H - 78, off: Math.hypot(V.x, V.y), ...extra }); };
    for (const k of things()) if (k !== close) { const q = def.things[k]; put(k, 'thing', q.spot || q.view?.at || q.at, q.label); }
    if (!close) { for (const e of v.exits) { const [x, z, y = 0] = node(e.id).at, [a, b, c = 0] = node(v.at).at, l = Math.hypot(x - a, z - b), f = Math.min(1, 3.4 / l); put(e.id, 'go', e.shut && place.shutAt?.[e.id] || node(e.id).spot || [a + (x - a) * f, 0.95 + c + (y - c) * f, b + (z - b) * f], e.shut ? 'It is shut' : node(e.id).name, { shut: e.shut }); } if (def.out?.node === v.at) put('out', 'out', def.out.at, def.out.label); }
    return out;
  }
  const api = {
    get scene() { return scene; }, camera,
    /** Builds the place, the first time or when it is another one. main.js waits for this before it lifts the veil. */
    async prepare({ id: want }) { if (id === want) return; place?.dispose(); place = await (await PLACES[want]())({ THREE, art, quality, game }); id = want; scene = place.group; },
    enter() { const v = here(); def = v.def; active = true; close = move = null; over = v.at; pos.copy(stand(v.at)); yaw = rad(node(v.at).look); pitch = 0; exposure = renderer.toneMappingExposure; renderer.toneMappingExposure = place.exposure ?? 1.1; place.sync(v, true); pose(0); spots = hot(); },
    exit() { active = false; renderer.toneMappingExposure = exposure; },
    update(dt) {
      t += dt; dt = Math.min(dt, 0.1); if (!here()) return;
      if (!move && !close && input.move.y > 0.6 && !api.held) { const n = spots.filter((s) => s.on && s.kind !== 'thing').sort((a, b) => a.off - b.off)[0]; if (n) bus.emit('site:pick', n.key); } api.held = input.move.y > 0.6;
      if (input.pressed('interact') && !move) { const n = spots.filter((s) => s.on).sort((a, b) => a.off - b.off)[0]; if (n) bus.emit('site:pick', n.key); }
      pose(dt); place.update(dt, t, camera, pos); spots = hot();
    },
    resize(w, h) { W = w; H = h; camera.aspect = w / h; const wide = 2 * Math.atan(Math.tan(rad(27)) / camera.aspect) * 180 / Math.PI; camera.fov = Math.min(92, Math.max(58, wide)); camera.updateProjectionMatrix(); },
    hudInfo: () => ({ site: { spots, close, moving: !!move, act, left: side(-1).some((s) => !s.on), right: side(1).some((s) => !s.on), width: W } }),
    debug: { act, get pos() { return pos; }, get yaw() { return yaw; }, set yaw(v) { yaw = v; }, set pitch(v) { pitch = v; } },
  };
  return api;
}
