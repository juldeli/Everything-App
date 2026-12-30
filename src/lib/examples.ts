import { NATIVE, STORE } from '../config';
import { local } from './american';
import { kept, unasked } from './kept';
import { exampleScreen } from './example-tops';
import type { ModelId } from './models';
import { type Card, type Who, another } from './rank';
import { TOP_TEN } from './top-ten';
// The real apps the builder made, shown sliding past on the first screen. Two that people already pay for, then one
// surprise that nobody would think to ask for (each surprise is modelled on a strange app that makes real money: a cat
// that sits with you while you study, sleepy animals, zombies on a run). Pictures in public/gallery/ex-<key>.webp:
// the top of each app, photographed at a phone's width. How they were made: CLAUDE.md, "The first screen (0.15)";
// eleven were made again through the whole build on 13 December 2026 ("The showcase made again (0.19.3)").

/**
 * The kind of app an example is, in the word a person would use for it ("a tracker", "a timer"). Ideas offered together
 * are each of a different kind (Julian, 16 December, on the library's Make another: "we got 4 trackers").
 */
export type Form = 'tracker' | 'timer' | 'cards' | 'list' | 'coach' | 'planner' | 'journal' | 'log' | 'guide' | 'toy' | 'game' | 'daily' | 'challenge';

export type Example = {
  key: string;
  /** What someone would type to get it: shown in the box while it is on screen. */
  words: string;
  /** A surprise rather than an everyday one. */
  wild?: boolean;
  /** A soft colour taken from its own colours (no longer drawn since 0.19, kept for later). */
  glow: string;
  /** Words in the box that bring it to the front. */
  tags: string[];
  /** What kind of app it is (a surprise too: the cat study timer is a timer). */
  form: Form;
  /** The part of life it is for (food, body, study...): ideas that go with the apps someone already has come first. */
  area: string;
};

// Another app's name in the tags is what people type for the kind of thing it is: only ever matched, never shown, and not in the
// iPhone app at all (22 December 2026, row 4.3 of tests/launch.md).
export const EXAMPLES: Example[] = [
  // The surprises are apps our own AI wrote in the tests of 26 December 2026, photographed as they came (design/examples, scripts/example-made.py). The
  // five before them were cartoon scenes it had drawn: "nothing in the entire app should be made purely by AI" (Julian, 25 December).
  // Three that people already pay for, then a surprise that shows how far it goes (Julian, 15 and 16 December). Chosen
  // to read at a glance: one big thing on each screen (a ring, a glass, a timer, a drawing), never a busy list, so the
  // calendar, the budget, the planner and the like are left to be found by asking.
  { key: 'kit-calories', words: 'calorie tracker', glow: '#eaa394', tags: ['calorie', 'calories', 'food', 'macros', 'protein', 'diet'], form: 'tracker', area: 'food' },
  { key: 'kit-water', words: 'water tracker', glow: '#8fc2ea', tags: ['water', 'drink', 'drinking', 'hydration'], form: 'tracker', area: 'body' },
  { key: 'kit-periods', words: 'period tracker', glow: '#ec9fb0', tags: ['period', 'periods', 'cycle'], form: 'tracker', area: 'body' },
  // No game in the App Store version until Apple has let us in (Julian, 30 December 2026: "Hide them, but make one if asked").
  ...(STORE ? [] : [{ key: 'van', words: 'puzzle about packing a van', wild: true, glow: '#c9ab7c', tags: ['puzzle', 'puzzles', 'packing', 'parcels', 'van', 'blocks'], form: 'game', area: 'day' }] satisfies Example[]),
  { key: 'kit-fasting', words: 'fasting tracker', glow: '#dd92cb', tags: ['fasting', 'fast'], form: 'tracker', area: 'food' },
  { key: 'kit-flashcards', words: 'flashcards for my Spanish', glow: '#97a8ee', tags: ['flashcards', 'cards', 'french', 'spanish', 'vocab', ...(NATIVE ? [] : ['quizlet'])], form: 'cards', area: 'study' },
  { key: 'kit-sleep', words: 'sleep tracker', glow: '#8990d2', tags: ['sleep', 'sleeping', 'bedtime', 'nap'], form: 'tracker', area: 'sleep' },
  { key: 'kit-quit', words: 'quit vaping tracker', glow: '#9cc3d0', tags: ['quit', 'quitting', 'vape', 'vaping', 'smoking', 'sober'], form: 'tracker', area: 'habits' },
  { key: 'kit-focus', words: 'study timer', glow: '#f0b26a', tags: ['study', 'studying', 'focus', 'pomodoro', 'timer'], form: 'timer', area: 'study' },
  { key: 'kit-weight', words: 'weight tracker', glow: '#89d2cb', tags: ['weight', 'weigh', 'scale', 'kg'], form: 'tracker', area: 'body' },
  { key: 'bike', words: 'bike log for when parts wear out', wild: true, glow: '#9fd9c0', tags: ['bike', 'bikes', 'cycling', 'chain', 'rides'], form: 'log', area: 'fitness' },
  { key: 'kit-shopping', words: 'shopping list', glow: '#a9cf8f', tags: ['shopping', 'groceries', 'grocery', 'list', 'supermarket', 'food'], form: 'list', area: 'home' },
  { key: 'kit-running', words: 'running coach', glow: '#b3a0f3', tags: ['running', 'run', 'runs', '5k', 'marathon', 'coach'], form: 'coach', area: 'fitness' },
  { key: 'kit-revision', words: 'revision timetable', glow: '#8fa8ff', tags: ['revision', 'revise', 'exams', 'exam', 'timetable', 'study', 'gcse', 'gcses', 'levels', 'a-level', 'a-levels'], form: 'planner', area: 'study' },
  { key: 'swim', words: 'swim log for the lido', wild: true, glow: '#7fb0f2', tags: ['swim', 'swims', 'swimming', 'pool', 'lido', 'lengths'], form: 'log', area: 'fitness' },
  { key: 'kit-journal', words: 'mood journal', glow: '#dcc9a6', tags: ['mood', 'journal', 'diary', 'feelings', 'gratitude', 'grateful'], form: 'journal', area: 'mind' },
  { key: 'kit-workouts', words: 'gym workout log', glow: '#89a5d2', tags: ['gym', 'workout', 'workouts', 'lifting', 'weights'], form: 'log', area: 'fitness' },
  { key: 'kit-subs', words: 'subscription tracker', glow: '#a99bff', tags: ['subscription', 'subscriptions', 'bills', 'renewals', 'trial', 'trials'], form: 'tracker', area: 'money' },
  { key: 'knit', words: 'row counter for my knitting', wild: true, glow: '#efa3b8', tags: ['knit', 'knitting', 'crochet', 'wool', 'yarn', 'rows'], form: 'log', area: 'home' },
  { key: 'kit-meditate', words: 'meditation app', glow: '#a9bdb2', tags: ['meditate', 'meditation', 'mindfulness', 'breathing', 'calm', ...(NATIVE ? [] : ['headspace'])], form: 'guide', area: 'mind' },
  { key: 'kit-pregnancy', words: 'pregnancy tracker', glow: '#a5cdb0', tags: ['pregnancy', 'pregnant', 'bump', 'due', 'kicks', 'contractions'], form: 'tracker', area: 'family' },
  { key: 'kit-habits', words: 'habit tracker', glow: '#86d3de', tags: ['habit', 'habits', 'streak', 'streaks'], form: 'tracker', area: 'habits' },
  { key: 'choir', words: 'choir songs to learn by heart', wild: true, glow: '#7f9cf0', tags: ['choir', 'song', 'songs', 'singing', 'lyrics'], form: 'cards', area: 'mind' },
];

// The pictures of our own apps, as they are now (scripts/example-all.py).
export const exampleImg = (key: string) => import.meta.env.BASE_URL + 'gallery/ex-' + key + '.webp';

const held = (e: Example): boolean => kept(e.words);

/** The ones this person is shown: not the ones kept from under 18s (kept.ts). */
export const examplesFor = (): Example[] => EXAMPLES.filter((e) => !held(e) && !unasked(e.words));

/** The example that best matches what is in the box, if any word of it does. */
export function matchExample(text: string, shown: readonly Example[] = EXAMPLES): number {
  const ws: string[] = text.toLowerCase().match(/[a-z0-9-]+/g) ?? [];
  if (!ws.length) return -1;
  let best = -1;
  let score = 0;
  shown.forEach((e, i) => {
    const s = e.tags.reduce((n, t) => n + (ws.includes(t) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      best = i;
    }
  });
  return best;
}

// ---------- the cards of Make another ----------

/** The ready-made apps the first screen has no picture of. Every idea's own picture is public/posters/<key>.webp (tools/posters). */
const DRAWN: readonly string[] = ['kit-baby', 'kit-books', 'kit-brief', 'kit-chores', 'kit-countdown', 'kit-golf', 'kit-intervals', 'kit-planner', 'kit-savings', 'kit-skincare', 'kit-split'];

/** What a card says when a tap opens a ready-made app as it comes: nothing about Spanish is in it yet. */
const AS_IT_COMES: Partial<Record<ModelId, string>> = { flashcards: 'flashcards' };

/** The cards for this person, best first (`another` in rank.ts). `off`: whether a ready-made app is switched off for everyone. */
export const cardsFor = (who: Who, count: number, off: (id: ModelId) => boolean = () => false): Card[] =>
  another(who, { count: count + 8, drawn: DRAWN })
    .filter((c) => !(c.model && off(c.model)))
    .slice(0, count)
    .map((c) => ({ ...c, words: local((c.model && AS_IT_COMES[c.model]) || c.words) }));
