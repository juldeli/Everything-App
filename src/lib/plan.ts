// Plans and the paywall (Next round items 22 and 24, Julian's picks of 19 December 2026 in claude/Pay flow plan.md).
//
// Free: one app, forever. Monthly £6.99: up to 10. Yearly £39.99: up to 20, plus the yearly extras. No free trial.
//
// Real purchases need the App Store (RevenueCat, once the developer account is ready), so the paywall is OFF everywhere
// (PAY_LIVE) and nothing is ever locked. It can be looked at with ?pay=1 on a link: then the paywall shows where it
// will, and buying is pretend, kept on this phone only, so every screen after it can be seen too (rule 6: only promise
// what works; nobody is ever charged or locked out by this build).
//
// The iPhone app holds none of the pretend part (22 December 2026, PRETEND below): not the switch, the buying, the plan it
// keeps or its words. Until PAY_LIVE is on there, plans do not exist.
import { LINK, NATIVE } from '../config';
import { read, useStore, write } from './store';
import { getTools } from './tools';

export const PAY_LIVE = false;

export type Tier = 'free' | 'month' | 'year';
export type PlanState = { tier: Tier; at: number; demo?: boolean };
const FREE: PlanState = { tier: 'free', at: 0 };

export const PRICE = {
  month: { billed: '£6.99', per: 'a month', perDay: 'about 23p a day', apps: 10, edits: 10, swaps: 3 },
  year: { billed: '£39.99', per: 'a year', perMonth: '£3.33 a month', perDay: 'about 11p a day', apps: 20, edits: 10, swaps: 2, save: 'Save 52%' },
} as const;

/** ?pay=1 turns the pretend paywall on for this visit (kept for the session, so moving between screens keeps it). */
export function payDemo(): boolean {
  return LINK?.kept('pay', 'pay-demo', ['1'], '0') === '1';
}
/** Whether this build has pretend plans at all. Fixed when it is built, so the bundler leaves them out of the iPhone app. */
const PRETEND = !NATIVE && !PAY_LIVE;

/** Whether plans exist at all on this device right now. */
export const payOn = (): boolean => PAY_LIVE || payDemo();

const KEY = () => (PRETEND && payDemo() ? 'plan-demo' : 'plan');
export const getPlan = (): PlanState => read<PlanState>(KEY(), FREE);
export const usePlan = (): PlanState => useStore<PlanState>(KEY(), FREE);
export const appsAllowed = (t: Tier): number => (t === 'free' ? 1 : PRICE[t].apps);

/** Making one more app needs a plan: plans are on, and the library is already at its size. */
export function needsPlan(): boolean {
  if (!payOn()) return false;
  const p = getPlan();
  // A pretend plan on a test phone that already has more apps than any plan allows (Julian's own) never locks.
  if (PRETEND && payDemo() && p.demo && p.tier !== 'free') return false;
  return getTools().length >= appsAllowed(p.tier);
}

/** Changes asked for this month (counted for the plan page; never a surprise wall). */
const month = () => new Date().toISOString().slice(0, 7);
const EK = () => (PRETEND && payDemo() ? 'plan-demo-edits:' : 'plan-edits:') + month();
export const editsUsed = (): number => read<number>(EK(), 0);
export function countEdit(): void {
  if (payOn()) write(EK(), editsUsed() + 1);
}

/** Pretend buying, for ?pay=1 only. The real one comes with the App Store version (RevenueCat). */
export async function buy(tier: Exclude<Tier, 'free'>): Promise<boolean> {
  if (!PRETEND || !payDemo()) return false; // no store yet: only the pretend plan exists, and only with ?pay=1
  await new Promise((r) => setTimeout(r, 900));
  write(KEY(), { tier, at: Date.now(), demo: true } satisfies PlanState);
  return true;
}
export async function restore(): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 700));
  return getPlan().tier !== 'free';
}
/** Pretend cancelling (the real one happens in the iPhone's Settings). */
export const endDemo = (): void => {
  if (PRETEND && payDemo()) write(KEY(), FREE);
};

/** The first-app paywall shows once, when they come back from their first app (after they have used it). */
const FK = () => (PRETEND && payDemo() ? 'pay-demo-first' : 'pay-first');
export const firstSeen = (): boolean => read<boolean>(FK(), false);
export const markFirstSeen = (): void => write(FK(), true);

/** What a plan gives, in the order the paywall lists it. `year` marks the yearly extras. */
export const PERKS: { icon: string; text: (t: Exclude<Tier, 'free'>) => string; year?: boolean }[] = [
  { icon: 'grid', text: (t) => `Up to ${PRICE[t].apps} apps, anything you want` },
  { icon: 'pencil', text: (t) => `Change any app, ${PRICE[t].edits} times a month` },
  { icon: 'repeat', text: (t) => `Swap apps, ${PRICE[t].swaps} a month once full` },
  { icon: 'shield', text: () => 'If an app isn’t right, we fix it free' },
  { icon: 'bolt', text: () => 'New apps and features first', year: true },
  { icon: 'lock', text: () => 'Your price stays the same for life', year: true },
  { icon: 'trophy', text: () => 'A founding member badge', year: true },
  { icon: 'sparkle', text: () => 'Everything’s own icon and colours', year: true },
  { icon: 'chat', text: () => 'A vote on which apps come next', year: true },
];
