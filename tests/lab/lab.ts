// Test tooling for the wish test. Never part of the app.
//
// Turns a plan the AI wrote into plain words that say what the app would really show, using the
// app's own cleaner (cleanPlan), so that a second model can judge the tool the way a person would
// meet it. Bundled into lab.bundle.js (npm run lab:bundle), which the "lab" server function loads.
import { cleanPlan } from '../../src/recipe/plan';
import { SYSTEM } from '../../supabase/functions/ai/prompt.ts';

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const WHEN: Record<string, string> = { day: 'today', week: 'this week', month: 'this calendar month', year: 'this calendar year', all: 'in all time' };

export type Rendered = { ok: boolean; text: string; ids: string[]; heads: string[] };

/** The tool a plan turns into, in plain words. `ids` are the things on screen; `heads` are the ones that can be the main number. */
export function render(raw: unknown, wish: string): Rendered {
  const plan = cleanPlan(raw, wish) as Any | null;
  if (!plan) return { ok: false, text: '', ids: [], heads: [] };
  const F = new Map<string, Any>(plan.fields.map((f: Any) => [f.id, f]));
  const name = (id?: string) => `"${F.get(id || '')?.label || id}"`;
  const unit = (id?: string) => {
    const f = F.get(id || '');
    return f?.t === 'num' ? (f.unit ? ` (a number in ${f.unit})` : ' (a number)') : f?.t === 'mins' ? ' (a length of time)' : f?.t === 'rate' ? ` (a rating out of ${f.max})` : '';
  };

  // Where each block is switched on: always, or by a setup option.
  const base = new Set<string>(plan.base);
  const via = new Map<string, Set<string>>();
  const lead = new Set<string>();
  const on = (id: string, label: string) => via.set(id, (via.get(id) || new Set()).add(`"${label}"`));
  const V = new Map<string, Any>(plan.views.map((x: Any) => [x.id, x.view]));
  const reads = (v: Any): string[] => [v?.calc?.f, v?.calc?.minus, v?.calc?.per, v?.calc?.only?.f, v?.by && v.v === 'top' ? v.by : '', v?.f, v?.only?.f].filter((x) => typeof x === 'string' && F.has(x));
  for (const q of plan.questions)
    for (const o of q.opts)
      for (const id of o.add) {
        on(id, o.label);
        if (!q.many) {
          lead.add(id);
          // A pick-one answer also switches on whatever its number reads.
          for (const f of reads(V.get(id))) on(f, o.label);
        }
      }
  const reach = (id: string) => base.has(id) || via.has(id);
  const when = (id: string) => (base.has(id) ? 'Always there.' : `There if the person picks the setup option ${[...(via.get(id) || [])].join(' or ')}.`);

  const only = (o?: Any) => (o ? `, counting only entries where ${name(o.f)} is "${o.is}"` : '');
  const what = (c: Any, span: string, bucket = ''): string => {
    const s = bucket || `logged ${WHEN[span] || WHEN.all}`;
    switch (c.fn) {
      case 'count':
        return `the NUMBER OF ENTRIES ${s}${only(c.only)}`;
      case 'days':
        return `the number of different DAYS that have at least one entry${only(c.only)}, ${bucket || WHEN[span] || WHEN.all}`;
      case 'since':
        return `the number of days since the most recent entry${only(c.only)} (until there is one: days since the tool was made)`;
      case 'gap':
        return `the AVERAGE NUMBER OF DAYS from one entry to the next${only(c.only)}, over all time`;
      case 'until':
        return `the number of DAYS FROM TODAY UNTIL the nearest coming day in ${name(c.f)}${only(c.only)} (0 on the day itself, nothing if none is coming)`;
      case 'streak':
        return `the number of DAYS in a row, up to today, that have at least one entry${only(c.only)}. It is about days with an entry, never about answers in a row`;
      case 'run':
        return `how many of the most recent entries in a row have ${name(c.only?.f)} answered "${c.only?.is}"`;
      case 'sum':
        return `the TOTAL of ${name(c.f)}${unit(c.f)} added up over entries ${s}${only(c.only)}${c.minus ? `, MINUS the total of ${name(c.minus)}` : ''}${c.per ? `, DIVIDED BY the total of ${name(c.per)}${F.get(c.per)?.t === 'mins' ? ' in hours' : ''}` : ''}${c.of ? `, AS A PERCENTAGE OF the total of ${name(c.of)}` : ''}`;
      case 'avg':
        return `the AVERAGE ${name(c.f)}${unit(c.f)} per entry, over entries ${s}${only(c.only)}`;
      case 'max':
        return `the HIGHEST single ${name(c.f)}${unit(c.f)} among entries ${s}${only(c.only)}`;
      case 'min':
        return `the LOWEST single ${name(c.f)}${unit(c.f)} among entries ${s}${only(c.only)}`;
      case 'last':
        return `the ${name(c.f)}${unit(c.f)} of the most recent entry${only(c.only)}`;
      case 'pct':
        return `the PERCENTAGE of entries ${s} whose ${name(c.only?.f)} is "${c.only?.is}" (entries that skipped that question are left out)`;
      default:
        return 'nothing';
    }
  };
  const kindOf = (f: Any): string =>
    f.t === 'pick'
      ? f.opts.length
        ? `tap one answer: ${f.opts.join(' / ')}${f.more ? ', or type their own' : ''}`
        : 'type an answer the first time, then tap it from then on'
      : f.t === 'num'
        ? `a number${f.unit ? ` in ${f.unit}` : ''}${f.neg ? ', which can be below zero' : ''}`
        : f.t === 'mins'
          ? f.exact
            ? 'an exact time in minutes and seconds'
            : 'a length of time in hours and minutes'
          : f.t === 'rate'
            ? `a rating from 1 to ${f.max}${f.low || f.high ? ` (${f.low || 'low'} to ${f.high || 'high'})` : ''}`
            : f.t === 'yes'
              ? 'yes or no'
              : f.t === 'date'
                ? 'a day picked from a calendar, which can be in the future (shown as "in 12 days, Mon 5 Jan")'
                : 'a few typed words';

  const out: string[] = [];
  out.push(`What the person was told it is: "${plan.say}"`);
  out.push(`Each entry is called a ${plan.noun}. The button to add one says "${plan.add}". Any entry can be opened later and its answers or its date changed, so something that happened on an earlier day can be logged.`);
  out.push('The tool always has a History page that lists every entry, newest first, with all its answers.');
  if (plan.keep) out.push('The app also offers this person a streak (days in a row with an entry) and a daily reminder at a time they choose.');
  out.push('');
  out.push('EACH ENTRY RECORDS (besides its date, which is always kept):');
  for (const f of plan.fields as Any[]) {
    if (!reach(f.id)) continue;
    out.push(`- ${name(f.id)}: ${kindOf(f)}.${f.skip ? ' Can be skipped.' : ''} ${when(f.id)}`);
  }
  out.push('');
  out.push('ON SCREEN:');
  const ids: string[] = [];
  const heads: string[] = [];
  for (const { id, view: v } of plan.views as Any[]) {
    if (!reach(id)) continue;
    ids.push(id);
    const daysFn = v.calc && ['since', 'streak', 'days', 'gap', 'until'].includes(v.calc.fn);
    let line = '';
    if (v.v === 'big') {
      heads.push(id);
      line = `MAIN NUMBER. It reads: "<number>${daysFn ? ' days' : ''} ${v.label}". The app shows: ${what(v.calc, v.span)}.`;
    } else if (v.v === 'ring') {
      heads.push(id);
      line = `MAIN NUMBER, drawn as a ring filling towards a target of ${v.goal} (${v.dir === 'under' ? 'the aim is to stay under it' : 'the aim is to reach it'}; a setup option sets the target, or the person types their own). Title: "${v.label}". The app shows: ${what(v.calc, v.span)}.`;
    } else if (v.v === 'tile') {
      if (lead.has(id)) heads.push(id);
      line = `${lead.has(id) ? 'Small number, or the MAIN NUMBER if its setup option is picked' : 'Small number'}. Title: "${v.label}". The app shows: ${what(v.calc, v.span)}.`;
    } else if (v.v === 'top') {
      const row =
        v.fn === 'pct'
          ? `the PERCENTAGE of that answer's entries whose ${name(v.only?.f)} is "${v.only?.is}"`
          : v.fn === 'since'
            ? `HOW MANY DAYS AGO that answer was last logged, the longest ago first`
          : v.fn === 'last'
            ? `the MOST RECENT ${name(v.f)}${unit(v.f)} logged with that answer`
          : v.fn === 'avg'
            ? `the AVERAGE ${name(v.f)}${unit(v.f)} of that answer's entries`
            : v.fn === 'max'
              ? `the HIGHEST single ${name(v.f)}${unit(v.f)} among that answer's entries`
              : v.fn === 'min'
                ? `the LOWEST single ${name(v.f)}${unit(v.f)} among that answer's entries`
                : v.f
                  ? `the TOTAL of ${name(v.f)}${unit(v.f)} for that answer`
                  : `the NUMBER OF ENTRIES with that answer`;
      line = `Table. Title: "${v.label}". One row for each answer to ${name(v.by)}, and each row shows ${row}, over entries logged ${WHEN[v.span] || WHEN.all}${v.fn === 'pct' ? '' : only(v.only)}.`;
    } else if (v.v === 'trend') {
      line =
        v.by === 'weekday'
          ? `Bar chart. Title: "${v.label}". Seven bars, Monday to Sunday, over all time, and each bar shows ${what(v.calc, 'all', 'on that day of the week')}.`
          : `Bar chart. Title: "${v.label}". One bar for each ${v.by === 'week' ? 'week' : 'day'}, and each bar shows ${what(v.calc, 'all', `in that ${v.by === 'week' ? 'week' : 'day'}`)}.`;
    } else if (v.v === 'dots') {
      line = `Calendar of this month with a dot on every day that has an entry. Title: "${v.label}".`;
    } else if (v.v === 'list') {
      line = v.by
        ? `The entries themselves as a list, in the order of ${name(v.by)}: what is coming first, soonest at the top, then what has passed${only(v.only)}. Each line ends with how far off its day is ("in 12 days"). Title: "${v.label}".`
        : `The entries themselves as a list, newest first${only(v.only)}. Title: "${v.label}".`;
    }
    out.push(`- [${id}] ${line} ${when(id)}`);
  }
  out.push('');
  out.push('SETUP QUESTIONS THE PERSON ANSWERS ONCE, BY TAPPING:');
  for (const q of plan.questions as Any[]) out.push(`- "${q.q}" (${q.many ? `pick any${q.skip ? ', or none' : ''}` : 'pick one'}): ${q.opts.map((o: Any) => `"${o.label}"${o.eg ? ` (${o.eg})` : ''}`).join('; ')}`);
  return { ok: true, text: out.join('\n'), ids, heads };
}

/** What the builder is told about the app's own tools, for judging whether sending someone to one was right. */
export function builtins(): string {
  const from = SYSTEM.indexOf('  calories:');
  const to = SYSTEM.indexOf('  Use "known" when');
  const list = from > 0 && to > from ? SYSTEM.slice(from, to).trimEnd() : '';
  // What the builder is not told, because it does not need it to choose, but a judge does.
  return `${list}
More about what each one records and shows:
  calories: each thing eaten with its calories, adding up through the day against a daily target the person sets. Protein, carbs and fat can be switched on. Foods can be searched by name.
  protein: grams added up through the day against a daily target the person sets.
  water: one tap per glass or bottle, adding up through the day against a daily target the person sets.
  weight: each weigh-in, in kilos or pounds, with a trend line.
  sleep: the hours slept each night against the amount they aim for, with an average, and optionally what got in the way.
  runs: each run with its distance in kilometres or miles, adding up to a weekly total against a weekly goal the person sets. No times or pace.
  gym: each session with what was trained and how hard it was, counted through the week against a number of sessions a week the person sets. Not the weights lifted.
  golf: each round with its score, with the best and the average.
  spend: each spend with what it was on, adding up against a weekly or monthly budget the person sets, broken down by category.
  savings: each amount put aside, adding up towards one amount the person sets.
  sales: each sale with its amount, adding up against a monthly target the person sets.
  hours: the time worked each day, by client if wanted, adding up against a weekly target the person sets. No pay or money.
  habits: a few habits, each ticked once a day on the days chosen, with a streak.
  todo: tasks, each of which can be given the day it is due. The list is grouped into Today, Soon and Later, and tasks are ticked off.
  countdown: the days to go until a date, with steps to tick off before it.
  cards: decks of flashcards the person writes, or starts from a ready-made deck, flips through and marks as known or not.
  Every one of these keeps a dated history of what was logged, and most also offer a streak and a daily reminder at a time the person chooses.`;
}
