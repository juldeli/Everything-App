import { useEffect } from 'react';
import { go, useRoute } from './lib/router';
import { applyTheme, useTools } from './lib/tools';
import { trackScreen } from './lib/track';
import { Builder } from './screens/Builder';
import { Home } from './screens/Home';
import { Make } from './screens/Make';
import { ToolHost } from './screens/ToolHost';
import { You } from './screens/You';
import { ConfettiHost, Slab, ToastHost } from './ui/kit';

export function App() {
  const route = useRoute();
  const tools = useTools();
  const [p0, p1] = route.parts;
  const tool = p0 === 't' ? tools.find((t) => t.id === p1) : undefined;
  const name = p0 === 'new' ? 'builder' : p0 === 'make' ? 'make' : p0 === 't' ? 'tool' : p0 === 'you' ? 'you' : 'home';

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
      {name === 'builder' ? (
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
      ) : name === 'you' ? (
        <You />
      ) : (
        <Home />
      )}
      <ToastHost />
      <ConfettiHost />
    </div>
  );
}
