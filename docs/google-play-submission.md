# Google Play submission — Forged Operator

This is the full checklist from "app runs in the emulator" to "live on Google Play".
Everything here happens on your own computer and in the Play Console website. Lovable
cannot pay for or submit the developer account for you.

## 0. One-time: Google Play developer account

1. Go to https://play.google.com/console and sign in with the Google account you want
   to own the app.
2. Pay the **$25 one-time** developer registration fee.
3. Complete the identity verification it asks for (name, address, phone, sometimes a
   photo ID). This can take a day or two — start it before you build anything.
4. Accept the policies and pay the developer service fee if you ever go above 100K installs
   (not relevant now).

You cannot upload anything until this account exists and is verified.

## 1. Make the upload file (Android App Bundle)

Do this in Android Studio, with the project already open and the app running in the emulator.

1. `Build → Generate Signed Bundle / APK…`
2. Choose **Android App Bundle**, then Next.
3. **Key store path** → click **New…** and save a **new** keystore file somewhere safe
   (for example `C:\Users\<you>\forgedoperator-release.keystore`). Fill in a password,
   alias, and a second password. Write all of these down.
   **This file and these passwords are permanent.** Google Play will refuse every future
   update if you lose them, and you cannot reset them. Back the file up in two places.
4. Choose **release**, then **finish**. Android Studio builds the file.
5. The upload file lands at
   `android\app\build\outputs\bundle\release\app-release.aab`
   inside your project folder. That single `.aab` file is what Google Play wants.

Before building, always refresh the app code so the bundle contains the newest version:

```powershell
npm.cmd run build
npx.cmd cap sync android
```

## 2. Create the release in the Play Console

1. Play Console → **Create app** → name `Forged Operator`, language English,
   **App**, **Paid / free: Free**, accept the declarations.
2. On the left, the checklist shows what is still required. Complete each one:
   - **App information**: category **Health & Fitness**, contact email and website.
   - **Privacy Policy**: `https://forgedoperator.com/privacy`
   - **Ads**: **No ads**.
   - **App access**: **All functionality** — the app needs a sign-in, so give the
     reviewer a test email and password that work.
   - **Content rating**: answer the questionnaire; a fitness app with no violence,
     sexual content, or gambling comes out as **Everyone**.
   - **Target audience and content**: select **18+** only. Do not add children or teens —
     that triggers extra requirements you do not need.
   - **Data safety**: see the answers below.
   - **Store listing**: title `Forged Operator`, a short description, a full description,
     and the screenshots from your emulator (at least 2 phone screenshots).
3. **Create release** → **Production** → upload the `app-release.aab` file → fill the
   release notes → **Save draft** → **Review release** → **Start rollout to Production**.

## 3. Data safety answers

Use these so the form matches what the app actually does:

- **Does the app collect data?** Yes.
- **Data collected:** Email address; Name; Other user content (workout logs, notes,
  meal and nutrition entries, reviews and feedback); Device or other IDs and usage
  information.
- **Is the data used for** account provision, app functionality, analytics, and
  personalization: Yes for those; **not** for advertising.
- **Is data shared with third parties?** Yes, service providers only: hosting and
  database, email delivery, payment processing, and website analytics. Not for ads.
- **Encryption in transit:** Yes.
- **Users can request deletion:** Yes — **in-app deletion** exists at
  Profile → Delete Account, which removes their data and login permanently.
- **Account deletion web page:** `https://forgedoperator.com/privacy` (section 7 covers it).

## 4. Subscriptions

Google Play does not allow subscriptions sold inside the app with any payment system
other than Google Play Billing. That is settled: the app was built to sell nothing inside
it. The subscription screen and the nutrition add-on screen link to the website instead,
and the "manage subscription" link opens the phone's browser. Nothing here changes billing
for people who already pay.

If you later want one-tap subscribing inside the app, that means integrating Google Play
Billing and giving Google its share — a deliberate change, not a default.

## 5. After it is live

- Google reviews the first release, usually within a few days, sometimes longer.
- Watch the Play Console **Policy** and **Quality** inboxes for requests.
- Every future update: rebuild, `npx.cmd cap sync android`, regenerate the signed
  bundle with **the same keystore**, and upload it as a new release with a higher
  version number.
