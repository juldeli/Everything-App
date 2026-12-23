// The library matched to real screens (?lib=1|2|3 on the web link, 23 December 2026; LIB in src/config.ts). Julian: "It really needs to be reworked. It
// doesn't look clean at all", and he has asked us to stop inventing and to match one real screen "spacing, sizes, layout and movement piece by piece".
//   1  Apple Journal's feed ("All Entries"), and under it Apple Music's row of picks
//   2  Flighty: the last app over the whole top, a sheet over it with the others, and Disney+'s one large card
//   3  Apple TV: one app at a time, and Airbnb's two across
// The numbers and what differs from them, with the reason, are in docs/notes/our-screens.md, "The library matched to a real screen". Layout and
// movement are taken from them, never a picture, a name, a colour or a word.
//
// What works stays as it was and is shared with the library everybody has (Home.tsx): opening, holding, removing, renaming, the ranker, the bar.
// New here are the picture on a card (lib/cuts.ts), the line under a name (lib/fact.ts), and the way a card turns into its app and back: `Stage`, which
// App.tsx puts up in place of both screens. It keeps the library under an open app, so the app grows out of its card and goes back into it, can be
// caught on the way with a finger, and only place, size and see-through ever change.
import '../lib2.css';
import { MotionConfig, motion, useDragControls } from 'motion/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LIB } from '../config';
import type { Card } from '../lib/rank';
import { CUT, CUT_S } from '../lib/cuts';
import { factOf, openedOf } from '../lib/fact';
import { drawn, useKept } from '../lib/plans';
import { go, moveYourself, moves, movingOn, type Route, useSettled } from '../lib/router';
import { useHidden } from '../lib/report';
import { sfx } from '../lib/sound';
import { markOf, sigOf, useStill } from '../lib/still';
import { read, useStore, write } from '../lib/store';
import { modelIdOf } from '../lib/tour';
import { cx } from '../lib/util';
import { StillFrame } from '../pieces/Still';
import { MODEL_CARD, isModel } from '../lib/models';
import type { Tool } from '../recipe/types';
import { Blob } from '../ui/kit';
import { AnimName, AppPeek, HID, Home, HoldMenu, MakeBar, ProfileIcon, askHold, cap, drawLibrary, useCards, useHold, useIdeas, useLook } from './Home';
import { useCalmFrame } from './Journey';
import { LockMark, PlanLine } from './Locked';
import { ToolHost } from './ToolHost';

const NONE: Record<string, unknown> = {};
const OPENED = 'lib-opened'; // when each app was last opened, on this phone only: the line under its name says it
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

/** The picture's own colour over the whole window while a card turns into its app: what fades is one whole sheet, never a picture with a strip of the app on
 *  either side of it. It is the window's, not the page's, so its colours run from edge to edge and are the card's own when it lands. */
function Coat({ tool }: { tool: Tool }) {
  const { still } = useShot(tool);
  const look = useLook(tool);
  return <i className="lb-coat" style={{ background: look.app ? still?.bg || look.bg : undefined }} />;
}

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
 *  for its picture (AppPeek in Home.tsx, as for the library everybody has). While an app is open its own picture is taken again a moment after something
 *  was saved in it, so the card it goes back into has it already. */
function Taker({ tools }: { tools: Tool[] }) {
  const settled = useSettled();
  const [old, setOld] = useState<Record<string, string>>({}); // what is saved in each app whose picture is of something else
  const next = settled ? tools.find((t) => old[t.id]) : undefined;
  return (
    <>
      {settled && tools.map((t) => t.def === 'app' && <Watch key={t.id} tool={t} onOld={(sig) => setOld((o) => (sig && (o[t.id] || '').replace(/~+$/, '') === sig ? o : { ...o, [t.id]: sig }))} />)}
      {next && <Take key={next.id + old[next.id]} tool={next} onLate={() => setOld((o) => ({ ...o, [next.id]: (o[next.id] || '').endsWith('~~') ? '' : o[next.id] + '~' }))} />}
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
function Take({ tool, onLate }: { tool: Tool; onLate: () => void }) {
  const { still } = useShot(tool);
  const [on, setOn] = useState(false);
  useEffect(() => {
    // A moment after the last thing was saved, so that somebody who is in the middle of something has the whole phone to themselves.
    const t = window.setTimeout(() => setOn(true), still ? 900 : 60);
    const late = window.setTimeout(onLate, 9000); // it never answered: again, three times in all, and then not before they come back
    return () => (window.clearTimeout(t), window.clearTimeout(late));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return on ? (
    <div className="ap-sit" aria-hidden="true">
      <AppPeek tool={tool} n={0} />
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
      onPointerDown={(e) => {
        if ((e.target as Element).closest('.lb-dots')) return;
        hold.onPointerDown(e);
        warm(tool.id, e.nativeEvent);
      }}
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
      {(kind !== 'tile' || LIB === '3') && (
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

// ---------- Make another ----------

// A poster's name has two lines at most and one size, as the model's have. Words that need more give way to the app's plain name; what is asked for,
// and what VoiceOver says, stay the idea's own words.
const SHORT: Record<string, string> = { grumpy: 'Grumpy weather', zombies: 'Running from zombies', sleepy: 'Sleep tracker with animals' };
// A small line over the name: what it does, in four words at most. Two sizes on a card, as the model sets them.
const SAYS: Record<string, string> = {
  'kit-calories': 'What you eat, counted',
  'kit-meals': 'Your week of dinners',
  'kit-workouts': 'Sets, weights and rests',
  'kit-running': 'Runs, week by week',
  'zombies': 'Run or be caught',
  'kit-intervals': 'Work, rest, repeat',
  'kit-weight': 'The trend, not the day',
  'kit-fasting': 'Hours since you ate',
  'kit-water': 'Every glass, all day',
  'kit-skincare': 'Each step in order',
  'kit-periods': 'What to expect, when',
  'walk': 'Every walk moves you',
  'kit-sleep': 'How long you slept',
  'sleepy': 'They sleep when you do',
  'kit-journal': 'How each day felt',
  'kit-meditate': 'A few quiet minutes',
  'kit-habits': 'Small things, every day',
  'kit-quit': 'Every day without it',
  'kit-flashcards': 'Learn a few a day',
  'kit-focus': 'One thing at a time',
  'cat1': 'Study while it naps',
  'kit-revision': 'Every exam, planned',
  'kit-budget': 'What is left this month',
  'kit-savings': 'Watch it fill up',
  'kit-subs': 'What renews, and when',
  'kit-split': 'Who owes whom',
  'kit-shopping': 'Sorted by aisle',
  'kit-chores': 'Stars for jobs done',
  'kit-baby': 'Feeds, naps and nappies',
  'kit-pregnancy': 'Week by week',
  'kit-todo': 'Today, then the rest',
  'kit-planner': 'Your day, hour by hour',
  'kit-brief': 'Your day at a glance',
  'grumpy': 'Rain, with complaints',
  'kit-countdown': 'Days, hours, minutes',
  'kit-books': 'What you read, kept',
  'kit-golf': 'Every hole, every round',
  'game-hoop': 'Tap to stay up',
};
function Title({ card }: { card: Card }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [plain, setPlain] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    const look = () => el && el.scrollHeight > el.clientHeight + 2 && setPlain(true);
    look();
    document.fonts?.ready.then(look).catch(() => undefined);
    window.addEventListener('resize', look); // and when the phone's text has grown
    return () => window.removeEventListener('resize', look);
  }, [card.words]);
  const name = SHORT[card.key] || (card.model ? MODEL_CARD[card.model].name : '') || card.words;
  return (
    <span className="lb-words">
      {SAYS[card.key] && <span className="lb-says">{SAYS[card.key]}</span>}
      <span className="lb-title" ref={ref}>
        {cap(plain ? name : card.words)}
      </span>
    </span>
  );
}
const poster = (key: string): string => `${import.meta.env.BASE_URL}posters/${key}`;

/** Suggestions for one person, in one row that swipes. The card at the margin plays, once it has stood there a moment; the others are still. */
function Picks({ picks }: { picks: Card[] }) {
  const list = useRef<HTMLDivElement>(null);
  const open = useIdeas(picks, 1, list);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const [films] = useState(() => !calm());
  useEffect(() => {
    const row = list.current;
    if (!row) return;
    let t = 0;
    const look = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const step = row.children.length > 1 ? (row.children[1] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft : 1;
        setAt(Math.max(0, Math.min(picks.length - 1, Math.round(row.scrollLeft / step))));
      }, 90);
    };
    row.addEventListener('scroll', look, { passive: true });
    const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => setSeen(es[es.length - 1].isIntersecting), { threshold: 0.5 }) : null;
    io?.observe(row);
    return () => (row.removeEventListener('scroll', look), window.clearTimeout(t), io?.disconnect());
  }, [picks.length]);
  const settled = useSettled();
  if (!picks.length) return null;
  return (
    <section className="lb-more" aria-labelledby="lb-more">
      <h2 id="lb-more">Make another</h2>
      <div className="lb-row" ref={list}>
        {picks.map((e, i) => (
          <button key={e.key} type="button" className={cx('lb-post', LIB === '3' && i > at + 1 && 'is-next')} data-key={e.key} aria-label={'Make: ' + e.words} onClick={() => open(e, i)}>
            {/* Four pictures ahead of the one at the margin are loaded (a quick swipe passes two), and one film; the rest come as the row is swiped. */}
            {i <= at + 4 && <img src={poster(e.key) + '.webp'} alt="" decoding="async" draggable={false} />}
            {films && settled && seen && i === at && <Film key={e.key} src={poster(e.key) + '.mp4'} />}
            <span className="lb-dusk" />
            <Title card={e} />
            <span className="lb-plus" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** A poster that moves, over its own first picture, from the moment it can: until then, and where it may not play, the picture stands. */
function Film({ src }: { src: string }) {
  const [on, setOn] = useState(false);
  return <video className={cx('lb-film', on && 'is-on')} src={src} muted playsInline autoPlay loop preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true" onPlaying={() => setOn(true)} />;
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

function Lib2({ tools, ai }: { tools: Tool[]; ai: boolean }) {
  const lastId = useStore<string>('last-open', '');
  const newest = tools.slice().reverse();
  const last = newest.find((t) => t.id === lastId);
  const all = last ? [last, ...newest.filter((t) => t !== last)] : newest;
  useCalmFrame();
  const picks = useCards(tools, ai).slice(0, 10);
  const wide = useWide(all, lastId);
  const top = (
    <div className="h-top">
      <button type="button" className="h-brand h-brandbtn" aria-label="Make a new app" onClick={() => (sfx('tap'), go('start'))}>
        Everything
        <i aria-hidden="true" />
      </button>
      <button type="button" className="h-lib" aria-label="You and settings" title="You and settings" onClick={() => go('you')}>
        <span>
          <ProfileIcon />
        </span>
      </button>
    </div>
  );
  const plan = <PlanLine />; // PAY: one line, only when there is something to know about the plan
  return (
    <div className={cx('scr h-v2 h-lib2 lb', 'v' + LIB)}>
      <div className="scr-body lb-scroll" onScroll={(e) => e.currentTarget.parentElement?.toggleAttribute('data-down', e.currentTarget.scrollTop > (LIB === '1' ? 6 : e.currentTarget.clientHeight * (LIB === '2' ? 0.34 : 0.72)))}>
        {LIB === '2' ? (
          <>
            {/* The one opened last, over the whole top; it is the first in the list on the sheet as well, which is how it is named and held. */}
            <div className="lb-hero" data-hero={all[0].id} onPointerDown={(e) => warm(all[0].id, e.nativeEvent)} onClick={() => openApp(all[0])} aria-hidden="true">
              <Tall tool={all[0]} soon />
            </div>
            <div className="lb-sheet">
              {top}
              {plan}
              {all.map((t, i) => (
                <AppCard key={t.id} tool={t} n={i} kind="row" />
              ))}
              <Picks picks={picks} />
            </div>
          </>
        ) : LIB === '3' ? (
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
            <Picks picks={picks} />
          </>
        ) : (
          <>
            {top}
            {plan}
            {all.map((t, i) => (
              <AppCard key={t.id} tool={t} n={i} kind={wide(t.id) ? 'wide' : 'low'} />
            ))}
            <Picks picks={picks} />
          </>
        )}
      </div>
      <Taker tools={all} />
      <HoldMenu />
      <div className="lb-veil" aria-hidden="true" />
      <div className="scr-foot h-foot">{ai && <MakeBar />}</div>
    </div>
  );
}
drawLibrary(Lib2);

// ---------- a card that turns into its app ----------
//
// The move is not ours (Julian, 23 December: no animation is written from scratch). It is the layout move of Motion for React, version 15.0.3, MIT,
// github.com/motiondivision/motion, "Layout animations": a thing is put where it belongs, and the library measures it before and after and moves it there
// by its transform alone, with what is inside and its corners kept in shape. The page of an app is one such thing: in its card it is as wide as the
// picture and cut to the picture's height, open it is the whole screen. The spring is Motion's own as well, half a second and no bounce, which is the
// one Apple's apps have when nobody says otherwise (SwiftUI, interpolatingSpring(duration: 0.5, bounce: 0)). Pulling an app down by its bar is the
// library's `drag`, as in its own example of the App Store's cards. Asked to go back on the way there it turns round where it is.
const SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0 } as const;
const CORNER = 12; // the corner of a card's picture

// A finger on a card gets the picture that will grow ready under it, a moment before it lets go.
let ready: ((id: string) => void) | null = null;
function warm(id: string, from: PointerEvent): void {
  const t = window.setTimeout(() => ready?.(id), 50);
  const stop = (e: PointerEvent) => {
    if (e.type === 'pointermove' && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) < 8) return;
    window.clearTimeout(t);
    if (e.type !== 'pointerup') ready?.(''); // it was a scroll
    window.removeEventListener('pointermove', stop);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
  };
  window.addEventListener('pointermove', stop);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}

let stages = 0;
let letGo: (() => void) | null = null; // the router's "something is moving", while it is this
const home = (x: string[]): boolean => !x[0] || x[0] === 'x';
moveYourself((from, to) => {
  const ours = stages > 0 && moves() && !document.hidden && !calm() && ((home(from) && to[0] === 't') || (from[0] === 't' && home(to)));
  if (ours) {
    const was = letGo;
    letGo = movingOn();
    was?.();
    if (to[0] === 't') ready?.(to[1] || ''); // it stands over its card before the app's screen is put up
  }
  return ours;
});
const landed = (): void => {
  const f = letGo;
  letGo = null;
  f?.();
};

/** Where the picture on the card is, how large the screen is, and which piece of the app's page stands there. */
type Spot = { x: number; y: number; w: number; h: number; W: number; H: number; top: number };

export default function Stage({ tool, route }: { tool?: Tool; route: Route }) {
  const want = tool?.id || '';
  const [held, setHeld] = useState(want); // the app whose page is up: until it is back in its card, too
  const [near, setNear] = useState({ id: '', n: 0 }); // a card that is being touched: its picture stands over it, not to be seen yet
  const [open, setOpen] = useState(!!want); // where it belongs now: the whole screen, or its card
  const [spot, setSpot] = useState<Spot | null>(null);
  const [rest, setRest] = useState(true);
  const [wait, setWait] = useState(false); // it is up, over its card, and not to be seen yet: its picture is not drawn
  const tools = useStore<Tool[]>('tools', NO_TOOLS);
  if (want && want !== held) setHeld(want);
  const id = want || held || near.id;
  const shown = tools.find((t) => t.id === id);
  const root = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const grip = useDragControls();

  useEffect(() => {
    stages++;
    ready = (x) => {
      const now = busy.current;
      if (now || (x && !root.current)) return; // on its way already
      const at = x ? measure(x, false) : null;
      const same = (s: Spot | null) => !!s && !!at && (Object.keys(at) as (keyof Spot)[]).every((k) => s[k] === at[k]);
      flushSync(() => {
        setNear((o) => (o.id === x && same(where.current) ? o : { id: x, n: o.n + 1 }));
        if (at) setSpot(at);
        setOpen(false);
      });
    };
    return () => {
      stages--;
      ready = null;
      landed();
    };
  }, []);

  const where = useRef<Spot | null>(null);
  where.current = spot;
  const busy = useRef(false); // an app is up, or on its way
  busy.current = !!held || !!want;
  const measure = (x: string, out = true): Spot => {
    const box = root.current!;
    const b = box.getBoundingClientRect();
    const pic = box.querySelector<HTMLElement>(`.lb-under [data-hero="${CSS.escape(x)}"] .lb-pic`) || box.querySelector<HTMLElement>(`.lb-under [data-tid="${CSS.escape(x)}"] .lb-pic`);
    const r = pic?.getBoundingClientRect();
    const st = box.querySelector<HTMLElement>('.lb-st')?.offsetHeight || 0;
    const W = b.width;
    const H = b.height;
    const seen = pic && r && r.bottom > b.top + 20 && r.top < b.bottom - 60;
    // No card to come out of (it was opened from somewhere else): out of the middle, as large as a card.
    const at = seen ? { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height } : { x: 24, y: H * 0.3, w: W - 48, h: (W - 48) * 0.469 };
    // The piece of the app's page that stands where the picture is: the piece its best thing is in, so that thing stays where it is and the rest of the
    // page comes round it.
    const win = (at.h * W) / at.w;
    const mid = parseFloat(pic?.querySelector<HTMLElement>('.lb-shot')?.dataset.mid || '') || 0;
    box.querySelectorAll('.lb-under .is-out').forEach((e) => e.classList.remove('is-out'));
    if (seen && out) pic.classList.add('is-out');
    return { ...at, W, H, top: st + 60 + Math.max(0, Math.min(H - st - 60 - win, mid - win / 2)) };
  };

  const end = (to: boolean) => {
    setRest(true);
    setWait(false);
    if (to) {
      // Under the open app, where nobody sees it, its card goes to the top.
      write('last-open', want || held);
      const all = read<Tool[]>('tools', NO_TOOLS);
      write(OPENED, Object.fromEntries([...Object.entries(read<Record<string, number>>(OPENED, {})).filter(([k]) => all.some((t) => t.id === k)), [want || held, Date.now()]]));
    } else {
      root.current?.querySelectorAll('.lb-under .is-out').forEach((e) => e.classList.remove('is-out'));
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
    // Moved by somebody else (the phone's own swipe, a browser that asks for less motion, a test), or removed, or from one app to another: simply there.
    if (!letGo || (before && want) || !tools.some((t) => t.id === (want || before))) {
      setOpen(to);
      return void end(to);
    }
    if (wait) {
      setOpen(to); // it had not begun
      return void end(to);
    }
    if (!rest) return setOpen(to); // on its way already: it turns round
    if (!to) {
      root.current?.querySelectorAll('.lb-scroll, .lb-pages, .lb-yours .lb-row').forEach((e) => e.scrollTo({ left: 0, top: 0 })); // its card went to the top while it was open
      setSpot(measure(before));
      setRest(false);
      return setOpen(false);
    }
    setWait(true);
    setRest(false);
  }, [want]); // eslint-disable-line react-hooks/exhaustive-deps
  // It stands over its card now. It starts as soon as its picture is there, which with a finger on the card it is; never later than seven frames.
  useLayoutEffect(() => {
    if (!wait) return;
    // (Two frames, so that the library has seen where it stands before it is somewhere else.)
    let f = requestAnimationFrame(() => (f = requestAnimationFrame(() => (seen ? start() : (go2 = true)))));
    let seen = false;
    let go2 = false;
    // Its card's own picture goes out of sight in the very frame this one is seen: a moment earlier left the card white.
    const start = () => (measure(want), flushSync(() => (setWait(false), setOpen(true))));
    const there = () => ((seen = true), go2 && start());
    const pic = over.current?.querySelector('.lb-cover iframe');
    if (!pic || over.current?.querySelector('.lb-cover .lb-shot[data-up]')) seen = true;
    else pic.addEventListener('load', there, { once: true });
    const late = window.setTimeout(there, 110);
    return () => (cancelAnimationFrame(f), pic?.removeEventListener('load', there), window.clearTimeout(late));
  }, [wait]);
  // What is heavy may start once it is there to the eye: the last hair's breadth of a spring is nobody's to wait for.
  useEffect(() => {
    if (rest || wait) return;
    const t = window.setTimeout(landed, SPRING.visualDuration * 1000);
    const late = window.setTimeout(() => end(open), 1600); // turned round before it had gone anywhere: there is no move to hear the end of
    return () => (window.clearTimeout(t), window.clearTimeout(late));
  }, [rest, wait, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const back = () => (history.length > 1 ? history.back() : go(''));
  const s0 = spot ? spot.w / spot.W : 1;
  const small = spot && !open ? spot : null;
  const page = small ? { left: 0, top: -small.top * s0, width: small.w, height: small.H * s0 } : { left: 0, top: 0, width: '100%', height: '100%' };
  const fix = small ? { width: small.W, height: small.H, transform: `scale(${s0})` } : undefined;
  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <div className="lb-stage" ref={root}>
        <i className="lb-st" aria-hidden="true" />
        <div className="lb-under" inert={!!want && rest} data-off={want && rest ? '' : undefined}>
          <Home />
        </div>
        <motion.div className="lb-shade" initial={false} animate={{ opacity: open && held ? 0.28 : 0 }} aria-hidden="true" />
        {shown && (
          <motion.div
            className="lb-over"
            key={id + near.n}
            ref={over}
            layout
            data-rest={rest && held ? '' : undefined}
            data-wait={wait || !held ? '' : undefined}
            style={small ? { left: small.x, top: small.y, width: small.w, height: small.h } : { left: 0, top: 0, width: '100%', height: '100%' }}
            initial={{ borderRadius: open ? 0 : CORNER }}
            animate={{ borderRadius: open ? 0 : CORNER }}
            onLayoutAnimationComplete={() => !rest && !wait && end(open)}
            drag="y"
            dragListener={false}
            dragControls={grip}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onPointerDown={(e) => {
              const at = e.target as Element;
              if (rest && at.closest('.ap-hb') && !at.closest('button')) grip.start(e);
            }}
            onDragEnd={(_e, x) => (x.offset.y > 90 || x.velocity.y > 500) && back()}
          >
            <motion.div className="lb-page2" layout style={page}>
              <div className="lb-fix" style={fix}>{held && <ToolHost tool={shown} route={route} />}</div>
            </motion.div>
            <motion.div className="lb-cover" initial={false} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.08, ease: 'linear', delay: open ? 0.05 : 0.13 }} aria-hidden="true">
              <Coat tool={shown} />
              <motion.div className="lb-page2" layout style={page}>
                <div className="lb-fix" style={fix}>
                  <span className="lb-pic2" style={{ top: spot ? spot.top : 119 }}>
                    <Shot tool={shown} clear />
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
const NO_TOOLS: Tool[] = [];
