import { paidRegistrationsForEmail } from '@/lib/server/registrations';
import { sendPaidEmails } from '@/lib/server/mail';
import { handleError, json, rateLimited } from '@/lib/server/http';

export const runtime = 'nodejs';

/**
 * "Lost my pass": re-sends passes to the registered inbox only. The response is the
 * same whether or not the email is registered, so it can't be used to probe who signed up.
 */
export async function POST(req: Request) {
  if (rateLimited(req, 'find', 5, 15 * 60_000)) return json({ error: 'Too many requests. Try again later.' }, 429);
  try {
    const b = (await req.json().catch(() => ({}))) as { email?: string };
    const email = String(b.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Enter a valid email.' }, 400);
    const regs = await paidRegistrationsForEmail(email);
    for (const r of regs) await sendPaidEmails(r).catch((e) => console.error('[ticket/find]', e));
    return json({ ok: true });
  } catch (e) {
    return handleError(e, 'ticket/find');
  }
}
