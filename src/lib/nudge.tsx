// Nudges. A web page cannot send a notification while it is closed, so the
// nudge goes into the phone's own calendar as a repeating reminder that links
// back to the app. In the App Store version this becomes a real notification.
import { useState } from 'react';
import { Sheet, Slab } from '../ui/kit';
import { track } from './track';

const HOURS = { am: 8, noon: 13, pm: 20 } as const;
export type NudgeAt = keyof typeof HOURS | 'none';
const WORD = { am: '8 in the morning', noon: '1 in the afternoon', pm: '8 in the evening' } as const;

const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const esc = (s: string) => s.replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');

function times(at: keyof typeof HOURS): { start: Date; end: Date } {
  const start = new Date();
  start.setHours(HOURS[at], 0, 0, 0);
  if (start.getTime() < Date.now()) start.setDate(start.getDate() + 1);
  return { start, end: new Date(start.getTime() + 5 * 60000) };
}

export function icsFor(title: string, at: keyof typeof HOURS, weekdays: boolean, url: string): string {
  const { start, end } = times(at);
  const rule = weekdays ? 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : 'FREQ=DAILY';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Everything//Nudge//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@everything`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `RRULE:${rule}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc('Open it: ' + url)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function googleLink(title: string, at: keyof typeof HOURS, weekdays: boolean, url: string): string {
  const { start, end } = times(at);
  const rule = weekdays ? 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : 'RRULE:FREQ=DAILY';
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, recur: rule, details: 'Open it: ' + url });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}

/** A one-line card that offers to put the nudge in the phone's calendar. */
export function NudgeCard({ title, at, weekdays, def, onDone }: { title: string; at: NudgeAt; weekdays?: boolean; def: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  if (at === 'none') return null;
  const url = location.href.split('#')[0] + location.hash;
  const ics = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(icsFor(title, at, !!weekdays, url));
  const done = (via: string) => {
    track('nudge_added', { def, via, at });
    setOpen(false);
    onDone();
  };
  return (
    <>
      <div className="hb-nudge">
        <span>Get a nudge at {WORD[at]}?</span>
        <Slab size="sm" tone="acc" onClick={() => setOpen(true)}>
          Set it
        </Slab>
        <Slab size="sm" tone="flat" sound="back" onClick={onDone} aria-label="No thanks">
          No
        </Slab>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Put the nudge in your calendar">
        <p className="muted">It repeats {weekdays ? 'every weekday' : 'every day'} at {WORD[at]} and links back here. Pick the calendar you use.</p>
        <a className="k-slab sz-lg is-acc" href={ics} download="nudge.ics" onClick={() => done('ics')}>
          Apple Calendar or Outlook
        </a>
        <a className="k-slab sz-lg" href={googleLink(title, at, !!weekdays, url)} target="_blank" rel="noopener noreferrer" onClick={() => done('google')}>
          Google Calendar
        </a>
      </Sheet>
    </>
  );
}
