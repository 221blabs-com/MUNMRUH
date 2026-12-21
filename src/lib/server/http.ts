import { NextResponse } from 'next/server';
import { ConfigError } from './env';
import { GatewayError } from './razorpay';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export function handleError(e: unknown, where: string) {
  if (e instanceof ConfigError) {
    console.error(`[${where}]`, e.message);
    return json({ error: 'Registration is not configured yet. Please try again later.' }, 503);
  }
  if (e instanceof GatewayError) {
    console.error(`[${where}]`, e.message);
    return json({ error: 'Online payment is unavailable right now. Nothing has been charged. Please try again in a little while.' }, 503);
  }
  console.error(`[${where}]`, e);
  return json({ error: 'Something went wrong. Please try again.' }, 500);
}

/** Best-effort per-instance throttle — slows abuse without extra infra. */
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimited(req: Request, key: string, max: number, windowMs: number) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const id = `${key}:${ip}`;
  const now = Date.now();
  const b = buckets.get(id);
  if (!b || b.reset < now) {
    buckets.set(id, { n: 1, reset: now + windowMs });
    return false;
  }
  b.n += 1;
  return b.n > max;
}
