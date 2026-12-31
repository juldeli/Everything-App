// Design themes: published ways of designing (Swiss posters, Nothing's black casing, a food magazine, Japanese and Nordic rooms, pebbles, airport
// signs, a typewriter), each as one look that changes the letters, lines, corners and boxes of an app, and not only its colours. Where each comes
// from, and the apps on the App Store that were looked at: docs/notes/design-themes.md. (30 December 2026, Julian: "There are so many design themes
// out there that we can use".)
//
// A look with `theme` wears one. It is written into the page once, when the app is made, so an app that is already on a phone never changes.
import { pageHash } from '../../supabase/functions/_shared/blocked';
import { setAttr } from './kit';

export type ThemeId = 'swiss' | 'panel' | 'magazine' | 'stone' | 'pebble' | 'signs' | 'typewriter';
type Theme = {
  /** Its font, from fonts.ts, unless they pick another. */
  font: string;
  dark: boolean;
  corners: 'round' | 'soft' | 'sharp';
  /** What the page's own corners are multiplied by, and the most a pill may be round. */
  round: [number, number];
  /** Its colours, as the kit reads them. */
  pin: string;
  css: string;
};

/** Once in every theme: an app that names a font of its own (the journal, meditation) takes the theme's. */
const ALL = 'html[data-theme] { --ui-font: var(--font) !important; --ui-display: var(--display) !important; }';

export const THEMES: Record<ThemeId, Theme> = {
  swiss: {
    font: 'archivo',
    dark: false,
    corners: 'sharp',
    round: [0, 0],
    pin: 'bg:#ffffff;surface:#f4f4f4;surface2:#f4f4f4;ink:#0f0f0f;accent:#d4210f;fill:#ededed;fill2:#dcdcdc;line:#cfcfcf',
    css: `
html[data-theme=swiss] { --r-card: 0px; --r-list: 0px; --r-btn: 0px; --r-field: 0px; --r-chip: 0px; --r-seg: 0px; --r-face: 0px; --shadow: none; --shadow-lift: none; }
html[data-theme=swiss] .ui-largetitle { font-size: 40px; line-height: 44px; letter-spacing: -.045em; }
html[data-theme=swiss] .ui-section-head { border-top: 3px solid var(--ink); margin-left: var(--side); margin-right: var(--side); padding: 10px 0 0; }
html[data-theme=swiss] .ui-list, html[data-theme=swiss] .ui-card { box-shadow: none; }
html[data-theme=swiss] .ui-row + .ui-row::before { left: 0; height: 1px; background: var(--ink); opacity: .9; }
html[data-theme=swiss] .ui-largetitle.ui-largetitle { color: var(--ink); }
html[data-theme=swiss] .ui-chip:not(.on) { background: transparent; box-shadow: inset 0 0 0 1.5px var(--ink); }
html[data-theme=swiss] .ui-roundbtn { box-shadow: none; border-radius: 0; }
html[data-theme=swiss] .ui-iconbtn { border-radius: 0; }
html[data-theme=swiss] :is(circle, .bar) { stroke-linecap: butt !important; }
html[data-theme=swiss] .ui-tabbar:not(.float)::before { height: 3px; background: var(--ink); }`,
  },
  panel: {
    font: 'plex',
    dark: true,
    corners: 'soft',
    round: [0.55, 10],
    pin: 'bg:#0c0c0d;surface:#18181a;surface2:#18181a;ink:#f3f3f1;accent:#ff5a1f;fill:#242427;fill2:#323236;line:#2a2a2d',
    css: `
html[data-theme=panel] { --r-card: 14px; --r-list: 14px; --r-btn: 10px; --r-field: 8px; --r-chip: 8px; --r-seg: 8px; --shadow: none; --shadow-lift: none; }
html[data-theme=panel] .ui-list, html[data-theme=panel] .ui-card { box-shadow: inset 0 0 0 1px var(--line); }
html[data-theme=panel] :is(.ui-bignum, .ui-figure b, .ui-num, .ui-row-value, .ui-caption, .ui-tag, .ui-hero-num, .ui-bigfig) { font-family: ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: -.03em; }`,
  },
  magazine: {
    font: 'newsreader',
    dark: false,
    corners: 'sharp',
    round: [0.25, 999],
    pin: 'bg:#ffffff;surface:#f7f7f6;surface2:#f7f7f6;ink:#121212;accent:#8f1d2c;fill:#f1f1f1;fill2:#dddddd;line:#d9d9d9',
    css: `
html[data-theme=magazine] { --r-card: 4px; --r-list: 0px; --r-btn: 999px; --r-field: 4px; --r-chip: 999px; --shadow: none; --shadow-lift: none; }
html[data-theme=magazine] :is(.ui-largetitle, .ui-title1, .ui-title2, .ui-title3, .ui-bignum, .ui-figure b, .ui-hero-num, .ui-bigfig) { font-family: var(--display); font-weight: 700; letter-spacing: -.02em; }
html[data-theme=magazine] .ui-largetitle { font-size: 38px; line-height: 42px; }
html[data-theme=magazine] .ui-list, html[data-theme=magazine] .ui-card { box-shadow: 0 -1px 0 var(--ink); }
html[data-theme=magazine] .ui-row + .ui-row::before { left: 0; }
:where(html[data-theme=magazine]) .ui-btn:where(:not(.tinted, .gray, .plain, .danger, .sm)) { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
html[data-theme=magazine] .ui-chip:not(.on) { background: transparent; box-shadow: inset 0 0 0 1px var(--fill2); }`,
  },
  stone: {
    font: 'onest',
    dark: false,
    corners: 'soft',
    round: [0.5, 8],
    pin: 'bg:#eaebe8;surface:#f6f6f4;surface2:#f6f6f4;ink:#33302b;accent:#6a4a33;accent-soft:#dcd8d0;fill:#dddeda;fill2:#d0d1cc;line:#d3d4cf',
    css: `
html[data-theme=stone] { --r-card: 10px; --r-list: 10px; --r-btn: 8px; --r-field: 8px; --r-chip: 8px; --r-seg: 8px; --shadow: none; --shadow-lift: none; }
html[data-theme=stone] :is(.ui-largetitle, .ui-title1, .ui-title2, .ui-bignum, .ui-hero-num, .ui-bigfig) { font-weight: 400; letter-spacing: -.02em; }
html[data-theme=stone] :is(.ui-title3, .ui-headline, .ui-row-title.strong) { font-weight: 500; }
html[data-theme=stone] .md-cat b { font-size: 17px; letter-spacing: -.03em; }
html[data-theme=stone] .orb { box-shadow: none !important; }`,
  },
  pebble: {
    font: 'nunito',
    dark: false,
    corners: 'round',
    round: [1.35, 999],
    pin: 'bg:#eef0fb;surface:#ffffff;surface2:#ffffff;ink:#0a1038;accent:#2340e8;fill:#dde1f7;fill2:#cdd3f3;line:#d6daf2;accent-soft:#ffd0f1',
    css: `
html[data-theme=pebble] { --r-card: 36px; --r-list: 32px; --r-btn: 24px; --r-field: 20px; --r-chip: 18px; --r-face: 50%; --shadow: none; --shadow-lift: none; }
html[data-theme=pebble] :is(.ui-largetitle, .ui-title1, .ui-title2, .ui-title3) { font-weight: 800; }
html[data-theme=pebble] :is(.ui-roundbtn, .ui-iconbtn, .ui-row-icon.ui-tile) { border-radius: 58% 42% 52% 48% / 46% 56% 44% 54%; }
html[data-theme=pebble] :nth-child(even):is(.ui-roundbtn, .ui-iconbtn, .ui-row-icon.ui-tile) { border-radius: 44% 56% 46% 54% / 56% 44% 58% 42%; }`,
  },
  signs: {
    font: 'archivo',
    dark: false,
    corners: 'soft',
    round: [0.6, 10],
    pin: 'bg:#ffffff;surface:#f4f4f2;surface2:#f4f4f2;ink:#14130f;accent:#14130f;accent-soft:#ffd21a;fill:#ececea;fill2:#dcdcd8;line:#d8d8d4',
    css: `
html[data-theme=signs] { --r-card: 12px; --r-list: 12px; --r-btn: 10px; --r-field: 8px; --r-chip: 8px; --r-seg: 8px; --shadow: none; --shadow-lift: none; }
html[data-theme=signs] :is(.ui-largetitle, .ui-title1, .ui-title2, .ui-title3, .ui-headline, .ui-row-title.strong) { font-weight: 700; letter-spacing: -.03em; }
html[data-theme=signs] .ui-largetitle { font-size: 38px; line-height: 42px; }
html[data-theme=signs] .ui-tabbar:not(.float) { background: var(--ink); --accent: #ffd21a; --accent-ink: #14130f; --ink3: #cfcabb; --ink2: #cfcabb; }`,
  },
  typewriter: {
    font: 'commit',
    dark: false,
    corners: 'sharp',
    round: [0.15, 4],
    pin: 'bg:#fcfcfb;surface:#f3f4f4;surface2:#f3f4f4;ink:#1c1c1c;accent:#0b6fa8;fill:#eeeeec;fill2:#dfdfdc;line:#dededb',
    css: `
html[data-theme=typewriter] { --r-card: 0px; --r-list: 0px; --r-btn: 4px; --r-field: 4px; --r-chip: 4px; --r-seg: 4px; --shadow: none; --shadow-lift: none; }
html[data-theme=typewriter] body, html[data-theme=typewriter] :is(.ui-largetitle, .ui-title1, .ui-title2, .ui-title3, .ui-bignum, .ui-row-title) { letter-spacing: -.045em; }
html[data-theme=typewriter] .ui-largetitle { font-size: 28px; line-height: 34px; }
html[data-theme=typewriter] .ui-btn { letter-spacing: -.045em; padding-left: 12px; padding-right: 12px; }
html[data-theme=typewriter] .ui-list { box-shadow: none; background: transparent; }`,
  },
};

export const isTheme = (x: unknown): x is ThemeId => typeof x === 'string' && Object.prototype.hasOwnProperty.call(THEMES, x);
export const themeFont = (look: { theme?: string } | null | undefined): string => (look && isTheme(look.theme) ? THEMES[look.theme].font : '');

/** The corners a page wrote in px, redrawn. Circles (50%) and the kit's own variables are left; hairline corners stay as they are. */
const reround = (css: string, [m, pill]: [number, number]): string =>
  css.replace(/border(?:-[a-z]+)*-radius:[^;}]*/g, (d) =>
    d.replace(/\b(\d+(?:\.\d+)?)px/g, (x, n: string) => {
      const to = (+n >= 99 ? Math.min(+n, pill) : +n < 6 ? +n : Math.round(+n * m)) + 'px';
      return to === x ? x : `${to}/*r${x}*/`; // what it was stays beside it, for undress()
    }),
  );
const sheetOf = (id: ThemeId): string => `\n${ALL}${THEMES[id].css}\n`;
const print = (css: string): string => pageHash(css).slice(0, 16);
/** The styles of every theme as they have ever gone out, by their short names. A page on somebody's phone keeps the ones it was made with: change a theme and
 *  its new short name is ADDED here (scripts/check-catalog.mjs says which), or apps already made in it are taken for ones the AI wrote. */
const WORN = new Set<string>(['2bd06aff33a2d618', '27e19f42eba0faff', 'a23be7059fb927c5', 'd0f8e852dfe8dfe4', '47ec9f28472ee6c0', '12dfba356e4edb1b', '4a024e0f1507dc25']);
export const themePrints = (): string[] => (Object.keys(THEMES) as ThemeId[]).map((id) => print(sheetOf(id))).filter((x) => !WORN.has(x));
/** A page with its theme taken back off, only in the exact shape we put it on: so a themed app of ours is still known as ours (plain() in host.ts). */
export function undress(html: string): string {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '';
  if (!/\sdata-theme="[a-z]+"/.test(tag)) return html;
  const sheet = /<style id="theme">([^<]*)<\/style>\n(?=<\/head>)/.exec(html);
  if (!sheet || !WORN.has(print(sheet[1]))) return html;
  return html
    .replace(tag, () => setAttr(tag, 'data-theme', null))
    .replace(sheet[0], '')
    .replace(/\b\d+(?:\.\d+)?px\/\*r(\d+(?:\.\d+)?px)\*\//g, '$1');
}

/** The page in a theme. A page that wears one already is given back as it is. */
export function wearTheme(html: string, id: ThemeId): string {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0];
  if (!tag || /\sdata-theme=/i.test(tag) || !/<\/head>/i.test(html)) return html;
  const x = THEMES[id];
  const c = Object.fromEntries(x.pin.split(';').map((p) => p.split(':'))) as Record<string, string>;
  let t = setAttr(tag, 'data-seed', c.accent);
  t = setAttr(t, 'data-mood', x.dark ? 'dark' : 'light');
  t = setAttr(t, 'data-corners', x.corners);
  t = setAttr(setAttr(t, 'data-pin', null), 'data-pin-dark', null);
  t = setAttr(t, x.dark ? 'data-pin-dark' : 'data-pin', x.pin);
  t = setAttr(t, 'data-theme', id);
  let out = html.replace(tag, () => t);
  out = out.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_m, a: string, s: string, z: string) => a + reround(s, x.round) + z);
  out = out.replace(/<\/head>/i, (m) => `<style id="theme">${sheetOf(id)}</style>\n${m}`);
  // The opening note's colours (the library's banner and the bar above the app read them) and the phone's own top bar.
  out = out.replace(/(\n\s*PALETTE\s*:\s*)[^\n]*/i, (_m, pre: string) => pre + [c.bg, c.accent, c.surface, c.ink, c['accent-soft'] || c.accent].join(', '));
  return out.replace(/(<meta\s+name="theme-color"\s+content=")[^"]*(")/i, (_m, a: string, b: string) => a + c.bg + b);
}
