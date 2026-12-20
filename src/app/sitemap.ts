import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/conclave`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/agenda`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/house`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/faq`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/register`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/ticket/find`, changeFrequency: 'monthly', priority: 0.4 },
  ];
}
