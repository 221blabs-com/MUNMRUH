import type { Metadata } from 'next';
import { EVENT } from '@/content/event';
import { PageHero } from '@/components/site/PageHero';
import { NextPage } from '@/components/site/NextPage';
import { Agenda } from '@/components/sections/Agenda';
import { Countdown } from '@/components/sections/Countdown';

export const metadata: Metadata = {
  title: 'Order of Business',
  description: `The order of business for ${EVENT.fullName}: ${EVENT.date}, ${EVENT.time}, ${EVENT.venue}.`,
  alternates: { canonical: '/agenda' },
};

export default function AgendaPage() {
  return (
    <>
      <PageHero index="02" eyebrow="Order of Business" title={['From the first bell', 'to the final division.']} lede="The House sits from 09:00 AM to 04:00 PM. Three sessions, run to Lok Sabha procedure.">
        <div className="mt-12 flex flex-wrap items-end gap-x-14 gap-y-8 border-t border-[var(--rule-strong)] pt-8">
          <Countdown />
          <dl className="grid grid-cols-2 gap-x-10 gap-y-4 text-[0.9375rem] sm:flex sm:gap-12">
            <div>
              <dt className="label text-muted">Date</dt>
              <dd className="mt-1.5">
                {EVENT.day}, {EVENT.date}
              </dd>
            </div>
            <div>
              <dt className="label text-muted">Venue</dt>
              <dd className="mt-1.5">{EVENT.venue}</dd>
            </div>
          </dl>
        </div>
      </PageHero>
      <Agenda />
      <NextPage href="/house" eyebrow="Next · 03" title="The House" note="The live 3D seat map — 250 seats, seven blocs." />
    </>
  );
}
