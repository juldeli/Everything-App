// The builder: people make a tool by tapping buttons, general to narrow.
// One decision per screen, nothing pre-picked, and the tool takes shape as they answer.
import { dayWay } from '../lib/units';
import { useEffect, useReducer, useRef, useState } from 'react';
import { go, type Route } from '../lib/router';
import { sfx } from '../lib/sound';
import { type Had, aiOn, askFix, askPlan, needsCare, takeFix } from '../lib/ai';
import { applyTheme, getTools, saveTool } from '../lib/tools';
import { getSettings, hideWords, plainError, track } from '../lib/track';
import { write } from '../lib/store';
import { cx, dayKey } from '../lib/util';
import { MAKER } from '../config';
import { helpWay } from '../lib/help';
import { HelpAbroad } from '../pieces/No';
import { type Branch, type Ctx, type Def, type Opt, type Step, TOP, answerText, defById, lookSteps, makeTool, many, one, resolve, toolName, typed } from '../recipe/catalog';
import { AI_DEF, planDef, rawOf, rawOfCfg } from '../recipe/plan';
import { HUES, type Hue, type Plan, type Tool } from '../recipe/types';
import { Blob, I, IconBtn, NumberSheet, PagedList, Sheet, Slab, TextSheet, confetti, toast } from '../ui/kit';
import { LineIcon } from '../ui/icons';
import { useCalmFrame } from './Journey';

// Everything's own screens carry line icons, never emoji (0.19). The catalog still names each option by an emoji, which
// is also a tool's face: here each one is drawn as the nearest line icon, and one with no near icon shows none.
const EMOJI_ICON: Record<string, string> = {
  '📊': 'chart', '🍎': 'food', '😴': 'bed', '🏃': 'dumbbell', '💷': 'coin', '✅': 'check', '📚': 'book', '🗞️': 'note', '🔥': 'flame',
  '⭕': 'grid', '🌱': 'leaf', '📝': 'note', '📅': 'calendar', '🧘': 'leaf', '📵': 'lock', '🗓️': 'calendar', '🔢': 'grid', '📦': 'layers',
  '📖': 'book', '💪': 'dumbbell', '💧': 'drop', '🏋️': 'dumbbell', '🌙': 'moon', '⭐': 'star', '⏳': 'timer', '🧾': 'list', '🧩': 'game',
  '🧑': 'person', '🤝': 'people', '🗒️': 'note', '📸': 'camera', '📉': 'trend', '📈': 'trend', '📆': 'calendar', '💼': 'folder', '💶': 'coin',
  '💵': 'coin', '👀': 'eye', '🍗': 'food', '🌡️': 'sun', '🌍': 'globe', '🌅': 'sun', '🃏': 'cards', '⛳': 'flag', '⚖️': 'scale', '⏱️': 'timer',
  '🫙': 'cup', '🫀': 'heart', '🪜': 'trend', '🧴': 'drop', '🧠': 'bulb', '🧑‍🤝‍🧑': 'people', '🦵': 'dumbbell', '🥵': 'flame', '🥫': 'food',
  '🥦': 'leaf', '🥛': 'cup', '🥑': 'food', '🤷': 'question', '🤩': 'star', '🛏️': 'bed', '🛍️': 'tag', '🛌': 'bed', '🚆': 'pin', '😤': 'bolt',
  '🗺️': 'pin', '🗣️': 'chat', '🗂️': 'folder', '🕘': 'clock', '🕒': 'clock', '🔬': 'search', '🔙': 'repeat', '🔕': 'bell', '🔎': 'search',
  '🔋': 'bolt', '🔀': 'shuffle', '📶': 'chart', '📰': 'note', '📥': 'download', '📣': 'speaker', '📜': 'note', '📓': 'book', '📒': 'book',
  '📋': 'list', '💻': 'keyboard', '💸': 'coin', '💬': 'chat', '👟': 'dumbbell', '👆': 'check', '🐖': 'coin', '🏷️': 'tag', '🎯': 'target',
  '🎟️': 'tag', '🎉': 'star', '🍽️': 'food', '🍶': 'cup', '🍳': 'food', '🍞': 'food', '🍔': 'food', '🍌': 'food', '🌳': 'leaf', '🌦️': 'sun',
  '🌤️': 'sun', '🌚': 'moon', '⬇️': 'download', '⬆️': 'upload', '➕': 'plus', '✔️': 'check', '✏️': 'pencil', '✈️': 'globe', '⚽': 'game',
  '⚡': 'bolt', '♦️': 'cards', '☕': 'cup', '☑️': 'check', '☀️': 'sun', '⌨️': 'keyboard', '₿': 'coin',
};
function OptIcon({ emoji }: { emoji: string }) {
  const name = EMOJI_ICON[emoji];
  return name ? (
    <span className="b-opt-em" aria-hidden="true">
      <LineIcon name={name} size={22} />
    </span>
  ) : null;
}

/** The tool being made, shaped like an app's icon: blank until its kind is known, then that kind's line icon, in its own
 *  colour once one is picked. A picture, not a button (Julian, 13 December: the "?" that sat here looked like something to
 *  press for help, when it stood for the app being made). */
function MakingTile({ emoji, hue }: { emoji: string; hue: Hue | null }) {
  const name = EMOJI_ICON[emoji];
  return (
    <span className={cx('b-making', hue && 'has-hue')} data-hue={hue || undefined} role="img" aria-label="Your tool so far">
      {name && <LineIcon name={name} size={20} />}
    </span>
  );
}

// The opener is up to three screens: the kind of thing (area), what it is for (group), and which tool.
type Item = { kind: 'area' } | { kind: 'group' } | { kind: 'tool' } | { kind: 'step'; step: Step } | { kind: 'review' };
/** Tools made from a typed wish: written by the AI, tapped together ('mylog'), or 'custom' from before the blocks existed. */
const WISH = [AI_DEF, 'mylog', 'custom'];
/** A typed wish the AI sent to one of the app's own tools: which tool, and where in the opener it was typed. */
type Sent = { def: string; at: 'area' | 'group' | 'tool'; from: number };
type Draft = { key: string; area: string; group: string; defId: string; wish: string; ai: Plan | null; c: Ctx; t0: number; taps: number; backs: number; editId: string; scope: 'all' | 'setup' | 'look'; preset: boolean; note: string; stepAt: number; fix: string; had: Had | null; sent: Sent | null; said: string; last: string };

const fresh = (key = ''): Draft => ({ key, area: '', group: '', defId: '', wish: '', ai: null, c: { a: {}, o: {} }, t0: Date.now(), taps: 0, backs: 0, editId: '', scope: 'all', preset: false, note: '', stepAt: Date.now(), fix: '', had: null, sent: null, said: '', last: '' });
let draft: Draft = fresh();
// Builder sessions that already produced a tool: going Back into one must not build it twice.
const finishedKeys = new Set<string>();

function startDraft(q: Record<string, string>): void {
  draft = fresh(q.k || '');
  const tool = q.edit ? getTools().find((t) => t.id === q.edit) : undefined;
  if (tool) {
    draft.editId = tool.id;
    draft.defId = tool.def;
    draft.scope = q.scope === 'look' ? 'look' : 'setup';
    draft.c = { a: { ...tool.a }, o: { ...tool.o } };
    draft.ai = tool.plan || null;
    draft.wish = tool.o.thing || '';
    // Sent here to have the AI change it: what they asked for is picked up once, by the screen.
    // A tool the AI made is sent as its plan. One of the app's own logs is written out as a plan.
    draft.had = tool.plan ? { raw: rawOf(tool.plan), fields: tool.plan.fields, views: tool.plan.views } : tool.cfg.kind === 'log' ? rawOfCfg(tool.cfg, tool.name) : null;
    draft.fix = q.fix === '1' && draft.had ? takeFix(tool.id) : '';
    if (draft.fix && !draft.wish) draft.wish = tool.name;
    // What they typed when they made it can be shown again here (given is not theirs: see ownName in track.ts).
    hideWords(draft.wish, draft.fix, ...Object.entries(tool.o).flatMap(([k, v]) => (k === 'given' ? [] : [v])));
  } else if (q.def && defById(q.def)) {
    draft.defId = q.def;
    draft.preset = true;
  }
  track('builder_start', { mode: tool ? 'edit' : 'new', def: draft.defId || null });
}

const topOf = (d: Draft): Branch | undefined => TOP.find((t) => t.id === d.area);
/** The branch whose tools are on offer: the area itself, or the group picked inside it. */
const leafOf = (d: Draft): Branch | undefined => {
  const t = topOf(d);
  return t?.kids ? t.kids.find((k) => k.id === d.group) : t;
};

/** The catalog entry being built: a built-in one, or the one the AI wrote for this wish. */
const defOf = (d: Draft): Def | undefined => (d.defId === AI_DEF ? (d.ai ? planDef(d.ai) : undefined) : defById(d.defId));

function flowOf(d: Draft): Item[] {
  const def = defOf(d);
  const items: Item[] = [];
  if (!d.editId && !d.preset) {
    items.push({ kind: 'area' });
    if (topOf(d)?.kids) items.push({ kind: 'group' });
    if ((leafOf(d)?.defs?.length || 0) > 1) items.push({ kind: 'tool' });
  }
  if (def) {
    const all = [...def.steps, ...lookSteps(def)].filter((s) => !s.when || s.when(d.c));
    const steps = d.scope === 'setup' ? all.filter((s) => s.ch !== 'look') : d.scope === 'look' ? all.filter((s) => s.ch === 'look') : all;
    for (const step of steps) items.push({ kind: 'step', step });
    items.push({ kind: 'review' });
  }
  return items;
}

function answered(item: Item, d: Draft): boolean {
  if (item.kind === 'area') return !!d.area;
  if (item.kind === 'group') return !!d.group;
  if (item.kind === 'tool') return !!d.defId;
  if (item.kind === 'review') return false;
  const s = item.step;
  const v = d.c.a[s.id];
  const ids = new Set(resolve(s.opts, d.c).map((o) => o.id));
  const ok = (id: string) => (id === 'other' ? !!s.other && !!typed(d.c, s.id) : ids.has(id));
  if (s.type === 'many') return Array.isArray(v) && v.length >= (s.min ?? 1) && v.every(ok);
  return typeof v === 'string' && v !== '' && ok(v);
}

export function Builder({ route }: { route: Route }) {
  const q = route.q;
  const stale = finishedKeys.has(q.k || '');
  if (!stale && (q.k || '') !== draft.key) startDraft(q);
  const [, force] = useReducer((n: number) => n + 1, 0);
  const [sheet, setSheet] = useState<null | 'other'>(null);
  const [building, setBuilding] = useState<null | { tool: Tool; parts: string[]; done: number }>(null);
  // While the AI works out a typed wish: the wish, and how many of the waiting lines are ticked.
  const [thinking, setThinking] = useState<null | { wish: string; done: number }>(null);
  useCalmFrame(); // Everything's own black and white frame, like every screen that is not one of their apps
  const thinkRun = useRef(0); // goes up when a wait is cancelled, so a late answer is ignored
  const [declined, setDeclined] = useState<null | 'care' | 'plain'>(null);
  const finished = useRef(false);
  const busy = useRef(false);

  const flow = flowOf(draft);
  const def = defOf(draft);
  const ai = aiOn(); // read once per screen, so what the wish box says and what then happens always agree
  const reviewIdx = flow.findIndex((x) => x.kind === 'review');
  const gap = flow.findIndex((x) => x.kind !== 'review' && !answered(x, draft));
  const maxS = gap >= 0 ? gap : reviewIdx >= 0 ? reviewIdx : flow.length - 1;
  const wanted = q.s === undefined ? (draft.editId ? reviewIdx : 0) : Math.max(0, parseInt(q.s, 10) || 0);
  const s = Math.min(wanted, maxS);
  const returning = q.r === '1' || !!draft.editId;
  const item = flow[s];

  const params = { k: q.k, edit: q.edit, scope: q.scope, def: q.def };
  const goStep = (i: number, replace = false) => go('new', { ...params, s: i, r: returning ? 1 : undefined }, replace);

  useEffect(() => {
    if (stale) go(draft.editId ? 't/' + draft.editId : '', undefined, true);
    else if (q.s === undefined || wanted !== s) go('new', { ...params, s, r: returning ? 1 : undefined }, true);
  });
  useEffect(() => {
    applyTheme((HUES as readonly string[]).includes(one(draft.c, 'hue')) ? (one(draft.c, 'hue') as Hue) : null, (one(draft.c, 'mode') || 'auto') as 'auto' | 'light' | 'dark');
  });
  useEffect(() => {
    draft.stepAt = Date.now();
    busy.current = false;
    setSheet(null);
    // Leaving the screen (the phone's back button, say) gives up on a wish still being worked out.
    thinkRun.current += 1;
    setThinking(null);
  }, [s]);
  useEffect(() => {
    if (!thinking || thinking.done >= 2) return;
    const t = window.setTimeout(() => setThinking((x) => (x ? { ...x, done: x.done + 1 } : x)), 1100);
    return () => window.clearTimeout(t);
  }, [thinking]);
  useEffect(
    () => () => {
      // Which question they had answered last, by its name in the code. Until 22 December 2026 this was the line at the foot
      // of the screen, which holds the answer itself: a name or a number they had typed.
      if (!finished.current && (draft.area || draft.defId) && !draft.editId) track('builder_left', { def: draft.defId || null, step: draft.last || 'start' });
    },
    [],
  );
  // Asked to change a tool the AI built: wait for the plan to come back changed, then ask its
  // questions afresh. The tool itself is only touched when they save at the end.
  useEffect(() => {
    const change = draft.fix;
    const had = draft.had;
    if (!change || !had) return;
    draft.fix = '';
    const run = (thinkRun.current += 1);
    const t0 = Date.now();
    setThinking({ wish: change, done: 0 });
    void askFix(draft.wish, had, change).then((r) => {
      if (thinkRun.current !== run) return;
      setThinking(null);
      track('ai_fix', { result: r.kind === 'refuse' ? 'declined' : r.kind, why: r.kind === 'fail' ? r.why : null, ms: Date.now() - t0, gap: (r.kind === 'log' && r.gap) || null });
      if (r.kind === 'refuse') return setDeclined(r.care ? 'care' : 'plain');
      if (r.kind === 'fail') {
        // "Not now" to sending it: then it is sent nowhere, to us included (22 December 2026). Back to the tool, as it was.
        if (r.why === 'consent') return exit();
        if (needsCare(change)) return setDeclined('care');
        // No answer: the words go to the maker instead, as they did before the AI could do this.
        track('request', { text: change, at: 'fit:' + draft.defId });
        toast(getSettings().track ? 'That could not be changed just now. It has been sent on instead.' : 'That could not be changed just now. Try again in a minute');
        return exit();
      }
      track('request', { text: r.quiet ? null : change, at: 'fix', ai: 'fix', private: r.quiet });
      // From here on it is a tool the AI wrote, whatever it was before. It keeps its entries.
      draft.ai = r.plan;
      draft.defId = AI_DEF;
      // Its questions are new, so their old answers go. The name, the look and the rest stay.
      const stays = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([k]) => !/^q\d+$/.test(k)));
      draft.c = { a: stays(draft.c.a) as typeof draft.c.a, o: { ...(stays(draft.c.o) as typeof draft.c.o), thing: draft.wish } };
      draft.note = 'Changing: ' + (planDef(r.plan).label || '');
      // With questions, the first one says what changed. With none, the review screen has to.
      draft.said = r.plan.questions.length ? '' : r.plan.say;
      force();
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const exit = () => {
    sfx('back');
    if (draft.editId) go('t/' + draft.editId, undefined, true);
    else go('', undefined, true);
  };
  const onBack = () => {
    draft.backs += 1;
    sfx('back');
    if (s === 0 || (draft.editId && item?.kind === 'review')) return exit();
    if (returning && reviewIdx >= 0 && item?.kind !== 'review') return goStep(reviewIdx, true);
    history.back();
  };

  const logAnswer = (stepId: string, choice: string, other = false) => {
    draft.taps += 1;
    draft.last = stepId;
    track('builder_answer', { def: draft.defId || null, step: stepId, choice, typed: other, ms: Date.now() - draft.stepAt });
  };

  const advance = (from: number) => {
    const f = flowOf(draft);
    const rev = f.findIndex((x) => x.kind === 'review');
    if (returning && rev >= 0) {
      const g = f.findIndex((x) => x.kind !== 'review' && !answered(x, draft));
      go('new', { ...params, s: g >= 0 ? g : rev, r: 1 }, true);
    } else go('new', { ...params, s: from + 1 });
  };
  // One answer moves on exactly once, however fast it is tapped.
  const later = (fn: () => void) => {
    if (busy.current) return;
    busy.current = true;
    window.setTimeout(fn, 170);
    window.setTimeout(() => (busy.current = false), 700);
  };

  /* ----- building ----- */
  const build = () => {
    if (!def) return;
    const keep = draft.editId ? getTools().find((t) => t.id === draft.editId) : undefined;
    const res = makeTool(def, draft.c, keep ? { id: keep.id, made: keep.made } : undefined);
    if (!res.ok) {
      track('builder_error', { def: def.id, why: plainError(res.why) }); // the reason can quote an answer they typed
      toast('That did not build. Change an answer and try again.');
      return;
    }
    // Whose name it is (ownName in track.ts): ours or the AI's, unless they typed it or it is made of words they typed.
    const { given: _was, ...o } = res.tool.o;
    const name = res.tool.name.toLowerCase();
    const theirs = one(draft.c, 'name') === 'other' || ['mylog', 'custom'].includes(def.id) || (def.id !== AI_DEF && Object.values(o).some((w) => w.trim().length > 1 && name.includes(w.trim().toLowerCase())));
    const named: Tool = { ...res.tool, o: theirs ? o : { ...o, given: res.tool.name } };
    if (theirs) hideWords(res.tool.name);
    const tool: Tool = keep ? { ...named, fit: keep.fit } : named;
    finished.current = true;
    if (keep) {
      saveTool(tool);
      track('tool_changed', { def: def.id, scope: draft.scope });
      sfx('done');
      toast('Saved');
      finishedKeys.add(draft.key);
      go('t/' + tool.id, undefined, true);
      return;
    }
    sfx('pick');
    setBuilding({ tool, parts: [...def.parts(draft.c), 'Your look'], done: 0 });
  };

  useEffect(() => {
    if (!building || !def) return;
    if (building.done < building.parts.length) {
      const t = window.setTimeout(() => {
        sfx('tap');
        setBuilding((b) => (b ? { ...b, done: b.done + 1 } : b));
      }, 420);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      const { tool } = building;
      saveTool(tool);
      if (def.seed) write('d:' + tool.id, def.seed(draft.c));
      track('builder_done', { def: def.id, kind: tool.cfg.kind, secs: Math.round((Date.now() - draft.t0) / 1000), taps: draft.taps, backs: draft.backs, hue: tool.look.hue, named: one(draft.c, 'name') === 'other' });
      sfx('win');
      confetti();
      finishedKeys.add(draft.key);
      go('t/' + tool.id, { fresh: 1 }, true);
    }, 520);
    return () => window.clearTimeout(t);
  }, [building, def]);

  if (building) {
    const { tool, parts, done } = building;
    return (
      <div className="scr">
        <div className="b-build">
          <span data-hue={tool.look.hue}>
            <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={done} size={104} pulse />
          </span>
          <h1 className="h1">Building {tool.name}</h1>
          <div className="b-build-list" data-own>
            {parts.map((p, i) => (
              <div key={p + i} className={cx(i < done && 'is-done')}>
                <I.check />
                {p}
              </div>
            ))}
          </div>
          <div className="b-bar" role="progressbar" aria-valuenow={Math.round((done / parts.length) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${(done / parts.length) * 100}%` }} />
          </div>
        </div>
      </div>
    );
  }
  if (thinking) {
    const lines = ['Reading what you asked for', 'Choosing what to keep track of', 'Writing your questions'];
    return (
      <div className="scr">
        <div className="b-wait">
          <Blob emoji="✨" hue={null} shape={thinking.done} size={104} pulse />
          <h1 className="h1 b-think" data-own>
            “{thinking.wish}”
          </h1>
          <div className="b-build-list">
            {lines.map((line, i) => (
              <div key={line} className={cx(i <= thinking.done && 'is-done')}>
                <I.check />
                {line}
              </div>
            ))}
          </div>
        </div>
        <div className="scr-foot">
          <Slab
            tone="flat"
            sound="back"
            onClick={() => {
              thinkRun.current += 1;
              setThinking(null);
            }}
          >
            Cancel
          </Slab>
        </div>
      </div>
    );
  }
  if (stale || !item) return null;

  /* ----- what this screen asks ----- */
  let qText = '';
  let sub = '';
  let opts: Opt[] = [];
  let multi = false;
  let ui: 'list' | 'swatch' | 'emoji' = 'list';
  let other: Step['other'];
  let picked: string[] = [];
  let stepId = '';
  let min = 1;
  let max = 99;

  // With AI the wish can be a short sentence. Without it the wish becomes the tool's name, so it stays short.
  const wish: Step['other'] = { label: 'something else', title: 'Make me a…', kind: 'text', ph: 'A few words, like: mood diary', maxLength: ai ? 60 : 30, request: true };
  if (item.kind === 'area') {
    qText = 'Make me a…';
    sub = 'Tap one. It takes about a minute, all taps.';
    opts = TOP.map((t) => ({ id: t.id, label: t.label, emoji: t.emoji, eg: t.eg }));
    stepId = 'area';
    picked = draft.area ? [draft.area] : [];
    other = wish;
  } else if (item.kind === 'group') {
    const top = topOf(draft);
    qText = top?.q || 'For what?';
    opts = (top?.kids || []).map((t) => ({ id: t.id, label: t.label, emoji: t.emoji, eg: t.eg }));
    stepId = 'group';
    picked = draft.group ? [draft.group] : [];
    other = { ...wish, label: 'Something else', title: top?.q || 'For what?' };
  } else if (item.kind === 'tool') {
    const leaf = leafOf(draft);
    qText = leaf?.q || 'Which one?';
    opts = (leaf?.defs || []).flatMap((id) => {
      const d = defById(id);
      return d ? [{ id: d.id, label: d.label, emoji: d.emoji, eg: d.eg, like: d.like }] : [];
    });
    stepId = 'tool';
    picked = draft.defId ? [draft.wish ? 'other' : draft.defId] : [];
    other = { ...wish, label: 'Something else', title: leaf?.q || 'Which one?' };
  } else if (item.kind === 'step') {
    const st = item.step;
    qText = resolve(st.q, draft.c);
    sub = st.sub ? resolve(st.sub, draft.c) : '';
    opts = resolve(st.opts, draft.c);
    multi = st.type === 'many';
    ui = st.ui || 'list';
    other = st.other;
    stepId = st.id;
    min = st.min ?? 1;
    max = st.max ?? 99;
    picked = multi ? many(draft.c, st.id) : one(draft.c, st.id) ? [one(draft.c, st.id)] : [];
  }

  /** A typed wish with no AI to hand: the tap-together log, the same questions for everyone. */
  const setCustom = (thing: string, at: string, quiet = false) => {
    draft.c = { a: {}, o: { thing } };
    draft.defId = 'mylog';
    draft.ai = null;
    draft.wish = thing;
    track('request', { text: quiet ? null : thing, at });
  };

  /**
   * A typed wish with AI: wait for its plan, then carry on with the questions it wrote.
   * `not` is set when the wish was sent to one of the app's own tools and they said that was not
   * what they meant: the AI is asked again, and told to build theirs from scratch.
   */
  const think = async (wish: string, at: 'area' | 'group' | 'tool', not = '') => {
    // Before anything is sent or asked (22 December 2026): the phone knows such words by itself.
    if (needsCare(wish)) return setDeclined('care');
    const from = not && draft.sent ? draft.sent.from : s;
    const run = (thinkRun.current += 1);
    const t0 = Date.now();
    setThinking({ wish, done: 0 });
    const r = await askPlan(wish, not);
    if (thinkRun.current !== run) return; // they gave up waiting
    setThinking(null);
    // No answer from the AI, so nobody has looked at the words: the kind message, and no log with that name.
    if (r.kind === 'fail' && needsCare(wish)) return setDeclined('care');
    // `gap` is one word for what the wish needed that the app does not have (a timer, sharing). It says nothing about the wish's subject.
    track('ai_plan', { result: r.kind === 'refuse' ? 'declined' : r.kind, why: r.kind === 'fail' ? r.why : null, ms: Date.now() - t0, at, gap: (r.kind === 'log' && r.gap) || null, not: not || null });
    // Nothing about a declined wish is sent anywhere: not its words, not the reason.
    if (r.kind === 'refuse') return setDeclined(r.care ? 'care' : 'plain');
    // No answer: the tap-together version, so nobody is left stuck. After "Not now" to sending it, its words go nowhere.
    if (r.kind === 'fail') setCustom(wish, at, r.quiet || r.why === 'consent');
    else {
      draft.wish = wish;
      draft.ai = r.kind === 'log' ? r.plan : null;
      draft.defId = r.kind === 'log' ? AI_DEF : r.def;
      draft.c = { a: {}, o: r.kind === 'log' ? { thing: wish } : {} };
      // A personal wish (health, feelings, family) is built, but its words are not sent to the maker.
      track('request', { text: r.quiet ? null : wish, at, ai: r.kind, private: r.quiet, ...(not ? { not } : {}) });
    }
    // Sent to one of the app's own tools: remembered, so its first question can offer "Build mine".
    draft.sent = r.kind === 'known' ? { def: r.def, at, from } : null;
    if (at === 'area') draft.area = 'other';
    if (at === 'group') draft.group = 'other';
    draft.note = `Making: ${defOf(draft)?.label || wish}`;
    draft.last = at;
    draft.taps += 1;
    sfx('pick');
    force();
    // Asked again from inside the tool they turned down: its questions are swapped for the new ones, in place.
    later(() => (not ? go('new', { ...params, s: from + 1 }, true) : advance(from)));
  };

  const pick = (id: string) => {
    if (busy.current) return;
    if (item.kind === 'area' || item.kind === 'group') {
      const was = item.kind === 'area' ? draft.area : draft.group;
      if (was !== id) {
        if (item.kind === 'area') {
          draft.area = id;
          draft.group = '';
        } else draft.group = id;
        draft.defId = '';
        draft.wish = '';
        draft.ai = null;
        draft.c = { a: {}, o: {} };
      }
      // A branch that ends in a single tool goes straight to that tool's setup.
      const leaf = leafOf(draft);
      if (leaf?.defs?.length === 1) draft.defId = leaf.defs[0];
      draft.note = draft.defId ? `Making: ${defById(draft.defId)?.label}` : `Making a ${topOf(draft)?.label}${item.kind === 'group' ? ` for ${leaf?.label.toLowerCase()}` : ''}`;
      logAnswer(item.kind, id);
      sfx('pick');
      force();
      later(() => advance(s));
      return;
    }
    if (item.kind === 'tool') {
      if (draft.defId !== id) draft.c = { a: {}, o: {} };
      draft.defId = id;
      draft.wish = '';
      draft.ai = null;
      draft.note = `Making: ${defById(id)?.label}`;
      logAnswer('tool', id);
      sfx('pick');
      force();
      later(() => advance(s));
      return;
    }
    if (item.kind !== 'step') return;
    const st = item.step;
    if (multi) {
      const cur = many(draft.c, st.id);
      const has = cur.includes(id);
      if (!has && cur.length >= max) {
        toast(`Up to ${max} here.`);
        return;
      }
      draft.c.a[st.id] = has ? cur.filter((x) => x !== id) : [...cur, id];
      draft.taps += 1;
      sfx(has ? 'back' : 'pick');
      force();
      return;
    }
    draft.c.a[st.id] = id;
    draft.note = `${st.line}: ${answerText(st, draft.c)}`;
    logAnswer(st.id, id);
    sfx('pick');
    force();
    later(() => advance(s));
  };

  const saveOther = (text: string) => {
    setSheet(null);
    hideWords(text);
    // With or without the AI, words about hurting themselves or not eating are looked for here (ai.ts): the kind message, and
    // never a log with that name. Nothing about it is sent.
    if (other?.kind === 'text' && needsCare(text)) return setDeclined('care');
    if (item.kind === 'area' || item.kind === 'group' || item.kind === 'tool') {
      if (ai) return void think(text, item.kind);
      if (item.kind === 'area') draft.area = 'other';
      if (item.kind === 'group') draft.group = 'other';
      setCustom(text, item.kind);
      draft.note = `Making: ${text}`;
      draft.last = item.kind;
      draft.taps += 1;
      sfx('pick');
      force();
      later(() => advance(s));
      return;
    }
    if (item.kind !== 'step') return;
    const st = item.step;
    draft.c.o[st.id] = text;
    if (multi) {
      const cur = many(draft.c, st.id);
      if (!cur.includes('other')) draft.c.a[st.id] = [...cur, 'other'];
      draft.taps += 1;
      sfx('pick');
      force();
      return;
    }
    draft.c.a[st.id] = 'other';
    draft.note = `${st.line}: ${answerText(st, draft.c)}`;
    // Typed text is only sent when it is a wish for something new. A name or a number stays on the device.
    logAnswer(st.id, 'other', true);
    sfx('pick');
    force();
    later(() => advance(s));
  };

  const cont = () => {
    if (item.kind !== 'step') return;
    const st = item.step;
    if (!Array.isArray(draft.c.a[st.id])) draft.c.a[st.id] = [];
    draft.note = `${st.line}: ${answerText(st, draft.c)}`;
    logAnswer(st.id, many(draft.c, st.id).join(','));
    advance(s);
  };

  /* ----- top bar ----- */
  const segs = flow.filter((x) => x.kind !== 'review');
  const pad = def ? 0 : Math.max(0, 9 - segs.length);
  const chOf = (x: Item) => (x.kind === 'step' ? x.step.ch : 'what');
  const blobHue = (HUES as readonly string[]).includes(one(draft.c, 'hue')) ? (one(draft.c, 'hue') as Hue) : null;
  const blobEmoji = one(draft.c, 'emoji') || def?.emoji || leafOf(draft)?.emoji || topOf(draft)?.emoji || '';
  const top = (
    <div className="b-top">
      <IconBtn label={s === 0 ? 'Close' : 'Back'} sound="none" onClick={onBack}>
        {s === 0 || (draft.editId && item.kind === 'review') ? <I.close /> : <I.back />}
      </IconBtn>
      <div className="b-segs" role="progressbar" aria-valuemin={0} aria-valuemax={segs.length + pad} aria-valuenow={Math.min(s, segs.length)} aria-label="Progress">
        {segs.map((x, i) => (
          <i key={i} className={cx('b-seg', i < s && 'is-done', i > 0 && chOf(x) !== chOf(segs[i - 1]) && 'is-gap')} />
        ))}
        {Array.from({ length: pad }, (_, i) => (
          <i key={'p' + i} className={cx('b-seg', i === 0 && 'is-gap')} />
        ))}
      </div>
      <MakingTile emoji={blobEmoji} hue={blobHue} />
    </div>
  );

  // Shown when the AI will not build a wish, or will not make a change to a tool: then closing it
  // goes back to the tool, which is as it was.
  const closeDeclined = () => {
    setDeclined(null);
    if (draft.editId) exit();
  };
  const declinedSheet = (
    <Sheet open={!!declined} onClose={closeDeclined} title="Not one for this app">
      {declined === 'care' ? (
        <CareWords />
      ) : (
        <p>This app cannot make that one. Try asking for something else.</p>
      )}
      <Slab tone="acc" size="lg" onClick={closeDeclined}>
        OK
      </Slab>
    </Sheet>
  );

  /* ----- review ----- */
  if (item.kind === 'review' && def) {
    const lines: { label: string; value: string; at: number; own?: boolean }[] = []; // own: words or a number they typed
    // One "Tool" line, pointing at the last opener screen, so tapping it reopens that choice.
    const lastPick = flow.reduce((at, x, i) => (x.kind === 'area' || x.kind === 'group' || x.kind === 'tool' ? i : at), -1);
    flow.forEach((x, i) => {
      if (i === lastPick) lines.push({ label: 'Tool', value: WISH.includes(draft.defId) ? draft.wish || def.label : def.label, at: i, own: WISH.includes(draft.defId) });
      if (x.kind === 'step') lines.push({ label: x.step.line, value: answerText(x.step, draft.c), at: i, own: one(draft.c, x.step.id) === 'other' || many(draft.c, x.step.id).includes('other') });
    });
    return (
      <div className="scr">
        {top}
        <div className="scr-body">
          <div className="b-head">
            <h1 className="h1 b-q">{draft.editId ? 'Tap anything to change it' : `${toolName(def, draft.c)} is ready to build`}</h1>
            {!draft.editId && <p className="small muted">Tap a line to change it.</p>}
            {!!draft.editId && !!draft.said && <p className="small muted">{draft.said}</p>}
          </div>
          <PagedList
            items={lines}
            rowH={46}
            keyOf={(l) => l.label + l.at}
            render={(l) => (
              <button
                type="button"
                className="b-rev-row"
                onClick={() => {
                  sfx('tap');
                  go('new', { ...params, s: l.at, r: 1 }, !!draft.editId);
                }}
              >
                <span className="clip">{l.label}</span>
                <b className="clip" data-own={l.own || undefined}>
                  {l.value}
                </b>
                <I.next />
              </button>
            )}
          />
        </div>
        <div className="scr-foot">
          <Slab tone="acc" size="lg" sound="none" onClick={build}>
            {draft.editId ? 'Save changes' : 'Build it'}
          </Slab>
        </div>
        {declinedSheet}
      </div>
    );
  }

  /* ----- a question ----- */
  const n = opts.length + (other ? 1 : 0);
  const cols = ui === 'list' ? (n <= 5 ? 1 : 2) : 4;
  const rows = Math.ceil(n / cols);
  const otherPicked = picked.includes('other');
  // On an opener screen the typed answer is the wish itself.
  const otherText = item.kind === 'step' ? typed(draft.c, item.step.id) : otherPicked ? draft.wish : '';
  const canGo = multi && picked.length >= min;
  // Their typed wish was sent to one of the app's own tools. On its first question they can say
  // that is not what they meant, and have the AI build theirs instead (it is told not to send them back).
  const notThis = ai && !draft.editId && !!draft.wish && !!draft.sent && draft.defId === draft.sent.def && s === draft.sent.from + 1;

  return (
    <div className="scr">
      {top}
      <div className="scr-body">
        <div className="b-head">
          <h1 className="h1 b-q" key={stepId + s}>
            {qText}
          </h1>
          {sub && <p className="small muted">{sub}</p>}
          {notThis && (
            <Slab size="sm" sound="pick" className="b-notthis" onClick={() => draft.sent && void think(draft.wish, draft.sent.at, draft.sent.def)}>
              Not what you meant? Build mine
            </Slab>
          )}
        </div>
        <div className={cx('b-grid', ui !== 'list' && `is-${ui}`, ui === 'list' && cols === 2 && 'is-two')} style={{ ['--cols' as string]: cols, ['--rows' as string]: rows }}>
          {opts.map((o) => {
            const sel = picked.includes(o.id);
            if (ui === 'swatch')
              return (
                <button key={o.id} type="button" data-hue={o.id} className={cx('k-slab b-sw', sel && 'is-sel')} aria-label={o.label} aria-pressed={sel} onClick={() => pick(o.id)}>
                  <I.check />
                </button>
              );
            if (ui === 'emoji')
              return (
                <button key={o.id} type="button" className={cx('k-slab b-em', sel && 'is-sel')} aria-label={o.label} aria-pressed={sel} onClick={() => pick(o.id)}>
                  {o.label}
                </button>
              );
            return (
              <button key={o.id} type="button" className={cx('k-slab b-opt', sel && 'is-sel')} aria-pressed={sel} onClick={() => pick(o.id)}>
                <span className="b-opt-in">
                  {o.emoji && <OptIcon emoji={o.emoji} />}
                  <span className="b-opt-tx">
                    <span className="b-opt-label">{o.label}</span>
                    {o.eg && <span className="b-opt-eg">{o.eg}</span>}
                    {o.like && <span className="b-opt-like">{o.like}</span>}
                  </span>
                  {multi && (
                    <span className="b-tick">
                      <I.check />
                    </span>
                  )}
                </span>
              </button>
            );
          })}
          {other && (
            <button
              type="button"
              className={cx('k-slab b-opt', otherPicked ? 'is-sel' : 'is-dashed')}
              style={cols === 2 && n % 2 === 1 ? { gridColumn: 'span 2' } : undefined}
              aria-pressed={otherPicked}
              onClick={() => {
                sfx('tap');
                if (multi && otherPicked) {
                  draft.c.a[stepId] = picked.filter((x) => x !== 'other');
                  force();
                } else setSheet('other');
              }}
            >
              <span className="b-opt-in">
                <OptIcon emoji={other.kind === 'number' ? '🔢' : other.kind === 'date' ? '📅' : '✏️'} />
                <span className="b-opt-tx">
                  <span className="b-opt-label" data-own={(otherPicked && !!otherText) || undefined}>{otherPicked && otherText ? (item.kind === 'step' ? answerTextOther(item.step, draft.c) : otherText) : other.label}</span>
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="scr-foot">
        {multi ? (
          <Slab tone="acc" size="lg" sound="pick" disabled={!canGo} onClick={cont}>
            {picked.length === 0 && min === 0 ? 'None of these' : 'Continue'}
          </Slab>
        ) : (
          <div className="b-note" aria-live="polite">
            {draft.note && (
              <>
                <i />
                <span className="clip" data-own>
                  {draft.note}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {other && other.kind === 'text' && (
        <TextSheet
          open={sheet === 'other'}
          onClose={() => setSheet(null)}
          onSave={saveOther}
          title={other.title}
          placeholder={other.ph}
          maxLength={other.maxLength || 40}
          initial={otherText}
          cta={other.request ? 'Make this' : 'Use this'}
          dictate={!!other.request && ai}
          note={other.request && getSettings().age !== 'u13' ? (ai ? `This goes to our AI, which builds it${getSettings().track ? `, and to ${MAKER}, so he can see what people ask for` : ''}.` : getSettings().track ? 'This is sent to the people who make the app, so they can add it properly.' : undefined) : undefined}
        />
      )}
      {declinedSheet}
      {other && other.kind === 'number' && (
        <NumberSheet
          open={sheet === 'other'}
          onClose={() => setSheet(null)}
          onSave={(num) => saveOther(String(num))}
          title={other.title}
          unit={other.unitFirst ? one(draft.c, 'cur') || '£' : other.unit}
          unitFirst={other.unitFirst}
          dp={other.dp || 0}
          min={other.min}
          max={other.max}
          hint={other.hint}
          cta="Use this"
        />
      )}
      {other && other.kind === 'date' && <DateSheet open={sheet === 'other'} onClose={() => setSheet(null)} onSave={saveOther} title={other.title} />}
    </div>
  );
}

/** What someone is told, instead of getting a tool, when their words are about hurting themselves or not eating. */
export function CareWords() {
  return (
    <>
      <p>This app cannot help with that one.</p>
      {helpWay() !== 'uk' ? (
        <HelpAbroad />
      ) : (
        <p>
          If things are hard at the moment, talking to someone can help. In the UK you can call Samaritans free on <a href="tel:116123">116 123</a>, any time, day or night. If you are under 19, Childline is free on <a href="tel:08001111">0800 1111</a>. Outside the UK, call your local emergency number.
        </p>
      )}
    </>
  );
}

function answerTextOther(step: Step, c: Ctx): string {
  const t = typed(c, step.id);
  if (step.other?.kind === 'number') return `${step.other.unitFirst ? one(c, 'cur') || '£' : ''}${Number(t).toLocaleString('en-GB')}${step.other.unit ? ' ' + step.other.unit : ''}`;
  if (step.other?.kind === 'date') return new Date(t + 'T12:00:00').toLocaleDateString(dayWay(), { day: 'numeric', month: 'short', year: 'numeric' });
  return t;
}

function DateSheet({ open, onClose, onSave, title }: { open: boolean; onClose: () => void; onSave: (day: string) => void; title: string }) {
  const [v, setV] = useState('');
  const today = dayKey();
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= today;
  return (
    <Sheet open={open} onClose={onClose} title={title} top>
      <input className="k-input" type="date" min={today} value={v} onChange={(e) => setV(e.target.value)} aria-label="Date" />
      <Slab tone="acc" size="lg" sound="pick" disabled={!ok} onClick={() => ok && onSave(v)}>
        Use this
      </Slab>
    </Sheet>
  );
}

export type { Def };
