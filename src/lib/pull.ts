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

/** Out of the finger's hands: from where it is now, it goes the way every sheet goes. */
function giveBack(el: HTMLElement): void {
  const at = getComputedStyle(el).transform;
  for (const a of el.getAnimations()) if (!('transitionProperty' in a)) a.cancel();
  el.style.transition = 'none';
  el.style.transform = at;
  void el.offsetWidth;
  el.style.transition = el.style.transform = '';
}

export function usePullDown(sheet: RefObject<HTMLElement | null>, on: boolean, close: () => void): void {
  const quit = useRef(close);
  quit.current = close;
  useLayoutEffect(() => {
    const el = sheet.current;
    const head = el?.querySelector<HTMLElement>('.k-sheet-head');
    if (!on || !el || !head) return;
    if (el.getAnimations().some((a) => !('transitionProperty' in a))) giveBack(el); // opened again while it was still on its way down
    let from: { y: number; had: number; id: number } | null = null;
    let last: [number, number][] = [];
    let run: Animation | null = null;
    let y = 0;
    let gone = false;
    let held = false; // a finger has had it, so it stands where it was put and not where its styles say
    const put = (to: number) => (el.style.transform = to ? `translateY(${to}px)` : '');
    const down = (e: PointerEvent) => {
      if (from || (e.target as Element).closest('button, input, textarea') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const had = Math.max(0, new DOMMatrixReadOnly(getComputedStyle(el).transform).m42); // caught on its way: from where it is
      run?.cancel();
      run = null;
      el.style.transition = 'none';
      held = true;
      from = { y: e.clientY, had, id: e.pointerId };
      last = [[e.clientY, e.timeStamp]];
      put((y = had));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== from?.id) return;
      last = [...last.filter((k) => e.timeStamp - k[1] < 90), [e.clientY, e.timeStamp]];
      put((y = Math.max(0, from.had + e.clientY - from.y)));
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== from?.id) return;
      from = null;
      const [a, z] = [last[0], last[last.length - 1]];
      const v = z[1] > a[1] && e.timeStamp - z[1] < 90 ? (z[0] - a[0]) / (z[1] - a[1]) : 0;
      const h = el.offsetHeight;
      const out = e.type === 'pointerup' && y + v * 499 > h / 2;
      if (!out && y < 1) return void ((held = false), giveBack(el));
      const ms = out ? 280 : 420;
      put(0);
      run = el.animate([{ transform: `translateY(${y}px)` }, { transform: out ? `translateY(${h}px)` : 'none' }], { duration: ms, easing: letGo(v, out ? h - y : -y, ms, out ? '.3, 1' : '.1, 1'), fill: 'both' });
      const mine = run;
      if (out) {
        gone = true;
        quit.current();
        window.setTimeout(() => el.isConnected && mine.playState !== 'idle' && ((gone = held = false), giveBack(el)), 600); // it was asked to stay (somebody's words are in it)
      } else run.onfinish = () => ((held = false), giveBack(el));
    };
    head.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      if (held && !gone) giveBack(el); // closed by a button after all
      head.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [on, sheet]);
}
