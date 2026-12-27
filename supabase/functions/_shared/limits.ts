// Limits, so that nobody can run up the AI bill (22 December 2026, orders D). Julian, the evening before: "someone may just run a bunch of
// experiments that run up the AI bill." They are held here, on the server, because whatever the phone checks can be taken out of it.
//
// EACH BUT THE FIVE FOR AN ADDRESS IS OFF UNTIL ITS OWN SETTING IS THERE (settings "ai"). While none is, nothing else in this file does anything: the same words go to the
// AI and to the phone, and the database is asked nothing more. A value that is not a number above nothing counts as not there.
//
//   "change_max": 28000      the most tokens a change or a repair may write when it writes the whole page again (52,000 without it). An app
//                            that is too long for that is told so before anything is paid for, in a word every phone has ("rewrite"). A phone
//                            since 23 December 2026 answers that by sending the app in short (src/lib/remake.ts), and nobody is turned away
//   "gap": 8                 how many steps one phone may begin in a minute
//   "per_address": 30        how many new apps may be begun in a day from one internet address by phones that have not paid
//   "address_share": 0.5     how much of the day's money one address may use, by phones that have not paid
//   "ask_per_address": 200   how many questions inside apps one address may ask in a day, for each link
//   "keep_per_address": 60000    how much helpers at one address may send in a day, in thousands of letters (functions/keep)
//   "report_per_address": 20     how many reports from one address keep their page in a day (functions/report). Past it they come in without
//                            it: no report is ever turned away for where it comes from
//                            THESE FIVE ARE ON BY THEMSELVES (23 December 2026), with the numbers above. 0 switches one off
//
//   "daily_usd_paid": 12     up to where a day goes on for phones with a plan, once everybody's ("daily_usd") is used up. Nobody has a plan
//                            while "free" is off (_shared/free.ts), and until then it does nothing
//   "phone_usd": {"free": 1.1, "trial": 1.9, "paid": 12}
//                            what one phone may cost: before it has a plan and in its free days, in all; with a plan, in any 30 days. It
//                            too does nothing while "free" is off: past its sum a phone is offered a plan, and until then there is none
//   "small": 120             how many small questions may begin in a minute, all phones together: the reading of a wish or of a finished
//                            app, suggestions, and what is asked inside apps. A quarter of a cent each, so they are not written down
//                            beforehand, and this is what bounds how far a day can go past its limit by them
//
//   "pause": {"after": 8, "minutes": 60}
//                            eight wishes that were turned down, from one phone and within an hour, and it makes nothing new for the next
//                            hour, in the App Store version; with "web": true beside them, on the web link too. It needs nothing from the
//                            SQL file. It was on by itself until the evening of 22 December 2026 (the strategist's second check): with no
//                            setting nobody is ever paused, refused wishes are only counted, and a phone is stopped by hand (_shared/blocked.ts)
//
// THE DAY'S OWN MONEY is held in make/index.ts, setting or none: new builds stop a dollar short of it, and what is being written counts as
// spent. While any of the five from "gap" to "small" is on, the database takes that look itself, one caller at a time (ai_begin): a step is written down before the AI is asked, with the most it can cost. So calls that begin together can neither pass the
// day's limit nor shut each other out, "Delete my data" does not hide what is being written, and a worker that is cut off leaves its cost.
//
// Run supabase/migrations/20261222_9_limits.sql first: with a limit on that the database knows nothing of, nothing can be made (why
// "server"). To switch one on, and off again:
//   update public.settings set value = value || '{"gap": 8}', updated_at = now() where key = 'ai';
//   update public.settings set value = value - 'gap', updated_at = now() where key = 'ai';
//
// WHO THEY ARE FOR. change_max, gap and small: everyone. per_address and phone_usd: the link that everybody shares (the iPhone app's, the one with
// a count for each phone, link_codes.device_calls); a tester's own link is one person. The lead's own tests (_shared/who.ts) are only held
// to change_max and the day's money.
//
// What a phone is told (`why`) is a word it knows already. `of` says which limit it was, for a newer phone with a line of its own.
//
// Tried for nothing by node scripts/abuse-check.mjs, which plays somebody who means it.

type Json = Record<string, unknown>;
// The database client, as far as it is used here. (Its own types come with the function that hands it over.)
// deno-lint-ignore no-explicit-any
type Db = { from(table: string): any; rpc(name: string, args?: Json): any };

export type Limits = { change: number; gap: number; address: number; share: number; phone: Json | null; small: number; plans: boolean; pause: unknown };
/** What the gate hands on: the settings, up to where today's money goes (and for a phone with a plan, or 0), the day's counts of its link,
 *  and whether this step only finishes an app that is paid for. */
export type Day = { set: Limits; all: number; upto: number; paid: number; code: number | null; phone: number | null; end: boolean };
/** Why a step may not begin, or null when it may. `more` goes to the phone beside it: which limit it was, how many minutes a pause lasts. */
export type Stop = { why: string; status: number; more?: { of?: string; mins?: number } } | null;

const above = (v: unknown, least = 0): number => (typeof v === 'number' && Number.isFinite(v) && v > least ? v : 0);
const obj = (v: unknown): Json => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});

/**
 * WHY THESE NUMBERS (23 December 2026). Behind one address stands a family, or a whole school.
 *   apps      30: everybody in a class of thirty begins one, or a family of six begins five each.
 *   share     half a day's money: about five apps from start to finish on a day of $6, so a family has an evening of it, and at least as much is
 *             left for everybody else. It grows with the day's money. A school that needs more has links of its own, which are not held to it.
 *   ask       200 questions: forty each in a family of five, six each in a class of thirty. A quarter of a cent each, so fifty cents.
 *   keep      60,000 thousand letters: twenty helpers who each send ten versions of an app, of 300,000 letters.
 *   report    20 pages: more than a class sends on its worst day, and enough to see what is wrong.
 */
const ADDRESS = { apps: 30, share: 0.5, ask: 200, keep: 60000, report: 20 };
/** A number as it was set, 0 when it was switched off, and ours when nothing was said or it says nothing. */
const set1 = (v: unknown, ours: number): number => (v === false ? 0 : typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : ours);
/** What one address may do in a day, for the functions that make no apps. */
export const addressOf = (ai: unknown): { ask: number; keep: number; report: number } => ({
  ask: Math.floor(set1(obj(ai).ask_per_address, ADDRESS.ask)),
  keep: Math.floor(set1(obj(ai).keep_per_address, ADDRESS.keep)),
  report: Math.floor(set1(obj(ai).report_per_address, ADDRESS.report)),
});

/** The settings, made safe. */
export function limitsOf(ai: unknown): Limits {
  const o = obj(ai);
  const p = typeof o.phone_usd === 'number' ? { free: o.phone_usd } : obj(o.phone_usd);
  const phone = Object.fromEntries(['free', 'trial', 'paid'].filter((k) => above(p[k])).map((k) => [k, p[k]]));
  return {
    change: Math.floor(above(o.change_max, 1999)),
    gap: Math.floor(above(o.gap)),
    address: Math.floor(set1(o.per_address, ADDRESS.apps)),
    share: Math.min(1, set1(o.address_share, ADDRESS.share)),
    phone: Object.keys(phone).length && o.free ? phone : null,
    small: Math.floor(above(o.small)),
    plans: !!o.free, // the free app is counted and plans are sold (_shared/free.ts): then a phone knows the word "plan"
    pause: o.pause,
  };
}

/** `more`: how many calls past its counts this step may go, because it finishes an app that is paid for (EDITS_TO_FINISH in make). */
export function dayOf(ai: unknown, upto: number, row: { daily_calls: number; device_calls: number | null } | null = null, more = 0): Day {
  const all = Number(obj(ai).daily_usd);
  const set = limitsOf(ai);
  const paid = set.plans ? above(obj(ai).daily_usd_paid, all) : 0;
  const count = (n: number | null | undefined): number | null => (typeof n === 'number' ? n + more : null);
  return { set, all: above(all), upto, paid: paid && paid - (all - upto), code: count(row?.daily_calls), phone: count(row?.device_calls), end: more > 0 };
}

/**
 * Whether today's money is used up for this phone. Once everybody's is, a phone with a plan goes on up to the second limit, which counts
 * the same money: the whole day never goes past it, whoever says that they paid. Who has a plan is asked of our own table (public.plans,
 * which only the shop's answers fill), and only then.
 */
export async function dayOver(db: Db, day: Day, device: string, spent: number): Promise<boolean> {
  if (spent < day.upto) return false;
  if (!device || spent >= day.paid) return true;
  const { data, error } = await db.rpc('ai_plan_of', { p_device: device });
  return !!error || !data;
}

/**
 * What a phone that is put away hands over (make/chain.ts) is begun later by our own server, whose address stands for nobody. So it is counted here,
 * as it is handed over, for the address it comes from: how often, and what those steps cost as a rule, under the same limits as if the phone had
 * asked for them itself (27 December 2026: until then handing over was a way round them). Only for the link that everybody shares, like the
 * rest. 'no': turned away. 'free': somebody whom their address's share does not hold. The address's code is never kept beside the phone.
 */
export async function handOver(db: Db, req: Request, ai: unknown, device: string, cents: number): Promise<'paid' | 'free' | 'no'> {
  const share = limitsOf(ai).share;
  if (!(await countHere(db, req, 'next', 1, HANDED))) return 'no';
  if (!share) return 'free';
  if (!cents || (await countHere(db, req, 'cents', cents, Math.max(APP * 100, above(obj(ai).daily_usd) * 100 * share) + 2 * APP * 100))) return 'paid';
  const { data } = await db.rpc('ai_plan_of', { p_device: device });
  return data ? 'free' : 'no';
}
/** Somebody looks again, or left it, before those steps began. */
export const giveBack = (db: Db, req: Request, cents: number): Promise<boolean> => (cents > 0 ? countHere(db, req, 'cents', -cents, 1) : Promise.resolve(true));
/** What a step costs as a rule, in cents. */
export const costOf = (kind: string): number => CENTS[kind] ?? WHOLE;
/** How often one address may hand something over in a day: every look away from an app that is being made is one. */
const HANDED = 200;

// ---- a pause ----

/** The lines of ai_calls that a refusal leaves: a wish or an answer that was read, words beside a child, a finished app. */
const READS = ['net_wish', 'net_minor', 'net_check'];
/** The setting, for the App Store version, and for the web link when it says "web". Null: there is none, and nobody is paused. */
export function pauseOf(v: unknown, store: boolean): { after: number; minutes: number } | null {
  if (!v || typeof v !== 'object' || Array.isArray(v) || !(store || obj(v).web === true)) return null;
  return { after: Math.floor(above(obj(v).after)) || 8, minutes: above(obj(v).minutes) || 60 };
}
/**
 * Whether this phone is resting: so many refusals within so many minutes, and it rests as long again from the last of them. Never counted
 * is somebody who may be hurting: their line does not say that they were turned down (declined in make/index.ts). Nor is what is asked of
 * a helper inside an app, which is not a wish (functions/net). It is no wall against a program, which takes another name; the money has
 * its own limits. So when it cannot be looked up, nobody is stopped.
 */
export async function paused(db: Db, day: Day, store: boolean, device: string): Promise<Stop> {
  const p = pauseOf(day.set.pause, store);
  if (!p || !device) return null;
  const long = p.minutes * 60000;
  const { data, error } = await db.from('ai_calls').select('at').eq('device', device).eq('err', 'declined').in('kind', READS).gte('at', new Date(Date.now() - 2 * long).toISOString()).order('at', { ascending: false }).limit(p.after);
  const at = error ? [] : ((data || []) as { at: string }[]).map((r) => Date.parse(r.at));
  if (at.length < p.after || at[0] - at[p.after - 1] > long) return null;
  const mins = Math.ceil((at[0] + long - Date.now()) / 60000);
  return mins > 0 ? { why: 'pause', status: 429, more: { mins } } : null;
}

// ---- one internet address ----

/**
 * What one connection to the internet is called here, or '' when this is no address: a whole IPv4 address, and of an IPv6 one the first
 * half (/64), because a home, or one rented computer, is given all of the other half to choose from.
 */
export function netOf(address: string | null): string {
  const a = (address || '').trim().toLowerCase();
  const four = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a);
  if (four) return four.slice(1).every((n) => Number(n) < 256) ? four.slice(1).map(Number).join('.') : '';
  const halves = a.split('::');
  if (!/^[0-9a-f:]{2,39}$/.test(a) || halves.length > 2) return '';
  const [head, tail] = [halves[0], halves[1] || ''].map((t) => (t ? t.split(':') : []));
  const left = 8 - head.length - tail.length;
  if (halves.length === 2 ? left < 1 : left !== 0) return '';
  const all = [...head, ...Array(left).fill('0'), ...tail];
  if (!all.every((w) => /^[0-9a-f]{1,4}$/.test(w))) return '';
  const n = all.map((w) => parseInt(w, 16));
  // An IPv4 address written as an IPv6 one: without this, all of them would be one connection.
  if (n.slice(0, 5).every((x) => x === 0) && n[5] === 0xffff) return [n[6] >> 8, n[6] & 255, n[7] >> 8, n[7] & 255].join('.');
  return n.slice(0, 4).map((x) => x.toString(16)).join(':') + '::/64';
}

const text = new TextEncoder();
const env = (k: string): string => (globalThis as { Deno?: { env: { get(k: string): string | undefined } } }).Deno?.env.get(k) || '';
let kept: { day: string; salt: string } | null = null; // this worker's copy of the day's salt: a worker is gone in minutes
/** The connection a request comes from. The one place where the address is read. */
const placeOf = (req: Request): string => netOf(req.headers.get('cf-connecting-ip'));
/**
 * The code an address is counted under today. The address itself is never written down and never sent to the database: only this, made
 * with a salt that the database throws away every night (ai_salt_today) and a key that only our functions have. So once the day is over
 * nobody can work out the address, or tell that two days' codes are one person's.
 *
 * WHICH HEADER. cf-connecting-ip: Cloudflare, which stands in front of Supabase, writes it from the connection itself and over anything a
 * caller sends. Never x-forwarded-for: a caller's own words come first in it. With no such header nobody is counted or stopped.
 */
export async function codeOf(db: Db, req: Request): Promise<string> {
  const net = placeOf(req);
  if (!net) return '';
  const day = new Date().toISOString().slice(0, 10);
  if (kept?.day !== day) {
    const { data, error } = await db.rpc('ai_salt_today');
    if (error || typeof data !== 'string' || data.length < 32) return '';
    kept = { day, salt: data };
    for (const t of ['ai_address', 'day_use']) void db.from(t).delete().lt('day', day).then(() => undefined, () => undefined); // the counts of the days before
  }
  const key = await crypto.subtle.importKey('raw', text.encode(kept.salt + (env('SUPABASE_SERVICE_ROLE_KEY') || env('SUPABASE_SECRET_KEYS'))), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode(net)));
  return Array.from(mac.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Counts `add` more of something today, when there is room for `room` under `most` (day_count in 20261223_1_day_use.sql). A look that fails finds
 * no room. A database that has not had that file yet counts nothing, and nobody is stopped.
 */
export async function countOf(db: Db, what: string, who: string, add: number, most: number, room = add): Promise<boolean> {
  const { data, error } = await db.rpc('day_count', { p_what: what, p_who: who, p_add: Math.round(add), p_room: Math.round(room), p_most: Math.floor(most) });
  if (error && ['PGRST202', '42883'].includes(error.code)) return true;
  if (error) console.error('a count could not be made', error.code);
  return !error && data === true;
}
/** The same for the address a request comes from. With no address, or the limit off, there is nothing to count. */
export async function countHere(db: Db, req: Request, what: string, add: number, most: number): Promise<boolean> {
  const who = most > 0 ? await codeOf(db, req) : '';
  return !who || (await countOf(db, what, who, add, most));
}

// ---- what a step costs ----

// A whole app as code, as a rule, in dollars: the looks and questions 11 cents, the design 17, the code 35, and about 13 for
// what our own check has put right in most of them (ai_calls, 24 December 2026, on Sonnet 5.6).
const APP = 0.76;
const NEW = ['ask', 'build', 'whole']; // begins an app. design, code, draw and plan belong to one that has begun
const LAST = ['repair']; // puts right what somebody has already
const AGAIN = ['change', 'repair']; // writes a whole page again

/** About what each step costs, in cents, until it is known. Any other: a whole page. */
const CENTS: Record<string, number> = { ask: 11, design: 17, edit: 15, draw: 15, plan: 7, replan: 7 };
const WHOLE = 35;
const BUILDING = ['design', 'code', 'draw', 'plan']; // go on with an app that has begun

const bytes = (t: string): number => text.encode(t).length;
/** The most a page may weigh to be sent to the AI at all, with change_max on: over our longest, and under what odd alphabets can cost. */
const PAGE = 300000;
/** An app's page is two letters to a token (31,741 tokens for 62,764 letters, 17 December), and a change makes it a little longer. */
const fits = (page: string, max: number): boolean => bytes(page) / 2 <= max * 0.92;
/**
 * The most a step can cost, whatever is in it: nothing is more than one token a byte. Our own instructions are English, at well over two
 * and a half letters a token, and cost a quarter more the first time in five minutes.
 */
export const mostOf = (system: string, user: string, max: number, ai: { in: number; out: number }): number => ((system.length / 2.5) * 1.25 + bytes(user) + 100) * ai.in + max * ai.out;

/**
 * About how many tokens went in, when the phone left before the AI had said. Our instructions are four letters a token and an app's page
 * two; a letter of another alphabet, or a drawing one, is nearer one for each byte past its first.
 */
export const wentIn = (system: string, user: string): number => Math.round(system.length / 4 + user.length / 2 + (bytes(user) - user.length));

// ---- the steps ----

type Who = { code: string; device: string; kind: string; as: string; lead: boolean };
/** Whether per_address and phone_usd are for this caller: the link that everybody has, and not the lead. */
const everybody = (day: Day, lead: boolean): boolean => day.phone !== null && !lead;
const said = (r: { data: unknown; error: unknown }): Stop | { id?: number } => {
  if (r.error) {
    console.error('a limit could not be looked up', (r.error as { code?: string }).code);
    return { why: 'server', status: 500 };
  }
  const { why, of, id } = obj(r.data);
  return typeof why === 'string' ? { why, status: why === 'plan' ? 402 : 429, more: typeof of === 'string' ? { of } : undefined } : { id: Number(id) };
};
const stopIn = (r: ReturnType<typeof said>): Stop => (r && 'why' in r ? r : null);

/**
 * One step that writes, from before anything is paid for to when its cost is known. `as`: the name it has in ai_calls.
 * What it asks of the database, ai_begin in the SQL file, looks, counts and writes down in one go, one caller at a time.
 */
export function turnOf(db: Db, day: Day, req: Request, who: Who) {
  const { set } = day;
  const shared = everybody(day, who.lead);
  const here = shared && !!placeOf(req); // whether there is an address to count for
  const on = set.gap > 0 || set.small > 0 || day.paid > 0 || (shared && !!set.phone) || (here && set.address > 0);
  let id = 0; // its row in ai_calls, once it has begun
  // The share of the day's money that one address may use. A new app needs room for a whole one. What has begun may go on, and what somebody
  // has may be mended, two apps past it, so nobody is stopped half way because somebody next door began one too.
  const cents = CENTS[who.kind] ?? WHOLE;
  let spent = ''; // the address it was counted for
  const share = async (look: boolean): Promise<Stop> => {
    const code = here && set.share > 0 ? await codeOf(db, req) : '';
    if (!code) return null;
    const most = Math.max(APP * 100, day.all * 100 * set.share) + (BUILDING.includes(who.kind) || LAST.includes(who.kind) || day.end ? 2 * APP * 100 : 0);
    if (await countOf(db, 'cents', code, look ? 0 : cents, most, NEW.includes(who.kind) ? APP * 100 : cents)) return void (spent = look ? '' : code), null;
    const { data } = await db.rpc('ai_plan_of', { p_device: who.device }); // somebody who has paid is not held to it
    return data ? null : { why: 'budget', status: 429, more: { of: 'address' } };
  };
  const ask = async (more: Json): Promise<Stop> => {
    const p: Json = { code: who.code, device: who.device, kind: who.as, new: NEW.includes(who.kind), last: LAST.includes(who.kind) || day.end, upto: day.upto, app: APP, plans: set.plans, ...more };
    if (day.paid) p.paid = day.paid;
    if (!who.lead) Object.assign(p, { ...(set.small ? { small: set.small } : {}), ...(set.gap ? { gap: set.gap } : {}), ...(day.code === null ? {} : { day_code: day.code }), ...(day.phone === null ? {} : { day_phone: day.phone }) });
    if (shared) {
      if (set.phone) p.phone = set.phone;
      const code = set.address ? await codeOf(db, req) : '';
      if (code) Object.assign(p, { who: code, address: set.address });
    }
    const r = said(await db.rpc('ai_begin', { p }));
    id = (r && 'id' in r && r.id) || 0;
    return stopIn(r);
  };
  return {
    /** Whether the database looks at the day's money itself, straight before the AI is asked (begin). */
    on,
    /** Before anything is paid for: whether this step may begin. It is not counted yet, only that a wish is about to be read. */
    look: async (page: string): Promise<Stop> => {
      const none = await share(true);
      if (none) return none;
      if (set.change && (bytes(page) > PAGE || (AGAIN.includes(who.kind) && !fits(page, set.change)))) return { why: 'rewrite', status: 413 };
      return on ? ask({ look: true }) : null;
    },
    /** How much it may write. */
    max: (usual: number): number => (set.change && AGAIN.includes(who.kind) ? Math.min(usual, set.change) : usual),
    /** Straight before the AI is asked: counted, and the most it can cost written down. */
    begin: async (system: string, user: string, max: number, ai: { model: string; in: number; out: number }): Promise<Stop> => {
      const full = await share(false);
      if (full) return full;
      const no = on ? await ask({ model: ai.model, usd: Math.round(mostOf(system, user, max, ai) * 1e6) / 1e6 }) : null;
      if (no && spent) await countOf(db, 'cents', spent, -cents, 0); // it does not begin after all
      return no;
    },
    /**
     * What it did cost, in the place of what it could have. Without a limit: a new row, as ever. The phone's name is not written a
     * second time: it may have asked for everything about it to be deleted since the first.
     */
    // deno-lint-ignore no-explicit-any
    write: (row: Json): any => {
      const more = Math.round(Number(row.cost_usd || 0) * 100) - cents;
      if (spent && more) void countOf(db, 'cents', spent, more, 1e9).catch(() => undefined); // what it did cost, for its address too
      return id ? db.from('ai_calls').update({ ...row, code: undefined, device: undefined, held_usd: null }).eq('id', id) : db.from('ai_calls').insert(row);
    },
  };
}

/**
 * The small questions, a fraction of a cent each, which count towards no number of apps: the reading of a wish or of a finished app, three
 * suggestions, the older builder. Under made-up names they had no limit but the day's money. Now a name that has never had anything
 * made has nothing to be read, and the ones that come before an app are counted for the address, twenty for each app it may begin.
 * What somebody asks inside an app they have is never stopped by either (functions/net has its own count for each phone).
 */
export async function small(db: Db, day: Day, req: Request, who: { code: string; device: string; kind: string; lead: boolean }): Promise<Stop> {
  const { set } = day;
  const near = set.address > 0 && !!placeOf(req);
  const shared = everybody(day, who.lead) && (near || !!set.phone);
  if (who.lead || !(shared || set.small)) return null;
  const read = who.kind === 'check' || who.kind === 'wish';
  const p: Json = { code: who.code, device: who.device, read, app: APP, address: shared && near ? set.address : 0, ...(shared && set.phone ? { phone: set.phone } : {}), ...(set.small ? { small: set.small } : {}) };
  if (!read && shared && near) p.who = await codeOf(db, req);
  return stopIn(said(await db.rpc('ai_small', { p })));
}

/** Whether too many small questions have begun in this minute, all phones together. For what is asked inside apps (functions/net). */
export async function crowded(db: Db, ai: unknown): Promise<boolean> {
  const most = limitsOf(ai).small;
  return most > 0 && (await db.rpc('ai_pace', { p_what: 'small', p_most: most })).data !== true;
}
