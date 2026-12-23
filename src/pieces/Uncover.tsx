// The wait while an app is made, "the uncovering" (?wait=1 and ?wait=2, 23 December 2026). Julian on the one there is: "there's no percentage
// for the completion rate", and of its game: boring, not engaging. What is known about waiting is in the project's "Loading screen
// research"; the screens it is matched to are Photoroom's, where a line crosses your picture, and Uber Eats's, a scene over a sheet.
//
//   their own page is the biggest thing there is, with no phone round it. A line lies across it as far down as the app has come, so the
//   line and the number are the same fact (lib/percent.ts). Above it the page is clear, below it lies a cover in their look's colour that
//   a finger rubs away. A part that has really been written lights up once where it is on the page. The ball sits on the line.
//
// Nothing here moves by the clock: between two changes nothing is drawn at all. What it shows is handed in by screens/Journey.tsx, which
// knows what has come. The last seconds are openIt, below: the page grows until it is the app.
//
// No movement here is made up (Julian's rule, 23 December: "no animation is written from scratch"). Each starts from a published one, with
// our colours, sizes, words and speed, and nothing bounces:
//   the line and what it uncovers   Motion Primitives 0.1.0, ImageComparison (ibelick, MIT): a clip and a slider on one motion value
//   the cover a finger rubs away    Magic UI 3, ScratchToReveal (Dillion Verma, MIT): a canvas with a brush of 30 that takes away
//   the number                      NumberFlow 0.6.2 (Maxwell Barvian, MIT), as it comes
//   the words                       Motion Primitives 0.1.0, TextLoop (ibelick, MIT): 20 up and out, 20 up and in, 0.3 s
//   the sparks                      Magic UI, SparklesText (Magic UI, MIT): its star, 0.8 s
//   what drives them all            Motion 15.0.3 (Motion, MIT): springs with a bounce of 0
//
// Only on a link that asks for it, and fetched only then (screens/Journey.tsx). None of this, nor uncover.css, Motion or NumberFlow, is in the
// iPhone app while Julian has not picked.
import '../uncover.css';
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform } from 'motion/react';
import NumberFlow from 'number-flow';
import { type CSSProperties, type ReactElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fontById } from '../lib/fonts';
import { forWhom } from '../lib/host';
import { kitOf } from '../lib/kit';
import { STRIP, appBrought, appSetup, contrast, peekDoc } from '../lib/make';
import { sfx } from '../lib/sound';
import { read } from '../lib/store';
import { cx } from '../lib/util';
import { LineIcon } from '../ui/icons';
import { appEl } from '../ui/kit';

/** One step that really runs, for the bars of ?wait=2. `say` is what stands there while it does. */
export type Step = { say: string; done: boolean };
export type Wait = {
  way: '1' | '2';
  /** The app being made, by its name on this phone: what has been rubbed clear, and how far it had come, belong to it. */
  id: string;
  name: string;
  /** The designed page in its frame, or the drawing of the look they picked while there is no page. */
  page: ReactElement | null;
  bg: string;
  ink: string;
  acc: string;
  acc2: string;
  /** How far it is (lib/percent.ts), and whether it is still being made, being checked, or has passed. */
  pct: number;
  at: 'made' | 'check' | 'passed';
  /** The parts that are in it by now, in the order they came, and how many of them were there from the start. */
  parts: string[];
  had: number;
  /** What stands in place of the last part: no signal, something put right, the checks. */
  say: string;
  /** Said once each at the start, before the first part: only what is true of this one. */
  facts: string[];
  steps: Step[];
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
while(best&&(best.textContent||'').trim()&&best.parentElement&&best.parentElement!==document.body){r=best.parentElement.getBoundingClientRect();if(r.height>H*.26)break;best=best.parentElement}
r=best&&best.getBoundingClientRect();parent.postMessage({__un:1,id:d.id,r:r?[r.left,r.top,r.width,r.height]:null},'*')})`;
/** What Journey puts in the designed page: it stands as it will under our strip, which has the app's name, so the name never moves. */
export const PAGE = { head: `<script>document.documentElement.classList.add('in-strip');${FIND}<` + '/script>' };

type Shot = { key: string; runs: boolean; doc: string };
/** The page, and the next one behind it until that has drawn itself: a page that is redrawn while it is designed never blinks. */
function Frames({ page, onPage }: { page: ReactElement | null; onPage: (w: Window | null) => void }) {
  const f = page?.type === 'iframe' ? (page.props as { sandbox: string; srcDoc: string }) : null;
  // A picture of a page may run nothing at all, a page on the kit its scripts. Each has its frame written out below, so what a frame may do
  // is never worked out as it runs (scripts/check-catalog.mjs).
  const { sandbox: box = '', srcDoc: doc = '' } = f || {};
  const [now, setNow] = useState<Shot | null>(null);
  const next: Shot | null = f && doc !== now?.doc ? { key: doc.length + ':' + doc.slice(-60), runs: box !== '', doc } : null;
  const wait = useRef(0);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const both = [now, next].filter((x): x is Shot => !!x);
  return (
    <>
      {!now && !f && page}
      {both.map((x) => {
        const seen = (e: { currentTarget: HTMLIFrameElement }) => {
          if (x === now) return;
          const w = e.currentTarget.contentWindow;
          window.clearTimeout(wait.current);
          wait.current = window.setTimeout(() => (setNow(x), onPage(w)), 90); // its first picture is on the glass by then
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

/* ---------- the cover: Magic UI's ScratchToReveal, on a page of any size ---------- */

const rubbed = new Map<string, number[]>(); // x and y of every touch, as a share of the page; a break is a pair of -1
const BRUSH = 30;
/** Its brush: what it goes over is taken away. A quick finger is seen only every few points, so they are joined. */
function rub(c: CanvasRenderingContext2D, from: [number, number] | null, to: [number, number]): void {
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = 1;
  c.lineWidth = BRUSH * 2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(...(from || to));
  c.lineTo(to[0] + (from ? 0 : 0.01), to[1]);
  c.stroke();
  c.globalCompositeOperation = 'source-over';
}
/** The whole cover again, with what has been rubbed away: when it is first there, and when its size changes. */
function lay(c: CanvasRenderingContext2D, w: number, h: number, colours: [string, string], id: string): void {
  c.clearRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, colours[0]);
  g.addColorStop(1, colours[1]);
  c.globalAlpha = 0.82; // the shapes of the page just show
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  const all = rubbed.get(id) || [];
  let was: [number, number] | null = null;
  for (let i = 0; i < all.length; i += 2) {
    const at: [number, number] = [all[i] * w, all[i + 1] * h];
    if (all[i] >= 0) rub(c, was, at);
    was = all[i] < 0 ? null : at;
  }
}
/** The cover, from its top to its foot: their look's own colour, made paler on a light page and deeper on a dark one, so that the line, in
 *  the full colour, is the strongest thing on the screen (on Photoroom's the picture under the line is a calm blue and the line is violet). */
const coverOf = (acc: string, bg: string, dark: boolean): [string, string] => (dark ? [mix(acc, bg, 0.36), mix(acc, bg, 0.5)] : [mix(acc, '#ffffff', 0.42), mix(acc, '#ffffff', 0.3)]);

/* ---------- the ball ---------- */

const BALL = 14; // half of 28
/** Where the ball belongs when the app has come this far: as far along the line as the line is down the page. */
const along = (v: number, w: number): number => BALL + (v / 100) * (w - 2 * BALL);
const Seam = () => (
  <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
    <path d="M1 14Q14 21 27 14" />
  </svg>
);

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

const RUB = 'Rub the colour away';
const RUBS = 'wait-rubbed'; // they have rubbed one clear before, so nobody tells them how
const knows = (): boolean => {
  try {
    return localStorage.getItem(RUBS) === '1';
  } catch {
    return true;
  }
};
const calmed = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Magic UI's star, 21 across.
const STAR =
  'M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z';

export function Uncover(o: Wait) {
  const { way, id, name, page, bg, ink, acc, pct, at, parts, had, steps } = o;
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const frame = useRef<Window | null>(null);
  const size = useRef({ w: 0, h: 0, k: 1 });
  const [box, setBox] = useState({ w: 0, h: 0 }); // the page as the phone will show it: the whole width, from under our strip to the foot
  const [taught, setTaught] = useState(knows);
  const calm = calmed();
  const said = useSaid(taught || way === '2' ? o : { ...o, facts: [RUB, ...o.facts] });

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

  // ImageComparison's one value, with its slider lying down: the clip, the line and the ball all follow it.
  const pos = useMotionValue(floor);
  const nudge = useMotionValue(0); // how far a tap has rolled the ball from where it belongs
  const wide = useMotionValue(370);
  const tall = useMotionValue(531);
  const clip = useTransform(() => `inset(${pos.get()}% 0% 0% 0%)`);
  const lineY = useTransform(() => (pos.get() / 100) * tall.get());
  const ballX = useTransform(() => along(pos.get(), wide.get()) - BALL + nudge.get());
  const ballY = useTransform(() => (pos.get() / 100) * tall.get() - 2 * BALL - 2);
  const turn = useTransform(() => ((ballX.get() / BALL) * 180) / Math.PI);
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
      const now = { w: el.clientWidth, h: el.clientHeight, k: el.clientWidth / whole.w };
      const same = now.w === size.current.w && now.h === size.current.h;
      size.current = now;
      wide.set(now.w);
      tall.set(now.h);
      el.style.setProperty('--k', String(now.k));
      const c = cv.current;
      if (!c || (same && c.width)) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(now.w * dpr);
      c.height = Math.round(now.h * dpr);
      const x = c.getContext('2d');
      x?.scale(dpr, dpr);
      if (x) lay(x, now.w, now.h, coverOf(strong, bg, dark), id);
    };
    size.current = { w: 0, h: 0, k: 1 };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [strong]); // eslint-disable-line react-hooks/exhaustive-deps

  // A part that has gone in lights up where it is on the page, once. One that is nowhere on the first screen is only said.
  const [lit, setLit] = useState<(Spot & { n: number }) | null>(null);
  const seen = useRef(parts.length);
  useEffect(() => {
    const more = parts.length > seen.current && parts.length > had;
    seen.current = parts.length;
    if (more) frame.current?.postMessage({ __un: 1, id: parts.length, w: wordsOf(parts[parts.length - 1]) }, '*');
  }, [parts.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      const d = e.data as { __un?: number; id?: number; r?: number[] } | null;
      if (!frame.current || e.source !== frame.current || !d || d.__un !== 1 || !Array.isArray(d.r)) return;
      const [x, y, w, h] = d.r.map((n) => (typeof n === 'number' && Number.isFinite(n) ? n * size.current.k : 0));
      const { w: W, h: H } = size.current;
      const down = root.current?.querySelector<HTMLElement>('.un-win iframe')?.offsetTop || 0; // over a sheet the page begins lower
      if (w < 8 || h < 8 || y + down + h / 2 > H - 4) return; // more than half of it is past the foot of the page
      const left = Math.max(4, x);
      const up = Math.max(4, y + down);
      setLit({ x: left, y: up, w: Math.min(W - 4, x + w) - left, h: Math.min(H - 4, y + down + h) - up, n: Number(d.id) || 0 });
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, []);

  // A finger rubs the cover away, and it stays away. A tap on the ball rolls it a little way along the line, and it comes home.
  const finger = useRef<{ id: number; at: [number, number]; ball: boolean } | null>(null);
  const where = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = (top.current as HTMLElement).getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const clear = (from: [number, number] | null, to: [number, number]) => {
    const { w, h } = size.current;
    const c = cv.current?.getContext('2d');
    if (!c) return;
    const all = rubbed.get(id) || [];
    if (!from) all.push(-1, -1);
    if (all.length < 9000) all.push(to[0] / w, to[1] / h);
    rubbed.clear(); // one app at a time
    rubbed.set(id, all);
    rub(c, from, to);
    if (taught || !from) return;
    setTaught(true);
    try {
      localStorage.setItem(RUBS, '1');
    } catch {
      /* then they are told again the next time */
    }
  };
  const roll = (x: number) => {
    if (calm) return;
    const home = along(pos.get(), size.current.w);
    const way = x > home + nudge.get() ? -1 : 1; // away from the finger
    const room = way > 0 ? size.current.w - BALL - home : home - BALL;
    sfx('tap');
    void animate(nudge, way * Math.min(72, room > 30 ? room : 0) || -way * 72, spring(0.4)).then(() => animate(nudge, 0, spring(0.6)));
  };
  const down = (e: React.PointerEvent) => {
    if (finger.current && finger.current.id !== e.pointerId) return; // a second finger rubs nothing: the first goes on
    const p = where(e);
    if (way === '2') return; // nothing to touch there
    const ball = Math.hypot(p[0] - ballX.get() - BALL, p[1] - ballY.get() - BALL) < 30;
    finger.current = { id: e.pointerId, at: p, ball };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* gone already */
    }
    if (!ball) clear(null, p);
  };
  const drag = (e: React.PointerEvent) => {
    const f = finger.current;
    if (!f || f.id !== e.pointerId) return;
    const p = where(e);
    if (f.ball && Math.hypot(p[0] - f.at[0], p[1] - f.at[1]) < 12) return;
    clear(f.ball ? null : f.at, p);
    finger.current = { ...f, at: p, ball: false };
  };
  const up = (e: React.PointerEvent) => {
    const f = finger.current;
    if (f?.id !== e.pointerId) return;
    finger.current = null;
    if (f.ball && e.type === 'pointerup') roll(f.at[0]);
  };

  const tenth = Math.floor(goal / 10) * 10;
  const seenAs = { ['--acc' as string]: strong, ['--pw' as string]: box.w + 'px', ['--ph' as string]: box.h + 'px' } as CSSProperties;
  const now = steps.findIndex((s) => !s.done);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div ref={root} className={cx('un', way === '2' && 'un2', dark && 'is-dark')} style={seenAs} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <h2 className="sr-only">Making {name}</h2>
        {/* VoiceOver hears each tenth, not each letter. */}
        <span className="sr-only" role="status">
          {`${tenth} percent`}
        </span>
        <i className="un-probe" aria-hidden="true" />
        <div className="un-room" aria-hidden="true">
          <div ref={stage} className="un-stage">
            <div className="un-win" style={{ background: bg }}>
              <Frames page={page} onPage={(w) => void (frame.current = w)} />
            </div>
            <div ref={top} className="un-top" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}>
              {way === '1' && <motion.canvas ref={cv} className="un-cover" style={{ clipPath: clip }} />}
              {lit && (
                <motion.i key={lit.n} className="un-lit" style={{ left: lit.x, top: lit.y, width: lit.w, height: lit.h }} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.19, 0.81, 1] }}>
                  {!calm &&
                    [0.7, 0.45, 0.3].map((scale, i) => (
                      <motion.svg key={i} viewBox="0 0 21 21" width="21" height="21" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, scale, 0], rotate: [75, 120, 150] }} transition={{ duration: 0.8, delay: 0.2 + i * 0.15 }}>
                        <path d={STAR} />
                      </motion.svg>
                    ))}
                </motion.i>
              )}
              {way === '1' && <motion.i className="un-line" style={{ y: lineY }} />}
              {way === '1' && (
                <motion.i className="un-ball" style={{ x: ballX, y: ballY }}>
                  <motion.span style={{ rotate: turn }}>
                    <Seam />
                  </motion.span>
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
            <Num value={goal} />
            <Words text={o.say || (now < 0 ? 'Opening it' : steps[now].say)} />
            <span className="un-bars" aria-hidden="true">
              {steps.map((s, i) => (
                <i key={i} className={s.done ? 'is-done' : i === now ? 'is-now' : undefined} />
              ))}
            </span>
            <ul className="un-list">
              <AnimatePresence initial={false} mode="popLayout">
                {parts
                  .slice(-4)
                  .reverse()
                  .map((x) => (
                    <motion.li key={x} layout={!calm} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring(0.4)}>
                      <LineIcon name="check" size={18} />
                      <span>{x}</span>
                    </motion.li>
                  ))}
              </AnimatePresence>
            </ul>
          </div>
        )}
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
  const top = from?.querySelector<HTMLElement>('.un-top');
  if (!from || !stage || !top || document.hidden) return open();
  const app = appEl();
  const calm = calmed();
  const two = !!from.querySelector('.un2');
  const make = (cls: string): HTMLElement => Object.assign(document.createElement('div'), { className: cls });
  const a = app.getBoundingClientRect();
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
    head: "<script>document.documentElement.classList.add('in-strip')</" + 'script>' + (kitOf(html) ? '' : STRIP),
  });
  grow.append(page);
  over.append(ground, grow);
  app.append(over);
  const s = inApp(stage);
  const g = inApp(grow);
  const k = s.w / g.w;
  // Over a sheet it stands where it will be already, and only the sheet is in front of it.
  const small = { transform: `translate(${s.x - g.x}px, ${s.y - g.y}px) scale(${k})`, clipPath: `inset(0px 0px ${g.h - s.h / k}px 0px round ${14 / k}px)` };
  if (!two) Object.assign(grow.style, small);

  /** The screen as it stands at this moment, once more, over itself: what is behind the page, and what is in front of it. */
  const copy = () => {
    const only = (...keep: string[]): HTMLElement => {
      const c = from.cloneNode(true) as HTMLElement;
      c.querySelectorAll('iframe, .sr-only, .un-lit, .un-n > *').forEach((e) => e.remove());
      for (const x of c.querySelectorAll<HTMLElement>('.scr-top, .scr-foot, .un-win, .un-top, .un-say, .un-sheet')) if (!keep.some((q) => x.matches(q))) x.style.visibility = 'hidden';
      over.append(c);
      return c;
    };
    const back = only('.scr-foot', '.un-say', '.un-win');
    if (!two) (back.querySelector('.un-win') as HTMLElement).style.visibility = 'hidden';
    back.classList.add('un-back');
    ground.after(back); // the app's own colour is behind it, so nothing of the app is seen twice while the page grows
    const front = only('.scr-top', two ? '.un-sheet' : '.un-top');
    front.classList.add('un-front');
    const cover = top.querySelector<HTMLCanvasElement>('.un-cover');
    if (cover) front.querySelector<HTMLCanvasElement>('.un-cover')?.getContext('2d')?.drawImage(cover, 0, 0);
    const n = flow(97);
    (two ? front : back).querySelector('.un-n')?.append(n);
    const q = (x: string) => front.querySelector<HTMLElement>(x);
    const stand = (v: number) => {
      const y = (v / 100) * s.h;
      const x = along(v, s.w) - BALL;
      const set = (e: HTMLElement | null, style: Partial<CSSStyleDeclaration>) => void (e && Object.assign(e.style, style));
      set(q('.un-cover'), { clipPath: `inset(${v}% 0% 0% 0%)` });
      set(q('.un-line'), { transform: `translateY(${y}px)` });
      set(q('.un-ball'), { transform: `translate(${x}px, ${y - 2 * BALL - 2}px)` });
      set(q('.un-ball > span'), { transform: `rotate(${((x / BALL) * 180) / Math.PI}deg)` });
    };
    stand(97);
    return { back, front, n, stand, sheet: q('.un-sheet') };
  };

  let gone = false;
  let opened = false;
  const end = () => {
    if (gone) return;
    gone = true;
    window.removeEventListener('hashchange', left);
    document.removeEventListener('visibilitychange', away);
    delete document.documentElement.dataset.un;
    over.remove();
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
  void (async () => {
    // Meanwhile the wait itself goes to 97: the checks have passed.
    await Promise.all([Promise.race([new Promise((r) => page.addEventListener('load', r, { once: true })), nap(2500)]).then(() => nap(90)), nap(620)]);
    if (gone) return;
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
    sfx('win');
    await Promise.race([animate(97, 100, { ...spring(0.3), onUpdate: c.stand }), nap(700)]);
    if (gone) return;
    const fade = [c.back, ...(two ? [c.front.querySelector('.scr-top') as HTMLElement, c.front.querySelector('.un-top') as HTMLElement] : [c.front])];
    void animate(fade, { opacity: 0 }, { duration: 0.2 });
    if (!calm) {
      const how = spring(GROW);
      await Promise.race([two && c.sheet ? animate(c.sheet, { transform: ['translateY(0%)', 'translateY(104%)'] }, how) : animate(grow, { transform: [small.transform, 'translate(0px, 0px) scale(1)'], clipPath: [small.clipPath, 'inset(0px 0px 0px 0px round 0px)'] }, how), nap(1200)]);
    }
    if (!gone) await Promise.race([animate(over, { opacity: 0 }, { duration: calm ? 0.2 : 0.12 }), nap(400)]);
  })()
    .catch(() => show())
    .finally(() => (show(), end()));
  window.setTimeout(() => (show(), end()), 11000); // whatever happens, the app is there
}
