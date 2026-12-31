// What is on a button that listens: the microphone, and the tick that ends it, on one coral disc that grows out of the microphone (31 December
// 2026, Julian: "the send button and the dictate button, and when it like turns into a square, like it all looks unsatisfying"). After
// Perplexity's: there the microphone fills with the app's colour, becomes a tick and slides into the place of the big button, which shrinks
// away under it; only that one button is left while it listens, with a ring that goes out from it. Measured on its film: design/motion-sources.md.
// The moves are in styles.css, under "dictation"; each is a plain CSS transition, so a second tap turns it round where it is.
import type { ReactElement } from 'react';

export type EarState = 'mic' | 'hear' | 'send';

/** All its pictures lie on each other, and `now` says which is seen: nothing is taken off the screen, so nothing pops. */
export function Ear({ now, size = 22, send }: { now: EarState; size?: number; send?: ReactElement }): ReactElement {
  return (
    <span className="ear" data-now={now} aria-hidden="true">
      <i className="ear-ring" />
      <i className="ear-disc" />
      <svg className="ear-mic" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
      <svg className="ear-tick" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5.5 12.5 4.2 4.2 8.8-9.2" />
      </svg>
      {send && <span className="ear-send">{send}</span>}
    </span>
  );
}
