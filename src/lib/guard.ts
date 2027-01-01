// An app that never finishes starting (a loop with no end, or one that eats the phone's memory) stops our whole app: on an
// iPhone a frame runs in the same place as the page around it. The library runs a preview of every app, so one like that
// would stop Everything again each time it was opened, with no way left to remove it (22 December 2026, tests/escape.py).
//
// So an app is noted here before it starts and crossed out once it has, and every app that is running is noted for as long as
// it runs. Leaving or hiding Everything clears both, which a stopped page cannot do. Whatever is still noted at the next
// start is what stopped us (the ones that were starting, or, if none was and the phone had to open us again by itself, every one
// that was running): its preview stays a picture until the person has opened it and it has run properly, and the library works,
// so it can be removed.
// Kept in localStorage, which is written at once (the database would still be waiting when the page stops).
import { read, write } from './store';

const KEYS = { now: 'ev-starting', live: 'ev-live' } as const;
const now = new Set<string>();
const live = new Set<string>();
let away = false;
const note = (): void => {
  try {
    for (const [set, key] of [[now, KEYS.now], [live, KEYS.live]] as const) {
      if (set.size && !away) localStorage.setItem(key, JSON.stringify([...new Set([...set].map((x) => x.slice(x.indexOf(':') + 1)))]));
      else localStorage.removeItem(key);
    }
  } catch {
    /* no storage: no guard, and nothing worse than before */
  }
};

/**
 * An app is about to run: its preview, or the app itself ('app'). The two are noted apart, because the library lies under an open app and
 * puts its previews away a moment after the app has started (24 December 2026: that crossed the open app out as well, so one that froze later
 * was never blamed, and stayed as it was in the library).
 */
export function starting(id: string, who: 'peek' | 'app' = 'peek'): void {
  now.add(who + ':' + id);
  live.add(who + ':' + id);
  note();
}
/** It has started properly. It is still noted as running. */
export function started(id: string, who: 'peek' | 'app' = 'peek'): void {
  if (now.delete(who + ':' + id)) note();
}
/** It was closed, or its preview was taken away. */
export function ended(id: string, who: 'peek' | 'app' = 'peek'): void {
  const a = now.delete(who + ':' + id);
  if (live.delete(who + ':' + id) || a) note();
}
export const stuckKey = (id: string): string => 'app-stuck:' + id;
/** It has run properly for a while: it is an app like any other again. */
export function trust(id: string): void {
  write(stuckKey(id), false);
  hits({ ...hits(), [id]: 0 });
}
// How often each app was the one that was starting when we stopped. Once may be chance: swiped away in the app switcher while the library starts its previews,
// Everything is told nothing, and the app whose turn it was is as innocent as the rest. So after one clean start its preview is tried once more; the second time it
// stays a picture until the person has opened it. (Until 1 January 2027 the first time was for good: an empty phone with a "P" on it for days.)
const HITS = 'ev-hits';
function hits(set?: Record<string, number>): Record<string, number> {
  try {
    if (set) return localStorage.setItem(HITS, JSON.stringify(Object.fromEntries(Object.entries(set).filter(([, n]) => n > 0)))), set;
    const had = JSON.parse(localStorage.getItem(HITS) || '{}') as unknown;
    return had && typeof had === 'object' && !Array.isArray(had) ? (had as Record<string, number>) : {};
  } catch {
    return {};
  }
}
export const isStuck = (id: string): boolean => read<boolean>(stuckKey(id), false) === true;

const listed = (key: string): string[] => {
  try {
    const was = JSON.parse(localStorage.getItem(key) || '[]') as unknown;
    localStorage.removeItem(key);
    return Array.isArray(was) ? was.filter((x): x is string => typeof x === 'string' && /^[a-z0-9]{2,40}$/i.test(x)).slice(0, 40) : [];
  } catch {
    return [];
  }
};

/**
 * Whether the phone opened our page again by itself, as it does at once when a page has eaten the memory. A person who swipes
 * Everything away and comes back later starts it afresh.
 */
function reopened(): boolean {
  try {
    return (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
  } catch {
    return false;
  }
}

/** At start-up: what was starting, or running, when the app last stopped. True when something was, so the app opens at home. */
export function bootGuard(): boolean {
  const first = listed(KEYS.now);
  const rest = listed(KEYS.live);
  // The ones that were only running count when the phone opened us again by itself. On a fresh start they say nothing: an iPhone
  // tells a page nothing when Everything is swiped away in the app switcher (WebKit bugs 206213 and 199854), so every app in the
  // library lost its picture until it had been opened again (22 December 2026, found by the review of 0.85.0).
  const ids = first.length ? first : reopened() ? rest : [];
  const had = hits();
  for (const id of Object.keys(had)) if (had[id] === 1 && !ids.includes(id)) write(stuckKey(id), false), (had[id] = 1.5); // a clean start: once more
  for (const id of ids) write(stuckKey(id), true), (had[id] = had[id] || reopened() ? 2 : 1); // (opened again by the phone itself: no chance)
  if (ids.length || Object.values(had).includes(1.5)) hits(had);
  const seen = (gone: boolean): void => {
    away = gone;
    note();
  };
  document.addEventListener('visibilitychange', () => seen(document.visibilityState === 'hidden'));
  window.addEventListener('pagehide', () => seen(true));
  window.addEventListener('pageshow', () => seen(false));
  return ids.length > 0;
}

let queue: Promise<void> = Promise.resolve();
/**
 * One preview starts at a time, so a stop points at one app, and the page draws between them. Resolves with a function to
 * call when this one is up; the next starts then, or after two seconds whatever happens.
 */
export function myTurn(): Promise<() => void> {
  const before = queue;
  let done: () => void = () => undefined;
  queue = new Promise<void>((r) => (done = r));
  return before.then(() => {
    window.setTimeout(done, 2000);
    return done;
  });
}
