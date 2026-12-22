// The frame around every tool: its name, a way home, and a menu to change or remove it.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MAKER, NATIVE, STORE } from '../config';
import { aiOn, holdFix, needsCare, useAi } from '../lib/ai';
import { ClockInk, REMINDER_TIMES, type Reminder, setReminder, timeText } from '../lib/native';
import { type Reason, sendReport, useHidden } from '../lib/report';
import { mayRemind, ours } from '../lib/host';
import { appHtml, conceptOf, holdAsk, ideasOf, inkOn, prevHtml, saveAppHtml, takeAsk, undoApp } from '../lib/make';
import { drawn, isPlan, keptAs, planRemind, useKept } from '../lib/plans';
import { sortOf } from '../lib/kinds';
import { match } from '../lib/match';
import { featuresOf, offOf, withOff } from '../lib/features';
import { read, remove, useStore, write } from '../lib/store';
import { keep, withoutName } from '../lib/keep';
import { kitOf, withKit } from '../lib/kit';
import { go, type Route, useSettled } from '../lib/router';
import { removeTool, saveTool, useTools } from '../lib/tools';
import { useTry } from '../lib/try';
import { getSettings, ownName, track } from '../lib/track';
import { type AppsOff, OFF_KEY, appIsOff } from '../lib/off';
import { modelIdOf, tourOf } from '../lib/tour';
import { cx, uid } from '../lib/util';
import { AppFrame, type AppLook, type HostInset, type HostItem } from '../pieces/AppFrame';
import { CareWords } from './Builder';
import { useCalmFrame } from './Journey';
import { AiMade } from '../pieces/AiMade';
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
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [fix, setFix] = useState(false);
  const [wish, setWish] = useState(false);
  const [report, setReport] = useState(false);
  const [remind, setRemind] = useState(false);
  const [care, setCare] = useState(false);
  const rem = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  useTapSheets(tool.cfg.kind !== 'app');

  useEffect(() => {
    track('tool_open', {
      def: tool.def,
      kind: tool.cfg.kind,
      age_days: Math.floor((Date.now() - tool.made) / 86400000),
      fresh: route.q.fresh === '1',
    });
  }, [tool.id]); // eslint-disable-line react-hooks/exhaustive-deps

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
              <LineIcon name="bell" size={22} /> Daily reminder{rem ? `: ${timeText(rem)}` : ''}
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
          <Slab
            size="lg"
            sound="back"
            onClick={() => {
              if (!sure) return setSure(true);
              track('tool_removed', {
                def: tool.def,
                age_days: Math.floor((Date.now() - tool.made) / 86400000),
              });
              if (rem) void setReminder(tool, null);
              removeTool(tool.id);
              go('', undefined, true);
              toast('Removed');
            }}
          >
            <I.trash /> {sure ? 'Tap again to remove it and its data' : 'Remove this tool'}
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

/** A daily reminder for any tool, from the iPhone app itself (an app the AI wrote cannot reach notifications). */
function ReminderSheet({ open, onClose, tool }: { open: boolean; onClose: () => void; tool: Tool }) {
  const now = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  const set = async (at: Reminder | null) => {
    onClose();
    const ok = await setReminder(tool, at);
    if (!ok) return toast('Notifications are off for this app. You can turn them on in your phone’s Settings');
    track('reminder_set', { def: tool.def, on: !!at, h: at ? at.h : null });
    toast(at ? `Every day at ${timeText(at)}` : 'No reminder');
  };
  return (
    <Sheet open={open} onClose={onClose} title="Daily reminder">
      <div className="t-menu">
        {REMINDER_TIMES.map((x) => (
          <Slab key={x.label} size="lg" tone={now && now.h === x.at.h && now.m === x.at.m ? 'acc' : 'card'} onClick={() => void set(x.at)}>
            {x.label}
          </Slab>
        ))}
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
/** The frame around an app the AI wrote: the way home, its name, its ideas, Change, and a short menu. The app fills the rest. */
function WrittenApp({ tool, wish, fresh = false, onReport }: { tool: Tool; wish: string; fresh?: boolean; onReport?: () => void }) {
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  // Back from "Not now" to a change: the box is open again with their words in it (the App Store version, 22 December 2026).
  const [kept] = useState(() => (STORE ? takeAsk(tool.id) : ''));
  const [change, setChange] = useState(!!kept);
  const [partsOpen, setPartsOpen] = useState(false);
  const [report, setReport] = useState(false);
  const [remind, setRemind] = useState(false);
  const [safe, setSafe] = useState(false);
  const rem = useStore<Record<string, Reminder>>('reminders', NO_REMINDERS)[tool.id];
  const canChange = useAi();
  // The reveal (orders C4): once, over a fresh app, its name and up to three of their own answers, then one button.
  const [reveal, setReveal] = useState<string[] | null>(() => (fresh ? read<string[] | null>('app-reveal:' + tool.id, null) : null));
  const endReveal = () => {
    remove('app-reveal:' + tool.id);
    setReveal(null);
    track('app_reveal', { lines: reveal ? reveal.length : 0 });
  };
  // Their first app on trial (orders B): the paywall comes once they have used it, never mid-action.
  const toolCount = useTools().length;
  const sheetsOpen = useRef(false);
  const saved = useTry(tool.id, toolCount, () => sheetsOpen.current, toast);
  sheetsOpen.current = menu || sure || change || partsOpen || report || remind || safe || !!reveal;
  // The sheets around the app (change, the menu, ideas, report) are Everything's own, in black and white (0.19). The bar
  // above it wears the app's own background and text colour, so it reads as the top of their app rather than a strip laid
  // over it, while its buttons keep Everything's shapes and places (0.21, Julian, 13 December: the black or white bar
  // "stands out kind of weirdly"). The phone's own top bar takes the app's colour too while it is open.
  const stored = useKept(tool.id); // its page, or the description it is drawn from (lib/plans.ts)
  const html = drawn(stored);
  // What the app really shows at its top (reported by the frame: its own page colour, dark mode included), else its note.
  // In the iPhone app it opens in the colour it had the last time, light or dark, so it never changes a moment after (22 December 2026).
  const [tops] = useState(() => (NATIVE ? read<Record<string, string>>('app-top:' + tool.id, {}) : {}));
  const [look, setLookRaw] = useState<AppLook>({ bg: tops[shade()] || '', s: false, n: false });
  useEffect(() => {
    if (!NATIVE || !look.bg || look.s || tops[shade()] === look.bg) return;
    tops[shade()] = look.bg;
    write('app-top:' + tool.id, { ...tops });
  }, [look.bg, look.s]); // eslint-disable-line react-hooks/exhaustive-deps
  // The strip keeps the colour the app shows at its top before it is scrolled, so it never changes as a coloured part
  // of the app passes under it (Julian, 15 December).
  const setLook = (l: AppLook) => setLookRaw((o) => (l.s && o.bg ? { ...l, bg: o.bg } : l));
  const apBg = hexOf(look.bg) || conceptOf(html.slice(0, 1500)).colours[0] || '';
  // A ready-made app's parts (lib/features.ts): switched on and off here in a tap, no AI.
  const parts = featuresOf(html);
  const off = offOf(html);
  // In the App Store version our own apps never change (row 7.2 of tests/launch.md, 22 December 2026): Customise switches their
  // parts and no more. Make.tsx turns a change away too, however it is asked for.
  const canAsk = canChange && !(STORE && ours(html));
  // Switched off for everyone (lib/off.ts): the app shows a line in its place (AppFrame.tsx), and can be removed or reported
  // but not changed, because a changed app is another page, which the list does not know.
  const shut = appIsOff(tool, stored, useStore<AppsOff>(OFF_KEY, null));
  // May the phone offer a daily reminder? Its kind says (lib/brings.ts). A described app holds no word of its kind, so its wish does.
  const daily = useMemo(() => {
    if (!NATIVE || !isPlan(stored)) return NATIVE && mayRemind(html);
    const near = match(wish);
    return planRemind(near.sure ? near.ids[0] : '', sortOf({ kind: '', sort: '' }, wish));
  }, [stored, html, wish]);
  const apInk = apBg ? inkOn(apBg) : '';
  useThemeColour(apBg);
  useCalmFrame();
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
          undoApp(tool.id);
          close();
          track('app_undo', {});
          toast('Put back. Undo again to return');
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
  // The first-time tips (lib/tour.ts), all of them again, at the next quiet moment once the sheet has closed.
  const tour = tourOf(html);
  const tipsAgain = () => {
    if (!tour) return;
    write('app-tour:' + tool.id, []);
    cmd.current?.('tour', tour);
    track('app_tour', { how: 'again', model: modelIdOf(html) || 'ai' });
  };
  const glassDark = apBg ? apInk !== '#111111' : false;
  return (
    <div ref={scrRef} className={cx('scr ap ap-hosted', roomy ? 'is-roomy' : 'is-strip')} style={apBg ? { background: apBg, ['--apbg' as string]: apBg } : undefined}>
      <ClockInk dark={apBg ? apInk !== '#111111' : null} />
      <div className={cx('ap-hb', glassDark && 'is-dark')} style={apBg ? { ['--apink' as string]: apInk } : undefined}>
        {/* The app's name on the left, so that corner is never empty, and the app no longer repeats it (Julian, 16 December). */}
        {STORE ? (
          <span className="hb-id">
            <span className="hb-name">{tool.name}</span>
            <AiMade tool={tool} />
          </span>
        ) : (
          <span className="hb-name">{tool.name}</span>
        )}
        <div ref={capRef} className="hb-cap" role="group" aria-label="This app">
          {!shut && (canAsk || parts.length > 0) && (
            // "Customise": the word for reshaping the app, chosen over Change and Improve (Julian, 16 December).
            <button type="button" className="hb-change" onClick={() => (parts.length ? setPartsOpen(true) : setChange(true))}>
              Customise
            </button>
          )}
          <button
            type="button"
            className="hb-more hb-gear"
            aria-label="Settings"
            onClick={() => {
              // The app's own settings when it has them (they end with Report and Remove); otherwise Everything's. In the App
              // Store version always Everything's: an app that says it has settings must not be able to stand in front of Report
              // and Remove (row 3.1 of tests/launch.md). Its settings are the first row there.
              const own = STORE ? undefined : items.find((x) => x.label === 'Settings');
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
      {settled ? (
        <AppFrame tool={tool} wish={wish} onSaved={saved} onLook={setLook} inset={roomy ? inset : null} onMenu={setItems} cmd={cmd} onHostOp={(op) => (op === 'report' ? (onReport ? onReport() : setReport(true)) : op === 'remove' ? (setSure(false), setMenu(true)) : op === 'remind' && NATIVE ? setRemind(true) : undefined)} />
      ) : (
        <div className="ap-wrap ap-launch" aria-hidden="true" />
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
      <Sheet open={menu} onClose={() => setMenu(false)} title={tool.name}>
        <div className={cx('t-menu', STORE && 'sh-menu sh-wrap')}>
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
                undoApp(tool.id);
                setMenu(false);
                track('app_undo', {});
                toast('Put back. Undo again to return');
              }}
            >
              <I.undo /> Undo the last change
            </Slab>
          )}
          {NATIVE && (rem || daily) && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setRemind(true);
              }}
            >
              <LineIcon name="bell" size={22} /> Daily reminder{rem ? `: ${timeText(rem)}` : ''}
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
          <Slab
            size="lg"
            sound="back"
            className="t-danger"
            onClick={() => {
              if (!sure) return setSure(true);
              track('tool_removed', {
                def: tool.def,
                age_days: Math.floor((Date.now() - tool.made) / 86400000),
              });
              if (rem) void setReminder(tool, null);
              removeTool(tool.id);
              go('', undefined, true);
              toast('Removed');
            }}
          >
            <I.trash /> {sure ? 'Tap again to remove it and everything in it' : 'Remove this app'}
          </Slab>
        </div>
      </Sheet>
      <TextSheet
        open={change}
        onClose={() => setChange(false)}
        onSave={(text) => {
          setChange(false);
          holdAsk(tool.id, text);
          go('make', { edit: tool.id, k: uid() });
        }}
        title="What should change?"
        initial={kept}
        placeholder="Say it in your own words. For example: make it brighter, add a weekly chart, let me sort by date."
        maxLength={600}
        multiline
        cta={STORE || isPlan(stored) ? 'Change it' : 'Rewrite it'}
        dictate
        note={
          STORE
            ? 'Your words and the app go to Claude, which makes the change. What you saved in it is not sent and stays as it is. You can undo the change.'
            : isPlan(stored)
            ? 'This goes to our AI, which makes the change. What you saved in it is not sent and stays as it is. You can undo the change.'
            : 'This goes to our AI, which rewrites your app while you watch. What you have saved in it is kept, and you can undo the change.'
        }
        extra={
          ideas.length > 0 || prevHtml(tool.id) ? (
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
      <Sheet open={partsOpen} onClose={() => setPartsOpen(false)} title="Customise">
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
                      toast(v ? f.label + ' is in' : f.label + ' is out');
                    }}
                  />
                </div>
              );
            })}
          </div>
          {canAsk && (
            <Slab size="lg" className="ap-parts-ask" onClick={() => (setPartsOpen(false), setChange(true))}>
              <LineIcon name="pencil" size={20} /> Something else? Say what to change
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
        <Sheet open={safe} onClose={() => setSafe(false)} title="How your apps are kept safe" full>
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
