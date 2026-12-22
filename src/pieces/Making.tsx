// Two small things on the first screen of the App Store version (22 December 2026, lib/making.ts): the line by the box when an
// app cannot be made just now, and the way in to the ready-made apps, which open whatever the server says.
import '../making.css';
import { useState } from 'react';
import { NATIVE } from '../config';
import { holdWish } from '../lib/make';
import { readyOpen } from '../lib/plan';
import type { Making } from '../lib/making';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { BlockedSheet } from './No';

const READY = 'Ready now still works.';
const AGAIN = 'It tries again by itself. ' + READY;
const TOMORROW = 'It starts again tomorrow. ' + READY;
const WHY: Record<string, [why: string, then: string]> = {
  network: ['No connection, so no new app just yet.', AGAIN],
  server: ['A new app can’t be made at the moment.', AGAIN],
  off: ['Making new apps is paused for now.', AGAIN],
  budget: ['No more new apps can be made today.', TOMORROW],
  code_limit: ['No more new apps can be made today.', TOMORROW],
  device_limit: ['This phone has made all it can today.', TOMORROW],
  blocked: ['You can’t make new apps on this phone.', 'The ones you have are kept. ' + READY],
  no_code: NATIVE ? ['Making new apps is paused for now.', AGAIN] : ['This link cannot make new apps.', READY], // there is no link in the iPhone app
};

/** Why not, what happens next, and what still works. Nothing at all while an app can be made. */
export function MakingLine({ making }: { making: Making }) {
  const [open, setOpen] = useState(false); // our email, for a phone that is blocked and thinks it should not be
  if (!making.why) return null;
  const [why, then] = WHY[making.why] || WHY.server;
  return (
    <>
      <p className={cx('mg-line', making.trying && 'is-trying')} role="status">
        <b>{why}</b> {making.trying ? 'Trying again now.' : readyOpen() ? then : then.replace(READY, '').trim()}
        {making.why === 'blocked' && (
          <>
            {' '}
            <button type="button" className="sh-link sh-in" onClick={() => setOpen(true)}>
              Why?
            </button>
          </>
        )}
      </p>
      {making.why === 'blocked' && <BlockedSheet open={open} onClose={() => setOpen(false)} carry="Carry on" />}
    </>
  );
}

/** "Ready now", in the corner of the first screen. What they had typed goes with them, and starts the search there. */
export function ReadyWay({ typed }: { typed: string }) {
  return (
    <button
      type="button"
      className="mg-ready"
      onClick={() => {
        sfx('tap');
        track('first_ready', { v: '' });
        if (typed.trim()) holdWish(typed.trim().slice(0, 1200));
        go('ready');
      }}
    >
      <span>
        Ready now
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </span>
    </button>
  );
}
