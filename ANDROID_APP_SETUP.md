# Building the Android App (background GPS tracking)

The web version (deployed on Vercel) is unchanged and keeps working exactly
as before for desktop/browser users — it only tracks location while the
browser tab is open and active, because that is a hard browser rule.

For marketing employees who need tracking to keep working with the screen
off / app in the background, build the same code as a native Android app
using Capacitor. Both the website and the Android app talk to the **same
Supabase database**, so the Owner's Route History page shows everyone's
routes regardless of which one they used.

## Prerequisites (on your own computer, not this chat)

- Node.js 18+
- [Android Studio](https://developer.android.com/studio) installed (it
  bundles the Android SDK)
- This project folder, with `npm install` already run

## 1. Install dependencies

```bash
npm install
```

This pulls in `@capacitor/core`, `@capacitor/android`, `@capacitor/cli`,
and `@capacitor-community/background-geolocation` — already added to
`package.json`.

## 2. Build the web app and add the Android platform

```bash
npm run build
npx cap add android
npx cap sync android
```

This creates an `android/` folder — a real Android Studio project that
wraps your web app.

## 3. Add the required Android permissions

Open `android/app/src/main/AndroidManifest.xml` and make sure these are
present inside `<manifest>` (above `<application>`):

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />
```

The `@capacitor-community/background-geolocation` plugin's own README
(https://github.com/capacitor-community/background-geolocation) has the
full up-to-date list for the exact plugin version installed — check it
if Android Studio flags a missing permission/service during build.

## 4. Open, run, and build the APK

```bash
npx cap open android
```

This opens the project in Android Studio.
- To test on a phone: connect it via USB (with USB debugging on) or use
  an emulator, then press ▶ Run.
- To produce an installable APK: **Build → Generate Signed Bundle / APK**
  → APK → create/select a keystore → build. The `.apk` will be under
  `android/app/release/`.

Every time you change the React code:
```bash
npm run build
npx cap sync android
```
then re-run/rebuild from Android Studio.

## 5. What changes for the marketing employee

- On first check-in, Android will ask for location permission — choose
  **"Allow all the time"** (not "Only while using the app"), otherwise
  background tracking will stop as soon as they leave the app.
- While checked in, a small persistent notification ("Route tracking
  active") stays in the notification shade — this is required by Android
  for any app doing background location, and also reassures the employee
  that tracking is on.
- Location keeps logging to Supabase even with the screen off, until they
  check out (or force-close the app).

## 6. What stays the same

- The desktop/browser (Vercel) version is untouched — same login, same
  Route History map, same Supabase backend. Owners/Admins/Reception/Lab
  staff keep using the website exactly as before.
- Only marketing employees need the Android app installed on their phones.
