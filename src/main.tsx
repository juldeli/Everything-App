import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/newsreader/600.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { boot } from './lib/store';
import { bootGuard } from './lib/guard';
import { applyTheme, cleanTools } from './lib/tools';
import { bootAi } from './lib/ai';
import { LOOK, NATIVE, PREVIEW, PUBLIC_CODE } from './config';
import { bootLook } from './lib/look';
import { nativeBoot } from './lib/native';
import { bootTracking, getSettings, patchSettings, track } from './lib/track';
import { isIOS, isStandalone } from './lib/util';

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
  await boot();
  // Light or dark before the first screen is drawn, not just after it: in dark mode it was drawn white, then went black.
  if (NATIVE) applyTheme();
  // An app that stopped everything last time (lib/guard.ts): start at home, so it does not open itself again.
  if (bootGuard()) history.replaceState(null, '', location.pathname + location.search);
  if (LOOK) await bootLook(); // the test apps a look link names, in this visit's library only
  // The iPhone app has no link to carry a code: everyone who installs it shares one, limited per phone by the server.
  if (NATIVE && !getSettings().invite) patchSettings({ invite: PUBLIC_CODE });
  void nativeBoot();
  const kept = cleanTools();
  bootTracking();
  bootAi();
  track('app_open', { standalone: isStandalone() });
  // A saved tool this version could not read was set aside (or one came back): the maker needs to know.
  if (kept.held || kept.back) track('tools_held', kept);
  const root = document.getElementById('root');
  if (root)
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
}

void start();
