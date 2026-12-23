// The deep colour of an app, for the top of the new You (screens/You2.tsx, 23 December 2026): the app's own strongest colour, taken down
// until white can be read on it, with a neighbour on either side, so that a wide field of it is alive and not a flat block. Worked out in
// OKLCH, where a step in lightness looks like the same step whatever the colour.
type Lch = { l: number; c: number; h: number };

export function lch(hex: string): Lch | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const x = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(x.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const [L, M, S] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt);
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  return { l: 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function rgb({ l, c, h }: Lch): number[] {
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  const [L, M, S] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
}
/** As a screen can show it: less strong until it fits. */
function hex(x: Lch): string {
  let { c } = x;
  let v = rgb(x);
  while (c > 0.004 && v.some((n) => n < -0.0005 || n > 1.0005)) v = rgb({ ...x, c: (c -= 0.004) });
  return '#' + v.map((n) => Math.round(255 * Math.min(1, Math.max(0, n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055))).toString(16).padStart(2, '0')).join('');
}

/** What the top of You is drawn with: the field, from its lit corner to its far one, and the card on it, which is lighter and further round the
 *  wheel, so that it stands off the field whatever the app's colour is. */
export type Paint = { field: [string, string, string]; card: [string, string] };
/** With no app, or one with no colour of its own: Everything's own black on graphite. */
export const CALM: Paint = { field: ['#5a5a68', '#363641', '#1c1c22'], card: ['#1a1a1d', '#000000'] };

/** `bg` is the app's page, `rest` its other colours, the strongest first. */
export function paint(bg: string, rest: string[]): Paint {
  const page = lch(bg);
  // An app that is dark itself is deep already: its own night, lifted a little.
  if (page && page.l < 0.35 && page.c > 0.012) {
    const c = Math.max(page.c * 2, 0.11);
    const h = page.h;
    return { field: [hex({ l: 0.47, c: c * 1.15, h: h + 24 }), hex({ l: 0.36, c, h: h + 6 }), hex({ l: 0.25, c: c * 0.8, h: h - 10 })], card: [hex({ l: 0.86, c: 0.08, h: h + 48 }), hex({ l: 0.7, c: 0.14, h: h + 20 })] };
  }
  const own = rest.map(lch).find((x): x is Lch => !!x && x.c > 0.06 && x.l < 0.93);
  if (!own) return CALM;
  // Orange and yellow go brown when they are darkened, so those stay lighter, and lean towards red instead.
  const warm = own.h > 42 && own.h < 118;
  const h = warm ? 42 + (own.h - 42) * 0.24 : own.h;
  const l = warm ? 0.62 : Math.min(0.53, Math.max(0.47, own.l));
  const c = Math.max(0.13, Math.min(0.24, own.c * 1.08));
  // Which neighbour stands at the lit corner and which at the far one: never brown or olive, which is what a dark orange or a dull yellow-green is.
  const [lit, far] = warm ? [16, -18] : h >= 330 || h <= 42 ? [Math.min(30, (52 - h + 360) % 360), -34] : h < 200 ? [24, -5] : [-26, 26];
  return {
    field: [hex({ l: l + 0.11, c: c * 0.95, h: h + lit }), hex({ l, c, h }), hex({ l: l - 0.11, c: c * 0.94, h: h + far })],
    card: [hex({ l: 0.88, c: Math.min(0.15, c), h: h + lit * 2.2 }), hex({ l: 0.74, c: c * 0.9, h: h + lit })],
  };
}
