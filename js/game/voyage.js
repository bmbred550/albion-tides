/** Life at sea: supplies, events, discoveries, landings, fishing, leaving and arriving. */
import { adventureById } from './data/adventures.js';
import { LONDON, chartAt, chartOf, harbourById, portNear, toWorld } from '../core/geo.js';
import { WORLD_SIGHTS, WORLD_LANDINGS, WORLD_FISHING } from './data/sights.js';
import { FAR_LANDINGS, FAR_ASHORE } from './data/indies.js';
import { SEA_EVENTS, LANDING_ACTIONS } from './data/events.js';
import { GOODS } from './data/goods.js';
import { packOf } from './data/packs.js';
import { regionAt, REGIONS } from './data/seas.js';
import { SHIPS } from './data/ships.js';
import { routeLength } from './explore.js';
import { TUNE } from './data/tuning.js';
import { clamp, pick, randInt, weighted, num, plural } from './util.js';

export const CRUISE = TUNE.sea.cruise; // the sea scene multiplies ship speed by this outside battle
export const EVENT_GAP = TUNE.sea.eventGap; // days; one day is 50 seconds, so at most one event in 45 s
const RANK = TUNE.find;
export const sightReward = (s) => RANK[s.rank];

export function installVoyage(G) {
  G.public.push('seaTick', 'discoverAt', 'openLanding', 'fish', 'arriveLondon', 'departLondon', 'dailyUse', 'supplyDays', 'pilotQuote', 'pilotHome', 'strainSails', 'groundHull', 'resume', 'settlePlan', 'settle', 'openNext', 'provision', 'whyNot', 'loadAdvice', 'goalDays', 'reserved', 'sellAdvice');
  const S = () => G.state;
  /** The harbour that a tow or a pilot makes for. On the seas of England it is London, or the town that looks after that sea (refuge, in core/geo.js); a town of data/towns only once she has been there. Elsewhere it is the nearest. */
  G.refuge = () => { const { x, z } = S().pos, c = chartAt(x, z); if (c.port.open) return harbourById.buenosaires; if (c.id !== 'home') return portNear(x, z); const r = regionAt(x, z); return c.harbours.find((h) => h.refuge?.includes(r) && (h.id === 'amsterdam' || S().towns[h.id]?.ashore)) || LONDON; };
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
    if (!s || !(dt > 0) || s.flags.towed || s.life.ended) return;
    G.flushEdge(); dt = Math.min(dt, 1);
    const weather = String(info.weather?.name ?? info.weather ?? 'clear'), storm = /storm|gale/i.test(weather);
    info = { ...info, weather, storm, windSpeed: num(info.windSpeed) }; G.rt.wx = { weather, wind: info.windSpeed || 0.6 };
    if (Number.isFinite(info.x)) { s.pos.x = info.x; s.pos.z = info.z; s.pos.heading = num(info.heading, s.pos.heading); }
    G.passDays(dt, info); G.turnMonth(); G.live(); G.flushEdge(); if (s.life.dying) return;
    if (storm) {
      const k = 1 - Math.min(0.7, G.fx('storm')), sail = num(info.sail, 0.5);
      sh.hull = Math.max(8, sh.hull - G.shipStats().maxHull * 0.045 * (0.4 + sail) * k * (1 + 0.6 * G.roughFor(regionAt(s.pos.x, s.pos.z))) * dt);
      if (sail > 0.6) sh.sails = Math.max(0.25, sh.sails - 0.12 * k * dt);
    }
    const d = G.supplyDays(), max = G.shipStats().maxHull;
    if (G.chart().ice && info.nearLand && d.water < 8) { sh.water += Math.min(Math.max(0, G.cargoFree()), Math.ceil(G.dailyUse() * 14 - sh.water)); G.toast('The boats bring back ice. It melts on deck, and it is sweet: the casks are full.', 'good'); G.sfx('splash'); }   // as Cook did it in January 1773
    warnOnce('storm', storm && num(info.sail, 0) > 0.6, 'Storm! Shorten sail before the canvas goes.');
    warnOnce('water', d.water < 3, 'Water for less than 3 days. Land at a cove or turn for home.');
    warnOnce('food', d.food < 3, 'Food for less than 3 days. Fish, forage or turn for home.');
    warnOnce('tired', sh.fatigue > 75, 'The crew are worn out. Rest at a landing place, or sail for home.');
    warnOnce('hull', sh.hull < max * 0.35, `The hull is badly hurt. Mend at a landing place or in ${G.refuge().short}.`);
    G.questEvent('at', s.pos);
    if (G.rt.battle) return;
    const region = regionAt(s.pos.x, s.pos.z), river = G.onRiver();
    if (region !== G.rt.region && !river) { const lack = G.roughFor(region), told = (G.rt.told ||= {}), again = s.day - (told[region] ?? -99) < 1.5; told[region] = s.day; // no nagging along a border
      if (again) { /* said already */ } else if (lack > 0) { G.toast(`${REGIONS[region].name}: too rough for a ${SHIPS[sh.classId].name}. The seas will wear her hull and tire the crew.`, 'bad'); G.sfx('bell'); } else if (G.rt.region) G.toast(REGIONS[region].name, 'place');
      G.rt.region = region; if (G.hailCastle(region)) return; }
    const lack = river ? 0 : G.roughFor(region);
    if (lack > 0) { const floor = max * 0.25; if (sh.hull > floor) sh.hull = Math.max(floor, sh.hull - max * 0.022 * lack * dt); G.tired(3 * lack * dt); }
    if (sh.crew < 2 || (sh.water <= 0 && sh.food <= 0 && sh.morale <= 0)) return G.towHome(`The crew can do no more. ${G.chart().ice ? 'The wind drives you north for weeks, out of the ice, until a Spanish ship sees your lantern, and takes you' : G.abroad() && G.chart().id !== 'indies' ? 'Fishermen in long canoes find you drifting, and take you' : G.abroad() ? 'Turtlers find you drifting, and take you' : 'A passing hoy finds you drifting and takes you'} in tow.`);
    // Random events: none on the first leg, then about one in 60-80 seconds, never two within 45 s.
    if (s.day - G.rt.lastEvent > EVENT_GAP && Object.keys(s.discoveries).length && !info.nearLand && G.rng() < dt * TUNE.sea.eventRate) {
      G.rt.lastEvent = s.day;
      const e = weighted(G.rng, SEA_EVENTS.map((ev) => ({ ev, w: ev.id === G.rt.lastId ? 0 : ev.w(G, info) }))).ev;
      G.rt.lastId = e.id;
      if (e.toast) { e.fx(G); G.toast(e.toast, e.kind || 'good'); } else G.savedPanel('event', e.id, { ...e.panel, pic: `event-${e.id}`, theme: 'sea' });
    }
  };
  // ---- choices that survive a reload ---------------------------------------
  G.pend = (o) => { const p = (S().pending ||= []); p.push(o); return () => { S().pending = S().pending.filter((x) => x !== o && !(x.type === o.type && x.id === o.id)); }; };
  /** An event panel that comes back after a reload until it is answered. */
  G.savedPanel = (type, id, def) => { const done = G.pend({ type, id }); G.eventPanel(def, null, done); };
  /** Called once by the UI when a saved game goes on. */
  G.resume = () => {
    if (G.resumeLife() && S().life.ended) { S().pending = []; return; }
    const list = S().pending || []; S().pending = [];
    for (const p of list) {
      if (p.type === 'event') { const e = SEA_EVENTS.find((x) => x.id === p.id); if (e?.panel && S().mode === 'sea') G.savedPanel('event', e.id, { ...e.panel, pic: `event-${e.id}`, theme: 'sea' }); }
      if (p.type === 'div' && S().mode === 'sea') G.openDiversion({ id: p.id });
      if (p.type === 'scene' && S().mode === 'sea') { const at = adventureById[p.id]?.place; G.openScene(p.id, at ? () => G.openLanding(at) : null, p); }
      if (p.type === 'west') { S().pending.push(p); G.resumeWest(); }
      if (p.type === 'land' || p.type === 'chapter') { S().pending.push(p); G.landPanel(p.id || 'landsend', () => { S().pending = S().pending.filter((x) => x !== p); }); }   // 'chapter': from before 1.30
      if (p.type === 'secret') { S().pending.push(p); G.findSecret(p.id); }
      if (p.type === 'link' && S().secrets[p.id]?.found == null) G.openLink(p.id);
      if (p.type === 'prize') G.openPrize(p);
      if (p.type === 'net') G.landNet(p);
      if (p.type === 'towed') { G.arrivePort(); return; }
      if (p.type === 'arrival' && S().mode === 'city') { S().pending.push(p); G.panel(G.arrivalPanel(p)); }
      if (p.type === 'next' && S().mode === 'city') G.openNext();
    }
  };
  /** Canvas wear from full sail in a strong wind. */
  G.strainSails = (amount) => {
    const sh = S().ship, a = clamp(num(amount), 0, 1) * (1 - Math.min(0.5, G.fx('storm'))); if (!(a > 0)) return;
    sh.sails = Math.max(0.25, sh.sails - a);
    warnOnce('strain', true, 'The canvas groans. Shorten to half sail in this wind, or it will tear.');
    warnOnce('torn', sh.sails < 0.5, 'The sails are half gone and she is slow. Have them mended in port.');
  };
  /** Running aground hurts the ship and never the crew. */
  G.groundHull = (damage) => {
    const sh = S().ship; if (S().flags.towed || !(damage > 0)) return;
    sh.hull -= damage; G.emit('shake', Math.min(1, damage / 12));
    if (sh.hull <= 0) { sh.hull = 0; G.towHome(G.chart().ice ? 'She strikes once more, and opens a seam. The pumps just hold it. The wind drives you north for weeks, out of the ice, until a Spanish ship finds you and tows you in.' : `She strikes once more, opens a seam and settles gently on the sand. At low tide ${G.abroad() ? 'nine canoes float her off and tow you in' : 'a fishing fleet floats her off and tows you home'}.`); }
  };
  /** Turns event data into a panel with run() choices. */
  G.eventPanel = (p, onDone, answered) => {
    const said = (c, r) => (typeof c === 'function' ? c(G, r) : c);
    const outcome = (text, good) => { G.panel({ type: 'event', icon: p.icon, pic: p.pic, theme: p.theme, title: p.title, text, good, outcome: true, choices: [{ label: 'Carry on', cancel: true, run() { onDone?.(); } }] }); };
    G.panel({ type: 'event', icon: p.icon, pic: p.pic, theme: p.theme, title: p.title, text: p.text, choices: p.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => {
      const cost = c.cost?.(G) || 0;
      const check = c.p ? { skill: c.skill, study: c.study, speech: c.speech, p: c.p, past: c.past, mate: c.mate, outdoors: c.outdoors } : null;
      return { label: c.label, hint: c.hint, opened: G.openedBy(c.needs), check: check && G.odds(check), risk: G.riskOf(c), lean: c.lean, disabled: cost > S().player.gold,
        run() { if (c.lean) G.lean(c.lean); if (check) return G.attempt({ title: p.title, icon: p.icon, check, done: answered, settle: (r) => ({ text: `${said(r.ok ? c.win : c.lose, r)}${G.pain(c, r)}`, then: onDone }) }); answered?.(); G.spoke(c.needs); outcome(c.run(G), true); } };
    }) });
  };

  // ---- discoveries -------------------------------------------------------
  G.discoverAt = (id) => {
    const s = S(), x = WORLD_SIGHTS.find((o) => o.id === id);
    if (!x || s.discoveries[id]) return false;
    const r = RANK[x.rank], first = !Object.keys(s.discoveries).length, quick = s.day - (G.rt.lastFind ?? -9) < 1.4; G.rt.lastFind = s.day;
    s.discoveries[id] = s.day; s.known[id] = true;
    if (first) G.rt.lastEvent = s.day;
    G.addFame(r.fame); G.addMorale(8); G.sfx('discover'); G.calm(1); const extra = Object.keys(s.discoveries).length % 3 === 0 && G.addFortune(1) ? ['Fortune +1'] : [];
    G.onFound(id); G.log(`Discovered ${x.name}.`);
    G.emit('discovery', x);
    const { lead, set } = G.afterFind(id);
    G.pageCard(id, { quick, lead, set, extra, fame: r.fame, xp: r.xp });
    G.addXp('adventure', r.xp);
    G.storyEvent('found', id); G.autosave();
    return true;
  };
  G.reportPay = (x) => Math.round(RANK[x.rank].gold * (1 + G.fx('reward')));

  // ---- landings ----------------------------------------------------------
  G.openLanding = (id) => {
    const far = FAR_LANDINGS.find((o) => o.id === id), l = far || WORLD_LANDINGS.find((o) => o.id === id); if (!l) return; G.hearAshore(l); const A = far ? FAR_ASHORE : packOf(chartOf(l.lon, l.lat).id)?.ashore;
    const s = S(), used = ((s.flags.landings ||= {})[id] ||= {});
    const fresh = (k) => !(s.day - (used[k] ?? -99) < 3);
    const again = () => G.openLanding(id);
    const done = (icon, title, text, good = true) => G.panel({ type: 'event', icon, title, text, good, outcome: true, choices: [{ label: 'Back to the beach', cancel: true, run: again }] });
    const checkOf = (k) => { const a = LANDING_ACTIONS[k]; return { skill: a.skill, study: a.study, dc: a.dc, past: a.past, ashore: true }; };
    const tryIt = (k, title, settle) => G.attempt({ title, icon: LANDING_ACTIONS[k].icon, check: checkOf(k), settle: (r) => ({ text: settle(r), then: again, label: 'Back to the beach' }) });
    const act = {
      water() {
        const want = Math.max(0, Math.ceil(G.dailyUse() * 12 - s.ship.water)), n = Math.min(want, G.cargoFree());
        s.ship.water += n; G.sfx('splash');
        done('water', 'Sweet water', n ? `The casks come back full. Water +${n}` : want ? 'There is no room in the hold for another cask.' : 'Every cask is full already.');
      },
      forage() {
        used.forage = s.day; s.flags.freshDay = s.day;
        tryIt('forage', 'Foraging', (r) => {
          if (!r.ok) { G.addMorale(-3); return A ? `${A.forage.lose} Morale -3` : 'One turnip, and a farmer who says that it is his turnip. Morale -3'; }
          const n = Math.min(G.cargoFree(), Math.max(3, Math.round(G.dailyUse() * randInt(G.rng, 3, 6) * (r.crit ? 1.6 : 1)))); s.ship.food += n; G.addMorale(5); return A ? `${A.forage.win} Food +${n}` : `Sea beet, samphire, eggs and a goose that took it personally. Food +${n}`; });
      },
      rest() { used.rest = s.day; G.passDays(0.5); s.ship.fatigue = Math.max(0, s.ship.fatigue - 45); G.addMorale(8); const st = G.shipStats(), h = Math.min(Math.round(st.maxHull * 0.15), Math.max(0, Math.floor(st.maxHull * 0.75 - s.ship.hull))); s.ship.hull += h; done('crew', 'Boots off', `The crew sleep on something that does not move. Fatigue -45, morale +8${h ? `, and the carpenter mends the hull by ${h}` : ''}`); },
      dig() {
        used.dig = s.day; G.tired(6);
        tryIt('dig', 'Digging', (r) => {
          if (!r.ok) return pick(G.rng, A ? A.dig.none : ['You find clay, then more clay. The crew name the hole after you.', 'You find an old boot and, further down, a second old boot. They do not match.']);
          const g = (r.crit ? 2 : 1) * randInt(G.rng, 25, 60) * REGIONS[regionAt(toWorld(l.lon, l.lat).x, toWorld(l.lon, l.lat).z)].danger;
          G.addGold(g); G.addXp('adventure', 10); return A ? pick(G.rng, A.dig.find).replace('{g}', g) : pick(G.rng, [`A small chest with ${g} crowns and a note: "Do not spend it all at once, Agnes."`, `Roman silver, green with age. A dealer would give ${g} crowns, and you decide that you have.`, `A smuggler's rainy-day purse. It is raining. ${g} crowns.`]); });
      },
      locals() {
        used.locals = s.day;
        const good = pick(G.rng, A ? A.locals.goods : ['wine', 'aqua', 'salt', 'tin']), n = Math.min(randInt(G.rng, 4, 8), Math.max(1, G.cargoFree())), price = Math.max(3, Math.round(GOODS[good].base * 0.42)), say = (t) => t.replace('{good}', GOODS[good].name.toLowerCase()).replace('{n}', n).replace('{price}', price);
        const caught = () => {
          const loss = Math.min(s.player.gold, Math.round(20 + s.player.gold * 0.06));
          G.panel({ type: 'event', icon: 'lantern', title: 'The wrong lantern', text: A ? A.locals.caught : 'It is not the smugglers. It is the customs men, and they are bored.', choices: [
            { label: `Pay a "beach fee" of ${loss} crowns`, disabled: !loss, run() { G.addGold(-loss); done('lantern', 'All in order', A ? A.locals.fee : 'They write you a receipt for one beach.'); } },
            { label: 'Talk them into a better mood', check: G.odds({ skill: 'tongue', dc: 13, ashore: true }), run: () => G.attempt({ title: 'The customs men', icon: 'lantern', check: { skill: 'tongue', dc: 13, ashore: true }, settle: (r) => { if (r.ok) { G.addMorale(4); return { text: 'You ask about their feet. Nobody has ever asked about their feet. You leave with a map of the best puddles.', then: again }; } G.addGold(-loss); return { text: `They have heard that one before, and it costs more the second time. ${loss} crowns.`, then: again }; } }) },
            { label: 'Run for the boat', check: G.odds({ skill: 'hand', dc: 10, ashore: true }), lean: 'bold', run: () => { G.lean('bold'); G.attempt({ title: 'Run for it', icon: 'boat', check: { skill: 'hand', dc: 10, ashore: true }, settle: (r) => { if (r.ok) return { text: 'They shout after you, mostly about posture.', then: again }; const c = G.loseCrew(1); G.addMorale(-5); return { text: c ? 'One of your hands trips over a bucket and is arrested. Crew -1' : 'You get away with a wet coat.', then: again }; } }); } }] });
        };
        const met = () => G.panel({ type: 'event', icon: 'lantern', title: A ? A.locals.title : 'Gentlemen of the night', text: A ? say(A.locals.text) : `Six men, one donkey and no names. They have ${GOODS[good].name.toLowerCase()} that has never met a customs officer: ${n} at ${price} crowns each.`, choices: [
          { label: `Buy all ${n} for ${n * price} crowns`, hint: `London pays about ${GOODS[good].base} each`, disabled: n * price > s.player.gold || G.cargoFree() < n, run() { G.addGold(-n * price); G.addCargo(good, n, price); G.addXp('trade', 8); G.questEvent('bought', {}); done('barrel', 'A quiet bargain', A ? say(A.locals.deal) : `The donkey gives you a look that says you will not be remembered. ${n} of ${GOODS[good].name}.`); } },
          { label: 'Ask what they have heard', run() { const t = G.rumour(); done('lantern', 'Talk is cheap', t); } },
          { label: 'Wish them good night', cancel: true, run: again }] });
        const ck = checkOf('locals'); G.attempt({ title: 'The cart tracks', icon: 'lantern', check: ck, settle: (r) => ({ text: r.ok ? 'You see the lantern before it sees you, and give the right sort of cough.' : 'You see a lantern, and walk straight up to it. So few people do.', then: r.ok ? met : caught }) });
      },
    };
    const story = G.sceneAt(id), way = G.taleLanding(id), left = Object.entries(LANDING_ACTIONS);
    G.panel({ type: 'event', icon: 'anchor', pic: `landing-${id}`, theme: 'shore', place: true, title: l.name, text: l.flavour, stats: true, choices: [
      ...(way ? [way] : []), ...(story ? [{ label: story.hook, icon: story.icon, hint: story.tease || 'An adventure ashore', star: true, run: () => G.openScene(story.id, again) }] : []),
      ...left.map(([k, a]) => ({ label: a.label, icon: a.icon, hint: fresh(k) ? (A && k === 'locals' ? A.locals.hint : a.hint) : 'Nothing more here for a few days', check: a.skill && fresh(k) ? G.odds(checkOf(k)) : null, disabled: k !== 'water' && !fresh(k), run: act[k] })),
      { label: 'Return to the ship', cancel: true, quiet: true, run() {} }] });
  };

  // ---- fishing: haul now, or push your luck --------------------------------
  G.fish = (id) => {
    const f = WORLD_FISHING.find((o) => o.id === id); if (!f) return;
    const s = S(), used = (s.flags.fished ||= {});
    if (s.day - (used[id] ?? -99) < 2.5) return G.toast('These waters need a couple of days to fill again.', 'info');
    if (G.cargoFree() < 1) return G.toast('There is no room in the hold for fish.', 'bad');
    let net = 0, pulls = 0;
    const lvl = 1 + 0.06 * G.maxLvl(), name = GOODS[f.good].name.toLowerCase(), risk = () => [0, 0.12, 0.24, 0.38, 0.52, 0.66][Math.min(5, pulls)];
    let netDone = null;
    const land = () => {
      netDone?.(); const n = G.addCargo(f.good, net, 0); used[id] = s.day; s.flags.freshDay = s.day; G.tired(3 * pulls);
      const eat = Math.min(G.cargoFree(), Math.ceil(G.dailyUse() * 1.5)); s.ship.food += eat;
      G.questEvent('fish', n); G.addXp('trade', 4 + n); G.sfx('splash');
      G.panel({ type: 'event', icon: 'fish', title: 'Nets aboard', good: true, outcome: true, text: `You land ${n} barrels of ${name}, and the crew eat well. Food +${eat}`, choices: [{ label: 'Make sail', cancel: true, run() {} }] });
    };
    const step = (text) => G.panel({ type: 'event', icon: 'fish', place: true, title: f.name, text, meter: { label: 'In the net', value: net, max: Math.max(12, net + 4) }, choices: [
      ...(net ? [{ label: `Haul in ${net} barrels`, run: land }] : []),
      { label: net ? 'Let the net fill' : 'Cast the net', odds: pulls ? 1 - risk() : null, hint: pulls ? 'If it tears, half is lost' : 'The first cast is safe', run: cast },
      { label: net ? 'Haul in and leave' : 'Leave', cancel: true, quiet: true, run() { if (net) land(); } }] });
    const cast = () => {
      if (pulls && G.rng() < Math.max(0.03, risk() - G.fx('luck'))) { net = Math.floor(net / 2); used[id] = s.day; netDone?.(); G.sfx('creak'); pulls++; if (net) return land(); return G.toast('The net tears and the catch swims off.', 'bad'); }
      pulls++; const got = Math.max(1, Math.round(randInt(G.rng, 2, 4) * f.rate * lvl)); net = Math.min(net + got, G.cargoFree()); G.sfx('splash'); used[id] = s.day; netDone?.(); netDone = G.pend({ type: 'net', id, good: f.good, n: net });
      step(pick(G.rng, [`The net grows heavy: ${got} barrels more. The ropes are talking.`, `Silver everywhere. ${got} more barrels, and the winch begins to groan.`, `${got} more barrels, and a very surprised crab.`]));
    };
    step(f.good === 'oysters' ? 'Shallow water and good beds. The oysters are not expected to run.' : 'Gulls wheel over dark, busy water. The fish are here.');
  };

  G.landNet = (p) => { const n = GOODS[p.good] ? G.addCargo(p.good, p.n, 0) : 0; if (n) { G.questEvent('fish', n); G.toast(`The net was still out. ${n} barrels landed`, 'good'); } };
  // ---- leaving, arriving, losing -------------------------------------------
  /** Why the harbourmaster would refuse. stocked: supplies are about to be bought. */
  G.whyNot = (stocked) => {
    const sh = S().ship, st = G.shipStats(), reasons = [];
    if (sh.crew < st.crewMin) reasons.push(`Your ship needs ${st.crewMin} hands to sail. You have ${sh.crew}. Hire more at the tavern.`);
    if (G.cargoUsed() > st.cargo) reasons.push('She is overloaded. Sell or unload something.');
    const d = G.supplyDays();
    if (!stocked && d.food < 2) reasons.push('Take on at least 2 days of food.');
    if (!stocked && d.water < 2) reasons.push('Take on at least 2 days of water.');
    if (sh.hull < st.maxHull * 0.25) reasons.push('The hull will not stand the open sea. Have her mended.');
    return reasons;
  };
  G.departLondon = () => {
    const s = S(), reasons = G.whyNot();
    if (!reasons.length) {
      s.flags.towed = null; s.pending = [];
      s.flags.departDay = s.flags.outDay = s.day; s.flags.laidUp = 0; s.flags.departGold = s.player.gold; s.flags.departFound = G.countFound(); s.flags.freshDay = s.day; s.flags.profit = 0;
      G.rt.lastEvent = s.day; G.rt.warned = {}; G.rt.told = {}; G.rt.region = null; G.rt.battle = null;
      const p = toWorld(LONDON.lon, LONDON.lat); s.pos = { x: p.x, z: p.z, heading: Math.PI / 2 };
      if (s.captain.fortune < TUNE.dice.fortune) { s.captain.fortune = TUNE.dice.fortune; } // every voyage begins with a little luck in hand
      G.takeAdvance();
      G.storyEvent('depart', {});
    }
    return { ok: !reasons.length, reasons };
  };
  G.arriveLondon = () => {
    const s = S(), away = Math.max(0, s.day - (s.flags.departDay ?? s.day)), days = Math.max(0, away - (s.flags.laidUp || 0));   // no wages for weeks in dock abroad
    G.rt.battle = null; G.rt.region = null; if (!s.flags.towed) G.live({ sea: true, quiet: true });   // the last days, or all of them when a pilot brought her
    s.mode = 'city'; s.course = null; s.flags.voyages++;
    const bill = Math.round(s.ship.crew * days * TUNE.sea.wage * (1 - G.fx('wage')) + G.partyWages(days)), paid = Math.min(bill, s.player.gold);
    if (paid) s.player.gold -= paid;
    if (paid < bill) G.addMorale(-15);
    s.ship.fatigue = 0; G.addMorale(12);
    s.flags.hullPct = s.ship.hull / G.shipStats().maxHull; const dock = G.refit(days); G.flushEdge();
    s.bank.deposit = Math.min(s.bank.deposit * 1.002 ** days, s.bank.deposit + 100);
    G.refreshMarket(); G.checkDeliver(); G.refreshBoards();
    const n = Math.max(1, Math.round(away));
    G.log(`Came home to London after ${plural(n, 'day')}.`);
    const a = { type: 'arrival', days: n, wages: paid, short: paid < bill, found: Math.max(0, G.countFound() - (s.flags.departFound || 0)), towed: s.flags.towed || null, dock: dock.days, spell: dock.text };
    s.flags.towed = null; s.pending = [a];
    G.panel(G.arrivalPanel(a)); G.seeksHome();
    G.storyEvent('arrive', {});
  };
  G.arrivalPanel = (a) => ({ ...a, news: G.marketNews(), done() { S().pending = (S().pending || []).filter((x) => x.type !== 'arrival'); G.openNext(); } });
  /** Goods promised to a commission are not sold by the quick buttons. */
  G.reserved = (id) => S().quests.active.reduce((n, q) => n + (q.type === 'deliver' && q.good === id ? q.qty : 0), 0);
  /** How many to sell in one go: stops when the price has sagged below cost or below half. */
  G.sellAdvice = (id) => {
    const c = S().ship.cargo.find((x) => x.id === id); if (!c || GOODS[id].english) return 0;
    const max = Math.max(0, c.qty - G.reserved(id)), one = G.marketQuote(id, 1, 'sell').total; let n = 0, last = 0;
    while (n < max) { const t = G.marketQuote(id, n + 1, 'sell').total; if (t - last < Math.max(c.cost * 0.85, one * 0.4)) break; last = t; n++; }
    return n;
  };
  /** The most days of food and water that fit the hold and the purse, up to `want`. */
  G.provision = (want, gold = S().player.gold, room = G.cargoFree()) => {
    const full = G.supplyPlan(want), short = full.casks > room ? 'room' : full.cost > gold ? 'gold' : null;
    for (let d = want; d > 0; d--) { const p = G.supplyPlan(d); if (p.casks <= room && p.cost <= gold) return { ...p, days: d, want, short }; }
    return { food: 0, water: 0, cost: 0, casks: 0, days: Math.floor(Math.min(...Object.values(G.supplyDays()))), want, short };
  };
  /** Days of supplies worth carrying for the goal that is being followed. */
  G.goalDays = () => { const t = G.objective().target; return t ? G.tripStores(G.tripTo(t.lon, t.lat)) : 10; };
  /** Everything the quay can do for a ship that has just come in. gold > 0 is income. */
  G.settlePlan = () => {
    const s = S(), out = []; G.checkDeliver();
    for (const q of s.quests.active) if (q.ready) out.push({ id: `claim:${q.id}`, icon: q.guild || 'quest', label: q.title, note: 'Commission done', gold: q.reward.gold });
    const rep = G.unreported(); if (rep.length) out.push({ id: 'reports', icon: 'library', label: rep.length === 1 ? 'Hand in your page' : `Hand in ${rep.length} pages`, note: rep.map((x) => x.name.replace(/^The /, '')).join(', '), gold: rep.reduce((n, x) => n + x.pay, 0) });
    for (const c of s.ship.cargo) { const n = G.sellAdvice(c.id); if (!n) continue; const g = G.marketQuote(c.id, n, 'sell').total; out.push({ id: `sell:${c.id}`, n, icon: GOODS[c.id].icon, label: `Sell ${n} ${GOODS[c.id].name}`, note: `${Math.round(g - c.cost * n)} profit${n < c.qty ? `. Keeps ${c.qty - n}` : ''}`, gold: g }); }
    if (s.bank.advance > 0) { const owed = Math.min(s.bank.advance, Math.max(0, s.player.gold + out.reduce((n, l) => n + l.gold, 0) - 30)); if (owed) out.push({ id: 'advance', icon: 'merchants', label: 'Repay the guild\'s advance', note: owed < s.bank.advance ? `${s.bank.advance - owed} still owed` : 'No fee, only a handshake', gold: -owed }); }
    const st = G.shipStats(), want = Math.min(st.crewMax, Math.ceil(st.crewMin * 1.25)); if (s.ship.crew < want) out.push({ id: 'crew', icon: 'crew', label: `Hire ${want - s.ship.crew} hands`, note: `${want} make a good watch`, gold: -6 * (want - s.ship.crew) });
    const freed = out.reduce((n, l) => n + (l.n || 0), 0) + s.quests.active.reduce((n, q) => n + (q.ready && q.type === 'deliver' ? q.qty : 0), 0), purse = s.player.gold + out.reduce((n, l) => n + l.gold, 0), p = G.provision(10, Math.max(0, purse), G.cargoFree() + freed);
    if (p.casks) out.push({ id: 'stock', icon: 'water', label: 'Food and water', note: `For ${p.days} days`, gold: -p.cost });
    const mend = G.repairCost(); if (mend > 2) out.push({ id: 'mend', icon: 'repair', label: 'Mend hull and sails', note: `${Math.round((s.ship.hull / st.maxHull) * 100)}% sound`, gold: -mend });
    return out;
  };
  /** English goods worth carrying to a region: at most two kinds, under half of the purse, with room left for food. */
  G.loadAdvice = (region) => {
    const out = []; let purse = S().player.gold * 0.45, room = G.cargoFree() * 0.35;
    for (const m of G.marketList().filter((x) => x.buy && x.wants.includes(region) && !x.have).sort((a, b) => a.trend - b.trend || a.buy - b.buy).slice(0, 2)) {
      let n = Math.min(8, Math.floor(room)); while (n > 0 && G.marketQuote(m.id, n, 'buy').total > purse) n--;
      if (n < 2) continue; const cost = G.marketQuote(m.id, n, 'buy').total; purse -= cost; room -= n; out.push({ id: m.id, n, cost, name: m.name });
    }
    return out;
  };
  G.settle = (ids) => {
    const s = S(), before = s.player.gold, plan = G.settlePlan().filter((l) => ids.includes(l.id)), did = [];
    for (const l of plan) {
      const [k, a] = l.id.split(':'); let r = null;
      if (k === 'claim') r = G.claimQuest(a);
      if (k === 'reports') r = G.submitReports();
      if (k === 'sell') r = G.marketSell(a, l.n);
      if (k === 'advance') { const n = Math.min(s.bank.advance, s.player.gold, -l.gold); G.addGold(-n); s.bank.advance -= n; r = { ok: n > 0 }; }
      if (k === 'crew') r = G.hire(-l.gold / 6);
      if (k === 'stock') { const p = G.provision(10); r = p.casks ? G.stockUp(p.days) : null; }
      if (k === 'mend') r = G.repair();
      if (r?.ok) did.push(l.id);
    }
    G.autosave();
    return { gold: s.player.gold - before, did };
  };
  G.openNext = () => { const done = G.pend({ type: 'next' }); G.panel({ type: 'next', done }); };
  /** Losing never ends the game: the ship is towed home at a price. */
  G.towHome = (text, hurt = 0, cause = 'shot') => {
    const s = S(), far = G.abroad(), port = G.refuge(), away = port !== LONDON; if (s.flags.towed) return; const wound = hurt ? G.wound(hurt, cause) : '';
    const safe = s.bank.insured ? 0.5 : 1;
    const gold = Math.round(s.player.gold * 0.25 * safe);
    s.player.gold -= gold;
    const lost = [];
    for (const c of [...s.ship.cargo]) { const n = Math.ceil(c.qty * 0.5 * safe); G.takeCargo(c.id, n); lost.push(`${n} of ${GOODS[c.id].name}`); }
    const st = G.shipStats();
    s.ship.hull = Math.max(s.ship.hull, Math.round(st.maxHull * 0.3)); s.ship.crew = Math.max(s.ship.crew, Math.min(st.crewMin, st.crewMax));
    s.ship.morale = Math.max(s.ship.morale, 35);
    const insured = !!s.bank.insured; s.bank.insured = 0;
    s.flags.towed = { gold, lost, insured }; s.mode = 'city'; s.pending = [{ type: 'towed' }];
    const p = toWorld(port.lon, port.lat); s.pos = { x: p.x, z: p.z, heading: port.heading ?? (far ? Math.PI : Math.PI / 2) };
    G.log(away ? `Towed into ${port.short}, poorer and wiser.` : 'Towed home to London, poorer and wiser.');
    G.rt.battle = null; G.autosave();
    G.emit('gameover', { text });
    G.panel({ type: 'event', icon: 'wreck', title: away ? `Towed into ${port.short}` : 'Towed home', good: false, outcome: true, text: `${text} It costs you ${gold} crowns${lost.length ? ` and ${lost.join(', ')}` : ''}.${insured ? ' Your insurance halves the loss.' : ''} The ship is safe, and so is your chart.${wound}`, choices: [{ label: away ? `To ${port.short}` : 'Back to London', cancel: true, run() { G.emit('dock'); } }] });
  };
  /** A pilot takes the ship home while you sleep: costs a fee, supplies and the chance to trade on the way. */
  G.pilotQuote = () => {
    const s = S(), dist = routeLength(s.pos.x, s.pos.z, G.refuge().id);
    const days = Math.max(0.5, dist / (G.shipStats().speed * CRUISE) / TUNE.day.sea), use = G.dailyUse(), short = Math.max(0, use * days - s.ship.food) + Math.max(0, use * days - s.ship.water);
    // He brings stores if yours are short, and takes what you have if you cannot pay: nobody is ever stuck at sea.
    const full = Math.round(10 + days * 6 + short * 3), fee = Math.min(full, s.player.gold);
    const why = G.rt.battle ? 'Not while there is an enemy near.' : null;
    return { days, fee, full, short: short > 0, ok: !why, why };
  };
  G.pilotHome = () => {
    const q = G.pilotQuote(); if (!q.ok) return q;
    const sh = S().ship, need = G.dailyUse() * q.days + 0.5; sh.food = Math.max(sh.food, need); sh.water = Math.max(sh.water, need);
    const p = G.refuge(), w = toWorld(p.lon, p.lat);
    G.addGold(-q.fee); G.passDays(q.days); S().pos.x = w.x; S().pos.z = w.z; G.emit('dock'); return q;
  };
}
