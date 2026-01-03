import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.a58a483a80ac4c3caff62b3ae87ae73b',
  appName: 'forgedoperator',
  webDir: 'dist',
  server: {
    // Hot-reload from Lovable preview during development
    // Comment out or remove this block for production builds
    url: 'https://a58a483a-80ac-4c3c-aff6-2b3ae87ae73b.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  ios: {
    contentInset: 'automatic'
  },
  android: {
    allowMixedContent: true
  }
};

export default config;
