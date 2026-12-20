import type { Metadata } from 'next';
import Link from 'next/link';
import { getRegistration } from '@/lib/server/registrations';
import { ticketUrl } from '@/lib/server/tickets';
import { formatINR } from '@/lib/format';
import { EVENT, partyById } from '@/content/event';
import { PageShell } from '@/components/ui/PageShell';
import { Reveal } from '@/components/ui/Reveal';
import { LazyDelegationBench } from '@/components/three/LazyScenes';

export const metadata: Metadata = { title: 'Registration confirmed', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const reg = id ? await getRegistration(id).catch(() => null) : null;

  if (!reg) {
    return (
      <PageShell eyebrow="Registration" title="We couldn’t find that registration.">
        <p className="text-muted">If you paid, your passes are on their way by email. Otherwise, start again.</p>
        <Link href="/register" className="btn-brass mt-8">
          Register your delegation
        </Link>
      </PageShell>
    );
  }

  if (reg.status !== 'paid') {
    return (
      <PageShell eyebrow="Confirming payment" title="Hold on — confirming with the bank.">
        <meta httpEquiv="refresh" content="5" />
        <p className="max-w-[52ch] text-muted">
          This usually takes a few seconds and the page refreshes itself. Your registration ID is <span className="font-mono text-ivory">{reg.id}</span>.
        </p>
      </PageShell>
    );
  }

  const party = partyById(reg.party);
  return (
    <PageShell
      eyebrow="Payment successful"
      title={`${reg.teamName} takes its seats.`}
      aside={
        <Reveal delay={0.15} className="mt-10">
          <div className="panel panel-brass relative overflow-hidden">
            <div className="tricolour" />
            <div className="relative aspect-[4/3] sm:aspect-[21/9]">
              <LazyDelegationBench count={reg.teamSize} color={party?.color} celebrate />
              <p className="label pointer-events-none absolute bottom-4 left-5 text-muted">
                The Ayes have it · <span style={{ color: party?.color }}>{party?.abbr ?? reg.party}</span> bench, {reg.teamSize} delegates
              </p>
            </div>
          </div>
        </Reveal>
      }
    >
      <p className="max-w-[56ch] text-lede text-ivory/85">
        Passes for all {reg.teamSize} delegates have been emailed. The receipt went to {reg.leaderEmail}. You sit for the{' '}
        <span style={{ color: party?.color }}>{party?.name ?? reg.party}</span>.
      </p>

      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label text-muted">Delegate passes</p>
          <ul className="mt-5 border-t border-[var(--rule-strong)]">
            {reg.members.map((m, i) => (
              <Reveal as="li" key={m.ticketId} delay={0.08 * i} x={-12} y={0} className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule)] py-5">
                <div>
                  <p className="font-display text-2xl">{m.name}</p>
                  <p className="label mt-1 text-muted">
                    {i === 0 ? 'Leader' : 'Delegate'} · {m.rollNo} · {m.ticketId}
                  </p>
                </div>
                <a href={ticketUrl(m.ticketId)} className="label link-line pb-1 text-brass-soft">
                  View pass
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <div className="panel p-7">
            <p className="label text-brass">Receipt</p>
            <dl className="mt-5 space-y-3 text-[0.9375rem]">
              <Row k={`Passes · ${reg.teamSize}`} v={formatINR(reg.amount.tickets)} />
              <Row k="Platform fee" v={formatINR(reg.amount.fees)} />
              <Row k="Total paid" v={formatINR(reg.amount.total)} strong />
              <Row k="Payment ID" v={reg.razorpayPaymentId ?? '—'} mono />
              <Row k="Registration" v={reg.id} mono />
            </dl>
          </div>
          <p className="label mt-8 text-muted">On the day</p>
          <p className="mt-3 text-muted">
            Report to the {EVENT.venue} by 09:00 AM on {EVENT.date} with your QR pass and university ID for kit handout and bench allocation.
          </p>
        </div>
      </div>
    </PageShell>
  );
}

function Row({ k, v, strong, mono }: { k: string; v: string; strong?: boolean; mono?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'border-t border-[var(--rule-strong)] pt-3' : ''}`}>
      <dt className="text-muted">{k}</dt>
      <dd className={`${strong ? 'font-display text-2xl' : ''} ${mono ? 'font-mono text-[0.8125rem]' : ''} break-all text-right`}>{v}</dd>
    </div>
  );
}
