// The rows of the new You (You2.tsx, 23 December 2026). They are today's rows, from You.tsx (the web link) and YouStore.tsx (the App Store
// version): the same words, the same order, the same functions behind them. What is new is only how they look, and that a long explanation
// opens with a tap on its row. Two stay in view, because they say what is happening now: what a switched-off AI permission means, and that
// helping test it records the screen. If You2 is picked, You.tsx and YouStore.tsx go, and nothing of them is lost: tests/you2.py compares.
import { type ReactNode, useState } from 'react';
import { MAKER, PREVIEW, PRIVACY_URL, PUBLIC_CODE, STORE, SUPPORT_URL, TRIES, TRY_KEY } from '../config';
import { aiOn } from '../lib/ai';
import { setAiPermission, setLookPermission, setSharePermission, useAiPermission, useLookPermission } from '../lib/consent';
import { EMAIL } from '../lib/contact';
import { deleteMyData, emptyPhone } from '../lib/forget';
import { forgetKept, settleHeld } from '../lib/keep';
import { PAYS, payOn, plansHere, usePlan } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { read, useStore } from '../lib/store';
import { SETTINGS0, type Settings, buzzOn, canBuzz, getSettings, patchSettings, setHelp, setTracking, sharing, track, tooYoung } from '../lib/track';
import { isIOS, isStandalone } from '../lib/util';
import { useGone } from '../lib/tools';
import { GoneSheet } from '../pieces/Tray';
import { I, Sheet, Slab, Switch, toast } from '../ui/kit';
import { Hold } from '../ui/Hold';
import { Swap } from '../ui/Swap';
import { sayRestore } from './PayV';

type SheetId = 'install' | 'real' | 'reset' | 'forget' | 'delete' | 'gone';
export type RowOf = {
  id: string;
  title: string;
  icon: string;
  tint: string;
  /** Said under the title, always in view. */
  say?: string;
  /** Said when the row is tapped. */
  why?: string;
  on?: boolean;
  flip?: (on: boolean) => void;
  press?: () => void;
  href?: string;
  sheet?: SheetId;
  value?: string;
  danger?: boolean;
};
export type Group = RowOf[];

export function useGroups(open: (id: 'safe' | 'terms' | 'rules' | 'help') => void): Group[] {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const ai = useAiPermission();
  const looks = useLookPermission();
  const plan = usePlan();
  const young = s.age === 'u13'; // no AI and nothing shared, so there is nothing to switch
  const noAi = tooYoung(s.age); // 13 to 17: no AI, but look-ups and sharing are theirs to switch
  const planName = plan.tier === 'year' ? 'Yearly' : plan.tier === 'month' ? 'Monthly' : STORE ? 'No plan' : 'Free';
  const gone = useGone().length; // apps that wait in the tray (pieces/Tray.tsx): here too, for when none is left in the library
  const tray: RowOf[] = gone ? [{ id: 'gone', title: 'Recently removed', icon: 'repeat', tint: '#8e8e93', value: gone === 1 ? '1 app' : `${gone} apps`, sheet: 'gone' }] : [];
  const groups: Group[] = [];
  if (PAYS && plansHere())
    groups.push([
      { id: 'plan', title: 'Your plan', icon: 'star', tint: '#ff9500', value: payOn() ? planName : 'None needed', press: () => go('pay', { w: 'plan' }) },
      ...(STORE && payOn() ? [{ id: 'restore', title: 'Restore purchases', icon: 'repeat', tint: '#34c759', press: () => void sayRestore() }] : []),
    ]);
  const buzzes: RowOf[] = canBuzz() ? [{ id: 'buzzes', title: 'Buzzes', icon: 'phone', tint: '#ff2d55', on: buzzOn(s), flip: (on) => patchSettings({ buzz: on }) }] : [];
  // Only in Julian's own TestFlight build, which can never leave our team: the designs he tries before anybody else has them.
  if (TRIES) groups.push([{ id: 'try', title: 'New designs', icon: 'star', tint: '#ff5a3c', say: 'Try them before they go in', press: () => (sessionStorage.setItem(TRY_KEY, '1'), location.replace(location.pathname)) }]);
  if (STORE) {
    if (!noAi)
      groups.push([
        {
          id: 'ai',
          title: 'AI permission',
          icon: 'chat',
          tint: '#af52de',
          say: ai ? 'What you ask for is sent to Claude.' : 'Nothing is sent to Claude. Your apps still work, and some new ones open without it. Making one from scratch, or asking for a change, waits until you turn this on.',
          on: ai,
          flip: setAiPermission,
        },
      ]);
    groups.push([
      // A yes to Claude covers look-ups, so this one is there only while that is off (lib/consent.ts).
      ...(!young && (noAi || !ai) ? [{ id: 'looks', title: 'Look-ups', icon: 'search', tint: '#30b0c7', why: 'What an app searches for goes to our own server.', on: looks, flip: setLookPermission }] : []),
      ...(!young ? [{ id: 'share', title: 'Share how I use it', icon: 'chart', tint: '#007aff', why: 'Screens and buttons, never your words.', on: sharing(s), flip: setSharePermission }] : []),
      ...buzzes,
    ]);
    groups.push([
      { id: 'safe', title: 'How your apps are kept safe', icon: 'shield', tint: '#34c759', press: () => open('safe') },
      { id: 'privacy', title: 'Privacy Policy', icon: 'lock', tint: '#0a84ff', href: PRIVACY_URL },
      { id: 'terms', title: 'Terms of Use', icon: 'note', tint: '#8e8e93', press: () => open('terms') },
      { id: 'rules', title: 'Content rules', icon: 'flag', tint: '#5856d6', press: () => open('rules') },
      { id: 'help', title: 'Help and contact', icon: 'question', tint: '#30b0c7', say: EMAIL, press: () => open('help') },
    ]);
    groups.push([...tray, { id: 'delete', title: 'Delete my data', icon: 'trash', tint: '#ff3b30', sheet: 'delete', danger: true }]);
    return groups;
  }
  if (!young) {
    if (!PREVIEW)
      groups.push([
        {
          id: 'help-test',
          title: 'Help test it',
          icon: 'eye',
          tint: '#af52de',
          say: 'Records your screen here',
          why: `${MAKER} sees what you ask for, your apps and a recording of your screen, never what you save.`,
          on: s.help === 'yes',
          flip: (on) => (setHelp(on), settleHeld(on)),
        },
      ]);
    groups.push([
      { id: 'share', title: 'Share how I use it', icon: 'chart', tint: '#007aff', why: PREVIEW ? 'Off in this preview.' : 'Screens and buttons, never what you save.', on: !PREVIEW && s.track, flip: (on) => !PREVIEW && setTracking(on) },
      ...(!PREVIEW ? [{ id: 'forget', title: 'Delete what I sent', icon: 'trash', tint: '#8e8e93', sheet: 'forget' as const }] : []),
    ]);
  }
  groups.push([
    ...buzzes,
    ...(!isStandalone() ? [{ id: 'install', title: 'Put it on my home screen', icon: 'home', tint: '#5856d6', sheet: 'install' as const }] : []),
    { id: 'real', title: 'What is real so far', icon: 'shield', tint: '#34c759', sheet: 'real' },
  ]);
  groups.push([
    { id: 'privacy', title: 'Privacy', icon: 'lock', tint: '#0a84ff', href: PRIVACY_URL },
    { id: 'help', title: 'Help and contact', icon: 'chat', tint: '#30b0c7', href: SUPPORT_URL },
  ]);
  groups.push([...tray, { id: 'reset', title: 'Reset the app', icon: 'undo', tint: '#ff3b30', sheet: 'reset', danger: true }]);
  return groups;
}

export function Rows({ groups }: { groups: Group[] }) {
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [why, setWhy] = useState<RowOf | null>(null);
  const [told, setTold] = useState<RowOf | null>(null); // what the open explanation says, kept while its sheet slides away
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const tell = (r: RowOf) => (sfx('tap'), setTold(r), setWhy(r));
  return (
    <>
      {groups.map((g, i) => (
        <div className={g.length > 1 ? 'y2-group' : 'y2-group is-one'} key={g[0]?.id || i}>
          {g.map((r) => (
            <Row key={r.id} r={r} onPress={() => (r.sheet ? (sfx('tap'), setSheet(r.sheet)) : r.press ? (sfx('tap'), r.press()) : r.why && tell(r))} />
          ))}
        </div>
      ))}
      <p className="y2-foot">
        Your apps live on this phone.{!STORE && s.invite && s.invite !== PUBLIC_CODE && <span className="y-code"> Link code {s.invite}</span>}
      </p>
      <Sheet open={!!why} onClose={() => setWhy(null)} title={told?.title}>
        <p>{told?.why}</p>
        <Slab tone="acc" size="lg" onClick={() => setWhy(null)}>
          Got it
        </Slab>
      </Sheet>
      <GoneSheet open={sheet === 'gone'} onClose={() => setSheet(null)} />
      {STORE ? <DeleteSheet open={sheet === 'delete'} onClose={() => setSheet(null)} /> : <WebSheets sheet={sheet} onClose={() => setSheet(null)} />}
    </>
  );
}

/** The marks of the rows, filled, all of one weight, as the ones in the model are. A shape, and what is cut out of it in the card's own colour. */
const SOLID: Record<string, [fill: string, cut?: string]> = {
  list: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M7.5 8h9M7.5 12h9M7.5 16h9'],
  chat: ['M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-5 4.5V17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z', 'M7.5 8.3h9M7.5 12h5.5'],
  search: ['M10.5 2a8.5 8.5 0 0 1 6.8 13.6l4.2 4.2a1.6 1.6 0 0 1-2.3 2.3L15 17.8A8.5 8.5 0 1 1 10.500 2z', 'M10.5 6.500a4 4 0 1 0 0 8a4 4 0 0 0 0-8z'],
  chart: ['M3 13.500a1.500 1.500 0 0 1 1.500-1.500h2A1.500 1.500 0 0 1 8 13.500V21H3zM9.500 4.500A1.500 1.500 0 0 1 11 3h2a1.500 1.500 0 0 1 1.500 1.500V21h-5zM16 9.500A1.500 1.500 0 0 1 17.500 8h2A1.500 1.500 0 0 1 21 9.500V21h-5z'],
  speaker: ['M2.500 9.500a1.500 1.500 0 0 1 1.500-1.500h3.200l5-4.300c.7-.6 1.800-.1 1.800.8v15c0 .9-1.100 1.400-1.800.8l-5-4.300H4a1.500 1.500 0 0 1-1.500-1.500z M16.600 7.300a1.100 1.100 0 0 1 1.600 0a6.800 6.800 0 0 1 0 9.400a1.100 1.100 0 0 1-1.600-1.600a4.500 4.500 0 0 0 0-6.200a1.100 1.100 0 0 1 0-1.600z'],
  shield: ['M12 2l8.500 3.200v6.300c0 5.300-3.600 8.900-8.500 10.500c-4.900-1.600-8.500-5.200-8.500-10.500V5.200z', 'M8.300 12l2.700 2.700l4.800-5.200'],
  lock: ['M7 10V7.500a5 5 0 0 1 10 0V10h.5A2.500 2.500 0 0 1 20 12.500v7a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19.500v-7A2.500 2.500 0 0 1 6.500 10zM9.300 10h5.400V7.500a2.700 2.700 0 0 0-5.400 0z', 'M12 14.500v3'],
  note: ['M6.500 2h11A2.500 2.500 0 0 1 20 4.500v15a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19.500v-15A2.500 2.500 0 0 1 6.500 2z', 'M8 8h8M8 12h8M8 16h4.500'],
  flag: ['M4 3.200a1.200 1.200 0 0 1 2.400 0h13c1 0 1.600 1.100 1 1.900L17.800 9l2.600 3.900c.6.800 0 1.900-1 1.900h-13v6a1.200 1.200 0 0 1-2.400 0z'],
  question: ['M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20z', 'M9.300 9.300a2.800 2.800 0 1 1 4 2.500c-.9.500-1.300 1-1.300 2M12 17.200h.01'],
  trash: ['M9 2.500h6a1.500 1.500 0 0 1 1.500 1.500v1H20a1.200 1.200 0 0 1 0 2.400H4A1.200 1.200 0 0 1 4 5h3.500V4A1.500 1.500 0 0 1 9 2.500zM5.200 8.800h13.600l-.9 11a2.400 2.400 0 0 1-2.400 2.200h-7a2.400 2.400 0 0 1-2.400-2.200z', 'M10 12.500v5.500M14 12.500v5.500'],
  star: ['M12 2l3 6.500l7 .9l-5.200 4.900l1.400 7L12 17.900l-6.200 3.400l1.400-7L2 9.400l7-.9z'],
  repeat: ['M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20z', 'M8 13.500a4.200 4.200 0 1 0 1-4.300M8.600 6.500v3h3'],
  undo: ['M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20z', 'M8 13.500a4.200 4.200 0 1 0 1-4.300M8.600 6.500v3h3'],
  eye: ['M12 4.500c5 0 8.700 3.600 10.300 6.700a1.700 1.700 0 0 1 0 1.600C20.700 15.900 17 19.500 12 19.500S3.300 15.900 1.700 12.800a1.700 1.700 0 0 1 0-1.600C3.300 8.100 7 4.500 12 4.500z', 'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z'],
  home: ['M10.600 2.900a2.200 2.200 0 0 1 2.800 0l7.200 6c.6.500.9 1.100.9 1.800V19a2.500 2.500 0 0 1-2.500 2.500H5A2.500 2.500 0 0 1 2.500 19v-8.300c0-.7.300-1.300.9-1.800z', 'M12 15.500v4'],
};
function Solid({ name }: { name: string }) {
  const [fill, cut] = SOLID[name] || SOLID.note;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={fill} fill="currentColor" fillRule="evenodd" />
      {cut && <path className="y2-cut" d={cut} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function Row({ r, onPress }: { r: RowOf; onPress: () => void }) {
  const words = (
    <>
      <span className="y2-ico" style={{ color: r.tint }} aria-hidden="true">
        <Solid name={r.icon} />
      </span>
      <span className="r-main">
        <span className="r-title">
          {r.title}
          {r.why && <I.next />}
        </span>
        {r.say && <span className="r-sub">{r.say}</span>}
      </span>
    </>
  );
  const cls = `y-row y2-row${r.danger ? ' y-danger' : ''}`;
  if (r.flip)
    return (
      <div className={cls} data-id={r.id}>
        {r.why ? (
          // Its words are the button that tells more. The switch beside them is a button of its own.
          <button type="button" className="y2-words" data-tap onClick={onPress} aria-label={`${r.title}, what it means`}>
            {words}
          </button>
        ) : (
          <div className="y2-words">{words}</div>
        )}
        <Switch label={r.title} on={!!r.on} onChange={r.flip} />
      </div>
    );
  const end = (
    <>
      {r.value && <span className="y-val">{r.value}</span>}
      {!r.danger && <I.next />}
    </>
  );
  return r.href ? (
    <a className={cls} data-id={r.id} data-tap href={r.href} target="_blank" rel="noreferrer">
      <span className="y2-words">{words}</span>
      {end}
    </a>
  ) : (
    <button type="button" className={cls} data-id={r.id} data-tap onClick={onPress}>
      <span className="y2-words">{words}</span>
      {end}
    </button>
  );
}

/* ---------- the sheets, word for word as in YouStore.tsx and You.tsx ---------- */

function DeleteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [state, setState] = useState<'' | 'busy' | 'failed'>('');
  const plan = usePlan();
  const close = () => {
    if (state === 'busy') return; // it is under way: the phone starts again when it is done
    setState('');
    onClose();
  };
  const yes = async () => {
    if (state === 'busy') return;
    setState('busy');
    if (!(await deleteMyData())) setState('failed');
  };
  return (
    <Sheet open={open} onClose={close} title="Delete my data?">
      <p>
        This deletes what our server keeps for this phone, then <b>every app here and everything saved in them</b>. It cannot be undone.
      </p>
      {PAYS ? payOn() && plan.tier !== 'free' && <p>It does not end your plan. Apple keeps billing you until you cancel in your Apple subscriptions.</p> : null}
      <p className="muted small">
        {getSettings().age === 'u13'
          ? 'Your age answer stays, so the app still works the right way for you.'
          : 'What stays: your age answer, whether this phone is blocked, and counts with no name.'}
      </p>
      {state === 'failed' && (
        <p className="y-bad" role="alert">
          We could not reach our server, so nothing was deleted. Check your signal and try again.
        </p>
      )}
      <Hold className="y-danger y-red" busy={state === 'busy'} onDone={() => void yes()}>
        {(ask) => <Swap>{state === 'busy' ? 'Deleting' : ask ? 'Hold, or tap again' : state === 'failed' ? 'Try again' : 'Delete everything'}</Swap>}
      </Hold>
      <Slab tone="acc" size="lg" disabled={state === 'busy'} onClick={close}>
        Keep my apps
      </Slab>
    </Sheet>
  );
}

function WebSheets({ sheet, onClose }: { sheet: SheetId | null; onClose: () => void }) {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const [wiping, setWiping] = useState(false);
  const reset = async () => {
    if (wiping) return;
    setWiping(true);
    const tools = read<unknown[]>('tools', []);
    track('app_reset', { tools: Array.isArray(tools) ? tools.length : 0 });
    await emptyPhone();
  };
  const gotIt: ReactNode = (
    <Slab tone="acc" size="lg" onClick={onClose}>
      Got it
    </Slab>
  );
  return (
    <>
      <Sheet open={sheet === 'install'} onClose={onClose} title="On your home screen">
        {isIOS() ? (
          <p>
            In Safari, tap the Share button at the bottom, then <b>Add to Home Screen</b>. Open it from the new icon and make your tools there: the icon keeps its own storage, separate from Safari.
          </p>
        ) : (
          <p>
            Open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. It then opens full screen like any other app.
          </p>
        )}
        {gotIt}
      </Sheet>
      <Sheet open={sheet === 'reset'} onClose={onClose} title="Reset the app?">
        <p>
          This removes <b>every tool you have made and everything logged in them</b>, on this device, and starts the app again from the beginning.
        </p>
        <p className="muted small">It cannot be undone: we have no copy of what you saved.</p>
        <Slab size="lg" className="y-danger" disabled={wiping} onClick={() => void reset()}>
          Remove everything
        </Slab>
        <Slab tone="acc" size="lg" onClick={onClose}>
          Keep my tools
        </Slab>
      </Sheet>
      <Sheet open={sheet === 'forget'} onClose={onClose} title="Delete what you sent?">
        <p>
          This deletes what our server keeps from helping test it: what you asked for, the apps made for you and how you used them. Your apps stay on this phone.
        </p>
        <p className="muted small">Recordings of your screen are kept somewhere else. To have those deleted too, ask {MAKER}.</p>
        <Slab
          size="lg"
          className="y-danger"
          onClick={() => {
            setHelp(false);
            onClose();
            void forgetKept().then((ok) => toast(ok ? 'Deleted. Helping is off' : 'Could not reach the server. Try again later'));
          }}
        >
          Delete it and stop helping
        </Slab>
        <Slab tone="acc" size="lg" onClick={onClose}>
          Keep it
        </Slab>
      </Sheet>
      <Sheet open={sheet === 'real'} onClose={onClose} title="What is real">
        <p>
          <b>Real:</b> every app you make, everything you save in it, and the things apps can look up for you: the weather, foods, a photo of your meal.
        </p>
        <p>
          <b>Not yet:</b> reminders, and moving your apps to another phone.
        </p>
        {aiOn() ? (
          <p className="muted small">
            What you ask for goes to an AI (Claude), which writes your app. What you save in your apps stays on this phone, unless an app asks Claude something or looks something up for you.
          </p>
        ) : tooYoung(s.age) ? null : (
          <p className="muted small">Want something it cannot make? Pick “Something else” while building and say what.{s.track && !PREVIEW && ` It goes straight to ${MAKER}.`}</p>
        )}
        {gotIt}
      </Sheet>
    </>
  );
}
