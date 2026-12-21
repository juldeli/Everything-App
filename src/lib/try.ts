// How long they try their first app before the paywall (orders B, 21 December 2026): by what they do, not a clock
// alone. Only while plans can show (PAY_LIVE or ?pay=1), on the free plan, for their first app, before the first paywall
// has shown. The paywall comes at the first of: they have saved something in the app (its main thing) and TRY.afterSave
// seconds have passed, so they see it land; three minutes of use; or they leave for the library (Home.tsx). Never while
// a sheet of ours is open: it waits and looks again. Each is one setting, so each can be tested.
import { useEffect, useRef } from 'react';
import { firstSeen, getPlan, payOn } from './plan';
import { go } from './router';
import { read, write } from './store';
import { track } from './track';

export const TRY = { afterSave: 10, ceiling: 180, recheck: 5, hint: 'Try it. Keep it if you like it.' };

/** Is this app on trial: plans showing, free plan, first paywall not yet seen, and it is their only app? */
export function onTrial(toolCount: number): boolean {
  return payOn() && getPlan().tier === 'free' && !firstSeen() && toolCount === 1;
}

/** Runs the try for one app screen. The returned function is called by the frame on each save; `busy` says a sheet of
 * ours is open. The after-save wait starts again with every save, so it never cuts in while they are still typing
 * (review, 21 Dec), and every timer is cleared when they leave the app. */
export function useTry(id: string, toolCount: number, busy: () => boolean, say: (t: string) => void): () => void {
  const fired = useRef(false);
  const t0 = useRef(Date.now());
  const after = useRef<number | null>(null);
  const retry = useRef<number | null>(null);
  const alive = useRef(true);
  const on = onTrial(toolCount);
  const end = (how: 'saved' | 'ceiling') => {
    retry.current = null;
    if (fired.current || !alive.current || firstSeen()) return;
    if (busy()) {
      retry.current = window.setTimeout(() => end(how), TRY.recheck * 1000);
      return;
    }
    fired.current = true;
    track('try_end', { how, secs: Math.round((Date.now() - t0.current) / 1000) });
    go('pay', { w: 'first' });
  };
  useEffect(() => {
    alive.current = true;
    if (!on) return;
    const k = 'try-hint:' + id;
    if (!read<boolean>(k, false)) {
      write(k, true);
      say(TRY.hint);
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
  }, [on, id]);
  return () => {
    if (!on || fired.current) return;
    if (after.current) window.clearTimeout(after.current);
    after.current = window.setTimeout(() => end('saved'), TRY.afterSave * 1000);
  };
}
