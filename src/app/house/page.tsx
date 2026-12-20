import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { NextPage } from '@/components/site/NextPage';
import { Benches, LiveHouse, PartyRoster } from '@/components/sections/HouseSections';

export const metadata: Metadata = {
  title: 'The House',
  description: 'The live 3D seat map of the Youth Policy Conclave: 250 seats across six national parties and one movement bloc.',
  alternates: { canonical: '/house' },
};

export default function HousePage() {
  return (
    <>
      <PageHero
        index="03"
        eyebrow="The House"
        title={['250 seats.', 'Seven blocs.', <span key="l" className="text-brass-soft">Fill them.</span>]}
        lede="Every delegation sits for one of the six ECI-recognised national parties — or for the Cockroach Janta Party, a youth-led satirical pressure movement that sits as a movement bloc, not a recognised national party."
      />
      <LiveHouse />
      <PartyRoster />
      <Benches />
      <NextPage href="/faq" eyebrow="Next · 04" title="Points of Information" note="Fees, team size, what to bring and what you take home." />
    </>
  );
}
