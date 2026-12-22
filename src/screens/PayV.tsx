// The paywalls. Two of them ship (Julian's picks of round 2, 20 December 2026; Apple's side of them 22 December, row 6.2 of
// tests/launch.md):
//
//   A, colour sheet: after the first app. Their app floats on its own colour; the words sit on a white sheet rising over it.
//                    One screen says what they are safe from and what it will cost, then the two plans.
//   C, big choice:   for one app more. One page; their app with two more fanned behind it, and the plans as one big switch.
//
// On the web link, behind ?pay=1&v=a, b or c, the ones he chose from can still be seen: B (midnight), and the page before A's
// two ("You just made ..."). They are not in the iPhone app, and neither is the older paywall in Pay.tsx.
//
// WHAT EVERY PAY SCREEN KEEPS TO (measured by tests/pay.py): the price with the largest letters is the one that will be charged.
// Free days are named only when the shop says this person can have them, and always with what follows: "3 days free, then £39.99 a
// year". A day's price and the saving are smaller and lower down. The line by the button names the price and says that it renews.
// "Not now" is there in words from the first moment, 44 points, and goes straight back: nothing is offered after a no. Every price
// comes from the shop (lib/shop.ts); while it is on its way there is a quiet space for it, and after ten seconds "Try again".
//
// And from the rounds before (tests/run.py, pay_versions): 40 words at most, not counting the line by the button and the links;
// coral only on Continue and the saving; no scrolling on the smallest iPhone; pictures never stretched.
import '../pay2.css';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { LINK, NATIVE, PRIVACY_URL } from '../config';
import { EXAMPLES, exampleImg } from '../lib/examples';
import { feels } from '../lib/feel';
import { appOf } from '../lib/first';
import { TOP_TEN } from '../lib/top-ten';
import { exampleScreen } from '../lib/example-tops';
import { takeWish } from '../lib/make';
import { HOLDS, buy, counted, getAccess, getGoods, keeps, knownGoods, payDemo, payOn, restorePlan } from '../lib/plan';
import { fixUsed, tellServer } from '../lib/try';
import { type Bought, type Goods, type PlanId, type Product, byDay, dayOf, each, firstCharge, freeDays, inFull, lastFree, momentOf, payNow, remindAt, saving } from '../lib/shop';
import { haptic } from '../lib/native';
import { go, parseHash } from '../lib/router';
import { sfx } from '../lib/sound';
import { getTools, useTools } from '../lib/tools';
import { useAppPage } from '../lib/plans';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { Sheet, appEl, toast } from '../ui/kit';
import { AppPeek, useLook } from './Home';
import { useCalmFrame } from './Journey';
import { PageText } from './Page';

export type V = 'a' | 'b' | 'c';
/** Rough lightness of a colour, 0 to 1: an app whose accent is near black or white tints the picture grey instead. */
const lumOf = (h: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
export const NAME: Record<PlanId, string> = { month: 'Monthly', year: 'Yearly' };

/** The paywall for this place: A after the first app, C for one more. On the web link ?v=a|b|c asks for another for the visit,
 *  ?v=0 for the older one ('' here, the tests' way to it), and ?pay=0 ends the test. */
export function payVersion(w = 'first'): V | '' {
  const ships: V = w === 'more' ? 'c' : 'a';
  if (NATIVE || !LINK) return ships;
  // A link with the switch and no version means what ships again (the review: a deck link's ?v=b stuck for the tab).
  if (LINK.says('pay') === '1' && LINK.says('v') === null) LINK.forget('pay-v');
  const s = LINK.kept('v', 'pay-v', ['a', 'b', 'c', '0']);
  return s === '0' ? '' : s === 'a' || s === 'b' || s === 'c' ? s : ships;
}
/** Whether a link asked for this one by name: then every page it ever had is shown (the web link only). */
export const askedFor = (): boolean => !NATIVE && !!LINK?.kept('v', 'pay-v', ['a', 'b', 'c', '0']);

/* ---------- what every pay screen does the same way ---------- */

/** Leave the paywall: back to their apps, at once. Nothing is offered after a no (Julian, 21 December; Apple turns some down). */
export const notNow = (w: string): void => {
  sfx('back');
  track('pay_not_now', { w, fix: fixUsed() });
  takeWish(); // a wish left here must never start a build later by itself
  go('', undefined, true);
  // Said only when it is so: their app is kept, and stays shut until there is a plan (KEEPS in lib/plan.ts).
  if (w === 'first' && keeps() === 'none' && getTools().length === 1) toast('Saved. Unlock it any time.');
};

const NO_APPLE = 'We could not reach Apple. Check your connection and try again';
/** "Restore purchases", with an answer whatever comes of it (row 6.1). True when there is a plan again. */
export async function sayRestore(): Promise<boolean> {
  sfx('tap');
  const how = await restorePlan();
  toast(how === 'back' ? 'Your plan is back' : how === 'on' ? 'Your plan is on' : how === 'none' ? 'There is no plan to restore on this Apple Account' : NO_APPLE);
  const ok = how === 'back' || how === 'on';
  if (ok) void tellServer();
  return ok;
}
/** What to say when buying did not happen. A no to Apple's own sheet is an answer, so nothing is said to it. */
const WHY_NOT: Record<Exclude<Bought, 'yes' | 'no'>, string> = {
  wait: 'It needs a yes from a parent or carer. Your plan starts by itself when it comes',
  away: NO_APPLE,
  shut: 'Buying is switched off in this phone’s settings',
  odd: 'Your plan is not here yet. Tap Restore purchases in a minute',
  failed: 'That did not go through. Please try again',
};

/** What the shop has for a pay screen. Nothing yet: a quiet space. Nothing after ten seconds, or an empty shop: `lost`. What was known already
 *  shows at once and is asked for again behind it, so the price and the free days are always the shop's word for this visit, never one of ours
 *  from before (22 December 2026, row 6.2). */
export function useGoods(): { goods: Goods | null; lost: boolean; again: () => void } {
  const [goods, setGoods] = useState<Goods | null>(knownGoods);
  const [lost, setLost] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let here = true;
    setLost(false);
    const had = !!goods;
    const late = window.setTimeout(() => here && !had && setLost(true), 10_000);
    void getGoods().then((g) => {
      window.clearTimeout(late);
      if (!here || (had && !g)) return; // no signal just now: what it said a moment ago stands
      setGoods(g); // an answer that comes after all is still taken
      setLost(!g);
    });
    return () => {
      here = false;
      window.clearTimeout(late);
    };
  }, [tries]); // eslint-disable-line react-hooks/exhaustive-deps
  return { goods, lost, again: () => setTries((n) => n + 1) };
}

/** `of`: the app they came from, when it was to change it (w=fix): the page after paying takes them back to that. `leave`: how the page
 *  goes once there is a plan, when it does more than give way to the next one (Still, below). */
export function useBuy(w: string, goods: Goods | null, of = '', leave?: (then: () => void) => Promise<void>) {
  const [want, setWant] = useState<PlanId>('year'); // yearly is on, monthly is seen first (Julian's anchor)
  const tier: PlanId = goods && !goods[want] ? (goods.year ? 'year' : 'month') : want;
  const [busy, setBusy] = useState(false);
  const pick = (t: PlanId) => {
    if (t === tier) return;
    sfx('tap');
    setWant(t);
    track('pay_plan', { tier: t, w });
  };
  const start = async () => {
    if (busy || !goods?.[tier]) return;
    setBusy(true);
    track('pay_buy', { tier, w, demo: payDemo() ? 1 : 0, fix: fixUsed() });
    const how = await buy(tier);
    if (how !== 'yes' || !leave) setBusy(false);
    if (how === 'no') return;
    if (how !== 'yes') return toast(WHY_NOT[how]);
    // They may have left with Not now while it was busy: never drag them back (the audit, 20 Dec).
    const on = () => void (location.hash.startsWith('#/pay') && go('pay', { w: 'done', ...(w === 'fix' && of ? { t: of } : {}) }, true));
    if (leave) await leave(on);
    else on();
  };
  return { tier, pick, start, busy };
}

/** "Not now", in words, there from the first moment and as big as a finger. */
export function NotNow({ w }: { w: string }) {
  return (
    <button type="button" className="pv-x" onClick={() => notNow(w)}>
      Not now
    </button>
  );
}

/** The three links every pay screen has, by their full names. The terms are ours, read here (screens/Page.tsx). */
export function Legal() {
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const back = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await sayRestore();
    setBusy(false);
    if (ok && location.hash.startsWith('#/pay')) go('', undefined, true);
  };
  return (
    <div className="pv-legal">
      <button type="button" disabled={busy} onClick={() => void back()}>
        Restore purchases
      </button>
      <button type="button" onClick={() => (sfx('tap'), setTerms(true))}>
        Terms of Use
      </button>
      <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
        Privacy Policy
      </a>
      <Sheet open={terms} onClose={() => setTerms(false)} title="Terms of Use" full>
        <PageText id="terms" />
      </Sheet>
    </div>
  );
}

const short = (t: number): string => dayOf(t).replace(/^[A-Z][a-z]+day /, '');
const renews = (p: Product): string => `Renews every ${p.every.n === 1 ? p.every.unit : `${p.every.n} ${p.every.unit}s`} until you cancel.`;
/**
 * The key facts, in one block beside the button for every buyer (row 6.6), in the words decided for them. The law in the United Kingdom
 * asks for it; nobody is asked which country's shop they are in, so everyone reads the same (22 December 2026). A line is there only when it is so for this plan: nothing about free days for somebody who cannot have any, and no reminder where
 * we send none.
 */
export function factsOf(p: Product, now = payNow()): string[] {
  const charge = firstCharge(p, now);
  const change = ['of starting', ...(p.free ? ['of the first charge'] : []), ...(p.every.unit === 'year' ? ['of each yearly renewal'] : [])].map((x) => 'within 14 days ' + x);
  return [
    `${NAME[p.plan]}: up to ${HOLDS[p.plan].apps} apps kept.`,
    `${inFull(p)}${p.every.unit === 'year' && p.monthly ? ` (that is ${p.monthly} a month)` : ''}. First charge ${p.free ? `on ${short(charge)}` : 'today'}.`,
    `${renews(p)} The least you will pay is ${p.price}.`,
    `Cancel any time in Your plan or in your Apple subscriptions.${p.free ? ` Cancel before ${momentOf(lastFree(charge))} and you pay nothing.` : ''} No notice period.`,
    ...(p.free ? [`We remind you with a note on this phone, if you allow it, on ${short(remindAt(now, charge))}.`] : []),
    `You can change your mind ${change.length > 1 ? `${change.slice(0, -1).join(', ')} and ${change[change.length - 1]}` : change[0]}. Details in the Terms.`,
  ];
}

/** By the button wherever a plan can be bought: what it costs, that it renews, and how to end it. */
function Terms({ p }: { p?: Product }) {
  if (!p) return <p className="pv-small pv-terms">{'\u00a0'}</p>;
  return (
    <div className="pv-small pv-terms pv-facts" role="group" aria-label="Key facts">
      {factsOf(p).map((t) => (
        <p key={t}>{t} </p>
      ))}
    </div>
  );
}

/**
 * What each plan has to say or to show, in one place: that of the chosen one, and that of the other unseen behind it. So there is always
 * room for the taller, and choosing a plan moves nothing under the finger (22 December 2026: for a buyer in the United Kingdom the two
 * plans went down by 95 points with Monthly, whose key facts are shorter). `stand`: where the shorter stands in that room. The words by
 * the button stand at its foot, and the two plans fill it.
 */
function Both({ goods, tier, stand = 'start', children }: { goods: Goods | null; tier: PlanId; stand?: 'start' | 'end' | 'stretch'; children: (p: Product | undefined, chosen: boolean) => ReactNode }) {
  const other = goods?.[tier === 'year' ? 'month' : 'year'];
  const cell = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' };
  const at = { ...cell, gridArea: '1 / 1', alignSelf: stand };
  return (
    <div className="pv-both" style={cell}>
      <div style={at}>{children(goods?.[tier], true)}</div>
      {other && (
        <div style={{ ...at, visibility: 'hidden' }} aria-hidden="true">
          {children(other, false)}
        </div>
      )}
    </div>
  );
}

/** Their app as the picture: its own colours, the top of it running in a phone, nothing laid over it. */
function Hero({ tool, wish, size }: { tool?: Tool; wish?: string; size: 'big' | 'mid' | 'small' }) {
  const ex = wish ? exFor(wish) : undefined;
  if (ex)
    return (
      <div className={cx('pv-hero', 'is-' + size)} style={{ ['--hbg' as string]: ex.glow }}>
        <span className="pv-phone" data-phone>
          <span className="pv-shot" style={{ background: exampleScreen(ex.key) }}>
            <i style={{ backgroundImage: `url(${exampleImg(ex.key)})` }} />
          </span>
        </span>
      </div>
    );
  return tool ? <AppHero tool={tool} size={size} /> : <div className={cx('pv-hero', 'is-' + size)} />;
}

function AppHero({ tool, size }: { tool: Tool; size: 'big' | 'mid' | 'small' }) {
  const look = useLook(tool);
  return (
    <div className={cx('pv-hero pv-apphero', 'is-' + size)} style={{ ['--hbg' as string]: !look.app ? '#d1d1d6' : lumOf(look.acc) < 0.08 || lumOf(look.acc) > 0.85 ? (lumOf(look.bg) > 0.85 ? '#c7c7cc' : look.bg) : look.acc }}>
      {look.app && <AppPeek tool={tool} n={0} />}
    </div>
  );
}

function Go({ onClick, busy, off, label = 'Continue' }: { onClick: () => void; busy?: boolean; off?: boolean; label?: string }) {
  return (
    <button type="button" className="pv-go" disabled={busy || off} onClick={onClick}>
      {busy ? 'One moment…' : label}
    </button>
  );
}

/** The thing a wish asks for, without "make me a" before it or a full stop after it. A wish from the new first screens has a second
 *  line, what they said about themselves ("In my own words: ..."): a pay screen only ever sees the first (appOf, lib/first.ts). */
const thingOf = (wish: string): string =>
  appOf(wish)
    .trim()
    .replace(/^(make me|make|build me|build|create|i want|i need|give me)\s+/i, '')
    .replace(/^an?\s+/i, '')
    .replace(/[.!?\s]+$/, '');
/** "Make your sourdough log" only when the wish is a short name for a thing; a sentence ("i want an app that…",
 *  "track my water") gets a plain heading (the audit, 20 Dec: "Make your i want an…"). */
export const wishHead = (wish: string): string => {
  const w = thingOf(wish);
  const words = w.split(/\s+/).filter(Boolean);
  if (!words.length || words.length > 3 || /^(i|my|me|track|help|log|count|keep|an?|the|to|for|with|that)$/i.test(words[0])) return 'Make your next app';
  return 'Make your ' + w.toLowerCase();
};

/** The example a wish came from: the top ten in Make another, or the first screen's examples. */
export const exFor = (wish: string) => [...TOP_TEN, ...EXAMPLES].find((e) => thingOf(e.words).toLowerCase() === thingOf(wish).toLowerCase());
const NO_TOOL = { id: '', name: '', look: {}, cfg: {}, def: '' } as unknown as Tool;
/** The colour behind their app: its accent, or its page colour when the accent is near black or white. */
function useHeroColour(tool?: Tool, wish?: string): string {
  const look = useLook(tool || NO_TOOL);
  const html = useAppPage(tool?.id || '');
  const ex = wish ? exFor(wish) : undefined;
  if (ex) return ex.glow;
  if (!tool || !look.app) return '#8e8e93';
  if (lumOf(look.acc) >= 0.08 && lumOf(look.acc) <= 0.85) return look.acc;
  // A black-and-white app (the calorie app) takes the colour its example on the first screen glows in.
  const key = /KEY\s*=\s*'([a-z]+):v\d/.exec(html)?.[1];
  const kex = key ? EXAMPLES.find((e) => e.key === 'kit-' + (key === 'cards' ? 'flashcards' : key)) : undefined;
  if (kex) return kex.glow;
  return lumOf(look.bg) > 0.85 ? '#8e8e93' : look.bg;
}

/** Both plans side by side with their prices inside, Monthly first, Yearly raised and on. The chosen one's price has the largest
 *  letters on the page, and in those "39,99 € a year" needs a second line on an iPhone 390 wide: as high with either plan (Both). */
function BigSwitch({ goods, tier, pick }: { goods: Goods | null; tier: PlanId; pick: (t: PlanId) => void }) {
  return (
    <Both goods={goods} tier={tier} stand="stretch">
      {(p, chosen) => <Cards goods={goods} tier={p && !chosen ? p.plan : tier} pick={pick} />}
    </Both>
  );
}

/** Until the shop has answered, a soft bar stands where each price will be. */
function Cards({ goods, tier, pick }: { goods: Goods | null; tier: PlanId; pick: (t: PlanId) => void }) {
  const save = saving(goods);
  const card = (t: PlanId) => {
    const p = goods?.[t];
    if (goods && !p) return null; // the shop has only the other one
    return (
      <button type="button" key={t} data-plan={t} aria-pressed={tier === t} disabled={!goods} onClick={() => pick(t)}>
        <span className="pv-big-name">{NAME[t]}</span>
        {p ? (
          <>
            <span className="pv-big-price">
              <b data-price={tier === t ? 'billed' : 'other'}>{p.price}</b> <i>{each(p)}</i>
            </span>
            {p.free && <span className="pv-big-free">{freeDays(p)}</span>}
            <span className="pv-big-day">{byDay(p)}</span>
            {t === 'year' && save && <em>{save}</em>}
          </>
        ) : (
          <span className="pv-wait" aria-hidden="true" />
        )}
      </button>
    );
  };
  return (
    <div className={cx('pv-big', 'is-' + tier, goods && !(goods.year && goods.month) && 'is-one')} role="group" aria-label="Plan" aria-busy={!goods || undefined}>
      {card('month')}
      {card('year')}
    </div>
  );
}

/** Their app with two more apps fanned behind it: what a plan gives, without saying it. The one they asked for stands in front when we
 *  have a picture of it. (With words of their own nothing did: a hole between two phones, until 22 December 2026.) */
function Fan({ tool, wish }: { tool?: Tool; wish?: string }) {
  const have = (tool?.name || '') + ' ' + appOf(wish || '');
  const two = TOP_TEN.filter((e) => !e.tags.some((t) => have.toLowerCase().includes(t))).slice(0, 2);
  const ex = wish ? exFor(wish) : undefined;
  const pic = (key: string) => (
    <span className="pv-shot" style={{ background: exampleScreen(key) }}>
      <i style={{ backgroundImage: `url(${exampleImg(key)})` }} />
    </span>
  );
  return (
    <div className="pv-fan" aria-hidden="true">
      <div className="pv-fan-in">
        {two.map((e, i) => (
          <span key={e.key} className={cx('pv-fan-card', i ? 'is-r' : 'is-l')} data-phone>
            {pic(e.key)}
          </span>
        ))}
        <span className="pv-fan-card is-mid" data-phone>{ex ? pic(ex.key) : tool ? <AppPeek tool={tool} n={0} /> : null}</span>
      </div>
    </div>
  );
}

/** What they are safe from, and what it will cost: the one screen before the plans (orders C6 and D, 21 December: 3 days free on
 *  Yearly, Cal AI's way). Only for somebody the shop will give the free days to. Each line has its real day (22 December 2026): today, the
 *  reminder (booked by remindTrial in lib/plan.ts, by the same sum), the last moment to cancel, and the day it charges. [icon, day, words] */
const safeOf = (p: Product, now = payNow()): [string, string, string][] => {
  const charge = firstCharge(p, now);
  return [
    ['check', 'Today', 'No payment due now'],
    ['bell', short(remindAt(now, charge)), 'We’ll remind you'],
    ['clock', '', `Cancel before ${momentOf(lastFree(charge))} and you pay nothing`],
    ['repeat', short(charge), 'First charge'],
  ];
};
const costHead = (p: Product): string => `${keeps() === 'none' ? 'Keep it' : 'Keep more'}, free for ${freeDays(p).replace(/ free$/, '')}`;
/** The app these pages are about: the newest one that counts. A small one of ours that is open to everybody (SMALL_OPEN, lib/plan.ts) is
 *  never what is being sold, unless it is all there is. */
const newest = (tools: Tool[], own = counted(tools)): Tool | undefined => own[own.length - 1] || tools[tools.length - 1];
export function RunUp({ v, p, onNext }: { v: V; p: Product; onNext: () => void }) {
  const tools = useTools();
  const app = newest(tools);
  const hc = useHeroColour(app);
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1', 'pv-runup')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <NotNow w="first" />
        <Hero tool={app} size="big" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">{costHead(p)}</h1>
          <ul className="pv-perks">
            {safeOf(p).map(([icon, on, text]) => (
              <li key={icon}>
                <span className="pv-tile">
                  <LineIcon name={icon} size={18} />
                </span>
                <span>
                  {on && <span className="pv-on">{on}</span>}
                  {text}
                </span>
              </li>
            ))}
          </ul>
          <p className="pv-sub pv-cost">
            {freeDays(p)}, then <b data-price="billed">{p.price}</b> {each(p)}
          </p>
        </div>
        <div className="pv-foot">
          <Go onClick={() => (sfx('pick'), onNext())} />
          <Legal />
        </div>
      </div>
    </div>
  );
}

const PLANS = 'Keep your apps';
const LOST = 'We could not get the prices from Apple. Check your connection and try again.';
/** Under the two plans, the chosen one in a line. How many apps it holds stands in the key facts. */
const planLine = (p: Product | undefined): string => (p ? `${inFull(p)}.` : '\u00a0');
function ChosenLine({ goods, tier, whole }: { goods: Goods | null; tier: PlanId; whole?: boolean }) {
  const say = (p: Product | undefined) => (whole ? planLine(p).replace(p?.price || '', (x) => x.replace(/\s/g, '\u00a0')) : planLine(p)); // `whole`: "39,99 €" never parts at the end of a line
  return (
    <Both goods={goods} tier={tier}>
      {(p, chosen) =>
        chosen ? (
          <p className="pv-sub pv-plansub" key={tier + !!p}>
            {say(p)}
          </p>
        ) : (
          <p className="pv-sub" style={{ fontSize: 15, textWrap: 'balance' }}>
            {say(p)}
          </p>
        )
      }
    </Both>
  );
}

/** The plans: on A's sheet, or as C's one page. */
export function PlansV({ v, w, wish, tool, head }: { v: V; w: string; wish?: string; tool?: Tool; head?: string }) {
  const { goods, lost, again } = useGoods();
  const { tier, pick, start, busy } = useBuy(w, goods, tool?.id);
  const tools = useTools();
  const app = tool || newest(tools);
  const hc = useHeroColour(wish ? undefined : app, wish);
  const p = goods?.[tier];
  const facts = !!goods;
  const title = head || (wish ? wishHead(wish) : v === 'c' && app ? 'Keep more apps like this' : PLANS);
  const middle = (
    <>
      <h1 className="pv-h">{title}</h1>
      {lost && !goods ? (
        <p className="pv-sub pv-lost" role="alert">
          {LOST}
        </p>
      ) : (
        <>
          <BigSwitch goods={goods} tier={tier} pick={pick} />
          {/* On C the key facts say the same right under it, and the room is their app's. */}
          {v !== 'c' && <ChosenLine goods={goods} tier={tier} />}
        </>
      )}
    </>
  );
  const foot = (
    <div className="pv-foot">
      {!(lost && !goods) && (
        <Both goods={goods} tier={tier} stand="end">
          {(x) => <Terms p={x} />}
        </Both>
      )}
      {lost && !goods ? <Go label="Try again" onClick={() => (sfx('tap'), again())} /> : <Go onClick={() => void start()} busy={busy} off={!p} />}
      <Legal />
    </div>
  );
  if (v === 'c')
    return (
      <div className={cx('scr pv', 'pv-c', 'pv-p2', facts && 'has-facts')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
        <NotNow w={w} />
        <Fan tool={app} wish={wish} />
        <div className="pv-stack">{middle}</div>
        {foot}
      </div>
    );
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p2', facts && 'has-facts')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <NotNow w={w} />
        <Hero tool={app} wish={wish} size="mid" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">{middle}</div>
        {foot}
      </div>
    </div>
  );
}

/* ---------- only on the web link, for whoever asks for one by name (?v=a or b): the page A and B once began with ---------- */

/** What Yearly gives, as rows with icons in their app's colour (A) or as big numbers (B). Only what this build does. */
const PERKS: { icon: string; big: string; text: string; label: string }[] = [
  { icon: 'grid', big: String(HOLDS.year.apps), text: `Keep up to ${HOLDS.year.apps} apps`, label: 'apps' },
  { icon: 'pencil', big: String(HOLDS.year.edits), text: `Change any app ${HOLDS.year.edits} times a month`, label: 'changes a month' },
  { icon: 'repeat', big: String(HOLDS.year.swaps), text: `Swap ${HOLDS.year.swaps} apps a month once full`, label: 'swaps a month' },
];

export function FirstV({ v, onNext }: { v: V; onNext: () => void }) {
  const tools = useTools();
  const app = newest(tools);
  const hc = useHeroColour(app);
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <NotNow w="first" />
        <Hero tool={app} size="big" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">{app ? `You just made ${app.name}` : 'Your app is ready'}</h1>
          {v === 'a' ? (
            <ul className="pv-perks">
              {PERKS.map((p) => (
                <li key={p.icon}>
                  <span className="pv-tile">
                    <LineIcon name={p.icon} size={18} />
                  </span>
                  {p.text}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="pv-nums">
              {PERKS.map((p) => (
                <li key={p.icon}>
                  <b>{p.big}</b>
                  <span>{p.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="pv-foot">
          <Go label="See plans" onClick={() => (sfx('pick'), onNext())} />
          <Legal />
        </div>
      </div>
    </div>
  );
}

/* ---------- the run-up to the price with a feel of its own (?feel=runup; order H, 22 December 2026) ----------

   From an alarm app called Kairo: the page stands still and only the words move, and what is promised is shown as real days. One
   frame (Still) holds every page after the first app: the same phone in the same place at the same size, a sheet of one height, the
   same button and the same small row under it. The order, the prices, their sizes and what each page says are those of the pages
   above; the two days are the only words added. Only the key facts for the United Kingdom need more room than the sheet has: there
   its edge comes up over the phone together with the words, and the button and the row stay where they are.

   Its look is in feelc.css, fetched only with the switch. None of it is in the iPhone app: FEEL is a no, fixed when that is built,
   and whoever uses any of this asks FEEL first, so the bundler leaves all of it out. */
export const FEEL = import.meta.env.VITE_NATIVE !== '1' && feels('runup');

/** Its look: null while that is on its way, and false when it could not be fetched, so that today's pages show instead. */
let dressed: boolean | null = FEEL ? null : false;
const LOOK = FEEL ? import('../feelc.css').then(() => (dressed = true), () => (dressed = false)) : null;
export function useStill(): boolean | null {
  const [on, setOn] = useState(dressed);
  useEffect(() => void (on === null && LOOK?.then(setOn)), [on]);
  return on;
}

const TURN = 320; // from one page's words to the next
const COME = 460; // the paywall comes, and goes when there is a plan
const SETTLE = 'cubic-bezier(.32, .72, 0, 1)'; // for what travels and stops: the same as our changes of screen
const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (y: number): string => `translateY(${y}px)`;
/** How far something is from its place at this moment, when it is still on its way there. */
const off = (e: Element): DOMMatrix => new DOMMatrix(getComputedStyle(e).transform);

/** The moment the pay screens count from, and again when the day has changed while the page is up: no day on it is ever yesterday's. */
function useNow(): number {
  const [now, setNow] = useState(payNow);
  useEffect(() => {
    const again = () => void (document.hidden || setNow(payNow()));
    const night = window.setTimeout(again, new Date(now).setHours(24, 0, 0, 500) - Date.now());
    document.addEventListener('visibilitychange', again);
    return () => {
      window.clearTimeout(night);
      document.removeEventListener('visibilitychange', again);
    };
  }, [now]);
  return now;
}

export type Step = 'app' | 'cost' | 'plans';

/** `year`: the plan with free days in it, for the page that says what it will cost (it is only among the steps when there is one). */
export function Still({ w, steps = ['plans'], year, tool, head = PLANS }: { w: string; steps?: Step[]; year?: Product; tool?: Tool; head?: string }) {
  useCalmFrame(); // before anything is measured: the page's own letters come with it, and the pay page (Pay.tsx) asks for it after this
  const box = useRef<HTMLDivElement>(null);
  const { goods, lost, again } = useGoods();
  const { tier, pick, start, busy } = useBuy(w, goods, tool?.id, (then) => grows(box.current, then));
  const tools = useTools();
  const app = tool || newest(tools);
  const look = useLook(app || NO_TOOL);
  const hc = useHeroColour(app);
  const now = useNow();
  const [n, setN] = useState(0);
  const turned = useStand(box, n);
  // While their app is still a picture on its way into the phone (comes, below), the app in the phone waits.
  const [blank, setBlank] = useState(() => !!coming);
  useEffect(() => void coming?.landed.then(() => setBlank(false)), []);
  const p = goods?.[tier];
  const none = lost && !goods;
  const step = steps[n];
  const next = () => {
    if (step !== 'plans') {
      sfx('pick');
      setN(n + 1);
    } else if (none) {
      sfx('tap');
      again();
    } else if (performance.now() - turned.current > TURN) {
      // The button is the same one on every page, so the second half of a double tap would land on it: nothing is bought before the
      // words that say what it costs have arrived.
      void haptic('medium');
      void start();
    }
  };
  const words: Record<Step, () => ReactNode> = {
    app: () => (
      <>
        <h1 className="pv-h">{app ? `You just made ${app.name}` : 'Your app is ready'}</h1>
        <ul className="pv-perks">
          {PERKS.map((x) => (
            <li key={x.icon}>
              <span className="pv-tile">
                <LineIcon name={x.icon} size={18} />
              </span>
              {x.text}
            </li>
          ))}
        </ul>
      </>
    ),
    cost: () =>
      year && (
        <>
          <h1 className="pv-h">{costHead(year)}</h1>
          {/* The second day is the one the reminder is booked for once they have bought (remindTrial in lib/plan.ts): the same sum. The last
              moment to cancel and the day of the charge are in the key facts, on the next page of the same run. */}
          <ol className="ru-days">
            <li>
              <span className="ru-day">Today</span>
              <b>No payment due now</b>
            </li>
            <li>
              <span className="ru-day">{dayOf(remindAt(now, firstCharge(year, now)), now)}</span>
              <b>We’ll remind you before it ends</b>
            </li>
          </ol>
          {/* Never beside a day: it could make somebody cancel too late. */}
          <p className="ru-quiet">Cancel any time in Your plan</p>
          <p className="pv-sub pv-cost">
            {freeDays(year)}, then <b data-price="billed">{year.price}</b> {each(year)}
          </p>
        </>
      ),
    plans: () => (
      <>
        <h1 className="pv-h">{head}</h1>
        {none ? (
          <p className="pv-sub pv-lost" role="alert">
            {LOST}
          </p>
        ) : (
          <>
            <BigSwitch goods={goods} tier={tier} pick={pick} />
            <ChosenLine goods={goods} tier={tier} whole />
            <Both goods={goods} tier={tier} stand="end">
              {(x) => <Terms p={x} />}
            </Both>
          </>
        )}
      </>
    ),
  };
  return (
    <div ref={box} className={cx('scr pv pv-a ru', step === 'plans' ? 'pv-p2' : 'pv-p1')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <NotNow w={w} />
        <div className="pv-hero ru-hero" style={{ ['--bg2' as string]: look.bg || undefined } as React.CSSProperties}>
          {app && look.app && (blank ? <BarePhone /> : <AppPeek tool={app} n={0} />)}
        </div>
      </div>
      <div className="pv-sheet ru-sheet">
        <div className="ru-paper">
          {/* Every page's words are here from the start, so the sheet is made for the tallest of them; one page's are seen. */}
          {steps.map((s, i) => (
            <div key={s} className="ru-pane" data-step={s} data-on={i === n ? '' : undefined} style={i ? undefined : ({ ['--wait' as string]: COME + 'ms' } as React.CSSProperties)}>
              {words[s]()}
            </div>
          ))}
        </div>
        <div className="ru-foot">
          <button type="button" className="pv-go" disabled={step === 'plans' && !none && (busy || !p)} onClick={next}>
            <Word text={busy ? 'One moment…' : step === 'app' ? 'See plans' : none && step === 'plans' ? 'Try again' : 'Continue'} />
          </button>
          <Legal />
        </div>
      </div>
    </div>
  );
}

/** The drawn phone with nothing running in it. */
const BarePhone = () => (
  <span className="h-peek" data-phone aria-hidden="true">
    <span className="h-peek-screen">
      <span className="h-peek-island" />
    </span>
  </span>
);

/** A button's word, changed in its place: the old one goes as the new one comes. */
function Word({ text }: { text: string }) {
  const seen = useRef({ now: text, was: '' });
  if (seen.current.now !== text) seen.current = { now: text, was: seen.current.now };
  const { was } = seen.current;
  return (
    <span className={cx('ru-word', was && 'is-new')}>
      <span key={text}>{text}</span>
      {was && (
        <span key={was + ' to ' + text} aria-hidden="true">
          {was}
        </span>
      )}
    </span>
  );
}

/* ---------- how it stands, and what moves when the page turns ---------- */

type Stood = { n: number; one: number; need: number; sink: number };
/** Keeps the frame standing as its words change, and moves them when the page turns. Gives back when that last was. */
function useStand(box: RefObject<HTMLDivElement | null>, n: number): RefObject<number> {
  const stood = useRef<Stood | null>(null);
  const turned = useRef(-1e6);
  useLayoutEffect(() => {
    if (!box.current) return;
    const was = stood.current;
    stood.current = stand(box.current, n, was);
    if (was && was.n !== n) turned.current = performance.now();
    if (!was && !coming && !calm() && !/^(push|pop)$/.test(document.documentElement.dataset.vt || '')) rise(box.current);
  });
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const size = () => el.clientWidth + ' by ' + el.clientHeight;
    let was = size();
    // The phone was turned, or its window made smaller: it stands afresh, with nothing moving.
    const ro = new ResizeObserver(() => {
      if (size() === was || !stood.current) return;
      was = size();
      stood.current = stand(el, stood.current.n, null);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [box]);
  return turned;
}

/** From the top of the frame to the top of something in it, wherever a movement has it at this moment. */
function topOf(e: HTMLElement, frame: HTMLElement): number {
  let y = 0;
  for (let a: HTMLElement | null = e; a && a !== frame; a = a.offsetParent as HTMLElement | null) y += a.offsetTop;
  return y;
}

function stand(el: HTMLElement, n: number, was: Stood | null): Stood {
  const [paper, foot, hero, no] = ['.ru-paper', '.ru-foot', '.ru-hero', '.pv-x'].map((s) => el.querySelector<HTMLElement>(s)!);
  const panes = [...paper.children] as HTMLElement[];
  const high = el.clientHeight;
  el.toggleAttribute('data-short', high <= 700);
  const low = foot.offsetHeight;
  el.style.setProperty('--low', low + 'px');
  // How high the sheet would have to be for each page's words.
  const tall = panes.map((pane) => {
    pane.style.bottom = 'auto';
    pane.style.height = '0';
    const end = pane.lastElementChild?.getBoundingClientRect().bottom || 0;
    const words = end - pane.getBoundingClientRect().top + parseFloat(getComputedStyle(pane).paddingBottom);
    pane.style.bottom = pane.style.height = '';
    return Math.ceil(words - 0.05) + low;
  });
  const room = high - topOf(no, el) - no.offsetHeight - 8; // "Not now" is never covered
  const one = Math.min(room, Math.max(was?.one || 0, high <= 700 ? 385 : 421, ...tall.filter((_, i) => !panes[i].querySelector('.pv-facts'))));
  const need = Math.min(room, Math.max(one, tall[n]));
  el.toggleAttribute('data-long', tall[n] > room); // a small phone with the browser's bars round the page: the words scroll
  el.style.setProperty('--one', one + 'px');
  el.style.setProperty('--need', need + 'px');
  // Where the sheet comes up so far that not even the app's title would show whole, the phone goes down behind it.
  let sink = 0;
  const phone = hero.querySelector<HTMLElement>('.h-peek');
  if (phone) {
    const shows = high - need - topOf(phone, el);
    if (shows < phone.offsetWidth * 0.4) sink = Math.max(0, shows) + 24;
    el.toggleAttribute('data-tiny', phone.offsetWidth < 96);
  }
  hero.style.translate = sink ? `0 ${sink}px` : '';

  const now = { n, one, need, sink };
  if (!was) return now;
  if (was.n !== n) turn(panes[was.n], panes[n], paper.clientWidth);
  if (was.n !== n && (was.need !== need || was.sink !== sink)) coming?.end();
  if (calm()) return now;
  if (was.need !== need) {
    const from = need - was.need + off(paper).f;
    paper.getAnimations().forEach((a) => a.cancel());
    paper.animate([{ transform: px(from) }, { transform: 'none' }], { duration: TURN, easing: SETTLE });
  }
  if (was.sink !== sink) hero.animate([{ translate: `0 ${was.sink}px` }, { translate: `0 ${sink}px` }], { duration: TURN, easing: SETTLE });
  return now;
}

/** The old words go out to the left as the new ones come in from the right, together, from wherever the old ones are. */
function turn(old: HTMLElement, now: HTMLElement, wide: number): void {
  const at = off(old).e;
  for (const a of [...old.getAnimations(), ...now.getAnimations()]) a.cancel();
  const seen = { visibility: 'visible' };
  if (calm()) {
    old.animate([{ opacity: 1, ...seen }, { opacity: 0, ...seen }], 150);
    now.animate([{ opacity: 0 }, { opacity: 1 }], 150);
  } else {
    const o = { duration: TURN, easing: SETTLE };
    old.animate([{ transform: `translateX(${at}px)`, ...seen }, { transform: `translateX(${-wide}px)`, ...seen }], o);
    now.animate([{ transform: `translateX(${at + wide}px)` }, { transform: 'none' }], o);
  }
  // For whoever hears the page and does not see it: they are at the start of the new words.
  const h = now.querySelector<HTMLElement>('.pv-h');
  h?.setAttribute('tabindex', '-1');
  h?.focus({ preventScroll: true });
}

/** The sheet comes up from under the foot of the screen, with the button and everything on it. */
function rise(el: HTMLElement): Animation {
  const sheet = el.querySelector<HTMLElement>('.ru-sheet')!;
  return sheet.animate([{ transform: px((parseFloat(el.style.getPropertyValue('--need')) || 421) + 40) }, { transform: 'none' }], { duration: COME, easing: SETTLE });
}

/* ---------- the paywall comes, and goes ---------- */

type Doc = Document & { startViewTransition?: (change: () => void) => { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void } };

/** While the paywall is coming by the movement below. `landed`: the phone stands in its place. `end`: over, at once. */
let coming: { landed: Promise<void>; end: () => void } | null = null;

/** SETTLE in numbers: how far along at a part (0 to 1) of the time. */
function settled(t: number): number {
  let u = t;
  for (let i = 0; i < 12; i++) {
    const v = 1 - u;
    u -= (3 * v * v * u * 0.32 + u ** 3 - t) / Math.max(1e-4, 3 * v * v * 0.32 - 6 * v * u * 0.32 + 3 * u * u);
    u = Math.min(1, Math.max(0, u));
  }
  return 3 * (1 - u) ** 2 * u * 0.72 + 3 * (1 - u) * u * u + u ** 3;
}

/**
 * The app they are using shrinks into the drawn phone while the sheet rises over it; from the library, its picture there grows into
 * it. The browser holds a picture of the old page for this, as it does for every change of screens. This one is run here and not in
 * lib/router.ts, because there the new page is a picture too until it is over, and here every button can be tapped from the first
 * moment: only the old page and the app lie over it, and both let a finger through. The app's picture stays in the phone until the
 * app there has drawn itself, so the phone is never empty. `old`: the app, or the phone it is in. `change`: puts the new page up.
 */
function comes(old: HTMLElement, change: () => void): void {
  const doc = document as Doc;
  const root = document.documentElement;
  const from = old.getBoundingClientRect();
  const whole = old.matches('[data-phone]');
  const cut = whole ? Math.min(1, Math.max(0.1, ((old.closest('.h-ban')?.getBoundingClientRect().bottom ?? from.bottom) - from.top) / from.height)) : 1; // what its card shows of it
  const round = parseFloat(getComputedStyle(appEl()).borderBottomLeftRadius) || 0; // on a computer the whole app is in a frame with round corners
  root.dataset.ru = 'in';
  root.style.setProperty('--ru-r', round + 'px');
  old.style.setProperty('view-transition-name', 'ru-app');
  old.closest<HTMLElement>('.scr')?.style.setProperty('view-transition-name', 'ru-page');
  let land = (): void => undefined;
  const landed = new Promise<void>((r) => (land = r));
  const t = doc.startViewTransition!(() => {
    // The router puts the new page up now, inside this one, so it is not to start a change of its own.
    Object.defineProperty(doc, 'startViewTransition', { configurable: true, value: undefined });
    try {
      flushSync(change);
    } finally {
      Reflect.deleteProperty(doc, 'startViewTransition');
    }
  });
  const mine = { landed, end: () => t.skipTransition() };
  coming = mine;
  const APP = '::view-transition-group(ru-app)';
  const PIC = '::view-transition-old(ru-app)';
  const made: Animation[] = [];
  /** Moves one of the browser's pictures. */
  const picture = (which: string, frames: Keyframe[], how: KeyframeAnimationOptions): Animation => {
    const a = root.animate(frames, { ...how, pseudoElement: which });
    made.push(a);
    return a;
  };

  const move = async (): Promise<void> => {
    const el = document.querySelector<HTMLElement>('.ru');
    const [hero, sheet, phone, screen] = ['.ru-hero', '.ru-sheet', '.ru-hero .h-peek', '.ru-hero .h-peek-screen'].map((s) => el?.querySelector<HTMLElement>(s));
    if (!el || !hero || !sheet || !phone || !screen || el.hasAttribute('data-tiny')) {
      if (el) rise(el); // no phone to shrink into: only the sheet comes
      return mine.end();
    }
    const h = hero.getBoundingClientRect();
    const s = (whole ? phone : screen).getBoundingClientRect();
    // The app starts under the drawn screen's round corners, where AppPeek (Home.tsx) has it start.
    const k = s.width / 340;
    const under = whole ? 0 : Math.max(54, Math.ceil(((parseFloat(getComputedStyle(screen).borderTopLeftRadius) || 0) + 5) / k)) * k;
    const to = { left: s.left, top: s.top + under };
    const size = s.width / from.width;
    // Where the browser has put it: with its bars showing, not always `from`. One that cannot say puts it there.
    const put = getComputedStyle(root, APP).transform;
    const at = put && put !== 'none' ? new DOMMatrix(put) : new DOMMatrix([1, 0, 0, 1, from.left, from.top]);
    const edge = sheet.getBoundingClientRect().bottom - (parseFloat(el.style.getPropertyValue('--need')) || 421);
    const o = { duration: COME, easing: SETTLE, fill: 'both' as const };
    hero.style.transformOrigin = `${to.left - h.left}px ${to.top - h.top}px`;
    const up = rise(el);
    const rises = off(sheet).f;
    // The picture lies over the page, sheet and all, so it is cut off where the sheet's edge is at each moment.
    const lines = Array.from({ length: 29 }, (_, i) => {
      const p = settled(i / 28);
      const line = (edge + (1 - p) * rises - from.top - p * (to.top - from.top)) / (1 + (size - 1) * p);
      const less = from.height - Math.max(0, Math.min(from.height * (cut + (1 - cut) * Math.min(1, 2 * p)), line));
      return { clipPath: whole ? `inset(-60px -60px ${less}px)` : `inset(0px 0px ${less}px 0px round 0px 0px ${round * (1 - p)}px ${round * (1 - p)}px)` };
    });
    const hold = picture(PIC, [{ opacity: 1 }, { opacity: 1 }], { duration: COME + 3000 });
    await Promise.all(
      [
        hero.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${1 / size})` }, { transform: 'none' }], { ...o, fill: 'backwards' }),
        up,
        picture(APP, [{ transform: `translate(${at.e}px, ${at.f}px)` }, { transform: `translate(${at.e + to.left - from.left}px, ${at.f + to.top - from.top}px) scale(${size})` }], o),
        picture(APP, lines, { ...o, easing: 'linear' }),
        picture('::view-transition-old(ru-page)', [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'both' }),
      ].map((a) => a.finished),
    );
    land();
    await drawn(hero);
    if (coming !== mine) return;
    picture(PIC, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'both' });
    hold.cancel();
  };
  t.ready.then(move).catch(() => undefined); // ended before its time: by a tap that moves the sheet, or by leaving
  void t.finished
    .catch(() => undefined)
    .then(() => {
      land();
      made.forEach((a) => a.cancel());
      if (coming !== mine) return;
      coming = null;
      delete root.dataset.ru;
    });
}

/** When the app in the phone has drawn itself and faded in, or two and a half seconds later at most. */
const drawn = (hero: HTMLElement): Promise<void> =>
  new Promise((done) => {
    const t0 = performance.now();
    const id = window.setInterval(() => {
      if (!hero.querySelector('.h-peek-frame.is-shown, .h-peek-still') && performance.now() - t0 < 2500) return;
      window.clearInterval(id);
      window.setTimeout(done, 240);
    }, 50);
  });

/** There is a plan: the phone grows until its screen is the whole screen, the sheet goes down out of its way, and then the page that
 *  says what they have. */
async function grows(el: HTMLElement | null, then: () => void): Promise<void> {
  if (!el?.isConnected) return then();
  coming?.end();
  el.inert = true;
  const [hero, sheet, no, screen] = ['.ru-hero', '.ru-sheet', '.pv-x', '.ru-hero .h-peek-screen'].map((s) => el.querySelector<HTMLElement>(s));
  if (hero && sheet && screen && !calm()) {
    const [a, h, s] = [el, hero, screen].map((x) => x.getBoundingClientRect());
    const k = Math.max(a.width / s.width, a.height / s.height);
    const o = { duration: COME, easing: SETTLE, fill: 'forwards' as const };
    hero.style.transformOrigin = `${s.left + s.width / 2 - h.left}px ${s.top - h.top}px`;
    no?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    sheet.animate([{ transform: 'none' }, { transform: px((parseFloat(el.style.getPropertyValue('--need')) || 421) + 40) }], o);
    await hero.animate([{ transform: 'none' }, { transform: `translate(${a.left + a.width / 2 - s.left - s.width / 2}px, ${a.top - s.top}px) scale(${k})` }], o).finished.catch(() => undefined);
  }
  const doc = document as Doc;
  const root = document.documentElement;
  if (!el.isConnected || !doc.startViewTransition || navigator.webdriver || document.hidden) return then();
  root.dataset.ru = calm() ? 'calm' : 'done';
  void doc
    .startViewTransition(() => flushSync(then))
    .finished.catch(() => undefined)
    .then(() => delete root.dataset.ru);
}

if (FEEL) {
  // Before the router hears that the address has changed: it starts listening when the app is drawn, and this file is read before that.
  let was = location.hash;
  let passed = false;
  window.addEventListener('hashchange', (e) => {
    const from = parseHash(was).parts[0];
    was = location.hash;
    const { parts, q } = parseHash(was);
    if (passed || !dressed || parts[0] !== 'pay' || from === 'pay' || (q.w || 'first') !== 'first' || payVersion() !== 'a' || !payOn() || getAccess().open) return;
    const root = document.documentElement;
    if (calm()) {
      root.dataset.ru = 'calm'; // the router's own fade, a little quicker
      return void window.setTimeout(() => delete root.dataset.ru, 600);
    }
    // The app they are in, once it has drawn itself; or in the library their one app's phone.
    const old = document.querySelector<HTMLElement>('.ap-hosted .ap-wrap:has(> .ap-frame.is-loaded)') || document.querySelector<HTMLElement>('.h-bans > .h-ban .h-peek');
    if (!old || !(document as Doc).startViewTransition || navigator.webdriver || document.hidden) return;
    e.stopImmediatePropagation();
    comes(old, () => {
      passed = true;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      passed = false;
    });
  });
}
