// A sheet pulled down by its head, as every iPhone sheet can be (29 December 2026; the kit's sheets inside the apps do the same, kit/v1/kit.js). It follows the
// finger, goes on at the speed the finger lets go with, and where that would carry it, at a scroll view's own rate of 0.998, says whether it closes:
// "Designing Fluid Interfaces", WWDC 2018, 803. The curve is the sheet's of Ionic (MIT), its start as steep as the finger was fast.
import { type RefObject, useLayoutEffect, useRef } from 'react';

/** The curve that starts at `v` points a millisecond with `way` points to go in `ms`. */
export function letGo(v: number, way: number, ms: number, foot: string): string {
  const k = way ? Math.max(1, Math.min(6, (v * ms) / way)) : 1;
  const x = Math.min(0.3, 0.9 / k);
  return `cubic-bezier(${x.toFixed(3)}, ${(x * k).toFixed(3)}, ${foot})`;
}

/** What darkens the page behind it (`::before` of its wrap, styles.css): held at one strength, or brought to another in a time and on a curve. */
function dark(el: HTMLElement, from: number, to = from, how?: { duration: number; easing: string }): Animation | null {
  const wrap = el.parentElement;
  if (!wrap) return null;
  try {
    return wrap.animate([{ opacity: from }, { opacity: to }], { duration: 1, ...how, fill: 'both', pseudoElement: '::before' });
  } catch {
    return null; // a phone that cannot: it stays as dark as it is
  }
}
const darkNow = (el: HTMLElement): number => (el.parentElement ? +getComputedStyle(el.parentElement, '::before').opacity : 1);

/** Out of the finger's hands: from where it is now, it goes the way every sheet goes. */
function giveBack(el: HTMLElement): void {
  const at = getComputedStyle(el).transform;
  for (const a of el.getAnimations()) if (!('transitionProperty' in a)) a.cancel();
  for (const a of document.getAnimations()) if (!('transitionProperty' in a) && a.effect instanceof KeyframeEffect && a.effect.target === el.parentElement && a.effect.pseudoElement === '::before') a.cancel();
  el.style.transition = 'none';
  el.style.transform = at;
  void el.offsetWidth;
  el.style.transition = el.style.transform = '';
}

export function usePullDown(sheet: RefObject<HTMLElement | null>, on: boolean, close: () => void, by = '.k-sheet-head', taken?: (v: boolean) => void): void {
  const quit = useRef(close);
  quit.current = close;
  const told = useRef(taken); // what stands behind it may have made room for it: whole again while it is drawn away
  told.current = taken;
  useLayoutEffect(() => {
    const el = sheet.current;
    const head = el?.querySelector<HTMLElement>(by);
    if (!on || !el || !head) return;
    if (el.getAnimations().some((a) => !('transitionProperty' in a))) giveBack(el); // opened again while it was still on its way down
    let from: { y: number; had: number; id: number } | null = null;
    let last: [number, number][] = [];
    let run: Animation | null = null;
    let y = 0;
    let gone = false;
    let veil: Animation | null = null; // lightens as it is pulled, as an iPhone's does and as the kit's sheets do
    let full = 1; // how dark it was where the finger took hold
    let tall = 1;
    const lift = () => (veil?.cancel(), (veil = null));
    let held = false; // a finger has had it, so it stands where it was put and not where its styles say
    const put = (to: number) => (el.style.transform = to ? `translateY(${to}px)` : '');
    /** Pulled down from where it was caught it goes to nothing, pushed up again to all of it. */
    const shade = (to: number) => {
      const had = from?.had || 0;
      if (veil) veil.currentTime = 1000 * Math.max(0, Math.min(1, to >= had ? full * (1 - (to - had) / Math.max(1, tall - had)) : full + ((1 - full) * (had - to)) / had));
    };
    const down = (e: PointerEvent) => {
      if (from || (e.target as Element).closest('button, input, textarea') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const had = Math.max(0, new DOMMatrixReadOnly(getComputedStyle(el).transform).m42); // caught on its way: from where it is
      run?.cancel();
      run = null;
      el.style.transition = 'none';
      held = true;
      from = { y: e.clientY, had, id: e.pointerId };
      last = [[e.clientY, e.timeStamp]];
      full = darkNow(el);
      tall = el.offsetHeight;
      lift();
      veil = dark(el, 0, 1, { duration: 1000, easing: 'linear' });
      veil?.pause();
      shade(had);
      put((y = had));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== from?.id) return;
      last = [...last.filter((k) => e.timeStamp - k[1] < 90), [e.clientY, e.timeStamp]];
      const was = y;
      put((y = Math.max(0, from.had + e.clientY - from.y)));
      if (y > 2 && was <= 2) told.current?.(true);
      shade(y);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== from?.id) return;
      from = null;
      const [a, z] = [last[0], last[last.length - 1]];
      const v = z[1] > a[1] && e.timeStamp - z[1] < 90 ? (z[0] - a[0]) / (z[1] - a[1]) : 0;
      const h = el.offsetHeight;
      const out = e.type === 'pointerup' && y + v * 499 > h / 2;
      if (!out && y < 1) return void ((held = false), lift(), giveBack(el), told.current?.(false));
      const ms = out ? 280 : 420;
      put(0);
      run = el.animate([{ transform: `translateY(${y}px)` }, { transform: out ? `translateY(${h}px)` : 'none' }], { duration: ms, easing: letGo(v, out ? h - y : -y, ms, out ? '.3, 1' : '.1, 1'), fill: 'both' });
      const mine = run;
      const shaded = darkNow(el);
      lift();
      veil = dark(el, shaded, out ? 0 : 1, { duration: ms, easing: out ? 'linear' : 'cubic-bezier(.32, .72, 0, 1)' });
      if (out) {
        gone = true;
        quit.current();
        window.setTimeout(() => el.isConnected && mine.playState !== 'idle' && ((gone = held = false), lift(), giveBack(el), told.current?.(false)), 600); // it was asked to stay (somebody's words are in it)
      } else run.onfinish = () => ((held = false), lift(), giveBack(el), told.current?.(false));
    };
    head.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      if (held && !gone) (lift(), giveBack(el)); // closed by a button after all
      head.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [on, sheet, by]);
}
