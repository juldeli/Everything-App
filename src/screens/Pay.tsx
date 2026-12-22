// The paywall and the plan page (Julian's picks, 19 December 2026; claude/Pay flow plan.md; Apple's side of them 22 December, rows
// 6.1 to 6.6 of tests/launch.md).
//
//   #/pay?w=first  after their first app: what they are safe from and what it costs, then the plans (PayV.tsx, A)
//   #/pay?w=more   one more app than they have room for: the plans, named after what they asked for (PayV.tsx, C); or, on a plan
//                  whose library is full, how to make room
//   #/pay?w=open   from a locked app (screens/Locked.tsx): the plans
//   #/pay?w=fix    one more change than comes before paying: the plans
//   #/pay?w=done   after paying: what they have now and the day their free days end, then what they asked for (never forced)
//   #/pay?w=keep   more apps than the plan holds: which of them stay open (Locked.tsx, Pick)
//   #/pay?w=plan   the plan page, always in You while there are plans: what they have, Restore, Change, Cancel
//
// Nothing here can charge anyone yet: plans are off (PAY_LIVE in lib/plan.ts), the iPhone app holds none of these screens until
// they are on, and ?pay=1 shows them on the web link with pretend buying.
//
// What is only there for that test says !NATIVE (22 December 2026), so the iPhone app will never hold it: the "Test only" line,
// ending the pretend plan, and the paywalls that were not picked, the older one at the end of this file among them.
import '../pay2.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NATIVE, RANK } from '../config';
import { exampleImg } from '../lib/examples';
import { exampleScreen } from '../lib/example-tops';
import { appOf } from '../lib/first';
import { holdWish, peekWish, takeWish } from '../lib/make';
import { HOLDS, PAYS, appleSheet, appsAllowed, counted, editsUsed, endDemo, getAccess, getPlan, keeps, knownGoods, manage, markFirstSeen, payDemo, payOn, remindTrial, shopBusy, swapsUsed, syncPlan, tooMany, useAccess, whyNot } from '../lib/plan';
import { useAiPermission } from '../lib/consent';
import { MANAGE_URL, type PlanId, byDay, dayOf, each, freeDays, inFull, lastFree, momentOf, remindAt, saving } from '../lib/shop';
import { PLACES, rank } from '../lib/rank';
import { whoIs } from '../lib/ranked';
import { go, type Route } from '../lib/router';
import { sfx } from '../lib/sound';
import { tellServer, tryEnded } from '../lib/try';
import { useTools } from '../lib/tools';
import { track } from '../lib/track';
import { cx, uid } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Sheet, confetti, toast } from '../ui/kit';
import { useCalmFrame } from './Journey';
import { FEEL, FirstV, Legal, NAME, PlansV, RunUp, type Step, Still, type V, askedFor, exFor, notNow, payVersion, sayRestore, useBuy, useGoods, useStill, wishHead } from './PayV';
import { AppPeek, markStyle, useLook, useOneLine } from './Home';
import { Full, Pick, planSays } from './Locked';

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export function Pay({ route }: { route: Route }) {
  return PAYS ? <Pages route={route} /> : null;
}

function Pages({ route }: { route: Route }) {
  useCalmFrame();
  const w = route.q.w || 'first';
  const [viewed] = useState(() => (track('pay_view', { w, demo: payDemo() ? 1 : 0 }), true));
  void viewed;
  // Marked seen only once it really shows (the review: marking before could lose it).
  const [marked] = useState(() => (w === 'first' && (tryEnded(), markFirstSeen()), true));
  void marked;
  // A plan that comes by itself while a paywall is up, from a parent's yes or another phone, counts at once (row 6.3): no tap.
  const { open } = useAccess();
  const was = useRef(open);
  useEffect(() => {
    if (open && !was.current && !shopBusy() && ['first', 'more', 'open', 'fix'].includes(w)) go('pay', { w: 'done', ...(route.q.t ? { t: route.q.t } : {}) }, true);
    was.current = open;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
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
      <Which w={w} of={route.q.t || ''} />
    </>
  );
}

function Which({ w, of }: { w: string; of: string }) {
  const tools = useTools();
  const [why] = useState(() => (w === 'more' ? whyNot() : '')); // as it was when they came: buying does not swap the page under them
  const [has] = useState(() => getAccess().open);
  if (w === 'done') return <Done of={of} />;
  if (w === 'keep' && tooMany(getAccess(), tools)) return <Pick of={of} />;
  // Somebody with a plan has nothing to buy here: room to make, or their plan as it is.
  if (why === 'full' || why === 'swaps') return <Full why={why} />;
  if (w === 'plan' || (has && w !== 'up')) return <PlanPage />;
  const v = payVersion(w);
  if (!NATIVE && !v) return w === 'more' ? <More /> : <First />;
  const tool = tools.find((t) => t.id === of);
  if (w === 'more') return <PlansV v={v || 'c'} w={w} wish={peekWish() || undefined} />;
  if (w === 'open') return <PlansA w={w} tool={tool} head="Open your apps again" />;
  if (w === 'fix') return <PlansA w={w} tool={tool} head="Keep changing it" />;
  if (w === 'up') return <PlansV v="c" w={w} head={`Keep up to ${HOLDS.year.apps} apps`} />;
  return <FirstPick v={v || 'a'} />;
}

/**
 * The paywall after their first app. What ships is two pages at most: the one that says what they are safe from and what it will
 * cost, and the plans. Without free days there is nothing to say first, so the plans come at once; and so they do when the shop has
 * not answered yet, rather than a page that changes under them.
 */
function FirstPick({ v }: { v: V }) {
  const still = FEEL ? useStill() : false;
  const [known] = useState(() => knownGoods()?.year);
  const { goods } = useGoods(); // the shop is asked again for this visit: where it no longer gives free days, no page says that it does
  const year = goods?.year || known;
  const pages: Step[] = ['plans'];
  if (known?.free && v !== 'c') pages.unshift('cost');
  // A link that asks for one by name shows the page it once began with too (tests/run.py walks it).
  if (!NATIVE && askedFor() && v !== 'c') pages.unshift('app');
  const [n, setN] = useState(0);
  const next = () => setN((x) => x + 1);
  if (FEEL && v === 'a' && still !== false) return still ? <Still w="first" steps={pages} year={year} /> : <div className="scr" />;
  if (!NATIVE && pages[n] === 'app') return <FirstV v={v} onNext={next} />;
  if (pages[n] === 'cost' && year?.free) return <RunUp v={v} p={year} onNext={next} />;
  return <PlansV v={v} w="first" />;
}

/** The plans alone, on the first paywall's sheet; with ?feel=runup in the frame that stands still. */
function PlansA(o: { w: string; tool?: Tool; head: string }) {
  const still = FEEL ? useStill() : false;
  if (FEEL && still !== false) return still ? <Still {...o} /> : <div className="scr" />;
  return <PlansV v="a" {...o} />;
}

/* ---------- after paying ---------- */
/** An idea by its short name, for a button: "meal planner with a shopping list" is a meal planner. '' when it has none. */
const shortName = (words: string): string => {
  const s = words.replace(/ (?:with|for|that) .*$/, '');
  return s.split(' ').length > 3 || / of /.test(s) ? '' : s;
};
function Done({ of }: { of: string }) {
  const a = useAccess();
  const tools = useTools();
  const { goods } = useGoods();
  const changing = tools.some((t) => t.id === of); // they were changing this one, and what they asked for is still held
  // What they had asked for. With the ranker, somebody who had asked for nothing is offered what goes best with their apps.
  const [asked] = useState(() => peekWish());
  const [next] = useState(() => (RANK && !asked && !changing ? rank(whoIs(tools), PLACES.paid).find((i) => shortName(i.words)) : undefined));
  const wish = asked || (next ? shortName(next.words) : '');
  const [note, setNote] = useState<'' | 'yes' | 'no'>('');
  const open = a.open && a.tier !== 'free';
  const trial = a.why === 'trial';
  useEffect(() => {
    if (!open) {
      go('', undefined, true);
      return;
    }
    void tellServer(); // our server asks the shop about it now, so the next app is not stopped for want of a plan
    const t = window.setTimeout(() => (confetti(), sfx('win')), 250);
    return () => window.clearTimeout(t);
  }, [open]);
  // The note on the phone before the free days end. The phone is asked for it only now, once they have bought, with the words
  // that say what it is for on the screen behind its question. What follows a no is said here, and is done (screens/Locked.tsx).
  useEffect(() => {
    if (!trial) return;
    const t = window.setTimeout(() => void remindTrial(true).then((ok) => setNote(ok ? 'yes' : 'no')), 1400);
    return () => window.clearTimeout(t);
  }, [trial]);
  if (!open) return <div className="scr" />;
  const tier = a.tier as PlanId;
  const room = appsAllowed(tier);
  const p = goods?.[tier];
  return (
    <div className="scr pw pw-done">
      <div className="pw-body">
        <span className="pw-badge" aria-hidden="true">
          <LineIcon name="check" size={34} />
        </span>
        <h1 className="pw-title">You’re on {NAME[tier]}</h1>
        <p className="pw-sub">
          Keep up to {room} apps. You have {counted(tools).length}.
        </p>
        {trial && (
          <div className="pl-days">
            <b>Free until {dayOf(a.until)}</b>
            <p>
              {p ? `Then ${p.price} ${each(p)}. ` : ''}Cancel before {momentOf(lastFree(a.until), true)} and you pay nothing.
            </p>
            <p className="pl-note">
              <LineIcon name="bell" size={18} />
              <span>
                {note === 'no'
                  ? 'Without notes from us, the day stands at the top of your apps until then.'
                  : `We’ll remind you on ${dayOf(remindAt(getPlan().at, a.until))}, with a note on this phone.`}
              </span>
            </p>
          </div>
        )}
      </div>
      <div className="pw-foot">
        {/* Never forced: what they asked for first, then anything else (Julian, slide 13). */}
        {wish && (
          <button type="button" className="pw-go" onClick={() => (next && holdWish(next.words), sfx('pick'), go('make', { k: uid() }, true))}>
            {wishHead(wish) === 'Make your next app' ? 'Make it' : wishHead(wish)}
          </button>
        )}
        {changing && (
          <button type="button" className="pw-go" onClick={() => (sfx('pick'), go('make', { edit: of, k: uid() }, true))}>
            Carry on with your change
          </button>
        )}
        <button
          type="button"
          className={wish || changing ? 'pw-alt' : 'pw-go'}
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

/** One row that goes somewhere. */
function Line({ icon, tile, title, onClick, href }: { icon: string; tile: string; title: string; onClick?: () => void; href?: string }) {
  const inside = (
    <>
      <span className="y-ico" style={{ ['--t' as string]: tile }}>
        <LineIcon name={icon} size={18} />
      </span>
      <span className="r-main">
        <span className="r-title">{title}</span>
      </span>
      <I.next />
    </>
  );
  return href ? (
    <a className="y-row y-link" href={href} target="_blank" rel="noreferrer" onClick={(e) => openApple(e)}>
      {inside}
    </a>
  ) : (
    <button type="button" className="y-row y-link" onClick={onClick}>
      {inside}
    </button>
  );
}
/** Apple's own page for a subscription: its sheet over the app where the app can open it, else its address, as the link it is. */
function openApple(e: React.MouseEvent): void {
  if (!appleSheet()) return;
  e.preventDefault();
  void manage();
}

function PlanPage() {
  const a = useAccess();
  const tools = useTools();
  const { goods } = useGoods();
  const [leaving, setLeaving] = useState(false);
  const edits = editsUsed();
  useEffect(() => void syncPlan(true), []);
  const tier = a.open && a.tier !== 'free' ? a.tier : null;
  const room = appsAllowed(a.tier);
  const says = planSays(a, tier ? goods?.[tier] : undefined);
  const young = !payOn(); // under 13: the shop is never asked for anything
  const ai = useAiPermission();
  // Nothing of the AI's here, so there is nothing to have a plan for: no price, and nothing to buy (row 6.4).
  const none = young || (!tier && a.why === 'never' && !ai && !counted(tools).length);
  const over = tooMany(a, tools);
  const goesOn = tier && ['trial', 'paid', 'late', 'unheard'].includes(a.why); // there is a renewal to end
  return (
    <div className="scr pw pw-page you">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => go('you', undefined, true)}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">Your plan</h1>
      </div>
      <div className="scr-body pl-page">
        <div className="pw-card">
          <b className="pw-card-name">{none ? 'No plan needed' : tier ? NAME[tier] : 'No plan'}</b>
          <p className="pl-say">{none ? 'Plans are for apps made with AI. You have none, so there is nothing to pay for.' : says.line}</p>
          {!none && says.more && <p className="pl-more">{says.more}</p>}
          {says.link && (
            <a className="pl-link" href={says.link.href} target="_blank" rel="noreferrer">
              {says.link.text}
            </a>
          )}
          {tier && (
            <>
              <Meter name="Apps" n={counted(tools).length} of={room} />
              <Meter name="Changes this month" n={edits} of={HOLDS[tier].edits} />
              {counted(tools).length >= room - 1 && <Meter name="Swaps this month" n={swapsUsed()} of={HOLDS[tier].swaps} />}
            </>
          )}
          {!tier && !none && (
            <button type="button" className="pw-go" onClick={() => (sfx('pick'), go('pay', { w: a.why === 'never' ? 'more' : 'open' }))}>
              See plans
            </button>
          )}
        </div>
        {over > 0 && (
          <div className="y-group">
            <Line icon="grid" tile="#007aff" title="Choose which apps stay open" onClick={() => (sfx('tap'), go('pay', { w: 'keep' }))} />
          </div>
        )}
        {!young && (
          <div className="y-group">
            <Line icon="repeat" tile="#34c759" title="Restore purchases" onClick={() => void sayRestore()} />
            {tier && <Line icon="sliders" tile="#8e8e93" title="Change plan" href={MANAGE_URL} />}
          </div>
        )}
        {goesOn && (
          <div className="y-group">
            <button type="button" className="y-row y-link y-danger" onClick={() => (sfx('tap'), setLeaving(true))}>
              <span className="y-ico" style={{ ['--t' as string]: '#ff3b30' }}>
                <I.close />
              </span>
              <span className="r-main">
                <span className="r-title">Cancel</span>
              </span>
            </button>
          </div>
        )}
        {!NATIVE && tier && payDemo() && (
          <button type="button" className="pw-link" onClick={() => (endDemo(), toast('Test plan ended'))}>
            End the test plan
          </button>
        )}
      </div>
      <Leave open={leaving} onClose={() => setLeaving(false)} />
    </div>
  );
}

function Meter({ name, n, of }: { name: string; n: number; of: number }) {
  return (
    <div className="pw-meter">
      <span>
        {name}{' '}
        <b>
          {Math.min(n, of)} of {of}
        </b>
      </span>
      <i style={{ ['--f' as string]: Math.min(1, n / of) } as React.CSSProperties} />
    </div>
  );
}

const WHY: [string, string][] = [
  ['miss', 'It didn’t make what I wanted'],
  ['cost', 'It costs too much'],
  ['later', 'I don’t need it right now'],
  ['else', 'Something else'],
];
/**
 * Cancelling, on one screen (row 6.4): what happens to their apps and on which day, a reason if they care to give one, and Apple's
 * own sheet, where it is ended. Two taps from the plan page. Never the words "Cancel in Apple" (Julian, slide 14).
 * AN OFFER WOULD GO between the reasons and the buttons, one at most, and only one that is really set up in the App Store. There is
 * none, so there is nothing there.
 */
function Leave({ open, onClose }: { open: boolean; onClose: () => void }) {
  const a = useAccess();
  const [why, setWhy] = useState('');
  const day = a.until ? dayOf(a.until) : '';
  return (
    <Sheet open={open} onClose={onClose} title="Cancel your plan">
      <div className="pl-leave">
        <p>
          {day ? `Your apps stay open until ${day}. ` : ''}After that, {keeps() === 'one' ? 'your first app stays open and the rest are locked' : 'they are locked'}, with everything in them kept.
          {a.why === 'trial' && ` Cancel before ${momentOf(lastFree(a.until), true)} and you pay nothing.`}
        </p>
        <p className="pl-ask">Tell us why, if you like</p>
        <div className="pw-why" role="group" aria-label="Why, if you like">
          {WHY.map(([id, text]) => (
            <button key={id} type="button" className="pw-opt" aria-pressed={why === id} onClick={() => (sfx('tap'), setWhy(why === id ? '' : id))}>
              {text}
            </button>
          ))}
        </div>
        <p className="pl-last">Apple handles the last step. Your subscription opens next, and you cancel it there.</p>
        <a
          className="pw-go pw-cont"
          href={MANAGE_URL}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            if (why) track('pay_cancel_why', { why });
            track('pay_cancel_go', {});
            openApple(e);
            onClose();
          }}
        >
          Continue
        </a>
        <button type="button" className="pw-alt" onClick={onClose}>
          Keep my plan
        </button>
      </div>
    </Sheet>
  );
}

/* ---------------------------------------------------------------------------------------------------------------------------
   The older paywall (0.76), only on the web link behind ?pay=1&v=0: tests/run.py still walks it. Not picked, so never in the
   iPhone app. Its prices come from the stand-in shop too, and it promises only what the build does.
   --------------------------------------------------------------------------------------------------------------------------- */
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
        <p className="pw-sub">With a plan, keep more.</p>
        <ul className="pw-list">
          {[
            ['grid', `Keep up to ${HOLDS.year.apps} apps with Yearly`],
            ['pencil', 'Change any app by saying what to change'],
            ['clock', 'Cancel any time in Your plan'],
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

function Plans({ w, onBack, wish }: { w: string; onBack?: () => void; wish?: string }) {
  const { goods } = useGoods();
  const { tier, pick, start, busy } = useBuy(w, goods);
  const p = goods?.[tier];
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
            <em className="pw-save">{saving(goods)}</em>
          </button>
        </div>
        <div className="pw-price" key={tier}>
          <span className="pw-billed">
            <b>{p?.price}</b> {p && each(p)}
          </span>
          <span className="pw-per">{p && [freeDays(p), byDay(p)].filter(Boolean).join(' · ')}</span>
        </div>
        <Perks tier={tier} />
      </div>
      <div className="pw-foot">
        <button type="button" className="pw-go" disabled={busy || !p} onClick={() => void start()}>
          {busy ? 'One moment…' : `Start ${NAME[tier].toLowerCase()} plan`}
        </button>
        <p className="pw-renew">{p && `${cap(inFull(p))}. Renews every ${p.every.unit} until you cancel, any time in Your plan.`}</p>
        <Legal />
      </div>
    </div>
  );
}

/** What a plan gives, in the order the older paywall lists it. `year` marks what only Yearly has. */
const PERKS: { icon: string; text: (t: PlanId) => string; year?: boolean }[] = [
  { icon: 'grid', text: (t) => `Keep up to ${HOLDS[t].apps} apps, anything you want` },
  { icon: 'pencil', text: (t) => `Change any app, ${HOLDS[t].edits} times a month` },
  { icon: 'repeat', text: (t) => `Swap apps, ${HOLDS[t].swaps} a month once full` },
  { icon: 'layers', text: () => `Keep ${HOLDS.year.apps - HOLDS.month.apps} more apps than Monthly`, year: true },
];

/** What the chosen plan gives. On Monthly what only Yearly has still shows, locked, so Yearly stands out. As many as fit
 *  are shown; the rest are one tap away, so the page never scrolls (rule 3). */
function Perks({ tier }: { tier: PlanId }) {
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

/** The second-app paywall names what they asked for, with its picture when it is one of the examples. Never what they said about
 *  themselves (the second line of a wish from the new first screens, lib/first.ts). */
function WishHead({ wish: whole }: { wish: string }) {
  const wish = appOf(whole);
  const ex = exFor(wish);
  return (
    <div className="pw-wish" style={ex ? ({ ['--g' as string]: ex.glow } as React.CSSProperties) : undefined}>
      <span className="pw-wish-text">
        <span className="pw-kicker">Your next app</span>
        <b>{cap(wish.length > 60 ? wish.slice(0, 58).trimEnd() + '…' : wish)}</b>
        <span className="pw-wish-sub">Your free app is in use. With a plan you keep more.</span>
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
