import { requireAdmin } from '@/lib/server/admin-guard';
import { listRegistrations } from '@/lib/server/registrations';
import { handleError } from '@/lib/server/http';
import { partyById } from '@/content/event';

export const runtime = 'nodejs';

const cell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s; // neutralise spreadsheet formula injection
  return `"${safe.replace(/"/g, '""')}"`;
};

/** One row per delegate — ready for the registration desk, bench allocation and certificates. */
export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const status = new URL(req.url).searchParams.get('status') || 'paid';
    const regs = (await listRegistrations()).filter((r) => status === 'all' || r.status === status);
    const header = ['Registration ID', 'Status', 'Delegation', 'Party', 'Role', 'Name', 'Roll No', 'School', 'Department', 'Mobile', 'Email', 'Pass ID', 'Checked in', 'Delegation total (INR)', 'Payment ID', 'Paid at', 'Created at'];
    const rows = regs.flatMap((r) =>
      r.members.map((m, i) => [r.id, r.status, r.teamName, partyById(r.party)?.abbr ?? r.party, i === 0 ? 'Leader' : 'Delegate', m.name, m.rollNo, m.school, m.department, m.phone, m.email, m.ticketId, m.checkedInAt ?? '', r.amount.total, r.razorpayPaymentId ?? '', r.paidAt ?? '', r.createdAt]),
    );
    const csv = [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
    return new Response('\uFEFF' + csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="youth-policy-conclave-2026-${status}-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    return handleError(e, 'admin/export');
  }
}
