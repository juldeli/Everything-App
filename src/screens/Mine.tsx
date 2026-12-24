// "My mini apps", ONLY WITH WEB ADDRESSES FOR MINI APPS (APP_LINKS in config.ts, off; lib/links.ts): every app on this phone with its link to
// copy, and Report. While that is off nothing of this file is in either build, its styles neither (they are written here for that reason).
// The list Apple asks for (App Review Guideline 4.7.4, row 3.5 of tests/launch.md) is the library itself since 23 December 2026 (Julian: "Can't
// they do all the required things from the mini app library, not from the settings page?"): hold a card (HoldMenu in Home.tsx).
// Plain rows, always: never icons in a grid, which reads as a second home screen (2.5.8), and never a "Get", a price or stars.
import { useEffect, useRef, useState } from 'react';
import { reach } from '../lib/host';
import { useHidden } from '../lib/report';
import { back, go } from '../lib/router';
import { sfx } from '../lib/sound';
import { drawn, isPlan, useKept } from '../lib/plans';
import { useTools } from '../lib/tools';
import { ReportSheet } from '../pieces/Report';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, IconBtn, Slab, toast } from '../ui/kit';
import { dayOf as day, listOf as list, markStyle, useLook } from './Home';
import { useCalmFrame } from './Journey';
import { APP_LINKS } from '../config';
import { SAMPLES, copyText, follow, linkOf } from '../lib/links';

const CSS = `
.app[data-jn] .mi-scr .scr-body { overflow-y: auto; overscroll-behavior: contain; padding-bottom: calc(28px + var(--sb)); }
.mi-list { list-style: none; margin: 0; padding: 0 0 0 14px; border-radius: 16px; background: var(--paper); overflow: hidden; }
html[data-dark='1'] .mi-list { background: #1c1c1e; }
.app[data-jn] .mi-lead { flex: none; margin: 0 2px; padding: 4px 0 14px; font-size: 16px; line-height: 1.4; color: var(--ink2); text-wrap: balance; }
.mi-list { flex: none; }
.mi-row { position: relative; display: flex; align-items: center; }
.mi-row + .mi-row::before { content: ''; position: absolute; top: 0; left: 60px; right: 0; border-top: 1px solid var(--sep); }
.mi-open { appearance: none; flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: 14px; padding: 13px 0; border: 0; background: none; color: var(--ink); font: inherit; text-align: left; -webkit-tap-highlight-color: transparent; transition: opacity 0.12s; }
.mi-open:active, .mi-report:active { opacity: 0.5; }
.mi-mark { flex: none; width: 46px; height: 46px; border-radius: 11px; display: grid; place-items: center; }
.mi-scr .mi-mark.h-mk { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), inset 0 0 0 0.5px rgba(0, 0, 0, 0.1) !important; }
html[data-dark='1'] .mi-scr .mi-mark.h-mk { box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.28) !important; }
.mi-mark .h-icon2-mark { font-size: 24px; text-shadow: none; }
.mi-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.mi-name { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 9px; }
.mi-name b { font-size: 17px; line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; overflow-wrap: anywhere; text-wrap: balance; }
.mi-line { font-size: 15px; line-height: 1.35; color: var(--ink); text-wrap: pretty; }
.mi-small { font-size: 14px; line-height: 1.4; color: var(--ink2); text-wrap: pretty; }
.mi-report { appearance: none; flex: none; width: 48px; height: 48px; padding: 0; border: 0; background: none; display: grid; place-items: center; color: var(--ink2); -webkit-tap-highlight-color: transparent; }
.mi-safe { appearance: none; flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 50px; margin: 16px 0 0; padding: 0 14px; border: 0; border-radius: 16px; background: var(--paper); color: var(--ink); font: inherit; font-size: 17px; text-align: left; }
html[data-dark='1'] .mi-safe { background: #1c1c1e; }
.mi-safe svg { flex: none; width: 16px; height: 16px; color: var(--ink3); }
.mi-safe:active { opacity: 0.6; }
`;

function Row({ tool, onReport }: { tool: Tool; onReport: () => void }) {
  const stored = useKept(tool.id); // its page, or the description it is drawn from (lib/plans.ts)
  const html = drawn(stored);
  const look = useLook(tool);
  const hidden = useHidden(tool.id);
  const app = tool.cfg.kind === 'app';
  const can = app ? reach(html, isPlan(stored)) : [];
  const small = `${hidden ? 'Hidden, because you reported it. ' : ''}Added ${day(tool.made)}.${can.length > 0 ? ` Can use ${list(can)}.` : ''}`;
  // Everything the row says, for VoiceOver (22 December 2026): "Open Water" alone left out what it can use.
  const read = [`Open ${tool.name}`, look.idea?.replace(/\.$/, ''), small].filter(Boolean).join('. ');
  return (
    <li className="mi-row" data-id={tool.id}>
      <button type="button" className="mi-open" onClick={() => (sfx('tap'), go('t/' + tool.id))} aria-label={read}>
        {/* The app's own mark in its own colour, as on its card in the library. */}
        <span className="mi-mark h-mk" style={markStyle(look.app ? look.acc : '#8e8e93')} aria-hidden="true">
          <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
            {look.mark}
            <i />
          </span>
        </span>
        <span className="mi-text">
          <span className="mi-name">
            <b>{tool.name}</b>
          </span>
          {look.idea && <span className="mi-line">{look.idea}</span>}
          <span className="mi-small">{small}</span>
        </span>
      </button>
      {APP_LINKS ? (
        <LinkAndReport tool={tool} onReport={onReport} />
      ) : (
        <button type="button" className="mi-report" aria-label={'Report ' + tool.name} title="Report" onClick={() => (sfx('tap'), onReport())}>
          <LineIcon name="flag" size={20} />
        </button>
      )}
    </li>
  );
}

export function Mine() {
  const tools = useTools();
  const [on, setOn] = useState<Tool | null>(null); // the app being reported, kept while its sheet slides away
  const [open, setOpen] = useState(false);
  useCalmFrame();
  const all = tools.slice().sort((a, b) => b.made - a.made);
  return (
    <div className="scr you mi-scr">
      <style>{CSS}</style>
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => back('')}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">My mini apps</h1>
      </div>
      <div className="scr-body">
        {all.length > 0 ? (
          <>
            <p className="mi-lead">Every mini app in Everything, and what each can use.</p>
            <ul className="mi-list">
              {all.map((t) => (
                <Row
                  key={t.id}
                  tool={t}
                  onReport={() => {
                    setOn(t);
                    setOpen(true);
                  }}
                />
              ))}
            </ul>
            <button type="button" className="mi-safe" onClick={() => (sfx('tap'), go('safe'))}>
              <span>How your apps are kept safe</span>
              <I.next />
            </button>
          </>
        ) : (
          <div className="sh-mid">
            <p className="sh-say">There are no apps on this phone yet</p>
            <Slab tone="acc" size="lg" onClick={() => go('', undefined, true)}>
              Back
            </Slab>
          </div>
        )}
        {APP_LINKS && <Examples />}
      </div>
      {on && <ReportSheet tool={on} open={open} onClose={() => setOpen(false)} />}
    </div>
  );
}

/* ---------- with links on (APP_LINKS, lib/links.ts, 22 December 2026) ---------- */

const SMALL = { appearance: 'none', display: 'grid', placeItems: 'center', width: 48, height: 48, padding: 0, border: 0, background: 'none', color: 'var(--ink2)' } as const;

/** The two small buttons of a row, one above the other, so that its words keep the room they had. The first copies the app's own web address
 *  (App Review Guideline 4.7.4), which opens it on this phone. That of one of ours opens on others too, as it comes: nothing they saved. */
function LinkAndReport({ tool, onReport }: { tool: Tool; onReport: () => void }) {
  const copy = async () => {
    const link = linkOf(tool);
    const ok = await copyText(link.url);
    toast(!ok ? 'The link could not be copied' : link.everywhere ? 'Link copied. Others get an empty one' : 'Link copied. It opens only on this phone');
  };
  return (
    <span style={{ flex: 'none', display: 'flex', flexDirection: 'column' }}>
      <button type="button" style={SMALL} aria-label={'Copy the link to ' + tool.name} title="Copy its link" onClick={() => (sfx('tap'), void copy())}>
        <LineIcon name="link" size={20} />
      </button>
      <button type="button" className="mi-report" aria-label={'Report ' + tool.name} title="Report" onClick={() => (sfx('tap'), onReport())}>
        <LineIcon name="flag" size={20} />
      </button>
    </span>
  );
}

/** Three apps the AI wrote, the same on every phone, for anyone who wants to see what one is like. One tap adds it and opens it. */
function Examples() {
  const [open, setOpen] = useState(false);
  const end = useRef<HTMLUListElement>(null);
  // They come out under the foot of the screen, so the page goes to its end with them.
  useEffect(() => {
    const page = open && end.current?.closest('.scr-body');
    if (page) page.scrollTop = page.scrollHeight;
  }, [open]);
  return (
    <>
      <button type="button" className="mi-safe" aria-expanded={open} onClick={() => (sfx('tap'), setOpen(!open))}>
        <span>Three examples made by the AI</span>
        <span style={{ display: 'grid', transform: open ? 'rotate(90deg)' : 'none' }}>
          <I.next />
        </span>
      </button>
      {open && (
        <ul className="mi-list" ref={end} style={{ marginTop: 12 }}>
          {SAMPLES.map((s) => (
            <li key={s.id} className="mi-row" data-sample={s.id}>
              <button type="button" className="mi-open" onClick={() => (sfx('tap'), void follow(s.id))} aria-label={'Open ' + s.name}>
                <span className="mi-mark h-mk" style={markStyle(s.acc)} aria-hidden="true">
                  <span className="h-icon2-mark">
                    {s.name.charAt(0)}
                    <i />
                  </span>
                </span>
                <span className="mi-text">
                  <span className="mi-name">
                    <b>{s.name}</b>
                  </span>
                  <span className="mi-line">{s.line}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
