// A tool is a small recipe: which piece to show and how it is set up.
// The builder writes recipes; the checker below refuses anything that is not
// a valid recipe, so a bad one can never reach the screen.
import { z } from 'zod';

export const HUES = ['tomato', 'tangerine', 'sunflower', 'leaf', 'teal', 'sky', 'iris', 'pink'] as const;
export type Hue = (typeof HUES)[number];

export const LookZ = z.object({
  hue: z.enum(HUES),
  mode: z.enum(['auto', 'light', 'dark']),
  emoji: z.string().min(1).max(16),
  shape: z.number().int().min(0).max(999),
});
export type Look = z.infer<typeof LookZ>;

const Mo = z.enum(['streak', 'rings', 'plant', 'plain']);

const TrackerCfg = z.object({
  kind: z.literal('tracker'),
  noun: z.string().min(1).max(30), // what is counted: "Calories", "Water", "Spending"
  unit: z.string().max(8), // "kcal", "ml", "kg", "£"
  money: z.boolean(),
  agg: z.enum(['sum', 'latest', 'count']),
  period: z.enum(['day', 'week', 'month']),
  target: z.number().positive().nullable(),
  dir: z.enum(['under', 'over', 'none']), // which side of the target is good
  dp: z.number().int().min(0).max(2),
  quick: z.array(z.number().positive()).max(4),
  cats: z.array(z.string().min(1).max(24)).max(12),
  note: z.boolean(),
  photo: z.boolean(),
  food: z
    .object({
      macros: z.array(z.enum(['p', 'c', 'f'])),
      adders: z.array(z.enum(['snap', 'common', 'search', 'type'])).min(1),
      meals: z.boolean(),
    })
    .nullable(),
  mo: Mo,
});

const HabitsCfg = z.object({
  kind: z.literal('habits'),
  habits: z.array(z.object({ id: z.string().min(1), name: z.string().min(1).max(40), emoji: z.string().max(16) })).min(1).max(12),
  days: z.enum(['daily', 'weekdays']),
  mo: Mo,
  nudge: z.enum(['am', 'noon', 'pm', 'none']),
});

const CardsCfg = z.object({
  kind: z.literal('cards'),
  subject: z.string().min(1).max(30),
  modes: z.array(z.enum(['flip', 'choice'])).min(1),
  pace: z.number().int().min(0).max(50), // new cards a day. 0 is no limit (0.6: it was 1 to 50 before, so every older tool still reads)
  mo: Mo,
});

const BriefCfg = z.object({
  kind: z.literal('brief'),
  sections: z.array(z.enum(['weather', 'news', 'tech', 'football', 'markets', 'onthisday'])).min(1),
  city: z.object({ name: z.string().min(1).max(40), lat: z.number(), lon: z.number() }).nullable(),
  league: z.string().max(24).nullable(),
  coins: z.array(z.string().max(20)).max(6),
  count: z.number().int().min(1).max(10),
  style: z.enum(['stories', 'page']),
  nudge: z.enum(['am', 'noon', 'pm', 'none']),
});

const TasksCfg = z.object({
  kind: z.literal('tasks'),
  groups: z.enum(['one', 'when']),
  deadline: z.object({ label: z.string().min(1).max(40), day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).nullable(),
  open: z.enum(['list', 'count']),
});

/* ---------- the log: a tool made of small blocks ----------
   Blocks for what is recorded each time (fields) and blocks for what is shown (views).
   Every "log anything" tool is one of these recipes, whether a person tapped it together
   or the AI wrote it. Nothing here is code: a recipe can only pick and arrange blocks. */
const Fid = z.string().regex(/^[a-z][a-z0-9]{0,11}$/);
const Lbl = z.string().min(1).max(30);

export const FieldZ = z.discriminatedUnion('t', [
  // Tap one of a few answers. `more` lets the person add their own (people, places, kinds).
  z.object({ t: z.literal('pick'), id: Fid, label: Lbl, opts: z.array(z.string().min(1).max(22)).max(8), more: z.boolean(), skip: z.boolean() }),
  // A number, with quick amounts to tap. `pre` puts the unit first, as with money. Zero is a fine answer
  // (no goals, nothing won back). `neg` lets it go below zero, as a profit or loss does.
  z.object({ t: z.literal('num'), id: Fid, label: Lbl, unit: z.string().max(8), pre: z.boolean(), dp: z.number().int().min(0).max(2), quick: z.array(z.number()).max(5), skip: z.boolean(), neg: z.boolean().optional() }),
  // A length of time, kept in minutes. Tapped in steps, unless it is `exact`: then it is typed as
  // minutes and seconds and reads as 24:37, for a race or a lap.
  z.object({ t: z.literal('mins'), id: Fid, label: Lbl, quick: z.array(z.number().int().positive().max(1440)).max(5), skip: z.boolean(), exact: z.boolean().optional() }),
  // A rating, with words for each end.
  z.object({ t: z.literal('rate'), id: Fid, label: Lbl, max: z.union([z.literal(3), z.literal(5), z.literal(10)]), low: z.string().max(14), high: z.string().max(14), skip: z.boolean() }),
  z.object({ t: z.literal('yes'), id: Fid, label: Lbl, skip: z.boolean() }),
  // A few typed words.
  z.object({ t: z.literal('text'), id: Fid, label: Lbl, ph: z.string().max(40), skip: z.boolean() }),
  // A day, picked from a calendar and kept as 2026-12-31: when the exam is, when it renews, whose
  // birthday. Unlike the day an entry was logged, it can be in the future.
  z.object({ t: z.literal('date'), id: Fid, label: Lbl, skip: z.boolean() }),
]);

// Read only the entries where a tap-an-answer field has one answer: the wins, the offers, the ones still to do.
const OnlyZ = z.object({ f: Fid, is: z.string().min(1).max(22) });
// How a block gets its number. count, days, since (days since the last entry) and streak
// (days in a row) need no field; the rest read one number field.
//   only:  narrow to the entries with one answer first ("wins this month").
//   pct:   the share of entries that have that answer, as a percentage ("win rate"). Needs `only`.
//   minus: with sum, take the total of a second number away ("profit" is made minus spent).
//   per:   with sum, divide by the total of a second number ("miles per litre", "pounds per hour").
//   until: days until the nearest day, from today on, in a date field ("days until the next exam").
const CalcZ = z.object({ fn: z.enum(['count', 'days', 'since', 'streak', 'sum', 'avg', 'max', 'min', 'last', 'pct', 'run', 'gap', 'until']), f: Fid.optional(), only: OnlyZ.optional(), minus: Fid.optional(), per: Fid.optional(), of: Fid.optional() });
const SpanZ = z.enum(['day', 'week', 'month', 'year', 'all']);

export const ViewZ = z.discriminatedUnion('v', [
  z.object({ v: z.literal('big'), label: Lbl, calc: CalcZ, span: SpanZ }), // the headline number
  z.object({ v: z.literal('ring'), label: Lbl, calc: CalcZ, span: SpanZ, goal: z.number().positive(), dir: z.enum(['reach', 'under']) }), // the headline as progress to a target
  z.object({ v: z.literal('tile'), label: Lbl, calc: CalcZ, span: SpanZ }), // a small number
  // A row for each answer: how often it comes up; with `f`, the total of that number for each answer, or
  // (by `fn`) its average, its best or its lowest. With `only`, it reads just the entries with one answer of
  // another field ("wins on each map"); with `fn: 'pct'`, each row is the share that have it ("win rate on each map").
  z.object({ v: z.literal('top'), label: Lbl, by: Fid, span: SpanZ, f: Fid.optional(), fn: z.enum(['sum', 'avg', 'max', 'min', 'pct', 'since', 'last']).optional(), only: OnlyZ.optional() }),
  z.object({ v: z.literal('trend'), label: Lbl, calc: CalcZ, by: z.enum(['day', 'week', 'weekday']) }), // bars for the last 7 days or 8 weeks, or for Monday to Sunday over all time
  z.object({ v: z.literal('dots'), label: Lbl }), // this month, a dot for each day with an entry
  // The entries themselves, newest first, each a line to tap: a list to work through. With `only`, just the ones with that answer ("To read").
  // With `by`, a date field, they run in the order of that day instead: what is coming first, soonest at the top, then what has passed.
  z.object({ v: z.literal('list'), label: Lbl, only: OnlyZ.optional(), by: Fid.optional() }),
]);

const LogCfg = z.object({
  kind: z.literal('log'),
  noun: z.string().min(1).max(20), // one entry: "night", "session", "time"
  nouns: z.string().min(1).max(22),
  add: z.string().min(1).max(22), // the main button: "Log last night"
  // Six things recorded and eight shown is the most a built-in tool asks for (golf or sales with every extra on).
  fields: z.array(FieldZ).min(1).max(6),
  views: z.array(ViewZ).min(1).max(10),
  mo: Mo,
  nudge: z.enum(['am', 'noon', 'pm', 'none']),
});

/** What the shape check cannot see: blocks that point at fields that are missing or the wrong kind. */
export function logProblem(cfg: z.infer<typeof LogCfg>): string | null {
  const byId = new Map(cfg.fields.map((f) => [f.id, f]));
  if (byId.size !== cfg.fields.length) return 'two fields share an id';
  for (const f of cfg.fields) if (f.t === 'pick' && f.opts.length < 2 && !f.more) return `"${f.label}" needs at least two answers`;
  const needsField = (fn: string) => ['sum', 'avg', 'max', 'min', 'last'].includes(fn);
  const onlyBad = (o: z.infer<typeof OnlyZ> | undefined): string | null => {
    if (!o) return null;
    const f = byId.get(o.f);
    if (!f || (f.t !== 'pick' && f.t !== 'yes')) return 'a block is narrowed by a field that is not tap-an-answer';
    if (f.t === 'yes' && o.is !== 'Yes' && o.is !== 'No') return 'a yes-or-no field can only be narrowed to Yes or No';
    if (f.t === 'pick' && !f.more && !f.opts.includes(o.is)) return `"${o.is}" is not one of the answers of "${f.label}"`;
    return null;
  };
  const calcBad = (c: z.infer<typeof CalcZ>): string | null => {
    const narrowed = onlyBad(c.only);
    if (narrowed) return narrowed;
    if (c.fn === 'pct') return c.only ? null : 'a percentage needs the answer it is the share of';
    if (c.fn === 'run') return c.only ? null : 'a run needs the answer it is a run of';
    if (c.minus) {
      const a = c.f ? byId.get(c.f) : undefined;
      const b = byId.get(c.minus);
      if (c.fn !== 'sum' || a?.t !== 'num' || b?.t !== 'num') return 'only a total of one number can have another number taken away';
    }
    if (c.per) {
      const a = c.f ? byId.get(c.f) : undefined;
      const b = byId.get(c.per);
      if (c.fn !== 'sum' || a?.t !== 'num' || !(b?.t === 'num' || b?.t === 'mins') || c.per === c.f) return 'only a total of one number can be divided by the total of another';
    }
    if (c.of) {
      const a = c.f ? byId.get(c.f) : undefined;
      const b = byId.get(c.of);
      if (c.fn !== 'sum' || a?.t !== 'num' || b?.t !== 'num' || c.of === c.f || c.per || c.minus) return 'only a total of one number can be a share of the total of another';
    }
    if (c.fn === 'until') return (c.f ? byId.get(c.f) : undefined)?.t === 'date' ? null : 'days until something needs a date field';
    if (!needsField(c.fn)) return null;
    const f = c.f ? byId.get(c.f) : undefined;
    return f && (f.t === 'num' || f.t === 'mins' || f.t === 'rate') ? null : `a block needs a number field for "${c.fn}"`;
  };
  let heroes = 0;
  let tiles = 0;
  for (const v of cfg.views) {
    if (v.v === 'big' || v.v === 'ring') heroes += 1;
    if (v.v === 'tile') tiles += 1;
    if (v.v === 'top') {
      const f = byId.get(v.by);
      if (!f || (f.t !== 'pick' && f.t !== 'yes')) return `"${v.label}" needs a tap-an-answer field`;
      const narrowed = onlyBad(v.only);
      if (narrowed) return narrowed;
      const total = v.f ? byId.get(v.f) : undefined;
      if (v.fn === 'pct') {
        if (!v.only || v.f) return `"${v.label}" needs the answer it is the share of, and no number`;
      } else if (v.fn === 'since') {
        if (v.f) return `"${v.label}" counts days, so it reads no number`;
      } else {
        if (v.fn && !v.f) return `"${v.label}" needs a number to add up, average or rank`;
        const loose = v.fn === 'avg' || v.fn === 'max' || v.fn === 'min' || v.fn === 'last'; // these can read a rating too
        if (v.f && loose && !(total && (total.t === 'num' || total.t === 'mins' || total.t === 'rate'))) return `"${v.label}" can only read a number, a time or a rating`;
        if (v.f && !loose && !(total && (total.t === 'num' || total.t === 'mins'))) return `"${v.label}" can only add up a number or a length of time`;
      }
    } else if (v.v === 'list') {
      const bad = onlyBad(v.only);
      if (bad) return bad;
      if (v.by && byId.get(v.by)?.t !== 'date') return `"${v.label}" can only be put in order by a date field`;
    } else if (v.v !== 'dots') {
      const bad = calcBad(v.calc);
      if (bad) return bad;
      if (v.v === 'ring' && (v.calc.fn === 'since' || v.calc.fn === 'streak' || v.calc.fn === 'last' || v.calc.fn === 'run' || v.calc.fn === 'gap' || v.calc.fn === 'until')) return 'a target ring needs a total, a count or an average';
      if (v.v === 'trend' && (v.calc.fn === 'since' || v.calc.fn === 'streak' || v.calc.fn === 'run' || v.calc.fn === 'gap' || v.calc.fn === 'until')) return 'a trend needs a total, a count or an average';
    }
  }
  if (heroes > 1) return 'only one headline block';
  if (tiles > 3) return 'up to three small numbers';
  return null;
}

/* ---------- a plan: a log the AI builder wrote ----------
   The AI never writes a finished tool. It writes a plan: two or three button questions, a pool of
   blocks, and which blocks each answer switches on. The app puts the tool together from the
   person's answers (src/recipe/plan.ts), so building needs no AI, changing it later needs no AI,
   and a field keeps its id, which keeps the entries already logged. */
export const PlanZ = z.object({
  wish: z.string().max(60), // what the person typed
  say: z.string().max(120), // what the AI is making, and anything asked for that it cannot do, shown under its first question
  noun: z.string().min(1).max(20),
  nouns: z.string().min(1).max(22),
  add: z.string().min(1).max(22),
  base: z.array(Fid).max(20), // blocks that are always on
  fields: z.array(FieldZ).min(1).max(8), // the pool of things that can be recorded
  views: z.array(z.object({ id: Fid, view: ViewZ })).max(12), // the pool of things that can be shown
  questions: z
    .array(
      z.object({
        q: z.string().min(1).max(48),
        sub: z.string().max(64),
        line: z.string().min(1).max(20), // its label on the review screen
        many: z.boolean(), // pick several
        skip: z.boolean(), // pick several: picking none is fine
        opts: z
          // `goal`, when above 0, becomes the target of the ring this option switches on, so one ring serves several targets.
          .array(z.object({ label: z.string().min(1).max(34), eg: z.string().max(46), emoji: z.string().max(8), add: z.array(Fid).max(8), goal: z.number().min(0).max(1000000000) }))
          .min(2)
          .max(5),
      }),
    )
    // None at all is fine for one of the app's own logs that the AI has changed: it had no
    // questions of the AI's to begin with, and everything it has is always on.
    .max(3),
  keep: z.boolean(), // also ask "what keeps you coming back?" and when to nudge
  names: z.array(z.string().min(1).max(28)).min(1).max(3),
  emojis: z.array(z.string().min(1).max(8)).min(1).max(12),
});
export type Plan = z.infer<typeof PlanZ>;

// An app the AI wrote from a description (0.7). The app itself, a whole HTML document, is kept beside the tool under
// `app:<tool id>`, not in the recipe: it is big, and it is replaced whole each time the person asks for a change.
const AppCfg = z.object({
  kind: z.literal('app'),
  wish: z.string().min(1).max(1500), // what they asked for, in their words: sent back to the AI with every change
});

export const CfgZ = z.discriminatedUnion('kind', [TrackerCfg, HabitsCfg, CardsCfg, BriefCfg, TasksCfg, LogCfg, AppCfg]);
export type Cfg = z.infer<typeof CfgZ>;
export type LogCfg = z.infer<typeof LogCfg>;
export type TrackerCfg = z.infer<typeof TrackerCfg>;
export type HabitsCfg = z.infer<typeof HabitsCfg>;
export type CardsCfg = z.infer<typeof CardsCfg>;
export type BriefCfg = z.infer<typeof BriefCfg>;
export type TasksCfg = z.infer<typeof TasksCfg>;

const Answer = z.union([z.string().max(60), z.array(z.string().max(60)).max(20)]);

export const ToolZ = z.object({
  v: z.literal(1),
  id: z.string().min(1).max(20),
  def: z.string().min(1).max(30), // which builder path made it
  name: z.string().min(1).max(28),
  look: LookZ,
  made: z.number(),
  a: z.record(z.string(), Answer), // the builder answers, kept so the tool can be changed later
  o: z.record(z.string(), z.string().max(200)), // anything typed under "Something else"
  cfg: CfgZ,
  plan: PlanZ.optional(), // set when the AI builder wrote this tool's questions and blocks
  fit: z.enum(['yes', 'no']).optional(), // their answer to "Is it what you wanted?"
});
export type Tool = z.infer<typeof ToolZ>;

/**
 * Returns the recipe if it is valid, or the reason it is not. `at` is where it went wrong, as key
 * names and positions only ("cfg.views.2.calc.fn"), so it can be reported without any of the person's words.
 */
export function checkTool(input: unknown): { ok: true; tool: Tool } | { ok: false; why: string; at: string } {
  const r = ToolZ.safeParse(input);
  if (r.success) {
    const why = r.data.cfg.kind === 'log' ? logProblem(r.data.cfg) : null;
    return why ? { ok: false, why, at: 'log' } : { ok: true, tool: r.data };
  }
  const first = r.error.issues[0];
  const at = first?.path.join('.') || 'recipe';
  return { ok: false, why: `${at}: ${first?.message || 'not valid'}`, at };
}
