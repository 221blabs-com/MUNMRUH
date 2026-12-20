import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/admin.html', '/api/', '/ticket/', '/register/success', '/register/failed'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
