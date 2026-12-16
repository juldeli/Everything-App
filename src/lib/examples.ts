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
  // Three that people already pay for, then a surprise (Julian, 15 December: "one in every three or four outlandish").
  // The everyday ones are the hand-made apps (pictures ex-kit-*), the best looking things it makes.
  { key: 'kit-calories', words: 'calorie tracker', glow: '#7dde97', tags: ['calorie', 'calories', 'food', 'macros', 'protein', 'diet'] },
  { key: 'kit-flashcards', words: 'flashcards for my French', glow: '#7d8cf0', tags: ['flashcards', 'cards', 'quizlet', 'revise', 'revision', 'french', 'spanish', 'vocab'] },
  { key: 'kit-periods', words: 'period tracker', glow: '#ec9fb0', tags: ['period', 'periods', 'cycle'] },
  { key: 'cat1', words: 'study timer with a cat', wild: true, glow: '#edc16e', tags: ['cat', 'kitty', 'study', 'studying', 'timer'] },
  { key: 'kit-budget', words: 'budget planner', glow: '#89a5d2', tags: ['budget', 'money', 'spending', 'savings'] },
  { key: 'kit-workouts', words: 'gym workout log', glow: '#89a5d2', tags: ['gym', 'workout', 'workouts', 'lifting', 'weights'] },
  { key: 'kit-baby', words: 'baby feed tracker', glow: '#89a6d2', tags: ['baby', 'feeds', 'feeding', 'nappies', 'newborn'] },
  { key: 'zombies', words: 'running log where zombies chase me', wild: true, glow: '#f08a5d', tags: ['zombie', 'zombies', 'horde'] },
  { key: 'kit-journal', words: 'mood journal', glow: '#a9d289', tags: ['mood', 'journal', 'diary', 'feelings', 'gratitude', 'grateful'] },
  { key: 'kit-habits', words: 'habit tracker', glow: '#89bdd2', tags: ['habit', 'habits', 'streak', 'streaks'] },
  { key: 'kit-meals', words: 'meal planner', glow: '#d5af86', tags: ['meal', 'meals', 'dinner', 'dinners', 'recipes'] },
  { key: 'sleepy', words: 'sleep tracker with sleepy animals', wild: true, glow: '#8990d2', tags: ['animals', 'sleepy'] },
  { key: 'kit-todo', words: 'to-do list', glow: '#e88f73', tags: ['todo', 'to-do', 'tasks', 'task', 'list'] },
  { key: 'kit-planner', words: 'day planner', glow: '#e88f73', tags: ['planner', 'plan', 'schedule', 'day', 'timetable'] },
  { key: 'kit-water', words: 'water tracker', glow: '#89cad2', tags: ['water', 'drink', 'drinking', 'hydration'] },
  { key: 'grumpy', words: 'weather with a grumpy robot', wild: true, glow: '#f2a541', tags: ['weather', 'rain', 'forecast', 'robot'] },
  { key: 'kit-books', words: 'reading tracker', glow: '#d28989', tags: ['books', 'book', 'reading', 'read', 'goodreads'] },
  { key: 'kit-sleep', words: 'sleep tracker', glow: '#8990d2', tags: ['sleep', 'sleeping', 'bedtime', 'nap'] },
  { key: 'kit-focus', words: 'study timer', glow: '#94d289', tags: ['study', 'studying', 'focus', 'pomodoro', 'timer'] },
  { key: 'stars', words: 'brutally honest horoscope', wild: true, glow: '#e0b45c', tags: ['horoscope', 'astrology', 'zodiac', 'stars'] },
  { key: 'kit-weight', words: 'weight tracker', glow: '#89d2cb', tags: ['weight', 'weigh', 'scale', 'kg'] },
  { key: 'kit-quit', words: 'quit vaping tracker', glow: '#8990d2', tags: ['quit', 'quitting', 'vape', 'vaping', 'smoking', 'sober'] },
  { key: 'kit-fasting', words: 'fasting tracker', glow: '#ff8c4a', tags: ['fasting', 'fast'] },
  { key: 'dogtalk', words: 'what my dog is thinking', wild: true, glow: '#f0a24a', tags: ['dog', 'dogs', 'puppy', 'thinking', 'translator'] },
  { key: 'kit-running', words: 'running coach', glow: '#d2a289', tags: ['running', 'run', 'runs', '5k', 'marathon', 'coach'] },
  { key: 'kit-countdown', words: 'exam countdown', glow: '#a989d2', tags: ['countdown', 'exam', 'exams', 'birthday', 'holiday'] },
  { key: 'french', words: 'French tutor', glow: '#ed7d6e', tags: ['tutor', 'language', 'german'] },
  { key: 'walk', words: 'step goal that walks me across Britain', wild: true, glow: '#9fc4a0', tags: ['steps', 'walk', 'walking', 'britain', 'hike'] },
  { key: 'spelling', words: 'spelling game', glow: '#e88f73', tags: ['spelling', 'spellings', 'phonics', 'words'] },
  { key: 'chores', words: 'chore chart for the kids', glow: '#e5c376', tags: ['chore', 'chores', 'cleaning', 'housework', 'kids'] },
  { key: 'sleep', words: 'sleep sounds', glow: '#7f8fd8', tags: ['sounds', 'noise', 'lullaby'] },
  { key: 'pet', words: 'self-care pet', wild: true, glow: '#d28989', tags: ['pet', 'self-care', 'selfcare', 'kind'] },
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
