/** Story progress and guild commissions. */
import { JOURNAL } from './data/west.js';
import { chartOf, harbourById, toWorld } from '../core/geo.js';
import { entryById, sideOf } from './discoveries.js';
import { packOf } from './data/packs.js';
import { STORY, LETTER, FREE_PLAY } from './data/story.js';
import { SPECIALS, SURVEYS, RESCUES } from './data/commissions.js';
import { SIGHTS, WORLD_SIGHTS } from './data/sights.js';
import { GOODS } from './data/goods.js';
import { REGIONS, VILLAINS, regionAt } from './data/seas.js';
import { routeLength } from './explore.js';
import { FISHING } from './data/sights.js';
import { personById } from './data/people.js';
import { TUNE } from './data/tuning.js';
import { pick, rand, randInt, clamp } from './util.js';

export const MAX_ACTIVE = TUNE.work.active;
export const GUILD_CAREER = { adventurers: 'adventure', merchants: 'trade', admiralty: 'battle' };
const sightById = Object.fromEntries(WORLD_SIGHTS.map((s) => [s.id, s]));
const REGION_ORDER = ['estuary', 'dover', 'northsea', 'channel', 'west', 'bristol', 'irish', 'north'];

export function installQuests(G) {
  G.public.push('shipStats', 'objective', 'story', 'startStory', 'commissions', 'acceptQuest', 'claimQuest', 'dropQuest', 'trackQuest', 'chartMarks', 'questLine', 'storyGoal');
  const S = () => G.state;

  // ---- story -------------------------------------------------------------
  G.story = () => { const i = S().story.step, st = STORY[i]; return { index: i, total: STORY.length, step: st || null, title: st?.title || 'The Blank Pages', text: st ? G.storyText(st) : FREE_PLAY(S(), SIGHTS).text, steps: STORY.map((x) => x.title) }; };
  G.storyText = (st) => { const t = S().mode === 'sea' && st.seaText ? st.seaText : st.text; return st.progress ? `${t} (${st.progress(S())})` : t; };
  G.startStory = () => {
    if (S().flags.letterRead) return;
    S().flags.letterRead = true;
    const fill = (t) => t.replace('{name}', S().player.name.split(' ')[0]).replace('{ship}', S().ship.name);
    G.panel({ type: 'letter', title: LETTER.title, pages: LETTER.text.map(fill), choices: [{ label: 'Go to the harbour', cancel: true, run() {} }] });
  };
  G.giveReward = (r = {}) => {
    const s = S(), out = [];
    if (r.gold) { G.addGold(r.gold); out.push(`${r.gold} crowns`); }
    if (r.fame) { G.addFame(r.fame); out.push(`${r.fame} fame`); }
    if (r.xp) { G.addXp(r.xp[0], r.xp[1]); out.push(`${r.xp[1]} ${r.xp[0]} experience`); }
    if (r.morale) { G.addMorale(r.morale); out.push('a happier crew'); }
    if (r.luck) { s.flags.luck += r.luck; out.push('a little luck'); }
    for (const id of r.know || []) G.know(id);
    if (r.know?.length) out.push('new marks on your chart');
    if ((r.areas || []).filter((id) => G.openArea(id, 'story')).length) out.push('water to search on your chart');
    if (r.ending) { s.flags.ending = true; if (s.bank.debt > 0) s.bank.debt = 0; else { G.addGold(500); out.push('500 crowns, refunded'); } G.log('The Albion Rutter is safe, and Barnaby\'s debt is settled.', 'book'); }
    return out;
  };
  G.storyEvent = (e, p) => {
    const st = STORY[S().story.step];
    if (!st || !(st.check?.(S()) || st.done(e, p, S()))) return false;
    const early = e === 'check';
    S().story.step++;
    if (st.sight && S().quests.tracked === `area:${st.sight}`) S().quests.tracked = null;
    G.log(`Story: ${st.title}.`, 'quest');
    if (st.after) {
      G.panel({ type: 'letter', who: st.after.who || null, title: st.after.title, pages: (early && st.after.early) || st.after.pages, rewards: G.giveReward(st.reward), choices: [{ label: 'Go on', cancel: true, run() {} }] });
    } else {
      const got = G.giveReward(st.reward);
      if (got.length) G.toast(`${st.title}: ${got.join(', ')}`, 'good');
    }
    const next = STORY[S().story.step];
    if (next) {
      if (next.check?.(S())) G.storyEvent('check', {}); else G.emit('objective', G.objective());
    } else G.panel({ type: 'ending' });
    return true;
  };
  /** Talk scene waiting in a building, or null. */
  G.sceneFor = (building) => {
    const st = STORY[S().story.step];
    if (!st?.scene || st.building !== building) return null;
    const who = st.scene.who;
    return { type: 'letter', who, person: personById[who], title: st.title, pages: typeof st.scene.pages === 'function' ? st.scene.pages(S()) : st.scene.pages, choices: [{ label: st.scene.button, cancel: true, run() { G.storyEvent('scene', who); } }] };
  };

  // ---- commissions -------------------------------------------------------
  const career = (g) => GUILD_CAREER[g];
  const lvlOf = (g) => S().player.lvl[career(g)];
  const make = (o) => ({ id: `q${S().quests.serial++}`, ready: false, have: 0, ...o });
  const place = (lon, lat) => { const p = toWorld(lon, lat); return { lon, lat, x: p.x, z: p.z }; };
  const regionsFor = (lvl) => REGION_ORDER.slice(0, clamp(2 + Math.floor(lvl * 0.8), 2, 8)).filter((r) => REGIONS[r].rough <= G.seaRank() + 1);
  const distPay = (lon, lat) => { const p = toWorld(lon, lat); return Math.round(routeLength(p.x, p.z) / 38); };

  /** Work on offer stays within one step of what the ship can stand. */
  const inReach = (x) => { const p = toWorld(x.lon, x.lat); return REGIONS[regionAt(p.x, p.z)].rough <= G.seaRank() + 1; };
  const generators = {
    adventurers(lvl) {
      const rng = G.rng, left = SIGHTS.filter((x) => !S().discoveries[x.id] && x.id !== 'halcyon' && x.rank <= 1 + Math.ceil(lvl / 2) && !taken('sight', x.id) && inReach(x));
      const roll = rng();
      if (left.length && roll < 0.5) {
        const x = pick(rng, left);
        return make({ type: 'find', sight: x.id, title: `Find ${x.name.replace(/^The /, 'the ')}`, giver: 'Dame Philippa Quill', text: `The guild wants a true drawing of ${x.name.replace(/^The /, 'the ')}. It lies ${x.hint}.`, target: { lon: x.lon, lat: x.lat }, reward: { gold: Math.round((20 + x.rank * 25 + distPay(x.lon, x.lat)) * (0.9 + 0.08 * lvl)), fame: 4 + x.rank * 4, xp: ['adventure', 15 + x.rank * 15] } });
      }
      if (roll < 0.82) {
        const r = pick(rng, regionsFor(lvl)), pts = [...SURVEYS[r]].sort(() => rng() - 0.5).slice(0, 2 + (lvl > 3 ? 1 : 0)).map(([name, lon, lat]) => ({ name, ...place(lon, lat), done: false }));
        const pay = 40 + pts.length * 18 + pts.reduce((n, p) => n + distPay(p.lon, p.lat), 0) / 2;
        return make({ type: 'survey', region: r, points: pts, title: `Soundings in ${REGIONS[r].name.replace(/^The /, 'the ')}`, giver: 'The Trinity masters', text: `Sail through ${pts.map((p) => p.name).join(pts.length > 2 ? ', ' : ' and ')} and take the depth at each.`, target: { lon: pts[0].lon, lat: pts[0].lat }, reward: { gold: Math.round(pay * (0.9 + 0.08 * lvl) * (1 + G.fx('survey'))), fame: 6 + pts.length * 2, xp: ['adventure', Math.round(20 + pay / 5)] } });
      }
      const r = pick(rng, regionsFor(lvl)), c = pick(rng, RESCUES), [lon, lat] = REGIONS[r].at, a = lon + rand(rng, -0.25, 0.25), b = lat + rand(rng, -0.08, 0.08);
      return make({ type: 'rescue', region: r, scene: c.scene, who: c.who, point: place(a, b), target: { lon: a, lat: b }, title: `Lost: ${c.who}`, giver: 'Notice on the guild door', text: `${c.text} Last seen in ${REGIONS[r].name.replace(/^The /, 'the ')}.`, reward: { gold: 70 + distPay(a, b), fame: 10, xp: ['adventure', 35 + lvl * 4] } });
    },
    merchants(lvl) {
      const rng = G.rng;
      if (rng() < 0.18) { const n = randInt(rng, 6, 10) + lvl; const f = FISHING[lvl < 3 ? 1 : randInt(rng, 1, 2)]; return make({ type: 'fish', count: n, target: { lon: f.lon, lat: f.lat }, title: 'Fish for the City', giver: 'The Fishmongers\' Company', text: `Land ${n} barrels from any fishing ground.`, reward: { gold: 40 + n * 13, fame: 4, xp: ['trade', 15 + n * 2] } }); }
      const reach = regionsFor(lvl), pool = Object.keys(GOODS).filter((id) => GOODS[id].from?.some((r) => reach.includes(r)) && (!GOODS[id].lvl || lvl >= GOODS[id].lvl) && !taken('good', id));
      const id = pick(rng, pool.length ? pool : ['coal']), g = GOODS[id], near = reach.find((r) => g.from.includes(r)) || g.from[0];
      const qty = clamp(Math.round(g.depth * rand(rng, 0.09, 0.15) * (1 + lvl * 0.13)), 2, Math.max(2, Math.floor((110 + 130 * lvl) / g.base)));
      return make({ type: 'deliver', good: id, qty, target: { lon: REGIONS[near].at[0], lat: REGIONS[near].at[1] }, title: `${qty} of ${g.name}`, giver: pick(rng, ['The Drapers\' Company', 'Tobias Fenn', 'A warehouse in Wapping', 'The Vintners\' Hall', 'An impatient alderman']), text: `Bring ${qty} units of ${g.name} to the guild. Merchants sell it in ${g.from.map((r) => REGIONS[r].name.replace(/^The /, 'the ')).join(' and ')}.`, reward: { gold: Math.round(qty * g.base * 1.12 + 30), fame: 4 + Math.round(lvl / 2), xp: ['trade', Math.round(18 + (qty * g.base) / 25)] } });
    },
    admiralty(lvl) {
      const rng = G.rng, r = pick(rng, regionsFor(lvl)), tier = Math.min(4, Math.max(1, Math.min(REGIONS[r].danger, 1 + Math.floor(lvl / 3))));
      const n = lvl > 3 && rng() < 0.4 ? 2 : 1, [lon, lat] = pick(rng, REGIONS[r].haunts);
      const pay = [0, 70, 260, 520, 900][tier] * (0.95 + 0.05 * lvl) * (n === 2 ? 1.8 : 1) + distPay(lon, lat) / 2;
      return make({ type: 'hunt', region: r, count: n, tier, title: n === 1 ? `${pick(rng, ['A pirate in', 'Black sails in', 'A thief abroad in', 'Trouble in', 'No quarter in'])} ${REGIONS[r].name.replace(/^The /, 'the ')}` : `Clear ${REGIONS[r].name.replace(/^The /, 'the ')}`, giver: 'Captain Holloway', text: `Sink or take ${n === 1 ? 'one pirate' : 'two pirates'} in ${REGIONS[r].name.replace(/^The /, 'the ')}. Expect about ${[0, 4, 6, 10, 16][tier]} guns.`, target: { lon, lat }, reward: { gold: Math.round(pay * (1 + G.fx('bounty'))), fame: 5 + tier * 5, xp: ['battle', 20 + tier * 25] } });
    },
  };
  const all = () => [...S().quests.active, ...Object.values(S().quests.board).flat()];
  const taken = (k, v) => all().some((q) => q[k] === v);
  const special = (guild) => {
    const c = SPECIALS.find((x) => x.guild === guild && (x.lvl || 1) <= lvlOf(guild) && !S().quests.done.includes(x.key) && !taken('key', x.key) && !(x.sight && (S().discoveries[x.sight] || taken('sight', x.sight))));
    if (!c) return null;
    const { gold, lvl = 1, ...rest } = c, v = VILLAINS[c.villain], x = sightById[c.sight];
    const tier = v?.tier || 1;
    return make({ ...rest, count: c.count || 1, special: true, region: v?.region || null, tier, target: v ? { lon: v.at[0], lat: v.at[1] } : x ? { lon: x.lon, lat: x.lat } : c.good === 'oysters' ? { lon: 1.03, lat: 51.395 } : c.type === 'fish' ? { lon: FISHING[1].lon, lat: FISHING[1].lat } : c.good ? { lon: REGIONS[GOODS[c.good].from?.[0] || 'estuary'].at[0], lat: REGIONS[GOODS[c.good].from?.[0] || 'estuary'].at[1] } : null,
      reward: { gold, fame: Math.round(8 + gold / 40), xp: [career(guild), Math.round(25 + gold / 8)] } });
  };
  G.fillBoard = (guild) => {
    const b = (S().quests.board[guild] ||= []);
    if (!b.some((q) => q.special)) { const q = special(guild); if (q) b.unshift(q); }
    let guard = 0;
    while (b.length < TUNE.work.board[guild] && guard++ < 20) {
      const q = generators[guild](lvlOf(guild));
      if (!b.some((o) => o.title === q.title)) b.push(q);
    }
  };
  G.refreshBoards = (force) => {
    const Q = S().quests;
    if (!force && S().day - Q.boardDay < TUNE.work.refresh) return;
    Q.boardDay = S().day;
    for (const g of Object.keys(GUILD_CAREER)) { Q.board[g] = (Q.board[g] || []).filter((q) => q.special); G.fillBoard(g); }
  };
  G.commissions = (guild) => {
    const b = S().quests.board; if (b[guild]?.some((q) => q.sight && S().discoveries[q.sight] && !q.special)) { b[guild] = b[guild].filter((q) => q.special || !S().discoveries[q.sight]); G.fillBoard(guild); } // found in the meantime
    if (!S().quests.board[guild]?.length) G.fillBoard(guild); return S().quests.board[guild]; };
  G.acceptQuest = (guild, id) => {
    const Q = S().quests, b = Q.board[guild] || [], i = b.findIndex((q) => q.id === id);
    if (i < 0) return { ok: false };
    if (Q.active.length >= MAX_ACTIVE) return { ok: false, msg: `You can hold ${MAX_ACTIVE} commissions at a time.` };
    const q = b.splice(i, 1)[0];
    q.guild = guild; Q.active.push(q);
    if (q.sight) { G.openArea(q.sight, 'quest'); if (S().discoveries[q.sight]) q.ready = true; }
    if (q.good) G.checkDeliver();
    return { ok: true, quest: q };
  };
  G.dropQuest = (id) => { const Q = S().quests; Q.active = Q.active.filter((q) => q.id !== id); if (Q.tracked === id) Q.tracked = null; };
  G.trackQuest = (id) => { const Q = S().quests; Q.tracked = Q.tracked === id ? null : id; G.emit('objective', G.objective()); };
  G.checkDeliver = () => { for (const q of S().quests.active) if (q.type === 'deliver') { q.have = Math.min(q.qty, G.have(q.good)); q.ready = q.have >= q.qty; } };
  G.claimQuest = (id) => {
    G.checkDeliver();
    const Q = S().quests, q = Q.active.find((x) => x.id === id);
    if (!q?.ready) return { ok: false, msg: 'That is not finished yet.' };
    if (q.type === 'deliver') { if (G.takeCargo(q.good, q.qty) < q.qty) return { ok: false }; S().flags.seaSales += q.reward.gold; }
    if (q.type === 'fish') q.have = 0;
    if (q.type === 'seek') G.log(`Answered a sealed letter: ${q.title}.`, 'letter');
    Q.active = Q.active.filter((x) => x !== q);
    if (q.key) Q.done.push(q.key); 
    if (Q.tracked === id) Q.tracked = null;
    S().flags.commissions = (S().flags.commissions || 0) + 1;
    const got = G.giveReward(q.reward);
    G.log(`Commission done: ${q.title}.`);
    if (q.guild) G.fillBoard(q.guild);
    G.storyEvent('sold', {});
    return { ok: true, rewards: got, quest: q };
  };
  const ready = (q) => { if (q.ready) return; q.ready = true; G.toast(`Commission complete: ${q.title}. Claim it in London.`, 'good'); G.sfx('bell'); G.emit('objective', G.objective()); };
  G.questEvent = (e, p) => {
    for (const q of S().quests.active) {
      if (q.ready && q.type !== 'deliver') continue;
      if (e === 'found' && q.type === 'find' && q.sight === p) ready(q);
      if (e === 'fish' && q.type === 'fish') { q.have = Math.min(q.count, q.have + p); if (q.have >= q.count) ready(q); }
      if (e === 'win' && q.type === 'hunt' && (q.villain ? p.villain === q.villain : p.quest === q.id || (p.kind === 'pirate' && !p.quest && p.region === q.region))) { q.have++; if (q.have >= q.count) ready(q); }
      if (e === 'at') {
        if (q.type === 'survey') for (const pt of q.points) if (!pt.done && Math.hypot(pt.x - p.x, pt.z - p.z) < 32) {
          pt.done = true; q.have++; G.sfx('discover'); G.toast(`Sounding taken: ${pt.name}`, 'good');
          const n = q.points.find((o) => !o.done);
          if (n) q.target = { lon: n.lon, lat: n.lat }; else ready(q);
        }
        if (q.type === 'rescue' && Math.hypot(q.point.x - p.x, q.point.z - p.z) < 36) {
          ready(q); G.addMorale(8);
          G.panel({ type: 'event', icon: 'boat', title: `Found: ${q.who}`, text: q.scene, choices: [{ label: 'Welcome aboard', cancel: true, run() {} }] });
        }
      }
    }
    if (e === 'bought') G.checkDeliver();
    if (e === 'found' || e === 'named') G.seekEvent(p);
  };
  G.questLine = (q) => {
    if (q.type === 'seek') return G.seekLine(q);
    if (q.ready) return 'Done. Claim your reward';
    if (q.type === 'deliver') return `${G.have(q.good)} / ${q.qty} in the hold`;
    if (q.type === 'survey') return `${q.have} / ${q.points.length} soundings`;
    if (q.type === 'fish') return `${q.have} / ${q.count} barrels landed`;
    if (q.type === 'hunt' && q.count > 1) return `${q.have} / ${q.count} pirates`;
    return { find: 'Not yet spied', hunt: 'Still at large', rescue: 'Still missing' }[q.type];
  };

  /** Text and target of a story step. A sight without an exact mark points to its search area. */
  G.storyGoal = (st) => {
    if (!st.sight) return { text: G.storyText(st), target: st.target || null };
    const x = sightById[st.sight];
    if (S().known[st.sight] || S().discoveries[st.sight]) return { text: G.storyText(st), target: { lon: x.lon, lat: x.lat } };
    if (!S().areas[st.sight]) G.openArea(st.sight, 'story');
    const a = G.areaGoal(st.sight, S().mode === 'sea');
    return { text: S().mode === 'sea' ? a.text : G.storyText(st), target: a.target };
  };
  // ---- what to do next ---------------------------------------------------
  G.objective = () => {
    const s = S(); if (!s) return { text: '', target: null, building: null };
    // On the other side of the ocean, work in England waits.
    if (G.abroad()) {
      const [k, id] = String(s.quests.tracked).split(':'), sea = s.mode === 'sea', letter = s.quests.active.find((x) => x.id === s.quests.tracked && x.type === 'seek'), here = G.chart(), far = (x) => !!entryById[x] && sideOf(entryById[x]) === here.id, sheet = packOf(here.id).goal, port = here.port.open ? here.port : G.refuge();
      // Her own goal, when it lies on this side: the way home, a find, a harbour, or a letter that points here.
      const goal = letter && !letter.ready && far(G.seekFind(letter)) ? G.seekGoal(letter, sea) : (k === JOURNAL[here.id] || k === 'pacific' || (k === 'monsoon' && here.world.id === 'africa') || (['area', 'secret'].includes(k) && far(id)) || (k === 'port' && chartOf(harbourById[id].lon, harbourById[id].lat) === here)) && G.goalObjective(s.quests.tracked, sea);
      if (goal) return { ...goal, building: sea || (goal.building && goal.building !== 'harbour') ? goal.building : G.quayDoor() };
      const town = G.townObjective?.(); if (town) return town; const lead = G.searchAreas()[0]; if (lead) return { title: sheet[0], ...G.areaGoal(lead.id, sea), building: sea ? null : G.quayDoor() };
      return sea ? { title: sheet[0], text: sheet[1], target: { lon: port.lon, lat: port.lat }, building: null } : { title: 'Santiago de Cuba', text: 'Walk about the town. Catalina\'s tavern is the place for limes and stories', target: null, building: 'taberna' };
    }
    const town = G.townObjective?.(); if (town) return town;
    if (G.inHolland()) { const own = G.goalObjective(s.quests.tracked, false); return own && s.quests.tracked !== 'port:amsterdam' ? { ...own, building: 'kade' } : { title: 'Amsterdam', text: Object.keys(s.low.sold).length ? 'Walk about the town, or cast off from the quay' : 'Find the Open Compass, where they buy coasts', building: Object.keys(s.low.sold).length ? 'kade' : 'kaart' }; }
    const q = s.quests.active.find((x) => x.id === s.quests.tracked);
    const sea = s.mode === 'sea';
    if (q?.type === 'seek') return G.seekGoal(q, sea);
    if (q) {
      if (q.ready) return { title: q.title, text: sea ? 'Return to London to claim your reward' : 'Claim your reward at the guild', target: sea ? { lon: 0.05, lat: 51.5 } : null, building: q.guild };
      if (q.sight && s.areas[q.sight]) { const a = G.areaGoal(q.sight, sea); return { title: q.title, text: sea ? a.text : `Set sail and look ${sightById[q.sight].hint}`, target: a.target, building: sea ? null : 'harbour' }; }
      const text = q.type === 'deliver' ? `${GOODS[q.good].name}: ${G.questLine(q)}. Sold in ${REGIONS[regionAt(...Object.values(toWorld(q.target?.lon ?? 1.35, q.target?.lat ?? 51.6)))].name.replace(/^The /, 'the ')}` : q.type === 'hunt' ? `${G.questLine(q)}. Look where the chart is marked` : G.questLine(q);
      return { title: q.title, text, target: q.target || null, building: sea ? null : 'harbour' };
    }
    const goal = s.quests.tracked && G.goalObjective(s.quests.tracked, sea); if (goal) return goal;
    const st = STORY[s.story.step];
    if (!st) return { title: 'The Blank Pages', ...FREE_PLAY(s, SIGHTS), free: true };
    const home = sea && st.building && !st.target && !st.sight && st.id !== 'cast';
    const hold = st.id === 'trade' && s.ship.cargo.some((c) => !GOODS[c.id].english);
    const go = G.storyGoal(st); let { text, target } = go, building = st.building || (target ? 'harbour' : null);
    if (st.id === 'trade') { building = hold ? 'market' : 'harbour'; if (sea && hold) { text = 'Bring your goods home to the London market'; target = { lon: 0.05, lat: 51.5 }; } else if (!sea && !hold) text = `Set sail, hail a merchant and buy goods to sell here (${st.progress(s)})`; else if (!sea) text = `Sell your goods at the market (${st.progress(s)})`; }
    else if (home) { text = `Return to London. ${text}`; target = { lon: 0.05, lat: 51.5 }; }
    return { title: st.title, text, target, building, person: !sea && st.scene && building === st.building ? st.scene.who : null }; // somebody who waits outside that house: the beacon stands on him, not on the door
  };
  /** Everything the player knows about, for the chart. */
  G.chartMarks = () => {
    const s = S(), out = [];
    for (const x of WORLD_SIGHTS) if (s.discoveries[x.id] || s.known[x.id]) out.push({ kind: s.discoveries[x.id] ? 'sight' : 'rumour', id: x.id, name: x.name, hint: x.hint, lon: x.lon, lat: x.lat });
    for (const q of s.quests.active) {
      if (q.ready || q.type === 'seek') continue;
      if (q.type === 'survey') { for (const p of q.points) if (!p.done) out.push({ kind: 'quest', id: q.id, name: p.name, lon: p.lon, lat: p.lat }); } else if (q.target && !q.sight && q.type !== 'deliver') out.push({ kind: q.type === 'hunt' ? 'pirate' : 'quest', id: q.id, name: q.title, lon: q.target.lon, lat: q.target.lat });
    }
    return out;
  };
  G.regionName = (x, z) => REGIONS[regionAt(x, z)].name;
  G.public.push('regionName');
}
