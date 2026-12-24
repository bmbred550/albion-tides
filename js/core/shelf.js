/**
 * Keeps the built scenes, a few at a time: a phone has no room for every town and every sea. shelf.scenes[name] is a built scene.
 *   room(name)     the context for a new scene: like ctx, but what it hears on the bus ends with it
 *   tidy(current)  puts away the scenes that have not been seen for longest, until `max` are left
 */
export function createShelf(ctx, max = 4) {
  const scenes = {}, rooms = {}, seen = []; // seen: names, the latest last
  const room = (name) => {
    const off = [], own = Object.create(ctx, {
      bus: { value: { ...ctx.bus, on: (event, fn) => { const stop = ctx.bus.on(event, fn); off.push(stop); return stop; } } },
      helm: { get: () => ctx.helm, set: (v) => { ctx.helm = v; } }, helms: { get: () => ctx.helms, set: (v) => { ctx.helms = v; } },
    });
    rooms[name] = off; return own;
  };
  function putAway(name) {
    const s = scenes[name]; for (const stop of rooms[name] || []) stop?.(); delete scenes[name]; delete rooms[name]; s.dispose?.();
    const done = new Set(), drop = (o) => { if (o && !done.has(o)) { done.add(o); o.dispose?.(); } };
    s.scene.traverse((o) => {
      if (!o.geometry && !o.material) return; drop(o.geometry); o.skeleton?.dispose?.(); if (o.isInstancedMesh) o.dispose();
      for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) drop(v); drop(m); }
    });
  }
  return {
    scenes, room, putAway,
    tidy(current) {
      const now = Object.keys(scenes).find((k) => scenes[k] === current), i = seen.indexOf(now); if (i >= 0) seen.splice(i, 1); if (now) seen.push(now);
      for (const k of Object.keys(scenes)) if (!seen.includes(k)) seen.unshift(k);
      while (seen.length > max) putAway(seen.shift());
    },
  };
}
