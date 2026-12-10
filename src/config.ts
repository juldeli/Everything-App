// One place for the things that change between a test build and the real app.
export const APP_NAME = 'Everything';
// Shown in the notice that tells people who can see how they use the app.
export const MAKER = 'Julian';
export const VERSION = '0.11.1';

// The private preview build runs inside a Claude page, which blocks other sites:
// tracking and live data are switched off there.
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

// PostHog: this key is public by design (it can only send events).
export const POSTHOG_KEY = 'phc_saGr3a3hVfJEQv8KbpXLVmPPGeXpgFvSbMjpAdoF85tr';
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

// The app's one server function (supabase/functions/ai). It holds the Claude key and only
// answers link codes Julian has listed, so this address is safe to ship.
export const AI_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/ai';
// The app writer (supabase/functions/make): a description in, a whole mini app out, written by a stronger model.
export const MAKE_URL = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/make';

// What needs AI, one switch each. The app never offers anything whose switch is off.
// The builder for typed wishes: on, but a device only gets it when the server says its
// link code may use AI (src/lib/ai.ts). Everyone else gets the tap-together version.
export const AI_BUILDER = !PREVIEW;
// Reading calories from a photo of a plate: not built yet.
export const AI_PHOTO = false;
