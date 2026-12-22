// The sheet shown the first time an app wants to ask the AI something (22 December 2026; App Review Guideline 5.1.2(i): say
// where personal data goes, third-party AI included, and ask first). The question asked before anything first goes to the AI
// (ui/consent.tsx) covers what someone types to make an app; this one is for the app itself, by name, because some send what
// was saved in them (the sleep coach's nights, the skin diary). Allowing one app allows no other.
import { Sheet, Slab } from '../ui/kit';

export function AskAiSheet({ open, name, onDone }: { open: boolean; name: string; onDone: (ok: boolean) => void }) {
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
