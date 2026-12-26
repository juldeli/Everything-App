// Removing an app is asked on a page of its own: what goes, one red button, and a way to keep it. Until 26 December 2026 the second tap fell on the
// very spot of the first, so a double tap wiped everything in it. The order is an iPhone's own delete question and Elevate's (sources/side-by-side-2.md).
import '../sheets.css';
import { Sheet, Slab } from '../ui/kit';

export function RemoveSheet({ name, open, onClose, onGo }: { name: string; open: boolean; onClose: () => void; onGo: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={`Remove ${name}?`}>
      <div className="sh-body sh-rm">
        <p>Everything you saved in it goes too. This can’t be undone.</p>
        <Slab size="lg" sound="back" className="t-danger" onClick={() => (onClose(), onGo())}>
          Remove it
        </Slab>
        <Slab size="lg" onClick={onClose}>
          Keep it
        </Slab>
      </div>
    </Sheet>
  );
}
