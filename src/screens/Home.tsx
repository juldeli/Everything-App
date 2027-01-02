// Home: everything the person has made, as blobs to tap. First time, an invitation to make one.
import { dayWay } from '../lib/units';
import { PROMISE, STEPS, promiseOn } from '../lib/promise';
import { Fragment, Suspense, createContext, lazy, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { APP_LINKS, APP_NAME, LIB, LIST32, MAKER, NATIVE, PLAN_WAY, PREVIEW, STORE } from '../config';
import { cutsFor } from '../lib/cuts';
import { modelIdOf } from '../lib/tour';
import { needsCare, useAi, useAiWhy } from '../lib/ai';
import { PAYS, counted, firstSeen, getPlan, payOn, readyNeedsPlan, readyOpen } from '../lib/plan';
import { appBrought, appSetup, conceptOf, holdWish, shortOf, inkOn, peekDoc, shownAccent, takeWish } from '../lib/make';
import { ended, myTurn, started, starting, stuckKey } from '../lib/guard';
import { type AppsOff, OFF_KEY, appIsOff, modelIsOff } from '../lib/off';
import { useHidden } from '../lib/report';
import { WISH_BOX, WISH_CUT, wishThatFits } from '../lib/wish-room';
import { forWhom, reach } from '../lib/host';
import { feels } from '../lib/feel';
import { fontById, loadFont, useFontReady } from '../lib/fonts';
import { cardsFor } from '../lib/examples';
import { TOP_TEN } from '../lib/top-ten';
import type { Card } from '../lib/rank';
import { sawIdeas, tookIdea, whoIs } from '../lib/ranked';
import { type Chip, STARTERS, suggest } from '../lib/suggest';
import { isOpen } from '../lib/wants';
import { vague } from '../lib/no';
import { flyInto } from '../lib/arc';
import { firstScreen } from '../lib/first';
import { oneFirst, useMaking } from '../lib/making';
import { MakingLine } from '../pieces/Making';
import type { Tool } from '../recipe/types';
import { beingSaid, justEnded } from '../lib/dictate';
import { DictField, TextSheet } from '../ui/kit';
import { createPortal, flushSync } from 'react-dom';
import { appHtml, renameApp } from '../lib/make';
import { drawn, isPlan, keptAs, setPlan, useAppPage, useKept } from '../lib/plans';
import { MODEL_CARD, type ModelId, cardOf, retitle } from '../lib/models';
import { aiKitOf, kitOf } from '../lib/kit';
import { read } from '../lib/store';
import { useCalmFrame } from './Journey';
import { RiseStage, useRise, warmRise } from '../pieces/RiseStage';
import { RISE_APPS } from '../lib/rise';
import { LockMark, PlanLine } from './Locked';
import { RemoveSheet } from '../pieces/RemoveSheet';
import { takeAway, Tray, TRAY } from '../pieces/Tray';
import { ReportSheet } from '../pieces/Report';
import { shelfOn } from '../lib/match';
import { opensAnyway } from './HaveIt';
import { Ready, makeReady, seeAll, useHowMany, useShelf } from './Ready';
import { LineIcon } from '../ui/icons';
import { go, isMoving, moves, redraw, useSettled } from '../lib/router';
import { PEEK_TOP, room, askStill, keepStills, markOf, moveMark, sigOf, stillHead, useStill } from '../lib/still';
import { StillFrame } from '../pieces/Still';
import { sfx } from '../lib/sound';
import { haptic, keyboardAway } from '../lib/native';
import { useStore, write } from '../lib/store';
import { getTools, saveTool, useGone, useTools } from '../lib/tools';
import { SETTINGS0, type Settings, buzzOn, getSettings, patchSettings, setTracking, track, setHelp, tooYoung } from '../lib/track';
import { copyText, linkOf } from '../lib/links';
import { cx, isIOS, isStandalone, uid } from '../lib/util';
import { defById } from '../recipe/catalog';
import { comeUp, I, IconBtn, Sheet, Slab, toast } from '../ui/kit';

// The library's other looks (screens/Lib2.tsx). That file says here what is drawn in place of the one everybody starts with: it needs this one, so this
// one cannot ask for it by name.
let OtherLibrary: React.ComponentType<{ tools: Tool[]; ai: boolean; look: LibLook }> | null = null;
export const drawLibrary = (c: React.ComponentType<{ tools: Tool[]; ai: boolean; look: LibLook }>): void => void (OtherLibrary = c);

/** How the library looks: '' is the one everybody starts with, the others are named in LOOKS. */
export type LibLook = '' | '1' | '2' | '3' | '4';
const LOOKS: { id: LibLook; name: string }[] = [
  { id: '', name: 'Phones' },
  { id: '1', name: 'Pictures' },
  { id: '2', name: 'Latest' },
  // One large picture, a name and an "Open" button is a page of a shop: not in the App Store version (30 December 2026).
  ...(STORE ? [] : [{ id: '3' as const, name: 'Full page' }]),
  { id: '4', name: 'List' },
];
const LOOKS_FROM = 3; // apps: with fewer there is nothing to lay out in another way, and no button
/** The look they picked, on this phone, for a library of `n` apps. A link can say one instead (LIB in config.ts). */
export function useLib(n: number): LibLook {
  const kept = useStore<string>('lib-look', '');
  return LIB || (n >= LOOKS_FROM && LOOKS.some((l) => l.id === kept) ? (kept as LibLook) : '');
}
let askLook: (() => void) | null = null;
export const startBuilder = (extra?: Record<string, string>) => go('new', { k: uid(), ...extra });
export function Home() {
  const tools = useStillTools();
  useEffect(() => keepStills(tools.map((t) => t.id)), [tools]);
  const ai = useAi(); // known a moment after the app opens
  const { age } = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  // In the App Store version (and on the three on trial, lib/first.ts) there is one first screen whatever the server says: it
  // says by its box when an app cannot be made just now, and is never swapped (lib/making.ts, 22 December 2026, rows 7.3 and
  // 10.1). Somebody too young has no AI at all, so theirs is the ready-made apps.
  const one = oneFirst() && !tooYoung(age);
  const lib = useLib(tools.length);
  const shelf = useShelf(tools.length === 0 && !ai && !one); // the ready-made apps, where there is no AI (Ready.tsx)

  if (tools.length === 0 && shelf !== null) return <Ready words={shelf} />;
  if (tools.length === 0 && (ai || one)) return firstScreen() || <Start />;

  if (tools.length === 0) return NATIVE ? null : <Empty ai={ai} />; // never in the iPhone app, which has the ready-made apps there

  return (
    <>
      {lib && OtherLibrary ? <OtherLibrary tools={tools} ai={ai} look={lib} /> : <Library tools={tools} ai={ai} />}
      <LookSheet tools={tools} />
    </>
  );
}

/** One screen of each look, small, in the colours of their own apps. Drawn to the measures of the real ones, on an iPhone 402 points wide. */
function LookPic({ look, colours }: { look: LibLook; colours: string[] }) {
  const c = (i: number) => colours[i % colours.length];
  const line = (x: number, y: number, w: number, h = 14, o = 0.8) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="currentColor" opacity={o} />;
  const page = (x: number, y: number, w: number, h: number, i: number, r = 0) => (
    <>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={c(i)} />
      <circle cx={x + w / 2} cy={y + h * 0.5} r={Math.min(w, h) * 0.27} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth={Math.min(w, h) * 0.1} />
    </>
  );
  const top = (y = 74) => (
    <>
      {line(20, y, 150, 26, 1)}
      <circle cx="366" cy={y + 13} r="14" fill="none" stroke="currentColor" strokeWidth="5" />
    </>
  );
  return (
    <svg viewBox="0 0 402 841" aria-hidden="true">
      {look === '' && (
        <>
          {top()}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="20" y={126 + i * 190} width="362" height="178" rx="26" fill={c(i)} opacity="0.32" />
              <rect x="40" y={146 + i * 190} width="50" height="50" rx="13" fill={c(i)} />
              {line(40, 216 + i * 190, 120, 20, 0.85)}
              {line(40, 250 + i * 190, 90, 12, 0.4)}
              <path d={`M206 ${304 + i * 190}v-112a24 24 0 0 1 24-24h110a24 24 0 0 1 24 24v112z`} fill="#0b0b0c" />
              <path d={`M212 ${304 + i * 190}v-110a20 20 0 0 1 20-20h106a20 20 0 0 1 20 20v110z`} fill="var(--lk-page)" />
              <circle cx="285" cy={250 + i * 190} r="36" fill="none" stroke={c(i)} strokeWidth="13" />
            </g>
          ))}
        </>
      )}
      {look === '1' && (
        <>
          {top()}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x="20" y={126 + i * 256} width="362" height="240" rx="20" fill="var(--lk-card)" />
              {page(24, 130 + i * 256, 354, 166, i, 16)}
              {line(36, 312 + i * 256, 150, 18, 0.85)}
              {line(36, 340 + i * 256, 104, 12, 0.4)}
            </g>
          ))}
        </>
      )}
      {look === '2' && (
        <>
          {page(0, 0, 402, 367, 0)}
          <rect x="0" y="323" width="402" height="560" rx="38" fill="var(--lk-card)" />
          {top(352)}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              {page(20, 420 + i * 115, 120, 82, i, 16)}
              {line(160, 440 + i * 115, 140, 18, 0.85)}
              {line(160, 468 + i * 115, 96, 12, 0.4)}
            </g>
          ))}
        </>
      )}
      {look === '3' && (
        <>
          {page(0, 0, 402, 660, 0)}
          <rect x="91" y="520" width="220" height="34" rx="17" fill="#fff" />
          <rect x="120" y="580" width="162" height="48" rx="24" fill="#fff" />
          {line(20, 692, 110, 18, 0.85)}
          {page(20, 726, 248, 116, 1, 16)}
          {page(280, 726, 248, 116, 2, 16)}
        </>
      )}
      {look === '4' && (
        <>
          {top()}
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <rect x="20" y={140 + i * 64} width="40" height="40" rx="11" fill={c(i)} />
              {line(76, 144 + i * 64, 100 + ((i * 47) % 90), 15, 0.85)}
              {line(76, 168 + i * 64, 70 + ((i * 31) % 60), 10, 0.4)}
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

/** Picking how the library looks: five small pictures, a name under each and a mark on the one that is on, as an iPhone asks for light or dark (Settings,
 *  Display & Brightness). The library behind it changes at once. */
function LookSheet({ tools }: { tools: Tool[] }) {
  const [open, setOpen] = useState(false);
  const on = useLib(tools.length);
  useEffect(() => {
    askLook = () => setOpen(true);
    return () => void (askLook = null);
  }, []);
  return (
    <Sheet open={open && tools.length >= LOOKS_FROM} onClose={() => setOpen(false)} title="Library look">
      <LookRow tools={tools} on={on} />
    </Sheet>
  );
}
function LookRow({ tools, on: up }: { tools: Tool[]; on: LibLook }) {
  const [on, setOn] = useState(up); // the mark answers the finger at once; the library behind it comes up a moment later
  useEffect(() => setOn(up), [up]);
  const colours = tools.slice(-6).reverse().map((t) => colourOf(t.id));
  return (
    <div className="h-looks" role="radiogroup" aria-label="Library look" style={{ gridTemplateColumns: `repeat(${LOOKS.length}, minmax(0, 1fr))` }}>
      {LOOKS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={l.id === on}
          className="h-look"
          onClick={() => {
            if (l.id === on) return;
            sfx('pick');
            setOn(l.id);
            const put = () => write('lib-look', l.id);
            if (document.querySelector('.lb, .h-lib2')) requestAnimationFrame(() => requestAnimationFrame(() => redraw(put)));
            else put();
            track('lib_look', { look: l.name });
          }}
        >
          <span className="h-look-pic" data-phone>
            <LookPic look={l.id} colours={colours} />
          </span>
          <span className="h-look-name">{l.name}</span>
          <span className="h-look-on" aria-hidden="true">
            {l.id === on && <LineIcon name="check" size={14} />}
          </span>
        </button>
      ))}
    </div>
  );
}
/** An app's one strong colour. */
function colourOf(id: string): string {
  const html = drawn(keptAs(id));
  const c = conceptOf(html.slice(0, 1500)).colours;
  return shownAccent(read<string | null>('app-accent:' + id, null), html) || c[1] || c[0] || '#5856d6';
}

/** The top of the library, whatever it looks like: our name, which opens the page where a new app is made (Julian, 15 December), how it looks, and You. */
export function LibTop({ n, children }: { n: number; children?: React.ReactNode }) {
  useEffect(() => {
    const t = window.setTimeout(warmRise, 600); // once the library has come
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="h-top">
      {children}
      <button type="button" className="h-brand h-brandbtn" aria-label={STORE ? 'Make a new tool' : 'Make a new app'} onClick={() => (sfx('tap'), go('start'))}>
        Everything<i aria-hidden="true" />
      </button>
      <span className="h-tops">
        {n >= LOOKS_FROM && !LIB && (
          <button type="button" className="h-lookbtn" aria-label="Library look" title="Library look" aria-haspopup="dialog" onClick={() => (sfx('tap'), askLook?.())}>
            <span>
              <svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <rect x="4.4" y="4.6" width="19.2" height="10.4" rx="3" />
                <path d="M5.2 19.4h17.6M5.2 23.6h11.4" />
              </svg>
            </span>
          </button>
        )}
        <button type="button" className="h-lib" aria-label="You and settings" title="You and settings" onClick={() => go('you')}>
          <span>
            <ProfileIcon />
          </span>
        </button>
      </span>
    </div>
  );
}

/** The foot of the library, whatever it looks like. */
export function LibFoot({ ai }: { ai: boolean }) {
  return (
    <div className="scr-foot h-foot">
      {/* Making one by tapping (the older builder) is on the describe screen this bar opens, not a second button here. */}
      <div className="h-footrow">
        {ai ? (
          <MakeBar />
        ) : (
          <Slab tone="acc" size="lg" sound="pick" onClick={() => (shelfOn() ? go('ready') : startBuilder())}>
            {shelfOn() ? 'Add an app' : 'Make a tool'}
          </Slab>
        )}
      </div>
    </div>
  );
}

/** Once, when they come back from their first app on the free plan: the first paywall (off until plans are real). */
export function useFirstPlans(all: Tool[]): void {
  // Nor from behind You or the first screen, where the library stays put up: it took them away from what they were doing there (30 December 2026).
  const off = ['off', 'hold'].includes(useContext(Runs));
  useEffect(() => {
    if (!PAYS || off) return;
    if (!payOn() || firstSeen() || getPlan().tier !== 'free' || counted(all).length !== 1) return;
    const id = window.setTimeout(() => go('pay', { w: 'first' }), 450);
    return () => window.clearTimeout(id);
  }, [all.length, off]); // eslint-disable-line react-hooks/exhaustive-deps
}


/** No apps yet and no AI for this link (or an under-13 on the iPhone): the tools made by tapping. Everything's own
 *  black and white frame, its mark at the top, one line and one button. */
function Empty({ ai }: { ai: boolean }) {
  const settings = {
    ...SETTINGS0,
    ...useStore<Partial<Settings>>('settings', SETTINGS0),
  };
  const [install, setInstall] = useState(false);
  // An iPhone's home-screen icon has its own storage: tools made in Safari do not follow it there.
  const installFirst = !PREVIEW && isIOS() && !isStandalone();
  // An icon added without the link's code has no AI (Julian's own phone, 13 December): say how to get it back.
  const lost = !NATIVE && !PREVIEW && !ai && isStandalone() && !settings.invite;
  // A link whose code our server does not know, mistyped or cut short: say that, and promise nothing it cannot do (25 December 2026).
  const wrong = useAiWhy() === 'no_code' && !NATIVE && !PREVIEW && !ai && !!settings.invite;
  useCalmFrame();
  return (
    <div className="scr h-v2 h-empty">
      <div className="scr-body">
        <div className="h-top">
          <span className="h-brand">
            Everything<i aria-hidden="true" />
          </span>
        </div>
        <div className="h-hero">
          <h1 className="h-make">{wrong ? 'This link isn’t right' : 'Make your own tools'}</h1>
          <p className="h-lede">
            {lost
              ? 'This icon was added without your link, so it can’t make apps. Open the link you were sent, then add it to your Home Screen again.'
              : wrong
              ? 'Part of it may be missing. Open the whole link you were sent. Without it you can still make a simple tool by tapping.'
              : ai
                ? 'A revision app, a gym log, a morning routine, anything. Say what you want in your own words and watch it being written for you.'
                : 'A calorie tracker, flashcards, a morning brief, anything. You tap what you want and it builds itself.'}
          </p>
        </div>
      </div>
      <div className="scr-foot">
        {/* With AI, describing it comes first: the app is written for them. Tapping one together is the other way in. */}
        {ai && (
          <Slab
            tone="acc"
            size="lg"
            sound="pick"
            className="h-makebtn"
            onClick={() => {
              if (!settings.seen) patchSettings({ seen: true });
              go('make', { k: uid() });
            }}
          >
            Describe my first app
          </Slab>
        )}
        <Slab
          tone={ai ? 'card' : 'acc'}
          size={ai ? 'sm' : 'lg'}
          sound="pick"
          onClick={() => {
            if (!settings.seen) patchSettings({ seen: true });
            startBuilder();
          }}
        >
          {ai ? 'Or make my first tool by tapping' : 'Make my first tool'}
        </Slab>
        {installFirst && (
          <Slab tone="flat" size="sm" onClick={() => setInstall(true)}>
            On an iPhone? Home screen first
          </Slab>
        )}
        {!PREVIEW && settings.track && settings.help === 'yes' && (
          <p className="h-notice">
            You are helping test this: {MAKER} sees what you ask for, the apps it makes and how you use them.{' '}
            <button
              type="button"
              onClick={() => {
                setHelp(false);
                toast('Helping is off');
              }}
            >
              Stop
            </button>
          </p>
        )}
        {!PREVIEW && settings.track && settings.help !== 'yes' && (
          <p className="h-notice">
            {MAKER} can see which screens and buttons get used, to make this better. Never what you type.{' '}
            <button
              type="button"
              onClick={() => {
                setTracking(false);
                toast('Sharing is off');
              }}
            >
              Turn off
            </button>
          </p>
        )}
        {!PREVIEW && !settings.track && <p className="h-notice">Sharing how you use this is off. You can change that under You.</p>}
        {PREVIEW && <p className="h-notice">Private preview. Nothing here is tracked, and live data is switched off.</p>}
      </div>
      <Sheet open={install} onClose={() => setInstall(false)} title="Home screen first">
        <p>
          Tap the Share button at the bottom of Safari, then <b>Add to Home Screen</b>. Then open it from the new icon and make your tools there.
        </p>
        <p className="muted small">Why first: the icon keeps its own storage, so tools made here in Safari would not show up in it.</p>
        <Slab tone="acc" size="lg" onClick={() => setInstall(false)}>
          Got it
        </Slab>
      </Sheet>
    </div>
  );
}

/** What a tool looks like in the library: its colours, its font and its mark (its first letter and a dot, like ours). */
function useLook(tool: Tool) {
  const html = useAppPage(tool.id);
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const picked = useStore<string | null>('app-accent:' + tool.id, null);
  // The iPhone app has only written apps and our own (ToolHost.tsx says the same).
  if (!NATIVE && tool.def !== 'app') return { app: false, bg: '', ink: '', acc: '', face: undefined as string | undefined, idea: defById(tool.def)?.label || '', mark: markLetter(tool.name) };
  const c = conceptOf(html.slice(0, 1500));
  const bg = c.colours[0] || '#1d1d1f';
  const ink = inkOn(bg);
  const acc = shownAccent(picked, html) || (c.colours[1] && c.colours[1] !== bg ? c.colours[1] : ink);
  const font = fontById(fontId);
  if (font) loadFont(font);
  const face = font ? `'${font.display}', ${font.kind === 'serif' ? 'ui-serif, Georgia, serif' : font.kind === 'mono' ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'}` : undefined;
  return { app: true, bg, ink, acc, face, idea: shortOf(c), mark: markLetter(tool.name) };
}

/** An app's icon (0.42, a friend of Julian's: the letter-and-dot icons looked boring): the app's own colour as a glossy tile,
 *  the letter and dot in white (or black where white would not read), like a real App Store icon. */
export function markStyle(acc: string): React.CSSProperties {
  const a = /^#[0-9a-f]{6}$/i.test(acc) ? acc : '#5856d6';
  return { ['--acc' as string]: a, ['--on' as string]: inkOn(a) === '#111111' ? '#1b1b1f' : '#ffffff' };
}
export { useLook };

/** One app's colour as a soft light behind the library, from its own corner. */
function GlowSpot({ tool, at }: { tool: Tool; at: number }) {
  const look = useLook(tool);
  if (!look.app) return <span className={'h-glow-' + at} data-hue={tool.look.hue || undefined} style={{ ['--g' as string]: 'var(--acc)' }} />;
  if (!look.acc) return null;
  return <span className={'h-glow-' + at} style={{ ['--g' as string]: look.acc }} />;
}


/**
 * Holding an app in the library (0.41, Julian, 15 December: "small little buttons like circles that pop out ... put effort
 * into it"). A press held for 420 ms (or a right click) lifts the app off a dimmed, blurred page and round buttons spring
 * out under it, one after another: Open, Rename, and Remove (which asks for a second tap, in red). Letting go early is an
 * ordinary tap; moving the finger is a scroll. In the App Store version there is Report too, and what the app is, when it came and what it
 * can use stands between the card and the buttons (HoldFacts).
 */
type Held = { tool: Tool; rect: DOMRect; kind: 'ban' | 'icon' };
let holdOpen: ((h: Held) => void) | null = null;
/** The same menu from a button (the three dots on a card of the library on trial, Lib2.tsx). */
export const askHold = (h: Held): void => holdOpen?.(h);
export function useHold(tool: Tool, kind: Held['kind']) {
  const t = useRef(0);
  const down = useRef(0);
  const at = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const stop = () => {
    window.clearTimeout(t.current);
    window.clearTimeout(down.current);
    at.current = null;
  };
  const fire = (el: HTMLElement) => {
    fired.current = true;
    stop();
    sfx('pick');
    if (NATIVE) void haptic('medium');
    else if (buzzOn()) navigator.vibrate?.(12);
    holdOpen?.({ tool, rect: el.getBoundingClientRect(), kind });
  };
  return {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      fired.current = false;
      at.current = { x: e.clientX, y: e.clientY };
      const el = e.currentTarget;
      // Not at once: a thumb that starts to scroll on a card pushed it in first (Julian's recording, 1 January 2027, 1:08). An iPhone's own lists wait as long.
      down.current = window.setTimeout(() => el.classList.add('is-pressing'), 120);
      t.current = window.setTimeout(() => (el.classList.remove('is-pressing'), fire(el)), 420);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (at.current && Math.hypot(e.clientX - at.current.x, e.clientY - at.current.y) > 8) (e.currentTarget.classList.remove('is-pressing'), stop());
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => (e.currentTarget.classList.remove('is-pressing'), stop()),
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => (e.currentTarget.classList.remove('is-pressing'), stop()),
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => (e.currentTarget.classList.remove('is-pressing'), stop()),
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
      e.preventDefault();
      fire(e.currentTarget);
    },
    // the tap that ends a long press opens nothing
    onClickCapture: (e: React.MouseEvent) => {
      if (fired.current) {
        e.preventDefault();
        e.stopPropagation();
        fired.current = false;
      }
    },
  };
}

/** "22 December", with its year when it is not this one. */
export const dayOf = (t: number): string => new Date(t).toLocaleDateString(dayWay(), { day: 'numeric', month: 'long', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });
/** "a, b and c". */
export const listOf = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);

/** What a mini app is, when it came and what it can use (lib/host.ts), between a held card and its buttons in the App Store version. The library
 *  is the list of mini apps App Review Guideline 4.7.4 asks for (row 3.5 of tests/launch.md; Julian, 23 December 2026: "Can't they do all the
 *  required things from the mini app library, not from the settings page?"). */
function HoldFacts({ tool }: { tool: Tool }) {
  const stored = useKept(tool.id); // its page, or the description it is drawn from (lib/plans.ts)
  const look = useLook(tool);
  const hidden = useHidden(tool.id);
  const can = useMemo(() => (tool.cfg.kind === 'app' ? reach(drawn(stored), isPlan(stored)) : []), [tool, stored]);
  return (
    <div className="h-hold-facts" id="h-hold-facts">
      {look.idea && <p>{look.idea}</p>}
      {hidden && <p className="is-small">Hidden, because you reported it</p>}
      <p className="is-small">Added {dayOf(tool.made)}</p>
      {can.length > 0 && <p className="is-small">Can {listOf(can)}</p>}
    </div>
  );
}

/** The way to the same menu for somebody who cannot hold a card (VoiceOver, a keyboard): a button after each card that nobody sees and no finger
 *  finds, until a keyboard stands on it. App Store version, and the plain list. It lies over its own card, so that VoiceOver's frame is drawn there. */
export function CardOptions({ tool }: { tool: Tool }) {
  const ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const card = el?.previousElementSibling as HTMLElement | null;
    if (!el || !card) return;
    const put = () => {
      el.style.top = card.offsetTop + 8 + 'px';
      el.style.left = card.offsetLeft + 8 + 'px';
      el.style.width = card.offsetWidth - 16 + 'px'; // as wide as its card: three small squares in a row would be a home screen's (2.5.8, tests/library.py)
    };
    put();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(put) : null;
    ro?.observe(card);
    return () => ro?.disconnect();
  });
  return (
    <button
      ref={ref}
      type="button"
      className="h-opt"
      aria-haspopup="dialog"
      aria-label={'Options for ' + tool.name}
      onClick={(e) => {
        const card = e.currentTarget.previousElementSibling as HTMLElement;
        // Whole in the list first. Only the list is moved: scrollIntoView moves the whole page too.
        const list = card.parentElement as HTMLElement;
        const [c, l] = [card.getBoundingClientRect(), list.getBoundingClientRect()];
        list.scrollTop += c.top < l.top ? c.top - l.top : Math.max(0, Math.min(c.bottom - l.bottom, c.top - l.top));
        askHold({ tool, rect: card.getBoundingClientRect(), kind: 'ban' });
      }}
    >
      <span aria-hidden="true">•••</span>
    </button>
  );
}

export function HoldMenu() {
  const [h, setH] = useState<Held | null>(null);
  const [out, setOut] = useState(false);
  const [sure, setSure] = useState(false);
  const [naming, setNaming] = useState<Tool | null>(null);
  const [wrong, setWrong] = useState<Tool | null>(null); // the app being reported, kept while its sheet slides away
  const [telling, setTelling] = useState(false);
  const [going, setGoing] = useState<Tool | null>(null); // the app being removed, kept while its sheet slides away
  const box = useRef<HTMLDivElement>(null);
  const col = useRef<HTMLDivElement>(null);
  const leavingAt = useRef(0); // the wait until it has gone
  const from = useRef<HTMLElement | null>(null); // the button it was opened from, for somebody who cannot hold
  useEffect(() => {
    holdOpen = (x) => {
      from.current = document.activeElement?.closest<HTMLElement>('.h-opt') || null;
      window.clearTimeout(leavingAt.current); // held again while it still went: it stays
      setSure(false);
      setOut(false);
      setH(x);
    };
    return () => {
      holdOpen = null;
    };
  }, []);
  useEffect(() => {
    if (!h) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (!STORE || e.key !== 'Tab') return;
      // A keyboard goes round the menu, and not into the page under it.
      const all = [...(box.current?.querySelectorAll('button') || [])];
      const at = all.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault();
      all[(at + (e.shiftKey ? (at < 0 ? 0 : -1) : 1) + all.length) % all.length]?.focus();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  // The real card is lifted, never a copy of it (0.45, Julian, 16 December: removing was "still not clean": the copy's
  // preview started blank and the card behind it was still there, so two things moved at once).
  const card = () => (h ? (document.querySelector(`[data-tid="${CSS.escape(h.tool.id)}"]`) as HTMLElement | null) : null);
  useEffect(() => {
    const el = card();
    if (!el || out) return;
    el.classList.add('is-held');
    el.style.animation = 'none'; // for good: let go of, it came into the library a second time, after a gap with nothing there (his recording, 29 December 2026)
    return undefined;
  });
  // Where the words and the buttons go (App Store version): under the card, or over it when they do not fit there, and always whole on the screen.
  // The words are different for each app, so they are measured, before anything is drawn.
  useLayoutEffect(() => {
    const c = col.current;
    const b = box.current;
    if (!STORE || !h || !c || !b) return;
    const edge = getComputedStyle(b); // the clock and the home bar
    // Older iPhones place the menu inside the page's own box, newer ones on the screen: so it is asked where it lies.
    const at = b.getBoundingClientRect();
    const lo = at.top + parseFloat(edge.paddingTop) + 8;
    const hi = at.bottom - parseFloat(edge.paddingBottom) - 8;
    const under = hi - h.rect.bottom;
    const over = h.rect.top - lo;
    const fits = (gap: number) => c.offsetHeight + gap <= under || c.offsetHeight + gap <= over;
    c.classList.toggle('is-tight', false);
    const tight = !fits(18);
    c.classList.toggle('is-tight', tight);
    const gap = tight ? 10 : 18;
    const down = c.offsetHeight + gap <= under || under >= over;
    c.classList.toggle('is-over', !down);
    c.style.left = h.rect.left - at.left + 'px';
    c.style.top = Math.max(lo, Math.min(hi - c.offsetHeight, down ? h.rect.bottom + gap : h.rect.top - gap - c.offsetHeight)) - at.top + 'px';
  }, [h]);
  useLayoutEffect(() => {
    if (h) comeUp(box.current);
  }, [!!h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (STORE && h) box.current?.focus({ preventScroll: true }); // VoiceOver reads what it is, and goes on from there
  }, [h]);
  const close = (gone = false) => {
    setOut(true);
    if (from.current && !gone) from.current.focus({ preventScroll: true });
    from.current = null;
    const el = card();
    if (el && !gone) {
      el.classList.remove('is-held');
      el.classList.add('is-landing');
      window.setTimeout(() => el.classList.remove('is-landing'), 260);
    }
    window.clearTimeout(leavingAt.current);
    leavingAt.current = window.setTimeout(() => setH(null), 220);
  };
  if (!h && !naming && !wrong && !going) return null;
  // Inside the library's own layer, so the lifted card (in that layer too) can sit above the blur.
  const root = document.querySelector('.h-lib2 .scr-body') || document.querySelector('.app') || document.body;
  const tool = h?.tool;
  const r = h?.rect;
  const vh = window.innerHeight;
  // the buttons go under the app, or over it when there is no room below
  const below = r ? vh - r.bottom > 128 : true;
  const top = r ? (below ? r.bottom + 18 : Math.max(16, r.top - 106)) : 0;
  const acts: { id: string; label: string; icon: React.ReactNode; danger?: boolean; go: () => void }[] = tool
    ? [
        {
          id: 'open',
          label: 'Open',
          icon: <I.next />,
          go: () => {
            close();
            window.setTimeout(() => go('t/' + tool.id), 120);
            window.setTimeout(() => write('last-open', tool.id), 800);
          },
        },
        {
          id: 'name',
          label: 'Rename',
          icon: <LineIcon name="pencil" size={22} />,
          go: () => {
            setNaming(tool);
            close();
          },
        },
        // Its web address (4.7.4; lib/links.ts). It brings nothing onto another phone but one of ours, empty.
        ...(STORE && APP_LINKS
          ? [
              {
                id: 'link',
                label: 'Copy link',
                icon: <LineIcon name="link" size={22} />,
                go: () => {
                  sfx('tap');
                  const link = linkOf(tool);
                  void copyText(link.url).then((ok) => toast(!ok ? 'The link could not be copied' : link.everywhere ? 'Link copied. Others start with a blank one' : 'Link copied. It opens only on this phone'));
                  close();
                },
              },
            ]
          : []),
        ...(STORE
          ? [
              {
                id: 'report',
                label: 'Report',
                icon: <LineIcon name="flag" size={22} />,
                go: () => {
                  sfx('tap');
                  setWrong(tool);
                  setTelling(true);
                  close();
                },
              },
            ]
          : []),
        {
          id: 'rm',
          label: 'Remove',
          icon: <I.trash />,
          danger: true,
          go: () => {
            sfx('tap');
            setGoing(tool);
            setSure(true);
            close();
          },
        },
      ]
    : [];
  const dots = acts.map((a, i) => (
    <button
      key={a.id}
      type="button"
      className={cx('h-hold-act', a.danger && 'is-danger')}
      style={{ ['--i' as string]: i }}
      onClick={(e) => {
        e.stopPropagation();
        a.go();
      }}
    >
      <span className="h-hold-dot">{a.icon}</span>
      <span className="h-hold-lab">{a.label}</span>
    </button>
  ));
  return createPortal(
    <>
      {h && r && (
        <div
          ref={box}
          className={cx('h-hold', out && 'is-out', STORE && 'is-store')}
          onClick={() => close()}
          role="dialog"
          aria-label={'Options for ' + h.tool.name}
          {...(STORE ? { tabIndex: -1, 'aria-modal': true, 'aria-describedby': 'h-hold-facts' } : {})}
        >
          {/* Only the round buttons catch a tap: the gaps beside them close the menu like the rest of the page (Julian, 15 December). */}
          {STORE ? (
            <div className="h-hold-col" ref={col} style={{ width: r.width }}>
              <HoldFacts tool={h.tool} />
              <div className="h-hold-acts">{dots}</div>
            </div>
          ) : (
            <div className="h-hold-acts" style={{ top }}>
              {dots}
            </div>
          )}
        </div>
      )}
      <NameSheet tool={naming} onDone={() => setNaming(null)} />
      {wrong && <ReportSheet tool={wrong} open={telling} onClose={() => setTelling(false)} />}
      {going && (
        <RemoveSheet
          name={going.name}
          open={sure}
          onClose={() => setSure(false)}
          onGo={() => {
            track('tool_removed', { def: going.def, age_days: Math.floor((Date.now() - going.made) / 86400000), how: 'hold' });
            // Its card shrinks away where it is, then its place closes and the cards under it glide up. No message: the card going away is the answer.
            leaveCard(going.id, () => takeAway(going));
          }}
        />
      )}
    </>,
    root,
  );
}

/** A card leaving the library: it shrinks a little and fades, and the cards under it glide up over its place; then `done` removes it. Only
 *  place and see-through change, so nothing on the page is laid out again on the way (23 December 2026: its height was folded away, and
 *  the cards under it moved in jumps). With less motion asked for, it simply goes. */
function leaveCard(id: string, done: () => void) {
  const el = document.querySelector(`[data-tid="${CSS.escape(id)}"]`) as HTMLElement | null;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const list = el?.parentElement;
  if (!el || !list || still || typeof el.animate !== 'function') return done();
  el.style.pointerEvents = 'none';
  // 1. the card itself goes: smaller and see-through, from where it was lifted
  const away = el.animate(
    [
      { opacity: 1, transform: 'scale(1.035)' },
      { opacity: 0, transform: 'scale(0.82)' },
    ],
    { duration: 240, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
  );
  el.classList.remove('is-held');
  // The ideas under the list are other ones, in another place, once there is more room: they go with the card and come back when all stands.
  for (const x of list.querySelectorAll('.h-next')) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards', id: 'ideas' });
  // 2. then the others move to where they will stand once it is gone
  window.setTimeout(() => {
    const all = [...list.children].filter((x): x is HTMLElement => x instanceof HTMLElement && x !== el && !x.classList.contains('h-opt'));
    const was = all.map((x) => x.getBoundingClientRect().top);
    const at = list.scrollTop;
    el.style.display = 'none';
    const to = all.map((x) => x.getBoundingClientRect().top); // at the end of a long list some come down instead of others going up
    el.style.display = '';
    list.scrollTop = at;
    const glide = all.map((x, i) => x.animate([{ transform: 'none' }, { transform: `translateY(${to[i] - was[i]}px)` }], { duration: 340, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }));
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      flushSync(done);
      glide.forEach((g) => g.cancel());
      away.cancel();
      for (const x of list.querySelectorAll('.h-next')) {
        for (const a of x.getAnimations()) a.cancel(); // the fade above, or its own coming in, which is slower and showed again as this one ended
        x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 60, easing: 'ease-out', fill: 'backwards' });
      }
    };
    if (glide.length) glide[0].onfinish = glide[0].oncancel = end;
    else away.finished.then(end, end);
  }, 170);
}

/** A name that has just been changed writes itself in: the old one lifts away and the new letters rise in one after
 *  another (Julian, 15 December: renaming swapped the name in a single frame). The first time it is drawn, it is just there. */
export function AnimName({ text }: { text: string }) {
  const prev = useRef<string | null>(null);
  const changed = prev.current !== null && prev.current !== text;
  const [k, setK] = useState(0);
  useEffect(() => {
    if (prev.current !== null && prev.current !== text) setK((n) => n + 1);
    prev.current = text;
  }, [text]);
  if (!k && !changed) return <>{text}</>;
  return (
    <span className="h-rename" key={k}>
      {text}
    </span>
  );
}

/** Renaming an app: its name in the library, and inside it where it shows its own name. */
function NameSheet({ tool, onDone }: { tool: Tool | null; onDone: () => void }) {
  const [keep, setKeep] = useState<Tool | null>(tool);
  useEffect(() => {
    if (tool) setKeep(tool);
  }, [tool]);
  const t = tool || keep;
  return (
    <TextSheet
      open={!!tool}
      onClose={onDone}
      title="Rename"
      placeholder="Its name"
      initial={t?.name || ''}
      cta="Save"
      maxLength={28}
      onSave={(text) => {
        const name = text.replace(/\s+/g, ' ').trim().slice(0, 28);
        if (!t || !name || name === t.name) return onDone();
        const html = appHtml(t.id);
        if (PLAN_WAY && isPlan(keptAs(t.id))) setPlan(t.id, { name });
        else if (html) {
          // The page kept for Undo is renamed with it: an app keeps the name it has now (as undoPlan does). Left as it was, Undo put an older
          // name back inside the app, and one they had typed then went to the AI with the next change.
          const prev = read<string>('app-prev:' + t.id, '');
          const named = (page: string): string => (kitOf(page) && !aiKitOf(page) ? retitle(page, name) : renameApp(page, t.name, name));
          write('app:' + t.id, named(html));
          if (prev) write('app-prev:' + t.id, named(prev));
        }
        saveTool({ ...t, name });
        track('tool_renamed', { def: t.def });
        onDone();
      }}
    />
  );
}

/**
 * One app in the library when there are only a few (0.21, Julian, 13 December): a wide banner in the app's own colours,
 * its icon, name and idea on the left, and on the right the top half of a phone showing the app as it is now, with what
 * they have saved in it. A tool made by tapping shows its face instead of a phone.
 */
/**
 * A card's name stays on one line: a long one ("Skincare Routine") is set a little smaller, down to three quarters of its
 * size, rather than wrapping onto a second line that pushes the line under it out of the card, or ending in dots where
 * one line is all there is room for (0.73.1). Fitted again whenever the card changes size or its font arrives.
 */
export function useOneLine(text: string) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const fit = () => {
      const keep = el.style.transition;
      el.style.transition = 'none'; // the card's sizes ease when it grows: measure what it is going to be
      el.style.fontSize = '';
      const cs = getComputedStyle(el);
      const base = parseFloat(cs.fontSize) || 25;
      const line = parseFloat(cs.lineHeight) || base * 1.1;
      const one = () => el.scrollHeight <= line * 1.4 && el.scrollWidth <= el.clientWidth + 1;
      // One word is never broken in two ("Subscriptio / ns"): it may go down to 62% of its size.
      const floor = Math.round(base * (/\s/.test(el.textContent?.trim() || '') ? 0.75 : 0.62));
      for (let fs = base - 1; !one() && fs >= floor; fs--) el.style.fontSize = fs + 'px';
      void el.offsetHeight;
      el.style.transition = keep;
    };
    fit();
    const card = el.closest('.h-ban') || el.parentElement;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }) : null;
    if (ro && card) ro.observe(card);
    document.fonts?.ready.then(() => { if (ref.current) fit(); }).catch(() => {});
    return () => { ro?.disconnect(); cancelAnimationFrame(raf); };
  }, [text]);
  return ref;
}

export const HID = 'Hidden after your report';
function AppBanner({ tool, still, n }: { tool: Tool; still?: boolean; n?: number }) {
  const look = useLook(tool);
  const hold = useHold(tool, 'ban');
  const nameRef = useOneLine(tool.name);
  const hidden = useHidden(tool.id); // reported as harmful: grey, and its small line says why, until they show it again
  const open = () => {
    sfx('tap');
    go('t/' + tool.id);
    // Reorder the library only once the app is open, so the tap never shows it jumping to the top first (Julian, 15 December).
    window.setTimeout(() => write('last-open', tool.id), 700);
  };
  return (
    <button
      type="button"
      className={cx('h-item h-ban', !look.app && 'is-tool', hidden && 'is-hid')}
      data-tid={still ? undefined : tool.id}
      data-hue={look.app ? undefined : tool.look.hue || undefined}
      style={
        hidden
          ? ({ ['--n' as string]: n || 0 } as React.CSSProperties)
          : look.app
          ? {
              // Richer than a flat tint (a tester, 15 December: "too bland, something is missing"): the app's own colour
              // runs corner to corner and glows behind its phone.
              background: `radial-gradient(120% 90% at 92% 8%, color-mix(in srgb, ${look.acc} 46%, transparent) 0%, transparent 62%), linear-gradient(160deg, color-mix(in srgb, ${look.acc} 12%, ${look.bg}) 0%, color-mix(in srgb, ${look.acc} 30%, ${look.bg}) 100%)`,
              color: look.ink,
              ['--acc2' as string]: look.acc,
              ['--bg2' as string]: look.bg,
              ['--card-ink' as string]: look.ink,
              ['--n' as string]: n || 0,
            }
          : ({ ['--n' as string]: n || 0 } as React.CSSProperties)
      }
      onClick={still ? undefined : open}
      {...(still ? { tabIndex: -1 } : hold)}
      aria-label={'Open ' + tool.name + (hidden ? '. ' + HID : '')}
    >
      <span className="h-ban-in" data-cap>
        <span className={cx('h-ban-icon', look.app && 'h-mk')} style={look.app ? markStyle(look.acc) : undefined} aria-hidden="true">
          {/* Every app's mark is its first letter and a dot, the way ours is E and a dot (Julian, 13 December). */}
          <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
            {look.mark}
            <i />
          </span>
        </span>
        <span className="h-ban-name h-item-name" ref={nameRef} style={{ fontFamily: look.face }}>
          {still ? tool.name : <AnimName text={tool.name} />}
        </span>
        {(hidden || look.idea) && <span className="h-ban-idea">{hidden ? HID : look.idea}</span>}
      </span>
      {look.app && <AppPeek tool={tool} n={n || 0} />}
      <LockMark id={tool.id} /> {/* PAY: only on a locked one */}
    </button>
  );
}


/** What the apps on the cards may do (Stage in Lib2.tsx, 30 December 2026). The library stays put up under an open app, or it was made anew, with the pictures of
 *  all its apps, in the middle of the way back to it. But a card runs a whole app, and the open one has the phone to itself:
 *    off    an app is open over them: every card is its picture, and nothing of the library runs
 *    hold   something moves, or another screen is over them: what runs goes on, and none starts
 *    calm   the library is what is seen: an app whose picture is of today starts only when nobody has touched the screen for a moment
 *  Anywhere else (the plans) there is nobody to say so, and one starts as soon as it can. */
export const Runs = createContext<'off' | 'hold' | 'calm' | 'free'>('free');
let touchedAt = 0; // when a finger last did anything: one that is down, or a list that still runs on, is doing something
let down = false;
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function')
  for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'scroll'] as const)
    window.addEventListener(k, () => ((touchedAt = performance.now()), k === 'scroll' || (down = k === 'pointerdown')), { capture: true, passive: true });
const QUIET = 1600; // the two seconds after a move belong to whoever goes on: starting four apps in them held up each of their taps
const inUse = (): boolean => down || performance.now() - touchedAt < 700;

/** The top half of a phone with the app inside it, drawn live from what it has saved (peekDoc in lib/make.ts). */
const PEEK_W = 340;
/** On a card of the library an app is laid out as wide and as tall as it is when it is open, and without its own name, as under our strip (31 December 2026): the
 *  card's picture and the app are then one and the same, and nothing changes shape as it grows out of its card or goes back into it. Until then it was laid out 340
 *  points wide there ("everything a little bigger", 20 December), and its words broke in other places from one picture to the next on the way. */
export const onCard = (): { w: number; h: number } => {
  const { w, h } = room();
  return { w: Math.min(w, 430), h }; // (an iPad's app would be too small to make out)
};
let cardCorner = 0; // the round corner of the drawn phones in the library, in the app's own points
/** `unseen`: drawn behind the app itself, which is open and noted as running already (ToolHost.tsx), so nothing is noted for it here. */
export function AppPeek({ tool, n, unseen }: { tool: Tool; n: number; unseen?: boolean }) {
  const stored = useKept(tool.id); // its page, or the description it is drawn from (lib/plans.ts)
  const html = drawn(stored);
  const data = useStore<Record<string, unknown>>('d:' + tool.id, {});
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const screen = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(0);
  // A long library runs only the previews near the screen (each is a whole app running), and none starts while the
  // screen is still sliding or growing into place: each waits for the move to end, then starts a moment after the one
  // above it, so the animation never stutters (0.49).
  const [near, setNear] = useState(false);
  const settled = useSettled();
  const said = useContext(Runs);
  const runs = unseen ? 'free' : said;
  const bare = !unseen && said !== 'free'; // a card of the library
  const size = bare ? onCard() : { w: PEEK_W, h: 760 };
  const [go2, setGo2] = useState(false);
  const [shown, setShown] = useState(false);
  const [over, setOver] = useState(false); // it has faded in over its picture, which can go
  // An app that stopped everything the last time it started is not started again by its picture (lib/guard.ts).
  // Nor is one that is switched off for everyone (lib/off.ts).
  const offList = useStore<AppsOff>(OFF_KEY, null);
  const off = useMemo(() => appIsOff(tool, stored, offList), [tool, stored, offList]);
  // Nor one they reported (lib/report.ts): a still picture until they show it again.
  const hidden = useHidden(tool.id);
  const stuck = useStore<boolean>(stuckKey(tool.id), false) || off || hidden;
  const look = useLook(tool);
  const free = useRef<() => void>(() => undefined);
  const fontReady = useFontReady(fontById(fontId));
  const id = tool.id;
  // What it drew the last time (lib/still.ts), from the first moment and until it has drawn itself again.
  const mark = useMemo(() => moveMark(html, fontId, accent), [html, fontId, accent]);
  const last = useStill(id, mark);
  const lastPage = last ? (bare ? last.strip : last.card) : '';
  const lastTop = (bare ? last?.over : last?.top) || 0;
  const today = !!last && last.sig === sigOf(data); // the picture is of what is saved now: nobody waits for the app itself
  useEffect(() => {
    if (!near || !settled || go2 || stuck || runs === 'off' || runs === 'hold') return;
    let gone = false;
    // One at a time, top first, each noted while it starts. With a picture of it there already nobody is waiting for it, so the screen has a
    // moment to itself after it has landed: a finger that scrolls at once has the whole phone (23 December 2026).
    const wait = runs === 'calm' && !!lastPage && today;
    const again = () => void (t = window.setTimeout(begin, 300));
    const begin = () => {
      if (wait && inUse()) return again();
      void myTurn().then((done) => {
        if (gone) return done();
        if (wait && inUse()) return done(), again(); // (its turn came later, and somebody has gone on meanwhile)
        free.current = done;
        if (!unseen) starting(id);
        setGo2(true);
      });
    };
    let t = window.setTimeout(begin, wait ? QUIET : lastPage ? 350 : 0);
    return () => {
      gone = true;
      window.clearTimeout(t);
    };
  }, [near, settled, go2, stuck, id, runs, today]);
  // An app is open over the library: the ones on the cards are let go, and their pictures are put in their places one after another once the open one has had
  // its first moment, or at once when somebody comes back sooner.
  const [sits, setSits] = useState(true);
  useLayoutEffect(() => {
    if (runs !== 'off') return setSits(true);
    if (go2) {
      ended(id);
      free.current();
      setGo2(false);
      setShown(false);
      setOver(false);
      setSits(false);
    }
  }, [runs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (sits) return;
    const t = window.setTimeout(() => setSits(true), 700 + Math.min(n, 9) * 120);
    return () => window.clearTimeout(t);
  }, [sits, n]);
  // A newer picture, taken while nobody sees the card, is the one that stands there when it is seen again.
  const drawnOf = useRef({ page: lastPage, k: 0 });
  if (runs === 'off' && lastPage && drawnOf.current.page !== lastPage) drawnOf.current = { page: lastPage, k: drawnOf.current.k + 1 };
  useEffect(
    () => () => {
      if (!unseen) ended(id);
      free.current();
    },
    [id], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [top, setTop] = useState(() => Math.max(PEEK_TOP, lastTop));
  const [tint, setTint] = useState(''); // the app's own colour at its top, for the few points over it, where it needs them
  const corner = useRef(0);
  const up = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    const el = e.currentTarget;
    // Crossed out before the next one starts, so a stop as one starts points at that one alone.
    window.setTimeout(() => (unseen || started(id), free.current()), 60);
    void askStill(el, id, mark, corner.current, !isMoving(), bare, { sig: sigOf(data), rows: cutsFor(modelIdOf(html) || '') }).then((t) => {
      if (!el.isConnected) return;
      if (t.top >= 0) setTop(Math.max(PEEK_TOP, t.top)); // (a slow phone that did not answer in time: it stays where its picture is)
      setTint(t.tint);
      setShown(true);
    });
  };
  useEffect(() => {
    if (!shown) return setOver(false);
    const t = window.setTimeout(() => setOver(true), 320);
    return () => window.clearTimeout(t);
  }, [shown]);
  useEffect(() => {
    const el = screen.current;
    if (!el || near) return;
    if (typeof IntersectionObserver !== 'function') return setNear(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setNear(true), { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  // In the iPhone app one that has gone well off the screen is let go again (22 December 2026): each is a whole app running, and
  // with a long library the phone grew warm and ended our page sooner. It starts again on coming back. Measured against the list
  // itself, which is what cuts them off.
  useEffect(() => {
    const el = screen.current;
    const list = el?.closest('.h-bans');
    if (!NATIVE || !near || !el || !list || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(
      (es) => {
        if (es[es.length - 1].isIntersecting || el.closest('.lb-stage[hidden]')) return; // (the library is put up and not shown)
        ended(id);
        free.current();
        setGo2(false);
        setShown(false);
        setNear(false);
      },
      { root: list, rootMargin: '600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, id]);
  // The app is laid out on a 340-point phone (zoomed in, Julian's pick A, 20 Dec: everything a little bigger), or on this very phone (onCard), then
  // shrunk to fit the screen of the drawn phone.
  useLayoutEffect(() => {
    const el = screen.current;
    if (!el) return;
    const fit = () => {
      if (!el.clientWidth) return; // the library is put up and not shown (App.tsx): the apps on the cards stay as they are, or each would start again
      const kk = el.clientWidth / (bare ? onCard().w : PEEK_W);
      setK(kk);
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      // One taken unseen (Taker in Lib2.tsx) is for the phone on its card, whose corner is another size there: it would start a few points higher or lower.
      if (kk > 0) corner.current = el.closest('.ap-sit') && cardCorner ? cardCorner : r / kk;
      if (el.closest('.h-bans')) cardCorner = corner.current;
    };
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const doc = useMemo(() => {
    if (!html || !go2) return '';
    const kv = data && typeof data === 'object' ? data : {};
    const font = fontById(fontId);
    // A very large store (saved photos, say) is not copied whole into the picture: its biggest values are left out,
    // smallest kept first, so the app still runs and draws itself (0.37.1: a page shown without its scripts was blank).
    const sized = Object.entries(kv).map(([k, v]) => {
      let n = 0;
      try {
        n = JSON.stringify(v ?? null).length;
      } catch {
        n = Infinity;
      }
      return [k, v, n] as const;
    });
    sized.sort((a, b) => a[2] - b[2]);
    const kept: Record<string, unknown> = {};
    let room = 400_000;
    for (const [k, v, n] of sized) if (n <= room) (kept[k] = v), (room -= n);
    return peekDoc(forWhom(html), kept, appSetup(tool.id), Object.keys(kv).length ? [] : appBrought(tool.id), font, accent, { head: stillHead(html), lives: true, foot: true });
  }, [html, data, fontId, fontReady, accent, tool.id, go2]);
  // Changed while it is on show (its name, say): the frame starts again, and the picture stands in for it once more.
  useLayoutEffect(() => setShown(false), [doc]);
  return (
    <span className="h-peek" data-phone aria-hidden="true">
      <span className="h-peek-screen" ref={screen} style={!stuck && (tint || last?.tint) ? { background: tint || last?.tint } : undefined}>
        {stuck && (
          <span className="h-peek-still" style={{ background: look.bg, color: look.acc, fontFamily: look.face }}>
            {hidden ? '' : look.mark}
          </span>
        )}
        {doc && !stuck && k > 0 && near && go2 && fontReady && (
          <iframe className={cx('h-peek-frame', shown && 'is-shown')} title="" tabIndex={-1} sandbox="allow-scripts" srcDoc={doc} onLoad={up} style={{ transform: `scale(${k}) translateY(${top}px)`, width: size.w, height: size.h }} />
        )}
        {lastPage && !stuck && !over && sits && k > 0 && (near || n < 5) && <StillFrame key={drawnOf.current.k} className="h-peek-last" page={lastPage} wait={n < 5} style={{ transform: `scale(${k}) translateY(${Math.max(PEEK_TOP, lastTop)}px)`, width: size.w, height: size.h }} />}
      </span>
    </span>
  );
}

/**
 * How big the library's cards are (0.45, Julian, 16 December). Cards never stretch to fill the page, and the page never
 * scrolls by a little: every card keeps its full size while they all fit; if they would fit when a little smaller, they
 * get smaller (never below a size that still reads); past that they keep their full size and the list scrolls properly.
 * How many fit depends on the phone, so it is measured, never a fixed number. Room left under a short library is
 * given to ideas for the next app, so it is never an empty half page.
 * `have`: how many ideas there are.
 */
const BAN_FULL = 178;
const BAN_SMALL = 160; // phones under 700 points tall
const BAN_MIN = 132;
const IDEA_HEAD = 40; // its heading, and the 2 under the cards (without them the page scrolled by 2)
const IDEA_NAME = 28; // under each picture: 8, and its name on one line
const IDEA_GAP = 12;
const IDEA_PEEK = 44; // how much of the next card always shows
/** The cards of Make another in the room there is: how many rows, and how wide and tall a picture is. A whole number of them stands beside each other
 *  with the next one looking in, whatever the phone's width. */
function ideaFit(across: number, free: number): { rows: number; iw: number; ih: number } {
  if (free < 74 + IDEA_NAME) return { rows: 0, iw: 0, ih: 0 };
  const wide = (n: number) => (across - 20 - IDEA_PEEK - n * IDEA_GAP) / n;
  const n2 = Math.max(2, Math.round((across - 20 - IDEA_PEEK) / 190));
  let n = n2;
  // A low room gets more and smaller cards rather than flat ones.
  while (wide(n + 1) >= 116 /* the longest name, "Grumpy weather", is 113 wide */ && wide(n) * 0.7 > free - IDEA_NAME) n++;
  const iw = Math.floor(wide(n));
  const rows = Math.max(1, Math.min(3, Math.floor((free + 16) / (iw * 0.94 + IDEA_NAME + 16))));
  return { rows, iw, ih: Math.floor(Math.min(iw * 1.5, (free - (rows - 1) * 16) / rows - IDEA_NAME)) };
}
/** Cards fade out under the name and over the bar, and only where there is more of the list: they were cut off in a straight line (31 December 2026). */
function useFades(ref: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const look = () => {
      box.toggleAttribute('data-above', el.scrollTop > 2);
      box.toggleAttribute('data-below', el.scrollTop + el.clientHeight < el.scrollHeight - 2);
    };
    look();
    el.addEventListener('scroll', look, { passive: true });
    const ro = new ResizeObserver(look);
    [el, ...el.children].forEach((e) => ro.observe(e));
    return () => {
      el.removeEventListener('scroll', look);
      ro.disconnect();
    };
  });
}

function useBanFit(ref: React.RefObject<HTMLDivElement | null>, n: number, have: number, foot = 0) {
  const [fit, setFit] = useState<{ h: number; small: boolean; rows: number; iw: number; ih: number }>({ h: 0, small: false, rows: 0, iw: 0, ih: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const room = el.clientHeight - foot;
      if (room <= 0) return;
      const full = window.innerHeight < 700 ? BAN_SMALL : BAN_FULL;
      const gap = parseFloat(getComputedStyle(el).rowGap || '0') || 0;
      // On an iPad they stand two or three beside each other (the end of styles.css), so it is the rows that have to fit.
      const across = NATIVE ? getComputedStyle(el).gridTemplateColumns.split(' ').filter((x) => x.endsWith('px')).length || 1 : 1;
      const down = Math.ceil(n / across);
      const need = (h: number) => down * h + Math.max(0, down - 1) * gap;
      let h = full;
      if (need(full) > room) {
        const squeezed = Math.floor((room - Math.max(0, down - 1) * gap) / down);
        h = squeezed >= BAN_MIN ? squeezed : full;
      }
      const left = room - need(h) - (n ? gap : 0);
      // The room left holds ideas for the next app (Julian's pick C of 23 December, made simpler: one picture and one name on each), in up to
      // three rows that swipe together, so a tall page is filled rather than left blank (0.43's rule).
      const { rows, iw, ih } = STORE ? { rows: Math.max(0, Math.min(ROWS, have, Math.floor((left - IDEA_HEAD) / ROW))), iw: 0, ih: 0 } : n > 0 && have > 0 ? ideaFit(el.clientWidth, left - IDEA_HEAD) : { rows: 0, iw: 0, ih: 0 };
      setFit((f) => (f.h === h && f.small === h < 168 && f.rows === rows && f.ih === ih && f.iw === iw ? f : { h, small: h < 168, rows, iw, ih }));
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [ref, n, have, foot]);
  return fit;
}

/** The ideas for this library, best first: two in five go with what they have made, three are the best we can show off (`another` in
 *  lib/rank.ts). Picked once for a visit: counting what was seen must not move a card under a finger. */
export function useCards(tools: Tool[], ai: boolean): Card[] {
  const have = tools.map((t) => t.id).join();
  const off = useStore<AppsOff>(OFF_KEY, null);
  return useMemo(() => (ai ? cardsFor(whoIs(tools), 99, (id) => modelIsOff(id, off)) : []), [have, ai, off]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Under a short library: things they could make next, one picture and one name on each, swiping sideways without an end (Julian, 23 December: "I don't
 *  see why it wouldn't be like basically infinite"): every idea there is, best first, and only then the first again. A tap on one of our own
 *  apps opens it at once, with no question and no AI; on any other it starts that build. Nothing on a card says which is which. */
// One of ours tapped under "Make another" is saved a moment before it opens. The library that is being left does not make room for it first: a
// new card with an empty phone came in, and everything under it moved down, just as the screen went away (23 December 2026, seen in the films).
let opening = false;
function useStillTools(): Tool[] {
  const now = useTools();
  if (useContext(Runs) === 'off') opening = false; // it is open
  const was = useRef(now);
  if (!opening) was.current = now;
  useEffect(() => () => void (opening = false), []);
  return was.current;
}

/** The App Store version's ideas (30 December 2026): a few names with a small grey picture each, as in iPhone Settings, and the way to all of ours. Never
 *  the large coloured pictures, which read to Apple as the front of a shop. How many: as many as there is room for, six at most, so a tall phone is not left half empty. */
const ROWS = 6;
const ROW = 48; // points, each
const ALL = 48 + 12 + 2; // the last row, the gap over it, and 2 so that the page never scrolls by a hair
const ICON: Partial<Record<ModelId, string>> = { flashcards: 'cards', habits: 'check', calories: 'food', periods: 'drop', workouts: 'dumbbell', journal: 'book', sleep: 'moon', budget: 'wallet', weight: 'scale', planner: 'clock', todo: 'check', meals: 'food', quit: 'leaf', focus: 'timer', books: 'book', baby: 'heart', fasting: 'timer', water: 'cup', running: 'trend', countdown: 'calendar', pregnancy: 'heart', meditate: 'leaf', subs: 'repeat', revision: 'pencil', shopping: 'list', intervals: 'timer', chores: 'star', split: 'people', brief: 'sun', golf: 'flag', skincare: 'drop', savings: 'coin' };
const FORM: Partial<Record<Card['form'], string>> = { tracker: 'chart', timer: 'timer', cards: 'cards', list: 'list', planner: 'calendar', journal: 'book', log: 'note', guide: 'book' };
export function PlainIdeas({ picks: every, rows, n }: { picks: Card[]; rows: number; n: number }) {
  const picks = useMemo(() => every.slice(0, rows), [every, rows]);
  const list = useRef<HTMLDivElement>(null);
  const open = useIdeas(picks, rows, list);
  const all = useHowMany();
  if (!picks.length && !LIST32) return null;
  return (
    <div className="h-next is-plain" style={{ ['--n' as string]: n } as React.CSSProperties}>
      {picks.length > 0 && <div className="h-next-head">Ideas for you</div>}
      <div className="h-next-card">
        <div className="h-next-list" ref={list}>
          {picks.map((e, place) => (
            <button key={e.key} type="button" className="h-next-item" data-form={e.form} data-key={e.key} aria-label={'Make: ' + e.words} onClick={() => open(e, place)}>
              <LineIcon name={(e.model && ICON[e.model]) || FORM[e.form] || 'note'} size={22} />
              <span className="h-next-words">{ideaName(e)}</span>
            </button>
          ))}
        </div>
        {LIST32 && (
          <button type="button" className="h-next-all" onClick={seeAll}>
            See all {all} tools
          </button>
        )}
      </div>
    </div>
  );
}
function NextIdeas({ picks, rows, w, h, tools }: { picks: Card[]; rows: number; w: number; h: number; tools: Tool[] }) {
  const list = useRef<HTMLDivElement>(null);
  // Two screens of them at least: on an iPad three rows of four did not fill one, so there was nothing to roll and no more ever came.
  const page = Math.max(Math.ceil(12 / rows), Math.ceil((window.innerWidth * 2) / (w + IDEA_GAP))) * rows;
  const [have, setHave] = useState(page);
  const all = useMemo(() => (picks.length ? Array.from({ length: Math.max(have, page) }, (_, i) => picks[i % picks.length]) : []), [picks, have, page]); // with the AI off there is no idea at all
  const open = useIdeas(all, rows, list);
  if (!picks.length) return null;
  // More are put on the end three screens before they are needed, so a finger never finds it.
  const more = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollLeft + el.clientWidth * 4 > el.scrollWidth) setHave((n) => (n === all.length || n < page ? Math.max(n, page) + page : n));
  };
  return (
    <div className="h-next" style={{ ['--n' as string]: tools.length, ['--iw' as string]: w + 'px', ['--ih' as string]: h + 'px', ['--rows' as string]: rows } as React.CSSProperties}>
      <div className="h-next-head">Make another</div>
      <div className="h-next-list" ref={list} onScroll={more}>
        {all.map((e, place) => (
          <button key={place} type="button" className="h-next-item" data-form={e.form} data-key={e.key} aria-label={'Make: ' + e.words} onClick={() => open(e, place)}>
            <span className="h-next-pic">
              <img src={`${import.meta.env.BASE_URL}posters/${e.key}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
            <span className="h-next-words">{ideaName(e)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The same row in the library's other looks: one row, however long the library is. */
export function AnotherRow({ picks, tools }: { picks: Card[]; tools: Tool[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setW(ideaFit(el.clientWidth, 230).iw);
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  if (STORE) return picks.length ? <div className="lb-next"><PlainIdeas picks={picks} rows={3} n={tools.length} /></div> : null;
  return (
    <div className="lb-next" ref={box}>
      {w > 0 && <NextIdeas picks={picks} rows={1} w={w} h={Math.round(w * 1.2)} tools={tools} />}
    </div>
  );
}

/** What the row of ideas does, whatever it looks like: which of them have been seen, and what a tap on one does. */
export function useIdeas(picks: Card[], rows: number, list: React.RefObject<HTMLDivElement | null>): (e: Card, place: number) => void {
  // Seen and tapped, with each card's place, so after launch the top ten's order can follow real taps (20 Dec).
  const seenKey = picks.map((e) => e.key).join(',');
  const saw = useRef(new Set<string>()); // once a visit, though the row grows and goes round
  // Only a card that has really been on the screen counts (23 December 2026): with ten in a row most are off to the side, and an idea that
  // counts as left alone goes down the list.
  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const seen = (el: Element) => {
      const i = picks.findIndex((e) => e.key === (el as HTMLElement).dataset.key);
      if (i < 0 || saw.current.has(picks[i].key)) return;
      saw.current.add(picks[i].key);
      track('idea_seen', { key: picks[i].key, place: i + 1, top: TOP_TEN.findIndex((t) => t.key === picks[i].key) + 1 });
      sawIdeas([picks[i].key]);
    };
    const cards = [...row.children];
    if (typeof IntersectionObserver !== 'function') return cards.slice(0, rows).forEach(seen);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (io.unobserve(e.target), seen(e.target))), { threshold: 0.6 });
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seenKey]);
  const busy = useRef(false); // two quick taps make one app, not two
  const open = (e: Card, place: number) => {
    if (busy.current) return;
    sfx('pick');
    track('idea_tap', { key: e.key, place: place + 1, top: TOP_TEN.findIndex((t) => t.key === e.key) + 1 });
    tookIdea(e.key);
    // The first screen, with the idea in its box and what it could have under it: one more tap makes it (Julian's recording, 1 January 2027, 3:42: "you
    // shouldn't open instantly like that, there should be customizations available").
    if (STORE && !tooYoung(getSettings().age)) {
      holdWish(e.model ? MODEL_CARD[e.model].ask : e.words);
      return go('start');
    }
    const make = () => {
      holdWish(e.words);
      go('make', { k: uid() });
    };
    if (!e.model) return make();
    // Only where it would open locked do the plans come first, as from the list (Ready.tsx; off until plans are real).
    if (readyNeedsPlan(e.model)) {
      holdWish(e.words);
      return go('pay', { w: 'more' });
    }
    busy.current = opening = true;
    void makeReady(e.model).then((made) => {
      busy.current = false;
      if (!made) opening = false;
      if (made && getTools().some((t) => t.id === made)) return go('t/' + made, { fresh: '1' });
      toast('That one did not load. Check your signal and tap it again');
    });
  };
  return open;
}
/** The letter an app is known by: its name's first letter or number, or else its first sign whole. (Half an emoji was taken, and drew a broken one: 1 January 2027.) */
export const markLetter = (name: string): string => (/[\p{L}\p{N}]/u.exec(name)?.[0] || Array.from(name.trim())[0] || '•').toUpperCase();
export const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/** What an idea is called on its card: one name, three words at most. */
const NAMES: Record<string, string> = { van: 'Pack the van', bike: 'Bike parts', swim: 'Swim log', knit: 'Row counter', choir: 'Song words', 'kit-skincare': 'Skincare', 'kit-golf': 'Golf', 'kit-savings': 'Savings', 'kit-periods': 'Periods' };
const ideaName = (e: Card): string => NAMES[e.key] || (e.model ? cardOf(e.model).name : cap(e.words));

// ?feel=back (order H, 22 December 2026): after three days or more away, "4 days later", and their own apps wake one at a time. It is
// fetched only with the switch, at the start, and is not in the iPhone app (lib/feel.ts).
const back = import.meta.env.VITE_NATIVE !== '1' && feels('back') ? import('../pieces/Back') : null;
const Back = back && lazy(() => back);

/**
 * The library (0.20, Julian, 13 December: "not clean", "not super minimalist", the date "just extra text"): the name at
 * the top with a plain button for You, then every app as a wide card with a live peek inside it, the one opened last
 * first; the "Make me a…" bar at the bottom, in reach of the thumb. No second title, no date. The only colour on the page
 * is the apps'. Never icons in a grid, a dock or page dots, however many apps there are (Apple's rule 2.5.8; tests/library.py).
 */
function Library({ tools, ai }: { tools: Tool[]; ai: boolean }) {
  const lastId = useStore<string>('last-open', '');
  const newest = tools.slice().reverse();
  const last = newest.find((t) => t.id === lastId);
  const all = last ? [last, ...newest.filter((t) => t !== last)] : newest;
  useCalmFrame(useContext(Runs) !== 'off');
  const bans = useRef<HTMLDivElement>(null);
  const cards = useCards(tools, ai);
  useFades(bans);
  const gone = useGone().length > 0;
  const fit = useBanFit(bans, all.length, cards.length, (STORE && cards.length ? ALL : 0) + (gone ? TRAY : 0));
  // Arriving by a screen change, the page itself slides or rises into place: the cards do not rise in one by one as
  // well (two animations at once looked messy coming back from an app; Julian, 16 December).
  const [byMove] = useState(isMoving);
  useFirstPlans(all);
  return (
    <div className={cx('scr h-v2 h-lib2', byMove && 'is-moved')}>
      {/* The page behind the apps takes their colours (Julian, 14 December: "number 3"): a soft light from each of the
          first four, from different corners, on Everything's own black or white. */}
      <div className="h-glow" aria-hidden="true">
        {all.length > 0 &&
          [0, 1, 2, 3].map((i) => {
            const t = all[i % all.length];
            return <GlowSpot key={i} tool={t} at={i} />;
          })}
      </div>
      <div className="scr-body">
        <LibTop n={all.length}>
          {/* The cards are never seen awake before they are asleep, so the page waits the moment it takes to come. */}
          {Back && (
            <Suspense fallback={<i style={{ position: 'fixed', inset: 0, zIndex: 9, background: 'var(--paper)' }} />}>
              <Back tools={all} />
            </Suspense>
          )}
        </LibTop>
        <PlanLine /> {/* PAY: one line, only when there is something to know about the plan */}
        {/* Every app as a wide card with a live peek inside it, the list scrolling when there are more than fit. Never a
            grid of icons with names under them: that reads as a second home screen inside the iPhone, which Apple's review
            guideline 2.5.8 turns away ("apps that create alternate desktop/home screen environments"; Julian, 15 December). */}
        <i className="h-fade" aria-hidden="true" />
        <div className={cx('h-bans', 'n' + Math.min(all.length, 5), fit.small && 'is-small', STORE && 'has-opt')} ref={bans} style={fit.h ? ({ ['--banh' as string]: fit.h + 'px' } as React.CSSProperties) : undefined}>
          {all.map((t, i) => (
            <Fragment key={t.id}>
              <AppBanner tool={t} n={i} />
              {STORE && <CardOptions tool={t} />}
            </Fragment>
          ))}
          {STORE && cards.length > 0 && <PlainIdeas picks={cards} rows={fit.rows} n={all.length} />}
          {!STORE && fit.rows > 0 && <NextIdeas picks={cards} rows={fit.rows} w={fit.iw} h={fit.ih} tools={all} />}
          <Tray />
        </div>
        <i className="h-fade is-foot" aria-hidden="true" />
      </div>
      <HoldMenu />
      <LibFoot ai={ai} />
    </div>
  );
}

/** The library's "Make me a…" bar: it looks like the box, with the light going round it, and opens the describe screen. */
export function MakeBar() {
  const ref = useRef<HTMLButtonElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const runs = useContext(Runs);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
    runs !== 'off',
  );
  return (
    <button
      type="button"
      className="h-ask h-bar h-barbtn"
      ref={ref}
      aria-label="Make me a…"
      onClick={() => {
        sfx('pick');
        // The branded make page with the examples (Julian, 15 December: the bare describe page felt cut off from the app).
        launch(ref.current?.querySelector('.h-send'), () => go('start'));
      }}
    >
      <span className="k-dict-box">
        <span className="h-box">Make me a…</span>
      </span>
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
      <span className="h-send" aria-hidden="true">
        <SendArrow size={20} />
      </span>
    </button>
  );
}

/** What stands under the box for these words. Nothing there says that one of our own does it (Julian, 31 December 2026: "Why would we want them to know?"). */
function ideasFor(wish: string): Chip[] {
  return suggest(wish);
}
const HOLD = 600; // ms of quiet before they change while somebody speaks
/** The buttons hold still: while somebody speaks they wait for a pause, and one that still fits stays in the place it had
 *  (31 December 2026: they were dealt out afresh with every word heard, under a finger on its way to one). */
function useParts(wish: string): Chip[] {
  const [shown, setShown] = useState<{ wish: string; talking: boolean; ideas: Chip[] }>(() => ({ wish, talking: false, ideas: ideasFor(wish) }));
  const talking = beingSaid();
  const settle = (): typeof shown => {
    let next = ideasFor(wish);
    // A word or two spoken do not say yet what it is ("My nan"): until something is known, nothing is offered.
    if (talking && wish.trim() && !next.some((x) => x.part)) next = [];
    const at = shown.ideas.map((o) => next.find((n) => n.label === o.label));
    const kept = at.some(Boolean);
    if (!kept) return { wish, talking, ideas: next };
    const fresh = next.filter((n) => !at.includes(n));
    return { wish, talking, ideas: [...at.map((x) => x || fresh.shift()), ...fresh].filter((x): x is Chip => !!x).slice(0, 4) };
  };
  const waits = shown.wish !== wish && talking && shown.ideas.some((x) => x.part);
  useEffect(() => {
    if (!waits) return;
    const id = window.setTimeout(() => setShown(settle()), HOLD);
    return () => window.clearTimeout(id);
  }); // each word heard starts the wait again
  if ((shown.wish === wish && shown.talking === talking) || waits) return shown.ideas;
  const now = settle();
  setShown(now);
  return now.ideas;
}

/**
 * The first screen of a link with AI (also at #/start, to look at it on a phone that has apps). One phone, and a wish that types
 * itself, is sent and becomes the app on it, one real app after another (lib/rise.ts; 29 December 2026); under it the box. Once
 * they write, buttons that help finish the sentence: four very general starts, then new ones after every word.
 */
export function Start({ preview = false }: { preview?: boolean }) {
  const settings = {
    ...SETTINGS0,
    ...useStore<Partial<Settings>>('settings', SETTINGS0),
  };
  const tools = useTools();
  // In the App Store version what they had typed comes back with them from the ready-made apps.
  const [wish, setWish] = useState(() => (STORE ? takeWish() : ''));
  const making = useMaking();
  const [install, setInstall] = useState(false);
  const [installFirst] = useState(() => !NATIVE && !PREVIEW && isIOS() && !isStandalone()); // said once: a line that comes later pushes the phone smaller
  const [typing, setTyping] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // What the microphone says stands where "Tap to add" does, so nothing moves as it starts and stops (Julian's recording, 1 January 2027: the whole screen hopped
  // at each tap on it), and while it listens the screen is laid out as it is for writing, and no example is typed into the box.
  const [ear, setEar] = useState({ say: '', on: false });
  const show = useRise(root, wish, typing || ear.on);
  useCalmFrame(); // also loads the brand font
  useLayoutEffect(() => () => letGo(), []);
  const begin = (text: string) => {
    if (!text.trim()) return;
    if (STORE && vague(text)) return setMissed(true); // "an app": said here, where the box is
    if (needsCare(text)) return start(text); // to the numbers to call (Make.tsx), whether or not an app can be made just now
    if (!making.can && !opensAnyway(text)) return void making.again().then((ok) => ok && start(latest.current)); // asked once more; if not, the words stay
    start(text);
  };
  const [missed, setMissed] = useState(false);
  const bare = missed && vague(wish) && !!wish.trim();
  const latest = useRef(wish);
  latest.current = wish;
  const start = (text: string) => {
    if (!settings.seen) patchSettings({ seen: true });
    holdWish(text.trim().slice(0, 1200));
    go('make', { k: uid() });
  };
  // What is there only while they write goes out before its room closes, and a tap on the way to another screen closes nothing at all: that screen goes
  // as it stands (31 December 2026: the page was laid out anew, twice, just before it slid away).
  const asking = typing || !!ear.say || ear.on || !!wish.trim();
  const [ideas, setIdeas] = useState(asking);
  if (asking && !ideas) setIdeas(true);
  useEffect(() => {
    if (asking || !ideas) return;
    const t = window.setTimeout(() => isMoving() || setIdeas(false), 150);
    return () => window.clearTimeout(t);
  }, [asking, ideas]);
  const leave = (to: () => void) => {
    if (NATIVE) letGo = keyboardAway();
    to();
  };
  // The next app on the phone. Words of their own stay as they are; an example's words that stand in the box go on with the phone (1 January 2027).
  const turn = (dir: number) => {
    const to = show.step(dir);
    if (RISE_APPS.some((a) => a.words === wish.trim())) setWish(RISE_APPS[to].words);
  };
  const chips = useParts(wish);
  const many = useHowMany();
  const promise = promiseOn();
  return (
    <div className={cx('scr h-start h-v2 h-ri', ideas && 'is-asking', typing && 'is-typing', ideas && !asking && 'is-leaving')} ref={root}>
      <div className="ri-page" aria-hidden="true" />
      <div className="scr-body">
        <div className="h-top">
          <span className="h-brand">
            Everything<i aria-hidden="true" />
          </span>
          {tools.length > 0 && (
            <button type="button" className="h-lib" aria-label="Your apps" title="Your apps" onClick={() => leave(() => go('', undefined, true))}>
              <span>
                <LibIcon />
              </span>
            </button>
          )}
          {STORE && tools.length === 0 && <YouButton />}
        </div>
        <RiseStage at={show.at} onSwipe={turn} onTap={() => turn(1)} />
        {promise ? <h1 className="h-make h-promise">{PROMISE}</h1> : <h1 className="h-make">Make me a…</h1>}
        <AskBox wish={wish} setWish={setWish} hint={RISE_APPS[show.at].words} onGo={() => begin(wish)} onTyping={setTyping} onEmptySend={() => setWish(RISE_APPS[show.said()].words)} onSay={(say, on) => setEar({ say, on })} />
        <MakingLine making={making} typed={wish} />
        {/* The way to our own, whatever they said to the question about Claude (30 December 2026). Away while they write. */}
        {LIST32 && readyOpen() && !typing && !wish.trim() && (
          <button type="button" className="h-all" onClick={seeAll}>
            See all {many} tools for your day
          </button>
        )}
        {promise && !wish.trim() && (
          <ol className="h-steps" aria-label="How it works">
            {STEPS.map((t, i) => (
              <li key={t}>
                <b>{i + 1}</b>
                {t}
              </li>
            ))}
          </ol>
        )}
        {/* The buttons come once they are writing: until then the screen is one app and one box (29 December 2026). Say what they are for (Maxwell, 20 Dec:
            "it's unclear what the bottom four things are"). */}
        {ideas && (
        <>
        <p className={cx('h-chips-say', ear.say && 'k-dict-note', ear.on && 'is-on')} role={ear.say || bare ? 'status' : undefined}>{ear.say ? ear.say : bare ? 'Say in a few words what it should do.' : chips.length ? (wish.trim() ? 'Tap to add' : 'Or start with one of these') : STORE && wish.trim() ? isOpen(wish) ? 'Go on, and ideas come here' : 'Say what it is for, and ideas come here' : '\u00a0'}</p>
        {/* In the iPhone app a tap on one leaves the keyboard up, so a sentence can be built word by word (22 December 2026). */}
        <div className="h-chips h-chips-v2" role="group" aria-label="Ideas to finish the sentence" onMouseDown={(e) => e.preventDefault()}>
          {chips.map((c, i) => (
            <button
              key={c.label + i}
              type="button"
              className={cx('h-chip', c.wild && 'is-wild', c.part && 'is-part')}
              onClick={(e) => {
                sfx('tap');
                // A part says what their app is about, so only that one was tapped is counted.
                track('start_chip', { label: c.part ? 'part' : c.label.slice(0, 40), wild: !!c.wild, step: wish.trim() ? 'next' : 'start' });
                const box = root.current?.querySelector('textarea') || null;
                flyInto(e.currentTarget.lastElementChild, box, () => {
                  setWish(c.next);
                  requestAnimationFrame(() => box && (box.scrollTop = box.scrollHeight)); // what was added is in sight
                });
              }}
            >
              {c.part && <LineIcon name="plus" size={16} />}
              {!wish.trim() && !c.wild && (
                <span className="h-chip-ic" style={{ background: START_TINT[i] || '#8e8e93' }} aria-hidden="true">
                  <LineIcon name={START_ICON[i] || 'plus'} size={18} />
                </span>
              )}
              <span>{c.part ? c.label[0].toUpperCase() + c.label.slice(1) : c.label}</span>
            </button>
          ))}
        </div>
        </>
        )}
      </div>
      <div className="scr-foot h-foot">
        {/* No line about sharing here for now (Julian, 15 December: he wants to see it as the App Store would show it);
            the helping question, You and Privacy still say what is shared. */}
        {installFirst && (
          <button type="button" className="linkish h-install" onClick={() => setInstall(true)}>
            On an iPhone? Home screen first
          </button>
        )}
      </div>
      {!NATIVE && (
        <Sheet open={install} onClose={() => setInstall(false)} title="Home screen first">
          <p>
            Tap the Share button at the bottom of Safari, then <b>Add to Home Screen</b>. Then open it from the new icon and make your apps there.
          </p>
        </Sheet>
      )}
    </div>
  );
}
// The starts' icons, in the order of STARTERS: tracker, planner, timer, list. Line icons in the text colour: the only
// colour on this screen belongs to the apps that come (Julian, 13 December: "should be black and white").
const START_ICON = ['chart', 'calendar', 'timer', 'list'];
// Each in one of Apple's system colours on a small tile, as rows are in iPhone Settings (0.45, Julian, 16 December:
// the bottom half was "too bland").
const START_TINT = ['#34c759', '#ff9500', '#5856d6', '#ff2d55'];
if (START_ICON.length !== STARTERS.length) throw new Error('every start needs an icon');

/** The way to You before there is an app (the App Store version, 22 December 2026): the AI permission, our pages and our address have
 *  to be reachable from the first open. */
export function YouButton() {
  return (
    <button type="button" className="h-lib" aria-label="You and settings" title="You and settings" onClick={() => go('you')}>
      <span>
        <ProfileIcon />
      </span>
    </button>
  );
}

/** You and settings: a head and shoulders inside a thin circle, drawn in the text colour with nothing behind it (Julian,
 *  13 December: the grey circle it sat on "looks really not clean"). */
export function ProfileIcon() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="14" cy="14" r="11.2" />
      <circle cx="14" cy="11.6" r="3.7" />
      <path d="M7.2 21.6c1.6-2.6 4-3.9 6.8-3.9s5.2 1.3 6.8 3.9" />
    </svg>
  );
}

// The bookshelf (?lib=1, 23 December 2026, Julian's word for it): two books and one leaning, on a shelf. With ?lib=2 and 3 the two others he can
// pick from: one lying down with our dot on it, and a case with two shelves.
/** Your apps: a bookshelf, two books and a coral one leaning on them (Julian's pick D, 23 December 2026). Never four rounded squares: they are
 *  Apple's own mark for its App Library (its rule 5.2.5; 22 December 2026). */
export function LibIcon() {
  return (
    <svg className="lib-ic" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <g fill="currentColor">
        <rect x="2.4" y="3.4" width="4.5" height="17.2" rx="1.25" />
        <rect x="8.4" y="7.4" width="4.5" height="13.2" rx="1.25" />
      </g>
      <rect className="lib-ic-lean" x="14.9" y="3.5" width="4.5" height="17.2" rx="1.25" transform="rotate(-14 17.15 12.1)" />
    </svg>
  );
}

/**
 * The light that goes round the box, drawn on a canvas so its tail fades smoothly: 90 short pieces, each a little
 * brighter than the one behind it, moving at an even speed all the way round. (0.15 drew it as twelve overlapping
 * dashes, and on a phone the steps between them showed as blocks.) With less motion asked for, a faint still ring.
 */
export function useBeam(box: () => HTMLElement | null, canvas: () => HTMLCanvasElement | null, on = true) {
  useEffect(() => {
    if (!on) return; // nobody sees it
    const el = box();
    const cv = canvas();
    const ctx = cv?.getContext('2d');
    if (!el || !cv || !ctx) return;
    const BLEED = 3; // the canvas reaches a little past the box so the line is never clipped
    const LAP = 9000; // one lap, in milliseconds
    const TAIL = 0.32; // the share of the way round that the tail covers
    const N = 90;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let colour = '#ff5a3c';
    let raf = 0;
    let t0 = 0;
    let painted = 0;
    // The outline of the box's border, walked by distance: four straight sides and four quarter circles.
    let segs: { len: number; at: (u: number) => [number, number] }[] = [];
    let total = 1;
    const shape = () => {
      w = el.offsetWidth;
      h = el.offsetHeight;
      dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round((w + BLEED * 2) * dpr);
      cv.height = Math.round((h + BLEED * 2) * dpr);
      cv.style.width = w + BLEED * 2 + 'px';
      cv.style.height = h + BLEED * 2 + 'px';
      const i = 0.8; // on the middle of the 1px border
      const field = (el.querySelector('input, textarea, .h-box') as HTMLElement | null) || el; // the corner of the field itself
      const r = Math.min(parseFloat(getComputedStyle(field).borderTopLeftRadius) || 22, h / 2);
      const R = r - i;
      const arc = (cx: number, cy: number, a0: number) => (u: number): [number, number] => {
        const a = a0 + (u * Math.PI) / 2;
        return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      };
      const line = (x0: number, y0: number, x1: number, y1: number) => (u: number): [number, number] => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
      const q = (Math.PI * R) / 2;
      segs = [
        { len: w - 2 * r, at: line(r, i, w - r, i) },
        { len: q, at: arc(w - r, r, -Math.PI / 2) },
        { len: h - 2 * r, at: line(w - i, r, w - i, h - r) },
        { len: q, at: arc(w - r, h - r, 0) },
        { len: w - 2 * r, at: line(w - r, h - i, r, h - i) },
        { len: q, at: arc(r, h - r, Math.PI / 2) },
        { len: h - 2 * r, at: line(i, h - r, i, r) },
        { len: q, at: arc(r, r, Math.PI) },
      ];
      total = segs.reduce((s, g) => s + Math.max(0, g.len), 0) || 1;
      colour = getComputedStyle(cv).color || colour;
    };
    const point = (s: number): [number, number] => {
      let d = ((s % total) + total) % total;
      for (const g of segs) {
        if (g.len <= 0) continue;
        if (d <= g.len) return g.at(d / g.len);
        d -= g.len;
      }
      return segs[0].at(0);
    };
    const paint = (now: number) => {
      // It stands still while two screens change places: every new picture of it would have the whole page taken again in the middle of the slide.
      if (isMoving() && painted) return void (raf = requestAnimationFrame(paint));
      if (!t0) t0 = now;
      if (now - painted > 1000) {
        colour = getComputedStyle(cv).color || colour; // follows a switch to dark mode
        painted = now;
      }
      ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
      ctx.clearRect(-BLEED, -BLEED, w + BLEED * 2, h + BLEED * 2);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      if (still) {
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        for (let k = 0; k <= 160; k++) {
          const [x, y] = point((total * k) / 160);
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
        return;
      }
      const head = (((now - t0) % LAP) / LAP) * total;
      const tail = total * TAIL;
      const step = tail / N;
      for (let k = 0; k < N; k++) {
        const a = head - tail + k * step;
        const f = (k + 1) / N;
        ctx.globalAlpha = 0.95 * f * f; // fades in smoothly from nothing to the bright head
        const [x0, y0] = point(a);
        const [x1, y1] = point(a + step / 2);
        const [x2, y2] = point(a + step + 0.15); // a hair of overlap, so no seam shows between pieces
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      raf = requestAnimationFrame(paint);
    };
    shape();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => shape()) : null;
    ro?.observe(el);
    raf = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The box, with the light going round it, the microphone and the arrow. */
function AskBox({ wish, setWish, hint, onGo, onTyping, onEmptySend, onSay }: { onSay: (say: string, listening: boolean) => void; wish: string; setWish: (w: string) => void; hint: string; onGo: () => void; onTyping: (on: boolean) => void; onEmptySend: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
  );
  const ready = wish.trim().length > 0;
  const [cut, setCut] = useState(false);
  const put = (next: string) => {
    const r = wishThatFits(next, wish);
    setCut(r.cut);
    setWish(r.text);
  };
  return (
    <>
    <div className={cx('h-ask', ready && 'is-ready')} ref={ref} onFocus={(e) => e.target.matches('textarea') && onTyping(true)} onBlur={(e) => e.target.matches('textarea') && onTyping(false)}>
      <DictField className="h-box" multiline value={wish} onChange={put} max={WISH_BOX} placeholder={hint} label="Make me a" onSay={onSay} />
      <span className="ri-type" aria-hidden="true" />
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
      {/* (Pressing it takes nothing from the box before the tap is through: the page was laid out anew under the finger, and in Safari on a computer the tap was lost.) */}
      <button type="button" className="h-send" aria-label="Make it" data-empty={!ready || undefined} onMouseDown={(e) => e.preventDefault()} onClick={(e) => (justEnded() ? undefined : ready ? launch(e.currentTarget, onGo) : onEmptySend())}>
        <SendArrow size={22} />
      </button>
    </div>
    {cut && ready && (
      <p className="wish-cut" role="status">
        {WISH_CUT}
      </p>
    )}
    </>
  );
}

/** The coral arrow: one that flies away when tapped, a trail behind it, and one that rises back into its place. */
function SendArrow({ size }: { size: number }) {
  const a = (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </svg>
  );
  return (
    <span className="h-arrows">
      {a('h-ar h-ar-go')}
      {a('h-ar h-ar-back')}
    </span>
  );
}

/** The keyboard has its room back (lib/native.ts): called when the first screen has gone. */
let letGo = (): void => undefined;
/** The start of the journey (Julian, 15 December: "the arrow flying away"): the button dips, the arrow launches with a
 *  trail and a ring of light, a fresh arrow rises into its place, then the next screen. From the videos: anticipation,
 *  a motion trail, follow through and overshoot. Where motion is reduced, it goes at once. */
export function launch(btn: Element | null | undefined, then: () => void) {
  const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!btn || slow || !moves()) return then();
  if (btn.classList.contains('is-launch')) return;
  btn.classList.add('is-launch');
  if (NATIVE) void haptic('medium'); // felt as the wish is sent, and again as it leaves (Julian, 1 January 2027: nothing was heard or felt)
  if (NATIVE) letGo = keyboardAway();
  window.setTimeout(() => {
    if (NATIVE) void haptic('light');
    const at = location.hash;
    then();
    if (location.hash === at) letGo(); // they stay here: it could not be made just now
  }, 480); // the arrow has left the button by then
  window.setTimeout(() => btn.classList.remove('is-launch'), 1300);
}

/** A written app's tile, after Wabi: an icon in the app's own colours and font, its first letter as the mark. */
function AppTile({ tool }: { tool: Tool }) {
  const html = useAppPage(tool.id);
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const picked = useStore<string | null>('app-accent:' + tool.id, null);
  const c = conceptOf(html.slice(0, 1500)).colours;
  const bg = c[0] || '#1d1d1f';
  const acc = shownAccent(picked, html) || (c[1] && c[1] !== bg ? c[1] : inkOn(bg));
  const font = fontById(fontId);
  if (font) loadFont(font);
  const mark = markLetter(tool.name);
  return (
    <span className="h-tile" style={{ background: bg, color: acc, fontFamily: font ? `'${font.display}', ui-serif, Georgia, serif` : undefined }} aria-hidden="true">
      {mark}
    </span>
  );
}
