// Runs an app the AI wrote, inside a sealed frame. The frame cannot reach this app's own data or the network. Its one
// way out is window.host (see lib/make.ts), which this piece answers: values are kept on the device under this tool;
// rows the person brings in come through ImportSheet; and since 0.14.0, lookups, AI answers and photos come through
// here too (lib/net.ts and PhotoSheet), each with a limit per minute so a faulty app cannot run up a bill in a loop.
import { useEffect, useMemo, useRef, useState } from 'react';
import { EMark } from '../ui/mark';
import { aiOn } from '../lib/ai';
import { netCall, netWeb } from '../lib/net';
import { appBrought, appSetup, frameDoc, saveAppBrought, saveAppHtml, writeApp } from '../lib/make';
import { fontById } from '../lib/fonts';
import { read, useStore, write } from '../lib/store';
import { helping, keep } from '../lib/keep';
import { getSettings, patchSettings, track } from '../lib/track';
import { type TourSeen, modelIdOf, unseenTips } from '../lib/tour';
import { cleanFields } from '../lib/table';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { type ImportSpec, type Imported, ImportSheet } from './ImportSheet';
import { PhotoSheet } from './PhotoSheet';
import { AdultSheet } from './AdultSheet';
import { PlaceSheet } from './PlaceSheet';
import { toast } from '../ui/kit';
import { watchRun } from '../lib/native';
import { askEach } from '../lib/ask';
import { isStuck, started, starting, stuckKey } from '../lib/guard';

type Kv = Record<string, unknown>;
const ROOM = 3_000_000; // about 3MB of saved values for one app: far more than a personal tool needs
// How often one app may ask for things from outside, per minute. A real app needs a handful; a fault that asks in a loop
// is stopped here, and the server has a daily limit for each phone as well.
const PER_MIN = { web: 40, ai: 10 };
// First-time tips (lib/tour.ts). The test walk taps through apps without them, unless its address asks for them.
const toursOn = () => !(typeof navigator !== 'undefined' && navigator.webdriver) || /[?&]tours=1(&|#|$)/.test(location.search + '&');
const LIMIT_SAID = { done: false };
// How much one app may say in a second (tests/escape.py: twenty thousand messages). A real app sends a handful, or a few
// hundred as it saves a lot at once; past this they are dropped, so a runaway app cannot bury the phone.
const PER_SEC = { all: 1500, drawn: 40 };
// A sheet of ours that an app opened (a photo, an import, an age, where you are): once the person has closed it, the app
// cannot put it straight back, and after five in a minute it stays shut for the rest of that minute.
const NAG = { rest: 700, most: 5 };

export type AppLook = { bg: string; s: boolean; n: boolean };
export type HostInset = { top: number; cap: number };
export type HostItem = { id: string; label: string };
export function AppFrame({ tool, wish, onLook, inset, onMenu, cmd, onHostOp, onSaved }: { tool: Tool; wish: string; onLook?: (l: AppLook) => void; inset?: HostInset | null; onMenu?: (items: HostItem[]) => void; cmd?: { current: ((op: string, v: unknown) => void) | null }; onHostOp?: (op: 'report' | 'remove' | 'remind') => void; onSaved?: () => void }) {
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
  const html = useStore<string>('app:' + tool.id, '');
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const frame = useRef<HTMLIFrameElement>(null);
  const kv = useRef<Kv>(read<Kv>('d:' + tool.id, {}));
  const timer = useRef(0);
  const born = useRef(Date.now());
  const tried = useRef<Set<string>>(new Set()); // versions already sent for repair once: never twice, or a stubborn fault would cost money in a loop
  const [mending, setMending] = useState(false);
  const lastCall = useRef(0);
  // An import the app asked for: the sheet is open until the person brings rows in or closes it.
  const [imp, setImp] = useState<{ id: number; spec: ImportSpec } | null>(null);
  // A photo the app asked for: the sheet is open until the person takes or chooses one, or closes it.
  const [shot, setShot] = useState<{ id: number } | null>(null);
  // Whether the person is 18 or over, asked for by the app (host.adult) when nobody has said yet: the sheet is open until they answer.
  const [ask18, setAsk18] = useState<{ id: number } | null>(null);
  // Photos taken for this app, kept here (never in the app) until it asks for one to be read. A few, for a short while.
  const photos = useRef(new Map<string, { full: string; at: number }>());
  const used = useRef<{ web: number[]; ai: number[] }>({ web: [], ai: [] });
  const shut = useRef<number[]>([]);
  const closedIt = () => void shut.current.push(Date.now());
  const mayOpen = (): boolean => {
    const t = Date.now();
    shut.current = shut.current.filter((x) => t - x < 60000);
    return shut.current.length < NAG.most && t - (shut.current[shut.current.length - 1] || 0) > NAG.rest;
  };
  const said = useRef({ t: 0, all: 0, drawn: 0 });
  const tooMuch = (op: unknown): boolean => {
    const t = Date.now();
    const m = said.current;
    if (t - m.t > 1000) (m.t = t), (m.all = 0), (m.drawn = 0);
    m.all++;
    if (op === 'look' || op === 'menu') m.drawn++;
    return m.all > PER_SEC.all || ((op === 'look' || op === 'menu') && m.drawn > PER_SEC.drawn);
  };
  // Whether this app may know where the phone is (lib/ask.ts): the sheet is open until the person answers.
  const [place, setPlace] = useState(false);
  const locate = useRef<() => void>(() => undefined);
  const reply = (id: number, v: unknown) => frame.current?.contentWindow?.postMessage({ __host: 1, id, v }, '*');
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
    if (!html) return;
    // Noted while it starts (lib/guard.ts): crossed out below once it is up, or when it is closed.
    starting(tool.id);
    return () => started(tool.id);
  }, [html, tool.id]);
  const up = () => {
    sendInset();
    setLoaded(true);
    window.setTimeout(() => {
      started(tool.id);
      if (isStuck(tool.id)) write(stuckKey(tool.id), false);
    }, 1500);
  };
  // What the person brought in while the app was being written, handed over until the app has saved anything of its
  // own (then it is the app's, and the copy here is dropped). Worked out once per version, so the frame never reloads.
  const brought = useMemo(() => (Object.keys(kv.current).length ? [] : appBrought(tool.id)), [html, tool.id]);

  useEffect(() => {
    const flush = () => {
      window.clearTimeout(timer.current);
      timer.current = 0;
      write('d:' + tool.id, kv.current);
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
      if (op === 'web') {
        const src = typeof v.src === 'string' ? v.src.slice(0, 20) : '';
        const q = v.q && typeof v.q === 'object' && !Array.isArray(v.q) ? (v.q as Kv) : {};
        let size = Infinity;
        try {
          size = JSON.stringify(q).length;
        } catch {
          /* not something that can be sent */
        }
        if (!src || size > 2000 || !allow('web')) return null;
        const r = await netWeb(src, q);
        track('app_net', { op, src, ok: r.ok, why: r.ok ? null : r.why });
        note({ t: 'web', src, ok: r.ok });
        return r.ok ? r.data : null;
      }
      const ph = v.photo && typeof v.photo === 'object' ? (v.photo as Kv).id : v.photo;
      const pid = typeof ph === 'string' ? ph : '';
      const image = pid ? photos.current.get(pid)?.full || '' : '';
      const words = String((op === 'ai' ? v.ask : v.text) || '').slice(0, op === 'ai' ? 6000 : 1500);
      if ((pid && !image) || (!image && !words.trim()) || !allow('ai')) return null;
      // adult: the person has said they are 18 or over (here or in the iPhone app's age question), so the AI may score how
      // they look. Set by the phone from its own settings, never by the written app.
      const adult = getSettings().age === 'adult' || undefined;
      const r = await netCall(op === 'ai' ? { kind: 'ai', ask: words, json: v.json === true, max: typeof v.max === 'number' ? v.max : undefined, image: image || undefined, adult } : { kind: 'food', text: words, image: image || undefined });
      track('app_net', { op, photo: !!image, ok: r.ok, why: r.ok ? null : r.why });
      note({ t: op, photo: !!image, ok: r.ok });
      if (!r.ok && (r.why === 'device_limit' || r.why === 'budget') && !LIMIT_SAID.done) {
        LIMIT_SAID.done = true;
        toast('Your apps have used today’s AI. It is back tomorrow.');
      }
      return r.ok ? r.data : null;
    };
    const mend = (err: string) => {
      // Only a fault as the app starts is sent for repair by itself. Later ones are left for the person to describe.
      if (mending || !aiOn() || Date.now() - born.current > 6000 || tried.current.has(html)) return;
      tried.current.add(html);
      setMending(true);
      track('app_repair', { stage: 'start' });
      void writeApp({ kind: 'repair', wish, html, err }, () => {}).then((r) => {
        setMending(false);
        track('app_repair', { stage: r.ok ? 'done' : 'fail', why: r.ok ? null : r.why });
        if (r.ok) {
          keep('app', { tool: tool.id, html: r.html, data: { after: 'repair', err: err.slice(0, 200) } });
          saveAppHtml(tool.id, r.html);
        } else toast('This app has a fault. Tap Customise to say what is wrong.');
      });
    };
    const on = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win) return;
      const d = e.data as { __host?: number; op?: string; id?: number; k?: string; v?: unknown; m?: string } | null;
      if (!d || typeof d !== 'object' || d.__host !== 1 || tooMuch(d.op)) return;
      if (d.op === 'get' && typeof d.k === 'string') win.postMessage({ __host: 1, id: d.id, v: Object.prototype.hasOwnProperty.call(kv.current, d.k) ? kv.current[d.k] : null }, '*');
      else if (d.op === 'set' && d.k === '__proto__') win.postMessage({ __host: 1, id: d.id, v: false }, '*');
      else if (d.op === 'set' && typeof d.k === 'string') {
        const next = { ...kv.current, [d.k.slice(0, 80)]: d.v };
        let fits = false;
        try {
          fits = JSON.stringify(next).length <= ROOM;
        } catch {
          /* not something that can be saved */
        }
        if (fits) {
          kv.current = next;
          if (!timer.current) timer.current = window.setTimeout(flush, 400);
          savedRef.current?.();
          if (helping()) {
            let n = 0;
            try {
              n = JSON.stringify(d.v ?? null).length;
            } catch {
              /* not measurable */
            }
            note({ t: 'save', k: d.k.split(/[:/#|]/)[0].slice(0, 24), n, i: Array.isArray(d.v) ? d.v.length : null });
          }
        }
        win.postMessage({ __host: 1, id: d.id, v: fits }, '*');
      } else if (d.op === 'use') {
        const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
        const cut = (x: unknown, n: number) => (typeof x === 'string' ? x.slice(0, n) : '');
        note({ t: 'tap', tag: cut(v.tag, 12), id: cut(v.id, 30), c: cut(v.c, 40), r: cut(v.r, 12), l: cut(v.l, 24) });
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
          stopWatch();
          return;
        }
        if (watch.current !== null || nativeStop.current || place) return;
        const begin = () => {
          note({ t: 'loc' });
          const fix = (v: unknown) => win.postMessage({ __host: 1, op: 'loc', v }, '*');
          // In the iPhone app the run keeps being tracked with the screen locked (native.ts); elsewhere the browser's own
          // location, while the page is open.
          void watchRun(
            (f) => fix(f),
            (why) => fix({ error: why }),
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
        if (!askEach() || read<boolean>('app-place:' + tool.id, false)) return begin();
        if (!mayOpen()) return win.postMessage({ __host: 1, op: 'loc', v: { error: 'denied' } }, '*');
        locate.current = begin;
        setPlace(true);
      } else if (d.op === 'call') {
        // A phone number tapped in the app (the quit app's helplines): a sealed frame cannot dial, so we do, and the phone
        // asks before it calls. Only on a tap, and only a number or an address.
        const to = String(d.v || '');
        const active = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
        if ((active && !active.isActive) || Date.now() - lastCall.current < 1500) return;
        if (!/^(tel|sms):[+\d][\d\s().-]{1,20}$/i.test(to) && !/^mailto:[^\s@?&]+@[^\s@?&]+$/i.test(to)) return;
        lastCall.current = Date.now();
        track('app_call', { kind: to.split(':')[0].toLowerCase() });
        window.location.href = to.replace(/[\s().-]/g, (c) => (/^mailto/i.test(to) ? c : ''));
      } else if (d.op === 'look') {
        const v = d.v && typeof d.v === 'object' ? (d.v as Kv) : {};
        const bg = typeof v.bg === 'string' && /^(rgba?\([\d.,\s%]+\)|#[0-9a-f]{3,8})$/i.test(v.bg) ? v.bg : '';
        lookRef.current?.({ bg, s: v.s === true, n: v.n === true });
      } else if (d.op === 'menu') {
        const list = Array.isArray(d.v) ? (d.v as unknown[]) : [];
        const items = list
          .filter((x): x is Kv => !!x && typeof x === 'object')
          .map((x) => ({ id: String(x.id || '').slice(0, 24), label: String(x.label || '').replace(/\s+/g, ' ').trim().slice(0, 24) }))
          .filter((x) => x.id && x.label)
          .slice(0, 4);
        menuRef.current?.(items);
      } else if (d.op === 'tour') {
        // The tips the app has not shown yet; then each one as it is shown, or all of them off when closed with the cross.
        const key = 'app-tour:' + tool.id;
        const was = read<TourSeen | null>(key, null);
        if (d.v === 'ask' && typeof d.id === 'number') {
          win.postMessage({ __host: 1, id: d.id, v: toursOn() ? unseenTips(html, was) : null }, '*');
        } else if (d.v === 'seen' && typeof d.k === 'string' && was !== 'off') {
          const had = Array.isArray(was) ? was : [];
          if (!had.includes(d.k)) write(key, [...had, d.k.slice(0, 120)].slice(-40));
          track('app_tour', { how: 'seen', model: modelIdOf(html) || 'ai', n: had.length + 1 });
          note({ t: 'tip' });
        } else if (d.v === 'off') {
          write(key, 'off');
          track('app_tour', { how: 'off', model: modelIdOf(html) || 'ai' });
          note({ t: 'tips-off' });
        }
      } else if (d.op === 'report' || d.op === 'remove' || d.op === 'remind') {
        opRef.current?.(d.op);
      } else if (d.op === 'err') {
        note({ t: 'err', m: String(d.m || 'error').slice(0, 120) });
        mend(String(d.m || 'error'));
      }
    };
    window.addEventListener('message', on);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('message', on);
      window.removeEventListener('pagehide', flush);
      if (timer.current) flush();
    };
  }, [tool.id, html, mending, wish, place]);

  if (!html)
    return (
      <div className="k-empty">
        <p>This app is not on this device.</p>
      </div>
    );
  return (
    <div className="ap-wrap">
      <iframe ref={frame} key={html.length + ':' + html.slice(-40)} className={cx('ap-frame', loaded && 'is-loaded')} title={tool.name} sandbox="allow-scripts allow-forms" onLoad={up} srcDoc={frameDoc(html, true, appSetup(tool.id), brought, fontById(fontId), accent, firstInset)} />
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
        onDone={(p) => {
          if (shot) {
            if (p) {
              const now = Date.now();
              for (const [k, x] of photos.current) if (now - x.at > 30 * 60000) photos.current.delete(k);
              while (photos.current.size >= 6) photos.current.delete(photos.current.keys().next().value as string);
              const pid = 'p' + now.toString(36) + Math.random().toString(36).slice(2, 8);
              photos.current.set(pid, { full: p.full, at: now });
              reply(shot.id, { id: pid, thumb: p.thumb, w: p.w, h: p.h });
            } else {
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
              patchSettings({ age: ok ? 'adult' : 'teen' });
              track('age_set', { age: ok ? 'adult' : 'teen', from: 'app' });
            }
            reply(ask18.id, ok);
          }
          setAsk18(null);
        }}
      />
      <PlaceSheet
        open={place}
        name={tool.name}
        onDone={(ok) => {
          setPlace(false);
          track('app_place', { ok });
          if (ok) {
            write('app-place:' + tool.id, true);
            locate.current();
          } else {
            closedIt();
            frame.current?.contentWindow?.postMessage({ __host: 1, op: 'loc', v: { error: 'denied' } }, '*');
          }
        }}
      />
      {mending && (
        <div className="ap-mend" role="status">
          <EMark size={44} />
          <b>Fixing a fault</b>
          <span className="small muted">It did not start properly, so it is being put right. About a minute.</span>
        </div>
      )}
    </div>
  );
}
