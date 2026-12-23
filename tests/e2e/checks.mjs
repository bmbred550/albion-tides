/**
 * Checks of single situations in a real browser: reloads, double taps, blocked storage, two fingers, keyboard and mouse.
 *   node tests/e2e/checks.mjs [--port=8111] [--only=name] [--part=1/3] [--shots=/tmp/checks]
 * Each check gets a fresh page. Prints PASS or FAIL and ends with code 1 when something failed.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { rig } from '../helpers.mjs';
import { toWorld } from '../../js/core/geo.js';
const A = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v = '1']) => [k, v]));
const require = createRequire(import.meta.url); let pw; for (const p of [process.env.PLAYWRIGHT, '/opt/node-tools/node_modules/playwright', 'playwright']) { try { if (p) { pw = require(p); break; } } catch { /* next */ } }
process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/opt/pw-browsers';
const URL0 = `http://127.0.0.1:${A.port || 8111}/`, SHOTS = A.shots || '/tmp/checks'; fs.mkdirSync(SHOTS, { recursive: true });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SAVE = 'albion-tides-save', out = [];

/** A saved game made with the real rules, changed by fn. */
const save = (fn, mode = 'city') => { const t = rig(5), s = t.game.state; s.captain.past = 'fisher'; t.game.openBuilding('harbour'); t.drain(); fn?.(t, s); t.drain(); t.panels.length = 0; s.pending = s.keep || []; delete s.keep; s.mode = mode; s.flags.hints = Object.fromEntries(['walk', 'goal', 'enter', 'town', 'upgrades', 'steer', 'windy', 'ring', 'halfsail', 'spyglass', 'hail', 'pirate', 'homeward'].map((k) => [k, 1])); return s; };
const atSea = (lon, lat, fn) => save((t, s) => { s.story.step = 3; s.discoveries = { dover: 1, tilbury: 1 }; s.reported = { dover: true, tilbury: true }; Object.assign(s.pos, toWorld(lon, lat)); s.ship.food = s.ship.water = 9; s.player.gold = 200; fn?.(s, t); }, 'sea');
async function open({ w = 390, h = 844, touch = true, state, raw, q = 'low', init, start = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort()); if (init) await page.addInitScript(init);
  if (state || raw) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [SAVE, raw || JSON.stringify(state)]);
  const p = { page, ctx, errors, cdp: await ctx.newCDPSession(page),
    async load() { await page.goto(`${URL0}?manual&q=${q}`); await page.waitForFunction(() => window.__game, null, { timeout: 90000 }); await page.evaluate(() => { window.__pirate = (x, z) => Object.assign(window.__game.game.spawnNpc(Math.random, { x, z }), { kind: 'pirate', cls: 'balinger', name: 'Test Rogue', flag: 'black', hostile: true, mood: 'angry', tier: 1, guns: 4, crew: 9, maxCrew: 9, hull: 60, maxHull: 60, villain: null }); }); if (start && (state || raw)) { await page.click('.t-item.main'); await p.settle(); await p.step(0.5); } },
    settle: () => page.waitForFunction(() => window.__game.mode !== 'title' && !window.__game.switching, null, { timeout: 60000 }),
    step: (sec, stop = true) => page.evaluate(([n, s]) => { const G = window.__game, R = G.ctx.renderer, r = R.render; R.render = () => {}; for (let i = 0; i < n; i++) { if (s && G.ui.paused) break; G.step(1 / 30); } R.render = r; G.step(1 / 30); }, [Math.round(sec * 30), stop]),
    sheet: () => page.evaluate(() => { const e = [...document.querySelectorAll('.sheet')].pop(); return e ? { title: e.querySelector('h2')?.textContent || '', text: e.innerText, cls: e.className, n: document.querySelectorAll('.sheet').length } : null; }),
    st: (fn, arg) => page.evaluate(fn, arg), wait: (ms) => page.waitForTimeout(ms), shot: (n) => page.screenshot({ path: `${SHOTS}/${n}.png` }),
    key: async (k) => { await page.keyboard.press(k); await p.wait(40); }, reload: async () => { await p.load(); } };
  await p.load(); return p;
}
const ok = (v, why) => { if (!v) throw new Error(why); };
let nth = 0; const [part, parts] = (A.part || '1/1').split('/').map(Number);
async function check(name, fn) { if (A.only && !name.includes(A.only) || nth++ % parts !== part - 1) return; let p; try { await fn(async (o) => (p = await open(o))); if (p?.errors.length) throw new Error(`console: ${p.errors[0]}`); console.log(`PASS ${name}`); out.push(1); } catch (e) { console.log(`FAIL ${name}: ${e.message.split('\n')[0]}`); await p?.shot(`fail-${name.replace(/\W+/g, '-')}`).catch(() => {}); out.push(0); } await p?.ctx.close(); }
const press = async (p, sel) => { await p.wait(400); await p.page.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet')].pop(); return !s?.classList.contains('rollsheet') || s.classList.contains('landed'); }); await p.page.click(sel); await p.wait(60); };

await check('London on the chart takes the ship home', async (go) => {
  const p = await go({ state: atSea(1.2, 51.5) }); await p.st(() => window.__game.ui.openMap()); await p.wait(500);
  const at = await p.st(() => { const c = document.querySelector('.chart canvas'), r = c.getBoundingClientRect(), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; for (let y = 4; y < c.height; y++) for (let x = 4; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i] === 181 && d[i + 1] === 53 && d[i + 2] === 28 && d[i + 5 * 4] === 181 && d[i + (c.width * 3) * 4] === 181) return [r.x + (x + 3) / c.width * r.width, r.y + (y + 3) / c.height * r.height]; } return null; });
  ok(at, 'London is not on the chart'); await p.page.touchscreen.tap(...at); await p.wait(200); ok(/helmsman/.test((await p.sheet()).text), 'tapping London does nothing'); await p.shot('london-tapped');
  await press(p, '[data-k="home"]'); await p.step(1); ok(await p.st(() => !!window.__game.scenes.sea.hudInfo().helm), 'nobody at the wheel');
  for (let i = 0; i < 30 && await p.st(() => window.__game.mode === 'sea' && !window.__game.switching); i++) { await p.step(5, false); await p.st(() => { const G = window.__game; if (G.mode === 'sea' && !G.switching) { G.ui.closeAll(); G.scenes.sea.debug.fleet.clear(); if (!G.scenes.sea.hudInfo().helm) G.ctx.bus.emit('course', { to: 'london' }); } }); }
  await p.page.waitForFunction(() => window.__game.mode === 'city' && !window.__game.switching, null, { timeout: 60000 });
});
await check('the stick takes the wheel back', async (go) => { const p = await go({ state: atSea(1.45, 51.05) }); await p.st(() => window.__game.ctx.bus.emit('course', { to: 'london' })); await p.step(1); await p.st(() => window.__game.ctx.input.setStick(1, 0)); await p.step(0.3); ok(!(await p.st(() => window.__game.scenes.sea.hudInfo().helm)), 'still steering'); });
await check('the corner map changes with the place, and shows the way', async (go) => {
  let p = await go({ state: atSea(1.45, 51.05) }); await p.page.tap('.rosebox'); await p.wait(300); ok((await p.sheet())?.title === 'These Waters', 'no sea map'); await p.ctx.close();
  p = await go({ state: save((t, s) => { s.story.step = 4; }) }); await p.page.tap('.rosebox'); await p.wait(400); ok((await p.sheet())?.title === 'London', 'no city map'); await p.st(() => { window.__game.ui.closeAll(); window.__game.ctx.bus.emit('way', { id: 'library' }); }); await p.step(1); ok(await p.st(() => { const c = window.__game.scenes.city.debug; return c.goal?.x === c.doors.library.x; }), 'no way shown');
});
await check('clock, calendar and nature notes open', async (go) => {
  const p = await go({ state: save((t, s) => { s.story.step = 4; }) }); await p.page.tap('.clock'); await p.wait(300); ok(/April 1588/.test((await p.sheet())?.text), 'no calendar'); await press(p, '[data-k="next"]'); ok(/Basking Shark/.test((await p.sheet()).text), 'May has no shark'); await press(p, '[data-k="notes"]'); ok(/of 10 seen/.test((await p.sheet())?.text), 'no nature notes');
  await p.st(() => window.__game.ui.closeAll()); const d = await p.st(() => window.__game.game.state.day); await p.step(6); ok(await p.st(() => window.__game.game.state.day) > d + 0.01, 'the city clock stands still');
});
await check('a creature in season is found with the spyglass, and not out of season', async (go) => {
  const p = await go({ state: atSea(1.3, 51.6, (s) => { s.captain.skills.eyes = 6; }) }); const near = (day) => p.st((n) => { const G = window.__game, d = G.scenes.sea.debug; G.game.state.day = n; d.teleportGeo(-0.15, 54.62); d.fleet.clear(); const o = d.wild.list.find((e) => e.s.id === 'minke'); if (o) { d.teleport(o.x + 40, o.z + 20, 0); } return !!o; }, day);
  ok(!(await near(20.4)), 'a whale in April'); ok(await near(140.4), 'no whale in August'); await p.step(0.5); await p.st(() => window.__game.ctx.input.press('spyglass')); await p.step(3.5); ok(/Minke Whale/.test((await p.sheet())?.text), 'not found'); await p.shot('minke');
});
await check('towed home, reload: can be hit again', async (go) => {
  const p = await go({ state: atSea(1.45, 51.6) }); await p.st(() => window.__game.game.playerHit({ damage: 1e4 })); await p.step(0.2, false); ok(/Towed home/.test((await p.sheet())?.title), 'no towed panel'); await p.st(() => window.__game.game.save());
  await p.reload(); const s = await p.sheet(); ok(/Home/.test(s?.title), `after reload: ${s?.title}`); ok(await p.st(() => window.__game.mode === 'city' && !window.__game.game.state.flags.towed), 'still towed');
  const hull = await p.st(() => { const g = window.__game.game; g.state.mode = 'sea'; const h = g.state.ship.hull; g.playerHit({ damage: 5 }); return [h, g.state.ship.hull]; }); ok(hull[1] < hull[0], 'invulnerable');
});
await check('captured ship, reload: prize and credit stay', async (go) => {
  const p = await go({ state: atSea(1.3, 50.85, (s) => { s.quests.active = [{ id: 'q9', type: 'hunt', title: 'Hunt', region: 'dover', guild: 'admiralty', text: 'x', count: 1, have: 0, tier: 1, target: { lon: 1.3, lat: 50.85 }, reward: { gold: 90, fame: 1, xp: ['battle', 1] } }]; }) });
  await p.st(() => { const g = window.__game.game; const n = window.__pirate(3300, 1800); n.gold = 77; n.region = 'dover'; g.battleStart(n); g.battleEnd({ npc: n, result: 'captured' }); g.save(); });
  await p.reload(); const s = await p.sheet(); ok(/is yours/.test(s?.title), `after reload: ${s?.title}`); const g0 = await p.st(() => window.__game.game.state.player.gold); ok(await p.st(() => window.__game.game.state.quests.active[0].ready), 'no credit'); await press(p, '[data-k="c0"]'); ok(await p.st(() => window.__game.game.state.player.gold) >= g0 + 77, 'no prize');
});
await check('E on a one-button sheet does not act twice', async (go) => {
  const p = await go({ touch: false, w: 1280, h: 720, state: atSea(1.3, 50.85) }); await p.st(() => { window.__n = 0; const run = () => { window.__n++; }; const one = (t) => window.__game.ctx.bus.emit('panel', { type: 'event', icon: 'fish', title: t, text: 't', choices: [{ label: 'Go on', cancel: true, run }] }); one('A'); one('B'); });
  await p.wait(400); await p.page.keyboard.down('e'); await p.wait(30); await p.page.keyboard.up('e'); await p.wait(60); ok(await p.st(() => window.__n) === 1, 'ran twice'); ok((await p.sheet())?.title === 'B', 'second sheet gone'); await p.wait(400); await p.key('e'); await p.step(0.2, false); ok(!(await p.sheet()), 'E reopened something'); ok(await p.st(() => window.__n) === 2, 'E dead');
});
await check('a double tap does not skip a confirmation, and giving up asks', async (go) => {
  const p = await go({ state: save((t, s) => { s.story.step = 4; s.quests.active = [{ id: 'q9', type: 'hunt', title: 'Hunt', region: 'dover', guild: 'admiralty', text: 'x', count: 1, have: 0, tier: 1, target: { lon: 1.3, lat: 50.85 }, reward: { gold: 90, fame: 1, xp: ['battle', 1] } }]; }) });
  await p.st(() => window.__game.ui.show({ type: 'building', id: 'admiralty' })); await p.wait(400); const b = p.page.locator('button', { hasText: /Give up/ }).first(); ok(await b.count(), 'no Give up button'); const r = await b.boundingBox(); await p.page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.wait(100);
  ok(await p.st(() => window.__game.game.state.quests.active.length) === 1, 'dropped by a double tap'); await p.shot('give-up');
});
await check('sight perks lengthen the spyglass', async (go) => { const p = await go({ state: atSea(1.3, 50.85) }); const r = await p.st(() => { const g = window.__game.game, a = g.sightRange(); g.state.player.lvl.adventure = 2; return [a, g.sightRange()]; }); ok(r[1] > r[0], r.join()); });
await check('reward toasts can be seen after a panel', async (go) => { const p = await go({ state: atSea(1.3, 50.85) }); await p.st(() => { window.__game.ctx.bus.emit('panel', { type: 'event', icon: 'fish', title: 'A', text: 't', choices: [{ label: 'Go on', cancel: true, run: () => window.__game.ctx.bus.emit('toast', { text: 'Reward of nine crowns', kind: 'good' }) }] }); }); await press(p, '[data-k="c0"]'); await p.wait(200); ok(await p.page.locator('.toasts .toast', { hasText: 'Reward of nine' }).isVisible(), 'not visible'); });
await check('story goes on when its sights were found early', async (go) => {
  const p = await go({ state: save((t, s) => { s.story.step = 2; for (const id of ['halcyon', 'lizard']) { t.game.discoverAt(id); t.drain(); } }) }); const seen = [];
  await p.st(() => { const g = window.__game.game; g.discoverAt('dover'); }); for (let i = 0; i < 12; i++) { const s = await p.sheet(); if (!s) break; seen.push(s.title); await p.wait(400); await p.key('Escape'); await p.step(0.1, false); }
  ok(await p.st(() => window.__game.game.state.story.step) === 3, `step ${await p.st(() => window.__game.game.state.story.step)} ${seen}`);
  await p.st(() => { const g = window.__game.game, s = g.state; s.story.step = 6; s.flags.beat_pike = true; g.G.storyEvent('check', {}); }); const t2 = []; for (let i = 0; i < 12; i++) { const s = await p.sheet(); if (!s) break; t2.push(s.title); await p.wait(400); await p.key('Escape'); await p.step(0.1, false); }
  ok(t2.some((t) => /page/i.test(t)) && t2.some((t) => /chest/i.test(t)), `panels: ${t2}`); ok(await p.st(() => window.__game.game.state.story.step) === 8, 'stuck');
});
for (const [w, h] of [[844, 390], [360, 640]]) await check(`refused departure explains itself at ${w}x${h}`, async (go) => {
  const p = await go({ w, h, state: save((t, s) => { s.story.step = 4; s.ship.crew = 1; s.player.gold = 5; }) }); await p.st(() => window.__game.ui.show({ type: 'building', id: 'harbour' })); await p.wait(400); const r = await p.page.locator('.reasons').boundingBox(); ok(r && r.y >= 0 && r.y + Math.min(r.height, 60) <= h, `reasons at ${JSON.stringify(r)}`); await p.shot(`refused-${w}`);
  ok(await p.page.locator('[data-k="sail"]').isDisabled(), 'the button still works');
});
await check('blocked storage warns', async (go) => { const p = await go({ init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); } }); ok(/will not let the game save/.test(await p.page.locator('.title').innerText()), 'no warning'); await p.shot('blocked'); });
await check('damaged save is announced', async (go) => { const p = await go({ start: false, raw: '{"v":2,"player":{"na' }); ok(/damaged/.test(await p.page.locator('.title').innerText()), 'no warning'); });
for (const [w, h] of [[390, 844], [844, 390]]) await check(`prompt answers a second finger at ${w}x${h}`, async (go) => {
  const p = await go({ w, h, state: save((t, s) => { s.story.step = 4; }) }); await p.st(() => { const c = window.__game.scenes.city, d = c.debug.doors.tavern; c.debug.teleport ? c.debug.teleport(d.x, d.z) : 0; }); await p.step(0.5); const pr = p.page.locator('.prompt'); ok(await pr.isVisible(), 'no prompt'); const r = await pr.boundingBox(), z = await p.page.locator('.stickzone').boundingBox(), a = { x: z.x + 70, y: z.y + z.height - 80, id: 1 }, b = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 2 };
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] }); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a, b] }); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [a] }); await p.wait(50); await p.step(0.1); ok(await p.sheet(), 'nothing opened');
});
await check('reload in the middle of a diversion and of a race', async (go) => {
  const p = await go({ state: atSea(1.5, 51.6) }); await p.st(() => { const g = window.__game.game; g.openDiversion({ id: 'pig' }); g.save(); }); await p.reload(); ok(/pig/i.test((await p.sheet())?.title), 'the choice is lost'); await press(p, '[data-k="c0"]'); await press(p, '[data-k="c0"]');
  await p.st(() => { const G = window.__game; G.scenes.sea.debug.fun.place({ id: 'widow', kind: 'race', label: 'x' }); G.scenes.sea.debug.fun.open(); }); await p.wait(100); ok(/Widow/.test((await p.sheet())?.title), 'no challenge'); await press(p, '[data-k="c1"]'); await p.step(1); ok(await p.st(() => !!window.__game.scenes.sea.debug.fun.race), 'no race'); await p.shot('race');
  const x0 = await p.st(() => { window.__game.game.save(); return window.__game.game.state.player.xp.adventure; }); await p.reload(); await p.step(3); ok(await p.st(() => window.__game.mode === 'sea' && !window.__game.ui.paused), 'stuck after the race'); ok(await p.st(() => window.__game.game.state.player.xp.adventure) === x0, 'experience from nowhere');
});
await check('a race without room gives nothing', async (go) => { const p = await go({ state: atSea(0.45, 51.49) }); const r = await p.st(() => { const G = window.__game, f = G.scenes.sea.debug.fun, x = G.game.state.player.xp.adventure; f.place({ id: 'widow', kind: 'race', label: 'x' }); if (!f.cur) return 'no place'; f.open(); return x; }); if (r === 'no place') return; await press(p, '[data-k="c1"]'); await p.step(4); ok(await p.st(() => window.__game.game.state.player.xp.adventure) - r <= 14, 'paid again and again'); });
await check('a paid pirate leaves for good', async (go) => {
  const p = await go({ state: atSea(1.55, 51.62) }); const r = await p.st(() => { const G = window.__game, F = G.scenes.sea.debug.fleet, pl = G.scenes.sea.debug.player; const n = window.__pirate(pl.x, pl.z); window.__p = n; F.add(n, pl.x + 60, pl.z - 40, 0); return n.kind; }); ok(r === 'pirate', 'no pirate'); await p.step(4); ok(/guns/.test((await p.sheet())?.text || ''), 'no challenge'); await press(p, '[data-k="c1"]'); await p.step(20); const s = await p.st(() => [window.__p.hostile, window.__p.mood, window.__p.rt.dist]); ok(!s[0] && s[1] === 'paid' && s[2] > 60, s.join()); ok(!(await p.sheet()), 'he is back');
});
await check('aground: no talk of enemies', async (go) => { const p = await go({ state: atSea(1.3, 50.85) }); await p.st(() => window.__game.game.groundHull(1e4)); await p.step(0.1, false); const s = await p.sheet(); ok(/Towed/.test(s?.title) && !/enem/i.test(s.text), s?.text); });
await check('the bridge never holds a ship', async (go) => { const p = await go({ state: atSea(0.06, 51.5) }); const r = await p.st(() => { const G = window.__game, d = G.scenes.sea.debug, pl = d.player; pl.x = 1012; pl.z = 1124; pl.heading = 3.8; pl.sail = 4; pl.speed = 1; const o = G.ctx.input; for (let i = 0; i < 300; i++) { o.setStick(-0.95, 0); if (Math.sin(pl.heading) > 0.8) o.setStick(0, 0); G.step(1 / 30); } return [pl.x, pl.heading]; }); ok(r[0] > 1030, `x ${r[0]} heading ${r[1]}`); });
await check('keyboard and mouse', async (go) => {
  const p = await go({ touch: false, w: 1280, h: 720, state: atSea(1.5, 51.6) }), v = () => p.st(() => { const G = window.__game, d = G.scenes.sea.debug; return { sail: d.player.sail, h: d.player.heading, yaw: d.cam.yaw, dist: d.cam.dist, r: d.player.reload.join() }; }); let a = await v();
  await p.key('r'); await p.step(0.1); await p.key('r'); await p.step(0.1); let b = await v(); ok(b.sail === a.sail + 2 || b.sail === 4, `R: ${a.sail} ${b.sail}`); await p.key('q'); await p.step(0.1); ok((await v()).sail < b.sail, 'Q'); await p.page.keyboard.down('d'); await p.step(1.5); await p.page.keyboard.up('d'); ok(Math.abs((await v()).h - b.h) > 0.1, 'D does not steer');
  await p.page.mouse.move(640, 300); await p.page.mouse.down(); await p.page.mouse.move(800, 320, { steps: 5 }); await p.step(0.2); await p.page.mouse.up(); ok(Math.abs((await v()).yaw - b.yaw) > 0.1, 'drag does not orbit'); a = await v(); await p.page.mouse.wheel(0, 600); await p.wait(80); await p.step(0.4); ok((await v()).dist > a.dist, 'wheel does not zoom'); await p.key('Space'); await p.step(0.1); ok((await v()).r !== a.r, 'Space does not fire');
  for (const [k, t] of [['m', /Seas of England/], ['j', /Journal/], ['i', /Griselda/]]) { await p.key(k); await p.step(0.1, false); ok(t.test((await p.sheet())?.title || ''), `${k}: ${(await p.sheet())?.title}`); await p.wait(300); await p.key('Escape'); await p.step(0.1, false); ok(!(await p.sheet()), `Esc after ${k}`); }
  await p.key('f'); await p.step(1); await p.key('Escape'); await p.step(0.1, false); ok(await p.sheet(), 'Esc opens no menu'); await p.shot('desktop-menu');
});
await check('keyboard alone: from the title to the sea', async (go) => {
  const p = await go({ touch: false, w: 1280, h: 720 }); await p.key('Tab'); await p.key('Enter'); await p.wait(400); const f = await p.sheet(); ok(/new voyage/i.test(f?.title), `title ${f?.title}`); await p.page.focus('[data-k="name"]'); await p.page.keyboard.type('Emma'); await p.key('Enter'); await p.settle(); await p.step(0.5); await p.wait(500); await p.step(0.3); ok(/Letter/.test((await p.sheet())?.title), `no letter: ${JSON.stringify(await p.sheet())}`); await p.key('Enter'); await p.wait(100);
  await p.st(() => { const c = window.__game.scenes.city, d = c.debug.doors.harbour; c.debug.teleport(d.x, d.z); }); await p.step(0.5); await p.key('e'); await p.step(0.1); for (let i = 0; i < 12 && await p.st(() => window.__game.mode) === 'city'; i++) { await p.wait(420); const s = await p.sheet(); if (/b-harbour/.test(s?.cls)) { await p.page.focus('[data-k="sail"]'); await p.key('Enter'); } else await p.key('Enter'); await p.step(0.1); await p.wait(300); } await p.settle(); ok(await p.st(() => window.__game.mode) === 'sea', 'never left');
});
await check('high quality renders city and sea', async (go) => { const p = await go({ touch: false, w: 1280, h: 720, q: 'high', state: atSea(1.42, 51.18) }); await p.step(2); await p.shot('high-sea'); await p.st(() => { window.__game.ctx.bus.emit('dock'); }); await p.settle(); await p.st(() => window.__game.ui.closeAll()); await p.step(1, false); await p.shot('high-city'); });
// ---- dice, skills, sealed pages
/** The smallest useful .glb: a red box 0.4 x 0.3 x 2 with its nose towards +Z and a clip called "swim". */
function glb() {
  const P = [], I = []; const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]; for (const [x, y, z] of V) P.push(x * 0.2, y * 0.15, z); for (const [a, b, c, d] of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]) I.push(a, b, c, a, c, d);
  const pos = Buffer.from(new Float32Array(P).buffer), idx = Buffer.from(new Uint16Array(I).buffer), time = Buffer.from(new Float32Array([0, 0.5, 1]).buffer), rot = Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0.3, 0, 0.954, 0, 0, 0, 1]).buffer), bin = Buffer.concat([pos, idx, time, rot]); let o = 0; const bufferViews = [pos, idx, time, rot].map((b) => { const v = { buffer: 0, byteOffset: o, byteLength: b.length }; o += b.length; return v; });
  let json = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'beast' }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1], metallicFactor: 0 } }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }], buffers: [{ byteLength: bin.length }], bufferViews,
    accessors: [{ bufferView: 0, componentType: 5126, count: 8, type: 'VEC3', min: [-0.2, -0.15, -1], max: [0.2, 0.15, 1] }, { bufferView: 1, componentType: 5123, count: 36, type: 'SCALAR' }, { bufferView: 2, componentType: 5126, count: 3, type: 'SCALAR', min: [0], max: [1] }, { bufferView: 3, componentType: 5126, count: 3, type: 'VEC4' }],
    animations: [{ name: 'swim', channels: [{ sampler: 0, target: { node: 0, path: 'rotation' } }], samplers: [{ input: 2, output: 3, interpolation: 'LINEAR' }] }] }); while (json.length % 4) json += ' ';
  const head = Buffer.alloc(20), mid = Buffer.alloc(8); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8); head.writeUInt32LE(json.length, 12); head.write('JSON', 16); mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004E4942, 4); return Buffer.concat([head, Buffer.from(json), mid, bin]);
}
await check('a new captain has a past and skills', async (go) => {
  const p = await go({ start: false }); await p.page.click('.t-item.main'); await press(p, '[data-k="pa-scholar"]'); await p.shot('new-voyage'); const add = await p.st(() => [...document.querySelectorAll('.skills .step')].map((b) => b.dataset.k)); ok(add.length === 6, `${add.length} steps`);
  await press(p, `[data-k="${add[2]}"]`); await press(p, `[data-k="${add[2]}"]`); ok(!await p.page.$('.skills .step'), 'a third point can be placed'); await press(p, '[data-k="go"]'); await p.settle(); const c = await p.st(() => window.__game.game.state.captain); ok(c.past === 'scholar' && c.skills.wits === 4 && c.points === 0, JSON.stringify(c));
});
await check('an old save is asked who the captain was, once', async (go) => {
  const p = await go({ state: save((t, s) => { s.captain.past = null; }) }); await p.step(0.3, false); await p.wait(500); let s = await p.sheet(); ok(/Who were you/.test(s?.title), s?.title); await p.key('Escape'); ok(/Who were you/.test((await p.sheet())?.title), 'it can be escaped');
  await press(p, '[data-k="pa-player"]'); await press(p, '[data-k="go"]'); await p.wait(400); s = await p.sheet(); ok(/Journal/.test(s?.title) && /Strolling player/.test(s.text), s?.title); await p.shot('captain'); await p.reload(); await p.wait(300); ok(!/Who were you/.test((await p.sheet())?.title || ''), 'asked again');
});
await check('a failed roll can be thrown again with Fortune', async (go) => {
  const p = await go({ state: atSea(1.3, 50.85) }); await p.st(() => { const G = window.__game.game.G; G.rng = () => 0.97; window.__game.game.openScene('cave'); }); await p.wait(450); ok(/%/.test((await p.sheet()).text), 'no chance is shown'); await p.shot('adventure'); await p.page.click('[data-k="c0"]'); await p.wait(250); ok(!/Let it stand/.test((await p.sheet()).text), 'the result shows before the die lands'); await p.shot('dice-rolling');
  await p.wait(900); ok(/Spend Fortune/.test((await p.sheet()).text), 'no second chance'); await p.shot('dice-failed'); const f = await p.st(() => { window.__game.game.G.rng = () => 0.2; return window.__game.game.state.captain.fortune; }); await press(p, '[data-k="c0"]'); await p.wait(1200); const s = await p.sheet(); ok(/Easily|Success/.test(s.text), s.text.slice(0, 90)); ok(await p.st(() => window.__game.game.state.captain.fortune) === f - 1, 'Fortune was not spent'); await p.shot('dice-won');
});
await check('haggling shows its die', async (go) => {
  const p = await go({ state: atSea(1.3, 50.85) }); await p.st(() => { const G = window.__game.game, n = Object.assign(G.spawnNpc(Math.random, { x: 0, z: 0 }), { kind: 'merchant', hostile: false }); n.cargo ||= []; G.hailShip(n); }); await p.wait(450); await press(p, '[data-k="h-flatter"]'); await p.wait(100); const s = await p.sheet(); ok(/You roll \d+: \d+ against \d+/.test(s?.text), s?.text.slice(0, 160)); await p.shot('haggle');
});
await check('a shy creature is searched for, found, and then seen', async (go) => {
  const p = await go({ state: atSea(-5.3, 50.0, (s) => { s.day = 60.5; s.captain.skills = {}; }) }); await p.st(() => { const G = window.__game, D = G.scenes.sea.debug; D.setWeather('clear'); D.quiet = -1e6; const o = G.game.wildNow().find((w) => w.hidden && w.awake); window.__o = o; D.teleport(o.x + 40, o.z); D.player.sail = 0; }); await p.step(1.6);
  const a = await p.st(() => { const D = window.__game.scenes.sea.debug, e = D.wild.list.find((q) => q.o.key === window.__o.key); return { act: D.act?.label, hidden: e?.o.hidden, shown: e?.mesh?.visible }; }); ok(a.hidden && !a.shown && a.act === 'Search the water', JSON.stringify(a));
  await p.st(() => { window.__game.game.G.rng = () => 0.02; }); await p.key('e'); await p.step(0.1); await press(p, '[data-k="c0"]'); await p.step(1.4); const b = await p.st(() => { const D = window.__game.scenes.sea.debug, e = D.wild.list.find((q) => q.o.key === window.__o.key); return { act: D.act?.label, shown: e?.mesh?.visible }; }); ok(b.shown && /spyglass/.test(b.act), JSON.stringify(b));
});
await check('a sealed page: noticed, met, revealed, and kept over a reload', async (go) => {
  const p = await go({ state: atSea(0.545, 53.03, (s) => { s.day = 260.4; s.captain.skills = { eyes: 6 }; s.secrets = { ring: { clues: 3 } }; }) }); await p.st(() => { const D = window.__game.scenes.sea.debug; D.setWeather('clear'); D.quiet = -1e6; D.player.sail = 0; const e = D.secrets.get('ring'); window.__e = !!e; }); await p.step(1.5);
  const act = await p.st(() => { const D = window.__game.scenes.sea.debug, e = D.secrets.get('ring'); if (e) D.teleport(e.x, e.z - 40); return !!e; }); ok(act, 'nothing is there'); await p.step(1.5); ok(await p.st(() => window.__game.scenes.sea.debug.act?.label) === 'Land beside the black ring', await p.st(() => window.__game.scenes.sea.debug.act?.label));
  await p.st(() => { window.__game.game.G.rng = () => 0.02; }); await p.key('e'); await p.step(0.1); await p.wait(450); await p.shot('sealed-scene'); await press(p, '[data-k="c0"]'); await p.wait(1100); await press(p, '[data-k="c0"]'); await p.step(1.5); await p.wait(700); await p.shot('sealed-view'); await p.step(2); await p.wait(500); const s = await p.sheet(); ok(/Ring of Trees/.test(s?.title + s?.text) && /sealed page is open/i.test(s.text), s?.title); await p.shot('sealed-card');
  ok(await p.st(() => window.__game.game.state.secrets.ring.found != null && !window.__game.game.state.pending.some((q) => q.type === 'secret')), 'not kept'); await press(p, '[data-k="go"]'); await p.reload(); ok(await p.st(() => window.__game.game.state.secrets.ring.found != null), 'lost on reload');
});
await check('a lifelike animal model takes the place of the built-in one', async (go) => {
  const p = await go({ state: atSea(1.3, 50.85), init: () => { const f = window.fetch; window.fetch = (u, o) => (/manifest\.json/.test(u) ? Promise.resolve(new Response('{"wild-porpoise":"test.glb","wild-brent":"missing.glb"}')) : f(u, o)); } }); await p.page.route('**/art/test.glb', (r) => r.fulfill({ body: glb(), contentType: 'model/gltf-binary' }));
  await p.st(() => { const G = window.__game, D = G.scenes.sea.debug, o = G.game.wildNow().find((w) => w.id === 'porpoise'); D.setWeather('clear'); D.quiet = -1e6; D.player.sail = 0; D.teleport(o.x + 40, o.z); }); await p.step(1.2); await p.wait(700); await p.step(0.5);
  const r = await p.st(() => { const D = window.__game.scenes.sea.debug, e = D.wild.list.find((q) => q.s.id === 'porpoise'); return { n: e.built.mixers?.length, own: e.built.slots.map((s) => s.own[0].visible), kids: e.built.slots.map((s) => s.holder.children.length) }; }); ok(r.n === 3 && r.own.every((v) => !v) && r.kids.every((n) => n === 2), JSON.stringify(r)); await p.st(() => window.__game.scenes.sea.debug.startSpy); await p.key('f'); await p.step(1.6); await p.wait(500); await p.shot('glb-porpoise');
});
await browser.close(); const bad = out.filter((x) => !x).length; console.log(`${out.length - bad} of ${out.length} passed`); process.exit(bad ? 1 : 0);
