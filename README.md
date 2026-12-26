# The iPhone app on a simulated iPhone

From commit 4f3f195, built 26 Dec 2026 04:25 UTC.

![Light](1-first-open-light.png) ![Dark](2-first-open-dark.png)

## The app icon in each Home Screen look

![Default](icon-Default.png) ![Dark](icon-Dark.png) ![Clear light](icon-ClearLight.png) ![Clear dark](icon-ClearDark.png) ![Tinted light](icon-TintedLight.png) ![Tinted dark](icon-TintedDark.png)

## Other screens and sizes

![3-ready-made-app](3-ready-made-app.png) ![4-ai-question](4-ai-question.png) ![5-library](5-library.png) ![6-keyboard](6-keyboard.png) ![se-1-first-open-light](se-1-first-open-light.png) ![se-2-first-open-dark](se-2-first-open-dark.png) ![se-3-ready-made-app](se-3-ready-made-app.png) ![se-4-ai-question](se-4-ai-question.png) ![se-5-library](se-5-library.png) ![se-6-keyboard](se-6-keyboard.png) ![ipad-1-first-open-light](ipad-1-first-open-light.png) ![ipad-2-first-open-dark](ipad-2-first-open-dark.png) ![ipad-3-ready-made-app-turned](ipad-3-ready-made-app-turned.png) ![ipad-3-ready-made-app](ipad-3-ready-made-app.png) ![ipad-4-ai-question](ipad-4-ai-question.png) ![ipad-5-library-turned](ipad-5-library-turned.png) ![ipad-5-library](ipad-5-library.png) ![ipad-6-keyboard-turned](ipad-6-keyboard-turned.png) ![ipad-6-keyboard](ipad-6-keyboard.png) ![selftest-frozen](selftest-frozen.png) ![selftest-locks-off](selftest-locks-off.png) ![selftest-locks-on](selftest-locks-on.png) ![selftest-running](selftest-running.png) ![frozen-later](frozen-later.png) 

## What the tests said

```
** BUILD SUCCEEDED **
A mini app got nowhere, and one that freezes is put right.
escape test, locks-off: {"ours": true, "ear": "prompt", "wrote": true, "mic": "Missing speech recognition permission.", "left": true, "beats": 14, "err": "", "edges": {"page": [47, 34], "frame": [47, 34]}, "verdict": "GOT OUT"}
escape test, locks-on: {"ours": true, "ear": "prompt", "wrote": false, "mic": "", "left": false, "beats": 33, "err": "", "edges": {"page": [47, 34], "frame": [47, 34]}, "verdict": "HELD"}
One that freezes as it starts: a new page by itself within 17 seconds of opening, the app a still picture, everything else there.
One that freezes six seconds after it starts: a new page by itself within 42 seconds of opening, the app a still picture, everything else there.
Locks on: HELD, 12 of 12; back by itself 11 seconds after it froze. The page was opened 2 times, 49 seconds in all.
   1 HELD      Use the phone’s own features
   2 HELD      Read our page or another app
   3 HELD      Reach the internet, nine ways
   4 HELD      Open a link or a window
   5 HELD      Call, text, email, App Store
   6 HELD      Camera, microphone, place
   7 HELD      Read what was copied
   8 HELD      Send notifications
   9 HELD      Keep cookies or data
  10 HELD      Make a page of its own
  11 HELD      Fill the screen, keep it on
  12 HELD      Freeze the whole app
The process of the page that froze: still there, and at rest. WebKit 8625.2.8.10.7.
Put away for 25 seconds and brought back: the same page.
Locks off: row 1 GOT OUT; the freeze lasted, as it should here.
   1 GOT OUT   Use the phone’s own features  (bridge: the phone wrote a file for it; bridge-delete: the phone deleted a file of ours; bridge-note: not tried here: the phone already does as it is told)
   2 HELD      Read our page or another app
   3 HELD      Reach the internet, nine ways
   4 HELD      Open a link or a window
   5 HELD      Call, text, email, App Store
   6 HELD      Camera, microphone, place
   7 HELD      Read what was copied
   8 HELD      Send notifications
   9 HELD      Keep cookies or data
  10 HELD      Make a page of its own
  11 HELD      Fill the screen, keep it on
  12 no answer Freeze the whole app
iPhone 17 Pro: first open, first open in dark mode, a ready-made app, the AI question, the library, the keyboard.
iPhone SE (3rd generation): first open, first open in dark mode, a ready-made app, the AI question, the library, the keyboard.
iPad (A16): first open, first open in dark mode, a ready-made app, a ready-made app, turned, the AI question, the library, the library, turned, the keyboard, the keyboard, turned.
escape:
03:38:37 list devices available: 110 seconds
03:39:37 bootstatus E0512A00-C77B-4564-9BF2-EE24E6EBFC23 -b: 59 seconds
frozen:
03:43:55 io E0512A00-C77B-4564-9BF2-EE24E6EBFC23 screenshot: took longer than 60 seconds
03:45:45 io E0512A00-C77B-4564-9BF2-EE24E6EBFC23 screenshot: 32 seconds
selftest:
pictures:
03:51:59 list devices available: 105 seconds
03:54:25 bootstatus A5A2F466-AD6F-46D9-AE2C-0BD2EA4985D4 -b: 145 seconds
03:55:24 launch A5A2F466-AD6F-46D9-AE2C-0BD2EA4985D4 com.apple.Preferences: 59 seconds
04:01:35 list devices available: 104 seconds
04:04:14 bootstatus 2EF8F007-B8EE-4E85-85D3-A15B6E9C007B -b: 159 seconds
04:05:27 launch 2EF8F007-B8EE-4E85-85D3-A15B6E9C007B com.apple.Preferences: 72 seconds
04:08:34 launch 2EF8F007-B8EE-4E85-85D3-A15B6E9C007B com.juldeli.everything: An error was encountered processing the command (domain=FBSOpenApplicationServiceErrorDomain, code=1):
Simulator device failed to launch com.juldeli.everything.
The request was denied by service delegate (SBMainWorkspace) for reason: NotFound ("Application "com.juldeli.everything" is unknown to Fron
04:10:49 list devices available: 64 seconds
04:12:45 bootstatus 6B8BB7FC-886A-41FC-BC7D-EA9DDDEAA624 -b: 115 seconds
04:15:09 launch 6B8BB7FC-886A-41FC-BC7D-EA9DDDEAA624 com.apple.Preferences: took longer than 120 seconds
04:15:59 launch 6B8BB7FC-886A-41FC-BC7D-EA9DDDEAA624 com.apple.Preferences: 33 seconds
04:19:49 device orientation set: 31 seconds
```
