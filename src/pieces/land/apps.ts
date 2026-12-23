// The apps on the landing screen (23 December 2026: Julian picked shards, so all twelve are here): three that help, then one surprise, and
// round again. Each is one of our apps, photographed while it is used (tools/land/shoot.py), with the line that says what it fixes for the
// person and the colour that flows across as it comes. What each one is, and whose hand it is by: docs/notes/our-screens.md.
import { CUTS, type Cut, type Cuts } from '../../lib/land-cuts';

/** The pictures are of a page this many points wide, and this many tall. */
export const PAGE_W = 350;
export const PAGE_H = 580;

export type LandApp = Cuts & {
  key: string;
  /** What it fixes, in plain words. Never the app's name. */
  line: string;
  /** Its colour. */
  col: string;
  /** When each next picture of it comes, in thousandths of a second from the moment it is open. */
  beats: number[];
};

const app = (key: string, line: string, col: string, ...beats: number[]): LandApp => ({ key, line, col, beats, ...CUTS[key] });
export const APPS: readonly LandApp[] = [
  app('workouts', 'Know what you lifted last time', '#1c6fe3', 480, 1180),
  app('flashcards', 'Get ready for your Spanish test', '#ffae00', 560, 1200),
  app('split', 'See who owes what', '#0a8a62', 820),
  app('cat', 'A cat that naps while you work', '#f0a050', 560, 1400),
  app('meals', 'Stop asking what’s for dinner', '#2f9a4c', 700),
  app('chores', 'Settle whose turn it is', '#7a4df0', 620),
  app('countdown', 'See what’s due before it’s late', '#ff3b6b', 560, 1400),
  app('heap', 'A game nobody else has', '#4a35a8', 620, 1300),
  app('plants', 'Keep your plants alive', '#1f7a4d', 700),
  app('budget', 'See where your money went', '#3d4fd6', 700),
  app('habits', 'Keep the streak going', '#f0662b', 640),
  app('tiers', 'Rank every film you’ve seen', '#ff5a5f', 720),
];

export const pic = (a: LandApp, n: number | string): string => `${import.meta.env.BASE_URL}land/${a.key}-${n}.webp`;

// The pictures, kept once fetched: the change draws from them, and never starts before both of its two are here.
const kept = new Map<string, HTMLImageElement>();
function load(src: string): Promise<unknown> {
  let im = kept.get(src);
  if (!im) {
    im = new Image();
    im.src = src;
    kept.set(src, im);
  }
  return im.decode().catch((e) => {
    kept.delete(src); // no signal: asked for again next time
    throw e;
  });
}
/** Every picture of an app, here and ready to be drawn. */
export const loadApp = (a: LandApp): Promise<unknown> => Promise.all([...a.pics.map((_, i) => load(pic(a, i))), ...(a.art || []).map((_, i) => load(pic(a, `art${i}`)))]);

export type { Cut };
