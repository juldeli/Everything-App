// The covers of somebody's apps in the new You (screens/You2.tsx, 23 December 2026): the same pictures the library on trial has, and never a piece
// cut out of a page.
//   Cover      our own drawing of the app's kind (public/posters), tall as a book. An app of no kind of ours has its mark on its own colour
//   BestThing  the app's own best thing, whole and sharp, on its own colour (lib/cuts.ts), as it was the last time the library drew it. With none,
//              or for an app that can be locked, our drawing of its kind; never an empty box
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { type Cut, CUT, CUT_S } from '../lib/cuts';
import { paint } from '../lib/deep';
import { drawn, useKept } from '../lib/plans';
import { isModel } from '../lib/models';
import { markOf, useStill } from '../lib/still';
import { useStore } from '../lib/store';
import { modelIdOf } from '../lib/tour';
import type { Tool } from '../recipe/types';
import { useLook } from '../screens/Home';
import { PhoneTop, useFace } from './PhoneTop';
import { StillFrame } from './Still';
import { posterOf } from '../lib/units';

export type { Cut };
/** Which of our kinds an app is, or ''. */
export function useKind(tool: Tool): string {
  const html = drawn(useKept(tool.id));
  return useMemo(() => {
    const id = modelIdOf(html) || '';
    return isModel(id) ? id : '';
  }, [html]);
}

export function Cover({ tool }: { tool: Tool }) {
  const look = useLook(tool);
  const kind = useKind(tool);
  const still = useFace(tool);
  const [a, , c] = useMemo(() => paint(look.bg || '#ffffff', [look.acc || '#5856d6']).field, [look.bg, look.acc]);
  return (
    <span className="y2-cover" style={{ background: `linear-gradient(160deg, ${a}, ${c})` }} aria-hidden="true">
      {kind ? <img src={posterOf(kind)} alt="" draggable={false} /> : still && look.app ? <PhoneTop still={still} /> : <b style={{ fontFamily: look.face }}>{look.mark}</b>}
    </span>
  );
}

/** The app's best thing. `small`: laid out for a small place. */
export function useBest(tool: Tool) {
  const html = drawn(useKept(tool.id));
  const font = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const mark = useMemo(() => markOf(html, font, accent), [html, font, accent]);
  const still = useStill(tool.id, mark);
  return { pic: still?.pic || '', bg: still?.pic ? still.bg || '' : '' };
}
export function BestThing({ tool, small }: { tool: Tool; small?: boolean }) {
  const { pic, bg } = useBest(tool);
  const size = small ? CUT_S : CUT;
  const box = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setW(el.offsetWidth);
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <span className="y2-best" ref={box} style={bg ? { background: bg } : undefined} aria-hidden="true">
      {pic ? w > 0 && <StillFrame key={pic.length} page={pic} wait className="y2-still" style={{ width: size.w, height: size.h, transform: `scale(${w / size.w})` }} /> : <Cover tool={tool} />}
    </span>
  );
}
