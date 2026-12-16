// Ready-made apps (14 December 2026). Julian: an app must look and go as deep as the winners on the App Store, "it should
// look extremely similar with the same amount of depth". Kinds built by hand from the leaders' own screens (kit/models):
// flashcards, as Quizlet does them; a habit tracker, as Habit Tracker and HabitKit do it; a calorie counter, as Cal AI,
// Lose It! and MyFitnessPal do it; a period tracker, as Flo and Clue do it; a workout log, as Hevy and Strong do it; a
// mood journal, as Daylio and Five Minute Journal do it; a sleep log, as Sleep Cycle and Rise do it; a budget, as YNAB,
// Emma and Spending Tracker do it; a weight tracker, as Happy Scale does it; a day planner, as Structured does it; a
// to-do list, as Todoist, Microsoft To Do and TickTick do it (14 December, from
// "How the winning apps are built" in the project). When someone
// asks for one of these kinds, their app starts from it instead of being written from nothing: in the look and colour
// they pick, under the name they pick, with any extras they asked for added as quick edits. Seconds, not two minutes.
import type { Look } from './make';
import { setAttr, htmlAttr } from './kit';

export type ModelId = 'flashcards' | 'habits' | 'calories' | 'periods' | 'workouts' | 'journal' | 'sleep' | 'budget' | 'weight' | 'planner' | 'todo' | 'meals' | 'quit' | 'focus' | 'books' | 'baby' | 'fasting' | 'water' | 'running' | 'countdown' | 'pregnancy' | 'meditate' | 'subs' | 'revision' | 'shopping' | 'intervals' | 'chores' | 'split' | 'brief' | 'golf' | 'skincare' | 'savings';
export const MODEL_IDS: readonly ModelId[] = ['flashcards', 'habits', 'calories', 'periods', 'workouts', 'journal', 'sleep', 'budget', 'weight', 'planner', 'todo', 'meals', 'quit', 'focus', 'books', 'baby', 'fasting', 'water', 'running', 'countdown', 'pregnancy', 'meditate', 'subs', 'revision', 'shopping', 'intervals', 'chores', 'split', 'brief', 'golf', 'skincare', 'savings'];
export const isModel = (v: unknown): v is ModelId => typeof v === 'string' && (MODEL_IDS as readonly string[]).includes(v);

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
const got = new Map<ModelId, Promise<string>>();
/** The ready-made app's page, kept once loaded. Resolves to '' if it could not be loaded (then the app is written as usual). */
export function loadModel(id: ModelId): Promise<string> {
  let p = got.get(id);
  if (!p) {
    p = LOAD[id]().catch(() => {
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
export function themeModel(html: string, look: Look | null): string {
  if (!look || !ok(look.bg) || !ok(look.acc)) return html;
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  // The kit reads data-pin on a light page and data-pin-dark on a dark one (14 December: the sleep app is dark of its own).
  const ownPins = htmlAttr(html, htmlAttr(html, 'data-mood') === 'dark' ? 'data-pin-dark' : 'data-pin') || htmlAttr(html, 'data-pin');
  const ownBg = /(?:^|;)\s*bg\s*:\s*(#[0-9a-f]{6})/i.exec(ownPins)?.[1] || '';
  const own = near(look.bg, ownBg || '#ffffff') && near(look.acc, htmlAttr(html, 'data-seed'));
  if (own || !tag) return html;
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
