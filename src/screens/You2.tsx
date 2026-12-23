// You, matched piece by piece to a real one (23 December 2026, Julian: "stop inventing"; "match spacing, sizes, layout and movement piece by
// piece"). Only with a switch on the web link, until he has looked (YOU in src/config.ts):
//   ?you=1   Cash App's account screen: a field of colour, a card, a sheet over it with one big number, white cards on that
//   ?you=2   the side screen of Apple's Journal: a colour card with a big number, a picture card, one group of plain rows
// What is theirs is the layout and the sizes, never their colours, words, pictures or marks. The colour and the picture are those of the
// person's own app, the one they opened last. Every row, switch and sentence is today's (You.tsx, YouStore.tsx), word for word, and does the
// same: tests/you2.py reads both and compares. Our measures beside theirs are in the same test.
import '../you2.css';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { STORE, STORE_VERSION, SUPPORT_URL, VERSION, YOU } from '../config';
import { CALM, paint } from '../lib/deep';
import { calm, usePull, usePushed, useTouched } from '../lib/glide';
import { factOf } from '../lib/fact';
import { conceptOf } from '../lib/make';
import { drawn, useAppPage, useKept } from '../lib/plans';
import { useHidden } from '../lib/report';
import { back, go, useRoute } from '../lib/router';
import { sfx } from '../lib/sound';
import { read, useStore, write } from '../lib/store';
import { useTools } from '../lib/tools';
import { trackScreen } from '../lib/track';
import { markOf } from '../lib/still';
import { BestThing, Cover, useBest, useKind } from '../pieces/Cover';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I } from '../ui/kit';
import { useLook } from './Home';
import { useCalmFrame } from './Journey';
import { Mine } from './Mine';
import { Page } from './Page';
import { Safe } from './Safe';
import { type Group, Rows, useGroups } from './You2Rows';

/** "All your mini apps" opens the list Apple asks for (Mine.tsx, row 3.5 of tests/launch.md). Where there is no such list yet, there is no
 *  button to it: that is the web link, until the list is for everybody (App.tsx opens it only in the App Store version). */
const MINE = STORE;

/** The pages inside You. They are the screens there were already, and come in over You here, so that a finger can take them away again. */
type In = 'mine' | 'safe' | 'terms' | 'rules';
const inside = (id: string | undefined): In | null => (STORE && (id === 'mine' || id === 'safe' || id === 'terms' || id === 'rules') ? id : null);

export function You2() {
  const route = useRoute();
  const tools = useTools();
  const leave = useCallback(() => back('you'), []);
  const { shown, leaving, page, under, shade } = usePushed<In>(inside(route.q.in), leave);
  const root = useRef<HTMLDivElement>(null);
  useTouched(root);
  // Counted as it was when each was a screen of its own (App.tsx).
  useEffect(() => {
    if (shown) trackScreen(shown === 'mine' || shown === 'safe' ? shown : 'page', { def: null, tools: tools.length });
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  // The screen behind a page is not there for a finger or for VoiceOver.
  useLayoutEffect(() => {
    if (under.current) under.current.inert = !!shown;
  }, [shown, under]);

  const open = (id: In) => go('you', { in: id });
  const groups = useGroups(open);
  const last = useLast(tools);
  const screen = { tools, last, groups, mine: MINE ? () => open('mine') : null };
  return (
    <div className={`scr y2 is-${YOU}`} ref={root}>
      <Calm />
      <div className="y2-under" ref={under}>
        {YOU === '2' ? <Journal {...screen} /> : <Cash {...screen} />}
      </div>
      {shown && (
        <>
          <div className="y2-shade" ref={shade} aria-hidden="true" />
          <div className={leaving ? 'y2-in is-leaving' : 'y2-in'} ref={page}>
            {shown === 'mine' ? <Mine /> : shown === 'safe' ? <Safe /> : <Page id={shown} />}
          </div>
        </>
      )}
    </div>
  );
}

/** Everything's black and white frame, put on before anything else here is measured. Left to the screen itself it came last, so the title and the
 *  switches were drawn once as they are without it, and then changed over in plain sight as You came in (seen on the film, frame by frame). */
function Calm() {
  useCalmFrame();
  return null;
}

/* ---------- what is true ---------- */

/** The app they opened last, or the newest. Never one they have reported. */
function useLast(tools: Tool[]): Tool | null {
  const id = useStore<string>('last-open', '');
  const newest = tools.slice().reverse();
  const one = newest.find((t) => t.id === id) || newest[0] || null;
  const hid = useHidden(one?.id || '');
  return one && !hid ? one : hid ? newest.find((t) => t !== one && t.def === 'app') || null : null;
}
const NOBODY = { id: '', def: 'app', name: '', look: {} } as unknown as Tool;

/** Its deep colour, and the lighter one of its card, for the styles. */
function usePaint(tool: Tool | null): React.CSSProperties {
  const look = useLook(tool || NOBODY);
  const page = useAppPage(tool?.id || '');
  const { field, card } = useMemo(() => {
    if (!tool || !look.app) return CALM;
    const all = conceptOf(page.slice(0, 1500)).colours;
    return paint(look.bg, [look.acc, ...all.slice(1).filter((x) => x !== look.acc)]);
  }, [tool, look.app, look.bg, look.acc, page]);
  return { ['--f1' as string]: field[0], ['--f2' as string]: field[1], ['--f3' as string]: field[2], ['--c1' as string]: card[0], ['--c2' as string]: card[1] };
}

/** Whether dark words stand on it: on the palest of its colours, as a picture's own ground runs from one to another. */
const pale = (c: string): boolean => {
  const [r, g, b] = (c.match(/rgb\(([^)]*)\)/)?.[1].match(/[\d.]+/g) || (/#([\da-f]{6})/i.exec(c)?.[1].match(/../g) || []).map((x) => String(parseInt(x, 16)))).map(Number);
  return b !== undefined ? r * 0.299 + g * 0.587 + b * 0.114 > 150 : /color\(srgb/.test(c) ? (c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/) || []).slice(1).reduce((n, x, i) => n + +x * [0.299, 0.587, 0.114][i], 0) > 0.6 : false;
};

const DAYS7 = 7 * 86400000;
type Screen = { tools: Tool[]; last: Tool | null; groups: Group[]; mine: (() => void) | null };

const openApp = (tool: Tool) => {
  sfx('tap');
  go('t/' + tool.id);
  window.setTimeout(() => write('last-open', tool.id), 700); // as from its card in the library
};

/** Something true about an app in a few words, from what is saved in it ("250 ml today", as in the library on trial: lib/fact.ts), or nothing when
 *  nothing is known, and for an app that can be locked. */
function useFact(tool: Tool): string {
  const kind = useKind(tool);
  const html = drawn(useKept(tool.id));
  const data = useStore<Record<string, unknown>>('d:' + tool.id, NOTHING);
  return (markOf(html, null, null) && factOf(kind as Parameters<typeof factOf>[0], data)) || '';
}
const NOTHING: Record<string, unknown> = {};

/** Up to three of their apps as covers, the last one opened in front, leaning on one another: never a grid (Apple's rule 2.5.8). */
function Covers({ tools, last }: { tools: Tool[]; last: Tool | null }) {
  const three = [last, ...tools.slice().reverse().filter((t) => t !== last)].filter((t): t is Tool => !!t).slice(0, 3);
  return (
    <span className="y2-covers" data-n={three.length} aria-hidden="true">
      {three.map((t) => (
        <Cover key={t.id} tool={t} />
      ))}
    </span>
  );
}

/** One app as their "Savings" card is: its name, one true thing large, a line, and on the right its picture. */
function AppCard({ tool, line }: { tool: Tool; line: string }) {
  const fact = useFact(tool);
  const idea = useLook(tool).idea.replace(/\.$/, '');
  return (
    <button type="button" className="y2-app" data-tap onClick={() => openApp(tool)} aria-label={`Open ${tool.name}. ${fact || idea}`}>
      <span className="y2-app-t">
        <b>{tool.name}</b>
        {fact ? <strong>{fact}</strong> : idea && <em>{idea}</em>}
        <span>{line}</span>
      </span>
      <span className="y2-app-p">
        <BestThing tool={tool} small />
      </span>
    </button>
  );
}

/* ---------- the big number ---------- */

// How the figures roll is NumberFlow's (0.6.2, MIT licence, (c) Maxwell Barvian; number-flow.barvian.me, packages/number-flow/src/lite.ts, read
// 23 December 2026): its 900 ms, its curve, and the quarter of a letter it fades in and out over. As there, a browser that does not know the curve
// just shows the number.
const ROLL = 'linear(0,.005,.019,.039,.066,.096,.129,.165,.202,.24,.278,.316,.354,.39,.426,.461,.494,.526,.557,.586,.614,.64,.665,.689,.711,.731,.751,.769,.786,.802,.817,.831,.844,.856,.867,.877,.887,.896,.904,.912,.919,.925,.931,.937,.942,.947,.951,.955,.959,.962,.965,.968,.971,.973,.976,.978,.98,.981,.983,.984,.986,.987,.988,.989,.99,.991,.992,.992,.993,.994,.994,.995,.995,.996,.996,.9963,.9967,.9969,.9972,.9975,.9977,.9979,.9981,.9982,.9984,.9985,.9987,.9988,.9989,1)';
const rolls = (): boolean => !calm() && typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 1)');
const SEEN = 'you-count'; // how many apps the number last said, so that it only counts up to what is new
/** The number of apps. The first time, and after there are more, its figures roll up to it, once. */
function Count({ n }: { n: number }) {
  const [from] = useState(() => {
    const v = read<number>(SEEN, 0);
    return typeof v === 'number' && v >= 0 && v < n && rolls() ? v : n;
  });
  const box = useRef<HTMLSpanElement>(null);
  const [rolling, setRolling] = useState(from !== n);
  useEffect(() => {
    write(SEEN, n);
    if (!rolling || !box.current) return;
    const cols = [...box.current.querySelectorAll<HTMLElement>('.y2-roll')];
    const runs = cols.map((c) =>
      c.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(0, ${(-100 * (c.children.length - 1)) / c.children.length}%, 0)` }], {
        duration: 900,
        easing: ROLL,
        fill: 'both',
      }),
    );
    if (!runs.length) return setRolling(false);
    runs[runs.length - 1].onfinish = () => setRolling(false);
    return () => runs.forEach((r) => r.cancel());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const now = String(n);
  const was = String(from).padStart(now.length, '0');
  // Each figure is where it will stay from the start, and only what rolls past in it moves.
  return (
    <span className="y2-n" ref={box}>
      {rolling
        ? [...now].map((d, i) => {
            const [a, b] = [+was[i], +d];
            const end = b < a || (i > 0 && i === now.length - 1 && now.length > was.replace(/^0+/, '').length) ? b + 10 : b;
            return (
              <span key={i} className="y2-fig">
                <span>{d}</span>
                <span className="y2-roll" aria-hidden="true">
                  {Array.from({ length: end - a + 1 }, (_, j) => (
                    <i key={j}>{(a + j) % 10}</i>
                  ))}
                </span>
              </span>
            );
          })
        : now}
    </span>
  );
}

function Foot() {
  return (
    <p className="y2-foot">
      <span>Version {STORE ? STORE_VERSION : VERSION}</span>
    </p>
  );
}

function BackBtn() {
  return (
    <button type="button" className="y2-back" aria-label="Back" data-tap onClick={() => (sfx('back'), go(''))}>
      <span aria-hidden="true">
        <I.back />
      </span>
      <span aria-hidden="true">
        <I.back />
      </span>
    </button>
  );
}

/* ---------- 1. a sheet over a card ---------- */

function Cash({ tools, last, groups, mine }: Screen) {
  const colours = usePaint(last);
  const list = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false); // the sheet's first words have gone up to the bar
  usePull(list, sheet);
  const onScroll = () => {
    const l = list.current;
    const s = sheet.current;
    if (l && s && bar.current) setUp(l.scrollTop > s.offsetTop + 28 - bar.current.offsetHeight);
  };
  const n = tools.length;
  const opened = useStore<string>('last-open', '') === last?.id;
  const next = tools.slice().reverse().find((t) => t !== last && t.def === 'app');
  return (
    <div className={`y2-page${up ? ' is-up' : ''}${last ? '' : ' is-calm'}`} style={colours}>
      <div className="y2-field" aria-hidden="true" />
      <div className="y2-list" ref={list} onScroll={onScroll} tabIndex={-1}>
        {last ? (
          <button type="button" className="y2-card" data-tap onClick={() => openApp(last)} aria-label={'Open ' + last.name}>
            {/* What shows at rest is its colour and its name, as their card shows a colour and a number; pulled down, there is the app. */}
            <span className="y2-pic">
              <BestThing tool={last} />
            </span>
            <span className="y2-chip">
              <i aria-hidden="true" />
              <span>{last.name}</span>
            </span>
          </button>
        ) : (
          <span className="y2-card is-none" aria-hidden="true">
            <span className="y2-brand">
              Everything<i />
            </span>
          </span>
        )}
        <div className="y2-sheet" ref={sheet}>
          <button type="button" className="y2-top" data-tap onClick={() => (sfx('tap'), go(''))} aria-label={`Your apps, ${n}. Back to your apps`}>
            <span className="y2-label">
              Your apps
              <I.next />
            </span>
            <Count n={n} />
            <Covers tools={tools} last={last} />
          </button>
          <div className="y2-two">
            {mine && (
              <button type="button" data-tap onClick={() => (sfx('tap'), mine())}>
                All your mini apps
              </button>
            )}
            <a data-tap href={SUPPORT_URL} target="_blank" rel="noreferrer">
              Help
            </a>
          </div>
          {last && <AppCard tool={last} line={opened ? 'Last opened' : 'Newest'} />}
          {next && <AppCard tool={next} line={next.made > Date.now() - DAYS7 ? 'Added this week' : 'One of yours'} />}
          <Rows groups={groups} />
          <Foot />
        </div>
      </div>
      <div className="y2-bar" ref={bar}>
        <BackBtn />
        <h1>You</h1>
      </div>
    </div>
  );
}

/* ---------- 2. two cards and a group ---------- */

function Journal({ tools, last, groups, mine }: Screen) {
  const colours = usePaint(last);
  const list = useRef<HTMLDivElement>(null);
  const all = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false);
  const opened = useStore<string>('last-open', '') === last?.id;
  usePull(list, all);
  const n = tools.length;
  const best = useBest(last || NOBODY);
  const darkWords = pale(best.bg);
  // One long group of rows, as there: the list of them first, then every switch. The pages follow, and
  // what deletes stands alone.
  const plan = groups.filter((g) => g[0].id === 'plan');
  const rest = groups.filter((g) => g[0].id !== 'plan');
  const long = rest.slice(0, -2).flat();
  const rows: Group[] = [...plan, [...(mine ? [{ id: 'mine', title: 'All your mini apps', icon: 'list', tint: '#0a84ff', press: mine, extra: true }] : []), ...long], ...rest.slice(-2)];
  return (
    <div className={`y2-page${up ? ' is-up' : ''}`} style={colours}>
      <div className="y2-list" ref={list} onScroll={() => list.current && setUp(list.current.scrollTop > 8)} tabIndex={-1}>
        <div className="y2-all" ref={all}>
          <button type="button" className="y2-tile is-count" data-tap onClick={() => (sfx('tap'), go(''))} aria-label={`Your apps, ${n}, on this phone. Back to your apps`}>
            <span className="y2-tile-l">
              <span className="y2-name">Your apps</span>
              <span className="y2-glow">
                <Count n={n} />
              </span>
              <span className="y2-under-n">
                On this <i>phone</i>
              </span>
            </span>
            <Covers tools={tools} last={last} />
          </button>
          {last ? (
            <button type="button" className={`y2-tile is-pic${darkWords ? ' is-pale' : ''}`} style={best.bg ? { ['--y2-ground' as string]: best.bg } : undefined} data-tap onClick={() => openApp(last)} aria-label={'Open ' + last.name}>
              <span className="y2-pic">
                <BestThing tool={last} small />
              </span>
              <span className="y2-tile-l">
                <span className="y2-name">{last.name}</span>
                <span className="y2-when">
                  <LineIcon name={opened ? 'clock' : 'sparkle'} size={17} />
                  {opened ? 'Last opened' : 'Newest'}
                </span>
              </span>
            </button>
          ) : null}
          <h2 className="y2-head">Settings</h2>
          <Rows groups={rows} />
          <Foot />
        </div>
      </div>
      <div className="y2-bar">
        <BackBtn />
        <h1>You</h1>
      </div>
    </div>
  );
}
