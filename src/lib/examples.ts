import { NATIVE, STORE } from '../config';
import { kept } from './kept';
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
  { key: 'dogtalk', words: 'what my dog is thinking', wild: true, glow: '#f0a24a', tags: ['dog', 'dogs', 'puppy', 'thinking', 'translator'], form: 'toy', area: 'pets' },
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

export const exampleImg = (key: string) => import.meta.env.BASE_URL + 'gallery/ex-' + key + '.webp';

// The picture of the sleepy animals shows a score for a night's sleep, and nothing here gives a night a score any more (22 December
// 2026, row 2.8 of tests/launch.md): not in the App Store version, where a picture has to be of what is made.
const held = (e: Example): boolean => kept(e.words) || (STORE && e.key === 'sleepy');

/** The ones this person is shown: not the ones kept from under 18s (kept.ts). */
export const examplesFor = (): Example[] => EXAMPLES.filter((e) => !held(e));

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

/** Parts of life that go together: someone with a calorie tracker is likely to want a shopping list or a gym log next. */
const NEAR: Record<string, string[]> = {
  food: ['fitness', 'home', 'body'],
  body: ['food', 'fitness', 'sleep'],
  fitness: ['food', 'body', 'sleep'],
  study: ['mind', 'sleep', 'day'],
  mind: ['sleep', 'habits', 'study'],
  sleep: ['mind', 'body'],
  habits: ['mind', 'fitness', 'body'],
  home: ['food', 'money'],
  money: ['home', 'day'],
  family: ['body', 'sleep', 'home'],
  pets: ['home', 'fitness'],
  day: ['money', 'study'],
};
/** The words that say what kind of app someone already has, even one no example matches ("my Christmas planner"). */
const FORM_WORDS: [Form, string[]][] = [
  ['tracker', ['tracker', 'tracking', 'counter']],
  ['timer', ['timer', 'pomodoro', 'stopwatch']],
  ['cards', ['flashcards', ...(NATIVE ? [] : ['quizlet'])]],
  ['list', ['list', 'checklist', 'shopping']],
  ['coach', ['coach']],
  ['planner', ['planner', 'timetable', 'schedule']],
  ['journal', ['journal', 'diary']],
  ['log', ['log', 'logbook']],
  ['game', ['game', 'quiz']],
];

/**
 * The library's "Make another" ideas (18 December 2026, Julian on 16 December: "we got 4 trackers"): apps they do not
 * have yet, each a different kind, the ones that go with the apps they already have first, and in the last place a
 * surprise of yet another kind. The first, average pick is the most popular trackers in a row; what only this person has
 * is their own library, so the ideas start from it (the antialgorithm skill, the creative layer). Same library, same ideas.
 */
/** Make another: the top ten first, in order, leaving out any they have (lib/top-ten.ts); then, for any room left,
 *  ideas of other kinds that go with their apps (nextBeyond). */
export function nextIdeas(have: string[], count: number): Example[] {
  if (count < 1) return [];
  const words = wordSet(have);
  const top = TOP_TEN.filter((e) => !kept(e.words) && !e.tags.some((t) => words.has(t))).slice(0, count);
  if (top.length >= count) return top;
  const skip = new Set([...top.map((e) => e.key), ...TOP_TEN.map((e) => e.key)]);
  return [...top, ...nextBeyond(have, count - top.length, skip)];
}

function wordSet(have: string[]): Set<string> {
  const words = new Set<string>();
  for (const w of have.flatMap((h) => String(h ?? '').slice(0, 2000).toLowerCase().match(/[a-z0-9-]+/g) ?? []))
    for (const p of [w, ...w.split('-')])
      if (p) {
        words.add(p);
        if (p.length > 5 && p.endsWith('ing')) words.add(p.slice(0, -3));
        if (p.length > 3 && p.endsWith('s')) words.add(p.slice(0, -1));
      }
  return words;
}

/** Ideas beyond the top ten: each a different kind, the ones that go with their apps first, a surprise last. */
export function nextBeyond(have: string[], count: number, skip: Set<string> = new Set()): Example[] {
  if (count < 1) return [];
  // Whole words, their parts when joined by a hyphen ("calorie-counter"), and their plain form ("journaling", "habits").
  const words = new Set<string>();
  for (const w of have.flatMap((h) => String(h ?? '').slice(0, 2000).toLowerCase().match(/[a-z0-9-]+/g) ?? []))
    for (const p of [w, ...w.split('-')])
      if (p) {
        words.add(p);
        if (p.length > 5 && p.endsWith('ing')) words.add(p.slice(0, -3));
        if (p.length > 3 && p.endsWith('s')) words.add(p.slice(0, -1));
      }
  const had = EXAMPLES.filter((e) => e.tags.some((t) => words.has(t)));
  const forms = new Set<Form>(had.map((e) => e.form));
  for (const [f, ws] of FORM_WORDS) if (ws.some((w) => words.has(w))) forms.add(f);
  const areas = new Set(had.map((e) => e.area));
  const near = new Set([...areas].flatMap((a) => NEAR[a] ?? []));
  // Their own parts of life rank below the ones next to them: a second sleep app is not what goes with a sleep app.
  const left = EXAMPLES.map((e, i) => ({ e, s: (areas.has(e.area) ? 1 : near.has(e.area) ? 3 : 0) + (forms.has(e.form) ? 0 : 2) - i / 100 })).filter(
    ({ e }) => !had.includes(e) && !skip.has(e.key) && !held(e),
  );
  const out: Example[] = [];
  // The best one left of this sort that is a kind not offered yet, and better still a part of life not offered yet (a
  // running coach and a zombie run side by side are two kinds of app about the same thing).
  const take = (wild: boolean) => {
    let best: Example | null = null;
    let top = -Infinity;
    for (const { e, s } of left) {
      if (!!e.wild !== wild || out.includes(e) || out.some((o) => o.form === e.form)) continue;
      const v = s - (out.some((o) => o.area === e.area) ? 3 : 0);
      if (v > top) {
        top = v;
        best = e;
      }
    }
    if (best) out.push(best);
    return !!best;
  };
  for (let k = 0; k < (count >= 2 ? count - 1 : count); k++) if (!take(false)) break;
  if (count >= 2) take(true) || take(false);
  // A library that already has most kinds: fill the row from the rest, a new kind first (another surprise if need be),
  // then anything but a second tracker, never a second tracker (a row of trackers is the fault this fixes). Everyday
  // ideas stay in front of the surprises, so a surprise never comes before an everyday idea.
  const rest = left.slice().sort((a, b) => b.s - a.s).map(({ e }) => e);
  while (out.length < count) {
    const e =
      rest.find((x) => !out.includes(x) && !out.some((o) => o.form === x.form)) ??
      rest.find((x) => !out.includes(x) && x.form !== 'tracker');
    if (!e) break;
    const firstWild = out.findIndex((o) => o.wild);
    if (e.wild || firstWild < 0) out.push(e);
    else out.splice(firstWild, 0, e);
  }
  // Short of the number asked for, with rows of two: an even number. Drop one of the extra surprises if there are any,
  // else the last everyday idea, so the last surprise stays; one idea alone would leave half a row, so then none.
  if (out.length < count && count % 2 === 0 && out.length % 2 === 1) {
    if (out.length === 1) return [];
    const wilds = out.flatMap((o, i) => (o.wild ? [i] : []));
    const plain = out.flatMap((o, i) => (o.wild ? [] : [i]));
    out.splice(wilds.length >= 2 ? wilds[wilds.length - 2] : plain.length ? plain[plain.length - 1] : out.length - 1, 1);
  }
  return out;
}
