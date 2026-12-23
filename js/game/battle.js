/** Ships met at sea, gunfire, boarding and prizes. */
import { toWorld } from '../core/geo.js';
import { regionAt, REGIONS, MERCHANT_FLAGS, SHIP_NAMES, FISHER_NAMES, NAVY_NAMES, PIRATE_NAMES, PIRATE_TIERS, VILLAINS } from './data/seas.js';
import { STORY } from './data/story.js';
import { GOODS } from './data/goods.js';
import { clamp, pick, rand, randInt } from './util.js';

export const BOARD_AT = 0.45; // share of hull left at which an enemy may be boarded
let serial = 1;
export function installBattle(G) {
  G.public.push('spawnNpc', 'hailShip', 'battleStart', 'playerHit', 'npcHit', 'battleEnd', 'boardable', 'board', 'boardOdds');
  const S = () => G.state;

  const makePirate = (rng, tier, region, over = {}) => {
    const t = PIRATE_TIERS[tier], k = rand(rng, 0.92, 1.08);
    const hull = Math.round((over.hull || t.hull) * (over.hull ? 1 : k));
    return { id: `n${serial++}`, kind: 'pirate', cls: t.cls, name: pick(rng, PIRATE_NAMES), flag: 'black', hull, maxHull: hull, guns: t.guns, gunDamage: t.gunDamage, gunRange: t.gunRange,
      speed: t.speed * k, turn: t.turn, crew: Math.round(t.crew * k), maxCrew: Math.round(t.crew * k), gold: Math.round(t.gold * rand(rng, 0.8, 1.25)), goods: G.stockFor(rng, region, 0.45), hostile: true, mood: 'angry', tier, region };
  };
  /** Still sailing about? The sea scene takes a ship's 3D object out of the scene when it drops the ship. */
  const abroad = (o) => !!o && !o.npc.done && (o.npc.rt?.ship?.object ? !!o.npc.rt.ship.object.parent : S().day - o.day < 1.2);
  /** Villains wanted by the story or an active commission who live near this point. */
  const wanted = (x, z) => {
    const list = [];
    const st = STORY[S().story.step]; if (st?.villain) list.push(st.villain);
    for (const q of S().quests.active) if (q.villain && !q.ready) list.push(q.villain);
    return list.filter((id) => { const p = toWorld(...VILLAINS[id].at); return Math.hypot(p.x - x, p.z - z) < 420 && !abroad(G.rt.spawned[id]); });
  };
  G.spawnNpc = (rng = G.rng, { x, z } = {}) => {
    const region = regionAt(x, z), R = REGIONS[region], v = wanted(x, z)[0];
    if (v) {
      const d = VILLAINS[v]; 
      const npc = { ...makePirate(rng, d.tier, region, { hull: d.hull }), name: d.ship, captain: d.name, villain: v, gold: d.gold || PIRATE_TIERS[d.tier].gold * 1.6, brag: d.brag, boss: true };
      G.rt.spawned[v] = { npc, day: S().day }; return npc;
    }
    const lvl = S().player.lvl, hunting = S().quests.active.some((q) => q.type === 'hunt' && !q.ready && !q.villain && q.region === region);
    const early = Object.keys(S().discoveries).length < 2 && S().story.step < 5;
    const roll = rng(), pPirate = early ? 0 : hunting ? 0.5 : 0.13 + 0.03 * R.danger;
    if (roll < pPirate) {
      const cap = Math.min(4, 1 + Math.floor(Math.max(lvl.battle, G.maxLvl() - 2) / 3));
      const q = hunting && S().quests.active.find((o) => o.type === 'hunt' && o.region === region && !o.ready);
      return makePirate(rng, q ? q.tier : clamp(randInt(rng, R.danger - 1, R.danger), 1, cap), region);
    }
    const rest = (roll - pPirate) / (1 - pPirate);
    if (rest < 0.64) {
      const flag = pick(rng, MERCHANT_FLAGS[region]), hull = Math.round(rand(rng, 90, 170));
      return { id: `n${serial++}`, kind: 'merchant', cls: pick(rng, ['hoy', 'flyboat', 'barque']), name: pick(rng, SHIP_NAMES[flag]), flag, hull, maxHull: hull, guns: 4, gunDamage: 5, gunRange: 28, speed: rand(rng, 6, 8), turn: 0.35,
        crew: randInt(rng, 8, 16), maxCrew: 16, gold: randInt(rng, 60, 180), goods: G.stockFor(rng, region), wants: G.wantsFor(rng, region), stubborn: rand(rng, -0.05, 0.15), hostile: false, mood: 'calm', region };
    }
    if (rest < 0.86) return { id: `n${serial++}`, kind: 'fisher', cls: 'balinger', name: pick(rng, FISHER_NAMES), flag: 'england', hull: 50, maxHull: 50, guns: 0, gunDamage: 0, gunRange: 0, speed: rand(rng, 3, 5), turn: 0.4, crew: 5, maxCrew: 5, gold: 10,
      goods: [{ id: rng() < 0.6 ? 'herring' : 'stockfish', qty: randInt(rng, 5, 10), price: 8 }].map((g) => ({ ...g, price: Math.round(GOODS[g.id].base * 0.55) })), wants: [], hostile: false, mood: 'calm', region };
    return { id: `n${serial++}`, kind: 'navy', cls: 'pinnace', name: pick(rng, NAVY_NAMES), flag: 'england', hull: 180, maxHull: 180, guns: 12, gunDamage: 8, gunRange: 38, speed: 9, turn: 0.5, crew: 40, maxCrew: 40, gold: 100, goods: [], wants: [], hostile: false, mood: 'calm', region };
  };

  G.hailShip = (npc) => {
    if (!npc || npc.done) return;
    if (npc.kind === 'pirate') {
      const toll = Math.round(40 + S().player.gold * 0.15);
      return G.panel({ type: 'event', icon: 'pirate', title: `${npc.captain || 'Captain'} of the ${npc.name}`, text: npc.brag || `"Fair weather for it! ${toll} crowns, Captain, and we shall say no more."`, choices: [
        { label: 'Answer with the guns', run() { G.battleStart(npc); } },
        ...(npc.boss ? [] : [{ label: `Pay ${toll} crowns`, disabled: toll > S().player.gold, run() { G.addGold(-toll); npc.hostile = false; npc.mood = 'calm'; npc.done = true; G.rt.battle = null; G.toast('He counts it twice and sails away whistling.', 'info'); } }]),
        { label: 'Say nothing and sail on', cancel: true, quiet: true, run() {} }] });
    }
    if (npc.kind === 'navy') {
      const s = S(), need = Math.max(0, Math.ceil(G.dailyUse() * 5)), given = npc.helped, low = G.supplyDays().water < 4 || G.supplyDays().food < 4;
      return G.panel({ type: 'event', icon: 'flag', title: `The Queen's ship ${npc.name}`, text: given ? '"Still here, Captain? So are we. That is the job."' : '"All well, Captain? Keep your eyes open and your guns dry."', choices: [
        { label: 'Ask for news', disabled: given, run() { npc.helped = true; G.panel({ type: 'event', icon: 'flag', title: 'News from the Queen\'s ship', outcome: true, good: true, text: G.rumour(), choices: [{ label: 'Thank them', cancel: true, run() {} }] }); } },
        { label: 'Ask for food and water', hint: low ? `${need} casks of each` : 'They only help ships in need', disabled: given || !low, run() { npc.helped = true; const n = Math.min(need, Math.floor(G.cargoFree() / 2)); s.ship.food += n; s.ship.water += n; G.toast(`Food +${n}, water +${n}, and a lecture on planning.`, 'good'); } },
        { label: 'Salute and sail on', cancel: true, quiet: true, run() {} }] });
    }
    if (npc.mood === 'angry') return G.toast('They answer with a rude gesture and more sail.', 'bad');
    G.panel({ type: 'barter', npc });
  };

  // ---- gunfire -----------------------------------------------------------
  G.battleStart = (npc) => {
    if (!npc || npc.done || G.rt.battle === npc) return;
    const first = !npc.fought; npc.fought = true; npc.hostile = true; npc.mood = 'angry';
    if (!G.rt.battle) G.rt.battle = npc;
    if (first) {
      if (npc.kind !== 'pirate') { G.addFame(-10); npc.wronged = true; G.toast(`You fire on an honest ship. Fame -10`, 'bad'); }
      else G.toast(npc.brag ? `${npc.captain}: "${npc.brag}"` : `The ${npc.name} runs out her guns!`, 'battle');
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
  G.boardOdds = (npc, bonus = 0) => {
    const us = strength(S().ship.crew, S().ship.morale, G.fx('board') + bonus), them = strength(npc.crew, 60 + (npc.boss ? 15 : 0) - 40 * (1 - npc.hull / npc.maxHull / BOARD_AT), 0);
    return clamp(1 / (1 + (them / us) ** 2.2) + G.fx('luck'), 0.05, 0.96);
  };
  G.board = (npc) => {
    if (!G.boardable(npc)) return false;
    let round = 0, edge = 0;
    const s = S();
    const ask = (text) => G.panel({ type: 'boarding', npc, title: `Boarding the ${npc.name}`, text, us: { now: s.ship.crew, max: G.shipStats().crewMax, name: s.ship.name }, them: { now: npc.crew, max: Math.max(npc.maxCrew, npc.crew), name: npc.name }, odds: G.boardOdds(npc, edge), choices: [
      { label: 'Charge!', hint: 'Settle it now', odds: G.boardOdds(npc, edge), run: charge },
      ...(round < 2 ? [{ label: 'Pistols and bows first', hint: 'Thins both crews', run: volley }] : []),
      ...(!npc.asked ? [{ label: 'Call on them to yield', hint: 'No blood, if it works', odds: G.chance(clamp(G.boardOdds(npc, edge) - 0.42 - (npc.boss ? 0.3 : 0), 0.03, 0.8)), run: yieldTo }] : []),
      { label: 'Cut the ropes and fall back', cancel: true, quiet: true, run() { npc.repelled = s.day + 0.15; } }] });
    const charge = () => {
      const p = G.boardOdds(npc, edge), win = G.rng() < p;
      const loss = win ? Math.round(s.ship.crew * rand(G.rng, 0, 0.16) * (1.2 - p)) : Math.max(1, Math.round(s.ship.crew * rand(G.rng, 0.14, 0.28)));
      G.loseCrew(loss);
      if (win) return G.battleEnd({ npc, result: 'captured', lost: loss });
      npc.crew = Math.max(2, Math.round(npc.crew * 0.72)); npc.repelled = s.day + 0.25; G.addMorale(-8);
      G.panel({ type: 'event', icon: 'swords', title: 'Thrown back', good: false, outcome: true, text: `Your boarders come back faster than they went. Crew -${loss}. The enemy have lost men too, so load the guns and try again.`, choices: [{ label: 'Back to the guns', cancel: true, run() {} }] });
    };
    const volley = () => {
      round++; const a = Math.max(1, Math.round(Math.min(npc.crew - 2, s.ship.crew * rand(G.rng, 0.08, 0.2)))), b = Math.round(Math.min(s.ship.crew * 0.2, npc.crew * rand(G.rng, 0.02, 0.1)));
      npc.crew = Math.max(2, npc.crew - a); const l = G.loseCrew(b); edge += 0.05; G.sfx('hit');
      ask(`Smoke, shouting and a good deal of ducking. They lose ${a}, you lose ${l}.`);
    };
    const yieldTo = () => {
      const p = clamp(G.boardOdds(npc, edge) - 0.42 - (npc.boss ? 0.3 : 0), 0.03, 0.8); npc.asked = true;
      if (G.roll(p)) return G.battleEnd({ npc, result: 'captured', lost: 0, yielded: true });
      ask('"Yield? We have only just started!" Something is thrown. It is a turnip.');
    };
    ask(npc.boss ? '"Come across, then, and wipe your feet!"' : 'The hooks bite and the two hulls grind together. Your crew look to you.');
    return true;
  };

  // ---- the end of a fight --------------------------------------------------
  G.battleEnd = ({ npc, result, lost = 0, yielded } = {}) => {
    const s = S(); npc ||= G.rt.battle;
    if (result === 'lost') { if (npc) npc.done = true; G.rt.battle = null; return G.towHome('Your ship can fight no more. The enemy take what they can carry, and a fishing fleet takes you in tow.'); }
    if (!npc) { G.rt.battle = null; return; }
    if (G.rt.battle === npc) G.rt.battle = null;
    if (npc.done) return;
    if (result === 'fled') { if (npc.fought) G.toast(npc.kind === 'pirate' ? `The ${npc.name} is lost to sight.` : 'You break off.', 'info'); npc.fought = false; return; }
    npc.done = true; npc.hostile = false; if (result === 'captured') npc.captured = true;
    const pirate = npc.kind === 'pirate', tier = npc.tier || 1, lines = [];
    let gold = Math.round(num0(npc.gold) * (result === 'captured' ? 1 : 0.5) * (1 + (result === 'captured' ? G.fx('loot') : 0)));
    const fame = pirate ? 6 + tier * 5 + (npc.boss ? 10 : 0) : -15, xp = pirate ? 22 + tier * 26 : 10;
    if (npc.villain) s.flags[`beat_${npc.villain}`] = true;
    if (pirate) s.flags.wins++;
    G.addFame(fame); G.addMorale(pirate ? 12 : -5);
    G.log(`${result === 'captured' ? 'Captured' : 'Sank'} the ${npc.name}${npc.captain ? `, ship of ${npc.captain}` : ''}.`);
    const goods = (npc.goods || []).filter((g) => g.qty > 0).map((g) => ({ id: g.id, name: GOODS[g.id].name, qty: result === 'captured' ? g.qty : Math.ceil(g.qty * 0.35) }));
    const take = () => { for (const g of goods) { const n = G.addCargo(g.id, g.qty, 0); if (n) lines.push(`${n} ${g.name}`); } };
    const finish = () => { G.addXp('battle', xp); G.questEvent('win', npc); G.storyEvent('win', npc); };
    const base = { type: 'battle', result, npc, fame, xp, goods, lost, yielded, title: result === 'captured' ? `The ${npc.name} is yours` : `The ${npc.name} goes down` };
    if (result === 'captured' && !npc.villain) {
      const ransom = Math.round(gold * 1.35), pressed = Math.min(Math.round(npc.crew * 0.4), G.shipStats().crewMax - s.ship.crew);
      G.panel({ ...base, gold, choices: [
        { label: 'Empty her hold and her purse', hint: `${gold} crowns and all the goods you can carry`, cancel: true, run() { G.addGold(gold); take(); if (lines.length) G.toast(`Taken: ${lines.join(', ')}`, 'good'); finish(); } },
        { label: 'Send her in as a prize', hint: `${ransom} crowns, no goods, fame +6`, run() { G.addGold(ransom); G.addFame(6); finish(); } },
        ...(pirate && pressed > 0 ? [{ label: `Offer honest work to ${pressed} of her crew`, hint: `${Math.round(gold * 0.6)} crowns and ${pressed} hands`, run() { G.addGold(Math.round(gold * 0.6)); s.ship.crew += pressed; finish(); } }] : [])] });
    } else {
      G.addGold(gold); take();
      G.panel({ ...base, gold, taken: lines, choices: [{ label: 'Make sail', cancel: true, run: finish }] });
    }
  };
  const num0 = (v) => (Number.isFinite(v) ? v : 0);
}
