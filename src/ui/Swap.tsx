// Words that change in place: "Delete everything" becomes "Deleting", and the letters both have slide to where they stand in the new one (29 December 2026).
// After Family's Continue that becomes Confirm (Benji Taylor, benji.org/family-values). How it goes is torph's, with its numbers: 400 ms on
// cubic-bezier(.19, 1, .22, 1), a letter that goes is gone in a quarter of that, one that comes starts a quarter in and takes half (torph 0.2.0, Lochie Axon, MIT,
// github.com/lochie/torph; src/ui/LICENSE-torph.txt). Two words with little in common ("Keep it simple", "Next") left a lone e and t crossing an empty button:
// there the old one goes up and the new one comes in from under it, as Motion Primitives' TextLoop does (0.1.0, MIT), both on the way at once. Only place and see-through change, which the phone's graphics chip does by itself.
import { useLayoutEffect, useRef } from 'react';
import { moves } from '../lib/router';

const LONG = 400;
const EASE = 'cubic-bezier(.19, 1, .22, 1)';
type Letter = { c: string; x: number; y: number };

/** Where every letter of this stands, from the corner of `box`. */
function letters(node: Text, box: DOMRect): Letter[] {
  const r = document.createRange();
  return [...node.data].reduce<{ out: Letter[]; i: number }>(
    ({ out, i }, c) => {
      r.setStart(node, i);
      r.setEnd(node, i + c.length);
      const b = r.getBoundingClientRect();
      if (c.trim()) out.push({ c, x: b.left - box.left, y: b.top - box.top });
      return { out, i: i + c.length };
    },
    { out: [], i: 0 },
  ).out;
}
/** The letters two words have in common, in their order: as many as there are. Pairs of places. */
export function shared(a: string[], b: string[]): [number, number][] {
  const l = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) l[i][j] = a[i] === b[j] ? l[i + 1][j + 1] + 1 : Math.max(l[i + 1][j], l[i][j + 1]);
  const out: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) out.push([i++, j++]);
    else if (l[i + 1][j] >= l[i][j + 1]) i++;
    else j++;
  }
  return out;
}

export function Swap({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const was = useRef(children);
  useLayoutEffect(() => {
    const el = ref.current;
    const before = was.current;
    was.current = children;
    const node = el?.firstChild;
    if (!el || before === children || !(node instanceof Text) || !moves() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = el.getBoundingClientRect();
    const k = box.width / (el.offsetWidth || 1) || 1; // a button that is being pressed is a little smaller
    const next = letters(node, box);
    // The words that were there, once more, unseen, to know where their letters stood. (Nothing is drawn before this is over.)
    node.data = before;
    const old = letters(node, box);
    node.data = children;
    const over = document.createElement('span');
    over.className = 'sw-over';
    over.setAttribute('aria-hidden', 'true');
    const put = (l: Letter, frames: Keyframe[], how: KeyframeAnimationOptions) => {
      const s = document.createElement('span');
      s.dataset.c = l.c; // drawn by the style, so the button's own words are all there is to read
      s.style.left = l.x / k + 'px';
      s.style.top = l.y / k + 'px';
      over.append(s);
      return [s, frames, how] as const;
    };
    const both = shared(old.map((l) => l.c), next.map((l) => l.c));
    const alike = both.length * 2 >= Math.max(old.length, next.length);
    const same = alike ? both : [];
    const gone: Keyframe[] = [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: alike ? 'none' : 'translateY(-9px)' }];
    const come: Keyframe[] = [{ opacity: 0, transform: alike ? 'none' : 'translateY(9px)' }, { opacity: 1, transform: 'none' }];
    const runs = [
      ...same.map(([i, j]) => put(next[j], [{ transform: `translate(${(old[i].x - next[j].x) / k}px, ${(old[i].y - next[j].y) / k}px)` }, { transform: 'none' }], { duration: LONG, easing: EASE })),
      ...old.filter((_, i) => !same.some(([a]) => a === i)).map((l) => put(l, gone, alike ? { duration: LONG / 4, easing: 'linear' } : { duration: LONG * 0.4, easing: 'ease-out' })),
      ...next.filter((_, j) => !same.some(([, b]) => b === j)).map((l) => put(l, come, alike ? { duration: LONG / 2, delay: LONG / 4, easing: 'linear' } : { duration: LONG * 0.85, delay: LONG * 0.15, easing: EASE })),
    ];
    el.parentElement?.querySelector('.sw-over')?.remove();
    if (el.parentElement && getComputedStyle(el.parentElement).position === 'static') el.parentElement.style.position = 'relative'; // what they are placed from
    el.after(over); // beside the words, which stay what a screen reader and a test find
    over.style.left = el.offsetLeft + 'px';
    over.style.top = el.offsetTop + 'px';
    el.classList.add('is-swap');
    runs.forEach(([s, f, h]) => s.animate(f, { ...h, fill: 'both' }));
    const end = () => {
      window.clearTimeout(t);
      over.remove();
      el.classList.remove('is-swap');
    };
    const t = window.setTimeout(end, LONG);
    return end;
  }, [children]);
  return (
    <span className="sw" ref={ref}>
      {children}
    </span>
  );
}
