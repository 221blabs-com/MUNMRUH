# Youth Policy Conclave 2026

The registration and ticketing site for the **MRU MUN Club's Youth Policy Conclave**, a mega youth parliament simulation run as a Lok Sabha sitting. It takes place on Tuesday, 22 December 2026, 09:00 AM – 04:00 PM, at the Auditorium, 7th Block, Malla Reddy University. There are 250 delegate seats.

Built by Festora / 221B Labs. The stack is Next.js 16 (App Router), Tailwind v4, three.js, Supabase, Razorpay, and Resend or SMTP for email.

## What's in it

| Area | Route | Notes |
| --- | --- | --- |
| Landing | `/` | 3D Lok Sabha chamber hero with youth delegates rising for Question Hour, order of business, SDG agenda, and a live 3D house map coloured by party |
| Register | `/register` | Delegation of **2–5**. For each delegate: name, roll no, school, department, mobile, email. One party for the whole delegation. Payment through Razorpay Checkout |
| Result pages | `/register/success`, `/register/failed` | The success page refreshes itself until the webhook or the verify step confirms payment |
| Passes | `/ticket/[id]?t=…` | HMAC-signed QR pass for each delegate. `/ticket/find` emails a delegate's passes to them again |
| Admin | `/admin` (also `/admin.html`) | Stats, party strength, school split, search and filters, camera QR check-in desk, resending passes, CSV export |

Each delegate gets their own QR pass by email. The delegation leader also gets the receipt and roster, and `ADMIN_NOTIFY_EMAIL` gets a copy.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill it in — every variable lives in this one file
npm run dev
```

1. **Supabase**: create a project, open the SQL editor, and run `supabase/schema.sql`. Copy the project URL and the **service role** key into `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. RLS is on and has no policies, so only the server, using the service role, can read or write.
2. **Razorpay**: put the key ID and secret in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Add a webhook pointing to `https://<your-domain>/api/razorpay/webhook` with the events `payment.captured` and `payment.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. **Mail**: set `RESEND_API_KEY` and a verified `MAIL_FROM`. If you don't use Resend, fill in the `SMTP_*` variables instead (Brevo or Gmail app password).
4. **Secrets**: generate `TICKET_SIGNING_SECRET` and `ADMIN_SESSION_SECRET` with `openssl rand -hex 32`, and set `ADMIN_USERNAME` and `ADMIN_PASSWORD`.
5. **Pricing and capacity**: `NEXT_PUBLIC_DELEGATE_FEE` (₹149 early bird; set to 200 when early bird ends), `NEXT_PUBLIC_REGULAR_FEE` (₹200, shown struck through while early bird runs), `NEXT_PUBLIC_PLATFORM_FEE` and `MAX_DELEGATES`. Setting `REGISTRATION_OPEN=false` closes the form.

## Deploy (Vercel)

Import the repo and paste the same variables into the project's environment settings. Set `NEXT_PUBLIC_SITE_URL` to the production URL, because pass links and emails use it. Then point the Razorpay webhook at the production domain.

## Content

Event copy, the agenda, SDGs, parties and schools are all in `src/content/event.ts`. The party list follows the MUN reference sheet in `public/docs/ypc-party-reference-sheet.pdf`.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint`
