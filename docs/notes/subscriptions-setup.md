# Setting up the two plans, click by click (22 December 2026)

For Julian. Nothing here has been done yet, and nothing in the app sells anything until the last part. Apple's and RevenueCat's own help pages were read the same day; if a button has another name, look for the nearest one and say so.

**Who does what.** "Parent" is the Account Holder: the person the Apple developer account belongs to. Three things only they can do: sign Apple's contract for paid apps, ask for the lower fee, and (they or an Admin) the bank and the tax forms. Everything else you can do if they have made you an Admin.

**Never paste a key, a password or a bank number into a chat, or save one in the project's files.** The one key that may be shown is in part 6.

## What we are setting up

| | Monthly | Yearly |
|---|---|---|
| Product ID, letter for letter | `com.juldeli.everything.monthly` | `com.juldeli.everything.yearly` |
| How long | 1 month | 1 year |
| Price in the UK | £6.99 | £39.99 |
| Free days first | none | 3 days, new subscribers only |
| Holds | up to 10 apps | up to 20 apps |
| Level in the group | 2 | 1 (the higher) |

A product ID can never be changed or used again, so read it twice before you press Create. The app looks for exactly these two (`PRODUCT` in `src/lib/shop.ts`) and takes every price and free day from Apple, so a price changed there changes in the app by itself.

## 1. The contract, the bank and the tax (parent)

At appstoreconnect.apple.com, signed in as the parent:

1. **Business**, at the top. On **Agreements**, find **Paid Apps**, then **View and Agree to Terms**. Read it, then **Agree**. **Only the Account Holder can do this, and it cannot be undone.**
2. On the same page, **Bank Accounts**, **Add Bank Account**. The parent types the numbers. (Account Holder, Admin or Finance.)
3. On the same page, **Tax Forms**, **Add Tax Info** beside each form it lists. (The same three.)
4. Wait until Paid Apps says it is active. Until then Apple shows the app no plans at all, even in a test.
5. **The lower fee:** search for "App Store Small Business Program" on developer.apple.com and press **Enroll**. Apple then keeps 15% and not 30%. **Only the Account Holder can.** Do it before the first sale: it starts 15 days after the end of the month in which Apple says yes.

## 2. The two plans in App Store Connect (you, as Admin)

1. **Apps**, then Everything. In the list on the left, under **Monetization**, press **Subscriptions**.
2. Press **+**, and call the group `Everything plans`. **Create**. One group only: people can then have one plan at a time, never two by accident.
3. In the group, **Create**. Reference name `Yearly`, product ID `com.juldeli.everything.yearly`. **Create**.
4. On its page:
   - **Subscription Duration:** 1 year. **Save**.
   - **Subscription Prices:** country United Kingdom, £39.99. Apple works out the other countries. Look at the United States and the euro countries before you confirm: the prices decided are $39.99 and 39,99 €.
   - **Availability:** the same countries as the app.
   - **Localizations**, English (U.K.): name `Yearly`, description `Up to 20 apps kept, 10 changes a month`.
   - **Review Information:** a picture of the pay screen, and the note `Opens after the first app is made, or in You, Your plan.` We make the picture for you.
   - **Family Sharing:** leave it off. It cannot be turned off again later.
5. Do the same for `Monthly`: `com.juldeli.everything.monthly`, 1 month, £6.99 ($6.99 and 6,99 €), description `Up to 10 apps kept, 10 changes a month`.
6. Back on the group, **Edit Order**: Yearly at the top, Monthly under it. Going from Monthly to Yearly then counts as moving up and starts at once.
7. On the group itself, **Localizations**: English (U.K.), name `Everything plans`.

Each plan should end up saying **Ready to Submit**. "Missing Metadata" means a box above is still empty.

## 3. The three free days (you, as Admin)

1. Open `Yearly`, then **Subscription Prices**, **View all Subscription Pricing**, **Set up Introductory Offer**.
2. All countries. Start today, no end date.
3. Choose **Free**, then **3 days**. **Confirm**. It cannot be edited afterwards, only deleted and made again.
4. None on Monthly.

Apple gives one free stretch to each person for the whole group. The app shows the words "3 days free" only when Apple says that this person can have it.

## 4. Late payments (you, as Admin)

On the **Subscriptions** page find **Billing Grace Period** and set it to **16 days**, for all renewals. The app already waits 16 days before it locks anything (`HOLD.late` in `src/lib/plan.ts`), so the two must agree.

## 5. The key that lets RevenueCat check a purchase (parent, or you as Admin)

RevenueCat is the company whose tool asks Apple who has paid.

1. **Users and Access**, **Integrations**, then **In-App Purchase** on the left. **Generate In-App Purchase Key**, name `RevenueCat`. **Generate**.
2. **Download** it. Apple lets you do that **once**. Keep the file (it ends in `.p8`) in a password manager, and do not rename it.
3. Copy the **Issuer ID** at the top of the same page. You need both in part 6. Without this key a person can pay and not be given their plan.

## 6. RevenueCat (you, on an account the parent agrees to)

It is a contract with a company, so the parent should read their terms and what they charge first, and decide whose name goes on it. That was not looked into here.

1. Sign up at app.revenuecat.com. Make a **project** called `Everything`.
2. **Apps**, add the **App Store**. App name `Everything`, bundle ID `com.juldeli.everything`.
3. In that app's settings, **In-app purchase key configuration**: upload the `.p8` file from part 5 and paste the Issuer ID. **Save Changes**.
4. In the same settings, **Apple Server to Server notification settings**: **Apply in App Store Connect**. Refunds and renewals then arrive sooner.
5. **Product catalog**, **Products**: add the two product IDs, exactly as in the table at the top.
6. **Entitlements**, **New entitlement**, name `plan`, and **Attach** both products. Our app does not read it (it reads the products), but RevenueCat's own pages need it to show who has a plan.
7. No offerings and no paywall there: ours are in the app.
8. Leave the setting about restoring purchases as it comes.
9. **API keys.** There are two sorts:
   - The **public** key of the App Store app starts with `appl_`. It is made to be public. Give it to the build chat, which writes it into `SHOP_KEY` in `src/lib/shop.ts`. Not the one of the "Test Store".
   - **New secret API key**, name `our server`; if it asks for a version, the first one (V1), because that is what our server speaks. It starts with `sk_`. **Never in a chat.** In Supabase, open the project, **Edge Functions**, **Secrets**, add `REVENUECAT_KEY`, and paste it there yourself.

## 7. Somebody to test with (you)

1. App Store Connect, **Users and Access**, **Sandbox**, **+**. An email that has never been an Apple Account (`yourname+test@...` works with most). Country: United Kingdom.
2. On the iPhone, sign in with it in Settings, Developer, Sandbox Apple Account. Buying is then pretend, and a year passes in about an hour.

## 8. Then the build chat does the rest

It needs from you: "the two plans say Ready to Submit", the `appl_` key, "the secret is in Supabase", and your yes to switch plans on.

It then adds RevenueCat's plug-in, writes the key, sets `PAY_LIVE` to true (`npm run check` refuses while either is missing), runs `tests/pay.py`, and puts a build on TestFlight. Try there, with the test account: buy Yearly with the free days, buy Monthly, "Restore purchases" after deleting the app, and cancel.

**The first two plans have to go to Apple together with a version of the app:** on each plan and on the group press **Add for Review**, and put them in the same submission as the version. A version sent without them has nothing to sell.

**Before plans go on, settle the weather and the Bitcoin price** (`docs/notes/data-sources.md`): both sources forbid or do not clearly allow an app that sells plans.

## Only the parent, in one list

- Agree to Paid Apps (part 1.1).
- Join the Small Business Program (part 1.5).
- Decide about the bank and the tax forms (parts 1.2 and 1.3), or name an Admin who may fill them in.
- Decide whose name the RevenueCat contract is in (part 6).

Pages read on 22 December 2026: Apple's App Store Connect Help (offer auto-renewable subscriptions; set up introductory offers; sign and update agreements; enter banking information; provide tax information; generate keys for In-App Purchases; create a sandbox account; submit an In-App Purchase) and its Small Business Program page; RevenueCat's docs (connect a store, in-app purchase key, entitlements, server notifications, API keys). Not read there, so from memory: Family Sharing not being turned off again, the grace period page, how fast time runs in a test, and where the test account is put in on an iPhone.
