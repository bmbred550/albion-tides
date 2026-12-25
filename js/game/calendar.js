/** The calendar and the clock. state.day counts days; day 0 is midnight on 1 April 1588 (reckoned as today, near enough for a game). */
const MS = 86400000, START = Date.UTC(1588, 3, 1);
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];
const cache = new Map();
/** { d, month 0-11, year, weekday 0 = Monday } */
export function dateOf(day) {
  const n = Math.floor(day); let c = cache.get(n);
  if (!c) { const t = new Date(START + n * MS); c = { d: t.getUTCDate(), month: t.getUTCMonth(), year: t.getUTCFullYear(), weekday: (t.getUTCDay() + 6) % 7 }; if (cache.size > 400) cache.clear(); cache.set(n, c); }
  return c;
}
export const monthOf = (day) => dateOf(day).month;
export const hourOf = (day) => (((day % 1) + 1) % 1) * 24;
export const seasonOf = (month, south = false) => SEASONS[Math.floor(((month + (south ? 7 : 1)) % 12) / 3)];
/** Day number of the first of a month. */
export const dayOf = (year, month, d = 1) => Math.round((Date.UTC(year, month, d) - START) / MS);
export const monthLength = (year, month) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
export const clockText = (day) => { const h = Math.floor(hourOf(day)); return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`; };
/** Part of the day in one word. sun: the height of the sun, from G.sunHeight(): in June it is still light at nine, and in December it is dark at five. */
export const watchOf = (day, sun) => { const h = hourOf(day); return sun < -0.2 ? 'Night' : sun < 0.02 ? (h < 12 ? 'Dawn' : 'Dusk') : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening'; };
/** Is the hour between a and b? The span may run past midnight. */
export const between = (hour, [a, b]) => (a < b ? hour >= a && hour < b : hour >= a || hour < b);
/** Days that London keeps: 'month-day'. */
export const FEASTS = { '0-6': 'Twelfth Day', '1-2': 'Candlemas', '2-25': 'Lady Day', '3-23': 'St George\'s Day', '4-1': 'May Day', '5-24': 'Midsummer Day', '7-1': 'Lammas', '8-29': 'Michaelmas', '9-31': 'Hallowe\'en', '10-17': 'Accession Day', '11-25': 'Christmas Day' };
export const feastOf = (month, d) => FEASTS[`${month}-${d}`] || null;
