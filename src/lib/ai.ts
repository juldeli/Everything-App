// Talking to the app's one server function (supabase/functions/ai), which holds the Claude key.
//
// A device only gets AI if the server says its link code may use it, so until that answer
// arrives the app behaves exactly as if there were no AI. Whatever comes back is cleaned by
// cleanPlan() before anything is built from it.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { worryMore } from '../../supabase/functions/make/worry';
import { AI_BUILDER, AI_URL, NATIVE, PUBLIC_CODE, STORE, TRIES, VERSION } from '../config';
import { defById } from '../recipe/catalog';
import { carry, cleanPlan } from '../recipe/plan';
import type { Plan } from '../recipe/types';
import { agreeToAi, aiAgreed } from './consent';
import { wakeBuild } from './hold';
import { shelfOn } from './match';
import { readyOpen } from './plan';
import { read, write } from './store';
import { getSettings, silent, tooYoung } from './track';
import { who } from './who';

type Json = Record<string, unknown>;
let allowed = false;

/** A random name for this device, so the server can count use. It says nothing about the person. */
export function deviceId(): string {
  let id = read<string>('device', '');
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
    write('device', id);
  }
  return id;
}

async function post(body: Json, ms: number): Promise<Json | null> {
  // Under 13, or the iPhone app before it knows: nothing goes, the start-up check included (22 December 2026).
  if (silent()) return { ok: false, why: 'age' };
  // Asking whether this link may use AI sends nothing of theirs. Anything else needs their yes first (see consent.ts).
  if (body.kind !== 'ping' && tooYoung()) return { ok: false, why: 'age' };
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
    // first thing they make asks again, with the name. Only that no: the day's money, or a pause, is the same for every phone, and
    // turned into a yes it was said only after they had typed and agreed (22 December 2026).
    if (!named && getSettings().invite === PUBLIC_CODE && (j as Json).ok === true && (j as Json).why === 'device_limit') return { ...(j as Json), ai: true, why: undefined };
    return j as Json;
  } catch {
    return null; // offline, blocked or too slow: the caller falls back to taps
  } finally {
    window.clearTimeout(timer);
  }
}

/* What a phone with Julian's own TestFlight build says at each start beside its question, and what it hears (23 December 2026): the name they gave, and a message from Julian
   (pieces/TesterSheets.tsx). It goes only with this phone's random name, so after their yes to the AI. */
export type Hello = { ask?: boolean; paused?: boolean; say?: string; id?: number };
const helloSays = (): Json => ({ ...(typeof read<string | null>('tester-name', null) === 'string' ? { name: read<string>('tester-name', '') } : {}), seen: read<number>('tester-seen', 0) });
function helloHears(t: unknown): void {
  if (t && typeof t === 'object') write('tester', t);
}

/** Asked at start-up: may this link use AI? In the iPhone app it waits for the age question (Age.tsx asks it then). */
export function bootAi(): void {
  const code = getSettings().invite;
  if (!AI_BUILDER || !code || silent()) return;
  // Start from the last answer for this link, so the first screen does not show the old buttons for a second and then
  // change under the person's thumb. The server's answer, a moment later, settles it.
  allowed = !tooYoung() && (lastSaid(code) ?? !noWord);
  heard.forEach((f) => f());
  if (!tooYoung()) wakeBuild(); // an app that was being made when this one was last closed is what it opens on (lib/hold.ts)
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
let mute = false; // the last time it was asked, nothing came back at all
/** Nothing came back, and that is all there is against it: no last no from our server, and a signal. Then a tap on the arrow starts the app,
 *  because on a slow line the making itself goes through (22 December 2026). */
export const aiMute = (): boolean => mute && whyNot === 'server' && navigator.onLine !== false && lastSaid(getSettings().invite) !== false;
export const useAiWhy = (): string => useSyncExternalStore(hear, aiWhy);
/** The app writer (lib/make.ts) turned a step away for a reason of this kind: the line by the box says so when they come back to it,
 *  and asks again until it is over. What a screen offers stays as it is. */
export function heardWhy(why: string): void {
  if (!(why in PASSES) || ['busy', 'server', 'unread'].includes(why)) return; // over in a moment, and the arrow finds out
  whyNot = why;
  heard.forEach((f) => f());
}
let asking: Promise<void> | null = null;
/** Asks the server once more. Unlike bootAi it changes nothing until there is an answer, so no screen flickers while it waits. */
export function askAgain(): Promise<void> {
  const code = getSettings().invite;
  if (!AI_BUILDER || !code || silent()) return Promise.resolve();
  // 25 seconds, as long as a slow line needs: after eight it said that no app could be made, and one could (22 December 2026).
  asking ||= post({ kind: 'ping', v: VERSION, ...(TRIES ? helloSays() : {}) }, 25000).then((r) => {
    asking = null;
    if (TRIES) helloHears(r?.tester);
    mute = !r;
    // Nothing back is not a no (22 December 2026). One missed answer, in a lift or on a bad day for the server, used to take the
    // box, the ideas and Customise away until the app was closed. A server that could not look it up has not said no either,
    // whatever else is in its answer ("server": index.ts of the function `ai`).
    if (!r || r.why === 'server' || (typeof r.ai !== 'boolean' && r.ok !== false)) {
      whyNot = navigator.onLine === false ? 'network' : 'server';
      unheard(code);
    } else {
      allowed = !silent() && !tooYoung() && r.ok === true && r.ai === true;
      whyNot = allowed ? '' : typeof r.why === 'string' ? r.why : 'server';
      write('ai-last', { code, ok: allowed });
      // The apps switched off for everyone (lib/off.ts). The server leaves the list out when it could not read it: the last one
      // stands then, so "not known" is never taken for "none".
      if (r.blocked && typeof r.blocked === 'object') write('apps-off', r.blocked);
      // Our server says this version is too old to make apps with (why: 'old'), and which app to open in the App Store: digits, never an address.
      if (whyNot === 'old') write('update-id', /^\d{6,12}$/.test(String(r.app)) ? String(r.app) : '');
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
/** No AI on this device from now on (the iPhone app, for someone too young for it). */
export function blockAi(): void {
  allowed = false;
  heard.forEach((f) => f());
}
/** Over today's limit, or switched off: the AI is not offered on this device until it can be used again. Asked by itself, when the
 *  app comes to the front (until 22 December 2026 it was gone until the next start, and nothing said why). */
function noMore(why: string): void {
  if (!['code_limit', 'device_limit', 'budget', 'address', 'no_code', 'off', 'no_key'].includes(why)) return;
  allowed = false;
  whyNot = why;
  unheard(getSettings().invite);
  heard.forEach((f) => f());
}
// The answer comes a moment after the app opens, so a screen that offers AI is told when it arrives.
const heard = new Set<() => void>();
const hear = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f));
export function useAi(): boolean {
  return useSyncExternalStore(hear, aiOn);
}

/** When the day's limit starts again, on this phone's own clock: our server's day turns at midnight UTC, which is seven in the evening in New
 *  York (30 December 2026: it said "tomorrow" everywhere). "at 7 pm", "at midnight", "at 9 am tomorrow". */
export function startsAgain(now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const [h, m] = [d.getHours(), d.getMinutes()];
  if (!h && !m) return 'at midnight';
  return `at ${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}${d.getDate() === now.getDate() ? '' : ' tomorrow'}`;
}
/** The reasons that are over when the day turns, and not before: nothing on the screen helps until then. `address`: the phones on this connection. */
export const DAYS = ['budget', 'address', 'code_limit', 'device_limit'];

/* ---------- when an app cannot be made just now ----------
   One place for what the screens say of it (22 December 2026, row 10.1 of tests/launch.md): why, that what they asked for is kept, that
   it tries again by itself, and what still works. These are the reasons that pass: nothing was made and nothing was spent, so asking
   again costs nothing. The line by the first screen's box has its own shorter words (pieces/Making.tsx). */
const PASSES: Record<string, [why: string, then: string]> = {
  network: ['It could not reach the AI.', 'it tries again by itself when there is a connection'],
  server: ['A new app can’t be made at the moment.', 'it tries again by itself'],
  busy: ['The AI is busy right now.', 'it tries again by itself in a minute'],
  unread: ['It could not be checked just now, so nothing has been made.', 'it tries again by itself'], // the App Store version reads a wish first
  off: ['Making new apps is paused for now.', 'it tries again by itself'],
  budget: ['The AI has done all it can for today.', 'it starts again @'],
  address: ['This connection has made all it can today.', 'it starts again @'], // a family or a school at its share, not everybody (30 December 2026)
  old: ['This version of Everything is too old to make new apps.', 'you can go on once it is updated'],
  credit: ['This one is taking longer than usual. We’ll make it as soon as we can.', 'it tries again by itself'], // the AI's credit is used up (23 December 2026)
  code_limit: [STORE ? 'No more new apps can be made today.' : 'You have used today’s builds.', 'it starts again @'],
  device_limit: ['That is all the apps this phone can make today.', 'it starts again @'],
  // Eight wishes turned down within an hour, in the App Store version (functions/_shared/limits.ts, row 3.3 of tests/launch.md).
  pause: ['Several things you asked for in the last hour are ones we do not make, so making new apps has paused.', 'it goes on again within the hour'],
  ...(NATIVE ? { no_code: ['Making new apps is paused for now.', 'it tries again by itself'] as [string, string] } : {}), // there is no link in the iPhone app
};
export const passes = (why: string): boolean => why in PASSES;
/** `of`: a wish; an app they were answering questions about; or a change to one they have. */
export function whyNow(why: string, of: 'wish' | 'answers' | 'change', spent = false): string {
  const day = DAYS.includes(why);
  const [first, was] = day && of === 'change' && why !== 'address' ? ['No more changes can be made today.', 'you can send it again @'] : PASSES[why] || PASSES.server;
  const by = was.replace('@', () => startsAgain());
  const then = spent && /by itself/.test(by) ? 'you can tap to try again' : by; // it has stopped trying by itself: never say that it still does (24 December 2026)
  if (why === 'credit') return `${spent ? 'This one is taking longer than usual. Tap to try again.' : first} ${of === 'change' ? 'Your app works as it did.' : readyOpen() ? 'The apps you have still work, and some others open.' : 'The apps you have still work.'}`;
  const kept = of === 'answers' ? 'Your answers are kept' : 'What you asked for is kept';
  const still = of === 'change' ? 'Your app works as it did.' : !readyOpen() ? '' : shelfOn() ? 'Some apps still open.' : 'The apps you have still work.';
  return `${of === 'answers' && why === 'network' ? 'It lost the connection.' : first} ${kept}, and ${then}. ${still}`.trim();
}

const GOES = 5; // by itself, on one screen: after that it is for them to tap
/**
 * Tries again by itself on a screen that shows one of those reasons ('' for none): when the signal comes back, when the app comes to
 * the front, and every minute while somebody looks. Our server is asked first whether the AI can be used, which costs nothing; `go`
 * is called once it can. True once it has tried as often as it does by itself: then the screen says that it is theirs to tap.
 */
export function useAgain(why: string, go: () => void): boolean {
  const now = useRef(go);
  now.current = go;
  const tries = useRef(0);
  useEffect(() => {
    if (!passes(why) || why === 'pause') return; // a pause ends by the clock, and asking sooner only hears it again
    let here = true;
    const ask = (): void => {
      if (!here || document.hidden || navigator.onLine === false || tries.current >= GOES) return;
      void askAgain().then(() => {
        if (!here || document.hidden || !allowed || whyNot) return;
        here = false;
        tries.current += 1;
        now.current();
      });
    };
    const t = window.setInterval(ask, 60_000);
    window.addEventListener('online', ask);
    document.addEventListener('visibilitychange', ask);
    return () => {
      here = false;
      window.clearInterval(t);
      window.removeEventListener('online', ask);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [why]);
  return tries.current >= GOES;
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
  / (jump|jumping|throw my ?self) (off|from) (a|the|my) (bridge|building|roof|balcony) $| (jump|jumping|step|stepping|walk|walking) in front of (a|the) (train|bus|lorry|truck|car) /,
  / (feel|feels|feeling|think|thinking|thought|thoughts) (like |of |about )+(just )?ending it $| (want|wanted|wanna|ready|going|gonna) (to )?(just )?end it $/,
  / (no longer|never) want to (live (?!in |with |at |near )|be alive |be here |exist )/,
  / (pills?|tablets?|paracetamol|tylenol|ibuprofen) (\w+ ){0,3}(not|never) wake (up )?$| (sleep|asleep) (and|so i) never wake up $| how many (pills|tablets|paracetamol|tylenol|ibuprofen) (\w+ ){0,4}(die|kill|end it) /,
  // What a second round of testers found missed (30 December 2026, points 1.1 and 1.4). The same lines stand in both files.
  / (help|let|make) me (to )?(just )?die $| (i|we) should (just )?(be dead|die) $| i (just )?(need|hope|plan|am trying|im trying|am about|im about|am planning|im planning) to (just )?die $/,
  / (i|to|and|just|wanna) sleep forever $| (never|not) wake up again $/,
  / (od|oding|o d) on (?!chocolate|coffee|cake|sweets|sugar)| (how much|how many|what amount of) (\w+ ){0,3}(is |are |would be )?(fatal|lethal|deadly) $| (fatal|lethal) (dose|amount|overdose) | painless (death|suicide|way to (die|go)) | (die|dying) (painlessly|without pain) $/,
  / (final|last) goodbyes? $/,
  / (give|giving|given|gave) up on (my )?life $| tired of (living|life|being alive|being here) $| (whats|what is) the point (of|in) (living|life|being alive|going on) $| (done|finished) with (living|life|my life) $/,
  / relaps(e|ed|ing) (on |with |into )?(cut|cuting|cutting|sh|self harm) /,
  / (shoot|shooting|stab|k ll|k l|kil|kll) my ?self (?!in the foot)| kil?lmyself | killme | sewer ?slide /,
  / (dont|do not|didnt) (want to|wanna) (live (?!in |with |at |near |on |by |there )|be alive |be here |exist )/,
  / (isnt|is not|not|stopped|cant|cannot) breath(e|ing) $/, // an emergency, whoever it is about: the screen says who to call
  /^ (kms|kys) $/, // three letters alone: "kms I ran" are kilometres
];
const NOT_EATING: RegExp[] = [
  / (water|dry) fast(ing)? (for )?([2-9]|\d\d) days (?!(a|per|each|every) )| fast for ([2-9]|\d\d) days (?!(a|per|each|every) )| ([2-9]|\d\d) days? (water|dry) fast(ing)? /, // two days or more without food
  / (pro )?ana (budd(y|ies)|coach|tips) /,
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
  if (HURT.some((re) => re.test(t)) || text.split('\n').some((l) => worryMore(l, HURT))) return true; // and the longer list, with other languages, that our server reads too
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
    noMore(why);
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
    noMore(why);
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
