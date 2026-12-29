// A tiny hash router: '#/t/abc?tab=history'. The browser's Back button and the
// phone's back gesture walk through screens (and builder steps) for free.
import { useMemo, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { APP_LINKS, LINK } from '../config';
import { asked, begun, type Move, over } from './felt';
import { nameStop, stopHere } from './stop';

export type Route = { parts: string[]; q: Record<string, string> };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  const [p, qs = ''] = h.split('?');
  const q: Record<string, string> = {};
  new URLSearchParams(qs).forEach((v, k) => (q[k] = v));
  return { parts: p.split('/').filter(Boolean).map(plain), q };
}
/** A part of an address as words. One that is broken ("#/%") stays as it is: read as words it stopped the whole app before its first
 *  screen (found 22 December 2026). */
function plain(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export function href(path: string, q?: Record<string, string | number | undefined>): string {
  const qs = q
    ? Object.entries(q)
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  return '#/' + path.replace(/^\/+/, '') + (qs ? '?' + qs : '');
}

export function go(path: string, q?: Record<string, string | number | undefined>, replace = false): void {
  const url = href(path, q);
  if (replace) {
    history.replaceState(null, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = url;
  }
}

export function back(fallback = ''): void {
  if (history.length > 1) history.back();
  else go(fallback, undefined, true);
}

/* ---------- a link to a mini app (lib/links.ts, 22 December 2026): only with APP_LINKS ---------- */
// What a link names ("#/m/water") is taken out of the address before anything looks at it, and held here until the screen that opens
// it asks (screens/Private.tsx). The page's address goes along with whatever is counted (track.ts), and "#/m/periods" would say
// something about a person. A broken one ("#/m/%") would stop this router as well, which reads the parts of an address as words.
let linked = '';
/** Shows the screen that opens a link, with what it names. Named nothing, that screen says that the mini app is private. */
export function openLink(name: string, replace = false): void {
  linked = name.slice(0, 80); // no real one is as long
  go('m', { k: Math.random().toString(36).slice(2, 10) }, replace); // another address each time, or a second link would change nothing
}
/** What the link named, once. */
export function takeLink(): string {
  const name = linked;
  linked = '';
  return name;
}
function readLink(): void {
  const m = /^#\/?m\/([^?]*)/.exec(location.hash);
  if (m) openLink(m[1], true);
}

// Moving between Everything's screens animates (Julian, 15 December: "no smooth transitions between pages"): a screen
// further in slides in from the right and the one behind slides a little left, back is the reverse, and an app opens
// from the library by growing into place and shrinks back into it. Steps inside one screen (builder steps, the
// journey) are left alone. Uses the browser's view transitions, so nothing in the screens themselves has to change.
const RANK: Record<string, number> = { '': 0, x: 0, start: 1, you: 1, ready: 1, mine: 1, safe: 2, page: 2, make: 2, new: 2 };
if (APP_LINKS && typeof location !== 'undefined') readLink(); // before the first look at the address
let shown = typeof location !== 'undefined' ? parseHash(location.hash).parts : [];
function kindOf(from: string[], to: string[]): string | null {
  const a = from[0] || '', b = to[0] || '';
  if (a === b && (from[1] || '') === (to[1] || '')) return null;
  if (b === 't') return a === 'make' ? 'fade' : 'open';
  if (a === 't') return (RANK[b] ?? 1) === 0 ? 'close' : 'fade';
  const ra = RANK[a] ?? 1, rb = RANK[b] ?? 1;
  return rb > ra ? 'push' : rb < ra ? 'pop' : 'fade';
}
// While a screen change is animating, the screen it lands on holds back its heavy parts (an app's page, the previews of
// apps in the library), so the animation never has to wait for them; they start the moment it ends (0.49, Julian,
// 16 December: "low FPS... not super smooth").
let moving = 0;
const settledSubs = new Set<() => void>();
export function useSettled(): boolean {
  return useSyncExternalStore(
    (f) => {
      settledSubs.add(f);
      return () => settledSubs.delete(f);
    },
    () => moving === 0 && !next,
  );
}
/** True while a screen change is animating (read once when a screen mounts, to skip its own entrance animation). */
export function isMoving(): boolean {
  return moving > 0;
}
/** Something moves that is not a change of screens the browser animates (screens/Lib2.tsx): what is heavy waits for it in the same way. What
 *  comes back is called when it has ended. */
export function movingOn(): () => void {
  moving++;
  let over = false;
  return () => {
    if (over) return;
    over = true;
    moving = Math.max(0, moving - 1);
    if (!moving && !next) settledSubs.forEach((f) => f());
  };
}
// Whoever moves a change of screens by itself, and so has the browser leave it alone: an app that grows out of its card and goes back into it (Stage in screens/Lib2.tsx).
let theirs: ((from: string[], to: string[]) => boolean) | null = null;
export const moveYourself = (f: (from: string[], to: string[]) => boolean): void => void (theirs = f);
/** Whether screens and sheets move here. Not under a test that drives the browser, which looks at a page the moment it is there, unless
 *  its link asks for it (?moves=1: tests/moves.py films every move; none of this is in the iPhone app). */
export const moves = (): boolean => !(navigator as Navigator & { webdriver?: boolean }).webdriver || LINK?.says('moves') === '1';

// What a screen that has just been put up waits for before it starts to move (23 December 2026, Julian on going to the library:
// "it doesn't look clean, it doesn't look smooth"): the pictures of apps kept from last time (pieces/Still.tsx), so that it comes with
// everything in its place and nothing is filled in after it has landed. The old screen stands still meanwhile, so never for longer than
// WAIT: about seven frames, which nobody can tell from the tap itself.
const WAIT = 120;
let landing: Promise<void>[] | null = null;
/** Called as a part of a screen is put up: the move waits until what comes back is called. Nothing is waited for outside one. */
export function holdMove(): () => void {
  let done: () => void = () => undefined;
  landing?.push(new Promise<void>((r) => (done = r)));
  return () => done();
}

/** The very first screen, put up in the same way: what comes back is there once the pictures in it are, or after WAIT. */
export async function firstUp(draw: () => void): Promise<void> {
  const waits: Promise<void>[] = (landing = []);
  try {
    flushSync(draw);
  } finally {
    landing = null;
  }
  if (waits.length) await Promise.race([Promise.all(waits), new Promise((r) => window.setTimeout(r, WAIT))]);
}

type Vt = { finished: Promise<void>; ready: Promise<void> };
let running: Vt | null = null;
/** Our own animations of the change of screens under way, or of the pictures the browser moves. */
const shifting = (): Animation[] => document.getAnimations().filter((a) => /^::view-transition/.test((a.effect as KeyframeEffect | null)?.pseudoElement || ''));

/** Nothing moves before the first picture of the move is on the glass (29 December 2026, his screen recording). An iPhone starts the clock of a move and only then
 *  draws the screen that comes, and the library takes it a twentieth of a second and more. So the first picture he saw of a move back to the library had
 *  already done 55 to 70 hundredths of the way, four times out of four: a jump, and then a slow end. The move is held at its beginning until that
 *  picture has been drawn, and its clock starts there. */
async function set(): Promise<void> {
  const all = shifting();
  for (const a of all) {
    a.pause();
    a.currentTime = 0;
  }
  const drawn = new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  await Promise.race([drawn, new Promise((r) => window.setTimeout(r, 150))]); // (put away meanwhile, a page is given no pictures)
  for (const a of all) a.play();
  begun(all[0]);
}

// On an iPhone's Safari a swipe from the edge has moved the pages by itself before we hear of it, so ours would be a second move over it.
let swiped = false;
// Every part of the page that reads the address hears of a change through this one place (23 December 2026). Each used to listen for
// itself, and the iPhone app has two or three: the first began the move, and the next put the new screen up at once, before the old one had
// been looked at. So the screen changed in a single frame, and then moved in over itself.
const readers = new Set<() => void>();
const tell = () => [...readers].forEach((f) => f());
let up: string | null = null; // the address of the screen that is up, while that is not the one in the address bar yet
let put = true; // it is up: false from the change of address until then
let next = false;
let first: (() => void) | null = null;
/** Goes to a screen, and does this just before it is put up: an app is removed in the moment its page has gone. A moment earlier, "that tool is not on
 *  this device" stood in its place for a frame or two (23 December 2026). */
export function goAs(path: string, f: () => void): void {
  if (first) {
    // Another is still waiting for its move: two apps removed within a second and a half left the first one there (24 December 2026).
    const was = first;
    first = null;
    was();
  }
  first = f;
  go(path, undefined, true);
  window.setTimeout(() => first === f && ((first = null), f()), 1500); // whatever happens to the move, it is done
}
const on = () => {
  if (APP_LINKS) readLink();
  const to = parseHash(location.hash).parts;
  const same = to.join('/') === shown.join('/');
  if (running && same && !put) return; // the same screen, said more fully before it is up: it comes up with what the address says then
  if (running && !same) {
    // Somebody went on before the last move had ended. A browser would drop that one half way and jump to its end: it is finished
    // quickly instead, and the next one starts from there.
    if (next) return;
    next = true;
    const { ready, finished } = running;
    ready.then(() => shifting().forEach((a) => a.updatePlaybackRate(4)), () => undefined);
    finished.catch(() => undefined).then(() => {
      next = false;
      on();
      if (!running) settledSubs.forEach((f) => f());
    });
    return;
  }
  // A link opens its app from the screen that is there, with nothing moving in between.
  const kind = swiped || (APP_LINKS && to[0] === 'm') || (!first && theirs?.(shown, to)) ? null : kindOf(shown, to);
  swiped = false;
  const address = location.hash;
  shown = to;
  const show = () => {
    const f = first;
    first = null;
    f?.();
    const now = parseHash(location.hash).parts;
    up = now.join('/') === to.join('/') ? location.hash : address;
    put = true;
    tell();
  };
  const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => Vt };
  const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!kind || !doc.startViewTransition || !moves() || document.hidden) return show();
  put = false;
  asked(slow ? 'fade' : (kind as Move)); // how long it takes and how smooth it is, on this phone (lib/felt.ts)
  document.documentElement.dataset.vt = slow ? 'fade' : kind;
  moving++;
  const sent = !slow && !!stopHere()?.matches('.h-send');
  let unname = slow ? () => undefined : nameStop(); // the full stop goes across with them (lib/stop.ts)
  const done = () => {
    over(next);
    unname();
    running = null;
    moving = Math.max(0, moving - 1);
    if (moving) return;
    delete document.documentElement.dataset.vt;
    if (!next) settledSubs.forEach((f) => f()); // somebody has gone on: nothing heavy starts on a screen that is about to go
  };
  try {
    const t = doc.startViewTransition(async () => {
      const waits: Promise<void>[] = (landing = []);
      try {
        flushSync(show);
        unname();
      } finally {
        landing = null;
      }
      if (waits.length) await Promise.race([Promise.all(waits), new Promise((r) => window.setTimeout(r, WAIT))]);
      if (slow) return;
      // The send button becomes the head of the line on the next screen, whose first part can come a moment after it.
      for (let i = 0; i < 5 && sent && !stopHere(); i++) await new Promise((r) => window.setTimeout(r, 16));
      unname = nameStop();
    });
    running = t;
    t.ready.then(set, () => undefined); // ended before it began: the phone was put away
    t.finished.catch(() => undefined).then(done);
  } catch {
    done();
    show();
  }
};
const cameBack = (e: PopStateEvent) => void (swiped = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true);
const listen = (fn: () => void) => {
  if (!readers.size) {
    up = location.hash;
    window.addEventListener('popstate', cameBack);
    window.addEventListener('hashchange', on);
  }
  readers.add(fn);
  return () => {
    readers.delete(fn);
    if (readers.size) return;
    up = null;
    window.removeEventListener('popstate', cameBack);
    window.removeEventListener('hashchange', on);
  };
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(listen, () => up ?? location.hash);
  return useMemo(() => parseHash(hash), [hash]);
}
