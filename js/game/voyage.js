/** Life at sea: supplies, events, discoveries, landings, fishing, leaving and arriving. */
import { LONDON, toWorld, toGeo } from '../core/geo.js';
import { SIGHTS, LANDINGS, FISHING } from './data/sights.js';
import { SEA_EVENTS, LANDING_ACTIONS } from './data/events.js';
import { GOODS } from './data/goods.js';
import { regionAt, REGIONS } from './data/seas.js';
import { clamp, pick, randInt, weighted, num } from './util.js';

export const CRUISE = 2.45; // the sea scene multiplies ship speed by this outside battle
export const EVENT_GAP = 0.9; // days; one day is 50 seconds, so at most one event in 45 s
const RANK = [null, { fame: 8, xp: 30, gold: 45 }, { fame: 14, xp: 55, gold: 95 }, { fame: 22, xp: 85, gold: 170 }, { fame: 36, xp: 130, gold: 290 }];
export const sightReward = (s) => RANK[s.rank];

export function installVoyage(G) {
  G.public.push('seaTick', 'discoverAt', 'openLanding', 'fish', 'arriveLondon', 'departLondon', 'dailyUse', 'supplyDays', 'pilotQuote', 'pilotHome', 'unreported');
  const S = () => G.state;
  G.goodName = (id) => GOODS[id].name;
  G.supplyDays = () => { const u = G.dailyUse(); return { food: S().ship.food / u, water: S().ship.water / u }; };
  G.tired = (n) => { S().ship.fatigue = clamp(S().ship.fatigue + n, 0, 100); };

  const warnOnce = (key, on, text, kind = 'bad') => {
    if (!on) { if (G.rt.warned[key]) delete G.rt.warned[key]; return; }
    if (!G.rt.warned[key]) { G.rt.warned[key] = true; G.toast(text, kind); G.sfx('bell'); }
  };
  /** Uses supplies and moves the clock. */
  G.passDays = (d, info = {}) => {
    const s = S(), sh = s.ship, use = G.dailyUse(), st = G.shipStats();
    s.day += d;
    sh.food = Math.max(0, sh.food - use * d); sh.water = Math.max(0, sh.water - use * d);
    const share = clamp((st.crewMin * 1.8) / Math.max(1, sh.crew), 0.6, 2.2);
    G.tired((5.5 * share + (info.storm ? 14 : 0)) * d);
    let m = -0.8;
    if (sh.food <= 0) m -= 14; if (sh.water <= 0) m -= 20;
    if (sh.fatigue > 70) m -= 5;
    if (info.storm) m -= 3;
    G.addMorale(m * d);
    if (sh.food <= 0 || sh.water <= 0) {
      G.rt.starve = (G.rt.starve || 0) + d * (sh.water <= 0 ? 1.4 : 0.7);
      if (G.rt.starve > 1.6) { G.rt.starve = 0; if (sh.crew > 1) { G.loseCrew(Math.max(1, Math.round(sh.crew * 0.08))); G.toast(sh.water <= 0 ? 'A sailor has died of thirst. Find water at a landing place.' : 'A sailor has died of hunger. Fish, forage or buy food.', 'bad'); } }
    } else G.rt.starve = 0;
  };
  G.seaTick = (dt, info = {}) => {
    const s = S(), sh = s.ship;
    if (!s || !(dt > 0)) return;
    dt = Math.min(dt, 1);
    const weather = String(info.weather?.name ?? info.weather ?? 'clear'), storm = /storm|gale/i.test(weather);
    info = { ...info, weather, storm, windSpeed: num(info.windSpeed) };
    if (Number.isFinite(info.x)) { s.pos.x = info.x; s.pos.z = info.z; s.pos.heading = num(info.heading, s.pos.heading); }
    G.passDays(dt, info);
    if (storm) {
      const k = 1 - Math.min(0.7, G.fx('storm')), sail = num(info.sail, 0.5);
      sh.hull = Math.max(8, sh.hull - G.shipStats().maxHull * 0.045 * (0.4 + sail) * k * dt);
      if (sail > 0.6) sh.sails = Math.max(0.25, sh.sails - 0.12 * k * dt);
    }
    const d = G.supplyDays(), max = G.shipStats().maxHull;
    warnOnce('storm', storm && num(info.sail, 0) > 0.6, 'Storm! Shorten sail before the canvas goes.');
    warnOnce('water', d.water < 3, 'Water for less than 3 days. Land at a cove or turn for home.');
    warnOnce('food', d.food < 3, 'Food for less than 3 days. Fish, forage or turn for home.');
    warnOnce('tired', sh.fatigue > 75, 'The crew are worn out. Rest at a landing place, or sail for home.');
    warnOnce('hull', sh.hull < max * 0.35, 'The hull is badly hurt. Mend at a landing place or in London.');
    G.questEvent('at', s.pos);
    if (G.rt.battle) return;
    const region = regionAt(s.pos.x, s.pos.z);
    if (region !== G.rt.region) { if (G.rt.region) G.toast(REGIONS[region].name, 'place'); G.rt.region = region; }
    if (sh.crew < 2 || (sh.water <= 0 && sh.food <= 0 && sh.morale <= 0)) return G.towHome('The crew can do no more. A passing hoy finds you drifting and takes you in tow.');
    // Random events: none on the first leg, then about one in 60-80 seconds, never two within 45 s.
    if (s.day - G.rt.lastEvent > EVENT_GAP && Object.keys(s.discoveries).length && !info.nearLand && G.rng() < dt * 1.6) {
      G.rt.lastEvent = s.day;
      const e = weighted(G.rng, SEA_EVENTS.map((ev) => ({ ev, w: ev.id === G.rt.lastId ? 0 : ev.w(G, info) }))).ev;
      G.rt.lastId = e.id;
      if (e.toast) { e.fx(G); G.toast(e.toast, e.kind || 'good'); } else G.eventPanel(e.panel);
    }
  };
  /** Turns event data into a panel with run() choices. */
  G.eventPanel = (p, onDone) => {
    const outcome = (text, good) => { G.panel({ type: 'event', icon: p.icon, title: p.title, text, good, outcome: true, choices: [{ label: 'Carry on', cancel: true, run() { onDone?.(); } }] }); };
    G.panel({ type: 'event', icon: p.icon, title: p.title, text: p.text, choices: p.choices.map((c) => {
      const cost = c.cost?.(G) || 0;
      return { label: c.label, hint: c.hint, odds: c.p ? G.chance(c.p) : null, disabled: cost > S().player.gold,
        run() { if (c.p) { const w = G.roll(c.p); outcome((w ? c.win : c.lose)(G), w); } else outcome(c.run(G), true); } };
    }) });
  };

  // ---- discoveries -------------------------------------------------------
  G.discoverAt = (id) => {
    const s = S(), x = SIGHTS.find((o) => o.id === id);
    if (!x || s.discoveries[id]) return false;
    const r = RANK[x.rank], first = !Object.keys(s.discoveries).length;
    s.discoveries[id] = s.day; s.known[id] = true;
    s.rumours = s.rumours.filter((u) => u.id !== id);
    if (first) G.rt.lastEvent = s.day;
    G.addFame(r.fame); G.addMorale(8); G.sfx('discover');
    G.log(`Discovered ${x.name}.`);
    G.emit('discovery', x);
    G.panel({ type: 'discovery', sight: x, reward: { fame: r.fame, xp: r.xp, report: G.reportPay(x) }, count: Object.keys(s.discoveries).length, total: SIGHTS.length });
    G.addXp('adventure', r.xp);
    G.questEvent('found', id); G.storyEvent('found', id);
    return true;
  };
  G.reportPay = (x) => Math.round(RANK[x.rank].gold * (1 + G.fx('reward')));
  G.unreported = () => SIGHTS.filter((x) => S().discoveries[x.id] && !S().reported[x.id]).map((x) => ({ ...x, pay: G.reportPay(x) }));

  // ---- landings ----------------------------------------------------------
  G.openLanding = (id) => {
    const l = LANDINGS.find((o) => o.id === id); if (!l) return;
    const s = S(), used = ((s.flags.landings ||= {})[id] ||= {});
    const fresh = (k) => !(s.day - (used[k] ?? -99) < 3);
    const again = () => G.openLanding(id);
    const done = (icon, title, text, good = true) => G.panel({ type: 'event', icon, title, text, good, outcome: true, choices: [{ label: 'Back to the beach', cancel: true, run: again }] });
    const act = {
      water() {
        const want = Math.max(0, Math.ceil(G.dailyUse() * 12 - s.ship.water)), n = Math.min(want, G.cargoFree());
        s.ship.water += n; G.sfx('splash');
        done('water', 'Sweet water', n ? `The casks come back full. Water +${n}` : want ? 'There is no room in the hold for another cask.' : 'Every cask is full already.');
      },
      forage() {
        used.forage = s.day; s.flags.freshDay = s.day;
        if (G.roll(LANDING_ACTIONS.forage.p)) { const n = Math.min(G.cargoFree(), Math.max(3, Math.round(G.dailyUse() * randInt(G.rng, 3, 6)))); s.ship.food += n; G.addMorale(5); done('food', 'A good haul', `Sea beet, samphire, eggs and a goose that took it personally. Food +${n}`); } else { G.addMorale(-3); done('food', 'Slim pickings', 'One turnip, and a farmer who says that it is his turnip.', false); }
      },
      rest() { used.rest = s.day; G.passDays(0.5); s.ship.fatigue = Math.max(0, s.ship.fatigue - 45); G.addMorale(8); const st = G.shipStats(), h = Math.min(Math.round(st.maxHull * 0.15), Math.max(0, Math.floor(st.maxHull * 0.75 - s.ship.hull))); s.ship.hull += h; done('crew', 'Boots off', `The crew sleep on something that does not move. Fatigue -45, morale +8${h ? `, and the carpenter mends the hull by ${h}` : ''}`); },
      dig() {
        used.dig = s.day; G.tired(6);
        if (G.roll(LANDING_ACTIONS.dig.p)) {
          const g = randInt(G.rng, 25, 60) * REGIONS[regionAt(toWorld(l.lon, l.lat).x, toWorld(l.lon, l.lat).z)].danger;
          G.addGold(g); G.addXp('adventure', 10); done('chest', 'Something wooden', pick(G.rng, [`A small chest with ${g} crowns and a note: "Do not spend it all at once, Agnes."`, `Roman silver, green with age. A dealer would give ${g} crowns, and you decide that you have.`, `A smuggler's rainy-day purse. It is raining. ${g} crowns.`]));
        } else done('spade', 'A very good hole', pick(G.rng, ['You find clay, then more clay. The crew name the hole after you.', 'You find an old boot and, further down, a second old boot. They do not match.']), false);
      },
      locals() {
        used.locals = s.day;
        const good = pick(G.rng, ['wine', 'aqua', 'salt', 'tin']), n = Math.min(randInt(G.rng, 4, 8), Math.max(1, G.cargoFree())), price = Math.max(3, Math.round(GOODS[good].base * 0.42));
        if (!G.roll(LANDING_ACTIONS.locals.p)) {
          const loss = Math.min(s.player.gold, Math.round(20 + s.player.gold * 0.06));
          G.panel({ type: 'event', icon: 'lantern', title: 'The wrong lantern', text: 'It is not the smugglers. It is the customs men, and they are bored.', choices: [
            { label: `Pay a "beach fee" of ${loss} crowns`, disabled: !loss, run() { G.addGold(-loss); done('lantern', 'All in order', 'They write you a receipt for one beach.'); } },
            { label: 'Run for the boat', odds: G.chance(0.6), run() { if (G.roll(0.6)) done('boat', 'Nicely rowed', 'They shout after you, mostly about posture.'); else { const c = G.loseCrew(1); G.addMorale(-5); done('boat', 'One short', c ? 'One of your hands trips over a bucket and is arrested. Crew -1' : 'You get away with a wet coat.', false); } } }] });
          return;
        }
        G.panel({ type: 'event', icon: 'lantern', title: 'Gentlemen of the night', text: `Six men, one donkey and no names. They have ${GOODS[good].name.toLowerCase()} that has never met a customs officer: ${n} at ${price} crowns each.`, choices: [
          { label: `Buy all ${n} for ${n * price} crowns`, hint: `London pays about ${GOODS[good].base} each`, disabled: n * price > s.player.gold || G.cargoFree() < n, run() { G.addGold(-n * price); G.addCargo(good, n, price); G.addXp('trade', 8); G.questEvent('bought', {}); done('barrel', 'A quiet bargain', `The donkey gives you a look that says you will not be remembered. ${n} of ${GOODS[good].name}.`); } },
          { label: 'Ask what they have heard', run() { const t = G.rumour(); done('lantern', 'Talk is cheap', t); } },
          { label: 'Wish them good night', cancel: true, run: again }] });
      },
    };
    const left = Object.entries(LANDING_ACTIONS).filter(([k]) => k === 'water' || k !== 'locals' || true);
    G.panel({ type: 'event', icon: 'anchor', place: true, title: l.name, text: l.flavour, stats: true, choices: [
      ...left.map(([k, a]) => ({ label: a.label, icon: a.icon, hint: fresh(k) ? a.hint : 'Nothing more here for a few days', odds: a.p && fresh(k) ? G.chance(a.p) : null, disabled: k !== 'water' && !fresh(k), run: act[k] })),
      { label: 'Return to the ship', cancel: true, quiet: true, run() {} }] });
  };

  // ---- fishing: haul now, or push your luck --------------------------------
  G.fish = (id) => {
    const f = FISHING.find((o) => o.id === id); if (!f) return;
    const s = S(), used = (s.flags.fished ||= {});
    if (s.day - (used[id] ?? -99) < 2.5) return G.toast('These waters need a couple of days to fill again.', 'info');
    if (G.cargoFree() < 1) return G.toast('There is no room in the hold for fish.', 'bad');
    let net = 0, pulls = 0;
    const lvl = 1 + 0.06 * G.maxLvl(), name = GOODS[f.good].name.toLowerCase(), risk = () => [0, 0.12, 0.24, 0.38, 0.52, 0.66][Math.min(5, pulls)];
    const land = () => {
      const n = G.addCargo(f.good, net, 0); used[id] = s.day; s.flags.freshDay = s.day; G.tired(3 * pulls);
      const eat = Math.min(G.cargoFree(), Math.ceil(G.dailyUse() * 1.5)); s.ship.food += eat;
      G.questEvent('fish', n); G.addXp('trade', 4 + n); G.sfx('splash');
      G.panel({ type: 'event', icon: 'fish', title: 'Nets aboard', good: true, outcome: true, text: `You land ${n} barrels of ${name}, and the crew eat well. Food +${eat}`, choices: [{ label: 'Make sail', cancel: true, run() {} }] });
    };
    const step = (text) => G.panel({ type: 'event', icon: 'fish', place: true, title: f.name, text, meter: { label: 'In the net', value: net, max: Math.max(12, net + 4) }, choices: [
      ...(net ? [{ label: `Haul in ${net} barrels`, run: land }] : []),
      { label: net ? 'Let the net fill' : 'Cast the net', odds: pulls ? 1 - risk() : null, hint: pulls ? 'If it tears, half is lost' : 'The first cast is safe', run: cast },
      { label: net ? 'Haul in and leave' : 'Leave', cancel: true, quiet: true, run() { if (net) land(); } }] });
    const cast = () => {
      if (pulls && G.rng() < Math.max(0.03, risk() - G.fx('luck'))) { net = Math.floor(net / 2); used[id] = s.day; G.sfx('creak'); pulls++; if (net) return land(); return G.toast('The net tears and the catch swims off.', 'bad'); }
      pulls++; const got = Math.max(1, Math.round(randInt(G.rng, 2, 4) * f.rate * lvl)); net = Math.min(net + got, G.cargoFree()); G.sfx('splash');
      step(pick(G.rng, [`The net grows heavy: ${got} barrels more. The ropes are talking.`, `Silver everywhere. ${got} more barrels, and the winch begins to groan.`, `${got} more barrels, and a very surprised crab.`]));
    };
    step(f.good === 'oysters' ? 'Shallow water and good beds. The oysters are not expected to run.' : 'Gulls wheel over dark, busy water. The fish are here.');
  };

  // ---- leaving, arriving, losing -------------------------------------------
  G.departLondon = () => {
    const s = S(), sh = s.ship, st = G.shipStats(), reasons = [];
    if (sh.crew < st.crewMin) reasons.push(`Your ship needs ${st.crewMin} hands to sail. You have ${sh.crew}. Hire more at the tavern.`);
    if (G.cargoUsed() > st.cargo) reasons.push('She is overloaded. Sell or unload something.');
    const d = G.supplyDays();
    if (d.food < 2) reasons.push('Take on at least 2 days of food.');
    if (d.water < 2) reasons.push('Take on at least 2 days of water.');
    if (sh.hull < st.maxHull * 0.25) reasons.push('The hull will not stand the open sea. Have her mended.');
    if (!reasons.length) {
      s.flags.departDay = s.day; s.flags.departGold = s.player.gold; s.flags.departFound = Object.keys(s.discoveries).length; s.flags.freshDay = s.day; s.flags.profit = 0;
      G.rt.lastEvent = s.day; G.rt.warned = {}; G.rt.region = null; G.rt.battle = null;
      const p = toWorld(LONDON.lon, LONDON.lat); s.pos = { x: p.x, z: p.z, heading: Math.PI / 2 };
      G.storyEvent('depart', {});
    }
    return { ok: !reasons.length, reasons };
  };
  G.arriveLondon = () => {
    const s = S(), days = Math.max(0, s.day - (s.flags.departDay ?? s.day));
    G.rt.battle = null; G.rt.region = null;
    s.mode = 'city'; s.flags.voyages++;
    const bill = Math.round(s.ship.crew * days * 0.5 * (1 - G.fx('wage'))), paid = Math.min(bill, s.player.gold);
    if (paid) s.player.gold -= paid;
    if (paid < bill) G.addMorale(-15);
    s.ship.fatigue = 0; G.addMorale(12);
    s.flags.hullPct = s.ship.hull / G.shipStats().maxHull;
    s.bank.deposit = Math.min(s.bank.deposit * 1.002 ** days, s.bank.deposit + 100);
    G.refreshMarket(); G.checkDeliver(); G.refreshBoards();
    const reports = G.unreported(), ready = s.quests.active.filter((q) => q.ready);
    G.log(`Came home to London after ${Math.max(1, Math.round(days))} days.`);
    G.panel({ type: 'arrival', days, wages: paid, short: paid < bill, found: Object.keys(s.discoveries).length - (s.flags.departFound || 0), reports: reports.length, reportGold: reports.reduce((n, x) => n + x.pay, 0),
      ready: ready.map((q) => ({ title: q.title, guild: q.guild })), cargoValue: G.cargoValue(), news: G.marketNews(), towed: s.flags.towed || null });
    s.flags.towed = null;
    G.storyEvent('arrive', {});
  };
  /** Losing never ends the game: the ship is towed home at a price. */
  G.towHome = (text) => {
    const s = S(); if (s.flags.towed) return;
    const safe = s.bank.insured ? 0.5 : 1;
    const gold = Math.round(s.player.gold * 0.25 * safe);
    s.player.gold -= gold;
    const lost = [];
    for (const c of [...s.ship.cargo]) { const n = Math.ceil(c.qty * 0.5 * safe); G.takeCargo(c.id, n); lost.push(`${n} ${GOODS[c.id].name.toLowerCase()}`); }
    const st = G.shipStats();
    s.ship.hull = Math.max(s.ship.hull, Math.round(st.maxHull * 0.3)); s.ship.crew = Math.max(s.ship.crew, Math.min(st.crewMin, st.crewMax));
    s.ship.morale = Math.max(s.ship.morale, 35);
    const insured = !!s.bank.insured; s.bank.insured = 0;
    s.flags.towed = { gold, lost, insured }; s.mode = 'city';
    const p = toWorld(LONDON.lon, LONDON.lat); s.pos = { x: p.x, z: p.z, heading: Math.PI / 2 };
    G.log('Towed home to London, poorer and wiser.');
    G.rt.battle = null;
    G.emit('gameover', { text });
    G.panel({ type: 'event', icon: 'wreck', title: 'Towed home', good: false, outcome: true, text: `${text} It costs you ${gold} crowns${lost.length ? ` and ${lost.join(', ')}` : ''}.${insured ? ' Your insurance halves the loss.' : ''} The ship is safe, and so is your chart.`, choices: [{ label: 'Back to London', cancel: true, run() { G.emit('dock'); } }] });
  };
  /** A pilot takes the ship home while you sleep: costs a fee, supplies and the chance to trade on the way. */
  G.pilotQuote = () => {
    const s = S(), h = toWorld(LONDON.lon, LONDON.lat), { lon, lat } = toGeo(s.pos.x, s.pos.z);
    let dist = Math.hypot(s.pos.x - h.x, s.pos.z - h.z) * 1.25;
    if (lon < -3 && lat > 50.5) dist += 1800; // round Land's End
    const days = Math.max(0.5, dist / (G.shipStats().speed * CRUISE) / 50), use = G.dailyUse(), fee = Math.round(10 + days * 6);
    let why = null;
    if (G.rt.battle) why = 'Not while there is an enemy near.';
    else if (s.ship.food < use * days || s.ship.water < use * days) why = `You need ${Math.ceil(days)} days of food and water.`;
    else if (s.player.gold < fee) why = 'You cannot pay the pilot.';
    return { days, fee, ok: !why, why };
  };
  G.pilotHome = () => {
    const q = G.pilotQuote(); if (!q.ok) return q;
    G.addGold(-q.fee); G.passDays(q.days); G.emit('dock'); return q;
  };
}
