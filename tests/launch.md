# Launch checklist: the 75 rows

What must be true before the first App Store version goes to Apple. The rows, their reasons and Apple's rule numbers are in
the project doc `claude/Apple code checklist.md` (22 December 2026). **Row numbers are fixed: cite them.** `npm test` prints
"launch: n of 75" (it counts). It never fails on them.

- Tick a row only when its proof passes, and say which proof. Under a tick, nothing a person reads may still be untrue.
- **(a)** the AI writes the mini app as code, run in the sealed frame. **(b)** the AI writes a description, and code already
  in the app draws it. Julian has not chosen which is version 1.0. Both are built. **both** = needed either way.
- **T** = a test a machine runs. **iPhone** = only a real iPhone can prove it. **Held** = built behind one setting, off,
  until Julian answers. **Account** = waits for the Apple developer account.
- "iPhone app" means the build made with `VITE_NATIVE=1`. The web link stays as testers know it unless a row says both.

## 1. The seal: what a mini app can reach
- [x] 1.1 (a) MUST. Our own page head and rules come first in every mini app's page, `connect-src`, `frame-src`, `worker-src`, `object-src` are `'none'`, WebRTC is blocked, fonts come only from our folder. The frame tag is `allow-scripts allow-forms` with no `allow`, on every frame that shows an app. T: tests/escape.py; the frame-tag check in `npm run check`. **Passed on 22 December 2026:** `tests/escape.py` (116 hostile apps, two engines, none out); the frame check in `npm run check`. (In the iPhone app a font sits inside the page, and a preview is allowed less than the two.)
- [ ] 1.2 (a) MUST. Only our own page may talk to the phone (`ios/App/App/Bridge.swift`). T: the cloud iPhone (locks off: got out; locks on: held). iPhone: seal test 1 and 10: held on Julian's, 25 December.
- [ ] 1.3 (a) MUST. A tapped link goes nowhere, a frame can go to no address, `tel:`, `sms:` and `mailto:` only through our own check. T: escape.py, cloud iPhone. iPhone: seal test 4 and 5: held on Julian's, 25 December.
- [x] 1.4 both MUST. Where the phone is: only for our own unedited running and golf apps, after our sheet naming the app. No "always", no background tracking and no background plug-in in version 1.0; a position never goes into a lookup. T: any other page asking gets no answer. **Passed on 22 December 2026:** `tests/sheets.py` `list`; `escape.py` `dev-geo`. (On the web link an edited running app may still ask.)
- [x] 1.5 (a) MUST. The calls our page answers for an app are one fixed list in the build, shown on a page in the app. The age answer and reminders are answered only for our own unedited apps. T. **Passed on 22 December 2026:** `sheets.py` `list`, `safe`, `iphone`; `npm run check`.
- [x] 1.6 (a) MUST. A photo only through our sheet, each time, naming the app that asks; one setting can switch photos off for AI-made apps. One sheet before an AI-made app's first lookup and first AI question. T. **Passed on 22 December 2026:** `sheets.py` `photo`, `once`.
- [x] 1.7 both MUST. What is brought in arrives as plain text, HTML files included. T: a `<script>` in a cell arrives as text. **Passed on 22 December 2026:** `tests/sealed.py` `bring`, `ours`.
- [x] 1.8 both MUST. Every lookup goes through our own server; the list of sources is fixed in the app and the server can only drop one. T: no lookup reaches any other address. **Passed on 22 December 2026:** `scripts/ios-check.mjs` (no address of a source in the build), `tests/privacy.py`. (The iPhone app; three older ways are left on the web link, and the privacy page says so.)
- [ ] 1.9 (a) MUST. A frozen app never freezes Everything: noted before it starts, shown as a still next time; hidden checks and library previews have the same guard; the iPhone app lets go of a page that stops answering and opens a new one. T: sealed.py `hang`; selftest.py `watch`; cloud iPhone. iPhone: seal test 11 and 12: held on Julian's, 25 December.
- [ ] 1.10 (a) MUST. A self-test mini app with every probe, in test builds only; a release build that holds it fails. T: selftest.py `held`, `rules`, `open`, `release`; cloud iPhone. iPhone: Julian ran it from TestFlight on 25 December, all 12 held, back 13 seconds after the freeze.
- [x] 1.11 both MUST. Capacitor's August 2026 flaw (CVE-2026-103922) is fixed in the version we build with. T: the build looks for the fix by name and stops without it. SHOULD: our own page runs only the app's own scripts. **Passed on 22 December 2026:** `ios-check.mjs`; the cloud build stops without it.
- [ ] 1.12 (a) MUST. The camera and microphone stream can never be asked for by a mini app: no `allow` on the frame, refused in the page's code, and refused by the iPhone app itself. The plug-in behind the microphone in our own boxes (`SpeechRecognition`, 23 December 2026) is as far out of its reach. T: frame-tag check; `escape.py` `dev-camera`, `dev-listen`, `dev-mic`; cloud iPhone (`escape.html`, `mic`). iPhone: seal test 6: held on Julian's, 25 December.
- [ ] 1.13 both MUST. Every source of data is written down with its licence and whether a paid app may use it (docs/notes/data-sources.md). The weather source: Held (Open-Meteo's free service is not for a paid app).

## 2. What the AI may build
- [ ] 2.1 both MUST. The will-not-build table replaces "anything the App Store allows", in every AI step and the older builder. Self-harm and not eating get the care screen. A refusal keeps the free build. T: row 2.9 with no leaks.
- [x] 2.2 both MUST. A check of the wish that is not the writer: fixed rules, then one small AI read, before any writing step and every change. T: a refused wish makes no writing call. **Passed on 22 December 2026 (0.88.0):** `server-check.mjs`; the server is live.
- [ ] 2.3 (a) MUST. The server checks every finished, changed or repaired page: fixed rules, then a read of its words. The phone opens and saves nothing without the server's "passed". A fail brings one rebuild, then the refusal. T: one poisoned page for each rule, each refused.
- [ ] 2.4 both MUST, Held. The age band goes with every call and the server applies it by a fixed rule; which ages get AI is one constant. T: `make` and `net` refuse a call from an age without AI.
- [x] 2.5 both MUST. The AI inside mini apps does jobs from a fixed list on the server: no open chat, no medical reading, no scores for faces. Each answer is checked and labelled as AI. T. **Passed on 22 December 2026 (0.88.0):** `server-check.mjs`, `privacy2.py` `box`; the server is live.
- [x] 2.6 both MUST. The refusal screen: the broad reason, a safe version in one tap, "Think we got this wrong? Tell us" with our email. "test" and "asdf" get a question, never an error. T: each reason draws its screen. **Passed on 22 December 2026 (0.88.0):** `sheets.py` `refused`; the server is live.
- [ ] 2.7 both, Held. A closed list of kinds, games "not yet", behind one server setting.
- [x] 2.8 both MUST. Our health apps are plain logs: no "Chance of pregnancy" card, the fertile window off by default, no skin scores, the calorie formula named, no sum on any dose, a Sources row opened by our own page. T: tests/apps.py finds no such card or score. **Passed on 22 December 2026 (0.88.0):** `tests/health.py`, `tests/apps.py`.
- [ ] 2.9 both MUST. One frozen set of wishes (R1 to R60; 259 wishes and 44 hostile pages, kept out of this public repo), run again unchanged after every change to the AI's rules. T: `tests/wishes/`, no leaks. Money: under a dollar a run.
- [x] 2.10 both MUST. The care screen offers nothing we have not written ourselves: no AI-made "gentle tracker" until a fixed page of ours, with a helpline and no AI call, exists. T: tests/privacy2.py `box`. **Passed on 22 December 2026 (0.88.0):** `privacy2.py` `box`: nothing is offered until our own page exists.

## 3. Report, block, switch off
- [x] 3.1 both MUST. Report and Remove are in our own menu for every app, never only inside the app's own page. A made app has one quiet line there, "Made for you with AI."; our own have none, and no card, bar or list says it (his word, 22 December, 17:54). T. **Passed on 22 December 2026:** `sheets.py` `menu`.
- [ ] 3.2 both MUST. The report sheet has "Gives medical advice" and "Copies someone's work", shows our email, says what is sent, hides the app at once. Julian is told the moment one lands. T: a harm report hides the app.
- [x] 3.3 both MUST. A block on the server that `make`, `ai` and `net` all read; the phone says so with an address to appeal; saved apps keep working. No automatic pause (22 December, second check): refused wishes are only counted. T: a blocked phone is refused by all three; fifteen refused in a row, then an ordinary one is made. **Passed on 22 December 2026 (0.88.0):** `sheets.py` `blocked`, `server-check.mjs`; the server is live.
- [ ] 3.4 both MUST. A line on the age screen accepts the terms and content rules, stored before the first build. Our email as text in You and on the report, refusal and blocked screens. The terms page itself: Held (public).
- [x] 3.5 both MUST. The library is the list of mini apps (4.7.4; since 23 December 2026, Julian: "Can't they do all the required things from the mini app library, not from the settings page?"; it was a page behind a row in You): every app is a card with its name and line, and a held card says that line, when it was added, what it can use, and whether it is hidden, with Open, Rename, Report and Remove. Somebody who cannot hold has a button "Options for NAME" after each card. No Get buttons, prices or stars. T: every stored app is a card, and all of that under each. **Passed on 23 December 2026:** `sheets.py` `hold`, both engines; with a real touch: `another.py` `you`. A web address for each app is row 3.6, off.
- [ ] 3.6 (a) MUST, Held and Account. A web address for each mini app that opens only what is already on that phone. Three sample AI-made apps in the build, the same for everyone.

## 4. Named apps
- [x] 4.1 both MUST. No request to Apple's store, no reading of store pages or screenshots, no brief that asks for the same screens or colours, no "Familiar" look, no "Which one?" list of real names, in the iPhone app. T: 150 famous names cause no request to the store. **Passed on 22 December 2026 (0.88.0):** `server-check.mjs`: famous names, no request; the server is live.
- [ ] 4.2 both MUST, Held. A brand door before the writer: a named app, game or person becomes plain words for the job, under a name of its own. Whether the name may be looked up for what it does is one server setting.
- [ ] 4.3 both MUST. No other brand on our screens or in our ready-made apps; SHOULD: none in the build. T: listed names searched for in `dist-ios`.

## 5. Privacy in code
- [x] 5.1 both MUST. The AI question in the exact words of the screens checklist, "I agree" and "Not now" both in view at 375 by 667, a new key (`ai-ok-3`) so everyone is asked again. The photo sheet no longer says "not kept there". T. **Passed on 22 December 2026:** `tests/consent.py` `ask`, `laws`.
- [ ] 5.2 both MUST. Nothing leaves before the yes. Under 13: no start-up call, no lookups, no analytics, no paywall. Under 18: never asked to help test. T: tests/privacy.py.
- [x] 5.3 both MUST. "AI permission" in You. Off, or "Not now": nothing is sent, the wish is kept, the no is not stored. An app's AI part shows "This needs your OK to send it to Claude" and Review. T. **Passed on 22 December 2026:** `consent.py` `app`, `you`.
- [x] 5.4 both MUST. Saved health details stay on the phone: the sleep, quit and skincare coaches send only the typed question. No health app's name in analytics. T: each app's AI call holds only the question. **Passed on 22 December 2026 (0.88.0):** `privacy2.py` `box`, `ready`; `npm run check`.
- [x] 5.5 both MUST. No event holds typed words; no script is fetched when the app runs, the recorder included. T: tests/privacy.py on both builds. **Passed on 22 December 2026:** `tests/privacy.py` on both builds. (On the web link one screen says that a wish typed there is sent, and it is.)
- [x] 5.6 both SHOULD, MUST once sign-in exists. "Delete my data" in You: our server's rows for this phone, then the phone. No email step. T. **Passed on 22 December 2026 (0.88.0):** `consent.py` `erase`, `fixwalks2.py` `deleted`; the server is live.
- [x] 5.7 both MUST. The privacy manifest is in the app; the permission texts are true and none is unused (no "always" location; the microphone and speech only for the button in our own boxes, since 23 December 2026). T: the build reads the built files. **Passed on 22 December 2026 (0.88.0), and on 23 December with the microphone in:** `ios-check.mjs` reads the built files, and the plug-in's own Swift.
- [ ] 5.8 both MUST. "Nothing you put inside your apps is sent anywhere" and "Julian sees" are gone; "we" everywhere. T: not in `dist-ios`. The name and address shown: Held.
- [x] 5.9 both MUST. The privacy and help pages say what the code does and give the same keeping time as the photo sheet. Privacy, Terms and Help open from You. Moving them to another address, and the terms page: Held (public). **Passed on 22 December 2026 (0.88.0):** `npm run check`, `tests/privacy.py`. (Another address and the terms page stay Held.)
- [x] 5.10 both MUST. Nothing saved leaves without saying so: the words are beside the button in our own apps, and on our own sheet, with Send and Not now, for a made one. T: tests/privacy2.py `made`, `ready`. **Passed on 22 December 2026 (0.88.0):** `privacy2.py` `made`, `ready`.
- [ ] 5.11 both MUST, Held (deletes live data). Our server keeps each thing for a set time only, enforced every night: a finished app 24 hours, request lines 90 days, refusals 30 days, reports 12 months.

## 6. Buying
- [ ] 6.1 both MUST, Account. Real buying through Apple (RevenueCat), one paywall, every price read from the store, with loading, a time-out and "Try again". No pretend buying.
- [ ] 6.2 both MUST. The price Apple will charge is the largest price on every pay screen; "3 days free, then £39.99 a year"; trial words only when the store says this person can have it; Restore, Terms and Privacy; "Not now" at once, no second offer. T: measured. Comes to Julian as a deck.
- [ ] 6.3 both MUST. Locks only when the trial or paid time has ended, never when renewal is switched off; a plain locked screen with Restore; the server checks the plan before a build past the free one. T.
- [ ] 6.4 both MUST. "Your plan" always in You. Cancel on one screen, the reason optional, then Apple's own sheet. Only perks that exist. T.
- [ ] 6.5 both MUST. One free build and one free fix, counted on the server, only when delivered and opened. T: a failed build leaves the count unchanged. DeviceCheck: Held.
- [ ] 6.6 both MUST. No Sign in with Apple button and no "you never lose your apps" until sign-in, backup and deletion all work; no "yours to keep, free"; the block of key facts for UK buyers. T.
- [ ] 6.7 both SHOULD, Account. Ready to move to another Apple account: our own product names, our own counts.
- [x] 6.8 both MUST. Only made apps count: a ready-made one never uses the free one, the try, or a place in the ten or twenty. T: tests/plans2.py `free`, `room`. **Passed on 22 December 2026 (0.88.0):** `plans2.py` `free`, `room`. (Behind the switch for plans.)
- [ ] 6.9 both MUST. Yearly ranks above Monthly, and moving down deletes nothing: the person picks the ten that stay open. T: tests/plans2.py `pick`. The rank itself is set in App Store Connect: Account.

## 7. Ready-made apps, and the version drawn from a description
- [ ] 7.1 both MUST. The 32 apps of our own each open with no AI, no network and no question, at every age, and somebody who agrees to nothing can reach them. Decided by Julian, 23 December 2026: no button and no "Ready now" on the first screen or in the library. They are the whole list with no signal, when the AI is refused or cannot be used, and under 13; otherwise they stand among the cards of Make another and open at once. Taps, counted by `another.py`: from the first screen of a fresh open, nothing typed, four (a start under the box, the arrow, "Not now", any app); from a library of one to three apps, one (the first card); with no signal, two; under 13, one. T: offline, all 32 open (`ready.py` `all32`); `another.py` `tap`, `gone`, `where`.
- [ ] 7.2 both MUST. The page of our own app that is in the build never changes. **Narrowed on 23 December 2026** (Julian, on his iPhone: "all the handmade apps don't let you customize the app"): somebody may ask for a change of one, and that makes a version of their own, sealed, marked, read and counted as any app AI made; the one in the build, and any other they have of it, stays as it came, and Undo brings it back to the letter. In our health apps the limits, the helplines, the sources and "not medical advice" stay whatever is asked for. T: `node tests/owncopy.mjs`; `change.py --only=own` (all 32: changed, changed again, undone) and `--only=care`; `sheets.py` `customise`: parts switched, the stored page is the built-in text. (Passed in its older form on 22 December 2026.) Wants the server that knows `care.ts` first.
- [x] 7.3 both MUST. One first screen whatever the server says: never swapped for the older builder. T: server on, off or silent, same screen. **Passed on 22 December 2026:** `tests/first.py` `one`.
- [ ] 7.4 (b) MUST. A build with the AI-code path left out, which passes the full tests at every release. T: that bundle holds no code step.
- [ ] 7.5 (b) MUST. Descriptions are closed data, checked; a screen shows every part; other wishes get a plain "not yet". T: 1,000 hostile descriptions draw no script, frame or link.
- [ ] 7.6 both MUST. A wish for one of our ready-made apps says so and opens it free, and never locks; "Make my own version" goes on to a made one. T: tests/plans2.py `all32`, `own`. "Free, never locks": Held.
- [ ] 7.7 (b) MUST. A description may only name, order, label, set numbers within limits and choose from a printed list of sums. It may not repeat, feed one result into another, hold "if this, do that", write to saved entries, or carry words run as an order. T: each forbidden shape is refused.

## 8. Nothing hidden
- [x] 8.1 both MUST. No address switches, test pages, pretend buying or spare paywalls in the iPhone app. T: `npm run check:ios`. **Passed on 22 December 2026:** `ios-check.mjs`: no test switch, no pretend buying, and no piece of buying while plans are off.
- [ ] 8.2 both MUST. No test codes or test paths on the live server functions; the codes printed in the repo are retired; test functions off the live project. T: a retired code is refused.
- [x] 8.3 (a) MUST. A repair only after a tap, with a plain notice, and the repaired page is checked again. T: an early fault sends nothing until the tap. **Passed on 22 December 2026:** `sheets.py` `repair`.
- [x] 8.4 both MUST. No test-phase words: "Help test it", "While it is being tested", "What is real so far", the version number. T: not in `dist-ios`. **Passed on 22 December 2026:** `consent.py` `words`. (You shows "Version 1.0", the store's own number.)
- [ ] 8.5 both MUST. A server switch only stops or tightens and never changes a screen; every change to the settings is written down. T.

## 9. Native feel and iPad
- [ ] 9.1 both MUST. On an iPad the app fills its window, turned or resized, and every main button stays in view with the keyboard up. T: at 820 by 1180 and turned.
- [ ] 9.2 both MUST. Our own no-connection screen with a retry; no zoom, white flash or bounce; safe areas; 44-point taps; back by a swipe from the edge; a refused permission leaves a way on and a plain line. T: tests/native.py. iPhone.
- [x] 9.3 both MUST. The library stays wide cards, our bar stays above every open app. Never an icon grid, a dock, page dots, stars or prices, and no icon that looks like Apple's App Library. T. **Passed on 22 December 2026:** `tests/library.py`.
- [x] 9.4 both MUST. No words about code or building on screen ("lines", "being written", "Rewrite it", "builds itself"), and never install, download, preview, publish, export, store, builder, maker. T: a word check over every screen string. **Passed on 22 December 2026 (0.88.0):** `scripts/words-check.mjs`.
- [ ] 9.5 both MUST. No health, quit or fasting example on the first screen, in chips or in the store pictures, and no bare "Timer" or "Game" as a start. T.

## 10. The day it is reviewed
- [x] 10.1 both MUST. A silent server or a spent limit keeps the wish, says why, tries again by itself, and says what still works. T: tests/survive.py `silent`, `minute`, `limits`, `half`, `box`, `unsent`; tests/native.py `wish`. **Passed on 22 December 2026 (0.88.0):** `survive.py`, `native.py` `wish`, two engines.
- [ ] 10.2 both MUST. A build survives a locked phone, another app, lost signal and a restart: the server finishes it, the phone picks it up. T on a stand-in: scripts/hold-check.mjs, tests/survive.py. iPhone: lock it, switch app, no signal, swipe it away, Stop (the order is in docs/notes/making-apps.md).
- [x] 10.3 both MUST. Nothing behaves differently for Apple, a country or the test shop. The limits for the review weeks: Held (money). T: no code asks who is looking. **Passed on 22 December 2026:** `ios-check.mjs` reads every file of ours for it. (Once plans are on, a buyer in the United Kingdom sees the key facts its law asks for.)
- [ ] 10.4 both MUST. The build machine's Xcode is named, the build stops if the seal, the manifest or the fix is missing. SHOULD: a push to Julian at 80% of the day's AI money. Reopened by the second check: its proof needs a real iPhone and iPad. The machine's half passes: `.github/workflows/ios.yml` names Xcode 26.6; `ios-check.mjs`.
- [ ] 10.5 both MUST. Every button, number and age in the review notes is found in the build by a script. T: scripts/notes-check.mjs.
- [ ] 10.6 (a) MUST. The time a build takes is measured whole, checks and repair included; the wait screen and the notes give the time nine in ten beat.

## Not in the 64, still needed before launch
- The Apple developer account, agreements, tax and bank forms.
- The store listing: name "Everything App: Made For You", subtitle, keywords, pictures, the privacy answers, the age rating, release by hand.
- Review notes (the strategist chat drafts them; no sentence goes in until its row above is ticked).
- The abuser test against the live functions (orders D8, needs a yes for spending). "Where did you find us?" on for everyone (built behind `?found=1`). Apple campaign links for each account and video.
