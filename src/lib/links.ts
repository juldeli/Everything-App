// A web address for each mini app (22 December 2026, row 3.6 of tests/launch.md). Apple's rule 4.7.4 asks for a list of the mini apps with
// a universal link to each. What a link must never do is bring an app in: it opens only what is already on the phone it is tapped
// on, and no server is asked anything.
//
//   …/t/#/m/water    one of our 32, which are on every phone: opened as the shelf opens it (screens/Ready.tsx)
//   …/t/#/m/k3f9…    one made on a phone: it opens there, and anywhere else the page that says it is private (screens/Private.tsx).
//                    What stands in the link is a random name kept beside the app and used for nothing else, so it says nothing
//                    about the phone or the app
//
// What it names comes after the #, which a browser never sends, so not even the place that holds our page is told. Nor is it counted
// (openLink in router.ts, App.tsx). A link is copied from a held card in the library (HoldMenu in screens/Home.tsx): the library is the list.
//
// WHAT HOLDS IT UP: ios/links holds the two files that stand on our website, everythingapp.app: the page at /t/ for a phone or a computer
// without the app, and /.well-known/apple-app-site-association, which Apple reads (scripts/links-live.mjs asks whether both are up). The
// app's right to that address is ios/App/App/App.entitlements. (The three examples and the list page went before any of it was switched on:
// one more list, behind You, which Julian had turned down on 23 December.)
import { LINK_HOME, NATIVE } from '../config';
import { checkTool, type Tool } from '../recipe/types';
import { NOT_UNDER_13, NOT_UNDER_18 } from '../screens/Ready';
import { toast } from '../ui/kit';
import { oursOf } from './host';
import { appHtml, closeOf, conceptOf, holdWish, nearestHue, pageOf, saveAppAccent, saveAppBrought, saveAppFont, saveAppHtml, saveAppSetup } from './make';
import { MODEL_CARD, type ModelId, isModel, loadModel } from './models';
import { onLink } from './native';
import { modelIsOff } from './off';
import { readyNeedsPlan } from './plan';
import { go, openLink } from './router';
import { read, write } from './store';
import { getTools, saveTool } from './tools';
import { modelIdOf } from './tour';
import { getSettings } from './track';
import { uid } from './util';

/* ---------- the link of an app ---------- */

// Kept beside an app: the random name in its link.
const KEY = (toolId: string): string => 'app-link:' + toolId;

/** Twenty letters and figures, by chance alone: nobody can guess one, and it says nothing, not even when it was made. */
function byChance(): string {
  const set = 'abcdefghijkmnpqrstuvwxyz23456789'; // 32 of them: not l, o, 0 or 1, which people misread
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) => set[n % set.length]).join('');
}

/** The web address of an app on this phone, and whether it opens anywhere but here. */
export function linkOf(tool: Tool): { url: string; everywhere: boolean } {
  const ours = tool.def === 'app' && oursOf(appHtml(tool.id));
  if (ours) return { url: LINK_HOME + '#/m/' + ours, everywhere: true };
  const had = read<string>(KEY(tool.id), '');
  const own = had || byChance();
  if (!had) write(KEY(tool.id), own);
  return { url: LINK_HOME + '#/m/' + own, everywhere: false };
}

/** What a link that the phone hands us names ('' when it names nothing), or null when it is not the link of a mini app. */
export function namedIn(url: string): string | null {
  try {
    const u = new URL(url);
    const m = /^#\/m(?:\/([^?]*).*)?$/.exec(u.hash);
    return m && u.origin + u.pathname.replace(/\/?$/, '/') === LINK_HOME ? m[1] || '' : null;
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

// Who is not offered some of our own apps: the shelf's own two lists.
const notOffered = (id: ModelId): boolean => {
  const { age } = getSettings();
  return modelIsOff(id) || (age === 'u13' ? NOT_UNDER_13 : age === 'teen' ? NOT_UNDER_18 : []).includes(id);
};

/** The app on this phone that a link names: the newest, if there are two. */
const hereOf = (name: string): string =>
  getTools()
    .filter((t) => read<string>(KEY(t.id), '') === name || (isModel(name) && t.def === 'app' && modelIdOf(appHtml(t.id)) === name))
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
  const model = isModel(name) ? (name as ModelId) : null;
  if (!model) return openLink('', replace);
  if (notOffered(model)) {
    go('', undefined, replace);
    return toast('That one does not open on this phone');
  }
  const app = MODEL_CARD[model];
  if (readyNeedsPlan(model)) {
    holdWish(app.ask);
    return go('pay', { w: 'more' }, replace);
  }
  const page = await loadModel(model);
  // The same link tapped twice makes one app, not two.
  const made = hereOf(name) || add(page, app.name, app.ask);
  if (!made) {
    go('', undefined, replace);
    return toast('That one did not load. Check your signal and open the link again');
  }
  go('t/' + made, { fresh: '1' }, replace);
}

/** In the iPhone app: from now on, a link tapped anywhere on the phone opens its app. */
export const hearLinks = (): void =>
  void onLink((url) => {
    const name = namedIn(url);
    if (name !== null) void follow(name);
  });
