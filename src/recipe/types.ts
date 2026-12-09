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
  pace: z.number().int().min(1).max(50),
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

export const CfgZ = z.discriminatedUnion('kind', [TrackerCfg, HabitsCfg, CardsCfg, BriefCfg, TasksCfg]);
export type Cfg = z.infer<typeof CfgZ>;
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
  fit: z.enum(['yes', 'no']).optional(), // their answer to "Is it what you wanted?"
});
export type Tool = z.infer<typeof ToolZ>;

/** Returns the recipe if it is valid, or the reason it is not. */
export function checkTool(input: unknown): { ok: true; tool: Tool } | { ok: false; why: string } {
  const r = ToolZ.safeParse(input);
  if (r.success) return { ok: true, tool: r.data };
  const first = r.error.issues[0];
  return { ok: false, why: `${first?.path.join('.') || 'recipe'}: ${first?.message || 'not valid'}` };
}
