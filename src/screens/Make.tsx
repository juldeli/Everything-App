// "Describe any app": the person says what they want in their own words and watches the AI write it. The same screen
// is used when they ask for an app they already have to be changed.
import { useEffect, useMemo, useRef, useState } from 'react';
import { CODE_WAY, DESIGN, MAKER, PLAN_WAY, STORE } from '../config';
import { DAYS, needsCare, passes, useAgain, useAi, whyNow } from '../lib/ai';
import { keepAwake } from '../lib/awake';
import { useMaking } from '../lib/making';
import { heldBuild, heldChange, holdChange, leaveBuild, lineDown, makingHere } from '../lib/hold';
import { BigPhone, Journey, useCalmFrame } from './Journey';
import { beforePlans, appAccent, appBrought, appFontId, appHtml, appSetup, checkApp, clearApp, conceptOf, fixLook, holdAsk, holdWish, nameOf, peekDoc, peekWish, renameApp, saveAppHtml, seeApp, takeAsk, takeWish, whyCannot, writeApp, type Made } from '../lib/make';
import { changePlan, clearPlan, isPlan, keptAs, namePlan, planMade, planName, planShare, savePlan } from '../lib/plans';
import { lintApp, lintAsk } from '../lib/lint';
import { opensWith, pastOf, unseen } from '../lib/remake';
import { careId, careLost } from '../lib/care';
import { useAiPermission } from '../lib/consent';
import { forWhom, ours, withoutPlace } from '../lib/host';
import { forgetNo, lastNo, vague } from '../lib/no';
import { WISH_BOX, WISH_CUT, wishThatFits } from '../lib/wish-room';
import { PAYS, countEdit, getAccess, needsPlan, needsPlanToChange } from '../lib/plan';
import { fontById } from '../lib/fonts';
import { rank } from '../lib/rank';
import { whoIs } from '../lib/ranked';
import { keep, standIn, standInRows, standInSetup, withoutName } from '../lib/keep';
import { go, type Route } from '../lib/router';
import { sfx } from '../lib/sound';
import { getTools, saveTool } from '../lib/tools';
import { tellServer } from '../lib/try';
import { read } from '../lib/store';
import { hideWords, ownName, track, MAKE_FROM } from '../lib/track';
import { cx, uid } from '../lib/util';
import { HUES, checkTool } from '../recipe/types';
import { HINTS, useTyped } from '../lib/typed';
import { saveLeft } from '../pieces/Left';
import { MakingLine } from '../pieces/Making';
import { Blocked, Care, Refused } from '../pieces/No';
import { DictField, I, IconBtn, Slab, confetti, toast } from '../ui/kit';
import { useWhole } from '../ui/whole';
import { useBeam } from './Home';
import { HaveIt, opensAnyway, readyFor } from './HaveIt';

// Two everyday ideas, then two surprises, from the first screen's examples (0.16).
// Asked in place of a build when a wish says nothing yet ("test", "asdf", one letter: lib/no.ts).
const FOR_EXAMPLE = ['the days until my next exam', 'a shopping list sorted by aisle', 'flashcards for French words'];
/** In the app's menu, when the change was made and what looks after somebody was put back. */
const CARE_KEPT = 'We kept the lines about getting help and the safe limits as they were.';
const FAIL: Record<string, string> = {
  // The reasons that pass (no signal, busy, the day's limit) have their words in lib/ai.ts: it tries again by itself for those.
  lost: 'It broke off before it was finished, more than once. Your app is as it was. Try again in a while.',
  cut: 'It ran out of time before it finished. Try again, or ask for a little less at first and add to it after.',
  ai: STORE ? 'The AI could not make it this time. Try again.' : 'The AI could not write it this time. Try again.',
  no_code: 'This link cannot make new apps.',
  declined: STORE ? 'That is not something this app will make.' : 'That is not something this app will build.',
  adult: 'This kind of app is for over-18s.',
  blocked: 'You can’t make new apps on this phone. The ones you have are kept.',
  age: `Making apps with the AI is for ${MAKE_FROM} and over.`,
  stopped: 'Stopped.',
  // A change made as quick edits, and nothing else, that did not fit.
  edits: 'That change did not fit this time. Try saying it another way, or ask for one thing at a time.',
  // No change is turned away for its size since 23 December 2026 (lib/remake.ts). What can still go wrong with one made again:
  old_data: 'The new version could not open what you saved in it, so your app is as it was. Try again, or say it another way.',
  // One of our health apps, and the change took out a helpline, a limit or the like, and could not be made without that (lib/care.ts; the same
  // words as our server's, CARE_NO in supabase/functions/make/care.ts).
  care_gone: 'That change would take out something this app needs to look after you, so your app is as it was. Try asking for it another way.',
  rewrite: 'The change could not be made this time, so your app is as it was. Try again.',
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
  // One that we have ready says so first (row 7.6; HaveIt.tsx): it takes no place, so it comes before the plans.
  const [have, setHave] = useState(() => (PAYS && !editId && !held ? readyFor(peekWish()) : null));
  const [gated, setGated] = useState(() => !editId && !held && !have && !needsCare(peekWish()) && needsPlan());
  const [first] = useState(() => (forgetNo(), editId || gated ? '' : held ? held.wish : takeWish())); // typed on the first screen: start straight away
  const [text, setText] = useState(first);
  const [checking, setChecking] = useState(false);
  // An app made from a description is changed as one (lib/plans.ts): what it is on now, and the new one once there is one to show.
  const byPlan = PLAN_WAY && !!old && isPlan(keptAs(old.id));
  const [again, setAgain] = useState(false);
  const [next, setNext] = useState('');
  const [empty, setEmpty] = useState(() => vague(first) && !!first); // a wish with nothing in it: asked about first
  const [missed, setMissed] = useState(false); // the button was tapped with nothing to make yet
  const box = useRef<HTMLDivElement>(null);
  // Somebody who may be hurting gets the numbers to call first (22 December 2026, found by a walk as Apple's reviewer): before the question
  // about Claude, the plans page, any request and any count. The phone knows such words by itself, as Ready now does.
  const [hurting] = useState(() => needsCare(editId ? ask : first));
  const [phase, setPhase] = useState<'ask' | 'journey' | 'writing' | 'fail'>(hurting ? 'fail' : editId && ask ? 'writing' : first && !empty && !have ? 'journey' : 'ask');
  const [round, setRound] = useState(first && !empty && !have ? 1 : 0); // a fresh journey each time they start again
  // Whether the wish was sent off from this page, which says Julian does not see it (22 December 2026): then he does not.
  const [here, setHere] = useState(!!held?.quiet);
  const [soFar, setSoFar] = useState('');
  const [secs, setSecs] = useState(0);
  const [why, setWhy] = useState(hurting ? 'declined_care' : '');
  const stop = useRef<AbortController | null>(null);
  const latest = useRef('');
  const started = useRef(false);
  const ai = useAi();
  // The App Store version's box here says why when an app cannot be made, and tries again, as the first screen's does (row 10.1).
  const making = useMaking();
  const words = useRef(text);
  words.current = text;
  // The box itself. In the App Store version that is the first screen's own, with their words in it: this page had a second, bare one, and closing what was being
  // made ended there (Julian's recording, 1 January 2027, 6:16: "where's the branding?", "no work has been done on it").
  const toBox = () => {
    if (!STORE || editId) return setPhase('ask');
    stop.current?.abort();
    holdWish(words.current.trim());
    go('start', undefined, true);
  };
  const noBox = STORE && !editId && phase === 'ask' && !have && !gated;
  useEffect(() => {
    if (noBox) toBox();
  }, [noBox]); // eslint-disable-line react-hooks/exhaustive-deps
  useCalmFrame();

  useEffect(() => {
    if (!gated) return;
    const words = peekWish();
    hideWish(words);
    let here = true;
    void beforePlans(words).then((no) => {
      if (!here) return;
      if (!no) return go('pay', { w: 'more' }, true);
      takeWish();
      setText(words);
      setWhy(no);
      setPhase('fail');
      setGated(false);
    });
    return () => void (here = false);
  }, [gated]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Our server counts the free app and the free change too, and turns away one more without a plan (why "plan"). Somebody who has a
   *  plan that it has not heard of yet: it is told now, asks the shop itself, and the same is asked for once more, with no tap. */
  const toldNow = useRef(false);
  const tooBig = useRef(''); // the change that edits did not fit: for that one writeApp in lib/make.ts goes straight to making the app again
  const onScreen = useRef(true);
  useEffect(() => ((onScreen.current = true), () => void (onScreen.current = false)), []);
  const toPlans = (words: string): void => {
    if (getAccess().open) {
      if (!toldNow.current) {
        toldNow.current = true;
        return void tellServer().then(() => onScreen.current && run(words));
      }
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
    if (needsCare(wish)) {
      setWhy('declined_care');
      return setPhase('fail');
    }
    if (!old && vague(wish)) {
      setEmpty(true);
      return toBox();
    }
    setEmpty(false);
    const ready = PAYS && !old ? readyFor(wish) : null;
    if (ready) return setHave(ready);
    // A new app is built on the journey: looks and questions, answered while it is made. A change is one rewrite.
    if (!old && needsPlan()) {
      holdWish(wish);
      return setGated(true); // read first, then the plans (above)
    }
    // One of our own apps never counts, and once it is changed it is one of theirs (23 December 2026, rows 6.8 and 7.2): with no room for one
    // more, the plans say so first, the words held in the app's own box.
    if (old && needsPlan() && ours(appHtml(old.id)))
      return void beforePlans(oldWish, wish).then((no) => {
        if (!onScreen.current) return;
        if (!no) return holdAsk(old.id, wish), go('pay', { w: 'more' }, true);
        setWhy(no);
        setPhase('fail');
      });
    // One change comes before paying (22 December 2026, row 6.5): the next goes to the plans first, its words still held.
    if (old && needsPlanToChange())
      return void beforePlans(oldWish, wish).then((no) => {
        if (!onScreen.current) return; // they went back while it was read
        if (!no) return toPlans(wish);
        setWhy(no);
        setPhase('fail');
      });
    if (!old) {
      setRound((n) => n + 1);
      return setPhase('journey');
    }
    const kind = old ? 'change' : 'build';
    const t0 = Date.now();
    stop.current = new AbortController();
    latest.current = '';
    setSoFar('');
    setNext('');
    setChecking(false);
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
      if (old && (checked || !CODE_WAY)) countEdit(); // once it has been checked: one that the checks turn down is not the free one (24 December 2026)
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
        setNext(r.html);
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
        // One of our own health apps: what looks after somebody in it is still there, and still to be seen (lib/care.ts). '' for any other.
        const from = careId(before);
        const lost = async (html: string) => careLost(before, html, await unseen(id0, before, html, appSetup(id0), appBrought(id0)));
        const early = STORE ? seeApp(about, withoutName(old, r.html).html, stop.current?.signal, from ? { from, lost } : undefined) : undefined;
        const reading = STORE ? Promise.resolve('') : reads(r.html);
        // Stopped while it was being read: the app stays as it was, so nothing that nobody has read is ever saved.
        const read = (x: Made): void => (stop.current?.signal.aborted ? undefined : done(x, true));
        // An app made again whole was opened with what is saved in it before these edits: one that has been edited since is opened so once more, and
        // when it no longer can, the page from before the edits stands (23 December 2026, the review of 0.89.0).
        const opens = async (html: string): Promise<string> => (r.how !== 'page' || html === r.html || !(await opensWith(id0, html, before, appSetup(id0), appBrought(id0))) ? html : r.html);
        // In the App Store version only a page our server has passed takes its place (row 2.3 of tests/launch.md).
        const clear = async (html: string): Promise<void> => {
          html = await opens(html);
          const bare = withoutName(old, html);
          const c = await clearApp(about, bare.html, stop.current?.signal, html === r.html ? early : undefined, from ? { from, lost } : undefined);
          if (!c.ok || c.html === bare.html) return read(c.ok ? { ...r, html } : c);
          const left = r.left || (c.put ? CARE_KEPT : undefined);
          // Our server's own edit came last. What it made is all that may open here, so it opens with what is saved, or the app stays as it was.
          const last = bare.back(c.html);
          read(r.how === 'page' && (await opensWith(id0, last, before, appSetup(id0), appBrought(id0))) ? { ok: false, why: 'old_data' } : { ...r, html: last, left });
        };
        // On the web link the phone asks for that edit itself.
        const kept = async (html: string): Promise<string> => {
          const gone = from ? await lost(html) : null;
          if (!gone) return html;
          const bare = withoutName(old, html);
          const fixed = await fixLook(oldWish, bare.html, gone.say.slice(0, 1000), stop.current?.signal);
          return fixed.ok && !(await lost(fixed.html)) ? bare.back(fixed.html) : '';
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
          html = await opens(html);
          html = await kept(html);
          if (!html) return read({ ok: false, why: 'care_gone' });
          const no = (await reading) || (html !== r.html ? await reads(html) : '');
          read(no ? { ok: false, why: no } : { ...r, html });
        }).catch(async () => {
          if (STORE) return clear(r.html);
          const no = (await reading) || ((await kept(r.html)) === r.html ? '' : 'care_gone');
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
        else saveAppHtml(old.id, withoutPlace(r.html), wish, r.how === 'page');
        leaveBuild(); // done: a phone switched off this moment must not do it twice
        if (STORE && r.left) saveLeft(old.id, [r.left]);
        toast(r.say || 'Changed. Undo is in the menu'); // and at the top of Customise, while that is open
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
    const id0 = old?.id || '';
    const data = read<Record<string, unknown>>('d:' + id0, {});
    // Edits that did not fit are not paid for again when it is tried once more on this screen, by itself or by a tap (23 December 2026).
    const kept = old ? { data, setup: appSetup(id0), brought: Object.keys(data).length ? [] : appBrought(id0), asks: pastOf(id0).asks, noEdits: tooBig.current === wish, unfit: () => void (tooBig.current = wish) } : undefined;
    const sig = stop.current.signal;
    void writeApp(req, (t) => void (latest.current = t), sig, kept).then(async (r) => {
      if (!r.ok || !old || !sent) return done(r, false);
      // Written again whole: it takes the old one's place only when it opens with what is really saved in it (23 December 2026). One edit
      // may put that right, in words that hold nothing of theirs; if it still does not, the app stays as it was.
      let page = r.html;
      if (r.how === 'page') {
        setNext(sent.back(page));
        setChecking(true);
        const opens = (x: string): Promise<string> => opensWith(id0, sent.back(x), appHtml(id0), appSetup(id0), appBrought(id0));
        const wrong = await opens(page);
        if (sig.aborted) return;
        if (wrong) {
          const fixed = await fixLook(oldWish, page, `Put this one fault right and change nothing else: ${wrong}`, sig);
          if (sig.aborted) return;
          if (fixed.ok) page = fixed.html;
          const still = fixed.ok ? await opens(page) : wrong;
          if (sig.aborted) return;
          track('app_remake', { fault: 1, ok: still ? 0 : 1 });
          if (still) return done({ ok: false, why: 'old_data' }, false);
        }
      }
      done({ ...r, html: sent.back(page) }, false);
    });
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
    if (old && hurting) return; // the numbers are on the screen, and nothing begins
    // One of our own becomes a version of theirs with its first change (row 7.2 of tests/launch.md, 23 December 2026): the page in the build stays
    // as it came, and so does the one kept for Undo.
    if (old && ask) run(ask);
    else go(old ? 't/' + old.id : '', undefined, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // While it is being changed: the clock, from the yes to the AI, and how much has come.
  const agreed = useAiPermission();
  useEffect(() => {
    if (phase !== 'writing' || !agreed) return;
    const t0 = Date.now();
    const clock = window.setInterval(() => {
      setSecs(Math.round((Date.now() - t0) / 1000));
      setSoFar(latest.current);
    }, 500);
    return () => window.clearInterval(clock);
  }, [phase, agreed]);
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
  const spent = useAgain(phase === 'fail' ? why : '', () => run(old ? ask : text.trim()));

  const back = () => {
    stop.current?.abort();
    if (old && phase === 'fail' && (why === 'declined_care' || (STORE && passes(why)))) holdAsk(old.id, ask); // to say it another way, or it could not be done just now: the words wait in the box
    if (!old && STORE && phase === 'fail' && why === 'declined_care') holdWish(text.trim()); // and in the first screen's (Home.tsx)
    go(old ? 't/' + old.id : '', undefined, true);
  };

  if (gated)
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Back" sound="back" onClick={back}>
            <I.back />
          </IconBtn>
        </div>
        <div className="scr-body">
          <div className="k-empty" role="status">
            {STORE && <p>Reading what you asked for</p>}
          </div>
        </div>
      </div>
    );
  if (PAYS && have)
    return (
      <HaveIt
        id={have}
        wish={text.trim()}
        onBack={() => (setHave(null), toBox())}
        onOwn={() => {
          setHave(null);
          run(text.trim());
        }}
      />
    );
  if (phase === 'journey')
    return (
      <Journey
        key={round}
        wish={text.trim()}
        quiet={here}
        k={route.q.k}
        from={round === 1 ? held : null}
        onBack={() => toBox()}
        onFail={(w) => {
          // "Not now" to sending it to the AI: back to their words, nothing lost.
          if (w === 'consent') return toBox();
          if (w === 'plan') return toPlans(text.trim());
          setWhy(w);
          setPhase('fail');
        }}
      />
    );

  if (phase === 'writing' && old && byPlan) return <Changing name={old.name} now={keptAs(old.id)} next={next} data={'d:' + old.id} chars={soFar.length} again={again} checking={checking} secs={agreed ? secs : -1} onStop={back} />;
  if (CODE_WAY && phase === 'writing' && old) return <ChangingPage id={old.id} name={old.name} next={next} soFar={soFar} checking={checking} secs={agreed ? secs : -1} onStop={back} />;

  if (phase === 'fail' && STORE && why === 'blocked') return <Blocked />;
  if (phase === 'fail' && STORE && (why === 'declined' || why === 'adult'))
    return (
      <Refused
        sentence={FAIL[why]}
        own={why === 'adult'}
        asked={old ? ask : text.trim()}
        change={old ? 'Back to the app' : 'Change what I asked for'}
        onChange={() => (old ? back() : toBox())}
        onBack={back}
        onSafe={(wish) => {
          // Another app, started the way any other is, from the words the server gave for it.
          holdWish(wish);
          go('make', { k: uid() }, true);
        }}
      />
    );
  if (phase === 'fail' && why === 'declined_care') return <Care say={STORE ? lastNo().say : ''} change={old ? 'Back to the app' : 'Change what I asked for'} onChange={() => (old ? back() : toBox())} onBack={back} />;
  if (phase === 'fail') {
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Back" sound="back" onClick={back}>
            <I.back />
          </IconBtn>
          <div className="t-name">
            <span className="clip">{why === 'declined' || why === 'adult' || why === 'care_gone' ? 'Not this one' : 'It did not finish'}</span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body">
          <div className="k-empty">
            <div>
              {/* "For over-18s" would tell a recording how they answered the age question, which stays on this phone. */}
              <p data-private={why === 'adult' || undefined}>{(why === 'declined' && (byPlan || (!old && DESIGN === 'plan')) && lastNo().say) || (why === 'cannot' && whyCannot()) || (passes(why) ? whyNow(why, old ? 'change' : 'wish', spent) : FAIL[why] || FAIL.ai)}</p>
            </div>
          </div>
        </div>
        <div className="scr-foot">
          {why !== 'declined' && !['no_code', 'off', ...DAYS, 'adult', 'blocked', 'age'].includes(why) && (
            <Slab tone="acc" size="lg" onClick={() => run(old ? ask : text.trim())}>
              Try again
            </Slab>
          )}
          <Slab size="lg" sound="back" onClick={() => (old ? back() : toBox())}>
            {old ? 'Back to the app' : 'Change what I asked for'}
          </Slab>
        </div>
      </div>
    );
  }

  if (noBox) return <div className="scr mk" />;

  // Nothing to make yet: an empty box, or words that say nothing. The same words get the same answer from the first screen's arrow (run,
  // above). Until 22 December 2026 four letters were counted instead: "test" was sent off to do nothing at all, and "gym" and "5k" were not.
  const bare = vague(text);
  const make = () => {
    if (bare) {
      setMissed(true);
      if (text.trim()) setEmpty(true);
      const at = box.current?.querySelector('textarea');
      at?.focus();
      return at?.setSelectionRange(text.length, text.length);
    }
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
          <MakeBox text={text} setText={setText} box={box} />
          <p className="small muted">
            <b className="mk-miss" role="status">
              {bare && (missed || (STORE && empty)) ? (STORE && empty && missed ? 'Say in a few words what it should do, or tap one below. ' : 'Say in a few words what it should do. ') : ''}
            </b>
            {STORE ? (
              // Untrue as it was for one of ours, which opens with nothing sent: "habits", stopped halfway (30 December 2026).
              agreed ? 'What you type may go to Claude, an AI made by Anthropic.' : 'If this needs Claude, an AI made by Anthropic, we ask you first.'
            ) : (
              <>
                This goes to our AI to build it. {MAKER} does not see it.
              </>
            )}
          </p>
          <MakingLine making={making} typed={text} />
          {(empty || !text.trim()) && (
            <>
              <span className="fc-side">{empty ? 'For example, tap one' : 'Or tap one'}</span>
              <div className="mk-ideas">
                {(empty ? FOR_EXAMPLE : rank(whoIs(getTools()), { count: 4 }).map((i) => i.words)).map((idea) => (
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
        <Slab
          tone="acc"
          size="lg"
          sound="pick"
          disabled={!STORE && !ai}
          className={bare ? 'is-off' : undefined}
          aria-disabled={bare || undefined}
          onClick={() => (making.can || bare || needsCare(text) || opensAnyway(text) ? make() : void making.again().then((can) => can && make()))}
        >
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
  const doc = useMemo(() => (made.ok ? peekDoc(made.html, read<Record<string, unknown>>(data, {}), undefined, null, made.font) : ''), [made, data]);
  const pct = checking ? 97 : Math.round(3 + 94 * planShare(chars, again, Math.max(3000, now.length)));
  const line = checking ? 'Checking it before it opens' : again ? 'Putting the last parts right' : chars ? 'Making the change' : READING;
  return <ChangeWait name={name} page={page} doc={doc} done={!!next} pct={pct} line={line} takes="about half a minute" secs={secs} onStop={onStop} />;
}

const READING = 'Reading your app and what you asked for';

/**
 * The same for an app whose page the AI wrote. Until 22 December 2026 this showed the app's name on a card, a sentence of ours under it
 * and a second one beside the bar, a count of lines, and the new page half written with none of its colours. Now it is their app as it
 * is, drawn as the library draws it, then the new one once it is whole; one line that says what is going on; and a bar that moves only
 * when something has come from the AI.
 */
function ChangingPage({ id, name, next, soFar, checking, secs, onStop }: { id: string; name: string; next: string; soFar: string; checking: boolean; secs: number; onStop: () => void }) {
  const now = appHtml(id);
  const page = next || now;
  const doc = useMemo(() => {
    const kv = read<Record<string, unknown>>('d:' + id, {});
    const font = appFontId(id);
    return peekDoc(forWhom(page), kv, appSetup(id), Object.keys(kv).length ? [] : appBrought(id), font ? fontById(font) : null, appAccent(id) || null);
  }, [page, id]);
  // A whole page again is judged by how long the one before it is. Edits are a few short pieces, and nobody knows how many.
  const whole = /<(?:!doctype|html|head|style|body)\b/i.test(soFar.slice(0, 400));
  // (One made again from the app in short is at most about 40,000 letters, however long the old one was: lib/remake.ts.)
  const share = !soFar ? 0 : whole ? soFar.length / Math.min(Math.max(now.length, 20000), 44000) : 0.8 * (1 - Math.exp(-soFar.length / 2500));
  const far = useRef(0);
  far.current = Math.max(far.current, checking ? 97 : Math.min(94, Math.round(share * 100)));
  const line = checking ? 'Checking every button works' : whole ? 'Making the whole app again with your change' : soFar ? 'Making the change' : READING;
  const again = useRef(false); // once it is known to be the longer way it stays so, or the words would change under them
  again.current ||= whole;
  return <ChangeWait name={name} page={page} doc={doc} done={!!next} pct={far.current} line={line} takes={again.current ? 'two or three minutes' : 'a minute or two'} secs={secs} onStop={onStop} />;
}

/** What both of them look like. `secs`: since the yes to the AI, or -1 before it, when nothing is said, because nothing is being done. */
function ChangeWait({ name, page, doc, done, pct, line, takes, secs, onStop }: { name: string; page: string; doc: string; done: boolean; pct: number; line: string; takes: string; secs: number; onStop: () => void }) {
  const [bg = '', acc = ''] = conceptOf(page.slice(0, 1500)).colours;
  const title = `Changing ${name}`;
  const ref = useWhole(title);
  return (
    <div className="scr mk">
      <div className="scr-top">
        <IconBtn label="Stop" sound="back" onClick={onStop}>
          <I.close />
        </IconBtn>
        <div className="t-name">
          <span className="clip" ref={ref}>
            {title}
          </span>
        </div>
        <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
          {secs < 0 ? '' : `${secs}s`}
        </span>
      </div>
      <div className="scr-body">
        <div className="mk-stage">
          <BigPhone bg={bg || '#fff'} whole>
            <iframe className="mk-frame" title={done ? 'Your app, changed' : 'Your app, as it is'} sandbox="allow-scripts" tabIndex={-1} aria-hidden="true" srcDoc={doc} />
          </BigPhone>
        </div>
        {secs >= 0 && (
          <div className="mk-status">
            <span className="mk-bar" aria-hidden="true">
              <i style={{ width: pct + '%', background: acc || undefined }} />
            </span>
            <span className="mk-line">
              <b role="status">{lineDown() ? 'Waiting for your connection' : line}</b>
            </span>
            <span className="small muted">It takes {takes}. What you saved in it stays, and your app is as it was until this is ready.</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** The box, finishing its own sentence while it is empty (as on the first screen), with the same light going round it.
 *  On its own so the typing redraws nothing else. */
function MakeBox({ text, setText, box: ref }: { text: string; setText: (t: string) => void; box: React.RefObject<HTMLDivElement | null> }) {
  const hint = useTyped(HINTS, !text);
  const [cut, setCut] = useState(false);
  const put = (next: string) => {
    const r = wishThatFits(next, text);
    setCut(r.cut);
    setText(r.text);
  };
  const cv = useRef<HTMLCanvasElement>(null);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
  );
  return (
    <>
    <div className="h-ask mk-box" ref={ref}>
      <DictField className="mk-text" multiline autoFocus value={text} onChange={put} max={WISH_BOX} placeholder={hint} label="Make me a" />
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
    </div>
    {cut && text.trim() && (
      <p className="wish-cut" role="status">
        {WISH_CUT}
      </p>
    )}
    </>
  );
}
