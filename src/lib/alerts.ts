// Alerts at a thing's own time, in the iPhone app (25 December 2026: a to-do app that could only say something once a day does not remind).
// A task with a day and a time gets one then; a free trial gets one two days before it turns into a payment. Our own page works them out
// from what the app saved and leaves them with the phone: the app asks for nothing and gains no way to the phone. Only for the kinds below.
// And an app that says its days are over (Pregnancy, "I'm no longer pregnant") has its daily reminder taken away at once.
import { alertsSet, keepReminders, reminderOf, setReminder } from './native';
import { NATIVE } from '../config';
import { read, write } from './store';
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

const KINDS: Record<string, { key: string; list: (s: unknown) => Alert[] }> = {
  todo: { key: 'todo:v1', list: (s) => rows(s, 'tasks').filter((t) => !t.done).map((t) => ({ key: String(t.id), at: when(t.due, t.time), body: words(t.t) })) },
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
  if (reminderOf(id)) void setReminder({ id, name: '' }, null);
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
