# 10 — Authentication Flow

Supabase Auth provides Google OAuth + email/password + password reset + sessions. Frontend uses
`@supabase/supabase-js`; protected routes gate the app.

## 1. Methods (master prompt)
- **Google Login** (OAuth).
- **Email Login** + **Password Login**.
- **Forgot Password** (email reset link).

## 2. Supabase setup
- Enable **Email** provider (confirm email on) and **Google** provider in Supabase Auth.
- Google: create OAuth client in Google Cloud Console → set authorized redirect to
  `https://<project>.supabase.co/auth/v1/callback`; put client id/secret in Supabase.
- Set **Site URL** + **Redirect URLs** to the Netlify domain (prod + deploy previews) and `localhost` for dev.
- `handle_new_user` trigger creates a `profiles` row + default `subscriptions` (plan='free') + `usage_quota`.

## 3. Flows

### Google OAuth
```ts
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${origin}/app` }
});
// On return, supabase sets the session; AuthProvider reads it.
```

### Email sign up
```ts
await supabase.auth.signUp({ email, password,
  options: { emailRedirectTo: `${origin}/auth/confirm` }});
// User confirms via email → first login → onboarding (BYOK).
```

### Email sign in
```ts
await supabase.auth.signInWithPassword({ email, password });
```

### Forgot / reset password
```ts
// request
await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${origin}/auth/reset`
});
// on reset page (user arrives with recovery token in session)
await supabase.auth.updateUser({ password: newPassword });
```

### Sign out
```ts
await supabase.auth.signOut();
```

## 4. Session handling
- `AuthProvider` subscribes to `supabase.auth.onAuthStateChange` → stores `session`/`user` in Zustand.
- Access token auto-refreshed by supabase-js; attached to RLS queries automatically.
- Persisted in localStorage by supabase-js (default) — note this is the *auth* session, **not** AI keys.

## 5. Protected routes
```mermaid
flowchart TD
  R[Enter /app/*] --> S{session?}
  S -- no --> L[/auth login/]
  S -- yes --> P{profile loaded?}
  P -- no --> LD[load profile + subscription]
  LD --> K{BYOK key set?}
  K -- no --> ONB[/onboarding BYOK/]
  K -- yes --> APP[render app]
```

- `<RequireAuth>` wrapper redirects unauthenticated users to `/auth`.
- First-login users without a BYOK key are routed to onboarding (skippable → no-key/credit prompt).

## 6. Security notes
- Only public anon key + URL in the client (`VITE_*`). Service-role key used **only** in Netlify Functions.
- RLS is the real authorization boundary (see [04](04-database-schema.md) & [17](17-security-checklist.md)).
- Email enumeration: use generic messages on reset ("if an account exists, we sent a link").
- Rate-limit auth attempts (Supabase built-in + UI backoff).

## 7. Edge cases
- OAuth account + later email/password on same email → Supabase identity linking rules; document expected behavior.
- Expired recovery link → friendly "request a new link".
- Deleted user → cascade cleanup of owned rows (FK on delete).
