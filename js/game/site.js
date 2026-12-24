/**
 * The rules of a place to walk through and solve (data/sites.js). The picture is in js/site/.
 * The state lives in the quest: q.site = { at: node, got: { thing: true }, open: { gate: true }, dial: { thing: value }, rung: [notes], think: { stage: hints given }, bad, done: { stage: true } }.
 * What has just happened is said on the bus as 'site' { what, id, ... } so that the scene can move and sound:
 *   ring { note }, open { gate }, wrong, take, turn { id, value }, wind, clunk { why }, run
 */
import { SITES } from './data/sites.js';
import { TALES } from './data/tales.js';
import { seekById } from './data/seeks.js';
import { clamp } from './util.js';

export function installSite(G) {
  G.public.push('siteView', 'siteMove', 'siteTouch', 'siteDial', 'siteThink', 'siteThinkOdds', 'leaveSite', 'siteOver');
  const cur = () => { const q = G.state.quests.active.find((x) => x.id === G.rt.site), st = q && TALES[seekById[q.seek]?.tale]?.steps[q.step]; return st?.site ? { q, st, def: SITES[st.site], s: q.site } : null; };
  const say = (what, more) => G.emit('site', { what, ...more });
  const fresh = (def) => ({ at: def.start, got: {}, open: {}, dial: Object.fromEntries(Object.entries(def.things).filter(([, t]) => t.kind === 'dial').map(([k, t]) => [k, t.start])), rung: [], think: {}, bad: 0, done: {} });
  G.enterSite = (id) => { const q = G.state.quests.active.find((x) => x.id === id), st = G.taleStep(id); if (st?.kind !== 'site') return; const def = SITES[st.site], f = fresh(def); q.site = { ...f, ...(q.site || {}) }; if (!def.nodes[q.site.at]) q.site = f; G.rt.site = id; G.emit('site:enter', { id: st.site, quest: id }); };
  G.leaveSite = () => { if (!G.rt.site) return; G.rt.site = null; G.autosave(); G.emit('site:leave', {}); };

  const shut = (def, s, node, to) => { const g = Object.entries(def.gates || {}).find(([k, x]) => k === to && x.from === node && !s.open[k]); return g ? g[1] : null; };
  /** A wheel stays as it is once the lever that asked for it has moved. */
  const solved = (def, s, id) => Object.values(def.things).some((t) => t.solve && s.done[t.solve] && id in (t.answer || def.answer));
  /** Some things are only there when a stage is done. A lever and its wheels are only there until they have done their work. */
  const there = (def, s, id) => { const t = def.things[id]; return (!t.after || s.done[t.after]) && !(t.solve && s.done[t.solve]) && !solved(def, s, id); };
  const stage = (def, s) => def.stages.find((x) => !s.done[x.id]) || null;
  /** Everything the scene and the overlay need. */
  G.siteView = () => {
    const c = cur(); if (!c) return null; const { def, s, q } = c, st = stage(def, s);
    return { id: c.st.site, quest: q.id, name: def.name, def, at: s.at, exits: def.nodes[s.at].to.map((id) => ({ id, shut: !!shut(def, s, s.at, id) })), things: Object.entries(def.things).filter(([k, t]) => t.near.includes(s.at) && there(def, s, k)).map(([id]) => id), got: { ...s.got }, open: { ...s.open }, done: { ...s.done }, dial: { ...s.dial }, rung: [...s.rung], stage: st && { id: st.id, title: st.title, hints: st.hints.slice(0, s.think[st.id] || 0), more: st.hints.length - (s.think[st.id] || 0) }, finished: !st, pages: q.pages };
  };
  G.siteMove = (to) => { const c = cur(); if (!c || !c.def.nodes[c.s.at].to.includes(to)) return { ok: false }; const g = shut(c.def, c.s, c.s.at, to); if (g) return { ok: false, text: g.shut }; c.s.at = to; return { ok: true }; };
  /** A stage is done. The gates that waited for it open. */
  const finish = (c, id) => { c.s.done[id] = true; for (const [k, g] of Object.entries(c.def.gates || {})) if (g.until === id) { c.s.open[k] = true; say('open', { gate: k }); } G.addXp('adventure', 25); G.learn(TALES[seekById[c.q.seek].tale].field, 1); G.autosave(); return c.def.stages.find((x) => x.id === id).done; };
  /** Touches a thing. Returns { text, page?, solved? }. */
  G.siteTouch = (id) => {
    const c = cur(), t = c?.def.things[id]; if (!t || !t.near.includes(c.s.at) || !there(c.def, c.s, id)) return null; const { s, def, q } = c;
    if (t.kind === 'read') { const page = G.givePage(q, t.page); s.got[id] = true; return { text: t.text, page: page ? t.page : null }; }
    if (t.kind === 'take') { if (s.got[id]) return { text: t.gone }; s.got[id] = true; const page = G.givePage(q, t.page); say('take', { id }); const st = def.stages.find((x) => x.id === id); if (st) finish(c, id); return { text: t.text, page: page ? t.page : null, solved: true }; }
    if (t.kind === 'pulls') {
      const goal = def[t.tune || 'tune'], st = def.stages.find((x) => x.id === t.group); s.rung.push(t.value); if (s.rung.length > goal.length) s.rung.shift(); say('ring', { id, note: t.value });
      if (s.done[t.group]) return { text: '' };
      // Any five notes in a row will do: a wrong start need not be paid for.
      if (s.rung.length === goal.length && goal.every((n, i) => s.rung[i] === n)) return { text: finish(c, t.group), solved: true };
      s.pulls = (s.pulls || 0) + 1; if (s.pulls % goal.length) return { text: '' }; say('wrong'); return { text: st.wrong, soft: true };
    }
    if (t.kind === 'dial') return { text: t.text };
    if (t.kind === 'lever' && !t.solve) { if (s.got[id]) return { text: t.again }; if (!s.got[t.needs]) { say('clunk', { why: 'empty' }); return { text: t.no }; } s.got[id] = true; say('wind', { id }); return { text: t.text, solved: true }; }
    if (t.kind === 'lever') {
      const st = def.stages.find((x) => x.id === t.solve); if (s.done[t.solve]) return { text: '' };
      const answer = t.answer || def.answer, power = t.power ?? def.power, off = Object.keys(answer).find((k) => s.dial[k] !== answer[k]), why = power && !s.got[power] ? 'unwound' : off ? `${off}Wrong` : null;
      if (why) { s.bad++; say('clunk', { why, id }); return { text: st[why] }; }
      const text = finish(c, t.solve); if (def.last && !stage(def, s)) s.at = def.last; say('run', { id }); return { text, solved: true, finished: !stage(def, s) };
    }
    return null;
  };
  /** Turns a wheel by some teeth. */
  G.siteDial = (id, by) => { const c = cur(), t = c?.def.things[id]; if (t?.kind !== 'dial' || !there(c.def, c.s, id) || !t.near.includes(c.s.at)) return null; const v = c.s.dial[id] = (((c.s.dial[id] + Math.round(by)) % t.steps) + t.steps) % t.steps; say('turn', { id, value: v }); return v; };
  /** Solved: the way out, and the page. */
  G.siteOver = () => { const c = cur(); if (!c || stage(c.def, c.s)) return false; const { q } = c, find = seekById[q.seek].find; delete q.site; G.rt.site = null; G.taleNext(q); G.emit('site:leave', { done: true, find }); if (!G.isFound(find)) { G.pend({ type: 'secret', id: find, boost: 1 }); G.findSecret(find); } return true; };

  const thought = (c) => { const st = stage(c.def, c.s), n = c.s.think[st.id] || 0; return { skill: 'wits', study: TALES[seekById[c.q.seek].tale].field, dc: 9 + 2 * n, past: 'scholar', mods: c.s.bad ? [{ label: 'You have looked at it for a while', n: clamp(3 * c.s.bad, 0, 12) }] : [], ashore: true }; };
  G.siteThinkOdds = () => { const c = cur(), st = c && stage(c.def, c.s); return st && (c.s.think[st.id] || 0) < st.hints.length ? G.odds(thought(c)) : null; };
  G.siteThink = () => { const c = cur(); if (!c || !G.siteThinkOdds()) return; const st = stage(c.def, c.s); G.attempt({ title: 'Think it over', icon: 'book', check: thought(c), settle: (r) => { if (!r.ok) { c.s.bad++; return { text: G.oneOf(c.def.dull || ['You sit down in the dark and think. The dark thinks back.', 'You are sure that the abbot would know. That is not much help.', 'You think of dinner.']) }; } const n = c.s.think[st.id] || 0; c.s.think[st.id] = n + 1; c.s.bad = 0; return { text: st.hints[n], label: 'Of course' }; } }); };
}
