// After Lovable: an empty box finishes its own sentence, one idea at a time, typed out and taken back again, so the
// first screen shows what can be made without a word to read. Stops the moment there is something in the box.
import { useEffect, useState } from 'react';
import { STORE } from '../config';

/** What an empty "Make me a…" box types out by itself, after Lovable's. Jack's kind of app first, then the unexpected.
 * Never another company's name in our own words: presenting ours as a copy of a named brand is the legal risk (CLAUDE.md). */
export const HINTS = [
  'flashcards for my French',
  'tier list of every film I watch',
  'log for my sourdough starter',
  STORE ? 'cards to drill my Spanish verbs' : 'game to drill my Spanish verbs', // no game is offered there (30 December 2026)
  'dream journal that spots patterns',
  'DJ set planner that matches key and BPM',
  'wall of ticket stubs for every gig I go to',
  'stats for my five-a-side team',
  'speedcubing timer with my averages',
  STORE ? 'log of the birds I see on my walks' : 'trainer for the chess openings I keep losing',
  'countdown to every exam, with what is left to revise',
];

/** The text to show in an empty box right now. `list` must not change between renders (keep it in a constant). */
export function useTyped(list: readonly string[], on: boolean): string {
  const [text, setText] = useState(list[0] || '');
  useEffect(() => {
    if (!on || list.length < 2) return;
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0; // which idea
    let n = list[0].length; // how much of it is showing
    let typing = false; // false while it is being taken back
    let t = 0;
    setText(list[0]);
    const later = (ms: number) => (t = window.setTimeout(tick, ms));
    function tick() {
      if (document.hidden) return later(900);
      if (calm) {
        i += 1;
        setText(list[i % list.length]);
        return later(3400);
      }
      const s = list[i % list.length];
      if (!typing) {
        if (n > 0) {
          n -= 1;
          setText(s.slice(0, n));
          return later(14);
        }
        typing = true;
        i += 1;
        return later(320);
      }
      const next = list[i % list.length];
      if (n < next.length) {
        n += 1;
        setText(next.slice(0, n));
        return later(30 + Math.random() * 45);
      }
      typing = false;
      return later(2300);
    }
    later(2300);
    return () => window.clearTimeout(t);
  }, [on, list]);
  return on ? text : list[0] || '';
}
