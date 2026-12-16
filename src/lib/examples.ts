// The real apps the builder made, shown sliding past on the first screen. Two that people already pay for, then one
// surprise that nobody would think to ask for (each surprise is modelled on a strange app that makes real money: a cat
// that sits with you while you study, sleepy animals, zombies on a run). Pictures in public/gallery/ex-<key>.webp:
// the top of each app, photographed at a phone's width. How they were made: CLAUDE.md, "The first screen (0.15)";
// eleven were made again through the whole build on 13 December 2026 ("The showcase made again (0.19.3)").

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
};

export const EXAMPLES: Example[] = [
  // Three that people already pay for, then a surprise that shows how far it goes (Julian, 15 and 16 December). Chosen
  // to read at a glance: one big thing on each screen (a ring, a glass, a timer, a drawing), never a busy list, so the
  // calendar, the budget, the planner and the like are left to be found by asking.
  { key: 'kit-calories', words: 'calorie tracker', glow: '#7dde97', tags: ['calorie', 'calories', 'food', 'macros', 'protein', 'diet'] },
  { key: 'kit-water', words: 'water tracker', glow: '#89cad2', tags: ['water', 'drink', 'drinking', 'hydration'] },
  { key: 'kit-periods', words: 'period tracker', glow: '#ec9fb0', tags: ['period', 'periods', 'cycle'] },
  { key: 'cat1', words: 'study timer with a cat', wild: true, glow: '#edc16e', tags: ['cat', 'kitty', 'study', 'studying', 'timer'] },
  { key: 'kit-fasting', words: 'fasting tracker', glow: '#ff8c4a', tags: ['fasting', 'fast'] },
  { key: 'kit-flashcards', words: 'flashcards for my French', glow: '#7d8cf0', tags: ['flashcards', 'cards', 'quizlet', 'french', 'spanish', 'vocab'] },
  { key: 'kit-sleep', words: 'sleep tracker', glow: '#8990d2', tags: ['sleep', 'sleeping', 'bedtime', 'nap'] },
  { key: 'dogtalk', words: 'what my dog is thinking', wild: true, glow: '#f0a24a', tags: ['dog', 'dogs', 'puppy', 'thinking', 'translator'] },
  { key: 'kit-quit', words: 'quit vaping tracker', glow: '#8990d2', tags: ['quit', 'quitting', 'vape', 'vaping', 'smoking', 'sober'] },
  { key: 'kit-focus', words: 'study timer', glow: '#94d289', tags: ['study', 'studying', 'focus', 'pomodoro', 'timer'] },
  { key: 'kit-weight', words: 'weight tracker', glow: '#89d2cb', tags: ['weight', 'weigh', 'scale', 'kg'] },
  { key: 'zombies', words: 'running log where zombies chase me', wild: true, glow: '#f08a5d', tags: ['zombie', 'zombies', 'horde'] },
  { key: 'kit-shopping', words: 'shopping list', glow: '#f2a08a', tags: ['shopping', 'groceries', 'grocery', 'list', 'supermarket', 'food'] },
  { key: 'kit-running', words: 'running coach', glow: '#d2a289', tags: ['running', 'run', 'runs', '5k', 'marathon', 'coach'] },
  { key: 'kit-revision', words: 'revision timetable', glow: '#8fa8ff', tags: ['revision', 'revise', 'exams', 'exam', 'timetable', 'study', 'gcse', 'gcses', 'levels', 'a-level', 'a-levels'] },
  { key: 'grumpy', words: 'weather with a grumpy robot', wild: true, glow: '#f2a541', tags: ['weather', 'rain', 'forecast', 'robot'] },
  { key: 'kit-journal', words: 'mood journal', glow: '#a9d289', tags: ['mood', 'journal', 'diary', 'feelings', 'gratitude', 'grateful'] },
  { key: 'kit-workouts', words: 'gym workout log', glow: '#89a5d2', tags: ['gym', 'workout', 'workouts', 'lifting', 'weights'] },
  { key: 'kit-subs', words: 'subscription tracker', glow: '#a99bff', tags: ['subscription', 'subscriptions', 'bills', 'renewals', 'trial', 'trials'] },
  { key: 'walk', words: 'step goal that walks me across Britain', wild: true, glow: '#9fc4a0', tags: ['steps', 'walk', 'walking', 'britain', 'hike'] },
  { key: 'kit-meditate', words: 'meditation app', glow: '#9fb4ff', tags: ['meditate', 'meditation', 'mindfulness', 'breathing', 'calm', 'headspace'] },
  { key: 'kit-pregnancy', words: 'pregnancy tracker', glow: '#f2a3b5', tags: ['pregnancy', 'pregnant', 'bump', 'due', 'kicks', 'contractions'] },
  { key: 'kit-habits', words: 'habit tracker', glow: '#89bdd2', tags: ['habit', 'habits', 'streak', 'streaks'] },
  { key: 'sleepy', words: 'sleep tracker with sleepy animals', wild: true, glow: '#8990d2', tags: ['animals', 'sleepy'] },
];

export const exampleImg = (key: string) => import.meta.env.BASE_URL + 'gallery/ex-' + key + '.webp';

/** The example that best matches what is in the box, if any word of it does. */
export function matchExample(text: string): number {
  const ws: string[] = text.toLowerCase().match(/[a-z0-9-]+/g) ?? [];
  if (!ws.length) return -1;
  let best = -1;
  let score = 0;
  EXAMPLES.forEach((e, i) => {
    const s = e.tags.reduce((n, t) => n + (ws.includes(t) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      best = i;
    }
  });
  return best;
}
