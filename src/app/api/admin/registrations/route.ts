import { requireAdmin } from '@/lib/server/admin-guard';
import { deleteRegistration, listRegistrations } from '@/lib/server/registrations';
import { handleError, json } from '@/lib/server/http';
import { EVENT, PARTIES } from '@/content/event';

export const runtime = 'nodejs';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const regs = await listRegistrations();
    const paid = regs.filter((r) => r.status === 'paid');
    const delegates = paid.reduce((n, r) => n + r.teamSize, 0);
    const checkedIn = paid.reduce((n, r) => n + r.members.filter((m) => m.checkedInAt).length, 0);
    const byParty = Object.fromEntries(PARTIES.map((p) => [p.id, paid.filter((r) => r.party === p.id).reduce((n, r) => n + r.teamSize, 0)]));
    const bySchool: Record<string, number> = {};
    paid.forEach((r) => r.members.forEach((m) => (bySchool[m.school] = (bySchool[m.school] ?? 0) + 1)));
    return json({
      stats: {
        delegations: paid.length,
        delegates,
        capacity: EVENT.capacity,
        checkedIn,
        revenue: paid.reduce((n, r) => n + r.amount.total, 0),
        ticketRevenue: paid.reduce((n, r) => n + r.amount.tickets, 0),
        platformFees: paid.reduce((n, r) => n + r.amount.fees, 0),
        pending: regs.filter((r) => r.status === 'created').length,
        failed: regs.filter((r) => r.status === 'failed').length,
        emailIssues: paid.filter((r) => r.emailError).length,
        byParty,
        bySchool,
      },
      registrations: regs,
    });
  } catch (e) {
    return handleError(e, 'admin/registrations');
  }
}

/** Deletes one registration and its delegates. Refunds are handled separately in Razorpay. */
export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const id = new URL(req.url).searchParams.get('id')?.trim();
    if (!id) return json({ error: 'Missing registration id.' }, 400);
    const deleted = await deleteRegistration(id);
    return deleted ? json({ ok: true, id }) : json({ error: 'Registration not found.' }, 404);
  } catch (e) {
    return handleError(e, 'admin/registrations:delete');
  }
}
