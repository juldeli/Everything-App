// Where a link to a mini app comes in (`#/m`, lib/links.ts, 22 December 2026, row 3.6 of tests/launch.md). While what it names is being
// opened there is nothing to see, and it takes a moment. When it names nothing on this phone, this page says so: an app somebody made
// lives on their phone and nowhere else, so a link can only ever open it there.
import '../sheets.css';
import { useEffect, useRef, useState } from 'react';
import { follow } from '../lib/links';
import { back, go, takeLink } from '../lib/router';
import { I, IconBtn, Slab } from '../ui/kit';
import { useCalmFrame } from './Journey';

export function Private() {
  const [name] = useState(takeLink);
  const begun = useRef(false); // once, however often React runs this
  useCalmFrame();
  useEffect(() => {
    if (!name || begun.current) return;
    begun.current = true;
    void follow(name, true);
  }, [name]);
  if (name) return <div className="scr" />;
  return (
    <div className="scr you">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => back('')}>
          <I.back />
        </IconBtn>
      </div>
      <div className="scr-body">
        <div className="sh-mid">
          <h1 className="sh-say">This mini app is private.</h1>
          <p style={{ textWrap: 'balance' }}>It lives only on the phone it was made on.</p>
          <Slab tone="acc" size="lg" onClick={() => go('ready', undefined, true)}>
            See the apps you can open
          </Slab>
        </div>
      </div>
    </div>
  );
}
