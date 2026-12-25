/**
 * Where the sun, the moon, the planets and the stars really stood. Plain sums, without the 3D library, so the rules and the tests can use them too.
 *   heavens(day, lat, lon): day as in state.day (the calendar's day, and the hour by the sun at that place, as a sundial shows it: noon is when the sun stands highest).
 * Directions are [x east, y up, z south], as in the scenes. The calendar is reckoned as today, so 21 December is the shortest day.
 * After J. Meeus, "Astronomical Algorithms", and JPL's table of elements for 3000 BC to AD 3000. Good to about a quarter of a degree in the game's years.
 */
import { dayOf } from '../game/calendar.js';

const RAD = Math.PI / 180, sin = (d) => Math.sin(d * RAD), cos = (d) => Math.cos(d * RAD), turn = (d) => ((d % 360) + 360) % 360;
/** Centuries since 1 January 2000, noon. */
const DAY0 = -dayOf(2000, 0, 1) - 0.5;
const mul = (a, b) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
export const apply = (m, v) => [0, 1, 2].map((i) => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]);
/** Right ascension and declination, in degrees, as a direction. */
export const vec = (ra, dec) => [cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)];
const ecliptic = (l, b, e) => { const x = cos(b) * cos(l), y = cos(b) * sin(l), z = sin(b); return [x, y * cos(e) - z * sin(e), y * sin(e) + z * cos(e)]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** From the equator of 2000 to that of the date: the Pole has wandered since, and in 1588 it stood almost three degrees from the Pole Star. */
function precession(T) {
  const s = 1 / 3600, z = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T ** 3) * s, ze = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T ** 3) * s, t = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T ** 3) * s;
  return [
    [cos(ze) * cos(t) * cos(z) - sin(ze) * sin(z), -sin(ze) * cos(t) * cos(z) - cos(ze) * sin(z), -sin(t) * cos(z)],
    [cos(ze) * cos(t) * sin(z) + sin(ze) * cos(z), -sin(ze) * cos(t) * sin(z) + cos(ze) * cos(z), -sin(t) * sin(z)],
    [cos(ze) * sin(t), -sin(ze) * sin(t), cos(t)],
  ];
}
function sunLongitude(T) {
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  return turn(280.46646 + 36000.76983 * T + 0.0003032 * T * T + (1.914602 - 0.004817 * T) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M));
}
function moonPlace(T) {
  const L = 218.3164477 + 481267.88123421 * T, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T, q = T * T;
  const d = D - 0.0018819 * q, n = N + 0.0087414 * q, f = F - 0.0036539 * q;
  return [turn(L - 0.0015786 * q + 6.289 * sin(n) + 1.274 * sin(2 * d - n) + 0.658 * sin(2 * d) + 0.214 * sin(2 * n) - 0.186 * sin(M) - 0.114 * sin(2 * f) + 0.059 * sin(2 * d - 2 * n) + 0.057 * sin(2 * d - M - n) + 0.053 * sin(2 * d + n) + 0.046 * sin(2 * d - M) - 0.041 * sin(M - n) - 0.035 * sin(d) - 0.031 * sin(M + n)),
    5.128 * sin(f) + 0.281 * sin(n + f) + 0.278 * sin(n - f) + 0.173 * sin(2 * d - f) + 0.055 * sin(2 * d - n + f) + 0.046 * sin(2 * d - n - f) + 0.033 * sin(2 * d + f) + 0.017 * sin(2 * n + f)];
}
// a, e, inclination, mean longitude, perihelion, node, each with its change in a century; then the long swing of Jupiter and Saturn
const EARTH = [1.00000018, -0.00000003, 0.01673163, -0.00003661, -0.00054346, -0.01337178, 100.46691572, 35999.37306329, 102.93005885, 0.3179526, -5.11260389, -0.24123856];
const PLANETS = [
  { id: 'mercury', name: 'Mercury', bv: 0.9, el: [0.38709843, 0, 0.20563661, 0.00002123, 7.00559432, -0.00590158, 252.25166724, 149472.67486623, 77.45771895, 0.15940013, 48.33961819, -0.12214182], mag: (i) => -0.42 + 0.038 * i - 0.000273 * i * i + 0.000002 * i ** 3 },
  { id: 'venus', name: 'Venus', bv: 0.7, el: [0.72332102, -0.00000026, 0.00676399, -0.00005107, 3.39777545, 0.00043494, 181.9797085, 58517.8156026, 131.76755713, 0.05679648, 76.67261496, -0.27274174], mag: (i) => -4.4 + 0.0009 * i + 0.000239 * i * i - 0.00000065 * i ** 3 },
  { id: 'mars', name: 'Mars', bv: 1.5, el: [1.52371243, 0.00000097, 0.09336511, 0.00009149, 1.85181869, -0.00724757, -4.56813164, 19140.29934243, -23.91744784, 0.45223625, 49.71320984, -0.26852431], mag: (i) => -1.52 + 0.016 * i },
  { id: 'jupiter', name: 'Jupiter', bv: 0.8, el: [5.20248019, -0.00002864, 0.0485359, 0.00018026, 1.29861416, -0.00322699, 34.33479152, 3034.90371757, 14.27495244, 0.18199196, 100.29282654, 0.13024619, -0.00012452, 0.0606406, -0.35635438, 38.35125], mag: (i) => -9.4 + 0.005 * i },
  { id: 'saturn', name: 'Saturn', bv: 1.0, el: [9.54149883, -0.00003065, 0.05550825, -0.00032044, 2.49424102, 0.00451969, 50.07571329, 1222.11494724, 92.86136063, 0.54179478, 113.63998702, -0.25015002, 0.00025899, -0.13434469, 0.87320147, 38.35125], mag: () => -9.3 },
];
function orbit(el, T) {
  const [a, e, inc, L, peri, node] = [0, 2, 4, 6, 8, 10].map((i) => el[i] + el[i + 1] * T), M = turn(L - peri + (el.length > 12 ? el[12] * T * T + el[13] * cos(el[15] * T) + el[14] * sin(el[15] * T) : 0));
  let E = M + e / RAD * sin(M); for (let i = 0; i < 5; i++) E -= (E - e / RAD * sin(E) - M) / (1 - e * cos(E));
  const x = a * (cos(E) - e), y = a * Math.sqrt(1 - e * e) * sin(E), w = peri - node, X = x * cos(w) - y * sin(w), Y = x * sin(w) + y * cos(w);
  return [X * cos(node) - Y * cos(inc) * sin(node), X * sin(node) + Y * cos(inc) * cos(node), Y * sin(inc)];
}
let known = { at: 1e9 };
/** The planets, as seen from the Earth: { id, name, bv, mag, eq: direction, equator of 2000 }. Reckoned anew every tenth of a day. */
function planets(T, now) {
  if (Math.abs(now - known.at) < 0.1) return known.list;
  const me = orbit(EARTH, T), R = Math.hypot(...me);
  known = { at: now, list: PLANETS.map((p) => {
    const q = orbit(p.el, T), g = q.map((v, i) => v - me[i]), r = Math.hypot(...q), d = Math.hypot(...g), i = Math.acos(Math.max(-1, Math.min(1, (r * r + d * d - R * R) / (2 * r * d)))) / RAD, e = 23.43928;
    return { id: p.id, name: p.name, bv: p.bv, mag: p.mag(i) + 5 * Math.log10(r * d), eq: [g[0] / d, (g[1] * cos(e) - g[2] * sin(e)) / d, (g[1] * sin(e) + g[2] * cos(e)) / d] };
  }) };
  return known.list;
}
/** The new star that Kepler watched, in the foot of the Serpent-Bearer: brighter than Jupiter in October 1604, and gone after eighteen months. */
export const NEW_STAR = { name: 'A new star', eq: vec(262.67, -21.48), bv: 0.9 };
const NOVA = [[0, 3], [8, -2.2], [25, -2.6], [100, -1], [200, 1.2], [330, 3], [500, 6]], NOVA0 = dayOf(1604, 9, 8);
export function novaMag(day) { const t = day - NOVA0; for (let i = 1; i < NOVA.length; i++) if (t >= NOVA[0][0] && t < NOVA[i][0]) { const [a, m] = NOVA[i - 1], [b, n] = NOVA[i]; return m + (n - m) * (t - a) / (b - a); } return 99; }

/**
 * { sun, moon: directions; eq: matrix from the equator of 2000 to the scene; lit: how much of the moon is lit, 0..1; waxing;
 *   eclipse: 0..1, how deep the moon stands in the shadow of the Earth; planets: [{ ..., dir }]; nova: magnitude of the new star }
 */
export function heavens(day, lat, lon) {
  const now = day - lon / 360, T = (now + DAY0) / 36525, e = 23.439291 - 0.0130042 * T, sl = sunLongitude(T), S = ecliptic(sl, 0, e), [ml, mb] = moonPlace(T), Q = ecliptic(ml, mb, e);
  const th = Math.atan2(S[1], S[0]) / RAD + (((day % 1) + 1) % 1 - 0.5) * 360;                       // the stars that stand in the south now
  const A = [[-sin(th), cos(th), 0], [cos(lat) * cos(th), cos(lat) * sin(th), sin(lat)], [sin(lat) * cos(th), sin(lat) * sin(th), -cos(lat)]], eq = mul(A, precession(T));
  const moon = apply(A, Q); moon[1] -= 1 / 60.3; const len = Math.hypot(...moon); for (let i = 0; i < 3; i++) moon[i] /= len;      // seen from the ground, not from the middle of the Earth
  const from = Math.acos(Math.max(-1, Math.min(1, -dot(S, Q)))) / RAD;                                // how far from the point opposite the sun
  return { sun: apply(A, S), moon, eq, pole: [0, sin(lat), -cos(lat)], lit: (1 - dot(S, Q)) / 2, waxing: turn(ml - sl) < 180, eclipse: Math.max(0, Math.min(1, (0.97 - from) / 0.52)),
    planets: planets(T, now).map((p) => ({ ...p, dir: apply(eq, p.eq) })), nova: novaMag(now) };
}
/** The same sky over a map on which north is not up, but at the heading `north`. */
export function turned(sky, north) {
  if (!north) return sky; const c = cos(north / RAD), s = sin(north / RAD), way = (v) => [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c];
  return { ...sky, sun: way(sky.sun), moon: way(sky.moon), pole: way(sky.pole), eq: mul([[c, 0, -s], [0, 1, 0], [s, 0, c]], sky.eq), planets: sky.planets.map((p) => ({ ...p, dir: way(p.dir) })) };
}
/** Height of the sun: the sine of its angle over the horizon. */
export const sunHeight = (day, lat, lon) => heavens(day, lat, lon).sun[1];
/** Darker than this, and a lookout sees little: the sun is eight degrees down. */
export const DARK = -0.14;
/** Hours of sunrise and sunset on a day, by the sundial, or null where the sun does not rise or does not set. */
export function sunTimes(day, lat, lon) {
  const n = Math.floor(day) + 0.5, d = Math.asin(heavens(n, 0, lon).sun[2] * -1), c = (Math.sin(-0.833 * RAD) - sin(lat) * Math.sin(d)) / (cos(lat) * Math.cos(d));
  if (Math.abs(c) > 1) return null; const h = Math.acos(c) / RAD / 15; return { rise: 12 - h, set: 12 + h };
}
/** What the moon looks like, in words. */
export const moonName = ({ lit, waxing, eclipse }) => (eclipse > 0.5 ? 'the moon in eclipse' : lit < 0.02 ? 'no moon' : lit > 0.98 ? 'full moon' : lit < 0.42 ? (waxing ? 'young moon' : 'old moon') : lit < 0.58 ? 'half moon' : waxing ? 'moon growing' : 'moon waning');
