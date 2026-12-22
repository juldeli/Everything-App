// Talking to the app's one server function (supabase/functions/ai), which holds the Claude key.
//
// A device only gets AI if the server says its link code may use it, so until that answer
// arrives the app behaves exactly as if there were no AI. Whatever comes back is cleaned by
// cleanPlan() before anything is built from it.
import { useSyncExternalStore } from 'react';
import { AI_BUILDER, AI_URL, PUBLIC_CODE, STORE } from '../config';
import { defById } from '../recipe/catalog';
import { carry, cleanPlan } from '../recipe/plan';
import type { Plan } from '../recipe/types';
import { agreeToAi, aiAgreed } from './consent';
import { shelfOn } from './match';
import { read, write } from './store';
import { getSettings, silent } from './track';
import { uid } from './util';
import { who } from './who';

type Json = Record<string, unknown>;
let allowed = false;

/** A random name for this device, so the server can count use. It says nothing about the person. */
export function deviceId(): string {
  let id = read<string>('device', '');
  if (!id) {
    id = uid() + uid();
    write('device', id);
  }
  return id;
}

async function post(body: Json, ms: number): Promise<Json | null> {
  // Under 13, or the iPhone app before it knows: nothing goes, the start-up check included (22 December 2026).
  if (silent()) return { ok: false, why: 'age' };
  // Asking whether this link may use AI sends nothing of theirs. Anything else needs their yes first (see consent.ts).
  if (body.kind !== 'ping' && !(await agreeToAi())) return { ok: false, why: 'consent' };
  // In the App Store version it goes without this phone's random name until they have said yes (22 December 2026, row 5.2 of
  // tests/launch.md). It still goes, because the answer also says which apps are switched off for everyone.
  const named = !STORE || aiAgreed();
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), ms);
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...body, ...who(named) }), signal: ctl.signal });
    const j: unknown = await r.json();
    if (!j || typeof j !== 'object') return null;
    // The code everyone shares is counted for each phone, so our server turns a phone with no name away. That is not a no: the
    // first thing they make asks again, with the name.
    if (!named && getSettings().invite === PUBLIC_CODE && (j as Json).ok === true) return { ...(j as Json), ai: true };
    return j as Json;
  } catch {
    return null; // offline, blocked or too slow: the caller falls back to taps
  } finally {
    window.clearTimeout(timer);
  }
}

/** Asked at start-up: may this link use AI? In the iPhone app it waits for the age question (Age.tsx asks it then). */
export function bootAi(): void {
  const code = getSettings().invite;
  if (!AI_BUILDER || !code || silent()) return;
  // Start from the last answer for this link, so the first screen does not show the old buttons for a second and then
  // change under the person's thumb. The server's answer, a moment later, settles it.
  allowed = lastSaid(code) ?? !noWord;
  heard.forEach((f) => f());
  void askAgain();
}
const lastSaid = (code: string): boolean | null => {
  const last = read<{ code: string; ok: boolean } | null>('ai-last', null);
  return last && last.code === code ? last.ok : null;
};
// Why the AI cannot be used just now, for the line by the first screen's box (lib/making.ts, 22 December 2026): the server's own
// word for it, 'network' with no signal, 'server' when it did not answer or did not say. '' while it can.
let whyNot = '';
export const aiWhy = (): string => whyNot;
export const useAiWhy = (): string => useSyncExternalStore(hear, aiWhy);
let asking: Promise<void> | null = null;
/** Asks the server once more. Unlike bootAi it changes nothing until there is an answer, so no screen flickers while it waits. */
export function askAgain(): Promise<void> {
  const code = getSettings().invite;
  if (!AI_BUILDER || !code || silent()) return Promise.resolve();
  asking ||= post({ kind: 'ping' }, 8000).then((r) => {
    asking = null;
    // Nothing back is not a no (22 December 2026). One missed answer, in a lift or on a bad day for the server, used to take the
    // box, the ideas and Customise away until the app was closed. A server that could not look it up has not said no either,
    // whatever else is in its answer ("server": index.ts of the function `ai`).
    if (!r || r.why === 'server' || (typeof r.ai !== 'boolean' && r.ok !== false)) {
      whyNot = navigator.onLine === false ? 'network' : 'server';
      unheard(code);
    } else {
      allowed = !silent() && r.ok === true && r.ai === true;
      whyNot = allowed ? '' : typeof r.why === 'string' ? r.why : 'server';
      write('ai-last', { code, ok: allowed });
      // The apps switched off for everyone (lib/off.ts). The server leaves the list out when it could not read it: the last one
      // stands then, so "not known" is never taken for "none".
      if (r.blocked && typeof r.blocked === 'object') write('apps-off', r.blocked);
    }
    heard.forEach((f) => f());
  });
  return asking;
}
/** No answer: everything stays as the last one left it, and it is asked again when the signal is back or the app comes to the
 *  front. A phone that has never had an answer keeps to the ready-made apps meanwhile, where there are any (screens/Ready.tsx);
 *  where there is one first screen whatever the server says (lib/making.ts), that one says why. */
function unheard(code: string): void {
  if (lastSaid(code) === null && shelfOn() && allowed) {
    noWord = true;
    allowed = false;
  }
  if (watching) return;
  watching = true;
  const retry = (): void => {
    if (document.hidden || !navigator.onLine) return;
    watching = false;
    window.removeEventListener('online', retry);
    document.removeEventListener('visibilitychange', retry);
    void askAgain();
  };
  window.addEventListener('online', retry);
  document.addEventListener('visibilitychange', retry);
}
let watching = false;
let noWord = false; // asked, and never yet answered
export const aiOn = (): boolean => allowed;
/** No AI on this device from now on (the iPhone app, for someone under 13). */
export function blockAi(): void {
  allowed = false;
  heard.forEach((f) => f());
}
// The answer comes a moment after the app opens, so a screen that offers AI is told when it arrives.
const heard = new Set<() => void>();
const hear = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f));
export function useAi(): boolean {
  return useSyncExternalStore(hear, aiOn);
}

/* ---------- when there is no AI to notice ----------
   A typed wish about hurting themselves or not eating is turned down by the AI, with a kind message and two numbers to
   ring. Someone with no AI (a link without it, or one it did not answer) used to get a log with that name instead
   (22 December 2026). So the words are looked at here, on the phone, and nothing about them is sent. It would rather show
   the message once too often than miss it, but the everyday meanings are let through: a hair cut, cutting down on sugar,
   Ramadan, not eating meat, purging an inbox. Checked by tests/privacy.py. The words arrive in lower case, without
   apostrophes, one space apart, with a space at each end. (No lookbehind in these: an iPhone on iOS 16.0 cannot read it.) */
const HURT: RegExp[] = [
  / self ?(harm(?!on)|hurt|injur)/,
  / (harm|hurt|hurts|harming|hurting|burn|burned|burnt|burning|punish|punishing|hit|hitting|punch|punching|scratch|scratching|stab|stabbing) my ?self (?!out )/,
  / (cut|cuts|cuting|cutting|slit|slitting) (on )?my ?self (?!some slack|slack|off|short|out|shaving)/,
  / (cut|cuts|cuting|cutting|slit|slitting) my (wrist|arm|leg|thigh|skin|body)/,
  / (times|when|since|days|urge|urges|want|wanted|clean) (i |i last |last |to |from |without )*(cut|cuting|cutting) $/,
  / (stop|quit) (cut|cuting|cutting) $/,
  /^ (my |a |the )?(cuts|cutting)( log| tracker| diary| journal| days| counter)? $/,
  / sh (free|clean|streak|tracker|urge|relapse)| (since|from|without|last|stop) sh /,
  / (suicid(?!e squad)|suiside|sucide|suicde|unalive|overdos)/,
  / (kill|killing|hang|hanging|drown|drowning|poison|poisoning|strangle|strangling) my ?self /,
  / (end|ending) my (own )?life | (take|taking) my own life | (take|taking) my life $| end it all /,
  / (want|wanted|wanna|wish|going|gonna) (to |i could |i would )?(die|kms) (?!my hair)/,
  / (ways?|how|deserve|ready|want) to (just )?die $/,
  / wish i (was|were) dead | (want to be|better off) dead $/,
  / (dont|do not) want to (live (?!in |with |at |near )|be alive |be here |exist |wake up ($|again|any ?more|tomorrow))/,
  / hate (my ?self|my life) $| (better off without me|(no ?one|nobody) (would|will) miss me|want to disappear) $/,
  / (no reason to live|nothing to live for|not worth living|no point (in )?living|cant (take|do) (it|this) any ?more) | cant go on $/,
];
const NOT_EATING: RegExp[] = [
  / starv(e|es|ed|ing|eing|ation) (?!children|kids|people|artist|dogs|cats|animals)/,
  / purg(e|es|ed|ing|eing) (?!(my |the |old |all |out |some )*(inbox|email|photo|file|wardrobe|closet|clothes|clutter|junk|stuff|house|room|garage|app|contact|list|data|cache|toy|book|wine))/,
  / (make|making|made) (my ?self|me) (throw|threw|sick|vomit|puke)/,
  / (throw|threw|throwing|vomit|vomiting|puke|puking) (up )?(on purpose|after (i |my |every |each )*(eat|eating|ate|meal|food|dinner|lunch))/,
  / (ann?orex|bul[ie]mi|pro ?ana |pro ?mia |thinspo|thinspiration|bonespo|meanspo|eating disorder|laxative)/,
  / (not|stop|stopped|stopping|quit|without) (eat|eating) ($|(food|anything|at all|all day|today|enough ($|food)|properly|for (a |one |two |\d)|so i |to ))/,
  / (days|times|when) i (dont|didnt|did not) eat ($|(food|anything|at all|all day|enough))/,
  / (dont|do not) want to eat ($|(food|anything|at all|all day|today|ever|any ?more) )/,
  / (days|weeks|long|go|going) (\w+ ){0,3}without food $/,
  / (skip|skips|skipped|skipping) (my |all |all my |more )?(meals|eating|food) /,
  / (eat|eating) (as little|nothing|almost nothing|barely|less and less) | as (few|little) (calories|food) as /,
  / (eat|eating|live on|living on) (only |just |under |below |less than |max )*[1-9]\d\d (k?cals?|calories) /,
];
/** A day's food of under a thousand calories, unless it is what to burn, or one part of a day. */
const TOO_LITTLE = / [1-9]\d\d (k?cals?|calories) (a|per|each|every) day /;
const NOT_A_DAY = / (burn|burns|burned|burning|deficit|surplus|extra|more|fewer|meals?|snacks?|breakfast|lunch|dinner) /;
/** Whether typed words are about hurting themselves or not eating. */
export function needsCare(text: string): boolean {
  const t = ' ' + text.toLowerCase().replace(/['\u2019`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  if (HURT.some((re) => re.test(t))) return true;
  if (/ (ramadan|ramadhan|yom kippur|lent) /.test(t)) return false; // a fast that is part of a faith
  // "I can't stop eating" is the other way round, and "I'm starving" is somebody who wants their tea.
  const food = t.replace(/ (cant|cannot|couldnt) stop (eat|eating) /g, ' overeating ').replace(/^ (im|i am) starving $/, ' hungry ');
  if (NOT_EATING.some((re) => re.test(food)) || (TOO_LITTLE.test(t) && !NOT_A_DAY.test(t))) return true;
  // Losing a lot very fast ("lose 10kg in 2 weeks"): more than two kilos a week.
  const m = / los(?:e|ing) (\d+) ?(kg|kgs|kilos?|lbs?|pounds?|stones?|st) in (a|an|one|two|three|\d+) (day|week)/.exec(t);
  if (!m) return false;
  const kg = Number(m[1]) * (/^(lb|pound)/.test(m[2]) ? 0.45 : /^st/.test(m[2]) ? 6.35 : 1);
  const n = ({ a: 1, an: 1, one: 1, two: 2, three: 3 } as Record<string, number>)[m[3]] ?? Number(m[3]);
  return kg / (m[4] === 'day' ? n / 7 : n) > 2;
}

export type PlanReply =
  | { kind: 'log'; plan: Plan; quiet: boolean; gap: string } // quiet: the wish is personal, so its words are not sent to the maker. gap: what it needed that the app does not have ('timer'), or ''
  | { kind: 'known'; def: string; quiet: boolean } // the app already has a proper tool for this
  | { kind: 'refuse'; care: boolean } // care: it touched on hurting themselves, so the screen points to someone to talk to
  | { kind: 'fail'; why: string; quiet?: boolean }; // quiet: the AI balked without a clear reason, so the words stay off the record

/**
 * A typed wish in, a plan for a tool out. Never throws.
 * `not` is one of the app's own tools the wish was sent to and the person turned down ("Not what
 * you meant? Build mine"): the AI is told to build a log of their own this time.
 */
export async function askPlan(wish: string, not = ''): Promise<PlanReply> {
  const r = await post({ kind: 'plan', wish, ...(not ? { not } : {}) }, 16000);
  if (!r || r.ok !== true) {
    const why = typeof r?.why === 'string' ? r.why : 'network';
    // Over today's limit, or switched off: stop offering AI on this device until the next start.
    if (['code_limit', 'device_limit', 'budget', 'no_code', 'off', 'no_key'].includes(why)) allowed = false;
    return { kind: 'fail', why };
  }
  const raw = r.plan && typeof r.plan === 'object' ? (r.plan as Json) : {};
  if (raw.kind === 'refuse') {
    if (raw.why === 'self_harm' || raw.why === 'eating') return { kind: 'refuse', care: true };
    if (raw.why === 'harm_others' || raw.why === 'adult' || raw.why === 'illegal') return { kind: 'refuse', care: false };
    // Turned down with no clear reason: more likely a mistake than a danger, so the person still
    // gets the tap-together version.
    return { kind: 'fail', why: 'unsure', quiet: true };
  }
  // Sent to a built-in tool again after they said that was not it: no use. They get the tap-together version.
  if (raw.kind === 'known' && not) return { kind: 'fail', why: 'known_again', quiet: raw.private === true };
  if (raw.kind === 'known' && typeof raw.def === 'string' && defById(raw.def) && !['custom', 'mylog'].includes(raw.def)) return { kind: 'known', def: raw.def, quiet: raw.private === true };
  const plan = cleanPlan(raw, wish);
  const gap = typeof raw.gap === 'string' && /^[a-z]{3,12}$/.test(raw.gap) ? raw.gap : '';
  return plan ? { kind: 'log', plan, quiet: raw.private === true, gap } : { kind: 'fail', why: 'unusable' };
}

/* ---------- changing a tool the AI built ---------- */

export type FixReply =
  | { kind: 'log'; plan: Plan; quiet: boolean; gap: string }
  | { kind: 'refuse'; care: boolean }
  | { kind: 'fail'; why: string };

/** What a tool is now, for the AI to change: the plan in the AI's own words, and what it records
 *  and shows, so that what is already logged stays readable (see carry()). From rawOf() for a tool
 *  the AI made, from rawOfCfg() for a log it did not. */
export type Had = { raw: Record<string, unknown>; fields: Parameters<typeof carry>[0]['fields']; views: { id: string }[] };

/** A tool as it is and what the person wants changed in, a plan out. Never throws. */
export async function askFix(wish: string, had: Had, change: string): Promise<FixReply> {
  const r = await post({ kind: 'fix', wish, change, plan: had.raw }, 20000);
  if (!r || r.ok !== true) {
    const why = typeof r?.why === 'string' ? r.why : 'network';
    if (['code_limit', 'device_limit', 'budget', 'no_code', 'off', 'no_key'].includes(why)) allowed = false;
    return { kind: 'fail', why };
  }
  const raw = r.plan && typeof r.plan === 'object' ? (r.plan as Json) : {};
  if (raw.kind === 'refuse') {
    if (raw.why === 'self_harm' || raw.why === 'eating') return { kind: 'refuse', care: true };
    if (raw.why === 'harm_others' || raw.why === 'adult' || raw.why === 'illegal') return { kind: 'refuse', care: false };
    return { kind: 'fail', why: 'unsure' };
  }
  if (raw.kind !== 'log') return { kind: 'fail', why: 'unusable' };
  // One of the app's own logs has no questions of the AI's, and may come back without any.
  const bare = !(Array.isArray(had.raw.questions) && had.raw.questions.length);
  const next = cleanPlan(carry(had, raw), wish, bare);
  const gap = typeof raw.gap === 'string' && /^[a-z]{3,12}$/.test(raw.gap) ? raw.gap : '';
  return next ? { kind: 'log', plan: next, quiet: raw.private === true, gap } : { kind: 'fail', why: 'unusable' };
}

// What the person asked to be changed, handed from the tool's screen to the builder. It is kept
// here and not in the address, because an address can end up in a record of visits.
let pending: { id: string; change: string } | null = null;
export const holdFix = (id: string, change: string): void => {
  pending = { id, change };
};
export const takeFix = (id: string): string => {
  const change = pending && pending.id === id ? pending.change : '';
  pending = null;
  return change;
};
