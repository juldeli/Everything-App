// Plans and the paywall (Next round items 22 and 24, Julian's picks of 19 December 2026 in claude/Pay flow plan.md; Apple's side of
// it on 22 December, rows 6.1 to 6.6 of tests/launch.md).
//
// Monthly: up to 10 apps. Yearly: up to 20, and 3 days free first for whoever the shop says can have them. 10 changes a month.
// Before paying: one app and one change to it. Only apps made for them count, never our own ready-made ones (row 6.8). What a plan costs is written nowhere here: only the shop says it (lib/shop.ts).
//
// Real purchases need the App Store (the developer account, then RevenueCat), so the paywall is OFF (PAY_LIVE) and nothing is
// ever locked. On the web link it can be looked at with ?pay=1: the paywall shows where it will, and buying is pretend, kept on
// this phone only under keys of its own, so every screen after it can be seen too (nobody is ever charged by that build).
//
// The iPhone app holds none of the pretend part (22 December 2026): not the switch, the buying, the plan it keeps or its words.
// And until PAY_LIVE is on, it holds no paywall, no plan page and no locked page either (PAYS below).
import { LINK, LOOK, NATIVE } from '../config';
import { oursOf } from './host';
import type { ModelId } from './models';
import { planNote } from './native';
import { type Bought, type Goods, type PlanId, dayOf, each, goodsAtOnce, noNotes, pretendState, remindAt, theShop } from './shop';
import { read, remove, useStore, write } from './store';
import { getTools } from './tools';
import { silent, track, tooYoung } from './track';

/**
 * THE SWITCH. The lead writes true here, and nowhere else, when all of this is there: the two products in App Store Connect, the
 * key in SHOP_KEY (lib/shop.ts), and the plug-in in package.json (npm run check fails when it is on without them). It only ever
 * means the iPhone app: the web link has no shop.
 */
export const PAY_LIVE = false;
/** This build sells plans. (`--mode tests-pay` makes the tests' own copy of the iPhone app, tests/pay.py. A mode, because one that was
 *  not given is known when the app is built, so the rest is left out; a setting that was not given is only looked for as it runs.) */
export const LIVE = NATIVE && (PAY_LIVE || import.meta.env.MODE === 'tests-pay');
/** This build has pretend plans, for ?pay=1. Fixed when it is built, so the bundler leaves them out of the iPhone app. */
export const PRETEND = !NATIVE;
/** This build has anything about plans in it at all: LIVE or PRETEND, written out, because the bundler only leaves a page out when it
 *  can work its switch out by itself (tests/pay.py, part "off", looks for what is left). */
export const PAYS = !NATIVE || PAY_LIVE || import.meta.env.MODE === 'tests-pay';

/** ?pay=1 turns the pretend paywall on for this visit (kept for the session, so moving between screens keeps it). */
export function payDemo(): boolean {
  return PRETEND && LINK?.kept('pay', 'pay-demo', ['1'], '0') === '1';
}
/** Whether plans exist on this device right now. Never under 13, nor in the iPhone app before it knows (row 5.2): no paywall,
 *  nothing locked, and the shop is never asked for anything. */
export const payOn = (): boolean => PAYS && (LIVE || payDemo()) && !silent() && !tooYoung();
/** Whether there are plans here for anybody, somebody under 13 among them, for whom "Your plan" says that none is needed (row 6.4). */
export const plansHere = (): boolean => PAYS && (LIVE || payDemo());

/* ---------- what each plan holds ---------- */

export type Tier = 'free' | PlanId;
/** Our own limits (Julian, 19 and 21 December). Swaps: apps changed for others in a month once the library is full. */
export const HOLDS = { month: { apps: 10, edits: 10, swaps: 3 }, year: { apps: 20, edits: 10, swaps: 2 } } as const;
/** Before paying: one app, and one change to it. */
export const BEFORE = { apps: 1, edits: 1 } as const;
export const appsAllowed = (t: Tier): number => (t === 'free' ? BEFORE.apps : HOLDS[t].apps);

/**
 * JULIAN DECIDES THIS ONE. What stays open without a plan: after "Not now" on the first paywall, and once free days or a plan
 * have ended.
 *   'none'  pay to keep: every app is locked, with everything in it kept, until there is a plan ("lock after Not now", 21 December)
 *   'one'   the first app they made stays open and the rest are locked (19 December)
 * Every line on the pay screens that depends on it asks keeps(), so changing this word changes them all. To look at the other one:
 * ?pay=1&keep=one, or keep=none.
 */
export const KEEPS: 'none' | 'one' = 'none';
export const keeps = (): 'none' | 'one' => ((PRETEND && (LINK?.kept('keep', 'pay-keep', ['none', 'one'], '0') as 'none' | 'one' | '')) || KEEPS);

/**
 * JULIAN DECIDES THIS ONE TOO (22 December 2026). Our own ready-made apps never count, whatever this says: not as the free app, not in the
 * try, not towards the 10 and the 20 (row 6.8). This is about whether they need a plan to open:
 *   false   they open until the first paywall has been answered, and then with a plan, as the apps made for them do
 *   'five'  five small ones are open to everybody, always: whatever somebody answers on the pay screens, something in Everything opens,
 *           for them as for Apple's tester. They are ones nobody would pay for alone.
 *   'all'   all 32 are (row 7.6).
 * To look at them: ?pay=1&small=1, or small=all.
 */
export const SMALL_OPEN: false | 'five' | 'all' = false;
const SMALL: readonly ModelId[] = ['shopping', 'todo', 'countdown', 'split', 'intervals'];
const openTo = (): false | 'five' | 'all' => {
  const says = PRETEND ? LINK?.kept('small', 'pay-small', ['1', 'all'], '0') : '';
  return says === 'all' ? 'all' : says === '1' ? 'five' : SMALL_OPEN;
};
/** Whether a ready-made app of this kind is open to everybody. */
export const smallKind = (m: ModelId | null): boolean => !!m && (openTo() === 'all' || (openTo() === 'five' && SMALL.includes(m)));
/** Which of our ready-made apps this is, as it came, with nothing in it changed by the AI; or null. On a look link (?look=, the web link
 *  only) they stand in for apps that were made, or no pay screen could be looked at there. */
const readyKind = (id: string): ModelId | null => (LOOK ? null : oursOf(read<string>('app:' + id, '')));
export const isReady = (id: string): boolean => !!readyKind(id);
/** Whether this app is a ready-made one that is open to everybody. */
export const isSmall = (id: string): boolean => smallKind(readyKind(id));
/** The apps that count: those made for them. */
export const counted = <T extends { id: string }>(tools: T[]): T[] => tools.filter((t) => !isReady(t.id));

/* ---------- what this phone has, and what that opens ---------- */

/**
 * What this phone was last told about its plan. Only the shop says it, and it is kept here so that the app knows without a signal.
 * Times are in milliseconds. The first three are all there was before 22 December 2026, so any of the others may be missing.
 */
export type PlanState = {
  tier: Tier; // what was bought last, or 'free' when nothing ever was
  at: number; // when this stretch of it began: the free days, the month, the year
  demo?: boolean; // pretend, for ?pay=1
  until?: number; // when that stretch ends
  trial?: boolean; // it is the free days
  renews?: boolean; // it goes on by itself then
  late?: boolean; // a payment did not go through, and Apple is trying again
  grace?: number; // and Apple keeps it open until then
  refunded?: boolean; // the money went back
  seen?: number; // when the shop said all this
};
export const FREE: PlanState = { tier: 'free', at: 0 };

export const DAY = 86_400_000;
/**
 * How long an app stays open past its day when we cannot know, or when it may still come right.
 *  - offline, 7 days: the plan should have renewed and the phone has not reached the shop since. A week is a holiday without a
 *    signal. Longer would be free weeks for whoever shuts the shop out, and there is little to gain by it: with no signal
 *    nothing can be made or changed, which is what costs us.
 *  - late, 16 days: a payment that failed, while Apple tries again. The middle one of the three waits Apple offers (3, 16 or 28
 *    days, "Billing Grace Period" in App Store Connect, to be set to 16 there). When Apple gives the day itself, that day counts.
 *  - renewal, 1 day: its day has come, the shop says that it goes on, and has not written the next stretch down yet. That takes moments as a rule,
 *    and longer in the test shop, where Apple's reviewers buy and a plan renews every few minutes.
 */
export const HOLD = { offline: 7, late: 16, renewal: 1 } as const;

/** Why it is open or locked. 'room': the plan is open and holds fewer apps than they have, and this is not one they chose. 'never': no plan yet. 'unheard': past its day and not heard of since. 'stale': that for too long. */
export type Why = 'room' | 'never' | 'trial' | 'trial-off' | 'trial-over' | 'paid' | 'off' | 'late' | 'unpaid' | 'unheard' | 'stale' | 'lapsed' | 'refunded';
export type Access = {
  open: boolean; // a plan is open now
  why: Why;
  tier: Tier; // whose limits count now: 'free' unless it is open
  until: number; // the day that matters: when it ends, renews or ended, or until when it is held open. 0 when there is none
};

/**
 * WHAT IS OPEN AND WHAT IS LOCKED: the one place that decides it (row 6.3 of tests/launch.md). Nothing in it but what was last
 * heard and the time, so every case can be tried without a phone (npm run check has the table). It locks only when a day has come:
 * never because somebody switched the renewal off, and never because a payment is late or the phone has no signal, until the days
 * in HOLD are gone.
 */
export function access(s: PlanState, now: number): Access {
  const is = (open: boolean, why: Why, until = s.until || 0): Access => ({ open, why, tier: open ? s.tier : 'free', until });
  if (s.tier === 'free') return is(false, 'never', 0);
  if (s.refunded) return is(false, 'refunded');
  if (!s.until) return is(true, 'paid'); // a pretend plan from before 22 December, which had no end
  const t = Math.max(now, s.seen || 0); // a clock that has been put back does not bring a plan back
  if (s.late) {
    // The first payment after free days gets only the days Apple gives it: a card that never worked is not a late payment.
    const held = Math.max(s.until, s.grace || (s.trial ? 0 : s.until + HOLD.late * DAY));
    return t < held ? is(true, 'late', held) : is(false, 'unpaid');
  }
  if (t < s.until) return is(true, s.renews === false ? (s.trial ? 'trial-off' : 'off') : s.trial ? 'trial' : 'paid');
  if (s.renews !== false && (s.seen || 0) < s.until) {
    const held = s.until + HOLD.offline * DAY;
    return t < held ? is(true, 'unheard', held) : is(false, 'stale');
  }
  if (s.renews !== false && t < s.until + HOLD.renewal * DAY) return is(true, 'paid');
  return is(false, s.trial ? 'trial-over' : 'lapsed');
}

/**
 * Which of their apps open, out of all of them, oldest first. Nothing is ever deleted: a locked app is one that does not open.
 * `asked`: the first paywall has been on the screen. More than one app without ever a plan means they were made before there were
 * plans, and those stay open. `small`: which of them are open to everybody. `ready`: which are ready-made, and so never count; with none
 * made for them there is nothing to have a plan for yet, so those stay open too.
 */
export function openApps(a: Access, ids: string[], asked: boolean, keep: 'none' | 'one' = keeps(), small: string[] = [], ready: string[] = []): string[] {
  if (a.open) return ids;
  const theirs = ids.filter((id) => !small.includes(id) && !ready.includes(id));
  if (a.why === 'never' && (!asked || theirs.length !== 1)) return ids;
  return ids.filter((id) => small.includes(id) || (keep === 'one' && id === theirs[0]));
}

const KEY = () => (PRETEND && payDemo() ? 'plan-demo' : 'plan');
let acted = false; // something was bought or ended on this visit: from then on ?as= no longer counts
const linked = (): PlanState | null => (PRETEND && !acted && payDemo() ? pretendState(LINK?.says('as') || '') : null);
export const getPlan = (): PlanState => linked() || read<PlanState>(KEY(), FREE);
export function usePlan(): PlanState {
  const kept = useStore<PlanState>(KEY(), FREE);
  const s = linked() || kept;
  // For whoever only asks which plan there is (You): one that has ended is none. Not one with a payment owed: Apple may still take it.
  return s.late || access(s, Date.now()).open ? s : { ...s, tier: 'free' };
}
export const getAccess = (): Access => access(getPlan(), Date.now());
export function useAccess(): Access {
  const kept = useStore<PlanState>(KEY(), FREE);
  return access(linked() || kept, Date.now());
}

/* Fewer places than apps (row 6.9): from Yearly to Monthly nothing is deleted, and the person picks which 10 stay open. */
const RK = () => (PRETEND && payDemo() ? 'plan-demo-keep' : 'plan-keep');
const NO_IDS: string[] = [];
/** How many made apps this plan holds, when they have more than that; else 0. (A pretend plan on a test phone that already has more than any
 *  plan allows, Julian's own, holds them all.) */
export function tooMany(a: Access, tools: { id: string }[], demo = !!(PRETEND && getPlan().demo)): number {
  const n = counted(tools).length;
  return a.open && n > appsAllowed(a.tier) && !(demo && n > HOLDS.year.apps) ? appsAllowed(a.tier) : 0;
}
/** Those they picked that are still there, at most as many as there is room for. */
export const picksOf = (picked: string[], made: { id: string }[], room: number): string[] => picked.filter((id) => made.some((t) => t.id === id)).slice(0, room);
export const usePicks = (): string[] => useStore<string[]>(RK(), NO_IDS);
export function pickApps(ids: string[]): void {
  write(RK(), ids);
  track('pay_keep', { n: ids.length });
}

/** Why this app is locked now, or null when it opens. */
export function useLock(id: string): Access | null {
  if (!PAYS) return null; // fixed when it is built, so the hooks below are always there or never
  const tools = useStore<{ id: string }[]>('tools', NO_TOOLS);
  const asked = useStore<boolean>(FK(), false);
  const a = useAccess();
  const picked = usePicks();
  if (!payOn()) return null;
  const room = tooMany(a, tools);
  if (room && !isReady(id) && !picksOf(picked, counted(tools), room).includes(id)) return { ...a, open: false, why: 'room' };
  const ids = tools.map((t) => t.id);
  return openApps(a, ids, asked, keeps(), ids.filter(isSmall), ids.filter(isReady)).includes(id) ? null : a;
}
/** Whether a ready-made app of this kind would open locked, so that the plans come first. Never as one more app: it takes no place. */
export function readyNeedsPlan(m: ModelId): boolean {
  if (!PAYS || !payOn() || smallKind(m)) return false;
  const ids = getTools().map((t) => t.id);
  return !openApps(getAccess(), [...ids, 'new'], firstSeen(), keeps(), ids.filter(isSmall), [...ids.filter(isReady), 'new']).includes('new');
}
const NO_TOOLS: { id: string }[] = [];

/* ---------- what somebody may still make ---------- */

/** What our server last said is left of the free app and the free change (lib/try.ts asks it). Off: it counts nothing yet. */
export type Left = { on: boolean; builds: number; fixes: number };
export const LEFT = 'free-left';
const left = (): Left => (LIVE ? read<Left>(LEFT, NO_LEFT) : NO_LEFT);
const NO_LEFT: Left = { on: false, builds: BEFORE.apps, fixes: BEFORE.edits };

/** Why one more app cannot be made now, or '' when it can. 'plan': it takes a plan. 'full': the plan's library is full. 'swaps':
 *  and this month's swaps are used. */
export function whyNot(): '' | 'plan' | 'full' | 'swaps' {
  if (!PAYS || !payOn()) return '';
  const s = getPlan();
  const a = access(s, Date.now());
  const tools = counted(getTools());
  const n = tools.length;
  if (!a.open) return n >= BEFORE.apps || (left().on && left().builds < 1) ? 'plan' : '';
  // A pretend plan on a test phone that already has more apps than any plan allows (Julian's own) is never full.
  if (PRETEND && s.demo && n > HOLDS.year.apps) return '';
  const all = appsAllowed(a.tier);
  if (n >= all) return 'full';
  return swapped(noteFull(all), tools, all) >= HOLDS[a.tier as PlanId].swaps ? 'swaps' : '';
}
/** Making one more app is not possible as things are: the pay screens say why, and what to do. */
export const needsPlan = (): boolean => whyNot() !== '';

/** Whether an app tapped in Ready now would open: only then do our words say that Ready now still works (22 December 2026). After "Not now"
 *  to the plans it would open locked, and where the small ones alone are open the words do not promise the rest. */
export function readyOpen(): boolean {
  if (!PAYS || !payOn()) return true;
  return whyNot() === '' && (getAccess().open || !firstSeen() || keeps() === 'one');
}

/** One more change to an app takes a plan: the one that comes before paying is used. */
export function needsPlanToChange(): boolean {
  if (!PAYS || !payOn() || getAccess().open) return false;
  return left().on ? left().fixes < 1 : read<number>(CK(), 0) >= BEFORE.edits;
}

/** Changes made this month, for the plan page. Counted once, when the changed app is open again (lib/try.ts): a change that was
 *  turned down, failed or was stopped is none. */
const month = () => new Date().toISOString().slice(0, 7);
const EK = () => (PRETEND && payDemo() ? 'plan-demo-edits:' : 'plan-edits:') + month();
const CK = () => (PRETEND && payDemo() ? 'plan-demo-changes' : 'plan-changes'); // and all of them, for the one before paying
export const editsUsed = (): number => read<number>(EK(), 0);
let changed = false;
/** Whether the one free change has been used, for a screen that shows it. */
export const useChanges = (): number => useStore<number>(CK(), 0);
/** A change has come back from the AI (screens/Make.tsx says so once it has been checked). It counts when it opens. */
export function countEdit(): void {
  changed = payOn();
}
const pages = new Map<string, string>(); // a short mark of each app's page, as it was when it was last on the screen
const mark = (page: string): string => {
  let h = 7;
  for (let i = 0; i < page.length; i += 1) h = (h * 31 + page.charCodeAt(i)) | 0;
  return page.length + ':' + h;
};
/** An app is on the screen. True when it is there with a change in it that has just been made. */
export function openedChanged(id: string, page: string, before = ''): boolean {
  const was = pages.get(id) ?? (before ? mark(before) : undefined); // `before`: the page it had, for a change that went on after the phone was switched off
  const now = mark(page);
  const yes = changed && was !== undefined && was !== now;
  changed = false;
  pages.set(id, now);
  if (yes) {
    write(EK(), editsUsed() + 1);
    write(CK(), read<number>(CK(), 0) + 1);
  }
  return yes;
}

/* Swaps: once the library is full, an app can be removed and another made in its place, a few times a month. What is kept is which
   apps were there when it was last full, and how many swaps that month had before then. */
type Full = { month: string; ids: string[]; swaps: number };
const UK = () => (PRETEND && payDemo() ? 'plan-demo-full' : 'plan-full');
/** How many swaps have been used this month. */
export function swapped(full: Full | null, tools: { id: string }[], all: number): number {
  if (!full || full.month !== month()) return 0;
  const since = tools.filter((t) => !full.ids.includes(t.id)).length; // made since it was last full: each is one swap
  return full.swaps + (full.ids.length >= all ? since : 0);
}
/** Looks whether the library is full, and keeps it when it is. Called as apps open and before one is made. */
export function noteFull(all = appsAllowed(getAccess().tier)): Full | null {
  const kept = read<Full | null>(UK(), null);
  const tools = counted(getTools());
  if (!getAccess().open || tools.length < all) return kept;
  const now: Full = { month: month(), ids: tools.map((t) => t.id), swaps: swapped(kept, tools, all) };
  if (!kept || kept.month !== now.month || kept.swaps !== now.swaps || kept.ids.join() !== now.ids.join()) write(UK(), now);
  return now;
}
export function swapsUsed(): number {
  const a = getAccess();
  return a.open ? swapped(read<Full | null>(UK(), null), counted(getTools()), appsAllowed(a.tier)) : 0;
}

/* ---------- the shop, for the screens ---------- */

/** What the shop says is kept, whoever asked. When it knows nothing of a plan we had (ended long ago, or moved), ours has ended. */
function hear(s: PlanState): void {
  const was = read<PlanState>(KEY(), FREE);
  if (s.tier === 'free' && was.tier === 'free') return;
  if (s.seen && was.seen && s.seen < was.seen) return; // an older answer, kept by the plug-in for when there is no signal
  const now = s.seen || Date.now();
  if (s.tier !== 'free') remove(DUE);
  write<PlanState>(KEY(), s.tier === 'free' ? { ...was, renews: false, late: false, until: Math.min(was.until || now, now), seen: now } : s);
  if (LIVE && was.trial && getAccess().why !== 'trial') void planNote(null); // nothing left to remind them of
}
const shop = () => (PAYS ? theShop(hear) : null);
/** Something was bought and is still to come: a parent has to say yes, or the shop had not written it down yet. Until it is here the
 *  shop is asked again, though there is no plan yet to ask about. */
const DUE = 'plan-due';

let shelf: Goods | null = null;
/** What is on the shelf, when it is known already. */
export const knownGoods = (): Goods | null => shelf || (PAYS ? goodsAtOnce() : null);
/** What is on the shelf, or null when the shop cannot be reached. Asked ahead of the first paywall, so its prices are there. */
export async function getGoods(): Promise<Goods | null> {
  if (!payOn()) return null;
  const g = (await shop()?.goods()) ?? null;
  if (g) shelf = g;
  return g;
}

let busy = 0;
/** Something is being bought or restored now: whoever asked says what came of it. */
export const shopBusy = (): boolean => busy > 0;

export async function buy(plan: PlanId): Promise<Bought> {
  if (!payOn()) return 'failed';
  busy += 1;
  const how = (await shop()?.buy(plan).finally(() => (busy -= 1))) ?? 'failed';
  if (how === 'yes') {
    acted = true;
    shelf = null; // whoever has had the free days cannot have them again: asked afresh next time
  }
  if (LIVE && (how === 'wait' || how === 'odd')) write(DUE, true);
  track('pay_done', { how, tier: plan });
  return how;
}

/** Everything this person ever bought, looked through again. 'away': the shop could not be reached. */
export async function restorePlan(): Promise<'back' | 'on' | 'none' | 'away'> {
  const had = getAccess().open; // it never went, so it has not come back
  busy += 1;
  const s = await Promise.resolve(payOn() ? shop()?.restore() : null)
    .then((x) => x ?? null)
    .finally(() => (busy -= 1));
  if (s && s.tier !== 'free') {
    acted = true;
    hear(s);
  }
  const how = !s ? 'away' : getAccess().open ? (had ? 'on' : 'back') : 'none';
  track('pay_restore', { how });
  return how;
}
/** The same as a yes or a no, for the row in You (screens/YouStore.tsx). */
export const restore = async (): Promise<boolean> => ['back', 'on'].includes(await restorePlan());

/** Whether Apple's own sheet can open over the app here; if not, its address is followed as a link. */
export const appleSheet = (): boolean => PAYS && (shop()?.sheet() ?? false);
export async function manage(): Promise<void> {
  await shop()?.manage();
  await syncPlan(true); // what they did there shows here at once
}
/** The name the shop knows this phone by, for our server to ask it about the same plan ('' when there is none). */
export const shopName = async (): Promise<string> => (LIVE && payOn() && getPlan().tier !== 'free' ? ((await shop()?.name()) ?? '') : '');

/* The note on the phone before the free days end (row 6.6). Asked for only after buying, by the page they land on. */
export type Note = { until: number; ok: boolean };
const NO_NOTE: Note = { until: 0, ok: false };
const NK = () => (PRETEND && payDemo() ? 'plan-demo-note' : 'plan-note');
/** Whether the phone has the note for the free days that run now. When it has not, the library says the day itself (Locked.tsx). */
export function useNote(): boolean {
  const n = useStore<Note>(NK(), NO_NOTE);
  return n.ok && Math.abs(n.until - getAccess().until) < DAY;
}
/** Leaves the note with the phone, asking the person first where `ask` allows it. False when the phone may not show any. */
export async function remindTrial(ask: boolean): Promise<boolean> {
  const a = getAccess();
  if (a.why !== 'trial') return false;
  const p = (LIVE ? await getGoods() : knownGoods())?.[a.tier as PlanId]; // its price as the shop writes it now
  // Read a day later, or after the free days: true whether they have cancelled since or not, and whenever it is read.
  const ok = LIVE
    ? await planNote(
        {
          at: remindAt(getPlan().at, a.until),
          title: 'About your free trial',
          body: `Your free trial was due to end on ${dayOf(a.until)}. If you have not cancelled, ${p ? `${p.price} ${each(p)}` : 'your plan'} starts then.`,
        },
        ask,
      )
    : !noNotes();
  write<Note>(NK(), { until: a.until, ok });
  track('pay_note', { ok });
  return ok;
}

let lastSync = 0;
/** Asks the shop again how things stand: as a screen that shows it opens, and every time they come back to the app. Only where there is a
 *  plan to ask about, one still to come, or somebody who has been on a paywall and may have bought on another phone since: nobody else has
 *  come near the shop. At most once a minute, unless `now`. */
export async function syncPlan(now = false): Promise<void> {
  if (!LIVE || !payOn() || (getPlan().tier === 'free' && !read<boolean>(DUE, false) && !firstSeen())) return;
  if (!now && Date.now() - lastSync < 60_000) return;
  lastSync = Date.now();
  const s = (await shop()?.state(now)) ?? null;
  if (s) hear(s);
}
if (LIVE && typeof document !== 'undefined') document.addEventListener('visibilitychange', () => void (document.hidden || syncPlan(true)));

/** Ends the pretend plan (the real one ends on Apple's page). */
export const endDemo = (): void => {
  if (!PRETEND || !payDemo()) return;
  acted = true;
  write(KEY(), FREE);
};

/** The first-app paywall shows once: when they have used their first app, or when they come back from it (lib/try.ts). */
const FK = () => (PRETEND && payDemo() ? 'pay-demo-first' : 'pay-first');
export const firstSeen = (): boolean => read<boolean>(FK(), false);
export const markFirstSeen = (): void => write(FK(), true);
