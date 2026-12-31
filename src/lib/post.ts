// What somebody sends us from inside the app (25 December 2026; Julian: "instead of making users email us whenever they think we got it wrong,
// just make it a button that they press that notifies us"). One door for all of it: a report of an app, a "no" they think was wrong, and a phone
// that was turned off. All go to the same place as a report always did (lib/report.ts, table `reports`), which is read every day.
//
// With no connection it is kept on the phone and goes by itself later: when the connection is back, or the next time Everything is opened. Of a
// report only which app, its name, the reason and their words are kept, never the page a second time: only if the app is removed before it went is
// its page put with it (30 December 2026: such a report came with nothing to look at). After a week it is let go.
import { useSyncExternalStore } from 'react';
import { STORE, VERSION } from '../config';
import { type Reason, reportOf, sendReport } from './report';
import { read, write } from './store';
import { beforeGone, getTools } from './tools';

/** `app`: a report of an app. `no`: we said no to a wish; `ask` is that wish, which the line by the button says goes with it. `off`: this phone was turned off. */
export type Letter = { of: 'app'; id: string; reason: Reason; note: string } | { of: 'no'; ask: string } | { of: 'off' } | /** What would make it better. `about`: the app they were in, or ''. */ { of: 'idea'; note: string; about: string };
type Kept = Letter & { at: number; name?: string; /** What it was, for an app that was removed before its report went. */ was?: { what: 'app' | 'tool'; name: string; body: string } };
const KEY = 'to-send';
const WEEK = 7 * 86400000;
/** What we do with each, under "Sent." */
const SAID = { app: 'We’ll look within 24 hours.', no: 'We’ll take another look.', off: 'We’ll take another look.', idea: 'Thank you. We read every one.' };

async function put(l: Omit<Kept, 'at'> & Letter): Promise<boolean> {
  if (l.of === 'app') {
    const tool = getTools().find((t) => t.id === l.id);
    if (!tool) return sendReport({ what: 'app', reason: l.reason, name: l.name || '', body: '', ...l.was, note: l.note }); // removed since: what was wrong with it still counts
    return sendReport({ ...reportOf(tool), reason: l.reason, note: l.note }, l.id);
  }
  if (l.of === 'idea') return sendReport({ what: 'tool', reason: 'other', name: `Idea, ${VERSION}${l.name ? ', ' + l.name : ''}`, body: '', note: l.note });
  // Our server knows two things that can be reported, an app and a tool. These go as the second, and say in the note what they are.
  return sendReport(l.of === 'no' ? { what: 'tool', reason: 'other', name: 'We said no', body: l.ask, note: 'They think our no was wrong. What they asked for is with it.' } : { what: 'tool', reason: 'other', name: 'Phone turned off', body: '', note: 'They ask us to look at this phone again.' });
}

const nameOf = (id: string): string => {
  const t = getTools().find((x) => x.id === id);
  return t ? reportOf(t).name : '';
};
/** True once we have it. False: it is kept, and goes by itself. */
export async function send(l: Letter): Promise<boolean> {
  // Kept first and let go of when it has arrived: somebody may close Everything while it is on its way.
  const mine: Kept = { ...l, at: Date.now(), ...(l.of === 'app' ? { name: nameOf(l.id) } : l.of === 'idea' && l.about ? { name: nameOf(l.about) } : {}) };
  write(KEY, [...read<Kept[]>(KEY, []), mine].slice(-10));
  onWay.add(mine.at);
  const ok = await put(mine);
  onWay.delete(mine.at);
  if (ok) {
    letGo(mine);
    flew(SAID[l.of]);
  } else again();
  return ok;
}
const letGo = (l: Kept): void => write(KEY, read<Kept[]>(KEY, []).filter((x) => !(x.at === l.at && x.of === l.of)));

/** Our server may be the one that was not there: while Everything is open it is tried again, after one minute, then two, four and so on. */
let wait = 60000;
let timer = 0;
const again = (): void => {
  if (!STORE) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void sendWaiting(), wait);
  wait = Math.min(wait * 2, 3600000);
};
const onWay = new Set<number>();
beforeGone.push((id) => {
  const all = read<Kept[]>(KEY, []);
  const tool = getTools().find((t) => t.id === id);
  if (tool && all.some((l) => l.of === 'app' && l.id === id)) write(KEY, all.map((l) => (l.of === 'app' && l.id === id ? { ...l, was: reportOf(tool) } : l)));
});

let going = false;
/** Whatever is still waiting, one after another. What does not go now stays. */
export async function sendWaiting(): Promise<void> {
  if (going || !STORE || navigator.onLine === false) return;
  const all = read<Kept[]>(KEY, []).filter((l) => !onWay.has(l.at));
  if (!all.length) return;
  going = true;
  let went: Letter['of'] | '' = '';
  let left = false;
  for (const l of all) {
    const old = Date.now() - l.at > WEEK;
    if (!old && !(await put(l))) {
      left = true; // the next may well go
      continue;
    }
    letGo(l);
    if (!old) went = l.of;
  }
  going = false;
  if (left) again();
  else wait = 60000;
  if (went) flew(SAID[went]);
}
if (STORE && typeof window !== 'undefined') {
  window.addEventListener('online', () => void sendWaiting());
  window.setTimeout(() => void sendWaiting(), 4000); // once the first screen stands
}

/* ---------- the paper plane (pieces/Plane.tsx) flies only when something has really arrived ---------- */
export type Flown = { /** How many so far: 0 while none has. */ n: number; say: string };
let last: Flown = { n: 0, say: '' };
const subs = new Set<() => void>();
const flew = (say: string): void => {
  last = { n: last.n + 1, say };
  subs.forEach((f) => f());
};
export const useFlight = (): Flown =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => last,
  );
