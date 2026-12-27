import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { advanceWaves, TRAINS, wave, waveHeight, waveUniforms } from '../js/world/waves.js';
import { createLayers, PALETTES, SEA_STATES, STATE_OF, TIERS } from '../js/world/water-numbers.js';
import { toWorld, WORLDS } from '../js/core/geo.js';
import { loadCoast } from '../js/world/coast.js';

await loadCoast(JSON.parse(fs.readFileSync(new URL(`../data/${WORLDS.europe.coast}`, import.meta.url))), 'europe');
const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), WEATHERS = [...read('js/world/sky.js').match(/export const WEATHER = \{([\s\S]*?)\n\};/)[1].matchAll(/^  (\w+):/gm)].map((m) => m[1]);
const at = toWorld(-6, 49.3), near = (a, b, d, why) => assert.ok(Math.abs(a - b) < d, `${why}: ${a} and ${b}`);

class V4 { set(...v) { this.v = v; return this; } toArray() { return this.v; } }

test('every weather has a sea, and every sea and region has all its numbers', () => {
  assert.equal(WEATHERS.length, 5); for (const w of WEATHERS) assert.ok(SEA_STATES[STATE_OF[w]], w);
  const keys = Object.keys(SEA_STATES.calm).sort().join(); for (const [n, s] of Object.entries(SEA_STATES)) { assert.equal(Object.keys(s).sort().join(), keys, n); assert.ok(Object.values(s).every(Number.isFinite), n); }
  for (const p of Object.values(PALETTES)) assert.ok([p.deep, p.shallow, p.crest].every((c) => /^#[0-9a-f]{6}$/.test(c)) && p.reach > 0);
  assert.ok(SEA_STATES.harbour.waveHeight < SEA_STATES.calm.waveHeight && SEA_STATES.calm.waveHeight < SEA_STATES.breeze.waveHeight && SEA_STATES.breeze.waveHeight < SEA_STATES.storm.waveHeight);
  for (const f of ['ripple', 'chop', 'foam']) assert.ok(fs.statSync(new URL(`../art/water/${f}.webp`, import.meta.url)).size < 600e3, f);
});

test('the waves never fold over themselves, not even in a storm', () => {
  for (const [n, s] of Object.entries(SEA_STATES)) { let steep = 0; TRAINS.forEach((w, i) => { steep += w.a * w.k * s.waveHeight * (i < 2 ? s.swell : 1) * s.chop; }); assert.ok(steep < 0.95, `${n}: ${steep}`); }
});

test('the sea moves on without a jump while the ship sails and the wind turns', async () => {
  
  Object.assign(wave, { amp: 1, chop: 1.3, swell: 1, used: 4 }); let x = at.x, z = at.z, t = 0, dir = 0.4; advanceWaves(0.03, t, dir, x, z, true); let was = waveHeight(at.x + 40, at.z + 10), most = 0;
  for (let i = 0; i < 3000; i++) { t += 1 / 30; x += 0.4; dir += 0.0006; advanceWaves(1 / 30, t, dir, x, z); const h = waveHeight(at.x + 40, at.z + 10); if (x - at.x < 300) most = Math.max(most, Math.abs(h - was)); was = h; }
  assert.ok(most < 0.1, `the water jumped by ${most}`);
});

test('the shader gets the same waves as the hull', () => {
  class V { set(...v) { this.v = v; } } const W = waveUniforms(V, V); W.sync(); const { uTrain, uOrg, uSet, uWaveHeight, uChop } = W.u, amp = (X, Z) => uWaveHeight.value * (1 - uSet.value.v[3] + uSet.value.v[3] * Math.sin(X * uSet.value.v[0] + Z * uSet.value.v[1] - uSet.value.v[2]));
  for (let n = 0; n < 40; n++) {   // move a point as WAVE_GLSL does, and ask how high the water stands where it ends up
    const X = n * 7.3 - 120, Z = n * 3.1 - 50, A = amp(X, Z); let ox = 0, y = 0, oz = 0;
    TRAINS.forEach((w, i) => { const [ux, uz, ph0, a0] = uTrain.value[i].v, a = a0 * A, ph = (ux * X + uz * Z) * w.k - ph0; ox -= ux * uChop.value * Math.sin(ph) * a; oz -= uz * uChop.value * Math.sin(ph) * a; y += Math.cos(ph) * a; });
    near(waveHeight(uOrg.value.v[0] + X + ox, uOrg.value.v[1] + Z + oz), y, 0.12, 'hull and water');
  }
});

test('the layers of small waves turn and travel without a jump, and none is sampled at a broken multiple', () => {
  const L = createLayers(V4, 0.5), uv = (i, x, z, o) => { const [a, b, c, d] = L.value[i].toArray(), X = x - o.x, Z = z - o.z; return [X * a + Z * b + c, -X * b + Z * a + d]; }; let o = { ...L.advance(0, 0.5, 0, 0, true) }, was = uv(0, 5, 5, o);
  for (let i = 1; i < 900; i++) { o = L.advance(1 / 30, 0.5 + i * 0.0006, i * 0.4, 0); const now = uv(0, i * 0.4 + 5, 5, o); for (const k of [0, 1]) { const d = now[k] - was[k]; assert.ok(Math.abs(d - Math.round(d)) < 0.08, `layer jumped by ${d}`); } was = now; }
  for (const m of read('js/world/water-look.js').matchAll(/(?:u|laid\([^)]*\]\))\.yx \* ([\d.]+)/g)) assert.equal(+m[1] % 1, 0, m[0]);
  assert.ok(TIERS.plain.maps < TIERS.light.maps && TIERS.light.maps < TIERS.full.maps);
});
