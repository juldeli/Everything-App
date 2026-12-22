// Fonts a person can pick for an app the AI wrote. Free fonts (SIL Open Font License), served with this app from
// public/fonts/, latin letters only, normal and bold. The app's own style uses two CSS variables, --font for text and
// --display for headings (the AI is told to); a picked font is laid over them when the app is shown, so it can be
// picked while the app is being drawn, and changed later without the AI.
import { useEffect, useState } from 'react';
import { NATIVE } from '../config';

export type AppFont = {
  id: string;
  name: string; // shown to the person
  line: string; // what it feels like, a few words
  display: string; // the family for headings
  body: string; // the family for text
  kind: 'sans' | 'serif' | 'mono' | 'round';
  weights: number[]; // files that exist, for the display family
};

// No handwriting, script, brush or comic fonts, ever (Julian, 13 December 2026, night). Caveat, a handwriting font, was
// offered for round looks; a tester picked it for a tracker, and the title and the big number came out looking childish.
// An app that picked it is shown in its own font instead (fontById knows it no more).

// The family names are ours (prefixed), so they never clash with a font the app or the phone already has.
export const FONTS: AppFont[] = [
  { id: 'schibsted', name: 'Schibsted', line: 'Sharp, like a newspaper', display: 'ea-schibsted', body: 'ea-schibsted', kind: 'sans', weights: [400, 700] },
  { id: 'instrument', name: 'Instrument', line: 'Calm and modern', display: 'ea-instrument', body: 'ea-instrument', kind: 'sans', weights: [400, 700] },
  { id: 'onest', name: 'Onest', line: 'Plain and easy to read', display: 'ea-onest', body: 'ea-onest', kind: 'sans', weights: [400, 700] },
  { id: 'plex', name: 'Plex', line: 'Engineered, a proper tool', display: 'ea-plex', body: 'ea-plex', kind: 'sans', weights: [400, 700] },
  { id: 'archivo', name: 'Archivo', line: 'Bold and sporty', display: 'ea-archivo', body: 'ea-archivo', kind: 'sans', weights: [400, 700] },
  { id: 'newsreader', name: 'Newsreader', line: 'Editorial, like a good magazine', display: 'ea-newsreader', body: 'ea-onest', kind: 'serif', weights: [400, 700] },
  { id: 'sourceserif', name: 'Source Serif', line: 'Bookish and warm', display: 'ea-sourceserif', body: 'ea-sourceserif', kind: 'serif', weights: [400, 700] },
  { id: 'youngserif', name: 'Young Serif', line: 'Big, friendly headings', display: 'ea-youngserif', body: 'ea-instrument', kind: 'serif', weights: [400] },
  { id: 'plexmono', name: 'Plex Mono', line: 'Typewriter, precise', display: 'ea-plexmono', body: 'ea-plexmono', kind: 'mono', weights: [400, 700] },
  { id: 'jetbrains', name: 'JetBrains Mono', line: 'Even, like a printed ticket', display: 'ea-jetbrains', body: 'ea-jetbrains', kind: 'mono', weights: [400, 700] },
  { id: 'nunito', name: 'Nunito', line: 'Soft and clean', display: 'ea-nunito', body: 'ea-nunito', kind: 'round', weights: [400, 700] },
  { id: 'fredoka', name: 'Fredoka', line: 'Round and playful', display: 'ea-fredoka', body: 'ea-fredoka', kind: 'round', weights: [400, 700] },
  // From the type lists in Julian's learning videos (13 December 2026, night: "fonts that don't look AI-made"), the free ones.
  { id: 'familjen', name: 'Familjen', line: 'A bit of personality', display: 'ea-familjen', body: 'ea-familjen', kind: 'sans', weights: [400, 700] },
  { id: 'ebgaramond', name: 'Garamond', line: 'Classic and soft, like a good book', display: 'ea-ebgaramond', body: 'ea-ebgaramond', kind: 'serif', weights: [400, 700] },
  { id: 'commit', name: 'Commit Mono', line: 'Neat and technical', display: 'ea-commit', body: 'ea-commit', kind: 'mono', weights: [400, 700] },
  { id: 'departure', name: 'Departure', line: 'Pixel, like an old screen', display: 'ea-departure', body: 'ea-plexmono', kind: 'mono', weights: [400] },
];

const FILE: Record<string, string> = {
  'ea-schibsted': 'schibsted',
  'ea-instrument': 'instrument',
  'ea-onest': 'onest',
  'ea-plex': 'plex',
  'ea-archivo': 'archivo',
  'ea-newsreader': 'newsreader',
  'ea-sourceserif': 'sourceserif',
  'ea-youngserif': 'youngserif',
  'ea-plexmono': 'plexmono',
  'ea-jetbrains': 'jetbrains',
  'ea-fredoka': 'fredoka',
  'ea-nunito': 'nunito',
  'ea-familjen': 'familjen',
  'ea-ebgaramond': 'ebgaramond',
  'ea-commit': 'commit',
  'ea-departure': 'departure',
};
const ONE_WEIGHT = new Set(['youngserif', 'departure']);

export const fontById = (id: unknown): AppFont | null => FONTS.find((f) => f.id === id) || null;

/** Where the font files are, as a full address: a written app runs in a frame with no address of its own. */
export function fontBase(): string {
  try {
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'fonts/';
  } catch {
    return 'fonts/';
  }
}

// In the iPhone app a picked font goes into a mini app as the font itself, not as an address (22 December 2026). A sealed frame
// has no address of its own, so the phone gives it a font only if the file says anyone may have it, and the iPhone app's own
// file server never says that: every app whose owner had picked a font fell back to the phone's. So our own page, which may
// have them, reads each file once and keeps it here.
const held = new Map<string, string>();
const files = (family: string): string[] => (FILE[family] ? (ONE_WEIGHT.has(FILE[family]) ? [400] : [400, 700]).map((w) => `${FILE[family]}-${w}.woff2`) : []);
const filesOf = (font: AppFont): string[] => [...new Set([...files(font.display), ...files(font.body)])];
const asked = new Map<string, Promise<void>>(); // so a library of apps in one font reads it once
const hold = (file: string): Promise<void> => {
  if (!asked.has(file)) asked.set(file, fetchFont(file));
  return asked.get(file) as Promise<void>;
};
async function fetchFont(file: string): Promise<void> {
  try {
    const r = await fetch(fontBase() + file);
    if (!r.ok) return;
    const b = new Blob([await r.arrayBuffer()], { type: 'font/woff2' });
    const said = await new Promise<string>((ok, no) => {
      const f = new FileReader();
      f.onload = () => ok(String(f.result));
      f.onerror = no;
      f.readAsDataURL(b);
    });
    held.set(file, said);
  } catch {
    /* the phone's own font shows instead */
  }
}
/** Whether a picked font can go into a page now: at once on the web link, a moment later in the iPhone app. The app waits for
 *  it, because its page would start again if the font came after; never for more than a second and a half. */
export function useFontReady(font: AppFont | null): boolean {
  const has = !NATIVE || !font || filesOf(font).every((f) => held.has(f));
  const [gaveUp, setGaveUp] = useState('');
  useEffect(() => {
    if (has || !font) return;
    let on = true;
    const go = () => void (on && setGaveUp(font.id)); // in, or not to be had: either way there is nothing more to wait for
    const late = window.setTimeout(go, 1500);
    void Promise.all(filesOf(font).map(hold)).then(go);
    return () => {
      on = false;
      window.clearTimeout(late);
    };
  }, [has, font?.id]);
  return has || gaveUp === font?.id;
}

const faces = (family: string, base: string): string => {
  const f = FILE[family];
  if (!f) return '';
  const ws = ONE_WEIGHT.has(f) ? [400] : [400, 700];
  return ws
    .map((w) => `@font-face{font-family:'${family}';src:url('${held.get(`${f}-${w}.woff2`) || `${base}${f}-${w}.woff2`}') format('woff2');font-weight:${ONE_WEIGHT.has(f) ? '100 900' : w};font-style:normal;font-display:swap}`)
    .join('');
};

const STACK: Record<AppFont['kind'], string> = {
  sans: "system-ui,-apple-system,'Segoe UI',sans-serif",
  serif: "ui-serif,Georgia,serif",
  mono: "ui-monospace,'SF Mono',Menlo,monospace",
  round: "ui-rounded,system-ui,sans-serif",
};

/** The style laid over a written app for a picked font: the faces, then the two variables, winning over the app's own. */
export function fontCss(font: AppFont | null, base = fontBase()): string {
  if (!font) return '';
  const bodyKind = font.kind === 'serif' ? (font.body === font.display ? font.kind : 'sans') : font.kind;
  const faceCss = faces(font.display, base) + (font.body !== font.display ? faces(font.body, base) : '');
  return `${faceCss}:root{--display:'${font.display}',${STACK[font.kind]} !important;--font:'${font.body}',${STACK[bodyKind]} !important}`;
}

/** Loads a font into this page, for the picker's previews. Never throws. */
export function loadFont(font: AppFont): void {
  if (NATIVE) for (const f of filesOf(font)) void hold(f); // for the pictures of their app, and then the app itself
  try {
    if (document.getElementById('ea-font-' + font.id)) return;
    const s = document.createElement('style');
    s.id = 'ea-font-' + font.id;
    s.textContent = faces(font.display, fontBase()) + (font.body !== font.display ? faces(font.body, fontBase()) : '');
    document.head.appendChild(s);
  } catch {
    /* previews fall back to the phone's own fonts */
  }
}

/** Six to show for a look, the ones that suit it first. */
export function fontsFor(kind: 'round' | 'serif' | 'mono' | 'grotesk' | string): AppFont[] {
  // Schibsted is not offered (0.20): it is Everything's logo, and Julian wants it nowhere else. Instrument Sans and
  // JetBrains Mono are not offered either (0.22.5): Julian's learning videos list both among the fonts that make a page
  // look AI-made. An app that picked any of them before keeps it.
  const order: Record<string, string[]> = {
    grotesk: ['onest', 'familjen', 'archivo', 'plex', 'newsreader', 'commit'],
    serif: ['newsreader', 'ebgaramond', 'sourceserif', 'youngserif', 'familjen', 'plexmono'],
    mono: ['plexmono', 'commit', 'departure', 'plex', 'archivo', 'newsreader'],
    round: ['nunito', 'onest', 'familjen', 'youngserif', 'archivo', 'fredoka'],
  };
  return (order[kind] || order.grotesk).map((id) => fontById(id)).filter((f): f is AppFont => !!f);
}
