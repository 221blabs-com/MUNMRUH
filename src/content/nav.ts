/** Primary pages. Each is its own route (multi-page site). */
export const NAV = [
  { href: '/conclave', label: 'The Conclave', short: 'Conclave' },
  { href: '/agenda', label: 'Order of Business', short: 'Agenda' },
  { href: '/house', label: 'The House', short: 'House' },
  { href: '/faq', label: 'Points of Information', short: 'FAQ' },
] as const;

/** Names shown on the route curtain while a page loads. */
export function routeLabel(pathname: string): string {
  if (pathname === '/') return 'The Chamber';
  const hit = NAV.find((n) => pathname === n.href || pathname.startsWith(n.href + '/'));
  if (hit) return hit.label;
  if (pathname.startsWith('/register/success')) return 'Confirming your passes';
  if (pathname.startsWith('/register/failed')) return 'Payment';
  if (pathname.startsWith('/register')) return 'Register';
  if (pathname.startsWith('/ticket/find')) return 'Find my pass';
  if (pathname.startsWith('/ticket')) return 'Delegate pass';
  if (pathname.startsWith('/admin')) return 'Festora Console';
  return 'Youth Policy Conclave';
}
