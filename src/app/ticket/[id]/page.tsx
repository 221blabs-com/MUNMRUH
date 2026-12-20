import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { getByTicketId } from '@/lib/server/registrations';
import { ticketUrl, verifyTicketToken } from '@/lib/server/tickets';
import { EVENT, partyById } from '@/content/event';
import { TICKET_RE } from '@/lib/config';
import { MunSeal } from '@/components/ui/Logos';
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
      <section className="shell min-h-[80svh] pt-[calc(var(--header-h)+6rem)]">
        <p className="label text-saffron">Delegate pass</p>
        <h1 className="mt-6 max-w-[14ch] font-display text-headline">This pass link isn’t valid.</h1>
        <p className="mt-6 max-w-[48ch] text-muted">Open the link from your pass email, or request it again from “Find my pass”.</p>
      </section>
    );
  }

  const party = partyById(reg.party);
  const svg = await QRCode.toString(ticketUrl(ticketId), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#071510', light: '#f2ead8' } });
  const status = reg.status !== 'paid' ? 'Not valid' : member.checkedInAt ? 'Checked in' : 'Valid';

  return (
    <section className="shell min-h-[90svh] pb-24 pt-[calc(var(--header-h)+clamp(2rem,6vw,5rem))]">
      <article className="panel panel-brass mx-auto max-w-3xl overflow-hidden print:border-black print:text-black">
        <div className="tricolour" />
        <div className="grid md:grid-cols-[1fr_16rem]">
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-4">
              <MunSeal size={48} />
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
            <div className="w-full max-w-[13rem] bg-ivory p-2 [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`QR code for pass ${member.ticketId}`} dangerouslySetInnerHTML={{ __html: svg }} />
            <p className={`label ${status === 'Valid' ? 'text-brass-soft' : 'text-saffron'}`}>{status}</p>
          </div>
        </div>
      </article>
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
