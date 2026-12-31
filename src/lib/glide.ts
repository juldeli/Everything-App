// Two ways a finger moves a screen, for the new You (screens/You2.tsx, 23 December 2026): a sheet that gives a little when it is pulled down
// and springs back, and a page that slides in from the right and follows the finger out again. Both are what every iPhone does. Only
// transform and opacity ever change, so the phone's graphics chip does all of it. A new touch always takes over from whatever was still
// moving, so nothing can get stuck.
//
// No number here is ours (Julian, 23 December: movement comes from a proven source, never made up). They are Apple's, read that day:
//   the spring    "Animate with springs", WWDC 2023, 10158: "when you're not sure, use a spring with bounce 0", 0.5 seconds; stiffness is
//                 (2 pi / duration) squared, mass 1. It starts at the speed the finger had. Motion 15.0.3 (MIT licence, motion.dev) draws the
//                 same curve from that stiffness and damping
//   the flick     "Designing Fluid Interfaces", WWDC 2018, 803: where the page would coast to at a scroll view's normal rate, 0.998, decides
//   the band      a scroll view pulled past its end: d x h x 0.55 / (h + 0.55 d), as in use-gesture 10 (MIT licence, pmnd.rs), utils/maths.ts
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Apple's spring, as frames a browser then runs by itself ---------- */

const DURATION = 0.5;
const W = (2 * Math.PI) / DURATION;
/** From `from` to nothing, starting at `speed` (of the same measure, a second). With no bounce it is critically damped: this is its formula.
 *  Run until less than `least` is left, which nobody can see. */
export function spring(from: number, speed: number, least: number, frame: (x: number) => Keyframe): { frames: Keyframe[]; ms: number } {
  const x = (t: number) => (from + (speed + W * from) * t) * Math.exp(-W * t);
  let end = 0.1;
  while ((Math.abs(x(end)) > least || Math.abs(x(end + 0.05)) > least) && end < 1.5) end += 1 / 60;
  const n = Math.round(end * 60);
  return { frames: Array.from({ length: n + 1 }, (_, i) => frame(i === n ? 0 : x(i / 60))), ms: (n * 1000) / 60 };
}

/* ---------- the pull ---------- */

const BAND = 0.55;
/** How far a list `h` points tall gives when a finger has pulled it `d`. */
const give = (d: number, h: number): number => (d * h * BAND) / (h + BAND * d);
const pulled = (g: number, h: number): number => (g * h) / (BAND * Math.max(1, h - g)); // the other way round
const at = (el: HTMLElement, axis: 'm41' | 'm42'): number => new DOMMatrixReadOnly(getComputedStyle(el).transform)[axis];

/** `list` scrolls and `sheet` is in it. At the top of the list, a finger going down takes the sheet with it. */
export function usePull(list: RefObject<HTMLElement | null>, sheet: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const l = list.current;
    const s = sheet.current;
    if (!l || !s) return;
    let from: { x: number; y: number } | null = null;
    let had = 0; // how far the finger had already come, when it catches the sheet on its way back
    let on = false;
    let back: Animation | null = null;
    const put = (y: number) => (s.style.transform = y > 0 ? `translate3d(0, ${y}px, 0)` : '');
    const start = (e: TouchEvent) => {
      const y = back ? at(s, 'm42') : 0;
      back?.cancel();
      back = null;
      on = y > 0.5;
      had = on ? pulled(y, l.clientHeight) : 0;
      put(on ? y : 0);
      from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      if (!from) end();
    };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - from.y + had;
      if (!on) {
        const dx = Math.abs(e.touches[0].clientX - from.x);
        if (calm() || dy < 0 || dx > Math.abs(dy) + 2 || l.scrollTop > 0) return void (from = null); // a scroll, or a swipe across
        if (dy < 2) return;
        on = true;
      }
      if (e.cancelable) e.preventDefault(); // or the phone would pull the whole list as well
      put(give(Math.max(0, dy), l.clientHeight));
      if (dy < 0) l.scrollTop = -dy; // back up past where it began: the list goes on from there, under the same finger
    };
    const end = () => {
      from = null;
      if (!on) return;
      on = false;
      const y = at(s, 'm42');
      put(0);
      if (y < 0.5) return;
      const { frames, ms } = spring(y, 0, 0.2, (x) => ({ transform: `translate3d(0, ${Math.max(0, x)}px, 0)` }));
      const a = s.animate(frames, { duration: ms, easing: 'linear' });
      back = a;
      a.onfinish = () => back === a && (back = null);
    };
    l.addEventListener('touchstart', start, { passive: true });
    l.addEventListener('touchmove', move, { passive: false });
    l.addEventListener('touchend', end, { passive: true });
    l.addEventListener('touchcancel', end, { passive: true });
    return () => {
      l.removeEventListener('touchstart', start);
      l.removeEventListener('touchmove', move);
      l.removeEventListener('touchend', end);
      l.removeEventListener('touchcancel', end);
    };
  }, [list, sheet]);
}

/* ---------- the page inside ---------- */

// How far the screen behind goes, and how dark it gets: as when the app's own screens change (vt-out-left in styles.css).
export const BEHIND = 0.28;
const DARK = 0.18;
export const COAST = 0.998 / (1 - 0.998) / 1000; // seconds: how far a speed carries at a scroll view's normal rate

/**
 * `id` is the page the address asks for, or null. What comes back is the page to draw, which stays while it slides away, and three refs:
 * the page, the screen behind it, and the shade between them. `leave` goes back in the address, however the page was closed.
 */
export function usePushed<T extends string>(id: T | null, leave: () => void) {
  const page = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<T | null>(id);
  const first = useRef(true);
  const runs = useRef<Animation[]>([]);
  const to = useRef(id ? 0 : 1); // where it is, or is on its way to: 0 is in, 1 is out to the right
  const left = useRef(false); // a swipe has already sent it out, and the address is about to say so
  const quit = useRef(leave);
  quit.current = leave;
  // On an iPhone's Safari a swipe from the very edge has moved the pages by itself before we hear of it, so ours would be a second move over it.
  const moved = useRef(false);
  useEffect(() => {
    const on = (e: PopStateEvent) => void (moved.current = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true);
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  /** p: how far out the page is, from 0 to 1. */
  const frame = (p: number): [Keyframe, Keyframe, Keyframe] => [{ transform: `translate3d(${p * 100}%, 0, 0)` }, { transform: `translate3d(${-(1 - p) * BEHIND * 100}%, 0, 0)` }, { opacity: (1 - p) * DARK }];
  const parts = () => [page.current, under.current, shade.current] as const;
  const stop = () => {
    runs.current.forEach((a) => a.cancel());
    runs.current = [];
  };
  const place = (p: number) => parts().forEach((el, i) => el && Object.assign(el.style, frame(p)[i] as Record<string, string>));
  const now = (): number => (page.current ? Math.min(1, Math.max(0, at(page.current, 'm41') / Math.max(1, page.current.offsetWidth))) : to.current);
  /** From where it is to `end`, starting at `speed` (of its own width, a second; to the right is more). */
  const slide = (from: number, end: 0 | 1, speed = 0, done?: () => void) => {
    stop();
    to.current = end;
    const el = page.current;
    if (!el) return done?.();
    if (calm()) {
      // Less motion: it comes and goes in its place, and the screen behind stays where it is. 0.2 s, as every change of screens then (router.ts).
      parts().forEach((x) => x && (x.style.transform = 'none'));
      if (shade.current) shade.current.style.opacity = '0';
      const a = el.animate([{ opacity: end ? 1 : 0 }, { opacity: end ? 0 : 1 }], { duration: 200, easing: 'linear', fill: 'forwards' });
      runs.current = [a];
      a.onfinish = () => done?.();
      return;
    }
    place(end);
    const all = parts();
    const ways = all.map((_, i) => spring(from - end, speed, 0.0005, (x) => frame(Math.min(1, Math.max(0, end + x)))[i]));
    all.forEach((x, i) => x && runs.current.push(x.animate(ways[i].frames, { duration: ways[i].ms, easing: 'linear' })));
    runs.current[0].onfinish = () => {
      runs.current = [];
      done?.();
    };
  };

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      if (id) calm() || place(0);
      return;
    }
    if (id && id !== shown) return setShown(id); // drawn first, then moved, by the next effect
    if (id && to.current === 1) {
      left.current = false; // asked for again while it was on its way out
      return slide(now(), 0);
    }
    if (!id && shown) {
      const gone = () => {
        left.current = moved.current = false;
        stop();
        if (!calm()) place(1);
        setShown(null);
      };
      if (moved.current) gone();
      else if (left.current) {
        const run = runs.current[0];
        if (!run || run.playState === 'finished') gone();
        else run.onfinish = gone;
      } else slide(now(), 1, 0, gone);
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (shown && to.current === 1) slide(1, 0);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  // The finger: from anywhere on the page, once it is plainly going across to the right.
  useEffect(() => {
    const el = page.current;
    if (!el || !shown) return;
    let from: { x: number; y: number; p: number } | null = null;
    let on = false;
    let last: { x: number; t: number }[] = [];
    const start = (e: TouchEvent) => {
      if (left.current || e.touches.length !== 1) return void (from = null);
      const p = runs.current.length ? now() : 0;
      on = p > 0.01;
      if (on) {
        stop();
        place(p);
      }
      from = { x: e.touches[0].clientX, y: e.touches[0].clientY, p };
      last = [{ x: from.x, t: e.timeStamp }];
    };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length !== 1) return;
      const { clientX: x, clientY: y } = e.touches[0];
      const [dx, dy] = [x - from.x, Math.abs(y - from.y)];
      if (!on) {
        if (dx < -10 || (dy > 10 && dy > dx)) return void (from = null);
        if (dx < 10 || dx < dy) return;
        on = true;
        from.x = x; // it starts under the finger, with no jump
      }
      if (e.cancelable) e.preventDefault();
      last = [...last.filter((k) => e.timeStamp - k.t < 90), { x, t: e.timeStamp }];
      if (!calm()) place(Math.min(1, Math.max(0, from.p + (x - from.x) / el.offsetWidth)));
    };
    const end = (e: TouchEvent) => {
      if (!from || !on) return void (from = null);
      const a = last[0];
      const b = last[last.length - 1];
      const speed = b.t > a.t && e.timeStamp - b.t < 90 ? ((b.x - a.x) / (b.t - a.t) / el.offsetWidth) * 1000 : 0; // widths a second; none if the finger had stopped
      const p = calm() ? Math.min(1, Math.max(0, (b.x - from.x) / el.offsetWidth)) : now();
      from = null;
      on = false;
      if (p + speed * COAST < 0.5) return calm() ? undefined : slide(p, 0, speed);
      left.current = true;
      slide(p, 1, speed);
      quit.current();
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end, { passive: true });
    el.addEventListener('touchcancel', end, { passive: true });
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  return { shown, leaving: !id && !!shown, page, under, shade };
}

/* ---------- a touch is answered at once ---------- */

/** Whatever has data-tap under the finger is marked the moment it is touched, and let go when it lifts or turns into a scroll. */
export function useTouched(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let on: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tap]') || null;
      up();
      if (!t || e.button !== 0) return;
      on = t;
      t.classList.add('is-down');
    };
    const up = () => {
      on?.classList.remove('is-down');
      on = null;
    };
    el.addEventListener('pointerdown', down);
    for (const k of ['pointerup', 'pointercancel', 'pointerleave'] as const) el.addEventListener(k, up);
    return () => {
      el.removeEventListener('pointerdown', down);
      for (const k of ['pointerup', 'pointercancel', 'pointerleave'] as const) el.removeEventListener(k, up);
    };
  }, [root]);
}
