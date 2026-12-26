/**
 * The party: the people who sail with the captain and have names. No DOM. Who they are: data/party.js. Numbers: TUNE.party.
 * What the captain sails for (the form) decides how many come along, and who. Alone it is chance, and the captain's own nature; a company
 * draws people who can count; a flag draws the best. Each has an age, a health, a post and an opinion, and each can die.
 * state.party = { form: chosen, or null for the largest that there is, crew: [{ id, post, joined: day, days: sailed, hp }], heard: { port: { day, id | null } },
 *   tried: { id: day of a failed talk }, known: { id: 1 } who has sailed before, gone: { id: { day, age, place, home? } }, edge: { id, why } | null: who is dying,
 *   people: { id: a person made in play, with the keys of data/party.js }, grown: { id: { xp, level, skills: { eyes: 1 }, by: { adventure: xp since the last step } } } }
 * A member may also have bond: 'wife' | 'child' (stays for good, and costs nothing), free: true (needs no berth), growth: a curve of GROWTH.
 * What they feel for the captain is in state.captain.mates[id], from TUNE.dice.leaveAt to friendAt.
 */
import { FOLK, FOLK_IDS, TEN_IDS, POSTS, FORMS, STAGES, GROWTH, LEANING } from './data/party.js';
import { SKILLS, LEANS } from './data/skills.js';
import { YEARS } from './data/life.js';
import { NATIONS, NATION_IDS } from './data/nations.js';
import { PROFESSIONS } from './data/professions.js';
import { SPEECH } from './data/speech.js';
import { FIELDS } from './data/fields.js';
import { personById } from './data/people.js';
import { TUNE } from './data/tuning.js';
import { dateOf } from './calendar.js';
import { harbourById, chartOf, worldOf } from '../core/geo.js';
import { clamp, num, pick } from './util.js';

const N = TUNE.party, D = TUNE.dice, sign = (n) => `+${n}`;
export const freshParty = () => ({ form: null, crew: [], heard: {}, tried: {}, known: {}, gone: {}, people: {}, grown: {}, edge: null });
/** Anybody who can sail along: one of data/party.js, or somebody made in play. */
export const folkOf = (s, id) => FOLK[id] || s.party.people[id];
const BONDS = ['wife', 'child'], ownKeys = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, n]) => ok[k] && Number.isFinite(n)));
/** Fills holes in somebody made in play. null when there is nobody to speak of. */
export function repairPerson(p, id) {
  if (!p || typeof p !== 'object' || typeof p.name !== 'string' || !Number.isFinite(p.born) || FOLK[id]) return null; const list = (x) => (Array.isArray(x) ? x : []), word = (x, d) => (typeof x === 'string' && x ? x : d), skills = ownKeys(p.skills, SKILLS);
  return { ...p, id, role: word(p.role, 'Companion'), home: harbourById[p.home] ? p.home : null, side: p.side || 'adventure', grade: clamp(Math.round(num(p.grade, 1)), 1, 3), skills, skill: skills[p.skill] ? p.skill : Object.keys(skills)[0] || null, posts: list(p.posts).filter((k) => POSTS[k]), as: list(p.as), speaks: ownKeys(p.speaks, SPEECH), field: FIELDS[p.field] ? p.field : 'folk', likes: LEANS[p.likes] ? p.likes : 'kind', dislikes: LEANS[p.dislikes] ? p.dislikes : 'hard', pasts: list(p.pasts), sea: list(p.sea), look: p.look || {}, join: word(p.join, 'Here I am.'), full: word(p.full, 'You and I, Captain.'), leave: word(p.leave, 'Goodbye, Captain.'), last: word(p.last, 'The ship is very quiet. Somebody has coiled a rope that nobody had asked for.') };
}
/** Makes a loaded party safe. A save from the time of the single shipmate keeps that shipmate. */
export function repairParty(s) {
  const P = s.party, c = s.captain, seen = new Set(); if (!FORMS[P.form]) P.form = null;
  for (const id of Object.keys(P.people)) { const p = repairPerson(P.people[id], id); if (p) P.people[id] = p; else delete P.people[id]; } const who = (id) => folkOf(s, id); let berths = 0;
  for (const id of Object.keys(P.grown)) { const g = P.grown[id]; if (!who(id) || !g || typeof g !== 'object') delete P.grown[id]; else P.grown[id] = { xp: Math.max(0, num(g.xp)), level: clamp(Math.round(num(g.level)), 0, 9), skills: ownKeys(g.skills, SKILLS), by: ownKeys(g.by, LEANING) }; }
  for (const id of Object.keys(c.mates)) if (!who(id) || !Number.isFinite(c.mates[id])) delete c.mates[id];
  for (const k of ['tried', 'known']) for (const id of Object.keys(P[k])) if (!who(id) || !Number.isFinite(P[k][id])) delete P[k][id];
  for (const id of Object.keys(P.gone)) if (!who(id) || !Number.isFinite(P.gone[id]?.day)) delete P.gone[id];
  for (const k of Object.keys(P.heard)) if (!harbourById[k] || !Number.isFinite(P.heard[k]?.day) || (P.heard[k].id != null && !FOLK[P.heard[k].id])) delete P.heard[k];
  P.crew = P.crew.filter((m) => who(m?.id) && !P.gone[m.id] && !seen.has(m.id) && (m.free === true || ++berths <= N.most) && seen.add(m.id)).map((m) => ({ id: m.id, ...(BONDS.includes(m.bond) ? { bond: m.bond } : {}), ...(m.free === true ? { free: true } : {}), ...(GROWTH[m.growth] ? { growth: m.growth } : {}), post: who(m.id).posts.includes(m.post) ? m.post : null, joined: num(m.joined, s.day), days: Math.max(0, num(m.days)), hp: clamp(num(m.hp, N.health), 0, N.health) }));
  if (FOLK[c.mate] && !seen.has(c.mate)) P.crew.push({ id: c.mate, post: FOLK[c.mate].posts[0], joined: s.day, days: 0, hp: N.health }); delete c.mate;
  const posts = new Set(); for (const m of P.crew) if (posts.has(m.post)) m.post = null; else if (m.post) posts.add(m.post);
  for (const m of P.crew) { c.mates[m.id] ??= 0; P.known[m.id] ||= 1; } for (const id of Object.keys(c.mates)) P.known[id] ||= 1;
  if (!P.crew.some((m) => m.id === P.edge?.id)) P.edge = null;
}

export function installParty(G) {
  G.public.push('partyInfo', 'partyForms', 'setForm', 'canJoin', 'joinParty', 'leaveParty', 'setPost', 'strangerAt', 'hasMet', 'berthFree');
  const S = () => G.state, P = () => G.state.party, C = () => G.state.captain, crew = () => G.state.party.crew, feels = (id) => C().mates[id] || 0, who = (id) => folkOf(S(), id), face = (id) => personById[id] || { id, name: who(id).name, role: who(id).role, building: null, look: who(id).look, lines: [] };
  const say = (id, text, choices, rewards, narrated = false) => G.panel({ type: 'talk', person: face(id), text, narrated, rewards, choices }), bye = (label) => ({ label, cancel: true, run() {} });
  const ageOf = (id, day = S().day) => (Number.isFinite(who(id).bornDay) ? Math.floor((day - who(id).bornDay) / 365.25) : dateOf(day).year - who(id).born);
  const friend = (id) => feels(id) >= D.friendAt, member = (id) => crew().find((m) => m.id === id) || null;

  // ---- what they are worth to the captain ---------------------------------------------------------
  const years = (k, age) => (YEARS[k] || []).filter(([from]) => age >= from).at(-1)?.[1] || 0;
  /** What one of them can do in a skill: their own, a friend's zeal, and what the years since the start of the game have done to it. */
  const able = (id, k) => { const n = (who(id).skills[k] || 0) + (P().grown[id]?.skills[k] || 0); if (!n) return 0; return Math.max(0, n + (friend(id) && who(id).skill === k ? D.friend - D.mate : 0) + years(k, ageOf(id)) - years(k, Math.max(ageOf(id, 0), 0))); };
  /** Only the best of them counts. */
  G.partyParts = (k) => { const b = crew().map((m) => ({ label: who(m.id).name, n: able(m.id, k) })).sort((x, y) => y.n - x.n)[0]; return b?.n ? [b] : []; };
  G.aboard = (id) => !!member(id);
  /** The name of whoever can stand in for one of the London four ('pip', ...) or as 'gunner', or null. */
  G.standIn = (role) => { const m = member(role) || crew().find((x) => who(x.id).as.includes(role)); return m ? who(m.id).name : null; };
  /** The best interpreter: { name, level } */
  G.interpreter = (lang) => crew().map((m) => ({ name: who(m.id).name, level: who(m.id).speaks?.[lang] || 0 })).sort((a, b) => b.level - a.level)[0] || null;
  const stage = (m) => N.stages.filter((d) => m.days >= d).length - 1, at = (post) => crew().find((m) => m.post === post) || null;
  G.partySurgeon = () => { const m = at('surgeon'); return m ? who(m.id).name : null; };
  /** Who sits with a captain who is ill or dying. */
  G.partyNurse = () => { const m = at('surgeon') || crew()[0]; return m ? { name: who(m.id).name, n: at('surgeon') ? N.nurse : 0 } : null; };
  const fxElse = G.fx; G.fx = (key) => fxElse(key) + crew().reduce((n, m) => n + (m.post ? (POSTS[m.post].fx[key] || 0) * N.grow[stage(m)] : 0), 0);

  // ---- for whom the party sails ----------------------------------------------------------------------
  /** The flag that the captain sails under: an office, a crown that relies on them, or a noble who has honoured them or pays for the voyage. */
  const flag = () => {
    const s = S(), j = PROFESSIONS[s.service.job]; if (j?.nation) return { name: NATIONS[j.nation].name, nation: j.nation, room: j.great ? N.room.great : N.room.office };
    const n = NATION_IDS.filter((k) => G.trust(k).n >= TUNE.careers.pass).sort((a, b) => G.trust(b).n - G.trust(a).n)[0]; if (n) return { name: NATIONS[n].name, nation: n, room: N.room.flag };
    const p = G.patronName?.(); return p ? { name: p, nation: null, room: N.room.flag } : null;
  };
  /** { id, name, text, icon, room, open, now } for the three forms. */
  G.partyForms = () => {
    const c = S().patrons.company, f = flag(), solo = S().player.fame >= N.known || C().skills.tongue >= N.charming ? N.room.alone[1] : N.room.alone[0];
    const list = [{ id: 'alone', room: solo, open: true }, { id: 'company', room: c ? N.room.company[c.best || 0] : 0, open: !!c, whose: c?.name }, { id: 'crown', room: f?.room || 0, open: !!f, whose: f?.name, nation: f?.nation }];
    const best = [...list].sort((a, b) => b.room - a.room)[0], now = list.find((x) => x.id === P().form && x.open) || best; return list.map((x) => ({ ...FORMS[x.id], ...x, now: x === now }));
  };
  const form = () => G.partyForms().find((x) => x.now);
  G.setForm = (id) => { const f = G.partyForms().find((x) => x.id === id); if (!f?.open || S().mode !== 'city') return { ok: false }; if (taken() > f.room) return { ok: false, msg: 'Somebody would have to stay ashore first.' }; P().form = id; P().heard = {}; G.autosave(); return { ok: true }; };

  const taken = () => crew().filter((m) => !m.free).length;
  /** Is there room for one more who needs a berth? */
  G.berthFree = () => taken() < form().room;

  // ---- coming aboard, and going ------------------------------------------------------------------------
  /** null when they would come, else the reason. */
  G.canJoin = (id) => (P().gone[id] ? 'Gone' : !G.berthFree() ? 'There is no berth left for anybody with a name' : who(id).london && Object.keys(S().discoveries).length < 2 ? 'Come back when you have found two sights' : who(id).london && (S().flags.said?.[id] || 0) < 1 ? 'You have only just met' : null);
  const freePost = (id) => who(id).posts.find((p) => !at(p)) || null;
  G.joinParty = (id) => { if (!who(id) || member(id) || G.canJoin(id)) return false; crew().push({ id, post: freePost(id), joined: Math.floor(S().day), days: 0, hp: N.health }); if (feels(id) <= D.leaveAt) C().mates[id] = 0; C().mates[id] ??= 0; P().known[id] = 1; delete P().tried[id]; G.log(`${who(id).name} joined the ship.`, 'crew'); G.autosave(); return true; };
  /** Takes in somebody made in play, without asking about berths: person with the keys of data/party.js, o: { bond, free, growth, xp }. Returns the member, or null. */
  G.enrol = (person, o = {}) => {
    const id = person?.id, p = repairPerson(person, id); if (!p || !/^[\w-]+$/.test(id) || member(id) || P().gone[id]) return null; P().people[id] = p;
    const m = { id, ...(BONDS.includes(o.bond) ? { bond: o.bond } : {}), ...(o.free ? { free: true } : {}), ...(GROWTH[o.growth] ? { growth: o.growth } : {}), post: null, joined: Math.floor(S().day), days: 0, hp: N.health };
    crew().push(m); m.post = freePost(id); C().mates[id] ??= 0; P().known[id] = 1; if (o.xp > 0) G.partyXp(id, o.xp, null, true); G.autosave(); return m;
  };
  /** Somebody with a bond cannot be sent ashore; quiet: it is no order of the captain's. */
  G.leaveParty = (id, quiet) => { const i = crew().findIndex((m) => m.id === id); if (i < 0 || (crew()[i].bond && !quiet)) return false; crew().splice(i, 1); if (P().edge?.id === id) P().edge = null; if (!quiet) G.log(`${who(id).name} went ashore.`); return true; };
  /** Gives a post, or takes it away with null. Whoever had it goes back to the others. */
  G.setPost = (id, post) => { const m = member(id); if (!m || (post && !who(id).posts.includes(post))) return false; const was = post && at(post); if (was) was.post = null; m.post = post || null; return true; };

  // ---- what they learn --------------------------------------------------------------------------------------
  const curve = (id) => GROWTH[member(id)?.growth] || GROWTH[who(id).grade > 1 ? 'seasoned' : 'fresh'];
  /** What somebody gets better at: their own trade, or what the captain has been doing all this time. */
  const learns = (id, g, C0) => {
    const p = who(id), now = (k) => (p.skills[k] || 0) + (g.skills[k] || 0), total = Object.values(g.by).reduce((a, b) => a + b, 0) || 1;
    const list = Object.keys(SKILLS).map((k) => { const n = (k === p.skill ? 1 : p.skills[k] ? 0.6 : 0) + Object.entries(g.by).reduce((a, [b, x]) => a + (LEANING[b].includes(k) ? (N.like * x) / total : 0), 0); return [k, now(k) >= C0.top ? 0 : n]; }), sum = list.reduce((a, x) => a + x[1], 0); if (!(sum > 0)) return null;
    let r = G.rng() * sum; return (list.find((x) => x[1] > 0 && (r -= x[1]) < 0) || list.filter((x) => x[1] > 0).at(-1))[0];
  };
  /** Experience for one of them. branch: what the captain did; quiet: no word about it. */
  G.partyXp = (id, n, branch, quiet) => {
    if (!who(id) || !(n > 0)) return; const c = curve(id), g = (P().grown[id] ||= { xp: 0, level: 0, skills: {}, by: {} }), age = ageOf(id), x = n * (c.pace.filter(([from]) => age >= from).at(-1)?.[1] || 0) * (friend(id) ? N.zeal : 1); g.xp += x; if (LEANING[branch]) g.by[branch] = (g.by[branch] || 0) + x;
    while (g.level < c.steps.length && g.xp >= c.steps[g.level]) { const k = learns(id, g, c); g.level++; g.by = {}; if (!k) continue; g.skills[k] = (g.skills[k] || 0) + 1; if (!quiet) { G.toast(`${who(id).name} has learnt something: ${SKILLS[k].name} ${sign((who(id).skills[k] || 0) + g.skills[k])}`, 'good'); G.log(`${who(id).name} grew better at ${SKILLS[k].name}.`, 'crew'); } }
  };
  const xpElse = G.addXp; G.addXp = (branch, n) => { xpElse(branch, n); if (n > 0 && S()) for (const m of [...crew()]) G.partyXp(m.id, n, branch); };
  /** How far to the next step, 0 to 1, or null when there is none. */
  const toNext = (id) => { const c = curve(id), g = P().grown[id] || { xp: 0, level: 0 }; if (g.level >= c.steps.length) return null; const from = c.steps[g.level - 1] || 0; return clamp((g.xp - from) / (c.steps[g.level] - from), 0, 1); };

  // ---- what they think ------------------------------------------------------------------------------------
  const feel = (id, n) => {
    const p = who(id), was = feels(id), now = C().mates[id] = clamp(was + n, D.leaveAt, D.friendAt); if (now === was) return false;
    if (now === D.friendAt) { G.addFortune(1); G.log(`${p.name} has become a true friend.`, 'crew'); say(id, p.full, [bye('You too')], [`${p.name} is a true friend now`, 'Fortune +1']); }
    return true;
  };
  /** The captain has chosen in a certain spirit, and they were all watching. */
  G.partyFeels = (word) => { for (const [n, key, verb] of [[1, 'likes', 'like'], [-1, 'dislikes', 'not like']]) { const list = crew().filter((m) => who(m.id)[key] === word && feel(m.id, n)).map((m) => who(m.id).name); if (list.length) G.toast(`${list.join(' and ')} ${n > 0 ? (list.length > 1 ? 'like' : 'likes') : `${list.length > 1 ? 'do' : 'does'} not like`} that.`, n > 0 ? 'good' : 'bad'); } };
  /** In any harbour: whoever has had enough goes ashore. */
  G.partyAshore = () => { for (const m of [...crew()]) if (feels(m.id) <= D.leaveAt && !m.bond) { const p = who(m.id); G.leaveParty(m.id, true); C().mates[m.id] = 0; P().tried[m.id] = S().day; G.log(`${p.name} left the ship.`); say(m.id, p.leave, [bye('So be it')]); } };
  G.partyWages = (days) => Math.round(crew().reduce((n, m) => n + (who(m.id).london || m.bond ? 0 : N.wage[who(m.id).grade - 1]) * Math.min(days, S().day - m.joined), 0));
  const portElse = G.arrivePort; G.arrivePort = () => { portElse(); if (!S().life.ended && !S().life.dying) G.partyAshore(); };

  // ---- strangers in taverns ------------------------------------------------------------------------------------
  /** How well the captain suits somebody: temper, past, skill, learning, language and name. */
  const suits = (p) => {
    const c = C(), L = LEANS[p.likes], X = LEANS[p.dislikes]; let n = 0;
    n += c.traits[L.axis] === p.likes ? 2 : c.lean[L.axis] * L.sign > 0 ? 1 : 0; n -= c.traits[X.axis] === p.dislikes ? 2 : c.lean[X.axis] * X.sign > 0 ? 1 : 0;
    if (p.pasts.includes(c.past)) n++; if ((c.skills[p.skill] || 0) >= 3) n++; if (G.study(p.field).rank >= 4) n++; if (Object.keys(p.speaks || {}).some((k) => G.language(k).level >= 2)) n++; if (S().player.fame >= N.fame * p.grade) n++;
    return n;
  };
  const free = (id) => !member(id) && !P().gone[id] && !(S().day - (P().tried[id] ?? -999) < N.sulk);
  const weigh = (p, f, port) => {
    const a = harbourById[port], b = harbourById[p.home], n = Math.max(0, suits(p)), near = chartOf(a.lon, a.lat) === chartOf(b.lon, b.lat) ? N.near[0] : worldOf(a.lon, a.lat) === worldOf(b.lon, b.lat) ? N.near[1] : N.near[2], w = N.weigh[f.id];
    return near * w.grade[p.grade - 1] * w.side[p.side] * (f.nation && p.nation === f.nation ? N.own : 1) * (f.id === 'alone' ? 0.3 + n ** 1.5 : 1 + 0.2 * n);
  };
  /** Who is in the tavern of this port just now: an id of the ten, or null. It stays so for some days. */
  function present() {
    const port = G.port(), s = S(), was = P().heard[port]; if (s.story.step < TUNE.life.from || Object.keys(s.discoveries).length < 2 || !harbourById[port]) return null;
    if (was && s.day - was.day < N.stay && s.day >= was.day) return was.id && free(was.id) ? was.id : null;
    const f = form(), list = TEN_IDS.filter((id) => free(id) && !Object.entries(P().heard).some(([k, x]) => k !== port && x.id === id && s.day - x.day < N.stay)).map((id) => [id, weigh(who(id), f, port)]); let id = null;
    if (list.length && G.rng() < N.chance[f.id]) { let r = G.rng() * list.reduce((n, x) => n + x[1], 0); id = (list.find((x) => (r -= x[1]) < 0) || list.at(-1))[0]; }
    P().heard[port] = { day: s.day, id }; return id;
  }
  /** A choice for the door of an inn, or null: { id, label, icon, hint, run }. */
  G.strangerAt = () => { if (S().mode !== 'city') return null; const id = present(); if (!id) return null; const p = who(id), known = !!P().known[id]; return { id, label: known ? `Sit down with ${p.name}` : 'Somebody at the corner table', icon: 'crew', star: true, hint: known ? 'You know each other' : p.role, run: () => meet(id) }; };
  const back = () => { const t = G.townIn?.(), i = t && Object.keys(t.houses).find((k) => t.houses[k].kind === 'inn'); if (i) return G.openBuilding(i); return G.port() === 'london' ? G.openBuilding('tavern') : null; };
  function meet(id) {
    const p = who(id), f = form(), why = G.canJoin(id), price = N.sign[p.grade - 1], poor = S().player.gold < price;
    if (P().known[id]) return say(id, 'You again, Captain. I had begun to miss the biscuits.', [{ label: 'Sail with me again', icon: 'ship', hint: why, disabled: !!why, run() { G.joinParty(id); say(id, p.join, [bye('Welcome aboard')]); } }, { label: 'Another time', cancel: true, quiet: true, run: back }]);
    const dc = clamp(N.dc + N.dcGrade * p.grade - suits(p) - (f.id !== 'alone' && (p.side === { company: 'trade', crown: 'crown' }[f.id] || (f.id === 'crown' && p.nation === f.nation)) ? N.dcForm : 0), 6, 20);
    say(id, p.meet, [...p.ways.map((w) => { const check = { skill: w.skill, study: w.study, dc, ashore: true }; return { label: w.label, lean: w.lean, check: G.odds(check), hint: why, disabled: !!why, run() { if (w.lean) G.lean(w.lean); G.attempt({ title: p.name, icon: 'crew', check, settle: (r) => (r.ok ? { text: w.win, label: 'Go on', then: () => terms(id) } : (P().tried[id] = S().day, { text: w.lose, then: back })) }); } }; }), { label: 'Leave them in peace', cancel: true, quiet: true, run: back }], null, true);
    function terms(i) {
      const now = S().player.gold < price, no = () => { P().tried[i] = S().day - N.sulk + N.later; back(); };
      say(i, p.join, [{ label: 'Shake hands', icon: 'hand', hint: `${price} crowns to sign on, and ${N.wage[p.grade - 1]} a day at sea`, disabled: now, run() { if (!G.joinParty(i)) return back(); G.addGold(-price); G.sfx('bell'); G.panel({ type: 'event', icon: 'crew', theme: 'tavern', title: `${p.name} comes aboard`, text: `${p.role}, ${ageOf(i)} years old. One sea-chest, and a look at the ship that says nothing yet.`, rewards: [`-${price} crowns`], good: true, outcome: true, choices: [{ label: 'Show them the ship', cancel: true, run: back }] }); G.autosave(); } }, { label: 'Not after all', quiet: true, cancel: true, run: no }]);
    }
  }

  // ---- days, wounds and years --------------------------------------------------------------------------------------
  /** The captain's children are kept below when it gets rough, until they are grown. */
  const safe = (m) => m.bond === 'child' && who(m.id).child;
  const hurt = (m, n, why) => { if (safe(m) || G.tender() || !(n > 0) || P().edge) return 0; m.hp = Math.max(0, m.hp - n); if (m.hp <= 0) { m.hp = 0; P().edge = { id: m.id, why }; } return n; };
  function days(n, day, o) {
    for (let i = 1; i <= n; i++) {
      const sea = o.sea ?? S().mode === 'sea', sh = S().ship, bad = sea && (sh.food <= 0 || sh.water <= 0), t = dateOf(day + i), nurse = at('surgeon');
      for (const m of crew()) {
        if (sea) { const was = stage(m); m.days++; if (stage(m) > was && !o.quiet) G.toast(`${who(m.id).name}: ${STAGES[stage(m)].toLowerCase()} now.`, 'good'); }
        m.hp = Math.min(N.health, m.hp + (bad ? 0 : o.nursed ? 1 : sea ? N.mend.sea : N.mend.shore)); if (P().edge) continue;
        const p = (sea ? N.ill.sea : N.ill.shore) * (bad ? N.ill.hungry : 1) * (nurse && nurse !== m ? N.ill.surgeon : 1);
        if (G.rng() < p) { const k = hurt(m, 1 + Math.floor(G.rng() * N.ill.die), 'ill'); if (k && m.hp > 0 && !o.quiet) G.toast(`${who(m.id).name} is ill.`, 'bad'); }
        if (t.month === 0 && t.d === 1 && ageOf(m.id) >= N.old.from && G.rng() < (ageOf(m.id) - N.old.from + 1) * N.old.p) { hurt(m, N.health, 'age'); }
      }
      if (sea && !o.quiet && crew().some((m) => who(m.id).sea.length) && (day + i) % N.talk === 0 && G.rng() < 0.6) { const m = pick(G.rng, crew().filter((x) => who(x.id).sea.length)), q = pick(G.rng, who(m.id).sea); G.toast(`${who(m.id).name}: ${q.startsWith('*') ? `${q.replace(/\*/g, '')}.` : `"${q}"`}`, 'info'); }
    }
  }
  const liveElse = G.live; G.live = (o = {}) => { const l = S().life, from = l.day; liveElse(o); const n = l.day - from; if (n > 0 && !l.ended) days(Math.min(n, 4000), from, o); if (P().edge && !l.dying && !l.ended && !o.quiet) partyEdge(); };
  /** After quiet weeks, and after a fight: what is still open is told when the ship is at peace. */
  const flushElse = G.flushEdge; G.flushEdge = () => { flushElse(); if (P().edge && !S().life.dying && !S().life.ended && (!G.rt.battle || G.rt.battle.done)) partyEdge(); };
  /** When sailors are lost, one with a name may have stood beside them. */
  const loseElse = G.loseCrew; G.loseCrew = (n) => { const lost = loseElse(n); if (crew().length && lost > 0 && G.rng() < 1 - (1 - N.beside) ** lost) { const m = pick(G.rng, crew()), k = hurt(m, 2 + Math.floor(G.rng() * N.wound), 'wound'); if (k && m.hp > 0) G.toast(`${who(m.id).name} is hurt.`, 'bad'); } return lost; };

  const HOW = { wound: { icon: 'knife', text: (n) => `${n} was standing where it hit. They have carried ${n} below, and nobody on deck says a word.` }, ill: { icon: 'flame', text: (n) => `For three days ${n} said that it was nothing. On the fourth there was no answer at all.` }, age: { icon: 'moonstar', text: (n) => `${n} did not get up this morning. It is no illness that one could point to. It is only a great many years.` } };
  function partyEdge() {
    if (G.rt.partyEdge === P().edge.id) return; const { id, why } = P().edge, p = who(id), m = member(id); if (!m) { P().edge = null; return; } G.rt.partyEdge = id;
    const W = HOW[why] || HOW.ill, doc = at('surgeon'), other = doc && doc.id !== id, dc = N.edge + (why === 'age' ? N.edgeAge : 0), mods = [...(other ? [{ label: `${who(doc.id).name}, surgeon`, n: N.nurse + 1 }] : []), ...(friend(id) ? [{ label: 'A true friend', n: 2 }] : [])];
    const settle = (text) => (r) => (r.ok ? { text, rewards: [`${p.name} will live`], label: 'Let them sleep', then: () => { m.hp = why === 'age' ? 2 : 3; P().edge = null; G.rt.partyEdge = null; C().mates[id] = Math.min(D.friendAt - 1, Math.max(feels(id), feels(id) + 1)); G.log(`${p.name} nearly died.`, 'health'); G.autosave(); } } : { text: 'The lamp burns down, and you are too late with everything.', label: 'Take your hat off', then: () => (p.child ? sentHome(id) : dies(id)) });
    const ways = [{ label: 'Do what can be done', icon: 'health', c: { skill: 'wits', study: 'nature', dc, mods }, win: 'Towards morning the breath comes easier. Nobody cheers. Somebody puts the kettle on, very quietly.' }, { label: 'Hold on, and keep talking', icon: 'hand', c: { skill: 'tongue', dc, mods }, win: `You talk all night, mostly nonsense. At first light a voice says that you have told that one before.` }];
    G.panel({ type: 'event', icon: W.icon, pic: `party-${why}`, theme: S().mode === 'sea' ? 'sea' : 'city', title: `${p.name} is dying`, good: false, text: W.text(p.name), choices: ways.map((w, i) => ({ label: w.label, icon: w.icon, check: G.odds(w.c), cancel: i === 0, run: () => G.attempt({ title: p.name, icon: W.icon, check: w.c, settle: settle(w.win) }) })) });
  }
  const place = () => (S().mode === 'sea' ? 'at sea' : `in ${harbourById[G.port()]?.short || harbourById[G.port()]?.name || 'port'}`);
  const over = (id, home = false) => { const bond = member(id)?.bond || null, x = { day: Math.floor(S().day), age: ageOf(id), place: place() }; P().gone[id] = x; G.leaveParty(id, true); P().edge = null; G.rt.partyEdge = null; if (home) x.home = 1; G.emit('partydied', { id, bond, home }); return x; };
  function dies(id) {
    const p = who(id), x = over(id); G.addMorale(-N.grief); G.learn(p.field, N.notes); G.sfx('bell'); G.log(`${p.name} died ${x.place}, aged ${x.age}.`, 'crew'); G.autosave();
    G.panel({ type: 'event', icon: 'crew', pic: `party-farewell`, theme: S().mode === 'sea' ? 'sea' : 'city', title: `${p.name}, ${p.born} to ${dateOf(S().day).year}`, good: false, text: p.last, rewards: [`A notebook. ${FIELDS[p.field].name}: ${N.notes} notes`, `Morale -${N.grief}`], choices: [{ label: 'Go on', cancel: true, run() {} }] });
  }
  function sentHome(id) { const p = who(id); over(id, true); G.addMorale(-6); G.log(`${p.name} went home for good.`, 'crew'); G.autosave(); G.panel({ type: 'event', icon: 'home', theme: 'sea', title: `${p.name} goes home`, text: p.last, choices: [{ label: 'Wave until the sail is gone', cancel: true, run() {} }] }); }
  const resumeElse = G.resumeLife; G.resumeLife = () => { G.rt.partyEdge = null; if (resumeElse()) return true; if (P().edge) { partyEdge(); return true; } return false; };

  // ---- for the screens and the last page ----------------------------------------------------------------------------
  const health = (hp) => (hp >= N.health - 1 ? 'Well' : hp >= N.health / 2 ? 'Bruised' : hp > 2 ? 'Weak' : 'Very weak');
  const card = (id) => { const p = who(id), m = member(id); return { id, name: p.name, person: face(id), role: p.role, age: ageOf(id), from: p.home ? harbourById[p.home].short || harbourById[p.home].name : null, bond: m?.bond || null, tie: m?.bond === 'child' && !p.kin ? (p.girl ? 'Your daughter' : 'Your son') : null, free: !!m?.free, next: toNext(id), feels: feels(id), friend: friend(id), skills: Object.keys(SKILLS).filter((k) => able(id, k) > 0).sort((a, b) => able(id, b) - able(id, a)).map((k) => ({ id: k, name: SKILLS[k].name, icon: SKILLS[k].icon, n: able(id, k) })), speaks: Object.entries(p.speaks || {}).filter(([k, n]) => n >= 2 && SPEECH[k]).map(([k]) => SPEECH[k].name), posts: p.posts.map((k) => ({ id: k, name: POSTS[k].name, icon: POSTS[k].icon, text: POSTS[k].text, on: m?.post === k, taken: at(k) && at(k) !== m ? who(at(k).id).name : null })), post: m?.post || null, stage: m ? STAGES[stage(m)] : null, health: m ? health(m.hp) : null, low: !!m && m.hp <= 2, wage: p.london || m?.bond ? 0 : N.wage[p.grade - 1], why: m ? null : G.canJoin(id), london: !!p.london }; };
  /** Has the captain ever had anybody aboard, or anything to choose? */
  G.hasMet = () => crew().length > 0 || Object.keys(P().known).length > 0 || G.partyForms().filter((x) => x.open).length > 1;
  G.partyInfo = () => ({ forms: G.partyForms(), room: form().room, taken: taken(), crew: crew().map((m) => card(m.id)), ashore: [...FOLK_IDS, ...Object.keys(P().people)].filter((id) => P().known[id] && !member(id) && !P().gone[id]).map(card), gone: Object.entries(P().gone).sort((a, b) => a[1].day - b[1].day).map(([id, x]) => ({ ...card(id), ...x, age: x.age, year: dateOf(x.day).year, born: who(id).born })) });
  /** One or two sentences for the last page. */
  G.partyWords = () => { const and = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1'), a = crew().filter((m) => !m.bond).map((m) => who(m.id).name), g = Object.keys(P().gone).filter((id) => !P().gone[id].home).map((id) => who(id).name); return [a.length ? `${and(a)} sailed with the captain to the end.` : '', g.length ? `${and(g)} had gone ahead.` : ''].filter(Boolean).join(' '); };
  G.friends = () => Object.keys(C().mates).filter((id) => friend(id) && !P().gone[id]).map((id) => who(id).name);
}
