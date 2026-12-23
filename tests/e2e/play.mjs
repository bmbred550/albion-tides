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
const trading = () => style === 'trade' || !!b.s.tracked?.startsWith?.('trade:'); const report = []; let lastWorth = 120;
const goal = (lon, lat, name, extra = {}) => ({ ...toWorld(lon, lat), name, ...extra });

async function place(id, fn) { // a visit to a building: story talk first, then the menu
  await b.enter(id); let done = false;
  await b.sheets(async (sh) => { if (!/building/.test(sh.cls)) return null; if (done) return 'x'; done = true; await first(`b${id}`, () => pic(`in-${id}`)); b.note('sheet', `${sh.title}: ${b.read(sh, 0.6)} words`); await fn?.(sh); return 'x'; });
}
let wv = null; const has = async (re) => (await b.sheet())?.buttons.find((x) => re.test(x.k || ''));
async function sellAll() { for (let i = 0; i < 9; i++) { const t = await has(/^t-sell/); if (t) await b.press(t.k); let go = await has(/^s-.*-go$/); if (!go) { const g = await has(/^g-/); if (!g) break; await b.press(g.k); go = await has(/^s-.*-go$/); if (!go) break; } b.think(2); await b.press(go.k); } }
async function board(n) { for (let i = 0; i < n && b.s.quests.length < 3; i++) { const q = await has(/^ac-/); if (!q) break; b.think(1); await b.press(q.k); } }
async function claim() { for (let i = 0; i < 4; i++) { const c = await has(/^cl-/); if (!c) break; await b.press(c.k); } }

/** The quay: settle everything, pick the card that suits the style, then sail at once or walk first. */
const HOME = { trade: 'trade', battle: 'battle', lose: 'battle' }[style];
/** The story player takes the story card unless it says "Dangerous"; then the card that pays best for the time. */
const cardFor = () => b.page.evaluate((home) => {
  const { cards, side } = window.__game.game.whereNext(), key = (c) => (cards.includes(c) ? `w-${cards.indexOf(c)}` : `s-${side.indexOf(c)}`), all = [...cards, ...side];
  if (home) { const c = all.find((x) => x.career === home); if (c) return key(c); }
  const ok = cards.filter((c) => c.risk < 3 && !c.seek && c.target); return key(ok.find((x) => x.story) || ok.sort((p, q) => q.pay / (q.minutes + 6) - p.pay / (p.minutes + 6))[0] || cards[0]); // a sealed letter names no place, so the robot leaves it to people
}, HOME);
let spent = 0; const worth = () => b.s.gold - (b.s.advance || 0) + spent + b.s.cargo.reduce((n, c) => n + c.qty * c.cost, 0); // crowns earned so far, whatever they were spent on
const quay = (walk) => async (sh) => {
  if (/arrival/.test(sh.cls)) { await first('quay', () => pic('quay')); return 'go'; }
  if (!/nextsheet/.test(sh.cls)) return null; if (wv == null) wv = worth();
  await first('next', () => pic('next')); b.think(4);
  if (style === 'story' && walk && await has(/^talk$/)) return 'talk';
  const CARD = await cardFor(); b.note('CARDS', await b.page.evaluate(() => window.__game.game.whereNext().cards.map((c) => `${c.career[0]}${c.story ? '*' : ''} ${c.title} ${c.pay} r${c.risk} ${c.days}d${c.advance ? ` adv ${c.advance}` : ''}${c.warn ? ` WARN ${c.warn}` : ''}`).join(' | '))); if (await has(new RegExp(`^${CARD}$`)) && !(await b.page.evaluate((k) => document.querySelector(`[data-k="${k}"]`)?.getAttribute('aria-checked') === 'true', CARD))) await b.press(CARD);
  const rich = !!(await shopping());
  if (walk && rich) return 'go';
  return (await has(/^sail$/)) ? 'sail' : 'go';
};
const WANT = { trade: 'hold', battle: 'guns', story: 'sails', lose: 'guns' }[style], PATH = { trade: ['hoy', 'flyboat', 'galleon'], battle: ['pinnace', 'barque', 'race'], story: ['hoy', 'pinnace', 'barque'], lose: [] }[style];
/** What there is money for: the next ship first, then one grade of the favourite upgrade. */
const shopping = () => b.page.evaluate(([k, path]) => { const g = window.__game.game, s = g.state, next = path.find((id) => g.ships[id].price > g.ships[s.ship.classId].price), price = next && g.ships[next].price - g.tradeIn(), c = g.upgradeCost(k), gold = s.player.gold; if (next && g.shipLevelOk(next) && gold > price + 110) return { ship: next, price }; return c != null && !s.ship.upgrades[k] && gold > c + 70 ? { up: k, price: c } : null; }, [WANT, PATH]);
async function london(v) {
  const s0 = b.s, t0 = b.t, visited = [], go = async (id, fn) => { visited.push(id); await place(id, fn); };
  for (let i = 0; i < 3 && v > 0; i++) { const o = b.s.obj; if (!['adventurers', 'tavern', 'palace', 'admiralty', 'merchants'].includes(o.building)) break; await go(o.building); if (b.s.obj.text === o.text) break; }
  if (v > 0) {
    const buy = await shopping(); if (buy) { const g0 = b.s.gold; await go('shipyard', async () => {
      if (buy.ship) { await b.press('t-ships'); await b.press(`buy-${buy.ship}`); await b.press(`y-${buy.ship}`); await b.look(); b.note('SHIP', `${buy.ship} for ${buy.price}`); return; }
      await b.press('t-better'); await b.press(`u-${buy.up}`); await b.look(); b.note('UPGRADE', `${buy.up} for ${buy.price}`); }); spent += g0 - b.s.gold; }
    if (b.s.crew < await b.page.evaluate(() => { const t = window.__game.game.shipStats(); return Math.ceil(t.crewMin * 1.25); })) await go('tavern', async () => { if (await has(/^hands$/)) await b.press('hands'); });
  }
  visited.push('harbour'); await b.enter('harbour'); let asked = false;
  await b.sheets(async (sh) => { if (/nextsheet/.test(sh.cls)) return quay(false)(sh); if (!/b-harbour/.test(sh.cls)) return null; b.read(sh, 0.6); await first('stock', () => pic('stock')); if (!asked && v > 0) { asked = true; if (await has(/^next$/)) return 'next'; } return (await has(/^sail$/)) ? 'sail' : 'x'; });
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
const able = () => ({ balinger: 1, hoy: 1, pinnace: 2, barque: 3 }[b.s.cls] || 4);
const sheetsAtSea = () => b.sheets(async (sh) => {
  if (/discovery/.test(sh.cls) && sh.buttons.some((x) => x.k === 'c0') && !flags.skip.has(`look${sh.title}`)) { flags.skip.add(`look${sh.title}`); await first('looks', () => pic('looks')); b.think(3); return 'c0'; } // something half understood: look closer
  await first(`s${sh.cls.split(' ')[1]}${sh.title.slice(0, 9)}`, () => (once.size < 40 ? pic(`sheet-${sh.title.replace(/\W+/g, '').slice(0, 14)}`) : 0));
  if (/barter/.test(sh.cls)) { await barter(); return false; }
  if (/place|event/.test(sh.cls) && /Return to the ship/.test(sh.text)) { const k = sh.buttons.find((x) => /Forage|Dig|cart tracks/.test(x.t) && !flags.skip.has(sh.title + x.k)); if (k) { flags.skip.add(sh.title + k.k); b.think(1); return k.k; } return sh.buttons.at(-1).k; }
  if (/In the net|Cast the net/i.test(sh.text)) { const net = +(sh.text.match(/In the net\s*(\d+)/)?.[1] || 0); return net >= 6 ? 'c0' : sh.buttons.find((x) => /Cast the net|Let the net/.test(x.t))?.k; }
  if (/boarding/.test(sh.cls)) { const q = sh.buttons.find((x) => /Pistols/.test(x.t)), p = +(q?.t.match(/(\d+)%/)?.[1] || 50); return p >= 45 ? q?.k || 'c0' : sh.buttons.find((x) => /fall back/.test(x.t)).k; }
  const run = sh.buttons.find((x) => /^Run for it/.test(x.t)); if (run) { const foe = b.s.fleet.filter((f) => f.hostile).sort((p, q) => p.d - q.d)[0]; if (foe && foe.tier > able() && style !== 'lose') return run.k; }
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
    await first('pirate', () => pic('pirate')); const brave = style !== 'story' || foe.tier <= able() && s.hull > 55; if (foe.fought && brave || style === 'battle' && foe.d < 180 || style === 'lose' && foe.d < 180) { await fight(foe); flags.skip.add(foe.id); return 'again'; }
    if (!brave && foe.fought) { flags.skip.add(foe.id); b.note('FLEE', `${foe.name} tier ${foe.tier} at ${Math.round(foe.d)}, hull ${Math.round(s.hull)}`); }
  }
  if (/Hail the/.test(p) && !flags.skip.has(p) && o.trade !== false) { const n = s.fleet.find((f) => p.includes(f.name) && f.d < 60); flags.skip.add(p); if (n && n.kind !== 'navy' && (n.kind !== 'fisher' || style === 'trade') && (s.gold > 15 || s.cargo.length)) { await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; } }
  if (/Land at/.test(p) && !flags.skip.has(p) && (o.land ?? true)) { flags.skip.add(p); await pic('landing'); await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; }
  if (/Cast nets/.test(p) && !flags.skip.has(p)) { flags.skip.add(p); await pic('shoal'); await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; }
  if (p && !/Dock|Hail the|Land at|Cast nets|Board|spyglass|Parley/.test(p) && !flags.skip.has(p)) { flags.skip.add(p); await first('fun', () => pic('diversion')); await b.lift(); await b.tap('.prompt'); await b.run(0.1); await sheetsAtSea(); return 'again'; }
  // something odd in the water, not far off the track
  const odd = (s.i.targets || []).find((q) => q.kind === 'diversion'); if (odd && !flags.skip.has(`odd${odd.name}${b.voy}`) && D(odd, s.i) < 260) { flags.skip.add(`odd${odd.name}${b.voy}`); const t0 = b.sim; while (b.sim - t0 < 22 && b.s.mode === 'sea' && !b.s.paused && !(b.s.prompt && b.s.prompt !== p)) { const f = (b.s.i.targets || []).find((q) => q.kind === 'diversion'); if (!f || !b.sm.clear(b.s.i.x, b.s.i.z, f.x, f.z, 6)) break; await b.helm(Math.atan2(f.x - b.s.i.x, -(f.z - b.s.i.z))); await b.run(0.4); } return 'again'; }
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
  flags.skip.clear(); flags.hailed.clear();
  const w0 = lastWorth;  const t0 = b.t, sim0 = b.sim, g0 = b.s.gold, f0 = b.s.found.length, mark = b.fresh.length; b.voy = v; b.fresh.push({ t: b.t, sim: b.sim, big: true, what: 'cast off', mode: 'sea' }); await b.look(); await b.run(0.5); await first('sea', () => pic('sea'));
  const S = Object.fromEntries(SIGHTS.map((s) => [s.id, goal(s.lon, s.lat, s.name, { r: 8, done: (q) => q.found.includes(s.id) })])), plan = [], fd = (id) => b.s.found.includes(id);
  const o = { chase: trading() ? 320 : b.s.step === 4 ? 260 : style === 'story' ? 110 : 0 };
  if (b.s.step <= 3 && !fd('dover')) plan.push(S.tilbury, S.reculver, S.dover);
  const t = b.s.obj.target;
  if (t?.radius) { // a ring on the chart: to its middle, then the lookout leads to the sight
    const id = await b.page.evaluate((q) => window.__game.game.searchAreas().find((a) => Math.abs(a.lon - q.lon) + Math.abs(a.lat - q.lat) < 0.01)?.sight, t); if (id) plan.push(goal(t.lon, t.lat, 'the ring', { r: 60, done: (q) => q.found.includes(id) }), S[id]);
  }
  for (const q of b.s.quests.filter((x) => !x.ready && (x.points || x.target && x.type !== 'find'))) for (const pt of q.points || [q.target]) plan.push(goal(pt.lon, pt.lat, q.title, { r: 26, done: (z) => !z.quests.some((y) => y.id === q.id && !y.ready) }));
  if (t && !t.radius && b.s.step > 3 && !b.s.quests.some((q) => q.target && Math.abs(q.target.lon - t.lon) < 0.01)) for (const [p, q] of [[0, 0], [0.18, 0.06], [-0.1, 0.14], [0.2, -0.08]].slice(0, style === 'story' && !/Pike|Magpie/.test(b.s.obj.title) ? 1 : 4)) plan.push(goal(t.lon + p, t.lat + q, b.s.obj.title, { r: 24 }));
  if (style !== 'story' && !plan.length) plan.push(goal(1.35, 51.6, 'the estuary'));
  const left = plan.filter((p) => !p.done?.(b.s)); left.sort((p, q) => 0);
  for (const g of left) { if (b.s.mode !== 'sea') break; const d = await b.page.evaluate(() => window.__game.game.supplyDays()); if (d.food < 3.2 || d.water < 3.2 || b.s.hull < 35) { b.note('plan', `turn back: food ${d.food.toFixed(1)}d hull ${Math.round(b.s.hull)}`); break; } if (g.done?.(b.s)) continue; await leg(g, o); }
  // a trader does not go home with an empty hold
  if (trading() && b.s.mode === 'sea') for (const [lon, lat] of [[1.62, 51.52], [1.45, 51.72], [1.7, 51.75], [1.4, 51.5]]) { if (b.s.mode !== 'sea' || b.s.cargo.some((c) => !GOODS[c.id].english && c.cost * c.qty > 60) || b.s.hull < 45) break; const t = b.s.obj.target, d = t && t.lon > 0.2 ? [t.lon - 1.35, t.lat - 51.6] : [0, 0]; await leg(goal(lon + d[0], lat + d[1], 'a round of the ground', { r: 40 }), o); }
  if (b.s.mode === 'sea') { await first('chart', async () => { await b.tap('.rosebox'); await b.page.waitForTimeout(200); await pic('chart'); b.read(await b.sheet()); await b.press('x'); }); b.note('plan', 'home'); await leg({ ...home, name: 'London', r: 20, done: (s) => /Dock/.test(s.prompt || '') }, { ...o, land: false }); }
  if (b.s.mode === 'sea' && /Dock/.test(b.s.prompt || '')) { await b.tap('.prompt'); await b.run(0.1); }
  await b.settle(); const f = b.gaps(false, sim0).slice(0, 3), F = b.gaps(true, sim0).slice(0, 3);
  const tq = b.t; await first('arrive', () => pic('arrive')); wv = null; await b.sheets(quay(true)); await b.settle(); if (b.s.mode === 'sea') report.push({ v, what: 'turnaround on the quay', sec: Math.round(b.t - tq), gold: b.s.gold }); report.push({ v, what: 'voyage', min: +((b.t - t0) / 60).toFixed(1), sail: +((b.sim - sim0) / 60).toFixed(1), found: b.s.found.length - f0, gold: [g0, b.s.gold], earned: (wv ??= worth()) - w0, ship: b.s.cls, events: b.fresh.length - mark, gapAny: f.map((x) => `${Math.round(x.gap)}s ${x.after} -> ${x.then}`), gapBig: F.map((x) => `${Math.round(x.gap)}s ${x.after} -> ${x.then}`) }); lastWorth = wv; b.note('VOYAGE', JSON.stringify(report.at(-1)));
}
await b.start({ save: old?.state });
try {
  await b.look();
  if (old) { b.t = old.t || 0; spent = old.spent || 0; lastWorth = old.lastWorth ?? old.state.player.gold; b.reported = old.reported; await b.tap('.t-item.main'); await b.settle(); await b.run(0.6); await b.sheets(); } else {
    await pic('title'); b.think(3); await b.tap('.t-item.main'); await pic('new'); b.think(12); b.read(await b.sheet(), 0.2); await b.press('go'); await b.settle(); await b.run(0.6); await pic('letter'); await b.sheets(); await b.run(0.6); await pic('city');
  }
  const v0 = old?.v || 0; for (let v = v0; v < v0 + +(A.voyages || 1); v++) { if (b.s.mode === 'city') await london(v); await voyage(v); if (A.out) fs.writeFileSync(A.out, JSON.stringify({ spent, lastWorth, v: v + 1, t: b.t, reported: b.reported, state: await b.page.evaluate(() => window.__game.game.state), log: b.log, report })); }
} catch (e) { b.note('CRASH', e.stack); await b.shot('crash').catch(() => {}); }
console.log(JSON.stringify({ report, words: b.words, taps: b.taps, minutes: +(b.t / 60).toFixed(1), lvl: b.s.lvl, gold: b.s.gold, found: b.s.found, step: b.s.step, errors: b.errors }, null, 1));
await b.stop();
