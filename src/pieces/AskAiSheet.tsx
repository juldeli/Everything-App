// The sheet shown the first time an app wants to ask the AI something (22 December 2026; App Review Guideline 5.1.2(i): say
// where personal data goes, third-party AI included, and ask first). The question asked before anything first goes to the AI
// (ui/consent.tsx) covers what someone types to make an app; this one is for the app itself, by name, because some send what
// was saved in them (the sleep coach's nights, the skin diary). Allowing one app allows no other.
import '../sheets.css';
import { Sheet, Slab } from '../ui/kit';

/** `both`: an app made with AI, in the App Store version. One question covers what it looks up and what it asks Claude, so a person
 *  is asked once for each app, and before the first of either (22 December 2026, row 1.6 of tests/launch.md). */
export function AskAiSheet({ open, name, both, onDone }: { open: boolean; name: string; both?: boolean; onDone: (ok: boolean) => void }) {
  if (both)
    return (
      <Sheet open={open} onClose={() => onDone(false)} title={`Let ${name} use look\u2011ups and Claude?`} /* a hyphen that no line breaks at */>
        <div className="sh-body sh-wrap">
          <p>It can look things up through our server, like the weather or a food. Only what it searches for is sent.</p>
          <p>It can ask Claude, an AI made by Anthropic. Your question goes to it, with anything saved in this app that it needs to answer. It can get things wrong.</p>
          <Slab size="lg" onClick={() => onDone(true)}>
            Yes, for this app
          </Slab>
          <Slab size="lg" sound="back" onClick={() => onDone(false)}>
            Not now
          </Slab>
        </div>
      </Sheet>
    );
  return (
    <Sheet open={open} onClose={() => onDone(false)} title={`Let ${name} ask Claude?`}>
      <div className="ad-body">
        <p className="small muted">Claude is an AI made by Anthropic. Your question goes to it, with anything saved in this app that it needs to answer. It can get things wrong.</p>
        <Slab size="lg" wide onClick={() => onDone(true)}>
          Yes, for this app
        </Slab>
        <Slab size="lg" wide onClick={() => onDone(false)}>
          Not now
        </Slab>
      </div>
    </Sheet>
  );
}
