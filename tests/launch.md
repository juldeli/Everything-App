# Launch checklist

What must be true before the App Store version goes to Apple. `npm test` counts the ticked lines and prints
"launch: N of M"; it never fails on them. Tick a line only when it is in the shipping app (not just behind a test
switch), and say where. Started 21 December 2026 (Sunday review of 20 Dec, bottleneck 3).

## Apple's rules
- [x] 1.2 Report: "Report this app" in every written app's menu, sent to `reports` (0.13.0)
- [ ] 1.2 Filter: AI-made content filtered before it is shown (the decline list covers wishes, not what an app shows)
- [ ] 1.2 Block: a way to block or hide an app's content (there is Remove; Apple may want more for shared content, and nothing is shared yet)
- [x] 1.2 Contact: an email on Help and Privacy (juliandelorenzo1@gmail.com, 0.13.0)
- [x] 4.7.5 Age check in the iPhone app (the age question, 0.13.0)
- [ ] 4.7.4 An index of mini apps with links (open question: ours are private and made on the spot)
- [x] 5.1.2(i) Ask before anything personal goes to the AI (the one-time AI question, 0.13.0)
- [x] Privacy page and Help page linked from You (0.13.0)
- [ ] Review notes that state the three lines plainly (apps never leave the app, internet only through our server, never called an app builder)

## Money and limits
- [ ] RevenueCat and the App Store products (monthly £6.99, yearly £39.99 with a 3-day trial)
- [ ] `PAY_LIVE` on, with the paywall, try and run-up as built behind `?pay=1`
- [ ] One build and one fix per phone before paying, held on the server with DeviceCheck (orders D1)
- [ ] Trial limits and paying limits on the server (orders D2, D7)
- [x] One long build at a time per phone, on the server (orders D5, 21 Dec)
- [x] A daily ceiling on the whole AI bill (the month's money shared out daily)
- [ ] An alert to Julian at 80% of the day's ceiling (orders D6)
- [ ] The abuser test against the live functions (orders D8)
- [ ] Sign in with Apple after paying, so a payer never loses their apps

## Measuring
- [ ] "Where did you find us?" on for everyone (built behind `?pay=1`, 0.84.0)
- [x] `builder_start` and `builder_done` sent by every build (21 Dec)
- [ ] Apple campaign links per account and video

## Shipping
- [ ] TestFlight on Julian's own iPhone (waits on the Apple developer account)
- [ ] App Store listing: name "Everything App: Made For You", subtitle, keywords, screenshots, privacy answers matching privacy.html, 18+, manual release
