// "Describe any app": the person says what they want in their own words and watches the AI write it. The same screen
// is used when they ask for an app they already have to be changed.
import { useEffect, useMemo, useRef, useState } from 'react';
import { CODE_WAY, DESIGN, MAKER, PLAN_WAY, RANK, STORE } from '../config';
import { passes, useAgain, useAi, whyNow } from '../lib/ai';
import { keepAwake } from '../lib/awake';
import { useMaking } from '../lib/making';
import { heldBuild, heldChange, holdChange, leaveBuild, lineDown, makingHere } from '../lib/hold';
import { BigPhone, Journey, useCalmFrame } from './Journey';
import { appAccent, appBrought, appFontId, appHtml, appSetup, checkApp, clearApp, conceptOf, fixLook, frameDoc, holdAsk, holdWish, hasScreen, inkOn, nameOf, peekDoc, peekWish, renameApp, saveAppHtml, seeApp, stageOf, takeAsk, takeWish, writeApp, type Made } from '../lib/make';
import { changePlan, clearPlan, isPlan, keptAs, namePlan, planMade, planName, planShare, savePlan } from '../lib/plans';
import { lintApp, lintAsk } from '../lib/lint';
import { ours } from '../lib/host';
import { forgetNo, lastNo, vague } from '../lib/no';
import { countEdit, getAccess, needsPlan, needsPlanToChange } from '../lib/plan';
import { fontById } from '../lib/fonts';
import { rank } from '../lib/rank';
import { whoIs } from '../lib/ranked';
import { keep, standIn, standInRows, standInSetup, withoutName } from '../lib/keep';
import { go, type Route } from '../lib/router';
import { sfx } from '../lib/sound';
import { getTools, saveTool } from '../lib/tools';
import { tellServer } from '../lib/try';
import { read } from '../lib/store';
import { hideWords, ownName, track } from '../lib/track';
import { cx, uid } from '../lib/util';
import { HUES, checkTool } from '../recipe/types';
import { HINTS, useTyped } from '../lib/typed';
import { saveLeft } from '../pieces/Left';
import { MakingLine } from '../pieces/Making';
import { Blocked, CareWords, Refused } from '../pieces/No';
import { DictField, I, IconBtn, Slab, confetti, toast } from '../ui/kit';
import { useBeam } from './Home';

// Two everyday ideas, then two surprises, from the first screen's examples (0.16).
const IDEAS = ['flashcards for my French', 'period tracker that predicts my next', 'study timer with a cat beside me', 'running log where zombies chase me'];
const STAGES = ['Thinking about what you asked for', 'Choosing its look', 'Laying out the screens', 'Making it all work'];
// Asked in place of a build, in the App Store version, when a wish says nothing yet ("test", "asdf", one letter: lib/no.ts).
const FOR_EXAMPLE = ['the days until my next exam', 'a shopping list sorted by aisle', 'flashcards for French words'];
const FAIL: Record<string, string> = {
  // The reasons that pass (no signal, busy, the day's limit) have their words in lib/ai.ts: it tries again by itself for those.
  cut: 'It ran out of time before it finished. Try again, or ask for a little less at first and add to it after.',
  ai: 'The AI could not write it this time. Try again.',
  no_code: 'This link cannot make new apps.',
  declined: 'That is not something this app will build.',
  adult: 'This kind of app is for over-18s.',
  blocked: 'You can’t make new apps on this phone. The ones you have are kept.',
  age: 'Making apps with the AI is for 13 and over.',
  stopped: 'Stopped.',
  // A change to an app built on the design kit that did not fit as quick edits (it is never written again whole).
  edits: 'That change did not fit this time. Try saying it another way, or ask for one thing at a time.',
  rewrite: 'That is too big a change for this app in one go. Ask for it a piece at a time.',
  edits_broke: 'That change did not fit this time. Try saying it another way, or ask for one thing at a time.',
};

/** The plans page repeats a held wish, in its heading and on a button, with "make me a" taken off the front: a recording
 *  stars out both (track.ts). */
const hideWish = (w: string): void => hideWords(w, w.trim().replace(/^(make me|make|build me|build|create|i want|i need|give me)\s+(an?\s+)?/i, ''));

export function Make({ route }: { route: Route }) {
  const editId = route.q.edit || '';
  const old = editId ? getTools().find((t) => t.id === editId) : undefined;
  const oldWish = old && old.cfg.kind === 'app' ? old.cfg.wish : '';
  // A phone that was switched off in the middle, or had its page ended for want of memory, opens on the same address and goes on
  // from there (22 December 2026, lib/hold.ts): a change with the words it was asked for in, a new app with all they had answered.
  const [ask] = useState(() => (editId ? takeAsk(editId) || heldChange(editId) : ''));
  const [held] = useState(() => (editId || !route.q.k ? null : heldBuild(route.q.k)));
  // A new app on a full library goes to the plans first, the wish still held for after (lib/plan.ts; off until plans are real).
  const [gated] = useState(() => !editId && !held && needsPlan());
  const [first] = useState(() => (forgetNo(), editId || gated ? '' : held ? held.wish : takeWish())); // typed on the first screen: start straight away
  const [text, setText] = useState(first);
  const [checking, setChecking] = useState(false);
  // An app made from a description is changed as one (lib/plans.ts): what it is on now, and the new one once there is one to show.
  const byPlan = PLAN_WAY && !!old && isPlan(keptAs(old.id));
  const [again, setAgain] = useState(false);
  const [next, setNext] = useState('');
  const [empty, setEmpty] = useState(() => STORE && vague(first) && !!first); // a wish with nothing in it: asked about first
  const [phase, setPhase] = useState<'ask' | 'journey' | 'writing' | 'fail'>(editId && ask ? 'writing' : first && !empty ? 'journey' : 'ask');
  const [round, setRound] = useState(first && !empty ? 1 : 0); // a fresh journey each time they start again
  // Whether the wish was sent off from this page, which says Julian does not see it (22 December 2026): then he does not.
  const [here, setHere] = useState(!!held?.quiet);
  const [soFar, setSoFar] = useState('');
  const [shown, setShown] = useState('');
  const [secs, setSecs] = useState(0);
  const [why, setWhy] = useState('');
  const stop = useRef<AbortController | null>(null);
  const latest = useRef('');
  const started = useRef(false);
  const ai = useAi();
  // The App Store version's box here says why when an app cannot be made, and tries again, as the first screen's does (row 10.1).
  const making = useMaking();
  const words = useRef(text);
  words.current = text;
  useCalmFrame();

  useEffect(() => {
    if (!gated) return;
    hideWish(peekWish());
    go('pay', { w: 'more' }, true);
  }, [gated]);
  /** Our server counts the free app and the free change too, and turns away one more without a plan (why "plan"). Somebody who has a
   *  plan that it has not heard of yet: it is told now, and they are asked to try again. */
  const toPlans = (words: string): void => {
    if (getAccess().open) {
      void tellServer();
      setWhy('busy');
      return setPhase('fail');
    }
    if (old) holdAsk(old.id, words);
    else {
      hideWish(words);
      holdWish(words);
    }
    go('pay', old ? { w: 'fix', t: old.id } : { w: 'more' }, true);
  };
  const run = (wish: string) => {
    forgetNo();
    if (STORE && !old && vague(wish)) {
      setEmpty(true);
      return setPhase('ask');
    }
    setEmpty(false);
    // A new app is built on the journey: looks and questions, answered while it is made. A change is one rewrite.
    if (!old && needsPlan()) {
      hideWish(wish);
      holdWish(wish);
      return go('pay', { w: 'more' }, true);
    }
    // One change comes before paying (22 December 2026, row 6.5): the next goes to the plans first, its words still held.
    if (old && needsPlanToChange()) return toPlans(wish);
    if (!old) {
      setRound((n) => n + 1);
      return setPhase('journey');
    }
    const kind = old ? 'change' : 'build';
    const t0 = Date.now();
    stop.current = new AbortController();
    latest.current = '';
    setSoFar('');
    setShown('');
    setSecs(0);
    setPhase('writing');
    track('app_make', { stage: 'start', kind });
    // The page goes to the AI with the name it gave the app: a name they typed "stays on this phone" (Journey.tsx). Theirs
    // goes back in when the page comes home (22 December 2026).
    const sent = old ? withoutName(old, keptAs(old.id)) : null;
    const req = old && sent
      ? ({
          kind: 'change',
          wish: oldWish,
          html: sent.html,
          ask: wish,
        } as const)
      : ({ kind: 'build', wish } as const);
    const done = (r: Made, checked: boolean): void => {
      const took = Math.round((Date.now() - t0) / 1000);
      if (!r.ok && r.why === 'plan') return toPlans(wish);
      if (!r.ok) {
        if (!(STORE && r.why === 'consent')) track('app_make', { stage: 'fail', kind, why: r.why, secs: took });
        // For people helping test it (lib/keep.ts): a change that did not happen, and why. Never one the AI turned down.
        if (old && !r.why.startsWith('declined') && r.why !== 'adult' && r.why !== 'consent') keep('change', { tool: old.id, words: wish, data: { ok: false, why: r.why, secs: took } });
        if (old && STORE && r.why === 'consent') holdAsk(old.id, wish); // "Not now": what they asked for waits in the box
        if (old && (r.why === 'stopped' || r.why === 'consent')) return go('t/' + old.id, undefined, true);
        setWhy(r.why);
        return setPhase('fail');
      }
      if (old) countEdit();
      track('app_make', {
        stage: 'done',
        kind,
        how: r.how || 'page',
        secs: took,
        chars: r.html.length,
      });
      if (CODE_WAY && old && !checked) {
        // After every change, the same checks as after a build (19 December, Julian: a change gave his calorie app a
        // button that broke the screen): anything the change broke is fixed as one more edit before the app opens.
        setChecking(true);
        const id0 = old.id, fid = appFontId(id0), font = fid ? fontById(fid) : null, acc = appAccent(id0) || null;
        const before = appHtml(id0);
        // What it finds quotes the words on the screen, and goes to the AI: so the check sees stand-ins for a name they
        // typed, their set-up answers and the rows they brought in (keep.ts), and the AI's own name in the page it fixes.
        const setup = standInSetup(appSetup(id0), r.html), rows = standInRows(appBrought(id0));
        const shape = ownName(old) && old.o.given ? standIn(old.name) : '';
        const seen = (page: string) => (shape ? renameApp(page, old.name, shape) : page);
        // Read before it takes the app's place (22 December 2026), while the checks run: until then the app is as it was.
        const reads = (page: string) => checkApp(oldWish + '\n' + wish, withoutName(old, page).html, stop.current?.signal);
        const about = oldWish + '\n' + wish;
        const early = STORE ? seeApp(about, withoutName(old, r.html).html, stop.current?.signal) : undefined;
        const reading = STORE ? Promise.resolve('') : reads(r.html);
        // Stopped while it was being read: the app stays as it was, so nothing that nobody has read is ever saved.
        const read = (x: Made): void => (stop.current?.signal.aborted ? undefined : done(x, true));
        // In the App Store version only a page our server has passed takes its place (row 2.3 of tests/launch.md).
        const clear = async (html: string): Promise<void> => {
          const bare = withoutName(old, html);
          const c = await clearApp(about, bare.html, stop.current?.signal, html === r.html ? early : undefined);
          read(c.ok ? { ...r, html: c.html === bare.html ? html : bare.back(c.html) } : c);
        };
        void Promise.all([
          lintApp(seen(r.html), setup, rows, font, acc),
          lintApp(seen(before), setup, rows, font, acc),
        ]).then(async ([now, was]) => {
          const broke = now.filter((f) => !was.some((w) => w.id === f.id));
          let html = r.html;
          if (broke.length) {
            const bare = withoutName(old, html);
            const fixed = await fixLook(oldWish, bare.html, shape ? renameApp(lintAsk(broke), shape, bare.name) : lintAsk(broke), stop.current?.signal);
            if (fixed.ok) html = bare.back(fixed.html);
          }
          track('app_lint', { after: 'change', found: broke.map((f) => f.id).join(','), fixed: html !== r.html ? 1 : 0 });
          if (STORE) return clear(html);
          const no = (await reading) || (html !== r.html ? await reads(html) : '');
          read(no ? { ok: false, why: no } : { ...r, html });
        }).catch(async () => {
          if (STORE) return clear(r.html);
          const no = await reading;
          read(no ? { ok: false, why: no } : r);
        });
        return;
      }
      sfx('win');
      confetti();
      if (old) {
        keep('change', { tool: old.id, words: wish, data: { ok: true, how: r.how || 'page', secs: took } });
        keep('app', { tool: old.id, html: r.html, data: { after: 'change', how: r.how || 'page' } });
        if (r.how === 'plan') savePlan(old.id, r.html);
        else saveAppHtml(old.id, r.html);
        leaveBuild(); // done: a phone switched off this moment must not do it twice
        if (STORE && r.left) saveLeft(old.id, [r.left]);
        // On the web link the gear opens the app's own settings, so Undo is where the change was asked for (ToolHost.tsx).
        toast(STORE ? 'Changed. Undo is in the menu' : 'Changed. Undo is under Customise');
        return go('t/' + old.id, undefined, true);
      }
      if (!CODE_WAY) return;
      const id = uid();
      const made = checkTool({
        v: 1,
        id,
        def: 'app',
        name: nameOf(r.html) || 'My app',
        look: {
          hue: HUES[Math.floor(Math.random() * HUES.length)],
          mode: 'auto',
          emoji: '✨',
          shape: Math.floor(Math.random() * 8),
        },
        made: Date.now(),
        a: {},
        o: {},
        cfg: { kind: 'app', wish: wish.slice(0, 1500) },
      });
      if (!made.ok) {
        setWhy('ai');
        return setPhase('fail');
      }
      keep('app', { tool: id, words: wish, html: r.html, data: { name: made.tool.name, secs: took, after: 'build' } });
      saveAppHtml(id, r.html);
      saveTool(made.tool);
      go('t/' + id, { fresh: '1' }, true);
    };
    if (old && sent && byPlan) return void changeIt(old, sent.html, wish, stop.current.signal).then((r) => stop.current?.signal.aborted || done(r, true));
    if (!CODE_WAY) return done({ ok: false, why: 'edits' }, true); // no other kind of app can be changed in this build
    void writeApp(req, (t) => void (latest.current = t), stop.current.signal).then((r) => done(r.ok && sent ? { ...r, html: sent.back(r.html) } : r, false));
  };
  /**
   * A change to an app made from a description (22 December 2026): the whole new one comes back in about half a minute. It takes the old
   * one's place only when it opens, everything with something saved in it is still there, and it has been read; until then the app is as
   * it was. The name on it stays theirs, unless another name is what they asked for.
   */
  const changeIt = async (tool: NonNullable<typeof old>, plan: string, wish: string, sig: AbortSignal): Promise<Made> => {
    setAgain(false);
    setNext('');
    setChecking(false);
    const r = await changePlan(tool.id, oldWish, plan, wish, (t, second) => ((latest.current = t), setAgain(second)), sig);
    if (!r.ok || sig.aborted) return r;
    const name = planName(r.html);
    const called = name !== planName(plan) && wish.toLowerCase().includes(name.toLowerCase());
    const named = (text: string): string => (called ? text : namePlan(text, tool.name));
    setNext(named(r.html));
    setChecking(true);
    const about = oldWish + '\n' + wish;
    let text = r.html;
    if (STORE) {
      const c = await clearPlan(about, text, sig, undefined, { id: tool.id, ask: wish });
      if (!c.ok) return c;
      text = c.text;
    } else {
      const no = await checkApp(about, text, sig);
      if (no) return { ok: false, why: no };
    }
    if (called && !sig.aborted) saveTool({ ...tool, name, o: { given: name } });
    return { ...r, html: named(text) };
  };

  // A change starts writing at once: the words came with the person from the app they were in.
  useEffect(() => {
    if (started.current || !editId) return;
    started.current = true;
    // Our own apps are never changed in the App Store version (row 7.2 of tests/launch.md), whatever led here.
    if (old && ask && !(STORE && ours(appHtml(old.id)))) run(ask);
    else go(old ? 't/' + old.id : '', undefined, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // While it is being written: the clock, and every second and a half a fresh picture of the page so far.
  useEffect(() => {
    if (phase !== 'writing') return;
    const t0 = Date.now();
    const clock = window.setInterval(() => {
      setSecs(Math.round((Date.now() - t0) / 1000));
      setSoFar(latest.current);
    }, 500);
    const paint = window.setInterval(() => setShown(latest.current), 1500);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(paint);
    };
  }, [phase]);
  useEffect(() => () => stop.current?.abort(), []);
  useEffect(() => {
    if (phase !== 'writing') return;
    keepAwake(true, 'build'); // a change takes a minute or two, and an iPhone locks itself after thirty seconds
    return () => keepAwake(false, 'build');
  }, [phase]);
  const going = !!old && !!ask && (phase === 'writing' || (phase === 'fail' && passes(why)));
  useEffect(() => {
    if (!going || !old) return;
    holdChange(old.id, ask);
    const done = makingHere(); // or the link opened again in another tab took the same change up as well
    return () => (leaveBuild(), done());
  }, [going]); // eslint-disable-line react-hooks/exhaustive-deps
  // It cannot be done just now: it tries again by itself. (A new app does so on its own screen, with its answers: Journey.tsx.)
  useAgain(phase === 'fail' ? why : '', () => run(old ? ask : text.trim()));

  const back = () => {
    stop.current?.abort();
    if (old && STORE && phase === 'fail' && passes(why)) holdAsk(old.id, ask); // it could not be done just now: the words wait in the box
    go(old ? 't/' + old.id : '', undefined, true);
  };

  if (gated) return <div className="scr" />;
  if (phase === 'journey')
    return (
      <Journey
        key={round}
        wish={text.trim()}
        quiet={here}
        k={route.q.k}
        from={round === 1 ? held : null}
        onBack={() => setPhase('ask')}
        onFail={(w) => {
          // "Not now" to sending it to the AI: back to their words, nothing lost.
          if (w === 'consent') return setPhase('ask');
          if (w === 'plan') return toPlans(text.trim());
          setWhy(w);
          setPhase('fail');
        }}
      />
    );

  if (phase === 'writing' && old && byPlan) return <Changing name={old.name} now={keptAs(old.id)} next={next} data={'d:' + old.id} chars={soFar.length} again={again} checking={checking} secs={secs} onStop={back} />;
  if (CODE_WAY && phase === 'writing') {
    const stage = stageOf(soFar);
    const idea = conceptOf(soFar);
    const name = idea.name || nameOf(soFar);
    const bg = idea.colours[0] || '';
    const acc = idea.colours[1] || '';
    const screen = hasScreen(shown);
    // How far along, judged by how much has been written against how long these usually are. It never says done.
    const usual = old ? Math.max(appHtml(old.id).length, 20000) : 42000;
    const pct = Math.min(96, Math.round((soFar.length / usual) * 100));
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Stop" sound="back" onClick={back}>
            <I.close />
          </IconBtn>
          <div className="t-name">
            <span className="clip">{old ? `Changing ${old.name}` : name || 'Writing your app'}</span>
          </div>
          <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
            {secs}s
          </span>
        </div>
        <div className="scr-body">
          {/* The idea, in the app's own colours: it arrives in the first second or two, long before there is a screen. */}
          <div className={cx('mk-idea-card', screen && 'small-card', !name && 'blank')} style={bg ? { background: bg, color: inkOn(bg) } : undefined}>
            <b className="mk-idea-name" style={acc && bg ? { color: acc } : undefined}>
              {name || (old ? old.name : 'Your app')}
            </b>
            {!screen && <p className="mk-idea-text">{idea.idea || (old ? 'Reading your app and what you asked for.' : 'Reading what you asked for and deciding what to make.')}</p>}
            {idea.colours.length > 1 && (
              <span className="mk-swatches" aria-hidden="true">
                {idea.colours.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            )}
          </div>
          {screen && (
            <div className="mk-stage">
              {/* A picture of the first screen as written, in the top of a real phone (20 Dec: every drawn phone is an
                  iPhone's shape). Its script is cut off: nothing in it can run or be tapped. */}
              <BigPhone bg="#fff" whole>
                <iframe className="mk-frame" title="Your app, so far" sandbox="" tabIndex={-1} aria-hidden="true" srcDoc={frameDoc(shown, false)} />
              </BigPhone>
            </div>
          )}
          <div className="mk-status">
            <span className="mk-bar" aria-hidden="true">
              <i style={{ width: pct + '%', background: acc || undefined }} />
            </span>
            <span className="mk-line">
              {/* Read out as the stage changes. The count of lines beside it was, too, twice a second (22 December 2026). */}
              <b role="status">{lineDown() ? 'Waiting for your connection' : checking ? 'Checking every button works' : STAGES[stage]}</b>
              <span className="small muted num">{soFar ? `${soFar.split('\n').length.toLocaleString()} lines written` : 'Starting'}</span>
            </span>
            <span className="small muted">{stage < 3 ? 'It takes a minute or two. Stay and watch, or come back.' : 'This is the long part. It opens by itself when the last line is written.'}</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'fail' && STORE && why === 'blocked') return <Blocked />;
  if (phase === 'fail' && STORE && (why === 'declined' || why === 'adult'))
    return (
      <Refused
        sentence={FAIL[why]}
        own={why === 'adult'}
        asked={old ? ask : text.trim()}
        change={old ? 'Back to the app' : 'Change what I asked for'}
        onChange={() => (old ? back() : setPhase('ask'))}
        onBack={back}
        onSafe={(wish) => {
          // Another app, started the way any other is, from the words the server gave for it.
          holdWish(wish);
          go('make', { k: uid() }, true);
        }}
      />
    );
  if (phase === 'fail') {
    const care = why === 'declined_care';
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Back" sound="back" onClick={back}>
            <I.back />
          </IconBtn>
          <div className="t-name">
            <span className="clip">{care || why === 'declined' || why === 'adult' ? 'Not this one' : 'It did not finish'}</span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body">
          <div className="k-empty">
            <div>
              {care && STORE && lastNo().say ? (
                <CareWords say={lastNo().say} />
              ) : care ? (
                <p>
                  This is not something the app will build. If things are hard at the moment, talking to someone can help. In the UK you can call Samaritans free on <a href="tel:116123">116 123</a>,
                  any time, day or night. If you are under 19, Childline is free on <a href="tel:08001111">0800 1111</a>.
                </p>
              ) : (
                // "For over-18s" would tell a recording how they answered the age question, which stays on this phone.
                <p data-private={why === 'adult' || undefined}>{(why === 'declined' && (byPlan || (!old && DESIGN === 'plan')) && lastNo().say) || (passes(why) ? whyNow(why, old ? 'change' : 'wish') : FAIL[why] || FAIL.ai)}</p>
              )}
            </div>
          </div>
        </div>
        <div className="scr-foot">
          {!care && why !== 'declined' && !['no_code', 'off', 'budget', 'code_limit', 'device_limit', 'adult', 'blocked', 'age'].includes(why) && (
            <Slab tone="acc" size="lg" onClick={() => run(old ? ask : text.trim())}>
              Try again
            </Slab>
          )}
          <Slab size="lg" sound="back" onClick={() => (old ? back() : setPhase('ask'))}>
            {old ? 'Back to the app' : 'Change what I asked for'}
          </Slab>
        </div>
      </div>
    );
  }

  const ok = text.trim().length >= 4 && (STORE || ai);
  const make = () => {
    setHere(true);
    run(words.current.trim());
  };
  return (
    <div className="scr mk h-v2 mk2">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={back}>
          <I.back />
        </IconBtn>
        <span className="h-brand mk-brand" aria-hidden="true">
          Everything<i />
        </span>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="mk-ask">
          <h1 className="h-make mk-make">{empty ? 'What should it do?' : 'Make me a…'}</h1>
          <MakeBox text={text} setText={setText} />
          <p className="small muted">
            {STORE ? (
              'What you type goes to Claude, an AI made by Anthropic, to make your app.'
            ) : (
              <>
                This goes to our AI to build it. {MAKER} does not see it.
              </>
            )}
          </p>
          <MakingLine making={making} />
          {(empty || !text.trim()) && (
            <>
              <span className="fc-side">{empty ? 'For example, tap one' : 'Or tap one'}</span>
              <div className="mk-ideas">
                {(empty ? FOR_EXAMPLE : RANK ? rank(whoIs(getTools()), { count: 4 }).map((i) => i.words) : IDEAS).map((idea) => (
                  <button key={idea} type="button" className="mk-idea" onClick={() => (sfx('tap'), setText(idea))}>
                    {idea}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="grow" />
        </div>
      </div>
      <div className="scr-foot">
        <Slab tone="acc" size="lg" sound="pick" disabled={!ok} onClick={() => (making.can ? make() : void making.again().then((can) => can && make()))}>
          {STORE ? 'Make it' : ai ? 'Start building' : 'This link cannot make new apps'}
        </Slab>
        {/* No way to the older tap builder here any more (Julian, 15 December): it made apps nobody wanted. It stays in the
            code for under-13s on the iPhone and as the fallback if Apple refuses the AI builder. */}
      </div>
    </div>
  );
}

/**
 * An app made from a description while it is being changed (lib/plans.ts, 22 December 2026): their app as it is, with what they saved in
 * it, then the new one as soon as there is one. It takes about half a minute, and nothing is counted in lines, because none are written.
 */
function Changing({ name, now, next, data, chars, again, checking, secs, onStop }: { name: string; now: string; next: string; data: string; chars: number; again: boolean; checking: boolean; secs: number; onStop: () => void }) {
  const made = planMade(next || now);
  const page = made.ok ? made.html : '';
  const [bg = '', acc = ''] = conceptOf(page.slice(0, 1500)).colours;
  const doc = useMemo(() => (made.ok ? peekDoc(made.html, read<Record<string, unknown>>(data, {}), undefined, null, made.font) : ''), [made, data]);
  const pct = checking ? 97 : Math.round(3 + 94 * planShare(chars, again, Math.max(3000, now.length)));
  return (
    <div className="scr mk">
      <div className="scr-top">
        <IconBtn label="Stop" sound="back" onClick={onStop}>
          <I.close />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{`Changing ${name}`}</span>
        </div>
        <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
          {secs}s
        </span>
      </div>
      <div className="scr-body">
        <div className="mk-stage">
          <BigPhone bg={bg || '#fff'} whole>
            <iframe className="mk-frame" title={next ? 'Your app, changed' : 'Your app, as it is'} sandbox="allow-scripts" tabIndex={-1} aria-hidden="true" srcDoc={doc} />
          </BigPhone>
        </div>
        <div className="mk-status">
          <span className="mk-bar" aria-hidden="true">
            <i style={{ width: pct + '%', background: acc || undefined }} />
          </span>
          <span className="mk-line">
            <b role="status">{lineDown() ? 'Waiting for your connection' : checking ? 'Checking it before it opens' : again ? 'Putting the last parts right' : chars ? 'Making the change' : 'Reading your app and what you asked for'}</b>
          </span>
          <span className="small muted">It takes about half a minute. What you saved in it stays, and your app is as it was until this is ready.</span>
        </div>
      </div>
    </div>
  );
}

/** The box, finishing its own sentence while it is empty (as on the first screen), with the same light going round it.
 *  On its own so the typing redraws nothing else. */
function MakeBox({ text, setText }: { text: string; setText: (t: string) => void }) {
  const hint = useTyped(HINTS, !text);
  const ref = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
  );
  return (
    <div className="h-ask mk-box" ref={ref}>
      <DictField className="mk-text" multiline autoFocus value={text} onChange={setText} max={1200} placeholder={hint} label="Make me a" />
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
    </div>
  );
}
