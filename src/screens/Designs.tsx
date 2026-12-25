// "Pick its look" with finished pages (?designs=1, 25 December 2026; Julian's yes, step 1 of the human-made screens). Each card is the app itself, drawn small
// and still, never a drawing of one. The one picked opens as it will be used. The row is measured in the plan's draft: cards 204 by 442, corner 28, 10 apart.
import '../designs.css';
import { useMemo, useState } from 'react';
import { SHOW_DESIGNS, TESTER, TRY_KEY } from '../config';
import { fontById } from '../lib/fonts';
import { peekDoc } from '../lib/make';
import { SHOWN, idOf } from '../lib/designs-show';
import { pageFor } from '../lib/plans';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { read } from '../lib/store';
import { useTools } from '../lib/tools';
import { cx } from '../lib/util';
import { useCalmFrame } from './Journey';

const SAYS = {
  1: ['Pick its look', 'Each one is a finished app. Open it and try it.', 'Use this look'],
  2: ['Ten the AI filled in', 'Each from one line, in five seconds, for 2 cents.', 'Open it'],
  4: ['New designs', 'Only you have these. Nothing you change is kept.', 'Open it'],
  3: ['New first screens', 'Four of our own apps, redrawn. Open one and try it.', 'Open it'],
}[SHOW_DESIGNS || 1];

let last = ''; // the one picked, for when they come back from it

function Card({ id, say, on, pick }: { id: string; say: string; on: boolean; pick: () => void }) {
  const doc = useMemo(() => peekDoc(pageFor(id), read<Record<string, unknown>>('d:' + id, {}), undefined, null, fontById(read<string | null>('app-font:' + id, null)), null, { head: '<style>:root{--safe-top:47px!important}</style>' }), [id]);
  return (
    <button type="button" className={cx('ds-card', on && 'is-on')} role="radio" aria-checked={on} aria-label={say} onClick={pick}>
      <span className="ds-pic" data-phone>
        <iframe title="" sandbox="allow-scripts" tabIndex={-1} srcDoc={doc} aria-hidden="true" />
      </span>
      <span className="ds-name">{say}</span>
    </button>
  );
}

export default function Designs() {
  useCalmFrame();
  const tools = useTools();
  const list = SHOWN.filter(([n]) => tools.some((t) => t.id === idOf(n)));
  const [on, setOn] = useState(last || list[0]?.[0] || '');
  const pick = (n: string): void => {
    sfx('pick');
    last = n;
    setOn(n);
  };
  return (
    <div className="scr ds">
      <h1 className="ds-h">{SAYS[0]}</h1>
      <p className="ds-p">{SAYS[1]}</p>
      {list.length ? (
        <div className="ds-row" role="radiogroup" aria-label="Looks">
          {list.map(([n, say]) => (
            <Card key={n} id={idOf(n)} say={say} on={on === n} pick={() => pick(n)} />
          ))}
        </div>
      ) : (
        <p className="ds-p">They did not load. Check your signal and open the link again.</p>
      )}
      <div className="ds-foot">
        <button type="button" className="ds-go" disabled={!on} onClick={() => ((last = on), go('t/' + idOf(on)))}>
          {SAYS[2]}
        </button>
        {TESTER && (
          <button type="button" className="ds-back" onClick={() => (sessionStorage.removeItem(TRY_KEY), location.reload())}>
            Back to my apps
          </button>
        )}
      </div>
    </div>
  );
}
