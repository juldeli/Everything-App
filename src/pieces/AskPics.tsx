// The questions while an app is made, with a picture for every answer (23 December 2026; ?qs=1 and ?qs=2, lib/askpics.ts). Julian: "It was
// like I'm reading an essay every time a new screen pops up with buttons... Visuals do a lot more, and make it a lot easier to make
// choices than text with a bunch of descriptions." Matched to Photoroom's shadows (1) and Bitmoji's tops (2): their own app is the biggest
// thing on the screen and stays while the questions change, a tap changes it, and a choice is a picture with a name of one to three words.
//
// What is asked, when, and what an answer does is still Journey.tsx's. This is only how it looks, so nothing in lib/kinds.ts, in the care
// check on typed words or in what is sent to the AI is any different with it.
import { animate, AnimatePresence, motion, MotionConfig, useIsPresent } from 'motion/react';
import { type CSSProperties, type ReactElement, type ReactNode, type Ref, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '../askpics.css';
import { DESIGN } from '../config';
import { leftOut } from '../lib/extras';
import { featuresOf, withOff } from '../lib/features';
import { type AppFont, fontById, fontsFor, loadFont } from '../lib/fonts';
import { forWhom } from '../lib/host';
import { kitAccent, kitOf } from '../lib/kit';
import { type Answer, type Brief, type Look, type Q, contrast, frameDoc, inkOn, nameOf, noneOf, peekDoc, readable, renameApp } from '../lib/make';
import { type ModelId, retitle, themeModel } from '../lib/models';
import { haptic } from '../lib/native';
import { planFonts } from '../lib/plans';
import { sfx } from '../lib/sound';
import { EASE, FADE, PUSH, SNAPPY, TURN } from '../lib/spring';
import { kindOf, type Kind } from '../lib/suggest';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { isIcon, LineIcon } from '../ui/icons';
import { I } from '../ui/kit';
import { EMark } from '../ui/mark';
import { useWhole } from '../ui/whole';
import { AppPic, Drawn, type Lit, TELL } from './AppPic';
import { Glyph, Tile, glyphText, partName, shortNames, thingsFor } from './choice';
import { partWord } from './part-names';
import { type Go, sampleApp, ShowRow, wears } from './ShowRow';

const MOVES_ON = 700; // one answer goes on by itself: long enough to see what it did, short enough not to be waited for
const still = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// The classes that begin with q- (q-ask, q-look, q-opt, q-none, q-font, q-name, q-chip, q-step) are on both sets of questions, here and in
// Journey.tsx. Nothing is drawn by them: they are what the tests take hold of, so that a test says what is tapped and not how it is drawn.
/** What Journey.tsx knows and can do. */
export type Handed = {
  v: '1' | '2' | '3';
  /** This step keeps its own screen. */
  stays: boolean;
  brief: Brief;
  st: { look: boolean; font: boolean } | null;
  asked: boolean;
  look: Look | string | null;
  qs: Q[];
  q: Q | undefined;
  at: number;
  floor: number;
  ans: Record<string, Answer>;
  sub: string | null;
  allDone: boolean;
  /** The parts question of one of our own apps, or null. */
  feat: Q | null;
  model: { id: ModelId | ''; html: string } | null;
  /** The designed page so far, and whether it is one of our own apps. */
  page: string;
  ours: boolean;
  plan: string;
  font: AppFont | null | undefined;
  accent: string | null | undefined;
  named: string | undefined;
  impDone: boolean;
  rows: string[];
  sets: { name: string; n: number }[];
  pct: number;
  says: string;
  /** The line is down, and the step waits: said where it can be seen, for nothing else would tell them why nothing comes. */
  cut: boolean;
  /** The way to the ready-made apps, once the first step has taken too long. */
  way: ReactNode;
  answer: (a: Answer, move?: boolean) => void;
  toggle: (label: string) => void;
  pickSub: (broad: string, one: string) => void;
  setAt: (n: number) => void;
  setSub: (s: string | null) => void;
  setLook: (l: Look) => void;
  setFont: (f: AppFont | null | undefined) => void;
  setAccent: (a: string | null | undefined) => void;
  setNamed: (n: string) => void;
  type: (what: 'look' | 'q' | 'name') => void;
  addFirst: () => void;
  bringIn: () => void;
  noMore: () => void;
  stop: () => void;
};

type Step = 'read' | 'look' | 'q' | 'think' | 'font' | 'name' | 'first' | 'imp' | 'none';
function stepOf(o: Handed): Step {
  if (o.at === 0) return !o.st || !o.st.look || (o.brief.looks.length < 4 && !o.asked) ? 'read' : 'look';
  if (o.q) return 'q';
  if (!o.allDone) return 'think';
  if (o.font === undefined && o.brief.looks.length > 0) return 'font';
  if (o.named === undefined) return 'name';
  if (o.brief.first && !o.impDone) return 'first';
  return o.brief.imp && !o.impDone ? 'imp' : 'none';
}

// What a font is like, in one word: its name says nothing to anybody. (The line in lib/fonts.ts is what VoiceOver reads.)
const LIKE: Record<string, string> = { onest: 'Plain', familjen: 'Quirky', archivo: 'Sporty', plex: 'Technical', newsreader: 'Magazine', commit: 'Neat', ebgaramond: 'Classic', sourceserif: 'Bookish', youngserif: 'Friendly', plexmono: 'Typewriter', departure: 'Pixel', nunito: 'Soft', fredoka: 'Playful' };
// Our own two questions in fewer words than they have elsewhere. Every other question is in the words it came in.
const ASK: Record<string, string> = { 'found-us': 'Found us where?' };
/** The question of ours that is about them and not about their app (FOUND_Q, lib/found.ts). By its id alone: naming the question here would put
    all of it in the iPhone app, where it has no place until plans are on (scripts/ios-check.mjs). */
const aboutUs = (id: string) => id === 'found-us';
/** Until they have a look (they typed one, or this kind is not asked), the app is drawn in plain greys: no colour is made up for it. */
const PLAIN: Look = { id: '', name: '', line: '', bg: '#f2f2f4', card: '#ffffff', ink: '#1d1d1f', acc: '#6e6e76', acc2: '#c9c9cf', font: 'grotesk', corner: 'soft' };
const FAMILY: Record<Look['font'], string> = { round: 'ui-rounded,"SF Pro Rounded",system-ui,sans-serif', serif: 'ui-serif,"New York",Georgia,serif', mono: 'ui-monospace,"SF Mono",Menlo,monospace', grotesk: 'system-ui,-apple-system,"Helvetica Neue",sans-serif' };
const ROUND: Record<Look['corner'], number> = { sharp: 3, soft: 14, pill: 24 };
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c);

/** The icon of an app that has none yet: what its name says, or what sort of app it is, or the first thing they are asked about. */
const SORT_ICON: Partial<Record<Kind, string>> = { tracker: 'chart', planner: 'calendar', timer: 'timer', game: 'game', journal: 'book', flashcards: 'cards', list: 'list', coach: 'target', tutor: 'book' };
function iconOf(name: string, asked: { icon: string }[]): string {
  const said = name.toLowerCase().split(/[^a-z]+/).find((w) => isIcon(w) || isIcon(w.replace(/s$/, '')));
  if (said) return isIcon(said) ? said : said.replace(/s$/, '');
  const sort = kindOf(name);
  return (sort && SORT_ICON[sort]) || asked.find((x) => isIcon(x.icon) && x.icon !== 'sparkle')?.icon || 'star';
}

/** Their app before anything of it is there: its name in the look they picked, and what they have asked for so far, drawn. It fills whatever
 *  room it is given, so nothing of it is ever cut off. */
function drawnApp(l: Look, name: string, words: string[]): string {
  const r = ROUND[l.corner];
  const on = inkOn(l.acc);
  const bar = (w: string, c: string, h = 9, o = 1) => `<i style="flex:none;width:${w};height:${h}px;border-radius:${l.corner === 'sharp' ? 1 : h}px;background:${c};opacity:${o}"></i>`;
  const [a, b, c, d] = words;
  const cell = (p: string | undefined, n: number) => `<div class="c">${p ? `<b>${glyphText(p)}</b>` : `<span style="background:${n === 1 ? l.acc : l.acc2};opacity:${n === 1 ? 0.9 : 0.65}"></span>`}${bar(['58%', '72%', '46%'][n], l.ink, 7, 0.45)}</div>`;
  return (
    `<style>*{box-sizing:border-box}html,body{margin:0;height:100%}i{display:block}.b{height:100%;overflow:hidden;container-type:size;background:${l.bg};color:${l.ink};font-family:${FAMILY[l.font]};padding:16px;display:flex;flex-direction:column;gap:10px}` +
    `h1{margin:0;flex:1;font-size:28px;line-height:34px;letter-spacing:-.02em;font-weight:800;white-space:nowrap;overflow:hidden}` +
    `.h{position:relative;overflow:hidden;flex:1 1 130px;min-height:112px;border-radius:${r}px;background:${l.acc};color:${on};padding:18px;display:flex;flex-direction:column;gap:10px}.h svg{position:absolute;right:20px;top:50%;height:min(66%,120px);transform:translateY(-50%)}.h u{position:absolute;right:26px;top:50%;height:min(64%,128px);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:conic-gradient(${on} 0 68%,transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 73%);mask:radial-gradient(closest-side,transparent 72%,#000 73%)}.h u+u{background:${on};opacity:.25}` +
    `.r{flex:0 1 104px;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.c{min-height:0;border-radius:${r}px;background:${l.card};padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;box-shadow:0 1px 3px rgba(0,0,0,.07)}.c b{color:${l.acc};line-height:0}.c svg{width:36px;height:36px}.c span{width:30px;height:30px;border-radius:${l.corner === 'sharp' ? 3 : 15}px}` +
    `.l{flex:none;border-radius:${r}px;background:${l.card};padding:14px;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.07)}@container (max-height:330px){.l{display:none}}</style><div class="b">` +
    `<div style="flex:none;display:flex;align-items:center;gap:12px"><h1>${esc(name)}</h1><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${l.card}"></span></div>` +
    `<div class="h">${bar('30%', on, 8, 0.6)}${bar('44%', on, 24, 0.95)}${bar('36%', on, 8, 0.6)}${a ? glyphText(a) : '<u></u><u></u>'}</div>` +
    `<div class="r">${cell(b, 0)}${cell(c, 1)}${cell(d, 2)}</div><div class="l"><span style="width:24px;height:24px;border-radius:50%;border:3px solid ${l.acc}"></span><div style="flex:1;display:flex;flex-direction:column;gap:7px">${bar('58%', l.ink, 8, 0.75)}${bar('34%', l.ink, 7, 0.3)}</div></div></div>`
  );
}

/** What is asked, once: the one that is sliding away is not it. */
function Asked({ children }: { children: ReactNode }) {
  return <span className={useIsPresent() ? 'q-ask' : undefined}>{children}</span>;
}

/** What stands under the picture, or over it. One question turns into the next as SwiftUI's own push does (AnyTransition.push(from:)): the
 *  new one moves in from the side while it fades in, the old one moves out to the other side while it fades out. Their app stays put. */
function Slide({ id, back, className, foot, children }: { id: string; back: boolean; className: string; foot?: boolean; children: ReactNode }) {
  return (
    <div className={cx('aq-slide', className)}>
      <AnimatePresence initial={false} mode="popLayout" custom={back ? -1 : 1} anchorY={foot ? 'bottom' : 'top'}>
        <Leaf key={id} to={back ? -1 : 1}>
          {children}
        </Leaf>
      </AnimatePresence>
    </div>
  );
}
const LEAF = {
  before: (to: number) => ({ x: still() ? '0%' : to * 100 + '%', opacity: 0 }), // with Reduce Motion it only fades
  here: { x: '0%', opacity: 1 },
  after: (to: number) => ({ x: still() ? '0%' : to * -100 + '%', opacity: 0 }),
};
function Leaf({ to, children, ref }: { to: number; children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const here = useIsPresent();
  return (
    <motion.div ref={ref} className={here ? 'aq-new' : 'aq-old'} inert={!here} aria-hidden={!here || undefined} custom={to} variants={LEAF} initial="before" animate="here" exit="after" transition={still() ? FADE : PUSH}>
      {children}
    </motion.div>
  );
}

const Aa = ({ family }: { family: string }) => (
  <svg viewBox="0 0 118 83" aria-hidden="true">
    <text x="59" y="57" textAnchor="middle" fontSize="44" fontWeight="700" fill="currentColor" style={{ fontFamily: family }}>
      Aa
    </text>
  </svg>
);
/** A name in the app's own letters, as large as its tile lets it be. */
function Called({ children, style }: { children: string; style: CSSProperties }) {
  return (
    <span className="aq-called" style={style} ref={useWhole(children)}>
      {children}
    </span>
  );
}

export default function AskPics(o: Handed): ReactElement {
  const { brief, q, ans } = o;
  const v = o.v === '2' ? '2' : '1';
  const travels = o.v === '3'; // the first look, with their app as a row of pictures of its screens (ShowRow.tsx)
  const step = stepOf(o);
  const id = step === 'q' ? `q:${q?.id}:${o.sub || ''}` : step;
  const look = o.look && typeof o.look !== 'string' ? o.look : null;
  const name = o.named || brief.name || 'My app';
  // What was tapped a moment ago, before it is really given: seen in the app at once, and gone on with after MOVES_ON.
  const [tried, setTried] = useState<{ id: string; look?: Look; font?: AppFont | null; accent?: string | null; name?: string; key: string } | null>(null);
  const now = tried && tried.id === id ? tried : null;
  const timer = useRef(0);
  const [lit, setLit] = useState<Lit>(null);
  const [fly, setFly] = useState<{ n: number; what: ReactNode; from: DOMRect } | null>(null);
  const count = useRef(0);
  const under = useRef<HTMLDivElement>(null);
  // The room under a travelling app only ever grows: the app keeps its size from question to question, so nothing jumps while it moves.
  const deep = useRef(0);
  useLayoutEffect(() => {
    const el = under.current;
    if (!travels || !el) return;
    deep.current = Math.max(deep.current, el.offsetHeight);
    el.style.minHeight = deep.current + 'px';
  });
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const born = useRef(true);

  // Which way they went, for the slide.
  const place = o.at * 10 + ['font', 'name', 'first', 'imp'].indexOf(step) + (o.sub ? 0.5 : 0);
  const was = useRef(place);
  const backwards = place < was.current;
  useEffect(() => {
    was.current = place;
    window.clearTimeout(timer.current);
    setTried(null);
    setFly(null);
    setLit(null);
    // VoiceOver goes on from the question, not from a button that has gone.
    if (born.current) born.current = false;
    else head.current?.focus({ preventScroll: true });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const soon = (f: () => void) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(f, MOVES_ON);
  };
  /** An answer that is on its way already: a second tap on it does not begin its moment again (a quick thumb was held there for good, 26 December 2026). */
  const going = (key: string) => now?.key === key;
  const touch = () => (sfx('tap'), void haptic('tick'));

  /* ---------- their app ---------- */
  const seen = now?.look || look || (o.look === null ? brief.looks[0] : null) || PLAIN;
  const font = now?.font !== undefined ? now.font : o.font || null;
  const accent = now?.accent !== undefined ? now.accent : o.accent || null;
  const called = now?.name || name;
  const parts = useMemo(() => (o.model?.html ? featuresOf(o.model.html) : []), [o.model?.html]);
  const hides = useMemo(() => hidesOf(o.model?.html || ''), [o.model?.html]);
  const kind = o.model?.id || '';
  const partOf = (label: string) => parts.find((p) => p.label === label)?.id || '';
  const picks = o.feat ? ans[o.feat.id]?.picks || [] : null;
  const off = picks ? leftOut(kind, parts, picks).map((p) => p.id).join(' ') : '';
  // Everything they have said yes to so far, drawn into their app while there is no page of it yet.
  const chosen = o.qs.flatMap((x) => (aboutUs(x.id) ? [] : (ans[x.id]?.picks || []).map((l) => x.opts.find((y) => l === y.l || l.startsWith(y.l + ': ')))));
  const drawnPics = [...new Set(chosen.flatMap((x) => (x?.i ? [x.i] : [])))].slice(-4);
  const own = (o.ours ? o.page : '') || (o.model?.html && o.look === null ? o.model.html : '');
  const page = useMemo(() => {
    const type = font || null;
    // One of our own apps, in the look, with the parts that are on so far.
    if (own) return peekDoc(filled(retitle(withOff(o.look === null ? themeModel(own, seen) : own, off ? off.split(' ') : []), called)), {}, undefined, null, type, accent, { head: TELL });
    if (o.plan) return o.plan;
    if (o.page) {
      const p = called !== brief.name ? renameApp(o.page, nameOf(o.page) || brief.name, called) : o.page;
      return kitOf(p) ? peekDoc(themeModel(p, brief.named ? null : look, true), {}, undefined, null, type, accent, { head: TELL }) : told(frameDoc(p, false, undefined, null, type, accent));
    }
    return step === 'read' ? '' : drawnApp(accent ? { ...seen, acc: accent } : seen, called, drawnPics);
  }, [own, off, o.plan, o.page, seen.id, seen.bg, called, font?.id, accent, step === 'read', drawnPics.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  // The first thing that is seen is drawn, because that is there at once; the app itself fades in over it as soon as it stands.
  const first = useMemo(() => (step === 'read' ? '' : drawnApp(seen, called, [])), [seen, called, step === 'read']); // eslint-disable-line react-hooks/exhaustive-deps
  /* ---------- or a row of pictures of its screens (?qs=3) ---------- */
  // One of our own apps is that from the first question to the last, whatever has come of the page in its look.
  const bare = o.model?.html || own;
  // Every answer there can be is in the page from the start, and shown once it is theirs: so nothing is loaded again for one.
  const every = useMemo(() => (travels && !bare ? o.qs.flatMap((x) => (aboutUs(x.id) || x.pick === 'text' ? [] : x.opts.map((y, i) => ({ id: `${x.id}-${i}`.replace(/[^\w-]/g, ''), label: y.l, eg: y.eg, icon: y.i })))).slice(0, 40) : []), [travels, !!bare, o.qs]);
  const theirs = travels && !bare && kitOf(o.page) ? o.page : '';
  const base = bare ? filled(bare) : theirs || (travels ? sampleApp(brief.name || 'My app', PLAIN, every, iconOf(brief.name || '', every)) : ''); // the page as it is before a look is on it, so that it is loaded once
  const live = useMemo(() => (travels && step !== 'read' && !o.plan && !(o.page && !bare && !theirs) ? retitle(base, brief.name || 'My app') : ''), [travels, base, step === 'read', !!o.plan]); // eslint-disable-line react-hooks/exhaustive-deps
  const wear = useMemo(() => {
    const dressed = themeModel(base, theirs && brief.named ? null : seen, true);
    const got = bare ? off.split(' ').filter(Boolean) : theirs ? [] : every.filter((x) => !chosen.some((y) => y?.l === x.label)).map((x) => x.id);
    return wears(kitAccent(dressed, accent), font, got, called);
  }, [base, seen.id, seen.bg, accent, font?.id, called, off, chosen.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [go, setGo] = useState<Go | null>(null);
  const went = useRef(0); // when it last set out over several screens: the next question does not send it off again
  const travel = (to: Omit<Go, 'n'>) => {
    if (!travels) return;
    went.current = Date.now();
    setGo((g) => ({ n: (g?.n || 0) + 1, ...to }));
  };
  useEffect(() => {
    if (!travels || step === 'read' || step === 'think' || step === 'look') return;
    if (step === 'name') return travel({ go: 'top' }); // where its name stands
    if (Date.now() - went.current > 1100) travel({ go: 'next' });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- a tap: the picture goes up into the app, and to its place there when it has one ---------- */
  const flown = useRef(0);
  const held = useRef<{ el: HTMLElement; word: string } | null>(null); // a part whose place in the app is not known yet
  const up = (el: HTMLElement, word: string, art: ReactNode = null) => {
    if (travels) return; // the row makes one move for a question; a card that flew up and landed on nothing was a second one (26 December 2026)
    const what = art || (
      <span className="aq-pic is-big">
        <Glyph word={word} />
      </span>
    );
    held.current = null;
    flown.current = Date.now();
    setFly({ n: ++count.current, what, from: (el.querySelector('.aq-pic') || el).getBoundingClientRect() });
  };
  const box = () => root.current?.querySelector('.aq-app')?.getBoundingClientRect();
  useLayoutEffect(() => {
    const el = card.current;
    const app = box();
    if (!fly || !el || !app) return;
    const w = Math.min(204, app.width * 0.56, (app.height * 0.62 * 118) / 83);
    const h = (w * 83) / 118;
    const to = { x: app.left + (app.width - w) / 2, y: app.top + (app.height - h) / 2 };
    Object.assign(el.style, { width: w + 'px', height: h + 'px', left: to.x + 'px', top: to.y + 'px' });
    if (still()) animate(el, { opacity: [0, 1] }, FADE);
    else animate(el, { x: [fly.from.left - to.x, 0], y: [fly.from.top - to.y, 0], scale: [fly.from.width / w, 1] }, SNAPPY);
    const t = window.setTimeout(() => land(), MOVES_ON + 160);
    return () => window.clearTimeout(t);
  }, [fly?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  /** It has stood long enough, and goes. */
  const land = () => {
    const el = card.current;
    if (!el) return;
    const n = count.current;
    const gone = () => setFly((f) => (f && f.n === n ? null : f));
    animate(el, { opacity: 0 }, FADE).then(gone, gone);
  };
  // A part that has a place in what is seen of the app arrives there by itself (AppPic.tsx), and nothing else moves. One that has none stands
  // large for a moment instead.
  const stands = (seen: boolean) => {
    const h = held.current;
    held.current = null;
    if (h && !seen) up(h.el, h.word);
  };

  /* ---------- what is asked ---------- */
  let ask = '';
  let more = ''; // read out, not shown
  let tiles: ReactNode = null;
  let n = 0; // how many tiles, for how they are laid out
  let foot: ReactNode = null;
  let back: (() => void) | null = null;
  let type: (() => void) | null = null;
  let next: (() => void) | null = null; // what Next does, for the second look's arrow
  let mine = ''; // their own words, on the picture
  const acc = readable(accent || (seen === PLAIN ? '#5b5b63' : seen.acc), document.documentElement.dataset.dark === '1' ? '#000000' : '#ffffff', 3);
  const quietBtn = (words: string, act: () => void, on = false) => (
    <button type="button" className={cx('aq-go q-none', on && 'is-on')} onClick={() => (touch(), act())}>
      {words}
    </button>
  );
  const nextBtn = (words: string, act: () => void) => (
    <button type="button" className="aq-go is-acc" onClick={() => (sfx('pick'), void haptic('light'), act())}>
      {words}
    </button>
  );

  if (step === 'look') {
    ask = 'Pick its look';
    more = 'Four drawn for what you asked. Tap one and it starts.';
    n = brief.looks.length;
    type = () => o.type('look');
    tiles = brief.looks.map((l, i) => (
      <Tile
        key={l.id}
        name={l.name}
        says={`${l.name}. ${l.line}`}
        on={now?.key === l.id}
        className="q-look"
        art={<LookArt look={l} />}
        onPick={() => {
          if (going(l.id)) return;
          touch();
          setTried({ id, look: l, key: l.id });
          soon(() => (track('app_journey', { step: 'look', n: i, own: false }), o.setLook(l), o.setAt(1)));
        }}
      />
    ));
  } else if (step === 'q' && q) {
    const a = ans[q.id];
    const picked = a?.picks || [];
    const broad = o.sub ? q.opts.find((x) => x.l === o.sub && x.sub.length) : undefined;
    const has = picked.length > 0 || !!a?.own;
    back = broad ? () => o.setSub(null) : o.at > o.floor ? () => o.setAt(o.at - 1) : null;
    ask = broad ? broad.l : ASK[q.id] || q.ask;
    more = broad ? (q.pick === 'many' ? 'Tap every one that fits.' : 'Which one?') : q.id === 'feat' ? 'Everything it needs is in already. Tap every one you want as well.' : q.pick === 'many' ? 'Tap every one you want.' : q.pick === 'one' ? 'Tap one.' : 'Type it in.';
    const none = () => o.answer({ picks: [], own: '', auto: true, none: true });
    const words = noneOf(q);
    if (q.pick === 'text') {
      n = 1;
      tiles = (
        <button type="button" className={cx('aq-field q-type', a?.own && 'is-on')} data-own={!!a?.own || undefined} onClick={() => (touch(), o.type('q'))}>
          <span>{a?.own || q.hint || 'Tap to type'}</span>
          <LineIcon name="pencil" size={20} />
        </button>
      );
      next = a?.own ? () => o.answer({ picks: [], own: a.own }) : null;
      foot = next ? nextBtn('Next', next) : quietBtn(words, none, !!a?.none);
    } else if (broad) {
      n = broad.sub.length;
      tiles = broad.sub.map((x) => {
        const l = `${broad.l}: ${x}`;
        const on = picked.includes(l) || now?.key === l;
        return (
          <button
            key={x}
            type="button"
            className={cx('aq-chip q-chip', on && 'is-on')}
            aria-pressed={on}
            onClick={(e) => {
              if (q.pick !== 'one') return void (touch(), o.pickSub(broad.l, x));
              if (going(l)) return;
              touch();
              setTried({ id, key: l });
              up(e.currentTarget, broad.i);
              soon(() => o.pickSub(broad.l, x));
            }}
          >
            {x}
          </button>
        );
      });
      foot = q.pick === 'one' ? null : nextBtn('Done', () => o.setSub(null));
    } else {
      n = q.opts.length;
      if (!(DESIGN === 'plan' && q.id === 'feat')) type = () => o.type('q');
      mine = a?.own || '';
      const names = shortNames(q.opts.map((x) => x.l));
      const isFeat = q.id === 'feat';
      const things = thingsFor(q.opts.map((x) => (isFeat && partOf(x.l) ? partWord(kind, partOf(x.l), x.i) : x.i)));
      tiles = q.opts.map((x, i) => {
        const inside = picked.filter((y) => y.startsWith(x.l + ': ')).map((y) => y.slice(x.l.length + 2));
        const on = now ? now.key === x.l : picked.includes(x.l) || inside.length > 0;
        const part = isFeat ? partOf(x.l) : '';
        const word = isFeat ? partWord(kind, part, x.i) : x.i;
        return (
          <Tile
            key={x.l}
            name={inside.length ? inside.join(', ') : part ? partName(kind, part, x.l) : names[i]}
            says={`${x.l}. ${inside.length ? inside.join(', ') : x.eg}`}
            on={on}
            more={x.sub.length > 0}
            word={word}
            thing={things?.[i]}
            className="q-opt"
            onPick={(el) => {
              if (x.sub.length) return void (touch(), o.setSub(x.l));
              if (going(x.l)) return;
              touch();
              if (q.pick === 'many') {
                if (!on) {
                  setLit(part ? { id: part, hide: hides[part] || '' } : null);
                  const place = travels && live ? (bare ? part : theirs ? '' : `${q.id}-${i}`.replace(/[^\w-]/g, '')) : '';
                  if (place) travel({ go: 'part', id: place });
                  if (part || place) held.current = { el, word };
                  else up(el, word);
                }
                return o.toggle(x.l);
              }
              setTried({ id, key: x.l });
              up(el, word);
              soon(() => o.toggle(x.l));
            }}
          />
        );
      });
      // An answer that is on its way does not change the button under a finger: it says Next only when they have come back to it.
      next = has && !now ? () => o.answer({ picks: picked, own: a?.own || '' }) : null;
      foot = next ? nextBtn('Next', next) : quietBtn(words, none, !!a?.none);
    }
  } else if (step === 'font') {
    const all = fontsFor(look ? look.font : 'grotesk').filter((f) => DESIGN !== 'plan' || planFonts().includes(f.id));
    all.forEach(loadFont);
    ask = 'Pick its font';
    n = all.length;
    back = o.at > o.floor ? () => o.setAt(o.qs.length) : null;
    tiles = all.map((f) => (
      <Tile
        key={f.id}
        name={LIKE[f.id] || f.name}
        says={`${f.name}. ${f.line}`}
        on={now?.key === f.id}
        className="is-own q-font"
        art={<Aa family={`'${f.display}', serif`} />}
        onPick={() => {
          if (going(f.id)) return;
          touch();
          setTried({ id, font: f, key: f.id });
          soon(() => (track('app_journey', { step: 'font', font: f.id }), o.setFont(fontById(f.id))));
        }}
      />
    ));
    foot = quietBtn('Keep its own', () => (track('app_journey', { step: 'font', font: 'own' }), o.setFont(null)));
  } else if (step === 'name') {
    const all = [brief.name || 'My app', ...brief.alt].slice(0, 4);
    ask = 'Name it';
    n = all.length;
    type = () => o.type('name');
    back = () => (o.st && !o.st.font ? o.setAt(o.qs.length) : o.setFont(undefined));
    const ink = contrast(accent || seen.acc, seen.bg) >= 3 ? accent || seen.acc : seen.ink;
    tiles = all.map((x, i) => (
      <Tile
        key={x}
        name=""
        says={x}
        on={now ? now.key === x : false}
        className="is-own is-name q-font q-name"
        art={<Called style={{ color: ink, fontFamily: font ? `'${font.display}', serif` : undefined }}>{x}</Called>}
        onPick={(el) => {
          if (going(x)) return;
          touch();
          setTried({ id, name: x, key: x });
          up(el, '', <span className="aq-pic is-name" style={{ background: seen.card }}><Called style={{ color: contrast(accent || seen.acc, seen.card) >= 3 ? accent || seen.acc : seen.ink, fontFamily: font ? `'${font.display}', serif` : FAMILY[seen.font] }}>{x}</Called></span>);
          soon(() => (track('app_journey', { step: 'name', n: i }), o.setNamed(x)));
        }}
      />
    ));
    foot = quietBtn('Keep it', () => (track('app_journey', { step: 'name', n: 0 }), o.setNamed(all[0])));
  } else if (step === 'first' || step === 'imp') {
    const first = step === 'first';
    const got = first ? o.rows : o.sets.map((x) => `${x.name}, ${x.n.toLocaleString()}`);
    ask = first ? `Add ${brief.first?.what}` : `Bring in ${brief.imp?.what}`;
    more = got.length ? 'They will be in your app when it opens.' : first ? 'Type in the first few now, and it opens with them in.' : 'Do it now, and it opens with them in.';
    n = 1;
    tiles = got.length ? (
      <ul className="aq-got">
        {got.slice(-3).map((x, i) => (
          <li key={got.length + ':' + i}>
            <LineIcon name="check" size={18} />
            <span data-own>{x}</span>
          </li>
        ))}
      </ul>
    ) : null;
    foot = (
      <>
        {got.length ? nextBtn('Done', o.noMore) : nextBtn(first ? 'Add one' : 'Bring them in', first ? o.addFirst : o.bringIn)}
        {got.length ? quietBtn(first ? 'Add another' : 'Bring in another', first ? o.addFirst : o.bringIn) : quietBtn(first ? 'Add later' : 'Not now', o.noMore)}
      </>
    );
  } else {
    ask = step === 'read' ? 'Reading what you asked' : '';
    if (step === 'read') foot = o.way;
    more = step === 'think' ? 'Thinking of what to ask you next.' : '';
  }

  const top = (
    <header className="aq-top q-where">
      {back ? (
        <button key="back" type="button" className="aq-round" aria-label="Back" onClick={() => (sfx('back'), back())}>
          <I.back />
        </button>
      ) : (
        <button key="stop" type="button" className="aq-round" aria-label="Stop" onClick={() => (sfx('back'), o.stop())}>
          <I.close />
        </button>
      )}
      {o.cut ? (
        <span className="aq-cut">{o.says}</span>
      ) : (
        <span className="aq-bar" role="progressbar" aria-label="How far along your app is" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(o.pct)}>
          <i style={{ transform: `scaleX(${Math.max(3, o.pct) / 100})` }} />
        </span>
      )}
      {type ? (
        <button type="button" className={cx('aq-round q-own', mine && 'is-on')} aria-label={step === 'look' ? 'Describe your own look' : 'Type your own'} onClick={() => (touch(), type())}>
          <LineIcon name="pencil" size={20} />
        </button>
      ) : (
        <span className="aq-round is-none" />
      )}
    </header>
  );
  const app = (
    <div className="aq-stage">
      {step === 'read' ? (
        <div className="aq-reading q-reading">
          <EMark size={44} />
        </div>
      ) : live ? (
        <ShowRow html={live} wear={wear} go={go} first={<span />} onSeen={stands} style={{ background: seen.bg }}>
          {mine && (
            <span className="aq-mine" data-own>
              {mine}
            </span>
          )}
        </ShowRow>
      ) : (
        <AppPic focus={page.includes('aq:1,r:R') && (step === 'name' ? 'hue' : true)} page={page} first={first} lit={lit} edge={v === '2'} onStand={stands} style={{ background: own || o.page || o.plan ? undefined : seen.bg }}>
          {mine && (
            <span className="aq-mine" data-own>
              {mine}
            </span>
          )}
        </AppPic>
      )}
    </div>
  );
  const question = (
    <Slide id={id} back={backwards} className="aq-qbox">
      {ask && (
        <h2 ref={head} tabIndex={-1} className="aq-ask">
          <Asked>{ask}</Asked>
          {more && <span className="aq-say" data-laws-skip>{'. ' + more}</span>}
        </h2>
      )}
    </Slide>
  );
  return (
    <MotionConfig reducedMotion="user">
    <div ref={root} className={cx('aq q-step', 'is-' + v, 'st-' + step)} style={{ ['--turn' as string]: TURN + 'ms', ['--ease' as string]: EASE, ['--aa' as string]: acc, ['--aaink' as string]: inkOn(acc), ['--abg' as string]: seen.bg, ['--aink' as string]: seen.ink } as CSSProperties}>
      <span className="aq-say" data-laws-skip role="status">
        {o.says}
      </span>
      {top}
      {v === '1' && question}
      {app}
      <div ref={under} className={cx('aq-under', n < 4 && 'is-few')}>
        {v === '2' && (
          <div className="aq-head">
            <button type="button" className="aq-arrow" aria-label="Back" disabled={!back} onClick={() => (sfx('back'), back?.())}>
              <I.back />
            </button>
            {question}
            <button type="button" className="aq-arrow" aria-label="Next" disabled={!next} onClick={() => (sfx('pick'), next?.())}>
              <I.next />
            </button>
          </div>
        )}
        <Slide id={id} back={backwards} className="aq-tbox" foot>
          {tiles && <div className={cx('aq-tiles q-opts', 'n' + n, step === 'name' && 'is-names', step === 'q' && o.sub && 'is-chips')} role="group" aria-label={ask}>{tiles}</div>}
        </Slide>
        <div className="aq-foot q-foot">{foot}</div>
      </div>
      {fly && (
        <div ref={card} key={fly.n} className="aq-fly" aria-hidden="true">
          {fly.what}
        </div>
      )}
    </div>
    </MotionConfig>
  );
}

/** One of our own apps with its example things in, so that what an answer adds can be seen: an empty one looked like nothing (the blind score,
 *  23 December 2026). Only the picture above the questions: their app opens empty. */
const filled = (html: string): string => forWhom(html).replace(/<html\b([^>]*)>/i, (m, a: string) => (/\bdata-demo=/i.test(a) ? m : `<html${a} data-demo="1">`));

/** A page still being written has no script of its own: ours, which only looks where things are, goes in. */
const told = (doc: string): string => doc.replace(/<\/head>/i, () => TELL + '</head>');

/** What each part hides when it is out (its own note, in the page): where to look for it when it goes in. */
function hidesOf(html: string): Record<string, string> {
  try {
    const list = JSON.parse(/<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1] || '[]') as { id?: unknown; hide?: unknown }[];
    return Object.fromEntries(list.map((x) => [String(x.id), typeof x.hide === 'string' ? x.hide : '']));
  } catch {
    return {};
  }
}

/** A look as a little piece of an app in it: its page, its card, its two colours, its corners and its letters. */
function LookArt({ look: l }: { look: Look }) {
  const r = { sharp: 2, soft: 7, pill: 12 }[l.corner];
  return (
    <svg viewBox="0 0 181 83" preserveAspectRatio="xMidYMid slice" style={{ background: l.bg }}>
      <rect x="14" y="14" width="96" height="55" rx={r} fill={l.card} />
      <text x="24" y="42" fontSize="24" fontWeight="800" fill={l.ink} style={{ fontFamily: FAMILY[l.font] }}>
        Aa
      </text>
      <rect x="24" y="51" width="44" height="7" rx={l.corner === 'sharp' ? 1 : 3.5} fill={l.ink} opacity=".28" />
      <rect x="119" y="14" width="48" height="33" rx={r} fill={l.acc} />
      <rect x="119" y="54" width="48" height="15" rx={l.corner === 'sharp' ? 1 : 7.5} fill={l.acc2} />
    </svg>
  );
}
