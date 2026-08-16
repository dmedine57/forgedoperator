import posthog from 'posthog-js';

/**
 * Lightweight analytics wrapper around PostHog.
 * Safe no-op until the PostHog connector is linked (project token missing).
 */

let initialized = false;

const projectToken = import.meta.env.VITE_LOVABLE_CONNECTOR_POSTHOG_API_KEY as string | undefined;
const region = (import.meta.env.VITE_LOVABLE_CONNECTOR_POSTHOG_REGION as string | undefined) || 'us';

export const analyticsEnabled = Boolean(projectToken);

export function initAnalytics() {
  if (initialized || !projectToken) return;
  initialized = true;

  posthog.init(projectToken, {
    api_host: region === 'eu' ? 'https://eu.i.posthog.com' : 'https://us.i.posthog.com',
    capture_pageview: false,
    person_profiles: 'identified_only',
  });
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (!projectToken) return;
  if (!initialized) initAnalytics();
  posthog.capture(event, properties);
}

export function trackPageView(path: string) {
  track('$pageview', { $current_url: window.location.origin + path, page_path: path });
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
