// The screen a written app opens with host.photo(): take a photo, or choose one, for the app to use (to read a meal, a
// label, a page of notes). It belongs to this app, not to the written one: the written app never touches the camera or
// the photo library, and gets the photo only after the person has taken or chosen it here, each time. The full photo
// stays with this app, which sends it to the AI only when the written app asks for it to be read; the written app
// receives a small copy to show.
import { useEffect, useRef, useState } from 'react';
import { type Photo, readPhoto } from '../lib/net';
import { cameraOff } from '../lib/native';
import { track } from '../lib/track';
import { Sheet, Slab } from '../ui/kit';

/**
 * The phone's own camera or photos, straight from a tap in one of our own apps, with no sheet of ours before it (26 December 2026: Julian's dad met
 * five pop-ups between "Snap a photo" and the answer). Null when they came back with nothing. An app made with AI still goes through the
 * sheet below, which names it: Apple wants each of those asked about by itself (guideline 4.7.3).
 */
export function pickPhoto(from: 'camera' | 'any'): Promise<File | null> {
  return new Promise((done) => {
    const box = document.createElement('input');
    box.type = 'file';
    box.accept = 'image/*';
    if (from === 'camera') box.setAttribute('capture', 'environment');
    box.hidden = true;
    box.setAttribute('aria-label', from === 'camera' ? 'Take a photo' : 'Choose a photo');
    const end = (f: File | null) => (box.remove(), done(f));
    box.addEventListener('change', () => end(box.files?.[0] || null));
    box.addEventListener('cancel', () => end(null));
    document.body.appendChild(box);
    box.click();
  });
}

const CAMERA_OFF = 'The camera is off for this app. You can turn it on in your phone’s Settings, or choose a photo.';

/** `name`: the app that asks, as it is called in the library (22 December 2026, row 1.6 of tests/launch.md). Whether an app made with AI
 *  may ask at all is one setting: AI_PHOTOS in lib/host.ts. `read`: whether this app can have the photo read by Claude. A photo for a
 *  journal cannot, nor any photo under 13, and there the sheet says where it stays instead (22 December 2026). */
export function PhotoSheet({ open, name, read, refused, onDone }: { open: boolean; name: string; read: boolean; refused?: boolean; onDone: (p: Photo | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const take = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLInputElement>(null);
  const off = useRef(false); // the camera is turned off for us in the phone's Settings: said, instead of a black camera screen

  useEffect(() => {
    setBusy(false);
    setErr(open && refused ? CAMERA_OFF : ''); // here because the camera is off: said at once
    if (open) track('app_photo', { stage: 'open' });
    if (!open) return;
    let here = true;
    // Asked again whenever they may have just answered the phone's own question, or been to its Settings (22 December 2026): asked only as
    // this opened, a no given a moment ago brought the camera's black screen on the next tap, and no word.
    const look = () =>
      void cameraOff().then((x) => {
        if (!here) return;
        off.current = x;
        setErr((was) => (x && back ? CAMERA_OFF : !x && was === CAMERA_OFF ? '' : was));
      });
    let back = false; // from the phone's camera with no photo: said at once
    const closed = () => ((back = true), look());
    const seen = () => document.hidden || look();
    look();
    document.addEventListener('cancel', closed); // the camera, or the list of photos, closed with nothing picked
    document.addEventListener('visibilitychange', seen);
    window.addEventListener('focus', seen);
    return () => {
      here = false;
      document.removeEventListener('cancel', closed);
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener('focus', seen);
    };
  }, [open]);
  // And once more as the finger goes down, which is in time for the tap: the phone opens its camera only straight after one.
  const down = () => void cameraOff().then((x) => (off.current = x));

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
        <p className="small muted">
          {name || 'This app'} wants a photo, for example of your meal or a page.{' '}
          {read ? 'If the app reads it, the photo is sent to Claude (Anthropic), which deletes it within 30 days unless it is flagged or the law needs it kept longer.' : 'It stays on this phone.'}
        </p>
        <Slab tone="acc" size="lg" wide sound="pick" disabled={busy} onPointerDown={down} onClick={() => (off.current ? setErr(CAMERA_OFF) : take.current?.click())}>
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
