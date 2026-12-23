// Which parts of our own apps are asked about while one is made (23 December 2026, 02:52, Julian on "What should it do?": it offers things
// that should already be there). With the questions as pictures (?qs=1 or 2, lib/askpics.ts):
//   what the leading apps of a kind have anyway is simply in, and never asked;
//   only a real extra is asked about, four at most: something many people of that kind would leave out;
//   one extra alone is not worth a screen: it is in as well, and Customise takes it out in a tap. With nothing to ask, the screen is skipped.
// Without the switch everything is as it was: every part is asked about. Why each stands where it does, kind by kind, with what the leading
// apps say on their own store pages: reports/lookask.md. tests/askpics.py `extras` holds the table to the pages.
import { NATIVE } from '../config';
import { QS } from './askpics';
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
  if (NATIVE || !QS) return parts.slice(0, 6);
  const some = parts.filter((p) => EXTRAS[kind as ModelId]?.includes(p.id)).slice(0, 4);
  return some.length > 1 ? some : [];
};
/** The parts that are out, once they have answered: what they were asked about and did not pick, never what they were not asked about. */
export const leftOut = (kind: string, parts: Feat[], picks: string[]): Feat[] => (NATIVE || !QS ? parts : askable(kind, parts)).filter((f) => !picks.includes(f.label));
