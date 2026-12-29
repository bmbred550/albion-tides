/** Run in Node: node tools/benchmark-society.mjs. No renderer or dependencies.
 * Timing here is CPU simulation only, not a measurement of phone frame time. */
import { freshSociety, advanceSociety, PILOT_TOWNS } from '../js/game/society.js';
import { performance } from 'node:perf_hooks';
const state = freshSociety(), min = {}, max = {};
const start = performance.now(), days = 50 * 365;
for (let i = 1; i <= days; i++) {
  advanceSociety(state, i);
  for (const t of Object.values(state.towns)) {
    min[t.id] = Math.min(min[t.id] ?? 40, t.citizens.length); max[t.id] = Math.max(max[t.id] ?? 40, t.citizens.length);
  }
}
const elapsed = performance.now() - start;
console.log(JSON.stringify({ scenario: '50-year pilot', days, elapsedMs: elapsed, perDayMs: elapsed / days, saveBytes: Buffer.byteLength(JSON.stringify(state)), towns: Object.values(state.towns).map(t => ({ id: t.id, min: min[t.id], max: max[t.id], final: t.citizens.length, events: t.totals })) }, null, 2));
const configs = Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['town' + i, { ...PILOT_TOWNS.london, target: i < 20 ? 34 : 33, seed: i + 1 }]));
const large = freshSociety(0, configs), s = performance.now();
advanceSociety(large, 365, configs);
const ms = performance.now() - s;
console.log(JSON.stringify({ scenario: 'synthetic 60-town scale (not historical towns)', initial: 2000, days: 365, elapsedMs: ms, perDayMs: ms / 365, saveBytes: Buffer.byteLength(JSON.stringify(large)) }, null, 2));
