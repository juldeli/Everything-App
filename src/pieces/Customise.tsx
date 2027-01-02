// Customise with their app above it (23 December 2026; ?cust=1, lib/askpics.ts). Matched to Canva's Magic Edit: the thing being changed is the
// biggest thing on the screen and never dimmed, saying a change comes first, and what can be tapped is a picture with a name. It was three
// screens that did not look like one: a sheet of switches, a second sheet to type in, and a page with a phone on it.
//
// What it does is what it did. A part is switched as before (lib/features.ts), Undo is the same Undo, and a change is made by Make.tsx: it
// runs here, unseen, over the app it is for, so its checks, its counting, its reasons to turn something down and its going on after a phone
// was switched off are all its own. Whatever it has to say (the numbers to call, a no, "It did not finish") it says on its own page.
import { customise } from '../lib/units';
import { Hourglass } from './Moment';
import { animate, AnimatePresence, motion, MotionConfig, usePresence, useMotionValue, useTransform } from 'motion/react';
import { type CSSProperties, type ReactElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '../askpics.css';
import '../customise.css';
import { STORE } from '../config';
import { justEnded, useDictate } from '../lib/dictate';
import { Ear } from '../ui/Ear';
import { VoiceGlow } from '../ui/VoiceGlow';
import { type Feat, offOf, withOff } from '../lib/features';
import { fontById } from '../lib/fonts';
import { lineDown } from '../lib/hold';
import { usePullDown } from '../lib/pull';
import { LEAD, partOf, quick, withPart } from '../lib/point';
import { forWhom } from '../lib/host';
import { STRIP, appAccent, appBrought, appFontId, appHtml, appSetup, conceptOf, holdAsk, ideaName, inkOn, peekDoc, prevHtml, readable, saveAppHtml, undoApp } from '../lib/make';
import { haptic } from '../lib/native';
import { drawn, isPlan, useKept } from '../lib/plans';
import { href } from '../lib/router';
import { sfx } from '../lib/sound';
import { EASE, FADE, PUSH, TURN } from '../lib/spring';
import { read } from '../lib/store';
import { modelIdOf } from '../lib/tour';
import { hideWords, track } from '../lib/track';
import { cx, uid } from '../lib/util';
import type { Tool } from '../recipe/types';
import { Make } from '../screens/Make';
import { LineIcon } from '../ui/icons';
import { comeUp, I, useSheetFocus } from '../ui/kit';
import { partWord } from './part-names';
import { AppPic, type Lit } from './AppPic';
import { pictureOf } from './picture';
import { Tile, partName, shortName, thingsFor } from './choice';

export type Props = {
  tool: Tool;
  open: boolean;
  onClose: () => void;
  /** Its parts, and the ones that are out. */
  parts: Feat[];
  /** Whether a change may be asked for (not of one of our own apps in the App Store version, and not without the AI). */
  canAsk: boolean;
  /** What the AI thought of for it. */
  ideas: string[];
  /** Words that wait here from before. */
  said: string;
  /** "Not quite right?" was tapped: this one is free. */
  fixing: boolean;
  onSend: () => void;
  onIdea: (n: number) => void;
  /** What one of ours can no longer do once it is changed ('' for every other). */
  warns: string;
};

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// What an idea of the AI's is about, for its picture: it writes only the words. The first word that is here decides.
const ABOUT: [RegExp, string][] = [
  [/photo|picture|camera|snap/i, 'camera'], [/chart|graph|stat|compare|each .* costs?|spend/i, 'chart'], [/trend|progress|over time/i, 'trend'], [/budget|money|price|cost|pay/i, 'wallet'],
  [/remind|alert|nudge/i, 'bell'], [/calendar|date|month|week|day/i, 'calendar'], [/timer|countdown/i, 'timer'], [/streak|in a row/i, 'flame'], [/badge|award|reward|win/i, 'trophy'], [/search|find/i, 'search'],
  [/sort|order|filter/i, 'filter'], [/share|friend|famil|people|person|who/i, 'people'], [/note|write|reason/i, 'note'], [/tag|label|colour|group/i, 'tag'], [/goal|target/i, 'target'], [/shuffle|random|surprise/i, 'shuffle'],
  [/repeat|again|every/i, 'repeat'], [/sound|read aloud|voice/i, 'speaker'], [/recipe|meal|food|eat/i, 'food'], [/map|place|where/i, 'pin'], [/lock|private/i, 'lock'], [/list|tick|check|wrap|still to/i, 'check'], [/idea|tip|suggest/i, 'bulb'],
];
const wordFor = (idea: string): string => ABOUT.find(([re]) => re.test(idea))?.[1] || 'sparkle';
/** The same for all of them at once: no picture stands there twice (31 December 2026: two of three were the same sparkles). */
const PLAIN = ['sparkle', 'bulb', 'star'];
function wordsFor(ideas: string[]): string[] {
  const had: string[] = [];
  for (const x of ideas) {
    const w = wordFor(x);
    had.push(had.includes(w) ? PLAIN.find((p) => !had.includes(p)) || w : w);
  }
  return had;
}
const DO = /^(show|add|let me|let|make|give|put|have|use|turn|set|see|keep|mark|allow|include|create)\s+(me\s+)?/i;

export default function Customise(o: Props): ReactElement {
  // What they have begun to say stays in the box while the app is open, however often this is opened and shut.
  const [text, setText] = useState(o.said);
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{o.open && <Panel key="cu" {...o} text={text} setText={setText} />}</AnimatePresence>
    </MotionConfig>
  );
}

function Panel({ tool, onClose, parts, canAsk, ideas, text, setText, fixing, onSend, onIdea, warns }: Props & { text: string; setText: (t: string) => void }): ReactElement {
  const stored = useKept(tool.id);
  const html = drawn(stored);
  const [out, setOut] = useState<string[] | null>(null); // the parts that are out by now, a moment before the app itself has them out
  const off = out || offOf(html);
  const kind = modelIdOf(html) || '';
  const [typing, setTyping] = useState(false);
  const [sent, setSent] = useState(''); // what they asked for, while it is made
  const [lit, setLit] = useState<Lit>(null);
  // The picture over the app, until the app itself is back: put up unseen, and seen only once it stands, so nothing is ever blank.
  const [cover, setCover] = useState<{ page: string; before?: string } | null>(null);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [lift, setLift] = useState(0);
  const colours = conceptOf(html.slice(0, 1500)).colours;
  const dark = document.documentElement.dataset.dark === '1';
  const acc = readable(appAccent(tool.id) || colours[1] || '#5b5b63', dark ? '#1c1c1e' : '#ffffff', 3);
  const bg = colours[0] || '#ffffff';
  const ask = canAsk && !sent;
  // The tiles: its parts, or what the AI thought of for an app that has none.
  // What is wrong ("Not quite right?") is theirs to say: nothing else to choose from there (orders B).
  const some = fixing ? [] : parts.slice(0, 6);
  const three = some.length || fixing ? [] : ideas.slice(0, 3);

  /* ---------- the app keeps the room above the sheet, so what is at its foot is seen ---------- */
  const [here, gone] = usePresence();
  // It comes and goes by the browser's own transition. Motion ran it before, by a clock of its own that was a tenth of a second ahead of the picture whenever
  // the page was busy: tapped shut on its way up, the sheet leapt half its height (tests/halfway.py).
  useLayoutEffect(() => comeUp(root.current), []);
  useEffect(() => {
    if (here) return;
    const t = window.setTimeout(() => gone(), calm() ? 0 : 350);
    return () => window.clearTimeout(t);
  }, [here, gone]);
  const sheet = useSheetFocus(here); // it takes the focus as it opens, and gives it back to its button as it goes, like every other sheet
  useEffect(() => {
    if (!here || sent) return;
    const key = (e: KeyboardEvent) => void (e.key === 'Escape' && (e.stopPropagation(), onClose()));
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [here, sent, onClose]);
  // Pulled down by its head like every other sheet (2 January 2027, the film of a walk: a finger drew at it and nothing moved). Not while a change is being made
  // (a slip would stop it), nor while the keyboard holds it up.
  // While it is drawn down the app is whole behind it: it had kept to its half, with white under it until the sheet had gone.
  const drawnAway = useRef(false);
  usePullDown(sheet, here && !sent && !lift && !typing, onClose, '.cu-head', (v) => {
    drawnAway.current = v;
    root.current?.closest('.ap-hosted')?.classList.toggle('has-cu', !v);
  });
  const tall = useRef(0);
  const hands = useRef(false);
  hands.current = typing;
  useLayoutEffect(() => {
    const host = root.current?.closest('.ap-hosted') as HTMLElement | null;
    const el = sheet.current;
    if (!host || !el) return;
    const fit = () => ((tall.current = el.offsetHeight), hands.current || host.style.setProperty('--cu-h', el.offsetHeight - 14 + 'px')); // nor what is said under the box while they write: not the keyboard's height: the app stays as it is and the sheet goes up over its foot, or its tab bar lies over its own numbers
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    const host = root.current?.closest('.ap-hosted') as HTMLElement | null;
    if (!host || !here) return; // As it goes the app is whole again and its buttons are back: after it had gone there was half an app and nothing under it (30 December 2026).
    // Once it has risen: the app is laid out again one time, not at every step of the way.
    const t = window.setTimeout(() => drawnAway.current || host.classList.add('has-cu'), calm() ? 0 : 440);
    host.classList.remove('cu-goes');
    host.classList.add('is-cu');
    const html = document.documentElement;
    html.dataset.under = '1'; // an app whose page starts now gets its tips once this is closed (AppFrame.tsx)
    return () => {
      window.clearTimeout(t);
      host.classList.add('cu-goes');
      // The app is whole again behind the sheet before that sets out, three pictures later (.cu.is-out in customise.css). The other way round a white band stood
      // between them for a picture (Julian's recording, 1 January 2027, 1:47).
      host.classList.remove('has-cu');
    };
  }, [here]);
  useLayoutEffect(() => {
    const host = root.current?.closest('.ap-hosted') as HTMLElement | null;
    return () => {
      host?.classList.remove('is-cu', 'cu-goes');
      host?.style.removeProperty('--cu-h');
      delete document.documentElement.dataset.under;
    };
  }, []);
  // The line under the box comes and goes with the typing, and makes the sheet taller or lower: all of it sets out from where it was, or its head leapt by
  // that line before the keyboard took it up (30 December 2026).
  useLayoutEffect(() => {
    const el = sheet.current;
    const by = el && tall.current ? el.offsetHeight - tall.current : 0;
    if (!el || !by || calm()) return;
    tall.current += by;
    const from = (e: HTMLElement | null, y: number) => {
      if (!e) return;
      const at = new DOMMatrixReadOnly(getComputedStyle(e).transform).m42;
      e.style.transition = 'none';
      e.style.transform = `translateY(${at + y}px)`;
      void e.offsetWidth;
      e.style.transition = e.style.transform = '';
    };
    from(el, by);
    from(el.querySelector('.aq-tiles'), -by);
  }, [typing]); // eslint-disable-line react-hooks/exhaustive-deps
  // The keyboard: the sheet goes up by just as much as brings the box over it, and the pictures under the box stay behind the keyboard. An
  // iPhone says how tall it is only once it is there, so the first moment is a guess, or the page would be pushed up to show the box.
  const board = useRef(0);
  useEffect(() => {
    const vv = window.visualViewport;
    const el = sheet.current;
    const say = el?.querySelector('.cu-say');
    if (!typing || !vv || !el || !say) return setLift(0);
    const put = (kb: number) => setLift(Math.max(0, Math.round(kb - (el.getBoundingClientRect().bottom - say.getBoundingClientRect().bottom) + 10)));
    const hear = () => {
      const kb = window.innerHeight - vv.height - vv.offsetTop;
      if (kb > 80) board.current = kb;
      put(kb > 80 ? kb : 0);
    };
    const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (window.innerHeight - vv.height > 80) hear();
    else if (touch) put(board.current || window.innerHeight * 0.42);
    const none = window.setTimeout(hear, 900); // no keyboard came: one of its own is plugged in
    vv.addEventListener('resize', hear);
    vv.addEventListener('scroll', hear);
    return () => {
      window.clearTimeout(none);
      vv.removeEventListener('resize', hear);
      vv.removeEventListener('scroll', hear);
    };
  }, [typing]);

  /* ---------- a part goes in or out ---------- */
  // What is to be done to the app itself, once the picture of it as it will be is over it: its page starts again then, under that.
  const due = useRef<(() => void) | null>(null);
  const old = useRef<Element | null>(null); // the app's page as it was
  const late = useRef(0);
  const live = () => root.current?.closest('.ap-hosted')?.querySelector('.ap-frame') || null;
  const settle = () => {
    window.clearTimeout(late.current);
    const f = due.current;
    if (!f) return;
    due.current = null;
    old.current = live();
    f();
  };
  const then = (page: string, f: () => void) => {
    due.current = f;
    setCover({ page });
    window.clearTimeout(late.current);
    late.current = window.setTimeout(settle, 900); // whatever became of the picture
  };
  useEffect(() => settle, []); // eslint-disable-line react-hooks/exhaustive-deps
  const flip = (f: Feat) => {
    const on = off.includes(f.id);
    const list = on ? off.filter((x) => x !== f.id) : [...off, f.id];
    const now = appHtml(tool.id);
    sfx('tap');
    void haptic('tick');
    setOut(list);
    setLit(on ? { id: f.id, hide: hideOf(now, f.id) } : null);
    then(pictureOf(tool.id, withOff(now, list)), () => (saveAppHtml(tool.id, withOff(appHtml(tool.id), list)), setOut(null)));
    track('app_part', { model: kind || 'ai', id: f.id, on });
  };
  // The app's own page has started again under its picture: the picture goes, and the app can be tapped and scrolled again.
  useEffect(() => {
    if (!cover || cover.before || sent) return;
    const t0 = Date.now();
    let gone = 0;
    const t = window.setInterval(() => {
      if (due.current) return;
      const f = live();
      if ((f && f !== old.current && f.classList.contains('is-loaded') && Date.now() - t0 > 1400) || Date.now() - t0 > 6000) {
        window.clearInterval(t);
        setUp(false);
        // It goes even when it was never up: stopped in the very moment it stood, "up" and "down" came in one breath, and it lay there unseen and
        // took every tap (once in about a hundred times; the full test of 0.94 found it).
        gone = window.setTimeout(() => due.current || setCover((c) => (c === cover ? null : c)), TURN + 40);
      }
    }, 120);
    return () => (window.clearInterval(t), window.clearTimeout(gone));
  }, [cover, sent]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (up || !cover || due.current) return;
    const t = window.setTimeout(() => due.current || setCover(null), TURN + 40); // or they have tapped again meanwhile
    return () => window.clearTimeout(t);
  }, [up]); // eslint-disable-line react-hooks/exhaustive-deps
  /* ---------- point at it (lib/point.ts) ---------- */
  const [aims, setAims] = useState(false);
  const [part, setPart] = useState<{ name: string; what: string } | null>(null);
  const tellApp = (v: { on: boolean; keep?: boolean; acc?: string }) => (live() as HTMLIFrameElement | null)?.contentWindow?.postMessage({ __host: 1, op: 'point', v }, '*');
  const said = useRef(text);
  said.current = text;
  const aim = (on: boolean) => {
    sfx('tap');
    void haptic('light');
    field.current?.blur();
    setAims(on);
    if (on) setPart(null);
  };
  useEffect(() => {
    if (!aims) return;
    tellApp({ on: true, acc });
    const hear = (e: MessageEvent) => {
      const d = e.data as { __host?: number; op?: string; v?: unknown } | null;
      if (e.source !== (live() as HTMLIFrameElement | null)?.contentWindow || d?.__host !== 1 || d.op !== 'pointed') return;
      const p = partOf(forWhom(appHtml(tool.id)), d.v);
      setAims(false);
      if (!p) return;
      void haptic('tick');
      setPart(p);
      setText(withPart(said.current, p.name).slice(0, 600));
      track('app_point', { model: kind || 'ai', what: p.what });
    };
    window.addEventListener('message', hear);
    return () => (window.removeEventListener('message', hear), tellApp({ on: false, keep: true }));
  }, [aims]); // eslint-disable-line react-hooks/exhaustive-deps
  // The line round it goes once the sentence has lost it, and as Customise is left.
  const gonePart = !!part && !text.includes(part.name);
  useEffect(() => void (gonePart && (setPart(null), tellApp({ on: false }))), [gonePart]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => void (here || (setAims(false), tellApp({ on: false }))), [here]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = part && !sent && LEAD.test(text) ? quick(part.name, part.what) : null; // it is named, and nothing is said about it yet

  /* ---------- a change they say ---------- */
  const [k, setK] = useState('');
  const before = useRef('');
  const send = () => {
    const words = text.trim();
    if (!words || LEAD.test(text)) return field.current?.focus(); // a part, and nothing said about it
    setAims(false);
    sfx('pick');
    void haptic('light');
    field.current?.blur();
    setTyping(false);
    hideWords(words); // shown again on the app: a recording stars them out (track.ts)
    onSend();
    if (three.includes(words)) onIdea(three.indexOf(words));
    before.current = appHtml(tool.id);
    holdAsk(tool.id, words);
    const id = uid();
    // The address says where the change is made, as it always has, and nothing else hears of it: a phone that is switched off now opens there
    // again and goes on (lib/hold.ts). Make.tsx goes back to the app's own address when it is done, stopped or left, which is how it is heard.
    history.replaceState(null, '', href('make', { edit: tool.id, k: id }));
    settle();
    old.current = null;
    setCover({ page: pictureOf(tool.id, appHtml(tool.id)) });
    setLit(null);
    setK(id);
    setSent(words);
  };
  useEffect(() => {
    if (!sent) return;
    const back = () => {
      if (!/^#\/?t\//.test(location.hash)) return;
      const now = appHtml(tool.id);
      setSent('');
      setK('');
      if (now === before.current) return setUp(false); // stopped, or it could not be done: the app is as it was
      setText('');
      setCover({ page: pictureOf(tool.id, now), before: pictureOf(tool.id, before.current) });
    };
    window.addEventListener('hashchange', back);
    return () => window.removeEventListener('hashchange', back);
  }, [sent]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      // Closed another way (the app's name, Home) while a change was being made: Make has stopped it, and the address is put right.
      if (/^#\/?make\?/.test(location.hash) && location.hash.includes('edit=' + tool.id)) history.replaceState(null, '', href('t/' + tool.id));
    },
    [tool.id],
  );
  const making = useMemo(() => ({ parts: ['make'], q: { edit: tool.id, k } }), [tool.id, k]);
  const stop = () => (root.current?.querySelector('.cu-make [aria-label="Stop"], .cu-make [aria-label="Back"]') as HTMLElement | null)?.click();

  const undo = () => {
    sfx('back');
    track('app_undo', {});
    setLit(null);
    then(pictureOf(tool.id, isPlan(stored) ? drawn(prevHtml(tool.id)) : prevHtml(tool.id)), () => (undoApp(tool.id), setOut(null)));
  };
  const can = !!prevHtml(tool.id) && !sent;

  const things = thingsFor(some.map((f) => partWord(kind, f.id, f.icon)));
  return (
    <div ref={root} className={cx('cu', sent && 'is-making', typing && 'is-typing', lift > 0 && 'is-lift', !here && 'is-out')} role="dialog" aria-label={customise()} style={{ ['--turn' as string]: TURN + 'ms', ['--lift' as string]: -lift + 'px', ['--ease' as string]: EASE, ['--aa' as string]: acc, ['--aaink' as string]: inkOn(acc), ['--abg' as string]: bg } as CSSProperties}>
      <span className={cx('cu-light', sent && 'is-on')} style={{ ['--aa' as string]: readable(appAccent(tool.id) || colours[1] || '#8e8e93', bg, 3) }} aria-hidden="true">
        <i />
      </span>
      <AnimatePresence>
        {cover && (
          <motion.div key="cover" className="cu-cover" initial={{ opacity: 0 }} animate={{ opacity: up ? 1 : 0 }} transition={FADE}>
            <AppPic
              page={cover.before || cover.page}
              lit={lit}
              edge
              dim={!!sent}
              onStand={() => {
                setUp(true);
                window.setTimeout(settle, TURN);
              }}
            />
            {cover.before && <Before page={cover.page} onDone={() => setUp(false)} />}
            {sent && <Sparks />}
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={sheet} tabIndex={-1} className="cu-sheet">
        <div className="cu-head">
          {can ? (
            <button type="button" className="cu-round" aria-label="Undo the last change" onClick={undo}>
              <I.undo />
            </button>
          ) : (
            <span className="cu-round is-none" />
          )}
          <h2>{sent ? <Making /> : aims ? 'Tap the part to change' : fixing ? 'What is wrong?' : customise()}</h2>
          <button type="button" className="cu-round" aria-label={sent ? 'Stop' : 'Close'} onClick={() => (sfx('back'), sent ? stop() : onClose())}>
            <I.close />
          </button>
        </div>
        {canAsk && <Say value={text} set={setText} box={field} off={!!sent} typing={typing} onType={setTyping} onSend={send} fixing={fixing} warns={warns} plan={isPlan(stored)} aims={aims} onAim={aim} next={next} onNext={(x) => (sfx('tap'), void haptic('tick'), setText(x))} />}
        {some.length > 0 && (
          <div className={cx('aq-tiles', 'n' + some.length, sent && 'is-shut')} role="group" aria-label="In your app" inert={!!sent}>
            {some.map((f, i) => {
              const on = !off.includes(f.id);
              return <Tile key={f.id} name={partName(kind, f.id, f.label)} says={`${f.label}. ${f.say}`} on={on} off={!on} word={partWord(kind, f.id, f.icon)} thing={things?.[i]} onPick={() => flip(f)} />;
            })}
          </div>
        )}
        {three.length > 0 && (
          <div className={cx('aq-tiles', 'n' + three.length, sent && 'is-shut')} role="group" aria-label="Or tap an idea" inert={!!sent}>
            {three.map((x, i) => (
              <Tile
                key={x}
                name={ideaName(x) || shortName(x.replace(DO, '').replace(/^(what|which|how|when|where)\s+(each|every|the|to)?\s*/i, '').replace(/^(\S+(?: \S+)?) (?:will|would|should|does|did|has|have) /i, '$1 '))}
                own={!!kind}
                says={x}
                word={wordsFor(three)[i]}
                onPick={() => {
                  // Its whole sentence goes into the box: a change takes a minute or two, so nobody starts one from three words.
                  sfx('tap');
                  void haptic('tick');
                  setText(x);
                }}
              />
            ))}
          </div>
        )}
      </div>
      {!!sent && k && (
        <div className="cu-make">
          <Make key={k} route={making} />
        </div>
      )}
      {ask && typing && <button type="button" className="cu-off" aria-label="Put the keyboard away" onClick={() => field.current?.blur()} />}
    </div>
  );
}

/** What a part hides when it is out: where to look for it when it goes in. */
function hideOf(html: string, id: string): string {
  try {
    const list = JSON.parse(/<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1] || '[]') as { id?: unknown; hide?: unknown }[];
    const h = list.find((x) => x.id === id)?.hide;
    return typeof h === 'string' ? h : '';
  } catch {
    return '';
  }
}

/** The line that says it is being made, or that it waits for a signal. */
function Making(): ReactElement {
  const [down, setDown] = useState(lineDown());
  useEffect(() => {
    const t = window.setInterval(() => setDown(lineDown()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="cu-making" role="status">
      <Hourglass size={36} />
      {down ? 'Waiting for your connection' : 'Making the change'}
    </span>
  );
}

/** "Say a change": one line until there is more to say, with the microphone while it is empty and the arrow once it is not. */
function Say({ value, set, box, off, typing, onType, onSend, fixing, warns, plan, aims, onAim, next, onNext }: { value: string; set: (v: string) => void; box: React.RefObject<HTMLTextAreaElement | null>; off: boolean; typing: boolean; onType: (on: boolean) => void; onSend: () => void; fixing: boolean; warns: string; plan: boolean; aims: boolean; onAim: (on: boolean) => void; next: { l: string; say: string }[] | null; onNext: (say: string) => void }): ReactElement {
  const d = useDictate(value, set, 600);
  const gone = useRef(0);
  useEffect(() => () => window.clearTimeout(gone.current), []);
  const has = value.trim().length > 0;
  const now = d.on ? 'hear' : has || !d.can ? 'send' : 'mic'; // while it listens the button ends that, or the words so far could only be sent
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = Math.min(118, Math.max(50, el.scrollHeight)) + 'px';
  }, [value, typing]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={cx('cu-say', off && 'is-shut')} inert={off}>
      <div className="cu-box">
        <textarea
          ref={box}
          rows={1}
          value={value}
          maxLength={600}
          placeholder={fixing ? 'Say what is wrong' : 'Say a change'}
          aria-label={fixing ? 'What is wrong?' : 'What should change?'}
          enterKeyHint="send"
          onChange={(e) => set(e.target.value.replace(/\n+/g, ' '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) (e.preventDefault(), onSend());
          }}
          onFocus={() => (window.clearTimeout(gone.current), onType(true))}
          onBlur={() => (gone.current = window.setTimeout(() => onType(false), 140))} // the arrow must not move from under the finger that is on it
        />
        {/* One button all the way, so each of its pictures can turn into the next: microphone, tick, arrow. */}
        <button
          type="button"
          className={cx('cu-go', now === 'send' ? has && 'is-on' : 'is-mic', now === 'hear' && 'is-hearing')}
          aria-label={now === 'send' ? (plan ? 'Change it' : 'Make this change') : now === 'hear' ? 'Stop dictating' : 'Dictate'}
          aria-pressed={now === 'send' ? undefined : d.on}
          disabled={now === 'send' && !has}
          onMouseDown={(e) => now === 'send' && e.preventDefault()}
          onClick={() => {
            if (now !== 'send') d.toggle();
            else if (!justEnded()) onSend();
          }}
        >
          <Ear
            now={now}
            size={20}
            send={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            }
          />
        </button>
        <VoiceGlow on={d.hears} level={d.level} back={d.back} settle={d.settle} />
      </div>
      <div className="cu-point" onMouseDown={(e) => e.preventDefault()}>
        {next ? (
          next.map((x) => (
            <button key={x.l} type="button" className="cu-next" onClick={() => onNext(x.say)}>
              {x.l}
            </button>
          ))
        ) : (
          <button type="button" className={cx('cu-aim', aims && 'is-on')} aria-pressed={aims} onClick={() => onAim(!aims)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M4 16v2a2 2 0 0 0 2 2h2M11 11l9 3.4-4 1.6-1.6 4z" />
            </svg>
            {aims ? 'Stop pointing' : 'Point at it'}
          </button>
        )}
      </div>
      {/* Where the words go is said while they are being written, and not before (reports/lookask.md says which row). */}
      {typing && <p className="cu-note">{d.on ? d.say : `Your words and the app go to ${STORE ? 'Claude' : 'our AI'}. What you saved in it does not. ${warns}`}</p>}
    </div>
  );
}

/** While it is made: three sparks come and go on the app (what they said stays in its box, never over the app) (the times are Picsart's, read off its own film: the picture
 *  dims in 0.3 seconds, the sparks start 0.1 to 0.2 seconds apart and live about 0.7; the 0.8 between two rounds is ours: design/motion-sources.md, Still our own). */
function Sparks(): ReactElement {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || calm()) return;
    const all = [...el.querySelectorAll('svg')].map((s, i) => animate(s, { opacity: [0, 1, 0], scale: [0.4, 1, 0.4] }, { duration: 0.7, delay: i * 0.15, repeat: Infinity, repeatDelay: 0.8, ease: 'easeInOut' }));
    return () => all.forEach((a) => a.stop());
  }, []);
  return (
    <div ref={root} className="cu-sparks">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 1c1 6.5 4.5 10 11 11-6.5 1-10 4.5-11 11-1-6.5-4.5-10-11-11 6.5-1 10-4.5 11-11z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

/** A change has landed: a line crosses the app once, the new behind it, and stays for three seconds to be pulled back (Picsart's own line takes
 *  0.6 seconds, slowing down). Undo is where it always is, at the top of the sheet: over the app it lay on the tab they were on. */
function Before({ page, onDone }: { page: string; onDone: () => void }): ReactElement {
  const at = useMotionValue(0); // how much of it is new, 0 to 1
  const clip = useTransform(at, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const left = useTransform(at, (v) => v * 100 + '%');
  const [there, setThere] = useState(false); // the new one stands, unseen until the line goes over it
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const timer = useRef(0);
  const rest = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void animate(at, 1, PUSH).then(() => done.current()), 3000);
  };
  const REST = 0.86; // where it waits: by the right edge, so there is a strip of the old one to pull from
  useEffect(() => {
    if (!there) return;
    void haptic('light');
    if (calm()) {
      at.set(1);
      timer.current = window.setTimeout(() => done.current(), 3000);
    } else {
      const a = animate(at, REST, { duration: 0.6, ease: 'easeOut' });
      a.then(rest, () => undefined);
      return () => (a.stop(), window.clearTimeout(timer.current));
    }
    return () => window.clearTimeout(timer.current);
  }, [there]); // eslint-disable-line react-hooks/exhaustive-deps
  const id = useRef<number | null>(null);
  const move = (e: React.PointerEvent) => {
    const b = box.current?.getBoundingClientRect();
    if (id.current !== e.pointerId || !b) return;
    at.set(Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)));
  };
  return (
    <div
      ref={box}
      className={cx('cu-both', held && 'is-held', !there && 'is-coming')}
      onPointerDown={(e) => {
        id.current = e.pointerId; // a new finger takes the place of an old one
        window.clearTimeout(timer.current);
        at.stop();
        setHeld(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={() => ((id.current = null), setHeld(false), rest())}
      onPointerCancel={() => ((id.current = null), setHeld(false), rest())}
    >
      <motion.div className="cu-new" style={{ clipPath: clip }}>
        <AppPic page={page} edge onStand={() => setThere(true)} />
      </motion.div>
      <motion.i className="cu-line" style={{ left }} aria-hidden="true">
        <b />
      </motion.i>
    </div>
  );
}
