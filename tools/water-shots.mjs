/**
 * Pictures of the water from fixed cameras, always at the same second of the same weather, to compare one version with another.
 *   node tools/water-shots.mjs --out=/tmp/w [--only=storm,open] [--size=1280x720] [--q=high] [--frames=8 --every=0.1] [--dir=another/checkout]
 * --frames writes a strip of pictures in a row (name-00.png ...), to look for flicker.  --time measures how long a frame takes to draw instead.
 */
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const A = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v = '1']) => [k, v]));
const require = createRequire(import.meta.url); let pw; for (const p of [process.env.PLAYWRIGHT, '/opt/node-tools/node_modules/playwright', 'playwright']) { try { if (p) { pw = require(p); break; } } catch { /* next */ } }
process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/opt/pw-browsers';
const [W, H] = (A.size || '1280x720').split('x').map(Number), OUT = A.out || '/tmp/water', PORT = A.port || 8190 + (process.pid % 700); fs.mkdirSync(OUT, { recursive: true });

/** at, to: metres. In a town from its middle; at sea from the ship, x to her right and z behind her. day: hour as a fraction. */
export const SHOTS = {
  dawn: { town: true, day: 0.25, at: [2, 3.4, 104], to: [70, 0.5, 97] },
  night: { town: true, day: 0.93, at: [46, 3.6, 80], to: [-6, 1.5, 64] },
  open: { sea: [-4.6, 49.55], weather: 'breeze', day: 0.5, heading: 1.0, speed: 13, at: [13, 6.5, 24], to: [-3, 1, -30] },
  storm: { sea: [-4.6, 49.55], weather: 'storm', day: 0.47, heading: 1.0, speed: 12, at: [17, 5.5, 22], to: [-4, 2, -24] },
  // more views, for the second look
  calm: { sea: [-4.6, 49.55], weather: 'clear', day: 0.68, heading: 0.4, speed: 9, at: [11, 5, 22], to: [-3, 1.5, -30] },
  dusk: { sea: [-4.6, 49.55], weather: 'clear', day: 0.735, heading: -1.2, speed: 9, at: [9, 4, 26], to: [-3, 2, -40] },
  high: { sea: [-4.6, 49.55], weather: 'breeze', day: 0.5, heading: 1.0, speed: 13, at: [10, 60, 70], to: [0, 0, -60] },
  shore: { sea: [1.38, 51.08], weather: 'breeze', day: 0.42, heading: 2.6, speed: 5, at: [14, 13, 34], to: [-10, 0, -40] },
  beach: { sea: [1.352, 51.118], weather: 'breeze', day: 0.42, heading: 2.6, speed: 3, at: [30, 9, -4], to: [-60, 0, -34] },
  moon: { sea: [-4.6, 49.55], weather: 'clear', day: 0.98, heading: 1.4, speed: 9, at: [11, 5, 22], to: [-3, 1.5, -30] },
  tropic: { sea: [-75.95, 19.9], world: 'indies', weather: 'clear', day: 0.45, heading: 1.2, speed: 8, at: [12, 12, 30], to: [-6, 0, -40] },
  polar: { sea: [-61.4, -62.2], world: 'antarctica', weather: 'breeze', day: 0.5, heading: 1.0, speed: 9, at: [12, 6, 26], to: [-3, 1, -30] },
  cathay: { sea: [122.4, 29.6], world: 'india', weather: 'breeze', day: 0.45, heading: 1.0, speed: 9, at: [12, 6, 26], to: [-3, 1, -30] },
};
const START = { town: 'ready', europe: 'sail', indies: 'cuba', india: 'stonelotus', antarctica: 'antarctica' };

const srv = spawn('node', ['tools/serve.mjs'], { cwd: path.resolve(A.dir || '.'), env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function run(names, start) {
  const phone = W < 900, page = await (await browser.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone, deviceScaleFactor: +(A.dpr || 1) })).newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/ERR_|Failed to load|GPU stall|swiftshader/i.test(m.text())) console.log(m.text().slice(0, 900)); });
  await page.addInitScript(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await page.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await page.goto(`http://127.0.0.1:${PORT}/?manual&q=${A.q || 'high'}&rowen=${start}`); await page.waitForFunction(() => window.__game && [...document.querySelectorAll('.rowen button')].some((b) => /Play/.test(b.textContent)), null, { timeout: 25000 });
  await page.waitForTimeout(1200); await page.evaluate(() => [...document.querySelectorAll('.rowen button')].find((b) => /Play/.test(b.textContent)).click());
  await page.waitForFunction((m) => window.__game.mode === m && !window.__game.switching, start === 'ready' ? 'city' : 'sea', { timeout: 60000 }); await page.waitForTimeout(300);
  for (const name of names) {
    const s = SHOTS[name], n = +(A.frames || 1);
    const set = await page.evaluate(([s]) => {
      const g = window.__game, R = g.ctx.renderer, draw = R.render; g.ui.closeAll?.(); const sc = Object.values(g.scenes).find((q) => (s.town ? q.scene.userData.active : q.debug?.water && q.debug.me)), d = sc.debug;
      if (s.sea) d.fleet.clear?.();
      const hold = () => { g.ctx.state.day = Math.floor(g.ctx.state.day) + s.day; if (s.sea) { d.sky.weather.left = 99; d.player.heading = s.heading; d.player.speed = s.speed; d.player.sail = 3; d.quiet = 0; } };
      if (s.sea) { const p = d.toWorld(s.sea[0], s.sea[1]); d.teleport(p.x, p.z, s.heading); d.sky.windDir = s.heading + 0.7; d.setWeather(s.weather); }
      window.__shot = (draws, dt) => {
        R.render = () => {}; for (let i = 0; i < draws; i++) { hold(); g.ui.closeAll?.(); sc.update(dt, (window.__t = (window.__t || 0) + dt)); } hold(); R.render = draw;
        const c = sc.camera, o = s.sea ? d.player : { x: 0, z: 0, heading: 0 }, a = Math.sin(o.heading), b = Math.cos(o.heading), put = ([x, y, z]) => [o.x + x * b - z * a, y, o.z + x * a + z * b];
        c.fov = innerWidth < innerHeight ? 64 : 50; c.updateProjectionMatrix(); c.up.set(0, 1, 0); const [x, y, z] = put(s.at), t = put(s.to); c.position.set(x, y, z); c.lookAt(...t); c.updateMatrixWorld(); const dome = sc.debug?.sky?.dome; if (dome) dome.position.copy(c.position);
        draw.call(R, sc.scene, c); return R.domElement.toDataURL('image/png');
      };
      window.__shot(100, 1 / 20); return Object.keys(g.scenes);
    }, [s]).catch((e) => console.log(name, e.message.slice(0, 500)));
    if (!set) continue;
    if (A.time) { console.log(name, await page.evaluate(() => { const g = window.__game, R = g.ctx.renderer, gl = R.getContext(), px = new Uint8Array(4), T = []; let c, s; const draw = R.render; R.render = (a, b) => { s = a; c = b; }; g.step(1 / 60); R.render = draw; if (!s) return 'nothing drawn'; window.__shot(1, 1 / 30); for (let i = 0; i < 25; i++) { const t = performance.now(); R.render(s, c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t); } T.sort((a, b) => a - b); return `${T[12].toFixed(1)} ms a frame, ${R.info.render.triangles} triangles, ${R.info.render.calls} calls`; })); continue; }
    for (let i = 0; i < n; i++) { const url = await page.evaluate(([k, e]) => window.__shot(k, e), [1, +(A.every || 0.05)]); fs.writeFileSync(path.join(OUT, n > 1 ? `${name}-${String(i).padStart(2, '0')}.png` : `${name}.png`), Buffer.from(url.split(',')[1], 'base64')); }
  }
  await page.close();
}
const want = (A.only || 'dawn,open,storm,night').split(','), groups = {}; for (const n of want) (groups[SHOTS[n].town ? 'town' : SHOTS[n].world || 'europe'] ||= []).push(n);
try { await Promise.all(Object.entries(groups).map(([k, v]) => run(v, START[k]))); } finally { await browser.close(); srv.kill(); }
