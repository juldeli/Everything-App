import { lazy, Suspense, useEffect, useRef } from 'react';
import { APP_LINKS, LOOK, NATIVE, PREVIEW, SHOW_DESIGNS, STORE } from './config';
import { peekWish, takeWish } from './lib/make';
import { MENUS } from './lib/menus';
import { go, useRoute } from './lib/router';
import { useStore } from './lib/store';
import { applyTheme, useTools } from './lib/tools';
import { SETTINGS0, type Settings, trackScreen, tooYoung } from './lib/track';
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
import Stage from './screens/Lib2';
import { You } from './screens/YouSwitch';
import { AiConsentHost } from './ui/consent';
import { MomentHost } from './pieces/Moment';
import { WinHost } from './pieces/Win';
import { PlaneHost } from './pieces/Plane';
import { ConfettiHost, Slab, ToastHost } from './ui/kit';
import { hearLinks } from './lib/links';
import { Private } from './screens/Private';

// Asked in full, so the iPhone build never goes looking for the file.
const Designs = (import.meta.env.VITE_NATIVE !== '1' || import.meta.env.VITE_TRY === '1') && SHOW_DESIGNS ? lazy(() => import('./screens/Designs')) : null;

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
  // Too young for the AI, there is none (22 December 2026). The two pages that ask it for an app are shut, whatever led there (the
  // library's name, an old address, a wish still held): the ready-made apps, or the tools made by tapping, open instead.
  const shut = tooYoung(settings.age) && (p0 === 'start' || p0 === 'make');
  useEffect(() => {
    if (!tooYoung(settings.age)) return;
    if (peekWish()) takeWish(); // dropped, so nothing can pick it up later
    if (shut) shelfOn() ? go('ready', undefined, true) : go('new', { k: uid() }, true);
  }, [shut, settings.age, p0]);
  const tool = p0 === 't' ? tools.find((t) => t.id === p1) : undefined;
  const name = p0 === 'new' ? (NATIVE ? 'ready' : 'builder') : p0 === 'make' ? 'make' : p0 === 't' ? 'tool' : p0 === 'you' ? 'you' : p0 === 'start' ? 'start' : p0 === 'pay' && (payOn() || (plansHere() && route.q.w === 'plan')) ? 'pay' : p0 === 'ready' && (APP_LINKS || shelfOn()) ? 'ready' : STORE && (p0 === 'safe' || (APP_LINKS && p0 === 'mine')) ? p0 : APP_LINKS && p0 === 'm' ? 'link' : 'home';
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

  // The library and an open app are one screen: the app grows out of its card and goes back into it (23 December 2026). It stays put up, not to be
  // seen, behind the two screens one tap away from it: made anew with the pictures of five apps in it, it kept a tap on Back waiting for a fifth of a
  // second on Julian's own iPhone (30 December 2026).
  const busy = !!page || askAge || shut || askHelp || (Designs && !p0) || (!NATIVE && (name === 'builder' || (MENUS && p0 === 'age')));
  const stage = !busy && tools.length > 0 && (name === 'home' || (name === 'tool' && !!tool));
  const last = useRef<typeof route | null>(null);
  if (stage) last.current = route;
  else if (busy || !tools.length || !['you', 'start', 'ready'].includes(name)) last.current = null;

  return (
    // In the iPhone app every screen is in Everything's own black and white (useCalmFrame in Journey.tsx), so it is drawn so from
    // the first one on: put on a moment after, it faded in from another colour at every start (22 December 2026).
    <div className="app" id="app" data-jn={NATIVE ? '' : undefined}>
      {page ? (
        <Page key={page} id={page} />
      ) : askAge || (!NATIVE && MENUS && p0 === 'age') ? (
        <Age />
      ) : shut ? (
        <div className="scr" />
      ) : askHelp ? (
        <Help />
      ) : Designs && !p0 ? (
        <Suspense fallback={<div className="scr" />}>
          <Designs />
        </Suspense>
      ) : !NATIVE && name === 'builder' ? (
        <Builder route={route} />
      ) : stage ? null : name === 'make' ? (
        <Make key={route.q.k || route.q.edit || 'make'} route={route} />
      ) : name === 'tool' ? (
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
      ) : name === 'pay' ? (
        <Pay key={route.q.w || 'first'} route={route} />
      ) : name === 'you' ? (
        <You />
      ) : name === 'start' ? (
        firstScreen() || <Start preview />
      ) : name === 'ready' ? (
        <Ready />
      ) : APP_LINKS && name === 'mine' ? (
        <Mine />
      ) : name === 'safe' ? (
        <Safe />
      ) : APP_LINKS && name === 'link' ? (
        <Private key={route.q.k || 'link'} />
      ) : (
        <Home />
      )}
      {last.current && <Stage key="stage" tool={stage ? tool : undefined} route={last.current} kept={!stage} />}
      <AiConsentHost />
      <ToastHost />
      <ConfettiHost />
      <PlaneHost />
      <MomentHost />
      <WinHost />
    </div>
  );
}
