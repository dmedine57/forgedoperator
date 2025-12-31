/**
 * Simple event system for notifying components when plan settings change
 * This triggers a refresh in the Week view without requiring a page reload
 */

const PLAN_CHANGE_EVENT = 'planSettingsChanged';

export function emitPlanChange() {
  window.dispatchEvent(new CustomEvent(PLAN_CHANGE_EVENT));
}

export function onPlanChange(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener(PLAN_CHANGE_EVENT, handler);
  return () => window.removeEventListener(PLAN_CHANGE_EVENT, handler);
}
