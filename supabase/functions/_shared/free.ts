// One free app and one free change before paying, counted on our side (22 December 2026, row 6.5 of tests/launch.md). The phone
// counts too (src/lib/plan.ts), but a phone that has been wiped starts from nothing, and every app costs us money.
//
// OFF unless settings "ai" holds a "free". Today everyone makes apps without paying: nothing here runs and nothing is written
// down. To switch it on, once plans can really be bought in the iPhone app and the shop's own key for our server is there
// (secret REVENUECAT_KEY):
//   update public.settings set value = value || '{"free": {"builds": 1, "fixes": 1}}' where key = 'ai';
// To switch it off again:
//   update public.settings set value = value - 'free' where key = 'ai';
//
// WHEN ONE COUNTS: when it has been made and has opened. The phone says so as the app comes on its screen. So a wish that is
// turned down, an app that fails or is stopped on the way, and one that never opened leave the count as it was. An app has a name
// of its own (one), so telling it twice counts it once.
//
// WHO IT IS FOR: the iPhone app alone (the link code app-ios). Plans are sold nowhere else, so nobody else is counted or stopped.
//
//   POST { kind: "free", code, device, opened?: [{ what: "build" | "fix", one: "k3j2..." }], shop?: "<the shop's name for this phone>" }
//   gives { ok: true, on: false } while it is off, else { ok: true, on: true, builds: 1, fixes: 0, plan: false }: how many are left.
//
// A step past the free ones is answered with why "plan" (402), unless this phone has a plan. The phone hands over the name the shop
// knows it by, and our server asks the shop itself: a phone's own word that it has paid counts for nothing. Whenever that cannot be
// settled (no key, the shop or our own tables do not answer) nobody is turned away.

type Json = Record<string, unknown>;
// The database client, as far as it is used here. (Its own types come with the function that hands it over.)
// deno-lint-ignore no-explicit-any
type Db = { from(table: string): any };

const CODE = 'app-ios';
const DAY = 86_400_000;
/** How long a payment may be late, as on the phone (HOLD.late in src/lib/plan.ts). */
const LATE_DAYS = 16;
const PRODUCTS = 'com.juldeli.everything.'; // how the names of all our plans begin (PRODUCT in src/lib/shop.ts)

export type Free = { builds: number; fixes: number };
type Opened = { what: 'build' | 'fix'; one: string };

/** The setting, made safe. Null: it is off. */
export function freeOf(ai: unknown): Free | null {
  const f = ai && typeof ai === 'object' ? (ai as { free?: unknown }).free : null;
  if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
  const n = (v: unknown): number => (typeof v === 'number' && v >= 0 && v <= 100 ? Math.floor(v) : 1);
  return { builds: n((f as Json).builds), fixes: n((f as Json).fixes) };
}

/** What a phone says has opened, made safe: a few at most, each with a short name. */
export function openedOf(v: unknown): Opened[] {
  return (Array.isArray(v) ? v.slice(0, 10) : [])
    .map((x) => (x && typeof x === 'object' ? (x as Json) : {}))
    .filter((x) => (x.what === 'build' || x.what === 'fix') && typeof x.one === 'string' && /^[A-Za-z0-9:_-]{1,60}$/.test(x.one))
    .map((x) => ({ what: x.what, one: x.one }) as Opened);
}

export function leftOf(all: Free, had: Opened[]): Free {
  const n = (what: string): number => had.filter((x) => x.what === what).length;
  return { builds: Math.max(0, all.builds - n('build')), fixes: Math.max(0, all.fixes - n('fix')) };
}

// Making an app, and changing one, as code or as a description (plan, replan). Never stopped: what belongs to something under way,
// putting a fault right (repair) and reading an app before it opens (check), and what comes before a build (wish, suggest). A new
// step in make/index.ts has to be put in one of these places: npm run check fails until it is.
const MAKING = ['ask', 'design', 'code', 'build', 'whole', 'draw', 'plan'];
const CHANGING = ['change', 'edit', 'replan'];
/** Whether this step may go on without a plan. While the free app is still to come a change is a part of making it: a ready-made
 *  app is changed to fit what they asked for before it ever opens. */
export const mayGo = (kind: string, left: Free): boolean => (MAKING.includes(kind) ? left.builds > 0 : CHANGING.includes(kind) ? left.builds > 0 || left.fixes > 0 : true);

/** Until when the shop's answer says that a plan of ours is open, or 0. The same rule as the phone's (stateOf in src/lib/shop.ts and
 *  access in src/lib/plan.ts): a late payment holds it until the day Apple gives, or 16 days; money back ends it; and one that nobody has
 *  switched off is held a day past its own, because the shop may not have written its renewal down yet. */
export function untilOf(answer: unknown): number {
  const subs = ((answer as { subscriber?: { subscriptions?: unknown } } | null)?.subscriber?.subscriptions || {}) as Record<string, Json>;
  const time = (v: unknown): number => (typeof v === 'string' && Date.parse(v)) || 0;
  let best = 0;
  for (const [id, s] of Object.entries(subs)) {
    if (!id.startsWith(PRODUCTS) || !s || typeof s !== 'object') continue;
    const back = time(s.refunded_at);
    if (back && back >= time(s.purchase_date)) continue;
    const end = time(s.expires_date);
    const held = s.billing_issues_detected_at ? time(s.grace_period_expires_date) || (s.period_type === 'trial' ? 0 : end + LATE_DAYS * DAY) : s.unsubscribe_detected_at ? 0 : end + DAY;
    best = Math.max(best, end, held);
  }
  return best;
}

/** Whether what is open is only in its free days. Kept beside the plan, because such a phone may cost less (phone_usd in limits.ts). */
export function trialOf(answer: unknown, t = Date.now()): boolean {
  const subs = ((answer as { subscriber?: { subscriptions?: unknown } } | null)?.subscriber?.subscriptions || {}) as Record<string, Json>;
  const open = Object.entries(subs).filter(([id, s]) => id.startsWith(PRODUCTS) && !!s && Date.parse(String(s.expires_date)) > t);
  return open.length > 0 && open.every(([, s]) => s.period_type === 'trial');
}

/** The names RevenueCat makes up by itself. Asked about a name it does not know, it makes a new buyer, so nothing else is passed on. */
const NAME = /^\$RCAnonymousID:[0-9a-f]{32}$/i;
const secret = (): string => (globalThis as { Deno?: { env: { get(k: string): string | undefined } } }).Deno?.env.get('REVENUECAT_KEY') || '';

/** Whether this phone has a plan that is open. Null: that cannot be settled now. What the shop said is kept for a day at most, so
 *  money back or a renewal is known by the next one. */
async function hasPlan(db: Db, device: string, name: string, t = Date.now()): Promise<boolean | null> {
  const key = secret();
  if (!key) return null;
  const { data, error } = await db.from('plans').select('who, until, checked').eq('device', device).maybeSingle();
  if (error) return null;
  const row = data as { who: string; until: string; checked: string } | null;
  const who = NAME.test(name) ? name : row?.who || '';
  if (!who) return false;
  const open = !!row && row.who === who && Date.parse(row.until) > t;
  if (open && Date.parse(row.checked) > t - DAY) return true;
  try {
    const r = await fetch('https://api.revenuecat.com/v1/subscribers/' + encodeURIComponent(who), { headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('the shop answered ' + r.status);
    const said: unknown = await r.json();
    const until = untilOf(said);
    const plan = { device, who, until: new Date(until).toISOString(), checked: new Date(t).toISOString() };
    let { error: lost } = await db.from('plans').upsert({ ...plan, trial: trialOf(said, t) });
    if (lost) ({ error: lost } = await db.from('plans').upsert(plan)); // without a column that may not be there: the plan itself is what counts
    // Not written down, somebody who has paid is refused the next step, because no plan of theirs is found.
    if (lost) console.error('a plan was not written down:', lost.code);
    return until > t;
  } catch (e) {
    console.error('plan not checked:', String((e as Error)?.message || e).slice(0, 120));
    return open || null;
  }
}

async function usedBy(db: Db, device: string): Promise<Opened[] | null> {
  const { data, error } = await db.from('free_used').select('what, one').eq('device', device);
  if (error) console.error('free_used not read:', error.code);
  return error ? null : ((data || []) as Opened[]);
}

// The setting as this worker last read it. It is the same for everyone, and gate() in make/index.ts reads it for every request
// anyway, so nothing is asked of the database for this while it is off.
let now: Free | null = null;
export const freeSet = (ai: unknown): void => void (now = freeOf(ai));

/** Before a step begins: 'plan' when it needs one first, '' when it may go on. */
export async function freeStop(db: Db, kind: string, code: string, device: string): Promise<'' | 'plan'> {
  const all = now;
  if (!all || code !== CODE || !device || mayGo(kind, { builds: 0, fixes: 0 })) return '';
  const had = await usedBy(db, device);
  if (!had || mayGo(kind, leftOf(all, had))) return '';
  return (await hasPlan(db, device, '')) === false ? 'plan' : '';
}

/** A phone says what has opened, and asks what is left. */
export async function freeAnswer(db: Db, b: Json, code: string, device: string): Promise<Json> {
  const off = { ok: true, on: false };
  if (code !== CODE || !device || b.age === 'u13') return off;
  const { data, error } = await db.from('settings').select('key, value').eq('key', 'ai').maybeSingle();
  if (error) return { ok: false, why: 'server' };
  const all = freeOf((data as { value?: unknown } | null)?.value);
  if (!all) return off;
  const had = await usedBy(db, device);
  if (!had) return { ok: false, why: 'server' };
  for (const it of openedOf(b.opened)) {
    // Only up to the number that is free: past it there is nothing to count, so nothing more is written down about them.
    if (had.some((x) => x.what === it.what && x.one === it.one) || !leftOf(all, had)[it.what === 'build' ? 'builds' : 'fixes']) continue;
    const { error: bad } = await db.from('free_used').insert({ device, ...it });
    if (bad && bad.code !== '23505') return { ok: false, why: 'server' }; // the phone keeps it, and says it again
    had.push(it);
  }
  return { ok: true, on: true, ...leftOf(all, had), plan: (await hasPlan(db, device, String(b.shop || ''))) === true };
}
