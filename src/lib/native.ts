// What only the iPhone app can do: a real buzz, a daily reminder for any tool, and keeping everything in the phone's own
// app storage. Each piece is loaded only in the iPhone build (NATIVE), so the web link carries none of it.
//
// Reminders come from this app, never from an app the AI wrote: those stay sealed off from everything on the phone
// (App Review Guidelines 4.7.2), and the AI is told they have no notifications of their own.
import { useEffect } from 'react';
import { LOOK, MAKE_URL, NATIVE } from '../config';
import { edgePull } from './edge';
import { PAYS } from './plan'; // PAY
import { go } from './router';
import { stopHere } from './stop';
import { read, write } from './store';
import { buzzOn } from './track';
import { clockHere } from './units';
import { who } from './who';

/** A buzz, by what it is for (order H, 22 December 2026; section 4 of the research called refs): tick, an ordinary thing falling into its
 *  place; light, a choice or something of theirs; medium, a step taken; knock, three in a row at the end of the reveal, from the published
 *  chart of (Not Boring) Habits. They follow the phone's own setting for buzzes, and the switch Buzzes in You (25 December 2026, when the sounds went). */
export async function haptic(kind: 'tick' | 'light' | 'medium' | 'heavy' | 'knock' | 'success' | 'error'): Promise<void> {
  if (!NATIVE || !buzzOn()) return;
  try {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics');
    const hit = (style: 'Light' | 'Medium' | 'Heavy') => Haptics.impact({ style: ImpactStyle[style] }).catch(() => undefined);
    if (kind === 'success') await Haptics.notification({ type: NotificationType.Success });
    else if (kind === 'error') await Haptics.notification({ type: NotificationType.Error });
    else if (kind === 'tick') {
      await Haptics.selectionStart(); // the phone plays nothing for a change until it has been told that one is coming
      await Haptics.selectionChanged();
      await Haptics.selectionEnd();
    } else if (kind === 'knock') {
      void hit('Light');
      window.setTimeout(() => void hit('Heavy'), 110);
      window.setTimeout(() => void hit('Medium'), 190);
    } else await hit(kind === 'medium' ? 'Medium' : kind === 'heavy' ? 'Heavy' : 'Light');
  } catch {
    /* no buzz on this phone */
  }
}

/* ---------- the feel of an iPhone app (22 December 2026, the Apple approval order) ----------
   What a page does and an app does not, put right in the iPhone app only: the keyboard, the clock and battery, a swipe from
   the edge, a tap on the clock, larger text.

   The next few functions are also written, as words, into every mini app there (FEEL in lib/make.ts), because a sealed frame
   hears only its own touches. So each may use nothing from outside itself but the browser. */

/** A tap outside a box, or a drag, puts the keyboard away: with no grey bar over it, a box of several lines has no "Done". */
export function tapAway(): void {
  let y = 0;
  const box = (): HTMLElement | null => {
    const a = document.activeElement as HTMLElement | null;
    return a && (/^(INPUT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable) ? a : null;
  };
  addEventListener(
    'touchstart',
    (e) => {
      y = e.touches[0].clientY;
      // An iPhone enlarges the whole page when a box with letters under 16 points is tapped, and leaves it so (29 December 2026: an AI-made car app had 13).
      const t = (e.target as Element).closest?.<HTMLElement>('input,textarea,select,[contenteditable]');
      if (t && parseFloat(getComputedStyle(t).fontSize) < 16) t.style.fontSize = '16px';
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      const a = box();
      if (a && !a.contains(e.target as Node) && Math.abs(e.touches[0].clientY - y) > 14) a.blur();
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    (e) => {
      const a = box();
      const t = e.target as Element;
      if (a && t.closest && !t.closest('input,textarea,select,button,a,label,[role="button"],[contenteditable]')) a.blur();
    },
    { passive: true },
  );
}

/** The keyboard has come up and the page is shorter: the list round the box being typed in moves just enough to show it.
 *  Never scrollIntoView, which also moves things that are not meant to scroll. */
export function showBox(): void {
  const a = document.activeElement;
  if (!a || a === document.body || a.tagName === 'IFRAME') return;
  let s = a.parentElement;
  while (s && !(s.scrollHeight > s.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
  const l = s || document.scrollingElement;
  if (!l) return;
  const r = a.getBoundingClientRect();
  const b = s ? s.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const low = Math.min(innerHeight, b.bottom) - 12;
  const high = Math.max(0, b.top) + 12;
  if (r.bottom > low) l.scrollTop += Math.min(r.bottom - low, r.top - high);
  else if (r.top < high) l.scrollTop += r.top - high;
}

/** The clock was tapped: whatever is in the middle of the screen goes back to its top, as any list on an iPhone does. */
export function toTop(): void {
  let x = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  if (x && x.tagName === 'IFRAME') return void (x as HTMLIFrameElement).contentWindow?.postMessage({ __host: 1, op: 'top' }, '*');
  while (x && !(x.scrollTop > 0)) x = x.parentElement;
  if (x) x.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/** A finger in from the left edge and across: `back` once it lifts, if it went far enough or fast enough. A slider, or a
 *  drawing or a game that takes every drag, keeps it; and so does an app built on the kit with a second screen open, whose
 *  own swipe follows the finger (kit/v1/kit.js). */
export function edgeSwipe(back: () => void): void {
  let on = false;
  let sure = false;
  let x = 0;
  let y = 0;
  let to = 0;
  let t = 0;
  addEventListener(
    'touchstart',
    (e) => {
      const p = e.touches[0];
      on = e.touches.length === 1 && p.clientX <= 24 && !e.defaultPrevented && !/^#\/?start(\?|$)/.test(location.hash) && !document.querySelector('.is-under'); // (nothing stands to the left of the first screen)
      for (let n = e.target as Element | null; on && n && n.nodeType === 1; n = n.parentElement) if ((n as HTMLInputElement).type === 'range' || getComputedStyle(n).touchAction === 'none') on = false;
      sure = false;
      x = to = p.clientX;
      y = p.clientY;
      t = Date.now();
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (!on) return;
      const p = e.touches[0];
      to = p.clientX;
      const up = Math.abs(p.clientY - y);
      if (e.defaultPrevented || e.touches.length > 1 || (!sure && up > 10 && up > to - x)) on = false;
      else if (to - x > 10) sure = true;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    () => {
      const far = to - x;
      if (on && sure && (far > Math.min(innerWidth * 0.28, 130) || (far > 40 && far / Math.max(1, Date.now() - t) > 0.6))) back();
      on = false;
    },
    { passive: true },
  );
  addEventListener('touchcancel', () => void (on = false), { passive: true });
}

/** That swipe inside a mini app, at its first screen: an open sheet, a player or a lock over it stays, a page not built on
 *  the kit presses its own Back when it shows one, and otherwise there is nowhere to go but `home`. */
export function appBack(home: () => void): void {
  const W = innerWidth;
  const H = innerHeight;
  const all = (s: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(s)];
  // On the screen, and nothing over it: hidden, faded out or slid away is not.
  const up = (x: Element): boolean => {
    const r = x.getBoundingClientRect();
    const l = Math.max(0, r.left);
    const w = Math.min(W, r.right) - l;
    const o = Math.max(0, r.top);
    const h = Math.min(H, r.bottom) - o;
    const e = w > 1 && h > 1 ? document.elementFromPoint(l + w / 2, o + h / 2) : null;
    return !!e && x.contains(e);
  };
  if (all('[role=dialog],dialog[open]').some(up)) return;
  if (!document.documentElement.hasAttribute('data-kit')) {
    const b = all('button,a,[role=button]').find((x) => {
      const says = (x.getAttribute('aria-label') || x.textContent || '').trim();
      return (/^[^a-z]*back([^a-z]|$)/i.test(says) || /^[←‹❮<]$/.test(says)) && x.getBoundingClientRect().top < 120 && up(x);
    });
    if (b) return b.click();
  }
  // A layer of its own over the whole app (a timer running, a session playing): it covers another screen, drawn under it.
  const whole = (x: Element): boolean => {
    const r = x.getBoundingClientRect();
    const c = getComputedStyle(x);
    return r.width >= W * 0.9 && r.height >= H * 0.9 && r.top < H * 0.2 && c.opacity !== '0' && c.visibility !== 'hidden' && c.pointerEvents !== 'none';
  };
  for (let l = document.elementFromPoint(W / 2, H / 2); l && l !== document.body && l.parentElement; l = l.parentElement) {
    const top = l;
    if (getComputedStyle(l).position === 'fixed' && whole(l) && [...l.parentElement.children].some((x) => x !== top && whole(x))) return;
  }
  home();
}

/** To every mini app that is open. */
const tellApps = (op: string, v: unknown): void => document.querySelectorAll<HTMLIFrameElement>('.ap-frame').forEach((f) => f.contentWindow?.postMessage({ __host: 1, op, v }, '*'));

/** The swipe presses the screen's own way back, so each screen keeps its own rules. Never "Stop": a swipe does not throw a
 *  build away. The library is where every way back ends, so there it does nothing. */
export const pressBack = (): void => wayBack()?.click();
export function wayBack(): HTMLButtonElement | undefined {
  if (!location.hash.replace(/^#\/?/, '') || document.querySelector('.k-sheet-wrap, .h-hold, .ap-reveal')) return;
  // Home is the way out of an app. Only one that could be tapped: not switched off, and with nothing over it.
  const free = (b: HTMLButtonElement): boolean => {
    const r = b.getBoundingClientRect();
    return !b.disabled && r.width > 0 && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  };
  for (const l of ['Back', 'Your apps', 'Home']) for (const b of document.querySelectorAll<HTMLButtonElement>(`#app button[aria-label="${l}"]`)) if (free(b)) return b;
}

let held = false; // the page stays as it is while the keyboard goes down
let down = false; // it has gone meanwhile
let settle = (): void => undefined;
/** The send button was pressed: the keyboard goes down now, under a page that stands still, and what comes back is called when that page has gone.
 *  It went down in the middle of the slide to the next screen, which was laid out again at every picture (30 December 2026). */
export function keyboardAway(): () => void {
  const a = document.activeElement as HTMLElement | null;
  if (!document.documentElement.hasAttribute('data-kb') || !a?.matches('input, textarea')) return () => undefined;
  held = true;
  a.blur();
  return () => {
    if (!held) return;
    held = false;
    if (down) settle();
  };
}
/** The keyboard (22 December 2026). A web view pushes the whole page up to show the box being typed in, so the name slid off
 *  the top and what sat under the box was hidden. Now the page stays put and ends where the keyboard begins (--kb, in
 *  styles.css), and an open app does the same. The grey bar with the arrows, which marks a web form, is off. */
async function keyboard(): Promise<void> {
  const { Keyboard } = await import('@capacitor/keyboard');
  const root = document.documentElement;
  // How tall it was last time, also before the app was last shut; on a phone that has never had it up, as tall as an iPhone of that size has it. Without that the
  // very first tap in the box had it covered, and it climbed out a quarter of a second later (the film of a walk, 2 January 2027). An iPad's is not guessed.
  let tall = innerWidth < 600 ? read<number>('kb-tall', 0) || (innerHeight < 700 ? 260 : 340) : 0;
  let soon = 0;
  const to = (h: number): void => {
    window.clearTimeout(soon);
    if (held && h <= 0) return void (down = true);
    down = false;
    root.style.setProperty('--kb', Math.round(h) + 'px');
    root.toggleAttribute('data-kb', h > 0);
    // For a box in a sheet: until the keyboard is down again, also when the sheet has gone before it.
    if (h <= 0) root.removeAttribute('data-kbs');
    else root.toggleAttribute('data-kbs', !!document.activeElement?.closest('.k-sheet-wrap') || (root.hasAttribute('data-kbs') && !document.activeElement?.matches('input, textarea')));
    tellApps('kb', h > 0);
    if (h > 0) window.setTimeout(showBox, 280);
  };
  settle = () => to(0);
  await Keyboard.addListener('keyboardWillShow', (i) => {
    if (tall !== i.keyboardHeight && innerWidth < 600) write('kb-tall', i.keyboardHeight);
    to((tall = i.keyboardHeight));
  });
  // The word of it comes a few pictures after the keyboard itself has started, so on the first screen the box was covered by it and then climbed out (Julian's
  // recording, 1 January 2027: "pretty glitchy"). The page knows how tall it will be, and goes up with the touch. No keyboard after all
  // (one of its own on an iPad): down again, and it no longer guesses.
  document.addEventListener('focusin', (e) => {
    if (!tall || held || root.hasAttribute('data-kb') || !(e.target as HTMLElement).matches?.('.h-ri textarea')) return;
    to(tall);
    soon = window.setTimeout(() => ((tall = 0), to(0)), 700);
  });
  await Keyboard.addListener('keyboardWillHide', () => to(0));
  await Keyboard.setAccessoryBarVisible({ isVisible: false });
}

// The clock, battery and signal at the top of the screen: white over something dark, black over something light. Left to
// itself the phone goes by its own light or dark setting alone, so over most apps in the dark they could not be read.
let away = false; // the app is on its way, and Everything's own page is what stands under the clock
let over: boolean | null = null; // an app's own colour is under them, and whether it is dark
let inked = '';
function ink(): void {
  if (!NATIVE) return;
  const dark = (away ? null : over) ?? document.documentElement.dataset.dark === '1';
  if (inked === String(dark)) return;
  inked = String(dark);
  void import('@capacitor/core')
    .then(({ SystemBars, SystemBarsStyle }) => SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }))
    .catch(() => undefined);
}
/** An app on its way out of its card or back into it: the clock goes by the page it stands on, not by the app (31 December 2026, his recording: black on black for a
 *  second after an app was closed, and for a moment before one had grown up to it). */
export function clockHome(on: boolean): void {
  away = on;
  ink();
}
/** While this is on the screen the clock reads over that colour (null: over Everything's own page). */
export function ClockInk({ dark }: { dark: boolean | null }): null {
  useEffect(() => {
    over = dark;
    ink();
    return () => {
      over = null;
      ink();
    };
  }, [dark]);
  return null;
}

/** Larger text, as an iPhone's own apps do it (29 December 2026): small words grow as far as the phone says, big numbers hardly or not at all, and a row
 *  of tabs or choices a little. Until then everything stopped at 115%. Words into every mini app there too, so it uses nothing from outside itself.
 *  It looks at what is drawn later as well; with ordinary text it does nothing. */
export function bigText(size: number): void {
  const d = document as Document & { __big?: number; __says?: number };
  if ((d.__big || 100) === size) return;
  const first = !d.__big;
  d.__big = size;
  const key = '-webkit-text-size-adjust';
  document.body.style.setProperty(key, size + '%', 'important');
  document.documentElement.toggleAttribute('data-big', size > 100);
  // An iPhone gives the size of a letter after it has grown, Chrome before.
  const p = document.documentElement.appendChild(document.createElement('u'));
  p.style.cssText = `position:absolute;visibility:hidden;font-size:20px;${key}:${size}%`;
  d.__says = (parseFloat(getComputedStyle(p).fontSize) || 20) > 20.5 ? 1 : 0;
  p.remove();
  const one = (e: Element): void => {
    if (e.tagName === 'svg' && e.querySelector('text')) return (e as SVGSVGElement).style.setProperty(key, Math.min(d.__big || 100, 115) + '%'); // a drawing's own words, which have their places
    if (!(e instanceof HTMLElement) || (!/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && ![...e.childNodes].some((n) => n.nodeType === 3 && (n as Text).data.trim()))) return;
    const s = getComputedStyle(e);
    const now = d.__big || 100;
    const have = parseFloat(s.getPropertyValue(key)) || 100;
    const px = parseFloat(s.fontSize) / (d.__says ? have / 100 : 1);
    const held = e.closest('[data-cap],.ui-seg,.ui-tabbar'); // data-cap: a row or a ring with no room to grow; "100", none at all
    const want = Math.min(now, px >= 40 ? 100 : held ? +(held.getAttribute('data-cap') || 115) : px >= 28 ? 115 : now);
    if (have !== want) e.style.setProperty(key, want + '%');
  };
  const all = (e: Element): void => (one(e), e.querySelectorAll('*').forEach(one));
  all(document.body);
  if (first)
    new MutationObserver((ms) => {
      if ((d.__big || 100) > 100) for (const m of ms) m.addedNodes.forEach((n) => (n.nodeType === 1 ? all(n as Element) : one(m.target as Element)));
    }).observe(document.body, { childList: true, subtree: true });
}

let size = 100;
/** The phone's larger text, up to 135%, the last of its seven ordinary sizes; the five after it, for weak sight, stay at that. Smaller text stays as it is. */
function textSize(): void {
  const p = document.body.appendChild(document.createElement('i'));
  p.style.cssText = 'position:absolute;visibility:hidden;font:-apple-system-body;-webkit-text-size-adjust:100%'; // (or it grows with what it measures)
  size = Math.round(Math.min(1.35, Math.max(1, (parseFloat(getComputedStyle(p).fontSize) || 17) / 17)) * 100);
  p.remove();
  bigText(size); // and data-big, for the few rows that need more room then (styles.css)
  tellApps('size', size);
}

let foot = -1;
/** How much of the foot of the screen the phone keeps for its home bar. An app's frame touches that edge and no other. It is
 *  written into the page, and a page that changed would start again, so it is measured once; the frame is told if it moves. */
export function footInset(again = false): number {
  if (foot >= 0 && !again) return foot;
  const now = footNow();
  if (foot < 0) foot = now;
  return now;
}
/** The same, as it is this moment: for a picture of an app, which is made once and never told. */
export function footNow(): number {
  const p = document.body.appendChild(document.createElement('i'));
  p.style.cssText = 'position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)';
  const now = Math.round(parseFloat(getComputedStyle(p).paddingBottom)) || 0;
  p.remove();
  return now;
}

/** What an app is told as it opens, before it is shown: the size of the phone's text, and the foot of the screen. */
export function tellNewApp(): void {
  if (!NATIVE) return;
  tellApps('size', size);
  tellApps('foot', footInset(true));
}

/** The first screen is drawn: the launch screen's mark goes, and its full stop flies to the one on this screen (ios/App/App/Opening.swift). The one here is
 *  not to be seen until the other lies on it, or after a second and a half, whatever has happened. */
export async function opened(): Promise<void> {
  if (!NATIVE) return;
  const e = stopHere();
  const r = e?.getBoundingClientRect();
  const [red, g, b] = (e ? getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || [] : []).map(Number);
  const seen = (): void => void e?.style.removeProperty('visibility');
  e?.style.setProperty('visibility', 'hidden');
  const late = window.setTimeout(seen, 1500);
  try {
    const { registerPlugin } = await import('@capacitor/core');
    await registerPlugin<{ opened(o: object): Promise<void> }>('EverythingAllows').opened(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width, ...(b >= 0 ? { r: red, g, b } : {}) } : {});
  } catch {
    /* an older shell: no mark is over the page */
  }
  window.clearTimeout(late);
  seen();
  document.documentElement.dataset.opened = '1';
  window.dispatchEvent(new Event('ev-opened')); // the first screen's show begins now (pieces/RiseStage.tsx)
}

function feel(): void {
  tapAway();
  edgePull(wayBack); // first: what it takes, the other leaves
  edgeSwipe(pressBack);
  window.addEventListener('statusTap', toTop); // sent by the shell when the clock is tapped (ios/App/App/Feel.swift)
  window.addEventListener('resize', () => tellApps('foot', footInset(true))); // turned round, or its window made smaller, on an iPad
  textSize();
  document.addEventListener('visibilitychange', () => document.hidden || textSize()); // changed in Settings, and come back
  new MutationObserver(ink).observe(document.documentElement, { attributes: true, attributeFilter: ['data-dark'] });
  ink();
  void keyboard().catch(() => undefined);
}

/** Whether the camera is turned off for Everything in the phone's Settings (ios/App/App/Feel.swift). Asked as the photo sheet
 *  opens, not on the tap: the phone opens its camera only for the tap itself. */
export async function cameraOff(): Promise<boolean> {
  if (!NATIVE) return false;
  try {
    const { registerPlugin } = await import('@capacitor/core');
    return (await registerPlugin<{ camera(): Promise<{ off: boolean }> }>('EverythingAllows').camera()).off;
  } catch {
    return false;
  }
}

/**
 * While an app with a PIN is open, the picture the phone takes of Everything for the list of open apps is a plain page (22 December 2026,
 * the 20th row of the native-feel list). The shell puts it there as the app is left (ios/App/App/Feel.swift): the picture is taken before
 * a page could draw anything itself.
 */
let covers = false;
export async function coverApp(on: boolean): Promise<void> {
  if (!NATIVE || on === covers) return;
  covers = on;
  try {
    const { registerPlugin } = await import('@capacitor/core');
    await registerPlugin<{ cover(o: { on: boolean }): Promise<void> }>('EverythingAllows').cover({ on });
  } catch {
    /* no shell to ask */
  }
}

/** `skip`: days it is not to come, as 2027-01-04 (31 December 2026). Every other day it comes as before. */
export type Reminder = { h: number; m: number; skip?: string[] };
const KEY = 'reminders';
/** Without one a note comes with no sound and no buzz. There is no file of this name, so the phone plays its own (resolveSound in the plug-in). */
const SOUND = 'default';
/** Four times in one tap. Any other is set on the phone's own clock, under them (30 December 2026, Julian's yes to better reminders). */
export const REMINDER_TIMES: { label: string; at: Reminder }[] = [
  { label: 'Morning', at: { h: 8, m: 0 } },
  { label: 'Lunchtime', at: { h: 12, m: 30 } },
  { label: 'After school or work', at: { h: 17, m: 0 } },
  { label: 'Evening', at: { h: 20, m: 0 } },
];
export const reminderOf = (toolId: string): Reminder | null => read<Record<string, Reminder>>(KEY, {})[toolId] || null;
/** 17:30, or 5:30 pm on an American phone. */
export const timeText = (r: Reminder): string => (clockHere() === '12' ? `${r.h % 12 || 12}:${String(r.m).padStart(2, '0')} ${r.h < 12 ? 'am' : 'pm'}` : `${r.h}:${String(r.m).padStart(2, '0')}`);

/** A whole number for each tool, which the phone uses to find its reminder again. */
const idOf = (toolId: string): number => {
  let h = 7;
  for (const c of toolId) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (Math.abs(h) % 2000000000) + 1;
};

type Named = { id: string; name: string };
const dayName = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** The next days a reminder comes, the first of them today when its time is still ahead; at noon, so that a change of the clocks moves none. */
export function nextDays(r: Reminder, n = 7, now = new Date()): { day: string; at: Date }[] {
  const from = now.getHours() * 60 + now.getMinutes() < r.h * 60 + r.m ? 0 : 1;
  return Array.from({ length: n }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + from + i, 12)).map((at) => ({ day: dayName(at), at }));
}
/** The days left out that are still to come. One that has gone by counts for nothing. */
export const skipsOf = (r: Reminder, now = new Date()): string[] => {
  const ahead = nextDays(r, 7, now).map((x) => x.day);
  return (Array.isArray(r.skip) ? r.skip : []).filter((d) => ahead.includes(d));
};
/** "Water", "Water and Habits", "Water, Habits and 2 more". */
const namesOf = (l: string[]): string => (l.length < 3 ? l.join(' and ') : l.length === 3 ? `${l[0]}, ${l[1]} and ${l[2]}` : `${l[0]}, ${l[1]} and ${l.length - 2} more`);
/** The daily notes the phone should have: one for each time, not one for each app, so three apps due at eight buzz once (30 December 2026, Julian's yes).
 *  An app alone at its time keeps the number it always had. */
type Note = { id: number; title: string; body: string; schedule: { on?: { hour: number; minute: number; weekday?: number }; at?: Date; allowWhileIdle: true }; sound: string; extra: { tool?: string; tools?: string[] } };
export function dailyNotes(all: Record<string, Reminder>, tools: Named[], now = new Date()): Note[] {
  const at = new Map<string, Named[]>();
  for (const t of tools) if (all[t.id]) at.set(`${all[t.id].h}:${all[t.id].m}`, [...(at.get(`${all[t.id].h}:${all[t.id].m}`) || []), t]);
  const note = (key: string, l: Named[], schedule: Note['schedule']): Note => ({
    id: idOf(key),
    title: namesOf(l.map((t) => t.name)),
    body: l.length === 1 ? 'Your daily reminder. Tap to open it.' : 'Your daily reminders. Tap to choose one.',
    sound: SOUND,
    schedule,
    extra: l.length === 1 ? { tool: l[0].id } : { tools: l.map((t) => t.id) },
  });
  return [...at].flatMap(([key, l]) => {
    const { h, m } = all[l[0].id];
    const own = l.length === 1 ? l[0].id : 'daily ' + key;
    if (!l.some((t) => skipsOf(all[t.id], now).length)) return [note(own, l, { on: { hour: h, minute: m }, allowWhileIdle: true })];
    // A note that comes every day can't leave one out. So while a day is skipped there is one for each weekday that has none, which comes every
    // week, and the skipped weekday has the next three weeks one by one. Opened after the day has gone by, it is one note again (keepReminders).
    return nextDays(all[l[0].id], 7, now).flatMap(({ day, at: d }) => {
      const comes = l.filter((t) => !skipsOf(all[t.id], now).includes(day));
      if (comes.length === l.length) return [note(`${own} on ${d.getDay()}`, l, { on: { hour: h, minute: m, weekday: d.getDay() + 1 }, allowWhileIdle: true })];
      return [0, 1, 2, 3].flatMap((w) => {
        const who = w ? l : comes;
        const on = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * w, h, m);
        return who.length ? [note(`${own} at ${dayName(on)}`, who, { at: on, allowWhileIdle: true })] : [];
      });
    });
  });
}
const LAID = 'daily-laid'; // the numbers of the daily notes that the phone was given last
const toolsNow = (one?: Named): Named[] => {
  const l = read<Named[]>('tools', []);
  return one && one.name && !l.some((t) => t.id === one.id) ? [...l, one] : l;
};
/** All of them again, in place of the ones before: an app that comes to a time, or leaves it, changes the note of the others there. */
async function layDaily1(all: Record<string, Reminder>, one?: Named): Promise<void> {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const before = new Set([...read<number[]>(LAID, []), ...Object.keys(all).map(idOf), ...(one ? [idOf(one.id)] : [])]);
  if (before.size) await LocalNotifications.cancel({ notifications: [...before].map((id) => ({ id })) }).catch(() => undefined);
  const notes = dailyNotes(all, toolsNow(one));
  if (notes.length) await LocalNotifications.schedule({ notifications: notes });
  write(LAID, notes.map((n) => n.id));
}
// One at a time: two at once, each would take away what stood before both, and the first one's notes would stay for good.
let laying: Promise<unknown> = Promise.resolve();
function layDaily(all: Record<string, Reminder>, one?: Named): Promise<void> {
  const r = laying.then(() => layDaily1(all, one));
  laying = r.catch(() => undefined);
  return r;
}
/** The days this app's reminder stays away. It is kept first, so the last of several quick taps is what the phone ends with. */
export async function skipReminder(tool: Named, days: string[]): Promise<boolean> {
  if (!NATIVE || LOOK) return false;
  const all = { ...read<Record<string, Reminder>>(KEY, {}) };
  const r = all[tool.id];
  if (!r) return false;
  const skip = skipsOf({ ...r, skip: days });
  all[tool.id] = { h: r.h, m: r.m, ...(skip.length ? { skip } : {}) };
  write(KEY, all);
  return layDaily(all, tool).then(() => true, () => false);
}
/** Reminders the phone no longer has are left with it again, without a word. Gives the apps that have few of their alerts left, for lib/alerts.ts. */
export async function keepReminders(tools: Named[]): Promise<string[]> {
  if (!NATIVE || LOOK) return [];
  try {
    const all = read<Record<string, Reminder>>(KEY, {});
    const alerts = read<Record<string, number[]>>('alerts', {});
    if (!Object.keys(all).length && !Object.keys(alerts).length) return [];
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return [];
    const there = (await LocalNotifications.getPending()).notifications;
    const has = new Map(there.map((n) => [n.id, n.title]));
    // Lost, or an app has another name by now, or two of them have come to share a time under the version before.
    if (dailyNotes(all, tools).some((n) => has.get(n.id) !== n.title)) await layDaily(all);
    return Object.keys(alerts).filter((id) => {
      const left = alerts[id].filter((n) => has.has(n)).length;
      return !left || (alerts[id].length > 9 && left < 10); // tasks that come back every day: the next ones are left before these have run out
    });
  } catch {
    return [];
  }
}

/** Sets a daily reminder for one tool, or with null takes it away. False if the phone does not allow notifications. */
export async function setReminder(tool: Named, at: Reminder | null): Promise<boolean> {
  if (!NATIVE || LOOK) return false;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const all = { ...read<Record<string, Reminder>>(KEY, {}) };
    if (!at) {
      delete all[tool.id];
      write(KEY, all);
      await layDaily(all, { id: tool.id, name: '' });
      return true;
    }
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return false;
    all[tool.id] = at;
    await layDaily(all, tool);
    write(KEY, all);
    return true;
  } catch {
    return false;
  }
}

/** Leaves an app's alerts with the phone in place of the ones it left before (lib/alerts.ts says when and what). One at a time, because each
 *  takes away the last lot first. False when notes are not allowed. `ask`: the phone may ask the person now, which it does only once. */
let turn: Promise<unknown> = Promise.resolve();
export function alertsSet(tool: { id: string; name: string }, list: { key: string; at: number; body: string; quiet?: boolean }[], ask = false): Promise<boolean> {
  if (!NATIVE || LOOK) return Promise.resolve(false);
  const go1 = async (): Promise<boolean> => {
    try {
      const all = { ...read<Record<string, number[]>>('alerts', {}) };
      const had = all[tool.id] || [];
      if (!list.length && !had.length) return true;
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      if (had.length) await LocalNotifications.cancel({ notifications: had.map((id) => ({ id })) }).catch(() => undefined);
      delete all[tool.id];
      write('alerts', all);
      if (!list.length) return true;
      let may = await LocalNotifications.checkPermissions();
      if (may.display !== 'granted' && ask) may = await LocalNotifications.requestPermissions();
      if (may.display !== 'granted') return false;
      // An iPhone holds 64 for the whole app and drops the rest without a word, so an app gets what is free, and its soonest ones first.
      const free = Math.max(1, 60 - (await LocalNotifications.getPending()).notifications.length);
      const notes = list.slice(0, free).map((a) => ({ id: idOf(tool.id + ':' + a.key), title: tool.name, body: a.body, sound: SOUND, silent: !!a.quiet, schedule: { at: new Date(a.at), allowWhileIdle: true }, extra: { tool: tool.id, ...(a.quiet ? { quiet: true } : {}) } }));
      await LocalNotifications.schedule({ notifications: notes });
      write('alerts', { ...all, [tool.id]: notes.map((n) => n.id) });
      return true;
    } catch {
      return false;
    }
  };
  const r = turn.then(go1);
  turn = r;
  return r;
}

/** What an app's notices said is off the phone's list too, the ones that have already rung (30 December 2026: "To Do: Collect test result" stayed
 *  there after the app was removed, and after Delete my data). Known by the app they open; the phone's own list is the only one there is of them. */
export async function unring(toolId?: string): Promise<void> {
  if (!NATIVE || LOOK) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    if (!toolId) return await LocalNotifications.removeAllDeliveredNotifications();
    const ids = (await LocalNotifications.getDeliveredNotifications()).notifications.filter((n) => ((x) => x?.tool === toolId || (Array.isArray(x?.tools) && x.tools.includes(toolId)))(n.extra as { tool?: unknown; tools?: unknown[] } | undefined)).map((n) => n.id);
    if (ids.length) await LocalNotifications.removeDeliveredNotificationsById({ ids });
  } catch {
    /* nothing to clear */
  }
}

/** For "Reset the app": every reminder goes with the tools. */
export async function clearReminders(): Promise<void> {
  if (!NATIVE || LOOK) return;
  await unring();
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { notifications } = await LocalNotifications.getPending();
    if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
  } catch {
    /* nothing to clear */
  }
}

// PAY: the one note about a plan, a day into its free days (22 December 2026, row 6.6 of tests/launch.md; lib/plan.ts says when and
// what). Its number is past any that idOf gives a tool.
const PLAN_NOTE = 2_100_000_001;
/** Leaves the note with the phone, or with null takes it away. `ask`: the phone may ask the person now, which it does only once.
 *  False when notes are not allowed. */
export async function planNote(n: { at: number; title: string; body: string } | null, ask = false): Promise<boolean> {
  if (!NATIVE || LOOK) return false;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: PLAN_NOTE }] }).catch(() => undefined);
    if (!n) return true;
    let may = await LocalNotifications.checkPermissions();
    if (may.display !== 'granted' && ask) may = await LocalNotifications.requestPermissions();
    if (may.display !== 'granted' || n.at <= Date.now()) return false;
    await LocalNotifications.schedule({ notifications: [{ id: PLAN_NOTE, title: n.title, body: n.body, schedule: { at: new Date(n.at), allowWhileIdle: true }, extra: { plan: true } }] });
    return true;
  } catch {
    return false;
  }
}

/** A link into Everything, tapped anywhere on the phone (lib/links.ts, 22 December 2026; only with APP_LINKS). The shell hands each one over
 *  once, and keeps one that opened Everything until somebody listens (ios/App/App/SceneDelegate.swift, then Capacitor). Its other way
 *  in, App.getLaunchUrl, is not asked on purpose: it gives the last link again for as long as the app runs, so a page that had to start
 *  again would open the same app again, perhaps the very one that stopped it, and "Delete my data" would bring one back. */
export async function onLink(tell: (url: string) => void): Promise<void> {
  if (!NATIVE) return;
  try {
    const { App } = await import('@capacitor/app');
    await App.addListener('appUrlOpen', (e) => tell(e.url));
  } catch {
    /* no links on this phone */
  }
}

/* ---------- "It's ready", when somebody left while their app was being made (26 December 2026) ---------- */

type Bell = { ring(o: { url: string; body: string; title: string; text: string }): Promise<void>; hush(): Promise<void> };
// (Never handed on through a promise: that asks the plug-in for a "then", which the phone refuses.)
const bell = (f: (b: Bell) => Promise<void>): void => void import('@capacitor/core').then(({ registerPlugin }) => void f(registerPlugin<Bell>('EverythingBell')).catch(() => undefined)).catch(() => undefined);
/** Whether the phone may tell them: 'ask' before they have ever been asked, 'no' when they said no, or off the iPhone app. */
export async function mayTell(): Promise<'yes' | 'ask' | 'no'> {
  if (!NATIVE || LOOK) return 'no';
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { display } = await LocalNotifications.checkPermissions();
    may = display === 'granted' ? 'yes' : display === 'denied' ? 'no' : 'ask';
  } catch {
    may = 'no';
  }
  return may;
}
let may: 'yes' | 'ask' | 'no' = 'no';
/** The phone's own question, after a tap on "Tell me when it's ready". */
export async function askToTell(): Promise<'yes' | 'ask' | 'no'> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.requestPermissions();
  } catch {
    /* no notifications on this phone */
  }
  return mayTell();
}
/** As the page is hidden: the phone says it when our server has written the app (Bell, in ios/App/App/Feel.swift). `id`: what handOn gave.
 *  The name stays on this phone. */
export function ringWhenReady(id: string, name: string): void {
  if (!NATIVE || LOOK || may !== 'yes') return;
  bell((b) => b.ring({ url: MAKE_URL, body: JSON.stringify({ kind: 'bell', id, ...who() }), title: `${name} is ready`, text: 'Tap to open it. It gets one last check first.' }));
}
export const hushBell = (): void => void (NATIVE && !LOOK && bell((b) => b.hush()));

/** At start-up on the iPhone: a tapped reminder opens its tool. `tell`: a line of ours on the screen. */
export async function nativeBoot(tell: (text: string) => void): Promise<void> {
  if (!NATIVE) return;
  feel();
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.addListener('localNotificationActionPerformed', (a) => {
      if (PAYS && (a.notification.extra as { plan?: unknown } | undefined)?.plan === true) return go('pay', { w: 'plan' }); // PAY: the note about a plan
      const id = (a.notification.extra as { tool?: unknown } | undefined)?.tool;
      if (typeof id === 'string' && /^[a-z0-9]{4,24}$/.test(id)) go('t/' + id);
      else if (Array.isArray((a.notification.extra as { tools?: unknown } | undefined)?.tools)) go(''); // a note for several apps opens where all of them are
    });
    // A timer's note is not shown while Everything is in front, where the app has a chime. In another app it is said here.
    await LocalNotifications.addListener('localNotificationReceived', (n) => {
      const x = n.extra as { tool?: unknown; quiet?: unknown } | undefined;
      if (x?.quiet !== true || location.hash.startsWith(`#/t/${String(x.tool)}`)) return;
      tell(`${n.title}: ${n.body}`);
      void haptic('success');
    });
  } catch {
    /* no notifications on this phone */
  }
}

/** Where the phone is during a run or a walk, in the iPhone app: the shell's own few lines (Place, in Bridge.swift), "while
 *  using" only, so it measures while the app is open and the screen is kept on. Until 22 December 2026 a plug-in kept it going
 *  with the screen locked, which needs "always" and background location: a mini app is not reason enough for that at Apple.
 *  Each fix goes only to the app that asked; nothing is sent anywhere. Returns a function that stops it, or null off the
 *  iPhone app. */
export type Fix = { lat: number; lon: number; acc: number; alt: number | null; spd: number | null; t: number };
export async function watchRun(onFix: (f: Fix) => void, onErr: (why: 'denied' | 'unavailable') => void): Promise<(() => void) | null> {
  if (!NATIVE) return null;
  type Said = Partial<Fix> & { error?: 'denied' | 'unavailable' };
  const { registerPlugin } = await import('@capacitor/core');
  const shell = registerPlugin<{
    placeStart(): Promise<void>;
    placeStop(): Promise<void>;
    addListener(e: 'place', f: (p: Said) => void): Promise<{ remove(): Promise<void> }>;
  }>('EverythingShell');
  try {
    const ear = await shell.addListener('place', (p) => {
      if (p.error) return onErr(p.error);
      if (typeof p.lat === 'number' && typeof p.lon === 'number') onFix({ lat: p.lat, lon: p.lon, acc: p.acc ?? 0, alt: p.alt ?? null, spd: p.spd ?? null, t: p.t || Date.now() });
    });
    await shell.placeStart();
    return () => {
      void ear.remove().catch(() => {});
      void shell.placeStop().catch(() => {});
    };
  } catch {
    onErr('unavailable');
    return () => {};
  }
}
