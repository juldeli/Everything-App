// The journey: a person types one line, then builds their app by tapping. Nothing here waits for them to finish:
// the AI starts drawing the look the moment one is picked, and starts writing the app the moment the questions about
// what it must do are answered. Everything after that needs no AI and changes the app the moment it opens: its font,
// its colour, its name, and what they bring in from elsewhere. So the two minutes of writing are spent making it
// theirs, not waiting. See supabase/functions/make.
import { NATIVE, STORE } from '../config';
import { payOn } from '../lib/plan';
import { write } from '../lib/store';
import { FOUND_Q, foundAsk } from '../lib/found';
import { aboutOf, askedParts, firstOn } from '../lib/first';
import { type ReactElement, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { EMark } from '../ui/mark';
import {
  type Answer,
  type Look,
  type Q,
  answersText,
  noneOf,
  appLine,
  conceptOf,
  contrast,
  designOf,
  frameDoc,
  hasScreen,
  joinApp,
  lookLine,
  mustText,
  nameOf,
  nearestHue,
  readBrief,
  saveAppHtml,
  saveAppSetup,
  send,
  setupText,
  setupValues,
  fixLook,
  holdWish,
  inkOn,
  type Brought,
  type FirstSpec,
  impText,
  saveAppBrought,
  saveAppFont,
  saveAppAccent,
  accentsFor,
  renameApp,
  applyEdits,
  extrasPicked,
  extrasText,
  peekDoc,
  scriptsParse,
  checkApp,
  clearApp,
  seeApp,
  declinedOf,
} from '../lib/make';
import { lastNo } from '../lib/no';
import { saveLeft } from '../pieces/Left';
import { type ModelId, MODEL_HAS, aiKitPage, loadModel, retitle, themeModel, withIdeas } from '../lib/models';
import { kitOf } from '../lib/kit';
import { modelIsOff } from '../lib/off';
import { featuresOf, leaderNamed, withOff } from '../lib/features';
import { keepQs, stepsFor } from '../lib/kinds';
import { shelfOn } from '../lib/match';
import { aiAgreed } from '../lib/consent';
import { Keepy } from '../ui/keepy';
import { go } from '../lib/router';
import { keepAwake } from '../lib/awake';
import { ClockInk } from '../lib/native';
import { sfx } from '../lib/sound';
import { saveTool } from '../lib/tools';
import { getSettings, hideWords, patchSettings, track } from '../lib/track';
import { cx, uid } from '../lib/util';
import { checkTool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Sheet, Slab, TextSheet, appEl, confetti } from '../ui/kit';
import { ImportSheet } from '../pieces/ImportSheet';
import { AdultSheet } from '../pieces/AdultSheet';
import { keep, standIn, standInRows } from '../lib/keep';
import { lintApp, lintAsk } from '../lib/lint';
import { type AppFont, fontById, fontsFor, loadFont } from '../lib/fonts';

type Run = {
  text: string;
  state: 'idle' | 'run' | 'done' | 'fail';
  why: string;
  tries: number;
  /** When it started (for a bar that moves by time, where the text that comes back is short). */
  t0: number;
  /** The design is a ready-made app in their look (lib/models.ts), not one drawn by the AI. */
  model?: ModelId;
  /** Cut off by the network, and waiting to go on by itself. */
  cut?: boolean;
  /** The line about a part this step left out, in the App Store version (lib/pass.ts). */
  left?: string;
};
const fresh = (): Run => ({ text: '', state: 'idle', why: '', tries: 0, t0: 0 });
const FONTS: Record<Look['font'], string> = {
  round: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  serif: 'ui-serif, "New York", Georgia, serif',
  mono: 'ui-monospace, "SF Mono", Menlo, monospace',
  grotesk: 'system-ui, -apple-system, "Helvetica Neue", sans-serif',
};
const RADIUS: Record<Look['corner'], number> = { sharp: 2, soft: 8, pill: 14 };

/**
 * Everything's own frame (0.19, Julian, 13 December 2026): every screen that is Everything itself (the first screen,
 * the library, You, making an app, the bar and sheets around a mini app) wears the same black and white look, so
 * people can tell their own apps from the app that holds them. A look they pick for their app shows in that app's
 * previews and never recolours Everything. Styles: "Everything's own look" in styles.css (.app[data-jn]).
 * Set before the first paint, so moving between two of these screens never flashes the old colours.
 */
let calmFrames = 0;
export function useCalmFrame() {
  useLayoutEffect(() => {
    const brand = fontById('schibsted');
    if (brand) loadFont(brand);
    const el = appEl();
    calmFrames += 1;
    el.setAttribute('data-jn', '');
    return () => {
      calmFrames = Math.max(0, calmFrames - 1);
      if (!calmFrames && !NATIVE) el.removeAttribute('data-jn'); // the iPhone app has no other look (App.tsx)
    };
  }, []);
}
// Nobody could read a wish, or a finished app, in the App Store version (row 2.3 of tests/launch.md): nothing is made, or it stays shut.
const UNREAD = 'It could not be checked just now, so nothing has been made. Try again.';
const WHY: Record<string, string> = {
  unread: UNREAD,
  unopened: 'Your app is made, but it could not be checked just now, so it is not open yet. Try again.',
  cut: 'It ran out of time before the last line. Your answers are kept: try again and it writes it afresh.',
  network: 'It lost the connection. Your answers are kept: check your signal and try again.',
  busy: 'The AI is busy right now. Your answers are kept: try again in a minute.',
  ai: 'The AI could not write it this time. Your answers are kept: try again.',
  budget: 'The AI has done all it can for today. It is back tomorrow.',
  code_limit: 'You have used today’s builds. It is back tomorrow.',
  device_limit: 'That is all the apps this phone can make today. It is back tomorrow.',
};
// The server could not be reached, or turned them away, before there was anything to show. The words of Make.tsx's own
// screen for it (FAIL there), shown here when there is a shelf to offer beside them (22 December 2026; screens/Ready.tsx).
const LOST: Record<string, string> = {
  unread: UNREAD,
  network: 'It could not reach the AI. Check your connection and try again.',
  busy: 'The AI is busy right now. Try again in a minute.',
  ai: 'The AI could not write it this time. Try again.',
  budget: 'The AI has done all it can for today. It is back tomorrow.',
  code_limit: 'You have used today’s builds. It is back tomorrow.',
  device_limit: 'That is all the apps this phone can make today. It is back tomorrow.',
  no_code: NATIVE ? 'Making new apps is paused for now. Try again soon.' : 'This link cannot make new apps.', // there is no link in the iPhone app
  off: 'Making new apps is paused for now. Try again soon.',
  blocked: 'You can’t make new apps on this phone. The ones you have are kept.',
  age: 'Making apps with the AI is for 13 and over.',
};
LOST.server = LOST.ai; // the server had a fault of its own
const NO_SIGNAL = 'Waiting for your connection'; // while a step that was cut off waits to go on
const LOST_AGAIN = ['network', 'busy', 'ai', 'server', 'unread']; // worth another try now

/** A look, drawn as a little phone screen in its own colours, type and corners: what they are choosing is what they see. */
function LookCard({ look, on, onPick }: { look: Look; on: boolean; onPick: () => void }) {
  const r = RADIUS[look.corner];
  return (
    <button type="button" className={cx('jn-look', on && 'on')} onClick={onPick}>
      <span
        className="jn-mock"
        style={{
          background: look.bg,
          color: look.ink,
          fontFamily: FONTS[look.font],
          borderRadius: r + 6,
        }}
        aria-hidden="true"
      >
        <b
          style={{
            letterSpacing: look.font === 'grotesk' ? '-0.03em' : undefined,
          }}
        >
          {look.name}
        </b>
        <span className="jn-mock-card" style={{ background: look.card, borderRadius: r }}>
          <i style={{ background: look.ink, width: '70%' }} />
          <i style={{ background: look.ink, width: '45%', opacity: 0.45 }} />
          <em
            style={{
              background: look.acc,
              borderRadius: look.corner === 'pill' ? 99 : r,
            }}
          />
        </span>
        <span className="jn-mock-row">
          <u
            style={{
              background: look.acc2,
              borderRadius: look.corner === 'pill' ? 99 : r,
            }}
          />
          <u
            style={{
              background: look.card,
              borderRadius: look.corner === 'pill' ? 99 : r,
            }}
          />
          <u
            style={{
              background: look.card,
              borderRadius: look.corner === 'pill' ? 99 : r,
            }}
          />
        </span>
      </span>
      <span className="jn-look-line">{look.line}</span>
    </button>
  );
}

/** The name of the list their first things go into: "your nan's tablets" becomes "Nan's tablets". */
const listName = (what: string): string => {
  const w = what.replace(/^(your|my)\s+/i, '').trim() || 'My list';
  return w[0].toUpperCase() + w.slice(1);
};

/** One of their first things in a line: its values in order, a date as a short day. */
function rowLine(f: FirstSpec, row: Record<string, string | number | null>): string {
  return f.fields
    .map((x) => {
      const v = row[x.id];
      if (v === null || v === undefined || v === '') return '';
      if (x.type === 'date' && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(v + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      return String(v);
    })
    .filter(Boolean)
    .join(', ');
}

/**
 * One of their first things, typed in while the app is written (0.17.2): a box for each field, opening at the top of the
 * screen so the keyboard never covers it. Add keeps the sheet open, cleared for the next; Done adds what is filled in and
 * closes. Nothing typed here is sent anywhere: the rows go to the app when it opens.
 */
function FirstSheet({ spec, open, added, onAdd, onClose }: { spec: FirstSpec | null; open: boolean; added: number; onAdd: (row: Record<string, string | number | null>) => void; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>({});
  const [n, setN] = useState(0); // a new key each time, so the first box takes the cursor again
  useEffect(() => {
    if (open) setV({});
  }, [open]);
  if (!spec) return null;
  const has = (id: string) => (v[id] || '').trim().length > 0;
  const ok = spec.fields.some((f) => has(f.id)) && spec.fields.every((f) => !f.need || has(f.id));
  const row = () => {
    const out: Record<string, string | number | null> = {};
    for (const f of spec.fields) {
      const t = (v[f.id] || '').trim();
      const num = parseFloat(t.replace(/,/g, '.').replace(/[^\d.-]/g, ''));
      out[f.id] = !t ? null : f.type === 'number' ? (Number.isFinite(num) ? num : null) : t.slice(0, 200);
    }
    return out;
  };
  const add = () => {
    if (!ok) return;
    onAdd(row());
    setV({});
    setN((x) => x + 1);
  };
  return (
    <Sheet open={open} onClose={onClose} title={`Add ${spec.what}`} top>
      <div className="jn-first" key={n}>
        {spec.fields.map((f, i) => (
          <label key={f.id} className="jn-field">
            <span>
              {f.label}
              {!f.need && <span className="muted"> (if you know it)</span>}
            </span>
            <input
              className="k-input"
              autoFocus={i === 0}
              type={f.type === 'date' ? 'date' : 'text'}
              inputMode={f.type === 'number' ? 'decimal' : undefined}
              value={v[f.id] || ''}
              maxLength={80}
              placeholder={f.eg && f.type !== 'date' ? `e.g. ${f.eg}` : undefined}
              enterKeyHint={i === spec.fields.length - 1 ? 'done' : 'next'}
              onChange={(e) => setV((was) => ({ ...was, [f.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && i === spec.fields.length - 1) add();
              }}
            />
          </label>
        ))}
      </div>
      {added > 0 && <p className="small muted">{added === 1 ? '1 added. Add the next, or tap Done.' : `${added} added. Add the next, or tap Done.`}</p>}
      <div className="jn-firstbar">
        <Slab size="lg" tone="card" onClick={() => (ok && onAdd(row()), onClose())}>
          Done
        </Slab>
        <Slab size="lg" tone="acc" sound="pick" disabled={!ok} onClick={add}>
          Add
        </Slab>
      </div>
    </Sheet>
  );
}

/** Their app, big, as it is drawn: the top of a real phone (the wait, and an app being written again). The screen is laid
 *  out on a 390-point phone and shrunk to the drawn phone's width. */
export function BigPhone({ bg, whole, children }: { bg?: string; whole?: boolean; children: ReactElement | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(180);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setW(el.clientWidth);
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <span ref={ref} className={cx('jn-bigphone', whole && 'is-whole')} data-phone style={{ background: bg, ['--bw' as string]: w } as React.CSSProperties}>
      {children}
    </span>
  );
}

/** The time left, honestly: from how fast the code is arriving against how long an app of this kind usually is (the code
 *  step aims at about 52,000 characters; it is never shown as less than what has already come, so it never runs past
 *  zero). A ready-made app's extras take about half a minute. */
export function timeLeft(state: string, chars: number, t0: number, ready: boolean): string {
  if (state === 'done') return 'Checking every button';
  const t = Math.max(1, (Date.now() - t0) / 1000);
  let left: number;
  if (ready) left = 32 - t;
  else {
    const rate = t < 6 || chars < 3000 ? 600 : chars / t;
    const target = Math.max(52000, chars * 1.08);
    left = (target - chars) / rate + 4;
  }
  if (left <= 6) return 'A few seconds left';
  if (left > 100) return `About ${Math.round(left / 60)} minutes left`;
  if (left > 50) return 'About a minute left';
  return `About ${Math.max(10, Math.round(left / 5) * 5)} seconds left`;
}

/** `quiet`: they typed the wish on the page that says Julian does not see it (Make.tsx), so for someone helping test it
 *  everything is kept but its words (22 December 2026). */
export function Journey({ wish, quiet = false, onBack, onFail }: { wish: string; quiet?: boolean; onBack: () => void; onFail: (why: string) => void }) {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const said = quiet ? '' : wish; // the wish, as it is kept
  const ask = useRef<Run>(fresh());
  const design = useRef<Run>(fresh());
  const code = useRef<Run>(fresh());
  const [look, setLook] = useState<Look | string | null>(null);
  const [ans, setAns] = useState<Record<string, Answer>>({});
  const [at, setAt] = useState(0); // 0 is the look, then the questions in order
  const [typing, setTyping] = useState<'' | 'look' | 'q' | 'name'>('');
  const [thumb, setThumb] = useState('');
  const [openSub, setOpenSub] = useState<string | null>(null); // a broad option whose narrower choices are showing
  const [brought, setBrought] = useState<Brought[]>([]); // rows pasted in while the app is written
  const [impOpen, setImpOpen] = useState(false);
  const [ask18, setAsk18] = useState(false); // asking whether they are 18 or over, for an app kept for adults
  const [impDone, setImpDone] = useState(false); // the step for bringing things in, or typing their first few, is over
  const [firstOpen, setFirstOpen] = useState(false);
  const [firstAdded, setFirstAdded] = useState(0); // added since the sheet opened, for its line of thanks
  // Picked while the app is written, laid over it when it opens (null: the app's own; undefined: not asked yet).
  const [font, setFont] = useState<AppFont | null | undefined>(undefined);
  const [accent, setAccent] = useState<string | null | undefined>(undefined);
  const [named, setNamed] = useState<string | undefined>(undefined);
  const [secs, setSecs] = useState(0);
  const [lost, setLost] = useState(''); // why the server could not be used, when the shelf is offered beside it
  const agreed = useRef(0); // when they had said yes to the AI: a slow answer is counted from then
  const stop = useRef(new AbortController());
  const polish = useRef<{ state: 'idle' | 'run' | 'done'; t0: number; html: string; found: string[]; left: string[]; adult?: boolean }>({ state: 'idle', t0: 0, html: '', found: [], left: [] });
  const t0 = useRef(Date.now());
  const thumbAt = useRef(0);
  const ended = useRef(false);
  // For people helping test it (lib/keep.ts): the wish once the AI has taken it on, and where they were if they leave.
  const keptWish = useRef(false);
  const where = useRef('reading');
  // A ready-made app this one starts from (lib/models.ts): loading, ready, or not to be had (then it is written as usual).
  const model = useRef<{ id: ModelId | ''; state: 'idle' | 'loading' | 'ready' | 'none'; html: string }>({ id: '', state: 'idle', html: '' });
  // Its parts, when they asked for the kind in general (0.49, Julian, 16 December): "a flashcards app" starts plain and the
  // first question asks what else goes in, from what the ready-made one already has. A wish that names the app it is
  // modelled on ("make me a Quizlet") gets everything, so is not asked.
  const featQ = useRef<Q | null>(null);
  const whichSeen = useRef(false); // "Which one?" shown, tracked once

  const lookObj = look && typeof look !== 'string' ? look : null;
  const brief = readBrief(ask.current.text, ask.current.state === 'done');
  // After the parts question, at most two of the AI's own questions (16 December: a golf scorecard got the parts question,
  // then four more, one of them the parts again in other words). The first two, so a question never changes under them.
  // What this kind of thing is asked (lib/kinds.ts): known from the first line the AI sends, before any question.
  const st = brief.name ? stepsFor(brief, wish) : null;
  const qs: Q[] = [...(featQ.current ? [featQ.current] : []), ...keepQs(brief.qs.filter((q) => q.when === 'design'), st ? st.lookQs : 0).slice(0, featQ.current ? 2 : undefined), ...brief.qs.filter((q) => q.when === 'build'), ...(foundAsk() ? [FOUND_Q] : [])];
  const firstBuild = 1 + qs.filter((q) => q.when === 'design').length;
  const q: Q | undefined = at > 0 ? qs[at - 1] : undefined;
  const allDesign = ask.current.state === 'done' && qs.filter((x) => x.when === 'design').every((x) => ans[x.id]);
  const allDone = ask.current.state === 'done' && look !== null && qs.every((x) => ans[x.id]);
  where.current = brief.which && ask.current.state === 'done' ? 'which' : look === null ? (brief.looks.length ? 'look' : 'reading') : at <= qs.length ? `question ${at} of ${qs.length}` : font === undefined && brief.looks.length ? 'font' : accent === undefined && lookObj ? 'colour' : named === undefined ? 'name' : (brief.imp || brief.first) && !impDone ? (brief.first ? 'first things' : 'bring in') : 'waiting';

  const run = (which: 'ask' | 'design' | 'code' | 'edit', r: Run, body: Record<string, unknown>) => {
    r.state = 'run';
    r.text = '';
    r.tries += 1;
    r.t0 = Date.now();
    // The first step again: its questions may be others, so they are gone through again (one asked before keeps its answer).
    // Left where they were, one that had been passed was never answered and the screen waited for it for good.
    if (which === 'ask') setAt((n) => Math.min(n, 1));
    void send({ kind: which, wish, ...body }, (t) => void (r.text = t), stop.current.signal).then((res) => {
      if (ended.current) return;
      if (!res.ok && res.why === 'network' && r.tries < 3 && which !== 'edit') return goOn(which, r, body);
      if (!res.ok) {
        r.state = 'fail';
        r.why = res.why;
      } else {
        r.text = res.text;
        r.left = res.left;
        r.state = 'done';
      }
      tick();
    });
  };

  // The network went, or the phone was put away and the line with it (22 December 2026: that used to end the build, and in the
  // first two steps lose the answers too). It goes on by itself once there is a signal and somebody is looking, with everything
  // they had answered. Three tries at most: a step that starts again is paid for again. The extras of a ready-made app are not
  // waited for: they are offered inside it instead.
  const goOn = (which: 'ask' | 'design' | 'code' | 'edit', r: Run, body: Record<string, unknown>) => {
    r.cut = true;
    tick();
    const t = window.setInterval(() => {
      const wanted = !ended.current && [ask.current, design.current, code.current].includes(r);
      if (wanted && (document.hidden || !navigator.onLine)) return;
      window.clearInterval(t);
      r.cut = false;
      if (wanted) run(which, r, body);
    }, 1000);
  };

  // The screen stays on while something is being written (22 December 2026): it takes two to three minutes, an iPhone locks itself
  // after thirty seconds, and the build stopped there. Not while it waits for them, or for a signal.
  const busy = !ended.current && ([ask.current, design.current, code.current].some((r) => r.state === 'run' && !r.cut) || polish.current.state === 'run');
  useEffect(() => {
    if (!busy) return;
    keepAwake(true, 'build');
    return () => keepAwake(false, 'build');
  }, [busy]);

  // The first step starts as the screen opens. A clock redraws the screen from what has arrived.
  useEffect(() => {
    ended.current = false;
    stop.current = new AbortController();
    track('app_make', { stage: 'start', kind: 'journey' });
    // The share who finish building reads builder_start and builder_done (Sunday review, 20 Dec: they had not fired since
    // 11 Dec, because only the older tap builder sent them). The journey sends both too.
    track('builder_start', { mode: 'journey' });
    run('ask', ask.current, {});
    const clock = window.setInterval(() => {
      setSecs(Math.round((Date.now() - t0.current) / 1000));
      tick();
    }, 400);
    return () => {
      if (!ended.current && keptWish.current) keep('stop', { words: said, data: { at: where.current, secs: Math.round((Date.now() - t0.current) / 1000) } });
      ended.current = true;
      window.clearInterval(clock);
      stop.current.abort();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Each redraw: start whatever can now start, and finish when everything is in.
  useEffect(() => {
    const a = ask.current;
    const d = design.current;
    const c = code.current;
    if (ended.current) return;
    if (brief.no) return fail(brief.no, 'ask');
    if (a.state === 'fail') return fail(a.why, 'ask');
    // A kind of app the App Store keeps for adults (a drinking game, a sex tracker) is made only for someone who says
    // they are 18 or over (13 December 2026). Asked once, in the phone's own sheet; nothing goes on until it is answered.
    if (brief.adult) {
      const age = getSettings().age;
      if (age === 'teen' || age === 'u13') return fail('adult', 'ask');
      if (age !== 'adult') return void (ask18 || setAsk18(true));
    }
    // Two App Store apps have the name they typed: nothing goes on until they say which (the screen below asks).
    if (brief.which && a.state === 'done') {
      if (!whichSeen.current) {
        whichSeen.current = true;
        track('app_journey', { step: 'which', shown: brief.which.opts.length });
      }
      return;
    }
    // Kept once the AI has taken the wish on (its first look is in), never for a wish it turned down.
    if (!keptWish.current && (brief.looks.length || a.state === 'done')) {
      keptWish.current = true;
      keep('wish', { words: said, data: { name: brief.name, kind: brief.kind, like: brief.like } });
    }
    // The first step came back with nothing usable: carry on without questions, so nobody is left stuck.
    if (a.state === 'done' && !brief.looks.length && look === null) return setLook('');
    // The steps depend on the kind of thing (lib/kinds.ts): a named copy or a game is never shown app look cards; it takes
    // the first look the AI drew ("Like Retro Bowl") and carries on. A font or colour it would not be asked is left as is.
    if (st && look === null && !st.look && brief.looks.length) {
      track('app_journey', { step: 'look', auto: st.copy ? 'copy' : st.sort });
      setLook(brief.looks[0]);
      setAt(1);
      return;
    }
    // Nothing to pick on the look step for this kind (or no looks came): never left waiting there (the review, 20 Dec).
    if (at === 0 && look !== null && (!st || !st.look)) {
      setAt(1);
      return;
    }
    if (st && look !== null && !st.font && font === undefined) setFont(null);
    if (st && look !== null && !st.colour && accent === undefined) setAccent(null);
    // A kind of app made by hand already (flashcards, a habit tracker): loaded as soon as the first step says so.
    const m = model.current;
    if (brief.model && m.state === 'idle') {
      m.id = brief.model;
      m.state = 'loading';
      void (modelIsOff(brief.model) ? Promise.resolve('') : loadModel(brief.model)).then((html) => {
        if (ended.current) return;
        m.html = html;
        m.state = html ? 'ready' : 'none';
        const parts = html ? featuresOf(html) : [];
        if (parts.length && !leaderNamed(html, wish) && (where.current === 'look' || where.current === 'reading')) {
          featQ.current = {
            id: 'feat',
            when: 'design',
            ask: 'What should it do?',
            pick: 'many',
            opts: parts.slice(0, 6).map((f) => ({ i: f.icon, l: f.label, eg: f.say, sub: [] })),
            hint: '',
            none: 'Just the basics',
          };
          // From the new first screens (22 December 2026): the parts they asked for in their own words come ticked, never asked twice.
          const asked = firstOn() ? askedParts(wish, parts.slice(0, 6), m.id || '') : [];
          if (asked.length) setAns((was) => (was.feat ? was : { ...was, feat: { picks: asked, own: '' } }));
          track('app_journey', { step: 'parts', model: m.id, n: parts.length });
        }
        tick();
      });
    }
    if (look !== null && d.state === 'idle') {
      if (brief.model && m.state === 'loading') {
        // wait the moment it takes to load
      } else if (brief.model && m.state === 'ready' && m.id) {
        // Their app starts from the ready-made one, in the look they picked: nothing to draw.
        d.text = themeModel(m.html, lookObj);
        d.model = m.id;
        d.state = 'done';
        d.t0 = Date.now();
        track('app_journey', { step: 'model', model: m.id });
      } else run('design', d, { app: appLine(brief), look: lookLine(look), named: brief.named || undefined });
    }
    if (d.state === 'done' && !d.model) {
      const got = designOf(d.text);
      if (got.no) return fail(got.no, 'design');
      if (!got.ok) {
        d.state = 'fail';
        d.why = 'cut';
      }
    }
    if (d.state === 'fail') {
      if (d.tries < 2) run('design', d, { app: appLine(brief), look: lookLine(look), named: brief.named || undefined });
      else return fail(d.why, 'design');
    }
    // The code starts once they have moved past the questions that shape it (not while they are back changing one).
    if (d.state === 'done' && allDesign && at >= firstBuild && c.state === 'idle') {
      const plan = { app: appLine(brief), look: lookLine(look), answers: answersText(brief, ans), setup: setupText(brief), must: mustText(brief), imp: impText(brief) };
      if (d.model) {
        // A ready-made app needs only what they asked for on the way, added as a few quick edits; nothing, if they asked for nothing.
        // Their own words on the parts question go in as an extra; the parts they tapped are switched on, not written.
        const fq = featQ.current;
        const extras = extrasText(fq && ans[fq.id]?.own ? { ...brief, qs: [...brief.qs, { ...fq, ask: 'Something else they want in it', pick: 'text', opts: [] }] } : brief, fq && ans[fq.id]?.own ? { ...ans, [fq.id]: { picks: [], own: ans[fq.id].own } } : ans, aboutOf(wish));
        if (extras) run('edit', c, { html: d.text, ask: extras });
        else {
          c.state = 'done';
          c.text = '';
          c.t0 = Date.now();
        }
      } else run('code', c, { ...plan, html: designOf(d.text).html, named: brief.named || undefined });
      keep('journey', { words: said, data: { ...plan, model: d.model || null, secs: Math.round((Date.now() - t0.current) / 1000) } });
    }
    // A picture of the designed screen for the corner of the strip, refreshed now and then while it is being drawn.
    if ((d.state === 'run' || d.state === 'done') && hasScreen(d.text) && (Date.now() - thumbAt.current > 3000 || d.state === 'done') && thumb.length !== d.text.length) {
      thumbAt.current = Date.now();
      setThumb(d.text);
    }
    // It opens only when they are done answering: never under their thumb while they are still choosing.
    // A ready-made app's extras that did not fit as edits are offered as ideas to tap inside it, never lost.
    if (d.model && c.state === 'fail') {
      c.state = 'done';
      c.text = '';
      c.why = 'extras';
    }
    if (c.state === 'done' && allDone && at > qs.length && (!(brief.imp || brief.first) || impDone) && !impOpen && !firstOpen && (font !== undefined || !brief.looks.length) && (accent !== undefined || !lookObj) && named !== undefined) {
      const made = d.model ? fromModel(d.text, c.text) : joinApp(designOf(d.text).html, c.text);
      if (!made.ok) {
        if (made.why.startsWith('declined')) return fail(made.why, 'code');
        c.state = 'fail';
        c.why = made.why;
        track('app_make', {
          stage: 'fail',
          kind: 'journey',
          at: 'code',
          why: made.why,
        });
        return tick();
      }
      // The parts they did not pick are switched off (Customise switches them back on in a tap).
      const fq = featQ.current;
      const parts = d.model && fq ? featuresOf(made.html) : [];
      const picked = fq ? ans[fq.id]?.picks || [] : [];
      const plain = parts.length ? withOff(made.html, parts.filter((f) => !picked.includes(f.label)).map((f) => f.id)) : made.html;
      // An app the AI wrote on the kit wears exactly the look they picked, whatever colours it wrote itself.
      // A copy of an app they named keeps the colours read from that app's own screens (its brief), not a look guessed for it.
      const dressed = d.model ? made.html : aiKitPage(made.html, brief.named ? null : lookObj);
      // The AI's own name for it, and the page with the name they picked. A name they typed stays on this phone, as its box
      // says (22 December 2026): the look check below sees one of the same shape, and the fix is sent the AI's.
      const given = (d.model ? '' : nameOf(dressed)) || brief.name || 'My app';
      const typedName = !!named && ![brief.name || 'My app', ...brief.alt].includes(named);
      const callIt = (page: string, n = named) => (n ? renameApp(page, nameOf(page) || brief.name, n) : page);
      const built = d.model ? retitle(plain, named || brief.name) : callIt(dressed);
      // The look check (0.35): an app the AI wrote is measured unseen for the faults that make it look generated, and
      // anything found is fixed as one edit before it opens. A ready-made app is hand-made and skips it.
      // Anything the AI wrote is also read before it opens (22 December 2026), the extras of a ready-made app too: while the
      // look check runs, so nobody waits longer, and again only if the look fix wrote something new. It is sent with the
      // AI's own name for it: one they typed stays on this phone.
      const pol = polish.current;
      const wrote = !d.model || (made.html !== d.text && c.why !== 'extras');
      if (wrote && pol.state === 'idle') {
        pol.state = 'run';
        pol.t0 = Date.now();
        const sig = stop.current.signal;
        void (async () => {
          const reading = STORE ? Promise.resolve('') : checkApp(wish, dressed, sig);
          const seen = STORE ? seeApp(wish, dressed, sig) : undefined;
          let again = '';
          // What it finds quotes the words on the screen and goes to the AI, so nothing of theirs is on the screen it sees:
          // their rows, what they typed into a set-up question and a name they typed are stand-ins (keep.ts).
          const rows = standInRows(brought);
          const setup = setupValues(brief, Object.fromEntries(Object.entries(ans).map(([k, a]) => [k, a.own ? { ...a, own: standIn(a.own) } : a])));
          const shape = typedName && named ? standIn(named) : named;
          const faults = d.model ? [] : await lintApp(callIt(dressed, shape), setup, rows, font || null, accent || null);
          pol.found = faults.map((f) => f.id);
          if (faults.length) {
            const fixed = await fixLook(wish, dressed, shape ? renameApp(lintAsk(faults), shape, given) : lintAsk(faults), sig);
            if (fixed.ok) {
              again = fixed.html;
              pol.html = callIt(fixed.html);
              // Measured again for the record only: standing still (fast), so it never keeps them waiting for a second walk.
              pol.left = (await lintApp(callIt(fixed.html, shape), setup, rows, font || null, accent || null, { walk: false })).map((f) => f.id);
            }
          }
          if (!d.model) track('app_lint', { found: pol.found.join(','), fixed: pol.html ? 1 : 0, left: pol.left.join(','), secs: Math.round((Date.now() - pol.t0) / 1000) });
          if (STORE) {
            // Only what our server has passed opens here (row 2.3 of tests/launch.md). A name they typed stays on this phone, as ever.
            const last = again || dressed;
            const clear = await clearApp(wish, last, sig, again ? undefined : seen);
            if (ended.current) return;
            if (!clear.ok) {
              const turned = clear.why === 'declined' || clear.why === 'adult';
              if (d.model && clear.why !== 'declined_care') {
                // A ready-made app opens without the extras that did not pass, as when they do not fit, and says why if they were turned down.
                c.text = '';
                c.why = turned ? 'no' : 'extras';
                c.left = turned ? lastNo().say : '';
              } else if (['ai', 'unread', 'network', 'busy'].includes(clear.why)) {
                // Worth another try, with everything they answered kept: written again, or only read again when nobody could read it.
                c.state = 'fail';
                c.why = clear.why === 'ai' ? 'ai' : 'unopened';
              } else return fail(clear.why, 'check');
              polish.current = { state: 'idle', t0: 0, html: '', found: [], left: [] };
              track('app_make', { stage: 'fail', kind: 'journey', at: 'check', why: turned ? 'declined' : clear.why });
              return tick();
            }
            if (clear.html !== last) pol.html = d.model ? retitle(parts.length ? withOff(clear.html, parts.filter((f) => !picked.includes(f.label)).map((f) => f.id)) : clear.html, named || brief.name) : callIt(clear.html);
            pol.state = 'done';
            return tick();
          }
          const no = (await reading) || (again ? await checkApp(wish, again, sig) : '');
          if (no === 'adult') pol.adult = true;
          else if (no) return fail(no, 'check');
          pol.state = 'done';
          tick();
        })();
      }
      if (wrote && pol.state !== 'done') return;
      // Read as an app for adults, though the first step had not marked it: the same question as for one that was.
      if (pol.adult) {
        const age = getSettings().age;
        if (age === 'teen' || age === 'u13') return fail('adult', 'check');
        if (age !== 'adult') return void (ask18 || setAsk18(true));
      }
      const id = uid();
      const html = pol.html || built;
      const hues = lookObj ? [accent || lookObj.acc, lookObj.acc2] : conceptOf(html).colours.slice(1);
      const tool = checkTool({
        v: 1,
        id,
        def: 'app',
        name: named || nameOf(html) || brief.name || 'My app',
        look: {
          hue: nearestHue(hues),
          mode: 'auto',
          emoji: '✨',
          shape: Math.floor(Math.random() * 8),
        },
        made: Date.now(),
        a: {},
        // Whose name it is (ownName in track.ts, withoutName in keep.ts): what the AI called it, and what they typed instead.
        o: typedName && named ? { given, named } : { given: named || nameOf(html) || brief.name || 'My app' },
        cfg: { kind: 'app', wish: wish.slice(0, 1500) },
      });
      if (!tool.ok) {
        c.state = 'fail';
        c.why = 'ai';
        return tick();
      }
      ended.current = true;
      const own = Object.values(ans).filter((x) => x.own).length;
      track('builder_done', { mode: 'journey', secs: Math.round((Date.now() - t0.current) / 1000), asked: qs.length });
      track('app_make', {
        stage: 'done',
        kind: 'journey',
        secs: Math.round((Date.now() - t0.current) / 1000),
        chars: html.length,
        asked: qs.length,
        own,
        left: Object.values(ans).filter((x) => x.auto).length,
        brought: brought.reduce((n, x) => n + x.rows.length, 0),
        model: d.model || null,
        extras: d.model ? (c.why === 'extras' ? 'ideas' : c.text ? 'edits' : 'none') : null,
      });
      saveAppHtml(id, html);
      saveAppSetup(id, setupValues(brief, ans));
      saveAppBrought(id, brought);
      saveAppFont(id, font ? font.id : '');
      saveAppAccent(id, accent || '');
      if (STORE) saveLeft(id, [brief.left, design.current.left, code.current.left]);
      // The reveal (orders C4, behind the plans switch): up to three of their own answers, shown as already inside it.
      if (payOn()) write('app-reveal:' + id, qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id).flatMap((x) => ans[x.id]?.picks || []).slice(0, 3));
      saveTool(tool.tool);
      // After it is saved: keep.ts looks there for whose name it is.
      keep('app', {
        tool: id,
        words: said,
        html,
        data: {
          name: tool.tool.name,
          font: font ? font.id : null,
          accent: accent || null,
          secs: Math.round((Date.now() - t0.current) / 1000),
          asked: qs.length,
          own,
          left: Object.values(ans).filter((x) => x.auto).length,
          first: brief.first ? brought.reduce((n, x) => n + x.rows.length, 0) : null,
          brought: brief.imp ? brought.reduce((n, x) => n + x.rows.length, 0) : null,
        },
      });
      sfx('win');
      confetti();
      go('t/' + id, { fresh: '1' }, true);
    }
  });

  /** A ready-made app with the extras they asked for: added as edits, or, if those do not fit, offered as ideas to tap in it. */
  function fromModel(page: string, edits: string): { ok: true; html: string } | { ok: false; why: string } {
    // The extras were turned down: the help numbers when they were about hurting themselves or not eating, else the
    // ready-made app as it is, without them.
    const no = declinedOf(edits.trim());
    if (no === 'declined_care') return { ok: false, why: no };
    if (no && STORE) code.current.left = lastNo().say; // it opens without them, and says why
    if (no) return { ok: true, html: page };
    if (!edits) return { ok: true, html: code.current.why === 'extras' ? withIdeas(page, extrasPicked(brief, ans)) : page };
    const e = applyEdits(page, edits);
    if (e.ok && /<\/html>\s*$/i.test(e.html.trim()) && scriptsParse(e.html) !== false) return { ok: true, html: e.html };
    code.current.why = 'extras';
    return { ok: true, html: withIdeas(page, extrasPicked(brief, ans)) };
  }

  function fail(why: string, at: string) {
    if (ended.current) return;
    ended.current = true;
    stop.current.abort();
    // A wish turned down after it was taken on (rare: at the design or code step) is taken back off the server, never kept.
    if (keptWish.current) keep('stop', why.startsWith('declined') || why === 'adult' ? { data: { declined: true } } : { words: said, data: { at: 'failed at ' + at, why, secs: Math.round((Date.now() - t0.current) / 1000) } });
    // An app kept for adults turned down here says how old they are, so it is counted as any other wish turned down.
    // The App Store version's question says "Not now sends nothing", so there a no is not counted either.
    if (!(STORE && why === 'consent')) track('app_make', { stage: 'fail', kind: 'journey', at, why: why === 'adult' ? 'declined' : why });
    // The ready-made apps need no AI and no server (22 December 2026): "Not now" to the AI goes straight to them, and a
    // server that cannot be reached, or turns them away, offers them beside its own words.
    if (shelfOn() && why === 'consent') return toShelf();
    // A blocked phone gets one screen, with our email and the way back, whatever it was doing (pieces/No.tsx, 22 December 2026).
    if (shelfOn() && LOST[why] && !(STORE && why === 'blocked')) return setLost(why);
    onFail(why);
  }
  /** To the ready-made apps, their words with them. */
  function toShelf() {
    holdWish(wish);
    go('ready', undefined, true);
  }
  const shelfLink = shelfOn() ? (
    <Slab tone="flat" onClick={toShelf}>
      Or pick a ready-made app
    </Slab>
  ) : null;
  if (!agreed.current && aiAgreed()) agreed.current = Date.now();
  // Nothing at all from the server for 8 seconds (the first look is usually in at three): it may still come.
  const slow = ask.current.state === 'run' && !ask.current.text && !!agreed.current && Date.now() - Math.max(agreed.current, ask.current.t0) > 8000;
  // Tried again from the step that failed, with everything they had answered.
  const again = () => {
    ended.current = false;
    stop.current = new AbortController();
    t0.current = Date.now();
    if (ask.current.state === 'done') design.current = fresh();
    else {
      ask.current = fresh();
      run('ask', ask.current, {});
    }
    setLost('');
  };

  // A question can be gone back to only while its answer can still change what is made.
  const floor = code.current.state !== 'idle' ? Math.min(firstBuild, qs.length + 1) : look !== null ? 1 : 0;
  const answer = (a: Answer, move = true) => {
    if (!q) return;
    setAns((was) => ({ ...was, [q.id]: a }));
    if (move) {
      track('app_journey', {
        step: 'q',
        n: at,
        when: q.when,
        picks: a.picks.length,
        own: !!a.own,
        auto: !!a.auto,
        none: !!a.none,
      });
      if (q.id === FOUND_Q.id) track('found_us', { from: a.none ? 'none' : a.own ? 'own' : FOUND_Q.opts.find((o) => o.l === a.picks[0])?.i || '' });
      setAt(at + 1);
    }
  };
  const mine = q ? ans[q.id] : undefined;
  useEffect(() => setOpenSub(null), [at]);
  const subOf = (o: { l: string }) => (mine?.picks || []).filter((x) => x.startsWith(o.l + ': ')).map((x) => x.slice(o.l.length + 2));
  const pickSub = (broad: string, one: string) => {
    if (!q) return;
    sfx('tap');
    const label = `${broad}: ${one}`;
    if (q.pick === 'one') {
      setOpenSub(null);
      return answer({ picks: [label], own: '' });
    }
    const picks = mine?.picks.includes(label) ? mine.picks.filter((x) => x !== label) : [...(mine?.picks || []).filter((x) => x !== broad), label];
    answer({ picks, own: mine?.own || '' }, false);
  };
  const toggle = (label: string) => {
    if (!q) return;
    sfx('tap');
    if (q.pick === 'one') return answer({ picks: [label], own: '' });
    const picks = mine?.picks.includes(label) ? mine.picks.filter((x) => x !== label) : [...(mine?.picks || []), label];
    answer({ picks, own: mine?.own || '' }, false);
  };

  const d = design.current;
  const c = code.current;
  const pct = d.model
    ? Math.round(30 + 70 * (c.state === 'done' ? 1 : c.state === 'run' ? Math.min(0.95, (Date.now() - c.t0) / 30000) : 0))
    : Math.round((brief.looks.length ? 4 : 0) + 26 * (d.state === 'done' ? 1 : Math.min(0.95, d.text.length / 15000)) + 70 * (c.state === 'done' ? 1 : Math.min(0.97, c.text.length / 50000)));
  const picking = !!brief.which && ask.current.state === 'done';
  const cut = [ask.current, d, c].some((r) => r.cut);
  const status = cut
    ? NO_SIGNAL
    : picking
    ? 'Which app did you mean?'
    : !brief.looks.length && look === null
      ? 'Reading what you asked for'
      : look === null
        ? 'Pick a look and the build starts'
        : d.state !== 'done'
          ? 'Drawing your look'
          : c.state === 'idle'
            ? d.model
              ? 'Your app is ready. Now, what to add'
              : 'Look drawn. Now, what it does'
            : c.state === 'run'
              ? d.model
                ? 'Adding what you asked for'
                : `Writing your app · ${c.text.split('\n').length.toLocaleString()} ${c.text.split('\n').length === 1 ? 'line' : 'lines'}`
              : c.state === 'done'
                ? polish.current.state === 'run'
                  ? 'Checking every detail before it opens'
                  : (brief.imp || brief.first) && !impDone && at > qs.length
                  ? 'Built. Finish here and it opens'
                  : 'Built. Finish these and it opens'
                : 'Stopped';
  // Their app's own colours, for the previews of it (fonts, names): Everything around them stays black and white.
  const appBg = lookObj?.bg || '';
  const appInk = lookObj ? lookObj.ink : '';
  const appAcc = lookObj ? accent || lookObj.acc : '';
  const nameInk = lookObj && contrast(appAcc, appBg) >= 3 ? appAcc : appInk;
  const appName = named || brief.name || 'Your app';

  // The wait while the code is written (Julian's pick C, 20 Dec 2026): their app big as it is drawn, what is going in,
  // and a game to play, all in their app's own colours so the screen is never an empty white page.
  // Built only on the wait screen (the clock redraws every second, and this reads the whole designed page).
  const thumbEl = () =>
    thumb && !d.model ? (
      kitOf(thumb) ? (
        <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(themeModel(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, brief.named ? null : lookObj, true), {}, undefined, null, font || null, accent)} />
      ) : (
        <iframe title="" sandbox="" tabIndex={-1} srcDoc={frameDoc(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, false, undefined, null, font || null, accent)} />
      )
    ) : d.model && d.state === 'done' ? (
      <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(retitle(d.text, appName), {}, undefined, null, font || null, accent)} />
    ) : null;
  let waiting = false;
  const leftWords = cut ? NO_SIGNAL : timeLeft(c.state, c.text.length, c.t0, !!d.model);
  let body: ReactElement;
  let foot: ReactElement | null = null;
  if (c.state === 'fail' && !d.model) {
    body = (
      <div className="k-empty">
        <p>{WHY[c.why] || WHY.ai}</p>
      </div>
    );
    foot = (
      <>
        {!['budget', 'code_limit', 'device_limit'].includes(c.why) && (
          <Slab
            tone="acc"
            size="lg"
            onClick={() => {
              c.state = c.why === 'unopened' ? 'done' : 'idle'; // made already: only the reading is done again
              tick();
            }}
          >
            Try again
          </Slab>
        )}
        <Slab size="lg" sound="back" onClick={onBack}>
          Leave it
        </Slab>
        {shelfLink}
      </>
    );
  } else if (brief.which && ask.current.state === 'done') {
    // Two App Store apps have the name they typed (20 December: NeatEat is also an Italian farm shop app): which did they
    // mean? Their names and taglines in words only, never the apps' icons or pictures. Then the first step runs again for it.
    const w = brief.which;
    const repick = (id: number, cc: string, name = '') => {
      sfx('pick');
      track('app_journey', { step: 'which', n: id ? w.opts.findIndex((o) => o.id === id) : 'other' });
      ask.current = fresh();
      run('ask', ask.current, { pick: { id, cc, name } });
      tick();
    };
    body = (
      <div className="jn-q jn-which">
        <h2 className="jn-ask">{w.q}</h2>
        <p className="small muted">More than one app has that name.</p>
        <div className="jn-opts jn-which-opts">
          {w.opts.map((o) => (
            <button key={o.id} type="button" className="jn-opt" onClick={() => repick(o.id, o.cc, o.name)}>
              <b>{o.name}</b>
              <span className="jn-eg">{o.sub}</span>
            </button>
          ))}
        </div>
        <button type="button" className="jn-none" onClick={() => repick(0, 'gb')}>
          <LineIcon name="question" size={20} />
          <b>A different app</b>
        </button>
      </div>
    );
  } else if (at === 0 && (!st || !st.look || (brief.looks.length < 4 && ask.current.state !== 'done'))) {
    // Until the four looks are all in (or this kind needs none), one calm line, never grey cards popping in one by one
    // (20 Dec 2026, Julian: "when all the rectangles are greyed out and it's loading the looks, it looks really bad").
    body = (
      <div className="jn-q jn-reading">
        <EMark size={34} />
        <p className="small muted">{cut ? NO_SIGNAL : st && !st.look ? (st.copy ? 'Giving it the look you asked for' : 'Getting it ready') : 'Reading what you asked'}</p>
      </div>
    );
    if (slow) foot = shelfLink;
  } else if (at === 0) {
    body = (
      <div className="jn-q jn-looks-in">
        <h2 className="jn-ask">Pick its look</h2>
        <p className="small muted">{brief.looks.length ? 'Four drawn for what you asked. Tap one and the build starts.' : 'Drawing four looks for what you asked.'}</p>
        <div className="jn-looks">
          {[0, 1, 2, 3].map((i) =>
            brief.looks[i] ? (
              <LookCard
                key={i}
                look={brief.looks[i]}
                on={lookObj?.id === brief.looks[i].id}
                onPick={() => (sfx('pick'), track('app_journey', { step: 'look', n: i, own: false }), setLook(brief.looks[i]), setAt(1))}
              />
            ) : (
              <span key={i} className="jn-look jn-ghost" aria-hidden="true" />
            ),
          )}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot">
        <button type="button" className="jn-typebar" onClick={() => setTyping('look')}>
          <LineIcon name="pencil" size={18} />
          <span className="clip">Or describe your own look</span>
        </button>
      </div>
    );
  } else if (q) {
    const picked = mine?.picks || [];
    const so = openSub ? q.opts.find((o) => o.l === openSub && o.sub.length) : undefined;
    body = so ? (
      <div className="jn-q">
        <h2 className="jn-ask">{so.l}</h2>
        <p className="small muted">{q.pick === 'many' ? 'Tap every one that fits.' : 'Which one?'}</p>
        <div className="jn-chips">
          {so.sub.map((x) => {
            const on = picked.includes(`${so.l}: ${x}`);
            return (
              <button key={x} type="button" className={cx('jn-chip', on && 'on')} aria-pressed={on} onClick={() => pickSub(so.l, x)}>
                {x}
              </button>
            );
          })}
        </div>
      </div>
    ) : (
      <div className="jn-q">
        <h2 className="jn-ask">{q.ask}</h2>
        <p className="small muted">{q.id === 'feat' ? 'It starts with the basics. Tap whatever else you want in it.' : q.pick === 'many' ? 'Tap every one you want.' : q.pick === 'one' ? 'Tap one.' : q.hint || 'Type it in.'}</p>
        {q.pick === 'text' ? (
          <button type="button" className={cx('jn-type', mine?.own && 'on')} data-own={!!mine?.own || undefined} onClick={() => setTyping('q')}>
            {mine?.own || q.hint || 'Tap to type'}
          </button>
        ) : (
          <div className={cx('jn-opts', q.opts.length > 4 && 'tight')}>
            {q.opts.map((o) => {
              const subs = subOf(o);
              const on = picked.includes(o.l) || subs.length > 0;
              return (
                <button
                  key={o.l}
                  type="button"
                  className={cx('jn-opt', on && 'on', o.sub.length > 0 && 'more')}
                  aria-pressed={on}
                  onClick={() => (o.sub.length ? (sfx('tap'), setOpenSub(o.l)) : toggle(o.l))}
                >
                  {o.i && (
                    <span className="jn-i">
                      <LineIcon name={o.i} />
                    </span>
                  )}
                  <b>{o.l}</b>
                  <span className="jn-eg">{subs.length ? subs.join(', ') : o.eg}</span>
                </button>
              );
            })}
          </div>
        )}
        {(() => {
          // Never "Skip" (16 December: it felt like missing out): a real choice in words that fit the question.
          const words = noneOf(q);
          const icon = /keep|same|as it is|basics|nothing|fine|happy/i.test(words) ? 'check' : /new|never|first|start/i.test(words) ? 'leaf' : 'question';
          return (
            <button
              type="button"
              className={cx('jn-none', mine?.none && 'on')}
              aria-pressed={!!mine?.none}
              onClick={() => (sfx('tap'), answer({ picks: [], own: '', auto: true, none: true }))}
            >
              <LineIcon name={icon} size={20} />
              <b>{words}</b>
              {q.id === 'feat' && <span>Add more any time</span>}
            </button>
          );
        })()}
      </div>
    );
    const has = picked.length > 0 || !!mine?.own;
    const answered = has || !!mine?.none;
    foot = (
      <div className={cx('jn-foot', q.pick === 'text' ? 'two' : 'bar')}>
        <IconBtn label="Back" sound="back" disabled={!so && at <= floor} onClick={() => (so ? setOpenSub(null) : setAt(at - 1))}>
          <I.back />
        </IconBtn>
        {q.pick !== 'text' && (
          <button type="button" className={cx('jn-typebar', mine?.own && 'on')} onClick={() => setTyping('q')}>
            <LineIcon name="pencil" size={18} />
            <span className="clip" data-own={!!mine?.own || undefined}>
              {mine?.own || 'Type your own'}
            </span>
          </button>
        )}
        {q.pick === 'one' && !so ? (
          answered ? (
            <Slab size="lg" onClick={() => setAt(at + 1)}>
              Next
            </Slab>
          ) : null
        ) : so && q.pick === 'one' ? null : so || answered ? (
          <Slab size="lg" tone={has || so ? 'acc' : 'card'} sound="pick" onClick={() => (so ? setOpenSub(null) : has ? answer({ picks: picked, own: mine?.own || '' }) : setAt(at + 1))}>
            {so ? 'Done' : 'Next'}
          </Slab>
        ) : null}
      </div>
    );
  } else if (!allDone) {
    body = (
      <div className="jn-q jn-reading">
        <EMark size={30} />
        <p className="small muted">Thinking of what to ask you next.</p>
      </div>
    );
  } else if (font === undefined && brief.looks.length > 0) {
    // Everything from here needs no AI and is laid over the app when it opens, so it can be chosen while it is written.
    const kind = lookObj ? lookObj.font : 'grotesk';
    const options = fontsFor(kind);
    options.forEach(loadFont);
    body = (
      <div className="jn-q">
        <h2 className="jn-ask">Pick its font</h2>
        <p className="small muted">{STORE ? 'It is being made now. Make it yours while you wait.' : 'It is being written now. Make it yours while you wait.'}</p>
        <div className="jn-fonts">
          {options.map((f) => (
            <button
              key={f.id}
              type="button"
              className="jn-font"
              style={appBg ? { background: appBg, color: appInk } : undefined}
              onClick={() => (sfx('pick'), track('app_journey', { step: 'font', font: f.id }), setFont(f))}
            >
              <span className="jn-font-aa" style={{ fontFamily: `'${f.display}', serif` }}>
                {appName}
              </span>
              <span className="jn-font-line" style={{ fontFamily: `'${f.body}', sans-serif` }}>
                {f.line}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot bar">
        <IconBtn label="Back" sound="back" disabled={at <= floor} onClick={() => setAt(qs.length)}>
          <I.back />
        </IconBtn>
        <Slab size="lg" onClick={() => (track('app_journey', { step: 'font', font: 'own' }), setFont(null))}>
          Keep its own
        </Slab>
      </div>
    );
  } else if (accent === undefined && lookObj) {
    // Its colour: the look's own accent, or one of five more as bright, shown on the same little phone as the looks.
    body = (
      <div className="jn-q">
        <h2 className="jn-ask">Pick its colour</h2>
        <p className="small muted">For its buttons and highlights. You see it straight away.</p>
        <div className="jn-looks six">
          {accentsFor(lookObj.acc, lookObj.bg).map((x, i) => (
            <LookCard
              key={x.hex}
              look={{ ...lookObj, name: x.name, line: '', acc: x.hex }}
              on={false}
              onPick={() => (sfx('pick'), track('app_journey', { step: 'colour', n: i }), setAccent(i === 0 ? null : x.hex))}
            />
          ))}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot bar">
        <IconBtn label="Back" sound="back" onClick={() => setFont(undefined)}>
          <I.back />
        </IconBtn>
        <Slab size="lg" onClick={() => (track('app_journey', { step: 'colour', n: 0 }), setAccent(null))}>
          Keep its own
        </Slab>
      </div>
    );
  } else if (named === undefined) {
    // Its name: the AI's, three more, or their own. Set in the font they picked, in the colour they picked.
    const names = [brief.name || 'My app', ...brief.alt].slice(0, 4);
    body = (
      <div className="jn-q">
        <h2 className="jn-ask">What should it be called?</h2>
        <p className="small muted">Tap one, or type your own.</p>
        <div className="jn-fonts">
          {names.map((n, i) => (
            <button
              key={n}
              type="button"
              className="jn-font jn-name"
              style={appBg ? { background: appBg } : undefined}
              onClick={() => (sfx('pick'), track('app_journey', { step: 'name', n: i }), setNamed(n))}
            >
              <span className="jn-font-aa" style={{ fontFamily: font ? `'${font.display}', serif` : undefined, color: nameInk || undefined }}>
                {n}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot bar">
        <IconBtn label="Back" sound="back" onClick={() => (st && !st.font && !st.colour ? setAt(qs.length) : lookObj && (!st || st.colour) ? setAccent(undefined) : setFont(undefined))}>
          <I.back />
        </IconBtn>
        <button type="button" className="jn-typebar" onClick={() => setTyping('name')}>
          <LineIcon name="pencil" size={18} />
          <span className="clip">Type your own</span>
        </button>
        <Slab size="lg" onClick={() => (track('app_journey', { step: 'name', n: 0 }), setNamed(names[0]))}>
          Keep it
        </Slab>
      </div>
    );
  } else if (brief.first && !impDone) {
    // While the app is written: their own first few things (nan's tablets, the quiz teams), so it opens holding them.
    const f = brief.first;
    const rows = brought[0]?.rows || [];
    body = (
      <div className="jn-q">
        <h2 className="jn-ask">Add {f.what}</h2>
        <p className="small muted">{rows.length ? 'They will be in your app when it opens.' : 'Type in the first few now, while your app is written, and it opens with them in.'}</p>
        {rows.length > 0 && (
          <ul className="jn-got">
            {rows.length > 4 && <li className="muted">And {rows.length - 4} more</li>}
            {rows.slice(-4).map((x, i) => (
              <li key={rows.length - 4 + i}>
                <LineIcon name="check" size={18} />
                <span className="clip" data-own>
                  {rowLine(f, x)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
    foot = (
      <div className="jn-foot">
        <Slab size="lg" tone={rows.length ? 'card' : 'acc'} onClick={() => (track('app_journey', { step: 'first', open: true }), setFirstOpen(true))}>
          {rows.length ? 'Add another' : 'Add one'}
        </Slab>
        <Slab size="lg" tone={rows.length ? 'acc' : 'card'} sound="pick" onClick={() => (track('app_journey', { step: 'first', rows: rows.length }), setImpDone(true))}>
          {rows.length ? 'Done' : 'Add later'}
        </Slab>
      </div>
    );
  } else if (brief.imp && !impDone) {
    // While the app is written: bring in what they already have elsewhere, so it opens with their own things in it.
    const n = brought.reduce((t, x) => t + x.rows.length, 0);
    body = (
      <div className="jn-q">
        <h2 className="jn-ask">Bring in {brief.imp.what}</h2>
        <p className="small muted">{n ? 'Ready. They will be in your app when it opens.' : 'Do it now, while your app is written, and it opens with them in.'}</p>
        {brief.imp.from && !n && <p className="jn-from">{brief.imp.from}</p>}
        {n > 0 && (
          <ul className="jn-got">
            {brought.map((x, i) => (
              <li key={i}>
                <LineIcon name="check" size={18} />
                <span className="clip" data-own>
                  {x.name}
                </span>
                <b className="num">{x.rows.length.toLocaleString()}</b>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
    foot = (
      <div className="jn-foot">
        <Slab size="lg" tone={n ? 'card' : 'acc'} onClick={() => (track('app_journey', { step: 'imp', open: true }), setImpOpen(true))}>
          {n ? 'Bring in another' : 'Bring them in'}
        </Slab>
        <Slab size="lg" tone={n ? 'acc' : 'card'} sound="pick" onClick={() => (track('app_journey', { step: 'imp', sets: brought.length, rows: n }), setImpDone(true))}>
          {n ? 'Done' : 'Not now'}
        </Slab>
      </div>
    );
  } else {
    // Everything is answered and the code is being written: what is going into it, line by line as it is written.
    // Only the newest five lines are shown, so a long checklist never runs off the screen.
    // A ready-made app: what it always does, its parts that are on, then what is being added for them (16 December).
    const fqw = featQ.current;
    const going = d.model
      ? [
          ...MODEL_HAS[d.model],
          ...(model.current.html ? featuresOf(model.current.html) : []).filter((f) => !fqw || (ans[fqw.id]?.picks || []).includes(f.label)).map((f) => f.label),
          ...qs.filter((x) => x !== fqw && x.when === 'design').flatMap((x) => ans[x.id]?.picks || []).map((p) => `Adding: ${p}`),
        ]
      : [
          // Their own answers first, in their words (orders C3, behind the plans switch): what is being set from what they
          // tapped, never invented science.
          ...(payOn() ? qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id).flatMap((x) => ans[x.id]?.picks || []).map((p) => `Putting in ${p.charAt(0).toLowerCase() + p.slice(1)}`) : []),
          ...brief.must,
        ];
    const shown = Math.min(going.length, 2 + (d.model ? Math.floor((Date.now() - c.t0) / 1500) : Math.floor(c.text.length / 2600)));
    waiting = true;
    const now = going[Math.max(0, shown - 1)];
    body = (
      <div className="jn-q jn-wait">
        <div className="jn-wait-head">
          <h2 className="jn-ask">{c.state === 'done' ? 'Opening ' + appName : 'Building ' + appName}</h2>
          <span className="jn-left">{leftWords}</span>
          <span className="jn-wbar" aria-hidden="true">
            <i style={{ width: Math.max(4, pct) + '%' }} />
          </span>
        </div>
        <div className="jn-stage">
          <BigPhone bg={lookObj?.bg}>{thumbEl()}</BigPhone>
        </div>
        {now && (
          <p className="jn-tick" key={shown}>
            <LineIcon name="check" size={16} />
            <span>{now}</span>
            <em className="num">
              {shown} of {going.length}
            </em>
          </p>
        )}
        <Keepy ink={appInk || '#1d1d1f'} acc={appAcc || '#ff5a3c'} />
      </div>
    );
    foot =
      at > floor ? (
        <div className="jn-foot">
          <Slab size="lg" sound="back" onClick={() => setAt(qs.length)}>
            Change my last answers
          </Slab>
        </div>
      ) : null;
  }

  if (lost)
    return (
      <div className="scr mk jn">
        <div className="scr-top">
          <IconBtn label="Back" sound="back" onClick={() => go('', undefined, true)}>
            <I.back />
          </IconBtn>
          <div className="t-name">
            <span className="clip">It did not finish</span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body">
          <div className="k-empty">
            <p>{LOST[lost]}</p>
          </div>
        </div>
        <div className="scr-foot">
          {LOST_AGAIN.includes(lost) && (
            <Slab tone="acc" size="lg" onClick={again}>
              Try again
            </Slab>
          )}
          <Slab size="lg" sound="back" onClick={onBack}>
            Change what I asked for
          </Slab>
          {shelfLink}
        </div>
      </div>
    );

  return (
    <div
      className={cx('scr mk jn', waiting && 'jn-waiting')}
      style={waiting ? ({ ['--wbg' as string]: appBg || '#fff1ec', ['--wink' as string]: appInk || '#1d1d1f', ['--wacc' as string]: appAcc || '#ff5a3c' } as React.CSSProperties) : undefined}
    >
      {waiting && <ClockInk dark={inkOn(appBg || '#fff1ec') !== '#111111'} />}
      <div className="scr-top">
        <IconBtn label="Stop" sound="back" onClick={onBack}>
          <I.close />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{brief.name || 'Your app'}</span>
        </div>
        <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
          {waiting ? '' : `${secs}s`}
        </span>
      </div>
      <div className="jn-strip">
        <span className="jn-prog">
          {/* Only the stage is read out as it changes, never the lines as they are counted (22 December 2026). */}
          <b>
            <span role="status">{status.split(' · ')[0]}</span>
            {status.includes(' · ') && <span aria-hidden="true"> · {status.split(' · ')[1]}</span>}
          </b>
          <span className="mk-bar" aria-hidden="true">
            <i style={{ width: pct + '%' }} />
          </span>
          <span className="small muted">{picking ? 'Tap the one you use, and it starts.' : STORE ? 'Stay on this screen. It is being made while you choose.' : 'Stay on this screen. It is being built while you choose.'}</span>
        </span>
        {/* Their app in the corner: the look's colour at first, then a real picture of the screen being drawn. */}
        <span className={cx('jn-thumb', !lookObj && !thumb && 'jn-ghost')} data-phone style={lookObj ? { background: lookObj.bg } : undefined} aria-hidden="true">
          {/* A design on the kit is drawn with the kit running (its colours and icons come from its script), in the look they picked. */}
          {thumb && !d.model && !kitOf(thumb) && <iframe title="" sandbox="" tabIndex={-1} srcDoc={frameDoc(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, false, undefined, null, font || null, accent)} />}
          {thumb && !d.model && kitOf(thumb) && <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(themeModel(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, brief.named ? null : lookObj, true), {}, undefined, null, font || null, accent)} />}
          {d.model && d.state === 'done' && <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(retitle(d.text, appName), {}, undefined, null, font || null, accent)} />}
        </span>
      </div>
      {/* Each step comes in with a short fade and rise, so moving between questions is a move, not a swap (21 Dec: the
          frame-by-frame recording from Make it to the app showed every step and the wait arriving in one frame). */}
      <div className="scr-body">
        <div className="jn-step" key={where.current.startsWith('question') ? where.current.split(' of ')[0] : where.current}>
          {body}
        </div>
      </div>
      {foot && <div className="scr-foot">{foot}</div>}
      <FirstSheet
        spec={brief.first}
        open={firstOpen && !impDone}
        added={firstAdded}
        onAdd={(row) => {
          setFirstAdded((x) => x + 1);
          setBrought((was) => [{ name: listName(brief.first?.what || ''), rows: [...(was[0]?.rows || []), row].slice(0, 200) }]);
        }}
        onClose={() => (setFirstOpen(false), setFirstAdded(0))}
      />
      <ImportSheet
        spec={impOpen && brief.imp ? brief.imp : null}
        onDone={(r) => {
          setImpOpen(false);
          if (r && r.rows.length) setBrought((was) => [...was, { rows: r.rows, name: r.name === 'Pasted' ? `Set ${was.length + 1}` : r.name.replace(/\.[a-z0-9]{2,5}$/i, '') }]);
        }}
      />
      <AdultSheet
        open={ask18}
        onDone={(ok) => {
          setAsk18(false);
          if (ok !== null) patchSettings({ age: ok ? 'adult' : 'teen' }); // kept on this phone, and sent nowhere
          if (ok) tick();
          else fail('adult', 'ask');
        }}
      />
      <TextSheet
        open={typing !== ''}
        onClose={() => setTyping('')}
        onSave={(text) => {
          const was = typing;
          setTyping('');
          hideWords(text); // their words, wherever a screen shows them again (track.ts)
          if (was === 'look') {
            track('app_journey', { step: 'look', own: true });
            setLook(text);
            setAt(1);
          } else if (was === 'name') {
            const n = text.replace(/\s+/g, ' ').trim().slice(0, 28);
            if (n) (track('app_journey', { step: 'name', own: true }), setNamed(n));
          } else if (q) answer({ picks: q.pick === 'many' ? mine?.picks || [] : [], own: text }, q.pick !== 'many');
        }}
        title={typing === 'look' ? 'Describe the look you want' : typing === 'name' ? 'Name your app' : q?.ask || ''}
        placeholder={
          typing === 'look'
            ? 'For example: pastel and soft, like a diary. Or: black and gold, very serious.'
            : typing === 'name'
              ? 'Its name'
              : q?.pick === 'text'
              ? q.hint || 'Type it in'
              : 'Say exactly what you want here, in your own words.'
        }
        initial={typing === 'q' ? mine?.own || '' : ''}
        maxLength={typing === 'look' ? 200 : typing === 'name' ? 28 : q?.pick === 'text' ? 40 : 200}
        multiline={!(typing === 'name' || (typing === 'q' && q?.pick === 'text'))}
        dictate={!(typing === 'name' || (typing === 'q' && q?.pick === 'text'))}
        cta="Use this"
        // The set-up answers are handed to the finished app on the phone; only the others go to the AI.
        note={typing === 'name' ? 'It stays on this phone.' : typing === 'q' && q?.when === 'build' ? 'Your answer stays on this phone. Your app reads it when it opens.' : 'This goes to our AI, which builds it into your app.'}
      />
    </div>
  );
}
