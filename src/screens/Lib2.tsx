// The library's other looks, and the way every card turns into its app and back (23 December 2026).
//
// `Stage` is everybody's: App.tsx puts it up in place of the library and of an open app. An app grows out of the picture on its card and goes back into it,
// can be caught on the way with a finger, and only place, size and see-through ever change.
//
// The looks are picked with the button beside You (LookButton in Home.tsx), from three apps on. The one everybody starts with is Home.tsx's own.
//   1  Pictures: Apple Journal's feed ("All Entries")
//   2  Latest: Flighty, the last app over the whole top, a sheet over it with the others
//   3  Full page: Apple TV, one app at a time
//   4  List: a plain list
// Julian asked us to stop inventing and to match one real screen "spacing, sizes, layout and movement piece by piece". The numbers and what differs from
// them, with the reason, are in docs/notes/our-screens.md, "The library's looks". Layout and movement are taken from them, never a picture, a name, a
// colour or a word.
//
// What works is shared with the look everybody starts with (Home.tsx): holding, removing, renaming, Make another, the bar. New here are the picture on a card
// (lib/cuts.ts) and the line under a name (lib/fact.ts).
import '../lib2.css';
import { MotionConfig, animate, motion, useDragControls, useMotionValue } from 'motion/react';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CUT, CUT_S } from '../lib/cuts';
import { factOf, openedOf } from '../lib/fact';
import { drawn, keptAs, useKept } from '../lib/plans';
import { go, moveYourself, moves, movingOn, type Route, useSettled } from '../lib/router';
import { useHidden } from '../lib/report';
import { sfx } from '../lib/sound';
import { PEEK_TOP, markOf, sigOf, stillNow, useStill } from '../lib/still';
import { read, useStore, write } from '../lib/store';
import { getTools } from '../lib/tools';
import { modelIdOf } from '../lib/tour';
import { cx } from '../lib/util';
import { StillFrame } from '../pieces/Still';
import { isModel } from '../lib/models';
import type { Tool } from '../recipe/types';
import { Blob } from '../ui/kit';
import { AnimName, AnotherRow, AppPeek, CardOptions, HID, Home, HoldMenu, LibFoot, LibTop, type LibLook, PEEK_W, askHold, drawLibrary, markStyle, useCards, useFirstPlans, useHold, useLib, useLook } from './Home';
import { useCalmFrame } from './Journey';
import { LockMark, PlanLine } from './Locked';
import { ToolHost } from './ToolHost';

const NONE: Record<string, unknown> = {};
const OPENED = 'lib-opened'; // when each app was last opened, on this phone only: the line under its name says it
const Which = createContext<LibLook>('1'); // the look that is drawn
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- the picture on a card ----------

/** An app's kept picture for a card, and whether it is of what is saved now. */
function useShot(tool: Tool) {
  const html = drawn(useKept(tool.id));
  const font = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const mark = useMemo(() => markOf(html, font, accent), [html, font, accent]);
  const still = useStill(tool.id, mark);
  const data = useStore<Record<string, unknown>>('d:' + tool.id, NONE);
  // An app that can be locked has no picture kept of it (markOf in lib/still.ts), and nothing out of it stands on its card: our own drawing of its kind
  // does, and the line says when it was opened.
  return { html, still, data, locked: !!html && !mark };
}

/** How wide a thing is, and again whenever that changes. */
function useWidth(ref: React.RefObject<HTMLElement | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setW(el.offsetWidth);
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [ref]);
  return w;
}

/** The app's best thing on its own colour, filling whatever holds it. When a newer picture comes it fades in over the old one, which then goes. `size`:
 *  how large the page inside it is laid out, in the app's own points. */
export function Shot({ tool, size = CUT, soon, clear }: { tool: Tool; size?: { w: number; h: number }; soon?: boolean; clear?: boolean }) {
  const { still, locked, html } = useShot(tool);
  const look = useLook(tool);
  const ours = locked ? modelIdOf(html) : '';
  const ref = useRef<HTMLSpanElement>(null);
  const w = useWidth(ref);
  const page = useMemo(() => (clear ? bare(still?.pic || '') : still?.pic || ''), [still, clear]);
  const [had, setHad] = useState<{ k: number; page: string }[]>(page ? [{ k: 0, page }] : []);
  const [up, setUp] = useState(-1);
  useEffect(() => {
    if (page) setHad((l) => (l[l.length - 1]?.page === page ? l : [...l.slice(-1), { k: (l[l.length - 1]?.k ?? -1) + 1, page }]));
  }, [page]);
  useEffect(() => {
    if (had.length < 2 || up < had[had.length - 1].k) return;
    const t = window.setTimeout(() => setHad((l) => l.slice(-1)), 260);
    return () => window.clearTimeout(t);
  }, [had, up]);
  const art = !!ours && isModel(ours);
  const mark = !art && !page && (!still || still.pic === '' || !look.app); // nothing drawn yet, or an app with no drawing and no number on its first screen
  return (
    <span className="lb-shot" ref={ref} data-up={up >= 0 || art ? '' : undefined} data-mid={still?.mid} style={{ background: look.app ? still?.bg || look.bg : undefined }} data-hue={look.app ? undefined : tool.look.hue || undefined} aria-hidden="true">
      {art && <img className="lb-ours" src={poster('kit-' + ours) + '.webp'} alt="" draggable={false} />}
      {mark &&
        (look.app ? (
          (still || locked) && (
            <span className="lb-mark" style={{ color: look.acc, fontFamily: look.face }}>
              {look.mark}
              <i />
            </span>
          )
        ) : (
          <span className="lb-mark">
            <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={96} />
          </span>
        ))}
      {w > 0 &&
        had.map((x) => (
          <StillFrame key={x.k} page={x.page} wait={soon} onUp={() => setUp((n) => Math.max(n, x.k))} className={cx('lb-page', (up >= x.k || x === had[0]) && 'is-up')} style={{ width: size.w, height: size.h, transform: `scale(${w / size.w})` }} />
        ))}
    </span>
  );
}

const poster = (key: string): string => `${import.meta.env.BASE_URL}posters/${key}`;
const fills = (page: string): boolean => page.includes('[data-lb-on]{overflow:hidden!important;position:fixed'); // a card of the app's own, to the picture's edges
// See-through. (A frame whose page and whose place disagree about dark mode is painted solid by the browser: both say light, here and in lib2.css.)
const bare = (page: string): string => page.replace(/html,body\{background:[^}]*\}/, 'html{color-scheme:light!important}html,body{background:transparent!important}');
/** Which app of version 3 is on the screen, for our name over it: dark words on a pale one. */
const here = (el: HTMLElement): void => {
  el.dataset.on = '';
  const n = Math.round(el.scrollLeft / (el.clientWidth || 1));
  [...el.children].forEach((c, i) => c.toggleAttribute('data-here', i === n));
};
/** A colour, or the last one of several, that dark words stand on. */
const solid = (c = ''): string => (c.match(/rgb\([^)]*\)/g) || []).pop() || (/^#[\da-f]{6}$/i.test(c) ? `rgb(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(', ')})` : '');
const pale = (c = ''): boolean => {
  const n = solid(c).match(/[\d.]+/g)?.map(Number);
  return !n || n[0] * 0.299 + n[1] * 0.587 + n[2] * 0.114 > 190;
};
/** The same picture where the place is taller than it is (versions 2 and 3): the app's drawing on its own colour, which goes on above and below it. A card
 *  that fills the picture stands on itself, out of focus, as a player stands a cover on its colours. */
function Tall({ tool, soon }: { tool: Tool; soon?: boolean }) {
  const { still, locked } = useShot(tool);
  const look = useLook(tool);
  const page = still?.pic || '';
  const full = fills(page);
  const on = still?.bg || look.bg;
  const light = pale(on); // a pale app darkens into its accent at the foot, a dark or a bright one into its own colour
  return (
    <span className={cx('lb-tall', full && 'is-full', locked && 'is-ours', !full && !locked && look.app && light && 'is-pale')} style={{ background: look.app ? still?.bg || look.bg : undefined, ['--deep' as string]: light ? `color-mix(in srgb, ${look.acc || '#333'} 58%, #000)` : `color-mix(in srgb, ${solid(on)} 72%, #000)` }} aria-hidden="true">
      {full && (
        <span className="lb-far">
          <StillFrame key={page.length} page={page} className="lb-farpage" style={{ width: CUT.w, height: CUT.h }} />
        </span>
      )}
      <span className="lb-pic">
        <Shot tool={tool} soon={soon} clear={!full} />
      </span>
    </span>
  );
}

/** Takes the pictures that are out of date, one app at a time, unseen, once nothing moves: the app runs for a moment with what is saved in it and is asked
 *  for its picture (AppPeek in Home.tsx). While an app is open (`open`) its own picture is taken again a moment after something was saved in it, so the card
 *  it goes back into has it already. */
function Taker({ tools, open }: { tools: Tool[]; open: boolean }) {
  const settled = useSettled();
  const [old, setOld] = useState<Record<string, string>>({}); // what is saved in each app whose picture is of something else
  const last = useRef(0); // when one was last begun: an app that saves every second (a timer) is not run again every second
  const next = settled ? tools.find((t) => old[t.id]) : undefined;
  return (
    <>
      {settled && tools.map((t) => t.def === 'app' && <Watch key={t.id} tool={t} onOld={(sig) => setOld((o) => (sig && (o[t.id] || '').replace(/~+$/, '') === sig ? o : { ...o, [t.id]: sig }))} />)}
      {next && <Take key={next.id + old[next.id]} tool={next} open={open} last={last} onLate={() => setOld((o) => ({ ...o, [next.id]: (o[next.id] || '').endsWith('~~') ? '' : o[next.id] + '~' }))} />}
    </>
  );
}
function Watch({ tool, onOld }: { tool: Tool; onOld: (sig: string) => void }) {
  const { still, data, locked } = useShot(tool);
  const off = useHidden(tool.id) || locked;
  useEffect(() => {
    const sig = sigOf(data);
    onOld(off || still?.sig === sig ? '' : sig);
  }, [still, data, off]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
function Take({ tool, open, last, onLate }: { tool: Tool; open: boolean; last: { current: number }; onLate: () => void }) {
  const { still } = useShot(tool);
  const [on, setOn] = useState(false);
  useEffect(() => {
    // A moment after the last thing was saved, so that somebody who is in the middle of something has the whole phone to themselves.
    const wait = open && Date.now() - last.current < 8000 ? 4000 : still ? 900 : open ? 2500 : 60;
    const t = window.setTimeout(() => ((last.current = Date.now()), setOn(true)), wait);
    const late = window.setTimeout(onLate, 9000 + wait); // it never answered: again, three times in all, and then not before they come back
    return () => (window.clearTimeout(t), window.clearTimeout(late));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return on ? (
    <div className="ap-sit" aria-hidden="true">
      <AppPeek tool={tool} n={0} unseen={open} />
    </div>
  ) : null;
}

// ---------- a card ----------

/** The one line under a name: something true from what is saved, or when it was last opened. */
function useFact(tool: Tool): string {
  const { html, data, locked } = useShot(tool);
  const opened = useStore<Record<string, number>>(OPENED, NONE as Record<string, number>)[tool.id];
  const [, tick] = useState(0); // another day, or an hour later, when they come back to it
  useEffect(() => {
    const again = () => document.hidden || tick((n) => n + 1);
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, []);
  const id = useMemo(() => modelIdOf(html), [html]);
  return (!locked && factOf(isModel(id) ? id : '', data)) || openedOf(opened, tool.made);
}

const openApp = (tool: Tool): void => {
  sfx('tap');
  go('t/' + tool.id);
};

/** One app. `kind`: the wide card with its picture over its name, or the low one of a long library with the picture on the left. */
function AppCard({ tool, kind, n }: { tool: Tool; kind: 'wide' | 'low' | 'row' | 'tile' | 'full'; n: number }) {
  const lib = useContext(Which);
  const hidden = useHidden(tool.id);
  const fact = useFact(tool);
  const ref = useRef<HTMLDivElement>(null);
  const hold = useHold(tool, 'ban');
  const line = hidden ? HID : fact;
  return (
    <div
      ref={ref}
      className={cx('lb-card', 'is-' + kind, hidden && 'is-hid')}
      data-tid={tool.id}
      {...hold}
      onPointerDown={(e) => void ((e.target as Element).closest('.lb-dots') || hold.onPointerDown(e))}
    >
      <button type="button" className="lb-open" onClick={() => openApp(tool)} aria-label={`Open ${tool.name}. ${line}`}>
        {kind === 'full' ? (
          <Tall tool={tool} soon={n < 2} />
        ) : (
          <span className="lb-pic">
            <Shot tool={tool} size={kind === 'low' || kind === 'row' ? CUT_S : CUT} soon={n < 4} />
          </span>
        )}
        <span className="lb-text">
          <span className="lb-name">
            <AnimName text={tool.name} />
          </span>
          <span className="lb-fact">{line}</span>
          {kind === 'full' && <span className="lb-go">Open</span>}
        </span>
        <LockMark id={tool.id} /> {/* PAY: only on a locked one */}
      </button>
      {(kind !== 'tile' || lib === '3') && (
        <button type="button" className="lb-dots" aria-label={'More for ' + tool.name} onClick={() => ref.current && askHold({ tool, rect: ref.current.getBoundingClientRect(), kind: 'ban' })}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
            <circle cx="5.6" cy="12" r="1.9" />
            <circle cx="12" cy="12" r="1.9" />
            <circle cx="18.4" cy="12" r="1.9" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** One app in the plain list: its mark, its name and its one true line. */
function Line({ tool }: { tool: Tool }) {
  const look = useLook(tool);
  const hidden = useHidden(tool.id);
  const fact = useFact(tool);
  const hold = useHold(tool, 'ban');
  const line = hidden ? HID : fact;
  return (
    <button type="button" className={cx('lb-line', hidden && 'is-hid')} data-tid={tool.id} {...hold} onClick={() => openApp(tool)} aria-label={`Open ${tool.name}. ${line}`}>
      {look.app ? (
        <span className="lb-mk h-mk" style={markStyle(look.acc)} aria-hidden="true">
          <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
            {look.mark}
            <i />
          </span>
        </span>
      ) : (
        <span className="lb-mk" data-hue={tool.look.hue || undefined} aria-hidden="true">
          <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={36} />
        </span>
      )}
      <span className="lb-text">
        <span className="lb-name">
          <AnimName text={tool.name} />
        </span>
        <span className="lb-fact">{line}</span>
      </span>
      <LockMark id={tool.id} /> {/* PAY: only on a locked one */}
    </button>
  );
}

// ---------- the library ----------

/** Which cards are large: all of them up to three apps, then the first two. When one is taken out the others keep the size they have, so nothing under a
 *  finger grows: they are shared out again when an app has been opened or made. */
function useWide(all: Tool[], last: string): (id: string) => boolean {
  const was = useRef<{ last: string; ids: string[]; low: Set<string> } | null>(null);
  const ids = all.map((t) => t.id);
  const w = was.current;
  if (!w || w.last !== last || ids.some((id) => !w.ids.includes(id))) was.current = { last, ids, low: new Set(ids.length > 3 ? ids.slice(2) : []) };
  const low = was.current!.low;
  return (id) => !low.has(id);
}

function Lib2({ tools, ai, look }: { tools: Tool[]; ai: boolean; look: LibLook }) {
  const lastId = useStore<string>('last-open', '');
  const newest = tools.slice().reverse();
  const last = newest.find((t) => t.id === lastId);
  const all = last ? [last, ...newest.filter((t) => t !== last)] : newest;
  useCalmFrame();
  useFirstPlans(all);
  const cards = useCards(tools, ai);
  const wide = useWide(all, lastId);
  const top = <LibTop n={tools.length} />;
  const plan = <PlanLine />; // PAY: one line, only when there is something to know about the plan
  const another = <AnotherRow picks={cards} tools={all} />;
  return (
    <Which.Provider value={look}>
      <div className={cx('scr h-v2 h-lib2 lb', 'v' + look)}>
        <div className="scr-body lb-scroll" onScroll={(e) => e.currentTarget.parentElement?.toggleAttribute('data-down', e.currentTarget.scrollTop > (look === '2' ? e.currentTarget.clientHeight * 0.34 : look === '3' ? e.currentTarget.clientHeight * 0.72 : 6))}>
          {look === '2' ? (
            <>
              {/* The one opened last, over the whole top; it is the first in the list on the sheet as well, which is how it is named and held. */}
              <div className="lb-hero" data-hero={all[0].id} onClick={() => openApp(all[0])} aria-hidden="true">
                <Tall tool={all[0]} soon />
              </div>
              <div className="lb-sheet">
                {top}
                {plan}
                {all.map((t, i) => (
                  <AppCard key={t.id} tool={t} n={i} kind="row" />
                ))}
                {another}
              </div>
            </>
          ) : look === '3' ? (
            <>
              {top}
              <div className="lb-pages" onScroll={(e) => here(e.currentTarget)}>
                {all.slice(0, 8).map((t, i) => (
                  <AppCard key={t.id} tool={t} n={i} kind="full" />
                ))}
              </div>
              {plan}
              {all.length > 1 && (
                <section className="lb-more lb-yours" aria-labelledby="lb-yours">
                  <h2 id="lb-yours">Your apps</h2>
                  <div className="lb-row">
                    {all.map((t, i) => (
                      <AppCard key={t.id} tool={t} n={i} kind="tile" />
                    ))}
                  </div>
                </section>
              )}
              {another}
            </>
          ) : look === '4' ? (
            <>
              {top}
              {plan}
              <div className="lb-list">
                {all.flatMap((t) => [<Line key={t.id} tool={t} />, <CardOptions key={t.id + '-o'} tool={t} />])}
              </div>
              {another}
            </>
          ) : (
            <>
              {top}
              {plan}
              {all.map((t, i) => (
                <AppCard key={t.id} tool={t} n={i} kind={wide(t.id) ? 'wide' : 'low'} />
              ))}
              {another}
            </>
          )}
        </div>
        <HoldMenu />
        <div className="lb-veil" aria-hidden="true" />
        <LibFoot ai={ai} />
      </div>
    </Which.Provider>
  );
}
drawLibrary(Lib2);

// ---------- a card that turns into its app ----------
//
// The move is not ours (Julian, 23 December: no animation is written from scratch). It is the layout move of Motion for React, version 15.0.3, MIT,
// github.com/motiondivision/motion, "Layout animations": a thing is put where it belongs, and the library measures it before and after and moves it there
// by its transform alone, with what is inside and its corners kept in shape. The page of an app is one such thing: in its card it is as small as the picture
// there and cut to its edges, open it is the whole screen. The spring is Motion's own as well, half a second and no bounce, which is the
// one Apple's apps have when nobody says otherwise (SwiftUI, interpolatingSpring(duration: 0.5, bounce: 0)). Pulling an app down by its bar is the
// library's `drag`, as in its own example of the App Store's cards. Asked to go back on the way there it turns round where it is.
//
// **No number of the app is ever seen twice** (Julian, 23 December: "the numbers show double for a moment halfway"). Over the page lies a cover with the card's
// picture. The two are never see-through over each other:
//   a phone on a card   its picture is of the very page that comes, laid out a little narrower. The page's main thing is kept in one place, at one size, in both
//                       (`at` in lib/still.ts), and the cover goes in one frame, as soon as the page under it is drawn.
//   a cut-out picture   goes on its own colour first, and then the colour goes (Material's "fade through": one is gone before the other comes).
const SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0 } as const;
const CURVE = [{ duration: 0.12, ease: 'linear' }, { duration: 0.42, ease: 'easeIn' }] as const; // its corners: round until it is nearly there, and round again at once
const OFF = 50; // the cover goes this long after the app has left its card
const ON = 130; // and is back this long after the app has set off for it

let stages = 0;
let letGo: (() => void) | null = null; // the router's "something is moving", while it is this
let start: ((id: string, open: boolean) => boolean) | null = null; // the Stage that is up: is there a card to come out of, or to go back into? It gets ready as it answers
const home = (x: string[]): boolean => !x[0] || x[0] === 'x';
moveYourself((from, to) => {
  if (!stages || !moves() || document.hidden || calm()) return false;
  const open = home(from) && to[0] === 't';
  if (!open && !(from[0] === 't' && home(to))) return false;
  if (!start?.((open ? to[1] : from[1]) || '', open)) return false; // nothing to grow out of: the browser moves the two pages (moves.css)
  const was = letGo;
  letGo = movingOn();
  was?.();
  return true;
});
const landed = (): void => {
  const f = letGo;
  letGo = null;
  f?.();
};

/** `x`, `y`, `w`, `h`: the piece of the card's picture that is on the screen, and its corners. `X`, `Y`, `s`: where the app's whole page would lie, and how small,
 *  for its main thing to stand on the picture's. `on`: the picture on the page, in the page's own points (a cut-out one: its height, its top, and whether it is laid out for a large place). */
type Spot = { x: number; y: number; w: number; h: number; round: number[]; W: number; H: number; X: number; Y: number; s: number; kind: 'page' | 'pic' | 'mark' | 'none'; on: { x: number; y: number; k: number } };
const NOTHING = [0, 0, 0, 0];

/** What lies over the app's page as it leaves its card and as it comes back: the picture that is on the card. */
function Picture({ tool, spot }: { tool: Tool; spot: Spot }) {
  const { still } = useShot(tool);
  const look = useLook(tool);
  const [page] = useState(still?.card || '');
  if (spot.kind === 'mark')
    return look.app ? (
      <span className="lb-mk2 h-mk" style={{ ...markStyle(look.acc), width: spot.W, height: spot.W }}>
        <span className="h-icon2-mark" style={{ fontFamily: look.face, fontSize: spot.W * 0.5 }}>
          {look.mark}
          <i />
        </span>
      </span>
    ) : null;
  if (spot.kind === 'pic')
    return (
      <span className="lb-pic2" style={{ top: spot.on.y, height: spot.on.x }}>
        <Shot tool={tool} size={spot.on.k ? CUT : CUT_S} clear />
      </span>
    );
  return <StillFrame className="lb-card2" page={page} style={{ transform: `translate(${spot.on.x}px, ${spot.on.y}px) scale(${spot.on.k})` }} />;
}
/** Its own colour under the picture, over the whole window: what goes is one whole sheet, never a picture with a strip of the app on either side of it. It is
 *  the window's, not the page's, so its colours run from edge to edge and are the card's own when it lands. */
function Coat({ tool, kind }: { tool: Tool; kind: Spot['kind'] }) {
  const { still } = useShot(tool);
  const look = useLook(tool);
  return <i className={cx('lb-coat', kind === 'mark' && look.app && 'h-mk')} style={kind === 'mark' ? (look.app ? markStyle(look.acc) : undefined) : { background: look.app ? (kind === 'page' ? still?.tint : still?.bg) || look.bg : undefined }} />;
}

export default function Stage({ tool, route }: { tool?: Tool; route: Route }) {
  const want = tool?.id || '';
  const [held, setHeld] = useState(want); // the app whose page is up: until it is back in its card, too
  const [near, setNear] = useState({ id: '', n: 0 }); // a card that is being touched: its picture stands over it, not to be seen yet
  const [open, setOpen] = useState(!!want); // where it belongs now: the whole screen, or its card
  const [spot, setSpot] = useState<Spot | null>(null);
  const [rest, setRest] = useState(true);
  const [wait, setWait] = useState(false); // about to move: a picture it needs is not drawn yet
  const [lib, setLib] = useState(false); // the library is put up under an open app: somebody is on the way back to it
  const [at, setAt] = useState(want); // the address that has been taken in: a new one is not, on the first drawing after it changed
  const [pull, setPull] = useState(false); // the app follows a finger, and the library is seen behind it
  const tools = useStore<Tool[]>('tools', NO_TOOLS);
  const look = useLib(tools.length);
  if (want && want !== held) setHeld(want);
  const id = want || held || near.id;
  const shown = tools.find((t) => t.id === id);
  const root = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement | null>(null);
  const grip = useDragControls();
  const touched = useRef<Element | null>(null); // the card under the finger: the same app can stand in the library twice
  const been = useRef(!!want); // it comes up behind an app: its cards are simply there, and do not rise into place
  if (want) been.current = true;
  const now = useRef({ want, held, open, rest, wait, spot });
  now.current = { want, held, open, rest, wait, spot };

  // ---------- where a card's picture is ----------
  const picOf = (x: string): HTMLElement | null => {
    const at = root.current?.querySelector('.lb-under');
    if (!at || !x) return null;
    const q = CSS.escape(x);
    const all = [...at.querySelectorAll<HTMLElement>(`[data-hero="${q}"], [data-tid="${q}"]`)];
    // Reported, switched off, locked: another page than the one on its card comes, or no picture stands there.
    if (!all.length || all.some((c) => c.matches('.is-hid') || c.querySelector('.pl-lock, .h-peek-still'))) return null;
    const card = all.find((c) => c === touched.current) || all[0];
    return card.querySelector<HTMLElement>('.h-peek-screen, .lb-pic, .lb-mk');
  };
  const measure = (x: string): Spot | null => {
    const el = picOf(x);
    const box = root.current;
    if (!el || !box) return null;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const st = box.querySelector<HTMLElement>('.lb-st')?.offsetHeight || 0;
    const [W, H] = [b.width, b.height];
    const phone = el.classList.contains('h-peek-screen');
    // What of it is on the screen: a drawn phone goes on under its card's lower edge, and a card under the list's.
    const edges = [b, ...(phone ? [el.closest('.h-ban')!.getBoundingClientRect(), el.closest('.h-bans')!.getBoundingClientRect()] : [])];
    const [l, t, e, f] = [Math.max(r.left, ...edges.map((q) => q.left)), Math.max(r.top, ...edges.map((q) => q.top)), Math.min(r.right, ...edges.map((q) => q.right)), Math.min(r.bottom, ...edges.map((q) => q.bottom))];
    if (e - l < Math.min(r.width * 0.6, 60) || f - t < Math.min(r.height, 36)) return null;
    const c = getComputedStyle(el);
    const curve = (v: string, cut: boolean) => (cut ? 0 : parseFloat(v) || 0);
    const [top, foot] = [t > r.top + 1, f < r.bottom - 1];
    const cut = { x: l - b.left, y: t - b.top, w: e - l, h: f - t, W, H, round: [curve(c.borderTopLeftRadius, top), curve(c.borderTopRightRadius, top), curve(c.borderBottomRightRadius, foot), curve(c.borderBottomLeftRadius, foot)] };
    const [x0, y0] = [r.left - b.left, r.top - b.top];
    const small = r.width / W;
    if (el.classList.contains('lb-mk')) return { ...cut, X: x0, Y: y0, s: small, kind: 'mark', on: { x: 0, y: 0, k: 1 } };
    if (!phone) {
      // The piece of the app's page that stands where the picture is: the piece its best thing is in, so that the rest of the page comes round it.
      const win = r.height / small;
      const mid = parseFloat(el.querySelector<HTMLElement>('.lb-shot')?.dataset.mid || '') || 0;
      const y = st + 60 + Math.max(0, Math.min(H - st - 60 - win, mid - win / 2));
      return { ...cut, X: x0, Y: y0 - y * small, s: small, kind: 'pic', on: { x: r.height / small, y, k: r.width < 200 ? 0 : 1 } };
    }
    const still = stillNow(x, markOf(drawn(keptAs(x)), read<string | null>('app-font:' + x, null), read<string | null>('app-accent:' + x, null)));
    if (!still) return { ...cut, X: x0, Y: y0, s: small, kind: 'none', on: { x: 0, y: 0, k: 1 } };
    const k = r.width / PEEK_W;
    const up = Math.max(PEEK_TOP, still.top);
    const a = still.at;
    const by = a ? Math.max(0.8, Math.min(1.35, a[2] / a[5])) : W / PEEK_W;
    const s = k / by;
    const X = a ? x0 + k * a[3] - s * a[0] : x0;
    const Y = a ? y0 + k * (a[4] + up) - s * (st + 60 + a[1]) : y0 + k * up - s * (st + 60);
    return { ...cut, X, Y, s, kind: 'page', on: { x: (x0 - X) / s, y: (y0 - Y) / s + up * by, k: by } };
  };

  // ---------- the cover ----------
  const timers = useRef<number[]>([]);
  const later = (ms: number, f: () => void) => void timers.current.push(window.setTimeout(f, ms));
  const stopFade = useRef<() => void>(() => undefined);
  const uncover = (off: boolean, ms: number) => {
    stopFade.current();
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const el = cover.current;
    const pic = el?.querySelector<HTMLElement>('.lb-fix'); // (never the one Motion moves: it writes that one's see-through itself, and the picture was back too soon)
    const kind = now.current.spot?.kind;
    if (!el || !pic) return;
    if (kind === 'page') {
      const go2 = (late = false) => {
        const under = over.current?.querySelector('.ap-last');
        if (off && !late && under && !drawnIn.current.has(under)) return void ((heard.current = () => go2()), later(400, () => go2(true))); // the page under it is not drawn yet
        heard.current = () => undefined;
        // Not to be seen, and yet drawn: one that was hidden came back empty for a frame, because a browser draws nothing of a sealed page that is hidden.
        el.style.opacity = off ? '0.004' : '1';
      };
      return ms ? later(ms, go2) : go2(true);
    }
    if (!ms) {
      el.style.opacity = pic.style.opacity = off ? '0' : '1';
      return;
    }
    // Drawn by the same hand as the move itself, frame by frame: handed to the browser, a fade began up to a quarter of a second after it on a busy machine.
    const fade = (e: HTMLElement, s: number) => {
      const v = animate(+(e.style.opacity || 1), off ? 0 : 1, { duration: s, ease: 'linear', onUpdate: (o) => void (e.style.opacity = String(o)) });
      stopFade.current = () => v.stop();
    };
    later(ms, () => fade(off ? pic : el, 0.06));
    later(ms + 70, () => (stopFade.current(), ((off ? pic : el).style.opacity = off ? '0' : '1'), fade(off ? el : pic, 0.08)));
  };

  // ---------- getting ready ----------
  // A finger on a card gets the picture that will grow ready under it, a moment before it lets go.
  const stand = (x: string): boolean => {
    if (now.current.want || now.current.held) return false; // on its way already
    const at = x ? measure(x) : null;
    const was = now.current.spot;
    const same = !!was && !!at && JSON.stringify(was) === JSON.stringify(at);
    flushSync(() => {
      setNear((o) => (at && o.id === x && same ? o : { id: at ? x : '', n: o.n + 1 }));
      if (at) setSpot(at);
      setOpen(false);
    });
    return !!at;
  };
  const press = (e: React.PointerEvent) => {
    const at = e.target as Element;
    const card = at.closest<HTMLElement>('[data-tid], [data-hero]');
    touched.current = card;
    if (!card || at.closest('.lb-dots') || want || held || !moves() || calm()) return;
    const x = card.dataset.tid || card.dataset.hero || '';
    const from = e.nativeEvent;
    const t = window.setTimeout(() => stand(x), 50);
    const stop = (q: PointerEvent) => {
      if (q.type === 'pointermove' && Math.hypot(q.clientX - from.clientX, q.clientY - from.clientY) < 8) return;
      window.clearTimeout(t);
      if (q.type !== 'pointerup') stand(''); // it was a scroll
      for (const k of ['pointermove', 'pointerup', 'pointercancel'] as const) window.removeEventListener(k, stop);
    };
    for (const k of ['pointermove', 'pointerup', 'pointercancel'] as const) window.addEventListener(k, stop);
  };
  // A finger on the way home, or on the bar the app is pulled down by, gets the library ready under the app.
  const put = useRef(0);
  const under = () => {
    window.clearTimeout(put.current);
    setLib(true);
    put.current = window.setTimeout(() => setLib(false), 1500); // it was only touched
  };
  useEffect(() => {
    stages++;
    start = (x, to) => {
      const n = now.current;
      if (to) return n.held === x || stand(x); // (`held`: on its way back into its card, it turns round)
      if (!getTools().some((t) => t.id === x) || !root.current?.querySelector('.ap-hosted')) return false; // removed, or its page is not up
      if (n.rest) {
        touched.current = null;
        if (read('last-open', '') !== x) write('last-open', x); // it is the first in the library
        window.clearTimeout(put.current);
        flushSync(() => setLib(true));
        if (!measure(x)) return false;
      }
      return true;
    };
    return () => {
      stages--;
      start = null;
      window.clearTimeout(put.current);
      timers.current.forEach((t) => window.clearTimeout(t));
      landed();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const end = (to: boolean) => {
    window.clearTimeout(put.current);
    setAt(now.current.want);
    setRest(true);
    setWait(false);
    setLib(false);
    setPull(false);
    if (to) {
      write('last-open', now.current.want || now.current.held);
      const all = read<Tool[]>('tools', NO_TOOLS);
      write(OPENED, Object.fromEntries([...Object.entries(read<Record<string, number>>(OPENED, {})).filter(([k]) => all.some((t) => t.id === k)), [now.current.want || now.current.held, Date.now()]]));
    } else {
      setHeld('');
      setNear((o) => ({ id: '', n: o.n }));
    }
    landed();
  };

  // The address has changed to an app or back: the card grows, or the app goes back into it.
  const was = useRef(want);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = want;
    if (before === want) return;
    const to = !!want;
    // Moved by somebody else (the phone's own swipe, a browser that asks for less motion, a test), or from one app to another: simply there.
    if (!letGo || (before && want) || (wait && to !== open)) {
      setOpen(to);
      return void end(to);
    }
    if (wait) {
      setOpen(to); // it had not begun
      return void end(to);
    }
    if (!rest) {
      uncover(to, 1); // on its way already: it turns round
      return setOpen(to);
    }
    if (!to) {
      root.current?.querySelectorAll('.lb-scroll, .lb-pages, .lb-row, .h-bans').forEach((e) => e.scrollTo({ left: 0, top: 0 }));
      setSpot(measure(before));
    }
    setWait(true);
    setRest(false);
  }, [want]); // eslint-disable-line react-hooks/exhaustive-deps
  // It starts as soon as what is needed is drawn, which with a finger there first it is; never later than nine frames. Opening: the picture on its card. Going
  // back: that, and the pictures on the other cards.
  const drawnIn = useRef(new WeakSet<Element>());
  const heard = useRef<() => void>(() => undefined);
  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const on = (e: Event) => void (e.target instanceof HTMLIFrameElement && (drawnIn.current.add(e.target), heard.current()));
    box.addEventListener('load', on, true);
    return () => box.removeEventListener('load', on, true);
  }, []);
  useLayoutEffect(() => {
    if (!wait) return;
    let frames = 0;
    let over2 = false;
    const go2 = (late: boolean) => {
      const need = [...(root.current?.querySelectorAll('.lb-cover iframe' + (open ? ', .lb-under .h-peek-last, .lb-under .lb-page' : '')) || [])];
      if (over2 || frames < 2 || (!late && need.some((e) => !drawnIn.current.has(e)))) return;
      over2 = true;
      const to = !open;
      flushSync(() => {
        if (!to) setSpot((s) => measure(want || held) || s);
        setWait(false);
        setOpen(to);
      });
      uncover(to, to ? OFF : ON);
    };
    heard.current = () => go2(false);
    // (Two frames, so that the library has seen where it stands before it is somewhere else.)
    let f = requestAnimationFrame(() => ((frames = 1), (f = requestAnimationFrame(() => ((frames = 2), go2(false))))));
    const late = window.setTimeout(() => ((frames = 2), go2(true)), 150);
    return () => (cancelAnimationFrame(f), window.clearTimeout(late), void (heard.current = () => undefined));
  }, [wait]); // eslint-disable-line react-hooks/exhaustive-deps
  // What is heavy may start once it is there to the eye: the last hair's breadth of a spring is nobody's to wait for.
  useEffect(() => {
    if (rest || wait) return;
    const t = window.setTimeout(landed, SPRING.visualDuration * 1000);
    const late = window.setTimeout(() => end(open), 1600); // turned round before it had gone anywhere: there is no move to hear the end of
    return () => (window.clearTimeout(t), window.clearTimeout(late));
  }, [rest, wait, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const dim = useMotionValue(open ? 0.28 : 0); // the library behind it
  useEffect(() => {
    if (rest) return dim.set(open && held ? 0.28 : 0);
    const v = animate(dim, open ? 0.28 : 0, SPRING);
    return () => v.stop();
  }, [open, rest, held]); // eslint-disable-line react-hooks/exhaustive-deps

  const back = () => (history.length > 1 ? history.back() : go(''));
  const small = spot && !open ? spot : null;
  const page = small ? { left: small.X - small.x, top: small.Y - small.y, width: small.W * small.s, height: small.H * small.s } : { left: 0, top: 0, width: '100%', height: '100%' };
  const fix = small ? { width: small.W, height: small.H, transform: `scale(${small.s})` } : undefined;
  const [a, b, c, d] = small ? small.round : NOTHING;
  const round = { borderTopLeftRadius: a, borderTopRightRadius: b, borderBottomRightRadius: c, borderBottomLeftRadius: d };
  const away = !!want && rest && at === want; // the app is the whole screen
  const pics = look === '1' || look === '2' || look === '3';
  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <div className="lb-stage" ref={root}>
        <i className="lb-st" aria-hidden="true" />
        <div className="lb-under" inert={away} data-off={away && !pull ? '' : undefined} data-quiet={been.current ? '' : undefined} onPointerDown={press}>
          {(!away || lib) && <Home />}
        </div>
        <motion.div className="lb-shade" style={{ opacity: dim }} aria-hidden="true" />
        {shown && (
          <motion.div
            className="lb-over"
            key={id + near.n}
            ref={over}
            layout
            data-rest={rest && held ? '' : undefined}
            data-wait={(wait && !open) || !held ? '' : undefined}
            data-none={spot?.kind === 'none' && !rest ? '' : undefined}
            style={small ? { left: small.x, top: small.y, width: small.w, height: small.h } : { left: 0, top: 0, width: '100%', height: '100%' }}
            initial={round}
            animate={round}
            transition={{ ...SPRING, borderTopLeftRadius: CURVE[+open], borderTopRightRadius: CURVE[+open], borderBottomRightRadius: CURVE[+open], borderBottomLeftRadius: CURVE[+open] }}
            onLayoutAnimationComplete={() => !rest && !wait && end(open)}
            drag="y"
            dragListener={false}
            dragControls={grip}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onPointerDown={(e) => {
              const at = e.target as Element;
              if (!rest || !at.closest('.ap-hb') || !moves() || calm()) return;
              if (at.closest('.hb-home')) return under();
              if (at.closest('button')) return;
              under();
              grip.start(e);
            }}
            onDragStart={() => (window.clearTimeout(put.current), setPull(true))}
            onDragEnd={(_e, x) => {
              if (x.offset.y > 90 || x.velocity.y > 500) return back();
              put.current = window.setTimeout(() => (setLib(false), setPull(false)), 700);
            }}
          >
            <motion.div className="lb-page2" layout style={page}>
              <div className="lb-fix" style={fix}>{held && <ToolHost tool={shown} route={route} />}</div>
            </motion.div>
            {spot && spot.kind !== 'none' && !(rest && held) && (
              <div
                className="lb-cover"
                aria-hidden="true"
                ref={(e) => {
                  if (e && e !== cover.current) {
                    cover.current = e;
                    if (now.current.open) uncover(true, 0); // going back: it is there, and not to be seen yet
                  }
                }}
              >
                <Coat tool={shown} kind={spot.kind} />
                <motion.div className="lb-page2" layout style={page}>
                  <div className="lb-fix" style={fix}>
                    <Picture tool={shown} spot={spot} />
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </div>
      <Taker tools={away ? (tool && moves() ? [tool] : []) : pics ? tools : NO_TOOLS} open={away} />
    </MotionConfig>
  );
}
const NO_TOOLS: Tool[] = [];
