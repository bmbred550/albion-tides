/**
 * Runs the game on its real frame loop (no ?manual), from title to London to sea and back to a resumed save.
 *   node tests/e2e/live.mjs [url] [shots dir]     Exits 1 on any error or if the loop stops.
 */
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req('/opt/node-tools/node_modules/playwright'); }
const url = process.argv[2] || 'http://localhost:8080/', dir = process.argv[3];
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.stack));
p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
const shot = (n) => dir && p.screenshot({ path: `${dir}/live-${n}.png` });
const tap = (name) => p.getByRole('button', { name }).first().tap();
const ready = () => p.waitForFunction(() => window.__game, null, { timeout: 60000 });
const mode = (m) => p.waitForFunction((x) => window.__game.mode === x && !window.__game.switching, m, { timeout: 60000 });
const frames = () => p.evaluate(() => window.__game.ctx.renderer.info.render.frame);
async function alive(name) {
  const f = await frames(); await p.waitForTimeout(2500); const n = await frames() - f;
  console.log(`${name}: ${n} frames in 2.5 s (software rendering)`);
  if (n < 2 && !(name === 'title' && await p.evaluate(() => window.__game.ui.titlePainted))) errors.push(`${name}: the frame loop stopped`);
  await shot(name);
}
await p.goto(url); await ready(); await alive('title');
await tap(/New voyage/); await p.waitForTimeout(400); await tap(/^Begin$/); await mode('city'); await alive('letter');
await tap(/Go to the harbour/); await alive('city');
await p.evaluate(() => window.__game.game.talkTo('pettigrew')); await p.waitForTimeout(300);
for (let i = 0; i < 12 && await p.evaluate(() => window.__game.mode === 'city' && !window.__game.switching); i++) {
  const t = await p.evaluate(() => { const l = [...document.querySelectorAll('button')].filter((x) => x.offsetParent && x.closest('.sheet,[role=dialog]')); const x = l.find((y) => /set sail/i.test(y.innerText)) || l.at(-1); x?.click(); return x?.innerText; });
  if (!t) await p.evaluate(() => window.__game.game.openBuilding('harbour'));
  await p.waitForTimeout(700);
}
await mode('sea'); await alive('sea');
const pos = () => p.evaluate(() => ({ ...window.__game.game.state.pos }));
const a = await pos(); await p.waitForTimeout(3000); const c = await pos();
if (Math.hypot(a.x - c.x, a.z - c.z) < 0.5) errors.push('the ship does not move');
await p.reload(); await ready(); await tap(/Continue/); await mode('sea'); await alive('resumed');
console.log(errors.length ? errors : 'no errors');
await b.close(); process.exit(errors.length ? 1 : 0);
