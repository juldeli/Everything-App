// Ready-made apps (14 December 2026): 32 kinds built by hand (kit/models), each as deep as the leading apps of its kind. When
// someone asks for one of these kinds, their app starts from it instead of being written from nothing: in the look and colour
// they pick, under the name they pick, with any extras they asked for added as quick edits. Seconds, not two minutes.
import type { Look } from './make';
import { DRAW, NATIVE } from '../config';
import { setAttr, htmlAttr, kitOf } from './kit';
import { MODEL_COPIES as COPIES, baseOf, sameApp } from '../../supabase/functions/make/names';

export type ModelId = 'flashcards' | 'habits' | 'calories' | 'periods' | 'workouts' | 'journal' | 'sleep' | 'budget' | 'weight' | 'planner' | 'todo' | 'meals' | 'quit' | 'focus' | 'books' | 'baby' | 'fasting' | 'water' | 'running' | 'countdown' | 'pregnancy' | 'meditate' | 'subs' | 'revision' | 'shopping' | 'intervals' | 'chores' | 'split' | 'brief' | 'golf' | 'skincare' | 'savings';
export const MODEL_IDS: readonly ModelId[] = ['flashcards', 'habits', 'calories', 'periods', 'workouts', 'journal', 'sleep', 'budget', 'weight', 'planner', 'todo', 'meals', 'quit', 'focus', 'books', 'baby', 'fasting', 'water', 'running', 'countdown', 'pregnancy', 'meditate', 'subs', 'revision', 'shopping', 'intervals', 'chores', 'split', 'brief', 'golf', 'skincare', 'savings'];
export const isModel = (v: unknown): v is ModelId => typeof v === 'string' && (MODEL_IDS as readonly string[]).includes(v);

// The apps each ready-made app copies (its page's MODEL line). An app someone names to copy is served the ready-made one
// only when it is on that line: on 20 December "neateat app for recipes" was given the hand-made recipe book, when NeatEat
// plans a week of meals to a shop and a budget. One list for the phone and the server (supabase/functions/make/names.ts);
// npm run check compares it with every page's MODEL line. It only ever matches what somebody typed; no screen shows it. Not in
// the iPhone app (22 December 2026, row 4.3 of tests/launch.md): our server takes a named app out of a wish before it answers.
export const MODEL_COPIES = (NATIVE ? {} : COPIES) as Record<ModelId, readonly string[]>;
/** An App Store name without its tagline: "NeatEat - Meal Planner" is NeatEat. */
export const baseName = (n: string): string => baseOf(n);
/** Whether a ready-made app copies the app they named (a version of it counts: "Things 3"). */
export const copiesModel = (id: ModelId, name: string): boolean => (MODEL_COPIES[id] || []).some((n) => sameApp(n, name));

// What each ready-made app always does, whichever of its parts are switched on (the parts are listed in the page itself).
// The wait screen says "It already does all of this" over these lines and the parts that are on, so it promises only
// what the app they get really does (16 December: the AI's own list named parts that were switched off, or nothing).
export const MODEL_HAS: Record<ModelId, readonly string[]> = {
  flashcards: ['Sets, each with how much you know', 'Flip cards, swipe to sort them', 'Stars on the hard cards', 'Pictures on cards', 'Ready-made sets to start from', 'Your progress day by day'],
  habits: ['Tick off, count or time each habit in one tap', 'Every day, some days or a few a week', 'A year of each habit as squares', 'Streaks that a skipped day never breaks', 'Popular habits to add in a tap'],
  calories: ['Calories left today in a big ring', 'Breakfast, lunch, dinner and snacks', 'Say what you ate, or search for it', 'A daily goal worked out for you', 'Same as yesterday in one tap'],
  periods: ['When your next period is due', 'Your cycle as a ring of days', 'A calendar of past and coming periods', 'Log a period in one tap', 'Your average cycle and period'],
  workouts: ['Routines and empty workouts', "Last time's numbers in every set", 'Records found as you lift', '90 exercises, with how to do the main ones', 'Every workout by month'],
  journal: ['How are you? in one tap', 'Feelings and what you did', 'A note and photos for each day', 'Every entry by day', 'Search and on this day', 'A weekly review'],
  sleep: ['Log a night in seconds', 'Each night next to your own goal', 'The week as rings, and naps', 'What your own nights say', 'Sounds to fall asleep to, mixed', 'A body scan read to you'],
  budget: ['Every pound given a job', "What's left to spend this month", 'Spending logged in a tap', 'A target for each category', 'Spending as a list or a calendar', 'Money in and out, month by month', 'Bring in a bank statement'],
  weight: ['Weigh in with one big number', 'A trend line through the ups and downs', 'Your goal and milestones, celebrated', 'A goal by a date, and what it means in a week', 'Every day or once a week', 'A logbook by month', 'Kilos, stones or pounds'],
  planner: ['Your day as a timeline', 'Tasks as coloured blocks with times', 'The free time between them', 'What is on now, with the time left', 'A week strip to plan ahead', 'Tick tasks off as you go'],
  todo: ['Today by morning, afternoon and evening', 'Quick add that reads dates as you type', 'Your own lists, with sections', 'Plan today from what is waiting', 'Templates to start a list', 'Search every task'],
  meals: ['Your recipes in one place', 'Paste or snap a recipe to add it', "The week's meals planned", 'Fill your week in one tap', 'Servings that scale, in metric or cups', 'Cooking mode that keeps the screen on'],
  quit: ['Every second since the last time, or a limit to cut down to', 'A road to your goal, with milestones on the way', 'Help through an urge, with breathing', 'Slips that never wipe your total', 'Helplines one tap away'],
  focus: ['A timer or a stopwatch', 'A plant that grows while you focus', 'It wilts if you give up', 'Pause for up to 5 minutes', 'A note on what you got done', "A chime when time's up"],
  books: ['Find any book, or scan its barcode', 'A cover for every book', "What you're reading, with your page", 'A timer with sounds for reading', 'Ratings with half stars, and notes', 'A reading calendar'],
  baby: ['A feed, sleep or nappy in one tap', 'A timer for each side', 'Nappy colours, with what the NHS says', 'Bottles, solids and allergens', 'Temperature, with when to call', 'A night light for night feeds', "Today's log to edit"],
  fasting: ['One big ring for your fast, and your eating window after', 'Plans from 12 to 20 hours', 'Put right a start or an end you forgot to tap', 'Water while you fast', 'Weight and milestones', 'How each fast felt'],
  water: ["Today's total in a glass that fills in the colours of what you drank", 'Cups that log in one tap', '19 drinks with their caffeine and sugar', 'A goal that rises on hot days', 'Challenges like a fizz-free week'],
  running: ['Plans from your first run to a half marathon', 'Guided runs with a voice coach', "Distance from your phone's GPS", 'Records, from 1 km to a half marathon', 'Speed and stamina runs for after the plan', 'Every run you do'],
  countdown: ['The next one big at the top, ticking to the second', 'Every countdown in its own colour and picture', 'Birthdays and anything that comes round again', 'How much of the wait is done, and the sleeps to go', 'Pin one to the top, or copy it to send', 'Search, and the next 7 or 30 days at a glance'],
  pregnancy: ['Weeks and days, and your due date', "Your baby's size each week", 'This week for baby and you', "What's coming up, from the NHS", 'How you feel, with when to call', 'Vitamins and blood pressure'],
  meditate: ['Three sessions for today, morning to night', 'Courses a day at a time', 'Guided meditations read aloud', 'Breathing with a circle', 'Saved sessions and milestones', 'What helps you most'],
  subs: ['What you pay a month and a year', "What's due this week and this month", 'Each one with its next payments', 'How to cancel each one', 'Pounds, dollars or euros'],
  revision: ['Your subjects and exam dates', 'A timetable made for you', "Today's sessions, each with a timer", 'Every exam counted down, with a calendar', 'A checklist the day before each exam'],
  shopping: ['Your list as tiles by aisle, each with its own drawing', "Tap when it's in the basket, then finish the shop", 'Amounts read as you type: 2 pints of milk, 200g rice', 'Paste a whole list or a recipe', 'Which one, how many and a note on anything', "What goes with it, what's in season, your shop's aisle order"],
  intervals: ['A quick timer: work, rest, rounds and exercises', 'Your own timers of named steps, in sections if you like', "A big countdown in each part's colour, with what's up next", 'A beep, a bell, a whistle or a boxing bell, and a voice', 'Fourteen ready-made timers, from Tabata to brushing teeth', 'Halfway and 10 seconds called out, the screen kept on'],
  chores: ["Each child's jobs by morning, after school and evening", 'A star for every job done, and bonus stars for being kind', 'Taking turns, and jobs up for grabs', 'Their own board to tick their jobs', 'Ideas for chores by age', 'Days off, when nothing counts as missed'],
  split: ['Groups for flats, trips and nights out, each with its picture and colour', 'Who owes who in every group, and overall', 'Settling up in as few payments as possible', 'Reminders to copy into your chat', 'Money that comes back, like a deposit', 'Every cost and payment in one place, to search'],
  brief: ['The weather where you are, hour by hour and 14 days ahead', 'Rain, wind, UV, air quality, pollen, sunrise and the moon', 'Your places, with home first', 'A few things to do today, ticked off', "What's left from yesterday, carried over", 'Read aloud by the phone, part by part'],
  golf: ['Every round scored hole by hole', 'A scorecard with birdies circled', 'Your courses and their tees', 'How far you hit each club, and which to take', 'Every round to look back on, with awards'],
  skincare: ['Morning and evening routines, in the right order', 'A routine built for your skin type and goals', 'A step-by-step player with timers', 'Every day, every other day or eased in'],
  savings: ['Each goal as a jar that fills, or with your own photo', 'Put money in, take it out or move it to another goal', 'Regular payments that add themselves', 'Every payment, to edit or remove', 'A party when a goal is reached', 'A list or a wall of jars'],
};

/**
 * What the shelf lists each ready-made app by (22 December 2026, screens/Ready.tsx): the name, short line and own colour
 * from its page's opening note, written here so that nobody has to load 32 pages to see them listed (tests/ready.py fails
 * if one drifts from its page); and `ask`, the wish that is kept with an app made from there, for when they ask for a change.
 */
export const MODEL_CARD: Record<ModelId, { name: string; line: string; acc: string; ask: string }> = {
  flashcards: { name: 'Flashcards', line: 'Flip, learn, test and match', acc: '#4255ff', ask: 'flashcards' },
  habits: { name: 'Habits', line: 'Tick off your habits each day', acc: '#1e7a5a', ask: 'a habit tracker' },
  calories: { name: 'Calories', line: "See what's left to eat today", acc: '#111111', ask: 'a calorie tracker' },
  periods: { name: 'Period Tracker', line: "Know when your period's due", acc: '#e5446d', ask: 'a period tracker' },
  workouts: { name: 'Workout Log', line: 'Log every set, beat last time', acc: '#1f7aec', ask: 'a gym workout log' },
  journal: { name: 'Journal', line: 'How you feel, in a few taps', acc: '#1f9e6e', ask: 'a mood journal' },
  sleep: { name: 'Sleep', line: 'Your nights next to your goal', acc: '#f2a85b', ask: 'a sleep tracker' },
  budget: { name: 'Budget', line: 'Give every pound a job', acc: '#3d4fd6', ask: 'a budget' },
  weight: { name: 'Weight', line: 'Your trend towards your goal', acc: '#0f8b7d', ask: 'a weight tracker' },
  planner: { name: 'Planner', line: 'Your day as a timeline', acc: '#ef6f6c', ask: 'a day planner' },
  todo: { name: 'To Do', line: "Today's tasks and what's next", acc: '#dc4c3e', ask: 'a to-do list' },
  meals: { name: 'Meal Plan', line: 'Plan the week, shop the list', acc: '#2b8a3e', ask: 'a meal planner and recipe book' },
  quit: { name: 'Quit', line: 'Count the days since you quit', acc: '#5b4bdb', ask: 'an app to help me quit something' },
  focus: { name: 'Focus', line: 'Grow a garden as you focus', acc: '#2f8f5b', ask: 'a focus timer' },
  books: { name: 'Books', line: 'Track every book you read', acc: '#b3412e', ask: 'a reading tracker' },
  baby: { name: 'Baby', line: 'Feeds, sleeps and nappies', acc: '#e8673a', ask: 'a baby tracker' },
  fasting: { name: 'Fasting', line: 'Your fasting window, timed', acc: '#ff6b3d', ask: 'a fasting timer' },
  water: { name: 'Water', line: 'Drink enough, one tap a cup', acc: '#1e8fd6', ask: 'a water tracker' },
  running: { name: 'Running', line: 'Guided runs, couch to half', acc: '#ffc83d', ask: 'a running plan' },
  countdown: { name: 'Countdowns', line: 'Days until what is next', acc: '#ff3b6b', ask: 'countdowns to the days that matter' },
  pregnancy: { name: 'Pregnancy', line: 'Week by week to your due date', acc: '#d9587a', ask: 'a pregnancy tracker' },
  meditate: { name: 'Meditation', line: 'Breathe, meditate, wind down', acc: '#3d6fe0', ask: 'a meditation app' },
  subs: { name: 'Subscriptions', line: 'What you pay, and when', acc: '#8c7cff', ask: 'a subscription tracker' },
  revision: { name: 'Revision', line: 'Your revision, day by day', acc: '#0b7a75', ask: 'a revision timetable' },
  shopping: { name: 'Shopping', line: 'Tap it on, tap it off', acc: '#e8453c', ask: 'a shopping list' },
  intervals: { name: 'Intervals', line: 'Any routine, step by step', acc: '#ff5a36', ask: 'an interval timer' },
  chores: { name: 'Chores', line: 'Jobs done, stars earned', acc: '#f27b13', ask: 'a chore chart for the kids' },
  split: { name: 'Split', line: 'Who owes who, sorted', acc: '#12a37f', ask: 'an app to split costs with friends' },
  brief: { name: 'Morning Brief', line: 'Your morning on one page', acc: '#2f6fd6', ask: 'a morning brief' },
  golf: { name: 'Golf Scorecard', line: 'Every round, hole by hole', acc: '#1c6b45', ask: 'a golf scorecard' },
  skincare: { name: 'Skincare Routine', line: 'Morning and evening, step by step', acc: '#b8476b', ask: 'a skincare routine' },
  savings: { name: 'Savings Goals', line: 'Watch each goal fill up', acc: '#12805c', ask: 'savings goals' },
};

// Loaded only when someone asks for one of these kinds, so nobody else downloads them.
const LOAD: Record<ModelId, () => Promise<string>> = {
  flashcards: () => import('../../kit/models/flashcards.html?raw').then((m) => m.default),
  habits: () => import('../../kit/models/habits.html?raw').then((m) => m.default),
  calories: () => import('../../kit/models/calories.html?raw').then((m) => m.default),
  periods: () => import('../../kit/models/periods.html?raw').then((m) => m.default),
  workouts: () => import('../../kit/models/workouts.html?raw').then((m) => m.default),
  journal: () => import('../../kit/models/journal.html?raw').then((m) => m.default),
  sleep: () => import('../../kit/models/sleep.html?raw').then((m) => m.default),
  budget: () => import('../../kit/models/budget.html?raw').then((m) => m.default),
  weight: () => import('../../kit/models/weight.html?raw').then((m) => m.default),
  planner: () => import('../../kit/models/planner.html?raw').then((m) => m.default),
  todo: () => import('../../kit/models/todo.html?raw').then((m) => m.default),
  meals: () => import('../../kit/models/meals.html?raw').then((m) => m.default),
  quit: () => import('../../kit/models/quit.html?raw').then((m) => m.default),
  baby: () => import('../../kit/models/baby.html?raw').then((m) => m.default),
  fasting: () => import('../../kit/models/fasting.html?raw').then((m) => m.default),
  water: () => import('../../kit/models/water.html?raw').then((m) => m.default),
  countdown: () => import('../../kit/models/countdown.html?raw').then((m) => m.default),
  running: () => import('../../kit/models/running.html?raw').then((m) => m.default),
  focus: () => import('../../kit/models/focus.html?raw').then((m) => m.default),
  books: () => import('../../kit/models/books.html?raw').then((m) => m.default),
  pregnancy: () => import('../../kit/models/pregnancy.html?raw').then((m) => m.default),
  meditate: () => import('../../kit/models/meditate.html?raw').then((m) => m.default),
  subs: () => import('../../kit/models/subs.html?raw').then((m) => m.default),
  revision: () => import('../../kit/models/revision.html?raw').then((m) => m.default),
  shopping: () => import('../../kit/models/shopping.html?raw').then((m) => m.default),
  intervals: () => import('../../kit/models/intervals.html?raw').then((m) => m.default),
  chores: () => import('../../kit/models/chores.html?raw').then((m) => m.default),
  split: () => import('../../kit/models/split.html?raw').then((m) => m.default),
  brief: () => import('../../kit/models/brief.html?raw').then((m) => m.default),
  golf: () => import('../../kit/models/golf.html?raw').then((m) => m.default),
  skincare: () => import('../../kit/models/skincare.html?raw').then((m) => m.default),
  savings: () => import('../../kit/models/savings.html?raw').then((m) => m.default),
};
/** Their new look, only with ?draw=1 (DRAW in config.ts): the page, its line on the shelf and what the wait says of it. An app made before
 *  keeps the page it was made with. (Asked in full, not as NATIVE or DRAW: only then does the iPhone build never go looking for the files.) */
const DRAWN: Partial<Record<ModelId, () => Promise<string>>> = import.meta.env.VITE_NATIVE === '1'
  ? {}
  : {
      calories: () => import('../../kit/models/calories-draw.html?raw').then((m) => m.default),
      flashcards: () => import('../../kit/models/flashcards-draw.html?raw').then((m) => m.default),
      focus: () => import('../../kit/models/focus-draw.html?raw').then((m) => m.default),
    };
if (DRAW) {
  MODEL_CARD.calories.acc = '#8a2250';
  MODEL_CARD.flashcards.acc = '#2a6a4a';
  Object.assign(MODEL_CARD.focus, { line: 'Make a pot as you focus', acc: '#2c4a94' });
  MODEL_HAS.calories = MODEL_HAS.calories.map((x) => (x === 'Calories left today in a big ring' ? 'Calories left today, as a loaf you cut from' : x));
  MODEL_HAS.focus = MODEL_HAS.focus.map((x) => ({ 'A plant that grows while you focus': 'A pot that takes shape while you focus', 'It wilts if you give up': 'It collapses if you give up' })[x] || x);
}
const got = new Map<ModelId, Promise<string>>();
/** The ready-made app's page, kept once loaded. Resolves to '' if it could not be loaded (then the app is written as usual). */
export function loadModel(id: ModelId): Promise<string> {
  let p = got.get(id);
  if (!p) {
    // An app this build does not have (NO_HEALTH in config.ts) cannot be loaded either: one of those four on a phone that has it stays as it is.
    const load = (DRAW && DRAWN[id]) || LOAD[id];
    p = (load ? load() : Promise.reject(new Error('not here'))).catch(() => {
      got.delete(id);
      return '';
    });
    got.set(id, p);
  }
  return p;
}

const lum = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ok = (x: string) => /^#[0-9a-f]{6}$/i.test(x);
const near = (a: string, b: string) => ok(a) && ok(b) && [1, 3, 5].every((i) => Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) <= 24);

/**
 * The ready-made app in the look they picked: its colours, its corners and whether it is light or dark. The colour every
 * other colour is worked out from is the look's accent; the page, its raised surfaces and its text are the look's own. A
 * look that is the app's own already (the "Familiar" one for flashcards) keeps the app's exact colours.
 */
export function themeModel(html: string, look: Look | null, force = false): string {
  if (!look || !ok(look.bg) || !ok(look.acc)) return html;
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  // The kit reads data-pin on a light page and data-pin-dark on a dark one (14 December: the sleep app is dark of its own).
  const ownPins = htmlAttr(html, htmlAttr(html, 'data-mood') === 'dark' ? 'data-pin-dark' : 'data-pin') || htmlAttr(html, 'data-pin');
  const ownBg = /(?:^|;)\s*bg\s*:\s*(#[0-9a-f]{6})/i.exec(ownPins)?.[1] || '';
  const own = near(look.bg, ownBg || '#ffffff') && near(look.acc, htmlAttr(html, 'data-seed'));
  if ((own && !force) || !tag) return html;
  const dark = lum(look.bg) < 0.2;
  const inkOn = (hex: string) => (lum(hex) > 0.36 ? '#1b1f24' : '#ffffff');
  const pins = [`bg:${look.bg}`, `surface:${ok(look.card) ? look.card : look.bg}`, `surface2:${ok(look.card) ? look.card : look.bg}`, `ink:${look.ink}`];
  // A second colour the app has for itself (the flashcards' yellow), and the text that reads on it.
  if (ok(look.acc2) && /--yellow\s*:/.test(html)) pins.push(`yellow:${look.acc2}`, `on-yellow:${inkOn(look.acc2)}`);
  let t = setAttr(tag, 'data-seed', look.acc.toLowerCase());
  t = setAttr(t, 'data-mood', dark ? 'dark' : 'light');
  t = setAttr(t, 'data-corners', look.corner === 'pill' ? 'round' : look.corner === 'sharp' ? 'sharp' : 'soft');
  t = setAttr(t, dark ? 'data-pin-dark' : 'data-pin', pins.join(';'));
  let out = html.replace(tag, () => t);
  // The opening note's colours (the library's banner and the bar above the app read them) and the phone's own top bar.
  out = out.replace(/(\n\s*PALETTE\s*:\s*)[^\n]*/i, (_m, pre: string) => pre + [look.bg, look.acc, ok(look.card) ? look.card : look.bg, look.ink, ok(look.acc2) ? look.acc2 : look.acc].join(', '));
  out = out.replace(/(<meta\s+name="theme-color"\s+content=")[^"]*(")/i, (_m, a: string, b: string) => a + look.bg + b);
  return out;
}

/**
 * An app the AI wrote on the kit (17 December 2026): dressed in exactly the look they picked (its accent as the seed, light
 * or dark, its corners, and its page, surface and text colours pinned, whatever the AI wrote), and marked as the AI's
 * (data-ai), so a change it cannot make as edits may still be written again as a whole page, as hand-made apps never are.
 * A page not built on the kit is left as it is.
 */
export function aiKitPage(html: string, look: Look | null): string {
  if (!kitOf(html)) return html;
  const t = themeModel(html, look, true);
  return t.replace(/<html\b[^>]*>/i, (tag) => setAttr(tag, 'data-ai', '1'));
}

/**
 * Names a ready-made app: its title and its opening note. The app shows its own name from its title, so the name is in
 * one place only (renaming by swapping words would also rename the flashcards' "Flashcards" mode).
 */
export function retitle(html: string, name: string): string {
  const n = name.replace(/\s+/g, ' ').trim().slice(0, 28);
  if (!n) return html;
  const safe = n.replace(/[<>&]/g, (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&amp;'));
  return html.replace(/<title>[^<]*<\/title>/i, () => `<title>${safe}</title>`).replace(/(<!--\s*NAME\s*:\s*)[^\n]*/i, (_m, pre: string) => pre + n.replace(/-->/g, ''));
}

/** The extras they asked for while it was made, as ideas to tap in the app if they could not be added straight away. */
export function withIdeas(html: string, ideas: string[]): string {
  const list = ideas
    .map((x) => x.replace(/[|<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70))
    .filter((x) => x.length > 2)
    .slice(0, 3);
  if (!list.length) return html;
  const note = `<!--IDEAS: ${list.join(' | ')}-->`;
  if (/<!--\s*IDEAS:[\s\S]*?-->/i.test(html)) return html.replace(/<!--\s*IDEAS:[\s\S]*?-->/i, () => note);
  return html.replace(/<\/body>/i, () => note + '\n</body>');
}
