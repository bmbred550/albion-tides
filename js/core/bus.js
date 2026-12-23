/** Minimal event bus. Event names are listed in docs/ARCHITECTURE.md. */
export function createBus() {
  const map = new Map();
  return {
    on(name, fn) {
      if (!map.has(name)) map.set(name, new Set());
      map.get(name).add(fn);
      return () => map.get(name)?.delete(fn);
    },
    emit(name, data) {
      for (const fn of [...(map.get(name) || [])]) {
        try { fn(data); } catch (e) { console.error(`[bus] ${name}`, e); }
      }
    },
  };
}
