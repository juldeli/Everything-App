// Talking to the app's one server function (supabase/functions/ai), which holds the Claude key.
//
// A device only gets AI if the server says its link code may use it, so until that answer
// arrives the app behaves exactly as if there were no AI. Whatever comes back is cleaned by
// cleanPlan() before anything is built from it.
import { useSyncExternalStore } from 'react';
import { AI_BUILDER, AI_URL } from '../config';
import { defById } from '../recipe/catalog';
import { carry, cleanPlan } from '../recipe/plan';
import type { Plan } from '../recipe/types';
import { agreeToAi } from './consent';
import { read, write } from './store';
import { getSettings } from './track';
import { uid } from './util';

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
  // Asking whether this link may use AI sends nothing of theirs. Anything else needs their yes first (see consent.ts).
  if (body.kind !== 'ping' && !(await agreeToAi())) return { ok: false, why: 'consent' };
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), ms);
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...body, code: getSettings().invite, device: deviceId() }), signal: ctl.signal });
    const j: unknown = await r.json();
    return j && typeof j === 'object' ? (j as Json) : null;
  } catch {
    return null; // offline, blocked or too slow: the caller falls back to taps
  } finally {
    window.clearTimeout(timer);
  }
}

/** Asked once at start-up: may this link use AI? */
export function bootAi(): void {
  const code = getSettings().invite;
  if (!AI_BUILDER || !code || getSettings().age === 'u13') return; // the iPhone app: no AI under 13
  // Start from the last answer for this link, so the first screen does not show the old buttons for a second and then
  // change under the person's thumb. The server's answer, a moment later, settles it.
  const last = read<{ code: string; ok: boolean } | null>('ai-last', null);
  allowed = last && last.code === code ? last.ok : true;
  void post({ kind: 'ping' }, 8000).then((r) => {
    allowed = getSettings().age !== 'u13' && !!r && r.ok === true && r.ai === true;
    if (r) write('ai-last', { code, ok: allowed });
    heard.forEach((f) => f());
  });
}
export const aiOn = (): boolean => allowed;
/** No AI on this device from now on (the iPhone app, for someone under 13). */
export function blockAi(): void {
  allowed = false;
  heard.forEach((f) => f());
}
// The answer comes a moment after the app opens, so a screen that offers AI is told when it arrives.
const heard = new Set<() => void>();
export function useAi(): boolean {
  return useSyncExternalStore(
    (f) => (heard.add(f), () => void heard.delete(f)),
    aiOn,
  );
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
