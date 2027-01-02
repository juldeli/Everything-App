// The person's tools (recipes) and each tool's own data.
import { useCallback } from 'react';
import { has, read, remove, storedKeys, useStore, write } from './store';
import { type Hue, type Tool, checkTool } from '../recipe/types';
import { alertsSet, type Reminder, reminderOf, setReminder, unring } from './native';
import { APP_LINKS } from '../config';

const NONE: Tool[] = [];

export const getTools = (): Tool[] => read<Tool[]>('tools', NONE);
export const useTools = (): Tool[] => useStore<Tool[]>('tools', NONE);

const HELD_MOST = 50;

/**
 * Runs when the app starts. A saved tool that is not a valid recipe can never reach a screen, so it
 * is taken off the home screen. It is never thrown away: it is set aside under 'tools-held', with
 * everything logged in it left where it was, and every start tries the held ones again. So if a new
 * version ever fails to read what an older one saved, the next version that can read it puts the
 * tool back as it was.
 * Returns how many were set aside and how many came back, for the maker to hear about (no words of
 * the person's are in it: only counts, the kind of tool, and where the recipe went wrong).
 */
export function cleanTools(): { held: number; back: number; def: string; at: string } {
  const raw = read<unknown>('tools', NONE);
  const list = Array.isArray(raw) ? raw : [];
  const was = read<unknown>('tools-held', NONE);
  const held = Array.isArray(was) ? was : [];
  const good: Tool[] = [];
  const bad: unknown[] = [];
  let def = '';
  let at = '';
  for (const t of list) {
    const r = checkTool(t);
    if (r.ok) good.push(r.tool);
    else {
      bad.push(t);
      const d = (t as { def?: unknown } | null)?.def;
      if (!at) [def, at] = [typeof d === 'string' && /^[a-z]{2,12}$/.test(d) ? d : 'unknown', r.at.slice(0, 60)];
    }
  }
  const back: Tool[] = [];
  const still: unknown[] = [];
  for (const t of held) {
    const r = checkTool(t);
    if (!r.ok) still.push(t);
    else if (![...good, ...back].some((g) => g.id === r.tool.id)) back.push(r.tool);
  }
  if (bad.length || back.length || !Array.isArray(raw)) write('tools', [...good, ...back]);
  if (bad.length || still.length !== held.length) write('tools-held', [...still, ...bad].slice(-HELD_MOST));
  return { held: bad.length, back: back.length, def, at };
}

/** The list of the apps is gone, and both copies of it with it, while the apps themselves are still there, each in a file of its own: the list is made
 *  again from them, under the names their pages have (2 January 2027). Nothing, as on a new phone, where there is a list or there are no apps. */
export async function listAgain(): Promise<number> {
  const ids = has('tools') ? [] : storedKeys().filter((k) => k.startsWith('app:')).map((k) => k.slice(4));
  if (!ids.length) return 0;
  const { conceptOf, nameOf, nearestHue } = await import('./make');
  const away = new Set([...getGone().map((g) => g.tool.id), ...read<{ id?: string }[]>('tools-held', []).map((t) => t?.id)]);
  const found = ids.flatMap((id, i): Tool[] => {
    const html = read<unknown>('app:' + id, '');
    if (away.has(id) || typeof html !== 'string' || html.length < 400) return [];
    const t = checkTool({ v: 1, id, def: 'app', name: nameOf(html) || 'My app', look: { hue: nearestHue(conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: i % 8 }, made: Date.now() - i * 1000, a: {}, o: {}, cfg: { kind: 'app', wish: 'My app' } });
    return t.ok ? [t.tool] : [];
  });
  if (found.length) write('tools', found);
  return found.length;
}

export function saveTool(t: Tool): void {
  const all = getTools();
  write('tools', all.some((x) => x.id === t.id) ? all.map((x) => (x.id === t.id ? t : x)) : [...all, t]);
}

// Everything kept beside an app the AI wrote: its page, the one before it, and every answer, colour, row brought in and
// yes the person gave it. All of it goes when the app is deleted for good (until 22 December the rows brought in, and more, stayed).
const BESIDE = ['app', 'app-prev', 'app-past', 'app-plan', 'app-plan-prev', 'app-setup', 'app-reveal', 'app-moment', 'app-import', 'app-font', 'app-accent', 'app-tour', 'app-ideas-used', 'app-ideas-off', 'app-place', 'app-ai', 'app-stuck', 'app-left', 'app-left-ok', 'app-room', 'app-reported', 'reminder-was', 'try-hint', 'app-top', 'app-kind', ...(APP_LINKS ? ['app-link'] : [])];

/** Told of an app just before it goes, while its page is still there: a report of it that waits for a signal takes the page with it (lib/post.ts). */
export const beforeGone: ((id: string) => void)[] = [];

/** A removed app waits with everything in it for 30 days, as a deleted photo does on an iPhone (1 January 2027). Until then a slip of the finger lost a
 *  year of somebody's weight for good. `place`: where it stood in the list. `rem`: its daily reminder. */
export type Gone = { tool: Tool; at: number; place: number; rem?: Reminder };
const GONE = 'tools-gone';
const NO_GONE: Gone[] = [];
export const GONE_DAYS = 30;
const DAY = 86400000;
export const getGone = (): Gone[] => read<Gone[]>(GONE, NO_GONE);
export const useGone = (): Gone[] => useStore<Gone[]>(GONE, NO_GONE);
/** How many days are left for it, one at least. */
export const daysLeft = (g: Gone): number => Math.max(1, Math.min(GONE_DAYS, Math.ceil(GONE_DAYS - (Date.now() - g.at) / DAY)));

function off(id: string): void {
  for (const f of beforeGone) f(id);
  if (reminderOf(id)) void setReminder({ id, name: '' }, null); // however it is removed, its daily reminder stops
  void alertsSet({ id, name: '' }, []);
  void unring(id);
}

export function removeTool(id: string): void {
  const all = getTools();
  const place = all.findIndex((t) => t.id === id);
  if (place < 0) return;
  const rem = reminderOf(id);
  off(id);
  write(GONE, [{ tool: all[place], at: Date.now(), place, ...(rem && { rem }) }, ...getGone().filter((g) => g.tool.id !== id)]);
  write('tools', all.filter((t) => t.id !== id));
}

/** Back where it stood, with everything in it. */
export function restoreTool(id: string): void {
  const g = getGone().find((x) => x.tool.id === id);
  if (!g) return;
  const all = getTools().filter((t) => t.id !== id);
  all.splice(Math.min(g.place, all.length), 0, g.tool);
  write('tools', all);
  write(GONE, getGone().filter((x) => x.tool.id !== id));
  if (g.rem) void setReminder(g.tool, g.rem);
}

/** For good: the app, what it saved and everything beside it. */
export function deleteTool(id: string): void {
  off(id);
  if (getTools().some((t) => t.id === id)) write('tools', getTools().filter((t) => t.id !== id));
  if (getGone().some((g) => g.tool.id === id)) write(GONE, getGone().filter((g) => g.tool.id !== id));
  remove('d:' + id);
  for (const k of BESIDE) remove(k + ':' + id);
}

/** At every start: what has waited its 30 days goes. */
export function emptyGone(): void {
  for (const g of getGone()) if (Date.now() - g.at > GONE_DAYS * DAY) deleteTool(g.tool.id);
}

/** A tool's own data, with a setter that takes the next value or an updater. */
export function useData<T>(id: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const key = 'd:' + id;
  const value = useStore<T>(key, fallback);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const cur = read<T>(key, fallback);
      write(key, typeof next === 'function' ? (next as (prev: T) => T)(cur) : next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set];
}

/* ---------- theme: a tool floods the whole screen with its colour ---------- */
const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let lastTheme: { hue: Hue | null; mode: 'auto' | 'light' | 'dark' } = { hue: null, mode: 'auto' };

export function applyTheme(hue: Hue | null = null, mode: 'auto' | 'light' | 'dark' = 'auto'): void {
  lastTheme = { hue, mode };
  const dark = mode === 'dark' || (mode === 'auto' && !!mq?.matches);
  const el = document.documentElement;
  if (dark) el.dataset.dark = '1';
  else delete el.dataset.dark;
  if (hue) el.dataset.hue = hue;
  else delete el.dataset.hue;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#000000' : '#ffffff'));
}
mq?.addEventListener?.('change', () => applyTheme(lastTheme.hue, lastTheme.mode));
