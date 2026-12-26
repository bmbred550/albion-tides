/** Ships met at sea, gunfire, boarding and prizes. */
import { toWorld } from '../core/geo.js';
import { packOf } from './data/packs.js';
import { regionAt, REGIONS, MERCHANT_FLAGS, SHIP_NAMES, FISHER_NAMES, NAVY_NAMES, PIRATE_NAMES, PIRATE_TIERS, VILLAINS } from './data/seas.js';
import { PATROL_NAMES, TURTLER_NAMES } from './data/indies.js';
import { STORY } from './data/story.js';
import { GOODS } from './data/goods.js';
import { GIFTS } from './data/gifts.js';
import { TUNE } from './data/tuning.js';
import { clamp, pick, rand, randInt } from './util.js';

export const BOARD_AT = 0.45; // share of hull left at which an enemy may be boarded
let serial = 1;
/** Who fishes and who keeps the peace in a sea: { flag, names }, or one for each region. */
const CREWS = { home: { fishers: { flag: 'england', names: FISHER_NAMES }, navy: { flag: 'england', names: NAVY_NAMES } }, indies: { fishers: { flag: 'spain', names: TURTLER_NAMES }, navy: { flag: 'spain', names: PATROL_NAMES } } };

export function installBattle(G) {
  const locals = (kind, region) => { const id = REGIONS[region].chart || 'home', c = (CREWS[id] || packOf(id))?.[kind] || CREWS.home[kind], q = c[region] || c; return { name: pick(G.rng, q.names), flag: q.flag }; };
  G.public.push('spawnNpc', 'hailShip', 'battleStart', 'playerHit', 'npcHit', 'battleEnd', 'boardable', 'board', 'boardOdds', 'wantedNear', 'challenged', 'sizeUp');
  const S = () => G.state;

  /** The pirates of a sea that has its own: `pirate` in its pack. */
  const locale = (region) => packOf(REGIONS[region]?.chart)?.pirate;
  const makePirate = (rng, tier, region, over = {}) => {
    const t = PIRATE_TIERS[tier], k = rand(rng, 0.92, 1.08);
    const hull = Math.round((over.hull || t.hull) * (over.hull ? 1 : k));
    return { id: `n${serial++}`, kind: 'pirate', cls: t.cls, name: pick(rng, locale(region)?.names || PIRATE_NAMES), flag: locale(region)?.flag || 'black', hull, maxHull: hull, guns: t.guns, gunDamage: t.gunDamage, gunRange: t.gunRange,
      speed: t.speed * k, turn: t.turn, crew: Math.round(t.crew * k), maxCrew: Math.round(t.crew * k), gold: Math.round(t.gold * rand(rng, 0.8, 1.25)), goods: G.stockFor(rng, region, 0.06 + 0.09 * tier), hostile: true, mood: 'angry', tier, region };
  };
  /** Still sailing about? The sea scene takes a ship's 3D object out of the scene when it drops the ship. */
  const abroad = (o) => !!o && !o.npc.done && o.npc.mood !== 'paid' && (o.npc.rt?.ship?.object ? !!o.npc.rt.ship.object.parent : S().day - o.day < 0.15);
  const pirateAbout = () => (G.rt.pirates = (G.rt.pirates || []).filter(abroad)).length;
  const track = (npc) => { (G.rt.pirates ||= []).push({ npc, day: S().day }); return npc; };
  const villain = (rng, v) => { const d = VILLAINS[v]; return { ...makePirate(rng, d.tier, d.region, { hull: d.hull }), name: d.ship, captain: d.name, villain: v, gold: d.gold || PIRATE_TIERS[d.tier].gold * 1.6, brag: d.brag, boss: true }; };
  /** Villains and hunted pirates whose mark is near, one at a time until battle level 3. */
  G.wantedNear = ({ x, z } = {}) => {
    const out = [], s = S(); if (!Number.isFinite(x)) return out;
    const add = (key, lon, lat, make, reach = 600) => {
      const p = toWorld(lon, lat), old = G.rt.spawned[key]; if (Math.hypot(p.x - x, p.z - z) > reach || abroad(old)) return;
      out.push({ key, lon, lat, npc: () => { const npc = make(); G.rt.spawned[key] = { npc, day: s.day }; return track(npc); } });
    };
    if (s.player.lvl.battle < 3 && G.rt.battle && !G.rt.battle.done) return out;
    const st = STORY[s.story.step], names = new Set(); if (st?.villain) names.add(st.villain);
    for (const q of s.quests.active) {
      if (q.type !== 'hunt' || q.ready) continue;
      if (q.villain) names.add(q.villain); else if (q.target) add(`hunt:${q.id}:${q.have}`, q.target.lon, q.target.lat, () => ({ ...makePirate(G.rng, q.tier, q.region), quest: q.id }));
    }
    // The villain of the story does not ambush a captain who is out on other business: only on the very mark.
    for (const v of names) add(v, ...VILLAINS[v].at, () => villain(G.rng, v), st?.villain === v && s.quests.tracked && !s.quests.active.some((q) => q.villain === v) ? 150 : 600);
    return out;
  };
  G.spawnNpc = (rng = G.rng, { x, z } = {}) => {
    if (G.chart().ice) return null;   // nobody else has ever been there
    const region = regionAt(x, z), R = REGIONS[region];
    const lvl = S().player.lvl;
    const early = Object.keys(S().discoveries).length < 2 && S().story.step < 5;
    const P = TUNE.pirates, most = lvl.battle < P.bigAt ? 1 : lvl.battle < P.hugeAt ? 2 : 3, rest0 = S().day - (G.rt.pirateDay ?? -9) < (lvl.battle < P.bigAt ? P.rest : P.restLater);
    const roll = rng(), pPirate = early || rest0 || pirateAbout() >= most ? 0 : P.base + P.danger * R.danger;
    if (roll < pPirate) {
      const cap = Math.min(4, 1 + Math.floor(Math.max(lvl.battle, G.maxLvl() - 2) / 3));
      return track(makePirate(rng, clamp(randInt(rng, R.danger - 1, R.danger), 1, cap), region));
    }
    const rest = (roll - pPirate) / (1 - pPirate);
    if (rest < (G.soughtGood(region) ? 0.86 : 0.64)) { // the trade ground of the followed goal is busy
      const flag = pick(rng, MERCHANT_FLAGS[region]), hull = Math.round(rand(rng, 90, 170));
      return { id: `n${serial++}`, kind: 'merchant', cls: pick(rng, ['hoy', 'flyboat', 'barque']), name: pick(rng, SHIP_NAMES[flag]), flag, hull, maxHull: hull, guns: 4, gunDamage: 5, gunRange: 28, speed: rand(rng, 6, 8), turn: 0.35,
        crew: randInt(rng, 8, 16), maxCrew: 16, gold: randInt(rng, 60, 180), goods: G.stockFor(rng, region, 1, true), wants: G.wantsFor(rng, region), stubborn: rand(rng, -0.05, 0.15), hostile: false, mood: 'calm', region };
    }
    if (rest < (G.soughtGood(region) ? 0.95 : 0.86)) return { id: `n${serial++}`, kind: 'fisher', cls: 'balinger', ...locals('fishers', region), hull: 50, maxHull: 50, guns: 0, gunDamage: 0, gunRange: 0, speed: rand(rng, 3, 5), turn: 0.4, crew: 5, maxCrew: 5, gold: 10,
      goods: [{ id: rng() < 0.6 ? 'herring' : 'stockfish', qty: randInt(rng, 5, 10), price: 8 }].map((g) => ({ ...g, price: Math.round(GOODS[g.id].base * 0.55) })), wants: [], hostile: false, mood: 'calm', region };
    return { id: `n${serial++}`, kind: 'navy', cls: 'pinnace', ...locals('navy', region), hull: 180, maxHull: 180, guns: 12, gunDamage: 8, gunRange: 38, speed: 9, turn: 0.5, crew: 40, maxCrew: 40, gold: 100, goods: [], wants: [], hostile: false, mood: 'calm', region };
  };

  /** The enemy lose interest. */
  G.breakOff = (npc) => leave(npc);
  const leave = (npc) => { npc.hostile = false; npc.mood = 'paid'; npc.fought = false; if (G.rt.battle === npc) G.rt.battle = null; G.rt.pirateDay = S().day; };
  /** What the lookout makes of her, next to our own ship. */
  G.sizeUp = (npc) => { const st = G.shipStats(), us = (S().ship.hull * st.cannons * st.gunDamage) / st.reload, them = (npc.hull * npc.guns * npc.gunDamage) / 5.6, k = us / Math.max(1, them); return k > 2.4 ? 'an easy fight' : k > 1.15 ? 'an even fight' : k > 0.6 ? 'a hard fight' : 'a fight you would lose'; };
  // ---- a fight in one roll, for captains who would rather be exploring ----------------------
  const gunner = (npc) => { const st = G.shipStats(), us = (S().ship.hull * st.cannons * st.gunDamage) / st.reload, them = (npc.hull * npc.guns * npc.gunDamage) / 5.6, k = Math.log2(us / Math.max(1, them)), n = clamp(Math.round(k * 4), -9, 7); return { skill: 'hand', dc: TUNE.gunner.dc, past: 'privateer', mate: 'gunner', mods: [{ label: k > 0 ? 'The stronger ship' : 'The weaker ship', n }, { label: 'Gunnery', n: Math.floor(S().player.lvl.battle / 3) }] }; };
  const quickFight = (npc) => G.attempt({ title: 'Leave it to the master gunner', icon: 'swords', check: gunner(npc), settle: (r) => {
    const st = G.shipStats(), T = TUNE.gunner, bad = r.ok ? (r.crit ? 0.2 : 0.55) : 1.6; npc.fought = true; npc.mood = 'fight';
    const hull = Math.round(st.maxHull * T.hull * bad * rand(G.rng, 0.7, 1.2)), crew = G.loseCrew(Math.round(S().ship.crew * T.crew * bad * rand(G.rng, 0.5, 1.2)));
    if (r.ok) { G.hurtHull(hull); return { text: `He asks everybody to be quiet, licks his thumb, and holds it up. Then it is very loud. When the smoke goes, so has the quarrel. Hull -${hull}${crew ? `, crew -${crew}` : ''}`, then: () => G.battleEnd({ npc, result: r.crit ? 'captured' : 'won', lost: crew }) }; }
    if (S().ship.hull - hull <= st.maxHull * 0.08) return { text: 'The master gunner does all that can be done with the guns that he has. It is not enough.', then: () => { G.rt.battle = npc; G.battleEnd({ npc, result: 'lost' }); } };
    G.hurtHull(hull); const g = Math.min(S().player.gold, Math.round(20 + S().player.gold * 0.15)); G.addGold(-g); return { text: `He was a very good gunner on his last ship. The pirates come aboard, help themselves to ${g} crowns, and leave a receipt. Hull -${hull}${crew ? `, crew -${crew}` : ''}`, then: () => leave(npc) };
  } });
  /** Fight, pay, bluff or run. Always the first word from a pirate. */
  const parley = (npc) => {
    npc.greeted = true;
    const toll = Math.round((25 + S().player.gold * 0.12) * (1 + (npc.tier - 1) * 0.25)), T = pick(G.rng, [
      { label: 'Hoist the plague flag', p: 0.5, skill: 'nerve', past: 'player', win: 'He reads the flag, turns green, and leaves in the direction of soap.', lose: 'He has had the plague, he shouts, and it was overrated. Run out the guns!' },
      { label: 'Ask after his mother', p: 0.45, skill: 'tongue', win: 'He bursts into tears. She has not written since Easter. He sails home to see her.', lose: 'That was the wrong thing to ask. Run out the guns!' },
      { label: 'Salute the fleet behind him', p: 0.48, skill: 'nerve', past: 'privateer', win: 'He looks round, sees several clouds, and does not wait to count them.', lose: 'He does not look round. Nobody has looked round since 1571. Run out the guns!' }]);
    const fight = () => { npc.mood = 'fight'; G.battleStart(npc); }, own = !npc.boss && !npc.villain && npc.flag !== 'black' ? locale(npc.region) : null;
    G.panel({ type: 'event', icon: 'pirate', pic: npc.villain ? `villain-${npc.villain}` : 'pirate', theme: 'battle', title: npc.captain ? `${npc.captain}, in the ${npc.name}` : `The ${npc.name}`, text: `${npc.brag ? `"${npc.brag}"` : `"${(own?.brag || 'Fair weather for it! {n} crowns, Captain, and we shall say no more.').replace('{n}', toll)}"`} She has ${npc.guns} guns. Your lookout calls it ${G.sizeUp(npc)}.`, choices: [
      ...(own?.pass && G.hasTool(own.pass) ? [{ label: `Show him ${GIFTS[own.pass].name.replace(/^The /, 'the ')}`, icon: GIFTS[own.pass].icon, run() { leave(npc); G.addMorale(4); G.panel({ type: 'event', icon: GIFTS[own.pass].icon, title: npc.name, outcome: true, good: true, text: own.turned, rewards: ['Morale +4'], choices: [{ label: 'Good day to him too', cancel: true, run() {} }] }); } }] : []),
      { label: 'Answer with the guns', run: fight },
      ...(npc.boss ? [] : [{ label: `Pay ${toll} crowns`, disabled: toll > S().player.gold, run() { G.addGold(-toll); leave(npc); G.toast('He counts it twice and sails away whistling.', 'info'); } },
        { label: T.label, check: G.odds(T), run() { G.attempt({ title: T.label, icon: 'pirate', check: T, settle: (r) => { if (!r.ok) return { text: T.lose, label: 'Run out the guns', then: fight }; leave(npc); G.addMorale(6); return { text: `${T.win} Morale +6` }; } }); } }]),
      { label: 'Leave it to the master gunner', hint: 'One roll decides the whole fight', check: G.odds(gunner(npc)), run: () => quickFight(npc) },
      { label: 'Run for it', hint: 'The crew find a little extra speed', cancel: true, quiet: true, run() { npc.mood = 'run'; G.toast('All hands to the sheets! Put her stern to him.', 'battle'); } }] });
  };
  /** The sea scene asks when a hostile pirate first comes close. true: a panel is open. */
  G.challenged = (npc) => { if (!npc || npc.done || npc.greeted || npc.fought || !npc.hostile || npc.kind !== 'pirate') return false; parley(npc); return true; };
  G.hailShip = (npc) => {
    if (!npc || npc.done) return;
    if (npc.kind === 'pirate') { if (npc.mood === 'paid') return G.toast('He is counting your money, and waves.', 'info'); return parley(npc); }
    if (npc.kind === 'navy' && npc.flag === 'spain' && G.chart().world.id === 'indies') return G.meetPatrol(npc);
    if (npc.kind === 'navy') {
      const s = S(), ours = !npc.flag || npc.flag === 'england', need = Math.max(0, Math.ceil(G.dailyUse() * 5)), given = npc.helped, low = G.supplyDays().water < 4 || G.supplyDays().food < 4;
      return G.panel({ type: 'event', icon: 'flag', title: `${ours ? 'The Queen\'s' : 'The guard'} ship ${npc.name}`, text: given ? '"Still here, Captain? So are we. That is the job."' : '"All well, Captain? Keep your eyes open and your guns dry."', choices: [
        { label: 'Ask for news', disabled: given, run() { npc.helped = true; G.panel({ type: 'event', icon: 'flag', title: ours ? 'News from the Queen\'s ship' : 'News from the guard ship', outcome: true, good: true, text: G.rumour(), choices: [{ label: 'Thank them', cancel: true, run() {} }] }); } },
        { label: 'Ask for food and water', hint: low ? `${need} casks of each` : 'They only help ships in need', disabled: given || !low, run() { npc.helped = true; const n = Math.min(need, Math.floor(G.cargoFree() / 2)); s.ship.food += n; s.ship.water += n; G.toast(`Food +${n}, water +${n}, and a lecture on planning.`, 'good'); } },
        { label: 'Salute and sail on', cancel: true, quiet: true, run() {} }] });
    }
    if (npc.mood === 'angry') return G.toast('They answer with a rude gesture and more sail.', 'bad');
    G.meetSpeaker(npc); G.panel({ type: 'barter', npc });
  };

  // ---- gunfire -----------------------------------------------------------
  G.battleStart = (npc) => {
    if (!npc || npc.done || G.rt.battle === npc) return;
    const first = !npc.fought; npc.fought = true; npc.hostile = true; npc.mood = npc.kind === 'pirate' ? 'fight' : 'angry';
    if (!G.rt.battle) G.rt.battle = npc;
    if (first) {
      if (npc.kind !== 'pirate') { G.addFame(-10); npc.wronged = true; G.toast(`You fire on an honest ship. Fame -10`, 'bad'); }
      else G.toast(npc.brag && !npc.greeted ? `${npc.captain}: "${npc.brag}"` : `The ${npc.name} runs out her guns!`, 'battle');
      G.sfx('bell');
    }
  };
  /** One enemy ball has struck. damage defaults to the current enemy's gunDamage. */
  G.playerHit = ({ damage } = {}) => {
    const s = S(), sh = s.ship; if (s.flags.towed) return { hull: sh.hull };
    const base = Number.isFinite(damage) ? damage : G.rt.battle?.gunDamage || 6;
    const dmg = Math.max(0.5, base * rand(G.rng, 0.8, 1.2) * (1 - Math.min(0.5, G.fx('armour'))));
    sh.hull -= dmg; s.flags.hits = (s.flags.hits || 0) + 1;
    if (G.rng() < 0.1 * (base / 7)) { if (G.loseCrew(1)) G.toast('A splinter takes one of your crew.', 'bad'); }
    if (G.rng() < 0.12) sh.sails = Math.max(0.3, sh.sails - 0.04);
    G.addMorale(-0.6);
    if (!G.tender() && s.day >= s.life.abed && G.rng() < TUNE.life.splinter * (base / 7)) { const w = G.wound(TUNE.life.splinterDie + ((G.rt.battle?.tier || 1) > 2 ? 2 : 0), 'shot'); if (w) G.toast(`A splinter finds you.${w}`, 'bad'); }
    if (sh.hull <= 0) { sh.hull = 0; G.battleEnd({ npc: G.rt.battle, result: 'lost' }); return { hull: 0, lost: true }; }
    return { hull: sh.hull, damage: dmg };
  };
  /** One of our balls has struck. Perks are already part of shipStats().gunDamage. */
  G.npcHit = (npc, { damage } = {}) => {
    if (!npc || npc.done) return { hull: 0 };
    if (!npc.hostile || !npc.fought) G.battleStart(npc);
    const dmg = (Number.isFinite(damage) ? damage : G.shipStats().gunDamage) * rand(G.rng, 0.8, 1.2);
    npc.hull = Math.max(0, npc.hull - dmg);
    if (G.rng() < 0.22 && npc.crew > 2) npc.crew--;
    if (!npc.crippled && npc.hull > 0 && npc.hull <= npc.maxHull * BOARD_AT) { npc.crippled = true; G.toast(`The ${npc.name} is crippled. Come alongside to board her.`, 'battle'); }
    if (npc.hull <= 0) G.battleEnd({ npc, result: 'won' });
    return { hull: npc.hull, sunk: npc.hull <= 0, damage: dmg };
  };

  // ---- boarding ----------------------------------------------------------
  G.boardable = (npc) => !!npc && !npc.done && npc.hostile && npc.kind !== 'navy' && npc.hull > 0 && npc.hull <= npc.maxHull * BOARD_AT && S().ship.crew > 2 && !(S().day < (npc.repelled || 0));
  const strength = (n, morale, bonus) => n * (0.6 + morale / 160) * (1 + bonus);
  /** Chance to win the whole boarding fight, as shown to the player. */
  const boardRisk = (npc, bonus) => (G.tender() ? 0 : bonus ? 4 : TUNE.life.boardDie + (npc.boss ? 2 : 0));
  const boardCheck = (npc, bonus = 0) => {
    const us = strength(S().ship.crew, S().ship.morale, G.fx('board')), them = strength(npc.crew, 60 + (npc.boss ? 15 : 0) - 40 * (1 - npc.hull / npc.maxHull / BOARD_AT), 0);
    return { skill: 'nerve', p: clamp(1 / (1 + (them / us) ** 2.2), 0.05, 0.96), past: 'privateer', mods: bonus ? [{ label: 'Pistols first', n: bonus }] : [] };
  };
  G.boardOdds = (npc, bonus = 0) => G.odds(boardCheck(npc, bonus)).p;
  G.board = (npc) => {
    if (!G.boardable(npc)) return false;
    const s = S(), bonus = 2, yieldC = { skill: 'tongue', p: clamp(boardCheck(npc).p - 0.42 - (npc.boss ? 0.3 : 0), 0.03, 0.8) };
    /** One decision, one result. */
    const storm = (extra, pre, before = 0) => G.attempt({ title: `Boarding the ${npc.name}`, icon: 'swords', check: boardCheck(npc, extra), settle: (r) => {
      const win = r.ok, p = r.p, loss = G.loseCrew(win ? Math.round(s.ship.crew * rand(G.rng, 0, 0.16) * (1.2 - p)) : Math.max(1, Math.round(s.ship.crew * rand(G.rng, 0.14, 0.28))));
      if (win) return { text: r.crit ? 'You are over the rail before they have finished their sentence.' : `Over the rail, and through them.${!extra && G.rng() < TUNE.life.wonBoard ? G.wound(4, 'board') : ''}`, then: () => G.battleEnd({ npc, result: 'captured', lost: loss + before, note: pre }) };
      npc.crew = Math.max(2, Math.round(npc.crew * 0.72)); npc.repelled = s.day + 0.25; G.addMorale(-8);
      return { label: 'Back to the guns', text: `${pre} Your boarders come back faster than they went. Crew -${loss + before}. The enemy have lost men too, so load the guns and try again.${G.wound(boardRisk(npc, extra), 'board')}`.trim() };
    } });
    G.panel({ type: 'boarding', npc, title: `Boarding the ${npc.name}`, text: npc.boss ? '"Come across, then, and wipe your feet!"' : 'The hooks bite and the two hulls grind together. Your crew look to you.',
      us: { now: s.ship.crew, max: G.shipStats().crewMax, name: s.ship.name }, them: { now: npc.crew, max: Math.max(npc.maxCrew, npc.crew), name: npc.name }, choices: [
        { label: 'Charge!', hint: 'Straight over the rail, and you go first', check: G.odds(boardCheck(npc)), risk: boardRisk(npc, 0), run: () => storm(0, '') },
        { label: 'Pistols and bows first', hint: 'Better odds, and it costs you a hand or two', check: G.odds(boardCheck(npc, bonus)), risk: boardRisk(npc, bonus), run() { const l = G.loseCrew(Math.max(1, Math.round(s.ship.crew * 0.09))); npc.crew = Math.max(2, npc.crew - Math.round(s.ship.crew * 0.1)); G.sfx('hit'); storm(bonus, 'Smoke, shouting, and a good deal of ducking.', l); } },
        ...(!npc.asked ? [{ label: 'Call on them to yield', hint: 'No blood if it works. If not, you charge', check: G.odds(yieldC), run() { npc.asked = true; G.attempt({ title: 'Call on them to yield', icon: 'flag', check: yieldC, settle: (r) => (r.ok ? { text: 'A long pause. Then one cutlass goes down on the deck, and then all of them.', then: () => G.battleEnd({ npc, result: 'captured', lost: 0, yielded: true }) } : { text: '"Yield? We have only just started!" Something is thrown. It is a turnip.', label: 'Charge!', then: () => storm(0, '') }) }); } }] : []),
        { label: 'Cut the ropes and fall back', cancel: true, quiet: true, run() { npc.repelled = s.day + 0.15; } }] });
    return true;
  };

  // ---- the end of a fight --------------------------------------------------
  G.battleEnd = ({ npc, result, lost = 0, yielded, note } = {}) => {
    const s = S(); npc ||= G.rt.battle;
    if (result === 'lost') { if (npc) npc.done = true; G.rt.battle = null; return npc ? G.towHome('Your ship can fight no more. The enemy take what they can carry, and a fishing fleet takes you in tow.', TUNE.life.lostDie, 'shot') : G.towHome('She can take no more, and settles in the water. A fishing fleet takes you in tow.', TUNE.life.lostDie, 'storm'); }
    if (!npc) { G.rt.battle = null; return; }
    if (G.rt.battle === npc) G.rt.battle = null;
    if (npc.done) return;
    if (result === 'fled') { G.rt.pirateDay = s.day; if (npc.fought) G.toast(npc.kind === 'pirate' ? `The ${npc.name} is lost to sight.` : 'You break off.', 'info'); npc.fought = false; return; }
    npc.done = true; npc.hostile = false; G.rt.pirateDay = s.day; if (result === 'captured') npc.captured = true;
    const pirate = npc.kind === 'pirate', tier = npc.tier || 1, lines = [];
    let gold = Math.round(num0(npc.gold) * (result === 'captured' ? 1 : 0.5) * (1 + (result === 'captured' ? G.fx('loot') : 0)));
    const fame = pirate ? 6 + tier * 5 + (npc.boss ? 10 : 0) : -15, xp = pirate ? 22 + tier * 26 : 10;
    if (npc.villain) s.flags[`beat_${npc.villain}`] = true; if (npc.villain === 'sorley' && s.ship.classId === 'balinger') s.honours.sling = 1;
    if (pirate) s.flags.wins++;
    G.addFame(fame); G.addMorale(pirate ? 12 : -5);
    G.log(`${result === 'captured' ? 'Captured' : 'Sank'} the ${npc.name}${npc.captain ? `, ship of ${npc.captain}` : ''}.`, pirate && (npc.villain || tier > 2) ? 'swords' : null);
    const goods = (npc.goods || []).filter((g) => g.qty > 0).map((g) => ({ id: g.id, name: GOODS[g.id].name, qty: result === 'captured' ? g.qty : Math.ceil(g.qty * 0.35) }));
    // Experience, bounty and story count at once, so that closing the page cannot lose them.
    G.addXp('battle', xp); G.questEvent('win', npc);
    const base = { result, fame, xp, goods, lost, yielded, note, villain: npc.villain || null, name: npc.name, captain: npc.captain || null, kind: npc.kind };
    if (result === 'captured' && !npc.villain) {
      const pressed = pirate ? Math.max(0, Math.min(Math.round(npc.crew * 0.4), G.shipStats().crewMax - s.ship.crew)) : 0;
      G.openPrize({ type: 'prize', id: npc.id, ...base, gold, pressed });
    } else {
      G.addGold(gold); for (const g of goods) { const n = G.addCargo(g.id, g.qty, 0); if (n) lines.push(`${n} ${g.name}`); }
      G.panel({ type: 'battle', ...base, gold, taken: lines, title: result === 'captured' ? `The ${npc.name} is yours` : `The ${npc.name} goes down`, choices: [{ label: 'Make sail', cancel: true, run() {} }] });
    }
    G.storyEvent('win', npc); G.autosave();
  };
  /** What to do with a captured ship. Plain data, so that it survives a reload. */
  G.openPrize = (d) => {
    const s = S(), done = G.pend(d), gold = d.gold, ransom = Math.round(gold * 1.35), own = (n, extra) => () => { done(); G.addGold(n); extra?.(); G.autosave(); };
    const take = () => { const got = []; for (const g of d.goods || []) { const n = GOODS[g.id] ? G.addCargo(g.id, g.qty, 0) : 0; if (n) got.push(`${n} ${g.name}`); } if (got.length) G.toast(`Taken: ${got.join(', ')}`, 'good'); };
    G.panel({ ...d, type: 'battle', title: `The ${d.name} is yours`, choices: [
      { label: 'Empty her hold and her purse', hint: `${gold} crowns and all the goods you can carry`, cancel: true, run: own(gold, take) },
      { label: 'Send her in as a prize', hint: `${ransom} crowns, no goods, fame +6`, run: own(ransom, () => G.addFame(6)) },
      ...(d.pressed > 0 ? [{ label: `Offer honest work to ${d.pressed} of her crew`, hint: `${Math.round(gold * 0.6)} crowns and ${d.pressed} hands`, run: own(Math.round(gold * 0.6), () => { s.ship.crew = Math.min(G.shipStats().crewMax, s.ship.crew + d.pressed); }) }] : [])] });
  };
  const num0 = (v) => (Number.isFinite(v) ? v : 0);
}
