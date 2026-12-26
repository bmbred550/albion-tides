/**
 * Tavern girls: getting to know them, what they tell and give, the wedding, and the children. Who they are: data/hearts.js. Numbers: TUNE.hearts. No DOM.
 * state.hearts = { warm: { id: 0-100 }, met: { id: day }, talks: { id: talks had }, sat: { id: day of the last talk }, gave: { id: day of the last gift },
 *   last: { id: the last good given }, told: { id: [finds] }, tale: { id: day of the last story }, news: { id: day }, page: { id: day }, keep: { id: day }, wish: { id: 'asked' | 'done' },
 *   wed: null | { id, day, next: the day on which the next year of the marriage is over }, was: [{ id, from, to }] marriages that death ended, cradle: null | { day, girl, seed } a birth not yet told }
 * The wife and the children themselves are members of the party (party.js), with bond 'wife' or 'child'. Everything else about them is there.
 */
import { GIRLS, girlById, girlIn, KEPT, STEPS, EVENINGS } from './data/hearts.js';
import { GOODS } from './data/goods.js';
import { TUNE } from './data/tuning.js';
import { entryById } from './discoveries.js';
import { seekById } from './data/seeks.js';
import { harbourById } from '../core/geo.js';
import { dateOf } from './calendar.js';
import { clamp, num, pick } from './util.js';

const DAYS = ['warm', 'met', 'talks', 'sat', 'gave', 'tale', 'news', 'page', 'keep'];
export const freshHearts = () => ({ warm: {}, met: {}, talks: {}, sat: {}, gave: {}, last: {}, told: {}, tale: {}, news: {}, page: {}, keep: {}, wish: {}, wed: null, was: [], cradle: null });
export function repairHearts(s) {
  const H = s.hearts; for (const k of DAYS) for (const id of Object.keys(H[k])) if (!girlById[id] || !Number.isFinite(H[k][id])) delete H[k][id];
  for (const id of Object.keys(H.warm)) H.warm[id] = clamp(H.warm[id], 0, 100);
  for (const id of Object.keys(H.last)) if (!girlById[id] || !GOODS[H.last[id]]) delete H.last[id];
  for (const id of Object.keys(H.told)) if (!girlById[id] || !Array.isArray(H.told[id])) delete H.told[id];
  for (const id of Object.keys(H.wish)) if (!girlById[id] || !['asked', 'done'].includes(H.wish[id])) delete H.wish[id];
  if (H.wed && (!girlById[H.wed.id] || !Number.isFinite(H.wed.day))) H.wed = null; if (H.wed) H.wed.next = num(H.wed.next, H.wed.day + 365);
  H.was = H.was.filter((x) => girlById[x?.id]); if (H.cradle && !Number.isFinite(H.cradle.day)) H.cradle = null;
}

export function installHearts(G) {
  G.public.push('girlDoor', 'hearts');
  const S = () => G.state, H = () => S().hearts, N = TUNE.hearts, warm = (id) => H().warm[id] || 0, first = (g) => g.first;
  const wife = () => (H().wed ? girlById[H().wed.id] : null), isWife = (g) => wife() === g, full = (v) => N.at.filter((n) => v >= n).length;
  /** Hearts, 0 to 5. Nobody gets past the third while the captain is married to somebody else. */
  const hearts = (id) => full(warm(id)), most = (g) => (wife() && !isWife(g) ? N.at[3] - 1 : H().wish[g.id] === 'done' ? 100 : N.at[4] - 1);
  const add = (g, n) => { const was = warm(g.id), cap = most(g); if (n > 0 && was >= cap) return 0; H().warm[g.id] = clamp(was + n, 0, Math.max(was, cap)); return H().warm[g.id] - was; };
  /** How much a find that only she talks about is known: ordinary talk in taverns leaves it out (see G.rumour in town.js). */
  G.keptBy = (find) => (KEPT[find] && !H().page[KEPT[find]] && !S().party.people?.[KEPT[find]] ? girlById[KEPT[find]] : null);

  const say = (g, text, choices, rewards, o = {}) => G.panel({ type: 'talk', person: g, hearts: isWife(g) ? 5 : hearts(g.id), text, rewards, choices, ...o });
  const on = (g, label = 'Go on') => ({ label, cancel: true, run: () => talk(g) }), bye = () => ({ label: 'Until next time', cancel: true, quiet: true, run() {} });
  const here = (g) => S().mode === 'city' && G.port() === g.town, aboard = (g) => isWife(g) || H().was.some((x) => x.id === g.id) || !!S().party.people?.[g.id];   // also whoever an earlier captain of this ship had married
  const ago = (map, id) => S().day - (map[id] ?? -999), temper = (g) => { const t = Object.values(S().captain.traits); return t.includes(g.temper) ? 1 : t.includes(N.against[g.temper]) ? -1 : 0; };
  const told = (g, n) => (n > 0 ? [`${first(g)} likes that`] : n < 0 ? [`${first(g)} looks away`] : []);

  /** For the door of an inn: a choice, as G.taleOffer gives it. */
  G.girlDoor = (house) => { const g = girlIn(G.port()); if (!g || g.house !== house || !here(g) || aboard(g) || S().story.step < N.step || S().life.dying) return null; const met = H().met[g.id] != null; return { id: g.id, person: g, name: g.name, role: g.role, title: met ? `Sit down with ${first(g)}` : 'Somebody behind the bar has looked up', hint: met ? STEPS[hearts(g.id)] : g.role, met, hearts: hearts(g.id), run: () => talk(g) }; };

  G.girlChoice = (house) => { const d = G.girlDoor(house); return d ? [{ label: d.title, icon: 'heart', hint: d.hint, star: !d.met, run: d.run }] : []; };

  function talk(g) {
    const h = H(); if (h.met[g.id] == null) { h.met[g.id] = Math.floor(S().day); add(g, N.meet); G.autosave(); return say(g, g.meet, menu(g)); }
    if (h.wish[g.id] === 'asked' && fulfilled(g)) return thank(g);
    say(g, ago(h.sat, g.id) < N.again ? g.idle : g.again[(h.talks[g.id] || 0) % g.again.length], menu(g));
  }
  function menu(g) {
    const h = H(), n = hearts(g.id), out = [], tale = story(g), give = ago(h.gave, g.id) >= N.gift ? presents(g) : [];
    if (h.wish[g.id] === 'done' && !wife()) out.push({ label: 'Ask her to marry you', icon: 'heart', star: true, run: () => ask(g) });
    if (ago(h.sat, g.id) >= N.again) out.push({ label: 'Stay and talk', icon: 'cup', run: () => chat(g) });
    if (give.length) out.push({ label: 'Give her something', icon: 'gift', run: () => gifts(g, give) });
    if (tale) out.push({ label: `Tell her about ${G.nameOf(tale).replace(/^(The|A|An) /, (m) => m.toLowerCase())}`, icon: 'book', check: G.odds(telling(g)), run: () => tell(g, tale) });
    if (n >= 1 && ago(h.news, g.id) >= N.news) out.push({ label: 'What have you heard?', icon: 'spyglass', run: () => news(g) });
    if (n >= 2 && h.page[g.id] == null) out.push({ label: 'She has something to tell you', icon: 'letter', star: true, run: () => page(g) });
    if (n >= 3 && h.keep[g.id] == null) out.push({ label: 'She has something for you', icon: 'gift', star: true, run: () => keepsake(g) });
    if (n >= 4 && !wife() && !h.wish[g.id]) out.push({ label: 'Ask what she would like most of all', icon: 'heart', star: true, run() { h.wish[g.id] = 'asked'; G.log(`${g.name} has a wish.`); G.autosave(); if (fulfilled(g)) return say(g, g.wish.ask, [{ label: 'I have that with me', cancel: true, run: () => thank(g) }]); say(g, g.wish.ask, [on(g, 'I shall see what I can do')]); } });
    else if (h.wish[g.id] === 'asked') out.push({ label: 'About your wish', icon: 'heart', run: () => say(g, `${g.wish.wait} ... ${g.wish.ask}`, [on(g)]) });
    return [...out, bye()];
  }

  // ---- an evening -------------------------------------------------------------------------------
  function chat(g) {
    const h = H(), n = h.talks[g.id] || 0, t = g.talks[n % g.talks.length], old = n >= g.talks.length; h.sat[g.id] = S().day; h.talks[g.id] = n + 1; if (g.speech) G.practise(g.speech);
    // Nobody asks the same thing twice: once the three talks have been had, it is simply an evening.
    if (old) { const got = add(g, N.evening + temper(g)); G.calm(1); G.autosave(); return say(g, EVENINGS[n % EVENINGS.length].replace(/\{n\}/g, first(g)), [on(g)], [...told(g, got), 'You are easier in your mind'], { narrated: true }); }
    say(g, t.ask, t.answers.map((a) => ({ label: a.label, run() { const got = add(g, N.talk[a.n] + (a.n ? temper(g) : 0)); G.autosave(); say(g, a.reply, [on(g)], told(g, got)); } })));
  }
  /** What there is in the hold that one could give to anybody: one cask, bale or box of it. */
  const worth = (g, id) => (g.loves.includes(id) ? 2 : g.likes.includes(id) ? 1 : 0), fine = (id) => GOODS[id].base >= N.fine;
  const presents = (g) => S().ship.cargo.filter((c) => c.qty > 0 && (fine(c.id) || worth(g, c.id))).map((c) => c.id).sort((a, b) => GOODS[b].base - GOODS[a].base).slice(0, 6);
  function gifts(g, list) {
    say(g, 'For me?', [...list.map((id) => ({ label: GOODS[id].name, icon: 'gift', hint: `You have ${G.have(id)}`, run() {
      if (!G.takeCargo(id, 1)) return talk(g); const h = H(), w = worth(g, id), again = h.last[g.id] === id; h.gave[g.id] = S().day; h.last[g.id] = id; const got = add(g, Math.round(N.give[w] * (again ? 0.5 : 1))); G.autosave(); say(g, [g.gift.dull, g.gift.like, g.gift.love][w], [on(g)], [`-1 ${GOODS[id].name}`, ...told(g, got)]); } })), { label: 'Perhaps another time', cancel: true, quiet: true, run: () => talk(g) }]);
  }
  const telling = (g) => ({ skill: 'tongue', speech: g.speech, dc: N.dc, ashore: true });
  /** The best thing that the captain has seen and that she has not heard about: one a visit. */
  const story = (g) => (ago(H().tale, g.id) < N.gift ? null : best(H().told[g.id] || []));
  const best = (had) => G.rutter().filter((e) => e.status === 'found' && e.stars >= 2 && G.tierOf(e.id) >= 1 && !had.includes(e.id)).sort((a, b) => b.stars - a.stars)[0]?.id || null;
  function tell(g, id) {
    const e = entryById[id], c = telling(g); (H().told[g.id] ||= []).push(id); H().tale[g.id] = S().day;
    G.attempt({ title: `A story for ${first(g)}`, icon: 'book', check: c, settle: (r) => { const got = add(g, r.ok ? N.story + e.stars + (r.crit ? 2 : 0) : 1); G.autosave(); return { text: r.ok ? g.story : 'You lose the thread somewhere between the storm and the whale. She fills your cup, and is kind about it.', rewards: told(g, got), label: 'Go on', then: () => talk(g) }; } });
  }

  // ---- what a friend is good for ---------------------------------------------------------------------
  /** A line for a letter in the captain's pocket, else something about the sealed pages, else what everybody says. */
  function news(g) {
    const h = H(); h.news[g.id] = S().day; const q = S().quests.active.find((x) => x.type === 'seek' && !x.ready && !seekById[x.seek]?.tale && x.hints < 3 && !G.isFound(seekById[x.seek].find));
    let text, rewards; if (q) { text = `You left your letter on the table, and I have read it. I read everything. I think it means this: ${seekById[q.seek].hints[q.hints++]}`; rewards = [`A new line in "${q.title}"`]; }
    else { const c = hearts(g.id) >= 2 && G.secretClue(); if (c) { text = `One of them was talking in his sleep, over there. ${c.replace(/^Clue: /, '')}`; rewards = ['A clue in your Rutter']; } else text = G.rumour(); }
    G.sfx('page'); G.autosave(); say(g, text, [on(g)], rewards);
  }
  function page(g) {
    const h = H(), id = g.page.find; h.page[g.id] = Math.floor(S().day); const known = G.isFound(id), open = !known && G.openArea(id, 'friend'); if (S().areas[id]) G.track(`area:${id}`);
    G.log(`${g.name} told you something that she tells nobody.`); G.sfx('page'); G.autosave(); say(g, g.page.text, [on(g, known ? 'I have been there' : 'I shall go and see')], known ? told(g, add(g, N.story)) : open || S().areas[id] ? ['Water to search on your chart'] : []);
  }
  function keepsake(g) { const h = H(); h.keep[g.id] = Math.floor(S().day); const r = G.addFortune(1) ? ['Fortune +1'] : []; G.calm(3); G.log(`A keepsake from ${g.name}: ${g.keep.name.replace(/^(The|A|An) /, (m) => m.toLowerCase())}.`, 'heart'); G.sfx('bell'); G.autosave(); say(g, `${g.keep.name}. ${g.keep.text}`, [on(g, 'Put it in your pocket')], [...r, 'You are easier in your mind'], { narrated: true }); }
  const fulfilled = (g) => (g.wish.good ? G.have(g.wish.good) > 0 : G.isFound(g.wish.find) && G.tierOf(g.wish.find) >= 1);
  function thank(g) {
    const h = H(), r = []; if (g.wish.good) { if (!G.takeCargo(g.wish.good, 1)) return talk(g); r.push(`-1 ${GOODS[g.wish.good].name}`); } h.wish[g.id] = 'done'; h.warm[g.id] = 100; G.log(`Did what ${g.name} had wished for.`, 'heart'); G.sfx('fanfare'); G.autosave(); say(g, g.wish.done, [on(g)], r);
  }

  // ---- the wedding --------------------------------------------------------------------------------------
  G.wifeOf = wife;
  function ask(g) {
    const why = S().player.gold < N.ring ? `A ring costs ${N.ring} crowns` : G.roomForWife();
    say(g, 'You were going to say something. You have been going to say it since you sat down.', [{ label: 'Will you marry me?', icon: 'heart', star: true, hint: why || `A ring for ${N.ring} crowns, and a place in your party`, disabled: !!why, run: () => say(g, g.yes, [{ label: 'Then let us find a priest', cancel: true, run: () => wedding(g) }]) }, on(g, 'It was nothing')]);
  }
  function wedding(g) {
    const s = S(), h = H(); if (wife() || s.player.gold < N.ring || G.roomForWife()) return talk(g); G.addGold(-N.ring); s.day += N.feast; G.live({ sea: false, quiet: true }); s.flags.freshDay = s.day;
    h.wed = { id: g.id, day: Math.floor(s.day), next: Math.floor(s.day) + 365 }; h.warm[g.id] = 100; G.addMorale(25); G.calm(3); G.addFortune(1); G.weds(g); G.log(`Married ${g.name}.`, 'heart'); G.sfx('fanfare');
    G.panel({ type: 'event', icon: 'heart', pic: `wedding-${g.id}`, theme: 'nave', title: `${s.player.name} and ${g.name}`, text: g.wed.replace(/^They are/, 'You are').replace(/\bthe captain's\b/, 'your'), rewards: [`-${N.ring} crowns`, `${first(g)} comes aboard`, 'Morale +25'], good: true, outcome: true, choices: [{ label: 'Go home, which is the ship', cancel: true, run() {} }] }); G.flushEdge(); G.autosave();
  }

  /** For the journal: everybody whom the captain has met. */
  G.hearts = () => GIRLS.filter((g) => H().met[g.id] != null).map((g) => ({ ...g, where: harbourById[g.town].short || harbourById[g.town].name, hearts: isWife(g) ? 5 : hearts(g.id), wife: isWife(g), gone: H().was.some((x) => x.id === g.id), word: isWife(g) ? `Married to you since ${dateOf(H().wed.day).year}` : STEPS[hearts(g.id)], keep: H().keep[g.id] != null ? g.keep.name : null, wish: H().wish[g.id] === 'asked' ? g.wish.ask : null }));
}
