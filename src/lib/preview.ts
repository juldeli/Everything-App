// Ways to show an app on its card, for Julian to pick from (20 Dec 2026, his words: "the previews need to look clean…
// in that shopping list screenshot you can't make out a single thing"). Only behind the test switch ?prev=a|b|c|d;
// without it every card keeps today's phone with the whole app inside.
//
//   a  zoomed in: the phone, bigger, showing only the top of the app
//   b  simplified screen: the phone, with a drawn stripped version of the app (three to five big shapes, one or two words)
//   c  one hero object: no phone, one big thing from the app on the card's colour
//   d  glance: no phone, the one number that matters, big, the way an iPhone widget shows it
//
// The drawings for b, c and d are made for five apps (shopping, calories, water, a game and an AI-made app) so the
// options can be compared on real cards; any other app falls back to its letter mark in b and c, and to its name in d.
import { conceptOf } from './make';

export type Prev = '' | 'a' | 'b' | 'c' | 'd';
export function prevVariant(): Prev {
  if (typeof location === 'undefined') return '';
  try {
    const v = new URLSearchParams(location.search).get('prev');
    if (v === 'a' || v === 'b' || v === 'c' || v === 'd') sessionStorage.setItem('prev-v', v);
    if (v === '0') sessionStorage.removeItem('prev-v');
    const s = sessionStorage.getItem('prev-v');
    return s === 'a' || s === 'b' || s === 'c' || s === 'd' ? s : '';
  } catch {
    return '';
  }
}

/** Which kind of app a page is: a ready-made app's own name (from its store key), else a few words of its name. */
export function glanceKey(html: string, name: string): string {
  const k = /KEY\s*=\s*'([a-z]+):v\d/.exec(html)?.[1];
  if (k) return k === 'cards' ? 'flashcards' : k;
  const n = (conceptOf(html.slice(0, 1500)).name || name).toLowerCase();
  if (/christmas|xmas|gift/.test(n)) return 'xmas';
  if (/rim|hoop|dunk|basket|flap/.test(n)) return 'game';
  return '';
}
/** The first-screen example keys that are ready-made apps ("kit-water" is the water app). */
export const exampleGlanceKey = (key: string): string => (key === 'game-hoop' ? 'game' : key.startsWith('kit-') ? key.slice(4) : key);

export type Glance = { art: string; big: string; label: string };

// Drawings on a 120 by 120 square, in each app's own colours. One or two words at most, nothing small.
export const GLANCE: Record<string, Glance> = {
  shopping: {
    big: '12',
    label: 'to get',
    art: `<svg viewBox="0 0 120 120"><rect x="10" y="18" width="46" height="40" rx="10" fill="#34a853"/><rect x="64" y="18" width="46" height="40" rx="10" fill="#34a853"/><rect x="10" y="64" width="46" height="40" rx="10" fill="#3b7ddd"/><rect x="64" y="64" width="46" height="40" rx="10" fill="#e5484d" opacity=".35"/><path d="M24 38l6 6 12-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="87" cy="38" r="8" fill="#fff"/><rect x="25" y="78" width="16" height="14" rx="3" fill="#fff"/><path d="M80 80l14 14M94 80L80 94" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/></svg>`,
  },
  calories: {
    big: '1,360',
    label: 'left today',
    art: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="12"/><circle cx="60" cy="60" r="44" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round" stroke-dasharray="190 277" transform="rotate(-90 60 60)"/><path d="M60 40c8 9 12 15 12 22a12 12 0 0 1-24 0c0-5 3-9 6-12 0 5 3 7 6 7 0-6-3-11 0-17z" fill="#ff7a1a"/></svg>`,
  },
  water: {
    big: '580',
    label: 'ml of 2,000',
    art: `<svg viewBox="0 0 120 120"><path d="M32 16h56l-8 92H40z" fill="#fff" stroke="#2a9fd6" stroke-width="4" stroke-linejoin="round"/><path d="M38 62c8-5 14 5 22 0s14-5 22 0l-4 42H42z" fill="#5ec4ef"/><circle cx="54" cy="80" r="3" fill="#fff" opacity=".7"/><circle cx="66" cy="90" r="2" fill="#fff" opacity=".7"/></svg>`,
  },
  game: {
    big: '27',
    label: 'best score',
    art: `<svg viewBox="0 0 120 120"><rect x="70" y="22" width="34" height="24" rx="3" fill="#f4ecd8"/><rect x="80" y="30" width="14" height="10" fill="none" stroke="#ff7a1a" stroke-width="2.5"/><ellipse cx="87" cy="50" rx="13" ry="4" fill="none" stroke="#ff7a1a" stroke-width="4"/><path d="M76 52l4 16h14l4-16" fill="none" stroke="#f4ecd8" stroke-width="2" opacity=".7"/><circle cx="36" cy="78" r="18" fill="#ff7a1a"/><path d="M18 78h36M36 60v36M23 65c8 6 8 20 0 26M49 65c-8 6-8 20 0 26" fill="none" stroke="#7a2e00" stroke-width="2.2"/><path d="M50 66c10-10 18-14 26-14" fill="none" stroke="#f4ecd8" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/></svg>`,
  },
  xmas: {
    big: '5',
    label: 'days to go',
    art: `<svg viewBox="0 0 120 120"><rect x="24" y="48" width="72" height="56" rx="6" fill="#9bd1a4"/><rect x="18" y="36" width="84" height="18" rx="5" fill="#b8e0bf"/><rect x="54" y="36" width="12" height="68" fill="#f4c56a"/><path d="M60 36c-8-14-26-14-22-2 2 6 14 4 22 2zM60 36c8-14 26-14 22-2-2 6-14 4-22 2z" fill="#f4c56a"/></svg>`,
  },
};
