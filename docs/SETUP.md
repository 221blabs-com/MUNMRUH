# Setup guide: every environment variable, and where each value comes from

Add these in **Vercel → your project → Settings → Environment Variables**. Tick **Production** and **Preview** for each one unless a row says otherwise. Redeploy after any change, because `NEXT_PUBLIC_*` values are baked in at build time.

Never commit a filled-in `.env` file. Never put a secret in a `NEXT_PUBLIC_*` variable, because those are sent to the browser.

## 1. Site

| Variable | Value | Where it comes from |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://munmruh.221blabs.com` (no trailing slash) | The production domain. Vercel shows it under **Settings → Domains**: either your custom domain or `<project>.vercel.app`. Pass links, QR codes and email images all use it. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `mrumunclub@gmail.com` | The inbox that is shown on the site. |

## 2. Pricing and registration

| Variable | Value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_DELEGATE_FEE` | `149` | The price charged now, per delegate. Change it to `200` when early bird ends, then redeploy. |
| `NEXT_PUBLIC_REGULAR_FEE` | `200` | Shown struck through while the delegate fee is lower. |
| `NEXT_PUBLIC_PLATFORM_FEE` | `6` | Added per delegate. |
| `MAX_DELEGATES` | `250` | The number of seats in the House. |
| `REGISTRATION_OPEN` | `true` | Set it to `false` to close the form. |

## 3. Supabase (database)

1. Go to <https://supabase.com/dashboard> → **New project**. The **Mumbai (ap-south-1)** region is closest.
2. Create the tables. If the project is connected through Vercel's Supabase integration, nothing to do: every Vercel build runs `scripts/migrate.mjs`, which applies `supabase/schema.sql` using `POSTGRES_URL_NON_POOLING`. Otherwise open **SQL Editor → New query**, paste all of `supabase/schema.sql` and click **Run** (or run `npm run db:migrate` with `DATABASE_URL` set).
3. Open **Project Settings → API** (or **Data API**).

| Variable | Where to copy it from |
| --- | --- |
| `SUPABASE_URL` | **Project URL**, for example `https://abcd1234.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | **API keys → `service_role`** (on newer dashboards, a **secret** key). Keep it server-only, because it bypasses row-level security. |

## 4. Razorpay (payments)

1. Go to <https://dashboard.razorpay.com>. Use **Test mode** (the toggle at the top) until launch.
2. Open **Account & Settings → API Keys → Generate key**.

| Variable | Where it comes from |
| --- | --- |
| `RAZORPAY_KEY_ID` | The key ID: `rzp_test_…` in test mode, `rzp_live_…` in live mode |
| `RAZORPAY_KEY_SECRET` | The key secret, shown once when you generate the key |
| `RAZORPAY_WEBHOOK_SECRET` | A secret you choose when adding the webhook (steps below) |

Set up the webhook:

1. Open **Account & Settings → Webhooks → Add new webhook**.
2. Set **Webhook URL** to `https://munmruh.221blabs.com/api/razorpay/webhook`.
3. Set **Secret** to any long random string, and put the same string in `RAZORPAY_WEBHOOK_SECRET`.
4. Under **Active events**, choose `payment.authorized`, `payment.captured` and `payment.failed`.

Live mode needs KYC to be approved. When it is, generate live keys and a live webhook, and replace all three values.

Test payments:

- **Card:** `4111 1111 1111 1111`, any future expiry date, any CVV, OTP `1234`.
- **UPI:** `success@razorpay` to succeed, `failure@razorpay` to fail.

## 5. QR passes and admin

| Variable | Value |
| --- | --- |
| `TICKET_SIGNING_SECRET` | Generate it with `openssl rand -hex 32`. **Never change it after the first sale**, or every issued pass stops validating. |
| `ADMIN_USERNAME` | A username of your choice, for `/admin` |
| `ADMIN_PASSWORD` | A strong password of your choice |
| `ADMIN_SESSION_SECRET` | Generate it with `openssl rand -hex 32` |

## 6. Email

These use the same variable names as the other Festora events, so you can copy their values across in Vercel.

| Variable | Value | Where it comes from |
| --- | --- | --- |
| `RESEND_API_KEY` | `re_…` | <https://resend.com/api-keys> → **Create API key** with **Sending access** |
| `MAIL_FROM` | `Festora · Youth Policy Conclave <festora@221blabs.com>` | It must be on a domain that Resend marks **Verified** (see below). |
| `SUPPORT_EMAIL` | `mrumunclub@gmail.com` | Replies to every mail go here. |
| `ADMIN_NOTIFY_EMAIL` | `mrumunclub@gmail.com` | Optional. Gets a copy of every paid registration. Separate several inboxes with commas. |

**Check the sending domain in Resend.** `221blabs.com` must show **Verified** in the Resend account that the API key belongs to. It does in the Festora account, and a test mail from `festora@221blabs.com` was delivered. If you ever switch to a key from another account, verify the domain there:

1. Open <https://resend.com/domains> → `221blabs.com`.
2. Copy each DNS record it lists (MX and TXT for `send`, TXT for `resend._domainkey`, and the optional DMARC record) into the DNS of whoever hosts `221blabs.com`. That might be GoDaddy, Cloudflare, Hostinger or another provider.
3. Click **Verify**. DNS can take from a few minutes to a few hours to update. When the status reads **Verified**, mail can be sent.

**SMTP fallback (optional).** It is used automatically if Resend is not set up or a send fails.

| Variable | Value |
| --- | --- |
| `SMTP_HOST` | `smtp-relay.brevo.com` (Brevo), or `smtp.gmail.com` |
| `SMTP_PORT` | `587` for Brevo, `465` for Gmail |
| `SMTP_USER` | The Brevo SMTP login, or the Gmail address |
| `SMTP_PASS` | The Brevo SMTP key (**Brevo → SMTP & API → SMTP**), or a Gmail **App password** (<https://myaccount.google.com/apppasswords>, which needs 2-step verification turned on) |
| `SMTP_FROM` | For example `Festora · Youth Policy Conclave <mrumunclub@gmail.com>`. With Gmail it must be the Gmail address itself. |

## 7. Deploy

1. Vercel → **Add New → Project** → import `221blabs-com/MUNMRUH`. Keep the framework preset as Next.js and leave the build settings at their defaults.
2. Paste every variable above into the project, then click **Deploy**.
3. Once it is live, set `NEXT_PUBLIC_SITE_URL` to the real domain and redeploy. Point the Razorpay webhook at that domain.
4. Test end to end: register a delegation of 2, pay with a test card, and check that both delegates receive their QR pass mail. Open `/admin` and confirm the registration shows as paid. Scan the QR from a phone.
