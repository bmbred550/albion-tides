/**
 * The rules of a place to walk through and solve (data/sites.js). The picture is in js/site/.
 * The state lives in the quest: q.site = { at: node, got: { thing: true }, open: { gate: true }, dial: { thing: value }, rung: [notes], think: { stage: hints given }, bad, done: { stage: true } }.
 * A wonder (a linked find with `site`, data/seas/med-wonders.js) has a place without a letter: its state lives in state.secrets[id].place = { pages, site }, and G.rt.site is 'w:<id>'.
 * Two answers can be right: `other` of the place (for pulls: a list, or { any: [...] } in any order) or of a lever. Both finish the stage; the second one also gives `gift`, and nobody says so.
 * What has just happened is said on the bus as 'site' { what, id, ... } so that the scene can move and sound:
 *   ring { note }, open { gate }, wrong, take, turn { id, value }, wind, clunk { why }, run, done { id: a stage }
 */
import { SITES } from './data/sites.js';
import { TALES } from './data/tales.js';
import { seekById } from './data/seeks.js';
import { relicById } from './data/relics.js';
import { NAMES } from './data/names.js';
import { GIFTS } from './data/gifts.js';
import { clamp } from './util.js';

export function installSite(G) {
  G.public.push('siteView', 'siteMove', 'siteTouch', 'siteDial', 'siteThink', 'siteThinkOdds', 'leaveSite', 'siteOver', 'enterWonder');
  const wonder = (id) => { const x = /^w:/.test(id || '') && relicById[id.slice(2)], q = x?.site && G.state.secrets[x.id]?.place; return q ? { q, def: SITES[x.site], s: q.site, id: x.site, find: x.id, field: NAMES[x.id].field } : null; };
  const cur = () => { const w = wonder(G.rt.site); if (w) return w; const q = G.state.quests.active.find((x) => x.id === G.rt.site), st = q && TALES[seekById[q.seek]?.tale]?.steps[q.step]; return st?.site ? { q, def: SITES[st.site], s: q.site, id: st.site, find: seekById[q.seek].find, field: TALES[seekById[q.seek].tale].field } : null; };
  const say = (what, more) => G.emit('site', { what, ...more });
  const fresh = (def) => ({ at: def.start, got: {}, open: {}, dial: Object.fromEntries(Object.entries(def.things).filter(([, t]) => t.kind === 'dial').map(([k, t]) => [k, t.start])), rung: [], think: {}, bad: 0, done: {} });
  G.enterSite = (id) => { const q = G.state.quests.active.find((x) => x.id === id), st = G.taleStep(id); if (st?.kind !== 'site') return; const def = SITES[st.site], f = fresh(def); q.site = { ...f, ...(q.site || {}) }; if (!def.nodes[q.site.at]) q.site = f; G.rt.site = id; G.emit('site:enter', { id: st.site, quest: id }); };
  /** The place of a wonder. Whoever has been there before finds it as it was at the beginning. */
  G.enterWonder = (id) => {
    const x = relicById[id], def = SITES[x?.site]; if (!def) return; const r = (G.state.secrets[id] ||= { clues: 0 }), old = r.place, f = fresh(def), keep = old?.site && def.nodes[old.site.at] && !old.over;
    r.place = { pages: (old?.pages || []).filter((p) => G.pageDef(p)), site: keep ? { ...f, ...old.site, dial: { ...f.dial, ...old.site.dial } } : f }; G.rt.site = `w:${id}`; G.emit('site:enter', { id: x.site, quest: `w:${id}` });
  };
  G.leaveSite = () => { if (!G.rt.site) return; G.rt.site = null; G.autosave(); G.emit('site:leave', {}); };

  const shut = (def, s, node, to) => { const g = Object.entries(def.gates || {}).find(([k, x]) => k === to && x.from === node && !s.open[k]); return g ? g[1] : null; };
  /** A wheel stays as it is once the lever that asked for it has moved. */
  const solved = (def, s, id) => Object.values(def.things).some((t) => t.solve && s.done[t.solve] && id in (t.answer || def.answer));
  /** Some things are only there when a stage is done. A lever and its wheels are only there until they have done their work. */
  const there = (def, s, id) => { const t = def.things[id]; return (!t.after || s.done[t.after]) && !(t.solve && s.done[t.solve]) && !solved(def, s, id); };
  const st0 = (def, id) => def.stages.find((x) => x.id === id);
  const stage = (def, s) => def.stages.find((x) => !s.done[x.id]) || null;
  /** Everything the scene and the overlay need. */
  G.siteView = () => {
    const c = cur(); if (!c) return null; const { def, s, q } = c, st = stage(def, s);
    return { id: c.id, quest: q.id || G.rt.site, name: def.name, def, at: s.at, exits: def.nodes[s.at].to.map((id) => ({ id, shut: !!shut(def, s, s.at, id) })), things: Object.entries(def.things).filter(([k, t]) => t.near.includes(s.at) && there(def, s, k)).map(([id]) => id), got: { ...s.got }, open: { ...s.open }, done: { ...s.done }, dial: { ...s.dial }, rung: [...s.rung], stage: st && { id: st.id, title: st.title, hints: st.hints.slice(0, s.think[st.id] || 0), more: st.hints.length - (s.think[st.id] || 0) }, finished: !st, pages: q.pages, notes: q.pages.map((p) => ({ id: p, ...G.pageDef(p) })), deep: !!s.deep };
  };
  G.siteMove = (to) => { const c = cur(); if (!c || !c.def.nodes[c.s.at].to.includes(to)) return { ok: false }; const g = shut(c.def, c.s, c.s.at, to); if (g) return { ok: false, text: g.shut }; c.s.at = to; return { ok: true }; };
  /** A stage is done. The gates that waited for it open. */
  const finish = (c, id, deep) => { c.s.done[id] = true; if (deep) { c.s.deep = true; if (c.def.gift && !G.hasTool(c.def.gift)) { G.giveGift(c.def.gift); G.toast(`Yours: ${GIFTS[c.def.gift].name}`, 'good'); } } for (const [k, g] of Object.entries(c.def.gates || {})) if (g.until === id) { c.s.open[k] = true; say('open', { gate: k }); } G.addXp('adventure', 25); G.learn(c.field, 1); G.autosave(); say('done', { id }); const st = c.def.stages.find((x) => x.id === id); return (deep && st.deep) || st.done; };
  /** Do the last pulls say this? A list has its order, { any } has none. */
  const says = (rung, want) => { const any = want?.any, n = (any || want)?.length, l = rung.slice(-n); return !!n && l.length === n && (any ? any.every((v) => l.includes(v)) : want.every((v, i) => l[i] === v)); };
  /** Touches a thing. Returns { text, page?, solved? }. */
  G.siteTouch = (id) => {
    const c = cur(), t = c?.def.things[id]; if (!t || !t.near.includes(c.s.at) || !there(c.def, c.s, id)) return null; const { s, def, q } = c;
    if (t.kind === 'read') { const page = G.givePage(q, t.page); s.got[id] = true; return { text: t.text, page: page ? t.page : null }; }
    if (t.kind === 'take') { if (s.got[id]) return { text: t.gone }; s.got[id] = true; const page = G.givePage(q, t.page); say('take', { id }); const st = def.stages.find((x) => x.id === id); if (st) finish(c, id); return { text: t.text, page: page ? t.page : null, solved: true }; }
    if (t.kind === 'pulls') {
      const goal = def[t.tune || 'tune'], other = st0(def, t.group).other, most = Math.max(goal.length, (other?.any || other || []).length), st = st0(def, t.group); s.rung.push(t.value); if (s.rung.length > most) s.rung.shift(); say('ring', { id, note: t.value });
      if (s.done[t.group]) return { text: '' };
      // Any five notes in a row will do: a wrong start need not be paid for.
      const deep = says(s.rung, other); if (deep || says(s.rung, goal)) { const text = finish(c, t.group, deep); if (def.last && !stage(def, s)) s.at = def.last; s.rung = []; return { text, solved: true, finished: !!st.end && !stage(def, s) }; }
      if (t.say) return { text: t.say, soft: true };
      s.pulls = (s.pulls || 0) + 1; if (s.pulls % goal.length) return { text: '' }; say('wrong'); return { text: st.wrong, soft: true };
    }
    if (t.kind === 'dial') return { text: t.text };
    if (t.kind === 'lever' && !t.solve) { if (s.got[id]) return { text: t.again }; if (!s.got[t.needs]) { say('clunk', { why: 'empty' }); return { text: t.no }; } s.got[id] = true; say('wind', { id }); return { text: t.text, solved: true }; }
    if (t.kind === 'lever') {
      const st = def.stages.find((x) => x.id === t.solve); if (s.done[t.solve]) return { text: '' };
      // Of two right answers, the one that is nearer says what is still wrong.
      const miss = (a) => Object.keys(a).filter((k) => s.dial[k] !== a[k]), first = t.answer || def.answer, deep = !!t.other && miss(t.other).length < miss(first).length, answer = deep ? t.other : first, power = t.power ?? def.power, off = miss(answer)[0], why = power && !s.got[power] ? 'unwound' : off ? `${off}Wrong` : null;
      if (why) { s.bad++; say('clunk', { why, id }); return { text: st[why] || st.wrong }; }
      const text = finish(c, t.solve, deep); if (def.last && !stage(def, s)) s.at = def.last; say('run', { id }); return { text, solved: true, finished: !stage(def, s) };
    }
    return null;
  };
  /** Turns a wheel by some teeth. */
  G.siteDial = (id, by) => { const c = cur(), t = c?.def.things[id]; if (t?.kind !== 'dial' || !there(c.def, c.s, id) || !t.near.includes(c.s.at)) return null; const v = c.s.dial[id] = (((c.s.dial[id] + Math.round(by)) % t.steps) + t.steps) % t.steps; say('turn', { id, value: v }); return v; };
  /** Solved: the way out, and the page. */
  G.siteOver = () => { const c = cur(); if (!c || stage(c.def, c.s)) return false; const { q, find } = c; G.rt.site = null; if (q.id) { delete q.site; G.taleNext(q); } else q.over = true; G.emit('site:leave', { done: true, find }); if (!G.isFound(find)) { G.pend({ type: 'secret', id: find, boost: 1 }); G.findSecret(find); } return true; };

  const thought = (c) => { const st = stage(c.def, c.s), n = c.s.think[st.id] || 0; return { skill: 'wits', study: c.field, dc: 9 + 2 * n, past: 'scholar', mods: c.s.bad ? [{ label: 'You have looked at it for a while', n: clamp(3 * c.s.bad, 0, 12) }] : [], ashore: true }; };
  G.siteThinkOdds = () => { const c = cur(), st = c && stage(c.def, c.s); return st && (c.s.think[st.id] || 0) < st.hints.length ? G.odds(thought(c)) : null; };
  G.siteThink = () => { const c = cur(); if (!c || !G.siteThinkOdds()) return; const st = stage(c.def, c.s); G.attempt({ title: 'Think it over', icon: 'book', check: thought(c), settle: (r) => { if (!r.ok) { c.s.bad++; return { text: G.oneOf(c.def.dull || ['You sit down in the dark and think. The dark thinks back.', 'You are sure that the abbot would know. That is not much help.', 'You think of dinner.']) }; } const n = c.s.think[st.id] || 0; c.s.think[st.id] = n + 1; c.s.bad = 0; return { text: st.hints[n], label: 'Of course' }; } }); };
}
