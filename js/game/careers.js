/**
 * Professions, and working for a government. No DOM. Data: data/professions.js, data/nations.js, data/service.js. Numbers: TUNE.careers.
 * A captain has one profession. Experience of its branch teaches it; a mastered one opens the next, and a part of what it gave stays for good.
 * A government gives errands, and errands make trust. With enough trust it gives an office that no other country has. An office has three stations
 * in far towns; the highest one also has a council, which is asked for a decision now and then.
 * state.service: job, worn { id: experience in it }, credit { branch: experience from outside the job, half as much worth }, mastered { id: day },
 *   trust { nation: -30..100 }, met { nation: visits }, errand { nation: the one that was taken }, offers { nation: { day, list } },
 *   stations { 'office:town': day }, tried { 'office:town': day of the last failure }, crowned { office: day }, council { office: { n, day } }, paid: day of the last pay
 */
import { PROFESSIONS, PROFESSION_IDS } from './data/professions.js';
import { NATIONS, NATION_IDS, STANDING, LETTERS, PATRON_OF } from './data/nations.js';
import { STATIONS, DONE, COUNCIL } from './data/service.js';
import { CAREERS } from './data/careers.js';
import { FIELDS } from './data/fields.js';
import { GOODS } from './data/goods.js';
import { townOf } from './data/towns/index.js';
import { TUNE } from './data/tuning.js';
import { ENTRIES } from './discoveries.js';
import { harbourById, chartOf } from '../core/geo.js';
import { clamp, num, pick } from './util.js';

const C = TUNE.careers;
export const freshService = () => ({ job: null, worn: {}, credit: { adventure: 0, trade: 0, battle: 0 }, mastered: {}, trust: Object.fromEntries(NATION_IDS.map((n) => [n, NATIONS[n].start])), met: {}, errand: {}, offers: {}, stations: {}, tried: {}, crowned: {}, council: {}, paid: 0, done: 0 });
const KINDS = { charts: (e) => FIELDS[e.field] && e.n > 0, letter: (e) => !!townOf[e.to], goods: (e) => GOODS[e.good] && e.n > 0, hunt: (e) => e.n > 0 };
const okErrand = (e) => !!e && typeof e === 'object' && !!KINDS[e.kind]?.(e) && Number.isFinite(e.gold) && Number.isFinite(e.trust);
/** Makes a loaded state safe. `old`: a save from before there were professions keeps the worth of everything that it had learnt. */
export function repairService(s, old) {
  const v = s.service; if (!PROFESSIONS[v.job]) v.job = null;
  for (const m of [v.worn, v.mastered, v.crowned]) for (const id of Object.keys(m)) if (!PROFESSIONS[id] || !Number.isFinite(m[id])) delete m[id];
  for (const n of NATION_IDS) v.trust[n] = clamp(num(v.trust[n]), C.least, 100);
  for (const m of [v.trust, v.met, v.errand, v.offers]) for (const n of Object.keys(m)) if (!NATIONS[n]) delete m[n];
  for (const n of Object.keys(v.errand)) if (!okErrand(v.errand[n])) delete v.errand[n];
  for (const n of Object.keys(v.offers)) if (!Array.isArray(v.offers[n]?.list) || !v.offers[n].list.every(okErrand)) delete v.offers[n];
  for (const id of Object.keys(v.council)) if (!COUNCIL[id] || !Number.isFinite(v.council[id]?.day)) delete v.council[id];
  if (old) for (const b of Object.keys(CAREERS)) v.credit[b] = Math.max(0, num(s.player.xp[b]));
}

export function installCareers(G) {
  G.public.push('inService', 'job', 'jobTree', 'takeJob', 'nations', 'trust', 'seatAt', 'openSeat', 'errandLine');
  const S = () => G.state, V = () => G.state.service, day = () => G.state.day, low = (t) => t.replace(/^(The|A|An) /, (m) => m.toLowerCase());
  const P = PROFESSIONS, sum = (o, k) => o?.[k] || 0;

  // ---- what a profession gives ----------------------------------------------------------------
  const jobFx = (key) => { let v = sum(P[V().job]?.fx, key); for (const id of Object.keys(V().mastered)) if (id !== V().job) v += sum(P[id].fx, key) * C.keep; for (const id of Object.keys(V().crowned)) if (id !== V().job) v += sum(P[id].fx, key) * C.keep; return v; };
  const fxElse = G.fx; G.fx = (key) => fxElse(key) + jobFx(key);
  const gearElse = G.gear; G.gear = (c) => { const j = P[V().job], n = j ? sum(j.dice, c.skill) + (c.study ? sum(j.dice, c.study) : 0) : 0; return n ? [...gearElse(c), { label: j.name, n }] : gearElse(c); };
  const earElse = G.quickEar; G.quickEar = () => earElse() + (P[V().job]?.ear || 0);

  // ---- learning it ------------------------------------------------------------------------------
  const need = (id) => (P[id].nation ? null : C.master[P[id].tier]);
  const xpElse = G.addXp;
  G.addXp = (branch, n) => { const x = Math.round(n * (1 + (P[V().job]?.branch === branch ? sum(P[V().job].fx, 'xp') : 0))); xpElse(branch, x); if (!(x > 0) || !CAREERS[branch]) return; const id = V().job; if (P[id]?.branch === branch && V().mastered[id] == null) { V().worn[id] = (V().worn[id] || 0) + x; settle(id); } else V().credit[branch] += x * C.aside; };
  /** Has it been learnt? */
  const settle = (id) => {
    const v = V(); if (P[id].nation || v.mastered[id] != null || (v.worn[id] || 0) < need(id)) return; v.mastered[id] = Math.floor(day());
    const next = PROFESSION_IDS.filter((k) => !P[k].nation && P[k].after?.includes(id)); G.log(`Mastered a profession: ${P[id].name}.`, P[id].icon);
    G.panel({ type: 'event', icon: P[id].icon, theme: 'study', title: `${P[id].name}, and a good one`, text: `There is nothing more that this trade can teach you.${next.length ? ' The guild has other papers in the drawer.' : ' The guild has begun to ask you things.'}`, rewards: next.map((k) => `Now open to you: ${P[k].name}`), choices: [{ label: 'Go on', cancel: true, run() {} }] });
  };
  G.job = () => { const id = V().job; return id ? { id, ...P[id], crowned: V().crowned[id] != null } : null; };

  // ---- taking one ---------------------------------------------------------------------------------
  /** { ok, list } of everything that it takes. */
  const asks = (id) => {
    const p = P[id], v = V(), list = [];
    if (p.nation) { const t = G.trust(p.nation).n; list.push({ ok: t >= p.trust, icon: 'flag', text: `${NATIONS[p.nation].name} trusts you${t >= p.trust ? '' : p.great ? ' like one of its own' : ' more than now'}` }); }
    if (p.after) list.push({ ok: p.after.some((k) => v.mastered[k] != null), icon: 'check', text: `Master ${p.after.map((k) => P[k].name).join(', ').replace(/, ([^,]*)$/, ' or $1')}` });
    if (p.company) list.push({ ok: !!G.company?.(), icon: 'merchants', text: 'A trading company of your own' });
    list.push(...G.meets(p.needs).list); return { ok: list.every((x) => x.ok), list };
  };
  /** status: now | ready | poor | needs | later (nothing before it has been mastered yet) */
  const nodeOf = (id) => {
    const p = P[id], v = V(), a = asks(id), had = v.mastered[id] != null || v.crowned[id] != null, price = had || v.worn[id] ? 0 : p.price || 0, open = !p.after || p.after.some((k) => v.mastered[k] != null || k === v.job);
    return { id, ...p, price, mastered: had, needs: a.list, part: v.mastered[id] != null ? 1 : p.nation ? stationsOf(id).filter((x) => x.done).length / 3 : clamp((v.worn[id] || 0) / need(id), 0, 1), status: v.job === id ? 'now' : a.ok ? (S().player.gold < price ? 'poor' : 'ready') : open || p.nation ? 'needs' : 'later' };
  };
  G.jobTree = (branch) => PROFESSION_IDS.filter((id) => !P[id].nation && P[id].branch === branch).map(nodeOf);
  G.takeJob = (id) => {
    const p = P[id], v = V(); if (!p || v.job === id) return { ok: false }; const n = nodeOf(id); if (n.status === 'poor') return { ok: false, msg: 'You cannot afford the papers.' }; if (n.status !== 'ready') return { ok: false, msg: 'Something else has to come first.' };
    if (n.price) G.addGold(-n.price); const was = P[v.job]; if (was?.nation && was.nation !== p.nation) G.addTrust(was.nation, -C.leave, true);
    v.job = id; v.worn[id] ||= 0; v.paid = day(); G.log(`Became ${/^[AEIOU]/.test(p.name) ? 'an' : 'a'} ${p.name}.`, p.icon); if (p.nation) for (const r of NATIONS[p.nation].rivals) G.addTrust(r, -C.rival, true);
    if (!p.nation) { const more = Math.min(v.credit[p.branch], Math.max(0, need(id) - v.worn[id])); v.credit[p.branch] -= more; v.worn[id] += more; settle(id); }
    G.autosave(); return { ok: true, job: p };
  };

  // ---- trust ------------------------------------------------------------------------------------------
  const friends = (n) => Object.entries(PATRON_OF).filter(([p, k]) => k === n && G.speaksFor?.(p)).length * C.friend;
  /** { id, name, n, word, part } */
  G.trust = (id) => { const n = clamp(num(V().trust[id]) + friends(id), C.least, 100), i = STANDING.filter(([at]) => n >= at).length - 1; return { id, name: NATIONS[id].name, n, word: STANDING[i][1], part: clamp(n / 100, 0, 1) }; };
  G.addTrust = (id, n, quiet = false) => {
    const was = G.trust(id); V().trust[id] = clamp(num(V().trust[id]) + n, C.least, 100); const now = G.trust(id); if (now.word === was.word || quiet) return now;
    G.log(`${now.name}: ${now.word.toLowerCase()}.`); G.toast(`${now.name}: ${now.word.toLowerCase()}`, n > 0 ? 'good' : 'bad'); return now;
  };
  /** Do the officers of this crown let the captain pass: one who holds its office, or whom it relies upon? */
  G.inService = (id) => P[V().job]?.nation === id || G.trust(id).n >= C.pass;
  /** One sentence for the last page of the captain's life. */
  G.serviceWords = () => { const l = NATION_IDS.filter((n) => G.trust(n).n >= STANDING.at(-1)[0]).map((n) => NATIONS[n].name.replace(/^The /, 'the ')); return l.length ? `${l.join(', ').replace(/, ([^,]*)$/, ' and $1').replace(/^t/, 'T')} counted this captain as one of their own.` : ''; };
  /** A ship that was no pirate has been taken: her own crown hears of it. A Sea Dog may do it to the Queen's enemies. */
  function prize(npc) {
    const n = npc.flag; if (npc.kind === 'pirate' || !NATIONS[n]) return; const mine = P[V().job]?.nation, letter = V().job === 'seadog' && NATIONS.england.rivals.includes(n);
    G.addTrust(n, -C.taken); if (letter) { G.addFame(C.letter); G.addTrust(mine, 1); }
  }
  /** Those that the captain has spoken with. */
  G.nations = () => NATION_IDS.filter((n) => V().met[n]).map((n) => { const t = G.trust(n), seen = NATIONS[n].offices.filter((id) => (P[id].great ? t.n >= C.showGreat : t.n >= C.show) || V().job === id || V().crowned[id] != null); return { ...t, place: NATIONS[n].place, errand: V().errand[n] ? { ...V().errand[n], line: G.errandLine(n) } : null, offices: seen.map((id) => ({ ...nodeOf(id), stations: stationsOf(id) })) }; });

  // ---- errands -------------------------------------------------------------------------------------------
  const foundDay = (e) => (e.kind === 'sight' ? S().discoveries[e.id] : e.kind === 'wild' ? S().wild[e.id] : S().secrets[e.id]?.found);
  const far = (port) => !!chartOf(harbourById[port].lon, harbourById[port].lat).far;
  const have = (e) => (e.kind === 'charts' ? ENTRIES.filter((x) => x.field === e.field && foundDay(x) > e.from && G.tierOf(x.id) >= 1).length : e.kind === 'goods' ? G.have(e.good) : e.kind === 'letter' ? (e.given ? 1 : 0) : e.have || 0);
  const ready = (e) => have(e) >= (e.kind === 'letter' ? 1 : e.n);
  const NUM = ['', 'one', 'two', 'three', 'four', 'five'];
  const ask = (e) => ({ charts: () => `${NUM[e.n][0].toUpperCase()}${NUM[e.n].slice(1)} new pages on ${FIELDS[e.field].name.toLowerCase()}`, letter: () => `A sealed letter to ${townOf[e.to].name}`, goods: () => `${e.n} loads of ${GOODS[e.good].name.replace(/^(Herring|Oysters|Pepper|Pitch|Bay|Aqua|Olive|Tobacco|Island|Printed)/, (m) => m.toLowerCase())}`, hunt: () => (e.n === 1 ? 'One pirate fewer' : `${NUM[e.n][0].toUpperCase()}${NUM[e.n].slice(1)} pirates fewer`) })[e.kind]();
  const ICON = { charts: 'journal', letter: 'letter', goods: 'barrel', hunt: 'swords' };
  G.errandLine = (n) => { const e = V().errand[n]; if (!e) return null; const at = NATIONS[n].place; return ready(e) ? `${ask(e)}. Done. They are waiting at ${at}` : e.kind === 'letter' ? ask(e) : `${ask(e)}: ${Math.min(have(e), e.n)} of ${e.n}`; };
  function offers(n) {
    const v = V(), N = NATIONS[n], o = v.offers[n]; if (o && day() - o.day < C.fresh) return o.list;
    const t = G.trust(n).n, up = 1 + t / 100, rng = G.rng, to = pick(rng, N.letters), g = pick(rng, N.goods), qty = Math.max(2, Math.round(C.goodsWorth * up / GOODS[g].base)), k = t >= 25 ? 3 : 2, hunts = t >= 45 ? 2 : 1;
    const list = [{ kind: 'charts', field: pick(rng, N.fields), n: k, gold: Math.round(90 * k * up), trust: 8 }, { kind: 'letter', to, gold: Math.round((far(to) ? 420 : 150) * up), trust: far(to) ? 11 : 7 },
      rng() < 0.5 ? { kind: 'goods', good: g, n: qty, gold: Math.round(qty * GOODS[g].base * 1.3), trust: 5 } : { kind: 'hunt', n: hunts, gold: Math.round(170 * hunts * up), trust: 5 + hunts }];
    v.offers[n] = { day: day(), list }; return list;
  }
  const PAID = { charts: 'adventure', letter: 'adventure', goods: 'trade', hunt: 'battle' };
  const eventElse = G.questEvent; G.questEvent = (e, p) => { eventElse(e, p); if (e === 'win' && p) prize(p); if (e === 'win' && p?.kind === 'pirate') for (const x of Object.values(V().errand)) if (x.kind === 'hunt') x.have = (x.have || 0) + 1; };
  const portElse = G.arrivePort; G.arrivePort = () => { portElse(); const port = G.port(); if (S().life.ended || S().life.dying) return; for (const [n, e] of Object.entries(V().errand)) if (e.kind === 'letter' && !e.given && e.to === port) handOver(n, e); };
  function handOver(n, e) {
    const T = townOf[e.to], card = (o) => G.panel({ type: 'event', icon: 'letter', theme: T.theme, title: 'The sealed letter', ...o }), ck = { skill: 'wits', study: 'tongues', dc: C.dc.seal }, rival = NATIONS[n].rivals[0];
    const home = () => { e.given = 1; const seat = NATIONS[n].seat.port; if (String(S().quests.tracked) === `port:${e.to}`) G.track(townOf[seat] && !far(e.to) ? `port:${seat}` : null); G.autosave(); };
    const done = (text, rewards) => card({ text, rewards, outcome: true, good: true, choices: [{ label: 'Go on', cancel: true, run() {} }] });
    card({ text: `Somebody in ${T.name} is waiting for what you have carried here for ${NATIONS[n].of}. The wax is quite soft in this weather.`, choices: [
      { label: 'Hand it over', icon: 'hand', cancel: true, run() { home(); done(LETTERS[n]); } },
      { label: 'Read it first', icon: 'lantern', lean: 'curious', check: G.odds(ck), run: () => { G.lean('curious'); G.attempt({ title: 'Under the wax', icon: 'letter', check: ck, settle: (r) => { home();
        if (!r.ok) { G.addTrust(n, -C.caught); return { text: 'The wax breaks across the middle. You stick it together with candle-grease and a prayer. It is noticed. It is mentioned, in the answer, twice.' }; }
        const got = r.crit ? 6 : 4; G.learn('tongues', got); const f = G.addFortune(1); if (rival) return { text: `It opens like a flower. Most of it is about herring. The last line is not. ${NATIONS[rival].name} would give a good deal for that line.`, choices: [{ label: 'Close it again, and forget it', icon: 'letter', cancel: true, run: () => done(LETTERS[n], [`Linguistics: ${got} notes`, ...(f ? ['Fortune +1'] : [])]) }, { label: `Let ${NATIONS[rival].name} know`, icon: 'coin', lean: 'shrewd', run() { G.lean('shrewd'); G.addGold(C.sold); G.addTrust(rival, 6); G.addTrust(n, -3, true); done(`${LETTERS[n]} A second letter goes off the same evening, without a name on it.`, [`+${C.sold} crowns`, `Linguistics: ${got} notes`]); } }] };
        return { text: `It opens like a flower, and closes like one. It is about herring, in a cipher that your cook could read. ${LETTERS[n]}`, rewards: [`Linguistics: ${got} notes`] }; } }); } }] });
  }

  // ---- the seat of a government -----------------------------------------------------------------------------
  /** The nation whose man sits behind this door, or null. */
  G.seatAt = (port, house) => NATION_IDS.find((n) => NATIONS[n].seat.port === port && NATIONS[n].seat.house === house) || null;
  const personOf = (n) => { const p = NATIONS[n].people.filter((x) => x.from <= day()).at(-1); return { id: `gov-${n}`, building: null, ...p }; };
  const talk = (n, text, choices, rewards) => G.panel({ type: 'talk', person: personOf(n), text, narrated: true, rewards, choices });
  const again = (n) => ({ label: 'Go on', cancel: true, run: () => G.openSeat(n) });
  const shut = { label: 'Take your leave', cancel: true, quiet: true, run() {} };
  G.openSeat = (n) => {
    const v = V(), N = NATIONS[n], first = !v.met[n], t = G.trust(n), e = v.errand[n], list = [], j = P[v.job]; v.met[n] = (v.met[n] || 0) + 1; if (first) G.log(`Was received at ${N.place}.`, 'flag');
    if (t.n < C.watched) return talk(n, 'You are left standing. Nobody looks up. On the table lies a bill for everything that you have ever done to them, and it is quite long.', [{ label: 'Pay it', icon: 'coin', hint: `${C.fine} crowns`, disabled: S().player.gold < C.fine, run() { G.addGold(-C.fine); v.trust[n] = Math.max(0, v.trust[n]); G.openSeat(n); } }, shut]);
    if (e && ready(e)) list.push({ label: 'Report that it is done', icon: 'check', hint: ask(e), run: () => finish(n, e) });
    else if (e) list.push({ label: 'Give the errand back', icon: ICON[e.kind], hint: G.errandLine(n), quiet: true, run() { delete v.errand[n]; delete v.offers[n]; G.addTrust(n, -2, true); talk(n, 'It is crossed out, slowly, with a ruler.', [again(n)]); } });
    else list.push({ label: 'Ask what there is to do', icon: 'quest', run: () => errands(n) });
    if (j?.great && j.nation === n && day() - (v.council[v.job]?.day ?? -999) >= C.council) list.unshift({ label: 'Take your chair at the head of the table', icon: j.icon, hint: 'They are waiting for you', star: true, run: () => council(n) });
    if (j?.nation === n) { const p = payDue(); if (p) list.push({ label: 'Draw your pay', icon: 'coin', hint: `${p} crowns`, run() { v.paid = day(); G.addGold(p); talk(n, 'You sign in three places. The clerk seems to be sorry about each of the coins.', [again(n)], [`+${p} crowns`]); } }); }
    if (N.offices.some((id) => v.job !== id && t.n >= (P[id].great ? C.showGreat : C.show))) list.push({ label: 'Ask for an office', icon: 'fame', run: () => offices(n) });
    if (N.seat.port !== 'london') list.push({ label: 'Take up another profession', icon: 'quill', run: () => G.emit('open', { sheet: 'careers' }) });
    talk(n, first ? N.first : pick(G.rng, N.again), [...list, shut]);
  };
  function errands(n) {
    const v = V(); talk(n, 'Three papers are pushed over to you. One may be picked up.', [...offers(n).map((o) => ({ label: ask(o), icon: ICON[o.kind], hint: `${o.gold} crowns`, run() {
      const e = v.errand[n] = { ...o, from: day() }; delete v.offers[n]; if (e.kind === 'letter' && !far(e.to) && !S().quests.tracked) G.track(`port:${e.to}`); G.autosave();
      talk(n, { charts: '"True ones", you are told. "We have plenty of the other kind."', letter: 'It is heavier than it looks. The seal has a lion on it, or a dog.', goods: '"Nobody need know what it is for", you are told. You had not asked.', hunt: '"We should prefer not to hear how."' }[e.kind], [again(n)]); } })), { ...again(n), label: 'Not now', quiet: true }]);
  }
  function finish(n, e) {
    const v = V(); if (e.kind === 'goods') G.takeCargo(e.good, e.n); delete v.errand[n]; delete v.offers[n]; G.addTrust(n, e.trust); const got = G.applyGain({ gold: e.gold, fame: 6 + (e.trust > 7 ? 4 : 0), xp: [PAID[e.kind], 60 + e.trust * 8] }); G.log(`An errand for ${NATIONS[n].name}: ${low(ask(e))}.`); v.done = (v.done || 0) + 1; G.autosave();
    talk(n, { charts: 'The pages are laid out on the floor, side by side. For a moment somebody very important is kneeling between them, and has forgotten you.', letter: '"And did anybody open it?" There is a pause. "They usually do."', goods: 'It is counted, and then smelled, and then it is gone through a side door. Nobody has said thank you, but you have been given a chair with arms.', hunt: 'You begin to tell the story. You are given a glass of wine, so that you may tell it better.' }[e.kind], [again(n)], got);
  }
  const RATE = (id) => (P[id].great ? C.pay.great : C.pay.office), payDue = () => Math.round(Math.min(C.pay.most, day() - V().paid) / 30 * RATE(V().job) / 5) * 5;
  function offices(n) {
    const v = V(), t = G.trust(n).n, list = NATIONS[n].offices.filter((id) => v.job !== id && t >= (P[id].great ? C.showGreat : C.show));
    talk(n, list.length > 1 ? 'There are two chairs in the corner. One of them has arms, and a cover against the dust.' : 'A paper is taken out of a drawer. Your name has not been filled in.', [...list.map((id) => { const x = nodeOf(id), miss = x.needs.find((q) => !q.ok); return { label: x.name, icon: x.icon, hint: miss ? miss.text : x.text, disabled: x.status !== 'ready', run: () => appoint(n, id) }; }), { ...again(n), label: 'Think it over', quiet: true }]);
  }
  function appoint(n, id) {
    const p = P[id], was = P[V().job], other = was?.nation && was.nation !== n ? NATIONS[was.nation].name : null, foes = NATIONS[n].rivals.map((r) => NATIONS[r].name.replace(/^The /, 'the '));
    talk(n, `${p.text} ${foes.length ? `In ${foes.join(' and ').replace(/^(.*) and (.*) and/, '$1, $2 and')} it will be read out loud.` : ''}`.trim(), [{ label: 'Sign', icon: 'quill', hint: other ? `You leave the service of ${other}` : null, run() { const r = G.takeJob(id); if (!r.ok) return G.openSeat(n); G.addFame(p.great ? 60 : 15); G.sfx('fanfare');
      const st = stationsOf(id); G.panel({ type: 'event', icon: p.icon, theme: 'court', title: p.name, text: `You sign. Sand is thrown over your name, and blown off again, and there you are. Your orders are on a separate sheet, and name three towns: ${st.map((x) => x.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, rewards: [`Fame +${p.great ? 60 : 15}`], good: true, outcome: true, choices: [again(n)] }); } }, { ...again(n), label: 'Not today', quiet: true }]);
  }

  // ---- stations, on the quays of far towns ---------------------------------------------------------------------
  const stationsOf = (id) => (STATIONS[id] || []).map(([town, title]) => ({ town, name: townOf[town].name, title, done: V().stations[`${id}:${town}`] != null }));
  const place = (port) => { const id = V().job, x = STATIONS[id]?.find(([town]) => town === port); return x && V().stations[`${id}:${port}`] == null ? { id, x, key: `${id}:${port}` } : null; };
  /** What the captain can do behind this door on account of a profession: choices for the house. */
  G.serviceChoices = (port, house) => {
    const out = [], n = G.seatAt(port, house), T = townOf[port], quay = T?.houses[house]?.kind === 'quay', at = quay && place(port);
    if (at) { const wait = day() - (V().tried[at.key] ?? -99) < C.retry; out.push({ label: at.x[1], icon: P[at.id].icon, star: true, hint: wait ? 'Not yet. Let them forget it first' : P[at.id].name, disabled: wait, run: () => station(at, house) }); }
    if (n && (port !== 'london')) out.push({ label: `Ask to see ${low(personOf(n).name)}`, icon: 'flag', hint: `For ${NATIONS[n].of}`, run: () => G.openSeat(n) });
    return out;
  };
  function station({ id, x, key }, house) {
    const [town, title, text, ways] = x, T = townOf[town], p = P[id];
    G.panel({ type: 'event', icon: p.icon, theme: T.theme, title, text, choices: [...ways.map((q) => ({ label: q.label, icon: q.icon, lean: q.lean, check: G.odds(q.check), run() { if (q.lean) G.lean(q.lean); G.attempt({ title: q.label, icon: q.icon, check: q.check, settle: (r) => {
      day2(); if (!r.ok) { V().tried[key] = day(); return { text: q.lose, then: () => G.openBuilding(house) }; }
      V().stations[key] = Math.floor(day()); G.addTrust(p.nation, C.station.trust); G.log(`${title}, in ${T.name}.`, p.icon); const got = G.applyGain({ gold: C.station.gold * (p.great ? 2 : 1), fame: C.station.fame, xp: [p.branch, C.station.xp * (p.great ? 2 : 1)] });
      G.autosave(); return { text: q.win, rewards: got, then: () => { if (stationsOf(id).every((o) => o.done) && V().crowned[id] == null) crown(id, () => G.openBuilding(house)); else G.openBuilding(house); } }; } }); } })), { label: 'Another day', cancel: true, quiet: true, run: () => G.openBuilding(house) }] });
  }
  const day2 = () => { S().day += 0.5; };
  function crown(id, then) {
    const p = P[id], [title, text, line] = DONE[id]; V().crowned[id] = Math.floor(day()); G.log(line, p.icon); G.addTrust(p.nation, C.crown.trust); const got = G.applyGain({ gold: C.crown.gold * (p.great ? 2 : 1), fame: C.crown.fame * (p.great ? 2 : 1), fortune: 1 }); G.sfx('fanfare'); G.autosave();
    G.panel({ type: 'event', icon: p.icon, theme: 'court', title, text, rewards: got, good: true, outcome: true, choices: [{ label: 'Go on', cancel: true, run: then }] });
  }

  // ---- the council of the highest offices --------------------------------------------------------------------------
  function council(n) {
    const v = V(), id = v.job, c = (v.council[id] ||= { n: 0, day: -999 }), q = COUNCIL[id][c.n % COUNCIL[id].length], held = stationsOf(id).filter((x) => x.done).length;
    G.panel({ type: 'event', icon: P[id].icon, theme: 'court', title: q.title, text: q.text, choices: q.ways.map((o) => ({ label: o.label, icon: o.icon, lean: o.lean, run() {
      c.n++; c.day = day(); if (o.lean) G.lean(o.lean); if (o.trust) G.addTrust(n, o.trust); const gold = (o.gain.gold || 0) + o.share * (held + (G.company?.()?.rank || 0)), got = G.applyGain({ ...o.gain, gold }); G.autosave();
      G.panel({ type: 'event', icon: o.icon, theme: 'court', title: q.title, text: o.after, rewards: got, good: true, outcome: true, choices: [again(n)] }); } })) });
  }
}
