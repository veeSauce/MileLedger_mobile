# ToraMile Mobile

Capacitor iOS and Android wrapper for [ToraMile](https://mile-ledger-ashen.vercel.app), the freight miles, document, and trip-earnings tracker.

The native apps load the live HTTPS web app inside a WebView. A branded offline page is shown when the host cannot be reached.

| | |
| --- | --- |
| App ID | `com.toramile.app` |
| Display name | ToraMile |
| Default host | `https://mile-ledger-ashen.vercel.app` |
| Host override | `TORAMILE_APP_URL` (HTTPS only; falls back to `MILELEDGER_APP_URL`) |

ToraMile geocodes city and address names on the server. The mobile apps do **not** request device location / GPS permission.

## Prerequisites

- Node.js 24 or newer
- npm 10+
- Android: JDK 21, Android Studio / Android SDK (API 26+)
- iOS: a Mac with Xcode 27+ (Capacitor 9)

## Local setup

```bash
git clone https://github.com/veeSauce/MileLedger_mobile.git
cd MileLedger_mobile
npm install
npm run build
npx cap sync
```

`npm run build` writes `www/app-config.js` for the offline Retry button. `npx cap sync` copies web assets and plugin config into `android/` and `ios/`.

### Point the wrapper at staging or a preview host

`capacitor.config.ts` loads `https://mile-ledger-ashen.vercel.app` by default. Override it with an HTTPS URL:

```bash
export TORAMILE_APP_URL="https://your-staging-host.example"
npm run build
npx cap sync
```

`MILELEDGER_APP_URL` is still accepted when `TORAMILE_APP_URL` is unset. Cleartext HTTP is disabled (`server.cleartext: false`). The override host is added to `allowNavigation` automatically.

Google sign-in (`/api/auth/google/start` → Google → back to ToraMile) and Stripe Checkout stay in the WebView through `allowNavigation` for the app host, Google OAuth domains, and Stripe Checkout domains. `@capacitor/browser` is installed if a future web build opens those flows in an in-app browser.

## Run on a device or emulator

```bash
# Android
npm run sync
npx cap open android

# iOS (macOS)
npm run sync
npx cap open ios
```

From Android Studio, run the `app` configuration on an API 26+ emulator or device. From Xcode, select a simulator or a signed device and run the **App** scheme.

## Android release `.aab`

Release signing is driven only by environment variables. If any variable is missing, `bundleRelease` still succeeds and produces an **unsigned** bundle (useful for CI). Prefer the `TORAMILE_KEYSTORE_*` names; the matching `MILELEDGER_KEYSTORE_*` / `MILELEDGER_KEY_*` variables remain as fallbacks.

```bash
export TORAMILE_KEYSTORE_PATH="/absolute/path/to/toramile-release.jks"
export TORAMILE_KEYSTORE_PASSWORD="…"
export TORAMILE_KEY_ALIAS="toramile"
export TORAMILE_KEY_PASSWORD="…"

npm run build
npx cap sync android
cd android
./gradlew bundleRelease
```

The bundle is written to:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

Create a keystore once (keep the `.jks` and passwords out of git):

```bash
keytool -genkey -v \
  -keystore toramile-release.jks \
  -alias toramile \
  -keyalg RSA -keysize 2048 -validity 10000
```

Debug builds do not need a release keystore:

```bash
npm run android:debug
```

## Open and archive iOS in Xcode

On a Mac:

```bash
npm install
npm run build
npx cap sync ios
npx cap open ios
```

In Xcode:

1. Select the **App** target → **Signing & Capabilities**.
2. Choose your Apple Developer team and confirm the bundle ID is `com.toramile.app`.
3. Set a unique version / build number.
4. Choose **Any iOS Device (arm64)** as the destination.
5. **Product → Archive**.
6. In the Organizer, **Distribute App** → App Store Connect.

Camera and photo-library usage strings in `ios/App/App/Info.plist` explain that ToraMile photographs and uploads Rate Confirmations and Bills of Lading.

## Google Play submission

1. Create the app in [Google Play Console](https://play.google.com/console) with package name `com.toramile.app`.
2. Complete the store listing (name **ToraMile**, short description, screenshots, privacy policy URL).
3. Build a signed release AAB with the keystore environment variables above.
4. Upload the `.aab` to an internal testing track first, then promote to production.
5. Declare camera use for photographing Rate Confirmations and Bills of Lading. Do **not** declare location; the app does not read GPS.
6. Enroll in Play App Signing and keep the upload keystore backed up offline.

## Apple App Store submission

1. Register the bundle ID `com.toramile.app` in [Apple Developer](https://developer.apple.com/account).
2. Create the app record in [App Store Connect](https://appstoreconnect.apple.com) named **ToraMile**.
3. Archive and upload from Xcode as described above.
4. Fill in privacy nutrition labels: camera and photos are used to capture and upload freight documents. Location is not collected by the native wrapper.
5. Provide a privacy policy URL, screenshots for required iPhone sizes, and export-compliance answers (`ITSAppUsesNonExemptEncryption` is set to `NO`).
6. Submit for review after the build finishes processing.

## Native capabilities

| Plugin | Purpose |
| --- | --- |
| `@capacitor/app` | App state, back button, URL open |
| `@capacitor/status-bar` | Navy status bar matching ToraMile branding |
| `@capacitor/splash-screen` | Navy / amber launch screen |
| `@capacitor/camera` | Photograph Rate Confirmations and Bills of Lading |
| `@capacitor/browser` | In-app browser for checkout / OAuth if needed |
| `@capacitor/haptics` | Tactile feedback for native affordances |

Android WebView file chooser accepts PDF and image uploads (`.pdf`, JPEG, PNG, WebP) for Rate Confirmations and BOLs.

## Continuous integration

`.github/workflows/android-build.yml` runs on pull requests and `main`:

1. Set up Node.js 24, JDK 21, and the Android SDK (`platform-tools` plus API 37)
2. `npm ci`
3. `npm run build`
4. `npx cap sync android`
5. `./gradlew assembleDebug`
6. `./gradlew bundleRelease` (unsigned unless keystore secrets are provided)

## Repository hygiene

Do not commit keystores, provisioning profiles, `.env` files, `node_modules/`, Android build output, or CocoaPods. See `.gitignore`.

## Brand

- Navy `#0f1c2e`
- Amber `#d4920b`
- Offline fallback: `www/index.html`
