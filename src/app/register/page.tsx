import type { Metadata } from 'next';
import { RegisterForm } from '@/components/register/RegisterForm';
import { EVENT, TEAM } from '@/content/event';
import { DELEGATE_FEE, EARLY_BIRD, PER_DELEGATE_TOTAL, PLATFORM_FEE, REGULAR_FEE } from '@/lib/pricing';
import { formatINR } from '@/lib/format';
import { HemicycleAside } from '@/components/site/PageHero';

export const metadata: Metadata = {
  title: 'Register your delegation',
  description: `Register a delegation of ${TEAM.min}–${TEAM.max} for ${EVENT.fullName}. ${EARLY_BIRD ? 'Early bird ' : ''}${formatINR(DELEGATE_FEE)} per delegate + ${formatINR(PLATFORM_FEE)} platform fee. Delegate kit, hard-copy certificate and refreshments included.`,
  alternates: { canonical: '/register' },
};

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ party?: string }> }) {
  const { party } = await searchParams;
  const open = (process.env.REGISTRATION_OPEN ?? 'true').toLowerCase() !== 'false';
  return (
    <section className="shell relative isolate pb-[var(--section-y)] pt-[calc(var(--header-h)+clamp(2rem,7vw,6rem))]">
      <HemicycleAside />
      <p className="label text-muted">
        <span className="text-brass">{EVENT.fullName}</span> · {EVENT.dateShort} · {EVENT.venue}
      </p>
      <h1 className="mt-4 max-w-[14ch] font-display sm:mt-6 text-display">Register your delegation.</h1>
      <p className="mt-5 max-w-[56ch] text-lede sm:mt-6 text-ivory/85">
        {TEAM.min}–{TEAM.max} delegates per delegation ·{' '}
        {EARLY_BIRD ? (
          <>
            <span className="text-saffron">early bird</span> {formatINR(DELEGATE_FEE)} <s className="text-muted">{formatINR(REGULAR_FEE)}</s>
          </>
        ) : (
          formatINR(DELEGATE_FEE)
        )}{' '}
        a delegate + {formatINR(PLATFORM_FEE)} platform fee ({formatINR(PER_DELEGATE_TOTAL)} total). Every delegate receives their own QR pass by email, plus a delegate kit, a hard-copy certificate and refreshments on the day.
      </p>
      <div className="mt-10 sm:mt-16 lg:mt-20">
        {open ? (
          <RegisterForm initialParty={typeof party === 'string' ? party : ''} />
        ) : (
          <div className="panel max-w-xl p-8">
            <p className="label text-saffron">Registration closed</p>
            <p className="mt-4 font-display text-3xl">The order paper is full.</p>
            <p className="mt-3 text-muted">Write to {EVENT.email} if you have a question about your registration.</p>
          </div>
        )}
      </div>
    </section>
  );
}
