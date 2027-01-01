// An app seen as it is: the top half of a phone with its real first screen in it (1 January 2027). For a card whose app has no picture of its own (one made from
// somebody's words): until now a bare letter stood there, or whatever stood out on its page by itself (Julian's recording: "Why is the bedtime game at B? Why is
// it not normal?"). The screen is the very page it grows into, so it opens out of this phone as it does in the look everybody starts with (Stage in Lib2.tsx).
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { drawn, useKept } from '../lib/plans';
import { PEEK_TOP, type Still, markOf, moveMark, room, useStill } from '../lib/still';
import { useStore } from '../lib/store';
import type { Tool } from '../recipe/types';
import { StillFrame } from './Still';

/** The picture it moves with: one that can be locked has one too (moveMark in lib/still.ts). */
export function useMoving(tool: Tool): Still | null {
  const html = drawn(useKept(tool.id));
  const font = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  return useStill(tool.id, useMemo(() => moveMark(html, font, accent), [html, font, accent]));
}

/** The picture a card may show in a phone: none for an app that can be locked, whose own things never stand on a card in these looks (markOf in lib/still.ts). */
export function useFace(tool: Tool): Still | null {
  const html = drawn(useKept(tool.id));
  const moving = useMoving(tool);
  return useMemo(() => (markOf(html, null, null) ? moving : null), [html, moving]);
}

export function PhoneTop({ still, wait, onUp }: { still: Still; wait?: boolean; onUp?: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  const { w: W, h } = room();
  const wide = Math.min(W, 430); // as onCard in Home.tsx: an iPad's page would be too small to make out
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.offsetWidth && setW(el.offsetWidth);
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <span className="pt" data-phone>
      <span className="pt-screen" ref={ref} style={{ background: still.tint || undefined }}>
        {w > 0 && <StillFrame key={still.strip.length + (still.sig || '')} page={still.strip} wait={wait} onUp={onUp} className="pt-page" style={{ width: wide, height: h, transform: `scale(${w / wide}) translateY(${Math.max(PEEK_TOP, still.over || 0)}px)` }} />}
      </span>
    </span>
  );
}
