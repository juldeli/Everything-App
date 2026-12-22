// The one-time question before anything goes to the AI (see src/lib/consent.ts). Plain words, two buttons.
import '../you.css';
import { PRIVACY_URL, STORE } from '../config';
import { COACHES_SEND_SAVED, aiAgreed, answerAi, useAskingAi } from '../lib/consent';
import { acceptTerms, useTermsOk } from '../lib/terms';
import { NeedsOk } from '../pieces/NeedsOk';
import { PageText } from '../screens/Page';
import { Sheet, Slab } from './kit';
import { useState } from 'react';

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
 * them letter for letter, so a change here is a change there, and a new key in consent.ts. The words scroll and the two buttons do
 * not: both are in view on the smallest iPhone (375 by 667). Closing the sheet is "Not now".
 */
function StoreAsk({ asking }: { asking: boolean }) {
  const terms = useTermsOk();
  return (
    <>
      <Terms open={asking && !terms} />
      <Sheet open={asking && terms} onClose={() => answerAi(false)} title="Can we send this to Claude?">
        <div className="k-consent ck">
          <div className="ck-words" tabIndex={0} role="group" aria-label="What is sent">
            <p>
              To make your app we send what you type, and the answers you tap, to Claude. Claude is an AI made by Anthropic, a company in the United States. If you ask for a
              change, the app is sent too, but not what you saved in it.
            </p>
            <p>
              Some apps ask Claude for help, like reading a photo of your meal or answering your question. Then that photo or question is sent too. Apps can also look things up,
              like the weather or a food. Then only what you search for is sent.
            </p>
            {COACHES_SEND_SAVED ? (
              <p>
                What goes to Claude goes through our own server. We add nothing that says who you are. In a sleep, quit or skincare app, the coach also sends details you saved
                there.
              </p>
            ) : (
              <p>What goes to Claude goes through our own server. We add nothing that says who you are. What you save in your apps stays on this phone.</p>
            )}
            <p>
              Anthropic deletes what we send within 30 days, unless it is flagged for breaking Anthropic’s rules or the law needs it kept longer. It is not used to train Claude.
            </p>
            <p>Claude is an AI, not a person. It can get things wrong. Please leave out passwords and other people’s private details.</p>
          </div>
          <div className="ck-foot">
            <p className="ck-ask">Do you agree to Everything sending this to Anthropic?</p>
            <Slab tone="acc" size="lg" sound="pick" onClick={() => answerAi(true)}>
              I agree
            </Slab>
            <Slab size="lg" sound="back" onClick={() => answerAi(false)}>
              Not now
            </Slab>
            <p className="ck-note">Not now sends nothing. You can still use the apps in Ready now. You can change this at any time in You, AI permission.</p>
            <a className="ck-link" href={PRIVACY_URL} target="_blank" rel="noreferrer">
              Privacy Policy
            </a>
          </div>
        </div>
      </Sheet>
      <NeedsOk />
    </>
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
