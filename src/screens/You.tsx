// You: the few settings there are, and the plain truth about what the app shares.
import { useState } from 'react';
import { MAKER, NATIVE, PREVIEW, PRIVACY_URL, PUBLIC_CODE, SUPPORT_URL, VERSION } from '../config';
import { aiOn } from '../lib/ai';
import { clearReminders } from '../lib/native';
import { go } from '../lib/router';
import { read, useStore, wipe } from '../lib/store';
import { forgetKept } from '../lib/keep';
import { SETTINGS0, type Settings, patchSettings, setHelp, setTracking, track } from '../lib/track';
import { isIOS, isStandalone } from '../lib/util';
import { I, IconBtn, Sheet, Slab, Switch, toast } from '../ui/kit';
import { useCalmFrame } from './Journey';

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
  useCalmFrame();
  return (
    <div className="scr you">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => go('')}>
          <I.back />
        </IconBtn>
        <h1 className="h2">You</h1>
      </div>
      <div className="scr-body">
        {/* The settings, grouped the way an iPhone's own Settings are: switches, then pages, then the one that wipes. */}
        <div className="y-group">
          {!PREVIEW && s.age !== 'u13' && (
            <div className="y-row">
              <div className="r-main">
                <span className="r-title">Help test it</span>
                <span className="r-sub">
                  {MAKER} sees what you ask for, the apps it makes you and how you use them, with a screen recording. Never what you put in your apps.{' '}
                  <button type="button" className="linkish y-forget" onClick={() => setSheet('forget')}>
                    Delete what I sent
                  </button>
                </span>
              </div>
              <Switch label="Help test it" on={s.help === 'yes'} onChange={(on) => setHelp(on)} />
            </div>
          )}
          <div className="y-row">
            <div className="r-main">
              <span className="r-title">Share how I use it</span>
              <span className="r-sub">{PREVIEW ? 'Off in this preview.' : `${MAKER} sees which screens and buttons get used. Never what you type.`}</span>
            </div>
            <Switch label="Share how I use it" on={!PREVIEW && s.track} onChange={(on) => !PREVIEW && setTracking(on)} />
          </div>
          <div className="y-row">
            <div className="r-main">
              <span className="r-title">Sounds</span>
              <span className="r-sub">Little taps and a tune when something is built.</span>
            </div>
            <Switch label="Sounds" on={s.sound} onChange={(on) => patchSettings({ sound: on })} />
          </div>
        </div>
        <div className="y-group">
          {!standalone && (
            <button type="button" className="y-link" onClick={() => setSheet('install')}>
              <span>Put it on my home screen</span>
              <I.next />
            </button>
          )}
          <button type="button" className="y-link" onClick={() => setSheet('real')}>
            <span>What is real in this early version</span>
            <I.next />
          </button>
        </div>
        <div className="y-group">
          <button type="button" className="y-link y-danger" onClick={() => setSheet('reset')}>
            <span>Reset the app</span>
          </button>
        </div>
        <p className="y-links">
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
            Privacy
          </a>
          <a href={SUPPORT_URL} target="_blank" rel="noreferrer">
            Help and contact
          </a>
        </p>
        <div className="grow" />
      </div>
      <div className="scr-foot">
        <p className="h-notice">
          Version {VERSION}
          {s.invite && s.invite !== PUBLIC_CODE ? `. Link code ${s.invite}` : ''}. Everything you make is stored on this device.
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
        ) : (
          <p className="muted small">Want something it cannot make? Pick “Something else” while building and say what. It goes straight to {MAKER}.</p>
        )}
        <Slab tone="acc" size="lg" onClick={() => setSheet(null)}>
          Got it
        </Slab>
      </Sheet>
    </div>
  );
}
