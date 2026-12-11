// The one-time question before anything goes to the AI (see src/lib/consent.ts). Plain words, two buttons.
import { PRIVACY_URL } from '../config';
import { answerAi, useAskingAi } from '../lib/consent';
import { Sheet, Slab } from './kit';

export function AiConsentHost() {
  const asking = useAskingAi();
  return (
    <Sheet open={asking} onClose={() => answerAi(false)} title="Before anything leaves your phone">
      <div className="k-consent">
        <p>
          What you type, and the choices you tap, are sent to <b>Claude</b>, an AI made by <b>Anthropic</b>, which writes your app. An AI can get things wrong, so check
          anything that matters.
        </p>
        <p>Your apps can also look things up, like the weather or a food, and ask Claude, like reading a photo of your meal. Only what that needs is sent.</p>
        <p>
          Please leave out anything private, like passwords, health details or other people’s information. What you save in your apps stays on this phone.{' '}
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
