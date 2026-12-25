/**
 * The sea roads of Europe and of Asia: roughly how far it is by water from one place to another, without asking the helmsman, who needs the coast and a
 * moment to think. For the cards of "Where next?", for the stores, and for whoever asks. Pure logic, no three.js.
 *   seaRoad(a, b)   a, b: { x, z } in world units. The length in units of sailing time, like way.left in js/world/helm.js: where she runs fast it counts for less.
 *                   Infinity when no ship can simply sail there (the New World).
 */
import { WORLDS, chartAt, toWorld, toGeo, worldAt } from '../core/geo.js';

/** Corners of the way, in open water: id: [lon, lat]. */
const NODES = {
  london: [0.05, 51.5], nore: [1.5, 51.5], downs: [1.55, 51.08], beachy: [0.2, 50.6], wight: [-1.3, 50.4], start: [-3.5, 50.05], lizard: [-5.2, 49.85], landsend: [-5.95, 50.05], seine: [0.0, 49.55], rouen: [1.05, 49.42], paris: [2.352, 48.85],
  hague: [-2.1, 49.85], saintmichel: [-1.51, 48.7], caernarfon: [-4.4, 53.1], patras: [21.0, 38.2], delphi: [22.43, 38.38], corinth: [22.95, 37.97], urnes: [7.32, 61.3], folgefonna: [6.3, 60.205],
  severn: [-4.7, 51.2], david: [-5.6, 51.8], irish: [-4.95, 53.2], man: [-5.0, 54.4], mull: [-5.9, 55.2], minch: [-7.0, 56.6], wrath: [-5.4, 58.9], pentland: [-2.6, 59.35], shetland: [-0.6, 60.2],
  yarmouth: [1.95, 52.5], humber: [0.7, 53.6], tyne: [-0.8, 55.0], forth: [-2.0, 56.1], dee: [-1.7, 57.15], buchan: [-1.6, 57.9], broad: [2.9, 52.3], texel: [4.5, 52.98], ij: [4.905, 52.396], dogger: [3.2, 54.6],
  bight: [6.8, 54.3], elbe: [8.4, 54.0], hamburg: [9.96, 53.545], jutland: [7.6, 56.4], naze: [6.8, 57.7], stavanger: [5.0, 58.9], bergen: [4.6, 60.4], stad: [4.4, 62.0],
  skaw: [10.7, 57.95], kattegat: [11.6, 56.7], sound: [12.62, 56.0], belt: [11.0, 55.3], koge: [12.7, 55.3], fehmarn: [11.4, 54.4], ruegen: [13.6, 54.85], luebeck: [10.9, 53.975], visby: [18.235, 57.645], stockholm: [18.13, 59.325], copenhagen: [12.64, 55.702], bornholm: [15.6, 54.9], danzig: [18.8, 54.6], oeland: [17.3, 56.2], gotland: [18.0, 57.7], east: [20.2, 57.6], landsort: [18.0, 58.6], sandhamn: [19.3, 59.25], aland: [19.6, 60.1], hangoe: [22.8, 59.6], reval: [24.7, 59.65], narva: [27.4, 59.75], riga: [23.4, 57.8],
  ushant: [-5.7, 48.6], penmarch: [-5.0, 47.5], gironde: [-1.8, 45.7], santander: [-3.8, 43.8], ortegal: [-8.0, 44.0], finisterre: [-9.7, 43.0], roca: [-9.8, 38.7], lisbon: [-9.14, 38.69], vincent: [-9.2, 36.8], cadiz: [-6.7, 36.7], seville: [-6.0, 37.375], pillars: [-5.6, 35.98],
  alboran: [-2.2, 36.2], algiers: [3.1, 37.1], ebro: [1.4, 40.2], lions: [4.6, 42.8], genoa: [8.8, 44.0], elba: [10.0, 43.2], bonifacio: [7.6, 41.0], tiber: [11.8, 41.4], naples: [13.8, 40.4], sardinia: [8.8, 38.5], skerki: [11.0, 37.6], messina: [15.6, 38.6], malta: [14.6, 36.2], passero: [15.8, 36.8], squillace: [18.0, 38.6], otranto: [18.9, 40.2], ragusa: [17.8, 42.5], ancona: [14.4, 43.9], venice: [12.8, 45.2],
  sirte: [17.5, 33.0], gabes: [11.6, 34.4], zante: [20.4, 37.4], matapan: [22.5, 36.1], athens: [23.7, 37.4], aegean: [25.2, 37.9], lemnos: [25.0, 39.6], hellespont: [26.6, 40.32], bosphorus: [28.97, 41.0], livorno: [10.272, 43.53], crete: [25.0, 34.4], rhodes: [28.0, 35.8], cyprus: [32.2, 34.2], alexandria: [29.8, 31.4], jaffa: [34.4, 32.2],
  mouth: [29.3, 41.4], burgas: [28.2, 42.6], varna: [28.1, 43.15], danube: [30.2, 44.9], dnieper: [31.3, 46.2], tarkhan: [32.1, 45.2], cherson: [33.2, 44.4], ayudag: [34.4, 44.35], caffa: [35.6, 44.9], kerch: [36.55, 45.1], azov: [36.8, 45.9], tanais: [38.6, 46.8], anapa: [37.1, 44.6], pitsunda: [40.1, 43.0], phasis: [41.4, 42.1], trebizond: [39.7, 41.15], ares: [38.4, 41.15], sinope: [35.3, 42.2], amasra: [32.3, 41.95], euxine: [33.6, 43.2],
};
const WAYS = `london nore downs beachy wight start lizard landsend david irish man mull minch wrath pentland shetland, landsend severn david, start landsend, beachy seine wight, seine rouen paris, seine start, seine hague saintmichel, hague start, saintmichel ushant, david caernarfon irish, bergen urnes, bergen folgefonna, zante patras delphi corinth,
nore yarmouth humber tyne forth dee buchan pentland, nore broad texel ij, broad downs, yarmouth broad, texel dogger tyne, humber dogger naze, texel bight elbe hamburg, yarmouth texel, bight jutland naze stavanger bergen stad, dogger jutland, buchan stavanger, forth naze, shetland bergen, buchan naze,
naze skaw kattegat sound copenhagen koge ruegen bornholm danzig, kattegat belt fehmarn ruegen, fehmarn koge, fehmarn luebeck, gotland visby oeland, sandhamn stockholm, bornholm oeland gotland landsort sandhamn aland hangoe reval narva, danzig east gotland, danzig oeland, east hangoe, sandhamn hangoe, east riga, gotland sandhamn, buchan skaw,
start ushant, lizard ushant penmarch gironde santander ortegal, penmarch ortegal, ushant ortegal finisterre roca vincent cadiz pillars, roca lisbon, cadiz seville, vincent pillars, landsend ortegal,
pillars alboran algiers sardinia skerki passero, alboran ebro lions genoa elba tiber naples messina, algiers ebro, lions bonifacio algiers, lions elba, bonifacio sardinia, elba bonifacio, tiber sardinia, naples sardinia, naples skerki, messina squillace, skerki malta passero squillace otranto ragusa ancona venice, malta gabes sirte alexandria, malta sirte, otranto zante, squillace zante matapan athens aegean, passero matapan, passero zante, matapan aegean lemnos hellespont bosphorus, livorno elba, livorno genoa, athens lemnos, matapan crete alexandria, malta crete, matapan rhodes, aegean rhodes cyprus jaffa alexandria cyprus, crete rhodes alexandria,
bosphorus mouth burgas varna danube dnieper tarkhan cherson ayudag caffa kerch azov tanais, caffa kerch anapa pitsunda phasis trebizond ares sinope amasra mouth, danube tarkhan, varna cherson, euxine cherson, euxine sinope, euxine amasra, euxine ayudag, euxine mouth, euxine varna, ayudag sinope, caffa anapa, sinope anapa`;
/** The same for Asia. */
const ASIA = {
  indus: [66.9, 23.4], diu: [70.8, 20.3], bombay: [72.4, 18.8], goa: [73.6, 15.4], calicut: [75.4, 11.2], comorin: [77.4, 7.6], pearls: [78.8, 8.2], colombo: [79.6, 6.9], galle: [80.4, 5.6], ceylon: [82.0, 6.8], trinco: [81.7, 8.8], madras: [80.8, 13.0], godavari: [82.6, 16.0], orissa: [86.6, 19.3], ganges: [88.5, 20.9],
  arakan: [92.0, 20.0], negrais: [93.9, 15.6], irrawaddy: [96.4, 15.9], rangoon: [96.16, 16.68], tavoy: [97.4, 12.6], tendegree: [92.9, 10.0], phuket: [97.7, 7.5], aceh: [94.9, 6.1], pasai: [98.2, 5.4], malacca: [102.1, 2.0], westsumatra: [99.4, -1.2], bengkulu: [101.6, -4.6], sunda: [104.6, -6.6], sundagate: [105.75, -5.95], banten: [106.16, -5.93],
  singapura: [103.85, 1.17], pedra: [104.7, 1.35], tioman: [104.4, 3.0], kuantan: [103.9, 5.2], patani: [102.0, 7.4], siam: [100.8, 12.8], ayutthaya: [100.57, 14.33], camau: [104.4, 8.0], condor: [106.8, 8.9], mekong: [106.9, 9.6], angkor: [106.05, 10.3], champa: [109.7, 11.8], danang: [109.3, 16.0], tonkin: [107.6, 18.8], halong: [107.3, 20.6], hainan: [111.4, 18.6],
  natuna: [107.4, 3.4], datu: [109.0, 2.6], sarawak: [111.0, 3.0], brunei: [114.6, 5.4], kudat: [116.0, 7.2], balabac: [117.2, 7.6], palawan: [118.6, 10.3], calamian: [119.2, 12.6], manilagate: [120.2, 14.2], manila: [120.94, 14.58], bolinao: [119.5, 16.6], luzon: [120.8, 19.2], cagayan: [122.6, 18.9], polillo: [122.6, 15.4], catanduanes: [124.8, 14.0], mayon: [123.95, 13.15], embocadero: [124.7, 12.75], sanbernardino: [124.05, 12.65], sibuyan: [122.5, 13.0], mindoro: [120.9, 13.55], samar: [126.2, 11.4], davao: [126.9, 6.2],
  sulu: [119.6, 8.0], zamboanga: [121.9, 6.8], celebes: [122.4, 3.6], sangihe: [125.6, 2.2], ternate: [127.375, 0.8], ternatewest: [126.8, 0.9], obi: [127.0, -2.0], buru: [125.6, -3.6], banda: [129.6, -4.8], kei: [132.0, -5.4], aru: [133.8, -5.9], timor: [126.8, -8.0], butung: [123.4, -6.2],
  kapuas: [108.6, -0.6], bangka: [107.2, 0.4], gaspar: [107.0, -3.6], java: [109.4, -6.2], semarang: [110.4, -6.7], madura: [113.2, -6.6], bali: [115.2, -7.9], lombok: [115.75, -8.8], tanahlot: [114.9, -8.8], southjava: [110.2, -8.4], borneosouth: [114.8, -4.6], makassar: [118.6, -4.6], maros: [119.3, -5.1], straits: [118.4, 0.6], saleyer: [120.4, -6.3], flores: [119.4, -7.9], komodo: [119.38, -8.45],
};
const ASIAN_WAYS = `indus diu bombay goa calicut comorin colombo galle ceylon trinco madras godavari orissa ganges arakan negrais irrawaddy tavoy phuket pasai malacca singapura pedra, diu goa, indus goa, comorin pearls colombo, comorin galle aceh, galle tendegree, ceylon aceh pasai phuket, trinco tendegree phuket aceh, madras tendegree tavoy, orissa negrais tavoy, orissa madras, irrawaddy rangoon, negrais tendegree aceh, godavari negrais,
aceh westsumatra bengkulu sunda sundagate banten java semarang madura bali flores komodo, sunda southjava tanahlot lombok bali, sunda tanahlot, pedra tioman kuantan patani siam ayutthaya, siam camau condor mekong angkor, camau patani, kuantan camau, tioman condor champa danang tonkin halong, champa hainan danang, pedra condor, pedra natuna datu sarawak brunei kudat balabac palawan calamian manilagate manila, natuna condor, natuna sarawak, champa palawan, champa manilagate, hainan bolinao manilagate, hainan luzon, hainan manilagate, bolinao luzon cagayan polillo catanduanes embocadero samar davao sangihe, catanduanes mayon embocadero sanbernardino sibuyan mindoro manilagate, champa brunei, condor brunei,
pedra bangka gaspar banten, bangka kapuas java, kapuas borneosouth, datu kapuas, gaspar java borneosouth makassar straits celebes sangihe ternatewest ternate, balabac sulu zamboanga celebes ternatewest obi buru banda kei aru, davao celebes, semarang borneosouth madura, madura makassar maros, makassar saleyer butung buru, saleyer butung banda timor flores saleyer, bali saleyer, butung timor, kei timor, calamian sulu, sibuyan sulu, zamboanga davao, straits sangihe`;
const winds = (a, b) => (a === 'paris' || b === 'paris' ? 5 : RIVER.has(a) || RIVER.has(b) ? 1.9 : 1.1);   // no river goes round so many corners as the Seine
const RIVER = new Set(['london', 'urnes', 'folgefonna', 'delphi', 'rouen', 'paris', 'ij', 'hamburg', 'seville', 'stockholm', 'hellespont', 'bosphorus', 'ayutthaya', 'angkor']);   // narrow water, where the helmsman takes his time
const swift = (a, b) => 1 / ((1 / quick(a) + 1 / quick(b)) / 2), quick = (p) => 1 + ((chartAt(p.x, p.z).swift || 1) - 1) * 0.8;   // a fifth of a long way lies near a shore, where nobody runs fast
const straight = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) / swift(a, b);
const SHEETS = { europe: [NODES, WAYS], india: [ASIA, ASIAN_WAYS] }, nets = {};
function make([nodes, roads]) {
  const ids = Object.keys(nodes), at = ids.map((i) => toWorld(...nodes[i])), n = ids.length, D = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const road of roads.split(',')) { const l = road.trim().split(/\s+/).map((s) => { const i = ids.indexOf(s); if (i < 0) throw new Error(`No such corner: ${s}`); return i; }); for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]]; D[a][b] = D[b][a] = straight(at[a], at[b]) * winds(ids[a], ids[b]); } }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
  return { ids, at, D };
}
/** Is there a country between two near places? Hamburg and Lübeck are a day apart on a cart, and a week apart on the water. Two harbours that both are corners of the net are never joined by a straight line. */
const corner = (net, p) => { let id = null, bd = 160; net.at.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; id = net.ids[i]; } }); return id; };
const cut = (net, a, b) => { const m = corner(net, a), n = corner(net, b); return !!m && !!n && m !== n; };
/** The nearest corners: those of the same waters, so that a road does not start on the other side of a country. In a harbour it is the harbour itself. */
const gates = (net, p) => { const c = chartAt(p.x, p.z), l = net.at.map((q, i) => ({ i, d: straight(p, q) * 1.2, s: Math.hypot(q.x - p.x, q.z - p.z) * (chartAt(q.x, q.z) === c ? 1 : 1.6) })).sort((a, b) => a.s - b.s); return l.slice(0, l[0].s < 160 ? 1 : 2); };
/** Africa and Arabia have a simple shape: some capes to go round. Each is a corner in open water, and a line from the cape into the land that no ship crosses. RIDGES: more such lines, inland, so that no road goes through between two capes. */
const CAPES = [[-18.2, 14.7, 2, 15], [-8.2, 3.7, 6, 19], [8.1, -0.8, 21, 0], [11.3, -17.3, 21, -17], [17.9, -34.6, 24, -30], [20.2, -35.3, 24, -30], [36.2, -24.2, 24, -23], [41.4, -15.2, 21, -15], [41.2, -10.6, 21, -9], [42.6, -1.6, 21, 2], [51.9, 12.1, 30, 8], [43.3, 12.4, 46, 16], [52.9, 15.2, 50, 20], [60.4, 22.7, 50, 22], [56.8, 26.7, 50, 23], [50, -11.4, 47, -18], [45, -26.4, 47, -18], [50.9, -15.6, 47, -18]];
const RIDGES = [[[30, 32], [21, 19]], [[2, 15], [21, 19]], [[6, 19], [21, 19]], [[21, 19], [21, -17]], [[21, -17], [24, -30]], [[21, 2], [30, 8]], [[30, 8], [30, 32]], [[-20, 32], [60, 32]], [[41.6, 14], [46, 16]], [[46, 16], [50, 20]], [[50, 20], [50, 23]], [[50, 22], [40, 32]], [[43.2, 11.4], [30, 8]]];
const straits = (a, b) => [a, b].filter((p) => { const g = toGeo(p.x, p.z); return g.lon > 32 && g.lon < 43.3 && g.lat > 12.6; }).length === 1;
function roundAfrica(a, b) {
  if (straits(a, b)) { const g = toWorld(43.3, 12.55, WORLDS.africa); return aroundCapes(a, g) + aroundCapes(g, b); }   // the Red Sea has one door
  return aroundCapes(a, b);
}
function aroundCapes(a, b) {
  const at = (lon, lat) => toWorld(lon, lat, WORLDS.africa), walls = RIDGES.map(([p, q]) => [at(...p), at(...q)]).concat(CAPES.map(([x, y, u, v]) => { const p = at(x, y), q = at(u, v), k = 90 / Math.hypot(q.x - p.x, q.z - p.z); return [{ x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k }, q]; }));
  const turn = (p, q, r) => Math.sign((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x)), cross = (p, q, [r, s]) => turn(p, q, r) !== turn(p, q, s) && turn(r, s, p) !== turn(r, s, q);
  const pts = [a, ...CAPES.map(([x, y]) => at(x, y)), b], n = pts.length, best = new Array(n).fill(Infinity), todo = new Set(pts.keys()); best[0] = 0;
  while (todo.size) { const i = [...todo].reduce((m, k) => (best[k] < best[m] ? k : m)); todo.delete(i); for (const j of todo) if (!walls.some((w) => cross(pts[i], pts[j], w))) best[j] = Math.min(best[j], best[i] + Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z)); }
  return Number.isFinite(best[n - 1]) ? best[n - 1] * 1.08 : Math.hypot(a.x - b.x, a.z - b.z) * 1.4;
}
export function seaRoad(a, b) {
  if (worldAt(a.x) !== worldAt(b.x)) return Infinity; const W = worldAt(a.x).id; if (W === 'africa') return roundAfrica(a, b); if (!SHEETS[W]) return Math.hypot(a.x - b.x, a.z - b.z) * 1.2;
  const net = nets[W] ||= make(SHEETS[W]); let best = Math.hypot(a.x - b.x, a.z - b.z) < 900 && !cut(net, a, b) ? straight(a, b) * 1.2 : Infinity;
  for (const m of gates(net, a)) for (const n of gates(net, b)) best = Math.min(best, m.d + net.D[m.i][n.i] + n.d); return best;
}
/** Can a ship simply sail from one to the other? */
export const sameSea = (a, b) => worldAt(a.x) === worldAt(b.x);
/** For the tests: the corners and the roads between them, as [a, b] pairs of { x, z }. */
export const roadsOf = (world) => { const [nodes, roads] = SHEETS[world]; return roads.split(',').flatMap((r) => { const l = r.trim().split(/\s+/); return l.slice(1).map((b, i) => [l[i], b].map((id) => ({ id, ...toWorld(...nodes[id]) }))); }); };
