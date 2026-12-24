/**
 * A robot player for Albion Tides. It uses the real interface only: touches on the joystick (CDP touch events),
 * taps on visible buttons. Game state is read, never written (except where a scenario says so in its own code).
 * The clock is simulated: __game.step(1/30) in batches with the renderer switched off, plus estimated human
 * reading time (220 words a minute) and reaction time. UI timers of 250 ms or more run on the simulated clock.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let pw; for (const p of [process.env.PLAYWRIGHT, '/opt/node-tools/node_modules/playwright', 'playwright']) { try { if (p) { pw = require(p); break; } } catch { /* next */ } }
process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/opt/pw-browsers';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const WPM = 220, REACT = 0.9;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const words = (t) => (t.match(/\S+/g) || []).length;

/** Smallest binary-heap A* over a boolean grid. ok(i,j) -> cost multiplier or 0. */
export function astar(w, h, ok, s, g) {
  const N = w * h, dist = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), heap = [], K = (i, j) => j * w + i;
  const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  const H = (i, j) => Math.hypot(i - g[0], j - g[1]); dist[K(...s)] = 0; push(H(...s), K(...s));
  while (heap.length) {
    const [, k] = pop(), i = k % w, j = (k / w) | 0; if (i === g[0] && j === g[1]) { const out = []; for (let q = k; q >= 0; q = from[q]) out.push([q % w, (q / w) | 0]); return out.reverse(); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= w || y >= h) continue; const c = ok(x, y); if (!c) continue; const q = K(x, y), d = dist[k] + Math.hypot(a, b) * c; if (d < dist[q] - 1e-4) { dist[q] = d; from[q] = k; push(d + H(x, y), q); } }
  }
  return null;
}

export class Bot {
  constructor(o = {}) { this.o = { port: 8111, w: 390, h: 844, shots: '/tmp/shots', name: 'run', ...o }; this.t = 0; this.sim = 0; this.human = 0; this.log = []; this.fresh = []; this.seen = new Set(); this.shotN = 0; this.taps = 0; this.words = 0; this.errors = []; }
  async start({ save } = {}) {
    const url = `http://127.0.0.1:${this.o.port}`;
    if (!(await fetch(url).then((r) => r.ok).catch(() => false))) {
      this.srv = spawn('node', [path.join(ROOT, 'tools/serve.mjs')], { env: { ...process.env, PORT: String(this.o.port) }, stdio: 'ignore' });
      for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 100)); if (await fetch(url).then((r) => r.ok).catch(() => false)) break; }
    }
    fs.mkdirSync(this.o.shots, { recursive: true });
    this.browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    this.ctx = await this.browser.newContext({ viewport: { width: this.o.w, height: this.o.h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const p = this.page = await this.ctx.newPage();
    p.on('pageerror', (e) => this.errors.push(`pageerror ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) this.errors.push(m.text()); });
    await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    await p.addInitScript((seed) => {
      if (seed) { let a = seed >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      const real = window.setTimeout.bind(window), realClear = window.clearTimeout.bind(window), V = (window.__v = { now: 0, q: new Map(), id: 1e6, ev: [] });
      window.setTimeout = (fn, ms = 0, ...a) => { if (!(ms >= 250)) return real(fn, ms, ...a); const id = V.id++; V.q.set(id, { at: V.now + ms, fn: () => fn(...a) }); return id; };
      window.clearTimeout = (id) => { if (!V.q.delete(id)) realClear(id); };
      V.advance = (ms) => { V.now += ms; for (const [id, x] of [...V.q]) if (x.at <= V.now) { V.q.delete(id); x.fn(); } };
    }, this.o.seed || 0);
    if (save) await p.addInitScript((s) => { if (!localStorage.getItem('albion-tides-save')) localStorage.setItem('albion-tides-save', s); }, JSON.stringify(save));
    await p.goto(`${url}/?manual&q=low`); await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
    await p.evaluate(() => {
      const G = window.__game, R = G.ctx.renderer, V = window.__v; V.render = R.render.bind(R); V.draw = false; R.render = (s, c) => { if (V.draw) V.render(s, c); };
      for (const n of ['toast', 'discovery', 'levelup', 'gameover', 'sail', 'dock', 'shake']) G.ctx.bus.on(n, (d) => V.ev.push({ n, at: V.now, d: n === 'toast' ? d.text : n === 'discovery' ? d?.name || d?.sight?.name || '' : n === 'levelup' ? `${d.career} ${d.level}` : '' }));
      const box = document.querySelector('.hint'); new MutationObserver(() => { if (!box.hidden) V.ev.push({ n: 'hint', at: V.now, d: box.textContent }); }).observe(box, { attributes: true, childList: true });
      /** n frames; stops early when a sheet opens or the mode changes. */
      window.__run = (n, stop = true) => { const m = G.mode; let i = 0; for (; i < n; i++) { G.step(1 / 30); V.advance(1000 / 30); if (stop && (G.ui.paused || G.mode !== m || G.switching)) { i++; break; } } return i; };
      window.__look = () => {
        const s = G.game.state, m = G.mode, i = m === 'title' ? null : G.scenes[m]?.hudInfo(), dbg = m === 'sea' ? G.scenes.sea.debug : null, pr = document.querySelector('.prompt');
        return { mode: m, paused: G.ui.paused, sw: G.switching, ev: V.ev.splice(0), now: V.now, i: i && { x: i.x, z: i.z, heading: i.heading, speed: i.speed, sail: i.sail, windDir: i.windDir, windSpeed: i.windSpeed, weather: i.weather, region: i.region, battle: i.battle, reload: i.reload, reloadSides: i.reloadSides, targets: i.targets && JSON.parse(JSON.stringify(i.targets)) },
          prompt: pr && !pr.hidden ? pr.textContent : null, yaw: m === 'city' ? G.scenes.city.debug.cam.yaw : 0, gold: s.player.gold, fame: s.player.fame, xp: { ...s.player.xp }, lvl: { ...s.player.lvl }, day: s.day, hull: s.ship.hull, crew: s.ship.crew, food: s.ship.food, water: s.ship.water, fatigue: s.ship.fatigue, morale: s.ship.morale, cargo: s.ship.cargo.map((c) => ({ ...c })), found: Object.keys(s.discoveries), cls: s.ship.classId, advance: s.bank.advance, tracked: s.quests.tracked, stock: G.game.G.cargoValue(), known: Object.keys(s.known), step: s.story.step, quests: s.quests.active.map((q) => ({ title: q.title, type: q.type, ready: q.ready, target: q.target, points: q.points, guild: q.guild, sight: q.sight, have: q.have, id: q.id })), obj: G.game.objective(), fleet: dbg ? dbg.fleet.ships.filter((n) => !n.done && n.hull > 0).map((n) => ({ id: n.id, kind: n.kind, name: n.name, x: n.rt.x, z: n.rt.z, h: n.rt.heading, speed: n.rt.speed, d: n.rt.dist, hull: n.hull, max: n.maxHull, hostile: n.hostile, fought: n.fought, tier: n.tier, goods: (n.goods || []).length, haggled: n.haggled })) : [] };
      };
    });
    this.cdp = await this.ctx.newCDPSession(p); return this;
  }
  note(kind, text) { this.log.push({ t: Math.round(this.t), sim: Math.round(this.sim), kind, text }); if (!this.o.quiet) console.log(`${this.clock()} ${kind.padEnd(8)} ${text}`); }
  clock(t = this.t) { return `${String(Math.floor(t / 60)).padStart(2)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; }
  think(s) { this.t += s; this.human += s; }
  /** Something new on screen; used for the boredom measure. big = asks for a decision. */
  novel(big, what) { this.fresh.push({ t: this.t, sim: this.sim, big, what, mode: this.s?.mode }); }
  async run(sec, stop = true) {
    const n = await this.page.evaluate(([a, b]) => window.__run(a, b), [Math.max(1, Math.round(sec * 30)), stop]); this.t += n / 30; this.sim += n / 30; return this.look();
  }
  async look() {
    const s = this.s = await this.page.evaluate(() => window.__look());
    for (const e of s.ev) { if (e.n === 'shake') continue; if (e.n === 'toast' || e.n === 'hint') { this.note(e.n, /shore/.test(e.d) && s.i ? `${e.d} (${Math.round(s.i.x)},${Math.round(s.i.z)} sail ${s.i.sail} speed ${s.i.speed.toFixed(0)})` : e.d); if (s.mode === 'sea') this.novel(e.n === 'hint' ? 0 : /Storm|crippled|guns|strikes|Water for|Food for|dead ahead!|on the (starboard|port) bow|first to the marker|between the red/i.test(e.d) ? 1 : 0, e.d.slice(0, 40)); } else this.note(e.n, e.d); }
    if (s.mode === 'sea' && s.i) {
      const once = (k, big, w) => { if (!this.seen.has(k)) { this.seen.add(k); this.novel(big, w); } };
      if (s.prompt && s.prompt !== this.lastPrompt) this.novel(1, `prompt ${s.prompt}`); this.lastPrompt = s.prompt;
      for (const f of s.fleet) { if (f.d < 330) once(`n${f.id}`, f.hostile ? 1 : 0, `${f.kind} ${f.name} at ${Math.round(f.d)}`); }
      for (const q of s.i.targets || []) { const d = Math.hypot(q.x - s.i.x, q.z - s.i.z); if (['port', 'landing', 'fishing', 'sight'].includes(q.kind) && d < 330) once(`${this.voy}${q.kind}${q.id}`, q.kind === 'sight' ? 1 : 0, `${q.kind} ${q.name}`); }
      if (s.i.weather !== this.lastW) { if (this.lastW) this.novel(0, `weather ${s.i.weather}`); this.lastW = s.i.weather; }
    }
    return s;
  }
  async shot(name) {
    const f = path.join(this.o.shots, `${this.o.name}-${String(++this.shotN).padStart(2, '0')}-${name}.png`);
    await this.page.evaluate(() => { const G = window.__game, V = window.__v; V.draw = true; V.render(G.scenes[G.mode === 'title' ? 'city' : G.mode].scene, G.scenes[G.mode === 'title' ? 'city' : G.mode].camera); V.draw = false; });
    await this.page.evaluate(() => new Promise((r) => { const G = window.__game, V = window.__v, m = G.scenes[G.mode === 'title' ? 'city' : G.mode]; requestAnimationFrame(() => { V.render(m.scene, m.camera); requestAnimationFrame(r); }); }));
    await this.page.waitForTimeout(350); // let sheet animations finish
    await this.page.evaluate(() => { const G = window.__game, V = window.__v, m = G.scenes[G.mode === 'title' ? 'city' : G.mode]; V.render(m.scene, m.camera); });
    // the drawing buffer is not preserved: keep drawing while the picture is taken
    await this.page.evaluate(() => { const G = window.__game, V = window.__v, m = G.scenes[G.mode === 'title' ? 'city' : G.mode]; V.loop = true; const f = () => { if (!V.loop) return; V.render(m.scene, m.camera); requestAnimationFrame(f); }; f(); });
    await this.page.screenshot({ path: f, timeout: 60000 }).catch((e) => this.note('shot', `failed ${e.message.slice(0, 80)}`)); await this.page.evaluate(() => { window.__v.loop = false; }); return f;
  }

  // ---- touch -----------------------------------------------------------------
  async touch(type, x, y) { await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 }] }); }
  /** Stick deflection -1..1, y up. The thumb rests at the drawn position of the joystick zone. */
  async stick(x, y) {
    if (!this.pad) { const r = await this.page.evaluate(() => { const b = document.querySelector('.stickzone').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }); this.pad = { x: r.x + Math.min(95, r.w * 0.5), y: r.y + r.h - 95 }; }
    if (!this.down) { await this.touch('touchStart', this.pad.x, this.pad.y); this.down = true; }
    await this.touch('touchMove', this.pad.x + x * 46, this.pad.y - y * 46);
  }
  /** The thumb rests a moment before it leaves: Chromium swallows a click that follows a flicked drag within about half a second. */
  async lift() { if (this.down) { await this.touch('touchMove', this.pad.x, this.pad.y); await this.page.waitForTimeout(220); await this.touch('touchEnd'); this.down = false; } this.pad = null; }
  /** Taps an element the way a thumb would: it must be visible, on screen and not covered. */
  async tap(sel, { quick } = {}) {
    if (this.down && !quick) await this.lift();
    const l = typeof sel === 'string' ? this.page.locator(sel).first() : sel;
    await l.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {});
    const b = await l.boundingBox({ timeout: 3000 }).catch(() => null); if (!b) throw new Error(`no box for ${sel}`);
    const x = b.x + b.width / 2, y = b.y + b.height / 2, hit = await l.evaluate((e, q) => { const o = document.elementFromPoint(q.x, q.y); return e.contains(o) || (o ? `${o.tagName}.${o.className?.baseVal ?? o.className}` : 'nothing'); }, { x, y });
    if (hit !== true) this.note('COVERED', `${sel} is covered by ${hit}`);
    if (quick && this.down) { // a second finger while the thumb stays on the stick
      const a = { x: this.pad.x, y: this.pad.y, id: 1 }; await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a, { x, y, id: 2 }] }); await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x, y, id: 2 }] });
    } else await this.page.touchscreen.tap(x, y);
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r()))); await this.page.waitForTimeout(25);
    this.taps++; return true;
  }
  sheet() { return this.page.evaluate(() => { const s = [...document.querySelectorAll('.sheet-wrap')].pop(); if (!s) return null; const e = s.querySelector('.sheet'), b = e.querySelector('.sheet-body'); return { cls: e.className, title: e.querySelector('h2')?.textContent || '', text: e.innerText, over: b ? b.scrollHeight - b.clientHeight : 0, buttons: [...e.querySelectorAll('button:not(:disabled)')].map((q) => ({ t: q.innerText.replace(/\s+/g, ' ').trim(), k: q.dataset.k })) }; }); }
  /** Charges reading time for a sheet the player has not seen before. */
  read(sh, share = 1) { const k = sh.title + sh.text.slice(0, 160); let w = 0; if (!this.seen.has(k)) { this.seen.add(k); w = Math.round(words(sh.text) * share); this.words += w; this.think(w / WPM * 60); } this.think(REACT); return w; }
  /** The buttons under a rolling die show when it has come to rest. */
  async rest() { await this.page.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet')].pop(); return !s?.classList.contains('rollsheet') || s.classList.contains('landed'); }, null, { timeout: 5000 }).catch(() => {}); }
  async press(k) { await this.page.waitForTimeout(380); /* sheets ignore new buttons for a third of a second */ await this.rest(); try { await this.tap(`.sheet-wrap:last-child [data-k="${k}"]`); } catch (e) { this.note('NOTAP', `${k} on "${(await this.sheet())?.title}" ${(await this.sheet())?.buttons.map((x) => x.k)}`); } await this.settle(); }
  async settle() { for (let i = 0; i < 300; i++) { const s = await this.look(); if (!s.sw) return s; await this.page.waitForTimeout(100); } throw new Error('scene never switched'); }

  /** Clears every waiting sheet with pick(sheet) -> data-k of the button, default: the main one. */
  async sheets(pick) {
    for (let n = 0; n < 40; n++) {
      const sh = await this.sheet(); if (!sh) return;
      const w = this.read(sh); let k = await pick?.(sh); if (k === false) return;
      const top = await this.sheet(); if (!top) return; if (top.title !== sh.title) { if (++n > 38) return; continue; } // the visit opened another sheet
      if (!k) k = sh.buttons.find((b) => ['go', 'leave', 'c0'].includes(b.k))?.k || sh.buttons.find((b) => /^c\d/.test(b.k))?.k || 'x';
      this.note('sheet', `${sh.cls.replace('sheet', '').trim()} | ${sh.title} | ${w} words${sh.over > 4 ? `, scrolls ${sh.over}px` : ''} -> ${sh.buttons.find((b) => b.k === k)?.t || k}`); this.novel(1, `sheet ${sh.title}`);
      await this.press(k);
      if (!(await this.sheet())) await this.run(0.4);
    }
  }

  // ---- on foot -----------------------------------------------------------------
  async cityGrid() {
    if (this.cg) return this.cg;
    const g = await this.page.evaluate(() => { const h = window.__game.scenes.city.debug.hit, o = []; for (let z = -110; z <= 100; z++) for (let x = -140; x <= 140; x++) o.push(h.blocked(x, z, 0.55) ? 0 : h.blocked(x, z, 1.4) ? 1 : 2); return o; });
    return (this.cg = { w: 281, h: 211, ok: (i, j) => [0, 3, 1][g[j * 281 + i]] });
  }
  /** Walks to a door. naive = head straight for the marker as a new player does. */
  async walkTo(id, { naive = false, limit = 120, every } = {}) {
    const g = await this.cityGrid(), d = await this.page.evaluate((q) => { const o = window.__game.scenes.city.debug.doors[q]; return { x: o.x, z: o.z }; }, id);
    await this.look(); const t0 = this.sim; let s = this.s, pathN = null, k = 0, stuck = 0, stuckAll = 0, last = null;
    const label = await this.page.evaluate(() => 0);
    if (!naive) { const free = (x, z) => { x = Math.round(x) + 140; z = Math.round(z) + 110; for (let r = 0; r < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (g.ok(x + a, z + b)) return [x + a, z + b]; return [x, z]; }; const p = astar(g.w, g.h, g.ok, free(s.i.x, s.i.z), free(d.x, d.z)); if (!p) throw new Error(`no way to ${id}`); pathN = p.map(([i, j]) => ({ x: i - 140, z: j - 110 })); pathN.push(d); }
    let len = 0, px = s.i.x, pz = s.i.z;
    while (this.sim - t0 < limit) {
      s = this.s; if (s.paused) { await this.lift(); await this.sheets(); s = this.s; }
      const dd = Math.hypot(d.x - s.i.x, d.z - s.i.z); if (dd < 1.5) break;
      let to = d; if (pathN) { while (k < pathN.length - 1 && Math.hypot(pathN[k].x - s.i.x, pathN[k].z - s.i.z) < 2.6) k++; to = pathN[k]; }
      const a = Math.atan2(to.x - s.i.x, to.z - s.i.z), yaw = s.yaw, dx = Math.sin(a), dz = Math.cos(a), fx = -Math.sin(yaw), fz = -Math.cos(yaw); // world direction -> stick
      const y = dx * fx + dz * fz, x = -dx * fz + dz * fx, m = dd < 4 ? 0.7 : 1; await this.stick(x * m, y * m);
      s = await this.run(0.2, true); const mv = Math.hypot(s.i.x - px, s.i.z - pz); len += mv; px = s.i.x; pz = s.i.z; if (mv < 0.25) { stuck++; stuckAll++; } else stuck = 0;
      if (stuck > 12 && naive) break; if (every) await every(s);
    }
    await this.lift(); await this.run(0.3); const ok = Math.hypot(d.x - this.s.i.x, d.z - this.s.i.z) < 2.4;
    this.note('walk', `${id}: ${(this.sim - t0).toFixed(0)}s, ${len.toFixed(0)} m, ${ok ? 'arrived' : `NOT THERE, ${Math.hypot(d.x - this.s.i.x, d.z - this.s.i.z).toFixed(0)} m short`}${stuckAll ? `, blocked ${(stuckAll * 0.2).toFixed(1)}s` : ''}, prompt ${this.s.prompt}`); return ok;
  }
  async enter(id) { if (!(await this.walkTo(id))) throw new Error(`cannot reach ${id}`); this.think(REACT); if (!/Enter/.test(this.s.prompt || '')) this.note('PROMPT', `at the door of ${id} the prompt is "${this.s.prompt}"`); await this.tap('.prompt'); await this.run(0.1); if (!this.s.paused) { this.note('MISSED', `tap on ${id} did nothing`); await this.page.waitForTimeout(900); this.think(1.5); await this.tap('.prompt'); await this.run(0.1); } }

  // ---- at sea ------------------------------------------------------------------
  async seaMap() {
    if (this.sm) return this.sm;
    const c = await import('../../js/world/coast.js'); await c.loadCoast(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/coast-europe.json')))); const { toWorld, BOUNDS } = await import('../../js/core/geo.js'), a = toWorld(BOUNDS.west, BOUNDS.north), b = toWorld(BOUNDS.east, BOUNDS.south), cell = 6, x0 = a.x, z0 = a.z, w = Math.floor((b.x - a.x) / cell), h = Math.floor((b.z - a.z) / cell);
    const st = 2, W = Math.floor(w / st), H = Math.floor(h / st), v = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = c.shoreDist(x0 + i * st * cell, z0 + j * st * cell); v[j * W + i] = d < 6 ? 0 : d < 11 ? 9 : d < 16 ? 5 : d < 26 ? 2 : 1; }
    return (this.sm = { W, H, x0, z0, c: cell * st, ok: (i, j) => v[j * W + i], shore: c.shoreDist, clear: c.clearWater });
  }
  async route(tx, tz) {
    const m = await this.seaMap(), F = (x, z) => { const i = Math.round((x - m.x0) / m.c), j = Math.round((z - m.z0) / m.c); for (let r = 0; r < 14; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (m.ok(i + a, j + b)) return [i + a, j + b]; return [i, j]; };
    const p = astar(m.W, m.H, m.ok, F(this.s.i.x, this.s.i.z), F(tx, tz)); return p?.map(([i, j]) => ({ x: m.x0 + i * m.c, z: m.z0 + j * m.c })) || null;
  }
  async setSail(n) { for (let i = 0; i < 5 && this.s.i.sail !== n; i++) { await this.tap(this.s.i.sail < n ? 'button[aria-label="More sail"]' : 'button[aria-label="Less sail"]', { quick: true }); await this.run(0.25); if (this.s.paused) return; } }
  async helm(heading) { const e = wrap(heading - this.s.i.heading); await this.stick(Math.abs(e) < 0.05 ? 0 : Math.max(-0.95, Math.min(0.95, e * 1.9)), 0); }
  /**
   * Sails to a point along open water. on(s) runs every half second: return 'stop' to end the leg, 'again' to re-plan.
   */
  async sailTo(x, z, { r = 25, on, limit = 900, sail = 4 } = {}) {
    let p = await this.route(x, z), k = 0; const t0 = this.sim; if (!p) { this.note('route', 'none'); return 'none'; }
    if (this.s.i.sail < sail) await this.setSail(sail);
    while (this.sim - t0 < limit) {
      const s = this.s; if (s.mode !== 'sea') return 'left';
      if (s.paused) return 'sheet';
      if (Math.hypot(x - s.i.x, z - s.i.z) < r) return 'there';
      const what = await on?.(s); if (what === 'again') { p = await this.route(x, z); k = 0; continue; } if (what) return what;
      while (k < p.length - 1 && (Math.hypot(p[k].x - s.i.x, p[k].z - s.i.z) < 24 || (k < p.length - 2 && Math.hypot(p[k + 1].x - s.i.x, p[k + 1].z - s.i.z) < Math.hypot(p[k].x - s.i.x, p[k].z - s.i.z)))) k++;
      let to = p[k]; const m = this.sm; for (let q = Math.min(p.length - 1, k + 14); q > k; q--) if (m.clear(s.i.x, s.i.z, p[q].x, p[q].z, Math.max(5, Math.min(13, m.shore(s.i.x, s.i.z) - 1)))) { to = p[q]; break; }
      await this.helm(Math.atan2(to.x - s.i.x, -(to.z - s.i.z))); await this.run(0.4);
      if (this.sim - (this.mark?.t ?? -99) > 40) { const q = this.s.i, m0 = this.mark; if (m0 && this.sim - m0.t < 60 && q && Math.hypot(q.x - m0.x, q.z - m0.z) < 6) { this.note('STUCK', `(${q.x.toFixed(0)},${q.z.toFixed(0)}) heading ${q.heading.toFixed(2)} wants (${to.x.toFixed(0)},${to.z.toFixed(0)}), speed ${q.speed.toFixed(2)}, sail ${q.sail}, wind to ${q.windDir.toFixed(2)}, crew ${this.s.crew}, shore ${m.shore(q.x, q.z).toFixed(1)}`); if (!this.stuckShot) { this.stuckShot = 1; await this.shot('stuck'); } } this.mark = { t: this.sim, x: q?.x, z: q?.z }; }
    }
    return 'late';
  }
  /** Gaps with nothing new on screen at sea, in simulated seconds. */
  gaps(big, from = 0) { const f = this.fresh.filter((e) => (e.mode === 'sea') && (!big || e.big) && e.sim >= from); const out = []; for (let i = 1; i < f.length; i++) out.push({ gap: f[i].sim - f[i - 1].sim, at: f[i - 1].t, after: f[i - 1].what, then: f[i].what }); return out.sort((a, b) => b.gap - a.gap); }
  async stop() { await this.browser?.close(); this.srv?.kill(); }
}
