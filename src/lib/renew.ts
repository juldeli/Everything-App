// A fix to one of our own apps reaches whoever has it already (22 December 2026, item 44 of the project's "Next round").
//
// A library keeps the page each app was made from, so until now a wrong sum in one of ours, or a line that had to go, stayed on that phone
// for good. What somebody saved is kept apart from the page, and the newest page always reads it (tests/health.py opens all 32 with what
// older ones saved). So when Everything has been updated, the pages of ours are changed for the newest ones, once.
//
// Only a page no AI has written a word of (ours() in lib/host.ts): in the iPhone app that is every ready-made one. What our own screens put
// into a page goes along with it: the name, the look they picked and the parts they switched off. (Not its ideas to tap: the newest page
// has its own, and in the iPhone app none are offered for our own apps.)
//
// The iPhone app only. On the web link testers keep the apps they have until Julian says.
import { oursOf, printOf } from './host';
import { htmlAttr, setAttr } from './kit';
import { closeOf, pageOf } from './make';
import { loadModel } from './models';
import { parseHash } from './router';
import { read, write } from './store';
import { getTools } from './tools';
import { isTheme, wearTheme } from './themes';
import { VERSION } from '../config';

const TAG = /<html\b[^>]*>/i;
/** A look somebody picked is pinned by these colours and no others (themeModel in lib/models.ts). A page's own has more of them, or none,
 *  and is taken from the newest page, because its colours may be what was put right. */
const PICKED = /^bg:#[0-9a-f]{6};surface:#[0-9a-f]{6};surface2:#[0-9a-f]{6};ink:#[0-9a-f]{3,8}(;yellow:#[0-9a-f]{6};on-yellow:#[0-9a-f]{6})?$/i;

/** The newest page of one of our apps with what is theirs in the old one put into it, or '' when that would not be one of ours any more. */
export function carry(was: string, now: string): string {
  const theme = htmlAttr(was, 'data-theme');
  const themed = isTheme(theme); // its letters and corners are put on the newest page too
  const page = themed ? wearTheme(now, theme) : now;
  const tag = TAG.exec(page)?.[0] || '';
  const pin = htmlAttr(was, 'data-mood') === 'dark' ? 'data-pin-dark' : 'data-pin';
  const picked = themed || PICKED.test(htmlAttr(was, pin));
  const take = (doc: string, line: RegExp): string => {
    const old = line.exec(was);
    return old ? doc.replace(line, () => old[0]) : doc;
  };
  const look = picked ? ['data-seed', 'data-mood', 'data-corners', pin] : [];
  const mine = ['data-off', ...look].reduce((t, k) => (htmlAttr(was, k) ? setAttr(t, k, htmlAttr(was, k)) : t), tag);
  let out = page.replace(tag, () => mine);
  out = take(take(out, /<title>[^<]*<\/title>/i), /<!--\s*NAME\s*:[^\n]*/i);
  if (picked) out = take(take(out, /\n[ \t]*PALETTE[ \t]*:[^\n]*/i), /<meta\s+name="theme-color"\s+content="#[0-9a-f]{3,8}"/i);
  return printOf(out) === printOf(now) ? out : '';
}

const DONE = 'renewed'; // the version whose pages they all have
export async function renewOurs(): Promise<void> {
  if (read<string>(DONE, '') === VERSION) return;
  let all = true;
  // Its page, and the one kept for Undo: left as it was, "Undo the last change" put the page of the version before back, with everything in
  // it that had to go, and there it stayed until the next update (22 December 2026).
  for (const t of getTools())
    for (const key of ['app:' + t.id, 'app-prev:' + t.id]) {
      const was = read<string>(key, '');
      const id = was && oursOf(was);
      if (!id) continue;
      const page = await loadModel(id);
      const now = page && carry(was, closeOf(pageOf(page)));
      if (now === was) continue;
      const on = parseHash(location.hash).parts;
      // One that is open now is left as it is under their fingers, and so is one that was changed while its new page was fetched.
      if (!now || on.join('/') === 't/' + t.id || read<string>(key, '') !== was) all = false;
      else write(key, now);
    }
  if (all) write(DONE, VERSION);
}
