// A tiny hash router: '#/t/abc?tab=history'. The browser's Back button and the
// phone's back gesture walk through screens (and builder steps) for free.
import { useMemo, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { APP_LINKS, LINK } from '../config';
import { asked, begun, type Move, over } from './felt';
import { HOLD, gone, wayBack } from './pagemove';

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
// The library stands to the right of the first screen and to the left of You (Julian, 1 January 2027: it came out from the left, although its button is on the right).
const RANK: Record<string, number> = { start: 0, '': 1, x: 1, you: 2, ready: 2, safe: 3, page: 3, make: 3, new: 3 };
if (APP_LINKS && typeof location !== 'undefined') readLink(); // before the first look at the address
let shown = typeof location !== 'undefined' ? parseHash(location.hash).parts : [];
function kindOf(from: string[], to: string[]): string | null {
  const a = from[0] || '', b = to[0] || '';
  if (a === b && (from[1] || '') === (to[1] || '')) return null;
  if (b === 't') return a === 'make' ? 'fade' : 'open';
  if (a === 't') return b === '' || b === 'x' ? 'close' : 'fade';
  const ra = RANK[a] ?? 2, rb = RANK[b] ?? 2;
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
export async function firstUp(draw: () => void, most = WAIT): Promise<void> {
  const waits: Promise<void>[] = (landing = []);
  try {
    flushSync(draw);
  } finally {
    landing = null;
  }
  if (waits.length) await Promise.race([Promise.all(waits), new Promise((r) => window.setTimeout(r, most))]);
}
/** The screen that is up is drawn in another way (the library's look): the old one stands until the pictures of the new one are there, goes, and then the new
 *  one comes up in its place (over each other, two sets of names were read at once), while the sheet over them stays as it is (moves.css). It went from one picture to the next, and for one of them there was bare blue (his recording, 31 December 2026). */
export function redraw(draw: () => void): void {
  const doc = document as Document & { startViewTransition?: (f: () => Promise<void>) => Vt };
  if (!moves() || running || !doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return draw();
  const root = document.documentElement;
  root.dataset.vt = 'look';
  const vt = (running = doc.startViewTransition(() => firstUp(draw, 600)));
  const end = () => {
    if (running !== vt) return;
    running = null;
    delete root.dataset.vt;
  };
  vt.ready.catch(() => undefined);
  vt.finished.then(end, end);
}

type Vt = { finished: Promise<void>; ready: Promise<void>; skipTransition: () => void };
let running: Vt | null = null;
/** Our own animations of the change of screens under way, or of the pictures the browser moves. */
const shifting = (): Animation[] => document.getAnimations().filter((a) => /^::view-transition/.test((a.effect as KeyframeEffect | null)?.pseudoElement || ''));

// (Nothing is lost of a move while an iPhone draws its first picture: it stands still for the first moments, lib/pagemove.ts. Until 31 December 2026 it was stopped here
// at its beginning until two pictures had been asked for, and on Julian's iPhone it still began a third of the way in.)

// A move turns round where it is (30 December 2026). Asked to go back while You was coming in, it came all the way in first, and only then did a second
// move begin. On an iPhone nothing waits for a move, and here nothing does now: the two pictures go back from where they are, by the same curve, the
// page that was there is put up again under its own picture, and it is over.
type End = { parts: string[]; hash: string };
type Slide = { kind: 'push' | 'pop'; ends: [End, End]; to: 0 | 1; up: 0 | 1; turned: boolean; runs: Animation[]; at?: (ms: number) => number };
let slide: Slide | null = null;
const which = (a: Animation): string => (a.effect as KeyframeEffect).pseudoElement || '';
const ms = (a: Animation | undefined): number => Number(a?.currentTime) || 0;
/** The two pictures go to the other end, from where they are, and `there` is called when they are there. */
function turn(s: Slide, there: () => void): void {
  const all = shifting();
  const on = ms(all.find((a) => which(a) === '::view-transition-new(root)'));
  const at = s.at || gone; // how far they are after so many ms of what moves them
  const from = at(s.runs[0] ? ms(s.runs[0]) : on);
  const speed = (from - at((s.runs[0] ? ms(s.runs[0]) : on) - 8)) / 0.008; // it turns with the speed it has, and never from one picture to the next
  s.turned = true;
  const to = s.to;
  if (Math.abs(from - to) < 0.004) {
    for (const a of all) a.pause(); // or it would still come in for the two pictures that are waited for (30 December 2026)
    return void requestAnimationFrame(() => requestAnimationFrame(there)); // it had not begun (and Chrome falls over where its first picture is skipped)
  }
  const push = s.kind === 'push';
  const steps = wayBack(from - to, speed).map((x) => Math.min(1, Math.max(0, to + x)));
  const go = (k: 'old' | 'new'): Animation => {
    const x = (p: number) => ({ transform: `translateX(${(k === 'old' ? p * (push ? -28 : 100) : (1 - p) * (push ? 100 : -28)).toFixed(3)}%)` }); // as in page-move.css
    return document.documentElement.animate(steps.map(x), { duration: ((steps.length - 1) * 1000) / 60, easing: 'linear', fill: 'both', pseudoElement: `::view-transition-${k}(root)` });
  };
  const was = s.runs;
  const runs = (s.runs = [go('old'), go('new')]);
  s.at = (t) => {
    const i = Math.max(0, Math.min(steps.length - 1, (t * 60) / 1000));
    return steps[Math.floor(i)] + (steps[Math.ceil(i)] - steps[Math.floor(i)]) * (i % 1);
  };
  // What the style sheet began stands still underneath, which keeps the two pictures up.
  for (const a of all) if (!was.includes(a)) a.pause();
  was.forEach((a) => a.cancel());
  runs[1].finished.then(() => s.runs === runs && there(), () => undefined);
}

// A finger is heard while two screens change places (30 December 2026: for half a second after every change a tap did nothing). The browser gives such a
// tap to the pictures of the two, so we give it to what it was for. The way back is pressed there and then, and the move turns round. Anything else waits
// for the screen it is on, which hurries. The second of two quick taps on one spot is left out: it was meant for the button that has just gone.
type Spot = { x: number; y: number; t: number };
let lastDown: Spot = { x: 0, y: 0, t: -1e9 };
let onPictures: Spot | null = null;
let later: Spot | null = null;
let changedAt = -1e9; // when they last went to another screen
let lastClick = { x: 0, y: 0, t: -1e9, on: '' };
function fingerDown(e: PointerEvent): void {
  const at = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  const again = at.t - lastDown.t < 350 && Math.hypot(at.x - lastDown.x, at.y - lastDown.y) < 30;
  onPictures = running && e.isPrimary && !again && e.target === document.documentElement ? at : null;
  lastDown = at;
}
function fingerUp(e: PointerEvent): void {
  const at = onPictures;
  onPictures = null;
  if (!at || e.timeStamp - at.t > 500 || Math.hypot(e.clientX - at.x, e.clientY - at.y) > 10) return;
  if (!running) return press(at);
  if (slide && slide.up === slide.to)
    for (const b of document.querySelectorAll<HTMLButtonElement>('#app button:is([aria-label="Back"], [aria-label="Your apps"])')) {
      const r = b.getBoundingClientRect();
      if (r.width && !b.disabled && !b.closest('[inert]') && at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom) return b.click();
    }
  later = at;
  shifting().forEach((a) => a.updatePlaybackRate(4));
}
/** The iPhone's engine can give the second tap to the screen that has come, move or no move: two taps on Back opened the first screen (30 December 2026). */
function second(e: MouseEvent): void {
  if (!e.isTrusted || !e.detail) return; // (a keyboard's press has no finger)
  const was = lastClick;
  lastClick = { x: e.clientX, y: e.clientY, t: e.timeStamp, on: location.hash }; // when the finger was there, not when a busy phone got round to it
  if (was.on === lastClick.on || lastClick.t - was.t > 400 || changedAt < was.t || Math.hypot(lastClick.x - was.x, lastClick.y - was.y) > 30) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}
function press({ x, y }: Spot): void {
  const el = document.elementFromPoint(x, y);
  const box = el?.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
  if (box) {
    box.focus();
    try {
      box.setSelectionRange(box.value.length, box.value.length); // an iPhone puts the cursor before the first letter of a box that a script gives the keyboard to
    } catch {
      /* a box with no words in it, such as a date */
    }
  }
  el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: x, clientY: y }));
}

// On an iPhone's Safari a swipe from the edge has moved the pages by itself before we hear of it, so ours would be a second move over it.
let swiped = false;
/** What this does changes the screen, and the finger has moved the two by itself (lib/edge.ts). The change of address is heard here and now, so that the
 *  screen that was moved away is gone before it could be seen again. */
export function noMove(f: () => void): void {
  swiped = true;
  f();
  flushSync(on);
  swiped = false;
}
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
/** Puts up the screen a turned move goes to, under its own picture. */
function bring(s: Slide): void {
  s.up = s.to;
  up = s.ends[s.to].hash;
  tell();
}
const on = () => {
  if (APP_LINKS) readLink();
  const to = parseHash(location.hash).parts;
  const same = to.join('/') === shown.join('/');
  if (!same) changedAt = performance.now();
  if (running && same && !put) return; // the same screen, said more fully before it is up: it comes up with what the address says then
  if (running && !same) {
    // Somebody went on before the last move had ended. A browser would drop that one half way and jump to its end: it is finished
    // quickly instead, and the next one starts from there.
    if (next) return;
    const { ready, finished } = running;
    const s = slide;
    if (s && !first && to.join('/') === s.ends[s.to ? 0 : 1].parts.join('/')) {
      s.to = s.to ? 0 : 1;
      s.ends[s.to] = { parts: to, hash: location.hash };
      shown = to;
      const end = () => {
        if (slide !== s) return;
        if (s.up !== s.to) flushSync(() => bring(s));
        vt.skipTransition();
      };
      const vt = running;
      ready.then(() => slide === s && turn(s, end)).catch(end); // (one that cannot be turned is over at once)
      return;
    }
    next = true;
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
  const from: End = { parts: shown, hash: up ?? address };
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
  const doc = document as Document & { startViewTransition?: unknown };
  if (!kind || !doc.startViewTransition || !moves() || document.hidden) return show();
  put = false;
  change(kind, show, kind === 'push' || kind === 'pop' ? [from, { parts: to, hash: address }] : null);
};
/** The change itself, by the browser: `show` puts the next screen up. `ends`: the two addresses, where it has them, so that it can be turned round. */
function change(kind: string, show: () => void, ends: [End, End] | null): void {
  const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => Vt };
  const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  asked(slow ? 'fade' : (kind as Move)); // how long it takes and how smooth it is, on this phone (lib/felt.ts)
  document.documentElement.dataset.vt = slow ? 'fade' : kind;
  moving++;
  const done = () => {
    const s = slide;
    slide = null;
    s?.runs.forEach((a) => a.cancel()); // or they would hold the pictures of the next move
    over(next || !!s?.turned);
    running = null;
    if (s && s.up !== s.to) bring(s); // cut short on its way back: the phone was put away
    moving = Math.max(0, moving - 1);
    if (moving) return;
    delete document.documentElement.dataset.vt;
    const at = later;
    later = null;
    if (at && !next) press(at);
    if (!next) settledSubs.forEach((f) => f()); // somebody has gone on: nothing heavy starts on a screen that is about to go
  };
  try {
    const t = doc.startViewTransition(async () => {
      const waits: Promise<void>[] = (landing = []);
      try {
        flushSync(show);
      } finally {
        landing = null;
      }
      if (waits.length) await Promise.race([Promise.all(waits), new Promise((r) => window.setTimeout(r, WAIT))]);
    });
    running = t;
    slide = !slow && ends && (kind === 'push' || kind === 'pop') ? { kind, ends, to: 1, up: 1, turned: false, runs: [] } : null;
    t.ready.then(() => begun(kind === 'push' || kind === 'pop' ? HOLD : 0), () => undefined); // ended before it began: the phone was put away
    t.finished.catch(() => undefined).then(done);
  } catch {
    done();
    show();
  }
}
/** From one step to the next of a screen that keeps its address (the age question, and from it to the first screen: 30 December 2026, they were cut together).
 *  They change places as two screens do. */
export function step(kind: 'push' | 'pop', show: () => void): void {
  if (running || !('startViewTransition' in document) || !moves() || document.hidden) return flushSync(show);
  change(kind, show, null);
}
const cameBack = (e: PopStateEvent) => void (swiped = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true);
const listen = (fn: () => void) => {
  if (!readers.size) {
    up = location.hash;
    window.addEventListener('popstate', cameBack);
    window.addEventListener('hashchange', on);
    window.addEventListener('pointerdown', fingerDown, true);
    window.addEventListener('pointerup', fingerUp, true);
    window.addEventListener('click', second, true);
  }
  readers.add(fn);
  return () => {
    readers.delete(fn);
    if (readers.size) return;
    up = null;
    window.removeEventListener('popstate', cameBack);
    window.removeEventListener('hashchange', on);
    window.removeEventListener('pointerdown', fingerDown, true);
    window.removeEventListener('pointerup', fingerUp, true);
    window.removeEventListener('click', second, true);
  };
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(listen, () => up ?? location.hash);
  return useMemo(() => parseHash(hash), [hash]);
}
