// The next seven days of a daily reminder: a day tapped is torn off like a page of a tear-off calendar, and the reminder stays away that day only
// (31 December 2026, Julian: take what fits from @peterdev934; "Skip one alarm. Keep the rest." and "Skip tomorrow's alarm without turning it off",
// both in design/motion-sources.md). Every other day it comes as before; Undo, or a tap on the moon, puts the day back.
import { useState } from 'react';
import { haptic, nextDays, type Reminder, skipReminder, skipsOf } from '../lib/native';
import { dayWay } from '../lib/units';
import { toast } from '../ui/kit';

export function SkipDays({ tool, at }: { tool: { id: string; name: string }; at: Reminder }) {
  const [was, setWas] = useState<string[] | null>(null); // what was skipped before the last tap, for Undo
  const [moved, setMoved] = useState<string[]>([]); // only a day that was touched moves: the strip stands still as the sheet comes up
  const days = nextDays(at, 8);
  const off = skipsOf(at);
  const next = days.find((d) => !off.includes(d.day))!;
  const today = nextDays({ h: 24, m: 0 }, 2).map((d) => d.day);
  const say = (d: { day: string; at: Date }): string => (d.day === today[0] ? 'today' : d.day === today[1] ? 'tomorrow' : d.at.toLocaleDateString(dayWay(), { weekday: 'long' }));
  const put = (skip: string[], undo: string[] | null, touched: string[]) => {
    void haptic('light');
    setMoved((m) => [...new Set([...m, ...touched])]);
    setWas(undo);
    void skipReminder(tool, skip).then((ok) => ok || toast('That didn’t reach your phone. Try again'));
  };
  const flip = (day: string) => put(off.includes(day) ? off.filter((x) => x !== day) : [...off, day], off, [day]);
  const near = say(next);
  return (
    <div className="sk">
      <div className="sk-days" role="group" aria-label="The next seven days">
        {days.slice(0, 7).map((d) => (
          <button key={d.day} type="button" className={'sk-day' + (off.includes(d.day) ? ' is-off' : '') + (d.day === next.day ? ' is-next' : '') + (moved.includes(d.day) ? ' is-moved' : '')} aria-pressed={off.includes(d.day)} aria-label={`Skip ${d.at.toLocaleDateString(dayWay(), { weekday: 'long', day: 'numeric', month: 'long' })}`} onClick={() => flip(d.day)}>
            <span className="sk-under" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M20 14.2A8.4 8.4 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2Z" fill="currentColor" />
              </svg>
              <i>{d.at.toLocaleDateString(dayWay(), { weekday: 'short' })}</i>
            </span>
            <span className="sk-leaf" aria-hidden="true">
              <i>{d.at.toLocaleDateString(dayWay(), { weekday: 'short' })}</i>
              <b>{d.at.getDate()}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="sk-foot">
        <p aria-live="polite">
          <span>Next reminder</span>
          <b key={next.day}>{near[0].toUpperCase() + near.slice(1)}, {next.at.toLocaleDateString(dayWay(), { day: 'numeric', month: 'long' })}</b>
        </p>
        {was ? (
          <button type="button" className="sk-do" onClick={() => put(was, null, [...was, ...off])}>
            Undo
          </button>
        ) : (
          next.day !== days[7].day && (
            <button type="button" className="sk-do" onClick={() => flip(next.day)}>
              Skip {near}
            </button>
          )
        )}
      </div>
    </div>
  );
}
