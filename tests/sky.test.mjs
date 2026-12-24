/** The real sky: checked against places that the open library astronomy-engine gives for the same hours, and against what every almanac says. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { heavens, apply, vec, sunTimes, sunHeight, moonName, novaMag, DARK } from '../js/world/heavens.js';
import { STARS64 } from '../js/world/stars-data.js';
import { CONSTELLATIONS, NAMED } from '../js/game/data/constellations.js';
import { dayOf } from '../js/game/calendar.js';
import { rig } from './helpers.mjs';

const RAD = Math.PI / 180, angle = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) / RAD;
const alt = (v) => Math.asin(v[1]) / RAD, star = (n) => { const [, ra, dec] = NAMED.find((s) => s[0] === n); return vec(ra, dec); };
// day by the sundial at 51.5 N, 0 E; then height over the horizon and bearing from north, in degrees
const SEEN = [
  [157.10114,["sun",-23.81,40.1],["moon",22.13,220.78],["venus",-51.01,8.59],["mars",1.91,61.26],["jupiter",-14.89,47.43],["saturn",45.11,123.58]],
  [288.8429,["sun",-37.09,282.8],["moon",-50.37,312.66],["venus",-57.17,344.64],["mars",-36.94,47.62],["jupiter",-6.78,71.2],["saturn",54.5,194.29]],
  [1000.29869,["sun",-7.96,117.9],["moon",-11.91,111.33],["venus",1.93,131.25],["mars",27.34,172.83],["jupiter",22.65,162.98],["saturn",0.69,306.31]],
  [6053.81103,["sun",-23.85,279.06],["moon",10.42,220.76],["venus",-32.93,316.96],["mars",1.21,225.06],["jupiter",-2.54,234.81],["saturn",-6.43,243.95]],
];
test('sky: sun, moon and planets stand where they really stood', () => {
  for (const [day, ...list] of SEEN) { const sky = heavens(day, 51.5, 0); for (const [id, a, z] of list) {
    const want = [Math.cos(a * RAD) * Math.sin(z * RAD), Math.sin(a * RAD), -Math.cos(a * RAD) * Math.cos(z * RAD)], got = id === 'sun' ? sky.sun : id === 'moon' ? sky.moon : sky.planets.find((p) => p.id === id).dir;
    assert.ok(angle(want, got) < 0.5, `${id} on day ${day} is ${angle(want, got).toFixed(2)} degrees off`); } }
});
test('sky: the seasons, the eclipse of 5 September 1588 and the new star of 1604', () => {
  const june = dayOf(1589, 5, 21), dec = dayOf(1589, 11, 21), l = sunTimes(june, 51.5, 0), w = sunTimes(dec, 51.5, 0);
  assert.ok(Math.abs(l.rise - 3.7) < 0.1 && Math.abs(l.set - 20.3) < 0.1 && Math.abs(w.rise - 8.1) < 0.1, 'sunrise in London'); assert.equal(sunTimes(june, 68, 15), null, 'the midnight sun');
  assert.ok(sunHeight(june + 1, 60.4, 5.3) > DARK && sunHeight(dec + 1, 60.4, 5.3) < DARK, 'Bergen is never dark in June');
  assert.ok(Math.abs(alt(heavens(june + 0.5, 51.5, 0).sun) - 61.9) < 0.3, 'noon in June');
  const red = heavens(dayOf(1588, 8, 5) + 4.2 / 24, 51.5, 0); assert.equal(red.eclipse, 1); assert.ok(red.lit > 0.999 && red.moon[1] > 0); assert.match(moonName(red), /eclipse/); assert.equal(heavens(dayOf(1588, 8, 4), 51.5, 0).eclipse, 0);
  assert.ok(novaMag(dayOf(1604, 9, 1)) > 90 && novaMag(dayOf(1604, 10, 1)) < -2 && novaMag(dayOf(1607, 0, 1)) > 90);
});
test('sky: the stars turn round the Pole, and the south has its own', () => {
  for (let i = 0; i < 8; i++) { const a = alt(apply(heavens(300 + i / 8, 51.5, 0).eq, star('The Pole Star'))); assert.ok(Math.abs(a - 51.5) < 3.1, `the Pole Star at ${a}`); }
  const south = (n, lat, lon) => Math.max(...Array.from({ length: 48 }, (_, i) => alt(apply(heavens(400 + i / 48, lat, lon).eq, star(n))))); assert.ok(south('Canopus', 51.5, 0) < 0 && south('Canopus', 20, -75.9) > 15);
  const orion = apply(heavens(dayOf(1589, 0, 14) + 21.9 / 24, 51.5, 0).eq, star('Betelgeuse')); assert.ok(orion[2] > 0.6 && Math.abs(orion[0]) < 0.35, 'Orion stands in the south on a January evening');
  const raw = Buffer.from(STARS64, 'base64'); assert.equal(raw.length % 6, 0); assert.ok(raw.length / 6 > 3000); assert.equal(raw[4], 16, 'Sirius comes first'); assert.equal(CONSTELLATIONS.length, 52);
});
test('sky: a lookout sees badly when the sun is down, and not by the clock', () => {
  const t = rig(3), G = t.game.G, s = t.game.state; s.mode = 'sea'; G.rt.wx = { weather: 'clear', wind: 0.8 }; const dark = (d) => { s.day = d; return G.conditions('eyes').some((c) => c.label === 'Darkness'); };
  assert.equal(dark(dayOf(1589, 5, 21) + 20.5 / 24), false); assert.equal(dark(dayOf(1589, 11, 21) + 18 / 24), true); assert.equal(dark(dayOf(1589, 11, 21) + 0.5), false);
});
