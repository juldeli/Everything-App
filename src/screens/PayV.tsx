// Three cleaned paywalls, built to the clean spec in the project doc "Paywall visual research" (20 Dec 2026, after Julian
// saw 0.76.0: "the spacing, colours, it's all just shit… too much text… not clean whatsoever"). They only show behind the
// test switch (?pay=1&v=a, b or c) so Julian can pick from the real screens; nothing changes for anyone until he does.
//
//   A, stripped:     their app, a five-word headline, three short lines, Continue; then the plans with three lines.
//   B, picture-led:  their app fills the top, one line, Continue; then the plans with no lines at all.
//   C, bare:         one page: headline, their app, the switch, the price, Continue.
//
// The spec every one keeps (measured in tests/run.py, pay_versions): at most 40 words on a screen (not counting the legal
// row), three text sizes (headline, body, small), one strong colour (coral, only on Continue and the Save badge), gaps from
// one scale (8-point steps), one left edge, and no scrolling on the smallest iPhone.
import { useState } from 'react';
import { PRIVACY_URL } from '../config';
import { EXAMPLES, exampleImg } from '../lib/examples';
import { EXAMPLE_TOP } from '../lib/example-tops';
import { takeWish } from '../lib/make';
import { PRICE, buy, payDemo, restore } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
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

/** The cleaned version asked for in the address (?v=a), kept for the visit, only alongside the test switch. */
export function payVersion(): V | '' {
  if (typeof location === 'undefined' || !payDemo()) return '';
  try {
    const v = new URLSearchParams(location.search).get('v');
    if (v === 'a' || v === 'b' || v === 'c') sessionStorage.setItem('pay-v', v);
    if (v === '0') sessionStorage.removeItem('pay-v');
    const s = sessionStorage.getItem('pay-v');
    return s === 'a' || s === 'b' || s === 'c' ? s : '';
  } catch {
    return '';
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
  const ex = wish ? EXAMPLES.find((e) => e.words.toLowerCase() === wish.trim().toLowerCase()) : undefined;
  if (ex)
    return (
      <div className={cx('pv-hero', 'is-' + size)} style={{ ['--hbg' as string]: ex.glow }}>
        <span className="pv-phone">
          <span className="pv-shot" style={{ background: EXAMPLE_TOP[ex.key] || '#fff' }}>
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

/** Monthly first, Yearly on; "Save 52%" the only colour in it. */
function Switch({ tier, pick }: { tier: Paid; pick: (t: Paid) => void }) {
  return (
    <div className={cx('pv-switch', 'is-' + tier)} role="group" aria-label="Plan">
      <span className="pv-thumb" aria-hidden="true" />
      <button type="button" aria-pressed={tier === 'month'} onClick={() => pick('month')}>
        Monthly
      </button>
      <button type="button" aria-pressed={tier === 'year'} onClick={() => pick('year')}>
        Yearly <em>{PRICE.year.save}</em>
      </button>
    </div>
  );
}

function Price({ tier }: { tier: Paid }) {
  const p = PRICE[tier];
  return (
    <div className="pv-price" key={tier}>
      <span className="pv-billed">
        <b>{p.billed}</b> {p.per}
      </span>
      <span className="pv-per">{tier === 'year' ? `${PRICE.year.perMonth}, ${PRICE.year.perDay}` : PRICE.month.perDay}</span>
    </div>
  );
}

const LINES: Record<Paid, string[]> = {
  year: ['Up to 20 apps', 'Change any app, 10 times a month', 'New apps first'],
  month: ['Up to 10 apps', 'Change any app, 10 times a month', 'Fixed free if it is wrong'],
};

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="pv-lines">
      {items.map((t) => (
        <li key={t}>
          <LineIcon name="check" size={18} />
          {t}
        </li>
      ))}
    </ul>
  );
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

/** Page 1 of A and B (their app, big). C has one page only. */
export function FirstV({ v, onNext }: { v: V; onNext: () => void }) {
  const tools = useTools();
  const app = tools[tools.length - 1];
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p1')}>
      <Close w="first" />
      <Hero tool={app} size={v === 'b' ? 'big' : 'mid'} />
      <div className="pv-stack">
        <h1 className="pv-h">Your app is ready</h1>
        {v === 'a' ? <Lines items={['Up to 20 apps with Yearly', 'Change any app, 10 times a month', 'New apps first with Yearly']} /> : <p className="pv-sub">Make more apps, change any of them.</p>}
      </div>
      <div className="pv-foot">
        <Go label="See plans" onClick={() => (sfx('pick'), onNext())} />
        <Legal />
      </div>
    </div>
  );
}

/** The plans (A and B), or C's one page. */
export function PlansV({ v, w, wish }: { v: V; w: string; wish?: string }) {
  const { tier, pick, start, busy } = useBuy(w);
  const tools = useTools();
  const app = tools[tools.length - 1];
  const head = wish ? wishHead(wish) : v === 'c' ? 'Your app is ready' : 'Keep making apps';
  return (
    <div className={cx('scr pv', 'pv-' + v, 'pv-p2')}>
      <Close w={w} />
      <Hero tool={app} wish={wish} size={v === 'a' ? 'small' : 'mid'} />
      <div className="pv-stack">
        <h1 className="pv-h">{head}</h1>
        <Switch tier={tier} pick={pick} />
        <Price tier={tier} />
        {v === 'a' && <Lines items={LINES[tier]} />}
      </div>
      <div className="pv-foot">
        <p className="pv-small pv-terms">{tier === 'year' ? 'Renews every year' : 'Renews every month'} until you cancel. Cancel anytime in Settings.</p>
        <Go onClick={() => void start()} busy={busy} />
        <Legal />
      </div>
    </div>
  );
}
