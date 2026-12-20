import { requireAdmin } from '@/lib/server/admin-guard';
import { getByTicketId, setCheckIn } from '@/lib/server/registrations';
import { handleError, json } from '@/lib/server/http';
import { TICKET_RE } from '@/lib/config';
import { partyById } from '@/content/event';

export const runtime = 'nodejs';

/** Accepts a ticket ID ("YPC26-XXXXXX") or a full pass URL scanned from the QR. */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const b = (await req.json().catch(() => ({}))) as { code?: string; checkedIn?: boolean };
    const match = String(b.code || '').toUpperCase().match(TICKET_RE);
    if (!match) return json({ error: 'Enter a pass ID like YPC26-AB23CD or scan its QR.' }, 400);
    const ticketId = match[0];
    const reg = await getByTicketId(ticketId);
    if (!reg) return json({ error: 'Pass not found.' }, 404);
    if (reg.status !== 'paid') return json({ error: `Registration is ${reg.status} — pass not valid.` }, 409);
    const member = reg.members.find((m) => m.ticketId === ticketId)!;
    const party = partyById(reg.party)?.abbr ?? reg.party;
    if (b.checkedIn !== false && member.checkedInAt) return json({ ok: true, already: true, member, team: reg.teamName, party });
    const updated = await setCheckIn(ticketId, b.checkedIn !== false);
    return json({ ok: true, member: updated?.members.find((m) => m.ticketId === ticketId), team: reg.teamName, party });
  } catch (e) {
    return handleError(e, 'admin/checkin');
  }
}
