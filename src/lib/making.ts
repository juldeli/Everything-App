// Whether a new app can be made just now, and if not, why, in words (22 December 2026, rows 7.3 and 10.1 of tests/launch.md).
//
// In the App Store version there is one first screen, whatever the server says: with the AI on, off, full, silent or out of
// reach it is the same page, with its box and its way to the ready-made apps. When an app cannot be made, a line by the box says
// so and why, the words stay where they are, and it is asked again by itself until it can. The first screens on trial
// (lib/first.ts) do the same. On today's web link nothing changes: there `why` is always ''.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { STORE } from '../config';
import { aiMute, aiOn, aiWhy, askAgain, useAi, useAiWhy } from './ai';
import { firstOn } from './first';
import { getSettings } from './track';

/** One first screen, whatever the server says. */
export const oneFirst = (): boolean => STORE || !!firstOn();

// Gone tomorrow, or not until somebody changes it: asked for less often than a signal that may be back any second.
const SLOW = new Set(['budget', 'address', 'code_limit', 'device_limit', 'blocked', 'no_code', 'no_key']);
const EVERY = 20_000;
const SELDOM = 300_000;

const online = (f: () => void): (() => void) => {
  window.addEventListener('online', f);
  window.addEventListener('offline', f);
  return () => {
    window.removeEventListener('online', f);
    window.removeEventListener('offline', f);
  };
};

export type Making = {
  /** Whether the arrow may start one straight away. If not, `again` first. */
  can: boolean;
  /** Why not, once that is known: one of the keys of the words in pieces/Making.tsx. '' while an app can be made. */
  why: string;
  /** It is being asked for this moment, because they tapped the arrow. */
  trying: boolean;
  /** Asks now, for a tap on the arrow: true when it can be made after all. Never true once they have left the screen, so an
   *  answer that comes late starts nothing behind their back. */
  again: () => Promise<boolean>;
};

export function useMaking(): Making {
  const one = oneFirst();
  const ai = useAi();
  const said = useAiWhy();
  const net = useSyncExternalStore(online, () => navigator.onLine !== false);
  // A link that was never given a code can never make one, whoever is asked (the iPhone app always has its own).
  const why = !one ? '' : !getSettings().invite ? 'no_code' : !net ? 'network' : said;
  const [trying, setTrying] = useState(false);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => void (here.current = false);
  }, []);

  useEffect(() => {
    if (!why) return;
    const ask = () => {
      if (!document.hidden && navigator.onLine !== false) void askAgain();
    };
    const id = window.setInterval(ask, SLOW.has(why) ? SELDOM : EVERY);
    window.addEventListener('online', ask);
    document.addEventListener('visibilitychange', ask); // they come back to it
    return () => {
      window.clearInterval(id);
      window.removeEventListener('online', ask);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [why]);

  const again = useCallback(async () => {
    setTrying(true);
    // Long enough to be seen: a line that says the same thing at once looks as if the tap did nothing.
    await Promise.all([askAgain(), new Promise((r) => window.setTimeout(r, 500))]);
    if (!here.current) return false;
    setTrying(false);
    return navigator.onLine !== false && ((aiOn() && !aiWhy()) || aiMute());
  }, []);

  return { can: !one || (ai && !why) || (why === 'server' && aiMute()), why, trying, again };
}
