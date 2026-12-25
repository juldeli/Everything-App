// One choice as a picture with a name of one to three words (23 December 2026): the tiles of the questions (AskPics.tsx) and of Customise
// (Customise.tsx). What it means in full is still there for VoiceOver, which reads the sentence that is no longer shown.
import { type ReactNode } from 'react';
import { LINK, NATIVE } from '../config';
import { cx } from '../lib/util';
import { drawnWith, iconFill, iconPath, isIcon, isLined } from '../ui/icons';
import { I } from '../ui/kit';
import { partShort } from './part-names';

// Every choice is drawn the way the apps themselves draw their icons: one line, round ends, a soft fill, in the app's own colour (23
// December 2026: glossy 3D objects beside those thin lines looked like two different apps on one screen). Never a second style beside it.
const OPEN = new Set(['trend', 'list', 'check', 'repeat', 'shuffle', 'link', 'sliders', 'plus', 'dumbbell', 'upload', 'download', 'food', 'target']); // nothing in them to fill
/** The drawing as text, for the picture of an app that is not there yet. */
export const glyphText = (word: string): string => {
  const n = isIcon(word) ? word : 'sparkle';
  if (isLined(n)) return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPath(n)}"/></svg>`;
  return `<svg viewBox="0 0 256 256" fill="currentColor">${OPEN.has(n) ? '' : `<path d="${iconFill(n)}" fill-opacity=".18"/>`}<path d="${iconPath(n)}"/></svg>`;
};
export function Glyph({ word }: { word: string }) {
  const n = isIcon(word) ? word : 'sparkle';
  return (
    <svg className="aq-glyph" {...drawnWith(n)} aria-hidden="true">
      {!OPEN.has(n) && !isLined(n) && <path d={iconFill(n)} fillOpacity={0.18} />}
      <path d={iconPath(n)} />
    </svg>
  );
}

// The same choices as pictures, for Julian to compare (?qs=1&pics=1, 23 December 2026; a judge on the lines: "near-empty grey boxes"). From the free
// set the apps with depth use (public/kit3d, Microsoft Fluent Emoji 3D, MIT). All of a screen's choices, or none: never two styles on one.
const THING: Record<string, string> = {
  chart: 'bar-chart', trend: 'chart-up', target: 'target', calendar: 'calendar', clock: 'alarm-clock', timer: 'stopwatch', sun: 'sun', moon: 'moon', list: 'clipboard', check: 'tick', book: 'open-book',
  cards: 'card', pencil: 'pencil', bulb: 'light-bulb', speaker: 'headphones', camera: 'camera', image: 'camera', flame: 'fire', trophy: 'trophy', star: 'glowing-star', heart: 'heart', bell: 'bell',
  coin: 'coin', wallet: 'money-bag', home: 'house', pin: 'pin', leaf: 'herb', drop: 'droplet', cup: 'coffee', food: 'meal', dumbbell: 'trainer', bed: 'bed', music: 'music', game: 'game', lock: 'lock',
  note: 'memo', sparkle: 'wand', smile: 'party', shuffle: 'dice', pill: 'pill', repeat: 'hourglass', bolt: 'rocket', person: 'teddy', people: 'teddy', gift: 'gift',
};
const PICS = !NATIVE && LINK?.kept('pics', 'pics', ['1'], '0') === '1';
/** The picture for each word, when every one of them has its own; else none. */
export function thingsFor(words: string[]): string[] | null {
  if (!PICS) return null;
  const all = words.map((w) => THING[w] || '');
  return all.every(Boolean) && new Set(all).size === all.length ? all : null;
}
const Thing = ({ name }: { name: string }) => <img className="aq-thing" src={`${import.meta.env.BASE_URL}kit3d/${name}.webp`} alt="" draggable={false} />;

// A name of one to three words from what the AI calls it now (up to four words, and "a", "the" or "my" in front of many). The whole of it
// is still what goes into the app, and what VoiceOver reads. When the AI writes names of three words itself (reports/lookask.md, the patch
// for the server) nothing here has anything to do.
const FRONT = /^(a|an|the|my|your|some|just|it|i['\u2019]?m|i)\s+(?=\S)/i;
const ASKS = /^(who|what|when|where|which|how|if|whether)$/i; // "I forget who" is not "Forget", and "Note who ran the stall today" is not "Note" (24 December 2026)
const LOOSE = /^(a|an|the|of|to|for|in|on|by|and|or|with|that|which|at|so|when|from|my|your|is|are|i|as|than|per|if|how|what|who|still|each|every|more|just)$/i;
export function shortName(label: string): string {
  let w = label.replace(/[.!?]+$/, '').trim();
  while (FRONT.test(w) && w.split(/\s+/).length > 1) w = w.replace(FRONT, '');
  let words = w.split(/\s+/);
  if (words.length > 3) {
    const at = words.findIndex((x, i) => i > 0 && i <= 3 && LOOSE.test(x.replace(/,$/, '')));
    words = words.slice(0, at === 1 && ASKS.test(words[1]) ? 3 : at > 0 ? at : 3);
  }
  while (words.length > 1 && LOOSE.test(words[words.length - 1]) && !(words.length === 2 && ASKS.test(words[1]))) words.pop();
  const out = words.join(' ').replace(/[,;:]$/, '');
  return out ? out[0].toUpperCase() + out.slice(1) : label;
}
/** The names of all the choices of one question: two that would come out the same stay as they were. */
export function shortNames(labels: string[]): string[] {
  const s = labels.map(shortName);
  return s.map((x, i) => (s.some((y, j) => j !== i && y.toLowerCase() === x.toLowerCase()) ? labels[i] : x));
}

/** The name of a part of one of our own apps: the short one written for it, else its own. */
export const partName = (kind: string, part: string, label: string): string => partShort(kind, part) || shortName(label);

/** A tile: the picture, and its name under it. `art` is drawn instead of a picture (a look, a colour, a font). */
export function Tile({ name, says, on, off, more, own, word, thing, art, className, onPick }: { thing?: string; name: string; says: string; on?: boolean; off?: boolean; more?: boolean; own?: boolean; word?: string; art?: ReactNode; className?: string; onPick: (el: HTMLElement) => void }) {
  return (
    <button type="button" className={cx('aq-tile', on && 'is-on', off && 'is-off', more && 'is-more', className)} aria-pressed={!!on} aria-label={says} onClick={(e) => onPick(e.currentTarget)}>
      <span className="aq-pic">
        {art || (thing ? <Thing name={thing} /> : <Glyph word={word || ''} />)}
        {on && (
          <i className="aq-tick" data-tick>
            <I.check />
          </i>
        )}
      </span>
      {name && (
        <span className="aq-name" data-own={own || undefined}>
          {name}
        </span>
      )}
    </button>
  );
}
