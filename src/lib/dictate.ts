// Dictation: speak instead of typing, in the boxes whose words go to the AI. Nothing is recorded or kept by this app; the
// words simply land in the box, where the person can read and change them before anything is sent.
//
// What does the listening depends on where the app is running (22 December 2026, read from WebKit's and Chrome's own code
// and bug lists):
//   native    the iPhone app, once a speech plug-in is in it (PLUG, below): Apple's own recogniser, which hears every time.
//             Not in its first version, which has no microphone at all (decided the same day): see VITE_SPEECH, below.
//   browser   the browser's own speech recognition: Chrome and Edge on a computer or an Android phone, Safari on a Mac. Free
//             but not private: Safari may send the sound to Apple, Chrome sends it to Google. The screen says so while it
//             listens.
//   keyboard  an iPhone or iPad, in Safari or from the home screen, and the iPhone app until it has the plug-in. The speech
//             object is there, but since iOS 27 only the first go after opening Safari hears anything: later ones turn the
//             microphone on and hear nothing (WebKit bug 321436, open; seen up to iOS 27.2.1), and a video playing on the
//             page can do the same on iOS 26. The microphone on the phone's own keyboard works in any text box, so a screen
//             that asks people to speak opens the keyboard and points to it.
//   none      a computer whose browser has no speech recognition (Firefox).
import { useEffect, useRef, useState } from 'react';
import { NATIVE } from '../config';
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
// iPhone and iPad (20 Dec 2026, Julian: "the dictate button doesn't work on mobile"): see "keyboard", above.
const apple = (): boolean => {
  const n = navigator as Navigator & { maxTouchPoints?: number };
  return /iPhone|iPad|iPod/.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && (n.maxTouchPoints || 0) > 1);
};

// The iPhone app's first version has no microphone: no plug-in and no permission text, and an app that listens without them
// is closed by the phone on the spot. So nothing in it may listen, and nothing below is even in it: that is fixed when it is
// built. Built with VITE_SPEECH=1 it has its own ear, ready for the day a plug-in goes in (tests/first.py tries it). The
// switch is written out in full wherever it is used, or the bundler would leave in what it guards.

// The iPhone app's own ear. Two plug-ins for Capacitor 9 give themselves this name and take the same calls
// (@capgo/capacitor-speech-recognition and @capacitor-community/speech-recognition), so whichever is put into the iPhone
// app is found here with no change to this file. Until one is, the iPhone app points to the keyboard's microphone.
const PLUG = 'SpeechRecognition';
let plugRefused = false; // they said no to the microphone or to speech recognition: the keyboard's own still works
const hasPlug = (): boolean => {
  const c = (window as unknown as { Capacitor?: { PluginHeaders?: { name?: string }[] } }).Capacitor;
  return !!c?.PluginHeaders?.some((h) => h?.name === PLUG);
};

export type Ear = 'native' | 'browser' | 'keyboard' | 'none';
/** What listens here. */
export function earOf(): Ear {
  if (NATIVE) return import.meta.env.VITE_SPEECH === '1' && hasPlug() && !plugRefused ? 'native' : 'keyboard';
  if (apple()) return 'keyboard';
  if (ctor() && !refused) return 'browser';
  // A phone or tablet whose browser cannot listen: its keyboard very likely can.
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'keyboard' : 'none';
}
/** Whether the app itself can listen here (a microphone button that works). */
export const canDictate = (): boolean => ['native', 'browser'].includes(earOf());

const SAY: Record<string, string> = {
  'not-allowed': 'Dictation was not allowed. Use the microphone on your keyboard instead.',
  'service-not-allowed': 'Dictation does not work here. Use the microphone on your keyboard instead.',
  'audio-capture': 'No microphone was found.',
  network: 'Dictation needs a connection. Try again, or type it.',
  'language-not-supported': 'Dictation does not support this language here. Use the microphone on your keyboard instead.',
};

/** Said while it listens, so nobody has to guess where the sound goes. */
const WHERE: Record<'native' | 'browser', string> = {
  native: 'Apple may process the sound to turn it into words.',
  browser: 'Your browser may send the sound to Apple or Google to turn it into words.',
};

const flat = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
/**
 * For an ear that keeps sending its whole guess so far: the sentences heard up to now, with one more guess taken in. A guess
 * that carries on the last one, or puts it right, takes its place. A guess far shorter than the last is the next sentence.
 */
export function follow(heard: string[], guess: string): string[] {
  const now = flat(guess);
  if (!now) return heard;
  const last = flat(heard[heard.length - 1] || '');
  const add = [...heard, guess.trim()];
  if (!last) return add;
  const a = last.split(' ');
  const b = now.split(' ');
  if (a.length >= 3 && b.length * 2 <= a.length) return add; // it starts again: the next sentence
  const swap = [...heard.slice(0, -1), guess.trim()];
  if (now.startsWith(last)) return swap;
  if (last.startsWith(now)) return heard;
  // Half the words or more in the same places: the same sentence, put right. A new one starts short, and was caught above.
  return a.filter((w, i) => w === b[i]).length * 2 >= Math.min(a.length, b.length) ? swap : add;
}
// Chrome on Android before version 157 (17 November 2026) marks every guess at a sentence as finished, so its list holds
// "I", "I want", "I want to"…, and joined up every word came out again and again. (Its own code said so: "In continuous
// mode, Android's recognizer sends final results as provisional", and passed them all on as final.) It is known by what it
// does, not by asking which browser this is: a list where one entry after another carries on the last is a list of guesses.
const goesOn = (a: string, b: string): boolean => flat(a) !== '' && flat(b).startsWith(flat(a));
/** The browser's list of what it has heard, as one piece of text. */
export function allSaid(parts: string[]): string {
  const t = parts.map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const guesses = t.filter((p, i) => i > 0 && goesOn(t[i - 1], p)).length > 1;
  const add = (heard: string[], p: string): string[] => (heard.length && goesOn(heard[heard.length - 1], p) ? [...heard.slice(0, -1), p] : [...heard, p]);
  return t.reduce(guesses ? follow : add, [] as string[]).join(' ');
}

/** Puts what was said after what was already in the box, with one space between. */
export function joinSaid(before: string, said: string): string {
  const s = said.replace(/\s+/g, ' ').trimStart();
  if (!s) return before;
  if (!before.trim()) return s.charAt(0).toUpperCase() + s.slice(1);
  return before.replace(/\s*$/, ' ') + s;
}

type Heard = { words: (said: string) => void; fail: (why: string) => void; end: () => void };
type Listening = { stop: () => void; abort: () => void };

/** The browser's own speech recognition. Throws if it cannot start; null if this browser refuses to make one at all. */
function browserEar(lang: string, h: Heard): Listening | null {
  const C = ctor();
  if (!C || refused) return null;
  let r: Rec;
  try {
    r = new C();
  } catch {
    refused = true;
    return null;
  }
  r.lang = lang;
  r.continuous = true;
  r.interimResults = true;
  r.onresult = (e) => {
    const parts: string[] = [];
    for (let i = 0; i < e.results.length; i += 1) parts.push(e.results[i]?.[0]?.transcript || '');
    h.words(allSaid(parts));
  };
  r.onerror = (e) => {
    const why = String(e?.error || 'error');
    if (why === 'not-allowed' || why === 'service-not-allowed') refused = true;
    h.fail(why);
  };
  r.onend = () => h.end();
  r.start();
  return { stop: () => r.stop(), abort: () => r.abort() };
}

type Plug = {
  requestPermissions(): Promise<{ speechRecognition?: string }>;
  isOnDeviceRecognitionAvailable(o: { language: string }): Promise<{ available?: boolean }>;
  start(o: Record<string, unknown>): Promise<unknown>;
  stop(): Promise<unknown>;
  addListener(event: string, f: (d: { matches?: string[]; status?: string; code?: string }) => void): Promise<{ remove(): Promise<void> }>;
};
/** Apple's recogniser, through the plug-in in the iPhone app. Asks for the microphone and for speech the first time, on
 *  the tap that needs them, as Apple asks. The sound stays on the phone where the phone can do it itself. */
function nativeEar(lang: string, h: Heard): Listening {
  let over = false;
  let heard: string[] = [];
  let plug: { stop: () => void } | null = null;
  const hands: { remove(): Promise<void> }[] = [];
  const letGo = () => hands.splice(0).forEach((x) => void x.remove().catch(() => undefined));
  const end = () => {
    if (over) return;
    over = true;
    h.end();
    window.setTimeout(letGo, 500); // the last words can arrive a moment after it says it has stopped
  };
  const fail = (why: string) => {
    if (over) return;
    if (why === 'not-allowed') plugRefused = true;
    h.fail(why);
    end();
  };
  void (async () => {
    try {
      const { registerPlugin } = await import('@capacitor/core');
      const P = registerPlugin<Plug>(PLUG); // never returned or awaited itself: it answers to any name, "then" included
      const asked = await P.requestPermissions();
      if (over) return;
      if (asked?.speechRecognition !== 'granted') return fail('not-allowed');
      const here = await P.isOnDeviceRecognitionAvailable({ language: lang }).then(
        (x) => x?.available === true,
        () => false, // the other plug-in has no such question
      );
      hands.push(
        await P.addListener('partialResults', (d) => {
          const said = d?.matches?.[0];
          if (!said) return;
          heard = follow(heard, said);
          h.words(heard.join(' '));
        }),
      );
      hands.push(await P.addListener('listeningState', (d) => d?.status === 'stopped' && end()));
      hands.push(await P.addListener('error', () => fail('error')));
      if (over) return letGo();
      plug = { stop: () => void P.stop().catch(() => undefined) };
      const opts = { language: lang, maxResults: 1, partialResults: true, popup: false, addPunctuation: true };
      // On iOS 26 the newer way sometimes hears nothing at all, so the long-standing one is asked for by name.
      await P.start(here ? { ...opts, useOnDeviceRecognition: true, preferLegacyRecognizer: true } : opts);
    } catch {
      fail('error');
    }
  })();
  return {
    stop: () => (plug ? plug.stop() : end()),
    abort: () => {
      plug?.stop();
      over = true;
      letGo();
    },
  };
}

/**
 * Speech into a text box. `value` is what the box holds now and `set` replaces it; `max` is the box's limit.
 * While listening, what is heard so far (even before the browser is sure of it) shows in the box.
 */
export function useDictate(value: string, set: (v: string) => void, max: number) {
  const [on, setOn] = useState(false);
  const [note, setNote] = useState('');
  const [quiet, setQuiet] = useState(false); // listening for a while, and not a word heard
  const live = useRef<Listening | null>(null);
  const base = useRef('');
  const wait = useRef(0);
  const latest = useRef({ set, max });
  latest.current = { set, max };

  const stop = () => live.current?.stop();
  const start = () => {
    if (NATIVE && import.meta.env.VITE_SPEECH !== '1') return;
    const ear = earOf();
    if (ear !== 'native' && ear !== 'browser') return;
    base.current = value;
    let mine: Listening | null = null;
    const h: Heard = {
      words: (said) => {
        window.clearTimeout(wait.current);
        setQuiet(false);
        const { set: put, max: limit } = latest.current;
        put(joinSaid(base.current, said).slice(0, limit));
      },
      fail: (why) => {
        if (why !== 'aborted' && why !== 'no-speech') setNote(SAY[why] || 'Dictation stopped. Try again, or type it.');
        track('dictate', { stage: 'fail', why, ear });
      },
      end: () => {
        window.clearTimeout(wait.current);
        if (live.current === mine) live.current = null;
        setQuiet(false);
        setOn(false);
      },
    };
    try {
      mine = NATIVE ? nativeEar(navigator.language || 'en-GB', h) : browserEar(navigator.language || 'en-GB', h);
      if (!mine) return setNote(SAY['service-not-allowed']);
      live.current = mine;
      setNote('');
      setQuiet(false);
      setOn(true);
      window.clearTimeout(wait.current);
      wait.current = window.setTimeout(() => setQuiet(true), 6000);
      track('dictate', { stage: 'start', ear });
    } catch {
      setNote('Dictation could not start. Type it, or try again.');
    }
  };

  // Never left listening: stopped when the box goes away or the app is hidden.
  useEffect(() => {
    const hide = () => document.hidden && live.current?.abort();
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.clearTimeout(wait.current);
      live.current?.abort();
      live.current = null;
    };
  }, []);

  const ear = earOf();
  return {
    can: ear === 'native' || ear === 'browser' || on,
    on,
    note,
    /** What does the listening here; 'keyboard' means point to the microphone on the phone's own keyboard. */
    ear,
    quiet,
    /** What to say while it listens. */
    say: NATIVE && import.meta.env.VITE_SPEECH !== '1' ? '' : 'Listening. Tap the square when you are done. ' + WHERE[NATIVE ? 'native' : 'browser'],
    /** Where the sound goes, on its own, for a screen with words of its own. */
    where: NATIVE && import.meta.env.VITE_SPEECH !== '1' ? '' : WHERE[NATIVE ? 'native' : 'browser'],
    toggle: () => (on ? stop() : start()),
  };
}
