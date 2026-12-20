import type { Metadata, Viewport } from 'next';
import './globals.css';
import { fontVariables } from './fonts';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { SmoothScroll } from '@/components/site/SmoothScroll';
import { SiteChrome } from '@/components/site/SiteChrome';
import { EVENT } from '@/content/event';
import { SITE_URL } from '@/lib/config';

const description = `${EVENT.summary} ${EVENT.date}, ${EVENT.time} · ${EVENT.venue}, ${EVENT.campus}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${EVENT.fullName} — ${EVENT.kind} · MRU MUN Club`,
    template: `%s · ${EVENT.fullName}`,
  },
  description,
  applicationName: EVENT.fullName,
  keywords: ['Youth Policy Conclave', 'youth parliament', 'Lok Sabha simulation', 'MUN', 'Malla Reddy University', 'MRU MUN Club', 'SDG', 'Hyderabad', 'Festora'],
  authors: [{ name: EVENT.host }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: EVENT.fullName,
    title: `${EVENT.fullName} — ${EVENT.tagline.join(' ')}`,
    description,
  },
  twitter: { card: 'summary_large_image', title: EVENT.fullName, description },
};

export const viewport: Viewport = {
  themeColor: '#071510',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={fontVariables}>
      <body>
        <a href="#main" className="skip-link btn-brass btn-brass--sm">
          Skip to content
        </a>
        <SmoothScroll>
          <SiteChrome>
            <Header />
          </SiteChrome>
          <main id="main">{children}</main>
          <SiteChrome>
            <Footer />
          </SiteChrome>
        </SmoothScroll>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
