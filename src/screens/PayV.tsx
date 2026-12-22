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
import { useEffect, useState } from 'react';
import { LINK, NATIVE, PRIVACY_URL } from '../config';
import { EXAMPLES, exampleImg } from '../lib/examples';
import { appOf } from '../lib/first';
import { TOP_TEN } from '../lib/top-ten';
import { exampleScreen } from '../lib/example-tops';
import { takeWish } from '../lib/make';
import { HOLDS, buy, getGoods, keeps, knownGoods, payDemo, restorePlan } from '../lib/plan';
import { tellServer } from '../lib/try';
import { type Bought, type Goods, type PlanId, type Product, byDay, dayOf, each, firstCharge, freeDays, inFull, lastFree, remindAt, saving } from '../lib/shop';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { getTools, useTools } from '../lib/tools';
import { useAppPage } from '../lib/plans';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { Sheet, toast } from '../ui/kit';
import { AppPeek, useLook } from './Home';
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
  track('pay_not_now', { w });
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
  toast(how === 'back' ? 'Your plan is back' : how === 'none' ? 'There is no plan to restore on this Apple Account' : NO_APPLE);
  if (how === 'back') void tellServer();
  return how === 'back';
}
/** What to say when buying did not happen. A no to Apple's own sheet is an answer, so nothing is said to it. */
const WHY_NOT: Record<Exclude<Bought, 'yes' | 'no'>, string> = {
  wait: 'It needs a yes from a parent or carer. Your plan starts by itself when it comes',
  away: NO_APPLE,
  shut: 'Buying is switched off in this phone’s settings',
  odd: 'Your plan is not here yet. Tap Restore purchases in a minute',
  failed: 'That did not go through. Please try again',
};

/** What the shop has for a pay screen. Nothing yet: a quiet space. Nothing after ten seconds, or an empty shop: `lost`. */
export function useGoods(): { goods: Goods | null; lost: boolean; again: () => void } {
  const [goods, setGoods] = useState<Goods | null>(knownGoods);
  const [lost, setLost] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (goods) return;
    let here = true;
    setLost(false);
    const late = window.setTimeout(() => here && setLost(true), 10_000);
    void getGoods().then((g) => {
      window.clearTimeout(late);
      if (!here) return;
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

/** `of`: the app they came from, when it was to change it (w=fix): the page after paying takes them back to that. */
export function useBuy(w: string, goods: Goods | null, of = '') {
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
    track('pay_buy', { tier, w, demo: payDemo() ? 1 : 0 });
    const how = await buy(tier);
    setBusy(false);
    if (how === 'no') return;
    if (how !== 'yes') return toast(WHY_NOT[how]);
    // They may have left with Not now while it was busy: never drag them back (the audit, 20 Dec).
    if (location.hash.startsWith('#/pay')) go('pay', { w: 'done', ...(w === 'fix' && of ? { t: of } : {}) }, true);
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
 * The key facts a buyer in the United Kingdom is shown in one block beside the button (row 6.6), in the words decided for them. A
 * line is there only when it is so for this plan: nothing about free days for somebody who cannot have any, and no reminder where
 * we send none.
 */
export function factsOf(p: Product, now = Date.now()): string[] {
  const charge = firstCharge(p, now);
  const change = ['of starting', ...(p.free ? ['of the first charge'] : []), ...(p.every.unit === 'year' ? ['of each yearly renewal'] : [])].map((x) => 'within 14 days ' + x);
  return [
    `${NAME[p.plan]}: up to ${HOLDS[p.plan].apps} apps kept.`,
    `${inFull(p)}${p.every.unit === 'year' && p.monthly ? ` (that is ${p.monthly} a month)` : ''}. First charge ${p.free ? `on ${short(charge)}` : 'today'}.`,
    `${renews(p)} The least you will pay is ${p.price}.`,
    `Cancel any time in Your plan or in your Apple subscriptions.${p.free ? ` Cancel before ${short(lastFree(charge))} and you pay nothing.` : ''} No notice period.`,
    ...(p.free ? [`We remind you with a note on this phone, if you allow it, on ${short(remindAt(now, charge))}.`] : []),
    `You can change your mind ${change.length > 1 ? `${change.slice(0, -1).join(', ')} and ${change[change.length - 1]}` : change[0]}. Details in the Terms.`,
  ];
}

/** By the button wherever a plan can be bought: what it costs, that it renews, and how to end it. */
function Terms({ p, facts }: { p?: Product; facts: boolean }) {
  if (!p) return <p className="pv-small pv-terms">{'\u00a0'}</p>;
  if (facts)
    return (
      <div className="pv-small pv-terms pv-facts" role="group" aria-label="Key facts">
        {factsOf(p).map((t) => (
          <p key={t}>{t} </p>
        ))}
      </div>
    );
  return (
    <p className="pv-small pv-terms">
      {p.price} is charged {p.free ? `on ${short(firstCharge(p))}` : 'today'}. {renews(p)} Cancel any time in Your plan.
    </p>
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
 *  letters on the page. Until the shop has answered, a soft bar stands where each price will be. */
function BigSwitch({ goods, tier, pick }: { goods: Goods | null; tier: PlanId; pick: (t: PlanId) => void }) {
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
 *  Yearly, Cal AI's way). Only for somebody the shop will give the free days to. */
const SAFE: [string, string][] = [
  ['check', 'No payment due now'],
  ['bell', 'We’ll remind you before it ends'],
  ['clock', 'Cancel any time in Your plan'],
];
export function RunUp({ v, p, onNext }: { v: V; p: Product; onNext: () => void }) {
  const tools = useTools();
  const app = tools[tools.length - 1];
  const hc = useHeroColour(app);
  const days = freeDays(p).replace(/ free$/, '');
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1', 'pv-runup')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <NotNow w="first" />
        <Hero tool={app} size="big" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">{keeps() === 'none' ? `Keep it, free for ${days}` : `Make more, free for ${days}`}</h1>
          <ul className="pv-perks">
            {SAFE.map(([icon, text]) => (
              <li key={icon}>
                <span className="pv-tile">
                  <LineIcon name={icon} size={18} />
                </span>
                {text}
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

/** The plans: on A's sheet, or as C's one page. */
export function PlansV({ v, w, wish, tool, head }: { v: V; w: string; wish?: string; tool?: Tool; head?: string }) {
  const { goods, lost, again } = useGoods();
  const { tier, pick, start, busy } = useBuy(w, goods, tool?.id);
  const tools = useTools();
  const app = tool || tools[tools.length - 1];
  const hc = useHeroColour(wish ? undefined : app, wish);
  const p = goods?.[tier];
  const facts = !!goods?.facts;
  const title = head || (wish ? wishHead(wish) : v === 'c' && app ? 'Make more apps like this' : 'Keep making apps');
  const middle = (
    <>
      <h1 className="pv-h">{title}</h1>
      {lost && !goods ? (
        <p className="pv-sub pv-lost" role="alert">
          We could not get the prices from Apple. Check your connection and try again.
        </p>
      ) : (
        <>
          <BigSwitch goods={goods} tier={tier} pick={pick} />
          {/* On C the key facts say the same right under it, and the room is their app's. */}
          {!(v === 'c' && facts) && (
            <p className="pv-sub pv-plansub" key={tier + !!p}>
              {p ? `${inFull(p)}.${facts ? '' : ` Up to ${HOLDS[tier].apps} apps.`}` : '\u00a0'}
            </p>
          )}
        </>
      )}
    </>
  );
  const foot = (
    <div className="pv-foot">
      {!(lost && !goods) && <Terms p={p} facts={facts} />}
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
  { icon: 'grid', big: String(HOLDS.year.apps), text: `Make up to ${HOLDS.year.apps} apps`, label: 'apps' },
  { icon: 'pencil', big: String(HOLDS.year.edits), text: `Change any app ${HOLDS.year.edits} times a month`, label: 'changes a month' },
  { icon: 'repeat', big: String(HOLDS.year.swaps), text: `Swap ${HOLDS.year.swaps} apps a month once full`, label: 'swaps a month' },
];

export function FirstV({ v, onNext }: { v: V; onNext: () => void }) {
  const tools = useTools();
  const app = tools[tools.length - 1];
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
