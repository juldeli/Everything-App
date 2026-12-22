// Keeps the screen on while an app that asked for it is open (22 December 2026): an interval timer, a recipe being cooked.
// A sealed frame may not do this itself, so its page asks us (lib/seal.ts, op "awake") and AppFrame answers. In the iPhone
// app the shell does it (ios/App/App/Bridge.swift); elsewhere the browser's own wake lock, which it drops whenever the page
// is hidden, so it is taken again on coming back.
import { NATIVE } from '../config';

type Lock = { release: () => Promise<void> };
const why = new Set<string>(); // who wants it on, so one thing ending never lets the phone sleep on another
let want = false;
let lock: Lock | null = null;

async function take(): Promise<void> {
  const w = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<Lock> } }).wakeLock;
  if (!w || lock || document.hidden) return;
  try {
    lock = await w.request('screen');
    if (!want) void drop();
  } catch {
    lock = null; // the phone said no (low power mode): the app works the same, the screen just sleeps as usual
  }
}

async function drop(): Promise<void> {
  const l = lock;
  lock = null;
  await l?.release().catch(() => {});
}

function back(): void {
  if (document.hidden) lock = null;
  else if (want) void take();
}

/** `who`: the app that is open, or a build being written (which says "Stay on this screen"). */
export function keepAwake(on: boolean, who = 'app'): void {
  if (on) why.add(who);
  else why.delete(who);
  if (why.size > 0 === want) return;
  want = why.size > 0;
  on = want;
  if (NATIVE) {
    void import('@capacitor/core')
      .then(({ registerPlugin }) => registerPlugin<{ awake(o: { on: boolean }): Promise<void> }>('EverythingShell').awake({ on }))
      .catch(() => {});
    return;
  }
  if (on) {
    document.addEventListener('visibilitychange', back);
    void take();
  } else {
    document.removeEventListener('visibilitychange', back);
    void drop();
  }
}
