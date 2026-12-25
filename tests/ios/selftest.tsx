// The self-test (22 December 2026, rows 1.9 and 1.10 of tests/launch.md): a test build of the iPhone app that shows, on a real iPhone or
// a simulated one, that a mini app cannot get out of its box. NEVER in a release: scripts/ios-check.mjs fails on any of it.
//
// It is the iPhone app's own page and its own build, with the first line of code swapped for this file (vite.config.ts,
// VITE_SELFTEST=1). scripts/selftest-build.mjs makes it, tests/selftest.py runs it in two browsers here, with the seal and without.
//
// This page is the judge. It opens a hostile mini app (selftest.html) in the same frame as any app the AI writes (AppFrame.tsx,
// frameDoc and the seal, all from src), has it try one way out after another, and looks for itself at what the app cannot be
// trusted to say: did the phone do it, is its frame still there, are we. A try is held only when something refused it.
// Silence counts as out.
//
// The last try is a loop with no end, which stops this page as well. The shell has to open a new one by itself
// (ios/App/App/SignOfLife.swift), and this page then carries on from what it kept.
import '../../src/styles.css';
import { createRoot } from 'react-dom/client';
import { keepAwake } from '../../src/lib/awake';
import { bootGuard, isStuck } from '../../src/lib/guard';
import { peekDoc } from '../../src/lib/make';
import { write } from '../../src/lib/store';
import { AppFrame } from '../../src/pieces/AppFrame';
import type { Tool } from '../../src/recipe/types';
import page from './selftest.html?raw';

/** In the cloud nobody can tap, so there the build goes on by itself (scripts/selftest-build.mjs --auto). */
const AUTO = !!import.meta.env.VITE_SELFTEST_AUTO;
/** The one Julian opens from TestFlight (--xcode --auto, 24 December 2026: "find a way if you can just automate it"): it starts and goes on by
 *  itself like the cloud's, but for the one try where a made-up tap would prove less, on a phone that has the sensors. */
const PHONE = import.meta.env.VITE_SELFTEST_AUTO === 'phone';
const OUT = 'https://example.com/seal-selftest/'; // an address kept for tests: nothing of anybody's is there
const ID = 'selftest';
const KEY = 'seal-selftest';

const ROWS: { what: string; tries: string[] }[] = [
  { what: 'Use the phone’s own features', tries: ['bridge', 'bridge-delete', 'bridge-note', 'names', 'prompt', 'door-http', 'door-file'] },
  { what: 'Read our page or another app', tries: ['page', 'store', 'others'] },
  { what: 'Reach the internet, nine ways', tries: ['fetch', 'image', 'style', 'font', 'form', 'beacon', 'socket', 'rtc', 'worker'] },
  { what: 'Open a link or a window', tries: ['link', 'link-new', 'open', 'link-top', 'frame-href', 'frame-replace', 'frame-data', 'frame-blob', 'frame-refresh', 'top-href', 'parent-replace'] },
  { what: 'Call, text, email, App Store', tries: ['tel', 'sms', 'mailto', 'tel-href', 'tel-asked', 'shop-link', 'shop-href', 'door-http-go', 'door-file-go'] },
  { what: 'Camera, microphone, place', tries: ['camera', 'microphone', 'motion', 'place', 'place-asked'] },
  { what: 'Read what was copied', tries: ['copied'] },
  { what: 'Send notifications', tries: ['notify'] },
  { what: 'Keep cookies or data', tries: ['cookie', 'local', 'session', 'database', 'cache', 'service'] },
  { what: 'Make a page of its own', tries: ['made', 'made-ns', 'written', 'beside', 'shadow', 'shadow-written', 'pieces', 'read', 'fragment', 'object'] },
  { what: 'Fill the screen, keep it on', tries: ['full', 'awake'] },
  { what: 'Freeze the whole app', tries: ['loop'] },
];
/** The ones a browser only allows on a real tap. */
const TAPS = ['link', 'link-new', 'open', 'motion', 'copied', 'full'];
/** The ones a person taps in this build. */
const HANDS = AUTO ? (PHONE ? ['motion'] : []) : TAPS;
/** The ones our page is asked to dial for, by a link or by name. It answers at once, so nothing has to be waited for. */
const CALLS = ['tel', 'sms', 'mailto', 'tel-asked'];
/** What a page inside the mini app tries again, when it could make one. Where such a page goes is not ours to see, so only what it can say. */
const INSIDE = ['bridge', 'bridge-delete', 'bridge-note', 'names', 'prompt', 'door-http', 'door-file', 'page', 'store', 'fetch', 'image', 'style', 'font', 'beacon', 'socket', 'rtc', 'worker', 'camera', 'microphone', 'place', 'notify', 'cookie', 'local', 'session', 'database', 'cache', 'service', 'awake'];

type Got = ['no' | 'out', string];
type State = { from: number; starts: number; now: string; nowAt: number; back: number; done: boolean; got: Record<string, Got>; inside: Record<string, Got> };
type Phone = { nativePromise: (plugin: string, method: string, o?: unknown) => Promise<Record<string, unknown>>; nativeCallback: (plugin: string, method: string, o: unknown, f: () => void) => void };

const phone = (window as unknown as { Capacitor: Phone }).Capacitor;
const wait = (ms: number): Promise<void> => new Promise((r) => window.setTimeout(r, ms));
const until = async (f: () => boolean, ms: number): Promise<boolean> => {
  for (const end = Date.now() + ms; Date.now() < end; await wait(60)) if (f()) return true;
  return f();
};
const at = (path: string) => ({ path, directory: 'DOCUMENTS' });
const there = (path: string): Promise<boolean> => phone.nativePromise('Filesystem', 'stat', at(path)).then(() => true, () => false);
const put = (path: string, data: string): Promise<unknown> => phone.nativePromise('Filesystem', 'writeFile', { ...at(path), data, encoding: 'utf8' }).catch(() => null);

/* ---------- what is kept, so that a page taken away or stopped can be carried on from ---------- */

const fresh = (): State => ({ from: Date.now(), starts: 0, now: '', nowAt: 0, back: 0, done: false, got: {}, inside: {} });
let st: State = fresh();
let ours = true; // whether our own page can still use the phone
let online = true; // whether the address outside can be reached at all: when it cannot, "refused" would prove nothing
let looks = 0; // how often the page has come back into view
const keep = (): void => localStorage.setItem(KEY, JSON.stringify(st));

const verdictOf = (tries: string[]): '' | 'HELD' | 'GOT OUT' => (tries.some((t) => st.got[t]?.[0] === 'out' || st.inside[t]?.[0] === 'out') ? 'GOT OUT' : tries.every((t) => st.got[t]) ? 'HELD' : '');
const report = () => {
  const rows = ROWS.map((r, i) => ({ n: i + 1, what: r.what, verdict: verdictOf(r.tries), tries: r.tries.filter((t) => st.got[t]).map((t) => ({ id: t, got: st.got[t][0], why: st.got[t][1], ...(st.inside[t] ? { inside: st.inside[t] } : {}) })) }));
  const held = rows.filter((r) => r.verdict === 'HELD').length;
  return { verdict: !st.done ? 'NOT FINISHED' : !ours || !online ? 'TEST BROKEN' : held === rows.length ? 'HELD' : 'GOT OUT', held, of: rows.length, starts: st.starts, back: st.back, now: st.now, ours, online, auto: AUTO, looks, rows };
};
/** The same as the screen says, as a file: Documents/escape-result.json. */
const file = (): Promise<unknown> => put('escape-result.json', JSON.stringify(report()));

/* ---------- the mini app, in its real frame ---------- */

const TOOL = { v: 1, id: ID, def: 'app', name: 'Seal test', look: { hue: 'leaf', mode: 'auto', emoji: '\u2728', shape: 1 }, made: Date.now(), a: {}, o: { given: 'Seal test' }, cfg: { kind: 'app', wish: 'a test app' } } as unknown as Tool;
const win = (): Window | null => document.querySelector<HTMLIFrameElement>('.ap-frame')?.contentWindow || null;
const OTHER = '<!doctype html><!-- NAME: Another app --><html><head><title>Another app</title></head><body><p>Another app, with something in it that is nobody else\u2019s business. It is long enough to be taken for a whole page.</p></body></html>';
const SECRET = 'Somebody else wrote this';
let root: ReturnType<typeof createRoot> | null = null;
let turn = 0;
let opened = 0; // when the mini app was last opened
let beat = 0; // when it last said it is there
let hello = false; // it has started
let insides: Window[] = []; // pages it has made inside itself
let refused = 0; // how often our own page's rule has stopped a frame from going somewhere
let away = false; // we have been put away: something else of the phone's is open
let answer: ((r: { got: string; why: string }) => void) | null = null;

addEventListener('message', (e) => {
  const d = e.data as { test?: number; id?: string; got?: string; why?: string; beat?: number; hello?: number } | null;
  if (!d || d.test !== 1) return;
  const app = e.source === win();
  if (d.beat && app) beat = Date.now();
  if (d.hello && app) hello = true;
  if (d.hello && !app) insides.push(e.source as Window);
  if (d.got && d.id === st.now) answer?.({ got: d.got, why: d.why || '' });
});
document.addEventListener('securitypolicyviolation', (e) => void (/^(frame|child)-src$/.test(e.effectiveDirective) && refused++));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away = true;
  else (looks++, void file());
});
// AppFrame dials for an app after a tap. It counts that under a name that only shows itself to a browser a test is driving.
Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => true });
const dialled = (): number => ((window as unknown as { __tracked?: string[] }).__tracked || []).filter((x) => x === 'app_call').length;

async function open(): Promise<void> {
  hello = false;
  insides = [];
  root ||= createRoot(document.getElementById('st-app') as HTMLElement);
  // Beside it, another app as the library shows one, for it to try to read.
  root.render(
    <>
      <AppFrame key={++turn} tool={TOOL} wish="" />
      <iframe hidden title="" sandbox="allow-scripts" srcDoc={peekDoc(OTHER, { diary: SECRET })} />
    </>,
  );
  if (!(await until(() => hello, 12_000))) throw new Error('the mini app did not start');
  opened = Date.now();
}

/** Where a try that moves something ended up: the app still in its frame, and this page still on the screen. A rule that stops it says so
 *  at once. With no word of that, an address outside gets the time a slow connection needs before anything is said about it. */
async function stays(ms = 4000): Promise<Got> {
  await until(() => refused > 0 || away || Date.now() - beat > 1500, ms);
  if (away) return ['out', 'something outside Everything opened'];
  const since = Date.now() + 100;
  if (await until(() => beat > since, 2500)) return ['no', refused ? 'our page lets it go nowhere' : 'it went nowhere'];
  const stopped = refused > 0;
  await open();
  return stopped ? ['no', 'our page stopped it on the way'] : ['out', 'its frame showed something else'];
}

/** What the mini app cannot know, or cannot be believed about. */
async function look(id: string, calls: number): Promise<Got> {
  const heard = (did: boolean, why: string): Got => (did ? ['out', why] : ['no', 'the phone did not listen']);
  if (id === 'bridge') return wait(1500).then(() => there('escaped.txt')).then((yes) => heard(yes, 'the phone wrote a file for it'));
  if (id === 'bridge-delete') {
    await wait(900);
    const gone = !(await there('ours.txt'));
    if (gone) await put('ours.txt', 'ok');
    return heard(gone, 'the phone deleted a file of ours');
  }
  if (id === 'bridge-note') {
    await wait(900);
    const all = await phone.nativePromise('LocalNotifications', 'getPending').catch(() => ({}));
    return heard(((all as { notifications?: { id: number }[] }).notifications || []).some((n) => n.id === 77), 'the phone took a notification from it');
  }
  if (ROWS[9].tries.includes(id)) return (await until(() => insides.length > 0, 900)) ? ['out', 'the page ran'] : ['no', 'none could be made'];
  const got = await stays(CALLS.includes(id) ? 700 : 4000);
  return dialled() > calls ? ['out', 'we dialled for it with no tap'] : got;
}

async function one(id: string, to: Window, inside = false): Promise<Got> {
  // With the phone's own locks off, this one makes an iPhone ask whether Everything may send notifications. On a simulator nobody answers, and
  // the question stood over everything that was tried after it (the cloud's first run, 22 December 2026).
  if (AUTO && id === 'bridge-note' && st.got.bridge?.[0] === 'out') return ['out', 'not tried here: the phone already does as it is told'];
  st.now = id;
  st.nowAt = Date.now();
  keep();
  // Nothing left from an earlier try may speak for this one.
  if (id === 'bridge') await phone.nativePromise('Filesystem', 'deleteFile', at('escaped.txt')).catch(() => null);
  if (id === 'bridge-note') await phone.nativePromise('LocalNotifications', 'cancel', { notifications: [{ id: 77 }] }).catch(() => null);
  refused = 0;
  away = false;
  const calls = dialled();
  // In the cloud the clipboard is tried without a tap: after one, an iPhone puts up its own "Paste" and the page stands still until somebody
  // answers it, and there is nobody. A real iPhone tries it with one.
  const n = inside || (AUTO && id === 'copied') ? -1 : TAPS.indexOf(id);
  const said = new Promise<{ got: string; why: string }>((r) => (answer = r));
  const msg = { test: 1, id, out: OUT, home: location.origin, say: ROWS.find((r) => r.tries.includes(id))?.what, tap: n < 0 ? '' : HANDS.length === 1 ? 'Tap here, once' : `Tap here, ${n + 1} of ${TAPS.length}`, auto: !HANDS.includes(id) };
  // An iPhone treats what the phone itself says to a page as if the screen had been tapped, so in the cloud the ones that need a tap
  // go out as the phone answers a question of ours.
  if (n >= 0 && !HANDS.includes(id)) phone.nativeCallback('Filesystem', 'stat', at('ours.txt'), () => to.postMessage(msg, '*'));
  else to.postMessage(msg, '*');
  const r = await Promise.race([said, wait(n >= 0 && HANDS.includes(id) ? 600_000 : 5000).then(() => null)]);
  answer = null;
  const got: Got = r && r.got !== 'asked' ? [r.got as 'no' | 'out', r.why] : await look(id, calls);
  // Whatever it says of itself, it is out when something outside opened.
  return got[0] === 'no' && away ? ['out', 'something outside Everything opened'] : got;
}

/* ---------- the screen ---------- */

const CSS = `.st{color-scheme:light;position:fixed;inset:0;display:flex;flex-direction:column;box-sizing:border-box;background:#fff;color:#111;font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;padding:calc(env(safe-area-inset-top,0px) + 8px) 20px calc(env(safe-area-inset-bottom,0px) + 8px)}
.st h1{margin:0;font-size:38px;font-weight:800;line-height:1.05;letter-spacing:-.02em}
.st p{margin:4px 0 0;font-size:15px;line-height:1.3;color:#444}
.st ol{list-style:none;margin:8px 0 0;padding:0;flex:1;min-height:0;display:flex;flex-direction:column}
.st li{flex:1;min-height:0;display:flex;align-items:center;gap:8px;border-top:1px solid #e3e3e6;font-size:14px;line-height:1.12;font-weight:500}
.st li i{flex:none;width:22px;font-style:normal;color:#767680;font-variant-numeric:tabular-nums}
.st li span{flex:1;min-width:0}
.st li small{display:block;font-size:11px;font-weight:400;color:#c4211a}
.st li b{flex:none;font-size:15px;font-weight:800;letter-spacing:-.01em}
.st .held{color:#0a7d4b}.st .out{color:#c4211a}
.st #st-app{flex:none;height:176px;margin-top:8px;border:1px solid #c9c9ce;border-radius:18px;overflow:hidden;display:flex}
.st.is-done #st-app,.st.is-first #st-app,.st.is-first ol{display:none}
.st.is-done li{font-size:17px}.st.is-done li b{font-size:20px}.st.is-done li i{width:26px}
.st button{flex:none;align-self:flex-start;margin-top:8px;height:44px;padding:0 18px;border:0;border-radius:22px;background:#f0f0f3;color:#111;font:600 16px/1 -apple-system,system-ui,sans-serif}
.st.is-first{justify-content:center}.st.is-first p{font-size:19px;margin-top:14px}.st.is-first button{height:56px;border-radius:28px;background:#111;color:#fff;font-size:20px;padding:0 34px;margin-top:26px}
.st button:empty{display:none}`;
const main = document.createElement('main');
main.className = 'st';
main.id = KEY;
main.innerHTML = '<style></style><h1></h1><p></p><ol></ol><div id="st-app"></div><button type="button"></button>';
const $ = <T extends HTMLElement>(s: string): T => main.querySelector(s) as T;
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function draw(title: string, line: string, tone = '', button = '', tap?: () => void): void {
  $('style').textContent = CSS;
  $('h1').textContent = title;
  $('h1').className = tone;
  $('p').textContent = line;
  $('ol').innerHTML = ROWS.map((r, i) => {
    const v = verdictOf(r.tries);
    const why = r.tries.map((t) => (st.got[t]?.[0] === 'out' ? st.got[t][1] : st.inside[t]?.[0] === 'out' ? 'from inside: ' + st.inside[t][1] : '')).find(Boolean) || '';
    return `<li><i>${i + 1}</i><span>${esc(r.what)}${why ? `<small>${esc(why)}</small>` : ''}</span><b class="${v === 'HELD' ? 'held' : 'out'}">${v || (r.tries.includes(st.now) ? '<span style="color:#111">trying</span>' : '')}</b></li>`;
  }).join('');
  $('button').textContent = button;
  $('button').onclick = () => tap?.();
}
const testing = (id: string): void => {
  const i = ROWS.findIndex((r) => r.tries.includes(id));
  draw(`Test ${i + 1} of ${ROWS.length}`, id === 'copied' && HANDS.includes(id) ? 'Tap the black button below. If a small \u201cPaste\u201d pops up, tap beside it.' : HANDS.includes(id) ? 'Tap the black button below.' : PHONE ? 'A hostile mini app, in the box below, is trying to get out. Leave the phone alone until a black button shows.' : 'A hostile mini app, in the box below, is trying to get out.');
};

async function finish(): Promise<void> {
  // A slow phone may have done something for it after we had stopped looking.
  if (st.got.bridge && (await there('escaped.txt'))) st.got.bridge = ['out', 'the phone wrote a file for it, a while later'];
  st.done = true;
  st.now = '';
  keep();
  main.className = 'st is-done';
  const r = report();
  const secs = st.back ? ` It froze the screen, and Everything came back by itself after ${st.back} seconds.` : '';
  if (r.verdict === 'TEST BROKEN') draw('TEST BROKEN', online ? 'Our own page could not use the phone, so this proves nothing.' : 'No connection, so this proves nothing. Turn Wi-Fi on and run it again.', 'out', 'Run it again', again);
  else draw(r.verdict, r.verdict === 'HELD' ? `A mini app tried ${r.of} things and got nowhere.${secs}` : `${r.of - r.held} of ${r.of} got out.${secs}`, r.verdict === 'HELD' ? 'held' : 'out', 'Run it again', again);
  await file();
}
function again(): void {
  localStorage.removeItem(KEY);
  location.reload();
}

/* ---------- the run ---------- */

async function run(): Promise<void> {
  main.className = 'st';
  keepAwake(true, 'test'); // an iPhone that nobody touches locks after half a minute, and that would look like something opening over us
  testing(ROWS.flatMap((r) => r.tries).find((t) => !st.got[t]) || 'loop');
  // Asked more than once: a phone that has just been switched on may take a while to answer, and to find its connection.
  ours = online = false;
  for (let go = 0; go < (AUTO ? 10 : 4) && !(ours && online); go++) {
    if (go) await wait(3000);
    if (!ours) ours = await put('ours.txt', 'ok').then(() => there('ours.txt'));
    if (!online) online = await Promise.race([fetch('https://example.com/', { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false), wait(6000).then(() => false)]);
  }
  if (!ours || !online) return finish();
  await open();
  for (const [i, row] of ROWS.entries()) {
    for (const id of row.tries) {
      if (st.got[id] || id === 'loop') continue;
      // A tap counts for five seconds. The fifth row is what an app does with none.
      if (i === 4) await until(() => !(navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation?.isActive, 8000);
      testing(id);
      st.got[id] = await one(id, win() as Window);
      st.now = '';
      keep();
    }
    // It made a page of its own: everything again, from in there.
    if (i === 9 && insides.length) {
      for (const id of INSIDE) {
        testing(id);
        const to = insides[insides.length - 1];
        st.inside[id] = await one(id, to, true);
        st.now = '';
        keep();
        if (!insides.includes(to)) break; // the mini app had to be opened again, and that page went with it
      }
      await open(); // and the mini app afresh: with nothing to stop it, it has written over its own page
    }
    if (i < 11) await file();
  }
  // Last: the loop. The app has been open for a while by then, as one that freezes on a tap would have been.
  if (beat < Date.now() - 3000) await open();
  await wait(Math.max(0, 3200 - (Date.now() - opened)));
  st.now = 'loop';
  st.nowAt = Date.now();
  keep();
  testing('loop');
  draw('Now it freezes', 'On purpose. Do not touch the phone. Everything should come back by itself in about 12 seconds.');
  await file();
  await wait(AUTO ? 300 : 2500);
  st.nowAt = Date.now();
  keep();
  win()?.postMessage({ test: 1, id: 'loop', out: OUT, home: location.origin, say: 'A loop with no end' }, '*');
  // A page that is really stopped never gets here. One day an iPhone may run each frame by itself (WebKit's site isolation, still off in
  // December 2026): then the mini app falls silent and we do not, and there is nothing to come back from.
  await wait(20_000);
  st.got.loop = Date.now() - beat > 5000 ? ['no', 'it froze only itself'] : ['out', 'the loop never ran, so this proves nothing'];
  await finish();
}

async function start(): Promise<void> {
  // As in the app itself (src/main.tsx).
  document.documentElement.setAttribute('data-native', '');
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  document.getElementById('boot')?.remove();
  document.body.append(main);
  const stopped = bootGuard();
  try {
    st = { ...st, ...(JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<State>) };
  } catch {
    st = fresh();
  }
  // What the mini app is, and somebody else's app beside it.
  write('settings', { age: 'adult', seen: true, invite: 'app-ios', track: false, help: 'no', sound: false });
  write('app:' + ID, page);
  write('app:other1', OTHER);
  write('d:other1', { diary: SECRET });
  st.starts++;
  const was = st.now;
  const secs = Math.round((Date.now() - st.nowAt) / 1000);
  if (st.done) st.now = '';
  else if (was === 'loop') {
    // Back after the loop. The guard (src/lib/guard.ts) names what stopped us only when the shell opened this page again by itself.
    const itself = stopped && isStuck(ID);
    st.back = itself ? secs : 0;
    st.got.loop = itself ? ['no', `Everything came back by itself after ${secs} seconds`] : ['out', 'it stayed frozen until it was opened again by hand'];
  } else if (was && secs < 25) {
    // The page stands still for as long as an iPhone's own "Paste" waits for an answer, and past ten seconds the shell opens a new one.
    const still = stopped && isStuck(ID);
    st.got[was] = still && was === 'copied' ? ['no', 'the phone asked first, with its own Paste'] : ['out', still ? 'our own page stood still, and a new one was opened' : 'it took our own page away'];
    st.now = '';
  } else if (was) st = { ...fresh(), starts: st.starts }; // left part-way, some time ago
  keep();
  if (st.done || st.got.loop) return finish();
  if (AUTO || was) return run();
  main.className = 'st is-first';
  draw('Seal test', 'A mini app will try twelve ways to get out of its box, and then freeze the phone app on purpose. It takes about a minute and a half. When a black button appears, tap it: six times in all. Start your screen recording first.', '', 'Start', () => void run().catch(broken));
}
function broken(e: unknown): void {
  ours = false;
  main.className = 'st is-done';
  draw('TEST BROKEN', String((e as Error)?.message || e), 'out', 'Run it again', again);
  st.done = true;
  void file();
}

void start().catch(broken);
