// You: the few settings there are, and the plain truth about what the app shares.
import { useState } from 'react';
import { MAKER, PREVIEW, VERSION } from '../config';
import { aiOn } from '../lib/ai';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { SETTINGS0, type Settings, patchSettings, setRecording, setTracking } from '../lib/track';
import { isIOS, isStandalone } from '../lib/util';
import { I, IconBtn, Sheet, Slab, Switch } from '../ui/kit';

export function You() {
  const s = { ...SETTINGS0, ...useStore<Partial<Settings>>('settings', SETTINGS0) };
  const [sheet, setSheet] = useState<null | 'install' | 'real'>(null);
  const standalone = isStandalone();
  return (
    <div className="scr">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => go('')}>
          <I.back />
        </IconBtn>
        <h1 className="h2">You</h1>
      </div>
      <div className="scr-body">
        <div className="y-row">
          <div className="r-main">
            <span className="r-title">Share how I use it</span>
            <span className="r-sub">{PREVIEW ? 'Off in this preview.' : `${MAKER} sees which screens and buttons get used. Never what you type.`}</span>
          </div>
          <Switch label="Share how I use it" on={!PREVIEW && s.track} onChange={(on) => !PREVIEW && setTracking(on)} />
        </div>
        <div className="y-row">
          <div className="r-main">
            <span className="r-title">Record my visits</span>
            <span className="r-sub">{PREVIEW ? 'Off in this preview.' : `Lets ${MAKER} replay your screen in this app to fix problems. That includes what you typed.`}</span>
          </div>
          <Switch label="Record my visits" on={!PREVIEW && s.track && s.rec} onChange={(on) => !PREVIEW && s.track && setRecording(on)} />
        </div>
        <div className="y-row">
          <div className="r-main">
            <span className="r-title">Sounds</span>
            <span className="r-sub">Little taps and a tune when something is built.</span>
          </div>
          <Switch label="Sounds" on={s.sound} onChange={(on) => patchSettings({ sound: on })} />
        </div>
        <div className="grow" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 4 }}>
          {!standalone && (
            <Slab wide onClick={() => setSheet('install')}>
              Put it on my home screen
            </Slab>
          )}
          <Slab wide onClick={() => setSheet('real')}>
            What is real in this early version
          </Slab>
        </div>
      </div>
      <div className="scr-foot">
        <p className="h-notice">
          Version {VERSION}
          {s.invite ? `. Link code ${s.invite}` : ''}. Everything you make is stored on this device.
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
      <Sheet open={sheet === 'real'} onClose={() => setSheet(null)} title="What is real">
        <p>
          <b>Real:</b> every tool you build, your data, the questions and the logic. The daily brief pulls live data.
        </p>
        <p>
          <b>Not yet:</b> reading calories from a photo, reminders sent by the app itself (it uses your phone calendar for now), and moving your tools to another phone.
        </p>
        {aiOn() ? (
          <p className="muted small">
            Want something that is not on the list? Pick “something else” while building and say what. An AI (Claude) reads those few words and writes the questions and the tool. Nothing you type inside your tools is sent anywhere. {MAKER} sees what people ask for, unless the wish is a personal one.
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
