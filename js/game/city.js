/** Buildings, people, supplies, ships and crew in London. */
import { SHIPS, UPGRADES } from './data/ships.js';
import { TITLES } from './data/careers.js';
import { PEOPLE, personById } from './data/people.js';
import { SIGHTS } from './data/sights.js';
import { REGIONS, isHome } from './data/seas.js';
import { GOODS } from './data/goods.js';
import { pick } from './util.js';
import { MATES, SKILLS } from './data/skills.js';

export const PRICE = { food: 2, water: 1, hire: 6, round: 1.5, candle: 5, room: 2 };
export function installCity(G) {
  G.public.push('openBuilding', 'talkTo', 'buySupply', 'supplyPlan', 'stockUp', 'repairCost', 'repair', 'shipValue', 'shipLevelOk', 'buyShip', 'upgradeCost', 'buyUpgrade', 'renameShip', 'hire', 'dismiss', 'buyRound', 'restNight', 'buyRumour', 'rumour',
    'pray', 'charity', 'canHaveCharity', 'submitReports', 'titleInfo', 'claimTitle', 'setAvatar', 'setSetting');
  const S = () => G.state;

  G.openBuilding = (id) => {
    const scene = G.sceneFor(id);
    G.sfx('door');
    if (scene) { const run = scene.choices[0].run; scene.choices[0].run = () => { run(); G.panel({ type: 'building', id }); }; return G.panel(scene); }
    G.storyEvent('enter', id);
    G.panel({ type: 'building', id });
  };

  // ---- talk ----------------------------------------------------------------
  G.talkTo = (id) => {
    const p = personById[id]; if (!p) return;
    const scene = p.building && G.sceneFor(p.building);
    if (scene) return G.openBuilding(p.building);
    const s = S(), seen = (s.flags.said ||= {});
    const pool = p.lines.filter((l) => !l.if || l.if(s)).sort((a, b) => !!b.if - !!a.if);
    const n = seen[id] || 0; seen[id] = n + 1;
    // Lines about what the player has done come first, then the rest in turn.
    let text = pool[n % pool.length].t;
    const f = p.favour, state = f && (s.flags.favours ||= {})[id], choices = [];
    // Errands for others: this person may be the one the message is for.
    for (const o of PEOPLE) if (o.favour?.to === id && s.flags.favours?.[o.id] === 'asked') choices.push({ label: o.favour.give, run() {
      s.flags.favours[o.id] = 'done'; const r = G.giveReward(o.favour.reward); if (o.favour.lead) { const t = G.lead(''); r.push(/ringed/.test(t) ? 'water to search on your chart' : '25 crowns'); } G.log(`Ran an errand for ${o.name}.`);
      G.panel({ type: 'talk', person: p, text: o.favour.done, rewards: r, choices: [{ label: 'You are welcome', cancel: true, run() {} }] }); } });
    if (f && state !== 'done') {
      if (!state) { text = f.ask; s.flags.favours[id] = 'asked'; }
      else if (f.to) text = f.wait;
      else {
        const can = f.find ? G.isFound(f.find) && G.tierOf(f.find) >= 1 : f.sight ? !!s.discoveries[f.sight] : f.gold ? s.player.gold >= f.gold : Object.entries(f.good).every(([g, q]) => G.have(g) >= q);
        choices.push({ label: f.sight || f.find ? 'It is true' : f.gold ? `Give ${f.gold} crowns` : 'Hand over the herring', hint: can ? null : f.need, disabled: !can, run() {
          if (f.gold) G.addGold(-f.gold); if (f.good) for (const [g, q] of Object.entries(f.good)) G.takeCargo(g, q);
          s.flags.favours[id] = 'done'; const r = G.giveReward(f.reward); G.log(`Did a favour for ${p.name}.`);
          G.panel({ type: 'talk', person: p, text: f.done, rewards: r, choices: [{ label: 'You are welcome', cancel: true, run() {} }] });
        } });
      }
    }
    if (p.rumour) { const free = !(s.day - (s.flags[`news_${id}`] ?? -99) < 3); choices.push({ label: 'Any news from the sea?', hint: free ? null : 'Come back in a few days', disabled: !free, run() { s.flags[`news_${id}`] = s.day; G.panel({ type: 'talk', person: p, text: G.rumour(), choices: [{ label: 'Much obliged', cancel: true, run() {} }] }); } }); }
    if (MATES[id]) { const on = s.captain.mate === id, why = on ? null : G.canMate(id); choices.push({ label: on ? 'Stay ashore for now' : 'Sail with me', hint: on ? null : why || `${SKILLS[MATES[id].skill].name} +${(s.captain.mates[id] || 0) >= 5 ? 3 : 2} while aboard${s.captain.mate ? `. ${MATES[s.captain.mate].name} would stay ashore` : ''}`, disabled: !!why, run() { G.takeMate(on ? null : id); G.panel({ type: 'talk', person: p, text: on ? 'As you like, Captain. You know where to find me.' : MATES[id].join, choices: [{ label: on ? 'I do' : 'Welcome aboard', cancel: true, run() {} }] }); } }); }
    if (p.building) choices.push({ label: 'Go inside', run() { G.openBuilding(p.building); } });
    choices.push({ label: 'Tell me more', run() { G.talkTo(id); } }, { label: 'Good day', cancel: true, quiet: true, run() {} });
    G.panel({ type: 'talk', person: p, text, choices });
    if (!s.flags.knowsAll && PEOPLE.every((o) => o.patron || seen[o.id])) { s.flags.knowsAll = true; G.addFame(20); G.addGold(40); G.log('Spoke to everybody in London worth speaking to.', 'crew'); G.toast('You have met everybody. A pie is named after you. Fame +20, 40 crowns', 'good'); }
  };
  /** Free or bought news. Puts something on the chart when it can. */
  G.rumour = () => {
    const s = S(), lvl = s.player.lvl.adventure;
    const any = SIGHTS.filter((x) => !s.known[x.id] && !s.areas[x.id] && !s.discoveries[x.id] && x.id !== 'halcyon'), unknown = any.filter((x) => x.rank <= 1 + Math.ceil(lvl / 2));
    const list = unknown.length ? unknown : any;
    if (list.length && G.rng() < 0.6) { const x = pick(G.rng, list); G.openArea(x.id); return `"Have you seen ${x.name.replace(/^The /, 'the ')}? Look ${x.hint}." The water to search is ringed on your chart.`; }
    const said = G.rng() < 0.6 && G.hearsay(); if (said) return `"${said}" It is written in your Rutter, on a blank page.`;
    if (s.story.step >= 3 && G.rng() < 0.6) { const c = G.secretClue(); if (c) return c.replace(/^Clue: /, ''); }
    const g = pick(G.rng, Object.keys(GOODS).filter((k) => GOODS[k].from?.some(isHome))), r = pick(G.rng, GOODS[g].from);
    return `"If you want ${GOODS[g].name.toLowerCase()}, look for merchants in ${REGIONS[r].name.replace(/^The /, 'the ')}. They sell it for a song and London pays about ${GOODS[g].base}."`;
  };

  // ---- harbour ---------------------------------------------------------------
  G.buySupply = (kind, n) => {
    n = Math.floor(n); const s = S();
    if (n < 0) { s.ship[kind] = Math.max(0, s.ship[kind] + n); return { ok: true }; }
    n = Math.min(n, G.cargoFree(), Math.floor(s.player.gold / PRICE[kind]));
    if (n <= 0) return { ok: false, msg: G.cargoFree() < 1 ? 'There is no room in the hold.' : 'You cannot afford that.' };
    s.player.gold -= n * PRICE[kind]; s.ship[kind] += n; G.sfx('coin'); return { ok: true };
  };
  G.supplyPlan = (days) => { const use = G.dailyUse(), f = Math.max(0, Math.ceil(use * days - S().ship.food)), w = Math.max(0, Math.ceil(use * days - S().ship.water)); return { food: f, water: w, cost: f * PRICE.food + w * PRICE.water, casks: f + w }; };
  G.stockUp = (days) => { const p = G.supplyPlan(days); if (p.casks > G.cargoFree()) return { ok: false, msg: 'There is no room in the hold for that much.' }; if (p.cost > S().player.gold) return { ok: false, msg: 'You cannot afford that much.' }; G.buySupply('water', p.water); G.buySupply('food', p.food); return { ok: true }; };

  // ---- shipyard ----------------------------------------------------------------
  G.repairCost = () => { const st = G.shipStats(), s = S().ship, per = SHIPS[s.classId].price / SHIPS[s.classId].hull * 0.14 + 0.35; return Math.ceil(((st.maxHull - s.hull) * per + (1 - s.sails) * 100 * per * 0.8) * (1 - G.fx('repair'))); };
  G.repair = () => {
    const s = S(), st = G.shipStats(), c = G.repairCost(); if (c <= 0) return { ok: false, msg: 'She is sound already.' };
    const part = Math.min(1, s.player.gold / c); if (part <= 0) return { ok: false, msg: 'You cannot afford repairs.' };
    s.player.gold -= Math.min(s.player.gold, Math.ceil(c * part)); s.ship.hull += (st.maxHull - s.ship.hull) * part; s.ship.sails += (1 - s.ship.sails) * part; G.sfx('coin'); return { ok: true, part };
  };
  G.shipValue = (id = S().ship.classId, up = S().ship.upgrades) => SHIPS[id].price + Object.entries(up).reduce((v, [k, g]) => { for (let i = 1; i <= g; i++) v += gradeCost(id, k, i); return v; }, 0);
  const gradeCost = (id, k, g) => Math.round(Math.max(UPGRADES[k].min, SHIPS[id].price * UPGRADES[k].factor) * 1.5 ** (g - 1) / 5) * 5;
  G.tradeIn = () => Math.round(G.shipValue() * 0.6 * (0.6 + 0.4 * S().ship.hull / G.shipStats().maxHull));
  G.shipLevelOk = (id) => G.maxLvl() >= SHIPS[id].lvl && G.meets(SHIPS[id].needs).ok;
  G.buyShip = (id) => {
    const s = S(), c = SHIPS[id]; if (!c || id === s.ship.classId) return { ok: false };
    const price = c.price - G.tradeIn();
    if (!G.shipLevelOk(id)) return { ok: false, msg: G.maxLvl() < c.lvl ? `Reach level ${c.lvl} in any career first.` : `The builder wants to see more first: ${G.meets(c.needs).list.filter((n) => !n.ok).map((n) => n.text).join(', ')}.` };
    if (price > s.player.gold) return { ok: false, msg: 'You cannot afford her yet.' };
    const goods = s.ship.cargo.reduce((n, x) => n + x.qty, 0);
    if (goods > c.cargo) return { ok: false, msg: 'Your goods would not fit. Sell some first.' };
    G.addGold(-price); G.sfx('coin');
    s.ship.classId = id; s.ship.upgrades = { sails: 0, hull: 0, guns: 0, hold: 0 }; s.ship.sails = 1; s.ship.hull = G.shipStats().maxHull; s.ship.crew = Math.min(s.ship.crew, c.crewMax);
    const room = Math.max(0, G.shipStats().cargo - goods); s.ship.food = Math.min(s.ship.food, Math.floor(room / 2)); s.ship.water = Math.min(s.ship.water, Math.floor(room / 2));
    s.bank.insured = 0;
    G.log(`Bought a ${c.name}.`, 'ship'); G.emit('shipchange', s.ship); return { ok: true };
  };
  G.public.push('tradeIn');
  G.upgradeCost = (k) => { const g = S().ship.upgrades[k] || 0; return g >= 3 ? null : gradeCost(S().ship.classId, k, g + 1); };
  G.buyUpgrade = (k) => {
    const c = G.upgradeCost(k), s = S(); if (c == null) return { ok: false, msg: 'That is as good as it gets.' }; if (c > s.player.gold) return { ok: false, msg: 'You cannot afford that.' };
    const before = G.shipStats().maxHull; G.addGold(-c); G.sfx('coin'); s.ship.upgrades[k] = (s.ship.upgrades[k] || 0) + 1; s.ship.hull += G.shipStats().maxHull - before; G.emit('shipchange', s.ship); return { ok: true };
  };
  G.renameShip = (n) => { n = String(n).trim().slice(0, 24); if (n) S().ship.name = n; };

  // ---- tavern ------------------------------------------------------------------
  G.hire = (n) => { const s = S(), room = G.shipStats().crewMax - s.ship.crew; n = Math.min(Math.floor(n), room, Math.floor(s.player.gold / PRICE.hire)); if (n <= 0) return { ok: false, msg: room ? 'You cannot afford more hands.' : 'There is no hammock left.' }; s.player.gold -= n * PRICE.hire; s.ship.crew += n; G.sfx('coin'); return { ok: true, n }; };
  G.dismiss = (n) => { const s = S(); n = Math.min(Math.floor(n), s.ship.crew); if (n > 0) s.ship.crew -= n; return { ok: n > 0 }; };
  G.buyRound = () => { const s = S(), c = Math.ceil(s.ship.crew * PRICE.round); if (s.player.gold < c) return { ok: false, msg: 'You cannot afford a round.' }; if (s.ship.morale >= 95) return { ok: false, msg: 'They could not be merrier.' }; s.player.gold -= c; G.addMorale(18); G.calm(1); G.sfx('coin'); return { ok: true }; };
  G.restNight = () => { const s = S(), c = Math.ceil(s.ship.crew * PRICE.room + 4); if (s.player.gold < c) return { ok: false, msg: `A night for everybody costs ${c} crowns.` }; s.player.gold -= c; s.day += 1; G.calm(3); G.refreshMarket(); G.refreshBoards(); return { ok: true }; };
  G.buyRumour = () => { const s = S(), c = G.rumourPrice(); if (s.player.gold < c) return { ok: false, msg: 'Talk is not that cheap.' }; s.player.gold -= c; G.sfx('coin'); s.flags.rumours = (s.flags.rumours || 0) + 1; return { ok: true, text: G.rumour() }; };
  G.rumourPrice = () => 8 + 2 * Math.min(10, S().flags.rumours || 0);
  G.public.push('rumourPrice');

  // ---- church --------------------------------------------------------------------
  G.pray = () => { const s = S(); if (s.player.gold < PRICE.candle) return { ok: false, msg: 'A candle costs 5 crowns.' }; if (s.flags.blessed > s.day) return { ok: false, msg: 'Your candle is still burning.' }; s.player.gold -= PRICE.candle; s.flags.blessed = s.day + 12; G.addMorale(10); G.sfx('bell'); return { ok: true }; };
  /** A captain who truly cannot sail is always helped, so there is no dead end. */
  G.canHaveCharity = () => { const s = S(); return s.player.gold < 40 && G.cargoValue() < 60 && s.bank.deposit < 40; };
  G.charity = () => {
    if (!G.canHaveCharity()) return { ok: false, msg: 'The poor box is for the poor, Captain.' };
    const s = S(), st = G.shipStats(); G.addGold(40 - s.player.gold); s.ship.crew = Math.max(s.ship.crew, st.crewMin); s.ship.hull = Math.max(s.ship.hull, st.maxHull * 0.6);
    const u = Math.ceil(G.dailyUse() * 8), room = () => G.cargoFree(); s.ship.food += Math.min(room(), Math.max(0, u - s.ship.food)); s.ship.water += Math.min(room(), Math.max(0, u - s.ship.water));
    G.log('Helped by the parish of St Paul\'s.'); return { ok: true };
  };

  // ---- library, palace, tailor ----------------------------------------------------
  G.submitReports = () => { const list = G.unreported(); let gold = 0; for (const x of list) { G.markPaid(x.id); gold += x.pay; } if (gold) G.addGold(gold); return { ok: !!list.length, gold, n: list.length }; };
  /** An afternoon with the old books. */
  const TALES = { skill: 'wits', study: 'tongues', speech: 'latin', dc: 11, past: 'scholar' };
  G.canReadTales = () => !(S().day - (S().flags.study ?? -99) < 3) && G.cluesLeft();
  G.readTalesOdds = () => G.odds(TALES).p;
  G.readTales = () => { if (!G.canReadTales()) return; S().flags.study = S().day; G.attempt({ title: 'The old tales', icon: 'book', check: TALES, settle: (r) => (r.ok ? { text: 'Between a recipe for ink and a sermon on hats, somebody has written down something that they could not explain.', rewards: [G.secretClue(), ...(r.crit ? [G.secretClue()] : [])].filter(Boolean) } : { text: 'You read four hundred pages about the kings of Troy, who are all said to be buried in Croydon. You learn nothing, at length.' }) }); };
  G.public.push('canReadTales', 'readTalesOdds', 'readTales');
  G.titleInfo = () => { const p = S().player, next = TITLES[p.titleIdx + 1]; return { now: TITLES[p.titleIdx], next: next || null, ready: !!next && p.fame >= next.fame }; };
  G.claimTitle = () => { const t = G.titleInfo(), p = S().player; if (!t.ready) return { ok: false }; p.titleIdx++; p.title = t.next.name; G.addGold(t.next.gift); G.log(`Named ${t.next.name}.`, 'fame'); return { ok: true, title: t.next }; };
  G.setAvatar = (a) => { Object.assign(S().player.avatar, a); G.emit('outfit', S().player.avatar); };
}
