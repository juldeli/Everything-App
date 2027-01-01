// The picture of an app with what they saved in it: what stands in for it while its own page starts again (Customise.tsx), and the two that
// are laid over each other before a change is taken back (Versions.tsx).
import { fontById } from '../lib/fonts';
import { forWhom } from '../lib/host';
import { STRIP, appAccent, appBrought, appFontId, appSetup, peekDoc } from '../lib/make';
import { read } from '../lib/store';
import { TELL } from './AppPic';

/** Whatever they have saved in it (or `kv`), in the page `html`. */
export function pictureOf(id: string, html: string, kv: Record<string, unknown> = read<Record<string, unknown>>('d:' + id, {})): string {
  const font = appFontId(id);
  return peekDoc(forWhom(html), kv, appSetup(id), Object.keys(kv).length ? [] : appBrought(id), font ? fontById(font) : null, appAccent(id) || null, {
    head: "<script>document.documentElement.classList.add('in-strip')</" + 'script>' + STRIP + TELL,
  });
}
