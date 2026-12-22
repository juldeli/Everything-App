// You: the few settings there are, and the plain truth about what the app shares.
import { useState } from 'react';
import { MAKER, NATIVE, PREVIEW, PRIVACY_URL, PUBLIC_CODE, SUPPORT_URL, VERSION } from '../config';
import { aiOn } from '../lib/ai';
import { clearReminders } from '../lib/native';
import { go } from '../lib/router';
import { read, useStore, wipe } from '../lib/store';
import { forgetKept, settleHeld } from '../lib/keep';
import { SETTINGS0, type Settings, patchSettings, setHelp, setTracking, track } from '../lib/track';
import { isIOS, isStandalone } from '../lib/util';
import { I, IconBtn, Sheet, Slab, Switch, toast } from '../ui/kit';
import { useCalmFrame } from './Journey';
import { markStyle, useLook } from './Home';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { payOn, usePlan } from '../lib/plan';

const ICON = import.meta.env.BASE_URL + 'icon-192.png';

export function You() {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const [sheet, setSheet] = useState<null | 'install' | 'real' | 'reset' | 'forget'>(null);
  const [wiping, setWiping] = useState(false);
  // Reset the app: every tool and everything logged in them goes, and the app starts again from its
  // first screen. What stays is what the link gave this device (its code, and whether it is the
  // maker's) and the choice not to share, which a reset must never quietly undo.
  const reset = async () => {
    if (wiping) return;
    setWiping(true);
    const tools = read<unknown[]>('tools', []);
    track('app_reset', { tools: Array.isArray(tools) ? tools.length : 0 });
    patchSettings({ ...SETTINGS0, track: s.track, invite: s.invite, owner: s.owner, age: s.age, help: s.help });
    await clearReminders();
    await wipe(['settings', 'device']);
    go('');
    location.reload();
  };
  const standalone = isStandalone();
  const tools = useStore<unknown[]>('tools', []);
  const apps = Array.isArray(tools) ? tools.length : 0;
  const list = (Array.isArray(tools) ? (tools as Tool[]) : []).slice().reverse();
  const made7 = list.filter((t) => Date.now() - t.made < 7 * 86400000).length;
  const plan = usePlan();
  const planName = plan.tier === 'year' ? 'Yearly' : plan.tier === 'month' ? 'Monthly' : 'Free';
  useCalmFrame();
  return (
    <div className="scr you">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => go('')}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">You</h1>
      </div>
      <div className="scr-body">
        {/* Everything itself first, the way an iPhone's Settings open on who you are: its icon, its name, this phone. */}
        {/* Everything's own page (0.42, Julian: "the best one", never like a mini app's): a card with its icon and name, what
            you have made, and your apps in a row, then the settings with the phone's own coloured tiles. */}
        <div className="y-hero">
          <div className="y-me">
            <img className="y-me-icon" src={ICON} alt="" />
            <div className="y-me-text">
              <span className="h-brand y-me-name">
                Everything<i />
              </span>
              <span className="y-me-sub">Version {VERSION}</span>
            </div>
          </div>
          <div className="y-stats">
            <div>
              <b>{apps}</b>
              <span>{apps === 1 ? 'app made' : 'apps made'}</span>
            </div>
            <div>
              <b>{made7}</b>
              <span>this week</span>
            </div>
            <div>
              <b>
                <LineIcon name="lock" size={18} />
              </b>
              <span>on this phone</span>
            </div>
          </div>
          {list.length > 0 && (
            <button type="button" className="y-apps" onClick={() => go('')} aria-label="Your apps">
              {list.slice(0, 7).map((t) => (
                <MiniMark key={t.id} tool={t} />
              ))}
              {list.length > 7 && <span className="y-more">+{list.length - 7}</span>}
            </button>
          )}
        </div>
        {payOn() && (
          <div className="y-group">
            <button type="button" className="y-row y-link" onClick={() => go('pay', { w: 'plan' })}>
              <span className="y-ico" style={{ ['--t' as string]: '#ff9500' }}><LineIcon name="star" size={18} /></span>
              <span className="r-main"><span className="r-title">Your plan</span></span>
              <span className="y-val">{planName}</span>
              <I.next />
            </button>
          </div>
        )}
        {/* Then the settings, grouped as Settings groups them: what is shared, this app, help, and the one that wipes.
            Under 13 there is nothing to share and nothing to switch, so the whole group goes (22 December 2026). */}
        {s.age !== 'u13' && (
          <div className="y-group">
            {!PREVIEW && !NATIVE && (
              <div className="y-row">
                <span className="y-ico" style={{ ['--t' as string]: '#af52de' }}><LineIcon name="eye" size={18} /></span>
                <div className="r-main">
                  <span className="r-title">Help test it</span>
                  <span className="r-sub">{MAKER} sees your apps, never what is in them.</span>
                </div>
                <Switch label="Help test it" on={s.help === 'yes'} onChange={(on) => (setHelp(on), settleHeld(on))} />
              </div>
            )}
            <div className="y-row">
              <span className="y-ico" style={{ ['--t' as string]: '#007aff' }}><LineIcon name="chart" size={18} /></span>
              <div className="r-main">
                <span className="r-title">Share how I use it</span>
                <span className="r-sub">{PREVIEW ? 'Off in this preview.' : 'Screens and buttons, never your words.'}</span>
              </div>
              <Switch label="Share how I use it" on={!PREVIEW && s.track} onChange={(on) => !PREVIEW && setTracking(on)} />
            </div>
            {!PREVIEW && (
              <button type="button" className="y-row y-link y-forget" onClick={() => setSheet('forget')}>
                <span className="y-ico" style={{ ['--t' as string]: '#8e8e93' }}><I.trash /></span>
                <span className="r-main"><span className="r-title">Delete what I sent</span></span>
                <I.next />
              </button>
            )}
          </div>
        )}
        <div className="y-group">
          <div className="y-row">
            <span className="y-ico" style={{ ['--t' as string]: '#ff2d55' }}><LineIcon name="speaker" size={18} /></span>
            <div className="r-main">
              <span className="r-title">Sounds</span>
            </div>
            <Switch label="Sounds" on={s.sound} onChange={(on) => patchSettings({ sound: on })} />
          </div>
          {!standalone && (
            <button type="button" className="y-row y-link" onClick={() => setSheet('install')}>
              <span className="y-ico" style={{ ['--t' as string]: '#5856d6' }}><LineIcon name="home" size={18} /></span>
              <span className="r-main"><span className="r-title">Put it on my home screen</span></span>
              <I.next />
            </button>
          )}
          <button type="button" className="y-row y-link" onClick={() => setSheet('real')}>
            <span className="y-ico" style={{ ['--t' as string]: '#34c759' }}><LineIcon name="shield" size={18} /></span>
            <span className="r-main"><span className="r-title">What is real so far</span></span>
            <I.next />
          </button>
        </div>
        <div className="y-group">
          <a className="y-row y-link" href={PRIVACY_URL} target="_blank" rel="noreferrer">
            <span className="y-ico" style={{ ['--t' as string]: '#0a84ff' }}><LineIcon name="lock" size={18} /></span>
            <span className="r-main"><span className="r-title">Privacy</span></span>
            <I.next />
          </a>
          <a className="y-row y-link" href={SUPPORT_URL} target="_blank" rel="noreferrer">
            <span className="y-ico" style={{ ['--t' as string]: '#30b0c7' }}><LineIcon name="chat" size={18} /></span>
            <span className="r-main"><span className="r-title">Help and contact</span></span>
            <I.next />
          </a>
        </div>
        <div className="y-group">
          <button type="button" className="y-row y-link y-danger" onClick={() => setSheet('reset')}>
            <span className="y-ico" style={{ ['--t' as string]: '#ff3b30' }}><I.undo /></span>
            <span className="r-main"><span className="r-title">Reset the app</span></span>
          </button>
        </div>
        <p className="y-foot">
          Everything you make stays on this phone.{s.invite && s.invite !== PUBLIC_CODE && <span className="y-code"> Link code {s.invite}</span>}
        </p>
      </div>

      <Sheet open={sheet === 'install'} onClose={() => setSheet(null)} title="On your home screen">
        {isIOS() ? (
          <p>
            In Safari, tap the Share button at the bottom, then <b>Add to Home Screen</b>. Open it from the new icon and make your tools there: the icon keeps its own storage, separate from Safari.
          </p>
        ) : (
          <p>
            Open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. It then opens full screen like any other app.
          </p>
        )}
        <Slab tone="acc" size="lg" onClick={() => setSheet(null)}>
          Got it
        </Slab>
      </Sheet>
      <Sheet open={sheet === 'reset'} onClose={() => setSheet(null)} title="Reset the app?">
        <p>
          This removes <b>every tool you have made and everything logged in them</b>, on this device, and starts the app again from the beginning.
        </p>
        <p className="muted small">It cannot be undone. Nothing is kept anywhere else.</p>
        <Slab size="lg" className="y-danger" disabled={wiping} onClick={() => void reset()}>
          Remove everything
        </Slab>
        <Slab tone="acc" size="lg" onClick={() => setSheet(null)}>
          Keep my tools
        </Slab>
      </Sheet>
      <Sheet open={sheet === 'forget'} onClose={() => setSheet(null)} title="Delete what you sent?">
        <p>
          This deletes everything this phone has sent to {MAKER} while helping test it: what you asked for, the apps made for you and how you used them. Your apps stay on
          this phone.
        </p>
        <Slab
          size="lg"
          className="y-danger"
          onClick={() => {
            setHelp(false);
            setSheet(null);
            void forgetKept().then((ok) => toast(ok ? 'Deleted. Helping is off' : 'Could not reach the server. Try again later'));
          }}
        >
          Delete it and stop helping
        </Slab>
        <Slab tone="acc" size="lg" onClick={() => setSheet(null)}>
          Keep it
        </Slab>
      </Sheet>
      <Sheet open={sheet === 'real'} onClose={() => setSheet(null)} title="What is real">
        <p>
          <b>Real:</b> every app you make, everything you save in it, and the things apps can look up for you: the weather, foods, a photo of your meal.
        </p>
        <p>
          <b>Not yet:</b> {NATIVE ? '' : 'reminders on this web version (the iPhone app has them), '}and moving your apps to another phone.
        </p>
        {aiOn() ? (
          <p className="muted small">
            What you ask for goes to an AI (Claude), which writes your app. Nothing you put inside your apps is sent anywhere.
          </p>
        ) : s.age === 'u13' ? null : (
          <p className="muted small">Want something it cannot make? Pick “Something else” while building and say what. It goes straight to {MAKER}.</p>
        )}
        <Slab tone="acc" size="lg" onClick={() => setSheet(null)}>
          Got it
        </Slab>
      </Sheet>
    </div>
  );
}

/** One of their apps, small, in its own colours. */
function MiniMark({ tool }: { tool: Tool }) {
  const look = useLook(tool);
  return (
    <span className="y-mini h-mk" style={look.app ? markStyle(look.acc) : markStyle('#8e8e93')} aria-hidden="true">
      <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
        {look.mark}
        <i />
      </span>
    </span>
  );
}
