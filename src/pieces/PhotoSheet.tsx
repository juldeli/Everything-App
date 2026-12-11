// The screen a written app opens with host.photo(): take a photo, or choose one, for the app to use (to read a meal, a
// label, a page of notes). It belongs to this app, not to the written one: the written app never touches the camera or
// the photo library, and gets the photo only after the person has taken or chosen it here, each time. The full photo
// stays with this app, which sends it to the AI only when the written app asks for it to be read; the written app
// receives a small copy to show.
import { useEffect, useRef, useState } from 'react';
import { type Photo, readPhoto } from '../lib/net';
import { track } from '../lib/track';
import { Sheet, Slab } from '../ui/kit';

export function PhotoSheet({ open, onDone }: { open: boolean; onDone: (p: Photo | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const take = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setBusy(false);
    setErr('');
    if (open) track('app_photo', { stage: 'open' });
  }, [open]);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setErr('');
    const p = await readPhoto(f);
    setBusy(false);
    if (!p) {
      setErr('That photo could not be read. Try another one.');
      track('app_photo', { stage: 'fail' });
      return;
    }
    track('app_photo', { stage: 'done' });
    onDone(p);
  };

  return (
    <Sheet open={open} onClose={() => onDone(null)} title="Add a photo">
      <div className="ph-body">
        <p className="small muted">This app wants a photo, for example of your meal or a page. If it reads it, the photo is sent to the AI once and not kept there.</p>
        <Slab tone="acc" size="lg" wide sound="pick" disabled={busy} onClick={() => take.current?.click()}>
          {busy ? 'Getting it ready…' : 'Take a photo'}
        </Slab>
        <Slab size="lg" wide disabled={busy} onClick={() => choose.current?.click()}>
          Choose a photo
        </Slab>
        {err && (
          <p className="small ph-err" role="alert">
            {err}
          </p>
        )}
        <input
          ref={take}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          aria-label="Take a photo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            void pick(f);
          }}
        />
        <input
          ref={choose}
          type="file"
          accept="image/*"
          hidden
          aria-label="Choose a photo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            void pick(f);
          }}
        />
      </div>
    </Sheet>
  );
}
