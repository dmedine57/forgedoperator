# Backend connection

- All account and data features share the generated Cloud client through `@/lib/supabase` for compatibility; the owner approved a fresh main-app setup, not recovery or migration of original records.
- Admin account screens at `/admin` and `/admin/login` and the public password reset page run outside the main AuthProvider to avoid onboarding or subscription redirects during account recovery.
- Cloud admin roles are granted only by a protected, one-time invitation after mailbox verification; client metadata and client-side email checks never grant permissions.
- Generate native Android launcher icons with `npm run icons:android` from the dedicated `resources/android-icons` inputs; native launcher resources are separate from website metadata, and icon updates must not regenerate splash screens or the web manifest.
- Apply native Android launch branding with `npm run launch:android`; generate density-aware logo resources and the compatible system splash theme separately so launcher icons and web metadata remain untouched.
- Native builds must never start a checkout: gate every purchase control behind `isNativeApp()` in `src/lib/platform.ts` and send people to the public website with `openWebsitePage`; open any outside link through `openExternalUrl` so installed apps hand off to the system browser.
- Public Hero WOD pages live at `/wods` and `/wods/:slug` (key with _ → -), in both signed-in and signed-out routes; add each new Hero WOD to `public/sitemap.xml` so Google finds it.
- Public Forged 5 pages live at `/forged-5` and `/forged-5/:slug`, built from `WORKOUT_TEMPLATES.f5_5` via `src/lib/forged5Guide.ts` so they never drift from the in-app program.
