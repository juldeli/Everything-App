// The line by the first screen's box when an app cannot be made just now (the App Store version, 22 December 2026, lib/making.ts). It ends
// in the way to the apps that open whatever the server says. Until 23 December 2026 that way was a button in the corner, "Ready now", on the
// screen all the time (Julian: "Do we need that?"): now it is there only while nothing can be made.
import '../making.css';
import { useState } from 'react';
import { NATIVE } from '../config';
import { holdWish } from '../lib/make';
import { readyOpen } from '../lib/plan';
import { DAYS, startsAgain } from '../lib/ai';
import type { Making } from '../lib/making';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { read } from '../lib/store';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { BlockedSheet } from './No';

const AGAIN = 'It tries again by itself.';
const WHY: Record<string, [why: string, then: string]> = {
  network: ['No connection, so no new app just yet.', AGAIN],
  server: ['A new app can’t be made at the moment.', AGAIN],
  credit: ['New apps are taking longer than usual.', 'We’ll make yours as soon as we can.'],
  off: ['Making new apps is paused for now.', AGAIN],
  budget: ['No more new apps can be made today.', ''],
  address: ['This connection has made all it can today.', ''],
  code_limit: ['No more new apps can be made today.', ''],
  device_limit: ['This phone has made all it can today.', ''],
  old: ['Please update Everything to make new apps.', 'The ones you have still work.'], // our server says so (lib/ai.ts)
  blocked: ['You can’t make new apps on this phone.', 'The ones you have are kept.'],
  no_code: NATIVE ? ['Making new apps is paused for now.', AGAIN] : ['This link cannot make new apps.', ''], // there is no link in the iPhone app
};

/** Why not, what happens next, and, where `typed` says what is in the box, the way to what still opens, with those words. Nothing at all
 *  while an app can be made. */
export function MakingLine({ making, typed }: { making: Making; typed?: string }) {
  const [open, setOpen] = useState(false); // our email, for a phone that is blocked and thinks it should not be
  if (!making.why) return null;
  const [why, next] = WHY[making.why] || WHY.server;
  const then = DAYS.includes(making.why) ? `It starts again ${startsAgain()}.` : next;
  return (
    <>
      <p className={cx('mg-line', making.trying && 'is-trying')} role="status">
        <b>{why}</b> {making.trying ? 'Trying again now.' : then}
        {making.why === 'old' && !making.trying && /^\d+$/.test(read<string>('update-id', '')) && (
          <>
            {' '}
            <a className="sh-link sh-in" href={`https://apps.apple.com/app/id${read<string>('update-id', '')}`} target="_blank" rel="noreferrer">
              Update
            </a>
          </>
        )}
        {making.why === 'blocked' && (
          <>
            {' '}
            <button type="button" className="sh-link sh-in" onClick={() => setOpen(true)}>
              Why?
            </button>
          </>
        )}
        {typed !== undefined && !making.trying && readyOpen() && (
          <>
            {' '}
            <button
              type="button"
              className="sh-link sh-in mg-list"
              onClick={() => {
                sfx('tap');
                track('first_ready', { v: '' });
                if (typed.trim()) holdWish(typed.trim().slice(0, 1200));
                go('ready');
              }}
            >
              See apps that still open
            </button>
          </>
        )}
      </p>
      {making.why === 'blocked' && <BlockedSheet open={open} onClose={() => setOpen(false)} carry="Carry on" />}
    </>
  );
}
