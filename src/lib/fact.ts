// The one line under an app's name in the library (?lib=1, 23 December 2026): something true from what is saved in it, in four words at most
// ("580 ml today"). Read from the app's own drawer on this phone (`d:<id>`) as the card is drawn, and sent nowhere.
//
// Never what the picture over it says already (Julian's lead, 23 December: "state each number once").
// Only what the app itself says on its own page, worked out the way it does there: tests/lib2.py opens each of the 32 with entries in it and
// compares. Where there is nothing true to say yet (nothing drunk today, no goal set), and for every app the AI wrote, whose drawer could hold
// anything, it is when the app was last opened, or when it was made. Never days in a row: the apps that count them have them on their own page
// (lib/brings.ts), and a line of ours must not hurry anybody.
import { dayWay, firstHere, moneyHere, moneyOf } from './units';
import type { ModelId } from './models';

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter((x): x is Obj => !!x && typeof x === 'object') : []);
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v) ? +v : 0);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const DAY = 86_400_000;
const two = (n: number): string => String(n).padStart(2, '0');
/** A day as the apps write it: their own midnight, not Greenwich's. */
export const dayOf = (t: number): string => {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const shortDay = (at: number): string => new Date(at).toLocaleDateString(dayWay(), { day: 'numeric', month: 'short' });
const noon = (day: string): number => new Date(day + 'T12:00:00').getTime();
/** Days from one day to another, however many hours the clocks took off or put on between them. */
const daysTo = (from: string, to: string): number => Math.round((noon(to) - noon(from)) / DAY);
const some = (n: number, one: string, many = one + 's'): string => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
const money = (n: number, cur: string): string => {
  const c = ({ GBP: '£', USD: '$', EUR: '€' } as Record<string, string>)[cur] || (cur && cur.length < 7 ? cur : '£'); // an app keeps the sign itself: £, R$, kr
  const dp = c === moneyHere() ? moneyOf().dp : 2; // yen and won have no pennies
  return (n < 0 ? '-' : '') + c + Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
};
/** The first day of the week a moment is in: Monday, or Sunday where they live. */
const weekOf = (t: number): number => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 7 - firstHere()) % 7));
  return d.getTime();
};

/** What each app keeps, and the line it gives. '' when there is nothing true to say. `s` is its drawer, `t` now, `d` today. */
const FACTS: Record<ModelId, (s: Obj, t: number, d: string) => string> = {
  baby: (s, _t, d) => {
    const n = list(s.ev).filter((e) => ['breast', 'bottle'].includes(str(e.k)) && dayOf(num(e.t)) === d).length;
    return n ? some(n, 'feed') + ' today' : '';
  },
  books: (s) => {
    const read = list(s.books).filter((x) => x.status === 'read').length;
    return read ? some(read, 'book') + ' read' : '';
  },
  brief: (s, _t, d) => {
    const day = obj(s.day);
    const all = list(day.items);
    const done = all.filter((x) => x.done).length;
    return day.date !== d || !all.length ? '' : done ? some(done, 'task') + ' done' : some(all.length, 'task') + ' today'; // "1 of 3 done" under the weather was three of what
  },
  budget: (s, _t, d) => {
    const n = list(s.tx).filter((x) => str(x.d).startsWith(d.slice(0, 7)) && x.cat !== 'income' && num(x.amt) < 0).length;
    return n ? some(n, 'payment') : '';
  },
  calories: (s, _t, d) => {
    const n = list(obj(obj(s.days)[d]).items).reduce((a, x) => a + num(x.k), 0);
    return n ? Math.round(n).toLocaleString('en-GB') + ' kcal today' : '';
  },
  chores: (s, _t, d) => {
    const n = Object.keys(obj(obj(s.done)[d])).length;
    return !n ? '' : list(s.kids).length > 1 ? n + ' done by everyone' : some(n, 'job') + ' done today'; // its picture is the first child's own count
  },
  countdown: (s, t) => {
    const n = list(s.items).filter((x) => num(x.t) > t).length;
    return n > 1 ? n + ' dates to come' : '';
  },
  fasting: (s, t) => {
    const n = list(s.fasts).filter((x) => num(x.e) >= weekOf(t)).length;
    return n ? some(n, 'fast') + ' this week' : '';
  },
  flashcards: (s) => {
    const n = list(s.sets).reduce((a, x) => a + list(x.cards).length, 0);
    return n ? some(n, 'card') + ' in all' : ''; // its picture has how many are due
  },
  focus: (s, _t, d) => {
    const n = list(s.sessions).filter((x) => x.ok !== false && dayOf(num(x.t)) === d).reduce((a, x) => a + num(x.mins), 0);
    return n ? `${Math.round(n)} min today` : '';
  },
  golf: (s) => {
    const n = list(s.rounds).length;
    return n ? some(n, 'round') + ' played' : '';
  },
  habits: () => '', // its picture says how many, and of how many
  intervals: (s, t) => {
    const n = list(s.hist).filter((x) => num(x.at) >= weekOf(t)).length;
    return n ? some(n, 'workout') + ' this week' : '';
  },
  journal: (s, _t, d) => {
    const n = list(s.entries).length;
    return list(s.entries).some((x) => dayOf(num(x.at)) === d) ? 'Written in today' : n ? some(n, 'entry', 'entries') : '';
  },
  meals: (s, _t, d) => {
    const n = list(obj(s.plan)[d]).length;
    return n ? some(n, 'meal') + ' planned today' : '';
  },
  meditate: (s, _t, d) => {
    const n = Math.round(list(s.list).filter((x) => dayOf(num(x.t)) === d).reduce((a, x) => a + num(x.secs), 0) / 60);
    return n ? `${n} min today` : '';
  },
  periods: (s, _t, d) => {
    const last = list(s.periods).map((x) => str(x.s)).filter((x) => x && x <= d).sort().pop();
    return last ? 'Last began ' + shortDay(noon(last)) : '';
  },
  planner: (s, _t, d) => {
    const n = list(s.tasks).filter((x) => obj(x.done)[d]).length;
    return n ? n + ' done today' : '';
  },
  pregnancy: (s, _t, d) => {
    if (str(s.over)) return ''; // "I'm no longer pregnant" keeps the due date, and nothing may count down to it
    const due = str(s.due);
    const left = /^\d{4}-\d\d-\d\d$/.test(due) ? daysTo(d, due) : 0;
    return left > 0 && left < 281 ? some(left, 'day') + ' to go' : '';
  },
  quit: (s, t) => {
    const x = list(s.items).find((i) => i.id === s.cur) || list(s.items)[0];
    return !x || x.mode === 'cut' || !num(x.since) || num(x.since) > t ? '' : 'Since ' + shortDay(num(x.since));
  },
  revision: (s, _t, d) => {
    const n = list(s.subs).flatMap((x) => list(x.papers)).filter((p) => str(p.date) >= d).length;
    return n ? some(n, 'exam') + ' to go' : '';
  },
  running: (s) => {
    const n = list(s.runs).length;
    return n ? some(n, 'run') + ' so far' : '';
  },
  savings: () => '', // its picture has the sum, and how many goals
  shopping: (s) => {
    const id = str(s.cur) || str(list(s.lists)[0]?.id);
    const n = list(obj(s.items)[id]).length;
    return n ? n + ' to get' : '';
  },
  skincare: (s, _t, d) => {
    const x = obj(obj(s.done)[d]);
    const n = (Array.isArray(x.am) ? x.am.length : 0) + (Array.isArray(x.pm) ? x.pm.length : 0);
    return n ? some(n, 'step') + ' done today' : '';
  },
  sleep: (s, _t, d) => {
    const bed = num(obj(obj(s.nights)[d]).bed);
    if (!bed) return '';
    const at = new Date(bed);
    return `To bed at ${two(at.getHours())}:${two(at.getMinutes())}`;
  },
  split: (s) => {
    const n = list(s.groups).filter((g) => !g.arch).length;
    return n ? some(n, 'group') : '';
  },
  subs: (s, _t, d) => {
    const on = list(s.subs).filter((x) => !x.off && !(x.trial && str(x.tend) >= d));
    const n = on.reduce((a, x) => a + ((x.unit === 'w' ? (num(x.price) * 52) / 12 : x.unit === 'y' ? num(x.price) / 12 : num(x.price)) / (num(x.n) || 1)), 0);
    return n > 0 ? money(n, str(s.cur)) + ' a month' : '';
  },
  todo: (s) => {
    const n = list(s.tasks).filter((x) => !x.done).length;
    return n ? some(n, 'task') + ' in all' : '';
  },
  water: (s, _t, d) => {
    const n = list(s.drinks).filter((x) => dayOf(num(x.t)) === d).length;
    return n ? some(n, 'drink') + ' today' : '';
  },
  weight: (s, _t, d) => {
    // (The large number on its page is the trend, not what the scales said: a second weight under it read as a mistake.)
    const last = list(s.log).filter((x) => num(x.kg)).map((x) => str(x.d)).sort().pop();
    const ago = last ? daysTo(last, d) : -1;
    return ago === 0 ? 'Weighed in today' : ago === 1 ? 'Weighed in yesterday' : ago > 1 ? `Weighed ${ago.toLocaleString('en-GB')} days ago` : '';
  },
  workouts: (s) => {
    const n = list(s.log).length;
    return n ? some(n, 'workout') + ' so far' : '';
  },
};

/** The line for one of our own apps from what it has saved, or ''. `data` is everything in its drawer: some of them keep more than one thing. */
export function factOf(model: ModelId | '', data: unknown, now = Date.now()): string {
  const read = model && FACTS[model];
  if (!read) return '';
  const all = Object.entries(obj(data)).filter(([k]) => /:v\d+$/.test(k));
  for (const [, s] of all) {
    try {
      const say = read(obj(s), now, dayOf(now));
      if (say) return say;
    } catch {
      /* saved by an older version in another shape: say when it was opened instead */
    }
  }
  return '';
}

/** "Opened today", "Opened Monday", "Opened 3 December"; `made` when it has never been opened here. */
export function openedOf(opened: number | undefined, made: number, now = Date.now()): string {
  const at = opened || made;
  const n = daysTo(dayOf(at), dayOf(now));
  const day = n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? new Date(at).toLocaleDateString(dayWay(), { weekday: 'long' }) : new Date(at).toLocaleDateString(dayWay(), { day: 'numeric', month: 'short' });
  return (opened ? 'Opened ' : 'Made ') + day;
}
