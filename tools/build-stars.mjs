/**
 * Makes js/world/stars-data.js and js/game/data/constellations.js from two open catalogues:
 *   node tools/build-stars.mjs <bsc5.json> <constellations.lines.json>
 * bsc5.json: the Yale Bright Star Catalogue, 5th edition, as JSON (github.com/brettonw/YaleBrightStarCatalog).
 * constellations.lines.json: the figures of d3-celestial by Olaf Frohn (github.com/ofrohn/d3-celestial, BSD-3-Clause).
 * The places are for the equinox of 2000 and for where the stars stood in 1600: they have moved since, Arcturus by a quarter of a degree.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const [, , bsc, figures] = process.argv, root = new URL('..', import.meta.url), FAINTEST = 5.6;
const nums = (s) => s.match(/[\d.]+/g).map(Number), hms = (s) => { const [a, b, c] = nums(s); return (a + b / 60 + c / 3600) * (s[0] === '-' ? -1 : 1); };
const at = {}, stars = [];
for (const r of JSON.parse(readFileSync(bsc, 'utf8'))) {
  if (!r.RA || !r.Vmag) continue;
  const dec0 = hms(r.Dec), dec = dec0 - (400 * Number(r.pmDE || 0)) / 3600, ra = (hms(r.RA) * 15 - (400 * Number(r.pmRA || 0)) / 3600 / Math.cos((dec0 * Math.PI) / 180) + 360) % 360; // both motions are seconds of arc on the sky
  at[r.HR] = [+ra.toFixed(2), +dec.toFixed(2)]; if (Number(r.Vmag) <= FAINTEST) stars.push([ra, dec, Number(r.Vmag), Number(r['B-V'] || 0.4)]);
}
stars.sort((a, b) => a[2] - b[2]);
const out = Buffer.alloc(stars.length * 6), byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
stars.forEach(([ra, dec, m, bv], i) => { out.writeUInt16LE(Math.round((ra / 360) * 65536) % 65536, i * 6); out.writeInt16LE(Math.round((dec / 90) * 32767), i * 6 + 2); out[i * 6 + 4] = byte((m + 2) * 30); out[i * 6 + 5] = byte((bv + 0.5) * 85); });
writeFileSync(new URL('js/world/stars-data.js', root), `/** Made by tools/build-stars.mjs from the Yale Bright Star Catalogue: ${stars.length} stars, the brightest first. Six bytes each: right ascension, declination, brightness, colour. */\nexport const STARS64 = '${out.toString('base64')}';\n`);

const BRIGHT = { Sirius: 2491, Canopus: 2326, Arcturus: 5340, Vega: 7001, Capella: 1708, Rigel: 1713, Procyon: 2943, Betelgeuse: 2061, Altair: 7557, Aldebaran: 1457, Antares: 6134, Spica: 5056, Pollux: 2990, Castor: 2891, Fomalhaut: 8728, Deneb: 7924, Regulus: 3982, Achernar: 472, 'The Pole Star': 424 };
/** The forty-eight of Ptolemy, Berenice's Hair, and the Cross that the pilots of the Indies steer by. The others were not drawn yet in 1588. */
const NAMES = {
  UMi: 'The Little Bear', UMa: 'The Great Bear', Dra: 'The Dragon', Cep: 'Cepheus', Boo: 'The Herdsman', CrB: 'The Crown', Her: 'Hercules', Lyr: 'The Harp', Cyg: 'The Swan', Cas: 'Cassiopeia', Per: 'Perseus', Aur: 'The Waggoner',
  Oph: 'The Serpent-Bearer', Ser: 'The Serpent', Sge: 'The Arrow', Aql: 'The Eagle', Del: 'The Dolphin', Equ: 'The Foal', Peg: 'Pegasus', And: 'Andromeda', Tri: 'The Triangle', Ari: 'The Ram', Tau: 'The Bull', Gem: 'The Twins', Cnc: 'The Crab', Leo: 'The Lion',
  Vir: 'The Virgin', Lib: 'The Scales', Sco: 'The Scorpion', Sgr: 'The Archer', Cap: 'The Goat', Aqr: 'The Water-Bearer', Psc: 'The Fishes', Cet: 'The Whale', Ori: 'Orion', Eri: 'The River', Lep: 'The Hare', CMa: 'The Great Dog', CMi: 'The Little Dog',
  Hya: 'The Water-Snake', Crt: 'The Cup', Crv: 'The Raven', Cen: 'The Centaur', Lup: 'The Wolf', Ara: 'The Altar', CrA: 'The Southern Crown', PsA: 'The Southern Fish', Car: 'The Ship Argo', Pup: '', Vel: '', Com: 'Berenice\'s Hair', Cru: 'The Cross',
};
const seen = new Map(), rows = [];
for (const f of JSON.parse(readFileSync(figures, 'utf8')).features) if (f.id in NAMES) {
  const lines = f.geometry.coordinates.map((l) => l.map(([ra, dec]) => [+((ra + 360) % 360).toFixed(1), +dec.toFixed(1)]));
  const old = seen.get(f.id); if (old) old.lines.push(...lines); else { const row = { id: f.id, name: NAMES[f.id], lines }; seen.set(f.id, row); rows.push(row); }
}
for (const id of Object.keys(NAMES)) if (!seen.has(id)) throw new Error(`no figure for ${id}`);
writeFileSync(new URL('js/game/data/constellations.js', root), `/**
 * Made by tools/build-stars.mjs. The constellations that were drawn on globes in 1588, with their names in English, and the stars with names of their own.
 * lines: [right ascension, declination] in degrees, equinox of 2000. The figures are those of d3-celestial:
 * Copyright (c) 2015, Olaf Frohn, BSD-3-Clause licence, https://github.com/ofrohn/d3-celestial/blob/master/LICENSE
 */
export const CONSTELLATIONS = [
${rows.map((r) => `  { id: '${r.id}', name: ${JSON.stringify(r.name)}, lines: ${JSON.stringify(r.lines)} },`).join('\n')}
];
export const NAMED = [
${Object.entries(BRIGHT).map(([n, hr]) => `  [${JSON.stringify(n)}, ${at[hr].join(', ')}],`).join('\n')}
];
`);
console.log(stars.length, 'stars,', rows.length, 'figures');
