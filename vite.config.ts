import { existsSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { withoutHealth } from './scripts/without-health.mjs';

// SINGLE=1 VITE_PREVIEW=1 packs everything into one HTML file for the private
// preview: no tracking library, no install links (they point at files a single
// page does not have), and a short description for search.
const preview = process.env.VITE_PREVIEW === '1';

const previewHtml = (): Plugin => ({
  name: 'preview-html',
  transformIndexHtml(html) {
    return html
      .replace(/^<!doctype html>/i, '<!DOCTYPE html>')
      .replace(/\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, '')
      .replace(
        '</title>',
        '</title>\n    <meta name="claude:search" content="A private preview of an app for making your own small tools by tapping buttons. You pick what you want, such as a calorie tracker, flashcards, a habit tracker, a to-do list or a daily brief, answer a few button questions, and the tool is built and kept on a home grid. Bright, phone-sized, one screen at a time." />',
      );
  },
});

// VITE_NATIVE=1 is the iPhone app (npm run build:ios, and the cloud build in .github/workflows/ios.yml, which runs vite
// itself). It holds nothing that is only for the web link or only for testing (22 December 2026: Apple allows nothing hidden
// or dormant). The switches a link can carry are left out by src/config.ts (LINK); this does the rest, and
// scripts/ios-check.mjs fails if any of it comes back.
const native = process.env.VITE_NATIVE === '1';
// Which way a new app is made (DESIGN in src/config.ts, 22 December 2026): a page the AI writes, or a description it writes and we
// draw. In the iPhone app the other way is left out, so it is written into every build in full, never left to be worked out.
const design = process.env.VITE_DESIGN === 'plan' ? 'plan' : 'code';
// Whether the first screen with the twelve apps is everybody's (LANDING in src/config.ts): only then are its code and pictures in the iPhone app.
const landing = /^export const LANDING = true;$/m.test(readFileSync(fileURLToPath(new URL('./src/config.ts', import.meta.url)), 'utf8'));
// Julian's own TestFlight build (TRIES in src/config.ts) is for his phone and can never go to the App Store (testFlightInternalTestingOnly in
// .github/workflows/testflight.yml). It alone also holds the new designs he tries, and what draws them.
// The one for people outside (VITE_OUTSIDE=1) has none of them: TRIES in src/config.ts.
const tester = native && !!process.env.VITE_LINK_CODE && process.env.VITE_OUTSIDE !== '1';
/** In public/ for the web link only: the two test pages, the script that keeps the link opening with no signal, and the two
 *  files a browser reads to put it on a home screen. The iPhone app carries its own pages and is installed already. And everything only the first screen with the twelve apps
 *  shows, until it is everybody's: its pictures (land), and the films on the cards behind its button (loops/s-). The other films there are a
 *  screen's he turned down, and never go in. */
const WEB_ONLY = [...(tester ? [] : ['designs', 'kit3d/plants']), 'try.html', 'looks.html', 'testers.html', 'sw.js', 'manifest.webmanifest', 'manifest-ios.webmanifest', ...(landing ? ['budget', 'calories', 'flashcards', 'focus', 'meals', 'workouts', ...(process.env.VITE_NO_HEALTH === '1' ? ['s-periods', 's-pregnancy', 's-sleep', 's-quit'] : [])].flatMap((k) => [`loops/${k}.mp4`, `loops/${k}.webp`]) : ['loops', 'land'])];

const iphoneApp = (): Plugin => {
  let out = '';
  return {
    name: 'iphone-app',
    // Whatever reads the part of the address after the ? gets nothing, even code that forgot to go through LINK.
    config: () => ({ define: { 'location.search': '""' } }),
    configResolved(c) {
      out = resolve(c.root, c.build.outDir);
    },
    // The older builder (tools made by tapping) is the web link's. Its lists work themselves out as they load, which would keep
    // them in this app though nothing here reads them: a file of these that nothing uses is left out whole.
    transform: (code, id) => (/\/src\/(?:recipe|pieces)\/[\w-]+\.tsx?$/.test(id.split('?')[0]) ? { code, map: null, moduleSideEffects: false } : undefined),
    // An app that makes no apps from descriptions has nothing in it that draws one (DESIGN in src/config.ts, 22 December 2026): not the
    // checker, and not the engine it brings (kit/plan). In its place is this, which nothing there calls.
    load: (id) => (design === 'code' && !tester && /\/src\/lib\/planapp\.ts$/.test(id) ? "export const PLAN_FONTS = [];\nexport const planApp = () => ({ ok: false, why: '', notes: [] });\n" : undefined),
    // Its mark is whole from the start, as the one of the launch screen that stands over it is (ios/App/App/Opening.swift): where that one has gone before
    // our first screen is drawn, the page's own began to build itself again, half an E on white (film of a slow start, 29 December 2026).
    transformIndexHtml: (html) =>
      html
        .replace(/\s*<link rel="manifest"[^>]*>/, '')
        .replace('</style>', '  #boot svg { opacity: 1; animation: none; } #boot rect, #boot .ed { animation: none; }\n      @media (prefers-reduced-motion: no-preference) { #boot .ed { animation: bt-hop 1.5s infinite; } }\n    </style>'),
    // Vite copies public/ before it writes the app, so by now they are there to take out. Only ever in a build.
    writeBundle() {
      // The pictures of Make another go in; their films are shown nowhere since 23 December 2026.
      // (The self-test's build has no pictures at all.)
      for (const f of existsSync(resolve(out, 'posters')) ? readdirSync(resolve(out, 'posters')) : []) if (f.endsWith('.mp4')) rmSync(resolve(out, 'posters', f));
      for (const f of WEB_ONLY) rmSync(resolve(out, f), { force: true, recursive: true });
      // Of the drawn objects (choices), only the ones the wait shows, i-<word>, and their licence. The rest are the ready-made apps' own parts,
      // for ?qs= and ?cust=1 on the web link. All of them were taken out until 24 December 2026, and the wait was four broken pictures.
      for (const f of existsSync(resolve(out, 'choices')) ? readdirSync(resolve(out, 'choices')) : []) if (!/^i-|^LICENSE/.test(f)) rmSync(resolve(out, 'choices', f));
    },
  };
};

// VITE_SELFTEST=1 (with VITE_NATIVE=1) builds the self-test in place of the app: this same page and this same build, with the first line
// of its code swapped for tests/ios/selftest.tsx, which says what it is (22 December 2026, row 1.10 of tests/launch.md). Only
// scripts/selftest-build.mjs asks for it. Never in a release: scripts/ios-check.mjs fails when this is set, or finds any of it.
const selftest = process.env.VITE_SELFTEST === '1';
const selfTest = (): Plugin => ({
  name: 'self-test',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/tests/ios/selftest.tsx').replace('<title>Everything</title>', '<title>Seal test</title>') },
});

/** Notes and names in what is written into a mini app as text: a build takes the notes out of our own code, and leaves text as it
 *  is. In the iPhone app (22 December 2026, rows 4.3 and 9.4 of tests/launch.md)
 *  - the design kit (kit/v1), what draws an app from its description (kit/plan), the tips and the checks of a page come without their
 *    notes, some of which name people and apps;
 *  - each of our 32 pages comes without the one line that names the apps it was measured against, and without the companies' names
 *    it only matches typed words with ("uber" in a cost, "tiktok" in a habit to quit). The same for our two lists of what people
 *    type on the first screen and the shelf (src/lib/first-words.ts, src/lib/match.ts).
 *  Nothing on a screen changes. Such a page is still known as ours: src/lib/ours-list.ts holds both. scripts/ios-check.mjs fails
 *  when a name comes back, or when any code went with the notes. */
const MATCHED = /\|(?:juul|elf \?bar|insta|tiktok|snapchat|youtube|twitter|reddit|netflix|spotify|disney|uber|airbnb)(?=[|/)])/g;
const TYPED = /, (?:netflix|spotify|disney|amazon prime|prime video|apple music|youtube premium|rocket money|rooster money|duolingo|couch to 5k|c25k|instagram|tiktok|snapchat|facebook|youtube)(?=[,'])|\|\\b(?:tiktok|instagram|netflix|spotify|headspace)\\b|\|tiktok(?=\))/g;
const noNotes = (code: string): string => code.replace(/^[ \t]*(?:\/\/[^\n]*|\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*)\n/gm, '');
const withoutNames = (file: string, text: string): string =>
  file.endsWith('.html') ? text.replace(/\nMODEL:[^\n]*-->/, '\n-->').replace(MATCHED, '') : file.endsWith('.css') ? text.replace(/\/\*[\s\S]*?\*\//g, ' ') : noNotes(text);
/** The growth lines of the baby app and the guessed fertile days of the period app: the App Store version has neither (rows R60 and R13 of
 *  supabase/functions/make/rules.ts), so what it takes is not in the iPhone app at all, asleep or awake. The page says where they start and end. The
 *  two sources of the one and the switch of the other go with them. Since 23 December 2026 also what that version had switched off and still
 *  carried (2.5.19): the sleep coach, "Talk it through" in Quit, skincare's question box and "Your team" in the morning brief, with the row
 *  each has in its page's list of parts. */
const withoutLines = (text: string): string =>
  text
    .replace(/[ \t]*\/\*lines>\*\/[\s\S]*?\/\*<lines\*\/\n?|[ \t]*<!--lines>-->[\s\S]*?<!--<lines-->\n?/g, '')
    .replace(/^\{"id":"(?:who|rcpch)-growth".*\n/gm, '')
    .replace(/^\{\n"id": "(?:fert|match)",[\s\S]*?\n\},\n/m, '')
    .replace(/^\{"id":"sport","label":"Your team".*\n/m, '')
    .replace(/,\n\{"id":"check","label":"Answers to questions".*(?=\n\])/, '')
    .replace(/(this day in history|Your places, your list), your team,/g, '$1,')
    .replace('"for":"Centile lines, and weight in the first 3 weeks"', '"for":"Weight in the first 3 weeks"')
    .replace('Weight, length and head against the charts in the red book', 'Weight, length and head over time, as you typed them');
const nameless = (): Plugin => ({
  name: 'nameless',
  enforce: 'pre', // before vite's own reading of ?raw
  load(id) {
    const [file, how] = id.split('?');
    if (how !== 'raw' || !/\/(?:kit\/models\/[\w-]+\.html|kit\/(?:v1|plan)\/[\w-]+\.(?:css|js)|src\/lib\/tour-run\.js)$/.test(file)) return;
    return { code: `export default ${JSON.stringify((/\/kit\/models\/(?:baby|periods|sleep|quit|skincare|brief|flashcards)\.html$/.test(file) ? withoutLines : (t: string) => t)(withoutNames(file, readFileSync(file, 'utf8'))))}`, moduleType: 'js' };
  },
  transform(code, id) {
    const file = id.split('?')[0];
    if (/\/src\/lib\/(?:laws|fussy|walk|lint)\.ts$/.test(file)) return { code: noNotes(code), map: null };
    if (/\/src\/lib\/(?:match|first-words)\.ts$/.test(file)) return { code: code.replace(TYPED, ''), map: null };
  },
});

/** The tracking library. In the preview, a stand-in. In the iPhone app, its maker's own build that cannot fetch a script from
 *  their site: the usual one fetches its screen recorder, and Apple does not allow code that arrives after its review. */
const posthog = preview ? fileURLToPath(new URL('./src/lib/ph-stub.ts', import.meta.url)) : 'posthog-js/no-external';

export default defineConfig({
  base: './',
  // VITE_LANDING and VITE_TRY (the TestFlight build): written into the code in full, or the iPhone build would go looking for a screen it does not have.
  define: { 'import.meta.env.VITE_DESIGN': JSON.stringify(design), 'import.meta.env.VITE_LANDING': JSON.stringify(landing ? '1' : ''), 'import.meta.env.VITE_TRY': JSON.stringify(tester ? '1' : '') },
  // VITE_NO_HEALTH=1: the iPhone app without periods, pregnancy, sleep and quitting, for the day Apple asks (22 December 2026). Off.
  plugins: [...(native && process.env.VITE_NO_HEALTH === '1' ? [withoutHealth()] : []), react(), ...(process.env.SINGLE ? [viteSingleFile()] : []), ...(preview ? [previewHtml()] : []), ...(native ? [nameless(), iphoneApp()] : []), ...(selftest ? [selfTest()] : [])],
  // The self-test needs none of the pictures, films and pages in public/.
  publicDir: selftest ? false : 'public',
  resolve: preview ? { alias: { 'posthog-js': posthog } } : native ? { alias: [{ find: /^posthog-js$/, replacement: posthog }] } : undefined,
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
