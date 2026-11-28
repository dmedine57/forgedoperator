import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Set CAP_LIVE_RELOAD=1 before running `npx cap sync` to point the native
 * shell at the Lovable preview (development only).
 * Production / Play Store builds MUST ship the bundled `dist` output, so the
 * `server` block is omitted unless that flag is set.
 */
const useLiveReload = process.env.CAP_LIVE_RELOAD === '1';

const config: CapacitorConfig = {
  appId: 'com.forgedoperator.app',
  appName: 'Forged Operator',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 800,
      launchFadeOutDuration: 200,
      showSpinner: false,
      backgroundColor: '#1a1a2e',
      androidSplashResourceName: 'fo_launch_background',
      androidScaleType: 'CENTER_INSIDE',
    },
  },
  ...(useLiveReload
    ? {
        server: {
          url: 'https://a58a483a-80ac-4c3c-aff6-2b3ae87ae73b.lovableproject.com?forceHideBadge=true',
          cleartext: true,
        },
      }
    : {}),
  ios: {
    contentInset: 'automatic',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
