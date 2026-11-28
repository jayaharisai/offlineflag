# Security implementation notes

This document describes the security checks currently present in Offlineflag's sign-in form (the signup page was removed). It is an implementation record, not a claim that the app is production-ready or that authentication is configured.

## Current protections

- The sign-in form submits to a Next.js Server Action in `src/app/actions/auth.ts`.
- The action passes submitted `FormData` to the shared validator at `src/lib/security/auth-input-security.ts`. Treat this server-side check as authoritative; browser validation can be bypassed.
- The validator reads only expected string fields. It checks required values, email shape and length, password presence and maximum length, plus name and organization length and all ASCII control characters.
- Name, organization, and email values are trimmed for validation. Passwords are preserved exactly as entered and are never included in returned action state.
- Validation errors contain field names and safe user-facing messages, not submitted values. The forms display these errors through `src/features/auth/SecureAuthForm.tsx`.
- React renders messages as text. Do not use `dangerouslySetInnerHTML` for user-supplied values.
- Password visibility is an explicit user action. Passwords are not logged or stored by these validation actions.

## Temporary local sign-in

- During local development only, the sign-in action accepts credentials from ignored `.env.local`. Set the local username and password there; never commit them.
- A successful local sign-in sets a signed HTTP-only, SameSite Strict cookie and redirects to `/dashboard`. The server verifies its signature and expiry at request time. It expires after eight hours by default or 30 days when “Remember me” is selected. Email/username input is trimmed before credential comparison; passwords are preserved exactly.
- The Settings page's “Log out” form uses a Server Action to delete the temporary session cookie before redirecting to `/signin`.
- `/dashboard` checks the signed cookie on the server. The temporary login and route are disabled outside `NODE_ENV=development`.
- This temporary flow is for local UI development only. The request-time session check uses Next.js `connection()` before checking expiry. Do not treat this temporary session as production authentication. Replace it with the real authentication provider before deployment. Do not copy demo credentials into tracked files or production configuration.

## Current limitations

- Signup only validates form input. The temporary local sign-in does not create accounts, hash passwords, or persist user data.
- Input validation does not prevent abuse by itself. Before connecting an account backend, add rate limiting and abuse monitoring, secure authentication and authorization, server-side password hashing, appropriate session and cookie handling, and a reviewed data storage flow.
- The email check is a basic format check; it does not verify that an address exists or belongs to the user.
- Client-side `required` and `maxLength` attributes improve the form experience but are not security controls. Keep matching or stronger checks in the server validator.
- Review these limits and field policies with the account backend before treating them as a production security standard.

## Change locations

- Shared input checks: `src/lib/security/auth-input-security.ts`
- Server form actions: `src/app/actions/auth.ts`
- Sign-in form wrapper and error output: `src/features/auth/SecureAuthForm.tsx`
- Route form: `src/app/signin/page.tsx`

When changing auth fields, update the shared validator and both the server action and form inputs as needed. Never log or return passwords, tokens, or raw submitted form values.
