// What somebody sees when a plan is not open (22 December 2026, row 6.3 of tests/launch.md): the page in a locked app's place, the
// mark on its card in the library, the one line at the top of the library, and the page for a library that is full. What is open
// and what is locked is worked out in one place, access() in lib/plan.ts; nothing here decides it.
//
// The rule for the words: what happened, that the apps and everything in them are kept, how to open them, and Restore. Nothing is
// ever deleted by a plan ending, so nothing here may sound as if it could be.
import '../pay2.css';
import { useEffect, useRef, useState } from 'react';
import { type Access, HOLDS, PAYS, appsAllowed, counted, getAccess, isSmall, keeps, payOn, syncPlan, useAccess, useLock, useNote } from '../lib/plan';
import { BILLING_URL, type Product, dayOf, each, lastFree } from '../lib/shop';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { getTools, useTools } from '../lib/tools';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Slab, toast } from '../ui/kit';
import { markStyle, useLook } from './Home';
import { useCalmFrame } from './Journey';
import { sayRestore } from './PayV';

export type Says = { line: string; more?: string; link?: { text: string; href: string } };
const KEPT = 'Your apps are kept on this phone, with everything in them.';

/** What is so about somebody's plan now, in words, with the day in it. The plan page, the locked page and the library's line all
 *  say it from here. `p`: the plan as the shop prices it, when it is known. */
export function planSays(a: Access, p?: Product): Says {
  const day = a.until ? dayOf(a.until) : '';
  switch (a.why) {
    case 'trial':
      return { line: `Free until ${day}.`, more: `${p ? `Then ${p.price} ${each(p)}. ` : ''}Cancel before ${dayOf(lastFree(a.until))} and you pay nothing.` };
    case 'trial-off':
      return { line: `Free until ${day}. It ends then, and you will not be charged.`, more: KEPT };
    case 'paid':
      return { line: day ? `Renews on ${day}.` : 'Your plan is open.' };
    case 'off':
      return { line: `Open until ${day}. It will not renew.`, more: KEPT };
    case 'late':
      return { line: `Your last payment did not go through. Apple is trying again, and your apps stay open until ${day}.`, link: { text: 'Check how you pay', href: BILLING_URL } };
    case 'unheard':
      return { line: `We could not check your plan. Connect to the internet before ${day} and nothing changes.` };
    case 'stale':
      return { line: 'We could not check your plan for some time. Connect to the internet, and it opens again if it is still running.', more: KEPT };
    case 'trial-over':
      return { line: `Your free days ended on ${day}.`, more: KEPT };
    case 'lapsed':
      return { line: `Your plan ended on ${day}.`, more: KEPT };
    case 'unpaid':
      return { line: `Your plan ended on ${day}, because a payment did not go through.`, more: KEPT, link: { text: 'Check how you pay', href: BILLING_URL } };
    case 'refunded':
      return { line: 'Your plan was refunded, so it has ended.', more: KEPT };
    default:
      return { line: keeps() === 'one' ? 'Your first app stays open. A plan makes room for more.' : `A plan opens your apps, and makes room for up to ${HOLDS.year.apps}.` };
  }
}

/** What happened, as a heading and the few words after it, for the page in a locked app's place. */
function whatHappened(name: string, a: Access): [string, string] {
  const day = a.until ? dayOf(a.until) : '';
  const kept = `${name} is kept on this phone, with everything in it. A\u00a0plan opens it again.`;
  switch (a.why) {
    case 'trial-over':
      return ['Your free days have ended', `They ended on ${day}. ${kept}`];
    case 'unpaid':
      return ['A payment did not go through', `So your plan ended on ${day}. ${kept}`];
    case 'refunded':
      return ['Your plan was refunded', `So it has ended. ${kept}`];
    case 'stale':
      return ['We could not check your plan', `Connect to the internet, and ${name} opens again if your plan is still running. Everything in it is kept on this phone.`];
    case 'never':
      return [`${name} is saved`, 'Everything in it is kept on this phone. A\u00a0plan opens it.'];
    default:
      return ['Your plan has ended', `${day ? `It ended on ${day}. ` : ''}${kept}`];
  }
}

/** The page in a locked app's place. */
export function Locked({ tool, why }: { tool: Tool; why: Access }) {
  const look = useLook(tool);
  const tools = useTools();
  const [busy, setBusy] = useState(false);
  useCalmFrame();
  useEffect(() => {
    track('pay_locked', { why: why.why });
    void syncPlan(); // it may have been renewed since this phone last heard
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [head, text] = whatHappened(tool.name, why);
  const link = planSays(why).link;
  // What stays open is worth saying: the first app they made, or a small one they have.
  const first = tools.find((t) => isSmall(t.id)) || (keeps() === 'one' ? counted(tools)[0] : undefined);
  const plans = () => (sfx('pick'), go('pay', { w: 'open', t: tool.id }));
  const again = async () => {
    setBusy(true);
    await syncPlan(true);
    setBusy(false);
    if (!getAccess().open) toast('We still could not check it. Is this phone online?');
  };
  return (
    <div className="scr mk sh-no pl-locked">
      <div className="scr-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{tool.name}</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="sh-mid pl-mid">
          <span className="pl-mark h-mk" style={markStyle(look.app ? look.acc : '#8e8e93')} aria-hidden="true">
            <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
              {look.mark}
              <i />
            </span>
            <span className="pl-shut">
              <LineIcon name="lock" size={16} />
            </span>
          </span>
          <h1 className="sh-say">{head}</h1>
          <p>
            {text}
            {first && first.id !== tool.id && ` ${first.name} stays open.`}
          </p>
          {link && (
            <a className="pl-link" href={link.href} target="_blank" rel="noreferrer">
              {link.text}
            </a>
          )}
        </div>
      </div>
      <div className="scr-foot">
        {why.why === 'stale' ? (
          <>
            <Slab tone="acc" size="lg" disabled={busy} onClick={() => void again()}>
              {busy ? 'One moment' : 'Check again'}
            </Slab>
            <Slab size="lg" onClick={plans}>
              See plans
            </Slab>
          </>
        ) : (
          <Slab tone="acc" size="lg" onClick={plans}>
            See plans
          </Slab>
        )}
        <Slab size="lg" tone={why.why === 'stale' ? 'flat' : 'card'} onClick={() => void sayRestore()}>
          Restore purchases
        </Slab>
      </div>
    </div>
  );
}

/**
 * One app's screen, or the locked page in its place. An app that was open when they came to it stays open while they are in it:
 * a plan that ends at midnight does not take somebody's app from under their fingers. A locked one opens as soon as there is a plan.
 */
export function Lockable({ tool, children }: { tool: Tool; children: React.ReactNode }) {
  return PAYS ? <Watched tool={tool}>{children}</Watched> : <>{children}</>;
}
function Watched({ tool, children }: { tool: Tool; children: React.ReactNode }) {
  const now = useLock(tool.id);
  const open = useRef(!now);
  if (!now) open.current = true;
  return open.current || !now ? <>{children}</> : <Locked tool={tool} why={now} />;
}

/** The mark on a locked app's card: a lock over its picture, which stays, because the app and what is in it are kept. The card says
 *  its own words to somebody who cannot see it, so "Locked" is tied to it here. */
export function LockMark({ id }: { id: string }) {
  const why = useLock(id);
  return why ? (
    <span
      className="pl-lock"
      ref={(e) => {
        const card = e?.closest('button');
        card?.setAttribute('aria-describedby', 'lock-' + id);
        return () => card?.removeAttribute('aria-describedby');
      }}
    >
      <LineIcon name="lock" size={20} />
      <span hidden id={'lock-' + id}>
        Locked
      </span>
    </span>
  ) : null;
}

/** The one line at the top of the library, when there is something to know about the plan: a payment that did not go through, a
 *  plan that could not be checked, free days that end and no note on the phone to say so, or a plan that has ended. */
export function PlanLine() {
  return PAYS ? <Lines /> : null;
}
function Lines() {
  const a = useAccess();
  const note = useNote();
  useEffect(() => void syncPlan(), []);
  if (!payOn()) return null;
  const day = a.until ? dayOf(a.until) : '';
  const text =
    a.why === 'late'
      ? 'Your last payment did not go through. Apple is trying again.'
      : a.why === 'unheard'
        ? `We could not check your plan. Connect to the internet before ${day}.`
        : a.why === 'trial' && !note
          ? `Your free days end on ${day}.`
          : a.why === 'never' || a.open
            ? ''
            : a.why === 'stale'
              ? 'We could not check your plan. Connect to the internet.'
              : 'Your plan has ended. Your apps are kept.';
  if (!text) return null;
  return (
    <button type="button" className={cx('pl-line', a.why === 'late' && 'is-late')} onClick={() => (sfx('tap'), go('pay', { w: 'plan' }))}>
      <LineIcon name={a.why === 'late' || a.why === 'unheard' || a.why === 'stale' ? 'repeat' : 'clock'} size={18} />
      <span>{text}</span>
      <I.next />
    </button>
  );
}

/** Somebody on a plan wants one app more than it holds: how to make room, not something to buy (except a larger plan). */
export function Full({ why }: { why: 'full' | 'swaps' }) {
  const a = getAccess();
  const tier = a.tier === 'free' ? 'month' : a.tier;
  const next = new Date();
  next.setDate(1);
  next.setMonth(next.getMonth() + 1);
  const swaps = HOLDS[tier].swaps;
  return (
    <div className="scr mk sh-no pl-locked">
      <div className="scr-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        <div className="t-name">
          <span className="clip">Your library</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="sh-mid">
          <h1 className="sh-say">{why === 'full' ? `You have ${counted(getTools()).length} of ${appsAllowed(tier)} apps` : `You have swapped ${swaps} apps this month`}</h1>
          <p>
            {why === 'full'
              ? `To make another, remove one you no longer use: press and hold it in your library. You can do that ${swaps} times a month.`
              : `Once your library is full, a new app takes another’s place, up to ${swaps} times a month. You can make the next one on ${dayOf(next.getTime())}.`}
          </p>
        </div>
      </div>
      <div className="scr-foot">
        <Slab tone="acc" size="lg" onClick={() => go('', undefined, true)}>
          Go to my apps
        </Slab>
        {tier === 'month' && (
          <Slab size="lg" onClick={() => (sfx('pick'), go('pay', { w: 'up' }, true))}>
            See Yearly, with room for {HOLDS.year.apps}
          </Slab>
        )}
      </div>
    </div>
  );
}
