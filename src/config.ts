// One place for the things that change between a test build and the real app.
export const APP_NAME = 'Everything';
// Shown in the notice that tells people who can see how they use the app.
export const MAKER = 'Julian';
export const VERSION = '0.89.0';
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
export const PUBLIC_CODE = 'app-ios';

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

/** A web address for each mini app (22 December 2026, row 3.6 of tests/launch.md; App Review Guideline 4.7.4). Off, and then none of it is
 *  in either build: scripts/ios-check.mjs looks. What has to be there before this may say true stands at the top of lib/links.ts. */
export const APP_LINKS = false;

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
export const PLAN_WAY = !NATIVE || DESIGN === 'plan';

// A look link (?look=<id>,<id>…, CLAUDE.md "A look link", 0.22.6): the real app, opening on a library of test apps the
// AI wrote, kept on the server in the table spike_apps, and of the ready-made apps by name or all of them (look=all,
// 0.73.1; src/lib/look.ts). Settings are read from the device, but nothing is kept on it: it all lives in memory until
// the page closes, so the person's own library is never touched. Nothing is tracked or sent to keep either. Made for
// Julian to try apps the way they will really sit in his library.
export const LOOK = !NATIVE && LINK?.says('look') != null;
// The new look of Calories, Flashcards and Focus, so that none of the three recalls a known app (22 December 2026, row 4.3 of
// tests/launch.md; kit/draw.py). Only with ?draw=1 on the web link, for the tab until ?draw=0: Julian picks first. None of it is in the
// iPhone app until then (DRAWN in src/lib/models.ts).
export const DRAW = !NATIVE && LINK?.kept('draw', 'draw', ['1'], '0') === '1';
// For filming (23 December 2026, Next round item 46): with ?film=1 the first-time tips wait until a new app has been left once, so nothing of
// ours comes up over it in the middle of a take. The reveal and the paywall stay as they are for everyone. Web link only, for the tab
// until ?film=0; src/lib/film.ts.
export const FILM = !NATIVE && LINK?.kept('film', 'film', ['1'], '0') === '1';
// You, built again to the measures of a real one (23 December 2026, screens/You2.tsx): ?you=1 is matched to Cash App's account screen,
// ?you=2 to the side screen of Apple's Journal. Web link only, for the tab until ?you=0; off for everybody until Julian has looked.
export const YOU: '' | '1' | '2' = NATIVE ? '' : ((LINK?.kept('you', 'you', ['1', '2'], '0') || '') as '' | '1' | '2');
// The library and Make another matched piece by piece to real screens (23 December 2026, Julian: "It doesn't look clean at all"). Only on the web
// link and only for the tab, until he has picked one; none of it is in the iPhone app (scripts/ios-check.mjs).
//   ?lib=1   the library as Apple Journal's feed, Make another as Apple Music's row of picks
//   ?lib=2   Flighty's, and Disney+'s
//   ?lib=3   Apple TV's, and Airbnb's
//   ?lib=0   back to the one everybody has
export const LIB = (NATIVE ? '' : LINK?.kept('lib', 'lib', ['1', '2', '3'], '0') || '') as '' | '1' | '2' | '3';
// The wait while an app is made, two new ones for Julian to pick from (23 December 2026, on the percentage and the waiting game). With ?wait=1
// a line comes down over their own app and uncovers it, its height the true percentage; with ?wait=2 their app stands over a sheet with a
// bar for each step. Web link only, for the tab until ?wait=0; src/pieces/Uncover.tsx.
export const WAITS = !NATIVE && (LINK?.kept('wait', 'wait', ['1', '2'], '0') as '1' | '2' | '' | undefined);
// The public pages Apple asks for. Links to them open in the browser, from the web link and the iPhone app alike.
export const SITE = 'https://juldeli.github.io/Everything-App/';
export const PRIVACY_URL = SITE + 'privacy.html';
export const SUPPORT_URL = SITE + 'support.html';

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
