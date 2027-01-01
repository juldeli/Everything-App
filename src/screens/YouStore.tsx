// The rows of You in the App Store version (22 December 2026, rows 5.3, 5.6, 5.8 and 8.4 of tests/launch.md): what goes to Claude
// and what is counted, each with its switch; our pages; and one row that deletes everything. A row that only that version has goes
// here. The web link keeps its own rows (WebRows in You.tsx).
import { useGone } from '../lib/tools';
import { GoneSheet } from '../pieces/Tray';
import '../you.css';
import { useState } from 'react';
import { PRIVACY_URL, SUPPORT_URL } from '../config';
import { setAiPermission, setLookPermission, setSharePermission, useAiPermission, useLookPermission } from '../lib/consent';
import { EMAIL } from '../lib/contact';
import { deleteMyData } from '../lib/forget';
import { PAYS, payOn, usePlan } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { SETTINGS0, type Settings, buzzOn, canBuzz, getSettings, patchSettings, sharing, tooYoung } from '../lib/track';
import { LineIcon } from '../ui/icons';
import { I, Sheet, Slab, Switch, toast } from '../ui/kit';
import { Hold } from '../ui/Hold';
import { Swap } from '../ui/Swap';
import { sayRestore } from './PayV';

/** The tile's colour, as on the web link's rows. */
const tint = (c: string) => ({ ['--t' as string]: c });

function Row({ icon, tile, title, sub, onClick, href }: { icon: string; tile: string; title: string; sub?: string; onClick?: () => void; href?: string }) {
  const inside = (
    <>
      <span className="y-ico" style={tint(tile)}>
        <LineIcon name={icon} size={18} />
      </span>
      <span className="r-main">
        {/* Onto a second line rather than ending in dots, at the phone's largest text (22 December 2026). */}
        <span className="r-title" style={{ whiteSpace: 'normal' }}>
          {title}
        </span>
        {sub && <span className="r-sub">{sub}</span>}
      </span>
      <I.next />
    </>
  );
  return href ? (
    <a className="y-row y-link" href={href} target="_blank" rel="noreferrer">
      {inside}
    </a>
  ) : (
    <button type="button" className="y-row y-link" onClick={() => (sfx('tap'), onClick?.())}>
      {inside}
    </button>
  );
}

function SwitchRow({ icon, tile, title, sub, on, onChange }: { icon: string; tile: string; title: string; sub?: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="y-row">
      <span className="y-ico" style={tint(tile)}>
        <LineIcon name={icon} size={18} />
      </span>
      <div className="r-main">
        <span className="r-title">{title}</span>
        {sub && <span className="r-sub">{sub}</span>}
      </div>
      <Switch label={title} on={on} onChange={onChange} />
    </div>
  );
}

/** In the plan's own group, under "Your plan" (You.tsx), while plans can be bought at all. */
export function RestoreRow() {
  return <Row icon="repeat" tile="#34c759" title="Restore purchases" onClick={() => void sayRestore()} />;
}

/** Only while an app waits in the tray (pieces/Tray.tsx). */
export function GoneRow() {
  const n = useGone().length;
  const [open, setOpen] = useState(false);
  return (
    <>
      {n > 0 && <Row icon="repeat" tile="#8e8e93" title="Recently removed" sub={n === 1 ? '1 app' : `${n} apps`} onClick={() => setOpen(true)} />}
      <GoneSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function StoreRows() {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const ai = useAiPermission();
  const looks = useLookPermission();
  const [asking, setAsking] = useState(false);
  const young = s.age === 'u13'; // no AI and nothing shared, so there is nothing to switch
  const noAi = tooYoung(s.age); // 13 to 17: no AI, but look-ups and sharing are theirs to switch
  return (
    <>
      <div className="y-group">
        {!noAi && (
          <SwitchRow
            icon="chat"
            tile="#af52de"
            title="AI permission"
            sub={ai ? 'What you ask for is sent to Claude.' : 'Nothing is sent to Claude. Your apps still work, and some new ones open without it. Making one from scratch, or asking for a change, waits until you turn this on.'}
            on={ai}
            onChange={setAiPermission}
          />
        )}
        {/* A yes to Claude covers look-ups, so this one is there only while that is off (lib/consent.ts). */}
        {!young && (noAi || !ai) && <SwitchRow icon="search" tile="#30b0c7" title="Look-ups" sub="What an app searches for goes to our own server." on={looks} onChange={setLookPermission} />}
        {!young && <SwitchRow icon="chart" tile="#007aff" title="Share how I use it" sub="Screens and buttons, never your words." on={sharing(s)} onChange={setSharePermission} />}
        {canBuzz() && <SwitchRow icon="phone" tile="#ff2d55" title="Buzzes" on={buzzOn(s)} onChange={(on) => patchSettings({ buzz: on })} />}
      </div>
      <div className="y-group">
        <Row icon="shield" tile="#34c759" title="How your apps are kept safe" onClick={() => go('safe')} />
        <Row icon="lock" tile="#0a84ff" title="Privacy Policy" href={PRIVACY_URL} />
        <Row icon="note" tile="#8e8e93" title="Terms of Use" onClick={() => go('page/terms')} />
        <Row icon="flag" tile="#5856d6" title="Content rules" onClick={() => go('page/rules')} />
        <Row icon="question" tile="#30b0c7" title="Help and contact" sub={EMAIL} href={SUPPORT_URL} />
      </div>
      <div className="y-group">
        <GoneRow />
        <button type="button" className="y-row y-link y-danger" onClick={() => (sfx('tap'), setAsking(true))}>
          <span className="y-ico" style={tint('#ff3b30')}>
            <I.trash />
          </span>
          <span className="r-main">
            <span className="r-title">Delete my data</span>
          </span>
        </button>
      </div>
      <p className="y-foot">Your apps live on this phone.</p>
      <DeleteSheet open={asking} onClose={() => setAsking(false)} />
    </>
  );
}

/** The counting library has been at work on this phone at some time: it leaves a name of its own (lib/forget.ts). */
const counted = (): boolean => {
  try {
    return Object.keys(localStorage).some((k) => /^(?:ph|__ph)_/.test(k));
  } catch {
    return false;
  }
};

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
      {/* What the server keeps is what forget_phone in supabase/migrations leaves behind. Under 13 nothing was ever counted, and nothing
          was ever made, so there the age answer is all that stays. The counts are at PostHog, under a random name that this phone
          forgets (lib/forget.ts), and in our line for each request, with the name taken off. */}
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
