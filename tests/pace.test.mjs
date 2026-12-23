import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPace } from '../js/gfx/pace.js';

const run = (cost, { store = null, frames = 2000, floor = 0.4 } = {}) => {
  let now = { scale: 1, shadows: true }; const log = [];
  const pace = createPace({ apply: (s) => { now = s; log.push(s); }, store, floor });
  for (let i = 0; i < frames; i++) pace.frame(cost(now));
  return { now, log, pace };
};
const memory = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

test('a quick machine, and a phone held at 30 to save power, keep the full picture', () => {
  assert.equal(run(() => 16.7).log.length, 0);
  assert.equal(run(() => 33.4).log.length, 0);
});
test('a slow screen gives up only as much sharpness as it needs', () => {
  const { now } = run((s) => 12 + 34 * s.scale * s.scale);
  assert.equal(now.shadows, true); assert.ok(now.scale < 1 && now.scale >= 0.6);
});
test('when sharpness does not help, it comes back and the shadows go', () => {
  assert.deepEqual(run((s) => (s.shadows ? 50 : 30)).now, { scale: 1, shadows: false });
});
test('loads and hidden tabs are not slowness', () => {
  assert.equal(run(() => 900).log.length, 0);
});
test('the choice is kept, and next time starts one step better', () => {
  const store = memory(); const a = run((s) => 10 + 60 * s.scale * s.scale, { store });
  assert.ok(a.pace.level >= 2);
  const b = run(() => 16, { store }); assert.equal(b.pace.level, a.pace.level - 1);
});
