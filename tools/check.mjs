/**
 * Runs the tests side by side and prints only what failed, so that a check costs one short answer.
 *   node tools/check.mjs                 all rule tests
 *   node tools/check.mjs game crossings  only these files of tests/
 *   node tools/check.mjs --e2e           all browser checks (starts its own server)
 *   node tools/check.mjs --e2e="chart"   only the browser checks with this in their name
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2);
const e2e = args.find((a) => a.startsWith('--e2e')), files = args.filter((a) => !a.startsWith('--')), PORT = 8123;
/** seas.test.mjs is by far the longest: it goes in three parts, and the last one takes whatever the first two leave. */
const SEAS = ['^(home|north|baltic|med|iberia|black|indies|africa|zanj):', '^(india|spice|cathay|norumbega|peru|oceania):'];

const run = (name, argv) => new Promise((done) => {
  const p = spawn(process.execPath, argv, { cwd: root }); let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => done({ name, code, out }));
});

let jobs, server;
if (e2e) {
  const only = e2e.split('=')[1], base = ['tests/e2e/checks.mjs', `--port=${PORT}`];
  jobs = only ? [[only, [...base, `--only=${only}`]]] : [1, 2, 3].map((n) => [`part ${n}`, [...base, `--part=${n}/3`]]);
  server = spawn(process.execPath, ['tools/serve.mjs'], { cwd: root, env: { ...process.env, PORT }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
} else {
  const all = fs.readdirSync(`${root}/tests`).filter((f) => f.endsWith('.test.mjs') && (!files.length || files.some((n) => f === `${n}.test.mjs`)));
  jobs = all.flatMap((f) => (f !== 'seas.test.mjs' ? [[f, ['--test', `tests/${f}`]]] : [
    ...SEAS.map((p, i) => [`${f} ${i + 1}`, ['--test', `--test-name-pattern=${p}`, `tests/${f}`]]),
    [`${f} 3`, ['--test', ...SEAS.map((p) => `--test-skip-pattern=${p}`), `tests/${f}`]]]));
}
if (!jobs.length) { console.log('No such test file.'); process.exit(1); }

const began = Date.now(), results = [];
await Promise.all(Array.from({ length: e2e ? 3 : 4 }, async () => { for (let j; (j = jobs.shift());) results.push(await run(...j)); }));
server?.kill();

const sum = (re) => results.reduce((n, r) => n + [...r.out.matchAll(re)].reduce((m, x) => m + (x[1] ? +x[1] : 1), 0), 0);
const passed = e2e ? sum(/^PASS\b/gm) : sum(/^(?:#|ℹ) pass (\d+)/gm), bad = results.filter((r) => r.code);
for (const r of bad) {
  const lines = r.out.split('\n').filter((l) => /^\s*(not ok|✖|FAIL|error:|\w*Error\b)/.test(l));
  console.log(`FAILED ${r.name}\n${(lines.length ? lines : r.out.split('\n').slice(-15)).slice(0, 25).map((l) => l.slice(0, 300)).join('\n')}`);
}
console.log(`${passed} passed, ${bad.length ? `failures in ${bad.length} part(s)` : 'nothing failed'}, ${Math.round((Date.now() - began) / 1000)} s`);
process.exit(bad.length || !passed ? 1 : 0);
