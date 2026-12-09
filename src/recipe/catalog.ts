// Everything the builder can make. Each entry is a path of button questions
// (general to narrow, nothing pre-picked) and a function that turns the answers
// into a recipe. To add a new possibility, add an entry here.
import { AI_ON } from '../config';
import { addDays, dayKey, hash, uid } from '../lib/util';
import { decksFor } from './decks';
import { type Cfg, type Hue, HUES, type LogCfg, type Tool, checkTool } from './types';

export type Ans = Record<string, string | string[]>;
/** a = picked option ids per step, o = anything typed under "Something else". */
export type Ctx = { a: Ans; o: Record<string, string> };
export type Opt = { id: string; label: string; eg?: string; emoji?: string; like?: string };
export type Other = {
  label: string; // the button
  title: string; // the sheet's heading
  kind: 'text' | 'number' | 'date';
  ph?: string;
  unit?: string;
  unitFirst?: boolean;
  min?: number;
  max?: number;
  dp?: number;
  hint?: string;
  maxLength?: number;
  request?: boolean; // a typed wish for something the app cannot make yet: sent to the maker
};
export type Step = {
  id: string;
  ch: 'what' | 'setup' | 'keep' | 'look';
  q: string | ((c: Ctx) => string);
  sub?: string | ((c: Ctx) => string);
  type: 'one' | 'many';
  ui?: 'list' | 'swatch' | 'emoji';
  opts: Opt[] | ((c: Ctx) => Opt[]);
  other?: Other;
  min?: number;
  max?: number;
  when?: (c: Ctx) => boolean;
  line: string; // its label on the review screen
};
export type Def = {
  id: string;
  areas: string[];
  label: string;
  emoji: string;
  eg: string;
  like?: string;
  steps: Step[];
  names: (c: Ctx) => string[];
  emojis: string[];
  build: (c: Ctx) => Cfg;
  seed?: (c: Ctx) => unknown; // data the tool starts with
  parts: (c: Ctx) => string[]; // what the build screen ticks off
  next?: string; // a tool to suggest afterwards
};

/* ---------- reading answers ---------- */
export const one = (c: Ctx, id: string): string => {
  const v = c.a[id];
  return typeof v === 'string' ? v : '';
};
export const many = (c: Ctx, id: string): string[] => {
  const v = c.a[id];
  return Array.isArray(v) ? v : [];
};
export const typed = (c: Ctx, id: string): string => (c.o[id] || '').trim();
export const numOf = (c: Ctx, id: string, fallback: number): number => {
  const v = one(c, id);
  const n = parseFloat(v === 'other' ? typed(c, id) : v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
export const resolve = <T,>(v: T | ((c: Ctx) => T), c: Ctx): T => (typeof v === 'function' ? (v as (c: Ctx) => T)(c) : v);
const pickLabel = (opts: Opt[], id: string): string => opts.find((o) => o.id === id)?.label || '';
const moOf = (c: Ctx) => (one(c, 'mo') || 'plain') as 'streak' | 'rings' | 'plant' | 'plain';

/* ---------- level 1: areas ---------- */
export const AREAS: Opt[] = [
  { id: 'food', emoji: '🍎', label: 'Food and body', eg: 'Calories, water, weight' },
  { id: 'study', emoji: '📚', label: 'Study', eg: 'Flashcards, countdowns' },
  { id: 'news', emoji: '🗞️', label: 'News and updates', eg: 'A brief on what you follow' },
  { id: 'habits', emoji: '✅', label: 'Habits and routines', eg: 'Daily habits, streaks' },
  { id: 'plans', emoji: '🎯', label: 'Plans and goals', eg: 'To-dos, countdowns' },
  { id: 'money', emoji: '💷', label: 'Money', eg: 'Spending and a budget' },
  { id: 'fitness', emoji: '🏃', label: 'Fitness and sport', eg: 'Runs, gym, scores' },
  { id: 'creative', emoji: '🎧', label: 'Creative', eg: 'Ideas, sets, videos' },
  { id: 'work', emoji: '💼', label: 'Work', eg: 'Side projects, clients, sales' },
];

/** Things people may want that have no proper tool yet. Tapping one tells the maker,
 *  then offers a simple tracker for it so nobody hits a dead end. */
export const ASKS: Record<string, Opt[]> = {
  study: [{ id: 'ask:Focus sessions', emoji: '⏳', label: 'Focus timer', eg: 'Timed study sessions' }],
  news: [{ id: 'ask:Price watch', emoji: '🏷️', label: 'Price watch', eg: 'Know when something drops' }],
  plans: [{ id: 'ask:Reading list', emoji: '📖', label: 'Reading list', eg: 'Books to read and finished' }],
  money: [
    { id: 'ask:Subscriptions', emoji: '🔁', label: 'Subscriptions list', eg: 'What you pay each month' },
  ],
  creative: [
    { id: 'ask:Ideas', emoji: '💡', label: 'Ideas list', eg: 'Catch them before they go' },
    { id: 'ask:Set list', emoji: '🎚️', label: 'DJ set list', eg: 'Tracks for the next set' },
    { id: 'ask:Videos', emoji: '🎬', label: 'Video planner', eg: 'What to film and post' },
  ],
};

/* ---------- steps shared by every tool ---------- */
const KEEP: Step = {
  id: 'mo',
  ch: 'keep',
  q: 'What keeps you coming back?',
  type: 'one',
  line: 'Keeps you going',
  opts: [
    { id: 'streak', emoji: '🔥', label: 'A streak', eg: 'Days in a row. One missed day is forgiven' },
    { id: 'rings', emoji: '⭕', label: 'A week of dots', eg: 'Fill one for each good day' },
    { id: 'plant', emoji: '🌱', label: 'A plant that grows', eg: 'It grows on every good day' },
    { id: 'plain', emoji: '➖', label: 'Nothing extra', eg: 'Just the tool' },
  ],
};

const NUDGE: Step = {
  id: 'nudge',
  ch: 'keep',
  q: 'When should it nudge you?',
  sub: 'It goes in your phone calendar, so it works with the app closed.',
  type: 'one',
  line: 'Nudge',
  opts: [
    { id: 'am', emoji: '🌅', label: 'Morning', eg: '8 in the morning' },
    { id: 'noon', emoji: '☀️', label: 'Lunchtime', eg: '1 in the afternoon' },
    { id: 'pm', emoji: '🌙', label: 'Evening', eg: '8 at night' },
    { id: 'none', emoji: '🔕', label: 'No nudges' },
  ],
};

export function lookSteps(def: Def): Step[] {
  return [
    {
      id: 'name',
      ch: 'look',
      q: 'What should it be called?',
      type: 'one',
      line: 'Name',
      opts: (c) => def.names(c).map((n, i) => ({ id: 'n' + i, label: n })),
      other: { label: 'Type a name', title: 'Name it', kind: 'text', ph: 'Up to 28 letters', maxLength: 28 },
    },
    {
      id: 'emoji',
      ch: 'look',
      q: 'Pick its face',
      type: 'one',
      ui: 'emoji',
      line: 'Face',
      opts: def.emojis.map((e) => ({ id: e, label: e })),
    },
    {
      id: 'hue',
      ch: 'look',
      q: 'And its colour',
      type: 'one',
      ui: 'swatch',
      line: 'Colour',
      opts: HUES.map((h) => ({ id: h, label: h[0].toUpperCase() + h.slice(1) })),
    },
    {
      id: 'mode',
      ch: 'look',
      q: 'Light or dark?',
      type: 'one',
      line: 'Light or dark',
      opts: [
        { id: 'light', emoji: '🌤️', label: 'Light' },
        { id: 'dark', emoji: '🌚', label: 'Dark' },
        { id: 'auto', emoji: '📱', label: 'Match my phone' },
      ],
    },
  ];
}

export function toolName(def: Def, c: Ctx): string {
  const v = one(c, 'name');
  if (v === 'other') return typed(c, 'name').slice(0, 28) || def.label;
  const i = parseInt(v.slice(1), 10);
  return def.names(c)[i] || def.label;
}

/* ---------- the tools ---------- */
const MONEY: Opt[] = [
  { id: '£', emoji: '💷', label: 'Pounds' },
  { id: '$', emoji: '💵', label: 'Dollars' },
  { id: '€', emoji: '💶', label: 'Euros' },
];

const kcalOpts = (c: Ctx): Opt[] => {
  const g = one(c, 'goal');
  const list = g === 'lose' ? [1600, 1800, 2000, 2200] : g === 'gain' ? [2500, 2800, 3000, 3300] : [2000, 2200, 2500, 2800];
  const eg: Record<number, string> = { 2000: 'Roughly an average woman’s day', 2500: 'Roughly an average man’s day' };
  return list.map((n) => ({ id: String(n), label: `${n.toLocaleString('en-GB')} kcal`, eg: eg[n] }));
};

const calories: Def = {
  id: 'calories',
  areas: ['food'],
  label: 'Calorie tracker',
  emoji: '🍽️',
  eg: 'Log what you eat, see the day add up',
  like: 'Like Cal AI',
  next: 'water',
  emojis: ['🍽️', '🍎', '🥗', '🔥', '🍳', '🥑', '💪', '🍜', '🥦', '🍓', '⚡', '🎯'],
  names: () => ['Fuel', 'Calories', 'Food log', 'What I ate'],
  steps: [
    {
      id: 'goal',
      ch: 'setup',
      q: 'What are you aiming for?',
      type: 'one',
      line: 'Aim',
      opts: [
        { id: 'lose', emoji: '📉', label: 'Lose weight', eg: 'Eat a bit under what you burn' },
        { id: 'same', emoji: '⚖️', label: 'Stay the same', eg: 'Hold steady' },
        { id: 'gain', emoji: '💪', label: 'Build muscle', eg: 'Eat a bit over, with enough protein' },
        { id: 'see', emoji: '👀', label: 'Just curious', eg: 'See the numbers, no target' },
      ],
    },
    {
      id: 'target',
      ch: 'setup',
      when: (c) => one(c, 'goal') !== 'see',
      q: 'Your daily target?',
      sub: (c) => (one(c, 'goal') === 'lose' ? 'Cutting hard backfires. Under 18? Ask a doctor before you cut calories.' : 'You can change it any time.'),
      type: 'one',
      line: 'Daily target',
      opts: kcalOpts,
      other: { label: 'Another number', title: 'Daily target', kind: 'number', unit: 'kcal', min: 1500, max: 6000, hint: 'Between 1,500 and 6,000.' },
    },
    {
      id: 'macros',
      ch: 'setup',
      q: 'Anything else to keep an eye on?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Also shows',
      opts: [
        { id: 'p', emoji: '🍗', label: 'Protein' },
        { id: 'c', emoji: '🍞', label: 'Carbs' },
        { id: 'f', emoji: '🥑', label: 'Fat' },
      ],
    },
    {
      id: 'add',
      ch: 'setup',
      q: 'How do you want to add food?',
      sub: 'Pick the ones you would use.',
      type: 'many',
      line: 'Add food by',
      opts: [
        { id: 'common', emoji: '🍌', label: 'Picking from common foods', eg: 'Banana, chicken, rice' },
        { id: 'search', emoji: '🔎', label: 'Searching packaged food', eg: 'Brands and supermarket food' },
        { id: 'type', emoji: '⌨️', label: 'Typing it in', eg: 'A name and the calories' },
        { id: 'snap', emoji: '📸', label: 'A photo of the plate', eg: AI_ON ? 'Reads the calories from the photo' : 'Keeps the photo. You add the numbers' },
      ],
    },
    {
      id: 'meals',
      ch: 'setup',
      q: 'Split the day into meals?',
      type: 'one',
      line: 'Meals',
      opts: [
        { id: 'yes', emoji: '🍳', label: 'Breakfast, lunch, dinner, snacks' },
        { id: 'no', emoji: '📝', label: 'One list for the day' },
      ],
    },
    KEEP,
  ],
  parts: (c) => [one(c, 'goal') === 'see' ? 'Daily total' : 'Daily target ring', 'Food picker', ...(many(c, 'macros').length ? ['Protein, carbs and fat'] : []), 'Week chart'],
  build: (c) => {
    const goal = one(c, 'goal');
    const adders = many(c, 'add').filter((x) => x !== 'snap') as ('common' | 'search' | 'type')[];
    return {
      kind: 'tracker',
      noun: 'Calories',
      unit: 'kcal',
      money: false,
      agg: 'sum',
      period: 'day',
      target: goal === 'see' ? null : numOf(c, 'target', 2000),
      dir: goal === 'see' ? 'none' : goal === 'gain' ? 'over' : 'under',
      dp: 0,
      quick: [],
      cats: [],
      note: false,
      photo: many(c, 'add').includes('snap'),
      food: { macros: many(c, 'macros') as ('p' | 'c' | 'f')[], adders: adders.length ? adders : ['type'], meals: one(c, 'meals') === 'yes' },
      mo: moOf(c),
    };
  },
};

const water: Def = {
  id: 'water',
  areas: ['food'],
  label: 'Water tracker',
  emoji: '💧',
  eg: 'One tap per glass',
  like: 'Like WaterMinder',
  next: 'habits',
  emojis: ['💧', '🚰', '🥤', '🌊', '🫗', '🧊', '🐳', '☔', '🍋', '🫧', '💙', '🎯'],
  names: () => ['Water', 'Hydrate', 'Drink up', 'H2O'],
  steps: [
    {
      id: 'target',
      ch: 'setup',
      q: 'How much a day?',
      type: 'one',
      line: 'Daily target',
      opts: [
        { id: '1500', label: '1.5 litres' },
        { id: '2000', label: '2 litres', eg: 'A common aim' },
        { id: '2500', label: '2.5 litres' },
        { id: '3000', label: '3 litres' },
      ],
      other: { label: 'Another amount', title: 'Daily target', kind: 'number', unit: 'ml', min: 500, max: 6000, hint: 'In millilitres. 2,000 is 2 litres.' },
    },
    {
      id: 'sizes',
      ch: 'setup',
      q: 'What do you drink from?',
      sub: 'These become one-tap buttons. Pick up to three.',
      type: 'many',
      max: 3,
      line: 'Buttons',
      opts: [
        { id: '200', emoji: '🥛', label: 'A glass', eg: '200 ml' },
        { id: '330', emoji: '🥫', label: 'A can', eg: '330 ml' },
        { id: '500', emoji: '🧴', label: 'A small bottle', eg: '500 ml' },
        { id: '750', emoji: '🍶', label: 'A big bottle', eg: '750 ml' },
        { id: '1000', emoji: '🫙', label: 'A litre bottle', eg: '1,000 ml' },
      ],
    },
    KEEP,
  ],
  parts: () => ['Daily target ring', 'One-tap buttons', 'Week chart'],
  build: (c) => ({
    kind: 'tracker',
    noun: 'Water',
    unit: 'ml',
    money: false,
    agg: 'sum',
    period: 'day',
    target: numOf(c, 'target', 2000),
    dir: 'over',
    dp: 0,
    quick: many(c, 'sizes').map(Number).filter((n) => n > 0).sort((a, b) => a - b).slice(0, 3),
    cats: [],
    note: false,
    photo: false,
    food: null,
    mo: moOf(c),
  }),
};

const weight: Def = {
  id: 'weight',
  areas: ['food', 'fitness'],
  label: 'Weight log',
  emoji: '⚖️',
  eg: 'Weigh in and watch the trend',
  like: 'Like Happy Scale',
  next: 'calories',
  emojis: ['⚖️', '📉', '📈', '💪', '🎯', '🏃', '🧘', '🔥', '🥇', '🌱', '⭐', '🦾'],
  names: () => ['Weight', 'Weigh-in', 'The scale', 'Trend'],
  steps: [
    {
      id: 'unit',
      ch: 'setup',
      q: 'Kilos or pounds?',
      type: 'one',
      line: 'Measured in',
      opts: [
        { id: 'kg', label: 'Kilograms' },
        { id: 'lb', label: 'Pounds' },
      ],
    },
    {
      id: 'aim',
      ch: 'setup',
      q: 'Which way are you heading?',
      type: 'one',
      line: 'Heading',
      opts: [
        { id: 'down', emoji: '📉', label: 'Down' },
        { id: 'up', emoji: '📈', label: 'Up' },
        { id: 'see', emoji: '👀', label: 'Just tracking' },
      ],
    },
    {
      id: 'often',
      ch: 'setup',
      q: 'How often will you weigh in?',
      type: 'one',
      line: 'Weigh in',
      opts: [
        { id: 'day', emoji: '📅', label: 'Every day', eg: 'Daily numbers jump about. Watch the trend' },
        { id: 'week', emoji: '🗓️', label: 'Once a week', eg: 'Same day, same time' },
      ],
    },
    { ...KEEP, when: (c) => one(c, 'often') === 'day' },
  ],
  parts: () => ['Latest weigh-in', 'Trend line', 'Change since you started'],
  build: (c) => ({
    kind: 'tracker',
    noun: 'Weight',
    unit: one(c, 'unit') === 'lb' ? 'lb' : 'kg',
    money: false,
    agg: 'latest',
    period: one(c, 'often') === 'week' ? 'week' : 'day',
    target: null,
    dir: one(c, 'aim') === 'down' ? 'under' : one(c, 'aim') === 'up' ? 'over' : 'none',
    dp: 1,
    quick: [],
    cats: [],
    note: false,
    photo: false,
    food: null,
    mo: one(c, 'often') === 'day' ? moOf(c) : 'plain',
  }),
};

const SPEND_CATS: Opt[] = [
  { id: 'Food and drink', emoji: '🍔', label: 'Food and drink' },
  { id: 'Going out', emoji: '🎟️', label: 'Going out' },
  { id: 'Transport', emoji: '🚆', label: 'Transport' },
  { id: 'Shopping', emoji: '🛍️', label: 'Shopping' },
  { id: 'Subscriptions', emoji: '🔁', label: 'Subscriptions' },
  { id: 'Bills', emoji: '🧾', label: 'Bills' },
  { id: 'Gifts', emoji: '🎁', label: 'Gifts' },
  { id: 'Other', emoji: '📦', label: 'Other' },
];

const spend: Def = {
  id: 'spend',
  areas: ['money'],
  label: 'Spending tracker',
  emoji: '💸',
  eg: 'Log it in two taps, stay under budget',
  like: 'Like Monzo’s budget',
  next: 'todo',
  emojis: ['💸', '💷', '🧾', '🛍️', '🏦', '🐖', '📊', '🎯', '💳', '🪙', '🔒', '⭐'],
  names: () => ['Spending', 'Budget', 'Where it goes', 'Money out'],
  steps: [
    { id: 'cur', ch: 'setup', q: 'Which money?', type: 'one', line: 'Money', opts: MONEY },
    {
      id: 'period',
      ch: 'setup',
      q: 'Budget by the week or the month?',
      type: 'one',
      line: 'Budget runs',
      opts: [
        { id: 'week', emoji: '🗓️', label: 'By the week' },
        { id: 'month', emoji: '📆', label: 'By the month' },
      ],
    },
    {
      id: 'target',
      ch: 'setup',
      q: (c) => `How much a ${one(c, 'period') === 'month' ? 'month' : 'week'}?`,
      type: 'one',
      line: 'Budget',
      opts: (c) => {
        const cur = one(c, 'cur') || '£';
        const list = one(c, 'period') === 'month' ? [100, 200, 300, 500, 800] : [30, 50, 75, 100, 150];
        return [...list.map((n) => ({ id: String(n), label: `${cur}${n}` })), { id: 'none', label: 'No limit, just track' }];
      },
      other: { label: 'Another amount', title: 'Budget', kind: 'number', unitFirst: true, min: 1, max: 100000 },
    },
    {
      id: 'cats',
      ch: 'setup',
      q: 'What do you spend on?',
      sub: 'These become one-tap labels.',
      type: 'many',
      line: 'Labels',
      opts: SPEND_CATS,
    },
  ],
  parts: (c) => [one(c, 'target') === 'none' ? 'Running total' : 'Budget ring', 'One-tap labels', 'Chart by ' + (one(c, 'period') === 'month' ? 'month' : 'week')],
  build: (c) => ({
    kind: 'tracker',
    noun: 'Spending',
    unit: one(c, 'cur') || '£',
    money: true,
    agg: 'sum',
    period: one(c, 'period') === 'month' ? 'month' : 'week',
    target: one(c, 'target') === 'none' ? null : numOf(c, 'target', 100),
    dir: one(c, 'target') === 'none' ? 'none' : 'under',
    dp: 2,
    quick: [],
    cats: many(c, 'cats').slice(0, 12),
    note: true,
    photo: false,
    food: null,
    mo: 'plain',
  }),
};

const runs: Def = {
  id: 'runs',
  areas: ['fitness'],
  label: 'Running log',
  emoji: '🏃',
  eg: 'Distance each week towards a goal',
  like: 'Like Strava’s weekly goal',
  next: 'habits',
  emojis: ['🏃', '👟', '🏅', '⚡', '🛣️', '⛰️', '🔥', '🎯', '🌄', '💨', '🥇', '🫀'],
  names: () => ['Runs', 'Running', 'Miles', 'On the road'],
  steps: [
    {
      id: 'unit',
      ch: 'setup',
      q: 'Kilometres or miles?',
      type: 'one',
      line: 'Measured in',
      opts: [
        { id: 'km', label: 'Kilometres' },
        { id: 'mi', label: 'Miles' },
      ],
    },
    {
      id: 'target',
      ch: 'setup',
      q: 'A weekly goal?',
      type: 'one',
      line: 'Weekly goal',
      opts: (c) => [...[10, 15, 20, 30, 40].map((n) => ({ id: String(n), label: `${n} ${one(c, 'unit') || 'km'} a week` })), { id: 'none', label: 'No goal, just log' }],
      other: { label: 'Another number', title: 'Weekly goal', kind: 'number', min: 1, max: 500 },
    },
  ],
  parts: () => ['Weekly total', 'Run log', 'Chart by week'],
  build: (c) => ({
    kind: 'tracker',
    noun: 'Running',
    unit: one(c, 'unit') === 'mi' ? 'mi' : 'km',
    money: false,
    agg: 'sum',
    period: 'week',
    target: one(c, 'target') === 'none' ? null : numOf(c, 'target', 20),
    dir: one(c, 'target') === 'none' ? 'none' : 'over',
    dp: 1,
    quick: [],
    cats: [],
    note: true,
    photo: false,
    food: null,
    mo: 'plain',
  }),
};

/** The fallback that can track almost anything. Reached from "Something else". */
const custom: Def = {
  id: 'custom',
  areas: [],
  label: 'Your own tracker',
  emoji: '🧩',
  eg: 'Track anything',
  emojis: ['🧩', '⭐', '📌', '🎯', '📈', '🗒️', '🔢', '🏆', '💡', '🎧', '⛳', '🏋️'],
  names: (c) => {
    const w = typed(c, 'thing') || 'My tracker';
    return [w, `${w} log`, `My ${w.toLowerCase()}`].map((s) => s.slice(0, 28));
  },
  steps: [
    {
      id: 'what',
      ch: 'setup',
      q: 'What do you record each time?',
      sub: (c) => (typed(c, 'thing') ? `For “${typed(c, 'thing')}”.` : ''),
      type: 'one',
      line: 'Each entry is',
      opts: [
        { id: 'num', emoji: '🔢', label: 'A number', eg: 'A score, a weight, a distance' },
        { id: 'money', emoji: '💷', label: 'Money', eg: 'An amount spent or earned' },
        { id: 'tick', emoji: '✔️', label: 'Just that I did it', eg: 'Counts the times' },
        { id: 'rate', emoji: '⭐', label: 'A rating out of 5', eg: 'Sleep, a round, a day' },
        { id: 'note', emoji: '📝', label: 'A note', eg: 'A line of text with the date' },
      ],
    },
    {
      id: 'unit',
      ch: 'setup',
      when: (c) => one(c, 'what') === 'num',
      q: 'Measured in?',
      type: 'one',
      line: 'Measured in',
      opts: ['kg', 'km', 'minutes', 'hours', 'reps', 'points', 'pages'].map((u) => ({ id: u, label: u })).concat([{ id: 'none', label: 'No unit' }]),
      other: { label: 'Something else', title: 'Measured in', kind: 'text', ph: 'Up to 8 letters', maxLength: 8 },
    },
    { id: 'cur', ch: 'setup', when: (c) => one(c, 'what') === 'money', q: 'Which money?', type: 'one', line: 'Money', opts: MONEY },
    {
      id: 'goal',
      ch: 'setup',
      when: (c) => ['num', 'money', 'tick'].includes(one(c, 'what')),
      q: 'Do you want a target?',
      type: 'one',
      line: 'Target',
      opts: [
        { id: 'day', emoji: '📅', label: 'A daily total' },
        { id: 'week', emoji: '🗓️', label: 'A weekly total' },
        { id: 'month', emoji: '📆', label: 'A monthly total' },
        { id: 'none', emoji: '➖', label: 'No target' },
      ],
    },
    {
      id: 'amount',
      ch: 'setup',
      when: (c) => ['day', 'week', 'month'].includes(one(c, 'goal')),
      q: (c) => `How much a ${one(c, 'goal')}?`,
      type: 'one',
      line: 'Target amount',
      opts: [5, 10, 20, 50, 100].map((n) => ({ id: String(n), label: String(n) })),
      other: { label: 'Another number', title: 'Target', kind: 'number', min: 1, max: 1000000, dp: 1 },
    },
    {
      id: 'better',
      ch: 'setup',
      when: (c) => ['day', 'week', 'month'].includes(one(c, 'goal')),
      q: 'Which way is good?',
      type: 'one',
      line: 'Good is',
      opts: [
        { id: 'over', emoji: '⬆️', label: 'Reaching the target' },
        { id: 'under', emoji: '⬇️', label: 'Staying under it' },
      ],
    },
    {
      id: 'extras',
      ch: 'setup',
      when: (c) => one(c, 'what') !== 'note',
      q: 'Add anything each time?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each entry also has',
      opts: [
        { id: 'note', emoji: '📝', label: 'A short note' },
        { id: 'photo', emoji: '📸', label: 'A photo' },
      ],
    },
  ],
  parts: (c) => [typed(c, 'thing') || 'Your tracker', ['day', 'week', 'month'].includes(one(c, 'goal')) ? 'Target ring' : 'Running log', 'Chart'],
  build: (c) => {
    const what = one(c, 'what');
    const goal = one(c, 'goal');
    const hasGoal = ['day', 'week', 'month'].includes(goal);
    const unit = what === 'money' ? one(c, 'cur') || '£' : what === 'rate' ? '/5' : what === 'num' ? (one(c, 'unit') === 'other' ? typed(c, 'unit').slice(0, 8) : one(c, 'unit') === 'none' ? '' : one(c, 'unit')) : '';
    return {
      kind: 'tracker',
      noun: (typed(c, 'thing') || 'Entries').slice(0, 30),
      unit,
      money: what === 'money',
      agg: what === 'tick' || what === 'note' ? 'count' : what === 'rate' ? 'latest' : hasGoal || what === 'money' ? 'sum' : 'latest',
      period: hasGoal ? (goal as 'day' | 'week' | 'month') : 'day',
      target: hasGoal ? numOf(c, 'amount', 10) : null,
      dir: hasGoal ? (one(c, 'better') === 'under' ? 'under' : 'over') : 'none',
      dp: what === 'money' ? 2 : what === 'num' ? 1 : 0,
      quick: [],
      cats: [],
      note: what === 'note' || many(c, 'extras').includes('note'),
      photo: many(c, 'extras').includes('photo'),
      food: null,
      mo: 'plain',
    };
  },
};

const HABIT_SETS: Record<string, Opt[]> = {
  morning: [
    { id: 'Make the bed', emoji: '🛏️', label: 'Make the bed' },
    { id: 'Glass of water', emoji: '💧', label: 'Glass of water' },
    { id: 'Stretch for 5 min', emoji: '🧘', label: 'Stretch for 5 min' },
    { id: 'No phone for 30 min', emoji: '📵', label: 'No phone for 30 min' },
    { id: 'Cold shower', emoji: '🚿', label: 'Cold shower' },
    { id: 'Read 10 pages', emoji: '📖', label: 'Read 10 pages' },
    { id: 'Plan the day', emoji: '🗒️', label: 'Plan the day' },
    { id: 'Walk outside', emoji: '🚶', label: 'Walk outside' },
  ],
  health: [
    { id: '2 litres of water', emoji: '💧', label: '2 litres of water' },
    { id: '8 hours of sleep', emoji: '😴', label: '8 hours of sleep' },
    { id: '10,000 steps', emoji: '👟', label: '10,000 steps' },
    { id: 'Work out', emoji: '🏋️', label: 'Work out' },
    { id: 'Fruit and veg', emoji: '🥦', label: 'Fruit and veg' },
    { id: 'No fizzy drinks', emoji: '🥤', label: 'No fizzy drinks' },
    { id: 'Take vitamins', emoji: '💊', label: 'Take vitamins' },
    { id: 'Stretch', emoji: '🧘', label: 'Stretch' },
  ],
  study: [
    { id: '25 min of focus', emoji: '⏳', label: '25 min of focus' },
    { id: 'Flashcards', emoji: '🃏', label: 'Flashcards' },
    { id: 'A past paper question', emoji: '📝', label: 'A past paper question' },
    { id: 'Read through notes', emoji: '📒', label: 'Read through notes' },
    { id: 'Phone out of the room', emoji: '📵', label: 'Phone out of the room' },
    { id: 'Language practice', emoji: '🗣️', label: 'Language practice' },
    { id: 'Tidy the desk', emoji: '🧹', label: 'Tidy the desk' },
    { id: 'Plan tomorrow', emoji: '🗓️', label: 'Plan tomorrow' },
  ],
  mind: [
    { id: 'Meditate for 5 min', emoji: '🧘', label: 'Meditate for 5 min' },
    { id: 'Write in a journal', emoji: '📓', label: 'Write in a journal' },
    { id: 'No socials before noon', emoji: '📵', label: 'No socials before noon' },
    { id: 'Read', emoji: '📖', label: 'Read' },
    { id: 'Call someone', emoji: '📞', label: 'Call someone' },
    { id: 'A gratitude note', emoji: '🙏', label: 'A gratitude note' },
    { id: 'Time outside', emoji: '🌳', label: 'Time outside' },
    { id: 'Screens off by 11', emoji: '🌙', label: 'Screens off by 11' },
  ],
  work: [
    { id: 'An hour of deep work', emoji: '🎯', label: 'An hour of deep work' },
    { id: 'Check my spending', emoji: '💷', label: 'Check my spending' },
    { id: 'Clear the inbox', emoji: '📥', label: 'Clear the inbox' },
    { id: 'Learn for 20 min', emoji: '🧠', label: 'Learn for 20 min' },
    { id: 'Message someone new', emoji: '🤝', label: 'Message someone new' },
    { id: 'Post something', emoji: '📣', label: 'Post something' },
    { id: 'Plan the day', emoji: '🗒️', label: 'Plan the day' },
    { id: 'Review my goals', emoji: '🧭', label: 'Review my goals' },
  ],
};

const habits: Def = {
  id: 'habits',
  areas: ['habits'],
  label: 'Habit tracker',
  emoji: '✅',
  eg: 'Tap a circle each day',
  like: 'Like Streaks',
  next: 'todo',
  emojis: ['✅', '🔥', '🌱', '⭐', '🧘', '💪', '🌅', '🎯', '🧠', '🌙', '🏆', '🦾'],
  names: (c) => (one(c, 'set') === 'morning' ? ['Morning', 'Rise', 'Daily habits', 'Routine'] : ['Habits', 'Daily', 'Routine', 'Every day']),
  steps: [
    {
      id: 'set',
      ch: 'setup',
      q: 'What kind of habits?',
      type: 'one',
      line: 'Kind',
      opts: [
        { id: 'morning', emoji: '🌅', label: 'A morning routine', eg: 'Water, stretch, plan the day' },
        { id: 'health', emoji: '💪', label: 'Health', eg: 'Sleep, steps, workouts' },
        { id: 'study', emoji: '📚', label: 'Study', eg: 'Focus, flashcards, past papers' },
        { id: 'mind', emoji: '🧘', label: 'Mind', eg: 'Journal, read, less phone' },
        { id: 'work', emoji: '💼', label: 'Work and money', eg: 'Deep work, outreach, spending' },
      ],
    },
    {
      id: 'pick',
      ch: 'setup',
      q: 'Which ones?',
      sub: 'Start small. Two or three stick better than eight.',
      type: 'many',
      max: 8,
      line: 'Habits',
      opts: (c) => HABIT_SETS[one(c, 'set')] || HABIT_SETS.health,
      other: { label: 'Add my own', title: 'Your habit', kind: 'text', ph: 'For example: Practise guitar', maxLength: 40 },
    },
    {
      id: 'days',
      ch: 'setup',
      q: 'Which days?',
      type: 'one',
      line: 'Days',
      opts: [
        { id: 'daily', emoji: '📅', label: 'Every day' },
        { id: 'weekdays', emoji: '💼', label: 'Weekdays only', eg: 'Weekends off, no streak lost' },
      ],
    },
    KEEP,
    NUDGE,
  ],
  parts: (c) => [`${many(c, 'pick').length || 1} daily circles`, 'This week at a glance', ...(one(c, 'nudge') !== 'none' ? ['Your nudge'] : [])],
  build: (c) => {
    const set = HABIT_SETS[one(c, 'set')] || HABIT_SETS.health;
    const picked = many(c, 'pick');
    const list = picked
      .map((id) => (id === 'other' ? { name: typed(c, 'pick'), emoji: '⭐' } : { name: id, emoji: set.find((o) => o.id === id)?.emoji || '⭐' }))
      .filter((h) => h.name)
      .slice(0, 12)
      .map((h) => ({ id: 'h' + hash(h.name).toString(36), name: h.name.slice(0, 40), emoji: h.emoji }))
      .filter((h, i, all) => all.findIndex((x) => x.id === h.id) === i);
    return {
      kind: 'habits',
      habits: list.length ? list : [{ id: 'h0', name: 'My habit', emoji: '⭐' }],
      days: one(c, 'days') === 'weekdays' ? 'weekdays' : 'daily',
      mo: moOf(c),
      nudge: (one(c, 'nudge') || 'none') as 'am' | 'noon' | 'pm' | 'none',
    };
  },
};

const SUBJECTS: Record<string, Opt[]> = {
  lang: ['French', 'Spanish', 'German', 'Italian'].map((s) => ({ id: s, label: s })),
  sci: ['Biology', 'Chemistry', 'Physics'].map((s) => ({ id: s, label: s })),
  hum: ['Economics', 'History', 'Geography', 'Psychology'].map((s) => ({ id: s, label: s })),
};
const cardSubject = (c: Ctx): string => {
  const s = one(c, 'subject');
  if (s === 'other') return typed(c, 'subject') || 'My cards';
  if (s === 'work') return typed(c, 'which') || 'Work';
  const w = one(c, 'which');
  return (w === 'other' ? typed(c, 'which') : w) || 'My cards';
};

const cards: Def = {
  id: 'cards',
  areas: ['study'],
  label: 'Flashcards',
  emoji: '🃏',
  eg: 'Flip, swipe, remember',
  like: 'Like Quizlet',
  next: 'countdown',
  emojis: ['🃏', '🧠', '📚', '🎓', '✏️', '🔬', '🌍', '💬', '🧪', '📐', '⭐', '🏆'],
  names: (c) => {
    const s = cardSubject(c);
    return [s, `${s} cards`, 'Flashcards', 'Revise'].map((n) => n.slice(0, 28));
  },
  steps: [
    {
      id: 'subject',
      ch: 'setup',
      q: 'What are you learning?',
      type: 'one',
      line: 'Learning',
      opts: [
        { id: 'lang', emoji: '💬', label: 'A language', eg: 'French, Spanish, German' },
        { id: 'sci', emoji: '🔬', label: 'Science', eg: 'Biology, chemistry, physics' },
        { id: 'hum', emoji: '🌍', label: 'Humanities', eg: 'Economics, history, geography' },
      ],
      other: { label: 'Something else', title: 'What are you learning?', kind: 'text', ph: 'For example: Driving theory', maxLength: 30 },
    },
    {
      id: 'which',
      ch: 'setup',
      when: (c) => !!SUBJECTS[one(c, 'subject')],
      q: (c) => (one(c, 'subject') === 'lang' ? 'Which language?' : 'Which subject?'),
      type: 'one',
      line: 'Subject',
      opts: (c) => SUBJECTS[one(c, 'subject')] || [],
      other: { label: 'Another one', title: 'Which one?', kind: 'text', ph: 'Type it', maxLength: 30 },
    },
    {
      id: 'deck',
      ch: 'setup',
      when: (c) => decksFor(cardSubject(c)).length > 0,
      q: 'Start with a ready-made deck?',
      type: 'one',
      line: 'First deck',
      opts: (c) => [
        ...decksFor(cardSubject(c)).map((d) => ({ id: d.id, emoji: '📦', label: d.name, eg: `${d.cards.length} cards, ready now` })),
        { id: 'empty', emoji: '🫙', label: 'Start empty', eg: 'Add your own or paste a list' },
      ],
    },
    {
      id: 'modes',
      ch: 'setup',
      q: 'How do you want to study?',
      sub: 'Pick one or both.',
      type: 'many',
      line: 'Study by',
      opts: [
        { id: 'flip', emoji: '🔄', label: 'Flipping cards', eg: 'Swipe right if you knew it' },
        { id: 'choice', emoji: '🔘', label: 'Multiple choice', eg: 'Pick the answer from four' },
      ],
    },
    {
      id: 'pace',
      ch: 'setup',
      q: 'How many new cards a day?',
      type: 'one',
      line: 'New cards a day',
      opts: [
        { id: '5', label: '5 a day', eg: 'Gentle' },
        { id: '10', label: '10 a day', eg: 'Steady' },
        { id: '15', label: '15 a day', eg: 'Keen' },
        { id: '20', label: '20 a day', eg: 'Cramming' },
      ],
    },
    KEEP,
  ],
  parts: (c) => [one(c, 'deck') && one(c, 'deck') !== 'empty' ? 'Your first deck' : 'An empty deck', 'Cards that come back before you forget', ...many(c, 'modes').map((m) => (m === 'flip' ? 'Flip mode' : 'Multiple choice'))],
  build: (c) => ({
    kind: 'cards',
    subject: cardSubject(c).slice(0, 30),
    modes: (many(c, 'modes').length ? many(c, 'modes') : ['flip']) as ('flip' | 'choice')[],
    pace: numOf(c, 'pace', 10),
    mo: moOf(c),
  }),
  seed: (c) => {
    const today = dayKey();
    const d = decksFor(cardSubject(c)).find((x) => x.id === one(c, 'deck'));
    const deck = d
      ? { id: uid(), name: d.name, cards: d.cards.map(([f, b]) => ({ id: uid(), f, b, box: 0, due: today, seen: false })) }
      : { id: uid(), name: cardSubject(c).slice(0, 30), cards: [] };
    return { decks: [deck], log: {} };
  },
};

const CITIES: [string, number, number][] = [
  ['London', 51.5074, -0.1278],
  ['Manchester', 53.4808, -2.2426],
  ['Birmingham', 52.4862, -1.8904],
  ['Leeds', 53.8008, -1.5491],
  ['Glasgow', 55.8642, -4.2518],
  ['Edinburgh', 55.9533, -3.1883],
  ['Bristol', 51.4545, -2.5879],
  ['Liverpool', 53.4084, -2.9916],
];
export const LEAGUES: Opt[] = [
  { id: 'eng.1', label: 'Premier League' },
  { id: 'eng.2', label: 'Championship' },
  { id: 'esp.1', label: 'La Liga' },
  { id: 'ita.1', label: 'Serie A' },
  { id: 'ger.1', label: 'Bundesliga' },
  { id: 'uefa.champions', label: 'Champions League' },
];

const brief: Def = {
  id: 'brief',
  areas: ['news'],
  label: 'Daily brief',
  emoji: '🗞️',
  eg: 'Live news on what you follow, in a minute',
  like: 'Like a morning newsletter',
  next: 'habits',
  emojis: ['🗞️', '☕', '🌅', '📡', '⚡', '🌍', '📰', '🔔', '🧭', '☀️', '📻', '👀'],
  names: () => ['Brief', 'Morning brief', 'Today', 'The rundown'],
  steps: [
    {
      id: 'sections',
      ch: 'setup',
      q: 'What should be in it?',
      sub: 'Pick as many as you like.',
      type: 'many',
      line: 'Covers',
      opts: [
        { id: 'weather', emoji: '🌦️', label: 'Weather', eg: 'Today and tomorrow where you are' },
        { id: 'news', emoji: '🌍', label: 'Top headlines', eg: 'The big stories right now' },
        { id: 'tech', emoji: '💻', label: 'Tech', eg: 'What people in tech are reading' },
        { id: 'football', emoji: '⚽', label: 'Football', eg: 'Results and fixtures' },
        { id: 'markets', emoji: '📈', label: 'Markets', eg: 'Bitcoin, the pound' },
        { id: 'onthisday', emoji: '📜', label: 'On this day', eg: 'What happened on this date' },
      ],
    },
    {
      id: 'city',
      ch: 'setup',
      when: (c) => many(c, 'sections').includes('weather'),
      q: 'Weather for where?',
      type: 'one',
      line: 'Weather for',
      opts: CITIES.map(([n]) => ({ id: n, label: n })),
      other: { label: 'Somewhere else', title: 'Which town or city?', kind: 'text', ph: 'For example: Windsor', maxLength: 40 },
    },
    {
      id: 'league',
      ch: 'setup',
      when: (c) => many(c, 'sections').includes('football'),
      q: 'Which league?',
      type: 'one',
      line: 'League',
      opts: LEAGUES,
    },
    {
      id: 'coins',
      ch: 'setup',
      when: (c) => many(c, 'sections').includes('markets'),
      q: 'Which prices?',
      type: 'many',
      line: 'Prices',
      opts: [
        { id: 'bitcoin', emoji: '₿', label: 'Bitcoin' },
        { id: 'ethereum', emoji: '♦️', label: 'Ethereum' },
        { id: 'solana', emoji: '🟣', label: 'Solana' },
        { id: 'usd', emoji: '💵', label: 'Pound to dollar' },
        { id: 'eur', emoji: '💶', label: 'Pound to euro' },
      ],
    },
    {
      id: 'count',
      ch: 'setup',
      q: 'How long should it take?',
      type: 'one',
      line: 'Length',
      opts: [
        { id: '3', emoji: '⚡', label: 'About a minute', eg: 'Three things per topic' },
        { id: '5', emoji: '☕', label: 'A few minutes', eg: 'Five per topic' },
        { id: '8', emoji: '📖', label: 'A proper read', eg: 'Eight per topic' },
      ],
    },
    {
      id: 'style',
      ch: 'setup',
      q: 'How do you want to go through it?',
      type: 'one',
      line: 'Shown as',
      opts: [
        { id: 'stories', emoji: '👆', label: 'One at a time', eg: 'Tap through, like stories' },
        { id: 'page', emoji: '📰', label: 'All on a page', eg: 'Scan the lot, like a front page' },
      ],
    },
    { ...NUDGE, q: 'When do you want it?' },
  ],
  parts: (c) => [...many(c, 'sections').map((s) => ({ weather: 'Live weather', news: 'Live headlines', tech: 'Live tech news', football: 'Results and fixtures', markets: 'Live prices', onthisday: 'On this day' })[s] || s), 'Fresh every time you open it'],
  build: (c) => {
    const cityId = one(c, 'city');
    const known = CITIES.find(([n]) => n === cityId);
    const city = !many(c, 'sections').includes('weather') ? null : known ? { name: known[0], lat: known[1], lon: known[2] } : { name: (typed(c, 'city') || 'London').slice(0, 40), lat: 0, lon: 0 };
    return {
      kind: 'brief',
      sections: many(c, 'sections') as ('weather' | 'news' | 'tech' | 'football' | 'markets' | 'onthisday')[],
      city,
      league: many(c, 'sections').includes('football') ? one(c, 'league') || 'eng.1' : null,
      coins: many(c, 'sections').includes('markets') ? many(c, 'coins') : [],
      count: numOf(c, 'count', 3),
      style: one(c, 'style') === 'page' ? 'page' : 'stories',
      nudge: (one(c, 'nudge') || 'none') as 'am' | 'noon' | 'pm' | 'none',
    };
  },
};

const todo: Def = {
  id: 'todo',
  areas: ['plans', 'work'],
  label: 'To-do list',
  emoji: '☑️',
  eg: 'Today first, the rest out of the way',
  like: 'Like Things',
  next: 'habits',
  emojis: ['☑️', '📋', '🎯', '⚡', '📌', '🗒️', '🚀', '⭐', '🧠', '🔨', '🏁', '🌟'],
  names: () => ['To do', 'Today', 'Tasks', 'The list'],
  steps: [
    {
      id: 'groups',
      ch: 'setup',
      q: 'How should it sort things?',
      type: 'one',
      line: 'Sorted',
      opts: [
        { id: 'when', emoji: '📅', label: 'Today, soon, later', eg: 'What matters now floats up' },
        { id: 'one', emoji: '📝', label: 'One simple list' },
      ],
    },
  ],
  parts: (c) => [one(c, 'groups') === 'when' ? 'Today, soon and later' : 'One list', 'Done items tucked away'],
  build: (c) => ({ kind: 'tasks', groups: one(c, 'groups') === 'one' ? 'one' : 'when', deadline: null, open: 'list' }),
};

const COUNT_WHAT: Opt[] = [
  { id: 'exam', emoji: '📝', label: 'An exam' },
  { id: 'deadline', emoji: '📮', label: 'A deadline', eg: 'An application, a hand-in' },
  { id: 'trip', emoji: '✈️', label: 'A trip' },
  { id: 'event', emoji: '🎉', label: 'An event', eg: 'A birthday, a match, a gig' },
];
const countLabel = (c: Ctx): string => {
  const w = one(c, 'what');
  if (w === 'other') return typed(c, 'what') || 'The day';
  return { exam: 'The exam', deadline: 'The deadline', trip: 'The trip', event: 'The event' }[w] || 'The day';
};

const countdown: Def = {
  id: 'countdown',
  areas: ['plans', 'study'],
  label: 'Countdown with steps',
  emoji: '⏳',
  eg: 'Days to go, and what to do before then',
  next: 'habits',
  emojis: ['⏳', '🎯', '📝', '✈️', '🎉', '🏁', '🚀', '📮', '🎓', '⛰️', '🗓️', '🔥'],
  names: (c) => {
    const w = one(c, 'what');
    const base = w === 'other' ? typed(c, 'what') : pickLabel(COUNT_WHAT, w).replace(/^An? /, '');
    const b = (base || 'Countdown').slice(0, 20);
    return [b[0].toUpperCase() + b.slice(1), 'Countdown', 'Days to go'].map((n) => n.slice(0, 28));
  },
  steps: [
    {
      id: 'what',
      ch: 'setup',
      q: 'What are you counting down to?',
      type: 'one',
      line: 'Counting down to',
      opts: COUNT_WHAT,
      other: { label: 'Something else', title: 'What is it?', kind: 'text', ph: 'For example: Driving test', maxLength: 40 },
    },
    {
      id: 'when',
      ch: 'setup',
      q: 'When is it?',
      type: 'one',
      line: 'When',
      opts: [
        { id: '7', label: 'In a week' },
        { id: '14', label: 'In two weeks' },
        { id: '30', label: 'In a month' },
        { id: '90', label: 'In three months' },
      ],
      other: { label: 'Pick the date', title: 'When is it?', kind: 'date' },
    },
    {
      id: 'steps',
      ch: 'setup',
      q: 'Break it into steps?',
      type: 'one',
      line: 'Opens on',
      opts: [
        { id: 'yes', emoji: '🪜', label: 'Yes, a checklist to get there' },
        { id: 'no', emoji: '⏳', label: 'No, just the countdown' },
      ],
    },
  ],
  parts: (c) => ['Days-to-go counter', ...(one(c, 'steps') === 'yes' ? ['Your checklist'] : [])],
  build: (c) => {
    const w = one(c, 'when');
    const typedDay = typed(c, 'when');
    const day = w === 'other' && /^\d{4}-\d{2}-\d{2}$/.test(typedDay) ? typedDay : addDays(dayKey(), numOf(c, 'when', 30));
    return { kind: 'tasks', groups: 'one', deadline: { label: countLabel(c).slice(0, 40), day }, open: one(c, 'steps') === 'yes' ? 'list' : 'count' };
  },
};

/* ---------- logs: tools made of blocks ----------
   Each of these writes a `log` recipe: fields for what is recorded each time, and views
   for what it shows. A new kind of log is a new recipe, not new screen code. */
type LField = LogCfg['fields'][number];
type LView = LogCfg['views'][number];
const nudgeOf = (c: Ctx) => (one(c, 'nudge') || 'none') as 'am' | 'noon' | 'pm' | 'none';
const has = (c: Ctx, step: string, id: string): boolean => many(c, step).includes(id);
const NOTE: LField = { t: 'text', id: 'note', label: 'Anything to add?', ph: 'A few words', skip: true };

const sleep: Def = {
  id: 'sleep',
  areas: ['habits', 'food'],
  label: 'Sleep log',
  emoji: '😴',
  eg: 'Hours a night, and what gets in the way',
  like: 'Like a sleep diary',
  next: 'habits',
  emojis: ['😴', '🌙', '🛏️', '💤', '⭐', '🦉', '☁️', '🌜', '🧸', '🕯️', '🌌', '⏰'],
  names: () => ['Sleep', 'Sleep log', 'Nights', 'Lights out'],
  steps: [
    {
      id: 'goal',
      ch: 'setup',
      q: 'How much sleep are you aiming for?',
      type: 'one',
      line: 'Aiming for',
      opts: [
        { id: '420', emoji: '🌙', label: '7 hours a night' },
        { id: '480', emoji: '😴', label: '8 hours a night', eg: 'What most adults need' },
        { id: '540', emoji: '🛌', label: '9 hours a night', eg: 'What most teenagers need' },
        { id: 'none', emoji: '➖', label: 'No target' },
      ],
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note anything else each morning?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each night also has',
      opts: [
        { id: 'rested', emoji: '🔋', label: 'How rested you feel', eg: 'A tap from 1 to 5' },
        { id: 'why', emoji: '📵', label: 'What got in the way', eg: 'Phone, stress, noise' },
        { id: 'note', emoji: '📝', label: 'A few words' },
      ],
    },
    KEEP,
    NUDGE,
  ],
  parts: (c) => ['Sleep log', one(c, 'goal') !== 'none' ? 'Target ring' : 'Weekly average', has(c, 'extras', 'why') ? 'What gets in the way' : 'Hours each night'],
  build: (c) => {
    const goal = parseInt(one(c, 'goal'), 10);
    const fields: LField[] = [{ t: 'mins', id: 'slept', label: 'How long did you sleep?', quick: [360, 420, 480, 540], skip: false }];
    if (has(c, 'extras', 'rested')) fields.push({ t: 'rate', id: 'rested', label: 'How rested do you feel?', max: 5, low: 'shattered', high: 'fresh', skip: false });
    if (has(c, 'extras', 'why')) fields.push({ t: 'pick', id: 'why', label: 'What got in the way?', opts: ['Nothing', 'My phone', 'Stress', 'Noise', 'Late night', 'Caffeine'], more: true, skip: true });
    if (has(c, 'extras', 'note')) fields.push(NOTE);
    const views: LView[] = [
      Number.isFinite(goal)
        ? { v: 'ring', label: 'A night, this week', calc: { fn: 'avg', f: 'slept' }, span: 'week', goal, dir: 'reach' }
        : { v: 'big', label: 'a night, on average this week', calc: { fn: 'avg', f: 'slept' }, span: 'week' },
      { v: 'tile', label: 'Last night', calc: { fn: 'last', f: 'slept' }, span: 'all' },
      has(c, 'extras', 'rested') ? { v: 'tile', label: 'Rested, this week', calc: { fn: 'avg', f: 'rested' }, span: 'week' } : { v: 'tile', label: 'Best night this month', calc: { fn: 'max', f: 'slept' }, span: 'month' },
      { v: 'tile', label: 'Nights logged this week', calc: { fn: 'count' }, span: 'week' },
      { v: 'trend', label: 'Hours each night', calc: { fn: 'sum', f: 'slept' }, by: 'day' },
    ];
    if (has(c, 'extras', 'why')) views.push({ v: 'top', label: 'What gets in the way', by: 'why', span: 'month' });
    views.push({ v: 'dots', label: 'Nights logged' });
    return { kind: 'log', noun: 'night', nouns: 'nights', add: 'Log last night', fields, views, mo: moOf(c), nudge: nudgeOf(c) };
  },
};

const gym: Def = {
  id: 'gym',
  areas: ['fitness'],
  label: 'Gym log',
  emoji: '🏋️',
  eg: 'Sessions, what you trained, how hard',
  like: 'Like a training diary',
  next: 'weight',
  emojis: ['🏋️', '💪', '🔥', '🥇', '⚡', '🦾', '🥊', '🧱', '🎯', '📈', '🦍', '🏃'],
  names: () => ['Gym', 'Training', 'Lifts', 'Gym log'],
  steps: [
    {
      id: 'split',
      ch: 'setup',
      q: 'What do you train?',
      sub: 'Pick at least two.',
      type: 'many',
      min: 2,
      max: 8,
      line: 'You train',
      opts: [
        { id: 'Chest', emoji: '🫀', label: 'Chest' },
        { id: 'Back', emoji: '🔙', label: 'Back' },
        { id: 'Legs', emoji: '🦵', label: 'Legs' },
        { id: 'Shoulders', emoji: '🤷', label: 'Shoulders' },
        { id: 'Arms', emoji: '💪', label: 'Arms' },
        { id: 'Core', emoji: '🧱', label: 'Core' },
        { id: 'Cardio', emoji: '🏃', label: 'Cardio' },
        { id: 'Full body', emoji: '🧍', label: 'Full body' },
      ],
    },
    {
      id: 'goal',
      ch: 'setup',
      q: 'How many sessions a week?',
      type: 'one',
      line: 'Sessions a week',
      opts: [
        { id: '2', label: '2 a week' },
        { id: '3', label: '3 a week' },
        { id: '4', label: '4 a week' },
        { id: '5', label: '5 a week' },
        { id: 'none', emoji: '➖', label: 'No target' },
      ],
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note anything else each session?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each session also has',
      opts: [
        { id: 'time', emoji: '⏱️', label: 'How long it took' },
        { id: 'hard', emoji: '🥵', label: 'How hard it felt', eg: 'A tap from 1 to 5' },
        { id: 'lift', emoji: '🏋️', label: 'Your top lift', eg: 'The heaviest weight, in kg' },
        { id: 'note', emoji: '📝', label: 'A few words' },
      ],
    },
    KEEP,
    NUDGE,
  ],
  parts: (c) => ['Gym log', one(c, 'goal') !== 'none' ? 'Weekly target ring' : 'Sessions this week', 'What you train most'],
  build: (c) => {
    const goal = parseInt(one(c, 'goal'), 10);
    const split = many(c, 'split').slice(0, 8);
    const fields: LField[] = [{ t: 'pick', id: 'part', label: 'What did you train?', opts: split.length >= 2 ? split : ['Upper body', 'Lower body'], more: true, skip: false }];
    if (has(c, 'extras', 'time')) fields.push({ t: 'mins', id: 'time', label: 'How long did it take?', quick: [30, 45, 60, 90], skip: false });
    if (has(c, 'extras', 'hard')) fields.push({ t: 'rate', id: 'hard', label: 'How hard did it feel?', max: 5, low: 'easy', high: 'brutal', skip: false });
    if (has(c, 'extras', 'lift')) fields.push({ t: 'num', id: 'lift', label: 'Your top lift?', unit: 'kg', pre: false, dp: 1, quick: [], skip: true });
    if (has(c, 'extras', 'note')) fields.push(NOTE);
    const views: LView[] = [
      Number.isFinite(goal) ? { v: 'ring', label: 'Sessions this week', calc: { fn: 'count' }, span: 'week', goal, dir: 'reach' } : { v: 'big', label: 'sessions this week', calc: { fn: 'count' }, span: 'week' },
      { v: 'tile', label: 'Sessions this month', calc: { fn: 'count' }, span: 'month' },
      has(c, 'extras', 'time') ? { v: 'tile', label: 'Average session', calc: { fn: 'avg', f: 'time' }, span: 'month' } : { v: 'tile', label: 'In a row', calc: { fn: 'streak' }, span: 'all' },
      has(c, 'extras', 'lift') ? { v: 'tile', label: 'Heaviest lift', calc: { fn: 'max', f: 'lift' }, span: 'all' } : has(c, 'extras', 'hard') ? { v: 'tile', label: 'How hard, this month', calc: { fn: 'avg', f: 'hard' }, span: 'month' } : { v: 'tile', label: 'Sessions, all time', calc: { fn: 'count' }, span: 'all' },
      { v: 'top', label: 'What you train most', by: 'part', span: 'month' },
      { v: 'trend', label: 'Sessions a week', calc: { fn: 'count' }, by: 'week' },
      { v: 'dots', label: 'Days you trained' },
    ];
    return { kind: 'log', noun: 'session', nouns: 'sessions', add: 'Log a session', fields, views, mo: moOf(c), nudge: nudgeOf(c) };
  },
};

const golf: Def = {
  id: 'golf',
  areas: ['fitness'],
  label: 'Golf scores',
  emoji: '⛳',
  eg: 'Every round, your best and your average',
  like: 'Like a scorecard that remembers',
  emojis: ['⛳', '🏌️', '🥇', '🎯', '🌤️', '🏆', '📉', '🟢', '🦅', '🐦', '☀️', '🧢'],
  names: () => ['Golf', 'Rounds', 'Scorecard', 'Golf scores'],
  steps: [
    {
      id: 'holes',
      ch: 'setup',
      q: 'What do you usually play?',
      type: 'one',
      line: 'You play',
      opts: [
        { id: '18', emoji: '⛳', label: '18 holes' },
        { id: '9', emoji: '🕘', label: '9 holes' },
        { id: 'both', emoji: '🔀', label: 'A mix of both', eg: 'It asks each time' },
      ],
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note anything else each round?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each round also has',
      opts: [
        { id: 'course', emoji: '🗺️', label: 'The course', eg: 'Your own list, one tap after the first time' },
        { id: 'putts', emoji: '🕳️', label: 'Putts' },
        { id: 'who', emoji: '🧑‍🤝‍🧑', label: 'Who you played with' },
        { id: 'note', emoji: '📝', label: 'A few words' },
      ],
    },
  ],
  parts: () => ['Scorecard', 'Best and average', 'Score trend'],
  build: (c) => {
    const fields: LField[] = [{ t: 'num', id: 'score', label: 'What did you score?', unit: '', pre: false, dp: 0, quick: [], skip: false }];
    if (one(c, 'holes') === 'both') fields.push({ t: 'pick', id: 'holes', label: 'How many holes?', opts: ['18 holes', '9 holes'], more: false, skip: false });
    if (has(c, 'extras', 'course')) fields.push({ t: 'pick', id: 'course', label: 'Which course?', opts: [], more: true, skip: true });
    if (has(c, 'extras', 'putts')) fields.push({ t: 'num', id: 'putts', label: 'How many putts?', unit: '', pre: false, dp: 0, quick: [], skip: true });
    if (has(c, 'extras', 'who')) fields.push({ t: 'pick', id: 'who', label: 'Who did you play with?', opts: [], more: true, skip: true });
    if (has(c, 'extras', 'note')) fields.push(NOTE);
    const views: LView[] = [
      { v: 'big', label: 'your best round', calc: { fn: 'min', f: 'score' }, span: 'all' },
      { v: 'tile', label: 'Last round', calc: { fn: 'last', f: 'score' }, span: 'all' },
      { v: 'tile', label: 'Average round', calc: { fn: 'avg', f: 'score' }, span: 'all' },
      has(c, 'extras', 'putts') ? { v: 'tile', label: 'Average putts', calc: { fn: 'avg', f: 'putts' }, span: 'all' } : { v: 'tile', label: 'Rounds this month', calc: { fn: 'count' }, span: 'month' },
      { v: 'trend', label: 'Average score a week', calc: { fn: 'avg', f: 'score' }, by: 'week' },
    ];
    if (has(c, 'extras', 'course')) views.push({ v: 'top', label: 'Where you play', by: 'course', span: 'all' });
    if (has(c, 'extras', 'who')) views.push({ v: 'top', label: 'Who you play with', by: 'who', span: 'all' });
    views.push({ v: 'dots', label: 'Days you played' });
    return { kind: 'log', noun: 'round', nouns: 'rounds', add: 'Log a round', fields, views, mo: 'plain', nudge: 'none' };
  },
};

const sales: Def = {
  id: 'sales',
  areas: ['work'],
  label: 'Sales log',
  emoji: '🤝',
  eg: 'Every sale, towards a monthly target',
  like: 'Like a till roll for a side business',
  emojis: ['🤝', '💷', '📈', '🛍️', '🧾', '🏷️', '🚀', '💼', '🥇', '📦', '🎯', '🔥'],
  names: () => ['Sales', 'Sales log', 'Money in', 'The till'],
  steps: [
    { id: 'cur', ch: 'setup', q: 'Which money?', type: 'one', line: 'Money', opts: MONEY },
    {
      id: 'goal',
      ch: 'setup',
      q: 'A target for the month?',
      type: 'one',
      line: 'Monthly target',
      opts: (c) => [100, 500, 1000, 5000].map((n) => ({ id: String(n), label: `${one(c, 'cur') || '£'}${n.toLocaleString('en-GB')}` })).concat([{ id: 'none', label: 'No target' }]),
      other: { label: 'Another amount', title: 'Monthly target', kind: 'number', min: 1, max: 10000000, dp: 0, unitFirst: true },
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note anything else each sale?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each sale also has',
      opts: [
        { id: 'what', emoji: '📦', label: 'What you sold', eg: 'Your own list' },
        { id: 'from', emoji: '📣', label: 'Where it came from', eg: 'Instagram, word of mouth' },
        { id: 'who', emoji: '🧑', label: 'Who bought it' },
        { id: 'note', emoji: '📝', label: 'A few words' },
      ],
    },
    KEEP,
  ],
  parts: (c) => ['Sales log', one(c, 'goal') !== 'none' ? 'Monthly target ring' : 'This month', has(c, 'extras', 'from') ? 'Where sales come from' : 'Sales each week'],
  build: (c) => {
    const cur = one(c, 'cur') || '£';
    const goal = one(c, 'goal') === 'none' ? NaN : numOf(c, 'goal', NaN);
    const fields: LField[] = [{ t: 'num', id: 'amount', label: 'How much was it?', unit: cur, pre: true, dp: 2, quick: [], skip: false }];
    if (has(c, 'extras', 'what')) fields.push({ t: 'pick', id: 'what', label: 'What did you sell?', opts: [], more: true, skip: false });
    if (has(c, 'extras', 'from')) fields.push({ t: 'pick', id: 'from', label: 'Where did it come from?', opts: ['Instagram', 'TikTok', 'Word of mouth', 'My website', 'In person'], more: true, skip: true });
    if (has(c, 'extras', 'who')) fields.push({ t: 'pick', id: 'who', label: 'Who bought it?', opts: [], more: true, skip: true });
    if (has(c, 'extras', 'note')) fields.push(NOTE);
    const views: LView[] = [
      Number.isFinite(goal) ? { v: 'ring', label: 'Sold this month', calc: { fn: 'sum', f: 'amount' }, span: 'month', goal, dir: 'reach' } : { v: 'big', label: 'sold this month', calc: { fn: 'sum', f: 'amount' }, span: 'month' },
      { v: 'tile', label: 'This week', calc: { fn: 'sum', f: 'amount' }, span: 'week' },
      { v: 'tile', label: 'Sales this month', calc: { fn: 'count' }, span: 'month' },
      { v: 'tile', label: 'Biggest sale', calc: { fn: 'max', f: 'amount' }, span: 'all' },
      { v: 'trend', label: 'Sold each week', calc: { fn: 'sum', f: 'amount' }, by: 'week' },
    ];
    if (has(c, 'extras', 'from')) views.push({ v: 'top', label: 'Where sales come from', by: 'from', span: 'all', f: 'amount' });
    if (has(c, 'extras', 'what')) views.push({ v: 'top', label: 'What sells', by: 'what', span: 'all', f: 'amount' });
    if (has(c, 'extras', 'who')) views.push({ v: 'top', label: 'Best customers', by: 'who', span: 'all', f: 'amount' });
    return { kind: 'log', noun: 'sale', nouns: 'sales', add: 'Log a sale', fields, views, mo: moOf(c), nudge: 'none' };
  },
};

const hours: Def = {
  id: 'hours',
  areas: ['work'],
  label: 'Hours worked',
  emoji: '🕒',
  eg: 'Time by day, or by client',
  like: 'Like a timesheet',
  emojis: ['🕒', '⏱️', '💼', '🧾', '📆', '⚙️', '🔨', '☕', '💻', '📈', '🎧', '🌙'],
  names: () => ['Hours', 'Timesheet', 'Hours worked', 'The clock'],
  steps: [
    {
      id: 'split',
      ch: 'setup',
      q: 'Who is the work for?',
      type: 'one',
      line: 'Work for',
      opts: [
        { id: 'one', emoji: '🏢', label: 'One job' },
        { id: 'many', emoji: '🗂️', label: 'A few clients or projects', eg: 'It asks which, one tap each time' },
      ],
    },
    {
      id: 'goal',
      ch: 'setup',
      q: 'A target for the week?',
      type: 'one',
      line: 'Weekly target',
      opts: [5, 10, 20, 40].map((n) => ({ id: String(n), label: `${n} hours` })).concat([{ id: 'none', label: 'No target' }]),
      other: { label: 'Another number', title: 'Hours a week', kind: 'number', min: 1, max: 100, dp: 0, unit: 'hours' },
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note anything else each time?',
      sub: 'Pick any, or none.',
      type: 'many',
      min: 0,
      line: 'Each entry also has',
      opts: [{ id: 'note', emoji: '📝', label: 'What you did', eg: 'A few words' }],
    },
    KEEP,
  ],
  parts: (c) => ['Timesheet', one(c, 'goal') !== 'none' ? 'Weekly target ring' : 'This week', one(c, 'split') === 'many' ? 'Hours by client' : 'Hours each day'],
  build: (c) => {
    const goal = one(c, 'goal') === 'none' ? NaN : numOf(c, 'goal', NaN) * 60;
    const fields: LField[] = [{ t: 'mins', id: 'time', label: 'How long did you work?', quick: [30, 60, 120, 240], skip: false }];
    if (one(c, 'split') === 'many') fields.push({ t: 'pick', id: 'who', label: 'Who was it for?', opts: [], more: true, skip: false });
    if (has(c, 'extras', 'note')) fields.push({ t: 'text', id: 'note', label: 'What did you do?', ph: 'A few words', skip: true });
    const views: LView[] = [
      Number.isFinite(goal) ? { v: 'ring', label: 'Worked this week', calc: { fn: 'sum', f: 'time' }, span: 'week', goal, dir: 'reach' } : { v: 'big', label: 'worked this week', calc: { fn: 'sum', f: 'time' }, span: 'week' },
      { v: 'tile', label: 'Today', calc: { fn: 'sum', f: 'time' }, span: 'day' },
      { v: 'tile', label: 'This month', calc: { fn: 'sum', f: 'time' }, span: 'month' },
      { v: 'tile', label: 'Days worked this month', calc: { fn: 'days' }, span: 'month' },
    ];
    if (one(c, 'split') === 'many') views.push({ v: 'top', label: 'Hours by client', by: 'who', span: 'month', f: 'time' });
    views.push({ v: 'trend', label: 'Hours each day', calc: { fn: 'sum', f: 'time' }, by: 'day' });
    views.push({ v: 'dots', label: 'Days worked' });
    return { kind: 'log', noun: 'entry', nouns: 'entries', add: 'Log some time', fields, views, mo: moOf(c), nudge: 'none' };
  },
};

const savings: Def = {
  id: 'savings',
  areas: ['money'],
  label: 'Saving pot',
  emoji: '🐖',
  eg: 'Towards one thing, a bit at a time',
  like: 'Like a savings pot in a banking app',
  emojis: ['🐖', '💰', '🎯', '✈️', '🚗', '🎧', '💻', '👟', '🏠', '🎁', '🏦', '⭐'],
  names: () => ['Saving pot', 'The pot', 'Saving up', 'The fund'],
  steps: [
    { id: 'cur', ch: 'setup', q: 'Which money?', type: 'one', line: 'Money', opts: MONEY },
    {
      id: 'goal',
      ch: 'setup',
      q: 'How much do you need?',
      type: 'one',
      line: 'Saving for',
      opts: (c) => [100, 250, 500, 1000, 2000].map((n) => ({ id: String(n), label: `${one(c, 'cur') || '£'}${n.toLocaleString('en-GB')}` })),
      other: { label: 'Another amount', title: 'How much do you need?', kind: 'number', min: 1, max: 10000000, dp: 0, unitFirst: true },
    },
    {
      id: 'extras',
      ch: 'setup',
      q: 'Note where each bit came from?',
      type: 'one',
      line: 'Each time also has',
      opts: [
        { id: 'from', emoji: '🧾', label: 'Yes', eg: 'A job, a gift, something you sold' },
        { id: 'no', emoji: '➖', label: 'No, just the amount' },
      ],
    },
    KEEP,
  ],
  parts: () => ['Saving pot', 'Progress ring', 'What goes in each week'],
  build: (c) => {
    const cur = one(c, 'cur') || '£';
    const goal = numOf(c, 'goal', 500);
    const fields: LField[] = [{ t: 'num', id: 'amount', label: 'How much are you adding?', unit: cur, pre: true, dp: 2, quick: [5, 10, 20, 50], skip: false }];
    if (one(c, 'extras') === 'from') fields.push({ t: 'pick', id: 'from', label: 'Where did it come from?', opts: ['A job', 'Pocket money', 'A gift', 'Sold something'], more: true, skip: true });
    const views: LView[] = [
      { v: 'ring', label: 'Saved so far', calc: { fn: 'sum', f: 'amount' }, span: 'all', goal, dir: 'reach' },
      { v: 'tile', label: 'Added this month', calc: { fn: 'sum', f: 'amount' }, span: 'month' },
      { v: 'tile', label: 'Times you added', calc: { fn: 'count' }, span: 'all' },
      { v: 'tile', label: 'Biggest one', calc: { fn: 'max', f: 'amount' }, span: 'all' },
      { v: 'trend', label: 'Added each week', calc: { fn: 'sum', f: 'amount' }, by: 'week' },
    ];
    if (one(c, 'extras') === 'from') views.push({ v: 'top', label: 'Where it comes from', by: 'from', span: 'all', f: 'amount' });
    return { kind: 'log', noun: 'payment in', nouns: 'payments in', add: 'Add to the pot', fields, views, mo: moOf(c), nudge: 'none' };
  },
};

const protein: Def = {
  id: 'protein',
  areas: ['food'],
  label: 'Protein tracker',
  emoji: '🍗',
  eg: 'Grams a day, towards a target',
  like: 'Like a calorie tracker, for protein only',
  next: 'gym',
  emojis: ['🍗', '🥩', '🥚', '💪', '🥛', '🍳', '🐟', '🫘', '🥜', '🎯', '🔥', '⚡'],
  names: () => ['Protein', 'Protein target', 'Grams', 'Gains'],
  steps: [
    {
      id: 'target',
      ch: 'setup',
      q: 'Your daily target?',
      type: 'one',
      line: 'Daily target',
      opts: [80, 100, 120, 150].map((n) => ({ id: String(n), label: `${n} g a day` })),
      other: { label: 'Another number', title: 'Daily target', kind: 'number', min: 20, max: 400, dp: 0, unit: 'g' },
    },
    KEEP,
  ],
  parts: () => ['Protein tracker', 'Daily target ring', 'Quick amounts'],
  build: (c) => ({ kind: 'tracker', noun: 'Protein', unit: 'g', money: false, agg: 'sum', period: 'day', target: numOf(c, 'target', 120), dir: 'over', dp: 0, quick: [10, 20, 30, 40], cats: [], note: false, photo: false, food: null, mo: moOf(c) }),
};

/** Anything typed as a wish: a log tapped together from general questions. */
const mylog: Def = {
  id: 'mylog',
  areas: [],
  label: 'Your own log',
  emoji: '🧩',
  eg: 'Log anything',
  emojis: ['🧩', '⭐', '📌', '🎯', '📈', '🗒️', '👀', '🏆', '💡', '🎧', '😤', '🔔'],
  names: (c) => {
    const w = typed(c, 'thing') || 'My log';
    return [w, `${w} log`, `My ${w.toLowerCase()}`].map((s) => s.slice(0, 28));
  },
  steps: [
    {
      id: 'rec',
      ch: 'setup',
      q: 'What do you want to note each time?',
      sub: (c) => (typed(c, 'thing') ? `For “${typed(c, 'thing')}”. Pick up to four.` : 'Pick up to four.'),
      type: 'many',
      min: 1,
      max: 4,
      line: 'Each time has',
      opts: [
        { id: 'who', emoji: '🧑', label: 'Who was involved', eg: 'Your own list of names' },
        { id: 'kind', emoji: '🏷️', label: 'What kind it was', eg: 'Your own list of kinds' },
        { id: 'rate', emoji: '🌡️', label: 'How strong it was', eg: 'A tap from 1 to 5' },
        { id: 'amount', emoji: '🔢', label: 'A number', eg: 'A score, an amount, a count' },
        { id: 'time', emoji: '⏱️', label: 'How long it took' },
        { id: 'note', emoji: '📝', label: 'A few words', eg: 'What happened' },
      ],
    },
    {
      id: 'ends',
      ch: 'setup',
      when: (c) => has(c, 'rec', 'rate'),
      q: 'What does a 5 mean?',
      type: 'one',
      line: 'A 5 means',
      opts: [
        { id: 'worst', emoji: '😤', label: 'The worst', eg: '1 is mild, 5 is awful' },
        { id: 'best', emoji: '🤩', label: 'The best', eg: '1 is poor, 5 is great' },
        { id: 'most', emoji: '📶', label: 'The most', eg: '1 is a little, 5 is a lot' },
      ],
    },
    {
      id: 'unit',
      ch: 'setup',
      when: (c) => has(c, 'rec', 'amount'),
      q: 'What is the number measured in?',
      type: 'one',
      line: 'Measured in',
      opts: ['£', 'points', 'reps', 'km', 'kg', 'pages'].map((u) => ({ id: u, label: u === '£' ? 'Pounds (£)' : u })).concat([{ id: 'none', label: 'Just a number' }]),
      other: { label: 'Something else', title: 'Measured in', kind: 'text', ph: 'Up to 8 letters', maxLength: 8 },
    },
    {
      id: 'see',
      ch: 'setup',
      q: 'What do you want to see first?',
      type: 'one',
      line: 'Shows first',
      opts: (c) =>
        [
          { id: 'since', emoji: '📅', label: 'Days since the last one', eg: 'Good for things you want less of' },
          { id: 'week', emoji: '🔢', label: 'How many this week' },
          ...(has(c, 'rec', 'amount') || has(c, 'rec', 'time') ? [{ id: 'total', emoji: '➕', label: 'The total this week' }] : []),
          ...(has(c, 'rec', 'rate') ? [{ id: 'avg', emoji: '🌡️', label: 'The average strength', eg: 'This week' }] : []),
          { id: 'streak', emoji: '🔥', label: 'Days in a row', eg: 'Good for things you want more of' },
        ] as Opt[],
    },
  ],
  parts: (c) => [typed(c, 'thing') || 'Your log', has(c, 'rec', 'who') ? 'Who comes up most' : has(c, 'rec', 'kind') ? 'Which kinds come up most' : 'How many each day', 'A calendar of the month'],
  build: (c) => {
    const rec = many(c, 'rec');
    const unitId = one(c, 'unit');
    const unit = unitId === 'other' ? typed(c, 'unit').slice(0, 8) : unitId === 'none' ? '' : unitId;
    const ends = one(c, 'ends');
    const fields: LField[] = [];
    if (rec.includes('who')) fields.push({ t: 'pick', id: 'who', label: 'Who was it?', opts: [], more: true, skip: false });
    if (rec.includes('kind')) fields.push({ t: 'pick', id: 'kind', label: 'What kind was it?', opts: [], more: true, skip: false });
    if (rec.includes('rate')) fields.push({ t: 'rate', id: 'rate', label: 'How strong was it?', max: 5, low: ends === 'best' ? 'poor' : ends === 'most' ? 'a little' : 'mild', high: ends === 'best' ? 'great' : ends === 'most' ? 'a lot' : 'awful', skip: false });
    if (rec.includes('amount')) fields.push({ t: 'num', id: 'amount', label: 'What is the number?', unit, pre: unit === '£', dp: unit === '£' ? 2 : 1, quick: [], skip: false });
    if (rec.includes('time')) fields.push({ t: 'mins', id: 'time', label: 'How long did it take?', quick: [5, 15, 30, 60], skip: false });
    if (rec.includes('note') || !fields.length) fields.push({ t: 'text', id: 'note', label: 'What happened?', ph: 'A few words', skip: fields.length > 0 });
    const totalOf = rec.includes('amount') ? 'amount' : rec.includes('time') ? 'time' : '';
    const see = one(c, 'see');
    const hero: LView =
      see === 'since'
        ? { v: 'big', label: 'since the last one', calc: { fn: 'since' }, span: 'all' }
        : see === 'streak'
          ? { v: 'big', label: 'in a row', calc: { fn: 'streak' }, span: 'all' }
          : see === 'total' && totalOf
            ? { v: 'big', label: 'in total this week', calc: { fn: 'sum', f: totalOf }, span: 'week' }
            : see === 'avg' && rec.includes('rate')
              ? { v: 'big', label: 'average strength this week', calc: { fn: 'avg', f: 'rate' }, span: 'week' }
              : { v: 'big', label: 'this week', calc: { fn: 'count' }, span: 'week' };
    const views: LView[] = [hero];
    if (see !== 'week') views.push({ v: 'tile', label: 'This week', calc: { fn: 'count' }, span: 'week' });
    views.push({ v: 'tile', label: 'This month', calc: { fn: 'count' }, span: 'month' });
    if (rec.includes('rate') && see !== 'avg') views.push({ v: 'tile', label: 'Average strength', calc: { fn: 'avg', f: 'rate' }, span: 'month' });
    else if (totalOf && see !== 'total') views.push({ v: 'tile', label: 'Total this month', calc: { fn: 'sum', f: totalOf }, span: 'month' });
    else if (see !== 'since') views.push({ v: 'tile', label: 'Since the last one', calc: { fn: 'since' }, span: 'all' });
    if (views.filter((v) => v.v === 'tile').length < 3) views.push({ v: 'tile', label: 'All time', calc: { fn: 'count' }, span: 'all' });
    if (rec.includes('who')) views.push({ v: 'top', label: 'Who comes up most', by: 'who', span: 'all' });
    if (rec.includes('kind')) views.push({ v: 'top', label: 'Which kinds come up most', by: 'kind', span: 'all' });
    views.push({ v: 'trend', label: 'How many each day', calc: { fn: 'count' }, by: 'day' });
    views.push({ v: 'dots', label: 'Days it happened' });
    return { kind: 'log', noun: 'entry', nouns: 'entries', add: 'Log one', fields, views: views.slice(0, 7), mo: 'plain', nudge: 'none' };
  },
};

export const DEFS: Def[] = [calories, water, weight, protein, sleep, cards, countdown, brief, habits, todo, spend, savings, runs, gym, golf, sales, hours, custom, mylog];
export const defById = (id: string): Def | undefined => DEFS.find((d) => d.id === id);
export const defsIn = (area: string): Def[] => DEFS.filter((d) => d.areas.includes(area));

export function stepsFor(def: Def, c: Ctx): Step[] {
  return [...def.steps, ...lookSteps(def)].filter((s) => !s.when || s.when(c));
}

/** What a step's answer reads as on the review screen. */
export function answerText(step: Step, c: Ctx): string {
  const opts = resolve(step.opts, c);
  const show = (id: string): string => {
    if (id === 'other') {
      const t = typed(c, step.id);
      if (step.other?.kind === 'number') return `${step.other.unitFirst ? one(c, 'cur') : ''}${Number(t).toLocaleString('en-GB')}${step.other.unit ? ' ' + step.other.unit : ''}`;
      return t;
    }
    return pickLabel(opts, id) || id;
  };
  if (step.type === 'many') {
    const list = many(c, step.id).map(show).filter(Boolean);
    return list.length ? list.join(', ') : 'None';
  }
  return show(one(c, step.id));
}

/** Turn finished answers into a checked recipe. */
export function makeTool(def: Def, c: Ctx, keep?: Pick<Tool, 'id' | 'made'>): { ok: true; tool: Tool } | { ok: false; why: string } {
  const id = keep?.id || uid();
  const hue = (HUES as readonly string[]).includes(one(c, 'hue')) ? (one(c, 'hue') as Hue) : 'iris';
  const mode = one(c, 'mode');
  return checkTool({
    v: 1,
    id,
    def: def.id,
    name: toolName(def, c),
    look: { hue, mode: mode === 'light' || mode === 'dark' ? mode : 'auto', emoji: one(c, 'emoji') || def.emoji, shape: hash(id) % 8 },
    made: keep?.made || Date.now(),
    a: c.a,
    o: c.o,
    cfg: def.build(c),
  });
}
