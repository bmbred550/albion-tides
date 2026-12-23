/**
 * Unified keyboard, mouse and touch input.
 *   input.move   {x, y}  -1..1, x right, y forward (W / stick up = +1)
 *   input.look   {dx, dy} pointer drag in CSS pixels since last frame (camera)
 *   input.zoom   wheel/pinch delta since last frame (+ = zoom out)
 *   input.pressed(action)  true only on the frame an action was triggered
 *   input.held(action)
 * 'tap' is an action too: a short touch or click on the 3D view that was not a drag.
 *   input.enabled = false while a UI panel is open
 */
const KEYS = {
  KeyE: 'interact', Enter: 'interact', Space: 'fire', ShiftLeft: 'run', ShiftRight: 'run',
  KeyM: 'map', KeyI: 'inventory', KeyJ: 'journal', KeyB: 'book', Escape: 'menu', KeyQ: 'sailDown', KeyR: 'sailUp', KeyF: 'spyglass',
  KeyC: 'camera',
};
export function createInput(canvas) {
  const down = new Set(), held = new Set(), queued = [], now = new Set();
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
    press(a) { if (queued.length < 12) queued.push(a); },
    setHeld(a, v) { v ? held.add(a) : held.delete(a); },
    setStick(x, y) { stick.x = x; stick.y = y; },
    clear() { down.clear(); held.clear(); queued.length = 0; stick.x = stick.y = 0; pointers.clear(); },
    /** Called once at the start of each frame by main.js. */
    beginFrame() {
      now.clear();
      // a second press of the same action within one slow frame waits for the next frame
      let n = 0;
      for (let i = 0; i < queued.length; i++) { const a = queued[i]; if (now.has(a)) queued[n++] = a; else if (api.enabled || a === 'menu') now.add(a); }
      queued.length = n;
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
    if (!e.repeat && KEYS[e.code]) { api.press(KEYS[e.code]); held.add(KEYS[e.code]); }
    down.add(e.code);
  });
  addEventListener('keyup', (e) => { down.delete(e.code); if (KEYS[e.code]) held.delete(KEYS[e.code]); });
  addEventListener('blur', () => api.clear());
  canvas.addEventListener('pointerdown', (e) => {
    document.activeElement?.blur?.();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (pointers.size === 2) {
      let other = p; for (const [id, q] of pointers) if (id !== e.pointerId) other = q;
      nextZoom += (Math.hypot(p.x - other.x, p.y - other.y) - Math.hypot(e.clientX - other.x, e.clientY - other.y)) * 2;
    } else { nextLook.dx += e.clientX - p.x; nextLook.dy += e.clientY - p.y; }
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = (e) => {
    const p = pointers.get(e.pointerId);
    if (p && e.type === 'pointerup' && e.timeStamp - p.t0 < 350 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 12) api.press('tap');
    pointers.delete(e.pointerId);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId));
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); nextZoom += e.deltaY; }, { passive: false });

  /**
   * Touch taps on buttons. Browsers make a click only from the first finger, and swallow the one that follows a flick.
   * So a finger that goes down and up on the same button clicks it here, and the browser's own late click is dropped.
   * Buttons that act on pointerdown (.act) look after themselves.
   */
  const taps = new Map(); let late = null;
  const button = (t) => { const b = t?.closest?.('button'); return b && !b.disabled && !b.classList.contains('act') ? b : null; };
  document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; const b = button(e.target); if (b) taps.set(e.pointerId, { b, x: e.clientX, y: e.clientY }); }, true);
  document.addEventListener('pointercancel', (e) => taps.delete(e.pointerId), true);
  document.addEventListener('pointerup', (e) => {
    const p = taps.get(e.pointerId); taps.delete(e.pointerId);
    if (!p || !p.b.isConnected || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 16) return;
    late = { x: e.clientX, y: e.clientY, t: e.timeStamp }; p.b.click();
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.isTrusted || !late || e.detail === 0) return; // detail 0: keyboard
    if (e.timeStamp - late.t < 900 && Math.hypot(e.clientX - late.x, e.clientY - late.y) < 24) { late = null; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // No page zoom, long-press menu or pull-to-refresh over the game; sheets keep their own scrolling.
  const inSheet = (t) => !!t?.closest?.('.sheet, .title, input, select, textarea');
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => { if (!inSheet(e.target)) e.preventDefault(); });
  document.addEventListener('contextmenu', (e) => { if (!inSheet(e.target)) e.preventDefault(); });
  document.addEventListener('touchmove', (e) => { if (e.cancelable && (e.touches.length > 1 || !inSheet(e.target))) e.preventDefault(); }, { passive: false });
  return api;
}
