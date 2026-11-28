import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

/** Public website where plans are sold and managed. */
export const WEBSITE_URL = 'https://forgedoperator.com';

/**
 * Google Play does not allow subscriptions sold inside the app with any payment
 * system other than Play Billing, so the native builds never open a checkout.
 * They link to the website instead, where the same plans are sold.
 *
 * `?native=1` reproduces the native layout in the browser during development so
 * the store-safe paywall can be checked without an emulator. Production builds
 * ignore the parameter.
 */
const devNativeOverride =
  import.meta.env.DEV === true &&
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).has('native');

/** True when running as an installed Android or iPhone app. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform() || devNativeOverride;
}

/** Opens a link outside the app: the phone's browser when installed, a new tab on the web. */
export async function openExternalUrl(url: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url });
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

/** Opens a page of the public website, e.g. `/pricing`. */
export async function openWebsitePage(path: string): Promise<void> {
  await openExternalUrl(`${WEBSITE_URL}${path}`);
}
