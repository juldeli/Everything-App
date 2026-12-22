// What the App Store version sends our server beside a request, and what it hears back beside an app (22 December 2026, rows 2.1 to
// 2.5 of tests/launch.md). Who is asking is lib/who.ts; the server's half is supabase/functions/make/step.ts and net/jobs.ts.
//
// Somebody who is not the writer reads a wish before anything is made, and signs for it: the pass. Every later step of that build
// brings it back, or nothing is written. When an app is made without a part we do not make, one line says which. Both are kept in
// memory only, beside the wish: a pass is good for a day, and one that has run out is asked for again (send in make.ts).
import { CODE_WAY, PLAN_WAY, STORE } from '../config';

type Json = Record<string, unknown>;
const obj = (t: string): Json => {
  try {
    const o: unknown = JSON.parse(t);
    return o && typeof o === 'object' ? (o as Json) : {};
  } catch {
    return {};
  }
};

/* ---------- the pass ---------- */

const passes = new Map<string, string>(); // a wish, as it was sent, and its pass
const wishOf = (body: Json): string => (typeof body.wish === 'string' ? body.wish : '');
export const keepPass = (body: Json, pass: unknown): boolean => typeof pass === 'string' && !!pass && !!passes.set(wishOf(body), pass);
// A change brings none: it is read, with the app it changes. The one that puts right an app our server stopped has its own (clearApp).
const BRING = ['check', ...(CODE_WAY ? ['design', 'code', 'build', 'repair'] : []), ...(PLAN_WAY ? ['plan'] : [])]; // whichever way this build makes apps
export function passOf(body: Json): Json {
  const pass = STORE && body.pass === undefined && BRING.includes(String(body.kind)) ? passes.get(wishOf(body)) : '';
  return pass ? { pass } : {};
}
/** Reads an answer to a wish as it arrives: its first line is the pass, and the look is drawn before the last line is in. */
export function passIn(body: Json, onText: (soFar: string) => void): (soFar: string) => void {
  if (!STORE || body.kind !== 'ask') return onText;
  let done = false;
  return (soFar) => {
    const end = soFar.indexOf('\n');
    if (!done && end >= 0) {
      done = true;
      const o = obj(soFar.slice(0, end));
      if (o.t === 'pass') keepPass(body, o.pass);
    }
    onText(soFar);
  };
}

/* ---------- what was left out ---------- */

/** One line of our server's, with the curly apostrophe our own screens have. */
export const sayOf = (v: unknown): string => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/(\p{L})'(?=\p{L})/gu, '$1\u2019').replace(/\s+/g, ' ').trim().slice(0, 320) : '');
/** The note our server puts before an app or a change that leaves a part out, and the answer without it. */
export function leftIn(text: string): { text: string; left: string } {
  const m = STORE ? /^\s*<!--say (\{[^\n]*\})-->\s*/.exec(text) : null;
  const left = m ? sayOf(obj(m[1]).left) : '';
  return m && left ? { text: text.slice(m[0].length), left } : { text, left: '' };
}

/* ---------- a question to Claude from inside an app ---------- */

/**
 * The job an app names for its question, with the job's few choices, each cut short. The list of jobs and the instructions for each
 * are our server's (net/jobs.ts). {} when the app names none: the App Store version is then turned away there.
 */
export function jobOf(v: unknown): Json {
  const o = (v && typeof v === 'object' ? v : {}) as Json;
  const word = (x: unknown, n: number): string | undefined => (typeof x === 'string' && x ? x.slice(0, n) : undefined);
  const job = word(o.job, 20);
  if (!job) return {};
  return {
    job,
    what: word(o.what, 20),
    way: word(o.way, 20),
    to: word(o.to, 30),
    about: word(o.about, 30),
    from: word(o.from, 5),
    until: word(o.until, 5),
    n: typeof o.n === 'number' && Number.isFinite(o.n) ? o.n : undefined,
    quiz: o.quiz === true || undefined,
    taken: Array.isArray(o.taken) ? o.taken.filter((x) => typeof x === 'string').slice(0, 20).map((x: string) => x.slice(0, 11)) : undefined,
  };
}
