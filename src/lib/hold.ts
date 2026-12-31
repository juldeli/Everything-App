// An app that goes on being made when the phone cannot listen (22 December 2026, rows 10.1 and 10.2 of tests/launch.md).
//
// Making an app takes two to three minutes. An iPhone stops our page when it locks or another app comes to the front, the signal
// goes in a lift, and a page can be thrown away altogether. A step used to end with the line it came down, and about 40 US cents
// of writing with it. The server's half of this is supabase/functions/make/hold.ts: a step sent with a name goes on there without
// us. The phone's half is here, in two parts:
//
//   a step         seeThrough: asked for once. When the line breaks, the rest of that same step is asked for until it is all here.
//   a whole build  holdBuild: what came back and what they answered is kept as it happens, so a phone that was switched off opens
//                  on the same app, at the same step.
//
// Three keys on this phone, and none of them is ever sent:
//   jobs-now      the name of each step that is under way, beside a mark of what was asked for. There are no words in it.
//   build-now     the app being made: the wish, the looks and questions, what they answered, its name, what they brought in. Some
//                 of it can be personal. It goes when the app is saved and when the build is left, and after a day it is not opened.
//   server-holds  that our server knows how to do this. Until it does, everything goes the way it went before.
import { get } from 'idb-keyval';
import { LOOK, MAKE_URL, NATIVE } from '../config';
import { flushFiles } from './files';
import { isStuck, stuckKey } from './guard';
import type { Answer, Brought, Look, Q } from './make';
import type { ModelId } from './models';
import { href, parseHash } from './router';
import { read, remove, write } from './store';
import { getTools } from './tools';
import { who } from './who';

type Json = Record<string, unknown>;
type Sent = { ok: true; text: string } | { ok: false; why: string };

/* ---------- one step ---------- */

/** Steps that another comes after without the phone: what they gave stays with our server until the build is over. */
const STAYS = ['design', 'code'];

/** The steps worth it: each writes something the person waits for. (plan and replan: an app made from a description.) */
const HELD = ['ask', 'design', 'code', 'build', 'change', 'edit', 'repair', 'plan', 'replan'];
const DAY = 86_400_000;
const HOUR = 3_600_000; // how long our server keeps what nobody came back for
const JOBS = 'jobs-now';
const HOLDS = 'server-holds';

// Whether the server that answers us can do this. The app and the server go live at different minutes, so it is found out.
let server: '' | 'new' | 'old' = '';
const known = (): boolean => server === 'new' || (!server && read<boolean>(HOLDS, false) === true);
const isNew = (): void => {
  if (server === 'new') return;
  server = 'new';
  if (read<boolean>(HOLDS, false) !== true) write(HOLDS, true);
};

/** `of`: the app it is a step of. `had`: our server has said that it has it. `gone`: finished with, and it is still to be told so. */
/** `stay`: our server may need it for the step after it (handOn), so its copy is not thrown away while the build goes on, and its name is kept as long. */
type Job = { job: string; at: number; of: string; had?: true; gone?: true; stay?: true };
const jobs = (): Record<string, Job> => Object.fromEntries(Object.entries(read<Record<string, Job>>(JOBS, {}) || {}).filter(([, x]) => x && typeof x.job === 'string' && Date.now() - x.at < (x.stay ? DAY : HOUR)));
const keepJobs = (all: Record<string, Job>): void => (Object.keys(all).length ? write(JOBS, all) : remove(JOBS));
const remember = (mark: string, job: string, stay = false): void => keepJobs({ ...jobs(), [mark]: { job, at: Date.now(), of: makingNow(), ...(stay ? { stay: true as const } : {}) } });
const forget = (mark: string, job: string): void => {
  const all = jobs();
  if (all[mark]?.job !== job) return; // the same thing has been asked for again since, under another name
  delete all[mark];
  keepJobs(all);
};

/**
 * Until what was just written down is really on the phone. It is put away a moment after it is written, and a page that was closed
 * inside that moment came back without the name of its step, and had it written, and paid for, a second time (22 December 2026, WebKit
 * on a busy machine: tests/survive.py `again`). Reading waits its turn behind the writing; the iPhone app's files (files.ts) are
 * written at once. A second at most.
 */
const putAway = (): Promise<unknown> => Promise.race([Promise.all([(async () => get(JOBS))().catch(() => undefined), flushFiles()]), new Promise((r) => setTimeout(r, 1000))]);

/** What was asked for, as a mark: the same request always gives the same one, and nothing can be read back out of it. */
function markOf(body: Json): string {
  // The code is known by everything but its design: our server may begin it when the design is not on this phone yet (handOn).
  const t = JSON.stringify(body.kind === 'code' ? { ...body, html: '' } : body);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < t.length; i += 1) {
    const c = t.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  return `${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}-${t.length.toString(36)}`;
}
/** 24 letters that nobody could guess: whoever knows them, and this phone's own name, is given the step. */
const newName = (): string => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, '-').replace(/\//g, '_');

const looking = (): boolean => typeof document === 'undefined' || !document.hidden;
const online = (): boolean => typeof navigator === 'undefined' || navigator.onLine !== false;
/** Whether what is under way could be handed over this moment (handOn). */
export const canHand = (): boolean => known() && online();
/** Waits until that is so, or until they stop. Looked at twice a second. */
const until = (so: () => boolean, signal?: AbortSignal): Promise<void> =>
  new Promise((r) => {
    if (so() || signal?.aborted) return r();
    const t = setInterval(() => {
      if (!so() && !signal?.aborted) return;
      clearInterval(t);
      r();
    }, 500);
  });
/** Waits that long; or less, when they stop, when the signal comes back and when the app comes to the front (then it says true). */
const pause = (ms: number, signal?: AbortSignal): Promise<boolean> =>
  new Promise((r) => {
    if (signal?.aborted) return r(false);
    const end = (early: boolean): void => {
      clearTimeout(t);
      signal?.removeEventListener('abort', off);
      if (typeof window !== 'undefined') window.removeEventListener('online', back);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', back);
      r(early);
    };
    const off = (): void => end(false);
    const back = (): void => void (looking() && end(true));
    const t = setTimeout(off, ms);
    signal?.addEventListener('abort', off);
    if (typeof window !== 'undefined') window.addEventListener('online', back);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', back);
  });

/** A word with our server about a step. What it said, or null when nothing came back, or nothing that our function itself says (it
 *  answers with 200, and with 400 when it does not know the question; what is in the way of it has other numbers). */
async function tell(body: Json, signal?: AbortSignal): Promise<Json | null> {
  if (signal?.aborted) return null;
  const ctl = new AbortController();
  const stop = (): void => ctl.abort();
  const late = setTimeout(stop, 15000);
  signal?.addEventListener('abort', stop);
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(MAKE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...body, ...who() }), signal: ctl.signal, keepalive: body.kind === 'drop' });
    const j: unknown = r.ok || r.status === 400 ? await r.json() : null;
    return j && typeof j === 'object' ? (j as Json) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(late);
    signal?.removeEventListener('abort', stop);
  }
}

// The steps our server has told this page that it has.
const has = new Set<string>();
const hasIt = (job: string): void => {
  isNew();
  if (has.has(job)) return;
  has.add(job);
  const [mark, x] = Object.entries(jobs()).find(([, y]) => y.job === job) || [];
  if (mark && x && !x.gone) keepJobs({ ...jobs(), [mark]: { ...x, had: true } }); // known after the phone was switched off, too
};
/** Called with the answer to a step as it begins to arrive: whether our server goes on with it by itself. */
export const holds = (job: unknown, r: Response): void => void (typeof job === 'string' && r.headers.get('X-Job') && hasIt(job));

// Steps that wait for a signal, for the line that says so.
const cut = new Set<object>();
export const lineDown = (): boolean => cut.size > 0;

const MOST_FAULTS = 12; // about a minute of asking and hearing nothing, with a signal
type Rest = { ok: true; text: string } | { ok: false; why: 'stopped' | 'network' | 'none' | 'lost' | 'old' };
/** The rest of a step from our server, waited for until it is all here. `sure`: our server is known to have it. */
async function pickUp(job: string, have: string, sure: boolean, onText: (soFar: string) => void, signal?: AbortSignal): Promise<Rest> {
  const me = {};
  let text = have;
  let ms = 1000;
  let faults = 0;
  try {
    for (;;) {
      if (!online() && sure) {
        cut.add(me);
        await until(online, signal);
      }
      const j = await tell({ kind: 'pick-up', job, from: text.length }, signal);
      if (signal?.aborted) return { ok: false, why: 'stopped' };
      const state = j?.ok === true ? j.state : '';
      if (j && (state === 'writing' || state === 'done')) {
        hasIt(job);
        sure = true;
        faults = 0;
        cut.delete(me);
        text = text.slice(0, Math.max(0, Number(j.from) || 0)) + (typeof j.text === 'string' ? j.text : '');
        onText(text);
        if (state === 'done') return { ok: true, text };
      } else if (state === 'failed') {
        isNew();
        return { ok: false, why: j?.why === 'none' ? 'none' : 'lost' };
      } else if (j) return { ok: false, why: 'old' }; // it does not know the question
      else {
        // Nothing came back, or our server could not look. A step it may never have been given is not waited for here.
        faults += 1;
        if (!sure || faults > MOST_FAULTS) return { ok: false, why: 'network' };
        cut.add(me);
      }
      ms = (await pause(ms, signal)) ? 1000 : Math.min(8000, ms * 1.5);
      if (signal?.aborted) return { ok: false, why: 'stopped' };
    }
  } finally {
    cut.delete(me);
  }
}

/**
 * A line can go dead without a word: a phone that slept, a change from wifi to mobile. So when nothing has come for a while, and
 * soon after the app has come back to the front, our server is asked what it has. If that is more than we do, the line is cut here
 * and the rest is picked up. An answer that is only slow in coming is left alone.
 */
function watch(job: string, line: AbortController, length: () => number): () => void {
  let n = 0;
  let since = Date.now();
  let limit = 25000;
  let asking = false;
  let gone = 0; // times our server said that there is no such step, or that whoever was writing it has stopped
  const t = setInterval(() => {
    if (length() !== n || !looking()) {
      limit = looking() ? 25000 : 4000;
      n = length();
      since = Date.now();
      return;
    }
    if (asking || !online() || Date.now() - since < limit) return;
    asking = true;
    const from = n;
    void tell({ kind: 'pick-up', job, from }, line.signal).then((j) => {
      asking = false;
      since = Date.now();
      const state = j?.ok === true ? j.state : '';
      if (state === 'writing' || state === 'done') {
        hasIt(job);
        if (length() === from && (j?.text || state === 'done')) line.abort();
      } else if (state === 'failed') {
        // Nothing more can come down this line, and it may never say so. A step our server has not said that it has may still be on its way
        // up to it, so that one is given a little longer.
        gone += 1;
        if (length() === from && (has.has(job) || gone > 3)) line.abort();
      } else if (j && !state) clearInterval(t); // it does not know the question: nothing to be done
    });
  }, 1000);
  return () => clearInterval(t);
}

const spent: number[] = []; // when steps were lost that had been begun
/** Three that had been begun, and so paid for, lost within the hour: from then on it is asked for again by a tap, not by itself (`lost`
 *  is no reason that passes). The word is its own (23 December 2026): it was `cut`, which also means that a page ran past its room and is then
 *  asked for again by itself, shorter (remakeApp in make.ts), so one tap could begin four paid steps. A server that ended every worker was asked for one app's code 8 times and for its drawing 18 times,
 *  with nobody touching the phone (22 December 2026, the review of 6ebbd88). */
const again = (): Sent => ({ ok: false, why: spent.filter((t) => Date.now() - t < 3_600_000).length < 3 ? 'network' : 'lost' });
const lost = (): Sent => (spent.push(Date.now()), again());
// Steps that are all here, by their marks. Their names are kept until what they gave has been put away by whoever asked for it.
const over = new Map<string, string>();
/** These steps are finished with: what they gave is put away on this phone, or nobody wants it. Our server may throw its copy away. */
function finished(which: (mark: string, x: Job) => boolean): void {
  const all = jobs();
  const them = Object.entries(all).filter(([mark, x]) => !x.gone && which(mark, x));
  if (!them.length) return;
  for (const [mark, x] of them) {
    delete all[mark];
    if (over.get(mark) === x.job) over.delete(mark);
    if (has.delete(x.job) || known()) all['-' + x.job] = { ...x, gone: true };
  }
  keepJobs(all);
  void sweep();
}
/** Tells our server, one at a time. With no signal just now the names stay, and it is told the next time. */
let sweeping = false;
async function sweep(): Promise<void> {
  if (sweeping) return;
  sweeping = true;
  for (;;) {
    const next = Object.entries(jobs()).find(([, x]) => x.gone);
    if (!next || !(await tell({ kind: 'drop', job: next[1].job }))) break;
    forget(next[0], next[1].job);
  }
  sweeping = false;
}
/** What the steps gave that are over has been put away by whoever asked for them. */
const letGo = (only?: string): void => finished((mark, x) => over.get(mark) === x.job && (only ? only === mark : !x.stay));

/**
 * One step, seen through. `ask` sends it, with what is to be added to it, and reads the answer as it comes; its why is 'network'
 * when the line broke. Everything else is here: the name it goes under, picking it up, and a real Stop, which ends the server's
 * work too. A step whose name is still on this phone from before the app was closed is picked up, not asked for again.
 */
export async function seeThrough(body: Json, onText: (soFar: string) => void, signal: AbortSignal | undefined, ask: (more: Json, onText: (soFar: string) => void, signal?: AbortSignal) => Promise<Sent>): Promise<Sent> {
  // Our old server goes on with nothing, so there a line that breaks half way is a try that was paid for, too, and counts as one (`lost`).
  const alone = async (): Promise<Sent> => {
    let some = false;
    const r = await ask({}, (t) => void ((some ||= !!t), onText(t)), signal);
    return !r.ok && r.why === 'network' && some ? lost() : r;
  };
  if (!HELD.includes(String(body.kind))) return ask({}, onText, signal);
  if (server === 'old') return alone();
  const mark = markOf(body);
  letGo(mark); // the same thing once more in one sitting is a new try: they were not happy with the last
  const before = jobs()[mark];
  const job = before?.job || newName();
  if (!before) {
    remember(mark, job, STAYS.includes(String(body.kind)));
    await putAway(); // before our server hears of it, so that a page closed right after knows its name
  }
  let text = '';
  const got = (t: string): void => void ((text = t), onText(t));
  const stopped = (): Sent => {
    // Stopped before a word came back, it may not have begun yet, and there is nothing to throw away until it has: said twice.
    // (Also by a phone that has not heard yet whether our server knows this: the very first Stop used to be told to nobody.)
    if (server !== 'old' && !has.has(job)) setTimeout(() => void tell({ kind: 'drop', job }), 6000);
    finished((_, x) => x.job === job);
    return { ok: false, why: 'stopped' };
  };
  let pick = !!before;
  for (let asked = 0; ; ) {
    if (pick) {
      const r = await pickUp(job, text, has.has(job) || !!before?.had, got, signal);
      if (r.ok) return finish(mark, job, r);
      if (r.why === 'stopped') return stopped();
      // Its name stays, so the next try picks it up. But one our server has never said that it has is asked for again under the same name,
      // which starts nothing twice: with no table there, or none it can reach, "Try again" asked for the rest and nothing else for an hour.
      if (r.why === 'network' && (asked || !online() || has.has(job) || before?.had)) return { ok: false, why: 'network' };
      if (r.why === 'old') {
        server = 'old';
        remove(HOLDS);
        forget(mark, job);
        return !asked ? alone() : text ? lost() : { ok: false, why: 'network' };
      }
      // Whoever was writing it has stopped, or it was cut off with some of it here and nothing kept: that try is spent.
      if (r.why === 'lost' || text || asked >= 3) {
        finished((_, x) => x.job === job);
        return r.why === 'lost' || text ? lost() : again();
      }
      await until(() => online() && looking(), signal); // it never got there. Asked again, when somebody is looking
    }
    if (signal?.aborted) return stopped();
    asked += 1;
    text = '';
    const line = new AbortController();
    const off = (): void => line.abort();
    signal?.addEventListener('abort', off);
    const enough = watch(job, line, () => text.length);
    const r = await ask({ job }, got, line.signal);
    enough();
    signal?.removeEventListener('abort', off);
    if (r.ok) return finish(mark, job, r);
    if (signal?.aborted) return stopped();
    if (!['network', 'stopped', 'have'].includes(r.why)) {
      forget(mark, job); // our server said no, and keeps nothing of it
      return r;
    }
    pick = true;
  }
}
function finish(mark: string, job: string, r: Sent): Sent {
  over.set(mark, job);
  if (!jobs()[mark]?.stay) setTimeout(() => over.get(mark) === job && letGo(mark), 60000); // for a step that nobody says anything more about
  return r;
}

/* ---------- what comes after it, while nobody is looking (26 December 2026) ---------- */

/** What was handed over: the name of the last step, and what stands for the questions that were left open. */
export type HandedOn = { id: string; ans: Record<string, Answer>; at: number };

/**
 * The phone is being put away. The steps still to come go to our server, which begins each as the one before it ends
 * (supabase/functions/make/chain.ts). `asked` are the steps as `send` has them, and `whole` adds what goes with every request. The code
 * goes without its design: our server has that. A step has the name it would have had from here, so whoever begins it, it is written, and
 * paid for, once. Gives the name to ask with later, or '' when nothing was handed over. Called as the page is hidden: nothing here waits.
 */
export function handOn(asked: Json[], whole: (body: Json) => Json, wait: number): string {
  if (!known() || !online() || !asked.length) return '';
  const steps = asked.map((body) => {
    const mark = markOf(body);
    const job = jobs()[mark]?.job || newName();
    if (!jobs()[mark]) remember(mark, job, true);
    const { html: _, ...rest } = whole(body);
    return { job, body: rest };
  });
  const id = steps[steps.length - 1].job;
  handing = fetch(MAKE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ kind: 'next', id, steps, wait, ...who() }), keepalive: true }).then(() => undefined, () => undefined);
  return id;
}
/** What was handed over last, on its way: a quick look away must not be taken back before our server has it (27 December 2026). */
let handing: Promise<void> = Promise.resolve();
/** Somebody is looking again. Whether the last step has begun without them: then what was handed over stands. Asked until our server has
 *  said it, because a phone that went on by itself without knowing could have the same app written, and paid for, twice. */
export async function takeBack(id: string, signal?: AbortSignal): Promise<boolean> {
  await Promise.race([handing, pause(4000, signal)]);
  for (let ms = 500; !signal?.aborted; ms = Math.min(5000, ms * 1.6)) {
    const j = await tell({ kind: 'back', id }, signal);
    if (j) return j.ok === true && j.started === true;
    await pause(ms, signal);
    await until(online, signal);
  }
  return false;
}

/* ---------- a whole build ---------- */

/** One step as it is kept: its text only when it is all here, and what was asked while it is not. */
export type HeldStep = { text: string; state: 'idle' | 'run' | 'done' | 'fail'; why: string; tries: number; t0: number; model?: ModelId; left?: string; sent?: { kind: 'ask' | 'design' | 'code' | 'edit' | 'plan'; body: Json } };
/** The app being made, as the journey needs it to go on (screens/Journey.tsx). `id` is the one it will be saved under. */
export type HeldBuild = {
  v: 1;
  id: string;
  k: string;
  at: number;
  wish: string;
  quiet: boolean;
  secs: number;
  told: boolean;
  ask: HeldStep;
  design: HeldStep;
  code: HeldStep;
  look: Look | string | null;
  ans: Record<string, Answer>;
  n: number;
  brought: Brought[];
  impDone: boolean;
  font: string | null | undefined;
  accent: string | null | undefined;
  named: string | undefined;
  feat: Q | null;
  /** What our server was told to go on with when the phone was put away (handOn). */
  handed?: HandedOn | null;
  /** Its unseen check stopped our whole page last time (lib/guard.ts), so it is not run again. Worked out as it is read. */
  stuck?: boolean;
};
/** A change to an app they have, with the words they asked for it in. */
type HeldChange = { v: 1; at: number; change: { id: string; ask: string } };

const BUILD = 'build-now';
const isStep = (x: unknown): x is HeldStep => !!x && typeof x === 'object' && typeof (x as HeldStep).text === 'string' && ['idle', 'run', 'done', 'fail'].includes((x as HeldStep).state);
function kept(): HeldBuild | HeldChange | null {
  if (LOOK) return null; // a look link is a visit of its own (config.ts)
  const b = read<HeldBuild | HeldChange | null>(BUILD, null);
  if (!b || typeof b !== 'object' || b.v !== 1) return null;
  // A day old, or a change to an app that has been removed since.
  if (!(Date.now() - b.at < DAY) || ('change' in b && !getTools().some((t) => t.id === b.change?.id))) return (leaveBuild(), null);
  return b;
}

/** The app that is being made or changed, by its name on this phone. */
const makingNow = (): string => {
  const b = read<HeldBuild | HeldChange | null>(BUILD, null);
  return (b && ('change' in b ? b.change?.id : b.id)) || '';
};
let later = 0;
export function holdBuild(b: Omit<HeldBuild, 'v' | 'at'>): void {
  if (LOOK || !b.k) return; // with no name in the address there is no way back to it
  write(BUILD, { ...b, v: 1, at: Date.now() });
  // What a step gave is in there now. A moment for the phone to have written it, and our server may throw its copy away.
  window.clearTimeout(later);
  later = window.setTimeout(() => letGo(), 1500);
}
/** The app that was being made at this address (`make?k=`), or null. */
export function heldBuild(k: string): HeldBuild | null {
  const b = kept();
  if (!b || 'change' in b || b.k !== k) return null;
  // Not one that can be gone on from; or it was saved, and the phone stopped before this was put away.
  if (!b.wish || !b.ans || !Array.isArray(b.brought) || ![b.ask, b.design, b.code].every(isStep) || getTools().some((t) => t.id === b.id)) return (leaveBuild(), null);
  return { ...b, stuck: isStuck(b.id) };
}
export const holdChange = (id: string, ask: string): void => void (LOOK || write(BUILD, { v: 1, at: Date.now(), change: { id, ask } }));
/** What they had asked to be changed in this app when the phone was switched off, or ''. */
export const heldChange = (id: string): string => {
  const b = kept();
  return b && 'change' in b && b.change?.id === id && typeof b.change.ask === 'string' ? b.change.ask : '';
};
/** The app is saved, or the build is left: nothing of it stays, here or on our server. */
export function leaveBuild(): void {
  const id = makingNow();
  if (id && isStuck(id) && !getTools().some((t) => t.id === id)) remove(stuckKey(id));
  if (id) finished((_, x) => x.of === id);
  if (read<unknown>(BUILD, null)) remove(BUILD);
  letGo();
}

/**
 * Opened on the build twice running, and both times our page stopped (a picture of it with a loop that never ends, say): then it is let go, or
 * the iPhone app, which has no address to type, would open on it, and stop, for a day. A page that is put away, or that still has a screen
 * after ten seconds, takes the note off; one that has stopped cannot. In localStorage, which is written at once, as in guard.ts.
 */
function stopsUs(): boolean {
  const KEY = 'ev-woke';
  try {
    const n = Number(localStorage.getItem(KEY)) || 0;
    const well = (): void => void (document.querySelector('.scr') && localStorage.removeItem(KEY));
    if (n < 2) localStorage.setItem(KEY, String(n + 1));
    else localStorage.removeItem(KEY);
    setTimeout(well, 10_000);
    document.addEventListener('visibilitychange', () => document.hidden && well());
    window.addEventListener('pagehide', well);
    return n >= 2;
  } catch {
    return false;
  }
}

// While an app is being made on the web link, another tab of the same link must not take it up as well.
const LOCK = 'everything-build';
type Locks = { request: (name: string, o: { ifAvailable?: boolean; signal?: AbortSignal }, f: (lock: unknown) => unknown) => Promise<unknown> };
const locks = (): Locks | undefined => (NATIVE ? undefined : (navigator as { locks?: Locks }).locks);
/**
 * As Everything starts on the address of what is being made (the tab was copied, or its address opened again): whether another tab of the
 * same link is making it this moment. Two that did asked, and paid, for the same steps twice, and the later one was saved over the app
 * that the first had opened and somebody was using (22 December 2026, the review of 6ebbd88).
 */
export async function madeElsewhere(): Promise<boolean> {
  const { parts, q } = parseHash(location.hash);
  const b = parts[0] === 'make' ? kept() : null;
  const l = locks();
  if (!b || !l || ('change' in b ? b.change?.id !== q.edit : b.k !== q.k)) return false;
  try {
    // A page that has just been loaded again gives its own hold back within moments.
    return await l.request(LOCK, { signal: AbortSignal.timeout(1500) }, () => false).then(() => false, () => true);
  } catch {
    return false;
  }
}
/** This page is making or changing an app, until what it gives back is called. */
export function makingHere(): () => void {
  let end: () => void = () => undefined;
  const until = new Promise<void>((r) => (end = r));
  void locks()?.request(LOCK, {}, () => until)?.catch(() => undefined);
  return end;
}
/** As Everything starts, before anything is drawn: an app that was being made when it was last closed is what it opens on. */
export function wakeBuild(): void {
  void sweep(); // what our server could not be told last time
  const b = kept();
  if (!b || (!('change' in b) && !heldBuild(b.k))) return;
  const to = 'change' in b ? href('make', { edit: b.change?.id }) : href('make', { k: b.k });
  const open = (): void => {
    if (parseHash(location.hash).parts.length) return; // it is on its page already, or was opened for something else
    if (stopsUs()) return leaveBuild();
    history.replaceState(null, '', location.pathname + location.search + to);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const l = locks();
  if (l) void l.request(LOCK, { ifAvailable: true }, (free) => free && open()).catch(() => undefined);
  else open();
}
