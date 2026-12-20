import { Hero } from '@/components/sections/Hero';
import { Brief } from '@/components/sections/Brief';
import { Agenda } from '@/components/sections/Agenda';
import { Sdgs } from '@/components/sections/Sdgs';
import { House } from '@/components/sections/House';
import { Pass } from '@/components/sections/Pass';
import { Faq } from '@/components/sections/Faq';
import { Closing } from '@/components/sections/Closing';
import { EVENT } from '@/content/event';
import { SITE_URL } from '@/lib/config';

export default function Home() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: EVENT.fullName,
    description: EVENT.summary,
    startDate: EVENT.startsAt,
    endDate: EVENT.endsAt,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: `${EVENT.venue}, ${EVENT.campus}`, address: EVENT.address },
    organizer: { '@type': 'Organization', name: EVENT.host, email: EVENT.email },
    image: `${SITE_URL}/mun/poster.jpg`,
    url: SITE_URL,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <Brief />
      <Agenda />
      <Sdgs />
      <House />
      <Pass />
      <Faq />
      <Closing />
    </>
  );
}
