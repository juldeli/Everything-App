// The wait while an app is made, "the uncovering" (?wait=1 and ?wait=2, 23 December 2026). Julian on the one there is: "there's no percentage
// for the completion rate", and of its game: boring, not engaging. What is known about waiting is in the project's "Loading screen
// research"; the screens it is matched to are Photoroom's, where a line crosses your picture, and Uber Eats's, a scene over a sheet.
//
//   ?wait=1  their own page is the biggest thing there is, with no phone round it. It stands there as a pale drawing, every box, word and
//            picture of it in outline, and a line comes down it as far as the app has come: above the line it is the finished screen. So
//            the line and the number are the same fact (lib/percent.ts).
//   ?wait=2  their page from edge to edge over a sheet as tall as what is in it: the number, the step that runs, a bar for each step, the
//            part that went in last with its picture, and what they answered, each in full colour once it is in.
//
// The page starts at its first content and ends between two of its parts (MEASURE, below). A first version had a flat colour a finger
// rubbed away and a ball on the line; a judge who had not seen it took the colour for a fault and the ball for something in the way
// (5 against 9, 23 December 2026), and with nothing over the page there is nothing to rub, so both are gone.
//
// Nothing here moves by the clock: between two changes nothing is drawn at all. What it shows is handed in by screens/Journey.tsx, which
// knows what has come. The last seconds are openIt, below: the page grows until it is the app.
//
// No movement here is made up (Julian's rule, 23 December: "no animation is written from scratch"). Each starts from a published one, with
// our colours, sizes, words and speed, and nothing bounces (design/motion-sources.md):
//   the line and what it uncovers   Motion Primitives 0.1.0, ImageComparison (ibelick, MIT): two pictures, a clip and a slider on one value
//   the number                      NumberFlow 0.6.2 (Maxwell Barvian, MIT), as it comes
//   the words, the part and its picture   Motion Primitives 0.1.0, TextLoop (ibelick, MIT): 20 up and out, 20 up and in, 0.3 s; a part, which
//                                   is a row of 64, goes by its own height
//   the sparks                      Magic UI, SparklesText (Magic UI, MIT): its star, 0.8 s
//   what drives them all            Motion 15.0.3 (Motion, MIT): springs with a bounce of 0
//
// Everybody's wait since 0.90.0, on the web link and in the iPhone app; fetched when a build begins (screens/Journey.tsx).
import '../uncover.css';
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform } from 'motion/react';
import NumberFlow from 'number-flow';
import { type CSSProperties, type ReactElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PIC_SHADOW, wordPic } from '../lib/choice-pics';
import { fontById } from '../lib/fonts';
import { forWhom } from '../lib/host';
import { kitOf } from '../lib/kit';
import { STRIP, appBrought, appSetup, contrast, peekDoc } from '../lib/make';
import { sfx } from '../lib/sound';
import { spring as written } from '../lib/rise';
import { carry, stripStop } from '../lib/stop';
import { read } from '../lib/store';
import { cx } from '../lib/util';
import { haptic } from '../lib/native';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { appEl } from '../ui/kit';
import { type Film, film } from './Moment';

/** One step that really runs, for the bars of ?wait=2. `say` is what stands there while it does. */
export type Step = { say: string; done: boolean };
/** One thing they answered: its icon word and its short name, and whether it is in what has been written. */
export type Said = { word: string; name: string; done: boolean };
export type Wait = {
  way: '1' | '2';
  /** The last question still lies over it, and is what fades (Gives in Journey.tsx). */
  under?: boolean;
  /** The app being made, by its name on this phone: how far it had come belongs to it. */
  id: string;
  name: string;
  /** The designed page in its frame, or the drawing of the look they picked while there is no page. */
  page: ReactElement | null;
  bg: string;
  ink: string;
  acc: string;
  /** How far it is (lib/percent.ts), and whether it is still being made, being checked, or has passed. */
  pct: number;
  at: 'made' | 'check' | 'passed';
  /** The parts that are in it by now, in the order they came, and how many of them were there from the start. */
  parts: string[];
  had: number;
  /** How many parts there are in all. */
  of: number;
  answers: Said[];
  /** What stands in place of the last part: no signal, something put right, the checks. */
  say: string;
  /** Said once each at the start, before the first part: only what is true of this one. */
  facts: string[];
  steps: Step[];
  /** The way to a game, over the foot of their page (pieces/Bored.tsx). */
  extra?: ReactElement | false;
};

/* ---------- how far it has come ---------- */

// The highest number this phone has shown for the app being made. A phone that was switched off meanwhile opens on it again, and what had
// been written comes back a moment later: until then the number stands where it stood.
const MARK = 'wait-at';
function shownFor(id: string): number {
  try {
    const m = JSON.parse(localStorage.getItem(MARK) || 'null') as { id?: string; p?: number } | null;
    return m && m.id === id && typeof m.p === 'number' ? Math.min(97, Math.max(0, m.p)) : 0;
  } catch {
    return 0;
  }
}
function keepShown(id: string, p: number): void {
  try {
    localStorage.setItem(MARK, JSON.stringify({ id, p }));
  } catch {
    /* full, or not allowed: then it starts from what has come */
  }
}
/** A whole number, and never 98 or 99: from 97 it opens. */
const figure = (v: number): number => (v >= 100 ? 100 : Math.min(97, Math.floor(v + 1e-6)));
/** Where the line goes: a spring of Motion's with no bounce. `secs` is how long it looks to take. */
const spring = (secs: number) => ({ type: 'spring' as const, bounce: 0, visualDuration: secs });

/** NumberFlow, as it comes: each figure rolls to the next, in figures of one width. */
function flow(value: number): NumberFlow {
  const n = new NumberFlow();
  n.numberSuffix = '%';
  n.trend = 1;
  n.update(value);
  return n;
}
function Num({ value }: { value: number }) {
  const box = useRef<HTMLParagraphElement>(null);
  const n = useRef<NumberFlow | null>(null);
  useLayoutEffect(() => {
    const el = (n.current = flow(value));
    box.current?.append(el);
    return () => el.remove();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (n.current && n.current.value !== value) n.current.update(value);
  }, [value]);
  return <p ref={box} className="un-n" aria-hidden="true" />;
}

/* ---------- the colours ---------- */

const rgb = (hex: string): [number, number, number] => {
  const h = /^#[0-9a-f]{3}$/i.test(hex) ? hex.replace(/[0-9a-f]/gi, (c) => c + c) : hex;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) || 0) as [number, number, number];
};
const mix = (a: string, b: string, k: number): string => {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * k).toString(16).padStart(2, '0')).join('');
};

/* ---------- the page ---------- */

/** What our own words to the page look like, and what it says back: where a part stands on it. */
type Spot = { x: number; y: number; w: number; h: number };
/** Runs in the sealed page, beside the page's own script: finds the smallest thing on the page that says most of these words, and then the
 *  row or the card that it is in (a button with a drawing and no words lights up alone). It gives a place and nothing else. */
const FIND = `addEventListener('message',function(e){var d=e.data;if(e.source!==parent||!d||d.__un!==1||!d.w)return;var W=d.w,H=innerHeight,best=null,most=0,area=0,all=document.body?document.body.getElementsByTagName('*'):[],i,j,n,r,t,x;
for(i=0;i<all.length;i++){x=all[i];r=x.getBoundingClientRect();if(r.width<24||r.height<12||r.top<0||r.top>H-24)continue;t=((x.textContent||'')+' '+(x.getAttribute('aria-label')||'')+' '+(x.getAttribute('placeholder')||'')).toLowerCase();for(j=n=0;j<W.length;j++)if(t.indexOf(W[j])>=0)n++;if(!n||n*2<W.length)continue;if(n>most||(n===most&&r.width*r.height<area)){best=x;most=n;area=r.width*r.height}}
if(best&&/^(INPUT|TEXTAREA)$/.test(best.tagName)&&best.parentElement&&best.parentElement.getBoundingClientRect().height<72)best=best.parentElement;
while(best&&(best.textContent||'').trim()&&best.parentElement&&best.parentElement!==document.body){r=best.parentElement.getBoundingClientRect();if(r.height>H*.26)break;best=best.parentElement}
r=best&&best.getBoundingClientRect();parent.postMessage({__un:1,id:d.id,r:r?[r.left,r.top,r.width,r.height]:null},'*')})`;
/**
 * Runs there too, when it is asked. It says where everything on the first screen stands: how far down it begins and ends, whether it is a
 * thing or a box with things in it, whether it has words, and the colour of one that goes from edge to edge. Numbers, and nothing the page
 * says. And for the drawing under the line it turns the page into its own outline: each box a line round it (and what lies behind a full
 * one stays behind it), large words hollow, every picture its edges. It answers a few times over: a page on the kit puts its bar in order in
 * the moment after it has loaded.
 */
const MEASURE = `addEventListener('message',function(e){var d=e.data;if(e.source!==parent||!d||d.__un!==2)return;function go(){var R=document.documentElement,H=innerHeight,W=innerWidth,out=[],box=[],big=[],all=document.body?document.body.getElementsByTagName('*'):[],i,x,r,c,t,b,leaf,n,p;
R.classList.remove('uw');
for(i=0;i<all.length&&i<3000;i++){x=all[i];t=x.tagName.toLowerCase();if(/^(script|style|template|link|meta)$/.test(t)||(x.ownerSVGElement))continue;r=x.getBoundingClientRect();if(r.width<2||r.height<2)continue;c=getComputedStyle(x);if(c.visibility==='hidden'||+c.opacity<.05||(x.checkVisibility&&!x.checkVisibility({checkOpacity:true,opacityProperty:true}))||x.closest('[aria-hidden="true"][inert],[hidden],dialog:not([open])'))continue;
for(n=0,p=x.firstChild;p;p=p.nextSibling)if(p.nodeType===3&&p.data.trim())n=1;
b=(!/^(transparent|rgba\\(.*, ?0\\))$/.test(c.backgroundColor)||c.backgroundImage!=='none')&&r.height<H*.8;
leaf=n||/^(svg|img|input|button|canvas|video|textarea|select)$/.test(t);
if(b||/^(img|video|canvas)$/.test(t)||(parseFloat(c.borderTopWidth)>.4&&parseFloat(c.borderBottomWidth)>.4&&c.borderTopStyle!=='none'))box.push(x);
if(n&&parseFloat(c.fontSize)>=22)big.push(x);
if(!(b||leaf)||r.bottom<=0||r.top>=H||r.right<=0||r.left>=W)continue;
if(out.length<500)out.push([r.top,r.bottom,leaf?(t==='svg'&&r.width>=W*.85&&r.height>120?2:1):0,n||x.value||x.placeholder?1:0,b&&!leaf&&r.width>=W-2&&c.backgroundImage==='none'&&/^rgb\\(/.test(c.backgroundColor)?c.backgroundColor:''])}
if(d.wire){box.forEach(function(x){x.setAttribute('data-uw',(function(c){var m=/^rgba|\\//.test(c)&&c.match(/([\\d.]+)\\)$/);return c==='transparent'||(m&&+m[1]<.5)?'':'1'})(getComputedStyle(x).backgroundColor))});big.forEach(function(x){x.setAttribute('data-uwt','')});var s=document.getElementById('uw-s')||document.head.appendChild(document.createElement('style'));s.id='uw-s';s.textContent=d.wire;R.classList.add('uw')}
parent.postMessage({__un:2,at:out},'*')}if(d.wire)go();[40,80,120,180,240,1200].forEach(function(t){setTimeout(go,t)})});`;
/** How the drawing looks: `p` the paper, `l` its lines, `t` its words. */
const wireCss = (p: string, l: string, t: string): string =>
  `html.uw,html.uw body{background:${p}!important}html.uw *,html.uw *::before,html.uw *::after{background-color:transparent!important;background-image:none!important;box-shadow:none!important;text-shadow:none!important;color:${t}!important;-webkit-text-fill-color:${t}!important;border-color:${l}!important;animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}` +
  `html.uw ::placeholder{color:${t}!important;opacity:1}html.uw svg *{fill:none!important;stroke:${t}!important;stroke-width:1.25px!important;vector-effect:non-scaling-stroke}` +
  `html.uw img,html.uw video,html.uw canvas{object-position:-9999px 0!important}html.uw [data-uw]{box-shadow:inset 0 0 0 1.25px ${l}!important}html.uw [data-uw="1"]{background-color:${p}!important}html.uw img,html.uw video,html.uw canvas{outline:1.25px solid ${l}!important;outline-offset:-1.25px}html.uw [data-uwt]{-webkit-text-fill-color:${p}!important;-webkit-text-stroke:1.25px ${t}!important}`;
/** A page that may run nothing cannot tell its boxes from its words: there it is the ones that say what they are. */
const PLAIN = 'html.uw :is(button,input,select,textarea,[class*=card],[class*=btn],[class*=chip],[class*=tile]){box-shadow:inset 0 0 0 1.25px currentColor!important}';
/** What Journey puts in the designed page: it stands as it will under our strip, which has the app's name, so the name never moves. */
export const PAGE = { head: `<script>document.documentElement.classList.add('in-strip');${FIND};${MEASURE}<` + '/script>' };

/** Where the page is cut: how much of its top is empty, the colour its first part has from edge to edge, and where one part ends and the
 *  next has not begun (from, to), for the whole parts first and then for the things in them. All of it in the page's own points. */
type Cut = { top: number; head: string; ends: [number, number][]; fine: [number, number][] };
const NO_CUT: Cut = { top: 0, head: '', ends: [], fine: [] };
type Thing = [number, number, number, number, string];
const runs = (list: Thing[]): { a: number; z: number; words: boolean; box: boolean }[] => {
  const out: { a: number; z: number; words: boolean; box: boolean }[] = [];
  for (const [a, z, leaf, words] of [...list].sort((x, y) => x[0] - y[0] || y[1] - x[1])) {
    const last = out[out.length - 1];
    if (last && a < last.z - 0.5) {
      last.z = Math.max(last.z, z);
      last.words = last.words || !!words;
      last.box = last.box || !leaf;
    } else out.push({ a, z, words: !!words, box: !leaf });
  }
  return out;
};
function cutOf(raw: unknown, h: number): Cut {
  if (!Array.isArray(raw)) return NO_CUT;
  const list = raw.slice(0, 500).filter((x): x is Thing => Array.isArray(x) && x.length === 5 && [0, 1, 2, 3].every((i) => Number.isFinite(x[i])) && typeof x[4] === 'string' && (x[4] === '' || /^rgb\(\d{1,3}, \d{1,3}, \d{1,3}\)$/.test(x[4])));
  const all = runs(list);
  const things = list.filter((x) => x[2]);
  // A first row of small drawn buttons and no words is the page's own bar: what is worth looking at begins under it, with the box it is in.
  const from = runs(things).find((r) => r.words || r.z - r.a > 56);
  if (!from || from.a > h * 0.5) return NO_CUT;
  const above = Math.max(0, ...things.filter((x) => x[1] <= from.a).map((x) => x[1]));
  const box = list.filter((x) => !x[2] && x[0] <= from.a && x[1] > from.a).sort((x, y) => x[0] - y[0])[0];
  const head = list.find((x) => x[4] && box && Math.abs(x[0] - box[0]) < 1)?.[4] || '';
  const at = box ? box[0] : from.a;
  // A band of colour that is empty at its top begins just over the first thing in it; words with no box round them keep a little air.
  const first = Math.min(...things.filter((x) => x[0] >= at - 1).map((x) => x[0]));
  const top = box ? Math.max(at, first - 16) : Math.max(0, above, at - 14);
  // At least 12 between two that have no box round them, or a number would be parted from the word under it.
  const ends = (rs: typeof all) =>
    rs.flatMap((r, i): [number, number][] => {
      const next = rs[i + 1];
      if (next && next.a - r.z < 12 && !r.box && !next.box) return [];
      const y = Math.min(next ? (r.z + next.a) / 2 : Infinity, r.z + 10) - top;
      return y > 60 ? [[y, Math.max(y, next ? next.a - top - 10 : h)]] : [];
    });
  return { top, head, ends: ends(all), fine: ends(runs(things.filter((x) => x[2] === 1))) };
}
/** The last place at or above `most` where the page can end without going through a thing: between two whole parts when that is near, else
 *  between two things in one. `most` itself when there is neither, as on a page that is one large picture. `spare`: how much further it may go.
 *  `loose`: how much of the empty space after the last part may be seen. */
const endAt = (c: Cut, most: number, near: number, spare: number, loose: number): number => {
  const past = c.ends.concat(c.fine).filter(([y]) => y > most && y <= most + spare);
  const last = (list: Cut['ends']) => list.filter(([y]) => y <= most).reduce((a, b) => (b[0] > a[0] ? b : a), [0, 0]);
  const [whole, fine] = [last(c.ends), last(c.fine)];
  const best = whole[0] >= most - near || whole[0] >= fine[0] ? whole : fine;
  if (best[0] < most - near && past.length) return Math.min(...past.map(([y]) => y));
  return best[0] >= most * 0.6 ? Math.min(most, best[1], best[0] + loose) : most;
};

type Shot = { key: string; runs: boolean; doc: string };
/** The page, and the next one behind it until that has drawn itself: a page that is redrawn while it is designed never blinks. */
function Frames({ page, wire, onPage }: { page: ReactElement | null; wire?: string; onPage?: (w: Window | null) => void }) {
  const f = page?.type === 'iframe' ? (page.props as { sandbox: string; srcDoc: string }) : null;
  // A picture of a page may run nothing at all, a page on the kit its scripts. Each has its frame written out below, so what a frame may do
  // is never worked out as it runs (scripts/check-catalog.mjs).
  const { sandbox: box = '', srcDoc: was = '' } = f || {};
  const doc = wire && f && !box ? was.replace(/<html/i, '<html class="uw"').replace(/<\/head>/i, () => `<style>${wire}${PLAIN}</style></head>`) : was;
  const [now, setNow] = useState<Shot | null>(null);
  const next: Shot | null = f && doc !== now?.doc ? { key: doc.length + ':' + doc.slice(-60), runs: box !== '', doc } : null;
  const stop = useRef<() => void>(() => undefined);
  useEffect(() => () => stop.current(), []);
  const both = [now, next].filter((x): x is Shot => !!x);
  return (
    <>
      {!now && !f && (wire ? <span className="un-pale">{page}</span> : page)}
      {both.map((x) => {
        // It is shown once it has said the same thing twice: then its own scripts have put everything in its place.
        const seen = (e: { currentTarget: HTMLIFrameElement }) => {
          if (x === now) return;
          const w = e.currentTarget.contentWindow;
          stop.current();
          let said = '';
          const show = () => (stop.current(), setNow(x));
          const twice = (m: MessageEvent) => {
            const d = m.data as { __un?: number; at?: unknown } | null;
            if (m.source !== w || d?.__un !== 2) return;
            const s = JSON.stringify(d.at);
            if (s === said) show();
            said = s;
          };
          const t = window.setTimeout(show, x.runs ? 330 : 90);
          stop.current = () => (window.clearTimeout(t), window.removeEventListener('message', twice));
          window.addEventListener('message', twice);
          w?.postMessage({ __un: 2, wire: wire || '' }, '*');
          onPage?.(w);
        };
        return (
          <motion.div key={x.key} className="un-page" initial={{ opacity: 0 }} animate={{ opacity: x === now ? 1 : 0 }} transition={{ duration: 0.3 }}>
            {x.runs ? <iframe title="" tabIndex={-1} sandbox="allow-scripts" srcDoc={x.doc} onLoad={seen} /> : <iframe title="" tabIndex={-1} sandbox="" srcDoc={x.doc} onLoad={seen} />}
          </motion.div>
        );
      })}
    </>
  );
}

/* ---------- the pictures of the parts ---------- */

// The picture of a part, from the words that say what it is (lib/choice-pics.ts). Each from the start of a word: "Snap a barcode" had a bed beside it (nap,
// 24 December 2026).
const PICS: [RegExp, string][] = [
  [/^settings?\b|choose your/i, 'sliders'],
  [/\b(?:countdown|calendar)|\b(day|date|week|month)s?\b.*plan|plan.*\bday/i, 'calendar'],
  [/\b(everyone|people|person|family|friends?|guests?|team)\b(?!.*(price|spend))/i, 'people'],
  [/\b(?:idea|tips?\b|suggest)/i, 'bulb'],
  [/\b(?:spend|chart|graph|stats?\b|statistic)/i, 'chart'],
  [/\b(?:budget|money|cost|price|bills?\b)/i, 'wallet'],
  [/\b(?:budget|money|cost|price|spend)/i, 'coin'],
  [/\b(?:tick|done|check)/i, 'check'],
  [/\b(?:meal|food|recipe|eat(?:s|en|ing)?\b|cook)/i, 'food'],
  [/\b(?:search|find|scan)/i, 'search'],
  [/\b(?:share|copy|send|message)/i, 'chat'],
  [/\b(?:remind|alert|nudge)/i, 'bell'],
  [/streak/i, 'flame'],
  [/\b(?:goal|target|limit|rings?\b)/i, 'target'],
  [/\b(?:average|trend|progress)/i, 'trend'],
  [/\b(?:bed|sleep|naps?\b)|asleep/i, 'bed'],
  [/night/i, 'moon'],
  [/\b(?:hour|minute|time)/i, 'clock'],
  [/\b(?:photo|picture|camera|snap)/i, 'camera'],
  [/\b(?:note|write|journal|reason)/i, 'note'],
  [/\bcard|flashcard/i, 'cards'],
  [/\b(?:water|drink)/i, 'drop'],
  [/\bweigh/i, 'scale'],
  [/\b(?:places?\b|maps?\b|where)/i, 'pin'],
  [/\b(?:sound|music)/i, 'music'],
  [/\b(?:repeat|undo|again\b)/i, 'repeat'],
  [/\btap|add\b/i, 'plus'],
  [/\b(?:list|every|all\b)|checklist/i, 'list'],
  [/\bplan(?!t)/i, 'calendar'],
];
/** Its icon word, or else what its words are about; not one of `not`, the pictures that are on the screen already, when there is another. */
const wordOf = (say: string, word = '', not: string[] = []): string => {
  if (wordPic(word)) return word;
  const all = PICS.filter(([re]) => re.test(say)).map(([, w]) => w);
  return all.find((w) => !not.includes(w)) || all[0] || 'sparkle';
};
/** One on its own pale ground, 118 by 83 as it was drawn or smaller. */
function Pic({ word, dark }: { word: string; dark: boolean }) {
  const p = wordPic(word);
  return <span className="un-pic" style={{ background: p?.tint[dark ? 1 : 0] }}>{p && <img src={dark ? p.dark : p.src} alt="" draggable={false} decoding="async" style={{ filter: PIC_SHADOW }} />}</span>;
}
/** The colour of words that can be read on this one. */
const inkOn = (c: string, ink: string, bg: string): string => {
  const hex = '#' + (c.match(/\d+/g) || []).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
  return [ink, bg, '#ffffff', '#1d1d1f'].find((x) => /^#[0-9a-f]{6}$/i.test(x) && contrast(x, hex) >= 4.5) || '#ffffff';
};

/* ---------- the words ---------- */

const SLOW = 1800; // no two changes of the words are closer than a second and a half, on a slow phone too
const FACT = 3000;
let told = { id: '', facts: [] as string[] }; // each is said once for an app, however often the wait is come back to
/** The one line of words: what is going on when that must be said, else the facts, once each, else the part that went in last. */
function useSaid({ id, say, facts, parts, had, name }: Wait): { text: string; tick: boolean } {
  if (told.id !== id) told = { id, facts: [] };
  const last = parts.length > had ? parts[parts.length - 1] : '';
  const [said, setSaid] = useState({ text: say || last || `Making ${name}`, tick: !say && !!last });
  const at = useRef(Date.now());
  const [, wake] = useState(0);
  useEffect(() => {
    const fact = say ? undefined : facts.find((x) => !told.facts.includes(x));
    const stays = told.facts.includes(said.text) || said.text === `Making ${name}`;
    const next = say ? { text: say, tick: false } : fact ? { text: fact, tick: false } : last ? { text: last, tick: true } : stays ? said : { text: `Making ${name}`, tick: false };
    if (next.text === said.text) return;
    const left = (!say && told.facts.includes(said.text) ? FACT : SLOW) - (Date.now() - at.current);
    if (left > 0) {
      const t = window.setTimeout(() => wake((n) => n + 1), left);
      return () => window.clearTimeout(t);
    }
    at.current = Date.now();
    requestAnimationFrame(() => (at.current = Date.now())); // a slow phone shows it later than it is told
    if (fact) told.facts.push(fact);
    setSaid(next);
  });
  return said;
}
/** Motion Primitives' TextLoop, which changes when it is told something else and not by the clock. */
function Words({ text, tick }: { text: string; tick?: boolean }) {
  return (
    <span className="un-words">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className="un-text" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.3 }}>
          {tick && <LineIcon name="check" size={17} />}
          <span>{text}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ---------- the wait ---------- */

const calmed = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Magic UI's star, 21 across.
const STAR =
  'M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z';

/** So many points, as a length that goes to a new one with Motion's spring, once this screen has been measured (`ready`). */
function useSoft(to: number, ready: boolean, calm: boolean) {
  const v = useMotionValue(to);
  const was = useRef(false);
  useEffect(() => {
    if (calm || !was.current) {
      was.current = ready;
      return v.set(to);
    }
    const go = animate(v, to, spring(0.4));
    return () => go.stop();
  }, [to, ready, calm, v]);
  return useTransform(() => v.get() + 'px');
}

export function Uncover(o: Wait) {
  const { way, id, name, page, bg, ink, acc, pct, at, parts, had, of, answers, steps } = o;
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<Window | null>(null);
  const heard = useRef(0);
  const size = useRef({ w: 0, h: 0, k: 1 });
  const [box, setBox] = useState({ w: 0, h: 0 }); // the page as the phone will show it: the whole width, from under our strip to the foot
  const [cut, setCut] = useState<Cut>(NO_CUT);
  const [level, setLevel] = useState<number | null>(null);
  const [room, setRoom] = useState(0); // how high the page can be at the most
  const calm = calmed();
  const said = useSaid(o);

  // The number: what has come, and never less than was shown for this app before.
  const [floor] = useState(() => shownFor(id));
  // Come back to, and what had been written is not coming back: it is written afresh, and shares what is left from where the number stood.
  const fresh = useRef({ p0: pct, since: 0, share: false });
  if (floor && at === 'made' && pct < floor - 3) {
    const f = fresh.current;
    if (!f.since && pct > f.p0) f.since = Date.now();
    if (f.since && !f.share && Date.now() - f.since > 3000) Object.assign(f, { share: true, p0: pct });
  }
  const far = fresh.current.share ? floor + ((95 - floor) * Math.max(0, pct - fresh.current.p0)) / (95 - fresh.current.p0) : pct;
  const high = useRef(floor);
  const goal = (high.current = Math.max(high.current, at === 'passed' ? 97 : at === 'check' ? 95 : Math.min(95, figure(far))));

  // ImageComparison's one value, with its slider lying down: the clip and the line both follow it.
  const pos = useMotionValue(floor);
  const clip = useTransform(() => `inset(0% 0% ${100 - pos.get()}% 0%)`);
  const lineAt = useTransform(() => pos.get() + '%');
  useEffect(() => {
    if (goal <= floor && pos.get() === floor) return;
    keepShown(id, goal);
    // A lot at once, as when the last letter lands: about a second. Else half of one.
    const go = animate(pos, goal, spring(goal - pos.get() > 3 ? 1 : 0.5));
    return () => go.stop();
  }, [goal]); // eslint-disable-line react-hooks/exhaustive-deps

  // The page's own size, and how much smaller it stands here.
  const strong = contrast(acc, bg) >= 1.6 ? acc : ink;
  const dark = contrast(bg, '#ffffff') > contrast(bg, '#000000');
  useLayoutEffect(() => {
    const el = stage.current;
    const r = root.current;
    if (!el || !r) return;
    const fit = () => {
      const whole = { w: appEl().clientWidth, h: r.querySelector<HTMLElement>('.un-probe')?.offsetHeight || 700 };
      setBox((b) => (b.w === whole.w && b.h === whole.h ? b : whole));
      setRoom(r.querySelector<HTMLElement>('.un-most')?.offsetHeight || 0);
      const out = r.closest('.jn')?.querySelector('.scr-top button')?.getBoundingClientRect(); // its name stands level with the way out
      if (out) setLevel(out.top + out.height / 2 - r.getBoundingClientRect().top);
      size.current = { w: el.clientWidth, h: el.clientHeight, k: el.clientWidth / whole.w };
    };
    fit();
    const ro = new ResizeObserver(fit);
    [el, r, r.querySelector('.un-most')].forEach((x) => x && ro.observe(x));
    return () => ro.disconnect();
  }, []);

  // The page starts at its first content and ends between two of its parts. In the first way the picture is as high as that; over the sheet
  // what is left of the scene goes over it, a little, and into the sheet, which comes up to where the page ends.
  const k = box.w ? (way === '1' ? (box.w - 32) / box.w : 1) : 1;
  const over = way === '2' ? Math.max(0, room - (root.current?.querySelector<HTMLElement>('.un-bar')?.offsetHeight || 0)) : room;
  const most = Math.max(0, Math.min(over, (box.h - cut.top) * k));
  const tall = Math.round(endAt(cut, most / k, way === '1' ? 90 : 80, way === '1' ? 0 : 20, way === '1' ? 80 : 0) * k);
  const down = way === '2' ? Math.max(0, Math.min(20, Math.round((over - tall) / 2))) : 0;
  const more = way === '2' ? Math.min(66, over - tall - down) : 0; // the sheet comes up to meet it, or is a little closer set (20 at the most)
  const shift = useRef({ top: 0, down: 0 });
  shift.current = { top: cut.top, down };
  // The page says where it can be cut a moment after this screen has come. The picture, or the sheet, goes there and does not jump.
  const height = useSoft(tall, room > 0, calm);
  const lift = useSoft(more, room > 0, calm);

  // A part that has gone in lights up where it is on the page, once. One that is nowhere on the first screen is only said.
  const [lit, setLit] = useState<(Spot & { n: number }) | null>(null);
  const seen = useRef(parts.length);
  useEffect(() => {
    const more = parts.length > seen.current && parts.length > had;
    seen.current = parts.length;
    if (more && at === 'made') frame.current?.postMessage({ __un: 1, id: parts.length, w: wordsOf(parts[parts.length - 1]) }, '*');
  }, [parts.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      const d = e.data as { __un?: number; id?: number; r?: number[]; at?: unknown } | null;
      if (!frame.current || e.source !== frame.current || !d) return;
      if (d.__un === 2) {
        if (++heard.current > 8) return; // it is asked once, and answers six times
        const c = cutOf(d.at, root.current?.querySelector<HTMLElement>('.un-probe')?.offsetHeight || 700);
        return setCut((was) => (JSON.stringify(was) === JSON.stringify(c) ? was : c));
      }
      if (d.__un !== 1 || !Array.isArray(d.r)) return;
      const [x, y, w, h] = d.r.map((n) => (typeof n === 'number' && Number.isFinite(n) ? n * size.current.k : 0));
      const win = root.current?.querySelector<HTMLElement>('.un-win');
      const W = size.current.w;
      const [t, b] = [win?.offsetTop || 0, (win?.offsetTop || 0) + (win?.offsetHeight || 0)];
      const y0 = t - shift.current.top * size.current.k; // the page begins at its first content, and over a sheet lower
      // Past the foot of what is to be seen or over its top, or most of the page: words that are all over it are nowhere on it.
      if (w < 8 || h < 8 || h > (b - t) * 0.4 || y + y0 < t - 1 || y + y0 + h > b + 8) return;
      const left = Math.max(4, x);
      const up = Math.max(4, y + y0);
      setLit({ x: left, y: up, w: Math.min(W - 4, x + w) - left, h: Math.min(b - 4, y + y0 + h) - up, n: Number(d.id) || 0 });
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, []);

  const tenth = Math.floor(goal / 10) * 10;
  const paper = mix(mix(bg, dark ? '#000000' : '#ffffff', dark ? 0.2 : 0.72), strong, dark ? 0.05 : 0.02);
  const wire = wireCss(paper, mix(paper, strong, dark ? 0.42 : 0.4), mix(paper, strong, dark ? 0.62 : 0.58));
  const seenAs = { ['--acc' as string]: strong, ['--pw' as string]: box.w + 'px', ['--ph' as string]: box.h + 'px', ['--k' as string]: k, ['--cut' as string]: -cut.top + 'px', ['--tall' as string]: height, ['--down' as string]: down + 'px', ['--more' as string]: lift } as unknown as CSSProperties;
  const now = steps.findIndex((s) => !s.done);
  const head = way === '2' ? cut.head : '';
  const last = parts.length > had ? parts[parts.length - 1] : '';
  const shown = answers.slice(0, 3).map((x) => wordOf(x.name, x.word));
  const lights = lit && (
    <motion.i key={lit.n} className="un-lit" style={{ left: lit.x, top: lit.y, width: lit.w, height: lit.h }} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.19, 0.81, 1] }}>
      {!calm &&
        [0.7, 0.45, 0.3].map((scale, i) => (
          <motion.svg key={i} viewBox="0 0 21 21" width="21" height="21" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, scale, 0], rotate: [75, 120, 150] }} transition={{ duration: 0.8, delay: 0.2 + i * 0.15 }}>
            <path d={STAR} />
          </motion.svg>
        ))}
    </motion.i>
  );
  return (
    <MotionConfig reducedMotion="user">
      <motion.div ref={root} className={cx('un', way === '2' && 'un2', dark && 'is-dark')} style={seenAs} initial={o.under ? false : { opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} /* from where every other step begins (mv-step), or nothing can be read for a moment */>
        <h2 className="sr-only" data-laws-skip>Making {name}</h2>
        {/* VoiceOver hears each tenth, not each letter. */}
        <span className="sr-only" data-laws-skip role="status">
          {`${tenth} percent`}
        </span>
        <i className="un-probe" aria-hidden="true" />
        <p className="un-name" aria-hidden="true" style={{ color: head ? inkOn(head, ink, bg) : undefined, top: level === null ? undefined : level - 22 }}>
          {name}
        </p>
        <div className="un-in">
          <div className="un-room" aria-hidden="true">
            <i className="un-most" />
            <div ref={stage} className="un-stage" style={head ? { background: `linear-gradient(${head}, ${head}) 0 0 / 100% calc(var(--bar) + var(--down)) no-repeat ${bg}` } : { background: way === '2' ? bg : undefined }}>
              {way === '2' && <i className="un-bar" />}
              <div className="un-win" style={{ background: way === '1' ? paper : bg }}>
                {way === '1' && <Frames page={page} wire={wire} />}
                <motion.div className="un-done" style={way === '1' ? { clipPath: clip, background: bg } : undefined}>
                  <Frames page={page} onPage={(w) => ((frame.current = w), (heard.current = 0))} />
                </motion.div>
              </div>
              <div className="un-top">
                {lights}
                {way === '1' && (
                  <motion.i className="un-rail" style={{ y: lineAt }}>
                    <i className="un-line" />
                  </motion.i>
                )}
              </div>
            </div>
          </div>
          {way === '1' ? (
            <div className="un-say">
              <Num value={goal} />
              <Words text={said.text} tick={said.tick} />
            </div>
          ) : (
            <div className="un-sheet">
              {o.extra}
              <Num value={goal} />
              <Words text={o.say || (now < 0 ? 'Opening it' : steps[now].say)} />
              <span className="un-bars" aria-hidden="true">
                {steps.map((s, i) => (
                  <i key={i} className={s.done ? 'is-done' : i === now ? 'is-now' : undefined} />
                ))}
              </span>
              <div className="un-part">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div key={last || name} className="un-row" initial={{ y: 64, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -64, opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Pic word={wordOf(last, '', shown)} dark={dark} />
                    <span className="un-what">
                      <b>{last || name}</b>
                      <span>{last ? `${parts.length} of ${of} parts ${parts.length === 1 ? 'is' : 'are'} in` : of > had ? `${of - had} ${of - had === 1 ? 'part' : 'parts'} to put in` : 'Putting it together'}</span>
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
              {answers.length > 0 && (
                <ul className="un-ans" style={{ gridTemplateColumns: `repeat(${Math.min(3, answers.length)}, 1fr)` }}>
                  {answers.slice(0, 3).map((x) => (
                    <li key={x.name}>
                      <motion.span className="un-tile" initial={false} animate={{ opacity: x.done ? 1 : 0.35 }} transition={spring(0.5)}>
                        <Pic word={wordOf(x.name, x.word)} dark={dark} />
                      </motion.span>
                      <span>{x.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </MotionConfig>
  );
}

/** The words worth looking for on the page: long enough to mean something, without their endings. */
const wordsOf = (say: string): string[] => [...new Set((say.toLowerCase().match(/\p{L}{4,}/gu) || []).filter((w) => !/^(with|your|what|when|that|from|each|every|into|this|they|have|just|them|then|some|more|most)$/.test(w)).map((w) => (w.length > 5 ? w.replace(/(ings?|ies|ied|ed|es|er|s|e|y)$/, '') : w)))];

/* ---------- the last moments ---------- */

const nap = (ms: number): Promise<void> => new Promise((r) => window.setTimeout(r, ms));
// Read off Paint.ly's own film, where a finished picture does the same: 0.47 s. The movement is Motion's spring, with no bounce.
const GROW = 0.47;
// Out of the box it goes on the phone's own curve for a page that opens (moves.css): plain, so the graphics chip runs it by itself while the app under it
// starts (30 December 2026: a spring written as linear() is drawn by the page).
const OUT = { duration: 0.54, ease: [0.32, 0.72, 0, 1] as [number, number, number, number] };

/* ---------- a box opens, and their app is in it (25 December 2026) ----------
   The big one of the family the paper plane belongs to (pieces/Moment.tsx; Julian: "i want shit like that all over the place"). The box is Clx's,
   "Empty Box by ClxZero" (src/moments/box.json, Lottie Simple License). What rises out of it is no picture: it is their own app, at work, and it
   grows from there until it is the app. The spring is Motion's, with a bounce of a quarter. */
const BOX = { fold: 350, rise: 1000, word: 1650, dot: 1870, hold: 2750 };
/** The front of the drawing, from its back: the two walls near us and their flaps. What rises stands between the halves. */
const FRONT = [2, 3, 6, 7];
const half = (front: boolean): HTMLElement => Object.assign(document.createElement('div'), { className: 'bx-half ' + (front ? 'is-front' : 'is-back') });
async function boxHalf(el: HTMLElement, front: boolean): Promise<Film | null> {
  const f = await film('box', el, () => false);
  if (!f) return null;
  f.goToAndStop(22, true);
  el.querySelectorAll('[clip-path]').forEach((x) => x.removeAttribute('clip-path'));
  [...(el.querySelector('svg > g')?.children || [])].forEach((x, i) => FRONT.includes(i) !== front && ((x as SVGElement).style.visibility = 'hidden'));
  return f;
}

/**
 * The app is ready: the page they have been looking at grows until it is the app. The finished app's own first screen takes the place of the
 * designed one behind the line, the app is opened underneath, and only when it is there does the number say 100 and the page grow. So
 * nothing is empty for a moment, and nothing comes twice. The app is saved before any of this, and whatever goes wrong the app is open.
 */
export function openIt(id: string, html: string, open: () => void): void {
  const from = document.querySelector<HTMLElement>('.jn.jn-waiting');
  try {
    localStorage.removeItem(MARK); // it has arrived
  } catch {
    /* nothing was kept */
  }
  const stage = from?.querySelector<HTMLElement>('.un-stage');
  const win = from?.querySelector<HTMLElement>('.un-win');
  if (!from || !stage || !win || document.hidden) return open();
  const app = appEl();
  const calm = calmed();
  const two = !!from.querySelector('.un2');
  const make = (cls: string): HTMLElement => Object.assign(document.createElement('div'), { className: cls });
  const a = app.getBoundingClientRect();
  // Both halves of the box, drawn unseen while the app loads. Without them the page grows from where it stands, as before 0.96.
  const behind = make('bx-behind');
  const before = make('bx-before');
  const halves = [half(false), half(true)];
  behind.append(halves[0]);
  before.append(halves[1]);
  let films: Film[] = [];
  if (!calm) void Promise.all([boxHalf(halves[0], false), boxHalf(halves[1], true)]).then((x) => (gone ? x.forEach((f) => f?.destroy()) : x[0] && x[1] && (films = x as Film[])));
  const inApp = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { x: r.left - a.left - app.clientLeft, y: r.top - a.top - app.clientTop, w: r.width, h: r.height };
  };
  const over = make('un-over');
  over.setAttribute('aria-hidden', 'true');
  const ground = make('un-ground');
  const grow = make('un-grow');
  const page = document.createElement('iframe');
  page.setAttribute('sandbox', 'allow-scripts');
  page.tabIndex = -1;
  page.srcdoc = peekDoc(forWhom(html), {}, appSetup(id), appBrought(id), fontById(read<string | null>('app-font:' + id, null)), read<string | null>('app-accent:' + id, null), {
    foot: true,
    head: "<script>document.documentElement.classList.add('in-strip')</" + 'script>' + `<script>${MEASURE}<` + '/script>' + (kitOf(html) ? '' : STRIP),
  });
  grow.append(page);
  over.append(ground, grow);
  app.append(over);
  const s = inApp(win);
  const g = inApp(grow);
  const k = s.w / g.w;
  // It starts where the picture of it stands, from its own first content: the finished page may begin a little higher or lower than the
  // designed one did. Over a sheet it is as large as it will be already, and only moves up or down to its place.
  let top = -parseFloat(from.querySelector<HTMLElement>('.un')?.style.getPropertyValue('--cut') || '0') || 0;
  let set = false; // it is on the screen: from here on only the movement moves it
  const small = () => ({
    transform: `translate(${s.x - g.x}px, ${s.y - g.y - top * k}px) scale(${k})`,
    clipPath: `inset(${top}px 0px ${Math.max(0, g.h - top - s.h / k)}px 0px round ${two ? 0 : 14 / k}px)`,
  });
  Object.assign(grow.style, small());
  const hear = (e: MessageEvent) => {
    const d = e.data as { __un?: number; at?: unknown } | null;
    if (!page.contentWindow || e.source !== page.contentWindow || d?.__un !== 2 || set) return;
    const c = cutOf(d.at, g.h);
    if (c !== NO_CUT) top = c.top;
    Object.assign(grow.style, small());
  };
  window.addEventListener('message', hear);
  page.addEventListener('load', () => page.contentWindow?.postMessage({ __un: 2 }, '*'), { once: true });

  /** The screen as it stands at this moment, once more, over itself: what is behind the page, and what is in front of it. */
  const copy = () => {
    const only = (...keep: string[]): HTMLElement => {
      const c = from.cloneNode(true) as HTMLElement;
      c.querySelectorAll('iframe, .sr-only, .un-lit, .un-n > *').forEach((e) => e.remove());
      for (const x of c.querySelectorAll<HTMLElement>('.scr-top, .scr-foot, .un-name, .un-stage, .un-win, .un-rail, .un-say, .un-sheet')) x.style.visibility = keep.some((q) => x.matches(q)) ? 'visible' : 'hidden';
      over.append(c);
      return c;
    };
    const back = only('.scr-foot', '.un-say', '.un-stage'); // the page's own shadow, or the colour over it, and nothing on it
    back.classList.add('un-back');
    ground.after(back); // the app's own colour is behind it, so nothing of the app is seen twice while the page grows
    const front = only('.scr-top', '.un-name', two ? '.un-sheet' : '.un-rail');
    front.classList.add('un-front');
    const n = flow(97);
    (two ? front : back).querySelector('.un-n')?.append(n);
    const q = (x: string) => front.querySelector<HTMLElement>(x);
    const rail = q('.un-rail');
    // Under the line the paper of the drawing is still there, for the last three hundredths of the page: the line takes that away too.
    const rest = make('un-rest');
    rest.style.background = win.style.background;
    rail?.before(rest);
    const stand = (v: number) => {
      if (rail) rail.style.transform = `translateY(${v}%)`;
      rest.style.clipPath = `inset(${v}% 0% 0% 0%)`;
    };
    stand(97);
    return { back, front, n, stand, rail, sheet: q('.un-sheet'), top: ['.scr-top', '.un-name'].map(q).filter((e): e is HTMLElement => !!e) };
  };

  let gone = false;
  let opened = false;
  const end = () => {
    if (gone) return;
    gone = true;
    window.removeEventListener('message', hear);
    window.removeEventListener('hashchange', left);
    document.removeEventListener('visibilitychange', away);
    delete document.documentElement.dataset.un;
    over.remove();
    films.forEach((f) => f.destroy());
  };
  const show = () => {
    if (opened) return;
    opened = true;
    document.documentElement.dataset.un = 'cut'; // the browser's own change of screens is not to be seen (uncover.css)
    open();
  };
  const left = () => !location.hash.startsWith('#/t/') && end(); // they went somewhere else
  const away = () => document.hidden && (show(), end()); // the phone was put away: the app is there when it comes back
  window.addEventListener('hashchange', left);
  document.addEventListener('visibilitychange', away);
  /** The box, and the app out of it. Gives where the app stands then, for it to grow from. A tap goes straight on. */
  const unbox = async (was: HTMLElement[]) => {
    const name = read<Tool[]>('tools', []).find((t) => t.id === id)?.name || 'Your app';
    const said = make('bx-w');
    said.append(name + ' is ready', document.createElement('i'));
    before.append(said);
    over.append(behind, before);
    over.classList.add('is-box'); // the page stands between the two: it is never moved in the document, or it would load again
    over.removeAttribute('aria-hidden');
    said.setAttribute('role', 'status');
    let next = (): void => undefined;
    const tapped = new Promise<void>((ok) => (next = ok));
    over.addEventListener('click', next, { once: true });
    const b = inApp(halves[0]);
    /** Its picture this wide, its foot this far down the square of the drawing. */
    const card = (w: number, foot: number) => `translate(${b.x + b.w / 2 - w / 2 - g.x}px, ${b.y + (foot * b.h) / 300 - (g.h * w) / g.w - g.y}px) scale(${w / g.w})`;
    const clipPath = `inset(0px 0px 0px 0px round ${(0.14 * g.w).toFixed(1)}px)`;
    const [low, high] = [[(72 * g.w) / g.h, 214], [(205 * g.w) / g.h, 200]];
    const rise = written(0.6, 0.25);
    await Promise.all([animate(grow, { opacity: 0 }, { duration: 0.18 }), animate([behind, before], { opacity: [0, 1] }, { duration: 0.24 })]);
    if (gone) return null;
    Object.assign(grow.style, { transform: card(low[0], low[1]), clipPath });
    grow.classList.add('is-card');
    grow.style.setProperty('--edge', ((4 * g.h) / 205).toFixed(1) + 'px'); // as thick as the box's own lines
    let up = false;
    const run = animate(0, BOX.hold, {
      duration: BOX.hold / 1000,
      ease: 'linear',
      onUpdate: (t) => {
        films.forEach((f) => f.goToAndStop(22 + Math.max(0, Math.min(45.9, ((t - BOX.fold) / 1000) * 25)), true));
        said.style.opacity = String(Math.max(0, Math.min(1, (t - BOX.word) / 200)));
        if (up || t < BOX.rise) return;
        up = true;
        sfx('win');
        void haptic('light');
        grow.style.opacity = '1';
        void animate(grow, { transform: rise.map((p) => card(low[0] + (high[0] - low[0]) * p, low[1] + (high[1] - low[1]) * p)) }, { duration: (rise.length - 1) / 60, ease: 'linear' });
        void animate(said, { translate: ['0px 10px', '0px 0px'] }, { ...spring(0.3), delay: (BOX.word - BOX.rise) / 1000 });
        void animate(said.lastElementChild!, { scale: [0, 1] }, { type: 'spring', bounce: 0.4, visualDuration: 0.3, delay: (BOX.dot - BOX.rise) / 1000 });
      },
    });
    await Promise.race([run, tapped]);
    run.stop();
    if (gone) return null;
    grow.style.opacity = '1';
    // The full stop of the sentence is the one of the E over the app: it goes there as the page grows (lib/stop.ts).
    const mine = said.lastElementChild as HTMLElement;
    const strip = stripStop(app);
    const m = inApp(mine);
    if (strip && m.w) carry(app, { x: m.x + m.w / 2, y: m.y + m.h / 2, d: m.w }, strip.at, [mine, strip.el]);
    was.forEach((e) => e.remove());
    ground.style.opacity = '1';
    void animate([behind, before], { opacity: 0 }, { duration: 0.22, delay: 0.08 });
    grow.classList.add('is-off');
    return { transform: getComputedStyle(grow).transform, clipPath }; // tapped on its way up, it goes on from there
  };
  void (async () => {
    // Meanwhile the wait itself goes to 97: the checks have passed.
    await Promise.all([Promise.race([new Promise((r) => page.addEventListener('load', r, { once: true })), nap(2500)]).then(() => nap(330)), nap(620)]);
    if (gone) return;
    set = true;
    const c = copy();
    await animate(over, { opacity: [0, 1] }, { duration: 0.2 });
    if (gone) return;
    show();
    for (let i = 0; i < 90 && !document.querySelector('.ap-frame.is-loaded') && !gone; i++) {
      await nap(50);
      if (i === 14 && !document.querySelector('.ap-hosted')) return end(); // another screen stands there instead (a plan is over, it was switched off)
    }
    if (gone) return;
    await nap(200); // it fades in, under this
    const host = document.querySelector('.ap-hosted');
    if (gone || !host) return;
    ground.style.background = getComputedStyle(host).backgroundColor;
    // 100: the line leaves the foot of the page, and the page is whole.
    c.n.animated = false; // three figures in place of two do not roll: on the way it read 143 (seen on film, 23 December 2026)
    c.n.update(100);
    if (!films.length) sfx('win');
    // Its name and the way out go first, so that the name the strip has is never there beside this one.
    void animate(c.top, { opacity: 0 }, { duration: 0.2 });
    if (c.rail) void animate(c.rail, { opacity: 0 }, { duration: 0.2, delay: 0.3 }); // it has arrived: it does not lie over the page as that grows
    await Promise.race([animate(97, 100, { ...spring(0.3), onUpdate: c.stand }), nap(700)]);
    if (gone) return;
    const fade = two ? [c.back] : [c.back, c.front];
    // The box's paper comes over all of it; gone at the same time, the open app was seen through both (30 December 2026).
    if (!films.length) void animate(fade, { opacity: 0 }, { duration: 0.2 });
    if (!calm) {
      const how = films.length ? OUT : spring(GROW);
      const at = films.length ? await unbox([c.back, c.front]) : small();
      if (gone || !at) return;
      const page = animate(grow, { transform: [at.transform, 'translate(0px, 0px) scale(1)'], clipPath: [at.clipPath, 'inset(0px 0px 0px 0px round 0px)'] }, how);
      await Promise.race([Promise.all([page, c.sheet?.isConnected && animate(c.sheet, { transform: ['translateY(0%)', 'translateY(104%)'] }, how)]), nap(1200)]);
    }
    if (!gone) await Promise.race([animate(over, { opacity: 0 }, { duration: calm ? 0.2 : 0.12 }), nap(400)]);
  })()
    .catch(() => show())
    .finally(() => (show(), end()));
  window.setTimeout(() => (show(), end()), 16000); // whatever happens, the app is there
}
