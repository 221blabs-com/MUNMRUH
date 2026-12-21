import { validateRegistration } from '@/lib/server/validate';
import { attachOrder, createPending, findPaidDuplicates, markFailed, seatsTaken } from '@/lib/server/registrations';
import { createOrder } from '@/lib/server/razorpay';
import { env, optionalEnv } from '@/lib/server/env';
import { handleError, json, rateLimited } from '@/lib/server/http';
import { quote } from '@/lib/pricing';
import { EVENT, partyById } from '@/content/event';

export const runtime = 'nodejs';

const capacity = () => Number(optionalEnv('MAX_DELEGATES', String(EVENT.capacity))) || EVENT.capacity;
const registrationOpen = () => optionalEnv('REGISTRATION_OPEN', 'true').toLowerCase() !== 'false';

/** Step 1: validate the delegation, check capacity, price it server-side, open a Razorpay order. */
export async function POST(req: Request) {
  if (rateLimited(req, 'register', 12, 10 * 60_000)) return json({ error: 'Too many attempts. Please wait a few minutes.' }, 429);
  try {
    if (!registrationOpen()) return json({ error: 'Registration is closed.' }, 403);
    const v = validateRegistration(await req.json().catch(() => null));
    if (!v.ok) return json({ error: v.error }, 400);

    const keyId = env('RAZORPAY_KEY_ID');
    const dupes = await findPaidDuplicates(
      v.data.members.map((m) => m.email),
      v.data.members.map((m) => m.rollNo),
    );
    if (dupes.length) return json({ error: `Already registered with a paid pass: ${dupes.join(', ')}` }, 409);

    const { paid, held } = await seatsTaken();
    const left = capacity() - paid - held;
    if (left < v.data.members.length) {
      return json({ error: left <= 0 ? 'The House is full — all seats are taken.' : `Only ${left} seat${left === 1 ? '' : 's'} left. Reduce your delegation size.` }, 409);
    }

    const reg = await createPending(v.data);
    const q = quote(reg.teamSize);
    const order = await createOrder({
      amountPaise: q.totalPaise,
      receipt: reg.id,
      notes: { registrationId: reg.id, team: reg.teamName.slice(0, 200), party: partyById(reg.party)?.abbr ?? reg.party, size: String(reg.teamSize) },
    }).catch(async (e) => {
      // No order means no payment can follow: release the held seats at once.
      await markFailed(reg.id, 'Payment gateway unavailable').catch(() => {});
      throw e;
    });
    await attachOrder(reg.id, order.id);

    const leader = reg.members[0];
    return json({
      registrationId: reg.id,
      order: { id: order.id, amount: order.amount, currency: order.currency },
      keyId,
      prefill: { name: leader.name, email: leader.email, contact: leader.phone },
      description: `${EVENT.fullName} · ${reg.teamSize} delegate pass${reg.teamSize > 1 ? 'es' : ''}`,
    });
  } catch (e) {
    return handleError(e, 'register');
  }
}
