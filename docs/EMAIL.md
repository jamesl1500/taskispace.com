# Email

Kanbanflo sends two kinds of email, both branded to match the site (paper background, ink borders, coral buttons).

| Kind | Sent by | Examples |
| --- | --- | --- |
| **App email** | The app, through [Resend](https://resend.com) (`lib/email`) | Workspace invitation, welcome, nudge, Pro welcome, payment failed |
| **Auth email** | Supabase Auth, through Resend's SMTP relay | Confirm signup, reset password, magic link, invite, change email, reauthentication |

## 1. Resend

1. Create a Resend account and **add the domain `kanbanflo.com`** (Domains). Add the SPF, DKIM and return-path DNS records Resend shows, and wait for "Verified".
2. Create an API key (sending access is enough).
3. Set, locally in `.env` and in your host's environment:
   - `RESEND_API_KEY`
   - `EMAIL_FROM` — `Kanbanflo <notifications@kanbanflo.com>` (must be on the verified domain)
   - optional `EMAIL_REPLY_TO` (defaults to `NEXT_PUBLIC_CONTACT_EMAIL`)

Without `RESEND_API_KEY` the app keeps working: sends are skipped and a warning is logged.

## 2. Supabase auth emails

Supabase needs to be told to send through Resend and to use the branded templates.

1. **Dashboard → Authentication → SMTP Settings → Enable custom SMTP**
   - Host `smtp.resend.com`, port `465`, username `resend`, password = your Resend API key
   - Sender: `notifications@kanbanflo.com`, name `Kanbanflo`
2. **Dashboard → Authentication → Email Templates**: for each template paste the HTML from `supabase/templates/` and set the subject from `supabase/config.toml`:

   | Template | File | Subject |
   | --- | --- | --- |
   | Confirm signup | `confirmation.html` | Confirm your Kanbanflo account |
   | Reset password | `recovery.html` | Reset your Kanbanflo password |
   | Magic link | `magic_link.html` | Your Kanbanflo sign-in link |
   | Invite user | `invite.html` | You've been invited to Kanbanflo |
   | Change email | `email_change.html` | Confirm your new Kanbanflo email |
   | Reauthentication | `reauthentication.html` | Your Kanbanflo verification code |

   Using the Supabase CLI instead: `supabase config push` applies the same files from `config.toml` (set `enabled = true` under `[auth.email.smtp]` first, and export `RESEND_API_KEY`).
3. Under **Authentication → URL Configuration** set Site URL to `https://www.kanbanflo.com` and add `https://www.kanbanflo.com/**` to the redirect allow-list.

## 3. Editing templates

Templates are React components in `lib/email/templates`. After changing one:

```bash
npm run email:build
```

This regenerates `supabase/templates/*.html` (commit these) and writes browsable previews to `.email-preview/` (git-ignored; open the `.html` files). The auth templates keep Supabase's Go template tokens (`{{ .ConfirmationURL }}`, `{{ .Token }}`, …) intact; the tests check this.

The logo in emails is a PNG at `public/email/logo.png`, served from `https://www.kanbanflo.com/email/logo.png`, so it appears once the site is deployed.

## 4. How sending works

- `lib/email/send.ts` renders HTML and plain text and calls Resend. It never throws, so an email problem can't break an invitation or a payment webhook.
- `lib/email/notify.tsx` has one function per email and applies the rules: nudges respect the recipient's `email_notifications` preference; billing notices always send.
- Stripe-driven emails use an idempotency key derived from the checkout session or invoice id, so a replayed webhook doesn't send twice.

## 5. Testing

- Unit tests: `npm test` (`test/unit/email`) render every template and exercise sending with a mocked Resend.
- Real send: set `RESEND_API_KEY` and `EMAIL_FROM`, invite an address you own to a workspace, and check Resend's Emails log.
