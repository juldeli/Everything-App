// The design's drawings, not written out a second time by the code step (24 December 2026, settings ai, "drawings": "kept").
//
// The code step writes the whole body again, and copied the design's drawings into it letter for letter: 1,650 to 4,750 letters in each of
// sixteen apps, two cents and some ten seconds of every new app. Now each big one has a number in the page it is given, and it writes the
// number. The drawing is put back here, as the answer passes, so the phone gets the page it always got.
//
// Plain code: no network, no Deno.

/** The fewest letters a drawing has for a number to be worth it. */
const LEAST = 240;
const MOST = 40;

/** Every whole <svg> of the page's body before its script, from its first letter to its last. One inside another belongs to the outer one. */
function drawings(html: string): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  const body = Math.max(0, html.search(/<body[\s>]/i));
  let deep = 0;
  let from = 0;
  for (const m of html.slice(body).matchAll(/<script\b|<!--[\s\S]*?-->|<svg\b[^>]*>|<\/svg\s*>/gi)) {
    const at = body + m.index;
    if (/^<script/i.test(m[0]) && !deep) break; // from the first script on nothing is put back (redraw), so nothing has a number
    if (/^<svg/i.test(m[0])) {
      if (/\/>$/.test(m[0])) continue;
      if (!deep) from = at;
      deep += 1;
    } else if (/^<\/svg/i.test(m[0]) && deep) {
      deep -= 1;
      if (!deep) out.push({ from, to: at + m[0].length });
    }
  }
  return out;
}

export type Kept = { html: string; art: string[] };
/** The page with a number in front of each big drawing, and the drawings by their numbers. null when there is none worth one. */
export function numbered(html: string): Kept | null {
  const big = drawings(html).filter((d) => d.to - d.from >= LEAST).slice(0, MOST);
  if (!big.length) return null;
  let out = '';
  let last = 0;
  big.forEach((d, i) => {
    out += `${html.slice(last, d.from)}<!--ART ${i + 1}-->`;
    last = d.from;
  });
  return { html: out + html.slice(last), art: big.map((d) => html.slice(d.from, d.to)) };
}

/** A number, and the first tag of a drawing right behind it. */
const MARK = /<!--\s*ART\s+(\d+)\s*-->(\s*<svg\b[^>]*>)?/gi;
/** The end of what has come, where a number may still be coming, or the drawing behind it. */
const HALF = /<(?:!(?:-(?:-(?:\s*(?:A(?:R(?:T(?:\s+\d*\s*-?-?)?)?)?)?)?)?)?)?$|<!--\s*ART\s+\d+\s*-->\s*(?:<(?:s(?:v(?:g(?:\s[^>]{0,900})?)?)?)?)?$/i;

export const ART_NOTE = `THE DRAWINGS YOU KEEP
The design's bigger drawings have a number in front of them: <!--ART 1-->, <!--ART 2--> and so on. Where one stays exactly as it is, do not write it again: write only its number there, <!--ART 1-->, and the whole drawing, from <svg to </svg>, is put in its place, with its classes and ids. That goes for the hidden one that holds the symbols too. Only in the markup, never inside the script, and each number once. A drawing you change is written out in full, without its number.`;

/**
 * Puts the drawings back as the page passes. `put` gives what may go on now, holding back a mark that has only half arrived; `end` the rest.
 * A number is taken once and only outside a script; one that nobody gave leaves nothing. `used`: how many were put back.
 */
export function redraw(art: string[]): { put: (piece: string) => string; end: () => string; used: () => number } {
  const done = new Set<number>();
  let held = '';
  let tail = ''; // the last letters that went on, to know "<script" when it comes in two pieces
  let code = false; // from the script on nothing is put back: a drawing inside a quoted line would break it
  const fill = (t: string): string => {
    if (code) return t;
    const at = (tail + t).search(/<script\b/i) - tail.length;
    const inPage = at + tail.length < 0 ? t.length : Math.max(0, at);
    code = at + tail.length >= 0;
    tail = (tail + t).slice(-8);
    const page = t.slice(0, inPage).replace(MARK, (_, n, then = '') => {
      const i = Number(n) - 1;
      if (!art[i] || done.has(i)) return then;
      done.add(i);
      // The number and then the drawing too, copied or changed: what was written out is the one that counts.
      return then.trim() === art[i].slice(0, art[i].indexOf('>') + 1) ? then : art[i] + then;
    });
    return page + t.slice(inPage);
  };
  return {
    put: (piece) => {
      held += piece;
      const from = Math.max(0, held.length - 1200); // no mark and first tag are longer
      const half = code ? -1 : held.slice(from).search(HALF);
      const go = half < 0 ? held : held.slice(0, from + half);
      held = half < 0 ? '' : held.slice(from + half);
      return fill(go);
    },
    end: () => {
      const rest = fill(held);
      held = '';
      return rest;
    },
    used: () => done.size,
  };
}
