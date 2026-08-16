/**
 * Lightweight analytics wrapper around Google Analytics 4 (gtag.js).
 * Safe no-op until the Google Analytics connector is linked (measurement ID missing).
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const measurementId = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_ANALYTICS_API_KEY as
  | string
  | undefined;

export const analyticsEnabled = Boolean(measurementId);

let initialized = false;

function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

export function initAnalytics() {
  if (initialized || !measurementId || typeof document === 'undefined') return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  gtag('js', new Date());
  // Route changes are tracked manually via trackPageView.
  gtag('config', measurementId, { send_page_view: false });
}

export function track(event: string, params?: Record<string, unknown>) {
  if (!measurementId) return;
  if (!initialized) initAnalytics();
  gtag('event', event, params ?? {});
}

export function trackPageView(path: string) {
  track('page_view', {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: document.title,
  });
}

/** Primary signup / conversion CTA clicks. */
export function trackCtaClick(location: string, label: string, extra?: Record<string, unknown>) {
  track('cta_click', { cta_location: location, cta_label: label, ...extra });
}

/** Pricing plan selections (plan cards on marketing pages and the paywall). */
export function trackPlanClick(planId: string, planName: string, location: string, price?: string) {
  track('pricing_plan_click', {
    plan_id: planId,
    plan_name: planName,
    plan_price: price,
    cta_location: location,
  });
}

/** FAQ question expands — shows which objections precede a signup. */
export function trackFaqOpen(question: string, location: string) {
  track('faq_open', { faq_question: question, faq_location: location });
}
