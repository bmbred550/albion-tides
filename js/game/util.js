/** Small pure helpers. No DOM, no three.js. */
export function makeRng(seed = (Math.random() * 2 ** 32) >>> 0) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
export const rand = (rng, a, b) => a + rng() * (b - a);
export const randInt = (rng, a, b) => Math.floor(rand(rng, a, b + 1));
export function weighted(rng, items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = rng() * total;
  for (const i of items) if ((r -= i.w) <= 0) return i;
  return items[items.length - 1];
}
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** Only finite numbers get through, so a damaged save cannot poison the sums. */
export const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
