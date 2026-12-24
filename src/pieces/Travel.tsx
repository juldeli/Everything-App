// Their app, moving through itself while the questions are asked (?qs=3, 24 December 2026; claude/Build process answer 23 Dec, in the project).
// Julian on the still picture: "I don't like how it's stuck on the same screen... I'd really like for there to be some like motion animations
// of it going through the app and showing all the different parts and all the changes."
//
// The model is Strava's own film on the App Store (384,035 ratings in the US, watched 24 December): the app stands as one card with its tab bar at the
// foot, a list scrolls, the next screen's blocks rise one after another. Here it is the real page, alive in a sealed frame that can keep and
// send nothing, and lib/travel-run.js presses its tabs. A look, a colour, a font, a name or a part goes on the page that stands: nothing is
// loaded twice, so nothing blinks. Only a new page (the designed one has come) is loaded, unseen, over the one that is there, and faded in.
//
// One of our own apps is its real page with example entries. Until the AI has designed theirs, it is `sampleApp`: rows and cards of our own kit
// for exactly what they have asked for, and nothing the finished app will not have.
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import RUN from '../lib/travel-run.js?raw';
import { fontCss, type AppFont } from '../lib/fonts';
import { type Look, peekDoc } from '../lib/make';
import { SNAPPY_CSS } from '../lib/spring';
import { cx } from '../lib/util';
import { glyphText } from './choice';

export type Wear = { set: Record<string, string | null>; css: string; off: string[]; name: string };
/** Where to go next. `n` is new for each: the same place asked for twice is gone to twice. */
export type Go = { n: number; go: 'part' | 'next' | 'sweep' | 'top'; id?: string; fresh?: boolean; many?: number };

const ATTRS = ['data-seed', 'data-mood', 'data-corners', 'data-pin', 'data-pin-dark'];
/** What a dressed page says of itself on its <html>, to be put on the page that stands. */
export function wears(html: string, font: AppFont | null, off: string[], name: string): Wear {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  const set = Object.fromEntries(ATTRS.map((a) => [a, new RegExp(`\\s${a}=(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined) ?? null]));
  return { set, css: font ? fontCss(font) : '', off, name };
}

/** The page as it travels. Its movement is on: it is a live app, not a still picture. */
export const travelDoc = (html: string): string => peekDoc(html, {}, undefined, null, null, null, { moving: true, head: '<script>' + RUN.replace('__MOVE__', SNAPPY_CSS) + '</' + 'script>' });

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c);
/** Everything they could be asked about, drawn with the kit: each answer is a row with its picture and the example that stood under it, and a
 *  card of its own that the row opens. All of it is in the page; `off` says which are not (yet) theirs. */
export function sampleApp(name: string, look: Look, opts: { id: string; label: string; eg: string; icon: string }[], icon = 'sparkle'): string {
  const row = (o: (typeof opts)[number]) =>
    `<button class="ui-row" type="button" data-f="${o.id}" data-open="s-${o.id}" onclick="UI.push('s-${o.id}')"><span class="sm-i">${glyphText(o.icon)}</span><span class="ui-row-main"><span class="ui-row-title">${esc(o.label)}</span>${o.eg ? `<span class="ui-row-sub">${esc(o.eg)}</span>` : ''}</span></button>`;
  const card = (o: (typeof opts)[number]) =>
    `<section class="ui-screen" id="s-${o.id}" hidden><div class="ui-scroll"><h1 class="ui-largetitle">${esc(o.label)}</h1><div class="sm-big">${glyphText(o.icon)}</div>${o.eg ? `<div class="ui-list">${o.eg.split(/[,;]\s+/).slice(0, 3).map((x) => `<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">${esc(x.charAt(0).toUpperCase() + x.slice(1))}</span></span></div>`).join('')}</div>` : ''}</div></section>`;
  return `<!doctype html><html lang="en-GB" data-kit="1" data-seed="${look.acc}"><head><meta charset="utf-8"><title>${esc(name)}</title><script type="application/json" id="ui-features">${JSON.stringify(opts.map((o) => ({ id: o.id, label: o.label, say: '' }))).replace(/</g, '\\u003c')}</script><!--KIT--><style>.sm-hero{margin:0 var(--side,16px) 16px;padding:26px 20px;border-radius:var(--r-lg,24px);background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;height:144px;box-sizing:border-box;transition:height .52s cubic-bezier(.32,.72,0,1)}[data-none] .sm-hero{height:calc(100vh - 100px)}@media(prefers-reduced-motion:reduce){.sm-hero{transition:none}}.sm-hero svg{width:92px;height:92px}.sm-i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-i svg{width:26px;height:26px}.sm-big{margin:0 var(--side,16px) 16px;height:150px;border-radius:var(--r-lg,24px);display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-big svg{width:86px;height:86px}.ui-list .ui-row{width:100%;text-align:left}.ui-largetitle{padding:14px var(--side,16px) 12px}.ui-list{margin:0 var(--side,16px)}</style></head><body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><h1 class="ui-largetitle">${esc(name)}</h1><div class="sm-hero">${glyphText(icon)}</div><div class="ui-list">${opts.map(row).join('')}</div></div></section>${opts.map(card).join('')}</div></body></html>`;
}

type Frame = { key: number; doc: string };
let made = 0;
export function Travel({ page, wear, go, first, onSeen, style, children }: { /** The whole page, as travelDoc makes it. */ page: string; wear: Wear; go: Go | null; first?: ReactNode; onSeen?: (seen: boolean) => void; style?: CSSProperties; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [up, setUp] = useState(0); // the one that stands
  const els = useRef(new Map<number, HTMLIFrameElement>());
  const now = useRef({ wear, go, up, onSeen });
  now.current = { wear, go, up, onSeen };
  const wide = typeof innerWidth === 'number' ? Math.min(innerWidth, 430) : 402;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setSize((o) => (o && Math.abs(o.w - el.clientWidth) < 1 && Math.abs(o.h - el.clientHeight) < 1 ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (page) setFrames((was) => (was[was.length - 1]?.doc === page ? was : [...was.filter((f) => f.key === now.current.up), { key: ++made, doc: page }]));
  }, [page]);
  const post = (key: number, what: Record<string, unknown>) => els.current.get(key)?.contentWindow?.postMessage({ aqt: 1, ...what }, '*');
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { aqt?: number; ready?: number; stands?: number; seen?: boolean; done?: number; been?: string[]; at?: string } | null;
      if (!d || d.aqt !== 1) return;
      for (const [key, f] of els.current) {
        if (f.contentWindow !== e.source) continue;
        if (d.ready) post(key, { wear: now.current.wear });
        else if (d.stands) {
          setUp((was) => Math.max(was, key));
          window.setTimeout(() => setFrames((l) => l.filter((x) => x.key >= key)), 260);
        } else if (d.done !== undefined && now.current.go?.n === d.done) now.current.onSeen?.(d.seen !== false);
        if (d.at !== undefined && box.current) (box.current.dataset.at = d.at), (box.current.dataset.been = (d.been || []).join(' ')); // for the tests
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  // What it wears, and where it goes, in one message: the change is seen where it belongs.
  const said = useRef('');
  const gone = useRef(0);
  const dress = useMemo(() => JSON.stringify(wear), [wear]);
  useEffect(() => {
    if (!up) return;
    const what: Record<string, unknown> = {};
    if (said.current !== up + dress) what.wear = wear;
    if (go && go.n !== gone.current) Object.assign(what, go);
    said.current = up + dress;
    gone.current = go?.n || 0;
    if (Object.keys(what).length) post(up, what);
  }, [dress, go?.n, up]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = size ? size.w / wide : 1;
  return (
    <div ref={box} className="aq-app is-travel" aria-hidden="true">
      <div className="aq-app-in" style={style}>
        {!up && first}
        {size &&
          frames.map((f) => (
            <iframe
              key={f.key}
              ref={(el) => void (el ? els.current.set(f.key, el) : els.current.delete(f.key))}
              title=""
              tabIndex={-1}
              className={cx('aq-page', f.key <= up && 'is-up')}
              sandbox="allow-scripts"
              srcDoc={f.doc}
              style={{ width: wide, height: Math.round(size.h / k), transform: `scale(${k})` }}
            />
          ))}
        {children}
      </div>
    </div>
  );
}
