/** Persistent background society. No DOM, renderer, external service or captain RNG.
 * A town's cohort is a playable sample, NOT its historical population. All units are
 * abstract; food and wages are deliberately separate from the existing player market.
 */
import { dateOf, MONTHS } from './calendar.js';
const VERSION = 1, DAYS = 365, NEWS_LIMIT = 24;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const JOBS = ['baker', 'fishmonger', 'dockhand', 'weaver', 'carpenter', 'merchant', 'labourer'];
const WAGE = { baker: 7, fishmonger: 6, dockhand: 6, weaver: 6, carpenter: 7, merchant: 9, labourer: 5, apprentice: 3, child: 0, retired: 3 };
export const PILOT_TOWNS = {
  london: { name: 'London', target: 40, seed: 15781, women: ['Alice', 'Agnes', 'Margaret', 'Joan', 'Katherine', 'Elizabeth', 'Anne', 'Mary'], men: ['John', 'Thomas', 'William', 'Robert', 'Richard', 'Edward', 'Henry', 'Nicholas'], surnames: ['Browne', 'Smith', 'Taylor', 'Webb', 'Cooper', 'Barker', 'Clarke', 'Fletcher'], work: { baker: 'market', fishmonger: 'market', dockhand: 'harbour', weaver: 'tailor', carpenter: 'shipyard', merchant: 'merchants', labourer: 'harbour' }, market: 'market', inn: 'tavern' },
  amsterdam: { name: 'Amsterdam', target: 40, seed: 15882, women: ['Aeltgen', 'Anna', 'Griet', 'Lijsbeth', 'Maritgen', 'Neeltje', 'Trijntje', 'Willemken'], men: ['Jan', 'Pieter', 'Hendrick', 'Cornelis', 'Willem', 'Dirck', 'Jacob', 'Gerrit'], surnames: ['de Vries', 'Bakker', 'Smit', 'Visser', 'de Jong', 'van Dijk', 'Mulder', 'van der Meer'], work: { baker: 'waag', fishmonger: 'waag', dockhand: 'kade', weaver: 'waag', carpenter: 'werf', merchant: 'kaart', labourer: 'kade' }, market: 'waag', inn: 'herberg' },
};
function roll(t) {
  let n = t.rng = (t.rng + 0x6d2b79f5) >>> 0;
  n = Math.imul(n ^ n >>> 15, n | 1);
  n ^= n + Math.imul(n ^ n >>> 7, n | 61);
  return ((n ^ n >>> 14) >>> 0) / 4294967296;
}
const pick = (t, a) => a[Math.floor(roll(t) * a.length)];
const age = (p, day) => Math.floor((day - p.born) / DAYS);
const format = (p) => p.name;
function event(t, day, kind, text) {
  t.news.unshift({ day, kind, text });
  if (t.news.length > NEWS_LIMIT) t.news.length = NEWS_LIMIT;
  t.totals[kind] = (t.totals[kind] || 0) + 1;
}
function citizen(t, def, day, years, sex = roll(t) < .5 ? 'f' : 'm', household = null, parents = []) {
  const id = t.id + ':' + t.serial++;
  return { id, name: pick(t, sex === 'f' ? def.women : def.men) + ' ' + pick(t, def.surnames),
    sex, born: day - years * DAYS - (years ? Math.floor(roll(t) * DAYS) : 0), household: household || id + ':home',
    parents, partner: null, friend: null, job: years < 12 ? 'child' : years < 18 ? 'apprentice' : years >= 65 ? 'retired' : pick(t, JOBS),
    money: years < 12 ? 0 : 12 + Math.floor(roll(t) * 80), health: 85 + Math.floor(roll(t) * 16), nextBirth: day + 365, goal: 'make a living' };
}
function freshTown(id, def, day) {
  const t = { id, rng: def.seed, serial: 1, citizens: [], stock: def.target * 12, price: 3, shortage: false, news: [], totals: {} };
  for (let i = 0; i < def.target; i++) {
    const years = i < 20 ? 22 + Math.floor(roll(t) * 24) : 5 + Math.floor(roll(t) * 62);
    const p = citizen(t, def, day, years, i % 2 ? 'm' : 'f');
    if (i < 20 && i % 2) {
      const q = t.citizens[i - 1]; p.household = q.household; p.partner = q.id; q.partner = p.id;
    }
    if (years < 18 && i >= 20) {
      const q = t.citizens.filter(q => q.partner && q.sex === 'f' && age(q, day) >= years + 18);
      if (q.length) { const mother = pick(t, q), father = t.citizens.find(q => q.id === mother.partner); if (father && age(father, day) >= years + 18) { p.household = mother.household; p.parents = [mother.id, father.id]; p.name = p.name.split(' ')[0] + ' ' + father.name.split(' ').slice(1).join(' '); } }
    }
    t.citizens.push(p);
  }
  for (let i = 0; i < t.citizens.length; i++) t.citizens[i].friend = t.citizens[(i + 2) % t.citizens.length].id;
  return t;
}
export function freshSociety(day = 0, configs = PILOT_TOWNS) {
  day = Number.isFinite(day) ? Math.floor(day) : 0;
  return { version: VERSION, day, towns: Object.fromEntries(Object.entries(configs).map(([id, def]) => [id, freshTown(id, def, day)])) };
}
function aDay(t, def, day) {
  const people = t.citizens, target = def.target;
  // Market receives grain/fish from the represented hinterland. A seasonal lean
  // period and rare supply shocks affect reserves, not the player's cargo prices.
  const demand = people.length, seasonal = .12 * Math.cos((day - 160) / DAYS * Math.PI * 2);
  const delivery = Math.max(0, Math.round(target * (1.08 + seasonal + (roll(t) - .5) * .7) + (roll(t) < .012 ? -target : 0)));
  t.stock = Math.min(target * 25, t.stock + delivery);
  t.price = clamp(Math.round(3 + (1 - t.stock / (target * 8)) * 2), 2, 7);
  const scarce = t.stock < demand * 2;
  if (scarce !== t.shortage) event(t, day, 'market', scarce ? 'Bread and fish are dear; supplies are running low.' : 'The storehouses have filled again, and food is cheaper.');
  t.shortage = scarce;
  const dead = new Set(), byId = new Map(people.map(p => [p.id, p]));
  // Rotate the buying order, so the same person is not always last on a bad day.
  const offset = people.length ? day % people.length : 0;
  for (let i = 0; i < people.length; i++) {
    const p = people[(i + offset + people.length) % people.length], years = age(p, day);
    const oldJob = p.job;
    if (years >= 65) p.job = 'retired';
    else if (years >= 18 && ['child', 'apprentice'].includes(p.job)) p.job = pick(t, JOBS);
    else if (years >= 12 && p.job === 'child') p.job = 'apprentice';
    else if (years >= 18 && years < 65 && roll(t) < .00045) p.job = pick(t, JOBS);
    if (oldJob !== p.job && JOBS.includes(p.job)) event(t, day, 'work', format(p) + ' has taken work as a ' + p.job + '.');
    p.money = Math.min(500, p.money + (WAGE[p.job] || 0));
    const partner = byId.get(p.partner), parent = p.parents.map(id => byId.get(id)).find(q => q && q.money >= t.price + 2);
    const payer = p.money >= t.price ? p : partner?.money >= t.price + 2 ? partner : parent;
    const fed = t.stock > 0 && (payer || p.job === 'child' || roll(t) < .6);
    if (fed) { t.stock--; if (payer) payer.money -= t.price; p.health = Math.min(100, p.health + .6); }
    else p.health = Math.max(0, p.health - 2);
    // Rent, fuel and tools are an outside expense; money is neither player
    // gold nor a closed monetary economy.
    p.money = Math.max(0, p.money - (p.job === 'child' ? 0 : 2));
    if (roll(t) < .003) p.health = Math.max(0, p.health - 8 - roll(t) * 18);
    p.goal = p.health < 65 ? 'recover' : p.money < 12 ? 'find enough food' : p.job === 'child' ? 'grow up' : !p.partner && years >= 18 && years < 45 ? 'settle down' : 'make a living';
    const hazard = (years < 5 ? .018 : years < 45 ? .005 : years < 65 ? .016 : years < 80 ? .07 : .24) / DAYS;
    if (p.health <= 0 || years >= 100 || roll(t) < hazard) { dead.add(p.id); event(t, day, 'death', format(p) + ' has died. The neighbours mourn.'); }
  }
  t.citizens = people.filter(p => !dead.has(p.id));
  for (const p of t.citizens) { if (dead.has(p.partner)) p.partner = null; if (dead.has(p.friend)) p.friend = null; }
  // Encounter and marriage once a week; no matches within a household or between siblings.
  if (day % 7 === 0) {
    const single = t.citizens.filter(p => !p.partner && age(p, day) >= 18 && age(p, day) < 52);
    if (single.length > 1 && roll(t) < .24) {
      const p = pick(t, single), choices = single.filter(q => q !== p && q.sex !== p.sex && q.household !== p.household && !p.parents.includes(q.id) && !q.parents.includes(p.id) && !p.parents.some(id => q.parents.includes(id)));
      if (choices.length) { const q = pick(t, choices); p.partner = q.id; q.partner = p.id; p.household = q.household; p.nextBirth = q.nextBirth = day + 280; event(t, day, 'marriage', format(p) + ' and ' + format(q) + ' have married.'); }
    }
    const p = pick(t, t.citizens);
    if (p) { const q = pick(t, t.citizens); if (q && q !== p && !p.friend) p.friend = q.id; }
  }
  const surviving = new Map(t.citizens.map(p => [p.id, p]));
  for (const p of [...t.citizens]) {
    if (t.citizens.length >= target * 1.5) break;
    const q = surviving.get(p.partner), years = age(p, day);
    if (p.sex === 'f' && q && years >= 18 && years < 43 && p.health > 65 && q.health > 65 && p.nextBirth <= day && roll(t) < .0012 * clamp((target * 1.5 - t.citizens.length) / target, .1, 1)) {
      p.nextBirth = day + 730;
      const child = citizen(t, def, day, 0, undefined, p.household, [p.id, q.id]);
      child.name = child.name.split(' ')[0] + ' ' + q.name.split(' ').slice(1).join(' ');
      t.citizens.push(child); event(t, day, 'birth', 'A child named ' + child.name + ' has been born to ' + p.name + ' and ' + q.name + '.');
    }
  }
  // This cohort represents an open port. Immigration replenishes thinning
  // cohorts; a ceiling is an intentional sampling policy, not a city census.
  if (t.citizens.length < target * .8 && day % 14 === 0) {
    const p = citizen(t, def, day, 18 + Math.floor(roll(t) * 30));
    t.citizens.push(p); event(t, day, 'arrival', format(p) + ', a ' + p.job + ', has come to settle in town.');
  }
  if (t.citizens.length > target * 1.35 && day % 28 === 0) {
    const candidates = t.citizens.filter(p => !p.partner && age(p, day) >= 18 && age(p, day) < 45 && !t.citizens.some(q => q.parents.includes(p.id) && age(q, day) < 18));
    if (candidates.length) { const p = pick(t, candidates); t.citizens = t.citizens.filter(q => q !== p); for (const q of t.citizens) if (q.friend === p.id) q.friend = null; event(t, day, 'departure', format(p) + ' has left to seek work elsewhere.'); }
  }
}
/** Inclusive catch-up; never replay elapsed days. The optional budget bounds a
 * single runtime call after a very long time skip. Persist the cursor and RNG. */
export function advanceSociety(society, to, configs = PILOT_TOWNS, budget = Infinity) {
  if (!Number.isFinite(to)) return 0;
  const end = Math.min(Math.floor(to), society.day + budget); let steps = 0;
  for (; society.day < end; steps++) { society.day++; for (const [id, def] of Object.entries(configs)) if (society.towns[id]) aDay(society.towns[id], def, society.day); }
  return steps;
}
export function repairSociety(raw, day, configs = PILOT_TOWNS) {
  const fallback = freshSociety(day, configs);
  if (raw?.version !== VERSION || !Number.isSafeInteger(raw.day) || raw.day > Math.floor(day) || !raw.towns || typeof raw.towns !== 'object') return fallback;
  for (const [id, def] of Object.entries(configs)) {
    const t = raw.towns[id]; if (!t || t.id !== id || !Number.isSafeInteger(t.serial) || t.serial < 1 || !Number.isInteger(t.rng) || t.rng < 0 || t.rng > 0xffffffff ||
      !Number.isFinite(t.stock) || t.stock < 0 || !Number.isFinite(t.price) || typeof t.shortage !== 'boolean' || !Array.isArray(t.citizens) || t.citizens.length > def.target * 2 ||
      !Array.isArray(t.news) || t.news.length > NEWS_LIMIT || !t.totals || typeof t.totals !== 'object' ||
      t.news.some(n => !Number.isSafeInteger(n?.day) || typeof n.text !== 'string' || typeof n.kind !== 'string') ||
      Object.values(t.totals).some(v => !Number.isSafeInteger(v) || v < 0)) return fallback;
    const ids = new Set();
    for (const p of t.citizens) {
      if (!p || typeof p.id !== 'string' || !p.id.startsWith(id + ':') || !Number.isSafeInteger(Number(p.id.split(':').at(-1))) || Number(p.id.split(':').at(-1)) >= t.serial || ids.has(p.id) || typeof p.name !== 'string' || !['m','f'].includes(p.sex) || !Number.isSafeInteger(p.born) || p.born > raw.day ||
        typeof p.household !== 'string' || !Array.isArray(p.parents) || p.parents.some(x => typeof x !== 'string') || !Object.hasOwn(WAGE, p.job) ||
        !Number.isFinite(p.money) || p.money < 0 || !Number.isFinite(p.health) || p.health < 0 || p.health > 100 || !Number.isSafeInteger(p.nextBirth) || typeof p.goal !== 'string' || !(p.partner === null || typeof p.partner === 'string') || !(p.friend === null || typeof p.friend === 'string')) return fallback;
      ids.add(p.id);
    }
    const byId = new Map(t.citizens.map(p => [p.id, p]));
    if (t.citizens.some(p => p.partner && (p.partner === p.id || byId.get(p.partner)?.partner !== p.id) || p.friend && !byId.has(p.friend))) return fallback;
    fallback.towns[id] = t;
  }
  fallback.day = raw.day; return fallback;
}
/** Abstract hourly destination, mapped by the renderer to existing street nodes.
 * Home is a virtual household until plots receive shared stable IDs. */
export function residentRoutine(p, day, def) {
  const hour = ((day % 1) + 1) % 1 * 24, years = age(p, day), n = Number(p.id.split(':').at(-1));
  if (hour < 6 || hour >= 21) return { activity: 'home', place: null };
  if (hour < 8 || hour >= 16 && hour < 18) return { activity: 'shopping', place: def.market };
  if (hour < 16) return years < 12 || p.job === 'retired' || p.health < 65 ? { activity: 'resting', place: null } : { activity: 'working', place: def.work[p.job] || def.market };
  return n % 3 === 0 ? { activity: 'socialising', place: def.inn } : { activity: 'home', place: null };
}
export function installSociety(G) {
  const sync = () => { const s = G.state; if (s) advanceSociety(s.society, s.day, PILOT_TOWNS, 366); };
  G.syncSociety = sync;
  const life = G.live; G.live = (o = {}) => { sync(); return life(o); };
  G.public.push('societyResidents','societyNews','openSocietyNews');
  G.societyResidents = (id = G.port()) => {
    sync(); const t = G.state.society.towns[id], def = PILOT_TOWNS[id], day = Math.min(G.state.society.day, Math.floor(G.state.day)) + ((G.state.day % 1) + 1) % 1;
    return t && def ? t.citizens.map(p => ({ id: p.id, name: p.name, household: p.household, sex: p.sex, age: age(p, day), job: p.job, ...residentRoutine(p, day, def) })) : [];
  };
  G.societyNews = (id = G.port()) => {
    sync(); const t = G.state.society.towns[id]; return t && PILOT_TOWNS[id] ? { name: PILOT_TOWNS[id].name, residents: t.citizens.length, price: t.price, shortage: t.shortage, pendingDays: Math.max(0, Math.floor(G.state.day) - G.state.society.day), events: t.news.slice(0, 6).map(x => ({ ...x })) } : null;
  };
  const talk = G.talkTo;
  G.talkTo = (id) => {
    if (G.state.mode !== 'city' || typeof id !== 'string' || !/^(london|amsterdam):[0-9]+$/.test(id) || !id.startsWith(G.port() + ':')) return talk(id);
    const person = G.societyResidents(G.port()).find(p => p.id === id);
    if (!person) return;
    G.panel({ type: 'event', icon: 'crew', title: person.name, text: 'Local resident, ' + person.age + ' years old. ' + (person.job === 'child' ? 'A child of the neighbourhood.' : 'Occupation: ' + person.job + '.') + ' Currently ' + person.activity + '.', choices: [{ label: 'Good day', cancel: true, run() {} }] });
  };
  G.openSocietyNews = (id = G.port(), back = null) => {
    const n = G.societyNews(id); if (!n) return;
    const words = n.events.map(x => { const d = dateOf(x.day); return d.d + ' ' + MONTHS[d.month] + ' ' + d.year + ': ' + x.text; }).join(' ');
    const backlog = n.pendingDays ? ' News is still catching up after a long time skip.' : '';
    G.panel({ type: 'event', icon: 'book', title: 'News from ' + n.name, text: (words || 'The neighbours have no fresh news yet.') + backlog, rewards: [n.residents + ' tracked residents', n.shortage ? 'Food is scarce' : 'Food supplies are steady'], choices: [{ label: back ? 'Back to the inn' : 'Good day', cancel: true, run: () => back?.() }] });
  };
}
