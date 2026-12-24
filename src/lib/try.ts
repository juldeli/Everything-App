// How long they try their first app before the paywall (orders B, 21 December 2026): by what they do, not a clock
// alone. Only while plans can show (PAY_LIVE or ?pay=1), on the free plan, for their first app, before the first paywall
// has shown. The paywall comes at the first of: they have saved something in the app (its main thing) and TRY.afterSave
// seconds have passed, so they see it land; three minutes of use; or they leave for the library (Home.tsx). Never while
// a sheet of ours is open: it waits and looks again. Each is one setting, so each can be tested.
//
// Then what comes before paying is counted (22 December 2026, row 6.5 of tests/launch.md): one app and one change to it, each
// once it has been made and is on the screen.
import { useEffect, useRef, useState } from 'react';
import { aiAgreed } from './consent';
import { ours } from './host';
import { appHtml, prevHtml, send } from './make';
import { LEFT, LIVE, type Left, PAYS, counted, firstSeen, getGoods, getPlan, isReady, keeps, needsPlanToChange, noteFull, openedChanged, payOn, shopName, useChanges } from './plan';
import { go } from './router';
import { read, write } from './store';
import { getTools } from './tools';
import { track } from './track';

export const TRY = {
  afterSave: 10,
  ceiling: 180,
  recheck: 5,
  // What is said as they start to use it has to be so: whether it stays open without a plan is Julian's to decide (KEEPS in plan.ts).
  hint: (): string => (keeps() === 'none' ? 'Try it. Keep it if you like it.' : 'Try it. Your first app stays open.'),
};

/** Is this app on trial: plans showing, free plan, first paywall not yet seen, and it is their only app that counts? A ready-made one never
 *  is (row 6.8): however many of those they open, the try is of the first app made for them. */
export function onTrial(id: string, tools: { id: string }[]): boolean {
  return payOn() && getPlan().tier === 'free' && !firstSeen() && counted(tools).length === 1 && !isReady(id);
}

/* ---------- the one free fix (orders B, 21 December 2026) ----------
   While they try it, "Not quite right?" stands on the strip over their first app (screens/ToolHost.tsx). They say what is wrong once; when the
   app with that put right has opened (openedChanged in plan.ts), it is used, the words go for good, and the try starts again on the new one,
   because its screen does. A fix that fails, is turned down or is stopped changes nothing here. */

/** Whether the words stand on the strip of this app now. */
export function useFreeFix(id: string): boolean {
  if (!PAYS) return false; // fixed when it is built, so the hooks below are always there or never
  useChanges(); // redrawn as the fix is used
  return onTrial(id, getTools()) && !needsPlanToChange();
}
/** 1 once the free fix is used, for what is counted beside a tap. */
export const fixUsed = (): number => (PAYS && payOn() && needsPlanToChange() ? 1 : 0);
/** What becomes of the fix, as one word and never theirs: opened the sheet, sent, or the app with it in opened. */
export const fixStep = (step: 'open' | 'sent' | 'done'): void => track('try_fix', { step });

/** How the try that is ending ended. Leaving for the library starts no timer, so with nothing here it was that. */
let ending: { how: 'saved' | 'ceiling'; secs: number } | null = null;
/** The first paywall is on the screen (screens/Pay.tsx): which of its three ends the try came to, and whether the fix was used. */
export function tryEnded(): void {
  if (firstSeen()) return;
  track('try_end', { ...(ending || { how: 'left' }), fix: fixUsed() });
  ending = null;
}

const nothing = (): void => undefined;
/** Runs the try for one app screen. The returned function is called by the frame on each save; `busy` says a sheet of
 * ours is open. The after-save wait starts again with every save, so it never cuts in while they are still typing
 * (review, 21 Dec), and every timer is cleared when they leave the app. `page` is the app as it is kept: this screen stays up
 * while a change is made (Customise), so a new page is what says that a change has landed. */
export function useTry(id: string, page: string, toolCount: number, busy: () => boolean, say: (t: string) => void): () => void {
  if (!PAYS) return nothing; // fixed when it is built, so the hooks below are always there or never
  const fired = useRef(false);
  const t0 = useRef(Date.now());
  const after = useRef<number | null>(null);
  const retry = useRef<number | null>(null);
  const alive = useRef(true);
  const on = toolCount > 0 && onTrial(id, getTools());
  const end = (how: 'saved' | 'ceiling') => {
    retry.current = null;
    if (fired.current || !alive.current || firstSeen()) return;
    if (busy()) {
      retry.current = window.setTimeout(() => end(how), TRY.recheck * 1000);
      return;
    }
    fired.current = true;
    ending = { how, secs: Math.round((Date.now() - t0.current) / 1000) };
    go('pay', { w: 'first' });
  };
  // A change counts once it is on the screen, whether this screen has just opened or was there all along (24 December 2026: with Customise
  // over the app it was counted only when the app was next opened, so changes were free for as long as it stayed open).
  const [round, setRound] = useState(0);
  const came = useRef('');
  useEffect(() => {
    const again = came.current === id;
    came.current = id;
    if (opened(id, again) && again) setRound((n) => n + 1); // the try starts again on the app as it is now
  }, [id, page]);
  useEffect(() => {
    alive.current = true;
    if (!on) return;
    t0.current = Date.now();
    void getGoods(); // asked for now, so the prices are there when the paywall comes
    const k = 'try-hint:' + id;
    if (!read<boolean>(k, false)) {
      write(k, true);
      say(TRY.hint());
    }
    const c = window.setTimeout(() => end('ceiling'), TRY.ceiling * 1000);
    return () => {
      alive.current = false;
      window.clearTimeout(c);
      if (after.current) window.clearTimeout(after.current);
      if (retry.current) window.clearTimeout(retry.current);
      after.current = null;
      retry.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, id, round]);
  return () => {
    if (!on || fired.current) return;
    if (after.current) window.clearTimeout(after.current);
    after.current = window.setTimeout(() => end('saved'), TRY.afterSave * 1000);
  };
}

/* ---------- what comes before paying, counted ---------- */

/** An app is on the screen: whatever has just been made or changed in it now counts. `again`: it was there already, and its page is another
 *  (a change, or only a part switched off, which counts for nothing). Says whether a change was counted. */
function opened(id: string, again: boolean): boolean {
  if (!payOn()) return false;
  if (!again) noteFull();
  const page = appHtml(id);
  const trying = onTrial(id, getTools());
  const changed = openedChanged(id, page, prevHtml(id));
  if (changed && trying) fixStep('done');
  if (!LIVE || (again && !changed)) return changed;
  // Our own ready-made pages cost nothing to open, so only what the AI wrote is told.
  if (changed) waiting({ what: 'fix', one: id + ':' + Date.now().toString(36) });
  else if (page && !ours(page) && !read<string[]>(TOLD, []).includes(id)) {
    write(TOLD, [...read<string[]>(TOLD, []), id].slice(-40));
    waiting({ what: 'build', one: id });
  }
  void tellServer();
  return changed;
}

type Opened = { what: 'build' | 'fix'; one: string };
const QUEUE = 'free-tell'; // what our server has not heard yet
const TOLD = 'free-told'; // the apps it has been, or will be, told of
const waiting = (it: Opened): void => write(QUEUE, [...read<Opened[]>(QUEUE, []), it].slice(-10));

let telling: Promise<void> | null = null;
/**
 * Tells our server what has opened, and hears what is left of the free app and the free change (supabase/functions/_shared/free.ts,
 * which is off until a setting turns it on). With a plan it also hands over the name the shop knows this phone by, so that our
 * server can ask the shop itself. Nothing goes before they have said yes to the AI, and what could not be told waits.
 */
export function tellServer(): Promise<void> {
  if (!LIVE || !payOn() || !aiAgreed()) return Promise.resolve();
  return (telling ||= (async () => {
    const all = read<Opened[]>(QUEUE, []);
    const shop = await shopName();
    const r = await send({ kind: 'free', opened: all, ...(shop ? { shop } : {}) }, () => undefined);
    if (!r.ok) return;
    const j = JSON.parse(r.text) as { ok?: unknown; on?: unknown; builds?: unknown; fixes?: unknown };
    if (j.ok !== true) return;
    // Off: nothing is counted there, so there is nothing to keep for later either.
    write(QUEUE, read<Opened[]>(QUEUE, []).filter((x) => !all.some((y) => y.one === x.one)));
    write<Left>(LEFT, { on: j.on === true, builds: Number(j.builds) || 0, fixes: Number(j.fixes) || 0 });
  })()
    .catch(() => undefined)
    .finally(() => (telling = null)));
}
