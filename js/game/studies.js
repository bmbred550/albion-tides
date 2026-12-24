/** What the captain knows (data/fields.js) and owns (data/workshop.js): fields of study, lessons, tools and the ship's own qualities on the dice. */
import { FIELDS, FIELD_IDS, LESSONS, PAST_NOTES } from './data/fields.js';
import { TOOLS, TOOL_IDS, BRANCHES } from './data/workshop.js';
import { GIFTS } from './data/gifts.js';
import { SHIPS } from './data/ships.js';
import { TUNE } from './data/tuning.js';
import { clamp, num, pick } from './util.js';

const OWNED = { ...TOOLS, ...GIFTS }, OWNED_IDS = Object.keys(OWNED);
const RANKS = TUNE.study.ranks;
export const MASTERY = RANKS.length - 1;
export const rankOf = (notes) => { let r = 0; while (r < MASTERY && notes >= RANKS[r + 1]) r++; return r; };
export const freshNotes = () => Object.fromEntries(FIELD_IDS.map((f) => [f, 0]));
export function repairStudies(s) {
  const n = s.captain.study; for (const k of Object.keys(n)) if (!FIELDS[k]) delete n[k]; else n[k] = clamp(num(n[k]), 0, 999);
  for (const t of Object.keys(s.tools)) if (!OWNED[t]) delete s.tools[t];
}

export function installStudies(G) {
  G.public.push('study', 'studies', 'lessonCost', 'takeLesson', 'canLesson', 'hasTool', 'toolTree', 'buyTool', 'gifts');
  const S = () => G.state;
  /** { id, name, icon, text, rank, bonus, notes, from, to } */
  G.study = (f) => { const notes = S().captain.study[f] || 0, rank = rankOf(notes); return { id: f, ...FIELDS[f], notes, rank, bonus: Math.ceil(rank / 2), from: RANKS[rank], to: RANKS[rank + 1] ?? null }; };
  G.studies = () => FIELD_IDS.map(G.study);
  /** quiet: the caller looks after old pages and links itself (see onFound). */
  G.learn = (f, n = 1, quiet = false) => {
    if (!FIELDS[f] || !(n > 0)) return; const s = S(), was = G.study(f).rank; s.captain.study[f] = (s.captain.study[f] || 0) + n; const now = G.study(f);
    if (now.rank === was) return;
    G.log(`${now.name} ${now.rank}.`); G.toast(`${now.name} is now ${now.rank}.${now.bonus > Math.ceil(was / 2) ? ` +${now.bonus} on every roll that uses it.` : ''}`, 'good');
    if (!quiet) { G.checkNames(); G.checkLinks(); } return now.rank;
  };
  /** What a past has already taught. */
  G.pastNotes = (past) => { for (const [f, n] of Object.entries(PAST_NOTES[past] || {})) S().captain.study[f] = (S().captain.study[f] || 0) + n; };

  // ---- lessons with Dr Bewick ----------------------------------------------------------------
  const L = TUNE.study.lesson;
  G.lessonCost = (f) => (G.study(f).rank >= MASTERY ? null : L.gold + L.more * G.study(f).rank);
  G.canLesson = () => !(S().day - (S().flags.lesson ?? -99) < 0.95);
  G.takeLesson = (f) => {
    const s = S(), c = G.lessonCost(f); if (c == null) return { ok: false, msg: 'He says that you should be teaching him.' }; if (!G.canLesson()) return { ok: false, msg: 'One lesson a day is all that a head will hold.' }; if (s.player.gold < c) return { ok: false, msg: 'Dr Bewick does not lend money. He lends books, and regrets it.' };
    G.addGold(-c); s.day += L.days; s.flags.lesson = s.day; G.learn(f, L.notes); return { ok: true, text: pick(G.rng, LESSONS[f]) };
  };

  // ---- the workshop ------------------------------------------------------------------------------
  G.hasTool = (t) => S().tools[t] != null;
  /** status: own | ready | poor | needs | later (the tool before it is missing) */
  const node = (id) => { const t = TOOLS[id], m = G.meets(t.needs), after = !t.after || G.hasTool(t.after); return { id, ...t, needs: m.list, status: G.hasTool(id) ? 'own' : !after ? 'later' : !m.ok ? 'needs' : S().player.gold < t.price ? 'poor' : 'ready', afterName: t.after ? TOOLS[t.after].name : null }; };
  const shipNode = (id) => { const c = SHIPS[id], m = G.meets(c.needs); return { id, ship: true, name: c.name, icon: 'ship', price: c.price, text: c.text, dice: null, needs: [...m.list, { ok: G.maxLvl() >= c.lvl, icon: 'fame', text: `Level ${c.lvl} in any career` }], status: S().ship.classId === id ? 'own' : m.ok && G.maxLvl() >= c.lvl ? 'ready' : 'needs' }; };
  const EXPLORERS = ['balinger', 'pinnace', 'surveyor'];
  G.toolTree = () => Object.entries(BRANCHES).map(([id, b]) => ({ id, ...b, nodes: id === 'ship' ? EXPLORERS.map(shipNode) : TOOL_IDS.filter((t) => TOOLS[t].branch === id).map(node) }));
  G.buyTool = (id) => {
    const t = TOOLS[id]; if (!t) return { ok: false }; const n = node(id); if (n.status === 'own') return { ok: false, msg: 'You have that already.' }; if (n.status === 'poor') return { ok: false, msg: 'You cannot afford that yet.' }; if (n.status !== 'ready') return { ok: false, msg: 'Something else has to come first.' };
    G.addGold(-t.price); S().tools[id] = S().day; G.sfx('hammer'); G.log(`Bought: ${t.name}.`); G.checkNames(); G.checkLinks(); G.autosave(); return { ok: true, tool: t };
  };
  /** Puts a gift among the tools. Returns a line for the rewards, or null when the captain has it already. */
  G.giveGift = (id) => { if (G.hasTool(id)) return null; S().tools[id] = S().day; G.log(`Was given: ${GIFTS[id].name}.`, GIFTS[id].icon); G.checkNames(); G.checkLinks(); G.autosave(); return `Yours: ${GIFTS[id].name}`; };
  G.gifts = () => Object.keys(GIFTS).filter(G.hasTool).map((id) => ({ id, ...GIFTS[id] }));
  /** At the edge of death: a gift that saves, used up by `spend`. */
  G.reprieve = () => { const id = Object.keys(GIFTS).find((k) => GIFTS[k].saves && G.hasTool(k)); return id ? { text: GIFTS[id].saves, spend() { delete S().tools[id]; S().flags[`spent-${id}`] = S().day; } } : null; };
  const here = (at, ashore) => !at || at === (ashore ? 'shore' : 'sea');
  /** Sum of the tools' help for a skill or a field. */
  G.toolDice = (key, ashore) => OWNED_IDS.reduce((n, t) => n + (G.hasTool(t) && here(OWNED[t].at, ashore) ? OWNED[t].dice?.[key] || 0 : 0), 0);
  G.toolFx = (key) => { let v = 0; for (const t of Object.keys(S().tools || {})) v += OWNED[t]?.fx?.[key] || 0; return v; };
  /** Everything outside the captain that bears on a check: [{ label, n }]. c.ashore: the ship cannot help. */
  G.gear = (c) => {
    const out = [], atSea = S().mode === 'sea';
    for (const t of OWNED_IDS) { const T = OWNED[t]; if (!T.dice || !G.hasTool(t) || (T.at && (!atSea || !here(T.at, c.ashore)))) continue; const n = (T.dice[c.skill] || 0) + (c.study ? T.dice[c.study] || 0 : 0); if (n) out.push({ label: T.name, n }); }
    const q = SHIPS[S().ship.classId].dice?.[c.skill]; if (q && atSea && !c.ashore) out.push({ label: `${SHIPS[S().ship.classId].name}: ${q[0].toLowerCase()}`, n: q[1] });
    return out;
  };
}
