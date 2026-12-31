import type { CapacitorConfig } from '@capacitor/cli';

const DEFAULT_APP_URL = 'https://mile-ledger-ashen.vercel.app';
const PRODUCTION_HOST = 'mile-ledger-ashen.vercel.app';

function resolveAppUrl(): string {
  const raw = (
    process.env.TORAMILE_APP_URL ||
    process.env.MILELEDGER_APP_URL ||
    DEFAULT_APP_URL
  ).trim();
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`TORAMILE_APP_URL is not a valid URL: ${raw}`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(
      `TORAMILE_APP_URL must use HTTPS (got ${parsed.protocol}). ToraMile mobile is HTTPS-only.`,
    );
  }
  return parsed.origin;
}

function hostnameOf(url: string): string {
  return new URL(url).hostname;
}

const appUrl = resolveAppUrl();
const appHost = hostnameOf(appUrl);

const allowNavigation = Array.from(
  new Set(
    [
      PRODUCTION_HOST,
      appHost,
      // Stripe Checkout return path stays inside the WebView so the session cookie is preserved.
      'checkout.stripe.com',
      'js.stripe.com',
      'hooks.stripe.com',
      '*.stripe.com',
      '*.stripe.network',
      // Google OAuth redirect chain for Continue with Google.
      'accounts.google.com',
      'accounts.youtube.com',
      'oauth2.googleapis.com',
      '*.google.com',
      '*.googleapis.com',
      '*.googleusercontent.com',
      '*.gstatic.com',
    ].filter(Boolean),
  ),
);

const config: CapacitorConfig = {
  appId: 'com.toramile.app',
  appName: 'ToraMile',
  webDir: 'www',
  backgroundColor: '#0f1c2e',
  loggingBehavior: 'debug',
  server: {
    url: appUrl,
    cleartext: false,
    androidScheme: 'https',
    errorPath: 'index.html',
    allowNavigation,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0f1c2e',
    webContentsDebuggingEnabled: false,
    // Chrome-like UA so Google OAuth is not rejected as an embedded WebView.
    overrideUserAgent:
      'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.135 Mobile Safari/537.36 ToraMileApp/1.0',
  },
  ios: {
    backgroundColor: '#0f1c2e',
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    limitsNavigationsToAppBoundDomains: false,
    scrollEnabled: true,
    overrideUserAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 ToraMileApp/1.0',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1400,
      launchAutoHide: true,
      launchFadeOutDuration: 250,
      backgroundColor: '#0f1c2e',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0f1c2e',
      overlaysWebView: false,
    },
  },
};

export default config;
