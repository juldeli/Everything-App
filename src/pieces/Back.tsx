// Three moments with a feel of their own (order H, 22 December 2026), in one file because none is fetched without its switch:
//   ?feel=back    coming back after three days or more (screens/Home.tsx, Library)
//   ?feel=open    the first opening of a made app, and the first thing saved in it (pieces/AppFrame.tsx)
//   ?feel=first   the first screen, round the three on trial (screens/First.tsx)
// None is in the iPhone app, and none has a buzz in it: a web page cannot buzz an iPhone, and order H names four other places.
import { forWhom } from '../lib/host';
import '../feelb.css';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { LINK } from '../config';
import { feels } from '../lib/feel';
import type { Film } from '../lib/first-words';
import { fontById } from '../lib/fonts';
import { ended, isStuck, started, starting } from '../lib/guard';
import { appBrought, appSetup, peekDoc, peekWish } from '../lib/make';
import type { ModelId } from '../lib/models';
import { counted, firstSeen, getPlan, payOn } from '../lib/plan';
import { getTools } from '../lib/tools';
import { parseHash } from '../lib/router';
import { read, write } from '../lib/store';
import { TOUR_SCRIPT, type TourSeen, modelIdOf, unseenTips } from '../lib/tour';
import { cx, dayKey, daysBetween } from '../lib/util';
import type { Tool } from '../recipe/types';
import { appEl } from '../ui/kit';

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Coming back, from Clash Royale ----------
   Things come back one at a time and each one lands. Without the prizes: it is their own apps that wake. It is the library
   arriving, not a page to close. No count of what they missed, no broken streak, nothing from the server, and only in our own
   library, never in a mini app. */

/** The moment Everything was last open. On this phone only, and never sent. The one thing kept for this. */
const HERE = 'last-here';
const DAY = 86_400_000;
const AWAY = 3 * DAY;

/** "4 days later": whole days on the calendar, as somebody would count them; weeks from 14 days, months from 60. */
export function later(since: number, now: number): string {
  const d = daysBetween(dayKey(new Date(since)), dayKey(new Date(now)));
  return d < 14 ? `${d} days later` : d < 60 ? `${Math.floor(d / 7)} weeks later` : `${Math.floor(d / 30)} months later`;
}

// One answer for each opening. Whatever the opening shows first (an app, from a reminder's tap; a build in the middle; the plans)
// has it, so the library never says "4 days later" to somebody who has been here for five minutes. It is worked out once and kept
// until it has been shown: React may draw a page twice before it puts it up, and must be told the same both times.
let answer: number | null = null;
const elsewhere = (): void => {
  const to = parseHash(location.hash).parts[0];
  if (to && to !== 'x') answer ??= 0;
};
/** When they were last here, if this opening comes three days or more after it and the library is what they see first; otherwise 0. */
const returned = (apps: number): number => (answer ??= look(apps));
function look(apps: number): number {
  const now = Date.now();
  const test = Number(LINK?.says('away')) || 0; // &away=4: as if four days had passed
  const since = test > 0 ? now - test * DAY : read<number>(HERE, 0);
  write(HERE, now);
  if (!since || now - since < AWAY || !apps || peekWish()) return 0;
  if (payOn() && !firstSeen() && getPlan().tier === 'free' && counted(getTools()).length === 1) return 0; // the plans come up instead (Library, in Home.tsx)
  return since;
}
/** The library is on the screen when Everything is opened again without having been closed. */
let wake: ((since: number) => void) | null = null;
if (feels('back')) {
  const leave = () => write(HERE, Date.now());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return leave();
    const since = read<number>(HERE, 0);
    leave();
    if (since && Date.now() - since >= AWAY) wake?.(since);
  });
  window.addEventListener('pagehide', leave);
  elsewhere();
  window.addEventListener('hashchange', elsewhere); // an app that was being made can take the opening over (lib/hold.ts)
  window.setTimeout(leave, 8000); // opened on something else, the date moves on too. Late enough for the store to have been read
}

// Apps that move with the calendar alone: their sleeping picture is drawn as it was on the last visit, so 12 days becomes 16 as it
// wakes. Never habits, water, sleep or a journal, where time away shows as a loss.
const CALENDAR: readonly ModelId[] = ['quit', 'countdown', 'pregnancy', 'revision', 'subs', 'savings', 'baby'];
/** A page's clock, set back to a moment and running on from there. */
const clockAt = (then: number): string =>
  `<script>(function(){var R=Date,o=${Math.round(then)}-R.now(),n=function(){return R.now()+o};window.Date=new Proxy(R,{construct:function(t,a,f){return Reflect.construct(t,a.length?a:[n()],f)},apply:function(){return new R(n()).toString()},get:function(t,k){return k==='now'?n:Reflect.get(t,k)}})})()<` + '/script>';

type Then = { id: string; doc: string; into: HTMLElement; scale: number; down: number };

export default function Back({ tools }: { tools: Tool[] }) {
  const [since, setSince] = useState(() => returned(tools.length));
  useEffect(() => {
    answer = 0; // on the screen now: that was this opening's
    wake = setSince;
    return () => void (wake = null);
  }, []);
  return since ? <Return key={since} since={since} onDone={() => setSince(0)} /> : null;
}

/** The line in place of the name, and the cards waking one after another. The cards are the library's own: this only marks them, and
 *  takes every mark off again at the end. */
function Return({ since, onDone }: { since: number; onDone: () => void }) {
  const line = useRef<HTMLSpanElement>(null);
  const [then, setThen] = useState<Then[]>([]);
  const done = useRef(onDone);
  done.current = onDone;

  useLayoutEffect(() => {
    const lib = line.current?.closest<HTMLElement>('.h-lib2');
    if (!lib) return;
    lib.dataset.stay = '';
    const timers: number[] = [];
    const at = (ms: number, f: () => void) => void timers.push(window.setTimeout(f, ms));
    const tidy = () => {
      timers.forEach(window.clearTimeout);
      delete lib.dataset.back;
      for (const c of lib.querySelectorAll<HTMLElement>('.h-ban[data-nap]')) {
        delete c.dataset.nap;
        delete c.dataset.then;
        for (const k of ['--px', '--py', '--pr']) c.style.removeProperty(k);
      }
    };
    if (calm()) {
      // Awake from the start: only the line, and then the name again.
      lib.dataset.back = 'calm';
      at(1600, () => (lib.dataset.back = 'fade'));
      at(1820, () => done.current());
      return tidy;
    }
    const cards = [...lib.querySelectorAll<HTMLElement>('.h-bans > .h-ban')];
    const floor = lib.getBoundingClientRect().bottom;
    const seen = cards.filter((c) => c.getBoundingClientRect().top < floor);
    lib.dataset.back = 'asleep';
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      const q = c.querySelector('.h-peek')?.getBoundingClientRect() || r;
      // Its colour starts from the middle of what shows of the drawn phone, and has to reach the farthest corner.
      const x = (q.left + q.right) / 2 - r.left;
      const y = (Math.max(q.top, r.top) + Math.min(q.bottom, r.bottom)) / 2 - r.top;
      c.style.setProperty('--px', x + 'px');
      c.style.setProperty('--py', y + 'px');
      c.style.setProperty('--pr', Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))) + 'px');
      c.dataset.nap = '';
    }

    // Three at most have a picture from the last visit: the ones that are seen waking.
    const old = seen.slice(0, 3).flatMap((c): Then[] => {
      const id = c.dataset.tid || '';
      const into = c.querySelector<HTMLElement>('.h-peek-screen');
      const html = read<string>('app:' + id, '');
      const kind = html ? modelIdOf(html) : null;
      const kept = read<Record<string, unknown>>('d:' + id, {});
      if (!into?.clientWidth || !kind || !CALENDAR.includes(kind) || isStuck(id) || into.querySelector('.h-peek-still') || !Object.keys(kept).length || JSON.stringify(kept).length > 400_000) return [];
      // As AppPeek lays its page out (Home.tsx): 340 points wide, and below the drawn screen's round corner.
      const scale = into.clientWidth / 340;
      const down = Math.max(54, Math.ceil(((parseFloat(getComputedStyle(into).borderTopLeftRadius) || 0) + 5) / scale));
      const doc = peekDoc(forWhom(html), kept, appSetup(id), appBrought(id), fontById(read<string | null>('app-font:' + id, null)), read<string | null>('app-accent:' + id, null), { head: clockAt(since) });
      c.dataset.then = '';
      return [{ id, doc, into, scale, down }];
    });
    setThen(old);

    let over = false;
    const roll = (how: 'roll' | 'quick', ms: number) => {
      lib.dataset.back = how;
      at(ms, () => done.current());
    };
    /** A tap, a key or a scroll: everything is awake at once. A tap on a card still opens it. One on nothing in particular only ends
     *  this: the line turns into the name under the finger, and the name is a button. */
    const finish = (e: Event) => {
      if (over) return;
      over = true;
      if (e.type === 'pointerdown' && e.target instanceof Element && !e.target.closest('button, a, [role="button"]')) {
        const stop = (c: Event) => (c.preventDefault(), c.stopPropagation());
        const off = () => window.removeEventListener('click', stop, true);
        window.addEventListener('click', stop, { capture: true, once: true });
        window.addEventListener('pointercancel', off, { once: true });
        window.setTimeout(off, 700);
      }
      timers.splice(0).forEach(window.clearTimeout);
      for (const c of cards) if (c.dataset.nap === '') c.dataset.nap = 'quick';
      roll('quick', 160);
    };
    const go = () => {
      const steps = Math.min(3, cards.length);
      for (let i = 0; i < steps; i++)
        at(500 + i * 300, () => {
          if (!i) lib.dataset.back = steps > 1 ? 'waking' : 'awake';
          if (i === steps - 1) lib.dataset.back = 'awake'; // and with the last one, the ideas under them
          for (const c of i === 2 ? cards.slice(2) : [cards[i]]) c.dataset.nap = 'up';
        });
      const last = 500 + (steps - 1) * 300;
      at(last + 900, () => {
        over = true;
        roll('roll', 330);
      });
    };
    // Everything is in its place before anything moves: the pictures draw themselves first, but nobody waits long for one.
    const t0 = performance.now();
    const ready = () => {
      const up = (c: HTMLElement) => !c.querySelector('.h-peek') || !!c.querySelector(c.dataset.then === undefined ? '.h-peek-frame.is-shown, .h-peek-still' : '.bk-then.is-shown');
      if (seen.slice(0, 3).every(up) || performance.now() - t0 > 1500) go();
      else at(50, ready);
    };
    at(50, ready);

    const on = ['pointerdown', 'wheel', 'keydown', 'scroll'] as const;
    on.forEach((k) => window.addEventListener(k, finish, { capture: true, passive: true }));
    return () => {
      on.forEach((k) => window.removeEventListener(k, finish, { capture: true }));
      tidy();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The words stay the same if the page is left open over midnight.
  const [words] = useState(() => later(since, Date.now()));
  return (
    <>
      <span className="bk-line" ref={line}>
        {words}
      </span>
      {then.map((t) => createPortal(<Before key={t.id} t={t} />, t.into))}
    </>
  );
}

/** The app as it was on the last visit, over its picture of today. Noted while it starts, like any app (lib/guard.ts). */
function Before({ t }: { t: Then }) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    starting(t.id);
    return () => ended(t.id);
  }, [t.id]);
  return <iframe className={up ? 'h-peek-frame bk-then is-shown' : 'h-peek-frame bk-then'} title="" tabIndex={-1} aria-hidden="true" sandbox="allow-scripts" srcDoc={t.doc} onLoad={() => window.setTimeout(() => (setUp(true), started(t.id)), 60)} style={{ transform: `scale(${t.scale}) translateY(${t.down}px)` }} />;
}

/* ---------- 2. The first opening of a made app, from (Not Boring) Habits ----------
   No tour. The page stays clear and works from the first moment; the one thing to press asks to be pressed, once; and the first
   thing somebody saves, in their first app, lands hard. The sentences are the first tips' own (lib/tour.ts), and so are the rules
   for when: an app that opens on a question of its own waits until that is answered. */

/** What the page around an app does for this. */
export type Opening = {
  /** The app's page with this in it, in the place of the tips. */
  page: (doc: string) => string;
  /** Something the app's page says about it. True when it was for here. */
  hears: (d: { v?: unknown; k?: string }, html: string, tours: boolean, reply: (v: unknown) => void) => boolean;
  /** The app has saved something. */
  saved: (frame: HTMLIFrameElement | null) => void;
};

/** Kept among the tips an app has shown (app-tour:<id>), so nothing new is stored: its first save has landed. */
const LANDED = ':saved';

export function opening(id: string): Opening {
  const key = 'app-tour:' + id;
  let at: { x: number; y: number; dark: boolean; t: number } | null = null;
  return {
    page: (doc) => doc.replace(TOUR_SCRIPT, () => `<script>(${asks})()<` + '/script>'),
    hears(d, html, tours, reply) {
      if (d.v === 'ask') {
        const was = read<TourSeen | null>(key, null);
        reply(tours && !was?.length ? unseenTips(html, null) : null); // once, the first time it is opened
      } else if (d.v === 'may') reply(!document.querySelector('.k-toast, .ap-reveal, .k-sheet-wrap') && !document.documentElement.hasAttribute('data-rv')); // our note and the reveal have gone, and no sheet of ours is open
      else if (d.v === 'at') {
        const [x, y, dark] = String(d.k).split(',').map(Number);
        if (Number.isFinite(x) && Number.isFinite(y)) at = { x, y, dark: dark === 1, t: Date.now() };
      } else return false;
      return true;
    },
    saved(frame) {
      // Only after a touch in the last four seconds: some apps save by themselves as they open. Once, and in their first app only.
      if (!at || !frame || Date.now() - at.t > 4000 || calm()) return;
      const was = read<TourSeen | null>(key, null);
      if (was === 'off' || was?.includes(LANDED) || read<unknown[]>('tools', []).length !== 1) return;
      write(key, [...(was || []), LANDED].slice(-40));
      const r = frame.getBoundingClientRect();
      runOut(r.left + at.x, r.top + at.y, at.dark);
    },
  };
}

/** One ring, from where they last touched, out past the corners of the screen. Full strength in its first frame, 14 points thick
 *  thinning to 1. */
function runOut(x: number, y: number, dark: boolean): void {
  const app = appEl();
  const box = app.getBoundingClientRect();
  const cx = x - box.left;
  const cy = y - box.top;
  const far = Math.hypot(Math.max(cx, box.width - cx), Math.max(cy, box.height - cy)) + 16;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const c = svg.appendChild(document.createElementNS(NS, 'circle'));
  svg.setAttribute('class', dark ? 'op-out is-dark' : 'op-out');
  svg.setAttribute('aria-hidden', 'true');
  c.setAttribute('cx', String(cx));
  c.setAttribute('cy', String(cy));
  app.append(svg);
  // cubic-bezier(.16, 1, .3, 1): out fast, and a long way to a stop. A line's thickness cannot be animated smoothly by a transform.
  const ease = (t: number) => {
    let u = t;
    for (let i = 0; i < 8; i++) u -= (3 * (1 - u) ** 2 * u * 0.16 + 3 * (1 - u) * u * u * 0.3 + u ** 3 - t) / Math.max(1e-4, 3 * (1 - u) ** 2 * 0.16 + 6 * (1 - u) * u * 0.14 + 3 * u * u * 0.7);
    return 1 - (1 - u) ** 3;
  };
  const t0 = performance.now();
  const draw = (now: number) => {
    const t = Math.min(1, Math.max(0, now - t0) / 620);
    const p = ease(t);
    c.setAttribute('r', (18 + (far - 18) * p).toFixed(1));
    c.setAttribute('stroke-width', (14 - 13 * p).toFixed(2));
    svg.style.opacity = (0.5 * (1 - p)).toFixed(3);
    if (t < 1) requestAnimationFrame(draw);
    else svg.remove();
  };
  draw(t0);
}

/**
 * Written, as words, into the made app's page (as lib/native.ts's functions are), so it may use nothing from outside itself but the
 * browser. It asks the phone for the tips, waits for a quiet moment, and points at the first one's control: a ring closes in round
 * it, the control dips as if it were pressed, and one plain sentence stands beside it. Nothing is dimmed and nothing is in the way:
 * every touch goes to the app.
 */
function asks(): void {
  const mine = window as unknown as { __tips?: number };
  if (mine.__tips) return; // the older tips' own mark (lib/tour-run.js): only one of the two ever runs
  mine.__tips = 1;
  type Tip = { sel: string; say: string; need?: string };
  type Box = { x: number; y: number; w: number; h: number; r: number };
  const ASK = -7171; // the numbers its questions to the phone go under; the page's own count up from 1
  const MAY = -7172;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches; // asked each time: it can be switched on while an app is open
  const LEAVE = 'cubic-bezier(.4,0,1,1)';
  let wait = '';
  let tips: Tip[] = [];
  let all = false; // "Show the tips again": each in turn, not only the first
  let born = Date.now();
  let hand = 0;
  let may = 0; // when the phone was last asked whether now is a good moment
  let gone = 0;
  let up: { el: HTMLElement; tip: Tip; host: HTMLElement; ring: HTMLElement; plate: HTMLElement; t: number; dips: number; said: boolean; plain: boolean; b: Box; r: DOMRect } | null = null;

  const post = (m: Record<string, unknown>) => parent.postMessage({ __host: 1, op: 'tour', ...m }, '*');
  const rect = (e: Element | Range) => e.getBoundingClientRect();
  const list = (s: string, most = 60): HTMLElement[] => {
    try {
      return [...document.querySelectorAll<HTMLElement>(s)].slice(0, most);
    } catch {
      return [];
    }
  };
  /** On the screen, whole enough to press, and nothing over it. */
  const shown = (e: HTMLElement): boolean => {
    const r = rect(e);
    const top = Math.max(r.top, 0);
    const low = Math.min(r.bottom, innerHeight);
    if (!e.isConnected || r.width < 6 || r.height < 6 || r.left < -2 || r.right > innerWidth + 2 || low - top < Math.min(r.height, 110) * 0.9) return false;
    const c = getComputedStyle(e);
    if (c.visibility === 'hidden' || +c.opacity < 0.5) return false;
    const hit = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, (top + low) / 2)));
    return !!hit && (hit === e || e.contains(hit));
  };
  const find = (s: string) => list(s).find(shown) || null;
  const laid = (s: string) => list(s).some((e) => rect(e).width > 0);
  const sheet = () => list('.ui-sheet.is-open,.ui-backdrop.is-open,dialog[open],[aria-modal="true"]').some((e) => rect(e).height > 0 && getComputedStyle(e).visibility !== 'hidden');
  const TAPS = 'button,a[href],input,select,textarea,label,[role="button"],[role="tab"],[role="switch"],[role="checkbox"]';

  /** How light the first colours of a style are, taken together, or -1 when there are none or they can be seen through. */
  const light = (css: string): number => {
    // rgb(1, 2, 3), or color(srgb 0.1 0.2 0.3 / 0.5) where one was mixed from two
    const all = [...css.matchAll(/(rgba?|color)\((?:srgb )?([^)]+)\)/g)].map((m) => m[2].split(/[\s,/]+/).map((n, i) => +n * (m[1] === 'color' && i < 3 ? 255 : 1))).filter((p) => !(p.length > 3 && p[3] <= 0.5));
    return all.length ? all.reduce((n, p) => n + 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2], 0) / all.length : -1;
  };
  /** Whether what is behind a point is dark: black words on a light app, white on a dark one. */
  const dark = (x: number, y: number): boolean => {
    for (let e = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, x)), Math.min(innerHeight - 1, Math.max(0, y))); e; e = e.parentElement) {
      const c = getComputedStyle(e);
      const drawn = /^(?:path|rect|circle|ellipse|polygon)$/.test(e.tagName) ? light(c.fill) : -1;
      const l = drawn >= 0 ? drawn : c.backgroundImage.includes('gradient(') && light(c.backgroundImage) >= 0 ? light(c.backgroundImage) : light(c.backgroundColor);
      if (l >= 0) return l < 110;
    }
    const l = light(getComputedStyle(document.documentElement).backgroundColor);
    return l >= 0 ? l < 110 : matchMedia('(prefers-color-scheme: dark)').matches;
  };

  addEventListener('message', (e) => {
    const d = e.data;
    if (e.source !== parent || !d || d.__host !== 1) return;
    if (d.id === ASK || (d.op === 'tour' && d.v && typeof d.v === 'object')) {
      const v = d.v as { wait?: unknown; tips?: unknown } | null;
      if (!v || !Array.isArray(v.tips)) return;
      all = d.id !== ASK;
      wait = typeof v.wait === 'string' ? v.wait : '';
      tips = (v.tips as Tip[]).filter((t) => t && typeof t.sel === 'string' && typeof t.say === 'string').slice(0, 8);
      if (all) (born = 0), (hand = 0);
    } else if (d.id === MAY && d.v === true && !up) {
      const t = pick();
      if (t && quiet()) open(t.tip, t.el);
    }
  });

  const quiet = () => !document.hidden && Date.now() - born >= 2200 && Date.now() - hand >= 400 && Date.now() - gone >= 700 && !sheet() && !(wait && find(wait));
  const pick = (): { tip: Tip; el: HTMLElement } | null => {
    for (const tip of tips) {
      if (tip.need && !laid(tip.need)) continue;
      const el = find(tip.sel);
      if (el) return { tip, el };
    }
    return null;
  };

  // One that is still on its way in (its page rising, a list filling up) is left alone until it stands still, or for two seconds.
  let was: DOMRect | null = null;
  let restless = 0;
  const settled = (): boolean => {
    const t = quiet() ? pick() : null;
    const r = t && rect(t.el);
    const stays = !!r && !!was && Math.abs(r.left - was.left) + Math.abs(r.top - was.top) + Math.abs(r.width - was.width) + Math.abs(r.height - was.height) < 1.5;
    was = r;
    restless = r && !stays ? restless + 1 : 0;
    return stays || restless > 20;
  };

  /** The control and 6 points round it, with corners that follow its own. A long list stops where it goes under a bar at the foot. */
  const around = (e: HTMLElement): Box => {
    const r = rect(e);
    let low = Math.min(innerHeight, r.bottom);
    const hidden = (y: number) => [0.25, 0.5, 0.75].every((q) => !e.contains(document.elementFromPoint(r.left + r.width * q, y)));
    while (low - r.top > 110 && hidden(low - 3)) low -= 4;
    const c = getComputedStyle(e).borderTopLeftRadius;
    const round = c.includes('%') ? (parseFloat(c) / 100) * Math.min(r.width, r.height) : parseFloat(c) || 0;
    const x = Math.max(2, r.left - 8.5);
    const y = Math.max(2, r.top - 8.5);
    const w = Math.min(innerWidth - 2, r.right + 8.5) - x;
    const h = (low < Math.min(innerHeight, r.bottom) ? low - 2 : Math.min(innerHeight - 2, r.bottom + 8.5)) - y;
    return { x, y, w, h, r: Math.min((round || 6) + 8.5, w / 2, h / 2) };
  };
  /** A place for the sentence: 10 points from the ring, or as near to that as there is room; all of it on the screen, and never over
   *  another button. Of the places there are, the one that covers the fewest words, big ones counting for more. */
  const place = (b: Box, el: HTMLElement, plate: HTMLElement): boolean => {
    const others = list(TAPS, 900) // an app's other pages can come first in it, with all of their buttons
      .filter((o) => !el.contains(o) && !o.contains(el))
      .map(rect)
      .filter((r) => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth);
    const head = 10 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--host-top')) || 0); // our own buttons lie over the top of the page
    // As wide as its longest line and no wider, in lines of about the same length.
    const words = document.createRange();
    words.selectNodeContents(plate);
    let best = { x: 0, y: 0, w: 0, cost: 1e9 };
    for (const wide of [240, 200, 160]) {
      Object.assign(plate.style, { width: 'max-content', maxWidth: Math.min(wide, innerWidth - 24) + 'px' });
      const w = Math.min(wide, Math.ceil(rect(words).width) + 29);
      plate.style.width = w + 'px';
      const h = Math.ceil(plate.offsetHeight);
      const mid = b.y + b.h / 2 - h / 2;
      const spots = [b.x + b.w / 2 - w / 2, b.x + b.w - w, b.x, innerWidth / 2 - w / 2]
        .map((x) => Math.max(12, Math.min(innerWidth - 12 - w, x)))
        .flatMap((x) => [b.y + b.h + 10, b.y - 10 - h, ...others.flatMap((r) => [r.bottom + 2, r.top - 2 - h])].map((y) => [x, y]))
        .concat([b.x - 10 - w, b.x + b.w + 10].filter((x) => x >= 12 && x + w <= innerWidth - 12).flatMap((x) => [mid, b.y, b.y + b.h - h].map((y) => [x, y])));
      for (const [x, y] of spots) {
        const gap = Math.max(b.x - x - w, x - b.x - b.w, b.y - y - h, y - b.y - b.h);
        let cost = Math.abs(gap - 10) * 0.2 + (240 - wide) / 80; // and rather two lines than four
        if (gap < 4 || gap > 120 || cost >= best.cost || y < head || y + h > innerHeight - 10) continue;
        if (others.some((r) => r.left < x + w + 1 && r.right > x - 1 && r.top < y + h + 1 && r.bottom > y - 1)) continue;
        for (const px of [0.1, 0.5, 0.9])
          for (const py of [0.2, 0.5, 0.8]) {
            const at = document.elementFromPoint(x + w * px, y + h * py);
            if (at && [...at.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim())) cost += parseFloat(getComputedStyle(at).fontSize) > 22 ? 2.5 : 1;
          }
        if (cost < best.cost) best = { x, y, w, cost };
      }
    }
    if (!best.w) return false; // no free place: the ring alone
    // Black on a light page and white on a dark one, as the ring is, but by what is behind the sentence: a page can be both.
    const night = dark(best.x + best.w / 2, best.y + plate.offsetHeight / 2);
    Object.assign(plate.style, { left: best.x + 'px', top: best.y + 'px', width: best.w + 'px', maxWidth: 'none', background: night ? '#fff' : '#000', color: night ? '#000' : '#fff' });
    return true;
  };
  const draw = (b: Box, ring: HTMLElement) => Object.assign(ring.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px', borderRadius: b.r + 'px' });

  const open = (tip: Tip, el: HTMLElement) => {
    const b = around(el);
    const host = document.createElement('everything-asks');
    host.setAttribute('style', 'all:initial;position:fixed;inset:0;display:block;pointer-events:none;z-index:2147483647');
    const ink = dark(b.x + b.w / 2, b.y - 3) && dark(b.x + b.w / 2, b.y + b.h + 3) ? '#fff' : '#000';
    host.attachShadow({ mode: 'open' }).innerHTML =
      `<style>.ring{position:fixed;box-sizing:border-box;border:2.5px solid ${ink}}` +
      `.plate{position:fixed;left:12px;top:12px;box-sizing:border-box;width:max-content;padding:10px 14px;border-radius:10px;font:400 15px/20px -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;letter-spacing:-.01em;text-wrap:balance;opacity:0;-webkit-font-smoothing:antialiased}</style>` +
      '<div class="ring"></div><div class="plate" role="status"></div>';
    const ring = host.shadowRoot?.querySelector<HTMLElement>('.ring') as HTMLElement;
    const plate = host.shadowRoot?.querySelector<HTMLElement>('.plate') as HTMLElement;
    draw(b, ring);
    document.documentElement.append(host);
    up = { el, tip, host, ring, plate, t: performance.now(), dips: 0, said: false, plain: false, b, r: rect(el) };
    tips = all ? tips.filter((t) => t !== tip) : [];
    post({ v: 'seen', k: tip.sel });
    if (still()) ring.animate([{ opacity: 0 }, { opacity: 1 }], 150);
    else ring.animate([{ transform: 'scale(2.4)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
    requestAnimationFrame(watch);
  };
  /** As if it were pressed. A wide control moves by as many points as a button does, not by as large a part of itself. */
  const dip = (e: HTMLElement) => {
    const r = rect(e);
    const to = Math.max(0.92, 1 - 14 / Math.max(r.width, r.height));
    if (!still()) e.animate([{ scale: '1' }, { scale: String(to) }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(.3,0,.2,1)' });
  };
  /** The plate is put up 100 ms after the ring has arrived; the dip comes then, and 4 and 8 seconds later; after 12 it all goes. */
  const watch = () => {
    const u = up;
    if (!u) return;
    const t = performance.now() - u.t - (still() ? 150 : 520);
    if (!shown(u.el) || sheet()) {
      if (t < 3000) tips = [u.tip, ...tips]; // the page moved on by itself before anybody could read it: once more, when it is quiet
      return close(false);
    }
    if (t >= 12_000) return close(false);
    const r = rect(u.el);
    if (Math.abs(r.x - u.r.x) + Math.abs(r.y - u.r.y) + Math.abs(r.width - u.r.width) + Math.abs(r.height - u.r.height) > 1.5 && !u.el.getAnimations().length) {
      // The page was scrolled, or a list filled in: they stay with it.
      u.r = r;
      u.b = around(u.el);
      draw(u.b, u.ring);
      if (u.said && !u.plain) u.plate.style.visibility = place(u.b, u.el, u.plate) ? '' : 'hidden';
    }
    if (t >= u.dips * 4000 && u.dips < 3) {
      u.dips++;
      dip(u.el);
    }
    if (t >= 100 && !u.said && !u.plain) {
      u.said = true;
      u.plate.textContent = u.tip.say;
      if (place(u.b, u.el, u.plate)) u.plate.animate(still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: still() ? 150 : 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      else u.plate.style.visibility = 'hidden';
    }
    requestAnimationFrame(watch);
  };
  /** Pressed: both shrink into the control. Anything else: they only go. */
  const close = (pressed: boolean) => {
    const u = up;
    if (!u) return;
    up = null;
    gone = Date.now();
    const o = { duration: still() ? 120 : 160, easing: LEAVE, fill: 'forwards' as const };
    const [cx, cy] = [u.b.x + u.b.w / 2, u.b.y + u.b.h / 2];
    const p = rect(u.plate);
    const seen = getComputedStyle(u.plate).opacity;
    u.ring.animate([{ opacity: 1 }, { opacity: 0, transform: pressed && !still() ? `scale(${Math.max(0.4, 1 - 24 / Math.min(u.b.w, u.b.h))})` : 'none' }], o);
    u.plate.animate([{ opacity: seen, transform: 'none' }, { opacity: 0, transform: pressed && !still() ? `translate(${(cx - p.left - p.width / 2) * 0.6}px,${(cy - p.top - p.height / 2) * 0.6}px) scale(.5)` : 'none' }], o);
    setTimeout(() => u.host.remove(), 180);
  };

  addEventListener(
    'pointerdown',
    (e) => {
      hand = Date.now();
      post({ v: 'at', k: [Math.round(e.clientX), Math.round(e.clientY), dark(e.clientX, 4) ? 1 : 0].join() });
      const u = up;
      const on = e.target instanceof Node ? e.target : document; // an app may send one to its window
      if (!u) {
        // Pressed before it was ever asked for: there is nothing left to ask.
        if (!all && tips[0] && list(tips[0].sel).some((x) => x.contains(on))) tips = [];
        return;
      }
      if (u.el.contains(on)) return close(true);
      if (u.plain) return close(false);
      u.plain = true; // anything else: the words go, the ring stays until the next touch
      if (u.said) u.plate.animate([{ opacity: getComputedStyle(u.plate).opacity }, { opacity: 0 }], { duration: 160, easing: LEAVE, fill: 'forwards' });
    },
    true,
  );
  for (const k of ['keydown', 'wheel', 'scroll']) addEventListener(k, () => void (hand = Date.now()), { capture: true, passive: true });
  const start = () => {
    born = Date.now();
    post({ id: ASK, v: 'ask' });
    setInterval(() => {
      if (up || !tips.length || !settled() || Date.now() - may < 250) return;
      may = Date.now();
      post({ id: MAY, v: 'may' });
    }, 100);
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
}

/* ---------- 3. The first screen, from Aritzia ----------
   The three on trial are in screens/First.tsx, with their words and what they send; this is what is round them. From a clothes shop's
   app: the product fills the screen and the words stay small. The app in the film fills the top of their own phone, with no phone
   drawn round it, above a solid black half that holds the words and the box. Nothing fades: one thing makes room as the next arrives.
   The words are asked for in the box, letter by letter; then the new app pushes the old one out and is used. */

const film = (kind: string): string => `loops/${kind}.mp4`;
const still = (kind: string): string => `loops/${kind}.webp`;

/** How many letters of the example the empty box shows, and how it hears of it (the box comes and goes; the rounds do not). */
export type Say = { n: number; hear: ((n: number) => void) | null };
const WHOLE = 999;

const LETTER = 45; // milliseconds for each letter as it is said,
const UNSAY = 18; // and as it is taken back
const REST = 200; // from the last letter to the app
const PUSH = 620;
const SWIPE = 260;
const EVERY = 9000; // with less motion asked for, how long each app stands there
const SENT = 2.35; // seconds into a film: the words have gone and the app's parts start to arrive;
const MADE = 3.65; // it is made, and is used (as in First.tsx);
const GOES = 7.55; // and the last moment before its page goes white
const SOFT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SETTLE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const KEYS = 'cubic-bezier(0.38, 0.7, 0.125, 1)'; // an iPhone's own keyboard, which comes up at the same time

/** The front pane is the app in the window. The other has the next one ready. `bare`: as the page opens, the app that is about to
 *  be pushed out is a picture only, so its film is not fetched for one second of standing still. */
type Panes = { front: 0 | 1; f: readonly [Film, Film]; bare?: boolean };
type Beat = 'use' | 'back' | 'say' | 'rest';

type StageProps = {
  films: readonly Film[];
  /** Somebody sent by a video sees its app at once, with its words already in the box. */
  opened: boolean;
  /** The box is touched, holds a word or is listening: no new round. */
  hold: boolean;
  /** No window at all (the helplines, and what we will not build). */
  quiet: boolean;
  words: (f: Film) => string;
  say: RefObject<Say>;
  onFilm: (f: Film) => void;
  onTap: () => void;
  /** What has just come in, and grows out of the window's edge: the endings, or the three suggestions. */
  arrives: string;
  children: ReactNode;
};

/** The window (an app at work, for show: it never picks one) and the black block under it. */
export function Stage({ films, opened, hold, quiet, words, say, onFilm, onTap, arrives, children }: StageProps) {
  const show = (n: number) => {
    say.current.n = n;
    say.current.hear?.(n);
  };
  const next = (f: Film, by: number): Film => {
    const i = films.findIndex((x) => x.kind === f.kind);
    return films[(Math.max(i, by > 0 ? -1 : 0) + by + films.length) % films.length];
  };
  const [p, setP] = useState<Panes>(() => (opened || calm() ? { front: 0, f: [films[0], films[1 % films.length]] } : { front: 0, f: [films[films.length - 1], films[0]], bare: true }));
  const [flat, setFlat] = useState<'' | 'calm' | 'refused' | 'broken'>(calm() ? 'calm' : '');
  const win = useRef<HTMLButtonElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const panes = useRef<(HTMLSpanElement | null)[]>([null, null]);
  const moves = useRef<Animation[]>([]);
  const busy = useRef(false); // one app is taking the other's place, or a finger holds them both
  const beat = useRef<{ is: Beat; t: number; held: boolean }>({ is: opened ? 'use' : 'say', t: opened ? 0 : -300, held: false });
  const rolls = useRef<[boolean, boolean]>([false, false]); // whose film is running, or has run to its end
  const now = useRef({ p, films, hold, words, onFilm, next });
  now.current = { p, films, hold, words, onFilm, next };
  const film_ = (k: number) => panes.current[k]?.querySelector('video') || null;
  /** Has an app standing by in the other pane. */
  const bring = (f: Film) =>
    setP((x) => {
      const k = x.front ? 0 : 1;
      return x.f[k].kind === f.kind ? x : { ...x, f: k ? [x.f[0], f] : [f, x.f[1]] };
    });

  /** Starts a pane's film from a moment, if it has come far enough to be shown. If not, its still stands there this time round. */
  const roll = (k: 0 | 1, at: number) => {
    const v = film_(k);
    if (!v || v.readyState < 2) return;
    rolls.current[k] = true;
    const go_ = () => {
      v.classList.add('is-on');
      v.play().catch((e: { name?: string }) => {
        // A phone saving its battery, or a film that could not be fetched: stills, one after another, in the same rounds.
        if (e?.name !== 'NotAllowedError' && e?.name !== 'NotSupportedError') return;
        rolls.current[k] = false;
        setFlat(e.name === 'NotAllowedError' ? 'refused' : 'broken');
      });
    };
    if (Math.abs(v.currentTime - at) < 0.04) return go_();
    v.addEventListener('seeked', go_, { once: true });
    v.currentTime = at;
  };

  /** The other pane's app is the one in the window now, and the one after it is made ready where the old one was. */
  const land = (k: 0 | 1) => {
    beat.current = { is: 'use', t: 0, held: beat.current.held };
    busy.current = false;
    rolls.current[k ? 0 : 1] = false;
    setP((x) => {
      const after = now.current.next(x.f[k], 1);
      return { front: k, f: k ? [after, x.f[1]] : [x.f[0], after] };
    });
  };

  /** One app pushes the other out, from wherever a finger left them. Going on, the new one lies over the old; going back, under it. */
  const push = (by: 1 | -1, o: { from?: number; ms?: number; ease?: string; at?: number } = {}) => {
    const { p: x } = now.current;
    const k = x.front ? 0 : 1;
    const a = panes.current[k];
    const b = panes.current[x.front];
    const w = win.current?.clientWidth || 0;
    if (!a || !b || !w) return;
    busy.current = true;
    if (!flat) roll(k, o.at ?? SENT);
    const from = o.from || 0;
    const opt: KeyframeAnimationOptions = { duration: o.ms ?? PUSH, easing: o.ease ?? SOFT, fill: 'both' };
    const px = (n: number) => `translateX(${n}px)`;
    a.style.zIndex = by > 0 ? '2' : '0';
    moves.current.splice(0).forEach((m) => m.cancel()); // none is ever left behind, holding an app where it stopped
    moves.current = [
      a.animate([{ transform: px(by > 0 ? w + from : (from - w) / 3) }, { transform: px(0) }], opt),
      b.animate([{ transform: px(by > 0 ? from / 3 : from) }, { transform: px(by > 0 ? -w / 3 : w) }], opt),
    ];
    moves.current[0].finished.then(
      () => land(k),
      () => undefined,
    );
  };
  // Landed: the classes hold them where the movement left them, so it can let go.
  useLayoutEffect(() => {
    if (busy.current) return;
    moves.current.splice(0).forEach((m) => m.cancel());
    for (const el of panes.current) el?.removeAttribute('style');
  }, [p]);

  // The rounds: the app in the window is used; its words are taken back; the next one's are said; that app pushes it out.
  useEffect(() => {
    if (flat === 'calm') return;
    let raf = 0;
    let last = performance.now();
    const step = (dt: number) => {
      const { p: x, hold: held, films: all, words: of, onFilm: tell, next: after } = now.current;
      const v = rolls.current[x.front] ? film_(x.front) : null;
      if (v && !v.paused && v.currentTime >= GOES) v.pause(); // it goes white in its last moments: it stops just before
      const s = beat.current;
      if (busy.current) return;
      if (held !== s.held) {
        s.held = held;
        show(WHOLE);
        if (held && all.length > 1) v?.pause();
        if (held) beat.current = s.is === 'back' ? { is: 'use', t: 1e6, held } : s.is === 'say' ? { is: 'rest', t: 0, held } : s;
        else if (v && s.is === 'use' && v.currentTime < GOES - 0.1) void v.play().catch(() => undefined);
      }
      if (held) return;
      s.t += Math.min(dt, 100); // a page that was put away carries on where it was
      const at = v ? v.currentTime : s.t / 1000 + SENT;
      if (s.is === 'use' && (at >= GOES - 0.6 || s.t > 12_000)) beat.current = { is: 'back', t: 0, held };
      else if (s.is === 'back') {
        const left = of(x.f[x.front]).length - Math.floor(s.t / UNSAY);
        show(Math.max(0, left));
        if (left > 0 || (v && !v.paused && s.t < 1500)) return;
        const f = after(x.f[x.front], 1);
        bring(f);
        tell(f);
        beat.current = { is: 'say', t: 0, held };
      } else if (s.is === 'say') {
        const n = s.t < 0 ? 0 : Math.floor(s.t / LETTER) + 1;
        const all_ = of(after(x.f[x.front], 1)).length;
        show(Math.min(n, all_));
        if (n >= all_) beat.current = { is: 'rest', t: 0, held };
      } else if (s.is === 'rest' && s.t >= REST) push(1);
    };
    const tick = (t: number) => {
      step(t - last);
      last = t;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flat]); // eslint-disable-line react-hooks/exhaustive-deps

  // With less motion asked for: the app in use, standing still, its words whole, and another every nine seconds.
  const swap = (by: 1 | -1) => {
    const { p: x, next: after } = now.current;
    const k = x.front ? 0 : 1;
    const f = after(x.f[x.front], by);
    if (x.f[k].kind !== f.kind) flushSync(() => bring(f));
    const el = panes.current[k];
    if (!el) return;
    busy.current = true;
    Object.assign(el.style, { transform: 'none', zIndex: '2' });
    moves.current = [el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'linear' })];
    moves.current[0].finished.then(
      () => land(k),
      () => undefined,
    );
  };
  useEffect(() => {
    if (flat !== 'calm') return;
    onFilm(p.f[p.front]);
    show(WHOLE);
    if (hold) return;
    const id = window.setInterval(() => swap(1), EVERY);
    return () => window.clearInterval(id);
  }, [flat, p, hold]); // eslint-disable-line react-hooks/exhaustive-deps
  // The first touch of the screen is allowed to start a film that the phone would not start by itself.
  useEffect(() => {
    if (flat !== 'refused') return;
    const wake = () => {
      rolls.current = [false, false];
      setFlat('');
    };
    window.addEventListener('pointerup', wake, { once: true });
    return () => window.removeEventListener('pointerup', wake);
  }, [flat]);
  useEffect(() => {
    if (quiet) rolls.current = [false, false]; // the films go with the window, and start afresh with it
  }, [quiet]);
  // The start they picked, or the apps suggested to them, take the window.
  const want = useRef<Film | null>(null);
  useEffect(() => {
    if (busy.current || films.some((x) => x.kind === p.f[p.front].kind)) return;
    want.current = films[0];
    bring(films[0]);
  }, [films, p]);
  useEffect(() => {
    const f = want.current;
    if (!f || busy.current || p.f[p.front ? 0 : 1].kind !== f.kind) return;
    const v = film_(p.front ? 0 : 1);
    const go_ = () => {
      if (want.current !== f) return; // the film and the clock may both call: once is enough
      want.current = null;
      onFilm(f);
      show(WHOLE);
      if (flat === 'calm') swap(1);
      else push(1, { at: MADE });
    };
    if (!v || v.readyState >= 2) return go_();
    const id = window.setTimeout(go_, 600); // on a slow signal its still goes in
    v.addEventListener('seeked', go_, { once: true });
    return () => {
      window.clearTimeout(id);
      v.removeEventListener('seeked', go_);
    };
  }, [films, p]); // eslint-disable-line react-hooks/exhaustive-deps

  // A swipe: both apps follow the finger, and past a quarter of the width the new one comes all the way.
  const hand = useRef<{ id: number; x: number; y: number; dx: number; by: 0 | 1 | -1 } | null>(null);
  const moved = useRef(false); // the click that ends a swipe opens nothing
  const follow = (dx: number, by: 1 | -1) => {
    const w = win.current?.clientWidth || 1;
    const k = now.current.p.front ? 0 : 1;
    const [a, b] = [panes.current[k], panes.current[now.current.p.front]];
    if (!a || !b) return;
    a.style.zIndex = by > 0 ? '2' : '0';
    a.style.transform = `translateX(${by > 0 ? w + dx : (dx - w) / 3}px)`;
    b.style.transform = `translateX(${by > 0 ? dx / 3 : dx}px)`;
  };
  const down = (e: React.PointerEvent) => {
    if (hand.current?.by) up(e, true); // a new touch takes the place of the old one: a swipe never gets stuck
    moved.current = false;
    if (!busy.current) hand.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, by: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    const dx = e.clientX - h.x;
    if (!h.by && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - h.y))) return;
    if (!h.by) {
      try {
        win.current?.setPointerCapture(e.pointerId);
      } catch {
        /* fine */
      }
    }
    moved.current = busy.current = true;
    const by = dx < 0 ? 1 : -1;
    if (by !== h.by) {
      h.by = by;
      const x = now.current.p;
      const k = x.front ? 0 : 1;
      const f = now.current.next(x.f[x.front], by);
      film_(x.front)?.pause();
      if (x.f[k].kind !== f.kind) flushSync(() => bring(f));
      show(WHOLE);
    }
    h.dx = dx;
    if (flat !== 'calm') follow(dx, by);
  };
  const up = (e: React.PointerEvent, over = false) => {
    const h = hand.current;
    if (!h || (h.id !== e.pointerId && !over)) return;
    hand.current = null;
    if (!h.by) return;
    const x = now.current.p;
    const k = x.front ? 0 : 1;
    const w = win.current?.clientWidth || 1;
    if (e.type !== 'pointercancel' && !over && Math.abs(h.dx) > w / 4) {
      onFilm(x.f[k]);
      if (flat === 'calm') return swap(h.by);
      return push(h.by, { from: h.dx, ms: SWIPE, ease: SETTLE, at: MADE });
    }
    // Not far enough: both go back.
    const [a, b] = [panes.current[k], panes.current[x.front]];
    const home = () => {
      busy.current = false;
      moves.current.splice(0).forEach((m) => m.cancel());
      for (const el of panes.current) el?.removeAttribute('style');
      bring(now.current.next(x.f[x.front], 1));
      if (!now.current.hold && rolls.current[x.front]) void film_(x.front)?.play().catch(() => undefined);
    };
    if (!a || !b || flat === 'calm' || over) return home();
    const opt: KeyframeAnimationOptions = { duration: SWIPE, easing: SETTLE, fill: 'both' };
    moves.current = [a.animate([{ transform: a.style.transform }, { transform: `translateX(${h.by > 0 ? w : -w / 3}px)` }], opt), b.animate([{ transform: b.style.transform }, { transform: 'translateX(0)' }], opt)];
    moves.current[0].finished.then(home, () => undefined);
  };

  // The window gives way, and comes back: the black block slides over it or off it, as one, from wherever it was last seen. Its
  // place is settled at once and only then does it move, so a phone that brings its keyboard up measures where the box will be.
  const seen = useRef(-1);
  const slide = useRef<Animation | null>(null);
  const due = useRef(0);
  useLayoutEffect(() => {
    const el = block.current;
    const box = el?.offsetParent;
    if (!el || !box || due.current) return;
    due.current = requestAnimationFrame(() => {
      due.current = 0;
      const to = el.offsetTop;
      const from = slide.current?.playState === 'running' ? el.getBoundingClientRect().top - box.getBoundingClientRect().top : seen.current;
      seen.current = to;
      if (from < 0 || Math.abs(from - to) < 1) return;
      slide.current?.cancel();
      slide.current = calm()
        ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'linear' })
        : el.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], { duration: 250, easing: KEYS });
    });
  });
  useEffect(() => {
    const el = block.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    // The phone was turned, or a line under the box came or went: that is where it is now, with nothing to slide.
    const ro = new ResizeObserver(() => slide.current?.playState !== 'running' && !due.current && (seen.current = el.offsetTop));
    ro.observe(el);
    if (win.current) ro.observe(win.current);
    return () => ro.disconnect();
  }, []);

  // The endings, or the three suggestions, grow from a quarter of their size out of the window's edge.
  useLayoutEffect(() => {
    if (!arrives || calm()) return;
    const id = requestAnimationFrame(() => {
      const el = block.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      [...el.querySelectorAll<HTMLElement>('.fi-ends > button, .fi-starts > button, .fi-card')]
        .filter((x) => x.offsetHeight > 0)
        .forEach((x, i) => {
          const q = x.getBoundingClientRect();
          x.style.transformOrigin = `${r.left + r.width / 2 - q.left}px ${r.top - q.top}px`;
          const a = x.animate([{ transform: 'scale(0.25)' }, { transform: 'none' }], { duration: 480, delay: i * 40, easing: SOFT, fill: 'backwards' });
          a.onfinish = () => (x.style.transformOrigin = '');
        });
    });
    return () => cancelAnimationFrame(id);
  }, [arrives]);

  return (
    <>
      <button
        type="button"
        ref={win}
        className="ff-win"
        data-bleed
        data-film={p.f[p.front].kind}
        aria-label="Say what you want"
        tabIndex={quiet ? -1 : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={() => !moved.current && onTap()}
      >
        {!quiet &&
          ([0, 1] as const).map((k) => (
            <span key={k} className={cx('ff-pane', k === p.front && 'is-front')} ref={(el) => void (panes.current[k] = el)} aria-hidden="true">
              <img src={still(p.f[k].kind)} alt="" draggable={false} />
              {!flat && !(p.bare && k === p.front) && (
                <video
                  key={p.f[k].kind}
                  src={film(p.f[k].kind)}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  onLoadedMetadata={(e) => (e.currentTarget.currentTime = opened && !rolls.current[k] && k === p.front ? MADE : want.current ? MADE : SENT)}
                  onSeeked={() => opened && k === p.front && !rolls.current[k] && !now.current.hold && roll(k, MADE)}
                  onError={() => k === p.front && setFlat('broken')}
                />
              )}
            </span>
          ))}
      </button>
      <div className="ff-block" data-bleed ref={block}>
        {children}
      </div>
    </>
  );
}

/** The example in the empty box, as much of it as has been said, with a coral mark where the next letter comes. All of it is laid
 *  out from the start, so no word jumps to the next line half way through. */
export function Said({ words, say }: { words: string; say: RefObject<Say> }) {
  const [n, setN] = useState(() => say.current.n);
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const s = say.current;
    s.hear = setN;
    return () => void (s.hear = null);
  }, [say]);
  useLayoutEffect(() => {
    const high = (ref.current?.firstElementChild as HTMLElement | null)?.offsetHeight || 0;
    ref.current?.classList.toggle('is-two', high > 30 && high < 50);
    ref.current?.classList.toggle('is-more', high >= 50);
  });
  return (
    <span className={cx('ff-said', n < words.length && 'is-saying')} ref={ref} aria-hidden="true">
      <span>
        {words.slice(0, n)}
        <i />
        <span className="ff-rest">{words.slice(n)}</span>
      </span>
    </span>
  );
}

/** As tall as its words, from `least` up to six lines, in one movement with everything under it (at once, the first time). */
export function grow(el: HTMLTextAreaElement, least: number): void {
  const was = el.style.height ? el.offsetHeight : 0;
  el.style.transition = 'none';
  el.style.height = '0px';
  const h = Math.min(168, Math.max(least, el.scrollHeight));
  el.style.height = (was || h) + 'px';
  void el.offsetHeight;
  el.style.transition = '';
  el.style.height = h + 'px';
}

/**
 * The way out: the black block rises over the window with everything on it, goes on up and off, and what it uncovers is the
 * build. The page changes under it in the moment it covers the whole screen, so the browser's own slide is left out (data-lift in
 * feelb.css). It is a copy that moves, because the block itself goes with its page.
 */
export function lift(scr: HTMLElement | null, then: () => void): void {
  const block = scr?.querySelector<HTMLElement>('.ff-block');
  if (!scr || !block || calm()) return then();
  const root = document.documentElement;
  const over = scr.cloneNode(false) as HTMLElement;
  const copy = block.cloneNode(true) as HTMLElement;
  const edge = block.getBoundingClientRect().top - scr.getBoundingClientRect().top;
  const tall = Math.round(scr.clientHeight * 2.2);
  // A copied film would start to load again: the moment it is at stands in for it, or its still.
  const films = block.querySelectorAll('video');
  copy.querySelectorAll('video').forEach((v, i) => {
    const now = films[i];
    const c = document.createElement('canvas');
    const ink = now.readyState >= 2 ? c.getContext('2d') : null;
    [c.width, c.height] = [now.videoWidth, now.videoHeight];
    ink?.drawImage(now, 0, 0);
    v.replaceWith(ink ? c : Object.assign(document.createElement('img'), { src: v.poster, alt: '' }));
  });
  over.classList.add('ff-over');
  over.inert = true;
  copy.style.height = tall + 'px';
  over.append(copy);
  appEl().append(over);
  root.dataset.lift = '';
  const up = copy.animate([{ transform: `translateY(${edge}px)` }, { transform: `translateY(${-tall}px)` }], { duration: 640, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' });
  let gone = false;
  const go_ = () => {
    if (gone) return;
    gone = true;
    then();
  };
  const look = () => {
    if (gone) return;
    if (copy.getBoundingClientRect().top <= scr.getBoundingClientRect().top) go_();
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
  void up.finished
    .catch(() => undefined)
    .then(() => {
      go_();
      over.remove();
      delete root.dataset.lift;
    });
}

/** How many rows fit under the box while the window keeps at least 260 points. b: whether "Ready now" is one of them or has to go up
 *  to the corner. c: whether its four starts stand two by two, so that the line over them and Ready now beside it still fit. */
export function useRows(scr: RefObject<HTMLDivElement | null>, on: boolean, all: number, line: number): { rows: number; corner: boolean; pairs: boolean } {
  const [fit, setFit] = useState({ rows: all, corner: false, pairs: false });
  useLayoutEffect(() => {
    const el = scr.current;
    if (!on || !el) return;
    const measure = () => {
      const block = el.querySelector<HTMLElement>('.ff-block');
      const list = el.querySelector<HTMLElement>('.fi-ends, .fi-starts');
      if (!block || !list || el.classList.contains('is-typing')) return; // the box is at its tallest then, and the keyboard is over them
      const had = el.querySelector<HTMLElement>('.fi-or')?.offsetHeight || 0;
      const used = list.getBoundingClientRect().top - block.getBoundingClientRect().top - had + parseFloat(getComputedStyle(block).paddingBottom);
      const least = el.clientHeight < 620 ? Math.max(130, el.clientHeight * 0.28) : 260;
      const room = (more: number) => Math.floor((el.clientHeight - least - used - more + 2) / 46);
      const pairs = !!line && room(line) < all && room(line) >= all / 2;
      const whole = pairs || (line ? room(line) >= all : room(0) > all); // in b Ready now is one row more, in c it is on the line over the four
      const next = { rows: whole ? all : Math.min(all, Math.max(2, room(0))), corner: !whole, pairs };
      setFit((f) => (f.rows === next.rows && f.corner === next.corner && f.pairs === next.pairs ? f : next));
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }); // after every change: the line that says why nothing can be made takes room too
  return fit;
}

/** Where to look in each app's still for the one thing that says what it is, for a picture 44 points square: across, down, and how
 *  wide the still is then drawn. */
const SPOT: Partial<Record<string, readonly [number, number, number]>> = { budget: [0.196, 0.2555, 184], workouts: [0.093, 0.236, 400], calories: [0.785, 0.37, 162], flashcards: [0.13, 0.641, 400], focus: [0.501, 0.38, 84], meals: [0.135, 0.216, 230] };
export const spot = (kind: string): Record<string, string> => {
  const [x, y, w] = SPOT[kind] || [];
  return w ? { '--x': String(x), '--y': String(y), '--w': w + 'px' } : {};
};
