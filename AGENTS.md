# Backend connection

- All account and data features share the generated Cloud client through `@/lib/supabase` for compatibility; the owner approved a fresh main-app setup, not recovery or migration of original records.
- Admin account screens at `/admin` and `/admin/login` and the public password reset page run outside the main AuthProvider to avoid onboarding or subscription redirects during account recovery.
- Cloud admin roles are granted only by a protected, one-time invitation after mailbox verification; client metadata and client-side email checks never grant permissions.