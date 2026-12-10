// What the AI builder writes, made safe and turned into a tool.
//
// The AI answers a typed wish with a plan (PlanZ in types.ts): two or three button questions, a
// pool of blocks, and which blocks each answer switches on. Nothing in a plan is trusted:
//   cleanPlan() rebuilds it piece by piece and drops whatever does not fit;
//   assemble() puts the tool together from the person's answers and always ends in a valid recipe;
//   planDef() makes a plan look like any other entry in the catalog, so the builder runs it as usual.
// `npm run check` throws thousands of broken plans at this file to prove it.
import { type Ctx, type Def, KEEP, NUDGE, type Step, many, numOf, one } from './catalog';
import { type LogCfg, type Plan, PlanZ, logProblem } from './types';

type Field = LogCfg['fields'][number];
type View = LogCfg['views'][number];
type Calc = Extract<View, { v: 'big' }>['calc'];
type Only = NonNullable<Calc['only']>;
type Raw = Record<string, unknown>;

/** The builder's name for any tool made from a plan. */
export const AI_DEF = 'ailog';

/* ---------- reading untrusted values ---------- */
const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 40) : []);
const uniq = <T,>(list: T[]): T[] => list.filter((x, i) => list.indexOf(x) === i);

/** Whatever was sent, as one line of plain text: no line breaks, no hidden characters, no angle brackets. */
const tidy = (v: unknown): string =>
  (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '')
    .slice(0, 400)
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
/** Cut to length without splitting an emoji in two. */
function clip(s: string, max: number): string {
  let out = s.slice(0, max);
  const last = out.charCodeAt(out.length - 1);
  if (last >= 0xd800 && last <= 0xdbff) out = out.slice(0, -1);
  return out.replace(/[\u200d\ufe0f]+$/, '').trim();
}
const text = (v: unknown, max: number): string => clip(tidy(v), max);
/** Words that have to fit a space on the screen. Too long, and they end at a whole word, not half of one. */
function words(v: unknown, max: number): string {
  const s = tidy(v);
  if (s.length <= max) return s;
  const cut = clip(s, max);
  const at = cut.lastIndexOf(' ');
  if (at < max * 0.5) return cut;
  const edge = /[\s,;:.(–-]+$/;
  return (
    cut
      .slice(0, at)
      .replace(edge, '')
      .replace(/\s+(of|on|in|a|an|the|and|or|to|for|by|per|at|with|from|vs)$/i, '')
      .replace(edge, '') || cut
  );
}
/** A sentence, ended at a whole word with "…" if it runs long. */
function sentence(v: unknown, max: number): string {
  const s = tidy(v);
  if (s.length <= max) return s;
  const cut = clip(s, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 24)).replace(/[\s,;:.]+$/, '') + '…';
}
/** A block's id: lower-case letters and digits, starting with a letter. */
const idOf = (v: unknown): string =>
  (typeof v === 'string' ? v : '')
    .slice(0, 60)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^[0-9]+/, '')
    .slice(0, 12);
const numbers = (v: unknown): number[] => arr(v).filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
const emojiOf = (v: unknown): string => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s.length >= 1 && s.length <= 8 && /\p{Extended_Pictographic}/u.test(s) && !/[\p{L}\p{N}\s<>]/u.test(s) ? s : '';
};
const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);

const SPANS = ['day', 'week', 'month', 'year', 'all'] as const;
const FNS = ['count', 'days', 'since', 'streak', 'sum', 'avg', 'max', 'min', 'last', 'pct', 'run', 'gap', 'until'] as const;
const FILL = ['🧩', '⭐', '📌', '🎯', '📈', '🗒️', '👀', '🏆', '💡', '🔔', '📊', '✅'];

/* ---------- cleaning ---------- */
function cleanField(raw: unknown, used: Set<string>): Field | null {
  const r = obj(raw);
  const id = idOf(r.id);
  const label = words(r.label, 30);
  if (!id || used.has(id) || !label) return null;
  const skip = r.skip === true;
  if (r.t === 'pick') {
    const opts = uniq(
      arr(r.opts)
        .map((o) => words(o, 22))
        .filter(Boolean),
    ).slice(0, 6);
    // With fewer than two answers to tap, the person has to be able to add their own.
    return { t: 'pick', id, label, opts, more: r.more === true || opts.length < 2, skip };
  }
  if (r.t === 'num') {
    const unit = text(r.unit, 8);
    const money = unit === '£' || unit === '$' || unit === '€';
    const dp = money ? 2 : r.dp === 1 || r.dp === 2 ? r.dp : 0;
    // Zero is an answer (no goals, nothing won back). Below zero only where the plan says a loss is possible.
    const neg = r.neg === true;
    const quick = uniq(
      numbers(r.quick)
        .map((n) => Number(n.toFixed(dp)))
        .filter((n) => Math.abs(n) <= 1000000 && (neg || n >= 0)),
    ).slice(0, 4);
    return { t: 'num', id, label, unit, pre: money, dp, quick, skip, ...(neg ? { neg: true } : {}) };
  }
  if (r.t === 'mins') {
    // An exact time (a race, a lap) is typed as minutes and seconds, so it has no amounts to tap.
    if (r.exact === true) return { t: 'mins', id, label, quick: [], skip, exact: true };
    const quick = uniq(
      numbers(r.quick)
        .map((n) => Math.round(n))
        .filter((n) => n >= 1 && n <= 1440),
    ).slice(0, 4);
    return { t: 'mins', id, label, quick: quick.length ? quick : [15, 30, 45, 60], skip };
  }
  if (r.t === 'rate') return { t: 'rate', id, label, max: r.max === 3 || r.max === 10 ? r.max : 5, low: words(r.low, 14), high: words(r.high, 14), skip };
  if (r.t === 'yes') return { t: 'yes', id, label, skip };
  if (r.t === 'text') return { t: 'text', id, label, ph: text(r.ph, 40) || 'A few words', skip };
  if (r.t === 'date') return { t: 'date', id, label, skip };
  return null;
}

const goalOf = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 1000000000 ? v : 0);

function cleanView(raw: unknown, fields: Map<string, Field>, spare: number): View | null {
  const r = obj(raw);
  const label = words(r.label, 30);
  if (!label) return null;
  // The label is the promise. "Wins this month" is counted over this month, whatever span came
  // with it, or if none did.
  const named: (typeof SPANS)[number] | null = /\btoday\b/i.test(label)
    ? 'day'
    : /\bthis week\b/i.test(label)
      ? 'week'
      : /\bthis month\b/i.test(label)
        ? 'month'
        : /\bthis year\b/i.test(label)
          ? 'year'
          : /\b(so far|all[- ]time|overall|in total|ever)\b/i.test(label)
            ? 'all'
            : null;
  const span = named || ((SPANS as readonly unknown[]).includes(r.span) ? (r.span as (typeof SPANS)[number]) : 'all');
  const kind = (id: string) => fields.get(id)?.t;
  // "where" and "is" narrow a block to the entries with one answer ("only the wins").
  // undefined: not asked for. null: asked for but unusable, and then the block goes: a number
  // titled "Wins" must never quietly count every game.
  const onlyOf = (): Only | null | undefined => {
    const where = idOf(r.where);
    const said = typeof r.is === 'boolean' ? (r.is ? 'yes' : 'no') : tidy(r.is);
    if (!where && !said) return undefined;
    const field = fields.get(where);
    if (field?.t === 'yes') return /^(yes|y|true)$/i.test(said) ? { f: where, is: 'Yes' } : /^(no|n|false)$/i.test(said) ? { f: where, is: 'No' } : null;
    if (field?.t === 'pick') {
      const hit = field.opts.find((o) => o.toLowerCase() === said.toLowerCase());
      return hit ? { f: where, is: hit } : null;
    }
    return null;
  };
  const calc = (): Calc | null => {
    if (!(FNS as readonly unknown[]).includes(r.fn)) return null;
    const fn = r.fn as (typeof FNS)[number];
    const only = onlyOf();
    if (only === null) return null;
    const narrowed = only ? { only } : {};
    if (fn === 'pct' || fn === 'run') return only ? { fn, only } : null;
    if (fn === 'count' || fn === 'days' || fn === 'since' || fn === 'streak' || fn === 'gap') return { fn, ...narrowed };
    const f = idOf(r.f);
    const t = kind(f);
    // Days until the nearest day in a date field: nothing else reads a date.
    if (fn === 'until') return t === 'date' ? { fn, f, ...narrowed } : null;
    if (t !== 'num' && t !== 'mins' && t !== 'rate') return null;
    // Profit is what was made minus what it cost: one total with another taken away.
    const minus = idOf(r.minus);
    if (minus && (fn !== 'sum' || t !== 'num' || kind(minus) !== 'num' || minus === f)) return null;
    // Miles per litre is one total over another.
    const per = idOf(r.per);
    if (per && (fn !== 'sum' || t !== 'num' || (kind(per) !== 'num' && kind(per) !== 'mins') || per === f)) return null;
    // Shots on target out of shots taken: one total as a share of another.
    const of = idOf(r.of);
    if (of && (fn !== 'sum' || t !== 'num' || kind(of) !== 'num' || of === f || minus || per)) return null;
    return { fn, f, ...narrowed, ...(minus ? { minus } : {}), ...(per ? { per } : {}), ...(of ? { of } : {}) };
  };
  if (r.v === 'dots') return { v: 'dots', label };
  if (r.v === 'list') {
    const only = onlyOf();
    // In the order of a date field, soonest first: only if the plan names one that is a date.
    const by = idOf(r.by);
    return only === null ? null : { v: 'list', label, ...(only ? { only } : {}), ...(kind(by) === 'date' ? { by } : {}) };
  }
  if (r.v === 'top') {
    const by = idOf(r.by);
    if (kind(by) !== 'pick' && kind(by) !== 'yes') return null;
    const only = onlyOf();
    if (only === null) return null;
    const narrowed = only ? { only } : {};
    const f = idOf(r.f);
    const t = kind(f);
    // The plan says what each row shows. A table that says it adds up, averages or ranks a number
    // but names none goes, as does one asked for something no table does: its title would promise
    // what it does not show.
    if (r.fn === 'avg' || r.fn === 'max' || r.fn === 'min' || r.fn === 'last') return t === 'num' || t === 'mins' || t === 'rate' ? { v: 'top', label, by, span: r.fn === 'last' ? 'all' : span, f, fn: r.fn, ...narrowed } : null;
    // The title is the promise here too: a table called "Average mark by subject" averages, even
    // if the plan asked for totals.
    if (r.fn === 'sum' && /\b(average|avg)\b/i.test(label) && (t === 'num' || t === 'mins')) return { v: 'top', label, by, span, f, fn: 'avg', ...narrowed };
    if (r.fn === 'sum') return t === 'num' || t === 'mins' ? { v: 'top', label, by, span, f, ...narrowed } : null;
    if (r.fn === 'pct') return only ? { v: 'top', label, by, span, fn: 'pct', only } : null;
    if (r.fn === 'count') return { v: 'top', label, by, span, ...narrowed };
    if (r.fn === 'since') return { v: 'top', label, by, span: 'all', fn: 'since', ...narrowed };
    if (r.fn !== undefined && r.fn !== null && r.fn !== '') return null;
    return t === 'num' || t === 'mins' ? { v: 'top', label, by, span, f, ...narrowed } : { v: 'top', label, by, span, ...narrowed };
  }
  const c = calc();
  if (!c) return null;
  const whole = c.fn === 'since' || c.fn === 'streak' || c.fn === 'run' || c.fn === 'gap' || c.fn === 'until' ? 'all' : span;
  // For these the app writes "3 days" itself, so a headline label that starts with "days" would say it twice.
  const daysFn = c.fn === 'since' || c.fn === 'streak' || c.fn === 'days' || c.fn === 'gap' || c.fn === 'until';
  const after = daysFn ? label.replace(/^days?\s+/i, '') || label : label;
  if (r.v === 'trend') return c.fn === 'since' || c.fn === 'streak' || c.fn === 'run' || c.fn === 'gap' || c.fn === 'until' ? null : { v: 'trend', label, calc: c, by: r.by === 'week' ? 'week' : r.by === 'weekday' ? 'weekday' : 'day' };
  if (r.v === 'tile') return { v: 'tile', label, calc: c, span: whole };
  if (r.v === 'ring') {
    const goal = goalOf(r.goal) || spare; // its own target, or the first one an option gives it
    // A ring needs a target and something that adds up. Without them it is a plain headline number.
    if (!goal || c.fn === 'since' || c.fn === 'streak' || c.fn === 'last' || c.fn === 'run' || c.fn === 'gap' || c.fn === 'until') return { v: 'big', label: after, calc: c, span: whole };
    return { v: 'ring', label, calc: c, span: whole, goal, dir: r.dir === 'under' ? 'under' : 'reach' };
  }
  if (r.v === 'big') return { v: 'big', label: after, calc: c, span: whole };
  return null;
}

/** Turn whatever the AI sent into a plan the app can trust, or null if there is nothing usable in it. */
export function cleanPlan(raw: unknown, wish: string, bare = false): Plan | null {
  const r = obj(raw);
  const usedF = new Set<string>();
  const fields: Field[] = [];
  let typedOnes = 0;
  for (const x of arr(r.fields)) {
    const f = cleanField(x, usedF);
    if (!f || fields.length >= 8) continue;
    // Two typed answers at most (a name and a note, say): logging should be taps.
    if (f.t === 'text' && (typedOnes += 1) > 2) continue;
    usedF.add(f.id);
    fields.push(f);
  }
  if (!fields.length) return null;
  const byId = new Map(fields.map((f) => [f.id, f]));

  // Targets that options carry, by the id they switch on: a ring may have no target of its own.
  const spare = new Map<string, number>();
  for (const q of arr(r.questions))
    for (const o of arr(obj(q).opts)) {
      const g = goalOf(obj(o).goal);
      if (g) for (const id of arr(obj(o).add).map(idOf)) if (!spare.has(id)) spare.set(id, g);
    }

  const usedV = new Set<string>();
  const views: Plan['views'] = [];
  for (const x of arr(r.views)) {
    const id = idOf(obj(x).id);
    const view = cleanView(x, byId, spare.get(id) || 0);
    if (!id || usedV.has(id) || !view || views.length >= 12) continue;
    usedV.add(id);
    views.push({ id, view });
  }
  const known = (id: string) => usedF.has(id) || usedV.has(id);
  const ids = (v: unknown, max: number) => uniq(arr(v).map(idOf).filter(known)).slice(0, max);

  const questions: Plan['questions'] = [];
  for (const x of arr(r.questions)) {
    const qr = obj(x);
    const q = words(qr.q, 48);
    const isMany = qr.many === true;
    const seen = new Set<string>();
    const opts: Plan['questions'][number]['opts'] = [];
    for (const o of arr(qr.opts)) {
      const or = obj(o);
      const label = words(or.label, 34);
      if (!label || seen.has(label.toLowerCase()) || opts.length >= (isMany ? 5 : 4)) continue;
      seen.add(label.toLowerCase());
      opts.push({ label, eg: words(or.eg, 46), emoji: emojiOf(or.emoji), add: ids(or.add, 8), goal: goalOf(or.goal) });
    }
    if (!q || opts.length < 2 || questions.length >= 3) continue;
    questions.push({ q, sub: words(qr.sub, 64), line: words(qr.line, 20) || 'Choice', many: isMany, skip: isMany && qr.skip === true, opts });
  }
  // A plan with no questions is no plan, except for one of the app's own logs sent to be changed
  // (`bare`): it never had any, and comes back with everything it has always on.
  if (!questions.length && !bare) return null;

  // A question that must be answered but that nothing switches on was meant to be asked every time
  // ("What did you trade?" in a trading journal). Only fields: a stray number or table stays off,
  // since nothing says the person wanted it.
  const reached = new Set([...ids(r.base, 20), ...questions.flatMap((q) => q.opts.flatMap((o) => o.add))]);
  const stray = fields.filter((f) => !f.skip && !reached.has(f.id)).map((f) => f.id);

  const title = cap(words(wish, 28)) || 'My log';
  const names = uniq(
    arr(r.names)
      .map((n) => words(n, 28))
      .filter(Boolean),
  ).slice(0, 3);
  const emojis = uniq([...arr(r.emojis).map(emojiOf).filter(Boolean), ...FILL]).slice(0, 12);
  const plan = {
    wish: text(wish, 60),
    say: sentence(r.say, 120),
    noun: words(r.noun, 20).toLowerCase() || 'entry',
    nouns: words(r.nouns, 22).toLowerCase() || 'entries',
    add: cap(words(r.add, 22)) || 'Log one',
    base: uniq([...ids(r.base, 20), ...stray]).slice(0, 20),
    fields,
    views,
    questions,
    keep: r.keep === true,
    names: names.length ? names : [title],
    emojis,
  };
  const checked = PlanZ.safeParse(plan);
  return checked.success ? checked.data : null;
}

/* ---------- from a plan and the person's answers to a recipe ---------- */
const isHero = (v: View): v is Extract<View, { v: 'big' | 'ring' }> => v.v === 'big' || v.v === 'ring';

export function assemble(plan: Plan, c: Ctx): LogCfg {
  // Which blocks are on: the ones that are always on, plus the ones each picked answer adds.
  const on = new Set(plan.base);
  const lead: string[] = []; // what the pick-one answers switched on, the latest question first
  const target = new Map<string, number>(); // a picked answer's target, for the ring it switches on
  plan.questions.forEach((q, i) => {
    const picked = q.many ? many(c, 'q' + i) : [one(c, 'q' + i)];
    // "Another number": the person's own target for the ring the question's goals are for.
    const own = picked[0] === 'other' ? ownTarget(plan, i) : null;
    if (own) {
      for (const id of own.add) on.add(id);
      const n = numOf(c, 'q' + i, 0);
      if (n > 0) target.set(own.ring, own.hours ? Math.round(n * 60) : n);
      lead.unshift(...own.add);
    }
    q.opts.forEach((o, k) => {
      if (!picked.includes('o' + k)) return;
      for (const id of o.add) {
        on.add(id);
        if (o.goal > 0) target.set(id, o.goal);
      }
      if (!q.many) lead.unshift(...o.add);
    });
  });
  // "Show me this first" only works if what it reads is being recorded. So asking to see a number
  // switches on the questions it needs, whatever the plan forgot to say.
  const reads = (v: View): string[] => {
    if (v.v === 'dots') return [];
    if (v.v === 'list') return [v.only?.f, v.by].filter((x): x is string => !!x);
    if (v.v === 'top') return [v.by, v.f, v.only?.f].filter((x): x is string => !!x);
    return [v.calc.f, v.calc.minus, v.calc.per, v.calc.of, v.calc.only?.f].filter((x): x is string => !!x);
  };
  for (const id of lead) for (const f of reads(plan.views.find((x) => x.id === id)?.view || { v: 'dots', label: '' })) on.add(f);

  let fields = plan.fields.filter((f) => on.has(f.id)).slice(0, 6);
  if (!fields.length) fields = [plan.fields[0]];
  const shell = { kind: 'log' as const, noun: plan.noun, nouns: plan.nouns, add: plan.add, fields, mo: 'plain' as const, nudge: 'none' as const };
  // A block only stays if everything it reads is being recorded.
  const fits = (v: View): boolean => logProblem({ ...shell, views: [v] }) === null;
  const chosen = plan.views
    .filter((x) => on.has(x.id) && fits(x.view))
    .map((x) => (x.view.v === 'ring' && target.has(x.id) ? { id: x.id, view: { ...x.view, goal: target.get(x.id) as number } } : x));

  // The headline is what the person's latest pick-one answer asked to see. "See this first" is
  // sometimes written as a small number: then that number is promoted to the headline.
  const heroes = chosen.filter((x) => isHero(x.view));
  const asked = lead.map((id) => chosen.find((x) => x.id === id && (isHero(x.view) || x.view.v === 'tile'))).find(Boolean);
  const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
  const hero: View =
    asked && isHero(asked.view)
      ? asked.view
      : asked && asked.view.v === 'tile'
        ? { v: 'big', label: lower(asked.view.label), calc: asked.view.calc, span: asked.view.span }
        : heroes[0]?.view || { v: 'big', label: 'this week', calc: { fn: 'count' }, span: 'week' };

  const tiles: View[] = chosen.filter((x) => x.view.v === 'tile' && x !== asked).map((x) => x.view);
  // A second headline that lost out still earns a small number.
  for (const x of heroes) if (x.view !== hero && isHero(x.view) && tiles.length < 3) tiles.push({ v: 'tile', label: cap(x.view.label), calc: x.view.calc, span: x.view.span });
  const countOf = (span: 'week' | 'month' | 'all', label: string): View => ({ v: 'tile', label, calc: { fn: 'count' }, span });
  const heroIs = (span: string) => isHero(hero) && hero.calc.fn === 'count' && hero.span === span;
  if (!tiles.length) tiles.push(...[countOf('week', 'This week'), countOf('month', 'This month'), countOf('all', 'All time')].filter((t) => t.v === 'tile' && !heroIs(t.span)).slice(0, 2));

  // Charts and tables, with any the pick-one answers asked for at the front: the first one sits on the main screen.
  // A list is the tool's working surface, so it goes ahead of charts unless the person asked to see one of those first.
  const rank = (x: { id: string; view: View }): number => (lead.includes(x.id) ? 2 : x.view.v === 'list' ? 1 : 0);
  const panels: View[] = chosen
    .filter((x) => x.view.v === 'top' || x.view.v === 'trend' || x.view.v === 'dots' || x.view.v === 'list')
    .sort((a, b) => rank(b) - rank(a))
    .map((x) => x.view);
  if (!panels.length) panels.push({ v: 'trend', label: `${cap(plan.nouns)} each day`.slice(0, 30), calc: { fn: 'count' }, by: 'day' }, { v: 'dots', label: 'This month' });
  // A tool always has a chart over time. If the plan gave none, it is the headline number week by
  // week when that is a plain total or average, and the entries week by week otherwise.
  if (!panels.some((p) => p.v === 'trend') && panels.length < 6) {
    const c0 = isHero(hero) ? hero.calc : undefined;
    const f0 = c0?.f ? fields.find((x) => x.id === c0.f) : undefined;
    if (c0 && f0 && (c0.fn === 'sum' || c0.fn === 'avg') && !c0.minus && !c0.per && !c0.of && !c0.only) {
      const what = c0.fn === 'avg' ? 'Average' : f0.t === 'mins' ? 'Time' : f0.t === 'num' && f0.unit && !f0.pre ? cap(f0.unit) : 'Total';
      panels.push({ v: 'trend', label: `${what} each week`.slice(0, 30), calc: { fn: c0.fn, f: f0.id }, by: 'week' });
    } else panels.push({ v: 'trend', label: `${cap(plan.nouns)} each week`.slice(0, 30), calc: { fn: 'count' }, by: 'week' });
  }

  const keeps = plan.keep;
  const mo = one(c, 'mo');
  const nudge = one(c, 'nudge');
  return {
    ...shell,
    views: [hero, ...tiles.slice(0, 3), ...panels.slice(0, 6)],
    mo: keeps && (mo === 'streak' || mo === 'rings' || mo === 'plant') ? mo : 'plain',
    nudge: keeps && (nudge === 'am' || nudge === 'noon' || nudge === 'pm') ? nudge : 'none',
  };
}

/** When a pick-one question offers a target for a ring, the person may type their own instead.
 *  Says which ring, what else those options switch on, and whether the target is a time (typed in hours). */
function ownTarget(plan: Plan, i: number): { ring: string; add: string[]; hours: boolean; unit: string; pre: boolean } | null {
  const q = plan.questions[i];
  if (!q || q.many || q.opts.length > 4) return null;
  const ringOf = (ids: string[]) => ids.find((id) => plan.views.find((x) => x.id === id)?.view.v === 'ring');
  const first = q.opts.find((o) => o.goal > 0 && ringOf(o.add));
  const ring = first ? ringOf(first.add) : undefined;
  if (!first || !ring) return null;
  const view = plan.views.find((x) => x.id === ring)?.view;
  const f = view && view.v === 'ring' && view.calc.f ? plan.fields.find((x) => x.id === view.calc.f) : undefined;
  const hours = f?.t === 'mins';
  return { ring, add: first.add, hours, unit: hours ? 'hours' : f?.t === 'num' ? f.unit : '', pre: f?.t === 'num' ? f.pre : false };
}

/* ---------- changing a tool that already exists ---------- */

/** A cleaned plan back in the words the AI writes, so it can be shown its own work and asked to change it.
 *  Keys are in the order the AI's answer shape lists them. */
export function rawOf(plan: Plan): Raw {
  const narrowed = (o?: Only) => (o ? { where: o.f, is: o.is } : {});
  const fields = plan.fields.map((f): Raw => {
    if (f.t === 'pick') return { t: f.t, id: f.id, label: f.label, opts: f.opts, more: f.more, skip: f.skip };
    if (f.t === 'num') return { t: f.t, id: f.id, label: f.label, unit: f.unit, dp: f.dp, quick: f.quick, ...(f.neg ? { neg: true } : {}), skip: f.skip };
    if (f.t === 'mins') return { t: f.t, id: f.id, label: f.label, ...(f.exact ? { exact: true } : { quick: f.quick }), skip: f.skip };
    if (f.t === 'rate') return { t: f.t, id: f.id, label: f.label, max: f.max, low: f.low, high: f.high, skip: f.skip };
    if (f.t === 'text') return { t: f.t, id: f.id, label: f.label, ...(f.ph && f.ph !== 'A few words' ? { ph: f.ph } : {}), skip: f.skip };
    return { t: f.t, id: f.id, label: f.label, skip: f.skip };
  });
  const views = plan.views.map(({ id, view: v }): Raw => {
    if (v.v === 'dots') return { v: v.v, id, label: v.label };
    if (v.v === 'list') return { v: v.v, id, label: v.label, ...(v.by ? { by: v.by } : {}), ...narrowed(v.only) };
    if (v.v === 'top') return { v: v.v, id, label: v.label, fn: v.fn || (v.f ? 'sum' : 'count'), ...(v.f ? { f: v.f } : {}), by: v.by, span: v.span, ...narrowed(v.only) };
    const c = v.calc;
    const sum = { fn: c.fn, ...(c.f ? { f: c.f } : {}), ...(c.minus ? { minus: c.minus } : {}), ...(c.per ? { per: c.per } : {}), ...(c.of ? { of: c.of } : {}) };
    if (v.v === 'trend') return { v: v.v, id, label: v.label, ...sum, by: v.by, ...narrowed(c.only) };
    if (v.v === 'ring') return { v: v.v, id, label: v.label, ...sum, span: v.span, goal: v.goal, dir: v.dir, ...narrowed(c.only) };
    return { v: v.v, id, label: v.label, ...sum, span: v.span, ...narrowed(c.only) };
  });
  const questions = plan.questions.map((q) => ({
    q: q.q,
    ...(q.sub ? { sub: q.sub } : {}),
    line: q.line,
    many: q.many,
    skip: q.skip,
    opts: q.opts.map((o) => ({ label: o.label, eg: o.eg, emoji: o.emoji, add: o.add, ...(o.goal > 0 ? { goal: o.goal } : {}) })),
  }));
  return { kind: 'log', say: plan.say, noun: plan.noun, nouns: plan.nouns, add: plan.add, fields, views, base: plan.base, questions, keep: plan.keep, names: plan.names, emojis: plan.emojis };
}

/** A log the AI did not make (one of the app's own logs, or the tap-together one), written out the
 *  way the AI writes plans, so that it too can be sent to the AI to be changed. It has no questions:
 *  everything it records and shows is simply there, so all of it is in "base". */
export function rawOfCfg(cfg: LogCfg, name: string): { raw: Raw; fields: Field[]; views: { id: string }[] } {
  const views = cfg.views.map((view, i) => ({ id: `${view.v}${i + 1}`, view }));
  const base = [...cfg.fields.map((f) => f.id), ...views.map((v) => v.id)];
  const asPlan = { say: '', noun: cfg.noun, nouns: cfg.nouns, add: cfg.add, fields: cfg.fields, views, base, questions: [], keep: cfg.mo !== 'plain' || cfg.nudge !== 'none', names: [name], emojis: [] } as unknown as Plan;
  return { raw: rawOf(asPlan), fields: cfg.fields, views };
}

/** The AI's rewrite of a tool, made safe for what is already logged. Entries are stored under field
 *  ids, so a field that keeps its id must keep its kind (or the old answers would be read as
 *  something else) and, for tap-an-answer fields, its old answers (or "wins" would stop counting
 *  the wins already logged). A field whose kind changed is given a new id instead. */
export function carry(old: { fields: Field[]; views: { id: string }[] }, raw: unknown): Raw {
  const r = { ...obj(raw) };
  const was = new Map(old.fields.map((f) => [f.id, f]));
  const taken = new Set<string>([...old.fields.map((f) => f.id), ...old.views.map((v) => v.id), ...arr(r.fields).map((f) => idOf(obj(f).id)), ...arr(r.views).map((v) => idOf(obj(v).id))]);
  const renamed = new Map<string, string>();
  r.fields = arr(r.fields).map((x) => {
    const f = { ...obj(x) };
    const id = idOf(f.id);
    const before = was.get(id);
    if (!before) return f;
    if (before.t !== f.t) {
      let fresh = '';
      for (let n = 2; n < 60 && !fresh; n += 1) if (!taken.has(`${id.slice(0, 10)}${n}`)) fresh = `${id.slice(0, 10)}${n}`;
      if (fresh) {
        taken.add(fresh);
        renamed.set(id, fresh);
        f.id = fresh;
      }
      return f;
    }
    if (before.t === 'pick') {
      const now = arr(f.opts).filter((o): o is string => typeof o === 'string');
      const lower = new Set(now.map((o) => o.toLowerCase()));
      // Old answers first, so none of them is the one cut off if the list runs over.
      f.opts = [...before.opts, ...now.filter((o) => !before.opts.some((b) => b.toLowerCase() === o.toLowerCase()))];
      if (before.more || before.opts.some((b) => !lower.has(b.toLowerCase()))) f.more = f.more === true || before.more;
    }
    return f;
  });
  if (!renamed.size) return r;
  const to = (v: unknown): unknown => (typeof v === 'string' && renamed.has(idOf(v)) ? renamed.get(idOf(v)) : v);
  r.views = arr(r.views).map((x) => {
    const v = { ...obj(x) };
    for (const k of ['f', 'minus', 'per', 'of', 'by', 'where']) if (k in v) v[k] = to(v[k]);
    return v;
  });
  r.base = arr(r.base).map(to);
  r.questions = arr(r.questions).map((x) => {
    const q = { ...obj(x) };
    q.opts = arr(q.opts).map((y) => ({ ...obj(y), add: arr(obj(y).add).map(to) }));
    return q;
  });
  return r;
}

/* ---------- a plan as a catalog entry ---------- */
const made = new WeakMap<Plan, Def>();

/** The same plan always gives the same entry, so the builder can tell nothing changed between screens. */
export function planDef(plan: Plan): Def {
  const had = made.get(plan);
  if (had) return had;
  const steps: Step[] = plan.questions.map((q, i) => ({
    id: 'q' + i,
    ch: 'setup',
    q: q.q,
    // Under the first question: what the AI took the wish to mean, so the person can see it understood.
    sub: (i === 0 && plan.say) || q.sub || (q.many ? (q.skip ? 'Pick any, or none.' : 'Pick any that fit.') : undefined),
    type: q.many ? 'many' : 'one',
    ...(q.many ? { min: q.skip ? 0 : 1 } : {}),
    line: q.line,
    opts: q.opts.map((o, k) => ({ id: 'o' + k, label: o.label, ...(o.eg ? { eg: o.eg } : {}), ...(o.emoji ? { emoji: o.emoji } : {}) })),
    ...(ownTarget(plan, i)
      ? { other: { label: 'Another number', title: 'Your target', kind: 'number' as const, min: 1, max: 1000000, dp: 1, ...(ownTarget(plan, i)?.unit ? { unit: ownTarget(plan, i)?.unit, unitFirst: ownTarget(plan, i)?.pre } : {}) } }
      : {}),
  }));
  if (plan.keep) steps.push(KEEP, NUDGE);
  const def: Def = {
    id: AI_DEF,
    label: plan.names[0],
    emoji: plan.emojis[0],
    eg: '',
    steps,
    names: () => plan.names,
    emojis: plan.emojis,
    build: (c) => assemble(plan, c),
    parts: (c) => {
      const cfg = assemble(plan, c);
      const shown = cfg.views.filter((v) => v.v !== 'tile').map((v) => cap(v.label));
      return uniq([cap(plan.add), ...shown]).slice(0, 3);
    },
    plan,
  };
  made.set(plan, def);
  return def;
}
