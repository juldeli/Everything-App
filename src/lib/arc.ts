// Words that were tapped fly into the box in an arc and are part of the sentence when they land (the second of ten moves Julian sent, 1 January 2027,
// https://www.instagram.com/reel/Dhga_iNRW4_/). Across and up are two plain moves with a curve each, and together they bend; the browser's own, so the phone's
// graphics chip moves them.
import { moves } from './router';

const LONG = 300;
const LANDS = 210; // the box has them from here on, as the ones that flew go out over them
let flying = false;

/** Where the next word goes in a box: behind what it holds already, in the window's points. */
function endOf(box: HTMLTextAreaElement): { x: number; y: number } {
  const s = getComputedStyle(box);
  const r = box.getBoundingClientRect();
  const m = document.createElement('div');
  for (const k of ['font', 'letterSpacing', 'padding', 'boxSizing', 'lineHeight'] as const) m.style[k] = s[k];
  m.style.cssText += `;position:fixed;visibility:hidden;left:${r.left}px;top:${r.top}px;width:${r.width}px;white-space:pre-wrap;overflow-wrap:break-word`;
  m.textContent = box.value ? box.value + ' ' : '';
  const end = m.appendChild(document.createElement('span'));
  end.textContent = '\u200b';
  document.body.appendChild(m);
  const e = end.getBoundingClientRect();
  m.remove();
  return { x: e.left, y: Math.min(e.top - box.scrollTop, r.bottom - e.height - 4) };
}

/** `then` puts the words in. A second tap while some are in the air does nothing: it would leave the first out. */
export function flyInto(from: Element | null, box: HTMLTextAreaElement | null, then: () => void): void {
  if (flying) return;
  if (!from || !box || !moves() || matchMedia('(prefers-reduced-motion: reduce)').matches) return then();
  const a = from.getBoundingClientRect();
  const b = endOf(box);
  const out = document.createElement('span');
  out.className = 'arc';
  out.setAttribute('aria-hidden', 'true');
  out.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;color:${getComputedStyle(from).color}`;
  const words = out.appendChild(document.createElement('b'));
  words.textContent = from.textContent;
  (document.querySelector('.app') || document.body).appendChild(out);
  const size = parseFloat(getComputedStyle(box).fontSize) / parseFloat(getComputedStyle(from).fontSize) || 1;
  flying = true;
  out.animate([{ transform: 'none' }, { transform: `translateX(${b.x - a.left}px)` }], { duration: LONG, easing: 'cubic-bezier(.45, .05, .55, .95)', fill: 'forwards' });
  words.animate([{ transform: 'none' }, { transform: `translateY(${b.y - a.top}px) scale(${size})` }], { duration: LONG, easing: 'cubic-bezier(.3, .75, .5, 1)', fill: 'forwards' });
  words.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LONG - LANDS, delay: LANDS, fill: 'forwards' });
  window.setTimeout(() => ((flying = false), then()), LANDS);
  window.setTimeout(() => out.remove(), LONG + 30);
}
