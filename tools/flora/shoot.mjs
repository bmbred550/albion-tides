// Pictures of the review stage: node tools/flora/shoot.mjs <folder> name='show=new&view=close' ...   Needs `npm start` running and playwright.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url); let pw; for (const at of ['playwright', process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/playwright'].filter(Boolean)) try { pw = require(at); break; } catch {}
const [out, ...jobs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const j of jobs) { const i = j.indexOf('='), name = j.slice(0, i), query = j.slice(i + 1), s = new URLSearchParams(query), page = await b.newPage({ viewport: { width: +(s.get('w') || 1200), height: +(s.get('h') || 900) } });
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(name, m.text().slice(0, 600))); page.on('pageerror', (e) => console.log(name, String(e)));
  await page.goto(`http://localhost:${process.env.PORT || 8080}/tools/flora/stage.html?${query}`); await page.waitForFunction('window.ready', null, { timeout: 120000 }).catch((e) => console.log(name, e.message)); await page.screenshot({ path: `${out}/${name}.png` }); console.log(name, JSON.stringify(await page.evaluate('window.report'))); await page.close(); }
await b.close();
