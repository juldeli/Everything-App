// Runs an app the AI wrote, inside a sealed frame. The frame cannot reach this app's own data or the network. Its one
// way out is window.host (see lib/make.ts), which this piece answers: values are kept on the device under this tool;
// rows the person brings in come through ImportSheet; and since 0.14.0, lookups, AI answers and photos come through
// here too (lib/net.ts and PhotoSheet), each with a limit per minute so a faulty app cannot run up a bill in a loop.
import { mayJob } from '../lib/widest';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { EMark } from '../ui/mark';
import { CODE_WAY, LINK, NATIVE, STORE } from '../config';
import { aiOn, startsAgain } from '../lib/ai';
import { type Photo, netAsk, netCall, netWeb, readPhoto } from '../lib/net';
import { jobOf } from '../lib/pass';
import { appBrought, appSetup, checkApp, clearApp, conceptOf, frameDoc, inkOn, saveAppBrought, saveAppHtml, writeApp } from '../lib/make';
import { type AppsOff, OFF_KEY, appIsOff } from '../lib/off';
import { drawn, isPlan, keptAs, useKept } from '../lib/plans';
import { pageHash } from '../../supabase/functions/_shared/blocked';
import { fontById, useFontReady } from '../lib/fonts';
import { flushFiles } from '../lib/files';
import { type Weight, fitsIn, fullness, fullWords, nearlyWords, stepOf, sumOf, tooDeep, weigh } from '../lib/space';
import { plainErr } from '../lib/plain-err';
import { read, useStore, write } from '../lib/store';
import { helping, keep, withoutName } from '../lib/keep';
import { getSettings, patchSettings, silent, track, tooYoung } from '../lib/track';
import { helpedAll } from '../lib/help';
import { type TourSeen, modelIdOf, unseenTips } from '../lib/tour';
import { cleanFields } from '../lib/table';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { type ImportSpec, type Imported, ImportSheet } from './ImportSheet';
import { UNITS_KEY, keepUnits, unitsOf, customise, dayWay } from '../lib/units';
import { PhotoSheet, pickPhoto } from './PhotoSheet';
import { AdultSheet } from './AdultSheet';
import { askStars, nextLook, starsDue, usedToday } from '../lib/stars';
import { LOOKS, win as winScreen } from './Win';
import { Marker, moment, type Ring, ringRound } from './Moment';
import { PlaceSheet } from './PlaceSheet';
import { AskAiSheet } from './AskAiSheet';
import { BlockedSheet } from './No';
import { FaultLine, leftAlone, remedy } from './Fault';
import { LeftLine } from './Left';
import { Sheet, Slab, toast } from '../ui/kit';
import { cameraOff, coverApp, haptic, pressBack, tellNewApp, watchRun } from '../lib/native';
import { askEach } from '../lib/ask';
import { agreeAtOnce, agreeToAi, agreeToLook, stillAsks, tappedIn } from '../lib/consent';
import { dropBell, followAlerts, isOver } from '../lib/alerts';
import { keepAwake } from '../lib/awake';
import { aiKitOf, gameOf } from '../lib/kit';
import { forWhom, hostSays, noBox, ours, reach, withoutReminder } from '../lib/host';
import { type Going, OPENED, SendAsk } from '../ui/consent';
import { sourceOf } from '../lib/sources';
import { ended, isStuck, started, starting, trust } from '../lib/guard';
import { feels } from '../lib/feel';
import { filming } from '../lib/film';
import type { Opening } from './Back';

type Kv = Record<string, unknown>;
// A job's few choices that go beside the words (lib/pass.ts), as SendAsk shows them. The name of the job itself is one of ours.
const beside = (job: Record<string, unknown>): string[] =>
  Object.entries({ What: job.what, How: job.way, Into: job.to, About: job.about, From: job.from, Until: job.until, 'How many': job.n, Taken: Array.isArray(job.taken) ? job.taken.join(', ') : undefined })
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${v}`);
// How often one app may ask for things from outside, per minute. A real app needs a handful; a fault that asks in a loop
// is stopped here, and the server has a daily limit for each phone as well.
const PER_MIN = { web: 40, ai: 10 };
// First-time tips (lib/tour.ts). The test walk taps through apps without them, unless its address asks for them.
const toursOn = () => !(typeof navigator !== 'undefined' && navigator.webdriver) || LINK?.says('tours') === '1';
const LIMIT_SAID = { done: false };
// ?feel=open (order H, 22 December 2026): the first opening with no tour, and the first save's ring. All of it is in Back.tsx, which
// is fetched only then: with the switch off an app's page is the same to the letter, and the iPhone app has none of it.
const FEEL = import.meta.env.VITE_NATIVE !== '1' && feels('open') ? import('./Back') : null;
// How much one app may say in a second (tests/escape.py: twenty thousand messages). A real app sends a handful, or a few
// hundred as it saves a lot at once; past this they are dropped, so a runaway app cannot bury the phone.
const PER_SEC = { all: 1500, drawn: 40 };
// A sheet of ours that an app opened (a photo, an import, an age, where you are): once the person has closed it, the next one
// waits half a second, so none is put straight back, and after five in a minute they stay shut for the rest of that minute.
// It waits rather than being turned down: a person can close one and tap the next button that fast (the walk, 22 December).
const NAG = { rest: 500, most: 5 };
// How long after a tap an app may still ask the AI (22 December 2026): long enough for a photo to be taken and checked, too
// short for an app left open to go on asking by itself.
const TAP = 90_000;
type LatLon = { lat: number; lon: number };
/** Whether what an app wants to send holds the place it was last told the phone is at. */
export const tellsWhere = (text: string, at: LatLon | null): boolean => {
  if (!at) return false;
  const n = (text.match(/-?\d+\.\d+/g) || []).map(Number);
  return n.some((x) => Math.abs(x - at.lat) < 0.03) && n.some((x) => Math.abs(x - at.lon) < 0.03);
};

// An app drawn from a description keeps things, brings rows in and takes a photo, and our own code draws it (kit/plan/engine.js): it never
// asks for any of these. So they are a plain no for it, whatever is in it (22 December 2026).
/** The numbers in our own Quit app as it comes, for one that somebody has changed: nobody who taps one is told that an app can't call. The last six are
 *  American: 911, 988, stopping smoking, drink and drugs, gambling, and mothers (30 December 2026); then France and Spain (lib/units.ts, LINES). The same list is in our server's make/page.ts. */
const HELPLINES = ['999', '116123', '08001111', '03001231044', '03001231110', '03001236600', '08088020133', '08000852219', '0800848484', '03030036464', '08000147800', '911', '988', '18007848669', '18006624357', '18006973738', '18338526262', '18008216819', '112', '3114', '024'].map((n) => `tel:${n}`);
const NOT_DRAWN = ['web', 'ai', 'food', 'loc', 'adult', 'call', 'remind'];
// Where the phone is goes to our own running and golf apps only (22 December 2026): they are part of Everything. An app the AI
// wrote is told no, whatever it asks (App Review Guideline 4.7.2: no phone features for mini apps).
const mayPlace = (html: string): boolean => {
  const m = aiKitOf(html) ? null : modelIdOf(html);
  return m === 'running' || m === 'golf';
};

/** The apps left in the middle of a run or a round that they were given a yes for: opened again they go on with it, and are not asked again
 *  (30 December 2026). It ends with the run, and with Everything itself. */
const MEASURING = new Set<string>();
export type AppLook = { bg: string; s: boolean; n: boolean; /** bg is what the list that is scrolled now showed at its top. */ top?: boolean };
export type HostInset = { top: number; cap: number };
export type HostItem = { id: string; label: string };
export function AppFrame({ tool, wish, onLook, inset, onMenu, cmd, onHostOp, onSaved, under, onUp }: { tool: Tool; wish: string; onLook?: (l: AppLook) => void; inset?: HostInset | null; onMenu?: (items: HostItem[]) => void; cmd?: { current: ((op: string, v: unknown) => void) | null }; onHostOp?: (op: 'report' | 'remove' | 'remind') => void; onSaved?: () => void; under?: boolean; onUp?: () => void }) {
  const lookRef = useRef(onLook);
  lookRef.current = onLook;
  const menuRef = useRef(onMenu);
  menuRef.current = onMenu;
  const opRef = useRef(onHostOp);
  opRef.current = onHostOp;
  const savedRef = useRef(onSaved);
  savedRef.current = onSaved;
  // The home bar floats over a page that leaves room for it (0.43): the app is told where it sits, first in the page itself
  // (so nothing jumps as it opens) and then exactly, once the bar has been measured.
  const [firstInset] = useState<HostInset | null>(() => inset || null);
  // The page fades in once it has loaded, over the app's own colour, rather than drawing itself in pieces (0.49).
  const [loaded, setLoaded] = useState(false);
  const upRef = useRef(onUp);
  upRef.current = onUp;
  const insetRef = useRef(inset);
  insetRef.current = inset;
  const sendInset = () => {
    const v = insetRef.current;
    if (v) frame.current?.contentWindow?.postMessage({ __host: 1, op: 'inset', v }, '*');
  };
  // Where the phone is, for apps that track a run or a walk (0.42). Only ever handed to this app's frame: never sent anywhere.
  const watch = useRef<number | null>(null);
  const nativeStop = useRef<(() => void) | null>(null);
  const stopWatch = () => {
    if (watch.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
    nativeStop.current?.();
    nativeStop.current = null;
  };
  useEffect(() => stopWatch, []);
  // A page, or a description our own code draws one from (lib/plans.ts): the rest of this file only ever sees a page.
  const stored = useKept(tool.id);
  const planned = isPlan(stored);
  const html = drawn(stored);
  const offList = useStore<AppsOff>(OFF_KEY, null);
  const off = useMemo(() => appIsOff(tool, stored, offList), [tool, stored, offList]); // switched off for everyone (lib/off.ts)
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const fontReady = useFontReady(fontById(fontId)); // in the iPhone app the font is read first, or the page would start again
  const frame = useRef<HTMLIFrameElement>(null);
  const openDay = useRef(new Date().toDateString()); // the day it was opened on, and how often it was opened again for a new one
  const [again, setAgain] = useState(0);
  const busy = useRef(false);
  const kv = useRef<Kv>(read<Kv>('d:' + tool.id, {}));
  const timer = useRef(0);
  const born = useRef(Date.now());
  const tried = useRef<Set<string>>(new Set()); // versions already sent for repair once: never twice, or a stubborn fault would cost money in a loop
  const [mending, setMending] = useState(false);
  const lastCall = useRef(0);
  const buzzed = useRef(0);
  const tappedAt = useRef(Date.now()); // the last time the person really tapped, in the app or in a sheet of ours; opening it counts
  const openedAt = useRef(tappedAt.current); // still the same as the line above: nothing inside has been tapped yet
  const lastFix = useRef<LatLon | null>(null); // where the phone was last said to be: never sent on (tellsWhere)
  // An import the app asked for: the sheet is open until the person brings rows in or closes it.
  const [imp, setImp] = useState<{ id: number; spec: ImportSpec } | null>(null);
  // A photo the app asked for: the sheet is open until the person takes or chooses one, or closes it.
  const [shot, setShot] = useState<{ id: number; off?: boolean } | null>(null);
  // Or the phone's own camera, opened at once (one of our own apps): the ask that is out, and whether the camera is turned off for us in Settings,
  // known before the tap because the phone opens its camera only straight after one.
  const out = useRef<{ id: number; at: number } | null>(null);
  const camOff = useRef(false);
  // Whether the person is 18 or over, asked for by the app (host.adult) when nobody has said yet: the sheet is open until they answer.
  const [ask18, setAsk18] = useState<{ id: number } | null>(null);
  // Photos taken for this app, kept here (never in the app) until it asks for one to be read. A few, for a short while.
  const photos = useRef(new Map<string, { full: string; at: number }>());
  /** The photo stays here; the app gets its number and a small copy. */
  const keepPhoto = (p: Photo): Kv => {
    const now = Date.now();
    tappedAt.current = now; // choosing it was their tap, however long they looked for it
    for (const [k, x] of photos.current) if (now - x.at > 30 * 60000) photos.current.delete(k);
    while (photos.current.size >= 6) photos.current.delete(photos.current.keys().next().value as string);
    const pid = 'p' + now.toString(36) + Math.random().toString(36).slice(2, 8);
    photos.current.set(pid, { full: p.full, at: now });
    return { id: pid, thumb: p.thumb, w: p.w, h: p.h };
  };
  const used = useRef<{ web: number[]; ai: number[] }>({ web: [], ai: [] });
  const shut = useRef<number[]>([]);
  const closedIt = () => void shut.current.push(Date.now());
  const mayOpen = (): boolean => {
    const t = Date.now();
    shut.current = shut.current.filter((x) => t - x < 60000);
    return shut.current.length < NAG.most;
  };
  const restLeft = (): number => NAG.rest - (Date.now() - (shut.current[shut.current.length - 1] || 0));
  const said = useRef({ t: 0, all: 0, drawn: 0 });
  const fullSaid = useRef(0);
  const weights = useRef(new Map<string, Weight>()); // how much each thing it saved takes up (lib/space.ts)
  const late = useRef(new Map<string, string>()); // what a big app saved, as text, until it is read
  const tooMuch = (op: unknown): boolean => {
    const t = Date.now();
    const m = said.current;
    if (t - m.t > 1000) (m.t = t), (m.all = 0), (m.drawn = 0);
    m.all++;
    if (op === 'look' || op === 'menu') m.drawn++;
    // Never what it saves or reads back: one dropped would never be answered, and the app would wait for it for good.
    if (op === 'get' || op === 'set') return false;
    return m.all > PER_SEC.all || ((op === 'look' || op === 'menu') && m.drawn > PER_SEC.drawn);
  };
  // Whether this app may know where the phone is (lib/ask.ts), until it is closed: the sheet is open until the person answers.
  const [ring, setRing] = useState<Ring | null>(null); // a goal is met: the marker goes round its number
  const [place, setPlace] = useState(false);
  const [wasOver] = useState(() => isOver(html, read('d:' + tool.id, {}))); // Pregnancy, once "I'm no longer pregnant": as it opens, so the page is never drawn again for it
  const placeOk = useRef(MEASURING.has(tool.id));
  const locate = useRef<() => void>(() => undefined);
  // Whether this app may ask the AI (lib/ask.ts, AskAiSheet): the app's question waits until the person answers.
  const [askAi, setAskAi] = useState(false);
  const askedAi = useRef<((ok: boolean) => void) | null>(null);
  const asking = useRef<Promise<boolean> | null>(null); // two things asked for at once wait for the same answer
  const saidNo = useRef(0);
  // Whether the last thing this app looked up or asked ended in a "Not now". A no still answers null, as it always has, so apps already made
  // work as they did; one of ours that gets nothing back reads 'host:no' and says so, not that the signal is bad (22 December 2026).
  const noWas = useRef(false);
  const tapIn = useRef(0); // the last tap inside the app itself, not in a sheet of ours
  // In the App Store version (22 December 2026): one question for an app made with AI, before the first thing it looks up or asks;
  // a line, and nothing sent, when it did not start properly; and why Claude cannot be asked when this phone is blocked.
  const both = STORE && !ours(html);
  useEffect(() => {
    if (!ours(html) || !html.includes('host.photo')) return;
    // and again as they come back, perhaps from the phone's Settings
    const look = () => void (document.hidden || cameraOff().then((x) => (camOff.current = x)));
    look();
    window.addEventListener('focus', look);
    document.addEventListener('visibilitychange', look);
    return () => (window.removeEventListener('focus', look), document.removeEventListener('visibilitychange', look));
  }, [both, html]);
  // What it is about to send to Claude, shown before each time (row 5.10), one at a time; and an address one of ours wants to write to (row 1.3).
  const [going, setGoing] = useState<Going | null>(null);
  const sendIt = useRef<((ok: boolean) => void) | null>(null);
  const sending = useRef<Promise<unknown>>(Promise.resolve());
  const keptBack = useRef(0); // when they last said "Not now" to that
  const [to, setTo] = useState('');
  const [fault, setFault] = useState('');
  const mendNow = useRef<(err: string) => void>(() => undefined);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => () => (askedAi.current?.(false), sendIt.current?.(false), keepAwake(false), void coverApp(false)), []);
  const reply = (id: number, v: unknown) => frame.current?.contentWindow?.postMessage({ __host: 1, id, v }, '*');
  const [first, setFirst] = useState<Opening | null>(null); // only with ?feel=open; its page waits for it
  useEffect(() => void FEEL?.then((m) => setFirst(m.opening(tool.id))), [tool.id]);
  useEffect(() => {
    if (cmd) cmd.current = (op, v) => frame.current?.contentWindow?.postMessage({ __host: 1, op, v }, '*');
  });
  useEffect(sendInset, [inset?.top, inset?.cap]);
  // How the app is used, for people helping test it (lib/keep.ts): which controls are tapped, what is saved (only the key's
  // first part, the size and how many items: never the value), lookups, faults, and how long it is open. Sent every 30
  // seconds while there is something new, when the app is hidden, and when it is closed.
  const use = useRef<{ t0: number; ev: Kv[] }>({ t0: Date.now(), ev: [] });
  const note = (e: Kv) => {
    if (!helping()) return;
    const u = use.current;
    if (u.ev.length < 400) u.ev.push({ ...e, s: Math.round((Date.now() - u.t0) / 1000) });
  };
  useEffect(() => {
    if (!helping()) return;
    use.current = { t0: Date.now(), ev: [] };
    const flush = (closing: boolean) => {
      const u = use.current;
      if (closing) u.ev.push({ t: 'close', s: Math.round((Date.now() - u.t0) / 1000) });
      if (!u.ev.length) return;
      const ev = u.ev.splice(0);
      const taps = ev.filter((x) => x.t === 'tap').length;
      const saves = ev.filter((x) => x.t === 'save').length;
      keep('usage', { tool: tool.id, words: `${taps} taps, ${saves} saves, ${Math.round((Date.now() - u.t0) / 1000)}s open`, data: { ev } });
    };
    note({ t: 'open' });
    const every = window.setInterval(() => flush(false), 30000);
    const hide = () => {
      if (document.visibilityState === 'hidden') flush(false);
    };
    const gone = () => flush(true); // the page is closing or reloading: what is waiting goes now (a keepalive request)
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', gone);
    return () => {
      window.clearInterval(every);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', gone);
      flush(true);
    };
  }, [tool.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    born.current = Date.now();
    if (!html || off) return;
    // Noted while it starts (lib/guard.ts): crossed out below once it is up, or when it is closed.
    starting(tool.id, 'app');
    // One that stopped everything before is trusted again once it has run for a while, not just started.
    const fine = window.setTimeout(() => isStuck(tool.id) && trust(tool.id), 3000); // (20 seconds until 1 January 2027: Julian's Planner was opened for three, and stayed an empty phone in the library)
    return () => (window.clearTimeout(fine), ended(tool.id, 'app'));
  }, [html, off, tool.id]);
  // A game stands still while something of ours lies over it (kit/v1/game.js, "hold"): it went on behind Customise, and the go was lost (24 December 2026).
  const game = useMemo(() => gameOf(html), [html]);
  const held = useRef(false);
  const hold = useRef((again: boolean) => {
    const v = !!document.querySelector('.app [role="dialog"]:not(.is-out):not(.is-out *)');
    if (v === held.current && !again) return;
    held.current = v;
    frame.current?.contentWindow?.postMessage({ __host: 1, op: 'hold', v }, '*');
  });
  useEffect(() => {
    const app = document.querySelector('.app');
    if (!game || !app) return;
    const o = new MutationObserver(() => hold.current(false));
    o.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    return () => o.disconnect();
  }, [game]);
  const up = () => {
    sendInset();
    if (game) hold.current(true);
    tellNewApp();
    // With a picture of it standing there already (`under`, ToolHost.tsx) it takes over once it has read what was saved in it and drawn
    // that, or its numbers would go away and come back. It can be tapped from now on, seen or not.
    window.setTimeout(() => (setLoaded(true), window.setTimeout(() => upRef.current?.(), 240)), under ? 380 : 0);
    if (STORE && !read<boolean>(OPENED, false)) write(OPENED, true); // the question about counting waits for this (ui/consent.tsx)
    window.setTimeout(() => started(tool.id, 'app'), 1500);
  };
  // What the person brought in while the app was being written, handed over until the app has saved anything of its
  // own (then it is the app's, and the copy here is dropped). Worked out once per version, so the frame never reloads.
  // Once for as long as it is open: a new way of measuring must not open the page again.
  const units = useMemo(() => unitsOf(kv.current), [html, tool.id]);
  const brought = useMemo(() => (Object.keys(kv.current).length ? [] : appBrought(tool.id)), [html, tool.id, again]);

  // Before the app can run (22 December 2026). As an ordinary effect this came a moment after the frame was on the page, and in Safari's engine
  // an app could ask for what it had saved before anybody listened: it never got an answer, and stayed empty until it was opened again.
  useLayoutEffect(() => {
    // What came as text, read. Ours is always good (make.ts): text that cannot be read, or nested without end, is no value at all, and it takes
    // the place of what was there, or an app could keep any amount by sending something short after it.
    const readLate = () => {
      if (!late.current.size) return;
      const next = { ...kv.current };
      for (const [k, t] of late.current) {
        try {
          next[k] = JSON.parse(t);
          if (tooDeep(next[k])) next[k] = null;
        } catch {
          next[k] = null;
        }
      }
      late.current.clear();
      kv.current = next;
    };
    // Nearly full is said once at 80 and once at 95 in a hundred. Full is said when something is not kept: none of the apps looks at the
    // answer to a save, and "added" was said of what was gone at the next opening (28 December 2026).
    const room = (all: Weight, fits: boolean) => {
      const f = fullness(all);
      if (!fits) {
        if (Date.now() - fullSaid.current < 2500) return;
        fullSaid.current = Date.now();
        return toast(fullWords(f.photos));
      }
      const step = stepOf(f.pc);
      const was = read<number>('app-room:' + tool.id, 0);
      if (step > was) {
        write('app-room:' + tool.id, step);
        fullSaid.current = 0; // it takes the place of the other line, which may be needed again at once
        toast(nearlyWords(f.pc, f.photos));
      } else if (was && f.pc < 70) write('app-room:' + tool.id, 0);
    };
    const flush = () => {
      window.clearTimeout(timer.current);
      timer.current = 0;
      readLate();
      if (!keptAs(tool.id)) return; // removed a moment ago: its last save must not come back
      write('d:' + tool.id, kv.current);
      void followAlerts(tool, html, kv.current, true);
      // Its days are over: the row for a daily reminder goes from its own settings too, or it could be set again and nothing would come.
      if (NATIVE && isOver(html, kv.current)) frame.current?.contentWindow?.postMessage({ __host: 1, op: 'noremind' }, '*');
      if (appBrought(tool.id).length) saveAppBrought(tool.id, []);
    };
    const allow = (k: 'web' | 'ai'): boolean => {
      const now = Date.now();
      const recent = used.current[k].filter((t) => now - t < 60000);
      const ok = recent.length < PER_MIN[k];
      if (ok) recent.push(now);
      used.current[k] = recent;
      return ok;
    };
    // A lookup or an AI answer for the app. The answer, or null for anything that did not work: the app shows its own message.
    const outside = async (op: string, v: Kv): Promise<unknown> => {
      noWas.current = false;
      if (op === 'web') {
        const src = typeof v.src === 'string' ? v.src.slice(0, 20) : '';
        const q = v.q && typeof v.q === 'object' && !Array.isArray(v.q) ? (v.q as Kv) : {};
        let size = Infinity;
        try {
          size = JSON.stringify(q).length;
        } catch {
          /* not something that can be sent */
        }
        // A lookup is a few words (a food, a place, a book). Nothing longer, and never where the phone is, goes out with one.
        if (!src || size > 600 || tellsWhere(JSON.stringify(q), lastFix.current)) return null;
        if (both && !(await mayAsk(true))) return (noWas.current = true), null;
        if (!allow('web')) return null;
        const r = await netWeb(src, q);
        noWas.current = !r.ok && r.why === 'consent';
        track('app_net', { op, src, ok: r.ok, why: r.ok ? null : r.why });
        note({ t: 'web', src, ok: r.ok });
        return r.ok ? r.data : null;
      }
      const ph = v.photo && typeof v.photo === 'object' ? (v.photo as Kv).id : v.photo;
      const pid = typeof ph === 'string' ? ph : '';
      const image = pid ? photos.current.get(pid)?.full || '' : '';
      const words = String((op === 'ai' ? v.ask : v.text) || '').slice(0, op === 'ai' ? 6000 : 1500);
      const job = op === 'ai' ? jobOf(v.job) : {}; // one of our server's named jobs (lib/pass.ts)
      if ((pid && !image) || (!image && !words.trim())) return null;
      if (op === 'ai' && STORE && !mayJob(job.job)) return null; // not a job of this version's: never "Send this to Claude?" for a question that is then not sent (23 December 2026)
      if (job.job === 'coach' && noBox(html)) return null; // no typing to an AI in a quit, sleep or skincare app
      // Only shortly after a tap, never with where the phone is in it, and only once this app has been allowed to.
      if (Date.now() - tappedAt.current > TAP || tellsWhere(words + ' ' + JSON.stringify(job), lastFix.current)) return null;
      if (!(await mayAsk(false))) return (noWas.current = true), null;
      if (both && !(await maySend({ words, with: beside(job), image }))) return (noWas.current = true), null;
      if (!allow('ai')) return null;
      // adult: the person has said they are 18 or over (here or in the iPhone app's age question), so the AI may score how
      // they look. Set by the phone from its own settings, never by the written app.
      // Not in the App Store version, where nobody's looks are scored: only the job goes, with what they typed or photographed.
      const adult = getSettings().age === 'adult' || undefined;
      const open = STORE ? {} : { json: v.json === true, max: typeof v.max === 'number' ? v.max : undefined, adult };
      const r = await (op === 'ai' ? netAsk({ kind: 'ai', ask: words, ...open, ...job, image: image || undefined }) : netCall({ kind: 'food', text: words, image: image || undefined }));
      noWas.current = !r.ok && r.why === 'consent';
      track('app_net', { op, photo: !!image, ok: r.ok, why: r.ok ? null : r.why });
      note({ t: op, photo: !!image, ok: r.ok });
      if (STORE && !r.ok && r.why === 'blocked') setBlocked(true);
      if (!r.ok && (r.why === 'device_limit' || r.why === 'budget') && !LIMIT_SAID.done) {
        LIMIT_SAID.done = true;
        toast(`Today’s AI is used up. It starts again ${startsAgain()}. The rest of this app still works.`);
      }
      return r.ok ? helpedAll(r.data) : null; // our server's words on who to call, for where this phone is
    };
    // The first time this app asks the AI: the question about the AI itself first, if it was never answered, then one for this
    // app by name. For an app made with AI, in the App Store version, the same sheet covers looking things up, and whichever
    // comes first brings it (row 1.6 of tests/launch.md): kept as 'both', because a yes to the AI alone was not a yes to that.
    const mayAsk = (look: boolean): Promise<boolean> => {
      const key = 'app-ai:' + tool.id;
      const had = read<boolean | 'both'>(key, false);
      if (!(STORE || askEach()) || had === 'both' || (had && !(both && look))) return Promise.resolve(true);
      if (asking.current) return stillAsks(), asking.current;
      // After a no, only a tap in the app asks again: one that looks things up by itself would bring the question straight back.
      if (saidNo.current && !(tapIn.current > saidNo.current && Date.now() - tapIn.current < 5000)) return Promise.resolve(false);
      const ask = async (): Promise<boolean> => {
        const asked = STORE && !both && Date.now() - tapIn.current < 3000; // in one of our own, and they have just tapped for it
        if (!(await (look ? agreeToLook() : asked ? agreeAtOnce() : agreeToAi()))) return false;
        // One of our own apps, as we wrote it: that yes covers it ("If an app reads a photo or answers a question, that is sent too"), so it is not
        // asked a second time by name (26 December 2026). Apple asks for a yes for each app only where the app is not part of ours (4.7.3).
        if (STORE && !both) return true;
        if (!mayOpen()) return false;
        if (restLeft() > 0) await new Promise((r) => window.setTimeout(r, restLeft())); // one of our sheets has just closed
        const ok = await new Promise<boolean>((yes) => {
          askedAi.current = yes;
          setAskAi(true);
        });
        askedAi.current = null;
        setAskAi(false);
        track('app_ask_ai', { ok });
        if (ok) write(key, both ? 'both' : true);
        else closedIt();
        return ok;
      };
      asking.current = ask().then((ok) => {
        asking.current = null;
        if (!ok) saidNo.current = Date.now();
        return ok;
      });
      return asking.current;
    };
    // The words themselves, before they go (SendAsk). Two at once are shown one after the other; after a "Not now", what the app asks by
    // itself is kept back too, until the person taps in it again.
    const maySend = (g: Going): Promise<boolean> => {
      const one = async (): Promise<boolean> => {
        if (keptBack.current && !(tapIn.current > keptBack.current && Date.now() - tapIn.current < 5000)) return false;
        if (!keptAs(tool.id) || !mayOpen()) return false;
        if (restLeft() > 0) await new Promise((r) => window.setTimeout(r, restLeft()));
        const ok = await new Promise<boolean>((yes) => {
          sendIt.current = yes;
          setGoing(g);
        });
        sendIt.current = null;
        setGoing(null);
        if (!ok) {
          keptBack.current = Date.now();
          closedIt();
        }
        return ok;
      };
      const mine = sending.current.then(one, one);
      sending.current = mine;
      return mine;
    };
    const mend = (err: string) => {
      // A described app is drawn by our own code, so a fault in one is ours to put right in the next version (22 December 2026): it is
      // counted once, with nothing of what it said, and nothing is sent to be written again.
      if (planned) {
        if (!tried.current.has(stored)) track('app_fault', { how: 'plan', early: Date.now() - born.current < 6000 });
        return void tried.current.add(stored);
      }
      if (!CODE_WAY) return;
      // Only a fault as the app starts is sent for repair by itself. Later ones are left for the person to describe.
      if (mending || !aiOn() || Date.now() - born.current > 6000 || tried.current.has(html)) return;
      // Twice each time it is opened: a fault that comes back with every new page would go on being paid for.
      if (tried.current.size > 1) {
        tried.current.add(html);
        return toast(`This app has a fault. Tap ${customise()} to say what is wrong.`);
      }
      // In the App Store version nothing is sent by itself (row 8.3): a line says so, and a tap on it does the rest.
      if (!STORE) return mendNow.current(err);
      if (remedy(tool.id, html) && !leftAlone(tool.id, html)) setFault(err);
    };
    mendNow.current = (err) => {
      if (!CODE_WAY) return; // no app in this build was written as a page by the AI
      setFault('');
      tried.current.add(html);
      setMending(true);
      track('app_repair', { stage: 'start' });
      const sent = withoutName(tool, html); // a name they typed for it stays on this phone, as its box says
      void writeApp({ kind: 'repair', wish, html: sent.html, err }, () => {}).then(async (wrote) => {
        // Written again, so read again, as it came back, before it takes the app's place (22 December 2026).
        const no = wrote.ok && !STORE ? await checkApp(wish, wrote.html) : '';
        // In the App Store version only a page our server has passed takes its place (row 2.3 of tests/launch.md).
        const r = no ? ({ ok: false, why: no } as const) : wrote.ok && STORE ? await clearApp(wish, wrote.html) : wrote;
        setMending(false);
        if (!keptAs(tool.id)) return; // removed meanwhile: its page must not come back
        track('app_repair', { stage: r.ok ? 'done' : 'fail', why: r.ok ? null : r.why });
        if (r.ok) {
          const page = sent.back(r.html);
          keep('app', { tool: tool.id, html: page, data: { after: 'repair', err: err.slice(0, 200) } });
          saveAppHtml(tool.id, page);
        } else if (STORE) {
          // Asked for, so said, and the line is there again to try once more: each try is a tap of theirs.
          tried.current.delete(html);
          if (r.why === 'blocked') return setBlocked(true);
          setFault(err);
          if (r.why !== 'consent') toast(r.why === 'unread' ? 'It could not be checked just now, so the app is as it was. Try again' : r.why === 'network' ? 'Claude could not be reached. Check your connection and try again' : `That did not fix it. Try again, or tap ${customise()} to say what is wrong`);
        } else toast(`This app has a fault. Tap ${customise()} to say what is wrong.`);
      });
    };
    const on = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win) return;
      const d = e.data as { __host?: number; op?: string; id?: number; k?: string; v?: unknown; m?: string } | null;
      if (!d || typeof d !== 'object' || d.__host !== 1 || tooMuch(d.op)) return;
      const act = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
      if (!act || act.isActive) tappedAt.current = Date.now();
      if (!act || act.isActive) usedToday(tool.id);
      if (d.op === 'use' && (!act || act.isActive)) {
        tapIn.current = Date.now();
        tappedIn();
      }
      // One fixed list (lib/host.ts): what is not on it gets no answer at all, and what is only for our own apps is a plain no.
      const may = planned && NOT_DRAWN.includes(d.op || '') ? 'no' : hostSays(d.op, html);
      if (may === 'none') return;
      if (may === 'no') {
        // A number or an address in an app made with AI: the app gets no answer, and the person a line (row 1.3, version 1.0).
        // A Quit app somebody has changed keeps its helplines (23 December 2026), and a Pregnancy app too: these numbers and no other, on a tap, and
        // the phone asks first.
        if (d.op === 'call' && ['quit', 'pregnancy'].includes(modelIdOf(html) || '') && HELPLINES.includes(String(d.v || ''))) {
          if ((act && !act.isActive) || Date.now() - lastCall.current < 1500) return;
          lastCall.current = Date.now();
          window.location.href = String(d.v);
          return;
        }
        if (d.op === 'call') {
          if (act?.isActive && Date.now() - lastCall.current > 1500) toast('Apps made with AI can\u2019t call or write to anyone');
          lastCall.current = Date.now();
          return;
        }
        if (d.op === 'photo') toast('Apps made with AI can’t take photos here');
        return win.postMessage(d.op === 'loc' ? { __host: 1, op: 'loc', v: { error: 'denied' } } : { __host: 1, id: d.id, v: null }, '*');
      }
      // One of our sheets, asked for as another closes: a moment later, the same question again.
      if ((d.op === 'import' || d.op === 'photo' || d.op === 'adult' || (d.op === 'loc' && d.v !== 'stop')) && restLeft() > 0) return void window.setTimeout(() => on(e), restLeft() + 20);
      if (d.op === 'get' && d.k === 'host:no') win.postMessage({ __host: 1, id: d.id, v: noWas.current }, '*');
      else if (d.op === 'get' && typeof d.k === 'string' && (readLate(), true)) win.postMessage({ __host: 1, id: d.id, v: Object.prototype.hasOwnProperty.call(kv.current, d.k) ? kv.current[d.k] : null }, '*');
      else if (d.op === 'set' && d.k === '__proto__') win.postMessage({ __host: 1, id: d.id, v: false }, '*');
      else if (d.op === 'set' && typeof d.k === 'string') {
        const k = d.k.slice(0, 80);
        // A big app sends text (make.ts), which is read when it is written down, and not at every tap.
        const text = (d as { j?: unknown }).j === 1 && typeof d.v === 'string' ? d.v : null;
        let fits = false;
        let w: Weight = { text: 0, pics: 0 };
        let all = w;
        try {
          const heavy = (key: string, json: string): Weight => {
            const one = weigh(json);
            return { text: one.text + key.length + 4, pics: one.pics };
          };
          if (!weights.current.size) for (const [was, v] of Object.entries(kv.current)) weights.current.set(was, heavy(was, JSON.stringify(v ?? null)));
          w = heavy(k, text ?? JSON.stringify(d.v ?? null));
          const before = sumOf(weights.current.values());
          const had = weights.current.get(k);
          all = { text: before.text - (had?.text || 0) + w.text, pics: before.pics - (had?.pics || 0) + w.pics };
          fits = (text !== null || !tooDeep(d.v)) && fitsIn(all, before);
          if (text !== null || !tooDeep(d.v)) room(all, fits);
        } catch {
          /* not something that can be saved */
        }
        if (fits) {
          weights.current.set(k, w);
          if (text === null) {
            late.current.delete(k);
            kv.current = { ...kv.current, [k]: d.v };
          } else late.current.set(k, text);
          if (d.k === UNITS_KEY) keepUnits(d.v); // the next app starts the same way
          if (!timer.current) timer.current = window.setTimeout(flush, text === null ? 400 : text.length < 2_000_000 ? 1000 : 2500);
          savedRef.current?.();
          first?.saved(frame.current); // ?feel=open
          if (helping()) {
            note({ t: 'save', k: d.k.split(/[:/#|]/)[0].slice(0, 24), n: w.text + w.pics, i: Array.isArray(d.v) ? d.v.length : null });
          }
        }
        win.postMessage({ __host: 1, id: d.id, v: fits }, '*');
      } else if (d.op === 'use') {
        const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
        const cut = (x: unknown, n: number) => (typeof x === 'string' ? x.slice(0, n) : '');
        // A label only when it is one of the app's own tabs and in its own page (22 December 2026): the words on any other
        // button can be the person's (a task, a habit, a mood), and we say those are never seen.
        const l = cut(v.l, 24);
        note({ t: 'tap', tag: cut(v.tag, 12), id: cut(v.id, 30), c: cut(v.c, 40), r: cut(v.r, 12), l: l && html.includes(l) ? l : '' });
      } else if (d.op === 'import' && typeof d.id === 'number') {
        note({ t: 'import' });
        const spec = (d.v || {}) as { what?: unknown; from?: unknown; fields?: unknown };
        const fields = cleanFields(spec.fields);
        // One at a time, and only with fields to fill. Anything else is answered with nothing.
        if (!fields.length || !mayOpen()) return win.postMessage({ __host: 1, id: d.id, v: null }, '*');
        setImp((was) => {
          if (was) {
            win.postMessage({ __host: 1, id: d.id, v: null }, '*');
            return was;
          }
          return { id: d.id as number, spec: { what: String(spec.what || 'your data').slice(0, 60), from: String(spec.from || '').slice(0, 240), fields } };
        });
      } else if ((d.op === 'web' || d.op === 'ai' || d.op === 'food') && typeof d.id === 'number') {
        const id = d.id;
        const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
        void outside(d.op, v).then((out) => win.postMessage({ __host: 1, id, v: out }, '*'));
      } else if (d.op === 'photo' && typeof d.id === 'number') {
        const id = d.id;
        if (!mayOpen()) return win.postMessage({ __host: 1, id, v: null }, '*');
        note({ t: 'photo' });
        const straight = ours(html) && !shot && (navigator.userActivation?.isActive ?? true);
        const before = out.current;
        // Asked again with the first still out: a second tap as the camera rises counts for nothing, a later one means it never came up.
        if (before && Date.now() - before.at < 1500) return win.postMessage({ __host: 1, id, v: null }, '*');
        if (before) {
          out.current = null;
          win.postMessage({ __host: 1, id: before.id, v: null }, '*');
        } else if (straight) {
          const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
          return void (async () => {
            // Claude's question comes before the camera, never between the photo and its answer.
            if (v.read === true && !(await mayAsk(false))) return win.postMessage({ __host: 1, id, v: null }, '*');
            void cameraOff().then((x) => (camOff.current = x));
            if (camOff.current && v.from === 'camera') return setShot({ id, off: true });
            const mine = { id, at: Date.now() };
            out.current = mine;
            track('app_photo', { stage: 'open' });
            const f = await pickPhoto(v.from === 'camera' ? 'camera' : 'any');
            if (out.current !== mine) return;
            // Back with nothing because the phone has said no to the camera: our sheet says so, and has the other way.
            if (!f && v.from === 'camera' && (camOff.current = await cameraOff())) return (out.current = null), setShot({ id, off: true });
            const p = f && (await readPhoto(f));
            if (out.current !== mine) return;
            out.current = null;
            if (f) track('app_photo', { stage: p ? 'done' : 'fail' });
            if (f && !p) toast('That photo could not be read. Try another one.');
            win.postMessage({ __host: 1, id, v: p ? keepPhoto(p) : null }, '*');
          })();
        }
        // One at a time: a second ask while the sheet is open is answered with nothing.
        setShot((was) => {
          if (was) {
            win.postMessage({ __host: 1, id, v: null }, '*');
            return was;
          }
          return { id };
        });
      } else if (d.op === 'adult' && typeof d.id === 'number') {
        const id = d.id;
        const age = getSettings().age;
        if (age === 'adult' || age === 'teen' || age === 'u13') return win.postMessage({ __host: 1, id, v: age === 'adult' }, '*');
        if (!mayOpen()) return win.postMessage({ __host: 1, id, v: null }, '*');
        note({ t: 'adult' });
        // One at a time: a second ask while the sheet is open is answered with nothing.
        setAsk18((was) => {
          if (was) {
            win.postMessage({ __host: 1, id, v: null }, '*');
            return was;
          }
          return { id };
        });
      } else if (d.op === 'loc') {
        if (d.v === 'stop') {
          MEASURING.delete(tool.id);
          stopWatch();
          return;
        }
        if (!mayPlace(html)) return win.postMessage({ __host: 1, op: 'loc', v: { error: 'denied' } }, '*');
        if (watch.current !== null || nativeStop.current || place) return;
        const begin = () => {
          MEASURING.add(tool.id);
          note({ t: 'loc' });
          const fix = (v: unknown) => {
            const p = v as Partial<LatLon>;
            if (typeof p.lat === 'number' && typeof p.lon === 'number') lastFix.current = { lat: p.lat, lon: p.lon };
            win.postMessage({ __host: 1, op: 'loc', v }, '*');
          };
          // In the iPhone app the shell's own few lines (native.ts); elsewhere the browser's own location. Either way only
          // while the app is open.
          void watchRun(
            (f) => fix(f),
            (why) => {
              // Turned off for the whole of Everything, so a yes to our own question changes nothing: said, with where to change it
              // (22 December 2026). The app goes on without it and says so in its own place.
              if (NATIVE && why === 'denied') toast('Location is off for this app. You can turn it on in your phone’s Settings');
              fix({ error: why });
            },
          ).then((stop) => {
            if (stop) {
              nativeStop.current = stop;
              return;
            }
            if (!navigator.geolocation) return fix({ error: 'none' });
            watch.current = navigator.geolocation.watchPosition(
              (p) => fix({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, alt: p.coords.altitude, spd: p.coords.speed, t: p.timestamp }),
              (err) => fix({ error: err.code === 1 ? 'denied' : 'unavailable' }),
              { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 },
            );
          });
        };
        if (!(STORE || askEach()) || placeOk.current) return begin(); // asked each time the app is opened
        if (!mayOpen()) return win.postMessage({ __host: 1, op: 'loc', v: { error: 'denied' } }, '*');
        locate.current = begin;
        setPlace(true);
      } else if (d.op === 'call') {
        // A phone number tapped in the app (the quit app's helplines): a sealed frame cannot dial, so we do, and the phone
        // asks before it calls. Only on a tap, and only a number or an address.
        const to = String(d.v || '');
        if ((act && !act.isActive) || Date.now() - lastCall.current < 1500) return;
        if (!/^(tel|sms):[+\d][\d\s().-]{1,20}$/i.test(to) && !/^mailto:[^\s@?&]+@[^\s@?&]+$/i.test(to)) return;
        lastCall.current = Date.now();
        // The phone shows a number before it rings, but opens a message or an email at once: there the whole address is shown first.
        if (STORE && !/^tel:/i.test(to)) return setTo(to);
        track('app_call', { kind: to.split(':')[0].toLowerCase() });
        window.location.href = to.replace(/[\s().-]/g, (c) => (/^mailto/i.test(to) ? c : ''));
      } else if (d.op === 'open') {
        // Where a health fact in one of our own apps comes from (22 December 2026, row 2.8). The app sends the short name of a page and
        // nothing else: the address is ours (lib/sources.ts), so no app can open any other. A sealed frame opens nothing by itself.
        const s = sourceOf(d.v);
        if (!s || (act && !act.isActive) || Date.now() - lastCall.current < 1500) return;
        lastCall.current = Date.now();
        const a = document.createElement('a');
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.click();
      } else if (d.op === 'nofile') {
        // A box for a file that is not a picture (lib/seal.ts keeps it shut): said, rather than nothing happening.
        if (Date.now() - lastCall.current > 1500) toast('Apps here can only take photos. To bring in a file, use Import.');
        lastCall.current = Date.now();
      } else if (d.op === 'moment') {
        // Two of the family's moments (pieces/Moment.tsx), drawn by our page, in our words: each once a day for each app, soon after a tap, and
        // never beside a sheet of ours. The answer says whether it was shown, so the app can say it in its own way when it was not.
        const v = d.v === 'saved' || d.v === 'reached' ? d.v : '';
        const key = 'app-moment:' + tool.id;
        const seen = read<Record<string, string>>(key, {});
        const today = new Date().toDateString();
        const at = d as { r?: unknown; c?: unknown; t?: unknown };
        const box = Array.isArray(at.r) ? at.r.slice(0, 4).map(Number) : [];
        const f = frame.current;
        const spot = v === 'reached' && f && box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0 ? ringRound({ x: box[0] + f.offsetLeft, y: box[1] + f.offsetTop, w: box[2], h: box[3] }, f.clientWidth) : null;
        const busy = !!document.querySelector('.k-sheet, .cu, .pn, .un-over') || document.hidden;
        const ok = !!v && seen[v] !== today && !busy && tappedAt.current !== openedAt.current && Date.now() - tappedAt.current < 4000 && (v === 'saved' || !!spot);
        if (ok) {
          write(key, { ...seen, [v]: today });
          const colour = typeof at.c === 'string' && /^(rgb\([\d.,\s%]+\)|#[0-9a-f]{6})$/i.test(at.c) ? at.c : '#ff5a3c';
          // They have used it on three days and have just met a goal: the win takes the whole screen, and then Apple's own star box may come (lib/stars.ts).
          const num = typeof at.t === 'string' && /^(?=.*\d)[\d.,:%£$€ a-z]{1,10}$/i.test(at.t.trim()) ? at.t.trim() : '';
          if (spot && num && starsDue(tool.id)) winScreen({ look: LOOKS[nextLook(LOOKS.length)], num, name: tool.name, colour, x: spot.x, y: spot.y, then: askStars });
          else if (spot) setRing({ ...spot, n: Date.now(), colour });
          else moment('saved', new Date().toLocaleString(dayWay(), { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }));
        }
        win.postMessage({ __host: 1, id: d.id, v: ok }, '*');
      } else if (d.op === 'awake') {
        keepAwake(d.v === true);
      } else if (d.op === 'newday') {
        // Left open into another day (lib/worldly.ts): opened again with what is saved in it, and "today" is today. Not while anything of ours is
        // open or being answered, nor twice in a day; the app asks again in a minute.
        const day = new Date().toDateString();
        if (openDay.current === day || busy.current) return;
        openDay.current = day;
        flush();
        void flushFiles();
        photos.current.clear();
        setLoaded(false);
        setAgain((n) => n + 1);
      } else if (NATIVE && d.op === 'cover') {
        void coverApp(d.v === true);
      } else if (NATIVE && d.op === 'buzz') {
        // navigator.vibrate in an app (FEEL in lib/make.ts): the phone's own buzz, and never a string of them run together.
        if (Date.now() - buzzed.current < 40) return;
        buzzed.current = Date.now();
        const n = Number(d.v); // 4, 8 and 24 are the kit's tick, tap and goal (UI.feel)
        void haptic(n === 24 ? 'heavy' : n >= 12 ? 'medium' : n <= 4 ? 'tick' : 'light');
      } else if (NATIVE && d.op === 'home') {
        pressBack(); // swiped from the edge at the app's first screen
      } else if (d.op === 'look') {
        const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
        const bg = typeof v.bg === 'string' && /^(rgba?\([\d.,\s%]+\)|#[0-9a-f]{3,8})$/i.test(v.bg) ? v.bg : '';
        lookRef.current?.({ bg, s: v.s === true, n: v.n === true, top: v.top === true });
      } else if (d.op === 'menu') {
        const list = Array.isArray(d.v) ? (d.v as unknown[]) : [];
        const items = list
          .filter((x): x is Kv => !!x && typeof x === 'object')
          .map((x) => ({ id: String(x.id || '').slice(0, 24), label: String(x.label || '').replace(/\s+/g, ' ').trim().slice(0, 24) }))
          .filter((x) => x.id && x.label)
          .slice(0, 4);
        menuRef.current?.(items);
      } else if (d.op === 'tour' && first?.hears(d, html, toursOn() && !filming(tool.id), (v) => win.postMessage({ __host: 1, id: d.id, v }, '*'))) {
        // ?feel=open: answered there
      } else if (d.op === 'tour') {
        // The first tips, once: nothing is kept until one has shown or the app was used without ('used'), and after that none comes by itself.
        // Then each one as it is shown, or all of them off when closed with the cross.
        const key = 'app-tour:' + tool.id;
        const was = read<TourSeen | null>(key, null);
        if (d.v === 'ask' && typeof d.id === 'number') {
          // Never under the reveal (?feel=reveal, Reveal in screens/ToolHost.tsx): a new app gets its tips once that has gone. Nor while Customise is open.
          const tell = (): void => void ((!NATIVE && document.documentElement.hasAttribute('data-rv')) || document.documentElement.matches('[data-under], [data-un]') ? window.setTimeout(tell, 300) : win.postMessage({ __host: 1, id: d.id, v: toursOn() && was === null && !filming(tool.id) ? unseenTips(html, null) : null }, '*'));
          tell();
        } else if (d.v === 'seen' && typeof d.k === 'string' && was !== 'off') {
          const had = Array.isArray(was) ? was : [];
          if (!had.includes(d.k)) write(key, [...had, d.k.slice(0, 120)].slice(-40));
          track('app_tour', { how: 'seen', model: modelIdOf(html) || 'ai', n: had.length + 1 });
          note({ t: 'tip' });
        } else if (d.v === 'used') {
          if (was === null && !filming(tool.id)) write(key, []);
        } else if (d.v === 'off') {
          write(key, 'off');
          track('app_tour', { how: 'off', model: modelIdOf(html) || 'ai' });
          note({ t: 'tips-off' });
        }
      } else if (d.op === 'report' || d.op === 'remove' || d.op === 'remind') {
        opRef.current?.(d.op);
      } else if (d.op === 'err') {
        const m = plainErr(String(d.m || 'error').slice(0, 600), html);
        note({ t: 'err', m: m.slice(0, 120) });
        mend(m);
      }
    };
    // Put away as well as closed (22 December 2026): a phone short of memory ends a page it cannot see without telling it, and
    // what was saved in the last moment went with it.
    const put = () => {
      if (!document.hidden) return;
      if (timer.current) flush();
      void flushFiles();
    };
    void followAlerts(tool, html, kv.current, false);
    window.addEventListener('message', on);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', put);
    return () => {
      window.removeEventListener('message', on);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', put);
      const rang = dropBell(kv.current); // first: a save that is waiting would leave the bell with the phone
      if (timer.current || rang) flush();
    };
  }, [tool.id, html, mending, wish, place, both, first]);

  if (!html)
    return (
      <div className="k-empty">
        {/* A description this version cannot draw has never been seen: npm run check opens every one there is in this code. */}
        <p>{planned ? 'This app could not be opened. What you saved in it is still on your phone.' : 'This app is not on this device.'}</p>
      </div>
    );
  if (off) {
    // On the app's own page colour (ToolHost.tsx), so in black or white, whichever reads on it.
    const page = conceptOf(html.slice(0, 1500)).colours[0];
    return (
      <div className="k-empty" style={page ? { color: inkOn(page) } : undefined}>
        <p>This app is switched off for now. What you saved in it is still on your phone.</p>
      </div>
    );
  }
  busy.current = mending || !!(imp || shot || ask18 || place || askAi || going || to || fault || blocked) || watch.current !== null || !!nativeStop.current || !!asking.current;
  if (!fontReady || (FEEL && !first)) return <div className="ap-wrap ap-launch" aria-hidden="true" />;
  const page = withoutReminder(frameDoc(forWhom(html), true, appSetup(tool.id), brought, fontById(fontId), accent, firstInset, units), html, wasOver);
  return (
    <div className={cx('ap-wrap', !!game && 'is-game')}>
      <iframe ref={frame} key={again + ':' + (planned ? pageHash(stored) : html.length + ':' + html.slice(-40))} className={cx('ap-frame', loaded && 'is-loaded')} title={tool.name} sandbox="allow-scripts allow-forms" onLoad={up} srcDoc={first ? first.page(page) : page} />
      {ring && <Marker key={ring.n} ring={ring} onEnd={() => setRing(null)} />}
      <ImportSheet
        spec={imp?.spec || null}
        onDone={(r: Imported) => {
          if (!r) closedIt();
          if (imp) reply(imp.id, r);
          setImp(null);
        }}
      />
      <PhotoSheet
        open={!!shot}
        // Only an app that asks Claude can have a photo read, and only where Claude may be asked at all (tooYoung).
        read={!silent() && !tooYoung() && reach(html, planned).includes('ask Claude')}
        refused={!!shot?.off}
        name={tool.name}
        onDone={(p) => {
          if (shot) {
            if (p) reply(shot.id, keepPhoto(p));
            else {
              closedIt();
              reply(shot.id, null);
            }
          }
          setShot(null);
        }}
      />
      <AdultSheet
        open={!!ask18}
        onDone={(ok) => {
          if (ask18) {
            if (ok === null) closedIt();
            else {
              patchSettings({ age: ok ? 'adult' : 'teen' }); // stays on this phone: never an event (the screen says so)
            }
            reply(ask18.id, ok);
          }
          setAsk18(null);
        }}
      />
      <AskAiSheet open={askAi} name={tool.name} both={both} onDone={(ok) => askedAi.current?.(ok)} />
      {STORE && <SendAsk name={tool.name} going={going} onDone={(ok) => sendIt.current?.(ok)} />}
      {STORE && (
        <Sheet open={!!to} onClose={() => setTo('')} title={/^mailto/i.test(to) ? 'Write an email?' : 'Send a message?'}>
          <div className="p2-body">
            <p className="p2-to">{to.replace(/^\w+:/, '')}</p>
            <a className="k-slab is-acc sz-lg" href={/^mailto/i.test(to) ? to : to.replace(/[\s().-]/g, '')} onClick={() => setTo('')}>
              Open it
            </a>
            <Slab size="lg" sound="back" onClick={() => setTo('')}>
              Not now
            </Slab>
          </div>
        </Sheet>
      )}
      {STORE && <BlockedSheet open={blocked} onClose={() => setBlocked(false)} />}
      {CODE_WAY && fault && !mending && <FaultLine id={tool.id} html={html} onFix={() => mendNow.current(fault)} onDone={() => setFault('')} />}
      {STORE && !fault && !mending && <LeftLine id={tool.id} />}
      <PlaceSheet
        open={place}
        name={tool.name}
        onDone={(ok) => {
          setPlace(false);
          track('app_place', { ok });
          if (ok) {
            placeOk.current = true;
            locate.current();
          } else {
            closedIt();
            frame.current?.contentWindow?.postMessage({ __host: 1, op: 'loc', v: { error: 'denied' } }, '*');
          }
        }}
      />
      {CODE_WAY && mending && (
        <div className="ap-mend" role="status">
          <EMark size={44} />
          <b>Fixing a fault</b>
          <span className="small muted">It did not start properly, so it is being put right. About a minute.</span>
        </div>
      )}
    </div>
  );
}
