'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConclaveLockup } from '@/components/ui/Logos';
import { FestoraMark } from '@/components/brand/Festora';
import { QrScanner } from '@/components/admin/QrScanner';
import { PARTIES, partyById } from '@/content/event';
import { formatINR } from '@/lib/format';

type Member = { ticketId: string; position: number; name: string; rollNo: string; school: string; department: string; phone: string; email: string; checkedInAt: string | null };
type Reg = {
  id: string;
  status: 'created' | 'paid' | 'failed';
  teamName: string;
  party: string;
  members: Member[];
  teamSize: number;
  amount: { tickets: number; fees: number; total: number };
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paymentMethod: string | null;
  failureReason: string | null;
  emailsSentAt: string | null;
  emailError: string | null;
  createdAt: string;
  paidAt: string | null;
};
type Stats = {
  delegations: number;
  delegates: number;
  capacity: number;
  checkedIn: number;
  revenue: number;
  ticketRevenue: number;
  platformFees: number;
  pending: number;
  failed: number;
  emailIssues: number;
  byParty: Record<string, number>;
  bySchool: Record<string, number>;
};

const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) : '—');
const STATUS: Record<Reg['status'], string> = { paid: 'bg-jade/30 text-ivory', created: 'bg-brass/25 text-ivory', failed: 'bg-saffron/30 text-ivory' };
const STATUS_LABEL: Record<Reg['status'], string> = { paid: 'Paid', created: 'Pending', failed: 'Failed' };

export function AdminDashboard({ username }: { username: string }) {
  const router = useRouter();
  const [data, setData] = useState<{ stats: Stats; registrations: Reg[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | Reg['status']>('paid');
  const [partyFilter, setPartyFilter] = useState<string>('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/registrations', { cache: 'no-store' });
    setLoading(false);
    if (res.status === 401) return router.refresh();
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setError(d.error || 'Could not load registrations.');
    setError(null);
    setData(d);
  }, [router]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  const flash = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3800);
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.registrations ?? []).filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (partyFilter && r.party !== partyFilter) return false;
      if (!q) return true;
      return [r.id, r.teamName, r.party, r.razorpayPaymentId ?? '', ...r.members.flatMap((m) => [m.name, m.email, m.phone, m.ticketId, m.rollNo, m.department, m.school])].some((v) => v.toLowerCase().includes(q));
    });
  }, [data, filter, partyFilter, query]);

  async function post(url: string, body: unknown) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  }

  async function checkIn(ticket: string, checkedIn = true) {
    const { ok, data: d } = await post('/api/admin/checkin', { code: ticket, checkedIn });
    if (!ok) return flash(d.error || 'Check-in failed', false);
    flash(d.already ? `${d.member.name} was already checked in` : checkedIn ? `✓ ${d.member.name} · ${d.team} · ${d.party}` : `Undid check-in for ${d.member.name}`, !d.already);
    load();
  }

  async function resend(id: string) {
    const { ok, data: d } = await post('/api/admin/resend', { id });
    flash(ok ? 'Passes re-sent' : d.error || 'Resend failed', ok);
    load();
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  }

  const s = data?.stats;
  const tiles: [string, string][] = s
    ? [
        ['Seats filled', `${s.delegates} / ${s.capacity}`],
        ['Delegations', String(s.delegations)],
        ['Checked in', `${s.checkedIn} / ${s.delegates}`],
        ['Collected', formatINR(s.revenue)],
        ['Pass revenue', formatINR(s.ticketRevenue)],
        ['Platform fees', formatINR(s.platformFees)],
        ['Pending', String(s.pending)],
        ['Failed', String(s.failed)],
      ]
    : [];
  const schoolRows = s ? Object.entries(s.bySchool).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className="min-h-[100svh] pb-20">
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-chamber/90 backdrop-blur">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ConclaveLockup size={32} />
            <span className="label hidden items-center gap-2 text-muted lg:inline-flex">
              <FestoraMark height={14} /> Festora Console
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="label hidden text-muted md:inline">{username}</span>
            <button onClick={load} className="label text-muted hover:text-ivory">
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <button onClick={logout} className="label text-saffron">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="shell pt-10">
        {error ? <p className="mb-6 border-l-2 border-saffron pl-4 text-saffron">{error}</p> : null}
        {s?.emailIssues ? <p className="mb-6 border-l-2 border-saffron pl-4 text-saffron">{s.emailIssues} paid registration(s) had email problems — open them and use “Resend passes”.</p> : null}

        <div className="grid grid-cols-2 gap-px bg-[var(--rule)] md:grid-cols-4">
          {(tiles.length ? tiles : Array.from({ length: 8 }, () => ['…', '…'] as [string, string])).map(([k, v], i) => (
            <div key={i} className="bg-chamber p-5">
              <p className="label text-muted">{k}</p>
              <p className="mt-2 font-display text-3xl tabular">{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Party strength */}
          <div className="panel p-5">
            <p className="label text-brass">Strength in the House</p>
            <div className="mt-4 flex h-3 w-full overflow-hidden bg-bench">
              {s
                ? PARTIES.map((p) => (
                    <span key={p.id} title={`${p.abbr}: ${s.byParty[p.id] ?? 0}`} style={{ width: `${((s.byParty[p.id] ?? 0) / Math.max(1, s.capacity)) * 100}%`, background: p.color }} />
                  ))
                : null}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
              {PARTIES.map((p) => (
                <li key={p.id}>
                  <button onClick={() => setPartyFilter(partyFilter === p.id ? '' : p.id)} className={`flex w-full items-center gap-2 text-left text-[0.875rem] ${partyFilter && partyFilter !== p.id ? 'opacity-40' : ''}`}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                    <span className="flex-1">{p.abbr}</span>
                    <span className="font-mono tabular text-muted">{s?.byParty[p.id] ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {/* Schools */}
          <div className="panel p-5">
            <p className="label text-brass">Delegates by school</p>
            <ul className="mt-4 space-y-2 text-[0.875rem]">
              {schoolRows.length ? (
                schoolRows.map(([k, v]) => (
                  <li key={k} className="flex justify-between gap-4">
                    <span className="truncate text-ivory/85">{k}</span>
                    <span className="font-mono tabular text-muted">{v}</span>
                  </li>
                ))
              ) : (
                <li className="text-muted">No paid delegates yet.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Check-in desk */}
        <div className="panel panel-brass mt-6 p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim()) checkIn(code.trim()).then(() => setCode(''));
            }}
            className="flex flex-wrap items-end gap-4"
          >
            <label className="min-w-[16rem] flex-1">
              <span className="label text-brass">Registration desk · check-in</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Pass ID (YPC26-…) or scanned pass link" className="field mt-1 font-mono" />
            </label>
            <button type="button" onClick={() => setScanning((v) => !v)} className="label text-brass-soft hover:text-brass">
              {scanning ? 'Stop camera' : 'Scan with camera'}
            </button>
            <button className="btn-brass btn-brass--sm">Check in</button>
          </form>
          <QrScanner active={scanning} onDetect={(ticketId) => checkIn(ticketId)} />
        </div>

        {/* Filters */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1">
            {(['paid', 'created', 'failed', 'all'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`label px-3 py-2 ${filter === f ? 'bg-brass text-chamber' : 'text-muted hover:text-ivory'}`}>
                {f === 'created' ? 'Pending' : f === 'all' ? 'All' : STATUS_LABEL[f]}
              </button>
            ))}
            {partyFilter ? (
              <button onClick={() => setPartyFilter('')} className="label ml-2 px-3 py-2 text-saffron">
                {partyById(partyFilter)?.abbr} × clear
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, roll no, email, pass…" className="field w-72 text-[0.9375rem]" />
            <a href="/api/admin/export?status=paid" className="label link-line pb-1">
              Export paid CSV
            </a>
            <a href="/api/admin/export?status=all" className="label link-line pb-1 text-muted">
              Export all
            </a>
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto border-t border-[var(--rule-strong)]">
          <table className="w-full min-w-[56rem] text-left text-[0.9375rem]">
            <thead>
              <tr className="label text-muted">
                {['Delegation', 'Party', 'Leader', 'Size', 'Amount', 'Status', 'Created', ''].map((h) => (
                  <th key={h} className="py-3 pr-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <RegRow key={r.id} r={r} open={open === r.id} toggle={() => setOpen(open === r.id ? null : r.id)} onCheckIn={checkIn} onResend={resend} />
              ))}
              {data && rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted">
                    No registrations match.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <p className="label mt-4 text-muted">
          Showing {rows.length} of {data?.registrations.length ?? 0} registrations
        </p>
      </div>

      {toast ? (
        <div role="status" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 px-5 py-3 font-mono text-[0.8125rem] ${toast.ok ? 'bg-brass text-chamber' : 'bg-saffron text-chamber'}`}>
          {toast.msg}
        </div>
      ) : null}
    </div>
  );
}

function RegRow({ r, open, toggle, onCheckIn, onResend }: { r: Reg; open: boolean; toggle: () => void; onCheckIn: (t: string, v?: boolean) => void; onResend: (id: string) => void }) {
  const party = partyById(r.party);
  const leader = r.members[0];
  return (
    <>
      <tr className="cursor-pointer border-b border-[var(--rule)] hover:bg-bench" onClick={toggle}>
        <td className="py-4 pr-4">
          <span className="font-display text-lg">{r.teamName}</span>
          <span className="block font-mono text-[0.75rem] text-muted">{r.id}</span>
        </td>
        <td className="py-4 pr-4">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: party?.color }} />
            {party?.abbr ?? r.party}
          </span>
        </td>
        <td className="py-4 pr-4 text-muted">
          {leader?.name}
          <span className="block text-[0.8125rem]">{leader?.rollNo}</span>
        </td>
        <td className="py-4 pr-4 tabular">{r.teamSize}</td>
        <td className="py-4 pr-4 tabular">{formatINR(r.amount.total)}</td>
        <td className="py-4 pr-4">
          <span className={`label px-2 py-1 ${STATUS[r.status]}`}>{STATUS_LABEL[r.status]}</span>
          {r.emailError ? <span className="label ml-2 text-saffron">Email!</span> : null}
        </td>
        <td className="py-4 pr-4 text-muted">{fmtDate(r.createdAt)}</td>
        <td className="label py-4 text-right text-muted">
          <button aria-expanded={open} onClick={(e) => (e.stopPropagation(), toggle())}>
            {open ? 'Close' : 'Open'}
          </button>
        </td>
      </tr>
      {open ? (
        <tr className="border-b border-[var(--rule)] bg-bench/60">
          <td colSpan={8} className="p-5">
            <div className="grid gap-8 lg:grid-cols-[2.2fr_1fr]">
              <div className="overflow-x-auto">
                <table className="w-full text-[0.8125rem]">
                  <thead>
                    <tr className="label text-muted">
                      {['Name', 'Roll no', 'School', 'Dept', 'Mobile', 'Email', 'Pass', ''].map((h) => (
                        <th key={h} className="py-2 pr-3 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.members.map((m, i) => (
                      <tr key={m.ticketId} className="border-t border-[var(--rule)]">
                        <td className="py-2 pr-3">
                          {m.name} {i === 0 ? <span className="label text-brass">Lead</span> : null}
                        </td>
                        <td className="py-2 pr-3 font-mono">{m.rollNo}</td>
                        <td className="py-2 pr-3 text-muted">{m.school.split(' · ')[0]}</td>
                        <td className="py-2 pr-3 text-muted">{m.department}</td>
                        <td className="py-2 pr-3 text-muted">{m.phone}</td>
                        <td className="py-2 pr-3 text-muted">{m.email}</td>
                        <td className="py-2 pr-3 font-mono">{m.ticketId}</td>
                        <td className="py-2 text-right">
                          {r.status === 'paid' ? (
                            m.checkedInAt ? (
                              <button className="label text-muted hover:text-saffron" onClick={() => onCheckIn(m.ticketId, false)} title={fmtDate(m.checkedInAt)}>
                                ✓ In · undo
                              </button>
                            ) : (
                              <button className="label text-brass-soft hover:text-brass" onClick={() => onCheckIn(m.ticketId)}>
                                Check in
                              </button>
                            )
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <dl className="space-y-2 text-[0.8125rem]">
                {[
                  ['Passes', formatINR(r.amount.tickets)],
                  ['Platform fee', formatINR(r.amount.fees)],
                  ['Total', formatINR(r.amount.total)],
                  ['Order', r.razorpayOrderId ?? '—'],
                  ['Payment', r.razorpayPaymentId ?? '—'],
                  ['Method', r.paymentMethod ?? '—'],
                  ['Paid at', fmtDate(r.paidAt)],
                  ['Emails', r.emailsSentAt ? fmtDate(r.emailsSentAt) : r.emailError ? `Error: ${r.emailError}` : '—'],
                  ...(r.failureReason ? [['Failure', r.failureReason]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-muted">{k}</dt>
                    <dd className="break-all text-right font-mono">{v}</dd>
                  </div>
                ))}
                {r.status === 'paid' ? (
                  <button onClick={() => onResend(r.id)} className="btn-brass btn-brass--sm mt-4">
                    Resend passes
                  </button>
                ) : null}
              </dl>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
