// A name that is never cut short (22 December 2026: "Christmas Plan…" on the bar over an app, "Skincare Rou…" on its font). The
// letters shrink until the whole name stands on its line, down to 13 points; then it takes two lines where there is room for them, and three at the smallest; only
// then does it end in dots. A name that fits as it is keeps its size and its place exactly. Fitted again when its room changes or its
// font arrives. (The library's cards have their own way: useOneLine in screens/Home.tsx.)
import { type RefObject, useLayoutEffect, useRef } from 'react';

const LEAST = 13;

export function useWhole<T extends HTMLElement = HTMLSpanElement>(text: string, two = true): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const fit = () => {
      el.style.transition = 'none'; // sizes ease on some screens: what is measured is what it is going to be
      el.style.fontSize = el.style.whiteSpace = el.style.textWrap = '';
      // To the hair: half a point too much is rounded away in scrollWidth, and still ends in dots.
      const words = document.createRange();
      words.selectNodeContents(el);
      const wide = () => el.scrollWidth > el.clientWidth || words.getBoundingClientRect().width > el.getBoundingClientRect().width;
      if (!el.clientWidth || !wide()) return;
      const base = parseFloat(getComputedStyle(el).fontSize) || 19;
      const down = (from: number, fits: () => boolean): boolean => {
        for (let s = from; s >= LEAST; s -= 0.5) {
          el.style.fontSize = s + 'px';
          if (fits()) return true;
        }
        return false;
      };
      if (down(Math.floor(base * 2 - 0.5) / 2, () => !wide())) return;
      if (two) {
        el.style.whiteSpace = 'normal';
        el.style.textWrap = 'balance';
        const lines = () => el.scrollHeight / (parseFloat(getComputedStyle(el).lineHeight) || 16);
        if (down(Math.min(base, 16), () => !wide() && lines() < 2.3)) return;
        if (!wide() && lines() < 3.3) return; // three, at the smallest: a long name beside the strip's four buttons on a small phone
        el.style.whiteSpace = el.style.textWrap = '';
      }
      el.style.fontSize = LEAST + 'px';
    };
    fit();
    const again = () => (cancelAnimationFrame(raf), (raf = requestAnimationFrame(fit)));
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(again) : null;
    if (el.parentElement) ro?.observe(el.parentElement);
    // The buttons beside it take their room from the same row, and they come and go.
    for (const x of el.closest('.ap-hb')?.children || []) ro?.observe(x);
    document.fonts?.ready.then(again).catch(() => undefined);
    document.fonts?.addEventListener?.('loadingdone', again);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(raf);
      document.fonts?.removeEventListener?.('loadingdone', again);
    };
  });
  return ref;
}
