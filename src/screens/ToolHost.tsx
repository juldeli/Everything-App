// The frame around every tool: its name, a way home, and a menu to change or remove it.
import { useEffect, useState } from 'react';
import { MAKER } from '../config';
import { go, type Route } from '../lib/router';
import { removeTool, saveTool } from '../lib/tools';
import { track } from '../lib/track';
import { uid } from '../lib/util';
import { Brief } from '../pieces/Brief';
import { Cards } from '../pieces/Cards';
import { Habits } from '../pieces/Habits';
import { Log } from '../pieces/Log';
import { Tasks } from '../pieces/Tasks';
import { Tracker } from '../pieces/Tracker';
import type { Tool } from '../recipe/types';
import { Blob, I, IconBtn, Sheet, Slab, TextSheet, toast } from '../ui/kit';

export function ToolHost({ tool, route }: { tool: Tool; route: Route }) {
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const [fix, setFix] = useState(false);
  const [wish, setWish] = useState(false);

  useEffect(() => {
    track('tool_open', { def: tool.def, kind: tool.cfg.kind, age_days: Math.floor((Date.now() - tool.made) / 86400000), fresh: route.q.fresh === '1' });
  }, [tool.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (scope: 'setup' | 'look') => go('new', { k: uid(), edit: tool.id, scope });
  const askFit = tool.fit === undefined && Date.now() - tool.made < 2 * 86400000;
  const answerFit = (fit: 'yes' | 'no', how?: string) => {
    saveTool({ ...tool, fit });
    track('fit_answer', { def: tool.def, answer: fit, fix: how || null });
  };

  const cfg = tool.cfg;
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
          <Slab
            size="lg"
            sound="back"
            onClick={() => {
              if (!sure) return setSure(true);
              track('tool_removed', { def: tool.def, age_days: Math.floor((Date.now() - tool.made) / 86400000) });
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
          track('request', { text, at: 'fit:' + tool.def });
          answerFit('no', 'missing');
          setWish(false);
          toast('Sent. Thank you');
        }}
        title="What is missing?"
        placeholder="Say it in a few words"
        maxLength={140}
        cta="Send"
        note={`This goes to ${MAKER}, who can add it.`}
      />
    </div>
  );
}
