// Usage tracking, so the maker can see how the app is used and improve it.
// Rules this file keeps:
//  - People are told on the first screen, and can switch it off in one tap.
//  - Only screens, taps and choices are sent. Never what someone types into
//    their own tools. The one exception is a request typed into "Something
//    else", which says on screen that it is sent to the maker.
//  - Screen recordings stay off unless the person turns them on, or says yes to helping test it (Help.tsx), which
//    turns them on. Recordings hide what is typed into any box either way.
//  - A recording never holds what somebody saved, and never words of theirs that a screen of ours prints again
//    (22 December 2026): see "What a recording leaves out" below.
//  - Under 13, and in the iPhone app until the age question is answered, nothing is sent (silent()). The one exception
//    is a report somebody chooses to send, whose sheet says what goes (report.ts).
//  - Nothing is fetched to run: the recorder is part of the app.
import { LINK, LOOK, NATIVE, POSTHOG_HOST, POSTHOG_KEY, PREVIEW, PUBLIC_CODE, SHARE_FIRST, STORE, VERSION } from '../config';
import { read, write } from './store';
import { isStandalone } from './util';

export type Settings = {
  track: boolean; // share how I use it
  rec: boolean; // record my visits (opt-in)
  sound: boolean; // the old Sounds switch: nothing sounds any more, and on the web link an old "off" still means no buzz
  buzz?: boolean; // the Buzzes switch, once it has been touched
  invite: string; // code from the link (?i=CODE), tells the maker whose visits these are
  owner: boolean; // the maker's own device (?owner=1), so his testing can be filtered out
  seen: boolean; // has seen the notice
  age: '' | 'u13' | 'teen' | 'adult'; // asked once by the iPhone app; '' on the web link, which does not ask
  help: '' | 'yes' | 'no'; // helping test it (Help.tsx): '' until asked; the maker's own device is a yes
  share: '' | 'yes' | 'no'; // the App Store version's own question about counting (ShareAsk in ui/consent.tsx): '' until answered
};

export const SETTINGS0: Settings = { track: true, rec: false, sound: true, invite: '', owner: false, seen: false, age: '', help: '', share: '' };

export const getSettings = (): Settings => ({ ...SETTINGS0, ...read<Partial<Settings>>('settings', SETTINGS0) });

/** Whether a tap may buzz. Before the switch was touched: always in the iPhone app, and on the web link as Sounds was. */
export const buzzOn = (s: Settings = getSettings()): boolean => s.buzz ?? (NATIVE || s.sound);
/** Whether there is anything to switch: a web page on an iPhone can't buzz, and nor can an iPad (the shell says so, Bridge.swift). */
export const canBuzz = (): boolean => (globalThis as { phoneBuzz?: unknown }).phoneBuzz !== false && (NATIVE || STORE || 'vibrate' in navigator);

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

/**
 * Whether this phone may send nothing at all, to anyone (22 December 2026): under 13, always; and in the iPhone app until
 * the age question is answered, as the person may turn out to be under 13. Every sender asks this first (here, ai.ts,
 * net.ts, keep.ts and the AI question in consent.ts, which make.ts goes through), so a way in that somebody missed still
 * sends nothing.
 */
export const silent = (): boolean => {
  const { age } = getSettings();
  return age === 'u13' || (NATIVE && !age);
};
/**
 * Whether somebody of this age is kept from the AI: in the App Store version everybody under 18 (Julian, 24 December 2026; AI_AGES in
 * supabase/functions/_shared/who.ts is the same line on our server), and under 13 everywhere. From 13 to 17 the ready-made apps are theirs,
 * and what those look up with no AI in it (the weather, a barcode). Every way to the AI asks this: ai.ts, make.ts, net.ts, plan.ts and the screens.
 */
export const tooYoung = (age: Settings['age'] = getSettings().age): boolean => age === 'u13' || (STORE && age === 'teen');
/** The age from which an app can be made, for the screens that say it. */
export const MAKE_FROM = STORE ? 18 : 13;

/**
 * In the App Store version nothing is counted before somebody has said yes to it (22 December 2026, row 5.5 of tests/launch.md, reopened):
 * not on a new phone, and not on one where counting was on from an earlier version, which never asked. The yes is ShareAsk's
 * (ui/consent.tsx) or the switch under You. The web link goes on as it was.
 */
const ASKS = STORE && SHARE_FIRST === 'asked';
/** Whether how somebody uses the app is counted now, for the switch under You as well. */
export const sharing = (s: Settings): boolean => s.track && (!ASKS || s.share === 'yes');
/** Whether the question is still to be put: to adults only, and once. (The web link trying the App Store version asks no age, and is taken for an adult, as in who.ts.) */
export const mayAskShare = (s: Settings): boolean => ASKS && !PREVIEW && !LOOK && !s.share && (s.age === 'adult' || (!NATIVE && !s.age));

const canTrack = (): boolean => !PREVIEW && !LOOK && !!POSTHOG_KEY && sharing(getSettings()) && !silent();

/* ---------- what a recording leaves out ----------
   The recorder copies the page as text. Until 22 December 2026 that took in each app's whole frame, with everything saved
   in it, because a frame's page is one of its attributes; and the tools made by tapping draw what somebody saved straight
   into our own page. So:
    - BLOCK: never copied, only the size of its box. The inside of every frame; the name of a file somebody chooses (the
      recorder hides what is typed into a box, but not that); the body of a tool made by tapping, and
      its sheets; the number pad, whose digits are drawn as text; the two answers to "Are you 18 or over?" (AdultSheet.tsx),
      so that which one is tapped is not in it; anything marked data-private; and the family's moving drawings (pieces/Moment.tsx), which say
      nothing about anybody and are thousands of changes a second (the recorder writes a warning of its own into the recording about them).
    - shown(): every other piece of text, through one function. Words marked data-own are starred out, and so is an app's
      name wherever it stands, when it is one the person typed. What the AI wrote, and our own words, stay readable.
    - label(): what a screen reader is told, a picture handed over whole, and what follows the ? in a link all go. */
const BLOCK = ['iframe', '[data-private]', 'input[type="file"]', '[data-tap] > :not(.scr-top):not(.t-fit)', '[data-tap-sheets] > .k-sheet-wrap', '.k-keys', '.k-keys-out', '.ad-body', '.pn-st', '.mo-stage', '.mo-pic', '.mo-ring', '.bx-half'].join(', ');
// data-own is the mark. The others are places in files with no mark: a name writing itself in letter by letter after it is
// changed (Home.tsx), and the wish repeated by the plans page (Pay.tsx).
const OWN = '[data-own], .h-rename, .pw-wish-text b';

// Words of theirs that a screen may print again where there is no mark: a wish held for the plans page, a name typed for
// an app still being made. Kept in memory only.
const theirs = new Set<string>();
export function hideWords(...words: string[]): void {
  // Two letters at least: a bare "5" would star out every 5 on the page. A number shown back is marked data-own instead.
  for (const w of words) if (/\p{L}{2}/u.test(w)) theirs.add(w.trim().toLowerCase());
}

/** Names of apps the person typed. An app keeps the name the AI or we gave it in o.given: any other name is theirs (one
 *  typed while it was made, one changed in the library, and any app made before this was kept). */
export const ownName = (t: { name: string; o?: Record<string, string> }): boolean => t.o?.given !== t.name;
function hidden(): string[] {
  const tools = read<{ name: string; o?: Record<string, string> }[]>('tools', []);
  const names = (Array.isArray(tools) ? tools : []).filter((t) => t && typeof t.name === 'string' && ownName(t)).map((t) => t.name.trim().toLowerCase());
  return [...theirs, ...names].filter(Boolean).sort((a, b) => b.length - a.length);
}

const stars = (x: string): string => x.replace(/\S/g, '*');
const wordy = (c: string | undefined): boolean => !!c && /[\p{L}\p{N}]/u.test(c);
/** One piece of text as a recording may hold it. */
function shown(text: string, el?: Element | null): string {
  if (!text.trim()) return text;
  if (el && typeof el.closest === 'function' && el.closest(OWN)) return stars(text);
  const low = text.toLowerCase();
  let out = text;
  for (const w of hidden()) {
    if (!low.includes(w)) continue;
    if (low.length !== text.length) return stars(text); // a few letters change length in lower case, and places no longer match
    // Whole words only, so an app called "Go" does not star out half the page.
    for (let at = low.indexOf(w); at >= 0; at = low.indexOf(w, at + w.length)) {
      if (!wordy(low[at - 1]) && !wordy(low[at + w.length])) out = out.slice(0, at) + stars(out.slice(at, at + w.length)) + out.slice(at + w.length);
    }
  }
  return out;
}

/** One attribute as a recording may hold it. */
function label(name: string, value: string): string {
  const n = name.toLowerCase();
  if (/^(aria-label|aria-description|aria-valuetext|title|alt|srcdoc)$/.test(n)) return '';
  if (/^(src|srcset|href|xlink:href|poster|style)$/.test(n) && /data:/i.test(value)) return n === 'style' ? value.replace(/url\((['"]?)data:[^)]*\)/gi, 'none') : '';
  if (n === 'href' && /^https?:/i.test(value)) return value.replace(/[?#].*$/s, '');
  return value;
}

/* ---------- what an event leaves out ---------- */

/** An error in words we can send. The browser quotes what went wrong, and what went wrong can be a line somebody pasted
 *  ("Unexpected token 'M', "Mum's birthday" is not valid JSON"), so quotes go, except the short name of a piece of code. */
export const plainError = (m: string): string =>
  (/JSON/i.test(m) || m.split("'").length % 2 === 0 ? m.replace(/["'`\u201c].*["'`\u201d]/gs, '\u2026') : m)
    .replace(/(\b(?:reading|setting|execute|construct|on|property|evaluating) )?(["'`\u201c])(.*?)["'`\u201d]/gs, (all, before: string | undefined, _q, inside: string) => (before && /^[\w$.]{1,40}$/.test(inside) ? all : (before || '') + '\u2026'))
    .slice(0, 300);

// What an app may look things up in (lib/net.ts). The name comes from the app, and a muddled one could hand over anything.
const SOURCES = ['food', 'barcode', 'place', 'weather', 'fx', 'crypto', 'news', 'tech', 'wiki', 'define', 'books', 'image', 'sports', 'table'];
export const sourceName = (x: unknown): string => (SOURCES.includes(String(x)) ? String(x) : 'other');

// Apps, tools and ideas about somebody's health, by the names our code gives them. Which one somebody has says something about
// them, so nothing we count names it (22 December 2026, row 5.4 of tests/launch.md): it says "health" in its place.
const HEALTH = new Set(['calories', 'weight', 'fasting', 'periods', 'pregnancy', 'baby', 'sleep', 'sleepy', 'skincare', 'meditate', 'quit', 'water', 'workouts', 'intervals', 'stretch', 'symptoms', 'protein', 'gym']);
export const aboutHealth = (id: unknown): boolean => HEALTH.has(String(id ?? '').replace(/^(kit-|fit:)/, ''));
/** The same in the words on one of our own buttons ("for my period"). */
const HEALTH_WORDS = /\b(calori\w*|macros?|protein|diet\w*|weigh\w*|fast(ing)?|periods?|cycle|pregnan\w*|bab(y|ies)|napp(y|ies)|sleep\w*|bedtime|skin\w*|meditat\w*|breath\w*|quit\w*|smok\w*|vap\w*|sober|drink\w*|water|workouts?|gym|stretch\w*|moods?|symptoms?|pills?|medic\w*|vitamins?|migraines?|pain\w*)\b/i;

/** Whether an event may go, and what it may say. The age is never counted (Age.tsx). */
export function fit(event: string, props: Props): Props | null {
  if (event === 'age_set') return null;
  const out: Props = { ...props };
  if (event === 'app_net' && out.src) out.src = sourceName(out.src);
  if (out.why === 'declined_care') out.why = 'declined'; // never that somebody's words worried us
  let health = false;
  for (const k of ['model', 'def', 'key', 'from', 'at', 'about']) {
    if (!aboutHealth(out[k])) continue;
    out[k] = k === 'at' ? 'fit:health' : 'health';
    health = true;
  }
  if (typeof out.label === 'string' && HEALTH_WORDS.test(out.label)) out.label = 'health';
  if (health) for (const k of ['top', 'id', 'tab']) delete out[k]; // where it stood in our own list would name it, and so would one of its parts
  return out;
}

type Sending = { event?: string; properties?: Record<string, unknown> } | null;
/** The last look at everything the library sends: crash reports are made by it, not by us. */
function lastLook(e: Sending): Sending {
  // PostHog works out a town, a postcode area and a point on the map from the internet address of whatever is sent, unless the
  // event says not to (found in the live data, 22 December 2026). The privacy page says no location is kept, so every one says so.
  if (e) e.properties = { ...e.properties, $geoip_disable: true };
  // Nor the phone's time zone ("Europe/London"), which says about where somebody is, and which nothing of ours reads (22 December 2026).
  if (e?.properties) for (const k of ['$timezone', '$timezone_offset']) delete e.properties[k];
  const list = e?.event === '$exception' ? e.properties?.$exception_list : null;
  if (Array.isArray(list)) for (const x of list as { value?: unknown }[]) if (x && typeof x.value === 'string') x.value = plainError(x.value);
  return e;
}

/** Read the link's code once at start-up, then start tracking if it is allowed. */
export function bootTracking(): void {
  try {
    const inv = (LINK?.says('i') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
    const s = getSettings();
    if (inv && inv !== s.invite) patchSettings({ invite: inv });
    // The maker's own device helps test it without being asked: it is his own data. A device marked his before the
    // question existed (0.18) never got the yes, so its switch under You showed off (Julian, 13 December): it gets it now.
    const mine = LINK?.says('owner') === '1' || s.owner;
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
      // The library sends the page's address with everything, and a link from a video can name a kind in it ("&from=periods"), which
      // says something about whoever opened it. Our own events say it, or "health" in its place (fit() above).
      mask_personal_data_properties: true,
      custom_personal_data_properties: ['from'],
      disable_session_recording: true,
      disable_surveys: true,
      // It asked PostHog which features are switched on for this phone, with its time zone, past the last look below. We use none of them.
      advanced_disable_feature_flags: true,
      persistence: 'localStorage',
      person_profiles: 'identified_only',
      // Nothing is fetched to run after the app is installed (22 December 2026): the library loads its recorder, and
      // anything switched on later from PostHog's own settings, as scripts from PostHog's servers. Ours comes with the
      // app (record() below), and the rest is refused.
      disable_external_dependency_loading: true,
      enable_recording_console_log: false,
      before_send: lastLook,
      // What is set here wins over the project's settings at PostHog.
      session_recording: {
        maskAllInputs: true,
        blockSelector: BLOCK,
        maskTextSelector: '*', // every piece of text goes through shown()
        maskTextFn: shown,
        maskAttributeFn: label,
        captureCanvas: { recordCanvas: false },
        recordCrossOriginIframes: false,
        recordHeaders: false,
        recordBody: false,
        maskCapturedNetworkRequestFn: () => null,
      },
    });
    const s = getSettings();
    // A tester's link code names one person. The App Store build's code is shared by everyone who installs it, so it
    // must never be used as a person (it would make all of them one).
    if (s.invite && s.invite !== PUBLIC_CODE) p.identify('inv_' + s.invite, { invite: s.invite });
    p.register({ app_v: VERSION, invite: s.invite || null, owner: s.owner, standalone: isStandalone(), helping: s.help === 'yes' });
    ph = p;
    for (const [e, pr] of queue.splice(0)) p.capture(e, pr);
    if (s.rec) void record();
  } catch {
    /* blocked or offline: the app works the same without it */
  } finally {
    loading = false;
  }
}

/**
 * Starts a recording. The recorder is a file of the app's own, loaded only when one starts: it hands itself to the library,
 * which then has nothing to fetch. The stand-in the private preview uses has no recorder, and never records.
 */
async function record(): Promise<void> {
  if (NATIVE) return; // never in the iPhone app, and the recorder is not in it (22 December 2026; scripts/ios-check.mjs)
  try {
    // Written out in full, not as PREVIEW and NATIVE, so those two builds drop this line and never go looking for the file.
    if (import.meta.env.VITE_PREVIEW !== '1' && import.meta.env.VITE_NATIVE !== '1') await import('posthog-js/dist/posthog-recorder');
  } catch {
    return; // not to be had: no recording, and the app works the same
  }
  // They may have switched it off while the file loaded.
  if (ph && canTrack() && getSettings().rec) ph.startSessionRecording();
}

export function track(event: string, props: Props = {}): void {
  // The test walk reads what would be sent (never in a real browser: only when the browser is driven by a test).
  if (typeof navigator !== 'undefined' && navigator.webdriver) {
    const w = window as unknown as { __tracked?: string[]; __told?: [string, Props | null][] };
    (w.__tracked ||= []).push(event);
    (w.__told ||= []).push([event, fit(event, props)]);
  }
  if (!canTrack()) return;
  const may = fit(event, props);
  if (!may) return;
  if (ph) ph.capture(event, may);
  else {
    if (queue.length < 200) queue.push([event, may]);
    void load();
  }
}

/** A screen view. PostHog uses these to work out visits and time spent. */
export function trackScreen(name: string, props: Props = {}): void {
  track('$pageview', { screen: name, ...props });
}

export function setTracking(on: boolean): void {
  if (silent()) return; // nothing to switch: nothing is ever sent (You.tsx does not offer it either)
  if (!on) {
    track('sharing_off');
    try {
      ph?.stopSessionRecording();
      ph?.opt_out_capturing();
    } catch {
      /* ignore */
    }
    patchSettings({ track: false, rec: false, seen: true, share: 'no', ...(getSettings().help === 'yes' ? { help: 'no' } : {}) });
    return;
  }
  patchSettings({ track: true, seen: true, share: 'yes' });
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
  if (silent()) return;
  if (yes) {
    patchSettings({ help: 'yes', track: true, rec: true, seen: true });
    try {
      ph?.opt_in_capturing();
      ph?.register({ helping: true });
    } catch {
      /* ignore */
    }
    track('help', { yes: true });
    if (ph) void record();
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
    if (ph) void record();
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
