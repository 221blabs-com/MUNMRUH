import { Hero } from '@/components/sections/Hero';
import { Chapters } from '@/components/sections/Chapters';
import { Pass } from '@/components/sections/Pass';
import { Closing } from '@/components/sections/Closing';
import { EVENT } from '@/content/event';
import { SITE_URL } from '@/lib/config';
import { DELEGATE_FEE, PLATFORM_FEE } from '@/lib/pricing';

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
    organizer: [
      { '@type': 'Organization', name: 'Festora', url: 'https://www.221blabs.com' },
      { '@type': 'Organization', name: EVENT.host, email: EVENT.email },
    ],
    offers: { '@type': 'Offer', price: DELEGATE_FEE + PLATFORM_FEE, priceCurrency: 'INR', url: `${SITE_URL}/register`, availability: 'https://schema.org/InStock' },
    image: `${SITE_URL}/mun/poster-24-dec.jpg`,
    url: SITE_URL,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <Chapters />
      <Pass />
      <Closing />
    </>
  );
}
