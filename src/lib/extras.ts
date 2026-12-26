// Which parts of our own apps are asked about while one is made (23 December 2026, 02:52, Julian on "What should it do?": it offers things
// that should already be there). Everybody's since 24 December 2026, on the iPhone too:
//   what the leading apps of a kind have anyway is simply in, and never asked;
//   only a real extra is asked about, four at most: something many people of that kind would leave out;
//   one extra alone is not worth a screen: it is in as well, and Customise takes it out in a tap. With nothing to ask, the screen is skipped.
// Why each stands where it does, kind by kind, with what the leading
// apps say on their own store pages: reports/lookask.md. tests/askpics.py `extras` holds the table to the pages.
import type { Feat } from './features';
import type { ModelId } from './models';

/** The extras of each kind. A part that is not here is always in. */
export const EXTRAS: Record<ModelId, string[]> = {
  baby: [],
  books: ['quotes', 'streak'],
  brief: ['sport', 'money', 'word', 'otd'],
  budget: [],
  calories: [],
  chores: ['money', 'check', 'photo'],
  countdown: [],
  fasting: [],
  flashcards: ['match', 'notes'],
  focus: [],
  golf: ['stab', 'gps'],
  habits: [],
  intervals: ['wod', 'clock', 'say'],
  journal: ['guide', 'write'],
  meals: [],
  meditate: [],
  periods: [],
  planner: [],
  pregnancy: ['bump', 'names'],
  quit: ['urges', 'steps'],
  revision: ['papers', 'grades', 'homework'],
  running: [],
  savings: ['chal', 'isa'],
  shopping: ['prices', 'cards', 'photos'],
  skincare: ['clash', 'check'],
  sleep: [],
  split: [],
  subs: ['review', 'use', 'year'],
  todo: ['goal', 'matrix'],
  water: ['nut', 'boost'],
  weight: ['photos', 'body'],
  workouts: ['build', 'body'],
};
/** The parts that are asked about. */
export const askable = (kind: string, parts: Feat[]): Feat[] => {
  const some = parts.filter((p) => EXTRAS[kind as ModelId]?.includes(p.id)).slice(0, 4);
  return some.length > 1 ? some : [];
};
/** The parts that are out, once they have answered: what they were asked about and did not pick, never what they were not asked about. */
export const leftOut = (kind: string, parts: Feat[], picks: string[]): Feat[] => askable(kind, parts).filter((f) => !picks.includes(f.label));
/** What they want of the parts that were asked about: what they tapped, and what they had asked for in their own words already. */
export const wantedParts = (q: { id: string; given?: string[] } | null, ans: Record<string, { picks: string[] } | undefined>): string[] => (q ? [...(q.given || []), ...(ans[q.id]?.picks || [])] : []);
