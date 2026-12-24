/** Languages (data/speech.js): how well the captain speaks, who can interpret, and how it grows with use. State: captain.speech[id] = points; no entry means never heard. */
import { SPEECH, SPEECH_IDS, FLUENCY, PAST_SPEECH, SPEECH_LESSONS } from './data/speech.js';
import { MATES } from './data/skills.js';
import { TUNE } from './data/tuning.js';
import { toGeo } from '../core/geo.js';
import { clamp, num, pick } from './util.js';

const T = TUNE.speech, LEVELS = T.levels, TOP = LEVELS.length - 1;
export const levelOf = (points) => { let l = 0; while (l < TOP && points >= LEVELS[l + 1]) l++; return l; };
const teach = (c) => { for (const [k, n] of Object.entries(PAST_SPEECH[c.past] || {})) c.speech[k] = Math.max(c.speech[k] || 0, n); };
/** old: the save is from before there were languages. */
export function repairSpeech(c, old) {
  for (const k of Object.keys(c.speech)) if (!SPEECH[k]) delete c.speech[k]; else c.speech[k] = clamp(num(c.speech[k]), 0, 999);
  if (old) teach(c);
}

export function installSpeech(G) {
  G.public.push('language', 'languages', 'languageCost', 'takeLanguage', 'shipSpeech', 'canChat', 'chat');
  const S = () => G.state, C = () => G.state.captain;
  /** { id, name, text, met, level, word, total, helper, from, to, points }. total: the captain's level, or the interpreter's if that is better. */
  G.language = (id) => {
    const points = C().speech[id], level = levelOf(points || 0), m = MATES[C().mate], theirs = m?.speaks?.[id] || 0;
    return { id, ...SPEECH[id], met: points != null, points: points || 0, level, word: FLUENCY[level], total: Math.max(level, theirs), helper: theirs > level ? m.name : null, from: LEVELS[level], to: LEVELS[level + 1] ?? null };
  };
  /** Only those that the captain has met. */
  G.languages = () => SPEECH_IDS.map(G.language).filter((l) => l.met);
  G.pastSpeech = () => teach(C());
  /** Linguistics does not speak any language, but it makes every one of them easier to learn. */
  G.quickEar = () => 1 + T.faster * G.study('tongues').rank;
  /** A language has been used, or heard. */
  G.practise = (id, n = T.use) => {
    if (!SPEECH[id]) return; const c = C(), was = G.language(id); c.speech[id] = Math.round((was.points + n * G.quickEar()) * 10) / 10; const now = G.language(id);
    if (!was.met) { G.log(`Heard ${now.name} for the first time.`); G.toast(now.level ? `${now.name}: ${now.word.toLowerCase()}.` : now.first, 'info'); }
    else if (now.level > was.level) { G.log(`${now.name}: ${now.word.toLowerCase()}.`); G.toast(`${now.name}: ${now.word.toLowerCase()}. +${now.level} on every roll that uses it.`, 'good'); }
  };
  /** For choices that only a speaker can take: using it is practice too. */
  G.spoke = (needs) => { for (const id of Object.keys(needs?.speech || {})) G.practise(id, T.win); };
  /** What people speak ashore, or in a fishing boat, at this place. null: English. */
  G.speechOf = ({ lon, lat }) => SPEECH_IDS.find((k) => { return [].concat(SPEECH[k].land || []).some((l) => lon > l.west && lon < l.east && lat > l.south && lat < l.north); }) || null;
  /** Going ashore among people who speak something else: a day's worth of listening. */
  G.hearAshore = (at) => { const id = G.speechOf(at), heard = (G.rt.heard ||= {}); if (!id || S().day - (heard[id] ?? -9) < 1) return; heard[id] = S().day; G.practise(id); };

  // ---- lessons: the first words. The rest comes from using them ---------------------------------
  const L = T.lesson;
  /** null: no more to be had from a book. */
  G.languageCost = (id) => { const l = G.language(id); return l.level >= L.upto ? null : L.gold + L.more * l.level; };
  G.takeLanguage = (id) => {
    const s = S(), c = G.languageCost(id); if (!SPEECH[id] || c == null) return { ok: false, msg: 'The rest is not in books. Go and talk to somebody.' }; if (!G.canLesson()) return { ok: false, msg: 'One lesson a day is all that a head will hold.' }; if (s.player.gold < c) return { ok: false, msg: 'Dr Bewick does not lend money. He lends books, and regrets it.' };
    G.addGold(-c); s.day += L.days; s.flags.lesson = s.day; G.practise(id, L.points); return { ok: true, text: pick(G.rng, SPEECH_LESSONS) };
  };

  // ---- other ships ------------------------------------------------------------------------------
  G.shipSpeech = (npc) => (npc.kind === 'merchant' ? SPEECH_IDS.find((k) => SPEECH[k].flags?.includes(npc.flag)) : npc.kind === 'fisher' && S().pos ? G.speechOf(toGeo(S().pos.x, S().pos.z)) : null) || null;
  /** Coming alongside is practice, once for each ship. */
  G.meetSpeaker = (npc) => { const id = G.shipSpeech(npc); if (!id || npc.heard) return; npc.heard = true; G.practise(id); };
  /** News is for people who can be talked to. null when there is none to be had. */
  G.canChat = (npc) => { const id = G.shipSpeech(npc); if (!id || npc.chatted) return null; const l = G.language(id); return { ...l, ok: l.total >= T.chat }; };
  G.chat = (npc) => { const c = G.canChat(npc); if (!c?.ok) return { ok: false }; npc.chatted = true; G.practise(c.id, T.win); return { ok: true, text: G.rumour() }; };
}
