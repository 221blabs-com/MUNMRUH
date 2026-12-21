# Festora · Youth Policy Conclave 2026

The registration and ticketing site for the **MRU MUN Club's Youth Policy Conclave**, a mega youth parliament simulation run as a Lok Sabha sitting. It takes place on Thursday, 24 December 2026, 09:00 AM – 04:00 PM, at the Auditorium, 7th Block, Malla Reddy University. There are 250 delegate seats.

Presented on **Festora** (221B Labs): Festora's mark, green intro animation, emails, passes and the admin "Festora Console" carry the brand throughout. The stack is Next.js 16 (App Router), Tailwind v4, three.js, Supabase, Razorpay, and Resend or SMTP for email.

## What's in it

| Area | Route | Notes |
| --- | --- | --- |
| Landing | `/` | 3D Lok Sabha chamber hero with the early bird pass offer (price, saving and inclusions; it switches to the regular pass automatically when early bird ends). Press **Call a division** and the delegates stand in a wave), chapter cards, delegate pass |
| The Conclave | `/conclave` | Numbers, official poster (pointer tilt), details, people, SDG agenda |
| Order of Business | `/agenda` | Scroll-linked timeline of the day with a live countdown |
| The House | `/house` | Interactive 3D house map (drag to orbit, hover a seat), party roster linking to `/register?party=…`, benches |
| Points of Information | `/faq` | Animated accordion with FAQPage structured data |
| Register | `/register` | A live 3D bench fills a seat (in the party's colour) for each delegate you add; `?party=` preselects a party. Individuals or delegations of up to **5**, same price per delegate. For each delegate: name, roll no, school, department, mobile, email. One party for the whole delegation. Payment through Razorpay Checkout |
| Result pages | `/register/success`, `/register/failed` | On success the delegation's 3D bench stands and cheers under tricolour confetti. The success page refreshes itself until the webhook or the verify step confirms payment |
| Passes | `/ticket/[id]?t=…` | HMAC-signed QR pass for each delegate. `/ticket/find` emails a delegate's passes to them again |
| Admin | `/admin` (also `/admin.html`) | Stats, party strength, school split, search and filters, camera QR check-in desk, resending passes, CSV export |

Each delegate gets their own QR pass by email. The delegation leader also gets the receipt and roster, and `ADMIN_NOTIFY_EMAIL` gets a copy.

## Navigation and motion

It is a multi-page app: each section is its own route. Moving between pages is a J/L cut, borrowed from film editing: the old page dims and drifts away while a thin brass bar for the next page leads in, then a clean cut and the new page rises in (under half a second). The old page stays up until the new one is ready, so there is no per-page loader. The Festora intro plays only once per browser session, on the first visit. Every component animates in on scroll, and `prefers-reduced-motion` is honoured everywhere: transforms, smooth scroll, the intro, the page cut and the 3D scenes all go still.

## Setup

The step-by-step guide to every environment variable, and where each value comes from, is in [`docs/SETUP.md`](docs/SETUP.md).

```bash
npm install
cp .env.example .env.local   # then fill it in — every variable lives in this one file
npm run dev
```

1. **Supabase**: create a project (or connect one through Vercel's Supabase integration, in which case each build applies `supabase/schema.sql` automatically; otherwise run it in the SQL editor). Copy the project URL and the **service role** key into `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. RLS is on and has no policies, so only the server, using the service role, can read or write.
2. **Razorpay**: put the key ID and secret in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Add a webhook pointing to `https://<your-domain>/api/razorpay/webhook` with the events `payment.authorized`, `payment.captured` and `payment.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. **Mail**: set `RESEND_API_KEY` and a verified `MAIL_FROM`. If you don't use Resend, fill in the `SMTP_*` variables instead (Brevo or Gmail app password).
4. **Secrets**: generate `TICKET_SIGNING_SECRET` and `ADMIN_SESSION_SECRET` with `openssl rand -hex 32`, and set `ADMIN_USERNAME` and `ADMIN_PASSWORD`.
5. **Pricing and capacity**: `NEXT_PUBLIC_DELEGATE_FEE` (₹149 early bird; set to 200 when early bird ends), `NEXT_PUBLIC_REGULAR_FEE` (₹200, shown struck through while early bird runs), `NEXT_PUBLIC_PLATFORM_FEE` and `MAX_DELEGATES`. Setting `REGISTRATION_OPEN=false` closes the form.

## Deploy (Vercel)

Import the repo and paste the same variables into the project's environment settings. Set `NEXT_PUBLIC_SITE_URL` to the production URL, because pass links and emails use it. Then point the Razorpay webhook at the production domain.

## Content

Event copy, the agenda, SDGs, parties and schools are all in `src/content/event.ts`. The party list follows the MUN reference sheet in `public/docs/ypc-party-reference-sheet.pdf`.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint`
