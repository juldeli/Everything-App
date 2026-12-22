// An app that never finishes starting (a loop with no end, or one that eats the phone's memory) stops our whole app: on an
// iPhone a frame runs in the same place as the page around it. The library runs a preview of every app, so one like that
// would stop Everything again each time it was opened, with no way left to remove it (22 December 2026, tests/escape.py).
//
// So an app is noted here before it starts and crossed out once it has. Leaving the app crosses everything out too, which a
// stopped page cannot do. Whatever is still noted at the next start is what stopped us: its preview stays a picture until
// the person has opened it and it has started properly, and the library works, so it can be removed.
// Kept in localStorage, which is written at once (the database would still be waiting when the page stops).
import { read, write } from './store';

const KEY = 'ev-starting';
const now = new Set<string>();
const note = (): void => {
  try {
    if (now.size) localStorage.setItem(KEY, JSON.stringify([...now]));
    else localStorage.removeItem(KEY);
  } catch {
    /* no storage: no guard, and nothing worse than before */
  }
};

export function starting(id: string): void {
  now.add(id);
  note();
}
export function started(id: string): void {
  if (now.delete(id)) note();
}
export const stuckKey = (id: string): string => 'app-stuck:' + id;
export const isStuck = (id: string): boolean => read<boolean>(stuckKey(id), false) === true;

/** At start-up: what was still starting when the app last stopped. True when something was, so the app opens at home. */
export function bootGuard(): boolean {
  let ids: string[] = [];
  try {
    const was = JSON.parse(localStorage.getItem(KEY) || '[]') as unknown;
    if (Array.isArray(was)) ids = was.filter((x): x is string => typeof x === 'string' && /^[a-z0-9]{2,40}$/i.test(x)).slice(0, 12);
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to read */
  }
  for (const id of ids) write(stuckKey(id), true);
  const left = (): void => {
    now.clear();
    note();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') left();
  });
  window.addEventListener('pagehide', left);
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
