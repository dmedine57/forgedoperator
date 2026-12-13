# Backend connection

- All account and data features share the generated Cloud client through `@/lib/supabase` for compatibility; the owner approved a fresh main-app setup, not recovery or migration of original records.
- Admin account screens at `/admin` and `/admin/login` and the public password reset page run outside the main AuthProvider to avoid onboarding or subscription redirects during account recovery.
- Cloud admin roles are granted only by a protected, one-time invitation after mailbox verification; client metadata and client-side email checks never grant permissions.
- Generate native Android launcher icons with `npm run icons:android` from the dedicated `resources/android-icons` inputs; native launcher resources are separate from website metadata, and icon updates must not regenerate splash screens or the web manifest.
- Apply native Android launch branding with `npm run launch:android`; generate density-aware logo resources and the compatible system splash theme separately so launcher icons and web metadata remain untouched.
- Native builds must never start a checkout: gate every purchase control behind `isNativeApp()` in `src/lib/platform.ts` and send people to the public website with `openWebsitePage`; open any outside link through `openExternalUrl` so installed apps hand off to the system browser.
- Public Hero WOD pages live at `/wods` and `/wods/:slug` (key with _ → -), in both signed-in and signed-out routes; add each new Hero WOD to `public/sitemap.xml` so Google finds it.
- Public Forged 5 pages live at `/forged-5` and `/forged-5/:slug`, built from `WORKOUT_TEMPLATES.f5_5` via `src/lib/forged5Guide.ts` so they never drift from the in-app program.
- Paid training access is linked to an account by its verified email in `check-subscription`; `create-checkout` must refuse a customer who already has an active training subscription, and `stripe-webhook` must never write access for an account that does not exist. Why: returning customers are reconnected, never charged twice.

# Master implementation requirements

Read `/mnt/project/memory/governance/master-implementation.md` before any task for the owner’s authorization, product decisions, reporting and release requirements. This guidance does not authorize application changes; preserve all existing requirements above.

## Architecture Requirements
Preserve the existing application foundation unless a specific change is approved.

Prioritize:
- Centralized server-enforced product entitlements.
- Independent Training and Fuel access.
- Deterministic Battle Rhythm calculations.
- Deterministic nutrition calculations.
- Transactional and idempotent persistence.
- Controlled AI services.
- Least-privilege database permissions.
- Customer data preservation.
- Reproducible native builds.
- Age-appropriate safeguards.

## Before Implementation
1. Read the current AGENTS.md and relevant project instructions.
2. Verify the repository and approved baseline commit.
3. Review the assigned MR or PO package.
4. Identify affected files and dependencies.
5. Confirm the authorized environment.
6. Identify migration, billing, security and privacy implications.
7. Confirm acceptance criteria and recovery requirements.
8. Stop if the requested scope is ambiguous or unauthorized.

## Testing
Execute authorized build, lint, type-check, unit, integration and regression tests.

Include negative authorization tests where applicable.

Verify that legitimate customer data, purchased subscriptions and explicit administrator grants are preserved.

Report unavailable tests as not run. Never fabricate test results.
