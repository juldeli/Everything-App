// The questions while an app is made (26 December 2026; Julian: "Yes, build it"). Two kinds of screen, and never a preview that could be taken for
// a choice:
//
//   With their app to be seen (one of our own, or the AI's design once it has come): one iPhone on a flat colour, which never moves, and the
//   choices in a white tray over its foot. After Bitmoji's own editor, measured on its App Store pictures: a figure on a stage, a tray of tiles
//   under it, one bold line over them.
//   Before that: a plain page with the question in large letters and a full row for every answer. After Cal AI's first questions. No phone, because
//   there is nothing true to put on it. When the design comes, the phone and the tray rise over the page.
//
// What is asked, when, and what an answer does is still Journey.tsx's. This is only how it looks, so nothing in lib/kinds.ts, in the care check on
// typed words or in what is sent to the AI is any different with it.
import { AnimatePresence, motion, MotionConfig, useIsPresent } from 'motion/react';
import { type CSSProperties, type ReactElement, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '../askpics.css';
import { DESIGN } from '../config';
import { leftOut, wantedParts } from '../lib/extras';
import { featuresOf } from '../lib/features';
import { type AppFont, fontById, fontsFor, loadFont } from '../lib/fonts';
import { themeFont } from '../lib/themes';
import { forWhom } from '../lib/host';
import { kitAccent, kitOf } from '../lib/kit';
import { type Answer, type Brief, type Look, type Q, contrast, frameDoc, nameOf, noneOf, renameApp } from '../lib/make';
import { cardOf, type ModelId, retitle, themeModel } from '../lib/models';
import { haptic } from '../lib/native';
import { planFonts } from '../lib/plans';
import { sfx } from '../lib/sound';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { LineIcon } from '../ui/icons';
import { I } from '../ui/kit';
import { EMark } from '../ui/mark';
import { Swap } from '../ui/Swap';
import { useWhole } from '../ui/whole';
import { Glyph, partName, saidOf } from './choice';
import { partWord } from './part-names';
import { type Go, lowDoc, showDoc, ShowPhone, wears } from './ShowPhone';

const MOVES_ON = 700; // one answer goes on by itself: long enough to see what it did, short enough not to be waited for
// How it moves. The curve is an iPhone sheet's, as Ionic and vaul publish it (MIT; design/motion-sources.md).
const SHEET = [0.32, 0.72, 0, 1] as const;
const TURNS = { duration: 0.42, ease: SHEET };
const RISES = { duration: 0.62, ease: SHEET };
const still = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// The classes that begin with q- (q-ask, q-look, q-opt, q-none, q-font, q-name, q-chip, q-step, q-use) are what the tests take hold of, here and in
// Journey.tsx. Nothing is drawn by them.
/** What Journey.tsx knows and can do. */
export type Handed = {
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
  /** It is one of our own apps, and its page is still on its way. */
  coming: boolean;
  /** The designed page so far, whether that is all of it, and whether it is one of our own apps. */
  page: string;
  whole: boolean;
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
/** Until they have a look (they typed one, or this kind is not asked), the app is drawn in plain greys: no colour is made up for it. */
const PLAIN: Look = { id: '', name: '', line: '', bg: '#f2f2f4', card: '#ffffff', ink: '#1d1d1f', acc: '#6e6e76', acc2: '#c9c9cf', font: 'grotesk', corner: 'soft' };
const FAMILY: Record<Look['font'], string> = { round: 'ui-rounded,"SF Pro Rounded",system-ui,sans-serif', serif: 'ui-serif,"New York",Georgia,serif', mono: 'ui-monospace,"SF Mono",Menlo,monospace', grotesk: 'system-ui,-apple-system,"Helvetica Neue",sans-serif' };

const mixed = (a: string, b: string, part: number): string => {
  const n = (h: string) => (/^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : [110, 110, 118]);
  const [x, y] = [n(a), n(b)];
  return '#' + x.map((v, i) => Math.round(v * part + y[i] * (1 - part)).toString(16).padStart(2, '0')).join('');
};
/** What the phone stands on: a light tint of the app's own colour, strong enough to be told from the white tray under it. An app whose colour is
 *  white or nearly so gives its page's instead. */
function stageOf(l: Look, accent: string | null): string {
  if (document.documentElement.dataset.dark === '1') return mixed(accent || l.acc, '#1c1c1e', 0.3);
  for (const [c, part] of [[accent || l.acc, 0.22], [accent || l.acc, 0.4], [l.bg, 0.22]] as const) {
    const tint = mixed(c, '#ffffff', part);
    if (contrast(tint, '#ffffff') > 1.16) return tint;
  }
  return '#e3e3e8';
}

/** What is asked, once: the one that is on its way out is not it. */
function Asked({ children }: { children: ReactNode }) {
  return <span className={useIsPresent() ? 'q-ask' : undefined}>{children}</span>;
}

/** One question with its answers. The next one comes over it from a little to the side while this one goes: 40 points and a fade, 420 ms. */
const LEAF = {
  before: (to: number) => ({ x: still() ? 0 : to * 40, opacity: 0 }),
  here: { x: 0, opacity: 1 },
  after: (to: number) => ({ x: still() ? 0 : to * -40, opacity: 0, transition: { ...TURNS, duration: still() ? 0.2 : 0.24 } }),
};
function Leaf({ to, children }: { to: number; children: ReactNode }) {
  const here = useIsPresent();
  // The next question may have two buttons where this one had one: this one goes at the size it had, or its answers were squeezed as it went (30 December 2026).
  const me = useRef<HTMLDivElement>(null);
  const tall = useRef(0);
  useEffect(() => {
    const el = me.current;
    if (!el || !here) return;
    el.style.height = '';
    const ro = new ResizeObserver(() => (tall.current = el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [here]);
  useLayoutEffect(() => {
    if (!here && me.current && tall.current) me.current.style.height = tall.current + 'px';
  }, [here]);
  return (
    <motion.div ref={me} className={cx('aq-leaf', here ? 'aq-new' : 'aq-old')} inert={!here} aria-hidden={!here || undefined} custom={to} variants={LEAF} initial="before" animate="here" exit="after" transition={still() ? { duration: 0.2 } : TURNS}>
      {children}
    </motion.div>
  );
}

/** A name in the app's own letters, as large as its place lets it be. */
function Called({ children, style }: { children: string; style?: CSSProperties }) {
  return (
    <span className="aq-called" style={style} ref={useWhole(children)}>
      {children}
    </span>
  );
}
/** A look as its two colours, one over the other. */
const Discs = ({ look }: { look: Look }) => (
  <span className="aq-discs" style={{ '--one': look.bg, '--two': look.acc } as CSSProperties} />
);

/** An answer: a tile in the tray, a row on a page of its own. */
type Choice = { key: string; name: ReactNode; line?: string; says: string; art?: ReactNode; on: boolean; more?: boolean; className: string; own?: boolean; act: () => void };
function Pick({ c }: { c: Choice }) {
  return (
    <button type="button" className={cx('aq-pick', c.on && 'is-on', c.more && 'is-more', c.className)} aria-pressed={c.on} aria-label={c.says} data-own={c.own || undefined} onClick={c.act}>
      {c.art}
      <span className="aq-words">
        <span className="aq-name">{c.name}</span>
        {c.line && <span className="aq-line">{c.line}</span>}
      </span>
    </button>
  );
}

export default function AskPics(given: Handed): ReactElement {
  // Everything is answered and the app is on its way in: this page stays as it was tapped until that is over it. It lost its button and its answer in the
  // meantime (30 December 2026).
  const over = !given.coming && stepOf(given) === 'none';
  const asked = useRef(given);
  if (!over) asked.current = given;
  const o = asked.current;
  const { brief, q, ans } = o;
  const [ready, setReady] = useState(false); // their app stands on the phone
  // One of our own apps with its example things in, or the AI's design once all of it is there.
  const bare = o.model?.html || (o.ours ? o.page : '');
  // One of ours is there in a moment, so nothing is asked before it can be: the looks stood on a page of their own for a tenth of a second, still sliding
  // in, and were asked again on the tray that came over them (30 December 2026).
  const step = (o.coming || (!!bare && !ready)) && !o.allDone ? 'read' : stepOf(o);
  const id = step === 'q' ? `q:${q?.id}:${o.sub || ''}` : step;
  const look = o.look && typeof o.look !== 'string' ? o.look : null;
  // What was tapped a moment ago, before it is really given: seen in the app at once.
  const [tried, setTried] = useState<{ id: string; look?: Look; font?: AppFont | null; name?: string; key: string } | null>(null);
  const now = tried && tried.id === id ? tried : null;
  const timer = useRef(0);
  const head = useRef<HTMLHeadingElement>(null);
  const born = useRef(true);

  // Which way they went.
  const place = o.at * 10 + ['font', 'name', 'first', 'imp'].indexOf(step) + (o.sub ? 0.5 : 0);
  const was = useRef(place);
  const to = place < was.current ? -1 : 1;
  // In the same moment as the new question stands there, not a moment after it: a tap in between was forgotten again (29 December 2026).
  useLayoutEffect(() => {
    window.clearTimeout(timer.current);
    setTried(null);
  }, [id]);
  useEffect(() => {
    was.current = place;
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

  /* ---------- their app, on the phone ---------- */
  const seen = now?.look || look || (o.look === null ? brief.looks[0] : null) || PLAIN;
  const font = (now?.font !== undefined ? now.font : o.font) || fontById(themeFont(seen)); // a theme comes with a font of its own
  useEffect(() => void (seen.theme && font && loadFont(font)), [seen.theme, font?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const accent = o.accent || null;
  const called = now?.name || o.named || brief.name || 'My app';
  const parts = useMemo(() => (o.model?.html ? featuresOf(o.model.html) : []), [o.model?.html]);
  const kind = o.model?.id || '';
  const partOf = (label: string) => parts.find((p) => p.label === label)?.id || '';
  const off = o.feat ? leftOut(kind, parts, wantedParts(o.feat, ans)).map((p) => p.id).join(' ') : '';
  // In our kit it is loaded once and told what to wear; any other page is dressed first and loaded again.
  const page0 = o.plan ? '' : bare ? filled(bare) : o.whole && o.page ? o.page : '';
  // A theme changes the page's own styles, so for one of those the page is dressed first and comes in over the one that stands.
  const base = useMemo(() => (seen.theme && kitOf(page0) && (bare || !brief.named) ? themeModel(page0, seen, true) : page0), [page0, seen.theme]); // eslint-disable-line react-hooks/exhaustive-deps
  const kit = !!base && !!kitOf(base);
  const low = !bare; // our own leave room for the island, and what the AI draws does not know of it
  const doc = useMemo(
    () => (o.plan ? lowDoc(o.plan) : kit ? showDoc(retitle(base, brief.name || 'My app'), low) : base ? lowDoc(frameDoc(renameApp(base, nameOf(base) || brief.name, called), false, undefined, null, font, accent)) : ''),
    [o.plan, base, kit, ...(kit ? [] : [called, font?.id, accent])], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const wear = useMemo(() => (kit ? wears(kitAccent(themeModel(base, !bare && brief.named ? null : seen, true), accent), font, off.split(' ').filter(Boolean), called) : null), [kit, base, seen.id, seen.bg, accent, font?.id, called, off]); // eslint-disable-line react-hooks/exhaustive-deps
  // It rises once the app stands on it, never with an empty screen; and in two seconds whatever happens.
  const has = !!doc && (step !== 'read' || !!bare);
  const page = useRef<HTMLDivElement | null>(null);
  const rises = () => {
    // How the question on the page is seen at this moment, written on it: the picture of it that fades under the tray (below) is made from that, and one
    // that had slid in was not on it (30 December 2026).
    if (!ready)
      page.current?.getAnimations({ subtree: true }).forEach((a) => {
        try {
          a.commitStyles();
        } catch {
          /* what it moves is a drawn-on piece, or not on the screen */
        }
      });
    setReady(true);
  };
  useEffect(() => {
    if (!has || ready) return;
    const t = window.setTimeout(rises, 2000);
    return () => window.clearTimeout(t);
  }, [has, ready]);
  const staged = has && ready;
  const met = useRef(''); // the question their app was first seen on
  if (staged && !met.current) met.current = id;
  const [go, setGo] = useState<Go | null>(null);
  const show = (to: Omit<Go, 'n'>) => setGo((g) => ({ n: (g?.n || 0) + 1, ...to }));
  // Another question, another screen of the app, so that it is not one picture all the way; the parts of ours each show the screen they are on.
  useEffect(() => {
    if (step === 'name') show({ go: 'top' });
    else if (step === 'font' || (step === 'q' && q?.id !== 'feat' && !o.sub)) show({ go: 'next' });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- what is asked ---------- */
  let ask = '';
  let more = ''; // read out, not shown
  let picks: Choice[] = [];
  let kindOf = ''; // how they are laid out
  let other: ReactNode = null;
  let foot: ReactNode = null;
  let back: (() => void) | null = null;
  let type: (() => void) | null = null;
  let mine = ''; // their own words
  const quietBtn = (words: string, act: () => void, on = false) => (
    <button type="button" className={cx('aq-go q-none', on && 'is-on')} onClick={() => (touch(), act())}>
      <Swap>{words}</Swap>
    </button>
  );
  // Leaving it as it is: the big black button of every question, so it is the plainest thing to do (26 December 2026). It was a pale one, and Julian's
  // dad, who wanted nothing added, did not see it as an answer. Nothing is ever picked for them.
  const easyBtn = (words: string, act: () => void) => (
    <button type="button" className="aq-go is-acc q-none" onClick={() => (sfx('pick'), void haptic('light'), act())}>
      <Swap>{words}</Swap>
    </button>
  );
  const nextBtn = (words: string, act: () => void, className = '') => (
    <button type="button" className={cx('aq-go is-acc', className)} onClick={() => (sfx('pick'), void haptic('light'), act())}>
      <Swap>{words}</Swap>
    </button>
  );

  if (step === 'look') {
    ask = 'Pick its look';
    more = staged ? 'Tap one to see your app in it.' : 'Four drawn for what you asked. Tap one and it starts.';
    kindOf = 'is-looks';
    type = () => o.type('look');
    const give = (l: Look) => (track('app_journey', { step: 'look', n: brief.looks.indexOf(l), own: false }), o.setLook(l), o.setAt(1));
    // With their app on the phone they try as many as they like, and say which; the first one is on it already.
    picks = brief.looks.map((l) => ({
      key: l.id,
      name: l.name,
      line: staged ? undefined : l.line,
      says: `${l.name}. ${l.line}`,
      art: <Discs look={l} />,
      on: staged ? l.id === seen.id : now?.key === l.id,
      className: 'q-look',
      act: () => {
        if (going(l.id)) return;
        touch();
        setTried({ id, look: l, key: l.id });
        if (!staged) soon(() => give(l));
      },
    }));
    if (staged) foot = nextBtn('Use this look', () => give(seen), 'q-use');
  } else if (step === 'q' && q) {
    const a = ans[q.id];
    const picked = a?.picks || [];
    const broad = o.sub ? q.opts.find((x) => x.l === o.sub && x.sub.length) : undefined;
    const has = picked.length > 0 || !!a?.own;
    back = broad ? () => o.setSub(null) : o.at > o.floor ? () => o.setAt(o.at - 1) : null;
    const said = saidOf(q);
    ask = broad ? broad.l : ASK[q.id] || said.ask;
    more = broad ? (q.pick === 'many' ? 'Tap every one that fits.' : 'Which one?') : q.pick === 'many' ? `Tap any you want, or ${noneOf(q).replace(/^(?!I\b)./, (c) => c.toLowerCase())}.` : q.pick === 'one' ? 'Tap one.' : 'Type it in.';
    const none = () => o.answer({ picks: [], own: '', auto: true, none: true });
    const words = noneOf(q);
    const isFeat = q.id === 'feat';
    if (q.pick === 'text') {
      other = (
        <button type="button" className={cx('aq-field q-type', a?.own && 'is-on')} data-own={!!a?.own || undefined} onClick={() => (touch(), o.type('q'))}>
          <span>{a?.own || q.hint || 'Tap to type'}</span>
          <LineIcon name="pencil" size={20} />
        </button>
      );
      foot = a?.own ? nextBtn('Next', () => o.answer({ picks: [], own: a.own })) : easyBtn(words, none);
    } else if (broad) {
      kindOf = 'is-chips';
      picks = broad.sub.map((x) => {
        const l = `${broad.l}: ${x}`;
        return {
          key: x,
          name: x,
          says: x,
          on: picked.includes(l) || now?.key === l,
          className: 'q-chip',
          act: () => {
            if (q.pick !== 'one') return void (touch(), o.pickSub(broad.l, x));
            if (going(l)) return;
            touch();
            setTried({ id, key: l });
            soon(() => o.pickSub(broad.l, x));
          },
        };
      });
      foot = q.pick === 'one' ? null : nextBtn('Done', () => o.setSub(null));
    } else {
      if (!(DESIGN === 'plan' && isFeat)) type = () => o.type('q');
      mine = a?.own || '';
      picks = q.opts.map((x, i) => {
        const inside = picked.filter((y) => y.startsWith(x.l + ': ')).map((y) => y.slice(x.l.length + 2));
        const on = now ? now.key === x.l : picked.includes(x.l) || inside.length > 0;
        const part = isFeat ? partOf(x.l) : '';
        return {
          key: x.l,
          name: inside.length ? inside.join(', ') : part ? partName(kind, part, x.l) : said.opts[i].name,
          line: staged || inside.length ? undefined : x.eg,
          says: `${isFeat ? x.l : said.opts[i].name}. ${inside.length ? inside.join(', ') : x.eg}`,
          art: <Glyph word={isFeat ? partWord(kind, part, x.i) : said.opts[i].icon} />,
          on,
          more: x.sub.length > 0,
          className: 'q-opt',
          act: () => {
            if (x.sub.length) return void (touch(), o.setSub(x.l));
            if (going(x.l)) return;
            touch();
            if (q.pick === 'many') {
              if (!on && part) show({ go: 'part', id: part });
              return o.toggle(x.l);
            }
            setTried({ id, key: x.l });
            soon(() => o.toggle(x.l));
          },
        };
      });
      // An answer that is on its way does not change the button under a finger: it says Next only when they have come back to it.
      foot = has && !now ? nextBtn('Next', () => o.answer({ picks: picked, own: a?.own || '' })) : easyBtn(words, none);
    }
  } else if (step === 'font') {
    const all = fontsFor(look ? look.font : 'grotesk').filter((f) => DESIGN !== 'plan' || planFonts().includes(f.id)).slice(0, 5);
    all.forEach(loadFont);
    ask = staged && !bare && met.current === id ? 'Here it is. Pick its font' : 'Pick its font';
    kindOf = 'is-tiles';
    back = o.at > o.floor ? () => o.setAt(o.qs.length) : null;
    const give = (f: AppFont | null) => (track('app_journey', { step: 'font', font: f ? f.id : 'own' }), o.setFont(f && (fontById(f.id) || null)));
    const at = now?.key || (staged ? 'own' : '');
    const tile = (key: string, name: string, says: string, family: string, f: AppFont | null): Choice => ({
      key,
      name,
      says,
      art: (
        <b className="aq-aa" style={{ fontFamily: family }}>
          Aa
        </b>
      ),
      on: at === key,
      className: 'q-font',
      act: () => {
        if (going(key)) return;
        touch();
        setTried({ id, font: f, key });
        if (!staged) soon(() => give(f));
      },
    });
    picks = [tile('own', 'Its own', 'Its own. The one it came with', FAMILY[seen.font], null), ...all.map((f) => tile(f.id, LIKE[f.id] || f.name, `${f.name}. ${f.line}`, `'${f.display}', serif`, f))];
    if (staged) foot = nextBtn('Use this font', () => give(all.find((f) => f.id === at) || null), 'q-use');
  } else if (step === 'name') {
    const all = [brief.name || 'My app', ...brief.alt].slice(0, 4);
    ask = 'Name it';
    kindOf = 'is-names';
    type = () => o.type('name');
    back = () => (o.st && !o.st.font ? o.setAt(o.qs.length) : o.setFont(undefined));
    picks = all.map((x, i) => ({
      key: x,
      name: <Called style={{ fontFamily: font ? `'${font.display}', serif` : undefined }}>{x}</Called>,
      says: x,
      on: now?.key === x,
      own: true,
      className: 'q-font q-name',
      act: () => {
        if (going(x)) return;
        touch();
        setTried({ id, name: x, key: x });
        soon(() => (track('app_journey', { step: 'name', n: i }), o.setNamed(x)));
      },
    }));
    foot = easyBtn('Keep it', () => (track('app_journey', { step: 'name', n: 0 }), o.setNamed(all[0])));
  } else if (step === 'first' || step === 'imp') {
    const first = step === 'first';
    const got = first ? o.rows : o.sets.map((x) => `${x.name}: ${x.n.toLocaleString()} ready`);
    ask = first ? `Add ${brief.first?.what}` : `Bring in ${brief.imp?.what}`;
    more = got.length ? 'They will be in your app when it opens.' : first ? 'Type in the first few now, and it opens with them in.' : 'Do it now, and it opens with them in.';
    other = got.length ? (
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
  } else if (step === 'read' || step === 'think') {
    ask = step === 'read' ? 'Reading what you asked' : 'Finding the next question';
    if (step === 'read') foot = o.way;
  }
  const waits = step === 'read' || step === 'think';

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
          <b className="aq-dot" style={{ transform: `translateX(${Math.max(3, o.pct)}cqw)` }} />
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
  const question = (
    <>
      <div className="aq-leaves">
        <AnimatePresence initial={false} custom={to}>
          <Leaf key={id} to={to}>
            {ask && (
              <h2 ref={head} tabIndex={-1} className="aq-ask">
                <Asked>{ask}</Asked>
                {more && (
                  <span className="aq-say" data-laws-skip>
                    {'. ' + more}
                  </span>
                )}
              </h2>
            )}
            {/* One of our own looked just like one that is made for them: two of three who tried it for Apple stopped there (30 December 2026). */}
            {step === 'look' && kind && !brief.named && <p className="aq-ready">{cardOf(kind).name} is built in.</p>}
            {waits && (
              <div className="aq-reading q-reading">
                <EMark size={44} />
              </div>
            )}
            {mine && (
              <p className="aq-mine" data-own>
                {mine}
              </p>
            )}
            {picks.length > 0 && (
              <div className={cx('aq-picks q-opts', kindOf, 'n' + picks.length, picks.length === 3 && picks.some((c) => /\S{11}|^.{21}/.test(String(c.name))) && 'is-long')} role="group" aria-label={ask}>
                {picks.map((c) => (
                  <Pick key={c.key} c={c} />
                ))}
              </div>
            )}
            {other}
          </Leaf>
        </AnimatePresence>
      </div>
      <div className="aq-foot q-foot">{foot}</div>
    </>
  );
  // While it rises nothing on it can be pressed: a finger on its way to an answer on the page would land on something else.
  const [rising, setRising] = useState(true);
  // The page they were reading fades under the phone and the tray, or the screen stood empty for a tenth of a second before they came.
  useLayoutEffect(() => {
    const old = page.current;
    const all = document.querySelector('.aq');
    if (!staged || !old || !all) return;
    const left = document.createElement('div');
    left.className = 'aq-left is-page';
    left.inert = true;
    left.ariaHidden = 'true';
    left.append(old.cloneNode(true));
    for (const e of left.querySelectorAll('[class]')) e.setAttribute('class', (e.getAttribute('class') || '').split(' ').filter((c) => !/^(q-|aq-new)/.test(c)).join(' '));
    all.querySelector('.aq-top')?.before(left);
    const gone = () => left.remove();
    left.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(gone, gone);
    page.current = null;
    return gone;
  }, [staged]);
  const rise = still() ? { opacity: 0 } : { y: '100vh' };
  const risen = still() ? { opacity: 1 } : { y: '0vh' };
  return (
    <MotionConfig reducedMotion="never">
      <div className={cx('aq q-step', staged ? 'is-stage' : 'is-page', 'st-' + step, !!bare && 'is-own')} inert={over} style={{ ['--stage' as string]: stageOf(seen, accent) } as CSSProperties}>
        <span className="aq-say" data-laws-skip role="status">
          {o.says}
        </span>
        <AnimatePresence initial={false}>{staged && <motion.div key="back" className="aq-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />}</AnimatePresence>
        {top}
        {has && (
          <div className="aq-stage">
            <motion.div className="aq-lift" initial={rise} animate={staged ? risen : rise} transition={still() ? { duration: 0.2 } : RISES}>
              <ShowPhone doc={doc} wear={wear} go={go} low={low} bg={seen.bg} onUp={rises} />
            </motion.div>
          </div>
        )}
        {staged ? (
          <motion.div className="aq-tray" inert={rising} initial={rise} animate={risen} transition={still() ? { duration: 0.2 } : RISES} onAnimationStart={() => setRising(true)} onAnimationComplete={() => setRising(false)}>
            {question}
          </motion.div>
        ) : (
          <div className="aq-page-in" ref={(e) => void (e && (page.current = e))}>
            {question}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

/** One of our own apps with its example things in, so that what an answer adds can be seen: an empty one looked like nothing (the blind score,
 *  23 December 2026). Only on the phone here: their app opens empty. */
const filled = (html: string): string => forWhom(html).replace(/<html\b([^>]*)>/i, (m, a: string) => (/\bdata-demo=/i.test(a) ? m : `<html${a} data-demo="1">`));
