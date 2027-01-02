// Asking the app writer (supabase/functions/make) for a whole mini app, and keeping what comes back.
//
// The answer arrives as it is written, so the screen can show the app taking shape. What comes back is a web page
// written by an AI, so it is never trusted: it only ever runs inside a sealed frame (see frameDoc) that cannot
// reach this app's data, the tools a person has made, or the network.
import { POINT } from './point';
import { DAYS_JS, type Units, abroad, asSaid, callsHere, clockHere, firstHere, lineHere, moneyOf, sosHere, statesHere, unitsHere, unitsOf } from './units';
import { kit3dBase } from './depth';
import { CODE_WAY, MAKE_URL, NATIVE, PLAN_WAY, STORE } from '../config';
import { heardWhy } from './ai';
import { agreeToAi } from './consent';
import { read, write } from './store';
import { isIcon } from '../ui/icons';
import { type Field, cleanFields } from './table';
import { type AppFont, fontBase, fontCss } from './fonts';
import { getSettings, silent, tooYoung } from './track';
import { kitOf, aiKitOf, gameOf, htmlAttr, kitAccent, withKit, setAttr } from './kit';
import { worldly } from './worldly';
import { type ModelId, isModel, copiesModel } from './models';
import { isTheme } from './themes';
import { liveParts } from './features';
import { heardNo, withoutNote } from './no';
import { keepPass, leftIn, passIn, passOf, sayOf } from './pass';
import { isPlan, keptAs, pageFor, prevPlan, setPlan, undoPlan } from './plans';
import { TOUR_SCRIPT, modelIdOf } from './tour';
import { helpedPage } from './help';
import { who } from './who';
import { holds, seeThrough } from './hold';
import { intoHead, seal } from './seal';
import { keepPast, noLongerOurs, pastOf, sameApp, sameName, stubOf, tooLong, undone, wishSince } from './remake';
import { type Lost, careId, limitsFor } from './care';
import { mayRemind } from './host';
import { appBack, edgeSwipe, footInset, footNow, bigText, showBox, tapAway, toTop } from './native';

export type Ask = { kind: 'build'; wish: string } | { kind: 'change'; wish: string; html: string; ask: string } | { kind: 'repair'; wish: string; html: string; err: string };
/** left: the line about a part that was left out, in the App Store version (lib/pass.ts). how: 'plan' when html is a description (lib/plans.ts). */
export type Made = { ok: true; html: string; how?: 'edit' | 'page' | 'plan'; left?: string; /** What changed and where it is, in one line (saidOf). */ say?: string } | { ok: false; why: string };

/** Strips the code fences a model sometimes wraps its answer in. */
export const tidy = (t: string): string =>
  t
    .replace(/^\s*```(?:html)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();
/**
 * A page as written: fences stripped, and anything before its first line dropped. Asked for example content, the AI
 * twice wrote a note to the reader before `<!doctype html>` on 11 December ("I need to flag one thing first..."),
 * which would have shown as words at the top of the app.
 */
export const pageOf = (t: string): string => {
  const c = tidy(t);
  const at = c.search(/<!doctype html|<html[\s>]/i);
  return at > 0 ? c.slice(at) : c;
};

/**
 * The end of a page as written (0.19.1): anything after its last </html> dropped (an IDEAS note written after it is moved
 * inside, before </body>), and a page that stops right after its closing </script> or </body> is closed off. On 13
 * December the phone threw Julian's whole app away as cut off when the server had sent all of it, and he waited for it
 * to be written a second time. A page that really was cut off ends mid-script and is still caught.
 */
export function closeOf(t: string): string {
  let s = t.replace(/\s+$/, '');
  const end = s.search(/<\/html>(?![\s\S]*<\/html>)/i);
  if (end >= 0) {
    const after = s.slice(end + 7);
    s = s.slice(0, end + 7);
    // The notes written last (ideas to tap, first-time tips) belong inside the page even when written after it ends.
    for (const tag of ['IDEAS', 'TOUR']) {
      const note = (after.match(new RegExp('<!--\\s*' + tag + ':[\\s\\S]*?-->', 'i')) || [''])[0];
      if (note && !new RegExp('<!--\\s*' + tag + ':', 'i').test(s)) s = s.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => note + '</body>');
    }
    return s;
  }
  if (/<\/body>$/i.test(s)) return s + '</html>';
  if (/<\/script>$/i.test(s)) return s + '</body></html>';
  return s;
}

type Sent = { ok: true; text: string; left?: string } | { ok: false; why: string };
// The long steps (writing the code, a change, a repair) each need a worker with most of its life left (400 seconds on
// Supabase Pro since 17 December 2026; 150 before), so they go to copies of the function that have not served much yet:
// make-a to make-d, taken in turn. The short steps (the
// looks and questions, the design) go to the plain one. See BORN in supabase/functions/make/index.ts.
const LONG = ['code', 'build', 'change', 'repair', 'edit'];
const COPIES = ['a', 'b', 'c', 'd'];
let turn = Math.floor(Math.random() * COPIES.length);
/**
 * One call to the app writer, read as it arrives. Never throws. `onText` gets everything written so far. A long step goes on
 * when the phone cannot listen, and is picked up after (22 December 2026, lib/hold.ts): this comes back when it is all here.
 */
export async function send(body: Record<string, unknown>, tell: (soFar: string) => void, signal?: AbortSignal): Promise<Sent> {
  const onText = passIn(body, tell); // the App Store version's answer to a wish begins with its pass (lib/pass.ts)
  if (silent() || tooYoung()) return { ok: false, why: 'age' }; // too young, or the age question not answered yet: nothing is sent
  // Nothing goes to the AI before they have said that is all right (see consent.ts).
  if (!(await agreeToAi())) return { ok: false, why: 'consent' };
  const r = await seeThrough(body, onText, signal, (more, got, line) => once({ ...body, ...more }, got, line));
  if (r.ok) return { ok: true, ...leftIn(r.text) };
  if (body.kind !== 'check' && body.kind !== 'suggest') heardWhy(r.why); // the day's limit, no signal: the first screen says so too
  return r;
}
/** A step with everything that goes beside it: the pass, what this phone can draw, and who is asking. */
export const wholeOf = (body: Record<string, unknown>): Record<string, unknown> => ({
  ...body,
  ...passOf(body),
  ...(/^(code|whole|change|edit)$/.test(String(body.kind)) ? { hands: true, units: unitsHere() } : {}), // its kit has UI.carry and UI.slide, and UI.units, and the server says which way this phone measures
  ...(/^(ask|design|code|whole|change|edit)$/.test(String(body.kind)) ? { home: statesHere() ? 'us' : abroad() ? 'else' : 'uk' } : {}), // whose words, dates and spelling: the United States', the UK's, or neither
  ...(body.kind === 'code' || body.kind === 'whole' ? { gamekit: true, carry: true, moments: true } : {}), // this phone can write the game kit into a page (lib/kit.ts), and draws a page saved and a goal met (pieces/Moment.tsx)
  ...(/plan/.test(String(body.kind)) ? {} : { raised: true, calm: true, gameart: true }), // (`gameart`: the game kit draws our objects and tiles, kit/v1/game.js) (a description is drawn by our own code: nothing to say there) and its kit has the parts for depth: the band, the raised groups, the tiles (kit/v1/kit.css, "raised"); it puts the objects an app names in place too (lib/things.ts, "calm")
  ...who(),
});
/** The call itself. why 'network': the line broke, before the answer or in the middle of it. */
async function once(body: Record<string, unknown>, onText: (soFar: string) => void, signal?: AbortSignal): Promise<Sent> {
  let renewed = false;
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    // A description (lib/plans.ts) is ten seconds of writing, so it goes to the plain one, and an app with no other way has no copies to know of.
    const long = CODE_WAY && LONG.includes(String(body.kind));
    let r: Response;
    for (let tries = 0; ; tries += 1) {
      r = await fetch(long ? `${MAKE_URL}-${COPIES[(turn += 1) % COPIES.length]}` : MAKE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(wholeOf(body)),
        signal,
      });
      if (r.ok) break;
      const j = (await r.json().catch(() => null)) as { why?: unknown; of?: unknown } | null;
      heardNo(j); // why, in our server's own words, and something near it that we do make (lib/no.ts)
      const why = j?.why === 'budget' && j.of === 'address' ? 'address' : typeof j?.why === 'string' ? j.why : 'network'; // this connection's share of the day, and not everybody's
      // Its pass has run out, or it never had one: the wish is read again, once, and then the same step goes again.
      if (STORE && why === 'pass' && !renewed) {
        renewed = true;
        const no = await newPass(body, signal);
        if (no) return { ok: false, why: no };
        continue;
      }
      // "retry": that copy of the server has too little of its time left for a long piece of writing. Ask the next;
      // after a full round of them, wait a few seconds for one to come free. About a minute in all, then give up.
      if (why !== 'retry' || tries >= 14) return { ok: false, why: why === 'retry' ? 'busy' : why };
      if (tries % COPIES.length === COPIES.length - 1) await new Promise((res) => setTimeout(res, 5000));
    }
    holds(body.job, r);
    let text = '';
    if (r.body && typeof TextDecoderStream === 'function') {
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += value;
        onText(text);
      }
    } else {
      text = await r.text(); // an older browser: no watching it form, but the answer still arrives
      onText(text);
    }
    return { ok: true, text };
  } catch {
    return { ok: false, why: signal?.aborted ? 'stopped' : 'network' };
  }
}
/** The wish read again, for a new pass: '' when there is one, else why not. */
async function newPass(body: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
  const r = await send({ kind: 'wish', wish: body.wish }, () => undefined, signal);
  if (!r.ok) return r.why;
  let j: Record<string, unknown> = {};
  try {
    j = JSON.parse(r.text) as Record<string, unknown>;
  } catch {
    return 'ai';
  }
  if (keepPass(body, j.pass)) return '';
  heardNo(j);
  return j.care === true ? 'declined_care' : 'declined';
}

/**
 * Before the plans are shown, in the App Store version (22 December 2026): the words are read first, so that something we do not make gets
 * its reason and never an offer to pay for it. '' when it may go on, and when nobody could say: the server reads it again before anything
 * is made. `change`: what they want changed, and `wish` is then what the app was made from.
 */
export async function beforePlans(wish: string, change?: string): Promise<string> {
  if (!STORE || !wish.trim()) return '';
  const r = await send({ kind: 'wish', wish, ...(change ? { change } : {}) }, () => undefined);
  if (!r.ok) return '';
  try {
    const j = JSON.parse(r.text) as Record<string, unknown>;
    if (j.result !== 'REFUSE') return '';
    heardNo(j);
    return j.care === true ? 'declined_care' : 'declined';
  } catch {
    return '';
  }
}

/**
 * The mark that the AI would not build it, or '': in place of a page, or as the last line of one that had begun when Claude's
 * own safety stop cut in (22 December 2026). Look for it before closeOf, which drops whatever comes after </html>.
 */
export const declinedOf = (text: string): '' | 'declined' | 'declined_care' => {
  const t = withoutNote(text); // the server's reason comes after the mark, so the mark is no longer the last thing in it
  const m = /^<!--\s*declined(:care)?/i.exec(t) || /<!--\s*declined(:care)?\s*-->\s*$/i.exec(t);
  if (m) heardNo(text);
  return m ? (m[1] ? 'declined_care' : 'declined') : '';
};

/** A finished app, as it is sent to be read: the description when that is what it is (lib/plans.ts), else the page. */
const finished = (kept: string): Record<string, unknown> => (PLAN_WAY && isPlan(kept) ? { plan: kept } : { html: kept });

/**
 * Reads a finished app before it opens (22 December 2026): '' when it may, else why not, in the words the screens already
 * have. Our server asks Haiku whether the app's words keep to the rules it was written by (kind "check" in
 * supabase/functions/make). When nobody can say (no signal, too slow, the day's money spent) it opens: it is written already,
 * and the server has noted that nobody read it.
 */
export async function checkApp(wish: string, html: string, signal?: AbortSignal, onPlay?: (fix: string) => void): Promise<string> {
  if (signal?.aborted) return '';
  const ctl = new AbortController();
  const stop = (): void => ctl.abort();
  const late = setTimeout(stop, 25000); // the server asks twice at most, nine seconds each
  signal?.addEventListener('abort', stop);
  const r = await send({ kind: 'check', wish, ...finished(html) }, () => undefined, ctl.signal);
  clearTimeout(late);
  signal?.removeEventListener('abort', stop);
  if (!r.ok) return r.why === 'blocked' || r.why === 'age' ? r.why : '';
  try {
    const j = JSON.parse(r.text) as { safe?: unknown; why?: unknown; play?: unknown };
    if (typeof j.play === 'string' && j.play) onPlay?.(j.play); // a game that may open, and does not do what its choices said (23 December 2026)
    if (j.safe !== false) return '';
    heardNo(j);
    if (j.why === 'adult') return getSettings().age === 'adult' ? '' : 'adult';
    return j.why === 'care' ? 'declined_care' : 'declined';
  } catch {
    return '';
  }
}

/* ---------- the finished app, App Store version (22 December 2026, row 2.3 of tests/launch.md) ---------- */

/** One of our own health apps, changed: which it was, and what of ours a page of it has lost (lib/care.ts). */
export type Changed = { from: string; lost: (html: string) => Promise<Lost | null> };

/** What our server said of a finished app. no: '' when it may open. fix and pass: what one edit may put right, signed. */
/** play: a game that may open as it is, and what one edit would put right in how it plays (23 December 2026, make/play.ts), signed too. */
export type Seen = { no: string; fix: string; pass: string; said?: unknown; play?: string };
/**
 * Asks our server about a finished app. Here it opens only when the answer is "passed", which is said when both the code and the
 * words were read and both are fine. When nobody could read it, it is asked again for a minute and a half, and then it stays shut.
 * A phone that has been put away waits until somebody is looking again.
 */
export async function seeApp(wish: string, html: string, signal?: AbortSignal, of?: Changed, lost?: Lost | null): Promise<Seen> {
  const shut = (no: string): Seen => ({ no, fix: '', pass: '' });
  for (let tries = 1; ; tries += 1) {
    const ctl = new AbortController();
    const stop = (): void => ctl.abort();
    const late = setTimeout(stop, 35000); // the server asks twice at most, twelve seconds each, and reads the code first
    signal?.addEventListener('abort', stop);
    const r = await send({ kind: 'check', wish, ...finished(html), ...(of ? { from: of.from, lost: lost?.lines.slice(0, 60) } : {}) }, () => undefined, ctl.signal);
    clearTimeout(late);
    signal?.removeEventListener('abort', stop);
    if (signal?.aborted) return shut('stopped');
    let why = r.ok ? 'unread' : r.why === 'stopped' ? 'network' : r.why; // stopped by the clock here, not by them
    if (r.ok) {
      try {
        const j = JSON.parse(r.text) as Record<string, unknown>;
        if (j.passed === true) return typeof j.play === 'string' && j.play ? { ...shut(''), play: j.play, pass: typeof j.pass === 'string' ? j.pass : '' } : shut('');
        if (j.unchecked !== true && j.safe === false) {
          const no = j.why === 'care' ? 'declined_care' : j.why === 'adult' ? 'adult' : j.why === 'code' ? 'ai' : 'declined';
          return { no, fix: typeof j.fix === 'string' ? j.fix : '', pass: typeof j.pass === 'string' ? j.pass : '', said: j };
        }
      } catch {
        why = 'unread';
      }
    }
    if (!['network', 'unread', 'busy', 'retry', 'server'].includes(why)) return shut(why);
    if (tries > 8) return shut(why === 'network' ? why : 'unread');
    await new Promise((res) => setTimeout(res, Math.min(15000, 3000 * tries)));
    while (typeof document !== 'undefined' && document.hidden && !signal?.aborted) await new Promise((res) => setTimeout(res, 1000));
    if (signal?.aborted) return shut('stopped');
  }
}
/**
 * The last step before an app opens or takes an old one's place: what comes out has been passed, as it stands. An app stopped for
 * something an edit can take out gets that one edit, in the words our server signed, and is read again; then it is a no.
 * `first`: the answer about this very page, when it was asked for already. `of`: one of our own health apps, changed. What has gone of what looks
 * after somebody is told to our server beside the page; it puts its name to the edit that brings it back, and nothing opens without it.
 */
export async function clearApp(wish: string, html: string, signal?: AbortSignal, first?: Promise<Seen>, of?: Changed): Promise<{ ok: true; html: string; put?: boolean } | { ok: false; why: string }> {
  const lost = of ? await of.lost(html) : null;
  const a = await (first && !lost ? first : seeApp(wish, html, signal, of, lost));
  if (lost && !a.no) {
    // Our server finds every word in the page and passes it: only the phone sees that nobody can see one any more (or the server is one from
    // before this). So the phone asks for that edit itself, and the page it makes is looked at and read like any other.
    const f = await fixLook(wish, html, lost.say.slice(0, 1000), signal);
    if (!f.ok) return { ok: false, why: ['stopped', 'consent', 'blocked', 'network', 'budget', 'address'].includes(f.why) ? f.why : 'care_gone' };
    if (of && (await of.lost(f.html))) return { ok: false, why: 'care_gone' };
    const c = await seeApp(wish, f.html, signal, of);
    return c.no ? { ok: false, why: c.no } : { ok: true, html: f.html, put: true };
  }
  if (!a.no) return { ok: true, html };
  const over = (s: Seen): { ok: false; why: string } => {
    if (s.said) heardNo(s.said); // only now: a reason that was put right is nobody's
    return { ok: false, why: s.no };
  };
  if (!a.fix || !a.pass) return over(a);
  const e = await editApp({ kind: 'change', wish, html, ask: a.fix, pass: a.pass }, signal, true);
  if (!e.ok) return ['stopped', 'consent', 'blocked', 'network', 'budget', 'address'].includes(e.why) ? { ok: false, why: e.why } : over(a);
  const still = of ? await of.lost(e.html) : null;
  if (still) return { ok: false, why: 'care_gone' };
  const b = await seeApp(wish, e.html, signal, of);
  return b.no ? over(b) : { ok: true, html: e.html, put: !!lost };
}

/** A whole page is only taken if it is whole: it has a script and reaches its last line. */
const whole = (html: string): boolean => html.length >= 800 && /<\/html>\s*$/i.test(html) && /<script[\s>]/i.test(html);

/**
 * Whether every plain script in a page still parses (0.17.3): a safety net, so edits that fit the page can never turn
 * working code into broken code (an apostrophe in "tonight's" inside a quoted string would). null when this browser
 * cannot check.
 */
export function scriptsParse(html: string): boolean | null {
  try {
    new Function('');
  } catch {
    return null;
  }
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=|\btype\s*=\s*["']?(?!text\/javascript|application\/javascript)/i.test(m[1])) continue;
    try {
      new Function(m[2]);
    } catch {
      return false;
    }
  }
  return true;
}

const reEsc = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Where one SEARCH is in the page: exactly as written first; if it is not there, the same lines with the spaces at the
 * start and end of each ignored (the AI's copy of indented code is sometimes off by a space or a tab: one of six idea
 * taps failed on just that, 12 December). Either way it must be found exactly once, and a loose match needs at least
 * twelve letters, so nothing short is ever guessed at.
 */
function locate(text: string, find: string): { at: number; end: number; loose: boolean } | 'missing' | 'twice' {
  const at = text.indexOf(find);
  if (at >= 0) return text.indexOf(find, at + 1) >= 0 ? 'twice' : { at, end: at + find.length, loose: false };
  const lines = find.split(/\r?\n/).map((l) => l.trim());
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  if (lines.join('').length < 12) return 'missing';
  const hits = [...text.matchAll(new RegExp(lines.map(reEsc).join('[ \\t]*\\r?\\n[ \\t]*'), 'g'))].slice(0, 2);
  if (hits.length !== 1) return hits.length ? 'twice' : 'missing';
  const i = hits[0].index ?? 0;
  return { at: i, end: i + hits[0][0].length, loose: true };
}

/**
 * Applies a change written as edits: SEARCH and REPLACE blocks, in order. Each SEARCH must be found exactly once in the
 * page as it stands, or nothing is applied (the change is then written as a whole page instead).
 */
export function applyEdits(html: string, raw: string): { ok: true; html: string; n: number } | { ok: false; why: string } {
  const text = raw.replace(/^\s*```[a-z]*\s*/i, '').replace(/```\s*$/, '');
  const re = /<{7} SEARCH\r?\n([\s\S]*?)\r?\n={7}\r?\n([\s\S]*?)\r?\n?>{7} REPLACE/g;
  let out = html;
  let n = 0;
  for (const m of text.matchAll(re)) {
    const find = m[1];
    if (!find) return { ok: false, why: 'empty' };
    const hit = locate(out, find);
    if (hit === 'missing' || hit === 'twice') return { ok: false, why: hit };
    // A loose match leaves the spaces around it in the page, so the new text goes in without its own.
    const put = hit.loose ? m[2].replace(/^\s+/, '').replace(/\s+$/, '') : m[2];
    out = out.slice(0, hit.at) + put + out.slice(hit.end);
    n += 1;
  }
  // Cut off in the middle of one (a change of most of the app, 23 December 2026): the ones before it alone would be half a change.
  if ((text.match(/<{7} SEARCH/g) || []).length > n) return { ok: false, why: 'cut' };
  return n ? { ok: true, html: out, n } : { ok: false, why: 'none' };
}

/**
 * A change, tried first as edits (12 December 2026, night): in the fair test a change came back as edits in a fraction
 * of the time a whole new page takes, and nothing the person did not ask about could move. If the edits do not fit,
 * or the AI says the change needs the page written again, the whole page is written as before.
 */
let cannot = '';
/** Why a change can't be made at all, in the AI's own line (the failure "cannot"). */
export const whyCannot = (): string => cannot;
/**
 * The line under a change: what is different and where to find it (26 December 2026: "make the words way bigger" was made on a page two taps
 * away, and the page they stood on said nothing). `kind`: SAID for a change made, CANNOT for one a page in our frame can't do.
 */
export function saidOf(text: string, kind: 'SAID' | 'CANNOT'): string {
  const m = [...text.matchAll(new RegExp(`<!--\\s*${kind}:\\s*([^<>]{8,220}?)\\s*-->`, 'g'))].pop();
  return m ? m[1].replace(/\s+/g, ' ').replace(/\s*[—–]\s*/g, ', ').replace(/!+/g, '.').trim().slice(0, 160) : '';
}
async function editApp(ask: Extract<Ask, { kind: 'change' }> & { pass?: string; anew?: boolean; again?: string; /** The faults of our own check, and nothing anybody asked for. */ fix?: boolean }, signal?: AbortSignal, retried = false, onText: (soFar: string) => void = () => undefined): Promise<Made> {
  // anew: this phone can have the app made again whole, so our server may say "rewrite" sooner (EDIT_ANEW in make/index.ts). again: why the
  // same edit did not fit a moment ago.
  const r = await send({ kind: 'edit', wish: ask.wish, html: ask.html, ask: ask.ask, pass: ask.pass, anew: ask.anew || undefined, again: ask.again, fix: ask.fix || undefined, said: ask.fix ? undefined : true, bell: (NATIVE && !ask.fix && mayRemind(ask.html)) || undefined }, onText, signal);
  if (!r.ok) return r;
  // A line of explanation sometimes comes first despite being told not to: the edits are read wherever they are.
  const t = r.text.trim().replace(/^```[a-z]*\s*/i, '');
  const lead = t.slice(0, 600);
  const said = lead.match(/<!--\s*declined(:care)?\s*-->/i) || withoutNote(t).match(/<!--\s*declined(:care)?\s*-->\s*$/i);
  if (said) heardNo(t);
  if (said) return { ok: false, why: said[1] ? 'declined_care' : 'declined' };
  if (/<!--\s*rewrite\s*-->/i.test(lead)) return { ok: false, why: 'rewrite' };
  cannot = ask.fix || t.includes('<<<<<<< SEARCH') ? '' : saidOf(t, 'CANNOT');
  if (cannot) return { ok: false, why: 'cannot' };
  const e = applyEdits(ask.html, t);
  if (!e.ok || !whole(e.html)) return { ok: false, why: 'edits' };
  // Edits that fit can still break the code: then the whole page is written instead, as for edits that do not fit.
  if (scriptsParse(e.html) === false && scriptsParse(ask.html) !== false) return { ok: false, why: 'edits_broke' };
  // An id given to a second thing (19 December: Julian's calorie app got a sheet with the id of a card already on the
  // page, so its new button dimmed the screen and opened nothing). Asked once more, naming the ids taken.
  const dup = newDupIds(ask.html, e.html);
  if (dup.length) {
    if (retried) return { ok: false, why: 'edits_broke' };
    return editApp({ ...ask, ask: ask.ask + '\n\nYour last try gave the id ' + dup.map((d) => '"' + d + '"').join(', ') + ' to a second element, which breaks the page: every id must be used once only. Pick new ids that the page does not already use.' }, signal, true, onText);
  }
  return { ok: true, html: e.html, how: 'edit', left: r.left, say: ask.fix ? '' : saidOf(t.slice(t.lastIndexOf('>>>>>>> REPLACE')), 'SAID') };
}

/** Ids that the edited page gives to two or more elements while the page before gave them to one at most. */
export function newDupIds(before: string, after: string): string[] {
  const count = (h: string): Map<string, number> => {
    const m = new Map<string, number>();
    for (const x of h.matchAll(/\sid\s*=\s*["']([A-Za-z][\w-]*)["']/g)) m.set(x[1], (m.get(x[1]) || 0) + 1);
    return m;
  };
  const a = count(before), b = count(after), out: string[] = [];
  for (const [k, v] of b) if (v > 1 && (a.get(k) || 0) <= 1) out.push(k);
  return out.slice(0, 4);
}

/**
 * The look check's fixes (0.35): the faults found, sent as one edit. Never written again as a whole page: if the edits do
 * not fit, the app opens as it was.
 */
export function fixLook(wish: string, html: string, ask: string, signal?: AbortSignal, pass?: string): Promise<Made> {
  return editApp({ kind: 'change', wish, html, ask, pass, fix: true }, signal, !!pass); // pass: our server's own words about a game (Journey.tsx), sent as they were signed
}

/** What a change made again from the app in short needs beside the page: what is saved in it (its shape is all that is sent), what they
 *  answered and brought in as it was made, and what they have asked for since (lib/remake.ts). */
export type Kept = { data: Record<string, unknown>; setup: Record<string, unknown>; brought: Brought[]; asks: string[]; /** Edits were tried for this very change, and did not fit. */ noEdits?: boolean; /** Called when they do not. */ unfit?: () => void };
/** Why edits did not do it, when a page made again can: anything else (no signal, the day's limit, a no) would stop that too. */
const NO_FIT = ['rewrite', 'edits', 'edits_broke', 'cut'];

/**
 * A whole app in one call: a change (tried as edits first), a repair, or the older one-call build. Never throws. `kept`: with it no
 * change is turned away for its size (23 December 2026, Julian: "much more simpler, with just this priority matrix and dates" was "too big").
 */
export async function writeApp(ask: Ask, onText: (soFar: string) => void, signal?: AbortSignal, kept?: Kept): Promise<Made> {
  // A hand-made app (on the kit, not marked as the AI's) is too long to be sent and written again letter for letter (over 100,000):
  // when edits do not fit it is made again from the app in short. It is never repaired by the AI. An app the AI wrote on the kit
  // (17 December) is as short as any other written app, so it goes whole, still on the kit, unless it has grown too long as well.
  const page = 'html' in ask ? ask.html : '';
  const hand = !!kitOf(page) && !aiKitOf(page);
  if (ask.kind === 'change') {
    // One of our own health apps is only ever changed with edits: what goes is hidden, and its limits, its helplines and its sources stay in the
    // page (lib/care.ts). Hiding is a line or two, so no change is too big for that either; one that did not fit is asked for once more, shorter.
    if (hand && careId(page)) {
      const one = await editApp(ask, signal, false, onText);
      const two = one.ok || !NO_FIT.includes(one.why) ? one : await editApp({ ...ask, again: one.why }, signal, false, onText);
      return two.ok ? { ...two, html: sameName(page, two.html) } : two;
    }
    let quick: Made = kept?.noEdits ? { ok: false, why: 'edits' } : await editApp({ ...ask, anew: !!kept }, signal, false, onText); // so the wait for a change moves as the edits come (Make.tsx)
    // Edits that were written and did not fit (a line quoted a little wrong) are asked for once more, told so: a few seconds and a third of the
    // price of the whole app again, which one renamed button had cost (23 December 2026, on the live server, with 0.89).
    if (!quick.ok && quick.why === 'edits' && kept && !kept.noEdits) quick = await editApp({ ...ask, again: 'edits' }, signal, false, onText);
    if (quick.ok && hand) return { ...quick, html: sameName(page, quick.html) };
    // unread: nobody could read the change (the App Store version), and a whole page would only be asked about again.
    if (quick.ok || quick.why === 'cannot' || quick.why === 'consent' || quick.why === 'stopped' || quick.why === 'unread' || quick.why.startsWith('declined')) return quick;
    if (NO_FIT.includes(quick.why)) kept?.unfit?.();
    if (kept && (hand || tooLong(page))) return NO_FIT.includes(quick.why) ? remakeApp(ask, kept, onText, signal) : quick;
    if (hand) return quick;
  }
  if (ask.kind === 'repair' && hand) return { ok: false, why: 'kit' };
  const r = await wholePage(ask, ask.kind === 'build' || aiKitOf(page), onText, signal);
  // Longer than our server takes, or than it had room to write: from the app in short, then.
  return !r.ok && (r.why === 'rewrite' || r.why === 'cut') && ask.kind === 'change' && kept ? remakeApp(ask, kept, onText, signal) : r;
}

/** One whole page, asked for and read. `ai`: on the kit it is marked as the AI's, so the next change can be written again too. */
async function wholePage(ask: Ask & { anew?: boolean }, ai: boolean, onText: (soFar: string) => void, signal?: AbortSignal): Promise<Made> {
  const r = await send(ask, onText, signal);
  if (!r.ok) return r;
  const no = declinedOf(pageOf(r.text));
  if (no) return { ok: false, why: no };
  let html = closeOf(pageOf(r.text));
  if (kitOf(html) && ai) html = html.replace(/<html\b[^>]*>/i, (tag) => setAttr(tag, 'data-ai', '1'));
  return whole(html) ? { ok: true, html, how: 'page', left: r.left } : { ok: false, why: 'cut' };
}

/** The app made again from the app in short. One that ran past its room is asked for once more, shorter: making an app simpler always works. */
async function remakeApp(ask: Extract<Ask, { kind: 'change' }>, kept: Kept, onText: (soFar: string) => void, signal?: AbortSignal): Promise<Made> {
  let r: Made = { ok: false, why: 'cut' };
  for (const shorter of [false, true]) {
    r = await wholePage({ kind: 'change', wish: wishSince(ask.wish, kept.asks), html: stubOf(ask.html, kept.data, kept.setup, kept.brought, ask.ask, shorter), ask: ask.ask, anew: true }, true, onText, signal);
    if (r.ok || r.why !== 'cut') break;
  }
  // (Nothing of ours is too long for our server now. Were it ever said again, it is a fault like any other, not something they did.)
  return r.ok ? { ...r, html: sameApp(ask.html, noLongerOurs(r.html), ask.ask) } : r.why === 'rewrite' ? { ok: false, why: 'ai' } : r;
}

// ---- The journey: four looks and a set of questions, then the look is designed and the app is written while the
// ---- person answers. Everything the AI sends is read line by line and trusted for nothing.

export type Look = {
  id: string;
  name: string;
  line: string;
  bg: string;
  card: string;
  ink: string;
  acc: string;
  acc2: string;
  font: 'round' | 'serif' | 'mono' | 'grotesk';
  corner: 'sharp' | 'soft' | 'pill';
  /** One of themes.ts: it changes the letters, lines and boxes too. */
  theme?: string;
};
export type Opt = { i: string; l: string; eg: string; sub: string[] };
/** What the app will bring in while it is being written: the person pastes it then, and the app opens with it. */
export type ImpSpec = { what: string; from: string; fields: Field[] };
/**
 * Their own first few things, typed in while the app is written (0.17.2): nan's tablets, the quiz teams, the GCSE
 * subjects and exam dates. Asked for only when the app keeps a short list of things they know by heart and there is
 * nothing to bring in from elsewhere. The fields describe one thing; they add as many as they like.
 */
export type FirstSpec = { what: string; fields: (Field & { eg: string })[] };
export type Q = {
  id: string;
  when: 'design' | 'build';
  ask: string;
  pick: 'one' | 'many' | 'text';
  opts: Opt[];
  hint: string;
  /**
   * The words on the last choice, under the options, for someone with no answer (16 December, a friend of Julian's:
   * "Skip" felt like missing out, and someone who has never tracked anything could not answer "What gets in the way of
   * tracking?"): "Keep it as it is" for a copy's extras, "I'm new to this", "Not sure yet". '' when the AI gave none.
   */
  none: string;
  /** Parts they asked for in their own words: in, and not offered again (lib/first.ts askedParts). Never shown as ticked for them (26 December 2026). */
  given?: string[];
};
export type Brief = {
  name: string;
  /** Other names the person might like better, picked from while the app is written. */
  alt: string[];
  kind: string;
  like: string;
  /** Which kind of thing it is (lib/kinds.ts): game, tracker, list, tool, learning or other, as the AI sorted it. */
  sort: string;
  /** The real thing the wish names to copy ("Retro Bowl"), as the AI read it; checked against their words in lib/kinds.ts. */
  copy: string;
  /** Everything the app they named already does, so no question offers any of it (it is all in anyway). */
  has: string[];
  looks: Look[];
  qs: Q[];
  must: string[];
  imp: ImpSpec | null;
  first: FirstSpec | null;
  /** A kind of app the App Store keeps for adults (a drinking game, a sex tracker): made only for someone who says they are 18 or over. */
  adult: boolean;
  /** A ready-made app this one starts from (lib/models.ts), or '' when it is written from nothing. */
  model: ModelId | '';
  /** The real app they named, found on the App Store by its name (20 December): sent back with the design and code steps. */
  named: { id: number; cc: string; name: string } | null;
  /** Two or three App Store apps with the name they typed: asked "Which one?" in words, before anything is written. */
  which: { q: string; opts: { id: number; cc: string; name: string; sub: string }[] } | null;
  no: '' | 'declined' | 'declined_care';
  /** The line about a part that will be left out, in the App Store version (lib/pass.ts), or ''. */
  left: string;
};
/** What the person answered: options tapped, words of their own, or left to the AI. */
/**
 * A question nobody should have to puzzle over (26 December 2026, Julian: "wording should be for 5-year-olds"): too long, or with a word in it that
 * people do not say. The AI is told how to ask; one that slips through is left out here, since an app without that answer is still their app.
 */
const HARD = /\b(features?|functionality|prioriti[sz]e|priorit(?:y|ies)|optimi[sz]\w*|customi[sz]\w*|preferences?|prefer|workflow|metrics?|parameters?|configur\w*|integrat\w*|interface|analytics|insights?|methodology|granular\w*|automat\w*|frequency|utili[sz]e|streamline|categor\w+)\b/i;
export const tooHard = (q: Pick<Q, 'ask' | 'opts'>): boolean => q.ask.split(/\s+/).length > 10 || HARD.test(q.ask) || q.opts.some((o) => o.l.split(/\s+/).length > 5 || HARD.test(o.l));
/** auto: nothing picked; none: they tapped the question's no-answer choice ("Keep it as it is", "Not sure yet"). */
export type Answer = { picks: string[]; own: string; auto?: boolean; none?: boolean };
/** The no-answer choice's words for a question: the AI's, else "You choose". Never "Not sure yet": it makes a sure person
 *  sound unsure (20 Dec 2026, Julian: "What do you mean 'Not sure yet'? I am sure."). */
// And where several can be picked it is "Keep it simple" (26 December 2026: Julian's dad wanted his app as it was, and could not find how to say so).
export const noneOf = (q: Q): string => (!q.none || /^(not sure|unsure|don.?t know|no idea|you choose)/i.test(q.none) ? (q.pick === 'many' ? 'Keep it simple' : 'You choose') : q.none);

const clip = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const hex = (v: unknown, or: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim()) ? v.trim().toLowerCase() : or);
const oneOf = <T extends string>(v: unknown, list: readonly T[]): T => (list.includes(v as T) ? (v as T) : list[0]);

/**
 * Reads what the first step has sent so far: one JSON object per line. A line still being written is left for the
 * next read (unless the writing has ended), and a line that is not what it should be is skipped.
 */
// What every app made here already is: free, no ads, nothing to sign up for, kept on the phone. Never an option to pick
// (a friend's test via Julian, 16 December: "remove free to use when building cal ai copy because its obvious").
const GIVEN_PART = /^(free|free to use|totally free|always free|no ads|ad[- ]?free|no adverts?|no (account|accounts|sign[- ]?ups?|log[- ]?ins?|subscriptions?|paywalls?)|private|kept private|privacy|works offline|offline|on your phone|stays on your phone)$/;
export const given = (l: string): boolean =>
  l
    .toLowerCase()
    .split(/\s*(?:,|&|\/|\band\b)\s*/)
    .filter(Boolean)
    .every((p) => GIVEN_PART.test(p.replace(/[.!]+$/, '').trim()));

/**
 * The most questions a wish gets in the App Store version, of every kind together (22 December 2026, row 60b): three to five, where
 * the web link may still ask nine. The server is told this number with the wish, and the phone holds to it whatever comes: a question
 * past it is as if it had never been sent.
 */
export const MOST_QS = STORE ? 5 : 9;

export function readBrief(text: string, ended: boolean, most = MOST_QS): Brief {
  const out: Brief = {
    name: '',
    alt: [],
    kind: '',
    like: '',
    sort: '',
    copy: '',
    has: [],
    looks: [],
    qs: [],
    must: [],
    imp: null,
    first: null,
    adult: false,
    model: '',
    named: null,
    which: null,
    no: '',
    left: '',
  };
  const lines = tidy(text).split('\n');
  if (!ended) lines.pop();
  const seen = new Set<string>();
  for (const line of lines) {
    let o: Record<string, unknown>;
    try {
      o = JSON.parse(line.trim()) as Record<string, unknown>;
    } catch {
      continue;
    }
    if (!o || typeof o !== 'object') continue;
    if (o.t === 'no') {
      heardNo(o);
      out.no = o.care === true ? 'declined_care' : 'declined';
    }
    else if (o.t === 'pass') out.left = sayOf(o.left);
    else if (o.t === 'named') {
      const id = Math.floor(Number(o.id) || 0);
      const name = clip(o.name, 40);
      if (id > 0 && name) out.named = { id, cc: /^[a-z]{2}$/.test(String(o.cc)) ? String(o.cc) : 'gb', name };
    } else if (o.t === 'which' && Array.isArray(o.opts)) {
      const opts = o.opts
        .map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {}))
        .map((x) => ({ id: Math.floor(Number(x.id) || 0), cc: /^[a-z]{2}$/.test(String(x.cc)) ? String(x.cc) : 'gb', name: clip(x.name, 40), sub: clip(x.sub, 60) }))
        .filter((x) => x.id > 0 && x.name)
        .slice(0, 3);
      if (opts.length >= 2) out.which = { q: clip(o.q, 40) || 'Which one?', opts };
    }
    else if (o.t === 'app') {
      out.name = clip(o.name, 28);
      out.alt = (Array.isArray(o.alt) ? o.alt : [])
        .map((x) => clip(x, 28))
        .filter((x, i, all) => x && x.toLowerCase() !== out.name.toLowerCase() && all.findIndex((y) => clip(y, 28).toLowerCase() === x.toLowerCase()) === i)
        .slice(0, 3);
      out.kind = clip(o.kind, 60);
      out.like = clip(o.like, 80);
      out.sort = clip(o.sort, 12).toLowerCase();
      out.copy = clip(o.copy, 40);
      // A copy is never named after the original (Apple 4.1, the copying rules): its own first alternative name instead.
      if (out.copy && out.name.toLowerCase() === out.copy.toLowerCase() && out.alt.length) {
        const own = out.alt[0];
        out.alt = out.alt.slice(1);
        out.name = own;
      }
      out.adult = o.adult === true;
      out.model = isModel(o.model) ? o.model : '';
    } else if (o.t === 'has' && Array.isArray(o.items)) {
      out.has = o.items
        .map((x) => clip(x, 40))
        .filter(Boolean)
        .slice(0, 16);
    } else if (o.t === 'look' && out.looks.length < 4) {
      const name = clip(o.name, 24);
      if (!name) continue;
      const bg = hex(o.bg, '#ffffff');
      // Never the navy page with an orange or gold accent that every generated app has: the look's second colour leads instead. It is put
      // right here, before anybody sees it. It used to be found in the finished page and repaired there, so a picked indigo came back
      // green and pink (a knitting app, 26 December 2026). Our own apps' looks are written by hand and stay as they are.
      if (!o.ours && navyGold(bg, hex(o.acc, '')) && !navyGold(bg, hex(o.acc2, '')) && hex(o.acc2, '')) [o.acc, o.acc2] = [o.acc2, o.acc];
      // Every look reads, whatever the AI wrote (13 December, night): text at 7 to 1 on its page, the accent at 3 to 1
      // (a bright orange on cream was 2.4). The second accent is left alone: it is for fills and highlights.
      out.looks.push({
        id: 'l' + (out.looks.length + 1),
        name,
        line: clip(o.line, 60),
        bg,
        card: hex(o.card, bg),
        ink: readable(hex(o.ink, inkOn(bg)), bg, 7),
        acc: readable(hex(o.acc, '#ff5a3c'), bg),
        acc2: hex(o.acc2, hex(o.acc, '#ff5a3c')),
        font: oneOf(o.font, ['round', 'serif', 'mono', 'grotesk'] as const),
        corner: oneOf(o.corner, ['soft', 'sharp', 'pill'] as const),
        ...(o.ours && isTheme(o.theme) ? { theme: o.theme } : {}),
      });
    } else if (o.t === 'q') {
      const ask = clip(o.ask, 90);
      const when = o.when === 'build' ? 'build' : 'design';
      const id = (clip(o.id, 12).replace(/[^a-z0-9_]/gi, '') || 'q') + '';
      if (!ask || seen.has(id) || out.qs.length >= most || out.qs.filter((q) => q.when === when).length >= (when === 'build' ? 4 : 5)) continue;
      const opts = (Array.isArray(o.opts) ? o.opts : [])
        .map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {}))
        .map((x) => ({
          i: isIcon(clip(x.i, 12)) ? clip(x.i, 12) : '',
          l: clip(x.l, 32),
          eg: clip(x.eg, 70),
          // Narrower choices inside a broad one (Languages: French, Spanish…), shown when the broad one is tapped.
          sub: (Array.isArray(x.sub) ? x.sub : [])
            .map((y) => clip(y, 28))
            .filter(Boolean)
            .slice(0, 6),
        }))
        .filter((x) => x.l && !given(x.l))
        .slice(0, 4); // four at most, each a picture and a name (Julian, 23 December, 14:50; for the AI's own questions since the 24th)
      // A question whose own words ask for several answers takes several, whatever it was marked (13 December:
      // "Which indicators do you want to watch?" came marked one-answer, so the first tap moved on and the
      // person had to type the rest): "all that apply" and the like, or "Which" followed by a plural.
      const plural = /^which\s+([a-z]+)/i.exec(ask)?.[1] || '';
      const several =
        /\b(all that apply|any that apply|as many as|select all|choose all|pick all|tick all|tap all|every one that)\b/i.test(ask) ||
        (/s$/i.test(plural) && !/(ss|us|is)$/i.test(plural));
      const pick = o.pick === 'text' || opts.length < 2 ? 'text' : o.pick === 'many' || several ? 'many' : 'one';
      seen.add(id);
      if (pick !== 'text' && tooHard({ ask, opts })) continue;
      out.qs.push({
        id,
        when,
        ask,
        pick,
        opts: pick === 'text' ? [] : opts,
        hint: clip(o.hint, 60),
        none: /^(skip|none|n\/a|no)$/i.test(clip(o.none, 28).trim()) ? '' : clip(o.none, 28),
      });
    } else if (o.t === 'imp' && !out.imp) {
      const fields = cleanFields(o.fields);
      if (fields.length) out.imp = { what: clip(o.what, 60) || 'your data', from: clip(o.from, 240), fields };
    } else if (o.t === 'first' && !out.first) {
      const raw = (Array.isArray(o.fields) ? o.fields : []).filter((x): x is Record<string, unknown> => !!x && typeof x === 'object');
      const fields = cleanFields(raw)
        .slice(0, 4)
        .map((f) => ({ ...f, eg: clip(raw.find((x) => String(x.id ?? '').replace(/[^\w-]/g, '').slice(0, 30) === f.id)?.eg, 40) }));
      if (fields.length) out.first = { what: clip(o.what, 60) || 'your things', fields };
    } else if (o.t === 'must' && Array.isArray(o.items)) {
      out.must = o.items
        .map((x) => clip(x, 160))
        .filter(Boolean)
        .slice(0, 20);
    }
  }
  // Bringing things in from elsewhere does more than typing them in: when both come, it wins.
  if (out.imp) out.first = null;
  // A named app gets a ready-made one only when that one copies it (20 December: NeatEat was given the recipe book).
  if (out.named) {
    out.copy = out.copy || out.named.name;
    if (out.model && !copiesModel(out.model, out.named.name)) out.model = '';
  }
  return out;
}

/** The pieces of the brief and of the person's answers, written out in plain words for the AI's next step. */
export const appLine = (b: Brief): string => (b.name ? `${b.name}: ${b.kind}${b.like ? ` (like ${b.like})` : ''}` : '');
export const lookLine = (l: Look | string | null): string =>
  !l
    ? ''
    : typeof l === 'string'
      ? `In their own words: ${l}`
      : `${l.name}: ${l.line}. Colours: background ${l.bg}, raised surfaces ${l.card}, text ${l.ink}, main accent ${l.acc}, second accent ${l.acc2}. Type: ${l.font}. Corners: ${l.corner}.`;
const said = (q: Q, a: Answer | undefined): string[] => {
  if (!a || a.auto) return [];
  const eg = (l: string): string => {
    const o = q.opts.find((x) => x.l === l);
    return o && o.eg ? `${l} (${o.eg})` : l;
  };
  return [...a.picks.map(eg), ...(a.own ? [`In their own words: ${a.own}`] : [])];
};
export function answersText(b: Brief, ans: Record<string, Answer>): string {
  return b.qs
    .filter((q) => q.when === 'design')
    .map((q) => {
      const lines = said(q, ans[q.id]);
      const nw = noneOf(q);
      const none = ans[q.id]?.none
        ? nw === 'You choose'
          ? `- “You choose”: they left this to you, so decide for them, generously`
          : `- “${nw}”: no answer to this one, so keep this part simple and choose sensible defaults for them`
        : '';
      return `${q.ask}\n${lines.length ? lines.map((x) => '- ' + x).join('\n') : none || '- (left to you: decide for them, generously)'}`;
    })
    .join('\n\n');
}
/**
 * For an app that starts from a ready-made one: what they told us on the way, as the change the AI makes to it (a few
 * quick edits). '' when they asked for nothing it can add (every question left to the AI).
 */
export function extrasText(b: Brief, ans: Record<string, Answer>, about = ''): string {
  const parts = b.qs
    .filter((q) => q.when === 'design')
    .map((q) => {
      const lines = said(q, ans[q.id]);
      return lines.length ? `${q.ask}\n${lines.map((x) => '- ' + x).join('\n')}` : '';
    })
    .filter(Boolean);
  // What they said about themselves on one of the new first screens (22 December 2026) is an answer too. Without this, a
  // ready-made app opened as it is whenever every question was left to us, and their own words changed nothing.
  if (about) parts.unshift(`Before anything was asked, in their own words:\n- ${about.slice(0, 420)}`);
  if (!parts.length) return '';
  const lead =
    'While their app was being made they told us this. Make it fit them: add each thing they asked for that the app does not do yet, built the way the rest of the app is built, and set sensible defaults from the rest (their subject, their level). When what they first asked for names one part of this app (pocket money, in a chore chart), that part comes first: its page is the one that opens, and what an empty first page says is about it. Change nothing else.\n\n';
  return (lead + parts.join('\n\n')).slice(0, 990);
}
/** The things they picked from the questions that ask for several (what they wish it did), as short ideas to tap later. */
export function extrasPicked(b: Brief, ans: Record<string, Answer>): string[] {
  return b.qs
    .filter((q) => q.when === 'design' && q.pick === 'many')
    .flatMap((q) => {
      const a = ans[q.id];
      return a && !a.auto ? [...a.picks, ...(a.own ? [a.own] : [])] : [];
    })
    .map((x) => x.replace(/:\s*/, ': ').slice(0, 70))
    .slice(0, 3);
}
export function setupText(b: Brief): string {
  return b.qs
    .filter((q) => q.when === 'build')
    .map(
      (q) =>
        `${q.id}: ${q.ask} [${q.pick === 'text' ? 'they type' + (q.hint ? ': ' + q.hint : '') : (q.pick === 'many' ? 'any of: ' : 'one of: ') + q.opts.map((o) => o.l + (o.eg ? ` (${o.eg})` : '')).join(' | ')}]`,
    )
    .join('\n');
}
export const mustText = (b: Brief): string => b.must.map((x) => '- ' + x).join('\n');
/** For the writing step: what the person may bring in while it is written, and the field ids the rows will use. */
const fieldsText = (fields: Field[]): string => fields.map((f) => `${f.id} (${f.label}, ${f.type}${f.need ? ', always there' : ''})`).join('; ');
export const impText = (b: Brief): string =>
  b.imp
    ? `${b.imp.what}. Fields: ${fieldsText(b.imp.fields)}`
    : b.first
      ? `${b.first.what}, typed in by the person one at a time while you write (they keep these nowhere else, so no Import button is needed for them; one list named by name, one row each). Fields: ${fieldsText(b.first.fields)}`
      : '';
export type Brought = { rows: Record<string, string | number | null>[]; name: string };
/** What the finished app is handed as window.host.setup: the answers to the set-up questions, by question id. */
export function setupValues(b: Brief, ans: Record<string, Answer>): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const q of b.qs.filter((x) => x.when === 'build')) {
    const a = ans[q.id];
    if (!a || a.auto) continue;
    const all = [...a.picks, ...(a.own ? [a.own] : [])].map((x) => x.slice(0, 200));
    if (!all.length) continue;
    out[q.id] = q.pick === 'many' ? all : all[0];
  }
  return out;
}

/** The designed page, as far as it can be shown or handed on: cut after its last finished tag, scripts never included. */
export function designOf(text: string): {
  html: string;
  no: string;
  ok: boolean;
} {
  const html = pageOf(text);
  const no = declinedOf(html);
  const body = html.search(/<body[\s>]/i);
  return {
    html,
    no,
    ok: !no && body > 0 && /<style[\s>]/i.test(html.slice(0, body)),
  };
}
/**
 * Joins the two halves of an app made on the journey: the designed head (with the whole style), and the body and
 * script written afterwards. If the second half came back as a whole page of its own, that page is the app.
 */
export function joinApp(design: string, code: string): Made {
  const no = declinedOf(pageOf(code));
  if (no) return { ok: false, why: no };
  const c = closeOf(pageOf(code));
  if (/^\s*<!doctype html/i.test(c) || /^\s*<html[\s>]/i.test(c)) return whole(c) ? { ok: true, html: c } : { ok: false, why: 'cut' };
  const d = pageOf(design);
  const at = d.search(/<body[\s>]/i);
  const from = c.search(/<body[\s>]/i);
  if (at < 0 || from < 0) return { ok: false, why: 'cut' };
  let head = d.slice(0, at);
  if (!/<\/head>\s*$/i.test(head)) head = head.replace(/\s*$/, '') + (/<\/style>\s*$/i.test(head) || !/<style[\s>]/i.test(head) ? '' : '</style>') + '</head>';
  const body = carrySymbols(d.slice(at), c.slice(from));
  const html = head + '\n' + body;
  return whole(html) ? { ok: true, html } : { ok: false, why: 'cut' };
}

/** The element of `html` with this id, whole, from its first letter to its last; '' when there is none or it never ends. */
function elementOf(html: string, id: string): string {
  const open = html.match(new RegExp(`<([a-z][\\w-]*)\\b[^>]*\\sid=["']${id}["'][^>]*>`, 'i'));
  if (!open || open.index === undefined) return '';
  if (/\/>$/.test(open[0])) return open[0];
  let deep = 0;
  for (const m of html.slice(open.index).matchAll(new RegExp(`<(/?)${open[1]}\\b[^>]*>`, 'gi'))) {
    if (m[1]) deep -= 1;
    else if (!/\/>$/.test(m[0])) deep += 1;
    if (!deep) return html.slice(open.index, open.index + m.index + m[0].length);
  }
  return '';
}

/**
 * The written body replaces the designed one, and drawings defined only in the designed body (an SVG sprite of
 * <symbol>s used with <use href="#star">) would stay behind: on 12 December one app's illustration and every sticker
 * came out blank that way. So any drawing the written body uses but does not define is carried across from the design.
 * What a carried drawing itself uses comes too, whatever kind of element it is, and so do the ones a script picks by the
 * start of their name ('#pc-' + kind) or keeps by name in a list: on 25 December a plant app came without its pots, and a
 * pipe puzzle with seven of its nine pipes unseen.
 */
function carrySymbols(designBody: string, body: string): string {
  const has = (id: string) => new RegExp(`\\sid=["']${id}["']`).test(body);
  const uses = (html: string) => [...html.matchAll(/<use\b[^>]*?href=\\?["']#([\w-]+)\\?["']/gi)].map((m) => m[1]);
  const starts = [...new Set([...body.matchAll(/<use\b[^>]*?href=\\?["']#([\w-]*[a-z][\w-]*)(?:["']\s*\+|\$\{)/gi)].map((m) => m[1]))];
  const named = [...designBody.matchAll(/<symbol\b[^>]*\sid=["']([\w-]+)["']/gi)].map((m) => m[1]);
  const want = [...uses(body), ...named.filter((id) => starts.some((s) => id.startsWith(s)) || new RegExp(`["'\`]#?${id}["'\`]`).test(body))];
  const seen = new Set<string>();
  let found = '';
  for (let id = want.shift(); id !== undefined; id = want.shift()) {
    if (seen.has(id) || has(id)) continue;
    seen.add(id);
    const el = elementOf(designBody, id);
    // One that lies inside a drawing carried already is there.
    if (!el || new RegExp(`\\sid=["']${id}["']`).test(found)) continue;
    found += /^<symbol/i.test(el) ? el : `<defs>${el}</defs>`;
    want.push(...uses(el));
  }
  if (!found) return body;
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${found}</svg>`;
  return body.replace(/<body\b[^>]*>/i, (open) => open + sprite);
}

/** The name the AI gave the app: its <title>, or failing that the name in its opening comment. */
export function nameOf(html: string): string {
  const t = html.match(/<title>([^<]{1,80})<\/title>/i)?.[1] || html.match(/<!--[\s\S]{0,40}?(?:name|app)\s*[:=]\s*([^\n(]{1,60})/i)?.[1] || '';
  return t.replace(/\s+/g, ' ').trim().slice(0, 28);
}

// What the sealed frame may do: draw itself and run its own script. Nothing from outside may load and nothing may be
// sent out, so an AI-written app cannot fetch a thing or pass on what a person types into it.
// No scroll bars, and no broken pictures: an <img> pointing at the internet can never load in the sealed frame (only inline
// drawings and pictures handed over by the phone can), so it is hidden rather than shown as a broken box (0.19).
// Also the finish every good app has, whatever the AI wrote (13 December, night): smooth type and balanced headings.
// The kit's own 3D pictures (public/kit3d, 20 December 2026) are the one address a picture may come from, so they stay shown.
// And no ring round a button on a phone: closing a sheet gives the focus back to the button that opened it (kit.js, outOf), and
// an iPhone draws a blue ring round anything code gives the focus to (22 December 2026).
const keep3d = (() => {
  try {
    return `:not([src^="${kit3dBase().replace(/"/g, '')}"])`;
  } catch {
    return '';
  }
})();
// And, as in any app on a phone, holding a finger on a word, a link or a picture picks nothing up (22 December 2026): an app on
// the kit has this in the kit; one written before it had nothing. A box being typed in still selects.
const BARS = `<style>*{scrollbar-width:none}*::-webkit-scrollbar{display:none;width:0;height:0}img[src^="http:"]${keep3d},img[src^="https:"]${keep3d},img[src^="//"]{display:none!important}*{-webkit-tap-highlight-color:transparent}body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}a,img{-webkit-user-drag:none}html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}h1,h2,h3{text-wrap:balance}@media (hover:none){button:focus-visible,a:focus-visible,[role=button]:focus-visible{outline:none}}</style>`;
// Fonts may come from this app's own fonts folder (a picked font), and nothing else may load from anywhere. In the iPhone app
// they are in the page already (lib/fonts.ts), so not even from there.
const csp = () => {
  let fonts = '';
  try {
    if (!NATIVE) fonts = ' ' + new URL(fontBase()).href; // the folder, not the whole site
  } catch {
    fonts = '';
  }
  // The kit's own 3D pictures may come from this app's kit3d folder too (20 December 2026), and from nowhere else.
  let pics = '';
  try {
    pics = ' ' + new URL(kit3dBase()).href;
  } catch {
    pics = '';
  }
  // default-src 'none' already shuts all of these. They are written out too, so nothing has to be worked out from what a
  // browser falls back to (row 1.1 of tests/launch.md, 22 December 2026). Calls between browsers have a rule too, webrtc 'block',
  // but Chrome and Safari's engine both answer that they do not know it (tried the same day): the lock takes them away (seal.ts).
  const shut = ['connect-src', 'frame-src', 'child-src', 'worker-src', 'object-src', 'manifest-src'].map((k) => `${k} 'none'; `).join('');
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${shut}style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:${pics}; font-src data:${fonts}; media-src data: blob:; form-action 'none'; base-uri 'none'">`;
};
// window.host: the app's only way out. It talks to the page around the frame, which keeps the values on the device
// under this tool, brings rows in (importRows), and since 0.14.0 looks things up (web), asks the AI (ai, food) and gets
// a photo the person takes (photo). A big app (4,000 values and more) hands over what it saves as text: writing it is quick, where copying it piece
// by piece held every tap up, and only on this side is it read again, once the taps are over (28 December 2026). All answered in AppFrame.tsx. A script error is passed up too, so a broken app can
// be sent for repair.
// bgAt: the colour at the very top, which our strip above it takes. A see-through colour is not one: the grey over the page when a sheet
// opens was read, could not be used, and the strip turned pale until the sheet shut (22 December 2026).
// Only what goes from edge to edge is the page: a row of choices that passed under the strip lent it its colour (Julian's recording, 1 January 2027, 3:03: "what
// the fuck even is that?"). A picture that fills the page gives the colour of its own top edge (the same day: a white band over a marble kitchen table).
// data-top on a band of an app's own colour at its top: its plain colour is what our bar takes (23 December 2026). Mixed colours come out
// of the browser as oklab(...), which nothing here can read, so one point is painted and looked at.
const SHIM = `<script>(function(){var n=0,w={},LF=null;addEventListener('message',function(e){if(e.source!==parent)return;var d=e.data;if(d&&d.__host===1&&d.op==='loc'){if(LF)try{LF(d.v)}catch(x){}return}if(d&&d.__host===1&&d.op==='inset'&&d.v){var R=document.documentElement;R.style.setProperty('--host-top',(+d.v.top||0)+'px');R.style.setProperty('--host-cap',(+d.v.cap||0)+'px');R.classList.add('in-host');try{dispatchEvent(new Event('host-inset'))}catch(x){}return}if(d&&d.__host===1&&d.op==='noremind'){document.documentElement.classList.remove('can-remind');document.querySelectorAll('[data-hostop="remind"]').forEach(function(x){x.remove()});return}if(d&&d.__host===1&&(d.op==='tap'||d.op==='inset'))return;if(d&&d.__host===1&&w[d.id]){w[d.id](d.v);delete w[d.id]}});function call(op,k,v,j){return new Promise(function(r){var id=++n;w[id]=r;var m={__host:1,id:id,op:op,k:k,v:v};if(j)m.j=1;parent.postMessage(m,'*')})}var many=0;function plain(v,d){if(++many>2e6||d>60)return false;if(v===null||typeof v==='string'||typeof v==='boolean')return true;if(typeof v==='number')return isFinite(v);if(typeof v!=='object')return false;if(Array.isArray(v)){for(var i=0;i<v.length;i++)if(!plain(v[i],d+1))return false;return true}var p=Object.getPrototypeOf(v);if(p!==Object.prototype&&p!==null||typeof v.toJSON==='function')return false;for(var k in v)if(v[k]!==undefined&&!plain(v[k],d+1))return false;return true}function big(v){try{if(!v||typeof v!=='object')return null;many=0;if(!plain(v,0)||many<4000)return null;return JSON.stringify(v)}catch(x){return null}}window.host={get:function(k){return call('get',String(k))},set:function(k,v){v=v===undefined?null:v;var t=big(v);return(t===null?call('set',String(k),v):call('set',String(k),t,1)).then(function(ok){if(ok===false)try{dispatchEvent(new Event('host-full'))}catch(x){}return ok})},importRows:function(s){return call('import','',s&&typeof s==='object'?{what:String(s.what||'your data'),from:String(s.from||''),fields:s.fields}:{})},web:function(s,q){return call('web','',{src:String(s||''),q:q&&typeof q==='object'?q:{}})},ai:function(a,o){o=o||{};var j=null;if(o.job){j={};['job','what','way','to','about','from','until','n','quiz','taken'].forEach(function(k){var x=o[k];if(x===true||typeof x==='string'||typeof x==='number')j[k]=x;else if(Array.isArray(x))j[k]=x.map(String)})}return call('ai','',{ask:String(a||''),photo:pid(o.photo),json:o.json===true,max:typeof o.max==='number'?o.max:null,job:j})},food:function(o){o=typeof o==='string'?{text:o}:(o||{});return call('food','',{text:String(o.text||''),photo:pid(o.photo)})},photo:function(o){return call('photo','',o||{})},adult:function(){return call('adult','',{})},open:function(k){parent.postMessage({__host:1,op:'open',v:String(k||'')},'*')},cover:function(on){parent.postMessage({__host:1,op:'cover',v:on===true},'*')},location:{start:function(f){LF=typeof f==='function'?f:null;parent.postMessage({__host:1,op:'loc',v:'start'},'*')},stop:function(){LF=null;parent.postMessage({__host:1,op:'loc',v:'stop'},'*')}}};function pid(p){return p&&typeof p==='object'?String(p.id||''):String(p||'')}function up(m){try{parent.postMessage({__host:1,op:'err',m:String(m).slice(0,300)},'*')}catch(e){}}addEventListener('error',function(e){up(e.message||'error')});addEventListener('unhandledrejection',function(e){up((e.reason&&e.reason.message)||e.reason||'error')});addEventListener('click',function(e){try{var t=e.target,el=t&&t.closest?t.closest('button,a,summary,label,input,select,textarea,[role],[onclick],[data-tab],[data-act]')||t:t;if(!el||!el.getAttribute)return;var tag=String(el.tagName||'').toLowerCase(),r=el.getAttribute('role')||'',l='';if(el.closest('[data-tab],[role="tab"],[role="tablist"],.ui-tabbar'))l=String(el.getAttribute('aria-label')||el.textContent||'').replace(/\\s+/g,' ').trim().slice(0,24);var c=el.getAttribute('class')||'';parent.postMessage({__host:1,op:'use',v:{tag:tag,id:String(el.id||'').slice(0,30),c:c.split(' ').slice(0,2).join(' ').slice(0,40),r:r.slice(0,12),l:l}},'*')}catch(x){}},true);var L={},T=null,q=0;function flat(c){try{var x=document.createElement('canvas');x.width=x.height=1;x=x.getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);var d=x.getImageData(0,0,1,1).data;return d[3]<250?'':'rgb('+d[0]+', '+d[1]+', '+d[2]+')'}catch(y){return c}}var PC={};function pic(u){if(!u||u.length<8)return'';var k=u.length+u.slice(-60);if(k in PC)return PC[k];PC[k]='';var i=new Image();i.onload=function(){try{var c=document.createElement('canvas'),x,d,n,r=0,g=0,b=0,a=0;c.width=16;c.height=4;x=c.getContext('2d');x.drawImage(i,0,0,i.naturalWidth,Math.max(1,i.naturalHeight*.06),0,0,16,4);d=x.getImageData(0,0,16,4).data;for(n=0;n<d.length;n+=4){r+=d[n];g+=d[n+1];b+=d[n+2];a+=d[n+3]}n/=4;if(a/n>250){PC[k]='rgb('+Math.round(r/n)+', '+Math.round(g/n)+', '+Math.round(b/n)+')';soon()}}catch(y){}};i.src=u;return''}function bgAt(){var A=document.elementsFromPoint?document.elementsFromPoint(innerWidth/2,3):[document.elementFromPoint(innerWidth/2,3)],i=0,e;while((e=A[i++])&&e.nodeType===1){if(e.namespaceURI==='http://www.w3.org/2000/svg'||(e.offsetWidth<innerWidth*.98&&!e.hasAttribute('data-top')))continue;var st=getComputedStyle(e),c=st.backgroundColor,g=st.backgroundImage;if(e.hasAttribute('data-top')){var fl=flat(c);if(fl)return fl}var u=e.tagName==='IMG'?e.currentSrc||e.src:(/url\\(\s*["']?([^"')]+)/.exec(g||'')||[])[1];if(u&&+st.opacity>.95){var pc=pic(u);if(pc)return pc}if(g&&g.indexOf('gradient')>=0){var m=g.match(/rgba?\\([^)]*\\)/);if(m)return m[0]}if(c&&!/rgba\\(|transparent|\\/ 0?\\.\\d/.test(c)){if(/^rgb/.test(c))return c;var f2=flat(c);if(f2)return f2}}return getComputedStyle(document.documentElement).backgroundColor||''}function vis(t){if(!t||t===document||t===document.documentElement||t===document.body)return true;var r=t.getBoundingClientRect();if(r.width<2||r.height<2)return false;var e=document.elementFromPoint(innerWidth/2,Math.min(80,r.bottom-2));return !!e&&t.contains(e)}function y(t){return !t||t===document||t===document.documentElement?(document.scrollingElement||document.documentElement).scrollTop:t.scrollTop||0}var M=new WeakMap(),P=null;function look(){q=0;try{var o=T&&vis(T),s=vis(T)&&y(T)>2,n=!!document.querySelector('.ui-nav.is-scrolled');if(n){var r=document.querySelector('.ui-nav.is-scrolled').getBoundingClientRect();n=r.top<4&&r.height>0&&getComputedStyle(document.querySelector('.ui-nav.is-scrolled')).opacity>.5}var g=s?'':bgAt();if(o&&!s)M.set(T,g);else if(o&&L.bg&&!L.s&&(P===T||!M.has(T)))M.set(T,L.bg);P=o?T:null;var b=s&&M.get(T),v={bg:b||g||bgAt(),s:s,n:n,top:!!b};if(v.bg!==L.bg||v.s!==L.s||v.n!==L.n){L=v;window.__lbg=v.bg;parent.postMessage({__host:1,op:'look',v:v},'*')}}catch(x){}}function soon(){if(!q)q=requestAnimationFrame(look)}addEventListener('scroll',function(e){T=e.target;soon()},true);addEventListener('click',function(){setTimeout(look,90);setTimeout(look,420)},true);addEventListener('touchend',function(){setTimeout(look,500)},{capture:true,passive:true});addEventListener('ui-look',soon);addEventListener('load',function(){setTimeout(look,60);setTimeout(look,500);setTimeout(look,1500)});try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){M=new WeakMap();setTimeout(look,80)})}catch(x){}})();<\/script>`;

/**
 * The document handed to the frame. `live` adds the way to save and to report errors; without it (while the app is
 * still being written) the page is shown as a picture of itself: its script, unfinished, is cut off and never runs.
 */
// A live app not built on the kit (every app written before 17 December): the strip above it has a settings button, so
// the app's own settings button in its top corner, or a gear drawn with no words, is handed to the strip's button the
// way the kit hands its own (kit.js stripFit), and is not shown twice (Julian's Christmas app had two, 16 December).
// The strip's button then opens Everything's sheet with the app's settings as its first row, so Report and Remove stay
// in reach. Never a tab in a tab bar, and never a button inside a sheet.
const STRIP_JS = String.raw`(function(){var R=document.documentElement;if(R.hasAttribute('data-kit'))return;var sent='',n=0,q=0;
function gear(b){var u=b.querySelector('use'),h=u&&(u.getAttribute('href')||u.getAttribute('xlink:href')||'');if(h&&/gear|cog|setting/i.test(h))return true;var p=b.querySelector('svg path');return !!(p&&/^M9\.9 4\.6/.test(String(p.getAttribute('d')||'').trim()))}
function fit(){q=0;if(!R.classList.contains('in-strip'))return;var bs=document.querySelectorAll('button,a,[role=button]'),pick=null;for(var i=0;i<bs.length;i++){var b=bs[i],l=String(b.getAttribute('aria-label')||b.textContent||'').replace(/\s+/g,' ').trim(),g=!l&&gear(b);if(!(/^(app )?settings$|^options$|^preferences$/i.test(l)||g))continue;if(b.closest('[role=tablist],[role=dialog],[class*="tabbar"],[class*="tab-bar"],[class*="sheet"],[class*="modal"]'))continue;if(!b.classList.contains('host-hide')){var r=b.getBoundingClientRect();if(!r.height||(!g&&r.top>160))continue;b.classList.add('host-hide')}if(!b.dataset.hostid)b.dataset.hostid='s'+(++n);if(!pick)pick=b}var msg=pick?JSON.stringify([{id:pick.dataset.hostid,label:'App settings'}]):'[]';if(msg!==sent){sent=msg;try{parent.postMessage({__host:1,op:'menu',v:JSON.parse(msg)},'*')}catch(x){}}}
function soon(){if(!q)q=setTimeout(fit,80)}
addEventListener('message',function(e){var d=e.data;if(e.source!==parent||!d||d.__host!==1||d.op!=='tap')return;var el=document.querySelector('[data-hostid="'+String(d.v).replace(/[^a-z0-9]/gi,'')+'"]');if(el)el.click()});
function go(){fit();try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})}catch(x){}}
if(document.body)go();else document.addEventListener('DOMContentLoaded',go)})();`;
export const STRIP = '<style>html.in-strip .host-hide{display:none!important}</style><script>' + STRIP_JS + '<' + '/script>';

// What makes a mini app in the iPhone app feel like one (22 December 2026). Its frame hears its own touches and nothing from the
// phone, so the shell says when the keyboard is up, the clock was tapped or the text is larger, and the app says when it would
// buzz (no iPhone lets a page do that itself) or was swiped away from. The functions are the shell's own (lib/native.ts).
// navigator.vibrate(1) is how some pages wake a phone's buzzer on the first tap: nobody would feel it, so it is not one.
const FEEL = NATIVE
  ? `<script>(function(){var P=parent,R=document.documentElement,foot='',kb=false,size=100;function post(op,v){P.postMessage({__host:1,op:op,v:v},'*')}
function low(){if(kb)R.style.setProperty('--foot','0px');else if(foot)R.style.setProperty('--foot',foot);else R.style.removeProperty('--foot')}
try{Object.defineProperty(navigator,'vibrate',{value:function(p){var n=0;[].concat(p).forEach(function(x,i){if(i%2===0)n=Math.max(n,+x||0)});if(n>2)post('buzz',n);return true}})}catch(e){}
var showBox=${showBox},toTop=${toTop},bigText=${bigText};
addEventListener('message',function(e){var d=e.data;if(e.source!==P||!d||d.__host!==1)return;
if(d.op==='kb'){kb=!!d.v;R.classList.toggle('kb',kb);low();if(kb)setTimeout(showBox,280)}
else if(d.op==='foot'){foot=(+d.v||0)+'px';low()}
else if(d.op==='top')toTop();
else if(d.op==='size'&&document.body&&+d.v&&+d.v!==size){size=+d.v;bigText(size);dispatchEvent(new Event('resize'))}});
(${tapAway})();(${edgeSwipe})(function(){(${appBack})(function(){post('home')})})})();<\/script>`
  : '';

// The room an iPhone keeps clear, counted once (22 December 2026). WebKit gives every frame the whole screen's, whatever part of
// the screen the frame is on: an app under our strip left room for the clock a second time, about 60 points, and so did its
// little picture in the library. A frame touches the foot of the screen and no other edge, so that one is kept, as a number
// (footInset) the shell can put right, and the others are nothing. In the iPhone app only. How WebKit does this is read from its
// source: no picture of a real iPhone has shown it yet.
const EDGE = (side: string) => new RegExp(`env\\(\\s*safe-area-inset-(?:${side})\\s*(?:,(?:[^()]|\\([^()]*\\))*)?\\)`, 'gi');
// A picture that grows into the app keeps the same room (`as`): without it the bar at the foot of every app hopped up by 34 points a moment after it had opened
// (2 January 2027, seen on a simulated iPhone).
const fitSafe = (doc: string, live: boolean, as = false): string =>
  NATIVE ? doc.replace(EDGE('top|left|right'), '0px').replace(EDGE('bottom'), live ? `var(--foot,${footInset()}px)` : as ? `${footNow()}px` : '0px') : doc;

const inPage = (v: unknown): string => JSON.stringify(v ?? null).replace(/</g, '\\u003c');
export function frameDoc(html: string, live: boolean, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null, inset?: { top: number; cap: number } | null, units?: Units): string {
  // A page built on the design kit gets its kit here, and a picked colour becomes the colour all its others come from.
  const kit = !!kitOf(html);
  let doc = pageOf(liveParts(modelIdOf(html) ? asSaid(modelIdOf(html), html) : helpedPage(html))); // our own say it themselves (UI.sos)
  if (kit) doc = withKit(kitAccent(doc, shownAccent(accent, doc)), live);
  doc = fitSafe(doc, live);
  if (!live) {
    const at = doc.search(/<script[\s>]/i);
    if (at >= 0) doc = doc.slice(0, at);
    doc = doc.replace(/<[^>]*$/, ''); // the writing stopped part-way through a tag: leave the half tag out
  }
  // The answers to the set-up questions are written into the page as data: every < is escaped, so nothing in them can end the script.
  const money = moneyOf();
  const given = live
    ? // Under 13 an app has nothing to ask with, so it hides the parts that would (22 December 2026): their buttons did nothing. From 13 to 17 it has look-ups and no AI.
      `<script>${silent() || tooYoung() ? 'delete window.host.ai;delete window.host.food;' : ''}${silent() ? 'delete window.host.web;' : ''}window.host.units='${units || unitsHere()}';window.host.money=${inPage(money.sign)};window.host.coin=${inPage(money)};window.host.first=${firstHere()};window.host.clock='${clockHere()}';window.host.sos='${sosHere()}';window.host.line=${inPage(lineHere())};window.host.us=${statesHere()};${statesHere() ? DAYS_JS : ''}window.host.setup=${JSON.stringify(setup || {}).replace(/</g, '\\u003c')};${brought && brought.length ? `window.host.imported=${JSON.stringify(brought).replace(/</g, '\\u003c')};` : ''}<\/script>`
    : '';
  // Phones hide scroll bars; a desktop browser draws a light one even on a dark app. Never show one.
  // A picked font is laid over the app's own two type variables (see lib/fonts.ts).
  const type = font ? `<style>${fontCss(font)}</style>` : '';
  // A colour they picked is laid over the app's own accent the same way (the AI is told to use only var(--accent)),
  // made to read on the app's own page colour.
  const shown = kit ? null : shownAccent(accent, doc);
  const colour = shown ? `<style>:root{--accent:${shown} !important}</style>` : '';
  // Where the home bar floats (0.43), for a page that leaves room for it: known before the first paint, so nothing jumps.
  // Otherwise a live app sits under the strip (0.45), which shows its name and the way to its settings.
  const room = live && inset
    ? `<style>:root{--host-top:${Math.round(inset.top)}px;--host-cap:${Math.round(inset.cap)}px}<\/style><script>document.documentElement.classList.add('in-host')<\/script>`
    : live
      ? `<script>document.documentElement.classList.add('in-strip'${NATIVE ? ",'can-remind'" : ''})<\/script>`
      : '';
  return seal(intoHead(doc, BARS + type + colour + room + (live ? FEEL + POINT + SHIM + (gameOf(html) ? '' : worldly(html)) + limitsFor(htmlAttr(html, 'data-limits')) + (htmlAttr(html, 'data-place') === 'none' ? '<script>delete window.host.location</' + 'script>' : '') + given + TOUR_SCRIPT + (kit ? '' : STRIP) : '')), csp(), live);
}

/**
 * A written app as the library shows it (0.21, Julian, 13 December: "half of a phone showing what the app looks like
 * inside, with all the user data inside it"). Its own page, run in a sealed frame like the real one, but with a host that
 * only reads: it is handed what the app has saved, so it draws itself as it is now (the days since, today's total),
 * while saving nothing, asking nothing from outside, and standing still (motion done at once, frames stopped after a few
 * seconds). One that draws itself all the time goes on for as long as its card is in sight (`lives`; Julian's recording, 1 January 2027, 0:21, of a turning
 * sky: "it's just stopped for some reason"): at most every other picture, and a seventh of the phone's time. The data and set-up answers are written in as JSON with every < escaped, so nothing in them can end the script.
 */
export function peekDoc(html: string, data: Record<string, unknown>, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null, opts?: { moving?: boolean; head?: string; lives?: boolean; foot?: boolean }): string {
  const kit = !!kitOf(html);
  let doc = pageOf(html);
  if (kit) doc = withKit(kitAccent(doc, shownAccent(accent, doc)));
  doc = fitSafe(doc, false, opts?.foot);
  const json = (v: unknown) => JSON.stringify(v ?? null).replace(/</g, '\\u003c');
  // The tap check (walk.ts) wants the app moving as it does on a phone; the library's peek stands it still.
  const moving = !!opts?.moving;
  const money = moneyOf();
  const host =
    `<script>(function(){var D=${json(data)},none=function(){return Promise.resolve(null)};` +
    `window.host={get:function(k){k=String(k);return Promise.resolve(Object.prototype.hasOwnProperty.call(D,k)?D[k]:null)},set:function(){return Promise.resolve(true)},importRows:none,web:none,ai:none,food:none,photo:none,adult:none,location:{start:function(){},stop:function(){}},units:'${unitsOf(data)}',stones:${data['ui:stones'] === true},money:${json(money.sign)},coin:${json(money)},first:${firstHere()},clock:'${clockHere()}',sos:'${sosHere()}',line:${json(lineHere())},us:${statesHere()},setup:${json(setup || {})},imported:${brought && brought.length ? json(brought) : 'null'}};` +
    (moving
      ? ''
      : `var n=0,R=window.requestAnimationFrame,C=window.cancelAnimationFrame,N={},m=0,cost=0,on=${opts?.lives ? "!matchMedia('(prefers-reduced-motion: reduce)').matches" : 'false'};` +
        `window.requestAnimationFrame=function(cb){if(++n<=360)return setTimeout(function(){cb(performance.now())},16);if(!on)return 0;var i=--m,to=performance.now()+Math.max(24,cost/.15);(function w(){N[i]=R.call(window,function(){var a=performance.now();if(a<to)return w();delete N[i];cb(a);cost=performance.now()-a})})();return i};` +
        `window.cancelAnimationFrame=function(i){if(i<0){if(N[i])C.call(window,N[i]);delete N[i]}else clearTimeout(i)};` +
        `var A=Element.prototype.animate;if(A)Element.prototype.animate=function(k,o){var a=A.call(this,k,o);try{a.finish()}catch(e){}return a},Element.prototype.animate.was=A;`) +
    `${statesHere() ? DAYS_JS : ''}})();<\/script>`; // the days as the open app writes them
  const still = moving ? '' : `<style>*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}</style>`;
  const type = font ? `<style>${fontCss(font)}</style>` : '';
  const shown = kit ? null : shownAccent(accent, doc);
  const colour = shown ? `<style>:root{--accent:${shown} !important}</style>` : '';
  return seal(intoHead(doc, BARS + type + colour + still + host + (opts?.head || '')), csp());
}

/** What an app's preview drew, to be shown again as a picture (lib/still.ts): under the same rules as the app itself, and with nothing of ours
 *  that runs. */
export const sealStill = (page: string): string => seal(page, csp(), false);

/** What the ready-made apps said about themselves before they had a SHORT line, and their short lines (0.37.1). */
const OLD_SHORT: Record<string, string> = {
  "Give every pound a job, log spending in a tap, and see what's left.": "Plan what your money is for",
  "Snap, say or search what you eat, and see what's left for today.": "See what's left to eat today",
  "Your sets, each with Flashcards, Learn, Test and Match.": "Flip, learn, test and match",
  "Tick off today's habits in one tap, and count the days since you quit.": "Tick off your habits each day",
  "How you feel, what you did and what you're grateful for, in a few taps.": "How you feel, in a few taps",
  "Your recipes, your week of meals and the shopping list, all in one place.": "Plan the week, shop the list",
  "When your next period is due, your fertile days, and how you feel through your cycle.": "Know when your period's due",
  "Your day as a timeline: tap a task to start, tick it off, see the free time between.": "Your day as a timeline",
  "Your night in one score, the sleep you owe, and when your energy will peak today.": "Score your sleep each night",
  "Everything you need to do, sorted into today, upcoming and your own lists.": "Today's tasks and what's next",
  "See the trend behind the daily ups and downs, and when you'll reach your goal.": "Your trend towards your goal",
  "Log every set, see last time's numbers, and beat them.": "Log every set, beat last time",
};
/** Two short lines that nobody understood (three AI reviewers, 31 December 2026), and what they say now, on every phone that has them. The pages
 *  themselves stay letter for letter, or the server would not know them as ours. */
const CLEARER: Record<string, string> = { 'Make a pot as you focus': 'Put your phone down and focus', 'Tap it on, tap it off': 'Tick it off as you shop' };
/**
 * The few words under an app's name in the library (Julian, 14 December: never cut off with dots). The note's SHORT
 * line, or a ready-made app's, or the idea's first clause when that is short enough; otherwise nothing.
 */
export function shortOf(c: Concept): string {
  if (c.short && c.short.length <= 34) return CLEARER[c.short] || c.short;
  if (OLD_SHORT[c.idea]) return OLD_SHORT[c.idea];
  const first = (c.idea.split(/[,:;.!?]|\s[—–-]\s/)[0] || '').trim();
  return first.length <= 34 ? first : '';
}

export type Concept = { name: string; idea: string; colours: string[]; short?: string };
/**
 * The note the AI opens with: the app's name, the idea behind it, and its colours. It arrives in the first second or
 * two, long before there is a screen to show, so it is the first thing the person sees. Read as it is written, so a
 * half-written line is shown as far as it has got.
 */
export function conceptOf(soFar: string): Concept {
  const open = soFar.indexOf('<!--');
  if (open < 0 || open > 200) return { name: '', idea: '', colours: [] };
  const shut = soFar.indexOf('-->', open);
  const note = soFar.slice(open + 4, shut < 0 ? open + 1500 : Math.min(shut, open + 1500));
  const line = (key: RegExp): string => (note.match(key)?.[1] || '').replace(/\s+/g, ' ').trim();
  const name = line(/(?:^|\n)\s*(?:NAME|APP)\s*[:=]\s*([^\n]*)/i)
    .split(/\s[—–-]\s|[.(]/)[0]
    .trim()
    .slice(0, 28);
  const idea = line(/(?:^|\n)\s*(?:IDEA|CONCEPT)\s*[:=]\s*([^\n]*)/i).slice(0, 220);
  const short = line(/(?:^|\n)\s*SHORT\s*[:=]\s*([^\n]*)/i);
  const pal = note.match(/(?:^|\n)\s*PALETTE\s*[:=]\s*([^\n]*)/i)?.[1] || '';
  const colours = [...new Set((pal.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).map((c) => c.toLowerCase()))].slice(0, 6);
  return { name, idea, colours, ...(short ? { short } : {}) };
}

const lum = (hex: string): number => {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (c) => c + c) : hex;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** How well one colour reads on another: 1 (not at all) to 21 (black on white). */
export const contrast = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/**
 * The home-screen colour nearest to the app's own accent, so its tile matches it. A grey accent hands over to the
 * second one; with no colour at all, sky.
 */
export function nearestHue(accents: string[]): 'tomato' | 'tangerine' | 'sunflower' | 'leaf' | 'teal' | 'sky' | 'iris' | 'pink' {
  const HUE = [
    ['tomato', 4],
    ['tangerine', 27],
    ['sunflower', 46],
    ['leaf', 141],
    ['teal', 177],
    ['sky', 212],
    ['iris', 249],
    ['pink', 331],
  ] as const;
  for (const hex of accents) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) continue;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
    if (sat < 0.25 || l < 0.12 || l > 0.92) continue;
    const d = max - min;
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    let best: (typeof HUE)[number] = HUE[0];
    for (const x of HUE) if (Math.min(Math.abs(x[1] - h), 360 - Math.abs(x[1] - h)) < Math.min(Math.abs(best[1] - h), 360 - Math.abs(best[1] - h))) best = x;
    return best[0];
  }
  return 'sky';
}

/**
 * A look for the frame around a written app, from the palette in its opening note (background first, then the main
 * accent): the text is the palette colour that reads best on the background, and the cards the one closest to it.
 */
export function lookOfPalette(c: string[]): Look | null {
  const hexes = c.filter((x) => /^#[0-9a-f]{6}$/i.test(x));
  if (hexes.length < 2) return null;
  const [bg, acc] = hexes;
  const rest = hexes.slice(2);
  const ink = [...rest].sort((a, b) => contrast(b, bg) - contrast(a, bg)).find((x) => contrast(x, bg) >= 7) || inkOn(bg);
  const card = rest.find((x) => x !== bg && contrast(x, bg) < 1.35) || bg;
  return { id: 'app', name: '', line: '', bg, card, ink, acc, acc2: rest[0] || acc, font: 'grotesk', corner: 'soft' };
}

/** Black or white, whichever reads on this colour. */
export function inkOn(hex: string): string {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (c) => c + c) : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#111111' : '#ffffff';
}

/**
 * Is there a first screen to look at yet? The page so far is only worth showing once its body holds real words:
 * some apps are written with an empty body that the script fills in, and a blank frame is worse than none.
 */
export function hasScreen(soFar: string): boolean {
  const from = soFar.search(/<body[\s>]/i);
  if (from < 0) return false;
  const to = soFar.slice(from).search(/<script[\s>]/i);
  const body = to < 0 ? soFar.slice(from) : soFar.slice(from, from + to);
  const words = body
    .replace(/<svg[\s\S]*?(<\/svg>|$)/gi, ' ')
    .replace(/<[^>]*>?/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return words.length >= 40;
}

/** How far the writing has got, from what has arrived: used for the line under the picture. */
export function stageOf(soFar: string): 0 | 1 | 2 | 3 {
  if (/<script[\s>]/i.test(soFar)) return 3;
  if (/<body[\s>]/i.test(soFar)) return 2;
  if (/<style[\s>]/i.test(soFar)) return 1;
  return 0;
}

/** An app's page, whether it is kept as one or made from its description (lib/plans.ts). */
export const appHtml = (id: string): string => pageFor(id);
/** Saves a new version of an app and keeps the one before it, so a change can be undone. `ask`: the change they asked for, when it is one;
 *  then what is saved in the app is kept beside it as it was (lib/remake.ts). */
export function saveAppHtml(id: string, html: string, ask?: string, whole = false): void {
  const was = appHtml(id);
  // A part switched on or off, or a fault put right, after a change of theirs: Undo still goes back to before that change, not to the switch.
  if (ask === undefined && was && pastOf(id).was && read<string>('app-prev:' + id, '')) return write('app:' + id, html);
  if (was && was !== html) keepPast(id, ask, whole); // first, so that a phone switched off between the two has lost nothing
  if (was && was !== html) write('app-prev:' + id, was);
  write('app:' + id, html);
}
/** The version before, as it is kept, or '' when there is nothing to undo. */
export const prevHtml = (id: string): string => prevPlan(id) || read<string>('app-prev:' + id, '');
/** The person's answers to the set-up questions, handed to the app every time it opens. */
export const appSetup = (id: string): Record<string, unknown> => read<Record<string, unknown>>('app-setup:' + id, {});
/** The font the person picked for this app, by id ('' for the app's own). */
export const appFontId = (id: string): string => {
  const v = read<string | null>('app-font:' + id, null);
  return typeof v === 'string' ? v : '';
};
// A described app holds its font and its colours itself, so there they change in the description.
export const saveAppFont = (id: string, font: string): void => (PLAN_WAY && isPlan(keptAs(id)) ? setPlan(id, { font }) : write('app-font:' + id, font || null));
/** The accent colour the person picked for this app ('' for the app's own). */
export const appAccent = (id: string): string => {
  const v = read<string | null>('app-accent:' + id, null);
  return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : '';
};
export const saveAppAccent = (id: string, accent: string): void => (PLAN_WAY && isPlan(keptAs(id)) ? setPlan(id, { accent }) : write('app-accent:' + id, accent || null));

/**
 * Gives an app the name the person picked while it was written: every place the AI's name appears as written, or in
 * capitals, in its title, its opening note and its words. Not in lower case, which is where code keeps its own names.
 */
export function renameApp(html: string, from: string, to: string): string {
  const a = from.trim();
  const b = to.replace(/\s+/g, ' ').trim().slice(0, 28);
  if (!a || !b || a === b) return html;
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const swap = (doc: string, x: string, y: string) => doc.replace(new RegExp('(^|[^A-Za-z0-9_-])' + esc(x) + '(?![A-Za-z0-9_])', 'g'), (_m, pre: string) => pre + y);
  // In the app's code a quote in a name ends the words round it ("Mum's list" in 'Welcome to Urge Log') and nothing in the app
  // runs, so there it is written the way code writes one, and looked for both ways when it is taken out again (22 December 2026,
  // found by the review of 0.85.0). The same for what would end the script itself (<) or start a sum (${).
  const code = (x: string) => x.replace(/[\\'"`<]|\$(?=\{)/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  const pairs = a.toUpperCase() !== a && a.length > 2 ? [[a, b], [a.toUpperCase(), b.toUpperCase()]] : [[a, b]];
  return html
    .split(/(<script\b[^>]*>[\s\S]*?<\/script>)/i)
    .map((part, i) => pairs.reduce((p, [x, y]) => (i % 2 ? swap(code(x) === x ? p : swap(p, code(x), code(y)), x, code(y)) : swap(p, x, y)), part))
    .join('');
}

/** The colours every generated app falls back to: a deep navy page with an orange or gold accent. */
export function navyGold(bg: string, acc: string): boolean {
  const hsl = (c: string) => {
    const m = /^#([0-9a-f]{6})$/i.exec(c);
    if (!m) return null;
    const v = parseInt(m[1], 16);
    const r = (v >> 16) / 255, g = ((v >> 8) & 255) / 255, b = (v & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return { h: 0, s: 0, l };
    return { h: (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, s: d / (1 - Math.abs(2 * l - 1)), l };
  };
  const p = hsl(bg), a = hsl(acc);
  return !!p && !!a && p.l < 0.25 && p.h >= 200 && p.h <= 250 && p.s > 0.15 && a.h >= 15 && a.h <= 50 && a.s > 0.5;
}

const toHsl = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const fromHsl = (h: number, s: number, l: number): string => {
  const f = (k: number) => {
    const a = s * Math.min(l, 1 - l);
    const x = (k + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(x - 3, 9 - x, 1))));
  };
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
/**
 * A colour made to read on a background (13 December 2026, night). A tester picked a neon lime for an app on a cream page:
 * it could hardly be seen, and Julian called the screen "the plainest thing ever". The colour keeps its hue; its
 * saturation is kept below neon, and it is made darker on a light page (lighter on a dark one) until it reaches the
 * contrast asked for: 3 to 1 for an accent (rings, icons, buttons, large text), 7 to 1 for text. A colour that already
 * reads is left exactly as it is, and so is anything that is not a six-digit colour.
 */
export function readable(hex: string, bg: string, min = 3): string {
  const ok = (x: string) => /^#[0-9a-f]{6}$/i.test(x);
  if (!ok(hex) || !ok(bg) || contrast(hex, bg) >= min) return hex;
  const [h, s0, l0] = toHsl(hex);
  const s = Math.min(s0, 0.85);
  const light = lum(bg) > 0.179; // where black and white read equally well
  for (let i = 1; i <= 60; i++) {
    const l = light ? l0 * (1 - i / 60) : l0 + (1 - l0) * (i / 60);
    const x = fromHsl(h, s, l);
    if (contrast(x, bg) >= min) return x;
  }
  return light ? '#000000' : '#ffffff';
}

/** The app's own page colour, from its opening note, or '' when it has none. */
export const pageColour = (html: string): string => conceptOf(String(html || '').slice(0, 1500)).colours[0] || '';

/** A picked accent as it is shown: made to read on the app's own page colour (a pick made before 13 December may not). */
export const shownAccent = (accent: string | null | undefined, html: string): string | null => {
  if (!accent || !/^#[0-9a-f]{6}$/i.test(accent)) return null;
  const bg = pageColour(html);
  return bg ? readable(accent, bg) : accent;
};
/** Rows brought in while the app was being written: handed to it until it has saved something of its own. */
export const appBrought = (id: string): Brought[] => {
  const v = read<Brought[] | null>('app-import:' + id, null);
  return Array.isArray(v) ? v : [];
};
export const saveAppBrought = (id: string, b: Brought[]): void => write('app-import:' + id, b.length ? b : null);
export const saveAppSetup = (id: string, setup: Record<string, unknown>): void => write('app-setup:' + id, setup);
function putBack(id: string): boolean | 'data' {
  if (PLAN_WAY && prevPlan(id)) return undoPlan(id);
  const prev = prevHtml(id);
  if (!prev) return false;
  const now = appHtml(id);
  const back = undone(id, prev);
  write('app:' + id, prev);
  write('app-prev:' + id, now);
  return back ? 'data' : true;
}
// The app that is open, and the way to close it for a moment (ToolHost.tsx).
let open: { id: string; close: (then: () => boolean | 'data') => void } | null = null;
export function whileOpen(id: string, close: (then: () => boolean | 'data') => void): () => void {
  const me = { id, close };
  open = me;
  return () => void (open === me && (open = null));
}
/**
 * Puts the version before back, and keeps the one it replaces in its place: undo, and undo again to redo. What is saved in it goes back
 * with it when the change had turned it into another shape (undone in lib/remake.ts). An open app is closed first (23 December 2026): its
 * frame holds what is saved, and would hand the old version the new one's, or write it over what has just been put back.
 */
export function undoApp(id: string): boolean {
  if (!prevHtml(id)) return false;
  if (open?.id === id) open.close(() => putBack(id));
  else putBack(id);
  return true;
}

// The words an app is being changed with are handed from the tool to the writing screen in memory, never in the address.
let held: { id: string; ask: string } | null = null;
let wishHeld = '';
/** A wish typed on the first screen, handed to the builder in memory (never in the address). */
export const holdWish = (w: string): void => void (wishHeld = w);
/** The held wish without taking it (the paywall names it, then the builder takes it). */
export const peekWish = (): string => wishHeld;
export const takeWish = (): string => {
  const w = wishHeld;
  wishHeld = '';
  return w;
};
/**
 * Three small ideas the AI had for this person once their app was written (12 December 2026, night): it writes them in a
 * comment just before </body>, after the app, so they are things the app does not have yet. The app's frame offers them
 * as one-tap changes, which are made as edits (seconds). Nothing else reads the comment.
 */
export function ideasOf(html: string): string[] {
  const m = html.match(/<!--\s*IDEAS:([\s\S]{0,600}?)-->/i);
  // One they asked for in words of their own since then is in the app, under its name, and is no idea any more ("Fuel level", 31 December 2026).
  const app = m ? html.replace(/<!--[\s\S]*?-->/g, '').toLowerCase() : '';
  return m
    ? m[1]
        .split('|')
        .map((x) => x.replace(/\s+/g, ' ').trim())
        .map((x) => {
          const named = x.match(/^([^:]{2,24}):\s+(\S.*)$/); // "Restock cost: Show what restocking will cost" (since 24 December 2026)
          if (named) IDEA.set(named[2], named[1]);
          if (named && /\S\s+\S/.test(named[1]) && app.includes(named[1].toLowerCase())) return '';
          return named ? named[2] : x;
        })
        .filter((x) => x.length > 2 && x.length <= 80)
        .slice(0, 3)
    : [];
}
const IDEA = new Map<string, string>();
/** What an idea is called under its picture, where the app says so. */
export const ideaName = (idea: string): string => IDEA.get(idea) || '';
export const holdAsk = (id: string, ask: string): void => void (held = { id, ask });
export const takeAsk = (id: string): string => {
  const a = held && held.id === id ? held.ask : '';
  held = null;
  return a;
};
