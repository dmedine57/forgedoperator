# Backend connection

- Existing customer data features must use the same client as `useAuth` (`@/lib/supabase`) until the account/data migration is verified, because mixing backend clients separates sessions from their records.
- Fresh Cloud admin access is isolated at `/admin`, `/admin/login`, and `/reset-password` using the generated Cloud client outside the legacy AuthProvider; the owner explicitly approved a separate account, not a customer migration.
- Cloud admin roles are granted only by a protected, one-time invitation after mailbox verification; client metadata and client-side email checks never grant permissions.