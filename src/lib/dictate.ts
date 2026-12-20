// Dictation: speak instead of typing, in the boxes whose words go to the AI. Uses the browser's own speech
// recognition, which is free but not private: Safari may send the sound to Apple, Chrome sends it to Google, to turn
// it into words. The screen says so while it listens. Nothing is recorded or kept by this app; the words simply land
// in the box, where the person can read and change them before anything is sent.
import { useEffect, useRef, useState } from 'react';
import { track } from './track';

type Alt = { transcript: string };
type Result = { isFinal: boolean; length: number; [i: number]: Alt };
type Ev = { results: { length: number; [i: number]: Result } };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: Ev) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};
type Ctor = new () => Rec;

const ctor = (): Ctor | null => {
  const w = window as unknown as {
    SpeechRecognition?: Ctor;
    webkitSpeechRecognition?: Ctor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

// Set when the browser refuses outright (an iPhone home-screen app has refused speech recognition in some versions
// of iOS). The button is then hidden for the rest of the visit, and the keyboard's own microphone is suggested.
let refused = false;
// iPhone and iPad (20 Dec 2026, Julian: "the dictate button doesn't work on mobile"). Safari there has the speech
// object, but it stops after a word or two with continuous listening, refuses inside a home-screen app, and never in
// the iPhone app's web view: so the button is not shown at all, and the keyboard's own microphone does the job.
const apple = (): boolean => {
  const n = navigator as Navigator & { maxTouchPoints?: number };
  return /iPhone|iPad|iPod/.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && (n.maxTouchPoints || 0) > 1);
};
export const canDictate = (): boolean => !refused && !apple() && !!ctor();

const SAY: Record<string, string> = {
  'not-allowed': 'Dictation was not allowed. Use the microphone on your keyboard instead.',
  'service-not-allowed': 'Dictation does not work here. Use the microphone on your keyboard instead.',
  'audio-capture': 'No microphone was found.',
  network: 'Dictation needs a connection. Try again, or type it.',
  'language-not-supported': 'Dictation does not support this language here. Use the microphone on your keyboard instead.',
};

/** Puts what was said after what was already in the box, with one space between. */
export function joinSaid(before: string, said: string): string {
  const s = said.replace(/\s+/g, ' ').trimStart();
  if (!s) return before;
  if (!before.trim()) return s.charAt(0).toUpperCase() + s.slice(1);
  return before.replace(/\s*$/, ' ') + s;
}

/**
 * Speech into a text box. `value` is what the box holds now and `set` replaces it; `max` is the box's limit.
 * While listening, what is heard so far (even before the browser is sure of it) shows in the box.
 */
export function useDictate(value: string, set: (v: string) => void, max: number) {
  const [on, setOn] = useState(false);
  const [note, setNote] = useState('');
  const rec = useRef<Rec | null>(null);
  const base = useRef('');
  const latest = useRef({ set, max });
  latest.current = { set, max };

  const stop = () => rec.current?.stop();
  const start = () => {
    const C = ctor();
    if (!C || refused) return;
    let r: Rec;
    try {
      r = new C();
    } catch {
      refused = true;
      setNote(SAY['service-not-allowed']);
      return;
    }
    rec.current = r;
    base.current = value;
    r.lang = navigator.language || 'en-GB';
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let said = '';
      for (let i = 0; i < e.results.length; i += 1) said += e.results[i]?.[0]?.transcript || '';
      const { set: put, max: limit } = latest.current;
      put(joinSaid(base.current, said).slice(0, limit));
    };
    r.onerror = (e) => {
      const why = String(e?.error || 'error');
      if (why === 'not-allowed' || why === 'service-not-allowed') refused = true;
      if (why !== 'aborted' && why !== 'no-speech') setNote(SAY[why] || 'Dictation stopped. Try again, or type it.');
      track('dictate', { stage: 'fail', why });
    };
    r.onend = () => {
      if (rec.current === r) rec.current = null;
      setOn(false);
    };
    try {
      r.start();
      setNote('');
      setOn(true);
      track('dictate', { stage: 'start' });
    } catch {
      setNote('Dictation could not start. Type it, or try again.');
    }
  };

  // Never left listening: stopped when the box goes away or the app is hidden.
  useEffect(() => {
    const hide = () => document.hidden && rec.current?.abort();
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      rec.current?.abort();
      rec.current = null;
    };
  }, []);

  return {
    can: canDictate() || on,
    on,
    note,
    toggle: () => (on ? stop() : start()),
  };
}
