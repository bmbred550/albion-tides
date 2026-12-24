/** The charts of England and of the Caribbean: minimap painter and the full sheet with pan and zoom. */
import { h, add, icon, money } from './dom.js';
import { CHARTS, LONDON, chartAt, portNear, toWorld, toGeo } from '../core/geo.js';
import { chain, voyageLength, firstLeg, pointTo } from '../game/passages.js';
import { packOf } from '../game/data/packs.js';
import { REGIONS, regionAt } from '../game/data/seas.js';
import { TUNE } from '../game/data/tuning.js';
import { CRUISE } from '../game/voyage.js';
import { plural } from '../game/util.js';
import { PLACE } from './buildings.js';

const lands = {}, loading = {};               // by chart
const setCoast = (id, polys) => {
  if (!polys?.length) return;
  const land = lands[id] = new Path2D();
  for (const p of polys) { p.forEach((q, i) => { const x = q[0] ?? q.x, z = q[1] ?? q.z; i ? land.lineTo(x, z) : land.moveTo(x, z); }); land.closePath(); }
};
export function loadChart(id = 'home') {
  if (lands[id]) return Promise.resolve();
  return (loading[id] ||= import('../world/coast.js').then(async (m) => { await m.loadCoast(null, id); setCoast(id, m.getCoastPolygons(id)); }).catch(() => { loading[id] = null; }));
}
/** The compass roses, and the names of the lands, which the Spanish wrote and everybody copied. */
const rosesOf = (id) => ROSES[id] || packOf(id)?.sheet.roses || [], landsOf = (id) => COUNTRIES[id] || packOf(id)?.sheet.lands || [];
const ROSES = { home: [[2.2, 53.6], [-3.3, 49.75], [-5.4, 52.9]], indies: [[-65, 23.2], [-76.2, 13.4], [-83.2, 18.6]] };
const COUNTRIES = { home: [['HOLLAND', 4.72, 52.06]], indies: [['CUBA', -78.6, 21.75], ['HISPANIOLA', -71.1, 18.95], ['TERRA FIRMA', -67.5, 9.55], ['FLORIDA', -81.3, 25.05], ['YUCATAN', -84.9, 14.2]] };
const C = { sea: '#d9d3b4', wash: 'rgba(38,92,110,', land: '#efe1bb', ink: '#27333a', verm: '#b5351c', rhumb: 'rgba(120,96,48,.32)', gold: '#a87a22' };
const HUDC = { sea: '#17465a', land: '#e2d0a0', ink: '#0c2735' };

const LONDON_AT = toWorld(LONDON.lon, LONDON.lat);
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
    const id = chartAt(info.x).id, span = 330, k = w / span; g.fillStyle = HUDC.sea; g.fillRect(0, 0, w, hh);
    if (!lands[id] && info.coast) setCoast(id, info.coast); const land = lands[id];
    if (land) { g.save(); g.translate(R, R); g.scale(k, k); g.translate(-info.x, -info.z); g.fillStyle = HUDC.land; g.strokeStyle = HUDC.ink; g.lineWidth = 1.2 / k; g.fill(land); g.stroke(land); g.restore(); }
    const L = (CHARTS[id].far ? null : pointTo(info, LONDON_AT)) || toWorld(CHARTS[id].port.lon, CHARTS[id].port.lat);
    const P = (x, z) => [R + (x - info.x) * k, R + (z - info.z) * k];
    if (Math.hypot(L.x - info.x, L.z - info.z) * k > R - 9) { const a = Math.atan2(L.z - info.z, L.x - info.x); g.save(); g.translate(R + Math.cos(a) * (R - 9), R + Math.sin(a) * (R - 9)); g.fillStyle = '#f3d27a'; g.strokeStyle = HUDC.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, 5); g.lineTo(-5, -1); g.lineTo(0, -6); g.lineTo(5, -1); g.lineTo(5, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } else dot(...P(L.x, L.z), '#f3d27a', 4.5); // a little house: the way home
    for (const a of game.searchAreas()) { const c = toWorld(a.lon, a.lat); if (chartAt(c.x).id !== id) continue; const [x, y] = P(c.x, c.z); if (Math.hypot(x - R, y - R) > R + a.radius * k) continue; const on = target?.radius && Math.hypot(target.x - c.x, target.z - c.z) < 1; g.beginPath(); g.arc(x, y, a.radius * k, 0, 7); g.fillStyle = on ? 'rgba(226,85,58,.2)' : 'rgba(243,210,122,.13)'; g.fill(); g.setLineDash([4, 3]); g.lineWidth = 1.6; g.strokeStyle = on ? '#ff8a6c' : '#f3d27a'; g.stroke(); g.setLineDash([]); }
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

/** A canvas that pans, pinches and zooms. Points are world units; paint(g, w, h, X, Y, k) draws, tap(ex, ey, X, Y, k) answers a tap. */
function mapView({ box: [x0, z0, x1, z1], max, label, first, paint, tap }) {
  const m = { view: null, cv: null }; let raf = 0;
  const clampView = () => { const { w, h: hh } = fit(m.cv), v = m.view, min = Math.min(w / (x1 - x0), hh / (z1 - z0)) * 0.92; v.k = Math.max(min, Math.min(max, v.k)); v.x = Math.max(x0, Math.min(x1, v.x)); v.z = Math.max(z0, Math.min(z1, v.z)); };
  const map = () => { const { w, h: hh } = fit(m.cv), v = m.view; return [(x) => w / 2 + (x - v.x) * v.k, (z) => hh / 2 + (z - v.z) * v.k, v.k]; };
  m.redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    if (!m.cv?.isConnected) return; const { w, h: hh, d } = fit(m.cv), g = m.cv.getContext('2d'); if (!w) return;
    if (!m.view) { m.view = first(w, hh); clampView(); }
    g.setTransform(d, 0, 0, d, 0, 0); paint(g, w, hh, ...map());
  }); };
  m.zoom = (f, cx, cy) => { if (!m.view) return; const { w, h: hh } = fit(m.cv), v = m.view, k0 = v.k; cx ??= w / 2; cy ??= hh / 2; const wx = v.x + (cx - w / 2) / k0, wz = v.z + (cy - hh / 2) / k0; v.k *= f; clampView(); v.x = wx - (cx - w / 2) / v.k; v.z = wz - (cy - hh / 2) / v.k; clampView(); m.redraw(); };
  m.go = (x, z, k) => { if (!m.view) return; Object.assign(m.view, { x, z, k: k ?? m.view.k }); clampView(); m.redraw(); };
  m.whole = () => { const { w, h: hh } = fit(m.cv); m.go((x0 + x1) / 2, (z0 + z1) / 2, Math.min(w / (x1 - x0), hh / (z1 - z0))); };
  m.build = (me) => {
    const cv = m.cv = h('canvas', { tabindex: '0', 'aria-label': `${label}. Drag to move, pinch or scroll to zoom.` }), ptr = new Map(); let moved = 0;
    cv.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic */ } if (ptr.size === 1) moved = 0; });
    cv.addEventListener('pointermove', (e) => {
      const p = ptr.get(e.pointerId); if (!p || !m.view) return; const x = e.offsetX, y = e.offsetY; moved += Math.abs(x - p.x) + Math.abs(y - p.y);
      if (ptr.size === 2) { const o = [...ptr].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(x - o.x, y - o.y); m.zoom(b / Math.max(1, a), (x + o.x) / 2, (y + o.y) / 2); } else { m.view.x -= (x - p.x) / m.view.k; m.view.z -= (y - p.y) / m.view.k; clampView(); m.redraw(); }
      p.x = x; p.y = y;
    });
    const up = (e) => { if (ptr.delete(e.pointerId) && moved < 10 && e.type === 'pointerup' && m.view) { tap(e.offsetX, e.offsetY, ...map()); m.redraw(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); m.zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
    cv.addEventListener('keydown', (e) => { if (!m.view) return; const s = 60 / m.view.k, q = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (q) { m.go(m.view.x + q[0], m.view.z + q[1]); e.preventDefault(); } if (e.key === '+' || e.key === '=') m.zoom(1.3); if (e.key === '-') m.zoom(0.77); });
    m.redraw();
    return h('div.chart-wrap', null, cv, h('div.zoom', null, h('button', { 'aria-label': 'Zoom in', onClick: () => m.zoom(1.4) }, icon('plus')), h('button', { 'aria-label': 'Zoom out', onClick: () => m.zoom(1 / 1.4) }, icon('minus')), h('button', { 'aria-label': 'Whole map', onClick: m.whole }, icon('chart')), h('button', { 'aria-label': me.label, onClick: () => m.go(me.x, me.z, Math.max(m.view?.k || 0, me.k)) }, icon('target'))));
  };
  m.life = { onOpen() { addEventListener('resize', m.redraw); if (document.fonts?.ready) document.fonts.ready.then(m.redraw); }, onClose() { removeEventListener('resize', m.redraw); } };
  return m;
}
/** Writes names beside marks without letting them run into each other. */
const labeller = (g, w, boxes, size = 13) => (t, x, y, col, bold) => {
  g.font = `${bold ? '700 ' : ''}${size}px Alegreya, Georgia, serif`; const tw = g.measureText(t).width;
  for (const [lx, ly] of [[x + 9, y + 4], [x - 9 - tw, y + 4], [x - tw / 2, y - 10], [x - tw / 2, y + 19]]) {
    const b = [lx - 2, ly - 11, lx + tw + 2, ly + 4]; if (b[0] < 0 || b[2] > w || boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
    boxes.push(b); g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(239,225,187,.9)'; g.strokeText(t, lx, ly); g.fillStyle = col; g.fillText(t, lx, ly); g.textAlign = 'center'; return true;
  }
  return false;
};
const arrowhead = (g, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(7, -1, 4.5, 9); g.lineTo(-4.5, 9); g.quadraticCurveTo(-7, -1, 0, -11); g.fillStyle = '#17465a'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); g.restore(); };

const placeName = (q) => PLACE[q.id] || q.name;
/** The streets of a town. Tap a house to be shown the way. */
export function townSheet(ui) {
  const { game } = ui, info = ui.info, b = info.mapBounds, list = info.markers, goal = game.objective().building; let sel = list.find((q) => q.id === info.way) || null;
  const bar = h('div.chart-info'), extra = h('div.chart-extra');
  const setInfo = () => {
    bar.textContent = ''; extra.textContent = '';
    if (!sel) { const g = list.find((q) => q.id === goal); bar.append(h('strong', null, g ? `Your goal: ${placeName(g)}` : info.town || 'London'), h('span', null, 'Tap a house to be shown the way.')); return; }
    bar.append(h('strong', null, placeName(sel)), h('span', null, sel.name === placeName(sel) ? '' : sel.name)); const on = info.way === sel.id;
    extra.append(h('button.btn.primary', { data: { k: 'way' }, onClick: () => { const id = on ? null : sel.id; ui.choose(() => { ui.bus.emit('way', { id }); if (id) ui.toast(`Follow the golden trail to ${placeName(sel).replace(/^The /, 'the ')}.`, 'place'); }); } }, icon('pin'), on ? 'Stop showing the way' : 'Show me the way'));
  };
  const M = mapView({ box: [b.minX, b.minZ, b.maxX, b.maxZ], max: 7, label: `Map of ${info.town || 'London'}`, first: (w, hh) => { const k = Math.max(Math.min(w / (b.maxX - b.minX), hh / (b.maxZ - b.minZ)), 1.75); return { x: (b.minX + b.maxX) / 2, z: hh / k < 200 ? info.z - 30 : (b.minZ + b.maxZ) / 2, k }; },
    paint(g, w, hh, X, Y, k) {
      g.fillStyle = '#cdb88a'; g.fillRect(0, 0, w, hh); g.imageSmoothingQuality = 'high'; g.drawImage(info.mapImage, X(b.minX), Y(b.minZ), (b.maxX - b.minX) * k, (b.maxZ - b.minZ) * k);
      const boxes = list.map((q) => [X(q.x) - 6, Y(q.z) - 6, X(q.x) + 6, Y(q.z) + 6]), label = labeller(g, w, boxes, 14.5);
      for (const q of [...list].sort((p, o) => (o === sel) - (p === sel) || (o.id === goal) - (p.id === goal))) {
        const x = X(q.x), y = Y(q.z), hot = q.id === goal; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fillStyle = hot ? C.verm : '#17465a'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
        if (q === sel) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.lineWidth = 2.5; g.strokeStyle = C.verm; g.stroke(); }
        label(q.name.replace("The Mermaid's Elbow", 'Tavern').replace('Harbour Office', 'Harbour'), x, y, hot ? C.verm : C.ink, true);
      }
      arrowhead(g, X(info.x), Y(info.z), info.heading);
    },
    tap(ex, ey, X, Y) { let best = null, bd = 34; for (const q of list) { const d = Math.hypot(X(q.x) - ex, Y(q.z) - ey); if (d < bd) { bd = d; best = q; } } sel = best; setInfo(); } });
  return { kind: 'place', cls: 'chart', title: info.town || 'London', icon: 'pin', kicker: 'The streets', ...M.life, build() { setInfo(); return { body: M.build({ x: info.x, z: info.z, k: 2.4, label: 'Centre on me' }), foot: [bar, extra, h('button.linky', { data: { k: 'seas' }, onClick: () => ui.choose(() => ui.openMap()) }, CHARTS[chartAt(game.state.pos.x).id].name.replace('Seas', 'seas'))] }; } };
}

/** A dotted line from the ship to a pin. */
function drawCourse(g, { line, way }, X, Y) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); line.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z))));
  g.lineWidth = 5; g.strokeStyle = 'rgba(246,236,208,.75)'; g.stroke(); g.setLineDash([1, 7]); g.lineWidth = 3.4; g.strokeStyle = C.verm; g.stroke(); g.setLineDash([]);
  const x = X(way.x), y = Y(way.z); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 21); g.lineWidth = 2.4; g.strokeStyle = C.ink; g.stroke(); g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 14, y - 17); g.lineTo(x, y - 12); g.closePath(); g.fillStyle = C.verm; g.fill(); g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fillStyle = C.ink; g.fill(); g.restore();
}
/** The sea chart. Tap a mark, a ring or any water, and the helmsman will sail there. local: opens on the waters round the ship. */
export function chartSheet(ui, { local = false, chart = null } = {}) {
  const { game } = ui, here = chartAt(game.state.pos.x), CH = chart || here, away = CH !== here, home = CH.id === 'home', port = CH.port, legs = chain(here.id, CH.id), own = home || !!CH.far; // away: another chart, unrolled to look at. legs: the ways there, null when no ship can simply sail. own: the first harbour is home, or stands for it
  const NW = toWorld(CH.bounds.west, CH.bounds.north, CH), SE = toWorld(CH.bounds.east, CH.bounds.south, CH), W = SE.x - NW.x, H = SE.z - NW.z, sea = ui.mode === 'sea' && !away, on = (p) => chartAt(p.x) === CH;
  const lie = away ? port : portNear(game.state.pos.x, game.state.pos.z);   // the harbour that she lies in, or is nearest to
  const me = sea ? { x: ui.info?.x ?? game.state.pos.x, z: ui.info?.z ?? game.state.pos.z, h: ui.info?.heading ?? 0 } : { ...toWorld(lie.lon, lie.lat), h: Math.PI / 2 };
  const me0 = away ? (ui.mode === 'sea' ? { x: ui.info?.x ?? game.state.pos.x, z: ui.info?.z ?? game.state.pos.z } : { x: game.state.pos.x, z: game.state.pos.z }) : me;   // where the ship is, on whatever chart
  const others = Object.values(CHARTS).filter((c) => c !== CH && (c === here || !c.far || game.state.west?.crossings));
  let sel = null, pin = null;   // sel: the mark that was tapped, pin: the point to sail to { x, z, name, home?, way?, line?, length? }
  let tgt; const marks = game.chartMarks().map((m) => ({ ...m, ...toWorld(m.lon, m.lat) })).filter(on), obj = game.objective(); tgt = obj.target && { ...toWorld(obj.target.lon, obj.target.lat), radius: obj.target.radius }; if (tgt && !on(tgt)) tgt = null;
  const areas = game.searchAreas().map((a) => ({ ...a, kind: 'area', ...toWorld(a.lon, a.lat) })).filter(on);
  const was = game.state.course && { ...game.state.course };   // the course she is on when the chart is opened
  const infoBar = h('div.chart-info'), extra = h('div.chart-extra');
  const LON = toWorld(port.lon, port.lat), L = own ? { ...toWorld(port.lon + (home ? -0.12 : 0.05), port.lat), kind: 'london', name: port.short } : { ...LON, kind: 'dock', id: port.id, name: port.short, full: port.name };
  /** The harbours of this chart, with the sign of a little house. The first one is home. */
  const docks = [L, ...CH.harbours.slice(1).map((p) => ({ ...toWorld(p.lon, p.lat), kind: 'dock', id: p.id, name: p.short, full: p.name }))], lies = (d) => (d === L ? port : CH.harbours.find((p) => p.id === d.id)) === lie;
  function paint(g, w, hh, X, Y, k) {
    const land = lands[CH.id]; g.fillStyle = C.sea; g.fillRect(0, 0, w, hh);
    // rhumb lines from three roses
    g.lineWidth = 0.7; g.strokeStyle = C.rhumb; g.beginPath();
    for (const [lon, lat] of rosesOf(CH.id)) { const p = toWorld(lon, lat, CH); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.moveTo(X(p.x), Y(p.z)); g.lineTo(X(p.x) + Math.cos(a) * 4000, Y(p.z) + Math.sin(a) * 4000); } }
    g.stroke();
    if (land) {
      g.save(); g.translate(X(0), Y(0)); g.scale(k, k); g.lineJoin = 'round';
      for (const [lw, a] of [[22, 0.09], [13, 0.11], [6, 0.16]]) { g.lineWidth = lw / k; g.strokeStyle = `${C.wash}${a})`; g.stroke(land); }
      g.fillStyle = C.land; g.fill(land); g.lineWidth = 1.5 / k; g.strokeStyle = C.ink; g.stroke(land); g.restore();
    } else { g.fillStyle = C.ink; g.font = 'italic 16px "IM Fell English", Georgia, serif'; g.textAlign = 'center'; g.fillText('The coast is still being drawn', w / 2, 28); }
    // graticule border labels
    g.fillStyle = 'rgba(39,51,58,.6)'; g.font = '11px Alegreya, Georgia, serif'; g.textAlign = 'left';
    const B = CH.bounds, step = CH.step, up = (v) => Math.ceil(v / step) * step;
    for (let la = up(B.south); la <= B.north; la += step) { const y = Y(toWorld(B.west, la, CH).z); g.fillText(`${la}°`, 5, y - 3); g.fillRect(0, y, 8, 1); }
    g.textAlign = 'center'; for (let lo = up(B.west); lo <= B.east; lo += step) { const x = X(toWorld(lo, B.south, CH).x); g.fillRect(x, hh - 8, 1, 8); if (x > 24) g.fillText(lo === 0 ? '0°' : `${Math.abs(lo)}°${lo < 0 ? 'W' : 'E'}`, x, hh - 11); }
    for (const a of areas) { const on = tgt?.radius && Math.hypot(a.x - tgt.x, a.z - tgt.z) < 1; g.beginPath(); g.arc(X(a.x), Y(a.z), a.radius * k, 0, 7); g.fillStyle = on ? 'rgba(181,53,28,.13)' : 'rgba(168,122,34,.13)'; g.fill(); g.lineWidth = sel === a ? 3 : 1.7; g.strokeStyle = on || sel === a ? C.verm : C.gold; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]); }
    const go = pin?.line ? pin : !pin && was?.line ? was : null; if (go) drawCourse(g, go, X, Y);
    const boxes = [];
    const label = labeller(g, w, boxes);
    for (const L of docks) {
      g.fillStyle = C.verm; g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.rect(X(L.x) - 5, Y(L.z) - 4, 10, 8); g.moveTo(X(L.x) - 3, Y(L.z) - 4); g.lineTo(X(L.x), Y(L.z) - 11); g.lineTo(X(L.x) + 3, Y(L.z) - 4); g.fill(); g.stroke();
      boxes.push([X(L.x) - 8, Y(L.z) - 12, X(L.x) + 8, Y(L.z) + 8]); label(L.name, X(L.x), Y(L.z), C.ink, true); if (sel === L) { g.beginPath(); g.arc(X(L.x), Y(L.z) - 2, 14, 0, 7); g.lineWidth = 2.5; g.strokeStyle = C.verm; g.stroke(); }
    }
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
    for (const [t, lon, lat] of landsOf(CH.id)) { const p = toWorld(lon, lat, CH), fs = Math.max(11, Math.min(22, 70 * k + 4)), x = X(p.x), y = Y(p.z); g.font = `${fs}px "IM Fell English", Georgia, serif`; const tw = g.measureText(t).width / 2, b = [x - tw, y - fs, x + tw, y + 4]; if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; boxes.push(b); g.save(); g.fillStyle = 'rgba(110,80,40,.8)'; g.fillText(t, x, y); g.restore(); }
    for (const r of Object.values(REGIONS)) { if ((r.chart || 'home') !== CH.id) continue; const p = toWorld(...r.at), fs = Math.max(13, Math.min(24, 60 * k + 8)), x = X(p.x), y = Y(p.z); g.font = `italic ${fs}px "IM Fell English", Georgia, serif`; const tw = g.measureText(r.name).width / 2, b = [x - tw, y - fs, x + tw, y + 4]; if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; boxes.push(b); g.fillText(r.name, x, y); }
    if (tgt && !tgt.radius) { g.beginPath(); g.arc(X(tgt.x), Y(tgt.z), 13, 0, 7); g.lineWidth = 2.5; g.strokeStyle = C.verm; g.setLineDash([5, 3]); g.stroke(); g.setLineDash([]); }
    if (sea) arrowhead(g, X(me.x), Y(me.z), me.h);
  }
  const setInfo = () => {
    infoBar.textContent = ''; pilot(); const far = pin?.way ? h('span.far', null, trip(pin.length)) : null;
    if (docks.includes(sel)) { add(infoBar, [h('strong', null, sel === L ? port.name : sel.full), h('span', null, !legs ? 'On the other side of the ocean.' : !away && lies(sel) && !sea ? 'You are here.' : sea || legs.length ? 'The helmsman knows the way.' : been(sel) ? 'She can sail there from here.' : 'A harbour that you have never seen.'), far]); return; }
    if (!sel && pin) { add(infoBar, [h('strong', null, cap(pin.name)), h('span', null, pin.way && Math.hypot(pin.way.x - pin.x, pin.way.z - pin.z) > 40 ? 'She will lie off the nearest shore.' : 'Open water.'), far]); return; }
    if (sel) add(infoBar, [h('strong', null, sel.name), h('span', null, sel.kind === 'sight' ? 'Drawn in your Rutter' : sel.kind === 'area' ? `Somewhere in the ring, ${sel.hint}.` : sel.hint ? `Rumoured ${sel.hint}` : sel.kind === 'pirate' ? 'Wanted by the Admiralty' : 'Commission'), far]);
    if (sel) { const id = sel.kind === 'area' ? `area:${sel.sight}` : game.state.quests.active.some((q) => q.id === sel.id) ? sel.id : null; if (id) { const on = game.state.quests.tracked === id; infoBar.append(h('button.btn.small', { 'aria-pressed': String(on), data: { k: 'follow' }, onClick: () => { game.track(on ? null : id); const o = game.objective().target; tgt = o && { ...toWorld(o.lon, o.lat), radius: o.radius }; setInfo(); redraw(); } }, on ? 'Following' : 'Follow this')); } }
    else infoBar.append(h('strong', null, obj.title || 'Free sailing'), h('span', null, `${obj.text ? `${obj.text.replace(/([^.?!])$/, '$1.')} ` : ''}Tap any place to sail there.`));
  };
  /** Has she ever put in there? */
  const been = (d) => { const id = d === L ? port.id : d.id; return id === 'london' || (id === 'amsterdam' ? game.state.low.ashore : id === 'santiago' ? game.state.west.crossings : game.state.towns[id]?.ashore); };
  const cap = (t) => t[0].toUpperCase() + t.slice(1), plain = (r) => r.name.replace(/^The /, 'the ');
  const trip = (length) => { const secs = length / (game.shipStats().speed * CRUISE * 0.75), days = secs / TUNE.day.sea; return `${days < 1 ? 'Under a day' : `About ${plural(Math.round(days), 'day')}`}, ${secs < 60 ? 'under a minute' : `${Math.round(secs / 60)} min`}`; };
  /** What a tapped point is called: by the nearest thing on the chart, or else by its waters. */
  const nameOf = (x, z) => { let best = null, bd = 95; for (const m of marks) { const d = Math.hypot(m.x - x, m.z - z); if (m.kind === 'sight' && d < bd) { bd = d; best = m; } } return best ? `the water near ${best.name.replace(/^The /, 'the ')}` : plain(REGIONS[regionAt(x, z)]); };
  /** The helmsman works out the way to the pin. The sheet is drawn first, because a slow phone needs a moment for it. */
  const plot = (p = pin) => { if (!p || !lands[CH.id]) return; if (away) { if (legs) { p.length = voyageLength(me0, p); p.way ||= { x: p.x, z: p.z }; setInfo(); } return; } setTimeout(async () => { const helm = (ui.ctx.helms ||= {})[CH.id] ||= (await import('../world/helm.js')).createHelm([], CH); if (pin !== p && was !== p) return; const off = !on(p) && firstLeg(me, p, ((r) => (c) => r(c.x, c.z))(helm.reach(me.x, me.z))), g = off || p; const way = on(p) && p.home ? helm.home : helm.to(g.x, g.z, me), line = way?.path(me.x, me.z); if (line) Object.assign(p, { way, line: line.points, length: line.length + (off ? voyageLength(off, p) : 0) }); setInfo(); redraw(); }, 30); };
  const course = () => game.state.course, going = (p) => course() && p && Math.hypot(course().x - p.x, course().z - p.z) < 1;
  const sailTo = (p) => () => ui.choose(() => ui.bus.emit('course', { to: p && { x: p.x, z: p.z, name: p.name, home: !!p.home, dock: p.dock } }));
  /** At sea: sail to the pin, sail home, or let a pilot bring her home while you sleep. In London: a course for when she casts off. */
  function pilot() {
    extra.textContent = ''; if (!legs) return;
    if (ui.mode !== 'sea') {
      if (lies(sel || {}) || !pin) { if (sel) extra.append(h('button.btn', { data: { k: 'town' }, onClick: () => ui.choose(() => ui.openTown()) }, icon('pin'), 'See the streets')); return; }
      const on = going(pin); add(extra, [h('button.btn', { class: on ? '' : 'primary', data: { k: 'set' }, onClick: () => { game.state.course = on ? null : { x: pin.x, z: pin.z, name: pin.name, home: !!pin.home, dock: pin.dock }; ui.audio.play('page'); setInfo(); redraw(); } }, icon('anchor'), on ? 'Clear this course' : 'Set this course'), on ? h('p.note', null, 'The helmsman steers there as soon as you cast off.') : null]); return;
    }
    const refuge = game.G.refuge(), q = game.pilotQuote(), sailing = ui.info?.helm, home = CH.far ? { x: LON.x, z: LON.z, name: port.short, home: true } : { ...LONDON_AT, name: 'London', home: true }, atHome = refuge === LONDON;
    const ask = () => { extra.textContent = ''; add(extra, [h('p', null, `The pilot takes ${q.fee} crowns${q.fee < q.full ? ', which is all you have,' : ''} and brings you ${atHome ? 'home' : `into ${refuge.short}`} at once. ${Math.ceil(q.days)} days pass${q.short ? ', and he brings food and water' : ''}.`), h('div.row', null, h('button.btn.primary', { data: { k: 'pilot-go' }, onClick: () => ui.choose(() => game.pilotHome()) }, atHome ? 'Take me home' : 'Take me there'), h('button.btn', { data: { k: 'pilot-no' }, onClick: pilot }, 'Not yet'))]); };
    const wheel = h('button.btn', { data: { k: 'wheel' }, onClick: sailTo(null) }, icon('close'), 'Take the wheel');
    const toHome = (cls) => h('button.btn', { class: cls, data: { k: 'home' }, onClick: sailTo(home) }, icon('home'), (own && sel === L) || CH.far ? `Sail to ${port.short}` : 'Sail home'), byPilot = () => h('button.btn', { disabled: !q.ok, data: { k: 'pilot' }, onClick: ask }, atHome ? 'Pay a pilot' : `Pilot to ${refuge.short}`, money(q.fee));
    if (pin && !(own && sel === L)) { add(extra, [h('div.row', null, sailing && going(pin) ? wheel : h('button.btn.primary', { data: { k: 'sail' }, onClick: sailTo(pin) }, icon('anchor'), 'Sail here'), toHome(''))]); return; }
    add(extra, [h('div.row', null, sailing ? wheel : course() && !course().home ? h('button.btn.primary', { data: { k: 'on' }, onClick: sailTo(course()) }, icon('anchor'), 'Sail on') : null, sailing?.home ? null : toHome(sailing || (course() && !course().home) ? '' : 'primary'), CH.far ? null : byPilot()), !CH.far && !q.ok ? h('p.note', null, q.why) : null]);
  }
  const first = (w, hh) => { if (local) return { x: me.x, z: me.z, k: Math.max(0.3, Math.min(w, hh) / 900) }; if (!tgt || !sea) return { x: sea ? me.x : (NW.x + SE.x) / 2, z: sea ? me.z : (NW.z + SE.z) / 2, k: sea ? Math.max(0.13, Math.min(w / W, hh / H)) : Math.min(w / W, hh / H) }; const xs = [tgt.x, me.x, L.x], zs = [tgt.z, me.z, L.z], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, k: Math.min(0.5, w / (x1 - x0 + 260) * 0.8, hh / (z1 - z0 + 260) * 0.8) }; };
  const M = mapView({ box: [NW.x, NW.z, SE.x, SE.z], max: 0.9, label: 'Chart', first, paint,
    tap(ex, ey, X, Y, k) {
      let best = null, bd = 26; for (const m of [...docks, ...marks]) { const q = Math.hypot(X(m.x) - ex, Y(m.z) - ey) - (docks.includes(m) ? 6 : 0); if (q < bd) { bd = q; best = m; } }
      if (!best) for (const a of areas) { const q = Math.hypot(X(a.x) - ex, Y(a.z) - ey); if (q < a.radius * k && q < bd + 500) { bd = q - 500; best = a; } }
      sel = best; const x = (ex - X(0)) / k, z = (ey - Y(0)) / k; pin = !sel ? { x, z, name: nameOf(x, z) } : own && sel === L ? { x: LON.x, z: LON.z, name: port.short, home: true } : sel.kind === 'dock' ? { x: sel.x, z: sel.z, name: sel.name, dock: sel.id } : sel.kind === 'area' ? { x, z, name: sel.name } : { x: sel.x, z: sel.z, name: sel.name };
      setInfo(); plot();
    } }), redraw = M.redraw;
  return { kind: 'place', cls: 'chart', title: local ? 'These Waters' : CH.name, icon: 'chart', kicker: `${marks.filter((m) => m.kind === 'sight').length} of ${game.placesOn(CH.id).sights.length} sights drawn`,
    onOpen() { M.life.onOpen(); loadChart(CH.id).then(() => { redraw(); plot(was); }); }, onClose: M.life.onClose,
    build() { setInfo(); return { body: M.build({ x: me.x, z: me.z, k: 0.3, label: sea ? 'Centre on ship' : `Centre on ${lie.short}` }), foot: [infoBar, extra, h('p.note.charts', null, 'Unroll: ', others.flatMap((o, i) => [i ? ', ' : null, h('button.linky', { data: { k: 'other', chart: o.id }, onClick: () => ui.choose(() => ui.openMap({ chart: o })) }, o.name.replace(/^The /, 'the '))]).filter(Boolean))].filter(Boolean) }; } };
}
export { toGeo };
