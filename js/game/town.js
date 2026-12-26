/**
 * Every town that is only data: js/game/data/towns/<id>.js says who lives there and what they say, this file knows how a quay, a market,
 * an inn, a church, a yard and a teacher work. The form of a town is explained in data/towns/index.js.
 * state.towns[<id>]: ashore (visits), left (day), stall, played, read, and whatever the town's own code keeps there.
 */
import { harbourById, chartOf, toWorld } from '../core/geo.js';
import { TOWNS, townOf } from './data/towns/index.js';
import { WORLD_SIGHTS } from './data/sights.js';
import { all, merged, packOf } from './data/packs.js';
import { GOODS } from './data/goods.js';
import { SPEECH } from './data/speech.js';
import { FIELDS } from './data/fields.js';
import { TUNE } from './data/tuning.js';
import { entryById } from './discoveries.js';
import { num, pick } from './util.js';

const TOLD = merged('told');
export function repairTowns(s) {
  for (const id of Object.keys(s.towns)) { const w = s.towns[id]; if (!townOf[id] || !w || typeof w !== 'object') { delete s.towns[id]; continue; } w.ashore = Math.max(0, Math.round(num(w.ashore))); w.left = num(w.left); if (!Array.isArray(w.stall?.goods) || !Array.isArray(w.stall?.wants)) w.stall = null; }
}

export function installTowns(G) {
  G.public.push('townIn');
  const S = () => G.state, N = TUNE.town, fresh = () => ({ ashore: 0, left: 0, stall: null, played: -99, read: 0 });
  const rec = (id) => (S().towns[id] ||= fresh());
  /** The town that the ship lies in, if it is one of these, else null. */
  G.townIn = () => (S().mode === 'city' && townOf[G.port()]) || null;
  const pay = (n) => { G.addGold(-n); G.sfx('coin'); }, poor = (n) => S().player.gold < n, go = (run) => ({ label: 'Go on', cancel: true, run: run || (() => {}) });

  /** What a town's own code gets: { G, s, w (its record), town, house, back, panel, event, pay, poor, tip, go, open }. */
  function kit(town) {
    /** The picture at the head of a house: its own `theme`, or the room that its kind has, or the town. */
    const inside = (id) => town.houses[id].theme || { inn: 'tavern', church: 'nave', yard: 'yard' }[town.houses[id].kind] || town.theme;
    const T = {
      G, town, N, pay, poor, go, get s() { return S(); }, get w() { return rec(town.id); },
      event: (o) => G.panel({ type: 'event', theme: town.theme, icon: 'harbour', ...o }),
      /** A house with things to do in it. Everything comes back to the house until the captain leaves. */
      house: (id, choices, text) => G.panel({ type: 'event', icon: town.houses[id].icon, pic: `${town.id}-${id}`, theme: inside(id), place: true, title: town.houses[id].name, text: text || town.say[id], stats: true, choices: [...choices, { label: 'Back to the street', cancel: true, quiet: true, run() {} }] }),
      back: (id, title, text, rewards, good = true) => G.panel({ type: 'event', icon: town.houses[id].icon, theme: inside(id), title, text, rewards, good, outcome: true, choices: [go(() => T.open(id))] }),
      /** Rings the water round the first of these finds that is not known yet. Returns a line for the rewards. */
      tip(ids = []) { for (const id of [...ids, ...tells(town).map((x) => x.id)]) if (entryById[id] && !G.keptBy(id) && G.openArea(id)) return [`On your chart: ${entryById[id].name}, ${entryById[id].def.hint}`]; return []; },
      open(id) { const h = town.houses[id], own = [G.taleReport(id), G.taleOffer(id), G.patronDoor(id)].filter(Boolean).map((c) => ({ label: c.title, icon: 'star', hint: c.hint, run: c.run })).concat(G.girlChoice(id), G.landChoice(town.id, id), (town.choices?.[id]?.(T) || []).filter(Boolean), G.serviceChoices(town.id, id)); const text = town.text?.[id]?.(T); if (KIND[h.kind]) KIND[h.kind](T, id, h, own, text); else T.house(id, own, text); },
    };
    return T;
  }
  const kits = Object.fromEntries(TOWNS.map((t) => [t.id, kit(t)]));
  const berth = (id) => { const h = harbourById[id], p = toWorld(h.lon, h.lat); return { x: p.x, z: p.z, heading: h.heading ?? 0 }; };

  // ---- coming in and going out ---------------------------------------------------------------
  const arriveElse = G.arrivePort, departElse = G.departPort, whyNot = G.whyNot;
  G.arrivePort = () => {
    const id = G.port(), towed = S().flags.towed, out = S().flags.outDay ?? S().flags.departDay ?? S().day, sea = S().day - out; if (townOf[id]) arrive(townOf[id]); else arriveElse();
    if (id === 'london' || id === 'santiago' || townOf[id]?.hurry || towed || S().life.dying) return; const dock = G.layUp(sea); if (!dock.days) return;   // nobody stays long under the nose of a Spanish governor
    const w = townOf[id] ? rec(id) : S().low; w.left = S().flags.outDay = S().day; G.toast(`She is scraped and caulked. ${dock.days} days go by in ${harbourById[id].name}.${dock.text ? ` ${dock.text}` : ''}`); G.flushEdge(); G.autosave();
  };
  G.departPort = () => { const r = townOf[G.port()] ? depart(townOf[G.port()]) : departElse(); if (r?.ok) S().flags.outDay = S().day; return r; };
  G.whyNot = (stocked) => { const out = whyNot(stocked); return G.townIn() ? out.map((t) => t.replace('at the tavern', 'at the quay')) : out; };
  function arrive(town) {
    const s = S(), w = rec(town.id), T = kits[town.id], towed = s.flags.towed, first = !w.ashore;
    if (!towed) G.live({ sea: true, quiet: true });
    G.rt.battle = null; G.rt.region = null; s.mode = 'city'; s.course = null; s.pending = []; s.pos = berth(town.id); s.flags.towed = null; s.flags.freshDay = s.day;
    s.ship.fatigue = 0; G.addMorale(first ? 12 : 6); w.ashore++; w.left = s.day; if (town.speech) G.practise(town.speech);
    G.log(first ? `Came ashore in ${town.name}.` : `Put in at ${town.name}.`, first ? 'globe' : undefined); if (String(s.quests.tracked) === `port:${town.id}`) s.quests.tracked = null;
    const done = { label: 'Walk into the town', cancel: true, run() {} }, text = `${towed ? `${town.say.towed} ` : ''}${first ? town.say.first : [].concat(town.say.again)[(w.ashore - 2) % [].concat(town.say.again).length]}`;
    const card = (o) => T.event({ pic: town.id, place: true, title: town.name, stats: true, ...o });
    if (!town.arrive?.(T, { first, towed: !!towed, text, done, card })) {
      const fee = town.fee && !towed ? Math.min(s.player.gold, Math.max(2, Math.round(G.shipStats().cargo * N.fee))) : 0;
      if (fee) { pay(fee); card({ text: `${text} ${town.fee.replace('{n}', fee)}`, choices: [done] }); } else card({ text, choices: [done] });
    }
    G.flushEdge(); G.autosave();
  }
  function depart(town) {
    const s = S(), reasons = G.whyNot(); if (reasons.length) return { ok: false, reasons };
    s.pending = []; s.flags.towed = null; s.flags.freshDay = s.day; rec(town.id).left = s.day; Object.assign(G.rt, { lastEvent: s.day, warned: {}, told: {}, region: null, battle: null }); s.pos = berth(town.id); return { ok: true, reasons };
  }

  // ---- the houses ---------------------------------------------------------------------------------
  const houseElse = G.openBuilding, talkElse = G.talkTo;
  G.openBuilding = (id) => { const town = G.townIn(); if (!town) return houseElse(id); if (!town.houses[id]) return; G.sfx('door'); kits[town.id].open(id); };
  G.talkTo = (id) => {
    const town = G.townIn(), p = town?.folk.find((q) => q.id === id); if (!p) return talkElse(id);
    const s = S(), T = kits[town.id], seen = (s.flags.said ||= {}), pool = p.lines.filter((l) => !l.if || l.if(s, T)).sort((a, b) => !!b.if - !!a.if), n = seen[id] || 0; seen[id] = n + 1;
    const choices = [{ label: 'Good day', cancel: true, run() {} }]; if (p.building) choices.unshift({ label: `Go in: ${town.houses[p.building].name}`, icon: town.houses[p.building].icon, run: () => G.openBuilding(p.building) });
    choices.unshift(...(town.talk?.[id]?.(T) || []).filter(Boolean)); G.panel({ type: 'talk', person: p, text: pool[n % pool.length].t, choices });
  };
  const word = (h, k, d) => h[k] ?? d;
  const KIND = {
    /** Cast off, stores, repairs, hands. h.stock: [[days, hint], ...], h.food, h.mend, h.hire: what is said. */
    quay(T, id, h, own, text) {
      const s = S(), st = G.shipStats(), d = G.supplyDays(), now = Math.max(0, Math.floor(Math.min(d.food, d.water))), mend = G.repairCost(), want = Math.min(st.crewMax, Math.ceil(st.crewMin * 1.25)) - s.ship.crew, why = G.whyNot();
      const stock = ([n, hint]) => { const p = G.provision(n); return { label: `Food and water for ${n} days`, icon: 'barrel', hint: n <= now ? 'You have that already' : !p.casks ? `No room, or no money. You have ${now} days` : `${p.cost} crowns${p.days < n ? `. There is only enough ${p.short === 'gold' ? 'money' : 'room'} for ${p.days}` : ''}. ${hint}`, disabled: n <= now || !p.casks, run() { pay(p.cost); s.ship.food += p.food; s.ship.water += p.water; T.back(id, 'The casks go down', word(h, 'food', 'Bread, fish and water. The bosun counts it twice.'), [`Food +${p.food}`, `Water +${p.water}`, `-${p.cost} crowns`]); } }; };
      T.house(id, [
        { label: 'Cast off', icon: 'ship', hint: why[0] || `You have food and water for ${now} days`, disabled: why.length > 0, run: () => G.emit('castoff') }, ...own, ...(h.stock || [[10, 'Enough for London'], [18, 'Enough to look about you first']]).map(stock),
        ...(mend > 2 ? [{ label: 'Mend hull and sails', icon: 'repair', hint: `${mend} crowns`, disabled: poor(1), run() { const was = s.player.gold; G.repair(); T.back(id, 'Mended', word(h, 'mend', 'Four men, one pot of tar, and a good deal of advice.'), [`Hull ${Math.round(s.ship.hull / st.maxHull * 100)}%`, `-${was - s.player.gold} crowns`]); } }] : []),
        ...(want > 0 ? [{ label: `Hire ${want} hands`, icon: 'crew', hint: `${want * 6} crowns${h.hands ? `. ${h.hands}` : ''}`, disabled: poor(6), run() { const was = s.ship.crew; G.hire(want); T.back(id, 'New hands', word(h, 'hire', 'They come aboard with one bag each, and look for the dry end.'), [`Crew +${s.ship.crew - was}`]); } }] : [])], text);
    },
    /** Trade as in the weigh house of Amsterdam. town.market: { sells: { good: how much }, guests: [...], wants: [...], cheap, dear, greet }. */
    market(T, id, h, own, text) {
      const w = T.w; if (!w.stall || S().day - w.stall.day > N.restock) w.stall = stall(T.town); w.stall.heard = false; const trade = () => { G.meetSpeaker(w.stall); G.panel({ type: 'barter', npc: w.stall }); };
      if (!own.length) return trade(); T.house(id, [{ label: 'See what there is to buy and sell', icon: 'merchants', run: trade }, ...own], text);
    },
    /** Three nights, and a round for the house. h.nights: what is told of them. */
    inn(T, id, h, own, text) {
      const s = S(), room = Math.ceil(s.ship.crew * N.room + 6), drink = N.round;
      const guest = G.strangerAt(); T.house(id, [...own, ...(guest ? [guest] : []),
        { label: h.sleep || 'Three nights in a bed', icon: 'crew', hint: `${room} crowns for everybody. Heals, and calms`, disabled: poor(room), run() { pay(room); for (let i = 0; i < 3 && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } G.calm(3); G.addMorale(12); if (s.captain.fortune < TUNE.dice.fortune) s.captain.fortune = TUNE.dice.fortune; const i = G.lifeInfo(); T.back(id, 'Three nights', h.nights[(T.w.ashore + Math.floor(s.day)) % h.nights.length], ['Morale +12', `Health ${i.hp} of ${i.max ?? G.maxHealth()}`, `-${room} crowns`]); G.flushEdge(); } },
        { label: 'Buy a round, and listen', icon: 'spyglass', hint: `${drink} crowns`, disabled: poor(drink), run() { pay(drink); if (T.town.speech) G.practise(T.town.speech); T.back(id, h.listen || 'What they say', G.rumour(), [`-${drink} crowns`]); } }], text);
    },
    /** h.listen: { label, hint, title, text }, h.box: { label, title, text }, h.read: { label, hint, study, speech, dc, win, lose, tip: [finds] }. */
    church(T, id, h, own, text) {
      const s = S(), w = T.w, L = h.listen, B = h.box, R = h.read, old = R && { study: R.study || 'folk', dc: R.dc || N.dc, speech: R.speech, skill: R.skill || 'eyes' }, heard = s.day - w.played < N.listen;
      T.house(id, [...own,
        L && { label: L.label, icon: 'moonstar', hint: heard ? 'Again in a few days' : L.hint, disabled: heard, run() { w.played = s.day; s.day += 0.25; G.calm(2); G.addMorale(10); T.back(id, L.title || L.label, L.text, ['Morale +10', 'You are no longer uneasy']); } },
        B && { label: B.label, icon: 'church', hint: s.flags.blessed > s.day ? 'You have done that' : 'Everybody\'s luck is better for it', disabled: poor(N.box) || s.flags.blessed > s.day, run() { G.pray(); T.back(id, B.title || B.label, B.text, ['Morale +10', `-${N.box} crowns`]); } },
        R && { label: R.label, icon: 'book', check: w.read ? null : G.odds(old), hint: w.read ? 'You have read all that there is' : R.hint, disabled: !!w.read, run() { G.attempt({ title: R.title || R.label, icon: 'book', check: old, settle: (r) => { w.read = 1; G.learn(old.study, 3); if (R.speech) G.practise(R.speech); const got = r.ok ? T.tip(R.tip) : []; return { text: `${r.ok ? R.win : R.lose} ${FIELDS[old.study].name}: 3 notes${got.length ? `. ${got[0]}` : ''}`, then: () => T.open(id) }; } }); } }].filter(Boolean), text);
    },
    /** h.work: [[part, label, text, gain], ...] with the parts of UPGRADES: hold, sails, hull, guns. h.price beside London's. */
    yard(T, id, h, own, text) {
      const up = ([k, label, story, gain]) => { const full = G.upgradeCost(k), cost = full == null ? null : Math.round(full * (h.price || N.yard)); return { label, icon: { sails: 'wind', hull: 'hull', guns: 'fire' }[k] || 'barrel', hint: cost == null ? 'She has the best there is' : `${cost} crowns. The Thames asks ${full}`, disabled: cost == null || poor(cost), run() { S().player.gold += full - cost; const r = G.buyUpgrade(k); if (r.ok) T.back(id, label, story, [`-${cost} crowns`, gain]); else S().player.gold -= full - cost; } }; };
      T.house(id, [...own, ...h.work.map(up)], text);
    },
    /** A teacher: h.study (a field) and the language of the town. h.lesson, h.words: { label, title, text }. */
    school(T, id, h, own, text) {
      const s = S(), cost = h.study && G.lessonCost(h.study), ready = G.canLesson(), tongue = !h.words || !T.town.speech || G.language(T.town.speech).level >= TUNE.speech.lesson.upto;
      T.house(id, [...own,
        h.study && { label: h.lesson.label, icon: FIELDS[h.study].icon, hint: cost == null ? 'There is nothing left here that you do not know' : !ready ? 'Tomorrow. One lesson a day is all that a head will hold' : `${cost} crowns, for ${FIELDS[h.study].name}`, disabled: cost == null || !ready || poor(cost || 0), run() { if (G.takeLesson(h.study).ok) T.back(id, h.lesson.title, h.lesson.text, [`-${cost} crowns`, `${FIELDS[h.study].name}: you learn a good deal`]); } },
        !tongue && { label: h.words.label, icon: 'speech', hint: !ready ? 'Tomorrow' : `${N.lesson} crowns, for ${SPEECH[T.town.speech].name}`, disabled: !ready || poor(N.lesson), run() { pay(N.lesson); s.day += TUNE.speech.lesson.days; s.flags.lesson = s.day; G.practise(T.town.speech, TUNE.speech.lesson.points); T.back(id, h.words.title, h.words.text, [`-${N.lesson} crowns`, `Your ${SPEECH[T.town.speech].name} is better`]); } }].filter(Boolean), text);
    },
  };

  // ---- goods ----------------------------------------------------------------------------------------------
  function stall(town) {
    const M = town.market, s = S(), rng = G.rng, lvl = s.player.lvl.trade, may = (g) => !GOODS[g].lvl || lvl >= GOODS[g].lvl, n = (g, k) => Math.max(2, Math.round(GOODS[g].depth * k * (1 + 0.08 * (lvl - 1)) * (0.85 + rng() * 0.3))), at = (g, k) => Math.max(2, Math.round(GOODS[g].base * k * (0.93 + rng() * 0.14)));
    const guest = pick(rng, (M.guests || []).filter((g) => may(g) && !M.sells[g])), sells = Object.entries({ ...M.sells, ...(guest ? { [guest]: 0.3 } : {}) }).filter(([g]) => may(g));
    const id = Object.keys(town.houses).find((k) => town.houses[k].kind === 'market');
    return { id, shore: true, day: s.day, kind: 'merchant', cls: 'hoy', name: town.houses[id].name, flag: M.flag, goods: sells.map(([g, k]) => ({ id: g, qty: n(g, k), price: at(g, M.cheap || 0.56) })), wants: M.wants.filter(may).map((g) => ({ id: g, qty: n(g, 0.35), price: at(g, (M.dear || 1.5) * (GOODS[g].english ? 1 : N.foreign)) })) };
  }
  G.townGreet = () => G.townIn()?.market?.greet || null;

  // ---- goals and stories --------------------------------------------------------------------------------------
  /** The door of the harbour office of the town that she lies in. */
  G.quayDoor = () => { const p = G.port(), t = townOf[p]; return t ? Object.keys(t.houses).find((k) => t.houses[k].kind === 'quay') : { amsterdam: 'kade', santiago: 'muelle' }[p] || 'harbour'; };
  G.townObjective = () => {
    const town = G.townIn(); if (!town) return null; const s = S(), id = s.quests.tracked, own = id && id !== `port:${town.id}` ? G.goalObjective(id, false) : null;
    if (own) return { ...own, building: G.quayDoor() }; const w = rec(town.id); return { title: town.name, text: town.goal?.(kits[town.id])?.text || 'Walk about the town, or cast off from the quay', building: town.goal?.(kits[town.id])?.building || G.quayDoor() };
  };
  G.townGoal = (id, sea) => { const t = townOf[id], h = harbourById[id]; if (!t) return null; const c = t.call || {}; return { title: c.title || t.name, text: sea ? `Sail to ${t.name}${c.way ? `, ${c.way}` : ''}` : `Set sail for ${t.name}${c.way ? `. The way is ${c.way}` : ''}`, target: { lon: h.lon, lat: h.lat }, building: sea ? null : G.quayDoor() }; };
  /** A town that has never been seen and that London has begun to talk about, as a card for "Where next?". town.call: { title, hook, way, needs, pay }. */
  G.townCall = (card) => {
    const s = S(); if (s.story.step < 5) return null; const t = TOWNS.find((o) => o.call && !s.towns[o.id]?.ashore && G.meets(o.call.needs).ok && !(chartOf(harbourById[o.id].lon, harbourById[o.id].lat).far)); if (!t) return null;
    const h = harbourById[t.id]; return card({ id: `port:${t.id}`, career: 'adventure', title: t.call.title, hook: t.call.hook, pay: t.call.pay || 80, target: { lon: h.lon, lat: h.lat }, track: `port:${t.id}`, tag: 'A new harbour' });
  };
  /** What a town talks about: town.tells (ids of finds), or everything on its chart that has a story in `told`. */
  const chartTells = (id) => WORLD_SIGHTS.filter((x) => TOLD[x.id] && chartOf(x.lon, x.lat).id === id);
  const tells = (town) => (town.tells ? town.tells.map((id) => entryById[id].def) : chartTells(chartOf(harbourById[town.id].lon, harbourById[town.id].lat).id));
  const rumourElse = G.rumour;
  G.rumour = () => {
    const town = G.townIn(), id = G.chart().id; if (!town && !packOf(id)) return rumourElse(); const s = S();
    const free = (town ? tells(town) : chartTells(id)).filter((x) => TOLD[x.id] && !G.keptBy(x.id) && !s.discoveries[x.id] && !s.areas[x.id] && !s.known[x.id]).sort((a, b) => a.rank - b.rank).slice(0, 3);
    if (free.length) { const x = pick(G.rng, free); G.openArea(x.id, 'rumour'); return `"${TOLD[x.id]}. Look ${x.hint}." The water to search is ringed on your chart.`; }
    const idle = town?.idle || packOf(id)?.idle || all('idle'); return idle.length ? pick(G.rng, idle) : rumourElse();
  };
}
