// Alerts at a thing's own time, in the iPhone app (25 December 2026: a to-do app that could only say something once a day does not remind).
// A task with a day and a time gets one then; a free trial gets one two days before it turns into a payment. Our own page works them out
// from what the app saved and leaves them with the phone: the app asks for nothing and gains no way to the phone. Only for the kinds below.
// And an app that says its days are over (Pregnancy, "I'm no longer pregnant") has its daily reminder taken away at once.
import { type Reminder, alertsSet, keepReminders, reminderOf, setReminder } from './native';
import { NATIVE } from '../config';
import { read, remove, write } from './store';
import { modelIdOf } from './tour';
import { oursOf } from './host';
import { drawn, keptAs } from './plans';

export type Alert = { key: string; at: number; body: string; quiet?: boolean };
type Kv = Record<string, unknown>;
const rows = (v: unknown, k: string): Kv[] => {
  const s = v && typeof v === 'object' ? (v as Kv)[k] : null;
  return Array.isArray(s) ? s.filter((x): x is Kv => !!x && typeof x === 'object') : [];
};
const when = (day: unknown, time: unknown): number => {
  const d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day ?? ''));
  const t = /^(\d\d?):(\d\d)$/.exec(String(time ?? ''));
  return d && t ? new Date(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]).getTime() : NaN;
};
const before = (day: unknown, n: number): string => {
  const d = new Date(when(day, '12:00') - n * 864e5);
  return isFinite(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
};
const words = (v: unknown): string => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

// The planner's tasks at their times, for the next two weeks (30 December 2026, Julian's yes; it had times and said nothing at them). Which day a task falls
// on is worked out as its page does it (occurs in kit/models/planner.html; tests/native.py holds the two together). Waking up and going to bed stand in
// every new day by themselves and get none: the phone has a clock for the one, and nobody asked for the other.
const noon = (day: string): Date => new Date(when(day, '12:00'));
const dayOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const apart = (a: string, b: string): number => Math.round((noon(b).getTime() - noon(a).getTime()) / 864e5);
const isoDay = (day: string): number => noon(day).getDay() || 7;
export function fallsOn(t: Kv, day: string): boolean {
  const from = String(t.date ?? '');
  if (!isFinite(when(from, '12:00')) || day < from || (t.skip as Kv | undefined)?.[day]) return false;
  const r = (t.rep || {}) as { kind?: string; every?: number; end?: string; days?: number[]; dom?: number };
  const every = Math.max(1, r.every || 1);
  if (r.end && day > r.end) return false;
  if (!r.kind || r.kind === 'once') return day === from;
  if (r.kind === 'daily') return apart(from, day) % every === 0;
  if (r.kind === 'weekly') return (r.days?.length ? r.days : [isoDay(from)]).includes(isoDay(day)) && Math.floor((apart(from, day) + isoDay(from) - isoDay(day)) / 7) % every === 0;
  if (r.kind !== 'monthly') return false;
  const [a, b] = [noon(from), noon(day)];
  const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  return months % every === 0 && b.getDate() === Math.min(r.dom || a.getDate(), new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate());
}
/** On a day called off, a plan it had then (`aside` in kit/models/planner.html): it is put aside, and says nothing. */
const aside = (offs: Kv[], t: Kv, day: string): boolean => {
  const once = ((t.rep || {}) as { kind?: string }).kind ?? 'once';
  const key = once === 'once' || !once ? `${String(t.id)}@${String(t.date)}` : String(t.of || t.id);
  return offs.some((o) => day >= String(o.from) && day <= String(o.to) && Array.isArray(o.ids) && o.ids.includes(key));
};
const planned = (s: unknown): Alert[] => {
  const offs = rows(s, 'offs');
  const tasks = rows(s, 'tasks').filter((t) => t.date && t.start && !t.allDay && !/^(wake up|go to bed)$/i.test(words(t.title)));
  const d = new Date();
  return !tasks.length ? [] : Array.from({ length: 14 }, (_, i) => dayOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12))).flatMap((day) =>
    tasks.filter((t) => fallsOn(t, day) && !(t.done as Kv | undefined)?.[day] && !aside(offs, t, day)).map((t) => ({ key: `${String(t.id)} ${day}`, at: when(day, t.start), body: words(t.title) })));
};

const KINDS: Record<string, { key: string; list: (s: unknown) => Alert[] }> = {
  todo: { key: 'todo:v1', list: (s) => rows(s, 'tasks').filter((t) => !t.done).map((t) => ({ key: String(t.id), at: when(t.due, t.time), body: words(t.t) })) },
  planner: { key: 'planner:v1', list: planned },
  subs: {
    key: 'subs:v1',
    list: (s) =>
      rows(s, 'subs')
        .filter((x) => x.trial && !x.off)
        .map((x) => ({ key: String(x.id), at: when(before(x.tend, 2), '10:00'), body: `Your ${words(x.name)} free trial ends in two days.` })),
  },
};
// The apps with a timer (29 December 2026): a page stands still on a locked phone, so the phone itself says that the time is up. The kit
// leaves it as "bell" (UI.bell in kit/v1/kit.js). It says nothing while the app is in front, which has a chime of its own.
const TIMERS = ['focus', 'intervals', 'fasting', 'meditate', 'meals', 'revision', 'books', 'workouts', 'skincare', 'habits'];
type Rung = { at?: unknown; say?: unknown; here?: unknown } | null | undefined;
for (const k of TIMERS) KINDS[k] = { key: 'bell', list: (s) => (s ? [{ key: 'bell', at: Number((s as { at?: unknown }).at), body: words((s as { say?: unknown }).say), quiet: true }] : []) };
/** An app is left, and a timer that lives only in its page stops with it: so does its bell. True when there was one. */
export const dropBell = (data: Kv): boolean => !!(data.bell as Rung)?.here && ((data.bell = null), true);
/** The next ones, soonest first. An iPhone keeps 64 for the whole app, so each app has at most 20. */
export function alertsOf(kind: string, data: Kv, now = Date.now()): Alert[] {
  const k = KINDS[kind];
  if (!k) return [];
  return k.list(data[k.key]).filter((a) => a.at > now && a.body).sort((a, b) => a.at - b.at).slice(0, 20);
}
/** Only in our own pages as they came in the build, like the daily reminder (lib/host.ts): a page an AI has written or changed could fill the phone with words of its own. */
export const hasAlerts = (html: string): boolean => !!KINDS[oursOf(html) || ''];
export const alertsOff = (id: string): boolean => !!read<Record<string, true>>('alerts-off', {})[id];
export function turnAlerts(id: string, on: boolean): void {
  const all = { ...read<Record<string, true>>('alerts-off', {}) };
  if (on) delete all[id];
  else all[id] = true;
  write('alerts-off', all);
}

/** What the menu says: what this kind alerts to, in its own words. */
export const alertsName = (html: string): string => ((k) => (k === 'subs' ? 'Warn me before a trial ends' : TIMERS.includes(k) ? 'Tell me when time is up' : 'Alert me at a task’s time'))(modelIdOf(html) || '');
/** What a change takes from this app, for the note under the box: the alerts are ours to give only while the page is ours (hasAlerts). */
export const losesAlerts = (html: string): string => {
  const kind = NATIVE && hasAlerts(html) ? modelIdOf(html) : null;
  return !kind ? '' : `Once it is changed it can’t ${kind === 'todo' || kind === 'planner' ? 'alert you at a task’s time' : kind === 'subs' ? 'warn you before a trial ends' : 'tell you when time is up while your phone is locked'}. `;
};
/** The app keeps the day its days were over, as "over": it reminds of nothing any more. Only Pregnancy says so; the same word in another app is that app's own. */
export const isOver = (html: string, data: Kv): boolean => modelIdOf(html) === 'pregnancy' && Object.values(data).some((v) => !!v && typeof v === 'object' && /^\d{4}-\d\d-\d\d$/.test(String((v as Kv).over ?? '')));

const last = new Map<string, string>();
/** After every save, and when an app opens. `ask`: they have just done something, so the phone may ask them for leave, which it does once. */
export function followAlerts(tool: { id: string; name: string }, html: string, data: Kv, ask: boolean): Promise<boolean> {
  if (!NATIVE) return Promise.resolve(false);
  const kind = modelIdOf(html) || '';
  if (isOver(html, data) && reminderOf(tool.id)) void setReminder(tool, null);
  if (!KINDS[kind]) return Promise.resolve(false);
  const list = alertsOff(tool.id) || !hasAlerts(html) ? [] : alertsOf(kind, data);
  const now = tool.name + JSON.stringify(list);
  if (last.get(tool.id) === now) return Promise.resolve(true);
  last.set(tool.id, now);
  return alertsSet(tool, list, ask).then((ok) => (ok || last.delete(tool.id), ok));
}
/** Hidden after a report: it says nothing on the phone until it is shown and opened again. */
export function hushAlerts(id: string): void {
  last.delete(id);
  void alertsSet({ id, name: '' }, []);
  const at = reminderOf(id);
  if (!at) return;
  write('reminder-was:' + id, at);
  void setReminder({ id, name: '' }, null);
}
/** Shown again: the daily reminder it had comes back with it (30 December 2026: it was gone for good, and nothing said so). */
export function wakeAlerts(tool: { id: string; name: string }): void {
  const at = read<Reminder | null>('reminder-was:' + tool.id, null);
  remove('reminder-was:' + tool.id);
  if (at) void setReminder(tool, at);
}
let begun = false;
/** As Everything starts and is come back to (29 December 2026): what a phone has lost, moved to a new one or put back from a copy, is left with it
 *  again, without a word. An app is read only when nothing at all is left of the alerts it had, which is also how it is once all have rung. */
export async function keepNotes(tools: { id: string; name: string }[]): Promise<void> {
  // Everything was thrown away in the middle of a timer that lives in its page only: nobody told the phone that it had stopped.
  const t0 = begun ? undefined : tools.find((x) => x.id === read('last-open', ''));
  begun = true;
  if (t0 && !location.hash.includes('t/' + t0.id)) {
    const html = drawn(keptAs(t0.id));
    const data = hasAlerts(html) ? read<Kv>('d:' + t0.id, {}) : {};
    if (dropBell(data)) {
      write('d:' + t0.id, data);
      await followAlerts(t0, html, data, false);
    }
  }
  const gone = await keepReminders(tools);
  for (const t of tools.filter((x) => gone.includes(x.id))) {
    const html = drawn(keptAs(t.id));
    if (!hasAlerts(html)) continue;
    last.delete(t.id);
    await followAlerts(t, html, read('d:' + t.id, {}), false);
  }
}
