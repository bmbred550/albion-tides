/** The sky tonight: a round chart of what stands over the captain's head at this place, on this night, hour by hour. The reckoning is js/world/heavens.js. */
import { h, icon } from './dom.js';
import { MONTHS, dateOf, clockText } from '../game/calendar.js';
import { CONSTELLATIONS, NAMED } from '../game/data/constellations.js';
import { heavens, apply, vec, sunHeight, sunTimes, moonName, NEW_STAR, DARK } from '../world/heavens.js';
import { STARS64 } from '../world/stars-data.js';
import { toGeo } from '../core/geo.js';

const R = 330, RAD = Math.PI / 180, FAINT = 4.6;
let stars = null;
function catalogue() {
  if (stars) return stars; stars = []; const raw = atob(STARS64), b = (i) => raw.charCodeAt(i);
  for (let i = 0; i < raw.length; i += 6) { const mag = b(i + 4) / 30 - 2; if (mag > FAINT) break; let d = b(i + 2) | (b(i + 3) << 8); if (d > 32767) d -= 65536; stars.push({ v: vec((b(i) | (b(i + 1) << 8)) / 65536 * 360, d / 32767 * 90), mag, bv: b(i + 5) / 85 - 0.5 }); }
  return stars;
}
/** Zenith in the middle, horizon at the rim, north at the top. East is on the left, because a sky is looked at from below. */
const spot = ([x, y, z]) => { const r = R * (90 - Math.asin(Math.max(-1, Math.min(1, y))) / RAD) / 90, l = Math.hypot(x, z) || 1; return [-x / l * r, z / l * r]; };
const tint = (bv) => (bv > 1.2 ? '#ffd2a0' : bv > 0.6 ? '#fff0cf' : '#dfe9ff');

function draw(cv, sky) {
  const z = innerWidth < 700 ? 1.75 : 1, px = (font) => font.replace(/\d+(?=px)/, (n) => Math.round(n * z));      // a phone shows the chart at half its size
  const d = 2, pad = 38, size = (R + pad) * 2, g = cv.getContext('2d'); cv.width = cv.height = size * d; g.setTransform(d, 0, 0, d, 0, 0); g.translate(R + pad, R + pad);
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#0e1e3a'; g.fill(); g.save(); g.clip();
  g.strokeStyle = 'rgba(160,190,230,.14)'; g.lineWidth = 1; for (const a of [30, 60]) { g.beginPath(); g.arc(0, 0, R * (90 - a) / 90, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(214,184,112,.62)'; g.lineWidth = 1.4 * z ** 0.6; const names = [];
  for (const c of CONSTELLATIONS) {
    let sum = [0, 0, 0], n = 0, up = 0;
    for (const line of c.lines) { g.beginPath(); let on = false; for (const [ra, dec] of line) { const v = apply(sky.eq, vec(ra, dec)); n++; if (v[1] > 0) up++; sum = sum.map((q, i) => q + v[i]); if (v[1] < -0.12) { on = false; continue; } const [x, y] = spot(v); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } g.stroke(); }
    const l = Math.hypot(...sum), v = sum.map((q) => q / l); if (c.name && up > n * 0.6 && v[1] > 0.08) names.push([c.name, ...spot(v), '#d9bf82', 'italic 15px']);
  }
  const dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  for (const s of catalogue()) { const v = apply(sky.eq, s.v); if (v[1] > 0) dot(...spot(v), Math.max(0.7, 4.6 - 0.95 * (s.mag + 0.5)) * (z > 1 ? 1.3 : 0.9), tint(s.bv)); }
  g.restore();
  const first = [], label = (name, v, c = '#fff', font = '15px', off = 11) => { const [x, y] = spot(v); first.push([name, x + off, y, c, font, 'left']); };
  for (const p of sky.planets) if (p.dir[1] > 0) { const [x, y] = spot(p.dir); dot(x, y, 5.5, '#ffd873'); g.strokeStyle = '#0e1e3a'; g.lineWidth = 1; g.stroke(); label(p.name, p.dir, '#ffd873', 'bold 16px'); }
  if (sky.nova < 5) { const v = apply(sky.eq, NEW_STAR.eq); if (v[1] > 0) { dot(...spot(v), 6, '#ffb38a'); label(NEW_STAR.name, v, '#ffb38a', 'bold 16px'); } }
  if (sky.moon[1] > 0) {
    const [x, y] = spot(sky.moon), [sx, sy] = spot(sky.sun), a = Math.atan2(sy - y, sx - x), r = 13, k = 2 * sky.lit - 1; g.save(); g.translate(x, y); g.rotate(a); dot(0, 0, r, '#33415f');
    g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, r * Math.abs(k), r, 0, Math.PI / 2, -Math.PI / 2, k < 0); g.fillStyle = sky.eclipse > 0.5 ? '#a8492c' : '#fff6d8'; g.fill(); g.restore(); label('The Moon', sky.moon, '#fff6d8', 'bold 16px', 18);
  }
  for (const [n, ra, dec] of NAMED) { const v = apply(sky.eq, vec(ra, dec)); if (v[1] > 0.06) label(n, v, '#cfdcf5', '14px'); }
  const taken = []; g.textBaseline = 'middle';                                                            // names never cover one another: the first one stays
  for (const [t, x, y, c, font, align = 'center'] of [...first, ...names]) {
    g.font = `${px(font)} Alegreya, Georgia, serif`; const w = g.measureText(t).width; let l = align === 'left' ? x : x - w / 2; if (align === 'left' && Math.hypot(l + w, y) > R + 4) l = x - w - 24 * z ** 0.4;
    const b = [l - 2, y - 9 * z, l + w + 2, y + 9 * z]; if (taken.some((q) => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue; taken.push(b);
    g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(10,22,44,.8)'; g.strokeText(t, l, y); g.fillStyle = c; g.fillText(t, l, y);
  }
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.lineWidth = 4; g.strokeStyle = '#a2731c'; g.stroke(); g.fillStyle = '#5a3d12'; g.font = px('bold 18px') + ' Alegreya, Georgia, serif'; g.textAlign = 'center';
  for (const [t, x, y] of [['N', 0, -1], ['S', 0, 1], ['E', -1, 0], ['W', 1, 0]]) g.fillText(t, x * (R + 18), y * (R + 18));
}
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const where = ([x, y, z]) => (y > 0.94 ? 'overhead' : `${y < 0.3 ? 'low' : y > 0.7 ? 'high' : 'half-way up'} in the ${WAYS[Math.round(Math.atan2(x, -z) / (Math.PI / 4) + 8) % 8]}`);
const oclock = (x) => { const q = Math.round(x * 4) / 4, m = (q % 1) * 60, k = Math.floor(q); return `${k % 12 || 12}${m ? `:${m}` : ''} ${k % 24 < 12 ? 'am' : 'pm'}`; };
/** The first dark hour from now on; midnight where the summer night never gets dark. */
function nightfall(day, lat, lon) { if (sunHeight(day, lat, lon) < DARK) return day; for (let d = day; d < day + 1; d += 1 / 96) if (sunHeight(d, lat, lon) < DARK - 0.12) return d; return Math.ceil(day); }

export function skySheet(ui) {
  const s = ui.game.state, at = toGeo(s.pos.x, s.pos.z), start = nightfall(s.day, at.lat, at.lon), now = start === s.day; let t = start;
  return { kind: 'place', cls: 'skychart', icon: 'moonstar', kicker: now ? 'Over your head' : 'As soon as it is dark', title: 'The sky tonight',
    build({ refresh }) {
      const sky = heavens(t, at.lat, at.lon), d = dateOf(t), cv = h('canvas.sky', { role: 'img', 'aria-label': 'Chart of the stars above the horizon' }), sun = sunTimes(t, at.lat, at.lon), high = sky.sun[1]; draw(cv, sky);
      const move = (n) => () => { t += n / 24; refresh(); }, seen = sky.planets.filter((p) => p.dir[1] > 0.03 && p.mag < 3), list = seen.map((p) => `${p.name} is ${where(p.dir)}`);
      return { body: [
        h('div.cal-head', null, h('button.step', { 'aria-label': 'An hour earlier', data: { k: 'earlier' }, disabled: t - start < -0.5, onClick: move(-1) }, icon('back')), h('h3', null, `${d.d} ${MONTHS[d.month]}, ${clockText(t)}`), h('button.step.next', { 'aria-label': 'An hour later', data: { k: 'later' }, disabled: t - start > 0.5, onClick: move(1) }, icon('back'))),
        cv,
        high > 0 ? h('p.callout', null, 'The sun is up: the stars are there, but nobody can see them.') : high > DARK ? h('p.callout', null, 'It is still twilight. Only the brightest of these can be seen.') : null,
        h('p', null, `${sky.moon[1] > 0 ? `The Moon is ${where(sky.moon)} (${moonName(sky)}).` : 'The Moon is not up.'} ${list.length ? `${list.join('. ')}.` : 'No planet is up.'}`),
        h('p.note', null, sun ? `Here the sun rises at about ${oclock(sun.rise)} and sets at about ${oclock(sun.set)} at this time of year.` : 'At this time of year the sun does not keep hours here.'),
        h('p.note', null, 'This is the real sky of this night, over this place. North is at the top and east on the left, as when you lie on your back. To see it, drag up on the screen at night. At sea, shorten sail first: the night then passes more slowly.')],
        foot: h('button.btn.wide', { data: { k: 'calendar' }, onClick: () => ui.choose(() => ui.openCalendar()) }, icon('sun'), 'Calendar') };
    } };
}
