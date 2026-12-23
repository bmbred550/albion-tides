/**
 * Plays Albion Tides through its interface and prints a timeline. Needs lib.mjs.
 *   node tests/e2e/play.mjs [--style=story|trade|battle|lose] [--voyages=2] [--seed=1] [--save=in.json] [--out=out.json]
 *                           [--size=390x844] [--shots=/tmp/shots] [--port=8111] [--photo=1]
 * --out writes { state, t, log } so that the next run can go on from there with --save.
 */
import fs from 'node:fs';
import { Bot } from './lib.mjs';
import { toWorld, LONDON } from '../../js/core/geo.js';
import { SIGHTS, FISHING, LANDINGS } from '../../js/game/data/sights.js';
import { GOODS } from '../../js/game/data/goods.js';
const A = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v = '1']) => [k, v]));
const style = A.style || 'story', [w, h] = (A.size || '390x844').split('x').map(Number), pics = A.photo !== '0';
const b = new Bot({ w, h, port: +(A.port || 8111), shots: A.shots || '/tmp/shots', name: `${style}${A.tag || ''}`, seed: +(A.seed || 1) });
const old = A.save ? JSON.parse(fs.readFileSync(A.save)) : null, home = toWorld(LONDON.lon, LONDON.lat), D = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pic = async (n) => { if (pics) await b.shot(n); };
const once = new Set(), first = async (k, fn) => { if (!once.has(k)) { once.add(k); await fn(); } };
const report = [];
const goal = (lon, lat, name, extra = {}) => ({ ...toWorld(lon, lat), name, ...extra });

async function place(id, fn) { // a visit to a building: story talk first, then the menu
  await b.enter(id); let done = false;
  await b.sheets(async (sh) => { if (!/building/.test(sh.cls)) return null; if (done) return 'x'; done = true; await first(`b${id}`, () => pic(`in-${id}`)); b.note('sheet', `${sh.title}: ${b.read(sh, 0.6)} words`); await fn?.(sh); return 'x'; });
}
const has = async (re) => (await b.sheet())?.buttons.find((x) => re.test(x.k || ''));
async function sellAll() { for (let i = 0; i < 9; i++) { const t = await has(/^t-sell/); if (t) await b.press(t.k); let go = await has(/^s-.*-go$/); if (!go) { const g = await has(/^g-/); if (!g) break; await b.press(g.k); go = await has(/^s-.*-go$/); if (!go) break; } b.think(2); await b.press(go.k); } }
async function board(n) { for (let i = 0; i < n && b.s.quests.length < 3; i++) { const q = await has(/^ac-/); if (!q) break; b.think(1); await b.press(q.k); } }
async function claim() { for (let i = 0; i < 4; i++) { const c = await has(/^cl-/); if (!c) break; await b.press(c.k); } }

async function london(v) {
  const s0 = b.s, t0 = b.t, visited = [];
  const go = async (id, fn) => { visited.push(id); await place(id, fn); };
  if (b.s.cargo.some((c) => !GOODS[c.id].english)) await go('market', sellAll);
  if (b.s.found.length > (b.reported ?? 0)) { await go('library', async () => { if (await has(/^rep$/)) await b.press('rep'); }); b.reported = b.s.found.length; }
  for (const g of new Set(b.s.quests.filter((q) => q.ready).map((q) => q.guild))) await go(g, async () => { await claim(); await board(2); });
  for (let i = 0; i < 4; i++) { const o = b.s.obj; if (!['harbour', 'adventurers', 'tavern', 'palace'].includes(o.building) || (o.building === 'harbour' && b.s.step > 0)) break; await go(o.building, async () => { if (o.building === 'adventurers' && v > 0) await board(2); }); if (b.s.obj.building === o.building && b.s.obj.text === o.text) break; }
  const guild = { trade: 'merchants', battle: 'admiralty', story: 'adventurers', lose: 'admiralty' }[style]; if (b.s.quests.length < 1 && (v > 0 || style !== 'story')) await go(guild, () => board(2));
  const st = await b.page.evaluate(() => { const g = window.__game.game, q = g.shipStats(); return { max: q.maxHull, cost: g.repairCost(), up: Object.fromEntries(['sails', 'hold', 'guns', 'hull'].map((k) => [k, g.upgradeCost(k)])), crew: q.crewMax }; });
  const want = { trade: 'hold', battle: 'guns', story: 'sails', lose: 'guns' }[style];
  if (b.s.hull < st.max * 0.8 || b.s.gold > st.up[want] + (style === 'story' ? 60 : 160)) await go('shipyard', async () => { if (await has(/^fix$/)) await b.press('fix'); const u = await has(new RegExp(`^u.*${want}`)); if (u && b.s.gold > st.up[want] + (style === 'story' ? 60 : 150)) { await b.press(u.k); b.note('UPGRADE', `${want} for ${st.up[want]}`); } else b.note('yard', JSON.stringify((await b.sheet()).buttons.map((x) => x.k))); });
  if (style === 'battle' && b.s.crew < 12 && b.s.gold > 60) await go('tavern', async () => { if (await has(/^hire-m/)) { for (let i = 0; i < 3; i++) await b.press('hire1').catch(() => {}); await b.press('hire-go'); } });
  if (style === 'trade' && b.s.gold > 60) await go('market', async () => { const m = (await b.page.evaluate(() => window.__game.game.marketList())).filter((x) => x.buy); await b.press('t-buy'); const c = m.filter((x) => x.wants.includes('estuary') || x.wants.includes('dover'))[0]; if (c) { await b.press(`g-${c.id}`); for (let i = 0; i < 3; i++) await b.press(`b-${c.id}1`); await b.press(`b-${c.id}-go`); } });
  visited.push('harbour'); await b.enter('harbour');
  await b.sheets(async (sh) => { if (!/b-harbour/.test(sh.cls)) return null; b.read(sh, 0.6); await first('stock', () => pic('stock')); for (const d of v > 1 ? [16, 10, 6] : [10]) { const p = await has(new RegExp(`^p${d}$`)); if (!p) break; const g = b.s.gold; await b.press(p.k); if (b.s.gold < g) break; } return (await has(/^sail$/)) ? 'sail' : 'x'; });
  await b.settle(); report.push({ v, what: 'london', sec: Math.round(b.t - t0), visited, gold: b.s.gold, was: s0.gold }); b.note('LONDON', `${Math.round(b.t - t0)}s ashore, ${visited.join(' > ')}, gold ${s0.gold} -> ${b.s.gold}`);
}

// ---------------------------------------------------------------- at sea
const flags = { skip: new Set(), hailed: new Set() };
async function barter() {
  await first('barter', () => pic('barter'));
  await b.sheets(async (sh) => {
    if (!/barter/.test(sh.cls)) return null; b.read(sh, 0.7);
    if (!flags.hailed.has(sh.title)) { flags.hailed.add(sh.title); if (await has(/^h-flatter/)) { await b.press('h-flatter'); b.think(2); } }
    for (let i = 0; i < 6; i++) {
      const own = await has(/^s-.*-go$/); if (own) { await b.press(own.k); continue; }
      const g = await has(/^b-.*-go$/), gain = await b.page.evaluate(() => document.querySelector('.good.open .quote .up') != null);
      if (g && gain) { b.think(3); await b.press(g.k); continue; }
      const next = (await b.sheet()).buttons.filter((x) => /^g-/.test(x.k) && !flags.skip.has(sh.title + x.k))[0]; if (!next) break; flags.skip.add(sh.title + next.k); await b.press(next.k);
    }
    b.note('trade', `gold ${b.s.gold}, hold ${b.s.cargo.map((c) => `${c.qty} ${c.id}@${Math.round(c.cost)}`).join(', ')}`); return 'leave';
  });
}
const sheetsAtSea = () => b.sheets(async (sh) => {
  await first(`s${sh.cls.split(' ')[1]}${sh.title.slice(0, 9)}`, () => (once.size < 40 ? pic(`sheet-${sh.title.replace(/\W+/g, '').slice(0, 14)}`) : 0));
  if (/barter/.test(sh.cls)) { await barter(); return false; }
  if (/place|event/.test(sh.cls) && /Return to the ship/.test(sh.text)) { const k = sh.buttons.find((x) => /Forage|Dig|cart tracks/.test(x.t) && !flags.skip.has(sh.title + x.k)); if (k) { flags.skip.add(sh.title + k.k); b.think(1); return k.k; } return sh.buttons.at(-1).k; }
  if (/In the net|Cast the net/i.test(sh.text)) { const net = +(sh.text.match(/In the net\s*(\d+)/)?.[1] || 0); return net >= 6 ? 'c0' : sh.buttons.find((x) => /Cast the net|Let the net/.test(x.t))?.k; }
  if (/boarding/.test(sh.cls)) return sh.buttons.find((x) => /Pistols/.test(x.t))?.k || 'c0';
  return null;
});
async function fight(foe, tag) {
  const t0 = b.sim, h0 = b.s.hull; let shots = 0, pt = 0; b.note('FIGHT', `${foe.name} tier ${foe.tier} hull ${Math.round(foe.hull)} v ours ${Math.round(b.s.hull)}, ${Math.round(foe.d)} away`);
  while (b.sim - t0 < 240) {
    let s = b.s; if (s.mode !== 'sea') return 'lost'; if (s.paused) { await b.lift(); await sheetsAtSea(); s = b.s; if (s.mode !== 'sea') return 'lost'; }
    const f = s.fleet.find((n) => n.id === foe.id); if (!f) { b.note('FIGHT', `over in ${Math.round(b.sim - t0)}s, hull ${Math.round(h0)} -> ${Math.round(s.hull)}, ${shots} broadsides`); return 'won'; } if (f.d > 330) { b.note('FIGHT', `lost touch after ${Math.round(b.sim - t0)}s`); return 'gone'; }
    if (/Board/.test(s.prompt || '')) { await pic(`board${tag || ''}`); await b.lift(); await b.tap('.prompt'); await b.run(0.1); continue; }
    if (s.i.sail < 4) await b.setSail(4);
    const bear = Math.atan2(f.x - s.i.x, -(f.z - s.i.z)), rel = wrap(bear - s.i.heading), side = rel >= 0 ? 1 : -1, crip = f.hull < f.max * 0.45 && s.crew > 4, sd = s.i.reloadSides[side > 0 ? 'starboard' : 'port'];
    const want = crip || f.d > 26 ? bear : bear - side * 1.45; await b.helm(want);
    if (sd >= 1 && f.d < 33 && Math.abs(Math.abs(rel) - 1.571) < 0.5) { await b.tap('.fire', { quick: true }); shots++; } if (pt++ === 14 || pt === 40) await pic(`fight${tag || ''}`);
    await b.run(0.4);
  }
  return 'long';
}
/** Reacts to what comes up on a leg. Returns 'again' when the ship has left the track, 'stop' to end the leg. */
const watch = (o = {}) => async (s) => {
  if (s.paused) { await b.lift(); await sheetsAtSea(); return 'again'; }
  if (/storm|gale/.test(s.i.weather) && s.i.sail > 2) { await first('storm', () => pic('storm')); await b.setSail(2); } else if (!/storm|gale/.test(s.i.weather) && s.i.sail < 4) await b.setSail(4);
  const p = s.prompt || '';
  if (/spyglass/.test(p)) { await pic(`sight${s.found.length}`); b.think(0.5); await b.lift(); await b.tap('.prompt'); await b.run(0.5); await b.run(0.7); if (s.found.length < 2) await pic('glass'); await b.run(1.4); if (b.s.paused) { await b.lift(); await sheetsAtSea(); } return 'again'; }
  const foe = s.fleet.filter((f) => f.hostile && f.d < 200).sort((a, c) => a.d - c.d)[0];
  if (foe && !flags.skip.has(foe.id)) {
    await first('pirate', () => pic('pirate')); const brave = style !== 'story' || foe.tier === 1 && s.hull > 55; if (foe.fought && brave || style === 'battle' && foe.d < 180 || style === 'lose' && foe.d < 180) { await fight(foe); flags.skip.add(foe.id); return 'again'; }
    if (!brave && foe.fought) { flags.skip.add(foe.id); b.note('FLEE', `${foe.name} tier ${foe.tier} at ${Math.round(foe.d)}, hull ${Math.round(s.hull)}`); }
  }
  if (/Hail the/.test(p) && !flags.skip.has(p) && o.trade !== false) { const n = s.fleet.find((f) => p.includes(f.name) && f.d < 60); flags.skip.add(p); if (n && n.kind !== 'navy' && (n.kind !== 'fisher' || style === 'trade') && (s.gold > 15 || s.cargo.length)) { await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; } }
  if (/Land at/.test(p) && !flags.skip.has(p) && (o.land ?? true)) { flags.skip.add(p); await pic('landing'); await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; }
  if (/Cast nets/.test(p) && !flags.skip.has(p)) { flags.skip.add(p); await pic('shoal'); await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; }
  // a merchant close enough to be worth the detour
  if (o.trade !== false && (o.chase || 0)) { const m = s.fleet.filter((f) => f.kind === 'merchant' && f.d < o.chase && !flags.skip.has(`met${f.id}`)).sort((a, c) => a.d - c.d)[0]; if (m && (s.gold > 15 || s.cargo.some((c) => GOODS[c.id].english))) { flags.skip.add(`met${m.id}`); const t0 = b.sim; b.note('chase', `${m.name} at ${Math.round(m.d)}`); while (b.sim - t0 < 90 && b.s.mode === 'sea' && !b.s.paused) { const f = b.s.fleet.find((q) => q.id === m.id); if (!f || (b.s.prompt || '').includes(m.name) || b.s.fleet.some((q) => q.fought && q.d < 140)) break; const c = b.sm.clear(b.s.i.x, b.s.i.z, f.x, f.z, 6); if (!c) break; await b.helm(Math.atan2(f.x + Math.sin(f.h) * f.speed * 2 - b.s.i.x, -(f.z - Math.cos(f.h) * f.speed * 2 - b.s.i.z))); await b.run(0.4); } b.note('chase', `${(b.sim - t0).toFixed(0)}s, prompt ${b.s.prompt}`); return 'again'; } }
  return null;
};
async function leg(g, o) {
  b.note('leg', `to ${g.name}, ${Math.round(D(g, b.s.i))} units`); const t0 = b.sim; let r;
  const on = watch(o), end = (s) => (g.done?.(s) ? 'done' : null);
  for (let i = 0; i < 30; i++) { r = await b.sailTo(g.x, g.z, { r: g.r || 24, on: async (s) => end(s) || on(s) }); if (r === 'sheet') { await b.lift(); await sheetsAtSea(); if (b.s.mode !== 'sea') break; continue; } break; }
  b.note('leg', `${g.name}: ${r} after ${Math.round(b.sim - t0)}s`); return r;
}
async function voyage(v) {
  const t0 = b.t, sim0 = b.sim, g0 = b.s.gold, f0 = b.s.found.length, mark = b.fresh.length; b.voy = v; b.fresh.push({ t: b.t, sim: b.sim, big: true, what: 'cast off', mode: 'sea' }); await b.look(); await b.run(0.5); await first('sea', () => pic('sea'));
  const S = Object.fromEntries(SIGHTS.map((s) => [s.id, goal(s.lon, s.lat, s.name, { r: 8, done: (q) => q.found.includes(s.id) })])), plan = [], fd = (id) => b.s.found.includes(id);
  const o = { chase: style === 'trade' ? 320 : b.s.step === 4 ? 260 : style === 'story' ? 110 : 0 };
  if (style === 'story') {
    for (const id of b.s.quests.filter((q) => !q.ready && q.target).map((q) => q)) for (const pt of id.points || [id.target]) plan.push(goal(pt.lon, pt.lat, id.title, { r: 26, done: (q) => q.quests.find((x) => x.id === id.id)?.ready || !q.quests.find((x) => x.id === id.id) }));
    if (b.s.obj.target) { const t = b.s.obj.target; plan.unshift(...(b.s.step <= 3 ? ['tilbury', 'reculver', 'dover'].map((i) => S[i]) : (({ st }) => [[0, 0], [0.18, 0.06], [-0.1, 0.14], [0.2, -0.08], [0, 0.1]].slice(0, /Pike|Magpie/.test(b.s.obj.title) ? 5 : 1).map(([p, q]) => goal(t.lon + p, t.lat + q, b.s.obj.title, { r: 24, done: (z) => z.step > st })))({ st: b.s.step }))); }
    // rumoured sights near the plan come along
    for (const id of b.s.known) if (!fd(id) && !plan.some((p) => D(p, S[id]) < 40) && (plan.some((p) => D(p, S[id]) < 420) || !plan.length)) plan.push(S[id]);
  } else if (style === 'trade') plan.push(...(fd('dover') ? [] : [S.dover]), goal(1.3, 51.6, 'the estuary'), goal(1.45, 51.05, 'the Narrow Seas'), goal(1.6, 51.7, 'off Essex'));
  else for (const q of b.s.quests.filter((x) => x.target)) plan.push(goal(q.target.lon, q.target.lat, q.title, { r: 26, done: (z) => z.quests.find((y) => y.id === q.id)?.ready })), plan.push(goal(q.target.lon + 0.5, q.target.lat - 0.15, 'cruising', { r: 26, done: (z) => z.quests.find((y) => y.id === q.id)?.ready }));
  if (style !== 'story' && !plan.length) plan.push(goal(1.35, 51.6, 'the estuary'));
  const left = plan.filter((p) => !p.done?.(b.s)); left.sort((p, q) => 0);
  for (const g of left) { if (b.s.mode !== 'sea') break; const d = await b.page.evaluate(() => window.__game.game.supplyDays()); if (d.food < 3.2 || d.water < 3.2 || b.s.hull < 35) { b.note('plan', `turn back: food ${d.food.toFixed(1)}d hull ${Math.round(b.s.hull)}`); break; } if (g.done?.(b.s)) continue; await leg(g, o); }
  if (b.s.mode === 'sea') { await first('chart', async () => { await b.tap('.rosebox'); await b.page.waitForTimeout(200); await pic('chart'); b.read(await b.sheet()); await b.press('x'); }); b.note('plan', 'home'); await leg({ ...home, name: 'London', r: 20, done: (s) => /Dock/.test(s.prompt || '') }, { ...o, land: false }); }
  if (b.s.mode === 'sea' && /Dock/.test(b.s.prompt || '')) { await b.tap('.prompt'); await b.run(0.1); }
  await b.settle(); const f = b.gaps(false, sim0).slice(0, 3), F = b.gaps(true, sim0).slice(0, 3);
  await first('arrive', () => pic('arrive')); await b.sheets(); report.push({ v, what: 'voyage', min: +((b.t - t0) / 60).toFixed(1), sail: +((b.sim - sim0) / 60).toFixed(1), found: b.s.found.length - f0, gold: [g0, b.s.gold], events: b.fresh.length - mark, gapAny: f.map((x) => `${Math.round(x.gap)}s ${x.after} -> ${x.then}`), gapBig: F.map((x) => `${Math.round(x.gap)}s ${x.after} -> ${x.then}`) }); b.note('VOYAGE', JSON.stringify(report.at(-1)));
}
await b.start({ save: old?.state });
try {
  await b.look();
  if (old) { b.t = old.t || 0; b.reported = old.reported; await b.tap('.t-item.main'); await b.settle(); await b.run(0.6); await b.sheets(); } else {
    await pic('title'); b.think(3); await b.tap('.t-item.main'); await pic('new'); b.think(12); b.read(await b.sheet(), 0.2); await b.press('go'); await b.settle(); await b.run(0.6); await pic('letter'); await b.sheets(); await b.run(0.6); await pic('city');
  }
  const v0 = old?.v || 0; for (let v = v0; v < v0 + +(A.voyages || 1); v++) { if (b.s.mode === 'city') await london(v); await voyage(v); if (A.out) fs.writeFileSync(A.out, JSON.stringify({ v: v + 1, t: b.t, reported: b.reported, state: await b.page.evaluate(() => window.__game.game.state), log: b.log, report })); }
} catch (e) { b.note('CRASH', e.stack); await b.shot('crash').catch(() => {}); }
console.log(JSON.stringify({ report, words: b.words, taps: b.taps, minutes: +(b.t / 60).toFixed(1), lvl: b.s.lvl, gold: b.s.gold, found: b.s.found, step: b.s.step, errors: b.errors }, null, 1));
await b.stop();
