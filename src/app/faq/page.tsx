import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { NextPage } from '@/components/site/NextPage';
import { Faq } from '@/components/sections/Faq';
import { FAQ } from '@/content/faq';

export const metadata: Metadata = {
  title: 'Points of Information',
  description: 'Questions about the Youth Policy Conclave: fees, delegation size, what to bring, certificates and duty leave.',
  alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero index="04" eyebrow="Points of Information" title={['Points of', 'information.']} lede="Everything delegates ask before the sitting." />
      <Faq />
      <NextPage href="/register" eyebrow="Ready?" title="Register your delegation" note="On your own or up to 5 together, one party, one payment — a QR pass for everyone." />
    </>
  );
}
