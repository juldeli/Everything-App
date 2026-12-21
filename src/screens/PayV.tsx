// Three paywalls for Julian to pick from, behind the test switch (?pay=1&v=a, b or c); nothing changes for anyone until he
// does. Round 2 (20 Dec 2026, 13:21): he saw the first three cleaned versions and said "none of them really stood out", so
// these trade some of the bare spec for depth and colour, as the 100K-rated apps have (his bar, 20 Dec 02:24):
//
//   A, colour sheet: their app floats on its own colour; the words and the plan sit on a white sheet rising over it.
//   B, midnight:     dark and premium; their app glows; what Yearly gives as three big numbers.
//   C, big choice:   one page; their app with two more apps fanned behind it ("make more like this"), and the two
//                    plans as one big switch with each price inside it.
//
// Every one keeps (measured in tests/run.py, pay_versions): 40 words at most on a screen (not counting the legal row),
// coral only on Continue and the Save badge, the renewal terms by the button, 44-point legal links, no scrolling on the
// smallest iPhone, and pictures never stretched.
import { useState } from 'react';
import { PRIVACY_URL } from '../config';
import { EXAMPLES, exampleImg } from '../lib/examples';
import { TOP_TEN } from '../lib/top-ten';
import { exampleScreen } from '../lib/example-tops';
import { takeWish } from '../lib/make';
import { PRICE, buy, payDemo, restore } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
import { useStore } from '../lib/store';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { toast } from '../ui/kit';
import { AppPeek, useLook } from './Home';

export type V = 'a' | 'b' | 'c';
/** Rough lightness of a colour, 0 to 1: an app whose accent is near black or white tints the picture grey instead. */
const lumOf = (h: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
type Paid = 'month' | 'year';
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/** The version shown behind the test switch. The paywall is parked (Julian, 20 Dec 21:24): until he says otherwise it is
 *  the build chat's suggestion, A for the first app and C for the second. ?v=a|b|c picks one for the visit, ?v=0 the older
 *  one (the tests' way to it), ?pay=0 ends the test. */
export function payVersion(w = 'first'): V | '' {
  if (typeof location === 'undefined' || !payDemo()) return '';
  const pick: V = w === 'more' ? 'c' : 'a';
  try {
    const q = new URLSearchParams(location.search);
    const v = q.get('v');
    if (v === 'a' || v === 'b' || v === 'c' || v === '0') sessionStorage.setItem('pay-v', v);
    // A link with the switch and no version means the suggestion again (the review: a deck link's ?v=b stuck for the tab).
    else if (q.get('pay') === '1' && v === null) sessionStorage.removeItem('pay-v');
    const s = sessionStorage.getItem('pay-v');
    if (s === '0') return '';
    return s === 'a' || s === 'b' || s === 'c' ? s : pick;
  } catch {
    return pick;
  }
}

const notNow = (w: string) => {
  sfx('back');
  track('pay_not_now', { w });
  takeWish();
  go('', undefined, true);
};

function Close({ w }: { w: string }) {
  return (
    <button type="button" className="pv-x" aria-label="Not now" onClick={() => notNow(w)}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

function Legal() {
  const doRestore = async () => {
    sfx('tap');
    const ok = await restore();
    toast(ok ? 'Your plan is back' : 'No plan to restore on this Apple ID');
  };
  return (
    <div className="pv-legal">
      <button type="button" onClick={() => void doRestore()}>
        Restore
      </button>
      <a href={TERMS_URL} target="_blank" rel="noreferrer">
        Terms
      </a>
      <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
        Privacy
      </a>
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

function useBuy(w: string) {
  const [tier, setTier] = useState<Paid>('year');
  const [busy, setBusy] = useState(false);
  const pick = (t: Paid) => {
    if (t === tier) return;
    sfx('tap');
    setTier(t);
    track('pay_plan', { tier: t, w });
  };
  const start = async () => {
    if (busy) return;
    setBusy(true);
    track('pay_buy', { tier, w, demo: payDemo() ? 1 : 0 });
    const ok = await buy(tier);
    setBusy(false);
    if (!ok) return toast('Plans come with the App Store version');
    // They may have left with Not now while it was busy: never drag them back (the audit, 20 Dec).
    if (location.hash.startsWith('#/pay')) go('pay', { w: 'done' }, true);
  };
  return { tier, pick, start, busy };
}



function Go({ onClick, busy, label = 'Continue' }: { onClick: () => void; busy?: boolean; label?: string }) {
  return (
    <button type="button" className="pv-go" disabled={busy} onClick={onClick}>
      {busy ? 'One moment…' : label}
    </button>
  );
}

/** "Make your sourdough log" only when the wish is a short name for a thing; a sentence ("i want an app that…",
 *  "track my water") gets a plain heading (the audit, 20 Dec: "Make your i want an…"). */
export const wishHead = (wish: string): string => {
  const w = wish.trim().replace(/^(make me|make|build me|build|create|i want|i need|give me)\s+(an?\s+)?/i, '');
  const words = w.split(/\s+/).filter(Boolean);
  if (!words.length || words.length > 3 || /^(i|my|me|track|help|log|count|keep|an?|the|to|for|with|that)$/i.test(words[0])) return 'Make your next app';
  return 'Make your ' + w.toLowerCase();
};

/** The example a wish came from: the top ten in Make another, or the first screen's examples. */
const exFor = (wish: string) => [...TOP_TEN, ...EXAMPLES].find((e) => e.words.toLowerCase() === wish.trim().toLowerCase());
const NO_TOOL = { id: '', name: '', look: {}, cfg: {}, def: '' } as unknown as Tool;
/** The colour behind their app: its accent, or its page colour when the accent is near black or white. */
function useHeroColour(tool?: Tool, wish?: string): string {
  const look = useLook(tool || NO_TOOL);
  const html = useStore<string>('app:' + (tool?.id || ''), '');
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

/** Three things Yearly gives, as rows with icons in their app's colour (A) or as big numbers (B). */
const PERKS: { icon: string; big: string; text: string }[] = [
  { icon: 'grid', big: '20', text: 'Make up to 20 apps' },
  { icon: 'pencil', big: '10', text: 'Change any app 10 times a month' },
  { icon: 'star', big: '1st', text: 'Get new apps first' },
];

function PerkRows() {
  return (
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
  );
}

function PerkNums() {
  const label = ['apps', 'changes a month', 'to get new apps'];
  return (
    <ul className="pv-nums">
      {PERKS.map((p, i) => (
        <li key={p.icon}>
          <b>{p.big}</b>
          <span>{label[i]}</span>
        </li>
      ))}
    </ul>
  );
}

/** C's switch: both plans side by side with their prices inside, Monthly first, Yearly raised and on. */
function BigSwitch({ tier, pick }: { tier: Paid; pick: (t: Paid) => void }) {
  return (
    <div className={cx('pv-big', 'is-' + tier)} role="group" aria-label="Plan">
      <button type="button" aria-pressed={tier === 'month'} onClick={() => pick('month')}>
        <span className="pv-big-name">Monthly</span>
        <b>{PRICE.month.billed}</b>
        <span className="pv-big-day">{PRICE.month.perDay}</span>
      </button>
      <button type="button" aria-pressed={tier === 'year'} onClick={() => pick('year')}>
        <em>{PRICE.year.save}</em>
        <span className="pv-big-name">Yearly</span>
        <b>{PRICE.year.billed}</b>
        <span className="pv-big-day">{PRICE.year.perDay}</span>
      </button>
    </div>
  );
}

/** Their app with two more apps fanned behind it: what a plan gives, without saying it. */
function Fan({ tool, wish }: { tool?: Tool; wish?: string }) {
  const have = (tool?.name || '') + ' ' + (wish || '');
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

/** Page 1 of A and B (their app, big). C has one page only. */
export function FirstV({ v, onNext }: { v: V; onNext: () => void }) {
  const tools = useTools();
  const app = tools[tools.length - 1];
  const hc = useHeroColour(app);
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <Close w="first" />
        <Hero tool={app} size="big" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">{app ? `You just made ${app.name}` : 'Your app is ready'}</h1>
          {v === 'a' ? <PerkRows /> : <PerkNums />}
        </div>
        <div className="pv-foot">
          <Go label="See plans" onClick={() => (sfx('pick'), onNext())} />
          <Legal />
        </div>
      </div>
    </div>
  );
}

/** What they are safe from, before any price (orders C6 and D, 21 Dec: a 3-day free trial on Yearly, Cal AI's way). */
export const SAFE: [string, string][] = [
  ['clock', 'Try Yearly free for 3 days'],
  ['check', 'No payment due now'],
  ['bell', 'We’ll remind you the day before it ends'],
  ['shield', 'We fix anything, free. Cancel any time.'],
];
export function RunUp({ v, onNext }: { v: V; onNext: () => void }) {
  const tools = useTools();
  const app = tools[tools.length - 1];
  const hc = useHeroColour(app);
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1', 'pv-runup')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <Close w="first" />
        <Hero tool={app} size="big" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">Keep it, free for 3 days</h1>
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
        </div>
        <div className="pv-foot">
          <Go label="Continue" onClick={() => (sfx('pick'), onNext())} />
          <Legal />
        </div>
      </div>
    </div>
  );
}

/** The plans (A and B), or C's one page. */
export function PlansV({ v, w, wish }: { v: V; w: string; wish?: string }) {
  const { tier, pick, start, busy } = useBuy(w);
  const tools = useTools();
  const app = tools[tools.length - 1];
  const hc = useHeroColour(wish ? undefined : app, wish);
  const head = wish ? wishHead(wish) : v === 'c' ? 'Make more apps like this' : 'Keep making apps';
  const sub = (
    <p className="pv-sub pv-plansub" key={tier}>
      {tier === 'year' ? `3 days free, then ${PRICE.year.perMonth}. Up to 20 apps.` : 'Up to 10 apps. Change any app 10 times a month.'}
    </p>
  );
  const terms = <p className="pv-small pv-terms">{tier === 'year' ? 'After 3 days free, renews every year' : 'Renews every month'} until you cancel. Cancel anytime in Settings.</p>;
  if (v === 'c')
    return (
      <div className={cx('scr pv', 'pv-c', 'pv-p2')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
        <Close w={w} />
        <Fan tool={wish ? undefined : app} wish={wish} />
        <div className="pv-stack">
          <h1 className="pv-h">{head}</h1>
          <BigSwitch tier={tier} pick={pick} />
          {sub}
        </div>
        <div className="pv-foot">
          {terms}
          <Go onClick={() => void start()} busy={busy} />
          <Legal />
        </div>
      </div>
    );
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p2')} style={{ ['--hc' as string]: hc } as React.CSSProperties}>
      <div className="pv-top">
        <Close w={w} />
        <Hero tool={app} wish={wish} size="mid" />
      </div>
      <div className="pv-sheet">
        <div className="pv-stack">
          <h1 className="pv-h">{head}</h1>
          <BigSwitch tier={tier} pick={pick} />
          {sub}
        </div>
        <div className="pv-foot">
          {terms}
          <Go onClick={() => void start()} busy={busy} />
          <Legal />
        </div>
      </div>
    </div>
  );
}
