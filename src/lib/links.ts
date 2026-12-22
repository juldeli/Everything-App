// A web address for each mini app (22 December 2026, row 3.6 of tests/launch.md). Apple's rule 4.7.4 asks for a list of the mini apps with
// a universal link to each. What a link must never do is bring an app in: it opens only what is already on the phone it is tapped
// on, and no server is asked anything.
//
//   …/#/m/water      one of our 32, which are on every phone: opened as the shelf opens it (screens/Ready.tsx)
//   …/#/m/sample-1   one of three that the AI wrote, which come in the build, the same for everyone (kit/samples)
//   …/#/m/k3f9…      one made on a phone: it opens there, and anywhere else the page that says it is private (screens/Private.tsx).
//                    What stands in the link is a random name kept beside the app and used for nothing else, so it says nothing
//                    about the phone or the app
//
// What it names comes after the #, which a browser never sends, so not even the place that holds our page is told. Nor is it counted
// (openLink in router.ts, App.tsx).
//
// OFF (APP_LINKS in config.ts), and then none of this is in either build. BEFORE THAT MAY SAY TRUE:
//   1. a paid Apple account, and its team number in ios/links/apple-app-site-association
//   2. that file at https://juldeli.github.io/.well-known/apple-app-site-association (public, so Julian says when)
//   3. ios/App/App/App.entitlements named in the Xcode project (CODE_SIGN_ENTITLEMENTS), which a free account cannot sign
//   4. python3 tests/links.py, then links tapped on a real iPhone: with Everything open, shut, and not there
import sample1 from '../../kit/samples/sample-1.html?raw';
import sample2 from '../../kit/samples/sample-2.html?raw';
import sample3 from '../../kit/samples/sample-3.html?raw';
import { NATIVE, SITE } from '../config';
import { pageHash } from '../../supabase/functions/_shared/blocked';
import { checkTool, type Tool } from '../recipe/types';
import { toast } from '../ui/kit';
import { oursOf } from './host';
import { appHtml, closeOf, conceptOf, holdWish, nearestHue, pageOf, saveAppAccent, saveAppBrought, saveAppFont, saveAppHtml, saveAppSetup } from './make';
import { MODEL_CARD, type ModelId, isModel, loadModel } from './models';
import { onLink } from './native';
import { modelIsOff } from './off';
import { needsPlan } from './plan';
import { go, openLink } from './router';
import { read, write } from './store';
import { getTools, saveTool } from './tools';
import { modelIdOf } from './tour';
import { getSettings } from './track';
import { uid } from './util';

/* ---------- the three examples ---------- */

export type Sample = { id: string; name: string; line: string; acc: string; ask: string; page: string };
/** Pages the AI wrote (14 December 2026, for wishes of our own), put right since by the checks every AI-made app meets before it opens. Never
 *  one about health, and nobody else's name in any: each name was looked up on the App Store first, and it fits the bar over an app on the
 *  smallest iPhone. The name, line and colour are those of its page, as for our own (tests/links.py fails if one drifts), and `ask` is the
 *  wish kept with it, for when they ask for a change. (Not fetched when asked for, as ours are: a file that is fetched later goes into a
 *  build even when the switch that guards it is off. 75 KB in all, about 20 packed.) */
export const SAMPLES: readonly Sample[] = [
  { id: 'sample-1', name: 'Study Pond', line: 'Study while an axolotl swims', acc: '#ff9eb0', ask: 'a focus timer with an axolotl that is happier the longer I study, on one screen', page: sample1 },
  { id: 'sample-2', name: 'Snail Races', line: 'Time your snails, heat by heat', acc: '#e0653a', ask: 'a race book for my snails, drawn in crayon', page: sample2 },
  { id: 'sample-3', name: 'Ride Diary', line: 'Every coaster, drop by drop', acc: '#ffb703', ask: 'a log of every roller coaster I ride, in pixel art', page: sample3 },
];

/* ---------- the link of an app ---------- */

// Kept beside an app: the random name in its link, or which of the three examples it is with a print of its page. One that has been
// changed since is their own, and gets a name of its own.
const KEY = (toolId: string): string => 'app-link:' + toolId;
const printOf = (page: string): string => pageHash(page).slice(0, 16);
/** What its link names, if it has been given one. */
const namedOf = (toolId: string): string => read<string>(KEY(toolId), '').split(' ')[0];

/** Twenty letters and figures, by chance alone: nobody can guess one, and it says nothing, not even when it was made. */
function byChance(): string {
  const set = 'abcdefghijkmnpqrstuvwxyz23456789'; // 32 of them: not l, o, 0 or 1, which people misread
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) => set[n % set.length]).join('');
}

/** The web address of an app on this phone, and whether it opens anywhere but here. */
export function linkOf(tool: Tool): { url: string; everywhere: boolean } {
  const html = appHtml(tool.id);
  const [name, print] = read<string>(KEY(tool.id), '').split(' ');
  const same = oursOf(html) || (print && print === printOf(html) ? name : '');
  if (same) return { url: SITE + '#/m/' + same, everywhere: true };
  const own = name && !print ? name : byChance();
  if (own !== name) write(KEY(tool.id), own);
  return { url: SITE + '#/m/' + own, everywhere: false };
}

/** What a link that the phone hands us names ('' when it names nothing), or null when it is not the link of a mini app. */
export function namedIn(url: string): string | null {
  try {
    const u = new URL(url);
    const m = /^#\/m(?:\/([^?]*).*)?$/.exec(u.hash);
    return m && u.origin + u.pathname === SITE ? m[1] || '' : null;
  } catch {
    return null; // not an address at all
  }
}

/** Puts words on the clipboard, on a tap: the older way where the newer one is refused or not there. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement('textarea');
    box.value = text;
    box.readOnly = true;
    box.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.append(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok;
  }
}

/* ---------- opening one ---------- */

// Who is not offered some of our own apps. The shelf's own two lists (screens/Ready.tsx): tests/links.py fails if they differ.
const NOT_UNDER_13: readonly ModelId[] = ['calories', 'weight', 'fasting', 'quit', 'pregnancy', 'brief'];
const NOT_UNDER_18: readonly ModelId[] = ['calories', 'weight', 'fasting'];
const notOffered = (id: ModelId): boolean => {
  const { age } = getSettings();
  return modelIsOff(id) || (age === 'u13' ? NOT_UNDER_13 : age === 'teen' ? NOT_UNDER_18 : []).includes(id);
};

/** The app on this phone that a link names: the newest, if there are two. */
const hereOf = (name: string): string =>
  getTools()
    .filter((t) => namedOf(t.id) === name || (isModel(name) && t.def === 'app' && modelIdOf(appHtml(t.id)) === name))
    .pop()?.id || '';

/** Adds one that came in the build, saved exactly as the shelf saves one of ours (make in screens/Ready.tsx). '' if it cannot be. */
function add(page: string, name: string, ask: string): string {
  const html = closeOf(pageOf(page));
  const id = uid();
  const tool = checkTool({
    v: 1,
    id,
    def: 'app',
    name,
    look: { hue: nearestHue(conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: Math.floor(Math.random() * 8) },
    made: Date.now(),
    a: {},
    o: { given: name }, // the name is ours, not one they typed
    cfg: { kind: 'app', wish: ask },
  });
  if (!page || !tool.ok) return '';
  saveAppHtml(id, html);
  saveAppSetup(id, {});
  saveAppBrought(id, []);
  saveAppFont(id, '');
  saveAppAccent(id, '');
  saveTool(tool.tool);
  return id;
}

/**
 * Opens what a link names, or says that it is private. `replace`: the screen they are on is only the way in (screens/Private.tsx), so
 * Back does not lead to it again. In the iPhone app a link waits for the age question, like everything else.
 */
export async function follow(link: string, replace = false): Promise<void> {
  if (NATIVE && !getSettings().age) return openLink(link);
  const name = link.toLowerCase();
  const here = name && hereOf(name);
  if (here) return go('t/' + here, undefined, replace);
  const sample = SAMPLES.find((s) => s.id === name);
  const model = isModel(name) ? name : null;
  if (!sample && !model) return openLink('', replace);
  if (model && notOffered(model)) {
    go('ready', undefined, replace);
    return toast('That one is not in Ready now on this phone');
  }
  const app = sample || MODEL_CARD[model as ModelId];
  if (needsPlan()) {
    holdWish(app.ask);
    return go('pay', { w: 'more' }, replace);
  }
  const page = sample ? sample.page : await loadModel(model as ModelId);
  // The same link tapped twice makes one app, not two.
  const made = hereOf(name) || add(page, app.name, app.ask);
  if (!made) {
    go('ready', undefined, replace);
    return toast('That one did not load. Check your signal and open the link again');
  }
  if (sample) write(KEY(made), `${sample.id} ${printOf(appHtml(made))}`);
  go('t/' + made, { fresh: '1' }, replace);
}

/** In the iPhone app: from now on, a link tapped anywhere on the phone opens its app. */
export const hearLinks = (): void =>
  void onLink((url) => {
    const name = namedIn(url);
    if (name !== null) void follow(name);
  });
