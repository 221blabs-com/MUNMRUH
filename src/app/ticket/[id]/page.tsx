import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { getByTicketId } from '@/lib/server/registrations';
import { ticketUrl, verifyTicketToken } from '@/lib/server/tickets';
import { EVENT, partyById } from '@/content/event';
import { TICKET_RE } from '@/lib/config';
import { MunSeal } from '@/components/ui/Logos';
import { FestoraLockup, FestoraMark } from '@/components/brand/Festora';
import { PageShell } from '@/components/ui/PageShell';
import { Reveal } from '@/components/ui/Reveal';
import { PrintButton } from '@/components/ui/PrintButton';

export const metadata: Metadata = { title: 'Your delegate pass', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function TicketPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await params;
  const { t } = await searchParams;
  const ticketId = id.toUpperCase();

  let valid = false;
  try {
    valid = new RegExp(`^${TICKET_RE.source}$`).test(ticketId) && verifyTicketToken(ticketId, t ?? '');
  } catch {
    valid = false;
  }
  const reg = valid ? await getByTicketId(ticketId).catch(() => null) : null;
  const member = reg?.members.find((m) => m.ticketId === ticketId);

  if (!reg || !member) {
    return (
      <PageShell eyebrow="Delegate pass" title="This pass link isn’t valid." tone="saffron">
        <p className="max-w-[48ch] text-muted">Open the link from your pass email, or request it again from “Find my pass”.</p>
        <Link href="/ticket/find" className="btn-brass mt-8">
          Find my pass
        </Link>
      </PageShell>
    );
  }

  const party = partyById(reg.party);
  const svg = await QRCode.toString(ticketUrl(ticketId), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#071510', light: '#f2ead8' } });
  const status = reg.status !== 'paid' ? 'Not valid' : member.checkedInAt ? 'Checked in' : 'Valid';

  return (
    <section className="shell min-h-[90svh] pb-24 pt-[calc(var(--header-h)+clamp(2rem,6vw,5rem))]">
      <Reveal as="article" scale={0.96} blur className="panel panel-brass mx-auto max-w-3xl overflow-hidden print:border-black print:text-black">
        <div className="tricolour" />
        <div className="grid md:grid-cols-[1fr_16rem]">
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-4">
              <FestoraMark height={40} />
              <span aria-hidden className="h-9 w-px bg-[var(--rule-strong)]" />
              <MunSeal size={44} />
              <div>
                <p className="label text-brass">Admit one · Delegate</p>
                <p className="label mt-1 text-muted">{EVENT.hostShort}</p>
              </div>
            </div>
            <h1 className="mt-8 font-display text-[clamp(2.25rem,5.5vw,3.5rem)] leading-none">{EVENT.fullName}</h1>
            <p className="mt-3 text-muted">{EVENT.kind}</p>
            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[var(--rule-strong)] pt-6">
              <Item k="Delegate" v={member.name} />
              <Item k="Roll no" v={member.rollNo} mono />
              <Item k="Delegation" v={reg.teamName} />
              <Item k="Party" v={party ? `${party.abbr} · ${party.name}` : reg.party} color={party?.color} />
              <Item k="Pass" v={member.ticketId} mono />
              <Item k="School · Dept" v={`${member.school.split(' · ')[0]} · ${member.department}`} />
              <Item k="Date" v={`${EVENT.dateShort} · ${EVENT.time}`} />
              <Item k="Venue" v={EVENT.venue} />
            </dl>
          </div>
          <div className="relative flex flex-col items-center justify-center gap-4 p-8">
            <span aria-hidden className="perf-y absolute inset-y-6 left-0 hidden text-brass/50 md:block" />
            <span aria-hidden className="perf-x absolute inset-x-6 top-0 text-brass/50 md:hidden" />
            <div className="qr-frame relative w-full max-w-[13rem]">
              <div className="bg-ivory p-2 [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`QR code for pass ${member.ticketId}`} dangerouslySetInnerHTML={{ __html: svg }} />
              {status === 'Valid' ? <span aria-hidden className="qr-scan no-print" /> : null}
              <span aria-hidden className="qr-corner left-0 top-0 border-l-2 border-t-2" />
              <span aria-hidden className="qr-corner right-0 top-0 border-r-2 border-t-2" />
              <span aria-hidden className="qr-corner bottom-0 left-0 border-b-2 border-l-2" />
              <span aria-hidden className="qr-corner bottom-0 right-0 border-b-2 border-r-2" />
            </div>
            <p className={`label flex items-center gap-2 ${status === 'Valid' ? 'text-brass-soft' : 'text-saffron'}`}>
              {status === 'Valid' ? <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-jade" /> : null}
              {status}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] px-8 py-4 md:px-10">
          <FestoraLockup height={26} />
          <p className="label text-muted">Issued by Festora · verified at the door</p>
        </div>
      </Reveal>
      <div className="no-print mt-8 flex flex-col items-center gap-4">
        <p className="label text-center text-muted">Show this QR at the registration desk · Keep it private</p>
        <PrintButton />
      </div>
    </section>
  );
}

function Item({ k, v, mono, color }: { k: string; v: string; mono?: boolean; color?: string }) {
  return (
    <div>
      <dt className="label text-muted">{k}</dt>
      <dd className={`mt-1.5 ${mono ? 'font-mono tracking-[0.06em]' : 'text-lg'}`} style={color ? { color } : undefined}>
        {v}
      </dd>
    </div>
  );
}
