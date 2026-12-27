// The design kit (14 December 2026): hand-made parts and moves that a written app can be built from, kept by the phone
// rather than written out by the AI every time. A page built on the kit says which version it was made with
// (<html data-kit="1">) and keeps <!--KIT--> in its head; the phone puts that version of the kit there when the page is
// shown (frameDoc, peekDoc), sent to Julian's private page (keep) or reported. Every version stays here for good, so an
// app made with one keeps looking the way it did when a newer one comes.
import css1 from '../../kit/v1/kit.css?raw';
import js1 from '../../kit/v1/kit.js?raw';
import depthCss from '../../kit/v1/depth.css?raw';
import depthJs from '../../kit/v1/depth.js?raw';
import bodyJs from '../../kit/v1/body.js?raw';
import gameJs from '../../kit/v1/game.js?raw';
import matterJs from '../../kit/v1/vendor/matter-0.20.0.min.js?raw';
import confettiLib from '../../kit/v1/vendor/confetti-1.9.4.js?raw';
import confettiJs from '../../kit/v1/confetti.js?raw';
import { depthOn, kit3dBase } from './depth';
import { withThings } from './things';

const KITS: Record<string, { css: string; js: string }> = {
  '1': { css: css1, js: js1 },
};

/** A page on the kit that the AI wrote (marked data-ai by the phone), as against a hand-made one. */
export function aiKitOf(html: string): boolean {
  if (!kitOf(html)) return false;
  const tag = /<html\b[^>]*>/i.exec(String(html || '').slice(0, 4000))?.[0] || '';
  return /\sdata-ai\s*=\s*"1"/i.test(tag);
}

/** A page whose playing is built on the game kit (kit/v1/game.js): it says so, or it calls it. The AI writes the playing after the page's own tag
 *  is written (supabase/functions/make/play.ts), so nobody has to remember to say so. */
export const gameOf = (html: string): boolean => /<html\b[^>]*\sdata-game\b/i.test(String(html || '').slice(0, 4000)) || /\bUI\.game\s*\(/.test(html);

/** The kit version a page was made with ('' when it was not made with the kit). */
export function kitOf(html: string): string {
  const tag = /<html\b[^>]*>/i.exec(String(html || '').slice(0, 4000))?.[0] || '';
  return /\sdata-kit\s*=\s*"(\d+)"/i.exec(tag)?.[1] || '';
}

/**
 * The page with its kit written in where it says <!--KIT-->. A page without the mark, or of a version not known here, is
 * left as it is. Without scripts (a picture of a page still being written), only the kit's look goes in.
 */
export function withKit(html: string, scripts = true, depth = depthOn(html)): string {
  const k = KITS[kitOf(html)];
  if (!k || !html.includes('<!--KIT-->')) return html;
  // UI.top() is the id of the screen showing, as plain text. An app that asks for UI.top().id gets nothing, for ever, and a game that waits for its own screen
  // that way never starts (the cat that knocks things off shelves, 27 December 2026). What it means is plain, so it is read as it was meant.
  html = html.replace(/\bUI\.top\(\)\.id\b/g, 'UI.top()').replace(/\(\s*UI\.top\(\)\s*\|\|\s*\{\s*\}\s*\)\.id\b/g, 'UI.top()');
  html = withThings(html); // the objects an app names (26 December 2026)
  // Depth (a test switch, 20 December 2026): its layer goes in after the kit, and the page is told where the pictures are.
  const extra = depth ? `\n<style data-kit-depth>\n${depthCss}\n</style>` + (scripts ? `\n<script data-kit-depth>\n${depthJs}\n</script>` : '') : '';
  if (depth) html = html.replace(/<html\b[^>]*>/i, (tag) => setAttr(setAttr(tag, 'data-depth', '1'), 'data-kit3d', kit3dBase()));
  // A finished design shows a 3D picture where a thing has no photo (25 December 2026), so it is told where they are, without the rest of depth.
  // And every ready-made app that shows an object (UI.obj3 or UI.asset in kit.js: Microsoft's drawings in place of the ones the AI drew, 25 December 2026).
  else if (/<html\b[^>]*\sdata-design\b/i.test(html.slice(0, 4000)) || /\bUI\.(?:obj3|asset)\s*\(/.test(html)) html = html.replace(/<html\b[^>]*>/i, (tag) => setAttr(tag, 'data-kit3d', kit3dBase()));
  // The game kit, for a page that says it is a game (24 December 2026: until then only our own basketball page had it, from kit/build.py).
  const isGame = scripts && gameOf(html);
  if (isGame) html = html.replace(/<html\b[^>]*>/i, (tag) => setAttr(tag, 'data-game', '1'));
  const game = isGame ? `\n<script data-kit-game>\n${matterJs}\n${gameJs}\n</script>` : '';
  // The body map's shapes, 41,000 letters of them, for a page that lights up muscles.
  const body = scripts && /\bUI\.body\b/.test(html) ? `\n<script data-kit-body>\n${bodyJs}\n</script>` : '';
  // Confetti (canvas-confetti, ISC, 26 December 2026), for a page that throws it.
  const party = scripts && /\bUI\.confetti\b/.test(html) ? `\n<script data-kit-confetti>\n${confettiLib}\n${confettiJs}\n</script>` : '';
  // A function, so nothing in the kit is read as a replacement pattern ($& and the like).
  return html.replace('<!--KIT-->', () => `<style data-kit>\n${k.css}\n</style>` + (scripts ? `\n<script data-kit>\n${k.js}\n</script>` : '') + extra + game + body + party);
}

const attr = (tag: string, name: string): string => {
  const m = new RegExp('\\s' + name + '\\s*=\\s*"([^"]*)"', 'i').exec(tag);
  return m ? m[1] : '';
};
/** Sets (or, with null, removes) one attribute on an opening tag. */
export function setAttr(tag: string, name: string, value: string | null): string {
  const re = new RegExp('\\s' + name + '\\s*=\\s*"[^"]*"', 'i');
  const v = value === null ? '' : ` ${name}="${value.replace(/"/g, '&quot;')}"`;
  if (re.test(tag)) return tag.replace(re, () => v);
  return value === null ? tag : tag.replace(/\s*\/?>$/, (end) => v + end);
}
export const htmlAttr = (html: string, name: string): string => attr(/<html\b[^>]*>/i.exec(html)?.[0] || '', name);

/**
 * A colour the person picked, on a page built on the kit: it becomes the colour every other colour of the app is worked
 * out from (its seed), so the soft tint and the text on buttons follow it too. A pinned accent gives way to it.
 */
export function kitAccent(html: string, accent: string | null): string {
  if (!accent || !/^#[0-9a-f]{6}$/i.test(accent)) return html;
  return html.replace(/<html\b[^>]*>/i, (tag) => {
    let t = setAttr(tag, 'data-seed', accent.toLowerCase());
    for (const name of ['data-pin', 'data-pin-dark']) {
      const pin = attr(tag, name);
      if (pin)
        t = setAttr(
          t,
          name,
          pin
            .split(';')
            .filter((kv) => kv.trim() && !/^\s*accent(-soft|-ink)?\s*:/i.test(kv))
            .join(';') || null,
        );
    }
    return t;
  });
}
