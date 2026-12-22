// The paywall and the plan page (Julian's picks, 19 December 2026; claude/Pay flow plan.md).
//
//   #/pay?w=first  after their first app: page 1 (their app, big, and what a plan gives), then page 2 (the plans)
//   #/pay?w=more   making another app on the free plan: full screen, named after what they asked for, with the plans
//   #/pay?w=done   after paying: a small celebration, then make what they asked for, or something else (never forced)
//   #/pay?w=plan   the plan page (from You): what they have, Restore, Manage, Cancel (ask why first)
//
// Nothing here can charge anyone yet: plans are off (PAY_LIVE) and ?pay=1 shows them with pretend buying (lib/plan.ts).
//
// What is only there for that test says !NATIVE (22 December 2026), so the iPhone app holds none of it: the "Test only"
// line, the choice between the paywalls of PayV.tsx, half price, and ending the pretend plan. The screens themselves are in
// it, for when buying is real; until PAY_LIVE is on, nothing opens them.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LINK, NATIVE, PRIVACY_URL, RANK } from '../config';
import { EXAMPLES, exampleImg } from '../lib/examples';
import { TOP_TEN } from '../lib/top-ten';
import { exampleScreen } from '../lib/example-tops';
import { holdWish, peekWish, takeWish } from '../lib/make';
import { PLACES, rank } from '../lib/rank';
import { whoIs } from '../lib/ranked';
import { PERKS, PRICE, type Tier, appsAllowed, buy, editsUsed, endDemo, markFirstSeen, payDemo, restore, usePlan } from '../lib/plan';
import { go, type Route } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
import { track } from '../lib/track';
import { cx, uid } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Sheet, confetti, toast } from '../ui/kit';
import { useCalmFrame } from './Journey';
import { FirstV, PlansV, RunUp, type V, payVersion, wishHead } from './PayV';
import { AppPeek, markStyle, useLook, useOneLine } from './Home';

type Paid = Exclude<Tier, 'free'>;
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const MANAGE_URL = 'https://apps.apple.com/account/subscriptions';
const NAME: Record<Paid, string> = { month: 'Monthly', year: 'Yearly' };
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export function Pay({ route }: { route: Route }) {
  useCalmFrame();
  const w = route.q.w || 'first';
  const [viewed] = useState(() => (track('pay_view', { w, demo: payDemo() ? 1 : 0 }), true));
  void viewed;
  // Marked seen only once it really shows (the review: marking before could lose it).
  const [marked] = useState(() => (w === 'first' && markFirstSeen(), true));
  void marked;
  // A held wish never outlives the paywall (the audit, 20 Dec: going back by the phone's gesture kept it, and a later
  // paywall named it, or a build started by itself). Only the done screen and the builder may still take it.
  useEffect(
    () => () => {
      window.setTimeout(() => {
        const h = location.hash;
        if (!h.startsWith('#/pay') && !h.startsWith('#/make')) takeWish();
      }, 0);
    },
    [],
  );
  return (
    <>
      {!NATIVE && payDemo() && <span className="pw-test">Test only, nothing is charged</span>}
      <Screen w={w} />
    </>
  );
}

function Screen({ w }: { w: string }) {
  if (!NATIVE) {
    const v = payVersion(w);
    if (v && w === 'first') return <FirstPick v={v} />;
    if (v && w === 'more') return <PlansV v={v} w="more" wish={peekWish() || undefined} />;
  }
  if (w === 'plan') return <PlanPage />;
  if (w === 'done') return <Done />;
  if (w === 'more') return <More />;
  return <First />;
}

/** A cleaned version's first paywall: page 1 then the plans (A, B), or C's one page. */
function FirstPick({ v }: { v: V }) {
  const [page, setPage] = useState(1);
  // Page 1 (their app), then what they are safe from (orders C6, a setting: ?runup=0 leaves it out), then the price.
  if (v === 'c' || page === 3) return <PlansV v={v} w="first" />;
  if (page === 2) return runUpOn() ? <RunUp v={v} onNext={() => setPage(3)} /> : <PlansV v={v} w="first" />;
  return <FirstV v={v} onNext={() => setPage(2)} />;
}

/** The run-up screen before the price, a setting kept for the visit (on unless ?runup=0). */
function runUpOn(): boolean {
  return LINK?.kept('runup', 'runup', ['1', '0']) !== '0';
}

/** Leave the paywall: back to their apps, the wish they held kept for later. */
const notNow = (w: string) => {
  sfx('back');
  track('pay_not_now', { w });
  takeWish(); // a wish left here must never start a build later by itself
  go('', undefined, true);
};

/* ---------- page 1: their app, big, and what a plan gives ---------- */
function First() {
  const tools = useTools();
  const [page, setPage] = useState<1 | 2>(1);
  const app = tools[tools.length - 1];
  if (page === 2) return <Plans w="first" onBack={() => setPage(1)} />;
  return (
    <div className="scr pw pw-first">
      <div className="pw-top">
        <span />
        <button type="button" className="pw-not" onClick={() => notNow('first')}>
          Not now
        </button>
      </div>
      <div className="pw-body">
        {app && <AppHero tool={app} />}
        <h1 className="pw-title">Your app is ready</h1>
        <p className="pw-sub">It’s yours to keep, free. With a plan, make more.</p>
        <ul className="pw-list">
          {[
            ['grid', 'Make up to 20 apps with Yearly'],
            ['pencil', 'Change any app by saying what to change'],
            ['shield', 'If an app isn’t right, we fix it free'],
          ].map(([icon, text]) => (
            <li key={icon}>
              <span className="pw-ico">
                <LineIcon name={icon} size={18} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="pw-foot">
        <button type="button" className="pw-go" onClick={() => (sfx('pick'), setPage(2))}>
          See plans
        </button>
      </div>
    </div>
  );
}

/** Their own app as the picture: its colours, its name, the top of it running in a phone (Julian: kept big). */
function AppHero({ tool }: { tool: Tool }) {
  const look = useLook(tool);
  // The name stays clear of the phone, on one line where it can (a long one-word name is set smaller, never broken).
  const nameRef = useOneLine(tool.name);
  if (!look.app) return null;
  return (
    <div
      className="pw-hero"
      style={{
        background: `radial-gradient(120% 90% at 85% 0%, color-mix(in srgb, ${look.acc} 50%, transparent) 0%, transparent 65%), linear-gradient(165deg, color-mix(in srgb, ${look.acc} 14%, ${look.bg}), color-mix(in srgb, ${look.acc} 34%, ${look.bg}))`,
        color: look.ink,
      }}
    >
      <span className="pw-hero-name">
        <span className="h-ban-icon h-mk" style={markStyle(look.acc)} aria-hidden="true">
          <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
            {look.mark}
            <i />
          </span>
        </span>
        <b ref={nameRef} style={{ fontFamily: look.face }}>{tool.name}</b>
      </span>
      <AppPeek tool={tool} n={0} />
    </div>
  );
}

/* ---------- page 2: the plans, as a switch ---------- */
function Plans({ w, onBack, wish }: { w: string; onBack?: () => void; wish?: string }) {
  const [tier, setTier] = useState<Paid>('year'); // yearly is on, monthly is seen first (Julian's anchor)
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
  const doRestore = async () => {
    sfx('tap');
    const ok = await restore();
    toast(ok ? 'Your plan is back' : 'No plan to restore on this Apple ID');
    if (ok) go('', undefined, true);
  };
  const p = PRICE[tier];
  return (
    <div className={cx('scr pw pw-plans', 'is-' + tier)}>
      <div className="pw-top">
        {onBack ? (
          <IconBtn label="Back" sound="back" onClick={onBack}>
            <I.back />
          </IconBtn>
        ) : (
          <span />
        )}
        <button type="button" className="pw-not" onClick={() => notNow(w)}>
          Not now
        </button>
      </div>
      <div className="pw-body">
        {wish ? <WishHead wish={wish} /> : <h1 className="pw-title">Choose your plan</h1>}
        <div className="pw-switch" role="group" aria-label="Plan">
          <span className="pw-thumb" aria-hidden="true" />
          <button type="button" aria-pressed={tier === 'month'} className={cx(tier === 'month' && 'is-on')} onClick={() => pick('month')}>
            Monthly
          </button>
          <button type="button" aria-pressed={tier === 'year'} className={cx(tier === 'year' && 'is-on')} onClick={() => pick('year')}>
            Yearly
            <em className="pw-save">{PRICE.year.save}</em>
          </button>
        </div>
        <div className="pw-price" key={tier}>
          <span className="pw-billed">
            <b>{p.billed}</b> {p.per}
          </span>
          <span className="pw-per">{tier === 'year' ? `${PRICE.year.perMonth} · ${PRICE.year.perDay}` : PRICE.month.perDay}</span>
        </div>
        <Perks tier={tier} />
      </div>
      <div className="pw-foot">
        <button type="button" className="pw-go" disabled={busy} onClick={() => void start()}>
          {busy ? 'One moment…' : `Start ${NAME[tier].toLowerCase()} plan`}
        </button>
        <p className="pw-renew">Renews every {tier === 'year' ? 'year' : 'month'} until you cancel. Cancel any time in Settings.</p>
        <div className="pw-legal">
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
      </div>
    </div>
  );
}

/** What the chosen plan gives. On Monthly the yearly extras still show, locked, so Yearly stands out. As many as fit
 *  are shown; the rest are one tap away, so the page never scrolls (rule 3). */
function Perks({ tier }: { tier: Paid }) {
  const ref = useRef<HTMLUListElement>(null);
  const [fit, setFit] = useState(PERKS.length);
  const [all, setAll] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const rows = Array.from(el.children) as HTMLElement[];
      const room = el.clientHeight;
      let n = 0, end = 0;
      for (const r of rows) {
        if (r.classList.contains('pw-more')) continue;
        if (r.offsetTop + r.offsetHeight <= room + 1) n++, (end = r.offsetTop + r.offsetHeight);
      }
      // Leave room for "and more" when some do not fit (a row only if the space under the last one is too small).
      setFit((f) => {
        const want = n >= PERKS.length ? PERKS.length : room - end >= 40 ? n : Math.max(1, n - 1);
        return f === want ? f : want;
      });
    };
    setFit(PERKS.length);
    requestAnimationFrame(measure);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => (setFit(PERKS.length), requestAnimationFrame(measure))) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [tier]);
  const row = (k: (typeof PERKS)[number], i: number) => {
    const off = k.year && tier === 'month';
    return (
      <li key={i} className={cx(k.year && 'is-year', off && 'is-off')} style={{ ['--i' as string]: i } as React.CSSProperties}>
        <span className="pw-ico">
          <LineIcon name={off ? 'lock' : k.icon} size={17} />
        </span>
        <span className="pw-perk">{k.text(tier)}</span>
        {k.year && <span className="pw-tag">{off ? 'Yearly' : <LineIcon name="check" size={15} />}</span>}
      </li>
    );
  };
  return (
    <>
      <ul className="pw-perks" ref={ref}>
        {PERKS.slice(0, fit).map(row)}
        {fit < PERKS.length && (
          <li className="pw-more">
            <button type="button" onClick={() => (sfx('tap'), setAll(true))}>
              And {PERKS.length - fit} more
            </button>
          </li>
        )}
      </ul>
      <Sheet open={all} onClose={() => setAll(false)} title={`${NAME[tier]} gives you`}>
        <ul className="pw-perks pw-perks-all">{PERKS.map(row)}</ul>
      </Sheet>
    </>
  );
}

/** The second-app paywall names what they asked for, with its picture when it is one of the examples. */
function WishHead({ wish }: { wish: string }) {
  const ex = [...TOP_TEN, ...EXAMPLES].find((e) => e.words.toLowerCase() === wish.trim().toLowerCase());
  return (
    <div className="pw-wish" style={ex ? ({ ['--g' as string]: ex.glow } as React.CSSProperties) : undefined}>
      <span className="pw-wish-text">
        <span className="pw-kicker">Your next app</span>
        <b>{cap(wish.length > 60 ? wish.slice(0, 58).trimEnd() + '…' : wish)}</b>
        <span className="pw-wish-sub">Your free app is in use. A plan makes room for more.</span>
      </span>
      {ex && (
        <span className="pw-wish-phone" data-phone aria-hidden="true">
          <span style={{ background: exampleScreen(ex.key) }}>
            <i style={{ backgroundImage: `url(${exampleImg(ex.key)})` }} />
          </span>
        </span>
      )}
    </div>
  );
}

function More() {
  const [wish] = useState(() => peekWish());
  return <Plans w="more" wish={wish || undefined} />;
}

/* ---------- after paying ---------- */
/** An idea by its short name, for a button: "meal planner with a shopping list" is a meal planner. '' when it has none. */
const shortName = (words: string): string => {
  const s = words.replace(/ (?:with|for|that) .*$/, '');
  return s.split(' ').length > 3 || / of /.test(s) ? '' : s;
};
function Done() {
  const plan = usePlan();
  const tools = useTools();
  // What they had asked for. With the ranker, somebody who had asked for nothing is offered what goes best with their apps.
  const [asked] = useState(() => peekWish());
  const [next] = useState(() => (RANK && !asked ? rank(whoIs(tools), PLACES.paid).find((i) => shortName(i.words)) : undefined));
  const wish = asked || (next ? shortName(next.words) : '');
  const free = plan.tier === 'free';
  useEffect(() => {
    if (free) {
      go('', undefined, true);
      return;
    }
    const t = window.setTimeout(() => confetti(), 250);
    return () => window.clearTimeout(t);
  }, [free]);
  if (plan.tier === 'free') return <div className="scr" />;
  const tier: Paid = plan.tier;
  const left = Math.max(0, appsAllowed(tier) - tools.length);
  return (
    <div className="scr pw pw-done">
      <div className="pw-body">
        <span className="pw-badge" aria-hidden="true">
          <LineIcon name="check" size={34} />
        </span>
        <h1 className="pw-title">You’re on {NAME[tier]}</h1>
        <p className="pw-sub">
          Room for {appsAllowed(tier)} apps. {left} to go.
          {tier === 'year' ? ' Thank you for being one of the first.' : ''}
        </p>
      </div>
      <div className="pw-foot">
        {/* Never forced: what they asked for first, then anything else (Julian, slide 13). */}
        {wish && (
          <button type="button" className="pw-go" onClick={() => (next && holdWish(next.words), sfx('pick'), go('make', { k: uid() }, true))}>
            {wishHead(wish) === 'Make your next app' ? 'Make it' : wishHead(wish)}
          </button>
        )}
        <button
          type="button"
          className={wish ? 'pw-alt' : 'pw-go'}
          onClick={() => {
            sfx('pick');
            takeWish();
            go('start', undefined, true);
          }}
        >
          {wish ? 'Make something else' : 'Make your next app'}
        </button>
        <button type="button" className="pw-link" onClick={() => (takeWish(), go('', undefined, true))}>
          Back to your apps
        </button>
      </div>
    </div>
  );
}

/* ---------- the plan page ---------- */
type Why = 'miss' | 'cost' | 'later' | 'else';
const WHY: [Why, string][] = [
  ['miss', 'It didn’t make what I wanted'],
  ['cost', 'It costs too much'],
  ['later', 'I don’t need it right now'],
  ['else', 'Something else'],
];

function PlanPage() {
  const plan = usePlan();
  const tools = useTools();
  const [step, setStep] = useState<null | 'why' | Why | 'how'>(null);
  const paid = plan.tier !== 'free';
  const allowed = appsAllowed(plan.tier);
  const used = tools.length;
  const edits = editsUsed();
  return (
    <div className="scr pw pw-page you">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => go('you', undefined, true)}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">Your plan</h1>
      </div>
      <div className="scr-body">
        <div className="pw-card">
          <span className="pw-kicker">{paid ? 'Your plan' : 'Free plan'}</span>
          <b className="pw-card-name">{paid ? NAME[plan.tier as Paid] : 'Free'}</b>
          <span className="pw-card-price">{paid ? `${PRICE[plan.tier as Paid].billed} ${PRICE[plan.tier as Paid].per}` : 'One app, free for good'}</span>
          <div className="pw-meter">
            <span>
              Apps <b>{used} of {allowed}</b>
            </span>
            <i style={{ ['--f' as string]: Math.min(1, used / allowed) } as React.CSSProperties} />
          </div>
          {paid && (
            <div className="pw-meter">
              <span>
                Changes this month <b>{Math.min(edits, 10)} of 10</b>
              </span>
              <i style={{ ['--f' as string]: Math.min(1, edits / 10) } as React.CSSProperties} />
            </div>
          )}
          {!paid && (
            <button type="button" className="pw-go" onClick={() => (sfx('pick'), go('pay', { w: 'more' }))}>
              See plans
            </button>
          )}
        </div>
        <div className="y-group">
          <button
            type="button"
            className="y-row y-link"
            onClick={() => {
              sfx('tap');
              void restore().then((ok) => toast(ok ? 'Your plan is up to date' : 'No plan to restore on this Apple ID'));
            }}
          >
            <span className="y-ico" style={{ ['--t' as string]: '#007aff' }}>
              <LineIcon name="download" size={18} />
            </span>
            <span className="r-main">
              <span className="r-title">Restore purchases</span>
            </span>
            <I.next />
          </button>
          {paid && (
            <a className="y-row y-link" href={MANAGE_URL} target="_blank" rel="noreferrer">
              <span className="y-ico" style={{ ['--t' as string]: '#8e8e93' }}>
                <LineIcon name="sliders" size={18} />
              </span>
              <span className="r-main">
                <span className="r-title">Change plan</span>
              </span>
              <I.next />
            </a>
          )}
        </div>
        {paid && (
          <div className="y-group">
            <button type="button" className="y-row y-link y-danger" onClick={() => (sfx('tap'), setStep('why'))}>
              <span className="y-ico" style={{ ['--t' as string]: '#ff3b30' }}>
                <I.close />
              </span>
              <span className="r-main">
                <span className="r-title">Cancel</span>
              </span>
            </button>
          </div>
        )}
        <p className="y-foot">If you cancel, one app stays open and the rest are kept safe until you come back.</p>
      </div>

      <Sheet open={step === 'why'} onClose={() => setStep(null)} title="Why are you leaving?">
        <div className="pw-why">
          {WHY.map(([id, text]) => (
            <button
              key={id}
              type="button"
              className="pw-opt"
              onClick={() => {
                sfx('tap');
                track('pay_cancel_why', { why: id });
                setStep(id === 'else' || (id === 'cost' && !payDemo()) ? 'how' : id);
              }}
            >
              {text}
              <I.next />
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={step === 'miss'} onClose={() => setStep(null)} title="Let us make it right">
        <p>Tell us what you wanted and we’ll make it for you, free.</p>
        <button type="button" className="pw-go" onClick={() => (sfx('pick'), takeWish(), go('make', { k: uid() }))}>
          Describe it
        </button>
        <button type="button" className="pw-link" onClick={() => setStep('how')}>
          I still want to cancel
        </button>
      </Sheet>
      {/* Half price needs an offer set up in the App Store, so it shows only in the test (?pay=1). */}
      {!NATIVE && (
        <Sheet open={step === 'cost'} onClose={() => setStep(null)} title="Stay for half price">
          <p>Keep everything for half the price for the next 3 months.</p>
          <button
            type="button"
            className="pw-go"
            onClick={() => {
              sfx('pick');
              track('pay_cancel_offer', { took: 1 });
              setStep(null);
              toast('Half price comes with the App Store version');
            }}
          >
            Keep it at half price
          </button>
          <button type="button" className="pw-link" onClick={() => setStep('how')}>
            I still want to cancel
          </button>
        </Sheet>
      )}
      <Sheet open={step === 'later'} onClose={() => setStep(null)} title="Your apps stay safe">
        <p>If you cancel, one app stays open and the rest wait for you, with everything in them.</p>
        <button type="button" className="pw-go" onClick={() => setStep(null)}>
          Keep my plan
        </button>
        <button type="button" className="pw-link" onClick={() => setStep('how')}>
          I still want to cancel
        </button>
      </Sheet>
      {/* The last step (strategist chat, 19 Dec 22:21, after the deck): if they still say no, Apple's own subscription sheet
          opens over the app (StoreKit's manage-subscriptions sheet in the iPhone app; Apple's page on the web). Never the
          words "Cancel in Apple" (Julian, slide 14). */}
      <Sheet open={step === 'how'} onClose={() => setStep(null)} title="Before you go">
        <p>Apple handles the last step. Your subscription opens next, and you can cancel it there.</p>
        <button type="button" className="pw-go" onClick={() => setStep(null)}>
          Keep my plan
        </button>
        <a className="pw-alt pw-cont" href={MANAGE_URL} target="_blank" rel="noreferrer" onClick={() => track('pay_cancel_go', {})}>
          Continue
        </a>
        {!NATIVE && payDemo() && (
          <button
            type="button"
            className="pw-link"
            onClick={() => {
              endDemo();
              setStep(null);
              toast('Test plan ended');
            }}
          >
            End the test plan
          </button>
        )}
      </Sheet>
    </div>
  );
}
