// The journey: a person types one line, then builds their app by tapping. Nothing here waits for them to finish:
// the AI starts drawing the look the moment one is picked, and starts writing the app the moment the questions about
// what it must do are answered. Everything after that needs no AI and changes the app the moment it opens: its font,
// its colour, its name, and what they bring in from elsewhere. So the two minutes of writing are spent making it
// theirs, not waiting. See supabase/functions/make.
import { dayWay } from '../lib/units';
import { BORED, CODE_WAY, DESIGN, NATIVE, OURS, STORE, WAITS } from '../config';
import { PAYS, payOn } from '../lib/plan';
import { oursFor, ownVersion } from './HaveIt';
import { read, write } from '../lib/store';
import { kindTold } from '../lib/brings';
import { numOf } from '../lib/num';
import { FOUND_Q, foundAsk } from '../lib/found';
import { aboutOf, askedParts, firstOn } from '../lib/first';
import { type CSSProperties, type ReactElement, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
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
  wholeOf,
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
  renameApp,
  applyEdits,
  extrasPicked,
  extrasText,
  peekDoc,
  readable,
  scriptsParse,
  MOST_QS,
  checkApp,
  clearApp,
  seeApp,
  declinedOf,
} from '../lib/make';
import { lastNo } from '../lib/no';
import { passIn } from '../lib/pass';
import { ended as checked, starting } from '../lib/guard';
import '../sheets.css';
import { type HandedOn, type HeldBuild, type HeldStep, canHand, handOn, holdBuild, leaveBuild, lineDown, makingHere, takeBack } from '../lib/hold';
import { needsCare, passes, useAgain, whyNow } from '../lib/ai';
import { Glyph, isAmount, wholeName } from '../pieces/choice';
import { saveLeft } from '../pieces/Left';
import { Drawing } from '../pieces/Moment';
import { Care } from '../pieces/No';
import { type ModelId, MODEL_HAS, aiKitPage, loadModel, retitle, themeModel, withIdeas } from '../lib/models';
import { kitOf } from '../lib/kit';
import { forWhom } from '../lib/host';
import { modelIsOff } from '../lib/off';
import { featuresOf, forGrown, leaderNamed, offOf, withOff } from '../lib/features';
import { keepQs, stepsFor } from '../lib/kinds';
import { matchSent, shelfOn } from '../lib/match';
import { filledFor, oursAsBrief } from '../lib/ours';
import { NOT_UNDER_18 } from './Ready';
import { kept } from '../lib/kept';
import { Percent, scriptAt } from '../lib/percent';
import { clearPlan, drawn, dressPlan, placeRows, planBody, planFonts, planLeft, planMade, planName, planShare, planSteps, savePlan, writePlan } from '../lib/plans';
import { aiAgreed } from '../lib/consent';
import { type BallAt, Keepy } from '../ui/keepy';
import { useWhole } from '../ui/whole';
import { go } from '../lib/router';
import { keepAwake } from '../lib/awake';
import { askToTell, ClockInk, haptic, hushBell, mayTell, ringWhenReady } from '../lib/native';
import { feels } from '../lib/feel';
import { sfx } from '../lib/sound';
import { getTools, saveTool } from '../lib/tools';
import { shapesOf } from '../lib/things';
import { getSettings, hideWords, patchSettings, track, MAKE_FROM } from '../lib/track';
import { cx, uid } from '../lib/util';
import { checkTool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Sheet, Slab, TextSheet, appEl, confetti, toast } from '../ui/kit';
import { ImportSheet } from '../pieces/ImportSheet';
import { AdultSheet } from '../pieces/AdultSheet';
import { askPics } from '../lib/askpics';
import { askable, leftOut, wantedParts } from '../lib/extras';
import { keep, standIn, standInRows } from '../lib/keep';
import { lintApp, lintAsk } from '../lib/lint';
import { manyApp } from '../lib/many';
import { type AppFont, fontById, fontsFor, loadFont } from '../lib/fonts';
import { themeFont } from '../lib/themes';

// The wait and the reveal with a feel of their own (?feel=wait,reveal; order H, 22 December 2026; sections 5.2 and 5.3 of the research
// called refs). Only on a link that asks: what they look like (feel.css) is fetched then, and the iPhone app has none of it (lib/feel.ts).
const WAIT = !NATIVE && feels('wait');
const REVEAL = !NATIVE && feels('reveal');
if (import.meta.env.VITE_NATIVE !== '1' && (WAIT || REVEAL)) void import('../feel.css').catch(() => undefined);
// The wait that uncovers their app, or a scene over a sheet (?wait=1 and ?wait=2, 23 December 2026; pieces/Uncover.tsx, with its styles and the
// two libraries it moves with). Everybody's since 23 December (Julian's pick: 2). Fetched as this screen is, on its own; until it is here,
// or if it never comes, the wait is the one above. It ends by itself: the page grows until it is the app, so no reveal comes after it.
const UNCOVER = WAITS !== '0';
let un: typeof import('../pieces/Uncover') | null = null;
if (UNCOVER) void import('../pieces/Uncover').then((m) => void (un = m), () => undefined);
let bo: typeof import('../pieces/Bored') | null = null;
if (import.meta.env.VITE_NATIVE !== '1' && BORED) void import('../pieces/Bored').then((m) => void (bo = m), () => undefined);
/** Now, or when a game that is going on has been left. */
const whenDone = (open: () => void): void => (bo ? bo.whenDone(open) : open());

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
  /** A description on its second and last try (lib/plans.ts). */
  again?: boolean;
  /** What was asked, so that a phone switched off meanwhile picks up this very step (lib/hold.ts). */
  sent?: HeldStep['sent'];
};
const fresh = (): Run => ({ text: '', state: 'idle', why: '', tries: 0, t0: 0 });
/** A step as it was when the phone was switched off. One that had failed for a reason that passes is simply still to do. */
const asItWas = (s?: HeldStep): Run => (!s || (s.state === 'run' && !s.sent) || (s.state === 'fail' && passes(s.why)) ? fresh() : { ...fresh(), ...s });
/** Whether one that is gone on with was begun the way apps are made now (DESIGN in config.ts). A test link's switch or a new version of the
 *  app can come in between: then its look and their answers stand, and the writing starts again. The way with no code draws no look. */
const sameWay = (b: HeldBuild): boolean => b.design.state === 'idle' || !!b.design.model || (DESIGN === 'plan') === (b.design.state === 'done' && !b.design.text);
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
export function useCalmFrame(on = true) {
  useLayoutEffect(() => {
    if (!on) return; // (the library, under an app that is open)
    const brand = fontById('schibsted');
    if (brand) loadFont(brand);
    const el = appEl();
    calmFrames += 1;
    el.setAttribute('data-jn', '');
    return () => {
      calmFrames = Math.max(0, calmFrames - 1);
      if (!calmFrames && !NATIVE) el.removeAttribute('data-jn'); // the iPhone app has no other look (App.tsx)
    };
  }, [on]);
}
// In the App Store version nothing on the way to an app speaks of code, lines or a build (22 December 2026, row 9.4 of tests/launch.md;
// scripts/words-check.mjs holds the screens to it).
// unopened: nobody could read a finished app, in the App Store version (row 2.3 of tests/launch.md), so it stays shut.
const WHY: Record<string, string> = {
  unopened: 'Your app is made, but it could not be checked just now, so it is not open yet. It is kept, and it tries again by itself.',
  lost: 'It broke off before it was finished, more than once. Your answers are kept: try again in a while.',
  cut: STORE ? 'It ran out of time before it was finished. Your answers are kept: try again and it starts afresh.' : 'It ran out of time before the last line. Your answers are kept: try again and it writes it afresh.',
  ai: STORE ? 'The AI could not make it this time. Your answers are kept: try again.' : 'The AI could not write it this time. Your answers are kept: try again.',
};
// The server could not be reached, or turned them away, before there was anything to show. The words of Make.tsx's own
// screen for it (FAIL there), shown here when there is a shelf to offer beside them (22 December 2026; screens/Ready.tsx).
// The reasons that pass by themselves (no signal, busy, the day's limit) have their words in lib/ai.ts, and are always shown
// here: this screen has their answers, and goes on with them by itself (row 10.1).
const LOST: Record<string, string> = {
  ai: STORE ? 'The AI could not make it this time. Try again.' : 'The AI could not write it this time. Try again.',
  no_code: 'This link cannot make new apps.',
  blocked: 'You can’t make new apps on this phone. The ones you have are kept.',
  age: `Making apps with the AI is for ${MAKE_FROM} and over.`,
};
const BUILDING = STORE ? 'Making ' : 'Building '; // and the app's name
const BUILT = STORE ? 'Made. ' : 'Built. ';
const NO_SIGNAL = 'Waiting for your connection'; // while a step that was cut off waits to go on
// How long the wait is on the screen at the least, in an app made from a description: it is often written before they have finished
// answering, and a screen that is gone before it can be read looks like a fault (22 December 2026).
const READ_IT = 2600;
const LOST_AGAIN = ['network', 'busy', 'ai', 'server', 'unread']; // worth another try now

/** A look, drawn as a little phone screen in its own colours, type and corners: what they are choosing is what they see. */
function LookCard({ look, on, onPick }: { look: Look; on: boolean; onPick: () => void }) {
  const r = RADIUS[look.corner];
  return (
    <button type="button" className={cx('jn-look q-look', on && 'on')} aria-label={`${look.name}. ${look.line}`} aria-pressed={on} onClick={onPick}>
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
      if (x.type === 'date' && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(v + 'T12:00:00').toLocaleDateString(dayWay(), { day: 'numeric', month: 'short' });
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
      const num = numOf(t);
      out[f.id] = !t ? null : f.type === 'number' ? num : t.slice(0, 200);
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

/** The look they picked on a phone, while there is no app to show yet: the same little drawing as on its card, the size of a screen. */
function LookPhone({ look, name, acc }: { look: Look; name: string; acc: string }) {
  const r = RADIUS[look.corner] * 1.6;
  const block = (background: string, height: number, width = '100%', opacity = 1): ReactElement => <i style={{ display: 'block', flex: 'none', background, height, width, opacity, borderRadius: Math.min(r, height / 2) }} />;
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: '4.5%', padding: '17% 8% 0', color: look.ink, fontFamily: FONTS[look.font] }}>
      <b style={{ fontSize: 21, lineHeight: 1.1, fontWeight: 800, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>{name}</b>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: 13, background: look.card, borderRadius: r }}>
        {block(look.ink, 8, '64%', 0.8)}
        {block(look.ink, 8, '40%', 0.35)}
        {block(acc, 28, '58%')}
      </span>
      <span style={{ display: 'flex', gap: 9 }}>
        {block(look.acc2, 44, '30%')}
        {block(look.card, 44, '30%')}
        {block(look.card, 44, '30%')}
      </span>
    </span>
  );
}

/* ---------- the board on the wait (?feel=wait), from Flighty: nothing on it moves unless a part of the app has really come ---------- */

/** `off`: on the list, and never found in what was written, so the board says nothing about it. */
type Row = { say: string; own?: boolean; off?: boolean };
/** Its rows in the order they land: the first `done` are in, the one after is being made, and the next comes after that. `of`: how many
 *  there are in all, or 0 where nobody knows yet. */
type OnBoard = { rows: Row[]; done: number; of: number };
/** What has landed, in the order it came, and the two lines under it: what is being made and what comes next. */
type Come = { in: number[]; line: number[] };

const WRITES = 40000; // letters in the body and the script of an app (the three real ones in tests/kit/builds have 31,000 to 39,000)
const DULL = new Set('about above add adding after again all also and any are app apps around away back before being best both but can come could day days does done down each else even ever every everything few first for from full get gets give goes good has have here how into its just keep kept last like list look made make makes many mark month more most much name near need never next not now off once one only onto other out over own page past per picture place put read ready right same screen see set sets shows simple since some something start still such take tap taps than that the their them then there these they thing things this those three through time times today together two type under use used using very view want way week weeks well what when where which while who whole why will with within without word words work would year you your'.split(' '));
/** The words of a line that would be written in the app if what it says were: "Undo for a mistaken tap" is undo and mistak. */
const telling = (line: string): string[] =>
  (line.toLowerCase().match(/\p{L}{4,}/gu) || [])
    .filter((w) => !DULL.has(w))
    .map((w) => {
      const root = w.replace(w.length > 5 ? /(ings?|ies|ied|ed|es|en|er|s|e|y)$/ : /s$/, '').replace(/([b-df-hj-np-tv-z])\1$/, '$1');
      return root.length > 3 ? root : w;
    });
/** Whether what a line says is in what has come: at least half of its telling words are. A line with none can never be told. */
const isIn = (line: string, come: string): boolean => {
  const w = telling(line);
  return w.length > 0 && w.filter((x) => come.includes(x)).length * 2 >= w.length;
};
/** What a change adds, from its edits that are all here: the lines that were not there before. */
const added = (edits: string): string =>
  !CODE_WAY ? '' : [...edits.matchAll(/<<<<<<< SEARCH\r?\n([\s\S]*?)\r?\n?=======\r?\n([\s\S]*?)\r?\n?>>>>>>> REPLACE/g)].map(([, was, is]) => is.split('\n').filter((l) => !was.includes(l)).join('\n')).join('\n');
/**
 * What has come by now, going on from what had. A line lands once its own words are in what has been written, and never more lines than
 * there is writing for (`room`). One that has been found is kept back for the end, so that the last tick is a true one too. The two lines
 * under it are the next ones found, in the list's order, and stay until they land. Before anything is found they are the first two of the
 * list, and the first of the found takes the place of one that is not. (Tried on the three real apps: every line landed in its turn, and
 * "Cards to send, ticked off" never did. There are none in that app.)
 */
function comeIn(lines: string[], was: Come, come: string, room: number): Come {
  const done = [...was.in];
  const line = [...was.line];
  const text = come.toLowerCase();
  const found = new Set(lines.map((_, i) => i).filter((i) => !done.includes(i) && isIn(lines[i], text)));
  for (let k = 0; k < line.length; k++) {
    const better = found.has(line[k]) ? undefined : [...found].find((i) => !line.includes(i));
    if (better !== undefined) line[k] = better;
  }
  const fill = () => {
    while (line.length < 2) {
      const free = lines.map((_, i) => i).filter((i) => !done.includes(i) && !line.includes(i));
      const next = free.find((i) => found.has(i)) ?? free.find((i) => telling(lines[i]).length > 0) ?? free[0];
      if (next === undefined) return;
      line.push(next);
    }
  };
  fill();
  while (done.length < room && found.size > 1) {
    const lands = line.find((i) => found.has(i)) ?? ([...found][0] as number);
    done.push(lands);
    found.delete(lands);
    if (line.includes(lands)) line.splice(line.indexOf(lands), 1);
    fill();
  }
  return { in: done, line };
}
/** A line too long for its row even in small letters ends where a part of what it says does, never in dots. */
const rowWords = (say: string): string => {
  if (say.length <= 76) return say;
  const at = Math.max(...[...say.slice(0, 76).matchAll(/[,;:(]|\s(?:and|with|so|that|which|then|or)\s/g)].map((m) => m.index), -1);
  return (at > 23 ? say.slice(0, at) : say.slice(0, say.lastIndexOf(' ', 76)).replace(/(\s(a|an|the|of|to|for|in|on|by|and|or|with|your|about))+$/i, '')).trim();
};

/** One row. Its words are 17 points, or as much smaller as they need to be whole, measured in the bold they have while it is being made. */
function BoardRow({ row, at }: { row: Row; at: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontWeight = '600';
    for (const size of ['', 'is-two', 'is-small']) {
      el.className = cx('fl-say', size);
      if (el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= (el.parentElement as HTMLElement).clientHeight + 1) break;
    }
    el.style.fontWeight = '';
  }, [row.say]);
  return (
    <li className={cx('fl-row', at <= 0 ? 'is-in' : at === 1 ? 'is-now' : 'is-next')} style={{ ['--at' as string]: at } as React.CSSProperties}>
      <span className="fl-mark" aria-hidden="true">
        <svg viewBox="0 0 20 20" width="20" height="20">
          <path d="M4 10.6l4.2 4.2L16.2 6" pathLength={1} />
        </svg>
        <i />
      </span>
      <span ref={ref} className="fl-say">
        {rowWords(row.say)}
      </span>
    </li>
  );
}

/** From the last question to the wait (30 December 2026). The phone with their app on it was gone in one picture, and the wait stood empty for a fifth of
 *  a second, or half of one on a slow phone, until the same app had loaded again. So the question lies over the wait: its tray goes at once and the sheet
 *  is there under it; the phone stays until their app stands behind it, 1.2 seconds at the most. Plain fades. */
function Gives({ done }: { done: () => void }) {
  const me = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const scr = me.current?.parentElement;
    const all = scr?.querySelector<HTMLElement>(':scope > .aq');
    if (!scr || !all) return done();
    all.inert = true;
    all.ariaHidden = 'true';
    // It keeps Everything's own colours: the wait's, which it stands in now, turned its answers white in the dark.
    const ours = getComputedStyle(appEl());
    ['--ink', '--ink2', '--card', '--card2', '--line', '--paper'].forEach((v) => all.style.setProperty(v, ours.getPropertyValue(v)));
    const fade = (e: Element): Promise<unknown> => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).finished;
    const sheet = scr.querySelector('.un-sheet');
    const tray = all.querySelector('.aq-tray');
    let t = 0;
    if (!sheet || !tray) void fade(all).then(done, () => undefined);
    else {
      const down = all.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top;
      all.querySelectorAll<HTMLElement>('.aq-back, .aq-stage').forEach((e) => (e.style.clipPath = `inset(0 0 ${down - all.getBoundingClientRect().bottom + e.getBoundingClientRect().bottom}px 0)`));
      [tray, all.querySelector('.aq-top')].forEach((e) => e && void fade(e).catch(() => undefined));
      const from = Date.now();
      const look = () => {
        const pages = [...scr.querySelectorAll('.un-win .un-page')];
        const there = pages.length ? pages.some((e) => +getComputedStyle(e).opacity > 0.98) : !!scr.querySelector('.un-win > .un-done > *');
        if ((there && Date.now() - from >= 300) || Date.now() - from > 1200) void fade(all).then(done, () => undefined);
        else t = window.setTimeout(look, 50);
      };
      look();
    }
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <i ref={me} hidden />;
}

/** Words that change in place: the old go up and out, the new come in from under them. */
function Swap({ text, className }: { text: string; className: string }) {
  const [s, setS] = useState({ now: text, old: '' });
  if (s.now !== text) setS({ now: text, old: s.now });
  return (
    <span className={cx('fl-swap', className)}>
      <span key={text} className={s.old ? 'is-new' : undefined} onAnimationEnd={() => setS({ now: text, old: '' })}>
        {text}
      </span>
      {s.old && (
        <span key={'was ' + s.old} className="is-old" aria-hidden="true">
          {s.old}
        </span>
      )}
    </span>
  );
}

let buzzed = 0; // the last thing that landed with a buzz: never two within 600 ms
function Board({ rows, done, of, acc, light }: OnBoard & { acc: string; light: boolean }) {
  // Up to three at once move up together. Four or more (the phone was locked meanwhile) are simply there: nothing is played again.
  const [s, setS] = useState({ done, cut: true });
  if (s.done !== done) setS({ done, cut: done < s.done || done - s.done > 3 });
  const was = useRef(done);
  useEffect(() => {
    const from = was.current;
    was.current = done;
    if (done <= from) return;
    const t = window.setTimeout(() => {
      if (Date.now() - buzzed < 600) return;
      buzzed = Date.now();
      void haptic(rows.slice(from, done).some((r) => r.own) ? 'light' : 'tick');
    }, 320);
    return () => window.clearTimeout(t);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={cx('fl-board', light && 'is-light', of > 0 && 'has-count', s.cut && 'is-cut')} data-bleed style={{ ['--dot' as string]: contrast(acc, light ? '#ffffff' : '#000000') >= 3 ? acc : 'currentColor' } as React.CSSProperties}>
      <ul>
        {rows.map((r, i) => {
          const at = i - done + 1; // 0 is the top row, 1 the middle, 2 the bottom
          return at > -4 && at < 6 && !r.off ? <BoardRow key={r.say} row={r} at={at} /> : null;
        })}
      </ul>
      {of > 0 && done < rows.length && (
        <span className="fl-count num">
          <Swap className="fl-n" text={String(done + 1)} /> of {of}
        </span>
      )}
    </div>
  );
}

/** What the reveal starts from (Reveal in ToolHost.tsx): their answers that are in the app, the wait's colours, and where the phone and
 *  the ball were on the screen, or nothing when no wait was to be seen. Kept in memory alone and only until it is taken, so a page that
 *  is loaded again opens the app and plays nothing twice. */
export type Handed = { id: string; lines: string[]; bg: string; ink: string; acc: string; from: { phone: { x: number; y: number; w: number }; cut: number; fade: boolean; ball: BallAt | null } | null };
let handed: Handed | null = null;
export const takeReveal = (id: string): Handed | null => (handed?.id === id ? handed : null);
export const dropReveal = (): void => void (handed = null);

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

/** The app's name on one of the cards where its font, or the name itself, is picked: always the whole of it. And the words on a button
 *  with little room (`as`), on one line. */
function InFont({ as = '', style, children }: { as?: string; style?: CSSProperties; children: string }) {
  return (
    <span className={as || 'jn-font-aa'} ref={useWhole(children, !as)} style={style}>
      {children}
    </span>
  );
}

/** `quiet`: they typed the wish on the page that says Julian does not see it (Make.tsx), so for someone helping test it
 *  everything is kept but its words (22 December 2026). `k` names this build in the address, and `from` is the same one as it
 *  was when the phone was switched off, to go on from (lib/hold.ts). */
// What the first step is told beside the wish: in the App Store version, the most questions it may write.
const ASK: Record<string, unknown> = STORE ? { most: MOST_QS } : {};
/** The ready-made apps nearest to a wish, for the questions: our server then tells the AI what those already do, and not all thirty-two (make/trim.ts, nearAsk). */
const nearTo = (wish: string): string[] => matchSent(wish.split('\n')[0]).ids.slice(0, 2);
/** A question nobody else may answer for them, whoever is waiting: about their age, their body or their safety. */
const THEIRS = /\b(age|old are|born|birth|weigh|weight|height|bmi|calorie|calories|kcal|diet|fasting|allerg\w*|intoleran\w*|medic\w*|pills?|doses?|dosage|tablets?|insulin|glucose|blood|pressure|pregnan\w*|period|cycle|symptoms?|pain|injur\w*|condition|disease|illness|diabet\w*|asthma|epilep\w*|heart|doctor|emergency|safety|safe|alcohol|drink|drinks|units)\b/i;
const theirsToSay = (q: Q): boolean => THEIRS.test([q.ask, ...q.opts.map((o) => o.l)].join(' '));
/** What the design is told beside that: how their last apps open, so that this one opens another way (make/calm.ts). */
const LOOKED = (wish: string): Record<string, unknown> => ({ near: nearTo(wish), lately: shapesOf(getTools().map((t) => t.id)) });
export function Journey({ wish, quiet = false, k = '', from = null, onBack, onFail }: { wish: string; quiet?: boolean; k?: string; from?: HeldBuild | null; onBack: () => void; onFail: (why: string) => void }) {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const said = quiet ? '' : wish; // the wish, as it is kept
  const ask = useRef<Run>(asItWas(from?.ask));
  const same = !!from && sameWay(from);
  const design = useRef<Run>(asItWas(same ? from?.design : undefined));
  const code = useRef<Run>(asItWas(same ? from?.code : undefined));
  const [look, setLook] = useState<Look | string | null>(from ? from.look : null);
  const [ans, setAns] = useState<Record<string, Answer>>(from ? from.ans : {});
  const [at, setAt] = useState(from ? from.n : 0); // 0 is the look, then the questions in order
  const [typing, setTyping] = useState<'' | 'look' | 'q' | 'name'>('');
  const [worry, setWorry] = useState<{ at: 'look' | 'q'; said: string; over?: boolean } | null>(null); // typed here, and about hurting themselves; `over`: read, and back at the box
  const [thumb, setThumb] = useState('');
  const [openSub, setOpenSub] = useState<string | null>(null); // a broad option whose narrower choices are showing
  const [brought, setBrought] = useState<Brought[]>(from ? from.brought : []); // rows pasted in while the app is written
  const [impOpen, setImpOpen] = useState(false);
  const [ask18, setAsk18] = useState(false); // asking whether they are 18 or over, for an app kept for adults
  const [impDone, setImpDone] = useState(!!from?.impDone); // the step for bringing things in, or typing their first few, is over
  const [firstOpen, setFirstOpen] = useState(false);
  const [firstAdded, setFirstAdded] = useState(0); // added since the sheet opened, for its line of thanks
  // Picked while the app is written, laid over it when it opens (null: the app's own; undefined: not asked yet).
  const [fontPick, setFont] = useState<AppFont | null | undefined>(from ? (from.font ? fontById(from.font) || null : (from.font as null | undefined)) : undefined);
  const [accent, setAccent] = useState<string | null | undefined>(from ? from.accent : undefined);
  const [named, setNamed] = useState<string | undefined>(from ? from.named : undefined);
  const [secs, setSecs] = useState(0);
  const [tell, setTell] = useState<'yes' | 'ask' | 'no'>('no'); // whether the phone may say when it is ready (iPhone app)
  useEffect(() => void (NATIVE && mayTell().then(setTell)), []);
  const [lost, setLost] = useState(''); // why the server could not be used, when the shelf is offered beside it
  const agreed = useRef(0); // when they had said yes to the AI: a slow answer is counted from then
  const stop = useRef(new AbortController());
  const polish = useRef<{ state: 'idle' | 'run' | 'done'; t0: number; html: string; found: string[]; left: string[]; adult?: boolean }>({ state: 'idle', t0: 0, html: '', found: [], left: [] });
  const t0 = useRef(Date.now() - (from?.secs || 0) * 1000);
  const tid = useRef(from?.id || uid()); // what it will be saved under: the same however often the phone is switched off
  const thumbAt = useRef(0);
  const ended = useRef(false);
  const madeIt = useRef(false); // an app came of it
  const noApp = useRef<{ why: string; at: string } | null>(null); // the last thing that stopped it, until it is tried again
  // For people helping test it (lib/keep.ts): the wish once the AI has taken it on, and where they were if they leave.
  const keptWish = useRef(!!from?.told);
  const where = useRef('reading');
  // A ready-made app this one starts from (lib/models.ts): loading, ready, or not to be had (then it is written as usual).
  // With "Make a different one" (HaveIt.tsx) there is none on purpose: they were shown it, and want one made for them.
  const model = useRef<{ id: ModelId | ''; state: 'idle' | 'loading' | 'ready' | 'none'; html: string }>({ id: '', state: PAYS && ownVersion(wish) ? 'none' : 'idle', html: '' });
  // Its parts, when they asked for the kind in general (0.49, Julian, 16 December): "a flashcards app" starts plain and the
  // first question asks what else goes in, from what the ready-made one already has. A wish that names the app it is
  // modelled on ("make me a Quizlet") gets everything, so is not asked.
  const featQ = useRef<Q | null>(from?.feat || null);
  const whichSeen = useRef(false); // "Which one?" shown, tracked once
  // An app made from a description (DESIGN in config.ts): since when everything has been answered, and whether there was still enough of
  // the wait to come then for a game.
  const waited = useRef({ from: 0, game: false });
  const far = useRef(new Percent());
  // ?feel=wait and ?feel=reveal (order H): which lines have come, the board as it stood when the last parts were put right, since when the
  // wait has been on the screen, where its ball is, and that the app is ready and the wait is closing.
  const came = useRef<Come & { of: string; chars: number; board: OnBoard | null }>({ of: '', chars: 0, in: [], line: [], board: null });
  const since = useRef(0);
  const ballAt = useRef<(() => BallAt) | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const asking = useRef<ReactElement | null>(null);
  const [gaveWay, setGaveWay] = useState(false);
  const [over, setOver] = useState(false);
  const overT = useRef(0);
  useEffect(() => () => window.clearTimeout(overT.current), []);

  const lookObj = look && typeof look !== 'string' ? look : null;
  const font = fontPick === undefined ? undefined : fontPick || fontById(themeFont(lookObj)); // a theme comes with a font of its own
  const [leaving, setLeaving] = useState(false); // asked whether to stop: only once something of theirs would go
  const leave = () => (look === null ? onBack() : setLeaving(true));
  // The drawings on the choices are in the colour of the look they picked, as far towards the ink as it takes to be seen (Julian's pick, 23 December 2026).
  const drawnIn = lookObj ? readable(accent || lookObj.acc, document.documentElement.dataset.dark === '1' ? '#000000' : '#ffffff', 3) : undefined;
  const askIn = ask.current.state === 'done'; // as this redraw has it, and `brief` with it
  const brief = readBrief(ask.current.text, askIn);
  // After the parts question, at most two of the AI's own questions (16 December: a golf scorecard got the parts question,
  // then four more, one of them the parts again in other words). The first two, so a question never changes under them.
  // What this kind of thing is asked (lib/kinds.ts): known from the first line the AI sends, before any question.
  const st = brief.name ? stepsFor(brief, wish) : null;
  // An app made from a description is asked for once, so all of the AI's questions come before it and every answer goes in. One of our own
  // apps is opened there as it is, because no AI adds to a page: so it is asked only which of its parts it should have.
  const asks: Q[] = DESIGN !== 'plan' ? brief.qs : brief.model && model.current.state !== 'none' ? [] : brief.qs.map((x) => ({ ...x, when: 'design' }));
  const wanted: Q[] = [...(featQ.current ? [featQ.current] : []), ...keepQs(asks.filter((q) => q.when === 'design'), st ? st.lookQs : 0).slice(0, featQ.current ? 2 : undefined), ...asks.filter((q) => q.when === 'build')];
  // Our own two (which parts, where they found us) count towards the most as well, in the App Store version (MOST_QS in lib/make.ts).
  const qs: Q[] = [...(STORE ? wanted.slice(0, MOST_QS - (PAYS && foundAsk() ? 1 : 0)) : wanted), ...(PAYS && foundAsk() ? [FOUND_Q] : [])];
  const firstBuild = 1 + qs.filter((q) => q.when === 'design').length;
  const q: Q | undefined = at > 0 ? qs[at - 1] : undefined;
  const allDesign = ask.current.state === 'done' && qs.filter((x) => x.when === 'design').every((x) => ans[x.id]);
  const allDone = ask.current.state === 'done' && look !== null && qs.every((x) => ans[x.id]);
  where.current = brief.which && ask.current.state === 'done' ? 'which' : look === null ? (brief.looks.length ? 'look' : 'reading') : at <= qs.length ? `question ${at} of ${qs.length}` : font === undefined && brief.looks.length ? 'font' : accent === undefined && lookObj ? 'colour' : named === undefined ? 'name' : (brief.imp || brief.first) && !impDone ? (brief.first ? 'first things' : 'bring in') : 'waiting';

  /** The code step as it is asked for, but for the design: the same words from here and from our server (handOn). */
  const codeBody = (a: Record<string, Answer>) => ({ app: appLine(brief), look: lookLine(look), answers: answersText(brief, a), setup: setupText(brief), must: mustText(brief), imp: impText(brief), named: brief.named || undefined });
  const cols = (brief.imp || brief.first)?.fields || []; // what they may bring in, for the app that has to have room for it
  const run = (which: 'ask' | 'design' | 'code' | 'edit' | 'plan', r: Run, body: Record<string, unknown>) => {
    // One of our own kinds and nothing else in their words: what the first step would say is on the phone (lib/ours.ts). Nothing is sent.
    const plain = OURS && which === 'ask' && model.current.state !== 'none' && !Object.keys(body).some((k) => k === 'pick') ? oursFor(wish) : null;
    if (plain) {
      Object.assign(r, { state: 'done', text: oursAsBrief(plain), tries: 1, t0: Date.now(), again: false, cut: false, sent: undefined });
      track('app_journey', { step: 'ours', model: plain });
      return tick();
    }
    r.state = 'run';
    r.text = '';
    r.tries += 1;
    r.t0 = Date.now();
    r.sent = { kind: which, body };
    r.cut = false; // kept from before the phone was switched off, it said "Waiting for your connection" to the end of the build
    // The first step again: its questions may be others, so they are gone through again (one asked before keeps its answer).
    // Left where they were, one that had been passed was never answered and the screen waited for it for good.
    if (which === 'ask') setAt((n) => Math.min(n, 1));
    r.again = false;
    const heard = (t: string, again: boolean) => {
      if (again && !r.again) r.t0 = Date.now(); // the second try has a clock of its own
      r.again = again;
      r.text = t;
    };
    void (DESIGN === 'plan' && which === 'plan' ? writePlan({ wish, ...body }, cols, heard, stop.current.signal) : send({ kind: which, wish, ...(which === 'ask' ? { near: nearTo(wish) } : which === 'design' ? LOOKED(wish) : {}), ...body }, (t) => void (r.text = t), stop.current.signal)).then((res) => {
      if (ended.current) return;
      if (!res.ok && res.why === 'network' && r.tries < 3 && (DESIGN === 'plan' || which !== 'edit')) return goOn(which, r, body);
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
  const goOn = (which: 'ask' | 'design' | 'code' | 'edit' | 'plan', r: Run, body: Record<string, unknown>) => {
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
  const busy = !ended.current && !lineDown() && ([ask.current, design.current, code.current].some((r) => r.state === 'run' && !r.cut) || polish.current.state === 'run');
  useEffect(() => {
    if (!busy) return;
    keepAwake(true, 'build');
    return () => keepAwake(false, 'build');
  }, [busy]);

  // The first step starts as the screen opens. A clock redraws the screen from what has arrived.
  useEffect(() => {
    ended.current = false;
    stop.current = new AbortController();
    const done = makingHere();
    if (from) {
      // The same app, at the same step (22 December 2026, row 10.2): what is here is not asked for again, and what was under way is
      // picked up. Words of theirs that this screen shows are hidden from a recording again (track.ts).
      hideWords(...Object.values(ans).map((a) => a.own), typeof look === 'string' ? look : '', named && ![brief.name, ...brief.alt].includes(named) ? named : '');
      passIn({ kind: 'ask', wish }, () => undefined)(ask.current.text);
      track('app_make', { stage: 'back', kind: 'journey' });
      // Only of a step that really is under way, and never before the yes to the AI (22 December 2026): it stood above the question itself,
      // and over an app whose making had just been said to have stopped.
      if (aiAgreed() && [ask.current, design.current, code.current].some((r) => r.state === 'run' && r.sent)) toast(`${named || brief.name || 'Your app'} is still being made`);
      for (const r of [ask.current, design.current, code.current]) {
        const { state, sent, tries, t0: began } = r;
        if (state !== 'run' || !sent) continue;
        r.tries = Math.max(0, tries - 1); // the same try, not another
        run(sent.kind, r, sent.body);
        r.t0 = began;
      }
      if (ask.current.state === 'idle') run('ask', ask.current, ASK);
    } else {
      track('app_make', { stage: 'start', kind: 'journey' });
      // The share who finish building reads builder_start and builder_done (Sunday review, 20 Dec: they had not fired since
      // 11 Dec, because only the older tap builder sent them). The journey sends both too.
      track('builder_start', { mode: 'journey' });
      run('ask', ask.current, ASK);
    }
    const clock = window.setInterval(() => {
      setSecs(Math.round((Date.now() - t0.current) / 1000));
      tick();
    }, 400);
    return () => {
      if (!madeIt.current) {
        const at = noApp.current?.at || where.current;
        const why = noApp.current?.why || (at === 'which' ? 'which' : at === 'waiting' ? 'left_wait' : 'left_questions');
        if (!(STORE && why === 'consent')) track('wish_end', { why, at: at.replace(/^question .*/, 'questions') });
      }
      if (!ended.current && keptWish.current) keep('stop', { words: said, data: { at: where.current, secs: Math.round((Date.now() - t0.current) / 1000) } });
      ended.current = true;
      window.clearInterval(clock);
      stop.current.abort();
      leaveBuild();
      done();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Everything they have answered and everything that has come back, kept on this phone as it happens: a phone that is switched off
  // in the middle opens on it again (lib/hold.ts). It goes when the app is saved or this screen is left.
  const steps = [ask.current, design.current, code.current];
  const gaveOn = useRef<HandedOn | null>(from?.handed || null);
  const backing = useRef(false); // asking whether our server went on without us: nothing new begins until it has said
  const holdNow = () => {
    const [a, d, c] = steps.map((r): HeldStep => ({ ...r, text: r.state === 'done' || r.why === 'unopened' ? r.text : '', sent: r.state === 'run' ? r.sent : undefined }));
    // Stopped for a reason that passes: whatever had not come is simply still to do, and nothing of it is under way.
    if (ended.current) for (const s of [a, d, c]) if (s.state !== 'done') Object.assign(s, { text: '', state: 'idle', why: '', tries: 0, sent: undefined });
    holdBuild({ id: tid.current, k, wish, quiet, secs: Math.round((Date.now() - t0.current) / 1000), told: keptWish.current, ask: a, design: d, code: c, look, ans, n: at, brought, impDone, font: font ? font.id : font, accent, named, feat: featQ.current, handed: gaveOn.current });
  };
  useEffect(() => {
    if (!ended.current) holdNow();
  }, [...steps.flatMap((r) => [r, r.state, r.tries]), look, ans, at, brought, impDone, font, accent, named, featQ.current, keptWish.current]); // eslint-disable-line react-hooks/exhaustive-deps

  // Put away in the middle: our server goes on with the steps that are left (26 December 2026, handOn in lib/hold.ts). A question they had
  // not come to is answered "You choose" after a minute; one about their body or their safety never is, and the app waits for them there.
  const canLeave = (): boolean => {
    const [d, c] = [design.current, code.current];
    if (ended.current || gaveOn.current || backing.current || DESIGN === 'plan' || ask.current.state !== 'done' || look === null || !d.sent || d.model || brief.model || brief.no || brief.which || !aiAgreed()) return false;
    return ['run', 'done'].includes(d.state) && ['idle', 'run'].includes(c.state) && !(brief.adult && getSettings().age !== 'adult');
  };
  const away = () => {
    if (!canLeave()) return;
    const [d, c] = [design.current, code.current];
    const open = qs.filter((x) => x.when === 'design' && !ans[x.id]);
    const filled = { ...ans, ...Object.fromEntries(open.map((x): [string, Answer] => [x.id, { picks: [], own: '', auto: true, none: true }])) };
    const asked: Record<string, unknown>[] = [{ kind: 'design', wish, ...LOOKED(wish), ...d.sent!.body }];
    if (c.state === 'run' || !open.some(theirsToSay)) asked.push({ kind: 'code', wish, ...codeBody(filled) });
    const id = handOn(asked, wholeOf, c.state === 'idle' && (open.length || at < firstBuild) ? 60 : 0);
    if (!id) return;
    gaveOn.current = asked.length > 1 ? { id, ans: filled, at: Math.max(at, firstBuild) } : { id, ans, at };
    if (asked.length > 1) ringWhenReady(id, named || brief.name || 'Your app');
    holdNow();
  };
  const back = () => {
    const was = gaveOn.current;
    if (!was || backing.current || ended.current) return;
    backing.current = true;
    hushBell();
    void takeBack(was.id, stop.current.signal).then((begun) => {
      backing.current = false;
      if (ended.current) return;
      gaveOn.current = null;
      if (begun) {
        // Its code is being written from these answers, so these they are.
        setAns(was.ans);
        setAt((n) => Math.max(n, was.at));
      }
      tick();
    });
  };
  const turns = useRef({ away, back });
  turns.current = { away, back };
  useEffect(() => {
    const turned = () => (document.hidden ? turns.current.away() : turns.current.back());
    if (!document.hidden) turns.current.back(); // opened on it again
    document.addEventListener('visibilitychange', turned);
    return () => document.removeEventListener('visibilitychange', turned);
  }, []);

  // Each redraw: start whatever can now start, and finish when everything is in.
  useEffect(() => {
    const a = ask.current;
    const d = design.current;
    const c = code.current;
    if (ended.current) return;
    // The whole first step came in between this redraw and now: what is in it, the next redraw knows, and it is on its way. Without
    // this it looked as if it had come with no looks at all, and one was chosen for them (22 December 2026: on a slow phone, when the
    // step is picked up in one piece; tests/survive.py `atonce`).
    if (a.state === 'done' && !askIn) return;
    if (brief.no) return fail(brief.no, 'ask');
    if (a.state === 'fail') return fail(a.why, 'ask');
    // Gone on with, or begun again: their look is here already, and what the first step says of the app is still on its way. A drawing
    // begun now would know neither its name nor that one of our own apps is meant, and would be paid for twice (the same review).
    if (look !== null && a.state === 'run' && !brief.name) return;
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
    if (look !== null && accent === undefined) setAccent(null); // the look's own: nobody is asked for a colour (lib/kinds.ts)
    // A kind of app made by hand already (flashcards, a habit tracker): loaded as soon as the first step says so.
    const m = model.current;
    if (brief.model && m.state === 'idle') {
      m.id = brief.model;
      m.state = 'loading';
      void (modelIsOff(brief.model) ? Promise.resolve('') : loadModel(brief.model)).then((html) => {
        if (ended.current) return;
        m.html = html = forGrown(html, m.id || '', wish);
        m.state = html ? 'ready' : 'none';
        // Ours, and it could not be had: it is written for them after all, so the AI asks its questions first.
        if (!html && OURS && ask.current.text === oursAsBrief(m.id as ModelId)) return run('ask', ask.current, ASK);
        const parts = html && !offOf(html).includes('kids') ? askable(m.id, featuresOf(html)) : []; // only real extras (lib/extras.ts), and between grown-ups none: pocket money and checking are for children
        // The parts they asked for in their own words are in, and never asked about or shown as picked for them (26 December 2026). One left
        // over is not worth a screen: it is in as well (lib/extras.ts).
        const given = askedParts(wish, parts, m.id || '');
        const left = parts.filter((f) => !given.includes(f.label));
        if (left.length > 1 && !featQ.current && !leaderNamed(html, wish) && (where.current === 'look' || where.current === 'reading')) {
          featQ.current = {
            id: 'feat',
            when: 'design',
            ask: 'Want any extras?',
            pick: 'many',
            opts: left.map((f) => ({ i: f.icon, l: f.label, eg: f.say, sub: [] })),
            hint: '',
            none: 'No thanks',
            given,
          };
          track('app_journey', { step: 'parts', model: m.id, n: parts.length });
        }
        tick();
      });
    }
    if (DESIGN === 'plan') return planNow();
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
    if (d.state === 'done' && allDesign && at >= firstBuild && c.state === 'idle' && !backing.current) {
      const { named: _, ...plan } = codeBody(ans);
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
      } else run('code', c, { ...codeBody(ans), html: designOf(d.text).html });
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
    if (c.state === 'done' && !leaving && allDone && at > qs.length && (!(brief.imp || brief.first) || impDone) && !impOpen && !firstOpen && (font !== undefined || !brief.looks.length) && (accent !== undefined || !lookObj) && named !== undefined) {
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
      const picked = wantedParts(fq, ans);
      const plain = forGrown(parts.length ? withOff(made.html, leftOut(d.model || '', parts, picked).map((f) => f.id)) : made.html, d.model || '', wish);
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
        starting(tid.current); // an app that stops our whole page while it is looked at is not looked at again (lib/guard.ts)
        const sig = stop.current.signal;
        void (async () => {
          let play = ''; // a game that does not do what its choices said: what one edit would put right (23 December 2026)
          const reading = STORE ? Promise.resolve('') : checkApp(wish, dressed, sig, (fix) => (play = fix));
          const seen = STORE ? seeApp(wish, dressed, sig) : undefined;
          let again = '';
          // What it finds quotes the words on the screen and goes to the AI, so nothing of theirs is on the screen it sees:
          // their rows, what they typed into a set-up question and a name they typed are stand-ins (keep.ts).
          const rows = standInRows(brought);
          const setup = setupValues(brief, Object.fromEntries(Object.entries(ans).map(([k, a]) => [k, a.own ? { ...a, own: standIn(a.own) } : a])));
          const shape = typedName && named ? standIn(named) : named;
          const faults = d.model || from?.stuck ? [] : await lintApp(callIt(dressed, shape), setup, rows, font || null, accent || null);
          // And with 2,000 of their things in it, after the others so that it is timed alone (lib/many.ts).
          if (!d.model && !from?.stuck) faults.push(...(await manyApp(callIt(dressed, shape), cols, setup, font || null, accent || null)).filter((f) => !faults.some((x) => x.id === f.id)));
          pol.found = faults.map((f) => f.id);
          // One try at it, before how it looks. It may open as it is, so if the edit does not fit, or what comes of it is not passed, it does.
          let base = dressed;
          const told = seen ? await seen : (await reading, undefined);
          if (told && !told.no) play = told.play || '';
          if (play && !d.model) {
            const played = await fixLook(wish, dressed, play, sig, told?.pass);
            if (played.ok) {
              again = base = played.html;
              pol.html = callIt(played.html);
            }
          }
          if (faults.length) {
            const fixed = await fixLook(wish, base, shape ? renameApp(lintAsk(faults), shape, given) : lintAsk(faults), sig);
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
            let clear = await clearApp(wish, last, sig, again ? undefined : seen);
            if (ended.current) return;
            if (!clear.ok && base !== dressed && !sig.aborted) {
              clear = { ok: true, html: last }; // the game as it was first written, which was passed
              pol.html = '';
            }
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
            if (clear.html !== last) pol.html = d.model ? retitle(forGrown(parts.length ? withOff(clear.html, leftOut(d.model || '', parts, picked).map((f) => f.id)) : clear.html, d.model || '', wish), named || brief.name) : callIt(clear.html);
            pol.state = 'done';
            return tick();
          }
          const first = await reading;
          let no = first || (again ? await checkApp(wish, again, sig) : '');
          if (no && !first && base !== dressed) {
            no = ''; // the game as it was first written, which was read and is fine
            pol.html = '';
          }
          if (no === 'adult') pol.adult = true;
          else if (no) return fail(no, 'check');
          pol.state = 'done';
          tick();
        })().finally(() => checked(tid.current));
      }
      if (wrote && pol.state !== 'done') return;
      // Read as an app for adults, though the first step had not marked it: the same question as for one that was.
      if (pol.adult) {
        const age = getSettings().age;
        if (age === 'teen' || age === 'u13') return fail('adult', 'check');
        if (age !== 'adult') return void (ask18 || setAsk18(true));
      }
      const id = tid.current;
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
      madeIt.current = true;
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
        ...kindTold(d.model || (st ? st.sort : 'other')),
        extras: d.model ? (c.why === 'extras' ? 'ideas' : c.text ? 'edits' : 'none') : null,
      });
      saveAppHtml(id, html);
      saveAppSetup(id, setupValues(brief, ans));
      saveAppBrought(id, brought);
      saveAppFont(id, font ? font.id : '');
      saveAppAccent(id, accent || '');
      const filled = filledFor(wish, d.model || '');
      if (filled) write('d:' + id, filled);
      write('app-kind:' + id, d.model || (st ? st.sort : 'other')); // which kind it is, for counting who comes back (lib/brings.ts); never the wish
      if (STORE) saveLeft(id, [brief.left, design.current.left, code.current.left]);
      // The reveal (orders C4, behind the plans switch): up to three of their own answers, shown as already inside it.
      if (PAYS && payOn() && !un) write('app-reveal:' + id, qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id).flatMap((x) => ans[x.id]?.picks || []).slice(0, 3));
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
      leaveBuild(); // it is saved: what was kept to go on from goes, here and on our server
      if (un) return whenDone(() => un?.openIt(id, html, () => go('t/' + id, { fresh: '1' }, true)));
      if (REVEAL) return showIt(id, theirsIn(!d.model || (made.html !== d.text && c.why !== 'extras')));
      sfx('win');
      confetti();
      go('t/' + id, { fresh: '1' }, true);
    }
  });

  /**
   * The other way to make an app (DESIGN in config.ts, lib/plans.ts; 22 December 2026, rows 7.4 and 7.5 of tests/launch.md): the AI is
   * asked once, for a description, and our own code draws it. Everything up to the last question is the same as above. What they pick
   * after that is put into the description here, with no AI. It ends as above too: change the end of both together.
   */
  function planNow() {
    const d = design.current;
    const c = code.current;
    const m = model.current;
    const pol = polish.current;
    if (look === null || (brief.model && m.state === 'loading')) return;
    if (d.state === 'idle') {
      d.state = 'done'; // no look is drawn on its own
      d.t0 = Date.now();
      if (brief.model && m.state === 'ready' && m.id) {
        d.text = themeModel(m.html, lookObj); // one of our own apps, in the look they picked
        d.model = m.id;
        track('app_journey', { step: 'model', model: m.id });
      }
    }
    if (allDesign && at >= firstBuild && c.state === 'idle') {
      const near = matchSent(wish);
      const body = d.model ? null : planBody(brief, look, ans, brief.model || (near.sure ? near.ids[0] : ''), st ? st.sort : 'other');
      if (body) run('plan', c, body);
      else {
        c.state = 'done';
        c.t0 = Date.now();
      }
      keep('journey', { words: said, data: { app: appLine(brief), look: lookLine(look), answers: body ? body.answers : '', must: mustText(brief), imp: impText(brief), design: 'plan', model: d.model || null, secs: Math.round((Date.now() - t0.current) / 1000) } });
    }
    if (c.state === 'fail' && !d.model) {
      // Two answers that could not be opened: one of our own apps, when there is one for this. Else the screen that says so, with everything
      // they answered kept.
      const own = c.why === 'ai' && m.state === 'idle' ? matchSent(wish) : null;
      if (own?.sure && !modelIsOff(own.ids[0]) && !kept(own.ids[0])) {
        m.id = own.ids[0];
        m.state = 'loading';
        c.state = 'run';
        void loadModel(own.ids[0]).then((html) => {
          if (ended.current) return;
          m.state = html ? 'ready' : 'none';
          c.state = html ? 'done' : 'fail';
          if (html) {
            d.text = themeModel(html, lookObj);
            d.model = own.ids[0];
            track('app_journey', { step: 'model', model: own.ids[0], after: 'plan' });
          }
          tick();
        });
        return;
      }
      if (!WHY[c.why] && !passes(c.why)) return fail(c.why, 'plan'); // turned down, blocked: the screens that say so are not this one's
    }
    // Read before it opens (22 December 2026), from the moment it is there, while they pick a name and a colour. It goes with the AI's
    // own name for it: one they typed stays on this phone.
    if (c.state === 'done' && !d.model && pol.state === 'idle') {
      pol.state = 'run';
      pol.t0 = Date.now();
      const text = c.text;
      const sig = stop.current.signal;
      void (STORE ? clearPlan(wish, text, sig) : checkApp(wish, text, sig).then((no) => (no ? { ok: false as const, why: no } : { ok: true as const, text }))).then((r) => {
        if (ended.current) return;
        if (!r.ok && !(!STORE && r.why === 'adult')) {
          if (!['ai', 'unread', 'network', 'busy'].includes(r.why)) return fail(r.why, 'check');
          // Worth another try, with everything they answered kept: made again, or only read again when nobody could read it.
          c.state = 'fail';
          c.why = r.why === 'ai' ? 'ai' : 'unopened';
          polish.current = { state: 'idle', t0: 0, html: '', found: [], left: [] };
          track('app_make', { stage: 'fail', kind: 'journey', at: 'check', why: r.why });
          return tick();
        }
        pol.adult = !r.ok;
        pol.html = r.ok ? r.text : text;
        pol.state = 'done';
        tick();
      });
    }
    // It opens only when they are done answering, and the wait has been there long enough to be read.
    const answered = allDone && at > qs.length && (!(brief.imp || brief.first) || impDone) && !impOpen && !firstOpen && (font !== undefined || !brief.looks.length) && (accent !== undefined || !lookObj) && named !== undefined;
    if (!answered) waited.current.from = 0; // it is noted as the wait is drawn, below
    if (!answered || !waited.current.from || c.state !== 'done' || (!d.model && (pol.state !== 'done' || Date.now() - waited.current.from < READ_IT))) return;
    // Read as an app for adults, though the first step had not marked it: the same question as for one that was.
    if (pol.adult) {
      const age = getSettings().age;
      if (age === 'teen' || age === 'u13') return fail('adult', 'check');
      if (age !== 'adult') return void (ask18 || setAsk18(true));
    }
    const fq = featQ.current;
    const parts = d.model && fq ? featuresOf(d.text) : [];
    const page = d.model ? retitle(forGrown(parts.length ? withOff(d.text, leftOut(d.model || '', parts, wantedParts(fq, ans)).map((f) => f.id)) : d.text, d.model || '', wish), named || brief.name) : '';
    const text = d.model ? '' : withPicks(pol.html);
    const html = d.model ? page : drawn(text);
    const given = (d.model ? '' : planName(pol.html)) || brief.name || 'My app';
    const typedName = !!named && ![brief.name || 'My app', ...brief.alt].includes(named);
    const id = tid.current;
    const tool = checkTool({
      v: 1,
      id,
      def: 'app',
      name: named || given,
      look: { hue: nearestHue(lookObj ? [accent || lookObj.acc, lookObj.acc2] : conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: Math.floor(Math.random() * 8) },
      made: Date.now(),
      a: {},
      o: typedName && named ? { given, named } : { given: named || given },
      cfg: { kind: 'app', wish: wish.slice(0, 1500) },
    });
    if (!tool.ok || !html) {
      c.state = 'fail';
      c.why = 'ai';
      return tick();
    }
    ended.current = true;
    const own = Object.values(ans).filter((x) => x.own).length;
    const left = Object.values(ans).filter((x) => x.auto).length;
    const secs = Math.round((Date.now() - t0.current) / 1000);
    const rows = brought.reduce((n, x) => n + x.rows.length, 0);
    madeIt.current = true;
    track('builder_done', { mode: 'journey', secs, asked: qs.length });
    track('app_make', { stage: 'done', kind: 'journey', design: 'plan', secs, chars: (text || html).length, asked: qs.length, own, left, brought: rows, model: d.model || null, ...kindTold(d.model || (st ? st.sort : 'other')), again: c.again ? 1 : 0 });
    const placed = d.model ? brought : rows ? placeRows(text, cols, brought) : [];
    if (d.model) saveAppHtml(id, page);
    else savePlan(id, text);
    saveAppBrought(id, placed || []);
    if (d.model) {
      saveAppFont(id, font ? font.id : '');
      saveAppAccent(id, accent || '');
      write('app-kind:' + id, d.model || (st ? st.sort : 'other')); // which kind it is, for counting who comes back (lib/brings.ts); never the wish
    }
    if (STORE) saveLeft(id, [brief.left, c.left]);
    if (PAYS && payOn() && !un) write('app-reveal:' + id, qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id).flatMap((x) => ans[x.id]?.picks || []).slice(0, 3));
    saveTool(tool.tool);
    keep('app', {
      tool: id,
      words: said,
      html: text || page,
      data: { name: tool.tool.name, font: font ? font.id : null, accent: accent || null, secs, asked: qs.length, own, left, first: brief.first ? rows : null, brought: brief.imp ? rows : null },
    });
    leaveBuild(); // it is saved: what was kept to go on from goes, here and on our server
    // Never quietly lost: the AI was asked for a place for them and gave none, twice.
    const none = () => placed || toast('This app has no list for what you put in, so that is not in it');
    if (un) return void (none(), whenDone(() => un?.openIt(id, html, () => go('t/' + id, { fresh: '1' }, true))));
    if (REVEAL) return void (none(), showIt(id, theirsIn(!d.model)));
    sfx('win');
    confetti();
    none();
    go('t/' + id, { fresh: '1' }, true);
  }

  /** Up to three of their own answers, for the reveal, and only what is in the app that opens. In one of our own apps that is the parts
   *  they switched on, and what was added for them when it went in (`all`): extras that did not fit, or were turned down, are not. */
  function theirsIn(all: boolean): string[] {
    const fq = featQ.current;
    return [...new Set(qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id && (all || x === fq)).flatMap((x) => ans[x.id]?.picks || []))].slice(0, 3);
  }
  /**
   * The end, with ?feel=reveal, from Balatro: the last part lands, nothing moves for a moment, the board shuts, and at 480 ms the new
   * app's own screen takes over from the very same picture (Reveal in ToolHost.tsx), so nobody sees one screen become another. The app
   * is saved before any of it: leaving in the middle loses nothing. When there was no wait to be seen, its screen simply opens.
   */
  function showIt(id: string, lines: string[]) {
    const acc = lookObj ? accent || lookObj.acc : '#ff5a3c';
    handed = { id, lines, bg: lookObj?.bg || '#fff1ec', ink: lookObj?.ink || '#1d1d1f', acc, from: null };
    const open = () => go('t/' + id, { fresh: '1' }, true);
    if (!since.current || Date.now() - since.current < 400 || document.hidden) return open();
    setOver(true);
    overT.current = window.setTimeout(() => {
      const phone = page.current?.querySelector('.jn-bigphone')?.getBoundingClientRect();
      const stage = page.current?.querySelector('.jn-stage')?.getBoundingClientRect();
      if (handed && phone && stage) {
        handed.from = { phone: { x: phone.left, y: phone.top, w: phone.width }, cut: stage.bottom, fade: !WAIT, ball: ballAt.current?.() || null };
        document.documentElement.dataset.rv = 'cut'; // the change of screens is not to be seen (feel.css)
      }
      open();
    }, 480);
  }
  /**
   * What the board shows now (?feel=wait). A line is in only when what it says has come:
   *   an app made from a description   its parts and screens by name, each once the next has begun
   *   one of our own apps              what it has already is in from the start; what is added for them, as the change brings it
   *   an app the AI writes             a line of the checklist, once its own words are in what has been written, and no more of them than
   *                                    there is writing for
   * The last line stays "being made" until the app has been checked and opens.
   */
  function onBoard(going: Row[], has: number): OnBoard {
    const c = code.current;
    const d = design.current;
    if (DESIGN === 'plan' && !d.model) {
      if (c.again && c.state === 'run' && came.current.board) return came.current.board; // the last parts are put right: what has landed stays
      const rows = planSteps(c.text + '"screens":').map((say) => ({ say })); // with the one that has begun
      if (!rows.length) rows.push({ say: 'Its look' }); // the first thing it writes
      return (came.current.board = { rows, done: rows.length - (over ? 0 : 1), of: 0 });
    }
    const key = going.map((r) => r.say).join('\n');
    // Another list, or the same one written afresh from its first letter (the line was lost for good): from the beginning.
    if (came.current.of !== key || c.text.length < came.current.chars) came.current = { of: key, chars: 0, in: going.slice(0, has).map((_, i) => i), line: [], board: null };
    came.current.chars = c.text.length;
    const n = going.length;
    const lines = going.map((r) => r.say.replace(/^(Adding: |Putting in )/, ''));
    const text = d.model ? added(c.text) : c.text;
    const now = comeIn(lines, came.current, text, d.model ? n : Math.floor(c.text.length / Math.max(2600, WRITES / n)));
    Object.assign(came.current, now);
    const row = (i: number): Row => going[i];
    const left = going.map((_, i) => i).filter((i) => !now.in.includes(i));
    const queue = [...now.line, ...left.filter((i) => !now.line.includes(i))];
    if (c.state !== 'done' || !left.length || (d.model && c.why === 'extras')) return { rows: [...now.in, ...queue].map(row), done: now.in.length, of: n };
    // All of it is here. What was found lands, all but one, and that one when the app opens. What was asked of a change is in it as a
    // whole; but a line of the checklist whose words are nowhere in the app is not ticked, only counted: it goes off the board.
    const seen = d.model ? queue : queue.filter((i) => isIn(lines[i], text.toLowerCase()));
    const last = seen.length ? (seen.includes(queue[0]) ? queue[0] : seen[0]) : -1;
    const never = left.filter((i) => !seen.includes(i));
    const rows = [...never.map((i) => ({ ...row(i), off: true })), ...now.in.map(row), ...seen.filter((i) => i !== last).map(row), ...(last < 0 ? [] : [row(last)])];
    return { rows, done: over || last < 0 ? n : n - 1, of: n };
  }
  /** Their description with what they have picked by now: the look, the colour, the font, the name. */
  function withPicks(text: string): string {
    return dressPlan(text, { look: brief.named ? null : lookObj, accent, font: font?.id, name: named });
  }
  // The app itself, as soon as it is there, in the corner and in the wait's phone: with what they picked, and what they typed in, in it.
  // Fixed when the app is built, so the hooks never change places.
  const planDoc =
    DESIGN === 'plan'
      ? useMemo(() => {
          const c = code.current;
          if (c.state !== 'done' || design.current.model || !c.text) return '';
          const text = withPicks(polish.current.html || c.text);
          const made = planMade(text);
          return made.ok ? peekDoc(made.html, {}, undefined, brought.length ? placeRows(text, cols, brought) : null, made.font, undefined, un ? un.PAGE : undefined) : '';
        }, [code.current.state, code.current.text, polish.current.html, named, accent, font, brought]) // eslint-disable-line react-hooks/exhaustive-deps
      : '';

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
    noApp.current = { why: why.startsWith('declined') || why === 'adult' ? 'refused' : why, at };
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
    if (passes(why) || (shelfOn() && LOST[why] && !(STORE && why === 'blocked'))) return void (holdNow(), setLost(why));
    onFail(why);
  }
  /** To the ready-made apps, their words with them. */
  function toShelf() {
    holdWish(wish);
    go('ready', undefined, true);
  }
  const shelfLink = shelfOn() ? (
    <Slab tone="flat" onClick={toShelf}>
      See apps that still open
    </Slab>
  ) : null;
  if (!agreed.current && aiAgreed()) {
    agreed.current = Date.now();
    t0.current = agreed.current - (from?.secs || 0) * 1000; // the clock starts at the yes, not while the question is read
  }
  // Nothing at all from the server for 8 seconds (the first look is usually in at three): it may still come.
  const slow = ask.current.state === 'run' && !ask.current.text && !!agreed.current && Date.now() - Math.max(agreed.current, ask.current.t0) > 8000;
  // Tried again from the step that failed, with everything they had answered.
  const again = () => {
    ended.current = false;
    noApp.current = null;
    stop.current = new AbortController();
    t0.current = Date.now();
    // What has come stays. Whatever else was under way was stopped together with the step that failed, so it is begun again too: a
    // drawing left as it was then was waited for for ever (22 December 2026, the review of 6ebbd88).
    if (design.current.state !== 'done') design.current = fresh();
    if (code.current.state !== 'done') code.current = fresh();
    polish.current = { state: 'idle', t0: 0, html: '', found: [], left: [] };
    if (ask.current.state !== 'done') {
      ask.current = fresh();
      run('ask', ask.current, ASK);
    }
    setLost('');
  };
  // By itself as well, when the reason was one that passes (row 10.1): from here, or the last step alone.
  const failed = code.current.state === 'fail' && !design.current.model ? code.current.why : '';
  const goOnFrom = () => {
    code.current.state = code.current.why === 'unopened' ? 'done' : 'idle'; // made already: only the reading is done again
    tick();
  };
  const spent = useAgain(lost || (failed === 'unopened' ? 'unread' : failed), () => (lost ? again() : goOnFrom()));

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
      if (PAYS && q.id === FOUND_Q.id) track('found_us', { from: a.none ? 'none' : a.own ? 'own' : FOUND_Q.opts.find((o) => o.l === a.picks[0])?.i || '' });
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
  // An app made from a description: a quarter of the way is the look and the questions, the rest is its one answer.
  const share = DESIGN === 'plan' ? planShare(c.text.length, !!c.again) : 0;
  // How far along it is (lib/percent.ts): never by the clock, never back, never at a standstill just before the end.
  const pct = far.current.at({
    done: c.state === 'done',
    checked: c.state === 'done' && polish.current.state === 'done',
    ...(DESIGN === 'plan' && !d.model
      ? { share: c.state === 'run' ? 25 + 70 * share : (brief.looks.length ? 4 : 0) + (qs.length ? (20 * Object.keys(ans).length) / qs.length : 0) }
      : d.model
        ? // How long a change will be is not known, so each part of it counts for a little less.
          { share: 30 + (c.state === 'run' ? 65 * (c.text.length / (c.text.length + 2500)) : 0) }
        : c.state === 'run'
          ? { code: c.text }
          : { design: (brief.looks.length ? 0.15 : 0) + 0.85 * (d.state === 'done' ? 1 : Math.min(0.95, d.text.length / 15000)) }),
  });
  const picking = !!brief.which && ask.current.state === 'done';
  const choosing = look === null && brief.looks.length > 0; // nothing of it is made before a look is picked
  const cut = lineDown() || [ask.current, d, c].some((r) => r.cut);
  const status = cut
    ? NO_SIGNAL
    : picking
    ? 'Which app did you mean?'
    : !brief.looks.length && look === null
      ? 'Reading what you asked for'
      : look === null
        ? DESIGN === 'plan'
          ? 'Pick a look to start with'
          : STORE
            ? 'Pick a look and it starts'
            : 'Pick a look and the build starts'
        : DESIGN === 'plan' && !d.model
        ? c.state === 'idle'
          ? 'Got its look. Now, what it does'
          : c.state === 'run'
            ? c.again
              ? 'Putting the last parts right'
              : 'Making your app'
            : c.state === 'done'
              ? polish.current.state === 'run'
                ? 'Made. Checking it before it opens'
                : 'Made. Finish these and it opens'
              : 'Stopped'
        : d.state !== 'done'
          ? 'Drawing your look'
          : c.state === 'idle'
            ? d.model
              ? 'It is ready. Now, what to add'
              : 'Look drawn. Now, what it does'
            : c.state === 'run'
              ? d.model
                ? 'Adding what you asked for'
                : STORE
                ? 'Making your app'
                : `Writing your app · ${c.text.split('\n').length.toLocaleString()} ${c.text.split('\n').length === 1 ? 'line' : 'lines'}`
              : c.state === 'done'
                ? polish.current.state === 'run'
                  ? 'Checking every detail before it opens'
                  : (brief.imp || brief.first) && !impDone && at > qs.length
                  ? BUILT + 'Finish here and it opens'
                  : BUILT + 'Finish these and it opens'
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
  // `as`: with ?wait= the page stands as it will under our strip, and says where on it a part is (PAGE in pieces/Uncover.tsx).
  const thumbEl = (as?: { head: string }) =>
    DESIGN === 'plan' && !d.model ? (
      planDoc ? <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={planDoc} /> : lookObj ? <LookPhone look={lookObj} name={appName} acc={appAcc} /> : null
    ) : thumb && !d.model ? (
      kitOf(thumb) ? (
        <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(themeModel(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, brief.named ? null : lookObj, true), {}, undefined, null, font || null, accent, as)} />
      ) : (
        <iframe title="" sandbox="" tabIndex={-1} srcDoc={frameDoc(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, false, undefined, null, font || null, accent)} />
      )
    ) : d.model && d.state === 'done' ? (
      <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(forWhom(retitle(d.text, appName)), {}, undefined, null, font || null, accent, as)} />
    ) : null;
  /** The wait with ?feel=wait: the time left is the biggest fact, their app rises from behind the board, and the ball is on its line. */
  function boardWait(going: string[], plan: boolean): ReactElement {
    const fq = featQ.current;
    const on = wantedParts(fq, ans);
    const lines = [...new Set(going)];
    const has = d.model ? lines.filter((x) => !x.startsWith('Adding: ')).length : 0;
    const board = plan || lines.length ? onBoard(lines.map((say) => ({ say, own: /^(Adding|Putting in)\b/.test(say) || on.includes(say) })), has) : null;
    const end = c.state === 'done';
    return (
      <div className="jn-q jn-wait fl-wait q-step">
        <h2 className="jn-ask fl-what q-ask">{(end ? 'Opening ' : BUILDING) + appName}</h2>
        <Swap className={cx('fl-left', leftWords.length > 23 && 'is-long')} text={leftWords} />
        <div className="jn-stage">
          <BigPhone bg={lookObj?.bg}>{thumbEl()}</BigPhone>
        </div>
        {board && <Board {...board} acc={appAcc || '#ff5a3c'} light={contrast(appBg || '#fff1ec', '#000000') < 1.7} />}
        {/* In the App Store version the ball only marks how far it has come: nothing to play (30 December 2026). */}
        <Keepy ink={appInk || '#1d1d1f'} acc={appAcc || '#ff5a3c'} line={{ at: end ? 1 : pct / 100, end, quiet: STORE || (DESIGN === 'plan' && !waited.current.game), over }} ball={ballAt} />
      </div>
    );
  }
  /**
   * The wait with ?wait=1 and ?wait=2 (pieces/Uncover.tsx): what it shows, worked out here, where what has come is known. A part is in only
   * when the board says so (onBoard), and what stands in its place is one of three things that are really going on.
   */
  function uncovering({ Uncover, PAGE }: NonNullable<typeof un>, going: string[], plan: boolean): ReactElement {
    const pol = polish.current;
    const lines = [...new Set(going)];
    const had = d.model ? lines.filter((x) => !x.startsWith('Adding: ')).length : 0;
    const board = plan || lines.length ? onBoard(lines.map((say) => ({ say })), had) : { rows: [], done: 0, of: 0 };
    const again = c.again || (c.state === 'run' && c.tries > 1) || (pol.state === 'run' && pol.found.length > 0);
    const made = c.state === 'done' && d.state === 'done';
    const way2 = WAITS === '2';
    const at = !made ? 'made' : pol.state === 'done' ? 'passed' : 'check';
    const script = scriptAt(c.text) >= 0;
    // What they answered, each in once its words, or those of the example under it, are in what has been written, and all of them when the
    // writing is over: it was written to them.
    const adds = lines.filter((x) => x.startsWith('Adding: ')).map((x) => x.slice(8).toLowerCase()); // one of our own has the rest already
    const come = way2 ? `${d.model ? '' : d.text}\n${c.text}`.toLowerCase() : '';
    const picked = way2
      ? [...qs.filter((x) => x.pick === 'many'), ...qs.filter((x) => x.pick === 'one')].flatMap((x) => (x.id === 'found-us' || isAmount(x.ask) ? [] : (ans[x.id]?.picks || []).flatMap((p) => x.opts.filter((y) => y.l === p).map((y) => ({ word: y.i, name: wholeName(y.l), done: made || (!!d.model && !adds.includes(y.l.toLowerCase())) || isIn(y.l, come) || isIn(y.eg, come) })))))
          .filter((x, i, all) => !/^(yes|no|both|neither|maybe|not sure)\b/i.test(x.name) && all.findIndex((y) => y.name === x.name) === i) // a name that says nothing without its question
      : [];
    // How long it usually is: the code of an app is about 52,000 letters and 350 of them come in a second (docs/notes/making-apps.md), so it is
    // said only while two minutes of it are still to come. That we go on when they leave: only when our server has said that it has this step.
    const long = !plan && !d.model && c.state === 'run' && c.tries < 2 && c.text.length < 10000;
    const holding = c.state === 'run' && Object.values(read<Record<string, { had?: true; gone?: true; at: number }>>('jobs-now', {}) || {}).some((x) => x.had && !x.gone && x.at >= c.t0 - 2000);
    return (
      <Uncover
        way={way2 ? '2' : '1'}
        under={!!asking.current && !gaveWay}
        id={tid.current}
        name={appName}
        page={thumbEl(PAGE) || (lookObj ? <LookPhone look={lookObj} name={appName} acc={appAcc} /> : null)}
        bg={appBg || '#fff1ec'}
        ink={appInk || '#1d1d1f'}
        acc={appAcc || '#ff5a3c'}
        pct={pct}
        at={at}
        parts={(at === 'passed' ? board.rows : board.rows.slice(0, board.done)).filter((x) => !x.off).map((x) => rowWords(x.say.replace(/^(Adding: |Putting in )/, '')))}
        had={had}
        of={board.rows.filter((x) => !x.off).length}
        answers={picked}
        extra={!!bo && <bo.Bored pct={pct} name={appName} acc={appAcc || '#ff5a3c'} draw={qs.filter((x) => x.id !== 'found-us').flatMap((x) => { const mine = x.opts.filter((y) => ans[x.id]?.picks?.includes(y.l)); return (mine.length ? mine : x.pick === 'many' ? x.opts : []).map((y) => y.i); }).filter(Boolean)} over={at === 'passed'} />}
        say={cut ? NO_SIGNAL : again ? 'Putting one thing right' : d.state !== 'done' ? 'Drawing its look' : at === 'check' ? 'Checking every button' : at === 'passed' ? 'Opening it' : ''}
        facts={[...(long ? ['Usually under 4 minutes'] : []), ...(holding && (long || c.text.length < 30000) ? ['You can leave. We keep making it.'] : [])]}
        steps={
          d.model
            ? [{ say: 'Reading what you asked for', done: true }, { say: 'Putting on your look', done: true }, { say: 'Adding what you asked for', done: c.state === 'done' }, { say: 'Checking it', done: at === 'passed' }]
            : plan
              ? [{ say: 'Reading what you asked for', done: true }, { say: 'Working out what it keeps', done: /"screens"\s*:/.test(c.text) }, { say: 'Making its screens', done: c.state === 'done' }, { say: 'Checking it', done: at === 'passed' }]
              : [{ say: 'Reading what you asked for', done: true }, { say: 'Drawing its look', done: d.state === 'done' }, { say: 'Making its screens', done: script || c.state === 'done' }, { say: 'Making its buttons work', done: c.state === 'done' }, { say: 'Checking every button', done: at === 'passed' }]
        }
      />
    );
  }
  let waiting = false;
  const leftWords = cut ? NO_SIGNAL : DESIGN === 'plan' && !d.model ? (c.state === 'done' ? (polish.current.state === 'done' ? 'Here it is' : 'Checking it before it opens') : c.again ? 'Putting the last parts right' : planLeft(c.text.length, c.t0)) : timeLeft(c.state, c.text.length, c.t0, !!d.model);
  let body: ReactElement;
  let foot: ReactElement | null = null;
  if (c.state === 'fail' && !d.model) {
    body = (
      <div className="k-empty jn-lost">
        <Drawing name={c.why === 'network' ? 'offline' : 'pencil'} />
        <p>{passes(c.why) ? whyNow(c.why, 'answers', spent) : WHY[c.why] || WHY.ai}</p>
      </div>
    );
    foot = (
      <>
        {!['budget', 'code_limit', 'device_limit'].includes(c.why) && (
          <Slab tone="acc" size="lg" onClick={goOnFrom}>
            Try again
          </Slab>
        )}
        <Slab size="lg" sound="back" onClick={passes(c.why) ? leave : onBack}>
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
      <div className="jn-q jn-which q-step">
        <h2 className="jn-ask q-ask">{w.q}</h2>
        <p className="small muted">More than one app has that name.</p>
        <div className="jn-opts jn-which-opts q-opts">
          {w.opts.map((o) => (
            <button key={o.id} type="button" className="jn-opt q-opt" onClick={() => repick(o.id, o.cc, o.name)}>
              <b>{o.name}</b>
              <span className="jn-eg">{o.sub}</span>
            </button>
          ))}
        </div>
        <button type="button" className="jn-none q-none" onClick={() => repick(0, 'gb')}>
          <LineIcon name="question" size={20} />
          <b>A different app</b>
        </button>
      </div>
    );
  } else if (at === 0 && (!st || !st.look || (brief.looks.length < 4 && ask.current.state !== 'done'))) {
    // Until the four looks are all in (or this kind needs none), one calm line, never grey cards popping in one by one
    // (20 Dec 2026, Julian: "when all the rectangles are greyed out and it's loading the looks, it looks really bad").
    body = (
      <div className="jn-q jn-reading q-step q-reading">
        <EMark size={34} />
        <p className="small muted">{cut ? NO_SIGNAL : st && !st.look ? (st.copy ? 'Giving it the look you asked for' : 'Getting it ready') : 'Reading what you asked'}</p>
      </div>
    );
    if (slow) foot = shelfLink;
  } else if (at === 0) {
    body = (
      <div className="jn-q jn-looks-in q-step">
        <h2 className="jn-ask q-ask">Pick its look</h2>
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
      <div className="jn-foot q-foot">
        <button type="button" className="jn-typebar q-own" onClick={() => setTyping('look')}>
          <LineIcon name="pencil" size={18} />
          <span className="clip">Or describe your own look</span>
        </button>
      </div>
    );
  } else if (q) {
    const picked = mine?.picks || [];
    const so = openSub ? q.opts.find((o) => o.l === openSub && o.sub.length) : undefined;
    body = so ? (
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">{so.l}</h2>
        <p className="small muted">{q.pick === 'many' ? 'Tap every one that fits.' : 'Which one?'}</p>
        <div className="jn-chips">
          {so.sub.map((x) => {
            const on = picked.includes(`${so.l}: ${x}`);
            return (
              <button key={x} type="button" className={cx('jn-chip q-chip', on && 'on')} aria-pressed={on} onClick={() => pickSub(so.l, x)}>
                {x}
              </button>
            );
          })}
        </div>
      </div>
    ) : (
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">{q.ask}</h2>
        {q.pick === 'many' && <p className="small muted">{q.id === 'feat' ? 'It has the basics. Tap what else you want.' : 'Tap every one you want.'}</p>}
        {q.pick === 'text' ? (
          <button type="button" className={cx('jn-type q-type', mine?.own && 'on')} data-own={!!mine?.own || undefined} onClick={() => setTyping('q')}>
            {/* The hint stands here and nowhere else on the page (22 December 2026: "Such as £200" was there twice). */}
            {mine?.own || q.hint || 'Tap to type'}
          </button>
        ) : (
          <div className={cx('jn-opts q-opts', q.opts.length > 4 && 'tight')} style={{ ['--r' as string]: Math.ceil(q.opts.length / 2), ...(drawnIn ? { ['--dr' as string]: drawnIn } : {}) } as React.CSSProperties}>
            {q.opts.map((o) => {
              const subs = subOf(o);
              const on = picked.includes(o.l) || subs.length > 0;
              return (
                <button
                  key={o.l}
                  type="button"
                  className={cx('jn-opt q-opt', on && 'on', o.sub.length > 0 && 'more')}
                  aria-pressed={on}
                  onClick={() => (o.sub.length ? (sfx('tap'), setOpenSub(o.l)) : toggle(o.l))}
                >
                  {/* A drawing on each or on none: one without it beside three with it looked broken (the pancake game, 24 December 2026). */}
                  {q.opts.some((x) => x.i) && (
                    <span className="jn-i">
                      <Glyph word={o.i || 'sparkle'} />
                    </span>
                  )}
                  <b>{o.l}</b>
                  <span className={cx('jn-eg', !subs.length && 'is-said')}>{subs.length ? subs.join(', ') : o.eg}</span>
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
              className={cx('jn-none q-none', mine?.none && 'on')}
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
      <div className={cx('jn-foot q-foot', q.pick === 'text' ? 'two' : 'bar')}>
        <IconBtn label="Back" sound="back" disabled={!so && at <= floor} onClick={() => (so ? setOpenSub(null) : setAt(at - 1))}>
          <I.back />
        </IconBtn>
        {q.pick !== 'text' && !(DESIGN === 'plan' && q.id === 'feat') && (
          <button type="button" className={cx('jn-typebar q-own', mine?.own && 'on')} onClick={() => setTyping('q')}>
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
      <div className="jn-q jn-reading q-step q-reading">
        <EMark size={30} />
        <p className="small muted">Thinking of what to ask you next.</p>
      </div>
    );
  } else if (font === undefined && brief.looks.length > 0) {
    // Everything from here needs no AI and is laid over the app when it opens, so it can be chosen while it is written.
    const kind = lookObj ? lookObj.font : 'grotesk';
    const options = fontsFor(kind).filter((f) => DESIGN !== 'plan' || planFonts().includes(f.id));
    const there = c.state === 'done'; // made already: then it is never said to be being made (22 December 2026)
    options.forEach(loadFont);
    body = (
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">Pick its font</h2>
        <div className="jn-fonts">
          {options.map((f) => (
            <button
              key={f.id}
              type="button"
              className="jn-font q-font"
              style={appBg ? { background: appBg, color: appInk } : undefined}
              onClick={() => (sfx('pick'), track('app_journey', { step: 'font', font: f.id }), setFont(f))}
            >
              <InFont style={{ fontFamily: `'${f.display}', serif` }}>{appName}</InFont>
              <span className="jn-font-line" style={{ fontFamily: `'${f.body}', sans-serif` }}>
                {f.line}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot q-foot bar">
        <IconBtn label="Back" sound="back" disabled={at <= floor} onClick={() => setAt(qs.length)}>
          <I.back />
        </IconBtn>
        <Slab size="lg" onClick={() => (track('app_journey', { step: 'font', font: 'own' }), setFont(null))}>
          Keep its own
        </Slab>
      </div>
    );
  } else if (named === undefined) {
    // Its name: the AI's, three more, or their own. Set in the font they picked, in the colour they picked.
    const names = [brief.name || 'My app', ...brief.alt].slice(0, 4);
    body = (
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">Name it</h2>
        <div className="jn-fonts">
          {names.map((n, i) => (
            <button
              key={n}
              type="button"
              className="jn-font jn-name q-font q-name"
              style={appBg ? { background: appBg } : undefined}
              onClick={() => (sfx('pick'), track('app_journey', { step: 'name', n: i }), setNamed(n))}
            >
              <InFont style={{ fontFamily: font ? `'${font.display}', serif` : undefined, color: nameInk || undefined }}>{n}</InFont>
            </button>
          ))}
        </div>
      </div>
    );
    foot = (
      <div className="jn-foot q-foot bar">
        <IconBtn label="Back" sound="back" onClick={() => (st && !st.font ? setAt(qs.length) : setFont(undefined))}>
          <I.back />
        </IconBtn>
        <button type="button" className="jn-typebar q-own" onClick={() => setTyping('name')}>
          <LineIcon name="pencil" size={18} />
          <InFont as="clip">Type your own</InFont>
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
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">Add {f.what}</h2>
        <p className="small muted">{rows.length ? 'They will be in your app when it opens.' : DESIGN === 'plan' || c.state === 'done' ? 'Type in the first few now, and it opens with them in.' : STORE ? 'Type in the first few now, while your app is made, and it opens with them in.' : 'Type in the first few now, while your app is written, and it opens with them in.'}</p>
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
      <div className="jn-foot q-foot">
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
      <div className="jn-q q-step">
        <h2 className="jn-ask q-ask">Bring in {brief.imp.what}</h2>
        <p className="small muted">{n ? 'Ready. They will be in your app when it opens.' : DESIGN === 'plan' || c.state === 'done' ? 'Do it now, and it opens with them in.' : STORE ? 'Do it now, while your app is made, and it opens with them in.' : 'Do it now, while your app is written, and it opens with them in.'}</p>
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
      <div className="jn-foot q-foot">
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
    // An app made from a description: what is in it by now, read from the answer as it comes (22 December 2026).
    const steps = DESIGN === 'plan' && !d.model ? planSteps(c.text) : null;
    const going = steps || (d.model
      ? [
          ...MODEL_HAS[d.model],
          ...(model.current.html ? featuresOf(model.current.html) : []).filter((f, _i, all) => !fqw || !leftOut(d.model || '', all, wantedParts(fqw, ans)).includes(f)).map((f) => f.label),
          ...(DESIGN === 'plan' ? [] : qs.filter((x) => x !== fqw && x.when === 'design').flatMap((x) => ans[x.id]?.picks || []).map((p) => `Adding: ${p}`)),
        ]
      : [
          // Their own answers first, in their words (orders C3, behind the plans switch): what is being set from what they
          // tapped, never invented science.
          ...(PAYS && payOn() ? qs.filter((x) => x.when === 'design' && x.id !== FOUND_Q.id).flatMap((x) => ans[x.id]?.picks || []).map((p) => `Putting in ${p.charAt(0).toLowerCase() + p.slice(1)}`) : []),
          ...brief.must,
        ]);
    const shown = steps ? steps.length : Math.min(going.length, 2 + (d.model ? Math.floor((Date.now() - c.t0) / 1500) : Math.floor(c.text.length / 2600)));
    // One of our own apps with nothing to add is open in the same moment: then there is no wait to show.
    const atOnce = !!un && !!d.model && c.state === 'done' && !c.text && !c.why;
    waiting = !atOnce;
    if (DESIGN === 'plan' && !waited.current.from) waited.current = { from: Date.now(), game: c.state === 'run' && !d.model };
    if (!since.current && waiting) since.current = Date.now();
    const now = going[Math.max(0, shown - 1)];
    body = atOnce ? <div className="jn-q q-step" /> : un ? uncovering(un, going, !!steps) : WAIT ? boardWait(going, !!steps) : (
      <div className="jn-q jn-wait q-step">
        <div className="jn-wait-head">
          <h2 className="jn-ask q-ask">{(c.state === 'done' ? 'Opening ' : BUILDING) + appName}</h2>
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
            {!steps && (
              <em className="num">
                {shown} of {going.length}
              </em>
            )}
          </p>
        )}
        {!STORE && (DESIGN !== 'plan' || waited.current.game) && <Keepy ink={appInk || '#1d1d1f'} acc={appAcc || '#ff5a3c'} ball={REVEAL ? ballAt : undefined} />}
      </div>
    );
    const tells = NATIVE && !d.model && DESIGN !== 'plan' && tell !== 'no' && at <= floor;
    const leaves = tells && canLeave() && canHand(); // true only while our server would go on with it: not in the last check, nor without a signal (30 December 2026)
    foot = tells ? (
      tell === 'ask' && leaves ? (
        <div className="jn-foot q-foot">
          <Slab size="lg" onClick={() => (track('app_journey', { step: 'tell' }), void askToTell().then(setTell))}>
            Tell me when it’s ready
          </Slab>
        </div>
      ) : (
        <p className="jn-tell small muted">{leaves ? 'You can leave Everything. We’ll tell you when it’s ready.' : cut || !navigator.onLine ? 'It goes on when your signal is back.' : 'Keep Everything open until it is ready.'}</p>
      )
    ) : at > floor ? (
        <div className="jn-foot q-foot">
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
          {/* In the App Store version their words wait in the first screen's box (Home.tsx): the line below says they are kept. */}
          <IconBtn label="Back" sound="back" onClick={() => (STORE && holdWish(wish), go('', undefined, true))}>
            <I.back />
          </IconBtn>
          <div className="t-name">
            <span className="clip">It did not finish</span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body">
          <div className="k-empty jn-lost">
            <Drawing name={lost === 'network' ? 'offline' : 'pencil'} />
            <p>{passes(lost) ? whyNow(lost, 'wish', spent) : LOST[lost]}</p>
          </div>
        </div>
        <div className="scr-foot">
          {(LOST_AGAIN.includes(lost) || spent) && (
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

  // An answer that somebody who may be hurting has typed goes nowhere: the numbers to call, and then the box again, their words still in it.
  if (worry && !worry.over) return <Care say="" change="Change what I typed" onChange={() => (setTyping(worry.at), setWorry({ ...worry, over: true }))} onBack={() => setWorry(null)} />;

  // Until they have said yes to the AI nothing is sent. So behind that question nothing says that anything is being read or made: no line, no
  // bar and no clock (22 December 2026; it said "Reading what you asked for. It is being made while you choose"). One of our own kinds needs no
  // such yes, as nothing is sent: held back here, "water tracker" as the first thing on a new iPhone was this empty page for good (26 December 2026).
  if (!agreed.current && !(ask.current.state === 'done' && !!brief.model && ask.current.text === oursAsBrief(brief.model)))
    return (
      <div className="scr mk jn">
        <div className="scr-top">
          <IconBtn label="Stop" sound="back" onClick={onBack}>
            <I.close />
          </IconBtn>
          <div className="t-name">
            <span className="clip">Your app</span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body" />
      </div>
    );

  if (!waiting) since.current = 0;
  // The questions as everybody has them (pieces/AskPics.tsx, 26 December 2026); null with ?qs=0, and on the steps that keep a screen of their own.
  const pics = waiting ? null : askPics({ stays: (c.state === 'fail' && !d.model) || (!!brief.which && askIn), brief, st, asked: ask.current.state === 'done', look, qs, q, at, floor, ans, sub: openSub, allDone, feat: featQ.current, model: model.current.state === 'ready' && model.current.id ? model.current : null, coming: !!brief.model && (model.current.state === 'idle' || model.current.state === 'loading'), page: d.model ? (d.state === 'done' ? d.text : '') : thumb, whole: d.state === 'done' && thumb.length === d.text.length, ours: !!d.model, plan: planDoc, font, accent, named, impDone, rows: brief.first ? (brought[0]?.rows || []).map((x) => rowLine(brief.first as FirstSpec, x)) : [], sets: brought.map((x) => ({ name: x.name, n: x.rows.length })), pct, says: status.split(' · ')[0], cut, way: slow ? shelfLink : null, answer, toggle, pickSub, setAt, setSub: setOpenSub, setLook, setFont, setNamed, type: setTyping, addFirst: () => (track('app_journey', { step: 'first', open: true }), setFirstOpen(true)), bringIn: () => (track('app_journey', { step: 'imp', open: true }), setImpOpen(true)), noMore: () => (track('app_journey', brief.first ? { step: 'first', rows: brought[0]?.rows.length || 0 } : { step: 'imp', sets: brought.length, rows: brought.reduce((t, x) => t + x.rows.length, 0) }), setImpDone(true)), stop: leave });
  // The last question stays put up over the wait and gives way to it (Gives, above).
  if (!waiting) {
    asking.current = pics;
    if (gaveWay) setGaveWay(false);
  }
  const under = waiting && un && !gaveWay ? asking.current : null;

  return (
    <div
      ref={page}
      className={cx('scr mk jn', waiting && 'jn-waiting', pics && 'has-aq', !NATIVE && REVEAL && over && 'is-over')}
      style={waiting ? ({ ['--wbg' as string]: appBg || '#fff1ec', ['--wink' as string]: appInk || '#1d1d1f', ['--wacc' as string]: appAcc || '#ff5a3c' } as React.CSSProperties) : undefined}
    >
      {waiting && <ClockInk dark={inkOn(appBg || '#fff1ec') !== '#111111'} />}
      {pics || under}
      {under && <Gives done={() => setGaveWay(true)} />}
      {!pics && (
      <>
      <div className="scr-top">
        <IconBtn label="Stop" sound="back" onClick={leave}>
          <I.close />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{brief.name || 'Your app'}</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="jn-strip q-where">
        <span className="jn-prog">
          {/* Only the stage is read out as it changes, never the lines as they are counted (22 December 2026). */}
          <b>
            <span role="status">{status.split(' · ')[0]}</span>
            {status.includes(' · ') && <span aria-hidden="true"> · {status.split(' · ')[1]}</span>}
          </b>
          <span className="mk-bar" aria-hidden="true">
            <i style={{ width: pct + '%' }} />
          </span>
          <span className="small muted">{picking ? 'Tap the one you use, and it starts.' : failed || cut ? 'Everything you answered is kept.' : DESIGN === 'plan' && c.state === 'idle' ? (brief.model && model.current.state !== 'none' ? 'A few taps and it opens.' : 'A few taps, then it takes about 20 seconds to make.') : c.state === 'done' || (!choosing && (at !== 1 || d.model)) ? '\u00a0' : choosing ? (STORE ? 'It goes on if your phone locks.' : 'Stay on this screen.') : STORE ? 'It is being made while you choose.' : 'It is being built while you choose.'}</span>
        </span>
        {/* Their app in the corner: the look's colour at first, then a real picture of the screen being drawn. */}
        <span className={cx('jn-thumb', !lookObj && !thumb && 'jn-ghost')} data-phone style={lookObj ? { background: lookObj.bg } : undefined} aria-hidden="true">
          {DESIGN === 'plan' && planDoc && <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={planDoc} />}
          {/* A design on the kit is drawn with the kit running (its colours and icons come from its script), in the look they picked. */}
          {thumb && !d.model && !kitOf(thumb) && <iframe title="" sandbox="" tabIndex={-1} srcDoc={frameDoc(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, false, undefined, null, font || null, accent)} />}
          {thumb && !d.model && kitOf(thumb) && <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(themeModel(named ? renameApp(thumb, nameOf(thumb) || brief.name, named) : thumb, brief.named ? null : lookObj, true), {}, undefined, null, font || null, accent)} />}
          {d.model && d.state === 'done' && <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={peekDoc(forWhom(retitle(d.text, appName)), {}, undefined, null, font || null, accent)} />}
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
      </>
      )}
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
      {/* What they have answered and what is made of it goes with this screen, and one tap on the cross threw it away (30 December 2026). */}
      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Stop making it?">
        <div className="sh-body sh-rm">
          <p>Your answers go too. What you asked for stays in the box.</p>
          <Slab size="lg" sound="back" className="t-danger" onClick={onBack}>
            Stop making it
          </Slab>
          <Slab size="lg" onClick={() => setLeaving(false)}>
            Keep making it
          </Slab>
        </div>
      </Sheet>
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
        onClose={() => (setTyping(''), setWorry(null))}
        onSave={(text) => {
          const was = typing;
          setTyping('');
          setWorry(null);
          hideWords(text); // their words, wherever a screen shows them again (track.ts)
          if ((was === 'look' || was === 'q') && needsCare(text)) return setWorry({ at: was, said: text });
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
        initial={worry && worry.at === typing ? worry.said : typing === 'q' ? mine?.own || '' : ''}
        maxLength={typing === 'look' ? 200 : typing === 'name' ? 28 : q?.pick === 'text' ? 40 : 200}
        multiline={!(typing === 'name' || (typing === 'q' && q?.pick === 'text'))}
        dictate={typing === 'name' || (typing === 'q' && q?.pick === 'text') ? false : typing === 'q' && q?.when === 'build' ? 'stays' : true}
        cta="Use this"
        // The set-up answers are handed to the finished app on the phone; only the others go to the AI.
        note={typing === 'name' ? 'It stays on this phone.' : typing === 'q' && q?.when === 'build' ? 'Your answer stays on this phone. Your app reads it when it opens.' : STORE ? 'This goes to our AI, which puts it into your app.' : 'This goes to our AI, which builds it into your app.'}
      />
    </div>
  );
}
