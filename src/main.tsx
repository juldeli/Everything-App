import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/newsreader/600.css';
import './styles.css';
import './fixwalks.css';
import './page-move.css';
import './signature.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { boot, whenLost } from './lib/store';
import { toast } from './ui/kit';
import { madeElsewhere } from './lib/hold';
import { bootGuard } from './lib/guard';
import { applyTheme, cleanTools, listAgain, emptyGone, getTools } from './lib/tools';
import { bootAi } from './lib/ai';
import { LOOK, NATIVE, PLAN_WAY, PREVIEW, PUBLIC_CODE, SHOW_DESIGNS } from './config';
import { bootLook } from './lib/look';
import { bootPlans } from './lib/plans';
import { nativeBoot, opened } from './lib/native';
import { firstUp } from './lib/router';
import { keepNotes } from './lib/alerts';
import { renewOurs } from './lib/renew';
import { bootTracking, getSettings, patchSettings, track } from './lib/track';
import { isIOS, isStandalone } from './lib/util';
import { asked, askPhone, begun, over, mark } from './lib/felt';

/** What only the iPhone app's page needs, before anything of ours is drawn (22 December 2026). */
function setUpPhone(): void {
  if (!NATIVE) return;
  document.documentElement.setAttribute('data-native', ''); // it fills its window, whatever the size (styles.css)
  // A web page zooms in when a box has small text in it, and the shell then switches off the pinch that would zoom it back out.
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
}

function setUpInstall(): void {
  if (PREVIEW || NATIVE) return; // the iPhone app is installed already, and its pages come from inside it
  // On an iPhone the home-screen icon keeps its own storage, so it must open the same link the person was sent (with
  // its code). Neither manifest has a start_url, so the icon opens the address it was added from. (Until 0.20 only the
  // iPhone one lacked it, swapped in here; an icon Julian added from Chrome on his iPhone still opened the bare
  // address, with no code and so no AI.)
  if (isIOS()) document.getElementById('manifest')?.setAttribute('href', 'manifest-ios.webmanifest');
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => void navigator.serviceWorker.register('sw.js').catch(() => undefined));
  }
}

/** A home-screen icon opens the address it was added from (the manifest has no start_url, so the link's code comes
 *  with it), and that address can end in whatever screen was open then. A fresh start from the icon begins at home. */
function startAtHome(): void {
  if (NATIVE || !isStandalone() || !location.hash || location.hash === '#/' || location.hash === '#') return;
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && nav.type !== 'navigate') return; // a reload keeps its place
    history.replaceState(null, '', location.pathname + location.search);
  } catch {
    /* keep the address as it is */
  }
}

async function start(): Promise<void> {
  setUpPhone();
  setUpInstall();
  startAtHome();
  // The phone itself would not keep something, because it is full. Said, but not at every tap.
  let toldLost = 0;
  whenLost(() => {
    if (Date.now() - toldLost < 30_000) return;
    toldLost = Date.now();
    toast('Your phone is full, so this may not be saved. Delete some photos or apps on it, then try again');
  });
  mark('code');
  await boot();
  mark('read');
  const listed = await listAgain(); // before anything asks for the list
  // Light or dark before the first screen is drawn, not just after it: in dark mode it was drawn white, then went black.
  if (NATIVE) applyTheme();
  // An app that stopped everything last time (lib/guard.ts): start at home, so it does not open itself again.
  if (bootGuard()) history.replaceState(null, '', location.pathname + location.search);
  if (await madeElsewhere()) history.replaceState(null, '', location.pathname + location.search); // the tab beside this one is making it
  if ((import.meta.env.VITE_NATIVE !== '1' || import.meta.env.VITE_TRY === '1') && SHOW_DESIGNS) await (await import('./lib/designs-show')).bootDesigns(); // the finished designs, in this visit's library only
  else if (LOOK) await bootLook(); // the test apps a look link names, in this visit's library only
  // The iPhone app has no link to carry a code: everyone who installs it shares one, limited per phone by the server.
  if (NATIVE && getSettings().invite !== PUBLIC_CODE) patchSettings({ invite: PUBLIC_CODE });
  void nativeBoot(toast);
  const kept = cleanTools();
  emptyGone();
  if (PLAN_WAY) await bootPlans(); // what draws an app made from a description, on a phone that has one or makes one
  bootTracking();
  bootAi();
  track('app_open', { standalone: isStandalone() });
  // A phone keeps Everything open for days, and somebody who came back to it was not counted: once more on each new day (30 December 2026).
  let day = new Date().toDateString();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || day === new Date().toDateString()) return;
    day = new Date().toDateString();
    track('app_open', { standalone: isStandalone() });
  });
  // A saved tool this version could not read was set aside (or one came back): the maker needs to know.
  if (kept.held || kept.back) track('tools_held', kept);
  if (listed) track('list_again', { n: listed });
  const root = document.getElementById('root');
  const draw = () =>
    root &&
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  // How long the first screen took to come, and whether anything stood still in its first second (lib/felt.ts).
  asked('start');
  const there = () => {
    begun();
    void opened(); // the launch screen's mark goes, over a page that is drawn
    window.setTimeout(() => over(false, 'start'), 1000);
  };
  if (NATIVE) await firstUp(draw);
  else draw();
  requestAnimationFrame(() => requestAnimationFrame(there));
  if (!NATIVE) return;
  const phone = () => void (document.hidden || askPhone()); // Low Power Mode comes and goes
  phone();
  document.addEventListener('visibilitychange', phone);
  window.setTimeout(() => void renewOurs(), 1500); // our own apps as this version has them, once the first screen is there
  // A reminder that the phone has lost stops without a word, and nobody misses what they have forgotten (29 December 2026)
  const notes = () => void (document.hidden || keepNotes(getTools()));
  window.setTimeout(notes, 3000);
  document.addEventListener('visibilitychange', notes);
}

void start();
