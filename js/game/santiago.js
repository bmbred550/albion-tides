/**
 * The port of Santiago de Cuba: coming in, the six houses, what the town has noticed, and casting off. Words and people in data/santiago.js.
 * state.west.watch: 0 to 12, how many people have told Don Gaspar that the ship is English. state.west.paper: his licence holds until this day.
 */
import { SANTIAGO, toWorld } from '../core/geo.js';
import { HOUSES, SAY, NIGHTS, TOLD, ANTON, neighbourById } from './data/santiago.js';
import { FAR_SIGHTS, INDIES_REGIONS } from './data/indies.js';
import { GOODS } from './data/goods.js';
import { TUNE } from './data/tuning.js';
import { clamp, pick } from './util.js';

export function installSantiago(G) {
  G.public.push('arrivePort', 'departPort');
  const S = () => G.state, west = () => S().west, T = TUNE.santiago, ISLES = Object.keys(INDIES_REGIONS);
  const here = () => G.chart().id === 'indies';                                // the other harbours over there belong to town.js
  const berth = () => { const p = toWorld(SANTIAGO.lon, SANTIAGO.lat); return { x: p.x, z: p.z, heading: Math.PI }; };
  const sworn = () => !!G.inService?.('spain'), papers = () => west().paper > S().day || sworn();   // the King's own people need no licence
  /** More people have noticed. A licence makes them look the other way. */
  const notice = (n) => { west().watch = clamp(west().watch + (papers() ? 0 : n), 0, T.most); };
  const words = () => (sworn() ? SAY.sworn : papers() ? SAY.paper : west().watch >= T.close ? 'Too many people have noticed you. Somebody will have to do something about it soon.' : west().watch >= 3 ? 'People have begun to notice you.' : 'Nobody has noticed you, officially.');

  // ---- coming in and going out ---------------------------------------------------------------
  const arriveLondon = G.arriveLondon, departLondon = G.departLondon, whyNot = G.whyNot;
  G.arrivePort = () => (here() ? arriveSantiago() : arriveLondon());
  G.departPort = () => (here() ? departSantiago() : departLondon());
  G.whyNot = (stocked) => { const out = whyNot(stocked); return G.abroad() ? out.map((t) => t.replace('at the tavern', 'at the quay')) : out; };
  function arriveSantiago() {
    const s = S(), towed = s.flags.towed, w = west(), first = !w.ashore;
    if (!towed) G.live({ sea: true, quiet: true });
    G.rt.battle = null; G.rt.region = null; s.mode = 'city'; s.course = null; s.pending = []; s.pos = berth(); s.flags.towed = null; s.flags.freshDay = s.day;
    s.ship.fatigue = 0; G.addMorale(first ? 15 : 8); w.watch = Math.max(0, w.watch - Math.floor((s.day - (w.left ?? s.day)) / T.forget)); w.left = s.day; w.ashore = (w.ashore || 0) + 1;
    G.log(first ? 'Came ashore in Santiago de Cuba.' : 'Put in at Santiago de Cuba.', 'globe'); if (first) s.life.story.push({ day: Math.floor(s.day), text: 'Walked ashore in Santiago de Cuba.', icon: 'globe' }); G.practise('spanish');
    const spanish = { skill: 'tongue', speech: 'spanish', dc: T.dc.story };
    G.panel({ type: 'event', icon: 'globe', pic: 'santiago', theme: 'indies', place: true, title: 'Santiago de Cuba', text: `${towed ? `${SAY.towed} ` : ''}${first ? `${SAY.first} A boy in a very large helmet asks who you are.` : SAY.again}`, stats: true, choices: first && sworn() ? [{ label: 'Show the seal of the House of Trade', icon: 'flag', cancel: true, run() { G.panel({ type: 'event', icon: 'globe', title: 'Santiago de Cuba', outcome: true, good: true, text: 'The boy reads it twice, upside down the first time. Then the helmet salutes, and goes on nodding for a while after the boy has stopped.', choices: [{ label: 'Walk into the town', cancel: true, run() {} }] }); } }] : first ? [
      { label: '"Flemish. Very Flemish."', hint: 'If they believe it, nobody will look twice', check: G.odds(spanish), run: () => G.attempt({ title: 'Very Flemish', icon: 'globe', check: spanish, settle: (r) => { if (!r.ok) notice(3); return { text: r.ok ? '"Ah", says the boy, and turns to the square. "FLEMISH!" he shouts. The whole square relaxes, and goes back to its hens.' : '"Say something in Flemish", says the boy. You say something. He thinks about it. "That was a cough", he says.' }; } }) },
      { label: '"English. And very hungry."', lean: 'kind', hint: 'The truth, and some of them will remember it', run() { G.lean('kind'); notice(1); G.addMorale(5); G.panel({ type: 'event', icon: 'globe', title: 'Santiago de Cuba', outcome: true, good: true, text: 'The helmet tips back. "My mother has soup", he says. By the time you have eaten it, eleven people have come to look at you, and all of them have agreed that they did not. Morale +5', choices: [{ label: 'Walk into the town', cancel: true, run() {} }] }); } },
    ] : [{ label: 'Walk into the town', cancel: true, run() {} }] });
    G.flushEdge(); G.autosave();
  }
  function departSantiago() {
    const s = S(), reasons = G.whyNot(); if (reasons.length) return { ok: false, reasons };
    s.pending = []; s.flags.towed = null; s.flags.freshDay = s.day; west().left = s.day; G.rt.lastEvent = s.day; G.rt.warned = {}; G.rt.told = {}; G.rt.region = null; G.rt.battle = null; s.pos = berth(); return { ok: true, reasons };
  }

  // ---- the houses ---------------------------------------------------------------------------------
  const londonHouse = G.openBuilding, londonTalk = G.talkTo;
  G.openBuilding = (id) => { if (!here()) return londonHouse(id); if (!HOUSES[id]) return; G.sfx('door'); if (id !== 'casa' && west().watch >= T.close && !papers() && west().warned !== Math.floor(S().day)) return guard(id); open[id](); };
  G.talkTo = (id) => {
    const p = neighbourById[id]; if (!here() || !p) return londonTalk(id);
    const s = S(), seen = (s.flags.said ||= {}), pool = p.lines.filter((l) => !l.if || l.if(s)).sort((a, b) => !!b.if - !!a.if), n = seen[id] || 0; seen[id] = n + 1;
    const choices = [{ label: 'Good day', cancel: true, run() {} }]; if (p.building) choices.unshift({ label: `Go in: ${HOUSES[p.building].name}`, icon: HOUSES[p.building].icon, run: () => G.openBuilding(p.building) });
    if (id === 'mateo') choices.unshift({ label: 'Ask about the islands', icon: 'spyglass', hint: 'He knows every reef, and most of the stories', run: () => G.panel({ type: 'talk', person: p, text: G.rumour(), choices: [{ label: 'Thank him', cancel: true, run() {} }] }) });
    G.panel({ type: 'talk', person: p, text: pool[n % pool.length].t, choices });
  };
  /** A house with things to do in it. Everything comes back to the house until the captain leaves. */
  const house = (id, choices, text) => G.panel({ type: 'event', icon: HOUSES[id].icon, pic: `santiago-${id}`, theme: 'indies', place: true, title: HOUSES[id].name, text: text || SAY[id], stats: true, choices: [...choices, { label: 'Back to the street', cancel: true, quiet: true, run() {} }] });
  const back = (id, title, text, rewards, good = true) => G.panel({ type: 'event', icon: HOUSES[id].icon, theme: 'indies', title, text, rewards, good, outcome: true, choices: [{ label: 'Go on', cancel: true, run: () => open[id]() }] });
  const pay = (n) => { G.addGold(-n); G.sfx('coin'); };
  const poor = (n) => S().player.gold < n;
  const open = {
    muelle() {
      const s = S(), st = G.shipStats(), d = G.supplyDays(), now = Math.max(0, Math.floor(Math.min(d.food, d.water))), mend = G.repairCost(), want = Math.min(st.crewMax, Math.ceil(st.crewMin * 1.25)) - s.ship.crew, why = G.whyNot();
      const stock = (n, hint) => { const p = G.provision(n); return { label: `Food and water for ${n} days`, icon: 'barrel', hint: n <= now ? 'You have that already' : !p.casks ? `No room, or no money. You have ${now} days` : `${p.cost} crowns${p.days < n ? `. There is only enough ${p.short === 'gold' ? 'money' : 'room'} for ${p.days}` : ''}. ${hint}`, disabled: n <= now || !p.casks, run() { pay(p.cost); s.ship.food += p.food; s.ship.water += p.water; back('muelle', 'The casks go down', `Cassava bread, salt pork, limes, and water from the river above the town. "Weather provisions", writes Inés.`, [`Food +${p.food}`, `Water +${p.water}`, `-${p.cost} crowns`]); } }; };
      house('muelle', [
        { label: 'Cast off', icon: 'ship', hint: why[0] || `You have food and water for ${now} days`, disabled: why.length > 0, run: () => G.emit('castoff') },
        stock(12, 'Enough for the islands'), stock(45, 'Enough for the way home'),
        ...(mend > 2 ? [{ label: 'Mend hull and sails', icon: 'repair', hint: `${mend} crowns. Domingo does it, in cedar`, disabled: poor(1), run() { const was = s.player.gold; G.repair(); back('muelle', 'Good cedar', 'Domingo Bran walks round her twice, hits her once, and sends for planks. The new wood smells better than the ship ever did.', [`Hull ${Math.round(s.ship.hull / st.maxHull * 100)}%`, `-${was - s.player.gold} crowns`]); } }] : []),
        ...(want > 0 ? [{ label: `Hire ${want} hands`, icon: 'crew', hint: `${want * 6} crowns. Free men, and good sailors`, disabled: poor(6), run() { const was = s.ship.crew; G.hire(want); back('muelle', 'New hands', 'Fishermen, a cook, and a man who says that he once fell off a ship belonging to Drake. All of them know which end of a rope is which.', [`Crew +${s.ship.crew - was}`]); } }] : [])], `${SAY.muelle}\n\n${words()}`);
    },
    mercado() {
      const w = west(), s = S(); if (!w.stall || s.day - w.stall.day > T.restock) w.stall = newStall();
      w.stall.heard = false; G.meetSpeaker(w.stall); G.panel({ type: 'barter', npc: w.stall }); if (!papers() && w.traded !== Math.floor(s.day)) { w.traded = Math.floor(s.day); notice(1); }
    },
    taberna() {
      const s = S(), room = Math.ceil(s.ship.crew * 0.8 + 6), fruit = Math.ceil(s.ship.crew * 0.5 + 2), drink = 12;
      const guest = G.strangerAt(); house('taberna', [...(guest ? [guest] : []),
        { label: 'Three nights in a hammock', icon: 'crew', hint: `${room} crowns for everybody. Heals, and calms`, disabled: poor(room), run() { pay(room); for (let i = 0; i < 3 && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } G.calm(3); G.addMorale(12); if (s.captain.fortune < TUNE.dice.fortune) s.captain.fortune = TUNE.dice.fortune; const i = G.lifeInfo(); back('taberna', 'Three nights', NIGHTS[(w0() + Math.floor(s.day)) % NIGHTS.length], ['Morale +12', `Health ${i.hp} of ${i.max ?? G.maxHealth()}`, `-${room} crowns`]); G.flushEdge(); } },
        { label: 'Buy every lime in the heap', icon: 'food', hint: `${fruit} crowns. Good against scurvy`, disabled: poor(fruit), run() { pay(fruit); s.flags.freshDay = s.day + T.limes; if (s.life.ill?.id === 'scurvy') s.life.ill = null; G.addMorale(4); back('taberna', 'Limes', 'The crew eat them like men who have been told to. Then they eat them like men who have not. There are enough left for the first week at sea.', ['Morale +4', `Fresh food for ${T.limes} days at sea`, `-${fruit} crowns`]); } },
        { label: 'Buy Mateo a drink, and listen', icon: 'spyglass', hint: `${drink} crowns`, disabled: poor(drink), run() { pay(drink); G.practise('spanish'); back('taberna', 'What Mateo knows', G.rumour(), [`-${drink} crowns`]); } }]);
    },
    casa() {
      const s = S(), w = west(), gift = Math.round(T.gift + w.watch * 12), ck = { skill: 'tongue', speech: 'spanish', dc: T.dc.licence }, held = papers();
      house('casa', held ? [{ label: 'Admire the cheese', hint: 'He is proud of it', run: () => back('casa', 'The King\'s furnace', '"The heat never comes in here", says Don Gaspar. "Forty thousand pesos of gold went through this hole, and I tell you honestly that the cheese is a better use."') }] : [
        { label: `Leave ${gift} crowns under the cheese`, icon: 'coin', hint: `He writes you a paper for ${T.paper} days`, disabled: poor(gift), run() { pay(gift); paper(); back('casa', 'A paper', '"What cheese?" says Don Gaspar. He writes for some time. You are now a ship of no particular country, in need of repairs, and it has a seal on it.', [`-${gift} crowns`, `Nobody will notice you for ${T.paper} days`]); } },
        { label: 'Talk to him about Havana', icon: 'letter', check: G.odds(ck), hint: w.asked === Math.floor(s.day) ? 'Not twice in one day' : 'He can talk about Havana for a long time', disabled: w.asked === Math.floor(s.day), run() { w.asked = Math.floor(s.day); G.attempt({ title: 'About Havana', icon: 'letter', check: ck, settle: (r) => { G.practise('spanish'); if (r.ok) paper(); else notice(1); return { text: r.ok ? 'He has asked Havana for soldiers, powder, a doctor and a new roof. You say that it is a scandal. Nobody has said so before. He writes your paper himself, and underlines it.' : 'You say something kind about Havana. It is the wrong thing to say. He rings the bell that they sent him instead of cannon.', then: () => open.casa() }; } }); } }],
      `${SAY.casa}\n\n${sworn() ? SAY.sworn : held ? SAY.paper : w.watch >= T.close ? SAY.watched : SAY.known}`);
    },
    iglesia() {
      const s = S(), old = { study: 'relics', dc: T.dc.register, speech: 'latin', skill: 'wits' }, w = west();
      house('iglesia', [
        { label: 'Light a candle', icon: 'church', hint: '5 crowns. Everybody\'s luck is better for it', disabled: poor(5) || s.flags.blessed > s.day, run() { G.pray(); back('iglesia', 'A candle', '"It works for heretics too", says Fray Anselmo. "It is mostly wax."', ['Morale +10', '-5 crowns']); } },
        { label: 'Read the old registers', icon: 'book', check: w.read ? null : G.odds(old), hint: w.read ? 'You have read what the ants have left' : 'Damp Latin, and seventy years of ants', disabled: !!w.read, run() { G.attempt({ title: 'The old registers', icon: 'book', check: old, settle: (r) => { w.read = Math.floor(s.day); G.learn('relics', 3); return { text: r.ok ? `Between two baptisms somebody has written down what the first settlers were told by the people who were here before. ${G.rumour()}` : 'You read about four baptisms, a goat, and a quarrel about the goat. The ants have had the rest. Antiquities: 3 notes', then: () => open.iglesia() }; } }); } }]);
    },
    fragua() {
      const s = S(), w = west(), met = w.anton != null;
      const end = (k, rewards) => { w.anton = k; back('fragua', ANTON.title, ANTON[k], rewards, k !== 'leave'); };
      if (!met && s.flags.said?.domingo) return G.panel({ type: 'event', icon: 'lantern', pic: 'santiago-anton', theme: 'indies', title: ANTON.title, text: ANTON.text, choices: [
        { label: 'Take him aboard', icon: 'ship', lean: 'kind', hint: 'People will notice', run() { G.lean('kind'); if (s.ship.crew < G.shipStats().crewMax) s.ship.crew++; notice(3); G.addMorale(8); G.addFame(T.fame); w.anton = 'take'; end('take', ['Crew +1', 'Morale +8', `Fame +${T.fame}`]); } },
        { label: 'Food, a knife, and your shoes', icon: 'food', hint: 'He will try for the mountains', run() { notice(1); G.addMorale(4); end('food', ['Morale +4']); } },
        { label: 'Say that you saw nobody', quiet: true, cancel: true, run() { G.addMorale(-4); end('leave', ['Morale -4']); } }] });
      const cost = G.upgradeCost('hull'); house('fragua', [
        { label: 'Cedar planks over the oak', icon: 'hull', hint: cost == null ? 'There is no room for another plank' : `${cost} crowns. A stronger hull, and better in rough seas`, disabled: cost == null || poor(cost), run() { const r = G.buyUpgrade('hull'); if (r.ok) back('fragua', 'Red wood, red metal', 'He puts it on himself, plank by plank, with his own copper nails, and hums. "The worm here eats Spanish ships", he says. "It has not been offered this."', [`-${cost} crowns`, 'A stronger hull']); } },
        { label: 'Ask how he came here', icon: 'speech', run() { s.flags.said ||= {}; s.flags.said.domingo = (s.flags.said.domingo || 0) + 1; back('fragua', 'Domingo Bran', `"${neighbourById.domingo.lines[0].t}" He turns the pot over, and looks for a fault in it. There is none.`); } }], `${SAY.fragua}${met && w.anton === 'take' ? '\n\n"How is he?" says Domingo, to the pot. You tell the pot that he is well.' : ''}`);
    },
  };
  const w0 = () => west().ashore || 0;
  const paper = () => { west().paper = S().day + T.paper; west().watch = 0; };
  function newStall() {
    const s = S(), rng = G.rng, lvl = s.player.lvl.trade, n = (g, k) => Math.max(2, Math.round(GOODS[g].depth * k * (1 + 0.08 * (lvl - 1)) * (0.85 + rng() * 0.3))), at = (g, k) => Math.max(2, Math.round(GOODS[g].base * k * (0.93 + rng() * 0.14)));
    return { id: 'stall', shore: true, day: s.day, kind: 'merchant', cls: 'hoy', name: HOUSES.mercado.name, flag: 'spain', hull: 1, maxHull: 1, crew: 3, gold: 200, hostile: false, mood: 'calm', stubborn: 0.05, region: 'windward',
      goods: [{ id: 'cuero', qty: n('cuero', 0.6), price: at('cuero', 0.4) }, { id: 'isugar', qty: n('isugar', 0.5), price: at('isugar', 0.44) }, { id: 'tobacco', qty: n('tobacco', 0.4), price: at('tobacco', 0.46) }],
      wants: Object.keys(GOODS).filter((g) => GOODS[g].english && GOODS[g].wants?.some((r) => ISLES.includes(r))).map((g) => ({ id: g, qty: n(g, 0.35), price: at(g, 1.75) })) };
  }
  /** When too many have noticed: Don Gaspar's four soldiers, and their one good hat. */
  function guard(id) {
    const s = S(), w = west(), fine = Math.min(s.player.gold, Math.round(T.fine + s.player.gold * 0.08)), then = () => open[id]();
    w.warned = Math.floor(s.day); const talk = { skill: 'tongue', speech: 'spanish', dc: T.dc.guard }, run = { skill: 'hand', dc: T.dc.run };
    const caught = () => { const lost = []; for (const c of [...s.ship.cargo]) { const n = Math.ceil(c.qty * 0.3); G.takeCargo(c.id, n); lost.push(`${n} ${GOODS[c.id].name}`); } pay(fine); w.watch = 2; return `They take ${fine} crowns${lost.length ? `, ${lost.join(' and ')}` : ''}, and give you a receipt in two copies.`; };
    G.panel({ type: 'event', icon: 'flag', pic: 'santiago-guard', theme: 'indies', title: 'It has been noticed', text: 'Four soldiers stand across the street. They have three pikes and one good hat between them. "Don Gaspar has had to notice you", says the hat. "He is very sorry about it."', choices: [
      { label: `Pay a fine of ${fine} crowns`, icon: 'coin', run() { pay(fine); w.watch = 1; G.panel({ type: 'event', icon: 'flag', title: 'It has been noticed', outcome: true, good: true, text: 'They count it, salute, and ask whether you would mind walking down a different street next time.', choices: [{ label: 'Go on', cancel: true, run: then }] }); } },
      { label: 'Explain the whole thing', check: G.odds(talk), run: () => G.attempt({ title: 'The whole thing', icon: 'flag', check: talk, settle: (r) => { G.practise('spanish'); if (r.ok) w.watch = 1; return { text: r.ok ? 'You begin with the Flood. By the time you have reached the Dutch, the hat has sat down. "Go", he says. "Please."' : `They have been told to expect an explanation, and not to listen to it. ${caught()}`, then }; } }) },
      { label: 'Go over the wall', cancel: true, lean: 'bold', check: G.odds(run), run: () => { G.lean('bold'); G.attempt({ title: 'Over the wall', icon: 'flag', check: run, settle: (r) => { if (r.ok) w.watch = Math.max(0, w.watch - 3); return { text: r.ok ? 'Over the wall, through somebody\'s washing, across a yard of astonished pigs, and out into another street entirely. You are wearing a shirt that is not yours.' : `Over the wall, and into the pigs. ${caught()}`, then }; } }); } }] });
  }

  // ---- the King's ships: they ask, and they are easily bored ----------------------------------------------
  G.meetPatrol = (npc) => {
    const show = (text, good, rewards) => ({ type: 'event', icon: 'flag', title: `The King's ship ${npc.name}`, text, rewards, good, outcome: true, choices: [{ label: 'Sail on', cancel: true, run() {} }] });
    if (npc.helped) return G.panel(show('They have seen you once today. They wave, in a tired way, and point somewhere else.', true));
    const gift = Math.min(S().player.gold, Math.round(T.gift * 0.6)), talk = { skill: 'tongue', speech: 'spanish', dc: T.dc.guard }, run = { skill: 'hand', dc: T.dc.run }; npc.helped = true;
    const lose = () => { const f = Math.min(S().player.gold, Math.round(T.fine + S().player.gold * 0.06)); pay(f); G.addMorale(-5); west().watch = clamp(west().watch + 2, 0, T.most); return [`-${f} crowns`, 'Morale -5']; };
    G.panel({ type: 'event', icon: 'flag', pic: 'patrol', theme: 'sea', title: `The King's ship ${npc.name}`, text: '"What ship?" There are forty of them, and they have been out for seven weeks. The captain has a sunburned nose and a list of questions. He is only on the first.', choices: [
      ...(sworn() ? [{ label: 'Show them the seal of the House of Trade', icon: 'flag', run: () => G.panel(show('The list goes away. The sunburned nose comes to attention. "You are ours", he says, a little sadly. He had got as far as the second question.', true)) }] : papers() ? [{ label: "Show them Don Gaspar's paper", icon: 'letter', run: () => G.panel(show('He reads it, sighs, and knows exactly whose cheese is in that furnace. "Good repairs", he says.', true)) }] : []),
      { label: `Offer them a cask of beer and ${gift} crowns`, icon: 'coin', run() { pay(gift); G.panel(show('It is the first friendly thing that has happened to them since Cartagena. They drink the health of nobody in particular.', true, [`-${gift} crowns`])); } },
      { label: 'Answer in Spanish', check: G.odds(talk), run: () => G.attempt({ title: 'What ship?', icon: 'flag', check: talk, settle: (r) => { G.practise('spanish'); return r.ok ? { text: 'You say that you are from the north. "Of Cuba?" he asks. You think about it. "Further", you say. It satisfies the list.' } : { text: 'You tell him, by one wrong word, that you are a soup. He fines the soup.', rewards: lose() }; } }) },
      { label: 'Put her before the wind', cancel: true, lean: 'bold', check: G.odds(run), run: () => { G.lean('bold'); G.attempt({ title: 'Before the wind', icon: 'wind', check: run, settle: (r) => (r.ok ? { text: 'By the time they have found the right question on the list, you are the wrong side of a reef. They seem relieved.' } : { text: 'They catch you in an hour, and are too polite to say how easy it was.', rewards: lose() }) }); } }] });
  };

  // ---- stories, instead of London gossip --------------------------------------------------------------
  const londonRumour = G.rumour;
  G.rumour = () => {
    if (!here()) return londonRumour(); const s = S(), free = FAR_SIGHTS.filter((x) => TOLD[x.id] && !G.keptBy(x.id) && !s.discoveries[x.id] && !s.areas[x.id]).sort((a, b) => a.rank - b.rank).slice(0, 3);
    if (!free.length) return pick(G.rng, ['"You have seen more of these islands than the men who own them."', '"The wind that brought you will not take you home. Go north until it changes its mind."', '"In September, stay in the harbour. If the birds leave, ask no questions."']);
    const x = pick(G.rng, free); G.openArea(x.id, 'rumour'); return `"${TOLD[x.id]}. Look ${x.hint}." The water to search is ringed on your chart.`;
  };
}
