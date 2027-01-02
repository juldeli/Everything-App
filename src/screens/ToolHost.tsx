// The frame around every tool: its name, a way home, and a menu to change or remove it.
import { customise } from '../lib/units';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MAKER, NATIVE, STORE } from '../config';
import { aiOn, holdFix, needsCare, useAi } from '../lib/ai';
import { alertsName, alertsOff, followAlerts, hasAlerts, isOver, losesAlerts, turnAlerts } from '../lib/alerts';
import { SkipDays } from '../pieces/SkipDays';
import { ClockInk, haptic, mayTell, REMINDER_TIMES, type Reminder, setReminder, timeText } from '../lib/native';
import { type Reason, sendReport, useHidden } from '../lib/report';
import { forWhom, losesWhenChanged, mayRemind } from '../lib/host';
import { STRIP, appBrought, appHtml, appSetup, conceptOf, contrast, holdAsk, ideasOf, inkOn, peekDoc, prevHtml, saveAppHtml, takeAsk, undoApp, whileOpen } from '../lib/make';
import { useRoom } from '../lib/room';
import { feels } from '../lib/feel';
import { filmed } from '../lib/film';
import { fontById } from '../lib/fonts';
import { drawn, isPlan, keptAs, planRemind, useKept } from '../lib/plans';
import { sortOf } from '../lib/kinds';
import { matchSent } from '../lib/match';
import { featuresOf, offOf, withOff } from '../lib/features';
import { read, remove, useStore, write } from '../lib/store';
import { kindTold } from '../lib/brings';
import { keep, withoutName } from '../lib/keep';
import { kitOf, withKit } from '../lib/kit';
import { go, goAs, type Route, useSettled } from '../lib/router';
import { moveMark, stillNow, useStill } from '../lib/still';
import { StillFrame } from '../pieces/Still';
import { saveTool, useTools } from '../lib/tools';
import { fixStep, useFreeFix, useTry } from '../lib/try';
import { PAYS } from '../lib/plan';
import { getSettings, ownName, track } from '../lib/track';
import { type AppsOff, OFF_KEY, appIsOff } from '../lib/off';
import { modelIdOf, tourOf } from '../lib/tour';
import { cx, uid } from '../lib/util';
import { isStuck } from '../lib/guard';
import { AppFrame, type AppLook, type HostInset, type HostItem } from '../pieces/AppFrame';
import { CareWords } from './Builder';
import { dropReveal, type Handed, takeReveal, useCalmFrame } from './Journey';
import { drawBall } from '../ui/keepy';
import { useWhole } from '../ui/whole';
import { CUST, custom } from '../lib/askpics';
import { MENUS } from '../lib/menus';
import { AppMenu, menuColours } from '../pieces/AppMenu';
import { AiMade, useAiMade } from '../pieces/AiMade';
import { takeAway } from '../pieces/Tray';
import { TellUs, mayWrite } from '../pieces/Idea';
import { LeftNote } from '../pieces/Left';
import { RemoveSheet } from '../pieces/RemoveSheet';
import { Versions } from '../pieces/Versions';
import { HiddenApp, ReportSheet } from '../pieces/Report';
import { Lockable } from './Locked';
import { SafeWords } from './Safe';
import { Brief } from '../pieces/Brief';
import { Cards } from '../pieces/Cards';
import { Habits } from '../pieces/Habits';
import { Log } from '../pieces/Log';
import { Tasks } from '../pieces/Tasks';
import { Tracker } from '../pieces/Tracker';
import { AI_DEF } from '../recipe/plan';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { Blob, I, IconBtn, Sheet, Slab, Switch, TextSheet, toast } from '../ui/kit';

// "Not quite right?" on the strip (orders B, 21 December 2026). Only where there are plans: the iPhone app holds none of it while they are off.
if (PAYS) void import('../freefix.css');

// The app's own side margin, so Home lines up with the left edge of the app's name: a kit page says it by its density
// (airy is 20), and a written page usually sets --side or a 20px edge itself; 16 otherwise.
const sideOf = (html: string) => {
  const head = html.slice(0, 20000);
  if (/data-density="airy"/.test(head)) return 20;
  const m = /--side\s*:\s*(\d{2})px/.exec(head);
  const n = m ? +m[1] : 16;
  return n >= 12 && n <= 24 ? n : 16;
};

/** PAY: one of their apps, or the page in its place while it is locked (screens/Locked.tsx, 22 December 2026). */
export function ToolHost({ tool, route }: { tool: Tool; route: Route }) {
  return (
    <Lockable tool={tool}>
      <OpenTool tool={tool} route={route} />
    </Lockable>
  );
}

function OpenTool({ tool, route }: { tool: Tool; route: Route }) {
  const made = useAiMade(tool);
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [fix, setFix] = useState(false);
  const [wish, setWish] = useState(false);
  const [report, setReport] = useState(false);
  const [remind, setRemind] = useState(false);
  const [care, setCare] = useState(false);
  const rem = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  const { remSays } = useNotes(rem);
  useTapSheets(tool.cfg.kind !== 'app');

  useEffect(() => {
    track('tool_open', {
      def: tool.def,
      kind: tool.cfg.kind,
      age_days: Math.floor((Date.now() - tool.made) / 86400000),
      fresh: route.q.fresh === '1',
      ...(tool.cfg.kind === 'app' ? kindTold(modelIdOf(appHtml(tool.id)) || read('app-kind:' + tool.id, 'other')) : {}),
    });
  }, [tool.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => filmed(tool.id), [tool.id]); // left: with ?film=1 its tips may come from now on

  const edit = (scope: 'setup' | 'look') => go('new', { k: uid(), edit: tool.id, scope });
  // A tool the AI built, and any of the app's own logs, can be sent to the AI with a few words on
  // what to change. What has been logged is kept. Only offered while this link may use AI.
  const canFix = aiOn() && (tool.def === AI_DEF ? !!tool.plan : tool.cfg.kind === 'log');
  const askFit = tool.fit === undefined && Date.now() - tool.made < 2 * 86400000;
  const answerFit = (fit: 'yes' | 'no', how?: string) => {
    saveTool({ ...tool, fit });
    track('fit_answer', { def: tool.def, answer: fit, fix: how || null });
  };

  const cfg = tool.cfg;
  // In the App Store version (22 December 2026) one report sheet serves every kind of app, and stays open over the line that
  // takes a reported app's place (pieces/Report.tsx).
  const [reporting, setReporting] = useState(false);
  const hidden = useHidden(tool.id);
  if (STORE && (hidden || NATIVE || cfg.kind === 'app'))
    return (
      <>
        {hidden ? <HiddenApp tool={tool} /> : <WrittenApp tool={tool} wish={cfg.kind === 'app' ? cfg.wish : ''} fresh={route.q.fresh === '1'} onReport={() => setReporting(true)} />}
        <ReportSheet tool={tool} open={reporting} onClose={() => setReporting(false)} />
      </>
    );
  // An app the AI wrote has a frame of its own: a slim bar with the way home, its name, and Change.
  // The iPhone app has no other kind (22 December 2026): the tools made by tapping are the web link's, and are left out of it.
  if (NATIVE || cfg.kind === 'app') return <WrittenApp tool={tool} wish={cfg.kind === 'app' ? cfg.wish : ''} fresh={route.q.fresh === '1'} />;
  return (
    // data-tap: a recording leaves out everything under the top bar (track.ts), because these tools draw what somebody saved
    // straight into this page (22 December 2026).
    <div className="scr" data-tap="1">
      <div className="scr-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        <div className="t-name">
          <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={34} />
          <span className="clip">{tool.name}</span>
        </div>
        <IconBtn
          label="Change or remove"
          onClick={() => {
            setSure(false);
            setMenu(true);
          }}
        >
          <I.dots />
        </IconBtn>
      </div>
      {askFit && (
        <div className="t-fit">
          <span>Is it what you wanted?</span>
          <Slab
            size="sm"
            tone="acc"
            onClick={() => {
              answerFit('yes');
              toast('Good. Enjoy it');
            }}
          >
            Yes
          </Slab>
          <Slab size="sm" onClick={() => setFix(true)}>
            Not quite
          </Slab>
        </div>
      )}

      {cfg.kind === 'tracker' && <Tracker tool={tool} cfg={cfg} />}
      {cfg.kind === 'habits' && <Habits tool={tool} cfg={cfg} />}
      {cfg.kind === 'cards' && <Cards tool={tool} cfg={cfg} />}
      {cfg.kind === 'tasks' && <Tasks tool={tool} cfg={cfg} />}
      {cfg.kind === 'brief' && <Brief tool={tool} cfg={cfg} />}
      {cfg.kind === 'log' && <Log tool={tool} cfg={cfg} />}

      <Sheet open={menu} onClose={() => setMenu(false)} title={tool.name}>
        <div className="t-menu">
          <Slab size="lg" onClick={() => edit('setup')}>
            <LineIcon name="sliders" size={22} /> Change how it works
          </Slab>
          <Slab size="lg" onClick={() => edit('look')}>
            <LineIcon name="pencil" size={22} /> Change its name and look
          </Slab>
          {canFix && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setWish(true);
              }}
            >
              <LineIcon name="chat" size={22} /> Ask for a change
            </Slab>
          )}
          {NATIVE && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setRemind(true);
              }}
            >
              <LineIcon name="bell" size={22} /> {remSays}
            </Slab>
          )}
          {tool.def === AI_DEF && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                STORE ? setReporting(true) : setReport(true);
              }}
            >
              <LineIcon name="flag" size={22} /> Report this tool
            </Slab>
          )}
          <AiMade on={made} />
          <Slab
            size="lg"
            sound="back"
            onClick={() => (setMenu(false), setSure(true))}
          >
            <I.trash /> Remove this tool
          </Slab>
        </div>
      </Sheet>

      <Sheet open={fix} onClose={() => setFix(false)} title="What is off?">
        <div className="t-menu">
          <Slab
            size="lg"
            onClick={() => {
              answerFit('no', 'works');
              edit('setup');
            }}
          >
            <LineIcon name="sliders" size={22} /> It works the wrong way
          </Slab>
          <Slab
            size="lg"
            onClick={() => {
              answerFit('no', 'look');
              edit('look');
            }}
          >
            <LineIcon name="eye" size={22} /> It does not look right
          </Slab>
          {/* Not under 13: it is a note to the maker, and nothing of theirs is ever sent (22 December 2026). */}
          {getSettings().age !== 'u13' && (
            <Slab
              size="lg"
              onClick={() => {
                setFix(false);
                setWish(true);
              }}
            >
              <LineIcon name="plus" size={22} /> Something is missing
            </Slab>
          )}
        </div>
      </Sheet>
      <TextSheet
        open={wish}
        onClose={() => setWish(false)}
        onSave={(text) => {
          // With no AI to notice what the words are about, they are looked at here (needsCare in ai.ts). Nothing is sent.
          if (!canFix && needsCare(text)) return (setWish(false), setCare(true));
          if (askFit) answerFit('no', canFix ? 'ai' : 'missing');
          setWish(false);
          if (canFix) {
            // The builder waits for the AI and then asks the changed tool's questions.
            holdFix(tool.id, text);
            return go('new', {
              k: uid(),
              edit: tool.id,
              scope: 'setup',
              fix: 1,
            });
          }
          track('request', { text, at: 'fit:' + tool.def });
          toast(getSettings().track ? 'Sent. Thank you' : 'Not sent, because sharing is off under You');
        }}
        title={canFix ? 'What should change?' : 'What is missing?'}
        placeholder={canFix ? 'For example: also record assists' : 'Say it in a few words'}
        maxLength={canFix ? 100 : 140}
        cta={canFix ? 'Change it' : 'Send'}
        dictate={canFix}
        note={canFix ? `This goes to our AI, which changes your tool${getSettings().track ? `, and to ${MAKER}` : ''}. What you have logged is kept.` : getSettings().track ? `This goes to ${MAKER}, who can add it.` : 'Sharing is off under You, so this goes nowhere until you turn it on.'}
      />
      <Sheet open={care} onClose={() => setCare(false)} title="Not one for this app">
        <CareWords />
        <Slab tone="acc" size="lg" onClick={() => setCare(false)}>
          OK
        </Slab>
      </Sheet>
      <ReportFlow open={report} onClose={() => setReport(false)} what="tool" name={tool.name} body={() => JSON.stringify(tool.plan || tool.cfg)} />
      {STORE && <ReportSheet tool={tool} open={reporting} onClose={() => setReporting(false)} />}
      <RemoveSheet
        name={tool.name}
        open={sure}
        onClose={() => setSure(false)}
        onGo={() => {
          track('tool_removed', { def: tool.def, age_days: Math.floor((Date.now() - tool.made) / 86400000) });
          goAs('', () => takeAway(tool));
        }}
      />
      {NATIVE && <ReminderSheet open={remind} onClose={() => setRemind(false)} tool={tool} />}
    </div>
  );
}

/** While a tool made by tapping is open, its sheets are left out of a recording too. They hang from the app's own element,
 *  outside the tool, so that element carries the mark (track.ts reads it). */
function useTapSheets(on: boolean): void {
  useLayoutEffect(() => {
    const app = document.getElementById('app');
    if (!on || !app) return;
    app.dataset.tapSheets = '1';
    return () => void delete app.dataset.tapSheets;
  }, [on]);
}

const NO_REMINDERS: Record<string, Reminder> = {};

/** The Report button's questions: what is wrong, then it is sent. "Something else" asks for a few words first. */
function ReportFlow({ open, onClose, what, name, body }: { open: boolean; onClose: () => void; what: 'app' | 'tool'; name: string; body: () => string }) {
  const [words, setWords] = useState(false);
  const send = async (reason: Reason, note = '') => {
    onClose();
    setWords(false);
    const ok = await sendReport({ what, reason, name, body: body(), note });
    toast(ok ? `Sent. ${MAKER} reads every report` : 'It could not send. Check your connection and try again');
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title="What is wrong with it?">
        <div className="t-menu">
          <Slab size="lg" onClick={() => void send('harm')}>
            Something harmful or upsetting
          </Slab>
          <Slab size="lg" onClick={() => void send('broken')}>
            It does not work properly
          </Slab>
          <Slab
            size="lg"
            onClick={() => {
              onClose();
              setWords(true);
            }}
          >
            Something else
          </Slab>
          <p className="small muted">
            This sends the {what} itself to {MAKER}, who reads every report. Not what you saved in it.
          </p>
        </div>
      </Sheet>
      <TextSheet
        open={words}
        onClose={() => setWords(false)}
        onSave={(t) => void send('other', t)}
        title="What is wrong with it?"
        placeholder="Say it in a few words"
        maxLength={300}
        multiline
        cta="Send report"
        note={`This sends the ${what} itself and your words to ${MAKER}. Not what you saved in it.`}
      />
    </>
  );
}

/** Whether the phone lets us say anything, read again each time they come back, which may be from its Settings (29 December 2026). With a
 *  reminder set and notes turned off, one line says so, once; the menu says "off" for as long as it is. */
function useNotes(rem: Reminder | undefined): { notes: 'yes' | 'ask' | 'no'; remSays: string } {
  const [notes, setNotes] = useState<'yes' | 'ask' | 'no'>('yes');
  useEffect(() => {
    if (!NATIVE) return;
    const see = () =>
      void (
        document.hidden ||
        mayTell().then((x) => {
          setNotes(x);
          if (x === 'yes') return remove('notes-told');
          if (!rem || read('notes-told', false)) return;
          write('notes-told', true);
          toast(x === 'no' ? 'Your daily reminder can’t reach you. Turn on notifications for Everything in Settings' : 'Your daily reminder is off on this phone. Set it again in the menu');
        })
      );
    see();
    document.addEventListener('visibilitychange', see);
    return () => document.removeEventListener('visibilitychange', see);
  }, [rem]);
  return { notes, remSays: `Daily reminder${rem ? `: ${notes === 'yes' ? timeText(rem) : 'off'}` : ''}` };
}

/** A daily reminder for any tool, from the iPhone app itself (an app the AI wrote cannot reach notifications). */
function ReminderSheet({ open, onClose, tool }: { open: boolean; onClose: () => void; tool: Tool }) {
  const now = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  const own = !!now && !REMINDER_TIMES.some((x) => x.at.h === now.h && x.at.m === now.m);
  const [any, setAny] = useState('');
  const start = now ? `${String(now.h).padStart(2, '0')}:${String(now.m).padStart(2, '0')}` : '18:00';
  useEffect(() => setAny(''), [open]);
  const typed = /^(\d\d):(\d\d)/.exec(any || start);
  const set = async (at: Reminder | null) => {
    onClose();
    const ok = await setReminder(tool, at && now?.skip ? { ...at, skip: now.skip } : at); // another time: the days they skipped stay skipped
    if (!ok) return toast('Notifications are off for this app. You can turn them on in your phone’s Settings');
    track('reminder_set', { def: tool.def, on: !!at, h: at ? at.h : null });
    toast(at ? `Every day at ${timeText(at)}` : 'No reminder');
  };
  return (
    <Sheet open={open} onClose={onClose} title="Daily reminder">
      <div className="t-menu">
        {now && open && <SkipDays tool={tool} at={now} />}
        {REMINDER_TIMES.map((x) => (
          <Slab key={x.label} size="lg" tone={now && now.h === x.at.h && now.m === x.at.m ? 'acc' : 'card'} onClick={() => void set(x.at)}>
            {x.label}, {timeText(x.at)}
          </Slab>
        ))}
        {/* The phone's own clock (the wheels of an iPhone), as its Reminders app has it. It tells of each turn, so nothing is set until Set is tapped. */}
        <div className={'t-any' + (own ? ' is-on' : '')}>
          <label>
            <span>Another time</span>
            <input type="time" value={any || start} onChange={(e) => setAny(e.target.value || start)} aria-label="Another time" />
          </label>
          <Slab size="sm" tone="acc" onClick={() => typed && void set({ h: +typed[1], m: +typed[2] })}>
            Set
          </Slab>
        </div>
        {now && (
          <Slab size="lg" sound="back" onClick={() => void set(null)}>
            No reminder
          </Slab>
        )}
      </div>
    </Sheet>
  );
}

const NO_IDEAS: string[] = [];
/** While a written app is open, the phone's own top bar (theme-color) takes the app's background; put back on leaving. */
/** rgb(…) or #hex as #rrggbb, or '' (a see-through colour is no colour). */
function hexOf(c: string): string {
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  const m = c.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/i);
  if (!m) return '';
  if (m[4] !== undefined && parseFloat(m[4]) < (m[4].endsWith('%') ? 99 : 0.99)) return '';
  return '#' + [m[1], m[2], m[3]].map((x) => Math.max(0, Math.min(255, Math.round(+x))).toString(16).padStart(2, '0')).join('');
}
function useThemeColour(colour: string) {
  useEffect(() => {
    if (!/^#[0-9a-f]{3,8}$/i.test(colour)) return;
    const metas = [...document.querySelectorAll('meta[name="theme-color"]')] as HTMLMetaElement[];
    const was = metas.map((m) => m.content);
    metas.forEach((m) => (m.content = colour));
    return () => metas.forEach((m, i) => (m.content = was[i]));
  }, [colour]);
}
const shade = (): string => (document.documentElement.dataset.dark === '1' ? 'dark' : 'light');

/* ---------- the reveal with a feel of its own (?feel=reveal, order H, 22 December 2026), from Balatro ----------
   Each of their answers lands with a knock and the whole app feels it; then the drawn phone grows until it is the phone in their hand.
   Section 5.3 of the research called refs has every time and distance. It is a layer over the new app: the first moments of it are the
   wait's own (showIt in Journey.tsx), it goes on from the very same picture, and the app itself loads underneath. */
const REVEAL = !NATIVE && feels('reveal'); // where it is used, !NATIVE stands beside it as well: only then is the whole of it left out of the iPhone app
const SETTLE = 'cubic-bezier(.32, .72, 0, 1)'; // travels and stops
const ARRIVE = 'cubic-bezier(.2, .8, .2, 1)'; // comes in
const LAND = 'cubic-bezier(.34, 1.4, .64, 1)'; // a hit, a little past its place
const FALL = 'cubic-bezier(.55, 0, 1, .45)'; // the ball, dropping
const GROW = 460;
const PULL = 220; // points of a finger, for the whole way

/** When each thing happens, from the moment the last part landed: with fewer answers the gaps close up, the longest first. */
function revealTimes(answers: number): { lands: number[]; name: number; ball: number; go: number; end: number } {
  const gaps = [380, 320, 280].slice(3 - answers);
  let t = 980;
  const lands = gaps.map((g) => ((t += g), t - g));
  return { lands, name: t, ball: t + 340, go: t + 840, end: t + 1040 };
}

function Reveal({ o, name, doc, bg, ink, onOpen, onGone }: { o: Handed; name: string; doc: string; bg: string; ink: string; onOpen: (how: 'tap' | 'pull', skipped: boolean) => void; onGone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const el = <T extends HTMLElement>(c: string): T => (root.current as HTMLDivElement).querySelector('.' + c) as T;
  const phase = useRef<'play' | 'still' | 'open'>('play');
  const timers = useRef<number[]>([]);
  const moved = useRef<[HTMLElement, Keyframe][]>([]); // what moves, and how it stands when it has
  const skip = useRef({ at: 0, was: false });
  const pull = useRef<{ id: number; y: number; on: boolean; p: number } | null>(null);
  const calm = useRef(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [wide, setWide] = useState(0); // the picture is laid out as wide as the app will be, and drawn this much smaller
  const words = name.trim().split(' ');
  const stop = !/[.!?]$/.test(name.trim()); // a name with a mark of its own at the end needs no full stop
  const t = revealTimes(o.lines.length);
  useCalmFrame(); // our own look before anything here is measured: the screen around this one asks for it only after

  // What is on the way is put in its place, quickly or (0) at once.
  const still = (ms = 120) => {
    if (phase.current !== 'play') return;
    phase.current = 'still';
    timers.current.forEach((x) => window.clearTimeout(x));
    for (const [e, to] of moved.current) {
      const now = getComputedStyle(e);
      const from: Keyframe = { transform: now.transform, opacity: now.opacity, clipPath: now.clipPath };
      e.getAnimations().forEach((a) => a.cancel());
      if (ms && !document.hidden) e.animate([from, { transform: 'none', clipPath: from.clipPath, ...to }], { duration: ms, easing: ARRIVE });
    }
  };

  useLayoutEffect(() => {
    const r = root.current as HTMLDivElement;
    const at0 = o.from ? 480 : 520; // where in it this screen begins; with no wait before it, the screen opens first, the phone in its place
    const slow = calm.current;
    document.documentElement.dataset.rv = o.from ? 'cut' : 'on'; // for as long as it is up (feel.css; and anything that must wait for it)
    // The name as large as it can be in two lines, and only then is the phone measured.
    const h = el('fl-rv-name');
    for (const size of r.clientHeight > 700 ? [40, 36, 32, 28, 24] : [32, 28, 24]) {
      h.style.fontSize = size + 'px';
      h.style.lineHeight = size + 4 + 'px';
      if (h.scrollWidth <= h.clientWidth + 1 && h.scrollHeight <= 2 * (size + 4) + 4) break;
    }
    const phone = el('fl-rv-phone');
    const box = r.getBoundingClientRect();
    const p = phone.getBoundingClientRect();
    const dot = stop ? el('fl-rv-dot') : null;
    const d = dot?.getBoundingClientRect(); // where the ball ends: before the name is made larger to land, or it flies past the screen's edge
    // The same phone as in the wait, only nearer or further: its edge and its corners are in the same proportion.
    const seen = o.from?.phone.w || 249;
    phone.style.setProperty('--edge', (5 * p.width) / seen + 'px');
    phone.style.setProperty('--round', (32 * p.width) / seen + 'px');
    const edge = () => parseFloat(getComputedStyle(phone).borderLeftWidth); // as the screen really draws it
    setWide((p.width - 2 * edge()) / box.width);

    const play = (e: HTMLElement | null, frames: Keyframe[], ms: number, at: number, easing: string, to: Keyframe = {}) => {
      if (!e) return;
      const fade: Keyframe[] = [{ opacity: frames[0].opacity ?? 0 }, { opacity: frames[frames.length - 1].opacity ?? 1 }]; // less motion: it only comes, or goes
      e.animate(slow ? fade : frames, { duration: slow ? 150 : ms, delay: Math.max(0, at - at0), easing: slow ? 'linear' : easing, fill: 'both' });
      moved.current.push([e, to]);
    };
    const later = (at: number, f: () => void) => void timers.current.push(window.setTimeout(f, Math.max(0, at - at0)));

    // 480: the phone comes out from behind the board, or from the foot of the wait's stage, and draws in to its whole shape.
    const veil = el('fl-rv-veil');
    if (o.from) {
      const f = o.from;
      const v = veil.getBoundingClientRect();
      play(phone, [{ transform: `translate(${f.phone.x - p.left}px, ${f.phone.y - p.top}px) scale(${f.phone.w / p.width})` }, { transform: 'none' }], 420, 480, SETTLE);
      if (!slow) play(veil, [{ clipPath: `inset(-60px -60px ${v.bottom - (f.cut - (f.fade ? 20 : 0))}px)` }, { clipPath: 'inset(-60px -60px -60px)' }], 420, 480, SETTLE, { clipPath: 'inset(-60px)' });
      const slot = el('fl-rv-slot');
      slot.style.top = f.cut - box.top + 'px';
      if (!f.fade) play(slot, [{ transform: 'none', opacity: 1 }, { transform: 'scaleX(0)', opacity: slow ? 0 : 1 }], 240, 480, SETTLE, { opacity: 0 });
    }

    // 900 on: "Made for you", their answers one by one, the name, the ball as its full stop, and the button.
    play(el('fl-rv-kick'), [{ opacity: 0 }, { opacity: 1 }], 160, 900, ARRIVE);
    const dip = (at: number, down: number, turn: number) => {
      if (slow) return;
      const e = el('fl-rv-dip');
      e.animate([{ transform: 'none' }, { transform: `translateY(${down}px) rotate(${turn}deg)`, offset: 0.4 }, { transform: 'none' }], { duration: 180, delay: Math.max(0, at - at0), easing: 'ease-out' });
      moved.current.push([e, {}]);
    };
    const hit = (at: number, how: 'light' | 'medium') => later(at + 120, () => void haptic(how));
    t.lands.forEach((at, i) => {
      play(r.querySelectorAll<HTMLElement>('.fl-rv-list li')[i], [{ opacity: 0, transform: 'translateY(28px) scale(1.08)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], 200, at, LAND);
      dip(at + 120, 3, i % 2 ? 0.8 : -0.8);
      hit(at, i > 1 ? 'medium' : 'light');
    });
    play(h, [{ opacity: 0, transform: 'scale(1.25)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], 240, t.name, ARRIVE);
    dip(t.name + 120, 5, 0);
    hit(t.name, 'medium');
    const b = o.from?.ball || null;
    const cv = el<HTMLCanvasElement>('fl-rv-ball');
    if (b) {
      const size = Math.ceil(b.r) * 2 + 4;
      cv.width = cv.height = size * 2;
      Object.assign(cv.style, { width: size + 'px', height: size + 'px', left: b.x - box.left - size / 2 + 'px', top: b.y - box.top - size / 2 + 'px' });
      const g = cv.getContext('2d');
      g?.setTransform(2, 0, 0, 2, size, size);
      if (g) drawBall(g, b.r, o.acc, b.turn);
      if (b.line) {
        const l = el('fl-rv-line');
        Object.assign(l.style, { left: b.line.x - box.left + 'px', top: b.line.y - box.top + 'px', width: b.line.w + 'px' });
        play(l, [{ opacity: 1 }, { opacity: 0 }], 140, t.ball, 'linear', { opacity: 0 });
      }
    }
    if (dot && d) {
      const to = { x: d.left + d.width / 2, y: d.top + d.height / 2 };
      const k = d.width / 2 / (b?.r || 20); // the ball ends as large as the full stop
      if (b) {
        const go = (q: { x: number; y: number }, s: number) => `translate(${q.x - b.x}px, ${q.y - b.y}px) scale(${s})`;
        // Where it waits for its moment: on its line, or, from the older game, out of the way of what lands.
        const last = el('fl-rv-go').getBoundingClientRect();
        const rest = b.line ? { x: b.x, y: b.y } : { x: last.right - b.r, y: last.top + last.height / 2 };
        const up = { x: rest.x + (to.x - rest.x) * 0.72, y: Math.min(to.y - 96, rest.y - 40) }; // it rises towards the name, and comes down on it
        const jump: Keyframe[] = [{ transform: go(rest, 1), opacity: 1, offset: 0, easing: ARRIVE }, { transform: go(up, (1 + k) / 2), opacity: 1, offset: 140 / 340, easing: FALL }, { transform: go(to, k), opacity: 1, offset: 0.999 }, { transform: go(to, k), opacity: 0, offset: 1 }];
        if (slow) play(cv, [{ opacity: 1 }, { opacity: 0 }], 150, t.ball, 'linear', { opacity: 0 });
        else if (b.line) play(cv, jump, 340, t.ball, 'linear', { opacity: 0 });
        else {
          const all = t.ball + 340 - 480;
          const aside: Keyframe[] = [{ transform: 'none', opacity: 1, offset: 0, easing: SETTLE }, { transform: go(rest, 1), opacity: 1, offset: 420 / all }];
          play(cv, [...aside, ...jump.map((f) => ({ ...f, offset: (all - 340 + (f.offset as number) * 340) / all }))], all, 480, 'linear', { opacity: 0 });
        }
      }
      if (slow) play(dot, [{ opacity: 0 }, { opacity: 1 }], 150, t.ball + 190, 'linear');
      else if (b) play(dot, [{ opacity: 0 }, { opacity: 1 }], 1, t.ball + 339, 'linear');
      else play(dot, [{ opacity: 0, transform: 'translateY(-90px)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }], 200, t.ball + 140, FALL);
      later(t.ball + 340, () => void haptic('knock'));
    } else if (b) play(cv, [{ opacity: 1 }, { opacity: 0 }], 150, t.ball, 'linear', { opacity: 0 });
    play(el('fl-rv-go'), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 200, t.go, ARRIVE);
    later(t.end, () => void (phase.current === 'play' && (phase.current = 'still')));

    // Looked away from, or turned round: it is all there when they are back, and nothing is played to nobody.
    const away = () => document.hidden && still(0);
    const turned = () => {
      still(0);
      setWide((phone.getBoundingClientRect().width - 2 * edge()) / r.clientWidth);
    };
    document.addEventListener('visibilitychange', away);
    window.addEventListener('resize', turned);
    if (document.hidden) still(0);
    return () => {
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('resize', turned);
      timers.current.forEach((x) => window.clearTimeout(x));
      delete document.documentElement.dataset.rv;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The phone's screen is white hot from the moment the design is swapped for the app itself, and cools once that is there to be seen.
  const born = useRef(Date.now());
  const cooled = useRef(false);
  const cool = () => {
    if (cooled.current || !root.current) return;
    cooled.current = true;
    const e = el('fl-rv-hot');
    e.style.opacity = '0';
    if (phase.current !== 'open') e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm.current ? 150 : 600, delay: Math.max(0, 60 - (Date.now() - born.current)), easing: ARRIVE, fill: 'backwards' });
  };
  useEffect(() => {
    const x = window.setTimeout(cool, 1400); // however slow the phone is
    return () => window.clearTimeout(x);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** How everything that moves stands when the phone is this far open: 0 is the reveal, 1 the app as it will be. */
  const stands = (k: number): [HTMLElement, Keyframe][] => {
    const r = (root.current as HTMLDivElement).getBoundingClientRect();
    const phone = el('fl-rv-phone');
    const drawn = phone.getBoundingClientRect();
    const by = new DOMMatrix(getComputedStyle(phone).transform).a || 1;
    const w = drawn.width / by;
    const stage = phone.parentElement as HTMLElement;
    const s0 = stage.getBoundingClientRect();
    const x = s0.left - r.left + (s0.width - w) / 2;
    const y = s0.top - r.top;
    const edge = parseFloat(getComputedStyle(phone).borderLeftWidth);
    const round = parseFloat(getComputedStyle(phone).getPropertyValue('--round'));
    // Its screen ends by covering all of theirs. A drawn phone is an iPhone's outside, a little shorter for its width than the screen of
    // one, so on a long phone it goes a hair past both sides; the picture in it lies exactly on the app itself either way.
    const s = Math.max(r.width / (w - 2 * edge), r.height / (drawn.height / by - 2 * edge));
    const past = ((w - 2 * edge) * s - r.width) / 2;
    const small0 = (w - 2 * edge) / r.width; // how small the app's picture is in the phone at rest; it ends at its own size
    const big = el('fl-rv-name');
    const strip = document.querySelector('.ap-hosted .hb-name') as HTMLElement;
    const q = strip.getBoundingClientRect();
    const under = document.querySelector('.ap-hosted > .ap-wrap')?.getBoundingClientRect();
    const page = (under?.top || q.bottom + 18) - r.top; // where the app's own page starts
    // The picture fills the drawn phone, and ends as high as the app will be, so a tab bar or a round + at its foot ends on the app's own.
    const tall = (drawn.height / by - 2 * edge) / small0;
    const foot = under?.height || r.height - page;
    const size = parseFloat(getComputedStyle(big).fontSize);
    const small = parseFloat(getComputedStyle(strip).fontSize) / size;
    const at = { x: big.offsetLeft, y: big.offsetTop };
    const one = big.offsetHeight < size * 1.7; // one line is the strip's name exactly; two fade as they get there
    const go = 1 - Math.min(1, k / 0.35);
    return [
      [phone, { transform: `translate(${(-edge * s - past - x) * k}px, ${(-edge * s - y) * k}px) scale(${1 + (s - 1) * k})`, borderRadius: round * (1 - k) + 'px' }],
      [el('fl-rv-scr'), { borderRadius: Math.max(0, round - edge) * (1 - k) + 'px' }],
      [el('fl-rv-page'), { transform: `translate(${(past / s) * k}px, ${(page / s) * k}px) scale(${small0 + (1 / s - small0) * k})`, height: tall + (foot - tall) * k + 'px' }],
      [big, { transform: `translate(${(q.left - r.left - at.x) * k}px, ${(q.top - r.top + q.height / 2 - at.y - ((size + 4) / 2) * small) * k}px) scale(${1 + (small - 1) * k})`, color: k < 0.5 ? o.ink : ink || o.ink, opacity: one ? 1 : go }],
      [el('fl-rv-kick'), { opacity: go }],
      ...[...(root.current as HTMLDivElement).querySelectorAll<HTMLElement>('.fl-rv-list li, .fl-rv-dot')].map((e): [HTMLElement, Keyframe] => [e, { opacity: go }]),
      [el('fl-rv-go'), { opacity: go }],
    ];
  };
  const put = (k: number) => {
    for (const [e, st] of stands(k)) Object.assign(e.style, st);
  };
  /** What hid the phone's foot behind the board has done its work: from here on the phone is larger than that, and may not be cut. */
  const unveil = () => el('fl-rv-veil').getAnimations().forEach((a) => a.cancel());

  /** Open it, from wherever a finger had brought it. */
  const open = (how: 'tap' | 'pull') => {
    if (phase.current === 'open') return;
    still(0);
    phase.current = 'open';
    onOpen(how, skip.current.was);
    cool();
    void haptic('light');
    const r = root.current as HTMLDivElement;
    const fade = (ms: number) => {
      const a = r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'linear', fill: 'forwards' });
      a.onfinish = onGone;
      window.setTimeout(onGone, ms + 400); // a page that is not being drawn ends nothing
    };
    if (calm.current || document.hidden) return fade(200);
    unveil();
    const from = pull.current?.p || 0;
    const now = stands(from);
    const end = stands(1);
    r.style.pointerEvents = 'none';
    let met = false;
    const meet = () => {
      if (met) return;
      met = true;
      void haptic('medium'); // its edges are the phone's now
      // The app has been loading under this since the phone was whole. Should it not be there yet, its picture stays a little.
      const t0 = Date.now();
      const see = () => (document.querySelector('.ap-hosted .ap-frame.is-loaded') || Date.now() - t0 > 2500 ? fade(80) : void window.setTimeout(see, 60));
      see();
    };
    now.forEach(([e, a], i) => {
      const words = 'opacity' in a && e !== el('fl-rv-name') && !e.classList.contains('fl-rv-dot');
      e.style.transformOrigin = '0 0';
      const m = e.animate([a, end[i][1]], { duration: words ? 120 : GROW, easing: words ? 'linear' : SETTLE, fill: 'forwards' });
      if (!i) m.onfinish = meet; // the phone: when it has really grown, because on a slow one the first step of a movement comes late
    });
    window.setTimeout(meet, GROW + 700); // a page that is not being drawn ends nothing
  };

  const down = (e: React.PointerEvent) => {
    if (phase.current === 'open') return;
    pull.current = { id: e.pointerId, y: e.clientY, on: false, p: 0 }; // a new touch takes the place of an old one
  };
  const move = (e: React.PointerEvent) => {
    const d = pull.current;
    if (!d || d.id !== e.pointerId || phase.current === 'open' || calm.current) return;
    const up = d.y - e.clientY;
    if (!d.on) {
      if (up < 10) return;
      d.on = true;
      d.y -= 10;
      still(0);
      unveil();
      cool();
      root.current?.setPointerCapture(e.pointerId);
      for (const [x] of stands(0)) (x.getAnimations().forEach((a) => a.cancel()), (x.style.transformOrigin = '0 0'));
    }
    d.p = Math.max(0, Math.min(1, (d.y - e.clientY) / PULL));
    put(d.p);
  };
  const lift = (e: React.PointerEvent) => {
    const d = pull.current;
    if (!d || d.id !== e.pointerId || phase.current === 'open') return;
    if (!d.on) {
      pull.current = null;
      if (phase.current !== 'play' || e.type === 'pointercancel') return;
      skip.current = { at: Date.now(), was: true };
      return still(); // a tap anywhere puts everything in its place
    }
    if (d.p > 0.35 && e.type !== 'pointercancel') return open('pull');
    const now = stands(d.p);
    const back = stands(0);
    pull.current = null;
    now.forEach(([x, a], i) => {
      Object.assign(x.style, back[i][1]);
      x.animate([a, back[i][1]], { duration: 400, easing: SETTLE });
    });
  };

  const dark = inkOn(o.bg) !== '#111111';
  return (
    <div
      ref={root}
      className={cx('ap-reveal is-feel', dark && 'is-dark')}
      role="dialog"
      aria-modal="true"
      aria-label={name + ' is ready'}
      style={{ ['--wbg' as string]: o.bg, ['--wink' as string]: o.ink, ['--wacc' as string]: o.acc } as React.CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={lift}
      onPointerCancel={lift}
    >
      <div className="fl-rv-stage">
        <div className="fl-rv-veil">
          <div className="fl-rv-dip">
            <span className="fl-rv-phone" data-phone aria-hidden="true">
              <span className="fl-rv-scr" style={{ background: bg || o.bg }}>
                <span className="fl-rv-page" style={{ width: `${wide ? 100 / wide : 100}%`, height: `${wide ? 100 / wide : 100}%`, transform: `scale(${wide || 1})` }}>
                  <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={doc} onLoad={cool} />
                </span>
                <i className="fl-rv-hot" />
              </span>
            </span>
          </div>
        </div>
      </div>
      <p className="fl-rv-kick">Made for you</p>
      <h2 className="fl-rv-name">
        {words.slice(0, -1).join(' ')}
        {/* never one word alone on the last line: the iPhone's engine does not balance a line with the ball in it (22 December 2026) */}
        {words.length > 1 && (words.length > 2 && (words[words.length - 2] + words[words.length - 1]).length <= 17 ? '\u00a0' : ' ')}
        <span className="fl-rv-last">
          {words[words.length - 1]}
          {stop && <i className="fl-rv-dot" aria-hidden="true" />}
        </span>
      </h2>
      {o.lines.length > 0 && (
        <ul className="fl-rv-list" data-own>
          {o.lines.map((r) => (
            <li key={r} className={r.length > 34 ? 'is-long' : undefined}>
              <LineIcon name="check" size={18} />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="fl-rv-go" onClick={() => Date.now() - skip.current.at > 350 && open('tap')}>
        Open it
      </button>
      <i className="fl-rv-slot" aria-hidden="true" style={{ background: contrast(o.bg, '#000000') < 1.7 ? '#fff' : '#000' }} />
      <i className="fl-rv-line" aria-hidden="true" />
      <canvas className="fl-rv-ball" aria-hidden="true" />
    </div>
  );
}
/** The app as it stands in the drawn phone: its own page with what they brought in, as it will be under our strip, and standing still. */
function pictureOf(id: string, html: string): string {
  return peekDoc(forWhom(html), {}, appSetup(id), appBrought(id), fontById(read<string | null>('app-font:' + id, null)), read<string | null>('app-accent:' + id, null), {
    foot: true,
    head: "<script>document.documentElement.classList.add('in-strip')</" + 'script>' + (kitOf(html) ? '' : STRIP),
  });
}
/** The frame around an app the AI wrote: the way home, its name, its ideas, Change, and a short menu. The app fills the rest. */
function WrittenApp({ tool, wish, fresh = false, onReport }: { tool: Tool; wish: string; fresh?: boolean; onReport?: () => void }) {
  const made = useAiMade(tool);
  const [tell, setTell] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [both, setBoth] = useState(false); // the two versions, one over the other, before a change is taken back
  // Back from "Not now" to a change, or from the numbers to call: the box is open again with their words in it (22 December 2026).
  const [kept] = useState(() => takeAsk(tool.id));
  const [change, setChange] = useState(!!kept);
  const [partsOpen, setPartsOpen] = useState(false);
  const [report, setReport] = useState(false);
  const [remind, setRemind] = useState(false);
  const [safe, setSafe] = useState(false);
  const rem = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  const canChange = useAi();
  const { notes, remSays } = useNotes(rem);
  // The reveal (orders C4): once, over a fresh app, its name and up to three of their own answers, then one button.
  const [reveal, setReveal] = useState<string[] | null>(() => (fresh && !REVEAL ? read<string[] | null>('app-reveal:' + tool.id, null) : null));
  // ?feel=reveal: the reveal above, once, from what the wait has just handed over. The app loads under it from when its phone is whole.
  const [rv, setRv] = useState<Handed | null>(() => (!NATIVE && REVEAL && fresh ? takeReveal(tool.id) : null));
  const [under, setUnder] = useState(!rv);
  const rvFrom = useRef(Date.now());
  useEffect(() => {
    if (NATIVE || !REVEAL || !rv) return;
    dropReveal();
    const x = window.setTimeout(() => setUnder(true), rv.from ? 420 : 0);
    return () => window.clearTimeout(x);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const endReveal = () => {
    remove('app-reveal:' + tool.id);
    setReveal(null);
    track('app_reveal', { lines: reveal ? reveal.length : 0 });
  };
  // Their first app on trial (orders B): the paywall comes once they have used it, never mid-action.
  const toolCount = useTools().length;
  const sheetsOpen = useRef(false);
  // Nor over the sheets the app opens (AppFrame.tsx): what is being pasted in, or the photo being chosen, would be lost with the screen.
  const stored = useKept(tool.id); // its page, or the description it is drawn from (lib/plans.ts)
  const saved = useTry(tool.id, stored, toolCount, () => sheetsOpen.current || !!document.querySelector('.k-sheet'), toast);
  // While they try it, the strip asks whether it is right, and one fix is free (lib/try.ts).
  const notRight = useFreeFix(tool.id);
  useRoom(menu || change || partsOpen); // the keyboard, and scrolling, on the web link
  sheetsOpen.current = menu || sure || change || partsOpen || report || remind || safe || !!reveal || !!rv;
  // The sheets around the app (change, the menu, ideas, report) are Everything's own, in black and white (0.19). The bar
  // above it wears the app's own background and text colour, so it reads as the top of their app rather than a strip laid
  // over it, while its buttons keep Everything's shapes and places (0.21, Julian, 13 December: the black or white bar
  // "stands out kind of weirdly"). The phone's own top bar takes the app's colour too while it is open.
  const html = drawn(stored);
  // What the app really shows at its top (reported by the frame: its own page colour, dark mode included), else its note.
  // In the iPhone app it opens in the colour it had the last time, light or dark, so it never changes a moment after (22 December 2026).
  const [tops] = useState(() => (NATIVE ? read<Record<string, string>>('app-top:' + tool.id, {}) : {}));
  const [look, setLookRaw] = useState<AppLook>(() => {
    // The colour at the top of its last picture, which is what comes out of the card with it: it came with a white strip over a blue app, and turned blue at the end
    // (31 December 2026).
    const seen = stillNow(tool.id, moveMark(html, read<string | null>('app-font:' + tool.id, null), read<string | null>('app-accent:' + tool.id, null)))?.tint;
    return { bg: seen || tops[shade()] || '', s: false, n: false };
  });
  useEffect(() => {
    if (!NATIVE || !look.bg || look.s || tops[shade()] === look.bg) return;
    tops[shade()] = look.bg;
    write('app-top:' + tool.id, { ...tops });
  }, [look.bg, look.s]); // eslint-disable-line react-hooks/exhaustive-deps
  // The strip keeps the colour the app shows at its top before it is scrolled, so it never changes as a coloured part
  // of the app passes under it (Julian, 15 December).
  // `top`: the page knows what this very list showed before it was scrolled, which is another colour than the last one after a blue screen over it
  // is closed (30 December 2026: Flashcards' strip stayed blue over a white set).
  const setLook = (l: AppLook) => setLookRaw((o) => (l.s && o.bg && !l.top ? { ...l, bg: o.bg } : l));
  const apBg = hexOf(look.bg) || conceptOf(html.slice(0, 1500)).colours[0] || '';
  // A ready-made app's parts (lib/features.ts): switched on and off here in a tap, no AI.
  const parts = featuresOf(html);
  const off = offOf(html);
  // Any app can be changed, our own too (row 7.2 of tests/launch.md, narrowed on 23 December 2026: Julian, on his iPhone, "all the handmade apps
  // don't let you customize the app"). The first change makes it theirs; the page in the build stays as it came.
  const canAsk = canChange;
  // Switched off for everyone (lib/off.ts): the app shows a line in its place (AppFrame.tsx), and can be removed or reported
  // but not changed, because a changed app is another page, which the list does not know.
  const shut = appIsOff(tool, stored, useStore<AppsOff>(OFF_KEY, null));
  // May the phone offer a daily reminder? Its kind says (lib/brings.ts). A described app holds no word of its kind, so its wish does.
  const daily = useMemo(() => {
    if (!NATIVE || !isPlan(stored)) return NATIVE && mayRemind(html);
    const near = matchSent(wish);
    return planRemind(near.sure ? near.ids[0] : '', sortOf({ kind: '', sort: '' }, wish));
  }, [stored, html, wish]);
  // Alerts at a thing's own time (lib/alerts.ts): on for the kinds that have them, and one tap to turn them off.
  const ended = NATIVE && menu && isOver(html, read('d:' + tool.id, {}));
  const warns = losesWhenChanged(html) + (alertsOff(tool.id) ? '' : losesAlerts(html)); // what a change would take, said under the box
  const alertRow = NATIVE && hasAlerts(html) ? { icon: 'bell', label: `${alertsName(html)}: ${alertsOff(tool.id) || notes === 'no' ? 'off' : 'on'}`, press: () => {
    if (notes === 'no') return setMenu(false), toast('Turn on notifications for Everything in Settings');
    const on = alertsOff(tool.id);
    turnAlerts(tool.id, on);
    setMenu(false);
    // On means that the phone lets us: with notifications turned off in its Settings it would be a promise nobody keeps.
    void followAlerts(tool, html, read('d:' + tool.id, {}), true).then((ok) => toast(!on ? 'Alerts are off' : ok ? 'Alerts are on' : 'Turn on notifications for Everything in Settings'));
  } } : null;
  const apInk = apBg ? inkOn(apBg) : '';
  useThemeColour(rv ? '' : apBg);
  useCalmFrame();
  // Undo (lib/make.ts): the app is closed, put back, and opened again with what is saved in it as it is then.
  const [undoing, setUndoing] = useState<{ then: () => boolean | 'data' } | null>(null);
  useEffect(() => whileOpen(tool.id, (then) => setUndoing({ then })), [tool.id]);
  useEffect(() => {
    if (!undoing) return;
    const how = undoing.then();
    setUndoing(null);
    if (how === 'data') toast('Put back, with what was saved in it before the change. Undo again to return');
  }, [undoing]);
  const picture = useMemo(() => (!NATIVE && REVEAL && rv ? pictureOf(tool.id, html) : ''), [rv]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ideas the AI had for them, one tap each (made as a change, which is quick when it can be done as edits).
  const used = useStore<string[]>('app-ideas-used:' + tool.id, NO_IDEAS);
  const hidden = useStore<boolean>('app-ideas-off:' + tool.id, false);
  const ideas = canChange && !hidden ? ideasOf(html).filter((x) => !used.includes(x)) : NO_IDEAS;
  const addIdea = (idea: string, n: number) => {
    track('app_idea', { n, how: 'add' });
    keep('idea', { tool: tool.id, words: idea, data: { n } });
    write('app-ideas-used:' + tool.id, [...used, idea]);
    holdAsk(tool.id, idea);
    go('make', { edit: tool.id, k: uid() });
  };
  /** Puts the version before the last change back, from whichever sheet is open. Nothing where there is none. */
  const undoRow = (close: () => void) =>
    prevHtml(tool.id) ? (
      <Slab
        size="lg"
        className="hb-undo"
        onClick={() => {
          close();
          setBoth(true);
        }}
      >
        <I.undo /> Undo the last change
      </Slab>
    ) : null;
  // The home bar (0.43, Julian, 15 December): one capsule of glass floating at the top right, over the app itself, so
  // there is no strip of its own with empty space beside it, and nothing changes colour as the app scrolls under it.
  // A page that leaves room for it (every ready-made app, and AI apps that say so) runs from the top; an older page
  // starts just below it, on a strip of its own top colour.
  // Julian, 15 December, 21:30: keep the bar as a strip, so the app always starts below it with room above.
  const roomy = false;
  const capRef = useRef<HTMLDivElement>(null);
  const scrRef = useRef<HTMLDivElement>(null);
  const settled = useSettled();
  // Once its page is up it stays up while a screen moves (23 December 2026): on its way back into its card it is still the app that is seen.
  const begun = useRef(false);
  if (settled) begun.current = true;
  // How it looked the last time (lib/still.ts), where it is about to be: the screen grows into place with the app already in it, and the
  // app itself fades in over that once it is up (23 December 2026: the page was empty until well after the move).
  const mark = useMemo(() => moveMark(html, read<string | null>('app-font:' + tool.id, null), read<string | null>('app-accent:' + tool.id, null)), [html]); // eslint-disable-line react-hooks/exhaustive-deps
  const still = useStill(tool.id, mark);
  const [was] = useState(() => (still && !shut && !rv && !isStuck(tool.id) ? still.strip : '')); // as it was on the way in: one taken meanwhile changes nothing here
  const [isUp, setIsUp] = useState(false);
  // Just made or just changed, there is no picture of it yet, and the page only comes in over the wait, in its place: nothing slides that
  // the app could hold up, so it starts at once and is there about as soon as the page is.
  const [early] = useState(() => !was && document.documentElement.dataset.vt === 'fade');
  const [inset, setInset] = useState<HostInset | null>(() => ({ top: 56, cap: canChange ? 170 : 104 }));
  useLayoutEffect(() => {
    const c = capRef.current;
    const w = scrRef.current;
    if (!c || !w) return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const f = w.querySelector('.ap-frame')?.getBoundingClientRect() || w.getBoundingClientRect();
      const next = { top: Math.round(r.bottom - f.top + 4), cap: Math.round(f.right - r.left + 8) };
      setInset((o) => (o && o.top === next.top && o.cap === next.cap ? o : next));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    ro.observe(w);
    return () => ro.disconnect();
  }, [roomy, canChange]);
  const [items, setItems] = useState<HostItem[]>([]);
  const cmd = useRef<((op: string, v: unknown) => void) | null>(null);
  // While Customise stands under the app no tip comes up over what is being changed, and one that is up goes. (Until 24 December 2026 the page
  // took any low window for that, so turning the phone on its side ended a tip for good.)
  // Nor does one stay while a sheet of ours is open (30 December 2026: with the gear used under a tip, it stood over the app's settings and lit up "Delete everything").
  const lying = partsOpen || change || menu || sure || report || remind || safe;
  useEffect(() => cmd.current?.('under', lying), [lying]);
  // The first-time tips (lib/tour.ts), all of them again, at the next quiet moment once the sheet has closed.
  const tour = tourOf(html);
  const tipsAgain = () => {
    if (!tour) return;
    write('app-tour:' + tool.id, []);
    filmed(tool.id);
    // Not while a sheet of ours is still sliding away over the app (23 December 2026): the first tip started under it.
    // Looked for in ten pictures in a row: a sheet that closes is off the page for a moment before it comes back to slide away (ui/kit.tsx), and
    // on a slow phone that moment outlasts any clock (26 December 2026: twice in the cloud a tip came up 0.4 s before the sheet had gone).
    let clear = 0;
    const tell = (): void => {
      clear = document.querySelector('.k-sheet-wrap') ? 0 : clear + 1;
      if (clear < 10) window.requestAnimationFrame(tell);
      else cmd.current?.('tour', tour);
    };
    tell();
    track('app_tour', { how: 'again', model: modelIdOf(html) || 'ai' });
  };
  const nameRef = useWhole(tool.name); // whole at any length, on the bar over the app
  const glassDark = apBg ? apInk !== '#111111' : false;
  return (
    <div ref={scrRef} className={cx('scr ap ap-hosted', roomy ? 'is-roomy' : 'is-strip')} style={apBg ? { background: apBg, ['--apbg' as string]: apBg } : undefined}>
      <ClockInk dark={rv ? inkOn(rv.bg) !== '#111111' : apBg ? apInk !== '#111111' : null} />
      <div className={cx('ap-hb', glassDark && 'is-dark')} style={apBg ? { ['--apink' as string]: apInk } : undefined}>
        {/* The app's name on the left, so that corner is never empty, and the app no longer repeats it (Julian, 16 December). */}
        {STORE ? (
          <span className="hb-id">
            <span className="hb-name" ref={nameRef} data-cap="115">{tool.name}</span>
          </span>
        ) : (
          <span className="hb-name" ref={nameRef} data-cap="115">{tool.name}</span>
        )}
        {/* A tap on any of these ends a tip that is up, whatever it opens. */}
        <div ref={capRef} className="hb-cap" role="group" aria-label="This app" onClickCapture={() => (cmd.current?.('under', true), cmd.current?.('under', lying))}>
          {!shut && (canAsk || parts.length > 0) && (
            // "Customise": the word for reshaping the app, chosen over Change and Improve (Julian, 16 December).
            // While they try their first app the same place says "Not quite right?" (orders B): as large, so nothing moves as it comes or goes.
            <button
              type="button"
              className={cx('hb-change', PAYS && notRight && 'ff')}
              onClick={() => {
                if (PAYS && notRight && canAsk) return fixStep('open'), setChange(true);
                parts.length ? setPartsOpen(true) : setChange(true);
              }}
            >
              {PAYS && notRight ? (
                <>
                  <span className="ff-room" aria-hidden="true">
                    {customise()}
                  </span>
                  <span className="ff-say">Not quite right?</span>
                </>
              ) : (
                customise()
              )}
            </button>
          )}
          <button
            type="button"
            className="hb-more hb-gear"
            aria-label="Settings"
            onClick={() => {
              // Everything's own menu, with the app's settings as the first thing in it: an app that says it has settings must not be able to
              // stand in front of Report and Remove (row 3.1 of tests/launch.md). On the web link too since 24 December 2026: there the gear
              // opened the app's settings, and "Show the tips again" was nowhere in 34 of 35 apps. (?menus=0 is as it was.)
              const own = STORE || MENUS ? undefined : items.find((x) => x.label === 'Settings');
              if (own) return cmd.current?.('tap', own.id);
              setSure(false);
              setMenu(true);
            }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M9.9 4.6 10.1 2.0 13.9 2.0 14.1 4.6 15.8 5.3 17.8 3.6 20.4 6.2 18.7 8.2 19.4 9.9 22.0 10.1 22.0 13.9 19.4 14.1 18.7 15.8 20.4 17.8 17.8 20.4 15.8 18.7 14.1 19.4 13.9 22.0 10.1 22.0 9.9 19.4 8.2 18.7 6.2 20.4 3.6 17.8 5.3 15.8 4.6 14.1 2.0 13.9 2.0 10.1 4.6 9.9 5.3 8.2 3.6 6.2 6.2 3.6 8.2 5.3Z" /><circle cx="12" cy="12" r="3.2" /></svg>
          </button>
          <span className="hb-sep" aria-hidden="true" />
          <button type="button" className="hb-home" aria-label="Home" onClick={() => go('')}>
            <svg viewBox="236 270 548 484" width="26" height="23" aria-hidden="true"><path fill="currentColor" d="M256.12 737.28V286.72H582.78V382.78H369.07V455.99H547.73V547.04H369.07V641.22H587.16V737.28Z" /><circle className="hb-dot" cx="701.2" cy="670.6" r="66.6" /></svg>
          </button>
        </div>
      </div>
      {/* The app's page starts once the screen has finished growing into place, like an iPhone showing an app's launch
          screen in its own colour first, so the animation never stutters (0.49). */}
      {was && !isUp && <StillFrame className="ap-last" page={was} wait />}
      {(settled || early || begun.current) && under && !undoing ? (
        <AppFrame under={!!was} onUp={() => setIsUp(true)} tool={tool} wish={wish} onSaved={saved} onLook={setLook} inset={roomy ? inset : null} onMenu={setItems} cmd={cmd} onHostOp={(op) => (op === 'report' ? (onReport ? onReport() : setReport(true)) : op === 'remove' ? setSure(true) : op === 'remind' && NATIVE && !isOver(html, read('d:' + tool.id, {})) ? setRemind(true) : undefined)} />
      ) : (
        <div className="ap-wrap ap-launch" aria-hidden="true" />
      )}
      {!NATIVE && REVEAL && rv && (
        <Reveal
          o={rv}
          name={tool.name}
          doc={picture}
          bg={apBg}
          ink={apInk}
          onOpen={(how, skip) => track('app_reveal', { lines: rv.lines.length, how, skip, secs: Math.round((Date.now() - rvFrom.current) / 100) / 10 })}
          onGone={() => setRv(null)}
        />
      )}
      {reveal && (
        <div className="ap-reveal" role="dialog" aria-label={tool.name + ' is ready'}>
          <div className="ap-rv-in" style={{ ['--rv' as string]: apBg || '#f2f2f7' } as React.CSSProperties}>
            <p className="ap-rv-kick">Made for you</p>
            <h2 className="ap-rv-name">{tool.name}</h2>
            {reveal.length > 0 && (
              <ul className="ap-rv-list" data-own>
                {reveal.map((r) => (
                  <li key={r}>
                    <LineIcon name="check" size={16} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" className="ap-rv-go" onClick={endReveal}>
              Open it
            </button>
          </div>
        </div>
      )}
      {MENUS && (
        <AppMenu
          tool={tool}
          open={menu}
          onClose={() => setMenu(false)}
          behind={scrRef}
          bg={apBg}
          note={STORE && <LeftNote id={tool.id} />}
          foot={<AiMade on={made} />}
          rows={[
            ...items.map((it) => ({ icon: /setting/i.test(it.label) ? 'sliders' : 'list', own: true, short: it.label === 'Settings' ? 'Options' : undefined, label: it.label === 'Settings' ? 'App settings' : it.label, press: () => (setMenu(false), cmd.current?.('tap', it.id)) })),
            ...(alertRow ? [alertRow] : []),
            ...(NATIVE && !ended && (rem || daily) ? [{ icon: 'bell', label: remSays, press: () => setRemind(true) }] : []),
            ...(mayWrite() ? [{ icon: 'chat', label: 'Send feedback', press: () => setTell(true) }] : []),
            ...(tour ? [{ icon: 'bulb', label: 'Show the tips again', short: 'Tips', press: () => (setMenu(false), tipsAgain()) }] : []),
          ]}
          safe={STORE ? { icon: 'shield', label: 'How your apps are kept safe', press: () => setSafe(true) } : undefined}
          undo={!shut && !!prevHtml(tool.id) ? () => setBoth(true) : undefined}
          onReport={() => (onReport ? onReport() : setReport(true))}
          onRemove={() => setSure(true)}
        />
      )}
      <TellUs tool={tool} open={tell} onClose={() => setTell(false)} />
      <RemoveSheet
        name={tool.name}
        open={sure}
        onClose={() => setSure(false)}
        onGo={() => {
          track('tool_removed', { def: tool.def, age_days: Math.floor((Date.now() - tool.made) / 86400000) });
          goAs('', () => takeAway(tool));
        }}
      />
      <Versions
        id={tool.id}
        open={both}
        onClose={() => setBoth(false)}
        onGo={() => {
          setBoth(false);
          setMenu(false);
          undoApp(tool.id);
          track('app_undo', {});
          toast('Put back. Undo again to return');
        }}
      />
      <Sheet open={menu && !MENUS} onClose={() => setMenu(false)} title={tool.name}>
        <div className={cx('t-menu', STORE && 'sh-menu sh-wrap')}>
          {STORE && <LeftNote id={tool.id} />}
          {items.filter((it) => STORE || it.label !== 'Settings').map((it) => (
            <Slab
              key={it.id}
              size="lg"
              onClick={() => {
                setMenu(false);
                cmd.current?.('tap', it.id);
              }}
            >
              <LineIcon name={/setting/i.test(it.label) ? 'sliders' : 'list'} size={22} /> <span data-own>{it.label === 'Settings' ? 'App settings' : it.label}</span>
            </Slab>
          ))}
          {!shut && !!prevHtml(tool.id) && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setBoth(true);
              }}
            >
              <I.undo /> Undo the last change
            </Slab>
          )}
          {alertRow && (
            <Slab size="lg" onClick={alertRow.press}>
              <LineIcon name="bell" size={22} /> {alertRow.label}
            </Slab>
          )}
          {NATIVE && !ended && (rem || daily) && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setRemind(true);
              }}
            >
              <LineIcon name="bell" size={22} /> {remSays}
            </Slab>
          )}
          {tour && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                tipsAgain();
              }}
            >
              <LineIcon name="bulb" size={22} /> Show the tips again
            </Slab>
          )}
          {STORE && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setSafe(true);
              }}
            >
              <LineIcon name="shield" size={22} /> How your apps are kept safe
            </Slab>
          )}
          <Slab
            size="lg"
            onClick={() => {
              setMenu(false);
              onReport ? onReport() : setReport(true);
            }}
          >
            <LineIcon name="flag" size={22} /> Report this app
          </Slab>
          <AiMade on={made} />
          <Slab
            size="lg"
            sound="back"
            className="t-danger"
            onClick={() => (setMenu(false), setSure(true))}
          >
            <I.trash /> Remove this app
          </Slab>
        </div>
      </Sheet>
      {/* Customise (Julian's pick, 23 December 2026): the two sheets under this as one, with the app above it (pieces/Customise.tsx). Null with ?cust=0. */}
      {custom({ tool, open: partsOpen || change, onClose: () => (setPartsOpen(false), setChange(false)), parts, canAsk, ideas, said: kept, fixing: !!(PAYS && notRight), onSend: PAYS ? () => void (notRight && fixStep('sent')) : () => undefined, warns, onIdea: (n) => (track('app_idea', { n, how: 'add' }), keep('idea', { tool: tool.id, words: ideas[n], data: { n } }), write('app-ideas-used:' + tool.id, [...used, ideas[n]])) })}
      <TextSheet
        open={change && !CUST}
        onClose={() => setChange(false)}
        onSave={(text) => {
          setChange(false);
          if (PAYS && notRight) fixStep('sent');
          holdAsk(tool.id, text);
          go('make', { edit: tool.id, k: uid() });
        }}
        title={PAYS && notRight ? 'What is not right?' : 'What should change?'}
        initial={kept}
        placeholder={PAYS && notRight ? 'Say what is wrong in your own words, all of it at once. This fix is free.' : 'Say it in your own words. For example: make it brighter, add a weekly chart, let me sort by date.'}
        maxLength={600}
        multiline
        cta={STORE || isPlan(stored) ? 'Change it' : 'Rewrite it'}
        dictate
        note={
          STORE
            ? `Your words and the app go to Claude, which makes the change. What you saved in it is not sent and stays as it is. ${warns}You can undo the change.`
            : isPlan(stored)
            ? 'This goes to our AI, which makes the change. What you saved in it is not sent and stays as it is. You can undo the change.'
            : 'This goes to our AI, which rewrites your app while you watch. What you have saved in it is kept, and you can undo the change.'
        }
        extra={
          !(PAYS && notRight) && (ideas.length > 0 || prevHtml(tool.id)) ? (
            <div className="ap-idealist">
              {ideas.length > 0 && <p className="ap-ideas-h">Or tap an idea</p>}
              {(prevHtml(tool.id) ? ideas.slice(0, 2) : ideas).map((x, i) => (
                // A ready-made app's ideas are what they asked for while it was made, their own words among them; the rest are the AI's.
                <Slab key={x} size="lg" className="hb-idea" data-own={modelIdOf(html) ? '' : undefined} onClick={() => (setChange(false), addIdea(x, i))}>
                  <LineIcon name="bulb" size={20} /> {x}
                </Slab>
              ))}
              {ideas.length > 0 && (
                <button
                  type="button"
                  className="ap-ideas-off"
                  onClick={() => {
                    track('app_idea', { how: 'hide' });
                    write('app-ideas-off:' + tool.id, true);
                  }}
                >
                  Hide these ideas
                </button>
              )}
              {/* Always here: on the web link the gear opens the app's own settings, so somebody whose app had ideas could not find
                  it (22 December 2026). Beside it stand two ideas at most, so that the sheet still fits the smallest phone. */}
              {undoRow(() => setChange(false))}
            </div>
          ) : undefined
        }
      />
      <Sheet open={partsOpen && !CUST} onClose={() => setPartsOpen(false)} title={customise()}>
        <div className="ap-parts">
          <p className="ap-parts-h">In your app</p>
          <div className="ap-parts-list">
            {parts.map((f) => {
              const on = !off.includes(f.id);
              return (
                <div key={f.id} className="ap-part">
                  {f.icon ? (
                    <span className="ap-part-i">
                      <LineIcon name={f.icon} size={20} />
                    </span>
                  ) : (
                    <span className="ap-part-i" />
                  )}
                  <span className="ap-part-t">
                    <b>{f.label}</b>
                    {f.say && <small>{f.say}</small>}
                  </span>
                  <Switch
                    on={on}
                    label={f.label}
                    onChange={(v) => {
                      const now = appHtml(tool.id);
                      const was = offOf(now);
                      saveAppHtml(tool.id, withOff(now, v ? was.filter((x) => x !== f.id) : [...was, f.id]));
                      track('app_part', { model: modelIdOf(html) || 'ai', id: f.id, on: v });
                    }}
                  />
                </div>
              );
            })}
          </div>
          {canAsk && (
            <Slab size="lg" className="ap-parts-ask" onClick={() => (setPartsOpen(false), setChange(true))}>
              <LineIcon name="pencil" size={20} /> Say what to change
            </Slab>
          )}
          {!STORE && undoRow(() => setPartsOpen(false))}
          {tour && (
            <button type="button" className="ap-tips-again" onClick={() => (setPartsOpen(false), tipsAgain())}>
              Show the tips again
            </button>
          )}
        </div>
      </Sheet>
      {/* A name they typed "stays on this phone" (Journey.tsx), so a report carries the name the AI gave it (22 December 2026). */}
      {STORE && (
        <Sheet open={safe} onClose={() => setSafe(false)} title="How your apps are kept safe" full look={MENUS ? { className: 'mn-sheet mn-over', style: menuColours(apBg, '') } : undefined}>
          <div className="sh-body sh-wrap">
            <SafeWords />
          </div>
        </Sheet>
      )}
      {!STORE && <ReportFlow open={report} onClose={() => setReport(false)} what="app" name={ownName(tool) ? tool.o.given || '' : tool.name} body={() => withKit(withoutName(tool, keptAs(tool.id)).html)} />}
      {NATIVE && <ReminderSheet open={remind} onClose={() => setRemind(false)} tool={tool} />}
    </div>
  );
}
