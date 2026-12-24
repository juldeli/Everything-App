// Their app as a flat picture, the biggest thing on the screen (23 December 2026; the questions with ?qs=1|2 and Customise with ?cust=1).
// It is the app's own page, as wide as the phone and a little shorter, so what is at its foot is seen as well: a part that goes in shows
// where it really is. A change is a new page: it is loaded unseen on top of the one that is there and faded in once it stands, so nothing
// ever goes blank in between.
import { animate } from 'motion/react';
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PUSH, SNAPPY_CSS } from '../lib/spring';
import { cx } from '../lib/util';

/** What of the page is shown, in its own points: from, to, and the colour it stands on. */
type View = { from: number; to: number; bg: string };
export type Lit = { id: string; hide: string } | null;

// In the page, once it stands (it only looks, and only shows; nothing is sent but where things are). `LIT` is written in as the page is put up:
//   the part that has just gone in, if any: where it is, brought into view, and it arrives there on the phone's own spring. A part that is a
//   tab of its own is opened;
//   with `hue`: its colour is changed and put back at once, and what changed says where the colour is. Where nothing does, its tab bar takes it, and
//   stands right under the stretch that is shown;
//   with `focus` (the questions): the app without what floats over it (its tab bar, its round +), and which stretch of it can be shown whole:
//   from the top, or round the part, ending only where nothing is cut through. A row that is swiped shows only what fits in it whole.
const MARK = '/*aq-lit*/null';
export const TELL = '<script>' + String.raw`addEventListener("load",function(){setTimeout(function(){var L=/*aq-lit*/null||{},R=null,F=null,BG="",W=innerWidth,H=innerHeight,E=null;try{var all=function(s){try{return [].slice.call(document.querySelectorAll(s))}catch(x){return []}};var box=function(e){return e.getBoundingClientRect()};if(L.focus){var tab=null;if(L.id)all('[data-f~="'+L.id+'"]'+(L.hide?","+L.hide:"")).forEach(function(e){if(!tab&&e.closest(".ui-tabbar"))tab=e});if(tab){tab.click();R=1}var st=document.createElement("style");st.textContent=".ui-tabbar,.ui-tabadd,.ui-fab{display:none!important}";document.head.appendChild(st);all("body *").forEach(function(e){var p=getComputedStyle(e).position;if(p==="fixed"||p==="sticky"){var b=box(e);if(b.top>H/2&&b.height<H*.4)e.style.setProperty("visibility","hidden","important")}});all("body *").forEach(function(e){if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX)){var r=box(e).right;[].forEach.call(e.children,function(c){if(box(c).right>Math.min(r,W)-6)c.style.setProperty("visibility","hidden","important")})}});}if(L.id&&!R){var at=function(e){var b=box(e);if(b.width<12||b.height<12)return null;var x=b.left+b.width/2,y=b.top+Math.min(b.height/2,30);if(x<0||x>W||y<4||y>H-4)return null;var t=document.elementFromPoint(x,y);return t&&(e.contains(t)||t.contains(e))?b:null};var q=all('[data-f~="'+L.id+'"]'+(L.hide?","+L.hide:""));for(var i=0;i<q.length&&!E;i++){var e=q[i],b=at(e);if(!b&&e.offsetHeight>11&&!e.closest(".ui-sheet,[role=dialog]")){e.scrollIntoView({block:"center"});b=at(e)}if(b){E=e;R=1}}}if(L.focus){var iv=[],au=function(c){var m=/rgba?\(([^)]+)\)/.exec(c),p=m?m[1].split(/[ ,\/]+/):[];return m?(p.length>3?+p[3]:1):0};all("body *").forEach(function(e){if(/^(SCRIPT|STYLE|OPTION)$/.test(e.tagName)||e.ownerSVGElement||e.closest(".ui-sheet,[role=dialog]"))return;var s=getComputedStyle(e);if(s.visibility==="hidden"||+s.opacity<.05)return;var b=box(e);if(b.height<2||b.width<2||b.right<0||b.left>W||b.bottom<0||b.top>H*1.6)return;var txt=[].some.call(e.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim()});var paint=txt||/^(svg|IMG|CANVAS|INPUT|TEXTAREA|BUTTON)$/i.test(e.tagName)||(b.height<H*.6&&(au(s.backgroundColor)>.05||s.backgroundImage!=="none"||s.boxShadow!=="none"||parseFloat(s.borderTopWidth)>.4));if(paint&&b.height<H*.75)iv.push([b.top-4,b.bottom+6])});var ok=function(y){return y<=0||iv.every(function(v){return y<=v[0]||y>=v[1]})};var ys=[0].concat(iv.map(function(v){return Math.ceil(v[1])})).filter(ok).sort(function(a,b){return a-b}),A=L.av||H,s=0,t=0;var last=function(m){return ys.filter(function(y){return y<=m}).pop()||0},next=function(m){return ys.filter(function(y){return y>=m})[0]||0};var hue=0;if(L.hue){var D=document.documentElement,no=document.createElement("style");no.textContent="*,*::before,*::after{transition:none!important}";document.head.appendChild(no);var el=all("body *").filter(function(e){var b=box(e);return b.width>3&&b.height>3&&b.top<H*1.6&&b.right>0&&b.left<W&&!e.closest(".ui-sheet,[role=dialog],defs,.ui-tabbar,.ui-tabadd,.ui-fab")});var look=function(){return el.map(function(e){var c=getComputedStyle(e);return[c.backgroundColor,c.backgroundImage,e.ownerSVGElement||e.tagName==="svg"||[].some.call(e.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim()})?[c.color,c.fill,c.stroke].join():""].join()})};var had=["--accent","--accent-soft"].map(function(k){return[k,D.style.getPropertyValue(k),D.style.getPropertyPriority(k)]}),was=look();had.forEach(function(k){D.style.setProperty(k[0],"#13579b","important")});var now=look();had.forEach(function(k){D.style.removeProperty(k[0]);if(k[1])D.style.setProperty(k[0],k[1],k[2])});no.remove();var top=0;ys.forEach(function(y){var z=last(y+A);if(z-y<A*.5)return;var n=0;el.forEach(function(e,i){if(was[i]===now[i])return;var b=box(e);if(b.top>=y-1&&b.bottom<=z+1)n+=Math.min(6000,b.width*b.height)});if(n>top*1.15){top=n;s=y;t=z;hue=1}});if(!hue){st.remove();var bar=all(".ui-tabbar").filter(function(e){return box(e).height>20})[0]||all(".ui-tabadd,.ui-fab").filter(function(e){return box(e).height>20})[0];if(bar){var h=box(bar).height,cut=last(A-h-28);if(cut<A*.45)cut=last(A*1.5-h-28);if(cut>A*.3){all("body *").forEach(function(e){if(box(e).top>=cut-1&&!e.contains(bar)&&!bar.contains(e)&&!e.closest(".ui-tabadd,.ui-fab"))e.style.setProperty("visibility","hidden","important")});bar.style.setProperty("transition","none","important");var up=cut+10-box(bar).top;all(".ui-tabbar,.ui-tabadd,.ui-fab").forEach(function(e){if(e===bar||!bar.contains(e))e.style.setProperty("translate","0 "+up+"px","important")});s=0;t=cut+10+h+18;hue=1}}}}if(hue){}else if(E){var b=box(E),need=next(b.bottom)||Math.min(H,b.bottom+8);if(need>A){t=need;s=ys.filter(function(y){return y>=need-A&&y<=b.top})[0];if(s===undefined)s=Math.max(0,need-A)}else t=Math.max(need,last(A))}else{t=last(A);if(t<A*.55){var n=next(A);t=n&&n<A*1.3?n:A}}F=[s>0?s:0,t];var u=document.elementsFromPoint(2,Math.max(s+2,t-3));var of=function(l){for(var j=0;j<l.length;j++){var c=getComputedStyle(l[j]).backgroundColor;if(au(c)>.98)return c}return ""};BG=of(u);if(s===0&&of(document.elementsFromPoint(2,2))===BG&&ys.length>2){var hi=Math.min.apply(0,iv.map(function(v){return v[0]}).filter(function(y){return y>=0}));F=[Math.max(.5,Math.min(hi-6,t-61)),t]}}if(E&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var set=function(k,v){E.style.setProperty(k,v,"important")};set("opacity","0");set("transform","scale(.8)");setTimeout(function(){set("transition","transform "+L.move+",opacity 200ms ease-in-out");set("opacity","1");set("transform","none")},240)}}catch(x){}parent.postMessage({aq:1,r:R,f:F,bg:BG},"*")},50)});` + '</' + 'script>';

type Shot = { key: string; page: string; focus: boolean | 'hue'; doc: string; h: number; still: boolean };
let n = 0;
const TALL = 846; // the page is laid out as tall as a phone's, and the best of it shown; one that stands on a single colour is in the middle of its room, with even air round it

export function AppPic({
  page,
  still = false,
  lit = null,
  edge = false,
  dim = false,
  onStand,
  first,
  focus = false,
  className,
  style,
  children,
}: {
  /** The page to show ('' for none yet). */
  page: string;
  /** Without its script (a page that is still being written). */
  still?: boolean;
  /** The part that has just gone in: whether it is to be seen is told to `onStand`. */
  lit?: Lit;
  /** Edge to edge: laid out as wide as it is drawn. */
  edge?: boolean;
  dim?: boolean;
  onStand?: (seen: boolean) => void;
  /** One clean picture of it, whole: without its tab bar, and round the part that has just gone in. 'hue': the stretch where most of it takes
   * the app's colour, for the question about the colour (23 December 2026: without the tab bar Pink changed nothing that was seen). */
  focus?: boolean | 'hue';
  /** What is there from the first moment, until a page stands: a drawing, laid out as wide as the page. */
  first?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [shots, setShots] = useState<Shot[]>([]); // the one that is seen, and the next one on top of it while it loads
  const [seen, setSeen] = useState('');
  const [whole, setWhole] = useState(false); // the first page has faded in: the drawing under it can go
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const told = useRef(onStand);
  told.current = onStand;
  const litNow = useRef(lit);
  litNow.current = lit;
  const wide = edge ? size?.w || 0 : typeof innerWidth === 'number' ? Math.min(innerWidth, 430) : 402;
  const k = size ? size.w / wide : 1;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setSize((o) => (o && Math.abs(o.w - el.clientWidth) < 1 && Math.abs(o.h - el.clientHeight) < 1 ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  // Its foot goes up or down with what comes in under it (four choices take more room than three), on the same spring.
  const tall = useRef(0);
  useLayoutEffect(() => {
    const h = size?.h || 0;
    const from = tall.current;
    tall.current = h;
    const el = inner.current;
    if (!el || !from || !h || Math.abs(from - h) < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Only this box changes its height; the pages in it keep theirs, so nothing in them is laid out again on the way.
    const rest = () => void (el.style.height = '');
    el.style.height = from + 'px';
    const move = animate(from, h, { ...PUSH, onUpdate: (v) => void (el.style.height = v + 'px'), onComplete: rest });
    return () => (move.stop(), rest());
  }, [size?.h]);

  const high = size ? Math.round(size.h / k) : 0;
  useEffect(() => {
    if (!page || !high) return;
    setShots((was) => {
      const at = was.findIndex((s) => s.key === seen);
      const up = was[at];
      const top = was[was.length - 1];
      if (top && top.page === page && top.focus === focus && top.h === high) return was;
      if (up && up.page === page && up.focus === focus && up.h === high) return was.slice(0, at + 1); // back to what is there: the one on its way is not wanted any more
      const doc = page.replace(MARK, () => JSON.stringify({ ...(focus === 'hue' ? null : litNow.current), focus: !!focus, hue: focus === 'hue', av: high, move: SNAPPY_CSS }).replace(/</g, '\\u003c'));
      const next: Shot = { key: String(++n), page, focus, doc, h: high, still };
      return [...was.slice(0, at + 1), next]; // the one that is still fading in keeps what is under it (23 December 2026: the app went pale for half a second)
    });
  }, [page, high, still, focus]); // eslint-disable-line react-hooks/exhaustive-deps

  // It has faded in, however slow the phone is: only now does what is under it go.
  const faded = (key: string) => {
    setWhole(true);
    setShots((was) => (was.some((s) => s.key === key) ? was.slice(was.findIndex((s) => s.key === key)) : was));
  };
  // It stands: it says so itself, or a moment after it has loaded.
  const [views, setViews] = useState<Record<string, View>>({});
  const stands = (key: string, seen: boolean, view: View | null) => {
    if (!frames.current.has(key)) return; // it was put away while it loaded: its late word brought the cover up over nothing (23 December 2026)
    if (view) setViews((v) => ({ ...v, [key]: view }));
    setSeen((was) => {
      if (was === key) return was;
      told.current?.(seen);
      return key;
    });
    window.setTimeout(() => faded(key), 1200); // should the browser never say so
  };
  const say = useRef(stands);
  say.current = stands;
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { aq?: number; r?: unknown; f?: unknown; bg?: unknown } | null;
      if (!d || d.aq !== 1) return;
      for (const [key, f] of frames.current)
        if (f.contentWindow === e.source) {
          const v = Array.isArray(d.f) && d.f.length === 2 && d.f.every((x) => typeof x === 'number' && Number.isFinite(x)) && d.f[1] - d.f[0] > 60 ? (d.f as number[]) : null;
          return say.current(key, d.r === 1, v ? { from: v[0], to: v[1], bg: typeof d.bg === 'string' && /^rgba?\([\d., /%]+\)$/.test(d.bg) ? d.bg : '' } : null);
        }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);

  // Whole and uncut: as large as it goes, from the top of the app, or in the middle of the room when it is a part from further down.
  const framed = (s: Shot): CSSProperties => {
    const tall = focus ? TALL : s.h;
    const v = views[s.key];
    if (!v || !size) return { width: wide, height: tall, transform: `scale(${k})` };
    const z = k * Math.min(1, high / (v.to - v.from));
    const y = v.from > 0 ? (size.h - (v.to - v.from) * z) / 2 : 0;
    return { width: wide, height: tall, transform: `translate(${(size.w - wide * z) / 2}px, ${y - v.from * z}px) scale(${z})`, clipPath: `inset(${v.from}px 0 ${Math.max(0, tall - v.to)}px 0)` };
  };
  return (
    <div ref={box} className={cx('aq-app', dim && 'is-dim', className)} aria-hidden="true">
      <div ref={inner} className="aq-app-in" style={{ ...style, ...(views[seen]?.bg ? { background: views[seen].bg } : null) }}>
      {first && !whole && size && <Drawn html={first} style={{ width: wide, height: high, transform: `scale(${k})` }} />}
      {shots.map((s, i) => {
        const its = {
          ref: (f: HTMLIFrameElement | null) => void (f ? frames.current.set(s.key, f) : frames.current.delete(s.key)),
          title: '',
          tabIndex: -1,
          className: cx('aq-page', i <= shots.findIndex((x) => x.key === seen) && 'is-up', !whole && i === 0 && 'is-first'), // the old one stays under the new until that has faded in
          style: framed(s),
          srcDoc: s.doc,
          onTransitionEnd: () => faded(s.key),
          onLoad: () => void window.setTimeout(() => say.current(s.key, false, null), s.doc.includes('aq:1,r:R') ? 700 : 60),
        };
        return s.still ? <iframe key={s.key} {...its} sandbox="" /> : <iframe key={s.key} {...its} sandbox="allow-scripts" />;
      })}
      {children}
      </div>
    </div>
  );
}

/** A drawing with styles of its own, in our page itself: it needs no loading. */
export function Drawn({ html, style }: { html: string; style: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) (el.shadowRoot || el.attachShadow({ mode: 'open' })).innerHTML = html;
  }, [html]);
  return <div ref={ref} className="aq-drawn" style={style} />;
}
