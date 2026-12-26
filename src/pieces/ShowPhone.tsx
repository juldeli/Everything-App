// The one iPhone over the build's questions, with their app on it (26 December 2026). Julian on the row of pictures before it: "it looks confusing
// because it looks like youre choosing between the screens, its not clear that thats just a preview". So there is one, it is drawn as a phone, and it
// never moves: only what is on its screen changes, by one plain dissolve. Its foot is under the tray (AskPics.tsx), so there is no bar of
// buttons in sight and nothing on it looks as if it could be pressed.
//
// On it is the real page, in a sealed frame that can keep and send nothing (peekDoc), and lib/show-run.js in it does what it is told here. A page
// that is not in our kit is dressed before it is loaded instead, and the new one comes in over the one that is there.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import RUN from '../lib/show-run.js?raw';
import { type AppFont, fontCss } from '../lib/fonts';
import { peekDoc } from '../lib/make';
import { cx } from '../lib/util';

export type Wear = { set: Record<string, string | null>; css: string; off: string[]; name: string };
/** Where to be. `n` is new for each: the same place asked for twice is gone to twice. */
export type Go = { n: number; go: 'part' | 'next' | 'top'; id?: string };

const ATTRS = ['data-seed', 'data-mood', 'data-corners', 'data-pin', 'data-pin-dark'];
/** What a dressed page says of itself on its <html>, to be put on the page that stands. */
export function wears(html: string, font: AppFont | null, off: string[], name: string): Wear {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  const set = Object.fromEntries(ATTRS.map((a) => [a, new RegExp(`\\s${a}=(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined) ?? null]));
  return { set, css: font ? fontCss(font) : '', off, name };
}
/** A page of ours or in our kit, ready to be told what to wear. */
export const showDoc = (html: string): string => peekDoc(html, {}, undefined, null, null, null, { head: '<script>' + RUN + '</' + 'script>' });

const WIDE = 390; // the page is laid out as on a phone and shrunk
/** Of the phone, from its top, at the most: the rest is under the tray (the room it stands in, askpics.css). */
const SIGHT = 0.6;

export function ShowPhone({ doc, wear, go, bg, onUp }: { /** The page, with show-run.js in it when `wear` is given. */ doc: string; wear: Wear | null; go: Go | null; bg: string; onUp: () => void }) {
  const box = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  // The page that stands, and the one that is on its way in over it.
  const [pages, setPages] = useState<{ key: number; doc: string; up: boolean }[]>([{ key: 0, doc, up: false }]);
  const els = useRef(new Map<number, HTMLIFrameElement>());
  const now = useRef({ wear, go, onUp });
  now.current = { wear, go, onUp };
  useEffect(() => {
    setPages((l) => (l[l.length - 1].doc === doc ? l : [...l.filter((p) => p.up).slice(-1), { key: l[l.length - 1].key + 1, doc, up: false }]));
  }, [doc]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setSize((o) => (o && Math.abs(o.w - el.clientWidth) < 0.5 && Math.abs(o.h - el.clientHeight) < 0.5 ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stand = (key: number) => {
    now.current.onUp();
    setPages((l) => (l.some((p) => p.key === key && !p.up) ? l.map((p) => (p.key === key ? { ...p, up: true } : p)) : l));
  };
  const post = (key: number, to?: Go | null) => els.current.get(key)?.contentWindow?.postMessage({ aqs: 1, wear: now.current.wear, k: to?.n || 0, go: to?.go, id: to?.id, part: SIGHT }, '*');
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { aqs?: number; stands?: number; worn?: number } | null;
      if (!d || d.aqs !== 1) return;
      for (const [key, f] of els.current) {
        if (f.contentWindow !== e.source) continue;
        if (d.stands) post(key, now.current.go?.go === 'next' ? null : now.current.go);
        else if (d.worn !== undefined) stand(key);
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  const dress = JSON.stringify(wear);
  const last = pages[pages.length - 1];
  const gone = useRef(0);
  useEffect(() => {
    if (!wear || !last.up) return;
    const to = go && go.n !== gone.current ? go : null;
    if (to) gone.current = to.n;
    post(last.key, to);
  }, [dress, go?.n, last.up]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = (size?.w || 0) / WIDE;
  return (
    <div className="aq-phone" data-phone data-up={pages.some((p) => p.up) ? 1 : 0} aria-hidden="true">
      <span ref={box} className="aq-screen" style={{ background: bg }}>
        {size &&
          pages.map((p) => (
            <iframe
              key={p.key}
              ref={(el) => void (el ? els.current.set(p.key, el) : els.current.delete(p.key))}
              className={cx(p.up && 'is-up', p.key === 0 && 'is-first') || undefined}
              title=""
              tabIndex={-1}
              sandbox="allow-scripts"
              srcDoc={p.doc}
              onLoad={wear ? undefined : () => stand(p.key)}
              onTransitionEnd={() => p.up && setPages((l) => (l.length > 1 && l[l.length - 1].key === p.key ? [l[l.length - 1]] : l))}
              style={{ width: WIDE, height: Math.round(size.h / k), transform: `scale(${k})` }}
            />
          ))}
      </span>
      <i className="aq-isl" />
    </div>
  );
}
