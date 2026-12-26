/**
 * The port of Amsterdam: coming in, the six houses, the chart shop that buys coasts, and casting off. Words and people in data/amsterdam.js.
 * state.low: ashore (visits), sold { id: day } (pages copied by the chart shop), rung (its gifts so far), toll (free of pile money),
 *   plates: null | 'shop' | 'buy' | 'tell' (what became of the printer's daughter and her father's work).
 */
import { AMSTERDAM, portNear, toWorld } from '../core/geo.js';
import { HOUSES, SAY, NIGHTS, ORGAN, RUNGS, COPIED, PLATES, townById } from './data/amsterdam.js';
import { LOW_SIGHTS, LOW_IDS, LOW_TOLD } from './data/holland.js';
import { GOODS } from './data/goods.js';
import { TUNE } from './data/tuning.js';
import { ENTRIES, entryById } from './discoveries.js';
import { num, pick } from './util.js';

export const freshLow = () => ({ ashore: 0, left: 0, sold: {}, rung: 0, toll: 0, plates: null, stall: null, played: -99, read: 0, told: 0, asked: 0 });
export function repairLow(s) {
  const w = s.low; for (const id of Object.keys(w.sold)) if (entryById[id]?.kind !== 'sight') delete w.sold[id];
  w.rung = Math.min(RUNGS.length, Math.max(0, Math.round(num(w.rung)))); if (!['shop', 'buy', 'tell'].includes(w.plates)) w.plates = null; if (!Array.isArray(w.stall?.goods) || !Array.isArray(w.stall?.wants)) w.stall = null;
}

export function installAmsterdam(G) {
  G.public.push('port', 'inHolland', 'chartShop');
  const S = () => G.state, low = () => S().low, T = TUNE.amsterdam;
  /** The harbour that the ship lies in, or is nearest to: 'london' | 'amsterdam' | 'santiago'. */
  G.port = () => portNear(S().pos.x, S().pos.z).id;
  /** Ashore in Amsterdam. */
  G.inHolland = () => S().mode === 'city' && G.port() === 'amsterdam';
  const berth = () => { const p = toWorld(AMSTERDAM.lon, AMSTERDAM.lat); return { x: p.x, z: p.z, heading: Math.PI / 2 }; };
  const pay = (n) => { G.addGold(-n); G.sfx('coin'); }, poor = (n) => S().player.gold < n;
  const flemish = (skill, dc) => ({ skill, speech: 'flemish', dc });

  // ---- coming in and going out ---------------------------------------------------------------
  const arriveElse = G.arrivePort, departElse = G.departPort, whyNot = G.whyNot;
  G.arrivePort = () => (G.port() === 'amsterdam' ? arrive() : arriveElse());
  G.departPort = () => (G.port() === 'amsterdam' ? depart() : departElse());
  G.whyNot = (stocked) => { const out = whyNot(stocked); return G.inHolland() ? out.map((t) => t.replace('at the tavern', 'at the quay')) : out; };
  function arrive() {
    const s = S(), w = low(), towed = s.flags.towed, first = !w.ashore;
    if (!towed) G.live({ sea: true, quiet: true });
    G.rt.battle = null; G.rt.region = null; s.mode = 'city'; s.course = null; s.pending = []; s.pos = berth(); s.flags.towed = null; s.flags.freshDay = s.day;
    s.ship.fatigue = 0; G.addMorale(first ? 12 : 6); w.ashore++; w.left = s.day; G.practise('flemish');
    G.log(first ? 'Came ashore in Amsterdam.' : 'Put in at Amsterdam.', first ? 'globe' : undefined); if (String(s.quests.tracked) === 'port:amsterdam') s.quests.tracked = null;
    const fee = w.toll || towed ? 0 : Math.min(s.player.gold, Math.max(2, Math.round(G.shipStats().cargo * T.pile))), done = { label: 'Walk into the town', cancel: true, run() {} };
    const text = `${towed ? `${SAY.towed} ` : ''}${first ? SAY.first : SAY.again}`, card = (o) => G.panel({ type: 'event', icon: 'harbour', pic: 'amsterdam', theme: 'holland', place: true, title: 'Amsterdam', stats: true, ...o });
    if (!fee) card({ text: `${text}${w.toll ? ' He waves you through. He has told everybody why.' : ''}`, choices: [done] });
    else if (first) { const ck = { skill: 'wits', study: 'globe', dc: T.dc.piles }; card({ text: `${text} "Pile money", he says. "${fee} crowns. Unless you can tell me how many piles there are. Nobody can."`, choices: [
      { label: `Pay the ${fee} crowns`, icon: 'coin', run() { pay(fee); card({ outcome: true, good: true, text: 'He bites one of the crowns, writes it down, and gives you a receipt for one pile. You may look at it whenever you like.', rewards: [`-${fee} crowns`], choices: [done] }); } },
      { label: 'Count them', icon: 'spyglass', hint: 'By the rows, by the gate, and by your thumb', check: G.odds(ck), run: () => G.attempt({ title: 'How many piles?', icon: 'spyglass', check: ck, settle: (r) => { if (r.ok) { w.toll = 1; G.addMorale(5); return { text: 'You count one bay, count the bays, and take away the gate. "Eleven thousand, four hundred and six", you say. He goes quite pale. "And seven", he says, "since Tuesday." You never pay pile money again.', rewards: ['No pile money, ever', 'Morale +5'] }; } pay(fee); return { text: 'You reach nine hundred, and a gull lands on one. You begin again. Behind you, eleven ships are waiting to come in, and they have started to help. You pay.', rewards: [`-${fee} crowns`] }; } }) }] }); }
    else { pay(fee); card({ text: `${text} You give him ${fee} crowns for the use of a pile.`, choices: [done] }); }
    G.flushEdge(); G.autosave();
  }
  function depart() {
    const s = S(), reasons = G.whyNot(); if (reasons.length) return { ok: false, reasons };
    s.pending = []; s.flags.towed = null; s.flags.freshDay = s.day; low().left = s.day; G.rt.lastEvent = s.day; G.rt.warned = {}; G.rt.told = {}; G.rt.region = null; G.rt.battle = null; s.pos = berth(); return { ok: true, reasons };
  }

  // ---- the houses ---------------------------------------------------------------------------------
  const houseElse = G.openBuilding, talkElse = G.talkTo;
  G.openBuilding = (id) => { if (!G.inHolland()) return houseElse(id); if (!HOUSES[id]) return; G.sfx('door'); open[id](); };
  G.talkTo = (id) => {
    const p = townById[id]; if (!p || !G.inHolland()) return talkElse(id);
    const s = S(), seen = (s.flags.said ||= {}), pool = p.lines.filter((l) => !l.if || l.if(s)).sort((a, b) => !!b.if - !!a.if), n = seen[id] || 0; seen[id] = n + 1;
    const choices = [{ label: 'Good day', cancel: true, run() {} }]; if (p.building) choices.unshift({ label: `Go in: ${HOUSES[p.building].name}`, icon: HOUSES[p.building].icon, run: () => G.openBuilding(p.building) });
    if (id === 'mayken' && !low().plates) choices.unshift({ label: 'Ask what she is carrying', icon: 'chart', run: () => meetMayken() });
    if (id === 'pietertje') choices.unshift({ label: 'Buy an eel', icon: 'fish', hint: poor(1) ? 'You have not one crown' : '1 crown', disabled: poor(1), run() { pay(1); G.addMorale(1); G.panel({ type: 'talk', person: p, text: 'This one is Hendrik. He says that you may eat him, but he would like to be asked first.', rewards: ['Morale +1'], choices: [{ label: 'Good day', cancel: true, run() {} }] }); } });
    G.panel({ type: 'talk', person: p, text: pool[n % pool.length].t, choices });
  };
  /** A house with things to do in it. Everything comes back to the house until the captain leaves. */
  const house = (id, choices, text) => G.panel({ type: 'event', icon: HOUSES[id].icon, pic: `amsterdam-${id}`, theme: 'holland', place: true, title: HOUSES[id].name, text: text || SAY[id], stats: true, choices: [...choices, ...G.serviceChoices('amsterdam', id), { label: 'Back to the street', cancel: true, quiet: true, run() {} }] });
  const back = (id, title, text, rewards, good = true) => G.panel({ type: 'event', icon: HOUSES[id].icon, theme: 'holland', title, text, rewards, good, outcome: true, choices: [{ label: 'Go on', cancel: true, run: () => open[id]() }] });
  const open = {
    kade() {
      const s = S(), st = G.shipStats(), d = G.supplyDays(), now = Math.max(0, Math.floor(Math.min(d.food, d.water))), mend = G.repairCost(), want = Math.min(st.crewMax, Math.ceil(st.crewMin * 1.25)) - s.ship.crew, why = G.whyNot();
      const stock = (n, hint) => { const p = G.provision(n); return { label: `Food and water for ${n} days`, icon: 'barrel', hint: n <= now ? 'You have that already' : !p.casks ? `No room, or no money. You have ${now} days` : `${p.cost} crowns${p.days < n ? `. There is only enough ${p.short === 'gold' ? 'money' : 'room'} for ${p.days}` : ''}. ${hint}`, disabled: n <= now || !p.casks, run() { pay(p.cost); s.ship.food += p.food; s.ship.water += p.water; back('kade', 'The casks go down', 'Rye bread, herring, cheese, and water that has come by boat from another town, because this one is standing in its own.', [`Food +${p.food}`, `Water +${p.water}`, `-${p.cost} crowns`]); } }; };
      house('kade', [
        { label: 'Cast off', icon: 'ship', hint: why[0] || `You have food and water for ${now} days`, disabled: why.length > 0, run: () => G.emit('castoff') },
        stock(10, 'Enough for London'), stock(18, 'Enough for the islands and home'),
        ...(mend > 2 ? [{ label: 'Mend hull and sails', icon: 'repair', hint: `${mend} crowns`, disabled: poor(1), run() { const was = s.player.gold; G.repair(); back('kade', 'Mended', 'Four men come with a pot of tar and a bill. The bill is longer than the job. Both are very neat.', [`Hull ${Math.round(s.ship.hull / st.maxHull * 100)}%`, `-${was - s.player.gold} crowns`]); } }] : []),
        ...(want > 0 ? [{ label: `Hire ${want} hands`, icon: 'crew', hint: `${want * 6} crowns. Frisians, Danes and a philosopher`, disabled: poor(6), run() { const was = s.ship.crew; G.hire(want); back('kade', 'New hands', 'They bring their own spoons. The philosopher asks whether the ship is moving, or the sea. The bosun gives him a bucket.', [`Crew +${s.ship.crew - was}`]); } }] : [])]);
    },
    waag() { const w = low(), s = S(); if (!w.stall || s.day - w.stall.day > T.restock) w.stall = newStall(); w.stall.heard = false; G.meetSpeaker(w.stall); G.panel({ type: 'barter', npc: w.stall }); },
    kaart() {
      const s = S(), w = low(), shop = G.chartShop(), cost = G.lessonCost('globe'), ready = G.canLesson(), tongue = G.language('flemish').level >= TUNE.speech.lesson.upto;
      const next = shop.next ? `You have brought her ${shop.sold} true ${shop.sold === 1 ? 'coast' : 'coasts'}. At ${shop.next.at} she will have something for you.` : 'She has nothing left to teach you about paper.';
      house('kaart', [
        { label: shop.list.length ? `Let her copy ${shop.list.length === 1 ? 'a page' : `${shop.list.length} pages`}` : 'Show her your pages', icon: 'journal', hint: shop.list.length ? `${shop.gold} crowns. You keep the pages, and the Library still pays for them` : shop.dim ? 'She wants pages that you understand. Some of yours still say "something"' : 'She has copied everything that you have found', disabled: !shop.list.length, run: copy },
        { label: 'An afternoon with the globes', icon: 'globe', hint: cost == null ? 'She says that you should be teaching her' : !ready ? 'Tomorrow. One lesson a day is all that a head will hold' : `${cost} crowns, for Geography`, disabled: cost == null || !ready || poor(cost || 0), run() { const r = G.takeLesson('globe'); if (r.ok) back('kaart', 'The globes', 'She turns the globe until Holland is on the top, and asks you why it should not be. You cannot say. You go away and think about it for years.', [`-${cost} crowns`, 'Geography: you learn a good deal']); } },
        ...(tongue ? [] : [{ label: 'Let her correct your Flemish', icon: 'speech', hint: !ready ? 'Tomorrow' : `${T.lesson} crowns, and your pride`, disabled: !ready || poor(T.lesson), run() { pay(T.lesson); s.day += TUNE.speech.lesson.days; s.flags.lesson = s.day; G.practise('flemish', TUNE.speech.lesson.points); back('kaart', 'The letter G', 'There is a sound in the middle of the word that you make by nearly choking. You make it by nearly choking. "Better", she says. "Now without dying."', [`-${T.lesson} crowns`, 'Your Flemish is better']); } }]),
        ...(w.plates === 'buy' ? [{ label: 'Show her the copper plates', icon: 'chart', lean: 'kind', hint: 'She would know what they are, and who should have them', run() { G.lean('kind'); w.plates = 'shop'; G.addFame(T.fame); const f = tip(['plompe', 'brill', 'brittenburg']); back('kaart', 'The mouths of the Scheldt', `${PLATES.shop.replace('"My father", says Mayken. "And the lettering?" "Me."', 'You tell her. She puts on her shawl, goes out, and comes back with Mayken Verhulst.')}`, [`Fame +${T.fame}`, ...f]); } }] : []),
      ], `${SAY.kaart}${w.plates === 'shop' ? ' At the second bench Mayken Verhulst is cutting a compass rose, and does not look up.' : w.plates === 'tell' ? ' "I have heard about you and a man in a good cloak", she says. "I still buy coasts. I pay you less for them."' : ''}\n\n${next}`);
    },
    herberg() {
      const s = S(), w = low(), room = Math.ceil(s.ship.crew * 0.9 + 6), drink = 10;
      if (!w.plates && w.asked !== w.ashore && (Object.keys(w.sold).length || w.ashore > 1)) return meetMayken(() => open.herberg());
      const guest = G.strangerAt(); house('herberg', [...G.girlChoice('herberg'), ...(guest ? [guest] : []),
        { label: 'Three nights in a cupboard', icon: 'crew', hint: `${room} crowns for everybody. Heals, and calms`, disabled: poor(room), run() { pay(room); for (let i = 0; i < 3 && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } G.calm(3); G.addMorale(12); if (s.captain.fortune < TUNE.dice.fortune) s.captain.fortune = TUNE.dice.fortune; const i = G.lifeInfo(); back('herberg', 'Three nights', NIGHTS[(w.ashore + Math.floor(s.day)) % NIGHTS.length], ['Morale +12', `Health ${i.hp} of ${i.max ?? G.maxHealth()}`, `-${room} crowns`]); G.flushEdge(); } },
        { label: 'Buy a round, and listen', icon: 'spyglass', hint: `${drink} crowns`, disabled: poor(drink), run() { pay(drink); G.practise('flemish'); back('herberg', 'What they say in the Dry Herring', G.rumour(), [`-${drink} crowns`]); } }]);
    },
    kerk() {
      const s = S(), w = low(), old = { study: 'folk', dc: T.dc.stones, speech: 'flemish', skill: 'eyes' }, heard = s.day - w.played < T.organ;
      house('kerk', [
        { label: 'Stay for the organ', icon: 'moonstar', hint: heard ? 'He plays again in a few days' : 'It costs nothing. It takes the evening', disabled: heard, run() { w.played = s.day; s.day += 0.25; G.calm(2); G.addMorale(10); back('kerk', 'After the sermon', ORGAN, ['Morale +10', 'You are no longer uneasy']); } },
        { label: 'Put five crowns in the poor box', icon: 'church', hint: s.flags.blessed > s.day ? 'You have done that' : 'Everybody\'s luck is better for it', disabled: poor(5) || s.flags.blessed > s.day, run() { G.pray(); back('kerk', 'The poor box', '"It does not buy you anything", says Barent. "We are very firm about that." He looks at the box. "Still", he says.', ['Morale +10', '-5 crowns']); } },
        { label: 'Read the floor', icon: 'book', check: w.read ? null : G.odds(old), hint: w.read ? 'You have read all that feet have left' : 'Two hundred years of captains, and what they sailed into', disabled: !!w.read, run() { G.attempt({ title: 'The floor of the Old Church', icon: 'book', check: old, settle: (r) => { w.read = 1; G.learn('folk', 3); G.practise('flemish'); return { text: r.ok ? `One stone has no name on it, only a ship, a rock and a date. You put the date together with something that you heard on the quay. ${G.rumour()}` : 'You read that Jan lies here, and that Jan lies here, and that Jan was a cheese merchant. The rest has been walked away. Peoples and customs: 3 notes', then: () => open.kerk() }; } }); } }]);
    },
    werf() {
      const up = (k, label, text, gain) => { const full = G.upgradeCost(k), cost = full == null ? null : Math.round(full * T.yard); return { label, icon: k === 'sails' ? 'wind' : 'barrel', hint: cost == null ? 'She has the best there is' : `${cost} crowns. The Thames asks ${full}`, disabled: cost == null || poor(cost), run() { G.state.player.gold += full - cost; const r = G.buyUpgrade(k); if (r.ok) back('werf', label, text, [`-${cost} crowns`, gain]); } }; };
      house('werf', [
        up('hold', 'A deeper hold', 'Harmen moves one wall, two beams and the place where the cook sleeps. There is room for a great deal more. The cook has been told that it is only until spring.', 'More room in the hold'),
        up('sails', 'A Dutch suit of sails', 'Haarlem linen, cut full, on a taller topmast. "Now three men can do it", says Harmen, "and the rest can peel things."', 'A faster ship')]);
    },
  };

  // ---- the chart shop: the reason to come here ----------------------------------------------------
  const price = (id) => Math.max(4, Math.round(G.fullPay(id) * (entryById[id].cat === 'west' ? T.far : T.page) * (low().plates === 'tell' ? T.shame : 1)));
  /** { list: [{ id, name, gold }] to be copied, gold, sold, dim: found but not understood, next: the gift to come } */
  G.chartShop = () => {
    const w = low(), mine = ENTRIES.filter((e) => e.kind === 'sight' && G.isFound(e.id) && w.sold[e.id] == null), list = mine.filter((e) => G.tierOf(e.id) >= 2).map((e) => ({ id: e.id, name: G.nameOf(e.id), gold: price(e.id) }));
    return { list, gold: list.reduce((n, x) => n + x.gold, 0), sold: Object.keys(w.sold).length, dim: mine.length - list.length, next: RUNGS[w.rung] || null };
  };
  const tip = (ids) => { for (const id of [...ids, ...LOW_SIGHTS.map((x) => x.id)]) if (!G.keptBy(id) && G.openArea(id)) return [`On your chart: ${entryById[id].name}, ${entryById[id].def.hint}`]; return []; };
  function copy() {
    const s = S(), w = low(), shop = G.chartShop(); if (!shop.list.length) return; for (const x of shop.list) w.sold[x.id] = Math.floor(s.day);
    G.addGold(shop.gold); G.addXp('adventure', shop.list.length * T.xp); G.log(`${shop.list.length === 1 ? 'A page was' : `${shop.list.length} pages were`} copied at the Open Compass.`);
    const names = shop.list.slice(0, 4).map((x) => x.name.replace(/^The /, 'the ')).join(', ');
    G.panel({ type: 'event', icon: 'chart', theme: 'holland', title: 'Copied', outcome: true, good: true, text: `${COPIED[w.told++ % COPIED.length]} She copies ${names}${shop.list.length > 4 ? ` and ${shop.list.length - 4} more` : ''}.`, rewards: [`+${shop.gold} crowns`, `True coasts: ${Object.keys(w.sold).length}`], choices: [{ label: 'Go on', cancel: true, run: gift }] });
  }
  /** Her thanks, one at a time. */
  function gift() {
    const w = low(), r = RUNGS[w.rung]; if (!r || Object.keys(w.sold).length < r.at) return open.kaart();
    w.rung++; const out = r.gain ? [r.gain] : []; if (r.id === 'sheet') { out.push(...tip(['urk', 'brill']), ...tip(['wad', 'spoonbill'])); if (!out.length) { G.addGold(T.sheet); out.push(`+${T.sheet} crowns`); } } if (r.id === 'title') { G.addFame(T.title); out.push(`Fame +${T.title}`); }
    G.log(`At the Open Compass: ${r.title.replace(/^A /, 'a ').replace(/^The /, 'the ')}.`, 'chart'); G.sfx('page');
    G.panel({ type: 'event', icon: 'chart', theme: 'holland', title: r.title, outcome: true, good: true, text: r.text, rewards: out, choices: [{ label: 'Thank her', cancel: true, run: gift }] });
  }
  /** The pilot-book works like a tool that no shop sells. */
  const fx = G.fx, gear = G.gear, book = () => G.state?.low?.rung >= 2;
  G.fx = (k) => fx(k) + (k === 'sight' && book() ? T.sight : 0);
  G.gear = (c) => (c.study === 'globe' && book() ? [...gear(c), { label: 'Pauwels\'s pilot-book', n: 1 }] : gear(c));

  // ---- the printer's daughter ------------------------------------------------------------------------
  function meetMayken(then) {
    const s = S(), w = low(), cost = T.plates; w.asked = w.ashore; const go = then || (() => {}), end = (k, rewards) => { w.plates = k; G.panel({ type: 'event', icon: 'chart', theme: 'holland', title: PLATES.title, text: PLATES[k], rewards, good: k !== 'tell', outcome: true, choices: [{ label: 'Go on', cancel: true, run: go }] }); };
    G.panel({ type: 'event', icon: 'chart', pic: 'amsterdam-mayken', theme: 'holland', title: PLATES.title, text: PLATES.text, choices: [
      { label: 'Walk her to the Open Compass', icon: 'chart', lean: 'kind', hint: 'Geertrui Pauwels has a spare bench, and a strong door', run() { G.lean('kind'); G.addFame(T.fame); G.addMorale(4); G.log('Took a printer\'s daughter to the Open Compass.', 'chart'); end('shop', [`Fame +${T.fame}`, 'Morale +4', ...tip(['plompe', 'brill', 'brittenburg'])]); } },
      { label: 'Buy the plates from her', icon: 'coin', hint: poor(cost) ? `She needs ${cost} crowns for them` : `${cost} crowns. Every channel of the Scheldt`, disabled: poor(cost), run() { pay(cost); G.learn('globe', 4); end('buy', [`-${cost} crowns`, 'Geography: 4 notes', ...tip(['brill', 'plompe'])]); } },
      { label: 'Find the man in the good cloak', icon: 'spyglass', lean: 'hard', hint: `He would pay ${T.cloak} crowns to know where she sits`, run() { G.lean('hard'); G.addGold(T.cloak); G.addMorale(-6); end('tell', [`+${T.cloak} crowns`, 'Morale -6']); } },
      { label: 'Leave her in peace', quiet: true, cancel: true, run() { G.panel({ type: 'event', icon: 'chart', theme: 'holland', title: PLATES.title, outcome: true, good: true, text: 'You drink up. She does not take her feet off the parcel until you have gone. She will be here another day, or she will not.', choices: [{ label: 'Go on', cancel: true, run: go }] }); } }] });
  }

  // ---- goods ----------------------------------------------------------------------------------------------
  function newStall() {
    const s = S(), rng = G.rng, lvl = s.player.lvl.trade, n = (g, k) => Math.max(2, Math.round(GOODS[g].depth * k * (1 + 0.08 * (lvl - 1)) * (0.85 + rng() * 0.3))), at = (g, k) => Math.max(2, Math.round(GOODS[g].base * k * (0.93 + rng() * 0.14)));
    const guest = pick(rng, ['stockfish', 'hemp', 'timber', 'furs', 'amber', 'pepper'].filter((g) => !GOODS[g].lvl || lvl >= GOODS[g].lvl));   // everything passes through here sooner or later
    return { id: 'waag', shore: true, day: s.day, kind: 'merchant', cls: 'hoy', name: HOUSES.waag.name, flag: 'flanders', hull: 1, maxHull: 1, crew: 3, gold: 400, hostile: false, mood: 'calm', stubborn: 0.05, region: 'zuider',
      goods: [{ id: 'cheese', qty: n('cheese', 0.6), price: at('cheese', 0.52) }, { id: 'linen', qty: n('linen', 0.5), price: at('linen', 0.55) }, { id: 'charts', qty: n('charts', 0.4), price: at('charts', 0.56) }, { id: guest, qty: n(guest, 0.35), price: at(guest, 0.66) }],
      wants: Object.keys(GOODS).filter((g) => GOODS[g].english && GOODS[g].wants?.some((r) => LOW_IDS.includes(r)) && (!GOODS[g].lvl || lvl >= GOODS[g].lvl)).map((g) => ({ id: g, qty: n(g, 0.35), price: at(g, 1.5) })) };
  }

  // ---- stories: in Amsterdam they talk about their own coast first --------------------------------------------
  const rumourElse = G.rumour;
  G.rumour = () => {
    const s = S(); if (!G.inHolland()) return rumourElse(); const free = LOW_SIGHTS.filter((x) => !G.keptBy(x.id) && !s.discoveries[x.id] && !s.areas[x.id] && !s.known[x.id]).sort((a, b) => a.rank - b.rank).slice(0, 3);
    if (!free.length) return rumourElse(); const x = pick(G.rng, free); G.openArea(x.id, 'rumour'); return `"${LOW_TOLD[x.id]}. Look ${x.hint}." The water to search is ringed on your chart.`;
  };
}
