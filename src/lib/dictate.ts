// Dictation: speak instead of typing, in the boxes whose words go to the AI. Nothing is recorded or kept by this app; the
// words simply land in the box, where the person can read and change them before anything is sent.
//
// What does the listening depends on where the app is running (22 December 2026, read from WebKit's and Chrome's own code
// and bug lists):
//   native    the iPhone app: Apple's own recogniser, through a plug-in (PLUG, below; 23 December 2026, Julian: "we need to add a
//             dictation button"). The sound stays on the phone wherever the phone can do it itself; where it cannot, Apple gets the
//             sound, and the screen says so the first time.
//   browser   the browser's own speech recognition: Chrome and Edge on a computer or an Android phone, Safari on a Mac. Free
//             but not private: Safari may send the sound to Apple, Chrome sends it to Google. The screen says so while it
//             listens.
//   keyboard  an iPhone or iPad, in Safari or from the home screen, and the iPhone app once somebody has said no to its microphone.
//             The speech object is there, but since iOS 27 only the first go after opening Safari hears anything: later ones turn the
//             microphone on and hear nothing (WebKit bug 321436, open; seen up to iOS 27.2.1), and a video playing on the
//             page can do the same on iOS 26. The microphone on the phone's own keyboard works in any text box, so a screen
//             that asks people to speak opens the keyboard and points to it.
//   none      a computer whose browser has no speech recognition (Firefox), and the iPhone app for somebody under 13.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { NATIVE } from '../config';
import { haptic } from './native';
import { read, write } from './store';
import { getSettings, track } from './track';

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

// The iPhone app's own ear: @capgo/capacitor-speech-recognition, pinned at 9.0.1 (23 December 2026). It is the one of the two plug-ins of
// this name that can keep the sound on the phone (requiresOnDeviceRecognition); docs/notes/app-store.md says what was read in both. It is
// called by name, so none of its own script is in the app. A mini app can never reach it: only our own page may talk to the phone
// (ios/App/App/Bridge.swift).
const PLUG = 'SpeechRecognition';
type Plug = {
  checkPermissions(): Promise<{ speechRecognition?: string }>;
  requestPermissions(): Promise<{ speechRecognition?: string }>;
  isOnDeviceRecognitionAvailable(o: Record<string, unknown>): Promise<{ available?: boolean }>;
  start(o: Record<string, unknown>): Promise<unknown>;
  stop(): Promise<unknown>;
  forceStop(): Promise<unknown>;
  addListener(event: string, f: (d: { matches?: string[]; status?: string; code?: string; level?: number }) => void): Promise<{ remove(): Promise<void> }>;
};
let plug: Plug | null = null; // never awaited or handed back by an async function: it answers to any name, "then" included
/** What this phone said about listening, null until it has: `no`, they turned it down (or a parent has); `here`, it can do it by itself. */
let phone: { no: boolean; here: boolean } | null = null;
const boxes = new Set<() => void>(); // every box on the screen that has a microphone, drawn again when the above changes
const know = (now: { no: boolean; here: boolean }) => {
  phone = now;
  boxes.forEach((f) => f());
};
// On iOS 26 the newer way sometimes hears nothing at all, and may fetch a language first, so the long-standing one is asked for by name,
// here and in start(): asked without it, this would answer for the newer way.
const howTo = () => ({ language: navigator.language || 'en-GB', preferLegacyRecognizer: true });
/** Asks the phone where things stand. It never brings up a question of the phone's: those come on the first tap of a microphone. */
async function askPhone(): Promise<void> {
  const c = (window as unknown as { Capacitor?: { PluginHeaders?: { name?: string }[] } }).Capacitor;
  if (!c?.PluginHeaders?.some((h) => h?.name === PLUG)) return;
  plug ??= (await import('@capacitor/core')).registerPlugin<Plug>(PLUG);
  const [no, here] = await Promise.all([
    plug.checkPermissions().then(
      (x) => x?.speechRecognition === 'denied',
      () => false,
    ),
    plug.isOnDeviceRecognitionAvailable(howTo()).then(
      (x) => x?.available === true,
      () => false,
    ),
  ]);
  if (phone?.no !== no || phone.here !== here) know({ no, here });
}

export type Ear = 'native' | 'browser' | 'keyboard' | 'none';
/** What listens here. `stays`: a box whose words never leave the phone, so its sound may not either. */
export function earOf(stays = false): Ear {
  if (NATIVE) {
    const { age } = getSettings();
    if (age !== 'adult' && age !== 'teen') return 'none'; // under 13 nothing is asked of them that they could say
    if (!phone || phone.no) return 'keyboard';
    // From 13 to 17 the most private way is the only one: a phone that would have to send the sound to Apple shows no microphone.
    return phone.here || (age === 'adult' && !stays) ? 'native' : 'keyboard';
  }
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
  ...(NATIVE && {
    'not-allowed': 'Dictation is off. Use the microphone on your keyboard, or turn it on for Everything in Settings.',
    busy: 'The microphone is busy. Try again in a moment, or type it.',
    off: 'Dictation is off on this iPhone. Turn it on in Settings, under General, Keyboard, or type it.',
  }),
};

/** Said while it listens, so nobody has to guess where the sound goes. In the iPhone app only where Apple gets it, and the first time. */
const WHERE = NATIVE ? 'Apple gets the sound, to turn it into words.' : 'Your browser may send the sound to Apple or Google to turn it into words.';
/** Said once there are words to take back. */
export const SLIDE = 'Slide left to erase.';
const TOLD = 'mic-told'; // that they have been told so, on this phone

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

let hearing = false;
/** A box is being spoken into just now. */
export const beingSaid = (): boolean => hearing;

let ended = -1e9;
/** The tick that ends it stands where the arrow comes next, so the second half of a double tap would send it: true for a moment after the tick. */
export const justEnded = (): boolean => performance.now() - ended < 400;

/** Puts what was said after what was already in the box, with one space between. */
export function joinSaid(before: string, said: string): string {
  const s = said.replace(/\s+/g, ' ').trimStart();
  if (!s) return before;
  if (!before.trim()) return s.charAt(0).toUpperCase() + s.slice(1);
  return before.replace(/\s*$/, ' ') + s;
}

/** The same words without the last `n`. Where a language writes no spaces, one sign at a time. */
export function lessWords(text: string, n: number): string {
  let t = text.trimEnd();
  for (let i = 0; i < n && t; i += 1) t = (/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}]$/u.test(t) ? [...t].slice(0, -1).join('') : t.replace(/\S+$/, '')).trimEnd();
  return t;
}
/** What was said since words were taken back. The ear goes on with everything it ever heard, and may have put a word of it right meanwhile. */
export function saidSince(then: string, said: string): string {
  if (!then) return said;
  if (said.startsWith(then)) return said.slice(then.length).replace(/^[\s.,;:!?]+/, '');
  const a = flat(then).split(' ');
  const b = said.trim().split(/\s+/);
  const at = [a.length, a.length - 1, a.length + 1].find((n) => n > 0 && flat(b[n - 1] || '') === a[a.length - 1]);
  return b.slice(at ?? a.length).join(' ');
}

/** `loud`: how loud they are just now, 0 to 1, for the light on the box (ui/VoiceGlow.tsx). It is a number and nothing of the sound. */
type Heard = { begin: () => void; loud?: (n: number) => void; words: (said: string) => void; fail: (why: string) => void; end: () => void };
/** `stop`: they are done, and the last words may still come. `abort`: at once, and nothing more is written. */
type Listening = { stop: () => void; abort: () => void };
let last: Listening | null = null; // only one box listens at a time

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

/** Why it stopped, from the plug-in's own codes and messages. None of its words are shown or sent anywhere. */
const whyOf = (said: unknown, here: boolean): string => {
  const t = String(said || '');
  if (/permission/i.test(t)) return 'not-allowed';
  if (/_1110$/.test(t)) return 'no-speech'; // Apple's number for it
  if (/KLSRERRORDOMAIN_201$/.test(t)) return 'off'; // and for "Siri and Dictation are disabled"
  if (/locale/i.test(t)) return 'language-not-supported';
  if (/audio.(?:engine|session)/i.test(t)) return 'busy'; // a phone call, or another app that has the microphone
  return !here && (/unavailable/i.test(t) || navigator.onLine === false) ? 'network' : 'error';
};
/** The plug-in's loudness (0 is 50 decibels under the loudest there is, 1 the loudest) as a voice's: a quiet room is nothing, plain talking at
 *  arm's length well over half. */
export const voiceOf = (level: unknown): number => Math.max(0, Math.min(1, ((Number(level) || 0) - 0.24) / 0.46));
/** Apple's recogniser, in the iPhone app. The phone asks its two questions here, on the tap that needs them, as Apple asks. */
function nativeEar(h: Heard): Listening {
  const P = plug!; // askPhone put it there, or there would be no button to tap
  const here = !!phone?.here;
  let over = false;
  let begun = false;
  let done = false; // they tapped stop: whatever goes wrong now is no news to them
  let heard: string[] = [];
  const hands: { remove(): Promise<void> }[] = [];
  const end = () => {
    if (over) return;
    over = true;
    hands.splice(0).forEach((x) => void x.remove().catch(() => undefined));
    h.end();
  };
  const fail = (why: string) => {
    if (over || done) return end();
    if (why === 'not-allowed') know({ here, no: true });
    h.fail(why);
    end();
  };
  const on = async (event: string, f: (d: { matches?: string[]; status?: string; code?: string; level?: number }) => void) => {
    const hand = await P.addListener(event, (d) => over || f(d || {}));
    if (over) void hand.remove().catch(() => undefined);
    else hands.push(hand);
  };
  void (async () => {
    try {
      const may = await P.requestPermissions();
      if (over) return;
      if (may?.speechRecognition !== 'granted') return fail('not-allowed');
      await on('partialResults', (d) => {
        const said = d.matches?.[0];
        if (!said) return;
        heard = follow(heard, said);
        h.words(heard.join(' '));
      });
      await on('listeningState', (d) => (d.status === 'started' ? h.begin() : d.status === 'stopped' && end()));
      await on('error', (d) => fail(whyOf(d.code, here)));
      await on('audioLevel', (d) => h.loud?.(voiceOf(d.level))); // about fifteen times a second, from the same microphone
      if (over) return;
      begun = true;
      await P.start({ ...howTo(), maxResults: 1, partialResults: true, addPunctuation: true, useOnDeviceRecognition: here });
    } catch (e) {
      fail(whyOf((e as { message?: string } | null)?.message, here));
    }
  })();
  return {
    stop: () => {
      if (!begun) return end();
      done = true;
      void P.stop().catch(() => undefined);
      window.setTimeout(end, 3000); // the plug-in waits two seconds at most for the last words, and then says it has stopped
    },
    abort: () => {
      if (begun && !over) void P.forceStop().catch(() => undefined);
      end();
    },
  };
}

/**
 * Speech into a text box. `value` is what the box holds now and `set` replaces it; `max` is the box's limit; `stays`: see earOf.
 * While listening, what is heard so far (even before it is sure of it) shows in the box. Nothing is ever sent from here.
 */
export function useDictate(value: string, set: (v: string) => void, max: number, stays = false) {
  const [on, setOn] = useState(false);
  const [going, setGoing] = useState(false); // it really hears: in the iPhone app not until the phone's questions are answered
  const [note, setNote] = useState('');
  const [quiet, setQuiet] = useState(false); // listening for a while, and not a word heard
  const [, again] = useReducer((n: number) => n + 1, 0);
  const live = useRef<Listening | null>(null);
  const base = useRef('');
  const put = useRef(''); // what we last wrote in the box
  const wrote = useRef<string[]>([]); // all we wrote that the box may still be on its way to showing, oldest first
  const ago = useRef({ now: '', then: '', whole: null as string | null }); // all it has heard; how much of that was there when words were taken back; the box as the slide began
  const [sliding, setSliding] = useState(false);
  const wait = useRef(0);
  const tell = useRef(false); // whether to say where the sound goes
  const loud = useRef({ n: 0, at: 0 }); // how loud they were last, and when: read by the light for every picture, and never drawn again for it
  const latest = useRef({ set, max });
  latest.current = { set, max };

  /** Six seconds without a word and the screen says so. In the iPhone app, where nothing else ends it, it stops by itself after thirty. */
  const listenOut = (first: boolean) => {
    window.clearTimeout(wait.current);
    if (first) wait.current = window.setTimeout(() => (setQuiet(true), NATIVE && (wait.current = window.setTimeout(stop, 24000))), 6000);
    else if (NATIVE) wait.current = window.setTimeout(stop, 30000);
  };
  const heardNow = () => {
    const { set: write, max: limit } = latest.current;
    wrote.current.push((put.current = joinSaid(base.current, saidSince(ago.current.then, ago.current.now)).slice(0, limit)));
    write(put.current);
  };
  /** Words taken back with a slide to the left while it listens (1 January 2027): the last `n` of what stood there, or back again with fewer. */
  const back = useCallback((n: number) => {
    if (!live.current) return;
    const a = ago.current;
    if (a.whole === null) (setSliding(true), (a.whole = put.current));
    const now = n ? lessWords(a.whole, n) : a.whole;
    if (now === put.current) return;
    void haptic('tick');
    wrote.current.push((put.current = now));
    latest.current.set(now);
  }, []);
  /** The finger is up. What they say next goes on from what is left; whatever was heard during the slide goes with the words taken. */
  const settle = useCallback(() => {
    const a = ago.current;
    if (a.whole === null) return;
    const same = a.whole === put.current;
    a.whole = null;
    setSliding(false);
    if (!live.current) return;
    if (same) heardNow();
    else (base.current = put.current), (a.then = a.now);
    listenOut(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => {
    // The microphone goes off with the tap, so the screen says so with the tap. The last words land a moment later.
    if (NATIVE) (window.clearTimeout(wait.current), setOn(false), setGoing(false));
    live.current?.stop();
  };
  const start = () => {
    const ear = earOf(stays);
    if (ear !== 'native' && ear !== 'browser') return;
    if (NATIVE) last?.abort();
    base.current = put.current = value;
    wrote.current = [value];
    ago.current = { now: '', then: '', whole: null };
    setSliding(false);
    let mine: Listening | null = null;
    const h: Heard = {
      begin: () => {
        hearing = true;
        setGoing(true);
        setQuiet(false);
        loud.current = { n: 0, at: 0 };
        listenOut(true);
        if (tell.current) write(TOLD, true);
      },
      loud: (n) => (loud.current = { n, at: performance.now() }),
      words: (said) => {
        // A browser says what it heard and never how loud: there the light swells with each word.
        if (!NATIVE) loud.current = { n: 0.75, at: performance.now() };
        setQuiet(false);
        listenOut(false);
        ago.current.now = said;
        if (ago.current.whole === null) heardNow();
      },
      fail: (why) => {
        if (why !== 'aborted' && why !== 'no-speech') setNote(SAY[why] || 'Dictation stopped. Try again, or type it.');
        track('dictate', { stage: 'fail', why, ear });
      },
      end: () => {
        hearing = false;
        window.clearTimeout(wait.current);
        if (live.current === mine) live.current = null;
        setQuiet(false);
        setGoing(false);
        setOn(false);
      },
    };
    try {
      mine = NATIVE ? nativeEar(h) : browserEar(navigator.language || 'en-GB', h);
      if (!mine) return setNote(SAY['service-not-allowed']);
      live.current = last = mine;
      tell.current = !NATIVE || (!phone?.here && !read(TOLD, false));
      setNote('');
      setQuiet(false);
      setOn(true);
      if (!NATIVE) h.begin();
      track('dictate', { stage: 'start', ear });
    } catch {
      setNote('Dictation could not start. Type it, or try again.');
    }
  };

  // Never left listening: stopped when the box goes away, or the app is hidden or the phone locked.
  useEffect(() => {
    const look = () => {
      if (document.hidden) live.current?.abort();
      else if (NATIVE) void askPhone(); // they may have been in Settings
    };
    look();
    if (NATIVE) boxes.add(again);
    document.addEventListener('visibilitychange', look);
    return () => {
      boxes.delete(again);
      document.removeEventListener('visibilitychange', look);
      window.clearTimeout(wait.current);
      live.current?.abort();
      live.current = null;
    };
  }, []);
  // What they do to the box themselves wins (23 December 2026): the next words heard wrote over a word they had just put right, over
  // an idea they tapped, and into a box that had been emptied. So then it stops. A box that is full keeps the front of what we wrote.
  useEffect(() => {
    // On a busy phone the box is drawn a word behind what we have written since: that is still ours (1 January 2027: a quick slide ended the listening).
    const ours = wrote.current.lastIndexOf(value);
    if (ours >= 0) return void wrote.current.splice(0, ours);
    if (value !== put.current && !(value && put.current.startsWith(value))) live.current?.abort();
  }, [value]);

  const level = useCallback(() => loud.current.n * Math.max(0, 1 - Math.max(0, performance.now() - loud.current.at - 200) / 500), []); // no news for a moment is quiet
  const ear = earOf(stays);
  const where = tell.current ? WHERE : '';
  return {
    can: ear === 'native' || ear === 'browser' || on,
    on,
    /** It really hears them, and how loud they are just now (0 to 1): what the light on the box goes by. */
    hears: going,
    level,
    back,
    settle,
    /** A finger is taking words back just now. */
    sliding,
    note,
    /** What does the listening here; 'keyboard' means point to the microphone on the phone's own keyboard. */
    ear,
    quiet,
    /** What to say while it listens; '' while the phone is still asking whether it may. */
    say: !going ? '' : `${NATIVE && quiet ? 'Nothing heard yet. Speak a bit closer, or type it.' : ago.current.now ? 'Tap the tick when done. ' + SLIDE : 'Listening. Tap the tick when you are done.'} ${where}`.trim(),
    /** Where the sound goes, on its own, for a screen with words of its own. */
    where,
    toggle: () => {
      if (NATIVE) void haptic('light');
      if (!on) return start();
      ended = performance.now();
      stop();
    },
    /** They typed in the box: it stops listening, so nothing heard later is written over it, and a line about a fault goes. */
    typed: () => {
      live.current?.abort();
      if (NATIVE) setNote('');
    },
  };
}
