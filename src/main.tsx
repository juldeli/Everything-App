import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/newsreader/600.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { boot } from './lib/store';
import { cleanTools } from './lib/tools';
import { bootAi } from './lib/ai';
import { NATIVE, PREVIEW, PUBLIC_CODE } from './config';
import { nativeBoot } from './lib/native';
import { bootTracking, getSettings, patchSettings, track } from './lib/track';
import { isIOS, isStandalone } from './lib/util';

function setUpInstall(): void {
  if (PREVIEW || NATIVE) return; // the iPhone app is installed already, and its pages come from inside it
  // On an iPhone the home-screen icon keeps its own storage, so it must open the
  // same link the person was sent (with its code). Dropping start_url does that.
  if (isIOS()) document.getElementById('manifest')?.setAttribute('href', 'manifest-ios.webmanifest');
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => void navigator.serviceWorker.register('sw.js').catch(() => undefined));
  }
}

async function start(): Promise<void> {
  setUpInstall();
  await boot();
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
