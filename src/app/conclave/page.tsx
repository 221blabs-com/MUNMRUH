import type { Metadata } from 'next';
import { EVENT } from '@/content/event';
import { PageHero } from '@/components/site/PageHero';
import { NextPage } from '@/components/site/NextPage';
import { ConclaveBrief } from '@/components/sections/ConclaveBrief';
import { Sdgs } from '@/components/sections/Sdgs';

export const metadata: Metadata = {
  title: 'The Conclave',
  description: EVENT.summary,
  alternates: { canonical: '/conclave' },
};

export default function ConclavePage() {
  return (
    <>
      <PageHero index="01" eyebrow="The Conclave" title={['A full sitting of the', <em key="e" className="text-brass-soft">Lok Sabha,</em>, 'run by students.']} lede={EVENT.summary} />
      <ConclaveBrief />
      <Sdgs />
      <NextPage href="/agenda" eyebrow="Next · 02" title="Order of Business" note="Three sessions, run to Lok Sabha procedure — 09:00 AM to 04:00 PM." />
    </>
  );
}
