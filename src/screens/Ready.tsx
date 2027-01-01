// The shelf (22 December 2026): the ready-made apps without the AI. Somebody with no signal, a server that is slow, full or
// off, a "Not now" to the AI question, or an age under 13 (an Apple reviewer among them) used to find almost nothing here
// but the older tap builder: the 32 apps made by hand ship inside the app, yet only the AI's first step could choose one.
// Here they are as a plain list, in the groups people think in, with a search that reads plain words on the phone
// (lib/match.ts). One tap makes one the way the journey does (the same places, name and look, every part switched on) and
// opens it: no question, no wait, no server.
// Always a list: never a grid of icons with names under them, which reads as a second home screen (Apple's rule 2.5.8),
// and never a "Get" or an "Open" beside each, which reads as a shop (3.2.2).
import '../ready.css';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { STORE } from '../config';
import { DAYS, askAgain, needsCare, useAi, useAiWhy } from '../lib/ai';
import { oneFirst } from '../lib/making';
import { GROUPS, type Match, match, matchSent, shelfOn } from '../lib/match';
import { appHtml, closeOf, conceptOf, holdWish, nearestHue, pageOf, saveAppAccent, saveAppBrought, saveAppFont, saveAppHtml, saveAppSetup, takeWish } from '../lib/make';
import { MODEL_CARD, type ModelId, cardOf, loadModel, retitle } from '../lib/models';
import { helpWay } from '../lib/help';
import { plainly } from '../lib/ours';
import { HelpAbroad, QuietHelp } from '../pieces/No';
import { type AppsOff, OFF_KEY, modelIsOff } from '../lib/off';
import { isReady, payOn, readyNeedsPlan } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { getTools, saveTool, useTools } from '../lib/tools';
import { modelIdOf } from '../lib/tour';
import { SETTINGS0, type Settings, getSettings, track, MAKE_FROM, tooYoung } from '../lib/track';
import { cx, uid } from '../lib/util';
import { checkTool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { I, Slab, toast } from '../ui/kit';
import { LibIcon, YouButton, markStyle } from './Home';
import { useCalmFrame } from './Journey';

// Left off for somebody who said they are under 13 (22 December 2026): eating less, weight and going without food (the calorie
// app says itself that it is for 13 and over); quitting, which lists grown-up habits; pregnancy; and the morning brief, which
// is made of lookups, and nothing is looked up for them. A safe default until Julian says otherwise.
export const NOT_UNDER_13: readonly ModelId[] = ['calories', 'weight', 'fasting', 'quit', 'pregnancy', 'brief'];
// And for 13 to 17, the three the AI will not make for them either (ADULTS in the server's rules): goals for losing weight and
// going without food. An app they have already stays theirs.
export const NOT_UNDER_18: readonly ModelId[] = ['calories', 'weight', 'fasting'];

/** Which of the ready-made apps they already have, and the app it is: tapping it again opens theirs, never a second,
 *  empty one with nothing of theirs in it. The newest, if there are two. */
export function mineOf(tools: { id: string; def: string }[]): Map<ModelId, string> {
  const out = new Map<ModelId, string>();
  for (const t of tools) {
    const id = t.def === 'app' ? modelIdOf(appHtml(t.id)) : null;
    if (id) out.set(id, t.id);
  }
  return out;
}

/** Makes a ready-made app and says where it is, or '' when its page could not be loaded (never in the iPhone app, where
 *  every page is already on the phone). Saved exactly as the journey saves one (screens/Journey.tsx), in its own look. */
export async function makeReady(model: ModelId): Promise<string> {
  const page = await loadModel(model);
  if (!page) return '';
  const id = uid();
  const card = cardOf(model);
  const html = retitle(closeOf(pageOf(page)), card.name);
  const tool = checkTool({
    v: 1,
    id,
    def: 'app',
    name: card.name,
    look: { hue: nearestHue(conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: Math.floor(Math.random() * 8) },
    made: Date.now(),
    a: {},
    o: { given: card.name }, // the name is ours, not one they typed
    cfg: { kind: 'app', wish: card.ask },
  });
  if (!tool.ok) return '';
  saveAppHtml(id, html);
  saveAppSetup(id, {});
  saveAppBrought(id, []);
  saveAppFont(id, '');
  saveAppAccent(id, '');
  saveTool(tool.tool);
  // Which app, and nothing they typed to find it.
  track('app_make', { stage: 'done', kind: 'ready', model });
  return id;
}

/** The words once they have stopped typing for a moment: nobody is told "nothing does that" half way through a word. */
function useLeftAlone(text: string): boolean {
  const [calm, setCalm] = useState(text);
  useEffect(() => {
    const id = window.setTimeout(() => setCalm(text), 700);
    return () => window.clearTimeout(id);
  }, [text]);
  return calm === text;
}

/** No AI because it could not be reached: asked again when the signal comes back or they return to the app, so the way
 *  back to describing an app is there as soon as it works. At most every 20 seconds. */
function useAiAgain(ai: boolean): void {
  useEffect(() => {
    if (ai || !getSettings().invite || tooYoung()) return;
    let last = 0;
    const again = () => {
      if (document.hidden || !navigator.onLine || Date.now() - last < 20000) return;
      last = Date.now();
      void askAgain(); // nothing changes until there is an answer
    };
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => {
      window.removeEventListener('online', again);
      document.removeEventListener('visibilitychange', again);
    };
  }, [ai]);
}

/**
 * For the first screen (Home.tsx): the shelf takes its place when there is no AI, and stays until they leave it, so an AI
 * that comes back never swaps the page under their thumb. What they were typing in the "Make me a…" box, if anything, comes
 * with them: the words to start the search with, or null while the first screen is as it was.
 */
export function useShelf(need: boolean): string | null {
  const [words, setWords] = useState<string | null>(null);
  // Read while the first screen is still there; a moment later it is gone, and what was in its box with it.
  if (need && words === null && shelfOn()) setWords(document.querySelector<HTMLTextAreaElement>('.h-start .h-box')?.value.trim() || '');
  return words;
}

/** The six at the top of the App Store version's list: what most people keep first. */
/** What they typed, two lines of it at most: a long wish ends after a whole word. */
const brief = (t: string): string => {
  const s = t.trim().replace(/\s+/g, ' ');
  return s.length > 80 ? s.slice(0, 78).replace(/[\s,.;:]*\S*$/, '') + '…' : s;
};
const FIRST_SIX: readonly ModelId[] = ['todo', 'budget', 'habits', 'shopping', 'focus', 'water'];
let wide = false; // "See all 32" was tapped: still open when they come back from an app

/** How many of ours this person has to choose from: 32 for an adult. */
export function useHowMany(): number {
  const { age } = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const offList = useStore<AppsOff>(OFF_KEY, null);
  const not = age === 'u13' ? NOT_UNDER_13 : age === 'teen' ? NOT_UNDER_18 : [];
  return GROUPS.flatMap((g) => g.ids).filter((id) => !not.includes(id) && !modelIsOff(id, offList)).length;
}
/** The whole list, from the first screen or the library (30 December 2026: an adult found it only by saying no to the question about Claude). */
export const seeAll = (): void => {
  sfx('tap');
  wide = true;
  go('ready');
};

/** A row in the App Store version: a name and what it is for, as in iPhone Settings. No coloured letter and no arrow, because Apple read the page
 *  as a shop of other people's apps (guideline 4.7, 29 December 2026). */
function PlainRow({ id, mine, busy, onTap }: { id: ModelId; mine: boolean; busy: boolean; onTap: (id: ModelId) => void }) {
  const c = cardOf(id);
  return (
    <button type="button" className={cx('rd-row rd-plain', busy && 'is-busy')} data-model={id} onClick={() => onTap(id)}>
      <span className="rd-text">
        <span className="rd-name">
          <b>{c.name}</b>
          {mine && <span className="rd-mine">Yours</span>}
        </span>
        <span className="rd-line">{c.line}</span>
      </span>
    </button>
  );
}

function Row({ id, mine, busy, onTap }: { id: ModelId; mine: boolean; busy: boolean; onTap: (id: ModelId) => void }) {
  const c = cardOf(id);
  return (
    <button type="button" className={cx('rd-row', busy && 'is-busy')} data-model={id} onClick={() => onTap(id)}>
      {/* The app's own mark in its own colour, as in the library: its first letter and a dot. */}
      <span className="rd-mark h-mk" style={markStyle(c.acc)} aria-hidden="true">
        <span className="h-icon2-mark">
          {c.name.charAt(0)}
          <i />
        </span>
      </span>
      <span className="rd-text">
        <span className="rd-name">
          <b>{c.name}</b>
          {mine && <span className="rd-mine">Yours</span>}
        </span>
        <span className="rd-line">{c.line}</span>
      </span>
      <span className="rd-next">
        <I.next />
      </span>
    </button>
  );
}

/** What is plainly one of ours is no "nearest" one: "keep an eye on my subscriptions" was told that none of these does exactly that (26 December 2026). */
const sureOf = (m: Match, id: ModelId | null): Match => (id && !m.care && !m.sure ? { ...m, ids: [id, ...m.ids.filter((x) => x !== id)], sure: true } : m);

export function Ready({ words }: { words?: string }) {
  const tools = useTools();
  const ai = useAi();
  const full = DAYS.includes(useAiWhy()); // nothing more can be made today, so it is not offered
  const settings = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const young = tooYoung(settings.age); // no AI at all, and none is missed
  const not = settings.age === 'u13' ? NOT_UNDER_13 : settings.age === 'teen' ? NOT_UNDER_18 : [];
  // Whatever they had already said comes with them: from the first screen's box, or from an app that could not be started.
  const [text, setText] = useState(() => words ?? takeWish());
  const came = useRef(text); // sent from another screen, so its last word is no half of one
  const [finding, setFinding] = useState(false); // the title folds away once they use the box, and stays folded
  const [opening, setOpening] = useState<ModelId | ''>('');
  const busy = useRef(false); // two quick taps make one app, not two
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(wide);
  useCalmFrame();
  useAiAgain(ai);

  // Where there are plans, one they changed with the AI counts as made for them, and may be locked: ours as it comes is another app.
  const mine = useMemo(() => mineOf(payOn() ? tools.filter((t) => isReady(t.id)) : tools), [tools]);
  // The app's own list of worrying words is asked as well (lib/ai.ts), so a phrase added to it later is minded here too.
  const said = useMemo((): Match => (needsCare(text) ? { asked: true, care: true, ids: [], sure: false } : sureOf(text === came.current ? matchSent(text) : match(text), plainly(text))), [text]);
  const calm = useLeftAlone(text);
  const offList = useStore<AppsOff>(OFF_KEY, null);
  // Nor one that is switched off for everyone (lib/off.ts): it would only open shut.
  const all = (ids: readonly ModelId[]) => ids.filter((id) => !not.includes(id) && !modelIsOff(id, offList));
  const found = all(said.ids);
  const care = said.care && calm;
  const show = said.sure && found.length > 0 ? 'fits' : said.care || !said.asked || !calm || text.trim().length < 3 ? '' : found.length ? 'nearest' : 'none';

  // What was found is at the top of the list, so the list goes back to its top when that changes.
  const top = show + found.join(',') + (care ? 'care' : '');
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [top]);

  const tap = (id: ModelId) => {
    if (busy.current) return;
    const has = mine.get(id);
    if (has) {
      sfx('tap');
      return go('t/' + has);
    }
    // It is never one app more (row 6.8), so it opens whatever they have. Only where it would open locked do the plans come first (off until
    // plans are real).
    if (readyNeedsPlan(id)) {
      holdWish(MODEL_CARD[id].ask);
      return go('pay', { w: 'more' });
    }
    sfx('pick');
    busy.current = true;
    setOpening(id);
    void makeReady(id).then((made) => {
      busy.current = false;
      setOpening('');
      if (made && getTools().some((t) => t.id === made)) return go('t/' + made, { fresh: '1' });
      toast('That one did not load. Check your signal and tap it again');
    });
  };
  // Describing one instead, whenever the AI can be used: their words go with them if they have typed some.
  const describe = () => {
    if (!said.asked) return go('start');
    holdWish(text.trim().slice(0, 1200));
    if (!ai || full) return go('start'); // the first screen, with their words in its box and the reason beside it (lib/making.ts)
    go('make', { k: uid() });
  };
  const back = ai || (oneFirst() && !young); // the way to the first screen, which there always is where there is only one

  const above = show === 'fits' || show === 'nearest' ? found : []; // shown at the top, so not again in its group
  const groups = GROUPS.map((g) => ({ name: g.name, ids: all(g.ids).filter((id) => !above.includes(id)) })).filter((g) => g.ids.length > 0);
  const OneRow = STORE ? PlainRow : Row;
  const rest = groups.flatMap((g) => g.ids);
  const six = all(FIRST_SIX).filter((id) => !above.includes(id));
  const rows = (ids: readonly ModelId[]) => ids.map((id) => <OneRow key={id} id={id} mine={mine.has(id)} busy={opening === id} onTap={tap} />);
  return (
    <div className={cx('scr h-v2 rd', finding && 'is-finding')}>
      <div className="scr-body">
        <div className="h-top">
          {/* The arrow every iPhone screen has there: the only way back was a button under the list (30 December 2026, the reviewer's walk). */}
          {STORE && back && tools.length === 0 && (
            <button type="button" className="rd-back" aria-label="Back" onClick={() => (sfx('back'), go('start', undefined, true))}>
              <I.back />
            </button>
          )}
          <span className="h-brand">
            Everything
            <i aria-hidden="true" />
          </span>
          {tools.length > 0 && (
            <button type="button" className="h-lib" aria-label="Your apps" title="Your apps" onClick={() => go('', undefined, true)}>
              <span>
                <LibIcon />
              </span>
            </button>
          )}
          {STORE && tools.length === 0 && <YouButton />}
        </div>
        <div className="rd-head" aria-hidden={finding || undefined}>
          <div>
            {/* Not "Ready now", and nothing here says which apps are made by hand (Julian, 23 December 2026). */}
            <h1 className="h-make">{STORE ? 'Start with one of these' : 'Pick an app'}</h1>
            <p className="h-lede">
              {!ai && !young && settings.invite ? (
                <>
                  {STORE ? 'New tools' : 'New apps'} can’t be made at the moment.
                  <br />
                  Tap one of these and it opens.
                </>
              ) : young ? (
                // Said here, where it covers nothing, and not in a note over the title as they come from the age question (22 December 2026).
                `Making ${STORE ? 'a tool' : 'an app'} of your own is for ${MAKE_FROM} and over. These are all yours.`
              ) : STORE ? (
                'To keep track of your day. Tap one to use it.'
              ) : (
                'Tap one and it opens.'
              )}
            </p>
          </div>
        </div>
        {/* No search in the App Store version: a short plain list has no need of one. What they typed on the first screen still finds its match. */}
        {!STORE && (
        <div className={cx('rd-find', text && 'has-text')}>
          <LineIcon name="search" size={20} />
          <input
            ref={box}
            className="k-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={text}
            placeholder="Try “save money” or “a levels”"
            aria-label="Find an app"
            onFocus={() => setFinding(true)}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && box.current?.blur()}
          />
          {text && (
            <button
              type="button"
              className="rd-clear"
              aria-label="Clear"
              onClick={() => {
                setText('');
                box.current?.focus();
              }}
            >
              <I.close />
            </button>
          )}
        </div>
        )}
        <div className={cx('rd-list', STORE && 'is-plain')} ref={list}>
          <div role="status" aria-live="polite">
            {/* The same words and numbers as when the builder turns such a wish down (Builder.tsx). No apps under them. */}
            {care && helpWay() !== 'uk' && <HelpAbroad className="rd-care" />}
            {care && helpWay() === 'uk' && (
              <p className="rd-care">
                If things are hard at the moment, talking to someone can help. In the UK you can call Samaritans free on <a href="tel:116123">116 123</a>, any time, day or night. If you are under 19,
                Childline is free on <a href="tel:08001111">0800 1111</a>. Outside the UK, call your local emergency number.
              </p>
            )}
            {/* With no box to see them in, their own words stand over what was found for them. */}
            {STORE && show && <p className="rd-said">“{brief(text)}”</p>}
            {show === 'fits' && (
              <h2 className="rd-h" aria-label={'Best match: ' + cardOf(found[0]).name}>
                Best match
              </h2>
            )}
            {show === 'nearest' && (
              <p className="rd-say">
                {/* What there is comes first (31 December 2026): "None of these does exactly that" read as a let-down to all three who tried it. */}
                <b>{found.length > 1 ? 'These come closest.' : 'This comes closest.'}</b>
                <br />
                {back ? 'Not quite it? The button below makes your own.' : 'None of ours does exactly that.'}
              </p>
            )}
            {show === 'none' && (
              <p className="rd-say">
                <b>None of these does that.</b>
                <br />
                {STORE ? 'Here is what we have.' : 'Here is the whole list.'}
              </p>
            )}
            {STORE && show === 'none' && <QuietHelp />}
          </div>
          {STORE && above.length > 0 && <div className="rd-card">{rows(show === 'fits' ? found.slice(0, 1) : found)}</div>}
          {!STORE && show === 'fits' && rows(found.slice(0, 1))}
          {STORE && !care && show === 'fits' && <h2 className="rd-h">Or one of these</h2>}
          {!STORE && show === 'fits' && found.length > 1 && <h2 className="rd-h">Or one of these</h2>}
          {!STORE && show === 'fits' && rows(found.slice(1))}
          {!STORE && show === 'nearest' && rows(found)}
          {STORE && !care && (
            <div className="rd-card" data-all={open || undefined}>
              {rows([...(show === 'fits' ? found.slice(1) : []), ...six])}
              {open ? (
                rows(rest.filter((id) => !six.includes(id)))
              ) : (
                <button type="button" className="rd-row rd-plain rd-all" onClick={() => (sfx('tap'), setOpen((wide = true)))}>
                  See all {rest.length + above.length}
                </button>
              )}
            </div>
          )}
          {!STORE &&
            !care &&
            groups.map((g) => (
              <section key={g.name}>
                <h2 className="rd-h">{g.name}</h2>
                {rows(g.ids)}
              </section>
            ))}
        </div>
      </div>
      {back && !said.care && (
        <div className="scr-foot">
          <Slab size="lg" tone={STORE && (show === 'nearest' || show === 'none') ? 'acc' : undefined} sound="pick" onClick={describe}>
            {ai && !full && said.asked ? 'Make it with AI' : STORE ? 'Describe my own tool' : 'Describe my own app'}
          </Slab>
        </div>
      )}
    </div>
  );
}
