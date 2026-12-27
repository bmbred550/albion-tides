/**
 * The towns that are only data. One file each, one line here; the place of the harbour stands in HARBOURS (js/core/geo.js), the streets in
 * js/city/<id>.js, the look from the sea in TOWNS of js/world/seas/<sea>.js. ../../town.js runs them all. A town is:
 *   id, name, theme (vignette.js), speech (the language of the town, or none)
 *   houses: { id: { name, prompt, icon, who, kind, ...options } }. kind: quay | market | inn | church | yard | school, whose options are explained
 *     over each of them in town.js, or none for a house that has only the town's own choices. One of them must be the quay, one the market.
 *   folk: people, in the form of PEOPLE (people.js); a line may have `if: (s, T) => ...`
 *   say: { first, again (one text or several, by turns), towed, <house>: the text inside }
 *   fee: 'words with {n}' for harbour money, or none        market: { flag, sells: { good: amount 0..1 }, guests: [good], wants: [good], cheap, dear, greet }, see data/market.js
 *   call: { title, hook, way, needs, pay }: the card in "Where next?" that tells of the town (home chart only; needs is asked by G.meets)
 *   tells: [finds] that people talk about, or none for all finds of its chart that have a line in `told`.   idle: [lines] when there is no news
 *   choices: { house: (T) => [choice, ...] }, text: { house: (T) => text or null }, talk: { person: (T) => [choice, ...] }: whatever only this town has.
 *     T is the toolkit in town.js: T.s the state, T.w this town's own record (keep small plain values there), T.back(house, title, text, rewards), T.tip([finds])
 *   hurry: true for a town in which an English ship had better not lie in dock for weeks
 *   arrive: (T, { first, towed, text, done, card }) => true if the town has shown a panel of its own (a toll, a quarantine); end it with card({ text, choices: [done] })
 *   goal: (T) => ({ text, building }) or null: what the line at the top says while the captain walks about
 */
import { EDINBURGH } from './edinburgh.js';
import { ABERDEEN } from './aberdeen.js';
import { BERGEN } from './bergen.js';
import { HAMBURG } from './hamburg.js';
import { COPENHAGEN } from './copenhagen.js';
import { LUEBECK } from './luebeck.js';
import { DANZIG } from './danzig.js';
import { VISBY } from './visby.js';
import { STOCKHOLM } from './stockholm.js';
import { VENICE } from './venice.js';
import { CONSTANTINOPLE } from './constantinople.js';
import { ALEXANDRIA } from './alexandria.js';
import { ALGIERS } from './algiers.js';
import { LIVORNO } from './livorno.js';
import { RAGUSA } from './ragusa.js';
import { LISBON } from './lisbon.js';
import { SEVILLE } from './seville.js';
import { PARIS } from './paris.js';
import { REVAL } from './reval.js';
import { VARNA } from './varna.js';
import { SINOPE } from './sinope.js';
import { TREBIZOND } from './trebizond.js';
import { CAFFA } from './caffa.js';
import { HAVANA } from './havana.js';
import { DOMINGO } from './domingo.js';
import { CARTAGENA } from './cartagena.js';
import { KALINAGO } from './kalinago.js';
import { RIBEIRA } from './ribeira.js';
import { ELMINA } from './elmina.js';
import { GWATO } from './gwato.js';
import { MPINDA } from './mpinda.js';
import { HOERIKWA } from './hoerikwa.js';
import { MALINDI } from './malindi.js';
import { MOMBASA } from './mombasa.js';
import { KILWA } from './kilwa.js';
import { SOFALA } from './sofala.js';
import { MUSCAT } from './muscat.js';
import { CALICUT } from './calicut.js';
import { GOA } from './goa.js';
import { COLOMBO } from './colombo.js';
import { MALACCA } from './malacca.js';
import { AYUTTHAYA } from './ayutthaya.js';
import { BANTEN } from './banten.js';
import { TERNATE } from './ternate.js';
import { MANILA } from './manila.js';
import { MACAU } from './macau.js';
import { YUEGANG } from './yuegang.js';
import { NAHA } from './naha.js';
import { NAGASAKI } from './nagasaki.js';
import { SAKAI } from './sakai.js';
import { BUSAN } from './busan.js';
import { STJOHNS } from './stjohns.js';
import { TADOUSSAC } from './tadoussac.js';
import { CROATOAN } from './croatoan.js';
import { VERACRUZ } from './veracruz.js';
import { ACAPULCO } from './acapulco.js';
import { PANAMA } from './panama.js';
import { CALLAO } from './callao.js';
import { BUENOSAIRES } from './buenosaires.js';
import { RIO } from './rio.js';
import { SALVADOR } from './salvador.js';
import { HUMATAK } from './humatak.js';
import { KEALAKEKUA } from './kealakekua.js';
import { MATAVAI } from './matavai.js';
import { MUA } from './mua.js';
import { UAWA } from './uawa.js';
import { HANUABADA } from './hanuabada.js';

export const TOWNS = [EDINBURGH, ABERDEEN, BERGEN, HAMBURG, COPENHAGEN, LUEBECK, DANZIG, VISBY, STOCKHOLM, REVAL, VENICE, CONSTANTINOPLE, ALEXANDRIA, ALGIERS, LIVORNO, RAGUSA, VARNA, SINOPE, TREBIZOND, CAFFA, LISBON, SEVILLE, PARIS, HAVANA, DOMINGO, CARTAGENA, KALINAGO, RIBEIRA, ELMINA, GWATO, MPINDA, HOERIKWA, MALINDI, MOMBASA, KILWA, SOFALA, MUSCAT, CALICUT, GOA, COLOMBO, MALACCA, AYUTTHAYA, BANTEN, TERNATE, MANILA, MACAU, YUEGANG, NAHA, NAGASAKI, SAKAI, BUSAN, STJOHNS, TADOUSSAC, CROATOAN, VERACRUZ, ACAPULCO, PANAMA, CALLAO, BUENOSAIRES, RIO, SALVADOR, HUMATAK, KEALAKEKUA, MATAVAI, MUA, UAWA, HANUABADA];
export const townOf = Object.fromEntries(TOWNS.map((t) => [t.id, t]));
