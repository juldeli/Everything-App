// Room for a sheet beside the keyboard, on the web link (23 December 2026). Julian: "I'm scrolling down, then I scroll up, and then it's
// fucked up." On an iPhone's browser the page is not made smaller by the keyboard: it is laid over it. So with the keyboard up the foot of
// "What should change?" (the ideas, and Undo) stood behind it, nothing in the sheet could be scrolled, and a finger moved the whole page
// instead: the top slid off the screen, and when the keyboard went it did not always come back. (The iPhone app has had both since 22 December,
// from the phone's own keyboard: lib/native.ts and the end of styles.css.)
//
// While one of an app's sheets is open: it ends where the keyboard begins, what does not fit scrolls inside it (change.css), a finger where
// there is nothing to scroll moves nothing, and once the keyboard has gone the page stands where it stood.
import { useEffect } from 'react';
import { NATIVE } from '../config';
import '../change.css';

const px = (n: number): string => Math.max(0, Math.round(n)) + 'px';

export function useRoom(on: boolean): void {
  useEffect(() => {
    if (NATIVE || !on) return;
    const root = document.documentElement;
    const vv = window.visualViewport;
    const home = (): void => {
      if (window.scrollY || window.scrollX) window.scrollTo(0, 0);
    };
    const fit = (): void => {
      if (!vv || vv.scale > 1.02) return; // made larger with two fingers: that is theirs
      const up = window.innerHeight - vv.height > 100; // less is a browser's own bar coming or going
      root.style.setProperty('--room-top', px(up ? vv.offsetTop : 0));
      root.style.setProperty('--room-foot', px(up ? window.innerHeight - vv.height - vv.offsetTop : 0));
      if (!up) home();
    };
    // Whatever scrolls under the finger, from the inside out. One whose words all fit does not count, and there the page would move.
    const scrolls = (from: EventTarget | null): HTMLElement[] => {
      const out: HTMLElement[] = [];
      for (let e = from instanceof Element ? (from as HTMLElement) : null; e && !e.matches('.k-sheet-wrap, .cu'); e = e.parentElement)
        if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) out.push(e);
      return out;
    };
    let y = 0;
    const down = (e: TouchEvent): void => void (y = e.touches[0].clientY); // a new touch always takes the place of an old one
    const move = (e: TouchEvent): void => {
      if (!e.cancelable || e.touches.length > 1 || !(e.target instanceof Element) || !e.target.closest('.k-sheet-wrap, .cu')) return;
      const all = scrolls(e.target);
      if (all.some((x) => x.classList.contains('k-sheet-body'))) return; // the sheet itself, which keeps the page out of it by itself
      const by = e.touches[0].clientY - y;
      if (!all.some((x) => (by > 0 ? x.scrollTop > 0 : x.scrollTop < x.scrollHeight - x.clientHeight - 1))) e.preventDefault();
    };
    root.dataset.room = '1';
    fit();
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    document.addEventListener('touchstart', down, { passive: true });
    document.addEventListener('touchmove', move, { passive: false });
    return () => {
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      document.removeEventListener('touchstart', down);
      document.removeEventListener('touchmove', move);
      delete root.dataset.room;
      root.style.removeProperty('--room-top');
      root.style.removeProperty('--room-foot');
      home();
      window.setTimeout(home, 400); // the keyboard takes a moment to go, and moves the page as it does
    };
  }, [on]);
}
