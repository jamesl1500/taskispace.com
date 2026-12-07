# Security notes

## Incident: malicious payload in `postcss.config.mjs` (found 2026-12-06)

`postcss.config.mjs` on `master` contained an obfuscated loader hidden behind ~6 KB of whitespace on the last line (it set `global['r']=require`, then decoded and ran a second stage). It executed whenever PostCSS config was loaded: `next dev`, `next build` and Vitest.

- **Introduced by:** merge commit `5cdb341` (2026-02-08, "Merge pull request #1 from jamesl1500/deps/automated-updates"). The dependency-bot commits themselves did not touch the file; the merge did. How it got there has not been determined.
- **Removed by:** commit `3da190e`, restoring the original 94-byte config. `staging`, `production` and `pre-production` were checked and are clean.
- **Guard:** `scripts/check-integrity.mjs` (run by `npm run verify`, CI and the security workflow *before* anything is installed) fails on very long lines and known loader patterns, and is unit-tested against the real payload's signatures.

### Required follow-up (human)

1. Treat any machine that ran `dev`/`build`/`test` since 2026-02-08 as potentially exposed. Scan and, if in doubt, reimage.
2. **Rotate** every secret in local `.env` and CI: Supabase service-role + anon keys, Stripe secret + webhook secret, Anthropic key, Vercel/Supabase tokens, GitHub tokens, SSH keys.
3. Review GitHub account security: sessions, authorized OAuth apps, PATs, deploy keys, 2FA, recent audit log.
4. Force-push is blocked on `master`; consider rewriting history only after rotating secrets, and coordinate with collaborators.

## Other fixes made during the production pass

- `supabaseAdminClient` read the **service-role key from `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`**. Any `NEXT_PUBLIC_` variable is inlined into browser bundles. It now reads `SUPABASE_SERVICE_ROLE_KEY` (server-only). **Rename the variable in your environments, and rotate the key**, since it may have been exposed to clients.
- Removed unauthenticated `/api/debug/*` and `/api/auth/diagnostics` endpoints (user enumeration, unsanitised query construction, credential-adjacent logging).
- Added security headers (HSTS, nosniff, frame, referrer, permissions) and removed `X-Powered-By`.
