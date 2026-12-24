/**
 * Languages: what the captain can speak. They are not a field of study (fields.js has Linguistics, the science of how languages work).
 * A language begins with a lesson or by hearing it, and grows each time it is used. TUNE.speech has the numbers.
 *   flags: masters under these flags speak it. land: { west, east, south, north } in degrees, or several such boxes, where people ashore and fishermen speak it.
 *   text: under its name. first: said when the captain hears it for the first time.
 * A choice uses one with `speech: 'welsh'` (its level goes on the dice) or `needs: { speech: { welsh: 2 } }` (only there for those who can).
 */
import { merged, PACKS } from './packs.js';
export const SPEECH = {
  latin: { name: 'Latin', text: 'Priests, scholars and old books.', first: 'Latin. Everybody who grew up speaking it is dead, and they still correct you.', book: true },
  french: { name: 'French', flags: ['france'], land: [{ west: -5.3, east: 3, south: 47.2, north: 49.75 }, { west: 0, east: 3, south: 49.7, north: 50.3 }, { west: -2.6, east: 3, south: 43.45, north: 47.2 }], text: 'Half of the masters in the Channel.', first: 'French. You catch one word in nine, and it is "cheese".' },
  flemish: { name: 'Flemish', flags: ['flanders'], land: { west: 2.5, east: 6.3, south: 51.0, north: 53.6 }, text: 'Flanders and Holland.', first: 'Flemish. It sounds like English from the next room.' },
  spanish: { name: 'Spanish', flags: ['spain', 'portugal'], land: [{ west: -86, east: -59, south: 8, north: 26 }, { west: -11, east: -1.7, south: 36.4, north: 44.2 }], text: 'Spain and, with an apology, Lisbon.', first: 'Spanish. It arrives all at once, like rain.' },
  danish: { name: 'Danish', flags: ['denmark'], land: [{ west: 4.3, east: 12.95, south: 54.95, north: 72 }, { west: -8, east: -6, south: 61.2, north: 62.6 }, { west: 12.9, east: 16.05, south: 54.95, north: 56.35 }, { west: 17.8, east: 19.45, south: 56.85, north: 58.1 }], text: 'Denmark, Norway and the Faroes, each a little hurt that you call it that.', first: 'Danish. There are words in there that you know, keeping warm.' },
  cornish: { name: 'Cornish', land: { west: -6.6, east: -4.3, south: 49.8, north: 50.95 }, text: 'Cornwall, once you are over the Tamar.', first: 'Cornish. It was here before the road, and the road goes round it.' },
  welsh: { name: 'Welsh', land: { west: -5.6, east: -3.1, south: 51.35, north: 53.5 }, text: 'Wales, and Welsh sailors in a storm.', first: 'Welsh. They seem to be singing. It is about the price of eggs.' },
  ...merged('speech'),
};
export const SPEECH_IDS = Object.keys(SPEECH);
/** For each level, 0 to 5. */
export const FLUENCY = ['Not a word yet', 'A few words', 'Enough to buy bread', 'Enough to argue', 'Fluent', 'Taken for a local'];
/** What a past has already taught: points, as in TUNE.speech.levels. */
export const PAST_SPEECH = { scholar: { latin: 6 }, merchant: { flemish: 6, french: 2 }, privateer: { spanish: 2 }, player: { french: 2 } };
/** Said by Dr Bewick when a lesson is over. */
export const SPEECH_LESSONS = ['Forty verbs, and none of them behaves.', 'You learn to ask the way, to say thank you, and to say that it was like that when you found it.', 'He corrects how you say "yes" eleven times. The twelfth "yes" is excellent.'];
