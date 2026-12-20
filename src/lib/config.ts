/** Deployment-level configuration (safe for the browser — no secrets here). */
const trimSlash = (value: string) => value.replace(/\/+$/, '');

/** Canonical origin — used in emails, QR codes and SEO. Set NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = trimSlash(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    'http://localhost:3000',
);

export const SUPPORT_EMAIL_PUBLIC = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'mrumunclub@gmail.com';

/** Ticket IDs look like YPC26-AB23CD. Shared by the server, the QR scanner and the check-in desk. */
export const TICKET_PREFIX = 'YPC26';
export const TICKET_RE = /YPC26-[A-Z0-9]{6}/;
