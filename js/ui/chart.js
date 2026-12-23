/** The chart of England: minimap painter and the full sheet with pan and zoom. */
import { h, add, icon } from './dom.js';
import { BOUNDS, LONDON, toWorld, toGeo } from '../core/geo.js';
import { REGIONS } from '../game/data/seas.js';

let coast = null, land = null, loading = null;
const setCoast = (polys) => {
  if (!polys?.length) return;
  coast = polys; land = new Path2D();
  for (const p of polys) { p.forEach((q, i) => { const x = q[0] ?? q.x, z = q[1] ?? q.z; i ? land.lineTo(x, z) : land.moveTo(x, z); }); land.closePath(); }
};
export function loadChart() {
  if (coast) return Promise.resolve();
  return (loading ||= import('../world/coast.js').then(async (m) => { await m.loadCoast(); setCoast(m.getCoastPolygons()); }).catch(() => { loading = null; }));
}
const NW = toWorld(BOUNDS.west, BOUNDS.north), SE = toWorld(BOUNDS.east, BOUNDS.south);
const W = SE.x - NW.x, H = SE.z - NW.z;
const C = { sea: '#d9d3b4', wash: 'rgba(38,92,110,', land: '#efe1bb', ink: '#27333a', verm: '#b5351c', rhumb: 'rgba(120,96,48,.32)', gold: '#a87a22' };
const HUDC = { sea: '#17465a', land: '#e2d0a0', ink: '#0c2735' };

let stamp = 0; addEventListener('resize', () => { stamp++; });
/** Size of a canvas in CSS pixels. Measured once for each window size, because asking the page makes it lay itself out. */
function fit(cv) {
  if (cv._fit?.stamp === stamp) return cv._fit;
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * d), hh = Math.round(r.height * d);
  if (w && (cv.width !== w || cv.height !== hh)) { cv.width = w; cv.height = hh; }
  const f = { w: r.width, h: r.height, d, stamp }; if (w) cv._fit = f; return f;
}
const cityImg = {};
export function drawMini(cv, { mode, info, target, building, game }) {
  const { w, h: hh, d } = fit(cv), g = cv.getContext('2d'); if (!w) return;
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, hh);
  const R = w / 2; g.save(); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip();
  const dot = (x, y, col, r = 3) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 1; g.strokeStyle = HUDC.ink; g.stroke(); };
  const edge = (dx, dy, col) => { // marker pinned to the rim when far away
    const l = Math.hypot(dx, dy), m = R - 7; if (l > m) { dx *= m / l; dy *= m / l; const a = Math.atan2(dy, dx); g.save(); g.translate(R + dx, R + dy); g.rotate(a); g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -5); g.lineTo(-4, 5); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); g.restore(); } else { dot(R + dx, R + dy, col, 4.5); }
  };
  if (mode === 'sea') {
    const span = 330, k = w / span; g.fillStyle = HUDC.sea; g.fillRect(0, 0, w, hh);
    if (!land && info.coast) setCoast(info.coast);
    if (land) { g.save(); g.translate(R, R); g.scale(k, k); g.translate(-info.x, -info.z); g.fillStyle = HUDC.land; g.strokeStyle = HUDC.ink; g.lineWidth = 1.2 / k; g.fill(land); g.stroke(land); g.restore(); }
    const L = toWorld(LONDON.lon, LONDON.lat);
    const P = (x, z) => [R + (x - info.x) * k, R + (z - info.z) * k];
    dot(...P(L.x, L.z), '#f3d27a', 3.5);
    for (const a of game.searchAreas()) { const c = toWorld(a.lon, a.lat), [x, y] = P(c.x, c.z); if (Math.hypot(x - R, y - R) > R + a.radius * k) continue; const on = target?.radius && Math.hypot(target.x - c.x, target.z - c.z) < 1; g.beginPath(); g.arc(x, y, a.radius * k, 0, 7); g.fillStyle = on ? 'rgba(226,85,58,.2)' : 'rgba(243,210,122,.13)'; g.fill(); g.setLineDash([4, 3]); g.lineWidth = 1.6; g.strokeStyle = on ? '#ff8a6c' : '#f3d27a'; g.stroke(); g.setLineDash([]); }
    const COL = { villain: '#ff3d2a', diversion: '#ffffff', finish: '#ffffff', port: '#c9b98a', seen: 'rgba(243,210,122,.55)', sight: '#f3d27a', merchant: '#8fd0c0', pirate: '#e2553a', fisher: '#c9d6d8', navy: '#ffffff', landing: '#b7cf7a', fishing: '#9ec7ea', london: '#f3d27a' };
    for (const t of info.targets || []) dot(...P(t.x, t.z), COL[t.kind] || '#fff', t.kind === 'pirate' || t.kind === 'villain' ? 3.8 : 3);
    if (target && !(target.radius && Math.hypot(target.x - info.x, target.z - info.z) < target.radius)) edge((target.x - info.x) * k, (target.z - info.z) * k, '#e2553a');
  } else {
    const b = info.mapBounds || info.bounds, span = 130, k = w / span;
    g.fillStyle = HUDC.land; g.fillRect(0, 0, w, hh);
    const src = info.mapImage;
    if (src && b) {
      const img = typeof src === 'string' ? (cityImg[src] ||= Object.assign(new Image(), { src })) : src;
      const x0 = b.minX ?? b.x0 ?? b.west ?? b[0], z0 = b.minZ ?? b.z0 ?? b.north ?? b[1], x1 = b.maxX ?? b.x1 ?? b.east ?? b[2], z1 = b.maxZ ?? b.z1 ?? b.south ?? b[3];
      if (img.complete !== false) try { g.drawImage(img, R + (x0 - info.x) * k, R + (z0 - info.z) * k, (x1 - x0) * k, (z1 - z0) * k); } catch { /* not ready */ }
    }
    for (const m of info.markers || []) { if (m.id === building) continue; const dx = (m.x - info.x) * k, dy = (m.z - info.z) * k; if (Math.hypot(dx, dy) < R - 4) dot(R + dx, R + dy, m.kind === 'person' || m.role ? '#8fd0c0' : '#7a5a2a', 2.6); }
    const t = (info.markers || []).find((m) => m.id === building); if (t) edge((t.x - info.x) * k, (t.z - info.z) * k, '#d9432a');
  }
  g.restore();
}

export function chartSheet(ui) {
  const { game } = ui, sea = ui.mode === 'sea';
  const me = sea ? { x: ui.info?.x ?? game.state.pos.x, z: ui.info?.z ?? game.state.pos.z, h: ui.info?.heading ?? 0 } : { ...toWorld(LONDON.lon, LONDON.lat), h: Math.PI / 2 };
  let view = null, sel = null, cv, raf = 0;
  let tgt; const marks = game.chartMarks().map((m) => ({ ...m, ...toWorld(m.lon, m.lat) })), obj = game.objective(); tgt = obj.target && { ...toWorld(obj.target.lon, obj.target.lat), radius: obj.target.radius };
  const areas = game.searchAreas().map((a) => ({ ...a, kind: 'area', ...toWorld(a.lon, a.lat) }));
  const infoBar = h('div.chart-info'), extra = h('div.chart-extra');
  const clampView = () => { const { w, h: hh } = fit(cv), min = Math.min(w / W, hh / H) * 0.92; view.k = Math.max(min, Math.min(0.9, view.k)); view.x = Math.max(NW.x, Math.min(SE.x, view.x)); view.z = Math.max(NW.z, Math.min(SE.z, view.z)); };
  const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  function paint() {
    if (!cv?.isConnected) return;
    const { w, h: hh, d } = fit(cv), g = cv.getContext('2d'), k = view.k;
    const X = (x) => w / 2 + (x - view.x) * k, Y = (z) => hh / 2 + (z - view.z) * k;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = C.sea; g.fillRect(0, 0, w, hh);
    // rhumb lines from three roses
    g.lineWidth = 0.7; g.strokeStyle = C.rhumb; g.beginPath();
    for (const [lon, lat] of [[2.2, 53.6], [-3.3, 49.75], [-5.4, 52.9]]) { const p = toWorld(lon, lat); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.moveTo(X(p.x), Y(p.z)); g.lineTo(X(p.x) + Math.cos(a) * 4000, Y(p.z) + Math.sin(a) * 4000); } }
    g.stroke();
    if (land) {
      g.save(); g.translate(w / 2, hh / 2); g.scale(k, k); g.translate(-view.x, -view.z); g.lineJoin = 'round';
      for (const [lw, a] of [[22, 0.09], [13, 0.11], [6, 0.16]]) { g.lineWidth = lw / k; g.strokeStyle = `${C.wash}${a})`; g.stroke(land); }
      g.fillStyle = C.land; g.fill(land); g.lineWidth = 1.5 / k; g.strokeStyle = C.ink; g.stroke(land); g.restore();
    } else { g.fillStyle = C.ink; g.font = 'italic 16px "IM Fell English", Georgia, serif'; g.textAlign = 'center'; g.fillText('The coast is still being drawn', w / 2, 28); }
    // graticule border labels
    g.fillStyle = 'rgba(39,51,58,.6)'; g.font = '11px Alegreya, Georgia, serif'; g.textAlign = 'left';
    for (let la = 50; la <= 56; la++) { const y = Y(toWorld(0, la).z); g.fillText(`${la}°`, 5, y - 3); g.fillRect(0, y, 8, 1); }
    g.textAlign = 'center'; for (let lo = -7; lo <= 3; lo++) { const x = X(toWorld(lo, 52).x); g.fillRect(x, hh - 8, 1, 8); if (x > 24) g.fillText(lo === 0 ? '0°' : `${Math.abs(lo)}°${lo < 0 ? 'W' : 'E'}`, x, hh - 11); }
    for (const a of areas) { const on = tgt?.radius && Math.hypot(a.x - tgt.x, a.z - tgt.z) < 1; g.beginPath(); g.arc(X(a.x), Y(a.z), a.radius * k, 0, 7); g.fillStyle = on ? 'rgba(181,53,28,.13)' : 'rgba(168,122,34,.13)'; g.fill(); g.lineWidth = sel === a ? 3 : 1.7; g.strokeStyle = on || sel === a ? C.verm : C.gold; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]); }
    const boxes = [];
    const label = (t, x, y, col, bold) => {
      g.font = `${bold ? '700 ' : ''}13px Alegreya, Georgia, serif`; const tw = g.measureText(t).width;
      for (const [lx, ly] of [[x + 9, y + 4], [x - 9 - tw, y + 4], [x - tw / 2, y - 10], [x - tw / 2, y + 19]]) {
        const b = [lx - 2, ly - 11, lx + tw + 2, ly + 4]; if (b[0] < 0 || b[2] > w || boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
        boxes.push(b); g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(239,225,187,.9)'; g.strokeText(t, lx, ly); g.fillStyle = col; g.fillText(t, lx, ly); g.textAlign = 'center'; return;
      }
    };
    const L = toWorld(LONDON.lon - 0.12, LONDON.lat);
    g.fillStyle = C.verm; g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.rect(X(L.x) - 5, Y(L.z) - 4, 10, 8); g.moveTo(X(L.x) - 3, Y(L.z) - 4); g.lineTo(X(L.x), Y(L.z) - 11); g.lineTo(X(L.x) + 3, Y(L.z) - 4); g.fill(); g.stroke();
    boxes.push([X(L.x) - 8, Y(L.z) - 12, X(L.x) + 8, Y(L.z) + 8]); label('London', X(L.x), Y(L.z), C.ink, true);
    for (const m of marks) boxes.push([X(m.x) - 6, Y(m.z) - 6, X(m.x) + 6, Y(m.z) + 6]);
    const order = { quest: 0, pirate: 0, sight: 1, rumour: 2 };
    for (const m of [...marks].sort((a, b) => (sel === a ? -1 : sel === b ? 1 : order[a.kind] - order[b.kind]))) {
      const x = X(m.x), y = Y(m.z); if (x < -20 || y < -20 || x > w + 20 || y > hh + 20) continue;
      g.beginPath(); g.lineWidth = 1.4; g.strokeStyle = C.ink;
      if (m.kind === 'sight') { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 2.8 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = C.gold; g.fill(); g.stroke(); }
      else if (m.kind === 'rumour') { g.arc(x, y, 7, 0, 7); g.fillStyle = '#f6ecd0'; g.fill(); g.setLineDash([2.500, 2]); g.stroke(); g.setLineDash([]); g.fillStyle = C.ink; g.font = '700 11px Alegreya, serif'; g.textAlign = 'center'; g.fillText('?', x, y + 4); }
      else { g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.lineWidth = 3; g.strokeStyle = C.verm; g.stroke(); }
      if (k > 0.09 || m === sel || order[m.kind] === 0) label(m.name, x, y, order[m.kind] === 0 ? C.verm : C.ink, m === sel);
      if (m === sel) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.lineWidth = 2; g.strokeStyle = C.verm; g.stroke(); }
    }
    for (const a of areas) { const x = X(a.x), y = Y(a.z); if (x < -20 || y < -20 || x > w + 20 || y > hh + 20) continue; g.fillStyle = C.gold; g.font = '700 15px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.fillText('?', x, y + 5); boxes.push([x - 6, y - 8, x + 6, y + 8]); if (k > 0.1 || a === sel) label(a.name, x, y, C.ink, a === sel); }
    // sea names fill the space that is left
    g.fillStyle = 'rgba(28,78,96,.85)'; g.textAlign = 'center';
    for (const r of Object.values(REGIONS)) { const p = toWorld(...r.at), fs = Math.max(13, Math.min(24, 60 * k + 8)), x = X(p.x), y = Y(p.z); g.font = `italic ${fs}px "IM Fell English", Georgia, serif`; const tw = g.measureText(r.name).width / 2, b = [x - tw, y - fs, x + tw, y + 4]; if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; boxes.push(b); g.fillText(r.name, x, y); }
    if (tgt && !tgt.radius) { g.beginPath(); g.arc(X(tgt.x), Y(tgt.z), 13, 0, 7); g.lineWidth = 2.5; g.strokeStyle = C.verm; g.setLineDash([5, 3]); g.stroke(); g.setLineDash([]); }
    if (sea) { g.save(); g.translate(X(me.x), Y(me.z)); g.rotate(me.h); g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(7, -1, 4.500, 9); g.lineTo(-4.500, 9); g.quadraticCurveTo(-7, -1, 0, -11); g.fillStyle = '#17465a'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.800; g.stroke(); g.restore(); }
  }
  const setInfo = () => {
    infoBar.textContent = '';
    if (sel) infoBar.append(h('strong', null, sel.name), h('span', null, sel.kind === 'sight' ? 'Drawn in your Rutter' : sel.kind === 'area' ? `Somewhere in the ring, ${sel.hint}.` : sel.hint ? `Rumoured ${sel.hint}` : sel.kind === 'pirate' ? 'Wanted by the Admiralty' : 'Commission'));
    if (sel) { const id = sel.kind === 'area' ? `area:${sel.sight}` : game.state.quests.active.some((q) => q.id === sel.id) ? sel.id : null; if (id) { const on = game.state.quests.tracked === id; infoBar.append(h('button.btn.small', { 'aria-pressed': String(on), data: { k: 'follow' }, onClick: () => { game.track(on ? null : id); const o = game.objective().target; tgt = o && { ...toWorld(o.lon, o.lat), radius: o.radius }; setInfo(); redraw(); } }, on ? 'Following' : 'Follow this')); } }
    else infoBar.append(h('strong', null, obj.title || 'Free sailing'), h('span', null, obj.text));
  };
  const zoom = (f, cx, cy) => { const { w, h: hh } = fit(cv), k0 = view.k; const wx = view.x + ((cx ?? w / 2) - w / 2) / k0, wz = view.z + ((cy ?? hh / 2) - hh / 2) / k0; view.k *= f; clampView(); view.x = wx - ((cx ?? w / 2) - w / 2) / view.k; view.z = wz - ((cy ?? hh / 2) - hh / 2) / view.k; clampView(); redraw(); };
  const pilot = () => {
    extra.textContent = ''; if (!sea) return;
    const q = game.pilotQuote();
    add(extra, [h('button.btn', { disabled: !q.ok, data: { k: 'pilot' }, onClick: () => { extra.textContent = ''; extra.append(h('p', null, `The pilot wants ${q.fee} crowns. You will use ${Math.ceil(q.days)} days of supplies and meet nobody on the way.`), h('div.row', null, h('button.btn.primary', { onClick: () => ui.choose(() => game.pilotHome()) }, 'Take me home'), h('button.btn', { onClick: pilot }, 'Not yet'))); } }, icon('home'), 'Pay a pilot to sail home'), !q.ok ? h('p.note', null, q.why) : null]);
  };
  return { kind: 'place', cls: 'chart', title: 'The Seas of England', icon: 'chart', kicker: `${marks.filter((m) => m.kind === 'sight').length} of ${game.sights.length} sights drawn`,
    onOpen() { loadChart().then(redraw); if (document.fonts?.ready) document.fonts.ready.then(redraw); addEventListener('resize', redraw); }, onClose() { removeEventListener('resize', redraw); },
    build() {
      cv = h('canvas', { tabindex: '0', 'aria-label': 'Chart. Drag to move, pinch or scroll to zoom.' });
      const ptr = new Map(); let moved = 0;
      cv.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic */ } moved = 0; });
      cv.addEventListener('pointermove', (e) => {
        const p = ptr.get(e.pointerId); if (!p) return; const x = e.offsetX, y = e.offsetY; moved += Math.abs(x - p.x) + Math.abs(y - p.y);
        if (ptr.size === 2) { const o = [...ptr].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(x - o.x, y - o.y); zoom(b / Math.max(1, a), (x + o.x) / 2, (y + o.y) / 2); } else { view.x -= (x - p.x) / view.k; view.z -= (y - p.y) / view.k; clampView(); redraw(); }
        p.x = x; p.y = y;
      });
      const up = (e) => {
        if (ptr.delete(e.pointerId) && moved < 8 && e.type === 'pointerup') { const { w, h: hh } = fit(cv); let best = null, bd = 26; for (const m of marks) { const q = Math.hypot(w / 2 + (m.x - view.x) * view.k - e.offsetX, hh / 2 + (m.z - view.z) * view.k - e.offsetY); if (q < bd) { bd = q; best = m; } } if (!best) for (const a of areas) { const q = Math.hypot(w / 2 + (a.x - view.x) * view.k - e.offsetX, hh / 2 + (a.z - view.z) * view.k - e.offsetY); if (q < a.radius * view.k && q < bd + 500) { bd = q - 500; best = a; } } sel = best; setInfo(); redraw(); }
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
      cv.addEventListener('keydown', (e) => { const s = 60 / view.k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { view.x += m[0]; view.z += m[1]; clampView(); redraw(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoom(1.3); if (e.key === '-') zoom(0.77); });
      setInfo(); pilot();
      requestAnimationFrame(() => { if (!view) { const { w, h: hh } = fit(cv); view = { x: me.x, z: me.z, k: Math.max(0.13, Math.min(w / W, hh / H)) }; if (tgt) { const dx = Math.abs(tgt.x - me.x) + 260, dz = Math.abs(tgt.z - me.z) + 260; view.x = (tgt.x + me.x) / 2; view.z = (tgt.z + me.z) / 2; view.k = Math.min(0.5, w / dx * 0.8, hh / dz * 0.8); } clampView(); } redraw(); });
      return { body: h('div.chart-wrap', null, cv, h('div.zoom', null, h('button', { 'aria-label': 'Zoom in', onClick: () => zoom(1.4) }, icon('plus')), h('button', { 'aria-label': 'Zoom out', onClick: () => zoom(1 / 1.4) }, icon('minus')), h('button', { 'aria-label': 'Whole chart', onClick: () => { const { w, h: hh } = fit(cv); view = { x: (NW.x + SE.x) / 2, z: (NW.z + SE.z) / 2, k: Math.min(w / W, hh / H) }; redraw(); } }, icon('chart')), h('button', { 'aria-label': sea ? 'Centre on ship' : 'Centre on London', onClick: () => { view.x = me.x; view.z = me.z; view.k = Math.max(view.k, 0.2); redraw(); } }, icon('target')))), foot: [infoBar, extra] };
    } };
}
export { toGeo };
