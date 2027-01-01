// The one-time question before anything goes to the AI (see src/lib/consent.ts). Plain words, two buttons.
import '../sheets.css';
import '../you.css';
import '../privacy2.css';
import { NATIVE, PRIVACY_URL, STORE, TRIES } from '../config';
import { FOUND_Q, foundDone, foundDue } from '../lib/found';
import { MENUS } from '../lib/menus';
import { LineIcon } from './icons';
import { aiAgreed, answerAi, answerLook, shareAnswered, useAskingAi, useAskingLook, useAskingShare } from '../lib/consent';
import { readyOpen } from '../lib/plan';
import { acceptTerms, useTermsOk } from '../lib/terms';
import { NeedsOk } from '../pieces/NeedsOk';
import { TesterSheets } from '../pieces/TesterSheets';
import { PageText } from '../screens/Page';
import { Sheet, Slab } from './kit';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useRoute } from '../lib/router';
import { useStore } from '../lib/store';
import { SETTINGS0, type Settings, mayAskShare, patchSettings, setTracking, track } from '../lib/track';

/** One thing that is said, with a picture beside it (?menus=1); else just the words. */
const Line = ({ icon, tint, head, children }: { icon: string; tint: string; /** What the lines under it are about: only here, the words themselves are decided. */ head: string; children: ReactNode }) =>
  MENUS ? (
    <div className="mn-say">
      <i style={{ background: tint }}>
        <LineIcon name={icon} size={20} />
      </i>
      <b>{head}</b>
      {children}
    </div>
  ) : (
    <>{children}</>
  );

export function AiConsentHost() {
  const asking = useAskingAi();
  if (STORE) return <StoreAsk asking={asking} />;
  return (
    <Sheet open={asking} onClose={() => answerAi(false)} title="Before anything leaves your phone">
      <div className="k-consent">
        <p>
          What you type, and the choices you tap, are sent to <b>Claude</b>, an AI made by <b>Anthropic</b>, which writes your app. An AI can get things wrong, so check
          anything that matters.
        </p>
        <p>Your apps can also look things up, like the weather or a food, and ask Claude, like reading a photo of your meal. Only what that needs is sent.</p>
        <p>
          Please leave out anything private, like passwords, health details or other people’s information. What you save in your apps stays on this phone, unless you ask Claude about it there.{' '}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
            Privacy
          </a>
        </p>
        <Slab tone="acc" size="lg" sound="pick" onClick={() => answerAi(true)}>
          Agree and carry on
        </Slab>
        <Slab size="lg" sound="back" onClick={() => answerAi(false)}>
          Not now
        </Slab>
      </div>
    </Sheet>
  );
}

/**
 * The App Store version's question (22 December 2026, row 5.1 of tests/launch.md). ITS WORDS ARE DECIDED: tests/consent.py holds
 * them letter for letter, so a change here is a change there, and a new key in consent.ts when what is sent changes. Shorter since 25 December
 * 2026, with every fact still there. The words scroll and the two buttons do
 * not: both are in view on the smallest iPhone (375 by 667). Closing the sheet is "Not now".
 */
function StoreAsk({ asking }: { asking: boolean }) {
  const terms = useTermsOk();
  const looking = useAskingLook();
  return (
    <>
      <Terms open={asking && !terms} />
      <Sheet open={asking && terms} onClose={() => answerAi(false)} title="Can we send this to Claude?" look={MENUS ? { className: 'mn-ask' } : undefined}>
        <div className="k-consent ck">
          <div className="ck-words" tabIndex={0} role="group" aria-label="What is sent">
            <Line icon="pencil" tint="#ff7a45" head="What you type">
            <p>When we make or change an app for you, what you type and tap goes to Claude, an AI made by Anthropic, a company in the United States. A change sends the app too, but not what you saved in it.</p>
            </Line>
            <Line icon="camera" tint="#2f9e66" head="Photos and questions">
            <p>If an app reads a photo or answers a question, that is sent too. A look-up sends only what you search for.</p>
            </Line>
            {/* True since 22 December 2026 (rows 5.4 and 5.10): what is saved goes only when somebody asks about it. Beside such a button in one of
                our own apps a line says what it sends, and for an app the AI wrote SendAsk (below) shows the words themselves first. */}
            <Line icon="shield" tint="#3b7de0" head="Not who you are">
            <p>It goes through our own server. We add nothing that says who you are. What you save stays on this phone, unless you ask Claude about it.</p>
            </Line>
            <Line icon="timer" tint="#8a5cf0" head="How long it is kept">
            <p>Anthropic deletes it within 30 days, unless it is flagged for breaking Anthropic’s rules or the law needs it kept longer. It is not used to train Claude.</p>
            </Line>
            <Line icon="sparkle" tint="#e0508a" head="It can be wrong">
            <p>Claude can get things wrong. Leave out passwords and other people’s private details.</p>
            </Line>
          </div>
          <div className="ck-foot">
            <p className="ck-ask">Do you agree to Everything sending this to Anthropic?</p>
            <Slab tone="acc" size="lg" sound="pick" onClick={() => answerAi(true)}>
              I agree
            </Slab>
            <Slab size="lg" sound="back" onClick={() => answerAi(false)}>
              Not now
            </Slab>
            <p className="ck-note">Not now sends nothing. {readyOpen() && 'Some apps open without it. '}You can change this at any time in You, AI permission.</p>
            <a className="ck-link" href={PRIVACY_URL} target="_blank" rel="noreferrer">
              Privacy Policy
            </a>
          </div>
        </div>
      </Sheet>
      {/* Look-ups go to our own server and not to Claude, so they are asked about by themselves (22 December 2026): asking for the weather
          brought up the whole question about Claude. */}
      <Sheet open={looking} onClose={() => answerLook(false)} title="Can apps here look things up?">
        <div className="k-consent sh-wrap">
          <p>It sends what you search for, or the town you type for the weather, to our own server, which asks the source for it. We add nothing that says who you are.</p>
          <Slab tone="acc" size="lg" sound="pick" onClick={() => answerLook(true)}>
            Yes
          </Slab>
          <Slab size="lg" sound="back" onClick={() => answerLook(false)}>
            Not now
          </Slab>
        </div>
      </Sheet>
      <NeedsOk />
      <ShareAsk />
      {/* Only Julian's own build (30 December 2026): Apple's reviewer opens the one for people outside, and nobody had told Apple of these two. */}
      {TRIES && <TesterSheets />}
    </>
  );
}

/** Set once a mini app has been open on this phone (AppFrame.tsx). */
export const OPENED = 'opened-one';

/**
 * Whether we may count which screens are used (22 December 2026, row 5.5 of tests/launch.md, reopened): asked once, of adults, when they
 * come back from the first mini app they opened, so never over an app and never before there is anything to say it about. Nothing is
 * counted until the yes (canTrack in lib/track.ts). The switch under You puts the same question. Two buttons of one size and one colour; closing the sheet is a no.
 */
function ShareAsk() {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const opened = useStore<boolean>(OPENED, false);
  const { parts } = useRoute();
  const asked = useAskingShare();
  const since = useRef(0); // a second tap on "Yes, share" lands where an answer now stands: it is not one
  const [where, setWhere] = useState(false); // they said yes: the same sheet asks where they found us, once (lib/found.ts)
  const answer = (ok: boolean) => {
    if (ok) setTracking(true);
    else patchSettings({ share: 'no' });
    if (ok && foundDue()) (since.current = Date.now()), setWhere(true);
    shareAnswered();
  };
  const from = (id: string) => {
    if (Date.now() - since.current < 500) return;
    track('found_us', { from: id });
    foundDone();
    setWhere(false);
  };
  const no = () => (where ? from('none') : answer(false));
  const now = opened && !parts[0] && mayAskShare(s);
  // The library is seen first, and is there for the sheet to be drawn over: opened with the very first screen, it would stand outside the app.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!now) return setOpen(false);
    const t = window.setTimeout(() => setOpen(true), 500);
    return () => window.clearTimeout(t);
  }, [now]);
  return (
    <Sheet open={asked || (now && open) || where} onClose={no} title={where ? FOUND_Q.ask : 'Can we see which screens you use?'}>
      {where ? (
        <div className="p2-body p2-found">
          {FOUND_Q.opts.map((o) => (
            <Slab key={o.i} size="lg" sound="pick" onClick={() => from(o.i)}>
              {o.l}
            </Slab>
          ))}
          <button type="button" className="ck-link" onClick={() => from('none')}>
            {FOUND_Q.none}
          </button>
        </div>
      ) : (
      <div className="p2-body p2-share">
        <p>
          It helps us fix what is confusing. Never what you type. The counts go to PostHog, with a random name for this phone. Change it any time in You.
        </p>
        <Slab size="lg" sound="pick" onClick={() => answer(true)}>
          Yes, share
        </Slab>
        <Slab size="lg" sound="back" onClick={no}>
          No thanks
        </Slab>
        <a className="ck-link" href={PRIVACY_URL} target="_blank" rel="noreferrer">
          Privacy Policy
        </a>
      </div>
      )}
    </Sheet>
  );
}

/** What an app made with AI is about to send: its words, a few choices beside them, and a photo it was handed. */
export type Going = { words: string; with: string[]; image: string };
/**
 * Before anything an app the AI wrote sends to Claude, in the App Store version (22 December 2026, row 5.10 of tests/launch.md): the very
 * text, because nobody can say beforehand what a page like that puts in it. Every time, and closing it is "Not now".
 */
export function SendAsk({ name, going, onDone }: { name: string; going: Going | null; onDone: (ok: boolean) => void }) {
  return (
    <Sheet open={!!going} onClose={() => onDone(false)} title="Send this to Claude?">
      {going && (
        <div className="p2-body" data-private>
          <p>{name} wants to send this to Claude, an AI made by Anthropic. This is all of it.</p>
          <div className="p2-going" tabIndex={0} role="group" aria-label="What will be sent">
            {going.image && <img src={going.image} alt="The photo that will be sent" />}
            {going.words && <p>{going.words}</p>}
            {going.with.length > 0 && <p>{going.with.join('\n')}</p>}
          </div>
          <Slab tone="acc" size="lg" sound="pick" onClick={() => onDone(true)}>
            Send
          </Slab>
          <Slab size="lg" sound="back" onClick={() => onDone(false)}>
            Not now
          </Slab>
        </div>
      )}
    </Sheet>
  );
}

/**
 * The yes to the terms, for a phone that has not said it to the ones we have now: they changed since the age screen took it, or
 * there was no age screen (the web link with ?apple=1). Nothing is made before it (row 3.4). Then the question above, if that has
 * not been answered either.
 */
function Terms({ open }: { open: boolean }) {
  const [read, setRead] = useState<'' | 'terms' | 'rules'>('');
  return (
    <>
      <Sheet open={open} onClose={() => answerAi(false)} title="Our terms">
        <div className="k-consent">
          <p>To make an app, please read and accept our Terms of Use and Content rules. They say what may not be made, and what happens then.</p>
          <Slab size="lg" onClick={() => setRead('terms')}>
            Terms of Use
          </Slab>
          <Slab size="lg" onClick={() => setRead('rules')}>
            Content rules
          </Slab>
          <Slab
            tone="acc"
            size="lg"
            sound="pick"
            onClick={() => {
              acceptTerms();
              if (aiAgreed()) answerAi(true); // they said yes to the AI before the terms changed
            }}
          >
            I accept both
          </Slab>
          <Slab size="lg" sound="back" onClick={() => answerAi(false)}>
            Not now
          </Slab>
        </div>
      </Sheet>
      <Sheet open={open && !!read} onClose={() => setRead('')} title={read === 'rules' ? 'Content rules' : 'Terms of Use'} full>
        {read && <PageText id={read} />}
      </Sheet>
    </>
  );
}
