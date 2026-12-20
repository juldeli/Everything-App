// Copying an app the AI has not heard of (Julian, 20 December 2026: "copies NeatEat on the App Store ... It came up with
// something super shitty, not a direct copy, not even in functionality"). The plain parts, with no network and no Deno,
// so `npm run check` can try them on saved App Store answers: which words in a wish name an app, which App Store title
// is that name, which of several is the one meant, which ready-made app copies it, and how the brief is kept safe.

export type StoreLite = { id: number; name: string; ratings: number; genre: string; about: string; seller?: string };
export type Found<T extends StoreLite = StoreLite> = { app: T; cc: string; name: string };

export const squash = (x: string): string => x.toLowerCase().replace(/[^a-z0-9]+/g, '');
/** An App Store name without its tagline: "NeatEat - Meal Planner" is NeatEat; a title with no tagline stays whole. */
export const baseOf = (n: string): string => n.split(/\s[-–—|]\s|:\s|\s\|\s/)[0].trim().slice(0, 40);

// Words that describe a kind of app rather than name one: the phone's own list (PLAIN in src/lib/features.ts, which
// npm run check keeps inside this one), the words the server already treated as common, and more kinds and objects.
// "a countdown app", "a weather app" and "a pregnancy app" name no app (the review, 20 December: each was looked up and
// matched to an app of that name, so the ready-made app was dropped, or "Which one?" asked for a general wish).
export const PLAINWORDS = new Set(
  (
    'the my a an app apps ai pro plus free lite simple smart daily best easy tracker track timer timers journal diary planner plan budget money notes list lists study learn quiz focus health food meal meals diet weight sleep log workout workouts fitness gym habit habits water period periods calorie calories counter cards card flashcards tabata interval intervals countdown chore chores shopping grocery split bill bills subscription subscriptions revision exam exams baby pregnancy meditation fasting running run book books reading quit sober spending expense expenses calm strong structured rise zero cycle weather news morning brief golf scorecard skincare skin routine routines savings saving goal goals days since things day one get revising settle up bring streak streaks smoke smoking vape vaping time drink drinking stop stopping to do timetable past paper papers manager our groceries ' +
    'count reminder note flashcard pill pills mood bible prayer language vocab english french spanish german italian chess coach step steps ' +
    'notebook notepad toy toys fidget asmr pet pets care self suspect detective mystery drawing draw sketch paint art photo photos camera recipe recipes cooking cook movie movies film films music song songs video videos chat game games puzzle puzzles word words maths math football soccer basketball tennis walking yoga pilates dream dreams stress anxiety kids kid family school homework plant plants garden dog dogs cat cats car cars travel trip holiday holidays clock alarm calendar schedule new old mini thing something ' +
    'me make build create copy clone like version please want need give help with for of and that this but just bird birds animal animals farm house home'
  ).split(/\s+/),
);
const plain = (t: string) => t.split(' ').every((w) => PLAINWORDS.has(w));

/**
 * Words in the wish that name an app to copy. The names the AI read in it come first and are the only ones used when
 * there are any (it knows "the fabulous app" names an app and "a notebook app" does not). Only when it gave none (it
 * was slow or down) is a short wish taken as a name ("make me retro bowl"), never a part of a longer phrase (the
 * review: "make me a flappy bird game" became "bird", a scooter-hire app). Plain kinds of app are never names.
 */
export function candidates(wish: string, said: string[]): string[] {
  const out: string[] = [];
  const add = (x: string) => {
    const t = x
      .toLowerCase()
      .replace(/[^a-z0-9&'+ ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(the|a|an|my|this|that)\s+/, '')
      .replace(/\s+(app|apps|game|application)$/, '');
    if (!t || t.length < 3 || t.length > 40 || plain(t)) return;
    if (!out.some((o) => squash(o) === squash(t))) out.push(t);
  };
  said.slice(0, 2).forEach((x) => add(String(x)));
  if (out.length) return out;
  const own = wish
    .toLowerCase()
    .replace(/^\s*(please\s+)?(make|build|create|give|copy|clone)\s+(me\s+)?(a|an|the|my)?\s*/, '')
    .replace(/[^a-z0-9&'+ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (own && own.split(' ').length <= 3) add(own);
  return out.slice(0, 1);
}

/**
 * The part of an App Store title that is the name they typed: its name before a tagline, or its first few words when
 * those spell it ("NeatEat Recipes & Meal Planner" is NeatEat; "Me+ Lifestyle Routine" is Me+), else ''.
 */
export function nameIn(title: string, typed: string): string {
  const b = squash(typed);
  if (!b) return '';
  const base = baseOf(title);
  if (squash(base) === b) return base;
  const words = title.split(/\s+/);
  let acc = '';
  for (let k = 0; k < Math.min(words.length, 4); k++) {
    acc += squash(words[k]);
    if (acc === b) return words.slice(0, k + 1).join(' ').replace(/[\s:|–—-]+$/, '');
    if (acc.length >= b.length) break;
  }
  return '';
}

/** A word cut to its stem for matching words of the wish in an app's page: "recipes" is recipe, "diaries" is diary. */
const stem = (x: string) => (x.length > 4 && x.endsWith('ies') ? x.slice(0, -3) + 'y' : x.length > 4 && x.endsWith('s') && !x.endsWith('ss') ? x.slice(0, -1) : x);

/**
 * Of the App Store apps whose title is the name they typed, the one they meant: by its ratings and the other words of
 * the wish found on its page; two or three to choose from when they are close (asked "Which one?"); nothing if none.
 * Versions of one app by the same maker ("Retro Bowl" and "Retro Bowl+") count as one, the most rated.
 */
export function pick<T extends StoreLite>(all: Found<T>[], names: string[], wish: string): { named?: Found<T>; which?: Found<T>[] } {
  const bySeller = new Map<string, Found<T>>();
  const merged: Found<T>[] = [];
  for (const f of all) {
    if (merged.some((g) => g.app.id === f.app.id)) continue;
    const s = (f.app.seller || '').toLowerCase();
    const same = s ? bySeller.get(s) : undefined;
    if (same) {
      if (f.app.ratings > same.app.ratings) merged[merged.indexOf(same)] = f, bySeller.set(s, f);
      continue;
    }
    if (s) bySeller.set(s, f);
    merged.push(f);
  }
  if (!merged.length) return {};
  const nameWords = new Set(names.join(' ').toLowerCase().split(/[^a-z0-9]+/));
  const skip = new Set(['make', 'build', 'create', 'copy', 'clone', 'like', 'want', 'need', 'please', 'with', 'that', 'this', 'version', 'just', 'some', 'from', 'your', 'have', 'into', 'about']);
  const ctx = [...new Set(wish.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !nameWords.has(x) && !skip.has(x)).map(stem))].filter((x) => x.length >= 4);
  const score = (f: Found<T>) => {
    const text = (f.app.name + ' ' + f.app.genre + ' ' + f.app.about).toLowerCase();
    return Math.log10(f.app.ratings + 1) + 1.2 * ctx.filter((c) => text.includes(c)).length;
  };
  const ranked = merged.map((f) => ({ f, s: score(f) })).sort((x, y) => y.s - x.s);
  const top = ranked[0];
  const close = ranked.filter((r, i) => i > 0 && r.f.app.ratings >= 20 && r.s >= top.s - 0.6);
  if (close.length) return { which: [top, ...close].slice(0, 3).map((r) => r.f) };
  return { named: top.f };
}

/** The subtitle shown with a name when two are close: what follows the name in its title, else its kind and maker. */
export const subOf = (a: StoreLite, name = ''): string => {
  const tag = a.name
    .slice((name && a.name.startsWith(name) ? name : baseOf(a.name)).length)
    .replace(/^\s*[-–—|:]\s*/, '')
    .trim();
  return (tag || [a.genre, a.seller ? 'by ' + a.seller : ''].filter(Boolean).join(', ')).slice(0, 60);
};

// The ready-made apps and the apps each copies (their pages' MODEL lines). A named app is served a ready-made one only
// when it is on its line. The same as MODEL_COPIES in src/lib/models.ts (npm run check compares all three).
export const MODEL_COPIES: Record<string, string[]> = {
  baby: ['Huckleberry', 'Baby Tracker - Newborn Log', 'Baby Feed Timer', 'Nara Baby', 'Baby+'],
  books: ['Goodreads', 'Bookly', 'Reading List', 'Fable', 'StoryGraph', 'Bookmory'],
  brief: ['BBC Weather', 'Met Office Weather', 'Apple Weather', 'Google News', 'BBC News', 'The Week', 'The Knowledge', 'Vocabulary'],
  budget: ['YNAB', 'Emma', 'Snoop', 'Spending Tracker', 'Money Manager', 'Spendee'],
  calories: ['Cal AI', 'Lose It!', 'MyFitnessPal', 'Yazio'],
  chores: ['NatWest Rooster Money', 'GoHenry', 'Joon', 'Homey', 'Chorsee', 'Neat Kid', "S'moresUp", 'OurHome'],
  countdown: ['Countdown: Event Countdown', 'Countdown', 'Countdown Star', 'Days', 'TimeCount', 'Countdown Buddy', 'Pretty Progress'],
  fasting: ['Zero', 'BodyFast', 'Fastic', 'Intermittent Fasting Tracker', 'Window'],
  flashcards: ['Quizlet', 'Brainscape', 'Anki', 'Noji', 'AlgoApp'],
  focus: ['Forest', 'Flora', 'Study Bunny', 'Focus Keeper'],
  golf: ['TheGrint', '18Birdies', 'Golfshot', 'Hole19', 'SwingU', 'Shot Scope', 'Golf GameBook'],
  habits: ['Habit Tracker', 'HabitKit', 'Streaks', 'Habitify'],
  intervals: ['Interval Timer', 'Timer Plus', 'Seconds Pro', 'SmartWOD', 'Tabata Timer'],
  journal: ['Daylio', 'DailyBean', 'Five Minute Journal', 'Day One'],
  meals: ['ReciMe', 'Paprika', 'Mob', 'Samsung Food', 'MealPrepPro', 'Mealime'],
  meditate: ['Headspace', 'Calm', 'Insight Timer', 'Balance'],
  periods: ['Flo', 'Clue', 'Period Tracker My Cycle', 'Stardust'],
  planner: ['Structured', 'TimeBloc', 'Tiimo', 'Calendars', 'Things'],
  pregnancy: ['Pregnancy+', 'BabyCentre', "Emma's Diary", 'What to Expect', 'Sprout'],
  quit: ['I Am Sober', 'QUITTR', 'Smoke Free', 'Sober Time', 'Nomo'],
  revision: ['Exam Countdown', 'Adapt', 'Smart Timetable', 'YPT', 'Medly', 'My Past Papers'],
  running: ['NHS Couch to 5K', 'Nike Run Club', 'Runna', 'Strava', 'Runkeeper'],
  savings: ['Money Goals', 'Loot', 'Piggy Goals', '52 Week Money Saving Challenge', 'Moneybox', 'Plum'],
  shopping: ['Bring!', 'AnyList', 'Listonic', 'Shopping UK', 'Our Groceries'],
  skincare: ['Skan', 'SkinSort', 'Skin Bliss', 'AcneTrack', 'FeelinMySkin'],
  sleep: ['Sleep Cycle', 'Rise', 'ShutEye', 'Pillow', 'SleepWatch'],
  split: ['Splitwise', 'tricount', 'Splid', 'Settle Up', 'Splitser', 'Kittysplit'],
  subs: ['Bobby', 'Orbit', 'Subee', 'Subscription Manager', 'Snoop'],
  todo: ['Todoist', 'Microsoft To Do', 'TickTick', 'Any.do', 'Lists To do'],
  water: ['Water Reminder - Daily Tracker', 'Waterllama', 'WaterMinder', 'Plant Nanny'],
  weight: ['Happy Scale', 'Monitor Your Weight', 'Weight Diary', 'yourWeight', 'Weigh In'],
  workouts: ['Hevy', 'Strong', 'Fitbod', 'Liftoff'],
};
/** One name is another, or a version of it ("Things 3", "Retro Bowl+", "Countdown App"). */
export const sameApp = (listed: string, named: string): boolean => {
  const a = squash(baseOf(listed));
  const b = squash(baseOf(named));
  return a === b || (b.startsWith(a) && /^(\d{1,4}|plus|pro|app|hd|lite)$/.test(b.slice(a.length)));
};
/** Whether a ready-made app copies the app they named. */
export const copies = (model: string, name: string): boolean => (MODEL_COPIES[model] || []).some((n) => sameApp(n, name));
/** Whether any ready-made app copies it (then the phone serves that one, and no brief is needed). */
export const anyCopies = (name: string): boolean => Object.keys(MODEL_COPIES).some((m) => copies(m, name));

/**
 * The brief as kept and written into the page: talk before its first heading dropped, and nothing that can be read as
 * markup (the review: a brief that mentioned <header> or <body> would have fooled the phone's own reading of the page).
 */
export const cleanBrief = (text: string): string => {
  const at = text.search(/core job\s*:/i);
  return (at > 0 ? text.slice(at) : text)
    .replace(/->/g, '→')
    .replace(/</g, '‹')
    .replace(/>/g, '›')
    .replace(/--+/g, '–')
    .trim()
    .slice(0, 5000);
};

/**
 * One line the ask step wrote, as the phone should get it: lines only the server writes (named, which, scan) are
 * dropped if the AI wrote them, and with an app they named, its app line copies that app and loses a ready-made app
 * that does not copy it (NeatEat was served the hand-made recipe book, 20 December). null drops the line.
 */
export function fixAppLine(line: string, named: { name: string } | null): string | null {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(line.trim()) as Record<string, unknown>;
  } catch {
    return line;
  }
  if (!o || typeof o !== 'object') return line;
  if (o.t === 'named' || o.t === 'which' || o.t === 'scan') return null;
  if (named && o.t === 'app') {
    o.copy = named.name;
    if (o.model && !copies(String(o.model), named.name)) delete o.model;
    return JSON.stringify(o);
  }
  return line;
}

/**
 * The designed page so far with the brief written straight after its opening note (its first comment), so the code
 * step and every later change have it; null while that comment has not ended yet.
 */
export function placeBrief(head: string, brief: string): string | null {
  const open = head.indexOf('<!--');
  const close = open >= 0 ? head.indexOf('-->', open + 4) : -1;
  if (close < 0) return null;
  return head.slice(0, close + 3) + `\n<!--BRIEF (the app this copies, read from its App Store page and screenshots)\n${cleanBrief(brief)}\n-->` + head.slice(close + 3);
}
