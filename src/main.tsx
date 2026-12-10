import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/newsreader/600.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { boot } from './lib/store';
import { cleanTools } from './lib/tools';
import { bootAi } from './lib/ai';
import { bootTracking, track } from './lib/track';
import { PREVIEW } from './config';
import { isIOS, isStandalone } from './lib/util';

function setUpInstall(): void {
  if (PREVIEW) return;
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
