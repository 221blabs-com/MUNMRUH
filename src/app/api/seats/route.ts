import { seatsByParty } from '@/lib/server/registrations';
import { isConfigured } from '@/lib/server/env';
import { EVENT, PARTIES } from '@/content/event';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

/** Public, aggregate-only: seats filled per party. No personal data. Cached briefly at the edge. */
export async function GET() {
  const empty = Object.fromEntries(PARTIES.map((p) => [p.id, 0]));
  let parties: Record<string, number> = empty;
  let live = false;
  if (isConfigured('SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY')) {
    try {
      parties = { ...empty, ...(await seatsByParty()) };
      live = true;
    } catch (e) {
      console.error('[seats]', e);
    }
  }
  const filled = Object.values(parties).reduce((a, b) => a + b, 0);
  return NextResponse.json(
    { capacity: EVENT.capacity, filled, parties, live },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } },
  );
}
