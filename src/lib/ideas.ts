// Every app we can suggest, and why each one scores what it does (orders 20 December 2026, section 10; 22 December 2026).
// Julian: "the suggestions need to be streamlined, optimised, thought through. Algorithmic." This is the table to argue with.
// The sums are in rank.ts, and scripts/rank-check.mjs holds both to 63 made-up people.
//
// THE TWO SCORES, 1 to 5 each. An idea starts with use x pay x 4 points: 4 at the least, 100 at the most.
//
//   use   how often such an app is really opened, and whether that lasts
//         5  several times a day, for months
//         4  most days
//         3  a few times a week
//         2  about once a week; or meant for every day, but most people stop within weeks
//         1  now and then, or once
//   pay   what the leading apps of that kind take in the App Store in a month [A], or [T] where it says more
//         5  two or more of them about $1,000,000 each
//         4  one of them about $400,000 or more
//         3  the best takes about $100,000
//         2  the best takes about $5,000 to $50,000
//         1  under $5,000, or adverts, a shop or a bank pay for it and not the person
//         One step down where people pay for something an app here cannot do (listen all night, lock a phone, link to a bank).
//
// The source is beside each score. "Judgement" means nobody publishes that number, and it says why we chose what we did.
// Other companies are named in these notes only: notes never reach the app (rank-check.mjs builds it and looks).
//
//   [A] Adapty, paywall library: takings a month, an estimate in steps, for September 2026 (October for the symptom diaries).
//       adapty.io/paywall-library
//   [S] Apple's US App Store: how many ratings, 19 to 22 December 2026. Over 100,000 is a leader.
//   [T] Sensor Tower's free posts on the last three months of 2025: takings a week, an estimate. sensortower.com/blog
//   [F] Appfigures, estimates: meditation 10 May 2024, focus 5 September 2025. appfigures.com/resources/insights
//   [R] RevenueCat, State of Subscription Apps 2026: 115,000 apps by category. revenuecat.com/state-of-subscription-apps-2026
//   [B] Baumel and others, JMIR 2019;21(9):e14567: 93 mood, calm and diary apps, watched by an independent panel
//   [J] JMIR 2026;28:e98144: a food tracking app's own records of 412,193 new people
//   [K] Kantar, June 2025: supermarket trips. [Y] YouGov, 14 February 2025: cooking from scratch in the UK
//   [D] Deconstructor of Fun, on Finch and its widgets (estimates). deconstructoroffun.com
//   [O] OneSignal 2024: who still opens an app on day 30, by category (as quoted by getstream.io, 2026)
//
// To change a score: change the number and its note together, then run node scripts/rank-check.mjs.
// To add an idea: it must be something the App Store version builds (the will-not-build table: nothing on drink, drugs, doses,
// betting, sex, looks, spying, fortune telling or pretend functions), name no company, and need nothing an app here does not
// have: no reminders except in our own apps, no step counting, no listening, nothing shared between two phones.
import { STORE } from '../config';
import type { ModelId } from './models';
import type { Kind } from './suggest';

/** The part of life an idea belongs to: the shelf's own groups (GROUPS in match.ts), so people meet one set of them. */
export type Area = 'body' | 'mind' | 'study' | 'money' | 'home' | 'plan' | 'fun';
/** The sort of app it is, in the word a person would use for it. */
export type Form = 'tracker' | 'timer' | 'cards' | 'list' | 'coach' | 'planner' | 'journal' | 'log' | 'guide' | 'toy' | 'game' | 'daily' | 'challenge';

/** Parts of life that sit next to each other: somebody who wants help with studying may well want a to-do list, and is not
 *  waiting for a shopping list. (The same idea as NEAR in examples.ts, in the shelf's groups.) */
export const NEXT_TO: Record<Area, readonly Area[]> = { body: ['mind', 'home'], mind: ['body', 'plan'], study: ['plan', 'mind'], money: ['plan', 'home'], home: ['body', 'money'], plan: ['money', 'study'], fun: [] };

/**
 * Out of 100 downloads, how many people had paid within 35 days, in the middle app of the category [R]: health and fitness
 * 2.9, education 2.2, social and lifestyle 2.0, productivity 1.9, utilities with money in them 1.9, games 1.0. Added to an
 * idea's points: too small to beat a better score, enough to settle a tie.
 */
export const PAYS: Record<Area, number> = { body: 2.9, mind: 2.9, study: 2.2, home: 2.0, plan: 1.9, money: 1.9, fun: 1.0 };

export type Idea = {
  /** Its own name, kept for good: it is what is logged, and its picture is public/gallery/ex-<key>.webp when there is one. */
  key: string;
  /** What it does. Two ideas that do the same job (a study timer, a study timer with a cat) share it and never meet. */
  kind: string;
  /** The ready-made app it opens (kit/models). Without one, the AI writes it. */
  model?: ModelId;
  /** What is asked for, after "Make me a": 36 letters at most, so it fits its card. */
  words: string;
  /** Better words when it is offered beside something they have: { flashcards: 'exam countdown' }. */
  when?: Record<string, string>;
  /** Phrases that name this very app: somebody whose app has one of them in its name or its wish has it already. */
  tags: string[];
  /** Words about a life it would help (the ready-made ones have theirs in match.ts). */
  hint?: string[];
  area: Area;
  /** Other parts of life it helps with too. */
  also?: Area[];
  form: Form;
  use: number;
  pay: number;
  /** What goes with it, closest first, by kind. */
  near?: string[];
  /** Not for everyone. 'area': only once they pick its part of life. 'said': only once their own words or apps point to it. */
  who?: 'area' | 'said';
  /** Never led with, whatever it scores, unless they ask for it by name (Julian, 21 December 2026). */
  later?: true;
  /** Eating less, weight and going without food: not offered to somebody who said they are under 18. */
  adult?: true;
  /** Never offered to somebody who has one of these. */
  not?: string[];
  /** A surprise: kept for the places that ask for one. */
  wild?: true;
  /** How it ends a sentence that has only said what sort of app: "tracker" + "for calories" (the chips in suggest.ts). */
  ends?: Partial<Record<Kind, string | string[]>>;
  /** A soft colour of its own, for its card. */
  glow: string;
  /** Its picture is there (public/gallery). 'first': one big thing that reads at a glance, picked for the first screen (Julian,
   *  15 and 16 December). 'card': a busier one, made for a card in Make another. None: neither place can show it yet. */
  pic?: 'first' | 'card';
};

// The games (`form: 'game'`) are left out of the App Store version until Apple has let us in: one is made for whoever asks, and none is
// offered (Julian, 30 December 2026). scripts/no-games.mjs holds it.
export const IDEAS: readonly Idea[] = [
  // ---------- food and body ----------

  // use 4: eaten three times a day, but most stop. Of those still there after six months 43% logged 6 or 7 days a week, and they were 1.2% of everybody who joined [J].
  // pay 5: MyFitnessPal, Cal AI, Yazio and MacroFactor about $1M a month each [A]; 2.4 million, 788,000 and 381,000 ratings [S].
  {
    key: 'kit-calories', kind: 'calories', model: 'calories', words: 'calorie tracker', area: 'body', form: 'tracker', use: 4, pay: 5,
    tags: ['calorie', 'calories', 'macros', 'food diary', 'food log', 'food tracker', 'protein tracker'],
    near: ['meals', 'workouts', 'water', 'weight', 'shopping'], adult: true, not: ['pregnancy', 'baby'],
    ends: { tracker: 'for calories' }, glow: '#7dde97', pic: 'first',
  },
  // use 4: 42% of people in the UK cook from scratch most days or nearly always, 63% at least a few times a week [Y].
  // pay 4: ReciMe about $1M a month and 500,000 downloads, the next best $5,000 [A]; 356,000 ratings [S].
  {
    key: 'kit-meals', kind: 'meals', model: 'meals', words: 'meal planner with a shopping list', area: 'body', also: ['home'], form: 'planner', use: 4, pay: 4,
    tags: ['meal', 'meals', 'meal planner', 'recipe', 'recipes', 'dinner', 'dinners'],
    near: ['shopping', 'calories', 'budget', 'chores'],
    ends: { planner: 'for meals', collection: 'for recipes' }, glow: '#b7d289', pic: 'card',
  },
  // use 3: judgement. Most plans are three or four days a week, and it is open for the whole hour.
  // pay 5: Hevy, Fitbod and Ladder about $1M a month each [A]; 293,000, 237,000 and 110,000 ratings [S].
  {
    key: 'kit-workouts', kind: 'workouts', model: 'workouts', words: 'gym workout log', area: 'body', form: 'log', use: 3, pay: 5,
    tags: ['gym', 'workout log', 'workout tracker', 'workout app', 'workout planner', 'home workouts', 'lifting', 'weight lifting', 'training log'],
    near: ['calories', 'sleep', 'running', 'meals', 'stretch'], not: ['pregnancy', 'baby'],
    ends: { tracker: 'for the gym', planner: 'for workouts', coach: 'for the gym' }, glow: '#89a5d2', pic: 'first',
  },
  // use 3: judgement. Beginners' plans are three runs a week.
  // pay 5: Strava about $10M a month, Runna about $1M [A]; the two that earn most of all health apps on UK iPhones [T]; 384,000 ratings [S].
  {
    key: 'kit-running', kind: 'running', model: 'running', words: 'running coach', area: 'body', form: 'coach', use: 3, pay: 5,
    tags: ['running', 'runs', 'run tracker', 'first 5k', 'marathon'],
    near: ['workouts', 'sleep', 'stretch', 'calories'], not: ['pregnancy', 'baby'],
    ends: { coach: 'for running', tracker: 'for my runs' }, glow: '#d2a289', pic: 'first',
  },
  // use 2: judgement. A ride or two a week.
  // pay 2: judgement. Bike logs are sold for small sums, and none of the names we know is among the earners.
  {
    key: 'bike', kind: 'bike', words: 'bike log for when parts wear out', area: 'home', also: ['body'], form: 'log', use: 2, pay: 2, wild: true,
    tags: ['bike parts', 'bike log', 'bike service', 'bike maintenance'], hint: ['bike', 'cycling', 'cyclist'],
    near: ['running', 'car', 'workouts'], glow: '#9fd9c0', pic: 'first',
  },
  // use 3: judgement. Once for each session at home.
  // pay 2: judgement. Timers are sold for one small payment, and none of the names we know is among Adapty's earners.
  {
    key: 'kit-intervals', kind: 'intervals', model: 'intervals', words: 'interval timer for home workouts', area: 'body', form: 'timer', use: 3, pay: 2,
    tags: ['interval', 'intervals', 'interval timer', 'workout timer', 'gym timer', 'rest timer', 'boxing timer', 'hiit', 'tabata', 'circuits'],
    near: ['workouts', 'running', 'water'], not: ['pregnancy', 'baby'],
    ends: { timer: ['for workouts', 'for cooking', 'for brushing teeth'] }, glow: '#ff9a80',
  },
  // use 3: judgement. Meant for each morning, done a few times a week.
  // pay 2: StretchIt about $5,000 a month [A]. A yoga leader takes $100,000 and has 327,000 ratings, for its led classes, which we do not have.
  {
    key: 'stretch', kind: 'stretch', words: 'ten-minute stretch routine', area: 'body', form: 'guide', use: 3, pay: 2,
    tags: ['stretch', 'stretches', 'stretching', 'yoga', 'mobility routine'], hint: ['stiff', 'back ache', 'bad back', 'flexible', 'splits'],
    near: ['sleep', 'workouts', 'running'],
    ends: { timer: 'for stretching', coach: 'for stretching' }, glow: '#9ad0c2',
  },
  // use 2: judgement. A weigh-in is once a day at most, and once a week for many.
  // pay 2: Happy Scale about $50,000 a month [A], 58,000 ratings [S]. The big weight apps sell coaches and jabs.
  {
    key: 'kit-weight', kind: 'weight', model: 'weight', words: 'weight tracker', area: 'body', form: 'tracker', use: 2, pay: 2,
    tags: ['weight tracker', 'weight log', 'weight chart', 'weigh in', 'weight loss', 'lose weight', 'losing weight', 'bmi'],
    near: ['calories', 'workouts', 'meals', 'running'], adult: true, not: ['pregnancy', 'baby'],
    ends: { tracker: 'for my weight' }, glow: '#89d2cb', pic: 'first',
  },
  // use 3: judgement. Most days, for as long as somebody keeps to it.
  // pay 2: Zero still takes about $100,000 a month but has under 1,000 new downloads, the next two 5,000 [A]: the fashion has passed. 445,000 ratings from its good years [S].
  {
    key: 'kit-fasting', kind: 'fasting', model: 'fasting', words: 'fasting tracker', area: 'body', form: 'tracker', use: 3, pay: 2, who: 'area',
    tags: ['fasting', 'fasting timer'],
    near: ['water', 'meals', 'weight'], adult: true, not: ['pregnancy', 'baby'],
    ends: { timer: 'for fasting', tracker: 'for fasting' }, glow: '#ff8c4a', pic: 'first',
  },
  // use 2: judgement. Eight taps a day on paper; one job, soon known by heart.
  // pay 2: Waterllama about $50,000 a month, the others $5,000 or less [A]; 167,000 ratings [S].
  {
    key: 'kit-water', kind: 'water', model: 'water', words: 'water tracker', area: 'body', form: 'tracker', use: 2, pay: 2,
    tags: ['water tracker', 'water log', 'water intake', 'water reminder', 'drink water', 'drink more water', 'hydration'],
    near: ['sleep', 'calories', 'workouts', 'skincare'],
    ends: { tracker: 'for water' }, glow: '#89cad2', pic: 'first',
  },
  // use 2: judgement. Twice a day on paper; known by heart within weeks, like a list of habits.
  // pay 2: SkinSort about $5,000 a month [A]. The ones that earn more read labels or score faces, and we do not score faces.
  {
    key: 'kit-skincare', kind: 'skincare', model: 'skincare', words: 'morning and night skincare routine', area: 'body', form: 'guide', use: 2, pay: 2,
    tags: ['skincare', 'skin care', 'skin routine', 'skin diary', 'acne'],
    near: ['water', 'sleep', 'journal'],
    glow: '#dc9bb3',
  },
  // use 2: judgement. The rhythm is a few days a month, though people keep it for years: the leader had 8.3 million active on US iPhones at the end of 2025 [T].
  // pay 5: people DO pay: Flo took about $1.3M a week on US iPhones [T] and £154.9M in all of 2025 (its accounts, as quoted by newmarketpitch.com), Clue about $1M a month [A]. 2.05 million ratings [S].
  // Never led with because Julian says so, half of people have no use for it, and it is the most private thing we could guess at.
  {
    key: 'kit-periods', kind: 'periods', model: 'periods', words: 'period tracker', area: 'body', form: 'tracker', use: 2, pay: 5, who: 'said', later: true,
    tags: ['period', 'periods', 'period tracker', 'cycle tracker', 'my cycle'],
    near: ['journal', 'sleep', 'water', 'skincare'],
    ends: { tracker: 'for my period' }, glow: '#ec9fb0', pic: 'first',
  },
  // use 2: judgement. Written on the days it is bad, a few times a month for a headache, more in a flare-up; the doctor asks for months of it.
  // pay 2: the two best known, one for migraines and one for any symptom, about $50,000 a month each [A]; 42,900 and 6,700 ratings [S].
  {
    key: 'symptoms', kind: 'symptoms', words: 'symptom diary for my doctor', area: 'body', also: ['mind'], form: 'log', use: 2, pay: 2, who: 'said',
    tags: ['symptom', 'symptoms', 'migraine', 'migraines', 'headache', 'headaches', 'blood pressure', 'pain diary', 'flare ups'], hint: ['my doctor', 'the doctor', 'gp', 'asthma', 'ibs', 'diabetes', 'chronic', 'heart condition', 'health condition'],
    near: ['sleep', 'water', 'journal', 'planner'],
    ends: { journal: 'for my symptoms', tracker: 'for my symptoms' }, glow: '#e2a9a1',
  },
  // use 2: judgement. A walk or two a week, typed in.
  // pay 2: step counters take $100,000 to $500,000 a month [A], but by counting steps, which no app here can do. A challenge that crosses a country earns under $1,000 there; it sells medals.
  {
    key: 'walk', kind: 'walk', words: 'walking log that crosses Britain', area: 'body', also: ['fun'], form: 'challenge', use: 2, pay: 2,
    tags: ['walking', 'walks', 'my steps', 'daily steps', 'step goal', 'hiking', 'hikes'], hint: ['walk', 'hike', 'ramble', 'footpath'],
    near: ['running', 'workouts', 'birds', 'water'],
    ends: { coach: 'for walking' }, glow: '#9fc4a0',
  },
  // use 3: judgement. Out for the whole evening while a jumper is on the needles.
  // pay 2: judgement. Row counters are small one-off sales.
  {
    key: 'knit', kind: 'knit', words: 'row counter for my knitting', area: 'fun', also: ['home'], form: 'log', use: 3, pay: 2, wild: true,
    tags: ['row counter', 'knitting', 'crochet'], hint: ['knit', 'knitting', 'crochet', 'wool', 'yarn'],
    near: ['books', 'films'], glow: '#efa3b8', pic: 'first',
  },

  // ---------- mind and sleep ----------

  // use 3: every night on paper, but ours is typed in by hand, and diaries fade: 6.1% still open one on day 30 [B].
  // pay 3: Sleep Cycle and BetterSleep about $500,000 a month each [A], 391,000 ratings [S]; one step down, because they are paid to listen all night and we cannot. Sleep Cycle had 878,000 paying a year ago and 665,000 in June 2026 (its own report).
  {
    key: 'kit-sleep', kind: 'sleep', model: 'sleep', words: 'sleep tracker', area: 'mind', also: ['body'], form: 'tracker', use: 3, pay: 3,
    tags: ['sleep', 'sleep tracker', 'sleep log', 'bedtime'],
    near: ['journal', 'planner', 'meditate', 'stretch'],
    ends: { tracker: 'for my sleep', coach: 'for my sleep' }, glow: '#8990d2', pic: 'first',
  },
  // use 3: judgement. A few minutes most days before a concert.
  // pay 1: judgement. No leader for learning words by heart.
  {
    key: 'choir', kind: 'choir', words: 'choir songs to learn by heart', area: 'mind', also: ['fun'], form: 'cards', use: 3, pay: 1, wild: true,
    tags: ['choir', 'song words', 'learn a song', 'learn songs'], hint: ['choir', 'singing', 'singer'],
    near: ['practice', 'flashcards'], glow: '#7f9cf0', pic: 'first',
  },
  // use 2: diaries and mood trackers: 6.3% opened on any one day, 6.1% still there on day 30 [B].
  // pay 3: Day One about $100,000 a month, Daylio $50,000 [A]; 119,000 ratings, and Apple gives one away, with 356,000 [S].
  {
    key: 'kit-journal', kind: 'journal', model: 'journal', words: 'mood journal', area: 'mind', form: 'journal', use: 2, pay: 3,
    tags: ['mood', 'moods', 'gratitude', 'mood journal', 'daily journal', 'my journal', 'my diary', 'dream journal', 'dream diary'],
    near: ['sleep', 'books', 'pet', 'meditate'],
    ends: { journal: ['for my mood', 'for gratitude', 'for my dreams'], tracker: 'for my mood' }, glow: '#a9d289', pic: 'first',
  },
  // use 2: 4.7% still open one on day 30, and none at all for breathing apps [B]. Downloads of the two leaders fell 61% and 74% from 2018 to 2024 [F].
  // pay 5: people DO pay: Calm, Headspace and Insight Timer about $1M a month each [A]; 2 million ratings [S]. They pay for hundreds of recorded voices, which ours does not have. Never led with (Julian).
  {
    key: 'kit-meditate', kind: 'meditate', model: 'meditate', words: 'meditation app', area: 'mind', form: 'guide', use: 2, pay: 5, later: true,
    tags: ['meditation', 'meditate', 'mindfulness', 'breathing', 'breathwork'],
    near: ['sleep', 'journal', 'stretch'],
    ends: { timer: 'for breathing' }, glow: '#9fb4ff', pic: 'first',
  },
  // use 2: judgement, from [B]: ticking boxes is the same act as a diary, and nobody publishes a figure for habit apps alone.
  // pay 2: the plain ones take $5,000 a month or less, whatever their fame: Productive and Fabulous have 90,000 ratings each and take that. Me+ $50,000 [A]. Never led with (Julian).
  {
    key: 'kit-habits', kind: 'habits', model: 'habits', words: 'habit tracker', area: 'mind', also: ['plan'], form: 'tracker', use: 2, pay: 2, later: true,
    tags: ['habit', 'habits', 'streak', 'streaks'],
    near: ['pet', 'planner', 'todo', 'journal'],
    ends: { tracker: 'for my habits' }, glow: '#89bdd2', pic: 'first',
  },
  // use 3: Finch keeps 37% of its new people on day 7, as well as the best language app does [D]. One step down from 4: that report thanks its home-screen widgets, which an app here cannot have.
  // pay 4: the one habit app that earns: Finch about $1M a month [A], 787,000 ratings [S]. The same ticks as a habit tracker, with somebody to look after.
  {
    key: 'pet', kind: 'pet', words: 'self-care pet that grows with me', area: 'mind', form: 'toy', use: 3, pay: 4,
    tags: ['self care pet', 'self care', 'virtual pet', 'little pet', 'pocket pet'], hint: ['look after myself', 'motivation', 'motivated'],
    near: ['journal', 'sleep', 'water'],
    glow: '#f2c36b',
  },
  // use 3: judgement. Many times a day in the first weeks, less as it works.
  // pay 3: I Am Sober about $100,000 a month [A], 194,000 ratings [S].
  {
    key: 'kit-quit', kind: 'quit', model: 'quit', words: 'tracker to help me quit', area: 'mind', also: ['body'], form: 'tracker', use: 3, pay: 3, who: 'said',
    tags: ['quit', 'quitting', 'stop smoking', 'stop vaping', 'sober', 'days clean', 'cut down'],
    near: ['savings', 'journal', 'workouts', 'sleep'],
    ends: { tracker: 'for quitting' }, glow: '#8990d2', pic: 'first',
  },

  // ---------- study ----------

  // use 3: judgement. A few days a week in term, daily before an exam.
  // pay 4: Quizlet about $1M a month, the next $100,000 [A]; 1.16 million ratings [S].
  {
    key: 'kit-flashcards', kind: 'flashcards', model: 'flashcards', words: 'flashcards for my Spanish', area: 'study', form: 'cards', use: 3, pay: 4,
    when: { revision: 'flashcards for my exams', homework: 'flashcards for my exams', focus: 'flashcards for my exams' },
    tags: ['flashcard', 'flashcards', 'flash cards', 'vocab', 'vocabulary'],
    near: ['revision', 'focus', 'countdown', 'homework', 'books'],
    ends: { flashcards: ['for my exams', 'for French', 'for driving theory', 'for anatomy'], tutor: 'for French' }, glow: '#7d8cf0', pic: 'first',
  },
  // use 3: judgement. A few sittings a week, daily before a deadline.
  // pay 3: Focus Friend about $100,000 a month [A]; 1.4 million downloads in its big week [F], 5,000 a month now. Opal takes $500,000 by locking the phone, which we cannot.
  {
    key: 'kit-focus', kind: 'focus', model: 'focus', words: 'study timer', area: 'study', form: 'timer', use: 3, pay: 3,
    tags: ['focus', 'focus timer', 'study timer', 'pomodoro', 'timer for studying', 'timer for revision', 'timer for homework', 'homework timer'],
    near: ['todo', 'planner', 'flashcards', 'sleep'],
    ends: { timer: 'for studying' }, glow: '#94d289', pic: 'first',
  },
  // use 2: judgement. Played hard for a few days, then forgotten, like most small games.
  // pay 1: judgement. Adverts pay for this sort.
  ...(STORE ? [] : [{
    key: 'van', kind: 'van', words: 'puzzle about packing a van', area: 'fun', form: 'game', use: 2, pay: 1, wild: true,
    tags: ['packing puzzle', 'packing game', 'block puzzle', 'packing a van', 'pack a van'], hint: ['puzzle', 'puzzles'],
    near: ['sudoku', 'wordsearch', 'patience'], glow: '#c9ab7c', pic: 'first',
  }] satisfies Idea[]),
  // use 4: judgement. Every day in the weeks before exams, then not until the next ones.
  // pay 1: no leader: the best known exam planner has 1,700 ratings [S]. Schools and exam boards give timetables away.
  {
    key: 'kit-revision', kind: 'revision', model: 'revision', words: 'revision timetable', area: 'study', form: 'planner', use: 4, pay: 1, who: 'area',
    tags: ['revision timetable', 'revision planner', 'revision plan', 'study planner', 'study timetable', 'study plan', 'exam timetable'], hint: ['per subject', 'each subject', 'my subjects'],
    near: ['flashcards', 'focus', 'countdown', 'sleep'],
    ends: { planner: 'for revision' }, glow: '#8fa8ff', pic: 'first',
  },
  // use 4: judgement. Every school day in term.
  // pay 1: the best known school planner takes under $1,000 a month [A] and has 6,200 ratings [S].
  {
    key: 'homework', kind: 'homework', words: 'homework planner', area: 'study', form: 'planner', use: 4, pay: 1, who: 'area',
    tags: ['homework', 'homework planner', 'coursework', 'assignments', 'school planner'], hint: ['for school', 'at school', 'school work', 'deadlines', 'essay', 'essays', 'dissertation', 'lectures', 'uni', 'college'],
    near: ['revision', 'flashcards', 'focus', 'planner'],
    ends: { planner: 'for homework' }, glow: '#a7b4f2',
  },
  // use 3: judgement. A few minutes on school nights, for a term or two.
  // pay 1: under $1,000 a month [A]. Schools pay for the big ones.
  ...(STORE ? [] : [{
    key: 'timestables', kind: 'timestables', words: 'times tables game', area: 'study', form: 'game', use: 3, pay: 1, who: 'area',
    tags: ['times tables', 'times table', 'multiplication'], hint: ['mental maths', 'primary school', 'year 3', 'year 4'],
    near: ['chores', 'quizgame', 'books'],
    ends: { game: 'for times tables', tutor: 'for times tables' }, glow: '#ffc46b',
  }] satisfies Idea[]),

  // ---------- money ----------

  // use 3: judgement. Opened when money is spent and at payday, a few times a week.
  // pay 4: at the end of 2025 Rocket Money took about $138,000 a week in the US, YNAB $117,000, Copilot $114,000, Monarch $95,000 [T]; 418,000 and 124,000 ratings [S]. Far less in the UK: Snoop about $22,000 a week, YNAB $8,000 (Sensor Tower, summer 2025).
  {
    key: 'kit-budget', kind: 'budget', model: 'budget', words: 'budget planner', area: 'money', form: 'planner', use: 3, pay: 4,
    tags: ['budget', 'budgets', 'budgeting', 'spending', 'expenses', 'expense tracker', 'money tracker'],
    near: ['subs', 'savings', 'shopping', 'meals', 'split'],
    ends: { planner: 'for my money', tracker: 'for my spending' }, glow: '#8fd2a6', pic: 'card',
  },
  // use 2: judgement. Money goes in at payday, or once a week.
  // pay 1: Loot under $1,000 a month [A], 9,300 ratings [S]. Banks give savings pots away.
  {
    key: 'kit-savings', kind: 'savings', model: 'savings', words: 'savings jar that fills as I save', area: 'money', form: 'challenge', use: 2, pay: 1,
    tags: ['savings', 'savings goal', 'savings jar', 'savings pot', 'money box', 'saving for', 'save for'],
    near: ['budget', 'subs', 'meals', 'trip'],
    ends: { tracker: 'for my savings' }, glow: '#7fc4a6',
  },
  // use 2: judgement. Looked at when something is due: every week or two.
  // pay 2: Rocket Money earns well by cancelling for people and reading their bank, which we cannot; a list typed in by hand takes under $1,000 a month (Bobby [A]).
  {
    key: 'kit-subs', kind: 'subs', model: 'subs', words: 'subscription tracker', area: 'money', form: 'tracker', use: 2, pay: 2,
    when: { budget: 'bills and subscriptions list', savings: 'bills and subscriptions list' },
    tags: ['subscription', 'subscriptions', 'memberships', 'gym membership', 'bills', 'bill reminders', 'direct debits', 'free trials'],
    near: ['budget', 'savings', 'todo'],
    ends: { tracker: 'for subscriptions' }, glow: '#a99bff', pic: 'first',
  },
  // use 2: judgement. Once a week in a shared flat, all day on a trip, then nothing.
  // pay 3: Splitwise about $100,000 a month [A]; 710,000 active in the UK, twice the next money app (Sensor Tower, summer 2025).
  {
    key: 'kit-split', kind: 'split', model: 'split', words: 'bill splitter for our flat', area: 'money', form: 'list', use: 2, pay: 3,
    when: { trip: 'bill splitter for our trip' },
    tags: ['split bills', 'split the bills', 'bill splitter', 'split costs', 'who owes who', 'who owes', 'flat costs', 'shared costs', 'shared bills', 'shared expenses'],
    near: ['trip', 'budget', 'shopping'],
    glow: '#7fd0b6',
  },

  // ---------- home and family ----------

  // use 4: nearly 17 trips to the supermarket a month for each household in Britain [K], and things are added in between.
  // pay 2: AnyList about $50,000 a month, OurGroceries $5,000 [A]; 87,000 ratings [S].
  {
    key: 'kit-shopping', kind: 'shopping', model: 'shopping', words: 'shopping list', area: 'home', form: 'list', use: 4, pay: 2,
    tags: ['shopping', 'shopping list', 'groceries', 'grocery list', 'weekly shop'],
    near: ['meals', 'budget', 'todo'],
    ends: { list: 'for shopping' }, glow: '#f2a08a', pic: 'first',
  },
  // use 4: judgement. Children's jobs come round every day.
  // pay 1: under $1,000 a month [A]; the best has 12,000 ratings [S]. The big ones sell a bank card for the child.
  {
    key: 'kit-chores', kind: 'chores', model: 'chores', words: 'chore chart for the kids', area: 'home', form: 'tracker', use: 4, pay: 1, who: 'area',
    tags: ['chore', 'chores', 'chore chart', 'reward chart', 'star chart', 'cleaning rota', 'jobs rota'],
    near: ['meals', 'timestables', 'shopping', 'planner'], not: ['pregnancy', 'baby'],
    ends: { planner: 'for chores' }, glow: '#f5b26b',
  },
  // use 5: judgement. Eight or more feeds a day and as many nappies, for months.
  // pay 4: Huckleberry and Napper about $500,000 a month each [A]; Baby Tracker 231,000 ratings [S].
  {
    key: 'kit-baby', kind: 'baby', model: 'baby', words: 'baby log for feeds and nappies', area: 'home', form: 'log', use: 5, pay: 4, who: 'said',
    tags: ['baby', 'newborn', 'baby log', 'baby tracker', 'nappies', 'breastfeeding'],
    near: ['meals', 'sleep', 'shopping', 'todo'],
    ends: { tracker: 'for the baby', journal: 'for the baby' }, glow: '#f0a27e',
  },
  // use 4: judgement. Looked at most days, for nine months.
  // pay 3: Pregnancy+ about $100,000 a month [A]. The two most used are free and live on adverts: 382,000 and 300,000 ratings [S].
  {
    key: 'kit-pregnancy', kind: 'pregnancy', model: 'pregnancy', words: 'pregnancy tracker', area: 'home', form: 'tracker', use: 4, pay: 3, who: 'said', not: ['baby'],
    tags: ['pregnancy', 'im pregnant', 'weeks pregnant', 'baby bump', 'how big is my baby', 'having a baby', 'expecting a baby', 'baby on the way', 'baby is coming', 'baby due'],
    near: ['baby', 'countdown', 'savings', 'shopping', 'sleep'],
    ends: { tracker: 'for my pregnancy', journal: 'for my pregnancy' }, glow: '#f2a3b5', pic: 'first',
  },
  // use 2: judgement. Houseplants want water about once a week.
  // pay 4: PictureThis about $1M a month and 1.1 million ratings, for naming a plant from a photo, which an app here can ask the AI to do; Planta $100,000 [A].
  {
    key: 'plants', kind: 'plants', words: 'plant log with what to water today', area: 'home', form: 'log', use: 2, pay: 4,
    tags: ['plant', 'plants', 'houseplants', 'house plants', 'garden', 'gardening', 'allotment'], hint: ['watering', 'greenhouse', 'seedlings', 'cuttings'],
    near: ['birds', 'todo', 'shopping'],
    ends: { tracker: 'for my plants', collection: 'for my plants' }, glow: '#9ccf8a',
  },
  // use 3: judgement. A few minutes most days, for the first months.
  // pay 3: Woofz about $100,000 a month, Dogo $50,000 [A]; 59,000 ratings [S].
  {
    key: 'dog', kind: 'dog', words: 'puppy training plan', area: 'home', also: ['fun'], form: 'coach', use: 3, pay: 3, who: 'said',
    tags: ['dog', 'dogs', 'puppy', 'dog training'], hint: ['pup', 'walkies', 'lead walking'],
    near: ['walk', 'todo', 'shopping'],
    ends: { coach: 'for my puppy', tracker: 'for my dog' }, glow: '#d9b08a',
  },
  // use 1: judgement. A few times a year, or once a month with fuel.
  // pay 2: Drivvo and Fuelly about $5,000 a month each [A]; 30,000 ratings [S].
  {
    key: 'car', kind: 'car', words: 'car log for fuel and services', area: 'home', form: 'log', use: 1, pay: 2,
    tags: ['my car', 'car log', 'car costs', 'car service', 'car maintenance', 'fuel log', 'mileage log'], hint: ['car', 'mot', 'petrol', 'garage', 'mileage', 'van', 'motorbike'],
    near: ['budget', 'subs', 'trip'],
    ends: { tracker: 'for my car' }, glow: '#a9b7c9',
  },

  // ---------- planning ----------

  // use 4: judgement, with [O]: productivity apps keep the most people of all, 9.6% on day 30.
  // pay 3: Todoist and TickTick about $100,000 a month each [A]; 132,000 ratings, and two free ones with 1.1 million and 272,000 [S].
  {
    key: 'kit-todo', kind: 'todo', model: 'todo', words: 'to-do list', area: 'plan', form: 'list', use: 4, pay: 3,
    tags: ['to do', 'todo', 'to do list', 'task list', 'tasks', 'checklist'],
    near: ['planner', 'focus', 'shopping', 'budget'],
    ends: { list: 'for today' }, glow: '#f0a08a', pic: 'card',
  },
  // use 4: judgement, with [O] as above. Opened to see what is next.
  // pay 3: Structured and Tiimo about $100,000 a month each [A]; 170,000 ratings [S].
  {
    key: 'kit-planner', kind: 'planner', model: 'planner', words: 'day planner', area: 'plan', form: 'planner', use: 4, pay: 3,
    tags: ['day planner', 'daily planner', 'week planner', 'weekly planner', 'planner app', 'time blocking', 'schedule'],
    near: ['todo', 'focus', 'meals', 'brief'],
    ends: { planner: ['for my day', 'for my week'] }, glow: '#f2a3a1',
  },
  // use 4: judgement. A morning thing by nature.
  // pay 2: weather apps earn $100,000 to $500,000 a month [A], for radar and alerts that ours has not got; every phone has a free one. One step down from 3.
  {
    key: 'kit-brief', kind: 'brief', model: 'brief', words: 'morning brief', area: 'plan', form: 'daily', use: 4, pay: 2,
    tags: ['morning brief', 'daily brief', 'news brief', 'briefing', 'weather', 'forecast'],
    near: ['planner', 'todo', 'journal'],
    glow: '#8fb0ea',
  },
  // use 3: judgement. Two or three swims a week.
  // pay 2: judgement. Swim logs are sold for small sums.
  {
    key: 'swim', kind: 'swim', words: 'swim log for the lido', area: 'body', also: ['fun'], form: 'log', use: 3, pay: 2, wild: true,
    tags: ['swimming log', 'swim log', 'swim tracker', 'swimming tracker'], hint: ['swim', 'swimming', 'swimmer', 'lido'],
    near: ['running', 'workouts', 'water'], glow: '#7fb0f2', pic: 'first',
  },
  // use 1: judgement. A glance now and then, until the day comes.
  // pay 1: under $1,000 a month [A], though two of them have 217,000 and 196,000 ratings [S]: people like them and do not pay.
  {
    key: 'kit-countdown', kind: 'countdown', model: 'countdown', words: 'countdown to the big day', area: 'plan', form: 'daily', use: 1, pay: 1,
    when: { flashcards: 'exam countdown', revision: 'exam countdown', focus: 'exam countdown', pregnancy: 'countdown to the due date', wedding: 'wedding countdown' },
    tags: ['countdown', 'countdowns', 'how many days', 'how long until', 'how long till', 'days until', 'days till', 'days til', 'weeks until', 'days to go', 'how many sleeps', 'sleeps until', 'sleeps till', 'sleeps til', 'sleeps to go'],
    near: ['trip', 'savings', 'todo'],
    glow: '#ff8fa9',
  },
  // use 1: judgement. Two or three trips a year.
  // pay 3: Wanderlog about $100,000 a month, TripIt $50,000 [A]; 315,000 ratings [S].
  {
    key: 'trip', kind: 'trip', words: 'trip planner with a packing list', area: 'plan', form: 'planner', use: 1, pay: 3,
    tags: ['trip', 'trips', 'trip planner', 'holiday planner', 'travel planner', 'packing list', 'itinerary'], hint: ['holiday', 'travel', 'travelling', 'abroad', 'packing', 'flight', 'festival', 'camping'],
    near: ['countdown', 'split', 'budget', 'savings'],
    ends: { planner: 'for a trip', list: 'for packing', journal: 'for my trips', collection: 'for places I have been' }, glow: '#7fc1e0',
  },
  // use 4: judgement. Start and end of every shift.
  // pay 2: two called Hours Tracker about $50,000 a month each [A]; 86,000 and 57,000 ratings [S].
  {
    key: 'hours', kind: 'hours', words: 'work hours log with what I’m owed', area: 'plan', also: ['money'], form: 'log', use: 4, pay: 2, who: 'said',
    tags: ['work hours', 'hours log', 'hours tracker', 'timesheet', 'shift log', 'shift planner'], hint: ['shift', 'shifts', 'overtime', 'wages', 'work nights', 'working nights', 'on nights', 'zero hours', 'paid by the hour'],
    near: ['budget', 'planner', 'sleep'],
    ends: { tracker: 'for my work hours' }, glow: '#b9b2e6',
  },
  // use 4: judgement. Every order, for somebody who sells.
  // pay 2: judgement. The best invoice app takes about $1M a month [A] by sending the invoice; nothing leaves an app here, so ours only keeps the list.
  {
    key: 'orders', kind: 'orders', words: 'order book for my small business', area: 'plan', also: ['money'], form: 'list', use: 4, pay: 2, who: 'said',
    tags: ['order book', 'my orders', 'cake orders', 'customer orders', 'order tracker', 'order list', 'taking orders', 'invoice', 'invoices', 'my customers', 'client list', 'small business'], hint: ['business', 'customers', 'clients', 'freelance', 'freelancer', 'self employed', 'sales', 'sell', 'selling', 'sold', 'takings', 'commissions', 'craft stall', 'side hustle'],
    near: ['budget', 'hours', 'todo'],
    glow: '#e3b98f',
  },
  // use 3: judgement. Most days while somebody is looking, then never again.
  // pay 1: judgement. No leader found; the big job sites are paid by employers.
  {
    key: 'jobs', kind: 'jobs', words: 'job application tracker', area: 'plan', form: 'tracker', use: 3, pay: 1, who: 'said',
    tags: ['job application', 'job applications', 'job hunt', 'job search', 'job tracker'], hint: ['new job', 'find a job', 'applying', 'interview', 'interviews', 'redundant', 'cv'],
    near: ['todo', 'budget', 'planner'],
    ends: { tracker: 'for job applications' }, glow: '#a5c7c0',
  },
  // use 2: judgement. Weekly for a year, then never again.
  // pay 1: Zola under $1,000 a month with 100,000 ratings [A]: the venues and shops pay.
  {
    key: 'wedding', kind: 'wedding', words: 'wedding planner', area: 'plan', form: 'planner', use: 2, pay: 1, who: 'said',
    tags: ['wedding', 'wedding planner'], hint: ['engaged', 'getting married', 'bridesmaid', 'best man', 'hen do'],
    near: ['budget', 'countdown', 'savings', 'trip'],
    ends: { planner: 'for a wedding' }, glow: '#e8b7c8',
  },

  // ---------- fun ----------

  // use 3: judgement. Pages are logged on the days somebody reads.
  // pay 3: Bookly about $100,000 a month, Bookmory $50,000 [A]; the biggest is free, with 794,000 ratings [S].
  {
    key: 'kit-books', kind: 'books', model: 'books', words: 'reading log', area: 'fun', form: 'log', use: 3, pay: 3,
    tags: ['reading log', 'reading tracker', 'reading list', 'book tracker', 'book log', 'my books', 'books to read', 'books i read', 'books ive read'],
    near: ['films', 'journal', 'focus'],
    ends: { tracker: 'for my books', list: 'for books to read', collection: 'for my books' }, glow: '#d98a7c',
  },
  // use 2: judgement. A film or two a week.
  // pay 3: Letterboxd about $100,000 a month and 500,000 downloads [A]; 88,000 ratings [S].
  {
    key: 'films', kind: 'films', words: 'list of films to watch', area: 'fun', form: 'list', use: 2, pay: 3,
    tags: ['film', 'films', 'movie', 'movies', 'watchlist'], hint: ['cinema', 'telly', 'series', 'box sets', 'what to watch', 'bored'],
    near: ['books', 'quizgame', 'journal'],
    ends: { list: 'for films to watch', tracker: 'for films', collection: 'for films' }, glow: '#c99ad6',
  },
  // use 2: judgement. A round a week, in season.
  // pay 3: 18Birdies about $1M a month, three more $100,000 [A]; 308,000 ratings [S]. One step down: they are paid for course maps with the distance to every hole, and ours only measures the shots you hit.
  {
    key: 'kit-golf', kind: 'golf', model: 'golf', words: 'golf scorecard', area: 'fun', also: ['body'], form: 'log', use: 2, pay: 3, who: 'said',
    tags: ['golf', 'golf scorecard'],
    near: ['brief', 'trip', 'stretch', 'books'],
    ends: { tracker: 'for golf', coach: 'for golf' }, glow: '#86b89a',
  },
  // use 3: judgement. One with a cup of tea, a few days a week, for those who stay: in the middle game 0.7% of new players still open it on day 30 (GameAnalytics 2025).
  // pay 1: adverts pay: the two we found take under $1,000 a month [A]. Games turn the fewest downloads into payers, 1.0% [R].
  ...(STORE ? [] : [{
    key: 'sudoku', kind: 'sudoku', words: 'daily sudoku', area: 'fun', form: 'game', use: 3, pay: 1,
    tags: ['sudoku'], hint: ['puzzle', 'puzzles', 'brain training', 'bored'],
    near: ['wordsearch', 'patience', 'books'],
    glow: '#9db7e8',
  }] satisfies Idea[]),
  // use 3: as sudoku.
  // pay 1: as sudoku. The best known has 259,000 ratings and takes $5,000 a month [A].
  ...(STORE ? [] : [{
    key: 'patience', kind: 'patience', words: 'game of patience', area: 'fun', form: 'game', use: 3, pay: 1,
    tags: ['game of patience', 'patience game', 'solitaire'], hint: ['card game', 'card games'],
    near: ['sudoku', 'wordsearch', 'books'],
    glow: '#8fcf9f',
  }] satisfies Idea[]),
  // use 3: as sudoku.
  // pay 1: as sudoku. $5,000 a month at best [A], and adverts pay the rest.
  ...(STORE ? [] : [{
    key: 'wordsearch', kind: 'wordsearch', words: 'word search', area: 'fun', form: 'game', use: 3, pay: 1,
    tags: ['word search', 'wordsearch'], hint: ['word game', 'word games', 'crossword', 'crosswords'],
    near: ['sudoku', 'patience', 'quizgame'],
    glow: '#e6c56f',
  }] satisfies Idea[]),
  // use 2: judgement. Good for an evening, now and then.
  // pay 1: judgement. Quiz games live on adverts.
  ...(STORE ? [] : [{
    key: 'quizgame', kind: 'quizgame', words: 'quiz on anything I pick', area: 'fun', form: 'game', use: 2, pay: 1,
    tags: ['quiz', 'quizzes', 'trivia'], hint: ['pub quiz', 'general knowledge', 'bored'],
    near: ['wordsearch', 'charades', 'films'],
    ends: { game: 'that quizzes me' }, glow: '#f0a6c0',
  }] satisfies Idea[]),
  // use 1: judgement. Parties and long drives.
  // pay 1: under $1,000 a month [A].
  ...(STORE ? [] : [{
    key: 'wouldyou', kind: 'wouldyou', words: 'would you rather game', area: 'fun', form: 'game', use: 1, pay: 1,
    tags: ['would you rather', 'this or that'], hint: ['party game', 'party games', 'long car journey'],
    near: ['charades', 'quizgame'],
    ends: { game: 'for long car journeys' }, glow: '#f7b267',
  }] satisfies Idea[]),
  // use 1: judgement. Family get-togethers.
  // pay 3: Charades about $100,000 a month [A], 140,000 ratings [S].
  ...(STORE ? [] : [{
    key: 'charades', kind: 'charades', words: 'charades game for family nights', area: 'fun', form: 'game', use: 1, pay: 3,
    tags: ['charades'], hint: ['party game', 'party games', 'family night', 'game night'],
    near: ['quizgame', 'wouldyou', 'trip'],
    ends: { game: 'for family nights' }, glow: '#ff9f7a',
  }] satisfies Idea[]),
  // use 2: judgement. Played hard for a few days, then forgotten, like most small games.
  // pay 1: judgement. Adverts pay for this sort.
  ...(STORE ? [] : [{
    key: 'game-hoop', kind: 'hoop', words: 'basketball flap game', area: 'fun', form: 'game', use: 2, pay: 1,
    tags: ['basketball', 'hoop', 'flap game'], hint: ['arcade', 'high score', 'bored'],
    near: ['football', 'quizgame', 'sudoku'],
    ends: { game: 'with a basketball' }, glow: '#f0a24a',
  }] satisfies Idea[]),
  // use 2: judgement. A match a week.
  // pay 1: judgement. No leader for a player's own log; clubs pay for the big ones.
  {
    key: 'football', kind: 'football', words: 'log of my goals and assists', area: 'fun', also: ['body'], form: 'log', use: 2, pay: 1, who: 'said',
    tags: ['goals and assists', 'football stats', 'football log', 'football goals', 'five a side', 'footy'], hint: ['football', 'sunday league', 'netball', 'rugby', 'hockey'],
    near: ['running', 'workouts', 'stretch'],
    ends: { tracker: 'for my football' }, glow: '#8ecf8b',
  },
  // use 2: judgement. A walk or a look at the feeder, about weekly.
  // pay 2: Picture Bird about $50,000 a month [A]; the best is free, from a university.
  {
    key: 'birds', kind: 'birds', words: 'log of the birds I see', area: 'fun', form: 'log', use: 2, pay: 2, who: 'said',
    tags: ['bird', 'birds', 'birdwatching', 'bird watching'], hint: ['nature', 'wildlife', 'binoculars'],
    near: ['walk', 'plants', 'books'],
    ends: { collection: 'for birds I see', tracker: 'for birds' }, glow: '#8cc6cf',
  },
  // use 3: judgement. Practice is a few times a week.
  // pay 1: judgement. The big music apps take $500,000 to $1M a month [A] by listening to you play, which we cannot.
  {
    key: 'practice', kind: 'practice', words: 'guitar practice log', area: 'fun', form: 'log', use: 3, pay: 1, who: 'said',
    tags: ['guitar', 'piano', 'violin', 'practice log'], hint: ['instrument', 'music lessons', 'drums', 'singing', 'ukulele'],
    near: ['focus', 'todo', 'books'],
    ends: { coach: 'for my guitar', tracker: 'for my guitar' }, glow: '#d6a77f',
  },
];

// ---------- the question ----------

/**
 * "What do you want help with?": the words only (22 December 2026). No screen asks it yet: a screen needs a deck first. Six to
 * choose from and up to three picks, as every question of ours where several count. The answer goes to rank.ts as `help`.
 */
export type HelpId = 'health' | 'money' | 'study' | 'organised' | 'home' | 'fun';
export const HELP: readonly { id: HelpId; label: string; line: string; areas: readonly Area[] }[] = [
  { id: 'health', label: 'Body and mind', line: 'Food, fitness, sleep and how you feel', areas: ['body', 'mind'] },
  { id: 'money', label: 'Money', line: 'See where it goes and put some by', areas: ['money'] },
  { id: 'study', label: 'Studying', line: 'Learn it, remember it, get it done', areas: ['study'] },
  { id: 'organised', label: 'Getting organised', line: 'Your day, your jobs and what’s next', areas: ['plan'] },
  { id: 'home', label: 'Home and family', line: 'Dinners, the shop and who does what', areas: ['home'] },
  { id: 'fun', label: 'Fun', line: STORE ? 'Books, films and hobbies' : 'Games, books, films and hobbies', areas: ['fun'] },
];
export const HELP_ASK = { ask: 'What do you want help with?', hint: 'Pick up to three', none: 'Show me a bit of everything', most: 3 } as const;
