// One place for the things that change between a test build and the real app.
export const APP_NAME = 'Everything';
// Shown in the notice that tells people who can see how they use the app.
export const MAKER = 'Julian';
export const VERSION = '0.1.0';

// The private preview build runs inside a Claude page, which blocks other sites:
// tracking and live data are switched off there.
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

// PostHog: this key is public by design (it can only send events).
export const POSTHOG_KEY = 'phc_saGr3a3hVfJEQv8KbpXLVmPPGeXpgFvSbMjpAdoF85tr';
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

// Turns on when the server holds a Claude API key. Until then the app never
// offers anything that needs AI to work.
export const AI_ON = false;
