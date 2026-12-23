/**
 * Keeps the game moving on slow machines. It watches the time between frames and, when the picture stays
 * slower than about 30 a second, gives up sharpness first and shadows last. Nothing else in the game changes.
 */
const SLOW = 35.5;            // ms. Phones that save power are held at 33.3 on purpose: that is not slow
const STEPS = [1, 0.85, 0.72, 0.6], KEY = 'albion-pace', WINDOW = 45;

/** apply({ scale, shadows }) puts a choice into effect; store keeps it for next time. */
export function createPace({ apply, store = null, floor = 0.4 }) {
  const steps = STEPS.filter((s) => s >= floor), last = steps.length; // the step after the last scale: no shadows
  let level = 0, times = [], slow = 0, before = 0, done = false;
  const set = (l) => { level = l; apply({ scale: steps[Math.min(l, last - 1)], shadows: l < last }); };
  // a phone that was hot last time gets another chance: begin one step better than it ended
  try { const kept = Math.min(last, Math.max(0, (Number(store?.getItem(KEY)) | 0) - 1)); if (kept) set(kept); } catch { /* no storage */ }
  const keep = () => { try { store?.setItem(KEY, String(level)); } catch { /* no storage */ } };
  return {
    get level() { return level; },
    /** Call after loading, or when frames were not drawn: the next ones say nothing about speed. */
    rest() { times = []; slow = 0; },
    frame(ms) {
      if (done || ms <= 0) return;
      if (ms > 400) { this.rest(); return; } // a hidden tab or a load
      times.push(ms); if (times.length < WINDOW) return;
      const mid = times.sort((a, b) => a - b)[WINDOW >> 1]; times = [];
      if (before) { // did the last step help? if not, the picture's size is not what is slow
        const helped = mid < before * 0.95; before = 0;
        if (!helped && level > 0 && level < last) { set(last); apply({ scale: 1, shadows: false }); done = true; keep(); return; }
      }
      if (mid <= SLOW) { slow = 0; return; }
      if (++slow < 2) return;
      slow = 0; if (level >= last) { done = true; return; }
      before = mid; set(level + 1); keep();
    },
  };
}
