// A plain reader for our own pages inside the app (22 December 2026, rows 3.4 and 5.9 of tests/launch.md): the Terms of Use and the
// Content rules, #/page/terms and #/page/rules. The App Store version only. It sends nothing and asks for nothing, so it opens
// before the age question too (App.tsx), from the line there that says what an answer accepts.
import { dayWay } from '../lib/units';
import '../you.css';
import type { ReactNode } from 'react';
import { VERSION } from '../config';
import { EMAIL } from '../lib/contact';
import { helped } from '../lib/help';
import { back } from '../lib/router';
import { TERMS_VERSION } from '../lib/terms';
import { HELP } from '../pages/help';
import { RULES } from '../pages/rules';
import { TERMS } from '../pages/terms';
import { I, IconBtn } from '../ui/kit';
import { useCalmFrame } from './Journey';

export type PageWords = { title: string; parts: ({ h: string } | { p: string } | { ul: string[] })[] };
export type PageId = 'terms' | 'rules' | 'help';
const PAGES: Record<PageId, PageWords> = { terms: TERMS, rules: RULES, help: HELP };
export const isPage = (id: string | undefined): id is PageId => id === 'terms' || id === 'rules' || id === 'help';

// Our address, and the numbers to ring, can be tapped wherever they stand.
const LINKS: Record<string, string> = { [EMAIL]: 'mailto:' + EMAIL + '?body=' + encodeURIComponent('\n\n\nEverything ' + VERSION), '116 123': 'tel:116123', '0800 1111': 'tel:08001111', '988': 'tel:988', '911': 'tel:911' };
const rich = (text: string): ReactNode[] =>
  text.split(new RegExp(`(${Object.keys(LINKS).join('|').replace(/\./g, '\\.')})`)).map((x, i) =>
    LINKS[x] ? (
      <a key={i} href={LINKS[x]}>
        {x}
      </a>
    ) : (
      x
    ),
  );

/** The words alone, for a screen or a sheet. */
export function PageText({ id }: { id: PageId }) {
  const day = new Date(TERMS_VERSION + 'T12:00:00').toLocaleDateString(dayWay(), { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="pg-text" tabIndex={0} role="group" aria-label={PAGES[id].title}>
      {id !== 'help' && <p className="pg-day">Last changed on {day}</p>}
      {PAGES[id].parts.map((x, i) =>
        'h' in x ? (
          <h2 key={i}>{x.h}</h2>
        ) : 'p' in x ? (
          <p key={i}>{rich(helped(x.p))}</p>
        ) : (
          <ul key={i}>
            {x.ul.map((t) => (
              <li key={t}>{rich(t)}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

export function Page({ id }: { id: PageId }) {
  useCalmFrame();
  return (
    <div className="scr you pg">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => back()}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">{PAGES[id].title}</h1>
      </div>
      <PageText id={id} />
    </div>
  );
}
