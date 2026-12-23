/**
 * Fields of study: what the captain knows, next to the six skills, which are what the captain can do.
 * Ranks run from 0 to 10 (TUNE.study.ranks). A field helps every check that names it (check.study: +1 for every two ranks), decides
 * how much of a discovery the captain understands (names.js), and opens linked finds, quests, tools and extra choices (G.meets in ../discoveries.js).
 * It grows by finding things, by rolls that used it, and by lessons in the Library.
 */
export const FIELDS = {
  nature: { name: 'Natural history', short: 'Nature', icon: 'leaf', text: 'Beasts, birds, fish and flowers, and what they are doing.' },
  relics: { name: 'Antiquities', short: 'Antiquities', icon: 'urn', text: 'Old walls, old graves, and whose they were.' },
  globe: { name: 'Geography', short: 'Geography', icon: 'globe', text: 'Coasts, tides, stars and weather.' },
  folk: { name: 'Peoples and customs', short: 'Customs', icon: 'moonstar', text: 'What people eat, sing, fear and swear by, and why.' },
  // The science of language, not the speaking of any one language: no choice may ask for this field because somebody talks Spanish. The key is kept for old saves.
  tongues: { name: 'Linguistics', short: 'Linguistics', icon: 'quill', text: 'Where words come from, how they change, and what old names and old writing still hide.' },
};
export const FIELD_IDS = Object.keys(FIELDS);
/** What each past has already taught: notes, not ranks. */
export const PAST_NOTES = { fisher: { globe: 2 }, scholar: { tongues: 2, relics: 1 }, privateer: { globe: 2 }, merchant: { folk: 1 }, warrener: { nature: 2 }, player: { folk: 2 } };
/** Said by Dr Bewick when a lesson is over. */
export const LESSONS = {
  nature: ['He shows you a drawer of beaks. You are not to touch the beaks. You learn a good deal about beaks.', 'You draw the same dead heron for five hours. By the end you know why it stood like that.'],
  relics: ['He puts six broken pots in front of you, and asks which of them is lying. It is the fourth.', 'You learn to tell Roman brick from a monk\'s idea of Roman brick.'],
  globe: ['You lay a thread across a globe, and find that the short way is never the straight one.', 'He explains the tides twice. The second time he uses an orange, and it works.'],
  folk: ['He reads you nine versions of one ghost. In all nine, the dog knows first.', 'You learn which saints look after sailors, and which only say that they do.'],
  tongues: ['You follow one word from Rome to Norwich. By the end it has lost its tail, and answers to something else.', 'You learn that "pater" and "father" are one word, left out in different weather.'],
};
