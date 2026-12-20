import type { Metadata } from 'next';
import Link from 'next/link';
import { EVENT } from '@/content/event';
import { PageShell } from '@/components/ui/PageShell';

export const metadata: Metadata = { title: 'Payment not completed', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function FailedPage({ searchParams }: { searchParams: Promise<{ id?: string; reason?: string }> }) {
  const { id, reason } = await searchParams;
  return (
    <PageShell eyebrow="Payment not completed" title="No passes issued — yet." tone="saffron">
      <div className="max-w-[56ch] space-y-5">
        {reason ? <p className="border-l-2 border-saffron pl-4 text-lede text-ivory/90">{reason.slice(0, 200)}</p> : null}
        <p className="text-muted">Your delegation is not registered. If money left your account, your bank normally reverses it automatically within 5–7 working days.</p>
        {id ? (
          <p className="text-muted">
            Reference: <span className="font-mono text-ivory">{id.slice(0, 40)}</span>
          </p>
        ) : null}
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Link href="/register" className="btn-brass">
          Try again
        </Link>
        <a href={`mailto:${EVENT.email}`} className="label link-line pb-1 text-muted">
          Contact the Secretariat
        </a>
      </div>
    </PageShell>
  );
}
