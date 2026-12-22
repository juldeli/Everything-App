import { useEffect } from 'react';
import { LOOK, NATIVE, PREVIEW } from './config';
import { go, useRoute } from './lib/router';
import { useStore } from './lib/store';
import { applyTheme, useTools } from './lib/tools';
import { SETTINGS0, type Settings, trackScreen } from './lib/track';
import { Age } from './screens/Age';
import { Builder } from './screens/Builder';
import { Help } from './screens/Help';
import { settleHeld } from './lib/keep';
import { Home, Start } from './screens/Home';
import { Make } from './screens/Make';
import { Pay } from './screens/Pay';
import { payOn } from './lib/plan';
import { shelfOn } from './lib/match';
import { Ready } from './screens/Ready';
import { ToolHost } from './screens/ToolHost';
import { You } from './screens/You';
import { AiConsentHost } from './ui/consent';
import { ConfettiHost, Slab, ToastHost } from './ui/kit';

export function App() {
  const route = useRoute();
  const tools = useTools();
  const settings = useStore<Partial<Settings>>('settings', SETTINGS0);
  const askAge = NATIVE && !settings.age; // the iPhone app asks once, before anything else
  // Then, once: will they help test it (Help.tsx)? Never under 13, never the maker's own device, never the preview, never
  // a look link (config.ts), which sends nothing.
  const [p0, p1] = route.parts;
  // Since 21 December it waits until they come back to their library with an app: nothing is asked before they have one.
  const askHelp = !askAge && !PREVIEW && !LOOK && !settings.help && !settings.owner && settings.age !== 'u13' && tools.length > 0 && (!p0 || p0 === 'x');
  const tool = p0 === 't' ? tools.find((t) => t.id === p1) : undefined;
  const name = p0 === 'new' ? 'builder' : p0 === 'make' ? 'make' : p0 === 't' ? 'tool' : p0 === 'you' ? 'you' : p0 === 'start' ? 'start' : p0 === 'pay' && payOn() ? 'pay' : p0 === 'ready' && shelfOn() ? 'ready' : 'home';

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
    trackScreen(name, { def: tool?.def || null, tools: tools.length });
  }, [name, tool?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app" id="app">
      {askAge ? (
        <Age />
      ) : askHelp ? (
        <Help />
      ) : name === 'builder' ? (
        <Builder route={route} />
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
        <Start preview />
      ) : name === 'ready' ? (
        <Ready />
      ) : (
        <Home />
      )}
      <AiConsentHost />
      <ToastHost />
      <ConfettiHost />
    </div>
  );
}
