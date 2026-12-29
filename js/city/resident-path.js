/** Small street-graph routing helper for the visible citizen pool. Cache one
 * reverse breadth-first search per destination. No pathfinding for distant towns. */
export function createResidentPaths(nodes, links) {
  const keys = Object.keys(nodes).filter(id => links[id]?.length), cache = new Map();
  const nearest = (x, z) => keys.reduce((best, id) => {
    const p = nodes[id], q = nodes[best];
    return !q || (p[0] - x) ** 2 + (p[1] - z) ** 2 < (q[0] - x) ** 2 + (q[1] - z) ** 2 ? id : best;
  }, null);
  const next = (start, target) => {
    if (!target || !links[target] || start === target) return null;
    if (!cache.has(target)) {
      const map = new Map([[target, null]]), queue = [target];
      for (let i = 0; i < queue.length; i++) for (const id of links[queue[i]] || []) if (!map.has(id)) { map.set(id, queue[i]); queue.push(id); }
      cache.set(target, map);
    }
    return cache.get(target).get(start) || null;
  };
  const home = (id) => { let n = 2166136261; for (const c of id) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return keys[(n >>> 0) % keys.length]; };
  return { nearest, next, home };
}
