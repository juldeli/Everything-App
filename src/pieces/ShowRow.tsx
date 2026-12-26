// Their app as a row of finished pictures of its screens, while the questions are asked and while it is made (26 December 2026). Julian on the
// one before it, which went through the app by itself: "it looks like the preview is literally clicking stuff in the app as if theyre a user, as if
// you screen recorded yourself". So these are pictures of the app, never the app in use: no bar, no button, no arrow, and nothing opens.
//
// The model is the App Store's own page of an app, the row of screenshots under its name (Cal AI and MyFitnessPal, measured on a phone's width, 26
// December: two whole pictures and the edge of the next, 10 apart, corners of 16, a hairline round each). It moves as that row does under a
// finger, by the phone's own spring (lib/spring.ts), and once for each question: to the picture the question is about. A look, a colour or a
// letter changes every picture at once, where they stand.
//
// Each picture is the real page in a sealed frame that can keep and send nothing (peekDoc), stood still on one of its screens by
// lib/show-run.js. Until the AI has written theirs it is `sampleApp`: rows and cards of our own kit for exactly what they have asked for.
import { animate, useMotionValue, motion } from 'motion/react';
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import RUN from '../lib/show-run.js?raw';
import { fontCss, type AppFont } from '../lib/fonts';
import { type Look, peekDoc } from '../lib/make';
import { PUSH, SNAPPY_CSS } from '../lib/spring';
import { cx } from '../lib/util';
import { glyphText } from './choice';

export type Wear = { set: Record<string, string | null>; css: string; off: string[]; name: string };
/** Where to go. `n` is new for each: the same place asked for twice is gone to twice. */
export type Go = { n: number; go: 'part' | 'next' | 'top'; id?: string };

const ATTRS = ['data-seed', 'data-mood', 'data-corners', 'data-pin', 'data-pin-dark'];
/** What a dressed page says of itself on its <html>, to be put on the page that stands. */
export function wears(html: string, font: AppFont | null, off: string[], name: string): Wear {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  const set = Object.fromEntries(ATTRS.map((a) => [a, new RegExp(`\\s${a}=(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined) ?? null]));
  return { set, css: font ? fontCss(font) : '', off, name };
}

const MOST = 3;
/** How many pictures a page will make, before it has been opened: one for each of its tabs, settings left out. A page with none says so itself. */
const tabsIn = (html: string): number => (/<html\b[^>]*\sdata-one\b/i.test(html) ? 1 : 0) || Math.min(MOST, new Set([...html.matchAll(/\bdata-tab="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^(set|settings|more|you|me|profile)$/i.test(x))).size) || 2; // most apps of one screen fill two pictures; one that does not says so
const picture = (html: string, n: number): string => peekDoc(html, {}, undefined, null, null, null, { head: '<script>' + RUN.replace('__N__', String(n)).replace('__MOVE__', SNAPPY_CSS) + '</' + 'script>' });

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c);
/** Everything they could be asked about, drawn with the kit: each answer is a row with its picture and the example that stood under it, and a
 *  card of its own that the row opens. All of it is in the page; `off` says which are not (yet) theirs. */
export function sampleApp(name: string, look: Look, opts: { id: string; label: string; eg: string; icon: string }[], icon = 'star'): string {
  const cap = (x: string) => esc(x.charAt(0).toUpperCase() + x.slice(1));
  const row = (o: (typeof opts)[number]) =>
    `<div class="ui-row" data-f="${o.id}"><span class="sm-i">${glyphText(o.icon)}</span><span class="ui-row-main"><span class="ui-row-title">${cap(o.label)}</span>${o.eg ? `<span class="ui-row-sub">${cap(o.eg)}</span>` : ''}</span></div>`;
  const css =
    // Its icon with its name beside it, as an app's own page in the App Store begins; alone on the screen, as an iPhone opens an app, until something is asked for.
    '.sm-top{display:flex;align-items:center;gap:16px;padding:24px var(--side,16px) 20px}.sm-hero{flex:none;width:88px;height:88px;border-radius:22.4%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center}.sm-hero svg{width:52px;height:52px}.sm-top .ui-largetitle{padding:0;font-size:30px;line-height:36px;text-wrap:balance}' +
    '[data-none] .sm-top{height:calc(100vh - 20px);flex-direction:column;justify-content:center;text-align:center;gap:20px;padding-bottom:40px}[data-none] .sm-hero{width:128px;height:128px}[data-none] .sm-hero svg{width:76px;height:76px}' +
    '.sm-i{flex:none;width:52px;height:52px;border-radius:15px;display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-i svg{width:30px;height:30px}' +
    '.ui-list .ui-row{min-height:78px}.ui-row-title{font-size:19px;white-space:normal}.ui-row-sub{font-size:16px;white-space:normal}.ui-list{margin:0 var(--side,16px)}[data-none] .ui-list{display:none}';
  return `<!doctype html><html lang="en-GB" data-kit="1" data-one data-seed="${look.acc}"><head><meta charset="utf-8"><title>${esc(name)}</title><script type="application/json" id="ui-features">${JSON.stringify(opts.map((o) => ({ id: o.id, label: o.label, say: '' }))).replace(/</g, '\\u003c')}</script><!--KIT--><style>${css}</style></head><body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><div class="sm-top"><div class="sm-hero">${glyphText(icon)}</div><h1 class="ui-largetitle">${esc(name)}</h1></div><div class="ui-list">${opts.map(row).join('')}</div></div></section></div></body></html>`;
}

const GAP = 10;
const EDGE = 30; // at least so much of the next picture is in sight, or nobody would know that there is one
const narrow = (w: number, h: number): number => {
  const wide = Math.min(w * 0.62, Math.max(148, h * 0.5));
  const room = w - SIDE, fits = Math.floor(room / (wide + GAP)), left = room - fits * (wide + GAP);
  const whole = left < EDGE ? fits : left > wide - EDGE ? fits + 1 : 0; // the last one would end at the screen's own edge
  return Math.round(whole ? (room - EDGE) / whole - GAP : wide);
};
const SIDE = 16; // as wide as the screen's own margin, at both ends
const PHONE = 390;
export function ShowRow({ html, wear, go, first, onSeen, style, children }: { /** The whole page, with nothing of ours in it yet. */ html: string; wear: Wear; go: Go | null; first?: ReactNode; onSeen?: (seen: boolean) => void; style?: CSSProperties; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [of, setOf] = useState(() => tabsIn(html));
  const [up, setUp] = useState<number[]>([]); // the pictures that stand
  const [at, setAt] = useState(0);
  const has = useRef<Record<number, string[]>>({}); // which of their parts are in which picture
  const els = useRef(new Map<number, HTMLIFrameElement>());
  const now = useRef({ wear, go, onSeen });
  now.current = { wear, go, onSeen };
  const docs = useMemo(() => Array.from({ length: MOST }, (_, n) => picture(html, n)), [html]);
  // A new page (the AI has designed theirs): its pictures come in over the ones that are there.
  const shown = useRef(html);
  useEffect(() => {
    if (shown.current === html) return;
    shown.current = html;
    has.current = {};
    setOf(tabsIn(html));
    setUp([]);
  }, [html]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setSize((o) => (o && Math.abs(o.w - el.clientWidth) < 1 && Math.abs(o.h - el.clientHeight) < 1 ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const post = (n: number, what: Record<string, unknown>) => els.current.get(n)?.contentWindow?.postMessage({ aqs: 1, ...what }, '*');
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { aqs?: number; n?: number; stands?: number; of?: number; parts?: string[]; worn?: number; seen?: boolean } | null;
      if (!d || d.aqs !== 1) return;
      for (const [n, f] of els.current) {
        if (f.contentWindow !== e.source) continue;
        if (d.stands) {
          has.current[n] = d.parts || [];
          const all = Math.max(1, Math.min(MOST, d.of || 1));
          if (n === 0) setOf(all);
          else if (n >= all) setOf(Math.min(n, all)); // its own size showed one fewer
          post(n, { wear: now.current.wear, k: 0 });
        } else if (d.worn !== undefined) {
          setUp((l) => (l.includes(n) ? l : [...l, n]));
          if (d.worn && d.worn === now.current.go?.n) now.current.onSeen?.(!!d.seen);
        }
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  // What it wears goes on every picture in one message, and a part of theirs on the picture that has it.
  const dress = useMemo(() => JSON.stringify(wear), [wear]);
  const gone = useRef(0);
  const said = useRef(dress);
  useEffect(() => {
    if (!up.length) return;
    const to = go && go.n !== gone.current ? go : null;
    let part = -1;
    if (to) {
      gone.current = to.n;
      if (to.go === 'part') part = Object.keys(has.current).map(Number).filter((n) => n < of && has.current[n].includes(String(to.id))).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0] ?? -1;
      if (to.go === 'part' && part < 0) now.current.onSeen?.(false);
      const next = to.go === 'top' ? 0 : to.go === 'next' ? (at + 1) % of : part >= 0 ? part : at;
      if (next !== at) setAt(next);
    }
    if (said.current !== dress || part >= 0) for (const n of els.current.keys()) post(n, { wear, k: n === part ? to?.n : 0, part: n === part ? to?.id : undefined });
    said.current = dress;
  }, [dress, go?.n, up.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // As tall as its room and as narrow as a phone's screen, so that the edge of the next is in sight. An app of one screen has the room to itself.
  const wide = !size ? 0 : of < 2 ? size.w : narrow(size.w, size.h);
  const long = wide * of + GAP * (of - 1);
  const place = !size ? 0 : of < 2 ? 0 : long <= size.w - 2 * SIDE ? (size.w - long) / 2 : Math.max(size.w - long - SIDE, Math.min(SIDE, (size.w - wide) / 2 - at * (wide + GAP)));
  const x = useMotionValue(0);
  const put = useRef(false);
  useLayoutEffect(() => {
    if (!size) return;
    if (!put.current || matchMedia('(prefers-reduced-motion: reduce)').matches) x.set(place);
    else animate(x, place, PUSH);
    put.current = up.length > 0;
  }, [place, !!size]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = wide / PHONE;
  return (
    <div ref={box} className={cx('aq-app is-row', of < 2 && 'is-one')} data-at={at} data-of={of} data-up={up.length} aria-hidden="true">
      {!up.includes(0) && first && <div className="aq-app-in" style={style}>{first}</div>}
      {size && (
        <motion.div className="sr-row" style={{ x, gap: GAP }}>
          {docs.slice(0, up.includes(0) ? of : 1).map((doc, n) => (
            <div key={n} className={cx('sr-pic', up.includes(n) && 'is-up')} style={{ ...style, width: wide, height: size.h }}>
              <iframe
                ref={(el) => void (el ? els.current.set(n, el) : els.current.delete(n))}
                title=""
                tabIndex={-1}
                sandbox="allow-scripts"
                srcDoc={doc}
                style={{ width: PHONE, height: Math.round(size.h / k), transform: `scale(${k})` }}
              />
            </div>
          ))}
        </motion.div>
      )}
      {children}
    </div>
  );
}
