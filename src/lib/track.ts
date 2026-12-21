// Usage tracking, so the maker can see how the app is used and improve it.
// Rules this file keeps:
//  - People are told on the first screen, and can switch it off in one tap.
//  - Only screens, taps and choices are sent. Never what someone types into
//    their own tools. The one exception is a request typed into "Something
//    else", which says on screen that it is sent to the maker.
//  - Screen recordings stay off unless the person turns them on, or says yes to helping test it (Help.tsx), which
//    turns them on. Recordings hide what is typed into any box either way.
import { LOOK, NATIVE, POSTHOG_HOST, POSTHOG_KEY, PREVIEW, PUBLIC_CODE, VERSION } from '../config';
import { read, write } from './store';
import { isStandalone } from './util';

export type Settings = {
  track: boolean; // share how I use it
  rec: boolean; // record my visits (opt-in)
  sound: boolean;
  invite: string; // code from the link (?i=CODE), tells the maker whose visits these are
  owner: boolean; // the maker's own device (?owner=1), so his testing can be filtered out
  seen: boolean; // has seen the notice
  age: '' | 'u13' | 'teen' | 'adult'; // asked once by the iPhone app; '' on the web link, which does not ask
  help: '' | 'yes' | 'no'; // helping test it (Help.tsx): '' until asked; the maker's own device is a yes
};

export const SETTINGS0: Settings = { track: true, rec: false, sound: true, invite: '', owner: false, seen: false, age: '', help: '' };

export const getSettings = (): Settings => ({ ...SETTINGS0, ...read<Partial<Settings>>('settings', SETTINGS0) });

export function patchSettings(p: Partial<Settings>): void {
  write('settings', { ...getSettings(), ...p });
}

type Props = Record<string, string | number | boolean | null | undefined | string[]>;
type PH = {
  init: (key: string, cfg: Record<string, unknown>) => void;
  capture: (e: string, p?: Props) => void;
  identify: (id: string, p?: Props) => void;
  register: (p: Props) => void;
  opt_in_capturing: () => void;
  opt_out_capturing: () => void;
  startSessionRecording: () => void;
  stopSessionRecording: () => void;
};

let ph: PH | null = null;
let loading = false;
const queue: [string, Props][] = [];

// The iPhone app sends nothing until it knows the person's age: under 18, sharing starts off (see Age.tsx).
const canTrack = (): boolean => !PREVIEW && !LOOK && !!POSTHOG_KEY && getSettings().track && (!NATIVE || !!getSettings().age);

/** Read the link's code once at start-up, then start tracking if it is allowed. */
export function bootTracking(): void {
  try {
    const u = new URLSearchParams(location.search);
    const inv = (u.get('i') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
    const s = getSettings();
    if (inv && inv !== s.invite) patchSettings({ invite: inv });
    // The maker's own device helps test it without being asked: it is his own data. A device marked his before the
    // question existed (0.18) never got the yes, so its switch under You showed off (Julian, 13 December): it gets it now.
    const mine = u.get('owner') === '1' || s.owner;
    if (mine && (!s.owner || !s.help)) patchSettings({ owner: true, ...(s.help ? {} : { help: 'yes', rec: true }) });
  } catch {
    /* no link code */
  }
  if (canTrack()) void load();
}

async function load(): Promise<void> {
  if (ph || loading) return;
  loading = true;
  try {
    const mod = await import('posthog-js');
    const p = mod.default as unknown as PH;
    p.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: true,
      capture_exceptions: true,
      // PostHog switches these on from its own project settings unless told not to here.
      // Each one can carry the words on a tapped button or a web address, and both can
      // hold what someone typed (a task's name, a town, a food search). So they stay off.
      capture_dead_clicks: false,
      capture_heatmaps: false,
      capture_performance: false,
      rageclick: false,
      mask_all_text: true,
      mask_all_element_attributes: true,
      disable_session_recording: true,
      disable_surveys: true,
      persistence: 'localStorage',
      person_profiles: 'identified_only',
      session_recording: { maskAllInputs: true },
    });
    const s = getSettings();
    // A tester's link code names one person. The App Store build's code is shared by everyone who installs it, so it
    // must never be used as a person (it would make all of them one).
    if (s.invite && s.invite !== PUBLIC_CODE) p.identify('inv_' + s.invite, { invite: s.invite });
    p.register({ app_v: VERSION, invite: s.invite || null, owner: s.owner, standalone: isStandalone(), helping: s.help === 'yes' });
    ph = p;
    for (const [e, pr] of queue.splice(0)) p.capture(e, pr);
    if (s.rec) p.startSessionRecording();
  } catch {
    /* blocked or offline: the app works the same without it */
  } finally {
    loading = false;
  }
}

export function track(event: string, props: Props = {}): void {
  // The test walk reads what would be sent (never in a real browser: only when the browser is driven by a test).
  if (typeof navigator !== 'undefined' && navigator.webdriver) ((window as unknown as { __tracked?: string[] }).__tracked ||= []).push(event);
  if (!canTrack()) return;
  if (ph) ph.capture(event, props);
  else {
    if (queue.length < 200) queue.push([event, props]);
    void load();
  }
}

/** A screen view. PostHog uses these to work out visits and time spent. */
export function trackScreen(name: string, props: Props = {}): void {
  track('$pageview', { screen: name, ...props });
}

export function setTracking(on: boolean): void {
  if (!on) {
    track('sharing_off');
    try {
      ph?.stopSessionRecording();
      ph?.opt_out_capturing();
    } catch {
      /* ignore */
    }
    patchSettings({ track: false, rec: false, seen: true, ...(getSettings().help === 'yes' ? { help: 'no' } : {}) });
    return;
  }
  patchSettings({ track: true, seen: true });
  try {
    ph?.opt_in_capturing();
  } catch {
    /* ignore */
  }
  track('sharing_on');
}

/**
 * The answer to "Help make Everything better?" (Help.tsx). A yes turns on sharing and screen recordings, and lets
 * src/lib/keep.ts send what they ask for, the apps made and how they use them; a no leaves everything as it was.
 */
export function setHelp(yes: boolean): void {
  if (yes) {
    patchSettings({ help: 'yes', track: true, rec: true, seen: true });
    try {
      ph?.opt_in_capturing();
      ph?.register({ helping: true });
    } catch {
      /* ignore */
    }
    track('help', { yes: true });
    if (ph) ph.startSessionRecording();
    else void load();
    return;
  }
  const was = getSettings().help === 'yes';
  patchSettings({ help: 'no', seen: true, ...(was ? { rec: false } : {}) });
  try {
    ph?.register({ helping: false });
    if (was) ph?.stopSessionRecording();
  } catch {
    /* ignore */
  }
  track('help', { yes: false });
}

export function setRecording(on: boolean): void {
  patchSettings({ rec: on });
  if (!canTrack()) return;
  if (on) {
    track('recording_on');
    if (ph) ph.startSessionRecording();
    else void load();
  } else {
    track('recording_off');
    try {
      ph?.stopSessionRecording();
    } catch {
      /* ignore */
    }
  }
}
