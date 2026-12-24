/**
 * How the Rutter is ordered. Every discovery of every kind (sights, creatures, sealed pages, linked finds) belongs to one
 * category (here) and one field of study (names.js). To add a category, add it here; the Rutter, the counts and the filters follow.
 */
import { merged } from './packs.js';
export const CATEGORIES = {
  coast: { name: 'The coast', icon: 'chart', text: 'Capes, cliffs, islands, and water that kills ships.' },
  works: { name: 'Old works', icon: 'castle', text: 'What people built, and what the sea has left of it.' },
  low: { name: 'The Low Countries', icon: 'harbour', text: 'East of the old edge of the chart. Barnaby wrote on the first page: "Flat. Look twice."' },
  living: { name: 'Living things', icon: 'leaf', text: 'Blank pages for beasts, birds and flowers. Nobody can tell you where and when to look, but people talk.' },
  ...merged('categories'),
  west: { name: 'The New World', icon: 'globe', far: true, text: 'Barnaby left these pages empty. He wrote only one line on the first of them: "Somebody will have to go."' },
  wonders: { name: 'Sealed pages', icon: 'moonstar', text: 'Barnaby left these glued shut. They are things that a ship can sail straight past.' },
};
export const CATEGORY_IDS = Object.keys(CATEGORIES);
/** Sights are sorted by their `kind`, unless they say otherwise with `cat`. */
const WORKS = ['Fortress', 'Sea mark', 'Lighthouse', 'Abbey isle', 'Abbey', 'Ruin', 'Holy isles', 'Holy island', 'Wreck'];
export const sightCat = (s) => s.cat || (WORKS.includes(s.kind) ? 'works' : 'coast');
