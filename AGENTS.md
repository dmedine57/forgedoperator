# Backend connection

- User-facing data features must use the same client as `useAuth` (`@/lib/supabase`) until the account/data migration is verified, because mixing backend clients separates sessions from their records.