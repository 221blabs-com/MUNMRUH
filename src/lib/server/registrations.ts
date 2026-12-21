import { supabase, T } from './supabase';
import { newRegistrationId, newTicketId } from './tickets';
import { quote } from '@/lib/pricing';

export type Delegate = {
  ticketId: string;
  position: number;
  name: string;
  rollNo: string;
  school: string;
  department: string;
  phone: string;
  email: string;
  checkedInAt: string | null;
};

export type RegStatus = 'created' | 'paid' | 'failed';

export type Registration = {
  id: string;
  status: RegStatus;
  teamName: string;
  party: string;
  teamSize: number;
  leaderEmail: string;
  members: Delegate[];
  amount: { tickets: number; fees: number; total: number; currency: 'INR' };
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paymentMethod: string | null;
  failureReason: string | null;
  emailsSentAt: string | null;
  emailError: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
};

export type NewDelegate = Omit<Delegate, 'ticketId' | 'position' | 'checkedInAt'>;
export type NewRegistration = { teamName: string; party: string; members: NewDelegate[] };

/* ---------- row mapping ---------- */

type DelegateRow = {
  ticket_id: string;
  registration_id: string;
  position: number;
  name: string;
  roll_no: string;
  school: string;
  department: string;
  phone: string;
  email: string;
  checked_in_at: string | null;
};

type RegistrationRow = {
  id: string;
  status: RegStatus;
  team_name: string;
  party: string;
  team_size: number;
  leader_email: string;
  amount_tickets: number;
  amount_fees: number;
  amount_total: number;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  payment_method: string | null;
  failure_reason: string | null;
  emails_sent_at: string | null;
  email_error: string | null;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  delegates?: DelegateRow[];
};

const SELECT = '*, delegates:ypc_delegates(*)';

const toDelegate = (d: DelegateRow): Delegate => ({
  ticketId: d.ticket_id,
  position: d.position,
  name: d.name,
  rollNo: d.roll_no,
  school: d.school,
  department: d.department,
  phone: d.phone,
  email: d.email,
  checkedInAt: d.checked_in_at,
});

const toRegistration = (r: RegistrationRow): Registration => ({
  id: r.id,
  status: r.status,
  teamName: r.team_name,
  party: r.party,
  teamSize: r.team_size,
  leaderEmail: r.leader_email,
  members: (r.delegates ?? []).map(toDelegate).sort((a, b) => a.position - b.position),
  amount: { tickets: r.amount_tickets, fees: r.amount_fees, total: r.amount_total, currency: 'INR' },
  razorpayOrderId: r.razorpay_order_id,
  razorpayPaymentId: r.razorpay_payment_id,
  paymentMethod: r.payment_method,
  failureReason: r.failure_reason,
  emailsSentAt: r.emails_sent_at,
  emailError: r.email_error,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  paidAt: r.paid_at,
});

const now = () => new Date().toISOString();

function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`Supabase ${what}: ${res.error.message}`);
  return res.data;
}

/* ---------- reads ---------- */

export async function getRegistration(id: string) {
  const data = check(await supabase().from(T.registrations).select(SELECT).eq('id', id).maybeSingle(), 'getRegistration');
  return data ? toRegistration(data as RegistrationRow) : null;
}

export async function getByOrderId(orderId: string) {
  const data = check(await supabase().from(T.registrations).select(SELECT).eq('razorpay_order_id', orderId).maybeSingle(), 'getByOrderId');
  return data ? toRegistration(data as RegistrationRow) : null;
}

export async function getByTicketId(ticketId: string) {
  const d = check(await supabase().from(T.delegates).select('registration_id').eq('ticket_id', ticketId).maybeSingle(), 'getByTicketId');
  return d ? getRegistration((d as { registration_id: string }).registration_id) : null;
}

export async function listRegistrations(limit = 3000) {
  const data = check(await supabase().from(T.registrations).select(SELECT).order('created_at', { ascending: false }).limit(limit), 'listRegistrations');
  return (data as RegistrationRow[]).map(toRegistration);
}

/** Paid registrations whose delegates match an email or roll number — prevents double registration. */
export async function findPaidDuplicates(emails: string[], rollNos: string[]) {
  const sel = 'email, roll_no, reg:ypc_registrations!inner(status)';
  const [byEmail, byRoll] = await Promise.all([
    supabase().from(T.delegates).select(sel).eq('reg.status', 'paid').in('email', emails),
    supabase().from(T.delegates).select(sel).eq('reg.status', 'paid').in('roll_no', rollNos),
  ]);
  const a = check(byEmail, 'dupes(email)') as unknown as { email: string; roll_no: string }[];
  const b = check(byRoll, 'dupes(roll)') as unknown as { email: string; roll_no: string }[];
  const taken = new Set<string>();
  a.forEach((d) => emails.includes(d.email) && taken.add(d.email));
  b.forEach((d) => rollNos.includes(d.roll_no) && taken.add(d.roll_no));
  return [...taken];
}

/** Paid delegates, plus seats held by checkouts opened in the last `holdMinutes`. */
export async function seatsTaken(holdMinutes = 20) {
  const since = new Date(Date.now() - holdMinutes * 60_000).toISOString();
  const data = check(
    await supabase().from(T.registrations).select('team_size, status, created_at').or(`status.eq.paid,and(status.eq.created,created_at.gte."${since}")`),
    'seatsTaken',
  ) as { team_size: number; status: RegStatus }[];
  return {
    paid: data.filter((r) => r.status === 'paid').reduce((n, r) => n + r.team_size, 0),
    held: data.filter((r) => r.status === 'created').reduce((n, r) => n + r.team_size, 0),
  };
}

/** Seats filled per party, from paid registrations only — feeds the public House map. */
export async function seatsByParty() {
  const data = check(await supabase().from(T.registrations).select('party, team_size').eq('status', 'paid'), 'seatsByParty') as { party: string; team_size: number }[];
  const out: Record<string, number> = {};
  data.forEach((r) => (out[r.party] = (out[r.party] ?? 0) + r.team_size));
  return out;
}

/* ---------- writes ---------- */

export async function createPending(input: NewRegistration): Promise<Registration> {
  const id = newRegistrationId();
  const q = quote(input.members.length);
  const ts = now();
  check(
    await supabase().from(T.registrations).insert({
      id,
      status: 'created',
      team_name: input.teamName,
      party: input.party,
      team_size: input.members.length,
      leader_email: input.members[0].email,
      amount_tickets: q.tickets,
      amount_fees: q.fees,
      amount_total: q.total,
      created_at: ts,
      updated_at: ts,
    }),
    'createPending',
  );
  const rows: DelegateRow[] = input.members.map((m, i) => ({
    ticket_id: newTicketId(),
    registration_id: id,
    position: i,
    name: m.name,
    roll_no: m.rollNo,
    school: m.school,
    department: m.department,
    phone: m.phone,
    email: m.email,
    checked_in_at: null,
  }));
  const ins = await supabase().from(T.delegates).insert(rows);
  if (ins.error) {
    await supabase().from(T.registrations).delete().eq('id', id);
    throw new Error(`Supabase createPending(delegates): ${ins.error.message}`);
  }
  return (await getRegistration(id))!;
}

export async function attachOrder(id: string, orderId: string) {
  check(await supabase().from(T.registrations).update({ razorpay_order_id: orderId, updated_at: now() }).eq('id', id), 'attachOrder');
}

/**
 * created|failed → paid, as one conditional UPDATE. Only the caller whose update
 * actually matched a row gets `transitioned: true`, so emails go out exactly once
 * even when the browser callback and the Razorpay webhook race each other.
 */
export async function markPaid(id: string, payment: { paymentId: string; method?: string | null }) {
  const ts = now();
  const rows = check(
    await supabase()
      .from(T.registrations)
      .update({ status: 'paid', razorpay_payment_id: payment.paymentId, payment_method: payment.method ?? null, failure_reason: null, paid_at: ts, updated_at: ts })
      .eq('id', id)
      .neq('status', 'paid')
      .select('id'),
    'markPaid',
  ) as { id: string }[];
  const reg = await getRegistration(id);
  if (!reg) throw new Error('Registration not found');
  return { reg, transitioned: rows.length === 1 };
}

/** Never downgrades a paid registration. */
export async function markFailed(id: string, reason: string) {
  const rows = check(
    await supabase()
      .from(T.registrations)
      .update({ status: 'failed', failure_reason: reason.slice(0, 300), updated_at: now() })
      .eq('id', id)
      .eq('status', 'created')
      .select('id'),
    'markFailed',
  ) as { id: string }[];
  return { reg: await getRegistration(id), transitioned: rows.length === 1 };
}

export async function recordEmails(id: string, error: string | null) {
  check(await supabase().from(T.registrations).update({ emails_sent_at: error ? null : now(), email_error: error, updated_at: now() }).eq('id', id), 'recordEmails');
}

export async function setCheckIn(ticketId: string, checkedIn: boolean) {
  check(await supabase().from(T.delegates).update({ checked_in_at: checkedIn ? now() : null }).eq('ticket_id', ticketId), 'setCheckIn');
  return getByTicketId(ticketId);
}

/** Paid registrations that include this email — for the "find my pass" resend. */
export async function paidRegistrationsForEmail(email: string) {
  const data = check(
    await supabase().from(T.delegates).select('registration_id, reg:ypc_registrations!inner(status)').eq('reg.status', 'paid').eq('email', email),
    'paidRegistrationsForEmail',
  ) as unknown as { registration_id: string }[];
  const ids = [...new Set(data.map((d) => d.registration_id))];
  return (await Promise.all(ids.map(getRegistration))).filter((r): r is Registration => !!r);
}

/** Removes a registration and, through the foreign key's cascade, its delegates. */
export async function deleteRegistration(id: string) {
  const rows = check(await supabase().from(T.registrations).delete().eq('id', id).select('id'), 'deleteRegistration') as { id: string }[];
  return rows.length === 1;
}
