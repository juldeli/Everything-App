import { DRAW, NATIVE, STORE } from '../config';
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
  // Three that people already pay for, then a surprise that shows how far it goes (Julian, 15 and 16 December). Chosen
  // to read at a glance: one big thing on each screen (a ring, a glass, a timer, a drawing), never a busy list, so the
  // calendar, the budget, the planner and the like are left to be found by asking.
  { key: 'kit-calories', words: 'calorie tracker', glow: '#7dde97', tags: ['calorie', 'calories', 'food', 'macros', 'protein', 'diet'], form: 'tracker', area: 'food' },
  { key: 'kit-water', words: 'water tracker', glow: '#89cad2', tags: ['water', 'drink', 'drinking', 'hydration'], form: 'tracker', area: 'body' },
  { key: 'kit-periods', words: 'period tracker', glow: '#ec9fb0', tags: ['period', 'periods', 'cycle'], form: 'tracker', area: 'body' },
  { key: 'cat1', words: 'study timer with a cat', wild: true, glow: '#edc16e', tags: ['cat', 'kitty', 'study', 'studying', 'timer'], form: 'timer', area: 'study' },
  { key: 'kit-fasting', words: 'fasting tracker', glow: '#ff8c4a', tags: ['fasting', 'fast'], form: 'tracker', area: 'food' },
  { key: 'kit-flashcards', words: 'flashcards for my Spanish', glow: '#7d8cf0', tags: ['flashcards', 'cards', 'french', 'spanish', 'vocab', ...(NATIVE ? [] : ['quizlet'])], form: 'cards', area: 'study' },
  { key: 'kit-sleep', words: 'sleep tracker', glow: '#8990d2', tags: ['sleep', 'sleeping', 'bedtime', 'nap'], form: 'tracker', area: 'sleep' },
  { key: 'kit-quit', words: 'quit vaping tracker', glow: '#8990d2', tags: ['quit', 'quitting', 'vape', 'vaping', 'smoking', 'sober'], form: 'tracker', area: 'habits' },
  { key: 'kit-focus', words: 'study timer', glow: '#94d289', tags: ['study', 'studying', 'focus', 'pomodoro', 'timer'], form: 'timer', area: 'study' },
  { key: 'kit-weight', words: 'weight tracker', glow: '#89d2cb', tags: ['weight', 'weigh', 'scale', 'kg'], form: 'tracker', area: 'body' },
  { key: 'zombies', words: 'running log where zombies chase me', wild: true, glow: '#f08a5d', tags: ['zombie', 'zombies', 'horde'], form: 'game', area: 'fitness' },
  { key: 'kit-shopping', words: 'shopping list', glow: '#f2a08a', tags: ['shopping', 'groceries', 'grocery', 'list', 'supermarket', 'food'], form: 'list', area: 'home' },
  { key: 'kit-running', words: 'running coach', glow: '#d2a289', tags: ['running', 'run', 'runs', '5k', 'marathon', 'coach'], form: 'coach', area: 'fitness' },
  { key: 'kit-revision', words: 'revision timetable', glow: '#8fa8ff', tags: ['revision', 'revise', 'exams', 'exam', 'timetable', 'study', 'gcse', 'gcses', 'levels', 'a-level', 'a-levels'], form: 'planner', area: 'study' },
  { key: 'grumpy', words: 'weather with a grumpy robot', wild: true, glow: '#f2a541', tags: ['weather', 'rain', 'forecast', 'robot'], form: 'daily', area: 'day' },
  { key: 'kit-journal', words: 'mood journal', glow: '#a9d289', tags: ['mood', 'journal', 'diary', 'feelings', 'gratitude', 'grateful'], form: 'journal', area: 'mind' },
  { key: 'kit-workouts', words: 'gym workout log', glow: '#89a5d2', tags: ['gym', 'workout', 'workouts', 'lifting', 'weights'], form: 'log', area: 'fitness' },
  { key: 'kit-subs', words: 'subscription tracker', glow: '#a99bff', tags: ['subscription', 'subscriptions', 'bills', 'renewals', 'trial', 'trials'], form: 'tracker', area: 'money' },
  { key: 'walk', words: 'step goal that walks me across Britain', wild: true, glow: '#9fc4a0', tags: ['steps', 'walk', 'walking', 'britain', 'hike'], form: 'challenge', area: 'fitness' },
  { key: 'kit-meditate', words: 'meditation app', glow: '#9fb4ff', tags: ['meditate', 'meditation', 'mindfulness', 'breathing', 'calm', ...(NATIVE ? [] : ['headspace'])], form: 'guide', area: 'mind' },
  { key: 'kit-pregnancy', words: 'pregnancy tracker', glow: '#f2a3b5', tags: ['pregnancy', 'pregnant', 'bump', 'due', 'kicks', 'contractions'], form: 'tracker', area: 'family' },
  { key: 'kit-habits', words: 'habit tracker', glow: '#89bdd2', tags: ['habit', 'habits', 'streak', 'streaks'], form: 'tracker', area: 'habits' },
  { key: 'sleepy', words: 'sleep tracker with sleepy animals', wild: true, glow: '#8990d2', tags: ['animals', 'sleepy', 'sleep'], form: 'tracker', area: 'sleep' },
];

// With ?draw=1 the three apps with a new look (DRAW in config.ts) have a picture of it.
export const exampleImg = (key: string) => import.meta.env.BASE_URL + (DRAW && /^kit-(?:calories|flashcards|focus)$/.test(key) ? 'draw' : 'gallery') + '/ex-' + key + '.webp';
if (DRAW) for (const e of [...EXAMPLES, ...TOP_TEN]) e.glow = ({ 'kit-calories': '#dca6bd', 'kit-flashcards': '#a3cfb6', 'kit-focus': '#a9b8e2' } as Record<string, string>)[e.key] || e.glow;

// The picture of the sleepy animals shows a score for a night's sleep, and nothing here gives a night a score any more (22 December
// 2026, row 2.8 of tests/launch.md): not in the App Store version, where a picture has to be of what is made.
const held = (e: Example): boolean => kept(e.words) || (STORE && e.key === 'sleepy');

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

/** Cards of the ready-made apps the first screen has no picture of (23 December 2026, scripts/card-shot.py): the colour at the top and at the
 *  foot of each. Their pictures are public/gallery/card-<key>.webp. */
const CARDS: Record<string, readonly [top: string, foot: string]> = {
  'kit-baby': ['#fef2f2', '#fef3f0'],
  'kit-books': ['#fef2f2', '#fef2f2'],
  'kit-brief': ['#f6f4f2', '#f6f4f0'],
  'kit-chores': ['#fef2f2', '#fcf4f0'],
  'kit-countdown': ['#fcf3f4', '#fcf3f4'],
  'kit-golf': ['#1e714a', '#f2f5f1'],
  'kit-intervals': ['#fef2f2', '#fef2f2'],
  'kit-planner': ['#ffffff', '#ffffff'],
  'kit-savings': ['#f3f5f5', '#f3f5f5'],
  'kit-skincare': ['#f6f4f5', '#f6f4f5'],
  'kit-split': ['#eef8f5', '#eef8f5'],
};
export const cardImg = (key: string): string => (CARDS[key] ? `${import.meta.env.BASE_URL}gallery/card-${key}.webp` : exampleImg(key));
export const cardScreen = (key: string): string => (CARDS[key] ? `linear-gradient(to bottom, ${CARDS[key][0]} 0 50%, ${CARDS[key][1]} 50% 100%)` : exampleScreen(key));

/** What a card says when a tap opens a ready-made app as it comes: nothing about Spanish is in it yet. */
const AS_IT_COMES: Partial<Record<ModelId, string>> = { flashcards: 'flashcards' };

/** The cards for this person, best first (`another` in rank.ts). `off`: whether a ready-made app is switched off for everyone. */
export const cardsFor = (who: Who, count: number, off: (id: ModelId) => boolean = () => false): Card[] =>
  another(who, { count: count + 8, drawn: Object.keys(CARDS) })
    .filter((c) => !(c.model && off(c.model)) && !(STORE && c.key === 'sleepy'))
    .slice(0, count)
    .map((c) => ({ ...c, words: (c.model && AS_IT_COMES[c.model]) || c.words }));
