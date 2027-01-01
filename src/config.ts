// One place for the things that change between a test build and the real app.
export const APP_NAME = 'Everything';
// Shown in the notice that tells people who can see how they use the app.
export const MAKER = 'Julian';
// The same as in package.json: npm run check fails if they differ. On the phone our own apps are brought up to date when it changes (lib/renew.ts).
export const VERSION = '0.115.0';
// The version the App Store shows, and the only one the App Store version says on a screen (22 December 2026, row 8.4 of
// tests/launch.md). The same as MARKETING_VERSION in ios/App/App.xcodeproj/project.pbxproj: npm run check fails if they differ.
export const STORE_VERSION = '1.0';

// The private preview build runs inside a Claude page, which blocks other sites:
// tracking and live data are switched off there.
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';
// The iPhone app from the App Store (npm run build:ios): the same app inside a native shell. It asks a person's age
// first, keeps everything in the phone's own app storage, can remind and buzz, and uses one shared code for the AI,
// limited per phone by the server.
export const NATIVE = import.meta.env.VITE_NATIVE === '1';
// The TestFlight build is made with a code of its own, out of the build's secrets and never in this repo: the server knows its phones by it.
export const PUBLIC_CODE: string = (import.meta.env.VITE_NATIVE === '1' && import.meta.env.VITE_LINK_CODE) || 'app-ios';
/** A TestFlight build: Julian's own, or the one for people outside. */
export const TESTER: boolean = import.meta.env.VITE_NATIVE === '1' && !!import.meta.env.VITE_LINK_CODE;
/** Julian's own TestFlight build, and no other: the designs he tries before anybody else has them. The build for people outside (VITE_OUTSIDE, 27 December
 *  2026) goes past Apple's reviewer, who turns down anything unfinished (2.1, 2.3.1), so it holds what the App Store's holds (scripts/ios-check.mjs). */
export const TRIES: boolean = TESTER && import.meta.env.VITE_OUTSIDE !== '1';

// What a link says after the ? (?name=value). Every test switch, the link code and the maker's mark are read here and
// nowhere else (22 December 2026: Apple allows nothing hidden or dormant in the iPhone app, its rules 2.3.1 and 2.5.19).
//
// In the iPhone app it is null, fixed when the app is built. So `LINK?.says('x')` is worked out then too, and the switch,
// its name and what it opens are left out of the app: there is nothing in it to turn on. One thing to know: a function that
// always answers no is still called, so what it guards stays in. A part that is only for testing says !NATIVE where it is
// used as well (screens/Pay.tsx). scripts/ios-check.mjs builds the iPhone app and fails if any of this gets back in.
const says = (name: string): string | null => {
  try {
    return new URLSearchParams(location.search).get(name);
  } catch {
    return null; // no address to read: npm run check runs some of this without a browser
  }
};
export const LINK = NATIVE
  ? null
  : {
      /** What the link says for this name, or null when it does not mention it. */
      says,
      /** A switch kept for the tab: one of `values` on the link is remembered under `key` until the tab closes, and `off`
       *  forgets it. The value kept, or '' when there is none. */
      kept(name: string, key: string, values: string[], off?: string): string {
        try {
          const v = says(name);
          if (v !== null && values.includes(v)) sessionStorage.setItem(key, v);
          else if (v !== null && v === off) sessionStorage.removeItem(key);
          return sessionStorage.getItem(key) || '';
        } catch {
          return ''; // no storage: as if the link had said nothing
        }
      },
      /** Forgets a kept switch. */
      forget(key: string): void {
        try {
          sessionStorage.removeItem(key);
        } catch {
          /* no storage: nothing kept */
        }
      },
    };

/**
 * The App Store version's own screens and words (tests/launch.md, 22 December 2026). Always on in the iPhone app; on the web
 * link only with ?apple=1 (?apple=0 ends it), so they can be looked at there before anyone decides to change it for testers.
 */
export const STORE = NATIVE || LINK?.kept('apple', 'apple', ['1'], '0') === '1';
/**
 * When the usage counts start in the App Store version (rows 5.2 and 5.5 of tests/launch.md).
 *   'asked'  since 22 December 2026: off for everyone until they say yes. Adults are asked once, after the first mini app they open
 *            (ShareAsk in ui/consent.tsx)
 *   'adult'  as it was: on from the age answer for 18 and over, off below
 * Either way nothing is counted before the age answer or under 13, and the switch is under You ("Share how I use it").
 */
export const SHARE_FIRST: 'adult' | 'asked' = 'asked' as 'adult' | 'asked';

/** A web address for each mini app (22 December 2026, row 3.6 of tests/launch.md; App Review Guideline 4.7.4). On since 31 December
 *  2026 (Julian: "Yes, add the links"). Off, none of it is in either build: scripts/ios-check.mjs looks. */
export const APP_LINKS = true;

/**
 * The first screen with our twelve apps, each turning into the next (screens/Land.tsx; Julian picked that change on 23 December 2026), and the
 * one question behind its button. Off: only ?land=1 or 3 on the web link shows it (lib/first.ts), and the iPhone app holds none of it. On:
 * everybody's first screen, there and here. vite.config.ts and scripts/ios-check.mjs read this very line, so it stays one line, true or false.
 */
export const LANDING = false;

/**
 * Which way a new app is made (22 December 2026, rows 7.4 and 7.5 of tests/launch.md). JULIAN DECIDES THIS ONE.
 *   'code'  as it is today: the AI writes the app as a page, and the page runs in a sealed frame
 *   'plan'  the AI writes a description (data, no code: kit/plan/FORMAT.md), and code that ships inside Everything draws it
 *           (lib/planapp.ts checks it, lib/plans.ts keeps, dresses and changes it)
 * Fixed when the app is built (VITE_DESIGN=plan). On the web link also ?design=b for the tab, and ?design=a ends it.
 */
export const DESIGN: 'code' | 'plan' = import.meta.env.VITE_DESIGN === 'plan' || LINK?.kept('design', 'design', ['b'], 'a') === 'b' ? 'plan' : 'code';
/**
 * Whether each way is in this build at all. The iPhone app holds only the chosen one, because Apple allows nothing dormant in it: the
 * other's requests and everything only it uses are left out (scripts/ios-check.mjs builds it both ways and looks). The web link holds
 * both whatever DESIGN says, so an app somebody has always opens, and changes the way it was made.
 */
export const CODE_WAY = !NATIVE || DESIGN === 'code';
export const PLAN_WAY = !NATIVE || DESIGN === 'plan' || TRIES; // the TestFlight build draws the designs he tries with it

// A look link (?look=<id>,<id>…, CLAUDE.md "A look link", 0.22.6): the real app, opening on a library of test apps the
// AI wrote, kept on the server in the table spike_apps, and of the ready-made apps by name or all of them (look=all,
// 0.73.1; src/lib/look.ts). Settings are read from the device, but nothing is kept on it: it all lives in memory until
// the page closes, so the person's own library is never touched. Nothing is tracked or sent to keep either. Made for
// Julian to try apps the way they will really sit in his library.
// The finished designs (25 December 2026; lib/designs.ts, screens/Designs.tsx): ?designs=1 opens on "Pick its look", where each is a whole working app
// with example content, for Julian to judge by eye. A look link as well, so nothing on it is kept. Web link only.
// ?designs=2 shows ten that the AI filled in from what somebody might ask for (kit/plan/filled), the same way.
// 4 is the ones with depth, for Julian to try before anybody else has them. Since 25 December he uses TestFlight only, so that build, and no other, has a row for
// it under You (TRIES; screens/You2Rows.tsx), which opens the app again as a visit: nothing on it is kept, and his own apps are not touched.
export const TRY_KEY = 'try-designs';
const trying = (): boolean => {
  try {
    return sessionStorage.getItem(TRY_KEY) === '1';
  } catch {
    return false;
  }
};
const DESIGN_LINK = LINK?.says('designs');
export const SHOW_DESIGNS: 0 | 1 | 2 | 4 = NATIVE ? (TRIES && trying() ? 4 : 0) : DESIGN_LINK === '1' ? 1 : DESIGN_LINK === '2' ? 2 : DESIGN_LINK === '4' ? 4 : 0;
// The lit table behind the plant app (kit/plan/scene, 25 December 2026): on that link only, until Julian has seen it.
export const SCENES = SHOW_DESIGNS === 1 || SHOW_DESIGNS === 4;
export const LOOK = (TRIES || !NATIVE) && (SHOW_DESIGNS > 0 || LINK?.says('look') != null);
// For filming (23 December 2026, Next round item 46): with ?film=1 the first-time tips wait until a new app has been left once, so nothing of
// ours comes up over it in the middle of a take. The reveal and the paywall stay as they are for everyone. Web link only, for the tab
// until ?film=0; src/lib/film.ts.
export const FILM = !NATIVE && LINK?.kept('film', 'film', ['1'], '0') === '1';
// "Bored? Play a game" in the wait (pieces/Bored.tsx): ?bored=1 on the web link, for the tab, until Julian has seen its films.
export const BORED = !NATIVE && LINK?.kept('bored', 'bored', ['1'], '0') === '1';
// You (screens/You2.tsx): '1' for everybody since 24 December 2026, matched to Cash App's account screen. On the web link only, for the tab:
// ?you=2 is matched to the side screen of Apple's Journal, ?you=0 is the one before (screens/You.tsx).
export const YOU: '' | '1' | '2' = NATIVE ? '1' : ((v) => (v === '0' ? '' : v === '2' ? '2' : '1'))(LINK?.kept('you', 'you', ['0', '2'], '1'));
// The library's looks (screens/Lib2.tsx). Everybody picks one with the button beside You, from three apps on. On the web link ?lib= forces one for the tab,
// whatever they picked and however many apps they have, and there is no button then: 1 pictures, 2 latest, 3 full page. ?lib=0 ends it.
export const LIB = (NATIVE ? '' : LINK?.kept('lib', 'lib', ['1', '2', '3'], '0') || '') as '' | '1' | '2' | '3';
// The wait while an app is made (Julian's pick, 23 December 2026, 22:49: B). Their app stands over a sheet with a bar for each step, and what
// they answered is ticked off as it goes in. For everybody. On the web link ?wait=1 is the one he did not pick, a line that comes down over
// their app, and ?wait=0 the one before both, for the tab until ?wait=2; src/pieces/Uncover.tsx.
export const WAITS: '0' | '1' | '2' = NATIVE ? '2' : ((LINK?.kept('wait', 'wait', ['0', '1'], '2') || '2') as '0' | '1' | '2');
// A wish that is only one of our own kinds ("a habit tracker") goes through on what the phone knows, with no AI (src/lib/ours.ts). For everybody since
// 25 December 2026 (Julian: "yes ok fine"). On the web link ?ours=0 asks the AI as before, for the tab until ?ours=1.
export const OURS = NATIVE || LINK?.kept('ours', 'ours', ['0'], '1') !== '0';
// The public pages Apple asks for. Links to them open in the browser, from the web link and the iPhone app alike.
export const SITE = 'https://juldeli.github.io/Everything-App/';
/** Where the web address of a mini app begins (lib/links.ts): a plain page of our own website, which opens the iPhone app where it is. */
export const LINK_HOME = 'https://everythingapp.app/t/';
export const PRIVACY_URL = SITE + 'privacy.html';
export const SUPPORT_URL = SITE + 'support.html#v=' + VERSION; // the page writes it into the email, so nobody has to be asked (1 January 2027)

// PostHog: this key is public by design (it can only send events).
export const POSTHOG_KEY = 'phc_saGr3a3hVfJEQv8KbpXLVmPPGeXpgFvSbMjpAdoF85tr';
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

// The app's one server function (supabase/functions/ai). It holds the Claude key and only
// answers link codes Julian has listed, so this address is safe to ship.
export const AI_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/ai';
// The app writer (supabase/functions/make): a description in, a whole mini app out, written by a stronger model.
export const MAKE_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/make';
// Reports from the Report button (supabase/functions/report). Sent whether or not someone shares how they use the app.
export const REPORT_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/report';
// The internet and the AI for apps the AI wrote (lookups from approved sources, and AI answers): see src/lib/net.ts.
export const NET_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/net';
// What people who said yes to helping test it send, for Julian to look at (supabase/functions/keep, src/lib/keep.ts).
export const KEEP_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/keep';

// What needs AI, one switch each. The app never offers anything whose switch is off.
// The builder for typed wishes: on, but a device only gets it when the server says its
// link code may use AI (src/lib/ai.ts). Everyone else gets the tap-together version.
export const AI_BUILDER = !PREVIEW;
// Reading calories from a photo of a plate: not built yet.
export const AI_PHOTO = false;

/** Apple's own question about age beside ours (lib/age.ts): only in a build made with it, on the day the app holds the right to ask. */
export const APPLE_AGE = NATIVE && import.meta.env.VITE_APPLE_AGE === '1';
/** The iPhone app without its four apps for periods, pregnancy, sleep and quitting (scripts/without-health.mjs, 22 December 2026): only
 *  for the day Apple asks, and only by building it so (VITE_NO_HEALTH=1). */
export const NO_HEALTH = NATIVE && import.meta.env.VITE_NO_HEALTH === '1';


/** "See all 32 tools for your day" under the box on the first screen and in the library, App Store version only. Julian decides (30 December 2026), so it
 *  is fixed when the app is built (VITE_LIST32=1) and leaves nothing behind when it is not. */
export const LIST32 = STORE && import.meta.env.VITE_LIST32 === '1';
