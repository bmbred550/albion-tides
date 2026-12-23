/**
 * Unified keyboard, mouse and touch input.
 *   input.move   {x, y}  -1..1, x right, y forward (W / stick up = +1)
 *   input.look   {dx, dy} pointer drag in CSS pixels since last frame (camera)
 *   input.zoom   wheel/pinch delta since last frame (+ = zoom out)
 *   input.pressed(action)  true only on the frame an action was triggered
 *   input.held(action)
 *   input.enabled = false while a UI panel is open
 */
const KEYS = {
  KeyE: 'interact', Enter: 'interact', Space: 'fire', ShiftLeft: 'run', ShiftRight: 'run',
  KeyM: 'map', KeyI: 'inventory', KeyJ: 'journal', Escape: 'menu', KeyQ: 'sailDown', KeyR: 'sailUp', KeyF: 'spyglass',
  KeyC: 'camera',
};
export function createInput(canvas) {
  const down = new Set(), held = new Set(), queued = new Set(), now = new Set();
  const stick = { x: 0, y: 0 };
  const look = { dx: 0, dy: 0 }, nextLook = { dx: 0, dy: 0 };
  let zoom = 0, nextZoom = 0;
  const pointers = new Map();
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');

  const api = {
    enabled: true, move: { x: 0, y: 0 }, look, zoom: 0,
    isTouch: matchMedia('(pointer: coarse)').matches,
    pressed: (a) => now.has(a),
    held: (a) => held.has(a),
    /** Used by on-screen buttons. */
    press(a) { queued.add(a); },
    setHeld(a, v) { v ? held.add(a) : held.delete(a); },
    setStick(x, y) { stick.x = x; stick.y = y; },
    clear() { down.clear(); held.clear(); queued.clear(); stick.x = stick.y = 0; pointers.clear(); },
    /** Called once at the start of each frame by main.js. */
    beginFrame() {
      now.clear();
      for (const a of queued) if (api.enabled || a === 'menu') now.add(a);
      queued.clear();
      const k = (c) => (down.has(c) ? 1 : 0);
      let x = Math.max(k('KeyD'), k('ArrowRight')) - Math.max(k('KeyA'), k('ArrowLeft')) + stick.x;
      let y = Math.max(k('KeyW'), k('ArrowUp')) - Math.max(k('KeyS'), k('ArrowDown')) + stick.y;
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      api.move.x = api.enabled ? x : 0;
      api.move.y = api.enabled ? y : 0;
      look.dx = api.enabled ? nextLook.dx : 0; look.dy = api.enabled ? nextLook.dy : 0;
      nextLook.dx = nextLook.dy = 0;
      api.zoom = api.enabled ? nextZoom : 0; nextZoom = 0;
    },
  };
  addEventListener('keydown', (e) => {
    if (typing()) return;
    // A focused button must keep Enter/Space for itself.
    if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName === 'BUTTON') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(Arrow|Space)/.test(e.code) && api.enabled) e.preventDefault();
    if (!e.repeat && KEYS[e.code]) { queued.add(KEYS[e.code]); held.add(KEYS[e.code]); }
    down.add(e.code);
  });
  addEventListener('keyup', (e) => { down.delete(e.code); if (KEYS[e.code]) held.delete(KEYS[e.code]); });
  addEventListener('blur', () => api.clear());
  canvas.addEventListener('pointerdown', (e) => {
    document.activeElement?.blur?.();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      nextZoom += (Math.hypot(p.x - other.x, p.y - other.y) - Math.hypot(e.clientX - other.x, e.clientY - other.y)) * 2;
    } else { nextLook.dx += e.clientX - p.x; nextLook.dy += e.clientY - p.y; }
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = (e) => pointers.delete(e.pointerId);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); nextZoom += e.deltaY; }, { passive: false });
  return api;
}
