import { Suspense, lazy, useEffect } from 'react';
import { APP_LINKS, LIB, LOOK, NATIVE, PREVIEW, STORE } from './config';
import { peekWish, takeWish } from './lib/make';
import { go, useRoute } from './lib/router';
import { useStore } from './lib/store';
import { applyTheme, useTools } from './lib/tools';
import { SETTINGS0, type Settings, trackScreen } from './lib/track';
import { Age } from './screens/Age';
import { Builder } from './screens/Builder';
import { Help } from './screens/Help';
import { settleHeld } from './lib/keep';
import { Home, Start } from './screens/Home';
import { firstScreen } from './lib/first';
import { Make } from './screens/Make';
import { Page, isPage } from './screens/Page';
import { Pay } from './screens/Pay';
import { payOn, plansHere } from './lib/plan';
import { uid } from './lib/util';
import { shelfOn } from './lib/match';
import { Ready } from './screens/Ready';
import { Mine } from './screens/Mine';
import { Safe } from './screens/Safe';
import { ToolHost } from './screens/ToolHost';
import { You } from './screens/YouSwitch';
import { AiConsentHost } from './ui/consent';
import { ConfettiHost, Slab, ToastHost } from './ui/kit';
import { hearLinks } from './lib/links';
import { Private } from './screens/Private';

// The library on trial and the app that grows out of its card (?lib=1). Fetched only with the switch. Written out in full, not as NATIVE: only
// then does the iPhone build never go looking for the file.
const Stage = import.meta.env.VITE_NATIVE === '1' || !LIB ? null : lazy(() => import('./screens/Lib2'));

export function App() {
  const route = useRoute();
  const tools = useTools();
  const settings = useStore<Partial<Settings>>('settings', SETTINGS0);
  const askAge = NATIVE && !settings.age; // the iPhone app asks once, before anything else
  // Then, once: will they help test it (Help.tsx)? Never under 13, never the maker's own device, never the preview, never
  // a look link (config.ts), which sends nothing.
  const [p0, p1] = route.parts;
  // Since 21 December it waits until they come back to their library with an app: nothing is asked before they have one.
  // Never in the iPhone app (22 December 2026): nothing there is a test, and nothing records the screen.
  const askHelp = !STORE && !askAge && !PREVIEW && !LOOK && !settings.help && !settings.owner && settings.age !== 'u13' && tools.length > 0 && (!p0 || p0 === 'x');
  // Under 13 there is no AI (22 December 2026). The two pages that ask it for an app are shut, whatever led there (the
  // library's name, an old address, a wish still held): the ready-made apps, or the tools made by tapping, open instead.
  const shut = settings.age === 'u13' && (p0 === 'start' || p0 === 'make');
  useEffect(() => {
    if (settings.age !== 'u13') return;
    if (peekWish()) takeWish(); // dropped, so nothing can pick it up later
    if (shut) shelfOn() ? go('ready', undefined, true) : go('new', { k: uid() }, true);
  }, [shut, settings.age, p0]);
  const tool = p0 === 't' ? tools.find((t) => t.id === p1) : undefined;
  const name = p0 === 'new' ? (NATIVE ? 'ready' : 'builder') : p0 === 'make' ? 'make' : p0 === 't' ? 'tool' : p0 === 'you' ? 'you' : p0 === 'start' ? 'start' : p0 === 'pay' && (payOn() || (plansHere() && route.q.w === 'plan')) ? 'pay' : p0 === 'ready' && (APP_LINKS || shelfOn()) ? 'ready' : STORE && (p0 === 'mine' || p0 === 'safe') ? p0 : APP_LINKS && p0 === 'm' ? 'link' : 'home';
  // Our terms and rules, to read (the App Store version). Before the age question too, whose line about them leads there.
  const page = STORE && p0 === 'page' && isPage(p1) ? p1 : null;

  // A link to a mini app, tapped anywhere on the phone (lib/links.ts). Fixed when it is built, so this hook is always there or never.
  if (APP_LINKS) useEffect(hearLinks, []); // eslint-disable-line react-hooks/rules-of-hooks

  // What was held before the helping question goes once there is an answer, however it was given (the question, the
  // switch under You, "Delete what I sent", or the maker's own device saying yes by itself): sent after a yes, dropped
  // after a no (keep.ts).
  useEffect(() => {
    if (settings.help) settleHeld(settings.help === 'yes');
  }, [settings.help]);

  // A tool floods the screen with its own colour. The builder sets its own theme as you answer.
  useEffect(() => {
    if (name === 'builder') return;
    if (tool) applyTheme(tool.look.hue, tool.look.mode);
    else applyTheme(null, 'auto');
  }, [name, tool?.id, tool?.look.hue, tool?.look.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (APP_LINKS && name === 'link') return; // that a link came is counted nowhere, nor that it opened nothing
    trackScreen(page ? 'page' : name, { def: tool?.def || null, tools: tools.length });
  }, [name, page, tool?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    // In the iPhone app every screen is in Everything's own black and white (useCalmFrame in Journey.tsx), so it is drawn so from
    // the first one on: put on a moment after, it faded in from another colour at every start (22 December 2026).
    <div className="app" id="app" data-jn={NATIVE ? '' : undefined}>
      {page ? (
        <Page key={page} id={page} />
      ) : askAge ? (
        <Age />
      ) : shut ? (
        <div className="scr" />
      ) : askHelp ? (
        <Help />
      ) : !NATIVE && name === 'builder' ? (
        <Builder route={route} />
      ) : Stage && tools.length > 0 && (name === 'home' || (name === 'tool' && !!tool)) ? (
        <Suspense fallback={<div className="scr" />}>
          <Stage tool={tool} route={route} />
        </Suspense>
      ) : name === 'make' ? (
        <Make key={route.q.k || route.q.edit || 'make'} route={route} />
      ) : name === 'tool' ? (
        tool ? (
          <ToolHost key={tool.id} tool={tool} route={route} />
        ) : (
          <div className="scr">
            <div className="k-empty">
              <div>
                <p className="h2" style={{ marginBottom: 12 }}>
                  That tool is not on this device
                </p>
                <Slab tone="acc" onClick={() => go('', undefined, true)}>
                  Go home
                </Slab>
              </div>
            </div>
          </div>
        )
      ) : name === 'pay' ? (
        <Pay key={route.q.w || 'first'} route={route} />
      ) : name === 'you' ? (
        <You />
      ) : name === 'start' ? (
        firstScreen() || <Start preview />
      ) : name === 'ready' ? (
        <Ready />
      ) : name === 'mine' ? (
        <Mine />
      ) : name === 'safe' ? (
        <Safe />
      ) : APP_LINKS && name === 'link' ? (
        <Private key={route.q.k || 'link'} />
      ) : (
        <Home />
      )}
      <AiConsentHost />
      <ToastHost />
      <ConfettiHost />
    </div>
  );
}
