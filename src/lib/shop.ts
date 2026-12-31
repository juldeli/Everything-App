// The shop (22 December 2026, rows 6.1 and 6.2 of tests/launch.md): what there is to buy and what it costs, buying it, getting it
// back, what this phone has now, and Apple's own page for ending it. One small interface (Shop) with two makers:
//
//  - apple(): Apple's shop, through RevenueCat's plug-in. Only in the iPhone app, and only once plans are switched on there.
//  - pretend(): a stand-in, for ?pay=1 on the web link and for the tests. Nobody can be charged by it, and it is not in the
//    iPhone app.
//
// No price, period or free day on any screen is written in our code. They come from here, as the shop writes them for this buyer
// and in the buyer's own money, and what the shop does not say is not shown.
import { dayWay } from './units';
import { LINK } from '../config';
import { type PlanState, FREE, LIVE, PRETEND, getPlan } from './plan';

export type PlanId = 'month' | 'year';
export type Unit = 'day' | 'week' | 'month' | 'year';
export type Span = { n: number; unit: Unit };
export type Product = {
  plan: PlanId;
  price: string; // what the shop will charge, as it writes it: "£39.99", "39,99 €"
  amount: number; // the same as a number, for a day's price and the saving
  money: string; // GBP, EUR
  every: Span; // how often it is charged
  monthly: string; // the same by the month, as the shop writes it, or '' when it does not say
  free: Span | null; // free days first: only when the shop says that this person can have them
};
/** What is on the shelf. Which country's shop it is nobody asks: the block of key facts is there for every buyer (22 December 2026). */
export type Goods = { year?: Product; month?: Product };
/** How a try at buying ended. 'wait': somebody has to approve it first (a parent). 'shut': this phone may not buy. */
export type Bought = 'yes' | 'no' | 'wait' | 'away' | 'shut' | 'odd' | 'failed';

export interface Shop {
  /** What there is to buy, or null when the shop cannot be reached or has nothing. */
  goods(): Promise<Goods | null>;
  buy(plan: PlanId): Promise<Bought>;
  /** What this phone has, or null when the shop cannot be reached. `fresh`: asked again, not remembered from a moment ago. */
  state(fresh?: boolean): Promise<PlanState | null>;
  /** The same after looking through everything this person ever bought: the button "Restore purchases". */
  restore(): Promise<PlanState | null>;
  /** Whether Apple's own sheet, where a plan is ended or changed, can open over this app. If not, MANAGE_URL is followed as a link. */
  sheet(): boolean;
  /** Opens it, and comes back when it has closed. */
  manage(): Promise<void>;
  /** The name the shop knows this phone by, for our server to ask it the same question (supabase/functions/_shared/free.ts). */
  name(): Promise<string>;
}

/** The products, by the names they have in App Store Connect. They start with our own app's name there, so they can move with it. */
export const PRODUCT: Record<PlanId, string> = { month: 'com.juldeli.everything.monthly', year: 'com.juldeli.everything.yearly' };
/** Where Apple keeps a person's subscriptions, and what they pay with. Both are Apple's own addresses. */
export const MANAGE_URL = 'https://apps.apple.com/account/subscriptions';
export const BILLING_URL = 'https://apps.apple.com/account/billing';

/* ---------- Apple's, through RevenueCat ---------- */

/**
 * THE LEAD WRITES THIS ONE, from RevenueCat's page for the iPhone app (Project settings, API keys). It starts with appl_ and is
 * public by design: it can only do what a buyer can. Without it the shop cannot be reached, and every pay screen says so.
 */
export const SHOP_KEY = '';

// The plug-in's own types (@revenuecat/purchases-capacitor 15.4.0, read on 22 December 2026), cut down to what is used here. The
// plug-in is called by its name, as its own JavaScript does it, so the app needs nothing but its iPhone half.
type Item = {
  identifier: string;
  price: number;
  priceString: string;
  currencyCode: string;
  subscriptionPeriod: string | null;
  pricePerMonthString: string | null;
  introPrice: { price: number; periodNumberOfUnits: number; periodUnit: string } | null;
};
export type Sub = {
  purchaseDate: string;
  expiresDate: string | null;
  periodType: string;
  willRenew: boolean;
  unsubscribeDetectedAt: string | null;
  billingIssuesDetectedAt: string | null;
  gracePeriodExpiresDate: string | null;
  refundedAt: string | null;
};
export type Customer = { requestDate: string; subscriptionsByProductIdentifier: Record<string, Sub> };
export type Plugin = {
  configure(o: { apiKey: string; diagnosticsEnabled: boolean; deviceIdentifierCollectionMode: string }): Promise<void>;
  getProducts(o: { productIdentifiers: string[] }): Promise<{ products: Item[] }>;
  checkTrialOrIntroductoryPriceEligibility(o: { productIdentifiers: string[] }): Promise<Record<string, { status: number }>>;
  purchaseStoreProduct(o: { product: Item }): Promise<{ customerInfo: Customer }>;
  restorePurchases(): Promise<{ customerInfo: Customer }>;
  getCustomerInfo(): Promise<{ customerInfo: Customer }>;
  invalidateCustomerInfoCache(): Promise<void>;
  getAppUserID(): Promise<{ appUserID: string }>;
  addCustomerInfoUpdateListener(f: (c: Customer) => void): Promise<string>;
};

const time = (s: string | null | undefined): number => (s && Date.parse(s)) || 0;

/** "P1Y" and "P1M", the way the shop writes how often something is charged. */
export function spanOf(iso: string | null | undefined): Span | null {
  const m = /^P(\d+)([DWMY])$/.exec(iso || '');
  const unit = ({ D: 'day', W: 'week', M: 'month', Y: 'year' } as const)[(m?.[2] || '') as 'D'];
  return m && unit ? { n: Number(m[1]), unit } : null;
}

/** Free days: an opening price of nothing, and only when the shop has said that this person can have it (status 2, eligible). Not
 *  known counts as no, as RevenueCat asks: better a free day nobody was told of than one that never comes. */
export function freeOf(item: Item, status: number | undefined): Span | null {
  const i = item.introPrice;
  const unit = ({ DAY: 'day', WEEK: 'week', MONTH: 'month', YEAR: 'year' } as const)[(i?.periodUnit || '') as 'DAY'];
  return i && unit && i.price === 0 && i.periodNumberOfUnits > 0 && status === 2 ? { n: i.periodNumberOfUnits, unit } : null;
}

/** What the shop says about this person, as our own few facts (PlanState in plan.ts). Yearly ranks above Monthly: while a year still
 *  runs it is the plan, whatever else was bought; else the one that runs longest. */
export function stateOf(c: Customer): PlanState {
  const seen = time(c.requestDate);
  let best: PlanState = { ...FREE, seen };
  for (const plan of ['year', 'month'] as const) {
    const s = c.subscriptionsByProductIdentifier?.[PRODUCT[plan]];
    if (!s) continue;
    const at = time(s.purchaseDate);
    const late = !!s.billingIssuesDetectedAt;
    const back = time(s.refundedAt);
    const it: PlanState = {
      tier: plan,
      at,
      until: time(s.expiresDate),
      trial: s.periodType === 'TRIAL',
      // While a payment is late the shop says that it will not renew. That is not somebody ending it.
      renews: late || (s.willRenew && !s.unsubscribeDetectedAt),
      late,
      ...(late && s.gracePeriodExpiresDate ? { grace: time(s.gracePeriodExpiresDate) } : {}),
      refunded: back > 0 && back >= at, // money back for an older stretch does not end the one that runs now
      seen,
    };
    const end = (x: PlanState): number => (x.tier === 'free' || x.refunded ? 0 : Math.max(x.until || 0, x.grace || 0));
    if (best.tier === 'free' || (end(best) <= seen && end(it) > end(best))) best = it;
  }
  return best;
}

/** Why a purchase did not happen. The numbers are RevenueCat's (PURCHASES_ERROR_CODE). */
export function whyOf(e: unknown): Bought {
  const o = (e && typeof e === 'object' ? e : {}) as { code?: unknown; userCancelled?: unknown; data?: { userCancelled?: unknown } };
  const code = String(o.code ?? '');
  if (code === '1' || o.userCancelled === true || o.data?.userCancelled === true) return 'no';
  if (code === '20') return 'wait';
  if (code === '10' || code === '32' || code === '35') return 'away';
  if (code === '3') return 'shut';
  return 'failed';
}

function apple(tell: (s: PlanState) => void): Shop {
  let ready: Promise<{ p: Plugin }> | null = null;
  let sheet = false;
  const items = new Map<PlanId, Item>();
  // Set up the first time something is asked of it, never at the app's start: until somebody comes near a plan, nothing of
  // theirs has gone to the shop's side. No name is handed over, so RevenueCat makes one up; a plan bought under such a name is
  // shared by all the devices of one Apple Account, where one bought under a name of ours would leave the first device.
  // (The plug-in is handed on inside an object, never awaited itself: it answers to any name, "then" included.)
  const plugin = (): Promise<{ p: Plugin }> =>
    (ready ||= (async () => {
      const { registerPlugin, Capacitor } = await import('@capacitor/core');
      const p = registerPlugin<Plugin>('Purchases');
      const key = SHOP_KEY || (import.meta.env.MODE === 'tests-pay' ? 'appl_test' : '');
      if (!key) throw new Error('no key');
      await p.configure({ apiKey: key, diagnosticsEnabled: false, deviceIdentifierCollectionMode: 'MANUAL_ONLY' });
      // Told when anything changes: a parent said yes, a renewal went through, a plan was ended in Settings.
      void p.addCustomerInfoUpdateListener((c) => c && tell(stateOf(c))).catch(() => undefined);
      const shell = (Capacitor as unknown as { PluginHeaders?: { name: string; methods: { name: string }[] }[] }).PluginHeaders?.find((h) => h.name === 'EverythingShell');
      sheet = !!shell?.methods.some((m) => m.name === 'managePlan');
      return { p };
    })().catch((e) => {
      ready = null; // asked again next time
      throw e;
    }));
  const now = async (): Promise<PlanState> => stateOf((await (await plugin()).p.getCustomerInfo()).customerInfo);
  return {
    async goods() {
      try {
        const { p } = await plugin();
        const productIdentifiers = [PRODUCT.year, PRODUCT.month];
        const [{ products }, may] = await Promise.all([
          p.getProducts({ productIdentifiers }),
          p.checkTrialOrIntroductoryPriceEligibility({ productIdentifiers }).catch(() => ({}) as Record<string, { status: number }>),
        ]);
        const out: Goods = {};
        for (const plan of ['year', 'month'] as const) {
          const it = products.find((x) => x.identifier === PRODUCT[plan]);
          const every = spanOf(it?.subscriptionPeriod);
          if (!it || !every || !it.priceString) continue; // a plan the shop cannot fully price is not offered
          items.set(plan, it);
          out[plan] = { plan, price: it.priceString, amount: it.price, money: it.currencyCode, every, monthly: it.pricePerMonthString || '', free: freeOf(it, may[it.identifier]?.status) };
        }
        return out.year || out.month ? out : null;
      } catch {
        return null;
      }
    },
    async buy(plan) {
      try {
        const { p } = await plugin();
        const it = items.get(plan);
        if (!it) return 'away';
        const s = stateOf((await p.purchaseStoreProduct({ product: it })).customerInfo);
        if (s.tier !== 'free') return tell(s), 'yes';
        // Paid, and the plan is not in the answer yet: asked for once more before anybody is told so.
        const again = await now().catch(() => null);
        return again && again.tier !== 'free' ? (tell(again), 'yes') : 'odd';
      } catch (e) {
        return whyOf(e);
      }
    },
    async state(fresh) {
      try {
        // Ending the renewal on Apple's page is no purchase, so the plug-in would go on saying what it said five minutes ago.
        if (fresh) await (await plugin()).p.invalidateCustomerInfoCache().catch(() => undefined);
        return await now();
      } catch {
        return null;
      }
    },
    async restore() {
      try {
        return stateOf((await (await plugin()).p.restorePurchases()).customerInfo);
      } catch {
        return null;
      }
    },
    sheet: () => sheet,
    async manage() {
      try {
        const { registerPlugin } = await import('@capacitor/core');
        await registerPlugin<{ managePlan(): Promise<void> }>('EverythingShell').managePlan();
      } catch {
        window.open(MANAGE_URL, '_blank');
      }
    },
    async name() {
      try {
        return (await (await plugin()).p.getAppUserID()).appUserID;
      } catch {
        return '';
      }
    },
  };
}

/* ---------- the stand-in ---------- */

// ?pay=1 and, after it, &shop= with any of these, a comma between them, so that every case can be looked at:
//   fr, us    a buyer in France, or in the United States (nothing said: in the United Kingdom)
//   nofree    somebody who has had the free days already
//   slow      nothing comes back      none      a shop with nothing in it
//   stop      they close Apple's sheet      wait      a parent has to say yes      fail, away, shut      it does not go through
//   had       they have a plan already, bought before this phone, for "Restore purchases" to find
//   nonote    the phone may not show notes
const says = (what: string): boolean => (LINK?.says('shop') || '').split(',').includes(what);
export const noNotes = (): boolean => PRETEND && says('nonote');

function pretendGoods(): Goods | null {
  if (says('none')) return null;
  const [year, month, a, money] = says('fr') ? ['39,99 €', '6,99 €', '3,33 €', 'EUR'] : says('us') ? ['$39.99', '$6.99', '$3.33', 'USD'] : ['£39.99', '£6.99', '£3.33', 'GBP'];
  return {
    year: { plan: 'year', price: year, amount: 39.99, money, every: { n: 1, unit: 'year' }, monthly: a, free: says('nofree') || getPlan().tier !== 'free' ? null : { n: 3, unit: 'day' } },
    month: { plan: 'month', price: month, amount: 6.99, money, every: { n: 1, unit: 'month' }, monthly: month, free: null },
  };
}

const DAY = 86_400_000;
function pretend(tell: (s: PlanState) => void): Shop {
  const soon = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  const bought = (plan: PlanId): PlanState => {
    const at = Date.now();
    const free = plan === 'year' && !!pretendGoods()?.year?.free;
    return { tier: plan, at, until: at + (free ? 3 : plan === 'year' ? 365 : 30) * DAY, trial: free, renews: true, seen: at, demo: true };
  };
  let has: PlanState | null = null;
  return {
    goods: () => (says('slow') ? new Promise(() => undefined) : Promise.resolve(pretendGoods())),
    async buy(plan) {
      await soon(900);
      for (const [word, how] of [['stop', 'no'], ['wait', 'wait'], ['away', 'away'], ['shut', 'shut'], ['fail', 'failed']] as const) if (says(word)) return how;
      has = bought(plan);
      tell(has);
      return 'yes';
    },
    state: () => Promise.resolve(has),
    async restore() {
      await soon(700);
      if (says('away')) return null;
      return says('had') ? { ...bought('year'), trial: false, until: Date.now() + 200 * DAY } : (has ?? FREE);
    },
    sheet: () => false,
    manage: () => Promise.resolve(),
    name: () => Promise.resolve(''),
  };
}

/** A plan in each state it can be in, for ?pay=1&as=<name> to look at: the rows of the table in access() (plan.ts). */
export function pretendState(name: string, now = Date.now()): PlanState | null {
  const y = { tier: 'year' as const, demo: true, seen: now, renews: true };
  const all: Record<string, PlanState> = {
    never: FREE,
    trial: { ...y, trial: true, at: now - DAY, until: now + 2 * DAY },
    'trial-off': { ...y, trial: true, renews: false, at: now - DAY, until: now + 2 * DAY },
    'trial-over': { ...y, trial: true, renews: false, at: now - 5 * DAY, until: now - 2 * DAY },
    paid: { ...y, at: now - 40 * DAY, until: now + 325 * DAY },
    month: { ...y, tier: 'month', at: now - 10 * DAY, until: now + 20 * DAY },
    off: { ...y, renews: false, at: now - 40 * DAY, until: now + 325 * DAY },
    lapsed: { ...y, renews: false, at: now - 370 * DAY, until: now - 5 * DAY },
    late: { ...y, late: true, at: now - 367 * DAY, until: now - 2 * DAY },
    unpaid: { ...y, late: true, at: now - 385 * DAY, until: now - 20 * DAY },
    refunded: { ...y, refunded: true, at: now - 9 * DAY, until: now - 2 * DAY },
    offline: { ...y, at: now - 368 * DAY, until: now - 3 * DAY, seen: now - 9 * DAY },
    stale: { ...y, at: now - 378 * DAY, until: now - 13 * DAY, seen: now - 30 * DAY },
  };
  return Object.hasOwn(all, name) ? all[name] : null;
}

/* ---------- the one in use ---------- */

let made: Shop | null = null;
/** The shop this build has, or null when it sells nothing. `tell` hears what the shop says by itself. */
export function theShop(tell: (s: PlanState) => void): Shop | null {
  if (LIVE) return (made ||= apple(tell));
  if (PRETEND) return (made ||= pretend(tell));
  return null;
}
/** What the stand-in has, at once, so that a screen it opens is whole from the first moment. */
export const goodsAtOnce = (): Goods | null => (PRETEND && !says('slow') ? pretendGoods() : null);

/* ---------- how it is said ---------- */

const some = (s: Span): string => (s.n === 1 ? s.unit : `${s.n} ${s.unit}s`);
/** "a year", "a month", "every 3 months". */
export const each = (p: Product): string => (p.every.n === 1 ? `a ${p.every.unit}` : `every ${some(p.every)}`);
/** "3 days free", or '' when this person cannot have any. */
export const freeDays = (p: Product | undefined): string => (p?.free ? `${p.free.n} ${p.free.unit}${p.free.n === 1 ? '' : 's'} free` : '');
/** "3 days free, then £39.99 a year": always what will be charged, never a part of it. */
export const inFull = (p: Product): string => (p.free ? `${freeDays(p)}, then ` : '') + `${p.price} ${each(p)}`;

const DAYS: Record<Unit, number> = { day: 1, week: 7, month: 365 / 12, year: 365 };
export const daysOf = (s: Span): number => s.n * DAYS[s.unit];

/** Another amount written the way the shop wrote this one: "39,99 €" and 0.1096 give "0,11 €". */
export function moneyLike(price: string, amount: number): string {
  const m = /\d(?:[\d.,\s\u00a0\u202f\u2019']*\d)?/.exec(price);
  if (!m) return '';
  // Two figures after a dot or a comma are the small money; three are thousands.
  const small = /([.,])\d{2}$/.exec(m[0]);
  const text = amount.toFixed(small ? 2 : 0);
  return price.slice(0, m.index) + (small ? text.replace('.', small[1]) : text) + price.slice(m.index + m[0].length);
}
/** "about 11p a day", or '' when it is too little to say in that money. */
export function byDay(p: Product): string {
  const a = p.amount / daysOf(p.every);
  if (!(a > 0)) return '';
  if (a < 0.995 && (p.money === 'GBP' || p.money === 'USD')) return `about ${Math.max(1, Math.round(a * 100))}${p.money === 'GBP' ? 'p' : '¢'} a day`;
  const t = moneyLike(p.price, a);
  return /[1-9]/.test(t) ? `about ${t} a day` : '';
}
/** "Save 52%": a year against twelve single months, never rounded up. '' when there is nothing to save or nothing to compare. */
export function saving(g: Goods | null): string {
  const { year: y, month: m } = g || {};
  if (!y || !m || y.money !== m.money) return '';
  const off = Math.floor((1 - y.amount / daysOf(y.every) / (m.amount / daysOf(m.every))) * 100);
  return off >= 5 ? `Save ${off}%` : '';
}

/** The day money is taken for the first time. */
export const firstCharge = (p: Product, from = Date.now()): number => from + (p.free ? daysOf(p.free) * 86_400_000 : 0);
/** The day by which free days have to be ended for nothing to be paid. Apple may take the money in their last 24 hours, and asks for
 *  a plan to be ended a day ahead, so "Cancel before" names the day before the last one. */
export const lastFree = (ends: number): number => ends - 86_400_000;
/** When we remind them: a day after the free days began (or a third of the way, where they are fewer than three). */
export const remindAt = (began: number, ends: number): number => Math.min(began + 86_400_000, began + (ends - began) / 3);

/**
 * The moment every pay screen counts from (22 December 2026, row 6.2): one for the whole visit, so the day of the reminder, the last moment to
 * cancel and the day of the charge are the same on each of them. It moves on after ten minutes, and as a new day begins.
 */
let from = 0;
export function payNow(): number {
  const t = Date.now();
  if (t - from > 600_000 || t < from || new Date(t).getDate() !== new Date(from).getDate()) from = t;
  return from;
}
/** "24 December, 17:28": a moment, for "Cancel before". `long` has the day of the week in it. */
export const momentOf = (t: number, long = false): string => `${long ? dayOf(t) : dayOf(t).replace(/^[A-Z][a-z]+day,? /, '')}, ${new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`.replace(/, /, ',\u00a0');

/** "Friday 25 December", with the year when it is not this one and more than two months away: on 30 December "1 January" is plain. The number and the month never part at the end of a line. */
export const dayOf = (t: number, now = Date.now()): string => {
  const d = new Date(t);
  const far = d.getFullYear() !== new Date(now).getFullYear() && Math.abs(t - now) > 60 * 86_400_000;
  return d
    .toLocaleDateString(dayWay(), far ? { day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'long', day: 'numeric', month: 'long' })
    .replace(',', '')
    .replace(/(\d) (?=[A-Z])/, '$1\u00a0');
};
