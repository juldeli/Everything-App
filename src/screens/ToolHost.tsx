// The frame around every tool: its name, a way home, and a menu to change or remove it.
import { useEffect, useMemo, useState } from 'react';
import { MAKER } from '../config';
import { aiOn, holdFix, useAi } from '../lib/ai';
import { appHtml, conceptOf, holdAsk, inkOn, lookOfPalette, prevHtml, undoApp } from '../lib/make';
import { useStore } from '../lib/store';
import { go, type Route } from '../lib/router';
import { removeTool, saveTool } from '../lib/tools';
import { track } from '../lib/track';
import { uid } from '../lib/util';
import { AppFrame } from '../pieces/AppFrame';
import { useBuilderFrame, useCalmFrame } from './Journey';
import { Brief } from '../pieces/Brief';
import { Cards } from '../pieces/Cards';
import { Habits } from '../pieces/Habits';
import { Log } from '../pieces/Log';
import { Tasks } from '../pieces/Tasks';
import { Tracker } from '../pieces/Tracker';
import { AI_DEF } from '../recipe/plan';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { Blob, I, IconBtn, Sheet, Slab, TextSheet, toast } from '../ui/kit';

export function ToolHost({ tool, route }: { tool: Tool; route: Route }) {
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [fix, setFix] = useState(false);
  const [wish, setWish] = useState(false);

  useEffect(() => {
    track('tool_open', {
      def: tool.def,
      kind: tool.cfg.kind,
      age_days: Math.floor((Date.now() - tool.made) / 86400000),
      fresh: route.q.fresh === '1',
    });
  }, [tool.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (scope: 'setup' | 'look') => go('new', { k: uid(), edit: tool.id, scope });
  // A tool the AI built, and any of the app's own logs, can be sent to the AI with a few words on
  // what to change. What has been logged is kept. Only offered while this link may use AI.
  const canFix = aiOn() && (tool.def === AI_DEF ? !!tool.plan : tool.cfg.kind === 'log');
  const askFit = tool.fit === undefined && Date.now() - tool.made < 2 * 86400000;
  const answerFit = (fit: 'yes' | 'no', how?: string) => {
    saveTool({ ...tool, fit });
    track('fit_answer', { def: tool.def, answer: fit, fix: how || null });
  };

  const cfg = tool.cfg;
  // An app the AI wrote has a frame of its own: a slim bar with the way home, its name, and Change.
  if (cfg.kind === 'app') return <WrittenApp tool={tool} wish={cfg.wish} />;
  return (
    <div className="scr">
      <div className="scr-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        <div className="t-name">
          <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={34} />
          <span className="clip">{tool.name}</span>
        </div>
        <IconBtn
          label="Change or remove"
          onClick={() => {
            setSure(false);
            setMenu(true);
          }}
        >
          <I.dots />
        </IconBtn>
      </div>
      {askFit && (
        <div className="t-fit">
          <span>Is it what you wanted?</span>
          <Slab
            size="sm"
            tone="acc"
            onClick={() => {
              answerFit('yes');
              toast('Good. Enjoy it');
            }}
          >
            Yes
          </Slab>
          <Slab size="sm" onClick={() => setFix(true)}>
            Not quite
          </Slab>
        </div>
      )}

      {cfg.kind === 'tracker' && <Tracker tool={tool} cfg={cfg} />}
      {cfg.kind === 'habits' && <Habits tool={tool} cfg={cfg} />}
      {cfg.kind === 'cards' && <Cards tool={tool} cfg={cfg} />}
      {cfg.kind === 'tasks' && <Tasks tool={tool} cfg={cfg} />}
      {cfg.kind === 'brief' && <Brief tool={tool} cfg={cfg} />}
      {cfg.kind === 'log' && <Log tool={tool} cfg={cfg} />}

      <Sheet open={menu} onClose={() => setMenu(false)} title={tool.name}>
        <div className="t-menu">
          <Slab size="lg" onClick={() => edit('setup')}>
            ⚙️ Change how it works
          </Slab>
          <Slab size="lg" onClick={() => edit('look')}>
            🎨 Change its name and look
          </Slab>
          {canFix && (
            <Slab
              size="lg"
              onClick={() => {
                setMenu(false);
                setWish(true);
              }}
            >
              ✨ Ask for a change
            </Slab>
          )}
          <Slab
            size="lg"
            sound="back"
            onClick={() => {
              if (!sure) return setSure(true);
              track('tool_removed', {
                def: tool.def,
                age_days: Math.floor((Date.now() - tool.made) / 86400000),
              });
              removeTool(tool.id);
              go('', undefined, true);
              toast('Removed');
            }}
          >
            {sure ? 'Tap again to remove it and its data' : '🗑️ Remove this tool'}
          </Slab>
        </div>
      </Sheet>

      <Sheet open={fix} onClose={() => setFix(false)} title="What is off?">
        <div className="t-menu">
          <Slab
            size="lg"
            onClick={() => {
              answerFit('no', 'works');
              edit('setup');
            }}
          >
            ⚙️ It works the wrong way
          </Slab>
          <Slab
            size="lg"
            onClick={() => {
              answerFit('no', 'look');
              edit('look');
            }}
          >
            🎨 It does not look right
          </Slab>
          <Slab
            size="lg"
            onClick={() => {
              setFix(false);
              setWish(true);
            }}
          >
            ➕ Something is missing
          </Slab>
        </div>
      </Sheet>
      <TextSheet
        open={wish}
        onClose={() => setWish(false)}
        onSave={(text) => {
          if (askFit) answerFit('no', canFix ? 'ai' : 'missing');
          setWish(false);
          if (canFix) {
            // The builder waits for the AI and then asks the changed tool's questions.
            holdFix(tool.id, text);
            return go('new', {
              k: uid(),
              edit: tool.id,
              scope: 'setup',
              fix: 1,
            });
          }
          track('request', { text, at: 'fit:' + tool.def });
          toast('Sent. Thank you');
        }}
        title={canFix ? 'What should change?' : 'What is missing?'}
        placeholder={canFix ? 'For example: also record assists' : 'Say it in a few words'}
        maxLength={canFix ? 100 : 140}
        cta={canFix ? 'Change it' : 'Send'}
        dictate={canFix}
        note={canFix ? `This goes to our AI, which changes your tool, and to ${MAKER}. What you have logged is kept.` : `This goes to ${MAKER}, who can add it.`}
      />
    </div>
  );
}

/** The frame around an app the AI wrote: the way home, its name, Change, and a short menu. The app fills the rest. */
function WrittenApp({ tool, wish }: { tool: Tool; wish: string }) {
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [change, setChange] = useState(false);
  const canChange = useAi();
  // The bar above takes the app's own background, so the frame and the app read as one thing.
  const html = useStore<string>('app:' + tool.id, appHtml(tool.id));
  const colours = conceptOf(html).colours;
  const bg = colours[0] || '';
  // The sheets around the app (change, import, the menu) are calm and in the app's own colours.
  const palette = colours.join();
  useCalmFrame();
  useBuilderFrame(useMemo(() => lookOfPalette(palette ? palette.split(',') : []), [palette]));
  const ink = bg ? inkOn(bg) : '';
  return (
    <div
      className="scr ap"
      style={
        bg
          ? ({
              background: bg,
              color: ink,
              '--ink': ink,
              '--ink2': ink,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="scr-top ap-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        {/* The app shows its own name in its own header, so here it is only for screen readers: never shown twice. */}
        <div className="t-name">
          <span className="sr-only">{tool.name}</span>
        </div>
        {canChange && (
          <button type="button" className="ap-change" onClick={() => setChange(true)}>
            <LineIcon name="pencil" size={17} />
            Change
          </button>
        )}
        <IconBtn
          label="Undo or remove"
          onClick={() => {
            setSure(false);
            setMenu(true);
          }}
        >
          <I.dots />
        </IconBtn>
      </div>
      <AppFrame tool={tool} wish={wish} />
      <Sheet open={menu} onClose={() => setMenu(false)} title={tool.name}>
        <div className="t-menu">
          {!!prevHtml(tool.id) && (
            <Slab
              size="lg"
              onClick={() => {
                undoApp(tool.id);
                setMenu(false);
                track('app_undo', {});
                toast('Put back. Undo again to return');
              }}
            >
              ↩️ Undo the last change
            </Slab>
          )}
          <Slab
            size="lg"
            sound="back"
            onClick={() => {
              if (!sure) return setSure(true);
              track('tool_removed', {
                def: tool.def,
                age_days: Math.floor((Date.now() - tool.made) / 86400000),
              });
              removeTool(tool.id);
              go('', undefined, true);
              toast('Removed');
            }}
          >
            {sure ? 'Tap again to remove it and everything in it' : '🗑️ Remove this app'}
          </Slab>
        </div>
      </Sheet>
      <TextSheet
        open={change}
        onClose={() => setChange(false)}
        onSave={(text) => {
          setChange(false);
          holdAsk(tool.id, text);
          go('make', { edit: tool.id, k: uid() });
        }}
        title="What should change?"
        placeholder="Say it in your own words. For example: make it brighter, add a weekly chart, let me sort by date."
        maxLength={600}
        multiline
        cta="Rewrite it"
        dictate
        note="This goes to our AI, which rewrites your app while you watch. What you have saved in it is kept, and you can undo the change."
      />
    </div>
  );
}
