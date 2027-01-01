// An app's menu in the app's own colours (?menus=1, lib/menus.ts). Matched to Revolut's Security screen: the thing it is about stands in the
// middle at the top, what is used most is three round buttons under it, and the rest are rows in a soft card. Report is one of the round ones and
// Remove the last row, in red: both in sight as it opens, on the smallest iPhone too (App Review Guidelines 1.2 and 4.7).
import { type CSSProperties, type ReactElement, type ReactNode, type RefObject, useEffect, useState } from 'react';
import { inkOn, readable } from '../lib/make';
import { sfx } from '../lib/sound';
import { cx } from '../lib/util';
import type { Tool } from '../recipe/types';
import { markStyle, useLook } from '../screens/Home';
import { LineIcon } from '../ui/icons';
import { I } from '../ui/kit';
import { PushPage } from './PushPage';
import { useKind } from './Cover';
import { posterOf } from '../lib/units';

export type MenuRow = { icon: string; label: ReactNode; own?: boolean; press: () => void; /** One of the round buttons, under this name. */ short?: string };

export function menuColours(bg: string, acc: string): CSSProperties {
  const b = /^#[0-9a-f]{6}$/i.test(bg) && !/^#f[c-f]f[c-f]f[c-f]$/i.test(bg) ? bg : '#f2f2f7'; // (on plain white its white cards were not to be seen)
  const ink = inkOn(b);
  const light = ink === '#111111';
  // The card its rows stand on, as a colour of its own: the red of Remove must read on that, not on the page behind it (24 December 2026: on the
  // deep blue of Water it read at 3.7 to 1).
  const part = light ? 0.72 : 0.09;
  const card = '#' + [1, 3, 5].map((i) => Math.round(255 * part + parseInt(b.slice(i, i + 2), 16) * (1 - part)).toString(16).padStart(2, '0')).join('');
  return { ['--mcard' as string]: light ? `color-mix(in srgb, #fff 72%, ${b})` : `color-mix(in srgb, #fff 9%, ${b})`, ['--mcard2' as string]: light ? `color-mix(in srgb, #fff 86%, ${b})` : `color-mix(in srgb, #fff 17%, ${b})`, ['--mbg' as string]: b, ['--mink' as string]: ink, ['--macc' as string]: readable(acc || '#5b5b63', b, 3), ['--mbad' as string]: readable('#d92d20', card, 4.7) } as CSSProperties;
}

export function AppMenu({ tool, open, onClose, bg: now, rows, safe, undo, onReport, onRemove, note, foot, behind }: { behind: RefObject<HTMLElement | null>; tool: Tool; open: boolean; onClose: () => void; bg: string; rows: MenuRow[]; safe?: MenuRow; undo?: () => void; onReport: () => void; onRemove: () => void; note?: ReactNode; foot?: ReactNode }): ReactElement {
  const look = useLook(tool);
  // The colour it came in is the colour it keeps: what lies behind may change as the app goes on, and the menu changed with it (Julian's recording, 1 January 2027).
  const [bg, setBg] = useState(now);
  if (!open && bg !== now) setBg(now);
  const kind = useKind(tool);
  const art = posterOf(String(kind));
  // Its drawing is ready before the menu is asked for: fetched and unpacked only then, the sheet set out with an empty place in it (30 December 2026).
  useEffect(() => {
    if (!kind) return;
    const t = window.setTimeout(() => {
      const i = new Image();
      i.src = art;
      void i.decode?.().catch(() => undefined);
    }, 1200); // not while the app itself is still opening
    return () => window.clearTimeout(t);
  }, [kind, art]);
  const [round, list] = [rows.filter((r) => r.short), rows.filter((r) => !r.short)];
  const row = (r: MenuRow, i: number) => (
    <button key={i} type="button" className="mn-row" onClick={() => (sfx('tap'), r.press())}>
      <LineIcon name={r.icon} size={22} />
      <span data-own={r.own ? '' : undefined}>{r.label}</span>
      <I.next />
    </button>
  );
  return (
    <PushPage open={open} onClose={onClose} title="Settings" className="mn-sheet" style={menuColours(bg, look.acc)} behind={behind}>
      <div className="mn">
        <div className="mn-top">
          {kind ? (
            // our drawing of its kind, and the same drawing as light behind it (the first round's letter alone was "sparse and generic")
            <>
              <img className="mn-glow" src={art} alt="" decoding="sync" aria-hidden="true" />
              <img className="mn-art" src={art} alt="" decoding="sync" aria-hidden="true" />
            </>
          ) : (
            <span className="mn-mark h-mk" style={markStyle(look.acc)} aria-hidden="true">
              <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
                {look.mark}
                <i />
              </span>
            </span>
          )}
          <p className="mn-name" style={{ fontFamily: look.face }} aria-hidden="true" data-own>
            {tool.name}
          </p>
        </div>
        <div className="mn-round">
          {round.map((r) => (
            <button key={r.short} type="button" onClick={() => (sfx('tap'), r.press())} aria-label={typeof r.label === 'string' ? r.label : r.short}>
              <i>
                <LineIcon name={r.icon} size={22} />
              </i>
              {r.short}
            </button>
          ))}
          <button type="button" onClick={() => (sfx('tap'), onReport())} aria-label="Report this app">
            <i>
              <LineIcon name="flag" size={22} />
            </i>
            Report
          </button>
          {undo && (
            <button type="button" onClick={() => (sfx('tap'), undo())} aria-label="Undo the last change">
              <i>
                <I.undo />
              </i>
              Undo
            </button>
          )}
        </div>
        {note}
        <div className="mn-card">
          {list.map(row)}
          {safe && row(safe, 99)}
          <button type="button" className={'mn-row mn-bad'} onClick={() => (sfx('back'), onRemove())}>
            <I.trash />
            <span>Remove this app</span>
          </button>
        </div>
        {foot}
      </div>
    </PushPage>
  );
}
